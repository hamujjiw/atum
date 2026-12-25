# Pedoman tata letak soal

Status: **berlaku**. Disetujui pemilik 15 November 2026 (lembar visual versi 3 di artifact "Pedoman tata letak
soal"), dengan pilihan di bagian 9. Diterapkan di `src/domain/layoutScale.ts` dan `Utterance` (tes di `tests/e2e/layout-scale.spec.ts` dan `reading-fit.spec.ts`). Pedoman ini melengkapi CLAUDE.md aturan 4 sampai 6 dan 9,
`docs/arsip/PRD_Tata_Letak_atum.md` bagian 2 (asal skala tipografi), dan Keputusan bagian 1 (Bantuan romaji) dan 6 (Tata
letak soal). Angka di sini menggantikan angka yang berbeda di dokumen-dokumen itu untuk layar belajar.

**Tentang romaji.** Sejak 26 November 2026 romaji tidak pernah tampil di Paw dan fitur yang berjalan bersamanya
(Keputusan bagian 1, Batas romaji). Aturan romaji di bawah hanya berlaku untuk sesi huruf kana dan halaman uji. Di
layar belajar bacaannya furigana: 0,5 em dari huruf dasarnya, paling kecil 11 px (`--furigana-size`).

## 1. Prinsip

1. **Huruf Jepang selalu yang paling jelas.** Warna teks utama, ukuran terbesar di kartunya, ketebalan normal font
   Jepang. Romaji dan furigana kecil, warna sekunder, dan tidak pernah lebih tebal dari hurufnya.
2. **Ukuran wajar, bukan besar.** Kana di kartu dan ubin 16 sampai 22 px. Hanya soal satu huruf dan kartu kenalan
   yang besar.
3. **Ukuran mengikuti panjang teks, dengan ambang yang pasti.** Ukuran dipilih dari jumlah huruf (bukan diukur
   ulang di browser), jadi sama di semua HP dan bisa diuji. Tiap teks memakai ukuran dari panjangnya sendiri, sedangkan kotak sejenis satu soal tetap sama besar.
4. **Kartu setinggi isinya.** Tidak ada tinggi minimum yang hanya mengisi ruang. Kartu sebaris sama tinggi.
5. **Romaji tepat di atas hurufnya dan tidak merenggangkan huruf.**
6. **Kalimat satu baris kalau mungkin.** Ruang mendatar dimaksimalkan dulu, lalu ukuran diturunkan, dan baru patah di antara kata (seimbang) kalau di 16 px pun tidak muat (bagian 4a).
7. **Tidak ada bocoran jawaban dari tampilan** (huruf kapital, panjang ubin, urutan).

## 2. Skala huruf Jepang

Sudah berlaku di seluruh aplikasi, menggantikan skala lama (20, 24, 32, 44, 64) yang terlalu besar:

| Token baru | Ukuran | Pengganti | Dipakai untuk |
| --- | ---: | --- | --- |
| `--jp-xs` | 16 px | baru | batas bawah teks kartu, kalimat panjang |
| `--jp-sm` | 18 px | baru | kata menengah di kartu, kalimat di gelembung |
| `--jp-base` | 20 px | `--jp-sm` lama | kata di ubin dan pilihan, jawaban di umpan balik |
| `--jp-md` | 22 px | `--jp-md` lama (24) | kata pendek di kartu, kalimat pendek di gelembung |
| `--jp-lg` | 28 px | `--jp-lg` lama (32) | kata di kartu kata, contoh besar |
| `--jp-xl` | 40 px | `--jp-xl` lama (44) | kata baru di kartu kenalan, kanji soal arti |
| `--jp-hero` | 64 px | tetap | satu huruf di soal huruf (L01) |

Tinggi baris huruf Jepang 1.3. Dengan romaji, satu baris = 15 px romaji + 2 px jarak + tinggi baris huruf.

## 3. Romaji, furigana, dan hierarki

| | Romaji per huruf | Furigana (kana di atas kanji) | Huruf Jepang |
| --- | --- | --- | --- |
| Ukuran | 13 px (`--type-label`) | 0,5 em, paling kecil 11 px | sesuai bagian 4 |
| Font | Plus Jakarta Sans | font Jepang sistem | font Jepang sistem |
| Ketebalan | 600 (`--font-weight`) | 600 | 600 |
| Warna | `--color-text-muted` | `--color-text-muted` | `--color-text` |
| Letak | berpusat di atas satuannya, jarak 2 px | berpusat di atas kanjinya | |
| Jarak huruf | romaji rapat (jarak huruf -0,02 em), tidak menjorok, minimal 2 px dari romaji sebelahnya; huruf hanya direnggangkan sebanyak kelebihan romajinya (biasanya 0 sampai 4 px) | sama | rapat seperti tanpa bacaan |

- Satuan romaji: satu huruf kana; ゃゅょ dan kana kecil menyatu dengan huruf sebelumnya (しゃ sha); っ menyatu dengan
  huruf sesudahnya sebagai konsonan ganda (っしゃ ssha, ッチ cchi, っと tto); ー menyatu dengan huruf sebelumnya (コー
  kō); kanji per huruf bila pembagian bacaannya pasti, kalau tidak per kelompok (一人 hitori). Sudah di kode.
- Huruf Jepang tidak boleh tampak lebih tipis atau lebih pucat dari romajinya. Romaji tidak pernah 700.
- Satu tampilan memakai satu jenis bantuan: romaji di sesi huruf kana, furigana di layar lain.

## 4. Ukuran teks Jepang menurut panjang

"Huruf" = jumlah karakter kana dan kanji, tanpa tanda baca dan spasi (いらっしゃいませ = 8). Ruang yang
dihitung: lebar dalam kartu di 360 px. Ambang dihitung per teks, dari jumlah huruf teks itu sendiri. Kotak grid sejenis
dalam satu soal (pilihan 2 kolom, kartu pasangkan, pilihan bergambar, ubin bank kata Jepang) sama besar: lebarnya dari
kolom, tingginya setinggi kotak tertinggi (`grid-auto-rows: 1fr`, ubin bank kata memakai `--tile-h` dari ukuran
terbesar); sedangkan daftar pilihan 1 kolom (`.list`) mengikuti tinggi isinya sendiri (batas bawah `52 px`, `48 px` di
layar pendek) supaya kalimat pendek tidak ikut melar mengikuti kalimat 3 baris. Yang mengecil hanya huruf teks yang lebih
panjang; teks pendek di soal yang sama tetap besar. Contoh: kartu ソル, ウソ, ソウル sama besar, ソウル berhuruf lebih
kecil. Kalau satu teks tetap tidak muat di ambangnya, hanya teks itu yang turun lagi (16 px paling kecil). Lebar ubin
bank kata tetap mengikuti isi.

| Tempat | Ruang di 360 px | Ambang dan ukuran | Desktop (≥ 1024 px) |
| --- | ---: | --- | --- |
| Kartu pasangkan, pilihan 2 kolom, pilihan bergambar | ±136 px | ≤ 5: 22 · 6: 20 · 7: 18 · ≥ 8: 16 | ≤ 7: 22 · 8 sampai 9: 20 · ≥ 10: 18 |
| Pilihan 1 kolom (kalimat) | ±290 px | ≤ 10: 22 · 11 sampai 14: 20 · 15 sampai 20: 18 · ≥ 21: 16 | ≤ 14: 22 · 15 sampai 24: 20 · ≥ 25: 18 |
| Ubin bank kata Jepang | lebar mengikuti isi | ubin terpanjang ≤ 6: 20 · ≥ 7: 18 | ≤ 8: 22 · ≥ 9: 20 |
| Kalimat soal (gelembung, dengar, situasi, terjemahan) | 324 px atau 272 px | lihat bagian 4a | lihat bagian 4a |
| Kalimat isian (L09) | 324 px | bagian 4a (tanpa tombol suara) | bagian 4a |
| Jawaban di lembar umpan balik | ±290 px | bagian 4a dengan lebar kotak jawaban | bagian 4a |
| Kartu belajar (kenalan kata) | ±290 px | kata ≤ 4: 40 · 5 sampai 7: 28 · ≥ 8: 22; contoh kalimat bagian 4a | sama |
| Soal huruf (L01, satu huruf) | | 64 | 64 |

### 4a. Kalimat: satu baris kalau mungkin

Tujuan utama: kalimat Jepang tampil **satu baris**. Ruang mendatar dimaksimalkan dulu, baru huruf diperkecil.

Ukuran kucing pembicara dan ukuran huruf kalimat dipilih bersama dari satu tabel. Tingkat pertama yang membuat
kalimat muat satu baris yang dipakai:

| Tingkat | Kucing | Letak kalimat | Tombol suara | Ruang kalimat di 360 px | Ukuran huruf yang dicoba |
| --- | --- | --- | --- | ---: | --- |
| 1 | 96 px, di samping gelembung | di gelembung | sebaris, kiri | 138 px | 22, 20 |
| 2 | 64 px, di samping gelembung | di gelembung | sebaris, kiri | 170 px | 22, 20, 18 |
| 3 | 40 px, di kiri baris judul | baris sendiri selebar kolom | sebaris, kiri | 272 px | 22, 20, 18 |
| 4 | 40 px, di kiri baris judul | baris sendiri selebar kolom | kanan baris judul | 324 px | 22, 20, 18, 16 |
| 5 | 40 px, di kiri baris judul | dipatah di antara kata, baris sesedikit mungkin dan seimbang | kanan baris judul | 324 px per baris | 18 |

Ruang gelembung = kolom − kucing − 6 px celah − 32 px (padding dan garis gelembung) − 52 px (tombol suara). Kolom
324 px di HP 360 px dan 480 px di desktop (ruang tiap tingkat ikut melebar, jadi kucing lebih sering besar).
Tombol suara: ikon 32 px, area ketuk 44 px. Baris kalimat selebar kolom rata kiri dengan garis putus-putus tipis di
bawahnya.

**Lebar kalimat** dihitung dari panjang totalnya, tanpa mengukur di browser (fungsi domain murni, bisa diuji):
setiap satuan selebar yang lebih besar antara hurufnya (ukuran × jumlah huruf) dan romajinya + 2 px, ditambah 4 px
per spasi antarkata. Lebar romaji dari tabel lebar huruf Plus Jakarta Sans 13 px 600 (rata-rata 7,3 px per huruf;
romaji dua huruf 14 sampai 20 px). Karena itu di bawah 18 px kalimat hampir tidak menyempit lagi: romajinya yang
menentukan lebar.

Contoh di 360 px (dihitung dengan font aslinya di artifact):

| Kalimat | Tingkat | Kucing | Huruf | Baris |
| --- | ---: | ---: | ---: | ---: |
| どうぞ。 | 1 | 96 px | 22 px | 1 |
| いらっしゃいませ。 | 2 | 64 px | 18 px | 1 |
| まいあさ テニス を します。 | 3 | 40 px | 20 px | 1 |
| 子どもを こうえんで あそばせます。 | 4 | 40 px | 18 px | 1 |
| 日本語が 話せる ように 毎日 練習して います。 | 5 | 40 px | 18 px | 2 |

Logika yang sama berlaku di semua tempat kalimat: soal dengar, situasi, terjemahan, isian, lembar umpan balik, dan
contoh di kartu belajar, masing-masing dengan lebar ruangnya sendiri.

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
| Kucing pembicara | | | | 96, 64, atau 40 px menurut tabel bagian 4a (dulu selalu 132) | | samping gelembung atau kiri baris judul | sama |
| Baris kalimat (pengganti gelembung) | kalimat Jepang bagian 4a | huruf `--color-text` | 4 px atas bawah | isi | 12 px ke elemen berikut | rata kiri, satu baris kalau mungkin | kolom 480 px |
| Tombol suara | ikon 32 px | isi `--color-primary-soft` | | area ketuk 44 px | 8 px ke kalimat | di kiri kalimat, atau kanan baris judul (bagian 4a) | sama |
| Pertanyaan situasi | `--type-heading` 18 / 1.3 | 700, `--color-text` | | | 12 px ke pilihan | tengah | sama |
| Teks Indonesia (soal, terjemahan) | `--type-body` 16 / 1.5 | 600, `--color-text` | | | | gelembung rata kiri, lainnya tengah | sama |
| Pilihan teks 1 kolom | Jepang bagian 4; Latin `--type-body` 16 (`--type-caption` 14 bila > 44 huruf) | 600, isi `--color-surface`, garis `--color-border-strong` | 10 px 16 px | min. 52 px, tinggi mengikuti isi | 10 px antarpilihan | tengah | lebar 480 px |
| Pilihan kata 2 kolom | Jepang bagian 4 | 600, isi `--color-surface`, garis `--color-border-strong` | 10 px 8 px | min. 56 px, ±64 px | celah 10 px | tengah | sama |
| Pilihan bergambar | emoji 44 px + kata bagian 4 | 600, isi `--color-surface`, garis `--color-border-strong` | 12 px 8 px | isi, ±112 px | celah 10 px, emoji ke kata 6 px | tengah | emoji 56 px |
| Kartu pasangkan | Jepang bagian 4; Indonesia `--type-body` 16 | 600, isi `--color-surface`, garis `--color-border-strong` | 8 px 8 px | min. 56 px, ±64 px | celah 10 px; baris sama tinggi | tengah | sama |
| Ubin bank kata Jepang | bagian 4 | 600, isi `--color-surface`, garis `--color-border-strong` | 6 px 12 px | min. 48 px | celah 8 px | baris di tengah | sama |
| Ubin bank kata Indonesia | `--type-body` 16 / 1.5 | **600**, isi `--color-surface`, garis `--color-border-strong` (dulu 700 dan 20 px) | 8 px 14 px | min. 44 px | celah 8 px | baris di tengah | sama |
| Garis jawaban | garis 2 px `--color-border` | | | 2 baris setinggi ubin + 8 px (Jepang 2 × 56, Indonesia 2 × 52) | 12 px ke bank | | sama |
| Kartu belajar (kenalan kata) | kata bagian 4, arti `--type-body`, romaji 13 | | 16 px | isi | 12 px antarbagian | tengah | sama |
| Lembar umpan balik benar | judul `--type-heading` 18, isi `--type-caption` 14 | 700, `--color-success-strong` di atas `--color-success-soft` | 16 px | isi | 12 px ke tombol | kiri | panel di bawah pilihan |
| Lembar umpan balik salah | pilihan: ringkas tanpa kartu jawaban benar; susun/tulis: kotak jawaban Jepang 20 (bagian 4), garis `--color-success` | 700, `--color-error-text` di atas `--color-error-soft` | kotak 4 px 12 px | isi | 8 px | kiri | sama |
| Tombol utama (Periksa, Lanjut) | `--type-body` 16 | 700 | 0 24 px | 52 px | 16 px dari tepi bawah | penuh | 320 px, tepat di bawah pilihan |

Semua warna dari `tokens.css`, terang dan gelap.

## 6. Patah baris

1. Kalimat: ikuti bagian 4a. Patah hanya di antara kata (potongan kamus), tidak di dalam kata, kecuali satu kata
   lebih lebar dari satu baris.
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
- Semua ubin Jepang satu soal sama tinggi; ukuran huruf tiap ubin dari panjang teksnya sendiri.

## 8. Pemeriksaan otomatis

Semua di halaman uji `/_bacaan` (hanya `npm run dev`), semua soal dari seluruh konten, 360 x 640 dan 375 x 660,
dengan furigana, plus satu lebar desktop 1280:

| # | Pemeriksaan | Cara |
| --- | --- | --- |
| 1 | Setiap huruf kana dan kanji punya bacaan | `scripts/reading-sweep.mjs` di `check:content` (sudah ada) |
| 2 | Ukuran terhitung sesuai tabel bagian 4 dan 4a (termasuk letak tombol suara dan jumlah baris) | `getComputedStyle(...).fontSize` tiap teks Jepang dibandingkan fungsi ambang yang sama |
| 3 | Tidak ada yang keluar kartu | `scrollWidth ≤ clientWidth`, setiap kata dan `rt` di dalam kartu (sudah ada) |
| 4 | Kartu setinggi isinya | tinggi ≤ isi + padding + garis + 3 px, atau tinggi kartu sebaris |
| 5 | Romaji di tengah hurufnya | untuk setiap `ruby`: selisih titik tengah `rt` dan hurufnya ≤ 1 px |
| 6 | Huruf tidak renggang, romaji tidak menempel | lebar satuan − lebar huruf ≤ max(0, lebar romaji + 2 − lebar huruf) + 1 px; jarak antar-romaji sebaris ≥ 2 px |
| 7 | Hierarki | warna huruf = `--color-text`, warna `rt` = muted, `rt` 0,5 em (paling kecil 11 px) dan tidak 700, huruf ≥ 16 px |
| 8 | Tanpa tanda baca yatim | setiap 。、？！ berada di baris yang sama dengan huruf sebelumnya |
| 9 | Tanpa bocoran kapital | di bank kata Indonesia, ubin berhuruf kapital hanya nama diri |
| 10 | Kotak seragam, huruf per teks | dalam satu soal kotak sejenis selisih lebar dan tinggi ≤ 1 px; ukuran tiap teks ≤ ambang jumlah hurufnya sendiri dan tidak lebih kecil dari teks yang lebih panjang |
| 11 | Muat tanpa gulir | layar soal muat di 375 x 660 (sudah di `screens.spec.ts`) |
| 12 | Bank kata di atas tombol Periksa | semua 2.491 soal susun di `/_soal`, 360 x 640 dan 375 x 660: jarak bank ke tombol ≥ 0 dan tanpa gulir (`bank-gap.spec.ts`). Tingkat HP pendek (tinggi ≤ 720 px) merapatkan jarak ubin, area jawaban, dan padding ubin Jepang (tinggi ubin tetap ≥ 44 px) supaya bank 4 baris muat. |
| 13 | Soal susun panjang sesudah dijawab | 16 soal susun terpanjang di Paw, kosong, semua kata terpasang, benar, dan salah: tanpa gulir di 360 x 640 dan 375 x 660 (`order-fit.spec.ts`). Kalau halamannya melebihi layar, `fitToScreen` di `OrderExercise` melepas bekas ubin yang sudah terpakai, lalu mengecilkan kucing ke 40 px dan merapatkan jaraknya. Soal yang sudah muat tidak berubah. |

Selain otomatis: tangkapan layar setiap jenis soal (L01 sampai L09, kartu belajar, umpan balik benar dan salah,
soal situasi, pasangkan, bank kata dua arah, pilihan bergambar) di 360 px terang dan gelap, dilihat satu per satu
dengan daftar: hierarki, perataan romaji, aliran kalimat, ukuran seimbang, tanpa ruang kosong, tanpa bocoran.

## 9. Keputusan pemilik (15 November 2026)

1. **Skala Jepang baru dipakai di seluruh aplikasi**: token `--jp-*` lama diubah ke skala bagian 2 (16, 18, 20,
   22, 28, 40, 64), jadi tab Kata, Huruf, papan kanji, dan kartu kenalan ikut mengecil. Huruf besar kartu huruf
   (`--jp-hero`) tetap 64 px.
2. **Judul soal 18 px** di HP (`--type-question`, ketebalan 700, tinggi baris 1.3; diperbarui 14 Desember 2026 dari 20 px agar soal utama lebih menonjol dengan jarak lega dari bilah kemajuan), desktop tetap `--type-title` 24 px.
3. **Tabel kucing bagian 4a seperti lembar versi 3**: 96, 64, atau 40 px; kucing 40 px tetap tampil (tidak
   disembunyikan) di tingkat 3 sampai 5.
4. **Ukuran dihitung dari tabel** (ambang jumlah huruf di bagian 4 dan lebar kalimat di bagian 4a, fungsi domain
   murni), bukan diukur ulang di browser.

## 10. Tambahan dari pemeriksaan pemilik (15 November 2026)

1. **Tanda baca bukan bacaan.** 、。？！「」・ tidak pernah masuk teks romaji atau furigana. Setiap satuan (kana, kanji, tanda baca) berbentuk ruby saat bacaan tampil, dengan bacaan kosong setinggi bacaan lain untuk tanda baca dan kana tanpa furigana, jadi tanda baca selalu di baris huruf dan di garis dasarnya. Diperiksa: tidak ada tanda baca Jepang di `rt` mana pun, dan dasar tanda baca sejajar dengan huruf sebelumnya.
2. **Ubin bank kata Indonesia** persis: 16 px, 600, padding 8 px 14 px, tinggi 44 px, huruf kecil kecuali nama diri. Diperiksa otomatis untuk semua soal.
3. **Romaji kanji.** Kanji berkelompok dibagi per kanji bila pembagian bacaannya pasti (毎 mai, 朝 asa), kalau tidak satu romaji berpusat di atas kelompoknya. Pusat romaji ≤ 1 px dari pusat hurufnya, juga untuk kanji.
4. **Kucing di lembar umpan balik** 48 px, di dalam lembar di kanan atas (sejajar baris judul), tidak melewati tepi atas lembar dan tidak menutupi soal.
5. **Garis jawaban.** Ubin Jepang dan Indonesia punya tinggi tetap (`--tile-h`: huruf × 1.3 + bacaan 15 px + padding dan garis 16 px untuk Jepang, 44 px untuk Indonesia). Jarak antargaris = tinggi ubin + 8 px, jadi setiap ubin duduk di garisnya berapa pun jumlah barisnya. Diperiksa: tepi bawah tiap ubin di area jawaban berjarak tetap (≤ 1 px) dari garisnya.
6. **Ubin bekas di bank.** Ubin yang sudah dipindah ke garis jawaban meninggalkan tempat kosong berukuran persis sama (lebar dan tinggi ≤ 1 px dari ubin aslinya), dengan teks transparan dan tata letak identik termasuk baris romaji, jadi ubin lain tidak bergeser dan tidak ada huruf yang melorot. Diperiksa otomatis (mode ubin terisi).

## 11. Desktop: satu blok di tengah layar (15 November 2026)

Di lebar ≥ 1024 px, layar satu langkah (pemutar soal dengan atau tanpa lembar umpan balik, kartu belajar) adalah **satu blok**: bilah kemajuan, judul soal, isi, dan tombol utama. Blok dipusatkan vertikal dan horizontal di layar (maksimal 680 px lebar, kartu belajar 480 px). Jarak bilah kemajuan ke judul tetap `--space-6` (24 px). Lembar umpan balik menimpa bagian bawah blok (menempel ke dasar blok) tanpa menambah tinggi blok. Untuk semua soal pilihan (`L01`, `L02`, `L03`, `L04`, `L09`, `L10`), tata letaknya dikunci di semua keadaan (sebelum, benar, dan salah) baik di HP maupun desktop: semua pilihan tetap di tempat dengan permukaan `--color-surface` (benar hijau, salah merah), lembar salah ringkas tanpa kartu jawaban benar maupun penjelasan koreksi, dan sel `.dock` desktop (serta `.foot` di HP) sudah memesan tinggi lembar umpan balik sejak awal sehingga lembar tidak menutupi pilihan terakhir dan posisi seluruh elemen tetap sama persis. Khusus soal isian (`L09`), kucing 40 px sejajar judul soal, kartu arti penuh memakai `--color-surface`, rumpang selebar pilihan terpanjang lewat `inline-grid`, dan pilihan memakai grid 2 kolom saat semua pilihan paling panjang 7 huruf. Kalau tinggi blok melebihi layar, blok mulai dari atas dengan padding `--space-6`. Ringkasan sesi sudah satu blok tanpa bilah. Diperiksa `tests/e2e/desktop-center.spec.ts` di 1280 x 800 dan 1440 x 900 (jarak atas blok dan jarak bawah blok ke tepi layar selisih ≤ 8 px, dan jarak bilah ke judul 23 sampai 25 px) serta `tests/e2e/l09-locked-layout.spec.ts`.

**Bar atas ikut di dalam blok** (audit semua layar satu langkah, 24 Desember 2026): tombol tutup atau kembali, bilah kemajuan, dan judul bar tidak boleh menempel di tepi atas layar sementara isinya di tengah. Berlaku juga untuk layar yang tidak memakai pemutar pelajaran: simulasi dan contoh soal (`ExamMode`), halaman JLPT, huruf bertitik, "Paw terbuka!", kenalan, Buat kucingmu, dan onboarding. Polanya sama: `margin-top: auto` di bar atas dan `margin-bottom: auto` di bagian terbawah. Dijaga `tests/e2e/desktop-block.spec.ts`: celah tegak terbesar di dalam blok 90 px dan selisih ruang atas dan bawah 60 px, di 1440 x 900 dan 1024 x 768.
