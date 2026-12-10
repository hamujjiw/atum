# Catatan Sistem Fase 2: Manabi

| Keterangan | Isi |
|---|---|
| Produk | Manabi (nama kerja), aplikasi web belajar bahasa Jepang dari nol |
| Dokumen | Catatan Sistem Lengkap, Fase 2: Aplikasi Fungsional |
| Versi | 1.0 |
| Tanggal | 25 September 2026 |
| Pemilik | Hamzah Abdussalam |
| Pelaksana | Claude Code |
| Status | Referensi. Dieksekusi setelah Fase 1 (mockup) selesai dan disetujui |
| Dokumen terkait | Master_Konsep_Kurikulum_V1_Manabi.md, PRD_Fase1_Mockup_Manabi.md |

## 1. Ringkasan

Dokumen ini menjelaskan sistem lengkap yang akan dibangun di Fase 2, yaitu mengubah mockup menjadi aplikasi yang benar benar berfungsi: login sungguhan, progres tersimpan di server, sistem ulangan berjarak, audio hasil Google Cloud Text to Speech, dan PWA yang bisa dipasang di HP.

Di Fase 1, dokumen ini hanya menjadi konteks agar struktur kode sejak awal siap disambungkan. Tidak ada bagian dari dokumen ini yang dikerjakan sebelum Fase 1 disetujui.

## 2. Keputusan yang Sudah Final

| Aspek | Keputusan |
|---|---|
| Jenis aplikasi | Aplikasi web satu halaman (SPA) yang dijadikan PWA |
| Stack frontend | Dipilih Claude Code di Fase 1, dengan batasan di PRD Bagian 4 |
| Autentikasi | Firebase Authentication: anonim, Google, dan email dengan kata sandi |
| Database | Cloud Firestore, paket gratis (Spark) |
| Konten kurikulum | File JSON statis di dalam proyek, bukan di Firestore |
| Audio | File MP3 hasil Google Cloud Text to Speech, dibuat sekali lalu disajikan sebagai file statis |
| Proyek audio | Proyek Google Cloud terpisah dari proyek Firebase |
| Firebase Storage | Tidak dipakai |
| Aturan login | Pengguna boleh mencoba satu pelajaran sebagai tamu, lalu wajib login untuk melanjutkan |
| Hosting | Dipilih Claude Code (Firebase Hosting atau Vercel) |

## 3. Arsitektur

Gambaran besar:

```text
[ HP / Browser ]
  Aplikasi PWA
   ├─ Tampilan (komponen dari Fase 1)
   ├─ Lapisan layanan: authService, progressService, audioService, contentService
   ├─ Service worker (cache aplikasi, konten, audio)
   └─ Cache offline Firestore
        │
        ├──> Hosting statis: kode aplikasi, content/*.json, audio/*.mp3
        └──> Firebase: Authentication + Firestore (data pengguna saja)

[ Laptop Hamzah, dijalankan sesekali ]
  Skrip pembuat audio ──> Google Cloud Text to Speech (proyek terpisah)
                      └─> menulis file ke folder audio proyek
```

Prinsip utamanya: semua yang sama untuk setiap pengguna (kode, konten, audio) disajikan sebagai file statis, sedangkan Firestore hanya menyimpan data milik masing masing pengguna. Dengan cara ini kuota gratis Firestore hampir tidak terpakai untuk konten.

## 4. Autentikasi

### 4.1 Alur

1. Saat aplikasi pertama kali dibuka, pengguna otomatis masuk sebagai pengguna anonim Firebase. Semua progres langsung tersimpan di Firestore atas UID anonim tersebut.
2. Setelah pelajaran pertama selesai, S09 Ajakan Login tampil.
3. Saat pengguna memilih Google atau email, akun anonim dihubungkan (link) ke kredensial tersebut. UID tidak berubah, sehingga semua progres ikut terbawa tanpa proses pindah data.
4. Tamu yang memilih "Nanti saja" tetap bisa membuka Beranda, tetapi pelajaran kedua dan seterusnya mensyaratkan akun yang sudah terhubung.
5. Pengguna lama yang membuka aplikasi di perangkat baru memilih "Saya sudah punya akun" dan login biasa.

### 4.2 Kasus khusus: akun sudah ada

