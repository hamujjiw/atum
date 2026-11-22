# Prompt untuk Opus

Pekerjaan yang butuh penilaian, gambar, atau tulisan, dan selalu berhenti untuk persetujuan pemilik proyek. Tempel satu prompt ke **satu sesi Opus baru**. Langkah kode ada di `docs/arsip/Prompt_Sonnet_atum.md`; urutan keseluruhan di `docs/arsip/Rencana_Eksekusi_atum.md`.

Hasil Opus selalu berupa bahan yang siap dipakai Sonnet (berkas aset atau naskah data), bukan kode aplikasi.

## O1. Desain kostum (satu batch per sesi)

Diulang untuk setiap batch di PRD Kostum Bagian 9.4. Ganti `<batch>` dengan nomor dan daftar kostumnya, misalnya `1: katak, usagi, onigiri, koki, syal, raja`.

```
Baca CLAUDE.md, lalu docs/PRD_Kostum_atum.md Bagian 9 (arah gaya, katalog, aset, alur desain). Tugas ini desain, bukan kode aplikasi: jangan mengubah berkas di src/ selain src/assets/costume/, dan jangan menyentuh produksi.

Batch: <batch>.

1. Pelajari rig kucing remaja: src/assets/cat/rig/atum-remaja.svg (bagian berkelas whole, body, head, head-move, arm-r-move, ear-l/r, dan titik putar --o-* di atribut style), src/components/ui/CatRig.tsx dan CatRig.module.css (cara bagian digerakkan), dan src/components/ui/coatArt.ts (corak bulu pengguna yang harus tetap terlihat di bawah kostum). Kostum digambar di koordinat rig remaja (viewBox -22.9 -43.4 285.7 285.7) dengan grup back, body, head, face-frame, dan prop (Bagian 9.3).
2. Gambar setiap kostum sebagai SVG berlapis mengikuti 7 prinsip gaya di Bagian 9.1: tudung kigurumi dengan bukaan wajah bulat, badan pendek dan sederhana, warna pastel rata, garis siluet 3,6 dengan warna garis maskot dan detail dalam sekitar 2,4, properti kecil di tangan kanan, topi untuk profesi, wajah kucing tidak pernah tertutup. Acuan dari pemilik proyek bergaya Chiikawa; ambil gayanya saja, jangan menyalin karakter atau kostum Chiikawa.
3. Buat satu lembar desain sebagai artifact claude.ai: untuk tiap kostum tampilkan kucing remaja asli (SVG rig, disisipkan seperti CatRig) memakai kostum itu dalam suasana hati idle, happy, dan cheer; corak bulu belang macan abu dan putih polos; latar terang dan gelap; ukuran petak Toko (sekitar 110 px); dan nama, kategori, serta tingkat harganya. Periksa sendiri sekali lewat tangkapan layar bahwa tidak ada bagian kepala atau telinga yang menyembul keluar tudung dan tidak ada yang lepas saat lengan bergerak.
4. Berikan tautan artifact ke pemilik proyek dan tunggu. Revisi sampai disetujui. Pemilik proyek boleh membuang, menambah, atau memindah tingkat kostum; catat perubahannya.
5. Setelah disetujui: simpan setiap kostum sebagai src/assets/costume/<id>.svg (grup dan atribut data-hide-ears, data-tier, data-category sesuai Bagian 9.3), perbarui tabel katalog di PRD Kostum Bagian 9.2 kalau ada perubahan, commit hanya berkas aset dan PRD itu, push, lalu tulis di ringkasan prompt K6 untuk Sonnet yang sudah terisi (daftar id dan tautan artifact).
```

## O2. Naskah 8 cerita Okayama

```
Baca CLAUDE.md, lalu docs/PRD_Tegami_atum.md Bagian 5.3 (ritme per tahap) dan docs/Keputusan_atum.md bagian Ngobrol, cerita, dan kota (aturan cerita bergambar). Tugas ini penulisan naskah, bukan kode aplikasi: jangan mengubah berkas di src/ dan content/.

Tulis 8 cerita untuk unit kedua tiap tahap Okayama: k2-u2, k2-u4, k2-u6, k2-u8, k2-u10, k2-u12, k2-u14, k2-u16.

1. Pelajari bentuk cerita yang sudah ada: tools/content-generator/mnn1/stories.py (story, panel, line, ask; kalimat diambil dari pelajaran lewat said() supaya ada rekamannya) dan content/stories.json. Pelajari cara memeriksa kosakata dari tools/content-generator/tegami/check_naskah.py.
2. Ceritanya menyambung: kucingmu tinggal di Okayama, dan isi tiap cerita memakai pola tahap itu (lihat judul dan pola unit di content/stages.json). Cerita boleh menyinggung surat di tahap yang sama (docs/Naskah_Surat_atum.md). Kucing tidak saling menyebut nama dalam bahasa Jepang; nama hanya di narasi; baris kucingmu berlabel Kamu. 4 sampai 6 panel, 2 sampai 3 soal paham berbahasa Indonesia dengan satu jawaban benar.
3. Setiap baris Jepang harus kalimat yang sudah ada di pelajaran sampai unit cerita itu (persis, supaya said() menemukannya dan rekamannya ada). Buat pemeriksa kecil tools/content-generator/tegami/check_cerita.py dengan pola check_naskah.py yang memastikan ini, dan jalankan sampai 0 masalah.
4. Simpan naskah sebagai data di tools/content-generator/tegami/cerita_okayama.py (narasi Indonesia dan Inggris, latar dari 11 latar obrolan, kucing dan suasana hatinya, pakaian, baris, soal), lalu tulis tampilan bacanya di docs/Naskah_Cerita_Okayama_atum.md.
5. Tunjukkan naskah ke pemilik proyek dan tunggu. Revisi sampai disetujui. Setelah disetujui, commit berkas data, pemeriksa, dan dokumen itu saja, push, lalu sebutkan bahwa langkah T9 di docs/arsip/Prompt_Sonnet_atum.md siap dijalankan.
```
