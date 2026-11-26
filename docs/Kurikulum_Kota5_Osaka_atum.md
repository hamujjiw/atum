# Kurikulum Kota 5 (Osaka · Menengah) atum

Status: **Blueprint Resmi — Siap Ditinjau Pemilik** (branch `ag/kota5-osaka-blueprint`).  
Keputusan yang memerlukan persetujuan sebelum implementasi generator ditandai **[Pemilik]** (daftar lengkap di Bagian 10). Dokumen ini mengikuti `docs/Pedoman_Kurikulum_atum.md` (G1–G43), `docs/Kerangka_Kurikulum_atum.md` (prinsip satu kota = satu tingkat, bebas kode ujian pada teks tampilan pengguna), serta melanjutkan langsung arsitektur Paw-System dari `docs/Pemetaan_Okayama_N4_atum.md` (`paw-37`–`paw-52`) dan `docs/Pemetaan_Kobe_N4_atum.md` / `docs/Kurikulum_Kota4_atum.md` (`paw-53`–`paw-68`).

---

## Ringkasan Eksekutif

| Dimensi | Nilai Target |
| --- | --- |
| Kota & Tingkat Tampilan Pengguna | **Kota 5 · Osaka (`大阪` · `おおさか`)** — **Menengah** (*Intermediate* / Transisi Menengah) |
| Acuan Internal Dokumen *(tidak tampil di UI)* | Setara awal N3 / CEFR B1 awal–tengah (hanya untuk acuan perancangan internal, sesuai `Kerangka_Kurikulum_atum.md`) |
| Rentang Paw & Tahap | **`paw-69` sampai `paw-84`** (**8 Tahap × 2 Paw = 16 Paw**), menyambung mulus dari `paw-68` Kobe |
| Struktur per Paw | 6 langkah standar (`one`, `two`, `three`, `four`, `palm`, `review`) sesuai `pawkit.py` & `n4/common.py` |
| Pola Tata Bahasa Baru | **48 pola Menengah baru** (tepat **3 pola/Paw**, **0 tumpang tindih** dengan Fukuoka, Hiroshima, Okayama, dan Kobe) |
| Kosakata Kunci Baru | **±240 kata utama baru** (**14–16 kata/Paw**, frekuensi tinggi untuk kerja awal, layanan, kota besar, dan diskusi) |
| Kanji Baru | **96 kanji unik Kota 5** (tepat **6 kanji/Paw**, **0 bentrok** dengan seluruh 292 kanji Kota 1–4; kumulatif **388 kanji unik**), sumber resmi `tools/content-generator/n3/kanji_osaka.py` |
| Identitas Kota Autentik | **Osaka**: Stasiun Umeda & Osaka (梅田・大阪駅), Namba & Dotonbori (難波・道頓堀), Jalur Lingkar Osaka (大阪環状線), Menara Tsutenkaku & Shinsekai (通天閣・新世界), Kastil Osaka (大阪城), jalan pertokoan Tenjinbashisuji (商店街), *takoyaki* (たこ焼き), *okonomiyaki* gaya Osaka, dan sentuhan **Kansai ringan pasif** (bahasa standar tetap utama). |
| Obrolan, Cerita & Surat | 8 Obrolan Kucing (paw ganjil `paw-69`..`paw-83`), 8 Cerita Bergambar (`cerita-o1`..`cerita-o8` di paw genap `paw-70`..`paw-84`), 8 Surat Tegami (`surat-os1`..`surat-os8` — lihat catatan penamaan ID Bagian 2 & 10) |
| Tiket & Ujian Penutup | Tes Tiket masuk **Kobe → Osaka (`tiket-osaka`)**, 8 Ujian Tahap, dan **Ujian Penutup Kota 5 Osaka (`ujian-osaka`, 24 soal tanpa bantuan, lulus ≥85%)** |

---

## 1. Posisi Osaka di Tangga Kurikulum

| Kota | Id | Nama Tingkat (Tampil ke Pengguna) | Acuan Internal *(tidak di UI)* | Rentang Paw | Kanji Baru (Kumulatif) |
| --- | --- | --- | --- | --- | --- |
| 1 · Fukuoka (`福岡`) | `fukuoka` | Mulai dari nol | Pra-A1 – A1 awal | `paw-01`–`paw-18` | 0 *(kana penuh)* |
| 2 · Hiroshima (`広島`) | `hiroshima` | Dasar | A1 penuh (N5 tuntas) | `paw-19`–`paw-36` | 100 (100) |
| 3 · Okayama (`岡山`) | `okayama` | Dasar lanjut | A2 (N4 bagian 1) | `paw-37`–`paw-52` | 96 (196) |
| 4 · Kobe (`神戸`) | `kobe` | Menengah awal | A2+ – B1 awal (N4 tuntas) | `paw-53`–`paw-68` | 96 (292) |
| **5 · Osaka (`大阪`)** | **`osaka`** | **Menengah** | **B1 (N3 awal–tengah)** | **`paw-69`–`paw-84`** | **96 (388)** |
| 6–9 *(rencana)* | `kyoto`, `nagoya`, `yokohama`, `tokyo` | Menengah lanjut – Mahir | B1+ – B2 | `paw-85` ke atas | ±260 lagi (±650) |

> **Aturan Label Pengguna (Wajib):** Teks yang tampil di aplikasi (kartu kota, judul Paw, deskripsi tahap, arti kanji, contoh kata, umpan balik, dan lencana) **tidak boleh** memuat kode ujian atau standar (`JLPT`, `N5`, `N4`, `N3`, `CEFR`). Gunakan sebutan alami seperti **"Kota 5 · Osaka · Menengah"** atau **"Transisi Menengah"**.

**Teks Kartu Kota (usulan untuk `cities` di `stages.json`):**
- Nama kota: **Osaka** (`大阪` · `おおさか`)
- Nama tingkat: **Menengah**
- Ringkasan: *"Menengah: mulai bekerja, melayani pelanggan, rapat ringan, naik kereta kota besar, dan menikmati hidup ramai di Osaka."*
- *English summary:* *"Intermediate: starting work, customer service, light office talks, big-city commuting, and lively daily life in Osaka."*

**Can-do Kota 5 · Osaka (G1, G2 — *Backward Design*):**

| No | Bahasa Indonesia | English | Cakupan Tahap |
| --- | --- | --- | --- |
| **OS1** | Mengikuti wawancara kerja awal, memperkenalkan tugas di kantor, dan menyampaikan syarat atau tahapan persiapan kerja | Handle first job interviews, introduce workplace roles, and state conditions or preparation steps | Tahap 1 (`paw-69`–`paw-70`) |
| **OS2** | Melayani pelanggan di toko, menjelaskan harga, stok, dan sasaran produk, serta mengonfirmasi pesanan secara sopan | Serve shop customers, explain prices, target products, and confirm orders politely | Tahap 2 (`paw-71`–`paw-72`) |
| **OS3** | Mengikuti rapat ringan, merangkum bahan presentasi, serta mengirim berkas dan pengajuan dengan sopan | Join light office meetings, summarize presentation handouts, and submit paperwork politely | Tahap 3 (`paw-73`–`paw-74`) |
| **OS4** | Menavigasi jaringan kereta kota besar (Umeda–Namba–Jalur Lingkar), menjelaskan kepadatan, dan menanggapi perubahan jadwal | Navigate big-city transit (Umeda–Namba–Loop Line), describe crowds, and respond to schedule shifts | Tahap 4 (`paw-75`–`paw-76`) |
| **OS5** | Menikmati budaya kuliner dan jalan pertokoan Osaka, menangkap nuansa obrolan ramai (termasuk ungkapan Kansai ringan secara pasif) | Enjoy Osaka food culture and shopping streets, and follow lively talk (including light passive Kansai expressions) | Tahap 5 (`paw-77`–`paw-78`) |
| **OS6** | Berdiskusi di kantor atau bersama teman, membandingkan pilihan, dan menyampaikan persetujuan maupun sanggahan secara halus | Discuss options at work or with friends, compare choices, and agree or disagree tactfully | Tahap 6 (`paw-79`–`paw-80`) |
| **OS7** | Mengatur ulang tenggat, memperbaiki kesalahan kerja, meminta maaf dengan tepat, dan menutup masalah secara tuntas | Reschedule deadlines, fix work mistakes, apologize appropriately, and bring issues to clean closure | Tahap 7 (`paw-81`–`paw-82`) |
| **OS8** | Menyusun target pengembangan diri, mengungkapkan rasa syukur atas perjalanan di Osaka, serta membaca 388 kanji kumulatif (96 kanji baru Osaka) | Set personal growth goals, express gratitude for your time in Osaka, and read all 388 cumulative kanji (96 new Osaka kanji) | Tahap 8 & Lintas Tahap (`paw-69`–`paw-84`) |

