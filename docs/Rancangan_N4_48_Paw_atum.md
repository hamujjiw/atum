# Rancangan N4 48 Paw

Status: **rancangan**; arah disetujui pemilik pada 3 Desember 2026 ("gedein, banyakin pawnya"). Pembagian pola per
tahap baru menunggu persetujuan pemilik sebelum spesifikasi Paw ditulis. Acuan: `docs/Pedoman_Kurikulum_atum.md`
(tertinggi), `docs/Cetak_Biru_Kota_atum.md`, `docs/Penyelarasan_Pola_N4_atum.md`, `docs/Pemetaan_Okayama_N4_atum.md`,
dan `docs/Pemetaan_Kobe_N4_atum.md`.

## 1. Keputusan

N4 tetap dua kota, Okayama dan Kobe, tetapi tiap kota berisi **24 Paw dalam 12 tahap** (2 Paw per tahap), bukan 16
Paw dalam 8 tahap. Total N4 menjadi **48 Paw**, dari 32.

Alasannya, rancangan 32 Paw membuat N4 lebih padat daripada N5, padahal materinya lebih berat:

| | N5 (Paw 1–36) | N4 rancangan lama (32 Paw) | N4 baru (48 Paw) |
| --- | --- | --- | --- |
| Kanji baru | 98 (Hiroshima 5,4 per Paw) | 192 (6 per Paw, perlu pengecualian "laju kanji N4") | 192 (4 per Paw, di dalam patokan) |
| Slot pola | 3 per Paw | 3 per Paw, sekitar 25 pola N4 ditunda ke N3 (Penyelarasan Tabel 4) | 3 per Paw, pola yang ditunda kembali ke N4 |
| Ruang ulang | ada | sempit: keigo, pasif, dan kausatif masing-masing satu Paw | pola berat dapat Paw lanjutan |

## 2. Nomor Paw

| Kota | Tahap | Paw | Keadaan sekarang |
| --- | --- | --- | --- |
| Okayama | 1–8 | 37–52 | sudah rilis, tidak berubah id |
| Okayama | 9–12 | 53–60 | baru |
| Kobe | 1–12 | 61–84 | baru |

- Id `paw-37` sampai `paw-52` tetap (CLAUDE.md aturan 8); `CURRICULUM_VERSION` tidak naik karena Paw hanya bertambah.
- Berkas Kobe yang sudah ada di `content/paw-53.json` sampai `paw-60.json` belum pernah tampil ke pengguna (Kobe ada
  di `HIDDEN_CITIES`, hanya admin yang bisa membukanya). Isinya dipindah ke nomor Kobe yang baru (61 dan seterusnya)
  sebelum Okayama 53–60 ditulis. Progres admin untuk nomor lama boleh hilang.
- `CITIES` di `scripts/city-metrics.mjs` menjadi Okayama 37–60 dan Kobe 61–84.

## 3. Okayama tahap 9–12 (Paw 53–60)

Okayama sekarang ditutup Paw 52 (pamit dari Okayama). Pamitan pindah ke Paw 60. Paw 52 diisi ulang sebagai Paw biasa
tahap 8 (id tetap, isi berubah; pengguna yang sudah menyelesaikannya tetap dianggap selesai).

Usulan can-do tambahan, tetap A2 awal: pengguna sudah tinggal agak lama di Okayama dan mulai ikut kegiatan warga.

| Tahap | Paw | Situasi | Pola (dari Tabel 4 Penyelarasan dan pola berat yang diulang) |
| --- | --- | --- | --- |
| 9 | 53–54 | kanal Kurashiki, ikut tur berpemandu | について; によると; として; ulang そうだ kabar |
| 10 | 55–56 | festival Momotaro, ikut panitia | おかげで; せいで; ようとする; ようとしない |
| 11 | 57–58 | kerja paruh waktu di toko oleh-oleh (kibidango) | ことにしている; ことになっている; ulang keigo toko (Paw 50–51) |
| 12 | 59–60 | pamit dari Okayama, menulis surat terima kasih | うちに・ないうちに; かわりに; pamitan (isi lama Paw 52) |

## 4. Kobe tahap 1–12 (Paw 61–84)

Delapan tahap Kobe di `Pemetaan_Kobe_N4_atum.md` tetap urutannya dan menjadi tahap 1–8 (Paw 61–76). Empat tahap
tambahan (Paw 77–84) sebelum pamitan:

| Tahap | Paw | Situasi | Pola |
| --- | --- | --- | --- |
| 9 | 77–78 | les memasak dan kebiasaan sehat | ば〜ほど; ほど〜ない; てばかりいる; ずに |
| 10 | 79–80 | rapat warga dan aturan apartemen | べきだ・べきではない; としたら; ulang pasif dan kausatif (Okayama tahap 6) |
| 11 | 81–82 | jalan-jalan sore dengan teman, cerita lama | っけ; なんか; っぽい; っぱなし |
| 12 | 83–84 | perpisahan dan persiapan ke kota berikutnya | たびに; ついでに; isi lama Paw 68 (ばよかった, といい, のに) |

Pembagian di tabel 3 dan 4 masih usulan: diperiksa lagi terhadap daftar N4 di Penyelarasan bagian 2 supaya tidak ada
pola N4 sehari-hari yang terlewat, dan pola yang lebih tepat di N3 tetap di Tabel 4.

## 5. Kepadatan dan Cetak Biru

- Cetak Biru mengukur "Paw per kota" dan "tahap per kota" terhadap rentang Fukuoka dan Hiroshima (18 Paw, 9 tahap).
  Kota N4 dengan 24 Paw dan 12 tahap butuh pengecualian bernama `kota-n4-24-paw` (alasan: materi N4 sekitar dua kali
  N5) yang dicatat di Cetak Biru bagian 3.
- Pengecualian "laju kanji N4" tidak dipakai lagi: 192 kanji dibagi ulang ke 48 Paw (4 per Paw rata-rata, tetap
  menurut kebutuhan situasi, paling banyak 8). Okayama 37–52 yang sudah rilis tidak diubah kanjinya; kanji yang belum
  diajarkan dari rancangan Kobe dibagi ke Paw Kobe yang lebih banyak.
- Kata baru per sesi tetap mengikuti G10 dan patokan.
- Warna tahap: `tahapOf` berputar per 8, jadi tahap 9–12 memakai warna 1–4 lagi; tahap berurutan tetap tidak
  sewarna.

## 6. Yang ikut berubah

- Ujian kota Okayama pindah ke akhir Paw 60; tes tiket Okayama ke Kobe dan bagian Okayama di tes penempatan ikut
  bertambah kelompok tahap 9–12.
- Pengguna yang sudah lulus ujian kota Okayama tidak diminta ujian ulang; Paw 53–60 terbuka sebagai lanjutan.
- Profil: bobot N4 menjadi 24 + 24 langkah.
- Obrolan, cerita, surat, dan papan untuk tahap baru mengikuti Cetak Biru (per kota, bukan per tahap).

## 7. Urutan kerja

1. Pemilik menyetujui tabel bagian 3 dan 4.
2. Pindahkan berkas Kobe ke nomor 61 dan seterusnya, perbarui `CITIES`, dan catat pengecualian Cetak Biru.
3. Spesifikasi dan konten Okayama 53–60, lalu rilis (Okayama sudah terbuka di peta).
4. Kobe 61–84, lalu rilis Kobe.
