-- Mochi, kucing keempat, bisa diadopsi.

alter table public.profiles drop constraint if exists profiles_mascot_check;

alter table public.profiles
  add constraint profiles_mascot_check check (mascot in ('atum', 'miko', 'ace', 'mochi'));

-- Kostum yang sedang dipakai kucing. Kepemilikan kostum dihitung dari progres, jadi cukup pilihannya yang disimpan.

alter table public.profiles
  add column costume text check (
    costume in (
      'onigiri', 'purin', 'jas-hujan', 'maneki', 'domba', 'gurita', 'celengan',
      'jam-weker', 'katak', 'kue', 'bebek', 'dino', 'daruma', 'yukata'
    )
  );
