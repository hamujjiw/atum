# PRD Kostum v3: Kostum Satu Set dan Toko yang Menonjol

Status: **sudah live**. Dokumen ini ditulis 13 November 2026 sebagai rancangan, dan sekarang dipakai sebagai acuan gambar kostum: **Bagian 4.1 (gaya), 4.2 (lapisan dan koordinat), dan 4.7 (sambungan pundak dan lengan)** masih dirujuk kode dan `tools/costume-check`.

Yang sudah berubah sejak ditulis:

- Katalog tumbuh dari 16 menjadi 39 set. Daftar yang berlaku ada di `CATALOG` (`src/domain/closet.ts`), jumlah koban di `docs/Ekonomi_Koban_atum.md`, dan aturan yang berlaku di `docs/Keputusan_atum.md` bagian 5.
- Larangan kostum yang membungkus badan (Bagian 1 nomor 4) tidak berlaku lagi untuk kostum event: pemilik menyukai kostum hoodie bertudung, asal wajah kucing tetap terlihat.
- `CLOSET_VERSION` sekarang 4, dan Lemari punya tiga tab (Punyaku, Toko, Event).
- Bagian 4.3 sampai 4.6 adalah riwayat pilihan gaya, dan Bagian 7 daftar kerja yang sudah selesai.

Rancangan yang digantikan: `docs/arsip/PRD_Kostum_Aksesori_atum.md`. Lembar gaya: https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8

## 1. Keputusan pemilik proyek

1. **Kostum dijual dan dipakai sebagai satu set**, satu set per kucing: **topi sungguhan dan baju penuh berlengan** yang serasi. Riwayat: putaran pertama punya pakaian badan seadanya (rompi, kerah tipis, celemek kecil) dan ditolak; Revisi 1 tanpa baju juga tidak dipilih. Jawaban pemilik atas Revisi 1: topi gaya A diterima kecuali bando dan ikat kepala, dan baju harus ada dengan desain yang niat, "jangan pelit-pelit".
2. **Set ditentukan per tema** dan dipilih yang orang ingin koleksi. Semuanya **lucu dan gemes**, tidak kaku, tanpa sudut runcing (Bagian 4.6).
3. **Tanpa bando, ikat kepala, atau hiasan yang dijepit di samping kepala** (hachimaki, topeng di sisi kepala, mahkota bunga): semuanya diganti topi sungguhan.
4. **Bukan kigurumi.** Tidak ada kostum yang membungkus kepala sampai badan (onigiri, katak, kelinci). Corak, warna, dan mata kucing buatan pengguna harus tetap terlihat.
5. **Tempat tangan dihapus seluruhnya.** Tidak ada cangkir, payung, tongkat, atau barang lain di tangan.
6. **Gambar sementara A2 ditolak** (kaku, sisi runcing, warna jelek, terlalu banyak elemen, pilihan biasa). Aturan gaya baru di Bagian 4.
7. **Toko harus lebih menonjol**: ikon toko di pojok kanan atas bar statistik dengan angka koban (Bagian 5).
8. Perubahan K2 sampai A2 **belum pernah dideploy**, jadi bentuk data dan migrasinya boleh diubah tanpa menjaga data produksi.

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

## 3. Katalog usulan (15 tema dijual dan 1 eksklusif)

Set ditentukan per tema dan dikurasi supaya semuanya menarik untuk dibeli. Dibuang dari daftar sebelumnya karena kurang gemes atau kaku: Detektif, Pilot, Pelukis, Hakama wisuda, Onsen, Rajut (digabung ke Musim Dingin), dan formal kerja biasa (diganti Kerja Mungil). Tema bertanda * sudah digambar di lembar gaya.

Nama set adalah nama tampilannya; isi set menjadi kalimat di `t.costumes` (id dan en) dengan gaya lama ("Jas kebesaran dan dasi bulat. Rapat pertama: tidur siang.").

