> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: PRD_Kostum_Set_atum.md dan Keputusan bagian 5.

# PRD Kostum: Kucing Tetap, Koban, dan Toko Kostum

Status: **siap dieksekusi**, disusun 12 November 2026 dari diskusi dengan pemilik proyek. Semua keputusan sudah dikunci (Bagian 12). **Katalog kostum dan setiap gambar kostum wajib disetujui pemilik proyek sebelum dikode** (Bagian 9.4).

Dokumen ini ditulis untuk sesi Claude Code yang mengerjakan kodenya. Semua aturan di `CLAUDE.md` tetap berlaku. Kerjakan per langkah di Bagian 11; setelah tiap langkah: commit, beri ringkasan dan cara mencobanya, lalu tunggu persetujuan. PRD surat ada di `docs/arsip/PRD_Tegami_atum.md` dan tidak bergantung pada dokumen ini.

## 1. Ringkasan

Tiga perubahan besar:

1. **Kucing tidak lagi tumbuh.** Semua kucing, milik pengguna maupun NPC, selalu memakai bentuk **remaja**. Level kucing (Lv), layar kucing tumbuh, dan cincin pertumbuhan dihapus.
2. **Puzzle kostum dihapus dan diganti toko.** Kostum tidak lagi didapat dari keping per sesi. Setiap XP yang didapat juga memberi **koban** (小判, koin emas Jepang yang dipegang maneki-neko), dan koban dipakai membeli kostum di **Toko** di Lemari.
3. **Semua kostum digambar ulang** dengan arah gaya baru: tudung kigurumi dan pakaian sederhana yang lucu, warna pastel rata, garis tepi tebal, dan properti kecil di tangan.

## 2. Masalah yang diselesaikan

| Masalah sekarang | Akibat |
| --- | --- |
| Lima bentuk kucing × empat maskot = 20 rig, dan setiap kostum harus diskalakan ke kelimanya | Kostum terlihat kaku dan sulit digambar bagus; biaya tiap kostum baru tinggi |
| Kucing tumbuh terikat XP, tapi bentuk dewasa mentok di sekitar Lv 24 | Setelah itu tidak ada hadiah baru dari XP (keputusan terbuka di roadmap: "kucing setelah Lv 33") |
| Kostum dari keping acak per sesi | Pengguna tidak bisa memilih kostum yang disukai; kostum terikat tahap, jadi yang melompat tahap mendapat banyak kostum sekaligus tanpa rasa usaha |
| Gambar kostum dibuat prosedural (`costumeArt.ts`, sekitar 2.700 baris) | Bentuknya terasa generik dan tidak menyatu dengan gaya maskot |

## 3. Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran |
| --- | --- |
| XP terasa berguna sampai akhir | Persentase pengguna aktif yang pernah membeli kostum; jarak waktu antarpembelian |
| Kostum terasa milik sendiri | Persentase pengguna yang memakai kostum |
| Gaya visual menyatu | Tinjauan pemilik proyek per batch desain (Bagian 9.4) |
| Kode lebih sederhana | `costumeArt.ts` dan logika puzzle hilang; satu rig per maskot |

## 4. Lingkup

**Masuk:** penghapusan pertumbuhan kucing, penghapusan puzzle, ekonomi koban, Toko dan Lemari baru, migrasi data pengguna lama, katalog peluncuran sekitar 28 kostum dengan gambar baru, pipeline aset kostum.

**Di luar lingkup:** pembayaran uang sungguhan (Feed Atum, atum Pass), aksesori yang bisa digabung (topi + baju terpisah), kostum untuk NPC, pakaian obrolan (`outfit.ts`) dan penampilan tuan rumah kota (`HOST_ART`), yang tetap seperti sekarang tetapi hanya untuk rig remaja.

## 5. Kucing tanpa tumbuh

### 5.1 Aturan

- Semua `Cat` dan `CatRig` memakai bentuk `remaja`. Properti `stage` dihapus dari komponen.
- Pengguna baru dan lama sama-sama melihat kucing remaja; tidak ada kucing yang "mengecil" dalam arti progres, karena level tidak lagi ditampilkan.
- XP total tetap ada sebagai statistik (bar atas, Profil, grafik XP 7 hari), tetapi tidak lagi berhubungan dengan bentuk kucing.

### 5.2 Yang dihapus atau diubah

