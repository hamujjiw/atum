# Rencana atum JLPT (mode berbayar)

Status: **rencana diskusi**, belum dikerjakan. Dikerjakan setelah Kobe. Disusun 14 November 2026.

## Keputusan pemilik proyek

1. Persiapan JLPT dibuat sebagai **Portal JLPT** berbayar di aplikasi yang sama: satu akun, satu kucing, satu koban, streak, dan Profil bersama. Pintu masuknya di menu **Lainnya** di bar bawah. Masuk portal mengganti seluruh cangkang: tab Belajar (jalur per level N5, N4, N3 dengan unit per topik ujian), Ulangan, Huruf (kanji per level), Kata (kosakata per level), dan Ujian (simulasi dan rapor). Header "Portal JLPT · N5", warna aksen sendiri, dan tombol jelas kembali ke kota.
2. Pembayaran **lewat web dulu**; App Store dan Play Store menyusul.
3. Boleh menambah satu layanan pembayaran selain Supabase (mengubah aturan wajib 1 di CLAUDE.md saat mulai dikerjakan).
4. Harga **tidak mahal** (acuan di bawah).
5. Inti belajar (semua kota) tetap gratis.
6. Cakupan awal **N5 sampai N3**, dirilis bertahap: mesin dan N5 dulu, N4 dan N3 menyusul di paket yang sama.
7. **Satu mesin dan satu memori hafalan**: pemutar soal, suara, kanji, dan SRS dipakai bersama jalur kota; kata yang sudah dikuasai di kota langsung terhitung di portal. Progres dan SRS tidak boleh terikat ke kota (disiapkan sejak kerangka Kobe).

## Isi mode JLPT (per level, mulai N5)

| Bagian | Isi | Gratis |
| --- | --- | --- |
| Kenal ujian | Bagian ujian, waktu, batas lulus, strategi | Ya |
| Peta cakupan | Daftar tata bahasa, kata, dan kanji level itu, ditandai yang sudah dipelajari di kota atum | Ya (lihat) |
| Mini tes | Satu tes pendek per level | Ya |
| Latihan per bagian | Soal bergaya ujian (huruf dan kosakata, tata bahasa, membaca, mendengar) dengan pembahasan | Tidak |
| Tata bahasa SRS | Kalimat rumpang dengan pengulangan berjarak (acuan gaya: Bunpro) | Tidak |
| Simulasi ujian | Tes penuh dengan timer, skor per bagian, riwayat (acuan gaya: Migii) | Tidak |
| Kesiapan | Ringkasan "kosakata siap 82%, membaca 60%" | Tidak |

Soal ditulis orisinal (tidak menyalin soal resmi), memakai generator konten atum; bagian membaca dan mendengar butuh naskah baru. Teks antarmuka boleh menyebut "persiapan JLPT" secara deskriptif, tidak mengaku resmi, dan tidak menjanjikan lulus.

## Harga

Acuan (November 2026): Bunpro US$5 per bulan atau US$150 seumur hidup; Migii JLPT Rp189.050 per 3 bulan, Rp293.550 per tahun, Rp882.550 seumur hidup (harga diskon); Volingo Rp199.000 seumur hidup (11 bahasa).

Usulan atum JLPT (semua level yang tersedia, termasuk level yang ditambah nanti):

| Paket | Harga | Catatan |
| --- | --- | --- |
| Bulanan | Rp29.000 | Coba dulu |
| Tahunan | Rp149.000 | Sekitar Rp12.400 per bulan, separuh harga tahunan Migii |
| Seumur hidup | Rp299.000 | Harga awal Rp199.000 untuk yang ikut daftar tunggu |

Pembayaran web: payment gateway lokal (QRIS, e-wallet, virtual account), misalnya Midtrans atau Xendit. Webhook diterima Supabase Edge Function, status akses disimpan di tabel hak akses dengan RLS. Pembelian di dalam aplikasi seluler (biaya toko 15 sampai 30%) menyusul saat rilis seluler.

## Tab dan navigasi

Bar bawah tetap lima tempat: Belajar, Latihan (Ulangan dan Kata), Huruf, Profil, dan **Lainnya** yang membuka lembar berisi Portal JLPT, Toko, Lemari, dan Pengaturan (pola mirip aplikasi belajar populer, tanpa meniru bentuknya). Di dalam Portal JLPT bar bawah berganti ke tab portal. Dirancang di maket sebelum dipasang. Di aplikasi seluler, akses portal yang dibeli di dalam aplikasi kemungkinan wajib lewat pembelian toko (15 sampai 30%); akses yang dibeli di web tetap berlaku setelah login. Cek aturan toko saat rilis.

## Urutan

1. **Uji minat:** kartu "Persiapan JLPT, segera hadir" dengan daftar tunggu dan satu mini tes N5 gratis; ukur pendaftar.
2. **Paket N5 penuh** dan pembayaran web.
3. N4, N3, dan seterusnya; digabung dengan atum Pass di Roadmap.

## Belum diputuskan

- Angka harga final dan masa promo.
- Payment gateway (Midtrans atau Xendit).
- Bentuk akhir tab Lainnya (setelah maket).
