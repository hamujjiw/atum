# PRD Kostum v3: Kostum Satu Set dan Toko yang Menonjol

Status: **menunggu pilihan gaya dari pemilik proyek**, ditulis 13 November 2026 (langkah A3), direvisi hari yang sama setelah pemilik menolak bagian badan (Revisi 1, Bagian 4.4). **Keputusan final antara Varian 1 dan Varian 2 menunggu pemilik.** Dokumen ini **menggantikan** `docs/PRD_Kostum_Aksesori_atum.md` (PRD Kostum v2) Bagian 3 sampai 5: aksesori tiga tempat, katalog 25 barang, dan urutan A3 sampai A4. Bagian 2 v2 (tangan di samping, langkah A1) tetap berlaku dan sudah dikerjakan. Dari `docs/PRD_Kostum_atum.md` tetap berlaku: kucing tanpa tumbuh, koban (1 XP = 1 koban), harga per tingkat, dan kolom `closet`.

Lembar gaya untuk dipilih: https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8

## 1. Keputusan pemilik proyek

1. **Kostum dijual dan dipakai sebagai satu set**, satu set per kucing. Semula set berisi hiasan kepala dan pakaian badan; setelah lembar gaya pertama pemilik menolak semua pakaian badan (jaket, rompi, celemek, jubah, kerah besar). Set sekarang berisi hiasan kepala dan **paling banyak satu aksen leher kecil** (Varian 2) atau **hiasan kepala saja** (Varian 1); pilihan menunggu pemilik.
2. **Bukan kigurumi.** Tidak ada kostum yang membungkus kepala sampai badan (onigiri, katak, kelinci). Corak, warna, dan mata kucing buatan pengguna harus tetap terlihat.
3. **Tempat tangan dihapus seluruhnya.** Tidak ada cangkir, payung, tongkat, atau barang lain di tangan.
4. **Gambar sementara A2 ditolak** (kaku, sisi runcing, warna jelek, terlalu banyak elemen, pilihan biasa). Aturan gaya baru di Bagian 4.
5. **Toko harus lebih menonjol**: ikon toko di pojok kanan atas bar statistik dengan angka koban (Bagian 5).
6. Perubahan K2 sampai A2 **belum pernah dideploy**, jadi bentuk data dan migrasinya boleh diubah tanpa menjaga data produksi.

## 2. Model data

### Bentuk baru

```ts
// src/domain/costume.ts
export const SETS = ['koki', 'kondektur', 'onsen', ...] as const   // Bagian 3
export type SetId = (typeof SETS)[number]

// src/domain/closet.ts
interface CatalogEntry { id: SetId; tier: ItemTier; available: boolean; city?: string }
interface Closet {
  owned: Partial<Record<SetId, OwnedItem>>   // OwnedItem tetap { at, price, from }
  wear?: SetId                                // satu set, kosong berarti tanpa kostum
  spent: number
  bonus: number
  migrated: number                            // CLOSET_VERSION = 3
  seen?: number                               // kartu pemberitahuan Lemari sudah dibaca
  shopNudged?: number                         // 1: ikon toko sudah memantul (Bagian 5)
  shopSeen?: number                           // 1: Toko sudah dibuka sejak titik merah muncul
}
```

- `Slot`, `SLOTS`, `ItemId`, `ITEMS`, dan `Wear` dihapus. `CatalogEntry` tidak punya `slot`.
- `setWear(closet, slot, id)` diganti `setWear(closet, id: SetId | null)`; `progressService.setWear(slot, id)` diganti `progressService.setWear(id)`. `buyItem` menjadi `buySet` (atau tetap `buyItem` dengan tipe `SetId`, pilih yang lebih kecil diff-nya).
- `useWear` mengembalikan `SetId | null`; `CatRig` menerima `wear?: SetId | null`.
- `normalizeCloset` membuang id yang bukan `SetId`, dan `wear` hanya diterima kalau set itu dimiliki.
- Kolom `profiles.closet` tetap jsonb; **tidak ada migrasi SQL**. Kolom `profiles.costume` tetap tidak dipakai.