| Bagian | Perubahan |
| --- | --- |
| `src/domain/catGrowth.ts` | Dihapus, kecuali `CAT_MOODS` dan tipe suasana hati yang dipindah ke `src/domain/mascot.ts` |
| `Stats.catStage` | Dibiarkan di data lama, tidak dibaca lagi |
| `src/assets/cat/rig/*-{bayi,anak,muda,dewasa}.svg` | Dihapus (16 berkas); `catRigs.ts` hanya memuat `{maskot}-remaja.svg` |
| `CatGrew.tsx` | Dihapus beserta pemanggilnya di `LessonRoute`, `UnitTestRoute`, `StageExamRoute`, `StageSkipRoute`, `TicketRoute`, `ReviewSession`, `KanaSession`, `WordSession`, `ChatRoute` |
| `FingerDone.tsx` | Jari paw tetap menyala emas. Cincin pertumbuhan diganti **hitungan koban** dari pelajaran itu yang menghitung naik ke saldo koban, dengan ikon koban |
| Ringkasan sesi (`Summary.tsx`) | Baris "level kucing" diganti **"+N koban"**, berdampingan dengan target harian |
| Profil | Kartu kucing tanpa Lv dan bilah level; isinya nama, saldo koban, tombol Ubah penampilan, dan tombol Lemari |
| Panel kanan desktop (`DesktopRail`) | Kartu kucing ikut berubah sama |
| Lencana `anak-kucing` | Dihapus seluruhnya: dari `BADGE_IDS`, `t.badges` (id dan en), pemberiannya di `progressService`, dan preset demo. Data lama yang masih menyimpannya diabaikan saat dimuat |
| Ukuran kucing per bentuk (lembar umpan balik, pop kombo, layar penanda) | Disederhanakan ke ukuran remaja |
| Tes awal (`Placement.tsx`), galeri komponen, `/gerak-kucing` | `stage="bayi"`/`"anak"` diganti remaja; pilihan bentuk di `/gerak-kucing` dihapus |
| Preset demo `hampirTumbuh` | Dihapus |
| Teks `t` tentang tumbuh, Lv, bayi, anak, muda, dewasa | Dihapus dari `id.ts` dan `en.ts` |

## 6. Ekonomi koban

### 6.1 Kenapa koban, bukan menukar XP langsung

XP dipakai untuk streak, target harian, grafik, dan rasa kemajuan. Kalau XP dikurangi saat membeli, angka kemajuan pengguna turun, dan itu terasa seperti dihukum. Karena itu **XP tidak pernah berkurang**; yang dibelanjakan adalah koban.

### 6.2 Aturan

- **Mendapat koban:** setiap XP yang didapat juga memberi koban dalam jumlah yang sama (1 XP = 1 koban; **digantikan** `docs/Ekonomi_Koban_atum.md`), dari semua sumber (pelajaran, ulangan, ulangan unit, ujian tahap, huruf, kata, obrolan, surat).
- **Saldo** dihitung, bukan disimpan sebagai angka bebas:
  `saldo = xpTotal + kobanBonus − kobanSpent`
  - `kobanBonus`: koban tambahan dari migrasi (Bagian 8) dan hadiah khusus di masa depan.
  - `kobanSpent`: jumlah harga semua kostum yang dibeli.
- Saldo tidak pernah negatif; tombol Beli mati kalau saldo kurang.
- **Harga:**

| Tingkat | Harga | Kira-kira setara |
| --- | --- | --- |
| Biasa | 150 koban | 10 sesi sempurna (15 XP), sekitar satu unit |
| Spesial | 300 koban | 20 sesi sempurna, sekitar satu tahap |
| Langka | 600 koban | sekitar dua tahap |

  Satu unit penuh memberi sekitar 140 sampai 200 XP, dan seluruh Hiroshima dan Okayama sekitar 8.000 sampai 9.000 XP. Katalog peluncuran (Bagian 9.2) seharga sekitar 6.900 koban, jadi pengguna yang tamat Okayama bisa mengoleksi hampir semuanya. Sistem lama memberi satu kostum tiap sekitar 8 sesi; yang baru sedikit lebih lambat, tetapi pengguna memilih sendiri.

