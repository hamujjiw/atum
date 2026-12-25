> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: isi kota di `content/` dan spesifikasi `tools/content-generator/kota1/`.

# Kurikulum Kota 1 (Fukuoka) atum

Isi Fukuoka sejak langkah R2 (15 November 2026): **16 unit dalam 8 tahap, 4 paw per unit, 2 sesi per paw (128 sesi)**. Rancangan di `docs/arsip/Restrukturisasi_Kurikulum_atum.md` bagian 2.5, aturan di `docs/Pedoman_Kurikulum_atum.md`. Spesifikasinya `tools/content-generator/kota1/g1.py` sampai `g8.py` (satu berkas per tahap) dengan `city('fukuoka', ..., strict=True)`: penyusun sesi strict memilih bentuk soal sesuai kuota G19 dan batas G16, dan build menolak pelanggaran G4, G16, G19, G20, dan G21. Dokumen ini menggantikan `docs/arsip/Pemetaan_Kota1_atum.md` untuk Fukuoka.

## Ringkas

- Id unit `f-u1` sampai `f-u16`; id tahap 1, 18, 30, 17, 31, 19, 32, 33 (urutan tampil). Semua id butir Fukuoka lama dipakai ulang; tabel butir per unit lama (`k1-u*`) dan baru ada di `content/migrations/fukuoka-v10.json` untuk migrasi R4. `contentVersion` 10.
- Huruf tidak menentukan kata (G11, G12): ungkapan utuh boleh tampil sebelum hurufnya dikenalkan, dengan romaji dan suara. Tiap sesi mengenalkan paling banyak 3 huruf dari kata paw itu, pasangan mirip (シ/ツ, ソ/ン, ぬ/め, わ/れ/ね) tidak di sesi yang sama, dan semua kana tamat di `f-u16` (diperiksa generator).
- Setiap paw punya minimal 2 soal bukti (situasi atau balasan) di sesi terakhirnya (G4). Ulangan unit memuat soal tugas dan, mulai Unit 3, soal dari dua unit sebelumnya (G22).
- Unit 16 menggabungkan semua situasi. Karena penyusun strict menuntut butir baru di setiap sesi paw 1 sampai 3, tiap sesi itu membawa satu ungkapan kecil dari situasinya (おひさしぶりです, またこんど, おすすめ, おかいけい, かど, むこう).
- Lencana tahap baru: Pencicip Kedai (30), Penunjuk Jalan (19, menggantikan Jago Katakana karena tahap ini tidak lagi tentang katakana), Penjaga Barang (31), Raja Konbini (32), Penjelajah Fukuoka (33). Nama dan syaratnya ditulis di `src/strings` pada R4.

## Kata yang dipindah ke Fukuoka

Dari kota sesudahnya, id tetap, intro di kota asal dicabut: もういちど, ゆっくり, カード, じてんしゃ (Hiroshima t5), すこし, ラーメン, おみやげ (t3), でんしゃ dan pola と (t2), まっすぐ (t7), ふくろ (Kobe b1), ちがいます (b5).

## Kata koleksi (tab Kata saja, G39)

Kata benda bergambar Fukuoka lama yang tidak lagi dikenalkan di pelajaran: アメリカ (Unit 3), ぎゅうにゅう (Unit 5), にく, さかな, たまご, みそしる (Unit 6), くつ, とけい, めがね, ぼうし (Unit 9). Kota sesudahnya yang memakainya di kalimat mengenalkannya sendiri di sesi pertama pemakaiannya (とけい t3, くつ t5, さかな Okayama k6, にく dan たまご Kobe b8; めがね dan ぼうし sudah dikenalkan di t7).

## Isi per tahap, unit, dan paw

Kolom "kata dan pola baru" dihitung dari soal yang dibangun (butir yang pertama kali muncul di Fukuoka pada paw itu). Kolom soal bukti menghitung soal situasi dan balasan di sesi terakhir paw, dengan satu contoh prompt.

