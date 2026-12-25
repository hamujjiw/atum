> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: `content/stories.json`.

# Naskah Obrolan dan Cerita Fukuoka (atum)

Ringkasan naskah langkah R3 untuk persetujuan pemilik. Fukuoka 16 unit dalam 8 tahap: obrolan kucing di unit pertama tiap tahap, cerita bergambar di unit kedua. Semua kalimat Jepang diambil dari pelajaran sampai unit itu (jadi rekamannya bisa dibuat di R9) dan hanya memakai butir yang sudah diajarkan. Sumber: `tools/content-generator/kota1/chats1.py` dan `stories1.py`.

Pemeriksaan: `tegami/check_cerita.py` (termasuk tanda baca: koma sesudah はい, いいえ, すみません, ええ, あのう, じゃ, でも, ごめんなさい; tanda baca akhir di setiap kalimat; tanpa spasi, tanda baca Latin, atau tanda baca ganda) 0 masalah, `check_naskah.py` 0 masalah, `npm run check:content` valid (ritme obrolan dan cerita Fukuoka ikut diperiksa).

Butir baru: butir tahap itu (unit pertama dan kedua) yang dipakai di obrolan atau ceritanya.

## Tahap 1: Hari Pertama

Unit: f-u1 Salam, f-u2 Kalau Bingung

Butir baru yang dipakai: 〜ですか (Apakah ~? (pertanyaan)), ありがとうございます (terima kasih (sopan)), どういたしまして (sama-sama), どうも (terima kasih (singkat)), はい (ya), こんばんは (selamat malam), もういちど (sekali lagi), おはようございます (selamat pagi), おねがいします (tolong), おやすみなさい (selamat tidur), すみません (permisi), わかりません (saya tidak paham), わかりました (baik, saya mengerti), ゆっくり (pelan-pelan).

### Obrolan (f-u1, latar rumah)

_Kamu menginap di penginapan kecil di Fukuoka. {nama} pemilik penginapannya._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Masih pagi. {nama} menyapamu di ruang depan. | おはようございます。 (Selamat pagi.) | おはようございます。 (Selamat pagi.) | こんばんは。, おやすみなさい。 |
| Kamu menemukan kunci {nama} di bawah meja. {nama} berterima kasih. | どうもありがとうございます。 (Terima kasih banyak.) | どういたしまして。 (Sama-sama.) [ketik] | いってきます。, おやすみなさい。 |
| Malamnya kamu pulang ke penginapan. | こんばんは。 (Selamat malam.) | こんばんは。 (Selamat malam.) | おはようございます。, いってらっしゃい。 |
| Sudah larut. Kamu mau tidur. | おやすみなさい。 (Selamat tidur.) | おやすみなさい。 (Selamat tidur.) [ketik] | こんにちは。, いってきます。 |

### Cerita (f-u2): Malam di penginapan

1. _Malam hari kucingmu tiba di penginapan kecil milik Mochi._
   - Mochi: こんばんは。 (Selamat malam.)
   - Kucingmu: こんばんは。 (Selamat malam.)
2. _Mochi menjelaskan aturan penginapan cepat sekali. Kucingmu bingung._
   - Kucingmu: すみません、わかりません。 (Maaf, saya tidak paham.)
3. _Kucingmu minta Mochi mengulang._
   - Kucingmu: もういちど、ゆっくりおねがいします。 (Tolong ulangi sekali lagi, pelan-pelan.)
   - Mochi: はい、わかりました。 (Baik, saya mengerti.)
4. _Kali ini Mochi bicara pelan-pelan. Kucingmu paham._
   - Mochi: わかりましたか。 (Apakah Anda sudah mengerti?)
   - Kucingmu: はい、わかりました。 (Baik, saya mengerti.)
   - Kucingmu: どうもありがとうございます。 (Terima kasih banyak.)
5. _Sudah larut. Waktunya tidur._
   - Mochi: おやすみなさい。 (Selamat tidur.)
   - Kucingmu: おやすみなさい。 (Selamat tidur.)