| Id | Tema | Topi | Baju | Tingkat | Harga |
| --- | --- | --- | --- | --- | --- |
| `kerja` | Kerja Mungil* | Topi bowler mungil | Jas kebesaran berkerah bulat, kemeja, dasi bulat, kancing besar, saku berpaw | Biasa | 150 |
| `kondektur` | Kondektur Shinkansen* | Topi kondektur putih berlencana | Jas biru berkerah bulat putih, kancing emas, garis kereta di kelim, tiket di saku | Biasa | 150 |
| `ramen` | Koki Ramen | Topi koki pendek bulat | Baju koki dan celemek bermotif naruto | Biasa | 150 |
| `sekolah` | Seragam Sekolah | Baret sekolah | Sailor berkerah lebar dan pita besar | Biasa | 150 |
| `piyama` | Piyama Bintang | Topi tidur berpompom terkulai | Piyama motif bintang dan bulan, kancing besar | Biasa | 150 |
| `pelaut` | Pelaut | Topi pelaut | Baju pelaut berkerah bergaris dan pita | Biasa | 150 |
| `kimono` | Kimono* | Topi bundar berhias bunga | Kimono sakura, kerah silang, obi dan tali bersimpul | Spesial | 300 |
| `ninja` | Ninja* | Topi tudung bulat bersimpul samping (wajah dan telinga terbuka) | Baju silang, syal berkibar, sabuk | Spesial | 300 |
| `yukata` | Yukata Festival | Topi jerami festival berbunga | Yukata pendek dan happi mizutama | Spesial | 300 |
| `dingin` | Musim Dingin | Topi rajut berpompom, telinga lewat lubang | Mantel menggembung, syal, kancing kayu | Spesial | 300 |
| `parfait` | Parfait | Baret stroberi | Baju krim berenda kue dan taburan warna (baju, bukan kigurumi) | Spesial | 300 |
| `penyihir` | Penyihir Mungil | Topi penyihir terkulai berujung bola | Jubah pendek berbintang, kerah bulat | Spesial | 300 |
| `peri` | Peri* | Mahkota bunga | Gaun kelopak, kerah kelopak, sayap bulat terkulai (lapisan belakang) | Langka | 600 |
| `kerajaan` | Kerajaan | Mahkota bulat berbola | Baju pangeran berselempang dan jubah pendek berbulu | Langka | 600 |
| `bulan` | Bulan dan Bintang | Topi bulan sabit bulat | Jubah malam bertabur bintang | Langka | 600 |
| `samurai` | Samurai* | Kabuto bulat dengan sabit berujung bola | Kimono kotak, kerah silang, obi, lambang di dada | Eksklusif, hadiah tes awal | tidak dijual |

- Total yang dijual 4.500 koban (6 x 150, 6 x 300, 3 x 600). Lebih sedikit dari 5.850 di v2 karena satu set lebih banyak gambar daripada satu barang; set baru ditambah per kota (`city`), misalnya satu set Hiroshima dan satu set Okayama, setelah peluncuran.
- Set dengan `city` baru muncul di Toko setelah kotanya terbuka (aturan lama `inShop`); sebelum itu tampil sebagai petak terkunci "Buka di kotanya".
- Urutan di Toko: Biasa, Spesial, Langka, lalu set kota; di Punyaku: yang dipakai dulu, lalu urutan beli.
- Kalau pemilik memilih set dari lembar gaya yang namanya belum ada di tabel ini, tabel diubah di A5 (id belum pernah dipakai, jadi aman).

## 4. Aturan gambar

Berlaku untuk semua arah gaya; arah yang dipilih menambah aturannya sendiri (Bagian 4.3).

### 4.1 Gaya

