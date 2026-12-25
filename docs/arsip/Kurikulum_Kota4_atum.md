> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: isi kota di `content/` dan Rancangan_N4_48_Paw_atum.md.

# Kurikulum Kota 4 (Kobe) atum

Status: **rancangan pilot (14 November 2026), belum dibangun.** Ringkasan untuk pemilik: https://claude.ai/artifact/Tyq4KswRvATzJ3Q2jP3Q6p. Keputusan yang diambil pilot boleh dibatalkan pemilik proyek; yang ditandai **[Pemilik]** perlu jawaban sebelum langkah eksekusinya dimulai (daftar lengkap di bagian 11). Dokumen ini mengikuti `docs/Landasan_Kurikulum_atum.md` (P1 sampai P8, aturan per sesi, pelajaran, unit, dan kota) dan `docs/arsip/Kerangka_Kurikulum_atum.md` (satu kota, satu tingkat). Rencana langkah ada di `docs/arsip/Rencana_Eksekusi_atum.md` bagian Kobe.

## 1. Posisi Kobe di tangga

| Kota | Nama tingkat | Pola terakhir yang sudah diajarkan |
| --- | --- | --- |
| 1 Fukuoka | Mulai dari nol | kana, Nです, Nをください, どこですか |
| 2 Hiroshima | Dasar | bentuk ます, て, ない, biasa; たら, ても, あげる・くれる・もらう |
| 3 Okayama | Dasar lanjut | んです, potensial, ば, なら, ように, そう・よう・らしい, pasif, kausatif, hormat dan rendah hati, ところ, ばかり (baru saja), あいだに |
| **4 Kobe** | **Menengah awal** | lanjutan langsung dari Okayama Tahap 8 (bagian 3) |

Inventaris dihitung dari `content/stages.json` dan generator (14 November 2026):

| | Fukuoka | Hiroshima | Okayama |
| --- | --- | --- | --- |
| Tahap, unit | 4, 8 | 9, 18 | 8, 16 |
| Pola | 30-an | 100-an | 54 |
| Kosakata baru | 130 | 331 | **91** (rata-rata 5,7 per unit; Unit 10 dan 12 hanya 2) |
| Kata di tab Kata | 61 | 125 | **40** |
| Kanji berkartu | 0 | 96 | **9** |

Okayama tipis di kosakata dan kanji karena isinya dipusatkan pada pola. Kobe kembali ke takaran Hiroshima (bagian 2), dan bagian 8 serta 9 mengusulkan tambahan untuk Okayama.

**Nama tingkat dan can-do kota** (tampil di kartu kota, `cities` di `stages.json`):

- Nama tingkat: **Menengah awal**.
- Ringkasan: "Menengah awal: hidup sebagai warga, aturan lingkungan, ke klinik, siaga bencana, dan ngobrol santai."
- Setelah Kobe kamu bisa: (1) menceritakan keputusan dan kebiasaanmu; (2) mengikuti aturan lingkungan dan minta tolong ke tetangga; (3) menjelaskan gejala ke dokter; (4) menyebut sebab, akibat, dan apa yang sebaiknya dilakukan; (5) ngobrol santai seperti teman.

## 2. Ukuran dan id

**8 tahap, 16 unit, 64 pelajaran, 192 sesi**, sama dengan Okayama (Hiroshima 9 tahap karena empat unit lama dipecah). Kostum, lencana, ujian tahap, surat, dan ritme ngobrol/cerita bekerja per tahap, jadi ukuran yang sama membuat semua sistem ikut tanpa perubahan.

| Hal | Usulan | Catatan |
| --- | --- | --- |
| Id kota | `kobe` | `ROUTE_KANA` sudah memuat こうべ |
| Id tahap | 22 sampai 29 | nomor yang tampil Tahap 1 sampai 8 di kota; warna dari `tahapOf(stage)` |
| Id unit | `k4-u1` sampai `k4-u16` | **[Pemilik]** Okayama memakai `k2-u*` (nama lama). Usulan: angka kota (`k4-`), supaya tidak ada lagi nama yang meleset |
| Ujian | `tahap-22-ujian` sampai `tahap-29-ujian` | dibuat generator seperti biasa |
| Spesifikasi | `tools/content-generator/kota4/` (`b1.py` sampai `b8.py`, `chats4.py`, `stories4.py`) | `build.py`: daftar `KOTA4` diimpor sesudah Okayama |
| Tiket | `tiket-kobe` | tes tiket dibuat otomatis dari 8 tahap Okayama (5 soal per tahap, lulus 85%, `TICKET_PER_STAGE`) |
| Lencana | `warga-kobe` (Tahap 1), `tamat-kobe` (Tahap 8), lainnya per tahap | `BADGE_IDS` dan teks lencana |
| `contentVersion` | tetap 9 | menambah tahap tidak memindah id, jadi tanpa migrasi progres |

**Takaran per unit** (Landasan P4 dan bagian 7):

| | Okayama | Kobe |
| --- | --- | --- |
| Pola baru | 3 sampai 5 | 3 sampai 4 (satu kelompok per pelajaran 1 dan 2) |
| Kosakata baru | 2 sampai 17 | **14 sampai 18** (batas 3 per sesi; sesi berkartu pola paling banyak 2) |
| Kata benda bergambar (tab Kata) | 0 sampai 9 | **5 sampai 7** |
| Kanji baru | 0 sampai 4 | **6 sampai 7** (bagian 9) |

Aturan pertemuan kata (minimal 3 sesi, target 8 pertemuan) dan "kenalkan dulu, baru uji" tetap diperiksa `check:content`.

## 3. Tangga tata bahasa Kobe

Okayama menutup tingkat dasar lanjut (padanan internal kira-kira N4). Kobe memulai pola menengah (padanan internal kira-kira N3) yang paling sering muncul di percakapan sehari-hari. Pola yang sudah ada di generator dan **tidak** diajarkan lagi: ために (tujuan), ように (supaya), そうです, らしい (katanya), ばかり (baru saja), によると (sudah muncul sebagai kata di Okayama Unit 10, di Kobe naik jadi pola). Pengecekan dilakukan dengan mencari bentuknya di `tools/content-generator/` (ことにし, ようにし, はず, わけ, まま, てほしい, ほど, させられ, ようとし, 始め, 続け, おかげ, かわりに, たびに, っけ: semuanya 0 kemunculan).

Urutan disusun dari yang paling mirip pola lama ke yang paling baru: keputusan dan kebiasaan (dari つもり dan ように), harapan dan dugaan (dari たい dan でしょう), keadaan dan waktu, derajat, aspek, sumber dan sebab, syarat dan kewajiban, kausatif-pasif (gabungan pasif dan kausatif Okayama Tahap 6), lalu ragam lisan dan penyesalan.

## 4. Unit demi unit