- **Kostum eksklusif** tidak dijual: Samurai tetap hadiah tes awal yang melewati seluruh Tahap 1 Fukuoka (`placementCostumes`), dan langsung masuk koleksi.
- **Kostum kota:** kostum bertema kota (misalnya momiji untuk Hiroshima, persik untuk Okayama) baru muncul di Toko setelah kota itu terbuka, supaya toko ikut bertambah sepanjang perjalanan.

### 6.3 Tampilan koban

- Ikon koban: oval emas (`--color-yama` dengan tepi `--yama-edge`) dengan paw kecil timbul, dibuat dari `pawShape.ts`. Komponen `KobanIcon` di `src/components/app/`.
- Koban **tidak** ditambahkan ke bar statistik atas supaya bar tetap bersih. Saldo tampil di Lemari, Toko, Profil, panel kanan desktop, `FingerDone`, dan ringkasan sesi.
- Hadiah terbang (`RewardFly`) tidak berubah: tetap streak dan XP.

## 7. Lemari dan Toko

### 7.1 Struktur

`/lemari` (dari Profil, tetap ikut tata letak tab dengan Profil menyala) menjadi dua tab:

1. **Punyaku**: kostum yang sudah dimiliki, untuk dipakai atau dilepas.
2. **Toko**: katalog untuk dibeli.

Di bagian atas keduanya: panggung kucingmu (gaya panggung `CatLooks`: biru mizutama, kucing besar di bayangan lantai) yang langsung menampilkan kostum yang sedang dipilih, dan saldo koban di pojok kanan atas panggung.

### 7.2 Toko

- Chip kategori yang bisa digeser: Semua, Hewan, Makanan, Profesi, Musim dan festival, Spesial.
- Petak kostum 3 kolom di HP (4 di wadah selebar 720 px ke atas): gambar kucingmu memakai kostum itu (`Cat` mode wajah tidak dipakai; gambar utuh agar baju terlihat), nama, dan chip harga dengan ikon koban. Petak yang sudah dimiliki diberi centang dan pindah ke akhir daftar. Label "Baru" untuk kostum yang ditambahkan dalam 14 hari terakhir.
- Mengetuk petak memilihnya: panggung langsung memakaikan kostum itu (pratinjau, belum dibeli), dan tombol lengket di bawah berubah jadi **Beli · 300** atau, kalau saldo kurang, tombol mati dengan teks "Kurang 120 koban".
- **Beli** membuka lembar konfirmasi: gambar kostum, "Beli {nama}?", harga, saldo sesudah beli, tombol **Beli** dan **Batal**.
- Setelah beli: layar hadiah kostum (`CostumeReward` yang sudah ada, disesuaikan) dengan tombol **Pakai sekarang** dan **Nanti**. Bunyi `celebrate`.

### 7.3 Punyaku

- Petak yang sama tanpa harga. Kostum yang dipakai bertepi biru dengan label "Dipakai".
- Petak pertama "Tanpa kostum".
- Kalau belum punya kostum: kotak kosong yang ramah dengan tombol "Lihat Toko".

### 7.4 Desktop

Panggung di kiri, pilihan di kanan (container query 720 px, sama seperti `CatLooks`).

## 8. Migrasi pengguna lama

Dijalankan sekali saat state dimuat (`store.ts`), ditandai `closet.migrated = 1`, dan ikut terkirim ke akun lewat sinkron biasa.

1. Hitung kostum yang dimiliki dengan sistem lama (`ownedCostumes` dan `placementCostumes`, dijalankan sebelum kodenya dihapus; simpan hasil fungsinya di langkah migrasi).
2. Untuk tiap kostum lama:
   - Kalau id-nya ada di katalog baru (gambar baru, konsep sama): masuk koleksi gratis.
   - Kalau tidak ada: **pengembalian** sebesar harga tingkat Biasa (150 koban) ke `kobanBonus`.
3. Kostum yang sedang dipakai tetap dipakai kalau masih ada di katalog; kalau tidak, dilepas.
4. Pengguna mendapat saldo awal dari XP total mereka (otomatis dari rumus saldo). Ini disengaja: pengguna lama langsung bisa belanja.
5. Satu kali tampil kartu pemberitahuan di Lemari: "Kostum sekarang dibeli dengan koban. Kostum lamamu sudah dipindah, dan {n} koban dikembalikan."

Preset demo diperbarui: punya beberapa kostum dan saldo yang cukup untuk mencoba membeli.

