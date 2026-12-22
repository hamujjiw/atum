-- Sinkron akun dalam satu panggilan (log Supabase tahap 2, keputusan pemilik 22 Desember 2026). Sebelumnya tiap sinkron
-- membaca profiles, progress, srs (dan admins sekali per buka aplikasi) lalu menulis ketiganya: sampai tujuh
-- permintaan yang masing-masing tercatat di log. Sekarang satu untuk menarik dan satu untuk mengirim.
--
-- Keduanya SECURITY INVOKER: kebijakan baris (RLS), trigger lemari, dan batas ukuran yang ada tetap berlaku persis
-- seperti lewat tabel. Aplikasi lama yang masih terbuka tetap memakai tabelnya langsung.

-- `p_uid` ikut dikirim supaya token akun lain mendapat hasil kosong, bukan isi akun pemilik token itu.
create or replace function public.sync_pull(p_uid uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'admin', exists (select 1 from public.admins a where a.user_id = p_uid),
    'profile', (select pg_catalog.to_jsonb(p) from public.profiles p where p.id = p_uid),
    'progress', (select pg_catalog.to_jsonb(g) from public.progress g where g.user_id = p_uid),
    'srs', (select pg_catalog.to_jsonb(s) from public.srs s where s.user_id = p_uid)
  );
$$;

-- Satu transaksi: ketiga baris tersimpan semua atau tidak sama sekali.
create or replace function public.sync_push(p_profile jsonb, p_progress jsonb, p_srs jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.profiles as t (
    id, display_name, provider, content_version, mascot, costume, closet, onboarding, settings, stats, history, badges
  )
  select
    r.id, r.display_name, r.provider, r.content_version, r.mascot, r.costume, r.closet, r.onboarding, r.settings,
    r.stats, r.history, r.badges
  from pg_catalog.jsonb_to_record(p_profile) as r(
    id uuid, display_name text, provider text, content_version integer, mascot text, costume text, closet jsonb,
    onboarding jsonb, settings jsonb, stats jsonb, history jsonb, badges jsonb
  )
  on conflict (id) do update set
    display_name = excluded.display_name,
    provider = excluded.provider,
    content_version = excluded.content_version,
    mascot = excluded.mascot,
    costume = excluded.costume,
    closet = excluded.closet,
    onboarding = excluded.onboarding,
    settings = excluded.settings,
    stats = excluded.stats,
    history = excluded.history,
    badges = excluded.badges;

  insert into public.progress as t (user_id, lessons, units, placement, guest_lesson_used, last_accuracy)
  select r.user_id, r.lessons, r.units, r.placement, r.guest_lesson_used, r.last_accuracy
  from pg_catalog.jsonb_to_record(p_progress) as r(
    user_id uuid, lessons jsonb, units jsonb, placement jsonb, guest_lesson_used boolean, last_accuracy real
  )
  on conflict (user_id) do update set
    lessons = excluded.lessons,
    units = excluded.units,
    placement = excluded.placement,
    guest_lesson_used = excluded.guest_lesson_used,
    last_accuracy = excluded.last_accuracy;

  insert into public.srs as t (user_id, items, words, kanji)
  select r.user_id, r.items, r.words, r.kanji
  from pg_catalog.jsonb_to_record(p_srs) as r(user_id uuid, items jsonb, words jsonb, kanji jsonb)
  on conflict (user_id) do update set
    items = excluded.items,
    words = excluded.words,
    kanji = excluded.kanji;
end;
$$;

revoke execute on function public.sync_pull(uuid) from public, anon;
revoke execute on function public.sync_push(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.sync_pull(uuid) to authenticated;
grant execute on function public.sync_push(jsonb, jsonb, jsonb) to authenticated;
