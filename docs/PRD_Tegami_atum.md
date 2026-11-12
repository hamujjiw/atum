# PRD Tegami: Surat dari Teman Kucing

Status: **siap dieksekusi** (semua keputusan dikunci, Bagian 14), disusun 12 November 2026 dari diskusi dengan pemilik proyek. Pratinjau interaktif yang sudah disetujui arahnya: https://claude.ai/artifact/4wRL3GZXR7g1R5rX7M7XMC

Dokumen ini ditulis untuk sesi Claude Code yang mengerjakan kodenya. Semua aturan di `CLAUDE.md` tetap berlaku (layanan, teks di `src/strings`, token di `tokens.css`, ukuran layar, aksesibilitas, generator konten). Kerjakan per langkah di Bagian 13; setelah tiap langkah: commit, beri ringkasan dan cara mencobanya, lalu tunggu persetujuan.

PRD terpisah untuk kostum, koin, dan kucing tanpa tumbuh ada di `docs/PRD_Kostum_atum.md`. Tegami tidak bergantung padanya.

## 1. Ringkasan

Setelah ujian tahap lulus, kucingmu menerima **surat (tegami)** dari teman-temannya. Surat datang sebagai popup amplop di peta Belajar, dibaca per lembar di kertas surat bergaya atum, dan setiap kata bisa diketuk untuk melihat artinya. Setelah membaca ada beberapa pertanyaan pemahaman dan balasan singkat yang diketik. Surat tersimpan di Profil seperti koleksi dan bisa dibaca ulang untuk melatih kecepatan baca.

Surat ditulis lewat generator dan hanya memakai kata, pola, dan kanji yang sudah diajarkan sampai titik itu, ditambah paling banyak beberapa kata baru yang diberi arti.

## 2. Masalah yang diselesaikan

1. **Soal atum hampir semuanya mengenali, bukan membaca.** Dari 6.901 soal pelajaran, sekitar 76% pilihan ganda dan 24% susun ubin. Kalimat terpanjang yang dibaca pengguna hanya satu kalimat soal. Tidak ada teks utuh yang dibaca dari awal sampai akhir.
2. **Kelancaran membaca tidak dilatih.** Pengguna bisa mengenali huruf dan kata, tetapi masih terbata-bata saat membaca teks yang panjang. Kelancaran (otomatisasi membaca) adalah kemampuan tersendiri yang dilatih dengan membaca banyak teks yang mudah, termasuk membaca ulang.
3. **Jalur input bermakna masih tipis** (Landasan Kurikulum, P7). Cerita bergambar baru ada untuk satu unit.

### Dasar riset (ringkas)

| Temuan | Sumber | Implikasi |
| --- | --- | --- |
| Membaca ulang (*repeated reading*) menaikkan kecepatan mengurai hiragana dan pemahaman pemula bahasa Jepang | Gorsuch 2015, *Reading Matrix* | Surat bisa dibaca ulang, dan waktunya dicatat |
| Kelancaran membaca jarang diajarkan di kelas bahasa Jepang; pembelajar mengejar paham 100% | Tabata-Sandom 2017, *RFL* | Ada pengukur kecepatan, bukan hanya soal paham |
| Membaca sambil mendengar memberi kenaikan kelancaran sekitar dua kali membaca diam | Chang dan Millett 2015, *System* | Ada tombol Dengar dengan sorotan per kalimat |
| *Extensive reading* berefek kecil sampai sedang di semua aspek bahasa | Meta-analisis 2025, *Educational Psychology Review* | Surat sengaja mudah dan banyak |
| Teks dipahami tanpa bantuan kalau sekitar 98% kata sudah dikenal | Hu dan Nation 2000 | Aturan takaran kata baru (Bagian 6.2) |
| Kecepatan baca bahasa Jepang diukur per karakter; anak SD kelas 1 sampai 6 sekitar 220 sampai 310 karakter per menit untuk teks panjang | Data Universitas Hiroshima 2025; *RFL* tentang pengukuran berbasis karakter | Metrik "karakter per menit" (kpm) |

## 3. Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran |
| --- | --- |
| Pengguna membaca teks utuh secara rutin | Persentase pengguna yang membuka surat dalam 3 hari setelah ujian tahap lulus |
| Kelancaran naik | Waktu baca ulang lebih singkat dari baca pertama; kecepatan baca (karakter per menit, hanya di data) naik dari surat ke surat |
| Surat bisa dipahami | Rata-rata benar soal paham di atas 80% |
| Kosakata bertambah | Jumlah kata yang disimpan dari surat dan masuk ulangan |

Angka dibaca lewat kueri admin yang sudah ada untuk retensi (tidak perlu layanan baru).

## 4. Lingkup

**Masuk:**
- 15 surat: Hiroshima Tahap 3 sampai 9 (7 surat) dan Okayama Tahap 1 sampai 8 (8 surat).
- Generator surat, skema `content/letters.json`, pemeriksaan di `check:content`, dan terjemahan Inggris.
- Popup amplop di peta Belajar, pembaca surat per lembar, arti ketuk dengan Simpan. Surat selalu ditulis mendatar.
- Soal paham, balasan singkat yang diketik, dan layar selesai.
- Koleksi Surat di Profil, baca ulang, dan pencatatan waktu baca.
- Ritme baru kegiatan per tahap: ngobrol, cerita bergambar, dan surat (Bagian 5.3), termasuk 8 cerita baru untuk Okayama.
- Rekaman suara pengirim per kalimat.

