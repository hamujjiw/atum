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
| `docs/Kurikulum_Kota4_atum.md` | Rancangan Kota 4 Kobe, perluasan tab Kata dan kanji, aset dan suara; langkah B0 sampai B16 di bagian Kobe, Kata, dan Kanji |
| `docs/PRD_Portal_JLPT_atum.md` | Portal JLPT berbayar (N5 sampai N3) di menu Lainnya, fase J0 sampai J25, dikerjakan setelah Kobe |
| `docs/Serah_Terima_Pilot_atum.md` | Peran pilot, cara mengatur sesi, keadaan proyek sekarang |
| `docs/Prompt_Pilot_atum.md` | Prompt pembuka untuk sesi pilot baru |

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

Setiap prompt dimulai dengan pembuka yang sama dengan prompt di `docs/Prompt_Sonnet_atum.md` (paragraf pertama prompt V0: aturan kerja, tes, commit, push ke branch default tanpa force push). Prompt di bawah sudah memuat rujukannya, jadi bisa ditempel apa adanya ke sesi baru.

**B0 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B0 di docs/Rencana_Eksekusi_atum.md (bagian Kobe, Kata, dan Kanji). Rancangannya docs/Kurikulum_Kota4_atum.md bagian 4, 8, 9, dan 11.
1. Buat tools/content-generator/audit.py yang menjalankan spesifikasi (build.run_specs(), tanpa menulis content/) lalu mencetak: kanji di soal yang belum punya kartu kanji (beserta jumlah dan unit pertama), kata yang masih ditulis kana padahal semua kanjinya sudah berkartu (contoh: でんき, てんちょう), jumlah kata tab Kata, kosakata, dan kanji per kota dan per unit. Tambahkan perintahnya ke CLAUDE.md bagian Perintah.
2. Cek frekuensi kosakata Kobe di Kurikulum Kota 4 bagian 4 terhadap daftar frekuensi (BCCWJ NINJAL atau daftar Honda, Landasan P6). Kalau unduhan tidak bisa dari jaringan sesi ini, jangan memaksa: tulis di Kurikulum Kota 4 bagian 4 bahwa cek frekuensi belum dilakukan dan alasannya. Kalau bisa, tandai kata di luar 3.000 teratas dan usulkan penggantinya di dokumen itu (jangan ubah spesifikasi).
3. Kalau keputusan pemilik no. 6 di Kurikulum Kota 4 bagian 11 masih "perbaiki segmentasi": ubah segment() di core.py supaya のに sesudah bentuk biasa dikenali sebagai satu token (sambungan "padahal"), tanpa mengubah の + に yang lain. Bangun ulang konten; diff content/ harus kosong. Kalau tidak kosong, berhenti dan laporkan.
4. Perbarui docs/Keputusan_atum.md bagian 3 (jumlah kata tab Kata sekarang, dari audit.py).
Tes: tidak perlu e2e. Di ringkasan, tempel keluaran audit.py.
```

**B1 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B1 di docs/Rencana_Eksekusi_atum.md: paket kanji di docs/Kurikulum_Kota4_atum.md bagian 9 (Hiroshima 回 度 外 国 億, dan tabel "Paket kanji Okayama"). Kerjakan V0 dulu kalau cache suara sesi ini kosong.
1. Untuk tiap kanji, panggil kanji() di spesifikasi unit tempat kata contohnya pertama dipakai (mnn1/t*.py untuk Hiroshima, kota2/k1.py sampai k8.py untuk Okayama), dan kanji_form() untuk kata kana yang mulai ditulis dengan kanji (termasuk でんき → 電気 dan てんちょう → 店長). Arti Indonesia dan Inggris, on dan kun mengikuti format butir kanji yang ada. Jangan mengubah id butir.
2. python3 tools/content-generator/build.py, npm run format, npm run check:content. Jalankan node scripts/kanji/build-strokes.mjs (NODE_USE_ENV_PROXY=1 kalau perlu) supaya content/strokes-kanji.json memuat semua kanji baru.
3. python3 tools/content-generator/audit.py harus melapor 0 kanji tanpa kartu.
4. Teks Jepang berubah, jadi jalankan VOICE_ALLOW_MANY=1 npm run voice dan laporkan jumlah klip dan karakter.
5. Perbarui Kurikulum Kota 4 bagian 9 (status paket: selesai) dan pindahkan kanji bertanda * di tabel Kobe ke penggantinya.
Tes: npx playwright test tests/e2e/kana.spec.ts --trace off (atau berkas tes tab Huruf yang ada).
```

