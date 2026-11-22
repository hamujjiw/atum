# Rencana Eksekusi

Indeks untuk menjalankan semua rencana yang sudah dikunci (12 November 2026). Langkah bertanda ✓ sudah selesai.

## Dokumen

| Dokumen | Isi |
| --- | --- |
| `docs/arsip/Prompt_Sonnet_atum.md` | Prompt siap tempel untuk langkah kode (Sonnet) |
| `docs/arsip/Prompt_Opus_atum.md` | Prompt untuk desain kostum dan naskah cerita (Opus) |
| `docs/arsip/Perbaikan_Suara_Partikel_atum.md` | Kata satu suku kata (partikel, angka) diam di pelajaran |
| `docs/arsip/Perbaikan_Konten_atum.md` | お待ち tertulis お町 di Okayama |
| `docs/PRD_Kostum_atum.md` | Kucing tanpa tumbuh, koban, Toko, migrasi |
| `docs/PRD_Kostum_Aksesori_atum.md` | Tangan di samping, aksesori tiga tempat, katalog 25 barang (menggantikan bagian gambar kostum di PRD Kostum)  Bagian 3 sampai 5 diganti PRD Kostum Set |
| `docs/PRD_Kostum_Set_atum.md` | Kostum satu set (kepala dan badan), tanpa tempat tangan, katalog 16 tema, ikon Toko di bar statistik, migrasi versi 3, aturan gambar; lembar gaya https://claude.ai/artifact/AtcPHaSMv3LNABhQaZHxT8 |
| `docs/PRD_Tegami_atum.md` | Surat, ritme ngobrol dan cerita |
| `docs/PRD_Tata_Letak_atum.md` | Perataan tengah, skala tipografi enam peran, bar tab berwarna lembut, layar satu langkah dan adegan di desktop, daftar kota buka-tutup; pratinjau https://claude.ai/artifact/X1WpB1vwsnPJsYYikwhks8 |
| `docs/Naskah_Surat_atum.md`, `tools/content-generator/tegami/naskah.py` | Naskah final 15 surat (sudah diperiksa) |
| `docs/Kurikulum_Kota4_atum.md` | Rancangan Kota 4 Kobe, perluasan tab Kata dan kanji, aset dan suara; langkah B0 sampai B16 di bagian Kobe, Kata, dan Kanji |
| `docs/arsip/PRD_Portal_JLPT_atum.md` | Portal JLPT berbayar (N5 sampai N3) di menu Lainnya, fase J0 sampai J25, dikerjakan setelah Kobe |
| `docs/Restrukturisasi_Kurikulum_atum.md` | Audit kurikulum (pengulangan, relevansi, soal rancu), Fukuoka baru 16 unit dengan satu topik per paw, aturan pengulangan dan anti-rancu, migrasi, disesuaikan dengan Pedoman; langkah R0 sampai R10 di bagian Restrukturisasi kurikulum |
| `docs/Pedoman_Kurikulum_atum.md` | Pedoman kurikulum berbasis riset (aturan G1 sampai G43: kurikulum G1 sampai G23, huruf dan kanji G24 sampai G38, tab Kata G39 sampai G43; daftar periksa unit); acuan tertinggi untuk semua spesifikasi konten, langkah R, dan langkah H |
| `docs/Ekonomi_Koban_atum.md` | Koban dari pencapaian bermakna dengan batas harian, tercatat terpisah dari XP; langkah K1 sampai K3 di bagian Ekonomi koban |
| `docs/arsip/Serah_Terima_Pilot_atum.md` | Peran pilot, cara mengatur sesi, keadaan proyek sekarang |
| `docs/arsip/Prompt_Pilot_atum.md` | Prompt pembuka untuk sesi pilot baru |

## Cara menjalankan

1. **Sesi baru mulai dari branch default `claude/new-session-2823kr`.** Repo ini tidak punya `main`. Setiap sesi yang selesai harus digabung kembali ke branch default supaya sesi berikutnya membaca dokumen dan kode terbaru.
2. **Satu sesi untuk satu langkah atau satu paket langkah.** Langkah yang berurutan boleh digabung, dan jalur Kostum serta Tegami boleh jalan bersamaan di dua sesi (lihat "Menjalankan beberapa langkah dalam satu sesi" di `docs/arsip/Prompt_Sonnet_atum.md`). Jangan menumpuk banyak paket di satu sesi: konteks yang menumpuk membuat setiap putaran lebih mahal.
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

## Kobe, Kata, dan Kanji (rencana 14 November 2026)

Perluasan kota, kata, dan kanji. Rancangan lengkap: **`docs/Kurikulum_Kota4_atum.md`** (tangga tata bahasa Kota 4 Kobe, kosakata dan kanji per unit, ritme ngobrol, cerita, dan surat, tab Kata, inventaris kanji, aset, suara, dan keputusan pemilik di bagian 11). Ringkasan untuk pemilik: https://claude.ai/artifact/Tyq4KswRvATzJ3Q2jP3Q6p

Pilot memutuskan satu kota baru dulu (Kobe) sambil menambal Okayama yang tipis (9 kanji, 40 kata di tab Kata). Langkah B1 dan B2 bergantung pada keputusan pemilik no. 3 dan 4; kalau ditolak, lewati dan pakai catatan "pindah ke Okayama" di Kurikulum Kota 4 bagian 9.

| Langkah | Model | Isi | Berkas utama | Cara memeriksa | Butuh dulu |
| --- | --- | --- | --- | --- | --- |
| B0 | Sonnet | Skrip audit konten (kanji tanpa kartu, kata kana yang kanjinya sudah dikenal, kata dan kanji per kota), cek frekuensi kosakata Kobe, perbaikan segmentasi のに, angka di Keputusan | `tools/content-generator/audit.py`, `core.py` (`segment`), `docs/Keputusan_atum.md` | skrip mencetak 11 kanji tanpa kartu; generator membangun ulang tanpa diff konten selain yang disengaja | **Selesai** 14 Nov 2026: audit.py melapor 11 kanji tanpa kartu; segmentasi のに diperbaiki (diff konten kosong); cek frekuensi belum bisa (BCCWJ tidak terunduh), dicatat di Kurikulum Kota 4 bagian 4. |
| B1 ✅ | Sonnet | Paket kanji Hiroshima (5) dan Okayama (29) lewat `kanji()` dan `kanji_form`, goresan KanjiVG, suara ulang | `mnn1/t*.py`, `kota2/k1.py` sampai `k8.py`, `content/strokes-kanji.json` | `audit.py` melapor 0 kanji tanpa kartu; tab Huruf > Kanji menampilkan 139 | B0, keputusan 3, V0 |
| B2a ✅ | Sonnet | Paket kata Okayama Tahap 1 sampai 4 (16 kata bergambar) | `kota2/k1.py` sampai `k4.py` | tab Kata Okayama 56; `check:content` tanpa peringatan pertemuan kata baru | **Selesai** 14 Nov 2026: 16 kata, tab Kata Okayama 56. Satu kalimat k2-u13 diseragamkan terjemahannya (TOTTEMO_II) karena bentrok dengan SHASHIN_TEMOII. `build.py` dua kali jalan menghasilkan konten yang sama (stabil). |
| B2b ✅ | Sonnet | Paket kata Okayama Tahap 5 sampai 8 (14 kata) dan suara | `kota2/k5.py` sampai `k8.py` | tab Kata Okayama 70 | **Selesai** 14 Nov 2026: 14 kata, tab Kata Okayama 71 (satu kata tambahan dari B1). Suara: cache diisi dari paket, hanya 415 klip baru dibuat (`VOICE_ALLOW_MANY=1`). Penggantian: みつばち diganti ぬいぐるみ 🧸 (unit 11), めいし dipakai di kalimat ていただけませんか. `build.py` stabil dalam satu kali jalan (dua jalan, hasil sama); `flows.spec.ts` 32 lolos. |
| B3 | Sonnet | **Selesai (14 November 2026).** Kerangka kota Kobe di aplikasi: `CITY_IDS`, entri kota di generator, `KOTA4` di `build.py`, teks kota (tingkat, can-do, fakta tiba), 8 lencana, kota tampil terkunci | `src/domain/city.ts`, `build.py`, `kota4/__init__` atau `b0.py`, `src/strings/id.ts`, `en.ts`, `progressModel.ts` | daftar kota menampilkan Kobe terkunci dengan tes tiket; `tests/e2e/ticket*.spec.ts` (atau berkas tes tiket yang ada) | B0, keputusan 1 |
| B4 sampai B11 ✅ | **Opus** | **B4 selesai (14 November 2026):** Tahap 1 di `kota4/b1.py` (k4-u1 18 kata dan 7 kanji, k4-u2 16 kata dan 7 kanji, papan 燃えるごみ dan 静かに, ujian tahap 22), cek frekuensi wordfreq di Kurikulum Kota 4 bagian 4; Kobe sementara dikecualikan dari ritme obrolan dan cerita di `check:content` sampai B14. **B5 selesai (14 November 2026):** Tahap 2 di `kota4/b2.py` (k4-u3 14 kata dan 7 kanji 貸借返送伝頼隣, k4-u4 15 kata dan 7 kanji 届荷物遅忘違必, ujian tahap 23, tanpa papan baru karena 駐 belum berkartu); semua usulan pengganti kata B4 disetujui pemilik dan ditandai di Kurikulum Kota 4 bagian 4. **B6 selesai (14 November 2026):** Tahap 3 di `kota4/b3.py` (k4-u5 16 kata dan 7 kanji 熱冷温消付寝窓, k4-u6 18 kata dan 7 kanji 病院医者薬痛体, ujian tahap 24, tanpa papan baru); つけっぱなし dan あけっぱなし jadi bentuk pola, すっきり diganti からだ (untuk 体), おだいじに naik jadi kosakata. **B7 selesai (14 November 2026):** Tahap 4 di `kota4/b4.py` (k4-u7 14 kata dan 7 kanji 登寒暑海港景色, k4-u8 18 kata dan 7 kanji 曇終続変動空暗, ujian tahap 25, papan 港); pengganti kata Tahap 4 diterapkan, 始 diganti 曇 (くもり), おつかれさまです dari paket fokus dikenalkan di jalur utama k4-u7, つづけます, かわります, dan うごきます dikenalkan untuk pola dan kanji 続変動. **B8 selesai (14 November 2026):** Tahap 5 di `kota4/b5.py` (k4-u9 16 kata dan 7 kanji 知案内予定説明, k4-u10 16 kata dan 7 kanji 事故合助運転落, ujian tahap 26, tanpa papan baru karena papan bagian 10 milik tahap lain); さんか jadi kata kerja さんかします, 乗り遅れます, 間に合います, dan 助けます ditulis kanji, 返事, 明るい, 助かります, dan 自転車 kini ditulis kanji, たすかった dikenalkan sebagai 助かった. **B9 selesai (14 November 2026):** Tahap 6 di `kota4/b6.py` (k4-u11 16 kata dan 7 kanji 震危険全非常逃, k4-u12 14 kata dan 7 kanji 洗掃除待歌起働, ujian tahap 27, papan 非常口 dan 危険); かいちゅうでんとう diganti ライト, すぐに diganti まさか, 階 diganti 逃 (階段 butuh 段), bentuk kausatif-pasif `cpass` ditambahkan ke `conj()` di `core.py`, dan kalimat ために di k4-u10 diperbaiki (と + まって). **B10 selesai (14 November 2026):** Tahap 7 di `kota4/b7.py` (k4-u13 15 kata dan 7 kanji 写真映画楽忙実, k4-u14 18 kata dan 7 kanji 春夏秋冬猫弟妹, ujian tahap 28, tanpa papan baru); ようかん diganti プリン, ふうりん diganti ふく, 有 diganti 実 (実は; 喫 batal karena 喫茶店 butuh 茶), kata tambahan やくそく, 外国, 春, 秋, 色; 階 ditunda ke Tahap 8 atau kota berikutnya. **B11 selesai (14 November 2026):** Tahap 8 di `kota4/b8.py` (k4-u15 15 kata dan 8 kanji 当番料理野菜肉階, k4-u16 15 kata dan 8 kanji 別残念戻発迎神戸, ujian tahap 29, papan 神戸, preset demo Mulai Kobe); ちょうみりょう diganti さとう, にます diganti ゆでます (にない bentrok dengan に + ない), てつだい diganti あじ (bentrok dengan pangkal てつだいます), きねんしゃしん diganti アルバム (記 belum berkartu), 世 diganti 神 dan 戸 (nama kota 神戸), 階 dikenalkan lewat 三階 dan 何階. Kobe tamat: 254 kata dan 114 kanji. Spesifikasi Kobe Tahap 1 sampai 8, satu tahap per sesi (dua unit, pola, kosakata, kanji, papan kota yang dipakai tahap itu) | `kota4/b1.py` sampai `b8.py` | `build.py`, `check:content`, ringkasan generator (kata per unit 14 sampai 18, kanji 7); main sesi tahap itu di `npm run dev` | B3; berurutan |
| B12a ✅ | **Opus** | **Selesai, menunggu persetujuan pemilik (14 November 2026).** Naskah obrolan dan cerita Kobe Tahap 1 sampai 4 (4 obrolan, 4 cerita); `check_cerita.py` kini juga memeriksa cerita dan obrolan Kobe; ringkasan di `docs/Naskah_Cerita_Kobe_atum.md` | `kota4/chats4.py`, `tegami/cerita_kobe.py` | `tegami/check_cerita.py` 0 masalah; naskah untuk persetujuan pemilik | B7 (Tahap 4 jadi) |
| B12b ✅ | **Opus** | **Selesai, menunggu persetujuan pemilik (14 November 2026).** Naskah obrolan dan cerita Kobe Tahap 5 sampai 8; 0 masalah di 8 cerita dan 8 obrolan Kobe | sama | sama | B11, B12a |
| B13 ✅ | **Opus** | **Selesai, menunggu persetujuan pemilik (14 November 2026).** Naskah 8 surat Kobe (`surat-k1` sampai `k8`) di `LETTERS_KOBE` (belum dibaca `letters.py`; B14 memindahkannya ke `LETTERS`); pengirim tinggal di Hiroshima (Atum, Ace) dan Okayama (Miko, Mochi); 0 kata baru, lolos generator surat di salinan `content/` | `tegami/naskah.py`, `docs/Naskah_Surat_atum.md` | `tegami/check_naskah.py` 0 masalah | B11 |
| B14 | Sonnet | Pasang obrolan, cerita, dan surat Kobe; ritme 5.3 di `check:content` mencakup Kobe | `kota4/stories4.py`, `build.py`, `letters.py`, `scripts/check-content.mjs` | `tests/e2e/letters.spec.ts`, tes obrolan dan cerita | B12b, B13, persetujuan naskah |
| B15 | **Opus** | Aset Kobe: kartu kota, siluet plang `SKYLINES.kobe`, papan kota | `tools/scene-generator/kartu_kota.py`, `src/assets/kota/kobe.*`, `CityBoard.tsx`, `tokens.css`, `mnn1/signs.py` atau `kota4/signs4.py` | tangkapan layar plang dan kartu kota terang dan gelap | B3; bisa kapan saja |
| B16 | Sonnet | Suara Kobe, kota dibuka, tes e2e penuh, dokumen, artifact | `src/assets/voice`, `docs/Keputusan_atum.md`, `CLAUDE.md` | `npm run test:e2e`; artifact diterbitkan ulang | B14, B15 |