### Migrasi (`CLOSET_VERSION` 2 ke 3)

Berjalan di `store.migrate` untuk data lokal dan data akun, seperti migrasi versi 2:

| Data lama | Jadi |
| --- | --- |
| Lemari versi 0 atau 1 (kostum set K2, sistem keping) | Jalur `migrateLegacy` yang sudah ada: tiap kostum lama dikembalikan 150 koban; Samurai lama menjadi set `samurai` (bukan lagi `kabuto`) |
| Lemari versi 2, barang `kabuto` (dari tes awal atau Samurai lama) | Set `samurai` dimiliki dengan `from` dan `at` yang sama, harga 0 |
| Lemari versi 2, barang lain yang dibeli (`from: 'shop'`) | Dikembalikan penuh: `bonus += owned[id].price` (harga yang benar-benar dibayar, bukan harga katalog). `spent` tidak diubah, supaya riwayat belanja tetap utuh |
| `wear.head === 'kabuto'` | `wear = 'samurai'` |
| `wear` lain | Dikosongkan |

- Kalau ada pengembalian, kartu pemberitahuan Lemari tampil sekali lagi (`seen` dihapus) dengan teks baru: "Barang lama ditukar jadi koban. Sekarang kostumnya satu set." Jumlah koban yang kembali ditampilkan.
- `grantPlacement` memberi set `samurai`.
- Saldo tidak boleh turun karena migrasi: tes domain memeriksa `balance` sebelum dan sesudah sama atau lebih besar.

## 3. Katalog usulan (15 dijual dan 1 eksklusif)

> Kolom Badan di bawah berasal dari putaran pertama dan **tidak dipakai lagi**. Kalau Varian 2 dipilih, tiap set mendapat satu aksen leher (contoh di Bagian 4.4); kalau Varian 1, kolom itu dihapus. Set Raja tidak lagi punya jubah belakang.

Nama set adalah nama tampilannya; isi set menjadi kalimat di `t.costumes` (id dan en) dengan gaya lama ("Topi koki dan celemek. Masakan pertama: nasi telur.").

| Id | Set | Kepala | Badan | Tingkat | Harga |
| --- | --- | --- | --- | --- | --- |
| `koki` | Koki | Topi koki | Celemek pinggang | Biasa | 150 |
| `kondektur` | Kondektur | Topi kondektur berlambang paw | Dasi kupu-kupu | Biasa | 150 |
| `onsen` | Onsen | Handuk lipat | Yukata pendek dan obi | Biasa | 150 |
| `pelaut` | Pelaut | Topi pelaut | Kerah pelaut berpita | Biasa | 150 |
| `rajut` | Rajut | Beanie berpompom, telinga mencuat lewat lubang | Syal rajut | Biasa | 150 |
| `matsuri` | Matsuri | Hachimaki | Happi | Biasa | 150 |
| `pelukis` | Pelukis | Baret | Syal pita | Biasa | 150 |
| `hujan` | Hari Hujan | Topi hujan | Ponco pendek | Spesial | 300 |
| `detektif` | Detektif | Topi pemburu | Jubah bahu | Spesial | 300 |
| `pilot` | Pilot | Topi pilot dengan kacamata di dahi | Syal terbang | Spesial | 300 |
| `hanami` | Hanami | Mahkota sakura | Haori pendek | Spesial | 300 |
| `penyihir` | Penyihir Bintang | Topi penyihir | Jubah bahu berbintang | Spesial | 300 |
| `raja` | Raja | Mahkota | Kerah bulu dan jubah belakang | Langka | 600 |
| `kitsune` | Kitsune Matsuri | Topeng rubah di sisi kepala | Kerah syal | Langka | 600 |
| `naga` | Naga Tahun Baru | Tanduk naga bulat | Kerah sisik | Langka | 600 |
| `samurai` | Samurai | Kabuto kecil | Jinbaori | Eksklusif, hadiah tes awal | tidak dijual |

