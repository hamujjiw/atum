> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: Pedoman_Kurikulum_atum.md.

# Restrukturisasi Kurikulum atum

Status: **selesai** (Fukuoka 16 unit terpasang dan siap rilis per 20 November 2026), **disetujui pemilik** (14 November 2026; R0 selesai, keputusan 1 sampai 11 di bagian 4), **disesuaikan dengan `docs/Pedoman_Kurikulum_atum.md`** (bagian 2.0 mencatat apa yang berubah). Kalau dokumen ini dan Pedoman berbeda, Pedoman yang berlaku. Prinsip barunya dicatat di `docs/Landasan_Kurikulum_atum.md` bagian 11, langkah kerjanya di `docs/arsip/Rencana_Eksekusi_atum.md` bagian "Restrukturisasi kurikulum". Ringkasan untuk pemilik (HP): artifact "Kurikulum baru atum" https://claude.ai/artifact/Ac8EVYFx2k76zHmnmYgavN.

Pemicu: masukan pemilik dari analisisnya terhadap pengguna Duolingo. Pengguna berhenti karena (1) terlalu banyak pengulangan dan (2) isi awal tidak relevan (sushi dan air, bukan salam dan perkenalan). Di atum, isi tiap paw terasa campur aduk dan tidak punya topik yang jelas. Contoh dari Fukuoka Unit 1: "Bukan, ini air." dengan jawaban 「いいえ、みずです。」 (これ hilang), "Air." dengan jawaban 「みずです。」 padahal 「みず」 juga masuk akal, dan pasangkan sushi, ikan, daging, nasi, air di sesi awal.

## 1. Audit kurikulum sekarang

### 1.1 Cara mengaudit

Data dari `content/` versi 9 (`contentVersion` di `stages.json`) dan spesifikasi `tools/content-generator/kota1/f1.py` sampai `f4.py`, `mnn1/`, `kota2/`, `kota4/`. Skrip sekali pakai (tidak di-commit) menghitung per sesi: soal, jenis soal, butir baru (kata dan pola yang belum pernah muncul di kota itu atau kota sebelumnya), berapa kali butir yang sama muncul dalam satu sesi, berapa kali kalimat yang sama muncul di sesi dan unit, serta pasangan teks Indonesia dan Jepang di soal terjemahan.

Angka di bawah hanya isi **statis** konten. Saat dimainkan, penyusun sesi menambah 4 soal kata lama per sesi (6 kalau akurasi di bawah 70%) dan `sessionVariety` mengganti bentuk sekitar 40% soal dengan isi yang sama, jadi pengulangan yang dirasakan pengguna lebih tinggi lagi.

Catatan: Fukuoka sekarang **8 unit** dalam 4 tahap (32 paw, 96 sesi), bukan 16. Kota lain 16 sampai 18 unit dalam 8 sampai 9 tahap.

### 1.2 Fukuoka per unit dan per paw

Kata baru ditulis dalam romaji id butirnya. "Cocok?" menilai apakah kata barunya sesuai judul paw.

| Unit | Paw (judul di peta) | Kata dan pola baru yang nyata | Cocok? |
| --- | --- | --- | --- |
| 1 Makan dan Minum | Minum apa? | mizu, ocha, **sushi, oishii, gohan, hai, iie** | tidak: 2 dari 7 minuman |
| | Saya minta... | をください, niku, sakana, tamago, onigiri | ya |
| | Enak! | そうです, ですか, udon, misoshiru | sebagian |
| | Di kedai | sumimasen, onegaishimasu, irasshaimase, douzo | ya |
| 2 Salam dan Terima Kasih | Halo! | konnichiwa, ohayou, konbanwa, sayounara, oyasuminasai, arigatou (santai) | sebagian |
| | Makasih, ya | arigatou, doumo, douitashimashite, **gomennasai, daijoubu** | sebagian |
| | Selamat makan | itadakimasu, gochisousama, hashi, okawari | ya |
| | Apa kabar? | genki, matane | ya |
| 3 Ini dan Itu | Ini apa? | kore, sore, are, nan, kasa, kaban, hon, kagi, saifu (9 butir) | terlalu padat |
| | Sepatu ini | kono, sono, ano, kutsu, tokei, megane, boushi | ya |
| | Atau? | 〜か〜か, じゃありません | campur dua pola |
| | Di toko payung | mise, じゃ, ii | ya |
| 4 Angka dan Harga | Satu sampai lima | angka 1 sampai **9** | judul salah |
| | Sampai seribu | juu, hyaku, sen, en | ya |
| | Berapa harganya? | ikura, takai, yasui | ya |
| | Di pasar | ringo, mikan | ya |
| 5 Nama dan Asal | Salam kenal | hajimemashite, watashi, は〜です, yoroshiku, kochira, さん, onamae, **dare, ano hito** | sebagian |
| | Pekerjaan | gakusei, sensei, isha | ya |
| | Dari mana? | nihon, kankoku, じん, indoneshia, amerika | ya |
| | Kenalan di kota | (tidak ada) | latihan ulang |
| 6 Punya Siapa? | Milik saya | tomodachi, の, namae, **nihongo, eigo** | sebagian |
| | Punya siapa? | keitai, のもの | ya |
| | Saya juga | も | ya |
| | Keluargaku | kazoku, haha, chichi, **neko, inu** | sebagian |
| 7 Katakana di Kota | Kopi dan jus | koohii, juusu, keeki, pan, sandoicchi, sarada | sebagian |
| | Naik apa? | basu, takushii, **hoteru, toire, depaato, erebeetaa** | tidak: 2 dari 6 kendaraan |
| | Barang-barang | terebi, kamera, anime, geemu, nooto, pen | daftar acak |
| | Di kafe | menyuu | ya |
| 8 Di Mana? | Di sini | koko, soko, asoko | ya |
| | Di mana? | doko, deguchi, iriguchi | ya |
| | Di stasiun | eki, byouin, kuruma | sebagian |
| | Tersesat | (tidak ada) | latihan ulang |

Ringkasnya: **11 dari 32 paw** memuat kata di luar judulnya, 1 judul salah (angka 1 sampai 9 di paw "Satu sampai lima"), dan 2 paw tanpa butir baru.

**Jenis soal Fukuoka** (1.181 soal): L04 pilih 291, L02 dengar 270, L06 susun 177, L09 isi kosong 144, L01 baca huruf 135, L03 arti 103, L05 pasangkan 61. **19% soal Fukuoka adalah latihan huruf** (L01 dan L02 berbutir `kana:*`), dan di beberapa sesi awal huruf memakan 6 sampai 8 dari 12 sampai 15 soal.