Soal paham:

- Kapan kucingmu tiba di penginapan? **Malam hari** (pengecoh: Pagi hari, Siang hari)
- Kucingmu minta Mochi melakukan apa? **Mengulang pelan-pelan** (pengecoh: Membawakan teh, Menutup pintu)

## Tahap 2: Kenalan

Unit: f-u3 Kenalan, f-u4 Tentang Diriku

Butir baru yang dipakai: N1はN2じゃないです (N1 bukan N2), 〜じん (orang (negara) ~), N1もN2です (N1 juga N2), N1はN2です (N1 adalah N2), がくせい (pelajar), はじめまして (salam kenal), インドネシア (Indonesia), かんこく (Korea), こちらこそ (saya juga (membalas salam)), にほん (Jepang), にほんご (bahasa Jepang), せんせい (guru), すこし (sedikit), わかります (mengerti), わたし (saya), よろしくおねがいします (mohon bantuannya).

### Obrolan (f-u3, latar rumah)

_Kamu baru pindah ke asrama. {nama} penghuni kamar sebelah._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kalian baru pertama kali bertemu. | はじめまして。 (Salam kenal.) | よろしくおねがいします。 (Mohon bantuannya.) | おやすみなさい。, いいえ、ちがいます。 |
| Kamu dari Indonesia. | にほんじんですか。 (Apakah Anda adalah orang Jepang?) | いいえ、インドネシアじんです。 (Bukan, saya adalah orang Indonesia.) [ketik] | はい、そうです。, こちらはたなかさんです。 |
| {nama} kurang jelas mendengar jawabanmu. | すみません、もういちどおねがいします。 (Maaf, tolong ulangi sekali lagi.) | わたしはインドネシアじんです。 (Saya adalah orang Indonesia.) | わたしはかんこくじんです。, ごめんなさい、わかりません。 |
| {nama} bercerita tentang asalnya. | わたしはかんこくじんです。 (Saya adalah orang Korea.) | そうですか。 (Oh, begitu.) | ごめんなさい。, いってきます。 |
| Sudah malam. {nama} masuk ke kamarnya. | おやすみなさい。 (Selamat tidur.) | おやすみなさい。 (Selamat tidur.) [ketik] | おはようございます。, はじめまして。 |

### Cerita (f-u4): Hari pertama di kelas

1. _Hari pertama kelas bahasa. Kucingmu duduk di sebelah Miko._
   - Miko: はじめまして。 (Salam kenal.)
   - Kucingmu: よろしくおねがいします。 (Mohon bantuannya.)
   - Miko: こちらこそ、よろしくおねがいします。 (Saya juga, mohon bantuannya.)
2. _Ternyata mereka sama-sama pelajar._
   - Kucingmu: わたしはがくせいです。 (Saya adalah pelajar.)
   - Miko: わたしもがくせいです。 (Saya juga pelajar.)
3. _Ace masuk ke kelas. Kucingmu mengira Ace juga murid._
   - Kucingmu: がくせいですか。 (Apakah Anda adalah pelajar?)
   - Ace: いいえ、がくせいじゃないです。 (Bukan, saya bukan pelajar.)
   - Ace: わたしはせんせいです。 (Saya adalah guru.)
4. _Ace ingin tahu kemampuan muridnya._
   - Ace: にほんごはわかりますか。 (Apakah Anda mengerti bahasa Jepang?)
   - Kucingmu: はい、すこしわかります。 (Ya, saya sedikit mengerti.)
   - Miko: はい、わたしもです。 (Ya, saya juga.)

Soal paham:

- Siapa guru di kelas itu? **Ace** (pengecoh: Miko, Kucingmu)
- Seberapa bisa kucingmu berbahasa Jepang? **Sedikit** (pengecoh: Lancar sekali, Tidak sama sekali)

## Tahap 3: Makan dan Minum

Unit: f-u5 Minum Apa?, f-u6 Makan di Kedai

