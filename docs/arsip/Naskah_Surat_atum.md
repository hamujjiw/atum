> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: `content/letters.json`.

# Naskah Surat Tegami

Naskah final 15 surat untuk `docs/arsip/PRD_Tegami_atum.md`, ditulis dan diperiksa 12 November 2026, ditambah 8 surat Kobe yang menunggu persetujuan (bagian Kobe di akhir dokumen). **Sumber datanya `tools/content-generator/tegami/naskah.py`**; dokumen ini hanya tampilan untuk dibaca dan ditinjau. Kalau naskah diubah, ubah berkas Python itu lalu jalankan:

```sh
python3 tools/content-generator/tegami/check_naskah.py
```

Pemeriksa itu memastikan setiap token surat dan setiap contoh balasan sudah muncul di konten pelajaran sampai unit batas surat (bentuk persisnya, termasuk bentuk kanji dan ubahan). Hasil saat ditulis: **0 masalah** di 15 surat dan 15 balasan. Pada 13 November naskah juga dijalankan lewat generator surat (`tools/content-generator/letters.py`), yang lebih ketat karena memotong teks per token: tujuh kalimat diganti (misalnya 二十人, でも, また, おわった, おまちしております, ございました) dan terjemahan Inggris pilihan disamakan dengan kamus yang sudah ada. Ke-15 surat lolos generator.

## Aturan yang dipakai

- `{nama}` ditulis `クロ` di naskah; generator menggantinya dengan nama kucing pengguna. Nama pengirim ditulis katakana (アトム, ミコ, エース, モチ). Nama kota ditulis kana karena kanjinya belum diajarkan di semua titik.
- Setiap surat diawali `{nama}さんへ` dan diakhiri tanda tangan `…より` (tidak ditulis di tabel paragraf). `へ` sebagai pembuka dan `より` dikenalkan sebagai kata baru di `surat-h3`, lalu dianggap dikenal.
- Bentuk kanji mengikuti kemunculan di pelajaran. Contoh yang tertangkap pemeriksa: 毎日 baru ditulis kanji mulai Hiroshima Unit 11, jadi surat sebelumnya memakai まいにち. Generator surat tetap menjalankan `render()` supaya aturan ini dijaga otomatis.
- Terjemahan Indonesia mengikuti aturan `CLAUDE.md`: kalimat bentuk sopan memakai "Saya" dan "Apakah"; kalimat bentuk biasa (misalnya 行こう dari Ace) santai.
- Pilihan pertama di setiap soal adalah jawaban benar; aplikasi mengacak urutannya.
- Lembar dibagi otomatis: paragraf utuh, paling banyak 110 karakter per lembar. Semua surat jadi 2 lembar.

## Panjang

Surat 125 sampai 176 karakter (tanpa tanda baca, pembuka, dan tanda tangan). Lebih pendek dari perkiraan awal di PRD karena aturan 98% kata dikenal: tingkat kesulitan naik lewat pola kalimat (lampau, bentuk て, ajakan, bentuk bisa, pasif, bahasa hormat), bukan lewat panjang. Kalau nanti surat perlu lebih panjang, caranya menambah paling banyak 5 kata baru per surat dengan arti (PRD Bagian 6.2).

| Surat | Setelah ujian | Pengirim | Karakter | Lembar |
| --- | --- | --- | --- | --- |
| `surat-h3` | Hiroshima Tahap 3 (Memberi) | Atum | 135 | 2 |
| `surat-h4` | Hiroshima Tahap 4 (Suka) | Miko | 128 | 2 |
| `surat-h5` | Hiroshima Tahap 5 (Hitung) | Ace | 144 | 2 |
| `surat-h6` | Hiroshima Tahap 6 (Ingin dan Minta Tolong) | Mochi | 132 | 2 |
| `surat-h7` | Hiroshima Tahap 7 (Bentuk Kata Kerja) | Atum | 126 | 2 |
| `surat-h8` | Hiroshima Tahap 8 (Pendapat dan Cerita) | Miko | 155 | 2 |
| `surat-h9` | Hiroshima Tahap 9 (Saling Membantu) | Bersama | 145 | 2 |
| `surat-o1` | Okayama Tahap 1 (Jalan-jalan di Kota) | Atum | 175 | 2 |
| `surat-o2` | Okayama Tahap 2 (Sambil dan Juga) | Miko | 148 | 2 |
| `surat-o3` | Okayama Tahap 3 (Rencana) | Ace | 137 | 2 |
| `surat-o4` | Okayama Tahap 4 (Kalau dan Supaya) | Mochi | 109 | 2 |
| `surat-o5` | Okayama Tahap 5 (Kelihatannya) | Atum | 154 | 2 |
| `surat-o6` | Okayama Tahap 6 (Dikenai dan Disuruh) | Miko | 131 | 2 |
| `surat-o7` | Okayama Tahap 7 (Sopan untuk Tamu) | Mochi | 134 | 2 |
| `surat-o8` | Okayama Tahap 8 (Sampai Jumpa, Okayama) | Bersama | 135 | 2 |

## `surat-h3`: Oleh-oleh dari Fukuoka

- **Setelah ujian:** Hiroshima Tahap 3 (Memberi) (stage 4); batas kosakata sampai unit `u6`.
- **Pengirim:** Atum, dari Fukuoka. Kertas `atum`.
- **Judul Inggris:** A gift from Fukuoka

**Kata baru:** `へ` (untuk, kepada (pembuka surat) / to (opening a letter)); `より` (dari (penutup surat) / from (closing a letter))

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。げんきですか。 | Halo. Apakah kamu sehat? | Hello. How are you? |
| 1 | わたしはまいにちはたらきます。たいへんです。 | Saya bekerja setiap hari. Berat. | I work every day. It is hard. |
| 1 | きのうは日曜日でした。ミコさんといっしょにやたいへ行きました。やたいでラーメンを食べました。とてもおいしいですよ。 | Kemarin hari Minggu. Saya pergi ke yatai bersama Miko. Di yatai saya makan ramen. Enak sekali, lho. | Yesterday was Sunday. I went to a yatai with Miko. We ate ramen at the yatai. It is really good. |
| 2 | クロさんは日曜日に何をしましたか。ひろしまはどうですか。にぎやかですか。 | Kuro, apa yang kamu lakukan hari Minggu? Bagaimana Hiroshima? Apakah ramai? | Kuro, what did you do on Sunday? How is Hiroshima? Is it lively? |
| 2 | ふくおかのおみやげをおくります。またね。 | Saya kirim oleh-oleh dari Fukuoka. Sampai nanti. | I am sending you a gift from Fukuoka. See you. |
| 2 | アトムより | Tanda tangan | Signature |

**Soal paham:**

1. Kemarin Atum pergi ke yatai dengan siapa? *(Who did Atum go to the yatai with yesterday?)*
   - Benar: **Miko** (Miko)
   - Pengecoh: Ace (Ace); Mochi (Mochi); Sendirian (Alone)
2. Apa yang Atum makan di yatai? *(What did Atum eat at the yatai?)*
   - Benar: **Ramen** (Ramen)
   - Pengecoh: Sushi (Sushi); Onigiri (Onigiri); Kue (Cake)
3. Apa yang akan Atum kirim? *(What is Atum going to send?)*
   - Benar: **Oleh-oleh dari Fukuoka** (A gift from Fukuoka)
   - Pengecoh: Foto yatai (A photo of the yatai); Buku (A book); Payung (Umbrella)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: apa yang kamu lakukan hari Minggu? *(Answer: what did you do on Sunday?)*
- Contoh utama: `日曜日にえいがを見ました。`
- Juga diterima: `日曜日にともだちに会いました。`, `日曜日はうちでテレビを見ました。`, `日曜日にスーパーへ行きました。`

## `surat-h4`: Toko baru di depan stasiun

- **Setelah ujian:** Hiroshima Tahap 4 (Suka) (stage 5); batas kosakata sampai unit `u7`.
- **Pengirim:** Miko, dari Fukuoka. Kertas `miko`.
- **Judul Inggris:** A new shop by the station

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。ミコです。げんきですか。 | Halo. Saya Miko. Apakah kamu sehat? | Hello. It is Miko. How are you? |
| 1 | 私はおんがくとえいがが好きです。日曜日は、うちでえいがを見ます。 | Saya suka musik dan film. Hari Minggu, saya menonton film di rumah. | I like music and movies. On Sundays, I watch movies at home. |
| 1 | きのう、新しいみせへ行きました。みせは駅の前にあります。みせにねこがいます。とてもしずかなみせです。 | Kemarin saya pergi ke toko baru. Tokonya ada di depan stasiun. Di toko itu ada kucing. Tokonya sangat tenang. | Yesterday I went to a new shop. The shop is in front of the station. There is a cat in the shop. It is a very quiet shop. |
| 2 | クロさんはどんなおんがくが好きですか。ひろしまに、どんなみせがありますか。 | Kuro, kamu suka musik seperti apa? Di Hiroshima ada toko seperti apa? | Kuro, what kind of music do you like? What kind of shops are there in Hiroshima? |
| 2 | じゃ、またね。 | Sampai nanti, ya. | Well, see you. |
| 2 | ミコより | Tanda tangan | Signature |

