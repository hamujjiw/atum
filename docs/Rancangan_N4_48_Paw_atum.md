# Rancangan N4 48 Paw

Status: **disetujui** pemilik pada 3 Desember 2026 ("gedein, banyakin pawnya"; susunan Okayama 24 Paw di bagian 3:
"oke Okayama 24"). Kobe 61–84 menyusul dengan pola sisa N4 (bagian 4).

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

## 3. Okayama 24 Paw (Paw 37–60)

Keputusan pemilik 3 Desember 2026 (lewat pilot): seluruh Okayama disusun ulang menjadi 24 Paw yang seringan N5. Belum ada
pengguna yang membuka Paw Okayama, jadi isi dan id item Okayama boleh berubah; N5 (Paw 1–36) tidak disentuh.

- Okayama lama punya tepat 48 pola dan 96 kanji. Tiap Paw baru mengenalkan **2 pola** (jari 1 dan 2, diambil utuh dari
  jari pola Paw lama beserta kata, kartu, dan soalnya), jari 3 **mengulang satu pola** dari beberapa Paw sebelumnya
  sambil mengenalkan **4 kanji**, lalu jari 4, telapak, dan Ingat lagi disusun dari kalimat kedua pola itu.
- Urutan pola dan kanji sama dengan susunan lama (beban naik tetap halus); tiap tahap lama (2 Paw) menjadi 3 Paw baru,
  jadi Okayama punya 12 tahap. Ujian kota dan pamitan ada di akhir Paw 60.
- Dibangun oleh `tools/content-generator/n4/okayama24.py` dari spesifikasi lama `n4/paw37.py` sampai `paw52.py`.
- Pola dari Tabel 4 Penyelarasan (について, によると, として, おかげで, せいで, ようとする, ことにする, ことにしている,
  ことになる, ことになっている, うちに, かわりに, dan seterusnya) pindah ke Kobe (bagian 4).

| Tahap | Paw | Pola baru 1 | Pola baru 2 | Ulang | Kanji |
| --- | --- | --- | --- | --- | --- |
| 1 | 37 | んです | んですか | ulang N5 (です・ます, て-form) | 岡 道 近 遠 |
| 1 | 38 | んですが | potensial | んですか | 乗 降 作 料 |
| 2 | 39 | potensial negatif | もう〜ません・よかったら | んですか | 理 味 肉 桃 |
| 2 | 40 | ながら | し〜し | potensial | 音 楽 静 便 |
| 3 | 41 | それに・から | てあります | もう〜ません・よかったら | 利 室 開 閉 |
| 3 | 42 | ておきます | てしまいました | し〜し | 旅 館 置 忘 |
| 4 | 43 | volisional・と思っています | つもり | てあります | 決 計 画 島 |
| 4 | 44 | てみます | たほうがいい | てしまいました | 船 試 病 院 |
| 5 | 45 | ないほうがいい | でしょう・かもしれません | つもり | 薬 体 熱 晴 |
| 5 | 46 | ば・なければ | 〜ばいいですか | たほうがいい | 急 城 橋 歩 |
| 6 | 47 | なら | ように | でしょう・かもしれません | 渡 園 習 勉 |
| 6 | 48 | ようになりました | ために・のに | 〜ばいいですか | 強 使 貯 通 |
| 7 | 49 | そう (kelihatannya) | すぎます | ように | 重 軽 甘 買 |
| 7 | 50 | やすい・にくい | そうです (katanya) | ために・のに | 物 選 祭 予 |
| 8 | 51 | らしい | ようです・みたいです | すぎます | 報 風 雲 雪 |
| 8 | 52 | pasif | pasif merugikan | そうです (katanya) | 落 怒 褒 盗 |
| 9 | 53 | pasif (tempat/umum) | kausatif | ようです・みたいです | 壊 割 働 早 |
| 9 | 54 | kausatif izin | させてください | pasif merugikan | 帰 許 頼 運 |
| 10 | 55 | か・かどうか | のは・のが | kausatif | 知 考 質 問 |
| 10 | 56 | ので | sonkeigo khusus | させてください | 調 美 客 席 |
| 11 | 57 | おVください | おVになります | のは・のが | 待 座 茶 様 |
| 11 | 58 | kenjougo khusus | おVします | sonkeigo khusus | 申 参 届 送 |
| 12 | 59 | ていただけませんか | ところ | おVになります | 助 礼 始 終 |
| 12 | 60 | たばかり | あいだに | おVします | 着 発 次 別 |

Judul Paw ada di `TITLES` pada `okayama24.py`; judul tahap di `t.home.okayamaPawStages`.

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
- Kanji: 192 kanji N4 dibagi ke 48 Paw, tepat 4 per Paw. Okayama memakai 96 kanji lamanya (4 per Paw, urutan lama);
  Kobe memakai 96 kanji rancangan Kobe (4 per Paw rata-rata, menurut kebutuhan situasi).
- Kata baru per sesi tetap mengikuti G10. Karena tiap Paw Okayama hanya 2 pola, kata baru per Paw (10 sampai 29) dan
  rata-rata kata baru per sesi (sekitar 1,2) lebih rendah dari N5; batasnya dicatat di pengecualian `N4-beban-paw`,
  begitu juga porsi jenis soal yang sedikit bergeser (L05, L06, L09). Rentang itu disetujui pemilik lewat pilot
  pada 3 Desember 2026.
- Warna tahap: `tahapOf` berputar per 8, jadi tahap 9–12 memakai warna 1–4 lagi; tahap berurutan tetap tidak
  sewarna.

## 6. Yang ikut berubah

- Ujian kota Okayama pindah ke akhir Paw 60 (12 ujian tahap otomatis dari jumlah Paw); tes tiket Okayama ke Kobe
  diperbarui di PR berikutnya; bagian Okayama di tes penempatan mengikuti 24 Paw dengan sendirinya.
- Belum ada pengguna Okayama, jadi tidak ada progres lama yang perlu dijaga.
- Profil: bobot N4 menjadi 24 + 24 langkah.
- Obrolan, cerita, surat, dan papan untuk tahap baru mengikuti Cetak Biru (per kota, bukan per tahap).

## 7. Urutan kerja

1. Pemilik menyetujui tabel bagian 3 (selesai, 3 Desember 2026).
2. Pindahkan berkas Kobe ke nomor 61 dan seterusnya, perbarui `CITIES`, dan catat pengecualian Cetak Biru (selesai, PR
   #176).
3. Okayama 24 Paw: susunan ulang 37–60 lewat `okayama24.py`, kanji 4 per Paw, judul tahap 9–12, suara (PR 1); ujian kota
   dan tes tiket (PR 2); obrolan, cerita, surat, dan papan per 12 tahap (PR 3).
4. Kobe 61–84 dengan pola Tabel 4 dan sisa N4, lalu rilis Kobe (PR 4 dan seterusnya).