### Tahap 1: Hari Pertama (id 1)

Menyapa, berterima kasih, minta maaf, dan bilang kalau belum paham.


#### Unit 1 Salam (`f-u1`)

Can-do: Menyapa orang, pamit, dan bilang terima kasih.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Menyapa orang | こんにちは, おはようございます, こんばんは, 〜さん | 2, mis. "Jam tujuh pagi. Kamu bertemu Pak Tanaka di depan penginapan. Kamu bilang ..." |
| 2 | Pamit dan selamat malam | さようなら, おやすみなさい, またね | 2, mis. "Kelas selesai. Kamu pamit ke gurumu, Bu Yamada. Kamu bilang ..." |
| 3 | Bilang terima kasih | ありがとうございます, ありがとう, どうも, どういたしまして | 2, mis. "Bu Yamada mengembalikan payungmu yang ketinggalan. Kamu bilang ..." |
| 4 | Praktik: pagi di penginapan | いってきます, いってらっしゃい | 4, mis. "Mbak Rina berangkat kuliah. Dia bilang:" |

#### Unit 2 Kalau Bingung (`f-u2`)

Can-do: Minta maaf, bilang tidak paham, dan minta diulang.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Minta maaf dan permisi | すみません, ごめんなさい, だいじょうぶ | 2, mis. "Di kereta, kamu tidak sengaja menginjak kaki Mbak Rina. Kamu bilang ..." |
| 2 | Bilang tidak paham | わかりません, もういちど, おねがいします, ゆっくり | 2, mis. "Petugas stasiun menjelaskan arah dengan cepat sekali. Kamu bilang ..." |
| 3 | Ya, tidak, dan betul | はい, いいえ, 〜ですか, そうです, ちがいます | 2, mis. "Kamu tersandung di tangga. Bu Yamada bertanya:" |
| 4 | Praktik: minta diulang | わかりました | 5, mis. "Kamu melihat orang jatuh dari sepeda. Kamu bertanya ..." |


### Tahap 2: Kenalan (id 18)

Memperkenalkan diri, menanyakan nama dan asal, lalu bercerita tentang dirimu.


#### Unit 3 Kenalan (`f-u3`)

Can-do: Memperkenalkan diri dan menanyakan nama serta asal orang.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Bilang nama | はじめまして, わたし, N1はN2です, よろしくおねがいします, こちらこそ | 2, mis. "Hari pertama di asrama. Kamu bertemu teman baru dan mulai memperkenalkan diri. Kamu bilang ..." |
| 2 | Menanyakan nama | おなまえ, しつれいですが | 2, mis. "Di pesta, kamu mau tahu nama orang di sebelahmu dengan sopan. Kamu bilang ..." |
| 3 | Bilang asal negara | インドネシア, にほん, 〜じん, かんこく, おくに | 2, mis. "Kamu orang Indonesia. Teman baru bertanya:" |
| 4 | Praktik: kenalan di asrama | こちら | 5, mis. "Bu Yamada bertanya tentang Mas Kim:" |

#### Unit 4 Tentang Diriku (`f-u4`)

Can-do: Bercerita tentang pekerjaan, bahasa, dan hal yang sama.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Bilang pekerjaan dan sekolah | がくせい, せんせい, かいしゃいん, いしゃ, N1はN2じゃないです | 2, mis. "Kamu pelajar. Pak Tanaka bertanya:" |
| 2 | Bilang bahasa yang kamu bisa | えいご, わかります, にほんご, すこし | 2, mis. "Pak Tanaka bertanya:" |
| 3 | Bilang "aku juga" | N1もN2です, だいがくせい | 2, mis. "Kamu juga mahasiswa. Mas Kim bilang:" |
| 4 | Praktik: kenalan di kelas | げんき, おかげさまで | 5, mis. "Bu Yamada bertanya:" |


### Tahap 3: Makan dan Minum (id 30)

Memesan minuman dan makanan, bertanya "ini apa?", dan bilang enak.