- Total yang dijual 4.350 koban (7 x 150, 5 x 300, 3 x 600). Lebih sedikit dari 5.850 di v2 karena satu set lebih banyak gambar daripada satu barang; set baru ditambah per kota (`city`), misalnya satu set Hiroshima dan satu set Okayama, setelah peluncuran.
- Set dengan `city` baru muncul di Toko setelah kotanya terbuka (aturan lama `inShop`); sebelum itu tampil sebagai petak terkunci "Buka di kotanya".
- Urutan di Toko: Biasa, Spesial, Langka, lalu set kota; di Punyaku: yang dipakai dulu, lalu urutan beli.
- Kalau pemilik memilih set dari lembar gaya yang namanya belum ada di tabel ini, tabel diubah di A5 (id belum pernah dipakai, jadi aman).

## 4. Aturan gambar

Berlaku untuk semua arah gaya; arah yang dipilih menambah aturannya sendiri (Bagian 4.3).

### 4.1 Gaya

- **Membulat**: semua sudut dan ujung dibulatkan (`stroke-linejoin` dan `stroke-linecap` round, sudut lancip diganti lengkung). Mahkota dan tanduk pun berujung bola.
- **Garis luar** sama dengan maskot: warna garis rig (`#4B4146`, dibaca dari garis kepala rig) dan tebal 3,6 satuan rig; detail dalam 2,4. Tanpa gradasi, bayangan buram, atau filter.
- **Warna pastel rata** dari palet atum (tint dari `ai`, `yama`, `beni`, `matcha`, dan warna tahap). Satu set memakai paling banyak tiga warna isian ditambah garis.
- **Elemen sesedikit mungkin**: kepala satu atau dua bentuk ditambah paling banyak satu detail; badan satu atau dua bentuk ditambah paling banyak satu detail.
- **Siluet jelas** di 96 px (petak Toko) dan di ukuran besar: set harus dikenali dari siluet kepalanya saja.
- Aset final berupa SVG dengan warna hex (seperti rig), jadi aturan token CSS tidak berlaku di dalam berkas aset; warnanya dicatat di bagian atas berkas.

### 4.2 Lapisan dan koordinat

Digambar di koordinat rig remaja (kepala 43,8 sampai 196,2 x 56 sampai 178; badan 74 sampai 166 x 160 sampai 220, terlihat mulai y 178; corak dada elips pusat (120, 199) jari-jari 23 x 14,3), lalu diskalakan ke kepala dan badan tiap rig seperti `applyAccessories` sekarang. Keempat rig remaja (`atum`, `miko`, `ace`, `mochi`) memakai geometri yang sama, jadi skala 1 untuk semuanya; skala tetap dihitung supaya rig lain tidak rusak.

| Lapisan | Tempat di rig | Kelas | Catatan |
| --- | --- | --- | --- |
| Kepala | Akhir `head-move` (isian), di atas wajah | `set-head` | Ikut semua gerak kepala. Telinga tetap terlihat; `hideEars` tidak dipakai. Boleh menutup sebagian pangkal telinga. |
| Leher (opsional, hanya Varian 2) | Di grup `body` isian, sesudah corak dada dan sebelum `arm-l`, tanpa `clipPath` | `set-neck` | Satu aksen kecil tepat di bawah dagu, di dalam kotak x 84 sampai 156, y 176 sampai 200 (bagian di atas y 178 tertutup kepala). Tidak menutup lebih dari sepertiga atas corak dada; tanpa lengan baju dan tanpa kain di badan. |

Lapisan `set-body` (pakaian badan) dan `set-back` (jubah) dari putaran pertama **dihapus**.

