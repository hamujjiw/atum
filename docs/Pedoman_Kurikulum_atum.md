# Pedoman Kurikulum atum

Status: **berlaku**, disetujui pemilik 14 November 2026 (G1 sampai G43, ditambah G44 dan G45 pada 4 Desember 2026, G46 pada 5 Desember 2026, G47 pada 12 Desember 2026, serta pembaruan selingan kartu G7 dan batas G10 merata untuk Paw 1–156 pada 10 Desember 2026, termasuk keputusan 16.3 dengan romaji dan furigana hanya Nyala atau Mati). Dokumen ini menjadi acuan tertinggi untuk semua spesifikasi konten (`tools/content-generator/`), dokumen kurikulum per kota, dan rencana restrukturisasi. Kalau `docs/Landasan_Kurikulum_atum.md` bertentangan dengan dokumen ini, dokumen ini yang berlaku; Landasan tetap menyimpan catatan riset lama dan keputusan Kota 1 per 30 Oktober.

Pemicu: pemilik ingin pembelajaran yang "benar dan terarah, bukan hanya game tebak-tebakan kata dengan hadiah koban". Audit 14 November (`docs/Restrukturisasi_Kurikulum_atum.md` bagian 1) menemukan salam dan perkenalan baru muncul di sesi 49 dari 96, paw tanpa topik, satu butir diulang sampai 10 dari 12 soal, dan soal rancu.

Ringkasan untuk pemilik (HP): artifact "Pedoman kurikulum atum" https://claude.ai/artifact/WnDD287UTyNf58yce3sFjL

Cara memakai: bagian 2 sampai 10 berisi aturan bernomor (G1, G2, ...); bagian 13 sampai 16 (ditambahkan 14 November 2026) berisi riset dan aturan untuk hiragana dan katakana (G24 sampai G30), kanji (G31 sampai G38), dan tab Kata (G39 sampai G43). Setiap spesifikasi unit baru diperiksa dengan daftar di bagian 11. Ekonomi hadiah ada di `docs/Ekonomi_Koban_atum.md`, yang mengikuti bagian 9 di sini.

## Aturan mutlak (G44 sampai G47)

**G44. Soal cacat tidak pernah boleh lolos** (keputusan pemilik, 4 Desember 2026). Tiga jenis soal di bawah ini cacat. Satu soal saja sudah cukup untuk menolak konten, di kota mana pun, termasuk konten yang sudah live.

1. **Soal isian materi lama.** Setiap soal di sesi Paw (jari 1 sampai 4, telapak, dan ulangan Paw) harus melatih pola atau kata dari Paw itu atau paling jauh 6 Paw sebelumnya. Kata lama hanya boleh menjadi bahan kalimat yang melatih materi baru. Paw 1 sampai 6 boleh saling memakai karena itu awal belajar. Contoh cacat: わたしはがくせいです di Paw 36 atau Paw 70.
2. **Pilihan salah yang tidak nyambung.** Pengecoh soal pilih (L02, L03, L04, dan sejenisnya) harus mirip jawabannya: pola sama, beda satu kata, partikel, atau bentuk. Jawaban tidak boleh bisa ditebak tanpa paham kalimatnya. Contoh cacat: わたしはがくせいです dengan pilihan "Saya selalu bangun jam enam". Di soal kata, nama tempat hanya berpasangan dengan nama tempat, dan kata biasa hanya dengan kata biasa (keputusan pemilik, 22 Desember 2026, Paw 1 sampai 264). Contoh cacat: 山 (gunung) dengan pilihan "Tokyo" dan "Hiroshima", atau 犬山 (Inuyama) dengan pilihan "kuda". Nama tempat dari Paw lama boleh menjadi pengecoh nama tempat baru. Sebaliknya, pengecoh juga tidak boleh ikut benar: mulai Paw 169 dua kata yang artinya hampir sama (misalnya 山岳 dan 山脈, atau 歓迎会 dan 宴会) tidak pernah tampil sebagai pilihan, ubin, atau pasangan di soal yang sama. Kelompoknya ada di `tools/content-generator/kata_mirip.json`; kata yang berbagi satu arti di kamus dikenali sendiri. Paw 1 sampai 168 memakai daftar yang lebih pendek (`kelompok_paw_aktif`), berisi pasangan yang memang bisa saling menggantikan seperti きっと dan ぜったい, atau こわす dan わる. Bentuk kata yang sama (たべる dan たべます) dan pasangan yang memang harus dibedakan (ある dan いる) tetap boleh. Soal pasangan di Paw 1 sampai 168 juga boleh memuatnya, karena semua artinya tampil dan tiap kata punya satu pasangan.
3. **Jawaban yang ketahuan dari satu kata.** Di soal pilih kalimat, jawaban tidak boleh menjadi satu-satunya pilihan yang memuat kata kunci dari soal (nama, tempat, kata benda utama). Pokok kalimat (kata sebelum は atau が) sama di semua pilihan, dan setiap kata isi jawaban juga muncul di minimal satu pengecoh, sehingga bedanya ada di pola, predikat, atau partikel. Contoh cacat: "Kobe is said to be a port town." dengan こうべはみなとのまちだといわれています sebagai satu-satunya pilihan yang memuat こうべ.

Penegakan:

- `check:content` gagal untuk keduanya, bukan hanya memberi peringatan. Tidak ada pengecualian Cetak Biru dan tidak ada status "sedang dibangun" untuk aturan ini.
- Kalau soal yang layak tidak cukup, sesi dibuat lebih pendek. Sesi tidak boleh diisi soal cacat supaya jumlahnya penuh.
- Soal cacat yang ditemukan di konten live diperbaiki lebih dulu daripada pekerjaan lain.

Asal aturan: audit 4 Desember 2026 menemukan わたしはがくせいです di sesi Paw 7 sampai 70. Penyebabnya, `tools/content-generator/sessions.py` menganggap semua Paw sebelumnya sama-sama "Paw lalu" lalu mengambil kalimat tertua lebih dulu. Pengecohnya juga diambil acak dari seluruh kalimat.

**G45. Kalimat Paw ditulis seperti tulisan Jepang biasa** (keputusan pemilik, 4 Desember 2026). Mulai Paw pertama yang punya kartu kanji (Paw 3), kata yang lazim ditulis dengan kanji ditulis dengan kanji di semua teks Paw: kartu, contoh, soal, pilihan, dan ulangan. Furigana menangani bacaannya: kanji yang belum dipelajari selalu berfurigana selama furigana Nyala (G36), yang sudah dipelajari tanpa furigana. Kanji tidak perlu menunggu kartunya untuk tampil di kalimat; kartu kanji (G33) tetap yang mengajarkan dan menguji kanjinya.

- Yang tetap kana: Paw sebelum kartu kanji pertama, kata yang lazim ditulis kana (これ, ある, いる, ください, partikel), dan soal yang memang menguji kana atau bacaan.
- Tingkat kanji mengikuti kebiasaan tulisan Jepang untuk pemelajar sampai N4. Kata yang biasanya tetap kana di bacaan N5/N4 tidak dipaksa kanji.
- Kanji yang sudah diajarkan tidak boleh kembali ditulis kana di Paw sesudahnya. Contoh cacat: がくせい di Paw 36, padahal 学生 diajarkan di Paw 3.
- Suara dibuat dari bacaan kananya (`kanaOf`), jadi bacaan setiap kata berkanji harus pasti. `check:content` gagal kalau ada kata berkanji tanpa bacaan atau kanji yang sudah diajarkan ditulis kana.

Asal aturan: audit 4 Desember 2026 menemukan kalimat Paw hampir seluruhnya kana (Paw 80: 4 dari 137 teks berkanji), sehingga kanji diajarkan di kartu tetapi tidak dibaca di kalimat.

**G46. Soal rapi dan konsisten** (permintaan pemilik, 5 Desember 2026; angka batas di bawah usulan pilot dan bisa diubah pemilik). Soal yang benar isinya tetapi berantakan tampilannya tetap dianggap cacat. Aturan ini berlaku untuk semua soal pilih (L02, L03, L04, dan sejenisnya) di semua kota, termasuk konten live.

1. **Satu kalimat, satu baris.** Soal dialog (dua kalimat atau lebih) menampilkan tiap kalimat di barisnya sendiri: di kalimat soal, di setiap pilihan, dan di jawaban benar pada lembar umpan balik. Kalimat tidak digabung jadi satu paragraf, dan tidak disambung dengan " / ".
2. **Tanda akhir lengkap.** Setiap kalimat Jepang yang tampil diakhiri 。, ？, atau ！. Setiap kalimat terjemahan diawali huruf kapital dan diakhiri titik, tanda tanya, atau tanda seru.
3. **Pilihan sebentuk.** Semua pilihan satu soal punya jumlah kalimat yang sama dengan jawabannya dan bentuk yang sama: semuanya kalimat sopan, semuanya kalimat biasa, atau semuanya kata. Panjangnya seimbang (dihitung huruf, tanpa spasi). Di soal dialog, pilihan terpanjang paling banyak 1,5 kali pilihan terpendek. Di soal satu kalimat, jawaban benar tidak boleh menonjol karena panjangnya: tidak lebih dari 1,5 kali pilihan lain yang terpanjang dan tidak kurang dari 1/1,5 pilihan lain yang terpendek. Soal dengar yang hanya menanyakan kalimat pertama dialog dihitung sebagai soal satu kalimat. Kalimat pendek seperti "Ya, ada." dan "Ya, saya makan." boleh berbeda panjang selama jawabannya tidak bisa ditebak dari panjangnya.
4. **Panjang wajar.** Satu kalimat terjemahan di pilihan paling banyak 60 huruf, supaya di HP 360 px tetap dua baris atau kurang.
5. **Spasi bersih.** Tidak ada spasi ganda, spasi sebelum tanda baca, atau spasi di dalam kalimat Jepang.
6. **Tampilan diperiksa.** Di 375 x 660, semua soal muat tanpa gulir, tidak ada teks yang keluar dari kartu, kartu pilihan satu soal sama lebar, dan tidak ada kalimat yang menyambung di baris kalimat sebelumnya.

Penegakan: butir 1 sampai 5 diperiksa `check:content` (`scripts/check-g46.mjs`), dan generator memilih pengecoh yang lolos aturan yang sama (`tools/content-generator/rapi.py`). Butir 6 diperiksa tes tampilan (`tests/e2e/soal-rapi.spec.ts`). Keduanya gagal, tidak hanya memberi peringatan, sama seperti G44. Soal yang tidak bisa dirapikan diganti atau dibuang, dan sesinya boleh lebih pendek.

Asal aturan: pemilik menemukan soal baca dialog Paw Okayama yang dua kalimatnya digabung jadi satu paragraf dan patah di tengah kalimat. Pilihannya pun disambung dengan " / ". Audit pertama (5 Desember 2026) menemukan 321 soal dialog dengan tampilan seperti itu dan 71 soal yang panjang pilihannya timpang (lebih dari 1,5 kali).

**G47. Soal isian melatih pola yang diajarkan** (keputusan pilot atas pendelegasian pemilik, 12 Desember 2026). Soal isian (L09) di sesi Paw menutup bagian kalimat yang membentuk pola Paw itu atau pola dalam jendela G44, bukan sembarang partikel. Soal isian yang menutup partikel yang bukan inti polanya cacat (にたいして dengan の ditutup, pilihan の / は / も), begitu juga soal yang pengecohnya ikut benar. Berlaku di semua kota mulai Paw `dari_paw` di `tools/content-generator/pola_isian.json` (sekarang 37: N4 dan N3); nilai itu turun sampai 1 begitu baris tabel untuk N5 selesai.

