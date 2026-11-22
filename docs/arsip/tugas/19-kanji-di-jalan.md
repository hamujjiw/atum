# 19. Kanji di Jalan: kanji berbasis kata, per kota

Status: **tahap pertama selesai** (30 Oktober 2026), lihat bagian Hasil di bawah. Rancangan awal: Menggantikan tugas 07 (kanji per karakter). Dikerjakan **bersama tugas 09** (kurikulum Kota 1), dan setelah tugas 06 (data goresan dan menulis) selesai.

## Masalah yang diselesaikan

- Kanji sekarang diajarkan **per karakter**: satu kanji punya satu kata contoh. Dari 441 kata, hanya 87 yang tampil dengan kanji. 53 dari 75 kanji hanya muncul di satu kata, dan 分 serta 円 tidak muncul di kata mana pun.
- Pengguna jarang bertemu kanji yang sama di konteks berbeda, jadi bentuknya dihafal tapi bacaannya tidak.
- Kanji harus **mengalir** (dasar dulu, bertahap, diulang) dan **per kota**, bukan satu daftar tunggal.

## Prinsip

1. **Dasar dulu.** Kanji yang paling sering dan paling berguna masuk lebih awal: angka, hari dan waktu, orang, ukuran, arah. Setelah itu kanji yang berguna di jalan.
2. **Kanji selalu di dalam kata.** Tidak ada kartu kanji yang berdiri sendiri. Tiap kanji punya 3–6 kata di konten, masing-masing dengan bacaannya (日 di 日本, 日曜日, 毎日, 一日).
3. **Per kota, per unit.** Setiap unit memperkenalkan 4–8 kanji yang dipakai kata-kata unit itu. Kanji lama muncul lagi di kata baru ("dipakai di kata baru").
4. **Kanji di jalan.** Kanji tanda dan papan (駅, 出口, 入口, 円, 営業中, 禁煙) dilatih sebagai tulisan yang ditemui di kota: papan stasiun, menu, label toko.
5. **Bukan salinan Duolingo.** Struktur "per unit + tombol latihan" boleh mirip, tapi tampilan, kata, dan latihannya khas atum (cap stasiun, Miko sebagai sensei, latar kota).

## Jumlah dan pembagian per kota (rancangan awal)

Target awal sekitar **150 kanji** di Kota 1–2, lalu naik di kota berikutnya. Daftar ini **rancangan**: pembagian per unit dikunci setelah kurikulum Kota 1 (tugas 09) final, karena kanji mengikuti kata di tiap unit. Id kanji yang sudah ada (`kanji:X`) tidak berubah.

### Kota 1 · Fukuoka (sekitar 80 kanji)

| Kelompok tema | Kanji |
| --- | --- |
| Perkenalan dan orang | 私 人 日 本 国 友 先 生 学 校 名 |
| Angka dan harga | 一 二 三 四 五 六 七 八 九 十 百 千 万 円 |
| Waktu dan hari | 時 分 半 午 前 後 今 毎 週 年 月 火 水 木 金 土 曜 |
| Ukuran dan sifat | 大 小 高 安 新 古 多 少 長 好 |
| Arah dan tempat | 上 下 中 右 左 外 北 南 東 西 |
| Tanda dan papan | 駅 出 入 口 店 道 町 |
| Kegiatan dasar | 行 来 見 食 飲 買 休 |

### Kota 2 · Hiroshima (sekitar 70 kanji)

Kegiatan sehari-hari lanjutan dan kota: 話 聞 読 書 会 待 持 作 使 思 | 電 車 自 転 雨 天 気 | 家 部 屋 室 | 山 川 海 島 | 朝 昼 夜 | 手 足 目 耳 | 色 赤 青 白 黒 | dan kanji tanda lanjutan (禁煙 営業中 休業 注意 など, tergantung kata yang dipilih).

### Kota 3 dan seterusnya

Mengikuti tema kota (kehidupan sehari-hari, kerja, formal) dan dirancang saat kerangka kurikulum Kota 3 dibuat.

## Aturan alur

- Satu unit memperkenalkan **paling banyak 8 kanji baru**; kanji yang tidak dipakai kata unit itu tidak dimasukkan.
- Kata berkanji baru di sebuah unit hanya memakai kanji yang sudah dikenalkan di unit itu atau sebelumnya.
- Kata yang mengandung kanji yang **belum** dikenalkan tetap ditulis dengan kana sampai saatnya.
- Bacaan yang diajarkan hanya yang dipakai di kata-kata atum, bukan seluruh daftar bacaan kanji.
- `check:content` memeriksa semua aturan di atas.

## Perubahan data

1. **Kata ditulis dengan kanji + furigana** bila wajar. Butir kata punya bentuk kana dan bentuk kanji (`jp` dan `kanjiForm`, atau padanannya); keputusan nama kolom diambil saat implementasi. Perubahan lewat generator (`tools/content-generator`), bukan edit JSON langsung.
2. **Butir kanji** (`kanji:X`) punya daftar kata (`words`) beserta bacaan tiap kata, bukan satu `example`. Bacaan on dan kun tetap sebagai info, tapi yang diuji adalah bacaan per kata.
3. **SRS per pasangan kanji dan kata** (mis. `kanjiword:学校`), terpisah dari `srs.items` dan `srs.words`, seperti Kata. Ini butuh kolom atau bentuk jsonb baru di Supabase (migrasi, minta persetujuan sebelum diterapkan).
4. **Kanji di tab Huruf dikelompokkan per kota, lalu per unit.**

