> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: PRD_Kostum_Set_atum.md dan Keputusan bagian 5.

# PRD Kostum v2: Tangan di Samping dan Aksesori Tiga Tempat

> **Bagian 3 sampai 5 diganti** `docs/PRD_Kostum_Set_atum.md` (13 November 2026): kostum kembali satu set (kepala dan badan), tempat tangan dihapus. Bagian 2 (tangan di samping) tetap berlaku.

Status: **siap dieksekusi**, diputuskan 13 November 2026. Dokumen ini **menggantikan** bagian berikut di `docs/arsip/PRD_Kostum_atum.md`: Bagian 7 (Lemari dan Toko, sebagian), Bagian 8 butir 2 (pemetaan kostum lama), Bagian 9 (perombakan gambar), dan Bagian 11 langkah 5 dan 6. Bagian lain (kucing tanpa tumbuh, koban, harga per tingkat, kolom `closet`) tetap berlaku dan sudah dikerjakan (K1 sampai K4).

## 1. Keputusan

1. **Tangan kucing dipindah ke samping badan**, pendek dan membulat, mencuat sedikit ke luar dari bawah kepala, dan ikut jadi bagian siluet (acuan proporsi: karakter gaya Chiikawa, tanpa menyalin bentuknya). Dikerjakan sebelum aksesori apa pun digambar.
2. **Kostum satu set dihapus.** Penggantinya **aksesori di tiga tempat** yang bisa dipadukan: **kepala**, **badan**, dan **tangan**. Tidak ada kigurumi (tudung sampai badan). Alasannya: pengguna membuat kucingnya sendiri (corak, warna, mata), dan aksesori kecil tidak menutupi kucing buatannya.
3. **24 barang dijual di peluncuran**, ditambah satu barang eksklusif (kabuto, hadiah tes awal).
4. Harga tetap per tingkat: Biasa 150, Spesial 300, Langka 600 koban.
5. Perubahan K2 sampai K4 **belum pernah dideploy**, jadi bentuk data dan migrasinya boleh diubah tanpa menjaga data produksi apa pun.

## 2. Tangan di samping (langkah A1)

### Bentuk

- **Sudah dikerjakan (A1, commit `1f040ce`), pilihan A dipilih pemilik proyek.** Lengan tonjolan bulat sepanjang 20 satuan rig (pangkal 17, telapak 18), miring 38 derajat keluar, pangkal di (77,181) dan (163,181) tepat di bawah tepi kepala. Saat bersorak dan melambai lengan diangkat hampir mendatar (58 derajat), karena kepala lebih lebar dari badan. Corak lengan mengikuti corak bulu (belang, tutul, dua warna, tuksedo, kembang).
- Lengan **di luar siluet badan**: garis tepinya bagian dari siluet luar, digambar di lapisan `ol` seperti kepala dan badan. Garis antara lengan dan badan tidak ada.
- Perut dan corak dada sekarang terlihat penuh, tidak tertutup tangan.
- Berlaku untuk keempat rig: `src/assets/cat/rig/{atum,miko,ace,mochi}-remaja.svg`.

### Gerak

Semua gerak lengan di `src/components/ui/CatRig.module.css` dinilai ulang dengan titik putar baru (`--o-arm-l`, `--o-arm-r` di atribut `style` akar SVG) dan sudut angkat (`--arm-up-l`, `--arm-up-r`):

- **Diam**: lengan di samping, sedikit bergoyang ikut napas.
- **Bersorak**: kedua lengan terangkat ke atas samping kepala, tetap terlihat (tidak masuk ke belakang kepala).
- **Melambai**: lengan kanan terangkat dan bergoyang.
- **Jalan**: lengan berayun bergantian.
- **Sedih, tidur, senang**: lengan turun dan sedikit ke dalam.

### Yang ikut disesuaikan

| Bagian | Berkas |
| --- | --- |
| Corak bulu pengguna di lengan | `src/components/ui/coatArt.ts` |
| Pakaian obrolan dan penampilan tuan rumah | `applyOutfit`, `HOST_ART`, `applyHostLook` di `src/components/ui/costumeArt.ts` |
| Ikat kepala pop kombo | `applyHeadband` (tidak menyentuh lengan, cukup dicek) |
| Ukuran kucing di lembar umpan balik, pop kombo, layar penanda | cek tangan tidak terpotong |
| Animasi tiba dan obrolan (`walk`, `wave`) | cek di `/gerak-kucing` |

### Alur

1. Opus membuat lembar pilihan di artifact: tiga bentuk lengan untuk Atum remaja (sudut, panjang, ketebalan), masing-masing dalam diam, bersorak, melambai, jalan, dengan corak belang macan dan putih polos.
2. Pilot memilih satu (pemilik proyek boleh membatalkan).
3. Opus menerapkannya ke keempat rig, menyesuaikan CSS dan berkas di tabel, memeriksa semua suasana hati dan gerak di `/gerak-kucing` lewat tangkapan layar, menjalankan `screens.spec.ts`, lalu commit.

## 3. Aksesori tiga tempat (langkah A2: data dan Lemari)

### Data

