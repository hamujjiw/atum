# Tugas atum: cara pakai

Folder ini berisi instruksi kerja per fitur. Setiap file bisa dibuka di sesi Claude yang berbeda. Buka sesi baru, lalu tulis misalnya:

> Kerjakan `docs/arsip/tugas/01-retensi-admin.md`. Baca `docs/arsip/tugas/00-cara-pakai.md` dulu.

## Aturan untuk setiap sesi

1. **Jangan commit atau push** sebelum pemilik proyek bilang "commit". Selesai bekerja, laporkan ringkasan perubahan, cara mencoba, dan hasil pemeriksaan.
2. Ikuti `CLAUDE.md`. Kalau ada yang bertentangan dengan "Keputusan terbaru" di bawah, **keputusan di file ini yang berlaku** sampai `CLAUDE.md` diperbarui (tugas 08).
3. Sebelum melapor selesai, jalankan `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run check:content`, dan `npm run build`. Jalankan `npm run test:e2e` kalau alur atau konten berubah.
4. Jangan mengubah JSON di `content/` langsung. Ubah spesifikasi generator, lalu bangun ulang (lihat `CLAUDE.md`).
5. Jangan pernah meminta atau menuliskan kunci API, kata sandi, atau token di chat. Kunci dibaca dari variabel lingkungan atau secret.
6. Kalau tugas ternyata butuh keputusan pemilik proyek, berhenti dan tanyakan. Jangan menebak.
7. Teks antarmuka mengikuti gaya di `CLAUDE.md` (Indonesia santai sopan, terjemahan Inggris di `src/strings/en.ts`).

## Keputusan terbaru (28–29 Oktober 2026)

- **Lepas Minna no Nihongo sepenuhnya.** atum untuk publik dan akan jadi aplikasi mobile. Tidak ada lagi nama buku itu di aplikasi, konten, materi promosi, atau dokumen publik. Kurikulum disusun sendiri: tangga tata bahasa yang rapi, dengan kalimat alami yang benar-benar dipakai orang Jepang sehari-hari.
- **Tidak ada klaim tingkat ujian** (N5, N4, JLPT, JFT, CEFR) di aplikasi dan promosi. Tingkat tiap kota ditentukan secara realistis dari isinya, dan hanya dipakai di dokumen internal sebagai perkiraan.
- **Kota:** 9 kota di jalur Shinkansen (Fukuoka, Hiroshima, Okayama, Kobe, Osaka, Kyoto, Nagoya, Yokohama, Tokyo). Kota 1 = Fukuoka, Kota 2 = Hiroshima. Kota 1–2 dirilis duluan dan gratis.
- **Konten Kota 1 ditulis ulang** dengan bahasa alami (sehari-hari, konbini, makan, stasiun, tanya jalan, aizuchi). Migrasi progres dirancang supaya pengguna hanya mengalami **satu** perubahan besar, dirilis bersamaan dengan struktur Kota.
- **Variasi bulu dan warna mata per karakter** (Atum, Miko, Ace, Mochi masing-masing punya beberapa varian), plus **nama kucing pribadi**. Ini nilai jual utama.
- **Feed Atum** untuk Kota 1–2: tombol menuju halaman dukungan pihak ketiga (misalnya Saweria atau Trakteer). Harga tiket kota dan atum Pass dibahas nanti.
- **Suara:** mencoba Azure Speech (akun pay-as-you-go). Kunci disimpan sebagai secret `AZURE_SPEECH_KEY` dan `AZURE_SPEECH_REGION`.
- **Domain atum.pet belum dibeli minggu ini.** Tugas yang butuh domain ditunda (16, 17).

## Urutan prioritas

| Urutan | File | Butuh domain | Bergantung pada |
| --- | --- | --- | --- |
| 1 | `01-retensi-admin.md` | Tidak | – |
| 2 | `03-perbaiki-suara-pelan.md` | Tidak | – |
| 3 | `02-uji-suara-azure.md` | Tidak | Secret Azure sudah dipasang |
| 4 | `04-lapor-soal.md` | Tidak | – |
| 5 | `05-cache-dan-backup.md` | Tidak | – |
| 6 | `08-lepas-mnn.md` | Tidak | – |
| 7 | `09-kurikulum-kota1-alami.md` | Tidak | 08 |
| 8 | `13-variasi-bulu-dan-nama-kucing.md` | Tidak | – |
| 9 | `06-kanji-goresan-menulis.md` | Tidak | – |
| 10 | `07-kanji-suara-soal-furigana.md` | Tidak | 06, keputusan suara (02) |
| 11 | `10-desain-kota-kanvas.md` | Tidak | – |
| 12 | `11-struktur-kota.md` | Tidak | 10, rilis bersama 09 |
| 13 | `14-npc-per-tab-dan-ajakan.md` | Tidak | 13 |
| 14 | `15-feed-atum-eksternal.md` | Tidak | Akun Saweria/Trakteer |
| 15 | `12-kurikulum-kota2.md` | Tidak | 09, 11 |
| Nanti | `16-migrasi-cloudflare-domain.md` | Ya | Domain dibeli |
| Nanti | `17-login-google-smtp-lupa-sandi.md` | Ya | 16 |

Tugas bernomor kecil tidak harus selesai dulu kalau tidak saling bergantung. Beberapa bisa dikerjakan paralel di sesi berbeda, asal tidak menyentuh file yang sama.