### 1.3 Pengulangan

| Ukuran (Fukuoka, statis) | Nilai |
| --- | --- |
| Butir yang paling sering di satu sesi, median per sesi | **5 dari 12 soal** |
| Sesi yang punya butir muncul 6 kali atau lebih | **33 dari 96** |
| Paling tinggi | 10 kali (えん, のもの, も di satu sesi) |
| Kalimat sama yang diulang dalam satu sesi | median 1, paling banyak 6 |
| Kalimat yang paling sering di satu unit | median 5,5 kali, paling banyak 7 |
| Pertemuan per kata di konten pelajaran | median 9,5 soal dalam 5 sesi |
| Sesi tanpa butir baru | 30 dari 96 |

Kata baru langsung di-drill empat kali di sesi perkenalannya: gambar (L04), dengar (L02), arti (L03), lalu pasangkan (L05) lewat `warmup`. Contoh: みず muncul 3 kali di sesi 1 lalu lagi di pasangkan sesi 2 bersama すし, おいしい, おちゃ. Sesudahnya, generator mengisi 12 soal dari 4 sampai 8 kalimat dengan bergiliran jenis soal (`KINDS` di `sesi()`), jadi tiap kalimat muncul 2 sampai 3 kali dalam bentuk berbeda. Di atasnya penyusun sesi menambah 4 soal kata lama. Ini yang terasa sebagai "terlalu banyak pengulangan": jumlah pertemuan per kata sebenarnya wajar (9,5), tapi pertemuannya **bertumpuk di sesi yang sama** dan isinya kalimat yang sama.

### 1.4 Relevansi urutan untuk pemula

Posisi pertama tiap ungkapan inti di Fukuoka (paw ke berapa dari 32, sesi ke berapa dari 96):

| Ungkapan | Paw | Sesi |
| --- | --- | --- |
| みず (air) | 1 | 1 |
| すし | 1 | 2 |
| すみません | 4 | 10 |
| こんにちは, おはようございます | 5 | 13 |
| ありがとうございます | 6 | 16 |
| ごめんなさい | 6 | 17 |
| angka | 13 | 37 |
| はじめまして, わたしは〜です | **17** | **49** |
| インドネシアじん | 19 | 56 |
| トイレ | 26 | 77 |
| わかりません, もういちど | tidak ada di Fukuoka | |

Perkenalan diri baru muncul di **separuh kota** (sesi 49), padahal itu can-do pertama di Irodori Starter (Landasan bagian 1). Bilang "saya tidak mengerti" dan "tolong ulangi" tidak ada sama sekali di Fukuoka.

**Akar masalahnya ada di generator, bukan di penulisnya.** Fukuoka mengajarkan kana di dalam sesi (`beginner=True`, `teach_letters`) dengan aturan **semua tulisan Jepang di sesi hanya boleh memakai huruf yang sudah dikenalkan** (`readable`, `check_letters`, paling banyak 4 huruf baru per sesi). Akibatnya kata pertama dipilih karena hurufnya sedikit (み, ず, お, ちゃ), bukan karena paling berguna. こんにちは butuh 5 huruf, はじめまして 5 huruf, わたしは〜です lebih banyak lagi, jadi semuanya terdorong ke belakang. Kata benda pendek yang bisa digambar (すし, にく, さかな) mengisi sela.

### 1.5 Soal rancu dan terjemahan tidak setia

| Masalah | Fukuoka | Contoh |
| --- | --- | --- |
| "ini/itu" di Indonesia tanpa これ, それ, この di Jepang | **17 kalimat unik**, hampir semua di Unit 1 | "Bukan, ini air." 「いいえ、みずです。」, "Apakah ini teh?" 「おちゃですか。」, "Apakah ini udon?" 「うどんですか。」 |
| Prompt satu kata + titik yang jawabannya 〜です | **14 kalimat unik** (58 soal) | "Teh." 「おちゃです。」, "Sushi." 「すしです。」, "Daging." 「にくです。」, "Air." 「みずです。」, "Baik." 「はい、げんきです。」, "Bagus." 「いいです。」 |
| Satu teks Indonesia untuk dua kalimat Jepang | 0 (sesudah tanda baca disamakan) | |
| Jawaban setara tidak diterima | tidak ada mekanismenya | `S()` hanya punya `alt` untuk urutan kata Indonesia; tidak ada bentuk Jepang lain yang sah, jadi 「みず」 untuk "Air." selalu salah |

Kenapa "ini" muncul: bahasa Jepang membuang subjek, dan penulis menambahkan "ini" supaya terjemahan Indonesia terdengar wajar. Tapi pengguna yang baru belajar membaca terjemahan itu kata per kata, lalu bingung kenapa これ tidak ada (atau memilih jawaban yang ada これ-nya kalau tersedia). Prompt "Teh." untuk 「おちゃです。」 punya masalah kebalikannya: bahasa Indonesia tidak punya padanan です, jadi jawaban yang lebih pendek terasa sama benarnya.

### 1.6 Kota sesudahnya (ringkas)

| Ukuran | Hiroshima | Okayama | Kobe |
| --- | --- | --- | --- |
| Paw, sesi | 72, 216 | 64, 192 | 64, 192 |
| Butir paling sering di satu sesi, median | 6 | **7** | 5 |
| Sesi dengan butir muncul 6 kali atau lebih | 126 (58%) | 151 (79%) | 49 (26%) |
| Kalimat paling sering di satu unit, paling banyak | **14 kali** | 11 | 8 |
| Paw tanpa butir baru | 17 | 11 | 7 |
| Sesi tanpa butir baru | 70 | **112 (58%)** | 59 |
| Prompt satu kata + titik untuk 〜です | "Mentaiko.", "Jam tiga.", "Empat orang.", "Kemarin hujan." | sedikit | hampir tidak ada |

Pola yang sama:
- **Judul paw berupa pola, bukan situasi.** Hiroshima "Angka" mengenalkan angka 1 sampai 3 bersama これ, それ, ですか, いいえ, じゃありません di satu sesi. Kobe "Aku putuskan pindah" (ことにしました) mengenalkan アパート, 毎朝, 起きます, つもり, 来年 di sesi yang sama.
- **Paw 3 dan 4 di Hiroshima, Okayama, dan Kobe sering hanya latihan ulang** (jenis `campur` tanpa kata baru), jadi separuh unit adalah kalimat yang sudah dilihat. Di Okayama 58% sesi tidak membawa apa pun yang baru.
- Masalah "ini/itu" hampir hilang di kota sesudahnya: "itu" di sana kebanyakan penanda topik yang wajar ("Menulis kanji itu sulit.").

