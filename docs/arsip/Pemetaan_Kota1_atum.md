> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: isi kota di `content/` dan spesifikasi `tools/content-generator/kota1/`.

# Pemetaan kurikulum Kota 1 atum

> **Digantikan untuk Fukuoka (R2, 15 November 2026).** Isi Fukuoka sekarang 16 unit baru di `docs/arsip/Kurikulum_Kota1_atum.md` (spesifikasi `kota1/g1.py` sampai `g8.py`). Dokumen ini disimpan sebagai riwayat keputusan bentuk soal lama.

Acuan kerja kurikulum Kota 1 atum (16 unit, 8 tahap). Isinya akan ditulis ulang di `docs/arsip/Kurikulum_Kota1_atum.md` (tugas 09). Kota 2 dikerjakan belakangan sebagai dunia terpisah.

Yang diambil dari buku hanya **urutan pola kalimat dan jenis tema kosakata** (dari daftar isi). Kalimat contoh, dialog, dan daftar kata ditulis sendiri; jangan disalin dari buku. Judul unit di aplikasi memakai nama sendiri, bukan judul bab buku.

## Keputusan yang sudah diambil

1. **Tangga pola yang rapi.** Tiap bab berpusat pada pola kalimat; kotoba hanya pengisi slot pola dengan konteks yang bervariasi sesuai bab.
2. **Porsi soal:** 75% pola kalimat, 25% pengenalan kotoba. Kotoba dikenalkan di awal pelajaran, sesudahnya dipakai dalam kalimat, bukan kartu arti yang berulang.
3. **Bentuk soal:** susun kalimat dua arah (ubin kata) untuk melatih kotoba dalam kalimat; porsi pola kalimat lewat isi bagian kosong dengan **satu kata utuh** (bukan satu huruf), pilih kalimat yang tepat, dan ubah bentuk. Soal isi bagian kosong diberi terjemahan di atas kalimat supaya jawabannya tidak ambigu. 
4. **Furigana selalu tampil**, termasuk di bagian "Tanpa bantuan" dan untuk kanji tunggal. Pengecualian: soal yang menguji cara baca kanji. (Sudah dikerjakan.)
5. **Kota 1 dan Kota 2 terpisah.** Data dan rute disusun supaya dunia kedua bisa ditambah tanpa mengubah dunia pertama.
6. **Batas kotoba per unit** mengikuti kepadatan bab, bukan angka atum lama (15 sampai 26 butir).
7. **Progres pengguna lama di-reset** (tidak ada migrasi). Id butir SRS dipertahankan bila katanya sama, tapi penyelesaian unit dimulai dari awal.
8. **Bentuk soal porsi pola** (isi bagian kosong satu kata utuh, pilih kalimat yang tepat, ubah bentuk) disetujui.

## Struktur (sudah disetujui)

- **16 unit, 2 per tahap.** Bab yang ringan atau sejenis digabung. Tiap unit tetap 4 jari paw x 3 sesi. Pada unit gabungan: pelajaran 1 membawa bab pertama, pelajaran 2 bab kedua, pelajaran 3 latihan gabungan pola kedua bab, pelajaran 4 percakapan pendek dan latihan dengar. Pada unit satu bab: pelajaran 1 sampai 3 membawa pola bab itu bertahap, pelajaran 4 percakapan.
- **Kotoba:** tiap bab tetap membawa kotoba baru bertema sesuai kebutuhan bab, dikenalkan di awal pelajaran bab itu.
- **8 tahap tetap** (kostum, lencana, dan ujian tahap tidak berubah):