**Di luar lingkup (dicatat untuk nanti):**
- Surat untuk Fukuoka dan Hiroshima Tahap 1 dan 2. Pengguna di sana masih terlalu pemula; latihan kelancaran untuk mereka direncanakan terpisah sebagai **Baca lancar** (teks pendek dari kalimat pelajaran, dibaca berulang dengan timer).
- Pesan suara (留守電) sebagai pasangan dengar.
- Mencatat kata yang sering diketuk sebagai sinyal SRS otomatis.
- Menampilkan angka kecepatan baca (karakter per menit) kepada pengguna. Angkanya disimpan untuk analisis dan untuk Baca lancar nanti.

## 5. Kapan surat datang

### 5.1 Pemicu

- Satu surat terikat ke satu tahap (`stage` id). Surat **terbuka** begitu ujian tahap itu lulus, juga lewat Lompat tahap atau tes awal yang melewati tahap itu.
- Surat terbuka yang belum pernah dibuka disebut **surat baru**.
- Popup hanya menawarkan **satu** surat: surat baru dengan tahap paling akhir. Surat baru lain tetap menunggu di Profil. Ini mencegah banjir surat bagi yang melompat tahap.
- Popup muncul di peta Belajar dengan aturan yang sama seperti tawaran ngobrol (`ChatOffer`): setelah `useSplashDone`, setelah hadiah terbang mendarat, dan tidak ada lembar lain yang terbuka. **Surat didahulukan dari tawaran ngobrol**; dalam satu kali buka peta, paling banyak satu popup.
- "Nanti saja" menunda popup sampai sesi berikutnya selesai atau aplikasi dibuka ulang (pola yang sama dengan `chatOfferState.ts`, misalnya `letterOfferState.ts`).
- Selama ada surat baru, ikon tab Profil (dan menu Profil di desktop) diberi titik, seperti titik di tab Huruf.

### 5.2 Daftar surat

Panjang dihitung tanpa tanda baca. Lembar dihitung otomatis dari panjang (Bagian 6.4). Pengirim bergiliran supaya keempat kucing punya suara dan kertasnya sendiri. Isi tiap surat memakai pola utama tahap yang baru selesai.

| Id | Setelah ujian | Pengirim, dari | Kira-kira | Isi dan pola yang dipakai |
| --- | --- | --- | --- | --- |
| `surat-h3` | Hiroshima Tahap 3 Memberi (stage 4) | Atum, Fukuoka | 150 | Kabar, pergi ke yatai bersama Miko, kirim oleh-oleh (ました, へ行きます, で, と, あげます, kata sifat). Contoh lengkap di Lampiran A |
| `surat-h4` | Tahap 4 Suka (stage 5) | Miko, Fukuoka | 180 | Hobi dan yang disukai, kafe baru, ada di mana (が好きです, があります, にあります) |
| `surat-h5` | Tahap 5 Hitung (stage 6) | Ace, Fukuoka | 200 | Membandingkan dua yatai, harga, kemarin ramai (より, いちばん, かったです) |
| `surat-h6` | Tahap 6 Ingin dan Minta Tolong (stage 7) | Mochi, Fukuoka | 230 | Ingin berkunjung ke Hiroshima, minta tolong ditemani (たいです, てください, ています) |
| `surat-h7` | Tahap 7 Bentuk Kata Kerja (stage 8) | Atum, Fukuoka | 260 | Pernah ke mana, harus kerja, bisa libur (たことがあります, なければなりません, ことができます) |
| `surat-h8` | Tahap 8 Pendapat dan Cerita (stage 20) | Miko, Fukuoka | 300 | Festival kecil di kota, pendapat (と思います, とき) |
| `surat-h9` | Tahap 9 Saling Membantu (stage 21) | Ace dan Mochi, Fukuoka | 330 | Ucapan tamat Hiroshima, ajakan ke Okayama (てくれます, たら, ても) |
| `surat-o1` | Okayama Tahap 1 (stage 9) | Atum | 350 | Bertanya kabar di kota baru (んです, bentuk bisa) |
| `surat-o2` | Okayama Tahap 2 (stage 10) | Miko | 380 | Sambil dan juga (ながら, し) |
| `surat-o3` | Okayama Tahap 3 (stage 11) | Ace | 410 | Rencana liburan bersama (ようと思っています, つもり) |
| `surat-o4` | Okayama Tahap 4 (stage 12) | Mochi | 440 | Kalau dan supaya (ば, なら, ように) |
| `surat-o5` | Okayama Tahap 5 (stage 13) | Atum | 470 | Kabar dan dugaan (そうです, らしい) |
| `surat-o6` | Okayama Tahap 6 (stage 14) | Miko | 500 | Kejadian lucu yang menimpa (pasif, kausatif) |
| `surat-o7` | Okayama Tahap 7 (stage 15) | Mochi | 530 | Surat sopan berbahasa hormat (いらっしゃいます, お〜ください) |
| `surat-o8` | Okayama Tahap 8 (stage 16) | Keempatnya | 550 | Surat perpisahan rendah hati (おります, いたします, ところ) |

Isi tiap surat ditulis bersama pemilik proyek saat langkah konten (Bagian 13, langkah 7). Tabel di atas adalah arah, bukan naskah.

### 5.3 Ritme kegiatan per tahap

Dengan adanya surat, ngobrol dan cerita bergambar dikurangi supaya tiap tahap punya tiga kegiatan yang berbeda jenis, bukan empat yang mirip:

| Kota dan tahap | Unit pertama tahap | Unit kedua tahap | Setelah ujian tahap |
| --- | --- | --- | --- |
| Fukuoka (semua tahap) | Ngobrol + cerita | Ngobrol + cerita | |
| Hiroshima Tahap 1 dan 2 | Ngobrol + cerita | Ngobrol + cerita | |
| Hiroshima Tahap 3 sampai 9 | **Ngobrol** | **Cerita** | **Surat** |
| Okayama Tahap 1 sampai 8 | **Ngobrol** | **Cerita** (baru) | **Surat** |