Jadi masalah relevansi dan "ini" paling berat di Fukuoka, sedangkan masalah pengulangan dan paw tanpa topik ada di semua kota.

## 2. Usulan struktur baru

### 2.0 Penyesuaian dengan Pedoman (14 November 2026)

Usulan ini dibandingkan dengan `docs/Pedoman_Kurikulum_atum.md` (aturan G1 sampai G23, berbasis riset). Ringkasnya:

**Sudah sesuai dan dipertahankan**

| Usulan | Aturan Pedoman |
| --- | --- |
| Satu paw, satu topik, satu can-do; paw 4 praktik situasi | G4, G5, G6 |
| Urutan kebutuhan hari pertama (salam, maaf, tidak paham, kenalan, makan, belanja, arah) | G11 (urutan Irodori Starter) |
| Huruf tidak menentukan kata; ungkapan utuh boleh tampil sebelum semua hurufnya dikenalkan | G11, G12 |
| Paw Fukuoka 2 sesi, ulangan antarsesi diserahkan ke SRS | G15, G16, G17 (jarak mengalahkan tumpukan) |
| Paling banyak 4 soal per kata per sesi, kalimat sama 2 per sesi dan 4 per unit, huruf 3 per sesi | G16 (Nakata 2017: di atas 5 kali tidak menambah) |
| Kata baru 2 soal kata di sesi perkenalannya; pasangkan hanya mulai sesi 2, satu topik | G16, G19 |
| Sisipan 3 kata, hanya yang jatuh tempo | G17 |
| Enam aturan anti-rancu | G20 no. 1 dan 3 sampai 7 |
| Interval SRS (4 jam, 1, 3, 7, 14, 30 hari) tidak diubah | G17 (Cepeda dkk., Kim dan Webb) |

**Diubah**

| No | Yang berubah | Sebelumnya | Sekarang | Aturan |
| --- | --- | --- | --- | --- |
| 1 | Unit 11 "Menu katakana" dan 12 "Barang di kota" | dua unit yang dikelompokkan menurut huruf (katakana), dengan paw "Hiburan" dan "Alat tulis" yang tidak punya situasi | dibubarkan: kata katakana masuk ke situasinya. Unit 11 Tempat di kota, 12 Di mana?, 13 **Di konbini** (baru), 14 **Di toko** (baru, menampung kata barang). Tahap 6 "Katakana" jadi "Tempat dan Arah", tahap 7 "Toko dan Konbini". Lihat 2.5 | G11 (huruf tidak pernah jadi alasan memilih kata), G6 |
| 2 | Batas pola baru di sesi perkenalannya | paling banyak 5 soal | paling banyak **6**, masing-masing kalimat berbeda (minimal 4 kalimat berbeda) | G16: pola dipelajari dari contoh yang beragam |
| 3 | Bukti per paw | tidak diatur | minimal **2 soal bukti** (situasi atau balasan tanpa contoh di layar) di sesi terakhir tiap paw | G4 (rancang mundur) |
| 4 | Proporsi jenis soal | tidak diatur | rentang pengenalan, pemahaman, produksi, dan tugas per sesi (Pedoman tabel G19); L06 paling banyak 3 per sesi dan tidak pernah soal pertama pola baru | G18, G19 |
| 5 | Ulangan unit | butir unit itu saja | minimal **30% soal tugas**, dan mulai Unit 3 **20 sampai 30% soal dari dua unit sebelumnya** (kumulatif) | G4, G22 |
| 6 | Anti-rancu | 6 aturan | ditambah **tingkat sopan setia** (ありがとう "Makasih", ありがとうございます "Terima kasih") dan **pengecoh harus masuk akal** (sejenis, bentuk sama, sudah dikenal) | G20 no. 2 dan 9 |
| 7 | Lembar salah | tidak dibahas | soal bentuk (partikel, bentuk kata kerja, sopan/santai, kata tunjuk) wajib punya `explanation` satu kalimat | G21 (Li 2010, Lyster dan Saito 2010) |
| 8 | Sisipan SRS | 3 jatuh tempo | tetap 3, tetapi kata level 4 ke atas tidak disisipkan ke sesi pelajaran | G17 |
| 9 | Can-do kota | daftar sekarang di `stages.json` | ditulis ulang selaras CEFR (Fukuoka Pra-A1 sampai A1 awal) dan memuat "bilang tidak paham" dan "naik kendaraan" | G1 |
| 10 | Cara menilai kemajuan | XP dan unit selesai | ditambah can-do yang tercapai dan **kata yang diingat setelah 7 hari** di Profil dan lembar unit; langkah baru R10 | G22 |
| 11 | Koban | 1 XP = 1 koban | koban dari pencapaian bermakna dengan batas harian; dokumen terpisah `docs/Ekonomi_Koban_atum.md`, langkah K1 sampai K3 | G23 |
| 12 | Huruf, kanji, dan tab Kata | tidak diatur Pedoman | Pedoman bagian 13 sampai 16 (G24 sampai G43): pasangan huruf mirip tidak dikenalkan bersamaan dan dilatih sebagai kontras, romaji per huruf dan furigana hanya Nyala atau Mati (keputusan pemilik, tanpa penyusutan otomatis) dengan kartu saran mematikan, kanji dikenalkan lewat kata yang sudah dikenal dengan satu komponen, menulis kanji opsional, **kata koleksi** supaya kata benda bergambar yang keluar dari pelajaran Fukuoka tidak hilang dari tab Kata, satu jadwal hafalan per kata. Langkah H1 sampai H5 (3.7) | G24 sampai G43 |

Bagian 2.1 sampai 2.7 di bawah sudah diperbarui dengan perubahan ini.

### 2.1 Enam aturan baru

1. **Satu paw, satu topik, satu can-do.** Judul paw adalah kemampuan yang bisa dipakai, ditulis sebagai kata kerja: "Menyapa orang", "Memperkenalkan diri", "Memesan minuman". Semua kata baru di paw itu berasal dari situasi itu. Pola tata bahasa ikut kalau situasinya butuh, tapi tidak pernah jadi judul.
2. **Urutan mengikuti kebutuhan hari pertama di Jepang:** salam, terima kasih, maaf, tidak paham, perkenalan diri, lalu makan, belanja, dan arah. Bukan urutan "huruf yang paling sedikit".
3. **Kosakata dipilih dari situasi**, lalu disaring frekuensi (Landasan P6). Kata benda bergambar yang tidak dibutuhkan situasinya pindah ke tab Kata.
4. **Huruf tidak lagi menentukan kata.** Ungkapan boleh tampil sebelum semua hurufnya dikenalkan, dengan suara dan romaji (Fukuoka memang selalu memakai romaji). Huruf tetap dikenalkan paling banyak 4 per sesi, diambil dari kata di paw itu, dan soal baca huruf hanya menguji huruf yang sudah dikenalkan.
5. **Pengulangan dibatasi di dalam sesi dan diserahkan ke SRS di antara sesi** (2.3).
6. **Generator menolak soal rancu** (2.4).

