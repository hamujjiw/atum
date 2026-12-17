# Rancangan N2 96 Paw (Shizuoka, Yokohama, Tokyo, dan Sendai)

Status: **selesai disusun, masih terkunci** (`HIDDEN_CITIES = ['shizuoka', 'yokohama', 'tokyo', 'sendai']` dan `UPCOMING_LEVELS = ['N2']`), menunggu persetujuan eksplisit pemilik sebelum dibuka ke publik di Fase F.

## 1. Struktur Level N2

N2 terdiri dari **empat kota** di ujung timur jalur Shinkansen atum (`shizuoka`, `yokohama`, `tokyo`, dan `sendai`), tiap kota berisi **24 Paw dalam 12 tahap** (2 Paw per tahap), total **96 Paw** (`paw-169` sampai `paw-264`).

| | N4 (Paw 49 sampai 96) | N3 (Paw 97 sampai 168) | N2 (Paw 169 sampai 264) |
| --- | --- | --- | --- |
| Kota | 2 (Okayama, Kobe) | 3 (Osaka, Kyoto, Nagoya) | 4 (Shizuoka, Yokohama, Tokyo, Sendai) |
| Kata dasar baru | 703 | 996 | 1.224 (306 per kota) |
| Kanji baru | 192 (4 per Paw) | 360 (5 per Paw) | 480 (5 per Paw) |
| Pola baru | 96 (2 baru + 1 ulang) | 144 (2 baru + 1 ulang) | 192 (2 baru + 1 ulang) |
| Bahasa | tanpa romaji | tanpa romaji | tanpa romaji |

## 2. Nomor Paw dan Tahap

| Kota | id | Tahap Paw | Paw | Tahap kartu kota | Tiket masuk |
| --- | --- | --- | --- | --- | --- |
| Shizuoka | `shizuoka` | 10001 sampai 10012 | 169 sampai 192 | 74 sampai 81 | `tiket-shizuoka` (uji Nagoya) |
| Yokohama | `yokohama` | 8001 sampai 8012 | 193 sampai 216 | 58 sampai 65 | `tiket-yokohama` (uji Shizuoka) |
| Tokyo | `tokyo` | 9001 sampai 9012 | 217 sampai 240 | 66 sampai 73 | `tiket-tokyo` (uji Yokohama) |
| Sendai | `sendai` | 11001 sampai 11012 | 241 sampai 264 | 82 sampai 89 | `tiket-sendai` (uji Tokyo) |

- Id Paw 1 sampai 168 tidak berubah; `CURRICULUM_VERSION` tetap `13` sehingga progres pengguna lama aman.
- Ujian kota tersedia di tahap akhir peta tiap kota (`paw-shizuoka-ujian`, `paw-yokohama-ujian`, `paw-tokyo-ujian`, dan `paw-sendai-ujian`).
- Simulasi JLPT N2 (`content/simulasi-n2.json`, 75 menit: Kosakata 15 soal / 20 menit, Tata Bahasa & Membaca 20 soal / 35 menit, Mendengar 13 soal / 20 menit; sebaran seimbang 12 soal dan 1 contoh soal per kota) terbuka setelah 96 Paw N2 selesai.
- Latihan soal JLPT N2 (`content/latsol-n2.json`) mencakup 4 bank soal (Kosakata, Tata Bahasa strict G47, Membaca, Mendengar) dari `paw-169` sampai `paw-264`.
- Selama N2 masih terkunci, `UPCOMING_LEVELS` tetap `['N2']` dan rute publik `/dengar/:pawId` menolak akses langsung `paw-169` sampai `paw-264`. Saat dirilis nanti, `HIDDEN_CITIES` dikosongkan dan `UPCOMING_LEVELS` digeser ke `['N1']`.

## 3. Cakupan Materi

- **Shizuoka (Paw 169 sampai 192)**: 306 kata dasar N2, 120 kanji Jōyō N2, 48 pola N2, 4 papan kota, 8 obrolan kucing, 8 cerita bergambar, 8 surat Tegami (`surat-sz1` sampai `surat-sz8`), 24 Buku Paw (`paw-169` sampai `paw-192`), dan tiket masuk `tiket-shizuoka`.
- **Yokohama (Paw 193 sampai 216)**: 306 kata dasar N2, 120 kanji Jōyō N2, 48 pola N2, 4 papan kota, 8 obrolan kucing, 8 cerita bergambar, 8 surat Tegami (`surat-yk1` sampai `surat-yk8`), 24 Buku Paw (`paw-193` sampai `paw-216`), dan tiket masuk `tiket-yokohama`.
- **Tokyo (Paw 217 sampai 240)**: 306 kata dasar N2, 120 kanji Jōyō N2, 48 pola N2, 4 papan kota, 8 obrolan kucing, 8 cerita bergambar, 8 surat Tegami (`surat-tk1` sampai `surat-tk8`), 24 Buku Paw (`paw-217` sampai `paw-240`), dan tiket masuk `tiket-tokyo`.
- **Sendai (Paw 241 sampai 264)**: 306 kata dasar N2, 120 kanji Jōyō N2, 48 pola N2, 4 papan kota, 8 obrolan kucing, 8 cerita bergambar, 8 surat Tegami (`surat-sd1` sampai `surat-sd8`), 24 Buku Paw (`paw-241` sampai `paw-264`), dan tiket masuk `tiket-sendai`.
- **Suara Azure**: paket suara N2 terpisah di `SHIZUOKA_PACK = 650` (650 sampai 662), `YOKOHAMA_PACK = 700` (700 sampai 712), `TOKYO_PACK = 800` (800 sampai 812), `SENDAI_PACK = 900` (900 sampai 912), `simulasi-n2 = 156`, dan `latsol-n2 = 157`.
