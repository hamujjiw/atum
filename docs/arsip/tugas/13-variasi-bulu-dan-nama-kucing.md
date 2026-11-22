# 13. Variasi bulu dan warna mata per karakter, plus nama kucing

## Tujuan

Pengguna bisa membuat kucingnya terasa milik sendiri: memilih salah satu dari 4 karakter, lalu varian bulu dan warna matanya, dan memberi nama. Ini nilai jual utama atum.

## Pendekatan

Variasi dibuat **per karakter**, dengan mempertahankan bentuk dan corak khas masing-masing (garis Atum, totol Ace, bercak Mochi). Yang berubah adalah palet warnanya. Karena itu tidak perlu rig baru.

1. **Inventaris warna rig** di `src/assets/cat/rig/{maskot}-{bentuk}.svg`: kumpulkan semua warna isian, garis, dan gradien (`fill`, `stroke`, `stop-color`) per karakter, lalu kelompokkan per peran (bulu utama, bulu gelap atau corak, moncong dan perut, telinga dalam, mata, garis tepi).
2. **Palet varian** di domain baru (mis. `src/domain/catLook.ts`): untuk setiap karakter, 3–5 varian bulu dan 3 warna mata. Contoh:
   - Atum: abu bergaris (asli), cokelat bergaris, hitam bergaris samar,
   - Miko: oranye (asli), krem, cokelat muda,
   - Ace: amber bertotol (asli), perak bertotol, salju,
   - Mochi: putih belang hitam (asli), putih belang oranye (kembang telon), putih belang abu.

   Warna mata misalnya kuning emas, hijau, dan biru. Semua warna diambil dari token baru di `tokens.css` (bukan kode warna langsung di komponen).
3. **Penerapan** di `CatRig`: ganti warna saat SVG disisipkan (pemetaan warna asli ke varian), sebelum id diberi awalan. Pastikan kostum, pakaian obrolan, ikat kepala, mode gelap, dan semua 5 bentuk tetap benar.
4. **Data pengguna:** `UserDoc` bertambah `catLook` (varian bulu, warna mata) dan `catName`. Lewat `progressService` atau layanan pengguna, ikut sinkron ke Supabase (`profiles`). Kalau butuh kolom baru, tulis migrasi dan minta persetujuan.
5. **UI:**
   - Adopsi di `/kenalan`: setelah memilih karakter, pilih varian bulu, warna mata, dan nama (selesai di bawah 60 detik, muat di 375 x 660, bisa dilewati dengan bawaan).
   - Lemari atau Profil: bisa mengubah varian dan nama kapan saja.
   - Nama kucing dipakai di teks yang sekarang menyebut nama maskot untuk kucing pengguna.
6. **Halaman `/gerak-kucing`** bisa meninjau semua varian.

## Kriteria selesai

Semua kombinasi karakter x varian x bentuk x kostum tampil benar (tinjau di `/gerak-kucing`), pengguna lama otomatis memakai varian asli, tes e2e adopsi diperbarui, dan teks baru ada di `id.ts` dan `en.ts`.