---

## 2. Ukuran, Konvensi ID & Kompatibilitas

Struktur Kota 5 mengikuti ritme 8 Tahap × 2 Paw = **16 Paw** yang sudah terbukti stabil di Kota 3 (Okayama) dan Kota 4 (Kobe). **[Pemilik]** Mohon konfirmasi batas **16 Paw** (`paw-69`..`paw-84`) sebelum generator dibangun (Keputusan 1, Bagian 10).

| Komponen | Konvensi / Usulan | Catatan Teknis |
| --- | --- | --- |
| Id kota | `osaka` | `ROUTE_KANA` di `src/domain/city.ts` sudah memuat `おおさか` tepat setelah `こうべ` |
| Id tahap | `stage 30` sampai `stage 37` | Tampil sebagai Tahap 1 s.d. 8 di Kota 5; warna tahap otomatis lewat `tahapOf(stage)` |
| Id Paw | `paw-69` sampai `paw-84` | Menyambung berurutan dari `paw-68` Kobe (`prev: 'paw-68'` pada `paw-69`) |
| Ujian tahap | `tahap-30-ujian` sampai `tahap-37-ujian` | 1 ujian penutup per tahap (8 ujian tahap) |
| Tes tiket masuk | `tiket-osaka` | `ticketId('osaka')` → `tiket-osaka`; 20 soal dari Kota 4 Kobe (atau `TICKET_PER_STAGE` × tahap Kobe), lulus ≥85% (`TICKET_PASS = 0.85`) |
| Ujian penutup kota | `ujian-osaka` | **24 soal tanpa bantuan**, ambang lulus ≥85% (21/24), menandai tuntasnya Kota 5 Osaka (lihat Bagian 7) |
| Cerita bergambar | `cerita-o1` s.d. `cerita-o8` *(lihat catatan)* | Dipicu di Paw genap (`paw-70`, `72`, `74`, `76`, `78`, `80`, `82`, `84`). **Catatan ID:** jika cerita Okayama memakai `k2-u*`, `cerita-o1`..`o8` aman; namun surat Okayama di `docs/Naskah_Surat_atum.md` sudah memakai `surat-o1`..`o8`! Lihat rekomendasi `surat-os1`..`os8` di Bagian 6 & 10. |
| Surat Tegami | `surat-o1`..`o8` *(permintaan awal)* atau **`surat-os1`..`os8`** *(rekomendasi anti-bentrok)* | `docs/Naskah_Surat_atum.md` sudah menggunakan `surat-o1`..`surat-o8` untuk **Okayama**. Usulan: pakai `surat-os1`..`surat-os8` untuk Osaka agar **0 bentrok ID** dengan Okayama **[Pemilik]**. |
| Lencana kota | `warga-osaka` (Tahap 1), 6 lencana tahap, `tamat-osaka` (Tahap 8) | Daftar lengkap 8 lencana di Bagian 8 |
| Paket generator | `tools/content-generator/n3/` | Katalog kanji awal sudah tersedia di `n3/kanji_osaka.py` + unit test di `tests/test_kanji_osaka.py` |

**Takaran per Paw (selaras Pedoman G7, G10, G15, G16, G31–G38):**
- **Pola tata bahasa baru:** tepat **3 pola/Paw** (1 di `one`, 1 di `two`, 1 di `three` + kontras eksplisit G9).
- **Kosakata kunci baru:** **14–16 kata/Paw** (dikelompokkan 5–6 di `one`, 5–6 di `two`, 3–4 di `three`; maksimal 2 kata baru saat mengenalkan kartu pola).
- **Kanji baru:** tepat **6 kanji/Paw** (3 di `one`, 3 di `two`), selalu lewat **kata pembawa (*carrier*)** yang mematuhi **G33** (seluruh kanji penyusun kata pembawa sudah diajarkan sampai Paw tersebut).
- **Langkah `four`:** praktik situasi autentik Osaka (tugas komunikasi G5 tanpa beban kata baru berlebih).
- **Langkah `palm` & `review`:** tantangan campuran tanpa bantuan + 20–30% ulasan 1–2 Paw sebelumnya + retensi esok hari.

---

## 3. Tangga Tata Bahasa Osaka (48 Pola Baru, 0 Tumpang Tindih)

Seluruh 48 pola Kota 5 Osaka telah diverifikasi terhadap bank pola Kota 1–4 (`paw-01`–`paw-68`, termasuk 48 pola Okayama di `n4/paw37.py`–`paw52.py` dan 48 pola Kobe di `docs/Pemetaan_Kobe_N4_atum.md`). **Tidak ada satu pun pola Kota 1–4 yang diajarkan ulang sebagai pola baru**; pola Kobe seperti `ことにする`, `はずだ`, `わけだ`, `について`, `によると`, `おかげで`, `せいで`, `べきだ`, `させられる`, `かわりに`, `たびに`, `ついでに`, dan `のに` dipakai sebagai pijakan alami untuk naik ke pola Menengah yang lebih kaya nuansa:

1. **Tahap 1 (Kerja Awal & Prasyarat):** sudut pandang (`にとって`), tahapan berurutan (`てからでないと`, `た上で`), ketepatan waktu (`際に`), keterpaksaan sosial/tugas (`わけにはいかない`), dan cakupan (`にかけて`).
2. **Tahap 2 (Toko & Layanan Pelanggan):** sasaran & peruntukan (`に対して`, `向け・向き`), tidak selalu benar (`とは限らない`), melampaui perkiraan (`だけでなく`, `に限らず`), serta nuansa kecenderungan (`がち`).
3. **Tahap 3 (Rapat & Dokumen Kantor):** landasan & fokus (`をもとに`, `を中心に`, `を通じて`), pemenuhan/ketuntasan tindakan (`切る・切れる`, `抜く`), serta penegasan topik/ringkasan (`ということだ`).
4. **Tahap 4 (Kereta & Kota Besar):** tren/perubahan bertahap (`につれて`, `にしたがって`, `一方だ`), kejadian tepat di tengah proses (`最中に`), serta kondisi penuh sesak/tak terhindarkan (`だらけ`, `しかない`).
5. **Tahap 5 (Kuliner & Obrolan Ramai Osaka):** rasa/emosi meluap (`てしょうがない・てたまらない`), titik awal kesadaran (`てはじめて`), tambahan yang melampaui (`ばかりか`), perbandingan mengejutkan (`どころか`), serta penekanan khusus (`こそ`, `さえ`).
6. **Tahap 6 (Diskusi, Perbandingan & Pendapat):** penilaian relatif (`割に`, `にしては`), kontras halus dalam argumen (`ものの`, `にもかかわらず`), alasan tidak otomatis benar (`からといって`), serta sikap menyayangkan atau kontras tajam (`くせに`).
7. **Tahap 7 (Tenggat, Kesalahan & Penyelesaian):** aksi setengah jalan & perbaikan (`かける`, `直す`), keharusan/keterpaksaan moral (`ないわけにはいかない`), tiada jalan lain (`ようがない`), dugaan sangat kuat (`に違いない`), dan kemungkinan/dugaan samar (`せいか`).
8. **Tahap 8 (Target, Perkembangan & Masa Depan):** kemajuan tak terbendung (`ばかりだ`), kecenderungan ringan (`ぎみ`), keyakinan mantap (`に決まっている`), kebenaran umum & nasihat (`ものだ`, `ことはない`), serta mengarah ke tujuan masa depan (`に向けて`).

> **Catatan cek unik:** Semua 48 ID pola dan struktur gramatikal di atas **0 tumpang tindih** dengan 130+ pola Kota 1–4. Pola Kobe yang mirip secara permukaan (misalnya `わけだ` vs `わけにはいかない`, `について` vs `に対して`, `せいで` vs `せいか`, `ほど` vs `割に・にしては`, `のに` vs `ものの・くせに`) akan mendapat **latihan kontras eksplisit G9** di langkah `three`.

---

## 4. Pemetaan Detail 8 Tahap & 16 Paw (`paw-69` s.d. `paw-84`)

### Tahap 1 · Hari Pertama Kerja di Osaka (*First Days at Work*) — `stage 30` · Can-do OS1