## 9. Perombakan gambar kostum

### 9.1 Arah gaya

Acuan dari pemilik proyek berupa gambar gaya anime Chiikawa (tudung kucing dengan syal dan cangkir, kostum es krim, raja bermahkota dan berjubah, kakek bertopi dengan kacamata dan tongkat, koki bertopi dan bercelemek). Acuan dipakai untuk **gaya**, bukan untuk ditiru: tidak ada karakter, pola, atau kostum Chiikawa yang disalin. Prinsip yang diambil:

1. **Tudung kigurumi membungkus kepala.** Tudung menutup kepala dan telinga kucing, dengan bukaan wajah bulat besar yang memperlihatkan seluruh wajah, pipi, dan mulut kucing. Tudung punya ciri sendiri (telinga hewan, wajah kecil di atas dahi, krim di atas es krim).
2. **Badan sederhana dan pendek.** Syal, jubah, celemek, atau baju atas pendek. Kaki kecil kucing tetap terlihat di bawah.
3. **Warna pastel rata.** Satu warna dasar dan satu warna aksen per kostum, tanpa gradasi, tanpa bayangan buram, tanpa tekstur. Detail pola (garis celemek, belang syal) dibuat sedikit dan besar.
4. **Garis tepi sama dengan kucing.** Siluet luar 3,6 dengan warna garis maskot; detail di dalam lebih tipis (sekitar 2,4) dan berujung bulat. Jangan menambah garis di antara dua bagian yang warnanya sudah beda.
5. **Properti kecil di tangan** (cangkir, tongkat bintang, tongkat jalan, sendok sayur) menempel di lengan dan ikut bergerak bersama lengan.
6. **Topi di atas kepala** untuk profesi (topi koki, topi kondektur, topi jerami). Telinga kucing boleh mencuat lewat topi seperti telinga kelinci di acuan.
7. **Wajah kucing tidak pernah tertutup**, dan kostum tidak boleh memotong pipi atau mata.

### 9.2 Katalog peluncuran (sekitar 28 kostum, rancangan)

Daftar ini **rancangan**: pemilik proyek mengauditnya di langkah desain (Bagian 9.4) dan boleh menambah, membuang, atau memindah tingkat. Id lama dipakai lagi kalau konsepnya sama, supaya migrasi memindahkannya ke koleksi.

| Kategori | Kostum (id) | Tingkat |
| --- | --- | --- |
| Hewan (tudung kigurumi) | Katak (`katak`), Kelinci (`usagi`), Beruang (`kuma`), Penguin (`pinguin`), Shiba (`shiba`), Panda (`panda`), Rusa (`rusa`) | Biasa |
| Hewan | Rubah ekor sembilan (`kitsune`) | Spesial |
| Makanan | Onigiri (`onigiri`), Taiyaki (`taiyaki`), Dango (`dango`), Persik (`momo`) | Biasa |
| Makanan | Es krim stroberi (`es-krim`, baru), Okonomiyaki (`okonomiyaki`), Ramen (`ramen`) | Spesial |
| Profesi | Koki (`koki`), Dokter (`dokter`), Pelukis (`pelukis`) | Biasa |
| Profesi | Kondektur (`kondektur`, baru), Tukang pos (`tukang-pos`, baru, menyambung dengan Tegami) | Spesial |
| Musim dan festival | Syal musim dingin dengan cangkir hangat (`syal`, baru), Yukata (`yukata`), Happi (`happi`), Sakura (`sakura`), Teru teru bozu (`teru-teru`) | Biasa |
| Spesial | Raja dengan jubah dan tongkat bintang (`raja`), Penyihir (`penyihir`), Tuan bertopi dengan kacamata dan tongkat (`tuan`, baru), Maneki-neko (`maneki`) | Langka |
| Eksklusif | Samurai (`samurai`), hadiah tes awal | Tidak dijual |

Kostum lama di luar daftar ini pensiun dan dikembalikan sebagai koban (Bagian 8). Kostum baru ditambah per batch setelah peluncuran.

Nama dan kalimat tiap kostum ditulis di `t.costumes` (Indonesia dan Inggris), gaya kalimatnya tetap seperti sekarang ("Nasi kepal isi umeboshi. Jangan digigit.").

### 9.3 Aset dan teknis

