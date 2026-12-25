> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: `content/stories.json`.

# Naskah Cerita Okayama

Naskah 8 cerita bergambar untuk unit kedua tiap tahap Okayama (`docs/arsip/PRD_Tegami_atum.md` Bagian 5.3), ditulis 13 November 2026 dan **disetujui pilot** pada hari yang sama, dengan satu syarat: waktu dibangun (T9), arti setiap baris diambil dari terjemahan kalimat pelajarannya (gaya "Saya", "Anda", "Apakah" seperti 26 cerita lain dan kamus Inggris), bukan dari terjemahan santai di kolom Arti naskah ini. **Sumber datanya `tools/content-generator/tegami/cerita_okayama.py`**; dokumen ini hanya tampilan untuk dibaca dan ditinjau. Setelah disetujui, langkah T9 di `docs/arsip/Prompt_Sonnet_atum.md` menyalinnya ke `tools/content-generator/kota2/stories2.py`. Kalau naskah diubah, ubah berkas Python itu lalu jalankan:

```sh
python3 tools/content-generator/tegami/check_cerita.py
```

Pemeriksa itu memastikan setiap baris Jepang persis kalimat pelajaran yang sudah ada sampai unit cerita itu (jadi `said()` menemukannya dan rekamannya ada) dan butirnya sudah diajarkan, lalu memeriksa bentuk cerita (4 sampai 6 panel, 2 sampai 3 soal, latar, kucing, suasana hati, pakaian, pembicara tampil di panelnya, pilihan tidak kembar, nama kucing tidak ada di kalimat Jepang, terjemahan Inggris tidak bentrok dengan kamus yang sudah ada). Terakhir naskah dicoba lewat `story()` di `core.py`. Hasil saat ditulis: **0 masalah** di 8 cerita.

## Alur

Kucingmu tinggal sendiri di Okayama. Atum, Miko, Ace, dan Mochi tetap di Fukuoka, sama dengan surat Tegami (semua surat Okayama dikirim dari Fukuoka). Fukuoka hanya sejam lebih naik shinkansen, jadi mereka bergantian datang menengok. Kunjungannya mengikuti surat:

| Urutan | Kejadian |
| --- | --- |
| Cerita `k2-u2` | Ace menengok kota baru di minggu pertama. |
| `surat-o1` | Atum bertanya Okayama itu kota seperti apa dan apa yang bisa dimakan. |
| Cerita `k2-u4` | Atum menginap semalam, lalu pulang ke Fukuoka. |
| `surat-o2` | Miko: minggu depan ke Okayama bersama Ace. |
| Cerita `k2-u6` | Miko dan Ace datang, tapi Ace masuk angin dan rencana ke Kurashiki batal. |
| `surat-o3` | Ace: minggu depan ke Okayama lagi bersama Miko, ingin mencoba kibidango, ayo ke Kurashiki. |
| Cerita `k2-u8` | Ace dan Miko datang lagi: Kurashiki, kibidango, oleh-oleh untuk Atum dan Mochi. |
| `surat-o4` | Mochi menabung untuk perjalanan ke Okayama. |
| Cerita `k2-u10` | Mochi datang dengan tabungannya; kabar festival, toko ramen tutup, hujan. |
| `surat-o5`, `surat-o6` | Kabar dari Fukuoka. |
| Cerita `k2-u12` | Ace mampir setelah kucingmu kerja sampai jam sembilan; besoknya ke Korakuen. |
| Cerita `k2-u14` | Atum pura-pura jadi tamu supaya kucingmu bisa latihan bahasa hormat di penginapan. |
| `surat-o7` | Mochi kini kerja di hotel ("Silakan duduk" masih sulit), minggu depan ke Okayama. |
| Cerita `k2-u16` | Mochi membantu berkemas di hari terakhir dan mengantar ke stasiun. |
| `surat-o8` | Semua menunggu di Fukuoka. |

## Aturan yang dipakai

- Setiap baris Jepang diambil persis dari pelajaran sampai unit cerita itu, kebanyakan dari unit cerita itu sendiri (pola tahapnya), ditambah salam dasar dari Fukuoka dan Hiroshima. Kolom "Dari unit" menyebut asalnya. Kalimat ditampilkan dengan bentuk kanji yang berlaku di unit cerita (`render()`), jadi bisa berbeda sedikit dari teks di berkas data.
- Kalimat pelajaran Okayama Tahap 1 banyak yang berlatar Hiroshima (広島, 島, もみじまんじゅう). Cerita `k2-u2` tidak memakainya supaya tetap di Okayama.
- Kucing tidak saling menyebut nama dalam bahasa Jepang; nama hanya di narasi. Baris kucingmu berlabel Kamu.
- Pakaian hanya dari daftar yang ada: `koper` untuk tamu yang baru datang atau pergi, `celemek` untuk kucingmu saat kerja paruh waktu.
- Terjemahan Inggris pilihan soal mengikuti kamus yang sudah ada (misalnya "Jam sembilan" = "It's nine o'clock", "Tas" = "Bag").
- Pilihan pertama di setiap soal adalah jawaban benar; aplikasi mengacak urutannya.