#### `paw-69` · Wawancara & Langkah Awal (*Interview & Prerequisites*)
- **Can-do Paw:** Mengikuti wawancara kerja paruh waktu/awal di Osaka, menyampaikan pandangan dari sudut diri, dan menjelaskan syarat yang harus dipenuhi lebih dulu.
- **Situasi Konteks Osaka:** Hari pertama tiba di area **Umeda (梅田)** untuk wawancara kerja awal di kantor kecil dekat Stasiun Osaka; menjelaskan pengalaman dari Kobe dan syarat sebelum mulai masuk kerja.
- **Pola Tata Bahasa (3):**
  1. `ni-totte` — `Nにとって・Nにとっては` (bagi ~ / dari sudut pandang ~)
  2. `te-kara-de-naito` — `Vてからでないと〜ない` (kalau belum ~ dulu, tidak bisa ~)
  3. `ta-ue-de` — `Vた上で / Nの上で` (setelah melakukan ~, barulah ~)
- **Kosakata Kunci Baru (15 kata):** `大阪・おおさか` (Osaka), `職場・しょくば` (tempat kerja), `出勤・しゅっきん` (masuk kerja), `通勤・つうきん` (pergi-pulang kerja), `面接・めんせつ` (wawancara), `試験・しけん` (ujian/tes), `体験・たいけん` (pengalaman langsung), `りれきしょ` (daftar riwayat hidup), `おうぼします` (melamar), `ごうかく` (lulus), `けいけん` (pengalaman), `じょうけん` (syarat/ketentuan), `きゅうりょう` (gaji), `シフト` (jadwal sif), `きんちょう` (gugup/tegang).
- **6 Kanji Baru:** `阪` (大阪・おおさか), `職` (職場・しょくば), `勤` (出勤・しゅっきん), `面` (面接・めんせつ), `接` (面接・めんせつ), `験` (試験・しけん).

#### `paw-70` · Perkenalan Divisi & Tanggung Jawab (*Office Team & Obligations*)
- **Can-do Paw:** Mengenali jabatan dan petugas kantor, menjelaskan prosedur saat kejadian tertentu, serta menyatakan hal yang tidak bisa dilakukan karena tanggung jawab.
- **Situasi Konteks Osaka:** Hari orientasi sebagai anggota baru: diperkenalkan ke kepala divisi (`課長`), petugas jaga (`係員`), aturan lapor dan menghubungi kantor bila berhalangan, serta jam kerja dari pagi hingga sore.
- **Pola Tata Bahasa (3):**
  1. `sai-ni` — `V(kamus/た)際に / Nの際に` (pada saat / ketika — ragam kerja sopan)
  2. `wake-ni-wa-ikanai` — `V(kamus)わけにはいかない` (tidak bisa/tidak mungkin melakukan ~ karena tanggung jawab/situasi)
  3. `ni-kakete` — `N1からN2にかけて` (dari ~ hingga sekitar ~ — rentang waktu/area)
- **Kosakata Kunci Baru (15 kata):** `会社員・かいしゃいん` (karyawan perusahaan), `社員・しゃいん` (pegawai perusahaan), `課長・かちょう` (kepala bagian), `係員・かかりいん` (petugas jaga), `連絡・れんらく` (kontak/menghubungi), `連絡先・れんらくさき` (alamat kontak), `社会・しゃかい` (masyarakat), `関係・かんけい` (hubungan/kaitan), `連休・れんきゅう` (libur berturut-turut), `しんじん` (pegawai baru), `せんぱい` (senior), `ぶしょ` (departemen/bagian), `ちこく` (terlambat masuk), `けっせき` (absen/tidak hadir), `マナー` (tata krama/etika).
- **6 Kanji Baru:** `社` (会社員・かいしゃいん), `員` (会社員・かいしゃいん), `課` (課長・かちょう), `係` (係員・かかりいん), `連` (連絡・れんらく), `絡` (連絡・れんらく).

---

### Tahap 2 · Toko & Layanan Pelanggan (*Shop & Customer Service*) — `stage 31` · Can-do OS2

#### `paw-71` · Kasir, Harga & Produk Pilihan (*Counter, Prices & Target Buyers*)
- **Can-do Paw:** Melayani pembayaran di kasir, menjelaskan potongan harga atau tiket, dan merekomendasikan barang sesuai sasaran pembelinya.
- **Situasi Konteks Osaka:** Membantu menjaga toko oleh-oleh dan gerai tiket dekat **Namba (難波)**: menerima pembayaran tunai atau kartu, menjelaskan harga, kupon makan, serta membedakan produk khusus wisatawan vs cocok untuk keluarga.
- **Pola Tata Bahasa (3):**
  1. `ni-taishite` — `Nに対して・Nに対するN` (terhadap ~ / ditujukan kepada ~; juga kontras)
  2. `muke-muki` — `N向け` (dirancang khusus untuk ~) & `N向き` (cocok untuk ~)
  3. `to-wa-kagiranai` — `(biasa)とは限らない` (belum tentu ~ / tidak selalu ~)
- **Kosakata Kunci Baru (15 kata):** `売る・うる` (menjual), `売り場・うりば` (konter penjualan), `払う・はらう` (membayar), `支払い・しはらい` (pembayaran), `値段・ねだん` (harga), `値引き・ねびき` (potongan harga), `階段・かいだん` (tangga), `乗車券・じょうしゃけん` (tiket naik kereta), `食券・しょっけん` (kupon makan), `現金・げんきん` (uang tunai), `現在・げんざい` (saat ini), `レジ` (mesin kasir), `レシート` (struk belanja), `おつり` (uang kembalian), `セール` (obral/diskon).
- **6 Kanji Baru:** `売` (売る・うる), `払` (払う・はらう), `値` (値段・ねだん), `段` (値段・ねだん), `券` (乗車券・じょうしゃけん), `現` (現金・げんきん).

#### `paw-72` · Pesanan, Konfirmasi & Resepsionis (*Orders, Checks & Reception*)
- **Can-do Paw:** Mengonfirmasi detail pesanan pelanggan, menjelaskan cakupan layanan secara luas, dan mengingatkan hal yang sering terlupa.
- **Situasi Konteks Osaka:** Di meja resepsionis dan loket pesanan toko di **Tenjinbashisuji**: mengecek daftar pesanan, menjelaskan bahwa promo berlaku tidak hanya untuk warga lokal tapi juga wisatawan, serta mengantisipasi salah pesan saat jam sibuk.
- **Pola Tata Bahasa (3):**
  1. `dake-de-naku` — `N/Vだけでなく〜も` (bukan hanya ~, melainkan juga ~)
  2. `ni-kagirazu` — `Nに限らず` (tidak terbatas pada ~, melainkan juga mencakup ~)
  3. `gachi` — `V(pangkal ます)/Nがちだ` (cenderung / sering kali — hal kurang baik/mudah terjadi)
- **Kosakata Kunci Baru (15 kata):** `注文・ちゅうもん` (pesanan/memesan), `注意・ちゅうい` (perhatian/peringatan), `作文・さくぶん` (karangan/tulisan), `確認・かくにん` (konfirmasi/mengecek), `認める・みとめる` (mengakui/menyetujui), `商品・しょうひん` (barang dagangan), `受ける・うける` (menerima/mengikuti), `受付・うけつけ` (meja resepsionis), `ざいこ` (stok barang), `うりきれ` (habis terjual), `とりおき` (titip simpan barang), `キャンセル` (pembatalan), `サービス` (layanan/bonus), `おすすめ` (rekomendasi), `ていねい` (sopan/teliti).
- **6 Kanji Baru:** `注` (注文・ちゅうもん), `文` (注文・ちゅうもん), `確` (確認・かくにん), `認` (確認・かくにん), `商` (商品・しょうひん), `受` (受ける・うける).

---

### Tahap 3 · Rapat Ringan & Berkas Kantor (*Light Meetings & Paperwork*) — `stage 32` · Can-do OS3

#### `paw-73` · Bahan Rapat & Laporan Singkat (*Handouts & Reports*)
- **Can-do Paw:** Menyampaikan laporan singkat berdasarkan data/bahan, menyebut fokus utama diskusi, dan menjelaskan informasi yang diperoleh melalui suatu saluran.
- **Situasi Konteks Osaka:** Rapat pagi mingguan tim di kantor Umeda: menyiapkan bahan presentasi (`資料`), memperkenalkan penanggung jawab proyek (`担当者`), dan menyusun laporan berdasarkan hasil survei pelanggan toko.
- **Pola Tata Bahasa (3):**
  1. `o-moto-ni` — `Nをもとに(して)` (berdasarkan / berlandaskan ~)
  2. `o-chuushin-ni` — `Nを中心に(して)` (berpusat pada / dengan fokus utama ~)
  3. `o-tsuujite` — `Nを通じて` (melalui ~ / sepanjang periode ~)