- Fukuoka dan Hiroshima Tahap 1 dan 2 tetap seperti sekarang karena belum ada surat.
- **Ngobrol dan cerita yang keluar dari ritme tidak dihapus dari spesifikasi.** Di `mnn1/chats.py`, `mnn1/stories.py`, dan `kota2/chats2.py`, naskahnya diberi tanda `offered=False` sehingga generator tidak menulisnya ke `content/chats.json` dan `content/stories.json`. Tanda itu bisa dibalik kapan saja.
  - Hiroshima: ngobrol unit kedua (`u6`, `u7`, `u8b`, `u10`, `u12`, `u14`, `u16`) dan cerita unit pertama (`u5`, `u6b`, `u8`, `u9`, `u11`, `u13`, `u15`) tidak ditawarkan.
  - Okayama: ngobrol unit genap (`k2-u2`, `k2-u4`, …, `k2-u16`) tidak ditawarkan.
- **8 cerita baru untuk Okayama** di unit kedua tiap tahap (`k2-u2`, `k2-u4`, …, `k2-u16`), ditulis di `tools/content-generator/kota2/stories2.py` dengan aturan cerita yang sudah ada (4 sampai 6 panel, 2 sampai 3 soal, kalimat diambil dari pelajaran). Ceritanya menyambung dengan kehidupan kucingmu di Okayama, dan surat di tahap yang sama boleh menyinggung kejadian di cerita.
- **Urutan obrolan harus diubah** (`src/domain/chat.ts`). Sekarang `nextChat` memakai satu penghitung (`progress.lessons.ngobrol.timesCompleted`) sebagai indeks ke daftar semua unit yang pelajaran percakapannya selesai, jadi menganggap setiap unit punya obrolan. Setelah ritme ini, penghitung itu meleset. Ubah jadi:
  - Penyelesaian obrolan dicatat per unit: `progress.lessons['ngobrol-<unitId>']` (`LessonProgress`, tanpa migrasi Supabase). `progress.lessons.ngobrol.timesCompleted` tetap ditambah supaya statistik lama dan lencana yang membacanya tidak berubah.
  - `nextChat` = unit pertama (urutan kursus) yang punya naskah di `chats.json`, pelajaran percakapannya selesai, dan belum punya `ngobrol-<unitId>`.
  - **Migrasi data lama** (sekali, di `store.ts` saat memuat): kalau `ngobrol.timesCompleted = N` dan belum ada kunci `ngobrol-<unitId>`, tandai N unit pertama di `units(course)` (urutan lama, semua unit) sebagai selesai. Ini sama persis dengan arti penghitung lama.
  - Lawan bicara dipilih dari nomor unit, bukan nomor urut obrolan: ``chatPartner(own, `${CHAT_KEY}-${indexUnit + 1}`)``, sama dengan `chatFor`, supaya lawan bicara satu unit selalu sama walaupun urutan berubah.
  - Tes domain: pengguna lama dengan penghitung 5 mendapat tawaran obrolan unit keenam yang punya naskah; unit tanpa naskah dilompati.
- Tombol "Baca cerita unit ini" di lembar unit hanya tampil di unit yang punya cerita (sudah begitu kalau logikanya membaca `stories.json`).
- `check:content`: aturan "tiap unit punya naskah obrolan" dan "unit 1 sampai 16 punya cerita" diganti dengan ritme di tabel di atas. Unit yang menurut ritme harus punya ngobrol atau cerita tetapi tidak punya membuat pemeriksaan gagal; unit yang tidak seharusnya punya tetapi punya juga gagal.
- Progres obrolan dan cerita yang sudah tercatat untuk unit yang tidak lagi ditawarkan tetap tersimpan dan tidak dihapus.

## 6. Aturan konten

### 6.1 Bentuk surat

Setiap surat memakai bentuk surat Jepang yang sederhana dan sama:

1. **Pembuka**: `{nama}さんへ`.
2. **Salam**: こんにちは, お元気ですか, atau yang sesuai tingkat.
3. **Isi**: 2 sampai 6 paragraf pendek, satu topik per paragraf, berbentuk cerita dan pertanyaan kepada kucingmu.
4. **Penutup**: またね, じゃあ, atau ungkapan sopan di Okayama Tahap 7 dan 8.
5. **Tanda tangan**: `アトムより` (nama pengirim dalam katakana: アトム, ミコ, エース, モチ).

`へ` sebagai pembuka surat dan `より` sebagai penutup dikenalkan di surat pertama sebagai kata baru, lalu dianggap dikenal di surat berikutnya.

`{nama}` diganti nama kucing pengguna (`settings.catName`) apa adanya, termasuk huruf Latin ("Kuroさんへ").

### 6.2 Takaran kata

- Minimal **98% token** surat (tanpa tanda baca, nama orang, dan `{nama}`) sudah diajarkan di unit sampai tahap pemicu.
- Paling banyak **5 kata baru** per surat. Kata baru wajib terdaftar di spesifikasi surat dengan arti Indonesia dan Inggris, jadi masuk `items.json` sebagai butir kata dengan asal surat itu.
- Pola kalimat yang belum diajarkan **ditolak**, bukan dihitung sebagai kata baru.
- Kanji mengikuti aturan pelajaran: hanya bentuk kanji yang sudah berlaku di unit itu (`kanji_form`, `KANJI_START`); sisanya ditulis kana.
- Romaji tidak pernah tampil di surat. Furigana mengikuti pengaturan Furigana (`useFurigana`), termasuk mode Otomatis.