#### Unit 5 Minum Apa? (`f-u5`)

Can-do: Memesan minuman dan bertanya "ini apa?".

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Menyebut minuman | みず, おちゃ, コーヒー, ジュース, のみもの | 2, mis. "Di restoran, kamu haus. Kamu memanggil pelayan dan minta air. Kamu bilang ..." |
| 2 | Memesan minuman | Nをください, ケーキ | 2, mis. "Di kafe, kamu mau kopi. Kamu bilang ke pelayan ..." |
| 3 | Bertanya "ini apa?" | これ, それ, これ・それ・あれ, なん, メニュー | 2, mis. "Di meja ada minuman yang kamu tidak kenal. Kamu bertanya ke pelayan ..." |
| 4 | Praktik: di kafe | いらっしゃいませ, どうぞ | 4, mis. "Pelayan membawa kopimu:" |

#### Unit 6 Makan di Kedai (`f-u6`)

Can-do: Memesan makanan, bilang enak, dan berterima kasih atas makanannya.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Menyebut makanan | ごはん, すし, うどん, ラーメン | 2, mis. "Di kedai, kamu mau makan udon. Kamu memanggil pelayan ..." |
| 2 | Sebelum dan sesudah makan | いただきます, ごちそうさまでした, はし | 2, mis. "Ramen panas sudah di depanmu. Sebelum makan, kamu bilang ..." |
| 3 | Bilang enak | おいしい, まあまあ | 2, mis. "Pemilik kedai bertanya. Ramennya memang enak:" |
| 4 | Praktik: di kedai udon | おかわり, おなかいっぱい | 5, mis. "Pemilik kedai menawarkan tambahan. Kamu sudah kenyang:" |


### Tahap 4: Angka dan Belanja (id 17)

Menyebut angka, menanyakan harga, dan memilih barang yang mau dibeli.


#### Unit 7 Angka (`f-u7`)

Can-do: Menyebut angka untuk nomor dan harga.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Angka 1 sampai 5 | いち, に, さん, よん, ご | 2, mis. "Di kedai, paket makan nomor dua kelihatan enak. Kamu bilang ke pelayan ..." |
| 2 | Angka 6 sampai 10 | ろく, なな, はち, きゅう, じゅう | 2, mis. "Kamu mau paket makan nomor tujuh. Kamu bilang ..." |
| 3 | Ratusan dan ribuan | えん, ひゃく, 〜えんです, せん | 2, mis. "Kasir bilang harganya seratus yen. Kamu memberikan uangnya dan bilang ..." |
| 4 | Praktik: nomor loker | なんばん, ロッカー | 4, mis. "Di pemandian air panas, kamu mau tahu nomor lokermu. Kamu bertanya ..." |

#### Unit 8 Belanja (`f-u8`)

Can-do: Menanyakan harga dan memilih barang yang mau dibeli.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Menanyakan harga | いくら, Nはいくらですか, ぜんぶで | 2, mis. "Kamu melihat kue di etalase, tapi tidak ada label harga. Kamu bertanya ke penjual ..." |
| 2 | Bilang mahal dan murah | たかい, やすい, いい | 2, mis. "Harga tas itu sepuluh ribu yen. Menurutmu mahal. Kamu bilang ke temanmu ..." |
| 3 | Memilih yang ini atau itu | この, その, この・その・あの + N, あの, N1ですか、N2ですか | 2, mis. "Kamu menunjuk kue di depanmu. Kamu mau membelinya. Kamu bilang ..." |
| 4 | Praktik: di pasar buah | りんご, みかん | 5, mis. "Penjual bertanya. Kamu mau jeruk:" |


### Tahap 5: Barang dan Orang (id 31)

Menyebut barang bawaanmu, bertanya punya siapa, dan bercerita tentang keluarga dan teman.


#### Unit 9 Barang Bawaanku (`f-u9`)