- **Kosakata Kunci Baru (15 kata):** `会議・かいぎ` (rapat), `会議室・かいぎしつ` (ruang rapat), `発表・はっぴょう` (presentasi/pengumuman), `予定表・よていひょう` (daftar jadwal), `資料・しりょう` (bahan rapat/dokumen), `資格・しかく` (kualifikasi/sertifikat), `担当・たんとう` (penanggung jawab), `担当者・たんとうしゃ` (petugas penanggung jawab), `報告・ほうこく` (laporan/melapor), `広告・こうこく` (iklan), `アンケート` (kuesioner/survei), `グラフ` (grafik), `データ` (data), `まとめます` (merangkum), `きょうゆう` (berbagi informasi).
- **6 Kanji Baru:** `議` (会議・かいぎ), `表` (発表・はっぴょう), `資` (資料・しりょう), `担` (担当・たんとう), `当` (担当・たんとう), `告` (報告・ほうこく).

#### `paw-74` · Dokumen, Pos & Pengajuan (*Documents, Mail & Submissions*)
- **Can-do Paw:** Menyerahkan dan mengirim dokumen resmi, menyatakan apakah suatu tugas dapat diselesaikan tuntas, serta menyimpulkan maksud suatu informasi.
- **Situasi Konteks Osaka:** Menyiapkan berkas (`書類`) dan amplop kantor pos (`郵便局`) untuk dikirim sebelum sore, mencetak lembar proposal, dan mengecek jumlah berkas yang terlalu banyak untuk dibaca habis dalam sekali duduk.
- **Pola Tata Bahasa (3):**
  1. `kiru-kireru` — `V(pangkal ます)切る・切れる・切れない` (melakukan sampai habis tuntas / sanggup atau tidak sanggup menyelesaikan seluruhnya)
  2. `nuku` — `V(pangkal ます)抜く` (bertahan / menyelesaikan sampai titik akhir meski berat)
  3. `to-iu-koto-da` — `(biasa)ということだ` (artinya / berarti ~; juga kabar resmi "dikabarkan bahwa ~")
- **Kosakata Kunci Baru (15 kata):** `書類・しょるい` (dokumen/berkas), `種類・しゅるい` (jenis/macam), `郵便・ゆうびん` (pos/pengiriman surat), `郵便局・ゆうびんきょく` (kantor pos), `提出・ていしゅつ` (penyerahan/mengumpulkan), `提案・ていあん` (usulan/proposal), `件名・けんめい` (subjek pesan), `用件・ようけん` (urusan/keperluan), `数・かず` (jumlah/angka), `数える・かぞえる` (menghitung), `印・しるし` (tanda), `印刷・いんさつ` (mencetak), `ふうとう` (amplop), `きって` (perangko), `はんこ` (stempel nama).
- **6 Kanji Baru:** `類` (書類・しょるい), `郵` (郵便・ゆうびん), `提` (提出・ていしゅつ), `件` (件名・けんめい), `数` (数・かず), `印` (印・しるし).

---

### Tahap 4 · Kereta & Ritme Kota Besar (*Big-City Transit & Rush Hour*) — `stage 33` · Can-do OS4

#### `paw-75` · Jalur Lingkar, Kereta Cepat & Transit (*Loop Line, Rapid Trains & Transfers*)
- **Can-do Paw:** Membaca papan jalur dan stasiun transit di kota besar, serta menjelaskan perubahan yang berlangsung seiring berjalannya waktu atau kondisi lain.
- **Situasi Konteks Osaka:** Berpindah dari **Kereta Bawah Tanah (地下鉄)** ke **Jalur Lingkar Osaka (大阪環状線)** di Stasiun Osaka/Umeda, membedakan kereta cepat (`快速`) dan kereta lokal yang berhenti di tiap stasiun (`停車`), serta merasakan kota makin ramai mendekati pusat.
- **Pola Tata Bahasa (3):**
  1. `ni-tsurete` — `V(kamus)/Nにつれて` (seiring dengan ~, ikut berubah ~)
  2. `ni-shitagatte` — `V(kamus)/Nにしたがって` (mengikuti ~ / sejalan dengan ~)
  3. `ippou-da` — `V(kamus)一方だ` (terus-menerus semakin ~ ke satu arah saja)
- **Kosakata Kunci Baru (15 kata):** `線・せん` (garis/jalur kereta), `環状線・かんじょうせん` (jalur lingkar kereta), `快速・かいそく` (kereta cepat), `快適・かいてき` (nyaman sekali), `速い・はやい` (cepat), `停車・ていしゃ` (berhenti — kereta/bus), `バス停・ばすてい` (halte bus), `乗り換え・のりかえ` (pindah kereta/transit), `交換・こうかん` (tukar-menukar), `地下鉄・ちかてつ` (kereta bawah tanah), `私鉄・してつ` (kereta swasta), `ホーム` (peron kereta), `じこくひょう` (jadwal kereta), `つうか` (melintas tanpa berhenti), `しゅうでん` (kereta terakhir).
- **6 Kanji Baru:** `線` (線・せん), `快` (快速・かいそく), `速` (快速・かいそく), `停` (停車・ていしゃ), `換` (乗り換え・のりかえ), `鉄` (地下鉄・ちかてつ).

#### `paw-76` · Jam Sibuk, Gerbang Tiket & Pilihan Terakhir (*Rush Hour, Ticket Gates & No Choice*)
- **Can-do Paw:** Menceritakan kejadian yang muncul tepat di tengah perjalanan, menggambarkan kondisi penuh/berjubel, dan menyatakan satu-satunya pilihan yang tersisa.
- **Situasi Konteks Osaka:** Jam pulang kerja di **Stasiun Namba & Umeda**: gerbang tiket (`改札口`) dipenuhi orang, kereta penuh sesak (`満員電車`), mesin pengisi kartu antre panjang, dan tidak ada pilihan selain menunggu kereta berikutnya di peron 3 (`3番線`).
- **Pola Tata Bahasa (3):**
  1. `saichuu-ni` — `Vている最中に / Nの最中に` (tepat di tengah-tengah sedang ~, tiba-tiba terjadi gangguan)
  2. `darake` — `Nだらけ` (penuh sesak / dipenuhi / berlumuran ~ — biasanya kesan berantakan/berlebih)
  3. `shika-nai` — `V(kamus)しかない` (tidak ada pilihan lain selain ~)
- **Kosakata Kunci Baru (15 kata):** `混む・こむ` (ramai/padat), `混雑・こんざつ` (kepadatan/kemacetan), `満員・まんいん` (penuh sesak), `満員電車・まんいんでんしゃ` (kereta penuh sesak), `申し込む・もうしこむ` (mendaftar/mengajukan), `込み合う・こみあう` (sangat padat), `改札・かいさつ` (gerbang tiket), `改札口・かいさつぐち` (pintu gerbang tiket), `千円札・せんえんさつ` (uang kertas seribu yen), `一番・いちばん` (paling/nomor satu), `番線・ばんせん` (jalur peron nomor), `ラッシュ` (jam sibuk), `チャージ` (isi saldo kartu), `ちえん` (keterlambatan kereta), `うかい` (memutar jalur).
- **6 Kanji Baru:** `混` (混む・こむ), `満` (満員・まんいん), `込` (申し込む・もうしこむ), `改` (改札・かいさつ), `札` (改札・かいさつ), `番` (一番・いちばん).

---

### Tahap 5 · Dapur & Jalan Ramai Osaka (*Osaka Street Food & Lively Streets*) — `stage 34` · Can-do OS5

#### `paw-77` · Kedai Takoyaki & Rasa Tak Tertahankan (*Takoyaki Stall & First Realization*)
- **Can-do Paw:** Mengungkapkan rasa kagum atau keinginan yang tidak tertahankan, menceritakan kesadaran yang baru muncul setelah mencoba langsung, dan menyebut hal yang melebihi perkiraan.
- **Situasi Konteks Osaka:** Akhir pekan bersama Ace dan Mochi jajan **takoyaki (`たこ焼き`)** dan *okonomiyaki* di sekitar **Dotonbori (道頓堀)**: aroma saus dan tepung panggang yang menggugah selera, baru sadar ternyata membalik adonan takoyaki itu susah setelah mencoba sendiri!
- **Pola Tata Bahasa (3):**
  1. `te-shouganai-tamaranai` — `Aくて / Vてしょうがない・たまらない` (sangat ~ sampai tidak tahan)
  2. `te-hajimete` — `Vてはじめて` (baru setelah ~, akhirnya menyadari/mengerti ~)
  3. `bakari-ka` — `N/V(biasa)ばかりか〜も` (jangankan / bukan hanya ~, bahkan ~ juga)
