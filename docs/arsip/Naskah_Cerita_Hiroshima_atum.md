> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: `content/stories.json`.

# Naskah cerita Hiroshima atum

Naskah obrolan kucing, cerita bergambar, dan surat Tegami untuk Hiroshima baru (18 unit, 9 tahap; `docs/arsip/Pemetaan_Hiroshima_atum.md`). Teks lengkapnya, dengan terjemahan Indonesia dan Inggris, ada di artifact "Naskah Hiroshima" (https://claude.ai/artifact/7qQ9LNFa1sD7GiVh9KXE1s).

## Alur

Kucingmu naik shinkansen dari Fukuoka dan tinggal sendiri di Hiroshima. Atum, Miko, Ace, dan Mochi tetap di Fukuoka (sama dengan surat Tegami dan cerita Okayama), menulis surat, dan bergantian datang menengok karena Fukuoka hanya sejam naik shinkansen. Di akhir kota semuanya datang melepas kucingmu ke Okayama; surat terakhir menanyakan apakah ia sudah tiba di sana.

## Per tahap

Obrolan di unit pertama tiap tahap (versi terbuka tugas paw 4), cerita di unit kedua, surat terbuka setelah tahapnya selesai.

| Tahap | Obrolan | Cerita | Surat |
| --- | --- | --- | --- |
| 1 Hari-hariku | h-u1: baru turun dari shinkansen, tanya jam dan jam buka bank di loket informasi | h-u2 Malam pertama di Hiroshima: Miko membantu pindahan, membandingkan jam tidur | |
| 2 Minggu Ini | h-u3: toko roti tutup hari apa, buka jam berapa | h-u4 Senin bersama Ace: yatai Ace libur hari Senin, cerita akhir pekan | |
| 3 Ayo Pergi | h-u5: rencana ke Miyajima dengan teman kerja (ke mana, dengan siapa, naik apa, jam berapa) | h-u6 Kembang api Miyajima: Atum menolak ajakan festival, lalu janjian Sabtu | h3 Atum: makan ramen Ace, Sabtu depan ke Hiroshima lagi |
| 4 Yang Kusuka | h-u7: mendaftar klub memasak (hobi, suka apa, alasan) | h-u8 Mochi di Hiroshima: kesan kota, ramen, hotel | h4 Miko: musik, film, toko baru dekat stasiun |
| 5 Di Sekitarku | h-u9: kunci hilang sebelum berangkat kerja | h-u10 Okonomiyaki bertiga: Miko dan Ace, memesan dan berapa lama ke Miyajima | h5 Ace: kedainya kini menjual okonomiyaki |
| 6 Liburan | h-u11: ditanya soal liburan ke Miyajima, membandingkan | h-u12 Hadiah untuk Atum: libur musim panas di Fukuoka, Atum ingin ke Miyajima | h6 Mochi: Hiroshima menyenangkan, ingin berenang dan mendaki |
| 7 Minta Tolong | h-u13: meja depan hotel untuk ibu dari Indonesia | h-u14 Pagi di kuil Miyajima: tiket, boleh memotret, dilarang masuk | h7 Atum: terima kasih untuk Miyajima, minta foto |
| 8 Aturan dan Kemampuan | h-u15: di apotek, obat flu tiga kali sehari | h-u16 Pemandu baru: kucingmu memandu Mochi di mesin tiket, jalan, dan karaoke | h8 Miko: festival di taman, belajar menyanyi |
| 9 Teman di Hiroshima | h-u17: ngobrol santai (bentuk biasa) sebelum ke yatai | h-u18 Sampai jumpa, Hiroshima: malam terakhir, hujan, berangkat ke Okayama | h9 Ace dan Mochi: sudah tiba di Okayama? |

## Keputusan

- Semua baris obrolan dan cerita adalah kalimat pelajaran sampai unit itu (rekamannya mengikuti pelajaran). Kucing tidak saling menyebut nama dalam bahasa Jepang.
- Surat h3 dan h5 sampai h9 ditulis ulang: versi lama memakai butir yang sekarang diajarkan lebih lambat (perbandingan, と思います, たり, てあげる, やたい, まいにち dalam kana) dan bertentangan dengan alur baru (teman bertanya "Hiroshima seperti apa" padahal sudah berkunjung). Surat h4 hanya diubah satu kalimat (前 dan います belum diajarkan di h-u8). Batas unit surat sekarang unit terakhir tahapnya (h-u6 sampai h-u18), dan `letters.SKIP_STAGES` untuk Hiroshima dicabut.
- Ace punya kedai sendiri di Fukuoka; kata やたい baru muncul di h-u17, jadi surat sebelumnya menyebut "みせ".
- Papan kota: semua kanji papan sudah diajarkan di Hiroshima atau sesudahnya; ditambah papan 水曜日休み (tutup hari Rabu) yang menyambung obrolan h-u3.
- Surat Kobe k3: げんきになったら menjadi げんきだったら (bentuk なったら tidak lagi ada di pelajaran sebelum Kobe).

## Pemeriksa

- `tegami/check_cerita.py` (Fukuoka dan Hiroshima lewat `check_city`, termasuk tanda baca), `tegami/check_naskah.py`: 0 masalah. すみませんが、 dianggap sudah berkoma. Baris cerita Okayama yang punya arti sendiri hanya dicek butirnya.
- `scripts/check-content.mjs`: pengecualian ritme Hiroshima dicabut; konten valid.
- `jembatan.py` 0 pelanggaran; Pedoman strict Fukuoka dan Hiroshima 0.

## Berkas

`tools/content-generator/kota2h/chats2h.py`, `kota2h/stories2h.py`, `tegami/naskah.py`, `mnn1/signs.py`. Suara belum direkam (sesi lain): `npm run voice` perlu dijalankan ulang untuk teks surat yang baru.
