# Silabus N5 atum

Acuan kurikulum. Kedelapan tahap (56 unit dan 8 ujian tahap) sudah dibuat sesuai dokumen ini. Isi yang dipakai aplikasi ada di `content/stages.json` dan `content/units/`; beberapa unit mendapat kata tambahan saat dibuat supaya soalnya cukup bervariasi, misalnya えいがかん, プール, dan ギター di Unit 53. Isinya: patokan N5, ritme unit dan sesi, usulan algoritma soal, perkiraan waktu, dan daftar isi 56 unit.

## 1. Tujuan dan patokan

atum membawa pengguna dari nol sampai siap mengikuti JLPT N5. JLPT tidak lagi menerbitkan daftar resmi, jadi patokannya memakai pedoman JLPT lama Level 4 (setara N5) dan daftar N5 yang umum beredar.

| | Patokan N5 | Target atum |
|---|---|---|
| Kata dan ungkapan | sekitar 800 | sekitar 800: 642 kata inti di silabus ini, sekitar 80 dari Cerita dan Dengar, dan paket fokus |
| Kanji (baca dan arti) | sekitar 100 | 103 |
| Pola tata bahasa | sekitar 70 sampai 90 | 135 butir pola (lebih rinci karena tiap bentuk dan pembilang dihitung sendiri) |
| Waktu belajar | sekitar 150 jam | sekitar 60 jam di aplikasi, sisanya latihan menyimak dan membaca di luar |
| Menyimak dan membaca | percakapan dan teks pendek | Pelajaran 4 tiap unit dan Tahap 8 |

Struktur disiapkan untuk N4 dan N3 nanti: setiap tahap diberi `level: "N5"`, sehingga bagian N4 dan N3 cukup ditambahkan tanpa mengubah yang sudah ada.

## 2. Prinsip

1. **Padat.** Tiap unit berisi sekitar 12 sampai 18 butir baru (kata, ungkapan, pola, kanji), bukan 7 seperti sekarang.
2. **Dicampur.** Topik yang berdekatan digabung dalam satu unit. Tiap sesi mencampur hal baru, butir unit ini, dan butir lama.
3. **Kenalkan dulu, baru uji.** Aturan `check:content` yang sekarang tetap berlaku.
4. **Salam sejak awal.** ありがとう dan すみません masuk Unit 1, こんにちは dan はじめまして masuk Unit 4.
5. **Kanji mulai Tahap 2.** Kanji dipelajari untuk dibaca dan dimengerti. Menulis tersedia lewat latihan menulis, tapi tidak wajib.
6. **`id` butir lama tidak berubah.** Butir Unit 1 sampai 5 yang sudah ada tetap memakai `id` yang sama, walau sebagian pindah unit.

## 3. Ritme unit dan sesi

Setiap unit tetap 4 pelajaran x 3 sesi, ditambah ulangan unit.

| Bagian | Isi |
|---|---|
| Pelajaran 1 | Kata inti unit. Sesi 1 dan 2 masing-masing 2 sampai 3 butir baru, sesi 3 mencampur dan menguatkan. |
| Pelajaran 2 | Pola kalimat unit dengan kata dari Pelajaran 1, ditambah 2 sampai 3 kata baru per sesi. |
| Pelajaran 3 | Sisa kata dan kanji unit (mulai Tahap 2). |
| Pelajaran 4 | **Cerita dan Dengar**: percakapan pendek (beberapa suara VOICEVOX) dan bacaan pendek memakai isi unit. Paling banyak 1 sampai 2 ungkapan baru dari cerita. Sesi 3 diakhiri bagian tanpa bantuan. |
| Ulangan unit | 16 soal campur, lulus 80%. |

Satu sesi berisi sekitar 12 soal (3 sampai 4 menit):
- sekitar 40% hal baru;
- sekitar 35% butir unit ini;
- sekitar 25% butir unit sebelumnya yang jatuh tempo atau lemah;
- ditutup 2 soal tanpa bantuan.

## 4. Algoritma soal

### 4.1 Penyusun sesi

Yang sudah berjalan (`src/domain/sessionMix.ts`): soal tiap sesi dibuat generator (perkenalan dulu, lalu latihan, ditutup 2 soal tanpa bantuan). Saat sesi dimulai, penyusun sesi menyisipkan 3 soal butir lama di paruh kedua sesi, sebelum bagian tanpa bantuan:

1. butir yang jatuh tempo, paling lama dulu;
2. kalau kurang, butir yang paling sering salah;
3. hanya kata dan kanji; huruf punya latihan sendiri di tab Huruf.

Jenis soal butir lama mengikuti levelnya, sama seperti di tab Ulangan (arti di level 1 sampai 2, pilih kata atau ketik di level 3 ke atas).

Rencana berikutnya: generator membuat **bank soal** per pelajaran (sekitar dua kali jumlah yang tampil) supaya jenis soal butir unit ini juga bisa menyesuaikan levelnya (level 1 gambar atau arti, level 2 isi bagian kosong atau susun kalimat, level 3 ke atas dengar, terjemahkan, atau ketik).

### 4.2 Perubahan SRS

Perubahan ini mengubah Catatan Fase 2 Bagian 7.1 poin 5, yang menyebut jawaban di pelajaran tidak mengubah level.

