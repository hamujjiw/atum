# Pemetaan Kurikulum Kota 4: Kobe (N4 Penutup · Menengah Awal) — Paw 53–68

Dokumen ini adalah **blueprint dan pemetaan kurikulum resmi Kota 4 (Kobe · Penutup JLPT N4 & Jembatan Menengah Awal, CEFR A2+–B1 awal)** dalam arsitektur **Paw-System baru** (`paw-53` s.d. `paw-68`, 8 Tahap × 2 Paw = 16 Paw), menyambung langsung dari akhir **Okayama** (`paw-37`–`paw-52`, N4 Bagian 1).

Status: **Blueprint Siap Eksekusi** (branch `ag/kobe-n4-blueprint-kanji`).  
Acuan utama:
- `docs/Pedoman_Kurikulum_atum.md` (aturan G1–G43)
- `docs/Pemetaan_Okayama_N4_atum.md` (48 pola N4 pertama + 96 kanji N4 pertama di `paw-37`–`paw-52` — 0 tumpang tindih)
- `docs/Kurikulum_Kota4_atum.md` (tema hidup warga Kobe: apartemen, sampah, tetangga, paket, klinik, Gunung Rokko, balai warga, siaga bencana, kafe santai, Kitano, dapur bersama, perpisahan)
- `docs/Naskah_Cerita_Kobe_atum.md` (keselarasan narasi 8 obrolan kucing & 8 cerita bergambar Kobe + 8 surat Tegami `surat-k1`..`surat-k8`)
- `tools/content-generator/n5/kanji.py` (100 kanji N5), `tools/content-generator/n4/kanji_okayama.py` (96 kanji N4 Okayama), dan `tools/content-generator/n4/kanji_kobe.py` (96 kanji N4 Kobe)

---

## Ringkasan Eksekutif

| Dimensi | Nilai Target |
| --- | --- |
| Kota & Tingkat | **Kota 4 · Kobe (神戸 · こうべ)** — *Penutup Dasar Lanjut & Menengah Awal* (internal: Penutup JLPT N4 penuh + jembatan N3 sehari-hari / CEFR A2+–B1 awal) |
| Rentang Paw | **`paw-53` sampai `paw-68`** (16 Paw, 8 Tahap, menyambung mulus dari `paw-52` Okayama) |
| Struktur per Paw | 6 langkah (`one`, `two`, `three`, `four`, `palm`, `review`) sesuai `pawkit.py` & `tools/content-generator/n4/common.py` |
| Pola Tata Bahasa Baru | **48 pola baru** (tepat **3 pola/paw**, **0 tumpang tindih** dengan 48 pola Okayama `paw-37`–`paw-52` maupun N5 Fukuoka/Hiroshima) |
| Kosakata Kunci Baru | **±230 kata inti baru** (**14–16 kata/paw** selaras topik warga Kobe di `Kurikulum_Kota4_atum.md` & daftar kosakata N4) |
| Kanji N4 Baru | **96 kanji unik N4 baru** (tepat **6 kanji/paw**, **0 bentrok** dengan 100 kanji N5 `n5/kanji.py` dan **0 bentrok** dengan 96 kanji N4 Okayama; total kumulatif N5+N4 = **292 kanji unik**) |
| Identitas Kota Autentik | **Kobe**: Pelabuhan Kobe & Port Tower (神戸港), Gunung Rokko & pemandangan malam sepuluh juta dolar (六甲山・夜景), kawasan rumah Barat Kitano & baling-baling ayam (北野異人館・風見鶏), Chinatown Nankinmachi (中華街・ぶたまん), toko roti & puding khas Kobe, apartemen dekat pelabuhan, papan edaran tetangga (*kairanban*), latihan siaga bencana. |
| Cerita, Obrolan & Surat | 8 Obrolan Kucing (paw ganjil `paw-53`..`paw-67`), 8 Cerita Bergambar (paw genap `paw-54`..`paw-68`), 8 Surat Tegami (`surat-k1`..`surat-k8`) |
| Ujian Penutup N4 | 8 Ujian Tahap + **Ujian Kelulusan N4 / Penutup Kobe (`ujian-kobe`)** (24 soal tanpa bantuan, lulus ≥85%, menandai tuntasnya 100% kurikulum JLPT N5 + N4) |

---

## 1. Can-do Kota 4: Kobe (G1, G2 — Penutup N4 / CEFR A2+–B1 Awal)

Dirancang mundur (*backward design*, G2): seluruh kompetensi berpijak pada kehidupan nyata sebagai **warga yang tinggal mandiri di Kobe**, bukan sekadar wisatawan.

| No | Bahasa Indonesia | English | Cakupan Tahap |
| --- | --- | --- | --- |
| **K1** | Menceritakan keputusan pribadi, ketetapan, dan kebiasaan sehari-hari, serta mengikuti aturan lingkungan | Describe personal decisions, set rules, and daily habits, and follow neighborhood rules | Tahap 1 (`paw-53`–`paw-54`) |
| **K2** | Menyampaikan harapan kepada orang lain, meneruskan pesan tetangga, menyimpulkan dengan yakin, dan meluruskan salah paham | Express what you want others to do, relay neighbors' messages, deduce confidently, and clear up misunderstandings | Tahap 2 (`paw-55`–`paw-56`) |
| **K3** | Menjelaskan tindakan selagi sempat, keadaan yang dibiarkan, serta menyampaikan gejala dan kebiasaan kepada dokter di klinik | Talk about doing things while you can, states left as-is, and describe symptoms and habits to a clinic doctor | Tahap 3 (`paw-57`–`paw-58`) |
| **K4** | Membandingkan derajat perubahan (*makin… makin…*) dan menjelaskan awal, kelanjutan, akhir, serta arah perubahan kejadian | Compare degrees of change ("the more… the more…") and describe starts, continuation, endings, and ongoing shifts | Tahap 4 (`paw-59`–`paw-60`) |
| **K5** | Membahas pengumuman balai warga dengan merujuk sumber, menyebut sebab baik/buruk, serta kejadian yang hampir menimpa | Discuss community notices citing sources, state positive/negative causes, and describe near-misses | Tahap 5 (`paw-61`–`paw-62`) |
| **K6** | Menjelaskan langkah darurat dan hal yang seharusnya dilakukan, serta menceritakan hal yang terpaksa dilakukan atau baru hendak dikerjakan | Explain emergency procedures and obligations, and recount things you were made to do or were just about to do | Tahap 6 (`paw-63`–`paw-64`) |
| **K7** | Mengobrol santai dengan kontraksi lisan alami, mengutip obrolan teman, memastikan ingatan, dan menggambarkan sifat atau perasaan orang lain | Chat casually with natural spoken contractions, quote friends, check memory, and describe traits or others' feelings | Tahap 7 (`paw-65`–`paw-66`) |
| **K8** | Mengatur giliran dan titipan sekalian, mengungkapkan penyesalan atau rasa kontras (*padahal*), memakai bahasa hormat formal tingkat lanjut, serta membaca seluruh 292 kanji N5+N4 | Coordinate swaps and errands, express regret or contrast ("even though"), handle extended polite speech, and read all 292 N5+N4 kanji | Tahap 8 & Lintas Tahap (`paw-53`–`paw-68`) |

> **Catatan bebas tumpang tindih dengan Okayama (`paw-37`–`paw-52`):**  
> Seluruh 48 pola inti Okayama (`〜んです/んですが`, potensial, `〜ながら`, `〜し〜し`, `〜てある/ておく/てしまう`, volisional `〜よう/つもり/てみる`, `〜たほうがいい/ないほうがいい/でしょう/かも`, `〜ば/ばいい/なら`, `〜ように/ようになる/ために/のに(kegunaan)`, `〜そう(tampak)/すぎる/やすい・にくい`, `〜そう(kabar)/らしい(dugaan)/よう・みたい`, pasif, kausatif `〜させる/させてください`, `〜か/かどうか`, nominalisasi `の`, `〜ので`, *sonkeigo* inti `いらっしゃる・召し上がる・おっしゃる・ご覧になる・お〜ください・お〜になる`, *kenjougo* inti `まいる・おる・いたす・申す・お〜します・ていただけませんか`, serta `〜ところ/たばかり/あいだに`) **tidak diajarkan ulang sebagai pola baru** di Kobe.  
> Di Kobe, pola-pola tersebut hadir sebagai fondasi retensi dan **dituntaskan** oleh 48 pola baru penutup N4 & menengah awal (misalnya `〜ことにする/ことになる`, `〜ようにする`, `〜てほしい`, `〜はずだ/わけだ`, `〜まま/っぱなし`, `〜ずに/てばかり`, `〜ば〜ほど`, `〜始める/続ける/終わる/出す`, `〜てくる/ていく`, `〜について/によると/によって`, `〜おかげで/せいで`, `〜ところだった`, `〜場合は/べきだ`, kausatif-pasif `〜させられる`, `〜ようとする`, kontraksi lisan `ちゃう/とく/てる/なきゃ/って/っけ`, `〜みたいな/らしい(khas)/っぽい/たがる`, `〜かわりに/たびに/ついでに`, `〜ばよかった/のに(padahal)`, serta *keigo* terapan warga & pamitan seperti `ご〜いただく・お〜いただく` bila relevan di ulasan).

---

## 2. Arsitektur Kota 4, Pemetaan ID & Kepatuhan Pedoman G1–G43

### 2.1 Struktur 8 Tahap × 2 Paw = 16 Paw (`paw-53`–`paw-68`)

