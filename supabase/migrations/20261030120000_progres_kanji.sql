-- Hafalan per pasangan kanji dan kata (Kanji di Jalan, tugas 19), kunci kanjiword:<kata>, terpisah dari items.

alter table public.srs
  add column if not exists kanji jsonb not null default '{}'::jsonb;