Jika pengguna mencoba menghubungkan akun anonim ke Google atau email yang ternyata sudah terdaftar (galat `auth/credential-already-in-use` atau `auth/email-already-in-use`):

1. Tampilkan pesan "Akun ini sudah terdaftar. Masuk ke akun tersebut?"
2. Jika setuju, baca dulu progres tamu, lalu login ke akun yang sudah ada.
3. Gabungkan progres tamu ke akun tersebut dengan aturan: pelajaran selesai digabung, item ulangan memakai level yang lebih tinggi dari keduanya, XP tamu ditambahkan ke total XP, streak tidak diubah.
4. Hapus data milik UID anonim setelah penggabungan berhasil.

### 4.3 Catatan teknis

- Login Google di HP: gunakan metode popup, dan sediakan metode redirect sebagai cadangan jika popup diblokir. Alur ini wajib diuji di Safari iPhone dan saat aplikasi dipasang sebagai PWA, karena perilakunya sering berbeda.
- Email: pendaftaran dengan kata sandi, kirim email verifikasi, dan sediakan reset kata sandi. Verifikasi tidak memblokir penggunaan, cukup pengingat di Profil.
- Keluar akun: kembalikan pengguna ke S01. Jangan otomatis membuat pengguna anonim baru sampai ia menekan "Mulai belajar".
- Fitur hapus akun: menghapus seluruh data Firestore milik pengguna lalu menghapus akun Authentication.

## 5. Model Data Firestore

Data dirancang agar sekali membuka aplikasi hanya butuh sekitar tiga kali baca, dan sekali menyelesaikan pelajaran hanya butuh satu batch tulis.

### 5.1 Dokumen `users/{uid}`

```json
{
  "displayName": "Hamzah",
  "provider": "google",
  "createdAt": "timestamp",
  "contentVersion": 1,
  "onboarding": { "reason": "work", "dailyGoal": 2, "startUnit": "h1", "completedAt": "timestamp" },
  "settings": { "autoAudio": true, "sfx": true, "haptics": true, "furigana": true },
  "stats": {
    "xpTotal": 1240,
    "lessonsCompleted": 23,
    "streakCurrent": 6,
    "streakLongest": 9,
    "lastGoalDate": "2026-09-25",
    "timezone": "Asia/Jakarta"
  },
  "history": {
    "2026-09-25": { "xp": 35, "lessons": 2, "reviews": 15 }
  },
  "badges": { "kana-master": "timestamp" }
}
```

`history` hanya menyimpan 30 hari terakhir. Entri yang lebih lama dihapus saat penulisan berikutnya. Grafik tujuh hari di Profil dibaca dari sini tanpa pembacaan tambahan.

### 5.2 Dokumen `users/{uid}/state/progress`

```json
{
  "lessons": {
    "h1-l1": { "completedAt": "timestamp", "bestAccuracy": 0.9, "timesCompleted": 1 }
  },
  "units": {
    "h1": { "status": "completed", "testScore": 0.92 },
    "h2": { "status": "inProgress" }
  },
  "placement": { "result": "h8", "takenAt": "timestamp" },
  "guestLessonUsed": true,
  "lastAccuracy": 0.85
}
```

### 5.3 Dokumen `users/{uid}/state/srs`

```json
{
  "items": {
    "kana:hira:a": { "lvl": 4, "due": 1759000000000, "ok": 6, "ng": 1, "last": 1758400000000 },
    "vocab:hon": { "lvl": 1, "due": 1758414400000, "ok": 0, "ng": 0, "last": 1758400000000 }
  }
}
```

Perkiraan ukuran: seluruh kurikulum V1 berisi sekitar 1.500 item, masing masing sekitar 70 byte, jadi totalnya sekitar 100 KB. Masih jauh di bawah batas 1 MB per dokumen Firestore. Jika kelak kurikulum bertambah besar, dokumen ini dipecah per tahap (`srs-stage0`, `srs-stage1`, dan seterusnya).

### 5.4 Pola baca dan tulis

| Aktivitas | Baca | Tulis |
|---|---|---|
| Membuka aplikasi | 3 dokumen (users, progress, srs) | 0 |
| Menyelesaikan pelajaran | 0 (sudah di memori) | 1 batch berisi 3 dokumen |
| Menyelesaikan ulangan | 0 | 1 batch berisi 2 dokumen (users, srs) |
| Mengubah pengaturan | 0 | 1 dokumen |