Melanjutkan peta multi-kota `PAW_CITY_RANGES = { fukuoka: [1, 18], hiroshima: [19, 36], okayama: [37, 52], kobe: [53, 68] }`:
- Setiap Paw memakai struktur **6 langkah standar `pawkit.py` / `n4/common.py`**:
  1. **`one`** (Jari 1): Pengenalan kelompok kata 1 (5–6 kata) + Pola 1 + 3 kanji pembawa pertama + latihan dengar, baca, *carrier*, tulis terpandu, *match*.
  2. **`two`** (Jari 2): Pengenalan kelompok kata 2 (5–6 kata) + Pola 2 + 3 kanji pembawa kedua + latihan kontras & tulis.
  3. **`three`** (Jari 3): Pengenalan kelompok kata 3 (3–4 kata) + Pola 3 + **latihan kontras eksplisit G9** untuk pasangan yang rawan tertukar (mis. `ことにする` vs `ことになる`, `はず` vs `わけ`, `まま` vs `っぱなし`, `おかげで` vs `せいで`, kausatif vs kausatif-pasif, `のに` kontras vs `のに` kegunaan Okayama).
  4. **`four`** (Jari 4): **Praktik Situasi Autentik Kobe** (dialog/tugas komunikasi G5 tanpa beban kata baru berlebih).
  5. **`palm`** (Telapak / Evaluasi Paw): Tantangan campuran tanpa bantuan + 20–30% review dari 1–2 Paw sebelumnya (G15, G16, G19).
  6. **`review`** (Ulang Esok Hari / *Next-day Spaced Review*): Retensi aktif kalimat kunci, 6 kanji Paw, dan kontras pola (G17).

- **Kepatuhan Pedoman G1–G43:**
  - **G7 & G10**: Maksimal 1 pola utama per langkah `one`/`two`/`three` (3 pola/paw); sesi perkenalan pola membatasi maksimal 2 kata baru sekaligus per kartu pola.
  - **G15 & G16**: Setiap kata baru mendapat target 8–12 pertemuan lintas langkah, obrolan, cerita, dan SRS; tidak pernah melebihi 4 soal per kata dalam satu sesi.
  - **G31–G38**: Tepat **6 kanji baru per Paw** (3 di `one`, 3 di `two`), selalu dikenalkan lewat **kata pembawa (*carrier*)** yang seluruh kanji penyusunnya sudah dikenal sampai Paw tersebut (kumulatif N5 + Okayama + Kobe). 0 kanji tampil tanpa kartu.

### 2.2 Tabel Penyelarasan Tahap, Unit Lama (`kota4/`), Obrolan, Cerita & Surat

| Tahap Kobe | ID Tahap | Paw Baru | Unit Acuan (`Kurikulum_Kota4`) | Ujian Tahap | Obrolan (Paw Ganjil) | Cerita (Paw Genap) | Surat Tegami (Setelah Ujian) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Tahap 1** · Pindahan & Aturan | `stage 22` | `paw-53`, `paw-54` | `k4-u1`, `k4-u2` | `tahap-22-ujian` | `paw-53`: Hari pertama di apartemen Kobe | `paw-54`: Aturan sampah & nenek sebelah | `surat-k1` (Atum) |
| **Tahap 2** · Tetangga & Paket | `stage 23` | `paw-55`, `paw-56` | `k4-u3`, `k4-u4` | `tahap-23-ujian` | `paw-55`: Menitip paket & cucian ke tetangga | `paw-56`: Paket Miko salah nomor kamar | `surat-k2` (Miko) |
| **Tahap 3** · Sakit & Sehat | `stage 24` | `paw-57`, `paw-58` | `k4-u5`, `k4-u6` | `tahap-24-ujian` | `paw-57`: AC nyala semalaman & sarapan hangat | `paw-58`: Masuk angin & ke klinik bersama Ace | `surat-k3` (Ace) |
| **Tahap 4** · Gunung Rokko & Cuaca | `stage 25` | `paw-59`, `paw-60` | `k4-u7`, `k4-u8` | `tahap-25-ujian` | `paw-59`: Mendaki Rokko & pemandangan malam | `paw-60`: Hujan badai & pelangi di pelabuhan | `surat-k4` (Mochi) |
| **Tahap 5** · Balai Warga & Sebab | `stage 26` | `paw-61`, `paw-62` | `k4-u9`, `k4-u10` | `tahap-26-ujian` | `paw-61`: Papan pengumuman festival warga | `paw-62`: Atum hampir ketinggalan kereta | `surat-k5` (Atum) |
| **Tahap 6** · Siaga & Kerja Bakti | `stage 27` | `paw-63`, `paw-64` | `k4-u11`, `k4-u12` | `tahap-27-ujian` | `paw-63`: Latihan siaga bencana di sekolah | `paw-64`: Minggu kerja bakti cabut rumput | `surat-k6` (Miko) |
| **Tahap 7** · Santai & Kitano | `stage 28` | `paw-65`, `paw-66` | `k4-u13`, `k4-u14` | `tahap-28-ujian` | `paw-65`: Ngobrol santai di kafe & Chinatown | `paw-66`: Jalan-jalan rumah Barat Kitano | `surat-k7` (Ace) |
| **Tahap 8** · Dapur & Perpisahan | `stage 29` | `paw-67`, `paw-68` | `k4-u15`, `k4-u16` | `tahap-29-ujian` | `paw-67`: Giliran masak nabe resep nenek | `paw-68`: Pesta perpisahan & pamit di stasiun | `surat-k8` (Bersama) |

---

## 3. Pemetaan Detail per Tahap & Paw (`paw-53` s.d. `paw-68`)

Seluruh **48 pola** diverifikasi **0 tumpang tindih** dengan `docs/Pemetaan_Okayama_N4_atum.md` (48 pola `paw-37`–`paw-52`), dan seluruh **96 kanji** diverifikasi secara terprogram terhadap `n5/kanji.py` (100 kanji) dan `kanji_okayama.py` (96 kanji): **0 bentrok, 0 duplikasi**.

---

### Tahap 1 · Pindahan & Aturan (*Moving In & House Rules*) — `stage 22` · Can-do K1

#### `paw-53` (← `k4-u1`) · Mulai Tinggal di Kobe (*Settling In*)
- **Can-do Paw:** Menceritakan keputusan pribadi, ketetapan yang sudah diputuskan (kontrak/pindahan), dan kebiasaan rutin yang kamu pilih sendiri.
- **Situasi Konteks Kobe:** Hari pertama pindah ke apartemen dekat **Pelabuhan Kobe (神戸港)**; teman datang membantu menata perabot, mengurus kontrak agen properti, dan melapor alamat baru di kantor kecamatan.
- **Pola Tata Bahasa (3):**
  1. `koto-ni-suru` — `V(kamus/ない)ことにします・ことにしました` (keputusan pribadi: memutuskan untuk ~ / tidak ~)
  2. `koto-ni-naru` — `V(kamus/ない)ことになります・ことになりました` (ketetapan dari luar/situasi: jadinya ~ / telah diputuskan ~)
  3. `koto-ni-shiteiru` — `V(kamus/ない)ことにしています` (kebiasaan rutin yang dijaga sendiri: saya membiasakan diri ~)
- **6 Langkah:**
  - `one` (*Memutuskan pindah*): Kata pindahan & tempat tinggal + `koto-ni-suru` + kanji `住`, `家`, `部`.
  - `two` (*Jadinya tinggal di sini*): Kata kontrak & lingkungan baru + `koto-ni-naru` + kanji `屋`, `建`, `町`.
  - `three` (*Membiasakan diri & kontras G9*): `koto-ni-shiteiru` + kontras eksplisit `ことにしました` (keputusan sendiri) vs `ことになりました` (ketetapan luar).
  - `four` (*Praktik: Hari pertama di apartemen Kobe*): Menyapa tetangga baru (`つまらないものですが`, `これからよろしくお願いします`) dan bercerita soal keputusan pindah.
  - `palm` (*Tantangan Paw 53*): Campuran + 20% review akhir Okayama (`〜たばかり`, `〜ところ`).
  - `review` (*Ulang Esok Hari*): Retensi 3 pola `こと` & 6 kanji.
- **Kosakata Kunci Baru (16 kata):**
  `ひっこします` (pindah rumah), `アパート` (apartemen), `やちん` (uang sewa), `けいやく` (kontrak), `くやくしょ` (kantor kecamatan), `じゅうしょ` (alamat), `きんじょ` (lingkungan sekitar), `かぐ` (perabot), `ひとりぐらし` (tinggal sendiri), `さがします` (mencari), `ふどうさんや` (agen properti), `建物・たてもの` (bangunan), `いよいよ` (akhirnya tiba saatnya), `らく` (nyaman/ringan), `これからよろしく` (mohon kerja samanya mulai sekarang), `つまらないものですが` (ini cuma sedikit oleh-oleh).
- **Kanji N4 Baru (6):**
  `住` (住む・すむ), `家` (家・いえ), `部` (部屋・へや), `屋` (部屋・へや), `建` (建物・たてもの), `町` (町・まち).

#### `paw-54` (← `k4-u2`) · Aturan Sampah & Lingkungan (*Neighborhood Rules*)
- **Can-do Paw:** Menjelaskan upaya menjaga kebiasaan baik, meminta orang lain mengusahakan sesuatu dengan halus, dan menyebut aturan lingkungan yang berlaku.
- **Situasi Konteks Kobe:** **Atum menginap** di apartemen barumu; nenek tetangga sebelah mengantar papan edaran (*kairanban*) dan menjelaskan aturan pemilahan sampah Kobe (sampah bakar, daur ulang, botol, kaleng) serta etika tenang malam hari.
- **Pola Tata Bahasa (3):**
  1. `you-ni-shiteiru` — `V(kamus/ない)ようにしています` (berusaha menjaga kebiasaan agar ~ / tidak ~)
  2. `you-ni-shite-kudasai` — `V(kamus/ない)ようにしてください` (tolong usahakan supaya ~ / jangan sampai ~)
  3. `koto-ni-natteiru` — `V(kamus/ない)ことになっています` (sudah menjadi aturan/jadwal tetap bahwa ~)
