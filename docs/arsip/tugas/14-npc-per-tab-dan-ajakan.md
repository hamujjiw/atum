# 14. Kucing tuan rumah per tab dan ajakan santai

Kerjakan setelah tugas 13, karena kucing pengguna sekarang punya nama dan varian sendiri.

## Konsep

Kucing pengguna adalah tokoh utama. Keempat karakter juga hadir sebagai tuan rumah di tab masing-masing, dalam versi aslinya:

- **Atum** di peta Belajar: kondektur Shinkansen yang memandu rute dan target harian.
- **Miko** di tab Huruf: sensei kaligrafi yang mengajarkan urutan goresan.
- **Ace** di tab Ulangan: teman latihan yang heboh saat benar dan cengeng saat salah.
- **Mochi** di tab Kata: penjaga kedai kosakata bergambar (dan nanti Feed Atum).

Kalau pengguna memilih karakter yang sama dengan tuan rumah tab (misalnya memilih Atum), tuan rumah tetap tampil dengan varian aslinya. Pastikan tidak membingungkan, misalnya tuan rumah diberi papan nama.

## Aturan karakter dan interaksi (diputuskan 29 Oktober 2026)

Setiap section punya tuan rumah sendiri, dan itu berlaku untuk semua section, bukan hanya tab Kanji. Tuan rumah **bukan hiasan diam**:

- Punya **karakter**: gaya bicara, kebiasaan, dan reaksi sesuai kepribadiannya (Atum rajin, Miko mager tapi teliti, Ace heboh dan cengeng, Mochi manja).
- **Interaktif**: bisa diketuk (bereaksi, bergerak, berganti sapaan), bereaksi pada kemajuan pengguna (kanji baru tercap, streak, salah berulang), dan memberi petunjuk atau ajakan sesuai konteks section.
- Teks sapaan dan reaksi ditulis per karakter di `id.ts` dan `en.ts`, gerak memakai rig yang ada (`CatRig`, `data-mood`) dan mengikuti aturan animasi di `CLAUDE.md`.

## Yang dibuat

1. Tuan rumah tampil kecil di kepala tiap tab (tidak memakan ruang daftar), dengan gelembung sapaan singkat yang berganti.
2. **Ajakan santai** di bawah ringkasan sesi: satu kartu kecil dari salah satu tuan rumah, bukan pop-up. Contoh:
   - Mochi: "Lagi santai? Yuk lihat 5 kata baru."
   - Ace: "Tadi ada 1 kata yang keliru. Mau benerin sekarang?"
   - Miko: "Ada kanji baru di pelajaran tadi. Mau coba goresannya?"
   Pilih yang paling relevan dengan sesi itu, dan jangan tampilkan kalau tidak ada yang relevan.
3. Obrolan kucing (`chatPartner`) tetap memilih lawan bicara yang berbeda dari karakter pengguna.

## Kriteria selesai

Tidak menambah gulir di layar satu langkah, teks di `id.ts` dan `en.ts`, gerak mengikuti aturan animasi di `CLAUDE.md`, dan tes e2e ringkasan sesi diperbarui.
