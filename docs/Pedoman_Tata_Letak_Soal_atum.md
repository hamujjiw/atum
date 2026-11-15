# Pedoman tata letak soal

Status: **usulan, menunggu persetujuan pemilik**. Belum diterapkan ke kode. Lembar visualnya ada di artifact
"Pedoman tata letak soal". Pedoman ini melengkapi CLAUDE.md aturan 4 sampai 6 dan 9, `docs/PRD_Tata_Letak_atum.md`
bagian 2 (skala tipografi), dan Keputusan bagian 1 (Bantuan romaji) dan 6 (Tata letak soal). Kalau pedoman ini
disetujui, angka di sini menggantikan angka yang berbeda di dokumen-dokumen itu untuk layar belajar.

## 1. Prinsip

1. **Huruf Jepang selalu yang paling jelas.** Warna teks utama, ukuran terbesar di kartunya, ketebalan normal font
   Jepang. Romaji dan furigana kecil, warna sekunder, dan tidak pernah lebih tebal dari hurufnya.
2. **Ukuran wajar, bukan besar.** Kana di kartu dan ubin 16 sampai 22 px. Hanya soal satu huruf dan kartu kenalan
   yang besar.
3. **Ukuran mengikuti panjang teks, dengan ambang yang pasti.** Ukuran dipilih dari jumlah huruf (bukan diukur
   ulang di browser), jadi sama di semua HP dan bisa diuji. Satu soal memakai satu ukuran untuk semua pilihannya.
4. **Kartu setinggi isinya.** Tidak ada tinggi minimum yang hanya mengisi ruang. Kartu sebaris sama tinggi.
5. **Romaji tepat di atas hurufnya dan tidak merenggangkan huruf.**
6. **Kalimat mengalir sebagai satu paragraf.** Patah baris hanya di batas kata, dan hanya kalau tidak muat.
7. **Tidak ada bocoran jawaban dari tampilan** (huruf kapital, panjang ubin, urutan).

## 2. Skala huruf Jepang (usulan token baru)

Skala lama (20, 24, 32, 44, 64) dinilai terlalu besar. Usulan, dengan pemetaan dari token lama:

| Token baru | Ukuran | Pengganti | Dipakai untuk |
| --- | ---: | --- | --- |
| `--jp-xs` | 16 px | baru (sudah ada di branch) | batas bawah teks kartu, kalimat panjang |
| `--jp-sm` | 18 px | baru | kata menengah di kartu, kalimat di gelembung |
| `--jp-base` | 20 px | `--jp-sm` lama | kata di ubin dan pilihan, jawaban di umpan balik |
| `--jp-md` | 22 px | `--jp-md` lama (24) | kata pendek di kartu, kalimat pendek di gelembung |
| `--jp-lg` | 28 px | `--jp-lg` lama (32) | kata di kartu kata, contoh besar |
| `--jp-xl` | 40 px | `--jp-xl` lama (44) | kata baru di kartu kenalan, kanji soal arti |
| `--jp-hero` | 64 px | tetap | satu huruf di soal huruf (L01) |

Tinggi baris huruf Jepang 1.3. Dengan romaji, satu baris = 15 px romaji + 2 px jarak + tinggi baris huruf.

**Dampak di luar layar belajar** (ikut mengecil kalau token lama diubah): tab Kata, tab Huruf, papan kanji, kartu
kenalan. Pilihan: ubah token lama (semua ikut turun) atau tambahkan token baru hanya untuk layar belajar. Usulan:
ubah token lama, lalu periksa tab Kata dan Huruf dengan tangkapan layar.

## 3. Romaji, furigana, dan hierarki