- **6 Langkah:**
  - `one` (*Berusaha menjaga aturan*): Kata sampah & tempat umum + `you-ni-shiteiru` + kanji `所`, `地`, `場`.
  - `two` (*Tolong usahakan & aturan warga*): Kata pemilahan sampah & ketertiban + `you-ni-shite-kudasai` & `koto-ni-natteiru` + kanji `公`, `捨`, `守`.
  - `three` (*Kontras kebiasaan vs aturan G9*): `ことにしています` (keputusan tegas) vs `ようにしています` (upaya bertahap) vs `ことになっています` (aturan umum).
  - `four` (*Praktik: Papan edaran & hari buang sampah*): Menjelaskan ke Atum hari buang sampah bakar dan aturan tidak berisik malam hari.
  - `palm` (*Tantangan Paw 54*): Campuran + review `paw-53`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola aturan/upaya & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `ごみ` (sampah), `もえるごみ` (sampah yang bisa dibakar), `しげんごみ` (sampah daur ulang), `びん` (botol kaca), `かん` (kaleng), `ルール` (aturan), `かいらんばん` (papan edaran tetangga), `すてます` (membuang), `まもります` (mematuhi/menjaga), `わけます` (memilah/membagi), `ちゅうい` (peringatan/perhatian), `ごみぶくろ` (kantong sampah), `場所・ばしょ` (tempat/lokasi), `地下・ちか` (bawah tanah), `公園・こうえん` (taman umum).
- **Kanji N4 Baru (6):**
  `所` (住所・じゅうしょ), `地` (地下・ちか), `場` (場所・ばしょ), `公` (公園・こうえん), `捨` (捨てる・すてる), `守` (守る・まもる).

---

### Tahap 2 · Tetangga & Paket (*Neighbors & Deliveries*) — `stage 23` · Can-do K2

#### `paw-55` (← `k4-u3`) · Tolong, Ya (*Requests & Relaying Messages*)
- **Can-do Paw:** Menyampaikan harapan kepada orang lain agar melakukan atau tidak melakukan sesuatu, serta meneruskan pesan/permintaan dari orang lain.
- **Situasi Konteks Kobe:** Menitipkan paket kurir ke tetangga lantai atas saat rumah kosong, meminjam/mengembalikan barang, dan meminta tolong cucian di balkon diangkat kalau hujan turun.
- **Pola Tata Bahasa (3):**
  1. `te-hoshii` — `NにVてほしいです・Vないでほしいです` (berharap orang lain melakukan / tidak melakukan sesuatu)
  2. `te-moraitai` — `NにVてもらいたいです・Vてもらいたいんですが` (ingin orang lain membantu melakukan sesuatu dengan nada lebih halus)
  3. `you-ni-iwareta` — `V(kamus/ない)ように言われました・頼まれました・伝えます` (menyampaikan/melaporkan perintah atau permintaan tidak langsung)
- **6 Langkah:**
  - `one` (*Berharap tolong lakukan / jangan*): Kata pinjam-meminjam & paket + `te-hoshii` + kanji `貸`, `借`, `返`.
  - `two` (*Minta tolong halus & titip pesan*): Kata tetangga & balkon + `te-moraitai` & `you-ni-iwareta` + kanji `伝`, `隣`, `親`.
  - `three` (*Kontras keinginan diri vs harapan ke orang lain G9*): `〜たい` (saya ingin melakukan) vs `〜てほしい / 〜てもらいたい` (saya ingin kamu melakukan).
  - `four` (*Praktik: Obrolan di lorong apartemen*): Menitip paket & berterima kasih dengan ungkapan `おたがいさまです`.
  - `palm` (*Tantangan Paw 55*): Campuran + review `paw-53`–`paw-54`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola harapan/pesan & 6 kanji.
- **Kosakata Kunci Baru (14 kata):**
  `るす` (tidak di rumah/kosong), `たくはいびん` (paket kurir), `おすそわけ` (berbagi makanan dengan tetangga), `ベランダ` (balkon), `せんたくもの` (cucian), `ちゅうしゃじょう` (tempat parkir), `うるさい` (berisik), `あずかります` (menitipkan/menjaga sementara), `つたえます` (menyampaikan pesan), `貸す・かす` (meminjamkan), `借りる・かりる` (meminjam), `返す・かえす` (mengembalikan), `わざわざ` (repot-repot/sengaja), `おたがいさま` (sama-sama saling membantu).
- **Kanji N4 Baru (6):**
  `貸` (貸す・かす), `借` (借りる・かりる), `返` (返す・かえす), `伝` (伝える・つたえる), `隣` (隣・となり), `親` (親・おや).

#### `paw-56` (← `k4-u4`) · Pasti Begitu & Bukan Berarti (*Deduction & Clarification*)
- **Can-do Paw:** Menyimpulkan sesuatu berdasarkan bukti atau jadwal yang jelas, menyatakan hal yang mustahil, dan meluruskan salah paham.
- **Situasi Konteks Kobe:** **Kotak oleh-oleh kiriman Miko** tidak kunjung datang karena salah tulis nomor kamar; nenek sebelah membawakan slip ketidakhadiran (*fuzaihyou*) dari kotak pos dan kamu mengambil paket di kantor pos.
- **Pola Tata Bahasa (3):**
  1. `hazu-da` — `(biasa/Nの)はずです` (seharusnya / pasti berdasarkan alasan logis)
  2. `hazu-ga-nai` — `(biasa/Nの)はずがありません` (tidak mungkin / mustahil secara logis)
  3. `wake-da` — `(biasa/Nな)わけです` & `〜わけではありません` (pantas saja / kesimpulan alami; bukan berarti ~)
- **6 Langkah:**
  - `one` (*Seharusnya hari ini sampai*): Kata kantor pos & pengiriman + `hazu-da` + kanji `荷`, `遅`, `違`.
  - `two` (*Tidak mungkin & bukan berarti*): Kata konfirmasi & kepastian + `hazu-ga-nai` & `wake-da` + kanji `必`, `思`, `方`.
  - `three` (*Kontras dugaan & kesimpulan G9*): `はずだ` (ekspektasi berdasar fakta) vs `わけだ` (kesimpulan "pantas saja") vs `かもしれない` (Okayama).
  - `four` (*Praktik: Mengambil paket Miko di kantor pos*): Mengecek slip paket, meluruskan nomor kamar yang tertukar, dan merespons `どうりで`.
  - `palm` (*Tantangan Paw 56*): Campuran + review `paw-54`–`paw-55`.
  - `review` (*Ulang Esok Hari*): Retensi `はず / わけ` & 6 kanji.
- **Kosakata Kunci Baru (14 kata):**
  `ゆうびんきょく` (kantor pos), `ふざいひょう` (slip pemberitahuan paket), `ポスト` (kotak pos), `はいたつ` (pengantaran), `へんじ` (balasan), `たしか` (kalau tidak salah), `どうりで` (pantas saja), `べつに` (tidak juga/biasa saja), `かならず` (pasti/selalu), `いがい` (tak terduga), `ひょうじ` (tampilan/tulisan), `ふつう` (biasa), `遅れる・おくれる` (terlambat), `作り方・つくりかた` (cara membuat).
- **Kanji N4 Baru (6):**
  `荷` (荷物・にもつ), `遅` (遅れる・おくれる), `違` (間違える・まちがえる), `必` (必ず・かならず), `思` (思う・おもう), `方` (作り方・つくりかた).

---

### Tahap 3 · Sakit & Sehat (*Stay Warm & At the Clinic*) — `stage 24` · Can-do K3

#### `paw-57` (← `k4-u5`) · Selagi Masih & Dibiarkan (*While Still & Left As-Is*)
- **Can-do Paw:** Menyatakan tindakan yang dilakukan selagi keadaan masih cocok/sebelum berubah, serta menjelaskan benda atau keadaan yang dibiarkan begitu saja.
- **Situasi Konteks Kobe:** Teman menginap di apartemen; kamu tidur dengan AC menyala semalaman hingga kurang tidur, lalu sarapan selagi sup masih hangat dan menjemur futon selagi cuaca cerah.
- **Pola Tata Bahasa (3):**
  1. `uchi-ni` — `A/Nの/Vているうちに` & `Vないうちに` (selagi masih ~ / sebelum telanjur ~)
  2. `mama` — `Vた/Vない/A/Nのまま` (tetap dalam keadaan ~ tanpa diubah)
  3. `ppanashi` — `V(pangkal ます)っぱなしです` (dibiarkan menyala/terbuka terus dengan nuansa teledor)