### 2.2 Bentuk unit dan paw

- Unit tetap 4 paw (bentuk kaki di peta tidak berubah): **paw 1 sampai 3 masing-masing satu topik**, **paw 4 "Praktik"** berupa satu situasi utuh (percakapan, situasi, balasan, obrolan kucing) yang memakai isi tiga paw sebelumnya dan boleh membawa 1 sampai 2 ungkapan situasi baru.
- **Paw di Fukuoka berisi 2 sesi, bukan 3** (rekomendasi, keputusan pemilik no. 3). Sesi 1: kenalkan dan pahami (3 butir baru, pemahaman dulu). Sesi 2: pakai (susun, isi kosong, dengar, situasi). Sesi ketiga lama sebagian besar adalah sesi tanpa butir baru; isinya diserahkan ke tab Ulangan dan sisipan SRS.
- **Bukti per paw** (Pedoman G4): sesi terakhir tiap paw memuat minimal 2 soal situasi atau balasan tanpa contoh di layar. **Ulangan unit** minimal 30% soal tugas, dan mulai Unit 3 memuat 20 sampai 30% soal dari dua unit sebelumnya (G22).
- **Proporsi jenis soal** per sesi mengikuti tabel Pedoman G19 (sesi 1 condong ke pengenalan dan pemahaman, sesi 2 ke produksi dan tugas).
- **Unit punya can-do** (sudah ada sebagai `goal`) dan **paw punya can-do kecil** (judulnya). Layar "Selesai unit ini, kamu bisa ..." menyebut ketiga judul paw.

### 2.3 Aturan pengulangan

| Aturan | Sekarang | Usulan |
| --- | --- | --- |
| Soal per butir dalam satu sesi (kata atau pola, termasuk sisipan) | tanpa batas, median 5, sampai 10 | **paling banyak 4**; pola baru di sesi perkenalannya paling banyak 6, tiap soal kalimat berbeda (Pedoman G16) |
| Kalimat yang sama dalam satu sesi | sampai 6 kali | **paling banyak 2 kali**, dua bentuk soal berbeda, tidak berdempetan |
| Kalimat yang sama dalam satu unit | sampai 7 (Hiroshima 14) | **paling banyak 4 kali** di seluruh unit |
| Drill kata baru di sesi perkenalan | 4 soal (gambar, dengar, arti, pasangkan) | **2 soal kata** (kenalkan, lalu satu soal dengar atau arti), sisanya kata itu muncul di kalimat |
| Pasangkan (L05) | sesi pertama, kata lintas topik | **hanya di sesi 2 atau sesudahnya**, hanya kata satu topik, paling banyak 1 per sesi |
| Kalimat baru di sesi 2 dibanding sesi 1 paw yang sama | tidak diatur | **minimal 50% kalimat belum pernah dipakai** di paw itu |
| Sesi tanpa butir baru | 30 dari 96 (Fukuoka) | **tidak ada** di paw 1 sampai 3; paw 4 membawa minimal 1 ungkapan situasi |
| Sisipan kata lama (penyusun sesi) | 4 (6 kalau akurasi rendah), jatuh tempo dulu lalu "sering salah" | **3, hanya yang jatuh tempo**; kalau tidak ada yang jatuh tempo, tidak disisipkan. Akurasi rendah menyarankan tab Ulangan di ringkasan, tidak menambah soal |
| Soal huruf per sesi | sampai 8 | **paling banyak 3** (huruf baru dibaca sekali; dengar hanya untuk 1 huruf) |

Jumlah pertemuan per kata tidak turun banyak (target Landasan tetap minimal 8 pertemuan, dari minimal 3 sesi), hanya **dipindah dari sesi yang sama ke sesi yang berjarak**, yang memang lebih kuat untuk ingatan jangka panjang (Landasan P5, Kim dan Webb 2022).

### 2.4 Aturan anti-rancu untuk generator

Diperiksa di `S()` dan pembangun soal di `core.py`, gagal build kalau dilanggar:

1. **Terjemahan setia kata tunjuk.** Arti Indonesia memuat "ini", "itu", "sini", "situ", "sana" hanya kalau kalimat Jepangnya memuat これ, それ, あれ, この, その, あの, ここ, そこ, あそこ, こちら (atau ditandai `topic_itu=True` untuk "itu" penanda topik seperti 「漢字を書くのは」). Sebaliknya, kata tunjuk di Jepang wajib ada di Indonesia. Jadi "Bukan, ini air." menjadi 「いいえ、これは みずです。」 (setelah これ dikenalkan) atau artinya ditulis "Bukan, air." dengan konteks pertanyaan.
2. **Tidak ada prompt satu kata untuk kalimat 〜です.** Untuk soal produksi (L06 ke Jepang, L04 pilih kalimat Jepang, L09), arti Indonesia yang hanya satu frasa benda tanpa subjek ("Teh.", "Air.", "Mentaiko.") ditolak. Pilihannya: tulis lengkap ("Ini teh." 「これは おちゃです。」), beri konteks yang tampil di soal (`context`: "Jawab pertanyaan 'Ini apa?'"), atau jadikan soal arti saja (Jepang ke Indonesia).
3. **Jawaban setara diterima.** `S()` mendapat `alt_jp` untuk bentuk Jepang lain yang sama benarnya (「みず、おねがいします。」 dan 「みずを ください。」 tidak setara dan tidak perlu; 「はい、そうです。」 dan 「ええ、そうです。」 setara). L06 menerima urutan atau token di `alt_jp`, L04 tidak boleh memakai bentuk setara sebagai pengecoh.
4. **Pengecoh tidak boleh hampir sama dengan jawaban.** Pengecoh yang hanya berbeda です, はい、, tanda baca, atau urutan kata dari jawaban ditolak (contoh lama: "Sushi." dengan pilihan 「すしです。」 dan 「はい、すしです。」).
5. **Satu teks Indonesia, satu kalimat Jepang** di satu kota, kecuali dicatat sebagai `alt_jp`. Sekarang sudah 0 di Fukuoka; dijadikan pemeriksaan tetap.
6. **Pengecoh arti (L03) tidak boleh punya arti yang juga benar** untuk kalimatnya (contoh: "Air." sebagai pengecoh untuk 「いいえ、みずです。」).