Jalur bersamaan: B15 (Opus, aset) boleh jalan di sesi lain kapan saja setelah B3. B1 sampai B2b tidak bergantung pada B4 dan seterusnya, jadi jalur Okayama dan jalur Kobe bisa jalan di dua sesi setelah B0 dan B3.

**Suara:** rekaman Kobe sekitar 4.000 klip, di atas pengaman 300 klip di `synth.mjs`, jadi B16 menjalankan `VOICE_ALLOW_MANY=1 npm run voice`. Langkah B1 dan B2b merekam ulang kalimat Okayama yang berubah (sekitar 800 klip, juga perlu `VOICE_ALLOW_MANY=1`). Selalu setelah V0 di sesi itu.

### Prompt Kobe, Kata, dan Kanji

Setiap prompt dimulai dengan pembuka yang sama dengan prompt di `docs/arsip/Prompt_Sonnet_atum.md` (paragraf pertama prompt V0: aturan kerja, tes, commit, push ke branch default tanpa force push). Prompt di bawah sudah memuat rujukannya, jadi bisa ditempel apa adanya ke sesi baru.

**B0 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B0 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Kobe, Kata, dan Kanji). Rancangannya docs/Kurikulum_Kota4_atum.md bagian 4, 8, 9, dan 11.
1. Buat tools/content-generator/audit.py yang menjalankan spesifikasi (build.run_specs(), tanpa menulis content/) lalu mencetak: kanji di soal yang belum punya kartu kanji (beserta jumlah dan unit pertama), kata yang masih ditulis kana padahal semua kanjinya sudah berkartu (contoh: でんき, てんちょう), jumlah kata tab Kata, kosakata, dan kanji per kota dan per unit. Tambahkan perintahnya ke CLAUDE.md bagian Perintah.
2. Cek frekuensi kosakata Kobe di Kurikulum Kota 4 bagian 4 terhadap daftar frekuensi (BCCWJ NINJAL atau daftar Honda, Landasan P6). Kalau unduhan tidak bisa dari jaringan sesi ini, jangan memaksa: tulis di Kurikulum Kota 4 bagian 4 bahwa cek frekuensi belum dilakukan dan alasannya. Kalau bisa, tandai kata di luar 3.000 teratas dan usulkan penggantinya di dokumen itu (jangan ubah spesifikasi).
3. Kalau keputusan pemilik no. 6 di Kurikulum Kota 4 bagian 11 masih "perbaiki segmentasi": ubah segment() di core.py supaya のに sesudah bentuk biasa dikenali sebagai satu token (sambungan "padahal"), tanpa mengubah の + に yang lain. Bangun ulang konten; diff content/ harus kosong. Kalau tidak kosong, berhenti dan laporkan.
4. Perbarui docs/Keputusan_atum.md bagian 3 (jumlah kata tab Kata sekarang, dari audit.py).
Tes: tidak perlu e2e. Di ringkasan, tempel keluaran audit.py.
```

**B1 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B1 di docs/arsip/Rencana_Eksekusi_atum.md: paket kanji di docs/Kurikulum_Kota4_atum.md bagian 9 (Hiroshima 回 度 外 国 億, dan tabel "Paket kanji Okayama"). Kerjakan V0 dulu kalau cache suara sesi ini kosong.
1. Untuk tiap kanji, panggil kanji() di spesifikasi unit tempat kata contohnya pertama dipakai (mnn1/t*.py untuk Hiroshima, kota2/k1.py sampai k8.py untuk Okayama), dan kanji_form() untuk kata kana yang mulai ditulis dengan kanji (termasuk でんき → 電気 dan てんちょう → 店長). Arti Indonesia dan Inggris, on dan kun mengikuti format butir kanji yang ada. Jangan mengubah id butir.
2. python3 tools/content-generator/build.py, npm run format, npm run check:content. Jalankan node scripts/kanji/build-strokes.mjs (NODE_USE_ENV_PROXY=1 kalau perlu) supaya content/strokes-kanji.json memuat semua kanji baru.
3. python3 tools/content-generator/audit.py harus melapor 0 kanji tanpa kartu.
4. Teks Jepang berubah, jadi jalankan VOICE_ALLOW_MANY=1 npm run voice dan laporkan jumlah klip dan karakter.
5. Perbarui Kurikulum Kota 4 bagian 9 (status paket: selesai) dan pindahkan kanji bertanda * di tabel Kobe ke penggantinya.
Tes: npx playwright test tests/e2e/kana.spec.ts --trace off (atau berkas tes tab Huruf yang ada).
```

