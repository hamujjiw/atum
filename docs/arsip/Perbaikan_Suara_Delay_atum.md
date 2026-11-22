# Perbaikan suara terlambat atau tidak bunyi (langkah B1)

Laporan pemilik proyek dari HP: suara sering terlambat atau tidak bunyi, terutama di tab Kata. Dokumen ini mencatat dugaan awal, cara mengukurnya, akar masalah yang terbukti, dan perbaikannya.

## Cara mengukur

Playwright (Chromium HP 390 x 844 dengan sentuhan) dengan jaringan diperlambat lewat CDP: latensi 150 ms, unduh 1,6 Mbps (sekitar 4G biasa). `AudioBufferSourceNode.prototype.start` dan `speechSynthesis.speak` dibungkus untuk mencatat waktu bunyi mulai, lalu dihitung selisihnya dari ketukan. Byte suara dihitung dari `content-length` setiap respons `voice-*`. Angka di bawah sudah termasuk sekitar 60 ms waktu Playwright sendiri untuk mengetuk dan membaca hasil.

| Ukuran | Sebelum | Sesudah |
| --- | --- | --- |
| Tab Kata, ketuk kata sampai bunyi (6 kata) | 223 sampai 253 ms | 65 sampai 76 ms |
| Pelajari kata, unduhan suara 8 detik pertama | sekitar 2,5 MB (paket utuh dari banyak unit) | sekitar 0,07 MB |
| Pelajaran di peta, unduhan suara 8 detik pertama | sekitar 6,9 MB | sekitar 0,19 MB |

Di HP sungguhan latensinya biasanya lebih besar dari 150 ms, jadi jeda sebelum perbaikan terasa 300 sampai 600 ms per ketukan.

## Dugaan dan hasilnya

1. **Tab Kata tidak memanggil preload.** Terbukti. `WordBoard` hanya memanggil `audioService.play` saat diketuk, jadi setiap ketukan menunggu satu permintaan HTTP Range (satu kali pulang pergi jaringan) ditambah decode sebelum bunyi. Hal yang sama terjadi di tab Huruf (papan huruf dan lembar detail) dan daftar "Kosakata kamu" di Ulangan.
2. **Paket per tahap besar.** Terbukti, dan ini penyebab utama jeda di sesi. `preloadVoice` lama mengunduh paket utuh (1,5 sampai 2,5 MB per unit) untuk setiap paket yang disentuh sesi. Kata di tab Kata tersebar di sekitar 40 paket, jadi satu sesi Pelajari kata atau Latihan kata mengunduh berpuluh megabita berurutan, dan klip yang sedang diputar lewat Range harus berebut koneksi dengan unduhan itu. Pelajaran biasa juga mengunduh paket unitnya utuh walaupun sesinya hanya memakai sebagian klip. Selain itu preload lama mencari klip dengan teks mentah, tanpa `plainOf`/`kanaOf`, pembicara, atau klip huruf, jadi sebagian klip yang benar-benar diputar tidak ikut diunduh lebih awal.
3. **AudioContext di iOS Safari belum di-resume pada ketukan pertama.** Sebagian terbukti. Pembuka audio hanya dipasang di `pointerdown`, padahal untuk sentuhan browser baru menganggapnya gesture yang sah di `pointerup`, `touchend`, atau `click` (HTML: activation-triggering events). Jadi pembuka itu tidak pernah berhasil di HP; suara baru menyala karena `play()` memanggil `resume()` di dalam `click`. Di iPhone, Web Audio kadang baru benar-benar menyala setelah ada bunyi yang dimulai di dalam gesture, sehingga ketukan pertama bisa diam.
4. **Kata tanpa klip jatuh ke suara perangkat.** Tidak terbukti untuk tab Kata. Semua 226 kata di `stages.json` punya klip. Empat kata satu suku kata (木 き, 手 て, 目 め, せ) memang tidak punya rekaman kata, tapi diputar lewat klip hurufnya (`moraLetter`), bukan suara perangkat. `check:content` masih memperingatkan 165 teks tanpa klip, semuanya kalimat surat di `content/letters.json` (Tegami), bukan kata. Itu bagian pekerjaan surat dan perlu `npm run voice` di langkah surat, jadi tidak direkam di sini.
5. **Klip satu suku kata.** Tidak bermasalah: diputar dari paket huruf (paket 300) dan sekarang ikut diunduh lebih awal.

## Perbaikan

- `voicePack.ts`: preload mengambil **klip**, bukan paket. Setiap klip diambil lewat HTTP Range sesuai urutan soal atau urutan kata, paling banyak empat sekaligus, lalu byte-nya disimpan (`bytes`) dan dipakai bersama oleh preload dan pemutar, jadi klip yang diketuk saat preload masih berjalan tidak diunduh dua kali. Kalau yang diminta sedikitnya 40% isi satu paket (misalnya semua huruf hiragana di tab Huruf), paketnya diunduh utuh dalam satu permintaan. Permintaan Range pertama menguji dukungan server; yang lain menunggu hasilnya, supaya server yang mengabaikan Range tidak mengirim paket utuh berkali-kali.
- `audioService.ts`: satu fungsi `clipFor` menentukan klip yang diputar (rekaman kata, `plainOf`/`kanaOf`, suara kucing, atau klip huruf), dipakai `play` dan `preload`. `preload` menerima teks atau `{ text, speaker }`.
- Preload dipanggil di tab Kata (kata di unit yang tampil), tab Huruf (semua huruf di papan), daftar kosakata Ulangan (40 kata teratas), dan obrolan kucing (dengan suara lawan bicara dan kucingmu).
- Pembuka audio dipasang di `pointerdown`, `pointerup`, `touchend`, `click`, dan `keydown`; ketukan pertama juga memutar buffer hening satu sampel supaya iPhone benar-benar menyalakan Web Audio. Audio yang terputus tetap dinyalakan lagi di setiap ketukan dan saat halaman terlihat lagi.

## Belum bisa diuji otomatis

Perilaku Safari iPhone (tombol senyap, status `interrupted`) tidak bisa diuji di Chromium. Cara mencoba di HP: buka tab Kata dengan jaringan seluler, ketuk beberapa kata berturut-turut (harus langsung bunyi), lalu pindah aplikasi dan kembali, dan ketuk lagi.
