> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: generator `tools/buku-paw/` dan Keputusan bagian 9.

# Rancangan Buku Paw PDF (Kuartal 1: Paw 1–9)

Status: **draft contoh halaman 1 Paw 1 untuk persetujuan pemilik** (belum menghasilkan berkas PDF Paw 1–9 dan belum menambah kode unduh).

## Contoh halaman 1 Paw 1 (gaya buku latihan TK/SD)

Pratinjau A4 (1240 × 1754 px) tersimpan di cabang bukti `bukti/gemini-buku-paw-pdf`:
- [`paw-01-contoh-halaman-1.png`](https://github.com/hamujjiw/atum/blob/bukti/gemini-buku-paw-pdf/paw-01-contoh-halaman-1.png)

### Susunan halaman (100% dari `content/paw-01.json`, tanpa teks Jepang baru)

1. **Kepala lembar ala buku latihan:** lencana `BUKU PAW · PAW 1 · FUKUOKA (N5)`, judul situasi (`Kenalan — Sebutkan peranmu`), serta kotak `Nama` dan `Tanggal` di kanan atas.
2. **Bagian 1 — Kata baru:** 4 kartu kata utama (`わたし`, `あなた`, `がくせい`, `せんせい`) beserta arti bahasa Indonesia, huruf Jepang besar dan bersih.
3. **Bagian 2 — Pola kalimat:** rumus pola `A は B です`, catatan bacaan `は dibaca わ`, dan 2 contoh kalimat langsung dari `content/paw-01.json` (`わたし は がくせい です。`, `わたし は せんせい です。`).
4. **Bagian 3 — Latihan tulis (kotak bantu silang / *doriru*):** tiap kata terdiri dari contoh tegas → huruf abu-abu untuk ditebalkan → kotak kosong dengan garis bantu silang putus-putus untuk ditulis mandiri.
5. **Bagian 4 — Coba sendiri:**
   - **A. Isi kotak kosong** (melengkapi partikel/akhiran pola `です` & `じゃないです`).
   - **B. Tarik garis ke artinya** (`せいと`, `にほんじん`, `りゅうがくせい`).
   - **C. Tulis 2 kalimat sendiri** di baris garis putus-putus.
6. **Ajakan cek hasil:** kotak ceklis di bawah yang mengarahkan ke fitur **Ujian → Belajar di rumah → Paw 1** di aplikasi.
7. **Watermark wajib:** teks diagonal sangat lembut di latar + catatan kaki `Untuk belajar pribadi · <nama/email> · Diunduh <tanggal>` di setiap halaman.

## Rencana struktur Paw 1–9

- Tiap Paw terdiri dari **2 halaman A4** (Halaman 1: kosakata + pola utama + latihan tulis + latihan singkat; Halaman 2: sisa kosakata/pola langkah berikutnya + latihan tulis kanji/kata + latihan kalimat singkat).
- Semua isi diambil otomatis secara deterministik dari `content/paw-01.json` sampai `content/paw-09.json` (plus `content/items.json` bila dibutuhkan) — **tidak ada teks Jepang baru yang dikarang manual**.

## Rencana teknis di browser & Cloudflare Pages

- **Berkas PDF dasar** (`public/buku-paw/paw-01.pdf` .. `paw-09.pdf`) dihasilkan saat build oleh skrip deterministik dari `content/paw-01..09.json` dengan font Noto Sans JP sudah ter-embed rapi, sehingga browser **tidak perlu** mengunduh berkas font Jepang (~4 MB) saat pengguna menekan tombol unduh.
- **Penempelan watermark di browser:** memakai `pdf-lib` (~170 kB gzip) yang dimuat **hanya saat tombol unduh ditekan** lewat dynamic `import('pdf-lib')` (0 byte tambahan pada bundel awal aplikasi). Library membaca PDF dasar dari origin yang sama (Cloudflare Pages, tanpa layanan eksternal baru), menempel watermark diagonal + teks kaki `nama/email · tanggal unduh` pada setiap halaman, lalu memicu unduhan `atum-buku-paw-01.pdf`.
- **Pintu masuk:** tombol **Unduh Buku Paw (PDF)** di kartu **Belajar di rumah** (`src/screens/exam/ExamHub.tsx`, yang sudah masuk lewat PR #164) untuk Paw 1–9. Hanya aktif bagi pengguna yang masuk akun; pengguna tamu melihat ajakan masuk akun terlebih dulu.

## Keputusan yang diperlukan dari pemilik

1. Apakah gaya visual, ukuran kotak latihan tulis, dan susunan contoh halaman 1 Paw 1 sudah cocok untuk dijadikan templat Paw 1–9?
2. Apakah jumlah halaman per Paw cukup **2 halaman A4** (ringkas, hemat kertas cetak) atau ingin **3 halaman** (lebih banyak kotak latihan tulis)?
3. Apakah Buku Paw hanya berbahasa Indonesia dulu untuk kuartal 1, atau perlu juga versi bahasa Inggris?

## Cetak ulang 24 Desember 2026

168 PDF dicetak ulang dengan maskot 2.5D (gambar `tools/buku-jft/kucing/`), dan kucing sampulnya sama dengan yang tampil di rak aplikasi (`COVER_CATS` di `tools/buku-paw/bukukit.py` mengikuti `PAW_CATS`). Kata pendek di tabel kosakata tidak dipotong antarbaris, tabelnya boleh mulai di bawah Pemanasan, dan kana di luar penanda teks Jepang tetap memakai `--font-jp`. Penutup buku mengajak mengerjakan Paw-nya di aplikasi, karena "Cek hasil belajar" masih khusus admin.