- **Membulat**: semua sudut dan ujung dibulatkan (`stroke-linejoin` dan `stroke-linecap` round, sudut lancip diganti lengkung). Mahkota dan tanduk pun berujung bola.
- **Garis luar** sama dengan maskot: warna garis rig (`#4B4146`, dibaca dari garis kepala rig) dan tebal 3,6 satuan rig; detail dalam 2,4. Tanpa gradasi, bayangan buram, atau filter.
- **Warna pastel rata** dari palet atum (tint dari `ai`, `yama`, `beni`, `matcha`, dan warna tahap). Satu set memakai paling banyak tiga warna isian ditambah garis.
- **Topi sederhana, baju lengkap**: topi satu atau dua bentuk ditambah paling banyak satu detail. Baju dibuat niat (Bagian 4.5): badan penuh, lengan baju, kerah, kancing atau tali, saku, kelim, motif kain; tetap rapi, detail terkecil sekitar 3 satuan rig supaya terbaca di 96 px.
- **Siluet jelas** di 96 px (petak Toko) dan di ukuran besar: set dikenali dari topi dan warna bajunya.
- Aset final berupa SVG dengan warna hex (seperti rig), jadi aturan token CSS tidak berlaku di dalam berkas aset; warnanya dicatat di bagian atas berkas.

### 4.2 Lapisan dan koordinat

Digambar di koordinat rig remaja (kepala 43,8 sampai 196,2 x 56 sampai 178; badan 74 sampai 166 x 160 sampai 220, terlihat mulai y 178; corak dada elips pusat (120, 199) jari-jari 23 x 14,3), lalu diskalakan ke kepala dan badan tiap rig seperti `applyAccessories` sekarang. Keempat rig remaja (`atum`, `miko`, `ace`, `mochi`) memakai geometri yang sama, jadi skala 1 untuk semuanya; skala tetap dihitung supaya rig lain tidak rusak.

| Lapisan | Tempat di rig | Kelas | Catatan |
| --- | --- | --- | --- |
| Kepala | Akhir `head-move` (isian), di atas wajah | `set-head` | Ikut semua gerak kepala. Telinga tetap terlihat; `hideEars` tidak dipakai. Boleh menutup sebagian pangkal telinga. |
| Badan baju dan lengan baju | Akhir grup `body` isian, **sesudah** `arm-l` dan `arm-r` (di atas lengan) | `set-body` | Badan baju satu bentuk membulat dengan gembung bahu r 11 di titik putar (satu garis tepi 3,6), detail dipotong bentuk itu (`clipPath`), lalu tabung lengan baju dalam salinan grup gerak lengan yang ikut berputar. Path dan aturan lengkap di Bagian 4.7. |

| Belakang (opsional) | Anak pertama `whole`, sebelum `ol` | `set-back body` | Hanya untuk sayap Peri dan sejenisnya: membulat atau terkulai, di samping badan, tidak menutup badan. |

Lapisan `set-neck` (Revisi 1) tidak dipakai. Satu berkas aset per set berisi grup `head`, `body` (badan baju, gembung bahu, dan tabung lengan baju dalam salinan grup gerak lengan, Bagian 4.7), dan opsional `back`; `setArt.ts` menyisipkan `body` di akhir grup `body` rig, sesudah kedua lengan.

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

### 4.5 Revisi 2: topi dan baju penuh

Arah yang sedang dikejar. Enam set di lembar gaya, dengan empat pose bergerak (diam, bersorak, melambai, jalan) untuk mengecek lengan baju, di Atum loreng abu dan Miko oranye, 96 px dan besar, terang dan gelap:

| Set | Topi | Baju | Warna | Motif |
| --- | --- | --- | --- | --- |
| 1A Koki | Topi koki | Jas koki berkancing ganda, kerah mandarin, empat kancing, garis tumpuk depan | krem, persik | polos |
| 1B Koki | Topi koki | Kemeja bergaris, celemek penuh dengan saku dan tali pinggang, kerah kemeja | biru langit, krem, persik | garis |
| 2 Kondektur | Topi kondektur | Jas seragam, kerah lebar, kemeja putih dan dasi, kancing emas, saku berpenutup, garis kelim emas, manset bergaris emas | biru, biru tua, mentega | polos |
| 3 Pelaut | Topi pelaut | Baju putih, kerah pelaut lebar bergaris, pita koral, kelim biru, manset biru bergaris | putih, biru, koral | garis tepi |
| 4 Matsuri | Topi jerami festival berpita dan bunga (pengganti hachimaki) | Happi dengan pita kerah depan, kaos dalam putih, obi dan simpul | asagi, momo, putih | mizutama |
| 5 Penyihir Bintang | Topi penyihir | Jubah pendek, kerah bulat putih dengan bros, tiga bintang, kelim mentega | lila, putih, mentega | bintang |
| 6 Samurai | Kabuto kecil | Kimono pendek kerah silang putih, obi mentega, lambang keluarga di dada | kaki, putih, mentega | kotak (ichimatsu) |

