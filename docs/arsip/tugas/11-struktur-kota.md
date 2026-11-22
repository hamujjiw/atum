# 11. Struktur Kota di aplikasi

## Tujuan

Kota jadi bagian nyata aplikasi: Kota 1 resmi menjadi Fukuoka, ada wadah untuk Kota 2 (Hiroshima) dan seterusnya. Dirilis bersamaan dengan kurikulum baru Kota 1 (tugas 09) supaya pengguna hanya mengalami satu perubahan besar.

## Yang dibuat

1. **Model data kota** di `stages.json` (dibuat generator): daftar kota, tahap per kota, id unit yang tidak bentrok antarkota (mis. `k2-u1`). Menambah kota **tidak boleh** mereset progres.
2. **Layar pilih kota**: kartu per kota (desain dari tugas 10), progres, kota terkunci dengan gambar tiket.
3. **Peta terpisah per kota** dengan gerbang stasiun di ujungnya.
4. **Tes tiket** ke kota berikutnya: sekitar 40 soal dari semua tahap kota itu, banyak soal tanpa bantuan, termasuk mengetik dan cara baca kanji. Lulus 85%, jeda 24 jam kalau gagal. Atau menamatkan semua unit kota sebelumnya.
5. **Animasi pembuka** setiap kota (sekali, saat pertama terbuka): Kota 1 setelah tes penempatan, kota berikutnya setelah tiket didapat. Bisa dilewati, diputar ulang dari layar kota, dan mati di `prefers-reduced-motion`. Pengguna lama melihat animasi Kota 1 sekali setelah fitur ini rilis.
6. **Tab Huruf dan tab Kata** dikelompokkan per kota.
7. **Tes penempatan** bisa menempatkan pengguna di Kota 2 kalau lulus (aturan detail mengikuti `CLAUDE.md` bagian tes penempatan, dengan batas yang aman).
8. **Cap stasiun** di Profil (buku cap), sederhana dulu.

## Catatan

- Rute baru dan perubahan rute dicatat di `CLAUDE.md`.
- Supabase: bentuk jsonb progres mungkin bertambah (kota yang terbuka, cap). Kalau butuh kolom atau migrasi, tulis dulu dan minta persetujuan.

## Kriteria selesai

Pengguna baru dan pengguna lama (data versi sekarang) masuk ke Fukuoka dengan benar, tes e2e mencakup tes tiket dan animasi pembuka, semua layar satu langkah muat di 375 x 660, dan desktop mengikuti tata letak yang ada.