Aktifkan cache offline Firestore agar aplikasi tetap berjalan saat sinyal hilang. Tulisan akan dikirim otomatis saat koneksi kembali.

Sebagai gambaran, paket gratis Firestore memberikan kuota harian puluhan ribu baca dan belasan ribu tulis (angka pastinya dicek di halaman harga Firebase). Dengan pola di atas, satu pengguna aktif hanya memakai belasan operasi per hari, sehingga ratusan pengguna pun masih sangat aman.

### 5.5 Aturan keamanan (Security Rules)

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Artinya: setiap pengguna, termasuk pengguna anonim, hanya bisa membaca dan menulis datanya sendiri. Tidak ada koleksi lain yang terbuka. Aturan ini perlu diuji dengan Firebase Emulator sebelum dipublikasikan.

Konfigurasi Firebase di sisi aplikasi (apiKey dan sejenisnya) memang bersifat publik dan aman berada di kode, karena perlindungan data ada di Security Rules. Tetap simpan di variabel lingkungan agar rapi.

## 6. Konten

### 6.1 Struktur folder

```text
content/
  items.json           kamus semua item yang bisa diulang
  stages.json          daftar tahap dan urutan unit
  units/
    h1.json ... h10.json
    u01.json ... u20.json
  confusables.json     pasangan kana yang mirip, untuk pengecoh
public/audio/
  a_3f9c1e2b7d.mp3 ...
  manifest.json        pemetaan audioText ke nama file
```

Skema item, unit, pelajaran, dan soal mengikuti PRD Fase 1 Bagian 10.

### 6.2 Aturan konten

- `id` item tidak boleh diubah setelah rilis. Jika sebuah item harus diganti, buat `id` baru dan tandai yang lama dengan `"deprecated": true`.
- Setiap perubahan struktur konten menaikkan `contentVersion` di `stages.json`. Aplikasi membandingkan nilai ini dengan milik pengguna untuk menjalankan penyesuaian data jika perlu.
- File unit dimuat saat dibutuhkan, bukan semuanya di awal. `stages.json` dan `items.json` dimuat saat aplikasi dibuka.
- Semua konten diperiksa oleh orang yang paham bahasa Jepang sebelum dibuka ke pengguna lain. Status pemeriksaan dicatat per unit dengan properti `"reviewed": true`.

## 7. Mesin Pelajaran

### 7.1 Menjalankan pelajaran

1. Muat soal dari file unit sesuai urutan di JSON, lalu sisipkan 3 soal butir lama (jatuh tempo dulu, lalu yang sering salah) di paruh kedua sesi, sebelum bagian tanpa bantuan. Kalau akurasi sesi pelajaran sebelumnya di bawah 70%, sisipkan 5 soal.
2. Acak urutan pilihan jawaban setiap soal tampil.
3. Soal yang salah dimasukkan lagi ke akhir antrean, maksimal dua kali per soal.
4. Akurasi dihitung dari jawaban benar pada percobaan pertama dibagi jumlah soal unik.
5. Jawaban pertama tiap butir yang sudah ada di antrean ulangan ikut dicatat. Salah menurunkan level seperti di sesi ulangan. Benar hanya menaikkan level kalau butirnya sudah jatuh tempo; kalau belum, hanya `ok` yang bertambah. Aturan yang sama berlaku di ulangan unit, ujian tahap, dan sesi huruf atau kanji, supaya butir tidak dianggap dikuasai karena diulang berkali-kali dalam sehari.
6. Saat pelajaran selesai: tambahkan semua item dari properti `items` yang belum ada di antrean ulangan dengan level 1, perbarui progres, XP, riwayat, dan streak dalam satu batch.

### 7.2 Ulangan unit dan ujian tahap

- Ulangan unit lulus jika akurasi minimal 80%. Jika tidak lulus, tampilkan skor dan tombol "Coba lagi". Unit berikutnya baru terbuka setelah lulus.
- Ulangan unit juga bisa dipakai untuk melompati unit sebelum pelajarannya selesai. Kalau lulus, unit ditandai selesai dan semua butirnya masuk antrean ulangan di level 3.
- Ujian tahap berformat sama dengan batas lulus 80%. Lulus memberikan lencana tahap.