Butir baru yang dipakai: これ・それ・あれ (ini, itu, yang di sana itu), Nをください (Saya minta N), どうぞ (silakan), ごちそうさまでした (terima kasih atas makanannya), いらっしゃいませ (selamat datang), いただきます (selamat makan), ジュース (jus), コーヒー (kopi), これ (ini), メニュー (menu), みず (air), なん (apa), おいしい (enak), おかわり (tambah lagi (makanan)), おなかいっぱい (kenyang), それ (itu), うどん (udon (mi tebal)).

### Obrolan (f-u5, latar restoran)

_Kamu duduk di kafe dekat stasiun. {nama} pelayan kafenya._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kamu belum tahu mau minum apa. | いらっしゃいませ。 (Selamat datang.) | すみません、メニュー、おねがいします。 (Permisi, tolong menunya.) | これはおちゃです。, はい、コーヒーです。 |
| Ada gambar minuman yang tidak kamu kenal. | メニュー、どうぞ。 (Silakan, menunya.) | すみません、これはなんですか。 (Permisi, ini apa?) | ありがとう。またね。, はい、どうぞ。 |
| Kamu mau minum jus. | それはジュースです。 (Itu adalah jus.) | ジュースをください。 (Saya minta jus.) [ketik] juga diterima: ジュース、おねがいします。 | これはコーヒーじゃないです。, のみものは？ |
| {nama} salah membawa kopi. Kamu tadi memesan jus. | コーヒー、どうぞ。 (Silakan, kopinya.) | すみません、ジュースをください。 (Permisi, saya minta jus.) | コーヒー、おねがいします。, はい、どうぞ。 |
| Kamu tidak marah. | ごめんなさい。 (Maaf.) | だいじょうぶです。 (Tidak apa-apa.) [ketik] juga diterima: いいえ、だいじょうぶです。 | いらっしゃいませ。, これはなんですか。 |

### Cerita (f-u6): Makan siang di kafe Miko

1. _Siang hari kucingmu mampir ke kafe tempat Miko bekerja._
   - Miko: いらっしゃいませ。 (Selamat datang.)
   - Kucingmu: すみません、メニュー、おねがいします。 (Permisi, tolong menunya.)
2. _Ada gambar makanan yang belum kucingmu kenal._
   - Miko: メニュー、どうぞ。 (Silakan, menunya.)
   - Kucingmu: すみません、それはなんですか。 (Permisi, itu apa?)
   - Miko: これはうどんです。 (Ini adalah udon.)
3. _Kucingmu memesan udon dan minta air._
   - Kucingmu: うどんをください。 (Saya minta udon.)
   - Kucingmu: すみません、みずもください。 (Permisi, saya minta air juga.)
4. _Udonnya datang, masih panas._
   - Kucingmu: いただきます。 (Selamat makan.)
   - Miko: おいしいですか。 (Apakah enak?)
   - Kucingmu: はい、おいしいです。 (Ya, enak.)
5. _Mangkuknya sudah kosong._
   - Miko: おかわりは？ (Mau tambah lagi?)
   - Kucingmu: いいえ、おなかいっぱいです。 (Tidak, saya sudah kenyang.)
   - Kucingmu: ごちそうさまでした。 (Terima kasih atas makanannya.)

Soal paham:

- Kucingmu memesan apa? **Udon** (pengecoh: Ramen, Sushi)
- Kenapa kucingmu tidak menambah lagi? **Sudah kenyang** (pengecoh: Udonnya tidak enak, Uangnya habis)

## Tahap 4: Angka dan Belanja

Unit: f-u7 Angka, f-u8 Belanja

Butir baru yang dipakai: 〜えんです (harganya ~ yen), Nはいくらですか (N berapa harganya?), N1ですか、N2ですか (N1 atau N2?), この・その・あの + N (N ini, N itu), えん (yen), ひゃく (seratus), いい (bagus, baik), いくら (berapa (harga)), この (ini (+ benda)), みかん (jeruk mandarin), なんばん (nomor berapa), りんご (apel), ロッカー (loker), さん (tiga), たかい (mahal), やすい (murah).