**B2a dan B2b (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B2a (Okayama Tahap 1 sampai 4, kota2/k1.py sampai k4.py) [ganti dengan B2b: Tahap 5 sampai 8, k5.py sampai k8.py] di docs/arsip/Rencana_Eksekusi_atum.md: paket kata Okayama di docs/Kurikulum_Kota4_atum.md bagian 8.
1. Tambahkan dua kata benda bergambar per unit dari tabel itu dengan word(..., emoji=...), dikenalkan di sesi yang kata barunya kurang dari 3, dan dipakai lagi di kalimat pelajaran 3 dan 4 unit itu (aturan pertemuan kata, Landasan bagian 7). Kalimat baru hanya memakai pola unit itu dan kata yang sudah dikenal; terjemahannya mengikuti aturan bahasa di CLAUDE.md. Kalau satu kata tidak bisa dipakai wajar di unitnya, ganti dengan kata bergambar lain yang cocok dan catat di dokumen.
2. build.py, npm run format, check:content (tanpa peringatan pertemuan kata untuk kata baru), kamus content/i18n/en.json ikut terisi.
3. B2b saja: VOICE_ALLOW_MANY=1 npm run voice untuk kalimat B2a dan B2b.
Tes: npx playwright test tests/e2e/words.spec.ts --trace off (atau berkas tes tab Kata yang ada).
```

**B3 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B3 di docs/arsip/Rencana_Eksekusi_atum.md: kerangka kota Kobe sesuai docs/Kurikulum_Kota4_atum.md bagian 1, 2, 7, dan 10 (keputusan pemilik di bagian 11).
1. Generator: folder tools/content-generator/kota4/, daftar KOTA4 di build.py yang diimpor sesudah Okayama (kosong dulu atau hanya entri kota), entri kota kobe di cities (神戸, こうべ, nama tingkat, ringkasan, 5 can-do) dengan stages 22 sampai 29. Lihat bagaimana Okayama dibangun bertahap dulu (git log -- tools/content-generator/kota2) dan pakai cara yang sama untuk tahap yang belum ditulis.
2. Aplikasi: CITY_IDS memuat kobe, teks kota di src/strings/id.ts dan en.ts (places, cityArrival.facts.kobe dengan 3 fakta di bagian 10), 8 lencana Kobe di BADGE_IDS dan teksnya. ART.kobe di CityArrival boleh sementara memakai kartu Okayama sampai B15; SKYLINES.kobe boleh belum ada.
3. Kobe tampil di daftar kota terkunci dengan tes tiket (tiket-kobe, 40 soal dari Okayama). Tambahkan Kobe ke preset demo kalau preset lain memuat semua kota.
Tes: berkas e2e yang menguji daftar kota dan tes tiket (cari dengan grep tiket di tests/e2e), dan screens.spec.ts untuk daftar kota.
```

**B4 sampai B11 (Opus, satu tahap per sesi)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B<4+N-1>: spesifikasi Kobe Tahap <N> (stage <21+N>, unit k4-u<2N-1> dan k4-u<2N>) di tools/content-generator/kota4/b<N>.py, sesuai docs/Kurikulum_Kota4_atum.md bagian 3 sampai 5 dan 9, mengikuti docs/Landasan_Kurikulum_atum.md (aturan sesi, pelajaran, unit, pertemuan kata). Contoh gaya dan bentuk: tools/content-generator/kota2/k7.py dan k8.py (baca per bagian, jangan sekaligus).
1. Tulis pola (pattern), kartu penjelasan (kontras dengan pola lama yang mirip, misalnya ことにする lawan つもり, はず lawan でしょう), kosakata dari daftar unit (14 sampai 18 kata baru, ⭐ diberi emoji), kanji unit dengan kanji() dan kanji_form(), kalimat pelajaran 1 sampai 4, dan ungkapan alami di bagian 5. Kalimat harus alami dan hanya memakai kata dan pola yang sudah dikenalkan; terjemahan mengikuti aturan bahasa di CLAUDE.md. Situasi hidup sehari-hari sebagai warga, warna Kobe secukupnya.
2. Papan kota (sign()) yang dipakai tahap ini, kalau ada di bagian 10.
3. Kata atau kanji di dokumen yang ternyata tidak cocok boleh diganti; catat penggantinya di Kurikulum Kota 4 bagian 4 dan 9.
4. build.py, npm run format, check:content. Ringkasan generator untuk dua unit ini harus menunjukkan 14 sampai 18 kata dan sekitar 7 kanji per unit.
5. Tahap <N> tampil di peta Kobe (tahap berikutnya tetap belum tersedia). Kobe Tahap 1 saja: Kobe Unit 1 bisa dimainkan di npm run dev setelah tes tiket atau lewat admin.
Jangan menjalankan npm run voice (dikerjakan B16). Tes: npx playwright test tests/e2e/screens.spec.ts --trace off.
```

**B12a dan B12b (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B12a (Kobe Tahap 1 sampai 4) [atau B12b: Tahap 5 sampai 8] di docs/arsip/Rencana_Eksekusi_atum.md. Tulis naskah obrolan unit ganjil (k4-u1, u3, u5, u7) di tools/content-generator/kota4/chats4.py dan cerita unit genap (k4-u2, u4, u6, u8) di tools/content-generator/tegami/cerita_kobe.py, mengikuti ritme di docs/Kurikulum_Kota4_atum.md bagian 6 dan aturan di docs/PRD_Tegami_atum.md 5.3. Contoh bentuk: kota2/chats2.py dan tegami/cerita_okayama.py. Cerita besar Kobe di Kurikulum Kota 4 bagian 4 (kucingmu pindah ke apartemen dekat pelabuhan, tetangga nenek Sato). Kalimat diambil dari pelajaran unit itu atau sebelumnya. Jalankan tegami/check_cerita.py sampai 0 masalah. Belum dipasang ke generator (B14). Tulis ringkasan naskah untuk disetujui pemilik di docs/Naskah_Cerita_Kobe_atum.md, seperti Naskah_Cerita_Okayama_atum.md.
```

**B13 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B13 di docs/arsip/Rencana_Eksekusi_atum.md: naskah 8 surat Kobe (surat-k1 sampai surat-k8, setelah ujian stage 22 sampai 29) di tools/content-generator/tegami/naskah.py, dengan pengirim, bentuk, takaran kata, gaya, lembar, soal paham, dan balasan sesuai docs/Kurikulum_Kota4_atum.md bagian 6 dan docs/PRD_Tegami_atum.md bagian 6. Pengirim tinggal di Hiroshima dan Okayama dan bertanya tentang hidupmu di Kobe; surat boleh menyinggung cerita di tahap yang sama. Jalankan tegami/check_naskah.py sampai 0 masalah, lalu tambahkan naskahnya ke docs/Naskah_Surat_atum.md untuk disetujui pemilik. Belum dipasang ke generator (B14).
```

**B14 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B14 di docs/arsip/Rencana_Eksekusi_atum.md: pasang naskah Kobe yang sudah disetujui. Obrolan: impor kota4/chats4.py di build.py. Cerita: kota4/stories4.py yang memasang tegami/cerita_kobe.py seperti kota2/stories2.py. Surat: letters.py dan content/letters.json memuat surat-k1 sampai k8, letterSpeaker dan scripts/voice/texts.mjs mengikuti pengirimnya, kertas per pengirim tetap (PRD Tegami 6.6). Perbarui pemeriksaan ritme di scripts/check-content.mjs supaya Kobe ikut aturan PRD Tegami 5.3. build.py, format, check:content. Jangan menjalankan npm run voice. Tes: npx playwright test tests/e2e/letters.spec.ts --trace off dan tes obrolan dan cerita yang ada.
```

**B15 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B15 di docs/arsip/Rencana_Eksekusi_atum.md: aset Kobe di docs/Kurikulum_Kota4_atum.md bagian 10. (1) Kartu kota Kobe di tools/scene-generator/kartu_kota.py dengan gaya kartu Hiroshima dan Okayama (pelabuhan senja, Port Tower merah, atap layar Museum Maritim, kapal, lampu di lereng Rokko), keluaran src/assets/kota/kobe.svg atau .jpg lewat raster.mjs kalau berat, dipasang di ART.kobe. (2) Siluet plang SKYLINES.kobe di src/screens/home/CityBoard.tsx (kiri Gunung Rokko, tengah Port Tower dan Museum Maritim, kanan rumah Kitano dengan ayam penunjuk angin), token --skyline-kobe di tokens.css termasuk mode gelap, gaya dan opacity sama dengan kota lain. Jangan meniru logo atau gambar resmi. (3) Papan kota Kobe yang belum dibuat B4 sampai B11. Kirim tangkapan layar plang dan kartu kota (terang dan gelap, 375 px dan desktop). Tes: npx playwright test tests/e2e/screens.spec.ts --trace off.
```

**B16 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B16 di docs/arsip/Rencana_Eksekusi_atum.md. Kerjakan V0 dulu kalau cache suara kosong, lalu VOICE_ALLOW_MANY=1 npm run voice dan laporkan jumlah klip dan karakter (perkiraan di Kurikulum Kota 4 bagian 10: sekitar 4.000 klip). Pastikan Kobe terbuka penuh (semua tahap tersedia), jalankan seluruh npm run test:e2e, perbarui docs/Keputusan_atum.md (bagian 2, 3, dan 4: kota Kobe, jumlah kata dan kanji), struktur folder di CLAUDE.md (kota4/, aset Kobe), Roadmap (Kota 4 selesai), dan status di Kurikulum Kota 4. Terbitkan ulang pratinjau (npm run build:artifact) ke artifact yang sama.
```

## Portal JLPT (rencana 14 November 2026)

Dikerjakan setelah Kobe selesai (B16). Acuan: `docs/arsip/PRD_Portal_JLPT_atum.md` (apa yang diputuskan) dan `docs/arsip/Gambaran_Portal_JLPT_atum.md` (peta layar P1 sampai P16, isi per level, arsitektur, keputusan D1 sampai D12). Maket: https://claude.ai/artifact/WauRrxKuSqonSWmDHG36Z3 (sumber `docs/arsip/maket/portal-jlpt.html`). Roadmap cetak: `docs/arsip/Roadmap_Portal_JLPT_atum.pdf` (sumber `docs/arsip/maket/roadmap-jlpt.html`). Belum ada langkah kode yang dijalankan.

Gerbang: J1 butuh persetujuan maket (D4) dan pengecualian aturan 3 (D1). Fase 2 (J4 dan seterusnya) baru mulai setelah target daftar tunggu (D2) tercapai, kecuali J9 (D11). Tindakan produksi (migrasi Supabase, deploy, kunci gateway) hanya dengan izin pemilik di chat.

| Langkah | Model | Isi | Berkas utama | Cara memeriksa | Butuh dulu |
| --- | --- | --- | --- | --- | --- |
| J0 ✅ | **Opus** | Gambaran, maket, roadmap. **Selesai, menunggu persetujuan pemilik (14 November 2026)** | `docs/arsip/Gambaran_Portal_JLPT_atum.md`, `docs/arsip/maket/` | pemilik menyetujui maket dan D1 sampai D4 | |
| J1 | Sonnet | Bar bawah lima tempat (Belajar, Latihan, Huruf, Profil, Lainnya), lembar Lainnya, menu desktop, pengecualian aturan 3 | `src/app/TabLayout.tsx`, `src/components/app/TabIcons.tsx`, `src/screens/review/`, `src/strings/`, `CLAUDE.md` | `tests/e2e/screens.spec.ts`, `flows.spec.ts` | J0, D1, D4, D12 |
| J2 | Sonnet | Kartu portal, `/jlpt` segera hadir, kenal ujian N5, tabel `waitlist` dengan RLS, penghitung admin | `src/screens/jlpt/`, `supabase/migrations/`, `src/services/` | e2e baru `jlpt.spec.ts`, `cloud.spec.ts` | J1, D2 |
| J3 | **Opus** | Mini tes N5 (20 soal orisinal, satu dialog dengar), generator `jlpt/`, mode `drill` sederhana | `tools/content-generator/jlpt/`, `content/jlpt/`, `scripts/check-content.mjs`, pemutar | `check:content`; mini tes selesai di `jlpt.spec.ts` | J2, D10, V0 |
| J4 | Sonnet | Cangkang portal: rute `/jlpt/:level/...`, header level, bar portal, token `--portal-*`, desktop | `src/app/router`, `src/screens/jlpt/`, `tokens.css` | `jlpt.spec.ts`, `screens.spec.ts` | gerbang D2 |
| J5 | Sonnet | Data `jlpt` di progres, migrasi lokal dan Supabase, `content/jlpt/levels.json`, saringan level | `progressModel.ts`, `store.ts`, `supabase/migrations/`, `src/domain/` | `cloud.spec.ts`, `jlpt.spec.ts` | J4 |
| J6 | Sonnet | Huruf dan Kata portal (dikuasai, bintang) | `src/screens/jlpt/` | `jlpt.spec.ts` | J5 |
| J7 | Sonnet | Ulangan portal, batas harian, tata bahasa harian kalimat rumpang | `src/domain/`, `src/screens/jlpt/` | `jlpt.spec.ts` | J5 |
| J8a | Sonnet | Mode `exam`, kisi nomor, tanda, timer; jenis soal susun ★ dan cari informasi | `src/components/player/`, `src/components/exercises/` | `jlpt-exam.spec.ts` | J5 |
| J8b | Sonnet | Rapor skor perkiraan dan kesiapan | `src/domain/jlptReadiness.ts`, `src/screens/jlpt/` | `jlpt-exam.spec.ts` | J8a |
| J9 | **Opus** | Daftar N5, pemetaan ke butir kota, 12 unit topik | `tools/content-generator/jlpt/`, `audit.py`, halaman Sumber | `audit.py` mencetak cakupan N5 | D8, D11 |
| J10 | **Opus** | Bank soal N5 文字・語彙 dan 文法 dengan pembahasan | `tools/content-generator/jlpt/n5_*.py` | `check:content` | J9, J3, D9 |
| J11 | **Opus** | Bacaan dan dengar N5, suara | `jlpt/`, `src/assets/voice` | `check:content`; klip terdengar | J10, V0 |
| J12 | Sonnet | Tiga simulasi N5, jalur Belajar N5, mini tes final | `jlpt/`, `src/screens/jlpt/` | `jlpt.spec.ts`, `jlpt-exam.spec.ts` | J8b, J11 |
| J13a | Sonnet | `entitlements`, Edge Function `create-checkout` dan `payment-webhook` di sandbox, `entitlementService`, aturan wajib 1 | `supabase/`, `src/services/`, `CLAUDE.md` | tes unit webhook; `cloud.spec.ts` | J5, D5, D6 |
| J13b | Sonnet | Halaman paket, lembar kunci, gerbang, Privasi dan Syarat, teks "gratis" | `src/screens/jlpt/`, `src/screens/about/`, `src/strings/` | `jlpt-paywall.spec.ts` | J13a, D3, D7 |
| J14 | Sonnet | Uji akhir, uji sandbox, catatan rilis, deploy dengan izin | `docs/Keputusan_atum.md`, `CLAUDE.md` | `npm run test:e2e` penuh | J12, J13b |

Jalur bersamaan: jalur konten (J9, J10, J11, Opus) dan jalur mesin (J4 sampai J8b, Sonnet) tidak saling bergantung sampai J12. J13a boleh jalan setelah J5. N4 (J15 sampai J18) dan N3 (J19 sampai J25) ditulis promptnya setelah J14, mengikuti pola J9 sampai J12.

### Prompt Portal JLPT

Setiap prompt dimulai dengan pembuka yang sama seperti di bagian Kobe (paragraf pertama prompt V0 di `docs/arsip/Prompt_Sonnet_atum.md`), jadi bisa ditempel apa adanya.

**J1 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J1 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: docs/arsip/PRD_Portal_JLPT_atum.md bagian 4, docs/arsip/Gambaran_Portal_JLPT_atum.md bagian 2 dan 3 (P1), maket https://claude.ai/artifact/WauRrxKuSqonSWmDHG36Z3 (sumber docs/arsip/maket/portal-jlpt.html, layar P1). Pastikan keputusan D1, D4, dan D12 di Gambaran bagian 10 sudah disetujui pemilik (tertulis di dokumen atau di chat); kalau belum, berhenti dan tanyakan.
1. Bar bawah jalur kota jadi lima tempat: Belajar, Latihan, Huruf, Profil, Lainnya. Latihan menggabungkan tab Ulangan dan Kata dengan segmen di atas (rute lama /ulangan dan /kata tetap bekerja dan membuka segmen yang sesuai). Ikon mengikuti gaya TabIcons.tsx (rata, satu bentuk utama); Lainnya ikon tiga titik.
2. Lainnya membuka BottomSheet berisi kartu Portal JLPT (sementara menuju /jlpt yang belum ada: tampilkan kartu "Segera hadir" tanpa tautan aktif), Toko, Lemari, Pengaturan. Ikon Toko di bar statistik tetap.
3. Desktop: DesktopNav ikut lima tempat; Lainnya membuka menu yang sama.
4. Tulis ulang aturan 3 CLAUDE.md sesuai D1: "JLPT" dan "N5/N4/N3" hanya boleh di rute /jlpt, kartu portal di Lainnya, halaman paket, Privasi dan Syarat; tetap tanpa janji lulus. Catat di docs/Keputusan_atum.md bagian 6 (Beranda atau bagian baru Portal).
5. Teks di src/strings/id.ts dan en.ts.
Tes: npx playwright test tests/e2e/screens.spec.ts tests/e2e/flows.spec.ts --trace off (perbarui pemilih tab yang berubah). Terbitkan ulang artifact pratinjau (npm run build:artifact).
```

**J2 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J2 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD Portal JLPT bagian 5.5 dan 10 (Fase 1), Gambaran bagian 3 (P1, P2, P11) dan 4 (waktu dan batas lulus), maket layar P2.
1. Rute /jlpt (layar segera hadir P2) dan /jlpt/kenal (kenal ujian N5 P11). Sebelum menulis waktu, skor, dan batas lulus, cek ulang dari situs resmi JLPT (jlpt.jp) kalau jaringan sesi bisa; kalau tidak, pakai angka di Gambaran dan tulis di ringkasan bahwa belum dicek. Simpan angka di satu berkas konten (content/jlpt/exam-info.json) supaya mudah diperbarui.
2. Daftar tunggu: migrasi supabase/migrations/<waktu>_daftar_tunggu.sql (tabel waitlist: user_id, email, created_at, source; RLS: pengguna hanya bisa menyisipkan dan membaca baris miliknya). Layanan lewat src/services (waitlistService) dengan implementasi lokal (akun simulasi) dan Supabase. Tamu diminta masuk dulu. Jangan menerapkan migrasi ke produksi tanpa izin pemilik.
3. Kartu portal di lembar Lainnya menuju /jlpt; status "Sudah terdaftar" setelah daftar.
4. Penghitung pendaftar di halaman admin yang ada.
5. Teks id dan en; jangan menjanjikan lulus. Mini tes belum ada: tampilkan kartunya dengan label "Segera".
Tes: buat tests/e2e/jlpt.spec.ts (buka dari Lainnya, kenal ujian, daftar tunggu di akun simulasi), jalankan juga tests/e2e/cloud.spec.ts. Deploy hanya setelah pemilik setuju.
```

**J3 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J3 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: Gambaran bagian 4 (bentuk soal per bagian), bagian 7 (konten), maket P6 dan P13. Kerjakan V0 dulu kalau cache suara sesi ini kosong.
1. Buat tools/content-generator/jlpt/ (minitest_n5.py dan pembangun) yang menulis content/jlpt/n5-minitest.json lewat build.py. Skema soal ujian: id, bagian (moji, bunpou, dokkai, choukai), bentuk, teks, bagian bergaris bawah, empat pilihan, kunci, pembahasan id dan en, audioText kana untuk dengar.
2. Tulis 20 soal orisinal (8 文字・語彙, 7 文法, 3 読解, 2 聴解 dengan satu dialog dua pembicara). Kosakata dan pola hanya dari cakupan N5; utamakan butir yang sudah ada di items.json. Jangan menyalin soal resmi.
3. scripts/check-content.mjs: periksa skema soal ujian, empat pilihan unik, satu kunci, pembahasan terisi.
4. Mode drill sederhana di pemutar: pilihan bernomor 1 sampai 4, pembahasan di lembar umpan balik, rapor ringkas (benar per bagian). Hasil disimpan lokal untuk tamu (D10), lewat progressService.
5. Kartu mini tes di /jlpt aktif. npm run voice untuk klip dengar.
Tes: tambah kasus mini tes selesai di tests/e2e/jlpt.spec.ts. Di ringkasan, tempel 5 soal contoh untuk ditinjau pemilik.
```

**J4 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J4 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD bagian 4, Gambaran bagian 3 (P3, P4, desktop), maket bagian 1 dan 6. Pastikan gerbang D2 sudah dinyatakan lolos oleh pemilik; kalau belum, berhenti dan tanyakan.
1. Rute /jlpt/mulai (P3, pilih level dengan saran dari kota terakhir) dan /jlpt/:level dengan sub-rute belajar, ulangan, huruf, kata, ujian (isi sementara: keadaan kosong yang dirancang). /jlpt menuju level aktif atau /jlpt/mulai.
2. Header portal "Portal JLPT · N5" dengan pemilih level dan tombol "Kembali ke kota"; bar bawah portal lima tempat; tombol kembali sistem dari akar portal ke kota.
3. Token --portal-* di tokens.css (terang dan gelap, kontras teks putih memenuhi AA), dipakai lewat atribut data-portal di cangkang.
4. Desktop: DesktopNav berganti ke item portal di bawah header level; DesktopRail portal (kesiapan sementara kosong).
5. Level N4 dan N3 tampil "Segera" sampai kontennya ada.
Tes: perluas tests/e2e/jlpt.spec.ts (masuk, ganti level, kembali ke kota) dan tambahkan /jlpt/n5 ke ukuran layar di screens.spec.ts.
```

**J5 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J5 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD bagian 8, Gambaran bagian 7.
1. Tambah bagian jlpt di dokumen progres (src/domain/progressModel.ts dan src/services/types.ts): level, units, attempts (paling banyak 50 terakhir), grammar (SRS kalimat rumpang, rumus srs.ts), starred. Bentuk mengikuti gaya dokumen Firestore di Catatan Fase 2 bagian 5. CURRICULUM_VERSION tidak naik (hanya menambah); migrasi di store.ts mengisi bawaan kosong.
2. Supabase: migrasi kolom jlpt jsonb di profiles dan sinkron di src/services/supabase/. Tambah ke fakeSupabase.ts. Jangan menerapkan ke produksi tanpa izin pemilik.
3. content/jlpt/levels.json (id butir ke level, sementara dari mini tes) dan fungsi murni di src/domain/jlpt.ts: butir per level, butir dikuasai per level (memakai srs.items, srs.words, kanji yang ada), saringan antrean ulangan per level.
4. Hook useJlpt di src/hooks.
Tes: npx playwright test tests/e2e/cloud.spec.ts tests/e2e/jlpt.spec.ts --trace off.
```

**J6 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J6 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 5.3 dan 5.4, Gambaran P8 dan P9, maket bagian 2.
1. /jlpt/:level/huruf: kisi kanji level dengan tanda dikuasai (pakai komponen KanjiBoard yang ada bila bisa), kartu kanji dengan goresan, tombol Latih memakai sesi kanji yang ada.
2. /jlpt/:level/kata: segmen per topik, baris kata dengan suara (audioService) dan bintang (jlpt.starred), saringan belum dikuasai, Latih 10 kata.
3. Gerbang gratis sementara lewat fungsi isFree(rute) di src/domain/jlpt.ts (selalu true sampai J13b) supaya J13b cukup mengganti satu tempat.
Tes: perluas tests/e2e/jlpt.spec.ts.
```

**J7 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J7 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 5.2, Gambaran P7.
1. /jlpt/:level/ulangan: antrean SRS yang sama dengan Ulangan kota, disaring ke level aktif dan di bawahnya, batas harian (bawaan 30, diatur di Pengaturan) dengan butir terlemah dulu; kata berbintang lebih sering.
2. Tata bahasa harian: satu kalimat rumpang per kartu, jawaban diketik, bentuk lain yang benar diterima (pakai normalisasi di src/domain), SRS di jlpt.grammar. Sumber kalimat sementara dari contoh pola yang ada di items.json.
3. Logika antrean di src/domain (murni, dengan tes unit kalau sudah ada pola tesnya).
Tes: perluas tests/e2e/jlpt.spec.ts.
```

**J8a (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J8a di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 5.5 dan 8, Gambaran P10 dan P12, maket bagian 3.
1. Pemutar mode exam: timer per bagian (bagian ditutup otomatis saat habis), kisi nomor (terjawab, ditandai, kosong), lompat dan tandai soal, tanpa umpan balik, tanpa kucing, tanpa bunyi benar atau salah. Konfirmasi selesai bagian di dalam halaman.
2. Jenis soal baru: susun kalimat dengan posisi ★ (pilih nomor yang masuk ★) dan cari informasi (gambar atau tabel sederhana dari data konten, bukan gambar raster).
3. Halaman /jlpt/:level/ujian (P10) dengan simulasi contoh dari mini tes. Gerak timer mengikuti aturan 7 dan prefers-reduced-motion.
4. Daftarkan gerak baru yang lebih dari 250 ms (kalau ada) di Keputusan bagian 10.
Tes: buat tests/e2e/jlpt-exam.spec.ts (selesaikan simulasi contoh, tandai dan lompat, waktu habis dengan jam palsu Playwright).
```

**J8b (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J8b di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 5.5 (rapor, kesiapan), Gambaran bagian 7 (kesiapan, skor), maket P4 dan P13.
1. src/domain/jlptReadiness.ts (murni): kesiapan per bagian dan total sesuai Gambaran bagian 7; skor perkiraan dari persen benar ke skala level (dari content/jlpt/exam-info.json).
2. Rapor /jlpt/:level/ujian/rapor/:id: skor per bagian dengan garis batas, lewat atau belum dengan teks dan ikon, soal salah dengan pembahasan, butir salah masuk Ulangan. Label "skor perkiraan" wajib.
3. Kartu kesiapan di beranda portal, DesktopRail, dan kartu portal di Lainnya.
Tes: perluas tests/e2e/jlpt-exam.spec.ts.
```

**J9 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J9 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 8 dan 9, Gambaran bagian 4 dan keputusan D8.
1. Pastikan lisensi sumber daftar level (usulan D8: daftar JLPT Jonathan Waller, JMdict dan KANJIDIC). Kalau lisensi tidak jelas atau unduhan tidak bisa dari jaringan sesi, berhenti dan laporkan. Catat sumber dan lisensi di tools/content-generator/jlpt/SUMBER.md dan siapkan teks untuk halaman Sumber.
2. Susun daftar N5 (kata, kanji, pola) di tools/content-generator/jlpt/n5_list.py dengan arti Indonesia dan Inggris yang ditulis sendiri.
3. Petakan ke butir kota: id yang sudah ada dipakai ulang; butir baru diberi id biasa di items.json. Tulis content/jlpt/levels.json lewat build.py.
4. Susun 12 unit topik N5 (Gambaran bagian 4) dengan kata, kanji, dan pola per unit; patuhi Landasan (paling banyak 3 kata baru dan 1 pola baru per sesi).
5. Perluas audit.py: cakupan N5 (berapa butir sudah dari kota per jenis dan per unit). Tempel keluarannya di ringkasan dan perbarui angka "sudah dari kota" di Gambaran bagian 4.
Tes: check:content; tidak perlu e2e.
```

**J10 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J10 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: Gambaran bagian 4 (bentuk soal), skema soal dari J3, daftar dan unit dari J9.
1. Tulis bank soal N5 文字・語彙 (sekitar 140) dan 文法 (sekitar 120) di tools/content-generator/jlpt/n5_moji.py dan n5_bunpou.py, dengan pembahasan id dan en. Semua orisinal, satu jawaban benar, pengecoh masuk akal tapi jelas salah.
2. Tiap soal ditandai unit topik dan butir yang diuji, supaya jawaban salah masuk Ulangan.
3. Perluas check:content: cakupan (setiap butir N5 diuji minimal sekali), pengecoh tidak sama dengan kunci dalam bentuk lain.
4. Siapkan sampel acak 10% untuk peninjau (D9) di docs/jlpt/tinjauan-n5-batch1.md.
Tes: check:content. Kalau satu sesi tidak cukup, selesaikan 文字・語彙 dulu dan laporkan sisanya.
```

**J11 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J11 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Kerjakan V0 dulu kalau cache suara sesi ini kosong.
1. Tulis bacaan N5 (sekitar 60 soal: teks pendek, sedang, cari informasi) dan naskah dengar (sekitar 80 soal: memahami tugas, poin, ungkapan, tanggapan cepat) di tools/content-generator/jlpt/n5_dokkai.py dan n5_choukai.py.
2. Dengar memakai beberapa suara Azure dan jeda gaya ujian; perluas scripts/voice agar mendukung pembicara per baris kalau belum.
3. VOICE_ALLOW_MANY=1 npm run voice; laporkan jumlah klip dan karakter.
4. Kumpulkan semua naskah dengar di docs/jlpt/tinjauan-n5-dengar.md untuk peninjau.
Tes: check:content.
```

**J12 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J12 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT).
1. Rakit tiga simulasi N5 dari bank soal (tanpa soal yang sama antar simulasi, komposisi per bagian mengikuti ujian) di generator jlpt.
2. Jalur Belajar N5 (P4, P5): 12 unit, 4 sesi per unit (kenal, latih, gaya ujian, baca atau dengar), tanda dikuasai dari kota, tes lewati unit.
3. Ganti mini tes dengan versi final dari bank soal (id lama dipertahankan kalau soalnya sama).
Tes: npx playwright test tests/e2e/jlpt.spec.ts tests/e2e/jlpt-exam.spec.ts --trace off.
```

**J13a (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J13a di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 7, Gambaran 6, keputusan D5 dan D6. Pastikan pemilik sudah memilih gateway; kalau belum, berhenti dan tanyakan. Hanya mode sandbox; kunci gateway disimpan sebagai rahasia Supabase oleh pemilik, tidak pernah di repo atau klien.
1. Migrasi tabel entitlements (user_id, product, valid_until, source, transaction_id unik, created_at; RLS baca milik sendiri, tulis hanya service role).
2. Edge Function create-checkout (membuat tagihan gateway untuk pengguna masuk) dan payment-webhook (verifikasi tanda tangan, idempoten per transaction_id, menulis atau memperpanjang entitlements).
3. entitlementService di src/services dengan implementasi lokal (hak akses simulasi, tombol di halaman pengembangan) dan Supabase; hook useEntitlement.
4. Perbarui aturan wajib 1 CLAUDE.md (satu payment gateway diizinkan) dan Keputusan bagian 9.
Tes: tes webhook dengan muatan contoh bertanda tangan sandbox; tests/e2e/cloud.spec.ts. Jangan deploy fungsi ke produksi tanpa izin pemilik.
```

**J13b (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J13b di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT). Acuan: PRD 6 dan 7, Gambaran P14, P15, P16, keputusan D3 dan D7, maket bagian 4.
1. /jlpt/paket (P14), lembar kunci (P15), /jlpt/paket/selesai (P16, termasuk "Menunggu pembayaran" dengan cek ulang). Tamu diminta masuk dulu.
2. Gerbang gratis dan berbayar: ganti isFree di src/domain/jlpt.ts sesuai tabel PRD 6, memakai useEntitlement.
3. Ganti teks "Gratis sepenuhnya, tanpa langganan" di Sambutan dan "Semua materi gratis" di Tentang sesuai D3; perbarui Privasi (data pembayaran) dan tambah halaman Syarat (pengembalian dana sesuai gateway, penafian tidak resmi dan tidak menjamin lulus).
4. Teks id dan en.
Tes: buat tests/e2e/jlpt-paywall.spec.ts (gratis terkunci, hak akses simulasi membuka semua); jalankan juga jlpt.spec.ts.
```

**J14 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah J14 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Portal JLPT).
1. Jalankan npm run test:e2e penuh dan perbaiki kegagalan yang disebabkan portal.
2. Uji pembayaran sandbox ujung ke ujung bersama pemilik (pemilik membayar di sandbox, kamu memeriksa entitlements).
3. Perbarui docs/Keputusan_atum.md (bagian baru Portal JLPT), CLAUDE.md (struktur folder dan perintah), halaman Tentang (isi versi), dan catatan rilis.
4. Terbitkan ulang artifact pratinjau. Migrasi produksi, rahasia gateway mode produksi, dan deploy hanya setelah pemilik menyetujui di chat.
```

## Restrukturisasi kurikulum (usulan 14 November 2026)

Acuan tertinggi: **`docs/Pedoman_Kurikulum_atum.md`** (aturan G1 sampai G23 berbasis riset; daftar periksa unit di bagian 11). Rancangan lengkap: **`docs/Restrukturisasi_Kurikulum_atum.md`** (sudah disesuaikan dengan Pedoman di bagian 2.0) (audit bagian 1, struktur baru bagian 2, dampak dan migrasi bagian 3, keputusan pemilik bagian 4). Prinsipnya di `docs/Landasan_Kurikulum_atum.md` bagian 11 (P9 sampai P12), masih berstatus usulan. Ringkasan untuk pemilik: https://claude.ai/artifact/Ac8EVYFx2k76zHmnmYgavN

**Status (15 November 2026): R0, R1, H1, dan R2 selesai. Pekerjaan dihentikan sementara atas permintaan pemilik setelah R2; langkah berikutnya (R3 dan seterusnya) menunggu arahan.**

**Semua langkah menunggu R0.** Cakupan yang direkomendasikan: Fukuoka dirombak penuh, kota lain bertahap (pilihan B). Kalau pemilik memilih A (hanya Fukuoka), lewati R7 dan R8; kalau memilih 8 unit (keputusan 2), R2 tetap jalan dengan 8 unit x 4 paw dan id `f-u1` sampai `f-u8`.

| Langkah | Model | Ukuran | Isi | Berkas utama | Cara memeriksa | Butuh dulu |
| --- | --- | --- | --- | --- | --- | --- |
| R0 | (pemilik) | | Menyetujui Pedoman (termasuk bagian 13 sampai 16) dan Restrukturisasi bagian 4 (keputusan 1 sampai 11). **Selesai 14 November 2026** | | | |
| R1 | Sonnet | sedang | Pemeriksa Pedoman: anti-rancu (G20), batas pengulangan (G16), proporsi jenis soal (G19), soal bukti per paw (G4), `explanation` soal bentuk (G21); penolakan untuk spesifikasi bertanda `strict`, peringatan untuk kota lama; laporan per kota | `core.py`, `scripts/check-content.mjs`, `tools/content-generator/audit.py` | diff `content/` kosong; `audit.py` mencetak angka yang sama dengan Restrukturisasi bagian 1 | R0. **Selesai 15 November 2026** (`pedoman.py`) |
| R2 | **Opus** | besar | Spesifikasi Fukuoka baru 16 unit, 8 tahap, paw 2 sesi (unit katakana dibubarkan jadi Di konbini dan Di toko); huruf dilepas dari pemilihan kata; `alt_jp`, `context`; ulangan unit kumulatif; can-do kota baru | `kota1/g1.py` sampai `g8.py`, `core.py`, `build.py`, `content/` | `strict` lolos tanpa peringatan; `check:content` lolos; tabel isi per paw sama dengan Restrukturisasi 2.5 | R1. **Selesai 15 November 2026** (isi di `docs/Kurikulum_Kota1_atum.md`) |
| R3 | **Opus** | sedang | Naskah obrolan kucing (8), cerita bergambar (8), papan kota, dan surat yang terikat ke tahap Fukuoka | `kota1/chats1.py`, `stories1.py`, `mnn1/signs.py`, `tegami/naskah.py` | `tegami/check_cerita.py` dan `check_naskah.py` 0 masalah | R2 |
| R4 | Sonnet | sedang | Migrasi versi 10 (`remapFukuoka`), tabel butir per unit, tes penempatan, `FIRST_UNIT`, tahap 30 sampai 33 dengan ujian dan lencana, demo preset | `progressModel.ts`, `store.ts`, `sync.ts`, `city.ts`, `src/demo/presets.ts`, `content/migrations/` | tes unit migrasi; `tests/e2e/flows.spec.ts`, `placement*.spec.ts`, `cloud.spec.ts` | R2 |
| R5 | Sonnet | kecil | Peta: label topik paw aktif, can-do unit, daftar can-do di lembar unit; baris `context` di pemutar; L06 menerima `alt_jp` | `PawMap.tsx`, `LessonPopover.tsx`, `UnitSheet.tsx`, komponen soal, `id.ts`, `en.ts` | `tests/e2e/screens.spec.ts` (ukuran tanpa gulir) dan tangkapan layar 360 x 640 | R2 (boleh bersamaan dengan R3), dan sesi tampilan bacaan selesai |
| R6 | Sonnet | kecil | Penyusun sesi: sisipan 3 kata jatuh tempo saja (tanpa kata level 4 ke atas), saran tab Ulangan saat akurasi rendah, batas 4 soal per kata (6 pola baru) dan 2 per kalimat di `sessionVariety` dan `diversifyLesson` | `sessionMix.ts`, `sessionVariety.ts`, ringkasan sesi | tes unit domain; `tests/e2e/flows.spec.ts` | R4 |
| R7 | Sonnet | sedang | Hiroshima: judul paw jadi can-do, paw latihan ulang dipangkas atau diberi situasi baru, lolos `strict`; Unit 3 tidak mengulang angka dan これ dari Fukuoka | `mnn1/t*.py` | `audit.py` per kota; `check:content` | R1, R2 |
| R8 | Sonnet | sedang | Okayama dan Kobe, sama dengan R7 | `kota2/k*.py`, `kota4/b*.py` | sama | R1 |
| R9 | Sonnet | kecil | Suara, e2e penuh, dokumen, artifact | `src/assets/voice`, `docs/`, `CLAUDE.md` | `npm run test:e2e`; artifact pratinjau diterbitkan ulang | R3 sampai R6 (R7 dan R8 kalau sudah) |
| R10 | Sonnet | kecil | Kemajuan bermakna (Pedoman G22): can-do tercapai, kata diingat setelah 7 hari, cek diri can-do | `src/domain/`, Profil, `UnitSheet.tsx`, `id.ts`, `en.ts` | tes unit domain; `tests/e2e/screens.spec.ts` | R5, keputusan pemilik no. 10 |

Urutan: R1, R2, lalu R3 dan R5 bersamaan, R4, R6, R9, R10. R7 dan R8 boleh jalan di sesi lain setelah R1 (R7 juga setelah R2). **Suara:** Fukuoka baru sekitar 900 sampai 1.100 klip, jadi R9 menjalankan `VOICE_ALLOW_MANY=1 npm run voice` setelah V0; R7 dan R8 merekam sendiri kalimat yang berubah.

### Prompt Restrukturisasi kurikulum

**R1 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R1 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Restrukturisasi kurikulum). Acuannya docs/Pedoman_Kurikulum_atum.md (G4, G16, G19, G20, G21; kalau berbeda dari dokumen lain, Pedoman yang berlaku), rancangannya docs/Restrukturisasi_Kurikulum_atum.md bagian 2.0, 2.3, dan 2.4.
1. Di tools/content-generator/core.py tambahkan pemeriksaan G20 (kata tunjuk setia, tingkat sopan setia untuk ありがとう/ありがとうございます dan sejenisnya, prompt satu frasa benda untuk 〜です, pengecoh yang hanya beda です/はい、/tanda baca/urutan, satu teks Indonesia satu kalimat Jepang per kota, pengecoh arti yang juga benar, pengecoh yang belum dikenal pengguna) dan G16 (paling banyak 4 soal per kata dan pola lama per sesi; pola baru di sesi perkenalannya paling banyak 6 dengan minimal 4 kalimat berbeda; kalimat sama paling banyak 2 kali per sesi, minimal 3 soal di antaranya, dan 4 kali per unit; soal huruf paling banyak 3 per sesi; sesi kedua paw minimal 50% kalimat baru; tidak ada sesi tanpa butir baru di paw 1 sampai 3). Tambahkan juga G19 (proporsi pengenalan, pemahaman, produksi, dan tugas per sesi sesuai tabel Pedoman; L06 paling banyak 3 per sesi dan bukan soal pertama pola baru; L05 paling banyak 1), G4 (minimal 2 soal situasi atau balasan di sesi terakhir tiap paw), dan G21 (soal partikel, ubah bentuk, sopan/santai, dan kata tunjuk wajib punya explanation). Golongan tiap jenis soal ada di tabel G18. Pemeriksaan menolak build hanya untuk kota yang dipanggil dengan city(..., strict=True); kota lain mendapat peringatan yang dikumpulkan dan dicetak ringkas di akhir build.
2. Tambahkan parameter S(..., alt_jp=[...], context=('id','en')) dan topic_itu=True (untuk "itu" penanda topik). Belum dipakai spesifikasi mana pun; keluaran JSON-nya alternatives_jp dan context hanya ditulis kalau diisi.
3. scripts/check-content.mjs: peringatan (bukan galat) untuk aturan kata tunjuk, prompt satu frasa, dan satu teks satu kalimat.
4. audit.py: tambahkan ringkasan per kota (butir paling sering per sesi, sesi dengan butir 6 kali atau lebih, kalimat paling sering per unit, sesi tanpa butir baru, proporsi golongan soal per sesi 1 dan 2, paw tanpa soal bukti, jumlah pelanggaran G20). Angkanya harus mendekati tabel di Restrukturisasi bagian 1.3 dan 1.6.
5. python3 tools/content-generator/build.py, npm run format: diff content/ harus kosong. Kalau tidak kosong, berhenti dan laporkan.
Tes: tidak perlu e2e. Di ringkasan, tempel keluaran audit.py bagian baru.
```

**R2 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R2 di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: docs/Pedoman_Kurikulum_atum.md (seluruhnya; setiap unit harus lolos daftar periksa bagian 11). Rancangan: docs/Restrukturisasi_Kurikulum_atum.md bagian 2 (terutama 2.0, 2.5, dan 2.6) dan keputusan pemilik di bagian 4. Sesi lain mungkin sedang mengubah src/; jangan sentuh src/ di langkah ini.
1. Tulis spesifikasi Fukuoka baru di tools/content-generator/kota1/g1.py sampai g8.py (satu berkas per tahap, 2 unit per tahap), id unit f-u1 sampai f-u16, pelajaran 4 paw per unit, paw Fukuoka 2 sesi (kecuali keputusan pemilik no. 3 berkata lain), city('fukuoka', ..., strict=True). Judul paw adalah can-do berbentuk kata kerja dari tabel 2.5 (Unit 11 sampai 14 versi baru: Tempat di kota, Di mana?, Di konbini, Di toko; tidak ada unit katakana). Tulis ulang canDo kota Fukuoka sesuai tabel Pedoman G1. Tahap memakai id 1, 18, 17, 19 untuk Hari Pertama, Kenalan, Angka dan Belanja, Di Kota, dan 30 sampai 33 untuk tahap baru, dengan ujian dan lencana (nama lencana baru ditulis sendiri, Indonesia dan Inggris).
2. Pakai ulang semua id butir Fukuoka lama (vocab:*, pattern:*). Pindahkan vocab:mouichido, vocab:yukkuri, vocab:chigaimasu, vocab:sukoshi, vocab:densha, vocab:raamen ke Fukuoka dengan id yang sama dan cabut intro-nya di kota asal (mnn1/, kota2/, kota4/), diganti word() seperti kata lama lain. Butir baru (kaishain, wakarimasen sebagai ungkapan, ane/ani bila dipakai, dll.) mendapat id baru yang belum pernah ada di content/items.json.
3. Lepaskan huruf dari pemilihan kata: di core.py, kota beginner boleh menampilkan ungkapan yang hurufnya belum dikenalkan (romaji dan suara tetap), teach_letters tetap paling banyak 4 huruf baru per sesi dari kata paw itu dan paling banyak 3 soal huruf, check_letters hanya memeriksa soal baca huruf. Pastikan semua kana tetap tamat di Fukuoka (LETTER_UNITS dan LETTER_QUEUE disesuaikan).
4. Warmup: kata baru 2 soal kata (kenalkan lalu dengar atau arti), pasangkan hanya di sesi 2. Isi tiap sesi dengan kalimat situasi yang cukup banyak supaya batas G16 tercapai tanpa mengulang dan proporsi G19 terpenuhi; sesi terakhir tiap paw punya minimal 2 soal bukti (G4); soal bentuk diberi explanation (G21); pakai context dan alt_jp di mana prompt bisa rancu. Ungkapan seperti わかりません diajarkan utuh dengan id ungkapan sendiri (G12). Ulangan unit: minimal 30% soal situasi atau balasan, dan mulai f-u3 memuat 20 sampai 30% soal dari dua unit sebelumnya (G22).
4b. Huruf dan tab Kata (Pedoman G24, G27, G39; butuh H1): paling banyak 4 huruf baru per sesi dari kata paw, pasangan huruf mirip (シ/ツ, ソ/ン, ぬ/め, わ/れ/ね) tidak dikenalkan di sesi yang sama, dan kata benda bergambar Fukuoka lama yang tidak lagi dikenalkan di pelajaran ditulis collect() di unit baru yang topiknya paling dekat, supaya pemeriksa words-baseline lolos (tidak ada kata yang hilang dari tab Kata).
5. Hapus kota1/f1.py sampai f4.py dari build.py setelah g*.py lengkap (berkasnya dihapus, riwayat ada di git). Tulis tabel butir per unit lama (k1-u*) dan baru (f-u*) ke content/migrations/fukuoka-v10.json untuk R4. Naikkan CONTENT_VERSION ke 10.
6. python3 tools/content-generator/build.py, npm run format, npm run check:content. Teks Indonesia baru masuk content/i18n/en.json lewat generator.
7. Tulis docs/Kurikulum_Kota1_atum.md ulang sesuai isi baru (tabel per paw dengan can-do dan soal buktinya), tandai docs/Pemetaan_Kota1_atum.md sebagai digantikan untuk Fukuoka. Tempel keluaran audit.py (G16, G19, G20) untuk Fukuoka di ringkasan.
Jangan merekam suara di langkah ini (R9). Jalankan npm run typecheck dan npm run build; aplikasi boleh belum bisa membuka Fukuoka sampai R4 (catat di ringkasan). Tidak perlu e2e.
```