Kosakata ditulis dalam kana seperti di spesifikasi; ⭐ = kata benda bergambar untuk tab Kata. Kosakata dipilih dari kata yang paling sering di percakapan dan relevan untuk hidup sehari-hari (Landasan P6); kecocokan dengan daftar frekuensi BCCWJ atau Honda diperiksa skrip di langkah B0 (bagian 12), dan kata yang jatuh di luar sekitar 5.000 teratas ditandai. **Cek frekuensi (B4, 14 November 2026, sumber: wordfreq, bukan BCCWJ).** BCCWJ NINJAL tetap diblokir proxy, jadi dipakai `wordfreq` (`top_n_list('ja', 30000)`, gabungan subtitle, web, Wikipedia, dan media sosial). Setiap kata dicari dalam bentuk kanji dan kana lalu diambil peringkat terbaiknya; batas tanda sekitar 5.000 teratas. Dua catatan membaca angkanya: pemotong kata wordfreq memisah kata kerja dari akhirannya (peringkat bentuk kamus seperti 止む atau 煮る jadi terlalu rendah), dan kata majemuk (回覧板, 避難所, 体温計) sering tidak ada di daftar, jadi dinilai dari komponennya. Kata khas Kobe dan kata kehidupan warga yang memang perlu tetap dipakai. Penggantian hanya diterapkan untuk Tahap 1; tahap lain dicatat untuk penulisnya (B5 sampai B11). **Semua usulan di kolom Keputusan disetujui pemilik (14 November 2026, saat B5)**: penulis B6 sampai B11 menerapkannya tanpa bertanya lagi.

| Tahap | Kata di luar sekitar 5.000 teratas (peringkat) | Keputusan |
| --- | --- | --- |
| 1 | やちん 7.450, かぐ 7.322, ひとりぐらし 8.203, ふべん 7.540, くやくしょ 21.869 (役所 9.235), もえるごみ (燃える 8.563), びん 6.518, わけます 9.081, かいらんばん (回覧 38.217), **うつります 10.996** | **Diterapkan:** うつります diganti さがします (探す 1.951, cocok dengan mencari apartemen). きまり dihapus dari Unit 1 karena sama artinya dengan ルール di Unit 2. Sisanya tetap: kebutuhan pindahan, lapor alamat, dan aturan sampah. |
| 2 | るす 12.646, たくはいびん (宅配 8.952), おれい 5.444, おすそわけ 38.920, ことづけ (tidak ada; 伝言 17.096), ベランダ 12.334, あずかります 25.387, とどけます 11.292, おたがいさま 28.089, ふざいひょう (不在 6.813), あてさき 28.240, さしだしにん (tidak ada), はいたつ 5.541, まちがえます 11.354, どうりで (道理 15.809) | **Disetujui, diterapkan B5:** ことづけ diganti れんらく (連絡 636; sudah dikenal sejak Hiroshima, jadi bukan kata baru dan Unit 3 berisi 14 kata); あてさき dan さしだしにん diganti へんじ (返事 3.302) dan ポスト (kotak pos, ⭐). Sisanya tetap (paket, tetangga, ungkapan bagian 5). |
| 3 | エアコン 5.904, ストーブ 16.104, もうふ 10.487, よなか 5.388, ゆうべ 7.222, ねぶそく 18.658, ぐっすり 14.757, あたたかい 6.504, さめます 14.714, ひえます 20.450, つけっぱなし, あけっぱなし, せき 10.946, はなみず 15.586, ずつう 5.338, しんさつ 10.347, しょほうせん 15.917, たいおんけい (体温 9.511), はきけ 8.808, めまい 16.085, すっきり 8.172, なおります 6.968, ちゅうしゃ 6.629 | **Disetujui, diterapkan B6:** つけっぱなし dan あけっぱなし dijadikan bentuk pola (`compound`), bukan kosakata baru; slotnya diisi つけます (belum dikenal, dibutuhkan pola まま dan っぱなし), つめたい, dan まくら⭐. すっきり dihapus dari Unit 6 (frekuensi rendah, slotnya dipakai からだ untuk kanji 体). Kata klinik dan tidur tetap (kebutuhan ke dokter). |
| 4 | やけい 14.427, ロープウェー, ちょうじょう 12.096, ハイキング 16.837, けしき 6.224, すずしい 10.493, けわしい 22.568, ふもと 19.584, へとへと (tidak ada), くらべます 5.302, にじ 5.419, ゆうだち 27.196, へります 6.513, ひろがります 5.618, やみます 21.072, だんだん 5.454 | **Disetujui:** けわしい diganti きつい (4.856), ふもと diganti さか (坂 2.832), へとへと dihapus (つかれます sudah ada), ゆうだち diganti あらし (嵐 2.772). Kata Rokko (やけい, ロープウェー) tetap sebagai warna Kobe. **Diterapkan B7:** きゅう (curam) dihapus karena bacaannya sama dengan きゅう (sembilan); slotnya diisi もっと dan くうき (空気, ditulis kanji mulai Unit 8). おつかれさまです sudah ada di paket fokus, dikenalkan di jalur utama Unit 7. Di Unit 8, つづけます, かわります, dan うごきます ditambahkan (dibutuhkan pola つづけます dan てきます serta kanji 続変動); きゅうに ditulis 急に karena 急 sudah berkartu. Unit 7 berisi 14 kata, Unit 8 18 kata. |
| 5 | じちかい (自治 4.096), ちらし 9.051, しめきり 13.048, じゅうたい 7.472, ちこく 6.062, おうだんほどう (横断 8.395), まにあいます 8.433, たすけます 6.937, のりおくれます (乗り遅れ 18.330), ぶつかります 16.083, すべります 17.905, あぶなく 25.920, ほっと 7.647, ねぼう 18.372 | Tetap: semuanya kejadian sehari-hari untuk pola おかげで, せいで, ところでした. **Diterapkan B8:** さんか dijadikan kata kerja さんかします (bentuk さんか + します terpotong jadi さん + 貸します); のりおくれます ditulis 乗り遅れます karena 乗 dan 遅 sudah berkartu, まにあいます 間に合います, たすけます 助けます. たすかった (bagian 5) dikenalkan di jalur utama Unit 10. Unit 9 dan Unit 10 masing-masing 16 kata. **Diperbaiki B9:** kalimat ために (sebab) jadi 事故のために、でんしゃが動いていません, karena でんしゃがとまっています terpotong jadi と + まって (とまります belum dikenalkan). |
| 6 | ひなんじょ (避難 2.561), ひじょうぐち (非常口 44.824), ぼうさい 6.343, かいちゅうでんとう (懐中 22.769), ペットボトル 9.653, ゆれます 9.390, かくれます 16.985, おちつきます 6.868, すぐに, くさとり, ごみひろい, あとかたづけ, かたづけます 13.220, はこびます 6.439, ならびます 5.372, まかせます 9.938, いやいや, でかけます 7.806 | **Disetujui:** かいちゅうでんとう diganti ライト (2.078); すぐに bukan kata baru (すぐ sudah dikenal), slotnya diisi kata lain. Kata siaga dan kegiatan warga tetap (papan 非常口, latihan bencana). **Diterapkan B9:** ライト dipakai; slot すぐに diisi まさか (ungkapan bagian 5 untuk Unit 11, jadi Unit 13 tidak perlu mengenalkannya lagi). 階 diganti 逃 (逃げます) karena 階段 butuh 段 yang belum berkartu dan 階 sebagai penghitung lantai belum dikenalkan; papan 階段 tidak dibuat. 地震, 非常口, 非常食, 安全, 危険, 落ち着きます, 逃げます, 運びます, dan 出かけます ditulis kanji; 危なく dan 全部 diberi kanji. あぶない tidak ditambahkan supaya tidak bersaing arti dengan きけん. Unit 11 16 kata, Unit 12 14 kata. Bentuk kausatif-pasif ditambahkan ke `conj()` di `core.py` (jenis `cpass`: させられ untuk -ru dan する, bentuk pendek -aされ untuk -u kecuali yang berakhir す). |
| 7 | パンや, ケーキや, ちゅうかがい, ぶたまん (肉まん 26.949), スイーツ 6.003, おしゃべり 8.459, まあね, ようかん 24.103, いじんかん, かざみどり, ふうりん 31.772, おとなしい 20.360, こわがります, ほしがります, いやがります, はずかしがります, はで 5.636, じみ 5.095 | **Disetujui:** ようかん diganti プリン (7.418, kue khas Kobe); ふうりん boleh diganti kata benda bergambar yang lebih umum. ちゅうかがい, ぶたまん, いじんかん, かざみどり tetap (khas Kobe); bentuk がります tetap karena itu polanya. **Diterapkan B10:** プリン dipakai; ふうりん diganti ふく⭐ (baju, dibutuhkan pola みたいな, らしい, っぽい, はで, じみ). まさか sudah di Unit 11, slotnya diisi やくそく (pola っけ: やくそく、何時だっけ) dan 外国 (外 dan 国 sudah berkartu, dipakai みたいな di kedua unit). Unit 14 menambah 春 dan 秋 (kanji unit, はる dan あき belum dikenal) serta 色 (色 sudah berkartu lewat 景色; いろ belum ada sebagai kata). ぶたまん, ちゅうかがい, いじんかん, dan かざみどり tetap kana (豚, 華街, 異, 風見鶏 belum berkartu); パン屋 dan ケーキ屋 ditulis kanji karena 屋 sudah berkartu. こわがります, ほしがります, いやがります, はずかしがります dikenalkan sebagai kata kerja; たがります sebagai bentuk pola sesudah pangkal kata kerja. めっちゃ tetap (warna Kansai, boleh dibuang pemilik). Unit 13 berisi 15 kata, Unit 14 18 kata. 階 tidak dikenalkan di Tahap 7: tahap ini ngobrol santai dengan teman di kafe dan Kitano, tanpa situasi lantai yang wajar; ditunda ke Tahap 8 (kalau ada situasi apartemen atau toko) atau kota berikutnya. |
| 8 | とうばん 21.042, ちょうみりょう (調味 10.832), まないた 21.493, てつだい 6.402, つくりかた 7.196, やきます 7.992, にます 26.303, ついでに, きねんしゃしん, よせがき, おわかれかい, わかれます 9.517, あっというま 14.536, またいつか, げんきで | **Disetujui:** ちょうみりょう diganti さとう (砂糖 4.822). Sisanya tetap (giliran masak, perpisahan, ungkapan bagian 5). **Diterapkan B11:** さとう dipakai (nenek tetangga tetap 隣のおばあさん, tidak disebut さとう). にます diganti ゆでます karena bentuk にない dan にた bentrok dengan に + ない di kalimat lain; てつだい diganti あじ karena tulisannya sama dengan pangkal てつだいます; きねんしゃしん diganti アルバム⭐ (記 belum berkartu, 写真 sudah). やさい ditulis 野菜, おわかれかい お別れ会, こんど 今度, おもいで 思い出, ざんねん 残念, しゅっぱつ 出発, あっというま あっという間, げんきで jadi ungkapan 元気でね (satu potongan, supaya 元気でした tidak terpotong jadi 元気で + した); りょうり, にく, いちばん, ほんとう, dan べつに kini ditulis 料理, 肉, 一番, 本当, 別に. むかえます ditambahkan untuk kanji 迎. のに diajarkan (pemotong sudah membaca のに sesudah bentuk biasa sejak B1). 階 dikenalkan lewat 三階 dan 何階 saja; 一階, 二階, dan 四階 dihindari karena bacaannya sama dengan 一回, 二回, 四回. Unit 15 dan Unit 16 masing-masing 15 kata. |

