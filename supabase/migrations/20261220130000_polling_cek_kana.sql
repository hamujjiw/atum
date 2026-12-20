-- Polling "langkah berikutnya": hanya akun yang sudah selesai kana (lencana `penakluk-kana`) yang bisa menjawab,
-- diperiksa juga di server, bukan hanya di aplikasi (keputusan pemilik, 20 Desember 2026).

create or replace function public._poll_kana_done()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and jsonb_typeof(p.badges) = 'object'
      and p.badges ? 'penakluk-kana'
  );
$$;

revoke all on function public._poll_kana_done() from public, anon;
grant execute on function public._poll_kana_done() to authenticated;

drop policy if exists "Pengguna menambah jawaban polling miliknya sekali" on public.poll_answers;

create policy "Pengguna menambah jawaban polling miliknya sekali" on public.poll_answers
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public._poll_open(poll)
    and (select public._poll_kana_done())
  );

create or replace function public.poll_pending(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and public._poll_open(p_slug)
    and public._poll_kana_done()
    and not exists (
      select 1 from public.poll_answers a where a.poll = p_slug and a.user_id = auth.uid()
    );
$$;