Koki ditampilkan dalam dua potongan (1A rapi dan sederhana, 1B lebih ramai) supaya pemilik memilih tingkat detail yang dipakai untuk semua set. Contoh jawaban: "1B, set 2 dan 4 pas, Pelaut kurang ramai".

Catatan gambar dari lembar gaya:

- Bagian badan yang terlihat hanya sekitar 30 satuan tinggi (y 178 sampai 212), jadi kerah dan kancing harus besar dan sedikit; saku dan jahitan halus hilang di 96 px.
- Lengan baju menutup sebagian besar lengan nub; hanya ujung telapak yang memperlihatkan corak. Pemilik bisa minta manset lebih pendek kalau corak lengan ingin terlihat.
- Gerak tidak perlu diubah: badan baju ikut grup `body`, lengan baju ikut grup lengan.

### 4.6 Revisi 2 per tema, gaya gemes

Arah yang sedang dikejar (menggantikan 4.5, yang tetap ada sebagai riwayat). Enam tema pertama di lembar gaya: Kimono, Samurai, Peri, Kerja Mungil, Ninja, Kondektur Shinkansen, dalam pose diam, bersorak, melambai, dan jalan di Atum loreng abu dan Miko oranye, 96 px dan besar, terang dan gelap.

Bahasa visual gemes (berlaku untuk semua tema):

- Proporsi chibi: baju sedikit kebesaran dan menggembung, kelim dan kerah membulat seperti bantal, lengan baju menggembung.
- **Tidak ada sudut tajam atau garis lurus panjang yang kaku**, termasuk ujung topi (topi penyihir terkulai berujung bola, sabit kabuto berujung bola) dan sayap (bulat atau terkulai).
- Kancing bulat besar (jari-jari sekitar 3,6), detail kecil lucu: paw di saku, bintang mungil, bunga, tiket.
- Pastel ceria, dua sampai tiga warna per tema ditambah garis. Boleh satu sampai dua sorotan putih lembut (elips putih rata, opasitas sekitar 0,55, tanpa blur) di topi dan lengan.
- Wajah, pipi merona, telinga, ekor, dan kaki tetap terlihat. Topi tidak menutup wajah atau telinga; tidak ada bando, ikat kepala, atau topeng.

Contoh jawaban pemilik: "T1, T3, T6 pas; Ninja kurang gemes".

### 4.7 Sambungan pundak dan lengan baju (wajib untuk semua set)

Riwayat singkat: versi 4 dan 5 (kain di grup lengan dengan garis sendiri) bergerigi di frame tengah animasi; versi 6 dan 7 (lengan baju statis) rapi tapi terasa seperti tempelan; versi 8 menipiskan garis dalam (opsi A dipilih pemilik). **Versi 9 (Revisi 7) adalah aturan final:**

1. **Lengan baju dua bagian.**
   - (a) **Gembung bahu statis**: lingkaran berjari-jari 12 yang berpusat tepat di titik putar (77,181) dan (163,181), bagian dari siluet badan baju (satu path, satu garis tepi 3,6). Pangkal dan sisinya (Revisi 11): `M90 171 C86 169.5 81.5 169 77 169 C70.4 169 65 174.4 65 181 A12 12 0 0 0 66.12 186.07 Q67 188 69.58 188.42` lalu sisi badan sesuai varian (butir 5); sisi kanan cerminan di x 120.
   - (b) **Tabung lengan baju yang ikut berputar**, digambar **di atas** badan baju (akhir `set-body`) di dalam salinan grup gerak lengan: `<g class="arm-l"><g class="arm-l-move"><g transform="translate(77 181) rotate(38) scale(-1 1)">…</g></g></g>` dan padanannya untuk `arm-r` (`translate(163 181) rotate(-38)`). Karena kelasnya sama dengan rig, CSS rig memutarnya persis seperti lengan; karena berada di luar grup lengan asli, tidak berputar dua kali. Pangkal tabung adalah lingkaran berjari-jari 10 di titik putar, jadi rotasi tidak mengubah bentuk pangkal dan pangkal selalu di dalam gembung bahu: tidak ada celah di sudut mana pun.