### 6.3 Gaya bahasa

- Kalimat alami seperti surat antarteman, bukan kalimat soal yang dirangkai. Hindari mengulang pola yang sama di setiap kalimat.
- Ragam: sopan (です・ます) antarteman di Hiroshima, sesuai urutan kurikulum. Bentuk biasa boleh muncul setelah diajarkan (Hiroshima Unit 12), dan bahasa hormat di Okayama Tahap 7 dan 8.
- Isinya menyambung: pengirim tinggal di Fukuoka (lalu Hiroshima setelah kucingmu ke Okayama), menyebut kejadian dan tempat yang dikenal dari kota itu, dan bertanya balik kepada kucingmu.
- Tiap surat punya terjemahan Indonesia per kalimat (untuk "Lihat artinya" dan suara pelan tidak ada) dan terjemahan Inggris di `content/i18n/en.json`.

### 6.4 Lembar

- Surat dibagi jadi lembar. Satu lembar berisi paragraf utuh, **paling banyak 110 karakter** (tanpa tanda baca), supaya muat tanpa gulir di 375 x 660.
- Pembagian lembar dihitung generator (paragraf tidak dipotong; paragraf di atas 110 karakter ditolak dan harus dipecah penulis).
- Tanda tangan dan hanko selalu di lembar terakhir.

### 6.5 Soal paham dan balasan

- **2 sampai 3 soal paham** per surat, pilihan ganda berbahasa Indonesia (teks soal dan pilihan diterjemahkan ke Inggris). Bentuk soal: siapa, kapan, di mana, mau apa, kenapa. Jawabannya harus jelas dari isi surat dan tidak bisa ditebak tanpa membaca.
- **Satu balasan** per surat: kerangka `{pengirim}さんへ` lalu satu atau dua kalimat yang menjawab pertanyaan di surat. Ada contoh utama dan `accept` (balasan lain yang wajar), dinilai `gradeClosest` seperti giliran ketik di obrolan (Pas!, Hampir benar!, atau Begini cara bilangnya), tanpa benar dan salah keras, tidak dicatat ke SRS. Balasan boleh dilewati.

### 6.6 Kertas per pengirim

Tiap pengirim punya kertas sendiri, supaya pengguna tahu siapa pengirimnya sebelum membaca dan koleksi di Profil terasa beragam. Semua kertas berbagi bentuk yang sama (pita kepala, garis, jejak paw, hanko), hanya warna dan motif pitanya yang beda:

| Pengirim | Pita kepala | Motif |
| --- | --- | --- |
| Atum | biru ai | mizutama putih |
| Miko | oranye kaki | mizutama putih |
| Ace | amber | totol cokelat seperti bulunya |
| Mochi | putih dengan tepi pink | belang hitam kecil |
| Bersama (`surat-h9`, `surat-o8`) | biru ai | jejak paw putih |

## 7. Generator dan pemeriksaan

### 7.1 Spesifikasi

- Berkas baru `tools/content-generator/letters.py` (Hiroshima) dan `tools/content-generator/kota2/letters2.py` (Okayama), dipanggil `build.py` setelah unit dan obrolan dibangun (karena perlu daftar butir yang sudah diajarkan).
- Fungsi penulis mengikuti gaya `chat()` dan `story()`:

```python
letter('surat-h3', stage=4, sender='atum', place='fukuoka', paper='atum',
  title=('Oleh-oleh dari Fukuoka', 'A gift from Fukuoka'),
  paras=[
    para('{nama}さんへ', kind='to'),
    para('こんにちは。げんきですか。', 'Halo, apa kabar?', 'Hi, how are you?'),
    para('わたしは毎日はたらきます。たいへんです。', 'Aku kerja setiap hari. Capek.', 'I work every day. It is tiring.'),
    ...
    para('アトムより', kind='from'),
  ],
  new=[nw('より', 'dari (penutup surat)', 'from (letter closing)')],
  ask=[ask('Atum pergi ke yatai dengan siapa?', 'Who did Atum go to the yatai with?',
           ['Miko', 'Ace', 'Mochi', 'Sendirian'], 0)],
  reply=reply('アトムさんへ', 'にちようびに ともだちと えいがを みました。',
              accept=['にちようびに えいがを みました。']),
)
```

- Penulis hanya menulis teks utuh. Generator memotong token lewat glosarium yang sama dengan arti ketuk di pelajaran (`glossary.json`), menulis ulang bentuk kanji sesuai unit (`render()`), dan menghitung lembar.

### 7.2 Skema `content/letters.json`

```ts
interface LetterScript {
  id: string               // 'surat-h3', tidak boleh diubah setelah dipakai
  stage: number            // id tahap pemicu
  sender: 'atum' | 'miko' | 'ace' | 'mochi' | 'bersama'
  place: string            // kota pengirim, 'fukuoka'
  paper: string            // tema kertas, Bagian 6.6
  title: string            // Indonesia; Inggris lewat i18n
  sheets: {
    paras: {
      kind: 'to' | 'body' | 'from'
      jp: string           // teks Jepang (sudah dirender kanji sesuai unit), {nama} dibiarkan
      audioText?: string   // kana untuk suara
      meaning?: string     // terjemahan Indonesia
      items: string[]      // butir yang dipakai, untuk check:content
    }[]
  }[]
  newItems: string[]       // butir kata baru dari surat ini
  questions: { prompt: string; choices: string[]; answer: number }[]
  reply?: { frame: string; model: { text: string; reading: string }; accept: { text: string; reading: string }[] }
  chars: number            // panjang tanpa tanda baca, untuk kpm
}
```