Can-do: Menyebut barang bawaan dan menanyakan punya siapa.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Menunjuk ini, itu, dan yang di sana | あれ, かさ, かばん, ほん | 2, mis. "Di ujung jalan ada benda besar berwarna merah. Kamu bertanya ke orang di sebelahmu ..." |
| 2 | Menyebut isi tas | さいふ, かぎ, ケータイ | 2, mis. "Petugas hotel menyerahkan kunci kamarmu. Kamu bilang ..." |
| 3 | Bertanya punya siapa | だれ, N1のN2, Nの | 2, mis. "Ada payung tertinggal di meja kafe. Kamu bertanya ke orang-orang di dekat situ ..." |
| 4 | Praktik: payung ketinggalan | わすれもの, じゃ | 5, mis. "Petugas menunjukkan payung biru dan bertanya. Payungmu bukan yang biru:" |

#### Unit 10 Keluarga dan Teman (`f-u10`)

Can-do: Bercerita tentang keluarga, teman, dan hewan peliharaan.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Mengenalkan keluargaku | はは, ちち, かぞく | 2, mis. "Kamu menunjukkan foto keluargamu ke teman sekelas. Kamu bilang ..." |
| 2 | Bercerita tentang temanku | ともだち, あのひと | 2, mis. "Kamu mengenalkan Mas Kim, temanmu, ke Pak Tanaka. Kamu bilang ..." |
| 3 | Bercerita tentang hewan peliharaan | ねこ, いぬ, ペット | 2, mis. "Kamu menunjukkan foto kucingmu di HP ke teman baru. Kamu bilang ..." |
| 4 | Praktik: lihat foto keluarga | なまえ | 4, mis. "Temanmu menunjuk seorang laki-laki di foto dan bertanya. Itu ayahmu:" |


### Tahap 6: Tempat dan Arah (id 19)

Mengenali tempat penting di kota, menanyakan letaknya, dan memahami arah.


#### Unit 11 Tempat di Kota (`f-u11`)

Can-do: Mengenali dan menyebut tempat penting di kota.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Mencari toilet dan hotel | トイレ, ホテル | 2, mis. "Kamu di kafe dan perlu ke toilet. Kamu bilang ke pelayan ..." |
| 2 | Menyebut stasiun, rumah sakit, dan toko | えき, びょういん, みせ | 2, mis. "Kamu melihat gedung besar di ujung jalan dan menduga itu stasiun. Kamu bertanya ke temanmu ..." |
| 3 | Mencari pintu masuk dan keluar | でぐち, いりぐち, エレベーター | 2, mis. "Kamu di dalam toserba dan mau pulang. Kamu bertanya singkat ke petugas ..." |
| 4 | Praktik: membaca papan di stasiun | かいさつ, あんないじょ | 5, mis. "Kamu bingung membaca papan stasiun. Kamu mencari pusat informasi. Kamu bertanya ..." |

#### Unit 12 Di Mana? (`f-u12`)

Can-do: Menanyakan letak tempat dan memahami arah yang ditunjukkan.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Bilang di sini, di situ, dan di sana | ここ, そこ, Nはここです, あそこ | 2, mis. "Temanmu mencari hotel kalian. Hotelnya jauh di ujung jalan. Kamu bilang ..." |
| 2 | Bertanya di mana | どこ, Nはどこですか, ホーム | 2, mis. "Kamu baru turun dari bus dan perlu ke toilet. Kamu bertanya ke petugas ..." |
| 3 | Menunjukkan arah | あちら, まっすぐ | 2, mis. "Kamu bekerja di restoran. Kamu mengantar tamu ke mejanya dan bilang ..." |
| 4 | Praktik: tersesat di stasiun | すぐ | 5, mis. "Petugas menunjukkan arah, tapi kamu tidak menangkapnya. Kamu bilang ..." |


### Tahap 7: Toko dan Konbini (id 32)

Belanja di minimarket dan toko: memilih, menjawab kasir, membayar, dan mencari barang.


#### Unit 13 Di Konbini (`f-u13`)

