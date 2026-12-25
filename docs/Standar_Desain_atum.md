# Standar desain atum

Satu halaman untuk bentuk tampilan yang berlaku sekarang. Layar baru memakai bentuk di bawah, bukan membuat bentuk sendiri. Alasan dan riwayatnya ada di [`Keputusan_atum.md`](Keputusan_atum.md) bagian 5 dan 6, ukuran huruf Jepang di [`Pedoman_Tata_Letak_Soal_atum.md`](Pedoman_Tata_Letak_Soal_atum.md). Kanvas eksplorasi lama di claude.ai hanya riwayat, bukan acuan.

## Rasa atum

- Tenang dan bersih. Satu layar satu pesan, teks seminimal mungkin, tidak ramai.
- Lucu dari kucingnya, bukan dari hiasan. Maskot selalu versi 2.5D yang sekarang (`CatRig2D`), utuh, dan tidak pernah tampak macet.
- Khas atum sendiri: paw, kota Jepang, dan empat musim. Tidak meniru gaya aplikasi lain.
- Warna rata dan matte. Emas hanya untuk Maneki dan pencapaian.

## Pakai bentuk yang sudah ada

| Kebutuhan | Bentuk |
| --- | --- |
| Aksi utama | `Button` gaya mochi: warna rata, sudut 20 px, tepi bawah 4 px. Satu per layar |
| Aksi sekunder | `Button` `ghost`, atau `DrillTile` untuk pilihan latihan sejajar (grid 2 kolom) |
| Pelajari dan Latihan di tab | `DrillActions`; pilihannya terbuka di tempat, bukan popup |
| Pilihan 2 sampai 4 | `Segmented` |
| Pilih kota | `CitySignPicker` (papan stasiun) |
| Kepala tab dan halaman | Kelas bersama di `Page.module.css` (`topBar`, `topTitle`, `sectionLabel`) |
| Detail | `BottomSheet`, tampil di tengah layar |
| Pesan pendek | `Modal` atau `SheetMessage`: satu kalimat utama dan satu keterangan |
| Pengumuman berhalaman | `SlideModal`: satu pesan per halaman |
| Paket | `MedallionCat` dan `PlanCards`: medalion matte, biru untuk sorotan, emas untuk Maneki |
| Pengguna baru | `FlowHero` dan `FlowProgress`: pemandangan musim, satu pertanyaan, lalu pilihan |
| Rak buku | `BooksLayout`: satu kolom, satu kartu per tahap, sampul dua per baris |
| Judul tahap di peta | Judul di antara dua landmark kota (`CitySkyline`) di atas garis berwarna tahap, tanpa papan |
| Latar pemandangan | `SeasonalBackdrop` empat musim, tanpa semak, Gunung Fuji, pagoda, atau torii |
| Ikon | `Icon` (Siluet Atum, dua lapis satu warna). Satu ikon satu makna |

## HP dan desktop

- Dirancang dari 360 px. Layar satu langkah muat tanpa gulir di 360 x 640 dan 375 x 660.
- Desktop satu blok di tengah layar, tombol tepat di bawah isi, tanpa bar bawah. Tampilan HP tidak boleh ditempel begitu saja di desktop.
- Kotak sejenis dalam satu layar sama lebar dan sama tinggi.

## Yang tidak dipakai

Titik tengah, teks terpotong titik tiga, teks bertumpuk, popup bertumpuk, gradasi dan bayangan buram pada tombol, sudut runcing, emoji sebagai ikon, kepala kucing tanpa badan di atas kucing lain, serta kode warna atau ukuran huruf di luar `src/styles/tokens.css`.

## Sebelum membangun

1. Tunjukkan pratinjau lengkap ke pemilik: semua layarnya, HP dan desktop, bahasa Indonesia dan Inggris.
2. Sesudah disetujui, bangun dari bentuk di atas.
3. Bentuk baru yang disetujui ditambahkan ke halaman ini di hari yang sama.
