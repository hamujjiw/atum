# Indeks Dokumentasi atum

Daftar isi seluruh dokumen di `docs/`. Jika ada perbedaan antar dokumen, acuan yang berlaku bergantung pada bidangnya:

- Alur kerja (cabang, PR, tes, hal terlarang): `AGENTS.md`.
- Produk, bahasa, desain, dan struktur kode: `CLAUDE.md`. Untuk aturan produk, `CLAUDE.md` berlaku di atas `AGENTS.md`.
- Kurikulum: `Pedoman_Kurikulum_atum.md`, di atas `Landasan_Kurikulum_atum.md` dan dokumen kurikulum per kota.
- Keputusan produk dan teknis yang lebih rinci: `Keputusan_atum.md`, selama tidak bertentangan dengan ketiga acuan di atas.

## Acuan Utama (Source of Truth)

| Dokumen | Peran |
| --- | --- |
| [`../AGENTS.md`](../AGENTS.md) | Aturan kerja agen: cabang, PR, tes, dan hal terlarang. |
| [`../CLAUDE.md`](../CLAUDE.md) | Aturan produk, bahasa antarmuka, token desain, tipografi, dan struktur kode. |
| [`Pedoman_Kurikulum_atum.md`](Pedoman_Kurikulum_atum.md) | **Acuan tertinggi kurikulum** (G1–G47, termasuk aturan selingan kartu G7 dan batas G10 merata untuk Paw 1–156). |
| [`Keputusan_atum.md`](Keputusan_atum.md) | Daftar keputusan produk dan teknis yang berlaku, disusun per topik (Bagian 1–10). |
| [`Cetak_Biru_Kota_atum.md`](Cetak_Biru_Kota_atum.md) | Patokan bentuk, kepadatan, dan alur setiap kota baru (diperiksa `check:content` dengan pengecualian di `scripts/city-blueprint-exceptions.json`). |
| [`Pedoman_Tata_Letak_Soal_atum.md`](Pedoman_Tata_Letak_Soal_atum.md) | Skala tipografi dan aturan tata letak teks Jepang di layar belajar (`src/domain/layoutScale.ts`). |

## Kurikulum & Pemetaan Kota

| Dokumen | Isi |
| --- | --- |
| [`Landasan_Kurikulum_atum.md`](Landasan_Kurikulum_atum.md) | Landasan riset kurikulum. Jika bertentangan dengan `Pedoman_Kurikulum_atum.md`, Pedoman yang berlaku. |
| [`Kerangka_Kurikulum_atum.md`](Kerangka_Kurikulum_atum.md) | Kerangka umum satu kota, satu tingkat. |
| [`Restrukturisasi_Kurikulum_atum.md`](Restrukturisasi_Kurikulum_atum.md) | Catatan audit dan restrukturisasi kurikulum Fukuoka. |
| [`Kurikulum_Kota1_atum.md`](Kurikulum_Kota1_atum.md) | Pemetaan Fukuoka (N5, Paw 1–18). |
| [`Pemetaan_Hiroshima_atum.md`](Pemetaan_Hiroshima_atum.md) | Pemetaan Hiroshima (N5, Paw 19–36). |
| [`Pemetaan_Okayama_N4_atum.md`](Pemetaan_Okayama_N4_atum.md) | Pemetaan Okayama (N4, Paw 37–60). |
| [`Pemetaan_Kobe_N4_atum.md`](Pemetaan_Kobe_N4_atum.md) | Pemetaan Kobe (N4, Paw 61–84). |
| [`Penyelarasan_Pola_N4_atum.md`](Penyelarasan_Pola_N4_atum.md) | Penyelarasan pola tata bahasa N4 antara Okayama dan Kobe. |
| [`Penyelarasan_Pola_N3_atum.md`](Penyelarasan_Pola_N3_atum.md) | Penyelarasan pola tata bahasa N3 (Paw 85–156) dengan buku persiapan dan label level. |
| [`Rancangan_N4_48_Paw_atum.md`](Rancangan_N4_48_Paw_atum.md) | Pemecahan N4 menjadi 48 Paw (Okayama 24 Paw + Kobe 24 Paw). |
| [`Rancangan_N3_atum.md`](Rancangan_N3_atum.md) | Rancangan N3 72 Paw (Osaka, Kyoto, Nagoya; Paw 85–156). |
| [`Pemetaan_Kota1_atum.md`](Pemetaan_Kota1_atum.md) | _Riwayat_: pemetaan awal Kota 1 (digantikan `Kurikulum_Kota1_atum.md` untuk Fukuoka). |
| [`Kurikulum_Kota4_atum.md`](Kurikulum_Kota4_atum.md) | _Riwayat_: rancangan pilot awal Kobe (digantikan `Pemetaan_Kobe_N4_atum.md` dan `Rancangan_N4_48_Paw_atum.md`). |