- **Kosakata Kunci Baru (15 kata):** `番号・ばんごう` (nomor), `一号車・いちごうしゃ` (gerbong nomor satu), `焼く・やく` (memanggang), `たこ焼き・たこやき` (takoyaki), `粉・こな` (tepung/bubuk), `小麦粉・こむぎこ` (tepung terigu), `卵・たまご` (telur), `卵焼き・たまごやき` (telur dadar gulung), `油・あぶら` (minyak), `ごま油・ごまあぶら` (minyak wijen), `香り・かおり` (aroma/wangi), `ソース` (saus), `ねぎ` (daun bawang), `あつあつ` (panas mengepul), `やたい` (kedai pinggir jalan).
- **6 Kanji Baru:** `号` (番号・ばんごう), `焼` (焼く・やく), `粉` (粉・こな), `卵` (卵・たまご), `油` (油・あぶら), `香` (香り・かおり).

#### `paw-78` · Jalan Pertokoan, Tawa & Warna Kansai (*Shopping Arcade, Laughter & Light Kansai*)
- **Can-do Paw:** Menyanggah anggapan dengan kontras kuat (*jangankan A, B saja tidak*), menekankan hal inti, dan memahami warna percakapan hangat khas Osaka (Kansai ringan pasif, sementara bahasa standar tetap menjadi jawaban utama).
- **Situasi Konteks Osaka:** Jalan-jalan di **Shinsekai (新世界)** dekat **Menara Tsutenkaku (通天閣)** dan **jalan pertokoan (`商店街`)**: suasana penuh tawa (`笑顔`), porsi besar (`大盛り`), serta mendengar sapaan ramah pemilik kedai (`おおきに`, `ほんまに`, `なんでやねん` — dikenalkan **hanya secara pasif/reseptif** agar pengguna paham saat mendengar di Osaka, tanpa menggeser bahasa Jepang standar).
- **Pola Tata Bahasa (3):**
  1. `dokoro-ka` — `N/V(biasa)どころか` (jangankan ~, malah sebaliknya ~)
  2. `koso` — `Nこそ / 〜からこそ` (justru ~ inilah yang paling ~ / justru karena itulah ~)
  3. `sae` — `Nさえ / 〜さえ〜ば` (bahkan ~ pun / asalkan ~ saja sudah cukup)
- **Kosakata Kunci Baru (15 kata):** `塩・しお` (garam), `塩味・しおあじ` (rasa asin), `笑う・わらう` (tertawa), `笑顔・えがお` (wajah tersenyum), `商店街・しょうてんがい` (jalan pertokoan), `繁華街・はんかがい` (pusat keramaian kota), `生活・せいかつ` (kehidupan sehari-hari), `活気・かっき` (suasana hidup dan ramai), `大盛り・おおもり` (porsi besar), `盛り上がる・もりあがる` (menjadi meriah), `賑やか・にぎやか` (ramai/meriah), `賑わう・にぎわう` (dipadati pengunjung), `じょうだん` (candaan), `ほんま` *(pasif Kansai: sungguh)*, `おおきに` *(pasif Kansai: terima kasih banyak)*.
- **6 Kanji Baru:** `塩` (塩・しお), `笑` (笑う・わらう), `街` (商店街・しょうてんがい), `活` (生活・せいかつ), `盛` (大盛り・おおもり), `賑` (賑やか・にぎやか).

---

### Tahap 6 · Diskusi, Perbandingan & Pendapat (*Discussion, Comparison & Opinions*) — `stage 35` · Can-do OS6

#### `paw-79` · Berdiskusi & Menilai Perbandingan (*Consulting & Relative Judgment*)
- **Can-do Paw:** Mengajak rekan berdiskusi, membandingkan kelebihan dua opsi, serta menilai sesuatu secara relatif dibandingkan standar atau perkiraan umum.
- **Situasi Konteks Osaka:** Berdiskusi dengan senior kantor dan Miko soal rencana acara akhir pekan di **Kastil Osaka (大阪城)** dan membandingkan dua lokasi tempat makan atau apartemen: harganya murah dibanding lokasinya yang strategis, dan cukup luas untuk ukuran kamar dekat pusat kota.
- **Pola Tata Bahasa (3):**
  1. `wari-ni` — `V(biasa)/A/Nの割に` (dibandingkan ~ / untuk ukuran ~, ternyata cukup ~)
  2. `ni-shite-wa` — `N/V(biasa)にしては` (untuk ukuran seseorang/sesuatu seperti ~, di luar dugaan ~)
  3. `mono-no` — `(biasa)ものの` (meskipun memang ~, namun kenyataannya — gaya semi-formal/tulisan ringan)
- **Kosakata Kunci Baru (15 kata):** `相談・そうだん` (konsultasi/berdiskusi), `相手・あいて` (lawan bicara/rekan), `冗談・じょうだん` (candaan/gurauan), `比べる・くらべる` (membandingkan), `比較・ひかく` (perbandingan), `比較的・ひかくてき` (relatif/cukup), `優しい・やさしい` (baik hati/ramah), `優秀・ゆうしゅう` (unggul/cemerlang), `差・さ` (selisih/perbedaan), `時差・じさ` (perbedaan waktu), `りてん` (keunggulan), `けってん` (kekurangan), `バランス` (keseimbangan), `よさん` (anggaran), `きじゅん` (standar/patokan).
- **6 Kanji Baru:** `相` (相談・そうだん), `談` (相談・そうだん), `比` (比べる・くらべる), `較` (比較・ひかく), `優` (優しい・やさしい), `差` (差・さ).

#### `paw-80` · Setuju, Sanggah & Sudut Pandang (*Agreeing, Disagreeing & Nuanced Contrast*)
- **Can-do Paw:** Menyampaikan persetujuan atau penolakan dengan alasan runtut, menjelaskan bahwa satu alasan tidak otomatis membenarkan sesuatu, dan menyampaikan kontras tegas.
- **Situasi Konteks Osaka:** Diskusi tim untuk menentukan jam buka toko saat festival musim gugur: sebagian setuju, sebagian tidak setuju; membahas poin kuat tiap usulan secara sopan, lalu obrolan santai bersama Ace yang sering mengeluh meski sendiri jarang latihan.
- **Pola Tata Bahasa (3):**
  1. `ni-mo-kakawarazu` — `N/V(biasa)にもかかわらず` (meskipun / terlepas dari kenyataan ~, tetap saja ~)
  2. `kara-to-itte` — `(biasa)からといって〜ない` (hanya karena ~, bukan berarti ~)
  3. `kuseni` — `V(biasa)/Nのくせに` (padahal ~ — nuansa menyindir/mengkritik teman dekat; kontras dengan `のに` & `ものの`)
- **Kosakata Kunci Baru (15 kata):** `賛成・さんせい` (setuju), `成功・せいこう` (keberhasilan/sukses), `反対・はんたい` (tidak setuju/berlawanan), `反応・はんのう` (reaksi/tanggapan), `対応・たいおう` (penanganan/respons), `意見・いけん` (pendapat), `意味・いみ` (arti/makna), `点・てん` (poin/nilai), `良い点・よいてん` (kelebihan/poin bagus), `りゆう` (alasan), `ぎろん` (diskusi/perdebatan), `なっとく` (yakin/bisa menerima), `はんだん` (keputusan/penilaian), `たいせつ` (penting/berharga), `たしかに` (memang benar).
- **6 Kanji Baru:** `賛` (賛成・さんせい), `成` (賛成・さんせい), `反` (反対・はんたい), `対` (反対・はんたい), `意` (意見・いけん), `点` (点・てん).

---

### Tahap 7 · Tenggat, Perbaikan & Solusi (*Deadlines, Fixes & Resolution*) — `stage 36` · Can-do OS7

#### `paw-81` · Tenggat, Perpanjangan & Revisi (*Deadlines, Extensions & Revisions*)
- **Can-do Paw:** Menjelaskan pekerjaan yang masih setengah jalan, meminta izin memperbaiki atau menulis ulang dokumen, serta menyatakan hal yang wajib dilakukan demi menepati janji.
- **Situasi Konteks Osaka:** Menjelang batas waktu (`期限`) pengiriman laporan bulanan di kantor: berkas yang baru setengah ditulis (`書きかけ`), meminta perpanjangan waktu singkat (`延長`), dan menulis ulang (`書き直す`) bagian yang keliru agar janji dengan klien tetap terjaga.
- **Pola Tata Bahasa (3):**
  1. `kakeru-kake` — `V(pangkal ます)かける・かけのN` (baru mulai / masih setengah jalan / hampir saja ~)
  2. `naosu` — `V(pangkal ます)直す` (melakukan ulang untuk memperbaiki: `書き直す`, `やり直す`, `考え直す`)
  3. `nai-wake-ni-wa-ikanai` — `Vないわけにはいかない` (mau tidak mau harus ~ / tidak bisa tidak ~)
