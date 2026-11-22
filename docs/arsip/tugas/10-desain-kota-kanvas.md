# 10. Desain kota: kanvas eksplorasi Fukuoka dan Hiroshima

## Tujuan

Menetapkan gaya visual sistem kota sebelum dibangun di aplikasi. Hasilnya kanvas desain (artifact claude.ai), bukan kode aplikasi.

## Isi kanvas

Untuk Fukuoka dan Hiroshima:

1. **Papan nama stasiun** (ekimeihyō): nama kota dalam kanji besar, hiragana dan romaji, stasiun sebelum dan sesudahnya. Dua atau tiga gaya.
2. **Siluet kota**: garis cakrawala dengan ikon khas (Fukuoka: menara dan yatai; Hiroshima: torii Miyajima). Gaya sama dengan latar obrolan kucing (`src/assets/scene/`, `tools/scene-generator/scenes.py`).
3. **Cap stasiun** (eki stamp): satu cap per kota, gaya tinta stempel.
4. **Tiket Shinkansen** Fukuoka → Hiroshima.
5. **Kartu pilih kota** yang menggabungkan papan stasiun, siluet, dan progres.
6. **Sketsa alur animasi pembuka**: kereta tiba, papan stasiun muncul, cap tercetak.

## Aturan desain

- Ikuti `CLAUDE.md`: token warna dari `src/styles/tokens.css`, Plus Jakarta Sans, teks Jepang dengan font Jepang sistem, mode terang dan gelap.
- Identitas kota lewat ilustrasi, papan, dan cap, **bukan** warna. Warna tahap (`data-tahap`) tetap.
- Kanvas desain acuan atum: lihat tautan di `CLAUDE.md`.

## Kriteria selesai

Pemilik proyek memilih gaya. Setelah itu, keputusan dicatat di `CLAUDE.md` bagian Keputusan dan dipakai di tugas 11.