- Jawaban pertama tiap butir di **semua** sesi (pelajaran, ulangan, kana, kanji) dicatat.
- **Salah:** level turun seperti aturan sekarang (dikurangi 2, paling rendah 1).
- **Benar:** naik satu level **hanya jika butir sudah jatuh tempo**. Kalau belum, jawaban benarnya dicatat tanpa menaikkan level. Ini mencegah huruf atau kata dianggap dikuasai karena diulang berkali-kali dalam sehari.

### 4.3 Menyesuaikan pengguna

- **Lompati unit:** memakai ulangan unit (16 soal campur). Kalau lulus 80%, unit ditandai selesai dan butirnya masuk SRS di level 3.
- **Pelan-pelan dulu:** kalau akurasi sesi di bawah 70%, sesi berikutnya menyisipkan 5 soal butir lama, bukan 3. Menunda butir baru menunggu bank soal.
- **Furigana:** kata berkanji diberi furigana sampai kanjinya mencapai level 2. Aturannya sama dengan romaji sekarang dan punya pengaturan Otomatis, Selalu, atau Sembunyikan.

## 5. Perkiraan waktu

- **Sesi pelajaran:** 56 unit x 13 sesi = 728, ditambah 8 ujian tahap.
- **Sesi ulangan:** diperkirakan satu untuk tiap tiga sesi pelajaran, sekitar 250.
- **Total:** sekitar 990 sesi. Dengan 3 sampai 4 menit per sesi, sekitar 55 sampai 65 jam.

| Target harian | Kira-kira sampai N5 |
|---|---|
| 1 sesi | sekitar 33 bulan |
| 2 sesi | sekitar 16 bulan |
| 4 sesi | sekitar 8 bulan |

Target harian tetap pilihan pengguna. `monthsToN5` diganti menghitung sisa sesi (termasuk perkiraan ulangan) dibagi target per hari.

## 6. Dampak ke konten dan kode

| Bagian | Perubahan |
|---|---|
| `stages.json` | 56 unit dengan daftar `items`, dan `level: "N5"` di tiap tahap |
| `items.json` | butir baru, termasuk jenis baru `kanji:一` |
| Konten unit | Tahap 1 dibuat ulang dengan ritme baru. Tahap 2 membuktikan alur kanji. Tahap 3 sampai 8 dibuat dengan generator yang sama, masing-masing dengan ujian tahap, pos tes penempatan, dan kostum per unit. |
| Suara | klip baru lewat `npm run voice`, satu paket kecil per unit (paket 0 untuk tes penempatan) |
| Kode | jenis butir kanji dan furigana, penyusun sesi, perubahan SRS, tes lompat unit, `monthsToN5`, aturan baru `check:content` (hal baru per sesi, format Pelajaran 4, kanji dikenalkan sebelum dipakai) |
| Dokumen | CLAUDE.md (kurikulum Tahap 1, ritme sesi) dan Catatan Fase 2 (aturan SRS di pelajaran) |

## 7. Isi per tahap dan unit

Format tiap unit:
- **Kata**, **Ungkapan**, **Pola**, dan **Kanji**: butir baru.
- **Ulang**: butir lama yang dipakai lagi (tidak dihitung).
- **Cerita**: situasi di Pelajaran 4.

Kata ditulis dalam kana. Kata yang kanjinya diajarkan di unit itu diberi kanji di sampingnya.

### Tahap 1 · Langkah Pertama

Tanpa kanji, dengan bantuan romaji. Setelah tahap ini pengguna bisa memesan, menilai makanan, menunjuk benda, memperkenalkan diri, dan memakai salam sehari-hari.

#### Unit 1 · Makan dan Minum
- Kata: みず (air) · おちゃ (teh hijau) · コーヒー (kopi) · ジュース (jus) · ぎゅうにゅう (susu) · ごはん (nasi; makanan) · パン (roti) · すし (sushi) · たまご (telur) · さかな (ikan) · にく (daging) · くだもの (buah)
- Ungkapan: ありがとうございます (terima kasih) · すみません (permisi; maaf) · いただきます (sebelum makan) · ごちそうさまでした (sesudah makan)
- Pola: 〜をください (minta ~) · AとB (A dan B)
- Cerita: memesan minuman di kafe.

#### Unit 2 · Enak!
- Kata: おいしい (enak) · まずい (tidak enak) · あまい (manis) · からい (pedas) · あつい (panas) · つめたい (dingin, untuk benda) · おおきい (besar) · ちいさい (kecil) · さとう (gula) · しお (garam) · しょうゆ (kecap asin)
- Ungkapan: はい (ya) · いいえ (tidak) · そうです (betul) · ちがいます (bukan; salah)
- Pola: AはBです · 〜ですか · 〜じゃないです (bukan ~)
- Cerita: mencicipi masakan di rumah teman.

#### Unit 3 · Benda di Sekitar
- Kata: ほん (buku) · ノート (buku tulis) · ペン (pena) · えんぴつ (pensil) · かばん (tas) · かさ (payung) · とけい (jam) · でんわ (telepon) · かぎ (kunci) · つくえ (meja) · いす (kursi) · これ (ini) · それ (itu) · あれ (itu, yang jauh) · なん (apa)
- Pola: この/その/あの + benda · 〜も (juga)
- Cerita: barang ketinggalan di kelas.