| Tahap | Unit | Bab acuan | Gambaran isi |
|---|---|---|---|
| 1 | 1 | 1 | Perkenalan |
| 1 | 2 | 2, 3 | Benda dan tempat |
| 2 | 3 | 4 | Waktu dan kata kerja |
| 2 | 4 | 5, 6 | Pergi, pulang, kegiatan |
| 3 | 5 | 7 | Alat, memberi, menerima |
| 3 | 6 | 8, 9 | Sifat, suka, bisa |
| 4 | 7 | 10 | Ada dan tidak ada |
| 4 | 8 | 11, 12 | Menghitung, lampau, perbandingan |
| 5 | 9 | 13, 14 | Ingin dan bentuk te |
| 5 | 10 | 15, 16 | Boleh, keadaan, menyambung kalimat |
| 6 | 11 | 17, 18 | Bentuk nai dan bentuk kamus |
| 6 | 12 | 19, 20 | Bentuk ta dan bentuk biasa |
| 7 | 13 | 21 | Pendapat |
| 7 | 14 | 22, 23 | Anak kalimat penjelas dan ketika |
| 8 | 15 | 24 | Memberi dan menerima bantuan |
| 8 | 16 | 25 | Pengandaian |

- Nama tahap dan unit ditulis sendiri.

## Pemetaan per bab

"Lama" = unit di kurikulum atum lama (56 unit, sebelum versi 6) yang sudah membawa pola itu (id butir dipakai ulang). "Baru" = belum ada di kurikulum lama.

| Bab | Pola dari daftar isi buku | Tema kotoba (tema sendiri) | Lama | Baru |
|---|---|---|---|---|
| 1 | N1はN2です, じゃありません, ですか, も, の, さん | nama, negara, pekerjaan, bahasa | U2, U4, U5 | susun ulang |
| 2 | これ/それ/あれ, この/その/あの, そうです, ～か～か, N1のN2, の pengganti, お～ | benda sehari-hari, barang sekolah | U3, U31 | ～か～か, N1のN2 (jenis) |
| 3 | ここ/そこ/あそこ/こちら, どこ/どちら, N は tempat です, こ・そ・あ・ど | toko serba ada, lantai, harga | U7, U30, U34 | N の (produk negara) |
| 4 | 今～時～分, V ます/ません/ました/ませんでした, N(waktu)に, から～まで, と, ね | jam, kegiatan harian, hari | U8, U9, U14, U15, U18 | susun ulang |
| 5 | へ行きます/来ます/帰ります, どこ[へ]も, で (kendaraan), と, いつ, よ | kendaraan, tanggal, hari libur | U10, U13, U32 | いつ, どこ[へ]も |
| 6 | を V, をします, 何をしますか, で V, ませんか, ましょう | makanan, kegiatan akhir pekan | U14, U16, U19 | susun ulang |
| 7 | で (alat), ～語で, あげます/もらいます, もう～ました | keluarga, alat, hadiah | U11, U20, U33, U49 | "kata/kalimat" は ～語で |
| 8 | kata sifat i dan na, adj+N, が (tetapi), とても/あまり, どうですか, どんな | warna, rasa, kota | U21, U22, U23 | susun ulang |
| 9 | あります/わかります, 好き/嫌い/上手/下手, どんな, よく/だいたい/たくさん/少し/全然, から, どうして | musik, olahraga, film | U25, U47 | どうして, kata keterangan frekuensi |
| 10 | あります/います, tempat に N が, N は tempat に, posisi, や | isi rumah, posisi | U26, U27, U28 | susun ulang |
| 11 | menghitung kuantitas, kata bilangan, ～回, だけ | menu, menghitung, jumlah orang | U12, U29, U30 | ～回, だけ |
| 12 | lampau (nomina dan adj), より, どちらが, 一番, adj の | perayaan, cuaca, musim | U10, U23, U24, U46 | susun ulang |
| 13 | が欲しい, V たい, に行きます, どこか/何か, ご～ | di kota, belanja | U35, U44, U45 | susun ulang |
| 14 | kelompok kata kerja, bentuk て, てください, ています, ましょうか, が (subjek), すみませんが | stasiun, arah, minta tolong | U34, U36, U37, U38 | susun ulang |
| 15 | てもいいです, てはいけません, ています (keadaan), に V | pekerjaan, keluarga | U39, U40, U41 | susun ulang |
| 16 | menyambung kalimat, てから, N1はN2がadj, どうやって, どれ/どの | cara memakai mesin dan ATM | U42, U43 | adj て, どうやって |
| 17 | bentuk ない, ないでください, なければなりません, なくてもいいです, までに | badan, penyakit | U41, U52 | なければ, なくても, までに |
| 18 | bentuk kamus, ことができます, しゅみは～こと, まえに, なかなか, ぜひ | hobi, gerakan | U16, U51 | できます, こと |
| 19 | bentuk た, たことがあります, たり～たり, なります | budaya, hiburan | U53 | ことがあります, なります |
| 20 | bentuk sopan dan biasa, percakapan biasa | cara memanggil orang | U54 | susun ulang |
| 21 | と思います, と言います, でしょう, でも, ないと | jabatan, pendapat | U24 | hampir semua |
| 22 | anak kalimat penjelas benda, ましょうか | pakaian | tidak ada | baru |
| 23 | とき, と (kondisi), が adj, を (gerakan berpindah) | jalan, lalu lintas | U34, U48 | と, を (berpindah) |
| 24 | くれます, てあげます/もらいます/くれます, は～が | tukar hadiah | U49 | bentuk て + あげます dkk |
| 25 | たら, ても, もし, subjek anak kalimat | seumur hidup | tidak ada | baru |

