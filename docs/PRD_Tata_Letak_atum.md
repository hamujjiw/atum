# PRD Tata Letak atum: perataan tengah, skala tipografi, bar tab, dan tata letak desktop

Status: **L1 (audit dan rencana) selesai, menunggu persetujuan pemilik.** L2 mengerjakan dokumen ini tanpa menebak.
Pratinjau sebelum dan sesudah: artifact "Tata Letak atum", https://claude.ai/artifact/X1WpB1vwsnPJsYYikwhks8 (gambar "sesudah" diambil dari prototipe sementara di aplikasi asli, tidak di-commit).

Permintaan pemilik proyek, berlaku di semua layar:

1. Tata letak berorientasi tengah yang konsisten, dengan aturan jelas kapan rata kiri.
2. Skala tipografi kecil dan tetap sebagai token, dengan ketebalan dan tinggi baris per peran, dan setiap `font-size` sekarang dipetakan ke token itu. Minimum 13 px tetap.
3. Bar tab tanpa bentuk tombol: ikon tetap berwarna (versi lembut) tanpa ubin di belakangnya, tab aktif ditandai titik dan sedikit membesar, di HP tanpa tulisan, Profil tetap wajah kucing.
4. Layar satu langkah di desktop: isi dan tombol utama satu blok di tengah layar, tombol dekat pilihan (bagian 5).
5. Layar beradegan penuh (tiba, jalan-jalan kota) punya tata letak desktop sungguhan (bagian 6).
6. Daftar kota hanya menampilkan plang stasiun; rinciannya terbuka saat plang diketuk, dan Okayama mendapat siluet (bagian 7).

## 1. Temuan audit

Diambil otomatis dari 68 berkas CSS di `src/` (skrip pengurai aturan bersarang, termasuk `@media`), dan tangkapan layar preset demo "Pelajar aktif" di 390 x 844 dan 1280 x 800 (ada di artifact).

**Ukuran huruf.** 412 aturan `font-size` di 54 berkas, dengan **41 nilai berbeda**: 7 token lama (`--text-display` 34, `--text-title` 26, `--text-heading` 20, `--text-card-title` 18, `--text-body` 16, `--text-small` 14, `--text-micro` 13), 3 token Jepang (`--jp-kana` 64, `--jp-word` 32, `--jp-sentence` 24), dan 26 nilai px mentah (8,5; 14; 15; 16; 17; 18; 19; 20; 21; 22; 24; 26; 28; 30; 32; 34; 36; 40; 44; 48; 50; 52; 56; 60; 64; 72) serta `clamp()` dan rumus glif.

| Nilai                                         | Pemakaian |
| --------------------------------------------- | --------: |
| `--text-small` 14                             |       125 |
| `--text-micro` 13                             |        93 |
| `--text-heading` 20                           |        31 |
| `--text-body` 16                              |        22 |
| `--text-title` 26                             |        19 |
| `--text-card-title` 18                        |        16 |
| 22 px mentah                                  |        14 |
| `--text-display` 34                           |         8 |
| px mentah lain (17, 18, 20, 24, 30, 44, ...)  |        84 |

Masalah yang terlihat:

- **Judul layar punya tiga ukuran dan dua perataan.** Ulangan 26 px rata kiri, Koleksi kata dan Huruf 26 px rata tengah, Pengaturan, Lemari, Tentang, dan Pilih kota 20 px rata kiri di bar atas, soal pelajaran 24 px rata kiri.
- **Judul kartu tidak seragam.** Kartu Profil dan Ulangan 16 px, `Card` dan `BottomSheet` 18 px, kartu desktop 16 px, kepala kartu Perjalanan belajar patah dua baris karena berbagi baris dengan chip.
- **Nilai di antara token.** 15, 17, 19, 21, dan 22 px dipakai untuk peran yang sama dengan 14, 16, 18, atau 20, sehingga perbedaannya tidak terbaca tapi tetap menambah ragam.
- **Ketebalan dan tinggi baris ditulis per aturan.** 31 aturan menulis `line-height` angka bebas (1; 1.1; 1.15; 1.2; 1.25; 1.3; 1.35; 1.4; 1.45; 1.5; 1.6; 1.8).
- **Satu teks di bawah 13 px**: furigana kertas surat (`Letter.module.css` `.text ruby rt`, 8,5 px). Lihat bagian 8.

**Perataan.** `text-align: center` 62 kali, `left` 16 kali, `right`/`end` 2 kali; sisanya mewarisi rata kiri bawaan. Flex: `align-items: center` 225, `justify-content: center` 101, `space-between` 18, `flex-start` 17. Artinya tidak ada aturan bersama: tiap layar memilih sendiri, dan elemen yang sama (judul layar, judul bagian, kartu pilihan) rata tengah di satu layar dan rata kiri di layar lain.

**Bar tab.** Ubin warna 32 px dengan tepi bawah (gaya tombol mochi) di dalam kotak bergaris yang menyala untuk tab aktif, tulisan 13 px di bawah ikon, latar bar `--color-surface` (putih) yang berbeda dari latar halaman.

## 2. Skala tipografi

### 2.1 Token baru (sudah ditambahkan di `src/styles/tokens.css` di L1, belum dipakai)

Enam peran untuk teks Latin. Setiap peran punya tiga token: ukuran, ketebalan, dan tinggi baris. Tiga properti itu selalu ditulis bersama.

| Peran     | Token ukuran       | Ukuran | Ketebalan | Tinggi baris | Dipakai untuk                                                                                       |
| --------- | ------------------ | -----: | --------: | -----------: | --------------------------------------------------------------------------------------------------- |
| Angka besar | `--type-display` |  36 px |       800 |          1.1 | angka pahlawan (3 item, skor kilat, streak), judul selebrasi, judul layar satu langkah di desktop |
| Judul layar | `--type-title`   |  24 px |       800 |          1.2 | h1 tiap layar, judul soal, judul modal, judul ringkasan, nilai statistik Profil                   |
| Judul kartu | `--type-heading` |  18 px |       800 |          1.3 | h2/h3: judul kartu, judul bagian, judul lembar bawah, banner tahap, judul kartu unit               |
| Isi       | `--type-body`      |  16 px |       600 |          1.5 | teks biasa, tombol (ketebalan 700 lewat `--font-weight-strong` seperti sekarang), input, menu desktop |
| Keterangan | `--type-caption`  |  14 px |       600 |         1.45 | teks sekunder, isi kartu kecil, segmented, toast, keterangan di bawah angka                       |
| Label     | `--type-label`     |  13 px |       700 |         1.25 | label bagian, chip, lencana angka, nomor pintasan, label kecil di bawah ikon                      |

Pola penulisan (salin persis):

```css
.title {
  font-size: var(--type-title);
  font-weight: var(--type-title-weight);
  line-height: var(--type-title-leading);
}
```

Aturan pakai:

- Teks Latin **hanya** memakai enam peran ini. Tidak ada `font-size` px mentah di luar daftar pengecualian (2.4).
- Ketebalan mengikuti peran. Pengecualian yang boleh: tombol dan tautan aksi selalu `--font-weight-strong` (700) apa pun ukurannya, dan teks yang ditekankan di dalam isi (`<b>`, nama di gelembung) memakai 700.
- Tinggi baris mengikuti peran. Boleh `line-height: 1` hanya untuk lencana angka dan angka di dalam lingkaran (sudah begitu sekarang) dan `var(--lh)` kertas surat.
- Tingkat rapat (`max-height`) tidak mengganti ukuran ke nilai di luar skala. Kalau perlu lebih kecil, turun satu peran (judul layar ke judul kartu, judul kartu ke isi). Ini menggantikan 21, 22, 19, 26, dan 30 px di tingkat rapat.
- CLAUDE.md aturan 5 diperbarui di L2: "Ketebalan lewat token peran tipografi (`--type-*-weight`): 800 untuk angka besar, judul layar, dan judul kartu; 700 untuk label dan tombol; 600 untuk isi dan keterangan." (Ini sama dengan aturan sekarang: h1 dan h2 800, tombol dan h3 700. Yang berubah hanya h3 judul kartu ikut 800 karena ukurannya sudah turun ke 18 px. Kalau pemilik ingin h3 tetap 700, ganti `--type-heading-weight` saja.)

### 2.2 Skala Jepang

Teks Jepang tampil lebih besar dari teks Latin di sekitarnya dan punya skala sendiri. Ketebalan mengikuti induk (font Jepang sistem), tinggi baris `--jp-leading` 1.35 kecuali ditulis lain di bawah.

| Token       | Ukuran | Dipakai untuk                                                                         | Menggantikan                         |
| ----------- | -----: | ------------------------------------------------------------------------------------- | ------------------------------------ |
| `--jp-sm`   |  20 px | kata Jepang di pilihan, bank kata, gelembung, contoh kecil, chip papan                | 17 sampai 22 px                      |
| `--jp-md`   |  24 px | kalimat soal (tinggi baris 1.45), isian, kana di jari peta                            | `--jp-sentence`, 24 sampai 28 px     |
| `--jp-lg`   |  32 px | kata di kartu, contoh besar, pilihan kana, pola tata bahasa                           | `--jp-word`, 30 sampai 36 px         |
| `--jp-xl`   |  44 px | kata baru di kartu kenalan, kanji gelembung, papan nama kota                          | 40 sampai 52 px                      |
| `--jp-hero` |  64 px | satu huruf soal (kartu kana), huruf besar romaji di kartu kana Latin                  | `--jp-kana`, 64 px                   |

Teks Jepang di tengah kalimat Latin tetap `Jp` dengan ukuran `inherit` (tidak berubah).

### 2.3 Emoji gambar kata

Emoji di tab Kata dan soal gambar bukan teks, tapi ditulis dengan `font-size`, jadi ikut token supaya seragam: `--emoji-sm` 28 px (sel tab Kata, tetes di kenalan), `--emoji-md` 44 px (emoji kecil soal, tingkat rapat), `--emoji-lg` 64 px (emoji soal gambar, kartu kenalan, lembar kata; menggantikan 56, 60, dan 72 px).

### 2.4 Pengecualian (boleh tetap di luar token)

| Berkas                                      | Selektor                    | Alasan                                                                                     |
| ------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------ |
| `ui/Logo.module.css`, `app/Splash.module.css`, `welcome/Welcome.module.css` | `.logo`, `.lockup` | ukuran logo dari `--logo-size`                                     |
| `ui/Jp.module.css`                          | `.inherit`, `.glyph`        | `inherit` dan rumus glif cair yang mengecilkan huruf panjang                               |
| `kana/KanaTable.module.css`                 | `.tileGlyph`                | glif ubin cair; tulis ulang jadi `clamp(var(--jp-sm), 7vw, 30px)`                         |
| `letter/Letter.module.css`                  | `.text`, `@media .text`, `.text ruby rt` | kertas surat bergaris 34 px (17 px, 18 px desktop, furigana 8,5 px); lihat bagian 8 |
| `onboarding/Onboarding.module.css`          | `.optionIcon` (dua aturan)  | ini ukuran ikon, ganti dengan `width`/`height` ikon, bukan `font-size`                     |
| `screens/dev/*`                             | semua                       | halaman pengembangan; galeri komponen menampilkan skala baru (bagian 5)                    |
| `app/TabIcons.module.css`                   | `.detailText`               | huruf あ di dalam ikon 28 px (14 px di koordinat SVG)                                       |

### 2.5 Pemetaan token lama

| Lama                   | Baru                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `--text-micro`         | `--type-label`                                                                         |
| `--text-small`         | `--type-caption`                                                                       |
| `--text-body`          | `--type-body`                                                                          |
| `--text-card-title`    | `--type-heading`                                                                       |
| `--text-heading`       | `--type-heading`, kecuali **judul layar** (bar atas Pengaturan, Lemari, Tentang, Pilih kota, Tiba, ringkasan Ulangan, masuk) yang naik ke `--type-title` |
| `--text-title`         | `--type-title`                                                                         |
| `--text-display`       | `--type-display`                                                                       |
| `--jp-kana`, `--jp-word`, `--jp-sentence` | `--jp-hero`, `--jp-lg`, `--jp-md`                                   |

Pemetaan per aturan (412 baris) ada di **Lampiran A**. L2 mengikutinya baris demi baris. Setelah semuanya pindah, token `--text-*` dan `--jp-kana/word/sentence` dihapus dari `tokens.css` (dan dari `ComponentGallery`).

