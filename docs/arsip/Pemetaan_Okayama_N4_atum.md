> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: Rancangan_N4_48_Paw_atum.md.

# Pemetaan Kurikulum Kota 3: Okayama (N4 · Dasar Lanjut) — Paw 37–52

Dokumen ini adalah **blueprint dan pemetaan kurikulum resmi Kota 3 (Okayama · Dasar Lanjut / JLPT N4 Bagian 1–2, CEFR A2)** dalam arsitektur **Paw-System baru** (`paw-37` s.d. `paw-52`, 8 Tahap × 2 Paw = 16 Paw), menyambung langsung dari akhir **Fukuoka** (`paw-01`–`paw-18`, pra-A1–A1 awal) dan **Hiroshima** (`paw-19`–`paw-36`, A1 penuh / JLPT N5 tuntas).

Status: **Blueprint Siap Eksekusi** (branch `ag/n4-kota3-okayama-blueprint`).  
Acuan utama:
- `docs/Pedoman_Kurikulum_atum.md` (aturan G1–G43)
- `docs/arsip/Kerangka_Kurikulum_atum.md` (prinsip satu kota = satu tingkat, tanpa reset progres)
- `docs/arsip/Restrukturisasi_Kurikulum_atum.md` (ritme 6 langkah Paw, anti-pengulangan bertumpuk)
- `docs/arsip/Pemetaan_Hiroshima_atum.md` (batas akhir N5 & prasyarat masuk Okayama)
- `docs/arsip/Naskah_Cerita_Okayama_atum.md` & `docs/arsip/Naskah_Surat_atum.md` (keselarasan narasi 8 cerita & 8 surat Tegami)
- `tools/content-generator/pawkit.py`, `paw01.py`–`paw18.py`, `n5/kanji.py` (100 kanji N5), dan audit `tools/content-generator/kota2/k1.py`–`k8.py`.

---

## Ringkasan Eksekutif

| Dimensi | Nilai Target |
| --- | --- |
| Kota & Tingkat | **Kota 3 · Okayama (岡山 · おかやま)** — *Dasar Lanjut / Beyond the Basics* (internal: JLPT N4 / CEFR A2) |
| Rentang Paw | **`paw-37` sampai `paw-52`** (16 Paw, 8 Tahap, menyambung mulus dari `paw-36` Hiroshima) |
| Struktur per Paw | 6 langkah (`one`, `two`, `three`, `four`, `palm`, `review`) sesuai `pawkit.py` & `pawMap.ts` |
| Pola Tata Bahasa Baru | **48 pola N4 inti** (3 pola/paw rata-rata, 0 duplikasi pola Fukuoka/Hiroshima) |
| Kosakata Kunci Baru | **±440 kata inti** (±25–30 kata/paw, bebas sisa referensi Hiroshima/Miyajima) |
| Kanji N4 Baru | **96 kanji unik N4** (tepat **6 kanji/paw**, **0 bentrok** dengan 100 kanji N5 di `n5/kanji.py` dan **0 duplikasi** antar-paw) |
| Identitas Kota Autentik | **Okayama**: Stasiun Okayama (岡山駅), Kastel Okayama / Gagak (岡山城), Taman Korakuen (後楽園), Distrik Bikan Kurashiki (倉敷美観地区), buah persik putih (白桃・もも), kue *kibidango* (きびだんご), anggur *muscat* (マスカット), Jembatan Seto Ohashi (瀬戸大橋), Laut Pedalaman Seto & pulau seni Naoshima (直島・瀬戸内海), *ramen* & kafe lokal. |
| Cerita, Obrolan & Surat | 8 Cerita Bergambar (`k2-u2`..`k2-u16` → terpetakan ke paw genap), 16 Obrolan (`chats2.py`), 8 Surat Tegami (`surat-o1`..`surat-o8`) |
| Tes Tiket & Ujian | 8 Ujian Tahap + 1 Tes Tiket **Okayama → Kobe** (20 soal tanpa bantuan, lulus ≥85%) |

---

## 1. Can-do Kota 3: Okayama (G1, G2 — CEFR A2 / JLPT N4)

Dirancang mundur (*backward design*, G2): mulai dari kompetensi komunikatif nyata di Okayama (tanpa menyebut kode level/ujian di UI aplikasi, sesuai prinsip `Kerangka_Kurikulum_atum.md`).

| No | Bahasa Indonesia | English | Cakupan Tahap |
| --- | --- | --- | --- |
| **O1** | Menjelaskan keadaan, alasan, dan kemampuan, serta membuka permintaan secara halus | Explain situations, reasons, and abilities, and lead into polite requests softly | Tahap 1–2 (`paw-37`–`paw-40`) |
| **O2** | Membuat rencana, memberi saran, dan menyatakan syarat serta tujuan usaha | Make plans, give advice, and express conditions and goals | Tahap 3–4 (`paw-41`–`paw-44`) |
| **O3** | Menyampaikan kesan visual, dugaan, kabar dari orang lain, dan perbandingan tingkat | Express impressions, guesses, hearsay, and degrees of ease or excess | Tahap 5 (`paw-45`–`paw-46`) |
| **O4** | Menceritakan hal yang menimpa diri, menyuruh/mengizinkan, dan meminta izin di tempat kerja | Talk about things done to you, letting or making someone do things, and asking permission at work | Tahap 6 (`paw-47`–`paw-48`) |
| **O5** | Bertanya tidak langsung, berbicara hormat kepada tamu/atasan, serta merendahkan diri secara sopan | Ask embedded questions, use respectful language for guests/elders, and speak humbly and politely | Tahap 7–8 (`paw-49`–`paw-51`) |
| **O6** | Menjelaskan tahap waktu kegiatan (baru saja / sedang) dan membaca ~100 kanji N4 umum di kota | Describe exact timing of actions (just / in the middle of) and read ~100 everyday N4 kanji around town | Tahap 8 & Lintas Tahap (`paw-37`–`paw-52`) |

> **Catatan prasyarat dari Hiroshima (`paw-19`–`paw-36`):** Pengguna yang masuk Okayama diasumsikan sudah menguasai seluruh 100 kanji N5 (`n5/kanji.py`), bentuk sopan & biasa (*futsuukei*), `〜ている` (sedang), `〜てみる` belum, `〜たことがある`, `〜と思います`, `〜とき`, `〜たら`, `〜ても`, `〜なければなりません`, `〜てもいいです`, dan `〜てはいけません`. Oleh karena itu, Okayama **tidak mengulang** pola N5 tersebut melainkan langsung melangkah dari `〜んです` & bentuk potensial hingga bahasa hormat (*keigo* dasar) dan penanda waktu (`〜ところ・〜ばかり`).

---

## 2. Tes Tiket Okayama → Kobe (`tiket-kobe`)

Tema naratif: **"Hari Terakhir di Okayama sebelum Naik Shinkansen ke Kobe"** (*Last Day in Okayama before Taking the Shinkansen to Kobe*).
- **Format:** **20 soal** tanpa bantuan (tanpa romaji, tanpa petunjuk pola), minimal **65% soal situasi/balasan kontekstual**, ambang lulus **85% (17/20)** selaras `TICKET_PASS = 0.85` di `src/domain/city.ts`.
- **Distribusi:** Setiap Can-do `O1`–`O6` terwakili minimal 3 soal; kanji yang tampil mencakup campuran kanji N5 + 96 kanji N4 Okayama.

| Bagian | No. Soal | Situasi Autentik Okayama | Fokus Pola & Kanji | Can-do |
| --- | --- | --- | --- | --- |
| **1. Stasiun & Rencana Jalan** | 1–3 | Tiba di dekat Stasiun Okayama: menjelaskan kamu tersesat (`道に迷ったんです`), meminta petunjuk ke Korakuen dengan halus (`後楽園へ行きたいんですが`), dan mengecek apakah tiket terusan bisa dipakai naik bus/kereta (`乗れますか`). | `〜んです`, `〜んですが`, potensial; 岡・道・乗・園 | O1, O6 |
| **2. Persiapan & Saran Teman** | 4–6 | Malam sebelum ke Kurashiki: mengecek barang yang sudah disiapkan (`きっぷを買っておきました`), menyesal lupa payung (`忘れてしまいました`), dan menanggapi teman yang demam (`薬を飲んだほうがいいですよ`, `雨かもしれません`). | `〜ておく`, `〜てしまう`, `〜たほうがいい`, `〜かもしれません`; 置・忘・薬・晴 | O1, O2 |
| **3. Rute & Usaha** | 7–9 | Bertanya arah ke Kastel Okayama (`どう行けばいいですか`), merekomendasikan oleh-oleh (`おみやげなら、きびだんごがいいですよ`), dan bercerita menabung demi perjalanan (`旅行のために貯金しています`, `漢字が読めるようになりました`). | `〜ばいいですか`, `〜なら`, `〜ために`, `〜ようになる`; 城・歩・橋・貯 | O2 |
| **4. Belanja Oleh-oleh & Kabar Festival** | 10–12 | Di toko dekat stasiun: menilai buah persik (`甘そうですね`, `重すぎます`, `持ちやすいです`), lalu menyampaikan kabar festival malam di kota (`今夜お祭りがあるそうです`, `雨が降りらしい/みたいです`). | `〜そう` (tampak/kabar), `〜すぎる`, `〜やすい`, `〜らしい/みたい`; 甘・重・祭・予・報 | O3, O6 |
| **5. Kerja Paruh Waktu & Kejadian Tak Terduga** | 13–15 | Bercerita kehujanan saat pulang kerja (`雨に降られました`), dipuji manajer (`店長に褒められました`), serta meminta izin pulang lebih cepat hari ini (`今日、早く帰らせていただけませんか`). | Pasif (`〜られる`), kausatif izin (`〜させてください / 〜させていただけませんか`); 働・早・帰・褒 | O4 |
| **6. Di Penginapan & Perpisahan** | 16–20 | Bertanya jam keberangkatan Shinkansen secara tidak langsung (`新幹線が何時に出るか、知っていますか`), menyambut tamu di penginapan dengan *sonkeigo* (`どうぞお座りください`, `お茶を召し上がりますか`), menawarkan bantuan dengan *kenjougo* (`お荷物をお持ちします`), dan berpamitan tepat sebelum kereta berangkat (`今、電車に乗るところです`, `着いたばかりです`). | `〜か / 〜かどうか`, `お〜ください`, `召し上がる`, `お〜します`, `〜ところ`, `〜ばかり`; 知・客・座・参・着・発 | O5, O6 |

---

## 3. Bentuk Kota, Kompatibilitas ID & Transisi dari Hiroshima (`paw-19`–`paw-36`)

### 3.1 Arsitektur 8 Tahap × 2 Paw = 16 Paw (`paw-37`–`paw-52`)

Mengikuti konvensi `src/domain/pawMap.ts` (`PAWS_PER_STAGE = 2`), Kota 3 Okayama dibangun sebagai kelanjutan langsung dari:
- **Kota 1 · Fukuoka**: `paw-01` s.d. `paw-18` (9 Tahap Paw × 2 Paw)
- **Kota 2 · Hiroshima**: `paw-19` s.d. `paw-36` (9 Tahap Paw × 2 Paw)
- **Kota 3 · Okayama**: **`paw-37` s.d. `paw-52`** (8 Tahap Paw × 2 Paw = **16 Paw**)

