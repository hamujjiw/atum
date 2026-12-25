> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: Keputusan bagian 1 (Streak).

# Usulan Pengganti Streak Harian atum

Status: **Keputusan pemilik disetujui (3 Desember 2026) — Konsep B: Hari Istirahat Kucing ("Kucing Tidur Siang")**. Belum ada kode yang ditulis pada dokumen ini; implementasi dikerjakan pada PR terpisah mengikuti spesifikasi di bawah.

## Keputusan pemilik & spesifikasi final (Konsep B)

1. **Perolehan & batas simpan:** setiap **4 hari belajar** memberi **1 hari istirahat** otomatis (gratis, tidak dijual dengan koban atau uang), dengan batas simpan maksimal **2 hari istirahat**. Pengguna baru mulai dari **0** (terisi setelah 4 hari belajar pertama).
2. **Efek ke penghitung hari:** hari istirahat **hanya menahan rangkaian** agar tidak jatuh ke 0, **tidak menambah angka hari belajar** (contoh: 5 hari belajar → 1 hari istirahat → belajar lagi = **6 hari**). Jika hari istirahat habis dan pengguna melewatkan hari lagi, rangkaian kembali mulai dari 1 saat belajar berikutnya dengan pesan hangat.
3. **Ikon & visual:** ikon bar atas (`StatsBar`) diganti dari api (`flame`) menjadi **jejak paw**. Di lembar detail, hari istirahat ditandai sebagai kucing tidur siang dengan keterangan hangat (*"Kemarin kamu istirahat, kucingmu ikut tidur siang. Harimu tetap aman."* / EN: *"You took a rest day yesterday, so your cat napped too. Your streak is still safe."*).
4. **Lencana `streak-7`:** tetap mensyaratkan **7 hari belajar dalam satu rangkaian** (hari istirahat ikut menjaga rangkaian agar tidak putus). Pemilik lencana `streak-7` yang sudah ada tidak terpengaruh.
5. **Perhitungan deterministik & data progres:** rangkaian aktif, saldo hari istirahat tersisa (`0..2`), dan daftar tanggal istirahat dihitung **deterministik murni dari `user.history`** (menelusuri tanggal-tanggal aktif secara berurutan di zona waktu perangkat). Tidak perlu kolom/migrasi baru di Supabase, tidak menaikkan `CURRICULUM_VERSION`, dan hasil di dua perangkat selalu identik setelah `mergeAccountState` menggabung `user.history`.

---

## Masalah streak harian sekarang

Saat ini (`src/domain/goals.ts`, `StreakSheet.tsx`), streak dihitung dari hari belajar berturut-turut (`stats.streakCurrent`, `stats.lastGoalDate`): begitu pengguna melewatkan satu hari saja (misalnya karena sakit, lembur, atau ujian), angka streak langsung jatuh ke **0**.

Dampaknya bagi pembelajar:
- **Efek "sekalian berhenti":** ketika streak 18 hari jatuh ke 0 karena 1 hari sibuk, sebagian pengguna merasa usahanya hangus dan berhenti membuka aplikasi.
- **Belajar sekadar "menyelamatkan api":** pengguna membuka sesi tercepat hanya agar angka tidak putus, bukan karena benar-benar menyerap materi.
- **Kurang selaras dengan belajar mandiri:** atum mendukung belajar dari Buku Paw / catatan di rumah; ada hari-hari pengguna belajar di kertas lalu baru tes di aplikasi besoknya.

Berikut 4 konsep yang dibandingkan sebelum pemilik memilih **Konsep B**.

---

## Konsep A: Ritme Mingguan (Target Hari per Minggu)

### Cara kerja
- Alih-alih menuntut belajar setiap hari tanpa bolong, pengguna memilih ritme mingguan di Pengaturan/Onboarding: **3 hari/minggu** (Santai), **5 hari/minggu** (Rutin, bawaan), atau **7 hari/minggu** (Tiap hari).
- Penghitung utama bukan lagi "hari beruntun", melainkan **minggu berturut-turut** yang memenuhi target ritme (misalnya "4 minggu konsisten"), disertai progres minggu ini (`3 dari 5 hari`).
- Bolong 1–2 hari di tengah minggu tidak menghukum pengguna selama target minggu itu tetap tercapai sebelum Minggu malam.