| | Romaji per huruf | Furigana (kana di atas kanji) | Huruf Jepang |
| --- | --- | --- | --- |
| Ukuran | 13 px (`--type-label`) | 13 px | sesuai bagian 4 |
| Font | Plus Jakarta Sans | font Jepang sistem | font Jepang sistem |
| Ketebalan | 600 (`--font-weight`) | 600 | 600 |
| Warna | `--color-text-muted` | `--color-text-muted` | `--color-text` |
| Letak | berpusat di atas satuannya, jarak 2 px | berpusat di atas kanjinya | |
| Jarak huruf | romaji rapat (jarak huruf -0,02 em), tidak menjorok, minimal 2 px dari romaji sebelahnya; huruf hanya direnggangkan sebanyak kelebihan romajinya (biasanya 0 sampai 4 px) | sama | rapat seperti tanpa bacaan |

- Satuan romaji: satu huruf kana; ゃゅょ dan kana kecil menyatu dengan huruf sebelumnya (しゃ sha); っ menyatu dengan
  huruf sesudahnya sebagai konsonan ganda (っしゃ ssha, ッチ cchi, っと tto); ー menyatu dengan huruf sebelumnya (コー
  kō); kanji per huruf bila pembagian bacaannya pasti, kalau tidak per kelompok (一人 hitori). Sudah di kode.
- Huruf Jepang tidak boleh tampak lebih tipis atau lebih pucat dari romajinya. Romaji tidak pernah 700.
- Satu tampilan memakai satu jenis bantuan: romaji (Romaji Nyala) atau furigana (Romaji Mati, Furigana Nyala).

## 4. Ukuran teks Jepang menurut panjang

"Huruf" = jumlah karakter kana dan kanji, tanpa tanda baca dan spasi (いらっしゃいませ = 8). Ruang yang
dihitung: lebar dalam kartu di 360 px. Untuk soal dengan beberapa pilihan, ambangnya dari pilihan terpanjang.

| Tempat | Ruang di 360 px | Ambang dan ukuran | Desktop (≥ 1024 px) |
| --- | ---: | --- | --- |
| Kartu pasangkan, pilihan 2 kolom, pilihan bergambar | ±136 px | ≤ 5: 22 · 6: 20 · 7: 18 · ≥ 8: 16 | ≤ 7: 22 · 8 sampai 9: 20 · ≥ 10: 18 |
| Pilihan 1 kolom (kalimat) | ±290 px | ≤ 10: 22 · 11 sampai 14: 20 · ≥ 15: 18 | ≤ 14: 22 · ≥ 15: 20 |
| Ubin bank kata Jepang | lebar mengikuti isi | ubin terpanjang ≤ 6: 20 · ≥ 7: 18 | ≤ 8: 22 · ≥ 9: 20 |
| Kalimat di gelembung kucing (ambang dari **kata terpanjang**) | ±154 px | ≤ 6: 22 · 7: 20 · 8: 18 · ≥ 9: 16 | ≤ 9: 22 · ≥ 10: 20 |
| Kalimat isian (L09) | ±300 px | ≤ 14: 22 · ≥ 15: 20 | 22 |
| Jawaban di lembar umpan balik | ±290 px | 20 · ≥ 15: 18 | 20 |
| Kartu belajar (kenalan kata) | ±290 px | kata ≤ 4: 40 · 5 sampai 7: 28 · ≥ 8: 22; contoh kalimat 18 | sama |
| Soal huruf (L01, satu huruf) | | 64 | 64 |

Batas bawah 16 px. Kalau di 16 px masih tidak muat, kata dipatah (lihat bagian 6), tidak pernah dipotong atau
keluar kartu.

## 5. Elemen layar belajar (HP 360 px, desktop di kolom kanan)

Tinggi kartu selalu "isi + padding + garis"; kolom "Tinggi" berisi batas bawah area ketuk (≥ 44 px) dan
perkiraan tinggi untuk satu baris.