`check:content` ikut memeriksa aturan 1, 2, dan 5 di JSON (lapisan kedua), sebagai peringatan dulu untuk kota yang belum dirombak.

### 2.5 Fukuoka sebelum dan sesudah

Usulan: Fukuoka jadi **16 unit dalam 8 tahap** (sama dengan bentuk Okayama dan Kobe), 64 paw x 2 sesi = 128 sesi (sekarang 96). Semua kata dan pola Fukuoka lama tetap ada (id sama), jadi Hiroshima dan seterusnya tidak kehilangan dasar. Butir baru sekitar 40 ungkapan bertahan hidup, sebagian sudah punya id di kota sesudahnya (もういちど, ゆっくり, ちがいます, すこし, でんしゃ, ラーメン) dan cukup dipindah.

| Unit sekarang (8) | | Unit usulan (16) | Paw 1, 2, 3 (topik) dan paw 4 (praktik) |
| --- | --- | --- | --- |
| 1 Makan dan Minum | | **1 Salam** | Menyapa orang · Pamit dan selamat malam · Bilang terima kasih · Praktik: pagi di penginapan |
| 2 Salam dan Terima Kasih | | **2 Kalau bingung** | Minta maaf dan permisi · Bilang tidak paham · Ya, tidak, dan betul · Praktik: minta diulang |
| 3 Ini dan Itu | | **3 Kenalan** | Bilang nama · Menanyakan nama · Asal negara · Praktik: kenalan di asrama |
| 4 Angka dan Harga | | **4 Tentang diriku** | Pekerjaan dan sekolah · Bahasa yang kamu bisa · Aku juga · Praktik: kenalan di kelas |
| 5 Nama dan Asal | | **5 Minum apa?** | Nama minuman · Memesan minuman · Bertanya "ini apa?" · Praktik: di kafe |
| 6 Punya Siapa? | | **6 Makan di kedai** | Nama makanan · Sebelum dan sesudah makan · Bilang enak · Praktik: di kedai udon |
| 7 Katakana di Kota | | **7 Angka** | Angka 1 sampai 5 · Angka 6 sampai 10 · Puluhan sampai ribuan · Praktik: nomor kamar dan telepon |
| 8 Di Mana? | | **8 Belanja** | Menanyakan harga · Mahal dan murah · Memilih yang ini atau itu · Praktik: di pasar buah |
| | | **9 Barang bawaanku** | Ini, itu, dan yang di sana · Barang di tas · Punya siapa? · Praktik: payung ketinggalan |
| | | **10 Keluarga dan teman** | Keluargaku · Temanku · Hewan peliharaan · Praktik: lihat foto keluarga |
| | | **11 Tempat di kota** | Hotel dan toilet · Stasiun dan rumah sakit · Pintu masuk dan keluar · Praktik: baca papan |
| | | **12 Di mana?** | Di sini, di situ, di sana · Bertanya tempat · Menunjukkan arah · Praktik: tersesat di stasiun |
| | | **13 Di konbini** | Memilih roti dan onigiri · Kantong dan dihangatkan · Membayar · Praktik: belanja di konbini |
| | | **14 Di toko** | Mencari barang elektronik · Membeli alat tulis · Bertanya letak barang · Praktik: beli oleh-oleh di departemen store |
| | | **15 Naik kendaraan** | Bus, taksi, dan kereta · Minta diantar · Mobil dan sepeda · Praktik: naik taksi ke hotel |
| | | **16 Sehari di Fukuoka** | Menyapa dan kenalan lagi · Pesan dan bayar · Tanya jalan · Praktik: hari terakhir (tes tiket) |

Tahap usulan (2 unit per tahap): 1 Hari Pertama (U1, U2), 2 Kenalan (U3, U4), 3 Makan dan Minum (U5, U6), 4 Angka dan Belanja (U7, U8), 5 Barang dan Orang (U9, U10), 6 Tempat dan Arah (U11, U12), 7 Toko dan Konbini (U13, U14), 8 Jalan-jalan (U15, U16). Tidak ada unit atau tahap yang dikelompokkan menurut huruf (Pedoman G11); katakana dikenalkan dari kata situasi (コーヒー di Unit 5, ホテル dan トイレ di Unit 11, パン di Unit 13, カメラ di Unit 14), dan `teach_letters` memastikan semua katakana tamat di Fukuoka.

Isi kunci per paw (kata dan pola baru; huruf tidak ditulis):

| Unit | Paw 1 | Paw 2 | Paw 3 | Paw 4 (praktik) |
| --- | --- | --- | --- | --- |
| 1 | こんにちは, おはようございます, こんばんは | さようなら, またね, おやすみなさい | ありがとうございます, ありがとう, どうも, どういたしまして | 〜さん (sapaan nama) |
| 2 | すみません, ごめんなさい, だいじょうぶです | わかりません, もういちど おねがいします, ゆっくり おねがいします | はい, いいえ, そうです, ちがいます | おねがいします |
| 3 | はじめまして, わたしは N です, よろしく おねがいします | おなまえは?, N さんですか | インドネシア, にほん, かんこく, じん | こちらは N さんです |
| 4 | がくせい, せんせい, かいしゃいん, いしゃ, じゃありません | にほんご, えいご, すこし | も (わたしも) | げんきですか |
| 5 | みず, おちゃ, コーヒー, ジュース | N を ください, N おねがいします | これ, それ, なんですか | いらっしゃいませ, どうぞ, メニュー, ケーキ |
| 6 | ごはん, すし, うどん, ラーメン | いただきます, ごちそうさまでした | おいしい, おいしいですか | おかわり, はし |
| 7 | いち sampai ご | ろく sampai じゅう | ひゃく, せん, じゅう (puluhan) | なんばん |
| 8 | いくらですか, えん | たかい, やすい, いい | この, その, あの, N を ください (benda) | りんご, みかん |
| 9 | あれ, ここ (benda), かさ, かばん, ほん | さいふ, かぎ, ケータイ | だれの, わたしの, の | じゃ |
| 10 | かぞく, はは, ちち | ともだち, あのひと, だれ | ねこ, いぬ | なまえ |
| 11 | ホテル, トイレ | えき, びょういん, みせ | でぐち, いりぐち, エレベーター | papan kota |
| 12 | ここ, そこ, あそこ | どこですか | あちら, こちら, まっすぐ | えきは どこですか (situasi) |
| 13 | パン, サンドイッチ, サラダ, おにぎり (ulang) | ふくろ, あたためますか (ungkapan), だいじょうぶです (ulang) | カード, レシート | 〜と〜 (パンと サラダ) |
| 14 | テレビ, カメラ, ゲーム, アニメ | ノート, ペン | デパート, N は どこですか (ulang), N を みせてください (ungkapan) | おみやげ |
| 15 | バス, タクシー, でんしゃ | N まで おねがいします | くるま, じてんしゃ | ちかい, とおい |
| 16 | (gabungan) | (gabungan) | (gabungan) | tes tiket ke Hiroshima |

