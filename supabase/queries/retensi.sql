-- Angka retensi untuk dijalankan langsung di SQL editor dasbor Supabase (sebagai pemilik proyek).
-- Versi di dalam aplikasi adalah fungsi public.admin_retention() (migrasi 20261029120000, diperbarui di 20261217120000),
-- yang hanya bisa dipanggil admin. Memakai helper public._safe_* dari migrasi 20261217120000_security_hardening.sql.
-- Catatan: profiles.history hanya menyimpan 30 hari aktif terakhir per pengguna, dan tanggal daftar memakai UTC.

-- 1. Akun baru per hari, 30 hari terakhir
select (created_at at time zone 'UTC')::date as hari, count(*) as akun_baru
from public.profiles
where created_at >= now() - interval '30 days'
group by 1
order by 1;

-- 2. Retensi hari ke-1, ke-7, ke-30 (yang sudah cukup umur untuk diukur)
with p as (
  select id, (created_at at time zone 'UTC')::date as cohort, history from public.profiles
),
active as (
  select p.id, p.cohort, d.day
  from p
  cross join lateral jsonb_each(
    case when jsonb_typeof(p.history) = 'object' then p.history else '{}'::jsonb end
  ) as h
  cross join lateral (select public._safe_date(h.key) as day) as d
  where d.day is not null
    and (coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0
      or coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0
      or coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0)
)
select
  'D' || n as hari_ke,
  (select count(*) from p where cohort <= current_date - n) as bisa_diukur,
  (select count(distinct id) from active where day = cohort + n) as kembali,
  round(100.0 * (select count(distinct id) from active where day = cohort + n)
    / nullif((select count(*) from p where cohort <= current_date - n), 0), 1) as persen
from unnest(array[1, 7, 30]) as n;

-- 3. Pengguna aktif harian, mingguan, bulanan
with active as (
  select p.id, d.day
  from public.profiles p
  cross join lateral jsonb_each(
    case when jsonb_typeof(p.history) = 'object' then p.history else '{}'::jsonb end
  ) as h
  cross join lateral (select public._safe_date(h.key) as day) as d
  where d.day is not null
    and (coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0
      or coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0
      or coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0)
)
select
  (select count(distinct id) from active where day = current_date) as dau,
  (select count(distinct id) from active where day > current_date - 7) as wau,
  (select count(distinct id) from active where day > current_date - 30) as mau;

-- 4. Pelajaran terakhir yang diselesaikan pengguna yang berhenti (tidak aktif lebih dari 7 hari)
with active as (
  select p.id, max(d.day) as day
  from public.profiles p
  cross join lateral jsonb_each(
    case when jsonb_typeof(p.history) = 'object' then p.history else '{}'::jsonb end
  ) as h
  cross join lateral (select public._safe_date(h.key) as day) as d
  where d.day is not null
    and (coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0
      or coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0
      or coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0)
  group by p.id
),
stopped as (
  select p.id
  from public.profiles p
  left join active a on a.id = p.id
  where coalesce(a.day, (p.created_at at time zone 'UTC')::date) < current_date - 7
)
select coalesce(l.key, '(belum ada pelajaran)') as pelajaran_terakhir, count(*) as pengguna
from stopped s
left join lateral (
  select k.key
  from public.progress g
  cross join lateral jsonb_each(
    case when jsonb_typeof(g.lessons) = 'object' then g.lessons else '{}'::jsonb end
  ) as k
  cross join lateral (select public._safe_numeric(k.value ->> 'completedAt') as completed_at) as c
  where g.user_id = s.id
    and c.completed_at is not null
    and c.completed_at between 0 and 4102444800000
  order by c.completed_at desc
  limit 1
) l on true
group by 1
order by pengguna desc
limit 15;
