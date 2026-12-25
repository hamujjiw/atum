# Landasan Kurikulum atum

> **Cara memakai sekarang (25 Desember 2026).** Dokumen ini tempat catatan riset di balik kurikulum. Aturan yang ditegakkan ada di `docs/Pedoman_Kurikulum_atum.md` dan `docs/Cetak_Biru_Kota_atum.md`. Bagian 6 sampai 9 ditulis untuk bentuk lama (pelajaran dan unit, romaji per huruf) dan disimpan sebagai riwayat; Paw tidak pernah menampilkan romaji.

Status: **berlaku** (30 Oktober 2026), **kecuali bagian yang bertentangan dengan `docs/Pedoman_Kurikulum_atum.md`** (14 November 2026). Pedoman disetujui pemilik pada 14 November 2026 dan kini menggantikan aturan yang bertentangan di sini, terutama bagian 6 (aturan per sesi: proporsi jenis soal G19, batas pengulangan G16), bagian 7 (aturan per pelajaran dan unit: bukti per paw G4, ulangan unit kumulatif G22, target pertemuan kata G15), bagian 9 no. 2 (ungkapan utuh G12), dan bagian 11 (P9 sampai P12 kini dirinci di Pedoman G6, G11, G16, G20). Catatan riset di dokumen ini tetap dipakai sebagai latar. Keputusan untuk Kota 1 ada di bagian 9. Bagian 11 (prinsip baru) berlaku sejak 14 November 2026, dengan angka rincinya di Pedoman. Dokumen ini menjadi acuan cara menyusun setiap kota, unit, pelajaran, dan sesi. Spesifikasi konten (`tools/content-generator/`) dan dokumen kurikulum per kota (`Kurikulum_Kota1_atum.md`, `Kurikulum_Kota2_atum.md`) harus mengikuti dokumen ini; kalau berbeda, dokumen ini yang diperbarui lebih dulu.

Catatan sumber: semua rujukan di bawah sudah diperiksa lewat pencarian, tetapi sebagian besar baru sampai abstrak, katalog, atau kutipan di karya lain, belum teks lengkap. Rujukan bertanda **(abstrak)** berarti angkanya diambil dari abstrak atau kutipan sekunder. Rujukan bertanda **(kecil)** berarti sampelnya kecil atau korelasional, jadi dipakai sebagai petunjuk, bukan dasar tunggal. Rujukan bertanda **(tautan?)** berasal dari hasil pencarian yang sama dengan temuannya, tetapi kecocokan tautan dengan studi yang disebut belum dipastikan. Bagian 10 mencatat apa yang masih perlu dibaca langsung.

## 1. Siapa penggunanya dan apa tujuannya