**R3 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R3 di docs/arsip/Rencana_Eksekusi_atum.md. Fukuoka sekarang 16 unit dalam 8 tahap (docs/Restrukturisasi_Kurikulum_atum.md 2.5, spesifikasi kota1/g1.py sampai g8.py). Acuan isi: docs/Pedoman_Kurikulum_atum.md G5 (obrolan sebagai versi terbuka tugas paw 4) dan G8 (setiap tahap punya teks utuh yang dipahami, hanya butir yang sudah diajarkan).
1. Tulis ulang obrolan kucing Fukuoka (kota1/chats1.py) jadi satu obrolan per tahap (8), mengikuti ritme di docs/Keputusan_atum.md bagian 4, hanya memakai butir yang sudah diajarkan sampai unit pemicunya.
2. Tulis ulang cerita bergambar Fukuoka (kota1/stories1.py) jadi 8 cerita, satu situasi per tahap (salam di penginapan, kenalan, kafe, pasar, barang ketinggalan, menu, tersesat, naik taksi).
3. Papan kota Fukuoka (mnn1/signs.py) dan surat Tegami yang terikat ke tahap Fukuoka (tegami/naskah.py): pindahkan pemicunya ke unit atau tahap baru yang isinya cocok; ubah kalimat hanya kalau memakai butir yang belum diajarkan di pemicu barunya.
4. build.py, npm run format, npm run check:content, python3 tools/content-generator/tegami/check_cerita.py dan check_naskah.py: 0 masalah.
5. Ringkas naskah untuk pemilik di docs/Naskah_Cerita_Fukuoka_atum.md.
Tidak perlu e2e.
```

**R4 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R4 di docs/arsip/Rencana_Eksekusi_atum.md. Rancangan migrasi: docs/Restrukturisasi_Kurikulum_atum.md bagian 3.1.
1. CURRICULUM_VERSION 10 di src/domain/progressModel.ts (sama dengan contentVersion). Tambahkan remapFukuoka di src/services/local/store.ts sesudah splitUnits: (a) pengguna dengan progres di kota sesudah Fukuoka atau lulus tes tiket Fukuoka: semua unit, pelajaran, dan ujian tahap f-u* ditandai selesai; (b) pengguna di tengah Fukuoka: unit f-u* selesai kalau semua butirnya (content/migrations/fukuoka-v10.json) sudah diajarkan di pelajaran k1-u* yang ia selesaikan; (c) SRS, XP, streak, koban, kostum, lencana, surat, riwayat tidak disentuh; (d) kunci k1-u* dibuang setelah dipetakan. Unit hasil pemetaan diberi penanda fromLegacy (kalau keputusan pemilik no. 6 setuju).
2. sync.ts: akun Supabase versi lama dimigrasi saat ditarik lalu dikirim lagi, seperti versi 9. Jangan mengubah skema atau database.
3. FIRST_UNIT di src/domain/city.ts jadi f-u1; perbarui src/demo/presets.ts, tes penempatan (pos per tahap Fukuoka baru, 8 pos), dan teks tahap baru di id.ts dan en.ts bila ada.
4. Tes unit migrasi untuk kasus (a), (b) dengan contoh "tamat Unit 1 sampai 4 lama" (hasil: f-u1, f-u5 sampai f-u8 selesai, lanjut di f-u2), dan pengguna baru.
5. Perbarui docs/Keputusan_atum.md bagian 2 (Ganti kurikulum, versi 10) dan bagian 9 bila menyangkut akun.
Tes: npx playwright test tests/e2e/flows.spec.ts tests/e2e/cloud.spec.ts --trace off, dan berkas tes penempatan.
```