- **Kosakata Kunci Baru (15 kata):** `約束・やくそく` (janji), `予約・よやく` (reservasi/pemesanan), `花束・はなたば` (buket bunga), `期限・きげん` (batas waktu), `定期券・ていきけん` (kartu langganan kereta), `限る・かぎる` (terbatas pada), `延長・えんちょう` (perpanjangan waktu), `延期・えんき` (penundaan jadwal), `直す・なおす` (memperbaiki), `書き直す・かきなおす` (menulis ulang), `しめきりび` (tanggal tenggat), `しゅうせい` (revisi/perbaikan), `ミス` (kesalahan kecil), `じゅんびちゅう` (sedang dipersiapkan), `まにあわせます` (mengupayakan tepat waktu).
- **6 Kanji Baru:** `約` (約束・やくそく), `束` (約束・やくそく), `期` (期限・きげん), `限` (期限・きげん), `延` (延長・えんちょう), `直` (直す・なおす).

#### `paw-82` · Meminta Maaf, Menemukan Akar & Membereskan (*Apologizing, Diagnosing & Resolving*)
- **Can-do Paw:** Meminta maaf dengan sopan atas kekeliruan, menduga penyebab yang samar, menarik kesimpulan pasti atas masalah, dan menjelaskan kondisi ketika suatu cara tidak bisa dilakukan.
- **Situasi Konteks Osaka:** Terjadi kesalahan pengiriman brosur acara di toko; kamu segera meminta maaf (`謝る`), mencari penyebabnya ("mungkin karena kemarin lelah" — `せいか`), memastikan berkasnya pasti tertukar (`に違いない`), lalu membereskan pengembalian dan penyelesaian hingga tuntas (`解決・済む`).
- **Pola Tata Bahasa (3):**
  1. `you-ga-nai` — `V(pangkal ます)ようがない` (tidak ada cara untuk ~ / tidak mungkin di-~)
  2. `ni-chigainai` — `(biasa)に違いない` (pasti ~ / tidak diragukan lagi ~)
  3. `seika` — `(biasa/Nの)せいか` (mungkin karena ~ — dugaan penyebab yang belum pasti; kontras dengan `せいで` Kobe)
- **Kosakata Kunci Baru (15 kata):** `謝る・あやまる` (meminta maaf), `感謝・かんしゃ` (rasa terima kasih), `失礼・しつれい` (permisi/tidak sopan), `失敗・しっぱい` (kegagalan/kesalahan), `解決・かいけつ` (penyelesaian), `理解・りかい` (pemahaman), `戻る・もどる` (kembali), `払い戻し・はらいもどし` (pengembalian uang), `済む・すむ` (selesai/beres), `返済・へんさい` (pelunasan), `困る・こまる` (kesulitan/bingung), `困難・こんなん` (kesulitan berat), `げんいん` (penyebab), `おわび` (permintaan maaf resmi), `あんしん` (lega/tenang).
- **6 Kanji Baru:** `謝` (謝る・あやまる), `失` (失礼・しつれい), `解` (解決・かいけつ), `戻` (戻る・もどる), `済` (済む・すむ), `困` (困る・こまる).

---

### Tahap 8 · Target, Tumbuh & Langkah Berikutnya (*Growth, Gratitude & Next Step*) — `stage 37` · Can-do OS8

#### `paw-83` · Usaha, Target & Kemajuan Nyata (*Effort, Goals & Real Progress*)
- **Can-do Paw:** Membicarakan perkembangan diri dan target kerja, menggambarkan tanda-tanda kelelahan ringan, dan menyampaikan keyakinan mantap terhadap hasil usaha.
- **Situasi Konteks Osaka:** Evaluasi tengah tahun di tempat kerja dan belajar bersama Miko & Mochi di taman sekitar **Kastil Osaka**: merasa kemampuan nyata (`実力`) terus berkembang, agak kurang tidur menjelang target (`目標`), namun yakin usaha sungguh-sungguh pasti membuahkan hasil (`達成`).
- **Pola Tata Bahasa (3):**
  1. `bakari-da` — `V(kamus)ばかりだ` (hanya makin ~ saja — perubahan terus berlanjut; kontras dengan `Vたばかり` Okayama!)
  2. `gimi` — `V(pangkal ます)/Nぎみ` (agak / sedikit terasa ~ — gejala ringan seperti `疲れぎみ`, `遅れぎみ`)
  3. `ni-kimatte-iru` — `(biasa)に決まっている` (sudah pasti ~ / jelas sekali ~ — keyakinan kuat pembicara)
- **Kosakata Kunci Baru (15 kata):** `育てる・そだてる` (membesarkan/melatih), `教育・きょういく` (pendidikan), `努力・どりょく` (usaha keras), `努める・つとめる` (berupaya sungguh-sungguh), `協力・きょうりょく` (kerja sama), `目標・もくひょう` (target/tujuan), `標準語・ひょうじゅんご` (bahasa standar), `達成・たっせい` (pencapaian), `上達・じょうたつ` (kemajuan keterampilan), `実力・じつりょく` (kemampuan nyata), `実は・じつは` (sebenarnya), `せいちょう` (pertumbuhan/perkembangan), `じしん` (percaya diri), `ちょうせん` (tantangan), `つかれぎみ` (agak kelelahan).
- **6 Kanji Baru:** `育` (育てる・そだてる), `努` (努力・どりょく), `力` (努力・どりょく), `標` (目標・もくひょう), `達` (達成・たっせい), `実` (実力・じつりょく).

#### `paw-84` · Terima Kasih, Osaka & Menatap Kyoto (*Gratitude & Looking Ahead*)
- **Can-do Paw:** Menyampaikan nasihat umum atau refleksi kehidupan, menenangkan lawan bicara bahwa sesuatu tidak perlu dikhawatirkan, dan mengungkapkan langkah maju menuju cita-cita berikutnya.
- **Situasi Konteks Osaka:** Sore cerah di dek observasi (`展望台`) memandang kota Osaka bersama Atum, Miko, Ace, dan Mochi: mensyukuri pengalaman kerja pertama, mengenang tawa di Namba dan Umeda, dan bersiap melanjutkan perjalanan ke kota berikutnya di jalur kereta (**Kyoto**).
- **Pola Tata Bahasa (3):**
  1. `mono-da` — `V(kamus/ない)ものだ` (memang begitulah semestinya / nasihat umum / kebenaran hidup)
  2. `koto-wa-nai` — `V(kamus)ことはない` (tidak perlu sampai ~ — menenangkan lawan bicara)
  3. `ni-mukete` — `Nに向けて` (menuju / demi mempersiapkan target ~)
- **Kosakata Kunci Baru (14 kata):** `夢・ゆめ` (mimpi/cita-cita), `夢中・むちゅう` (asyik sekali), `希望・きぼう` (harapan/keinginan), `展望台・てんぼうだい` (dek observasi), `未来・みらい` (masa depan), `未満・みまん` (kurang dari), `進む・すすむ` (maju/melangkah), `進路・しんろ` (arah langkah/jalur karir), `おもいで` (kenangan), `けっしん` (tekad), `しんぱい` (khawatir), `おうえん` (dukungan/semangat), `あたらしいいっぽ` (langkah baru), `またあおう` (sampai bertemu lagi).
- **6 Kanji Baru:** `感` (感謝・かんしゃ), `夢` (夢・ゆめ), `希` (希望・きぼう), `望` (希望・きぼう), `未` (未来・みらい), `進` (進む・すすむ).

---

## 5. Rekapitulasi 96 Kanji Kota 5 Osaka (Sinkron 100% dengan `n3/kanji_osaka.py`)

Tabel di bawah diverifikasi otomatis oleh `tools/content-generator/tests/test_kanji_osaka.py`: **tepat 96 kanji unik**, **6 kanji/Paw**, **0 duplikasi internal**, **0 bentrok** terhadap 100 kanji N5 (`n5/kanji.py`), 96 kanji Okayama (`docs/Pemetaan_Okayama_N4_atum.md`), dan 96 kanji Kobe (`n4/kanji_kobe.py`). Total kumulatif Kota 1–5 = **388 kanji unik**. Seluruh kata pembawa mematuhi **G33**.

