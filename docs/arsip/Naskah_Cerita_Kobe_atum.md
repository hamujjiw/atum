> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: `content/stories.json`.

# Naskah Obrolan dan Cerita Kobe

Naskah 8 obrolan kucing (unit pertama tiap tahap) dan 8 cerita bergambar (unit kedua tiap tahap) untuk Kobe, sesuai ritme `docs/arsip/PRD_Tegami_atum.md` Bagian 5.3 dan `docs/arsip/Kurikulum_Kota4_atum.md` Bagian 6. Ditulis 14 November 2026 (B12a dan B12b), **menunggu persetujuan pemilik**. Sumber datanya:

- obrolan: `tools/content-generator/kota4/chats4.py`
- cerita: `tools/content-generator/tegami/cerita_kobe.py`

Dokumen ini hanya tampilan untuk dibaca dan ditinjau; versi ringkas untuk HP ada di artifact [Naskah Kobe](https://claude.ai/artifact/Sg4i9yQs9dZN4jr1Dqm3nG). Setelah disetujui, langkah B14 memasang obrolan ke `build.py` dan cerita lewat `kota4/stories4.py` (seperti `kota2/stories2.py`). Kalau naskah diubah, ubah berkas Python itu lalu jalankan:

```sh
python3 tools/content-generator/tegami/check_cerita.py
```

Pemeriksa itu kini mencakup cerita Okayama, cerita Kobe, dan obrolan Kobe. Setiap kalimat Jepang harus persis kalimat pelajaran sampai unit itu (jadi rekamannya sudah ada) dan butirnya sudah diajarkan; bentuk cerita diperiksa (4 sampai 6 panel, 2 sampai 3 soal, latar, kucing, suasana hati, pakaian, pilihan tidak kembar, terjemahan Inggris tidak bentrok dengan kamus), lalu naskah dicoba lewat `story()` dan `chat()` di `core.py`. Hasil saat ditulis: **0 masalah** di 8 cerita dan 8 obrolan Kobe.

## Alur

Kucingmu pindah dan tinggal sendiri di apartemen dekat pelabuhan Kobe. Tetangga sebelahnya seorang nenek (<span lang="ja">隣のおばあさん</span> atau <span lang="ja">となりのおばあさん</span> di kalimat Jepang, tanpa nama). Nenek tidak bicara karena bukan kucing cerita; ia hadir lewat narasi dan kalimat kucingmu: mengantar papan edaran, membawa kertas paket yang salah alamat, meminjamkan payung, mengajari resep nabe, dan mengadakan pesta perpisahan. Atum, Miko, Ace, dan Mochi bergantian datang menengok naik shinkansen, tanpa menyebut dari kota mana (lihat keputusan 1).

| Unit | Jenis | Kejadian |
| --- | --- | --- |
| `k4-u1` | Ngobrol | Hari pertama di apartemen; teman membantu pindahan; perabot dibeli minggu depan; memberi salam ke tetangga. |
| `k4-u2` | Cerita | Atum menginap; belajar aturan sampah; nenek sebelah mengantar papan edaran. |
| `k4-u3` | Ngobrol | Menitip paket ke tetangga lantai atas; ia juga membawakan apel. |
| `k4-u4` | Cerita | Kotak oleh-oleh Miko tak kunjung datang karena nomor kamarnya salah; nenek membawa kertas pemberitahuan; ambil di kantor pos. |
| `k4-u5` | Ngobrol | Teman menginap; kamu ketiduran dengan AC menyala dan jendela terbuka, minta selimut; sarapan selagi hangat; malam ini AC dimatikan. |
| `k4-u6` | Cerita | Kucingmu masuk angin; Ace mengantar ke klinik, tanpa suntikan; Ace memasak bubur. |
| `k4-u7` | Ngobrol | Mendaki Gunung Rokko untuk melihat pemandangan malam; kaki sampai sakit; puncak dan pemandangan malam Kobe. |
| `k4-u8` | Cerita | Jalan-jalan dengan Mochi; hujan badai tiba-tiba; Mochi takut petir; pelangi di atas pelabuhan. |
| `k4-u9` | Ngobrol | Membaca papan pengumuman balai warga: festival, jam, batas daftar; ikut bersama. |
| `k4-u10` | Cerita | Atum hampir ketinggalan kereta pulang: kesiangan, payung pinjaman nenek, jalan licin, bus tidak datang karena kecelakaan. |
| `k4-u11` | Ngobrol | Latihan siaga bencana di sekolah: lari ke sekolah, jangan pakai lift, "ini cuma latihan", jalan yang aman, turun lewat tangga. |
| `k4-u12` | Cerita | Minggu kerja bakti: kucingmu dan Miko disuruh mencabut rumput; akhirnya tidak jadi jalan-jalan. |
| `k4-u13` | Ngobrol | Bertemu teman lama di kafe, bahasa santai; ngopi dan janjian nonton film besok. |
| `k4-u14` | Cerita | Ace dan Kitano: rumah bergaya Barat, baling-baling ayam, baju warna cerah dan warna musim gugur, kue khas Kobe untuk nenek. |
| `k4-u15` | Ngobrol | Giliran masak nabe dengan resep nenek; isinya sayur dan daging; kamu memotong dagingnya. |
| `k4-u16` | Cerita | Album kenangan, pesta perpisahan dari nenek, surat dari teman-teman, menyesal belum melihat pelabuhan, pamit di stasiun. |

Surat `surat-k1` sampai `surat-k8` (B13) belum ditulis; surat boleh menyinggung kejadian di cerita tahap yang sama.

## Aturan yang dipakai

- **Revisi 5 Desember 2026:** setiap kata di obrolan dan cerita harus kata yang sudah diajarkan di Paw 1 sampai 84, bukan hanya di pelajaran lama (pemeriksa `check_paw_vocab` di `check_cerita.py`, hasil 0 masalah). Kalimat yang memakai kata di luar Paw (misalnya <span lang="ja">にじ</span>, <span lang="ja">よせがき</span>, <span lang="ja">ちゅうかがい</span>, <span lang="ja">ひなんじょ</span>) diganti; alur ceritanya tetap. Kata yang tidak ada di kalimat bisa tetap muncul di narasi Indonesia (misalnya pelangi dan baling-baling ayam).
- Kalimat Jepang sebagian besar diambil persis dari pelajaran sampai unit itu; kalimat baru (kolom Dari unit sama dengan unit cerita) hanya memakai kata Paw dan direkam lewat `npm run voice`. Kalimat ditampilkan dengan bentuk kanji yang berlaku di unitnya (`render()`).
- Arti kalimat diambil dari terjemahan kalimat pelajarannya (gaya "Saya", "Apakah"), sama dengan cerita lain. Narasi, pembuka, petunjuk, judul, dan soal ditulis baru dengan terjemahan Inggrisnya.
- Kucing tidak saling menyebut nama dalam bahasa Jepang; nama hanya di narasi. Baris kucingmu berlabel Kamu. Paling banyak tiga kucing per panel.
- Obrolan: satu tempat, satu peran lawan bicara, giliran saling menyambung; giliran berlabel ketik dijawab dengan mengetik dan hanya dikoreksi. Pengecoh selalu kalimat pelajaran juga.
- Tahap 6 (Siaga) hanya latihan dan persiapan; tidak ada cerita tentang korban atau gempa sungguhan.
- Pilihan pertama di setiap soal cerita adalah jawaban benar; aplikasi mengacak urutannya.

## Ringkasan

| Unit | Jenis | Judul atau tema | Siapa bicara | Panel atau giliran | Baris | Soal |
| --- | --- | --- | --- | --- | --- | --- |
| `k4-u1` | Ngobrol | Mulai Tinggal | Teman pembantu pindahan | 4 giliran | | |
| `k4-u2` | Cerita | Aturan sampah | Kamu, Atum | 6 panel | 12 | 3 |
| `k4-u3` | Ngobrol | Tolong, Ya | Tetangga lantai atas | 4 giliran | | |
| `k4-u4` | Cerita | Paket Miko | Kamu, Miko | 6 panel | 11 | 3 |
| `k4-u5` | Ngobrol | Selagi Masih | Teman yang menginap | 4 giliran | | |
| `k4-u6` | Cerita | Kucingmu masuk angin | Kamu, Ace | 6 panel | 12 | 3 |
| `k4-u7` | Ngobrol | Makin… Makin | Teman mendaki | 5 giliran | | |
| `k4-u8` | Cerita | Hujan tiba-tiba | Kamu, Mochi | 6 panel | 10 | 3 |
| `k4-u9` | Ngobrol | Tentang Itu | Sesama warga baru | 4 giliran | | |
| `k4-u10` | Cerita | Hampir ketinggalan | Kamu, Atum | 6 panel | 10 | 3 |
| `k4-u11` | Ngobrol | Kalau Terjadi | Petugas latihan (pakaian `petugas`) | 4 giliran | | |
| `k4-u12` | Cerita | Minggu kerja bakti | Kamu, Miko | 5 panel | 8 | 3 |
| `k4-u13` | Ngobrol | Bahasa Lisan | Teman lama | 4 giliran | | |
| `k4-u14` | Cerita | Jalan-jalan di Kitano | Kamu, Ace | 6 panel | 11 | 3 |
| `k4-u15` | Ngobrol | Sekalian dan Gantian | Teman di dapur | 4 giliran | | |
| `k4-u16` | Cerita | Sampai jumpa, Kobe | Kamu, Miko, Ace, Mochi (Atum tampil) | 6 panel | 12 | 3 |

## `k4-u1` Ngobrol: Mulai Tinggal

- **Tahap 1**, latar `rumah`.
- **Pembuka:** Hari pertama di apartemen barumu dekat pelabuhan Kobe. {nama} datang membantu pindahan.  
  *Your first day in your new apartment near Kobe port. {nama} came to help you move in.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 (ketik) | <span lang="ja">新しい町にもうなれましたか。</span><br>Apakah kamu sudah terbiasa dengan kota baru? | <span lang="ja">まだなれませんが、たのしいです。</span><br>Belum terbiasa, tapi menyenangkan. | <span lang="ja">けいやくは土曜日にすることになりました。</span> (Kontraknya jadi ditandatangani hari Sabtu.)<br><span lang="ja">やちんはいくらですか。</span> (Berapa sewanya?) | Kamu belum terbiasa, tapi senang. |
| 2 (ketik) | <span lang="ja">かぐがないので、ふべんです。</span><br>Tidak ada perabot, jadi tidak praktis. | <span lang="ja">かぐは来週買うことにしました。</span><br>Saya memutuskan membeli perabot minggu depan. | <span lang="ja">駅から遠いので、少しふべんです。</span> (Jauh dari stasiun, jadi agak tidak praktis.)<br><span lang="ja">ここにじゅうしょを書いてください。</span> (Tolong tulis alamatnya di sini.) | Kamu sudah memutuskan membeli perabot minggu depan. |
| 3 | <span lang="ja">きんじょにスーパーがあるので、べんりです。</span><br>Ada supermarket di dekat rumah, jadi praktis. | <span lang="ja">きんじょの人にあいさつに行くことにしました。</span><br>Saya memutuskan pergi memberi salam ke tetangga. | <span lang="ja">毎朝、六時におきることにしています。</span> (Saya membiasakan diri bangun jam enam setiap pagi.)<br><span lang="ja">しごとでこうべに行くことになりました。</span> (Karena pekerjaan, saya jadi pergi ke Kobe.) | Kamu memutuskan memberi salam ke tetangga hari ini. |
| 4 (ketik) | <span lang="ja">何かあったら、言ってくださいね。</span><br>Kalau ada apa-apa, bilang saja. | <span lang="ja">ありがとうございます。たすかります。</span><br>Terima kasih. Sangat membantu. | <span lang="ja">来年、引っ越すつもりです。</span> (Saya berniat pindah tahun depan.)<br><span lang="ja">となりの部屋に住むことになりました。</span> (Saya jadi tinggal di kamar sebelah.) | Kamu berterima kasih atas bantuannya. |

## `k4-u2` Cerita: Aturan sampah

- **Judul Inggris:** The trash rules
- **Tahap 1**, unit Aturan Rumah. Teman yang tampil: Atum.

**Panel 1** · latar `rumah` · Atum (gembira, koper), Kamu (senang)

> Seminggu setelah pindahan. Atum datang menginap dan membantu beres-beres.  
> *A week after the move. Atum comes to stay and help you tidy up.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Atum | <span lang="ja">燃えるごみはいつですか。</span> | Kapan jadwal sampah bakar? | `k4-u2` |
| Kamu | <span lang="ja">燃えるごみは月曜日と木曜日です。</span> | Sampah bakar dibuang hari Senin dan Kamis. | `k4-u2` |

**Panel 2** · latar `rumah` · Kamu (biasa), Atum (sedih)

> Atum mencampur botol dan kaleng di satu kantong. Kucingmu buru-buru menghentikannya.  
> *Atum tosses bottles and cans into one bag. Your cat quickly steps in.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">びんはしげんごみです。</span> | Botol kaca adalah sampah daur ulang. | `k4-u2` |
| Kamu | <span lang="ja">しげんごみは水曜日です。</span> | Sampah daur ulang dibuang hari Rabu. | `k4-u2` |

**Panel 3** · latar `rumah` · Atum (biasa), Kamu (biasa)

> Malam hari, Atum ingin cepat membuang sampah.  
> *At night, Atum wants to take the trash out right away.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Atum | <span lang="ja">夜、ごみを出してもいいですか。</span> | Apakah saya boleh mengeluarkan sampah malam hari? | `k4-u2` |
| Kamu | <span lang="ja">いいえ、朝出すことになっています。</span> | Tidak, aturannya dikeluarkan pagi hari. | `k4-u2` |

**Panel 4** · latar `rumah` · Atum (gembira), Kamu (sedih)

> Atum bernyanyi keras-keras. Kucingmu menunjuk dinding kamar nenek sebelah.  
> *Atum sings loudly. Your cat points at the wall of the grandma next door.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">夜は音にちゅういしてください。</span> | Malam hari tolong perhatikan suara. | `k4-u2` |
| Kamu | <span lang="ja">近所のめいわくにならないようにしています。</span> | Saya berusaha tidak mengganggu tetangga. | `k4-u2` |

**Panel 5** · latar `jalan` · Kamu (senang), Atum (ngantuk)

> Pagi-pagi, mereka membawa kantong sampah ke tempat buang di ujung jalan.  
> *Early in the morning, they carry the trash bags to the drop-off at the end of the street.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">ごみは朝八時までに出すことになっています。</span> | Aturannya, sampah dikeluarkan sebelum jam delapan pagi. | `k4-u2` |
| Atum | <span lang="ja">この町のごみのルールはむずかしいです。</span> | Aturan sampah di kota ini sulit. | `k4-u2` |

**Panel 6** · latar `rumah` · Kamu (biasa), Atum (biasa)

> Nenek sebelah mengantar papan edaran warga. Kucingmu menjelaskan ke Atum apa yang harus dilakukan.  
> *The grandma next door drops off the neighborhood notice board. Your cat explains to Atum what to do.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">かいらんばんを読むようにしています。</span> | Saya berusaha membaca papan edaran warga. | `k4-u2` |
| Kamu | <span lang="ja">かいらんばんは、読んだらとなりの家に持って行くことになっています。</span> | Aturannya, papan edaran dibawa ke rumah sebelah setelah dibaca. | `k4-u2` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kapan sampah bakar dibuang? *(When does burnable trash go out?)*
   - Benar: **Senin dan Kamis** (Monday and Thursday)
   - Pengecoh: Hari Rabu (Wednesday); Setiap malam (Every night)
2. Sampah dikeluarkan kapan? *(When is trash put out?)*
   - Benar: **Pagi, sebelum jam delapan** (In the morning, before eight)
   - Pengecoh: Malam hari (At night); Kapan saja (Any time)
3. Setelah dibaca, papan edaran dibawa ke mana? *(Where does the notice board go after reading it?)*
   - Benar: **Ke rumah sebelah** (To the house next door)
   - Pengecoh: Ke kantor kecamatan (To the ward office); Ke tempat sampah (To the trash)

## `k4-u3` Ngobrol: Tolong, Ya

- **Tahap 2**, latar `rumah`.
- **Pembuka:** Besok kamu pergi seharian. {nama}, tetangga di lantai atas, mampir ke kamarmu.  
  *Tomorrow you'll be out all day. {nama}, your upstairs neighbor, drops by your room.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 | <span lang="ja">どうしたんですか。</span><br>Ada apa? | <span lang="ja">るすのとき、にもつをあずかってもらいたいんですが。</span><br>Saya ingin minta tolong dititipi paket waktu saya tidak di rumah. | <span lang="ja">夜、テレビの音がうるさいです。</span> (Malam hari suara TV-nya berisik.)<br><span lang="ja">ちゅうしゃじょうはどこですか。</span> (Di mana tempat parkirnya?) | Besok ada paket datang, padahal kamu tidak di rumah. |
| 2 (ketik) | <span lang="ja">たくはいびんは何時に来ますか。</span><br>Paketnya datang jam berapa? | <span lang="ja">三時です。</span><br>Jam tiga. | <span lang="ja">あしたはるすです。</span> (Besok saya tidak di rumah.)<br><span lang="ja">はい、伝えます。</span> (Ya, nanti saya sampaikan.) | Paketnya datang jam tiga. |
| 3 (ketik) | <span lang="ja">いいですよ。あずかります。</span><br>Boleh. Saya simpankan. | <span lang="ja">ありがとうございます。たすかります。</span><br>Terima kasih. Sangat membantu. | <span lang="ja">うるさくしないでください。</span> (Tolong jangan berisik.)<br><span lang="ja">じてんしゃを貸してもらいたいんですが。</span> (Saya ingin minta tolong dipinjami sepeda.) | Dia mau menyimpankan paketmu. |
| 4 (ketik) | <span lang="ja">りんごをたくさんもらったので、おすそわけです。</span><br>Saya dapat banyak apel, jadi ini untuk berbagi. | <span lang="ja">ありがとうございます。</span><br>Terima kasih. | <span lang="ja">ここにじてんしゃをおかないでほしいです。</span> (Saya ingin sepeda tidak ditaruh di sini.)<br><span lang="ja">テレビの音を小さくしてほしいです。</span> (Saya ingin suara TV-nya dikecilkan.) | Dia juga membawakan apel untukmu. |

## `k4-u4` Cerita: Paket Miko

- **Judul Inggris:** Miko's package
- **Tahap 2**, unit Pasti Begitu. Teman yang tampil: Miko.

**Panel 1** · latar `rumah` · Miko (senang, koper), Kamu (senang)

> Miko datang menengok. Kemarin ia mengirim sekotak oleh-oleh lewat pos supaya tidak repot membawanya.  
> *Miko comes to visit. Yesterday Miko mailed a box of gifts to travel light.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Miko | <span lang="ja">きのう送ったから、今日届くはずです。</span> | Saya mengirimnya kemarin, jadi seharusnya sampai hari ini. | `k4-u4` |
| Kamu | <span lang="ja">荷物がまだ届きません。</span> | Paketnya belum sampai juga. | `k4-u4` |

**Panel 2** · latar `rumah` · Kamu (biasa), Miko (biasa)

> Sore tiba, kotaknya tetap belum datang.  
> *Evening comes, and the box still has not arrived.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">あしたは届くでしょう。</span> | Besok mungkin sampai. | `k4-u4` |
| Miko | <span lang="ja">たしか、きのう送ったはずです。</span> | Kalau tidak salah, saya sudah mengirimnya kemarin. | `k4-u4` |

**Panel 3** · latar `rumah` · Kamu (sedih), Miko (gembira)

> Kucingmu curiga ada yang salah, tapi Miko yakin sekali.  
> *Your cat suspects something went wrong, but Miko is very sure.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">住所が違うかもしれません。</span> | Mungkin alamatnya salah. | `k4-u4` |
| Miko | <span lang="ja">住所が違うはずがありません。</span> | Tidak mungkin alamatnya salah. | `k4-u4` |

**Panel 4** · latar `rumah` · Kamu (senang), Miko (sedih)

> Paginya nenek sebelah mengetuk pintu. Kertas pemberitahuan kiriman tertempel di pintunya, karena Miko menulis nomor kamar yang salah.  
> *The next morning, the grandma next door knocks. A delivery notice was stuck on her door, because Miko wrote the wrong room number.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">だから、届かなかったわけです。</span> | Pantas saja tidak sampai. | `k4-u4` |
| Miko | <span lang="ja">住所が違ったから、届かなかったわけです。</span> | Alamatnya salah, makanya tidak sampai. | `k4-u4` |

**Panel 5** · latar `jalan` · Kamu (biasa), Miko (biasa)

> Mereka berangkat ke kantor pos membawa kertas itu.  
> *They head to the post office with the notice.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">ふざいひょうを持って、ゆうびんきょくに行きます。</span> | Saya pergi ke kantor pos membawa kertas pemberitahuan. | `k4-u4` |
| Miko | <span lang="ja">ゆうびんきょくは九時に開くはずです。</span> | Kantor pos seharusnya buka jam sembilan. | `k4-u4` |

**Panel 6** · latar `toko` · Kamu (gembira), Miko (senang)

> Kotak oleh-oleh akhirnya di tangan. Sebagian isinya untuk nenek sebelah.  
> *The gift box is finally in their paws. Some of it is for the grandma next door.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">おばあさんにおれいを言いたいです。</span> | Saya ingin berterima kasih ke nenek. | `k4-u3` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kenapa kotak Miko tidak sampai? *(Why didn't Miko's box arrive?)*
   - Benar: **Nomor kamarnya salah** (The room number was wrong)
   - Pengecoh: Kantor pos tutup (The post office was closed); Miko lupa mengirimnya (Miko forgot to send it)
2. Siapa yang membawa kertas pemberitahuan? *(Who brought the delivery notice?)*
   - Benar: **Nenek sebelah** (The grandma next door)
   - Pengecoh: Miko (Miko); Petugas pos (The mail carrier)
3. Menurut Miko, kantor pos buka jam berapa? *(What time does Miko think the post office opens?)*
   - Benar: **Jam sembilan** (It's nine o'clock)
   - Pengecoh: Jam enam (It's six o'clock); Jam delapan (It's eight o'clock)

## `k4-u5` Ngobrol: Selagi Masih

- **Tahap 3**, latar `rumah`.
- **Pembuka:** {nama} menginap di apartemenmu. Pagi ini kamu bangun kedinginan.  
  *{nama} stayed over at your apartment. This morning you woke up cold.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 | <span lang="ja">どうしたんですか。</span><br>Ada apa? | <span lang="ja">エアコンを付けたまま寝てしまいました。</span><br>Saya ketiduran dengan AC masih menyala. | <span lang="ja">ふとんで寝るのが好きです。</span> (Saya suka tidur di futon.)<br><span lang="ja">寝るまえに、おふろに入ります。</span> (Sebelum tidur, saya mandi berendam.) | Semalam kamu ketiduran dengan AC masih menyala. |
| 2 (ketik) | <span lang="ja">窓があけっぱなしでした。</span><br>Jendelanya dibiarkan terbuka. | <span lang="ja">さむいから、もうふを貸してください。</span><br>Dingin, tolong pinjami saya selimut. | <span lang="ja">電気を付けてください。</span> (Tolong nyalakan lampunya.)<br><span lang="ja">冷たい水が飲みたいです。</span> (Saya ingin minum air dingin.) | Kamu kedinginan dan butuh selimut. |
| 3 (ketik) | <span lang="ja">温かいうちに食べてください。</span><br>Silakan dimakan selagi hangat. | <span lang="ja">ありがとうございます。いただきます。</span><br>Terima kasih. Selamat makan. | <span lang="ja">エアコンが付けっぱなしです。</span> (AC-nya dibiarkan menyala terus.)<br><span lang="ja">エアコンを消してから寝ました。</span> (Saya mematikan AC dulu, lalu tidur.) | Dia sudah membuat sarapan, masih hangat. |
| 4 | <span lang="ja">今夜は、エアコンを消して寝ましょう。</span><br>Malam ini ayo tidur dengan AC dimatikan. | <span lang="ja">いいですね。そうしましょう。</span><br>Boleh. Begitu saja. | <span lang="ja">ふとんで寝るのが好きです。</span> (Saya suka tidur di futon.)<br><span lang="ja">ごはんが冷たくなってしまいました。</span> (Nasinya sudah jadi dingin.) | Kamu setuju. |

## `k4-u6` Cerita: Kucingmu masuk angin

- **Judul Inggris:** Your cat catches a cold
- **Tahap 3**, unit Di Klinik. Teman yang tampil: Ace.

**Panel 1** · latar `rumah` · Ace (biasa, koper), Kamu (sedih)

> Ace datang menengok, tapi kucingmu masih meringkuk di futon.  
> *Ace comes to visit, but your cat is still curled up in the futon.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">ぐあいはどうですか。</span> | Bagaimana keadaanmu? | `k4-u6` |
| Kamu | <span lang="ja">きのうからぐあいがよくないんです。</span> | Sejak kemarin saya kurang enak badan. | `k4-u6` |

**Panel 2** · latar `rumah` · Kamu (sedih), Ace (sedih)

> Badannya panas, dan sejak kemarin ia hampir tidak makan.  
> *Your cat feels hot, and has barely eaten since yesterday.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">熱があって、体が痛いです。</span> | Saya demam dan badan saya sakit. | `k4-u6` |
| Kamu | <span lang="ja">きのうはあまり食べていません。</span> | Kemarin saya tidak banyak makan. | `k4-u6` |

**Panel 3** · latar `klinik` · Ace (senang), Kamu (sedih)

> Ace mengantar ke klinik dekat stasiun. Di ruang tunggu, Ace menggoda kucingmu.  
> *Ace takes your cat to a clinic near the station. In the waiting room, Ace teases your cat.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">今日はちゅうしゃをしますか。</span> | Apakah hari ini ada suntikan? | `k4-u6` |
| Kamu | <span lang="ja">ちゅうしゃはきらいです。</span> | Saya tidak suka disuntik. | `k4-u6` |

**Panel 4** · latar `klinik` · Kamu (senang), Ace (biasa)

> Untungnya tidak ada suntikan. Dokter memberi resep dan satu pesan.  
> *Luckily, no shot. The doctor gives a prescription and one instruction.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">しょほうせんをもらいました。</span> | Saya menerima resep. | `k4-u6` |
| Kamu | <span lang="ja">医者に、寝るまえに薬を飲むように言われました。</span> | Dokter bilang saya harus minum obat sebelum tidur. | `k4-u6` |

**Panel 5** · latar `rumah` · Kamu (ngantuk), Ace (biasa, celemek)

> Ace memasak bubur, sementara kucingmu kerjanya cuma tidur.  
> *Ace cooks porridge, while all your cat does is sleep.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">かぜで、きのうから寝てばかりいます。</span> | Karena flu, sejak kemarin saya tidur terus. | `k4-u6` |
| Ace | <span lang="ja">ゆっくり休んだら、なおりますよ。</span> | Kalau istirahat yang cukup, nanti sembuh. | `k4-u6` |

**Panel 6** · latar `rumah` · Ace (senang), Kamu (gembira)

> Beberapa hari kemudian, kucingmu sudah bisa bangun.  
> *A few days later, your cat is back on their feet.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">かぜはもうなおりましたか。</span> | Apakah flumu sudah sembuh? | `k4-u6` |
| Kamu | <span lang="ja">ちゅうしゃをしないで、薬だけでなおりました。</span> | Saya sembuh hanya dengan obat, tanpa disuntik. | `k4-u6` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kapan kucingmu harus minum obat? *(When does your cat have to take the medicine?)*
   - Benar: **Sebelum tidur** (Before bed)
   - Pengecoh: Sebelum sarapan (Before breakfast); Setelah mandi (After a bath)
2. Apakah kucingmu disuntik? *(Did your cat get a shot?)*
   - Benar: **Tidak, hanya obat** (No, just medicine)
   - Pengecoh: Ya, satu kali (Yes, once); Ya, setiap hari (Yes, every day)
3. Apa yang dilakukan Ace di rumah? *(What does Ace do at home?)*
   - Benar: **Memasak bubur** (Cooking porridge)
   - Pengecoh: Tidur terus (Sleeping all day); Pergi ke klinik sendiri (Going to the clinic alone)

## `k4-u7` Ngobrol: Makin… Makin

- **Tahap 4**, latar `taman`.
- **Pembuka:** Akhir pekan. Kamu dan {nama} berdiri di kaki Gunung Rokko.  
  *It's the weekend. You and {nama} stand at the foot of Mount Rokko.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 (ketik) | <span lang="ja">夜景を見に行きましょう。</span><br>Ayo pergi melihat pemandangan malam. | <span lang="ja">ええ、いいですね。</span><br>Ya, boleh juga. | <span lang="ja">二つのねだんをくらべました。</span> (Saya membandingkan dua harganya.)<br><span lang="ja">バスは電車ほどはやくありません。</span> (Bus tidak secepat kereta.) | Kamu mau ikut. |
| 2 | <span lang="ja">歩けば歩くほど、つかれます。</span><br>Makin jauh berjalan, makin capek. | <span lang="ja">たくさん登って、足が痛いほどです。</span><br>Saya banyak mendaki, sampai-sampai kaki saya sakit. | <span lang="ja">山の上はすずしいですね。</span> (Di atas gunung sejuk, ya.)<br><span lang="ja">安ければ安いほど、いいです。</span> (Makin murah, makin bagus.) | Kakimu sampai sakit. |
| 3 | <span lang="ja">ちょうじょうまで、もう少しです。</span><br>Sedikit lagi sampai puncak. | <span lang="ja">もっと上まで登りたいです。</span><br>Saya ingin mendaki lebih tinggi lagi. | <span lang="ja">二つのねだんをくらべました。</span> (Saya membandingkan dua harganya.)<br><span lang="ja">安ければ安いほど、いいです。</span> (Makin murah, makin bagus.) | Kamu masih semangat naik. |
| 4 | <span lang="ja">おつかれさまです。ちょうじょうにつきましたよ。</span><br>Capek, ya. Kita sudah sampai di puncak. | <span lang="ja">ろっこうさんからの景色は、ほんとうにきれいですね。</span><br>Pemandangan dari Gunung Rokko benar-benar indah, ya. | <span lang="ja">バスは電車ほどはやくありません。</span> (Bus tidak secepat kereta.)<br><span lang="ja">きのうとくらべて、今日はずっと寒いです。</span> (Dibandingkan kemarin, hari ini jauh lebih dingin.) | Pemandangan dari puncak indah sekali. |
| 5 | <span lang="ja">こうべと広島をくらべると、どちらが好きですか。</span><br>Kalau dibandingkan, kamu lebih suka Kobe atau Hiroshima? | <span lang="ja">こうべの夜景ほどきれいな景色はありません。</span><br>Tidak ada pemandangan seindah pemandangan malam Kobe. | <span lang="ja">山の上は、下よりずっと寒いです。</span> (Di atas gunung jauh lebih dingin daripada di bawah.)<br><span lang="ja">安ければ安いほど、いいです。</span> (Makin murah, makin bagus.) | Menurutmu pemandangan malam Kobe tidak ada tandingannya. |

## `k4-u8` Cerita: Hujan tiba-tiba

- **Judul Inggris:** Sudden rain
- **Tahap 4**, unit Mulai dan Terus. Teman yang tampil: Mochi.

**Panel 1** · latar `jalan` · Mochi (gembira, koper), Kamu (senang)

> Mochi datang dan mereka jalan-jalan di dekat pelabuhan. Langit masih cerah.  
> *Mochi comes over, and they take a walk near the port. The sky is still clear.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">今日は空がとてもきれいです。</span> | Hari ini langitnya indah sekali. | `k4-u8` |

**Panel 2** · latar `jalan` · Kamu (biasa), Mochi (biasa)

> Tidak lama kemudian, awan hitam datang dari laut.  
> *Before long, dark clouds roll in from the sea.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">空がだんだん暗くなってきました。</span> | Langitnya makin lama makin gelap. | `k4-u8` |
| Mochi | <span lang="ja">あらしが来るので、早く帰りましょう。</span> | Badai akan datang, jadi ayo cepat pulang. | `k4-u8` |

**Panel 3** · latar `jalan` · Kamu (sedih), Mochi (sedih)

> Terlambat. Hujan turun dan petir menggelegar.  
> *Too late. The rain pours and thunder booms.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">急に雨がふりだしました。</span> | Tiba-tiba hujan turun. | `k4-u8` |
| Mochi | <span lang="ja">かみなりの音が大きいです。</span> | Suara petirnya keras. | `k4-u8` |

**Panel 4** · latar `rumah` · Mochi (sedih), Kamu (senang)

> Basah kuyup, mereka sampai di apartemen. Mochi bersembunyi di balik selimut.  
> *Soaked, they reach the apartment. Mochi hides under a blanket.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">ねこは、かみなりがきらいです。</span> | Kucing tidak suka petir. | `k4-u8` |
| Kamu | <span lang="ja">あらしのときは、家にいましょう。</span> | Kalau ada badai, ayo di rumah saja. | `k4-u8` |

**Panel 5** · latar `rumah` · Kamu (biasa), Mochi (biasa)

> Mereka minum teh sambil menunggu.  
> *They drink tea while they wait.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">おちゃを飲みながら、まちましょう。</span> | Ayo menunggu sambil minum teh. | `k4-u8` |

**Panel 6** · latar `jalan` · Mochi (gembira), Kamu (gembira)

> Sore itu hujan berhenti. Di atas pelabuhan muncul pelangi.  
> *That afternoon the rain stops. A rainbow appears above the port.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Mochi | <span lang="ja">見て、空がきれいですよ。</span> | Lihat, langitnya indah. | `k4-u8` |
| Kamu | <span lang="ja">ほんとうに、きれいですね。</span> | Benar-benar indah, ya. | `k4-u8` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Apa yang terjadi waktu mereka jalan-jalan? *(What happened during their walk?)*
   - Benar: **Tiba-tiba hujan turun** (Suddenly it started to rain)
   - Pengecoh: Salju turun (It snowed); Kereta berhenti (The trains stopped)
2. Siapa yang bersembunyi karena petir? *(Who hid because of the thunder?)*
   - Benar: **Mochi** (Mochi)
   - Pengecoh: Kucingmu (Your cat); Nenek sebelah (The grandma next door)
3. Seperti apa langit setelah hujan berhenti? *(What was the sky like after the rain stopped?)*
   - Benar: **Indah** (Beautiful)
   - Pengecoh: Makin gelap (Getting darker); Ada topan (A typhoon came)

## `k4-u9` Ngobrol: Tentang Itu

- **Tahap 5**, latar `sekolah`.
- **Pembuka:** Kamu dan {nama}, sesama warga baru, berdiri di depan papan pengumuman balai warga.  
  *You and {nama}, both new in the neighborhood, stand in front of the community hall's notice board.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 | <span lang="ja">けいじばんのお知らせを見てください。</span><br>Tolong lihat pengumuman di papan pengumuman. | <span lang="ja">じちかいの人によると、来週おまつりがあるそうです。</span><br>Menurut orang perkumpulan warga, katanya minggu depan ada festival. | <span lang="ja">じちかいに入りました。</span> (Saya bergabung dengan perkumpulan warga.)<br><span lang="ja">こうべの地図を買いました。</span> (Saya membeli peta Kobe.) | Kata pengurus warga, minggu depan ada festival. |
| 2 (ketik) | <span lang="ja">イベントは何時からですか。</span><br>Acaranya mulai jam berapa? | <span lang="ja">お知らせによると、イベントは十時に始まるそうです。</span><br>Menurut pengumuman, katanya acaranya mulai jam sepuluh. | <span lang="ja">けいじばんは、駅の前にあります。</span> (Papan pengumumannya ada di depan stasiun.)<br><span lang="ja">もう一度説明してください。</span> (Tolong jelaskan sekali lagi.) | Menurut pengumuman, acaranya mulai jam sepuluh. |
| 3 (ketik) | <span lang="ja">しめきりはいつですか。</span><br>Batas waktunya kapan? | <span lang="ja">お知らせによると、しめきりは金曜日だそうです。</span><br>Menurut pengumuman, katanya batas waktunya hari Jumat. | <span lang="ja">しめきりの前に、出してください。</span> (Tolong serahkan sebelum batas waktu.)<br><span lang="ja">お知らせによると、あしたは水が出ないそうです。</span> (Menurut pengumuman, katanya besok air tidak mengalir.) | Di pengumuman tertulis batasnya hari Jumat. |
| 4 (ketik) | <span lang="ja">いっしょにさんかしませんか。</span><br>Mau ikut bersama? | <span lang="ja">私も、さんかしたいです。</span><br>Saya juga mau ikut. | <span lang="ja">人によって、考えが違います。</span> (Pendapat tiap orang berbeda-beda.)<br><span lang="ja">けいじばんは、駅の前にあります。</span> (Papan pengumumannya ada di depan stasiun.) | Kamu juga mau ikut. |

## `k4-u10` Cerita: Hampir ketinggalan

- **Judul Inggris:** Almost missed it
- **Tahap 5**, unit Karena Siapa. Teman yang tampil: Atum.

**Panel 1** · latar `rumah` · Kamu (sedih), Atum (ngantuk, koper)

> Atum menginap dua malam dan pagi ini harus pulang. Mereka berdua kesiangan.  
> *Atum stayed two nights and has to head home this morning. They both overslept.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">今日は、ねぼうしてしまいました。</span> | Hari ini saya kesiangan. | `k4-u10` |
| Atum | <span lang="ja">急げば、間に合います。</span> | Kalau bergegas, masih sempat. | `k4-u10` |

**Panel 2** · latar `jalan` · Kamu (senang), Atum (biasa, koper)

> Di luar hujan. Nenek sebelah melihat mereka tanpa payung dan meminjamkan payungnya.  
> *It is raining outside. The grandma next door sees them without an umbrella and lends hers.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">助かった。ありがとう。</span> | Untung banget. Makasih. | `k4-u10` |

**Panel 3** · latar `jalan` · Atum (sedih, koper), Kamu (biasa)

> Jalanan licin. Atum hampir terpeleset di penyeberangan.  
> *The road is slippery. Atum almost slips at the crosswalk.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Atum | <span lang="ja">ゆっくり行きましょう。</span> | Ayo jalan pelan-pelan. | `k4-u10` |
| Kamu | <span lang="ja">気をつけてください。</span> | Hati-hati, ya. | `k4-u10` |

**Panel 4** · latar `jalan` · Kamu (sedih), Atum (sedih, koper)

> Bus tidak juga datang. Ada kecelakaan di depan stasiun.  
> *The bus still has not come. There was an accident in front of the station.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">バスが来ません。</span> | Busnya tidak datang. | `k4-u10` |
| Atum | <span lang="ja">駅の前で事故がありました。</span> | Ada kecelakaan di depan stasiun. | `k4-u10` |

**Panel 5** · latar `stasiun` · Atum (gembira, koper), Kamu (senang)

> Mereka berlari ke stasiun. Pintu kereta menutup tepat setelah Atum masuk.  
> *They run to the station. The train doors close right after Atum gets in.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Atum | <span lang="ja">間に合って、ほっとしました。</span> | Saya lega karena sempat tepat waktu. | `k4-u10` |
| Kamu | <span lang="ja">もう少しで、電車に遅れるところでした。</span> | Hampir saja ketinggalan kereta. | `k4-u10` |

**Panel 6** · latar `stasiun` · Kamu (senang)

> Sendirian di peron, kucingmu memegang payung pinjaman itu.  
> *Alone on the platform, your cat holds the borrowed umbrella.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">隣の人のおかげで、とても助かります。</span> | Berkat tetangga sebelah, saya sangat terbantu. | `k4-u10` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kenapa busnya tidak datang? *(Why didn't the bus come?)*
   - Benar: **Ada kecelakaan di depan stasiun** (There was an accident in front of the station)
   - Pengecoh: Salju turun (It snowed); Hari ini libur (Today is a day off)
2. Siapa yang meminjamkan payung? *(Who lent them an umbrella?)*
   - Benar: **Nenek sebelah** (The grandma next door)
   - Pengecoh: Atum (Atum); Petugas stasiun (The station staff)
3. Apakah Atum ketinggalan kereta? *(Did Atum miss the train?)*
   - Benar: **Tidak, pas-pasan** (No, just barely made it)
   - Pengecoh: Ya, ketinggalan (Yes, missed it); Keretanya batal (The train was canceled)

## `k4-u11` Ngobrol: Kalau Terjadi

- **Tahap 6**, latar `sekolah`, lawan bicara memakai `petugas`.
- **Pembuka:** Hari latihan siaga bencana di sekolah dekat apartemenmu. {nama} petugas yang memimpin latihan.  
  *It's disaster drill day at the school near your apartment. {nama} is the officer running the drill.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 (ketik) | <span lang="ja">今、地震があったとしたら、どこへ逃げますか。</span><br>Seandainya sekarang ada gempa, kamu mau lari ke mana? | <span lang="ja">あの学校へ逃げます。</span><br>Saya lari ke sekolah itu. | <span lang="ja">きのう、小さい地震がありました。</span> (Kemarin ada gempa kecil.)<br><span lang="ja">ここは危険です。入らないでください。</span> (Di sini berbahaya. Jangan masuk.) | Tempat berkumpulnya sekolah itu. |
| 2 | <span lang="ja">エレベーターが動かないそうです。</span><br>Katanya liftnya tidak jalan. | <span lang="ja">エレベーターは使わないほうがいいです。</span><br>Sebaiknya jangan pakai lift. | <span lang="ja">ペットボトルの水を買っておきます。</span> (Saya beli air botol untuk persiapan.)<br><span lang="ja">きのう、小さい地震がありました。</span> (Kemarin ada gempa kecil.) | Kamu tahu lift sebaiknya tidak dipakai. |
| 3 | <span lang="ja">だいじょうぶです。くんれんですよ。</span><br>Tenang saja. Ini cuma latihan. | <span lang="ja">この道は安全ですか。</span><br>Apakah jalan ini aman? | <span lang="ja">ペットボトルの水を買っておきます。</span> (Saya beli air botol untuk persiapan.)<br><span lang="ja">早く寝たほうがいいです。</span> (Sebaiknya tidur lebih awal.) | Kamu mau tahu apakah jalan ini aman. |
| 4 (ketik) | <span lang="ja">夜、地震があったとしたら、どうしますか。</span><br>Seandainya ada gempa malam-malam, kamu mau bagaimana? | <span lang="ja">かいだんを使って逃げます。</span><br>Saya menyelamatkan diri lewat tangga. | <span lang="ja">くんれんには、みんなさんかするべきです。</span> (Semua orang seharusnya ikut latihannya.)<br><span lang="ja">この道は安全ですか。</span> (Apakah jalan ini aman?) | Kamu akan lewat tangga. |

## `k4-u12` Cerita: Minggu kerja bakti

- **Judul Inggris:** Clean-up Sunday
- **Tahap 6**, unit Terpaksa. Teman yang tampil: Miko.

**Panel 1** · latar `rumah` · Kamu (biasa), Miko (gembira, koper)

> Minggu pagi. Kucingmu baru mau berangkat ke kerja bakti warga ketika Miko datang.  
> *Sunday morning. Your cat is about to leave for the neighborhood clean-up when Miko shows up.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">ちょうど家を出ようとしたとき、友だちが来ました。</span> | Pas saya mau keluar rumah, teman datang. | `k4-u12` |

**Panel 2** · latar `taman` · Kamu (sedih), Miko (biasa)

> Pengurus warga membagi tugas. Kucingmu dan Miko kebagian mencabut rumput di taman.  
> *The association hands out jobs. Your cat and Miko get weeding in the park.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">くさとりは、つかれます。</span> | Mencabut rumput itu bikin capek. | `k4-u12` |

**Panel 3** · latar `taman` · Miko (biasa), Kamu (ngantuk)

> Matahari makin tinggi, rumputnya tidak habis-habis.  
> *The sun climbs higher, and the weeds never end.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">くさとりが、まだ終わりません。</span> | Cabut rumputnya belum selesai juga. | `k4-u12` |
| Miko | <span lang="ja">つかれていますね。</span> | Kamu kelihatan capek, ya. | `k4-u12` |
| Kamu | <span lang="ja">朝からくさとりをさせられたんです。</span> | Dari pagi saya disuruh mencabut rumput. | `k4-u12` |

**Panel 4** · latar `taman` · Miko (gembira), Kamu (senang)

> Selesai kerja bakti, Miko malah menawarkan diri membereskan peralatan.  
> *After the clean-up, Miko even offers to put the tools away.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Miko | <span lang="ja">かたづけは、私にまかせてください。</span> | Serahkan beres-beresnya ke saya. | `k4-u12` |
| Kamu | <span lang="ja">みんなで、かたづけましょう。</span> | Ayo beres-beres bersama. | `k4-u12` |

**Panel 5** · latar `rumah` · Kamu (ngantuk), Miko (ngantuk)

> Rencananya sore itu mereka jalan-jalan. Tapi begitu sampai rumah, keduanya tertidur.  
> *They planned to go out that afternoon. But as soon as they got home, both fell asleep.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">どこにも行きませんでした。</span> | Kami tidak pergi ke mana-mana. | `k4-u12` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Kucingmu dan Miko disuruh melakukan apa? *(What were your cat and Miko made to do?)*
   - Benar: **Mencabut rumput** (Pull weeds)
   - Pengecoh: Memungut sampah (Pick up trash); Senam radio (Radio exercises)
2. Siapa yang menawarkan diri membereskan? *(Who offered to clean up?)*
   - Benar: **Miko** (Miko)
   - Pengecoh: Kucingmu (Your cat); Nenek sebelah (The grandma next door)
3. Sore itu mereka pergi ke mana? *(Where did they go that afternoon?)*
   - Benar: **Tidak ke mana-mana** (Nowhere)
   - Pengecoh: Ke Chinatown (To Chinatown); Ke pelabuhan (To the port)

## `k4-u13` Ngobrol: Bahasa Lisan

- **Tahap 7**, latar `restoran`.
- **Pembuka:** Kamu bertemu {nama}, teman lama, di kafe dekat pelabuhan. Kalian ngobrol santai.  
  *You meet {nama}, an old friend, at a cafe near the port. You're chatting casually.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 (ketik) | <span lang="ja">しごと、忙しい？</span><br>Kerjaan sibuk? | <span lang="ja">今日は、なんかつかれた。</span><br>Hari ini entah kenapa capek. | <span lang="ja">あの店、何て名前だっけ。</span> (Toko itu namanya apa, ya?)<br><span lang="ja">コーヒーはどうですか。</span> (Bagaimana kalau kopi?) | Hari ini kamu capek entah kenapa. |
| 2 (ketik) | <span lang="ja">コーヒーなんか、飲まない？</span><br>Mau minum kopi atau apa gitu? | <span lang="ja">うん、飲みたい。</span><br>Iya, mau minum. | <span lang="ja">あの映画、おもしろいって。</span> (Katanya film itu seru.)<br><span lang="ja">やくそく、今日だっけ。</span> (Janjiannya hari ini, ya?) | Kamu mau minum kopi. |
| 3 | <span lang="ja">あの映画、おもしろいって。</span><br>Katanya film itu seru. | <span lang="ja">あした、映画を見に行こう。</span><br>Besok ayo nonton filmnya. | <span lang="ja">あの店、何て名前だっけ。</span> (Toko itu namanya apa, ya?)<br><span lang="ja">しごと、忙しい？</span> (Kerjaan sibuk?) | Kamu mengajak nonton besok. |
| 4 (ketik) | <span lang="ja">何時に出ようか。</span><br>Kita berangkat jam berapa, ya? | <span lang="ja">九時に出よう。</span><br>Berangkat jam sembilan, yuk. | <span lang="ja">友だち、あしたは忙しいって。</span> (Temanku bilang besok dia sibuk.)<br><span lang="ja">しごと、忙しい？</span> (Kerjaan sibuk?) | Menurutmu jam sembilan. |

## `k4-u14` Cerita: Jalan-jalan di Kitano

- **Judul Inggris:** A walk in Kitano
- **Tahap 7**, unit Seperti dan Khas. Teman yang tampil: Ace.

**Panel 1** · latar `jalan` · Ace (gembira, koper), Kamu (senang)

> Ace datang. Mereka mendaki ke Kitano, kawasan rumah-rumah tua bergaya Barat.  
> *Ace is here. They walk up to Kitano, an area of old Western-style houses.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">いじんかんへ行ってみたいです。</span> | Saya ingin coba ke ijinkan. | `k4-u14` |
| Kamu | <span lang="ja">いじんかんは、外国みたいな家です。</span> | Ijinkan itu rumah yang kayak di luar negeri. | `k4-u14` |

**Panel 2** · latar `taman` · Ace (biasa), Kamu (biasa)

> Di atas atap rumah yang paling terkenal, sebuah baling-baling ayam berputar ditiup angin.  
> *On the roof of the most famous house, a weathercock turns in the wind.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">いじんかんで、どの家がいちばん有名ですか。</span> | Di antara ijinkan, rumah mana yang paling terkenal? | `k4-u14` |
| Kamu | <span lang="ja">あの家が、いちばん有名です。</span> | Rumah itu yang paling terkenal. | `k4-u14` |

**Panel 3** · latar `taman` · Kamu (senang), Ace (senang)

> Dari bukit, laut dan pelabuhan terlihat di bawah.  
> *From the hill, the sea and the port spread out below.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">こうべらしい景色ですね。</span> | Pemandangan khas Kobe, ya. | `k4-u14` |
| Ace | <span lang="ja">いじんかんは、ほんとうに外国みたいです。</span> | Ijinkan benar-benar kayak di luar negeri. | `k4-u14` |

**Panel 4** · latar `toko` · Ace (gembira), Kamu (biasa)

> Di toko baju, Ace mencoba kemeja warna cerah. Kucingmu lebih suka warna khas musim gugur.  
> *At a clothing shop, Ace tries on a bright shirt. Your cat prefers autumn colors.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">明るい色のふくですね。</span> | Bajunya warna cerah, ya. | `k4-u14` |
| Kamu | <span lang="ja">私は、秋らしい色のふくが好きです。</span> | Saya suka baju warna khas musim gugur. | `k4-u14` |

**Panel 5** · latar `restoran` · Ace (senang), Kamu (senang)

> Mereka beristirahat di kafe yang tenang dan memesan kue khas Kobe.  
> *They rest at a quiet cafe and order Kobe's famous sweets.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Ace | <span lang="ja">このカフェは、静かでいいですね。</span> | Kafe ini tenang dan enak, ya. | `k4-u14` |
| Kamu | <span lang="ja">こうべのおかしは、有名です。</span> | Kue khas Kobe terkenal. | `k4-u14` |

**Panel 6** · latar `rumah` · Kamu (senang), Ace (biasa)

> Pulangnya, mereka membawakan kue untuk nenek sebelah.  
> *On the way home, they bring sweets for the grandma next door.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">隣の人は、とてもやさしいです。</span> | Tetangga sebelah baik sekali. | `k4-u14` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Rumah mana yang paling terkenal? *(Which house is the most famous?)*
   - Benar: **Rumah dengan baling-baling ayam** (The house with the weathercock)
   - Pengecoh: Rumah paling kecil (The smallest house); Rumah nenek sebelah (The grandma's house)
2. Baju seperti apa yang disukai kucingmu? *(What kind of clothes does your cat like?)*
   - Benar: **Yang warnanya khas musim gugur** (Ones in autumn colors)
   - Pengecoh: Yang warnanya cerah (Bright ones); Yang mirip baju anak-anak (Ones that look like kids' clothes)
3. Apa yang mereka pesan di kafe? *(What did they order at the cafe?)*
   - Benar: **Kue khas Kobe** (Kobe's famous sweets)
   - Pengecoh: Bakpao (Pork buns); Kopi saja (Just coffee)

## `k4-u15` Ngobrol: Sekalian dan Gantian

- **Tahap 8**, latar `rumah`.
- **Pembuka:** Malam ini giliranmu memasak nabe di apartemen. {nama} datang membantu di dapur.  
  *Tonight it's your turn to cook hot pot at your apartment. {nama} came to help in the kitchen.*

| # | Teman | Jawaban benar | Pengecoh | Petunjuk |
| --- | --- | --- | --- | --- |
| 1 | <span lang="ja">冬は、なべ料理がおいしいです。</span><br>Di musim dingin, hidangan panci enak. | <span lang="ja">冬になるたびに、母はなべ料理を作ります。</span><br>Setiap musim dingin tiba, ibu saya membuat hidangan panci. | <span lang="ja">りょこうのたびに、おみやげを買います。</span> (Setiap kali jalan-jalan, saya beli oleh-oleh.)<br><span lang="ja">私の部屋は三階です。</span> (Kamar saya di lantai tiga.) | Ibumu selalu masak nabe tiap musim dingin. |
| 2 | <span lang="ja">この料理は、どんなあじですか。</span><br>Masakan ini rasanya seperti apa? | <span lang="ja">おばあさんの料理は、あじがやさしいです。</span><br>Masakan nenek rasanya lembut. | <span lang="ja">スーパーに行くたびに、野菜を買います。</span> (Setiap kali ke supermarket, saya beli sayur.)<br><span lang="ja">私の部屋は三階です。</span> (Kamar saya di lantai tiga.) | Resepnya dari nenek sebelah, rasanya lembut. |
| 3 (ketik) | <span lang="ja">なべに何を入れますか。</span><br>Apa yang dimasukkan ke panci? | <span lang="ja">野菜と肉を入れます。</span><br>Sayur dan daging dimasukkan. | <span lang="ja">あしたのおべんとうは、私が作ります。</span> (Bekal besok saya yang buat.)<br><span lang="ja">おんがくを聞きながら、料理を作ります。</span> (Saya masak sambil mendengarkan musik.) | Isinya sayur dan daging. |
| 4 (ketik) | <span lang="ja">肉をきってください。</span><br>Tolong potong dagingnya. | <span lang="ja">はい、きります。</span><br>Baik, saya potong. | <span lang="ja">冬は、なべ料理がおいしいです。</span> (Di musim dingin, hidangan panci enak.)<br><span lang="ja">スーパーに行ったとき、野菜を買いました。</span> (Waktu ke supermarket, saya beli sayur.) | Kamu siap memotong dagingnya. |

## `k4-u16` Cerita: Sampai jumpa, Kobe

- **Judul Inggris:** Goodbye, Kobe
- **Tahap 8**, unit Kenangan. Teman yang tampil: Atum, Mochi, Miko, Ace.

**Panel 1** · latar `rumah` · Kamu (senang)

> Malam terakhir di Kobe. Kucingmu membuka album foto.  
> *Last night in Kobe. Your cat opens a photo album.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">写真がたくさんあります。</span> | Fotonya banyak sekali. | `k4-u16` |
| Kamu | <span lang="ja">神戸には、いい思い出がたくさんあります。</span> | Di Kobe ada banyak kenangan indah. | `k4-u16` |

**Panel 2** · latar `rumah` · Kamu (gembira), Atum (senang), Mochi (senang)

> Nenek sebelah mengadakan pesta perpisahan dan memasak untuk semua. Atum, Miko, Ace, dan Mochi datang walau hujan.  
> *The grandma next door throws a farewell party and cooks for everyone. Atum, Miko, Ace, and Mochi come despite the rain.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">隣のおばあさんが、ごはんを作ってくれました。</span> | Nenek sebelah memasakkan makanan untuk kami. | `k4-u16` |
| Kamu | <span lang="ja">雨なのに、みんなが来てくれました。</span> | Walaupun hujan, semuanya datang. | `k4-u16` |

**Panel 3** · latar `rumah` · Kamu (senang), Miko (sedih), Ace (biasa)

> Semua menulis surat untuk kucingmu. Miko masih sibuk menulis paling akhir.  
> *Everyone writes your cat a letter. Miko is still writing at the very end.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">みんなが、てがみを書いてくれました。</span> | Semua menuliskan surat untuk saya. | `k4-u16` |
| Miko | <span lang="ja">もっと早く、てがみを書いておけばよかったです。</span> | Harusnya saya menulis suratnya lebih awal. | `k4-u16` |

**Panel 4** · latar `rumah` · Kamu (sedih), Ace (biasa)

> Masih ada satu hal yang kucingmu sesali.  
> *There is still one thing your cat regrets.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">出発は、あしたの朝です。</span> | Berangkatnya besok pagi. | `k4-u16` |
| Kamu | <span lang="ja">出発の前に、港を見ておけばよかったです。</span> | Seharusnya sebelum berangkat saya lihat pelabuhan dulu. | `k4-u16` |
| Ace | <span lang="ja">それは残念ですね。</span> | Sayang sekali, ya. | `k4-u16` |

**Panel 5** · latar `stasiun` · Kamu (senang, koper), Mochi (sedih), Atum (biasa)

> Pagi keberangkatan. Keempat teman mengantar sampai peron.  
> *Departure morning. All four friends see your cat off at the platform.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">神戸の毎日は、楽しかったです。</span> | Hari-hari di Kobe menyenangkan. | `k4-u16` |
| Mochi | <span lang="ja">元気でね。また会おう。</span> | Jaga diri, ya. Nanti kita ketemu lagi. | `k4-u16` |

**Panel 6** · latar `stasiun` · Kamu (senang, koper)

> Kereta mulai bergerak. Dari jendela, pelabuhan Kobe terlihat untuk terakhir kalinya.  
> *The train starts moving. From the window, Kobe port shows up one last time.*

| Siapa | Kalimat | Arti | Dari unit |
| --- | --- | --- | --- |
| Kamu | <span lang="ja">また、神戸に来たいです。</span> | Saya ingin datang ke Kobe lagi. | `k4-u16` |

**Soal paham** (pilihan pertama benar; aplikasi mengacak urutannya)

1. Siapa yang mengadakan pesta perpisahan? *(Who threw the farewell party?)*
   - Benar: **Nenek sebelah** (The grandma next door)
   - Pengecoh: Atum (Atum); Pengurus warga (The neighborhood association)
2. Apa yang disesali kucingmu? *(What does your cat regret?)*
   - Benar: **Belum melihat pelabuhan** (Not seeing the port)
   - Pengecoh: Lupa payung (Forgetting the umbrella); Tidak menulis surat (Not writing a letter)
3. Kapan kucingmu berangkat? *(When does your cat leave?)*
   - Benar: **Besok pagi** (Tomorrow morning)
   - Pengecoh: Malam ini (Tonight); Minggu depan (Next week)

## Yang perlu dinilai pemilik proyek

1. **Asal kota teman.** Kurikulum Kota 4 Bagian 6 menyebut keempat teman tinggal di Hiroshima dan Okayama, sedangkan naskah cerita Okayama menaruh mereka di Fukuoka. Cerita Kobe sengaja tidak menyebut asal kota ("datang naik shinkansen"). Surat Kobe (B13) perlu memilih salah satu.
2. **Nenek sebelah tidak bicara.** Daftar kucing cerita hanya kucingmu dan empat maskot, jadi nenek hadir lewat narasi dan kalimat kucingmu. Anak nenek (disebut di cerita besar Kurikulum Bagian 4) tidak muncul karena tidak ada kalimat pelajarannya.
3. **Peran lawan bicara obrolan berganti**, sama seperti obrolan Okayama: teman pembantu pindahan, tetangga lantai atas (`k4-u3`), teman menginap, sesama warga baru, petugas latihan (`k4-u11`), teman lama, teman di dapur. Kalau tetangga lantai atas terasa bentrok dengan nenek sebagai satu-satunya tetangga, `k4-u3` bisa diganti teman yang mampir.
4. **Latar tanpa tempat khusus.** Kantor pos memakai `toko`, balai warga dan titik evakuasi memakai `sekolah`, kerja bakti dan Kitano memakai `taman`, kafe memakai `restoran`. Empat obrolan berlatar `rumah` (`k4-u1`, `u3`, `u5`, `u15`) karena topiknya hidup di apartemen.
5. **めっちゃ tidak dipakai** di obrolan `k4-u13`, jadi naskah tidak berubah kalau pemilik membuang kata itu dari pelajaran.
6. **Kota berikutnya tidak disebut** di cerita terakhir (Osaka belum punya kalimat pelajaran), sama seperti Okayama.