### Contoh layar dengan kata-kata
- **Bar atas (StatsBar):** ikon jejak paw + `3/5` (hari aktif minggu ini).
- **Lembar detail (pengganti StreakSheet):**
  - Judul: `Ritme belajarmu`
  - Angka besar: `3 dari 5 hari minggu ini`
  - Baris 7 hari (Sen–Min) dengan tanda paw menyala pada hari aktif.
  - Keterangan hangat: `"Masih ada 2 hari lagi minggu ini. Santai saja, atur sesuai waktumu."`
  - Rekor di bawah: `"4 minggu berturut-turut sesuai ritme"`
- **Layar ringkasan sesi:** `"Hari ke-3 minggu ini beres!"` (dan saat mencapai target minggu: `"Target minggu ini tercapai!"`).

### Untung dan rugi
- **Untung:** Sangat manusiawi untuk pekerja/mahasiswa; tidak menghukum hari sibuk; cocok dengan jadwal belajar mandiri.
- **Rugi:** Dorongan membuka aplikasi setiap hari sedikit lebih pelan dibanding streak harian; di awal minggu (Senin), progres `0/5` terasa mulai dari nol lagi.

### Dampak ke data progres
- **Tanpa reset dan tanpa migrasi database Supabase.**
- Hari aktif per minggu bisa dihitung murni dari `user.history` yang sudah tersimpan dan sudah tersinkron.
- Pilihan ritme mingguan cukup disimpan sebagai field opsional `settings.weeklyGoal?: 3 | 5 | 7` (ikut tersinkron otomatis lewat kolom `profiles.settings` JSON).
- Field lama `stats.streakCurrent` dan `stats.streakLongest` tetap dipertahankan di tipe/database agar versi lama tidak rusak, dan lencana `streak-7` bisa dipetakan menjadi "7 hari aktif" atau "2 minggu sesuai ritme".

---

## Konsep B: Hari Istirahat Kucing ("Kucing Tidur Siang")

### Cara kerja
- Penghitung hari tetap ada, tetapi setiap pengguna otomatis mendapat **1 hari istirahat gratis** setiap kali menyelesaikan **4 hari belajar** (maksimal menyimpan 2 hari istirahat, tidak dijual dengan koban/uang).
- Jika pengguna melewatkan 1 hari, satu hari istirahat otomatis terpakai: streak **tidak turun ke 0**, dan hari itu ditandai sebagai "Hari istirahat" (ikon kucing tidur).
- Jika hari istirahat habis dan pengguna bolong lagi, streak baru mulai dari 1 lagi saat belajar berikutnya—dengan pesan hangat, bukan pesan menyalahkan.

### Contoh layar dengan kata-kata
- **Bar atas (StatsBar):** ikon paw/api + angka hari (`12`), ditambah indikator kecil jumlah hari istirahat di lembar detail.
- **Lembar detail:**
  - Judul: `Hari belajar`
  - Ilustrasi kucing (bangun saat aktif, tidur siang bila kemarin pakai hari istirahat).
  - Angka besar: `12 hari`
  - Status saat hari istirahat terpakai: `"Kemarin kamu istirahat, kucingmu ikut tidur siang. Harimu tetap aman."`
  - Kartu kecil: `"Hari istirahat tersisa: 1 dari 2 · Terisi lagi setelah 4 hari belajar."`
- **Layar ringkasan sesi:** `"12 hari beruntun! Kucingmu ikut senang."`

### Untung dan rugi
- **Untung:** Pengguna yang menyukai sensasi melihat angka naik tiap hari tetap puas, tapi ketakutan "1 hari sibuk = hangus semua" hilang. Sangat cocok dengan karakter kucing atum.
- **Rugi:** Logika sinkronisasi dua perangkat sedikit lebih kompleks (harus menghitung hari istirahat deterministik dari `user.history` agar tidak bentrok saat `mergeAccountState`).

### Dampak ke data progres
- **Tanpa reset dan tanpa migrasi database** jika jumlah hari istirahat dihitung **deterministik** murni dari `user.history` (menelusuri tanggal-tanggal di `history` tanpa perlu menyimpan saldo hari istirahat terpisah).
- `syncMerge.ts` sudah menggabung `user.history` per tanggal, jadi hasil hitungan di dua perangkat selalu identik.
- `CURRICULUM_VERSION` tidak perlu naik.

---

## Konsep C: Buku Cap Bulanan ("Paspor Jejak Paw")