2. **Bentuk tabung gemes, tanpa sisi lurus**: menggembung lalu menyempit ke manset dan **pendek** (ujung di 12,4 dari titik putar, Revisi 9) supaya telapak terlihat penuh, path `M-10.5 0 C-10.5 -5.8 -5.8 -10 0 -10 C5.8 -10 10.5 -5.8 10.5 0 C11.6 3.5 11.2 7.5 8.8 10.4 Q8.3 12.4 6 12.4 H-6 Q-8.3 12.4 -8.8 10.4 C-11.2 7.5 -11.6 3.5 -10.5 0 Z` (koordinat lengan, sumbu ke arah telapak). Warna dan motif sama dengan badan baju.
3. **Garis: teknik lapisan seperti rig (Revisi 10, wajib).** `set-body` disusun berurutan:
   - `set-ol`: semua garis tebal 7,2 (dua kali tebal yang terlihat, kelas `olx`): siluet badan baju, dan di dalam salinan grup gerak lengan, salinan garis lengan rig (`data-arm-ol`) serta garis tabung;
   - topeng `mk` (path siluet badan baju dan tabung dengan `class="mk" fill="none"`, dipakai pemeriksaan otomatis);
   - isian badan baju dan detailnya (dipotong siluet), lalu jahitan tipis;
   - di dalam salinan grup gerak lengan: salinan isian lengan rig (`data-arm`, warna dan corak bulu pengguna) lalu isian tabung, manset, dan sorotan.
   Salinan lengan diisi saat dirakit dari grup lengan rig (`fillArms` di lembar gaya; di aplikasi di `setArt.ts`). Hasilnya garis tebal hanya terlihat di siluet gabungan; tidak ada garis tepi tabung yang menimpa badan baju, dan telapak tidak tertimpa garis baju. **Isian tidak boleh punya garis tepi sendiri** (versi 11 gagal karena garis tepi tabung 3,6 menimpa badan baju dan isian dasar baju masih membawa garis tepi lama).
4. **Lengan berbulu**: grup lengan rig tetap di bawah `set-body`. Yang terlihat hanya telapak bercorak yang menyembul penuh dari manset (sumbu 12,4 sampai 20 dari titik putar), tidak tertindih.
5. **Siluet badan baju (Revisi 9).** Versi 10 (sisi lurus di x 65 sampai 175, kelim rata di y 214 sampai 217) ditolak: di pose diam dan jalan bajunya jadi balok seperti rok lebar. Aturannya sekarang:
   - Siluet **mengikuti badan bulat kucing**, meruncing lembut ke kelim yang melengkung, tidak mengembang dan tanpa garis lurus panjang. Lebar maksimum tidak melebihi pipi kucing; sisi badan sekitar x 68 sampai 70 (dan cerminannya), sedikit di luar siluet bulu supaya bulu sisi badan tertutup.
   - **Ketiak ditutup lengan baju**, bukan badan yang melebar: gembung bahu r 12 dan pangkal tabung r 10 di titik putar.
   - Ada **lekuk** di titik temu gembung bahu dan sisi badan, tepat di lingkaran jahitan (69.58,188.42) (Revisi 11), dan jahitan lengan melingkari bahu (butir 7), jadi lengan baju terbaca sebagai lengan yang menggantung di sisi badan.
   - Dua varian sisi dan kelim, **menunggu pilihan pemilik** (lembar gaya Revisi 9 dengan kucing tanpa baju sebagai pembanding; contoh memakai V1):
     - **V1 lonceng ramping**: `C68.5 195 68 203 70 207 Q74 214 86 215 Q120 218 154 215 Q166 214 170 207 C172 203 171.5 195 170.42 188.42`.
     - **V2 telur lebih penuh**: `C67 196 66.5 205 70 209 Q77 216 90 216 Q120 219 150 216 Q163 216 170 209 C173.5 205 173 196 170.42 188.42`.
   - Detail depan tidak bertumpuk; kerah besar dan detail berlapis dihindari (Peri: kerah kelopak dihapus).