- `closet.owned` tetap: kunci id barang.
- **Yang dipakai** disimpan di `closet.wear: { head?: ItemId; body?: ItemId; hand?: ItemId }`. Kolom `profiles.costume` tidak dipakai lagi oleh kode baru (dibiarkan di database, ditulis `null`).
- `src/domain/costume.ts` dan `closet.ts`: `CostumeId` diganti `ItemId`, katalog per barang punya `slot: 'head' | 'body' | 'hand'`, `tier`, `available`, dan `city?`. Kategori lama (hewan, makanan, dan seterusnya) dihapus; Toko memfilter per tempat.
- `progressService.setCostume` diganti `setWear(slot, id | null)`.
- **Migrasi kepemilikan lama** (`store.migrate`, belum pernah berjalan di produksi): semua kostum set lama dikembalikan 150 koban per kostum; Samurai lama diganti barang eksklusif `kabuto`. `closet.migrated` dinaikkan supaya migrasi versi K2 yang sudah berjalan di perangkat pengembang ikut diulang.
- `CatRig` menyisipkan sampai tiga aksesori (urutan lapisan di Bagian 4). Tanpa aksesori kepala, pop kombo tetap memakai ikat kepala (`applyHeadband`).

### Lemari

- Tab **Punyaku** dan **Toko** tetap, panggung kucing tetap.
- Di bawah tab: chip **Kepala**, **Badan**, **Tangan**. Petak menampilkan barang itu dipakai kucingmu bersama barang lain yang sedang dipakai, jadi pengguna langsung melihat paduannya.
- Di Punyaku, tiap tempat punya petak pertama "Tanpa" untuk melepas. Barang yang dipakai bertepi biru.
- Di Toko, mengetuk barang memakaikannya di panggung sebagai pratinjau (tanpa membeli); tombol lengket **Beli · 150** atau "Kurang N koban".

## 4. Katalog peluncuran (24 barang + 1 eksklusif)

| Tempat | Barang (id) | Tingkat |
| --- | --- | --- |
| Kepala | Topi kondektur berlambang paw (`topi-kondektur`), Topi jerami berpita (`topi-jerami`), Baret pelukis (`baret`), Beanie rajut berpompom (`beanie`), Topi koki (`topi-koki`), Mahkota bunga sakura (`mahkota-sakura`) | Biasa |
| Kepala | Topi detektif (`topi-detektif`), Topi penyihir (`topi-penyihir`) | Spesial |
| Kepala | Mahkota emas (`mahkota`) | Langka |
| Kepala | Kabuto samurai (`kabuto`) | Eksklusif, hadiah tes awal |
| Badan | Celemek kafe (`celemek`), Syal rajut (`syal`), Kerah pelaut (`kerah-pelaut`), Happi festival (`happi`) | Biasa |
| Badan | Jas hujan kuning (`jas-hujan`), Rompi detektif (`rompi-detektif`), Haori pendek (`haori`) | Spesial |
| Badan | Jubah kerajaan (`jubah`) | Langka |
| Tangan | Cangkir hangat (`cangkir`), Onigiri (`onigiri`), Tusuk dango (`dango`), Kipas uchiwa (`uchiwa`), Surat (`surat`) | Biasa |
| Tangan | Payung wagasa (`wagasa`) | Spesial |
| Tangan | Tongkat bintang (`tongkat-bintang`) | Langka |

Total harga barang yang dijual 5.850 koban: bisa dikoleksi semua menjelang tamat Okayama. Barang baru ditambah per batch setelah peluncuran.

Nama dan kalimat tiap barang di `t.costumes` (id dan en), gayanya tetap ("Nasi kepal isi umeboshi. Jangan digigit.").

### Aturan gambar barang

- Digambar di koordinat rig remaja **setelah langkah A1** (tangan baru).
- Garis siluet 3,6 dengan warna garis maskot, detail dalam sekitar 2,4, warna pastel rata, tanpa gradasi dan bayangan buram.
- **Kepala**: duduk di atas kepala, di dalam `head-move`. Boleh menyembunyikan telinga hanya kalau bentuknya memang menutup telinga (`data-hide-ears`), misalnya beanie. Topi lain memperlihatkan telinga di sampingnya atau mencuat lewatnya.
- **Badan**: pendek, di atas `body`, tidak menutup wajah, dan menyisakan sebagian besar perut atau corak dada. Jubah boleh punya bagian `back` di belakang badan.
- **Tangan**: dipegang di tangan kanan, di dalam `arm-r-move`, di depan telapak, sehingga ikut semua gerak lengan.
- Kelas grup aksesori diberi awalan `acc-` (misalnya `acc-head`), bukan nama bagian rig, supaya animasi CSS rig tidak berjalan dua kali.
- Setiap barang dicek dipadukan dengan minimal dua barang dari tempat lain: tidak boleh bertabrakan (topi penyihir dengan payung, jubah dengan syal).

## 5. Urutan kerja

| Langkah | Model | Isi | Selesai kalau |
| --- | --- | --- | --- |
| A1 | Opus | Tangan di samping (Bagian 2) | Keempat rig dan semua gerak benar di `/gerak-kucing`, `screens.spec.ts` lulus |
| A2 | Sonnet | Data tiga tempat, migrasi, Lemari, Toko (Bagian 3) dengan gambar sementara sederhana per tempat | Tes domain, `costume.spec.ts`, `desktop.spec.ts`, `cloud.spec.ts` lulus |
| A3 | Opus | Gambar 25 barang dalam tiga batch (kepala, badan, tangan), lembar desain per batch, lalu berkas `src/assets/costume/<id>.svg` | Pilot menyetujui tiap batch; tiap barang dicek dipadukan |
| A4 | Sonnet | Menyambungkan aset A3, menghapus kode kostum set lama di `costumeArt.ts`, memperbarui `docs/Keputusan_atum.md` | Tes kostum lulus, tidak ada lagi kode kostum set |

A1 harus selesai sebelum A3. A2 boleh sebelum atau sesudah A1.
