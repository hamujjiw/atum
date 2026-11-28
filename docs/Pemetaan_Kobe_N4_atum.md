# Pemetaan Kobe (Paw 53 sampai 68)

Status: **rancangan**, belum disetujui pemilik. Dokumen ini menggantikan bahan lama di branch `ag/kobe-*` (dibangun di
atas basis yang sudah diganti). Acuan: `docs/Pedoman_Kurikulum_atum.md` (tertinggi) dan `docs/Cetak_Biru_Kota_atum.md`.
Kobe dibangun setelah Okayama (Paw 37 sampai 52) masuk default, dan mengalir langsung dari Paw 52 tanpa lompatan.

## 1. Can-do kota (G1)

Kucingmu tinggal sendiri di apartemen dekat pelabuhan Kobe, sebagai warga, bukan wisatawan. Kalau lawan bicara mau
membantu dan bicara agak pelan, kucingmu bisa:

| No | Can-do | Tahap |
| --- | --- | --- |
| K1 | menceritakan keputusan dan kebiasaan sendiri, lalu mengikuti aturan lingkungan (sampah, jam tenang) | 1 |
| K2 | menyampaikan harapan ke orang lain, meneruskan pesan tetangga, dan meluruskan salah paham | 2 |
| K3 | menjelaskan keadaan rumah dan menyampaikan gejala serta kebiasaan ke dokter klinik | 3 |
| K4 | membandingkan derajat perubahan dan menjelaskan awal, kelanjutan, dan arah perubahan cuaca atau keadaan | 4 |
| K5 | memahami pengumuman balai warga dengan menyebut sumbernya, serta menjelaskan sebab dan kejadian yang nyaris | 5 |
| K6 | menjelaskan langkah darurat dan kewajiban, serta menceritakan hal yang terpaksa atau hampir dilakukan | 6 |
| K7 | mengobrol santai dengan teman memakai bentuk lisan, mengutip obrolan, dan menggambarkan sifat orang lain | 7 |
| K8 | mengatur giliran dan titipan, menyatakan penyesalan dan kontras, lalu berpamitan dengan sopan | 8 |

## 2. Tugas penutup (G2)

- **Ujian kota Kobe**: tugas situasi tanpa bantuan dari kedelapan tahap (pola seperti ujian kota Okayama). Soal
  "bare" hanya memakai kanji yang sudah diajarkan sampai Paw 68 (temuan lama: 21 kanji belum diajarkan di
  `ujian_kobe.py`).
- **Tes tiket** ke kota berikutnya belum ada; Kobe adalah kota terakhir yang tersedia.

## 3. Tahap, Paw, pola, dan kanji

Setiap Paw: tiga jari mengenalkan satu pola, jari 4 praktik, lalu telapak dan Ulang (bentuk sama dengan kota lain).
Pola diambil dari bahan lama yang sudah dicek tidak tumpang tindih dengan 48 pola Okayama. Kanji dibagi **menurut
kebutuhan situasi Paw** (G31), 4 sampai 8 per Paw (G32), total 96, 0 bentrok dengan 196 kanji Paw 1 sampai 52
(diperiksa terhadap `carriers` di `content/paw-01..52.json` dari `feat/okayama-n4`). Paw 53 paling ringan sebagai
transisi dari Okayama.

