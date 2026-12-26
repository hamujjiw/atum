# Pratinjau Mandarin

Halaman coba untuk pemilik (keputusan 23 Desember 2026: fokus nada dan hanzi). Tidak terhubung ke aplikasi: tidak ada rute, menu, atau berkas di `public/`, jadi pengguna tidak melihat apa pun.

Isinya Stasiun Nada (tiga latihan dan satu tes), enam hanzi (kenalan, urutan goresan, lalu diuji lagi tanpa pinyin), dan Paw 1 "Halo" yang menggabungkan keduanya. Hanzi dan Paw 1 terbuka sesudah tes nada lulus 8 dari 10.

```sh
python3 suara.py <folder wav>                       # rekam dan ukur nada (butuh AZURE_SPEECH_KEY, numpy, praat-parselmouth, ffmpeg)
python3 -I goresan.py <data hanzi> goresan.json     # garis tengah goresan dari paket hanzi-writer-data
node tools/pratinjau-mandarin/bangun.mjs <keluaran.html>
node tools/pratinjau-mandarin/telusuri.mjs <keluaran.html> <folder foto> 375 660
```

- Suara hanya rekaman Azure. Nada tiap suku kata diukur dari gelombang suaranya; klip yang nadanya kurang jelas dibuang.
- Goresan berasal dari Make Me a Hanzi lewat hanzi-writer-data, berlisensi Arphic Public License.
- Hanzi yang belum dipelajari memakai pinyin di atasnya, yang sudah dipelajari tanpa pinyin.
- Isi belum dibaca penutur asli. Itu syarat sebelum ada pengguna yang melihatnya.