### 7.3 Normalisasi jawaban ketik (L07)

1. Ubah ketikan romaji menjadi kana dengan WanaKana. Input langsung dari keyboard Jepang tetap diterima.
2. Normalisasi Unicode NFKC, hapus spasi di awal dan akhir serta spasi lebar penuh.
3. Hapus tanda baca 。、？！ di akhir.
4. Bandingkan dengan setiap nilai di `accept`. Hiragana dan katakana tidak disamakan, kecuali soal memberi tanda `"scriptInsensitive": true`.

### 7.4 Pengecoh untuk soal ulangan

Soal di pelajaran memakai pilihan yang ditulis di JSON. Soal di sesi ulangan dibuat otomatis, sehingga pengecohnya diambil dengan aturan:

- Jenis item sama (kana dengan kana, kosakata dengan kosakata).
- Berasal dari tahap yang sama atau sebelumnya, dan sudah pernah dipelajari pengguna jika jumlahnya cukup.
- Untuk kana, utamakan pasangan yang mirip dari `confusables.json`, misalnya さ dan ち, ぬ dan め, は dan ほ, シ dan ツ, ソ dan ン.
- Tidak boleh ada dua pilihan dengan arti yang sama.

## 8. Sistem Ulangan Berjarak (SRS)

### 8.1 Interval

| Level | Jarak ke ulangan berikutnya |
|---|---|
| 1 | 4 jam |
| 2 | 1 hari |
| 3 | 3 hari |
| 4 | 7 hari |
| 5 | 14 hari |
| 6 | 30 hari (dikuasai) |

### 8.2 Logika

```ts
const INTERVAL_HOURS = { 1: 4, 2: 24, 3: 72, 4: 168, 5: 336, 6: 720 };

function review(item, correct, now) {
  if (correct) {
    item.lvl = Math.min(6, item.lvl + 1);
    item.ok += 1;
  } else {
    item.lvl = Math.max(1, item.lvl - 2);
    item.ng += 1;
  }
  item.last = now;
  item.due = now + INTERVAL_HOURS[item.lvl] * 3600 * 1000;
  return item;
}
```

- Item siap diulang jika `due` kurang dari atau sama dengan waktu sekarang.
- Satu sesi berisi maksimal 15 item, diurutkan dari yang paling lama terlambat.
- Item yang salah di dalam sesi diulang di akhir sesi, tetapi hanya jawaban pertama yang mengubah level.
- Jenis soal disesuaikan dengan level: level 1 sampai 2 memakai soal mengenali (L01, L02, L03), level 3 ke atas memakai soal mengingat kembali (L04, L07).

## 9. XP, Target Harian, dan Streak

### 9.1 XP

| Aktivitas | XP |
|---|---|
| Menyelesaikan pelajaran | 10 |
| Bonus tanpa kesalahan | 5 |
| Sesi ulangan | 1 per jawaban benar, maksimal 15 |
| Lulus ulangan unit | 20 |
| Lulus ujian tahap | 50 |

### 9.2 Target harian

- Target dihitung dalam jumlah pelajaran: 1, 2, atau 4.
- Sesi ulangan dengan minimal 10 item dihitung sebagai satu pelajaran.
- Hari ditentukan dari tanggal lokal perangkat pengguna berdasarkan `stats.timezone`, bukan waktu server.

### 9.3 Streak

```ts
function onGoalMet(stats, today) {           // today dalam format "YYYY-MM-DD"
  if (stats.lastGoalDate === today) return;   // sudah tercatat hari ini
  const yesterday = addDays(today, -1);
  stats.streakCurrent = stats.lastGoalDate === yesterday ? stats.streakCurrent + 1 : 1;
  stats.streakLongest = Math.max(stats.streakLongest, stats.streakCurrent);
  stats.lastGoalDate = today;
}
```

Saat menampilkan streak: jika `lastGoalDate` lebih lama dari kemarin, tampilkan 0 walaupun nilai tersimpan belum diubah.

## 10. Pembuatan Audio dengan Google Cloud Text to Speech

### 10.1 Persiapan (dilakukan Hamzah, sekali saja)