| Elemen | Teks | Ketebalan, warna | Padding | Tinggi | Jarak | Perataan | Desktop |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bilah kemajuan | | isi `--color-primary` di atas `--color-locked` | | 12 px | 16 px ke judul | penuh | sama |
| Judul soal | `--type-heading` 18 / 1.3 | 700, `--color-text` | | | 12 px ke isi | tengah, maks. 2 baris | `--type-title` 24 |
| Keterangan di bawah judul | `--type-caption` 14 / 1.45 | 600, muted | | | 4 px ke judul | tengah | sama |
| Narasi situasi | `--type-body` 16 / 1.5 | 600, muted | | | 8 px ke gelembung | tengah, maks. 34 huruf per baris | sama |
| Kucing pembicara | | | | 80 px (dulu 132) | gelembung menempel | kiri | 120 px |
| Gelembung | kalimat Jepang bagian 4 | huruf `--color-text` | 12 px 14 px | min. 56 px | | rata kiri, satu paragraf | sama |
| Tombol dengar di gelembung | ikon 24 px | | | 44 px | 8 px ke kalimat | | sama |
| Pertanyaan situasi | `--type-heading` 18 / 1.3 | 700, `--color-text` | | | 12 px ke pilihan | tengah | sama |
| Teks Indonesia (soal, terjemahan) | `--type-body` 16 / 1.5 | 600, `--color-text` | | | | gelembung rata kiri, lainnya tengah | sama |
| Pilihan teks 1 kolom | Jepang bagian 4; Latin `--type-body` 16 | 600 | 10 px 16 px | min. 52 px, ±64 px dengan romaji | 10 px antarpilihan | tengah | lebar 480 px |
| Pilihan kata 2 kolom | Jepang bagian 4 | 600 | 10 px 8 px | min. 56 px, ±64 px | celah 10 px | tengah | sama |
| Pilihan bergambar | emoji 44 px + kata bagian 4 | 600 | 12 px 8 px | isi, ±112 px | celah 10 px, emoji ke kata 6 px | tengah | emoji 56 px |
| Kartu pasangkan | Jepang bagian 4; Indonesia `--type-body` 16 | 600 | 8 px 8 px | min. 56 px, ±64 px | celah 10 px; baris sama tinggi | tengah | sama |
| Ubin bank kata Jepang | bagian 4 | 600 | 6 px 12 px | min. 48 px | celah 8 px | baris di tengah | sama |
| Ubin bank kata Indonesia | `--type-body` 16 / 1.5 | **600** (dulu 700 dan 20 px) | 8 px 14 px | min. 44 px | celah 8 px | baris di tengah | sama |
| Garis jawaban | garis 2 px `--color-border` | | | 2 baris setinggi ubin + 8 px (Jepang 2 × 56, Indonesia 2 × 52) | 12 px ke bank | | sama |
| Kartu belajar (kenalan kata) | kata bagian 4, arti `--type-body`, romaji 13 | | 16 px | isi | 12 px antarbagian | tengah | sama |
| Lembar umpan balik benar | judul `--type-heading` 18, isi `--type-caption` 14 | 700, `--color-success-strong` di atas `--color-success-soft` | 16 px | isi | 12 px ke tombol | kiri | panel di bawah pilihan |
| Lembar umpan balik salah | sama; kotak jawaban: Jepang 20 (bagian 4), garis `--color-success` | 700, `--color-error-text` di atas `--color-error-soft` | kotak 4 px 12 px | isi | 8 px | kiri | sama |
| Tombol utama (Periksa, Lanjut) | `--type-body` 16 | 700 | 0 24 px | 52 px | 16 px dari tepi bawah | penuh | 320 px, tepat di bawah pilihan |

Semua warna dari `tokens.css`, terang dan gelap.

## 6. Patah baris

1. Kalimat di gelembung dan isian: satu paragraf. Patah hanya di antara kata (potongan kamus), tidak di dalam kata,
   kecuali satu kata lebih lebar dari satu baris.
2. Tanda baca (。、？！) selalu menempel ke huruf sebelumnya dan duduk di garis dasar huruf, bukan di baris romaji. Kana kecil, っ, dan ー tidak pernah di awal baris.
   Satuan romaji (っしゃ) tidak pernah terbelah.