## Ringkasan

| Unit | Judul | Teman yang tampil | Panel | Baris | Soal |
| --- | --- | --- | --- | --- | --- |
| `k2-u2` | Makan apa di Okayama? | Ace | 6 | 14 | 3 |
| `k2-u4` | Atum menginap | Atum | 5 | 11 | 3 |
| `k2-u6` | Ace masuk angin | Miko, Ace | 6 | 11 | 3 |
| `k2-u8` | Akhirnya ke Kurashiki | Ace, Miko | 6 | 14 | 3 |
| `k2-u10` | Kabar festival | Mochi | 6 | 12 | 3 |
| `k2-u12` | Hari kerja yang panjang | Ace | 5 | 10 | 3 |
| `k2-u14` | Latihan di penginapan | Atum | 5 | 10 | 3 |
| `k2-u16` | Pagi terakhir di Okayama | Mochi | 5 | 10 | 3 |

## `k2-u2`: Makan apa di Okayama?

- **Judul Inggris:** What can you eat in Okayama?
- **Tahap:** Okayama Tahap 1 (Jalan-jalan di Kota), unit Bisa atau Tidak.

**Panel 1** · latar `stasiun` · Ace (gembira, koper), Kamu (senang)

> Minggu pertama di Okayama. Ace datang dari Fukuoka untuk menengok kota barumu.  
> *Your first week in Okayama. Ace comes over from Fukuoka to check out your new town.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">こんにちは。元気ですか。</span> | Halo. Apa kabar? | `k1-u2` |
| Kamu | <span lang="ja">はい、元気です。</span> | Baik. | `k1-u2` |

**Panel 2** · latar `stasiun` · Ace (biasa, koper), Kamu (senang)

> Ace penasaran, sudah sejauh apa bahasa Jepang kucingmu.  
> *Ace is curious how far your cat's Japanese has come.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">かんじが読めますか。</span> | Kamu bisa baca kanji? | `k2-u2` |
| Kamu | <span lang="ja">少し読めます。</span> | Bisa sedikit. | `k2-u2` |
| Kamu | <span lang="ja">かんじはまだ書けません。</span> | Saya belum bisa menulis kanji. | `k2-u2` |

**Panel 3** · latar `stasiun` · Kamu (sedih), Ace (senang, koper)

> Di depan papan stasiun, kucingmu menyerah. Ace tertawa kecil.  
> *In front of the station board, your cat gives up. Ace chuckles.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">このかんじは読めません。</span> | Kanji ini tidak bisa saya baca. | `k2-u2` |
| Ace | <span lang="ja">だいじょうぶですよ。</span> | Tidak apa-apa kok. | `u11` |

**Panel 4** · latar `restoran` · Ace (biasa), Kamu (biasa)

> Perut mereka keroncongan. Sebagai juru masak, Ace ingin tahu kucingmu bisa makan apa.  
> *Their stomachs are rumbling. Being a cook, Ace wants to know what your cat can eat.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">すしが食べられますか。</span> | Kamu bisa makan sushi? | `k2-u2` |
| Kamu | <span lang="ja">はい、食べられます。</span> | Ya, bisa. | `k2-u2` |
| Kamu | <span lang="ja">からいものは食べられません。</span> | Saya tidak bisa makan makanan pedas. | `k2-u2` |

**Panel 5** · latar `restoran` · Kamu (biasa), Ace (senang)

> Ace menyodorkan satu piring. Kucingmu tidak makan daging babi, jadi bertanya dulu.  
> *Ace offers a plate. Your cat doesn't eat pork, so they ask first.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">これはぶたにくですか。</span> | Apakah ini daging babi? | `k2-u2` |
| Ace | <span lang="ja">いいえ、ぶたにくじゃないですよ。</span> | Bukan, ini bukan daging babi. | `k2-u2` |

**Panel 6** · latar `restoran` · Ace (gembira), Kamu (ngantuk)

