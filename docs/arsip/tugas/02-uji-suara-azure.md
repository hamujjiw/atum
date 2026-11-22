# 02. Uji suara Azure Speech

## Tujuan

Membandingkan suara Azure dengan rekaman Kokoro yang sekarang, lalu pemilik proyek memutuskan apakah atum pindah ke Azure.

## Persiapan oleh pemilik proyek (bukan oleh Claude)

1. Azure Portal: buat resource **Speech**. Pilih paket F0 (gratis) kalau tersedia, kalau tidak S0.
2. Pasang budget alert di Cost Management (misalnya US$5).
3. Simpan `AZURE_SPEECH_KEY` dan `AZURE_SPEECH_REGION` sebagai secret di pengaturan environment sesi. **Jangan ditempel di chat.**

## Yang dibuat

1. Skrip `scripts/voice/azure.mjs`: memanggil REST API Text to Speech Azure dengan SSML, membaca kunci dari variabel lingkungan, lalu menyimpan MP3 ke folder keluaran.
2. Satu set contoh di scratchpad (bukan di repo):
   - sekitar 10 kalimat atum dari `content/` (pendek, panjang, tanya, berkanji, ada partikel は/へ/を),
   - versi pelan dari 3 kalimat,
   - 10 huruf kana tunggal (あ, か, し, つ, ん, が, きゃ, ア, ヴ, っ dalam kata),
   - 3 kanji tunggal dengan bacaan yang ditentukan lewat SSML (`<phoneme>` atau `<sub alias>`), misalnya 安, 気, 学,
   - masing-masing dengan 2–3 suara perempuan Jepang (misalnya `ja-JP-NanamiNeural`, `ja-JP-AoiNeural`, `ja-JP-MayuNeural`), plus klip Kokoro yang sudah ada untuk perbandingan.
3. Satu halaman HTML sederhana atau daftar berkas supaya pemilik proyek bisa mendengarkan berdampingan.

## Hal yang dicatat untuk keputusan

- Kualitas: kewajaran intonasi, partikel, bunyi panjang, huruf kecil, desis akhir です/ます.
- Huruf tunggal: kalau jernih, kebijakan "huruf tanpa suara" (`isSilent` di `src/domain/voice.ts`) bisa diubah.
- Biaya: jumlah karakter seluruh teks (`scripts/voice/texts.mjs`) dikali tarif. Sebutkan bahwa tarif harus dicek di halaman Azure.
- Ketentuan pemakaian hasil suara di aplikasi publik: tunjukkan halaman ketentuan Microsoft yang relevan, jangan menyimpulkan sendiri.

## Jangan dulu

Jangan mengganti `npm run voice`, paket suara, atau halaman Sumber sebelum pemilik proyek memilih. Itu jadi tugas lanjutan.

## Keputusan (31 Oktober 2026)

Pemilik proyek mendengarkan contoh (tujuh suara dan contoh obrolan per kucing) lalu memilih Azure, dengan paket F0.

- Soal pelajaran dan semua teks tanpa pembicara: **Nanami**.
- Obrolan dan cerita bergambar: Atum **Masaru** (Multilingual), Ace **Naoki**, Miko **Shiori**, Mochi **Mayu**, kucingmu **Aoi** (tetap, tidak bisa dipilih).
- Keita dan Daichi tidak dipakai (kurang pas, terutama untuk huruf tunggal).
- `npm run voice` sekarang memakai Azure (`scripts/voice/synth.mjs`), Kokoro tetap ada sebagai `npm run voice:kokoro`. Halaman Sumber mencantumkan Azure AI Speech.
- Huruf tunggal Azure terdengar jernih, tapi `isSilent` belum diubah: menunggu keputusan apakah tab Huruf diberi suara.
