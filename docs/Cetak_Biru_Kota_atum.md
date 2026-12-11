# Cetak Biru Kota atum

Status: **berlaku** sejak 28 November 2026. Dokumen ini menetapkan bentuk, kepadatan, dan alur yang wajib diikuti
setiap kota baru di peta Paw (Okayama, Kobe, dan seterusnya). Aturan kurikulum tetap di
`docs/Pedoman_Kurikulum_atum.md` (acuan tertinggi); dokumen ini hanya menurunkan aturan itu menjadi angka yang
diukur, supaya kota baru terasa sama dengan kota yang sudah ada. Kalau keduanya berbeda, Pedoman yang berlaku.

## 1. Pengukur

`node scripts/city-metrics.mjs` mengukur semua kota langsung dari `content/` (berkas `paw-NN.json`, `stages.json`,
`letters.json`, `chats.json`, `stories.json`) dan mencetak tabel Markdown dengan kota berdampingan. Pemeriksaannya
ikut `npm run check:content`: metrik kota baru di luar patokan tanpa pengecualian yang disetujui adalah ERROR.

Kota dan nomor Paw-nya tercatat di `CITIES` dalam skrip itu: Fukuoka 1 sampai 18, Hiroshima 19 sampai 36, Okayama
37 sampai 60, Kobe 61 sampai 84, Osaka 85 sampai 108, Kyoto 109 sampai 132, Nagoya 133 sampai 156. Kota yang belum punya berkas Paw ditulis "belum ada".

## 2. Patokan

Patokan adalah **rentang gabungan Fukuoka dan Hiroshima** untuk tiap metrik: nilai terkecil sampai terbesar dari
kedua kota itu (per kota, per Paw, atau per sesi, mengikuti metriknya). Kota baru harus berada di dalam rentang itu.
Patokan ikut berubah kalau isi Fukuoka atau Hiroshima berubah; angka tidak ditulis ulang di dokumen ini supaya tidak
ada dua sumber.

| Kelompok | Metrik | Satuan yang dibandingkan |
| --- | --- | --- |
| Bentuk | Paw, tahap (2 Paw per tahap), ujian (ujian tiap tahap + ujian kota) | per kota |
| Bentuk | jari per Paw, sesi per Paw | tiap Paw |
| Bentuk | surat, obrolan, cerita | per kota |
| Kepadatan | kata baru per sesi (dan rata-ratanya per kota) | tiap sesi |
| Kepadatan | kata baru per Paw, pola baru per Paw, kanji baru per Paw | tiap Paw |
| Kepadatan | kanji baru per kota, rata-rata kanji per Paw, sebaran kanji per Paw (maks dikurangi min) | per kota |
| Kepadatan | proporsi L06/L07 di jari 1 sampai 3, proporsi tiap jenis soal (L02 sampai L09) | tiap Paw |

Tiga metrik alur berlaku mutlak untuk kota baru, tidak memakai rentang:

1. **Kata lama dikenalkan ulang = 0.** Kata dari Paw sebelumnya (kota mana pun) tidak masuk `words` lagi dengan
   `jp` atau ejaan yang sama; ia dipakai ulang dengan key lamanya (G3). Arti yang benar-benar baru ditandai
   `newSense: true` dan tidak dihitung. Fukuoka dan Hiroshima dilaporkan apa adanya (homofon lama) tanpa diperiksa.
2. **Kanji tanpa kata dikenal = 0.** Kartu kanji hanya muncul setelah kata pembawanya dikenalkan, di Paw itu atau
   sebelumnya (G33). Kanji yang sama juga tidak boleh dikenalkan di dua Paw.
3. **Paw pertama kota baru lebih ringan.** Kata baru dan kanji baru Paw pertama paling banyak sama dengan median
   kotanya, supaya perpindahan kota tidak menjadi lompatan.

## 3. Pengecualian bernama

Perubahan yang sengaja untuk tingkat yang lebih tinggi (misalnya laju kanji N4) tidak mengubah patokan. Ia ditulis
sebagai pengecualian bernama di `scripts/city-blueprint-exceptions.json`, satu entri per kota dan metrik:

```json
{ "name": "N4-kanji", "city": "okayama", "metric": "kanjiTotal", "range": [80, 100], "reason": "...", "approved": "pemilik, tanggal" }
```

- `name` dan `reason` wajib; `range` adalah rentang baru yang tetap diperiksa (tanpa `range`, metrik itu dilewati).
- Pengecualian baru hanya masuk setelah pemilik menyetujuinya lewat sesi pilot; tulis tanggal persetujuan di
  `approved` dan alasannya di pesan commit.