| Tahap | Paw | Situasi | Pola baru | Kanji (jumlah) |
| --- | --- | --- | --- | --- |
| 1 | 53 | mulai tinggal di apartemen | ことにする, ことになる, ことにしている | 住 家 部 屋 (4) |
| 1 | 54 | aturan sampah dan lingkungan | ようにしている, ようにしてください, ことになっている | 町 所 場 捨 守 (5) |
| 2 | 55 | minta tolong dan meneruskan pesan tetangga | てほしい / ないでほしい, てもらいたい, ように言われた | 貸 借 返 伝 隣 親 (6) |
| 2 | 56 | paket salah alamat, menduga dan meluruskan | はずだ, はずがない, わけだ / わけではない | 荷 遅 違 必 思 方 (6) |
| 3 | 57 | menjaga badan tetap hangat di rumah | うちに / ないうちに, まま, っぱなし | 冷 温 消 寝 窓 (5) |
| 3 | 58 | di klinik | ことがある, てばかりいる, ずに / ないで | 医 者 痛 悪 元 心 (6) |
| 4 | 59 | mendaki Rokko, pemandangan pelabuhan | ば〜ほど, ほど〜ない, ほど / くらい | 海 港 景 色 登 寒 (6) |
| 4 | 60 | cuaca berubah | 始める・続ける・終わる, V出す, てくる / ていく | 暑 続 変 動 暗 止 (6) |
| 5 | 61 | papan pengumuman balai warga | について, によると〜そうだ, によって / として | 案 内 定 説 明 集 建 公 (8) |
| 5 | 62 | hampir ketinggalan kereta | おかげで, せいで, もう少しで〜ところだった | 事 故 合 転 自 走 (6) |
| 6 | 63 | latihan siaga bencana, tanda darurat | 場合は, としたら, べきだ / べきではない | 全 危 険 逃 立 要 地 (7) |
| 6 | 64 | kerja bakti | させられる, ようとする, ようとしない | 洗 起 忙 仕 業 (5) |
| 7 | 65 | ngobrol santai di kafe | ちゃう・とく・てる・なきゃ, って / っけ, とか / なんか | 写 真 映 洋 有 私 歌 (7) |
| 7 | 66 | jalan-jalan Kitano, sifat orang | みたいなN / らしい (khas), っぽい, がる / たがる | 春 夏 秋 冬 服 妹 (6) |
| 8 | 67 | masak nabe bergantian | かわりに, たびに, ついでに | 野 菜 切 飯 持 品 昼 (7) |
| 8 | 68 | perpisahan | ばよかった, ておけばよかった, のに (padahal) | 神 戸 残 世 念 迎 (6) |

Perubahan kanji dibanding bahan lama (yang memaksa tepat 6 per Paw): 建 dari 53 ke 61, 町 dari 53 ke 54, 地 dari 54 ke
63 (地震 di tanda darurat), 公 dari 54 ke 61 (公民館 di pengumuman), 昼 dari 57 ke 67, 歌 dari 64 ke 65. Hasil
city-metrics yang diharapkan: kanji per Paw 4 sampai 8 dan sebaran 4 (di dalam patokan), Paw pertama 4 (di bawah
median 6). Total 96 dan rata-rata 6 per Paw butuh pengecualian bernama yang sama dengan Okayama (laju kanji N4).

Setiap kanji harus punya kata pembawa yang sudah dikenal pengguna sebelum kartu kanjinya (G33). Kata pembawa dicek saat
spesifikasi Paw ditulis; kanji yang katanya belum dikenal menunggu katanya, dan tabel di atas disesuaikan.

## 4. Aturan yang wajib dipenuhi spesifikasi Paw

- G3: kata lama dipakai ulang dengan key yang sama; arti baru ditandai `newSense: true` (temuan lama: key `zutto`
  bentrok di paw-59, beberapa duplikat G3).
- G10: paling banyak 3 kata baru per sesi, 1 pola baru, dan 2 kata baru di sesi yang mengenalkan pola.
- Sesi jari 1 sampai 3: sesi kedua dan seterusnya minimal sepertiga L06/L07, paling banyak 2 L07, L06 tidak
  berturut-turut, tiap L06 tepat satu ubin pengecoh; jari 4 dikecualikan.
- Romaji hanya di tahap kana (tidak ada romaji di Paw Kobe).
- Data goresan untuk 96 kanji baru (`build-strokes`).
- Surat k1 sampai k8: `place` mengikuti keputusan pemilik soal asal kota teman; nama contoh Kuro selalu lewat
  `{nama}` (termasuk soal paham, lihat PR #80).
- Tabel `node scripts/city-metrics.mjs` (empat kota) di setiap PR Kobe.

## 5. Keputusan naskah yang menunggu pemilik

Dikirim ke pilot 28 November 2026: kontradiksi Cerita 8 (k4-u16) dengan surat-k8, kalimat Atum di Cerita 8, asal kota
teman di surat Kobe, nenek sebelah tanpa dialog, tetangga lantai atas di k4-u3, dan penerima balasan surat-k8.
