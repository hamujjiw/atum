# 22. Cerita bergambar, satu per paw

Status: **tahap pertama selesai**, lihat Hasil di bawah. Berasal dari pilihan 7 (30 Oktober 2026).

## Tujuan

Memberi bacaan yang lebih panjang dari satu kalimat, dalam bentuk komik pendek yang menyenangkan. Satu cerita per unit (satu per paw), terbuka setelah ulangan unit lulus, sebagai hadiah dan penutup unit.

## Bentuk

- **4–6 panel** vertikal yang digulir satu per satu (satu panel per layar di HP, muat di 375 x 660).
- Tiap panel: latar (memakai latar obrolan dan latar kota yang sudah ada), satu atau dua kucing ber-rig dengan pose dan ekspresi (`mood`), dan gelembung berisi teks Jepang.
- Teks bisa diketuk per kata untuk melihat arti (sama dengan soal), dan setiap gelembung bisa diputar suaranya.
- Furigana dan romaji mengikuti pengaturan yang ada.
- Diakhiri **2–3 pertanyaan pemahaman** ("Kenapa Miko tidak jadi makan ramen?") dengan pilihan jawaban dalam bahasa Indonesia, supaya yang diuji pemahaman, bukan hafalan kalimat.
- Ceritanya menyambung antar unit: kucingmu jalan-jalan di kota bersama tiga kucing lain, jadi tiap kota terasa seperti satu musim cerita.

## Konten

- Naskah di generator baru (`tools/content-generator/mnn1/stories.py`), per panel: latar, kucing beserta posisi dan suasana hati, dan kalimat Jepang yang diambil dari kalimat unit itu dan sebelumnya (`said()`), ditambah sedikit kalimat baru yang tetap hanya memakai butir yang sudah diajarkan.
- Ditulis ke `content/stories.json`.
- `check:content` memastikan semua butir sudah diajarkan, ada 4–6 panel, dan pertanyaan pemahamannya punya tepat satu jawaban benar.

## Tampilan

- Simpul cerita kecil (ikon buku) di bawah bantalan paw setelah ulangan unit lulus, bukan jari baru. Tidak mengubah hitungan pelajaran atau keping.
- Animasi panel masuk singkat (150–250 ms) dan ekspresi kucing lewat rig yang sudah ada.

## Yang perlu diputuskan pemilik proyek

1. Simpul cerita di peta (di bawah bantalan), atau hanya di daftar terpisah?
2. Cerita menyambung sepanjang kota, atau berdiri sendiri per unit?
3. Mulai dengan 2 unit percobaan dulu?

## Kriteria selesai

Cerita Unit 1 dan 2 bisa dibaca, didengar, dan dijawab; muat di 375 x 660; mode gelap benar; lolos `check:content`; ada tes e2e.

## Hasil (30 Oktober 2026)

Keputusan yang diambil: cerita dibuka dari lembar unit (tombol "Baca cerita unit ini") setelah ulangan unit lulus, tanpa simpul baru di peta; ceritanya menyambung sepanjang kota; mulai dengan Unit 1 (Teman baru di taman) dan Unit 2 (Payung di toko). Tanpa XP dan tanpa SRS, hasilnya dicatat di `progress.lessons['cerita-<unit>']`. Kalimat baru di luar pelajaran hanya satu (わたしのともだちです。) dan belum punya rekaman. Cerita Unit 3 sampai 16 menyusul di hari yang sama, menyambung sampai Ace berangkat kuliah di Unit 16. Lanjutan: cerita Kota 2.
