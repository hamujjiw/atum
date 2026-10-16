-- Progres tab Kata, terpisah dari butir pelajaran di kolom items.

alter table public.srs
  add column if not exists words jsonb not null default '{}'::jsonb;