## Naskah Cerita, Obrolan & Surat (Tegami)

| Dokumen | Isi |
| --- | --- |
| [`PRD_Tegami_atum.md`](PRD_Tegami_atum.md) | Rancangan fitur surat Tegami dan ritme obrolan/cerita per tahap. |
| [`Naskah_Surat_atum.md`](Naskah_Surat_atum.md) | Naskah surat Tegami dari teman kucing. |
| [`Naskah_Cerita_Fukuoka_atum.md`](Naskah_Cerita_Fukuoka_atum.md) | Naskah obrolan dan cerita Fukuoka. |
| [`Naskah_Cerita_Hiroshima_atum.md`](Naskah_Cerita_Hiroshima_atum.md) | Naskah obrolan, cerita, dan surat Hiroshima. |
| [`Naskah_Cerita_Okayama_atum.md`](Naskah_Cerita_Okayama_atum.md) | Naskah cerita Okayama. |
| [`Naskah_Cerita_Kobe_atum.md`](Naskah_Cerita_Kobe_atum.md) | Naskah obrolan dan cerita Kobe. |

## Fitur, Desain & Ekonomi

| Dokumen | Isi |
| --- | --- |
| [`PRD_Tata_Letak_atum.md`](PRD_Tata_Letak_atum.md) | Audit dan rancangan tata letak, perataan tengah, bar tab, dan desktop. |
| [`PRD_Kostum_Set_atum.md`](PRD_Kostum_Set_atum.md) | Rancangan aktif kostum satu set dan toko (menggantikan bagian 3–5 `PRD_Kostum_Aksesori_atum.md`). |
| [`PRD_Kostum_atum.md`](PRD_Kostum_atum.md) | Rancangan awal kucing tetap, koban, dan toko kostum. |
| [`PRD_Kostum_Aksesori_atum.md`](PRD_Kostum_Aksesori_atum.md) | Rancangan kostum v2 (tangan di samping; bagian aksesori diganti `PRD_Kostum_Set_atum.md`). |
| [`Ekonomi_Koban_atum.md`](Ekonomi_Koban_atum.md) | Aturan perolehan dan harga koban (`CLOSET_VERSION`). |
| [`Riset_Penampilan_Kucing_atum.md`](Riset_Penampilan_Kucing_atum.md) | Riset corak, warna bulu, dan warna mata kucing. |
| [`Rancangan_Ujian_atum.md`](Rancangan_Ujian_atum.md) | Rancangan simulasi dan mode ujian N5/N4. |
| [`Rancangan_Belajar_di_Rumah_atum.md`](Rancangan_Belajar_di_Rumah_atum.md) | Rancangan fitur Belajar di rumah (uji mandiri per Paw). |
| [`Rancangan_Buku_Paw_PDF_atum.md`](Rancangan_Buku_Paw_PDF_atum.md) | Rancangan Buku Paw PDF. |
| [`Usulan_Pengganti_Streak_atum.md`](Usulan_Pengganti_Streak_atum.md) | Keputusan Konsep B: Hari Belajar & Hari Istirahat Kucing. |

## Operasional & Rilis

| Dokumen | Isi |
| --- | --- |
| [`Rilis_atum.md`](Rilis_atum.md) | Catatan rilis per calon deploy. |
| [`Backup_Supabase.md`](Backup_Supabase.md) | Prosedur ekspor dan pemulihan data Supabase. |
| [`Laporan_Supabase_2026-12-03.md`](Laporan_Supabase_2026-12-03.md) | Laporan kesehatan Supabase Advisor (3 Desember 2026). |

## Arsip (`docs/arsip/`)

Dokumen lama yang sudah tidak menjadi acuan aktif disimpan di `docs/arsip/` hanya untuk konteks sejarah:

- **Dokumen lama bernama Manabi**: `PRD_Fase1_Mockup_Manabi.md`, `Master_Konsep_Kurikulum_V1_Manabi.md`, dan `Catatan_Sistem_Fase2_Manabi.md` (rumus SRS/XP dan bentuk data lama yang masih dirujuk sebagian oleh `Keputusan_atum.md`).
- **Kurikulum lama**: `Silabus_N5_atum.md` (silabus N5 56 unit lama), `Kurikulum_Kota2_atum.md` (rancangan Hiroshima lama).
- **Portal JLPT yang dibatalkan**: `Gambaran_Portal_JLPT_atum.md`, `PRD_Portal_JLPT_atum.md`, `Rencana_JLPT_atum.md`.
- **Alur kerja & perbaikan lama yang sudah selesai**: `Rencana_Eksekusi_atum.md`, `Roadmap_atum.md`, `Serah_Terima_Pilot_atum.md`, `Prompt_Opus_atum.md`, `Prompt_Pilot_atum.md`, `Prompt_Sonnet_atum.md`, serta dokumen `Perbaikan_*.md`.