Semua kata di daftar sudah dipastikan **belum** ada di `items.json`. Kalimat contoh adalah contoh arah, bukan kalimat final: penulis tahap memeriksanya terhadap kata yang sudah dikenalkan.

Latar Kobe dipakai sebagai warna saja: pelabuhan, Gunung Rokko, rumah-rumah lama Kitano, Chinatown Nankinmachi, kue dan roti, sake Nada. Situasinya hidup sehari-hari sebagai warga (apartemen, tetangga, sampah, klinik, lingkungan, teman), bukan turis dan bukan kantor (kantor dan toko milik Osaka).

Cerita besar kota: kucingmu **pindah dan tinggal** di apartemen dekat pelabuhan Kobe. Ia mengurus pindahan, belajar aturan sampah, berkenalan dengan tetangga (nenek Sato dan anaknya), sakit dan ke klinik, mendaki Rokko, ikut latihan siaga bencana, lalu berpamitan sebelum ke Osaka.

### Tahap 1 · Pindahan (stage 22)

**Unit 1 · Mulai Tinggal** (`k4-u1`). Can-do: menceritakan keputusanmu sendiri dan hal yang sudah ditentukan.
- Pola: 〜ことにしました, 〜ことになりました, 〜ことにしています.
- Kosakata (18, dibangun B4): ひっこします (kata kerja, 🚚), アパート⭐, やちん⭐, けいやく⭐, くやくしょ⭐, じゅうしょ, きんじょ⭐, かぐ⭐, ひとりぐらし, さがします, なれます, あいさつ, まず, いよいよ, らく, ふべん, ふどうさんや, つまらないものですが (ungkapan). Penggantian B4: うつります jadi さがします (frekuensi), きまり dihapus (sama dengan ルール di Unit 2), ひっこし jadi kata kerja ひっこします supaya kalimat ことにしました alami; tab Kata Unit 1 jadi 6.
- Kanji (dibangun B4, sesuai rencana): 住 引 越 部 屋 家 族 (引っ越します, 住みます, 引っ越し, 部屋, 家, 家族 sudah dikenal dalam kana di Hiroshima, jadi kanji melekat ke kata lama).
- Contoh: 神戸にひっこすことにしました。 (Saya memutuskan pindah ke Kobe.) 来月からここに住むことになりました。
- Situasi: memilih apartemen dan lapor alamat di kantor kecamatan. Latar: rumah.
- Ngobrol: ya (unit pertama tahap).

**Unit 2 · Aturan Rumah** (`k4-u2`). Can-do: menjelaskan kebiasaan yang kamu jaga dan aturan di lingkungan.
- Pola: 〜ようにしています, 〜ようにしてください, 〜ことになっています.
- Kosakata (16): ごみ⭐, もえるごみ⭐, しげんごみ⭐, びん⭐, かん⭐, ルール, かいらんばん⭐, よる, おと, すてます, まもります, わけます, ぜったい, ちゅうい, ふくろ⭐, めいわく.
- Kosakata (16, dibangun B4, sesuai rencana): ごみ⭐ dan seterusnya; tab Kata 7.
- Kanji (dibangun B4): 所 捨 夜 静 音 守 燃 (燃 dan 捨 karena papan sampah di jalan memakainya, keputusan 7). 所 melekat ke じゅうしょ dan きんじょ dari Unit 1 (住所, 近所); わけます ikut ditulis 分けます karena 分 sudah berkartu. Papan 燃えるごみ dan 静かに dibuat di tahap ini.
- Contoh: ごみは朝8時までに出すことになっています。 夜はしずかにするようにしています。
- Situasi: tetangga menjelaskan hari buang sampah. Latar: jalan.
- Cerita: ya (unit kedua tahap). Surat `surat-k1` setelah ujian.

