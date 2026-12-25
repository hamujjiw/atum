# Bahan Rilis Android atum (Google Play Store)

Dokumen ini menyiapkan teks dan data formulir untuk mendaftarkan **atum** (`pet.atum.app`) di Google Play Console. Isinya mengacu pada halaman Privasi (`src/strings/id.ts` dan `src/strings/en.ts`).

**Periksa ulang sebelum dikirim.** Teks toko ditulis 20 Desember 2026, sebelum paket berbayar, JFT, dan notifikasi. Sebelum mengisi formulir: (1) samakan `versionName` di `android/app/build.gradle` (masih 1.2.0) dengan versi di `package.json`; (2) tulis dengan jujur bagian yang gratis dan yang berbayar sesuai keadaan hari itu; (3) cocokkan lagi jawaban Data Safety dengan halaman Privasi.

## 1. Identitas Aplikasi & Konfigurasi Build

* **Nama aplikasi:** atum
* **Application ID / Package name:** `pet.atum.app`
* **Versi awal:** ikut `package.json` saat rilis (`versionCode: 1`)
* **Bahasa antarmuka:** Bahasa Indonesia (utama) dan Bahasa Inggris
* **Kategori Play Store:** Education (Pendidikan)
* **Email dukungan:** `halo@atum.pet`
* **Situs web:** `https://atum.pet`
* **Halaman privasi:** `https://atum.pet/tentang/privasi`
* **Penandatanganan rilis:**
  * Salin `android/keystore.properties.example` menjadi `android/keystore.properties` secara lokal (berkas ini diabaikan git bersama seluruh berkas `.jks`, `.keystore`, `.p12`, `.pk8`, `.pem`, dan `google-services.json`).
  * Tanpa `android/keystore.properties`, perintah `cd android && ./gradlew bundleRelease` tetap berjalan dan menghasilkan AAB tanpa tanda tangan (`app-release-unsigned.aab`).
  * Saat `android/keystore.properties` dan berkas keystore tersedia, Gradle otomatis menandatangani rilis (`app-release.aab`).

## 2. Deskripsi Play Store

### Bahasa Indonesia (Utama)

#### Deskripsi singkat (maks. 80 karakter; 72 karakter)

Belajar bahasa Jepang dari nol sampai JLPT N3, sedikit tiap hari bareng atum.

#### Deskripsi panjang

Belajar bahasa Jepang pelan pelan, jelas, dan enak dijalani setiap hari. atum menemani kamu mulai dari hiragana dan katakana sampai persiapan JLPT N3, cukup beberapa menit sehari tanpa terasa berat.

Yang bisa kamu pelajari di atum:
* Huruf dari nol: hiragana dan katakana lengkap dengan latihan menulis sesuai urutan goresan, kartu pengingat, serta latihan huruf mirip.
* Jalur belajar bertahap per kota: kenalan dulu dengan kata dan pola baru, baru diuji lewat soal baca, dengar, susun kalimat, dan ketik jawaban.
* Kanji yang nyata dipakai: setiap kanji dikenalkan lewat kata sehari hari, dilengkapi latihan menulis dari ingatan dan furigana yang otomatis hilang pada kanji yang sudah kamu kuasai.
* Kotoba N3 tematik: ratusan kosakata tambahan N3 lengkap dengan contoh kalimat, pasangan kata kerja transitif dan intransitif, serta latihan ulangan berkala.
* Ulangan pintar (SRS): jadwal mengulang otomatis menyesuaikan ingatanmu, lengkap dengan latihan kata lemah, latihan dengar, pasangkan cepat, dan Tantangan Kilat 60 detik.
* Latihan soal & simulasi ujian: berlatih format soal JLPT N5 sampai N3 untuk kosakata, tata bahasa, membaca, dan mendengar.
* Obrolan, cerita bergambar, dan surat: pakai langsung kalimat yang sudah kamu pelajari bersama empat maskot kucing atum (Atum, Miko, Ace, dan Mochi).
* Buku Paw PDF: unduh ringkasan kosakata, pola kalimat, dan dialog tiap Paw untuk dibaca ulang atau dicetak.

Nyaman dipakai setiap hari:
* Suara bahasa Jepang jernih dengan pilihan kecepatan biasa dan pelan.
* Tanpa iklan dan bisa dicoba langsung tanpa wajib membuat akun.
* Masuk dengan email atau akun Google untuk menyinkronkan progres antar perangkat, dan progres offline otomatis tersimpan saat tersambung kembali.
* Tersedia dalam Bahasa Indonesia dan Bahasa Inggris, lengkap dengan mode terang dan gelap.