- Pop kombo memakai ikat kepala hanya kalau kucing tidak memakai set.
- Pakaian obrolan dan penampilan tuan rumah tetap menggantikan set.
- Kotak wajah (`data-face-box`) dipertinggi kalau topi melewati batas atasnya (aturan lama).

### 4.3 Arah gaya di lembar gaya

| Arah | Nama | Ciri | Contoh set |
| --- | --- | --- | --- |
| A | Mochi Gembul | Besar dan empuk, topi duduk di tengah di antara telinga, nyaris tanpa detail, pastel hangat (krem, mentega, persik, lila, mawar) | A1 Koki, A2 Onsen, A3 Penyihir Bintang, A4 Raja (dengan jubah belakang) |
| B | Mini Rapi | Topi mungil miring 12 sampai 20 derajat di satu sisi seperti jepit boneka, badan cukup kerah atau dasi di leher, pastel sejuk (biru langit, aqua, putih, aksen mentega dan koral) | B1 Koki, B2 Kondektur, B3 Pelaut, B4 Kitsune Matsuri |
| C | Kain Mizutama | Ukuran sedang, kain dua nada bermotif titik mizutama, pakaian terbuka di depan, pastel dari warna tahap (asagi, momo, kaki, mentega) | C1 Koki, C2 Matsuri, C3 Hari Hujan, C4 Samurai |

Ketiga arah ini adalah **putaran pertama** dan ditolak pemilik karena bagian badannya; disimpan di lembar gaya (bagian lipat) sebagai acuan bentuk topi.

Koki ada di ketiga arah supaya bisa dibandingkan langsung. Pemilik menjawab dengan arah dan nomor set ("Arah B, set B2 dan B4"); campuran juga boleh. Pilihan dicatat di sini sebelum A5 dimulai.

### 4.4 Revisi 1: tanpa baju

Enam set yang sama (1 Koki, 2 Kondektur, 3 Pelaut, 4 Matsuri, 5 Penyihir Bintang, 6 Samurai) digambar dalam dua varian berdampingan, dengan topi gaya arah A (di tengah kepala, membulat, pastel hangat) yang sedikit diperkecil:

| Set | Varian 1 | Varian 2: aksen leher |
| --- | --- | --- |
| Koki | Topi koki | Bandana segitiga kecil persik |
| Kondektur | Topi kondektur biru | Dasi kupu biru, simpul mentega |
| Pelaut | Topi pelaut putih bergaris biru | Pita koral |
| Matsuri | Hachimaki merah muda | Kalung lonceng mentega |
| Penyihir Bintang | Topi penyihir lila berbintang | Syal tipis lila |
| Samurai | Kabuto kecil bersabit | Tali dengan lambang bulat kecil |

Pemilik menjawab misalnya "Varian 2, set 1, 2, dan 4". **Belum diputuskan.** Catatan untuk A5: aksen leher sebagian tertutup dagu, jadi di ukuran 96 px bandana dan syal tipis nyaris tak terlihat; dasi kupu, pita, dan lonceng paling terbaca. Kalau Varian 2 dipilih, aksen digambar sedikit lebih rendah (pusat sekitar y 188).

## 5. Ikon Toko dan pemberitahuannya

### Bentuk

- **Kedai kecil dengan noren**: atap membulat, noren tiga lembar dengan titik putih kecil, meja kayu di bawahnya, garis tebal seperti ikon bar lain, 26 px seperti ikon streak dan XP. Lembar gaya punya dua warna: **T1 atap dan noren biru (usulan)** dan T2 atap mentega dengan noren merah. Warna diambil dari token (`--color-primary`, `--ai-300`, `--color-done-soft`, `--cha` dan seterusnya).
- Di sebelahnya **angka koban** dengan warna `--color-done-text`, format angka sama dengan XP.
- Satu tombol (`<button>` atau `Link` ke `/lemari?tab=toko`), area ketuk minimal 44 x 44, label "Toko, 865 koban" (dan ", ada set baru yang bisa dibeli" saat titik merah tampil). Komponen baru `ShopButton` di `src/components/app/`.

