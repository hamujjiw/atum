-- Samurai, kostum langka untuk yang lolos tes awal sampai melewati Tahap 1.

alter table public.profiles drop constraint if exists profiles_costume_check;

alter table public.profiles
  add constraint profiles_costume_check check (
    costume in (
      'onigiri', 'purin', 'jas-hujan', 'maneki', 'domba', 'gurita', 'celengan',
      'jam-weker', 'katak', 'kue', 'bebek', 'dino', 'daruma', 'yukata', 'samurai'
    )
  );