Setiap Paw memakai struktur **6 langkah standar `pawkit.py`**:
1. **`one`** (Jari 1): Pengenalan kelompok kata pertama + Pola inti 1 + 3 kanji pembawa (*carrier*) pertama + latihan dengar, baca, *carrier*, tulis terpandu, *match*.
2. **`two`** (Jari 2): Pengenalan kelompok kata kedua + Pola inti 2 (atau bentuk negatif/tanya) + 3 kanji pembawa kedua + latihan kontras & tulis.
3. **`three`** (Jari 3): Pengenalan kelompok kata ketiga + Pola pendamping/nuansa (atau kontras G9 antar-pola dalam Paw) + latihan situasi mini.
4. **`four`** (Jari 4): **Praktik Situasi Autentik Okayama** (dialog pendek multi-baris berlatar tempat nyata di Okayama tanpa kata baru berlebih, menguji pemahaman percakapan & respons alami).
5. **`palm`** (Telapak / Evaluasi Paw): Tantangan campuran menyeluruh (tanpa bantuan terjemahan/romaji, soal tulis IME/pola regex `P.write`, baca kanji dalam kalimat, dan 20–30% soal pengulangan dari 1–2 Paw sebelumnya — G22). Kelulusan `palm` membuka Paw berikutnya.
6. **`review`** (Ulang Esok Hari / *Next-day Spaced Review*): Aktif di bantalan telapak setelah `palm` lulus (`pawReviewReady`), melatih retensi kalimat kunci, kanji, dan kontras pola secara ringkas.

> **Kepatuhan Pedoman G1–G43:**
> - Maksimal 1 pola utama per langkah `one`/`two`/`three` (2–3 pola per Paw).
> - Maksimal 6 kanji baru per Paw (3 di `one`, 3 di `two`), selalu diperkenalkan lewat kata pembawa (*carrier*) yang sudah dikenal atau diajarkan di langkah itu (G32, G33).
> - Kontras pola yang rawan tertukar (G9) dilatih eksplisit di langkah `three` dan `palm` (mis. `〜てある` vs `〜ておく`, `〜ように` vs `〜ために`, `〜そう` tampak vs `〜そう` kabar, pasif vs potensial, *sonkeigo* vs *kenjougo*).
> - Bahasa UI & terjemahan tetap setia gaya Indonesia/Inggris Atum; nama kucing tidak pernah muncul di dalam kalimat Jepang.

### 3.2 Tabel Kompatibilitas ID Lama (`stage 9–16`, `k2-u1..k2-u16`)