> Ace terus memesan. Akhirnya kucingmu angkat tangan.  
> *Ace keeps ordering. In the end, your cat throws in the towel.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">よかったら、どうぞ。</span> | Kalau mau, silakan. | `k2-u2` |
| Kamu | <span lang="ja">もう食べられません。</span> | Saya sudah tidak sanggup makan lagi. | `k2-u2` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Apa yang belum bisa kucingmu lakukan? *(What can't your cat do yet?)*
   - Benar: **Menulis kanji** (Write kanji)
   - Pengecoh: Membaca sedikit kanji (Read a little kanji); Makan sushi (Eat sushi)
2. Makanan apa yang tidak bisa dimakan kucingmu? *(What food can't your cat eat?)*
   - Benar: **Makanan pedas** (Spicy food)
   - Pengecoh: Sushi (Sushi); Ikan (Fish)
3. Apakah makanan dari Ace itu daging babi? *(Is Ace's dish pork?)*
   - Benar: **Bukan** (No, it isn't)
   - Pengecoh: Ya, daging babi (Yes, it is pork); Ace tidak tahu (Ace doesn't know)

## `k2-u4`: Atum menginap

- **Judul Inggris:** Atum stays over
- **Tahap:** Okayama Tahap 2 (Sambil dan Juga), unit Keadaan Barang.

**Panel 1** · latar `rumah` · Kamu (senang), Atum (biasa)

> Atum menginap semalam di rumah baru kucingmu. Pagi ini mereka mau keliling Okayama.  
> *Atum spent the night at your cat's new place. This morning they're touring Okayama.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">じゅんびはもうできましたか。</span> | Persiapannya sudah beres? | `k2-u4` |
| Atum | <span lang="ja">はい、もうできました。</span> | Ya, sudah beres. | `k2-u4` |

**Panel 2** · latar `rumah` · Atum (biasa), Kamu (biasa)

> Seperti biasa, Atum si kepala stasiun memeriksa rumah sebelum berangkat.  
> *As always, Atum the stationmaster checks the house before they leave.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Atum | <span lang="ja">まどがあいていますか。</span> | Apakah jendelanya terbuka? | `k2-u4` |
| Kamu | <span lang="ja">いいえ、しまっています。</span> | Tidak, tertutup. | `k2-u4` |
| Kamu | <span lang="ja">でんきがけしてあります。</span> | Lampunya sudah dimatikan. | `k2-u4` |

**Panel 3** · latar `rumah` · Kamu (sedih), Atum (biasa)

> Di depan pintu, kucingmu tiba-tiba panik.  
> *At the door, your cat suddenly panics.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">かぎをなくしてしまいました。</span> | Kunci saya hilang. | `k2-u4` |
| Atum | <span lang="ja">かぎはつくえの上においてあります。</span> | Kuncinya sudah ditaruh di atas meja. | `k2-u4` |

**Panel 4** · latar `rumah` · Kamu (senang), Atum (senang)

> Ternyata semalam Atum menaruhnya di meja supaya tidak hilang.  
> *Turns out Atum put it on the desk last night so it would not get lost.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">ありがとうございます。たすかります。</span> | Terima kasih. Sangat membantu. | `k2-u1` |

**Panel 5** · latar `stasiun` · Atum (senang, koper), Kamu (senang)

> Sore harinya Atum pulang ke Fukuoka. Kursi keretanya sudah dia pesan sejak kemarin.  
> *That evening Atum heads back to Fukuoka. He booked his train seat yesterday.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">もうよやくしましたか。</span> | Sudah pesan? | `k2-u4` |
| Atum | <span lang="ja">はい、きのうよやくしておきました。</span> | Sudah, kemarin saya pesan duluan. | `k2-u4` |
| Atum | <span lang="ja">ありがとう。またね。</span> | Makasih. Sampai nanti. | `k1-u2` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Apakah jendelanya terbuka? *(Is the window open?)*
   - Benar: **Tidak, tertutup** (No, it's closed)
   - Pengecoh: Ya, terbuka (Yes, it's open); Jendelanya rusak (The window's broken)
2. Kuncinya ada di mana? *(Where is the key?)*
   - Benar: **Di atas meja** (On the desk)
   - Pengecoh: Di dalam tas (In the bag); Di kulkas (In the fridge)
3. Kapan Atum memesan kursi keretanya? *(When did Atum book his train seat?)*
   - Benar: **Kemarin** (Yesterday)
   - Pengecoh: Hari ini (Today); Besok (Tomorrow)

## `k2-u6`: Ace masuk angin

- **Judul Inggris:** Ace catches a cold
- **Tahap:** Okayama Tahap 3 (Rencana), unit Saran.

**Panel 1** · latar `stasiun` · Miko (senang, koper), Ace (biasa, koper), Kamu (gembira)

> Seperti janji di surat Miko, Miko dan Ace datang dari Fukuoka.  
> *Just as Miko's letter promised, Miko and Ace arrive from Fukuoka.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">こんにちは。元気ですか。</span> | Halo. Apa kabar? | `k1-u2` |
| Miko | <span lang="ja">はい、元気です。</span> | Baik. | `k1-u2` |

**Panel 2** · latar `rumah` · Miko (biasa), Kamu (senang), Ace (biasa)

> Malamnya mereka melihat prakiraan cuaca. Besok mereka ingin ke Kurashiki.  
> *That night they check the forecast. Tomorrow they want to go to Kurashiki.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Miko | <span lang="ja">あしたの天気はどうでしょう。</span> | Besok cuacanya bagaimana, ya? | `k2-u6` |
| Kamu | <span lang="ja">あしたははれるでしょう。</span> | Besok mungkin cerah. | `k2-u6` |

**Panel 3** · latar `rumah` · Ace (sedih), Kamu (biasa), Miko (biasa)

> Paginya langit cerah, tapi Ace tidak bisa bangun.  
> *The next morning the sky is clear, but Ace can't get up.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">どうしたんですか。</span> | Ada apa? | `k2-u1` |
| Ace | <span lang="ja">のどがいたいんです。</span> | Tenggorokan saya sakit. | `k2-u6` |
| Miko | <span lang="ja">かぜかもしれません。</span> | Mungkin masuk angin. | `k2-u6` |

**Panel 4** · latar `rumah` · Miko (biasa), Ace (sedih)

> Miko langsung memberi saran.  
> *Miko gives advice right away.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Miko | <span lang="ja">びょういんへ行ったほうがいいですよ。</span> | Sebaiknya kamu ke rumah sakit. | `k2-u6` |

**Panel 5** · latar `klinik` · Ace (sedih), Kamu (biasa)

> Di klinik, Ace bilang dia demam sejak kemarin. Kucingmu ikut menasihati.  
> *At the clinic, Ace says he's had a fever since yesterday. Your cat chimes in.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">きのうからねつがあるんです。</span> | Saya demam sejak kemarin. | `k2-u6` |
| Kamu | <span lang="ja">むりしないほうがいいです。</span> | Sebaiknya jangan memaksakan diri. | `k2-u6` |

**Panel 6** · latar `rumah` · Ace (ngantuk), Miko (biasa), Kamu (biasa)

> Kurashiki batal. Ace tidur seharian, dan Miko menjaganya.  
> *Kurashiki is off. Ace sleeps all day while Miko looks after him.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">おだいじに。</span> | Semoga lekas sembuh. | `k2-u6` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Menurut prakiraan, besok cuacanya bagaimana? *(What does the forecast say about tomorrow?)*
   - Benar: **Cerah** (Sunny)
   - Pengecoh: Hujan (Rainy); Turun salju (Snowy)
2. Bagian mana yang sakit pada Ace? *(What hurts for Ace?)*
   - Benar: **Tenggorokan** (The throat)
   - Pengecoh: Kepala (The head); Kaki (The leg)
3. Miko menyarankan Ace pergi ke mana? *(Where does Miko tell Ace to go?)*
   - Benar: **Ke rumah sakit** (To the hospital)
   - Pengecoh: Ke Kurashiki (To Kurashiki); Ke stasiun (To the station)

## `k2-u8`: Akhirnya ke Kurashiki

- **Judul Inggris:** Kurashiki at last
- **Tahap:** Okayama Tahap 4 (Kalau dan Supaya), unit Supaya.

**Panel 1** · latar `rumah` · Ace (gembira, koper), Miko (senang, koper), Kamu (senang)

> Ace sudah sehat. Seperti janji di suratnya, dia datang lagi bersama Miko.  
> *Ace is well again. Just as his letter said, he comes back with Miko.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">元気になりました。</span> | Saya sudah sehat lagi. | `u12` |
| Kamu | <span lang="ja">あしたくらしきへ行こうか。</span> | Besok ke Kurashiki, yuk? | `k2-u5` |
| Ace | <span lang="ja">うん、行こう。</span> | Iya, ayo. | `k2-u5` |

**Panel 2** · latar `rumah` · Miko (ngantuk), Kamu (biasa)

> Kali ini tidak boleh gagal. Semua bersiap dari malam.  
> *This time nothing can go wrong. Everyone gets ready the night before.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Miko | <span lang="ja">おくれないように、早くねます。</span> | Supaya tidak terlambat, saya tidur lebih awal. | `k2-u8` |
| Kamu | <span lang="ja">なくさないように、かぎをかばんに入れます。</span> | Supaya tidak hilang, kuncinya saya masukkan ke tas. | `k2-u8` |

**Panel 3** · latar `jalan` · Kamu (gembira), Ace (senang), Miko (biasa)

> Di jalan tua Kurashiki, kucingmu membaca papan toko dengan lancar.  
> *On Kurashiki's old street, your cat reads the shop signs with ease.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">かんじが読めるようになりました。</span> | Sekarang saya sudah bisa membaca kanji. | `k2-u8` |
| Ace | <span lang="ja">すごいですね。</span> | Hebat, ya. | `k2-u8` |
| Miko | <span lang="ja">いつから読めるようになったんですか。</span> | Sejak kapan kamu bisa membaca? | `k2-u8` |

**Panel 4** · latar `jalan` · Kamu (senang), Miko (senang)

> Kucingmu membagi rahasianya.  
> *Your cat shares the secret.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">日本語が話せるように、毎日れんしゅうしています。</span> | Supaya bisa bicara bahasa Jepang, saya berlatih setiap hari. | `k2-u8` |

**Panel 5** · latar `toko` · Ace (gembira), Kamu (senang)

> Di toko camilan, Ace akhirnya mencoba kibidango.  
> *At a snack shop, Ace finally tries kibidango.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">きびだんごを食べてみます。</span> | Saya coba makan kibidango. | `k2-u5` |
| Kamu | <span lang="ja">おいしいですか。</span> | Apakah enak? | `k1-u1` |
| Ace | <span lang="ja">はい、おいしいです。</span> | Ya, enak. | `k1-u1` |

**Panel 6** · latar `toko` · Miko (biasa), Kamu (senang), Ace (senang)

> Sebelum pulang, mereka memilih oleh-oleh untuk Atum dan Mochi di Fukuoka.  
> *Before heading home, they pick souvenirs for Atum and Mochi in Fukuoka.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Miko | <span lang="ja">おみやげは何がいいですか。</span> | Oleh-oleh apa yang bagus? | `k2-u7` |
| Kamu | <span lang="ja">おみやげなら、きびだんごがいいですよ。</span> | Kalau soal oleh-oleh, kibidango bagus. | `k2-u7` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kenapa Miko tidur lebih awal? *(Why does Miko go to bed early?)*
   - Benar: **Supaya tidak terlambat** (So she won't be late)
   - Pengecoh: Karena sakit (Because she's sick); Karena hujan (Because it is raining)
2. Apa yang sekarang sudah bisa kucingmu lakukan? *(What can your cat do now?)*
   - Benar: **Membaca kanji** (Read kanji)
   - Pengecoh: Berenang (Swim); Memakai komputer (Use a computer)
3. Oleh-oleh apa yang dipilih? *(What souvenir do they choose?)*
   - Benar: **Kibidango** (Kibidango)
   - Pengecoh: Persik (Peaches); Ramen (Ramen)

## `k2-u10`: Kabar festival

- **Judul Inggris:** Festival news
- **Tahap:** Okayama Tahap 5 (Kelihatannya), unit Katanya.

**Panel 1** · latar `stasiun` · Mochi (gembira, koper), Kamu (senang)

> Tabungan Mochi akhirnya cukup. Dia datang ke Okayama membawa oleh-oleh.  
> *Mochi finally saved enough. She comes to Okayama with a gift.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">おみやげです。どうぞ。</span> | Ini oleh-oleh. Silakan. | `u5` |
| Kamu | <span lang="ja">ありがとうございます。</span> | Terima kasih banyak. | `k1-u2` |

**Panel 2** · latar `stasiun` · Kamu (senang), Mochi (biasa, koper)

> Ada poster besar di stasiun. Kucingmu membacakannya.  
> *There is a big poster at the station. Your cat reads it out.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">来週、おまつりがあるそうです。</span> | Katanya minggu depan ada festival. | `k2-u10` |
| Mochi | <span lang="ja">へえ、ほんとうですか。</span> | Wah, benarkah? | `k2-u10` |
| Kamu | <span lang="ja">花火も見られるそうです。</span> | Katanya juga bisa lihat kembang api. | `k2-u10` |

**Panel 3** · latar `jalan` · Kamu (biasa), Mochi (senang)

> Sayangnya Mochi sudah pulang minggu depan. Malam ini mereka mencari makan.  
> *Sadly, Mochi will be gone by next week. Tonight they go looking for dinner.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">あの店のラーメンはおいしいらしいです。</span> | Kabarnya ramen di toko itu enak. | `k2-u10` |
| Mochi | <span lang="ja">じゃ、いっしょに行こうよ。</span> | Kalau begitu, ayo pergi bareng. | `k2-u10` |

**Panel 4** · latar `jalan` · Kamu (sedih), Mochi (sedih)

> Tapi lampu tokonya mati.  
> *But the shop's lights are off.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">店はしまっているみたいです。</span> | Kayaknya tokonya tutup. | `k2-u10` |
| Mochi | <span lang="ja">だれもいないようです。</span> | Sepertinya tidak ada orang. | `k2-u10` |

**Panel 5** · latar `rumah` · Mochi (biasa), Kamu (biasa)

> Mereka pulang dan memasak sendiri. Hujan turun, dan besok pun akan hujan.  
> *They go home and cook for themselves. It starts raining, and tomorrow will be rainy too.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">外は雨がふっているようです。</span> | Sepertinya di luar sedang hujan. | `k2-u10` |
| Mochi | <span lang="ja">天気よほうによると、あしたは雨だそうです。</span> | Menurut prakiraan cuaca, katanya besok hujan. | `k2-u10` |

**Panel 6** · latar `rumah` · Mochi (senang), Kamu (senang)

> Tidak ada ramen dan tidak ada festival. Tapi Mochi tetap tersenyum.  
> *No ramen and no festival. But Mochi is still smiling.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">雨でしたが、たのしかったです。</span> | Hujan, tetapi menyenangkan. | `u8b` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Menurut poster, minggu depan ada apa? *(According to the poster, what's on next week?)*
   - Benar: **Festival** (A festival)
   - Pengecoh: Konser (A concert); Pasar pagi (The morning market)
2. Kenapa mereka tidak jadi makan ramen? *(Why don't they end up eating ramen?)*
   - Benar: **Tokonya sepertinya tutup** (The shop seems closed)
   - Pengecoh: Ramennya terlalu mahal (The ramen is too expensive); Mochi sudah kenyang (Mochi is already full)
3. Menurut prakiraan cuaca, besok bagaimana? *(What does the forecast say about tomorrow?)*
   - Benar: **Hujan** (Rainy)
   - Pengecoh: Cerah (Sunny); Turun salju (Snowy)

## `k2-u12`: Hari kerja yang panjang

- **Judul Inggris:** A long workday
- **Tahap:** Okayama Tahap 6 (Dikenai dan Disuruh), unit Menyuruh dan Membiarkan.

**Panel 1** · latar `toko` · Ace (biasa, koper), Kamu (sedih, celemek)

> Kucingmu kerja paruh waktu di toko dekat stasiun. Ace mampir saat tokonya hampir tutup.  
> *Your cat works part-time at a shop near the station. Ace drops by just before closing.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">どうしたんですか。元気がないですね。</span> | Ada apa? Kamu kelihatan lesu. | `k2-u11` |
| Kamu | <span lang="ja">てんちょうは私に九時まではたらかせました。</span> | Manajer menyuruh saya kerja sampai jam sembilan. | `k2-u12` |
| Ace | <span lang="ja">それはたいへんでしたね。</span> | Wah, repot sekali, ya. | `k2-u11` |

**Panel 2** · latar `restoran` · Ace (senang), Kamu (senang)

> Lewat jam sembilan, mereka makan malam. Ace bersikeras mentraktir.  
> *After nine, they grab dinner. Ace insists on treating.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">ここは私にはらわせてください。</span> | Biar saya yang bayar. | `k2-u12` |
| Kamu | <span lang="ja">ありがとうございます。</span> | Terima kasih banyak. | `k1-u2` |

**Panel 3** · latar `restoran` · Ace (sedih), Kamu (biasa)

> Ace juga mengalami hari yang sial di kereta dari Fukuoka.  
> *Ace had an unlucky day too, on the train from Fukuoka.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">電車で足をふまれました。</span> | Kaki saya terinjak di kereta. | `k2-u11` |
| Kamu | <span lang="ja">だいじょうぶですか。</span> | Kamu tidak apa-apa? | `k1-u2` |

**Panel 4** · latar `rumah` · Kamu (gembira), Ace (senang)

> Kucingmu ingin menemani Ace besok, jadi dia minta izin libur. Manajernya bilang boleh!  
> *Your cat wants to show Ace around tomorrow, so they ask for a day off. The manager says yes!*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">あした休ませてもらえませんか。</span> | Bolehkah saya libur besok? | `k2-u12` |

**Panel 5** · latar `taman` · Ace (ngantuk), Kamu (senang)

> Besoknya mereka keliling taman Korakuen. Baru setengah jalan, Ace sudah lelah.  
> *The next day they stroll around Korakuen garden. Halfway through, Ace is already tired.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">少し休ませてください。</span> | Izinkan saya istirahat sebentar. | `k2-u12` |
| Kamu | <span lang="ja">いいですよ。ゆっくり休んでください。</span> | Boleh. Istirahatlah yang cukup. | `k2-u12` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Sampai jam berapa kucingmu disuruh bekerja? *(Until what time was your cat made to work?)*
   - Benar: **Jam sembilan** (It's nine o'clock)
   - Pengecoh: Jam lima (It's five o'clock); Jam sepuluh (It's ten o'clock)
2. Siapa yang membayar makan malam? *(Who pays for dinner?)*
   - Benar: **Ace** (Ace)
   - Pengecoh: Kucingmu (Your cat); Manajer toko (The shop manager)
3. Apa yang terjadi pada Ace di kereta? *(What happened to Ace on the train?)*
   - Benar: **Kakinya terinjak** (Someone stepped on his foot)
   - Pengecoh: Dompetnya dicuri (His wallet was stolen); Dia kehujanan (He got caught in the rain)

## `k2-u14`: Latihan di penginapan

- **Judul Inggris:** Practice at the inn
- **Tahap:** Okayama Tahap 7 (Sopan untuk Tamu), unit Bahasa Hormat.

**Panel 1** · latar `toko` · Kamu (senang, celemek), Atum (biasa, koper)

> Kucingmu mulai kerja di penginapan tradisional. Atum datang dari Fukuoka dan pura-pura jadi tamu untuk latihan.  
> *Your cat starts working at a traditional inn. Atum comes from Fukuoka and plays a guest for practice.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">いらっしゃいませ。どうぞお入りください。</span> | Selamat datang. Silakan masuk. | `k2-u14` |
| Atum | <span lang="ja">しつれいします。</span> | Permisi. | `k2-u14` |

**Panel 2** · latar `toko` · Kamu (biasa, celemek), Atum (biasa, koper)

> Pertama, tamu menulis nama di buku tamu.  
> *First, the guest writes their name in the guestbook.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">こちらでおまちください。</span> | Silakan tunggu di sini. | `k2-u14` |
| Kamu | <span lang="ja">お名前をお書きください。</span> | Silakan tulis nama Anda. | `k2-u14` |

**Panel 3** · latar `toko` · Kamu (senang, celemek), Atum (senang, koper)

> Lalu tamu dipersilakan duduk dan ditawari minuman.  
> *Then the guest is shown a seat and offered a drink.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">どうぞ、おかけください。</span> | Silakan duduk. | `k2-u14` |
| Kamu | <span lang="ja">コーヒーをめしあがりますか。</span> | Anda mau minum kopi? | `k2-u14` |
| Atum | <span lang="ja">ありがとうございます。いただきます。</span> | Terima kasih. Selamat makan. | `k2-u14` |

**Panel 4** · latar `toko` · Kamu (gembira, celemek), Atum (senang, koper)

> Terakhir, mengantar tamu ke kamar. Atum mengangguk puas.  
> *Last, taking the guest to the room. Atum nods, pleased.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">おへやへごあんないします。</span> | Saya antar ke kamar Anda. | `k2-u14` |

**Panel 5** · latar `toko` · Kamu (biasa, celemek), Atum (biasa, koper)

> Atum ingin berterima kasih kepada manajer penginapan, tapi manajernya sudah pulang.  
> *Atum wants to thank the inn's manager, but the manager has already gone home.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">てんちょうはお帰りになりました。</span> | Manajernya sudah pulang. | `k2-u14` |
| Atum | <span lang="ja">そうですか。じゃ、あしたもういちど来ます。</span> | Begitu, ya. Kalau begitu, besok saya datang sekali lagi. | `k2-u14` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Untuk apa Atum datang ke penginapan? *(Why does Atum come to the inn?)*
   - Benar: **Membantu kucingmu berlatih** (To help your cat practice)
   - Pengecoh: Bekerja di penginapan (To work at the inn); Bertemu teman lama (To meet an old friend)
2. Minuman apa yang ditawarkan kucingmu? *(What drink does your cat offer?)*
   - Benar: **Kopi** (Coffee)
   - Pengecoh: Teh (Tea); Air (Water)
3. Kapan Atum akan datang lagi? *(When will Atum come again?)*
   - Benar: **Besok** (Tomorrow)
   - Pengecoh: Minggu depan (Next week); Nanti malam (Tonight)

## `k2-u16`: Pagi terakhir di Okayama

- **Judul Inggris:** The last morning in Okayama
- **Tahap:** Okayama Tahap 8 (Sampai Jumpa, Okayama), unit Baru Saja.

**Panel 1** · latar `rumah` · Mochi (senang), Kamu (ngantuk)

> Hari terakhir di Okayama. Mochi datang lagi dari Fukuoka untuk membantu berkemas.  
> *The last day in Okayama. Mochi comes from Fukuoka again to help pack.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">じゅんびはもうできましたか。</span> | Persiapannya sudah beres? | `k2-u4` |
| Kamu | <span lang="ja">おきたばかりなので、まだねむいです。</span> | Saya baru bangun, jadi masih ngantuk. | `k2-u16` |

**Panel 2** · latar `rumah` · Mochi (gembira), Kamu (senang)

> Ternyata Mochi sudah mengemas semuanya. Sepatu baru kucingmu juga ikut masuk.  
> *Turns out Mochi has packed everything. Your cat's new shoes are in too.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">にもつはかばんに入れてあります。</span> | Barang-barangnya sudah dimasukkan ke tas. | `k2-u4` |
| Kamu | <span lang="ja">このくつは買ったばかりです。</span> | Sepatu ini baru saja saya beli. | `k2-u16` |

**Panel 3** · latar `jalan` · Kamu (senang, koper), Mochi (biasa)

> Di jalan ke stasiun, mereka mengenang Okayama.  
> *On the way to the station, they look back on Okayama.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">岡山にいるあいだに、いろいろな人に会いました。</span> | Selama di Okayama, saya bertemu banyak orang. | `k2-u16` |
| Mochi | <span lang="ja">岡山はしずかだし、きれいだし、好きです。</span> | Saya suka Okayama, tenang dan indah pula. | `k2-u3` |

**Panel 4** · latar `stasiun` · Mochi (biasa), Kamu (senang, koper)

> Mochi bertanya kota berikutnya. Kucingmu hanya tersenyum. Masih rahasia.  
> *Mochi asks about the next city. Your cat just smiles. It is still a secret.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">つぎはどこへ行くんですか。</span> | Berikutnya kamu mau ke mana? | `k2-u16` |

**Panel 5** · latar `stasiun` · Kamu (gembira, koper), Mochi (sedih)

> Keretanya datang. Saatnya berpamitan.  
> *The train pulls in. Time to say goodbye.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">いろいろおせわになりました。</span> | Terima kasih atas semua bantuannya. | `k2-u16` |
| Mochi | <span lang="ja">また会いましょう。</span> | Sampai jumpa lagi. | `k2-u16` |
| Mochi | <span lang="ja">気をつけて。</span> | Hati-hati di jalan. | `k2-u16` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kenapa kucingmu masih mengantuk? *(Why is your cat still sleepy?)*
   - Benar: **Baru saja bangun** (They just woke up)
   - Pengecoh: Baru saja makan (They just ate); Sedang demam (They have a fever)
2. Apa yang baru saja dibeli kucingmu? *(What did your cat just buy?)*
   - Benar: **Sepatu** (Shoes)
   - Pengecoh: Tas (Bag); Tiket (A ticket)
3. Kata Mochi, Okayama itu seperti apa? *(What does Mochi say Okayama is like?)*
   - Benar: **Tenang dan indah** (Quiet and pretty)
   - Pengecoh: Ramai dan mahal (Busy and expensive); Jauh dari stasiun (Far from the station)

## Yang perlu dinilai pemilik proyek

1. **Teman tetap di Fukuoka dan datang menengok.** Ini mengikuti surat, tapi berbeda dari obrolan Okayama (`kota2/chats2.py`), yang menampilkan kucing yang sama sebagai dokter, guru, atau manajer di Okayama, dan dari cerita Hiroshima, tempat mereka tinggal di Hiroshima. Kalau dunia yang lebih longgar lebih disukai, cerita bisa dibuat seolah mereka tinggal di Okayama, tapi surat perlu ikut disesuaikan.
2. **Hampir setiap cerita ada kunjungan.** Ace tampil 4 kali, Atum, Miko, dan Mochi masing-masing 2 kali. Kalau terasa terlalu sering, salah satu cerita bisa diganti kucingmu sendirian, tapi gelembungnya jadi monolog karena tidak ada kucing warga Okayama di daftar kucing cerita.
3. **Tempat tanpa latar khusus.** Penginapan memakai latar `toko` (sama dengan obrolan `k2-u14`), Kurashiki memakai `jalan`, Korakuen memakai `taman`. Di klinik (`k2-u6`) tidak ada dokter karena tidak ada kucing dokter; Ace bicara ke kucingmu.
4. **Kota berikutnya dirahasiakan** di cerita terakhir (Mochi bertanya, kucingmu hanya tersenyum), karena belum ada kalimat pelajaran untuk menjawabnya.
5. **Tempat data.** Prompt O2 menaruh naskah di `tegami/cerita_okayama.py`; PRD Bagian 5.3 menyebut `kota2/stories2.py`. Keduanya cocok dengan T9: T9 menyalin data ini ke `stories2.py` tanpa mengubah teksnya.
