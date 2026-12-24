# Ekonomi Koban atum

Status: **diterapkan** (K1 dan K2 selesai 20 November 2026, `CLOSET_VERSION` 4; disetujui pemilik 14 November 2026). Animasi layar jari selesai: `KobanDaily`. Mengikuti `docs/Pedoman_Kurikulum_atum.md` G23 (hadiah mengakui pencapaian bermakna). Menggantikan aturan "1 XP = 1 koban" di `docs/PRD_Kostum_atum.md` dan `docs/PRD_Kostum_Set_atum.md` dan sudah menggantikannya. Harga set tidak berubah. Langkah kerja K1 sampai K3 ada di `docs/arsip/Rencana_Eksekusi_atum.md` bagian "Ekonomi koban".

Ringkasan untuk pemilik: artifact "Pedoman kurikulum atum" bagian 4, https://claude.ai/artifact/WnDD287UTyNf58yce3sFjL

## 1. Masalah sekarang

- `kobanFromXp` di `src/domain/closet.ts`: setiap 1 XP memberi 1 koban, dan saldo dihitung dari XP total (`balance = xpTotal + bonus - spent`).
- XP datang dari setiap sesi, **termasuk mengulang pelajaran yang sudah selesai** (10 XP, 15 kalau sempurna), latihan Ulangan (sampai 15 per latihan, tanpa batas berapa kali sehari), sesi huruf, sesi kata, dan obrolan. Jadi koban bisa digiling tanpa batas dengan mengulang soal yang sama.
- Bonus sempurna (+5) adalah hadiah yang bergantung pada performa, jenis hadiah yang paling kuat menurunkan minat di meta-analisis Deci, Koestner, dan Ryan 1999 (d sekitar −0,28 sampai −0,40 untuk hadiah nyata yang diharapkan). **[M]**
- Pengguna Normal (2 sesi sehari) sekarang mendapat sekitar 35 sampai 45 koban sehari tanpa menggiling (2 sesi, satu latihan Ulangan, bagian dari ulangan unit dan ujian tahap); satu set Biasa (150) bisa dibeli dalam 3 sampai 4 hari, dan lebih cepat lagi kalau mengulang.

## 2. Prinsip (dari riset)

| Prinsip | Dasar |
| --- | --- |
| Koban hanya untuk hal yang punya nilai belajar: selesai **pertama kali** sesuatu yang punya can-do, dan kebiasaan sehat (target harian, minggu aktif, ulangan yang jatuh tempo) | Deci dkk. 1999 **[M]**: hadiah yang memberi informasi tentang kemampuan tidak menurunkan minat; hadiah yang mengendalikan, iya |
| Tidak ada koban untuk mengulang soal, sesi, atau unit yang sama, dan tidak ada koban untuk nilai sempurna atau kombo | sama; Mekler dkk. 2017 **[E]**: poin menaikkan jumlah kerja, bukan minat; pengamatan pemilik: pengulangan berlebihan membuat orang berhenti |
| Batas harian untuk sumber harian, supaya cara tercepat mendapat koban tetap belajar sedikit tiap hari | latihan berjarak mengalahkan latihan bertumpuk (Kim dan Webb 2022 **[M]**, Cepeda dkk. 2008 **[E]**) |
| Pencapaian besar (ulangan unit, ujian tahap, surat) tidak dibatasi harian, karena jumlahnya sudah dibatasi isi kurikulum | rancang mundur: bukti kemampuan adalah titik yang dihargai (Pedoman G4) |
| Hadiah diumumkan bersama kemampuannya ("Unit 3 lulus: kamu bisa memperkenalkan diri. +15 koban") | Deci dkk. 1999 **[M]**: umpan balik positif berupa kata menaikkan minat (d = 0,33) |
| Kehilangan tidak dipakai sebagai ancaman: tidak ada koban yang hilang karena streak putus; minggu aktif cukup 5 dari 7 hari | analisis forum Duolingo **[P]**: motivasi turun tajam saat streak putus |
| Saldo lama dipertahankan | keadilan bagi pengguna lama; kehilangan saldo dirasakan sebagai hukuman |

## 3. Sumber koban

### 3.1 Harian (dibatasi 15 koban per hari)

Selama Pass atau Maneki berlaku, batasnya 25 (`PLAN_DAILY_CAP`, keputusan pemilik 22 Desember 2026). Jumlah per sumber tetap sama.