## Jenis soal

- Pilih bacaan kata berkanji.
- Pilih arti kata berkanji.
- Susun kata dari ubin kanji (学 + 校).
- Bacaan kanji di dalam kalimat (kata disorot, pilihan bacaan dalam kana).
- Dengar lalu pilih kata dalam bentuk kanji.
- Pasangkan kata berkanji dengan bacaannya.
- **Baca tanda**: papan atau menu di latar kota, pilih yang sesuai (mis. papan stasiun 出口 / 入口, menu berisi 水).
- Menulis kanji untuk kanji baru (tugas 06).

## Tampilan tab

**Keputusan 29 Oktober 2026: opsi A (rak papan per kota) dikunci** sebagai halaman utama tab Kanji (artifact desain "Tab Kanji atum: pilihan tampilan"). Kanji yang dikuasai ditandai **paw emas** (bukan centang), konsisten dengan sistem paw. B (jalur per unit), C (baca tanda), dan D (halaman satu kanji) dipakai sebagai pelengkap sesuai saran. Miko di tab ini adalah tuan rumah yang berkarakter dan interaktif (lihat tugas 14), bukan gelembung statis.

- Per kota: rak kanji berbentuk papan dan cap. Kanji yang dikuasai "tercap". Per unit ada tombol latihan, tapi tampilannya khas atum.
- Miko sebagai pemandu tab (sensei kaligrafi).
- Halaman kecil per kanji: bentuk, urutan goresan, kata-kata yang memakainya beserta bacaan, dan tempat menemukannya di kota ("ada di papan stasiun").
- Furigana memudar **per kata**, bukan per kanji (tugas 07 K5 digabung ke sini).

## Suara

Bacaan tiap kata dibuat lewat mesin suara yang dipilih (Azure, tugas 02), dengan bacaan yang ditentukan lewat SSML untuk kata berkanji. Klip kanji tunggal tidak dibuat; yang diputar adalah kata.

## Migrasi

- Id kanji dan id kata tidak berubah. Hafalan lama (`srs.items` untuk `kanji:X`) tetap tersimpan.
- Perubahan bentuk kata (kana menjadi kanji) tidak mengubah id sehingga progres kata aman.
- Dirilis bersamaan dengan kurikulum Kota 1 baru dan struktur Kota supaya pengguna hanya mengalami satu perubahan besar.

## Urutan pengerjaan

1. Tugas 06 selesai (goresan dan menulis).
2. Dokumen kanji per unit Kota 1 (bagian dari tugas 09), disetujui.
3. Model data: kata berkanji, daftar kata per kanji, SRS pasangan.
4. Generator dan `check:content`.
5. Soal dan tampilan tab.
6. Suara (setelah keputusan Azure).
7. Kota 2 mengikuti gaya yang sama.

## Kriteria selesai

Setiap kanji punya 3–6 kata, semua kata berkanji lolos aturan alur, tab kanji tampil per kota dan unit, soal baca tanda bisa dimainkan, tes e2e menutup alur, dan semua pemeriksaan lolos. BETA dilepas setelah pemilik proyek mencoba di HP.

## Hasil tahap pertama (30 Oktober 2026)

- **Bentuk kanji per unit.** 36 kata yang dikenalkan dalam kana mendapat bentuk kanji mulai unit tertentu (`kanji_form` di spesifikasi): 日本, 本, 水, 私, 今日, 休み (Unit 3); 学生, 先生, あの人, 日本語, 車 (Unit 4); 友だち, 出口, 店 (Unit 5); 名前, 町, 好き, 上手, 下手, 少し (Unit 6); 犬, 後ろ (Unit 7); 一つ, 二つ, 三つ, 来週 (Unit 8); 買いもの, 新聞 (Unit 9); 電車, 東京, 広い, お金 (Unit 10); 元気 (Unit 12); 長い (Unit 13); 自分で (Unit 15). Tahap 1 tetap tanpa kanji. 18 kanji baru: 本 私 生 先 語 車 友 口 店 町 好 少 犬 東 京 元 長 自 (total 100 kanji, data goresan lengkap).
- **Kanji selalu di dalam kata.** Tiap kanji punya daftar sampai 6 kata dari konten. Masih banyak kanji yang baru punya 1 sampai 2 kata (52 kanji dengan 1 kata), karena kosakatanya memang belum ada; target 3 sampai 6 kata dikejar bersama kurikulum Kota 1 yang baru (tugas 09).
- **Soal baru:** cara baca kata, arti kata berkanji, susun kata dari ubin kanji, dan baca papan kota (19 papan di `content/signs.json`). Menulis tetap per kanji.
- **Furigana memudar per kata:** pilihan Otomatis di Pengaturan.
- **Tahap kedua (30 Oktober 2026):** hafalan per pasangan kanji dan kata di `srs.kanji` (migrasi `20261030120000_progres_kanji.sql`, sudah diterapkan), batas 8 kanji baru per unit dengan kelebihan diteruskan ke unit berikutnya, 17 papan kota baru (total 36), bentuk kanji 大人, 花火, dan 見せます, sehingga kanji dengan satu kata turun dari 52 ke 34. BETA dilepas.
- **Belum:** kosakata baru untuk kanji yang masih punya satu kata (bersama tugas 09), dan suara Azure untuk kata berkanji.