| Paw | 6 Kanji Baru Osaka | Kata Pembawa Utama |
| --- | --- | --- |
| `paw-69` | 阪 職 勤 面 接 験 | 大阪, 職場, 出勤, 面接, 面接, 試験 |
| `paw-70` | 社 員 課 係 連 絡 | 会社員, 会社員, 課長, 係員, 連絡, 連絡 |
| `paw-71` | 売 払 値 段 券 現 | 売る, 払う, 値段, 値段, 乗車券, 現金 |
| `paw-72` | 注 文 確 認 商 受 | 注文, 注文, 確認, 確認, 商品, 受ける |
| `paw-73` | 議 表 資 担 当 告 | 会議, 発表, 資料, 担当, 担当, 報告 |
| `paw-74` | 類 郵 提 件 数 印 | 書類, 郵便, 提出, 件名, 数, 印 |
| `paw-75` | 線 快 速 停 換 鉄 | 線, 快速, 快速, 停車, 乗り換え, 地下鉄 |
| `paw-76` | 混 満 込 改 札 番 | 混む, 満員, 申し込む, 改札, 改札, 一番 |
| `paw-77` | 号 焼 粉 卵 油 香 | 番号, 焼く, 粉, 卵, 油, 香り |
| `paw-78` | 塩 笑 街 活 盛 賑 | 塩, 笑う, 商店街, 生活, 大盛り, 賑やか |
| `paw-79` | 相 談 比 較 優 差 | 相談, 相談, 比べる, 比較, 優しい, 差 |
| `paw-80` | 賛 成 反 対 意 点 | 賛成, 賛成, 反対, 反対, 意見, 点 |
| `paw-81` | 約 束 期 限 延 直 | 約束, 約束, 期限, 期限, 延長, 直す |
| `paw-82` | 謝 失 解 戻 済 困 | 謝る, 失礼, 解決, 戻る, 済む, 困る |
| `paw-83` | 育 努 力 標 達 実 | 育てる, 努力, 努力, 目標, 達成, 実力 |
| `paw-84` | 感 夢 希 望 未 進 | 感謝, 夢, 希望, 希望, 未来, 進む |

---

## 6. Rancangan Obrolan, 8 Cerita Osaka & 8 Surat Tegami

Alur naratif Kota 5 melanjutkan langsung perpisahan di Kobe: kucingmu mulai bekerja di kantor kecil/toko di Osaka sambil tetap bertukar kabar dan sesekali dikunjungi Atum, Miko, Ace, dan Mochi.

| Tahap | Paw | Obrolan Kucing (Paw Ganjil) | Cerita Bergambar (Paw Genap) | Surat Tegami (Setelah Ujian Tahap) |
| --- | --- | --- | --- | --- |
| **Tahap 1** | `paw-69` / `paw-70` | `paw-69`: Wawancara pertama di kantor dekat Umeda | `cerita-o1` (`paw-70`): **Hari Pertama di Kantor Osaka** — Atum menelepon memberi semangat sebelum orientasi dengan kepala bagian | `surat-os1` *(Atum)* — *Selamat mulai bekerja di Osaka!* |
| **Tahap 2** | `paw-71` / `paw-72` | `paw-71`: Latihan jaga kasir & melayani pelanggan di Namba | `cerita-o2` (`paw-72`): **Pesanan Ramai di Jalan Pertokoan** — Mochi datang berkunjung tepat saat toko sedang ramai pesanan | `surat-os2` *(Miko)* — *Cerita pelanggan pertama* |
| **Tahap 3** | `paw-73` / `paw-74` | `paw-73`: Menyiapkan bahan rapat pagi bersama rekan kantor | `cerita-o3` (`paw-74`): **Amplop Sebelum Kantor Pos Tutup** — Mengejar jam tutup kantor pos bersama Ace demi mengirim berkas | `surat-os3` *(Ace)* — *Rapat pertamamu sukses!* |
| **Tahap 4** | `paw-75` / `paw-76` | `paw-75`: Bertanya jalur pindah kereta di Stasiun Umeda | `cerita-o4` (`paw-76`): **Jam Sibuk Jalur Lingkar Osaka** — Hampir terpisah dari Miko di gerbang tiket Namba saat jam pulang kerja | `surat-os4` *(Mochi)* — *Peta kereta Osaka yang seru* |
| **Tahap 5** | `paw-77` / `paw-78` | `paw-77`: Jajan takoyaki hangat di dekat Dotonbori | `cerita-o5` (`paw-78`): **Malam Meriah di Shinsekai** — Mencoba memanggang takoyaki bersama Ace & Mochi sambil mendengar candaan ramah pemilik kedai | `surat-os5` *(Atum)* — *Oleh-oleh aroma takoyaki* |
| **Tahap 6** | `paw-79` / `paw-80` | `paw-79`: Membandingkan lokasi acara bersama senior | `cerita-o6` (`paw-80`): **Debat Seru Soal Pesta Musim Gugur** — Miko & Ace beda pendapat soal menu acara, lalu menemukan titik tengah | `surat-os6` *(Miko)* — *Dua pendapat jadi satu ide* |
| **Tahap 7** | `paw-81` / `paw-82` | `paw-81`: Meminta perpanjangan tenggat dan merevisi berkas | `cerita-o7` (`paw-82`): **Salah Kirim Brosur yang Berakhir Lega** — Menangani kesalahan cetak dengan tenang, meminta maaf sopan, dan menyelesaikannya | `surat-os7` *(Ace)* — *Ketenanganmu saat masalah datang* |
| **Tahap 8** | `paw-83` / `paw-84` | `paw-83`: Membahas target tahun depan di Taman Kastil Osaka | `cerita-o8` (`paw-84`): **Senja di Dek Observasi Osaka** — Atum, Miko, Ace, dan Mochi berkumpul merayakan pencapaianmu sebelum melangkah ke Kyoto | `surat-os8` *(Bersama)* — *Bangga padamu, sampai jumpa di Kyoto!* |

> **Catatan keselarasan ID Surat (`surat-o1` vs `surat-os1`) [Pemilik]:** Pada `docs/Naskah_Surat_atum.md`, ID `surat-o1` sampai `surat-o8` sudah dipakai oleh **Okayama**. Jika Osaka memakai ID yang sama akan terjadi tabrakan ID pada generator `letters.py` dan progres pengguna. Blueprint ini merekomendasikan **`surat-os1`..`surat-os8`** (dan **`cerita-os1`..`cerita-os8`** bila ingin seragam dengan surat, atau tetap `cerita-o1`..`o8` karena cerita Okayama memakai `k2-u2`..`k2-u16`).

---

## 7. Tes Tiket Masuk (`tiket-osaka`) & Ujian Penutup (`ujian-osaka`)

### 7.1 Tes Tiket Masuk Kobe → Osaka (`tiket-osaka`)
- **Fungsi:** Mengukur kesiapan pengguna melompat atau berpindah dari Kota 4 Kobe ke Kota 5 Osaka, selaras `ticketId('osaka')` di `src/domain/city.ts`.
- **Format:** **20 soal** tanpa bantuan (tanpa romaji, tanpa petunjuk pola), ambang lulus **85% (17/20)** (`TICKET_PASS = 0.85`). Sumber soal: seluruh 8 tahap Kobe (`paw-53`–`paw-68`), mencakup 292 kanji Kota 1–4.

### 7.2 Ujian Penutup Kota 5 Osaka (`ujian-osaka`)
- **Tema naratif:** *"Satu Hari Penuh sebagai Anggota Tim di Osaka"* (*A Full Day on the Team in Osaka*).
- **Format:** **24 soal tanpa bantuan** (tanpa romaji, tanpa petunjuk pola), minimal 65% soal situasi/balasan kontekstual, ambang lulus **85% (21/24)**.
- **Distribusi Can-do (tepat 3 soal per Can-do `OS1`–`OS8`):**