## 3. Aturan perataan

Prinsip: **satu sumbu tengah per layar.** Judul, isi utama, dan tombol berbaris di sumbu tengah kolom. Rata kiri hanya untuk isi yang dibaca baris demi baris atau dipindai sebagai daftar.

### 3.1 Per jenis elemen

| Elemen                                                      | Perataan                                                     | Pola CSS                                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Judul layar (h1), termasuk di bar atas dengan tombol kembali | tengah                                                       | `page.title`; bar atas `page.topBar` (grid `44px 1fr 44px`), judul di kolom tengah |
| Judul soal dan kalimat soal                                 | tengah                                                       | `Exercises .title { text-align: center }`                                    |
| Judul bagian di atas kisi kartu (Latihan pilihan, Kosakatamu) | tengah, keterangan angka di bawahnya                         | `page.cardHead` + `page.cardTitle`                                           |
| Label kelompok di atas kisi atau daftar sel (Dasar · Gojūon, Unit 1 · Makan dan Minum) | tengah, dengan garis tipis di kiri dan kanan (pola garis unit di peta) | `page.sectionLabel`                              |
| Kepala kartu (judul + chip atau hitungan)                   | tengah; chip atau hitungan di bawah judul, bukan di sampingnya | `page.cardHead`                                                              |
| Isi kartu pendek (paling banyak dua baris), angka, bilah    | tengah                                                       | `text-align: center` di kartu                                                |
| Kartu pilihan berikon (latihan pilihan, statistik, kota)    | ikon di atas nama, keduanya tengah                           | `flex-direction: column; align-items: center; text-align: center`           |
| Tombol                                                      | label selalu tengah; tombol penuh selebar kolom di HP; tombol tunggal yang tidak penuh di tengah | `Button` (tidak berubah)                     |
| Pilihan jawaban, ubin huruf, sel kata                       | tengah (tidak berubah)                                       |                                                                              |
| **Rata kiri:** paragraf lebih dari dua baris (Tentang, Sumber, Privasi, panduan unit, kartu penjelasan) | kiri | tidak diubah                                                          |
| **Rata kiri:** daftar baris (pengaturan, daftar kata Kosakatamu, lencana, surat, opsi onboarding dan tes penempatan) | kiri, label grup pengaturan (`page.section`) ikut kiri | tidak diubah                                      |
| **Rata kiri:** surat, gelembung obrolan dan gelembung tuan rumah tab (`TabHost`), formulir masuk | kiri (gelembung obrolan mengikuti sisi pembicara) | tidak diubah                                              |
| **Baris dengan aksi di samping:** banner tahap (tombol Lompat), baris kota di peta (Ganti kota), kartu unit (tombol panduan), lembar umpan balik (ikon + teks + tombol lapor), kartu desktop kanan (cincin + teks) | teks kiri, aksi kanan | tidak diubah. Kalau satu keadaan elemen punya aksi samping, pola baris dipakai di semua keadaannya |
| Kartu pahlawan berilustrasi (kartu Ulangan dengan kucing di kanan, kepala Profil) | tidak berubah                                        |                                                                              |

### 3.2 Per jenis layar

| Jenis layar                                              | Aturan                                                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Tab (Belajar, Ulangan, Huruf, Kata, Profil)              | judul tengah, kartu ringkas tengah, label kelompok bergaris tengah, daftar kiri                              |
| Satu langkah (soal, ringkasan, kenalan, adopsi, onboarding, tes, masuk, tiba, modal) | semuanya tengah kecuali daftar opsi, gelembung, dan lembar umpan balik; di desktop isi dan tombol utama satu blok di tengah layar (bagian 5) |
| Halaman dengan bar atas (Pengaturan, Lemari, Pilih kota, Tentang) | judul tengah di bar atas; isi mengikuti jenisnya (Pengaturan dan Tentang kiri, Lemari dan Pilih kota tengah) |
| Desktop                                                  | aturan yang sama di kolom tengah; menu kiri dan panel kanan tetap daftar rata kiri                           |

### 3.3 Kelas bersama baru di `src/components/app/Page.module.css`

```css
.title {
  font-size: var(--type-title);
  font-weight: var(--type-title-weight);
  line-height: var(--type-title-leading);
  text-align: center;
}

/* Bar atas dengan tombol kembali: judul di tengah, kolom kanan kosong seukuran tombol supaya judul benar-benar di tengah. */
.topBar {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  display: grid;
  grid-template-columns: var(--tap-min) 1fr var(--tap-min);
  align-items: center;
  gap: var(--space-1);
  height: 64px;
  padding: 0 var(--space-3);
  border-bottom: 2px solid var(--color-border);
  background: var(--color-background);
}

.topTitle {
  font-size: var(--type-title);
  font-weight: var(--type-title-weight);
  line-height: var(--type-title-leading);
  text-align: center;
}

/* Label kelompok di atas kisi: tengah dengan garis tipis di kedua sisi, seperti garis unit di peta. */
.sectionLabel {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--type-label);
  font-weight: var(--type-label-weight);
  line-height: var(--type-label-leading);
}

.sectionLabel::before,
.sectionLabel::after {
  flex: 1;
  height: 2px;
  background: var(--color-border);
  content: '';
}

/* Kepala kartu atau bagian: judul di tengah, chip atau hitungan di bawahnya. */
.cardHead {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  text-align: center;
}

.cardTitle {
  font-size: var(--type-heading);
  font-weight: var(--type-heading-weight);
  line-height: var(--type-heading-leading);
}
```

`.small`, `.micro`, `.section`, dan `.chip` di berkas yang sama pindah ke `--type-caption` dan `--type-label` (dengan ketebalan dan tinggi barisnya). `.section` (label grup pengaturan) tetap rata kiri.

## 4. Bar tab baru

Revisi setelah pemilik melihat versi garis abu ("tetep harus berwarna, jangan abu polos", warnanya yang soft): ikon tetap berwarna sesuai identitas tiap tab, hanya ubin tombol di belakangnya yang dihapus.

### 4.1 Desain

- **Ikon berwarna lembut tanpa ubin.** Kotak 28 x 28 (digambar 30 px, `--tab-icon`), satu bentuk per tab: Belajar paw (bentuk paw logo), Ulangan lingkaran dengan panah putar, Huruf ubin bersudut bulat dengan あ, Kata onigiri dengan nori. Ukuran optik disamakan (lingkaran diameter 23, ubin 23 x 23, onigiri 23 lebar, paw 23,2 x 22,4).
- **Warna per tab dari token baru** (`tokens.css`, sudah di-commit di L1). Isian pastel dari keluarga warna lama tab, tepi 2 px dan detail di dalamnya warna tua dari keluarga yang sama (bukan putih di atas pastel):

  | Tab | Isian terang | Tepi dan detail terang | Isian gelap | Detail gelap |
  | --- | --- | --- | --- | --- |
  | Belajar (ai) | `--tab-learn` #c7d4fb | ai-700 #2e4aa6 | #9fb3f3 | ai-900 #1b2b57 |
  | Ulangan (matcha) | `--tab-review` #c4ecd4 | matcha-700 #1b7a4b | #8fd6ad | matcha-800 #135c38 |
  | Huruf (yama) | `--tab-kana` #fde4a6 | yama-800 #8a5a12 | #f5cf6e | yama-900 #3d2a00 |
  | Kata (beni) | `--tab-words` #ffd0c2 | beni-800 #9a2f1e | #f7a690 | beni-900 #3a120a |

  Di mode gelap ikon tanpa tepi (`--tab-*-line` sama dengan isian): pastel yang sedikit lebih tua sudah kontras di atas latar malam, dan tepi tua akan hilang di latar gelap.
- **Tidak aktif:** berwarna penuh, skala 0,9, tanpa titik.
- **Aktif:** ikon membesar ke skala 1,1 dengan sedikit pantulan (`transition: transform var(--duration-base) var(--ease-spring)`, 200 ms, mati di `prefers-reduced-motion`) dan **titik 5 px** (`--tab-dot`) warna `--color-text` di bawahnya. Titik netral karena tiap ikon punya warna sendiri. Aktif dibedakan oleh ukuran dan titik, bukan oleh perubahan warna.
- **Profil:** wajah kucing pengguna 30 px tanpa bingkai. Aktif: lingkaran tipis 2 px `--color-primary-ink` dengan celah 2 px warna latar, ditambah titik yang sama.
- **Lencana tetap:** angka Ulangan dan titik merah Huruf dan Profil tidak berubah posisinya; tepinya pindah dari `--color-surface` ke `--color-background`.
- **Bar:** latar `--color-background` (menyatu dengan halaman), garis atas 2 px `--color-border` tetap. Tinggi tab 58 px, area ketuk selebar seperlima layar.
- **HP (< 1024 px): tanpa tulisan.** Nama tab tetap di dalam tautan sebagai teks tersembunyi visual (`.navLabel`), jadi nama aksesibel tidak berubah dan tes yang mencari tautan lewat nama tetap lulus.
- **Desktop (menu kiri):** ikon yang sama dan nama di sampingnya (16 px, 700), tanpa kotak bergaris. Tidak aktif: nama `--color-text-2`. Aktif: ikon skala 1,1, nama `--color-text`, titik 5 px di sisi kiri butir. Arahkan kursor: latar `--color-background-2`. Ikon Pengaturan (`Icon name="settings"`) 28 px.

### 4.2 Kode

`src/components/app/TabIcons.tsx` (ganti seluruhnya):

```tsx
import type { ReactNode } from 'react'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import styles from './TabIcons.module.css'

type Tone = 'learn' | 'review' | 'kana' | 'words'

/*
 * Ikon tab berwarna lembut tanpa ubin: satu bentuk per tab (paw, lingkaran, ubin, onigiri) berisi warna pastel
 * keluarga warnanya, bertepi warna yang lebih tua (di mode gelap tanpa tepi), dengan detail warna tua di dalamnya.
 */
function Frame({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={styles.icon} data-tone={tone}>
      {children}
    </svg>
  )
}

export function LearnIcon() {
  return (
    <Frame tone="learn">
      <svg x="2.4" y="2.8" width="23.2" height="22.4" viewBox="6 9 52 50" overflow="visible">
        <path d={PAW_PAD} className={styles.shape} vectorEffect="non-scaling-stroke" />
        {PAW_TOES.map((toe) => (
          <ellipse
            key={toe.cx}
            cx={toe.cx}
            cy={toe.cy}
            rx={toe.rx}
            ry={toe.ry}
            transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
            className={styles.shape}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </Frame>
  )
}

export function ReviewIcon() {
  return (
    <Frame tone="review">
      <circle cx="14" cy="14" r="11.5" className={styles.shape} />
      <path d="M14 8.4a5.6 5.6 0 1 1-5.6 5.6" className={styles.detailLine} />
      <path d="M6.2 13.9l2.2-2.4 2.2 2.4" className={styles.detailLine} />
    </Frame>
  )
}

export function KanaIcon() {
  return (
    <Frame tone="kana">
      <rect x="2.5" y="2.5" width="23" height="23" rx="7" className={styles.shape} />
      <text x="14" y="19.4" textAnchor="middle" lang="ja" className={styles.detailText}>
        あ
      </text>
    </Frame>
  )
}

export function WordsIcon() {
  return (
    <Frame tone="words">
      <path
        d="M14 3.2c1.9 0 2.9 1.1 4.1 3.1l5.6 9.6c1.9 3.3 1 7.6-3.2 7.8H7.5c-4.2-.2-5.1-4.5-3.2-7.8l5.6-9.6c1.2-2 2.2-3.1 4.1-3.1z"
        className={styles.shape}
      />
      <path d="M10.2 16.2h7.6v7.4h-7.6z" className={styles.detailFill} />
    </Frame>
  )
}
```

`src/components/app/TabIcons.module.css` (ganti seluruhnya):

