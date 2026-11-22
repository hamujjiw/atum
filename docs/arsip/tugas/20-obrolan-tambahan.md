# 20. Obrolan tambahan di luar paw

Status: rancangan untuk disetujui. Berasal dari pilihan 1 (30 Oktober 2026).

## Tujuan

Ngobrol bersama kucing NPC lebih sering, tanpa mengubah jalur paw. Obrolan unit yang sekarang (satu per unit, ditawarkan setelah pelajaran percakapan) tetap ada. Fitur ini menambah **obrolan pendek** yang bisa dimainkan kapan saja sebagai latihan sampingan.

## Bentuk

- **Pintu masuk:** kartu "Ngobrol" di tab Ulangan (bagian Latihan pilihan) dan tombol kecil di papan stasiun kota di Belajar. Tidak ada simpul baru di peta paw.
- **Daftar obrolan:** dikelompokkan per kota, lalu per unit. Obrolan terbuka setelah pelajaran yang memuat kalimatnya selesai (bukan setelah unit selesai), jadi pengguna bisa ngobrol sejak pelajaran pertama.
- **Ukuran:** 2–4 giliran, kurang dari satu menit. Satu obrolan per pelajaran, jadi 4 per unit dan 64 per kota, ditambah obrolan unit yang panjang.
- **Tempat dan peran:** memakai 11 latar dan pakaian obrolan yang sudah ada, ditambah tempat kota (peron, plaza, yatai, pantai) yang sudah digambar untuk layar tiba.
- **Lawan bicara:** salah satu dari tiga kucing lain, bergiliran, dengan penampilan obrolan sesuai peran (bukan kostum puzzle).
- **Hadiah:** XP kecil (setengah sesi pelajaran) dan jawaban dicatat ke SRS. Tidak memberi keping kostum, supaya keping tetap terikat ke jalur paw.
- **Tanda selesai:** cap kecil di daftar obrolan. Bisa diulang, dan percobaan ulang memberi XP lebih kecil.

## Konten

- Naskah ditulis di `tools/content-generator/mnn1/chats.py` (dan `kota2/chats2.py`) lewat `chat()` yang sama, dengan argumen `lesson='u1-l2'` untuk obrolan pendek.
- Kalimat hanya diambil dari pelajaran itu dan sebelumnya (`said()`), jadi rekamannya sudah ada.
- `check:content` memastikan tiap pelajaran punya tepat satu obrolan pendek, dan butirnya sudah diajarkan sampai pelajaran itu.

## Data

- Selesai dicatat di `progress.lessons['ngobrol:<id>']` (tanpa kolom atau migrasi baru).

## Yang perlu diputuskan pemilik proyek

1. Pintu masuknya cukup di tab Ulangan, atau juga di Belajar?
2. Apakah obrolan pendek boleh memberi keping kostum? Usulan: tidak.
3. Ditulis bertahap mulai Unit 1–4, atau sekaligus satu kota?

## Kriteria selesai

Obrolan pendek terbuka per pelajaran, bisa dimainkan dan diulang, tercatat di progres, lolos `check:content`, muat di 375 x 660, dan punya tes e2e.