Butuh bantuan atau punya saran? Kirim pesan langsung dari menu Pengaturan di aplikasi atau ke halo@atum.pet.

### Bahasa Inggris (English)

#### Short description (max 80 chars; 76 chars)

Learn Japanese from zero to JLPT N3, a little bit every day with friendly cats.

#### Full description

Build a steady Japanese habit at a calm, comfortable pace. atum guides you from your very first hiragana and katakana all the way through JLPT N3 in short daily sessions that are easy to stick with.

What you can practice in atum:
* Scripts from scratch: hiragana and katakana with stroke order tracing, memory drills, and lookalike character practice.
* Guided city progression: learn new words and grammar patterns first, then practice reading, listening, sentence building, and typing.
* Practical kanji: learn kanji through real everyday words, practice writing from memory, and let furigana automatically fade away on kanji you already know.
* Thematic N3 vocabulary: hundreds of additional JLPT N3 words with example sentences, transitive and intransitive verb pairs, and spaced repetition.
* Smart review (SRS): automatic review timing tailored to your memory, plus weak words, listening drills, quick matching, and a 60 second Flash Challenge.
* Exam practice & mock tests: practice JLPT N5 to N3 questions covering vocabulary, grammar, reading, and listening.
* Conversations, illustrated stories, and letters: put what you learned into action alongside atum's four cat companions (Atum, Miko, Ace, and Mochi).
* Printable Paw Booklets: download PDF study sheets with vocabulary, grammar notes, and dialogues for each Paw.

Made for daily learning:
* Clear Japanese audio with both normal and slow playback speeds.
* No ads, and you can start learning right away without creating an account.
* Sign in with email or Google to sync progress across devices, with offline progress saved and synced once you reconnect.
* Available in Indonesian and English, with light and dark themes.

Questions or feedback? Reach out anytime through Settings in the app or email halo@atum.pet.

## 3. Jawaban Formulir Data Safety (Play Console)

Berdasarkan praktik nyata di aplikasi atum dan halaman Privasi (`https://atum.pet/tentang/privasi`):

### Pertanyaan Umum

* **Does your app collect or share any of the required user data types?** Ya (Collects: Ya; Shares: Tidak untuk iklan/broker).
* **Is all of the user data collected by your app encrypted in transit?** Ya (seluruh komunikasi ke Supabase, Cloudflare, dan pengiriman email memakai HTTPS/TLS).
* **Do you provide a way for users to request that their data is deleted?** Ya, langsung di dalam aplikasi lewat **Pengaturan → Hapus akun** (menghapus akun dan seluruh progres server secara permanen), serta melalui `halo@atum.pet`.
* **Does your app allow users to use it without an account?** Ya (mode tamu menyimpan progres lokal di perangkat tanpa mengirim data akun ke server).

### Rincian Jenis Data yang Dikumpulkan

| Kategori Play Console | Jenis data | Dikumpulkan? | Dibagikan ke pihak ketiga? | Wajib atau opsional? | Tujuan pemakaian |
| --- | --- | :---: | :---: | :---: | --- |
| **Personal info** | Name (nama profil / nama tampilan) | Ya | Tidak | Opsional (hanya saat membuat akun) | App functionality, Account management |
| **Personal info** | Email address | Ya | Tidak (hanya diproses penyedia kirim email transaksional untuk konfirmasi daftar dan atur ulang sandi) | Opsional (hanya saat membuat akun) | App functionality, Account management |
| **Personal info** | User IDs (ID akun Supabase) | Ya | Tidak | Opsional (hanya saat masuk akun) | App functionality, Account management, Analytics internal |
| **App activity** | App interactions (progres belajar, jadwal ulangan SRS, XP, lencana, jawaban polling singkat, catatan unduhan Buku Paw per akun, waktu masuk akun) | Ya | Tidak | Opsional untuk sinkronisasi akun (lokal saja bila tanpa akun) | App functionality, Personalization, Analytics internal |
| **App activity** | Nama tampilan, nama dan penampilan kucing, tingkat belajar, XP minggu ini, dan tanda paket di Balap Kucing (hanya kalau pengguna memilih nama tampilan) | Ya | Tampil ke paling banyak 30 pengguna lain di grup yang sama | Opsional | App functionality |
| **Financial info** | Purchase history (paket, harga, waktu, dan status pembelian yang dilakukan di web dengan akun yang sama) | Ya, mulai penjualan dibuka | Diproses penyedia pembayaran | Opsional | App functionality, Account management |
| **App activity** | Other user generated content (saran, kritik, dan laporan soal yang dikirim pengguna secara sukarela) | Ya | Tidak | Opsional | App functionality, Developer communications |
| **App info and performance** | Crash logs / Diagnostics (jenis error, pesan singkat, halaman, dan versi aplikasi tanpa identitas saat masuk akun) | Ya | Tidak | Otomatis saat masuk akun | Analytics, App functionality (perbaikan bug) |