| Sumber | Koban | Syarat |
| --- | --- | --- |
| Sesi pelajaran baru | 2 | sesi itu belum pernah selesai (`sessionsDone` naik); mengulang paw yang sudah selesai = 0 |
| Paw selesai pertama kali | 4 | `lessonCompleted` pertama kali |
| Sesi huruf atau kanji yang mengenalkan huruf baru | 2 | ada `newItemIds`; latihan huruf lama = 0 |
| Target harian tercapai | 5 | sekali per hari, saat `applyActivity` melaporkan `reachedNow` pertama kali di hari itu |
| Ulangan jatuh tempo | 3 | sekali per hari, latihan Ulangan selesai dengan minimal 5 butir yang benar-benar jatuh tempo |

Sesi kata (tab Kata), obrolan yang diulang, ulang unit tamat, latihan Ulangan kedua dan seterusnya di hari yang sama, bonus sempurna, dan kombo: **0 koban** (XP tetap seperti sekarang).

### 3.2 Pencapaian (tidak dibatasi harian, masing-masing sekali seumur akun)

| Sumber | Koban | Catatan |
| --- | --- | --- |
| Lulus ulangan unit | 15 | termasuk Lompat unit yang lulus |
| Lulus ujian tahap | 30 | Lompat tahap yang lulus memberi 30 sekali, bukan 30 per tahap yang dilewati |
| Lulus tes tiket kota | 60 | |
| Surat Tegami selesai (baca dan soal paham) | 10 | |
| Cerita bergambar selesai | 5 | |
| Obrolan kucing selesai | 5 | |
| Semua hiragana dikuasai, semua katakana dikuasai | 25 masing-masing | saat lencana kana yang sekarang diberikan |
| Minggu aktif | 20 | target harian tercapai minimal 5 hari dalam satu minggu Senin sampai Minggu (zona waktu lokal), diberikan saat hari kelima tercapai |

Unit, tahap, dan pelajaran yang ditandai selesai lewat tes penempatan, migrasi kurikulum (`remapFukuoka`), atau Lompat tahap **tidak** memberi koban per unit; yang memberi hanya tes yang benar-benar dikerjakan. Set kostum dari tes penempatan dan ujian tahap (`PLACEMENT_SETS`, set eksklusif) tetap seperti sekarang dan tidak memakai koban.

### 3.3 Yang terlihat oleh pengguna

- Ringkasan sesi dan hadiah terbang menampilkan koban yang benar-benar didapat dari sumber di atas (bisa 0; kalau 0, baris koban tidak tampil).
- Saat batas harian tercapai, ringkasan menulis satu kalimat: "Koban harian sudah penuh. Besok dapat lagi, ulangan unit dan ujian tetap memberi koban." Tidak ada hitung mundur atau tanda merah.
- Lemari (tab Toko) menampilkan baris kecil "Hari ini: 9 dari 15 koban harian".
- Pengumuman pencapaian menyebut can-do-nya: "Unit 3 lulus. Kamu bisa memperkenalkan diri. +15 koban".

## 4. Perkiraan waktu per tingkat set

Asumsi: Fukuoka (paw 2 sesi), target harian tercapai setiap hari, satu latihan Ulangan per hari, satu ulangan unit per 4 paw, satu ujian tahap per 2 unit, minggu aktif setiap minggu, sekitar 1 koban per hari dari surat, cerita, dan obrolan. Di kota dengan paw 3 sesi angkanya sedikit lebih rendah.

| Target harian | Harian | Pencapaian per hari | Total per hari | Biasa (150) | Spesial (300) | Langka (600) | Semua 15 set (4.500) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Santai (1 sesi) | 12 | 7 | sekitar 19 | 8 hari | 16 hari | 32 hari | sekitar 8 bulan |
| Normal (2 sesi) | 15 (batas) | 11 | sekitar 26 | 6 hari | 12 hari | 23 hari | sekitar 6 bulan |
| Serius (4 sesi) | 15 (batas) | 19 | sekitar 34 | 4 sampai 5 hari | 9 hari | 18 hari | sekitar 4,5 bulan |

Catatan katalog terkini (19 Desember 2026): total 37 set — 34 set dijual (13 Biasa, 12 Spesial, 8 Langka, 1 Legendaris; total 11.550 koban) ditambah 3 set eksklusif yang tidak dijual (`samurai`, `kaligrafer-kana`, `oshogatsu`).

Pembanding sekarang (tanpa menggiling): Normal sekitar 35 sampai 45 per hari, Biasa dalam 3 sampai 4 hari; dengan menggiling, tanpa batas. Usulan ini membuat koban kira-kira **1,5 kali lebih lambat untuk pengguna biasa**, dan menutup semua jalan menggiling. Pengguna yang belajar lebih banyak tetap lebih cepat, tetapi hanya lewat pencapaian (ulangan unit dan ujian), bukan lewat jumlah soal.