Sesuai prinsip **Tanpa Reset Progres** (`Kerangka_Kurikulum_atum.md` #6) dan pola migrasi `hiroshima-v11.json`, setiap Tahap & Paw baru memiliki pemetaan **1-ke-1 eksak** terhadap ID lama di `kota2/k1.py`–`k8.py`, sehingga:
- Progres pengguna lama yang sudah menyelesaikan `k2-u1`..`k2-u16` dapat dimigrasikan 1-ke-1 lewat peta `content/migrations/okayama-v12.json` (analog `hiroshima-v11.json`).
- **8 Surat Tegami** (`surat-o1`..`surat-o8`), **8 Cerita Bergambar** (`k2-u2`..`k2-u16`), **16 Obrolan**, **8 Lencana Tahap**, dan **24 Kostum/Set Okayama** (`stage 9..16` di `closet.ts`) tetap terikat mulus tanpa memutus referensi.

| Tahap Kota 3 | ID Tahap Lama | ID Tahap Peta Paw | Paw Baru | Unit Lama (`kota2/`) | Ujian Tahap | Surat Tegami | Cerita Bergambar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Tahap 1** · Jalan-jalan di Kota | `stage 9` | `1019` (atau `stage 9` di mode multi-kota) | `paw-37`, `paw-38` | `k2-u1`, `k2-u2` | `paw-tahap-19-ujian` / `tahap-9-ujian` | `surat-o1` | Cerita `k2-u2` (`paw-38`) |
| **Tahap 2** · Sambil dan Persiapan | `stage 10` | `1020` | `paw-39`, `paw-40` | `k2-u3`, `k2-u4` | `paw-tahap-20-ujian` / `tahap-10-ujian` | `surat-o2` | Cerita `k2-u4` (`paw-40`) |
| **Tahap 3** · Rencana dan Saran | `stage 11` | `1021` | `paw-41`, `paw-42` | `k2-u5`, `k2-u6` | `paw-tahap-21-ujian` / `tahap-11-ujian` | `surat-o3` | Cerita `k2-u6` (`paw-42`) |
| **Tahap 4** · Kalau dan Supaya | `stage 12` | `1022` | `paw-43`, `paw-44` | `k2-u7`, `k2-u8` | `paw-tahap-22-ujian` / `tahap-12-ujian` | `surat-o4` | Cerita `k2-u8` (`paw-44`) |
| **Tahap 5** · Kelihatannya dan Katanya | `stage 13` | `1023` | `paw-45`, `paw-46` | `k2-u9`, `k2-u10` | `paw-tahap-23-ujian` / `tahap-13-ujian` | `surat-o5` | Cerita `k2-u10` (`paw-46`) |
| **Tahap 6** · Kena dan Izin Kerja | `stage 14` | `1024` | `paw-47`, `paw-48` | `k2-u11`, `k2-u12` | `paw-tahap-24-ujian` / `tahap-14-ujian` | `surat-o6` | Cerita `k2-u12` (`paw-48`) |
| **Tahap 7** · Bertanya dan Hormat | `stage 15` | `1025` | `paw-49`, `paw-50` | `k2-u13`, `k2-u14` | `paw-tahap-25-ujian` / `tahap-15-ujian` | `surat-o7` | Cerita `k2-u14` (`paw-50`) |
| **Tahap 8** · Rendah Hati dan Pamitan | `stage 16` | `1026` | `paw-51`, `paw-52` | `k2-u15`, `k2-u16` | `paw-tahap-26-ujian` / `tahap-16-ujian` | `surat-o8` | Cerita `k2-u16` (`paw-52`) |

> **Catatan teknis `pawMap.ts`:** Saat ini `PAW_MAP_CITY = 'fukuoka'` hanya memetakan 1 kota ke Paw-System. Saat Kota 2 (Hiroshima `paw-19`–`paw-36`) dan Kota 3 (Okayama `paw-37`–`paw-52`) aktif, `pawMap.ts` harus digeneralisasi menjadi `PAW_CITY_RANGES = { fukuoka: [1,18], hiroshima: [19,36], okayama: [37,52] }` dan tetap memetakan `stageId` resmi kota (`9..16` untuk Okayama) agar lencana, kostum (`closet.ts`), surat (`letters.py`), dan tes penempatan (`placement.ts`) langsung tersambung tanpa duplikasi ID tahap.

---

## 4. Pemetaan Detail per Tahap & Paw (`paw-37` s.d. `paw-52`)

Seluruh 96 kanji N4 di bawah ini **telah diverifikasi secara terprogram** terhadap 100 kanji N5 di `tools/content-generator/n5/kanji.py` (**0 bentrok**) dan antar-paw (**0 duplikasi**).

---

### Tahap 1 · Jalan-jalan di Kota (*Around Town*) — `stage 9` · Can-do O1, O6

#### `paw-37` (← `k2-u1`) · Ada Apa? (*What's Going On?*)
- **Can-do Paw:** Bertanya dan menjelaskan keadaan/alasan secara lembut, serta membuka permintaan tolong di stasiun atau jalan.
- **Situasi Konteks Okayama:** Baru tiba di **Stasiun Okayama (岡山駅)**, bingung mencari tempat naik bus menuju Taman Korakuen (後楽園) dan menjelaskan kondisi badan (lapar, haus, tersesat, barang hilang).
- **Pola Tata Bahasa (3):**
  1. `ndesu` — `〜んです / Nなんです` (menjelaskan keadaan & alasan dengan nada akrab/lembut)
  2. `ndesuka` — `〜んですか / どうしたんですか` (bertanya keadaan/alasan saat melihat sesuatu yang mencolok)
  3. `ndesuga` — `〜んですが、〜` (membuka permintaan atau pertanyaan secara halus)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Ada apa?* / *What's wrong?*): Kata kondisi fisik & masalah + pola `ndesu` & `どうしたんですか` + kanji `岡`, `道`, `近`.
  - `two` (*Mau ke mana?* / *Where are you headed?*): Kata arah & transportasi Okayama + pola `ndesuka` & `Nなんです` + kanji `遠`, `乗`, `降`.
  - `three` (*Permisi, saya mau...* / *Excuse me, I'd like...*): Kata bantuan & loket + pola `ndesuga` + kontras `〜ます` vs `〜んです`.
  - `four` (*Praktik: Di loket Stasiun Okayama* / *Practice: At Okayama Station counter*): Dialog tersesat & minta petunjuk naik bus ke Korakuen.
  - `palm` (*Tantangan Paw 37*): Campuran tanpa bantuan + 20% review akhir Hiroshima (`〜たら`, `〜ても`).
  - `review` (*Ulang Esok Hari*): Retensi 6 kanji + `〜んですが` & `どうしたんですか`.
- **Target Kosakata Kunci (28 kata):**
  `おかやま` (Okayama), `おなか` (perut), `すく` (kosong/lapar), `のど` (tenggorokan), `かわく` (kering/haus), `あたま` (kepala), `つかれる` (lelah), `なくす` (menghilangkan), `道・みち` (jalan), `まよう` (tersesat), `わすれる` (lupa), `さいふ` (dompet), `はじめて` (pertama kali), `まち` (kota), `のりば` (tempat naik), `バスてい` (halte bus), `ちず` (peta), `きっぷ` (tiket), `乗る・のる` (naik kendaraan), `降りる・おりる` (turun kendaraan), `近い・ちかい` (dekat), `遠い・とおい` (jauh), `つぎ` (berikutnya), `あんないじょ` (pusat informasi), `えきいん` (petugas stasiun), `おしえる` (memberi tahu), `そう` (begitu), `ちょっと` (sebentar/agak).
- **Kanji N4 Baru (6):**
  `岡` (岡山・おかやま), `道` (道・みち), `近` (近い・ちかい), `遠` (遠い・とおい), `乗` (乗る・のる), `降` (降りる・おりる).

#### `paw-38` (← `k2-u2`) · Bisa atau Tidak (*Can or Can't*)
- **Can-do Paw:** Menyatakan kemampuan melakukan sesuatu, pantangan makanan, serta hal yang bisa dilakukan di suatu tempat.
- **Situasi Konteks Okayama:** Menjamu teman yang baru datang (Ace) di kedai lokal dekat Stasiun Okayama — mencicipi **buah persik putih (もも)**, **kibidango (きびだんご)**, dan ramen Okayama; membahas makanan yang bisa/tidak bisa dimakan (pedas, daging babi, natto) serta kemampuan membaca kanji.
- **Pola Tata Bahasa (3):**
  1. `kanou` — `V(potensial)ます` (`食べられます`, `読めます`, `できます`, `来られます`) + partikel `Nが〜`
  2. `kanou-neg` — `V(potensial)ません` (menyatakan tidak bisa / pantangan)
  3. `mou-kanou-neg` — `もうV(potensial)ません` & ungkapan `よかったら` (sudah tidak sanggup lagi; "kalau mau")
- **6 Langkah (`pawkit.py`):**
  - `one` (*Bisa baca dan makan* / *Can read and eat*): Kata makanan & keahlian + pola `kanou` (Gol. 1, 2, 3) + kanji `作`, `料`, `理`.
  - `two` (*Tidak bisa & pantangan* / *Can't and food limits*): Kata rasa & bahan makanan + pola `kanou-neg` + kanji `味`, `肉`, `桃`.
  - `three` (*Sudah kenyang & tempat* / *Full & what you can do here*): Kata kuliner Okayama + pola `mou-kanou-neg` & `場所でNがV(potensial)` + kontras `を` vs `が` pada potensial.
  - `four` (*Praktik: Di kedai makan Okayama* / *Practice: At an Okayama diner*): Memesan makan bersama teman, mengecek bahan daging babi, menolak tambah karena kenyang.
  - `palm` (*Tantangan Paw 38*): Campuran + 25% review `paw-37` (`〜んです`, `〜んですが`).
  - `review` (*Ulang Esok Hari*): Retensi perubahan bentuk potensial & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `桃・もも` (persik), `きびだんご` (kibidango), `料理・りょうり` (masakan), `作る・つくる` (membuat), `味・あじ` (rasa), `肉・にく` (daging), `ぶたにく` (daging babi), `とりにく` (daging ayam), `ぎゅうにく` (daging sapi), `からい` (pedas), `なっとう` (natto), `わさび` (wasabi), `かんじ` (kanji), `ひらがな` (hiragana), `カタカナ` (katakana), `およぐ` (berenang), `うたう` (menyanyi), `うんてんする` (menyetir), `ひく` (memainkan piano/gitar), `ピアノ` (piano), `りょこう` (perjalanan), `よかったら` (kalau mau), `おなかいっぱい` (kenyang), `まだ` (belum), `もう` (sudah), `すこし` (sedikit), `ぜんぜん` (sama sekali tidak).
- **Kanji N4 Baru (6):**
  `作` (作る・つくる), `料` (料理・りょうり), `理` (料理・りょうり), `味` (味・あじ), `肉` (肉・にく), `桃` (桃・もも).

---

### Tahap 2 · Sambil dan Persiapan (*While & Preparation*) — `stage 10` · Can-do O1, O6

#### `paw-39` (← `k2-u3`) · Sambil dan Juga (*While and Also*)
- **Can-do Paw:** Menyebut dua kegiatan yang dilakukan bersamaan dan memaparkan beberapa alasan saat memilih tempat atau kafe.
- **Situasi Konteks Okayama:** Nongkrong dan belajar di kafe tenang dekat **Stasiun Okayama / Kanal Kurashiki** sambil mendengar musik, lalu membandingkan pilihan penginapan/kafe (dekat stasiun, tenang, bersih, enak).
- **Pola Tata Bahasa (3):**
  1. `nagara` — `V(pangkal ます)ながら、V2` (melakukan dua kegiatan bersamaan; V2 kegiatan utama)
  2. `shi-shi` — `(biasa)し、(biasa)し` (menyebut lebih dari satu alasan atau keunggulan)
  3. `soreni-kara` — `それに` & `(biasa)から` + `そうなんだ` (tambahan alasan & tanggapan santai)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Sambil melakukan sesuatu* / *Doing two things at once*): Kata kegiatan santai + pola `nagara` + kanji `音`, `楽`, `静`.
  - `two` (*Sudah begitu, ini juga* / *Not only that...*): Kata sifat tempat & fasilitas + pola `shi-shi` + kanji `便`, `利`, `室`.
  - `three` (*Lagipula...* / *Besides...*): Kata perbandingan & tanggapan santai + pola `soreni-kara` + kontras `〜て` vs `〜ながら`.
  - `four` (*Praktik: Di kafe dekat Stasiun Okayama* / *Practice: At a café near Okayama Station*): Mengobrol tentang kebiasaan belajar & memilih tempat menginap untuk teman dari Fukuoka.
  - `palm` (*Tantangan Paw 39*): Campuran + review `paw-37`–`paw-38`.
  - `review` (*Ulang Esok Hari*): Retensi `〜ながら`, `〜し〜し` & 6 kanji.
- **Target Kosakata Kunci (26 kata):**
  `音楽・おんがく` (musik), `静か・しずか` (tenang), `便利・べんり` (praktis), `ふべん` (tidak praktis), `教室・きょうしつ` (ruang kelas), `へや` (kamar/ruangan), `カフェ` (kafe), `きっさてん` (kedai kopi klasik), `デザート` (hidangan penutup), `パフェ` (parfait buah Okayama), `Wi-Fi` (Wi-Fi), `ひろい` (luas), `せまい` (sempit), `あかるい` (terang), `くらい` (gelap), `しんせつ` (ramah), `にぎやか` (ramai), `サービス` (pelayanan), `それに` (lagipula), `そうなんだ` (oh gitu), `はたらく` (bekerja), `アルバイト` (kerja paruh waktu), `メモする` (mencatat), `ラジオ` (radio), `けしき` (pemandangan), `おちつく` (nyaman/menenangkan).
- **Kanji N4 Baru (6):**
  `音` (音楽・おんがく), `楽` (音楽・おんがく / 楽しい), `静` (静か・しずか), `便` (便利・べんり), `利` (便利・べんり), `室` (教室・きょうしつ).

#### `paw-40` (← `k2-u4`) · Keadaan Barang & Persiapan (*State & Preparation*)
- **Can-do Paw:** Menjelaskan keadaan benda yang sudah disengaja, menyiapkan keperluan perjalanan sebelumnya, dan mengungkapkan hal yang telanjur terjadi atau selesai tuntas.
- **Situasi Konteks Okayama:** Menyambut **Atum menginap** di kamar kos Okayama — mengecek pintu/jendela, menyiapkan handuk, tiket, dan peta wisata terlebih dahulu, serta merespons barang yang telanjur lupa atau rusak.
- **Pola Tata Bahasa (3):**
  1. `te-arimasu` — `NがV(transitif)てあります` (keadaan hasil perbuatan yang disengaja)
  2. `te-okimasu` — `Vておきます` (melakukan sesuatu sebagai persiapan lebih dulu)
  3. `te-shimaimashita` — `Vてしまいました` (telanjur/penyesalan, atau selesai tuntas)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Sudah dalam keadaan...* / *Already set up*): Kata pintu, jendela, penginapan + pola `te-arimasu` + kanji `開`, `閉`, `旅`.
  - `two` (*Siapkan dulu* / *Prepare in advance*): Kata persiapan perjalanan + pola `te-okimasu` + kanji `館`, `置`, `忘`.
  - `three` (*Yah, telanjur...* / *Oops, ended up...*): Kata kejadian tak disengaja + pola `te-shimaimashita` + kontras `〜ています` (keadaan intransitif) vs `〜てあります` (transitif disengaja) vs `〜ておきます`.
  - `four` (*Praktik: Malam persiapan di kamar* / *Practice: Getting ready for a guest*): Mengecek reservasi *ryokan*, handuk yang sudah ditaruh, dan charger yang ketinggalan.
  - `palm` (*Tantangan Paw 40*): Campuran + review `paw-38`–`paw-39`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola `-te` N4 & 6 kanji.
- **Target Kosakata Kunci (28 kata):**
  `開ける・あける` (membuka), `開く・あく` (terbuka), `閉める・しめる` (menutup), `閉まる・しまる` (tertutup), `旅館・りょかん` (penginapan tradisional), `置く・おく` (meletakkan), `忘れる・わすれる` (lupa), `まど` (jendela), `ドア` (pintu), `かぎ` (kunci), `でんき` (lampu/listrik), `エアコン` (AC), `よやく` (reservasi), `じゅんび` (persiapan), `にもつ` (barang bawaan), `スーツケース` (koper), `タオル` (handuk), `ふとん` (futon), `かたづける` (membereskan), `ならべる` (menata), `しまう` (menyimpan), `こわれる` (rusak), `おとす` (menjatuhkan), `なくす` (kehilangan), `まちがえる` (salah), `ぜんぶ` (semuanya), `そのまま` (biarkan begitu), `あらかじめ` (sebelumnya).
- **Kanji N4 Baru (6):**
  `開` (開ける・あける), `閉` (閉める・しめる), `旅` (旅館・りょかん / 旅行), `館` (旅館・りょかん), `置` (置く・おく), `忘` (忘れる・わすれる).

---

### Tahap 3 · Rencana dan Saran (*Plans & Advice*) — `stage 11` · Can-do O2, O6

#### `paw-41` (← `k2-u5`) · Ayo dan Niat (*Let's & Intentions*)
- **Can-do Paw:** Mengajak teman secara santai, menyatakan niat atau rencana perjalanan, dan mengusulkan untuk mencoba pengalaman baru.
- **Situasi Konteks Okayama:** Duduk di taman merencanakan wisata akhir pekan ke **Distrik Bikan Kurashiki (倉敷)** atau menyeberang naik kapal dari Pelabuhan Uno (宇野港) menuju **pulau seni Naoshima (直島)** di Laut Pedalaman Seto; mencoba membuat/mencicipi *kibidango* dan parfait buah.
- **Pola Tata Bahasa (3):**
  1. `ikou` — `V(volisional / 〜よう)` & `V(volisional)と思っています` (ajakan santai & niat yang sedang dipikirkan)
  2. `tsumori` — `V(kamus/ない)つもりです` (rencana/niat yang lebih mantap)
  3. `te-mimasu` — `Vてみます` + ungkapan `せっかく` (mencoba melakukan sesuatu; "mumpung")
- **6 Langkah (`pawkit.py`):**
  - `one` (*Ayo & kepikiran mau...* / *Let's & thinking of...*): Kata rencana & jadwal liburan + pola `ikou` + kanji `決`, `計`, `画`.
  - `two` (*Berencana ke pulau* / *Planning a trip*): Kata pulau, kapal & wisata Setonaikai + pola `tsumori` + kanji `島`, `船`, `試`.
  - `three` (*Mumpung di sini, coba yuk* / *Since we're here, let's try*): Kata eksperimen & kuliner + pola `te-mimasu` + kontras `〜ようと思っています` vs `〜つもりです`.
  - `four` (*Praktik: Merencanakan akhir pekan di Taman* / *Practice: Weekend plans at the park*): Menyepakati rencana ke Kurashiki & pulau Naoshima bersama teman.
  - `palm` (*Tantangan Paw 41*): Campuran + review `paw-39`–`paw-40`.
  - `review` (*Ulang Esok Hari*): Retensi bentuk volisional, `つもり`, `〜てみる` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `決める・きめる` (memutuskan), `決まる・きまる` (diputuskan), `計画・けいかく` (rencana), `島・しま` (pulau), `船・ふね` (kapal/feri), `試す・ためす` (mencoba/menguji), `くらしき` (Kurashiki), `なおしま` (Naoshima), `みなと` (pelabuhan), `うみ` (laut), `なつやすみ` (libur musim panas), `れんきゅう` (libur panjang), `よてい` (jadwal/rencana), `ガイドブック` (buku panduan), `コース` (rute wisata), `せっかく` (mumpung), `ぜったい` (pasti/harus), `そろそろ` (sebentar lagi), `まず` (pertama-tama), `つぎに` (selanjutnya), `とまる` (menginap), `しゃしんをとる` (memotret), `おみやげ` (oleh-oleh), `でんしゃ` (kereta), `ひがえり` (perjalanan pulang-pergi sehari), `さんぽ` (jalan-jalan santai), `たのしみ` (menantikan).
- **Kanji N4 Baru (6):**
  `決` (決める・きめる), `計` (計画・けいかく), `画` (計画・けいかく), `島` (島・しま), `船` (船・ふね), `試` (試す・ためす).

#### `paw-42` (← `k2-u6`) · Saran dan Kemungkinan (*Advice & Possibility*)
- **Can-do Paw:** Memberikan saran yang baik atau larangan halus, serta menebak kemungkinan cuaca dan kondisi kesehatan.
- **Situasi Konteks Okayama:** **Ace masuk angin** saat berkunjung ke Okayama sehingga rencana ke Kurashiki tertunda; pergi ke klinik, menerima saran dokter (minum obat, istirahat, jangan keluar dulu), dan mengecek kemungkinan cuaca ("Negeri Cerah" *Hare no Kuni* Okayama).
- **Pola Tata Bahasa (3):**
  1. `ta-hou-ga-ii` — `Vたほうがいいです` (memberi saran: sebaiknya lakukan)
  2. `nai-hou-ga-ii` — `Vないほうがいいです` (memberi saran: sebaiknya jangan)
  3. `deshou-kamo` — `〜でしょう` & `〜かもしれません` + ungkapan `たしかに` (dugaan kuat vs kemungkinan)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Sebaiknya lakukan...* / *You'd better...*): Kata kesehatan & klinik + pola `ta-hou-ga-ii` + kanji `病`, `院`, `薬`.
  - `two` (*Sebaiknya jangan...* / *Better not...*): Kata gejala badan & larangan halus + pola `nai-hou-ga-ii` + kanji `体`, `熱`, `晴`.
  - `three` (*Mungkin & sepertinya* / *Maybe & probably*): Kata kemungkinan & cuaca Okayama + pola `deshou-kamo` + kontras `〜でしょう` vs `〜かもしれません`.
  - `four` (*Praktik: Di klinik dekat stasiun* / *Practice: At a clinic near the station*): Konsultasi masuk angin, saran dokter, dan menunda jalan-jalan ke Kurashiki.
  - `palm` (*Tantangan Paw 42*): Campuran + review `paw-40`–`paw-41`.
  - `review` (*Ulang Esok Hari*): Retensi saran (`た/ないほうがいい`) & dugaan (`でしょう/かもしれない`) + 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `病院・びょういん` (rumah sakit), `薬・くすり` (obat), `体・からだ` (tubuh), `熱・ねつ` (demam), `晴れる・はれる` (cerah), `かぜ` (masuk angin), `せき` (batuk), `のどがいたい` (sakit tenggorokan), `おなかがいたい` (sakit perut), `ぐあいがわるい` (tidak enak badan), `いしゃ` (dokter), `クリニック` (klinik), `しんさつ` (pemeriksaan), `ほけんしょう` (kartu asuransi), `たいおんけい` (termometer), `ゆっくり` (pelan-pelan/nyaman), `むりをする` (memaksakan diri), `なおる` (sembuh), `ちゅうし` (batal), `えんき` (ditunda), `たしかに` (betul juga), `たぶん` (mungkin/barangkali), `きっと` (pasti), `もしかしたら` (jangan-jangan), `かさ` (payung), `コート` (mantel), `あたたかくする` (menghangatkan diri).
- **Kanji N4 Baru (6):**
  `病` (病院・びょういん), `院` (病院・びょういん), `薬` (薬・くすり), `体` (体・からだ), `熱` (熱・ねつ), `晴` (晴れる・はれる).

---

### Tahap 4 · Kalau dan Supaya (*If & In Order To*) — `stage 12` · Can-do O2, O6

#### `paw-43` (← `k2-u7`) · Kalau Begitu (*If & As For That*)
- **Can-do Paw:** Menyatakan syarat umum, menanyakan cara atau jalan terbaik, dan memberi rekomendasi berdasarkan topik yang disebut lawan bicara.
- **Situasi Konteks Okayama:** Menanyakan rute jalan kaki ke **Taman Korakuen (後楽園)** dan menyeberangi jembatan menuju **Kastel Okayama (岡山城)**, serta meminta rekomendasi spot foto dan oleh-oleh khas Okayama.
- **Pola Tata Bahasa (3):**
  1. `ba` — `V(ば)、〜` & `Vなければ、〜` (syarat umum: kalau ~ / kalau tidak ~)
  2. `ba-ii` — `(kata tanya) Vばいいですか` (bertanya saran/cara: sebaiknya bagaimana?)
  3. `nara` — `N / (biasa)なら、〜` (menanggapi topik lawan bicara: "kalau soal ~")
- **6 Langkah (`pawkit.py`):**
  - `one` (*Kalau berjalan terus...* / *If you keep going...*): Kata petunjuk jalan & landmark Okayama + pola `ba` + kanji `急`, `城`, `橋`.
  - `two` (*Sebaiknya bagaimana?* / *What should I do?*): Kata rute & penyeberangan + pola `ba-ii` + kanji `歩`, `渡`, `園`.
  - `three` (*Kalau soal oleh-oleh...* / *If it's souvenirs...*): Kata rekomendasi wisata + pola `nara` + kontras `〜たら` (Hiroshima) vs `〜ば` vs `〜なら`.
  - `four` (*Praktik: Bertanya jalan ke Korakuen & Kastel Okayama* / *Practice: Asking directions to Korakuen & Okayama Castle*): Menanyakan jalan menyeberang jembatan ke kastel & minta saran makan siang.
  - `palm` (*Tantangan Paw 43*): Campuran + review `paw-41`–`paw-42`.
  - `review` (*Ulang Esok Hari*): Retensi syarat `ば/なければ/なら` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `急ぐ・いそぐ` (terburu-buru), `城・しろ` (kastel), `岡山城・おかやまじょう` (Kastel Okayama), `橋・はし` (jembatan), `歩く・あるく` (berjalan kaki), `渡る・わたる` (menyeberang), `後楽園・こうらくえん` (Taman Korakuen), `公園・こうえん` (taman), `こうさてん` (persimpangan), `しんごう` (lampu lalu lintas), `かど` (pojok/tikungan), `まっすぐ` (lurus), `まがる` (belok), `つきあたり` (ujung jalan), `にゅうじょうりょう` (tiket masuk), `パンフレット` (brosur), `コインロッカー` (loker koin), `おすすめ` (rekomendasi), `ゆうめい` (terkenal), `れきし` (sejarah), `ていえん` (taman tradisional), `レンタサイクル` (sewa sepeda), `じかん` (waktu), `まにあう` (sempat/tepat waktu), `ちかく` (dekat sini), `へん・あたり` (sekitar), `せとおおはし` (Jembatan Seto Ohashi).
- **Kanji N4 Baru (6):**
  `急` (急ぐ・いそぐ), `城` (城・しろ / 岡山城), `橋` (橋・はし), `歩` (歩く・あるく), `渡` (渡る・わたる), `園` (後楽園・こうらくえん / 公園).

#### `paw-44` (← `k2-u8`) · Supaya dan Demi (*So That & For*)
- **Can-do Paw:** Menjelaskan tujuan usaha (non-volisional vs volisional), perubahan kemampuan dari waktu ke waktu, dan kegunaan benda.
- **Situasi Konteks Okayama:** Belajar bahasa Jepang di kelas lokal supaya bisa bercakap lancar dengan warga Okayama, menabung untuk jalan-jalan ke Kurashiki bersama teman (selaras `surat-o4` Mochi menabung), dan menceritakan kemajuan kemampuan diri.
- **Pola Tata Bahasa (3):**
  1. `youni` — `V(potensial/kamus/ない)ように、〜` (supaya tercapai kondisi / tidak terjadi sesuatu)
  2. `youni-narimashita` — `V(potensial/kamus)ようになりました` (perubahan kemampuan/kebiasaan: sekarang sudah bisa ~)
  3. `tameni-noni` — `V(kamus)ために / Nのために` & `V(kamus)のに` + ungkapan `なるほどね` (demi tujuan volisional & kegunaan benda)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Supaya bisa & sekarang sudah bisa* / *So that & came to be able*): Kata belajar & latihan + pola `youni` & `youni-narimashita` + kanji `習`, `勉`, `強`.
  - `two` (*Demi perjalanan & untuk...* / *For the trip & used for...*): Kata menabung & alat + pola `tameni-noni` + kanji `使`, `貯`, `通`.
  - `three` (*Bedanya ように dan ために* / *ように vs ために*): Latihan kontras ketat `ように` (potensial/keadaan/negatif) vs `ために` (tindakan volisional/kata benda) + ungkapan `なるほどね`.
  - `four` (*Praktik: Obrolan di kelas bahasa Okayama* / *Practice: Chat at the Okayama language class*): Guru menanyakan progres kanji, cara latihan, dan rencana menabung ke Kurashiki.
  - `palm` (*Tantangan Paw 44*): Campuran + review `paw-42`–`paw-43`.
  - `review` (*Ulang Esok Hari*): Retensi `ように / ために / ようになる` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `習う・ならう` (belajar dari guru), `練習・れんしゅう` (latihan), `勉強・べんきょう` (belajar), `使う・つかう` (menggunakan), `貯金・ちょきん` (menabung/tabungan), `通う・かよう` (pulang-pergi rutin ke sekolah/kerja), `じしょ` (kamus), `アプリ` (aplikasi), `ノート` (buku catatan), `はつおん` (pelafalan), `かいわ` (percakapan), `しゅくだい` (PR), `しけん` (ujian), `ごうかく` (lulus), `もくひょう` (target), `しょうらい` (masa depan), `けいけん` (pengalaman), `ゆめ` (impian), `こえ` (suara), `はっきり` (jelas), `まいにち` (setiap hari), `なれる` (terbiasa), `ふえる` (bertambah), `なるほどね` (oh, gitu ya), `やくにたつ` (berguna), `べんり` (praktis), `むずかしい` (sulit).
- **Kanji N4 Baru (6):**
  `習` (習う・ならう / 練習), `勉` (勉強・べんきょう), `強` (勉強・べんきょう), `使` (使う・つかう), `貯` (貯金・ちょきん), `通` (通う・かよう).

---

### Tahap 5 · Kelihatannya dan Katanya (*Looks Like & I Heard*) — `stage 13` · Can-do O3, O6

#### `paw-45` (← `k2-u9`) · Kelihatannya Enak (*Looks Delicious*)
- **Can-do Paw:** Menilai sesuatu dari tampilannya, bilang sesuatu terlalu berlebihan, dan menilai mudah/sulitnya suatu benda atau tindakan dipakai.
- **Situasi Konteks Okayama:** Memilih oleh-oleh di toko suvenir Stasiun Okayama & Distrik Bikan Kurashiki — buah persik putih (*hakutou*) yang kelihatannya manis, kotak *kibidango* yang ringan & mudah dibawa, celana *denim* Kojima (児島ジーンズ) yang nyaman dipakai, serta barang yang terlalu berat/mahal.
- **Pola Tata Bahasa (3):**
  1. `sou-mitame` — `A(pangkal) / V(pangkal ます)そうです` (kelihatannya / tampak akan ~, termasuk pengecualian `よさそう・なさそう`)
  2. `sugimasu` — `A(pangkal) / V(pangkal ます)すぎます` (terlalu ~)
  3. `yasui-nikui` — `V(pangkal ます)やすい / にくい` (mudah / sulit di-~)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Kelihatannya manis & enak* / *Looks sweet and tasty*): Kata buah, rasa & bobot + pola `sou-mitame` + kanji `重`, `軽`, `甘`.
  - `two` (*Terlalu berat & mudah dibawa* / *Too heavy & easy to carry*): Kata belanja & pemilihan barang + pola `sugimasu` & `yasui-nikui` + kanji `買`, `物`, `選`.
  - `three` (*Bandingkan sebelum beli* / *Compare before buying*): Gabungan 3 pola (mis. kelihatannya enak tapi terlalu manis; ringan dan mudah dibawa) + bentuk negatif `〜なさそう`.
  - `four` (*Praktik: Memilih oleh-oleh khas Okayama* / *Practice: Picking Okayama souvenirs*): Bersama teman memilih *kibidango*, selai persik, dan cangkir keramik Bizen (*Bizen-yaki*).
  - `palm` (*Tantangan Paw 45*): Campuran + review `paw-43`–`paw-44`.
  - `review` (*Ulang Esok Hari*): Retensi `〜そう (tampak)`, `〜すぎ`, `〜やすい/にくい` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `重い・おもい` (berat), `軽い・かるい` (ringan), `甘い・あまい` (manis), `買い物・かいもの` (belanja), `品物・しなもの` (barang dagangan), `選ぶ・えらぶ` (memilih), `マスカット` (anggur muscat), `ジャム` (selai), `ゼリー` (jeli persik), `びぜんやき` (keramik Bizen), `ジーンズ` (jin/denim Kojima), `はこ` (kotak), `ふくろ` (kantong), `サイズ` (ukuran), `デザイン` (desain), `かたい` (keras), `やわらかい` (lembut), `すっぱい` (asam), `にがい` (pahit), `しょっぱい` (asin), `じょうぶ` (awet/kuat), `もちやすい` (mudah dibawa), `われやすい` (mudah pecah), `はきやすい` (nyaman dipakai di kaki), `ぴったり` (pas), `ねだん` (harga), `きにいる` (menyukai/cocok).
- **Kanji N4 Baru (6):**
  `重` (重い・おもい), `軽` (軽い・かるい), `甘` (甘い・あまい), `買` (買い物・かいもの / 買う), `物` (買い物・かいもの), `選` (選ぶ・えらぶ).

#### `paw-46` (← `k2-u10`) · Katanya & Sepertinya (*I Heard & It Seems*)
- **Can-do Paw:** Menyampaikan kabar yang didengar dari orang lain atau berita, dan mengungkapkan dugaan berdasarkan bukti atau suasana.
- **Situasi Konteks Okayama:** Bertemu **Mochi di Stasiun Okayama** — bertukar kabar soal **Festival Momotaro / Uraja (うらじゃ祭り)** akhir pekan ini, kedai ramen yang katanya tutup, serta prakiraan cuaca (angin, awan, salju tipis musim dingin).
- **Pola Tata Bahasa (3):**
  1. `sou-denbun` — `(bentuk biasa)そうです` (kabar/informasi dari sumber lain: "katanya ~")
  2. `rashii` — `(bentuk biasa)らしいです` + ungkapan `らしいよ` (katanya / menurut info yang beredar, bernuansa dugaan dari info)
  3. `you-mitai` — `(bentuk biasa / Nの)ようです` & `(bentuk biasa / N)みたいです` (sepertinya / berdasarkan pengamatan indra; `みたい` lebih santai)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Katanya ada festival* / *I heard there's a festival*): Kata festival & berita + pola `sou-denbun` + kanji `祭`, `予`, `報`.
  - `two` (*Sepertinya mau hujan/angin* / *Looks like wind/snow*): Kata cuaca & tanda alam + pola `rashii` & `you-mitai` + kanji `風`, `雲`, `雪`.
  - `three` (*Kelihatannya vs Katanya* / *Looks like vs I heard*): Latihan kontras krusial G9: `おいしそうです` (kelihatannya enak, pangkal) vs `おいしいそうです` (katanya enak, biasa) vs `おいしいみたいです/らしいです`.
  - `four` (*Praktik: Bertukar kabar di Stasiun Okayama* / *Practice: Catching up at Okayama Station*): Mengobrol soal festival malam, toko ramen yang tutup, dan prakiraan cuaca besok.
  - `palm` (*Tantangan Paw 46*): Campuran + review `paw-44`–`paw-45`.
  - `review` (*Ulang Esok Hari*): Retensi 4 pola dugaan/kabar & 6 kanji.
- **Target Kosakata Kunci (26 kata):**
  `祭り・まつり` (festival), `天気予報・てんきよほう` (prakiraan cuaca), `風・かぜ` (angin), `雲・くも` (awan), `雪・ゆき` (salju), `ニュース` (berita), `うわさ` (rumor/kabar angin), `ネット` (internet), `ポスター` (poster), `イベント` (acara), `パレード` (parade), `おどり` (tarian), `やたい` (kedai kaki lima), `たいふう` (topan), `かみなり` (petir), `きおん` (suhu udara), `さがる` (turun), `あがる` (naik), `こむ` (ramai/padat), `すく` (sepi/lengang), `へいてん` (tutup toko), `ラーメンや` (kedai ramen), `ぎょうれつ` (antrean), `らしいよ` (katanya lho), `どうやら` (tampaknya), `ほんとうに` (sungguh).
- **Kanji N4 Baru (6):**
  `祭` (祭り・まつり), `予` (予報・よほう), `報` (予報・よほう), `風` (風・かぜ), `雲` (雲・くも), `雪` (雪・ゆき).

---

### Tahap 6 · Kena dan Izin Kerja (*Passive & Causative*) — `stage 14` · Can-do O4, O6

#### `paw-47` (← `k2-u11`) · Kena Juga (*Happened to Me*)
- **Can-do Paw:** Menceritakan kejadian pasif yang menimpa diri (baik yang merugikan maupun yang menyenangkan) serta hal yang terkenal dibuat atau diadakan di suatu tempat.
- **Situasi Konteks Okayama:** Sore hari setelah hari yang sial namun berkesan di Okayama — kehujanan di jalan pulang, kaki terinjak di kereta, gelas pecah, namun dipuji guru/manajer; juga bercerita tentang buah persik dan keramik yang dibuat di Okayama.
- **Pola Tata Bahasa (3):**
  1. `ukemi` — `N(pelaku)にV(pasif)られました` (pasif langsung: dipuji, dimarahi, diajak)
  2. `ukemi-meiwaku` — `N(pelaku)にNをV(pasif)られました` & pasif intransitif (`雨に降られました`) (pasif merugikan/*meiwaku*)
  3. `ukemi-de` — `Nは(tempat)でV(pasif)ています` (pasif fakta umum: dibuat/diadakan/dikenal di suatu tempat)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Dimarahi dan dipuji* / *Scolded and praised*): Kata kejadian harian + pola `ukemi` + kanji `落`, `怒`, `褒`.
  - `two` (*Kehujanan & barang rusak* / *Caught in the rain & broken*): Kata insiden tak terduga + pola `ukemi-meiwaku` + kanji `盗`, `壊`, `割`.
  - `three` (*Dibuat di Okayama* / *Made in Okayama*): Pasif fakta produk/acara (`岡山で作られています`) + kontras G9 bentuk **potensial vs pasif** (khusus Gol. 2 yang sama-sama `〜られる`, dibedakan lewat partikel `が` vs `に`).
  - `four` (*Praktik: Curhat sore hari di rumah* / *Practice: Venting about a rough day at home*): Bercerita ke teman yang mampir tentang hari sial (kehujanan, terinjak) lalu ditutup kabar baik (dipuji).
  - `palm` (*Tantangan Paw 47*): Campuran + review `paw-45`–`paw-46`.
  - `review` (*Ulang Esok Hari*): Retensi bentuk pasif & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `落とす・おとす` (menjatuhkan), `怒る・おこる` (marah/memarahi), `褒める・ほめる` (memuji), `盗む・ぬすむ` (mencuri), `壊す・こわす` (merusak), `割る・わる` (memecahkan), `ふむ` (menginjak), `おす` (mendorong), `わらう` (menertawakan), `さそう` (mengajak), `たのむ` (meminta tolong), `しかる` (menegur), `なく` (menangis), `ぬれる` (basah kuyup), `あし` (kaki), `まんいんでんしゃ` (kereta penuh), `じてんしゃ` (sepeda), `コップ` (gelas), `おさら` (piring), `びじゅつかん` (museum seni), `ひらく` (mengadakan/membuka), `せかいじゅう` (di seluruh dunia), `さいあく` (parah sekali), `びっくりする` (kaget), `ほっとする` (lega), `ひどい` (parah), `めいわく` (merepotkan).
- **Kanji N4 Baru (6):**
  `落` (落とす・おとす), `怒` (怒る・おこる), `褒` (褒める・ほめる), `盗` (盗む・ぬすむ), `壊` (壊す・こわす), `割` (割る・わる).

#### `paw-48` (← `k2-u12`) · Menyuruh, Membiarkan & Minta Izin (*Make, Let & Ask Permission*)
- **Can-do Paw:** Menyatakan siapa yang menyuruh atau membiarkan melakukan sesuatu, serta meminta izin secara sopan di tempat kerja paruh waktu.
- **Situasi Konteks Okayama:** **Kerja paruh waktu di kafe/toko oleh-oleh Okayama** (selaras Cerita `k2-u12` saat kucingmu bekerja sampai jam sembilan memakai `celemek`) — manajer menyuruh merapikan barang, mengizinkan istirahat, dan kucingmu meminta izin pulang lebih cepat besok untuk mengantar Ace ke Korakuen.
- **Pola Tata Bahasa (3):**
  1. `shieki` — `Nに/をV(kausatif)させます` (menyuruh / membuat seseorang melakukan sesuatu)
  2. `shieki-kyoka` — `Nに/をV(kausatif)させる` (membiarkan / mengizinkan, mis. anak/staf boleh melakukan sesuatu)
  3. `sasete-kudasai` — `V(kausatif)てください / ていただけませんか / てもらいます` (minta izin sopan untuk melakukan sesuatu: "izinkan saya ~")
- **6 Langkah (`pawkit.py`):**
  - `one` (*Kerja & disuruh manajer* / *Work & told by the manager*): Kata tempat kerja paruh waktu + pola `shieki` + kanji `働`, `早`, `帰`.
  - `two` (*Mengizinkan & minta izin* / *Letting & asking permission*): Kata izin & tugas toko + pola `shieki-kyoka` & `sasete-kudasai` + kanji `許`, `頼`, `運`.
  - `three` (*Bedanya pasif vs kausatif* / *Passive vs Causative*): Kontras peran pelaku (`に` / `を`), plus pengenalan ringan kausatif-pasif reseptif (`待たされました` = dibuat menunggu) agar akrab didengar tanpa membebani produksi.
  - `four` (*Praktik: Di toko tempat kerja paruh waktu* / *Practice: At the part-time shop*): Meminta izin pulang cepat ke manajer dan melapor tugas mengangkut kotak suvenir.
  - `palm` (*Tantangan Paw 48*): Campuran + review `paw-46`–`paw-47`.
  - `review` (*Ulang Esok Hari*): Retensi kausatif, `〜させてください` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `働く・はたらく` (bekerja), `早い・はやい` (cepat/awal), `帰る・かえる` (pulang), `許す・ゆるす` (mengizinkan/memaafkan), `頼む・たのむ` (meminta/memesan), `運ぶ・はこぶ` (mengangkut), `てんちょう` (manajer toko), `スタッフ` (staf), `シフト` (jadwal shift), `きゅうけい` (istirahat kerja), `ざんぎょう` (lembur), `エプロン` (celemek), `レジ` (kasir), `ざいこ` (stok barang), `そうじ` (bersih-bersih), `てつだう` (membantu), `まかせる` (mempercayakan), `じゆうに` (dengan bebas), `やすむ` (libur/cuti), `はやびき` (pulang lebih awal), `ちこく` (terlambat), `れんらく` (menghubungi), `きょうりょく` (kerja sama), `おつかれさま` (terima kasih atas kerja kerasnya), `しつれいします` (permisi), `たすかる` (sangat terbantu), `しょうちしました` (baik, dimengerti).
- **Kanji N4 Baru (6):**
  `働` (働く・はたらく), `早` (早い・はやい), `帰` (帰る・かえる), `許` (許す・ゆるす), `頼` (頼む・たのむ), `運` (運ぶ・はこぶ).

---

### Tahap 7 · Bertanya dan Hormat (*Embedded Questions & Honorifics*) — `stage 15` · Can-do O5, O6

#### `paw-49` (← `k2-u13`) · Apakah, Bahwa & Karena (*Whether, Nominalizing & Because*)
- **Can-do Paw:** Menyisipkan pertanyaan di dalam kalimat, mengubah kata kerja menjadi frasa benda, dan menyatakan alasan dengan nada lebih sopan/objektif.
- **Situasi Konteks Okayama:** Berkunjung ke **Museum Seni Ohara di Kurashiki (大原美術館)** / museum seni di Okayama dan bertamu ke rumah kenalan — bertanya jam buka/jadwal kapal, mengecek apakah besok buka, menjelaskan hobi, dan meminta izin/memberi alasan sopan dengan `〜ので`.
- **Pola Tata Bahasa (3):**
  1. `ka-dou-ka` — `(tanya biasa)か、〜` & `(biasa)かどうか、〜` (pertanyaan tersisip: tahu/tidak tahu kapan, apakah ~ atau tidak)
  2. `no-wa-ga` — `V(kamus)のは〜です / のが好き・上手です` (nominalisasi kegiatan dengan `の`)
  3. `node` — `(biasa / Nな)ので、〜` + ungkapan `おじゃまします` (alasan sopan dan halus dibanding `から`)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Tahu kapan & apakah...* / *Know when & whether...*): Kata info & pertanyaan + pola `ka-dou-ka` + kanji `知`, `考`, `質`.
  - `two` (*Melakukan itu seru & karena...* / *Doing X is fun & since...*): Kata museum & penelitian + pola `no-wa-ga` & `node` + kanji `問`, `調`, `美`.
  - `three` (*から vs ので & こと vs の*): Kontras halus `から` (subjektif/akrab) vs `ので` (objektif/sopan di tempat umum & tamu) + ungkapan bertamu `おじゃまします`.
  - `four` (*Praktik: Di Museum Seni Kurashiki* / *Practice: At the Kurashiki Art Museum*): Mengecek jadwal buka & boleh tidaknya memotret, lalu membahas seni yang disukai.
  - `palm` (*Tantangan Paw 49*): Campuran + review `paw-47`–`paw-48`.
  - `review` (*Ulang Esok Hari*): Retensi `〜かどうか`, nominalisasi `の`, `〜ので` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `知る・しる` (mengetahui), `考える・かんがえる` (berpikir), `質問・しつもん` (pertanyaan), `問題・もんだい` (masalah/soal), `調べる・しらべる` (memeriksa/mencari tahu), `美術館・びじゅつかん` (museum seni), `てんじ` (pameran), `さくひん` (karya seni), `え` (lukisan), `ガイド` (pemandu), `さつえい` (pemotretan), `きんし` (dilarang), `うけつけ` (resepsionis), `かいじょう` (tempat acara), `じゅんばん` (urutan), `せつめい` (penjelasan), `りゆう` (alasan), `たしかめる` (memastikan), `きづく` (menyadari), `きめる` (menentukan), `まちがいない` (tidak salah lagi), `おじゃまします` (permisi masuk rumah orang), `てみやげ` (buah tangan), `きょうみ` (minat), `かんそう` (kesan), `すばらしい` (luar biasa), `いがいと` (ternyata).
- **Kanji N4 Baru (6):**
  `知` (知る・しる), `考` (考える・かんがえる), `質` (質問・しつもん), `問` (質問・しつもん), `調` (調べる・しらべる), `美` (美術館・びじゅつかん).

#### `paw-50` (← `k2-u14`) · Bahasa Hormat (*Respectful Language — Sonkeigo*)
- **Can-do Paw:** Berbicara hormat (*sonkeigo*) untuk meninggikan tindakan tamu, pemilik penginapan, guru, dan orang yang lebih tua dalam situasi toko dan *ryokan*.
- **Situasi Konteks Okayama:** **Latihan menerima tamu di penginapan tradisional (*ryokan*) di Okayama/Kurashiki** (selaras Cerita `k2-u14` saat Atum berpura-pura jadi tamu) — mempersilakan masuk, duduk, minum teh, menunggu sebentar, dan menyapa guru/tamu terhormat yang berkunjung ke Okayama.
- **Pola Tata Bahasa (3):**
  1. `sonkeigo-tokushu` — Kata kerja hormat khusus: `いらっしゃいます` (ada/pergi/datang), `召し上がります` (makan/minum), `おっしゃいます` (berkata), `ご覧になります` (melihat)
  2. `o-kudasai` — `おV(pangkal ます)ください` & `ごNください` (persilakan dengan sopan: `お座りください`, `お待ちください`, `どうぞおあがりください`)
  3. `o-ni-narimasu` — `おV(pangkal ます)になります` (bentuk hormat teratur untuk tindakan tamu/atasan)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Menyambut tamu* / *Welcoming guests*): Kata layanan penginapan & tamu + pola `sonkeigo-tokushu` + kanji `客`, `席`, `待`.
  - `two` (*Silakan duduk & menunggu* / *Please sit and wait*): Kata keramahtamahan *ryokan* + pola `o-kudasai` & `o-ni-narimasu` + kanji `座`, `茶`, `様`.
  - `three` (*Biasa → Sopan → Hormat*): Latihan pemetaan 3 tingkat (`食べる → 食べます → 召し上がります`, `行く → 行きます → いらっしゃいます`, `座ってください → お座りください`).
  - `four` (*Praktik: Di resepsionis penginapan Okayama* / *Practice: At an Okayama ryokan front desk*): Menyambut tamu, mempersilakan duduk, menyajikan teh hijau dan *kibidango*, menanyakan nama/rencana.
  - `palm` (*Tantangan Paw 50*): Campuran + review `paw-48`–`paw-49`.
  - `review` (*Ulang Esok Hari*): Retensi 4 kata kerja hormat inti, `お〜ください` & 6 kanji.
- **Target Kosakata Kunci (27 kata):**
  `お客様・おきゃくさま` (tamu/pelanggan), `席・せき` (tempat duduk), `待つ・まつ` (menunggu), `座る・すわる` (duduk), `お茶・おちゃ` (teh), `〜様・さま` (Tuan/Nyonya — hormat), `いらっしゃる` (ada/datang/pergi — hormat), `めしあがる` (makan/minum — hormat), `おっしゃる` (berkata — hormat), `ごらんになる` (melihat — hormat), `おあがりください` (silakan masuk ke dalam rumah), `おしぼり` (handuk basah tangan), `ざぶとん` (bantal duduk tatami), `フロント` (meja resepsionis), `あんない` (memandu), `チェックイン` (check-in), `チェックアウト` (check-out), `おんせん` (pemandian air panas), `ゆかた` (yukata), `ちょうしょく` (sarapan), `ゆうしょく` (makan malam), `しゃちょう` (direktur/bos), `てんいん` (pegawai toko), `こちら` (sebelah sini — sopan), `少々・しょうしょう` (sebentar — sopan), `かしこまりました` (baik, segera dilaksanakan), `ようこそ` (selamat datang).
- **Kanji N4 Baru (6):**
  `客` (お客様・おきゃくさま), `席` (席・せき), `待` (待つ・まつ), `座` (座る・すわる), `茶` (お茶・おちゃ), `様` (お客様・おきゃくさま).

---

### Tahap 8 · Rendah Hati dan Pamitan (*Humble Language & Farewell*) — `stage 16` · Can-do O5, O6

#### `paw-51` (← `k2-u15`) · Bahasa Rendah Hati (*Humble Language — Kenjougo*)
- **Can-do Paw:** Merendahkan tindakan sendiri dengan sopan saat memperkenalkan diri, menawarkan bantuan, dan mengajukan permintaan sangat sopan.
- **Situasi Konteks Okayama:** Menghadiri acara perpisahan bersama warga Okayama dan membantu di penginapan — memperkenalkan diri secara formal (`〜と申します`), menawarkan membawakan barang (`お持ちします`), mengirim barang/pesan, serta memakai ungkapan `ごえんりょなく`.
- **Pola Tata Bahasa (3):**
  1. `kenjougo-tokushu` — Kata kerja rendah hati khusus: `まいります` (pergi/datang), `おります` (ada), `いたします` (melakukan), `申します` (bernama/berkata), `いただきます` (menerima/makan)
  2. `o-shimasu` — `おV(pangkal ます)します` & `ごNします` (bentuk rendah hati teratur saat menawarkan/melakukan sesuatu untuk orang lain: `お持ちします`, `ご案内します`)
  3. `te-itadakemasenka` — `Vていただけませんか` + ungkapan `ごえんりょなく` (meminta bantuan dengan sangat sopan)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Perkenalan & merendahkan diri* / *Formal intro & humble verbs*): Kata sapaan resmi & perkenalan + pola `kenjougo-tokushu` + kanji `申`, `参`, `届`.
  - `two` (*Biar saya bawakan & mohon bantuannya* / *Let me carry that & polite requests*): Kata bantuan & pengiriman + pola `o-shimasu` & `te-itadakemasenka` + kanji `送`, `助`, `礼`.
  - `three` (*Sonkeigo vs Kenjougo*): Latihan kontras krusial G9: siapa pelakunya? (Tamu → `いらっしゃいます / お〜になります`; Saya → `まいります / お〜します`).
  - `four` (*Praktik: Acara ramah-tamah warga Okayama* / *Practice: Community gathering in Okayama*): Memperkenalkan diri, menawarkan membawa kue & teh, berterima kasih atas kebaikan warga.
  - `palm` (*Tantangan Paw 51*): Campuran + review `paw-49`–`paw-50`.
  - `review` (*Ulang Esok Hari*): Retensi *kenjougo* vs *sonkeigo* & 6 kanji.
- **Target Kosakata Kunci (26 kata):**
  `申す・もうす` (bernama/berkata — rendah hati), `参る・まいる` (pergi/datang — rendah hati), `届く・とどく` (tiba/sampai — paket), `届ける・とどける` (mengantarkan), `送る・おくる` (mengirim/mengantar), `助ける・たすける` (menolong), `お礼・おれい` (ucapan terima kasih), `おる` (ada — rendah hati), `いたす` (melakukan — rendah hati), `うかがう` (bertanya/berkunjung — rendah hati), `はいけんする` (melihat — rendah hati), `ごえんりょなく` (jangan sungkan), `あいさつ` (salam/sambutan), `しょうかい` (perkenalan), `じこしょうかい` (perkenalan diri), `おせわになる` (menerima bantuan/budi baik), `めいし` (kartu nama), `れんらくさき` (kontak), `メール` (email), `でんわばんごう` (nomor telepon), `にもつをもつ` (membawakan barang), `あんないする` (memandu), `てつだう` (membantu), `まことに` (sungguh-sungguh — formal), `おかげさまで` (berkat bantuan Anda), `どうぞよろしく` (mohon bantuannya).
- **Kanji N4 Baru (6):**
  `申` (申します・もうします), `参` (参ります・まいります), `届` (届ける・とどける), `送` (送る・おくる), `助` (助ける・たすける), `礼` (お礼・おれい).

#### `paw-52` (← `k2-u16`) · Baru Saja & Sampai Jumpa, Okayama (*Just Now & See You, Okayama*)
- **Can-do Paw:** Menyatakan titik waktu kegiatan secara tepat (baru akan, sedang di tengah-tengah, baru saja selesai), menyatakan rentang waktu terjadinya sesuatu, dan berpamitan sebelum berangkat ke kota berikutnya.
- **Situasi Konteks Okayama:** **Pagi terakhir di Okayama** (selaras Cerita `k2-u16` & `surat-o8`) — Mochi membantu berkemas di kamar kos, mengantar ke **peron Shinkansen Stasiun Okayama** menuju **Kobe (神戸)**, melaporkan posisi ("baru akan naik", "baru saja sampai peron"), dan berpamitan hangat (`お世話になりました`).
- **Pola Tata Bahasa (3):**
  1. `tokoro` — `V(kamus)ところです` (baru akan), `Vているところです` (sedang berlangsung), `Vたところです` (baru saja selesai detik ini)
  2. `ta-bakari` — `Vたばかりです` (baru saja secara psikologis — menit/hari/bulan lalu)
  3. `aida-ni` — `Vているあいだに / Nのあいだに` + ungkapan `お世話になりました` (selama rentang waktu tertentu terjadi sesuatu)
- **6 Langkah (`pawkit.py`):**
  - `one` (*Baru akan, sedang & baru selesai* / *About to, in the middle of, just finished*): Kata keberangkatan & jadwal + pola `tokoro` + kanji `始`, `終`, `着`.
  - `two` (*Baru saja & selama...* / *Just recently & while...*): Kata perpisahan & Shinkansen + pola `ta-bakari` & `aida-ni` + kanji `発`, `次`, `別`.
  - `three` (*〜たところ vs 〜たばかり & あいだ vs あいだに*): Latihan kontras G9: `今着いたところです` (baru turun detik ini) vs `先月来たばかりです` (baru sebulan lalu); serta ungkapan pamitan `お世話になりました / お元気で`.
  - `four` (*Praktik: Perpisahan di Peron Shinkansen Okayama* / *Practice: Farewell at the Okayama Shinkansen platform*): Mochi mengantar sampai gerbang Shinkansen; siap menuju Kota 4 Kobe.
  - `palm` (*Tantangan Akhir Kota 3 · Paw 52*): Campuran menyeluruh + review `paw-50`–`paw-51` sebagai pemanasan Tes Tiket Okayama → Kobe.
  - `review` (*Ulang Esok Hari*): Retensi penanda waktu & 6 kanji terakhir N4 Okayama.
- **Target Kosakata Kunci (27 kata):**
  `始まる・はじまる` (dimulai), `始める・はじめる` (memulai), `終わる・おわる` (berakhir), `着く・つく` (tiba), `出発・しゅっぱつ` (keberangkatan), `次・つぎ` (berikutnya), `別れる・わかれる` (berpisah), `しんかんせん` (Shinkansen), `ホーム` (peron), `かいさつ` (gerbang tiket), `していせき` (kursi reservasi), `じゆうせき` (kursi bebas), `まどがわ` (dekat jendela), `にづくり` (berkemas), `ひっこし` (pindahan), `おもいで` (kenangan), `おせわになりました` (terima kasih atas bantuannya selama ini), `おげんきで` (jaga kesehatan/semoga sehat selalu), `またあいましょう` (sampai jumpa lagi), `こうべ` (Kobe), `ちょうし` (kondisi), `ちょうど` (pas/tepat), `さっき` (tadi baru saja), `まもなく` (sebentar lagi), `あいだ` (selama), `みおくる` (mengantar keberangkatan), `ありがとう` (terima kasih).
- **Kanji N4 Baru (6):**
  `始` (始まる・はじまる), `終` (終わる・おわる), `着` (着く・つく), `発` (出発・しゅっぱつ), `次` (次・つぎ), `別` (別れる・わかれる).

---

### 4.1 Rekapitulasi Kanji N4 Kota 3 (96 Kanji Unik, 0 Bentrok N5)

| Paw | 6 Kanji N4 Baru | Kata Pembawa Utama |
| --- | --- | --- |
| `paw-37` | 岡 道 近 遠 乗 降 | 岡山, 道, 近い, 遠い, 乗る, 降りる |
| `paw-38` | 作 料 理 味 肉 桃 | 作る, 料理, 料理, 味, 肉, 桃 |
| `paw-39` | 音 楽 静 便 利 室 | 音楽, 音楽, 静か, 便利, 便利, 教室 |
| `paw-40` | 開 閉 旅 館 置 忘 | 開ける, 閉める, 旅館, 旅館, 置く, 忘れる |
| `paw-41` | 決 計 画 島 船 試 | 決める, 計画, 計画, 島, 船, 試す |
| `paw-42` | 病 院 薬 体 熱 晴 | 病院, 病院, 薬, 体, 熱, 晴れる |
| `paw-43` | 急 城 橋 歩 渡 園 | 急ぐ, 岡山城, 橋, 歩く, 渡る, 後楽園 |
| `paw-44` | 習 勉 強 使 貯 通 | 練習, 勉強, 勉強, 使う, 貯金, 通う |
| `paw-45` | 重 軽 甘 買 物 選 | 重い, 軽い, 甘い, 買い物, 買い物, 選ぶ |
| `paw-46` | 祭 予 報 風 雲 雪 | 祭り, 予報, 予報, 風, 雲, 雪 |
| `paw-47` | 落 怒 褒 盗 壊 割 | 落とす, 怒る, 褒める, 盗む, 壊す, 割る |
| `paw-48` | 働 早 帰 許 頼 運 | 働く, 早い, 帰る, 許す, 頼む, 運ぶ |
| `paw-49` | 知 考 質 問 調 美 | 知る, 考える, 質問, 質問, 調べる, 美術館 |
| `paw-50` | 客 席 待 座 茶 様 | お客様, 席, 待つ, 座る, お茶, お客様 |
| `paw-51` | 申 参 届 送 助 礼 | 申します, 参ります, 届ける, 送る, 助ける, お礼 |
| `paw-52` | 始 終 着 発 次 別 | 始まる, 終わる, 着く, 出発, 次, 別れる |

> **Audit Otomatis Kanji:** 100 kanji N5 (`n5/kanji.py`) + 96 kanji N4 Okayama = **196 kanji unik total** (0 duplikasi internal, 0 bentrok dengan N5). 6 kanji yang sebelumnya bentrok di `kota2/` lama (`聞`, `年`, `朝`, `多`, `外`, `国`) dan 1 kanji kota salah (`広` dari 広島) telah **dihapus seluruhnya** dan diganti dengan kanji N4 autentik Okayama.

---

## 5. Audit & Pembersihan Sisa Referensi Hiroshima di `kota2/`

Ketika rancangan `kota2/` awalnya dibuat untuk Hiroshima lalu digeser menjadi **Kota 3 · Okayama**, sejumlah kata, kalimat, nama tempat, dan latar obrolan di `tools/content-generator/kota2/` masih tertinggal bertema Hiroshima/Miyajima. Berikut daftar temuan audit lengkap dan penggantinya di Paw 37–52:

| Berkas Lama | Baris / Unit | Temuan Sisa Hiroshima (Salah Kota) | Pengganti Autentik Okayama di Blueprint Baru |
| --- | --- | --- | --- |
| `kota2/k1.py` | Baris 28–38, 101–159 (`k2-u1`) | `広島` (`hiroshima`), `ろめんでんしゃ` (trem Hiroshima), halte trem, `広島ははじめてなんですか`, `広島はきれいなまちですね` | Ganti menjadi **岡山 (`おかやま`)**, **バス / バスてい** (atau kereta lokal JR menuju Kurashiki / bus menuju Korakuen), `岡山ははじめてなんですか`, `岡山はきれいなまちですね` (`paw-37`) |
| `kota2/k1.py` | Baris 239 (`k2-u1`) | Kanji `広` (dari 広島) & `島` dipakai terlalu dini untuk Miyajima | Hapus `広` (bukan fokus Okayama); pindahkan `島` & `船` ke **`paw-41`** dengan konteks autentik **pulau seni Naoshima (直島) / Setonaikai** dari Pelabuhan Uno |
| `kota2/k1.py` | Baris 258, 313–430 (`k2-u2`) | `おこのみやき` (kedai okonomiyaki Hiroshima), `もみじまんじゅう` (kue khas Miyajima), `島でしかが見られます` (rusa Miyajima) | Ganti menjadi **もも (persik putih)**, **きびだんご (kibidango)**, **おかやまラーメン / パフェ**, dan `駅できびだんごが買えます` / `後楽園で美しい庭が見られます` (`paw-38`) |
| `kota2/k3.py` | Baris 96, 165 (`k2-u5`) | `おこのみやきをつくってみましょう`, `島へ行こうと思っています` (implisit Miyajima) | Ganti menjadi `きびだんごを食べてみましょう / 桃のパフェを食べてみましょう` dan `直島へ行こうと思っています / 倉敷へ行こうと思っています` (`paw-41`) |
| `kota2/k7.py` | Baris 87, 290–381 (`k2-u13`, `k2-u14`) | `先生はあした広島へいらっしゃいます`, jadwal feri Miyajima | Ganti menjadi `先生はあした岡山へいらっしゃいます` (`paw-50`) dan jadwal kapal Setonaikai / kereta ke Kurashiki (`paw-49`) |
| `kota2/chats2.py` | Baris 5–30 (`k2-u1`, `k2-u2`) | Deskripsi "Kamu baru tiba di Hiroshima dan bingung mencari trem", dialog `広島ははじめてなんですか`, "kedai okonomiyaki dekat stasiun" | Tulis ulang `chats2` untuk `paw-37` ("Baru tiba di Stasiun Okayama mencari bus ke Korakuen") dan `paw-38` ("Mampir ke kedai lokal Okayama mencicipi kibidango & masakan setempat") |
| `kota2/k1.py`–`k8.py` | Daftar `kanji()` lama | Total hanya 43 kanji (terlalu sedikit untuk N4), tidak rata (k8 cuma 1 kanji), 6 kanji bentrok N5 (`聞 年 朝 多 外 国`) + `広` | Naikkan ke **96 kanji N4 baru** yang merata persis **6 kanji/paw** (`paw-37`–`paw-52`), 0 bentrok N5 |
| `kota2/k1.py`–`k8.py` | Penamaan folder & ID | Folder masih bernama `kota2/` padahal sekarang **Kota 3 (Okayama)**, sementara Hiroshima ada di `kota2h/` | Di era Paw-System baru, generator tinggal di modul `tools/content-generator/paw37.py`–`paw52.py` (atau subfolder `tools/content-generator/okayama/paw37.py`..`paw52.py`); `kota2/` dipertahankan *read-only* sampai migrasi selesai lalu diarsipkan |

> **Temuan positif:** `docs/arsip/Naskah_Cerita_Okayama_atum.md` (`tegami/cerita_okayama.py`), `docs/arsip/Naskah_Surat_atum.md` (`tegami/naskah.py`), dan `kota2/chats2.py` unit `k2-u3`–`k2-u16` **sudah bersih dan autentik Okayama** (menyebut Stasiun Okayama, Korakuen, Kurashiki, kibidango, buah persik, dan museum seni). Cerita `k2-u2` bahkan secara eksplisit menghindari kalimat Hiroshima dari `k1.py` (lihat catatan baris 36 `Naskah_Cerita_Okayama_atum.md`).

---

## 6. Pemetaan Cerita, Obrolan, Surat Tegami, Kostum & Preset Demo

### 6.1 Narasi Terpadu Okayama (Cerita + Obrolan + Surat Tegami)

Alur cerita tetap 100% setia pada `Naskah_Cerita_Okayama_atum.md` & `Naskah_Surat_atum.md`: kucingmu tinggal mandiri di Okayama, sementara Atum, Miko, Ace, dan Mochi tetap di Fukuoka (sejam lebih naik Shinkansen) sehingga bergantian datang berkunjung dan berkirim surat.

| Tahap | Paw | Obrolan (`chats`) | Cerita Bergambar (di Paw genap) | Surat Tegami (setelah ujian tahap) |
| --- | --- | --- | --- | --- |
| **Tahap 1** | `paw-37` / `paw-38` | `paw-37`: Stasiun Okayama (cari bus Korakuen) · `paw-38`: Kedai lokal Okayama *(perbaikan dari Hiroshima)* | `paw-38` (`k2-u2`): **Makan apa di Okayama?** (Ace berkunjung minggu pertama) | `surat-o1` (Atum · *Kota baru*) |
| **Tahap 2** | `paw-39` / `paw-40` | `paw-39`: Kafe dekat Stasiun Okayama · `paw-40`: Persiapan di kamar kos | `paw-40` (`k2-u4`): **Atum menginap** (Atum menginap semalam lalu pulang) | `surat-o2` (Miko · *Dari kafe favorit*) |
| **Tahap 3** | `paw-41` / `paw-42` | `paw-41`: Taman (rencana ke Kurashiki/Naoshima) · `paw-42`: Klinik (Ace masuk angin) | `paw-42` (`k2-u6`): **Ace masuk angin** (Miko & Ace datang, ke Kurashiki tertunda) | `surat-o3` (Ace · *Ayo ke Kurashiki*) |
| **Tahap 4** | `paw-43` / `paw-44` | `paw-43`: Jalan menuju Korakuen & Kastel · `paw-44`: Kelas bahasa Okayama | `paw-44` (`k2-u8`): **Akhirnya ke Kurashiki** (Ace & Miko beli kibidango) | `surat-o4` (Mochi · *Kue persik*) |
| **Tahap 5** | `paw-45` / `paw-46` | `paw-45`: Toko oleh-oleh Stasiun Okayama · `paw-46`: Bertukar kabar di stasiun | `paw-46` (`k2-u10`): **Kabar festival** (Mochi datang dengan tabungannya) | `surat-o5` (Atum · *Kabar dari Fukuoka*) |
| **Tahap 6** | `paw-47` / `paw-48` | `paw-47`: Rumah (curhat hari sial & dipuji) · `paw-48`: Toko (kerja paruh waktu) | `paw-48` (`k2-u12`): **Hari kerja yang panjang** (Ace mampir, besok ke Korakuen) | `surat-o6` (Miko · *Hari yang berat*) |
| **Tahap 7** | `paw-49` / `paw-50` | `paw-49`: Museum Seni Kurashiki · `paw-50`: Penginapan tradisional (*ryokan*) | `paw-50` (`k2-u14`): **Latihan di penginapan** (Atum pura-pura jadi tamu) | `surat-o7` (Mochi · *Pekerjaan baru Mochi*) |
| **Tahap 8** | `paw-51` / `paw-52` | `paw-51`: Acara ramah-tamah warga · `paw-52`: Peron Shinkansen menuju Kobe | `paw-52` (`k2-u16`): **Pagi terakhir di Okayama** (Mochi mengantar ke stasiun) | `surat-o8` (Bersama · *Kami menunggumu*) |

> **Catatan pengecekan `check_cerita.py` & `letters.py`:** Setelah `paw-37`–`paw-52` dibangun, setiap baris Jepang yang dipakai oleh 8 cerita dan 8 surat Tegami wajib tersedia persis di bank kalimat Paw hingga titik pemicunya (`paw-38`, `paw-40`, ..., `paw-52`) agar audio `said()` tetap cocok 100% dan `check_cerita.py` menghasilkan **0 masalah**.

### 6.2 Lencana & Kostum Transisi Okayama

Referensi `src/domain/closet.ts` (tahap `9..16`) dan `kota2/k1.py` (`warga-okayama`) tetap dipertahankan:
- **Lencana Kota 3:** `warga-okayama` (terbuka setelah menamatkan `paw-52` / Tahap 8 Okayama & lulus Tes Tiket Kobe).
- **24 Item Kostum / Keping Lemari per Tahap (existing `closet.ts`):**
  - Tahap 1 (`stage 9`): `momotaro`, `momo`, `kiji` (ikonik cerita rakyat Momotaro!)
  - Tahap 2 (`stage 10`): `inu`, `saru`, `oni` (melengkapi rombongan Momotaro)
  - Tahap 3 (`stage 11`): `anggur` (Muscat Okayama), `denim` (Kojima Jeans), `tsuru` (burung bangau Korakuen)
  - Tahap 4 (`stage 12`): `matahari`, `awan`, `pelangi` (julukan *Hare no Kuni* / Negeri Cerah)
  - Tahap 5 (`stage 13`): `semangka`, `karasu` (Kastel Gagak *U-jo* Okayama), `kura`
  - Tahap 6 (`stage 14`): `pemadam`, `polisi`, `pilot` (tema profesi/kerja selaras Tahap 6)
  - Tahap 7 (`stage 15`): `yukata` (penginapan *ryokan*), `pelukis` (Museum Ohara), `astronot`
  - Tahap 8 (`stage 16`): `bajak-laut`, `kapten`, `harimau` (petualangan laut Seto menuju Kobe)

### 6.3 Usulan 2 Preset Demo Okayama (`src/demo/presets.ts`)

Di `src/demo/presets.ts`, saat ini baru ada `mulaiHiroshima` dan `mulaiKobe` — belum ada preset khusus untuk langsung menguji Kota 3 Okayama. Disarankan menambah 2 preset saat fase integrasi:

1. **`mulaiOkayama`** — Pengguna baru saja lulus Hiroshima (`paw-01`–`paw-36` selesai, 100 kanji N5 di SRS lvl 4, lulus `tiket-okayama`), berdiri di pintu gerbang **`paw-37` (Okayama Tahap 1)** dengan `surat-h9` terbaca. Berguna untuk menguji pengalaman masuk N4 dari awal, kanji N4 pertama (`岡 道 近 遠 乗 降`), dan tema kota Okayama.
2. **`tengahOkayama`** (atau **`siapKeigoOkayama`**) — Pengguna sudah menamatkan `paw-37`–`paw-48` (Tahap 1–6 Okayama, 72 kanji N4 di SRS, `surat-o1`..`surat-o6` terbuka, cerita `k2-u2`..`k2-u12` terbuka), siap masuk **`paw-49`–`paw-50` (Tahap 7 · Bahasa Hormat)** dan menguji kontras *sonkeigo/kenjougo*, lemari kostum Momotaro/Denim, serta persiapan menuju Tes Tiket Kobe.

---

## 7. Rencana Eksekusi Generator & Migrasi

Pembangunan konten dan integrasi kode produksi dibagi menjadi **5 batch terukur** (setiap batch menghasilkan PR kecil yang bisa diaudit `pedoman.py`, `check_cerita.py`, dan visual Playwright):

### Batch 1 — Fondasi Multi-Kota Paw & Generator `paw37`–`paw42` (Tahap 1–3)
- Perluas `pawkit.py` agar mendukung impor lintas kota (`paw36` sebagai `prev` dari `paw37`) dan validasi 0 bentrok kanji terhadap `n5/kanji.py`.
- Tulis `tools/content-generator/paw37.py` s.d. `paw42.py` (Tahap 1–3: `〜んです`, potensial, `ながら/し`, `てある/ておく/てしまう`, volisional/`つもり/てみる`, saran/`かもしれません`; 36 kanji N4 baru).
- Perbarui `chats2.py` (`k2-u1`, `k2-u2`) agar bebas 100% dari referensi Hiroshima.

### Batch 2 — Generator `paw43`–`paw48` (Tahap 4–6)
- Tulis `tools/content-generator/paw43.py` s.d. `paw48.py` (Tahap 4–6: syarat `ば/なら`, tujuan `ように/ために`, `そう/すぎ/やすい`, kabar `そう/らしい/みたい`, pasif, kausatif & izin; 36 kanji N4 baru).
- Verifikasi aturan kontras G9 di `three` & `palm` (`ように` vs `ために`, `そう` tampak vs kabar, pasif vs potensial).

### Batch 3 — Generator `paw49`–`paw52` (Tahap 7–8) + Ujian & Tes Tiket Kobe
- Tulis `tools/content-generator/paw49.py` s.d. `paw52.py` (Tahap 7–8: `かどうか/の/ので`, *sonkeigo*, *kenjougo*, `ところ/ばかり/あいだに`; 24 kanji N4 baru).
- Bangun 8 bank ujian tahap Okayama dan 20 soal Tes Tiket **Okayama → Kobe** (`tiket-kobe`).
- Jalankan `python3 tools/content-generator/tegami/check_cerita.py` dan `letters.py` untuk memastikan 8 cerita + 8 surat Tegami Okayama lolos **0 error**.

### Batch 4 — Integrasi Aplikasi, Migrasi Progres & Preset Demo
- Generalisasi `src/domain/pawMap.ts` dan `src/domain/pawCourse.ts` agar mendukung peta Paw multi-kota (`fukuoka`, `hiroshima`, `okayama`), termasuk pemetaan `stageId` `9..16` ke kostum, lencana, dan surat Tegami.
- Tambahkan tabel migrasi `content/migrations/okayama-v12.json` (`remapOkayama`: `k2-u1..k2-u16` → `paw-37..paw-52`) supaya pengguna lama tidak kehilangan progres atau SRS.
- Perbarui `src/domain/placement.ts` agar pos tes penempatan dapat menawarkan lompatan hingga masuk Okayama untuk pengguna berlevel N4.
- Tambahkan 2 preset demo (`mulaiOkayama`, `tengahOkayama`) di `src/demo/presets.ts`.

### Batch 5 — Produksi Audio Azure TTS & Audit QA Akhir
- Hasilkan audio neural Azure TTS (`ja-JP-NanamiNeural` / `ja-JP-KeitaNeural`) untuk seluruh kalimat baru `paw-37`–`paw-52`, kata kunci, 96 kanji N4 + kata pembawanya, dan dialog obrolan `k2-u1`–`k2-u2` yang diperbarui.
- Jalankan pemeriksaan penuh (`pedoman.py`, `check:content`, `npm run build`, serta audit visual desktop & mobile 390×844 pada peta Okayama, sesi Paw 37, cerita `k2-u2`, dan surat `surat-o1`).