### Tahap 2 · Tetangga (stage 23)

**Unit 3 · Tolong, Ya** (`k4-u3`). Can-do: bilang apa yang kamu harapkan dari orang lain dan menyampaikan pesan.
- Pola: 〜てほしいです, 〜ないでほしいです, 〜てもらいたいです, 〜ように言われました・たのまれました.
- Kosakata (15): るす, たくはいびん⭐, おれい⭐, おすそわけ⭐, ことづけ, ベランダ⭐, せんたくもの⭐, ちゅうしゃじょう⭐, うるさい, あずかります, とどけます, たのみます, つたえます, わざわざ, おたがいさま.
- Kosakata (14, dibangun B5): ことづけ diganti れんらく (kata lama), jadi 14 kata baru; tab Kata 6.
- Kanji (dibangun B5, sesuai rencana): 貸 借 返 送 伝 頼 隣 (貸します, 借ります, 返します, 送ります, となり sudah dikenal; 伝えます dan 頼みます langsung dikenalkan berkanji). 言われました dan 頼まれました memakai bentuk pasif generator (`conj`).
- Contoh: 夜はベランダでさわがないでほしいです。 るすのあいだ、にもつをあずかってもらいたいんですが。
- Latar: rumah. Ngobrol.

**Unit 4 · Pasti Begitu** (`k4-u4`). Can-do: menyimpulkan dengan yakin dan meluruskan salah paham.
- Pola: 〜はずです, 〜はずがありません, 〜わけです, 〜わけではありません.
- Kosakata (15): ゆうびんきょく⭐, ふざいひょう⭐, あてさき, さしだしにん, はいたつ, とどきます, まちがえます, たしか, どうりで, べつに, かならず, いがい, ねだん, ひょうじ, ふつう.
- Kosakata (15, dibangun B5): あてさき dan さしだしにん diganti へんじ dan ポスト⭐; tab Kata 3. わけ ditulis utuh sebagai わけです dan わけではありません di kamus ketuk supaya tidak terbaca 分け.
- Kanji (dibangun B5): 届 荷 物 遅 忘 違 必. 着 dan 思 sudah di Okayama; pengganti usulan 便 (ゆうびんきょく) dan 配 (はいたつ) tidak bisa dipakai karena 郵, 局, dan 達 belum berkartu, jadi diganti 違 (間違えます) dan 必 (必ず), dua kata baru unit ini. 物 ikut mengubah もの dan にもつ (荷物); 遅 lewat 遅れます, 忘 lewat 忘れます.
- Contoh: きのう送ったから、きょう届くはずです。 きらいなわけではありません。
- Situasi: paket tidak datang, kertas pemberitahuan di pintu. Latar: toko (kantor pos). Cerita. Surat `surat-k2`.

### Tahap 3 · Sakit dan Sehat (stage 24)

**Unit 5 · Selagi Masih** (`k4-u5`). Can-do: bilang melakukan sesuatu selagi sempat, dan keadaan yang dibiarkan.
- Pola: 〜うちに, 〜ないうちに, 〜まま, 〜っぱなし.
- Kosakata (15): ふとん⭐, エアコン⭐, ストーブ⭐, もうふ⭐, ゆか, さめます, ひえます, つけっぱなし, あけっぱなし, よなか, ゆうべ, ねぶそく, ぐっすり, わかい, あたたかい.
- Kosakata (16, dibangun B6): あたたかい, さめます, わかい, つめたい, ひえます, つけます, エアコン⭐, ストーブ⭐, ゆか, ふとん⭐, もうふ⭐, まくら⭐, よなか (langsung 夜中, kedua kanjinya sudah berkartu), ゆうべ, ねぶそく, ぐっすり. つけっぱなし dan あけっぱなし jadi bentuk pola; tab Kata 5.
- Kanji (dibangun B6, sesuai rencana): 熱 冷 温 消 付 寝 窓. 冷 lewat 冷たい, 冷えます, 冷めます; 温 lewat 温かい (makanan dan minuman); 付 lewat 付けます (menyalakan), 消 lewat 消します, 熱 dan 窓 melekat ke ねつ dan まど.
- Contoh: あたたかいうちに食べてください。 エアコンをつけたまま寝てしまいました。
- Latar: rumah. Ngobrol.

**Unit 6 · Di Klinik** (`k4-u6`). Can-do: menjelaskan gejala dan kebiasaan kepada dokter.
- Pola: 〜ことがあります (kadang-kadang), 〜てばかりいます, 〜ずに, 〜ないで (tanpa).
- Kosakata (17): ぐあい, せき⭐, はなみず⭐, ずつう⭐, しんさつ, ほけんしょう⭐, しょほうせん⭐, マスク⭐, たいおんけい⭐, はきけ, めまい, ほとんど, たまに, ときどき, すっきり, なおります, ちゅうしゃ⭐.
- Kosakata (18, dibangun B6): ときどき, せき⭐, たまに, はなみず⭐, ずつう, めまい, はきけ, ぐあい, からだ, ほとんど, なおります, マスク⭐, たいおんけい⭐, しんさつ, ほけんしょう⭐, しょほうせん⭐, ちゅうしゃ⭐, おだいじに (ungkapan; sebelumnya hanya petunjuk ketuk di Okayama). すっきり dihapus, からだ ditambah untuk kanji 体; ずつう tanpa gambar supaya tab Kata 7. ずに dibuat per kata kerja (bentuk nai tanpa ない + ずに, bukan untuk します dan 来ます); てばかりいます diketuk sebagai ばかりいます supaya tidak terbaca "baru saja".
- Kanji (dibangun B6, sesuai rencana): 病 院 医 者 薬 痛 体 (病院, 医者, 薬, 痛い sudah dikenal; 体 lewat からだ yang baru).
- Contoh: ときどき夜にせきが出ることがあります。 朝ごはんを食べずに来ました。
- Latar: klinik. Cerita. Surat `surat-k3`.

### Tahap 4 · Makin Tinggi (stage 25)

**Unit 7 · Makin… Makin** (`k4-u7`). Can-do: membandingkan derajat dan bilang "makin ... makin".
- Pola: 〜ば〜ほど, 〜ほど〜ありません, 〜くらい・ぐらい (derajat), 〜ほどです.
- Kosakata (15): みなと⭐, やけい⭐, ロープウェー⭐, ちょうじょう⭐, ハイキング⭐, けしき, すずしい, けわしい, きゅう (curam), いき (napas), ふもと, くらべます, へとへと, ずっと.
- Kanji: 登 寒 暑 海 港 景 色 (のぼります, さむい, うみ sudah dikenal).
- Contoh: 上に登れば登るほど、さむくなります。 神戸の夜景ほどきれいなけしきはありません。
- Situasi: naik ke Gunung Rokko. Latar: taman. Ngobrol.

