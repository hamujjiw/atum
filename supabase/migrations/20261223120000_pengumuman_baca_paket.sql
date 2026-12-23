-- Tujuan pengumuman baru `baca-paket` (keputusan pemilik, 23 Desember 2026): hanya akun yang sudah menutup popup paket
-- berbayar. Aturan lain tetap: sekali per akun dan satu popup per hari. Butuh 20261222130000_pengumuman.sql.

alter table public.announcements drop constraint announcements_audience_check;
alter table public.announcements add constraint announcements_audience_check
  check (audience in ('semua', 'kana', 'lewat-paw-25', 'baca-paket', 'akun'));

create or replace function public.announcement_pending()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'id', a.id,
    'kind', a.kind,
    'title', pg_catalog.jsonb_build_object('id', a.title_id, 'en', a.title_en),
    'body', pg_catalog.jsonb_build_object('id', a.body_id, 'en', a.body_en),
    'cta', case when a.cta_path is null then null else pg_catalog.jsonb_build_object(
      'label', pg_catalog.jsonb_build_object('id', a.cta_id, 'en', a.cta_en), 'path', a.cta_path) end,
    'options', a.options
  )
  from public.announcements a
  where auth.uid() is not null
    and a.active
    and pg_catalog.now() >= a.starts_at
    and pg_catalog.now() < a.ends_at
    and not exists (
      select 1 from public.announcement_receipts r where r.announcement_id = a.id and r.user_id = auth.uid()
    )
    -- Satu popup per hari (WIB).
    and not exists (
      select 1 from public.announcement_receipts r
      where r.user_id = auth.uid()
        and r.created_at >= pg_catalog.date_trunc('day', pg_catalog.now(), 'Asia/Jakarta')
    )
    and (a.kind <> 'promo' or not exists (
      select 1 from public.announcement_receipts r
      join public.announcements p on p.id = r.announcement_id
      where r.user_id = auth.uid() and p.kind = 'promo' and r.created_at > pg_catalog.now() - interval '7 days'
    ))
    and case a.audience
      when 'semua' then true
      when 'kana' then not exists (
        select 1 from public.profiles p where p.id = auth.uid() and p.badges ? 'penakluk-kana'
      )
      when 'lewat-paw-25' then exists (
        select 1 from public.progress g, pg_catalog.jsonb_object_keys(g.lessons) k
        where g.user_id = auth.uid()
          and k ~ '^paw-[0-9]{2,3}:'
          and pg_catalog.substring(k, '^paw-([0-9]{2,3}):')::int > 25
      )
      when 'baca-paket' then exists (
        select 1 from public.announcement_receipts r
        join public.announcements p on p.id = r.announcement_id
        where r.user_id = auth.uid() and p.cta_path = '/paket'
      )
      else exists (
        select 1 from public.announcement_targets t where t.announcement_id = a.id and t.user_id = auth.uid()
      )
    end
  order by (a.kind = 'penting') desc, a.starts_at, a.id
  limit 1;
$$;
