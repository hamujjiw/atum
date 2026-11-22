# 04. Tombol lapor soal

## Tujuan

Pengguna bisa melaporkan soal yang salah (terjemahan aneh, furigana salah, suara terpotong, jawaban benar ditolak). Ini sumber masukan kualitas yang paling murah.

## Yang dibuat

1. **Migrasi Supabase** tabel `content_reports`: `id`, `user_id` (default `auth.uid()`), `question_id`, `lesson_id` atau konteks sesi, `kind` (pilihan tetap), `note` (teks bebas, dibatasi panjangnya), `app_version`, `locale`, `created_at`.
   - RLS: pengguna login hanya boleh **insert** baris miliknya sendiri. Tidak ada select, update, atau delete untuk pengguna. Admin membaca lewat dasbor atau fungsi khusus admin.
   - Batasi panjang `note` (misalnya 500 karakter) dengan constraint.
   - Tulis migrasinya, **jangan diterapkan** sebelum pemilik proyek setuju.
2. **Lewat lapisan layanan** (`CLAUDE.md` aturan 2): fungsi baru di layanan yang sesuai (misalnya `progressService.reportQuestion` atau layanan kecil baru). Tamu dan mode tanpa Supabase menyimpan laporan secara lokal atau menampilkan pesan bahwa perlu login. Pilih yang paling sederhana.
3. **Tombol bendera kecil** di layar soal dan di lembar umpan balik. Membuka lembar bawah (`BottomSheet`) berisi pilihan jenis masalah dan kolom catatan opsional. Label ikon dalam bahasa Indonesia, teks di `src/strings/id.ts` dan `en.ts`.
4. Tidak boleh mengganggu alur soal: tidak memutus kombo, tidak dihitung sebagai jawaban.

## Kriteria selesai

- Laporan masuk ke tabel (cek dengan Supabase tiruan di `tests/e2e/fakeSupabase.ts` untuk tes cloud).
- Muat di 375 x 660 tanpa gulir, area ketuk minimal 44 px.
- Tes e2e: membuka lembar lapor, memilih jenis, mengirim, lalu soal tetap bisa dilanjutkan.