- **6 Langkah:**
  - `one` (*Selagi hangat & sebelum dingin*): Kata suhu & kamar + `uchi-ni` + kanji `冷`, `温`, `消`.
  - `two` (*Dibiarkan nyala semalaman*): Kata tidur & perlengkapan kamar + `mama` & `ppanashi` + kanji `寝`, `窓`, `昼`.
  - `three` (*Kontras keadaan dibiarkan G9*): `〜たまま` (netral/deskriptif) vs `〜っぱなし` (teledor/mengganggu) vs `〜あいだに` (Okayama).
  - `four` (*Praktik: Pagi bersama teman yang menginap*): Menegur AC yang lupa dimatikan, mengajak makan selagi hangat, dan menjemur futon siang hari.
  - `palm` (*Tantangan Paw 57*): Campuran + review `paw-55`–`paw-56`.
  - `review` (*Ulang Esok Hari*): Retensi `うちに / まま / っぱなし` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `ストーブ` (penghangat ruangan), `もうふ` (selimut), `まくら` (bantal), `ゆか` (lantai), `さめます` (mendingin — makanan/minuman), `ひえます` (menjadi dingin — badan/udara), `つけます` (menyalakan), `消す・けす` (mematikan), `よなか` (tengah malam), `ゆうべ` (tadi malam), `ねぶそく` (kurang tidur), `ぐっすり` (tidur nyenyak), `わかい` (muda), `温かい・あたたかい` (hangat), `冷たい・つめたい` (dingin disentuh).
- **Kanji N4 Baru (6):**
  `冷` (冷たい・つめたい), `温` (温かい・あたたかい), `消` (消す・けす), `寝` (寝る・ねる), `窓` (窓・まど), `昼` (昼・ひる).

#### `paw-58` (← `k4-u6`) · Di Klinik Kobe (*At the Clinic*)
- **Can-do Paw:** Menjelaskan gejala yang kadang-kadang muncul, kebiasaan berlebihan, dan tindakan yang dilakukan tanpa melakukan hal lain di hadapan dokter.
- **Situasi Konteks Kobe:** Kucingmu masuk angin setelah lupa mematikan AC; **Ace mengantar ke klinik** dekat apartemen, menjalani pemeriksaan tanpa suntikan, mengambil resep obat, lalu Ace memasak bubur.
- **Pola Tata Bahasa (3):**
  1. `koto-ga-aru-freq` — `V(kamus/ない)ことがあります` (kadang-kadang terjadi / sesekali ~ — bedakan dengan `Vたことがある` N5!)
  2. `te-bakari-iru` — `Vてばかりいます` & `Nばかり` (melulu / terus-terusan hanya melakukan satu hal — bedakan dengan `Vたばかり` Okayama!)
  3. `zuni-naide` — `Vずに` (bentuk tulis/rapi: tanpa ~) & `Vないで` (bentuk percakapan: tanpa ~)
- **6 Langkah:**
  - `one` (*Kadang-kadang batuk & pusing*): Kata gejala klinik + `koto-ga-aru-freq` + kanji `医`, `者`, `痛`.
  - `two` (*Terus-terusan & tanpa sarapan*): Kata pemeriksaan & obat + `te-bakari-iru` & `zuni-naide` + kanji `悪`, `元`, `心`.
  - `three` (*Kontras krusial N5/N4 G9*): `Vたことがある` (pernah) vs `Vることがある` (kadang-kadang); `Vたばかり` (baru saja) vs `Vてばかりいる` (melulu).
  - `four` (*Praktik: Konsultasi dokter di klinik*): Menjelaskan gejala pusing/mual yang datang tanpa sarapan dan menerima ucapan `おだいじに`.
  - `palm` (*Tantangan Paw 58*): Campuran + review `paw-56`–`paw-57`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola klinik & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `ぐあい` (kondisi badan), `はなみず` (ingus/pilek), `ずつう` (sakit kepala), `はきけ` (mual), `めまい` (pusing berkunang), `しょほうせん` (resep dokter), `マスク` (masker), `ちゅうしゃ` (suntikan), `ほとんど` (hampir seluruhnya/jarang sekali), `たまに` (sesekali), `ときどき` (kadang-kadang), `医者・いしゃ` (dokter), `痛い・いたい` (sakit/nyeri), `悪い・わるい` (buruk/tidak enak), `おだいじに` (semoga lekas sembuh).
- **Kanji N4 Baru (6):**
  `医` (医者・いしゃ), `者` (医者・いしゃ), `痛` (痛い・いたい), `悪` (悪い・わるい), `元` (元気・げんき), `心` (心・こころ).

---

### Tahap 4 · Gunung Rokko & Cuaca (*Mt. Rokko & Changing Skies*) — `stage 25` · Can-do K4

#### `paw-59` (← `k4-u7`) · Makin Tinggi ke Rokko (*The Higher You Climb*)
- **Can-do Paw:** Menyatakan perbandingan bertingkat (*makin… makin…*), perbandingan tingkat tertinggi ("tidak ada yang se-~ ini"), dan perkiraan kadar/derajat.
- **Situasi Konteks Kobe:** Mendaki **Gunung Rokko (六甲山)** bersama teman — tanjakan terasa makin berat makin ke atas, udara makin sejuk, hingga mencapai puncak dan menikmati **pemandangan malam Kobe** dan pelabuhan.
- **Pola Tata Bahasa (3):**
  1. `ba-hodo` — `VばVほど / AければAいほど` (makin ~, makin ~)
  2. `hodo-nai` — `Nほど〜ない` (tidak ada yang se-~ N / tidak se-~ N)
  3. `hodo-kurai-deg` — `V(biasa)/Nほど・くらい・ぐらい` (sebesar/sampai-sampai — menyatakan derajat ekstrim)
- **6 Langkah:**
  - `one` (*Makin naik makin sejuk*): Kata Gunung Rokko & pelabuhan + `ba-hodo` + kanji `海`, `港`, `景`.
  - `two` (*Tidak ada seindah pemandangan malam Kobe*): Kata perbandingan & stamina + `hodo-nai` & `hodo-kurai-deg` + kanji `色`, `登`, `寒`.
  - `three` (*Kontras perbandingan G9*): `〜より〜のほうが` (N5) vs `〜ほど〜ない` (Kobe) & `くらい` (perkiraan ringan) vs `ほど` (derajat tinggi).
  - `four` (*Praktik: Di puncak Gunung Rokko*): Mengagumi pemandangan malam pelabuhan Kobe & beristirahat (`おつかれさま`).
  - `palm` (*Tantangan Paw 59*): Campuran + review `paw-57`–`paw-58`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola `ほど` & 6 kanji.
- **Kosakata Kunci Baru (14 kata):**
  `やけい` (pemandangan malam), `ロープウェー` (kereta gantung), `ちょうじょう` (puncak gunung), `ハイキング` (mendaki santai), `すずしい` (sejuk), `きつい` (berat/melelahkan), `さか` (tanjakan/lereng), `いき` (napas), `くうき` (udara), `くらべます` (membandingkan), `ずっと` (jauh lebih/terus-menerus), `港・みなと` (pelabuhan), `登る・のぼる` (mendaki), `おつかれさま` (capek ya / terima kasih kerja kerasnya).
- **Kanji N4 Baru (6):**
  `海` (海・うみ), `港` (港・みなと), `景` (景色・けしき), `色` (景色・けしき), `登` (登る・のぼる), `寒` (寒い・さむい).

#### `paw-60` (← `k4-u8`) · Mulai, Terus & Berubah (*Starts, Continuation & Change*)
- **Can-do Paw:** Menyatakan tindakan yang mulai, terus berlangsung, selesai, atau terjadi tiba-tiba, serta menjelaskan arah perubahan keadaan dari dulu hingga kini maupun ke depan.
- **Situasi Konteks Kobe:** Jalan-jalan dekat pelabuhan bersama **Mochi**; tiba-tiba turun hujan badai dan petir yang membuat Mochi ketakutan, lalu hujan reda dan pelangi membentang di atas Pelabuhan Kobe.
- **Pola Tata Bahasa (3):**
  1. `hajimeru-tsuzukeru-owaru` — `V(pangkal ます)始める・続ける・終わる` (mulai ~ / terus ~ / selesai ~)
  2. `dasu-aspect` — `V(pangkal ます)出す` (tiba-tiba mulai ~ — hujan turun mendadak, tertawa tiba-tiba)
  3. `te-kuru-te-iku` — `Vてくる` (perubahan dari dulu sampai sekarang / mulai terasa) & `Vていく` (perubahan mulai sekarang ke depan)
- **6 Langkah:**
  - `one` (*Mulai, terus, selesai*): Kata perubahan cuaca + `hajimeru-tsuzukeru-owaru` + kanji `暑`, `続`, `変`.
  - `two` (*Tiba-tiba hujan & makin gelap*): Kata badai & langit + `dasu-aspect` & `te-kuru-te-iku` + kanji `動`, `暗`, `止`.
  - `three` (*Kontras aspek G9*): `〜始める` (mulai terencana/bertahap) vs `〜出す` (mendadak/tak terduga); `〜てくる` vs `〜ていく`.
  - `four` (*Praktik: Berteduh bersama Mochi di dekat pelabuhan*): Menenangkan Mochi saat petir, mengamati langit berangsur cerah, dan melihat pelangi.
  - `palm` (*Tantangan Paw 60*): Campuran + review `paw-58`–`paw-59`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola aspek/perubahan & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `あらし` (badai), `にじ` (pelangi), `へります` (berkurang), `ひろがります` (meluas/membentang), `やみます` (reda — hujan/angin), `つづけます` (melanjutkan), `かわります` (berubah), `うごきます` (bergerak), `だんだん` (berangsur-angsur), `どんどん` (makin cepat/pesat), `きゅうに` (tiba-tiba), `ようやく` (akhirnya setelah lama), `まだまだ` (masih belum/masih jauh), `暑い・あつい` (panas udara), `暗い・くらい` (gelap).
- **Kanji N4 Baru (6):**
  `暑` (暑い・あつい), `続` (続ける・つづける), `変` (変わる・かわる), `動` (動く・うごく), `暗` (暗い・くらい), `止` (止む・やむ).

---

### Tahap 5 · Balai Warga & Sebab Akibat (*Community Board & Causes*) — `stage 26` · Can-do K5