- Karena hanya ada rig remaja, kostum digambar langsung di koordinat rig remaja (viewBox `-22.9 -43.4 285.7 285.7`), tidak lagi diskalakan.
- Satu berkas per kostum: `src/assets/costume/{id}.svg`. Isinya grup berkelas yang disisipkan `CatRig` ke bagian rig yang sesuai, supaya kostum ikut bergerak:

| Grup | Disisipkan ke | Contoh |
| --- | --- | --- |
| `back` | di belakang `body` | jubah, ekor kostum |
| `body` | di atas `body` | baju, syal, celemek |
| `head` | di dalam `head-move`, di atas kepala | tudung, topi |
| `face-frame` | di atas wajah, di dalam `head-move` | tepi bukaan tudung |
| `prop` | di dalam `arm-r-move` | cangkir, tongkat |

- Atribut di akar SVG: `data-hide-ears="true"` kalau telinga kucing disembunyikan, `data-tier`, `data-category`.
- Warna di dalam berkas aset boleh berupa kode warna (aset gambar, bukan komponen). Garis tepi memakai warna garis maskot yang sama.
- `costumeArt.ts` diganti modul kecil yang memuat berkas aset dan menyisipkannya (pola yang sama dengan rig). Kode `applyHeadband` (pop kombo tanpa kostum), `applyOutfit`, dan `applyHostLook` tetap, cukup disederhanakan untuk rig remaja.
- Pemeriksaan baru (tes domain atau skrip kecil di `check:content`): setiap id di katalog punya berkas aset, berkasnya punya minimal grup `head` atau `body`, dan tidak memakai id SVG yang bentrok.

### 9.4 Alur desain

**Gerbang wajib:** sesi pengode tidak boleh menulis berkas aset untuk kostum yang belum disetujui pemilik proyek, dan tidak boleh mengubah katalog di luar yang disetujui. Kalau persetujuan belum ada, langkah berhenti dan menunggu.

1. Per batch 6 kostum, buat lembar desain di kanvas claude.ai (artifact): kucing remaja asli memakai kostum, tampak diam dan senang, di latar terang dan gelap, plus ukuran petak toko.
2. Pemilik proyek memberi persetujuan atau revisi.
3. Setelah disetujui, gambar dijadikan berkas aset dan dicek di `/gerak-kucing` (semua suasana hati dan gerak: jalan, lambai, bersorak, sedih) untuk memastikan tidak ada bagian yang lepas atau menembus.

Urutan batch: (1) Katak, Kelinci, Onigiri, Koki, Syal, Raja sebagai acuan gaya; (2) sisa Hewan; (3) Makanan; (4) Profesi; (5) Musim dan Spesial.

## 10. Data dan layanan

| Data | Tempat | Catatan |
| --- | --- | --- |
| Kostum dimiliki | `UserDoc.closet.owned: Record<CostumeId, { at: number; price: number; from: 'shop' \| 'legacy' \| 'placement' }>` | |
| Koban dibelanjakan | `UserDoc.closet.spent: number` | Jumlah harga, disimpan supaya tidak dihitung ulang dari harga yang bisa berubah |
| Koban bonus | `UserDoc.closet.bonus: number` | Dari migrasi |
| Penanda migrasi | `UserDoc.closet.migrated: number` | |
| Kostum dipakai | `UserDoc.costume` | Tetap |

- **Supabase:** kolom baru `profiles.closet jsonb not null default '{}'` lewat migrasi `supabase/migrations/2026111x120000_toko_kostum.sql`, tipe di `src/services/supabase/database.ts`, pemetaan di `sync.ts`, dan `tests/e2e/fakeSupabase.ts`. Migrasi wajib diterapkan sebelum deploy.
- **Domain:** `src/domain/closet.ts`: katalog (`CATALOG` berisi id, kategori, tingkat, harga, kota syarat), `balance(stats, closet)`, `canBuy`, `buy`, `migrateLegacy(oldOwned)`. Fungsi murni tanpa React.
- **Layanan:** `progressService.buyCostume(id)` (memeriksa saldo dan kepemilikan, mengembalikan hasil), `setCostume` tetap. Hook `useCloset`, `useKoban`.
- `src/domain/costume.ts`: yang tersisa hanya daftar id dan `placementCostumes`. `STAGE_COSTUMES`, keping, `pieceSessions`, `stagePieces`, `pieceOrder`, `stagePuzzles`, `newPieces`, `costumeShelves`, `ownedCostumes`, `completedBetween` dihapus setelah migrasi memakainya.