```css
/* Warna tiap ikon dari token --tab-* (pastel, tepi, dan detail) di tokens.css, terang dan gelap. */
.icon {
  width: var(--tab-icon);
  height: var(--tab-icon);
  overflow: visible;
}

.icon[data-tone='learn'] {
  --tone: var(--tab-learn);
  --tone-line: var(--tab-learn-line);
  --tone-ink: var(--tab-learn-ink);
}

.icon[data-tone='review'] {
  --tone: var(--tab-review);
  --tone-line: var(--tab-review-line);
  --tone-ink: var(--tab-review-ink);
}

.icon[data-tone='kana'] {
  --tone: var(--tab-kana);
  --tone-line: var(--tab-kana-line);
  --tone-ink: var(--tab-kana-ink);
}

.icon[data-tone='words'] {
  --tone: var(--tab-words);
  --tone-line: var(--tab-words-line);
  --tone-ink: var(--tab-words-ink);
}

.shape {
  fill: var(--tone);
  stroke: var(--tone-line);
  stroke-width: var(--tab-icon-line);
  stroke-linejoin: round;
}

.detailLine {
  fill: none;
  stroke: var(--tone-ink);
  stroke-width: 2.2px;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.detailFill,
.detailText {
  fill: var(--tone-ink);
}

.detailText {
  font-family: var(--font-jp);
  font-size: 14px;
  font-weight: var(--font-weight-heavy);
}
```

`src/components/app/TabBar.tsx`: setiap nama tab dibungkus `<span className={styles.navLabel}>{t.nav.learn}</span>` (lima tempat; teks `sr-only` lencana di belakangnya tidak berubah), dan pembungkus wajah kucing Profil menjadi `<span className={cx(styles.iconWrap, styles.catWrap)}>` dengan `<Cat face size={30} animated={false} label="" />`.

`src/components/app/App.module.css`: ganti blok `.tabbar`, `.tab`, `.tabActive` dengan berikut, lalu ubah `border: 2px solid var(--color-surface)` di `.badge` dan `.dot` menjadi `var(--color-background)`.

```css
.tabbar {
  position: sticky;
  bottom: 0;
  z-index: var(--z-nav);
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 4px 8px calc(4px + env(safe-area-inset-bottom));
  border-top: 2px solid var(--color-border);
  background: var(--color-background);
}

/* Ikon berwarna tanpa kotak; tab aktif sedikit membesar (dengan pantulan) dan bertitik di bawahnya. */
.tab {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 58px;
  color: var(--color-text-2);
}

.tab > :first-child {
  transform: scale(0.9);
  transition: transform var(--duration-base) var(--ease-spring);
}

.tab::after {
  position: absolute;
  bottom: 3px;
  width: var(--tab-dot);
  height: var(--tab-dot);
  border-radius: 50%;
  content: '';
}

.tabActive {
  --tab-cat-ring: 0 0 0 2px var(--color-background), 0 0 0 4px var(--color-primary-ink);
  color: var(--color-text);
}

.tabActive > :first-child {
  transform: scale(1.1);
}

.tabActive::after {
  background: var(--color-text);
}

@media (prefers-reduced-motion: reduce) {
  .tab > :first-child {
    transition: none;
  }
}

/* Di HP tab hanya ikon; namanya tetap dibaca pembaca layar. Di desktop tampil di samping ikon. */
@media (max-width: 1023px) {
  .navLabel {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

/* Profil aktif: lingkaran tipis di sekeliling wajah kucing, diisi kelas aktif lewat --tab-cat-ring. */
.catWrap {
  border-radius: 50%;
  box-shadow: var(--tab-cat-ring, none);
}
```

`src/components/app/Desktop.module.css`: ganti `.item`, `.item:hover`, dan `.itemActive` dengan berikut (aturan `.item > :first-child { flex-shrink: 0 }` yang sudah ada tetap). `DesktopNav.tsx`: ikon Pengaturan `size={28}`.

```css
.item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 52px;
  padding: 6px 14px 6px 22px;
  border-radius: 14px;
  color: var(--color-text-2);
  font-size: var(--type-body);
  font-weight: var(--font-weight-strong);
  line-height: var(--type-body-leading);
}

.item::before {
  position: absolute;
  left: 6px;
  width: var(--tab-dot);
  height: var(--tab-dot);
  border-radius: 50%;
  content: '';
}

.item > :first-child {
  transition: transform var(--duration-base) var(--ease-spring);
}

.item:hover {
  background: var(--color-background-2);
}

.itemActive {
  --tab-cat-ring: 0 0 0 2px var(--color-background), 0 0 0 4px var(--color-primary-ink);
  color: var(--color-text);
}

.itemActive > :first-child {
  transform: scale(1.1);
}

.itemActive::before {
  background: var(--color-text);
}

@media (prefers-reduced-motion: reduce) {
  .item > :first-child {
    transition: none;
  }
}
```

### 4.3 Aksesibilitas

- Nama aksesibel tautan tidak berubah (teks tersembunyi visual, bukan `aria-label` baru), jadi `flows.spec.ts` (`getByRole('link', { name: /^Huruf/ })`) dan `desktop.spec.ts` tetap lulus.
- Area ketuk: tiap tab selebar seperlima bar dan 58 px tinggi.
- Aktif tidak hanya warna: ukuran ikon dan titik.
- Kontras (unsur grafis, minimal 3:1): di mode terang tepi ai-700, matcha-700, yama-800, dan beni-800 di atas washi semuanya di atas 5:1, dan detail warna tua di atas isian pastelnya di atas 4:1. Di mode gelap isian pastel di atas latar malam di atas 7:1, dan detail tua di atas pastel di atas 6:1. Titik `--color-text` di atas latar lebih dari 12:1.

### 4.4 Dokumen

- `docs/Keputusan_atum.md` bagian 6 "Identitas": ganti kalimat ikon bar tab menjadi: "Ikon bar tab dan menu desktop (`TabIcons.tsx`) berwarna lembut tanpa ubin: satu bentuk per tab berisi pastel keluarga warnanya dengan tepi dan detail warna tua dari keluarga yang sama (token `--tab-*`, terang dan gelap): Belajar paw ai, Ulangan lingkaran panah putar matcha, Huruf ubin あ yama, Kata onigiri beni. Tab tidak aktif tetap berwarna penuh sedikit lebih kecil; tab aktif membesar dengan sedikit pantulan dan bertitik 5 px di bawah ikon (di desktop di kiri butir). Di HP tanpa tulisan (nama tetap untuk pembaca layar), di desktop nama di samping ikon. Profil tetap wajah kucingmu tanpa bingkai, aktif ditandai lingkaran tipis dan titik."
- Bagian 10 Pengecualian gerak: tidak perlu entri baru (pantulan 200 ms).
- Bagian 6 tambahan "Tipografi dan perataan": ringkasan bagian 2, 3, dan 5 dokumen ini.
- CLAUDE.md aturan 5 (bagian 2.1) dan aturan 9 (layar satu langkah di desktop, bagian 5), serta tabel Keputusan bagian 6, menyebut tipografi dan perataan.

## 5. Layar satu langkah di desktop

Masukan pemilik (monitor tinggi sekitar 1300 px): di "Buat kucingmu" dan onboarding 1/3 isinya menempel di atas dengan ruang kosong panjang, dan tombol utama ada di bar bawah terpisah di pojok kanan bawah. Onboarding 2/3 sudah di tengah, tapi tombol Lanjut tetap sekitar 450 px di bawah pilihan terakhir. Alasan pemilik: jangkauan mouse dari pilihan ke tombol harus dekat.

### 5.1 Aturan (desktop, mulai 1024 px)

- **Grup isi satu blok di tengah.** Judul, pilihan, keterangan, dan tombol utama membentuk satu blok yang dipusatkan vertikal dan horizontal di ruang di bawah bar atas. Bar progres dan tombol kembali tetap di atas.
- **Tombol utama menempel di grup isi**, tepat di bawah pilihan dengan jarak `--space-6`, bukan di bar bawah layar. Tombol di tengah kolom, lebar `min(100%, 360px)`. Tombol kedua (Aku belum tahu, Kembali) di sebelah kiri tombol utama dalam baris yang sama dan baris itu di tengah.
- **Tanpa garis atas bar bawah** dan tanpa `position: sticky` di desktop.
- **Isi tinggi:** kalau blok lebih tinggi dari layar, blok mulai dari atas dan halaman bergulir (pola `margin-block: auto` di dalam kolom flex, sama dengan `justify-content: safe center`), jadi tidak pernah terpotong.
- **Isi pendek dan tinggi berbeda antar langkah** (onboarding 1/3, 2/3, 3/3): semua langkah memakai pola yang sama, jadi posisi blok mengikuti tingginya sendiri dan tombol selalu tepat di bawah pilihan. Bar atas tidak bergerak antar langkah.

Pola CSS (salin di blok `@media (min-width: 1024px)` tiap layar, dengan nama kelas layar itu):

```css
/* Grup isi + tombol utama satu blok di tengah layar desktop. */
.screen > .body {
  flex: 0 0 auto;
  margin-top: auto;
}

.screen > .foot {
  position: static;
  flex-direction: row-reverse;
  justify-content: center;
  gap: var(--space-3);
  margin-bottom: auto;
  padding: var(--space-6) var(--space-5) var(--space-8);
  border-top: 0;
}

.screen > .foot > button {
  width: min(100%, 360px);
}
```

Ganti aturan lama di blok desktop yang sama: `.foot { justify-content: flex-end; padding: var(--space-6) max(20px, calc((100% - 640px) / 2)); border-top: 2px solid var(--color-border); }` dan `.foot > button { width: auto; min-width: 200px; }`. `Onboarding .body[data-grid] { align-content: start }` dihapus.

### 5.2 Per layar

| Layar | Berkas | Kelas (isi / tombol) | Perubahan |
| --- | --- | --- | --- |
| Kenalan (sapaan, bahasa, cerita) dan Buat kucingmu | `screens/intro/Intro.module.css` | anak tengah `.screen` / `.foot` | pola 5.1 dengan `.screen > :not(.top):not(.foot)` sebagai isi. Buat kucingmu: panggung kucing dan panel pilihan sama tinggi (`align-items: stretch` di grid dua kolom, panggung `height: 100%`), kartu sifat 2 x 2 dengan isi di tengah kartu (`justify-content: center` dan padding sama di empat sisi) |
| Onboarding 1/3, 2/3, 3/3 | `screens/onboarding/Onboarding.module.css` | `.body` / `.foot` | pola 5.1; judul tengah (bagian 3) |
| Tes awal (pengantar dan hasil) | `screens/placement/Placement.module.css` | `.body` / `.foot` | pola 5.1 |
| Soal tes awal dan soal pelajaran | `components/player/Player.module.css` | `.body` / `.foot` | pola 5.1 (Periksa dan Aku belum tahu tepat di bawah pilihan). Lembar umpan balik di desktop pindah ke tempat bar tombol (panel di bawah pilihan selebar kolom, bukan bar selebar layar di dasar), supaya Lanjut berada di tempat Periksa tadi. Lihat keputusan di bagian 11 |
| Ringkasan sesi | `screens/lesson/Lesson.module.css` | `.summaryBody` / `.footer` | pola 5.1 |
| Masuk | `screens/login/Login.module.css` | | sudah dua panel dengan tombol di dalam panel kanan; tidak berubah |
| Sambutan (`/mulai`) | `screens/welcome/Welcome.module.css` | | sudah satu blok di tengah dengan tombol menempel; tidak berubah |
| Tiba | bagian 6 | | |

### 5.3 HP

Di HP (< 1024 px) tombol utama **tetap lengket di bawah**. Alasannya: aturan muat tanpa gulir di 360 x 640 sampai 430 x 932 (CLAUDE.md aturan 9) lebih mudah dipenuhi kalau tombol di tempat tetap, ibu jari menjangkau dasar layar paling mudah, dan isi sudah dipusatkan di ruang di atas tombol (`justify-content: safe center`, tingkat HP tinggi `min-height: 820px`). Jangkauan mouse yang menjadi alasan pemilik tidak berlaku di layar sentuh.

## 6. Adegan penuh di desktop

Masukan pemilik untuk layar tiba (`/tiba`, Fukuoka, "Kamu sudah tiba!") di 1800 x 1320: adegan dipaku di kolom HP sekitar 480 x 730 di atas, ruang kosong sekitar 430 px, lalu panel teks dan tombol di dasar layar; kiri dan kanan kosong.

### 6.1 Usul (dipilih untuk L2): adegan setinggi layar, panel di samping