Unit 16 tidak membawa kata baru di paw 1 sampai 3, tapi soalnya situasi lintas topik (bukan kalimat lama yang diulang) dan setiap paw menutup satu bagian kota.

### 2.6 Contoh alur Unit 1 "Salam", paw ke paw

Can-do unit: "Menyapa orang, pamit, dan bilang terima kasih."

**Paw 1 "Menyapa orang"** (can-do: menyapa sesuai waktu)
- Sesi 1, 12 soal. Kenalkan こんにちは 👋 (gambar dan suara), おはようございます 🌅, こんばんは 🌙. Huruf baru: こ, ん, に, ち (4 soal baca dibuang jadi paling banyak 3: こ dan ん dibaca, に didengar). Pemahaman: "Siang hari kamu bertemu tetangga. Kamu bilang ..." (situasi, pilih ungkapan), dengar lalu pilih, arti. Tanpa susun kalimat.
- Sesi 2, 12 soal. Situasi jam: "Jam 7 pagi" → おはようございます; balasan: lawan bicara bilang こんにちは, kamu menjawab ...; isi kosong 「リナさん、___。」 dengan konteks waktu di prompt; satu pasangkan (tiga salam dengan emoji jam). Kalimat baru: 「たなかさん、こんにちは。」.

**Paw 2 "Pamit dan selamat malam"**: さようなら, またね, おやすみなさい. Sesi 1 kenalkan dan bedakan (formal dan santai, sebelum tidur). Sesi 2 situasi: pulang sekolah, teman sekamar mau tidur, satpam penginapan.

**Paw 3 "Bilang terima kasih"**: ありがとうございます, ありがとう, どうも, どういたしまして. Sesi 1 kenalkan, bedakan sopan dan santai. Sesi 2 balasan: kamu diberi teh → ありがとうございます; temanmu bilang ありがとう → どういたしまして.

**Paw 4 "Praktik: pagi di penginapan"**: 2 sesi situasi berurutan (pagi menyapa pemilik penginapan, diberi handuk, pamit pergi, malam pulang), plus obrolan kucing unit itu. Ungkapan baru: 〜さん sebagai sapaan nama.

Total butir baru: 11 ungkapan, 0 kata benda acak. Setiap salam muncul paling banyak 4 kali per sesi, dan muncul lagi lewat SRS di Unit 2 dan sesudahnya.

### 2.7 Peta: judul topik per paw

Sekarang judul paw hanya tampil di popover setelah jari diketuk (`LessonPopover`) dan di lembar unit (`UnitSheet`); di peta, jari paw tidak berlabel. Usulan (keputusan pemilik no. 5):
- **Label topik di samping paw yang sedang aktif**: "Paw 2 · Bilang tidak paham" di dekat jari yang berdenyut.
- **Header unit di peta** menampilkan can-do unit, dan lembar unit menampilkan keempat judul paw sebagai daftar can-do dengan centang untuk yang selesai.
- **Popover** menampilkan judul paw sebagai judul besar dan satu baris contoh ("Contoh: こんにちは, おはようございます").
Jari paw tetap tanpa teks supaya peta tidak padat di 360 px.

## 3. Dampak dan cara menjalankan

### 3.1 Id dan migrasi

- **Id butir tidak berubah** (CLAUDE.md aturan 8). Semua `vocab:*`, `pattern:*`, dan `kana:*` Fukuoka lama dipakai ulang di posisi barunya. Butir baru mendapat id baru. Butir yang sekarang dikenalkan di kota sesudahnya (`vocab:mouichido`, `vocab:yukkuri`, `vocab:chigaimasu`, `vocab:sukoshi`, `vocab:densha`, `vocab:raamen`) dipindah ke Fukuoka dengan id yang sama; di kota asalnya `intro` dicabut dan kata itu ditulis ulang lewat `word()` seperti kata lama lain.
- **Id unit dan pelajaran Fukuoka baru**: `f-u1` sampai `f-u16`, pelajaran `f-u1-l1` dan seterusnya. Id `k1-u*` lama tidak dipakai lagi supaya progres lama tidak salah dibaca sebagai unit baru dengan isi lain. `FIRST_UNIT` di `src/domain/city.ts` ikut berubah.
- **Id tahap**: tahap lama 1, 17, 18, 19 dipakai untuk tahap baru yang temanya paling dekat (1 Hari Pertama, 18 Kenalan, 17 Angka dan Belanja, 19 Di Kota) supaya lencana yang sudah didapat tetap bermakna; empat tahap baru mendapat id 30 sampai 33 beserta ujian dan lencananya.
- **`CURRICULUM_VERSION` 10** (dan `CONTENT_VERSION` di `build.py`). Migrasi baru `remapFukuoka` di `store.ts`, dijalankan sesudah `splitUnits`:
  1. Pengguna yang sudah lulus tes tiket ke Hiroshima atau punya progres di kota sesudahnya: semua unit dan ujian tahap Fukuoka baru ditandai selesai.
  2. Pengguna yang sedang di Fukuoka dimigrasi **per pelajaran**: pelajaran baru ditandai selesai kalau semua butir yang dikenalkannya (`newLessons` di `content/migrations/fukuoka-v10.json`) sudah diajarkan di pelajaran lama yang sudah ia selesaikan (`oldLessons`); pelajaran tanpa butir baru (misalnya praktik) ikut selesai kalau semua pelajaran sebelumnya di unit itu selesai; unit selesai kalau semua pelajarannya selesai. Pengguna lanjut di pelajaran pertama yang belum selesai. Contoh nyata: yang sudah menamatkan Unit 1 sampai 4 lama mendapat f-u1 pelajaran 2 dan 3, f-u2 pelajaran 1, f-u5 pelajaran 4, f-u6 pelajaran 2, f-u7 pelajaran 1 sampai 3, f-u8 pelajaran 2 sampai 4, dan f-u9 pelajaran 1 selesai; belum ada unit yang tamat (pelajaran 1 f-u1 mengenalkan `pattern:san`, pelajaran 4 mengenalkan いってきます). Akibatnya semua pelajaran di atas dimainkan lagi lewat pelajaran yang belum selesai di unit yang sama.
  3. Hafalan SRS, XP, streak, koban, kostum, lencana, surat, dan riwayat tidak disentuh.
  4. Tamu sama dengan pengguna lokal. Akun Supabase ikut dimigrasi saat ditarik lalu dikirim lagi (`sync.ts`, seperti versi 7 sampai 9). Kolom `lessons` dan `units` berupa jsonb, jadi **tidak perlu migrasi skema**.
