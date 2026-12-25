-- Polling tanggal mulai paket berbayar (keputusan pemilik, 25 Desember 2026): popup empat halaman yang menanyakan
-- tanggal dan paket sekaligus, dengan jumlah pilihan pengguna lain sesudah memilih tanggal. Pilihan paket hanya
-- terlihat di Dashboard admin. Versi aplikasi lama tetap memanggil announcement_done dengan tiga isian.
-- Butuh 20261223120000_pengumuman_baca_paket.sql.

alter table public.announcement_receipts
  add column plan smallint check (plan between 0 and 2);
comment on column public.announcement_receipts.plan is
  'Polling tanggal mulai paket: 0 Maneki, 1 Atum Pass, 2 gratis dulu; kosong untuk pengumuman lain.';

-- Diganti, bukan ditambah: dua versi dengan nama sama membuat panggilan tiga isian jadi ambigu.
drop function public.announcement_done(uuid, boolean, integer);

create function public.announcement_done(
  p_id uuid, p_cta boolean default false, p_answer integer default null, p_plan integer default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.announcement_receipts (announcement_id, user_id, cta, answer, plan)
  select a.id, auth.uid(), coalesce(p_cta, false),
    case when a.kind = 'polling' and p_answer between 0 and pg_catalog.jsonb_array_length(a.options) - 1
      then p_answer end,
    case when a.kind = 'polling' and a.cta_path = '/beli?polling=mulai' and p_plan between 0 and 2 then p_plan end
  from public.announcements a
  where a.id = p_id and auth.uid() is not null and pg_catalog.now() >= a.starts_at
    and (a.audience <> 'akun' or exists (
      select 1 from public.announcement_targets t where t.announcement_id = a.id and t.user_id = auth.uid()
    ))
  on conflict do nothing;
$$;

-- Jumlah jawaban per tanggal, hanya untuk polling tanggal yang sedang tayang. Tanpa ID akun dan tanpa pilihan paket.
create function public.announcement_votes(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(pg_catalog.jsonb_object_agg(q.answer, q.n), '{}'::jsonb)
  from (
    select r.answer, count(*)::int as n
    from public.announcement_receipts r
    join public.announcements a on a.id = r.announcement_id
    where a.id = p_id and auth.uid() is not null and r.answer is not null
      and a.cta_path = '/beli?polling=mulai' and a.active
      and pg_catalog.now() >= a.starts_at and pg_catalog.now() < a.ends_at
    group by r.answer
  ) q;
$$;

create or replace function public.admin_announcements()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  return (
    select coalesce(pg_catalog.jsonb_agg(row_to_json(x)::jsonb order by x."createdAt" desc), '[]'::jsonb)
    from (
      select a.id, a.kind, a.title_id as "titleId", a.audience, a.starts_at as "startsAt", a.ends_at as "endsAt",
        a.active, a.created_at as "createdAt", a.options,
        case when not a.active then 'mati' when pg_catalog.now() < a.starts_at then 'nanti'
          when pg_catalog.now() < a.ends_at then 'tayang' else 'selesai' end as status,
        (select count(*)::int from public.announcement_targets t where t.announcement_id = a.id) as targets,
        (select count(*)::int from public.announcement_receipts r where r.announcement_id = a.id) as seen,
        (select count(*)::int from public.announcement_receipts r where r.announcement_id = a.id and r.cta) as taps,
        (select coalesce(pg_catalog.jsonb_object_agg(q.answer, q.n), '{}'::jsonb) from (
          select r.answer, count(*)::int as n from public.announcement_receipts r
          where r.announcement_id = a.id and r.answer is not null group by r.answer
        ) q) as answers,
        (select pg_catalog.jsonb_object_agg(q.plan, q.n) from (
          select r.plan, count(*)::int as n from public.announcement_receipts r
          where r.announcement_id = a.id and r.plan is not null group by r.plan
        ) q) as plans
      from public.announcements a
      order by a.created_at desc
      limit 100
    ) x
  );
end;
$$;

revoke all on function public.announcement_done(uuid, boolean, integer, integer) from public, anon;
revoke all on function public.announcement_votes(uuid) from public, anon;
grant execute on function public.announcement_done(uuid, boolean, integer, integer) to authenticated;
grant execute on function public.announcement_votes(uuid) to authenticated;