### Cara kerja
- Menghapus konsep "beruntun / putus" sepenuhnya. Penggantinya adalah **jumlah hari belajar bulan ini** (seperti mengumpulkan cap stasiun / *eki stamp* di paspor perjalanan Jepang).
- Setiap hari yang ada aktivitas belajar memberi 1 cap jejak paw di kalender bulan berjalan.
- Ada tonggak ringan per bulan (misal 8, 15, dan 22 hari aktif) tanpa hukuman jika bolong berhari-hari. Di akhir bulan, halaman paspor tersimpan sebagai riwayat, dan bulan baru membuka halaman baru.

### Contoh layar dengan kata-kata
- **Bar atas (StatsBar):** ikon cap paw + `11` (jumlah hari belajar bulan ini).
- **Lembar detail:**
  - Judul: `Jejak Desember`
  - Angka besar: `11 hari belajar bulan ini`
  - Grid kalender bulan ini dengan cap paw emas/biru pada hari belajar.
  - Teks penyemangat: `"Setiap hari yang kamu luangkan tetap tercatat, tidak pernah hangus."`
  - Ringkasan total: `"Total 47 hari belajar sejak mulai."`

### Untung dan rugi
- **Untung:** Paling sehat secara psikologis (nol rasa bersalah, nol angka hangus); sangat khas dengan tema perjalanan kereta & cap stasiun atum; implementasi paling sederhana.
- **Rugi:** Tidak punya dorongan harian sekuat streak untuk pengguna yang justru butuh pengingat ketat agar tidak menunda-nunda.

### Dampak ke data progres
- **Nol perubahan skema database dan nol perubahan `syncMerge.ts`.**
- Semua angka bulan ini dan total hari belajar dihitung murni dari `user.history`.
- Field lama `stats.streakCurrent` / `stats.streakLongest` tetap dibiarkan aman untuk kompatibilitas mundur.

---

## Konsep D: Gabungan Ritme Mingguan + Buku Cap Bulanan (Rekomendasi)

### Cara kerja
- Menggabungkan kekuatan **Konsep A** (dorongan jangka pendek tiap minggu) dan **Konsep C** (catatan jangka panjang yang tidak pernah hangus):
  - **Bar atas:** menampilkan progres minggu ini (`3/5` hari) sehingga pengguna punya target dekat yang realistis tanpa takut putus gara-gara 1 hari sibuk.
  - **Lembar detail:** tab/bagian atas menampilkan ritme minggu ini + minggu berturut-turut sesuai ritme, dan di bawahnya kalender cap bulanan + total hari belajar sepanjang waktu.

### Contoh layar dengan kata-kata
- **Bar atas:** ikon paw + `3/5` (atau centang emas saat target minggu tercapai).
- **Lembar detail:**
  - Judul: `Ritme belajarmu`
  - Kartu minggu ini: `"3 dari 5 hari minggu ini · 2 hari lagi untuk cap minggu ini"`
  - Rekor ringan: `"3 minggu konsisten · 47 hari total belajar"`
  - Kalender cap bulan ini di bawahnya.

### Untung dan rugi
- **Untung:** Seimbang—punya dorongan rutin mingguan, tetap fleksibel saat sibuk, dan tetap terasa "khas atum" (jejak paw & cap perjalanan), bukan meniru api streak aplikasi lain.
- **Rugi:** Sedikit lebih banyak elemen informasi di lembar detail dibanding Konsep C saja, perlu tata letak ringkas agar tetap nyaman di 360 x 640.

### Dampak ke data progres
- Sama ringannya dengan Konsep A: cukup satu field opsional `settings.weeklyGoal?: 3 | 5 | 7` di `user.settings`; sisanya dihitung murni dari `user.history`. Tidak perlu migrasi SQL dan tidak mereset progres siapa pun.

---

## Ringkasan perbandingan

| Aspek | A. Ritme Mingguan | B. Hari Istirahat Kucing | C. Buku Cap Bulanan | D. Ritme Mingguan + Buku Cap |
| --- | --- | --- | --- | --- |
| Rasa bersalah saat bolong 1 hari | Tidak ada | Tidak ada (selama ada jatah istirahat) | Tidak ada | Tidak ada |
| Dorongan rutin jangka pendek | Kuat (mingguan) | Sangat kuat (harian) | Sedang (bulanan) | Kuat (mingguan) |
| Kemiripan dengan identitas atum | Tinggi | Tinggi (kucing tidur) | Sangat tinggi (cap stasiun) | Sangat tinggi |
| Perubahan database / migrasi | Tidak perlu | Tidak perlu (jika deterministik) | Tidak perlu | Tidak perlu |
| Risiko konflik sinkronisasi | Sangat rendah | Rendah | Sangat rendah | Sangat rendah |