Can-do: Membeli makanan di minimarket dan menjawab pertanyaan kasir.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Memilih roti dan nasi kepal | コンビニ, パン, おにぎり, サンドイッチ, サラダ | 2, mis. "Kamu lapar dan mencari minimarket. Kamu bertanya ke orang yang lewat ..." |
| 2 | Menjawab soal kantong dan dihangatkan | ふくろ, あたためますか | 2, mis. "Kamu membeli satu botol air. Kasir bertanya:" |
| 3 | Membayar di kasir | カード, レシート | 2, mis. "Uang tunaimu habis. Di kasir, kamu bertanya ..." |
| 4 | Praktik: belanja di konbini | N1とN2 | 5, mis. "Kamu meletakkan roti dan jus di meja kasir. Kamu ingin tahu totalnya ..." |

#### Unit 14 Di Toko (`f-u14`)

Can-do: Mencari dan membeli barang di toko dan toserba.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Mencari barang elektronik | テレビ, カメラ, ゲーム, アニメ | 2, mis. "Kamu masuk ke toko elektronik dan mencari kamera. Kamu bertanya ke petugas ..." |
| 2 | Membeli alat tulis | ノート, ペン, えんぴつ, けしゴム | 2, mis. "Besok hari pertama kelas bahasa Jepang. Di toko, kamu bilang ..." |
| 3 | Bertanya letak barang di toserba | デパート, みせてください | 2, mis. "Kamu mencari toserba di dekat stasiun. Kamu bertanya ke orang yang lewat ..." |
| 4 | Praktik: beli oleh-oleh | おみやげ | 5, mis. "Kotak oleh-oleh di tanganmu tidak ada harganya. Kamu bertanya ..." |


### Tahap 8: Jalan-jalan (id 33)

Naik bus, kereta, dan taksi, lalu menjalani sehari penuh di Fukuoka dengan semua yang sudah kamu pelajari.


#### Unit 15 Naik Kendaraan (`f-u15`)

Can-do: Memilih kendaraan dan minta diantar ke tujuan.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Mencari bus, taksi, dan kereta | バス, タクシー, でんしゃ | 2, mis. "Kamu baru keluar dari stasiun dengan koper besar. Kamu mencari taksi. Kamu bertanya ..." |
| 2 | Minta diantar ke tujuan | Nまでおねがいします, えきまえ | 2, mis. "Kamu naik taksi dan mau ke stasiun. Kamu bilang ke sopir ..." |
| 3 | Bicara soal mobil dan sepeda | くるま, じてんしゃ | 2, mis. "Temanmu menunjuk mobil merah di parkiran dan bertanya. Itu mobil Pak Tanaka:" |
| 4 | Praktik: naik taksi ke hotel | おつり, ここでいいです | 4, mis. "Hotelnya sudah kelihatan di ujung jalan dan kamu mau turun sekarang. Kamu bilang ..." |

#### Unit 16 Sehari di Fukuoka (`f-u16`)

Can-do: Menjalani sehari penuh di kota: bertemu orang, makan, belanja, dan mencari jalan.

| Paw | Can-do (judul paw) | Kata dan pola baru | Soal bukti di sesi terakhir |
| --- | --- | --- | --- |
| 1 | Menyapa dan kenalan lagi | おひさしぶりです, またこんど | 2, mis. "Kamu bertemu teman lama yang sudah berbulan-bulan tidak kamu lihat. Dia bilang:" |
| 2 | Memesan dan membayar | おすすめ, おかいけい | 2, mis. "Kamu masuk ke kedai yang menunya tidak kamu kenal. Kamu bertanya ke pelayan ..." |
| 3 | Bertanya jalan | かど, むこう | 2, mis. "Seorang turis bertanya. Minimarketnya di pojok yang kalian lihat:" |
| 4 | Praktik: hari terakhir di Fukuoka | (ulang, situasi baru) | 5, mis. "Di stasiun, kamu belum tahu peron kereta ke Hiroshima. Kamu bertanya ke petugas ..." |

