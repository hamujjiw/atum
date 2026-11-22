# 09. Kurikulum Kota 1 (Fukuoka): bahasa Jepang alami

## Tujuan

Menulis ulang Kota 1 supaya kalimatnya alami dan berguna untuk siapa saja (pemula, wisatawan, penikmat budaya), bukan kosakata kaku khas buku teks (karyawan bank, peneliti, interogasi "anata").

## Tahap 1: dokumen dulu (wajib disetujui sebelum konten diubah)

Buat `docs/Kurikulum_Kota1_atum.md` berisi, untuk setiap unit:

- **can-do** satu kalimat (mis. "bisa memperkenalkan diri dan bilang dari mana asalmu"),
- **pola** yang dikenalkan, urut seperti tangga tata bahasa yang sekarang (partikel, です/じゃないです, これ/それ/あれ, ここ/どこ, いくら, waktu, 〜ます dan bentuknya, dan seterusnya sesuai isi Kota 1 saat ini),
- **kosakata** sehari-hari: salam, makanan dan minuman, barang (HP, dompet, kunci, tas, payung), tempat umum (toilet, stasiun, konbini, toko), angka dan harga, waktu, keluarga, perasaan,
- **situasi** dan latar obrolan kucing (yatai, konbini, stasiun, restoran, jalan),
- **aizuchi dan ungkapan alami** yang dikenalkan (そうですね, なるほど, 大丈夫です, おいしそう, すみません, これ、おねがいします), dengan ragam sopan yang wajar dipakai orang Jepang hari ini (mis. じゃないです lebih umum daripada ではありません untuk percakapan),
- **perkiraan tingkat** secara realistis dari isinya, hanya untuk catatan internal.

Kata seperti 学生 dan 先生 boleh tetap ada tapi tidak jadi pusat pelajaran awal. Pekerjaan kantoran khas buku teks dibuang atau dipindah jauh ke belakang.

## Tahap 2: rencana migrasi (bagian dari dokumen yang sama)

- Tujuan: pengguna hanya mengalami **satu** perubahan besar, dirilis bersamaan dengan struktur Kota (tugas 11).
- Pertahankan id pelajaran dan unit sebisa mungkin. Butir kosakata yang tetap ada mempertahankan id-nya; kata baru masuk dengan id baru; kata yang dibuang tidak menghapus hafalan secara diam-diam.
- Kalau reset tidak terhindarkan: pakai mekanisme `CURRICULUM_VERSION` dan `resetCurriculum` yang sudah ada, dengan pemberitahuan (modal `notice`) yang menjelaskan perubahannya. Jelaskan apa yang tetap (XP, streak, kucing, lencana) dan apa yang diulang.
- Sertakan dampaknya ke tes penempatan (`placement.json`, pos kosakata) dan ujian tahap.

## Tahap 3: konten (setelah dokumen disetujui)

- Ubah spesifikasi `tools/content-generator/` (t1–t8, `focus.py`, `chats.py`), bangun ulang dengan `build.py`, rapikan dengan Prettier, jalankan `check:content`.
- Terjemahan Inggris ditulis bersama di spesifikasi.
- Perbarui suara (pipeline mengikuti keputusan tugas 02).
- Perbarui tes e2e yang bergantung pada kalimat lama.

## Kriteria selesai

Dokumen disetujui pemilik proyek, konten lolos `check:content`, tidak ada klaim tingkat ujian, dan migrasi diuji dengan data pengguna lama (tes e2e cloud dengan Supabase tiruan).