- **Pengguna utama:** penutur bahasa Indonesia yang benar-benar mulai dari nol (belum tahu kana, belum tahu satu kata pun), belajar sendiri di HP dalam sesi pendek. Pengguna yang sudah bisa melewati bagian awal lewat tes penempatan dan Lompat tahap, jadi kurikulum **dirancang untuk pemula total**, bukan untuk rata-rata.
- **Tujuan per kota** ditulis sebagai *can-do* (bisa melakukan apa dalam bahasa Jepang), seperti JF Standard dan CEFR, bukan sebagai daftar tata bahasa. Kota 1 sampai 2 setara kira-kira A1, kota sesudahnya naik bertahap ke A2. Aplikasi boleh menyebut N5 sampai N2, tetapi tidak menjanjikan lulus ujian apa pun.
  - JF Standard memakai enam level A1 sampai C2 dan pernyataan Can-do; *Marugoto* Starter adalah A1 dengan sekitar 50 Can-do yang berpusat pada interaksi. [Marugoto, konsep](https://marugoto.jpf.go.jp/en/teacher/feature/)
  - *Irodori* (Japan Foundation, gratis) Starter = A1, Elementary 1 dan 2 = A2; tiap jilid 9 topik kehidupan sehari-hari dalam 18 pelajaran. Can-do Irodori diturunkan dari "JF Can-do for Life in Japan" (2019), dan halaman sumbernya menyediakan tabel padanan dua arah. [Irodori, tentang](https://www.irodori.jpf.go.jp/en/about.html), [sumber dan tabel padanan](https://www.irodori.jpf.go.jp/en/resources.html)
  - Duolingo juga mengikat unitnya ke level CEFR (lima unit pertama kursus Spanyol dan Prancis setara A1 sampai A2). [Duolingo, kerangka efikasi](https://blog.duolingo.com/duolingo-efficacy-research-framework), [whitepaper](https://www.scribd.com/document/684747885/duolingo-method-whitepaper)

### Topik Irodori Starter (acuan urutan kebutuhan hidup)

| Topik | Pelajaran | Judul pelajaran |
| --- | --- | --- |
| Mulai berbicara bahasa Jepang | 1–2 | Selamat pagi!; Maaf, saya kurang mengerti |
| Tentang diri sendiri | 3–4 | Salam kenal; Saya tinggal di Tokyo |
| Makanan kesukaan | 5–6 | Saya suka udon; Saya mau cheeseburger |
| Rumah dan tempat kerja | 7–8 | Ada empat kamar; Pak Yamada di mana? |
| Kehidupan sehari-hari, hal yang disukai, jalan-jalan di kota, di toko, hari libur | 9–18 | |

Sumber: [daftar Starter](https://www.irodori.jpf.go.jp/en/starter/pdf.html). Irodori Starter tidak memuat penjelasan tata bahasa di Pelajaran 1 dan 2. [ulasan Irodori](https://yuuniji.github.io/posts/japanese-5-textbook-irodori)

**Implikasi untuk atum:** Kota 1 sudah memakai pola kalimat sebagai pusat (bab 1 sampai 25, `docs/arsip/Pemetaan_Kota1_atum.md`), dan itu dipertahankan karena pola yang berurutan memudahkan generator memeriksa "kenalkan dulu, baru uji". Yang diambil dari Irodori adalah **lapisan kebutuhan hidup di atasnya**: ungkapan bertahan hidup di awal Unit 1, satu can-do per unit, dan kosakata pengisi pola yang dipilih dari topik hidup sehari-hari (bagian 7).

## 2. Prinsip yang dipegang

### P1. Kata dan ungkapan siap pakai dulu, struktur kemudian
Pemula total tidak bisa menyusun kalimat dari kata yang belum ia punya. Sesi paling awal membangun kosakata dan ungkapan utuh (chunk) seperti はじめまして, すみません, これ、おねがいします lewat gambar dan suara, lalu pola kalimat masuk sedikit demi sedikit.
- Bahasa formulaik (chunk) mempercepat kemampuan berkomunikasi, tetapi lambat dipelajari orang dewasa kalau jarang ditemui dan tidak diperhatikan, jadi chunk perlu dimunculkan berulang dan sengaja. Boers dan Lindstromberg (2009), *Optimizing a Lexical Approach to Instructed SLA*; Lindstromberg dan Boers (2012), *Annual Review of Applied Linguistics* 32: 83–110. [(ringkasan)](https://2024.koreatesol.org/?p=8785)

### P2. Input dan pemahaman sebelum produksi
Untuk pola baru, pengguna lebih dulu **memahami** (dengar, pilih arti, pilih gambar), baru **menghasilkan** (menyusun, mengetik).
- *Processing instruction* (VanPatten dan Cadierno 1993, *SSLA* 15/2) membandingkan latihan input dan latihan output untuk tata bahasa. Prinsip *primacy of meaning*: pemelajar memproses makna lebih dulu daripada bentuk. Buktinya campuran, tetapi tidak ada indikasi bahwa memaksa produksi terlalu dini lebih baik. [VanPatten dan Cadierno 1993](https://faculty.weber.edu/tmathews/SLI/Readings/VanPatten%20&%20Cadierno%201993.pdf)
- Ellis menjawab kritik bahwa pembelajaran berbasis tugas tidak cocok untuk pemula: mulai dengan tugas berbasis input yang hampir tidak menuntut berbicara, dengan pengulangan untuk membangun percaya diri. Erlam dan Ellis (2018) menemukan pemula bahasa Prancis menguasai kosakata dan struktur secara reseptif lewat tugas input tanpa penjelasan eksplisit. [Ellis, TBLT untuk pemula](https://www.benjamins.com/catalog/ltyl.19005.ell), [Erlam dan Ellis 2018](https://espace.curtin.edu.au/handle/20.500.11937/67028)

### P3. Gambar dan suara untuk kata konkret
Kata benda dan ungkapan yang bisa digambar dikenalkan dengan emoji atau gambar, bersama suaranya.
- Efek keunggulan gambar biasanya dijelaskan dengan *dual coding* Paivio: kata dan gambar disimpan di dua kode. Paivio dan Csapo (1973) melaporkan satu kali melihat gambar kira-kira setara dua kali melihat kata. Buktinya untuk kosakata bahasa kedua masih campuran, jadi gambar dipakai sebagai penguat, bukan satu-satunya jalur. [Pichette dkk.](https://core.ac.uk/download/215386348.pdf), [Li dkk. 2022](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.834706/pdf)
- Meta-analisis pengulangan (P5) juga menemukan dukungan visual sebagai salah satu faktor yang memperbesar efek pengulangan.

### P4. Sedikit unsur baru sekaligus, tetapi jarak lebih penting dari ukuran set
Satu sesi mengenalkan paling banyak 3 kata baru dan paling banyak 1 pola baru.
- Beban intrinsik naik seiring jumlah unsur yang harus ditahan sekaligus, dan pemelajar bahasa kedua menanggung beban tambahan karena memproses isi dan bahasanya sekaligus. [ringkasan teori beban kognitif](https://www.timeshighereducation.com/campus/managing-cognitive-load-eal-and-all-students), [Frontiers 2024](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1387095/epub)
- Nakata dan Webb (2016, *SSLA* 38/3: 523–552) membandingkan belajar 20 kata sekaligus dengan belajar 4 kata per kelompok. Selama jarak antarpertemuan sama, ukuran kelompok hampir tidak berpengaruh; **jarak antarpertemuan berpengaruh jauh lebih besar** daripada ukuran kelompok. **(abstrak)** [Nakata dan Webb 2016](https://resolve-he.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-studying-vocabulary-in-smaller-sets-increase-learning/E17B75ABAE1300734AF014C363D59FBC)

**Implikasi:** batas 3 kata per sesi dipertahankan karena alasan beban kognitif dan rasa mampu, bukan karena set kecil sendirian membuat kata lebih melekat. Yang membuat kata melekat adalah kata itu **muncul lagi di sesi lain** (P5).

### P5. Mengingat kembali, berjarak, dan cukup sering
Setiap kata muncul berkali-kali di sesi yang berbeda, dan latihan meminta pengguna **mengingat** (memilih, menyusun, mengetik), bukan hanya melihat.
- Kim dan Webb (2022, *Language Learning* 72/1: 269–319), meta-analisis 98 ukuran efek dari 48 eksperimen (3.411 peserta): latihan berjarak berefek sedang sampai besar (sekitar g = 0,80 di tes tunda). Jarak pendek sama baiknya dengan jarak panjang di tes langsung, tetapi **kalah di tes tunda**. Jadwal jarak tetap dan jarak yang makin lebar setara secara statistik. **(abstrak)** [katalog](https://eld.bl.uk/catalog/100152978253_0x000001), [tesis Kim](https://ir.lib.uwo.ca/etd/8600/)
- Nakata menemukan keunggulan jarak yang makin lebar atas jarak tetap, kecil tetapi signifikan, dan menyimpulkan bahwa memberi jarak yang lebar antarpertemuan lebih penting daripada memilih ukuran kelompok. [Nakata, jarak melebar dan tetap](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/effects-of-expanding-and-equal-spacing-on-second-language-vocabulary-learning/D1D796306985C52F9BE7A1200AC50DB9), [Nakata 2011, perangkat lunak kartu kata](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/4742121ED692165551C531F6464E67FA/S0958344008000219a.pdf/english-vocabulary-learning-with-word-lists-word-cards-and-computers-implications-from-cognitive-psychology-research-for-optimal-spaced-learning.pdf)
- Uchihara, Webb, dan Yanagisawa (2019, *Language Learning* 69/3: 559–599), meta-analisis 45 ukuran efek dari 26 studi (1.918 peserta): pengulangan berefek sedang (r = 0,34) pada belajar kosakata. Efeknya diperbesar oleh jarak, dukungan visual, dan keterlibatan; manfaatnya terus bertambah sampai antara 2 dan 20 pertemuan. **(abstrak)** [Uchihara dkk. 2019](https://zendy.io/title/10.1111/lang.12343), [kutipan Zhang 2022](https://centaur.reading.ac.uk/108688/8/13621688221140521.pdf)

**Kondisi atum sekarang** (dihitung dari `content/units/u1` sampai `u16`, hanya soal pelajaran, belum termasuk ulangan unit, ujian tahap, sisipan kata lama, dan tab Ulangan):

| Ukuran | Nilai |
| --- | --- |
| Kata dalam 16 unit | 427 |
| Soal yang memuat kata di sesi pertamanya | median 4 |
| Sesi pelajaran yang memuat kata | median 3 |
| Total soal pelajaran yang memuat kata | median 7, 10% terbawah 3 |
| Kata yang hanya muncul di satu sesi | **90 kata (21%)**, kebanyakan di Unit 3 sampai 13 (sesudah aturan pertemuan kata: 1) |
| Kata dengan 6 pertemuan atau kurang | 180 kata (42%) |

SRS (`INTERVAL_HOURS`: 4 jam, 1, 3, 7, 14, 30 hari) dan sisipan 4 kata lama per sesi sudah memberi jarak yang melebar. Yang kurang adalah **pertemuan di dalam konten pelajaran itu sendiri**: banyak kata hanya dipakai di satu sesi, lalu bergantung sepenuhnya pada sisipan acak. Ini aturan baru di bagian 4.

### P6. Kata yang paling sering dipakai dulu
Kosakata pengisi pola diambil dari kata yang paling sering dan paling berguna dalam percakapan sehari-hari.
- Bahasa lisan lebih banyak bertumpu pada kata frekuensi tinggi daripada tulisan; 2.000 kata pertama menutup sebagian besar teks lisan. [Nation 2012](https://esolonline.tki.org.nz/content/download/23925/266022/file/Vocabulary+size+and+young+native+speakers+of+English+Pa), [ringkasan cakupan](https://groups.google.com/g/to-be-english-greater/c/T7cZ2CYd4u8)
- Untuk bahasa Jepang, acuannya daftar frekuensi BCCWJ dari NINJAL (gratis untuk penelitian dan pendidikan, versi satuan kata pendek dan panjang), daftar 6.000 kosakata dasar Honda yang diturunkan dari BCCWJ lalu disesuaikan dengan survei buku pelajaran (cakupan teksnya lebih tinggi daripada daftar kata ujian), dan *A Frequency Dictionary of Japanese* (Tono, Yamazaki, Maekawa 2013, 5.000 kata). [BCCWJ](https://clrd.ninjal.ac.jp/bccwj/en/freq-list.html), [Honda, KAKEN 18K00708](https://kaken.nii.ac.jp/en/report/KAKENHI-PROJECT-18K00708/18K00708seika), [Tono dkk.](https://search.worldcat.org/oclc/731925237)
- BCCWJ adalah korpus tulisan, jadi frekuensinya dipakai sebagai saringan pertama, lalu disesuaikan dengan kebutuhan lisan dan topik hidup (bagian 1).

### P7. Keseimbangan empat jalur
Nation (2007, "The Four Strands") membagi pembelajaran yang seimbang menjadi empat jalur dengan porsi waktu kira-kira sama: input bermakna, output bermakna, belajar fokus bahasa, dan latihan kelancaran. Hanya satu jalur yang berfokus pada bentuk bahasa; tiga lainnya berfokus pada pesan. Jalur kelancaran hanya memakai bahasa yang **sudah dikuasai**. [ringkasan](https://contact.teslontario.org/?p=2244), [Nation, materi](https://www.hufocw.org/Download/file/2516), [Paul Nation](https://en.wikipedia.org/wiki/Paul_Nation)

Pemetaan ke atum:

| Jalur | Di atum sekarang | Celah |
| --- | --- | --- |
| Input bermakna | soal dengar, arti kalimat, obrolan kucing (giliran lawan bicara) | belum ada teks atau cerita pendek yang dibaca atau didengar utuh |
| Output bermakna | obrolan kucing (2 giliran diketik), soal situasi dan balasan | sedikit, dan hanya di Pelajaran 4 |
| Fokus bahasa | sebagian besar soal pelajaran, kartu pola, tab Huruf | sudah kuat |
| Kelancaran | Pasangkan cepat, label Kilat di ringkasan | belum ada latihan cepat dengan materi lama yang mudah |

Kesimpulannya, porsi fokus bahasa jauh di atas seperempat. Ini wajar untuk aplikasi pemula, tetapi cerita bergambar (tugas 22) dan tantangan kilat (tugas 23) adalah cara paling murah untuk mengisi jalur input dan kelancaran, jadi keduanya layak didahulukan dari fitur lain.

### P8. Disesuaikan, bukan disamaratakan
Pengguna yang sudah tahu melewati bagian awal lewat tes penempatan dan Lompat tahap. Duolingo juga memakai model yang menyesuaikan tingkat kesulitan soal dengan performa pengguna (Birdbrain). [Duolingo, kerangka efikasi](https://blog.duolingo.com/duolingo-efficacy-research-framework)

## 3. Huruf: romaji, furigana, menulis, dan mengetik

### Romaji sebagai bantuan sementara
- Davies, Ward, Smith, dan Kato (1996) mencatat bahwa keyakinan "romaji merusak belajar kana" tersebar luas di kalangan pengajar, tetapi tidak menemukan bukti kelas yang konkret untuk menentukan pendekatan mana yang lebih baik. [Davies dkk. 1996](https://jpf.repo.nii.ac.jp/record/241/files/Sekai06_davies.pdf)
- Okuyama, dalam studi CALL tentang kosakata, mencatat bahwa romaji mungkin menurunkan kecemasan pemelajar yang bahasa ibunya memakai huruf Latin, dan bahwa pertanyaan ini belum banyak diuji. Klaim keras anti-romaji umumnya datang dari forum, bukan penelitian.

**Implikasi:** bantuan romaji atum yang otomatis hilang per huruf saat huruf itu dikuasai (level 2 di SRS) sudah sesuai: menurunkan hambatan di awal tanpa membuat pengguna bergantung terus. Tidak perlu diubah. Satu tambahan: soal tanpa bantuan di akhir sesi tetap menjadi tempat pengguna membaca kana tanpa romaji.

### Furigana dikurangi bertahap
- Studi korelasi pada 121 mahasiswa Universitas Negeri Surabaya menemukan hubungan negatif antara kebiasaan memakai furigana dan kemampuan membaca kanji (r = −0,345). Penulisnya menekankan bahwa korelasi itu tidak cukup untuk menyimpulkan furigana sebagai penyebab, dan menyarankan ketergantungan dikurangi bertahap. **(kecil)** [Unesa, Hikari](https://ejournal.unesa.ac.id/index.php/hikari/article/view/67748)
- Kawashima menemukan furigana hampir tidak memengaruhi pemelajar berlatar kanji, sedangkan pemelajar tanpa latar kanji (seperti penutur bahasa Indonesia) lebih mengandalkan bunyi saat furigana ada. **(tautan?)** [Bunkyo](https://bunkyo.repo.nii.ac.jp/records/2000111)
- Proyek KAKEN pada anak sekolah dasar melaporkan furigana membantu membaca dan menulis kanji. **(kecil)** [KAKEN 15530589](https://kaken.nii.ac.jp/grant/KAKENHI-PROJECT-15530589)

**Implikasi:** furigana tetap selalu tampil di pelajaran, karena kanji di Belajar memang hanya dibaca dengan bantuan dan kanji dipelajari di tab Huruf. Untuk kanji yang **sudah dikuasai di tab Huruf**, layak ditambah pilihan furigana "Otomatis" yang menyembunyikan furigana kata yang semua kanjinya sudah level 2, meniru cara kerja romaji. Ini usulan untuk diputuskan (bagian 8), bukan aturan wajib.

### Menulis tangan untuk bentuk, mengetik dan mengenali untuk membaca
- Sugaya (2025, studi awal, 5 pemelajar tanpa latar kanji): mengetik memberi ingatan bacaan yang lebih baik, menulis tangan lebih membantu mengingat bentuk; ingatan arti dan pengenalan bentuk sama. **(kecil)** **(tautan?)** [JLEM 32](https://www.jstage.jst.go.jp/article/jlem/32/1/32_84/_article/-char/en)
- Nakahara dan Iwashita (2021): mengetik dan menulis hiragana menghasilkan skor ingatan kanji lebih tinggi daripada menulis kanji. **(kecil)** **(tautan?)** [NUFS](https://nufs.repo.nii.ac.jp/records/774)
- Longcamp dkk. (2008) melaporkan ingatan yang lebih baik untuk huruf baru yang ditulis tangan, tetapi sampelnya dinilai kurang. [ringkasan](https://www.adinstruments.com/blog/talking-teaching-how-do-handwriting-and-typing-influence-learning)

**Implikasi:** pembagian atum sekarang sudah masuk akal: menulis (L08) dipakai untuk mengenal bentuk huruf baru di tab Huruf, sedangkan pelajaran memakai pengenalan dan ketik (romaji jadi kana di obrolan). Menulis tidak perlu ditambah ke pelajaran.

## 4. Kesulitan khas penutur bahasa Indonesia: partikel

Penelitian di Indonesia umumnya kecil dan lokal, tetapi polanya konsisten:
- 61 siswa MAN 1 Kebumen: sebagian besar kesulitan memakai は, に, dan で; penyebabnya antara lain penjelasan fungsi partikel di buku yang kurang. [UGM, JLA](https://journal.ugm.ac.id/jla/article/view/75070)
- 150 siswa SMA di Bandung: 67,13% belum memahami partikel dasar; urutan dari yang paling mudah: は, が, へ, で, に, の, も, と, を. **(tautan?)** [UPI](https://repository.upi.edu/30627/)
- Universitas Padjadjaran: pemahaman を dan が masih di tingkat menengah, bahkan pada pemelajar yang sudah lulus ujian tingkat lanjut. [Izumi, Undip](https://ejournal.undip.ac.id/index.php/izumi/article/view/31603)
- Pola salah pakai に dan で sebagai penanda tempat. [ICOELLA, Unnes](https://proceeding.unnes.ac.id/icoella/article/view/3658)
- Pemelajar tingkat menengah kesulitan menafsirkan peran kata karena perbedaan partikel kasus dan struktur klausa bahasa Jepang dan Indonesia; **pengajaran partikel kasus secara eksplisit** memberi kenaikan yang signifikan pada kelompok eksperimen. **(tautan?)** [Eralingua, UNM](https://ojs.unm.ac.id/eralingua/article/view/72571/0)
- Penyebab yang sering disebut: interferensi bahasa ibu, karena banyak partikel diterjemahkan ke kata Indonesia yang sama ("di" untuk に dan で, "ke" untuk に dan へ). **(tautan?)** [Japanedu, UPI](https://ejournal.upi.edu/index.php/japanedu/article/download/62701/pdf)

**Implikasi untuk atum:**
1. Kartu pola yang memuat partikel tempat dan arah ditulis sebagai **kontras**, bukan hanya terjemahan: に (tempat ada, tujuan) lawan で (tempat kegiatan), に lawan へ, は lawan が, dengan dua kalimat yang hanya beda partikel.
2. Aturan sekarang melarang bagian kosong L09 berisi partikel, supaya artinya yang menentukan jawaban. Aturan itu tetap untuk L09. Untuk partikel ditambah **soal pilih partikel** terpisah yang muncul setelah kontrasnya dikenalkan, dengan pengecoh partikel pasangannya (に/で, は/が, を/が). Ini perlu jenis soal atau `instruction` baru dan pemeriksaan di `check:content`.
3. Penjelasan di lembar salah untuk soal yang salah karena partikel menyebut kontrasnya ("で dipakai untuk tempat melakukan kegiatan").

## 5. Motivasi: hadiah membantu kembali, nilai belajar membuat bertahan

- Maaß (2026, *International Journal of Mobile Applications and Technologies*), pengamatan 8 minggu aplikasi Duolingo: sangat efektif membuat pengguna kembali, tetapi tidak membentuk kebiasaan yang bertahan tanpa aplikasinya. [IJMAT](https://www.wr-publishing.org/index.php/ijmat/article/view/908)
- Universidad Siglo 21, pengguna dewasa Duolingo: gamifikasi berhubungan positif dengan bertahannya pengguna, walau sebagian sempat berhenti. [Siglo 21](https://repositorio.21.edu.ar/items/a054e49c-9c76-4700-9529-a8580f073a96)
- Pencarian tidak menemukan studi yang menguji streak terhadap motivasi intrinsik (teori determinasi diri), jadi ini masih celah.

**Implikasi:** streak, XP, keping kostum, dan kucing yang tumbuh dipertahankan sebagai alasan untuk kembali. Supaya pengguna juga merasakan **nilai** belajarnya, setiap unit diakhiri dengan bukti kemampuan yang terasa: can-do unit yang tampil di lembar unit dan ringkasan ("Sekarang kamu bisa memperkenalkan diri"), dan obrolan kucing yang memakai isi unit itu.

## 6. Aturan per sesi (12 soal)

Urutan tetap setiap sesi:

1. **Kenalkan** (maksimal 3 kata baru): gambar dan suara untuk kata yang bisa digambar, "Apa artinya?" untuk yang tidak bisa. (P3, P4)
2. **Kuatkan kata** (khusus Tahap 1, pemanasan): dengar lalu pilih kata, lalu pasangkan kata baru dengan kata lama. (P1, P5) *Sudah diterapkan (`warmup`).*
3. **Pahami pola** (kalau ada pola baru): kartu penjelasan singkat, lalu arti kalimat dan pilih kalimat. Belum ada susun kalimat. (P2)
4. **Pakai**: susun kalimat, isi bagian kosong, dengar, terjemahkan, dengan porsi produksi yang naik pelan antarsesi. (P2, P5)
5. **Tanpa bantuan** (2 soal di akhir): mengingat tanpa romaji, arti ketuk, dan suara. (P5)

Batas tambahan:
- Sesi pertama Unit 1 tanpa susun kalimat dan terjemahan (`gentle`). *Sudah diterapkan.*
- Soal produksi (susun kalimat, ketik) untuk pola baru baru muncul setelah pola itu dipahami minimal dua kali di sesi yang sama atau sesi sebelumnya.
- Pilihan jawaban tidak boleh kembar setelah tanda baca dan spasi dibuang (`check:content`). *Sudah diterapkan.*
- Susun kalimat (L06) belum punya penelitian terkontrol yang mendukungnya sebagai latihan tata bahasa; panduan mengajar menyarankan pemelajar diberi contoh dulu dan latihan ini digabung dengan dengar dan bicara. Karena itu L06 dipertahankan sebagai latihan produksi terbimbing, **bukan jenis soal pertama atau utama** untuk pola baru. [contoh panduan](https://citc.otw.org.uk/paper/uXLN2CV3YRGR/scrambled-sentences-esl.pdf)

## 7. Aturan per pelajaran dan per unit

- **Pelajaran (satu jari paw, 3 sesi):** sesi 1 condong ke input (kata dan pemahaman), sesi 2 seimbang, sesi 3 condong ke produksi dan campuran.
- **Unit (4 pelajaran + ulangan unit):** pelajaran 1 dan 2 masing-masing satu kelompok pola, pelajaran 3 latihan gabungan, pelajaran 4 percakapan (situasi dan balasan) yang memakai seluruh isi unit. Ulangan unit hanya memakai butir yang sudah diajarkan.
- **Satu can-do per unit**, ditulis di spesifikasi dan `stages.json`, misalnya "bisa memperkenalkan diri dan bilang asal". Can-do diambil dari bahasa Irodori atau JF Can-do for Life in Japan bila ada padanannya.
- **Aturan pertemuan kata (baru, dari P5):** setiap kata baru dipakai di **minimal 3 sesi pelajaran berbeda** di unitnya: sesi perkenalannya, sesi lain di pelajaran yang sama atau berikutnya, dan pelajaran 3 atau 4 (gabungan atau percakapan). Kata yang tidak bisa dipakai lagi di kalimat unit itu tidak dijadikan kata baru di unit itu, atau dipindah ke unit yang memakainya. Target pertemuan total di konten pelajaran dan ulangan unit minimal 8 (Uchihara: manfaat terus naik sampai belasan pertemuan); sisanya diisi SRS. Aturan ini diperiksa `check:content` sebagai peringatan dulu, lalu jadi penolakan setelah konten lama dibereskan.

## 8. Aturan per kota

- **Tema kota mengikuti kebutuhan hidup.** Kota 1 bertahan hidup sehari-hari (salam, diri, benda, tempat, waktu, kegiatan); Kota 2 dan seterusnya memperluas ke rencana, pengalaman, dan pendapat.
- **Kosakata baru per kota** dipilih dari daftar frekuensi (P6), lalu disaring dengan relevansi untuk pengguna Indonesia (makanan, transportasi, belanja, kerja, sekolah).
- **Kanji** mulai Tahap 2 dan diajarkan di tab Huruf; di pelajaran hanya dibaca dengan furigana.
- **Empat jalur per kota:** tiap kota punya minimal satu kegiatan input bermakna (cerita bergambar) dan satu latihan kelancaran (tantangan kilat) yang hanya memakai materi kota itu (P7).
- **Penutup kota:** tes tiket ke kota berikutnya, berisi materi kota itu tanpa bantuan.

## 9. Keputusan untuk Kota 1 (30 Oktober 2026)

Pemilik proyek menyerahkan pilihannya; keputusannya:

| No | Usulan | Keputusan |
| --- | --- | --- |
| 1 | Input bergambar dan pemanasan di Unit 1 | **Diterapkan** (`warmup`, `gentle`, emoji konteks). |
| 2 | Ungkapan bertahan hidup | **Sebagian.** ありがとうございます dimajukan ke Unit 2 Pelajaran 4 (di toko), id tetap `vocab:arigatou`. すみません, どうも, dan おねがいします sudah ada di sana. わかりません dan もういちど tetap di unit polanya (Unit 6 dan 9), karena keduanya bentuk kata kerja; menjadikannya ungkapan utuh di Unit 1 akan bentrok dengan pengajaran bentuk ません. |
| 3 | Aturan pertemuan kata | **Diterapkan.** Generator (`_recycle` di `core.py`) memakai lagi sampai 3 kata yang masih jarang di setiap sesi, lewat kalimat yang semua butirnya sudah dikenal; `check:content` memberi peringatan untuk kata yang muncul di kurang dari 3 sesi dalam 12 sesi sejak dikenalkan. Hasilnya: kata yang hanya muncul di satu sesi turun dari 90 ke 1, median sesi per kata naik dari 3 ke 5. |
| 4 | Kontras partikel | **Diterapkan.** Soal pilih partikel (`particle()` di `core.py`, L09 dengan `instruction` "Pilih partikel yang pas" dan `explanation` kontrasnya) di Unit 4 (で/へ), Unit 6 (が/を, dua soal), dan Unit 7 (に/で, dua soal), plus kartu "に lawan で" di Unit 7. Kartu pola yang ada sudah menjelaskan で/へ, が/を, dan は. Kontras は/が tidak dibuat soal pilih karena kebanyakan kalimat tetap benar dengan keduanya. |
| 5 | Can-do per unit | **Diterapkan.** `goal` tiap unit sudah berbentuk kemampuan; lembar unit menampilkannya sebagai "Selesai unit ini, kamu bisa ...", dan layar lulus ulangan unit sebagai "Sekarang kamu bisa ...". |
| 6 | Kata benda bergambar dimajukan | **Ditunda.** Tab Kata sudah menjadi tempat kata benda bergambar, dan memindahkan kata antarunit merusak urutan pola. |
| 7 | Furigana otomatis | **Digabung ke tugas 19** (Kanji di Jalan), yang memang mengatur furigana yang memudar per kata. |
| 8 | Urutan tugas | **Diterapkan:** tugas 19, lalu 22 dan 23. |

## 10. Yang belum selesai dari riset ini

- Membaca teks lengkap Kim dan Webb (2022), Nakata dan Webb (2016), dan Uchihara dkk. (2019) untuk jarak, jumlah sesi, dan batas pertemuan yang pasti; angka di atas masih dari abstrak.
- Mengambil daftar Can-do Irodori Starter (PDF Can-do Check di [halaman Starter](https://www.irodori.jpf.go.jp/en/starter/pdf.html) atau tabel padanan di [halaman sumber](https://www.irodori.jpf.go.jp/en/resources.html)) untuk menulis can-do Unit 1 sampai 16.
- Mengunduh daftar BCCWJ atau Honda dan mencocokkannya dengan 427 kata Kota 1 untuk melihat berapa yang masuk 1.000 dan 2.000 kata teratas.
- Mencocokkan rujukan bertanda **(tautan?)** dengan studinya.
- Mencari penelitian tentang streak dan motivasi intrinsik, dan tentang susun kalimat sebagai latihan tata bahasa (istilah: *sentence reordering*, *sentence unscrambling*).

## 11. Prinsip baru: topik, relevansi, pengulangan, anti-rancu

> Bagian ini dirinci dan disesuaikan di `docs/Pedoman_Kurikulum_atum.md`. Kalau angkanya berbeda (misalnya batas pola baru 5 di P11 lawan 6 di Pedoman G16), Pedoman yang berlaku.

Status: **berlaku**, disetujui pemilik 14 November 2026. Dasar dan angkanya di `docs/arsip/Restrukturisasi_Kurikulum_atum.md` bagian 1 (audit) dan 2 (usulan). Bagian ini menggantikan aturan yang bertentangan di bagian 6, 7, dan 9 (no. 2).

### P9. Satu paw, satu topik, satu can-do
Setiap paw (pelajaran) punya satu situasi dan satu kemampuan yang tampil sebagai judulnya, ditulis sebagai kata kerja ("Menyapa orang", "Memperkenalkan diri", "Memesan minuman"). Semua kata baru di paw itu berasal dari situasi itu; pola tata bahasa ikut kalau situasinya membutuhkannya, tetapi tidak menjadi judul. Paw 1 sampai 3 di setiap unit masing-masing satu topik, paw 4 adalah praktik satu situasi utuh yang memakai ketiganya. Ini melengkapi P1 dan bagian 7: can-do sekarang ada di tingkat paw, bukan hanya unit, sama seperti Irodori yang memberi setiap pelajaran satu tujuan komunikasi.

### P10. Relevansi lebih dulu dari kemudahan huruf
Urutan kota pertama mengikuti kebutuhan hari pertama di Jepang: salam, terima kasih, maaf, tidak paham dan minta diulang, perkenalan diri, lalu makan, belanja, dan arah. Huruf tidak boleh menentukan kata mana yang diajarkan duluan: ungkapan boleh tampil sebelum semua hurufnya dikenalkan, dengan suara dan romaji, sedangkan soal baca huruf tetap hanya menguji huruf yang sudah dikenalkan. Audit 14 November menemukan bahwa aturan "hanya huruf yang sudah dikenalkan" adalah penyebab utama みず dan すし muncul sebelum こんにちは dan はじめまして.

### P11. Batas pengulangan: berjarak, bukan bertumpuk
P5 tetap (minimal 8 pertemuan, minimal 3 sesi), tetapi pertemuan dipindah dari sesi yang sama ke sesi yang berjarak:
- Satu butir paling banyak 4 soal per sesi (pola baru di sesi perkenalannya paling banyak 5), termasuk sisipan.
- Kalimat yang sama paling banyak 2 kali per sesi (dua bentuk soal berbeda, tidak berdempetan) dan 4 kali per unit.
- Kata baru di sesi perkenalannya: 2 soal kata, sisanya di dalam kalimat. Pasangkan hanya di sesi kedua atau sesudahnya, satu topik, paling banyak 1 per sesi.
- Sesi kedua sebuah paw minimal 50% kalimat baru. Paw 1 sampai 3 tidak punya sesi tanpa butir baru; paw 4 membawa minimal satu ungkapan situasi.
- Ulangan di antara sesi menjadi tugas SRS: sisipan hanya kata yang jatuh tempo (paling banyak 3), dan tab Ulangan untuk sisanya.
- Soal huruf paling banyak 3 per sesi.

### P12. Anti-rancu: satu prompt, satu jawaban yang jujur
Diperiksa generator dan `check:content`:
1. Kata tunjuk setia: "ini/itu/sini/situ/sana" di Indonesia hanya kalau Jepangnya memuat これ, それ, あれ, この, その, あの, ここ, そこ, あそこ, こちら (kecuali "itu" penanda topik yang ditandai), dan sebaliknya.
2. Tidak ada prompt satu frasa benda tanpa subjek ("Teh.", "Air.") untuk soal produksi kalimat 〜です; tulis lengkap, beri konteks, atau jadikan soal arti saja.
3. Bentuk Jepang lain yang sama benarnya didaftar (`alt_jp`) dan diterima; tidak pernah dipakai sebagai pengecoh.
4. Pengecoh yang hanya beda です, はい、, tanda baca, atau urutan dari jawaban ditolak.
5. Satu teks Indonesia untuk satu kalimat Jepang di satu kota.
6. Pengecoh arti tidak boleh juga benar untuk kalimatnya.

