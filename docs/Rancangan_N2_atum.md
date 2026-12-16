# Rancangan N2 48 Paw (Yokohama dan Tokyo)

Status: **dirilis** (Yokohama Paw 169 sampai 192 dan Tokyo Paw 193 sampai 216), melengkapi jalur Shinkansen atum dari N5 sampai JLPT N2.

## 1. Struktur Level N2

N2 terdiri dari **dua kota** di ujung timur jalur Shinkansen atum (`yokohama` dan `tokyo`), masing-masing **24 Paw dalam 12 tahap** (2 Paw per tahap), total **48 Paw** (setara dengan N4 yang juga 48 Paw dalam 2 kota).

| | N4 (Paw 49 sampai 96) | N3 (Paw 97 sampai 168) | N2 (Paw 169 sampai 216) |
| --- | --- | --- | --- |
| Kota | 2 (Okayama, Kobe) | 3 (Osaka, Kyoto, Nagoya) | 2 (Yokohama, Tokyo) |
| Kanji baru | 192 (4 per Paw) | 360 (5 per Paw) | 240 (5 per Paw) |
| Pola baru | 96 (2 baru + 1 ulang) | 144 (2 baru + 1 ulang) | 96 (2 baru + 1 ulang) |
| Bahasa | tanpa romaji | tanpa romaji | tanpa romaji |

## 2. Nomor Paw dan Tahap

| Kota | id | Tahap Paw | Paw | Tahap kartu kota | Tiket masuk |
| --- | --- | --- | --- | --- | --- |
| Yokohama | `yokohama` | 8001 sampai 8012 | 169 sampai 192 | 58 sampai 65 | `tiket-yokohama` (uji Nagoya) |
| Tokyo | `tokyo` | 9001 sampai 9012 | 193 sampai 216 | 66 sampai 73 | `tiket-tokyo` (uji Yokohama) |

- Id Paw 1 sampai 168 tidak berubah; `CURRICULUM_VERSION` tetap 13 sehingga progres pengguna lama aman.
- Ujian kota tersedia di tahap akhir peta masing-masing (`paw-yokohama-ujian` dan `paw-tokyo-ujian`).
- Simulasi JLPT N2 (`content/simulasi-n2.json`, 60 menit: Kosakata 15 soal, Tata Bahasa & Membaca 20 soal, Mendengar 13 soal) terbuka setelah 48 Paw N2 selesai.
- Latihan soal JLPT N2 (`content/latsol-n2.json`) terbuka untuk semua pengguna dengan 4 bank soal (Kosakata, Tata Bahasa strict G47, Membaca, Mendengar).
- Sejak N2 dirilis, `UPCOMING_LEVELS` bergeser ke `['N1']` sebagai slot "Segera hadir" berisi ajakan Feed Atum.

## 3. Cakupan Materi

- **Yokohama (Paw 169 sampai 192)**: 120 kanji N2, 48 pola N2 (seputar pelabuhan, bisnis, kerja tim, keuangan, pantai, bencana, sejarah, negosiasi, transportasi, layanan, media, festival, dan keberangkatan ke ibu kota), 4 papan kota, 8 obrolan kucing, 8 cerita bergambar, 8 surat Tegami (`surat-yk1` sampai `surat-yk8`), dan tiket masuk `tiket-yokohama`.
- **Tokyo (Paw 193 sampai 216)**: 120 kanji N2, 48 pola N2 (seputar ibu kota, Shibuya, Asakusa, Akihabara, Marunouchi, hukum, lingkungan, kampus, sastra, keseharian, aturan publik, opini kritis, perubahan zaman, dan puncak kelulusan N2), 4 papan kota, 8 obrolan kucing, 8 cerita bergambar, 8 surat Tegami (`surat-tk1` sampai `surat-tk8`), dan tiket masuk `tiket-tokyo`.
- **Suara Azure**: paket suara N2 terpisah di `YOKOHAMA_PACK = 700` (700 sampai 712), `TOKYO_PACK = 800` (800 sampai 812), `simulasi-n2 = 156`, dan `latsol-n2 = 157`.