- Adegan (gambar 400 x 616 berdiri) diperbesar setinggi layar dengan rasio terjaga: `height: min(calc(100dvh - 48px), 980px); aspect-ratio: 400 / 600`, sudut `--radius-card` besar (28 px) dan garis `--color-border`.
- Panel teks dan tombol menjadi kartu 360 px **di samping kanan adegan**, dipusatkan vertikal terhadap adegan. Adegan dan panel satu blok di tengah layar (`flex-direction: row; justify-content: center; align-items: center; gap: var(--space-6)`).
- Di layar desktop yang pendek (1024 x 700) adegan sekitar 420 x 650 dan panel tetap di samping, jadi tidak ada gulir.
- Tanpa aset baru: satuan `--u` adegan sudah mengikuti ukuran wadahnya (`container-type: size`), jadi kucing, tuan rumah, dan gelembung ikut membesar.

Berlaku untuk semua layar beradegan penuh:

| Layar | Berkas | Catatan |
| --- | --- | --- |
| Tiba dan jalan-jalan kota (plaza, yatai, Momochi, peron) | `screens/arrival/Arrival.module.css` | `.root` jadi baris, `.view` setinggi layar, `.panel` kartu di samping (maket di artifact) |
| Klip tiba Shinkansen | `screens/arrival/CityArrival.module.css` | `.root` sama; gambar 3D 1200 x 1848 sudah cukup tajam sampai tinggi sekitar 1300 px |
| Obrolan kucing | `screens/chat/Chat.module.css` | latar 400 x 260 dipakai di kolom 680 px; tidak berubah di L2 (sudah desktop), hanya diperiksa |
| Cerita bergambar | `screens/story/Story.module.css` | gambar di kolom tengah; tidak berubah, hanya diperiksa |

### 6.2 Alternatif: adegan lebar (langkah terpisah, tidak di L2)

Latar diperluas ke samping (misalnya 1000 x 616) sehingga adegan mengisi layar lebar dan panel bisa di bawah. Biayanya:

| Aset | Generator | Biaya |
| --- | --- | --- |
| Plaza, yatai, Momochi, beserta lapisan depan (`*-fg.svg`) | `walk.py` (783 baris), satuan gambar 400 x 616 | sedang sampai besar: tiap adegan perlu isi tambahan di kiri dan kanan (bangunan, pohon, orang) dan titik jalan kucing ditata ulang |
| Peron Hakata | `kota.py` (221 baris) | sedang: peron dan kereta diperpanjang |
| Klip tiba 3D (5 gambar) | `shinkansen3d/render.mjs` | kecil sampai sedang: kamera dirender ulang dengan rasio lebar, tapi model stasiun mungkin perlu diperpanjang supaya tepinya tidak terlihat; butuh three.js |
| Latar obrolan (11 tempat) | `scenes.py` | tidak perlu (sudah 400 x 260 dan `slice`) |

Saran: kerjakan 6.1 dulu di L2. Adegan lebar baru dipertimbangkan kalau pemilik masih merasa kosong di monitor sangat lebar; kalau ya, jadikan langkah gambar tersendiri (Opus) per adegan.

## 7. Daftar kota

Masukan pemilik: tiap kartu kota di `/kota` terbuka penuh (gambar kota, plang, daftar "Setelah kota ini kamu bisa", progres, Masuk, Putar lagi animasi tiba), jadi halaman terlalu panjang.

### 7.1 Desain

- **Tampilan awal tiap kota hanya plang stasiun** (`StationSign`): kana, kanji, romaji, siluet kota, panah ke stasiun sebelum dan sesudahnya, ditambah satu baris status di atas plang: nomor kota ("Kota 2 · Dasar") di kiri dan penanda di kanan ("Kamu di sini", "Terkunci" dengan ikon gembok, atau "Selesai" dengan centang emas), lalu bilah progres tipis di bawah plang.
- **Plang adalah tombol buka-tutup** (`<button aria-expanded aria-controls>` membungkus baris status dan plang; nama aksesibel dari label plang yang sudah ada, `t.city.sign`). Isi yang terbuka: gambar kota, daftar bisa apa, progres dengan angka, Masuk ke kota, Putar lagi animasi tiba, atau syarat buka dan Ambil tes tiket untuk kota terkunci.
- **Buka-tutup di tempat**, bukan lembar bawah: konteks kota lain tetap terlihat dan urutan kota terbaca sebagai rute. Satu terbuka sekaligus (membuka kota lain menutup yang tadi). Saat halaman dibuka, kota sekarang terbuka.
- **Gerak:** tinggi isi lewat `grid-template-rows: 0fr` ke `1fr` dengan `transition` 200 ms (`--duration-base`), panah kecil berputar 180°; tanpa gerak di `prefers-reduced-motion`. Saat terbuka, kartu digulir ke layar dengan `scrollIntoView({ block: 'nearest' })`.
- **Desktop:** kolom tengah sama; plang tertutup berjajar satu kolom (rute dibaca dari atas ke bawah).

### 7.2 Berkas

| Berkas | Perubahan |
| --- | --- |
| `screens/city/CityPicker.tsx` | state `open` (id kota, awalnya kota sekarang); kartu dipecah jadi kepala (tombol: status + `StationSign` + bilah tipis) dan isi (`id` untuk `aria-controls`, `hidden` saat tertutup setelah transisi atau `inert`); label "Selesai" baru di `t.city` (id dan en) kalau `unitsDone === unitsTotal` |
| `screens/city/CityPicker.module.css` | `.number`, `.chip`, `.lockBadge` pindah dari atas gambar ke baris status (tidak `position: absolute`); isi memakai grid `0fr`/`1fr`; bar atas `page.topBar` (bagian 3) |
| `src/strings/id.ts`, `en.ts` | `t.city.done` ("Selesai", "Done"), `t.city.toggle(name)` bila perlu |
| `tests/e2e/city.spec.ts` | tes yang memeriksa isi kartu kota (gambar, daftar bisa apa, Masuk) membuka plang kota itu dulu; pemeriksaan `getByRole('img', { name: /Papan stasiun/ })` tetap jalan karena plang tetap `role="img"` di dalam tombol |

### 7.3 Siluet Okayama (tugas gambar)

Plang Okayama belum punya siluet (`SKYLINES` di `src/screens/home/CityBoard.tsx` hanya punya `fukuoka` dan `hiroshima`; siluet digambar tangan di berkas itu, bukan di `tools/scene-generator`). Tambahkan `okayama` dengan gaya yang sama (tiga bagian kiri, tengah yang diregangkan, kanan; kelas `skyBack`, `skyHill`, `skyStone`, `skySea`, `skySun`): Kastel Okayama hitam bertingkat (kastel gagak) di kiri, bukit dan pepohonan Kōrakuen di tengah dengan Sungai Asahi, dan rumah teh atau jembatan taman di kanan dengan matahari. Kalau perlu warna baru, daftarkan `--skyline-*` di `tokens.css` (terang dan gelap). Langkah terpisah (Opus) karena butuh gambar.

## 8. Daftar perubahan per berkas

Kolom "Tipografi" berarti: ganti setiap `font-size` sesuai Lampiran A, tambahkan `font-weight` dan `line-height` token peran yang sama, dan hapus `font-weight`/`line-height` lama di aturan itu kecuali pengecualian di 2.1. Jumlah dalam kurung = jumlah aturan.

| Berkas | Tipografi | Perataan dan lainnya |
| --- | --- | --- |
| `styles/tokens.css` | | L1 menambah token `--type-*`, `--jp-sm` sampai `--jp-hero`, `--emoji-*`, `--tab-*`. L2 terakhir menghapus `--text-*`, `--jp-kana`, `--jp-word`, `--jp-sentence` |
| `styles/global.css` | `body` ke `--type-body` (1) | |
| `components/app/Page.module.css` | (5) | `.title` tengah; tambah `.topBar`, `.topTitle`, `.sectionLabel`, `.cardHead`, `.cardTitle` (3.3) |
| `components/app/TabIcons.tsx`, `TabIcons.module.css` | | ganti seluruhnya (4.2); token warna `--tab-*` sudah ada di `tokens.css` |
| `components/app/TabBar.tsx` | | `navLabel`, `catWrap`, `Cat` 30 px (4.2) |
| `components/app/App.module.css` | (5); `.tab` tidak lagi punya `font-size` | blok bar tab baru, tepi lencana (4.2) |
| `components/app/Desktop.module.css`, `DesktopNav.tsx` | (5); `.cardTitle` ke `--type-heading` | menu tanpa kotak, ikon membesar dan titik kiri saat aktif, ikon Pengaturan 28 (4.2) |
| `components/app/` lain (`BarChart`, `CatLooks`, `CostumeReward`, `RewardFly`, `CatPile`, `Splash`, `KobanIcon`, `TabHost`) | sesuai Lampiran A | `TabHost` gelembung tetap kiri |
| `components/ui/Button.module.css` | `--type-body`, ketebalan tetap 700 | |
| `components/ui/Card.module.css` | `.title` ke `--type-heading` | |
| `components/ui/BottomSheet.module.css` | `.title` ke `--type-heading` | judul lembar tengah (`text-align: center`) |
| `components/ui/Modal.module.css` | `.title` ke `--type-title` | sudah tengah, periksa |
| `components/ui/Jp.module.css` | `.kana` `--jp-hero`, `.word` `--jp-lg`, `.sentence` `--jp-md` (tinggi baris 1.2, 1.3, 1.45 tetap) | |
| `components/ui/ChoiceButton.module.css`, `ProgressBar`, `Skeleton`, dll. | sesuai Lampiran A | `ChoiceButton` rata kiri tetap (pilihan berikon panjang) |
| `components/exercises/Exercises.module.css` | (37) | `.title` tengah; aturan `@media (max-height: 720px)` `.title` turun ke `--type-heading`, `.bubbleJp` dihapus |
| `components/exercises/Hint.module.css` | (7) | |
| `components/player/Player.module.css` | (13) | lembar umpan balik tetap baris kiri (ikon + teks + lapor); `.cardTitle` kartu penjelasan tengah, paragrafnya kiri; desktop: pola 5.1 dan lembar umpan balik di tempat bar tombol (5.2) |
| `components/player/Teach.module.css`, `MarkerScene`, `ComboPop`, `ReportSheet` | sesuai Lampiran A | `MarkerScene .bubble` rata kiri tetap (gelembung) |
| `screens/home/Home.module.css`, `PawMap.module.css`, `CityBoard.module.css` | (9, 16, 11) | tidak berubah: baris kota, banner tahap, kartu unit memakai pola baris dengan aksi |
| `screens/review/Review.tsx`, `Review.module.css`, `PracticeModes.tsx`, `WordList.tsx`, `Flash.module.css` | (9, 10) | judul tengah lewat `page.title`; `.sectionTitle` ke `page.cardHead` + `page.cardTitle` (Latihan pilihan); `WordList` ganti `page.between` dengan `page.cardHead`, hitungan di bawah judul; `.mode` jadi kolom tengah (`align-items: center; justify-content: center; text-align: center; min-height: 112px`); `.cardTitle` lokal diganti `page.cardTitle`; Tantangan kilat (kartu lebar) tetap ikon di kiri nama, tapi isinya `justify-content: center`; kartu pahlawan tidak berubah; `Flash` `.text-align: right` (jam) tetap |
| `screens/kana/KanaTable.tsx`, `KanjiBoard.tsx`, `KanaTable.module.css` | (16) | `h2` kelompok `page.micro` jadi `page.sectionLabel`; `.tileGlyph` ke `clamp(var(--jp-sm), 7vw, 30px)` |
| `screens/words/WordBoard.tsx`, `Words.module.css` | (9) | `h3` unit `page.micro` jadi `page.sectionLabel`; `.cityHeading` `justify-content: center` |
| `screens/profile/Profile.tsx`, `LettersCard.tsx`, `Profile.module.css` | (14) | empat kepala kartu (`perjalanan`, `cap-stasiun`, `aktivitas`, `lencana`) dan `LettersCard` ganti `page.between` dengan `page.cardHead`, `styles.cardTitle` dengan `page.cardTitle`; paragraf ringkas Perjalanan (`page.small`) `text-align: center`; kartu kucing (wajah + nama + level) tetap baris; `.wardrobe` (tombol Lemari) dan `.letterRow` (daftar surat) tetap rata kiri |
| `screens/settings/Settings.tsx`, `Settings.module.css` | (5) | `header` pakai `page.topBar`, `h1` pakai `page.topTitle`, tambah `<span aria-hidden="true" />` sebagai kolom kanan; hapus `.top`, `.title` lokal; isi tetap kiri |
| `screens/wardrobe/Wardrobe.*`, `screens/about/About.*` (tiga halaman), `screens/city/CityPicker.*` | (12, 13, 9) | bar atas sama dengan Pengaturan (`page.topBar`, `page.topTitle`); paragraf Tentang kiri, isi Lemari dan Pilih kota tengah |
| `screens/lesson/Lesson.module.css`, `FingerDone`, `RomajiNotice`, `NotReady` | (16, 3, 1, 0) | ringkasan sudah tengah; desktop pola 5.1 (`.summaryBody` / `.footer`); `@media (max-height: 760px) .display` ke `--type-title` |
| `screens/intro/Intro.module.css`, `screens/onboarding/Onboarding.module.css`, `screens/placement/*`, `screens/login/Login.module.css`, `screens/welcome/Welcome.module.css` | (12, 13, 10, 14, 6) | desktop: pola 5.1 untuk Intro, Onboarding, Placement (5.2), Buat kucingmu panggung dan panel sama tinggi; judul dan isi tengah (`Onboarding .title` diberi `text-align: center`); opsi onboarding dan tes penempatan rata kiri tetap (daftar); `Onboarding` aturan `@media (max-height: 760px) .title` dihapus, aturan 680 px ke `--type-heading`; `.optionIcon` pakai ukuran ikon |
| `screens/arrival/*`, `screens/chat/*`, `screens/story/*`, `screens/letter/*` | (15, 8, 9, 18) | gelembung obrolan dan surat tetap kiri; `.title` Tiba dan Tiba di kota ke `--type-title`, tengah; desktop Tiba dan klip tiba: adegan setinggi layar dan panel di samping (6.1) |
| `screens/city/CityPicker.tsx`, `CityPicker.module.css`, `strings` | | plang buka-tutup (7.1, 7.2) |
| `screens/home/CityBoard.tsx` | | siluet `okayama` (7.3, langkah gambar) |
| `screens/dev/ComponentGallery.*` | | contoh tipografi menampilkan enam peran dan lima ukuran Jepang dengan nama tokennya |
| `demo/Demo.module.css` | sesuai Lampiran A | daftar preset tetap kiri |
| `docs/Keputusan_atum.md`, `CLAUDE.md` | | bagian 4.4; Keputusan bagian 6 "Desktop" diganti: bar bawah dengan tombol di kanan tidak dipakai lagi untuk kenalan, onboarding, tes penempatan, ringkasan, dan pemutar; adegan penuh memakai panel di samping; bagian 4 "Tiba di kota" dan daftar kota menyebut plang buka-tutup |