Kalau pemilik ingin lebih lambat lagi, kenop yang paling aman adalah batas harian (15 ke 10) dan minggu aktif (20 ke 15); pencapaian sebaiknya tidak diturunkan karena itulah yang bermakna.

## 5. Data dan migrasi

Koban jadi **tercatat sendiri** di lemari, bukan turunan XP. XP, streak, dan target harian tidak berubah.

### 5.1 Bentuk data

`Closet` (kolom `closet` jsonb di Supabase, tabel yang sama; **tanpa migrasi skema**):

```ts
interface Closet {
  // yang sudah ada: owned, wear, spent, bonus, migrated, seen, shopNudged, shopSeen
  /** Saldo XP yang dibekukan saat ekonomi baru dipasang (koban lama yang dipertahankan). */
  legacy: number
  /** Total koban dari sumber baru sejak ekonomi baru. Hanya bertambah. */
  earned: number
  /** Koban harian hari ini: { d: 'YYYY-MM-DD', n: jumlah }. Hari lain dianggap 0. */
  today?: { d: string; n: number }
  /** Klaim sekali seumur akun, kunci seperti 'unit:f-u3', 'tahap:30', 'surat:3', 'cerita:t2', 'obrolan:t2', 'kana:hira', 'tiket:fukuoka', 'minggu:2026-W46', 'ulangan:2026-11-14'. */
  claims: Record<string, 1>
}
```

Saldo: `balance = legacy + earned + bonus - spent`, tidak pernah negatif. `kobanFromXp` dihapus; fungsi baru `awardKoban(closet, award, today)` di `closet.ts` (murni) menerima daftar `{ key?: string; amount: number; daily: boolean }`, melewati klaim yang kuncinya sudah ada, memotong yang harian di batas `DAILY_CAP = 15`, lalu mengembalikan lemari baru dan jumlah yang benar-benar didapat. Kunci klaim harian sesi dan paw memakai id pelajaran dan nomor sesi (`sesi:f-u3-l2:1`, `paw:f-u3-l2`), jadi data `lessons` lama tidak perlu dibaca untuk menentukan "pertama kali".

`claims` bisa tumbuh sampai beberapa ribu kunci pendek di akhir kurikulum (sekitar 60 KB); masih aman untuk jsonb dan localStorage. Kalau perlu dipadatkan nanti, kunci sesi dan paw bisa diganti ringkasan per unit.

### 5.2 Migrasi (`CLOSET_VERSION` 3 ke 4)

Di `src/services/local/store.ts`, sesudah migrasi lemari yang ada:
1. `legacy = stats.xpTotal` saat migrasi, `earned = 0`, `claims = {}`, tanpa `today`. Karena `balance` lama = `xpTotal + bonus - spent`, saldo yang terlihat **sama persis** sebelum dan sesudah migrasi.
2. `claims` diisi untuk semua yang sudah selesai sebelum migrasi (pelajaran dan sesi yang selesai, unit lulus, ujian lulus, surat, cerita, obrolan, kana, kota), supaya tidak ada yang bisa diklaim dua kali dan tidak ada koban mendadak. Paling sederhana: tandai satu kunci `pra:1` dan perlakukan semua yang `completedAt`-nya sebelum `migratedAt` sebagai sudah diklaim; pilih yang lebih kecil datanya saat implementasi.
3. Pengguna baru: `legacy = 0`.
4. Supabase: `sync.ts` sudah membandingkan `closet.migrated` dengan versi tarikan dan mengirim ulang kalau berubah (seperti versi 2 ke 3). Lemari di server dimigrasi saat ditarik. Gabung tamu ke akun: `earned`, `legacy`, `spent`, dan `bonus` diambil yang terbesar, `claims` digabung (union), `today` dari yang tanggalnya paling baru.
5. Pemberitahuan sekali di Lemari (memakai `seen` seperti migrasi lemari sebelumnya): "Koban sekarang didapat dari pelajaran baru, ulangan unit, ujian, dan target harian. Saldomu tetap."

### 5.3 Yang terdampak di kode