**R5 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R5 di docs/arsip/Rencana_Eksekusi_atum.md. Pastikan dulu sesi tampilan bacaan dan komponen soal sudah digabung ke branch default; kalau belum, berhenti dan laporkan. Rancangan: docs/Restrukturisasi_Kurikulum_atum.md bagian 2.7 dan 3.4, contoh layar di artifact Kurikulum baru atum.
1. Peta (src/screens/home/PawMap.tsx): label topik di samping paw yang sedang aktif ("Paw 2 · Bilang tidak paham"), muat di 360 px tanpa gulir ke samping, token warna dan tipografi saja.
2. Header unit dan UnitSheet: can-do unit, lalu empat judul paw sebagai daftar can-do dengan centang untuk yang selesai. LessonPopover: judul paw sebagai judul, satu baris contoh dari meta pelajaran (generator menulis examples di stages.json; tambahkan di core.py kalau belum ada).
3. Pemutar soal: baris context kecil di atas prompt bila soal punya context; L06 menerima alternatives_jp.
4. Teks baru di src/strings/id.ts dan en.ts, mengikuti gaya CLAUDE.md aturan 3.
Tes: npx playwright test tests/e2e/screens.spec.ts --trace off, plus tangkapan layar peta 360 x 640 terang dan gelap.
```

**R6 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R6 di docs/arsip/Rencana_Eksekusi_atum.md. Rancangan: docs/Restrukturisasi_Kurikulum_atum.md bagian 2.3 (baris sisipan dan batas per butir).
1. src/domain/sessionMix.ts: sisipan kata lama paling banyak 3 dan hanya butir yang jatuh tempo; kalau akurasi sesi terakhir di bawah 70%, jangan menambah soal, tapi ringkasan sesi menyarankan tab Ulangan (teks baru di id.ts dan en.ts).
2. src/domain/sessionVariety.ts dan diversifyLesson: setelah penggantian bentuk dan sisipan, satu kata atau pola lama paling banyak 4 soal per sesi (pola baru 6), satu kalimat paling banyak 2 kali dengan minimal 3 soal di antaranya, dan kata yang sudah level 4 ke atas tidak disisipkan (docs/Pedoman_Kurikulum_atum.md G16, G17); buang sisipan yang melanggar. Penggantian bentuk tidak boleh menggeser proporsi G19 lebih dari satu soal.
3. Perbarui docs/Keputusan_atum.md bagian 1 (Penyusun sesi, Variasi sesi).
Tes: tes unit domain yang ada, lalu npx playwright test tests/e2e/flows.spec.ts --trace off.
```

