# Ekonomi Koban atum

Status: **berlaku** (diterapkan 20 November 2026, `CLOSET_VERSION` 4). Mengikuti `docs/Pedoman_Kurikulum_atum.md` G23 (hadiah mengakui pencapaian bermakna). Aturannya ada di `src/domain/closet.ts` (`KOBAN`, `DAILY_CAP`, `awardKoban`) dan animasinya di `KobanDaily`.

Ringkasan untuk pemilik: artifact "Pedoman kurikulum atum" bagian 4, https://claude.ai/artifact/WnDD287UTyNf58yce3sFjL

## 1. Kenapa koban dipisah dari XP

Sebelum 20 November 2026 setiap 1 XP memberi 1 koban, sehingga koban bisa dikumpulkan tanpa batas dengan mengulang soal yang sama, dan nilai sempurna ikut dibayar. Dua hal itu jenis hadiah yang paling kuat menurunkan minat (Deci, Koestner, dan Ryan 1999 **[M]**). Sekarang koban tercatat sendiri dan hanya datang dari sumber di bagian 3.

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

Istilah *ulangan unit* di tabel ini berarti telapak Paw. Simulasi JLPT dan JFT yang lulus memberi 60 (`simulasi`).

### 3.3 Yang terlihat oleh pengguna

- Ringkasan sesi menampilkan koban yang benar-benar didapat (bisa 0; kalau 0, baris koban tidak tampil).
- Saat batas harian tercapai, ringkasan menulis satu kalimat tanpa hitung mundur atau tanda merah.
- Lemari (tab Toko) menampilkan baris kecil "Hari ini: 9 dari 15 koban harian", atau dari 25 selama Pass atau Maneki berlaku.

## 4. Kenop dan katalog

Dengan batas 15 sehari, pengguna dengan target 2 sesi sehari mendapat sekitar 26 koban sehari termasuk pencapaian: satu set Biasa dalam sekitar seminggu, Spesial sekitar dua minggu, Langka sekitar tiga minggu lebih. Kalau perlu diperlambat, yang paling aman diturunkan adalah batas harian dan minggu aktif; pencapaian jangan diturunkan karena itulah yang bermakna.

Katalog per 25 Desember 2026: 39 set, yaitu 34 dijual (13 Biasa 150, 12 Spesial 300, 8 Langka 600, 1 Legendaris 1.200) dan 5 eksklusif yang tidak dijual (`samurai`, `kaligrafer-kana`, `santa`, `oshogatsu`, `oni`).

## 5. Data

Koban **tercatat sendiri** di lemari, bukan turunan XP. XP, hari belajar, dan target harian tidak ikut berubah.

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

Saldo: `balance = legacy + earned + bonus - spent`, tidak pernah negatif. `awardKoban(closet, award, today)` di `closet.ts` (murni) menerima daftar `{ key?: string; amount: number; daily: boolean }`, melewati klaim yang kuncinya sudah ada, memotong yang harian di batas `DAILY_CAP`, lalu mengembalikan lemari baru dan jumlah yang benar-benar didapat. Kunci klaim harian sesi dan paw memakai id pelajaran dan nomor sesi (`sesi:f-u3-l2:1`, `paw:f-u3-l2`), jadi data `lessons` lama tidak perlu dibaca untuk menentukan "pertama kali".

`claims` bisa tumbuh sampai beberapa ribu kunci pendek di akhir kurikulum (sekitar 60 KB); masih aman untuk jsonb dan localStorage. Kalau perlu dipadatkan nanti, kunci sesi dan paw bisa diganti ringkasan per unit.

Migrasi dari versi 3 (saldo lama dibekukan di `legacy`, semua yang sudah selesai ditandai di `claims`) ada di `migrateKoban` di `src/services/local/store.ts`. Gabung tamu ke akun: `earned`, `legacy`, `spent`, dan `bonus` diambil yang terbesar, `claims` digabung, `today` dari tanggal terbaru.

## 6. Keputusan pemilik

- Sumber harian dibatasi 15 koban sehari, 25 selama Pass atau Maneki berlaku. Pencapaian tidak dibatasi.
- Mengulang pelajaran yang sudah selesai, nilai sempurna, dan kombo memberi XP saja.
- Saldo lama dipertahankan utuh.
- Minggu aktif cukup 5 dari 7 hari.

## 7. Event bulanan

- Event berjalan tanggal 1 sampai 25 tiap bulan dengan 12 cap, paling banyak 3 cap sehari, dan tidak memberi koban harian tambahan. Kostumnya masuk Lemari otomatis saat cap penuh.
- Pemilik kostum dari tahun sebelumnya mendapat 50 koban saat kartunya penuh, sekali per event dan di luar batas harian; paling banyak 600 koban setahun kalau dua belas bulan sudah ada.
- Di luar event, `/event` menampilkan batas koban harian dan daftar misi harian; hadiahnya tetap di dalam batas harian.

Rinciannya di `docs/Keputusan_atum.md` bagian 5.
