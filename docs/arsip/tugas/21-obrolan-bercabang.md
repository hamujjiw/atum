# 21. Obrolan bercabang

Status: rancangan untuk disetujui. Berasal dari pilihan 2 (30 Oktober 2026). Dikerjakan setelah tugas 20, karena memakai format naskah yang sama.

## Tujuan

Pilihan jawabanmu mengubah arah obrolan. Tidak ada jawaban salah, hanya akhir yang berbeda, jadi obrolan terasa hidup dan layak diulang.

## Bentuk

- Giliran bisa punya beberapa balasan yang **sama-sama wajar**, dan masing-masing menuju giliran berikutnya yang berbeda. Contoh di yatai: "からいものは食べられません" membuat penjual menawarkan menu tanpa cabai, sedangkan "はい、食べられます" membuat penjual menawarkan menu pedas spesial.
- Balasan yang **tidak nyambung** tetap ada sebagai pengecoh dan dinilai salah seperti sekarang, supaya tetap ada latihan memilih kalimat yang benar.
- Satu obrolan bercabang punya 2–3 akhir. Akhir yang sudah ditemukan ditandai di daftar obrolan ("2 dari 3 akhir"), jadi ada alasan mengulang.
- Giliran ketik tetap ada. Ketikan dicocokkan ke balasan terdekat dari semua cabang yang wajar (`gradeClosest`), lalu obrolan mengikuti cabang itu.

## Konten

- `turn()` mendapat `branches=[(balasan, giliran_berikutnya), ...]`, dan `chat()` menerima naskah berbentuk graf kecil, bukan daftar.
- `check:content` memastikan setiap cabang berakhir, tidak ada giliran yang tidak terjangkau, semua kalimat sudah diajarkan, dan setiap jalur paling banyak 5 giliran.
- Dipakai untuk sebagian obrolan saja (misalnya satu per unit), bukan semuanya, supaya penulisannya tetap terkendali.

## Data

- Akhir yang ditemukan dicatat di `progress.lessons['ngobrol:<id>'].bestAccuracy` sebagai bit akhir, tanpa migrasi. Kalau ternyata janggal, dibahas lagi.

## Yang perlu diputuskan pemilik proyek

1. Obrolan bercabang menggantikan sebagian obrolan pendek tugas 20, atau jadi jenis tersendiri?
2. Apakah menemukan semua akhir diberi hadiah (misalnya cap khusus)?

## Kriteria selesai

Minimal satu obrolan bercabang per unit di Kota 1, semua cabang bisa dicapai di tes e2e, dan lolos `check:content`.