1. Buat proyek Google Cloud baru khusus audio, misalnya `manabi-audio`. Jangan memakai proyek Firebase.
2. Hubungkan ke akun billing dan pasang budget alert dengan batas kecil, misalnya 1 dolar.
3. Pasang Google Cloud CLI di laptop.
4. Login dengan `gcloud auth application-default login` dan pilih proyek `manabi-audio`.

### 10.2 Yang dikerjakan Claude Code

1. Mengaktifkan API: `gcloud services enable texttospeech.googleapis.com --project manabi-audio`.
2. Membuat skrip `scripts/list-voices` yang menampilkan semua suara bahasa Jepang (ja-JP), lalu membuat satu kalimat contoh yang sama dengan beberapa suara terpilih (Neural2, WaveNet, dan Chirp 3 HD) agar Hamzah bisa mendengar dan memilih.
3. Membuat skrip `scripts/generate-audio` dengan perilaku berikut:
   - Membaca semua `audioText` dari `content/items.json` dan file unit.
   - Membuat nama file dari hash suara, kecepatan, dan teks, misalnya `a_3f9c1e2b7d.mp3`. Teks yang sama hanya dibuat sekali, dan teks yang berubah otomatis mendapat file baru.
   - Melewati file yang sudah ada.
   - Menghitung total karakter yang akan dikirim dan berhenti jika melewati batas yang diatur (bawaan 200.000 karakter), sebagai pengaman kuota.
   - Menyimpan hasil sebagai MP3 mono di `public/audio/`.
   - Memperbarui `public/audio/manifest.json`.
   - Membuat `scripts/review-audio.csv` berisi teks, nama file, dan kolom kosong untuk catatan Hamzah.
4. Mendukung penanda ulang: item dengan catatan "ulang" di file review dibuat ulang dengan teks atau pengaturan yang diperbaiki.

### 10.3 Pengaturan suara

- Bahasa `ja-JP`. Suara dipilih setelah mendengar contoh, lalu dicatat di `scripts/audio.config.json`.
- Kecepatan normal 0,9 agar lebih jelas untuk pemula. Versi lambat (0,7) untuk tombol putar lambat di L02 dibuat terpisah dengan akhiran `_slow`.
- Kana tunggal perlu dicek khusus karena mesin suara kadang membacanya dengan aneh. Jika hasilnya kurang baik, coba tambahkan tanda baca seperti 「え。」 atau gunakan SSML.

### 10.4 Pemutaran di aplikasi

- `audioService` mencari nama file dari `manifest.json`. Jika tidak ditemukan, gunakan Web Speech API sebagai cadangan.
- Saat pelajaran dibuka, audio pelajaran tersebut dimuat lebih dulu di latar belakang.
- Di iPhone, audio hanya bisa diputar setelah ada ketukan pengguna. Putar otomatis di L02 dijalankan setelah pengguna menekan "Mulai" pelajaran, sehingga tetap diizinkan.

## 11. PWA dan Mode Offline

- Manifest aplikasi: nama, ikon (192 dan 512 px, termasuk versi maskable), warna tema #E0533D, mode tampilan standalone, orientasi potret.
- Service worker dengan strategi cache:

| Jenis aset | Strategi |
|---|---|
| Kerangka aplikasi (HTML, JS, CSS, ikon) | Disimpan saat instalasi, diperbarui saat ada versi baru |
| `content/*.json` | Pakai cache, perbarui di latar belakang |
| `audio/*.mp3` | Ambil dari cache jika ada. Jika tidak, unduh lalu simpan |
| Permintaan ke Firebase | Tidak di-cache oleh service worker, ditangani cache offline Firestore |

- Saat ada versi baru, tampilkan pemberitahuan kecil "Versi baru tersedia" dengan tombol "Muat ulang".
- Saat offline: tampilkan banner "Kamu sedang offline". Pelajaran dan ulangan yang kontennya sudah tersimpan tetap bisa dikerjakan. Login dan pembuatan akun dinonaktifkan sementara.

## 12. Kebutuhan Non Fungsional

| Aspek | Target |
|---|---|
| Ukuran JavaScript awal | Di bawah 300 KB setelah kompresi |
| Ukuran satu pelajaran (konten dan audio) | Di bawah 1 MB |
| Waktu tampil pertama di jaringan 4G | Di bawah 3 detik |
| Skor Lighthouse (mobile) | Performa minimal 85, aksesibilitas minimal 90, PWA lolos |
| Perangkat uji | Android kelas menengah bawah (Chrome), iPhone (Safari dan mode PWA), laptop (Chrome) |
| Font Jepang | Font sistem, tanpa memuat font Jepang dari luar |
| Privasi | Hanya menyimpan data yang dibutuhkan. Ada halaman kebijakan privasi singkat dan fitur hapus akun |