### Data yang TIDAK Dikumpulkan atum

* Lokasi (kasar maupun presisi): **Tidak**
* Nomor kartu, rekening, atau dompet digital: **Tidak** (pembayaran di web diproses penyedia pembayaran; app rilis pertama tidak punya tombol beli)
* Foto, video, audio pengguna, atau rekaman mikrofon: **Tidak** (suara bahasa Jepang adalah rekaman pra-buat; aplikasi tidak memakai izin mikrofon)
* Kontak, SMS, log panggilan, kalender: **Tidak**
* Advertising ID / pelacakan iklan lintas aplikasi: **Tidak** (tanpa iklan, tanpa SDK iklan)

## 4. Rating Konten (IARC Questionnaire)

* **Kategori kuesioner:** Reference, News, or Educational (atau Utility, Productivity, Communication, or Other jika Education memilih kategori umum).
* **Kekerasan / darah / senjata:** Tidak ada.
* **Konten seksual / ketelanjangan:** Tidak ada.
* **Bahasa kasar / umpatan:** Tidak ada.
* **Narkoba / alkohol / tembakau:** Tidak ada (hanya sebutan kosakata umum bahasa Jepang dalam konteks pendidikan, tanpa dorongan penggunaan).
* **Perjudian simulasi / taruhan uang nyata:** Tidak ada.
* **Interaksi antar pengguna:** tidak ada chat atau forum. Balap Kucing menampilkan nama tampilan yang ditulis pengguna ke anggota grupnya, jadi jawab **Ya** kalau formulir bertanya apakah pengguna bisa melihat konten buatan pengguna lain. Obrolan di aplikasi adalah naskah latihan dengan maskot.
* **Berbagi lokasi pengguna / pembelian digital di aplikasi:** Tidak ada pada rilis awal ini.
* **Perkiraan hasil rating:** **Everyone / Semua Umur (PEGI 3 / USK 0 / IARC 3+)**.
* **Target audience (Families policy):** Disarankan memilih **13 tahun ke atas (13+)** untuk menghindari syarat tambahan program Families sambil tetap dapat dipakai pelajar umum dan dewasa.

## 5. Daftar Screenshot Play Store yang Perlu Diambil

*(Jangan commit berkas screenshot ke repositori; simpan terpisah saat unggah ke Play Console. Gunakan resolusi potret 1080 x 1920 atau 1080 x 2400, format PNG/JPEG, masing masing untuk listing ID dan EN.)*

1. **Peta Belajar (Beranda Paw):** menampilkan kota Fukuoka atau Osaka, kartu Paw dengan lima jari, dan maskot Atum.
2. **Sesi Pelajaran Interaktif:** soal kartu kenalan atau soal pilihan dengan furigana dan tombol suara.
3. **Latihan Menulis Huruf / Kanji:** layar goresan kanvas (`TraceExercise`) dengan panduan urutan goresan.
4. **Tab Kata & Kotoba N3:** tampilan daftar tema Kotoba N3 atau kartu kata dengan contoh kalimat dan pasangan transitif/intransitif.
5. **Tab Ulangan & Tantangan Kilat:** ringkasan ulangan jatuh tempo SRS bersama maskot Ace dan pilihan latihan.
6. **Obrolan atau Cerita Bergambar:** panggung obrolan dengan latar kota dan dua kucing maskot.
7. **Kucing & Lemari Kostum:** tampilan kustomisasi maskot kucing beserta koleksi kostum di panggung.
8. **Mode Gelap (opsional):** satu tangkapan layar peta Belajar atau sesi pelajaran dalam tema gelap untuk menunjukkan kenyamanan belajar malam hari.

### Aset Grafis Play Store Tambahan (Siapkan saat Daftar Console)

* **App icon hi res:** 512 x 512 px PNG (32 bit, tanpa sudut transparan berlebih; gunakan ikon paw atum biru `#4A6CD4` ke `#3A5BC7`).
* **Feature graphic:** 1024 x 500 px PNG/JPEG (latar krem `#FAF7F0`, logo paw + tulisan `atum`, empat maskot kucing, dan satu baris tagline singkat).