### 10.1 Yang dihapus karena puzzle

| Berkas atau bagian | Perubahan |
| --- | --- |
| `CostumePuzzle.tsx`, `PuzzlePop.tsx`, `puzzleShape.ts`, `PuzzleCard` | Dihapus |
| `LessonRoute.tsx` | Tidak lagi menghitung keping dan menampilkan popup keping |
| Ringkasan sesi | Kartu keping hilang; `InviteCard` (ajakan santai) bisa tampil di setiap sesi yang memenuhi syarat |
| `UnitSheet.tsx` (lembar unit) | Siluet kostum tahap dan jumlah keping dihapus |
| `UnitPassed.tsx`, `StageSkipRoute.tsx`, hasil tes awal | Tidak lagi menyebut kostum yang lengkap karena unit dilompati; Samurai tetap |
| `SkipCelebration.tsx` | Hanya Samurai; kostum Tahap 1 yang ikut terbuka dihapus dari rangkaian |
| `/gerak-kucing` (`CatLab`) | Tombol memutar popup keping dihapus; pilihan kostum memakai katalog baru |
| Token `--silhouette` dan token keping | Dihapus kalau tidak dipakai lagi |
| `tests/e2e/costume.spec.ts` | Ditulis ulang untuk toko |

## 11. Urutan kerja

Setiap langkah ditutup dengan `typecheck`, `lint`, `format:check`, `check:content`, `build`, dan `test:e2e`, lalu commit dan tunggu persetujuan.

1. **Kucing tanpa tumbuh** (Bagian 5). Semua kucing remaja, hapus `CatGrew`, Lv, dan rig bentuk lain. Untuk sementara `FingerDone` dan ringkasan menampilkan XP sampai koban ada. *Selesai kalau:* tidak ada lagi impor `catGrowth`, dan semua ukuran di `screens.spec.ts` tetap muat.
2. **Data koban dan koleksi** (Bagian 6 dan 10). `closet.ts`, kolom Supabase, sinkron, migrasi dari kepemilikan lama (Bagian 8), `KobanIcon`, koban di `FingerDone`, ringkasan, Profil, dan panel desktop. Tes domain untuk saldo, beli, dan migrasi.
3. **Hapus puzzle** (Bagian 10.1). Kostum lama tetap tampil dengan gambar lama sampai langkah 6.
4. **Lemari dan Toko** (Bagian 7) memakai gambar lama sebagai pengganti sementara, termasuk kartu pemberitahuan migrasi dan preset demo baru.
5. **Desain kostum** per batch (Bagian 9.4), dikerjakan Opus (O1 di `docs/arsip/Prompt_Opus_atum.md`). Hasilnya berkas SVG final di `src/assets/costume/` yang sudah disetujui pemilik proyek.
6. **Pipeline aset** (Bagian 9.3), batch demi batch, memakai berkas SVG dari langkah 5 tanpa menggambar ulang; `costumeArt.ts` dihapus setelah semua kostum katalog punya aset.
7. **Tes dan dokumen.** `costume.spec.ts` baru (beli dengan saldo cukup, saldo kurang, pakai, lepas, migrasi pengguna lama), `cloud.spec.ts` untuk kolom `closet`, `desktop.spec.ts` untuk Lemari. Perbarui `CLAUDE.md`: hapus bagian kucing tumbuh, keping puzzle, popup keping, dan kostum per tahap; tambahkan koban, Toko, katalog, dan alur desain kostum. Terbitkan ulang artifact pratinjau atum.

## 12. Keputusan yang sudah dikunci (12 November 2026)

1. **Koban** sebagai mata uang terpisah; 1 XP = 1 koban; XP tidak pernah berkurang.
2. **Harga** Biasa 150, Spesial 300, Langka 600.
3. **Kostum kota** baru muncul di Toko setelah kota itu terbuka.
4. **Pengembalian** 150 koban untuk tiap kostum lama yang pensiun.
5. **Katalog** di Bagian 9.2 masih rancangan; daftar dan gambar diaudit pemilik proyek per batch sebelum dikode.
6. **Lencana Anak Kucing** dihapus seluruhnya.