### Obrolan (f-u7, latar stasiun)

_Kamu mau menitipkan tas di loker stasiun. {nama} petugas stasiunnya._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kamu ingin tahu biaya lokernya. | こんにちは。 (Selamat siang.) | ロッカーはひゃくえんですか。 (Apakah lokernya seratus yen?) | ロッカーはさんばんです。, はい、いちです。 |
| Kamu membayar sekarang. | はい、ひゃくえんです。 (Ya, seratus yen.) | ひゃくえん、どうぞ。 (Silakan, seratus yen.) [ketik] | いいえ、せんえんです。, これはロッカーですか。 |
| Loker nomor tiga masih kosong. | なんばんですか。 (Nomor berapa?) | さんばん、おねがいします。 (Tolong nomor tiga.) [ketik] | ひゃくえんです。, はい、いちです。 |
| {nama} menunjuk loker yang benar. | それはさんばんです。 (Itu adalah nomor tiga.) | どうもありがとうございます。 (Terima kasih banyak.) | いいえ、ごばんです。, ろくばんをください。 |

### Cerita (f-u8): Pagi di pasar buah

1. _Pagi-pagi kucingmu ke pasar. Ace sedang membantu di kios buah._
   - Ace: いらっしゃいませ。 (Selamat datang.)
   - Kucingmu: すみません、これはいくらですか。 (Permisi, ini berapa harganya?)
2. _Apelnya murah._
   - Ace: りんごはひゃくえんです。 (Apelnya seratus yen.)
   - Kucingmu: やすいです。いいです。 (Murah. Bagus.)
3. _Kucingmu juga melihat jeruk._
   - Kucingmu: みかんはいくらですか。 (Jeruknya berapa harganya?)
   - Ace: ごひゃくえんです。 (Harganya lima ratus yen.)
   - Kucingmu: たかいです。 (Mahal.)
4. _Kucingmu memilih apel saja._
   - Ace: りんごですか、みかんですか。 (Apel atau jeruk?)
   - Kucingmu: このりんごをください。 (Saya minta apel ini.)
5. _Kucingmu membayar._
   - Ace: ひゃくえんです。 (Harganya seratus yen.)
   - Kucingmu: ひゃくえん、どうぞ。 (Silakan, seratus yen.)
   - Ace: ありがとうございます。 (Terima kasih.)

Soal paham:

- Berapa harga apelnya? **100 yen** (pengecoh: 500 yen, 1.000 yen)
- Kenapa kucingmu tidak membeli jeruk? **Jeruknya mahal** (pengecoh: Jeruknya habis, Jeruknya tidak enak)

## Tahap 5: Barang dan Orang

Unit: f-u9 Barang Bawaanku, f-u10 Keluarga dan Teman

Butir baru yang dipakai: N1のN2 (N2 milik N1), Nの (punya N), あれ (yang di sana itu), ちち (ayah (saya)), だれ (siapa), はは (ibu (saya)), いぬ (anjing), じゃ (kalau begitu), かばん (tas), かさ (payung), かぞく (keluarga), ともだち (teman), わすれもの (barang ketinggalan).

### Obrolan (f-u9, latar stasiun)

_Payungmu tertinggal di kereta. Kamu datang ke loket barang ketinggalan. {nama} petugasnya._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kamu mau bilang ada barangmu yang ketinggalan. | こんにちは。 (Selamat siang.) | すみません、わすれものです。 (Permisi, ada barang yang ketinggalan.) | あれはほんです。, このほんはやすいです。 |
| Payung yang ditunjukkan {nama} bukan punyamu. | このかさですか。 (Payung ini?) | わたしのじゃないです。 (Bukan punya saya.) [ketik] | はい、わすれものです。, それはなんですか。 |
| Payungmu yang biru ada di rak sana. | じゃ、あれですか。 (Kalau begitu, yang di sana itu?) | あのかさはわたしのです。 (Payung yang di sana itu punya saya.) [ketik] juga diterima: あれです。 | あれはかばんですか。, わたしのです。 |
| {nama} memberikan payungmu. | はい、どうぞ。 (Ya, silakan.) | わたしのかさです。ありがとうございます。 (Payung saya. Terima kasih.) | これはだれのかさですか。, かさをください。 |

