# 08. Lepas Minna no Nihongo dari aplikasi dan dokumen

## Tujuan

Tidak ada lagi nama atau rujukan Minna no Nihongo (MNN) di bagian yang dilihat publik: aplikasi, konten, materi promosi, dan dokumen di repo publik. atum memakai kurikulum sendiri.

## Yang diubah

1. **Teks antarmuka** (`src/strings/id.ts` dan `en.ts`): cari "Minna", "MNN", "3A Corporation", "Shokyu", "bab". Yang ditemukan saat ini antara lain:
   - lencana dan isi slide jejak di `/kenalan` ("Mengikuti Minna no Nihongo 1"),
   - halaman Tentang bagian Urutan materi dan catatan merek dagang,
   - halaman Sumber (entri buku),
   - kalimat "Lanjutan materi dari Minna no Nihongo Shokyu II ...".

   Ganti dengan penjelasan kurikulum atum: tangga tata bahasa yang rapi dengan kalimat alami sehari-hari. Tanpa klaim tingkat ujian (N5, JLPT, dan sejenisnya).
2. **Kode:** komentar dan nama yang menyebut MNN (misalnya di `src/domain/progressModel.ts`). Nama folder generator `tools/content-generator/mnn1/` boleh diganti (misalnya `kota1/`) **hanya** kalau tidak mengubah id konten. Kalau ragu, biarkan nama folder dan ubah dokumentasinya saja.
3. **Konten:** cari "Minna" dan "bab" di `content/` lewat generator (bukan edit JSON langsung).
4. **Dokumen:** `CLAUDE.md` (aturan teks antarmuka soal MNN, bagian kurikulum, peta jejak), `docs/Pemetaan_MNN1_atum.md` (ganti nama dan isi jadi dokumen kurikulum Kota 1, atau pindahkan ke catatan internal), `docs/arsip/Roadmap_atum.md`.
5. **Materi promosi:** `tools/promo-video/` kalau menyebut MNN.

## Catatan

- Jangan mengubah urutan atau isi pelajaran di tugas ini. Penulisan ulang konten ada di tugas 09.
- Riwayat git lama tetap memuat nama itu, dan itu tidak apa-apa.

## Kriteria selesai

`grep -ri "minna\|みんなの\|3A Corporation"` di `src/`, `content/`, `docs/`, `tools/`, dan `CLAUDE.md` tidak menemukan apa pun kecuali yang disengaja dan dijelaskan. Semua pemeriksaan dan tes e2e lolos (perbarui tes yang mencari teks lama).