### Tempat

- **HP (di bawah 1024 px)**: `StatsBar`, paling kanan di `statGroup`, sesudah XP. Urutan: kucing di kiri, lalu cincin target, streak, XP, toko. Diuji muat di 360 px dengan XP dan koban empat digit; kalau sesak, jarak antarstat dikecilkan, bukan menghapus cincin.
- **Desktop (1024 px ke atas)**: bar atas HP tersembunyi; tombol yang sama ada di `StatRow` paling atas panel kanan (`DesktopRail`), sesudah XP. Menu samping (`DesktopNav`) mendapat item **Toko** sesudah Profil dengan ikon yang sama dan titik merah yang sama. Angka koban di kartu kucing panel kanan dihapus karena sudah ada di `StatRow`.
- Tab bar bawah **tidak berubah**.
- `/lemari` menerima `?tab=toko` untuk membuka tab Toko langsung.

### Titik merah dan pantulan

- Syarat: saldo koban **pertama kali** mencapai harga set termurah yang tersedia di Toko dan belum dimiliki (`cheapestBuyable` di `closet.ts`), dan `closet.shopSeen` belum 1.
- Saat syarat pertama kali terpenuhi: ikon **memantul sekali** (`shop-hop`, sekitar 700 ms, squash dan stretch), lalu `closet.shopNudged = 1` supaya tidak diulang. Kalau saat itu ada hadiah XP yang sedang terbang (`useRewardHold`), pantulan menunggu sampai hadiah mendarat.
- **Titik merah** 10 px `--color-error` dengan cincin warna latar, di pojok kanan atas ikon, tampil selama syarat terpenuhi dan `shopSeen` belum 1. Membuka tab Toko di `/lemari` mengisi `closet.shopSeen = 1`; titik hilang dan tidak kembali.
- Pengguna lama yang saat migrasi sudah punya saldo cukup langsung mendapat titik merah dan pantulan sekali.
- Pantulan mati di `prefers-reduced-motion` (titik merah tetap). Didaftarkan di `docs/Keputusan_atum.md` bagian 10 (Pengecualian gerak) karena lebih dari 250 ms.

## 6. Lemari dan Toko

- **Chip tempat (Kepala, Badan, Tangan) dihapus.** Tab Punyaku dan Toko tetap, panggung kucing tetap.
- **Petak set**: kucingmu memakai set utuh (seluruh tubuh, bukan wajah), nama set, lalu status: harga dengan ikon koban, harga dan tingkat untuk Spesial dan Langka ("300 · Spesial"), "Dipakai", atau "Punya". Harga yang belum terjangkau berwarna `--color-locked-ink`. Kisi tiga kolom di HP (petak sekitar 96 px), lebih banyak kolom di desktop. Petak set kota yang belum terbuka bergaris putus-putus dengan gembok dan "Buka di kotanya".
- **Punyaku**: petak pertama "Tanpa kostum", lalu set yang dimiliki. Set yang dipakai bertepi biru. Ketuk untuk memakai.
- **Toko**: ketuk petak memakaikan set di panggung sebagai pratinjau (tanpa membeli), panggung menampilkan "Mencoba: Koki"; tombol lengket "Beli · 150", "Pakai" (sudah punya), atau "Kurang N koban" (nonaktif). Lalu lembar konfirmasi dan `CostumeReward` seperti sekarang.
- Kucing di panggung Toko bersorak saat set baru dibeli.
- Kartu pemberitahuan migrasi (Bagian 2) tampil di atas tab sekali.

## 7. Langkah lanjutan