**Unit 8 · Mulai dan Terus** (`k4-u8`). Can-do: menyebut awal, akhir, dan perubahan yang sedang berlangsung.
- Pola: V(pangkal)はじめます・おわります・つづけます, V(pangkal)だします, 〜てきます・〜ていきます (perubahan).
- Kosakata (15): かみなり⭐, たいふう⭐, にじ⭐, ゆうだち⭐, そら, ふえます, へります, ひろがります, やみます, だんだん, どんどん, きゅうに, ようやく, まだまだ, くらい (gelap).
- Kanji: 始 終 続 変 動 空 暗 (始 kalau belum masuk Okayama; bagian 9).
- Contoh: 急に雨がふりだしました。 これから寒くなっていきます。
- Latar: jalan. Cerita. Surat `surat-k4`.

### Tahap 5 · Kabar Lingkungan (stage 26)

**Unit 9 · Tentang Itu** (`k4-u9`). Can-do: membicarakan suatu topik dan menyebut dari mana kabarnya.
- Pola: Nについて, Nによると〜そうです (sebagai pola), Nによって (berbeda menurut), Nとして.
- Kosakata (16): おしらせ⭐, けいじばん⭐, ちいき, じちかい, よてい, せつめい, あんない, ないよう, さんか, イベント⭐, ボランティア⭐, ちらし⭐, さんかひ, しめきり, ちがいます, それぞれ.
- Kanji: 知 案 内 予 定 説 明.
- Contoh: 町のおまつりについて、せつめいがありました。 ちいきによって、ごみの日がちがいます。
- Latar: sekolah (balai warga). Ngobrol.

**Unit 10 · Karena Siapa** (`k4-u10`). Can-do: bilang sebab yang baik dan yang buruk, dan hal yang hampir terjadi.
- Pola: 〜おかげで, 〜せいで, 〜ために (sebab), 〜ところでした (hampir).
- Kosakata (15): じこ⭐, じゅうたい⭐, ちこく, うんてん, おうだんほどう⭐, まにあいます, たすけます, のりおくれます, おとします, ぶつかります, すべります, あぶなく, ぎりぎり, ほっと, ねぼう.
- Kanji: 事 故 合 助 運 転 落 (自転車 sudah dikenal: 転 melekat ke じてんしゃ).
- Contoh: 友だちのおかげで、まにあいました。 雨のせいで、でんしゃがおくれました。 もう少しでのりおくれるところでした。
- Latar: stasiun. Cerita. Surat `surat-k5`.

### Tahap 6 · Siaga (stage 27)

**[Pemilik]** Kobe identik dengan gempa 1995. Usulan pilot: Tahap 6 membahas **siaga bencana sehari-hari** (latihan di lingkungan, tas darurat, jalur evakuasi), tanpa menceritakan korban. Kalau pemilik ingin menghindarinya, temanya diganti "Hari Topan" dengan pola yang sama.

**Unit 11 · Kalau Terjadi** (`k4-u11`). Can-do: membicarakan langkah kalau terjadi sesuatu dan apa yang sebaiknya dilakukan.
- Pola: N・Vばあいは, 〜としたら, 〜べきです, 〜べきではありません.
- Kosakata (16): じしん⭐, ひなんじょ⭐, ひじょうぐち⭐, ぼうさい, くんれん, かいだん⭐, かいちゅうでんとう⭐, ひじょうしょく⭐, ペットボトル⭐, あんぜん, きけん, ゆれます, にげます, かくれます, おちつきます, すぐに.
- Kanji: 震 危 険 全 非 常 階.
- Contoh: じしんのばあいは、つくえの下にかくれてください。 エレベーターをつかうべきではありません。
- Latar: sekolah (titik evakuasi). Ngobrol.

**Unit 12 · Terpaksa** (`k4-u12`). Can-do: menceritakan hal yang terpaksa kamu lakukan dan hal yang baru mau kamu lakukan.
- Pola: bentuk kausatif-pasif (〜させられます, 〜(a)されます), Nに〜させられました, V(ajakan)とします・としたとき.
- Kosakata (14): くさとり⭐, ごみひろい⭐, ラジオたいそう⭐, あとかたづけ, かたづけます, はこびます, ならびます, まかせます, いやいや, けっきょく, ちょうど, そのとき, でかけます, なかなか.
- Kanji: 洗 掃 除 待 歌 起 働 (あらいます, そうじ, まちます, うたいます, おきます, はたらきます sudah dikenal).
- Contoh: 日曜日の朝、くさとりをさせられました。 出かけようとしたとき、じしんがありました。
- Latar: rumah. Cerita. Surat `surat-k6`.

### Tahap 7 · Santai dengan Teman (stage 28)

**Unit 13 · Bahasa Lisan** (`k4-u13`). Can-do: ngobrol santai, mengutip omongan orang, dan memastikan ingatan.
- Pola: 〜って (kutipan dan "yang namanya"), 〜っけ, 〜とか〜とか, 〜なんか.
- Kosakata (15): パンや⭐, ケーキや⭐, ちゅうかがい⭐, ぶたまん⭐, スイーツ⭐, おしゃべり, じつは, やっぱり, めっちゃ, なんか, まさか, まじめ, ひさしぶり, まあね.
- Kanji: 写 真 映 画 楽 忙 有 (有名; 有 sudah tampil tanpa kartu).
- Contoh: あの店、何て名前だっけ。 ケーキとかパンとか、おいしい店が多いって。
- Catatan: めっちゃ ragam Kansai santai, sebagai warna lokal. **[Pemilik]** boleh dibuang.
- Latar: restoran (kafe). Ngobrol.

**Unit 14 · Seperti dan Khas** (`k4-u14`). Can-do: menggambarkan sifat orang dan benda, dan perasaan orang lain.
- Pola: 〜みたいなN, 〜らしい (khas), 〜っぽい, 〜がります・〜たがります.
- Kosakata (15): ようかん⭐, いじんかん⭐, かざみどり⭐, ふうりん⭐, にんぎょう⭐, おとなしい, こわがります, ほしがります, いやがります, はずかしがります, せいかく, やさしい, おしゃれ, はで, じみ.
- Kanji: 春 夏 秋 冬 猫 弟 妹 (なつ, ふゆ, ねこ, おとうと, いもうと sudah dikenal).
- Contoh: 子どもらしい絵ですね。 弟はねこをこわがっています。
- Situasi: jalan-jalan di Kitano. Latar: taman. Cerita. Surat `surat-k7`.

### Tahap 8 · Sampai Jumpa, Kobe (stage 29)

**Unit 15 · Sekalian dan Gantian** (`k4-u15`). Can-do: bertukar tugas, menyebut "setiap kali", dan menitip sesuatu sekalian.
- Pola: Nのかわりに・Vかわりに, Vたびに, Nのついでに・Vついでに.
- Kosakata (15): とうばん⭐, おべんとう⭐, ざいりょう⭐, ちょうみりょう⭐, しょうゆ⭐, やさい, なべ⭐, まないた⭐, てつだい, こうたい, つくりかた, きります, やきます, にます, ついでに.
- Kanji: 当 番 料 理 野 菜 肉 (りょうり, にく sudah dikenal).
- Contoh: 買いものに行くついでに、しょうゆを買ってきてくれる？ 神戸に来るたびに、このパンを買います。
- Latar: toko. Ngobrol.