1. **Sumber tunggal: tabel kurasi.** Tiap soal isian berasal dari satu baris `tools/content-generator/pola_isian.json`: [Paw yang mengenalkan pola, kunci pola, kalimat Paw dengan 【jawaban】, tiga pengecoh]. `blank()` di `sessions.py` tidak lagi memilih partikel sendiri. Latihan soal JLPT N4 dan N3 memakai baris tak bertanda yang sama dengan keempat pilihan (`latsol_pola.py` membaca tabel ini, jadi tidak ada dua daftar yang bisa berbeda isi); tiap level butuh paling sedikit 40 baris tak bertanda.
2. **Pengecoh membuat kalimat yang salah.** Latihan soal tidak menampilkan terjemahan, jadi kalimat dengan tiap pengecoh harus salah bagi pembaca mana pun: bukan sinonim yang juga benar (ために dan ように, ところ dan ばかり, ことにする dan ことになる), bukan penghubung sebab (ので, ために, のおかげで), lawan (のに, くせに, ものの, ながら), atau tambahan (うえに, ばかりか) yang kalimatnya masih masuk akal dengan itu, dan bukan kalimat Paw mana pun. Yang aman: sambungan yang mustahil (ついでに atau たびに setelah kata sifat) atau arti yang jelas tidak masuk akal. Tiap baris baru dibaca sebagai kalimat utuh sebelum masuk; pemeriksa tidak bisa melihat ini (peninjau PR #257 menemukan おかげで, のに, dan ので yang tadinya bisa dianggap benar, dan 40 baris ditulis ulang).
3. **Pilihan pendek dan sebentuk.** Jawaban dan pengecoh 1 sampai 8 huruf (baris tak bertanda, yang masuk Latihan soal, 2 sampai 8 huruf), sebentuk (semuanya kata bantu pola, atau semuanya bentuk kata kerja). Jawaban yang di kalimat Paw berkanji (最中に, 一方) ditulis 【kanji|kana】 supaya pilihan tetap kana dan ejaan tidak membocorkan jawaban. Soal Paw memakai jawaban dan dua dari tiga pengecoh (bergilir menurut nomor Paw, supaya kalimat yang sama diuji lagi dengan pengecoh lain di Paw berikutnya).
4. **Partikel dasar hanya untuk pola partikel.** Jawaban satu partikel dasar (は, が, を, に, で, と, の, ...) hanya sah kalau judul pola itu memuat partikelnya, dan barisnya bertanda `paw` supaya tidak masuk Latihan soal (partikel dasar setara N5). Pola yang berpusat pada partikel lebih baik ditutup bersama kata di sekitarnya (がします, にします, が見えます), supaya soalnya menguji polanya dan bukan satu partikel.
5. **Potongan pola tidak berbunyi.** Pilihan soal isian yang bukan partikel tidak dibacakan saat diketuk dan tidak masuk daftar klip (`speaksChoices` di `src/domain/exerciseAudio.ts`, dipakai juga `scripts/voice`), karena klip potongan itu tidak ada dan membuatnya butuh kunci Azure.
6. **Muat di layar.** Kalimat dengan tiap pilihan (jawaban dan tiga pengecoh) dan dengan rumpang kosong tidak lebih dari dua baris di HP 360 px dengan romaji dan furigana menyala (CLAUDE.md aturan 9). Bagian sebelum rumpang yang sudah dua baris menaruh rumpang di baris ketiga, jadi kalimatnya terlalu panjang untuk soal isian. `check-g47.mjs` menghitungnya dengan model tata letak murni `src/domain/layoutScale.ts`, dicocokkan dengan pengukuran di browser (708 keadaan pada 375 dan 360 px): model tidak pernah menghitung baris lebih sedikit daripada yang tampil, kadang lebih banyak (10%).
7. **Dua penanda baris, opsional.** `arti`: pengecoh tidak salah secara tata bahasa, hanya tidak cocok dengan arti yang ditampilkan di soal Paw. `paw`: jawabannya partikel dasar yang memang inti pola. Baris bertanda hanya dipakai soal Paw dan tidak masuk Latihan soal JLPT, yang tidak menampilkan arti dan tidak boleh berjawaban partikel dasar.
8. **Potongan kalimat dibaca dari kalimat utuhnya.** Rumpang memotong kalimat, dan bisa memotong kata berkanji: 買っ dari 買って, 忘れ dari 忘れてしまいました, 高 dari 高すぎます. Potongan itu bukan kata kamus, jadi tanpa penanganan tiap kanjinya jatuh ke bacaan kanji tunggal (買 ばい, 高 こう, 忘 ぼう) dan furigana yang tampil salah: itu mengajarkan bacaan yang keliru kepada pembaca yang belum belajar kanjinya. Bagian sebelum dan sesudah rumpang dibaca lewat kamus soal (`fillDictionary` di `src/domain/fillReading.ts`, dipakai `ChoiceExercise` untuk soal isian dan `LatsolRoute` untuk soal pilih): kalimat utuh (sebelum + jawaban + sesudah) dipotong lewat kamus tampilan, dan potongan kata yang terbelah mendapat bacaan potongannya (買っ か, 高 たか). Kalau jawaban tampil dalam kana (`【合う|あう】`) dan kata yang terbelah hanya ada di kamus dengan jawaban berkanji (助け合う), ejaan campurannya (助けあう) didaftarkan di kunci `kamus` `pola_isian.json` ([ejaan, kana, arti]) supaya terbaca.

Penegakan: `check:content` (`scripts/check-g47.mjs`) gagal, tanpa pengecualian Cetak Biru, kalau satu baris tabel cacat (kalimat bukan kalimat Paw untuk pola itu, jawaban atau pengecoh kembar atau di luar 1 sampai 8 huruf, pengecoh membentuk kalimat Paw, partikel dasar bukan inti pola atau tanpa tanda `paw`, tanda `paw` tanpa partikel dasar, lebih dari dua baris di layar 360 px) atau satu soal isian di Paw `dari_paw` ke atas tidak cocok dengan barisnya (kalimat, kunci pola, tiga pilihan). `scripts/check-fill-reading.mjs` (juga di `check:content`) membaca bagian sebelum dan sesudah rumpang seperti komponennya untuk setiap soal isian Paw dan soal pilih Latihan soal yang berkanji di sekitar rumpang, dan gagal kalau bacaan tampilnya berbeda dari bacaan kalimat utuhnya (butir 8). Kalau baris yang layak kurang, Paw itu punya lebih sedikit soal isian; soal isian tidak diisi dengan partikel acak.

Asal aturan: audit 12 Desember 2026 menemukan 389 soal isian di Paw N3, semuanya tiga pilihan dan partikel dasar, dan hanya 4 yang menutup bagian pola Paw-nya (N4 6%, N5 24%). Penyebabnya `blank()` menutup partikel pertama di kalimat, dan G44 hanya meminta soal melatih pola dalam jendela, bukan bagian pola itu. Latihan soal N5 dan N4 yang dibangun dari soal isian itu mewarisinya (di N4, 223 dari 270 penjelasan membahas pola lain).

## 0. Tanda kekuatan bukti

Setiap rujukan diberi tanda:

| Tanda | Arti |
| --- | --- |
| **[M]** | meta-analisis atau tinjauan sistematis; bukti terkuat yang tersedia |
| **[E]** | eksperimen terkontrol tunggal |
| **[K]** | kerangka resmi atau buku ajar lembaga (JF, Dewan Eropa); bukan bukti efektivitas, tetapi standar yang diakui |
| **[P]** | pendapat ahli, praktik umum, atau penelitian kecil/korelasional; dipakai sebagai petunjuk |
| (abstrak) | angka diambil dari abstrak atau kutipan sekunder, teks lengkap belum dibaca |

Kalau aturan atum memakai angka yang tidak berasal langsung dari riset (misalnya "paling banyak 4 soal per butir per sesi"), aturannya ditandai **(pilihan desain)** dan disebutkan bukti yang mengarahkannya.

## 1. Ringkasan riset

### 1.1 Bukti kuat

| Temuan | Sumber | Implikasi untuk atum |
| --- | --- | --- |
| Latihan berjarak mengalahkan latihan bertumpuk untuk ingatan jangka panjang; jarak pendek sama baiknya di tes langsung tetapi kalah di tes tunda. Jarak tetap dan jarak melebar kira-kira setara. | Kim dan Webb 2022, *Language Learning* 72(1), 98 ukuran efek, g sekitar 0,8 **[M]** (abstrak); Cepeda dkk. 2008, *Psychological Science* **[E]** | pengulangan dipindah dari dalam sesi ke antarsesi (G16) |
| Jarak optimal antarulangan sekitar 20 sampai 40% dari rentang ingatan yang dituju untuk rentang satu minggu, turun ke 5 sampai 10% untuk satu tahun; dalam hari, jaraknya tetap makin panjang. | Cepeda, Vul, Rohrer, Wixted, Pashler 2008 **[E]** ([PDF](https://www.evullab.org/pdf/CepedaVulRohrerWixtedPashler-PS-2008.pdf)) | interval SRS 1, 3, 7, 14, 30 hari sudah masuk akal (G17) |
| Mengingat kembali (retrieval) lebih kuat daripada membaca ulang. Mengingat benar satu kali di masing-masing tiga sesi berjarak menghasilkan ingatan satu minggu 68%, dibanding 26% untuk tiga kali benar dalam satu sesi. | Karpicke dan Roediger 2008, *Science*; Rawson, Dunlosky dkk. tentang *successive relearning* **[E]** ([ringkasan UNH](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-successive-relearning-dunlosky-greve-badali-wissman-rawson.pdf), [retrievalpractice.org](https://www.retrievalpractice.org/archive/2018/successive-relearning)) | satu atau dua kali mengingat benar per sesi cukup; sisanya di sesi lain (G16) |
| Pengulangan berefek sedang (r = 0,34) untuk kosakata, diperbesar oleh jarak, gambar, dan keterlibatan; manfaat naik sampai 2 hingga 20 pertemuan. | Uchihara, Webb, Yanagisawa 2019, *Language Learning* 69(3) **[M]** (abstrak) | target pertemuan per kata 8 sampai 12, tidak lebih (G15) |
| Mengingat berulang dalam satu sesi: 5 dan 7 kali lebih baik dari 1 dan 3 kali, tetapi 5 dan 7 tidak berbeda. | Nakata 2017, *SSLA* 39(4) **[E]** ([Cambridge](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-repeated-practice-make-perfect-the-effects-of-withinsession-repeated-retrieval-on-second-language-vocabulary-learning/F14BA8A576CD2563D14CEA46E35D842E)) (sekunder) | batas atas per sesi masuk akal; lebih dari 5 kali tidak menambah apa-apa (G16) |
| Ukuran kelompok kata hampir tidak berpengaruh dibanding jaraknya. | Nakata dan Webb 2016, *SSLA* 38(3) **[E]** (abstrak) | batas 3 kata baru per sesi adalah soal beban dan rasa mampu, bukan ingatan (G10) |
| Interleaving (mencampur jenis) berefek sedang (g = 0,42), paling kuat untuk kategori yang mirip dan saling dibedakan; untuk teks penjelasan dan **kata** hasilnya lemah atau negatif. | Brunmair dan Richter 2019, *Psychological Bulletin* **[M]** ([PubMed](https://pubmed.ncbi.nlm.nih.gov/31556629/)) | kata baru dikelompokkan per topik; campuran dipakai untuk kontras (に/で, は/が) dan ulangan (G9, G13) |
| Pengajaran eksplisit tata bahasa efektif dan lebih kuat dari implisit, terutama untuk aturan yang jelas. | Norris dan Ortega 2000, *Language Learning* 50 **[M]**; Spada dan Tomita 2010 **[M]** (keduanya belum dibuka, angka tidak dikutip) | kartu pola singkat sebelum latihan tetap dipakai (G7) |
| Umpan balik korektif berefek sedang. Umpan balik eksplisit lebih kuat segera, implisit lebih awet; di kelas efeknya d sekitar 0,57 (segera) dan 0,76 (tunda). | Li 2010, *Language Learning* 60 **[M]**; Lyster dan Saito 2010, *SSLA* 32 **[M]** ([ringkasan](https://www.cambridge.org/core/journals/language-teaching/article/abs/oral-corrective-feedback-in-second-language-classrooms/B33FC71C12A1317DCA0CE704B7B0BC00)) (abstrak) | pilihan benar dan salah langsung disorot di tempat dengan lembar bawah ringkas (G21) |
| Hadiah nyata yang diharapkan dan bergantung pada tugas menurunkan motivasi intrinsik (d sekitar −0,28 sampai −0,40); umpan balik positif berupa kata menaikkannya (d = 0,33). | Deci, Koestner, Ryan 1999, *Psychological Bulletin* 125, 128 eksperimen **[M]** ([PDF](https://home.ubalt.edu/ntygmitc/642/Articles%20syllabus/Deci%20Koestner%20Ryan%20meta%20IM%20psy%20bull%2099.pdf)) | koban hanya untuk pencapaian bermakna dan diberi sebagai pengakuan, bukan bayaran per soal (G23) |
| Gamifikasi berefek kecil sampai sedang pada belajar (kognitif g = 0,49, motivasi 0,36, perilaku 0,25); efek kognitif stabil, efek motivasi dan perilaku kurang stabil. | Sailer dan Homner 2020, *Educational Psychology Review* 32 **[M]** ([Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w)) | gamifikasi boleh, tetapi yang membuat orang belajar adalah isi dan latihan (G22) |
| Pembelajaran berbasis tugas (TBLT) berefek positif; angka awal d = 0,93 dinilai terlalu tinggi, analisis ulang memberi g = 0,61. | Bryfonski dan McKay 2019, *LTR* 23(5) **[M]**; Xuan dkk. 2025; Boers dan Faez 2023 (kritik) ([katalog](https://eld.bl.uk/catalog/100089188607_0x000001)) | setiap unit diakhiri tugas komunikasi nyata; buktinya positif tapi besarnya masih diperdebatkan (G5) |

### 1.2 Kerangka resmi yang diakui

| Kerangka | Isi yang dipakai | Sumber |
| --- | --- | --- |
| CEFR (Dewan Eropa, 2001; *Companion Volume* 2020 menambah Pra-A1) | deskriptor global A1, A2, B1 sebagai tujuan kota | [tabel global](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale) **[K]** |
| JF Standard for Japanese-Language Education | enam level A1 sampai C2, pernyataan Can-do, 15 topik yang diulang secara spiral di tiap level | [pamflet JFS](https://www.jfstandard.jpf.go.jp/pdf/jfs2024_pamphlet_en.pdf), [15 topik](https://marugoto.jpf.go.jp/en/assets/docs/teacher/feature/15_topics.pdf) **[K]** |
| *Marugoto* (JF) | Starter A1: 9 topik, 18 pelajaran, sekitar 50 Can-do yang berpusat pada interaksi; buku *Katsudoo* (kegiatan) dan *Rikai* (pemahaman bahasa) | [konsep Marugoto](https://marugoto.jpf.go.jp/en/teacher/feature/) **[K]** |
| *Irodori* (JF, gratis) | Starter A1, Elementary 1 dan 2 A2; tujuan tiap pelajaran berupa Can-do dari "JF Can-do for Life in Japan" (2019); Starter dimulai dengan salam dan "maaf, saya kurang mengerti", lalu perkenalan diri, makanan, rumah, kehidupan sehari-hari, kota, toko | [tentang Irodori](https://www.irodori.jpf.go.jp/en/about.html), [Starter](https://www.irodori.jpf.go.jp/en/starter/pdf.html) **[K]** |
| *Understanding by Design* (Wiggins dan McTighe 1998) | rancang mundur: (1) hasil yang diinginkan, (2) bukti yang diterima, (3) rencana kegiatan; ketiganya harus selaras | [Vanderbilt](https://cft.vanderbilt.edu/?p=984), [white paper UbD](https://jaymctighe.com/wp-content/uploads/2024/10/UbD-White-Paper.pdf) **[K]** |
| TBLT (Long 2015, Ellis 2003, Willis 1996) | tugas = fokus utama pada makna, ada celah informasi, hasilnya bisa dinilai; analisis kebutuhan menentukan *target tasks*; siklus pra-tugas, tugas, fokus bentuk | [Long, *In defense of tasks*](https://core-prod.cambridgecore.org/core/services/aop-cambridge-core/content/view/ED5590DB727AE82E0A98AC05264B83E1/S0267190515000057a.pdf/in_defense_of_tasks_and_tblt_nonissues_and_real_issues.pdf) **[K]**/**[P]** (sekunder) |
| Empat jalur Nation (2007) | input bermakna, output bermakna, fokus bahasa, kelancaran, porsi kira-kira sama | Landasan P7 **[P]** |

### 1.3 Bukti sedang, campuran, atau opini

- **Comprehensible input (Krashen).** Input yang dipahami jelas perlu; klaim bahwa input *cukup* dan output tidak berperan tidak didukung kuat dan banyak dikritik. **[P]** ([Nguyen dan Doan 2025](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1636777/epub), [Loschky 2004](https://www.k-state.edu/psych/vcl/documents/Loschky_2004_Comprehensible%20input%20and%20second%20language%20acquisition.pdf))
- **Output (Swain).** Produksi membantu pemelajar menyadari celah bahasanya; bukti langsungnya terbatas dan memaksa produksi terlalu dini dikritik. **[P]** ([Pica](https://wpel.gse.upenn.edu/sites/default/files/archives/v23/v23n1_Pica.pdf))
- **Input dulu untuk pemula.** Erlam dan Ellis 2018: pemula menguasai kosakata dan struktur secara reseptif lewat tugas input **[E]** (Landasan P2). VanPatten: proses makna sebelum bentuk **[E]**/**[P]**.
- **Jumlah pertemuan per kata.** Webb 2007: 10 pertemuan memberi kenaikan besar untuk mengenali arti, tetapi belum cukup untuk memakai kata **[E]** (sekunder, ringkasannya tidak seragam). Rentang di studi lain 2 sampai 20.
- **Frekuensi kosakata Jepang.** Daftar BCCWJ (NINJAL) dan 6.000 kosakata dasar Honda adalah acuan terbaik **[K]**; angka cakupan "1.000 kata pertama = 80% teks" yang beredar untuk bahasa Jepang tidak bersumber jelas dan tidak dipakai.
- **Duolingo.** Lima unit pertama Spanyol dan Prancis setara empat semester kuliah untuk membaca dan mendengar (Jiang dkk. 2021, *Foreign Language Annals* 54(4)) **[E]**, tetapi penelitinya karyawan Duolingo, pembandingnya diperdebatkan, dan berbicara tidak diukur. ([NAU](https://experts.nau.edu/en/publications/evaluating-the-reading-and-listening-outcomes-of-beginning-level-/))
- **Mengapa pengguna berhenti.** Tidak ditemukan studi bermutu tinggi. Bukti yang ada kualitatif: streak menjadi motivasi utama lalu motivasi turun saat streak putus (analisis forum), pemakaian kompulsif demi streak, dan "penyalahgunaan" gamifikasi (studi kualitatif sekitar 15 pengguna, [arXiv 2203.16175](https://arxiv.org/pdf/2203.16175.pdf)) **[P]**. Hanus dan Fox 2015 (kelas, lencana wajib dan papan peringkat) menemukan motivasi dan nilai akhir lebih rendah **[E]**; Mekler dkk. 2017 menemukan poin dan level menaikkan jumlah kerja tanpa menaikkan motivasi intrinsik **[E]**. Pengamatan pemilik (pengulangan berlebihan, isi awal tidak relevan) sejalan dengan bukti 1.1 dan dipakai sebagai masukan desain.

## 2. Tujuan per kota (hasil yang diinginkan)

**G1. Setiap kota punya tujuan can-do yang terukur, selaras dengan level CEFR, dan ditulis sebelum isinya.** (UbD tahap 1, JF Standard) Can-do kota ditulis sebagai tugas dunia nyata dengan kondisi ("kalau lawan bicara pelan dan mau membantu"), bukan daftar tata bahasa. Level hanya catatan internal; aplikasi tidak menjanjikan level atau ujian.

| Kota | Level internal | Deskriptor CEFR yang dituju (diringkas) | Can-do kota (usulan, menggantikan `canDo` sekarang) |
| --- | --- | --- | --- |
| 1 Fukuoka | Pra-A1 sampai A1 awal | memakai ungkapan sehari-hari yang sangat dasar untuk kebutuhan konkret; memperkenalkan diri; berinteraksi sederhana kalau lawan bicara pelan dan mau membantu | menyapa, berterima kasih, dan minta maaf sesuai situasi; bilang tidak paham dan minta diulang; memperkenalkan diri (nama, asal, pekerjaan); memesan makanan dan minuman serta membayar; menanyakan harga, tempat, dan naik kendaraan ke suatu alamat; membaca semua hiragana dan katakana |
| 2 Hiroshima | A1 penuh | bertanya dan menjawab tentang hal pribadi dan kegiatan sehari-hari | menceritakan kegiatan sehari-hari dan waktunya; mengajak dan menjawab ajakan; bilang suka, bisa, dan ingin; minta tolong dan minta izin; membaca kanji paling umum di papan dan menu |
| 3 Okayama | A2 awal | memahami kalimat dan ungkapan yang sering dipakai di bidang yang paling dekat; tugas rutin yang butuh tukar informasi sederhana | menjelaskan keadaan dan alasan; berbicara sopan di toko dan penginapan; menceritakan rencana dan pengalaman singkat |
| 4 Kobe | A2 penuh menuju B1 | menggambarkan latar, lingkungan, dan kebutuhan langsung; mulai menangkap pokok pembicaraan yang jelas tentang hal yang akrab | menceritakan keputusan dan kebiasaan; mengikuti aturan lingkungan dan minta tolong ke tetangga; menjelaskan gejala ke dokter; ngobrol santai dengan teman |

**G2. Kota dirancang mundur.** Urutan kerja untuk kota baru: (1) can-do kota, (2) tugas penutup kota (tes tiket) yang membuktikan can-do itu, (3) can-do per unit yang menyusun tugas penutup, (4) baru kosakata, pola, dan soal. (UbD **[K]**, analisis kebutuhan Long **[K]**) Bentuk, kepadatan, dan alur kota baru diukur terhadap kota yang sudah ada menurut `docs/Cetak_Biru_Kota_atum.md`.

**G3. Topik diulang secara spiral.** Topik yang sama (diri sendiri, makanan, belanja, kota, transportasi) muncul lagi di kota berikutnya dengan bahasa yang lebih kaya, seperti JF Standard dan Marugoto mengulang 15 topiknya di setiap level. **[K]** Kota baru tidak mengenalkan ulang butir lama sebagai baru; ia memakainya dalam situasi baru.

## 3. Struktur unit dan paw

**G4. Rantai bukti per unit dan per paw.** (UbD **[K]**)

| Tingkat | Hasil yang diinginkan | Bukti | Kegiatan |
| --- | --- | --- | --- |
| Kota | 4 sampai 6 can-do kota (G1) | tes tiket: tugas situasi tanpa bantuan | 16 unit |
| Unit | 1 can-do unit (`goal`), gabungan can-do paw | ulangan unit: minimal 60% soal situasi atau balasan, lulus 80% | 4 paw |
| Paw | 1 can-do kecil (judul paw, kata kerja) | minimal 2 soal "bukti" di sesi terakhir paw: situasi atau balasan yang memakai butir paw itu tanpa contoh di layar | 2 sesi (Fukuoka) atau 3 (kota lain sampai diputuskan) |
| Sesi | 1 sampai 3 butir baru dalam satu topik | 2 soal tanpa bantuan di akhir | 12 soal |

**G5. Setiap unit berakhir dengan tugas komunikasi.** Paw 4 adalah praktik satu situasi utuh (pra-tugas: ingat ungkapan; tugas: obrolan, situasi, balasan dengan celah informasi; pasca-tugas: satu catatan bentuk). Obrolan kucing unit itu adalah versi terbuka dari tugas yang sama. (Willis, Ellis, Bryfonski dan McKay **[M]**, efek positif tetapi besarnya diperdebatkan)

**G6. Bentuk paw.** Paw 1 sampai 3 masing-masing satu topik dengan can-do sendiri; paw 4 praktik. Semua kata baru di paw berasal dari situasi paw itu. Pola ikut kalau situasinya butuh, tidak pernah jadi judul. (Irodori dan Marugoto: setiap pelajaran satu tujuan komunikasi **[K]**; Landasan P9)

**G7. Urutan dalam satu paw.** (VanPatten, Erlam dan Ellis **[E]**; Norris dan Ortega **[M]**)
1. **Kenalkan berseling (micro-batch)**: di pemutar sesi Paw (`LessonPlayer` + `buildInterleavedCards`), kartu kata tidak ditumpuk semua di awal, melainkan diselingi latihan ringan: **1–2 kata baru -> langsung soal pengenalan kata (`L02w`/`L03w`/`L04w`/`L05`) -> 1–2 kata berikutnya -> baru kartu pola** tepat sebelum soal kalimat pertama. Pola baru memakai kartu singkat (satu kalimat aturan, dua contoh, satu kontras kalau ada pasangan yang sering tertukar). (keputusan pemilik 10 Desember 2026)
2. **Pahami**: dengar atau baca, lalu pilih arti, gambar, atau situasi. Soal awal setelah kartu baru khusus pengenalan kata dan pemahaman ringan. Soal tepat sesudah **setiap** titik kartu (awal sesi, kelompok kata di tengah sesi, dan kartu pola, menurut jadwal `buildInterleavedCards` yang sama dengan pemutar) tidak pernah produksi (`L06`/`L06j`/`L07`/`L09`). Setiap kata baru wajib dilatih **minimal sekali** di sesi perkenalannya, dengan target 2 kali selama pengecoh sekelas G44 tersedia; soal tulis karangan tidak dihitung karena pemutar tidak mencatat butirnya. Kalau kata itu belum punya pengecoh yang layak dan belum punya kalimat, latihannya lewat pasangan (`L05`); pasangan karangan yang menempati sesi itu menunggu sesi berikutnya. Keduanya ditegakkan `scripts/check-paw-sessions.mjs` (keputusan pemilik 10 Desember 2026).
3. **Pakai terbimbing**: isi bagian kosong, susun kalimat, pilih balasan. Soal tulis (`L07`) **pertama** sebuah pola baru menunggu sampai pola itu sudah dilatih minimal **dua soal lain** (baca, dengar, susun, atau isian), supaya pengguna tidak langsung diminta menulis kalimat begitu kartunya tampil. Berlaku untuk Paw 1–168, ditata `tools/content-generator/pola_dulu.py` dan ditegakkan `scripts/check-paw-sessions.mjs` (dari laporan pengguna 25 Desember 2026).
4. **Bukti**: situasi dan balasan tanpa contoh di layar, lalu 2 soal tanpa bantuan.
Sesi 1 berhenti di langkah 3 untuk pola baru; sesi 2 mulai dari langkah 2 dengan kalimat baru dan sampai langkah 4.

**G8. Input bermakna per tahap.** Setiap tahap punya minimal satu teks utuh yang dipahami (cerita bergambar atau surat) dan satu obrolan kucing, hanya dari butir yang sudah diajarkan dengan paling banyak sekitar 2% kata asing yang diberi arti ketuk. (Nation, empat jalur **[P]**; input yang dipahami **[P]**)

**G9. Kontras dikenalkan setelah kedua anggotanya dikenal.** Pasangan yang sering tertukar oleh penutur bahasa Indonesia (に/で, に/へ, は/が, を/が, sopan/santai) dilatih dengan soal campur setelah keduanya diajarkan, bukan saat keduanya dikenalkan sekaligus. (Brunmair dan Richter **[M]**: interleaving paling berguna untuk kategori mirip yang harus dibedakan; Landasan bagian 4 **[P]**)

## 4. Kosakata dan pola: pemilihan dan urutan

**G10. Batas butir baru per sesi**: paling banyak 3 kata/kanji baru dan paling banyak 1 pola baru. Sesi yang mengenalkan pola baru paling banyak 2 kata/kanji baru. Berlaku merata untuk **seluruh Paw 1–156 (N5, N4, N3)** tanpa pengecualian Paw 1–36, dan **kartu kanji (`carrier`) ikut dihitung** dalam batas butir baru per sesi (ditegakkan `scripts/check-paw-sessions.mjs`; keputusan pemilik 10 Desember 2026). Kata yang dikenalkan dalam batas ini juga harus dilatih di sesi yang sama (G7 langkah 2), jadi kartu kata tidak pernah hanya dibaca lalu ditinggal. (beban kognitif **[P]**; Nakata dan Webb 2016 **[E]**: ukuran set bukan penentu ingatan, jadi batas ini **(pilihan desain)** untuk rasa mampu)

**G11. Urutan pemilihan butir** (urutan prioritas, yang pertama menang):
1. **Kebutuhan situasi paw** (analisis kebutuhan, Long **[K]**). Ungkapan yang dibutuhkan untuk menyelesaikan tugas paw masuk walaupun hurufnya belum dikenalkan.
2. **Kebutuhan hari pertama di Jepang** untuk Fukuoka: salam, terima kasih, maaf, tidak paham, minta diulang, perkenalan, lalu makan, belanja, arah, transportasi (urutan Irodori Starter **[K]**).
3. **Frekuensi** (BCCWJ, daftar Honda, *A Frequency Dictionary of Japanese* **[K]**): di antara kata yang sama-sama cocok dengan situasi, pilih yang paling sering. Kata frekuensi rendah yang tidak dibutuhkan situasi pindah ke tab Kata.
4. **Kemudahan huruf tidak pernah menjadi alasan memilih kata.** Huruf diambil dari kata paw, bukan kata dari huruf. (temuan audit, Restrukturisasi 1.4)

**G12. Ungkapan utuh dulu, bentuknya kemudian.** Ungkapan seperti わかりません, もういちど おねがいします, いただきます diajarkan sebagai satu potongan (chunk) dengan id ungkapan sendiri; bentuk tata bahasanya dijelaskan nanti dengan id pola terpisah. (bahasa formulaik, Boers dan Lindstromberg **[P]**; Irodori Starter tanpa penjelasan tata bahasa di pelajaran 1 dan 2 **[K]**)

**G13. Kata dikelompokkan per topik saat dikenalkan, dicampur saat diulang.** Kata baru satu sesi berasal dari satu topik. Campuran lintas topik terjadi di ulangan unit, tab Ulangan, sisipan SRS, dan tugas paw 4. (Brunmair dan Richter **[M]**: interleaving untuk kata lemah atau negatif; dalam topik juga lebih mudah diberi situasi)

**G14. Satu kata, satu arti utama di Fukuoka.** Kata dengan banyak arti dikenalkan dengan satu arti yang dipakai situasinya; arti lain dikenalkan sebagai butir baru di unit yang membutuhkan. **(pilihan desain)**

## 5. Pengulangan dan SRS

Angka di bawah menggabungkan riset (1.1) dengan keluhan pengguna. Riset mendukung banyak pertemuan **asal berjarak**; tidak ada riset yang mendukung mengulang kalimat yang sama berkali-kali dalam satu sesi.

**G15. Target pertemuan per kata**: 8 sampai 12 pertemuan berupa **mengingat** (bukan sekadar melihat) dalam minimal 4 sesi berbeda dalam 3 minggu sejak dikenalkan, dihitung dari konten pelajaran, ulangan unit, obrolan, cerita, dan SRS. Konten pelajaran sendiri menyumbang minimal 4 pertemuan di minimal 3 sesi; sisanya diserahkan ke SRS dan ulangan. (Uchihara dkk. **[M]**: manfaat naik sampai belasan; Webb 2007 **[E]**: 10 pertemuan cukup untuk mengenali, belum untuk memakai; jadi ungkapan inti yang harus diproduksi diberi target di ujung atas)

**G16. Batas di dalam satu sesi** (Rawson dan Dunlosky **[E]**: satu ingatan benar per sesi berjarak lebih baik dari tiga dalam satu sesi; Nakata 2017 **[E]**: di atas 5 tidak menambah):

| Aturan | Angka | Dasar |
| --- | --- | --- |
| Soal yang memuat satu kata, termasuk sisipan | paling banyak **4** | Nakata 2017, plateau di 5 |
| Kata baru di sesi perkenalannya | **2 soal kata** (kenalkan, lalu satu dengar atau arti), lalu paling banyak 2 kali di dalam kalimat | successive relearning |
| Soal yang memuat pola baru di sesi perkenalannya | paling banyak **6**, masing-masing kalimat berbeda (minimal 4 kalimat berbeda) | pola dipelajari dari banyak contoh; variasi contoh **[P]** |
| Pola lama | paling banyak **4** | sama dengan kata |
| Kalimat yang sama | paling banyak **2 kali per sesi** (dua bentuk soal berbeda, minimal 3 soal di antaranya) dan **4 kali per unit** | penolakan pengguna terhadap pengulangan; tidak ada bukti manfaat mengulang kalimat yang sama |
| Soal huruf | paling banyak **3** per sesi | 19% soal Fukuoka adalah huruf (audit) |
| Soal yang salah | diulang satu kali di sesi yang sama, minimal 3 soal kemudian | retrieval dengan umpan balik **[E]** |
| Sesi tanpa butir baru | tidak ada di paw 1 sampai 3 | audit: 30 dari 96 sesi Fukuoka |

**G17. Jadwal SRS** (`INTERVAL_HOURS` sekarang 4 jam, 1, 3, 7, 14, 30 hari): **dipertahankan**. Jarak melebar dan jarak tetap setara secara statistik (Kim dan Webb **[M]**); interval 1 sampai 7 hari sesuai dengan aturan 20 sampai 40% untuk rentang 1 bulan (Cepeda dkk. **[E]**). Dua penyesuaian:
- Sisipan kata lama di sesi pelajaran: paling banyak **3** dan **hanya yang jatuh tempo**. Kalau tidak ada yang jatuh tempo, tidak ada sisipan. (Restrukturisasi 2.3, sesuai)
- Kata yang sudah level 4 ke atas (diingat setelah 7 hari) tidak lagi disisipkan ke sesi pelajaran; hanya muncul di tab Ulangan atau di kalimat yang memang membutuhkannya. **(pilihan desain)** mengurangi rasa "itu lagi itu lagi" tanpa mengurangi jadwal SRS.

## 6. Jenis soal: apa yang dilatih dan berapa banyak

**G18. Peta jenis soal.**

| Jenis | Melatih | Golongan |
| --- | --- | --- |
| L04 gambar, L03 arti, L05 pasangkan | mengenali arti kata | pengenalan |
| L01 baca huruf, L08 menulis huruf | mengenali dan membentuk huruf | huruf (dihitung terpisah) |
| L02 dengar lalu pilih, L03 arti kalimat, L04 pilih kalimat dari arti, baca papan | memahami kalimat lewat telinga atau mata | pemahaman |
| L09 isi bagian kosong, L04 ubah bentuk, pilih partikel | memilih bentuk yang tepat dalam konteks | produksi terbimbing |
| L06 susun kalimat (ke Jepang), L07 ketik | menyusun kalimat sendiri | produksi |
| situasi ("Kamu mau ... Kamu bilang ..."), balasan, obrolan kucing | memakai bahasa untuk tujuan | tugas (bukti can-do) |

**G19. Proporsi** **(pilihan desain**, diarahkan empat jalur Nation **[P]** dan input dulu untuk pemula **[E]**):

| Tempat | Pengenalan | Pemahaman | Produksi terbimbing dan produksi | Tugas |
| --- | --- | --- | --- | --- |
| Sesi 1 paw | 25 sampai 35% | 35 sampai 45% | 15 sampai 25% | 0 sampai 10% |
| Sesi 2 paw | 10 sampai 20% | 25 sampai 35% | 30 sampai 40% | 15 sampai 25% (minimal 2 soal bukti) |
| Paw 4 praktik | 0 sampai 10% | 20 sampai 30% | 20 sampai 30% | 40 sampai 50% |
| Ulangan unit | 0 sampai 15% | 25 sampai 35% | 20 sampai 30% | minimal 30% |

Batas tambahan:
- L06 susun kalimat tidak pernah menjadi soal pertama untuk pola baru, dan paling banyak 3 per sesi; buktinya sebagai latihan tata bahasa belum ada (Landasan bagian 6 **[P]**). Pengecualian sesi Paw (keputusan pemilik, 23 November 2026, diubah 26 November 2026): di jari 1 sampai 3, sesi 2 dan sesudahnya minimal sepertiganya soal susun (L06) atau tulis (L07), jadi L06 boleh lebih dari 3, tetapi tidak pernah berturut-turut dan tiap soal susun membawa satu ubin pengecoh. Soal tulis (L07) paling banyak 2 per sesi di jari 1 sampai 3. Jari 4 (praktik) dikecualikan dan mengikuti baris Paw 4 praktik di tabel di atas. Dijaga `sessions.py` (`FINGERS`, `MAX_WRITES`) dan `scripts/check-paw-sessions.mjs`.
- L05 pasangkan paling banyak 1 per sesi, hanya mulai sesi kedua kata itu, satu topik.
- Soal huruf tidak dihitung dalam proporsi di atas dan paling banyak 3 per sesi (G16).
- Seperempat sampai sepertiga soal pemahaman memakai suara (dengar), supaya jalur dengar tidak kalah dari baca.

## 7. Anti-rancu dan kesetiaan terjemahan

**G20. Satu soal, satu jawaban yang jujur.** Prinsip umum: pengguna yang menjawab benar menurut artinya tidak boleh disalahkan, dan pengguna tidak boleh bisa menebak benar tanpa memahami. (validitas tes, praktik penyusunan soal **[P]**; Restrukturisasi 2.4) Aturan yang diperiksa generator dan `check:content`:
1. **Kata tunjuk setia** dua arah: "ini/itu/sini/situ/sana" di Indonesia hanya kalau Jepangnya memuat これ, それ, あれ, この, その, あの, ここ, そこ, あそこ, こちら, dan sebaliknya; "itu" penanda topik ditandai `topic_itu`.
2. **Tingkat sopan setia**: ありがとう = "Makasih", ありがとうございます = "Terima kasih"; bentuk santai di Jepang diterjemahkan santai di Indonesia, dan pengecoh tidak boleh hanya beda tingkat sopan kecuali soalnya memang tentang sopan dan santai (dengan konteks lawan bicara di prompt).
3. **Tidak ada prompt satu frasa benda** untuk soal produksi 〜です ("Teh.", "Air."). Tulis lengkap, beri konteks (`context`), atau jadikan soal arti.
4. **Jawaban setara diterima** (`alt_jp`) dan tidak pernah dipakai sebagai pengecoh.
5. **Pengecoh tidak hampir sama** dengan jawaban (hanya beda です, はい、, tanda baca, atau urutan).
6. **Satu teks Indonesia, satu kalimat Jepang** per kota, kecuali `alt_jp`.
7. **Pengecoh arti tidak boleh juga benar** untuk kalimatnya.
8. **Terjemahan mengikuti aturan bahasa CLAUDE.md 3** ("adalah" untuk identitas, "Saya" dan "Apakah" untuk bentuk sopan).
9. **Pengecoh harus masuk akal**: sejenis, bentuk sama, dan sudah dikenal pengguna; pengecoh yang bisa dibuang hanya karena belum pernah dilihat tidak menguji apa pun.

## 8. Umpan balik korektif

**G21. Umpan balik salah ringkas dan terkunci di tempat.** Pada semua soal pilihan (termasuk L09 dan Latsol JLPT), seluruh pilihan tetap di posisinya sesudah dijawab: pilihan benar disorot hijau, pilihan yang diklik disorot merah, dan sisanya redup. Lembar umpan balik bawah tampil ringkas di ruang cadangan tanpa menggeser soal dan tanpa kartu jawaban benar terpisah atau teks koreksi panjang (selaras dengan `docs/Pedoman_Tata_Letak_Soal_atum.md` bagian 11 dan `docs/Standar_Kualitas_Produk_atum.md` bagian 2). Pada soal ketik atau susun kalimat, jawaban benar tetap ditampilkan ringkas di lembar bawah. Soal yang salah diulang sekali di sesi yang sama (G16). (Li 2010 **[M]**; Lyster dan Saito **[M]**; Deci dkk. **[M]**)

Pujian setelah benar boleh singkat dan beragam; yang lebih bermakna adalah pujian yang menyebut kemampuan ("Kamu sudah bisa menolak dengan sopan"), dipakai di akhir paw dan unit, bukan setiap soal. (Deci dkk. **[M]**: umpan balik informatif, bukan pengendali)

## 9. Menilai kemajuan

**G22. Kemajuan diukur dengan kemampuan dan ingatan, bukan XP.** XP tetap ada sebagai ukuran kerja, tetapi layar kemajuan (Profil, lembar unit, kartu kota) menampilkan:
1. **Can-do yang tercapai**: paw dan unit yang buktinya lulus, ditulis sebagai kalimat kemampuan, dengan cek diri opsional ("Aku bisa ini" atau "Belum yakin") seperti Can-do Check di Marugoto dan Irodori **[K]**.
2. **Kata yang benar-benar diingat**: jumlah butir yang dijawab benar setelah jeda minimal 7 hari (SRS level 4 ke atas), bukan jumlah kata yang pernah dilihat. (tes tunda adalah ukuran yang dipakai semua riset 1.1 **[M]**)
3. **Ulangan unit kumulatif**: mulai Unit 3, setiap ulangan unit memuat 20 sampai 30% soal dari dua unit sebelumnya, supaya kelulusan juga bukti ingatan, bukan hanya hafalan hari itu. (successive relearning **[E]**)
4. **Tes tiket kota** tanpa bantuan sebagai bukti can-do kota.

Gamifikasi (XP, streak, koban, kostum) dipakai untuk membantu kembali, bukan sebagai ukuran belajar. (Sailer dan Homner **[M]**; Hanus dan Fox **[E]**; Mekler dkk. **[E]**: poin menaikkan jumlah kerja, bukan motivasi)

## 10. Motivasi dan hadiah

**G23. Hadiah mengakui pencapaian bermakna, bukan membayar setiap soal.** Teori determinasi diri: motivasi bertahan kalau pengguna merasa mampu (kompetensi), memilih sendiri (otonomi), dan terhubung (keterhubungan). Hadiah nyata yang diharapkan dan bergantung pada kerja menurunkan minat; hadiah yang memberi informasi tentang kemampuan tidak. (Deci, Koestner, Ryan 1999 **[M]**) Aturannya:
1. Koban diberi untuk **selesai pertama kali** sesuatu yang punya can-do (paw, ulangan unit, ujian tahap, surat, cerita) dan untuk **kebiasaan yang sehat** (target harian, minggu aktif), tidak untuk mengulang soal atau sesi yang sama.
2. Hadiah diumumkan bersama kemampuannya ("Unit 3 lulus: kamu bisa memperkenalkan diri. +40 koban"), supaya hadiah menjadi tanda kemampuan, bukan tujuan.
3. Ada batas harian, supaya cara tercepat mendapat koban tetap belajar hal baru dengan jarak yang sehat, bukan menggiling. (G16 dan G17)
4. Kehilangan tidak dipakai sebagai ancaman: streak putus tidak menghapus koban atau kostum. (analisis forum Duolingo **[P]**: motivasi turun saat streak putus)
5. Hadiah kejutan (tidak diumumkan sebelumnya, misalnya set kostum dari ujian tahap) boleh, karena hadiah tak terduga tidak menurunkan minat di meta-analisis yang sama. **[M]**

Rinciannya di `docs/Ekonomi_Koban_atum.md`.

## 11. Daftar periksa unit baru

Sebelum spesifikasi unit di-commit, jawab semua dengan "ya":

**Tujuan dan bukti**
- [ ] Can-do unit dan can-do keempat paw tertulis sebagai kata kerja dan situasi, selaras dengan can-do kota (G1, G4).
- [ ] Paw 4 adalah tugas komunikasi satu situasi (G5), dan ulangan unit minimal 30% soal tugas.
- [ ] Setiap paw punya minimal 2 soal bukti di sesi terakhirnya (G4).

**Isi**
- [ ] Semua kata baru di paw berasal dari situasi paw itu; tidak ada kata yang dipilih karena hurufnya (G6, G11).
- [ ] Paling banyak 3 butir baru dan 1 pola baru per sesi; sesi dengan pola baru paling banyak 2 kata baru (G10).
- [ ] Ungkapan yang dibutuhkan situasi diajarkan utuh (G12).
- [ ] Kontras yang sering tertukar dilatih setelah kedua anggotanya dikenal (G9).
- [ ] Ada cerita, surat, atau obrolan di tahap ini yang memakai butir unit (G8).

**Pengulangan**
- [ ] `audit.py` lolos batas G16 (kata 4, pola baru 6, kalimat 2 per sesi dan 4 per unit, huruf 3).
- [ ] Setiap kata baru muncul di minimal 3 sesi pelajaran dan target pertemuan G15 tercapai bersama SRS.
- [ ] Tidak ada sesi tanpa butir baru di paw 1 sampai 3.

**Soal**
- [ ] Proporsi jenis soal per sesi masuk rentang G19.
- [ ] Generator `strict` lolos aturan anti-rancu G20 tanpa peringatan.
- [ ] Soal pilihan menyorot jawaban benar dan salah di tempat dengan lembar umpan balik ringkas, dan soal ketik atau susun menampilkan jawaban benar ringkas (G21).
- [ ] Ulangan unit memuat 20 sampai 30% soal dari dua unit sebelumnya (mulai Unit 3) (G22).

**Huruf, kanji, dan Kata** (bagian 14 sampai 16)
- [ ] Huruf yang diuji di unit sudah dikenalkan; pasangan huruf mirip tidak dikenalkan di sesi yang sama (G24, G27).
- [ ] Kanji baru unit paling banyak 8, masing-masing punya kata yang sudah dikenal pengguna, dan soal cara baca hanya menguji bacaan dalam kata (G32, G33, G35).
- [ ] Kata benda bergambar yang keluar dari pelajaran menjadi kata koleksi, tidak hilang dari tab Kata (G39).

**Bahasa dan aset**
- [ ] Teks Indonesia mengikuti CLAUDE.md aturan 3; terjemahan Inggris di `content/i18n/en.json`.
- [ ] Teks Jepang baru direkam (`npm run voice`).

## 12. Sumber yang belum bisa dibuka atau diverifikasi

- Teks lengkap Kim dan Webb 2022, Uchihara dkk. 2019, Nakata dan Webb 2016, Nakata 2017, Li 2010, Lyster dan Saito 2010, Norris dan Ortega 2000, Spada dan Tomita 2010: hanya abstrak, katalog, atau kutipan sekunder. Angka efek Norris dan Ortega sengaja tidak dikutip karena belum terbaca.
- Webb 2007: ringkasan sekunder tidak seragam (10 pertemuan "belum cukup untuk memakai" lawan "1 sampai 4 cukup untuk arti"); dipakai hanya sebagai petunjuk.
- Daftar Can-do Irodori Starter per pelajaran: PDF Can-do Check belum terbuka; urutan topik diambil dari daftar isi Starter (Landasan bagian 1).
- Daftar topik Marugoto per level ([topic sheet](https://www.marugoto.jpf.go.jp/en/assets/docs/teacher/feature/topic_sheet.pdf)): hanya potongan.
- Cakupan teks 1.000 dan 2.000 kata bahasa Jepang dari BCCWJ: belum ditemukan angka yang bersumber jelas.
- Studi bermutu tentang alasan pengguna aplikasi bahasa berhenti: belum ditemukan; yang ada tesis mahasiswa dan analisis forum.
- Interleaving untuk tata bahasa bahasa kedua: belum ditemukan studi khusus; aturan G9 memakai temuan umum Brunmair dan Richter.
- **Bagian 13 sampai 16 (huruf, kanji, Kata)**: teks lengkap tidak bisa dibuka dari lingkungan kerja (host diblokir): Manalo dan Mizutani 2004 dan Flaherty dan Noguchi 1998 (*JALT Journal*), Matsunaga 2003 (repositori JF), Guan dkk. 2011 (LRDC Pitt), Okuyama 2007 (*CALICO*), Seyll dan Content 2022 (*Frontiers*). Angkanya dari abstrak dan hasil pencarian. Hasil Manalo dan Mizutani 2004 belum diketahui.
- Quackenbush dkk. 1989 dan Longcamp dkk. 2005, 2008, Tinkham 1993 dan 1997: hanya kutipan sekunder. Atribusi temuan "kelompok tematik membantu" ke Tinkham 1997 perlu dicek.
- Mori 2002 (*Applied Psycholinguistics*, kanji dalam konteks lawan sendirian): hasilnya belum terbaca, jadi G33 bersandar pada pendapat praktisi dan Guan dkk.
- Chikamatsu tentang urutan kanji untuk pemelajar asing: tidak ditemukan. Klaim blog bahwa metode radikal dan mnemonik "terbukti" untuk 2.000 kanji dalam setahun tidak bersumber dan tidak dipakai.
- Klaim "studi Universitas Tokyo 2023: pengguna furigana lebih rendah ingatan kanjinya" tidak bisa diverifikasi dan tidak dipakai.

## 13. Huruf, kanji, dan tab Kata: ringkasan riset

Ditambahkan 14 November 2026 atas permintaan pemilik supaya Pedoman juga mencakup tab Huruf (kana dan kanji) dan tab Kata sebelum disetujui. Riset lewat pencarian web; teks lengkap sumber utama tidak bisa dibuka dari lingkungan kerja (host diblokir), jadi semua angka di bawah berasal dari abstrak atau kutipan sekunder dan diberi tanda **(abstrak)** atau **(sekunder)**. Daftar sumber yang belum terbaca ada di bagian 12.

### 13.1 Bukti

| Temuan | Sumber | Implikasi untuk atum |
| --- | --- | --- |
| **Mnemonik gambar untuk hiragana: hasilnya campuran.** Quackenbush dkk. 1989 menemukan kelompok mnemonik (gambar dan bunyi dari *Hiragana in 48 Minutes*) lebih baik di tes tunda daripada kelompok kartu. Matsunaga 2003 (66 pemula, 40 hiragana, empat tutorial komputer) tidak menemukan keunggulan gambar dan bunyi, baik segera maupun tunda. Kondo (petunjuk visual, kalimat mnemonik bahasa Inggris, keduanya, atau tanpa) tidak menemukan beda bermakna. Mnemonik yang dibuat sendiri disebut mungkin lebih kuat dari yang diberikan. | Quackenbush, Nakajo, Nagatomo, Ohso 1989 **[E]** (sekunder); Matsunaga 2003, *Sekai no Nihongo Kyōiku* 13 **[E]** ([CiNii](https://cir.nii.ac.jp/crid/1390009224882398592)) (abstrak); Kondo, presentasi Yale 2011 **[P]**; Manalo dan Mizutani 2004, *JALT Journal* 26(1) **[E]** (belum terbaca) | mnemonik boleh jadi petunjuk ringan, bukan inti; inti tetap mengingat berjarak (G25) |
| **Menulis tangan membantu mengenali bentuk huruf baru**, lebih dari mengetik. Pada orang dewasa dan anak, huruf baru yang dipelajari dengan menulis lebih baik dikenali dan dibedakan arahnya. Seyll dan Content menemukan "menyusun" huruf dari potongan (analisis visual tanpa gerak menulis) sama baiknya dengan menulis, keduanya di atas mengetik: manfaatnya terutama dari memperhatikan bagian-bagian bentuk. | Longcamp dkk. 2005, 2008 **[E]** (sekunder); Seyll dan Content 2022, *Frontiers in Psychology* 12:726454 **[E]** (abstrak) | menulis dipandu untuk huruf baru dipertahankan; soal "susun dari bagian" setara untuk yang melewati menulis (G26) |
| **Untuk aksara Tionghoa sebagai bahasa kedua**, menulis tangan menguatkan pengenalan bentuk dan hubungan bentuk dengan arti; mengetik lewat pinyin hanya menguatkan bunyi. Tinjauan Lyu dkk. sampai pada pola yang sama. | Guan, Liu, Chan, Ye, Perfetti 2011, *Journal of Educational Psychology* 103 **[E]** (abstrak); Lyu, Lai, Lin, Gong 2021, tinjauan sintesis **[M]** (abstrak) | menulis kanji berguna untuk mengingat bentuk, tetapi mahal waktu; opsional untuk pemula (G38) |
| **Tampilkan aksaranya dulu, bantuan bunyinya sesudah.** Karakter yang ditampilkan 5 detik sebelum pinyin dan terjemahan dipelajari lebih cepat daripada yang ditampilkan bersamaan; bantuan yang datang bersamaan "menghalangi" perhatian ke bentuk. | Chung 2002, 2003, *Journal of Behavioral Education* 12(3) **[E]** (abstrak) | di soal membaca kanji, bacaan datang sesudah menjawab (G36); alasan untuk menyarankan mematikan romaji (G30) |
| **Romaji tidak menambah kosakata pemula.** Pemula yang diberi romaji di atas hiragana, gambar, dan suara tidak mempelajari lebih banyak kata daripada yang tanpa romaji. Pinyin di layar hanya membantu pemelajar yang sudah punya pengetahuan awal. | Okuyama 2007, *CALICO Journal* **[E]** (abstrak); tesis UNT tentang pinyin **[P]** | romaji per huruf adalah jembatan, dengan saran mematikan yang jelas (G30) |
| **Huruf mirip dan っ adalah kesalahan paling umum** pemelajar Indonesia dan lainnya untuk katakana (シ/ツ, チ/テ, bunyi panjang, sokuon); pemelajar mulai membedakan pasangan mirip setelah beberapa pertemuan. | Nakayama dan Morita, CATJ 30 **[P]**; studi kesalahan katakana siswa SMA dan mahasiswa Indonesia (UNESA, UNRI) **[P]** | latihan kontras pasangan mirip setelah keduanya dikenal (G27) |
| **Analisis komponen kanji** menghasilkan ingatan lebih baik daripada kanji utuh (30 kanji, lima pertemuan, pemelajar dewasa di Jepang dan Irlandia). Radikal bermakna membantu pemula dari latar non-kanji (studi kuasi-eksperimen Indonesia, 116 mahasiswa Malaysia untuk kanji di atas 10 goresan). Kesadaran struktur pemelajar sering tidak konsisten. | Flaherty dan Noguchi 1998, *JALT Journal* 20(2) **[E]** (abstrak); studi Indonesia (*Japanedu*) dan Malaysia (*GEMA Online*) **[E]** (abstrak); EAJS 2026 **[P]** | komponen dikenalkan seperlunya di kartu kanji, bukan daftar radikal terpisah (G34) |
| **Urutan kanji untuk orang dewasa**: urutan kelas sekolah Jepang dibuat untuk anak penutur asli; usulan untuk pemelajar asing menggabungkan frekuensi, tujuan belajar, dan "biaya belajar" (komponen yang sudah dikenal). | Librenjak 2021, 2022 (York St John) **[P]** | urutan atum: kebutuhan situasi, lalu frekuensi, lalu komponen (G31) |
| **Furigana**: membantu menebak kata yang belum dikenal dan membaca segera, tidak menaikkan pemahaman teks pendek, dan pemakaian yang sering berkorelasi lemah dengan kemampuan baca kanji yang lebih rendah (mahasiswa Indonesia; penulisnya menyarankan furigana dikurangi bertahap). | tesis BYU **[E]** (abstrak); studi korelasional mahasiswa Indonesia (*Hikari*, UNESA) **[P]**; *Japanese Journal of Psychology* 50(2) **[E]** (abstrak) | saat Nyala, furigana tampil pada kanji belum dikenal dan otomatis hilang pada kanji yang sudah dipelajari; pengguna juga bisa mematikannya penuh (G36) |
| **Gambar tidak otomatis lebih baik dari terjemahan.** Kata asing dari gambar tidak lebih diingat daripada dari terjemahan karena pemelajar terlalu yakin; begitu rasa terlalu yakin dihilangkan lewat latihan mengingat, gambar unggul. | Carpenter dan Olson 2012, *JEP: LMC* 38(1) **[E]** (abstrak); Carpenter dan Geller 2019 **[E]** | kartu bergambar selalu diikuti soal mengingat, bukan hanya dilihat (G41) |
| **Kata yang maknanya sangat mirip (satu kategori sempit) lebih sulit dipelajari bersamaan**; kelompok tematik (satu situasi) tidak bermasalah atau membantu. Hasil studi baru campuran. | Tinkham 1993, 1997 **[E]** (sekunder); Nakata dan Suzuki 2019, *SSLA* 41 **[E]** (abstrak); Brunmair dan Richter 2019 **[M]** | tab Kata per topik situasi, tetapi satu sesi tidak berisi tiga kata sekategori sempit (G40) |
| **Mengingat reseptif lebih cepat, produktif lebih kuat untuk produksi.** Format mengingat (bukan memilih) lebih baik untuk pengetahuan ejaan produktif; format mengenali lebih hemat untuk tahap awal. | tinjauan Nakata (Hawaii, *Language Learning & Technology*) **[P]**; studi *IRAL* 2015 **[E]** (abstrak) | latihan kata bergerak dari pilih ke susun atau ketik setelah kata dikenal (G41) |

Bukti jarak dan mengingat di bagian 1.1 (Kim dan Webb, Cepeda dkk., Rawson dan Dunlosky) berlaku juga untuk huruf, kanji, dan kata: tidak ditemukan alasan untuk jadwal yang berbeda.

### 13.2 Bukti yang tidak ditemukan

- Studi tentang **ukuran kelompok kana per sesi** yang optimal: tidak ditemukan. Angka di G24 adalah pilihan desain, diarahkan oleh Nakata dan Webb 2016 (ukuran set tidak penentu ingatan) dan G10.
- Patokan **kecepatan membaca kana** yang menandai "lancar" untuk pemelajar asing: tidak ditemukan. Angka di G29 pilihan desain.
- Studi langsung **romaji per huruf lawan romaji per kata**: tidak ditemukan. G30 memakai temuan Chung dan Okuyama hanya sebagai alasan menyarankan mematikan; tampilannya mengikuti keputusan pemilik (Nyala atau Mati).
- Studi terkontrol **kanji lewat kata lawan kanji sendirian**: hanya Mori 2002 (*Applied Psycholinguistics*, menebak arti gabungan kanji dari konteks dan bagian kata, hasil belum terbaca) dan pendapat praktisi.
- Jumlah **kanji baru per sesi atau minggu** yang optimal: tidak ditemukan.

## 14. Hiragana dan katakana

**G24. Urutan dan ukuran kelompok.** Hiragana dulu, lalu katakana; di dalam aksara: huruf dasar (gojūon) per baris tabel, lalu dakuten dan handakuten, lalu huruf gabungan (yōon), lalu っ dan bunyi panjang. Tab Huruf mengenalkan **satu baris (paling banyak 5 huruf)** per sesi, seperti sekarang (`nextKanaToLearn`). Di pelajaran kota pemula paling banyak **4 huruf baru per sesi** dan huruf diambil dari kata paw (G11). **(pilihan desain**, Nakata dan Webb **[E]**: ukuran set bukan penentu; batasnya untuk rasa mampu)

**G24, kata kana (keputusan pemilik, 28 November 2026).** Kata contoh dan soal di tahap kana, tes bagian kana, dan tes penempatan kana paling banyak 5 mora. Kata katakana hanya dari daftar kata serapan yang akrab bagi orang Indonesia (`FAMILIAR_LOANWORDS` di `tools/content-generator/kana_stage.py`, seperti コーヒー, ジュース, テレビ, ホテル, パーティー); bunyi serapan (ティ, ファ, フォ, ウェ) memakai kata yang paling umum (パーティー, カフェ, ソファ, フォーク). Pemula belum lancar keyboard katakana, jadi soal katakana lebih dari 3 huruf berupa dengar lalu pilih tulisannya, bukan ketik (`KATA_TYPE_MAX` di `src/domain/kanaGate.ts`). Diperiksa `check:content`.

**G25. Mnemonik gambar sebagai petunjuk, bukan inti.** Kartu huruf baru boleh memberi satu petunjuk bentuk singkat ("し seperti kail pancing") yang tidak dibacakan, dan tidak diuji. Keputusan pemilik 22 Desember 2026: semua huruf dasar (46 hiragana dan 46 katakana) punya satu gambar cara ingat di halaman sesudah kartu huruf baru dan di lembar huruf, bukan hanya pasangan mirip; huruf bertitik dan gabungan tidak. Inti hafalan tetap soal mengingat berjarak. (Quackenbush dkk. **[E]** positif, Matsunaga dan Kondo **[E]** nihil: bukti campuran, jadi biayanya harus kecil)

**G26. Kenali dulu, tulis untuk mengingat bentuk.** Urutan per huruf baru: lihat dan dengar, gores dipandu satu kali (L08), lalu soal mengenali (baca, dengar, pasangkan). Menulis tidak pernah menjadi syarat lulus sesi: tombol Lewati tetap ada, dan yang melewati menulis mendapat soal "susun hurufnya" atau soal pembeda bentuk sebagai pengganti analisis bentuk. Menulis dari ingatan dipakai di Latihan untuk huruf level 2 ke atas. (Longcamp dkk. **[E]**; Seyll dan Content **[E]**: analisis bentuk yang penting, bukan geraknya saja)

**G27. Huruf mirip dilatih sebagai kontras setelah keduanya dikenal.** Pasangan dan kelompok yang sering tertukar: シ/ツ, ソ/ン, ノ/メ, チ/テ, ク/ケ/タ, ウ/ワ/フ, コ/ユ/ロ, ぬ/め, わ/れ/ね, る/ろ, は/ほ, さ/ち, き/さ, い/り, あ/お (daftar `confusable.ts` sudah ada). Aturannya:
1. Dua anggota pasangan tidak dikenalkan di sesi yang sama (urutan baris tabel sudah memisahkannya; pemeriksa memastikan).
2. Setelah anggota kedua dikenalkan, sesi berikutnya memuat satu kartu kontras (satu kalimat beda goresan: "シ goresannya naik dari kiri bawah, ツ turun dari atas") dan dua soal pembeda dengan pengecoh pasangannya. (G9; Brunmair dan Richter **[M]**: campuran paling berguna untuk kategori mirip)
3. Pengecoh huruf mirip hanya dipakai kalau kedua huruf sudah dikenal (G20 no. 9).

**G28. Waktu dakuten, huruf gabungan, dan っ.**
- **Dakuten** (が) dikenalkan setelah baris dasarnya mencapai level 2; kartunya menunjukkan hubungan か + ゛ = が (sudah ada).
- **Huruf gabungan** (きゃ) setelah huruf い-kolom barisnya dan baris や dikenal.
- **っ dan bunyi panjang** (おかあさん, コーヒー, ー) dikenalkan lewat **kata**, bukan huruf sendirian, karena kesulitannya ada di bunyi kata (soal baca kata yang rawan, seperti di tes penempatan). Katakana ー bersama baris katakana pertama yang membutuhkannya.
- Kata situasi di pelajaran boleh memakai bentuk ini sebelum dikenalkan, dengan suara dan romaji (G11, G12); yang diuji sebagai huruf hanya yang sudah dikenalkan.

**G29. Pengulangan berjarak dan ukuran "bisa".** Huruf memakai jadwal SRS yang sama (G17). Di pelajaran paling banyak 3 soal huruf per sesi (G16); latihan huruf yang lebih banyak di tab Huruf. Tingkatan:

| Status | Syarat | Dipakai untuk |
| --- | --- | --- |
| dikenal | level 2 (benar sekali setelah jeda 1 hari) | hitungan kemajuan huruf di tab Huruf (bukan untuk menyembunyikan romaji, lihat G30) |
| lancar | level 4 (benar setelah jeda 7 hari) **dan** di Latihan terakhir benar dengan rata-rata di bawah 3 detik per huruf | saran mematikan romaji (G30), lencana Penakluk Kana |
| dikuasai | level 6 | tanda di petak tab Huruf |

Kecepatan dihitung dari soal baca huruf (L01) di tab Huruf saja, bukan soal kata. **(pilihan desain**: tidak ditemukan patokan kecepatan untuk pemelajar asing; 3 detik dipilih supaya membaca satu kata pendek tidak lebih dari beberapa detik)

**G30. Romaji per huruf (Nyala/Mati): konsisten, dimatikan oleh pengguna sendiri.** Keputusan pemilik (14 November 2026): bantuan bacaan yang menghilang sendiri ("bolong") membingungkan, jadi romaji dan furigana hanya **Nyala** atau **Mati**. Konsistensi lebih penting daripada penyusutan bertahap; penyusutan dipindah menjadi pilihan pengguna lewat saran (no. 4). Riset Chung dan Okuyama tetap dipakai sebagai alasan menyarankan mematikan, bukan untuk menyembunyikan romaji secara otomatis.
1. **Nyala** menampilkan romaji di bawah **setiap** huruf, tanpa pengecualian dan tanpa melihat level hafalan.
2. **Mati** tidak menampilkan romaji sama sekali; mengetuk kata tetap memberi bacaan (bantuan sesudah mencoba, Chung **[E]**).
3. Soal yang menguji huruf (L01, susun huruf, tes penempatan) tidak pernah menampilkan romaji, apa pun pengaturannya (sudah berlaku).
4. **Saran mematikan** muncul sekali sebagai kartu ringan (bukan pemberitahuan berulang) saat salah satu terpenuhi: semua hiragana **lancar** (G29), atau ujian gerbang kana lulus. Kartu yang sama untuk katakana. Pengguna boleh menolak; saran tidak muncul lagi sampai aksara berikutnya. (Okuyama **[E]**: romaji tidak menambah kata; Deci dkk. **[M]**: pilihan sendiri menjaga motivasi, jadi tidak dipaksa)
5. Romaji tidak dipakai untuk kanji; kanji memakai furigana (G36). Dalam satu kalimat tidak ada huruf yang bercampur romaji dan furigana (keputusan B3 tetap).

## 15. Kanji

**Keadaan atum sekarang** (`audit.py`, 14 November 2026): 253 kartu kanji (Fukuoka 0, Hiroshima 103, Okayama 36, Kobe 114), 0 kanji tanpa kartu. Kanji mulai Hiroshima Tahap 2 (`KANJI_START = 'u4'`), paling banyak 8 per unit dengan ramp 4, 4, 6, 6 (`KANJI_PER_UNIT`, `KANJI_RAMP`), dikenalkan ke kalimat lewat `kanji_form()` untuk kata yang sudah dikenal dalam kana, dan kanji baru lewat `kanji()`. Tab Huruf > Kanji mengenalkan 2 kanji per sesi dengan urutan rak tema (`kanjiOrder`), dan hafalan dicatat per kanji (`kanji:X`) serta per pasangan kanji dan kata (`kanjiword:`). Saat Furigana Nyala, furigana tampil untuk kanji yang belum dipelajari dan otomatis hilang pada kanji yang sudah dipelajari (G36, G45).

**G31. Urutan kanji: kebutuhan situasi, frekuensi, lalu komponen.** Urutan pertimbangan:
1. Kanji yang dibutuhkan situasi kota (papan, harga, menu, stasiun, nama hari) dan muncul di kata unit itu.
2. Di antara yang setara, **frekuensi** lebih tinggi lebih dulu (daftar frekuensi kanji koran atau BCCWJ **[K]**).
3. Di antara yang setara, kanji yang menjadi **komponen** kanji berikutnya lebih dulu (人 sebelum 休, 木 sebelum 本).
4. Urutan kelas sekolah Jepang **tidak** dipakai sebagai acuan. (Librenjak **[P]**; kelas sekolah dibuat untuk anak penutur asli)
Rak tema di tab Huruf tetap; urutan di dalam rak mengikuti kemunculan di unit (sudah), dengan frekuensi sebagai pemecah seri. **Kanji tidak dimulai sebelum kana dasar tamat** (keputusan "Kana dulu, baru kanji" tetap).

**G32. Jumlah kanji baru.** Paling banyak **8 per unit** dengan ramp di unit kanji pertama (sudah), dan **2 per sesi** Pelajari kanji di tab Huruf (sudah). Sesi Pelajari kanji boleh **3** kalau ketiganya sederhana (5 goresan atau kurang) dan salah satunya komponen yang lain. **(pilihan desain**; tidak ditemukan studi jumlah optimal; Nakata dan Webb **[E]**: ukuran set bukan penentu, jadi batasnya untuk beban dan rasa mampu)

**G33. Kanji dikenalkan lewat kata yang sudah dikenal.** Kanji pertama kali tampil sebagai bentuk tulis kata yang sudah dikenal pengguna dalam kana atau suara (`kanji_form`, sudah). Kartu kenalan kanji dimulai dari **kata itu** (がっこう jadi 学校), lalu kanji sendirian dengan arti dan bacaan yang dipakai kata itu. Kanji yang belum punya kata yang dikenal pengguna tidak dikenalkan; ia menunggu katanya. (Guan dkk. **[E]**: hubungan bentuk dan arti yang dikuatkan; pengetahuan kata yang sudah ada memberi pengait, pendapat praktisi **[P]**)

**G34. Komponen dan mnemonik seperlunya.** Kartu kanji menampilkan **satu** komponen bermakna kalau komponen itu muncul di minimal 3 kanji atum (亻 orang, 氵 air, 口 mulut, 木 pohon, 日 matahari, 言 kata), dengan satu kalimat pengait ("休: orang 亻 bersandar di pohon 木 = istirahat"). Tidak ada pelajaran radikal terpisah dan nama radikal tidak diuji. Keputusan pemilik 22 Desember 2026: semua kanji bertahap mendapat cara ingat yang menamai sampai tiga bagiannya, atau gambar untuk kanji yang bentuknya memang gambar, dengan satu kalimat pengait. Kanji yang ceritanya dipaksakan dibiarkan kosong. Pengait ditulis di `tools/memory-art/kanji.mjs`. (Flaherty dan Noguchi **[E]**, studi Indonesia dan Malaysia **[E]**: kecil tetapi searah; mnemonik kanji kata kunci ala Heisig adalah praktik umum **[P]**)

**G35. Bacaan: yang dipakai kata dulu.** Yang diajarkan dan diuji adalah **bacaan yang muncul di kata yang sudah dikenal**. Kanji yang berdiri sendiri sebagai kata biasanya kun (山 やま, 水 みず); yang muncul di gabungan biasanya on (学校 がっこう). Kartu boleh menampilkan bacaan lain sebagai informasi kecil, tetapi soal cara baca (L04 `reading`) hanya menguji bacaan dalam kata, tidak pernah "on-yomi 学 apa". (G14 satu arti utama; pendapat pengajar **[P]**)

**G36. Furigana: Nyala (hilang otomatis pada kanji yang sudah dipelajari) atau Mati.** Selaras dengan `docs/Keputusan_atum.md` bagian 6 dan G45: saat **Nyala**, furigana tampil sejajar per kanji (jukugo ruby JIS X 4051) untuk kanji yang belum dipelajari, dan **otomatis hilang pada kanji yang sudah dipelajari** agar kemampuan baca kanji tetap terasah (pengguna tetap bisa mengetuk kata untuk melihat bacaan). Saat **Mati**, seluruh furigana tersembunyi (tetap bisa diketuk). Pengecualian yang berlaku:
1. Sesi Pelajari kanji dan Latihan kanji di tab Huruf (soal membaca kanji): kanji tampil tanpa furigana dan bacaannya muncul sebagai umpan balik sesudah dijawab (Chung **[E]**). Soal lain yang menguji kanji (L04 `reading`, papan kota) juga tanpa furigana.
2. Surat Tegami mengikuti keputusannya sendiri (`docs/Keputusan_atum.md` bagian 4).
3. Pemisahan antara kanji yang sudah dipelajari dan belum dipelajari sejalan dengan anjuran pengurangan furigana bertahap (studi Indonesia **[P]**), sementara pilihan Mati penuh tetap tersedia di Pengaturan.

**G37. Pengulangan berjarak kanji.** Jadwal sama (G17). Yang dijadwalkan adalah **pasangan kanji dan kata** (`kanjiword:`), karena yang dibutuhkan adalah membaca kata; kartu kanji tunggal naik level kalau kata-katanya naik. Kanji dianggap **dikuasai** kalau minimal satu katanya level 4 (diingat setelah 7 hari). Sisipan kanji ke sesi pelajaran tetap tidak ada (kanji diulang di tab Huruf).

**G38. Menulis kanji: opsional untuk pemula.** Menulis tangan menguatkan pengenalan bentuk (Guan dkk., Lyu dkk.), tetapi memakan waktu dan di HP dilakukan dengan jari. Aturannya: menggores kanji (`strokes` KanjiVG) tersedia sebagai **satu soal dipandu opsional** di sesi Pelajari kanji untuk kanji yang sederhana (paling banyak 8 goresan), bisa dilewati, tidak dihitung dalam kemajuan, dan tidak ada menulis kanji dari ingatan. Tab Huruf punya pengaturan "Latihan menulis kanji" (bawaan Mati) untuk yang ingin lebih. **(pilihan desain**; keputusan pemilik no. 3 di bagian 16)

## 16. Kosakata dan tab Kata

**Keadaan sekarang**: tab Kata berisi kata benda bergambar per unit (`words` di `stages.json`, dibuat `unit_meta` di `build.py` dari butir `vocab` `pos='n'` yang punya emoji dan dikenalkan di pelajaran unit itu): 344 kata (Fukuoka 61, Hiroshima 125, Okayama 71, Kobe 87). Progres di `srs.words` (kunci `vocab:...`), terpisah dari `srs.items` pelajaran. Pelajari kata mengenalkan 3 kata (kartu, tebak dari gambar, pasangkan, tebak arti tanpa gambar); bintang emas di papan pada level 6 (`MASTERED_LEVEL`).

### 16.1 Dampak restrukturisasi Fukuoka ke tab Kata

- **Unit berubah**: papan Fukuoka di tab Kata dikelompokkan menurut 16 unit baru (`f-u1` sampai `f-u16`) dengan judul topiknya, karena `words` per unit dibuat ulang generator dari unit tempat kata dikenalkan. Tidak perlu kode baru untuk pengelompokan.
- **Id kata tetap** (Restrukturisasi 3.1), jadi **progres kata tetap**: `srs.words` berkunci id `vocab:*`, tidak berkunci unit. Migrasi `remapFukuoka` tidak menyentuh `srs.words`.
- **Enam kata yang pindah ke Fukuoka** (`vocab:densha`, `vocab:raamen`, dan lainnya) pindah papan dari Hiroshima atau Okayama ke unit Fukuoka barunya; progresnya ikut.
- **Celah yang harus ditutup**: Restrukturisasi 2.1 no. 3 memindahkan "kata benda bergambar yang tidak dibutuhkan situasinya ke tab Kata", padahal generator hanya memasukkan kata yang dikenalkan di pelajaran. Tanpa perubahan, kata itu **hilang dari papan** dan progres `srs.words`-nya menjadi yatim. Karena itu dibutuhkan butir "kata koleksi" (G39) dan pemeriksa yang gagal kalau ada id `vocab:*` yang dulu ada di `words` tetapi tidak ada lagi di papan mana pun.

**G39. Kata yang masuk tab Kata.**
1. **Inti**: kata benda bergambar yang dikenalkan di pelajaran (seperti sekarang).
2. **Kata koleksi**: kata benda bergambar yang cocok dengan topik unit tetapi tidak dibutuhkan situasi paw, ditulis `collect('...', emoji, arti)` di spesifikasi unit, hanya muncul di tab Kata (tidak di pelajaran, tidak dihitung "kenalkan dulu" pelajaran). Paling banyak 4 per unit, dipilih dengan frekuensi (G11 no. 3). Kata Fukuoka lama yang keluar dari pelajaran menjadi kata koleksi unit yang topiknya paling dekat.
3. **Kata kerja dan kata sifat** yang gambarnya tidak ambigu (🏃 はしります, 🔥 あつい) **belum** masuk; ditunda sampai tab Kata punya soal kalimat pendek, karena kata kerja tanpa bentuk kalimat mudah diingat sebagai benda. (Carpenter dan Olson **[E]**: gambar menipu rasa yakin; keputusan pemilik no. 4)
4. **Ungkapan** (salam, わかりません) **tidak** masuk tab Kata: maknanya bergantung situasi dan sudah dilatih di pelajaran dan obrolan (G12).

**G40. Pengelompokan per topik unit.** Papan per unit dengan judul topik unit (bukan nomor saja). Sesi Pelajari kata mengambil 3 kata dari unit yang sama, tetapi **tidak tiga kata dari kategori sempit yang sama** (tiga buah, tiga warna) kalau unit itu punya pilihan lain; Latihan mencampur lintas unit. (Tinkham **[E]**: kata sekategori sempit saling mengganggu, kelompok tematik tidak; Nakata dan Suzuki **[E]**: hasil campuran, jadi aturannya ringan)

**G41. Latihan kata dan proporsinya.** Setiap kartu bergambar selalu diikuti soal mengingat (Carpenter dan Olson **[E]**). Proporsi **(pilihan desain**, diarahkan G19 dan temuan reseptif lawan produktif **[P]**):

| Jenis | Sesi Pelajari kata | Latihan kata |
| --- | --- | --- |
| Kartu kenal (L10 `both`) | 1 per kata baru | 0 |
| Pilih dari gambar atau arti (L10 `emoji`, `word`) | 40 sampai 50% | 30 sampai 40% |
| Dengar lalu pilih (baru; tanpa gambar yang membocorkan) | 20 sampai 30% | 25 sampai 35% |
| Pasangkan (L05) | 1 per sesi | 0 sampai 1 |
| Susun hurufnya atau ketik (produktif) | 0 (kata baru) | 20 sampai 30%, hanya kata level 2 ke atas |

Paling banyak 4 soal per kata per sesi (G16).

**G42. Satu kata, satu jadwal hafalan.** Sekarang kata yang sama bisa dijadwalkan dua kali (`srs.items` dari pelajaran dan `srs.words` dari tab Kata), sehingga muncul di Ulangan, sisipan pelajaran, dan Latihan kata pada hari yang sama. Aturannya:
1. Jawaban benar atas kata di jalur mana pun (pelajaran, Ulangan, tab Kata) **dicatat ke keduanya** kalau kata itu jatuh tempo di jalur lain; jawaban yang tidak jatuh tempo tidak menaikkan level (sama dengan aturan SRS sekarang).
2. Kata yang sudah dijawab benar hari ini di satu jalur tidak diambil lagi oleh jalur lain hari itu. (Rawson dan Dunlosky **[E]**: satu ingatan benar per sesi berjarak cukup)
3. `srs.words` dan `srs.items` tetap kolom terpisah (tanpa migrasi skema); yang berubah hanya cara mencatat dan memilih. **(pilihan desain**; keputusan pemilik no. 5)

**G43. Ukuran kemajuan kata.** Yang ditampilkan adalah **kata yang diingat setelah 7 hari**: kata level 4 ke atas di `srs.words` atau `srs.items` (mana yang lebih tinggi), dihitung sekali per id (sama dengan G22 no. 2 dan langkah R10). Kepala papan tab Kata menulis "N kata kamu ingat" di samping "N dipelajari". Bintang emas tetap di level 6 (diingat setelah 30 hari) sebagai tanda dikuasai.

### 16.2 Apa yang berubah di aplikasi (ringkas)

| Area | Sekarang | Sesudah aturan | Aturan |
| --- | --- | --- | --- |
| Tab Huruf, kana | baris per sesi, menulis dipandu, pengecoh mirip | kartu kontras pasangan mirip, petunjuk bentuk opsional, status lancar (level 4 + kecepatan), saran mematikan romaji | G25, G27, G29, G30 |
| Romaji per huruf | sedang dibangun (Nyala/Mati) | tetap Nyala untuk setiap huruf; ditambah kartu saran Mati sekali per aksara | G30 |
| Tab Huruf, kanji | 2 per sesi, urutan rak, kartu kanji dulu | kartu mulai dari kata, satu komponen dan pengait, frekuensi pemecah seri, bacaan muncul sesudah menjawab, menggores opsional | G31 sampai G38 |
| Generator kanji | `kanji(char, arti, en, on, kun)` | tambah `hint=` dan pemeriksa "kanji tanpa kata yang dikenal" | G33, G34 |
| Tab Kata | kata pelajaran saja, judul unit | kata koleksi, judul topik, dengar lalu pilih, soal produktif untuk kata level 2, "kata kamu ingat" | G39 sampai G43 |
| SRS kata | dua jadwal terpisah | satu jadwal efektif per kata | G42 |

### 16.3 Keputusan untuk pemilik (huruf, kanji, Kata)

| No | Pertanyaan | Rekomendasi |
| --- | --- | --- |
| 1 | Romaji per huruf dan furigana: bagaimana perilaku saat Nyala? | **Romaji per huruf tampil untuk setiap huruf selama Nyala** tanpa penyusutan otomatis (G30); **furigana tampil untuk kanji yang belum dipelajari dan otomatis hilang pada kanji yang sudah dipelajari** selama Nyala, atau tersembunyi penuh saat Mati (G36, G45) |
| 2 | Kartu saran mematikan romaji muncul sekali saat hiragana lancar atau gerbang kana lulus? | **Ya, sekali per aksara**, tanpa memaksa |
| 3 | Menulis kanji: opsional (satu soal dipandu untuk kanji sederhana, pengaturan bawaan Mati), wajib, atau tidak ada? | **Opsional** (G38) |
| 4 | Tab Kata: tetap kata benda bergambar plus kata koleksi; kata kerja dan sifat ditunda? | **Ya** (G39) |
| 5 | Satu jadwal hafalan per kata di semua jalur (pelajaran, Ulangan, tab Kata)? | **Ya** (G42); mengurangi rasa "itu lagi itu lagi" tanpa migrasi skema |
| 6 | Kartu kanji dimulai dari kata yang sudah dikenal, plus satu komponen dan kalimat pengait? | **Ya** (G33, G34); pengait ditulis Opus per kanji (253 kanji) |
| 7 | Petunjuk bentuk kana (mnemonik gambar) ditulis untuk semua huruf atau hanya pasangan mirip? | **Hanya huruf di pasangan mirip** (sekitar 40 huruf); buktinya campuran, jadi biayanya dijaga kecil |