#### Unit 4 · Aku dan Kamu
- Kata: わたし (aku; saya) · あなた (kamu) · だれ (siapa) · せんせい (guru) · がくせい (pelajar) · かいしゃいん (karyawan) · ともだち (teman) · なまえ (nama) · くに (negara) · にほん (Jepang) · インドネシア (Indonesia) · 〜じん (orang ~) · 〜ご (bahasa ~)
- Ungkapan: こんにちは (halo; selamat siang) · はじめまして (salam kenal) · よろしくおねがいします (mohon bantuannya) · さようなら (selamat tinggal)
- Pola: 〜さん · AのB (B milik atau dari A)
- Cerita: perkenalan di hari pertama sekolah bahasa.

#### Unit 5 · Salam Sehari-hari
- Ungkapan: おはようございます (selamat pagi) · こんばんは (selamat malam) · おやすみなさい (selamat tidur) · またあした (sampai besok) · じゃあね (dah) · いってきます (aku berangkat) · いってらっしゃい (hati-hati di jalan) · ただいま (aku pulang) · おかえりなさい (selamat datang di rumah) · ごめんなさい (maaf) · だいじょうぶです (tidak apa-apa) · どうぞ (silakan) · どうも (makasih) · おげんきですか (apa kabar) · げんきです (baik)
- Pola: 〜ね (ya, kan) · 〜よ (lho; penegas)
- Cerita: sehari bersama keluarga angkat di Jepang.

### Tahap 2 · Angka dan Waktu

Kanji pertama. Setelah tahap ini pengguna bisa menyebut harga, jam, hari, tanggal, keluarga, dan umur.

#### Unit 6 · Angka 0 sampai 10
- Kata: ゼロ (nol) · いち 一 (satu) · に 二 (dua) · さん 三 (tiga) · よん 四 (empat) · ご 五 (lima) · ろく 六 (enam) · なな 七 (tujuh) · はち 八 (delapan) · きゅう 九 (sembilan) · じゅう 十 (sepuluh) · ばんごう (nomor) · でんわばんごう (nomor telepon)
- Pola: 〜はなんばんですか (nomornya berapa) · bacaan lain し, しち, く
- Kanji: 一 二 三 四 五 六 七 八 九 十
- Cerita: bertukar nomor telepon.

#### Unit 7 · Harga
- Kata: ひゃく 百 (seratus) · せん 千 (seribu) · まん 万 (sepuluh ribu) · 〜えん 円 (yen) · いくら (berapa harganya) · たかい 高い (mahal) · やすい 安い (murah) · おかね (uang) · ぜんぶで (semuanya) · レジ (kasir)
- Pola: 〜はいくらですか · ぜんぶで〜えんです · bilangan besar dan perubahan bunyi (さんびゃく, ろっぴゃく, はっせん)
- Kanji: 百 千 万 円 高 安
- Cerita: belanja di konbini.

#### Unit 8 · Jam
- Kata: 〜じ 時 (jam ~) · 〜ふん 分 (menit) · はん 半 (setengah) · いま 今 (sekarang) · ごぜん 午前 (pagi, a.m.) · ごご 午後 (siang, p.m.) · なんじ (jam berapa) · あさ (pagi) · ひる (siang) · よる (malam) · ばん (malam)
- Pola: いまなんじですか · 〜じ〜ふんです · 〜ごろ (sekitar)
- Kanji: 時 分 半 今 午 前 後 何
- Cerita: janjian ketemu.

#### Unit 9 · Hari
- Kata: きょう (hari ini) · あした (besok) · きのう (kemarin) · あさって (lusa) · おととい (kemarin lusa) · にちようび 日 (Minggu) · げつようび 月 (Senin) · かようび 火 (Selasa) · すいようび 水 (Rabu) · もくようび 木 (Kamis) · きんようび 金 (Jumat) · どようび 土 (Sabtu) · なんようび (hari apa) · しゅうまつ (akhir pekan) · やすみ (libur)
- Pola: きょうは〜ようびです · 〜はやすみです
- Kanji: 日 月 火 水 木 金 土 曜
- Cerita: jadwal seminggu.

#### Unit 10 · Tanggal dan Tahun
- Kata: 〜がつ (bulan ke-) · 〜にち (tanggal) · ついたち (tgl 1) · ふつか (tgl 2) · みっか (tgl 3) · よっか (tgl 4) · いつか (tgl 5) · むいか (tgl 6) · なのか (tgl 7) · ようか (tgl 8) · ここのか (tgl 9) · とおか (tgl 10) · はつか (tgl 20) · たんじょうび (ulang tahun) · ことし (tahun ini) · らいねん 年 (tahun depan) · きょねん (tahun lalu) · まいにち 毎 (setiap hari) · せんしゅう 先週 (minggu lalu) · らいしゅう (minggu depan)
- Pola: 〜はいつですか · 〜がつ〜にちです · 〜でした (bentuk lampau です)
- Kanji: 年 毎 週 先
- Cerita: merencanakan pesta ulang tahun.

#### Unit 11 · Keluarga
- Kata: かぞく (keluarga) · ちち 父 (ayahku) · はは 母 (ibuku) · あに (kakak laki-lakiku) · あね (kakak perempuanku) · おとうと (adik laki-laki) · いもうと (adik perempuan) · おとうさん (ayah orang lain) · おかあさん (ibu orang lain) · おにいさん (kakak laki-laki orang lain) · おねえさん (kakak perempuan orang lain) · きょうだい (saudara) · りょうしん (orang tua) · こども 子 (anak) · ひと 人 (orang)
- Pola: sebutan keluarga sendiri dan keluarga orang lain
- Kanji: 父 母 子 人
- Cerita: melihat foto keluarga.

