# Pedoman Kurikulum atum

Status: **usulan, menunggu persetujuan pemilik** (14 November 2026). Setelah disetujui, dokumen ini menjadi acuan tertinggi untuk semua spesifikasi konten (`tools/content-generator/`), dokumen kurikulum per kota, dan rencana restrukturisasi. Kalau `docs/Landasan_Kurikulum_atum.md` bertentangan dengan dokumen ini, dokumen ini yang berlaku; Landasan tetap menyimpan catatan riset lama dan keputusan Kota 1 per 30 Oktober.

Pemicu: pemilik ingin pembelajaran yang "benar dan terarah, bukan hanya game tebak-tebakan kata dengan hadiah koban". Audit 14 November (`docs/Restrukturisasi_Kurikulum_atum.md` bagian 1) menemukan salam dan perkenalan baru muncul di sesi 49 dari 96, paw tanpa topik, satu butir diulang sampai 10 dari 12 soal, dan soal rancu.

Ringkasan untuk pemilik (HP): artifact "Pedoman kurikulum atum" https://claude.ai/artifact/WnDD287UTyNf58yce3sFjL

Cara memakai: bagian 2 sampai 10 berisi aturan bernomor (G1, G2, ...). Setiap spesifikasi unit baru diperiksa dengan daftar di bagian 11. Ekonomi hadiah ada di `docs/Ekonomi_Koban_atum.md`, yang mengikuti bagian 9 di sini.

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
| Umpan balik korektif berefek sedang. Umpan balik eksplisit lebih kuat segera, implisit lebih awet; di kelas efeknya d sekitar 0,57 (segera) dan 0,76 (tunda). | Li 2010, *Language Learning* 60 **[M]**; Lyster dan Saito 2010, *SSLA* 32 **[M]** ([ringkasan](https://www.cambridge.org/core/journals/language-teaching/article/abs/oral-corrective-feedback-in-second-language-classrooms/B33FC71C12A1317DCA0CE704B7B0BC00)) (abstrak) | lembar salah selalu memberi jawaban benar dan alasan singkat (G21) |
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

**G2. Kota dirancang mundur.** Urutan kerja untuk kota baru: (1) can-do kota, (2) tugas penutup kota (tes tiket) yang membuktikan can-do itu, (3) can-do per unit yang menyusun tugas penutup, (4) baru kosakata, pola, dan soal. (UbD **[K]**, analisis kebutuhan Long **[K]**)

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
1. **Kenalkan**: kata dengan gambar dan suara, ungkapan dengan situasi. Pola baru dengan kartu singkat (satu kalimat aturan, dua contoh, satu kontras kalau ada pasangan yang sering tertukar).
2. **Pahami**: dengar atau baca, lalu pilih arti, gambar, atau situasi. Tidak ada produksi untuk butir yang baru dikenalkan beberapa detik sebelumnya, kecuali satu soal pilih.
3. **Pakai terbimbing**: isi bagian kosong, susun kalimat, pilih balasan.
4. **Bukti**: situasi dan balasan tanpa contoh di layar, lalu 2 soal tanpa bantuan.
Sesi 1 berhenti di langkah 3 untuk pola baru; sesi 2 mulai dari langkah 2 dengan kalimat baru dan sampai langkah 4.

**G8. Input bermakna per tahap.** Setiap tahap punya minimal satu teks utuh yang dipahami (cerita bergambar atau surat) dan satu obrolan kucing, hanya dari butir yang sudah diajarkan dengan paling banyak sekitar 2% kata asing yang diberi arti ketuk. (Nation, empat jalur **[P]**; input yang dipahami **[P]**)

**G9. Kontras dikenalkan setelah kedua anggotanya dikenal.** Pasangan yang sering tertukar oleh penutur bahasa Indonesia (に/で, に/へ, は/が, を/が, sopan/santai) dilatih dengan soal campur setelah keduanya diajarkan, bukan saat keduanya dikenalkan sekaligus. (Brunmair dan Richter **[M]**: interleaving paling berguna untuk kategori mirip yang harus dibedakan; Landasan bagian 4 **[P]**)

## 4. Kosakata dan pola: pemilihan dan urutan

**G10. Batas butir baru per sesi**: paling banyak 3 kata atau ungkapan baru dan paling banyak 1 pola baru. Sesi yang mengenalkan pola baru paling banyak 2 kata baru. (beban kognitif **[P]**; Nakata dan Webb 2016 **[E]**: ukuran set bukan penentu ingatan, jadi batas ini **(pilihan desain)** untuk rasa mampu)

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
- L06 susun kalimat tidak pernah menjadi soal pertama untuk pola baru, dan paling banyak 3 per sesi; buktinya sebagai latihan tata bahasa belum ada (Landasan bagian 6 **[P]**).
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

**G21. Lembar salah selalu memberi tiga hal**: jawaban benar (dengan bacaan dan arti), bagian yang salah ditandai, dan satu kalimat alasan kalau kesalahannya soal bentuk (partikel, bentuk kata kerja, sopan/santai, kata tunjuk). Kesalahan arti kata cukup jawaban benar dan artinya. Soal yang salah diulang sekali di sesi yang sama (G16). (Li 2010 **[M]**: eksplisit lebih kuat segera; Lyster dan Saito **[M]**; Deci dkk. **[M]**: umpan balik berupa informasi menaikkan motivasi)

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
- [ ] Setiap soal bentuk punya `explanation` untuk lembar salah (G21).
- [ ] Ulangan unit memuat 20 sampai 30% soal dari dua unit sebelumnya (mulai Unit 3) (G22).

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
