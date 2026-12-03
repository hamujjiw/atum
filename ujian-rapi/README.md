# Bukti perapian teks Jepang ujian dan layar hasil (#153, #154)

`teks/before-*` dan `teks/after-*` per lebar 360 (360 x 640), 375 (375 x 660), 1440 (1440 x 900):
`kosakata3`, `kosakata12` (bagian 1), `tatabahasa8`, `tatabahasa12`, `tatabahasa19` (bagian 2),
`mendengar1`, `mendengar4` (bagian 3), `review-listen` dan `review-info` (Lihat soal), `result`.

`hasil/<lebar>-<pass|fail>-*`: pembuka dengan pengawas, hitung mundur, soal, jeda, hasil (sedang terisi, konfeti, akhir), dan `card` (kartu PNG).
Semua layar hasil muat tanpa gulir sampai tombol di 360 x 640, 375 x 660, 390 x 844, dan 1440 x 900.

Catatan: tangkapan "before" diambil sebelum Noto Sans CJK JP terpasang di kontainer, jadi angkanya jatuh ke font Latin tebal (masalah yang dilaporkan). "after" memakai Noto Sans CJK JP, yang kini ada di `--font-jp` untuk Android.