6. **Satu kain (Revisi 8, wajib).** Tabung lengan baju dan gembung bahu memakai warna dan motif yang **sama** dengan badan baju, seperti satu kain. Manset hanya beda nada halus dari warna baju (misalnya `#9EB3F0` di atas `#A9BCF5`, `#DCC3A8` di atas `#E8D2BC`), tanpa motif, tidak boleh warna kontras. Detail kontras (kerah, dasi, kancing, saku, pita, lambang) hanya di bagian depan badan. Sabuk atau obi yang melingkar di pinggang boleh, karena di bawah ketiak. Kondektur Shinkansen menjadi acuan gaya.
7. **Garis dalam (opsi A, final) dan jahitan bahu (Revisi 12).** Siluet 3,6 warna garis maskot; garis dalam yang hanya jahitan memakai 1,4 warna tua keluarga baju (misalnya `#C7A584` krem, `#8FA6E6` biru), `stroke-linecap` round. **Jahitan bahu** adalah satu busur pendek ala raglan dari bawah kepala melengkung turun di sisi dalam bahu ke lekuk ketiak, berhenti tepat di siluet: `M86 172 Q80.5 185.5 69.58 188.42` (kiri) dan cerminannya di x 120 `M154 172 Q159.5 185.5 170.42 188.42` (kanan), kelas `seam`, digambar paling akhir di `set-body` (statis). Lekuk ketiak siluet ada di (69.58,188.42) dan cerminannya. Riwayat: versi 12 (lengkung bebas yang tertutup tabung di ketiak) tampak terputus; versi 13 (lingkaran penuh r 10,5) tampak seperti tambalan bundar.
   **Lengan bulu rig disembunyikan saat memakai set** (`hideArms`: isian dan garis lengan rig dikosongkan sesudah disalin). Hanya **telapak** yang terlihat: salinan isian dan garis lengan rig (warna dan corak bulu pengguna) di dalam grup tabung yang berputar, dipotong mulai y 11,6 di koordinat lengan (`clipPath` persegi), tepat di ujung manset (manset sampai y 12,4). Dengan begitu tidak ada bulu lengan yang bisa mengintip di antara lengan baju dan badan.
   **Satu kain tanpa retakan**: tabung dipotong di luar lingkaran r 9,6 di titik putar (`clip-rule="evenodd"`), jadi menumpuk ke gembung bahu r 12 dengan isian warna dasar yang sama persis dan tanpa garis di pangkalnya; tidak ada celah di lekuk ketiak. Motif tabung **tidak ikut berputar**: tabung hanya berisi warna dasar, lalu satu lapisan motif dalam koordinat badan (pola sama dengan badan baju, misalnya titik 11 jari-jari 2 dan kotak 12) digambar di atas tabung dan ditopengi bentuk tabung tanpa manset lewat `<mask>` berisi salinan grup gerak lengan (ikut animasi CSS rig). Manset beda nada dengan jahitan melengkung 1,4 (`M-10 10.6 Q0 12.2 10 10.6`). Sorotan kecil 2,2 x 1,3 opasitas 0,45. Isian kain dasar badan baju dan tabung diberi kelas `kain` untuk cek retakan.