## 13. Analitik (Opsional)

Jika diaktifkan, gunakan Google Analytics for Firebase dengan peristiwa berikut untuk mengukur metrik di Master Konsep Bagian 14:

`onboarding_complete`, `lesson_start`, `lesson_complete`, `review_complete`, `account_linked`, `unit_complete`, `stage_complete`, `placement_complete`.

Jangan mengirim teks jawaban atau data pribadi dalam peristiwa.

## 14. Pengujian

- Pengujian otomatis untuk logika murni: SRS, streak, XP, normalisasi jawaban, pembuatan pengecoh, dan penggabungan progres tamu.
- Pengujian Security Rules dengan Firebase Emulator: pengguna tidak bisa membaca atau menulis data pengguna lain.
- Uji manual per rilis mengikuti alur A sampai E di PRD Fase 1, di semua perangkat uji.
- Uji khusus: login Google di iPhone dalam mode PWA, pemakaian offline lalu online kembali, dan pergantian hari untuk streak.

## 15. Tahapan Eksekusi Fase 2

| Langkah | Isi | Selesai jika |
|---|---|---|
| 2A | Persiapan Firebase dan hosting | Aplikasi mockup terpasang di hosting dan terhubung ke proyek Firebase |
| 2B | Autentikasi | Tamu anonim, penghubungan akun Google dan email, login ulang, dan kasus akun sudah ada berjalan |
| 2C | Progres di Firestore | `progressService` versi Firestore menggantikan versi lokal, data bertahan di perangkat lain |
| 2D | SRS, XP, streak | Semua logika Bagian 7 sampai 9 berjalan dan lulus pengujian otomatis |
| 2E | Audio | Suara terpilih, semua audio Tahap 0 dan 1 dibuat dan diperiksa |
| 2F | Konten lengkap | Unit H1 sampai H10 dan Unit 1 sampai 5 lengkap dan sudah diperiksa |
| 2G | PWA dan offline | Aplikasi bisa dipasang, berjalan offline, dan memenuhi target Bagian 12 |
| 2H | Uji pengguna awal | Dicoba 5 sampai 10 orang, masukan dikumpulkan dan diprioritaskan |

## 16. Pembagian Tugas

| Tugas | Hamzah | Claude Code |
|---|---|---|
| Membuat proyek Firebase, mengaktifkan Authentication dan Firestore | ✓ | |
| Membuat proyek Google Cloud audio, billing, budget alert, login CLI | ✓ | |
| Membuat repositori GitHub | ✓ | |
| Menulis kode aplikasi, layanan, aturan keamanan, dan pengujian | | ✓ |
| Menyusun draf konten JSON | | ✓ |
| Memeriksa ketepatan konten bahasa Jepang | ✓ atau pemeriksa | |
| Membuat skrip audio dan menjalankannya | | ✓ |
| Mendengarkan dan menandai audio yang perlu diperbaiki | ✓ | |
| Uji di HP sendiri dan mengajak pengguna awal | ✓ | |

Kunci, kata sandi, atau data kartu tidak pernah ditempel ke percakapan dan tidak pernah dimasukkan ke repositori.

## 17. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Tagihan Google Cloud tak terduga | Proyek audio terpisah, budget alert, batas karakter di skrip |
| Login Google gagal di iPhone mode PWA | Sediakan metode redirect dan login email, uji khusus sebelum rilis |
| Kesalahan cara baca atau aksen dari mesin suara | `audioText` dalam kana, pemeriksaan lewat file review |
| Konten bahasa Jepang keliru | Status `reviewed` per unit, unit belum diperiksa tidak dibuka ke publik |
| Kuota Firestore habis | Konten statis, pola baca tulis minimal, pantau pemakaian di konsol |
| Progres tamu hilang saat membersihkan browser | Ajakan login setelah pelajaran pertama, data tamu sudah tersimpan di Firestore |
| Perubahan konten merusak progres | `id` item tetap, `contentVersion`, dan penyesuaian data |