### 7.3 Pemeriksaan (`check:content` dan generator)

Generator **menolak**:
- Butir (kata, pola, kanji) yang belum diajarkan sampai unit terakhir tahap pemicu, kecuali yang terdaftar di `new`.
- Lebih dari 5 kata baru, atau token dikenal di bawah 98%.
- Paragraf di atas 110 karakter, atau lembar di atas 110 karakter.
- Soal paham dengan pilihan kembar (pembanding yang sama dengan soal pelajaran) atau jawaban di luar rentang.
- Pengirim, kertas, atau tahap yang tidak dikenal; dua surat untuk tahap yang sama.

`check:content` **memberi peringatan**:
- Teks yang belum ada di kamus Inggris.
- Kalimat tanpa klip suara.
- Tahap di Hiroshima Tahap 3 ke atas atau Okayama yang belum punya surat.

## 8. Alur dan layar

Semua layar mengikuti token, tombol mochi, `Modal`, dan aturan ukuran di `CLAUDE.md`. Tata letaknya sudah dicontohkan di pratinjau.

### 8.1 Popup amplop (di peta Belajar)

- Tirai `--color-backdrop` di atas peta, kartu `Modal` atum.
- **Amplop** (komponen `Envelope`, SVG di kode): siluet luar bergaris `--env-ink` 3,6 (aturan yang sama dengan maskot: hanya siluet luar yang bergaris), lipatan dibedakan dengan tiga nada krem, tutup dengan bayangan lembut, **segel cap lilin** bergerigi berwarna utama dengan paw putih (`pawShape.ts`), dan **perangko** bergambar wajah pengirim (mode wajah `Cat`, `face`, tepi berlubang). Amplop melayang pelan naik turun.
- Di bawahnya: label "Surat baru", judul "Surat dari {pengirim}", keterangan "Dikirim dari {kota}", tombol **Buka surat**, dan tombol ghost **Nanti saja**.
- Mengetuk amplop sama dengan Buka surat.

### 8.2 Animasi buka

Urutan (total sekitar 1,1 detik), mati di `prefers-reduced-motion` (langsung ke lembar surat):

1. Segel lepas: membesar sedikit sambil berputar lalu menghilang (220 ms).
2. Tutup amplop berbalik ke belakang secara 3D (`rotateX`, sisi dalam bergaris tepi karena jadi bagian siluet) (420 ms).
3. Kertas surat naik keluar dari amplop dengan pantulan (`--ease-spring`, 460 ms).
4. Amplop dan teks modal turun sedikit dan memudar (260 ms).
5. Kartu surat membesar dari tengah dengan pantulan (440 ms).

Animasi ini ditambahkan ke daftar pengecualian gerak di aturan 7 `CLAUDE.md`.

### 8.3 Pembaca surat

Satu komponen `LetterReader` dipakai untuk popup dan untuk baca ulang (`/surat/:id`).

- **Kepala kartu**: judul "Surat dari {pengirim}" dan "Lembar N dari M", dan tombol tutup.
- **Kertas**: tetap krem terang di mode terang dan gelap (token kertas tidak ikut tema, Bagian 10). Isinya:
  - Pita kepala berwarna pengirim dengan motif (Bagian 6.6), tepi bawah bergelombang, wajah pengirim (mode wajah `Cat`, utuh dengan telinga, tanpa lingkaran), nama pengirim dan kotanya, dan logo paw putih.
  - Garis tulis tipis setiap 34 px (sama dengan tinggi baris), **diletakkan tepat di bawah huruf**, bukan di dasar kotak baris: huruf duduk di atas garis dengan jarak 1 sampai 3 px, supaya mata mudah mengikuti baris. Di pratinjau ini dicapai dengan `repeating-linear-gradient` (garis 1,5 px di akhir tiap 34 px) yang digeser naik 6 px (`background-position: 0 -6px`) untuk huruf 17 px; kalau ukuran huruf atau tinggi baris diubah, geserannya dihitung ulang dari posisi dasar huruf. Furigana tidak boleh memperbesar tinggi baris (tinggi baris tetap 34 px), supaya garis tidak bergeser. *Diperiksa di tes:* untuk setiap baris, jarak antara dasar kotak huruf dan garis di bawahnya 0 sampai 3 px.
  - Jejak paw samar di pojok kanan bawah.
  - Teks Jepang: `--font-jp`, 17 px, tinggi baris 34 px, paragraf menjorok satu huruf, pembuka tebal, tanda tangan rata kanan dengan **hanko paw** berwarna `--hanko` yang sedikit miring.
- **Arah tulisan**: selalu mendatar. Tidak ada pilihan tulisan tegak.
- **Lembar**: titik penanda di bawah kertas (bisa diketuk), tombol **Lanjut** di lembar selain terakhir dan **Selesai membaca** di lembar terakhir. Lembar bisa digeser ke kiri untuk lanjut dan ke kanan untuk kembali. Lembar baru masuk dari kanan (240 ms).
- **Dengar**: tombol sekunder berikon speaker. Memutar kalimat di lembar itu satu per satu dengan suara pengirim, dan kalimat yang sedang dibaca diberi sorotan lembut. Ketuk lagi untuk berhenti.
- Tidak ada romaji di mana pun di surat.

### 8.4 Arti ketuk

Sama dengan arti ketuk di pelajaran, ditambah tombol simpan:

