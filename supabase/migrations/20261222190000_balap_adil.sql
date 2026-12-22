-- Perbaikan Balap Kucing (22 Desember 2026), hasil pemeriksaan ulang 20261222150000_peringkat.sql.

-- Batas harian naik dari 400 ke 1.000 XP: 5,5% hari belajar asli bulan ini lewat dari 400, jadi yang paling rajin seri
-- di batas. Persentil ke-99 sekitar 815.
create or replace function public._rank_xp(p_history jsonb, p_week date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(
    case when pg_catalog.jsonb_typeof(p_history -> (p_week + d)::text -> 'xp') = 'number'
      then least(1000, greatest(0, pg_catalog.floor((p_history -> (p_week + d)::text ->> 'xp')::numeric))) else 0 end
  ), 0)::integer
  from pg_catalog.generate_series(0, 6) d;
$$;

-- Keluar lalu ikut lagi kembali ke grup yang sama. Barisnya dulu dihapus, jadi orang bisa pindah ke grup yang sepi.
create or replace function public.rank_leave()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.rank_players r set active = false where r.user_id = auth.uid();
$$;

-- Peserta yang sudah berhenti tidak ikut terdaftar di dashboard.
create or replace function public.admin_rank()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_week date := public._rank_week();
begin
  perform public._admin_assert();
  perform public._rank_roll();
  return pg_catalog.jsonb_build_object(
    'week', v_week,
    'players', (select count(*) from public.rank_players r where r.active),
    'hidden', (select count(*) from public.rank_players r where r.hidden),
    'groups', (select count(distinct m.group_no) from public.rank_members m where m.week = v_week),
    'rows', (
      select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(q) order by q.hidden desc, q.xp desc, q.name), '[]'::jsonb)
      from (
        select r.ref, r.name, p.settings ->> 'catName' as cat, r.level, r.hidden, m.group_no as "group",
          public._rank_xp(p.history, v_week) as xp,
          (
            select coalesce(max((p.history -> (v_week + d)::text ->> 'xp')::numeric), 0)
            from pg_catalog.generate_series(0, 6) d
            where pg_catalog.jsonb_typeof(p.history -> (v_week + d)::text -> 'xp') = 'number'
          ) as peak
        from public.rank_players r
        join public.profiles p on p.id = r.user_id
        left join public.rank_members m on m.user_id = r.user_id and m.week = v_week
        where r.hidden or (r.active and m.user_id is not null)
        order by r.hidden desc, xp desc
        limit 200
      ) q
    )
  );
end;
$$;
