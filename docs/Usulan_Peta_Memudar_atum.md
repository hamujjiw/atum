# Usulan Visual: Peta yang Memudar (Tugas 10)

Status: **usulan visual untuk pilihan pemilik** (kode di `src/domain/` dan `PawMap.tsx` menyusul setelah pemilik memilih opsi).

## Latar belakang

Paw yang sudah selesai tampil emas cerah di peta (`PawMap.tsx`), termasuk Paw yang memakai label **"Lolos dari rumah"** (PR #173). Ketika banyak butir SRS dari sebuah Paw yang sudah selesai jatuh tempo (`due <= now`), peta sebaiknya memberi isyarat lembut agar pengguna tahu Paw mana yang mulai perlu diulang, tanpa terlihat seperti Paw terkunci (`padLocked`) dan tanpa menabrak label `"Lulus"` / `"Lolos dari rumah"`.

## Gambar perbandingan 3 opsi

Tersimpan di cabang bukti `bukti/gemini-peta-memudar`:
- [`opsi-peta-memudar.png`](https://github.com/hamujjiw/atum/blob/bukti/gemini-peta-memudar/opsi-peta-memudar.png)

### Opsi A — Pudar lembut + pil ajakan di atas Paw (Rekomendasi)
- **Tampilan:** jari dan bantalan Paw yang selesai sedikit meredup (`opacity: 0.72` + `saturate(0.55)` atau token warna pudar khusus) sehingga tetap jelas emas/selesai dan sangat berbeda dari abu-abu terkunci. Di atas Paw muncul tombol pil lembut `"↻ N butir perlu diulang"` (sasaran ketuk ≥ 44 px) yang langsung membuka sesi Ulangan / lembar Paw tersebut.
- **Label `"Lolos dari rumah"`:** tetap utuh 100% di bantalan.
- **Untung:** paling ramah, jelas, dan langsung bisa diketuk; aman di mode terang dan gelap lewat token.
- **Rugi:** menambah satu baris kecil (~36–44 px) di atas Paw yang sedang jatuh tempo.

### Opsi B — Tepian putus-putus + titik pengingat di bantalan
- **Tampilan:** jari dan bantalan memakai isian emas pucat dengan garis tepi putus-putus (`dashed`) dan titik warna utama di pojok bantalan; teks bantalan berubah menjadi `"Ulang lagi"` (kecuali bila `"Lolos dari rumah"`, label tetap dipertahankan).
- **Untung:** tidak menambah tinggi vertikal peta.
- **Rugi:** mengubah gaya tombol mochi dan ajakan mengulang kurang jelas dibanding tombol pil.

### Opsi C — Pudar lembut + cincin putus-putus di sekeliling bantalan
- **Tampilan:** gabungan pudar lembut (seperti Opsi A), pil `"↻ Segarkan ingatan"`, ditambah cincin putus-putus di sekeliling bantalan.
- **Untung:** sangat menonjol secara visual.
- **Rugi:** agak ramai jika beberapa Paw jatuh tempo bersamaan.

## Rencana logika di `src/domain/` (berlaku untuk semua opsi)

- Fungsi murni baru (mis. `pawFreshness(unit, srs, now)` di `src/domain/pawFreshness.ts`):
  - Hanya berlaku untuk Paw dengan `unit.status === 'completed'` (Paw terkunci dan sedang berjalan tidak pernah memudar).
  - Menghitung jumlah butir SRS milik Paw tersebut yang sudah dipelajari dan jatuh tempo (`due <= now`).
  - Memudar aktif bila minimal **3 butir** (atau **≥ 30%** butir Paw yang pernah dipelajari) jatuh tempo, sehingga 1 kata yang baru jatuh tempo hari ini tidak langsung memudarkan seluruh Paw.
- Semua warna memakai token `tokens.css` (mode terang dan gelap); tidak menambah kolom database maupun mengubah `CURRICULUM_VERSION`.

## Keputusan yang diperlukan dari pemilik

1. Pilih tampilan: **Opsi A** (rekomendasi), **Opsi B**, atau **Opsi C**?
2. Saat ajakan mengulang diketuk, langsung masuk ke **sesi Ulangan** (`/ulangan/sesi`) atau membuka **lembar Paw / tombol ulangi Paw**?
3. Ambang memudar: **≥ 3 butir atau ≥ 30% butir Paw jatuh tempo** sudah pas?