8. **Pemeriksaan otomatis (wajib A5).** `node tools/costume-check/check.mjs <sets.json> [folder]` (contoh masukan: `tools/costume-check/contoh-set.json`; set dengan `fill: true` dan `hideArms: true`). Skrip memakai CSS rig asli (`CatRig.module.css`) dan menghentikan semua animasi lewat Web Animations API tiap 50 ms sepanjang satu siklus: diam 9 s (napas dan gerak diam per kucing, termasuk Atum mengepal), jalan 0,56 s, bersorak 1,5 s, melambai 1,2 s, untuk tiap set dan kucing (`CATS`, bawaan atum dan miko). Tiap frame dirender dalam enam varian:
   - **garis**: garis maskot (`.ol`) dan garis tepi baju (`.olx` atau garis 3,6 warna garis maskot di `set-body`) magenta; piksel magenta di dalam topeng siluet baju yang dikikis 2 px (`ERODE`) harus nol;
   - **bulu**: isian bulu badan, lengan, salinan lengan, dan ekor hijau; piksel hijau di seluruh topeng **tanpa kikis** (`ERODE_FUR`, bawaan 0) harus nol;
   - **topeng**: `.mk` (badan baju dan tabung) putih, dikurangi telapak yang menyembul;
   - **retakan**: hanya isian kain dasar (`.kain`) dalam satu warna rata; piksel lain di dalam topeng (kikis 1 px) berarti celah atau garis rambut antarbagian dan harus nol;
   - **jahitan** (diam dan jalan, `SEAM_MOODS`): `.seam` sian, garis siluet dan kepala merah; per sisi tepat satu komponen terhubung, menyentuh siluet (merah dalam 2 px), dan di frame pertama kiri-kanan cerminan (selisih di bawah 25 persen);
   - **polos**, untuk menyimpan potongan frame yang gagal.
   Skrip keluar dengan kode 2 kalau ada yang gagal. Angka sebelum dan sesudah tiap revisi ada di lembar gaya (Revisi 10 sampai 12).
9. **Verifikasi visual per frame (wajib A5).** Animasi CSS yang sama dengan panggung dihentikan tiap 50 ms sepanjang satu siklus (melambai 0,68 s, jalan 0,56 s, bersorak 0,75 s; `animation-play-state: paused` dengan `animation-delay` negatif), perbesaran pundak (`viewBox` 50 158 56 56 dan 134 158 56 56), keenam tema, dua kucing, terang dan gelap. Cek khusus frame bersudut terbesar (melambai fase -0,34 s, bersorak fase 0 dan -0,375 s, jalan fase -0,28 s) dan **area ketiak** (`viewBox` 56 172 44 44 dan 140 172 44 44): tidak ada celah, garis yang memotong lengan baju, atau bulu di atas pundak, di sisi badan, atau di ketiak, dan telapak tetap terlihat. Lembar gaya menampilkan varian siluet, perbandingan versi 10 dan 11, strip frame, dan tangkapan layar seluruh kucing di diam dan jalan per tema. Tangkapan layar seluruh kucing di diam dan jalan juga wajib, karena dua pose itu paling sering terlihat.

Struktur aset per set: grup `head`, `body` (lapisan garis, badan baju dengan gembung bahu, dua salinan grup gerak lengan berisi telapak dan tabung, lapisan motif bertopeng, jahitan), dan opsional `back`. Saat dirakit, salinan lengan rig diisi lalu lengan rig asli dikosongkan (`hideArms`).