3. Kata di kartu: kalau di 16 px masih tidak muat, patah dua baris yang seimbang (おはよう / ございます), tidak
   menyisakan satu huruf.
4. Romaji dan furigana ikut hurufnya; satu satuan tidak pernah patah dari bacaannya.

## 7. Bank kata dan bocoran

- Ubin Indonesia tampil huruf kecil, kecuali nama diri (kata yang tidak pernah muncul huruf kecil di teks Indonesia
  konten, misalnya Rina, Jepang, Pak Tanaka). Kata pertama di baris jawaban otomatis berhuruf kapital saat dirakit.
  Penilaian tidak berubah.
- Ubin Jepang tidak memuat tanda baca akhir yang hanya ada di ubin terakhir (kalau ada, tanda baca masuk ke garis
  jawaban, bukan ubin).
- Semua ubin satu soal memakai ukuran yang sama.

## 8. Pemeriksaan otomatis

Semua di halaman uji `/_bacaan` (hanya `npm run dev`), semua soal dari seluruh konten, 360 x 640 dan 375 x 660,
romaji Nyala dan Mati, plus satu lebar desktop 1280:

| # | Pemeriksaan | Cara |
| --- | --- | --- |
| 1 | Setiap huruf kana dan kanji punya bacaan | `scripts/reading-sweep.mjs` di `check:content` (sudah ada) |
| 2 | Ukuran terhitung sesuai tabel bagian 4 | `getComputedStyle(...).fontSize` tiap teks Jepang dibandingkan fungsi ambang yang sama |
| 3 | Tidak ada yang keluar kartu | `scrollWidth ≤ clientWidth`, setiap kata dan `rt` di dalam kartu (sudah ada) |
| 4 | Kartu setinggi isinya | tinggi ≤ isi + padding + garis + 3 px, atau tinggi kartu sebaris (sudah ada di branch) |
| 5 | Romaji di tengah hurufnya | untuk setiap `ruby`: selisih titik tengah `rt` dan hurufnya ≤ 1 px |
| 6 | Huruf tidak renggang, romaji tidak menempel | lebar satuan − lebar huruf ≤ max(0, lebar romaji + 2 − lebar huruf) + 1 px; jarak antar-romaji sebaris ≥ 2 px |
| 7 | Hierarki | warna huruf = `--color-text`, warna `rt` = muted, `rt` 13 px dan tidak 700, huruf ≥ 16 px |
| 8 | Tanpa tanda baca yatim | setiap 。、？！ berada di baris yang sama dengan huruf sebelumnya |
| 9 | Tanpa bocoran kapital | di bank kata Indonesia, ubin berhuruf kapital hanya nama diri |
| 10 | Satu ukuran per soal | semua pilihan atau ubin satu soal berukuran sama |
| 11 | Muat tanpa gulir | layar soal muat di 375 x 660 (sudah di `screens.spec.ts`) |

Selain otomatis: tangkapan layar setiap jenis soal (L01 sampai L09, kartu belajar, umpan balik benar dan salah,
soal situasi, pasangkan, bank kata dua arah, pilihan bergambar) di 360 px terang dan gelap, dilihat satu per satu
dengan daftar: hierarki, perataan romaji, aliran kalimat, ukuran seimbang, tanpa ruang kosong, tanpa bocoran.
Semua tangkapan akhir masuk artifact "Bacaan per huruf".

## 9. Yang perlu diputuskan pemilik

1. Ubah token `--jp-*` lama (semua layar ikut turun) atau token baru khusus layar belajar.
2. Judul soal turun ke 18 px di HP (huruf Jepang jadi elemen paling jelas) atau tetap 24 px.
3. Kucing pembicara 80 px (dulu 132 px) supaya kalimat di gelembung mendapat ±154 px.
4. Ukuran dipilih dari ambang jumlah huruf (usulan ini) menggantikan pengecilan terukur `useFitText` di branch.
