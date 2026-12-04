# Rancangan N4 48 Paw

Status: **disetujui** pemilik pada 3 Desember 2026 ("gedein, banyakin pawnya"; susunan Okayama 24 Paw di bagian 3:
"oke Okayama 24"). Susunan Kobe 24 Paw di bagian 4 disetujui pada hari yang sama (pilihan B, tujuh tukaran pola).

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
- Sebagian pola dari Tabel 4 Penyelarasan kembali ke N4 di Kobe (bagian 4); sisanya tetap calon pembuka N3.

| Tahap | Paw | Pola baru 1 | Pola baru 2 | Ulang | Kanji |
| --- | --- | --- | --- | --- | --- |
| 1 | 37 | んです | んですか | — | 岡 道 近 遠 |
| 1 | 38 | んですが | potensial | — | 乗 降 作 料 |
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

## 4. Kobe 24 Paw (Paw 61–84)

Keputusan pemilik 3 Desember 2026 (lewat pilot): Kobe memakai cara yang sama dengan Okayama 24 (pilihan B).

- Rancangan Kobe di `Pemetaan_Kobe_N4_atum.md` punya 48 pola dan 96 kanji (tidak ada yang sudah diajarkan di N5 atau
  Okayama). Tiap Paw mengenalkan **2 pola** dan **4 kanji** dengan urutan yang sama, jari 3 mengulang satu pola dari
  Paw sebelumnya, dan 12 tahap masing-masing 2 Paw. Situasi mengikuti Pemetaan (apartemen, sampah, tetangga, paket,
  rumah hangat, klinik, Rokko, cuaca, balai warga, kereta, siaga bencana, kerja bakti, kafe, Kitano, nabe,
  perpisahan).
- Tujuh slot Pemetaan diganti pola Tabel 4 yang kembali ke N4 (ditebalkan di tabel):

  | Slot Pemetaan | Diganti |
  | --- | --- |
  | てすみません | おかげで・せいで |
  | てくれてありがとう | について・によると |
  | Vて (minta santai) | ようとする |
  | とか | ことにしている |
  | おきに | うちに |
  | から作る・でできている | かわりに |
  | って (kutipan) | としたら |

- Pola yang keluar boleh tetap muncul sebagai ungkapan di obrolan, tanpa kartu pola dan tanpa diuji sebagai pola.
- Sisa Tabel 4 (べきだ・べきではない, ば〜ほど, ほど〜ない, ほど・くらい (derajat), っけ, なんか, っぽい, っぱなし, てばかりいる, ずに, たびに,
  ついでに, として, によって, ことになっている, わけだ, もう少しで〜ところだった, ようとしない) menjadi calon pembuka N3.
- Spesifikasi `n4/paw61.py` sampai `paw68.py` (Pemetaan tahap 1–4) dipakai ulang; Pemetaan tahap 5–8 ditulis baru,
  lalu semuanya dipecah oleh `n4/kobe24.py` seperti `okayama24.py`.

| Tahap | Paw | Judul | Pola baru 1 | Pola baru 2 | Ulang | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 61 | Mulai tinggal di Kobe | ことにする | ことになる | — | 住 家 部 屋 |
| 1 | 62 | Jadwal dan kebiasaan baru | 予定だ | ようにしている | — | 町 所 守 貸 |
| 2 | 63 | Aturan sampah | ようにしてください | までに | ことになる | 場 捨 返 借 |
| 2 | 64 | Minta tolong tetangga | てほしい・ないでほしい | てくれない・てもらえない | ようにしている | 隣 親 荷 思 |
| 3 | 65 | Pesan dan dugaan | ように言われた | はずだ | までに | 伝 遅 違 必 |
| 3 | 66 | Paket salah alamat | はずがない | しか〜ない | てくれない・てもらえない | 方 冷 温 消 |
| 4 | 67 | Rumah tetap hangat | くする・にする | まま | はずだ | 寝 窓 医 者 |
| 4 | 68 | Ke klinik | 間 | ことがある | しか〜ない | 痛 悪 元 心 |
| 5 | 69 | Gejala dan pelabuhan | がする | ないで | まま | 海 港 景 登 |
| 5 | 70 | Mendaki Rokko | 見える | だけで | ことがある | 色 寒 暑 続 |
| 6 | 71 | Cuaca mulai berubah | 形容詞+さ | V始める・続ける・終わる | ないで | 動 止 変 暗 |
| 6 | 72 | Hujan tiba-tiba | V出す | てくる・ていく | だけで | 案 内 定 説 |
| 7 | 73 | Papan balai warga | と言われている | ということ | V始める・続ける・終わる | 明 集 建 公 |
| 7 | 74 | Pengumuman dan kereta | 以外 | てよかった | てくる・ていく | 合 転 自 走 |
| 8 | 75 | Hampir ketinggalan kereta | **おかげで・せいで** | Vて・Nで (sebab) | ということ | 事 故 全 立 |
| 8 | 76 | Siaga bencana | 場合は | 必要がある | てよかった | 危 険 逃 要 |
| 9 | 77 | Latihan dan kerja bakti | 命令形 | させられる | Vて・Nで (sebab) | 地 洗 起 忙 |
| 9 | 78 | Kerja bakti | V直す | **について・によると** | 必要がある | 仕 業 写 真 |
| 10 | 79 | Ngobrol di kafe | **ようとする** | **としたら** | させられる | 映 洋 有 私 |
| 10 | 80 | Kebiasaan dan Kitano | **ことにしている** | みたいなN・らしい | について・によると | 歌 春 夏 秋 |
| 11 | 81 | Jalan-jalan di Kitano | に見える | がる・たがる | としたら | 冬 服 妹 野 |
| 11 | 82 | Masak nabe | **うちに** | **かわりに** | みたいなN・らしい | 菜 切 飯 持 |
| 12 | 83 | Sesudah makan | Vた後で | ばよかった | がる・たがる | 品 昼 神 戸 |
| 12 | 84 | Sampai jumpa, Kobe | といい | のに (padahal) | かわりに | 残 念 世 迎 |

Kanji yang kata pembawanya baru dikenalkan di Paw sesudahnya digeser ke Paw itu (G33), jadi urutan kanji sedikit
berbeda dari Pemetaan; tiap Paw tetap 4 kanji. Paw pertama dan kedua tiap kota belum punya pola ulang.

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
4. Pemilik menyetujui tabel bagian 4 (selesai, 3 Desember 2026, pilihan B).
5. Kobe 61–84 lewat `kobe24.py`, lalu rilis Kobe (PR 4 dan seterusnya).