| Bagian | No. Soal | Situasi Autentik Osaka | Fokus Pola & Kanji | Can-do |
| --- | --- | --- | --- | --- |
| 1. Kantor Pagi | 1–3 | Persiapan sebelum masuk kerja & aturan izin kantor di Umeda | `にとって`, `てからでないと`, `た上で`, `際に`, `わけにはいかない`; 阪・職・勤・社・員・連絡 | OS1 |
| 2. Layanan Toko | 4–6 | Melayani tamu di toko Namba: harga, stok, dan sasaran produk | `に対して`, `向け・向き`, `とは限らない`, `だけでなく`, `に限らず`, `がち`; 売・払・値段・注文・確認 | OS2 |
| 3. Rapat & Berkas | 7–9 | Menyajikan ringkasan rapat & mengirim dokumen via kantor pos | `をもとに`, `を中心に`, `を通じて`, `切る`, `抜く`, `ということだ`; 会議・発表・資料・書類・郵便 | OS3 |
| 4. Transit & Jam Sibuk | 10–12 | Pindah jalur di Jalur Lingkar Osaka saat jam pulang padat | `につれて`, `にしたがって`, `一方だ`, `最中に`, `だらけ`, `しかない`; 線・快速・乗り換え・満員・改札 | OS4 |
| 5. Kuliner & Obrolan | 13–15 | Jajan takoyaki di Dotonbori & memahami candaan ringan Shinsekai | `てしょうがない`, `てはじめて`, `ばかりか`, `どころか`, `こそ`, `さえ`; 焼・粉・香り・商店街・賑 | OS5 |
| 6. Diskusi Tim | 16–18 | Membandingkan proposal & menyanggah pendapat dengan halus | `割に`, `にしては`, `ものの`, `にもかかわらず`, `からといって`, `くせに`; 相談・比較・賛成・反対・意見 | OS6 |
| 7. Tenggat & Solusi | 19–21 | Memperbaiki dokumen keliru, meminta maaf, dan melacak penyebab | `かける`, `直す`, `ないわけにはいかない`, `ようがない`, `に違いない`, `せいか`; 約束・期限・延長・謝・解決 | OS7 |
| 8. Refleksi & Target | 22–24 | Evaluasi kemajuan & menatap perjalanan berikutnya menuju Kyoto | `ばかりだ`, `ぎみ`, `に決まっている`, `ものだ`, `ことはない`, `に向けて`; 努力・目標・達成・感謝・未来・進 | OS8 |

---

## 8. Lencana Kota & Aset Visual / Audio Osaka

### 8.1 Lencana Kota 5 (`BADGE_IDS` usulan)

| Tahap | ID Lencana | Nama Indonesia | English |
| --- | --- | --- | --- |
| Tahap 1 | `warga-osaka` | Langkah Pertama di Osaka | First Step in Osaka |
| Tahap 2 | `kasir-namba` | Ramah di Konter Namba | Friendly Counter at Namba |
| Tahap 3 | `rekan-rapat` | Rekan Rapat Andal | Reliable Meeting Partner |
| Tahap 4 | `penjelajah-lingkar` | Penjelajah Jalur Lingkar | Loop Line Navigator |
| Tahap 5 | `pencinta-takoyaki` | Penggemar Takoyaki | Takoyaki Fan |
| Tahap 6 | `pendengar-bijak` | Pendengar Bijak | Thoughtful Debater |
| Tahap 7 | `penuntas-tugas` | Penuntas Masalah | Calm Problem Solver |
| Tahap 8 | `tamat-osaka` | Lulusan Kota Osaka | Osaka Graduate |

### 8.2 Catatan Aset SVG, Skyline & Suara Osaka
- **Kartu kota:** `src/assets/kota/osaka.svg` (atau raster ringan bila kompleks) — nuansa sore hangat keemasan menuju senja neon lembut: **Kastil Osaka** di sisi kiri, **Menara Tsutenkaku** & kincir kota di tengah, kanal Dotonbori dengan pantulan lampu hangat di sisi kanan.
- **Siluet plang stasiun (`CityBoard.tsx`):** `SKYLINES.osaka` dengan token warna CSS **`--skyline-osaka`** (mengikuti pola `--skyline-fukuoka`, `--skyline-hiroshima`, `--skyline-okayama`, `--skyline-kobe`). Elemen siluet: atap bertingkat Kastil Osaka, menara Tsutenkaku, gedung bertingkat Umeda, dan siluet gerai/lentera *takoyaki*.
- **Ikon & papan kota (`signs.py`):** papan stasiun dan lingkungan autentik Osaka (mengikuti G33 — kanji sudah berkartu atau furigana terukur): `大阪駅`, `大阪環状線`, `改札口`, `快速`, `受付`, `会議室`, `商店街`, `たこ焼き`, `確認`, `提出`.
- **Adegan tiba (`CityArrival`):** `t.cityArrival.facts.osaka` — 3 fakta singkat ramah pembelajar: (1) dijuluki *"Dapur Jepang"* (*Tenka no Daidokoro*) karena budaya kulinernya seperti *takoyaki* dan *okonomiyaki*; (2) pusat perdagangan bersejarah dengan Kastil Osaka dan jalan pertokoan terpanjang di Jepang (Tenjinbashisuji); (3) penduduknya dikenal hangat, gemar bercanda, dan punya logat Kansai yang akrab.
- **Perkiraan suara Azure TTS:** ±2.500–2.800 klip kalimat + kata utama (termasuk versi pelan untuk `audioText` kanji dan kata baru) ditambah ±350 klip obrolan, 8 cerita, dan 8 surat kucing. Seluruh audio kalimat utama memakai **bahasa Jepang standar** (aksen Tokyo standar lewat suara neural Azure); 2–3 kata warna Kansai pasif (`おおきに`, `ほんま`) diberi catatan konteks "ungkapan khas Osaka".

---

## 9. Verifikasi Kepatuhan Pedoman & Audit Awal

- **Kanji (`tools/content-generator/n3/kanji_osaka.py` & `tests/test_kanji_osaka.py`):**
  - 96 kanji unik (`paw-69`..`paw-84`, tepat 6 per Paw).
  - **0 bentrok** dengan 100 kanji N5 (`n5/kanji.py`), **0 bentrok** dengan 96 kanji Okayama, **0 bentrok** dengan 96 kanji Kobe → tepat **388 kanji unik kumulatif**.
  - **100% patuh G33**: seluruh kanji penyusun kata pembawa (`carrier`) sudah diajarkan pada atau sebelum Paw bersangkutan.
  - Setiap kanji memiliki minimal 2 kata contoh autentik berkana murni dengan terjemahan Bahasa Indonesia alami.
  - **0 kemunculan** label terlarang (`JLPT`, `N5`, `N4`, `N3`, `CEFR`) pada field tampilan pengguna.
- **Tata Bahasa:** 48 pola baru (`paw-69`..`paw-84`, tepat 3 per Paw), **0 tumpang tindih** dengan seluruh pola Fukuoka, Hiroshima, Okayama, dan Kobe.
- **Isolasi Branch:** Blueprint dan katalog kanji awal ini tidak mengubah `src/`, `content/`, `public/`, maupun `build.py`, sehingga aman digabungkan kapan saja tanpa konflik dengan integrasi Kota 3 & Kota 4.

---

## 10. Keputusan untuk Ditinjau Pemilik (**[Pemilik]**)

Sebelum penulisan generator `paw-69`..`paw-84` dan produksi aset/suara dimulai, mohon konfirmasi pemilik atas 4 hal berikut:

1. **[Pemilik] Batas ukuran Kota 5 = 16 Paw (8 Tahap, `paw-69`–`paw-84`):** Apakah 8 Tahap × 2 Paw = 16 Paw (96 kanji baru, 48 pola baru) sudah pas menyambung ukuran Okayama dan Kobe, atau ada tahap yang ingin dipecah/digabung?
2. **[Pemilik] Porsi ungkapan Kansai pasif di cerita & obrolan:** Blueprint ini menjaga **bahasa Jepang standar sebagai bahasa utama 100% di soal produksi**, dan hanya menyisipkan 2–4 ungkapan Kansai ringan secara **pasif/reseptif** di Tahap 5 (`paw-78`, obrolan/cerita Shinsekai seperti `おおきに`, `ほんま`) agar pengguna merasakan warna Osaka tanpa bingung saat berbicara baku. Apakah porsi ini disetujui, atau ingin diperkecil (hanya di narasi budaya) / diperluas sedikit?
3. **[Pemilik] Konvensi ID Surat Tegami Osaka (`surat-os1`..`surat-os8` vs `surat-o1`..`surat-o8`):** Karena `docs/Naskah_Surat_atum.md` sudah memakai `surat-o1`..`surat-o8` untuk Okayama, apakah setuju Osaka memakai **`surat-os1`..`surat-os8`** (dan cerita **`cerita-o1`..`cerita-o8`** atau **`cerita-os1`..`cerita-os8`**)?
4. **[Pemilik] Latar obrolan/cerita baru untuk Osaka:** Latar yang sudah ada (`kantor`, `toko`, `stasiun`, `restoran`, `jalan`, `taman`) sudah mencakup sebagian besar skenario. Apakah perlu menambah 1 latar khas Osaka (misalnya `dotonbori` atau `kantor-osaka`) saat fase aset dimulai?