**B2a dan B2b (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B2a (Okayama Tahap 1 sampai 4, kota2/k1.py sampai k4.py) [ganti dengan B2b: Tahap 5 sampai 8, k5.py sampai k8.py] di docs/Rencana_Eksekusi_atum.md: paket kata Okayama di docs/Kurikulum_Kota4_atum.md bagian 8.
1. Tambahkan dua kata benda bergambar per unit dari tabel itu dengan word(..., emoji=...), dikenalkan di sesi yang kata barunya kurang dari 3, dan dipakai lagi di kalimat pelajaran 3 dan 4 unit itu (aturan pertemuan kata, Landasan bagian 7). Kalimat baru hanya memakai pola unit itu dan kata yang sudah dikenal; terjemahannya mengikuti aturan bahasa di CLAUDE.md. Kalau satu kata tidak bisa dipakai wajar di unitnya, ganti dengan kata bergambar lain yang cocok dan catat di dokumen.
2. build.py, npm run format, check:content (tanpa peringatan pertemuan kata untuk kata baru), kamus content/i18n/en.json ikut terisi.
3. B2b saja: VOICE_ALLOW_MANY=1 npm run voice untuk kalimat B2a dan B2b.
Tes: npx playwright test tests/e2e/words.spec.ts --trace off (atau berkas tes tab Kata yang ada).
```

**B3 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B3 di docs/Rencana_Eksekusi_atum.md: kerangka kota Kobe sesuai docs/Kurikulum_Kota4_atum.md bagian 1, 2, 7, dan 10 (keputusan pemilik di bagian 11).
1. Generator: folder tools/content-generator/kota4/, daftar KOTA4 di build.py yang diimpor sesudah Okayama (kosong dulu atau hanya entri kota), entri kota kobe di cities (神戸, こうべ, nama tingkat, ringkasan, 5 can-do) dengan stages 22 sampai 29. Lihat bagaimana Okayama dibangun bertahap dulu (git log -- tools/content-generator/kota2) dan pakai cara yang sama untuk tahap yang belum ditulis.
2. Aplikasi: CITY_IDS memuat kobe, teks kota di src/strings/id.ts dan en.ts (places, cityArrival.facts.kobe dengan 3 fakta di bagian 10), 8 lencana Kobe di BADGE_IDS dan teksnya. ART.kobe di CityArrival boleh sementara memakai kartu Okayama sampai B15; SKYLINES.kobe boleh belum ada.
3. Kobe tampil di daftar kota terkunci dengan tes tiket (tiket-kobe, 40 soal dari Okayama). Tambahkan Kobe ke preset demo kalau preset lain memuat semua kota.
Tes: berkas e2e yang menguji daftar kota dan tes tiket (cari dengan grep tiket di tests/e2e), dan screens.spec.ts untuk daftar kota.
```

**B4 sampai B11 (Opus, satu tahap per sesi)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B<4+N-1>: spesifikasi Kobe Tahap <N> (stage <21+N>, unit k4-u<2N-1> dan k4-u<2N>) di tools/content-generator/kota4/b<N>.py, sesuai docs/Kurikulum_Kota4_atum.md bagian 3 sampai 5 dan 9, mengikuti docs/Landasan_Kurikulum_atum.md (aturan sesi, pelajaran, unit, pertemuan kata). Contoh gaya dan bentuk: tools/content-generator/kota2/k7.py dan k8.py (baca per bagian, jangan sekaligus).
1. Tulis pola (pattern), kartu penjelasan (kontras dengan pola lama yang mirip, misalnya ことにする lawan つもり, はず lawan でしょう), kosakata dari daftar unit (14 sampai 18 kata baru, ⭐ diberi emoji), kanji unit dengan kanji() dan kanji_form(), kalimat pelajaran 1 sampai 4, dan ungkapan alami di bagian 5. Kalimat harus alami dan hanya memakai kata dan pola yang sudah dikenalkan; terjemahan mengikuti aturan bahasa di CLAUDE.md. Situasi hidup sehari-hari sebagai warga, warna Kobe secukupnya.
2. Papan kota (sign()) yang dipakai tahap ini, kalau ada di bagian 10.
3. Kata atau kanji di dokumen yang ternyata tidak cocok boleh diganti; catat penggantinya di Kurikulum Kota 4 bagian 4 dan 9.
4. build.py, npm run format, check:content. Ringkasan generator untuk dua unit ini harus menunjukkan 14 sampai 18 kata dan sekitar 7 kanji per unit.
5. Tahap <N> tampil di peta Kobe (tahap berikutnya tetap belum tersedia). Kobe Tahap 1 saja: Kobe Unit 1 bisa dimainkan di npm run dev setelah tes tiket atau lewat admin.
Jangan menjalankan npm run voice (dikerjakan B16). Tes: npx playwright test tests/e2e/screens.spec.ts --trace off.
```

**B12a dan B12b (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B12a (Kobe Tahap 1 sampai 4) [atau B12b: Tahap 5 sampai 8] di docs/Rencana_Eksekusi_atum.md. Tulis naskah obrolan unit ganjil (k4-u1, u3, u5, u7) di tools/content-generator/kota4/chats4.py dan cerita unit genap (k4-u2, u4, u6, u8) di tools/content-generator/tegami/cerita_kobe.py, mengikuti ritme di docs/Kurikulum_Kota4_atum.md bagian 6 dan aturan di docs/PRD_Tegami_atum.md 5.3. Contoh bentuk: kota2/chats2.py dan tegami/cerita_okayama.py. Cerita besar Kobe di Kurikulum Kota 4 bagian 4 (kucingmu pindah ke apartemen dekat pelabuhan, tetangga nenek Sato). Kalimat diambil dari pelajaran unit itu atau sebelumnya. Jalankan tegami/check_cerita.py sampai 0 masalah. Belum dipasang ke generator (B14). Tulis ringkasan naskah untuk disetujui pemilik di docs/Naskah_Cerita_Kobe_atum.md, seperti Naskah_Cerita_Okayama_atum.md.
```

**B13 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B13 di docs/Rencana_Eksekusi_atum.md: naskah 8 surat Kobe (surat-k1 sampai surat-k8, setelah ujian stage 22 sampai 29) di tools/content-generator/tegami/naskah.py, dengan pengirim, bentuk, takaran kata, gaya, lembar, soal paham, dan balasan sesuai docs/Kurikulum_Kota4_atum.md bagian 6 dan docs/PRD_Tegami_atum.md bagian 6. Pengirim tinggal di Hiroshima dan Okayama dan bertanya tentang hidupmu di Kobe; surat boleh menyinggung cerita di tahap yang sama. Jalankan tegami/check_naskah.py sampai 0 masalah, lalu tambahkan naskahnya ke docs/Naskah_Surat_atum.md untuk disetujui pemilik. Belum dipasang ke generator (B14).
```

**B14 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B14 di docs/Rencana_Eksekusi_atum.md: pasang naskah Kobe yang sudah disetujui. Obrolan: impor kota4/chats4.py di build.py. Cerita: kota4/stories4.py yang memasang tegami/cerita_kobe.py seperti kota2/stories2.py. Surat: letters.py dan content/letters.json memuat surat-k1 sampai k8, letterSpeaker dan scripts/voice/texts.mjs mengikuti pengirimnya, kertas per pengirim tetap (PRD Tegami 6.6). Perbarui pemeriksaan ritme di scripts/check-content.mjs supaya Kobe ikut aturan PRD Tegami 5.3. build.py, format, check:content. Jangan menjalankan npm run voice. Tes: npx playwright test tests/e2e/letters.spec.ts --trace off dan tes obrolan dan cerita yang ada.
```

**B15 (Opus)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B15 di docs/Rencana_Eksekusi_atum.md: aset Kobe di docs/Kurikulum_Kota4_atum.md bagian 10. (1) Kartu kota Kobe di tools/scene-generator/kartu_kota.py dengan gaya kartu Hiroshima dan Okayama (pelabuhan senja, Port Tower merah, atap layar Museum Maritim, kapal, lampu di lereng Rokko), keluaran src/assets/kota/kobe.svg atau .jpg lewat raster.mjs kalau berat, dipasang di ART.kobe. (2) Siluet plang SKYLINES.kobe di src/screens/home/CityBoard.tsx (kiri Gunung Rokko, tengah Port Tower dan Museum Maritim, kanan rumah Kitano dengan ayam penunjuk angin), token --skyline-kobe di tokens.css termasuk mode gelap, gaya dan opacity sama dengan kota lain. Jangan meniru logo atau gambar resmi. (3) Papan kota Kobe yang belum dibuat B4 sampai B11. Kirim tangkapan layar plang dan kartu kota (terang dan gelap, 375 px dan desktop). Tes: npx playwright test tests/e2e/screens.spec.ts --trace off.
```

**B16 (Sonnet)**

```
Baca CLAUDE.md, lalu paragraf pertama prompt V0 di docs/Prompt_Sonnet_atum.md dan ikuti aturannya untuk sesi ini. Kerjakan langkah B16 di docs/Rencana_Eksekusi_atum.md. Kerjakan V0 dulu kalau cache suara kosong, lalu VOICE_ALLOW_MANY=1 npm run voice dan laporkan jumlah klip dan karakter (perkiraan di Kurikulum Kota 4 bagian 10: sekitar 4.000 klip). Pastikan Kobe terbuka penuh (semua tahap tersedia), jalankan seluruh npm run test:e2e, perbarui docs/Keputusan_atum.md (bagian 2, 3, dan 4: kota Kobe, jumlah kata dan kanji), struktur folder di CLAUDE.md (kota4/, aset Kobe), Roadmap (Kota 4 selesai), dan status di Kurikulum Kota 4. Terbitkan ulang pratinjau (npm run build:artifact) ke artifact yang sama.
```