**Unit 16 · Kenangan** (`k4-u16`). Can-do: bilang menyesal, mengenang, dan berpamitan dengan hangat.
- Pola: 〜ばよかったです, 〜なければよかったです, 〜ておけばよかったです, 〜のに (padahal).
- Kosakata (14): おもいで⭐, きねんしゃしん⭐, よせがき⭐, おわかれかい⭐, ざんねん, しゅっぱつ, もどります, わかれます, あっというま, いっぱい, こんど, またいつか, げんきで, なつかしい.
- Kanji: 別 残 念 戻 発 世 帰 (帰 sudah tampil 223 kali tanpa kartu; bagian 9).
- Contoh: もっと早く来ればよかったです。 せっかく神戸になれたのに、もう行かなければなりません。
- **[Pemilik]** のに pernah dihindari di Okayama Unit 8 karena tokenizer memotong の + に. Pilihan: (a) perbaiki `segment` supaya のに sesudah bentuk biasa satu token, lalu ajarkan; (b) Unit 16 cukup ばよかった dan ておけば. Usulan pilot: (a), dikerjakan di langkah B1.
- Latar: stasiun. Cerita. Surat `surat-k8` (bersama).

## 5. Ungkapan alami yang dikenalkan

| Ungkapan | Arti | Unit |
| --- | --- | --- |
| これからよろしくおねがいします | mohon bantuannya mulai sekarang (tetangga baru) | 1 |
| つまらないものですが | ini cuma sedikit (memberi oleh-oleh) | 1 |
| おたがいさまです | sama-sama, kita saling (membantu) | 3 |
| どうりで | pantas saja | 4 |
| おだいじに | semoga lekas sembuh | 6 |
| おつかれさま | capek ya, terima kasih kerja kerasnya | 7 |
| たすかった | untung, tertolong | 10 |
| まさか | masa sih | 11 |
| まあね | yah, begitulah | 13 |
| げんきでね | jaga diri ya | 16 |

## 6. Ritme obrolan, cerita, dan surat

Mengikuti PRD Tegami bagian 5.3, sama seperti Okayama:

| Tahap | Unit pertama | Unit kedua | Setelah ujian |
| --- | --- | --- | --- |
| Kobe 1 sampai 8 | **Ngobrol** (`k4-u1`, `u3`, … `u15`) | **Cerita** (`k4-u2`, `u4`, … `u16`) | **Surat** `surat-k1` sampai `surat-k8` |

- 8 obrolan di `kota4/chats4.py`, 8 cerita di `tegami/cerita_kobe.py` dipasang `kota4/stories4.py` (seperti `cerita_okayama.py` dan `stories2.py`).
- Pengirim surat: **Atum, Miko, Ace, Mochi, Atum, Miko, Ace, keempatnya** (bergiliran seperti Okayama). Mereka tinggal di Hiroshima dan Okayama, jadi surat bercerita tentang kota lama dan bertanya tentang hidupmu di Kobe. **[Pemilik]** alternatif: tetangga baru (nenek Sato) jadi pengirim kelima dengan kertas sendiri; butuh warna kertas dan suara baru.
- Bentuk dan takaran surat sama (PRD Tegami 6.1 sampai 6.5): 98% kata dikenal, paling banyak 5 kata baru, 2 sampai 3 soal paham, satu balasan. Ragam: santai di antara teman (bentuk biasa sudah dikenal), kecuali surat bersama yang sopan.
- Ngobrol yang keluar dari ritme ditulis dengan `offered=False` hanya kalau pemilik ingin cadangan; usulan pilot tidak menulisnya.

## 7. Ujian tahap dan tes tiket

- **Ujian tahap** `tahap-22-ujian` sampai `tahap-29-ujian`: dibuat generator dari dua unit tahapnya, sama seperti Okayama (tanpa butir baru, lulus untuk lencana dan surat).
- **Tes tiket masuk Kobe** (`tiket-kobe`): tidak perlu konten baru. `ticketQuestions` di `src/domain/ticket.ts` mengambil 5 soal dari tiap tahap kota sebelumnya (Okayama, 8 tahap = 40 soal), lulus 85%, tunggu 24 jam kalau gagal. Yang perlu: `CITY_IDS` memuat `kobe`, kartu kota Kobe di daftar kota, dan uji e2e tiket Kobe.
- **Tes awal** tetap berhenti di Hiroshima Tahap 4; Okayama dan Kobe dicapai lewat Lompat tahap atau tes tiket.

## 8. Tab Kata

Kriteria yang berlaku (generator `unit_meta` di `build.py`): butir `vocab` berjenis kata benda (`pos='n'`) yang **punya emoji** dan dikenalkan di unit itu, urut waktu dikenalkan. Kata yang hanya muncul di surat, cerita, atau papan tidak masuk. Kata benda tanpa emoji hampir tidak ada (17 di semua kota: でぐち, いりぐち, お母さん, となり, もの, dll.), jadi tab Kata hanya bisa tumbuh lewat **kosakata baru di pelajaran**.

| Kota | Sekarang | Target | Cara |
| --- | --- | --- | --- |
| Fukuoka | 61 | 61 | cukup (kata pendek pemula) |
| Hiroshima | 125 | 125 + 4 | beri emoji ke kata yang bisa digambar: でぐち 🚪, いりぐち 🚪 (Fukuoka), となり, のど 😮 (pilihan) |
| Okayama | **71** (selesai, B2a dan B2b) | **70** | **[Pemilik]** paket isi ulang Okayama: 2 kata benda bergambar per unit (30 kata) ditambahkan ke sesi yang belum berisi 3 kata baru, dipakai lagi di pelajaran 3 dan 4 unit itu |
| Kobe | 0 | **sekitar 100** | 5 sampai 7 per unit (⭐ di bagian 4) |

Catatan: `docs/Keputusan_atum.md` bagian 3 masih menyebut 183 kata; jumlah sekarang 226 (Keputusan bagian 3 sudah diperbarui di langkah B0, hitungan `audit.py`: Fukuoka 61, Hiroshima 125, Okayama 40).

Usulan 30 kata untuk paket isi ulang Okayama (semuanya belum ada di `items.json`, cocok dengan situasi unitnya):

| Unit | Kata |
| --- | --- |
| 1 Ada Apa? | こうばん 👮, バスてい 🚏 |
| 2 Bisa atau Tidak | なっとう 🫘, わさび 🌿 |
| 3 Sambil | イヤホン 🎧, ざっし 📖 |
| 4 Keadaan Barang | でんち 🔋, はさみ ✂️ |
| 5 Ayo dan Niat | キャンプ 🏕️, つり 🎣 |
| 6 Saran | マフラー 🧣, てぶくろ 🧤 |
| 7 Kalau Begitu | コインロッカー 🔐, ちかてつ 🚇 |
| 8 Supaya | ちょきんばこ 🐷, じしょ 📘 |
| 9 Kelihatannya Enak | ドーナツ 🍩, アイス 🍨 |
| 10 Katanya | ほしぞら 🌌, たきび 🔥 |
| 11 Kena Juga | どろぼう 🦹, ぬいぐるみ 🧸 (みつばち diganti: tak ada kalimat pasif yang wajar) |
| 12 Menyuruh | レジ 🧾, エプロン 🦺 |
| 13 Apakah dan Bahwa | えのぐ 🎨, ちょうこく 🗿 |
| 14 Bahasa Hormat | おしぼり 🧻, ざぶとん 🟫 |
| 15 Rendah Hati | めいし 📇, はなたば 💐 |
| 16 Baru Saja | えきべん 🍱, スーツケース 🧳 |