**R7 dan R8 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R7 (Hiroshima, mnn1/t*.py) atau R8 (Okayama kota2/k*.py lalu Kobe kota4/b*.py) di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: docs/Pedoman_Kurikulum_atum.md (daftar periksa bagian 11, can-do kota G1). Rancangan: docs/Restrukturisasi_Kurikulum_atum.md bagian 1.6 dan 2.0 sampai 2.4.
1. Tulis ulang judul paw jadi can-do berbentuk kata kerja yang menyebut situasinya, bukan polanya (Indonesia dan Inggris). Id pelajaran tidak berubah.
2. Paw yang hanya latihan ulang (jenis campur tanpa butir baru): beri situasi baru dengan kalimat baru dari butir yang sudah dikenal, atau kurangi sesinya kalau keputusan pemilik no. 3 juga berlaku untuk kota ini. Jangan memindahkan butir antarunit.
3. Nyalakan strict=True untuk kota ini dan bereskan semua pelanggaran G16, G19, G20, G4, dan G21 (terjemahan kata tunjuk dan sopan, prompt satu frasa, kalimat yang terlalu sering, proporsi soal, soal bukti per paw, explanation). Tulis ulang canDo kota sesuai tabel Pedoman G1 dan jadikan ulangan unit kumulatif (G22).
4. R7 saja: Hiroshima Unit 3 tidak mengenalkan ulang angka dan これ/それ yang sudah ada di Fukuoka baru.
5. build.py, npm run format, npm run check:content, audit.py (tempel angka sebelum dan sesudah di ringkasan). Teks Jepang yang berubah: VOICE_ALLOW_MANY=1 npm run voice setelah V0.
Tes: npx playwright test tests/e2e/flows.spec.ts --trace off.
```

**R9 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R9 di docs/arsip/Rencana_Eksekusi_atum.md.
1. V0 kalau cache suara kosong, lalu VOICE_ALLOW_MANY=1 npm run voice untuk Fukuoka baru; laporkan jumlah klip dan karakter.
2. npm run test:e2e penuh; perbaiki kegagalan yang disebabkan kurikulum baru (id unit, jumlah sesi, teks).
3. Dokumen: docs/Pedoman_Kurikulum_atum.md dari usulan jadi berlaku, docs/Landasan_Kurikulum_atum.md bagian 11 dari usulan jadi berlaku (sesuaikan bagian 6, 7, 9 no. 2 dengan Pedoman), docs/Keputusan_atum.md bagian 1 dan 2, CLAUDE.md (struktur folder kota1/g*.py dan Pedoman di daftar dokumen acuan), docs/Restrukturisasi_Kurikulum_atum.md status selesai.
4. npm run build:artifact dan terbitkan ulang artifact pratinjau. Deploy hanya setelah pemilik menyetujui di chat.
```

