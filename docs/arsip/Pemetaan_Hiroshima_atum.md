> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: isi kota di `content/` dan spesifikasi `tools/content-generator/kota2h/`.

# Pemetaan Hiroshima baru atum

Rancangan Hiroshima yang dirancang ulang dari nol seperti Fukuoka (langkah R2), bukan merapikan `mnn1/t2.py` sampai `t8.py`. Acuan: `docs/Pedoman_Kurikulum_atum.md` (G1 sampai G23, daftar periksa bagian 11), `docs/arsip/Restrukturisasi_Kurikulum_atum.md` 2.0 sampai 2.5 dan 3.1. Status: **rancangan disetujui pemilik; tahap 2 (spesifikasi `kota2h/`) selesai, hasilnya di bagian 11.** Obrolan, cerita, surat, dan suara Hiroshima baru menyusul di tahap 3. Angka kata per unit adalah rencana (selisih kira-kira 2); daftar pastinya ditulis di spesifikasi tahap 2.

Dirancang mundur (G2): can-do kota, tes tiket, can-do per unit, baru butir.

## 1. Can-do kota (G1, A1 penuh)

| No | Indonesia | Inggris |
| --- | --- | --- |
| K1 | Menceritakan kegiatan sehari-hari dan jamnya | Talk about your daily routine and when you do things |
| K2 | Mengajak teman, lalu menerima atau menolak ajakan dengan halus | Invite friends, and accept or turn down invitations politely |
| K3 | Bilang suka, bisa, dan ingin, beserta alasannya | Say what you like, can do, and want, and why |
| K4 | Minta tolong, minta izin, dan memahami larangan | Ask for help, ask permission, and understand what's not allowed |
| K5 | Membaca kanji paling umum di papan, jadwal, dan menu | Read the most common kanji on signs, schedules, and menus |
| K6 | Ngobrol santai dengan teman tentang pengalaman dan pendapat | Chat casually with friends about experiences and opinions |

K1 sampai K5 dari tabel G1. **K6 usulan tambahan** (G4 membolehkan 4 sampai 6): Okayama mulai dari 〜んです, bentuk bisa, dan ながら, jadi menganggap bentuk biasa, pernah (たことがあります), と思います, とき, たら, dan ても sudah dikuasai. Tanpa K6 butir itu tidak punya can-do di Hiroshima.

Bahasa santai, pendapat, dan pengandaian tetap di Hiroshima (bukan dipindah ke Okayama) supaya Okayama dan Kobe tidak perlu dirombak.

## 2. Tes tiket Hiroshima ke Okayama

"Akhir pekan bersama teman di Hiroshima". 18 soal tanpa bantuan, minimal 60% soal situasi atau balasan, lulus 80%, satu soal per can-do paling sedikit dua.

| Bagian | Tugas | Can-do |
| --- | --- | --- |
| 1 | Teman bertanya jadwalmu: jam bangun, hari kerja, hari libur. Kamu menjawab. | K1 |
| 2 | Teman mengajak ke Miyajima hari Sabtu. Kamu tidak bisa Sabtu: menolak halus dan mengusulkan Minggu. | K2 |
| 3 | Menentukan jam dan tempat bertemu (〜時に駅で会いましょう). | K2 |
| 4 | Di kedai okonomiyaki: bilang berapa orang, memesan dua, bilang suka atau tidak suka pedas. | K3, K1 |
| 5 | Di kuil: minta izin memotret, memahami larangan masuk, minta orang memotretkan. | K4 |
| 6 | Membaca papan: 入口, 出口, 休み, 月 sampai 日, 円, 大人, 子ども, 男, 女, 駅. | K5 |
| 7 | Cerita santai ke teman: pernah ke mana, kesannya, dan ingin ke mana lagi. | K6, K3 |

## 3. Bentuk kota