**Soal paham:**

1. Miko suka apa? *(What does Miko like?)*
   - Benar: **Musik dan film** (Music and movies)
   - Pengecoh: Ramen dan sushi (Ramen and sushi); Sepak bola (Soccer); Belajar kanji (Studying kanji)
2. Toko baru itu ada di mana? *(Where is the new shop?)*
   - Benar: **Di depan stasiun** (In front of the station)
   - Pengecoh: Di dalam rumah Miko (In Miko's house); Di dekat sekolah (Near the school); Di Hiroshima (In Hiroshima)
3. Apa yang ada di toko itu? *(What is in the shop?)*
   - Benar: **Kucing** (A cat)
   - Pengecoh: Anjing (A dog); Taman (A park); Televisi besar (A big TV)

**Balasan:** kerangka `ミコさんへ`. Petunjuk: Jawab: kamu suka musik seperti apa? *(Answer: what kind of music do you like?)*
- Contoh utama: `アニメのおんがくが好きです。`
- Juga diterima: `にほんのおんがくが好きです。`, `しずかなおんがくが好きです。`

## `surat-h5`: Ramen musim dingin

- **Setelah ujian:** Hiroshima Tahap 5 (Hitung) (stage 6); batas kosakata sampai unit `u8b`.
- **Pengirim:** Ace, dari Fukuoka. Kertas `ace`.
- **Judul Inggris:** Winter ramen

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。エースです。 | Halo. Saya Ace. | Hello. It is Ace. |
| 1 | きのうはさむかったですが、私のやたいはにぎやかでした。 | Kemarin dingin, tetapi yatai saya ramai. | Yesterday was cold, but my yatai was busy. |
| 1 | ふゆはなつよりさむいですが、ラーメンはふゆのほうがおいしいです。私のやたいでは、ラーメンがいちばんおいしいです。 | Musim dingin lebih dingin daripada musim panas, tetapi ramen lebih enak di musim dingin. Di yatai saya, ramen yang paling enak. | Winter is colder than summer, but ramen tastes better in winter. At my yatai, the ramen is the best. |
| 1 | クロさんはラーメンとすしとどちらが好きですか。 | Kuro, kamu lebih suka ramen atau sushi? | Kuro, which do you like more, ramen or sushi? |
| 2 | ひろしまからふくおかまで、でんしゃで二時間かかります。やたいで会いましょう。 | Dari Hiroshima ke Fukuoka butuh dua jam naik kereta. Ayo bertemu di yatai. | It takes two hours by train from Hiroshima to Fukuoka. Let us meet at the yatai. |
| 2 | エースより | Tanda tangan | Signature |

**Soal paham:**

1. Bagaimana yatai Ace kemarin? *(How was Ace's yatai yesterday?)*
   - Benar: **Ramai** (Busy)
   - Pengecoh: Tutup (Closed); Sepi (Empty); Basah karena hujan (Wet from the rain)
2. Menurut Ace, kapan ramen paling enak? *(According to Ace, when does ramen taste best?)*
   - Benar: **Musim dingin** (Winter)
   - Pengecoh: Musim panas (Summer); Pagi hari (In the morning); Hari Minggu (On Sundays)
3. Berapa lama naik kereta dari Hiroshima ke Fukuoka? *(How long is the train from Hiroshima to Fukuoka?)*
   - Benar: **Dua jam** (Two hours)
   - Pengecoh: Sepuluh menit (Ten minutes); Satu hari (One day); Dua puluh jam (Twenty hours)

**Balasan:** kerangka `エースさんへ`. Petunjuk: Jawab: kamu lebih suka ramen atau sushi? *(Answer: do you like ramen or sushi more?)*
- Contoh utama: `ラーメンのほうが好きです。`
- Juga diterima: `すしのほうが好きです。`, `ラーメンがいちばん好きです。`

## `surat-h6`: Mochi mau ke Hiroshima

- **Setelah ujian:** Hiroshima Tahap 6 (Ingin dan Minta Tolong) (stage 7); batas kosakata sampai unit `u10`.
- **Pengirim:** Mochi, dari Fukuoka. Kertas `mochi`.
- **Judul Inggris:** Mochi wants to visit

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。モチです。げんきですか。 | Halo. Saya Mochi. Apakah kamu sehat? | Hello. It is Mochi. How are you? |
| 1 | 私は今、ふくおかのデパートではたらいています。しごとはたいへんですが、たのしいです。 | Sekarang saya bekerja di toserba di Fukuoka. Pekerjaannya berat, tetapi menyenangkan. | I work at a department store in Fukuoka now. The work is hard, but fun. |
| 2 | らいしゅう、休みがあります。私もひろしまへ行きたいです。ひろしまのラーメンが食べたいです。それから、うみへおよぎに行きたいです。 | Minggu depan saya libur. Saya juga ingin pergi ke Hiroshima. Saya ingin makan ramen Hiroshima. Lalu saya ingin pergi berenang ke laut. | I have a day off next week. I want to go to Hiroshima too. I want to eat Hiroshima ramen. Then I want to go swimming in the sea. |
| 2 | クロさん、ひろしまの駅でまってください。 | Kuro, tolong tunggu saya di stasiun Hiroshima. | Kuro, please wait for me at Hiroshima station. |
| 2 | またね。 | Sampai nanti. | See you. |
| 2 | モチより | Tanda tangan | Signature |

**Soal paham:**

1. Mochi bekerja di mana? *(Where does Mochi work?)*
   - Benar: **Di toserba** (At a department store)
   - Pengecoh: Di yatai (At a food stall); Di stasiun (At the station); Di sekolah (At school)
2. Apa yang ingin Mochi lakukan di Hiroshima? *(What does Mochi want to do in Hiroshima?)*
   - Benar: **Makan ramen dan berenang di laut** (Eat ramen and swim in the sea)
   - Pengecoh: Bekerja di toserba (Work at a department store); Menonton film (Watch a movie); Belajar kanji (Studying kanji)
3. Mochi minta Kuro menunggu di mana? *(Where does Mochi ask Kuro to wait?)*
   - Benar: **Di stasiun Hiroshima** (At Hiroshima station)
   - Pengecoh: Di laut (At the sea); Di toserba (At a department store); Di rumah Kuro (At Kuro's home)

**Balasan:** kerangka `モチさんへ`. Petunjuk: Jawab: tulis bahwa kamu akan menunggu di stasiun. *(Answer: say that you will wait at the station.)*
- Contoh utama: `はい、駅でまっています。`
- Juga diterima: `いいですよ。駅でまっています。`, `はい、いっしょにうみへ行きましょう。`

## `surat-h7`: Hari libur Atum

- **Setelah ujian:** Hiroshima Tahap 7 (Bentuk Kata Kerja) (stage 8); batas kosakata sampai unit `u12`.
- **Pengirim:** Atum, dari Fukuoka. Kertas `atum`.
- **Judul Inggris:** Atum's day off

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。アトムです。ふくおかはさむくなりました。 | Halo. Saya Atum. Fukuoka sudah jadi dingin. | Hello. It is Atum. It has gotten cold in Fukuoka. |
| 1 | 私はまいにちしごとです。あしたもしごとです。日曜日は休みです。休みの日は、そうじしたり、本を読んだりします。 | Saya bekerja setiap hari. Besok juga bekerja. Hari Minggu saya libur. Di hari libur, saya bersih-bersih, membaca buku, dan lain-lain. | I work every day. I work tomorrow too. Sunday is my day off. On my days off, I clean, read books, and so on. |
| 1 | クロさんは、ひろしまで、すしを食べたことがありますか。私は一度もありません。 | Kuro, apakah kamu pernah makan sushi di Hiroshima? Saya belum pernah sekali pun. | Kuro, have you ever eaten sushi in Hiroshima? I never have. |
| 2 | 私もいつかひろしまへ行きたいです。 | Suatu hari saya juga ingin pergi ke Hiroshima. | I want to go to Hiroshima someday too. |
| 2 | じゃ、またね。 | Sampai nanti, ya. | Well, see you. |
| 2 | アトムより | Tanda tangan | Signature |

**Soal paham:**

1. Kapan Atum libur? *(When is Atum off?)*
   - Benar: **Hari Minggu** (On Sundays)
   - Pengecoh: Besok (Tomorrow); Setiap hari (Every day); Hari Senin (On Monday)
2. Apa yang Atum lakukan di hari libur? *(What does Atum do on his days off?)*
   - Benar: **Bersih-bersih dan membaca buku** (Cleans and reads books)
   - Pengecoh: Makan sushi di Hiroshima (Eats sushi in Hiroshima); Bekerja di stasiun (Works at the station); Berenang di laut (Swims in the sea)
3. Apakah Atum pernah makan sushi di Hiroshima? *(Has Atum ever eaten sushi in Hiroshima?)*
   - Benar: **Belum pernah** (Never)
   - Pengecoh: Sudah, sekali (Yes, once); Sudah, dua kali (Yes, twice); Setiap minggu (Every week)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: apakah kamu pernah makan sushi di Hiroshima? *(Answer: have you ever eaten sushi in Hiroshima?)*
- Contoh utama: `はい、一度あります。`
- Juga diterima: `いいえ、一度もありません。`, `はい、すしを食べたことがあります。`

## `surat-h8`: Festival di taman

- **Setelah ujian:** Hiroshima Tahap 8 (Pendapat dan Cerita) (stage 20); batas kosakata sampai unit `u14`.
- **Pengirim:** Miko, dari Fukuoka. Kertas `miko`.
- **Judul Inggris:** A festival in the park

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。ミコです。 | Halo. Saya Miko. | Hello. It is Miko. |
| 1 | らいしゅう、こうえんでおまつりがあります。花火もあります。アトムさんもいっしょに行くと言いました。エースさんは来ないと言いました。やたいのしごとがありますから。 | Minggu depan ada festival di taman. Ada kembang api juga. Atum bilang dia juga akan ikut. Ace bilang dia tidak datang, karena ada pekerjaan di yatai. | Next week there is a festival in the park. There will be fireworks too. Atum said he would come along. Ace said he would not come, because he has work at the yatai. |
| 2 | 私は花火がいちばんきれいだと思います。子どものとき、かぞくと花火を見ました。 | Menurut saya kembang api yang paling indah. Waktu kecil, saya menonton kembang api bersama keluarga. | I think fireworks are the most beautiful. When I was a child, I watched fireworks with my family. |
| 2 | ひろしまはどんな町ですか。クロさんがすんでいる町のしゃしんがほしいです。 | Hiroshima itu kota seperti apa? Saya ingin foto kota tempat kamu tinggal. | What kind of town is Hiroshima? I want a photo of the town where you live. |
| 2 | またね。 | Sampai nanti. | See you. |
| 2 | ミコより | Tanda tangan | Signature |

**Soal paham:**

1. Ada acara apa minggu depan? *(What is happening next week?)*
   - Benar: **Festival di taman** (A festival in the park)
   - Pengecoh: Ujian di sekolah (An exam at school); Pesta di yatai (A party at the yatai); Pertandingan sepak bola (A soccer match)
2. Kenapa Ace tidak datang? *(Why isn't Ace coming?)*
   - Benar: **Ada pekerjaan di yatai** (He has work at the yatai)
   - Pengecoh: Dia sakit (He is sick); Dia ada di Hiroshima (He is in Hiroshima); Dia tidak suka kembang api (He does not like fireworks)
3. Apa yang Miko minta dari Kuro? *(What does Miko ask Kuro for?)*
   - Benar: **Foto kota tempat Kuro tinggal** (A photo of the town where Kuro lives)
   - Pengecoh: Oleh-oleh (Souvenirs); Tiket kereta (A train ticket); Kembang api (Fireworks)

**Balasan:** kerangka `ミコさんへ`. Petunjuk: Jawab: Hiroshima itu kota seperti apa menurutmu? *(Answer: what kind of town do you think Hiroshima is?)*
- Contoh utama: `ひろしまはきれいな町だと思います。`
- Juga diterima: `ひろしまはにぎやかだと思います。`, `しずかな町だと思います。`

## `surat-h9`: Semangat ke Okayama

- **Setelah ujian:** Hiroshima Tahap 9 (Saling Membantu) (stage 21); batas kosakata sampai unit `u16`.
- **Pengirim:** Bersama, dari Fukuoka. Kertas `bersama`.
- **Judul Inggris:** On to Okayama

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。エースとモチです。 | Halo. Kami Ace dan Mochi. | Hello. It is Ace and Mochi. |
| 1 | クロさんがおかしをくれました。エースさんといっしょに食べました。ありがとうございます。 | Kuro memberi kami kue. Saya memakannya bersama Ace. Terima kasih. | Kuro gave us sweets. I ate them with Ace. Thank you. |
| 1 | エースさんのやたいのしごとを、私がてつだってあげました。 | Saya membantu pekerjaan Ace di yatai. | I helped Ace with his work at the yatai. |
| 2 | クロさんは、らいしゅうおかやまへ行きますね。おかやまについたら、れんらくしてください。むずかしくても、あきらめないでください。 | Minggu depan Kuro pergi ke Okayama, ya. Kalau sudah sampai di Okayama, tolong kabari kami. Walaupun sulit, jangan menyerah. | You are going to Okayama next week, right? When you arrive in Okayama, please get in touch. Even if it is hard, do not give up. |
| 2 | がんばってください。 | Semangat, ya. | Do your best. |
| 2 | エースとモチより | Tanda tangan | Signature |

**Soal paham:**

1. Apa yang Kuro berikan kepada Ace dan Mochi? *(What did Kuro give Ace and Mochi?)*
   - Benar: **Kue** (Cake)
   - Pengecoh: Foto (A photo); Ramen (Ramen); Buku (A book)
2. Siapa yang membantu pekerjaan di yatai? *(Who helped with the work at the yatai?)*
   - Benar: **Mochi** (Mochi)
   - Pengecoh: Kuro (Kuro); Atum (Atum); Miko (Miko)
3. Apa yang mereka minta saat Kuro sampai di Okayama? *(What do they ask Kuro to do on arriving in Okayama?)*
   - Benar: **Mengabari mereka** (Get in touch)
   - Pengecoh: Mengirim kue (Send sweets); Pulang ke Fukuoka (Come back to Fukuoka); Belajar memasak (Learn to cook)

**Balasan:** kerangka `エースさんとモチさんへ`. Petunjuk: Jawab: tulis bahwa kamu akan mengabari setelah sampai. *(Answer: say you will get in touch when you arrive.)*
- Contoh utama: `おかやまについたら、れんらくします。`
- Juga diterima: `ありがとうございます。がんばります。`, `おかやまについたら、電話します。`

## `surat-o1`: Kota baru

- **Setelah ujian:** Okayama Tahap 1 (Jalan-jalan di Kota) (stage 9); batas kosakata sampai unit `k2-u2`.
- **Pengirim:** Atum, dari Fukuoka. Kertas `atum`.
- **Judul Inggris:** A new town

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。アトムです。げんきですか。 | Halo. Saya Atum. Apakah kamu sehat? | Hello. It is Atum. How are you? |
| 1 | 今、おかやまにすんでいますか。おかやまはどんな町ですか。おかやまでは、何が食べられますか。クロさんは、もうおかやまの電車に乗れますか。 | Apakah sekarang kamu tinggal di Okayama? Okayama itu kota seperti apa? Di Okayama, apa yang bisa dimakan? Kuro, apakah kamu sudah bisa naik kereta di Okayama? | Do you live in Okayama now? What kind of town is it? What can you eat there? Kuro, can you ride the trains in Okayama yet? |
| 1 | 私は今も、駅ではたらいているんです。毎日、いそがしいです。でも、たのしいです。 | Saya masih bekerja di stasiun. Setiap hari sibuk. Tetapi menyenangkan. | I am still working at the station. I am busy every day. But it is fun. |
| 2 | きのう、エースさんのやたいへ行きました。ふくおかでは、いつでもエースさんのラーメンが食べられます。 | Kemarin saya pergi ke yatai Ace. Di Fukuoka, ramen Ace bisa dimakan kapan saja. | Yesterday I went to Ace's yatai. In Fukuoka, you can eat Ace's ramen any time. |
| 2 | クロさんも、ふくおかへ来られますか。じゃ、またね。 | Apakah Kuro juga bisa datang ke Fukuoka? Sampai nanti, ya. | Can you come to Fukuoka too? Well, see you. |
| 2 | アトムより | Tanda tangan | Signature |

**Soal paham:**

1. Di mana Atum bekerja? *(Where does Atum work?)*
   - Benar: **Di stasiun** (At the station)
   - Pengecoh: Di yatai (At a food stall); Di toserba (At a department store); Di hotel (At a hotel)
2. Apa yang bisa dimakan kapan saja di Fukuoka? *(What can you eat any time in Fukuoka?)*
   - Benar: **Ramen Ace** (Ace's ramen)
   - Pengecoh: Kue Mochi (Mochi's cake); Kibidango (Kibidango); Persik (Peaches)
3. Atum bertanya apa tentang kereta? *(What does Atum ask about the trains?)*
   - Benar: **Apakah Kuro sudah bisa naik kereta di Okayama** (Whether Kuro can ride the trains in Okayama yet)
   - Pengecoh: Berapa harga tiketnya (How much a ticket costs); Jam berapa keretanya berangkat (What time the train leaves); Apakah keretanya cepat (Whether the train is fast)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: apa yang bisa dimakan di Okayama? *(Answer: what can you eat in Okayama?)*
- Contoh utama: `おかやまでは、ラーメンが食べられます。`
- Juga diterima: `すしが食べられます。`, `おかやまでは、おいしいラーメンが食べられます。`

## `surat-o2`: Dari kafe favorit

- **Setelah ujian:** Okayama Tahap 2 (Sambil dan Juga) (stage 10); batas kosakata sampai unit `k2-u4`.
- **Pengirim:** Miko, dari Fukuoka. Kertas `miko`.
- **Judul Inggris:** From my favorite cafe

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。ミコです。 | Halo. Saya Miko. | Hello. It is Miko. |
| 1 | 雨がふっているから、今日はカフェにいます。今、おんがくを聞きながら、これを書いています。このカフェはしずかだし、コーヒーもおいしいし、とても好きです。 | Karena sedang hujan, hari ini saya di kafe. Sekarang saya menulis ini sambil mendengarkan musik. Kafe ini tenang, kopinya juga enak, jadi saya sangat suka. | It is raining, so I am at a cafe today. I am writing this while listening to music. This cafe is quiet and the coffee is good, so I really like it. |
| 1 | クロさんのしゃしんは、つくえの上においてあります。 | Foto Kuro saya taruh di atas meja. | Your photo is sitting on my desk. |
| 2 | らいしゅう、エースさんとおかやまへ行きます。きっぷはもう買っておきました。道をしらべておきます。 | Minggu depan saya pergi ke Okayama bersama Ace. Tiketnya sudah saya beli. Jalannya akan saya cari tahu dulu. | Next week I am going to Okayama with Ace. I already bought the tickets. I will look up the way beforehand. |
| 2 | じゃ、またね。 | Sampai nanti, ya. | Well, see you. |
| 2 | ミコより | Tanda tangan | Signature |

**Soal paham:**

1. Kenapa Miko ada di kafe hari ini? *(Why is Miko at a cafe today?)*
   - Benar: **Karena sedang hujan** (Because it is raining)
   - Pengecoh: Karena bekerja di sana (Because she works there); Karena menunggu Ace (Because she is waiting for Ace); Karena kafenya baru (Because the cafe is new)
2. Miko menulis surat sambil melakukan apa? *(What is Miko doing while writing?)*
   - Benar: **Mendengarkan musik** (Listening to music)
   - Pengecoh: Makan kue (Eating cake); Menonton film (Watch a movie); Naik kereta (Riding a train)
3. Apa yang sudah Miko siapkan untuk minggu depan? *(What has Miko already prepared for next week?)*
   - Benar: **Tiket** (Tickets)
   - Pengecoh: Kue (Cake); Foto (A photo); Hotel (A hotel)

**Balasan:** kerangka `ミコさんへ`. Petunjuk: Jawab: apa yang kamu lakukan sambil belajar? *(Answer: what do you do while studying?)*
- Contoh utama: `おんがくを聞きながら、べんきょうします。`
- Juga diterima: `テレビを見ながら、ごはんを食べます。`, `コーヒーを飲みながら、べんきょうします。`

## `surat-o3`: Ayo ke Kurashiki

- **Setelah ujian:** Okayama Tahap 3 (Rencana) (stage 11); batas kosakata sampai unit `k2-u6`.
- **Pengirim:** Ace, dari Fukuoka. Kertas `ace`.
- **Judul Inggris:** Let's go to Kurashiki

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。エースです。 | Halo. Saya Ace. | Hello. It is Ace. |
| 1 | らいしゅう、ミコさんとおかやまへ行くつもりです。おかやまで、きびだんごを食べてみたいです。 | Minggu depan saya berencana pergi ke Okayama bersama Miko. Di Okayama, saya ingin mencoba makan kibidango. | Next week I plan to go to Okayama with Miko. I want to try kibidango there. |
| 1 | クロさん、いっしょにくらしきへ行こう。くらしきで、しゃしんをたくさんとろう。 | Kuro, ayo ke Kurashiki bareng. Di Kurashiki, ayo ambil banyak foto. | Kuro, let's go to Kurashiki together. Let's take lots of photos there. |
| 2 | でも、雨がふるかもしれません。かさを持って行ったほうがいいでしょう。 | Tetapi mungkin akan hujan. Sebaiknya membawa payung. | But it might rain. It would be better to bring an umbrella. |
| 2 | クロさんは、どこがいいと思いますか。じゃ、またね。 | Kuro, menurutmu tempat mana yang bagus? Sampai nanti, ya. | Kuro, where do you think would be good? Well, see you. |
| 2 | エースより | Tanda tangan | Signature |

**Soal paham:**

1. Apa yang ingin Ace coba di Okayama? *(What does Ace want to try in Okayama?)*
   - Benar: **Kibidango** (Kibidango)
   - Pengecoh: Ramen (Ramen); Sushi (Sushi); Kopi (Coffee)
2. Ace mengajak Kuro ke mana? *(Where does Ace invite Kuro?)*
   - Benar: **Kurashiki** (Kurashiki)
   - Pengecoh: Fukuoka (Fukuoka); Hiroshima (Hiroshima); Laut (The sea)
3. Kenapa sebaiknya membawa payung? *(Why is it better to bring an umbrella?)*
   - Benar: **Mungkin hujan** (It might rain)
   - Pengecoh: Sangat panas (It is very hot); Ace lupa payungnya (Ace forgot his umbrella); Kurashiki jauh (Kurashiki is far)

**Balasan:** kerangka `エースさんへ`. Petunjuk: Jawab: tempat mana yang menurutmu bagus? *(Answer: where do you think would be good?)*
- Contoh utama: `くらしきがいいと思います。`
- Juga diterima: `いっしょにくらしきへ行こう。`, `おかやまの駅がいいと思います。`

## `surat-o4`: Kue persik

- **Setelah ujian:** Okayama Tahap 4 (Kalau dan Supaya) (stage 12); batas kosakata sampai unit `k2-u8`.
- **Pengirim:** Mochi, dari Fukuoka. Kertas `mochi`.
- **Judul Inggris:** A peach cake

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。モチです。 | Halo. Saya Mochi. | Hello. It is Mochi. |
| 1 | 私は今、りょうりが上手になるように、毎日れんしゅうしています。 | Sekarang, supaya pandai memasak, saya berlatih setiap hari. | I practice every day now so I can get good at cooking. |
| 1 | おかやまなら、ももがおいしいですね。ももがあれば、ももケーキをつくります。 | Kalau Okayama, persiknya enak, ya. Kalau ada persik, saya akan membuat kue persik. | Okayama has delicious peaches, right? If I have peaches, I will make a peach cake. |
| 1 | 時間があれば、私もおかやまへ行きたいです。りょこうのために、お金をためています。 | Kalau ada waktu, saya juga ingin pergi ke Okayama. Saya menabung untuk perjalanan. | If I have time, I want to go to Okayama too. I am saving money for the trip. |
| 1 | またね。 | Sampai nanti. | See you. |
| 1 | モチより | Tanda tangan | Signature |

**Soal paham:**

1. Mochi berlatih apa setiap hari? *(What does Mochi practice every day?)*
   - Benar: **Memasak** (Cook)
   - Pengecoh: Bahasa Inggris (English); Menyanyi (Singing); Kanji (Kanji)
2. Apa yang akan Mochi buat kalau ada persik? *(What will Mochi make if she has peaches?)*
   - Benar: **Kue persik** (A peach cake)
   - Pengecoh: Jus persik (Peach juice); Kibidango (Kibidango); Ramen (Ramen)
3. Untuk apa Mochi menabung? *(What is Mochi saving money for?)*
   - Benar: **Perjalanan** (A trip)
   - Pengecoh: Membeli kue (Buying cake); Sekolah memasak (Cooking school); Rumah baru (A new house)

**Balasan:** kerangka `モチさんへ`. Petunjuk: Jawab: oleh-oleh apa yang bagus dari Okayama? *(Answer: what is a good souvenir from Okayama?)*
- Contoh utama: `おかやまなら、ももがいいですよ。`
- Juga diterima: `ももをおくります。`, `おかやまなら、きびだんごがいいですよ。`

## `surat-o5`: Kabar dari Fukuoka

- **Setelah ujian:** Okayama Tahap 5 (Kelihatannya) (stage 13); batas kosakata sampai unit `k2-u10`.
- **Pengirim:** Atum, dari Fukuoka. Kertas `atum`.
- **Judul Inggris:** News from Fukuoka

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。アトムです。 | Halo. Saya Atum. | Hello. It is Atum. |
| 1 | ふくおかでは、来週おまつりがあるそうです。花火も見られるそうです。天気よほうによると、あしたは雨だそうです。 | Katanya di Fukuoka minggu depan ada festival. Katanya kembang api juga bisa ditonton. Menurut ramalan cuaca, besok hujan. | I hear there is a festival in Fukuoka next week. I hear we can see fireworks too. The weather forecast says it will rain tomorrow. |
| 1 | エースさんは、とてもいそがしそうです。きのう、エースさんのラーメンを食べすぎました。 | Ace kelihatannya sangat sibuk. Kemarin saya makan ramen Ace terlalu banyak. | Ace looks very busy. Yesterday I ate too much of Ace's ramen. |
| 2 | ミコさんは、毎日ねむいみたいです。カフェのしごとがいそがしいらしいです。 | Miko sepertinya mengantuk setiap hari. Katanya pekerjaan di kafe sibuk. | Miko seems sleepy every day. Apparently the cafe work keeps her busy. |
| 2 | おかやまのももは、とてもおいしいらしいですね。またね。 | Katanya persik Okayama sangat enak, ya. Sampai nanti. | I hear Okayama peaches are really good. See you. |
| 2 | アトムより | Tanda tangan | Signature |

**Soal paham:**

1. Ada acara apa di Fukuoka minggu depan? *(What is happening in Fukuoka next week?)*
   - Benar: **Festival** (A festival)
   - Pengecoh: Ujian (An exam); Pameran kucing (A cat show); Lomba lari (A race)
2. Kenapa Atum makan terlalu banyak? *(What did Atum eat too much of?)*
   - Benar: **Ramen Ace** (Ace's ramen)
   - Pengecoh: Kue Mochi (Mochi's cake); Persik (Peaches); Kibidango (Kibidango)
3. Bagaimana keadaan Miko? *(How is Miko?)*
   - Benar: **Sepertinya mengantuk setiap hari** (She seems sleepy every day)
   - Pengecoh: Sedang sakit (She is sick); Ada di Okayama (She is in Okayama); Sedang libur (She is on vacation)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: ceritakan satu kabar yang kamu dengar. *(Answer: share one piece of news you heard.)*
- Contoh utama: `おかやまのももは、とてもおいしいそうです。`
- Juga diterima: `あしたは雨だそうです。`, `おかやまでも、おまつりがあるそうです。`

## `surat-o6`: Hari yang berat

- **Setelah ujian:** Okayama Tahap 6 (Dikenai dan Disuruh) (stage 14); batas kosakata sampai unit `k2-u12`.
- **Pengirim:** Miko, dari Fukuoka. Kertas `miko`.
- **Judul Inggris:** A rough day

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。ミコです。 | Halo. Saya Miko. | Hello. It is Miko. |
| 1 | きのうは、たいへんでした。カフェで、ねこにケーキを食べられました。それから、雨にふられました。つかれたから、てんちょうに「少し休ませてください」と言いました。 | Kemarin berat sekali. Di kafe, kue saya dimakan kucing. Lalu saya kehujanan. Karena capek, saya bilang ke manajer, "Tolong izinkan saya istirahat sebentar." | Yesterday was rough. At the cafe, a cat ate my cake. Then I got caught in the rain. I was tired, so I told the manager, "Please let me rest a little." |
| 2 | でも、カフェのてんちょうにほめられました。てんちょうは、とてもしんせつです。 | Tetapi saya dipuji manajer kafe. Manajernya sangat baik hati. | But the cafe manager praised me. The manager is very kind. |
| 2 | クロさんは、先生にほめられましたか。またね。 | Kuro, apakah kamu dipuji guru? Sampai nanti. | Kuro, did your teacher praise you? See you. |
| 2 | ミコより | Tanda tangan | Signature |

**Soal paham:**

1. Apa yang terjadi pada kue Miko? *(What happened to Miko's cake?)*
   - Benar: **Dimakan kucing** (A cat ate it)
   - Pengecoh: Jatuh (It fell); Kehujanan (It got rained on); Dibawa pulang Ace (Ace took it home)
2. Apa yang Miko minta kepada manajer? *(What did Miko ask the manager?)*
   - Benar: **Istirahat sebentar** (To rest a little)
   - Pengecoh: Pulang cepat (To go home early); Kue baru (A new cake); Payung (Umbrella)
3. Apa yang dilakukan manajer? *(What did the manager do?)*
   - Benar: **Memuji Miko** (Praised Miko)
   - Pengecoh: Memarahi Miko (Scolded Miko); Menutup kafe (Closed the cafe); Memberi Miko kue (Gave Miko a cake)

**Balasan:** kerangka `ミコさんへ`. Petunjuk: Jawab: siapa yang memujimu atau memarahimu? *(Answer: who praised or scolded you?)*
- Contoh utama: `先生にほめられました。`
- Juga diterima: `母にほめられました。`, `先生にしかられました。`

## `surat-o7`: Pekerjaan baru Mochi

- **Setelah ujian:** Okayama Tahap 7 (Sopan untuk Tamu) (stage 15); batas kosakata sampai unit `k2-u14`.
- **Pengirim:** Mochi, dari Fukuoka. Kertas `mochi`.
- **Judul Inggris:** Mochi's new job

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。モチです。 | Halo. Saya Mochi. | Hello. It is Mochi. |
| 1 | 私は今、ホテルではたらいています。ホテルのしごとははじめてなので、よくわかりません。「どうぞ、おかけください」は、まだむずかしいです。 | Sekarang saya bekerja di hotel. Karena ini pertama kali saya bekerja di hotel, saya belum terlalu paham. "Silakan duduk" masih sulit bagi saya. | I work at a hotel now. It is my first hotel job, so I do not understand much yet. Saying "Please have a seat" is still hard. |
| 1 | てんちょうは、毎朝早くいらっしゃいます。 | Manajer datang pagi-pagi setiap hari. | The manager comes in early every morning. |
| 2 | らいしゅう、私はおかやまへ行くので、クロさんに会いたいです。クロさんがひまかどうか、おしえてください。またね。 | Minggu depan saya pergi ke Okayama, jadi saya ingin bertemu Kuro. Tolong beri tahu saya apakah kamu senggang. Sampai nanti. | I am going to Okayama next week, so I want to see you. Please tell me whether you are free. See you. |
| 2 | モチより | Tanda tangan | Signature |

**Soal paham:**

1. Di mana Mochi bekerja sekarang? *(Where does Mochi work now?)*
   - Benar: **Di hotel** (At a hotel)
   - Pengecoh: Di toserba (At a department store); Di kafe (At the cafe); Di stasiun (At the station)
2. Ungkapan apa yang masih sulit bagi Mochi? *(Which phrase is still hard for Mochi?)*
   - Benar: **"Silakan duduk"** ("Please have a seat")
   - Pengecoh: "Selamat datang" ("Welcome"); "Terima kasih" ("Thank you"); "Selamat makan" ("Let's eat")
3. Apa yang Mochi minta Kuro beri tahu? *(What does Mochi want Kuro to tell her?)*
   - Benar: **Apakah Kuro senggang** (Whether Kuro is free)
   - Pengecoh: Alamat hotel (The hotel address); Jam kereta (The train times); Makanan Okayama (Okayama food)

**Balasan:** kerangka `モチさんへ`. Petunjuk: Jawab: apakah kamu senggang minggu depan? *(Answer: are you free next week?)*
- Contoh utama: `らいしゅうはひまです。`
- Juga diterima: `ひまなので、会いましょう。`, `らいしゅうはいそがしいです。`

## `surat-o8`: Kami menunggumu

- **Setelah ujian:** Okayama Tahap 8 (Sampai Jumpa, Okayama) (stage 16); batas kosakata sampai unit `k2-u16`.
- **Pengirim:** Bersama, dari Fukuoka. Kertas `bersama`.
- **Judul Inggris:** We are waiting for you

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro | Dear Kuro |
| 1 | こんにちは。アトムとミコとエースとモチです。 | Halo. Kami Atum, Miko, Ace, dan Mochi. | Hello. It is Atum, Miko, Ace, and Mochi. |
| 1 | クロさんは、今からおかやまを出るところですね。 | Kuro sekarang mau berangkat dari Okayama, ya. | You are about to leave Okayama now, right? |
| 1 | クロさんがいないあいだに、ふくおかはさむくなりました。エースさんのやたいは、今もにぎやかです。ミコさんは、カフェで毎日がんばっています。 | Selama Kuro tidak ada, Fukuoka sudah jadi dingin. Yatai Ace masih ramai. Miko berusaha keras setiap hari di kafe. | While you were away, it got cold in Fukuoka. Ace's yatai is still busy. Miko works hard at the cafe every day. |
| 2 | ふくおかでまっています。 | Kami menunggu di Fukuoka. | We are waiting in Fukuoka. |
| 2 | いろいろおせわになりました。また会いましょう。 | Terima kasih atas semuanya. Sampai bertemu lagi. | Thank you for everything. Let us meet again. |
| 2 | アトムとミコとエースとモチより | Tanda tangan | Signature |

**Soal paham:**

1. Kuro sekarang mau apa? *(What is Kuro about to do?)*
   - Benar: **Berangkat dari Okayama** (Leave Okayama)
   - Pengecoh: Bekerja di hotel (Working at a hotel); Pergi ke Hiroshima (Going to Hiroshima); Menonton festival (Watching a festival)
2. Bagaimana yatai Ace sekarang? *(How is Ace's yatai now?)*
   - Benar: **Masih ramai** (Still busy)
   - Pengecoh: Sudah tutup (Closed); Pindah ke Okayama (Moved to Okayama); Sepi (Empty)
3. Di mana mereka menunggu Kuro? *(Where are they waiting for Kuro?)*
   - Benar: **Di Fukuoka** (In Fukuoka)
   - Pengecoh: Di Okayama (In Okayama); Di Hiroshima (In Hiroshima); Di Kurashiki (In Kurashiki)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: tulis bahwa kamu akan segera datang ke Fukuoka. *(Answer: say that you will come to Fukuoka.)*
- Contoh utama: `ふくおかへ行きます。また会いましょう。`
- Juga diterima: `ありがとうございます。また会いましょう。`, `いろいろおせわになりました。`

## Kobe: menunggu persetujuan (B13, 14 November 2026)

Delapan surat Kobe (`surat-k1` sampai `surat-k8`) ada di `LETTERS_KOBE` di `naskah.py`, terpisah dari `LETTERS`, jadi belum masuk `content/letters.json`; langkah B14 memindahkannya ke `LETTERS` setelah pemilik menyetujui. Hasil `check_naskah.py`: **0 masalah** di 8 surat dan 8 balasan. Naskah juga sudah dijalankan lewat generator surat ke salinan `content/` di luar repo (`CONTENT_ROOT`): kedelapan surat lolos (semua token dikenal, 0 kata baru, 2 lembar, terjemahan Inggris cocok dengan kamus). Kalimat Jepang di bawah ditampilkan dengan bentuk kanji hasil generator.

- **Pengirim:** Atum, Miko, Ace, Mochi, Atum, Miko, Ace, lalu keempatnya (Kurikulum Kota 4 bagian 6 dan 11 no. 9). Kebetulan pas dengan cerita: tiap surat datang dari teman yang menengok di cerita tahap itu (Atum menginap, paket Miko, Ace ke klinik, hujan dengan Mochi, Atum hampir ketinggalan, kerja bakti dengan Miko, Kitano dengan Ace, pesta perpisahan).
- **Tempat tinggal (usulan, perlu persetujuan):** Atum dan Ace di Hiroshima, Miko dan Mochi di Okayama; surat bersama dari Okayama. Pekerjaan tetap seperti surat sebelumnya (Atum di stasiun, Ace di yatai, Miko di kafe, Mochi di hotel). Nenek sebelah hanya disebut (隣のおばあさん, tanpa nama), bukan pengirim.
- **Ragam:** sopan antarteman, kecuali `surat-k7` dari Ace yang santai (って, っけ, だね dari Tahap 7) dan beberapa ajakan bentuk biasa.

| Surat | Setelah ujian | Pengirim | Karakter | Lembar |
| --- | --- | --- | --- | --- |
| `surat-k1` | Kobe Tahap 1 (Pindahan) | Atum | 161 | 2 |
| `surat-k2` | Kobe Tahap 2 (Tetangga) | Miko | 141 | 2 |
| `surat-k3` | Kobe Tahap 3 (Sakit dan Sehat) | Ace | 148 | 2 |
| `surat-k4` | Kobe Tahap 4 (Makin Tinggi) | Mochi | 155 | 2 |
| `surat-k5` | Kobe Tahap 5 (Kabar Lingkungan) | Atum | 161 | 2 |
| `surat-k6` | Kobe Tahap 6 (Siaga) | Miko | 168 | 2 |
| `surat-k7` | Kobe Tahap 7 (Santai dengan Teman) | Ace | 128 | 2 |
| `surat-k8` | Kobe Tahap 8 (Sampai Jumpa, Kobe) | Bersama | 117 | 2 |

## `surat-k1`: Aturan sampah

- **Setelah ujian:** Kobe Tahap 1 (Pindahan) (stage 22); batas kosakata sampai unit `k4-u2`.
- **Pengirim:** Atum, dari Hiroshima. Kertas `atum`.
- **Judul Inggris:** The trash rules

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。アトムです。元気ですか。</span> | Halo. Saya Atum. Apakah kamu sehat? | Hello. It is Atum. How are you? |
| 1 | <span lang="ja">こうべでは、いろいろありがとう。ひろしまに帰ってから、私も、近所のめいわくにならないようにしています。ひろしまのごみのルールも、むずかしいです。</span> | Terima kasih untuk semuanya di Kobe. Sejak pulang ke Hiroshima, saya juga berusaha tidak mengganggu tetangga. Aturan sampah di Hiroshima juga sulit. | Thanks for everything in Kobe. Since I got back to Hiroshima, I try not to bother the neighbors too. The trash rules in Hiroshima are hard as well. |
| 2 | <span lang="ja">私は今も、駅ではたらいています。来週から、毎朝六時におきることになりました。たいへんです。</span> | Saya masih bekerja di stasiun. Mulai minggu depan, saya jadi harus bangun jam enam setiap pagi. Berat. | I still work at the station. From next week, I have to get up at six every morning. It is tough. |
| 2 | <span lang="ja">クロさんは、夜は静かにするようにしていますか。となりのおばあさんは、元気ですか。じゃ、またね。</span> | Kuro, apakah kamu berusaha tidak berisik di malam hari? Apakah nenek sebelah sehat? Sampai nanti, ya. | Kuro, do you try to keep quiet at night? How is the grandma next door? Well, see you. |
| 2 | <span lang="ja">アトムより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Apa yang sekarang Atum usahakan di Hiroshima? *(What does Atum try to do in Hiroshima now?)*
   - Benar: **Tidak mengganggu tetangga** (Not bothering the neighbors)
   - Pengecoh: Tidur lebih awal (Go to bed early); Memasak sendiri (Cook for himself); Membaca papan edaran (Read the notice board)
2. Mulai minggu depan, Atum harus bangun jam berapa? *(From next week, what time does Atum have to get up?)*
   - Benar: **Jam enam pagi** (At six in the morning)
   - Pengecoh: Jam delapan pagi (At eight in the morning); Jam tujuh pagi (At seven in the morning); Jam lima pagi (At five in the morning)
3. Atum menanyakan kabar siapa? *(Who does Atum ask about?)*
   - Benar: **Nenek sebelah** (The grandma next door)
   - Pengecoh: Ibu Kuro (Kuro's mother); Agen properti (The real estate agent); Miko (Miko)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: apa yang kamu usahakan di Kobe? *(Answer: what do you try to do in Kobe?)*
- Contoh utama: <span lang="ja">夜は静かにするようにしています。</span>
- Juga diterima: <span lang="ja">夜は早くねるようにしています。</span>, <span lang="ja">近所のめいわくにならないようにしています。</span>

## `surat-k2`: Paket yang tersesat

- **Setelah ujian:** Kobe Tahap 2 (Tetangga) (stage 23); batas kosakata sampai unit `k4-u4`.
- **Pengirim:** Miko, dari Okayama. Kertas `miko`.
- **Judul Inggris:** The lost parcel

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。ミコです。</span> | Halo. Saya Miko. | Hello. It is Miko. |
| 1 | <span lang="ja">おかやまのおかし、届かなかったそうですね。住所を間違えたから、届かなかったわけです。ごめんなさい。</span> | Katanya kue dari Okayama tidak sampai, ya. Alamatnya salah, makanya tidak sampai. Maaf. | I hear the sweets from Okayama did not arrive. I got the address wrong, so that is why. Sorry. |
| 1 | <span lang="ja">隣のおばあさんに、ふざいひょうをもらったそうですね。しんせつな人ですね。</span> | Katanya kamu dapat kertas pemberitahuan kiriman dari nenek sebelah, ya. Orangnya baik hati, ya. | I hear the grandma next door gave you the delivery notice. She is so kind. |
| 2 | <span lang="ja">おかやまのカフェは、今日もいそがしいです。でも、きらいなわけではありません。</span> | Kafe di Okayama hari ini juga sibuk. Tetapi bukan berarti saya tidak suka. | The cafe in Okayama is busy again today. But that does not mean I dislike it. |
| 2 | <span lang="ja">クロさんは、何かほしいものがありますか。またね。</span> | Kuro, apakah ada sesuatu yang kamu inginkan? Sampai nanti. | Kuro, is there anything you want? See you. |
| 2 | <span lang="ja">ミコより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Kenapa kue Miko tidak sampai? *(Why did Miko's sweets not arrive?)*
   - Benar: **Alamatnya salah** (The address was wrong)
   - Pengecoh: Kuro tidak di rumah (Kuro was not home); Kantor pos tutup (The post office was closed); Kuenya rusak (The sweets were damaged)
2. Dari siapa Kuro dapat kertas pemberitahuan? *(Who gave Kuro the delivery notice?)*
   - Benar: **Nenek sebelah** (The grandma next door)
   - Pengecoh: Tukang pos (The mail carrier); Ace (Ace); Agen properti (The real estate agent)
3. Bagaimana kata Miko tentang kafenya? *(What does Miko say about the cafe?)*
   - Benar: **Sibuk, tapi bukan berarti dia tidak suka** (Busy, but she does not dislike it)
   - Pengecoh: Sepi dan membosankan (Quiet and boring); Akan segera tutup (Closing soon); Pindah ke Kobe (Moving to Kobe)

**Balasan:** kerangka `ミコさんへ`. Petunjuk: Jawab: apa yang kamu inginkan? *(Answer: what do you want?)*
- Contoh utama: <span lang="ja">おかやまのももがほしいです。</span>
- Juga diterima: <span lang="ja">りんごがほしいです。</span>, <span lang="ja">きびだんごがほしいです。</span>

## `surat-k3`: Cepat sembuh

- **Setelah ujian:** Kobe Tahap 3 (Sakit dan Sehat) (stage 24); batas kosakata sampai unit `k4-u6`.
- **Pengirim:** Ace, dari Hiroshima. Kertas `ace`.
- **Judul Inggris:** Get well soon

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。エースです。</span> | Halo. Saya Ace. | Hello. It is Ace. |
| 1 | <span lang="ja">かぜは、もうなおりましたか。薬は毎日飲んでいますか。たまに薬を飲むのを忘れることがありますね。</span> | Apakah flumu sudah sembuh? Apakah obatnya kamu minum setiap hari? Sesekali kita lupa minum obat, ya. | Is your cold better yet? Are you taking your medicine every day? Sometimes we forget to take it, right? |
| 1 | <span lang="ja">夜は、エアコンを付けっぱなしにしないでください。温かい物を食べて、早く寝たほうがいいです。</span> | Malam hari, jangan biarkan AC menyala terus. Sebaiknya makan yang hangat dan tidur lebih awal. | At night, do not leave the AC on. You had better eat something warm and go to bed early. |
| 2 | <span lang="ja">ひろしまは、さむくなりました。やたいは、毎日いそがしいです。元気になったら、いっしょにラーメンを食べましょう。じゃ、またね。</span> | Hiroshima sudah jadi dingin. Yatai saya sibuk setiap hari. Kalau kamu sudah sehat, ayo makan ramen bareng. Sampai nanti, ya. | It got cold in Hiroshima. My food stall is busy every day. When you are better, let us go eat ramen together. Well, see you. |
| 2 | <span lang="ja">エースより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Ace melarang Kuro melakukan apa? *(What does Ace tell Kuro not to do?)*
   - Benar: **Membiarkan AC menyala terus** (Leave the AC on)
   - Pengecoh: Minum obat (Take medicine); Makan yang hangat (Eat something warm); Tidur lebih awal (Go to bed early)
2. Bagaimana yatai Ace sekarang? *(How is Ace's yatai now?)*
   - Benar: **Sibuk setiap hari** (Busy every day)
   - Pengecoh: Sudah tutup (Closed); Pindah ke Kobe (Moving to Kobe); Sepi (Empty)
3. Ace mengajak Kuro melakukan apa kalau sudah sehat? *(What does Ace invite Kuro to do when better?)*
   - Benar: **Makan ramen bareng** (Eat ramen together)
   - Pengecoh: Mendaki gunung (Climb mountains); Periksa ke klinik (Go to the clinic); Menonton film (Watch a movie)

**Balasan:** kerangka `エースさんへ`. Petunjuk: Jawab: apakah flumu sudah sembuh? *(Answer: is your cold better?)*
- Contoh utama: <span lang="ja">もうなおりました。ありがとう。</span>
- Juga diterima: <span lang="ja">まだ少しせきが出ます。</span>, <span lang="ja">薬を毎日飲んでいます。</span>

## `surat-k4`: Pelangi di pelabuhan

- **Setelah ujian:** Kobe Tahap 4 (Makin Tinggi) (stage 25); batas kosakata sampai unit `k4-u8`.
- **Pengirim:** Mochi, dari Okayama. Kertas `mochi`.
- **Judul Inggris:** A rainbow over the harbor

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。モチです。</span> | Halo. Saya Mochi. | Hello. It is Mochi. |
| 1 | <span lang="ja">この前は、急に雨がふりだしましたね。私は、かみなりがきらいです。</span> | Waktu itu tiba-tiba hujan turun, ya. Saya tidak suka petir. | Last time, it suddenly started raining. I do not like thunder. |
| 1 | <span lang="ja">でも、雨がやんで、港の上ににじが出ました。こうべの港ほどきれいな景色はありません。</span> | Tetapi hujan berhenti, lalu pelangi muncul di atas pelabuhan. Tidak ada pemandangan seindah pelabuhan Kobe. | But the rain stopped and a rainbow came out over the harbor. There is no view as pretty as Kobe harbor. |
| 2 | <span lang="ja">おかやまは、だんだん寒くなってきました。ホテルのしごとは、毎日いそがしいです。</span> | Okayama makin lama makin dingin. Pekerjaan di hotel sibuk setiap hari. | It is getting colder and colder in Okayama. Work at the hotel is busy every day. |
| 2 | <span lang="ja">ロープウェーに乗れば、すぐちょうじょうにつきますよ。クロさん、ちょうじょうから何が見えますか。またね。</span> | Kalau naik kereta gantung, sebentar saja sudah sampai di puncak, lho. Kuro, dari puncak terlihat apa? Sampai nanti. | If you take the ropeway, you reach the top in no time. Kuro, what can you see from the top? See you. |
| 2 | <span lang="ja">モチより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Apa yang tidak Mochi sukai? *(What does Mochi not like?)*
   - Benar: **Petir** (The thunder)
   - Pengecoh: Gunung (The mountains); Kereta gantung (The ropeway); Pelabuhan (The harbor)
2. Apa yang muncul setelah hujan berhenti? *(What came out after the rain stopped?)*
   - Benar: **Pelangi di atas pelabuhan** (A rainbow over the harbor)
   - Pengecoh: Topan (A typhoon); Kembang api (Fireworks); Matahari terbenam (A sunset)
3. Bagaimana Okayama sekarang? *(How is Okayama now?)*
   - Benar: **Makin lama makin dingin** (It's been getting colder)
   - Pengecoh: Makin panas (Getting hotter); Sedang ada topan (There is a typhoon); Sepi sekali (Very quiet)

**Balasan:** kerangka `モチさんへ`. Petunjuk: Jawab: dari puncak terlihat apa? *(Answer: what can you see from the top?)*
- Contoh utama: <span lang="ja">山の上から、こうべの港が見えます。</span>
- Juga diterima: <span lang="ja">こうべの夜景が見えます。</span>, <span lang="ja">港が見えます。</span>

## `surat-k5`: Hampir ketinggalan

- **Setelah ujian:** Kobe Tahap 5 (Kabar Lingkungan) (stage 26); batas kosakata sampai unit `k4-u10`.
- **Pengirim:** Atum, dari Hiroshima. Kertas `atum`.
- **Judul Inggris:** Almost missed it

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。アトムです。</span> | Halo. Saya Atum. | Hello. It is Atum. |
| 1 | <span lang="ja">この前は、もう少しで、電車に乗り遅れるところでした。ねぼうしたせいで、たいへんでした。でも、クロさんのおかげで、間に合いました。</span> | Waktu itu, hampir saja saya ketinggalan kereta. Gara-gara kesiangan, repot sekali. Tetapi berkat Kuro, saya sempat. | Last time, I almost missed the train. Oversleeping made it a mess. But thanks to you, I made it. |
| 1 | <span lang="ja">隣のおばあさんに、かさを借りたそうですね。おばあさんは、とてもしんせつですね。</span> | Katanya kamu meminjam payung dari nenek sebelah, ya. Neneknya baik sekali, ya. | I hear you borrowed an umbrella from the grandma next door. She is so kind. |
| 2 | <span lang="ja">ひろしまでは、来週おまつりがあるそうです。私はボランティアとして、おまつりにさんかします。</span> | Katanya di Hiroshima minggu depan ada festival. Saya ikut festival sebagai sukarelawan. | I hear there is a festival in Hiroshima next week. I am taking part as a volunteer. |
| 2 | <span lang="ja">こうべのおまつりは、いつですか。じゃ、またね。</span> | Festival di Kobe kapan? Sampai nanti, ya. | When is the festival in Kobe? Well, see you. |
| 2 | <span lang="ja">アトムより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Kenapa Atum hampir ketinggalan kereta? *(Why did Atum almost miss the train?)*
   - Benar: **Kesiangan** (He overslept)
   - Pengecoh: Kereta datang lebih awal (The train came early); Lupa tiket (He forgot his ticket); Salah stasiun (He went to the wrong station)
2. Berkat siapa Atum sempat naik kereta? *(Thanks to whom did Atum make the train?)*
   - Benar: **Kuro** (Kuro)
   - Pengecoh: Nenek sebelah (The grandma next door); Petugas stasiun (The station staff); Miko (Miko)
3. Atum ikut festival sebagai apa? *(How is Atum taking part in the festival?)*
   - Benar: **Sebagai sukarelawan** (As a volunteer)
   - Pengecoh: Sebagai penjual (As a seller); Sebagai penonton (As a spectator); Sebagai penari (As a dancer)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: kapan festival di Kobe? *(Answer: when is the festival in Kobe?)*
- Contoh utama: <span lang="ja">こうべのおまつりは、来週です。</span>
- Juga diterima: <span lang="ja">じちかいの人によると、来週おまつりがあるそうです。</span>, <span lang="ja">かさは、あした返します。</span>

## `surat-k6`: Minggu yang sibuk

- **Setelah ujian:** Kobe Tahap 6 (Siaga) (stage 27); batas kosakata sampai unit `k4-u12`.
- **Pengirim:** Miko, dari Okayama. Kertas `miko`.
- **Judul Inggris:** A busy Sunday

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。ミコです。</span> | Halo. Saya Miko. | Hello. It is Miko. |
| 1 | <span lang="ja">この前の日曜日は、たいへんでしたね。朝からくさとりをさせられました。けっきょく、さんぽには行きませんでした。</span> | Hari Minggu kemarin repot sekali, ya. Dari pagi kita disuruh mencabut rumput. Akhirnya tidak jadi jalan-jalan. | Last Sunday was rough, right? We had to pull weeds from the morning. In the end, we never went for a walk. |
| 1 | <span lang="ja">きのうは、おかやまのカフェで、イベントのあとかたづけをさせられました。でも、店長はしんせつです。</span> | Kemarin, di kafe Okayama, saya disuruh beres-beres sesudah acara. Tetapi manajernya baik hati. | Yesterday, at the cafe in Okayama, I got stuck cleaning up after an event. But the manager is kind. |
| 2 | <span lang="ja">こうべでは、ぼうさいのくんれんがあったそうですね。私も、ペットボトルの水を買っておきました。</span> | Katanya di Kobe ada latihan siaga bencana, ya. Saya juga sudah membeli air botol untuk persiapan. | I hear there was a disaster drill in Kobe. I bought bottled water to be ready too. |
| 2 | <span lang="ja">クロさん、地震があったとしたら、どこへ逃げますか。またね。</span> | Kuro, seandainya ada gempa, kamu mau lari ke mana? Sampai nanti. | Kuro, if there were an earthquake, where would you go? See you. |
| 2 | <span lang="ja">ミコより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Kenapa mereka tidak jadi jalan-jalan hari Minggu? *(Why could they not go for a walk on Sunday?)*
   - Benar: **Disuruh mencabut rumput** (They had to pull weeds)
   - Pengecoh: Turun hujan (It rained); Ada gempa (There was an earthquake); Mereka kesiangan (They overslept)
2. Apa yang Miko disuruh kemarin di kafe? *(What did Miko get stuck with yesterday at the cafe?)*
   - Benar: **Beres-beres sesudah acara** (Cleaning up after an event)
   - Pengecoh: Membuat kue (Baking cakes); Mencuci piring (Washing dishes); Menyanyi (Singing)
3. Apa yang Miko siapkan? *(What did Miko get ready?)*
   - Benar: **Air botol** (Bottled water)
   - Pengecoh: Senter (A flashlight); Makanan darurat (Emergency food); Tas baru (A new bag)

**Balasan:** kerangka `ミコさんへ`. Petunjuk: Jawab: seandainya ada gempa, ke mana kamu lari? *(Answer: if there were an earthquake, where would you go?)*
- Contoh utama: <span lang="ja">ひなんじょへ逃げます。</span>
- Juga diterima: <span lang="ja">地震があったとしたら、ひなんじょへ行きます。</span>, <span lang="ja">つくえの下にかくれます。</span>

## `surat-k7`: Kitano dan puding

- **Setelah ujian:** Kobe Tahap 7 (Santai dengan Teman) (stage 28); batas kosakata sampai unit `k4-u14`.
- **Pengirim:** Ace, dari Hiroshima. Kertas `ace`.
- **Judul Inggris:** Kitano and pudding

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。エースです。</span> | Halo. Saya Ace. | Hello. It is Ace. |
| 1 | <span lang="ja">いじんかん、楽しかったね。いじんかんは、外国みたいな家だね。こうべらしい景色だね。</span> | Ijinkan seru, ya. Ijinkan itu rumah yang kayak di luar negeri. Pemandangannya khas Kobe, ya. | The ijinkan were fun. They are like houses from abroad. Such a Kobe view. |
| 1 | <span lang="ja">私は、じみな色のふくが好き。でも、クロさんのはでなふくも、おしゃれだね。</span> | Aku suka baju yang warnanya kalem. Tapi baju mencolokmu juga modis, ya. | I like clothes in plain colors. But your flashy outfit is stylish too. |
| 1 | <span lang="ja">隣のおばあさん、プリンが好きだっけ。</span> | Nenek sebelah suka puding, ya? | Does the grandma next door like pudding, again? |
| 2 | <span lang="ja">ひろしまは、もう冬みたいです。ちゅうかがいのぶたまん、食べに行こう。じゃ、またね。</span> | Hiroshima kayaknya sudah musim dingin. Ayo makan butaman di Pecinan. Sampai nanti, ya. | It already feels like winter in Hiroshima. Let us go eat butaman in Chinatown. Well, see you. |
| 2 | <span lang="ja">エースより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Menurut Ace, ijinkan itu rumah seperti apa? *(What does Ace say the ijinkan are like?)*
   - Benar: **Kayak rumah di luar negeri** (Like houses from abroad)
   - Pengecoh: Kayak kastel (Like a castle); Kayak kafe (Like a cafe); Kayak kuil (Like a shrine)
2. Ace suka baju seperti apa? *(What kind of clothes does Ace like?)*
   - Benar: **Yang warnanya kalem** (Plain colors)
   - Pengecoh: Yang mencolok (Flashy ones); Yang khas anak-anak (Childlike ones); Yang terkesan dewasa (Grown-up ones)
3. Ace mengajak Kuro makan apa? *(What does Ace invite Kuro to eat?)*
   - Benar: **Butaman di Pecinan** (Butaman in Chinatown)
   - Pengecoh: Puding (Pudding); Ramen (Ramen); Kue (Cake)

**Balasan:** kerangka `エースさんへ`. Petunjuk: Jawab: apakah nenek sebelah suka puding? *(Answer: does the grandma next door like pudding?)*
- Contoh utama: <span lang="ja">おばあさんは、プリンが好きです。</span>
- Juga diterima: <span lang="ja">うん、ぶたまん、食べに行こう。</span>, <span lang="ja">おばあさんは、プリンが好きだって。</span>

## `surat-k8`: Kota berikutnya

- **Setelah ujian:** Kobe Tahap 8 (Sampai Jumpa, Kobe) (stage 29); batas kosakata sampai unit `k4-u16`.
- **Pengirim:** Bersama, dari Okayama. Kertas `bersama`.
- **Judul Inggris:** The next town

| Lembar | Jepang | Indonesia | Inggris |
| --- | --- | --- | --- |
| 1 | <span lang="ja">クロさんへ</span> | Untuk Kuro | Dear Kuro |
| 1 | <span lang="ja">こんにちは。アトムとミコとエースとモチです。</span> | Halo. Kami Atum, Miko, Ace, dan Mochi. | Hello. It is Atum, Miko, Ace, and Mochi. |
| 1 | <span lang="ja">神戸の毎日は、あっという間でしたね。もうすぐ出発ですね。</span> | Hari-hari di Kobe berlalu cepat sekali, ya. Sebentar lagi kamu berangkat, ya. | Your days in Kobe went by in a flash. You are leaving soon, right? |
| 1 | <span lang="ja">お別れ会に、みんなで行けばよかったです。隣のおばあさんに、よろしく伝えてください。</span> | Seharusnya kami semua datang ke acara perpisahan. Tolong sampaikan salam kami ke nenek sebelah. | We all should have come to the farewell party. Please say hello to the grandma next door for us. |
| 1 | <span lang="ja">次の町でも、がんばってください。</span> | Di kota berikutnya juga, semangat, ya. | Keep it up in the next town too. |
| 2 | <span lang="ja">いろいろおせわになりました。また会いましょう。</span> | Terima kasih atas semuanya. Sampai bertemu lagi. | Thank you for everything. Let us meet again. |
| 2 | <span lang="ja">アトムとミコとエースとモチより</span> | Tanda tangan | Signature |

**Soal paham:**

1. Apa yang mereka sesali? *(What do they regret?)*
   - Benar: **Tidak datang ke acara perpisahan** (Not coming to the farewell party)
   - Pengecoh: Tidak ke pelabuhan (Not going to the harbor); Tidak mengirim kue (Not sending sweets); Tidak menulis surat (Not writing letters)
2. Mereka titip salam untuk siapa? *(Who do they send their regards to?)*
   - Benar: **Nenek sebelah** (The grandma next door)
   - Pengecoh: Agen properti (The real estate agent); Dokter (Doctor); Teman di kafe (A friend at the cafe)

**Balasan:** kerangka `アトムさんへ`. Petunjuk: Jawab: ucapkan terima kasih dan sampai jumpa. *(Answer: say thank you and see you again.)*
- Contoh utama: <span lang="ja">いろいろおせわになりました。また会いましょう。</span>
- Juga diterima: <span lang="ja">ありがとう。また会いましょう。</span>, <span lang="ja">なつやすみに、また神戸に戻ります。</span>
### Yang perlu diputuskan pemilik (Kobe)

1. **Tempat tinggal teman.** Usulan: Atum dan Ace di Hiroshima, Miko dan Mochi di Okayama, surat bersama dari Okayama. Alternatifnya semua di Fukuoka seperti surat Okayama; itu cukup mengganti `place` dan kata ひろしま atau おかやま di naskah.
2. **Ragam `surat-k7`.** Ace menulis santai (たのしかったね, だっけ, 行こう) karena Tahap 7 mengajarkan bahasa lisan. Kalau ingin semua surat sopan, kalimatnya diganti bentuk です.
3. **Isi yang sengaja disederhanakan karena kata belum dikenal:** 届きました, 乗りました, 返しました, 助かりました, 行けませんでした, dan させられて belum pernah muncul di pelajaran sampai unit batasnya, jadi kalimatnya diganti (misalnya "kue tidak sampai" ditulis 届かなかったそうですね, "sudah naik kereta gantung?" jadi "dari puncak terlihat apa?"). Tidak ada kata baru di surat Kobe.

Temuan di konten pelajaran (di luar B13, tidak diubah): kalimat `k4-u16` <span lang="ja">お別れ会の前に、よせがきを書いて起きます。</span> seharusnya 書いておきます (ておきます terbaca 起きます), dan `k4-u9` <span lang="ja">説明がわかり安かったです。</span> seharusnya わかりやすかった (やすい terbaca 安い).