- Semua token bisa diketuk, termasuk partikel dan ungkapan surat. Kata baru diberi garis titik ungu (`--color-accent`) di bawahnya. Kata dikenal tampil polos.
- Popover di atas kata (di bawah kalau tidak muat), berpanah ke kata: kata dan bacaannya, arti, jenis kata, chip asal ("Kata baru", "Arti baru", atau "Hiroshima · Unit 5"), tombol dengar kata, dan tombol **Simpan** (tidak ada untuk partikel).
- **Simpan**: butir masuk ulangan. Butir yang sudah ada di `srs.items` dijadikan jatuh tempo sekarang tanpa menurunkan level; kata baru dari surat ditambahkan di level 1, jatuh tempo sekarang. Kata yang disimpan diberi garis emas di surat. Simpan bisa dibatalkan selama surat masih terbuka.
- Ketuk di luar popover atau Esc menutupnya.

### 8.5 Soal paham

Setelah **Selesai membaca**: 2 sampai 3 soal di kartu yang sama, memakai komponen pilihan yang ada (`ChoiceButton`), dengan umpan balik benar dan salah seperti latihan. Tombol "Lihat surat lagi" membuka lembar terakhir tanpa mengulang. Tidak dicatat ke SRS.

### 8.6 Balasan

Kerangka `{pengirim}さんへ` tampil, pengguna mengetik romaji yang jadi kana (`toKana`), lalu **Kirim** menampilkan hasil `gradeClosest` dan contoh balasan. Ada tombol **Lewati**.

### 8.7 Selesai

Kartu ringkas: hanko paw dicap (satu gerak 200 ms), "Surat disimpan di Profil", lalu dua angka: **soal paham** ("2 dari 3 benar") dan **kata disimpan**, dan satu kalimat waktu baca dengan bahasa biasa: "Kamu baca surat ini dalam 1 menit 20 detik." Tidak ada timer selama membaca, dan angka karakter per menit tidak ditampilkan. Pada baca ulang, kalimatnya membandingkan dengan waktu terbaik sebelumnya: "15 detik lebih cepat dari sebelumnya!" (dengan bunyi `celebrate`) atau "Waktu terbaikmu 1 menit 5 detik." Tombol **Kembali ke peta** (atau ke Profil kalau dibuka dari sana).

XP: surat pertama kali selesai memberi XP seperti sesi pelajaran (`lessonXp`, tanpa bonus sempurna) dan dihitung ke target harian. Baca ulang tidak memberi XP.

### 8.8 Surat di Profil

- Kartu **Surat** di Profil di bawah kartu Lencana: baris amplop kecil berwarna kertas pengirim. Amplop surat baru masih bersegel dengan titik; surat yang sudah dibaca terbuka dengan wajah pengirim. Hitungan "N surat".
- Tombol "Lihat semua surat" membuka lembar bawah berisi daftar: judul, pengirim, tahap, dan waktu baca terbaik. Surat yang belum terbuka tampil sebagai amplop abu-abu bergembok dengan "Setelah ujian Tahap N".
- Mengetuk surat membuka `/surat/:id` (`LetterReader` di atas latar Profil). Surat yang belum terbuka tidak bisa dibuka, kecuali untuk admin.

### 8.9 Pengguna lain

- **Tamu**: surat tetap terbuka dan tersimpan lokal seperti progres lain.
- **Admin**: bagian Admin di Pengaturan punya daftar surat yang bisa dibuka langsung.
- **Mode demo**: preset baru "Siap surat" (ujian Hiroshima Tahap 3 baru lulus, surat `surat-h3` belum dibuka).

### 8.10 Desktop (≥ 1024 px)

Popup dan pembaca surat tampil sebagai kartu di tengah layar, lebar paling banyak 520 px, tinggi paling banyak 760 px, di atas tirai. Kertas boleh sedikit lebih besar (huruf 18 px). Kartu Surat di Profil ikut kolom tengah.

## 9. Data dan layanan

| Data | Tempat | Catatan |
| --- | --- | --- |
| Surat selesai | `progress.lessons['surat-h3']` (`LessonProgress`) | `completedAt`, `timesCompleted`, `bestAccuracy` dari soal paham. Pola yang sama dengan obrolan dan cerita, tanpa migrasi |
| Waktu baca | `LessonProgress` ditambah `readMsBest?`, `readMsLast?`, dan `cpmBest?` | Kolom jsonb, tanpa migrasi. `cpmBest` hanya untuk analisis dan Baca lancar nanti |
| Surat sudah dibuka (meski belum selesai) | `LessonProgress.openedAt?` | Supaya segel di Profil terbuka dan popup tidak muncul lagi |
| Kata disimpan | `srs.items` | Lewat `applyAnswers` atau fungsi baru `markDue` di `src/domain/srs.ts` |

Layanan dan domain:
- `src/domain/letters.ts`: `unlockedLetters(course, progress)`, `newLetters`, `letterToOffer`, `sheetChars`, `cpm(chars, ms)`.
- `contentService.letters()` membaca `content/letters.json` (dan terjemahan lewat `contentTranslator`).
- `progressService.openLetter(id)`, `progressService.completeLetter(result)` (XP, target harian, waktu baca, soal paham), `progressService.saveWord(itemId)`.
- Hook `useLetters`, `useLetterOffer`.
- Rute `/surat/:id` di router, dijaga seperti rute pelajaran.

**Waktu baca**: dari lembar pertama tampil sampai Selesai membaca, dikurangi waktu saat popover arti terbuka, suara diputar, atau halaman tersembunyi (`visibilitychange`). Waktu di atas 30 menit dianggap tidak sah dan tidak dicatat sebagai rekor. **Karakter per menit** = karakter surat tanpa tanda baca dan spasi dibagi waktu baca dalam menit, dibulatkan.

## 10. Desain visual dan token

