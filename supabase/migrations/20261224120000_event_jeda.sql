-- Tombol darurat event bulanan (keputusan pemilik, 24 Desember 2026). Jadwal, tema, dan hadiahnya ada di aplikasi dan
-- jalan sendiri tiap bulan; server hanya menyimpan satu saklar untuk mematikannya. Ikut jawaban `sync_pull`, jadi
-- tidak menambah permintaan. Butuh 20261222130000_pengumuman.sql.

create table public.event_settings (
  id boolean primary key default true check (id),
  paused boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.event_settings default values;

alter table public.event_settings enable row level security;
revoke all on table public.event_settings from public, anon, authenticated;

create function public.event_paused()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select coalesce((select s.paused from public.event_settings s where s.id), false); $$;

-- `sync_pull` yang sama, ditambah saklar event.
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
    'srs', (select pg_catalog.to_jsonb(s) from public.srs s where s.user_id = p_uid),
    'announcement', case when p_uid = auth.uid() then public.announcement_pending() end,
    'eventPaused', public.event_paused()
  );
$$;

create function public.admin_event_paused()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  return public.event_paused();
end;
$$;

create function public.admin_event_pause(p_paused boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  update public.event_settings set paused = coalesce(p_paused, false), updated_at = pg_catalog.now() where id;
end;
$$;

revoke all on function public.event_paused() from public, anon;
revoke all on function public.admin_event_paused() from public, anon;
revoke all on function public.admin_event_pause(boolean) from public, anon;
grant execute on function public.event_paused() to authenticated;
grant execute on function public.admin_event_paused() to authenticated;
grant execute on function public.admin_event_pause(boolean) to authenticated;

comment on table public.event_settings is 'Tombol darurat event bulanan, satu baris; dibaca akun lewat sync_pull, ditulis admin lewat admin_event_pause.';