**R10 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah R10 di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: docs/Pedoman_Kurikulum_atum.md G22. Jalankan hanya kalau keputusan pemilik no. 10 di docs/Restrukturisasi_Kurikulum_atum.md bagian 4 disetujui dan R5 sudah digabung.
1. src/domain/: fungsi murni rememberedCount(srs) = butir kata dan pola yang level 4 ke atas (sudah diingat setelah jeda 7 hari), dan canDoReached(course, progress) = daftar judul paw dan goal unit yang sudah selesai. Tes unit untuk keduanya.
2. Profil: kartu "Kata yang kamu ingat setelah seminggu" (angka besar, bukan XP) dan "Sekarang kamu bisa" (3 can-do terakhir). Lembar unit: centang per can-do paw (sudah dari R5) ditambah cek diri opsional "Aku bisa ini" atau "Belum yakin", disimpan di progress.units[id].selfCheck (jsonb, tanpa migrasi skema; tamu lokal saja).
3. Teks di src/strings/id.ts dan en.ts sesuai CLAUDE.md aturan 3. Token desain saja.
4. Perbarui docs/Keputusan_atum.md bagian 6 (Profil).
Tes: tes unit domain, lalu npx playwright test tests/e2e/screens.spec.ts --trace off.
```

## Huruf, kanji, dan Kata (usulan 14 November 2026)

Acuan: **`docs/Pedoman_Kurikulum_atum.md` bagian 13 sampai 16** (G24 sampai G43; keputusan pemilik di 16.3) dan `docs/Restrukturisasi_Kurikulum_atum.md` bagian 3.7. Semua langkah menunggu R0. Ringkasan untuk pemilik: artifact "Pedoman kurikulum atum" https://claude.ai/artifact/WnDD287UTyNf58yce3sFjL

| Langkah | Model | Ukuran | Isi | Berkas utama | Cara memeriksa | Butuh dulu |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | Sonnet | kecil | Generator dan pemeriksa: `collect()` kata koleksi, daftar dasar id tab Kata dan pemeriksa kata hilang, pasangan huruf mirip tidak di sesi yang sama, kanji tanpa kata yang dikenal, `kanji(..., hint=)` | `core.py`, `build.py`, `scripts/check-content.mjs`, `content/migrations/words-baseline.json` | diff `content/` kosong selain daftar dasar; `check:content` lolos | R0; **sebelum R2**. **Selesai 15 November 2026** |
| H2 | Sonnet | kecil | Status lancar huruf (G29) dan kartu saran mematikan romaji sekali per aksara (G30); tampilan romaji tidak diubah (Nyala = setiap huruf, keputusan pemilik) | `src/domain/readingMode.ts`, `kanaSession.ts`, komponen bacaan, `id.ts`, `en.ts` | tes unit domain; `tests/e2e/domain.spec.ts`, `flows.spec.ts`, `screens.spec.ts` | sesi tampilan romaji per huruf selesai |
| H3 | Sonnet | sedang | Tab Huruf: kartu kontras dan petunjuk bentuk kana; kartu kanji mulai dari kata, komponen dan pengait, bacaan sesudah menjawab, frekuensi pemecah seri, menggores kanji opsional (pengaturan bawaan Mati) | `kanaSession.ts`, `kanjiSession.ts`, `src/screens/kana/`, `TraceExercise`, `id.ts`, `en.ts` | tes domain di `tests/e2e/domain.spec.ts`; tab Huruf di `flows.spec.ts` | H4 |
| H4 | **Opus** | sedang | Konten: petunjuk bentuk sekitar 40 kana di pasangan mirip, pengait komponen 253 kanji (Indonesia dan Inggris), kata koleksi kota lain (opsional, paling banyak 4 per unit) | `tools/content-generator/kana_hints.py`, spesifikasi `kanji()` per kota, `content/i18n/en.json` | `check:content` lolos; tabel contoh untuk pemilik | H1 |
| H5 | Sonnet | sedang | Tab Kata: judul topik unit, dengar lalu pilih, soal produktif untuk kata level 2, satu jadwal hafalan per kata (G42), "N kata kamu ingat" | `wordSession.ts`, `srs.ts`, `practice.ts`, `sessionMix.ts`, `src/screens/words/`, `id.ts`, `en.ts` | tes unit domain; `tests/e2e/domain.spec.ts`, `flows.spec.ts` | R4; berbagi `rememberedCount` dengan R10 |

Urutan: H1 sebelum R2, lalu H4, H3; H2 kapan saja setelah sesi romaji per huruf; H5 setelah R4. Tidak ada migrasi skema Supabase.

### Prompt Huruf, kanji, dan Kata

**H1 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah H1 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Huruf, kanji, dan Kata). Acuan: docs/Pedoman_Kurikulum_atum.md G24, G27, G33, G34, G39.
1. core.py: collect('kana', emoji, arti_id, arti_en) mendaftarkan kata koleksi untuk unit yang sedang ditulis: butir vocab biasa (id tetap aturan lama), ikut words unit itu di stages.json lewat unit_meta, tetapi tidak dipakai soal pelajaran dan tidak dihitung "kenalkan dulu". Paling banyak 4 per unit (galat kalau lebih).
2. Tulis content/migrations/words-baseline.json: semua id di words semua unit saat ini. check:content gagal kalau ada id baseline yang tidak ada lagi di words mana pun.
3. Pemeriksa huruf: galat kalau dua huruf dari kelompok yang sama di src/domain/confusable.ts dikenalkan di satu sesi (teach_letters); daftar kelompoknya dibaca dari satu sumber (ekspor ke JSON atau salin dengan tes kesamaan).
4. kanji(..., hint=('id','en')) opsional, ditulis ke items.json sebagai hint; peringatan kalau kanji dikenalkan di unit yang belum punya satu kata pun yang memakainya dan sudah dikenal.
5. build.py, npm run format, npm run check:content: diff content/ kosong selain berkas baseline. Perbarui docs/Keputusan_atum.md bagian 2 (Pemeriksaan konten) dan 3 (Tab Kata).
Tes: tidak perlu e2e.
```

**H2 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah H2 di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: Pedoman G29 dan G30. Mulai hanya kalau tampilan romaji per huruf (Nyala/Mati) sudah tergabung ke branch default; baca dulu kodenya dan Keputusan bagian 1 (Bantuan romaji).
1. Jangan mengubah tampilan romaji: keputusan pemilik, saat Nyala setiap huruf selalu punya romaji, tanpa penyusutan menurut level hafalan. Pastikan saja soal huruf dan tes penempatan tetap tanpa romaji.
2. kanaFluency(srs, stats) di src/domain: lancar = level 4 ke atas dan rata-rata waktu jawab soal baca huruf (L01) di Latihan terakhir di bawah 3 detik. Simpan waktu yang dibutuhkan lewat progressService tanpa mengubah bentuk data kalau bisa; kalau harus berubah, ikuti aturan CURRICULUM_VERSION dan migrasi di CLAUDE.md.
3. Kartu saran sekali per aksara saat semua huruf aksara itu lancar atau ujian gerbang kana lulus: "Kamu sudah lancar baca hiragana. Coba matikan romaji?" dengan tombol Matikan dan Nanti saja; pengguna sendiri yang mematikan; penanda di settings tanpa migrasi. Teks di id.ts dan en.ts (CLAUDE.md aturan 3).
4. Perbarui docs/Keputusan_atum.md bagian 1 (Bantuan romaji) dan 3 (Kana).
Tes: tes domain di tests/e2e/domain.spec.ts; npx playwright test tests/e2e/domain.spec.ts tests/e2e/flows.spec.ts tests/e2e/screens.spec.ts --trace off.
```

**H3 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah H3 di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: Pedoman G26, G27, G31 sampai G38. Butuh H4 (hint kana dan kanji di content/).
1. Kana: sesi sesudah anggota kedua pasangan mirip dikenalkan memuat satu kartu kontras dan dua soal pembeda (pengecoh pasangannya); petunjuk bentuk tampil sebagai baris yang bisa diketuk di kartu huruf baru, tidak dibacakan dan tidak diuji. Yang melewati menulis mendapat satu soal susun huruf atau pembeda.
2. Kanji (src/domain/kanjiSession.ts dan kartu kenalan): kartu dimulai dari kata yang sudah dikenal (bacaan kana lalu bentuk kanjinya), lalu kanji dengan arti, bacaan yang dipakai kata itu, dan hint komponen; bacaan lain kecil. Di Pelajari dan Latihan kanji, kanji tampil tanpa furigana dan bacaan muncul di lembar umpan balik. kanjiOrder memakai frekuensi sebagai pemecah seri (tabel frekuensi di content, dibuat generator; kalau belum ada sumber yang bisa diunduh, pakai urutan sekarang dan catat).
3. Menggores kanji opsional: satu soal L08 dipandu di Pelajari kanji untuk kanji paling banyak 8 goresan, hanya kalau pengaturan "Latihan menulis kanji" Nyala (bawaan Mati), bisa dilewati, tidak dihitung kemajuan.
4. Jangan mengubah furigana di luar sesi kanji: keputusan pemilik, saat Nyala setiap kanji selalu berfurigana (Pedoman G36).
5. Teks id.ts dan en.ts; perbarui docs/Keputusan_atum.md bagian 2 (Kanji) dan 3 (Tab Huruf, Kana, Menulis huruf).
Tes: tes unit domain; npx playwright test tests/e2e/domain.spec.ts tests/e2e/flows.spec.ts --trace off; tangkapan layar kartu kanji 360 x 640.
```