| Tempat | Perubahan |
| --- | --- |
| `src/domain/closet.ts` | `legacy`, `earned`, `today`, `claims` di `Closet` dan `normalizeCloset`; `balance` baru; `awardKoban`, `DAILY_CAP`, tabel `KOBAN` (jumlah per sumber); `canBuy` dan `buy` memakai `balance` baru; `kobanFromXp` dihapus |
| `src/services/local/progressService.ts` | setiap `complete*` memanggil `awardKoban` dengan sumber yang cocok dan mengembalikan `kobanGained` di hasil; `applyActivity` pertama di hari itu dengan `reachedNow` menambah target harian, memeriksa minggu aktif, dan mencatat klaim tugas event musiman |
| `src/services/types.ts` | `kobanGained` di hasil sesi |
| `src/screens/lesson/Summary.tsx`, `LessonRoute.tsx` | memakai `outcome.kobanGained`, bukan `kobanFromXp`; kalimat batas harian |
| `src/components/app/RewardFly.tsx`, `ShopButton.tsx` | koban terbang dari `kobanGained`; titik merah tetap memakai `balance` |
| `src/screens/wardrobe/Wardrobe.tsx` | baris koban harian; kartu pemberitahuan migrasi |
| `src/strings/id.ts`, `en.ts` | teks baru |
| `src/services/local/store.ts`, `src/services/supabase/sync.ts` | migrasi versi 4, aturan gabung |
| `docs/Keputusan_atum.md` bagian 5, `docs/PRD_Kostum_Set_atum.md` | aturan koban baru |

## 6. Keputusan untuk pemilik

| No | Pertanyaan | Rekomendasi |
| --- | --- | --- |
| K-a | Batas harian 15 koban untuk sumber harian? | **15**: Normal tetap bisa membeli set Biasa dalam sekitar seminggu |
| K-b | Pencapaian (ulangan unit, ujian, surat) tanpa batas harian? | **Ya**, jumlahnya sudah dibatasi kurikulum dan itulah yang paling bermakna |
| K-c | Mengulang pelajaran yang sudah selesai: tetap dapat XP, tanpa koban? | **Ya** |
| K-d | Bonus sempurna dan kombo tanpa koban (XP tetap)? | **Ya** (hadiah berdasar performa paling kuat menurunkan minat) |
| K-e | Saldo lama dipertahankan utuh? | **Ya** |
| K-f | Minggu aktif cukup 5 dari 7 hari, bukan 7 berturut-turut? | **Ya**, supaya satu hari libur tidak terasa hukuman |

## 7. Event musiman dan misi harian (disetujui pemilik, 19 Desember 2026)

- **Event musiman (<span lang="ja">お正月</span>, 29 Desember 2026 sampai 11 Januari 2027, waktu lokal):** memakai kunci klaim di `closet.claims` (`ev:oshogatsu2027:{sesi|target|ulangan}:{YYYY-MM-DD}`), tanpa migrasi skema dan tanpa menambah koban baru. Paling banyak 3 poin (cap) per hari (sesi baru, target harian, ulang minimal 5 butir jatuh tempo); target 10 poin membuka set eksklusif `oshogatsu` (**Boneka Salju** / *New Year Snowman*) secara otomatis agar tidak hangus bila pengguna lupa menekan klaim. Detail event, kartu cap 10 kotak, dan misi harian tampil di halaman penuh permanen `/event` (tanpa popup `BottomSheet`). Setelah 11 Januari, set dan banner disembunyikan sepenuhnya bagi pengguna yang belum memilikinya (tanpa siluet terkunci), disertai kalimat "Set ini balik lagi tiap Tahun Baru."; pemilik menyimpannya selamanya.
- **Event bulanan yang berulang (24 Desember 2026, menggantikan tanggal dan target di atas):** tanggal 1 sampai 25 dengan 12 cap. Pemilik kostum dari tahun sebelumnya mendapat 50 koban saat kartunya penuh, sekali per event dan di luar batas harian; paling banyak 600 koban setahun kalau dua belas bulan sudah ada. Rinciannya di `Keputusan_atum.md`, bagian Event musiman.
- **Kostum yang kelewat (bonus Pass dan Maneki, 24 Desember 2026):** cap susulan hanya membuka kostum, tidak memberi koban. Rinciannya di `Keputusan_atum.md`, bagian Event musiman.
- **Misi harian lanjutan (rencana Januari):** halaman `/event` tetap aktif sepanjang tahun menampilkan ringkasan batas `DAILY_CAP = 15` dan daftar misi harian; kartu ringkas beranda di luar event memakai ulang slot yang sama di atas tab Belajar. Saat event aktif, misi memberi poin event; di luar event, memberi koban di dalam batas `DAILY_CAP = 15` (bukan melampauinya) ditambah centang apresiasi. Stiker atau cap koleksi ditunda ke fase berikutnya.
