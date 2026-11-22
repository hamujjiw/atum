# 03. Perbaiki suara pelan (DITUNDA, digabung ke migrasi Azure)

**Status 29 Oktober 2026:** tidak dikerjakan sendiri. Kalau atum pindah ke Azure (tugas 02), semua klip dibuat ulang, termasuk versi pelan (SSML `prosody rate`), jadi memperbaiki klip pelan Kokoro sekarang sia-sia. Pemeriksaan awal: semua 302 soal dengar (L02) punya klip pelan di `index.json`, jadi masalahnya bukan data yang hilang. Kalau Azure batal dipakai, kerjakan tugas ini dari awal.

## Masalah

Pemilik proyek melaporkan suara pelan (tombol kura-kura) tidak berfungsi.

## Langkah

1. **Reproduksi dulu** sebelum mengubah apa pun. Jalankan `npm run dev`, buka soal dengar atau gelembung kalimat, tekan tombol pelan. Cek juga di build produksi (`npm run build` lalu `npx vite preview`), karena paket suara dimuat berbeda.
2. Telusuri alurnya:
   - tombol pelan di komponen soal dan `Speech.tsx`,
   - `audioService.play` di `src/services/local/audioService.ts` (parameter `slow`, `hasClip`, `clipBuffer`, cadangan `speak`),
   - kunci klip `voiceKey` di `src/domain/voice.ts` dan isi `src/assets/voice/index.json`: apakah versi pelan memang ada untuk teks itu?
   - `slowSpeechText` di `src/domain/slowSpeech.ts` untuk cadangan suara perangkat,
   - `scripts/voice/texts.mjs`: teks mana yang dibuatkan versi pelan.
3. Tentukan akar masalahnya: klip pelan tidak dibuat, kunci tidak cocok, tombol tidak meneruskan `slow`, atau cadangan perangkat gagal (misalnya di iPhone).
4. Perbaiki di akar masalahnya, dengan perubahan sekecil mungkin.
5. Tambahkan tes e2e atau domain yang memastikan versi pelan dipilih untuk teks yang punya klip pelan.

## Catatan

- Kalau perbaikannya butuh membuat ulang klip (`npm run voice`), laporkan dulu ke pemilik proyek, karena keputusan Azure (tugas 02) bisa mengubah seluruh pipeline suara.
- Opsi kecepatan 0,75 boleh diusulkan, tapi jangan ditambahkan tanpa persetujuan.

## Kriteria selesai

Tombol pelan memutar versi pelan di dev dan build produksi, di Chrome desktop dan Safari iPhone (atau simulasi viewport iPhone kalau perangkat tidak tersedia), dan ada tes yang mencegah masalah ini kembali.