- **18 unit dalam 9 tahap**, id tahap lama dipakai lagi (2, 3, 4, 5, 6, 7, 8, 20, 21). Alasannya: lencana, set kostum per tahap, surat Tegami `surat-h3` sampai `surat-h9`, dan pos tes penempatan tetap terikat ke tahap yang sama. Fukuoka 16 unit karena butirnya lebih sedikit; Hiroshima membawa 78 pola yang dipakai kota sesudahnya, dan dengan batas G10 (1 pola per sesi) satu unit muat paling banyak 6 sampai 7 pola.
- **Paw 2 sesi** seperti Fukuoka: 18 x 4 x 2 = **144 sesi** (sekarang 216).
- Paw 1 sampai 3 satu topik dan satu can-do; paw 4 praktik satu situasi (G5, G6). Paling banyak 3 butir baru dan 1 pola per sesi; sesi berpola paling banyak 2 kata (G10).
- `city('hiroshima', ..., strict=True, sessions=144)`: pemeriksa `pedoman.py` harus 0 pelanggaran.
- Kanji: paling banyak 8 per unit, dari kata yang sudah dikenal (G32, G33). Semua 103 kanji lama tetap diajarkan, dimulai dari unit pertama (sekarang mulai unit ketiga).
- Kontras (G9) dilatih campur setelah kedua anggotanya dikenal: に/で (h-u5, sesudah h-u2 dan h-u4), は/が (h-u7), sopan/santai (h-u17).
- Ulangan unit minimal 30% soal tugas, dan mulai h-u3 memuat 20 sampai 30% soal dari dua unit sebelumnya (G22).

## 4. Tahap dan unit

Kolom pola memakai id pola lama (aturan 8: id tidak berubah). "s1" dan "s2" = sesi 1 dan 2 paw itu. Kanji lengkap di bagian 5.

### Tahap 2: Hari-hariku (My Days), K1, K5

| Unit | Can-do unit | Paw (id / en) | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u1 Jam Berapa?** (What Time Is It?) | Menanyakan jam dan jam buka tempat | 1 Menanyakan jam / Ask the time<br>2 Bilang pagi atau sore / Say a.m. or p.m.<br>3 Menanyakan jam buka / Ask opening hours<br>4 Praktik: di loket informasi / Practice: at the information desk | ima-nanji, kara-made | 今, 何時, 〜時, 半, 午前, 午後, 〜分, ぎんこう, としょかん | 12 | 8 |
| **h-u2 Rutinitasku** (My Routine) | Menceritakan kegiatan harian dan jamnya | 1 Bilang jam bangun dan tidur / Say when you get up and go to bed<br>2 Bercerita kerja dan belajar / Talk about work and study<br>3 Bilang yang tidak kamu lakukan / Say what you don't do<br>4 Praktik: jadwal teman sekamar / Practice: a roommate's schedule | masu, ji-ni, masen | おきます, ねます, ごろ (baru), はたらきます, べんきょうします, 毎日, 毎朝, アルバイト, 休みます, おわります, たいへん | 13 | 8 |

### Tahap 3: Minggu Ini (This Week), K1

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u3 Hari Apa?** (What Day Is It?) | Menyebut hari dan menanyakan hari libur | 1 Menyebut hari / Name the days of the week<br>2 Bilang hari ini, besok, kemarin / Say today, tomorrow, yesterday<br>3 Bertanya hari libur / Ask about days off<br>4 Praktik: toko tutup hari apa? / Practice: which day is the shop closed? | youbi, deshita | 日曜日 sampai 土曜日 (7), きのう, きょう, あした, やすみ, しごと, 毎週 | 14 | 7 |
| **h-u4 Akhir Pekanku** (My Weekend) | Menceritakan apa yang kamu lakukan kemarin dan akhir pekan | 1 Bilang makan dan minum apa / Say what you eat and drink<br>2 Bercerita yang kemarin kamu lakukan / Tell what you did yesterday<br>3 Bilang tidak ke mana-mana / Say you stayed in<br>4 Praktik: obrolan Senin pagi / Practice: Monday morning chat | wo-tabemasu, mashita, masendeshita, de-basho | 食べます, 飲みます, 見ます, えいが, します, しゅうまつ, 何も, うち, こうえん, ひるごはん | 13 | 5 |