#### `paw-61` (← `k4-u9`) · Tentang Pengumuman Warga (*About, According To & Depending On*)
- **Can-do Paw:** Membicarakan suatu topik secara terstruktur, merujuk sumber informasi resmi, menyebut perbedaan menurut kondisi/wilayah, dan menyebut peran/status.
- **Situasi Konteks Kobe:** Membaca papan pengumuman balai warga bersama tetangga baru: jadwal festival lingkungan, penjelasan isi acara, biaya partisipasi, batas pendaftaran, serta peran relawan.
- **Pola Tata Bahasa (3):**
  1. `ni-tsuite` — `Nについて` & `NについてのN` (mengenai / tentang ~)
  2. `ni-yoruto` — `Nによると〜そうです・とのことです` (menurut sumber ~, katanya ~)
  3. `ni-yotte-toshite` — `Nによって` (tergantung pada / berbeda menurut ~) & `Nとして` (sebagai — peran/kapasitas)
- **6 Langkah:**
  - `one` (*Tentang acara & menurut papan pengumuman*): Kata balai warga & brosur + `ni-tsuite` & `ni-yoruto` + kanji `案`, `内`, `定`.
  - `two` (*Berbeda menurut wilayah & sebagai relawan*): Kata partisipasi & pendaftaran + `ni-yotte-toshite` + kanji `説`, `明`, `集`.
  - `three` (*Kontras penanda topik & sumber G9*): `について` (topik) vs `によると` (sumber) vs `によって` (variasi/bergantung).
  - `four` (*Praktik: Di depan papan pengumuman balai warga*): Mengajak sesama warga baru mendaftar festival sebagai relawan sebelum tenggat.
  - `palm` (*Tantangan Paw 61*): Campuran + review `paw-59`–`paw-60`.
  - `review` (*Ulang Esok Hari*): Retensi 3 pola frasa `に〜` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `おしらせ` (pengumuman), `けいじばん` (papan pengumuman), `ちいき` (wilayah/kawasan), `じちかい` (perkumpulan warga/RT), `ないよう` (isi/konten), `さんかします` (ikut serta), `ボランティア` (relawan), `ちらし` (selebaran/brosur), `さんかひ` (biaya partisipasi), `しめきり` (batas akhir pendaftaran), `それぞれ` (masing-masing), `案内・あんない` (panduan/informasi), `予定・よてい` (jadwal), `説明・せつめい` (penjelasan), `集まる・あつまる` (berkumpul).
- **Kanji N4 Baru (6):**
  `案` (案内・あんない), `内` (案内・あんない), `定` (予定・よてい), `説` (説明・せつめい), `明` (説明・せつめい), `集` (集まる・あつまる).

#### `paw-62` (← `k4-u10`) · Berkat, Gara-gara & Hampir (*Thanks To, Because Of & Almost*)
- **Can-do Paw:** Mengungkapkan sebab yang membawa hasil baik (*berkat*), sebab yang membawa hasil buruk (*gara-gara*), dan kejadian buruk yang nyaris terjadi.
- **Situasi Konteks Kobe:** **Atum hampir ketinggalan Shinkansen pulang** — bangun kesiangan, jalan licin, macet gara-gara kecelakaan di persimpangan, tapi akhirnya sempat tepat waktu berkat payung pinjaman nenek dan bantuanmu.
- **Pola Tata Bahasa (3):**
  1. `okagede` — `(biasa/Nの)おかげで` (berkat ~ — sebab untuk hasil positif/syukur)
  2. `seide` — `(biasa/Nの)せいで・せいだ` (gara-gara ~ — sebab untuk hasil negatif/keluhan)
  3. `tokoro-datta` — `もう少しでV(kamus)ところでした` (hampir saja ~ — nyaris terjadi tapi tidak jadi; kontras dengan `〜ところ` Okayama)
- **6 Langkah:**
  - `one` (*Berkat & gara-gara*): Kata lalu lintas & waktu + `okagede` & `seide` + kanji `事`, `故`, `合`.
  - `two` (*Hampir saja ketinggalan kereta!*): Kata insiden jalan & lega + `tokoro-datta` + kanji `転`, `自`, `走`.
  - `three` (*Kontras sebab-akibat G9*): `おかげで` (positif) vs `せいで` (negatif) vs `ので` (netral sopan, Okayama) + `もう少しで〜ところだった`.
  - `four` (*Praktik: Mengejar kereta di Stasiun Sannomiya/Shin-Kobe*): Cerita nyaris tertinggal kereta dan merasa lega (`たすかった`, `ほっとした`).
  - `palm` (*Tantangan Paw 62*): Campuran + review `paw-60`–`paw-61`.
  - `review` (*Ulang Esok Hari*): Retensi `おかげで / せいで / ところだった` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `じこ` (kecelakaan), `じゅうたい` (kemacetan), `おうだんほどう` (zebra cross), `のりおくれます` (ketinggalan kendaraan), `ぶつかります` (menabrak/bertabrakan), `すべります` (terpeleset/licin), `あぶなく` (hampir/nyaris), `ぎりぎり` (mepet/nyaris pas), `ねぼう` (kesiangan), `たすかった` (untunglah/tertolong), `ほっと` (lega), `間に合う・まにあう` (sempat/tepat waktu), `自転車・じてんしゃ` (sepeda), `走る・はしる` (berlari), `もう少しで` (sedikit lagi/hampir saja).
- **Kanji N4 Baru (6):**
  `事` (事故・じこ), `故` (事故・じこ), `合` (間に合う・まにあう), `転` (自転車・じてんしゃ), `自` (自転車・じてんしゃ), `走` (走る・はしる).

---

### Tahap 6 · Siaga & Kerja Bakti (*Preparedness & Neighborhood Cleanup*) — `stage 27` · Can-do K6

#### `paw-63` (← `k4-u11`) · Kalau Terjadi & Seharusnya (*In Case Of & Should*)
- **Can-do Paw:** Menjelaskan langkah menghadapi keadaan darurat, mengandaikan skenario (*seandainya*), dan menyatakan kewajiban moral atau hal yang semestinya dilakukan/dihindari.
- **Situasi Konteks Kobe:** Mengikuti **latihan siaga bencana rutin** di sekolah lingkungan (fokus kesiapsiagaan & keselamatan sehari-hari, tanpa cerita korban): mengenali papan `非常口` dan `危険`, menyiapkan senter dan air botol di tas darurat, dan menghindari lift saat latihan gempa.
- **Pola Tata Bahasa (3):**
  1. `baai-wa` — `Nの/V(kamus/た/ない)場合は` (apabila / dalam kasus terjadi ~)
  2. `to-shitara` — `(biasa)としたら` (seandainya / andaikan memang ~)
  3. `beki-da` — `V(kamus)べきです` & `V(kamus)べきではありません` (seharusnya / tidak seharusnya dilakukan — termasuk pengecualian `する → すべき`)
- **6 Langkah:**
  - `one` (*Apabila terjadi & keselamatan*): Kata siaga bencana & papan + `baai-wa` + kanji `全`, `危`, `険`.
  - `two` (*Seandainya & seharusnya jangan pakai lift*): Kata jalur evakuasi & perlengkapan + `to-shitara` & `beki-da` + kanji `逃`, `立`, `要`.
  - `three` (*Kontras saran & syarat G9*): `〜たほうがいい` (saran pribadi, Okayama) vs `〜べきだ` (kewajiban/prinsip keselamatan); `場合は` (resmi/prosedur) vs `としたら` (hipotetis).
  - `four` (*Praktik: Latihan siaga di sekolah lingkungan*): Menjawab pertanyaan petugas latihan tentang titik evakuasi, pintu darurat, dan isi tas siaga.
  - `palm` (*Tantangan Paw 63*): Campuran + review `paw-61`–`paw-62`.
  - `review` (*Ulang Esok Hari*): Retensi `場合は / としたら / べきだ` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `じしん` (gempa bumi), `ひなんじょ` (tempat pengungsian), `ひじょうぐち` (pintu darurat), `ぼうさい` (mitigasi/siaga bencana), `くんれん` (latihan), `ライト` (senter), `ひじょうしょく` (makanan darurat), `ペットボトル` (botol plastik/air minum), `ゆれます` (berguncang), `かくれます` (bersembunyi/berlindung), `まさか` (masa sih), `安全・あんぜん` (aman), `危険・きけん` (berbahaya), `逃げる・にげる` (melarikan diri/mengungsi), `必要・ひつよう` (perlu/dibutuhkan).
- **Kanji N4 Baru (6):**
  `全` (安全・あんぜん), `危` (危険・きけん), `険` (危険・きけん), `逃` (逃げる・にげる), `立` (立つ・たつ), `要` (必要・ひつよう).

#### `paw-64` (← `k4-u12`) · Terpaksa & Baru Hendak (*Causative-Passive & About To*)
- **Can-do Paw:** Menceritakan tugas yang terpaksa kamu lakukan karena disuruh orang lain, serta menjelaskan hal yang baru hendak kamu lakukan ketika sesuatu terjadi atau diusahakan.
- **Situasi Konteks Kobe:** **Minggu pagi kerja bakti warga** bersama Miko — baru saja hendak pergi jalan-jalan, malah terpaksa ikut senam pagi, mencabut rumput, memungut sampah, dan merapikan peralatan lingkungan.
- **Pola Tata Bahasa (3):**
  1. `shieki-ukemi` — Bentuk **kausatif-pasif** `Vさせられる` & bentuk pendek Gol. 1 `V(a)される` (disuruh/terpaksa melakukan sesuatu: `待たされた`, `行かされた`, `させられた`)
  2. `you-to-suru` — `V(volisional)とする・としたとき` (hendak/baru mau melakukan ~ saat terjadi sesuatu; mencoba berusaha ~)
  3. `you-to-shinai` — `V(volisional)としない` & `なかなか〜ない` (tidak mau berusaha / tak kunjung ~)