## 9. Urutan L2

Satu commit per langkah, semua pemeriksaan lulus di setiap commit.

1. **L2a Token dan pemetaan tipografi.** Ikuti Lampiran A berkas demi berkas (mulai dari `components/ui`, `components/app`, lalu `components/player`, `components/exercises`, lalu `screens/*`). Belum menghapus token lama. Galeri komponen diperbarui.
2. **L2b Bar tab.** Bagian 4.2 persis. Tidak mengubah tes.
3. **L2c Perataan.** Kelas bersama di `Page.module.css`, lalu berkas di bagian 8 kolom kanan.
4. **L2d Layar satu langkah di desktop.** Bagian 5: Intro, Onboarding, Placement, ringkasan, lalu pemutar (pemutar terakhir karena lembar umpan baliknya ikut pindah; kalau pemilik memilih bar lama untuk pemutar, lewati).
5. **L2e Adegan desktop.** Bagian 6.1 untuk Tiba dan klip tiba.
6. **L2f Daftar kota.** Bagian 7.1 dan 7.2.
7. **L2g Bersih-bersih.** Hapus token lama dari `tokens.css`; jalankan pemeriksaan grep (bagian 10); perbarui `Keputusan_atum.md` dan `CLAUDE.md`; terbitkan ulang artifact pratinjau aplikasi (`npm run build:artifact`).
8. **L3 (Opus, terpisah).** Siluet Okayama (7.3). Adegan lebar (6.2) hanya kalau pemilik memintanya.

## 10. Cara memeriksa

Setiap commit:

```sh
npm run typecheck && npm run lint && npm run format:check && npm run check:content && npm run build
PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test -c tests/playwright.config.ts tests/e2e/screens.spec.ts tests/e2e/desktop.spec.ts --trace off
```

Setelah L2b dan L2g juga `flows.spec.ts` (tab dicari lewat nama) dan `costume.spec.ts` (tautan Profil); setelah L2d `flows.spec.ts` dan `english.spec.ts` (alur onboarding dan pemutar); setelah L2f `city.spec.ts`. Sebelum L2 ditutup: seluruh e2e sekali.

Pemeriksaan grep setelah L2g (harus kosong):

```sh
grep -rn "var(--text-\(display\|title\|heading\|card-title\|body\|small\|micro\))\|var(--jp-\(kana\|word\|sentence\))" src
grep -rnE "font-size:\s*[0-9.]+px" src --include=*.css | grep -v "screens/dev/\|Letter.module.css\|TabIcons.module.css"
```

Pemeriksaan mata (tangkapan 390 x 844, 375 x 660, 1280 x 800, terang dan gelap, preset "Pelajar aktif" dan "Pengguna baru"): judul semua tab di sumbu tengah; tidak ada judul kartu yang patah karena chip; bar tab tanpa tulisan di HP dan dengan tulisan di desktop; tab aktif membesar dengan titik dan semua ikon tetap berwarna di terang dan gelap; lingkaran Profil tidak terpotong bar. Desktop 1440 x 1200 dan 1280 x 800 (gelap): Buat kucingmu, onboarding 1/3 sampai 3/3, tes awal, kenalan, dan ringkasan sesi berupa satu blok di tengah dengan tombol tepat di bawah pilihan; Tiba berupa adegan setinggi layar dengan panel di samping; daftar kota hanya plang dengan kota sekarang terbuka.

Risiko yang perlu diawasi:

- **Muat tanpa gulir.** Judul soal tetap 24 px (sebelumnya 24, rapat 21 jadi 18), judul onboarding 26 jadi 24, opsi onboarding 18 tetap. Kalau `screens.spec.ts` gagal di 360 x 640, turunkan peran di tingkat rapat (bukan menambah ukuran baru).
- **Bar tab lebih pendek** sekitar 6 px (tanpa tulisan) sehingga layar tab sedikit lebih lega; `scroll-margin` peta yang memperhitungkan tinggi bar tab (`PawMap`) diperiksa ulang.
- **Ikon menu desktop** sekarang berwarna lembut tanpa ubin; panel kanan tidak berubah.
- **Pemutar di desktop:** lembar umpan balik yang pindah ke tempat bar tombol tidak boleh menutupi pilihan; periksa soal yang tinggi (pasangkan, bank kata) di 1024 x 700.
- **`desktop.spec.ts`** belum memeriksa posisi tombol utama. L2d menambah asersi di tes onboarding desktop: jarak atas tombol Lanjut ke bawah pilihan terakhir paling banyak 80 px, dan tengah tombol berada dalam 40 px dari tengah kolom isi. Ini menjaga aturan 5.1 tetap berlaku.

## 11. Butuh keputusan pemilik

1. **Angka pahlawan turun ke 36 px.** "3 item" di Ulangan (44), skor Tantangan kilat (64), angka streak (48), dan hitungan pelajaran berikut (56) ikut `--type-display` 36 px. Kalau ingin lebih besar, tambahkan satu peran `--type-hero` 48 px (jadi tujuh ukuran Latin).
2. **Furigana surat 8,5 px** di bawah batas 13 px. Usul: jadikan pengecualian terdaftar (furigana kertas surat selalu setengah ukuran huruf supaya baris bergaris 34 px tidak bergeser), atau ganti furigana dengan ketuk untuk melihat bacaan seperti di tempat lain.
3. **Judul kartu 800.** Judul kartu (h3) ikut 800 seperti h2. Kalau ingin tetap 700, cukup ubah `--type-heading-weight`.
4. **Kartu Tantangan kilat** yang lebar: usul ikon tetap di kiri nama (satu baris) tapi isinya di tengah kartu. Alternatif: ikon di atas nama seperti empat kartu lain (kartu lebih tinggi).
5. **Pemutar soal di desktop.** Usul: ikut pola 5.1 (Periksa tepat di bawah pilihan) dan lembar umpan balik muncul di tempat bar tombol sebagai panel selebar kolom, sehingga Lanjut ada di tempat Periksa. Alternatif: pemutar tetap memakai bar bawah selebar layar seperti sekarang (lembar umpan balik tidak berubah).
6. **Panel tiba di samping atau di bawah adegan.** Usul: di samping (adegan bisa setinggi layar). Alternatif: di bawah adegan sebagai satu kolom (adegan lebih kecil supaya panel muat).
7. **Adegan lebar** (6.2): tidak dikerjakan sekarang kecuali pemilik memintanya.

## Lampiran A. Pemetaan per aturan

Dibuat otomatis dari audit L1 (nomor baris saat commit L1). "pengecualian" mengacu ke bagian 2.4. Token `--type-*` berarti tulis ukuran, ketebalan, dan tinggi baris peran itu.

