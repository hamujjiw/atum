> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: isi kota di `content/`, Penyelarasan_Pola_N3_atum.md, dan Keputusan bagian 2.

# Rancangan N3 72 Paw

Status: **sedang dibangun**, tanpa menunggu persetujuan (perintah pemilik di master prompt N3, 8 Desember 2026). Osaka
sudah ditulis di PR ini; Kyoto dan Nagoya menyusul di PR terpisah. Ketiga kota ada di `HIDDEN_CITIES`, jadi hanya
admin dan akun demo yang diizinkan bisa membukanya sampai PR rilis.

## 1. Keputusan

N3 berisi **tiga kota** (Osaka, Kyoto, Nagoya), masing-masing **24 Paw dalam 12 tahap** (2 Paw per tahap), total
**72 Paw**. Rute Shinkansen berlanjut ke timur dari Kobe. Bentuknya sama dengan Kobe (`Rancangan_N4_48_Paw_atum.md`
bagian 4): tiap Paw mengenalkan 2 pola, jari 3 mengulang 1 pola, jadi tetap paling banyak 3 slot pola per Paw.

| | N4 (Paw 37–84) | N3 (Paw 85–156) |
| --- | --- | --- |
| Kota | 2 (Okayama, Kobe) | 3 (Osaka, Kyoto, Nagoya) |
| Kanji baru | 192 (4 per Paw) | sekitar 343 (sekitar 5 per Paw) |
| Slot pola | 2 baru + 1 ulang | 2 baru + 1 ulang |
| Bahasa | tanpa romaji | tanpa romaji |

Alasannya: masih ada sekitar 294 kanji N3 dan 49 kanji N4/N5 yang belum diajarkan di Paw 1–84. Dua kota akan butuh 7
kanji per Paw; tiga kota cukup sekitar 5.

## 2. Nomor Paw

| Kota | id | Tahap Paw | Paw | Tahap lama (kartu kota) |
| --- | --- | --- | --- | --- |
| Osaka | `osaka` | 5001–5012 | 85–108 | 34–41 |
| Kyoto | `kyoto` | 6001–6012 | 109–132 | PR Kyoto |
| Nagoya | `nagoya` | 7001–7012 | 133–156 | PR Nagoya |

- Id Paw 1–84 tidak berubah; `CURRICULUM_VERSION` tidak naik karena Paw hanya bertambah.
- Ujian kota di tahap terakhir peta Paw (`paw-osaka-ujian`), ujian tingkat per tahap dari dua Paw-nya.
- Kyoto dan Nagoya sudah terdaftar di `CITY_IDS` dan `HIDDEN_CITIES`, tetapi belum punya isi.

## 3. Osaka 24 Paw (Paw 85–108)

Situasi: tiba dan mulai kerja di Osaka, kuliner, Kuromon dan shotengai, Midosuji, Festival Tenjin, rapat kantor,
panggung komedi, hujan, tetangga, kenangan, dan pamitan. Pola diambil dari daftar calon pembuka N3 di bagian 4
rancangan N4 (pola yang dulu ditunda), ditambah pola N3 umum. Sumbernya 16 Paw sumber berisi 3 pola
(`n3/osaka_a.py`, `n3/osaka_b.py`), dipecah `n3/osaka24.py` lewat `n4/split24.py` seperti Kobe, dengan
`kanji_per=5`.