- **6 Langkah:**
  - `one` (*Terpaksa ikut kerja bakti*): Kata kegiatan kerja bakti + `shieki-ukemi` + kanji `洗`, `起`, `歌`.
  - `two` (*Baru mau keluar & tak kunjung selesai*): Kata tugas warga & pekerjaan + `you-to-suru` & `you-to-shinai` + kanji `忙`, `仕`, `業`.
  - `three` (*Kontras triad pasif–kausatif–kausatif-pasif G9*): `書かれた` (pasif) vs `書かせた` (kausatif, Okayama) vs `書かされた` (kausatif-pasif, Kobe) + latihan bentuk pendek `-(a)される` vs pengecualian akhir `す` (`話させられる`).
  - `four` (*Praktik: Kerja bakti Minggu pagi bersama Miko*): Mengeluh santai karena disuruh cabut rumput pas baru mau berangkat jalan-jalan.
  - `palm` (*Tantangan Paw 64*): Campuran + review `paw-62`–`paw-63`.
  - `review` (*Ulang Esok Hari*): Retensi kausatif-pasif, `〜ようとする` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `くさとり` (mencabut rumput), `ごみひろい` (memungut sampah), `ラジオたいそう` (senam radio pagi), `あとかたづけ` (membereskan setelah acara), `ならびます` (berbaris/antre), `いやいや` (dengan ogah-ogahan), `けっきょく` (akhirnya/ujung-ujungnya), `そのとき` (pada saat itu), `でかけます` (pergi keluar rumah), `なかなか` (sulit/tak kunjung — diikuti negatif), `洗う・あらう` (mencuci), `起きる・おきる` (bangun tidur), `忙しい・いそがしい` (sibuk), `仕事・しごと` (pekerjaan), `作業・さぎょう` (pekerjaan lapangan/tugas).
- **Kanji N4 Baru (6):**
  `洗` (洗う・あらう), `起` (起きる・おきる), `歌` (歌う・うたう), `忙` (忙しい・いそがしい), `仕` (仕事・しごと), `業` (作業・さぎょう).

---

### Tahap 7 · Santai & Kitano (*Casual Talk & Kitano Walk*) — `stage 28` · Can-do K7

#### `paw-65` (← `k4-u13`) · Ngobrol Santai di Kafe (*Spoken Contractions & Casual Quotes*)
- **Can-do Paw:** Memahami dan memakai kontraksi percakapan sehari-hari yang alami, mengutip obrolan teman, memastikan ingatan, dan menyebut contoh santai.
- **Situasi Konteks Kobe:** Bertemu teman lama di kafe toko roti Kobe, ngobrol santai soal kue enak, film, dan janjian akhir pekan ke **Chinatown Nankinmachi (中華街)** untuk beli *butaman* (bakpao kukus khas Kobe).
- **Pola Tata Bahasa (3):**
  1. `kogo-shukuyaku` — **Kontraksi lisan N4/sehari-hari**: `〜ちゃう/じゃう` (`〜てしまう`), `〜とく/どく` (`〜ておく`), `〜てる` (`〜ている`), `〜なきゃ` (`〜なければ`)
  2. `tte-kke` — `〜って` (kutipan santai / "katanya" / "yang namanya ~") & `〜っけ` (memastikan ingatan: "jam berapa ya tadi?")
  3. `toka-nanka` — `AとかBとか` (seperti A, B, dan sebagainya) & `Nなんか` (seperti ~ / merendah santai)
- **6 Langkah:**
  - `one` (*Kontraksi obrolan nyata*): Kata kafe, roti & film + `kogo-shukuyaku` + kanji `写`, `真`, `映`.
  - `two` (*Katanya, eh siapa namanya tadi? & contoh santai*): Kata kuliner Kobe & obrolan + `tte-kke` & `toka-nanka` + kanji `洋`, `有`, `私`.
  - `three` (*Kontras baku vs lisan G9*): Pemetaan langsung `食べてしまった ↔ 食べちゃった`, `買っておく ↔ 買っとく`, `行かなければ ↔ 行かなきゃ`, `と言っていた ↔ って言ってた`.
  - `four` (*Praktik: Nongkrong di kafe dekat Nankinmachi*): Mengingat nama toko kue, menyepakati jam janjian ke Chinatown (`まあね`, `じつは`), termasuk pengenalan warna lokal Kansai ringan (`めっちゃ` sebagai reseptif/warna lokal).
  - `palm` (*Tantangan Paw 65*): Campuran + review `paw-63`–`paw-64`.
  - `review` (*Ulang Esok Hari*): Retensi kontraksi lisan, `って/っけ/とか` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `パン屋・パンや` (toko roti), `ケーキ屋・ケーキや` (toko kue), `ちゅうかがい` (Chinatown / Nankinmachi), `ぶたまん` (bakpao daging kukus), `スイーツ` (makanan manis/dessert), `おしゃべり` (mengobrol), `じつは` (sebenarnya), `やっぱり` (benar kan / tetap saja), `めっちゃ` (banget — warna lokal Kansai), `まじめ` (serius/tekun), `ひさしぶり` (lama tidak bertemu), `まあね` (yah, begitulah), `やくそく` (janji), `洋食・ようしょく` (makanan gaya Barat), `写真・しゃしん` (foto).
- **Kanji N4 Baru (6):**
  `写` (写真・しゃしん), `真` (写真・しゃしん), `映` (映画・えいが), `洋` (洋食・ようしょく), `有` (有名・ゆうめい), `私` (私・わたし).

#### `paw-66` (← `k4-u14`) · Seperti, Khas & Perasaan Orang Lain (*Like, Typical & Others' Feelings*)
- **Can-do Paw:** Menggambarkan kemiripan, ciri khas ideal, atau kesan samar pada benda dan orang, serta menceritakan keinginan atau perasaan orang ketiga secara alami.
- **Situasi Konteks Kobe:** Jalan-jalan bersama **Ace di kawasan Kitano (北野)** — melihat rumah bergaya Barat (*ijinkan*), patung baling-baling ayam (*kazamidori*), membahas gaya pakaian yang mencolok vs kalem, musim di Kobe, serta membeli puding khas Kobe untuk nenek sebelah.
- **Pola Tata Bahasa (3):**
  1. `mitaina-rashii-khas` — `NみたいなN` (seperti N — perumpamaan) & `NらしいN` (khas / mencerminkan sifat ideal N — beda dengan `らしい` dugaan di Okayama!)
  2. `ppoi` — `N/A(pangkal)/V(pangkal)っぽい` (kekanak-kanakan / agak ke-~an / terkesan seperti ~)
  3. `garu-tagaru` — `A(pangkal)がる` (`こわがる`, `ほしがる`, `いやがる`) & `V(pangkal ます)たがる` (menggambarkan perasaan/keinginan orang ketiga dari tanda luar)
- **6 Langkah:**
  - `one` (*Seperti di luar negeri & khas musim*): Kata 4 musim & wisata Kitano + `mitaina-rashii-khas` + kanji `春`, `夏`, `秋`.
  - `two` (*Kesan gaya & perasaan orang lain*): Kata gaya pakaian & ekspresi + `ppoi` & `garu-tagaru` + kanji `冬`, `服`, `妹`.
  - `three` (*Kontras kemiripan & sudut pandang G9*): `子どもらしい` (khas anak-anak, positif) vs `子どもっぽい` (kekanak-kanakan, cenderung kritis); `ほしい/〜たい` (orang ke-1) vs `ほしがっている/〜たがっている` (orang ke-3).
  - `four` (*Praktik: Jalan-jalan sore di Kitano bersama Ace*): Mengomentari bangunan bersejarah, memilih baju dan puding Kobe.
  - `palm` (*Tantangan Paw 66*): Campuran + review `paw-64`–`paw-65`.
  - `review` (*Ulang Esok Hari*): Retensi `みたい/らしい(khas)/っぽい/たがる` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `プリン` (puding khas Kobe), `いじんかん` (rumah bersejarah gaya Barat Kitano), `かざみどり` (baling-baling ayam Kitano), `にんぎょう` (boneka), `おとなしい` (pendiam/kalem), `こわがります` (terlihat takut), `ほしがります` (terlihat menginginkan), `いやがります` (terlihat tidak suka/enggan), `はずかしがります` (terlihat malu), `せいかく` (kepribadian/sifat), `おしゃれ` (modis/stylish), `はで` (mencolok), `じみ` (sederhana/kalem), `洋服・ようふく` (pakaian gaya Barat), `春・はる` (musim semi).
- **Kanji N4 Baru (6):**
  `春` (春・はる), `夏` (夏・なつ), `秋` (秋・あき), `冬` (冬・ふゆ), `服` (洋服・ようふく), `妹` (妹・いもうと).

---

### Tahap 8 · Dapur & Perpisahan Kobe (*Kitchen & Farewell, Kobe*) — `stage 29` · Can-do K8

