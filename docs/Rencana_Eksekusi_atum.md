# Rencana Eksekusi

Indeks untuk menjalankan semua rencana yang sudah dikunci (12 November 2026). Langkah bertanda ✓ sudah selesai.

## Dokumen

| Dokumen | Isi |
| --- | --- |
| `docs/Prompt_Sonnet_atum.md` | Prompt siap tempel untuk langkah kode (Sonnet) |
| `docs/Prompt_Opus_atum.md` | Prompt untuk desain kostum dan naskah cerita (Opus) |
| `docs/Perbaikan_Suara_Partikel_atum.md` | Kata satu suku kata (partikel, angka) diam di pelajaran |
| `docs/Perbaikan_Konten_atum.md` | お待ち tertulis お町 di Okayama |
| `docs/PRD_Kostum_atum.md` | Kucing tanpa tumbuh, koban, Toko, migrasi |
| `docs/PRD_Kostum_Aksesori_atum.md` | Tangan di samping, aksesori tiga tempat, katalog 25 barang (menggantikan bagian gambar kostum di PRD Kostum)  Bagian 3 sampai 5 diganti PRD Kostum Set |
| `docs/PRD_Kostum_Set_atum.md` | Kostum satu set (kepala dan badan), tanpa tempat tangan, katalog 16 tema, ikon Toko di bar statistik, migrasi versi 3, aturan gambar; lembar gaya https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8 |
| `docs/PRD_Tegami_atum.md` | Surat, ritme ngobrol dan cerita |
| `docs/PRD_Tata_Letak_atum.md` | Perataan tengah, skala tipografi enam peran, bar tab berwarna lembut, layar satu langkah dan adegan di desktop, daftar kota buka-tutup; pratinjau https://claude.ai/artifact/X1WpB1vwsnPJsYYikwhks8 |
| `docs/Naskah_Surat_atum.md`, `tools/content-generator/tegami/naskah.py` | Naskah final 15 surat (sudah diperiksa) |

## Cara menjalankan

1. **Sesi baru mulai dari branch default `claude/new-session-2823kr`.** Repo ini tidak punya `main`. Setiap sesi yang selesai harus digabung kembali ke branch default supaya sesi berikutnya membaca dokumen dan kode terbaru.
2. **Satu sesi untuk satu langkah atau satu paket langkah.** Langkah yang berurutan boleh digabung, dan jalur Kostum serta Tegami boleh jalan bersamaan di dua sesi (lihat "Menjalankan beberapa langkah dalam satu sesi" di `docs/Prompt_Sonnet_atum.md`). Jangan menumpuk banyak paket di satu sesi: konteks yang menumpuk membuat setiap putaran lebih mahal.
3. **Pilih model sesuai kolom Model** di tabel di bawah.

## Urutan

| Langkah | Model | Isi | Butuh dulu |
| --- | --- | --- | --- |
| V0 ✓ | Sonnet | Cache suara diisi dari paket (wajib sebelum `npm run voice` mana pun) | |
| P1 ✓ | Sonnet | Suara partikel | |
| P2 ✓ | Sonnet | Perbaikan お町 | |
| K1 ✓ | Sonnet | Kucing tanpa tumbuh | |
| K2 ✓ | Sonnet | Koban dan koleksi, migrasi Supabase | K1 |
| K3 ✓ | Sonnet | Hapus puzzle | K2 |
| K4 ✓ | Sonnet | Lemari dan Toko (gambar lama) | K3 |
| ~~O1, K6~~ | | Diganti A1 sampai A4 di `docs/PRD_Kostum_Aksesori_atum.md` (13 November) | |
| A1 ✓ | **Opus** | Tangan kucing di samping badan | |
| A2 ✓ | Sonnet | Aksesori tiga tempat: data, migrasi, Lemari, Toko (gambar sementara di `accessoryArt.ts`) | |
| A3 ✓ | **Opus** | PRD Kostum Set dan lembar gaya tiga arah (kostum satu set, menggantikan aksesori tiga tempat) | A1 |
| A4 ✓ | Sonnet | Data set, migrasi versi 3, Lemari dan Toko model set, ikon Toko dengan titik merah (prompt di `docs/PRD_Kostum_Set_atum.md` bagian 7) | A3 dan persetujuan tema (Revisi 2, gaya gemes) |
| A5 ✓ | **Opus** | Gambar semua set di arah terpilih (sepuluh set baru di `tools/costume-art/build.mjs`, galeri katalog untuk pemilik), sambungkan, dan hapus gambar sementara | A4 |
| T1 sampai T8 ✓ | Sonnet | Surat: generator, layanan, pembaca, amplop, soal, Profil, ritme, konten | berurutan |
| O2 ✓ | **Opus** | Naskah 8 cerita Okayama | bisa kapan saja, idealnya sebelum T7 selesai |
| T9 ✓ | Sonnet | Bangun cerita Okayama | T7 dan O2 disetujui |
| T10 ✓ | Sonnet | Suara surat | T8 dan V0 |
| T11 ✓ | Sonnet | Tes dan dokumen Tegami | T1 sampai T10 |
| L1 ✓ | **Opus** | Audit tata letak dan PRD Tata Letak, artifact pratinjau | |
| L2a sampai L2g | Sonnet | Tipografi, bar tab, perataan, layar satu langkah desktop, adegan desktop, daftar kota, bersih-bersih (`docs/PRD_Tata_Letak_atum.md` bagian 9) | L1 disetujui |
| L3 | **Opus** | Siluet plang Okayama (PRD Tata Letak 7.3); adegan lebar hanya kalau diminta | bisa kapan saja |
| D | Sonnet | Deploy | satu jalur selesai |

Jalur Kostum dan Tegami tidak saling bergantung. Kalau K2 selesai sebelum T5, surat otomatis ikut memberi koban (1 XP = 1 koban).

**Catatan, belum dikerjakan:** label "Baru" di Toko butuh tanggal tambah (`addedAt`) di katalog (`CATALOG` di `src/domain/closet.ts`) supaya barang baru bisa diberi label selama beberapa hari. Kerjakan bersama A4 atau sesudahnya.

## Bagian pemilik proyek

Sejak 13 November pilot (sesi Opus pengatur) mengambil keputusan desain dan konten; pemilik proyek boleh membatalkan kapan saja. Izin produksi tetap dari pemilik proyek:

| Kapan | Yang kamu lakukan |
| --- | --- |
| A3 | Menyetujui tema di lembar gaya kostum, Revisi 2 per tema ("T1, T3, T6 pas; Ninja kurang gemes") |
| A5, tiap batch | Mengaudit dan menyetujui gambar set |
| O2 | Menyetujui naskah cerita Okayama |
| L1 | Menyetujui artifact Tata Letak, dan memeriksa keputusan PRD Tata Letak bagian 11 (sudah diambil pilot, boleh dibatalkan) |
| K2 | Memberi izin menerapkan migrasi ke database Supabase produksi (agen yang menerapkan lewat konektor Supabase) |
| D | Memberi izin deploy ke atumu.vercel.app (agen yang deploy lewat konektor Vercel) |

Kunci Azure untuk `npm run voice` sudah ada di environment (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`), jadi rekaman suara dijalankan agen langsung, **setelah V0**: tanpa V0, sesi baru merekam ulang semua 8.000-an klip karena cache klip tidak ikut git.