### Tahap 4: Ayo Pergi (Let's Go), K1, K2

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u5 Pergi ke Mana?** (Where Are You Going?) | Bilang pergi ke mana, naik apa, dengan siapa, dan kapan | 1 Bilang pergi dan pulang / Say where you're going<br>2 Bilang naik apa / Say how you get there<br>3 Bilang dengan siapa dan kapan / Say who with and when<br>4 Praktik: rencana ke Miyajima / Practice: a trip to Miyajima | e-ikimasu, de-ikimasu, to-ikimasu | 行きます, 帰ります, 来ます, 学校, スーパー, あるいて, ひこうき, 一人で, いつ, らいしゅう, ふね (baru) | 14 | 6 |
| **h-u6 Mau Ikut?** (Want to Come?) | Mengajak teman, menjawab ajakan, menentukan waktu dan tempat | 1 Mengajak teman / Invite a friend<br>2 Menolak dengan halus / Turn down an invitation politely<br>3 Menentukan waktu dan tempat / Set a time and place<br>4 Praktik: nonton kembang api / Practice: fireworks plans | masenka, ne, ga-shikashi, ga-arimasu, mashou, mashouka, yo | いっしょに, いいですね, ええ, ちょっと, ざんねん (baru), 時間, あります, 会います, おまつり, 花火 | 12 | 4 |