#### `paw-67` (← `k4-u15`) · Sekalian, Gantian & Setiap Kali (*Instead Of, Every Time & While At It*)
- **Can-do Paw:** Mengatur penggantian tugas atau imbalan seimbang, menyatakan hal yang selalu terjadi setiap kali, dan menitip sesuatu sekalian mengerjakan hal lain.
- **Situasi Konteks Kobe:** **Giliran masak *nabe* (panci panas)** di dapur apartemen memakai resep nenek tetangga — bertukar jadwal tugas masak, mencuci talenan, memotong sayuran, dan menitip kecap asin sekalian belanja bahan makanan.
- **Pola Tata Bahasa (3):**
  1. `kawari-ni` — `Nのかわりに` & `V(biasa)かわりに` (sebagai ganti / gantinya / imbalannya)
  2. `tabi-ni` — `Nのたびに` & `V(kamus)たびに` (setiap kali ~, selalu ~)
  3. `tsuide-ni` — `Nのついでに` & `V(kamus/た)ついでに` (sekalian / sambil lalu ketika ~)
- **6 Langkah:**
  - `one` (*Gantian masak & setiap kali ke toko*): Kata dapur & bahan makanan + `kawari-ni` & `tabi-ni` + kanji `野`, `菜`, `切`.
  - `two` (*Sekalian belanja titip kecap*): Kata memasak & makanan + `tsuide-ni` + kanji `飯`, `持`, `品`.
  - `three` (*Kontras waktu & sekalian G9*): `〜ながら` (dua aksi serentak, Okayama) vs `〜ついでに` (aksi utama + aksi titipan sampingan); `〜とき` (N5) vs `〜たびに` (berulang setiap kali).
  - `four` (*Praktik: Masak nabe bersama di dapur apartemen*): Membagi giliran memasak, menitip kecap & gula sekalian ke supermarket.
  - `palm` (*Tantangan Paw 67*): Campuran + review `paw-65`–`paw-66`.
  - `review` (*Ulang Esok Hari*): Retensi `かわりに / たびに / ついでに` & 6 kanji.
- **Kosakata Kunci Baru (15 kata):**
  `とうばん` (giliran tugas/piket), `ざいりょう` (bahan masakan), `さとう` (gula), `しょうゆ` (kecap asin), `なべ` (panci / masakan nabe), `まないた` (talenan), `こうたい` (bergantian/tukar giliran), `きります` (memotong), `やきます` (memanggang/menggoreng), `ゆでます` (merebus), `ついでに` (sekalian), `野菜・やさい` (sayuran), `ご飯・ごはん` (nasi/makanan), `持つ・もつ` (membawa/memegang), `食品・しょくひん` (bahan pangan).
- **Kanji N4 Baru (6):**
  `野` (野菜・やさい), `菜` (野菜・やさい), `切` (切る・きる), `飯` (ご飯・ごはん), `持` (持つ・もつ), `品` (食品・しょくひん).

#### `paw-68` (← `k4-u16`) · Kenangan & Sampai Jumpa, Kobe (*Memories & Farewell, Kobe*)
- **Can-do Paw:** Mengungkapkan penyesalan atas hal yang dilakukan/tidak dilakukan di masa lalu, menyatakan kontras emosional (*padahal*), serta menutup salam perpisahan secara hangat dan sopan.
- **Situasi Konteks Kobe:** **Pesta perpisahan dari nenek sebelah** — membuat album kenangan dan pesan kertas (*yosegaki*), menyesal belum sempat ke pelabuhan sekali lagi, merasakan waktu berlalu begitu cepat, lalu berpamitan di stasiun sambil diantar Atum, Miko, Ace, dan Mochi menuju tahap selanjutnya!
- **Pola Tata Bahasa (3):**
  1. `ba-yokatta` — `Vばよかったです` & `Vなければよかったです` (seharusnya dulu saya ~ / seharusnya dulu tidak ~)
  2. `te-okeba-yokatta` — `Vておけばよかったです` & `〜たらどうですか` (seharusnya dulu sudah disiapkan lebih awal; serta saran reflektif "bagaimana kalau ~?")
  3. `noni-kontras` — `(biasa/Nな)のに` (padahal ~ — nuansa kecewa, heran, atau sayang sekali; kontras eksplisit dengan `Vのに` kegunaan di `paw-44` Okayama!)
- **6 Langkah:**
  - `one` (*Seharusnya dulu & menyesal*): Kata perpisahan & kenangan Kobe + `ba-yokatta` + kanji `神`, `戸`, `残`.
  - `two` (*Padahal baru terbiasa & terima kasih*): Kata pesta perpisahan & sambutan + `te-okeba-yokatta` & `noni-kontras` + kanji `世`, `念`, `迎`.
  - `three` (*Kontras penutup N4 G9*): `のに` (padahal, kontras emosional) vs `ても` (meskipun, netral N5) vs `ので` (karena, Okayama) + review terpadu *keigo* pamitan (`お世話になりました`, `お元気で`, `お気をつけて`).
  - `four` (*Praktik: Pesta perpisahan & peron Stasiun Kobe*): Mengucapkan terima kasih kepada nenek sebelah dan teman-teman, bertukar album kenangan, dan melangkah siap menghadapi **Ujian Kelulusan N4 (`ujian-kobe`)**.
  - `palm` (*Tantangan Akhir Kota 4 · Paw 68*): Campuran menyeluruh + review `paw-66`–`paw-67` & pemanasan Ujian Penutup N4.
  - `review` (*Ulang Esok Hari*): Retensi `〜ばよかった / 〜のに` & 6 kanji terakhir N4 Kobe.
- **Kosakata Kunci Baru (14 kata):**
  `アルバム` (album foto), `よせがき` (kartu pesan kenangan bersama), `おわかれかい` (pesta perpisahan), `ざんねん` (sayang sekali), `もどります` (kembali), `あっというま` (sekejap mata/cepat sekali), `こんど` (lain kali/kali ini), `またいつか` (sampai bertemu suatu saat nanti), `元気でね` (jaga diri baik-baik ya), `なつかしい` (penuh kenangan/nostalgia), `神戸・こうべ` (Kobe), `お世話・おせわ` (bantuan/perhatian), `迎える・むかえる` (menyambut/menjemput), `せっかく〜のに` (padahal sudah susah-susah ~).
- **Kanji N4 Baru (6):**
  `神` (神戸・こうべ), `戸` (神戸・こうべ), `残` (残念・ざんねん), `世` (お世話・おせわ), `念` (残念・ざんねん), `迎` (迎える・むかえる).

---

## 4. Rekapitulasi 96 Kanji N4 Kobe & 48 Pola (0 Duplikat)

### 4.1 Rekapitulasi Kanji N4 Kota 4 (96 Kanji Unik, 0 Bentrok N5 & 0 Bentrok Okayama)

| Paw | 6 Kanji N4 Baru | Kata Pembawa Utama |
| --- | --- | --- |
| `paw-53` | 住 家 部 屋 建 町 | 住む, 家, 部屋, 部屋, 建物, 町 |
| `paw-54` | 所 地 場 公 捨 守 | 住所, 地下, 場所, 公園, 捨てる, 守る |
| `paw-55` | 貸 借 返 伝 隣 親 | 貸す, 借りる, 返す, 伝える, 隣, 親 |
| `paw-56` | 荷 遅 違 必 思 方 | 荷物, 遅れる, 間違える, 必ず, 思う, 作り方 |
| `paw-57` | 冷 温 消 寝 窓 昼 | 冷たい, 温かい, 消す, 寝る, 窓, 昼 |
| `paw-58` | 医 者 痛 悪 元 心 | 医者, 医者, 痛い, 悪い, 元気, 心 |
| `paw-59` | 海 港 景 色 登 寒 | 海, 港, 景色, 景色, 登る, 寒い |
| `paw-60` | 暑 続 変 動 暗 止 | 暑い, 続ける, 変わる, 動く, 暗い, 止む |
| `paw-61` | 案 内 定 説 明 集 | 案内, 案内, 予定, 説明, 説明, 集まる |
| `paw-62` | 事 故 合 転 自 走 | 事故, 事故, 間に合う, 自転車, 自転車, 走る |
| `paw-63` | 全 危 険 逃 立 要 | 安全, 危険, 危険, 逃げる, 立つ, 必要 |
| `paw-64` | 洗 起 歌 忙 仕 業 | 洗う, 起きる, 歌う, 忙しい, 仕事, 作業 |
| `paw-65` | 写 真 映 洋 有 私 | 写真, 写真, 映画, 洋食, 有名, 私 |
| `paw-66` | 春 夏 秋 冬 服 妹 | 春, 夏, 秋, 冬, 洋服, 妹 |
| `paw-67` | 野 菜 切 飯 持 品 | 野菜, 野菜, 切る, ご飯, 持つ, 食品 |
| `paw-68` | 神 戸 残 世 念 迎 | 神戸, 神戸, 残念, お世話, 残念, 迎える |

> **Audit Otomatis Kanji N5 + N4 Penuh:**  
> - **Fukuoka + Hiroshima (N5):** 100 kanji unik (`tools/content-generator/n5/kanji.py`)  
> - **Okayama (N4 Bagian 1):** 96 kanji unik (`tools/content-generator/n4/kanji_okayama.py`, `paw-37`–`paw-52`)  
> - **Kobe (N4 Bagian 2 / Penutup):** 96 kanji unik (`tools/content-generator/n4/kanji_kobe.py`, `paw-53`–`paw-68`)  
> - **Total Kumulatif N5 + N4:** **292 kanji unik** (**0 duplikasi internal**, **0 bentrok antar-kota**, 100% kata pembawa memakai kanji yang sudah diajarkan sampai Paw-nya).

### 4.2 Verifikasi 0 Tumpang Tindih 48 Pola Kobe vs 48 Pola Okayama