### Cerita (f-u10): Tas yang ketinggalan

1. _Di bangku taman ada tas kecil. Tidak ada siapa-siapa._
   - Kucingmu: これはわすれものですか。 (Apakah ini barang ketinggalan?)
2. _Mochi berlari mendekat._
   - Mochi: それはわたしのかばんです。 (Itu adalah tas saya.)
   - Kucingmu: はい、どうぞ。 (Ya, silakan.)
   - Mochi: どうもありがとうございます。 (Terima kasih banyak.)
3. _Selembar foto jatuh dari tas itu._
   - Mochi: これはわたしのかぞくです。 (Ini keluarga saya.)
   - Kucingmu: これはだれですか。 (Ini siapa?)
   - Mochi: ははです。 (Ibu saya.)
4. _Di foto ada juga ayah Mochi dengan jas putih._
   - Kucingmu: それはだれですか。 (Itu siapa?)
   - Mochi: ちちです。 (Ayah saya.)
   - Mochi: ちちはいしゃです。 (Ayah saya adalah dokter.)
5. _Di pojok foto ada seekor anjing._
   - Kucingmu: それはだれのいぬですか。 (Itu anjing siapa?)
   - Mochi: ともだちのいぬです。 (Anjing teman saya.)

Soal paham:

- Tas itu punya siapa? **Mochi** (pengecoh: Ace, Kucingmu)
- Apa pekerjaan ayah Mochi? **Dokter** (pengecoh: Guru, Karyawan)
- Anjing di foto punya siapa? **Teman Mochi** (pengecoh: Ayah Mochi, Kucingmu)

## Tahap 6: Tempat dan Arah

Unit: f-u11 Tempat di Kota, f-u12 Di Mana?

Butir baru yang dipakai: Nはどこですか (N di mana?), あちら (sebelah sana (sopan)), どこ (di mana), ホーム (peron), かいさつ (gerbang tiket), ここ (di sini), まっすぐ (lurus), トイレ (toilet).

### Obrolan (f-u11, latar stasiun)

_Kamu baru turun dari kereta di stasiun besar. {nama} petugas stasiun yang ramah._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kamu mencari toilet dulu. | こんにちは。 (Selamat siang.) | すみません、トイレは？ (Permisi, toiletnya?) | トイレはあれです。, これはトイレじゃないです。 |
| {nama} menunjuk papan toilet. | トイレはあれです。 (Toiletnya yang di sana itu.) | どうもありがとうございます。 (Terima kasih banyak.) [ketik] | いいえ、びょういんです。, すみません、ホテルは？ |
| Sesudah itu kamu mau keluar lewat gerbang tiket. | どういたしまして。 (Sama-sama.) | すみません、かいさつは？ (Permisi, gerbang tiketnya?) [ketik] | かいさつはあれです。, はい、エレベーターです。 |
| Gerbang tiketnya kelihatan. | かいさつはあれです。 (Gerbang tiketnya yang di sana itu.) | はい、わかりました。 (Baik, saya mengerti.) | あれはえきですか。, いいえ、それはでぐちです。 |

### Cerita (f-u12): Tersesat di stasiun

1. _Stasiun ramai sekali. Kucingmu mencari peron, tapi bingung._
   - Kucingmu: すみません、ここはどこですか。 (Permisi, ini di mana?)
2. _Atum, kepala stasiun, datang membantu._
   - Atum: だいじょうぶですか。 (Apakah Anda tidak apa-apa?)
   - Kucingmu: ホームはどこですか。 (Peronnya di mana?)