#### Unit 12 · Umur dan Jumlah Orang
- Kata: ひとり (satu orang) · ふたり (dua orang) · 〜にん (~ orang) · なんにん (berapa orang) · 〜さい (umur ~) · なんさい (umur berapa) · はたち (20 tahun) · おとな (dewasa) · おとこ 男 (laki-laki) · おんな 女 (perempuan) · おとこのこ (anak laki-laki) · おんなのこ (anak perempuan) · なに 何 (apa)
- Pola: 〜はなんさいですか · かぞくは〜にんです
- Kanji: 男 女
- Cerita: mengisi formulir pendaftaran klub.

### Tahap 3 · Kegiatan Harian

Kata kerja bentuk sopan. Setelah tahap ini pengguna bisa menceritakan kegiatan hari ini dan kemarin, serta mengajak teman.

#### Unit 13 · Pergi dan Pulang
- Kata: いきます 行 (pergi) · きます 来 (datang) · かえります (pulang) · がっこう 学校 (sekolah) · かいしゃ 社 (kantor) · うち (rumah) · えき (stasiun) · どこ (di mana; ke mana) · でんしゃ (kereta) · バス (bus) · タクシー (taksi) · じてんしゃ (sepeda) · ひこうき (pesawat) · あるいて (jalan kaki) · ひとりで (sendirian)
- Pola: 〜へ/〜にいきます · 〜でいきます (dengan kendaraan) · 〜といきます (dengan orang)
- Kanji: 行 来 学 校 社
- Cerita: berangkat sekolah.

#### Unit 14 · Makan Pagi sampai Malam
- Kata: たべます 食 (makan) · のみます 飲 (minum) · あさごはん (sarapan) · ひるごはん (makan siang) · ばんごはん (makan malam) · おべんとう (bekal) · おさけ (minuman keras) · りょうり (masakan) · レストラン (restoran) · しょくどう (kantin) · やさい (sayur) · おかし (camilan) · ぎゅうにく (daging sapi) · ぶたにく (daging babi) · とりにく (daging ayam) · こうちゃ (teh hitam)
- Ulang: さかな (ikan, kini dengan kanji 魚)
- Pola: 〜をたべます · 〜でたべます (di tempat) · なにも〜ません (tidak ~ apa pun)
- Kanji: 食 飲 魚
- Cerita: makan siang di kantin.

#### Unit 15 · Rutinitas
- Kata: おきます (bangun) · ねます (tidur) · はたらきます (bekerja) · やすみます 休 (beristirahat; libur) · べんきょうします (belajar) · します (melakukan) · シャワーをあびます (mandi pancuran) · まいあさ (setiap pagi) · まいばん (setiap malam) · 〜まえ 前 (~ sebelum; ~ lalu) · 〜すぎ (lewat ~) · あと 後 (setelah) · いつも (selalu) · よく (sering) · ときどき (kadang-kadang) · たいてい (biasanya)
- Pola: 〜じにおきます (に untuk waktu) · 〜から〜まで (dari ~ sampai ~) · 〜ません
- Kanji: 休 (前 dan 後 sudah dikenalkan di Unit 8)
- Cerita: jadwal harian pelajar.

#### Unit 16 · Hobi
- Kata: みます 見 (melihat; menonton) · ききます 聞 (mendengar; bertanya) · よみます 読 (membaca) · かきます 書 (menulis) · えいが (film) · おんがく (musik) · テレビ (televisi) · しんぶん (koran) · ざっし (majalah) · まんが (komik) · てがみ (surat) · しゃしん (foto) · とります (mengambil; memotret) · しゅみ (hobi) · ゲーム (gim)
- Pola: 〜や〜 (dan lain-lain) · 〜をします
- Kanji: 見 聞 読 書
- Cerita: ngobrol soal hobi di klub.

#### Unit 17 · Belanja
- Kata: かいます 買 (membeli) · みせ (toko) · ほんや 本 (toko buku) · デパート (mal) · スーパー (supermarket) · コンビニ (minimarket) · ふく (baju) · くつ (sepatu) · ぼうし (topi) · シャツ (kemeja) · セーター (sweter) · かいもの (belanja)
- Pola: 〜でかいます (di tempat) · 〜と〜と〜 (daftar benda)
- Kanji: 買 本
- Cerita: belanja baju di mal.

#### Unit 18 · Kemarin
- Kata: せんげつ (bulan lalu) · こんげつ (bulan ini) · らいげつ (bulan depan) · けさ (tadi pagi) · ゆうべ (tadi malam) · なにか (sesuatu) · どこか (ke suatu tempat) · だれか (seseorang) · パーティー (pesta) · たのしみ (hal yang dinanti)
- Pola: 〜ました · 〜ませんでした · なにも/どこも/だれも〜ません
- Ulang: がくせい dan せんせい (kini dengan kanji 生)
- Kanji: 生
- Cerita: cerita akhir pekan.