Penambahan ini memakai `word()` di spesifikasi `kota2/k1.py` sampai `k8.py` dan kalimat dari pola unit itu. Id butir lama tidak berubah; sesi Okayama yang sudah selesai tetap selesai.

## 9. Kanji

### Inventaris sekarang

| | Fukuoka | Hiroshima | Okayama |
| --- | --- | --- | --- |
| Kanji berkartu (`items.json`) | 0 | 96 (4 sampai 8 per unit) | 9 |
| Goresan KanjiVG (`content/strokes-kanji.json`, `scripts/kanji/build-strokes.mjs`) | | 96 dari 96 | 9 dari 9 |
| Suara | | kata contoh dibacakan dari kana (`audioText`), bacaan on dan kun tidak diputar | sama |
| Furigana | | selalu di pelajaran, mode Otomatis menyembunyikan kata yang kanjinya level 2 | sama |

Temuan: **11 kanji tampil di soal tanpa kartu** (dihitung dari `content/`): 帰 (223 kali), 思 (216), 早 (76), 着 (59), 多 (34), 回 (33), 有 (20), 度 (20), 外 (19), 国 (13), 億 (11). Pengguna melihatnya terus dengan furigana tetapi tidak bisa mempelajarinya di tab Huruf. Dua kata juga masih kana padahal semua kanjinya sudah berkartu: でんき (電気) dan てんちょう (店長).

### Target per kota

| Kota | Sekarang | Target | Total berjalan |
| --- | --- | --- | --- |
| Fukuoka | 0 | 0 (keputusan Kerangka: kana dulu) | 0 |
| Hiroshima | 96 | 101: tambah 回 度 外 国 億 (sudah tampil tanpa kartu) di unit tempat katanya dikenalkan | 101 |
| Okayama | 9 | **38** | 139 |
| Kobe | 0 | **112** (7 per unit) | 251 |

Roadmap menargetkan sekitar 650 kanji sampai Tokyo; 251 setelah Kobe sejalan dengan itu (sisa 5 kota sekitar 80 per kota).

### Paket kanji Okayama (29 kanji) **[Pemilik]**

**Status: selesai (B1, 14 November 2026).** Kartu 回 度 億 ada di u8, u12, u16; 外 di k2-u10 dan 国 di k2-u11 (kata contohnya baru muncul di unit itu). Kata ditulis kanji lewat `kanji_form`: 地図, 乗り場, 入口, 作ります, 歩きます, 旅館, 開きます, 閉まります, 調べます, 電気, 来年, 決めます, 雪, 晴れます, 急ぎます, お城, 練習します, 重い, 軽い, 考えます, 店長, 始まります, 次. Total kanji 139; `audit.py` melapor 0 kanji tanpa kartu.

Tidak ada pola atau kata baru: kanji melekat ke kata yang sudah ada lewat `kanji_form` dan `kanji()` di unit tempat kata itu dikenalkan.

| Unit | Kanji | Kata |
| --- | --- | --- |
| 1 | 地 図 場 | ちず, のりば |
| 2 | 作 | つくります |
| 3 | 歩 旅 館 | あるきます, りょかん |
| 4 | 開 閉 調 | あきます, しまります, しらべます (+ 電気) |
| 5 | 年 決 | らいねん, きめます |
| 6 | 雪 晴 | ゆき, はれます |
| 7 | 急 城 | いそぎます, おしろ |
| 8 | 練 習 | れんしゅうします |
| 9 | 重 軽 | おもい, かるい |
| 10 | 多 思 | 多い, 思います (sudah tampil, diberi kartu) |
| 11 | 帰 早 | 帰ります, 早い (sudah tampil) |
| 12 | 考 着 | かんがえます, 着ます (+ 店長) |
| 13 | 始 | はじまります |
| 14 | 有 | 有名 (sudah tampil) |
| 16 | 次 | つぎ |

Kalau paket ini tidak disetujui, 帰 思 着 有 始 tetap diajarkan di Kobe (Unit 16, 4, 4, 13, 8) dan Okayama tetap 9.

### Kanji baru Kobe (112)

Urutan mengikuti dua alasan: (1) **kanji melekat ke kata yang sudah dikenal dulu** (住, 寝, 病, 待, 料 untuk kata Hiroshima yang masih kana), sehingga beban baca di unit itu kecil; (2) kanji yang tampil di **papan lingkungan Kobe** (燃, 捨, 非常, 階, 危険) diajarkan di unit yang memakai papannya.

| Unit | Kanji |
| --- | --- |
| 1 | 住 引 越 部 屋 家 族 (B4 selesai) |
| 2 | 所 捨 夜 静 音 守 燃 (B4 selesai; 所 lewat 住所 dan 近所) |
| 3 | 貸 借 返 送 伝 頼 隣 (B5 selesai) |
| 4 | 届 荷 物 遅 忘 違 必 (B5 selesai; 違 dan 必 menggantikan 着 dan 思) |
| 5 | 熱 冷 温 消 付 寝 窓 (B6 selesai) |
| 6 | 病 院 医 者 薬 痛 体 (B6 selesai; 体 lewat からだ) |
| 7 | 登 寒 暑 海 港 景 色 (B7 selesai; 色 lewat 景色, 暑 lewat あつい) |
| 8 | 曇 終 続 変 動 空 暗 (B7 selesai; 曇 menggantikan 始 lewat くもり, 空 juga lewat 空気) |
| 9 | 知 案 内 予 定 説 明 (B8 selesai; 知 lewat お知らせ dan 知ります, 内 lewat 案内, 明 lewat 説明 dan 明るい) |
| 10 | 事 故 合 助 運 転 落 (B8 selesai; 合 lewat 間に合います, 転 lewat 運転 dan 自転車, 事 juga lewat 返事) |
| 11 | 震 危 険 全 非 常 逃 (B9 selesai; 逃 menggantikan 階 lewat 逃げます, 全 juga lewat 全部, 危 juga lewat 危なく) |
| 12 | 洗 掃 除 待 歌 起 働 (B9 selesai; lewat 洗います, 掃除します, 待ちます, 歌 dan 歌います, 起きます, 働きます) |
| 13 | 写 真 映 画 楽 忙 実 (B10 selesai; 実 menggantikan 有 lewat 実は, 喫 batal karena 喫茶店 butuh 茶; 写真, 映画, 楽しい, 忙しい ditulis kanji mulai unit ini) |
| 14 | 春 夏 秋 冬 猫 弟 妹 (B10 selesai; 春 dan 秋 lewat kata baru はる dan あき, 夏 冬 猫 弟 妹 lewat なつ, ふゆ, ねこ, おとうと, いもうと) |
| 15 | 当 番 料 理 野 菜 肉 階 (B11 selesai; 階 lewat 三階 dan 何階, 料理 肉 一番 本当 kini ditulis kanji) |
| 16 | 別 残 念 戻 発 迎 神 戸 (B11 selesai; 迎 menggantikan 帰 lewat 迎えます, 神 dan 戸 menggantikan 世 lewat nama kota 神戸 karena お世話 tidak dipakai; 別に kini ditulis kanji) |