Catatan rig (belum diubah): saat melambai, lengan kanan yang terangkat sebagian masuk ke belakang pipi karena lengan ada di grup `body` di bawah kepala. Usulan tanpa mengubah kucing tanpa kostum: (a) di pose melambai saja, sudut angkat diturunkan dari 58 ke sekitar 40 derajat dengan ayunan yang sama, lewat variabel baru `--arm-wave-r` yang nilainya bawaan sama dengan `--arm-up-r`; atau (b) salinan grup `arm-r` di atas kepala yang hanya tampil saat `data-mood='wave'`. Pilihan (a) lebih ringan; keduanya perlu dicek di `/gerak-kucing` di langkah tersendiri.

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
| A3 ✓ | Opus | Dokumen ini dan lembar gaya (putaran pertama, Revisi 1, Revisi 2 per tema) | Pemilik menyetujui tema | |
| A4 ✓ | Sonnet | Data set, migrasi versi 3, Lemari dan Toko tanpa chip tempat, `ShopButton` di HP dan desktop, titik merah dan pantulan, item Toko di menu samping; gambar set sementara diambil dari contoh tema di lembar gaya (`THEMES`), termasuk lengan baju dan sayap (`src/components/ui/setArt.ts`), tempat tangan dan `accessoryArt.ts` dihapus | Tes domain (`closet`, migrasi, saldo), `costume.spec.ts`, `desktop.spec.ts`, `cloud.spec.ts`, `screens.spec.ts` lulus; `Keputusan_atum.md` bagian 5 dan 10 diperbarui | Persetujuan Revisi 2 dari pemilik |
| A5 | Opus | Menggambar semua set di arah terpilih ke `src/assets/costume/<id>.svg` (grup `head`, `body`, `sleeve` di satu berkas), lembar desain per batch (Biasa, lalu Spesial dan Langka), memeriksa keempat rig dalam semua suasana hati di `/gerak-kucing`, lalu menyambungkan aset dan menghapus kode kostum set lama di `costumeArt.ts` | Pemilik menyetujui tiap batch; `screens.spec.ts` dan `costume.spec.ts` lulus | A4 dan pilihan gaya |

A4 boleh jalan sebelum gambar final ada karena bentuk data tidak bergantung pada gambar. A4 mengambil gambar dari contoh lembar gaya (`art.js` di artifact) hanya untuk set yang sudah digambar; set lain memakai gambar contoh terdekat sampai A5.

### Prompt A4 (Sonnet)

> Langkah A4 proyek atum. Baca `CLAUDE.md`, `docs/PRD_Kostum_Set_atum.md` (seluruhnya), dan `docs/Keputusan_atum.md` bagian 5. Pemilik menyetujui tema [ISI] dari Revisi 2 per tema (Bagian 4.6) dengan catatan [ISI]. Kerjakan Bagian 2 (data dan migrasi versi 3), Bagian 5 (`ShopButton`, titik merah, pantulan, item Toko di menu samping, `?tab=toko`), dan Bagian 6 (Lemari dan Toko model set). Gambar set sementara di `src/components/ui/setArt.ts` disalin dari contoh tema (`THEMES`: `head`, `body` disisipkan sesudah kedua lengan, berisi tabung lengan baju dalam salinan grup gerak lengan, `back` opsional; ikuti Bagian 4.7) di lembar gaya https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8 (baca lewat Artifact `read`). Hapus tempat tangan, `accessoryArt.ts`, dan chip tempat. Teks baru di `id.ts` dan `en.ts`. Perbarui `Keputusan_atum.md` bagian 5 dan 10. Jalankan typecheck, lint, format:check, check:content, build, lalu `costume.spec.ts`, `desktop.spec.ts`, `cloud.spec.ts`, `screens.spec.ts`. Commit tanpa nama model, gabung ke branch default, terbitkan ulang pratinjau artifact.

### Prompt A5 (Opus)

> Langkah A5 proyek atum. Baca `CLAUDE.md`, `docs/PRD_Kostum_Set_atum.md` Bagian 3, 4, dan 7, dan lembar gaya https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8. Tema yang disetujui [ISI], catatan pemilik [ISI]. Gambar semua set di Bagian 3 dalam dua batch (Biasa; Spesial, Langka, dan Samurai) di rig remaja asli keempat maskot dan dua corak pengguna (loreng abu dan satu warna terang), dengan topi dan baju penuh berlengan sesuai Bagian 4.2, 4.6 (gaya gemes), dan 4.7 (sambungan pundak, termasuk verifikasi per frame tiap 50 ms), pose diam, bersorak, melambai, dan jalan, 96 px dan besar, terang dan gelap, sebagai artifact untuk persetujuan. Setelah disetujui, tulis `src/assets/costume/<id>.svg`, sambungkan di `setArt.ts`, hapus kode kostum set lama di `costumeArt.ts` (sisakan `applyOutfit`, `applyHostLook`, `applyHeadband`), periksa `/gerak-kucing`, jalankan `screens.spec.ts` dan `costume.spec.ts`, perbarui Keputusan bagian 5, commit, dan gabung.
