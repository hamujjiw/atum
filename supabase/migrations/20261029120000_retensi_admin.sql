-- Ringkasan angka retensi untuk admin. Fungsi berjalan sebagai pemiliknya (security definer) supaya bisa membaca
-- semua profil, tapi menolak pemanggil yang bukan admin dan hanya mengembalikan angka agregat: tidak ada email,
-- nama, atau id pengguna yang keluar dari sini. RLS tabel pengguna tidak diubah.
--
-- "Hari aktif" diambil dari profiles.history (kunci tanggal lokal pengguna, dengan xp, lessons, reviews). Aplikasi
-- hanya menyimpan 30 hari aktif terakhir, jadi angka untuk pengguna yang sangat rajin bisa kehilangan hari-hari awalnya.
-- Tanggal daftar memakai created_at (UTC). Tamu yang belum membuat akun tidak pernah dikirim ke server.

create function public.admin_retention()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins where user_id = (select auth.uid())) then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return (
    with p as (
      select id, (created_at at time zone 'UTC')::date as cohort, history
      from public.profiles
    ),
    active as (
      select p.id, p.cohort, (h.key)::date as day
      from p, jsonb_each(p.history) as h
      where h.key ~ '^\d{4}-\d{2}-\d{2}$'
        and (
          coalesce((h.value ->> 'xp')::int, 0) > 0
          or coalesce((h.value ->> 'lessons')::int, 0) + coalesce((h.value ->> 'reviews')::int, 0) > 0
        )
    ),
    last_seen as (
      select id, max(day) as day from active group by id
    ),
    stopped as (
      select p.id
      from p
      left join last_seen l on l.id = p.id
      where coalesce(l.day, p.cohort) < current_date - 7
    ),
    last_lesson as (
      select s.id, (
        select l.key
        from public.progress g, jsonb_each(g.lessons) as l
        where g.user_id = s.id and (l.value ->> 'completedAt') is not null
        order by (l.value ->> 'completedAt')::numeric desc
        limit 1
      ) as lesson
      from stopped s
    )
    select jsonb_build_object(
      'generated', now(),
      'accounts', (select count(*) from p),
      'signups', (
        select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'count', d.n) order by d.day), '[]'::jsonb)
        from (
          select cohort as day, count(*) as n
          from p
          where cohort >= current_date - 29
          group by cohort
        ) d
      ),
      'retention', (
        select jsonb_object_agg(
          'd' || n,
          jsonb_build_object(
            'eligible', (select count(*) from p where cohort <= current_date - n),
            'returned', (select count(distinct id) from active where day = cohort + n)
          )
        )
        from unnest(array[1, 7, 30]) as n
      ),
      'dau', (select count(distinct id) from active where day = current_date),
      'wau', (select count(distinct id) from active where day > current_date - 7),
      'mau', (select count(distinct id) from active where day > current_date - 30),
      'stopped', (select count(*) from stopped),
      'stoppedAt', (
        select coalesce(jsonb_agg(jsonb_build_object('lesson', t.lesson, 'count', t.n) order by t.n desc), '[]'::jsonb)
        from (
          select coalesce(lesson, '(belum ada pelajaran)') as lesson, count(*) as n
          from last_lesson
          group by 1
          order by n desc
          limit 15
        ) t
      )
    )
  );
end;
$$;

revoke all on function public.admin_retention() from public, anon;
grant execute on function public.admin_retention() to authenticated;

comment on function public.admin_retention() is 'Angka retensi agregat untuk admin; menolak pemanggil yang bukan admin.';