3. _Atum menjawab cepat. Kucingmu minta pelan-pelan._
   - Atum: ホームはあちらです。 (Peronnya di sebelah sana.)
   - Kucingmu: すみません、ゆっくりおねがいします。 (Maaf, tolong pelan-pelan.)
4. _Atum menunjuk sambil bicara pelan._
   - Atum: まっすぐ、あちらです。 (Lurus, di sebelah sana.)
   - Kucingmu: はい、わかりました。ありがとうございます。 (Baik, saya mengerti. Terima kasih.)
5. _Di peron, kucingmu bertemu Miko._
   - Miko: こんにちは。 (Selamat siang.)
   - Kucingmu: こんにちは。 (Selamat siang.)

Soal paham:

- Kucingmu mencari apa? **Peron** (pengecoh: Toilet, Pintu keluar)
- Ke mana Atum menunjuk? **Lurus ke sebelah sana** (pengecoh: Ke pojok seberang, Ke pintu masuk)

## Tahap 7: Toko dan Konbini

Unit: f-u13 Di Konbini, f-u14 Di Toko

Butir baru yang dipakai: N1とN2 (N1 dan N2), あたためますか (mau dihangatkan?), ふくろ (kantong), カード (kartu), みせてください (tolong perlihatkan), おみやげ (oleh-oleh), おにぎり (nasi kepal).

### Obrolan (f-u13, latar toko)

_Kamu belanja di konbini. {nama} kasirnya._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kamu mau membeli nasi kepal dan teh. | いらっしゃいませ。 (Selamat datang.) | おにぎりとおちゃをください。 (Saya minta nasi kepal dan teh.) | ふくろは？, あたためますか。 |
| Kamu mau nasi kepalnya hangat. | おにぎり、あたためますか。 (Nasi kepalnya mau dihangatkan?) | はい、おねがいします。 (Ya, mau.) [ketik] | いいえ、さんえんです。, レシートは？ |
| Kamu membawa tas sendiri. | ふくろは？ (Kantongnya?) | ふくろはだいじょうぶです。 (Kantongnya tidak usah.) [ketik] | ふくろはさんえんです。, カード、どうぞ。 |
| Kamu mau membayar pakai kartu. | ぜんぶでよんひゃくえんです。 (Semuanya empat ratus yen.) | カード、いいですか。 (Boleh pakai kartu?) | おにぎりです。, このパンはいくらですか。 |
| Kartu bisa dipakai. | はい、カード、だいじょうぶです。 (Ya, kartu bisa.) | じゃ、カード、おねがいします。 (Kalau begitu, pakai kartu, tolong.) | レシートは？, ふくろ、おねがいします。 |

### Cerita (f-u14): Oleh-oleh untuk Atum

1. _Kucingmu dan Miko ke toserba. Mereka mau membeli oleh-oleh untuk Atum._
   - Kucingmu: おみやげはどこですか。 (Oleh-olehnya di mana?)
   - Mochi: あちらです。 (Di sebelah sana.)
2. _Oleh-oleh pertama yang mereka lihat mahal._
   - Miko: このおみやげはいくらですか。 (Oleh-oleh ini berapa harganya?)
   - Mochi: にせんえんです。 (Harganya dua ribu yen.)
   - Miko: たかいです。 (Mahal.)
3. _Kucingmu menemukan yang lain di rak._
   - Kucingmu: これをみせてください。 (Tolong perlihatkan yang ini.)
   - Mochi: はい、どうぞ。 (Ya, silakan.)
4. _Yang ini murah dan bagus._
   - Kucingmu: このおみやげはやすいです。 (Oleh-oleh ini murah.)
   - Miko: これはいいです。 (Ini bagus.)
5. _Mereka membeli dua._
   - Kucingmu: これとそれをください。 (Saya minta ini dan itu.)
   - Mochi: ぜんぶでせんえんです。 (Semuanya seribu yen.)

Soal paham:

- Oleh-olehnya untuk siapa? **Atum** (pengecoh: Mochi, Ibu Miko)
- Kenapa mereka tidak membeli oleh-oleh yang pertama? **Harganya mahal** (pengecoh: Barangnya rusak, Tokonya tutup)

## Tahap 8: Jalan-jalan

Unit: f-u15 Naik Kendaraan, f-u16 Sehari di Fukuoka

Butir baru yang dipakai: Nまでおねがいします (tolong ke N, sampai N), えきまえ (depan stasiun), ここでいいです (di sini saja), おひさしぶりです (lama tidak bertemu), おかいけい (bon, tagihan), おすすめ (rekomendasi), おつり (uang kembalian).

### Obrolan (f-u15, latar jalan)

_Kamu naik taksi. Hotelmu ada di depan stasiun. {nama} sopir taksinya._

| Situasi | Lawan bicara | Balasan kucingmu | Pengecoh |
|---|---|---|---|
| Kamu menyebut tujuanmu. | どうぞ。 (Silakan.) | えきまえまでおねがいします。 (Tolong ke depan stasiun.) [ketik] juga diterima: ホテルまでおねがいします。 | ホテルはあそこです。, バスはやすいです。 |
| Kamu ingin tahu ongkosnya. | はい、えきまえまでです。 (Ya, sampai depan stasiun.) | えきまえまでいくらですか。 (Sampai depan stasiun berapa?) | いいえ、タクシーです。, じてんしゃです。 |
| Ongkosnya pas dengan uangmu. | にせんえんです。 (Harganya dua ribu yen.) | はい、わかりました。 (Baik, saya mengerti.) | いいえ、タクシーです。, くるまはあそこです。 |
| Hotelnya sudah kelihatan. Kamu mau turun di sini. | ホテルはあそこです。 (Hotelnya di sana.) | ここでいいです。 (Di sini saja.) [ketik] | ホテルはどこですか。, くるまですか、じてんしゃですか。 |
| Kamu membayar, lalu {nama} memberi kembalian. | おつり、どうぞ。 (Silakan, kembaliannya.) | おつり、ありがとうございます。 (Terima kasih untuk kembaliannya.) | えきまでおねがいします。, バスはどこですか。 |

### Cerita (f-u16): Hari terakhir di Fukuoka

1. _Hari terakhir di Fukuoka. Kucingmu mampir ke yatai Ace._
   - Ace: おひさしぶりです。げんきですか。 (Lama tidak bertemu. Apa kabar?)
   - Kucingmu: はい、げんきです。 (Ya, saya baik.)
2. _Kucingmu bingung memilih menu._
   - Kucingmu: おすすめはなんですか。 (Apa rekomendasinya?)
   - Ace: おすすめはラーメンです。 (Rekomendasinya ramen.)
   - Kucingmu: じゃ、おすすめをください。 (Kalau begitu, saya minta yang direkomendasikan.)
3. _Ramennya enak sekali._
   - Kucingmu: このラーメンはおいしいです。 (Ramen ini enak.)
   - Kucingmu: ごちそうさまでした。おかいけい、おねがいします。 (Terima kasih atas makanannya. Tolong bonnya.)
4. _Ace menyebut tagihannya._
   - Ace: おかいけいはにせんえんです。 (Tagihannya dua ribu yen.)
   - Kucingmu: カード、いいですか。 (Boleh pakai kartu?)
   - Ace: はい、カード、だいじょうぶです。 (Ya, kartu bisa.)
5. _Saatnya naik kereta ke kota berikutnya. Atum mengantar di peron._
   - Kucingmu: いってきます。 (Saya berangkat dulu.)
   - Atum: いってらっしゃい。 (Hati-hati di jalan.)

Soal paham:

- Apa rekomendasi Ace? **Ramen** (pengecoh: Udon, Sushi)
- Berapa tagihannya? **2.000 yen** (pengecoh: 200 yen, 5.000 yen)
- Kucingmu membayar pakai apa? **Kartu** (pengecoh: Uang tunai, Tidak membayar)