| Tahap | Paw | 3 Pola Baru Kobe | Pembeda Tegas dari Okayama (`paw-37`–`paw-52`) |
| --- | --- | --- | --- |
| 1 | `paw-53` | `ことにする`, `ことになる`, `ことにしている` | Okayama berhenti di `つもり / 〜ようと思っている` (`paw-41`). |
| 1 | `paw-54` | `ようにしている`, `ようにしてください`, `ことになっている` | Okayama hanya mengajarkan `ように` tujuan & `ようになる` (`paw-44`). |
| 2 | `paw-55` | `てほしい / ないでほしい`, `てもらいたい`, `ように言われた・頼まれた` | Okayama berhenti di `させる / させてください` (`paw-48`). |
| 2 | `paw-56` | `はずだ`, `はずがない`, `わけだ / わけではない` | Okayama hanya mengajarkan `でしょう / かもしれない` (`paw-42`) & `らしい / みたい` (`paw-46`). |
| 3 | `paw-57` | `うちに / ないうちに`, `まま`, `っぱなし` | Okayama berhenti di `あいだに` (`paw-52`) & `てある` (`paw-40`). |
| 3 | `paw-58` | `Vることがある` (kadang), `てばかりいる`, `ずに / ないで` | Dikontraskan eksplisit dengan `Vたことがある` (N5) & `Vたばかり` (`paw-52`). |
| 4 | `paw-59` | `ば〜ほど`, `ほど〜ない`, `ほど / くらい` (derajat) | Okayama tidak membahas `ほど`; memperluas perbandingan N5. |
| 4 | `paw-60` | `始める・続ける・終わる`, `V出す`, `てくる / ていく` | Okayama hanya mengenalkan kosakata `始まる/終わる`, bukan pola majemuk aspek V+V. |
| 5 | `paw-61` | `について`, `によると〜そうだ`, `によって / として` | Memperluas `〜そうだ` kabar (`paw-46`) dengan rujukan sumber & topik formal. |
| 5 | `paw-62` | `おかげで`, `せいで`, `もう少しで〜ところだった` | Memperluas `ので` (`paw-49`) & `ところ` (`paw-52`) ke sebab bernuansa dan nyaris. |
| 6 | `paw-63` | `場合は`, `としたら`, `べきだ / べきではない` | Memperluas `ば / なら` (`paw-43`) & `たほうがいい` (`paw-42`) ke prosedur & prinsip. |
| 6 | `paw-64` | Kausatif-pasif `させられる / (a)される`, `ようとする`, `ようとしない` | Gabungan penuh pasif (`paw-47`) + kausatif (`paw-48`) yang sebelumnya baru perkenalan reseptif ringan. |
| 7 | `paw-65` | Kontraksi `ちゃう/とく/てる/なきゃ`, `って / っけ`, `とか / なんか` | Mengubah pola baku Okayama (`てしまう/ておく`) ke ragam percakapan kasual nyata. |
| 7 | `paw-66` | `みたいなN / らしい` (khas), `っぽい`, `がる / たがる` | Membedakan `らしい` khas vs `らしい` dugaan (`paw-46`) dan sudut pandang orang ketiga. |
| 8 | `paw-67` | `かわりに`, `たびに`, `ついでに` | Memperluas `ながら` (`paw-39`) ke pertukaran tugas, pengulangan, dan titipan sekalian. |
| 8 | `paw-68` | `ばよかった / なければよかった`, `ておけばよかった / たらどうですか`, `のに` (padahal) | Membedakan `のに` kontras emosional vs `Vのに` kegunaan (`paw-44`). |

---

## 5. Ujian Penutup N4 / Kelulusan Kobe (`ujian-kobe`)

Tema naratif: **"Hari Kelulusan Warga Kobe — Siap Melangkah ke Tingkat Menengah"** (*Kobe Graduation Day — Ready for Intermediate*).

- **Posisi:** Terbuka setelah menamatkan `paw-68` dan `tahap-29-ujian` (Tahap 8 Kobe).
- **Format:** **24 soal** tanpa bantuan (tanpa romaji, tanpa petunjuk pola), minimal **65% soal situasi/balasan kontekstual** + pemahaman bacaan pendek (papan pengumuman & pesan tetangga), ambang lulus **85% (21/24)**.
- **Cakupan Kompetensi:** Menguji secara komprehensif seluruh **8 Can-do Kobe (`K1`–`K8`)** dan merangkum integrasi **JLPT N4 penuh (Okayama + Kobe: 96 pola N4 + 192 kanji N4 / 292 kanji N5+N4)**.
- **Hadiah Bermakna (G23):** Membuka lencana kelulusan **`tamat-kobe`** (*Warga Teladan Kobe / N4 Tuntas*), surat penutup bersama **`surat-k8`** dari Atum, Miko, Ace, dan Mochi, serta membuka jalur ke kota tingkat menengah berikutnya (Osaka).

| Bagian | No. Soal | Situasi Autentik Kobe | Fokus Pola & Kanji | Can-do |
| --- | --- | --- | --- | --- |
| **1. Apartemen & Aturan Warga** | 1–3 | Lapor pindahan ke teman, membaca papan aturan sampah, dan menjelaskan kebiasaan tinggal mandiri. | `ことにした`, `ことになっている`, `ようにしている`; 住・部屋・捨・守 | K1 |
| **2. Tetangga & Paket Pos** | 4–6 | Menitip paket ke tetangga lantai atas, menyimpulkan jadwal tiba paket, dan meluruskan salah alamat. | `てほしい`, `ように頼まれた`, `はずだ`, `わけではない`; 貸・伝・荷・遅・違 | K2 |
| **3. Rumah & Klinik Kobe** | 7–9 | AC dibiarkan menyala semalaman, sarapan selagi hangat, dan menjelaskan gejala batuk yang kadang muncul ke dokter. | `うちに`, `まま / っぱなし`, `Vことがある`, `ずに`; 冷・温・寝・医・痛 | K3 |
| **4. Gunung Rokko & Badai** | 10–12 | Mendaki Rokko, memuji pemandangan malam pelabuhan, dan menceritakan hujan mendadak yang mulai reda. | `ば〜ほど`, `ほど〜ない`, `V出す`, `てくる / ていく`; 港・景・登・続・変 | K4 |
| **5. Balai Warga & Kereta** | 13–15 | Membaca brosur festival warga, berterima kasih atas bantuan, mengeluhkan macet, dan nyaris ketinggalan kereta. | `について`, `によると`, `おかげで`, `せいで`, `ところだった`; 案・説・事・故・合 | K5 |
| **6. Siaga & Kerja Bakti** | 16–18 | Prosedur latihan evakuasi gempa, larangan memakai lift, dan cerita terpaksa mencabut rumput saat baru hendak pergi. | `場合は`, `べきではない`, kausatif-pasif `させられた`, `ようとしたとき`; 安全・危険・逃・忙 | K6 |
| **7. Kafe Nankinmachi & Kitano** | 19–21 | Obrolan santai dengan kontraksi lisan, memastikan jam janji, dan menggambarkan gaya khas Kitano serta perasaan orang lain. | `ちゃう / とく / なきゃ`, `って / っけ`, `らしい(khas) / っぽい`, `たがる`; 写真・洋・春・服 | K7 |
| **8. Dapur & Perpisahan (Integrasi N4)** | 22–24 | Titip kecap sekalian belanja, mengungkapkan penyesalan halus dan rasa *padahal*, serta salam hormat perpisahan di stasiun. | `かわりに`, `ついでに`, `ばよかった`, `のに(padahal)` + *keigo* terpadu (`お世話になりました`); 野菜・切・神戸・残念・迎 | K8 |

---

## 6. Koneksi ke Obrolan, Cerita Bergambar, Surat Tegami & Aset Kobe

Selaras dengan `docs/Naskah_Cerita_Kobe_atum.md` dan `docs/Kurikulum_Kota4_atum.md`:
- **8 Obrolan Kucing** ditempatkan pada **Paw ganjil** (`paw-53`, `55`, `57`, `59`, `61`, `63`, `65`, `67`) memakai latar yang sudah tersedia (`rumah`, `taman`, `sekolah`, `restoran`, `toko`).
- **8 Cerita Bergambar** ditempatkan pada **Paw genap** (`paw-54`, `56`, `58`, `60`, `62`, `64`, `66`, `68`) dengan alur utuh: tinggal sendiri dekat Pelabuhan Kobe, interaksi hangat dengan nenek tetangga sebelah (`隣のおばあさん`), serta kunjungan bergiliran Atum, Miko, Ace, dan Mochi.
- **8 Surat Tegami (`surat-k1`..`surat-k8`)** terbuka setelah lulus setiap Ujian Tahap (`tahap-22-ujian`..`tahap-29-ujian`) dengan pengirim bergiliran: Atum, Miko, Ace, Mochi, Atum, Miko, Ace, dan keempatnya bersama pada `surat-k8`.
- **Papan Kota Kobe (G31):** `燃えるごみ` (diperkenalkan lewat kata/papan dengan furigana bila `燃` belum berkartu), `静かに`, `港`, `危険`, `安全`, `神戸` dapat tampil penuh menggunakan 292 kanji berkartu tanpa melanggar aturan 0 kanji tanpa kartu.
- **Integrasi Generator Berikutnya:** Modul `tools/content-generator/n4/kanji_kobe.py` langsung siap diimpor oleh generator `paw53.py`–`paw68.py` (berbasis `n4/common.py`) dengan `apply(items, en, offset=196)` sehingga urutan `coverageOrder` menyambung mulus:
  - `0..99` → 100 Kanji N5 (`n5/kanji.py`)
  - `100..195` → 96 Kanji N4 Okayama (`n4/kanji_okayama.py`)
  - `196..291` → 96 Kanji N4 Kobe (`n4/kanji_kobe.py`)