| Tahap | Paw | Judul | Pola baru 1 | Pola baru 2 | Ulang | Kanji | Kata baru |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 85 | Baru tiba di Osaka | V(た)ばかり | V(kamus)ことになっている | — | 同 社 員 題 意 | 9 |
| 1 | 86 | Hari pertama kerja | V(ない)ずに | Nとして | — | 不 用 度 以 界 | 8 |
| 2 | 87 | Aturan kantor | Nにとって | V(kamus)べきだ | V(kamus)ことになっている | 教 売 台 広 足 | 8 |
| 2 | 88 | Kota kuliner | V(ば) V(kamus)ほど | N1はN2ほど〜ない | Nとして | 銀 験 英 去 答 | 10 |
| 3 | 89 | Pengin banget | Aくて／V(たい)くてたまらない | 〜わけだ | V(kamus)べきだ | 注 古 図 週 紙 | 10 |
| 3 | 90 | Belanja di pasar | 〜わけではない | 〜わけがない | N1はN2ほど〜ない | 黒 夕 鳥 牛 犬 | 6 |
| 4 | 91 | Ngobrol santai | 〜っけ | Nなんか | 〜わけだ | 議 民 連 回 米 | 7 |
| 4 | 92 | Tiap kali lewat | N／V(ます)っぽい | V(kamus)／Nのたびに | 〜わけがない | 経 最 現 当 治 | 6 |
| 5 | 93 | Sekalian jalan | V(kamus/た)／Nのついでに | 〜おきに | Nなんか | 取 加 受 初 指 | 9 |
| 5 | 94 | Kebiasaan buruk | V(て)ばかりいる | V(ます)っぱなし | V(kamus)／Nのたびに | 将 向 際 面 側 | 10 |
| 6 | 95 | Festival Tenjin | N／V(ます)がち | Nさえ | 〜おきに | 任 引 興 増 確 | 12 |
| 6 | 96 | Habis festival | 〜くらい | Nだらけ | V(ます)っぱなし | 標 格 局 状 球 | 8 |
| 7 | 97 | Rencana batal | V(kamus)つもりだった | V(て)も構わない | Nさえ | 役 付 由 難 優 | 7 |
| 7 | 98 | Beda daerah | V(kamus)ことはない | Nによって | Nだらけ | 収 番 術 配 声 | 8 |
| 8 | 99 | Rapat kantor | Nに対して | Nに関して | V(て)も構わない | 然 葉 形 好 頭 | 9 |
| 8 | 100 | Panggung komedi | V(た/ない)ふりをする | 〜くせに | Nによって | 失 差 横 呼 達 | 10 |
| 9 | 101 | Makin lama makin | V(ます)ようがない | V(kamus)一方だ | Nに関して | 良 満 突 路 他 | 8 |
| 9 | 102 | Di tengah hujan | V(た)とたん | Nの最中に | 〜くせに | 速 号 苦 具 辞 | 7 |
| 10 | 103 | Bantu tetangga | V(kamus/ない)ように | V(ない)ことはない | V(kamus)一方だ | 込 顔 宿 覚 留 | 7 |
| 10 | 104 | Kenangan lama | V(kamus/ない)わけにはいかない | V(た)ものだ | Nの最中に | 散 喜 押 曲 払 | 7 |
| 11 | 105 | Kunci belajar | V(kamus)ことだ | 〜からこそ | V(ない)ことはない | 庭 勤 居 困 刻 | 9 |
| 11 | 106 | Dibanding kota lain | Nに比べて | 〜わりに | V(た)ものだ | 願 絵 越 欲 互 | 8 |
| 12 | 107 | Apa pun yang terjadi | Nにしては | たとえ〜ても | 〜からこそ | 束 列 遊 迷 夢 | 6 |
| 12 | 108 | Sampai jumpa, Osaka | 〜うえに | V(た)からには | 〜わりに | 緒 草 暮 慣 泳 | 6 |

- 120 kanji N3 Osaka (`n3/kanji_osaka.py`), tepat 5 per Paw, tidak ada yang sudah diajarkan di Paw 1–84. Tiap
  kanji dikenalkan lewat kata pembawa yang sudah dikenal (G33); kanji yang kata pembawanya baru muncul di Paw
  sesudahnya digeser ke Paw itu.
- Kanji N3 hanya masuk tingkat kanji (`ejaan.extend_level`) selama Osaka dibangun, jadi teks dan furigana Paw 1–84
  tidak berubah.
- Paw pertama dan kedua belum punya pola ulang.

## 4. Kosakata dan beban

- Kata baru per sesi mengikuti G10: paling banyak 3, atau 2 di sesi yang mengenalkan pola baru, dan 1 pola baru per
  sesi.
- Kata baru per Paw Osaka 6 sampai 12 (tabel bagian 3), di dalam rentang Kobe.
- Pola berat (わけだ・わけではない・わけがない, ことはない・ないことはない, ように) mendapat Paw lanjutan atau
  jari ulang.

## 5. Jembatan beban

`python3 tools/content-generator/jembatan.py` sesudah Osaka: lihat bagian 7.

## 6. Isi kota Osaka

Mengikuti Kobe: 24 Paw, ujian tahap dan ujian kota, papan kota (`n3/kota5.py`), 8 obrolan kucing, 8 cerita, 8 surat
Tegami, tiket masuk, suara, dan kartu kota.

Osaka tidak punya unit lama, jadi kegiatannya tersambung langsung ke tahap peta Paw (keputusan pemilik 8 Desember 2026:
"Sambungkan ke tahap Paw"). Delapan tahap berkegiatan (2, 3, 5, 6, 8, 9, 11, 12): obrolan memakai id Paw pertama tahap
(`paw-87`, `paw-89`, ...) dan terbuka setelah telapaknya lulus, cerita memakai id Paw kedua tahap, dan surat terbuka
setelah tahap petanya selesai (`pawStage`). Tiket `tiket-osaka` menguji isi Kobe (Paw 61–84) dan lulus 85% membuka
`paw-85`. Kalimat kegiatan diperiksa generator (`n3/kegiatan_osaka.py`): hanya kata, pola, dan kanji yang sudah diajarkan
sampai Paw pemicunya; kanji yang belum dipelajari hanya muncul dalam tulisan kata Paw (bertanda furigana).

## 7. Perlu keputusan pemilik

- Cetak Biru: kota 24 Paw dan 12 tahap dengan 5 kanji N3 per Paw di luar patokan Fukuoka + Hiroshima. Pemilik
  menyetujui pengecualian sementara `osaka-sedang-dibangun` (8 Desember 2026) selama Osaka tersembunyi. Sebelum rilis,
  pengecualian bernama yang tetap (seperti `kota-n4-24-paw` untuk N4) perlu diputuskan pemilik.
