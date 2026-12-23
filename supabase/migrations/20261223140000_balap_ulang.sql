-- Balap Kucing: mengulang materi yang sudah lulus dihitung paling banyak 100 XP sehari (keputusan pemilik, 23 Desember
-- 2026), supaya orang N4 tidak mengejar juara dengan Paw N5. Aplikasi mencatat bagian ulangan di
-- `profiles.history[hari].repeat`; hari tanpa catatan itu dihitung penuh. Berlaku mulai balapan 28 Desember 2026, jadi
-- balapan yang sedang jalan tidak berubah. Sama dengan `rankDayXp` di src/domain/rank.ts.
create or replace function public._rank_xp(p_history jsonb, p_week date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(least(1000, day.xp - case
      when p_week >= date '2026-12-28' then greatest(0, least(day.xp, day.again) - 100) else 0 end)), 0)::integer
  from (
    select
      case when pg_catalog.jsonb_typeof(p_history -> (p_week + d)::text -> 'xp') = 'number'
        then greatest(0, pg_catalog.floor((p_history -> (p_week + d)::text ->> 'xp')::numeric)) else 0 end as xp,
      case when pg_catalog.jsonb_typeof(p_history -> (p_week + d)::text -> 'repeat') = 'number'
        then greatest(0, pg_catalog.floor((p_history -> (p_week + d)::text ->> 'repeat')::numeric)) else 0 end as again
    from pg_catalog.generate_series(0, 6) d
  ) day;
$$;