#### Unit 19 · Mengajak Teman
- Kata: あいます 会 (bertemu) · あそびます (bermain) · いっしょに (bersama) · こんど (lain kali) · ひま (senggang) · コンサート (konser) · カラオケ (karaoke) · いいですね (boleh juga) · ざんねん (sayang sekali) · ぜひ (pasti; sangat ingin) · ちょっと… (menolak halus)
- Ulang: ともだち (teman, kini dengan kanji 友)
- Pola: 〜ませんか · 〜ましょう · 〜ましょうか
- Kanji: 友 会
- Cerita: mengajak nonton film.

#### Unit 20 · Menghubungi dan Mengirim
- Kata: でんわします 電話 (menelepon) · はなします 話 (berbicara) · いいます 言 (berkata) · メール (surel) · おくります (mengirim) · かします (meminjamkan) · かります (meminjam) · おしえます (mengajari; memberi tahu) · ならいます (belajar dari orang) · にもつ (barang; paket) · はがき (kartu pos) · きって (perangko)
- Pola: 〜に〜を〜ます (kepada seseorang) · 〜にでんわします
- Kanji: 電 話 言
- Cerita: meminjam catatan teman.

### Tahap 4 · Menjelaskan Sesuatu

Kata sifat, cuaca, suka dan tidak suka, serta letak benda.

#### Unit 21 · Kata Sifat -i
- Kata: ひくい (rendah) · ながい 長い (panjang) · みじかい (pendek) · あたらしい 新しい (baru) · ふるい 古い (lama; tua) · いい (bagus) · わるい (buruk) · おもしろい (menarik; lucu) · つまらない (membosankan) · むずかしい (sulit) · やさしい (mudah; baik hati) · ひろい (luas) · せまい (sempit) · おもい (berat) · かるい (ringan)
- Ulang: おおきい dan ちいさい (kini dengan kanji 大 dan 小) · たかい (arti baru: tinggi)
- Pola: kata sifat -i + benda · 〜は〜いです
- Kanji: 大 小 長 新 古
- Cerita: menggambarkan kamar baru.

#### Unit 22 · Kata Sifat -na
- Kata: きれい (indah; bersih) · しずか (tenang) · にぎやか (ramai) · ゆうめい 名 (terkenal) · しんせつ (ramah) · べんり (praktis) · ふべん (tidak praktis) · たいへん (berat; repot) · かんたん (mudah) · げんき 気 (sehat; bersemangat) · すてき (keren) · いろいろ (bermacam-macam)
- Pola: kata sifat -na + な + benda · 〜はしずかです
- Kanji: 気 名
- Cerita: memperkenalkan kota asal.

#### Unit 23 · Tidak dan Tadi
- Kata: とても (sangat) · あまり (tidak begitu) · すこし 少 (sedikit) · おおい 多い (banyak) · すくない (sedikit jumlahnya) · たのしい (menyenangkan) · いそがしい (sibuk) · どう (bagaimana) · どんな (seperti apa) · たくさん (banyak sekali) · すぐ (segera) · きたない (kotor)
- Pola: 〜くないです · 〜かったです · 〜くなかったです · 〜じゃなかったです · あまり〜ない
- Kanji: 多 少
- Cerita: cerita liburan yang seru dan yang tidak.

#### Unit 24 · Cuaca dan Musim
- Kata: てんき 天気 (cuaca) · はれ (cerah) · くもり (berawan) · あめ 雨 (hujan) · ゆき (salju) · かぜ (angin) · そら 空 (langit) · さむい (dingin, udara) · あたたかい (hangat) · すずしい (sejuk) · はる (musim semi) · なつ (musim panas) · あき (musim gugur) · ふゆ (musim dingin) · きせつ (musim)
- Pola: 〜でしょう (mungkin) · あしたは〜でしょう
- Kanji: 天 雨 空
- Cerita: ramalan cuaca di TV.

#### Unit 25 · Suka dan Bisa
- Kata: すき (suka) · きらい (tidak suka) · だいすき (sangat suka) · じょうず (pandai) · へた (tidak pandai) · わかります (mengerti) · えいご (bahasa Inggris) · がいこく 国 (luar negeri) · うた (lagu) · うたいます (bernyanyi) · スポーツ (olahraga) · サッカー (sepak bola) · え (gambar) · ピアノ (piano) · ひきます (memainkan alat musik)
- Ulang: にほんご (bahasa Jepang, kini dengan kanji 語)
- Pola: 〜がすきです · 〜がじょうずです · 〜がわかります
- Kanji: 語 国
- Cerita: wawancara masuk klub.

#### Unit 26 · Ada di Mana?
- Kata: あります (ada, benda) · います (ada, makhluk) · うえ 上 (atas) · した 下 (bawah) · なか 中 (dalam) · そと 外 (luar) · うしろ (belakang) · となり (sebelah) · よこ (samping) · ちかく (dekat) · あいだ (antara) · はこ (kotak) · へや (kamar) · ねこ (kucing) · いぬ (anjing)
- Pola: 〜に〜があります/います · 〜は〜にあります/います · AとBのあいだ
- Kanji: 上 下 中 外
- Cerita: mencari kucing yang bersembunyi di rumah.

#### Unit 27 · Kanan, Kiri, dan Arah
- Kata: みぎ 右 (kanan) · ひだり 左 (kiri) · ひがし 東 (timur) · にし 西 (barat) · みなみ 南 (selatan) · きた 北 (utara) · 〜がわ (sisi ~) · まっすぐ (lurus) · かど (tikungan) · しんごう (lampu lalu lintas)
- Pola: 〜のみぎにあります · 〜ぐち (pintu ~, misalnya ひがしぐち)
- Kanji: 右 左 東 西 南 北
- Cerita: keluar dari pintu timur stasiun.

