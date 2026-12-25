> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: Keputusan bagian 2 (Cek hasil belajar).

# Rancangan Belajar di rumah

Status: mockup disetujui pemilik pada 2 Desember 2026. Kerangka (tanpa Buku Paw PDF) dan label peta dikerjakan 3 Desember 2026; lihat Keputusan bagian 6.

Gambar: [`docs/mockup/belajar-di-rumah.jpg`](mockup/belajar-di-rumah.jpg) (8 layar, ukuran 375 x 660).

## Gagasan

Pengguna mengunduh Buku Paw (PDF per Paw: materi dan latihan), belajar dengan caranya sendiri, lalu membuktikannya lewat tes singkat di app. Paw yang lolos tercatat di peta sama seperti Paw yang diselesaikan di app.

## Alur

1. **Tab Ulangan, segmen Ujian.** Kartu "Belajar di rumah" berada paling atas dan memuat dua tombol, Buku Paw dan Cek hasil belajar. Di bawahnya Simulasi N5 (terkunci, dengan progres Paw), ujian kota, dan Contoh soal.
2. **Buku Paw.** Satu PDF per Paw, dikelompokkan per tahap dengan warna tahap. Ada panduan dicetak atau tanpa cetak. Paw yang sudah diunduh diberi centang, sedangkan Paw yang bukunya belum terbit ditandai "Segera" (buku dirilis bertahap per kuarter).
3. **Pilih level.** N5 terbuka. N4 terbuka setelah N5. Ada penjelasan tiga langkah: centang, tes singkat, lolos lalu tercatat.
4. **Centang materi.** Urutannya sama dengan daftar isi buku, dipisah per kota dan tahap. Paw yang sudah selesai di app ditandai "Lewat app" dan tidak dites. Bagian bawah menampilkan jumlah soal per keterampilan (dengar, baca, tulis) dan perkiraan waktu.
5. **Tes dalam mode ujian.** Tanpa petunjuk dan tanpa koreksi per soal. Jawaban tersimpan otomatis, ada tombol Sebelumnya, Berikutnya, dan Tandai. Audio soal dengar hanya bisa diputar terbatas.
6. **Soal menulis.** Jawaban diketik dengan papan hiragana, tidak dipilih dari pilihan.
7. **Hasil.** Skor per keterampilan, lalu hasil per Paw. Paw yang lolos langsung tercatat, dan katanya masuk antrean Ulangan. Paw yang belum lolos menampilkan letak salahnya, halaman buku, dan tautan ke pelajarannya di app. Tes berikutnya untuk Paw itu bisa dilakukan besok.
8. **Peta.** Paw yang lolos dari rumah tampil penuh emas seperti Paw yang selesai di app, dengan label "Lolos dari rumah" di telapaknya.

## Keputusan

- Lolos tes berarti Paw dianggap selesai di peta. Paw berikutnya terbuka, dan butirnya masuk SRS.
- Paw yang belum lolos bisa dites lagi keesokan harinya.
- Karakter di buku dan soal tetap Rina dan Tanaka.
- Admin membuka semua level dan Paw.

## Bergantung pada

- Produksi Buku Paw bertahap (kuarter 1: Fukuoka Paw 1 sampai 6).
- Komponen mode ujian dari pekerjaan Ujian N5 (`docs/arsip/Rancangan_Ujian_atum.md`, PR #128): navigasi soal, tandai, dan hasil yang memisahkan dilewati dan salah.
- Segmen Ulangan | Ujian di tab Ulangan.

## Belum diputuskan

- Buku Paw gratis atau premium. Gambar layar ini belum memuat pembayaran.
- Lokasi berkas PDF (Vercel atau penyimpanan lain).
- Jumlah soal per Paw dan batas lulus. Usulan awal: 3 sampai 4 soal per Paw, lolos kalau semuanya benar atau salah paling banyak satu.