- Metrik alur (bagian 2, butir 1 sampai 3) tidak bisa dikecualikan.
- **Kota yang sedang dibangun:** entri `{ "name": ..., "city": ..., "building": true, "reason": ..., "approved": ... }`
  membuat semua pelanggaran kota itu (termasuk metrik alur) menjadi catatan, bukan error, **hanya selama kota itu ada
  di `HIDDEN_CITIES`** (`src/domain/city.ts`). Begitu kota dikeluarkan dari daftar itu untuk dirilis, pengecualian ini
  tidak berlaku lagi dan semua metrik diperiksa penuh. Dipakai Kobe (`kobe-sedang-dibangun`, 2 Desember 2026) sampai Kobe
  dirilis 6 Desember 2026; entrinya sudah dihapus. Dipakai lagi oleh Osaka (`osaka-sedang-dibangun`), Kyoto (`kyoto-sedang-dibangun`), dan Nagoya (`nagoya-sedang-dibangun`, disetujui pemilik 8 Desember 2026) sampai N3 dirilis; ketiga entrinya dihapus di PR rilis N3. Supaya Kobe dan kota N3 tetap di patokan, `build.py` memangkas drill
  generator tiap Paw Kobe, Osaka, Kyoto, dan Nagoya ke rentang pengecualian kotanya dan ke batas atas L06/L07 jari 1–3 Paw 1–36
  (`trim_to_ranges` dan `build_share` di `sessions.py`, seperti Okayama), tanpa melebarkan pengecualian.
- **Kota N4 berisi 24 Paw** (`kota-n4-24-paw`, disetujui pemilik 3 Desember 2026, `docs/Rancangan_N4_48_Paw_atum.md`):
  materi N4 sekitar dua kali N5, jadi Okayama (Paw 37–60) dan Kobe (Paw 61–84) masing-masing 24 Paw, 12 tahap, dan
  13 ujian (12 ujian tahap ditambah ujian kota), menggantikan `N4-bentuk-kota` (16 Paw, 8 tahap). Selama Paw 53–60
  ditulis, Okayama yang sudah rilis boleh masih 16 Paw (rentang 16 sampai 24); rentang dipersempit ke 24 saat 53–60
  rilis. Kobe yang lama bernomor 53–60 sudah dipindah ke 61–68 (spesifikasi `tools/content-generator/n4/paw61.py` dan
  seterusnya).
- **Kota N3 berisi 24 Paw** (`docs/Rancangan_N3_atum.md`, disetujui pemilik 8 Desember 2026): tingkat N3 terdiri dari tiga
  kota masing-masing 24 Paw dan 12 tahap, yaitu Osaka (Paw 85–108), Kyoto (Paw 109–132), dan Nagoya (Paw 133–156), total
  72 Paw. Sejak rilis N3, ketiganya dikeluarkan dari `HIDDEN_CITIES` (pengecualian `*-sedang-dibangun` tidak lagi aktif).
- **Pengecualian N3** (diajukan di PR rilis N3, menunggu persetujuan pemilik): untuk Osaka, Kyoto, dan Nagoya,
  `kota-n3-24-paw` (24 Paw, 12 tahap, 13 ujian), `N3-surat-per-tahap` (8 surat), `N3-kanji` (120 kanji per kota, 5 per
  Paw, sebaran 0), `N3-beban-paw` (13 sesi per Paw seperti Kobe, 3 sampai 12 kata baru per Paw, rata-rata kata baru per
  sesi 0,48 sampai 0,64), dan `N3-pasangan` (porsi L05). Osaka dan Nagoya juga memakai `N3-pilih-kalimat` (porsi L04).
  Rentang L04 dan L05 diambil dari hasil build supaya `trim_to_ranges` tidak mengubah konten. Untuk porsi L07, kota N3
  memakai satu soal tulis lebih sedikit di jari 3 dan telapak (`lean_writes` di `split24.py`) sehingga tetap di patokan
  N5 tanpa pengecualian. Kata baru Paw pertama (metrik alur) dipenuhi dengan memindah beberapa kata Paw pertama ke Paw
  kedua di spesifikasi (`n3/osaka_a.py`, `n3/kyoto_a.py`, `n3/nagoya_a.py`).

## 4. Kanji

Kanji mengikuti kebutuhan situasi Paw (G31), tidak dipaksa rata: Paw yang situasinya penuh tulisan (stasiun, papan,
menu) boleh membawa lebih banyak, Paw percakapan lebih sedikit. Batas per Paw tetap paling banyak 8 (G32), setiap
kanji punya kata yang dikenal (G33), dan sebaran kanji per Paw kota baru diperiksa terhadap patokan supaya pembagian
yang sama rata di setiap Paw ketahuan.

## 5. Urutan kerja kota baru

Mengikuti G2 (dirancang mundur):

1. Can-do kota (G1).
2. Tugas penutup kota: tes tiket ke kota berikutnya dan ujian kota.
3. Can-do per tahap dan per Paw yang menyusun tugas penutup.
4. Pemetaan pola dan kanji per Paw (kanji menurut kebutuhan situasi, bagian 4), lalu kosakata dan soal di
   `tools/content-generator/`.
5. Surat, obrolan, cerita, papan, kartu kota, dan suara.
6. Ukur dengan `node scripts/city-metrics.mjs`; perbaiki atau ajukan pengecualian bernama (bagian 3).

Paw pertama kota baru mengalir dari Paw terakhir kota sebelumnya tanpa lompatan beban (bagian 2, butir 3).

## 6. Daftar periksa PR kota baru

- [ ] Tabel `node scripts/city-metrics.mjs` (semua kota berdampingan) ditempel di deskripsi PR.
- [ ] `npm run check:content` lolos, termasuk "Cetak biru kota: 0 pelanggaran".
- [ ] Setiap pengecualian bernama punya alasan, rentang baru, dan persetujuan pemilik.
- [ ] Daftar periksa unit baru di Pedoman bagian 11 terjawab untuk setiap Paw.
- [ ] Klip suara yang kurang sudah direkam, tanpa merekam ulang klip lama.