#### Unit 28 · Di Kota
- Kata: こうえん (taman) · ぎんこう (bank) · ゆうびんきょく (kantor pos) · としょかん (perpustakaan) · びょういん (rumah sakit) · ホテル (hotel) · たいしかん (kedutaan) · やま 山 (gunung) · かわ 川 (sungai) · うみ (laut) · みち 道 (jalan) · はし (jembatan) · まち (kota) · いけ (kolam)
- Pola: 〜や〜など (dan lain-lain)
- Kanji: 山 川 道
- Cerita: membaca peta kota wisata.

### Tahap 5 · Sehari di Jepang

Situasi nyata: restoran, menghitung, belanja, kereta, janji, bertanya jalan, dan liburan.

#### Unit 29 · Di Restoran
- Kata: メニュー (menu) · ひとつ (satu buah) · ふたつ (dua) · みっつ (tiga) · よっつ (empat) · いつつ (lima) · むっつ (enam) · ななつ (tujuh) · やっつ (delapan) · ここのつ (sembilan) · とお (sepuluh) · いくつ (berapa buah) · カレー (kari) · ラーメン (ramen) · てんぷら (tempura) · みそしる (sup miso) · おかいけい (tagihan)
- Pola: 〜を〜つください · 〜にします (pilih ~) · 〜をおねがいします
- Cerita: pesan makanan untuk bertiga.

#### Unit 30 · Menghitung Benda
- Kata: かみ (kertas) · りんご (apel) · みかん (jeruk) · くるま (mobil) · ボールペン (bolpoin) · 〜ばん (ke-) · 〜かい (kali; lantai)
- Pola: 〜まい (benda tipis) · 〜ほん (benda panjang) · 〜ひき (hewan kecil) · 〜さつ (buku) · 〜だい (mesin) · 〜こ (benda kecil) · 〜を〜まいください
- Cerita: menghitung barang di kelas.

#### Unit 31 · Warna dan Memilih
- Kata: いろ (warna) · あかい (merah) · あおい (biru) · しろい 白い (putih) · くろい (hitam) · きいろい (kuning) · ちゃいろ (cokelat) · みどり (hijau) · もうすこし (sedikit lagi) · ちょうど (pas) · どれ (yang mana) · どの (yang mana, + benda) · コップ (gelas) · さら (piring) · ちゃわん (mangkuk nasi)
- Pola: どれがいいですか · 〜の (yang ~, misalnya あかいの)
- Kanji: 白
- Cerita: memilih payung di toko.

#### Unit 32 · Kereta dan Stasiun
- Kata: ちかてつ (kereta bawah tanah) · しんかんせん (shinkansen) · きっぷ (tiket) · 〜ばんせん (peron ~) · のります (naik) · おります (turun) · いりぐち 入口 (pintu masuk) · でぐち 出口 (pintu keluar) · はいります (masuk) · でます (keluar) · つぎ (berikutnya)
- Ulang: えき (kini dengan kanji 駅) · くるま dan でんしゃ (kini dengan kanji 車)
- Pola: 〜にのります · 〜をおります · 〜にはいります / 〜をでます
- Kanji: 駅 入 出 車
- Cerita: naik kereta ke Shibuya.

#### Unit 33 · Membuat Janji
- Kata: じかん 時間 (waktu) · つごう (keadaan; waktu luang) · やくそく (janji) · ばしょ (tempat) · はやい (cepat; awal) · おそい (lambat; terlambat) · まだ (belum; masih) · もう (sudah)
- Pola: 〜であいましょう · まだ〜ません · もう〜ました
- Kanji: 間
- Cerita: mengatur waktu belajar bersama.

#### Unit 34 · Bertanya Jalan
- Kata: ここ (sini) · そこ (situ) · あそこ (sana) · こちら (sebelah sini; sopan) · そちら (sebelah situ) · あちら (sebelah sana) · どちら (sebelah mana) · とおい (jauh) · ちかい (dekat) · かかります (memakan waktu) · トイレ (toilet) · エレベーター (lift) · かいだん (tangga)
- Pola: 〜はどこですか · 〜まで どのぐらい かかりますか
- Cerita: mencari toilet di stasiun.

#### Unit 35 · Liburan
- Kata: りょこう (perjalanan wisata) · なつやすみ (liburan musim panas) · おんせん (pemandian air panas) · はな 花 (bunga) · はなみ (melihat sakura) · およぎます (berenang) · のぼります (mendaki) · おみやげ (oleh-oleh) · カメラ (kamera) · ちず (peta)
- Pola: 〜へ〜にいきます (pergi untuk ~) · 〜をしにいきます
- Kanji: 花
- Cerita: rencana hanami.

### Tahap 6 · Bentuk Te

Meminta tolong, sedang melakukan, boleh dan tidak boleh, serta urutan kegiatan.

#### Unit 36 · Mengenal Bentuk Te
- Kata: まちます (menunggu) · たちます 立 (berdiri) · すわります (duduk) · もちます (membawa; memegang) · つかいます (memakai) · あけます (membuka) · しめます (menutup) · つけます (menyalakan) · けします (mematikan) · いれます (memasukkan) · だします (mengeluarkan)
- Pola: bentuk te kelompok 1 (って, んで, いて, いで, して) · bentuk te kelompok 2 dan 3
- Kanji: 立
- Cerita: instruksi guru di kelas.