| Langkah | Model | Isi | Selesai kalau | Butuh dulu |
| --- | --- | --- | --- | --- |
| A3 ✓ | Opus | Dokumen ini dan lembar gaya (putaran pertama dan Revisi 1) | Pemilik memilih varian dan set | |
| A4 | Sonnet | Data set, migrasi versi 3, Lemari dan Toko tanpa chip tempat, `ShopButton` di HP dan desktop, titik merah dan pantulan, item Toko di menu samping; gambar set sementara diambil dari contoh Revisi 1 di lembar gaya (`src/components/ui/setArt.ts`), tempat tangan dan `accessoryArt.ts` dihapus | Tes domain (`closet`, migrasi, saldo), `costume.spec.ts`, `desktop.spec.ts`, `cloud.spec.ts`, `screens.spec.ts` lulus; `Keputusan_atum.md` bagian 5 dan 10 diperbarui | Pilihan varian dari pemilik |
| A5 | Opus | Menggambar semua set di arah terpilih ke `src/assets/costume/<id>.svg` (lapisan `head`, `body`, `back` sebagai grup berkelas di satu berkas), lembar desain per batch (Biasa, lalu Spesial dan Langka), memeriksa keempat rig dalam semua suasana hati di `/gerak-kucing`, lalu menyambungkan aset dan menghapus kode kostum set lama di `costumeArt.ts` | Pemilik menyetujui tiap batch; `screens.spec.ts` dan `costume.spec.ts` lulus | A4 dan pilihan gaya |

A4 boleh jalan sebelum gambar final ada karena bentuk data tidak bergantung pada gambar. A4 mengambil gambar dari contoh lembar gaya (`art.js` di artifact) hanya untuk set yang sudah digambar; set lain memakai gambar contoh terdekat sampai A5.

### Prompt A4 (Sonnet)

> Langkah A4 proyek atum. Baca `CLAUDE.md`, `docs/PRD_Kostum_Set_atum.md` (seluruhnya), dan `docs/Keputusan_atum.md` bagian 5. Pemilik memilih varian [ISI: 1 kepala saja, atau 2 kepala dan aksen leher], set [ISI]. Kerjakan Bagian 2 (data dan migrasi versi 3), Bagian 5 (`ShopButton`, titik merah, pantulan, item Toko di menu samping, `?tab=toko`), dan Bagian 6 (Lemari dan Toko model set). Gambar set sementara di `src/components/ui/setArt.ts` disalin dari contoh Revisi 1 (`REV_HEAD`, `REV_NECK`) di lembar gaya https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8 (baca lewat Artifact `read`). Hapus tempat tangan, `accessoryArt.ts`, dan chip tempat. Teks baru di `id.ts` dan `en.ts`. Perbarui `Keputusan_atum.md` bagian 5 dan 10. Jalankan typecheck, lint, format:check, check:content, build, lalu `costume.spec.ts`, `desktop.spec.ts`, `cloud.spec.ts`, `screens.spec.ts`. Commit tanpa nama model, gabung ke branch default, terbitkan ulang pratinjau artifact.

### Prompt A5 (Opus)

> Langkah A5 proyek atum. Baca `CLAUDE.md`, `docs/PRD_Kostum_Set_atum.md` Bagian 3, 4, dan 7, dan lembar gaya https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8. Varian terpilih [ISI]. Gambar semua set di Bagian 3 dalam dua batch (Biasa; Spesial, Langka, dan Samurai) di rig remaja asli keempat maskot dan dua corak pengguna (loreng abu dan satu warna terang), tanpa pakaian badan, pose diam dan bersorak, 96 px dan besar, terang dan gelap, sebagai artifact untuk persetujuan. Setelah disetujui, tulis `src/assets/costume/<id>.svg`, sambungkan di `setArt.ts`, hapus kode kostum set lama di `costumeArt.ts` (sisakan `applyOutfit`, `applyHostLook`, `applyHeadband`), periksa `/gerak-kucing`, jalankan `screens.spec.ts` dan `costume.spec.ts`, perbarui Keputusan bagian 5, commit, dan gabung.