Ringkasnya: bab 1 sampai 15 sebagian besar susun ulang dari konten yang ada; bab 16 sampai 25 sebagian besar baru (sekitar 10 unit).

## Dampak ke bagian lain

- **Kotoba per unit:** dikenalkan di awal pelajaran (butir baru masuk `items.json` dan `stages.json`), sisanya dipakai di kalimat. Kata lama dipakai ulang dengan id yang sama.
- **Tes penempatan:** pos kosakata tetap per tahap (8 tahap), isinya diganti sesuai bab di tiap tahap (`checkpoint` di `t1.py` sampai `t8.py`). Pencarian unit kini di antara 2 unit per tahap, jadi cukup satu unit yang diuji (unit pertama tahap itu).
- **Progres pengguna lama:** di-reset lewat `CURRICULUM_VERSION` 6 dan `resetCurriculum` (`store.ts`); XP, streak, lencana, dan butir SRS yang masih ada tetap disimpan.
- **Kostum dan puzzle:** 3 kostum per tahap tetap. Karena satu tahap kini 24 sesi untuk 27 keping, setiap sesi memberi keping dan tiga sesi memberi dua.
- **Pertumbuhan kucing:** kurva XP dipadatkan supaya semua bentuk tetap muncul dalam 16 unit (anak Lv 3, remaja Lv 8, muda Lv 17, dewasa Lv 24).
- **Terjemahan Inggris:** setiap teks baru ditambahkan ke `content/i18n/en.json`.
- **Suara:** Chirp 3 HD dan Azure butuh kartu pembayaran, VOICEVOX terlalu bergaya anime, dan suara Windows atau Edge tidak boleh direkam untuk aplikasi. Suara utama sekarang rekaman Kokoro (Apache 2.0, suara jf_alpha) yang sama di semua perangkat; suara bawaan perangkat jadi cadangan dan bisa dipilih di Pengaturan. Huruf dan kata satu suku kata tanpa suara.

## Urutan kerja

1. Generator konten di repo (`tools/content-generator`). Selesai.
2. Bentuk soal (isi bagian kosong satu kata utuh dengan terjemahan, susun kalimat dua arah, pilih kalimat, ubah bentuk, porsi 75/25). Selesai.
3. Unit 1 sampai 16, ulangan unit, ujian tahap, dan paket fokus. Selesai.
4. Tes penempatan, reset progres, dan kamus Inggris. Selesai.
5. Suara: rekaman Kokoro jadi suara utama, suara perangkat jadi cadangan, VOICEVOX dihapus. Selesai.

## Pertanyaan terbuka

- Cara pindah dunia (Kota 1 ke Kota 2) di peta, dan apakah dunia 2 terkunci sampai dunia 1 selesai.