**H4 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah H4 di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: Pedoman G25, G34, G39. Butuh H1.
1. Petunjuk bentuk (Indonesia dan Inggris, paling banyak 8 kata) untuk tiap huruf di kelompok src/domain/confusable.ts, menekankan beda dengan pasangannya ("ツ: dua titik di atas, goresan turun dari atas"). Simpan di tools/content-generator/kana_hints.py, ditulis generator ke content/kana.json.
2. Pengait komponen untuk 253 kanji lewat kanji(..., hint=): satu komponen yang muncul di minimal 3 kanji atum (hitung dengan audit.py), satu kalimat pengait yang jujur tentang bentuknya; kanji tanpa komponen yang berguna cukup gambaran bentuk atau dikosongkan. Jangan mengarang asal-usul huruf.
3. Opsional: kata koleksi Hiroshima, Okayama, dan Kobe (paling banyak 4 per unit, kata benda bergambar sesuai topik unit, frekuensi tinggi).
4. build.py, npm run format, npm run check:content. Tabel 20 contoh (kana dan kanji) di ringkasan untuk pemilik.
Jangan merekam suara (petunjuk tidak dibacakan).
```

**H5 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah H5 di docs/arsip/Rencana_Eksekusi_atum.md. Acuan: Pedoman G40 sampai G43. Butuh R4.
1. Papan tab Kata: judul topik unit (title unit dari stages.json) di atas tiap kelompok; kepala papan "N kata kamu ingat" (level 4 ke atas di srs.words atau srs.items, sekali per id; pakai rememberedCount yang sama dengan R10, buat kalau R10 belum jalan).
2. wordSession.ts: Pelajari kata tidak memilih tiga kata dengan kategori sempit yang sama kalau ada pilihan lain (pakai kategori emoji atau kolom kategori dari generator); tambah soal dengar lalu pilih (tanpa gambar) dan, untuk kata level 2 ke atas di Latihan, soal susun huruf; proporsi mengikuti tabel G41.
3. Satu jadwal (G42): jawaban benar atas kata di pelajaran, Ulangan, atau tab Kata juga dicatat ke jadwal lain kalau jatuh tempo di sana; kata yang sudah benar hari ini tidak diambil jalur lain hari itu (sessionMix, practice, wordSession). Tanpa migrasi skema.
4. Teks id.ts dan en.ts; perbarui docs/Keputusan_atum.md bagian 1 (SRS, Penyusun sesi) dan 3 (Tab Kata, Tab Ulangan).
Tes: tes unit domain; npx playwright test tests/e2e/domain.spec.ts tests/e2e/flows.spec.ts --trace off.
```

## Ekonomi koban (usulan 14 November 2026)

Rancangan: **`docs/Ekonomi_Koban_atum.md`** (sumber dan jumlah koban, batas harian 15, perkiraan hari per tingkat set, bentuk data dan migrasi lemari versi 4). Dasar risetnya `docs/Pedoman_Kurikulum_atum.md` G23. Tidak bergantung pada langkah R; boleh jalan di sesi lain. **Semua langkah menunggu K0.**

| Langkah | Model | Ukuran | Isi | Berkas utama | Cara memeriksa | Butuh dulu |
| --- | --- | --- | --- | --- | --- | --- |
| K0 | (pemilik) | | Menyetujui Ekonomi Koban bagian 6 (K-a sampai K-f) | | | |
| K1 | Sonnet | sedang | Domain dan data: `legacy`, `earned`, `today`, `claims` di lemari, `awardKoban`, `balance` baru, migrasi `CLOSET_VERSION` 4, aturan gabung tamu dan akun | `closet.ts`, `store.ts`, `sync.ts`, tes unit | tes unit domain; saldo sebelum dan sesudah migrasi sama; `tests/e2e/cloud.spec.ts` | K0 |
| K2 | Sonnet | sedang | Pemberian koban di setiap `complete*`, `kobanGained` di hasil, ringkasan, hadiah terbang, baris koban harian di Lemari, pemberitahuan migrasi | `progressService.ts`, `types.ts`, `Summary.tsx`, `LessonRoute.tsx`, `RewardFly.tsx`, `Wardrobe.tsx`, `id.ts`, `en.ts` | tes unit; `tests/e2e/flows.spec.ts` dan berkas tes Lemari | K1 |
| K3 | Sonnet | kecil | Dokumen dan artifact: Keputusan bagian 5, PRD Kostum Set, artifact pratinjau | `docs/`, `CLAUDE.md` bila perlu | `npm run build:artifact` | K2 |

### Prompt Ekonomi koban

**K1 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah K1 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Ekonomi koban). Rancangan: docs/Ekonomi_Koban_atum.md bagian 3 dan 5, dengan keputusan pemilik di bagian 6. Jangan mengubah skema Supabase atau database; kolom closet sudah jsonb.
1. src/domain/closet.ts: tambahkan legacy, earned, today ({ d, n }), dan claims (Record<string, 1>) ke Closet dan normalizeCloset (nilai rusak jadi 0 atau {}). Ganti balance jadi legacy + earned + bonus - spent (tidak pernah negatif); canBuy dan buy memakai balance baru dan tidak lagi butuh stats.xpTotal (sesuaikan pemanggilnya, misalnya useCloset). Hapus kobanFromXp (pemakainya diperbaiki di K2; untuk sementara Summary dan LessonRoute boleh menampilkan 0).
2. Tabel KOBAN (jumlah per sumber persis bagian 3.1 dan 3.2) dan DAILY_CAP = 15. Fungsi murni awardKoban(closet, awards, today) dengan awards berupa { key?: string; amount: number; daily: boolean }[]: lewati award yang key-nya sudah di claims, potong yang daily supaya today.n tidak melewati DAILY_CAP (today dengan tanggal lain dianggap 0), catat key yang diberikan (termasuk yang terpotong jadi 0 karena batas, supaya tidak bisa diklaim lagi besoknya), kembalikan { closet, gained, capped }.
3. CLOSET_VERSION 4. Migrasi di src/services/local/store.ts sesudah migrasi lemari yang ada: legacy = stats.xpTotal, earned = 0, claims berisi kunci untuk semua yang sudah selesai (pelajaran dan sesi selesai, unit lulus, ujian lulus, surat, cerita, obrolan, kana, kota) sesuai bagian 5.2, seen dihapus supaya kartu pemberitahuan tampil sekali. Saldo yang terlihat harus sama persis sebelum dan sesudah migrasi.
4. src/services/supabase/sync.ts: lemari versi lama dimigrasi saat ditarik lalu dikirim lagi (pola yang sama dengan versi 3). Gabung tamu ke akun: legacy, earned, spent, bonus diambil yang terbesar, claims digabung, today dari tanggal paling baru, owned digabung.
5. Tes unit: awardKoban (klaim ganda, batas harian terpotong, ganti hari, pencapaian tanpa batas), migrasi (saldo sama, pengguna baru legacy 0), normalizeCloset data rusak, gabung.
Tes: tes unit domain yang ada, lalu npx playwright test tests/e2e/cloud.spec.ts --trace off.
```

**K2 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah K2 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Ekonomi koban). Rancangan: docs/Ekonomi_Koban_atum.md bagian 3 dan 5.3. K1 harus sudah digabung.
1. src/services/local/progressService.ts: setiap complete* (pelajaran, ulangan unit, lompat unit, ujian tahap, lompat tahap, latihan Ulangan, sesi huruf dan kanji, sesi kata, obrolan, cerita, surat, tes tiket) memanggil awardKoban dengan sumber yang cocok dan kunci klaim sesuai bagian 5.1 (sesi:<lessonId>:<n>, paw:<lessonId>, unit:<id>, tahap:<id>, surat:<id>, cerita:<id>, obrolan:<id>, kana:hira, kana:kata, tiket:<kota>, minggu:<tahun-Wminggu>, ulangan:<tanggal>, target:<tanggal>). Mengulang yang sudah selesai, sesi kata, bonus sempurna, dan kombo memberi 0 koban; XP tidak berubah. Unit dan tahap yang ditandai selesai lewat tes penempatan atau Lompat tahap tidak memberi koban per unit. Target harian: saat applyGoalMet pertama kali di hari itu, tambahkan target:<tanggal> dan periksa minggu aktif (target tercapai minimal 5 hari di minggu Senin sampai Minggu, zona waktu lokal, dari history). Latihan Ulangan memberi ulangan:<tanggal> kalau minimal 5 butirnya jatuh tempo.
2. Hasil sesi di src/services/types.ts mendapat kobanGained dan kobanCapped. Summary.tsx dan LessonRoute.tsx memakai kobanGained (baris koban tidak tampil kalau 0); kalau kobanCapped, satu kalimat "Koban harian sudah penuh. Besok dapat lagi, ulangan unit dan ujian tetap memberi koban." Layar lulus ulangan unit dan ujian tahap menyebut can-do bersama koban-nya.
3. RewardFly dan ShopButton memakai koban yang benar-benar didapat; titik merah Toko tetap dari balance.
4. Wardrobe.tsx (tab Toko): baris kecil "Hari ini: N dari 15 koban harian", dan kartu pemberitahuan migrasi sekali ("Koban sekarang didapat dari pelajaran baru, ulangan unit, ujian, dan target harian. Saldomu tetap.").
5. Teks di src/strings/id.ts dan en.ts sesuai CLAUDE.md aturan 3. Token desain saja; muat di 360 x 640.
Tes: tes unit progressService untuk tiap sumber (pertama kali, ulang, batas harian), lalu npx playwright test tests/e2e/flows.spec.ts --trace off dan berkas tes Lemari atau Toko.
```

**K3 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/arsip/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah K3 di docs/arsip/Rencana_Eksekusi_atum.md (bagian Ekonomi koban).
1. docs/Keputusan_atum.md bagian 5 (aksesori dan toko): aturan koban baru (sumber, batas harian 15, saldo lama sebagai legacy, CLOSET_VERSION 4). docs/PRD_Kostum_Set_atum.md dan docs/PRD_Kostum_atum.md: tandai "1 XP = 1 koban" sebagai digantikan docs/Ekonomi_Koban_atum.md. docs/Ekonomi_Koban_atum.md status jadi berlaku.
2. Halaman Tentang atau bantuan Toko, kalau ada teks yang menjelaskan koban dari XP, diperbarui di id.ts dan en.ts.
3. npm run build:artifact dan terbitkan ulang artifact pratinjau. Deploy hanya setelah pemilik menyetujui di chat.
```
