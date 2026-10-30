# 23. Tantangan kilat di tab Ulangan

Status: **tahap pertama selesai**, lihat Hasil di bawah. Berasal dari pilihan 9 (30 Oktober 2026).

## Tujuan

Mengulang materi tanpa terasa seperti ulangan: mode 60 detik yang cepat, dengan skor terbaik yang bisa dikejar.

## Bentuk

- Kartu baru di "Latihan pilihan" tab Ulangan: **Tantangan kilat**.
- 60 detik, soal datang terus selama waktu masih ada. Soal hanya dari butir yang sudah dipelajari: pasangkan cepat, dengar lalu pilih, pilih arti, dan pilih kata.
- Jawaban benar menambah poin dan memperpanjang kombo, salah tidak mengurangi poin tapi memutus kombo. Bonus waktu +2 detik di setiap kelipatan kombo 5.
- Akhir: skor, skor terbaik, dan kucing yang bereaksi (bersorak kalau memecahkan rekor).
- Pilihan cakupan: **unit terakhir** atau **semua yang sudah dipelajari**.

## Aturan

- Jawaban dicatat ke SRS lewat `applyAnswers` seperti latihan lain, tapi tanpa XP berlebihan: XP mengikuti jumlah benar dengan batas yang sama seperti sesi latihan, supaya tidak jadi cara cepat menimbun XP.
- Skor terbaik disimpan di `progress.lessons['kilat']` (`bestAccuracy` dipakai untuk skor terbaik, `timesCompleted` untuk jumlah main), tanpa migrasi.
- Hormati `prefers-reduced-motion`: penghitung waktu tetap jalan, animasinya dimatikan.

## Yang perlu diputuskan pemilik proyek

1. Waktunya 60 detik, atau ada pilihan 30 dan 90?
2. Perlu dibuka juga dari peta (misalnya di bantalan paw yang sudah selesai)?

## Kriteria selesai

Tantangan bisa dimainkan dari tab Ulangan, skor terbaik tersimpan, jawaban masuk SRS, muat di 375 x 660, dan ada tes e2e.

## Hasil (30 Oktober 2026)

Keputusan yang diambil: hanya 60 detik, dibuka dari tab Ulangan saja (tidak dari peta). Cakupannya "Yang baru dipelajari" (20 kata terakhir) dan "Semua kata". Pasangkan cepat tidak ikut di tantangan karena sudah punya latihan sendiri; soalnya pilih arti, pilih kata, dan dengar.