### Tahap 5: Yang Kusuka (Things I Like), K3

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u7 Hobiku** (My Hobbies) | Bilang suka atau tidak, suka yang seperti apa, dan alasannya | 1 Bilang suka dan tidak suka / Say what you like and don't<br>2 Menjelaskan suka yang seperti apa / Say what kind you like<br>3 Memberi alasan / Give a reason<br>4 Praktik: masuk klub / Practice: joining a club | ga-suki, donna, totemo-amari, kara-alasan, ga-jouzu | 好き, きらい, おんがく, りょうり, どんな, とても, あまり, どうして, 上手, 下手, しゅみ | 13 | 6 |
| **h-u8 Kota Ini Bagaimana?** (How's This Town?) | Menceritakan kesan tentang kota, tempat, dan makanan | 1 Menggambarkan benda / Describe things<br>2 Menggambarkan tempat / Describe places<br>3 Bilang tidak begitu ... / Say it's not so ...<br>4 Praktik: ditanya kesan Hiroshima / Practice: "how do you like Hiroshima?" | i-desu, na-desu, na-adj-noun, kunai, i-adj-noun, dou-desuka | 大きい, 小さい, 新しい, 古い, 広い, しずか, にぎやか, きれい, 有名, 町, おもしろい, いそがしい, しんせつ, どう | 14 | 8 |

### Tahap 6: Di Sekitarku (Around Me), K4, K1

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u9 Ada di Mana?** (Where Is It?) | Bilang ada atau tidak ada, dan letak barang dan tempat | 1 Bilang ada apa di kamar / Say what's in the room<br>2 Menyebut letak / Say where things are<br>3 Menunjukkan kanan dan kiri / Point out left and right<br>4 Praktik: mencari kunci / Practice: looking for your keys | ni-ga-arimasu, ichi, wa-ni-arimasu, ya | へや, つくえ, いす, ベッド, います, 上, 下, 中, 前, となり, 右, 左, 後ろ, れいぞうこ | 15 | 7 |
| **h-u10 Berapa Banyak?** (How Many?) | Memesan sejumlah barang, bilang berapa orang, dan berapa lama | 1 Memesan beberapa buah / Order a few of something<br>2 Bilang berapa orang / Say how many people<br>3 Bilang berapa lama / Say how long it takes<br>4 Praktik: di kedai okonomiyaki / Practice: at an okonomiyaki shop | kazoeru, ninzu, kikan, dake | 一つ, 二つ, 三つ, いくつ, 一人, 二人, 何人, 大人, 子ども, かかります, どのくらい, 買います, おこのみやき (baru) | 14 | 8 |

### Tahap 7: Liburan (Holidays), K3, K1

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u11 Liburan Kemarin** (My Last Holiday) | Menceritakan liburan yang sudah lewat dan membandingkan dua pilihan | 1 Bercerita cuaca / Talk about the weather<br>2 Bercerita yang menyenangkan / Say what was fun<br>3 Membandingkan dua hal / Compare two things<br>4 Praktik: memilih tujuan liburan / Practice: picking a destination | katta, kute-de, toki (Nのとき), yori, dochira, ichiban | さむい, あつい, 天気, 雨, たのしい, パーティー, なつ, ふゆ, とき, はやい, どちら, いちばん | 13 | 7 |
| **h-u12 Aku Ingin ...** (I Want To ...) | Bilang ingin apa dan ingin ke mana, lalu membuat rencana liburan | 1 Bilang ingin punya / Say what you want to have<br>2 Bilang ingin melakukan / Say what you want to do<br>3 Pergi untuk sesuatu / Go somewhere to do something<br>4 Praktik: rencana liburan musim panas / Practice: summer plans | hoshii, tai, ni-ikimasu, nanika, mou-mashita | ほしい, プレゼント, たんじょうび, およぎます, うみ, 山, のぼります, 東京, 買いもの, さんぽ, 何か, どこか, もう, まだ, なつやすみ | 15 | 7 |

### Tahap 8: Minta Tolong (Asking for Help), K4

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u13 Tolong, Ya** (Could You Please) | Minta tolong dengan sopan di toko, hotel, dan jalan | 1 Minta tolong / Ask someone to do something<br>2 Minta dibantu dalam bahasa lain / Ask for another language<br>3 Bercerita yang sedang terjadi / Say what's happening now<br>4 Praktik: di meja depan hotel / Practice: at the hotel front desk | te-kudasai, de-shudan, te-imasu | まちます, 見せます, もちます, あけます, しめます, 話します, 言います, 書きます, 読みます, ふります, てつだいます, にもつ | 16 | 5 |
| **h-u14 Boleh?** (May I?) | Minta izin dan memahami larangan di museum, kuil, dan onsen | 1 Minta izin / Ask for permission<br>2 Memahami larangan / Understand what's not allowed<br>3 Bertanya caranya / Ask how to do it<br>4 Praktik: di kuil Miyajima / Practice: at the Miyajima shrine | te-mo-ii, te-wa-ikemasen, douyatte, te-kara | とります, すわります, 入ります, つかいます, かります, だめ, きっぷ, お金, 入れます, 手, あらいます, 電話します | 15 | 5 |

### Tahap 20: Aturan dan Kemampuan (Rules and Skills), K4, K3

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u15 Di Apotek** (At the Pharmacy) | Menjelaskan sakit ringan dan memahami petunjuk obat: jangan, harus, tidak perlu | 1 Bilang bagian yang sakit / Say what hurts<br>2 Mengikuti "jangan ..." / Follow "please don't"<br>3 Bilang harus dan tidak perlu / Say what you must and needn't do<br>4 Praktik: di apotek / Practice: at the pharmacy | naide-kudasai, kai, nakereba, nakutemo, madeni | のど, いたい, ねつ, かぜ, くすり, おふろ, わすれます, 〜回, 出します, はらいます, かえします | 14 | 4 |
| **h-u16 Aku Bisa** (I Can) | Bilang apa yang bisa kamu lakukan dan hobimu, lalu mengikuti petunjuk mesin dan jalan | 1 Bilang bisa / Say what you can do<br>2 Bercerita hobi dan urutan / Talk about hobbies and routines<br>3 Mengikuti petunjuk / Follow instructions<br>4 Praktik: mesin tiket trem / Practice: the tram ticket machine | koto-ga-dekimasu, shumi-koto, mae-ni, to-jouken | できます, うた, うたいます, ならいます, おしえます, ボタン, おします, 出ます, 道, しんごう, わたります, がんばります | 15 | 1 |

### Tahap 21: Teman di Hiroshima (Friends in Hiroshima), K6, K2

| Unit | Can-do unit | Paw | Pola baru | Kata kunci | Kata | Kanji |
| --- | --- | --- | --- | --- | --- | --- |
| **h-u17 Ngobrol Santai** (Casual Chat) | Ngobrol santai dengan teman tentang pengalaman dan perubahan | 1 Bercerita pengalaman / Say what you've done before<br>2 Bicara santai / Talk casually<br>3 Bercerita perubahan / Talk about changes<br>4 Praktik: ngobrol di yatai / Practice: chatting at a food stall | ta-koto-ga-arimasu, futsuu, ni-narimasu, te-imasu-keadaan, meishi-shuushoku | きもの, 着ます, かぶき, ふじさん, まんが, なります, すみます, しります, おとうと, いもうと, すごい, かわいい, いえ | 14 | 5 |
| **h-u18 Menurutku** (I Think) | Menyampaikan pendapat dan kabar, membuat janji dengan syarat, dan berterima kasih atas bantuan | 1 Menyampaikan pendapat / Give your opinion<br>2 Menyampaikan kabar / Pass on news<br>3 Membuat janji dengan syarat / Make plans with "if"<br>4 Praktik: pamit sebelum ke Okayama / Practice: saying goodbye before Okayama | to-omoimasu, deshou, to-iimasu, tara, temo, te-kuremasu | 思います, ほんとう, ニュース, つかれます, つきます, くうこう, れんらくします, もし, くれます, もらいます, おかし, 自分で, よろこびます, さびしい | 15 | 2 |

Jumlah rencana: sekitar **250 kata di pelajaran** (rata-rata 14 per unit; Fukuoka 8 sampai 15), 78 pola, 103 kanji. Kapasitas satu unit dengan batas G10 kira-kira 20 dikurangi jumlah pola di paw 1 sampai 3, jadi semua unit masih di bawah batas. Kata kunci di atas belum semuanya; kata lama lain yang dipakai Okayama dan Kobe (bagian 6) diletakkan di paw yang situasinya paling cocok saat spesifikasi ditulis.

## 5. Kanji per unit (K5)

Setiap kanji dikenalkan lewat kata yang sudah dikenal di unit itu atau di Fukuoka (G33). Kanji papan dan menu (円, 入口, 出口, 駅, 休, 大人, 子ども, 男, 女, hari) masuk sebelum tahap 8.

| Unit | Kanji | Unit | Kanji |
| --- | --- | --- | --- |
| h-u1 | 時 分 半 今 何 午 前 後 | h-u10 | 一 二 三 四 五 六 七 円 |
| h-u2 | 毎 朝 日 休 学 生 先 人 | h-u11 | 八 九 十 天 気 雨 週 |
| h-u3 | 月 火 水 木 金 土 曜 | h-u12 | 買 山 安 高 億 東 京 |
| h-u4 | 食 飲 見 本 私 | h-u13 | 話 言 書 読 聞 |
| h-u5 | 行 来 帰 校 車 駅 | h-u14 | 入 出 口 店 電 |
| h-u6 | 会 友 間 花 | h-u15 | 目 元 度 回 |
| h-u7 | 好 上 手 下 少 語 | h-u16 | 道 |
| h-u8 | 大 小 新 古 町 有 名 広 | h-u17 | 母 父 着 白 長 |
| h-u9 | 中 右 左 子 犬 男 女 | h-u18 | 思 自 |

## 6. Butir lama: dipakai, dibuang, dipindah

Hasil analisis isi sekarang (Hiroshima mengenalkan 321 kata, 97 pola, 103 kanji):

- **Dipakai kota sesudahnya: 214 kata dan 32 pola.** Semuanya tetap diajarkan di Hiroshima baru dengan id yang sama.
- **Bentuk yang dipakai tanpa id pola** di kalimat Okayama dan Kobe: ます, ました, bentuk te, kamus, ta, nai, ないで, たい, ましょう, ませんか, たら, ても, とき, でしょう, くて, かった. Semuanya punya pola di bagian 4. Bentuk たり tidak dipakai kota sesudahnya.
- **Pola yang tidak dikenalkan lagi (19)**, tidak dipakai Okayama dan Kobe dan tidak dibutuhkan can-do: dokomo, nanimo-masen (何も tetap sebagai kata), wo-shimasu (cukup を dari wo-tabemasu), go-de-nan, ni-agemasu, ni-moraimasu (もらいます tetap sebagai kata), ga-wakarimasu (わかります sudah dari Fukuoka), kunakatta, ja-arimasen-deshita, te-renzoku (urutan cukup てから), n-wa-n-ga, de-arimasu, wo-idou, tari-tari, kuremasu (くれます tetap sebagai kata), te-agemasu, te-moraimasu, moshi (もし tetap sebagai kata), ikura-temo.
- **Kata yang keluar dari pelajaran: sekitar 70** dari 107 kata yang tidak dipakai kota sesudahnya (contoh: あびます, けっこんします, かちます, まけます, いけん, あきらめます, たからくじ, あたります, おかねもち, スプーン, めんたいこ). Sekitar 35 kata lain tetap karena dibutuhkan can-do (半, 午前, 火曜日, 右, 左, 後ろ, 一つ, 二人, 何人, しゅみ, 東京, だめ, うみ, どこか, プレゼント, たんじょうび, dan lainnya).
- **Tab Kata (G39):** 53 dari kata itu ada di `words-baseline.json`. Yang keluar dari pelajaran ditulis `collect()` di unit yang topiknya paling dekat (paling banyak 4 per unit, kapasitas 72), jadi tidak ada kata yang hilang dari tab Kata.
- **Butir baru** sekitar 10, id baru yang dicek belum ada di `items.json`: ごろ, ざんねん (ざんねんですが), ふね, おこのみやき, nama tempat みやじま, dan beberapa ungkapan praktik.
- **Kanji:** 103 kanji lama tetap, hanya urutannya berubah (bagian 5).

## 7. Dampak ke Okayama dan Kobe

- **Spesifikasi Okayama (`kota2/`) dan Kobe (`kota4/`) hampir tidak berubah.** Semua kata, pola, dan kanji yang mereka pakai dikenalkan sebelumnya, dengan id yang sama. Butir unit Okayama dan Kobe sama dengan sebelumnya, kecuali ふね, おこのみやき, dan ざんねん yang sekarang sudah diajarkan Hiroshima. Perubahan kecil di tahap 2: gloss つぎ di `kota2/k1.py` (dulu dari Hiroshima lama), arti untuk tiga baris cerita Okayama yang dulu memakai kalimat Hiroshima lama (`tegami/cerita_okayama.py`, `kota2/stories2.py`).
- Yang perlu dicek ulang di tahap 3 (bukan tahap 2): surat Tegami `surat-h3` sampai `surat-h9` (pemicunya tahap 4 sampai 21, id tahap tetap tetapi isinya bisa memakai butir yang sekarang diajarkan lebih lambat), obrolan kucing `mnn1/chats.py`, cerita `mnn1/stories.py`, papan kota Hiroshima di `mnn1/signs.py`, dan paket fokus `mnn1/focus.py`. Semua masih terikat ke id unit lama dan ditulis ulang di tahap 3.
- Tes penempatan: pos tahap 2 sampai 21 dihitung ulang dari unit baru (otomatis lewat `checkpoint()`).
- Pengguna yang hafalan SRS-nya memuat 19 pola atau sekitar 20 kata yang tidak lagi ada di `items.json`: aplikasi harus mengabaikan id yang tidak dikenal (dicek di langkah migrasi aplikasi).

## 8. Id dan migrasi progres

- **Id unit baru `h-u1` sampai `h-u18`**, pelajaran `h-u1-l1` dan seterusnya. Id lama (`u3`, `u3b`, `u4`, `u4b`, `u5`, `u6`, `u6b`, `u7`, `u8`, `u8b`, `u9` sampai `u16`) tidak dipakai lagi. Id tahap tetap (2, 3, 4, 5, 6, 7, 8, 20, 21), judul dan ringkasannya baru; nama lencana boleh tetap.
- **`CURRICULUM_VERSION` 11** dan `CONTENT_VERSION` 11. Tabel `content/migrations/hiroshima-v11.json` dengan bentuk yang sama seperti `fukuoka-v10.json`: `old`, `oldLessons`, `newLessons`, `new`, `collect`, `stages`.
- **`remapHiroshima`** di `store.ts`, sesudah `remapFukuoka`, aturan sama dengan Restrukturisasi 3.1:
  1. Pengguna yang punya progres di Okayama atau Kobe, atau lulus tes tiket dari Hiroshima ke Okayama: semua unit, pelajaran, dan ujian tahap `h-u*` ditandai selesai. Tiket masuk Hiroshima hanya menguji Fukuoka.
  2. Pengguna di tengah Hiroshima: pelajaran baru selesai kalau semua butir yang dikenalkannya sudah diajarkan di pelajaran lama yang ia selesaikan; pelajaran tanpa butir baru ikut selesai kalau pelajaran sebelumnya di unit itu selesai; unit selesai kalau semua pelajarannya selesai; ujian tahap selesai kalau ujian lama tahap itu lulus dan kedua unitnya selesai. Ditandai `fromLegacy`.
  3. SRS, XP, streak, koban, kostum, lencana, surat, dan riwayat tidak disentuh.
  4. Akun Supabase ikut lewat tarik lalu kirim seperti versi 10; tidak perlu migrasi skema.
- Kanji mulai dari `h-u1`, sesudah kana di Fukuoka. Preset demo dan tes alur memakai id unit baru.

## 9. Rencana tahap berikutnya

- **Tahap 2** (setelah disetujui): folder spesifikasi baru `tools/content-generator/kota2h/` (`h1.py` sampai `h9.py`, satu berkas per tahap), `mnn1/t2.py` sampai `t8.py` dicabut dari `build.py` (riwayat di git), `base.py` diarahkan ke nama baru, `build.py`, `audit.py` dan `pedoman.py` strict 0, `check:content`, tabel migrasi. Tanpa `src/`, tanpa naskah obrolan dan cerita, tanpa suara.
- **Risiko yang dicek di awal tahap 2:** mode strict belum pernah dipakai bersama kanji (Fukuoka tanpa kanji), dan obrolan, cerita, serta surat Hiroshima lama yang terikat ke id unit lama harus dinonaktifkan sementara supaya build lolos sampai tahap 3.
- **Tahap 3** (butuh persetujuan): obrolan kucing dan cerita per tahap, papan kota, surat Tegami.

## 10. Keputusan untuk pemilik

1. K6 (ngobrol santai, pengalaman, pendapat) sebagai can-do keenam Hiroshima, atau bentuk biasa dan pendapat dipindah ke awal Okayama (Okayama harus dirombak juga).
2. 18 unit dalam 9 tahap (usulan, id tahap tetap), atau 16 unit dalam 8 tahap (lebih rapat: sekitar 5 pola per unit dan satu tahap lama dihapus beserta lencana dan suratnya).
3. Judul tahap, unit, dan paw di bagian 4.
4. Pola dan kata yang dibuang di bagian 6.

## 11. Hasil tahap 2

Spesifikasi `tools/content-generator/kota2h/h1.py` sampai `h9.py`. Build penuh lolos, `check:content` valid, `typecheck`, `lint`, dan `build` lolos. Pemeriksa Pedoman strict 0 pelanggaran untuk Fukuoka dan Hiroshima. Pemeriksa jembatan (`jembatan.py`) 0 pelanggaran.

**Angka build (audit.py):**

| Kota | Kata di pelajaran | Kata koleksi | Pola | Kanji |
| --- | --- | --- | --- | --- |
| Fukuoka | 179 (kosakata) | tab Kata 82 | | 0 |
| Hiroshima | 257 | 41 | 76 | 98 |
| Okayama | 120 | | | 36 |
| Kobe | 251 | | | 114 |

Hiroshima per unit (kata, pola, kanji tab Huruf): h-u1 9/2/3, h-u2 13/3/5, h-u3 13/2/7, h-u4 12/4/8, h-u5 13/5/8, h-u6 12/5/8, h-u7 12/5/8, h-u8 14/6/8, h-u9 14/4/8, h-u10 14/4/8, h-u11 13/6/8, h-u12 14/5/6, h-u13 16/3/6, h-u14 15/3/0, h-u15 16/5/2, h-u16 16/3/1, h-u17 17/5/2, h-u18 14/6/2.

**Perubahan terhadap rancangan yang disetujui:**

1. **Pola de-shudan, kai, dan madeni tetap diajarkan** (tidak ada di daftar pola bagian 4 maupun daftar 19 pola yang dibuang). Okayama dan Kobe memakainya: にほんごで話します (de-shudan), 三回 (kai, Kobe), 八時までに (madeni, Kobe). de-shudan di h-u13 paw 2 (minta dibantu dalam bahasa lain), kai dan madeni di h-u15 (一日に三回, 金曜日までにかえしてください). Pola shumi-koto tidak dipakai kota sesudahnya, jadi tidak diajarkan.
2. **Kanji 98, bukan 103.** 目, 白, 億, 東, 京 tidak dipakai Okayama dan Kobe dan tidak punya kata di pelajaran Hiroshima, jadi tidak diajarkan. Papan 東口 dan 東京 dicabut dari `mnn1/signs.py`; 東京 tetap ada di tab Kata sebagai kata koleksi. 回, 聞, dan 長 dipakai Okayama dan Kobe, jadi tetap di Hiroshima lewat kata 何回 (h-u15), 新聞 (h-u13), dan 長い (h-u17). 名前 dan 来週 kembali berbentuk kanji (h-u8, h-u6) karena dipakai Kobe. Ramp kanji unit pertama 3, 5, 7 (dulu 5, 6, 7) supaya awal Hiroshima tidak melonjak dari Fukuoka yang tanpa kanji.
3. **Kata tambahan di pelajaran:** くつ (h-u12, dipakai Okayama), 新聞, 長い, 何回. ドア, おもい, からだ, あたま, はじめて, うるさい, まだまだ, つくる, らいねん, ろめんでんしゃ, べんきょう (kata benda), しょうらい, いなか, きょうだい, dan チケット tidak lagi dipakai lewat gloss di Hiroshima karena menjadi butir di Okayama, Kobe, atau paket fokus; kalimatnya ditulis ulang.
4. **Pola dipindah supaya beban naik bertahap:** 〜よ dan Vましょう dari h-u6 ke h-u5 (paw 4 dan paw 3). h-u6 sekarang 5 pola, bukan 7.
5. **41 kata lama masuk tab Kata lewat `collect()`** di unit yang topiknya dekat (G39), jadi tidak ada kata yang hilang dari tab Kata.
6. Tiga kalimat ditambahkan supaya surat Okayama tetap memakai bentuk yang sudah muncul di pelajaran: はたらいています (h-u13), 会いたいです (h-u12), さむくなると思います (h-u18).

**Pemeriksa jembatan** (`python3 tools/content-generator/jembatan.py`, permintaan pemilik). Ukuran per sesi dan per unit: kata, pola, dan kanji baru, panjang kalimat rata-rata dan maksimal (huruf), proporsi pengenalan, pemahaman, produksi, dan tugas, bentuk kata kerja baru, porsi butir lama dan porsi butir kota sebelumnya (G3). Ukuran beban tidak boleh naik lebih dari 30 persen dari unit sebelumnya ditambah kelonggaran satu langkah belajar (3 kata, 2 pola, 3 kanji, 2 bentuk, 1,5 huruf rata-rata, 3 huruf maksimal, 5 poin produksi); porsi butir lama tidak boleh turun lebih dari 30 persen. Sesi dibandingkan dengan sesi berperan sama (sesi 1, sesi 2, paw 4) di unit sebelumnya.

| Unit | Kata | Pola | Kanji | Pjg rata | Pjg maks | Produksi | Bentuk baru | Butir lama | Kota lalu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| f-u15 | 8 | 1 | 0 | 11,3 | 20 | 27% | 0 | 81% | 0% |
| f-u16 | 6 | 0 | 0 | 12,7 | 25 | 28% | 0 | 89% | 0% |
| h-u1 | 9 | 2 | 3 | 8,8 | 20 | 28% | 0 | 71% | 71% |
| h-u2 | 13 | 3 | 5 | 10,9 | 22 | 28% | 1 | 70% | 51% |
| h-u3 | 13 | 2 | 7 | 10,9 | 20 | 28% | 0 | 63% | 29% |
| h-u4 | 12 | 4 | 8 | 12,0 | 24 | 28% | 2 | 76% | 39% |
| h-u5 | 13 | 5 | 8 | 10,6 | 24 | 28% | 1 | 73% | 31% |
| h-u6 | 12 | 5 | 8 | 11,5 | 20 | 28% | 2 | 78% | 30% |
| h-u9 | 14 | 4 | 8 | 11,2 | 19 | 28% | 0 | 75% | 46% |
| h-u12 | 14 | 5 | 6 | 12,2 | 21 | 28% | 2 | 72% | 28% |
| h-u15 | 16 | 5 | 2 | 12,2 | 21 | 28% | 3 | 76% | 33% |
| h-u18 | 14 | 6 | 2 | 13,9 | 23 | 28% | 1 | 85% | 21% |
| k2-u1 (Okayama lama) | 18 | 5 | 7 | 11,3 | 25 | 47% | 0 | 73% | 73% |
| k2-u2 | 12 | 3 | 2 | 10,4 | 16 | 46% | 4 | 78% | 75% |

Hasil: Fukuoka ke Hiroshima (f-u15 sampai h-u4, per unit dan per sesi) 0 pelanggaran; antar-unit Hiroshima 0 pelanggaran. Proporsi pengenalan, pemahaman, produksi, dan tugas sama di semua unit strict (21%, 34%, 28%, 17%).

**Hiroshima ke Okayama lama (dicatat, belum diperbaiki), 14 catatan:** k2-u1 kanji 2 ke 7 (batas 5,6); porsi produksi 28% ke 47% per unit dan 42% sampai 58% per sesi (batas 38% sampai 48%), karena Okayama belum memakai proporsi G19; k2-u2 empat bentuk kata kerja baru sekaligus (batas 2); k2-u1 paw 3 sesi 1 butir lama 40% (batas 49%). Ini bahan saat Okayama dirancang ulang.