- Unit yang ditandai selesai lewat migrasi diberi penanda kecil "dari kurikulum lama" di lembar unit (opsional, keputusan pemilik no. 6), supaya pengguna tahu kenapa ada unit selesai yang belum pernah ia lihat.

### 3.2 Dampak ke Hiroshima, Okayama, Kobe

- Karena Fukuoka baru adalah **superset** Fukuoka lama, semua kata dan pola yang dipakai Hiroshima tetap dikenalkan sebelumnya. Yang berubah hanya 6 kata yang pindah ke Fukuoka (`intro` dicabut di kota asalnya).
- Hiroshima Unit 3 lama mengenalkan angka 1 sampai 3 ulang bersama これ dan それ; setelah Fukuoka baru, sesi itu bisa dipangkas (lihat langkah R7).
- Aturan pengulangan (2.3) dan anti-rancu (2.4) berlaku untuk semua kota, tapi untuk kota lama dijalankan sebagai **peringatan dulu**, lalu kota demi kota dibereskan.
- Obrolan kucing, cerita bergambar, papan kota, dan surat Tegami Fukuoka terikat ke unit (`chats1.py`, `stories1.py`, `signs.py`, `letters.py`). Naskahnya ditulis ulang untuk 16 unit (obrolan dan cerita per tahap, jadi 8 masing-masing, sekarang 4).
- Tes penempatan: pos Fukuoka (`checkpoint`) dihitung ulang per tahap baru (8 pos, sekarang 4).

### 3.3 Suara

Fukuoka sekarang punya 372 klip (2.125 karakter). Fukuoka baru diperkirakan 900 sampai 1.100 klip (sekitar 7.000 karakter) karena kalimat situasi lebih banyak. Biaya Azure dapat diabaikan (jauh di bawah kuota gratis 500 ribu karakter per bulan); yang perlu diingat hanya pengaman 300 klip, jadi `VOICE_ALLOW_MANY=1 npm run voice` setelah V0. Kalimat Hiroshima yang berubah karena pemangkasan (R7) sekitar 100 sampai 200 klip.

### 3.4 Tampilan

- Peta: label topik paw aktif, header can-do unit, daftar can-do di lembar unit (2.7). Komponen: `PawMap.tsx`, `LessonPopover.tsx`, `UnitSheet.tsx`, teks di `id.ts` dan `en.ts`. Jalan setelah sesi tampilan bacaan dan komponen soal yang sedang berjalan selesai, supaya tidak bentrok.
- Pemutar soal: kolom `context` baru di soal (baris konteks kecil di atas prompt, untuk aturan anti-rancu 2) dan `alt_jp` di pemeriksa L06. Ringkasan sesi menyarankan tab Ulangan saat akurasi rendah.
- Jumlah sesi per paw jadi 2 di Fukuoka: komponen sudah membaca `sessions` per pelajaran, jadi cukup diperiksa (titik sesi di popover, hitungan kostum dan koban per sesi).

### 3.5 Pilihan cakupan

| Pilihan | Isi | Untung | Rugi |
| --- | --- | --- | --- |
| A. Hanya Fukuoka | Fukuoka dirombak penuh; kota lain tidak disentuh | cepat (sekitar 2 minggu kerja agen), langsung mengena pengguna baru | pengulangan dan paw tanpa topik di kota lain tetap |
| **B. Fukuoka penuh, kota lain bertahap** (rekomendasi) | Fukuoka dirombak; aturan pengulangan dan anti-rancu dipasang untuk semua kota; judul paw kota lain ditulis ulang jadi can-do; paw latihan ulang di Hiroshima, Okayama, Kobe dipangkas satu kota per langkah | pengguna baru langsung merasakan bedanya, kota lain membaik tanpa merombak tata bahasanya | pekerjaan lebih panjang, Okayama dan Kobe perlu rekaman ulang sebagian |
| C. Semua kota dirombak sekaligus | tangga tata bahasa semua kota disusun ulang per topik | paling rapi | sangat mahal, berisiko, dan Kobe baru saja selesai dibangun |

**Rekomendasi: B.** Pengguna berhenti di minggu pertama, jadi Fukuoka yang paling menentukan. Kota sesudahnya memang berpusat pada pola (itu keputusan Pemetaan Kota 1), jadi cukup diberi judul can-do dan dibersihkan dari drill, tanpa membongkar urutannya.

### 3.6 Langkah kerja

Prompt siap tempel ada di `docs/arsip/Rencana_Eksekusi_atum.md` bagian "Restrukturisasi kurikulum".

| Langkah | Model | Ukuran | Isi |
| --- | --- | --- | --- |
| R0 | (pemilik) | | Menyetujui dokumen ini dan keputusan 4. **Selesai 14 November 2026** |
| R1 | Sonnet | sedang | Pemeriksa anti-rancu dan batas pengulangan di `core.py` dan `check:content` (peringatan untuk kota lama, penolakan untuk spesifikasi yang ditandai `strict`), laporan angka per kota |
| R2 | **Opus** | besar | Spesifikasi Fukuoka baru 16 unit (`kota1/` ditulis ulang jadi `g1.py` sampai `g8.py`), huruf dilepas dari pemilihan kata, `alt_jp`, `context` |
| R3 | **Opus** | sedang | Naskah obrolan kucing dan cerita bergambar Fukuoka 8 tahap, papan kota, surat Tegami yang terikat ke tahap Fukuoka |
| R4 | Sonnet | sedang | Migrasi: `CURRICULUM_VERSION` 10, `remapFukuoka`, tabel butir per unit, tes penempatan, `FIRST_UNIT`, lencana dan ujian tahap baru, demo preset, e2e |
| R5 | Sonnet | kecil | Tampilan peta: label topik paw, can-do unit, daftar can-do di lembar unit, kolom `context` di pemutar |
| R6 | Sonnet | kecil | Penyusun sesi: sisipan 3 kata jatuh tempo, saran tab Ulangan, batas per butir di `sessionVariety` |
| R7 | Sonnet | sedang | Kota lain bagian 1: Hiroshima, judul paw jadi can-do, paw latihan ulang dipangkas atau diberi situasi baru, lolos aturan R1 |
| R8 | Sonnet | sedang | Kota lain bagian 2: Okayama dan Kobe, sama dengan R7 |
| R9 | Sonnet | kecil | Suara, e2e penuh, dokumen (Keputusan bagian 1 dan 2, Pemetaan, Landasan dan Pedoman dari usulan jadi berlaku), artifact |
| R10 | Sonnet | kecil | Kemajuan yang bermakna (Pedoman G22): can-do tercapai dan kata yang diingat setelah 7 hari di Profil dan lembar unit, cek diri can-do opsional |