\* sudah pindah ke Okayama (paket disetujui dan selesai di B1): 着, 思, 始, 有, 帰 tidak dipakai lagi di tabel Kobe, ganti dengan pengganti di bawah. Penggantinya di Kobe: Unit 4 違 (間違えます) dan 必 (必ず) (dipakai B5; 便 dan 配 batal karena 郵便局 dan 配達 butuh kanji lain), Unit 8 曇 (くもり, dipakai B7), Unit 13 実 (実は, dipakai B10; 喫 batal karena 喫茶店 butuh 茶), Unit 16 迎 (むかえます). Penulis tahap memilih pengganti dari kata yang muncul di unitnya.

Goresan: `scripts/kanji/build-strokes.mjs` dijalankan ulang setelah generator (butuh akses ke raw.githubusercontent.com; cache di `node_modules/.cache/atum-kanjivg`). Semua 146 kanji baru (5 Hiroshima, 29 Okayama, 112 Kobe) ada di KanjiVG.

### Jumlah akhir Kobe (B11, 14 November 2026)

| | Jumlah |
| --- | --- |
| Kosakata | 254 kata di 16 unit (14 sampai 18 per unit), 87 kata bergambar untuk tab Kata |
| Kanji | 114 (7 per unit, 8 di Unit 15 dan 16 karena 階 dan 神戸 ditambahkan); total aplikasi 253 |
| Papan kota | 6: 燃えるごみ, 静かに, 港, 非常口, 危険, 神戸 |
| Ditunda | papan 資源ごみ, 避難所, 階段, 駐車場 (資, 源, 避, 難, 段, dan 駐 belum berkartu); 一階 dan 二階 (bacaan sama dengan 一回 dan 二回); 記 (記念写真); お世話になりました |

`audit.py` melapor 0 kanji tanpa kartu dan 0 kata kana yang kanjinya sudah berkartu.

## 10. Aset Kobe

| Aset | Isi | Alat | Model |
| --- | --- | --- | --- |
| Kartu kota | `src/assets/kota/kobe.jpg` atau `.svg`: pelabuhan senja, Port Tower merah, atap layar putih Museum Maritim, kapal, lampu bukit | `kartu_kota.py` (+ `raster.mjs` kalau berat) | Opus |
| Siluet plang | `SKYLINES.kobe` di `CityBoard.tsx` (kiri: Gunung Rokko dengan lampu kota di lereng; tengah: Port Tower dan atap Museum Maritim; kanan: rumah Kitano dengan ayam penunjuk angin), token `--skyline-kobe` | tangan, SVG | Opus |
| Adegan tiba | klip Shinkansen yang sama (`CityArrival`), `ART.kobe` = kartu kota, `t.cityArrival.facts.kobe` (3 fakta: pelabuhan tertua yang dibuka 1868, Rokko dan "pemandangan malam sepuluh juta dolar", Chinatown Nankinmachi) | | Sonnet |
| Jalan-jalan | tidak ada (khusus Fukuoka) | | |
| Latar obrolan dan cerita | 11 latar yang ada cukup (rumah, jalan, klinik, sekolah, taman, stasiun, restoran, toko). **[Pemilik]** latar baru `pelabuhan` (opsional, `scenes.py`) | `scenes.py` | Opus |
| Papan kota | 10 papan lingkungan di `signs.py`: 燃えるごみ, 資源ごみ (kana しげんごみ di pelajaran), 非常口, 避難所 (furigana), 階段, 危険, 静かに, 駐車場 (kana), 港, 神戸 | `signs.py` | Sonnet |
| Kostum | sistem Toko set tidak terikat tahap; tema baru opsional "Pelaut Kobe" lewat PRD Kostum Set | `costume-art` | Opus, terpisah |
| Lencana | 8 lencana tahap (`warga-kobe` … `tamat-kobe`) | strings + `BADGE_IDS` | Sonnet |
| Obrolan | 8 naskah, `chats4.py` | | Opus menulis, Sonnet memasang |
| Cerita bergambar | 8 cerita, 4 sampai 6 panel | `tegami/cerita_kobe.py`, `check_cerita.py` | Opus |
| Surat | 8 surat, `tegami/naskah.py` (`surat-k1` … `k8`), `check_naskah.py` | | Opus |
| Suara | lihat di bawah | `npm run voice` | Sonnet |

**Perkiraan suara.** Okayama menghasilkan sekitar 2.300 teks Jepang unik (21.000 karakter) di unit dan ujian. Kobe dengan kosakata tiga kali lebih banyak diperkirakan 2.600 teks; ditambah versi pelan untuk `audioText` (sekitar 40%) jadi **sekitar 3.600 klip, 45.000 karakter**. Obrolan, cerita, dan surat dengan suara kucing menambah sekitar **350 klip, 12.000 karakter**. Paket kanji Okayama mengubah tulisan kalimat Okayama yang memakai kata itu: kunci klip berubah, jadi sekitar **800 klip, 9.000 karakter** direkam ulang. Total sekitar **4.750 klip, 66.000 karakter**, jauh di bawah kuota gratis Azure 500.000 karakter per bulan. Paket suara per unit bertambah sekitar 16 berkas `voice-*.bin`.

## 11. Keputusan untuk pemilik

| No | Pertanyaan | Usulan pilot |
| --- | --- | --- |
| 1 | Id unit Kobe | `k4-u1` sampai `k4-u16`, tahap 22 sampai 29, folder `kota4/` |
| 2 | Tema Tahap 6 (gempa 1995) | Siaga bencana sehari-hari tanpa cerita korban; alternatif "Hari Topan" |
| 3 | Paket kanji Okayama (29 kanji, termasuk 6 yang sudah tampil tanpa kartu; 5 sisanya ke Hiroshima) | Ya, sebelum Kobe |
| 4 | Paket kata Okayama (30 kata bergambar) | Ya, dikerjakan bersama paket kanji, satu tahap per sesi |
| 5 | Takaran Kobe: 14 sampai 18 kata dan 7 kanji per unit | Ya (kembali ke takaran Hiroshima) |
| 6 | のに (padahal) di Unit 16 | Perbaiki segmentasi lalu ajarkan |
| 7 | 燃 dan 捨 (kanji tingkat atas) di Unit 2 | Ya, karena ada di papan sampah |
| 8 | めっちゃ dan warna Kansai | Hanya di ngobrol dan Unit 13, sebagai warna |
| 9 | Pengirim surat Kobe | Empat maskot bergiliran; nenek Sato tidak jadi pengirim |
| 10 | Latar baru `pelabuhan` | Tidak dulu; pakai latar yang ada |
| 11 | Penulis spesifikasi tahap | Opus menulis spesifikasi tahap (kalimat alami), Sonnet memasang dan memeriksa |

## 12. Langkah

Lihat `docs/arsip/Rencana_Eksekusi_atum.md` bagian "Kobe, Kata, dan Kanji" (B0 sampai B14).