Token baru di `src/styles/tokens.css` (nilai dari pratinjau):

| Token | Terang | Gelap | Pakai |
| --- | --- | --- | --- |
| `--letter-paper` | #fffaf1 | #f3ecdf | Kertas, sengaja tetap terang |
| `--letter-edge` | #e8dcc6 | #33505f | Tepi kertas |
| `--letter-line` | #dde4f6 | #d4dbec | Garis tulis |
| `--letter-ink` | `--sumi` | `--sumi` | Teks di kertas |
| `--letter-muted` | `--sumi-3` | `--sumi-3` | Furigana |
| `--letter-new` | `--fuji-800` | `--fuji-800` | Kata baru di kertas |
| `--letter-hover` | `--ai-100` | `--ai-100` | Kata disorot |
| `--letter-band-atum/miko/ace/mochi` | ai, kaki, amber, putih | lebih terang sedikit | Pita kepala |
| `--hanko` | #d9502e | #d9502e | Cap paw |
| `--env`, `--env-light`, `--env-mid`, `--env-in` | #f7e9d0, #fdf6e9, #f1e1c4, #e2cda8 | sedikit lebih gelap | Amplop |
| `--env-ink` | #3b3a40 | #0b151b | Garis siluet amplop |

Teks putih di pita kepala harus memenuhi kontras AA terhadap warna pitanya; untuk Mochi (pita putih) teks memakai `--letter-ink`.

**Aksesibilitas:**
- Teks Jepang `lang="ja"`. Token kata berupa `button` atau `role="button"` dengan `tabindex`, Enter dan Spasi membuka popover.
- Area ketuk 44 x 44 px untuk semua tombol. Token kata boleh lebih kecil karena berupa teks; popover bisa dibuka dari keyboard.
- Kata baru dibedakan warna dan garis, bukan warna saja.
- Tidak ada teks di bawah 13 px, kecuali furigana yang mengikuti aturan furigana yang sudah ada.

## 11. Teks antarmuka

Ditulis di `src/strings/id.ts` dan `en.ts` (kunci `letters`). Contoh:

| Kunci | Indonesia | Inggris |
| --- | --- | --- |
| `newLetter` | Surat baru | New letter |
| `from` | Surat dari {name} | A letter from {name} |
| `sentFrom` | Dikirim dari {place} | Sent from {place} |
| `open` | Buka surat | Open letter |
| `later` | Nanti saja | Later |
| `sheet` | Lembar {n} dari {total} | Page {n} of {total} |
| `next` | Lanjut | Next |
| `doneReading` | Selesai membaca | Done reading |
| `listen` | Dengarkan lembar ini | Listen to this page |
| `save` / `saved` | Simpan / Disimpan | Save / Saved |
| `newWord` / `newSense` | Kata baru / Arti baru | New word / New meaning |
| `rereadLetter` | Lihat surat lagi | See the letter again |
| `reply` | Balas surat | Write back |
| `send` / `skip` | Kirim / Lewati | Send / Skip |
| `stored` | Surat disimpan di Profil | Saved to your Profile |
| `readIn` | Kamu baca surat ini dalam {time}. | You read this letter in {time}. |
| `faster` | {time} lebih cepat dari sebelumnya! | {time} faster than last time! |
| `bestTime` | Waktu terbaikmu {time}. | Your best time is {time}. |
| `quizScore` / `wordsSaved` | {n} dari {total} benar / Kata disimpan | {n} of {total} correct / Words saved |
| `record` | Rekor baru! | New record! |
| `profileTitle` | Surat | Letters |
| `count` | {n} surat | {n} letters |
| `seeAll` | Lihat semua surat | See all letters |
| `locked` | Setelah ujian Tahap {n} | After the Stage {n} exam |

## 12. Suara

- `scripts/voice/texts.mjs` mengumpulkan kalimat surat dengan `speaker` pengirim (Atum Masaru, Miko Shiori, Ace Naoki, Mochi Mayu; surat bersama memakai suara tiap kalimat yang ditandai penulis). Tanpa versi pelan.
- `{nama}` tidak direkam: kalimat pembuka tidak punya suara, dan pemutar melompatinya.
- Paket suara surat: paket unit dari unit terakhir tahap pemicu.
- Jalankan `npm run voice` setelah konten surat berubah.

## 13. Urutan kerja

Setiap langkah ditutup dengan `typecheck`, `lint`, `format:check`, `check:content`, `build`, dan tes yang relevan, lalu commit dan tunggu persetujuan.