| Berkas:baris | Selektor | Sekarang | Token baru |
|---|---|---|---|
| components/app/App.module.css:22 | `.stat` | 17px | `--type-body` |
| components/app/App.module.css:75 | `.tab` | var(--text-micro) | `--type-label` |
| components/app/App.module.css:106 | `.toast` | var(--text-small) | `--type-caption` |
| components/app/App.module.css:130 | `.seg > button` | 15px | `--type-caption` |
| components/app/App.module.css:196 | `.badge` | var(--text-micro) | `--type-label` |
| components/app/BarChart.module.css:26 | `.value` | var(--text-micro) | `--type-label` |
| components/app/BarChart.module.css:52 | `.labels` | var(--text-micro) | `--type-label` |
| components/app/CatLooks.module.css:93 | `.input` | var(--text-card-title) | `--type-heading` |
| components/app/CatLooks.module.css:136 | `.tab` | var(--text-micro) | `--type-label` |
| components/app/CatLooks.module.css:216 | `.groupTitle` | var(--text-body) | `--type-body` |
| components/app/CatLooks.module.css:288 | `.tileLabel` | var(--text-small) | `--type-caption` |
| components/app/CatLooks.module.css:296 | `.tileDetail` | var(--text-micro) | `--type-label` |
| components/app/CatLooks.module.css:316 | `.note` | var(--text-small) | `--type-caption` |
| components/app/CostumeReward.module.css:11 | `.name` | var(--text-body) | `--type-body` |
| components/app/CostumeReward.module.css:17 | `.line` | var(--text-small) | `--type-caption` |
| components/app/Desktop.module.css:17 | `.item` | var(--text-body) | `--type-body` |
| components/app/Desktop.module.css:51 | `.stat` | 17px | `--type-body` |
| components/app/Desktop.module.css:100 | `.levelChip` | var(--text-micro) | `--type-label` |
| components/app/Desktop.module.css:115 | `.cardTitle` | var(--text-body) | `--type-body` |
| components/app/Desktop.module.css:119 | `.muted` | var(--text-small) | `--type-caption` |
| components/app/Page.module.css:15 | `.title` | var(--text-title) | `--type-title` |
| components/app/Page.module.css:24 | `.small` | var(--text-small) | `--type-caption` |
| components/app/Page.module.css:29 | `.micro` | var(--text-micro) | `--type-label` |
| components/app/Page.module.css:98 | `.section` | var(--text-micro) | `--type-label` |
| components/app/Page.module.css:104 | `.chip` | var(--text-micro) | `--type-label` |
| components/app/RewardFly.module.css:180 | `.badge b` | var(--text-heading) | `--type-heading` |
| components/app/RewardFly.module.css:187 | `.badge small` | var(--text-micro) | `--type-label` |
| components/app/RewardFly.module.css:215 | `.plus` | var(--text-small) | `--type-caption` |
| components/app/Splash.module.css:12 | `.lockup` | 64px | pengecualian: logo |
| components/app/TabHost.module.css:27 | `.bubble` | var(--text-small) | `--type-caption` |
| components/app/TabHost.module.css:57 | `.plate` | var(--text-micro) | `--type-label` |
| components/app/TabHost.module.css:78 | `.inviteText` | var(--text-small) | `--type-caption` |
| components/app/TabHost.module.css:90 | `.inviteName` | var(--text-micro) | `--type-label` |
| components/app/TabHost.module.css:95 | `.go` | var(--text-small) | `--type-caption` |
| components/app/TabIcons.module.css:54 | `.kanaGlyph` | 17px | pengecualian: dihapus (ikon baru) |
| components/exercises/Exercises.module.css:1 | `.title` | 24px | `--type-title` |
| components/exercises/Exercises.module.css:7 | `.label` | var(--text-micro) | `--type-label` |
| components/exercises/Exercises.module.css:42 | `.kanaCardLatin` | 64px | `--jp-hero` |
| components/exercises/Exercises.module.css:46 | `.choiceHint` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:90 | `.romaji` | 24px | `--type-title` |
| components/exercises/Exercises.module.css:94 | `.kanaChoice` | 36px | `--jp-lg` |
| components/exercises/Exercises.module.css:99 | `.jpChoice` | 20px | `--jp-sm` |
| components/exercises/Exercises.module.css:157 | `.pictureEmoji` | 60px | `--emoji-lg` |
| components/exercises/Exercises.module.css:162 | `.pictureWord` | 20px | `--jp-sm` |
| components/exercises/Exercises.module.css:166 | `.fillSentence` | 22px | `--jp-md` |
| components/exercises/Exercises.module.css:277 | `.bubbleJp` | 21px | `--jp-sm` |
| components/exercises/Exercises.module.css:282 | `.bubbleKanji` | 44px | `--jp-xl` |
| components/exercises/Exercises.module.css:301 | `.signPlace` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:312 | `.signText` | 52px | `--jp-xl` |
| components/exercises/Exercises.module.css:318 | `.bubbleText` | var(--text-heading) | `--jp-sm` |
| components/exercises/Exercises.module.css:342 | `.matchTile` | var(--text-body) | `--type-body` |
| components/exercises/Exercises.module.css:366 | `.matchTile[lang='ja']` | 22px | `--jp-sm` |
| components/exercises/Exercises.module.css:436 | `.token` | 22px | `--jp-sm` |
| components/exercises/Exercises.module.css:454 | `.tokenWord` | var(--text-card-title) | `--jp-sm` |
| components/exercises/Exercises.module.css:475 | `.typeLabel` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:480 | `.typeInput` | 28px | `--jp-md` |
| components/exercises/Exercises.module.css:511 | `.chip` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:530 | `.note` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:672 | `.bubbleContext` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:715 | `.traceRomaji` | var(--text-heading) | `--type-heading` |
| components/exercises/Exercises.module.css:721 | `.traceHelp` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:789 | `.traceStatus` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:854 | `.wordNew` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:872 | `.wordEmoji` | 60px | `--emoji-lg` |
| components/exercises/Exercises.module.css:877 | `.wordEmojiSmall` | 40px | `--emoji-md` |
| components/exercises/Exercises.module.css:882 | `.wordJp` | 30px | `--jp-lg` |
| components/exercises/Exercises.module.css:887 | `.wordRomaji` | var(--text-small) | `--type-caption` |
| components/exercises/Exercises.module.css:892 | `.wordMeaning` | 22px | `--type-title` |
| components/exercises/Exercises.module.css:918 | `@media (max-height: 720px) » .title` | 21px | `--type-heading` |
| components/exercises/Exercises.module.css:948 | `@media (max-height: 720px) » .wordEmoji` | 50px | `--emoji-md` |
| components/exercises/Exercises.module.css:952 | `@media (max-height: 720px) » .wordJp` | 26px | `--jp-md` |
| components/exercises/Exercises.module.css:956 | `@media (max-height: 720px) » .bubbleJp` | 19px | pengecualian: hapus aturan (sudah jp-sm) |
| components/exercises/Hint.module.css:9 | `.text rt` | var(--text-micro) | `--type-label` |
| components/exercises/Hint.module.css:59 | `.popover` | var(--text-body) | `--type-body` |
| components/exercises/Hint.module.css:98 | `.reading` | var(--text-small) | `--type-caption` |
| components/exercises/Hint.module.css:115 | `.introChip` | var(--text-micro) | `--type-label` |
| components/exercises/Hint.module.css:136 | `.introJp` | 24px | `--jp-md` |
| components/exercises/Hint.module.css:143 | `.introText` | var(--text-small) | `--type-caption` |
| components/exercises/Hint.module.css:152 | `.introReading` | var(--text-small) | `--type-caption` |
| components/player/ComboPop.module.css:29 | `.badge` | var(--text-title) | `--type-title` |
| components/player/ComboPop.module.css:49 | `.overlay[data-page='10'] .badge` | var(--text-display) | `--type-display` |
| components/player/ComboPop.module.css:54 | `.word` | var(--text-body) | `--type-body` |
| components/player/MarkerScene.module.css:15 | `.chip` | var(--text-small) | `--type-caption` |
| components/player/MarkerScene.module.css:60 | `.bubbleJp` | var(--text-heading) | `--jp-sm` |
| components/player/MarkerScene.module.css:67 | `.title` | var(--text-heading) | `--type-title` |
| components/player/Player.module.css:33 | `.topLabel` | var(--text-small) | `--type-caption` |
| components/player/Player.module.css:41 | `.combo` | var(--text-micro) | `--type-label` |
| components/player/Player.module.css:73 | `.burstText` | var(--text-heading) | `--type-heading` |
| components/player/Player.module.css:262 | `.fbTitle` | 22px | `--type-title` |
| components/player/Player.module.css:282 | `.fbDetail` | var(--text-small) | `--type-caption` |
| components/player/Player.module.css:286 | `.fbAnswer` | 18px | `--type-heading` |
| components/player/Player.module.css:361 | `.cardRomaji` | 24px | `--type-title` |
| components/player/Player.module.css:380 | `.micro` | var(--text-micro) | `--type-label` |
| components/player/Player.module.css:387 | `.exampleWord` | 32px | `--jp-lg` |
| components/player/Player.module.css:407 | `.cardTitle` | var(--text-title) | `--type-title` |
| components/player/Player.module.css:420 | `.patternTitle` | 30px | `--jp-lg` |
| components/player/Player.module.css:440 | `.exampleJp` | 20px | `--jp-sm` |
| components/player/Player.module.css:570 | `.newChip` | var(--text-small) | `--type-caption` |
| components/player/ReportSheet.module.css:13 | `.kind` | var(--text-small) | `--type-caption` |
| components/player/ReportSheet.module.css:20 | `.field` | var(--text-small) | `--type-caption` |
| components/player/ReportSheet.module.css:44 | `.error` | var(--text-small) | `--type-caption` |
| components/player/ReportSheet.module.css:50 | `.message` | var(--text-body, 16px) | `--type-body` |
| components/player/Teach.module.css:11 | `.chip` | var(--text-small) | `--type-caption` |
| components/player/Teach.module.css:36 | `.emoji` | 56px | `--emoji-lg` |
| components/player/Teach.module.css:48 | `.word` | 44px | `--jp-xl` |
| components/player/Teach.module.css:54 | `.reading` | 40px | `--jp-xl` |
| components/player/Teach.module.css:63 | `.readingLabel` | var(--text-small) | `--type-caption` |
| components/player/Teach.module.css:85 | `.partKana` | 22px | `--jp-sm` |
| components/player/Teach.module.css:90 | `.partRomaji` | var(--text-micro) | `--type-label` |
| components/player/Teach.module.css:95 | `.romaji` | var(--text-heading) | `--type-heading` |
| components/player/Teach.module.css:100 | `.meaning` | var(--text-card-title) | `--type-heading` |
| components/player/Teach.module.css:121 | `.readingRow dt` | var(--text-micro) | `--type-label` |
| components/player/Teach.module.css:126 | `.readingRow dd` | var(--text-body) | `--type-body` |
| components/player/Teach.module.css:138 | `.exampleWord` | 30px | `--jp-lg` |
| components/player/Teach.module.css:143 | `.exampleWord rt` | var(--text-micro) | `--type-label` |
| components/player/Teach.module.css:148 | `.exampleMeaning` | var(--text-small) | `--type-caption` |
| components/player/Teach.module.css:170 | `.exampleWordSmall` | 24px | `--jp-md` |
| components/player/Teach.module.css:180 | `.mnemonic` | var(--text-small) | `--type-caption` |
| components/player/Teach.module.css:196 | `.mnemonicLabel` | var(--text-micro) | `--type-label` |
| components/player/Teach.module.css:231 | `.relationNote` | var(--text-small) | `--type-caption` |
| components/ui/BottomSheet.module.css:51 | `.title` | var(--text-card-title) | `--type-heading` |
| components/ui/Button.module.css:1 | `.button` | var(--text-body) | `--type-body` |
| components/ui/Card.module.css:18 | `.title` | var(--text-card-title) | `--type-heading` |
| components/ui/ChoiceButton.module.css:91 | `.shortcut` | var(--text-small) | `--type-caption` |
| components/ui/Jp.module.css:1 | `.kana` | var(--jp-kana) | `--jp-hero` |
| components/ui/Jp.module.css:6 | `.word` | var(--jp-word) | `--jp-lg` |
| components/ui/Jp.module.css:11 | `.sentence` | var(--jp-sentence) | `--jp-md` |
| components/ui/Jp.module.css:16 | `.inherit` | inherit | pengecualian: inherit |
| components/ui/Jp.module.css:20 | `.glyph` | min(var(--glyph-size, 1em), calc(var(--glyph-room, 100vw) / var(--glyph-chars, 1))) | pengecualian: glif cair (rumus tetap) |
| components/ui/Logo.module.css:1 | `.logo` | var(--logo-size) | pengecualian: logo |
| components/ui/Modal.module.css:53 | `.title` | var(--text-title) | `--type-title` |
| demo/Demo.module.css:38 | `.detail` | var(--text-micro) | `--type-label` |
| demo/Demo.module.css:62 | `.returnText` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:20 | `.title` | var(--text-heading) | `--type-title` |
| screens/about/About.module.css:45 | `.heading` | var(--text-heading) | `--type-heading` |
| screens/about/About.module.css:91 | `.entry dt` | var(--text-body) | `--type-body` |
| screens/about/About.module.css:95 | `.entry dd` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:108 | `.links a` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:119 | `.footer` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:170 | `.howTitle` | var(--text-body) | `--type-body` |
| screens/about/About.module.css:174 | `.howBody` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:247 | `.sourceTitle` | var(--text-card-title) | `--type-heading` |
| screens/about/About.module.css:263 | `.facts dt` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:268 | `.facts dd` | var(--text-small) | `--type-caption` |
| screens/about/About.module.css:298 | `.summaryText` | var(--text-card-title) | `--type-heading` |
| screens/about/About.module.css:310 | `.facts2 li` | var(--text-small) | `--type-caption` |
| screens/arrival/Arrival.module.css:171 | `.bubble` | var(--text-small) | `--type-caption` |
| screens/arrival/Arrival.module.css:192 | `.bubbleName` | var(--text-micro) | `--type-label` |
| screens/arrival/Arrival.module.css:252 | `.skip` | var(--text-small) | `--type-caption` |
| screens/arrival/Arrival.module.css:290 | `.title` | var(--text-heading) | `--type-title` |
| screens/arrival/Arrival.module.css:296 | `.hint` | var(--text-small) | `--type-caption` |
| screens/arrival/Arrival.module.css:305 | `.fact` | var(--text-small) | `--type-caption` |
| screens/arrival/Arrival.module.css:333 | `.factLabel` | var(--text-micro) | `--type-label` |
| screens/arrival/CityArrival.module.css:88 | `.stampKanji` | 34px | `--jp-lg` |
| screens/arrival/CityArrival.module.css:95 | `.stampLine` | var(--text-micro) | `--type-label` |
| screens/arrival/CityArrival.module.css:103 | `.stampDate` | var(--text-micro) | `--type-label` |
| screens/arrival/CityArrival.module.css:119 | `.fact` | var(--text-small) | `--type-caption` |
| screens/arrival/CityArrival.module.css:160 | `.factHead` | var(--text-micro) | `--type-label` |
| screens/arrival/CityArrival.module.css:180 | `.skip` | var(--text-small) | `--type-caption` |
| screens/arrival/CityArrival.module.css:204 | `.title` | var(--text-heading) | `--type-title` |
| screens/arrival/CityArrival.module.css:210 | `.hint` | var(--text-small) | `--type-caption` |
| screens/chat/Chat.module.css:184 | `.line` | 17px | `--type-body` |
| screens/chat/Chat.module.css:228 | `.nameplate` | var(--text-micro) | `--type-label` |
| screens/chat/Chat.module.css:312 | `.situation` | var(--text-small) | `--type-caption` |
| screens/chat/Chat.module.css:331 | `.situationLabel` | var(--text-micro) | `--type-label` |
| screens/chat/Chat.module.css:351 | `.choice` | 18px | `--jp-sm` |
| screens/chat/Chat.module.css:358 | `.typedMarks` | 18px | `--type-heading` |
| screens/chat/Chat.module.css:370 | `.example` | 18px | `--jp-sm` |
| screens/chat/Chat.module.css:418 | `@media (max-height: 720px) » .choice` | 16px | `--type-body` |
| screens/city/CityPicker.module.css:20 | `.title` | var(--text-heading) | `--type-title` |
| screens/city/CityPicker.module.css:31 | `.lead` | var(--text-small) | `--type-caption` |
| screens/city/CityPicker.module.css:72 | `.number, .chip, .lockBadge` | var(--text-micro) | `--type-label` |
| screens/city/CityPicker.module.css:109 | `.summary` | var(--text-small) | `--type-caption` |
| screens/city/CityPicker.module.css:121 | `.canDoTitle` | var(--text-small) | `--type-caption` |
| screens/city/CityPicker.module.css:137 | `.canDo li` | var(--text-small) | `--type-caption` |
| screens/city/CityPicker.module.css:155 | `.micro` | var(--text-micro) | `--type-label` |
| screens/city/CityPicker.module.css:167 | `.how` | var(--text-small) | `--type-caption` |
| screens/city/CityPicker.module.css:174 | `.replay` | var(--text-small) | `--type-caption` |
| screens/dev/CatLab.module.css:14 | `.chip` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/CatLab.module.css:33 | `.hint` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/CatLab.module.css:45 | `.compare figure` | var(--text-small) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/CatLab.module.css:59 | `.notice` | var(--text-small) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/CatLab.module.css:73 | `.costumeChip` | var(--text-small) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:21 | `.tagline` | var(--text-body) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:27 | `.heroText` | var(--text-small) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:42 | `.sectionTitle` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:49 | `.caption` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:113 | `.swatchName` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:127 | `.stageColor` | var(--text-small) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:151 | `.typeDisplay` | var(--text-display) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:157 | `.typeTitle` | var(--text-title) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:163 | `.typeHeading` | var(--text-heading) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:168 | `.typeSmall` | var(--text-small) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:173 | `.typeMicro` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:200 | `.romaji` | 22px | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:243 | `.kanaGlyph` | 22px | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:248 | `.kanaRomaji` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/dev/ComponentGallery.module.css:254 | `.catFigure` | var(--text-micro) | pengecualian: halaman pengembangan (galeri: tampilkan skala baru) |
| screens/home/CityBoard.module.css:115 | `.signKana` | var(--text-small) | `--type-caption` |
| screens/home/CityBoard.module.css:123 | `.signKanji` | 40px | `--jp-xl` |
| screens/home/CityBoard.module.css:131 | `.signRomaji` | var(--text-micro) | `--type-label` |
| screens/home/CityBoard.module.css:138 | `.signRail` | var(--text-micro) | `--type-label` |
| screens/home/CityBoard.module.css:150 | `.signCompact .signKanji` | 30px | `--jp-lg` |
| screens/home/CityBoard.module.css:168 | `.headerSub` | var(--text-micro) | `--type-label` |
| screens/home/CityBoard.module.css:173 | `.change` | var(--text-small) | `--type-caption` |
| screens/home/CityBoard.module.css:233 | `.ticketLabel` | var(--text-micro) | `--type-label` |
| screens/home/CityBoard.module.css:244 | `.ticketRoute` | var(--text-title) | `--type-title` |
| screens/home/CityBoard.module.css:253 | `.ticketNames` | var(--text-micro) | `--type-label` |
| screens/home/CityBoard.module.css:258 | `.gateBody` | var(--text-small) | `--type-caption` |
| screens/home/Home.module.css:13 | `.small` | var(--text-micro) | `--type-label` |
| screens/home/Home.module.css:114 | `.failedTitle` | var(--text-heading) | `--type-heading` |
| screens/home/Home.module.css:190 | `.streakNumber` | 48px | `--type-display` |
| screens/home/Home.module.css:215 | `.weekDay` | var(--text-micro) | `--type-label` |
| screens/home/Home.module.css:274 | `.focusChip` | var(--text-micro) | `--type-label` |
| screens/home/Home.module.css:285 | `.focusTitle` | var(--text-card-title) | `--type-heading` |
| screens/home/Home.module.css:289 | `.focusLocked` | var(--text-small) | `--type-caption` |
| screens/home/Home.module.css:329 | `.chatChip` | var(--text-micro) | `--type-label` |
| screens/home/Home.module.css:390 | `.letterKicker` | var(--text-micro) | `--type-label` |
| screens/home/PawMap.module.css:63 | `.stageSub` | var(--text-micro) | `--type-label` |
| screens/home/PawMap.module.css:70 | `.stageTitle` | var(--text-heading) | `--type-heading` |
| screens/home/PawMap.module.css:76 | `.skipStage` | var(--text-micro) | `--type-label` |
| screens/home/PawMap.module.css:104 | `.divider` | var(--text-small) | `--type-caption` |
| screens/home/PawMap.module.css:216 | `.barKicker` | var(--text-micro) | `--type-label` |
| screens/home/PawMap.module.css:226 | `.barTitle` | 17px | `--type-heading` |
| screens/home/PawMap.module.css:390 | `.toe [lang='ja']` | 24px | `--jp-md` |
| screens/home/PawMap.module.css:482 | `.tip` | 15px | `--type-caption` |
| screens/home/PawMap.module.css:547 | `.padName` | 16px | `--type-body` |
| screens/home/PawMap.module.css:588 | `.exam` | var(--text-small) | `--type-caption` |
| screens/home/PawMap.module.css:686 | `.popMicro` | var(--text-micro) | `--type-label` |
| screens/home/PawMap.module.css:694 | `.popTitle` | var(--text-heading) | `--type-heading` |
| screens/home/PawMap.module.css:700 | `.popBody` | var(--text-small) | `--type-caption` |
| screens/home/PawMap.module.css:717 | `.sessionButton` | var(--text-small) | `--type-caption` |
| screens/home/PawMap.module.css:733 | `.chip` | var(--text-small) | `--type-caption` |
| screens/home/PawMap.module.css:744 | `.notReady` | var(--text-small) | `--type-caption` |
| screens/intro/Intro.module.css:39 | `.skip` | var(--text-small) | `--type-caption` |
| screens/intro/Intro.module.css:90 | `.title` | var(--text-title) | `--type-title` |
| screens/intro/Intro.module.css:96 | `.badge` | var(--text-small) | `--type-caption` |
| screens/intro/Intro.module.css:120 | `.tile` | 26px | `--jp-md` |
| screens/intro/Intro.module.css:143 | `.drop` | 34px | `--emoji-sm` |
| screens/intro/Intro.module.css:148 | `.wordJp` | 30px | `--jp-lg` |
| screens/intro/Intro.module.css:170 | `.goal` | var(--text-heading) | `--type-heading` |
| screens/intro/Intro.module.css:229 | `.languageName` | var(--text-heading) | `--type-heading` |
| screens/intro/Intro.module.css:333 | `@media (min-width: 1024px) » .title` | var(--text-display) | `--type-display` |
| screens/intro/Intro.module.css:337 | `@media (min-width: 1024px) » .body` | var(--text-card-title) | `--type-body` |
| screens/intro/Intro.module.css:392 | `@media (max-width: 1023px) and (max-height: 700px) » .adopt .title` | var(--text-heading) | `--type-title` |
| screens/intro/Intro.module.css:396 | `@media (max-width: 1023px) and (max-height: 700px) » .adopt .body` | var(--text-small) | `--type-caption` |
| screens/kana/KanaTable.module.css:14 | `.learnGlyphs` | 18px | `--jp-sm` |
| screens/kana/KanaTable.module.css:79 | `.kanji` | 30px | `--jp-lg` |
| screens/kana/KanaTable.module.css:88 | `.romaji` | var(--text-micro) | `--type-label` |
| screens/kana/KanaTable.module.css:133 | `.sheetRomaji` | var(--text-title) | `--type-title` |
| screens/kana/KanaTable.module.css:137 | `.sheetMeaning` | var(--text-heading) | `--type-heading` |
| screens/kana/KanaTable.module.css:157 | `.readingRow dt` | var(--text-micro) | `--type-label` |
| screens/kana/KanaTable.module.css:162 | `.readingRow dd` | var(--text-card-title) | `--type-heading` |
| screens/kana/KanaTable.module.css:167 | `.exampleRt` | var(--text-micro) | `--type-label` |
| screens/kana/KanaTable.module.css:172 | `.sheetLevel` | var(--text-small) | `--type-caption` |
| screens/kana/KanaTable.module.css:198 | `.exampleJp` | 22px | `--jp-sm` |
| screens/kana/KanaTable.module.css:228 | `.signChipText` | var(--text-heading) | `--jp-sm` |
| screens/kana/KanaTable.module.css:241 | `.stamped` | var(--text-small) | `--type-caption` |
| screens/kana/KanaTable.module.css:265 | `.shelfTitle` | var(--text-body) | `--type-body` |
| screens/kana/KanaTable.module.css:271 | `.shelfCount` | var(--text-small) | `--type-caption` |
| screens/kana/KanaTable.module.css:308 | `.tileGlyph` | clamp(22px, 7vw, 30px) | pengecualian: glif cair clamp(var(--jp-sm), 7vw, 30px) |
| screens/kana/KanaTable.module.css:336 | `.learnBar .slimButton` | var(--text-small) | `--type-caption` |
| screens/lesson/FingerDone.module.css:27 | `.chip` | var(--text-micro) | `--type-label` |
| screens/lesson/FingerDone.module.css:57 | `.gain` | var(--text-small) | `--type-caption` |
| screens/lesson/FingerDone.module.css:71 | `.stage` | var(--text-card-title) | `--type-heading` |
| screens/lesson/Lesson.module.css:41 | `.display` | var(--text-display) | `--type-display` |
| screens/lesson/Lesson.module.css:48 | `.title` | var(--text-title) | `--type-title` |
| screens/lesson/Lesson.module.css:57 | `.small` | var(--text-micro) | `--type-label` |
| screens/lesson/Lesson.module.css:64 | `.micro, .microGold, .microInk` | var(--text-micro) | `--type-label` |
| screens/lesson/Lesson.module.css:78 | `.canDo` | var(--text-small) | `--type-caption` |
| screens/lesson/Lesson.module.css:323 | `.awardHead` | var(--text-micro) | `--type-label` |
| screens/lesson/Lesson.module.css:336 | `.awardBody` | 22px | `--type-title` |
| screens/lesson/Lesson.module.css:362 | `.badgeChip` | var(--text-small) | `--type-caption` |
| screens/lesson/Lesson.module.css:387 | `.listRow, .listRowPlain` | var(--text-small) | `--type-caption` |
| screens/lesson/Lesson.module.css:560 | `.nextNode` | 22px | `--type-title` |
| screens/lesson/Lesson.module.css:584 | `.growChip` | var(--text-small) | `--type-caption` |
| screens/lesson/Lesson.module.css:619 | `.lineupItem` | var(--text-micro) | `--type-label` |
| screens/lesson/Lesson.module.css:1000 | `@media (max-height: 760px) » .display` | 30px | `--type-title` |
| screens/lesson/Lesson.module.css:1008 | `@media (max-height: 760px) » .listRow` | var(--text-micro) | `--type-label` |
| screens/lesson/Lesson.module.css:1041 | `.nextCount` | 56px | `--type-display` |
| screens/lesson/Lesson.module.css:1048 | `.nextLabel` | var(--text-heading) | `--type-heading` |
| screens/lesson/RomajiNotice.module.css:31 | `.title` | var(--text-title) | `--type-title` |
| screens/letter/Letter.module.css:44 | `.who b` | var(--text-body) | `--type-body` |
| screens/letter/Letter.module.css:50 | `.who span` | var(--text-micro) | `--type-label` |
| screens/letter/Letter.module.css:160 | `.bandTitle b` | var(--text-small) | `--type-caption` |
| screens/letter/Letter.module.css:166 | `.bandTitle span` | var(--text-micro) | `--type-label` |
| screens/letter/Letter.module.css:192 | `.text` | 17px | pengecualian: kertas surat, ukuran tetap 17 px (baris bergaris 34 px) |
| screens/letter/Letter.module.css:257 | `.text ruby rt` | 8.5px | pengecualian: furigana surat 8,5 px (butuh keputusan) |
| screens/letter/Letter.module.css:396 | `.popJp` | 19px | `--jp-sm` |
| screens/letter/Letter.module.css:401 | `.popReading` | var(--text-small) | `--type-caption` |
| screens/letter/Letter.module.css:407 | `.popMean` | 15px | `--type-caption` |
| screens/letter/Letter.module.css:421 | `.chip` | var(--text-micro) | `--type-label` |
| screens/letter/Letter.module.css:443 | `.mini` | var(--text-micro) | `--type-label` |
| screens/letter/Letter.module.css:504 | `@media (min-width: 1024px) » .text` | 18px | pengecualian: kertas surat desktop 18 px |
| screens/letter/Letter.module.css:530 | `.question` | var(--text-title) | `--type-title` |
| screens/letter/Letter.module.css:550 | `.frame` | 20px | `--type-heading` |
| screens/letter/Letter.module.css:566 | `.marks` | 18px | `--type-heading` |
| screens/letter/Letter.module.css:610 | `.doneTitle` | var(--text-title) | `--type-title` |
| screens/letter/Letter.module.css:630 | `.stat b` | var(--text-body) | `--type-body` |
| screens/letter/Letter.module.css:635 | `.stat span` | var(--text-micro) | `--type-label` |
| screens/login/Login.module.css:35 | `.title` | var(--text-title) | `--type-title` |
| screens/login/Login.module.css:44 | `.googleMark` | var(--text-micro) | `--type-label` |
| screens/login/Login.module.css:56 | `.divider` | var(--text-small) | `--type-caption` |
| screens/login/Login.module.css:84 | `.label` | var(--text-small) | `--type-caption` |
| screens/login/Login.module.css:89 | `.input` | var(--text-body) | `--type-body` |
| screens/login/Login.module.css:123 | `.error` | var(--text-small) | `--type-caption` |
| screens/login/Login.module.css:131 | `.hint` | var(--text-micro) | `--type-label` |
| screens/login/Login.module.css:136 | `.link` | var(--text-small) | `--type-caption` |
| screens/login/Login.module.css:143 | `.note` | var(--text-micro) | `--type-label` |
| screens/login/Login.module.css:180 | `@media (min-width: 1024px) » .perks` | var(--text-card-title) | `--type-body` |
| screens/login/Login.module.css:219 | `@media (min-width: 1024px) » .title` | var(--text-display) | `--type-display` |
| screens/login/Login.module.css:224 | `.failed` | var(--text-small) | `--type-caption` |
| screens/login/Login.module.css:255 | `.sentTitle` | var(--text-heading) | `--type-title` |
| screens/login/Login.module.css:276 | `.connecting` | var(--text-card-title) | `--type-heading` |
| screens/onboarding/Onboarding.module.css:33 | `.stepText` | var(--text-small) | `--type-caption` |
| screens/onboarding/Onboarding.module.css:48 | `.title` | var(--text-title) | `--type-title` |
| screens/onboarding/Onboarding.module.css:81 | `.optionIcon` | 20px | pengecualian: ukuran ikon (pakai width/height ikon) |
| screens/onboarding/Onboarding.module.css:94 | `.optionText` | 18px | `--type-heading` |
| screens/onboarding/Onboarding.module.css:102 | `.detail` | var(--text-small) | `--type-caption` |
| screens/onboarding/Onboarding.module.css:107 | `.badge` | var(--text-micro) | `--type-label` |
| screens/onboarding/Onboarding.module.css:116 | `.goalNum` | 22px | `--type-title` |
| screens/onboarding/Onboarding.module.css:121 | `.hint` | var(--text-small) | `--type-caption` |
| screens/onboarding/Onboarding.module.css:145 | `@media (max-height: 760px) » .title` | 24px | pengecualian: hapus aturan (sudah title 24) |
| screens/onboarding/Onboarding.module.css:156 | `@media (max-height: 760px) » .optionIcon` | 18px | pengecualian: ukuran ikon |
| screens/onboarding/Onboarding.module.css:162 | `@media (max-height: 760px) » .optionText` | 16px | `--type-body` |
| screens/onboarding/Onboarding.module.css:178 | `@media (max-width: 1023px) and (max-height: 680px) » .title` | 22px | `--type-heading` |
| screens/onboarding/Onboarding.module.css:248 | `@media (min-width: 1024px) » .title` | var(--text-display) | `--type-display` |
| screens/placement/Placement.module.css:18 | `.micro` | var(--text-micro) | `--type-label` |
| screens/placement/Placement.module.css:25 | `.title` | var(--text-title) | `--type-title` |
| screens/placement/Placement.module.css:30 | `.scores` | var(--text-small) | `--type-caption` |
| screens/placement/Placement.module.css:41 | `.muted` | var(--text-small) | `--type-caption` |
| screens/placement/Placement.module.css:95 | `@media (min-width: 1024px) » .title` | var(--text-display) | `--type-display` |
| screens/placement/SkipCelebration.module.css:160 | `.chip` | var(--text-micro) | `--type-label` |
| screens/placement/SkipCelebration.module.css:171 | `.title` | var(--text-display) | `--type-display` |
| screens/placement/SkipCelebration.module.css:214 | `.rareLabel` | var(--text-micro) | `--type-label` |
| screens/placement/SkipCelebration.module.css:222 | `.rareName` | var(--text-card-title) | `--type-heading` |
| screens/placement/SkipCelebration.module.css:227 | `.rareNote` | var(--text-small) | `--type-caption` |
| screens/profile/Profile.module.css:36 | `.floaters span` | 22px | `--jp-sm` |
| screens/profile/Profile.module.css:47 | `.floaters span:nth-child(even)` | 16px | `--type-body` |
| screens/profile/Profile.module.css:99 | `.bubbleJp` | 17px | `--type-body` |
| screens/profile/Profile.module.css:106 | `.bubbleRomaji, .bubbleId` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:184 | `.cardTitle` | var(--text-body) | `--type-body` |
| screens/profile/Profile.module.css:221 | `.statValue` | var(--text-heading) | `--type-title` |
| screens/profile/Profile.module.css:268 | `.badgeRow .badgeName` | var(--text-small) | `--type-caption` |
| screens/profile/Profile.module.css:302 | `.badgeName` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:341 | `.chip` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:353 | `.stageChip` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:373 | `.calendarHead` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:378 | `.calendarDay` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:521 | `.stamp` | var(--text-micro) | `--type-label` |
| screens/profile/Profile.module.css:533 | `.stampDone` | var(--text-body) | `--type-body` |
| screens/review/Flash.module.css:22 | `.title` | var(--text-title) | `--type-title` |
| screens/review/Flash.module.css:27 | `.muted` | var(--text-small) | `--type-caption` |
| screens/review/Flash.module.css:35 | `.best` | var(--text-small) | `--type-caption` |
| screens/review/Flash.module.css:47 | `.clock` | var(--text-heading) | `--type-heading` |
| screens/review/Flash.module.css:60 | `.bonus` | var(--text-micro) | `--type-label` |
| screens/review/Flash.module.css:70 | `.scoreRow` | var(--text-small) | `--type-caption` |
| screens/review/Flash.module.css:79 | `.score` | var(--text-heading) | `--type-heading` |
| screens/review/Flash.module.css:85 | `.combo` | var(--text-micro) | `--type-label` |
| screens/review/Flash.module.css:114 | `.kicker` | var(--text-micro) | `--type-label` |
| screens/review/Flash.module.css:122 | `.bigScore` | 64px | `--type-display` |
| screens/review/Review.module.css:13 | `.heroSub` | var(--text-small) | `--type-caption` |
| screens/review/Review.module.css:19 | `.heroCount` | 44px | `--type-display` |
| screens/review/Review.module.css:62 | `.doneTitle` | var(--text-heading) | `--type-title` |
| screens/review/Review.module.css:75 | `.cardTitle` | var(--text-body) | `--type-body` |
| screens/review/Review.module.css:79 | `.sectionTitle` | var(--text-card-title) | `--type-heading` |
| screens/review/Review.module.css:149 | `.modeName` | var(--text-body) | `--type-body` |
| screens/review/Review.module.css:154 | `.modeDetail` | var(--text-micro) | `--type-label` |
| screens/review/Review.module.css:172 | `.wordJp` | 20px | `--jp-sm` |
| screens/review/Review.module.css:177 | `.more` | var(--text-small) | `--type-caption` |
| screens/settings/Settings.module.css:20 | `.title` | var(--text-heading) | `--type-title` |
| screens/settings/Settings.module.css:70 | `.smallButton` | var(--text-small) | `--type-caption` |
| screens/settings/Settings.module.css:95 | `.adminTitle` | var(--text-small) | `--type-caption` |
| screens/settings/Settings.module.css:106 | `.adminChat` | var(--text-small) | `--type-caption` |
| screens/settings/Settings.module.css:129 | `.retention` | var(--text-small) | `--type-caption` |
| screens/story/Story.module.css:27 | `.title` | var(--text-small) | `--type-caption` |
| screens/story/Story.module.css:109 | `.caption` | var(--text-small) | `--type-caption` |
| screens/story/Story.module.css:151 | `.who` | var(--text-micro) | `--type-label` |
| screens/story/Story.module.css:157 | `.jp` | var(--text-body) | `--type-body` |
| screens/story/Story.module.css:161 | `.meaning` | var(--text-small) | `--type-caption` |
| screens/story/Story.module.css:181 | `.kicker` | var(--text-micro) | `--type-label` |
| screens/story/Story.module.css:189 | `.prompt` | var(--text-heading) | `--type-heading` |
| screens/story/Story.module.css:214 | `.meaningToggle` | var(--text-small) | `--type-caption` |
| screens/story/Story.module.css:233 | `@media (max-height: 720px) » .caption` | var(--text-micro) | `--type-label` |
| screens/wardrobe/Wardrobe.module.css:20 | `.title` | var(--text-heading) | `--type-title` |
| screens/wardrobe/Wardrobe.module.css:48 | `.chip` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:57 | `.takeOff` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:69 | `.intro` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:126 | `.name` | var(--text-micro) | `--type-label` |
| screens/wardrobe/Wardrobe.module.css:132 | `.sub` | var(--text-micro) | `--type-label` |
| screens/wardrobe/Wardrobe.module.css:182 | `.balance` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:192 | `.notice` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:230 | `.filter` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:249 | `.price` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:266 | `.pick` | var(--text-small) | `--type-caption` |
| screens/wardrobe/Wardrobe.module.css:273 | `.failed` | var(--text-small) | `--type-caption` |
| screens/welcome/Welcome.module.css:24 | `.lockup` | var(--logo-size) | pengecualian: logo |
| screens/welcome/Welcome.module.css:114 | `.tagline` | var(--text-card-title) | `--type-heading` |
| screens/welcome/Welcome.module.css:182 | `.free` | var(--text-small) | `--type-caption` |
| screens/welcome/Welcome.module.css:225 | `.demo` | var(--text-small) | `--type-caption` |
| screens/welcome/Welcome.module.css:245 | `.aboutLink` | var(--text-micro) | `--type-label` |
| screens/welcome/Welcome.module.css:485 | `@media (min-width: 1024px) » .tagline` | var(--text-title) | `--type-title` |
| screens/words/Words.module.css:64 | `.emoji` | 28px | `--emoji-sm` |
| screens/words/Words.module.css:69 | `.word` | 14px | `--type-caption` |
| screens/words/Words.module.css:77 | `.word rt, .sheetWord rt` | var(--text-micro) | `--type-label` |
| screens/words/Words.module.css:111 | `.sheetEmoji` | 72px | `--emoji-lg` |
| screens/words/Words.module.css:116 | `.sheetWord` | 32px | `--jp-lg` |
| screens/words/Words.module.css:121 | `.sheetMeaning` | var(--text-title) | `--type-title` |
| screens/words/Words.module.css:126 | `.sheetLevel` | var(--text-small) | `--type-caption` |
| screens/words/Words.module.css:141 | `.cityHeading` | var(--text-heading) | `--type-heading` |
| screens/words/Words.module.css:151 | `.cityHeading :lang(ja)` | var(--text-title) | `--jp-md` |
| styles/global.css:5 | `body` | var(--text-body) | `--type-body` |