#### Unit 37 · Minta Tolong
- Kata: もういちど (sekali lagi) · ゆっくり (pelan-pelan) · こえ (suara) · みせます (memperlihatkan) · てつだいます (membantu) · まど (jendela) · ドア (pintu) · でんき (lampu; listrik) · ちょっとまってください (tunggu sebentar) · よびます (memanggil) · たのみます (meminta) · こたえます (menjawab) · しつもん (pertanyaan)
- Pola: 〜てください · 〜を〜てください
- Cerita: minta tolong di kantor.

#### Unit 38 · Sedang Apa?
- Kata: ふります (turun, hujan atau salju) · あるきます (berjalan) · はしります (berlari) · あらいます (mencuci) · そうじします (bersih-bersih) · せんたくします (mencuci baju) · りょうりします (memasak) · なきます (menangis) · とびます (terbang)
- Pola: 〜ています (sedang) · なにをしていますか
- Cerita: telepon "lagi ngapain?".

#### Unit 39 · Keadaan
- Kata: すみます (tinggal) · けっこんします (menikah) · しります 知 (mengetahui) · つとめます (bekerja di) · めがね (kacamata) · かけます (memakai kacamata) · きます (memakai baju) · はきます (memakai sepatu atau celana) · かぶります (memakai topi)
- Pola: 〜ています (keadaan) · しっています / しりません · 〜にすんでいます
- Kanji: 知
- Cerita: profil teman sekelas.

#### Unit 40 · Boleh
- Kata: いいですよ (boleh kok) · だめです (tidak boleh) · たばこ (rokok) · すいます (mengisap) · スリッパ (sandal rumah) · ぬぎます (melepas pakaian atau sepatu) · きょうしつ (ruang kelas) · ろうか (lorong) · うるさい (berisik)
- Pola: 〜てもいいですか · 〜てもいいです
- Cerita: aturan di penginapan tradisional.

#### Unit 41 · Di Dokter
- Kata: からだ (badan) · あたま (kepala) · め 目 (mata) · みみ 耳 (telinga) · くち 口 (mulut) · て 手 (tangan) · あし 足 (kaki) · おなか (perut) · は (gigi) · いたい (sakit) · くすり (obat) · びょうき (sakit; penyakit) · かぜ (masuk angin; flu) · ねつ (demam) · いしゃ (dokter)
- Pola: 〜てはいけません · 〜がいたいです · くすりをのみます
- Kanji: 目 耳 口 手 足
- Cerita: periksa ke dokter.

#### Unit 42 · Urutan Kegiatan
- Kata: まず (pertama) · つぎに (lalu) · それから (setelah itu) · そして (dan) · さいごに (terakhir) · おふろ (bak mandi) · はをみがきます (menggosok gigi) · でかけます (keluar rumah) · はじまります (mulai) · おわります (selesai) · まがります (belok) · わたります (menyeberang)
- Pola: 〜て、〜て、〜ます · 〜てから
- Cerita: resep membuat onigiri.

#### Unit 43 · Sehari Penuh
- Kata: しゅくだい (PR) · テスト (tes) · じゅぎょう (pelajaran di kelas) · やすみじかん (jam istirahat) · クラス (kelas) · かんじ (kanji) · ひらがな (hiragana) · かたかな (katakana) · さくぶん (karangan) · もんだい (soal) · こたえ (jawaban)
- Pola: gabungan semua bentuk te di Tahap 6
- Cerita: buku harian pelajar.

### Tahap 7 · Ingin dan Lebih

Keinginan, perbandingan, alasan, waktu, serta memberi dan menerima.

#### Unit 44 · Ingin Melakukan
- Kata: いつか (suatu hari) · ふじさん (Gunung Fuji) · きょうと (Kyoto) · ほっかいどう (Hokkaido) · おきなわ (Okinawa) · なります (menjadi) · わかい (muda) · おまわりさん (polisi)
- Pola: 〜たいです · 〜たくないです · なにが〜たいですか
- Cerita: liburan impian.

#### Unit 45 · Ingin Punya
- Kata: ほしい (ingin punya) · ペット (hewan peliharaan) · とり (burung) · パソコン (komputer) · けいたい (ponsel) · ズボン (celana) · スカート (rok) · くつした (kaus kaki) · コート (mantel) · ポケット (saku)
- Pola: 〜がほしいです · 〜はほしくないです
- Cerita: daftar hadiah ulang tahun.

#### Unit 46 · Membandingkan
- Kata: もっと (lebih) · ずっと (jauh lebih) · おなじ (sama) · いちばん (paling) · つよい (kuat) · よわい (lemah) · ふとい (tebal; gemuk) · ほそい (tipis; ramping)
- Ulang: どちら (yang mana dari dua)
- Pola: AはBより〜です · AとBとどちらが〜ですか · Aのほうが〜です · 〜のなかで〜がいちばん〜です
- Cerita: memilih kota tujuan liburan.