1. **Generator dan data untuk satu surat.** `letters.py`, `letter()`/`para()`/`nw()`/`ask()`/`reply()`, pemotongan token, pembagian lembar, `content/letters.json`, pemeriksaan Bagian 7.3, terjemahan Inggris. Isi hanya `surat-h3` (Lampiran A). *Selesai kalau:* `check:content` lulus, dan mengubah satu kata di surat menjadi kata yang belum diajarkan membuat generator gagal.
2. **Domain dan layanan.** `letters.ts`, `contentService.letters`, `progressService.openLetter/completeLetter/saveWord`, hook. Tes domain di `tests/e2e/domain.spec.ts` (terbuka setelah ujian, satu tawaran, kpm).
3. **Pembaca surat.** `LetterReader`, kertas, lembar, garis yang menempel pada teks, arti ketuk dengan Simpan, rute `/surat/:id`. *Selesai kalau:* tiap lembar `surat-h3` muat tanpa gulir di semua ukuran `screens.spec.ts`, dan teks menempel pada garis.
4. **Amplop dan popup.** `Envelope`, animasi buka, popup di Belajar dengan aturan Bagian 5.1, `letterOfferState`, titik di tab Profil. Tambahkan pengecualian gerak ke `CLAUDE.md`.
5. **Soal paham, balasan, dan selesai.** Termasuk XP dan waktu baca.
6. **Profil.** Kartu Surat, lembar daftar, baca ulang dengan waktu terbaik, daftar di Admin, preset demo "Siap surat".
7. **Ritme ngobrol dan cerita** (Bagian 5.3): tanda `offered=False`, pemeriksaan ritme di `check:content`, dan pastikan `chat.ts` dan lembar unit membaca daftar naskah. *Selesai kalau:* tidak ada tawaran ngobrol di unit kedua tahap Hiroshima Tahap 3 ke atas.
8. **Konten surat.** 14 surat lain, satu kota per langkah (Hiroshima dulu, lalu Okayama). Naskah tiap surat ditunjukkan ke pemilik proyek sebelum dibangun.
9. **Cerita Okayama.** 8 cerita baru di `kota2/stories2.py`, naskahnya ditunjukkan ke pemilik proyek sebelum dibangun.
10. **Suara.** `texts.mjs`, `npm run voice`, tombol Dengar dengan sorotan.
11. **Tes dan dokumen.** `tests/e2e/letters.spec.ts` (popup muncul sekali, buka, ketuk kata, simpan, soal paham, balasan dilewati, tersimpan di Profil, baca ulang dengan waktu terbaik), ukuran layar di `screens.spec.ts`, desktop di `desktop.spec.ts`. Perbarui `CLAUDE.md` (struktur folder, keputusan, rute) dan terbitkan ulang artifact pratinjau atum.

## 14. Keputusan yang sudah dikunci (12 November 2026)

1. **Nama kucing berhuruf Latin** ditulis apa adanya di surat ("Kuroさんへ").
2. **Balasan** boleh dilewati.
3. **Ngobrol dan cerita** tidak dibekukan, tetapi volumenya disesuaikan dengan ritme per tahap (Bagian 5.3); Okayama mendapat 8 cerita baru.
4. **Indikator membaca** untuk pengguna: soal paham di akhir surat dan waktu baca dalam kalimat biasa. Angka karakter per menit hanya disimpan. Baca lancar untuk Fukuoka dibuat PRD terpisah nanti dan memakai pencatatan waktu yang sama.

## Lampiran A: Surat pertama (`surat-h3`)

Setelah ujian Hiroshima Tahap 3 (Memberi). 156 karakter termasuk tanda baca. Semua butir sudah diajarkan sampai Hiroshima Unit 6 (`u6`), kecuali `へ` sebagai pembuka (arti baru) dan `より` (kata baru). Nama kota ditulis kana karena kanjinya belum diajarkan.

| Lembar | Teks | Arti |
| --- | --- | --- |
| 1 | クロさんへ | Untuk Kuro |
| 1 | こんにちは。げんきですか。 | Halo, apa kabar? |
| 1 | わたしは毎日はたらきます。たいへんです。 | Aku kerja setiap hari. Capek. |
| 1 | きのうは日曜日でした。ミコさんといっしょにやたいへ行きました。やたいでラーメンを食べました。とてもおいしいですよ。 | Kemarin hari Minggu. Aku pergi ke yatai bareng Miko. Di yatai kami makan ramen. Enak banget, lho. |
| 2 | クロさんは日曜日に何をしましたか。ひろしまはどうですか。にぎやかですか。 | Kuro, hari Minggu kamu ngapain? Hiroshima gimana? Ramai? |
| 2 | ふくおかのおみやげをおくります。またね。 | Aku kirim oleh-oleh dari Fukuoka. Sampai nanti. |
| 2 | アトムより | Dari Atum |

Soal paham:
1. Kemarin Atum pergi ke yatai dengan siapa? (Miko · Ace · Mochi · Sendirian)
2. Apa yang Atum makan di yatai? (Ramen · Sushi · Okonomiyaki · Onigiri)
3. Apa yang akan Atum kirim? (Oleh-oleh dari Fukuoka · Foto yatai · Ramen · Buku)

Balasan: `アトムさんへ` lalu menjawab "hari Minggu kamu ngapain?", contoh `日曜日にえいがを見ました。`, `accept` antara lain `日曜日にともだちに会いました。` dan `日曜日はうちで休みました。`

## Lampiran B: Sumber riset

- Gorsuch, G. (2015). Repeated reading for Japanese language learners. *The Reading Matrix*. https://eric.ed.gov/?id=EJ1075950
- Tabata-Sandom, M. (2017). L2 Japanese learners' responses to translation, speed reading, and "pleasure reading". *Reading in a Foreign Language*. https://eric.ed.gov/?id=EJ1137970
- Chang, A. C.-S., dan Millett, S. (2015). Improving reading rates and comprehension through audio-assisted extensive reading for beginner learners. *System*.
- Meta-analisis extensive reading (2025), *Educational Psychology Review*. https://link.springer.com/article/10.1007/s10648-025-10068-6
- Hu, M., dan Nation, P. (2000). Unknown vocabulary density and reading comprehension. *Reading in a Foreign Language* 13(1).
- Norma kecepatan baca anak Jepang, Universitas Hiroshima (2025). https://home.hiroshima-u.ac.jp/ujima/src/file/yomisokudo202503.pdf
- L2 reading rate and word length: the necessity of character-based measurement. *Reading in a Foreign Language*. https://nflrc.hawaii.edu/rfl/item-detail/425
- Nakata, T. (2016). Effects of retrieval formats on second language vocabulary learning. *IRAL* 54(3). https://www.degruyterbrill.com/document/doi/10.1515/iral-2015-0022/html