Urutan: R1 → R2 → (R3 dan R5 bersamaan) → R4 → R6 → R9 untuk Fukuoka; R10 sesudah R5. Ekonomi koban (K1 sampai K3, `docs/Ekonomi_Koban_atum.md`) tidak bergantung pada langkah R dan boleh jalan kapan saja. R7 dan R8 sesudah R1, bisa jalan di sesi lain kapan saja.

### 3.7 Huruf, kanji, dan tab Kata

Pedoman bagian 13 sampai 16 menambah aturan untuk tab Huruf dan tab Kata. Dampaknya ke restrukturisasi:

- **R2 menulis kata koleksi Fukuoka.** Kata benda bergambar Fukuoka lama yang tidak lagi dikenalkan di pelajaran ditulis `collect()` di unit baru yang topiknya paling dekat (G39), supaya papan tab Kata dan progres `srs.words` tidak kehilangan kata. Karena itu **H1 harus selesai sebelum R2**.
- **Huruf di R2** mengikuti G24 dan G27: paling banyak 4 huruf baru per sesi, dari kata paw, dan pasangan mirip (シ/ツ, ソ/ン, ぬ/め, わ/れ/ね) tidak dikenalkan di sesi yang sama.
- **R4 tidak menyentuh `srs.words`**: id kata tetap, jadi progres kata tetap; papan tab Kata otomatis dikelompokkan menurut unit baru.
- **R10 dan H5 berbagi hitungan** "kata yang diingat setelah 7 hari" (G22, G43); fungsi `rememberedCount` dibuat sekali.

| Langkah | Model | Ukuran | Isi | Butuh dulu |
| --- | --- | --- | --- | --- |
| H1 | Sonnet | kecil | Generator dan pemeriksa: `collect()` kata koleksi (hanya tab Kata), pemeriksa id kata tab Kata yang hilang (daftar dasar `content/migrations/words-baseline.json`), pasangan huruf mirip tidak di sesi yang sama, kanji tanpa kata yang sudah dikenal, `kanji(..., hint=)` | R0; sebelum R2 |
| H2 | Sonnet | kecil | Status lancar huruf (G29) dan kartu saran mematikan romaji sekali per aksara (G30); romaji per huruf tetap di setiap huruf selama Nyala | sesi tampilan romaji per huruf selesai |
| H3 | Sonnet | sedang | Tab Huruf: kartu kontras pasangan mirip dan petunjuk bentuk (kana); kartu kanji mulai dari kata, komponen dan pengait, bacaan sesudah menjawab di sesi kanji, frekuensi pemecah seri, menggores kanji opsional dengan pengaturan | H4 |
| H4 | **Opus** | sedang | Konten: petunjuk bentuk untuk huruf di pasangan mirip (sekitar 40), pengait komponen untuk 253 kanji (Indonesia dan Inggris), kata koleksi Hiroshima, Okayama, dan Kobe (paling banyak 4 per unit, opsional) | H1 |
| H5 | Sonnet | sedang | Tab Kata: judul topik unit, soal dengar lalu pilih, soal produktif untuk kata level 2, satu jadwal hafalan per kata (G42), "N kata kamu ingat" | R4 (id unit baru); berbagi `rememberedCount` dengan R10 |

## 4. Keputusan untuk pemilik

| No | Pertanyaan | Rekomendasi |
| --- | --- | --- |
| 1 | Cakupan: hanya Fukuoka, Fukuoka penuh dan kota lain bertahap, atau semua sekaligus? | **Fukuoka penuh, kota lain bertahap (B)** |
| 2 | Fukuoka jadi 16 unit dalam 8 tahap (128 sesi), atau tetap 8 unit dengan topik per paw (32 paw)? | **16 unit**: sama dengan kota lain dan memberi ruang untuk salam, maaf, dan tidak paham di awal |
| 3 | Paw Fukuoka 2 sesi atau tetap 3? | **2 sesi**; ulangan diserahkan ke SRS dan tab Ulangan |
| 4 | Ungkapan seperti こんにちは dan わかりません boleh tampil sebelum semua hurufnya dikenalkan (dengan romaji dan suara)? Ini membatalkan sebagian keputusan Landasan 9 no. 2 (わかりません tetap di unit polanya). | **Boleh**; わかりません diajarkan sebagai ungkapan utuh, bentuk ません dijelaskan nanti di unit polanya dengan id pola terpisah |
| 5 | Judul topik di peta: label di samping paw aktif saja, atau di semua paw? | **Paw aktif saja**, plus daftar can-do di lembar unit |
| 6 | Pengguna di tengah Fukuoka: dipetakan otomatis (unit yang butirnya sudah diajarkan dianggap selesai), atau diulang dari awal Fukuoka? | **Dipetakan otomatis**, dengan penanda "dari kurikulum lama" |
| 7 | Sisipan kata lama turun dari 4 jadi 3 dan hanya yang jatuh tempo? | **Ya** |
| 8 | Unit katakana (11 Menu katakana, 12 Barang di kota) dibubarkan jadi Unit 13 Di konbini dan 14 Di toko, kata katakana masuk ke situasinya (Pedoman G11)? | **Ya** |
| 9 | Ulangan unit memuat 20 sampai 30% soal dari dua unit sebelumnya (kumulatif), mulai Unit 3? Ulangan jadi sedikit lebih sulit, tapi kelulusannya membuktikan ingatan. | **Ya** |
| 10 | Profil dan lembar unit menampilkan can-do tercapai dan "kata yang kamu ingat setelah seminggu" (R10)? | **Ya**, sesudah R5 |
| 11 | Aturan huruf, kanji, dan tab Kata (Pedoman bagian 13 sampai 16) dan langkah H1 sampai H5? Tujuh keputusan rinciannya di Pedoman 16.3 (romaji per huruf sudah diputuskan pemilik: Nyala atau Mati; saran mematikan, menulis kanji, isi tab Kata, satu jadwal hafalan, kartu kanji, petunjuk bentuk kana). | **Ya**, dengan rekomendasi Pedoman 16.3 |