#### Unit 47 · Karena
- Kata: どうして (kenapa) · でも (tapi) · だから (karena itu) · ねむい (mengantuk) · おなかがすきます (lapar) · のどがかわきます (haus) · あぶない (berbahaya) · いや (tidak mau) · あかるい (terang) · くらい (gelap)
- Pola: 〜から (karena) · 〜が、〜 (tetapi)
- Cerita: alasan terlambat.

#### Unit 48 · Sebelum, Sesudah, Ketika
- Kata: しょくじ (makan; santapan) · しごと (pekerjaan) · 〜のとき (ketika ~) · ゆうがた (sore) · はじめて (pertama kali) · たいせつ (penting)
- Pola: 〜のまえに · 〜のあとで · 〜とき (dengan kata benda dan kata sifat)
- Cerita: kenangan waktu kecil.

#### Unit 49 · Memberi dan Menerima
- Kata: あげます (memberi) · もらいます (menerima) · プレゼント (hadiah) · チョコレート (cokelat) · カード (kartu) · ハンカチ (sapu tangan) · ネクタイ (dasi)
- Pola: 〜に〜をあげます · 〜に/〜から〜をもらいます
- Cerita: tukar hadiah.

#### Unit 50 · Rumah Impian
- Kata: だいどころ (dapur) · ベッド (kasur) · れいぞうこ (kulkas) · テーブル (meja makan) · ソファ (sofa) · にわ (halaman) · げんかん (pintu masuk rumah) · アパート (apartemen) · マンション (apartemen besar) · いえ (rumah; bangunan) · おてあらい (kamar kecil)
- Pola: gabungan 〜がほしいです dan perbandingan
- Cerita: mencari tempat tinggal.

### Tahap 8 · Menuju N5

Bentuk biasa, membaca pengumuman, menyimak percakapan, dan simulasi ujian.

#### Unit 51 · Bentuk Kamus
- Kata: ことば (kata) · いみ (arti) · じしょ (kamus) · れんしゅう (latihan) · ならべます (menjajarkan)
- Pola: bentuk kamus kelompok 1, 2, dan 3 · 〜まえに (sebelum melakukan ~)
- Cerita: cara memakai kamus.

#### Unit 52 · Bentuk Nai
- Kata: わすれます (lupa) · なくします (menghilangkan) · おぼえます (mengingat) · いります (perlu)
- Pola: bentuk nai · 〜ないでください
- Cerita: pesan sebelum ujian.

#### Unit 53 · Bentuk Ta
- Kata: さんぽ (jalan-jalan santai) · やすみのひ (hari libur)
- Pola: bentuk ta · 〜たあとで · 〜たり〜たりします
- Cerita: cerita hari libur.

#### Unit 54 · Percakapan Santai
- Kata: うん (iya) · ううん (nggak) · すごい (hebat) · ほんとう (sungguh) · ええ (ya, lembut) · 〜ちゃん (panggilan akrab) · 〜くん (panggilan untuk anak laki-laki)
- Pola: だ, じゃない, だった · kata kerja dan kata sifat bentuk biasa dalam percakapan · pertanyaan santai tanpa か
- Cerita: chat dengan teman.

#### Unit 55 · Membaca Pengumuman
- Kata: おしらせ (pengumuman) · みなさん (semuanya) · あつまります (berkumpul) · もってきます (membawa datang)
- Pola: membaca pengumuman, jadwal, dan pesan singkat
- Cerita: pengumuman karyawisata sekolah.

#### Unit 56 · Simulasi N5
- Pola: format soal N5: kosakata, tata bahasa, membaca, dan menyimak, tanpa bantuan
- Cerita: simulasi ujian lengkap.

## 8. Hitungan butir

Dihitung dari daftar di atas. Butir ulang tidak dihitung.

| Tahap | Unit | Kata dan ungkapan | Pola | Kanji | Total |
|---|---|---|---|---|---|
| 1 Langkah Pertama | 5 | 78 | 11 | 0 | 89 |
| 2 Angka dan Waktu | 7 | 97 | 15 | 39 | 151 |
| 3 Kegiatan Harian | 8 | 107 | 21 | 23 | 151 |
| 4 Menjelaskan Sesuatu | 8 | 108 | 20 | 27 | 155 |
| 5 Sehari di Jepang | 7 | 81 | 22 | 7 | 110 |
| 6 Bentuk Te | 8 | 89 | 17 | 7 | 113 |
| 7 Ingin dan Lebih | 7 | 60 | 17 | 0 | 77 |
| 8 Menuju N5 | 6 | 22 | 12 | 0 | 34 |
| **Jumlah** | **56** | **642** | **135** | **103** | **880** |

- Rata-rata sekitar 16 butir per unit. Sebelumnya 7.
- Tahap 1 naik dari 36 menjadi 89 butir.
- Tahap 7 dan 8 sengaja lebih ringan dalam butir baru, karena fokusnya bentuk kata kerja, membaca, menyimak, dan simulasi. Jumlah sesinya sama, jadi porsi ulangnya lebih besar.
- Kata yang tampak sama tapi berbeda arti dihitung terpisah: きます (datang dan memakai baju), かぜ (angin dan flu), いつか (tanggal 5 dan suatu hari).

## 9. Yang perlu diputuskan

1. Cakupan mockup: rombak Tahap 1 dan buat Tahap 2 bisa dimainkan (saran), atau langsung lebih banyak tahap.
2. Kanji di tab Kana (menjadi tab Huruf) sekarang, atau cukup lewat pelajaran dulu.
