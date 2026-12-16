"""Soal tata bahasa Latihan soal N4 dan N3 (Keputusan bagian 2, Latihan soal): kurung di pola yang diajarkan Paw 37
sampai 156, empat pilihan seperti JLPT. Barisnya ada di pola_isian.json, satu tabel dengan soal isian Paw (Pedoman G47),
supaya Paw dan Latihan soal tidak berbeda isi: (Paw yang mengenalkan pola, kunci pola, kalimat Paw dengan 【jawaban】, tiga
pengecoh). Baris bertanda (unsur kelima: 'arti' atau 'paw') hanya untuk soal Paw dan tidak dibaca di sini. Level tiap
baris ditentukan nomor Paw-nya (latsol.py, Bank.pola); N5 belum punya baris dan tetap isian partikel.

Aturan menulis (G44, soal cacat tidak boleh lolos):
- Kalimatnya harus kalimat Paw sungguhan untuk pola itu (latihan susun atau isi, kalimat dengar atau baca, atau contoh
  tulis), supaya kosakata, kanji, dan artinya sudah diajarkan. Generator menolak kalimat yang tidak ada di Paw.
- Pengecoh harus membuat kalimat yang salah: tidak bisa tersambung ke bagian sebelum kurung, atau artinya jelas tidak
  cocok dengan kalimatnya. Jangan pakai sinonim yang juga benar (が dan の pun, ために dan ように, ところ dan ばかり,
  ことにする dan ことになる, 〜わけではない dan 〜わけがない tanpa konteks yang membedakan).
- Pengecoh tidak boleh menghasilkan kalimat yang ada di Paw mana pun (diperiksa generator dan check:content).
- Baca tiap kalimat hasil substitusi sebagai kalimat utuh tanpa konteks, karena soal tidak punya terjemahan: kalau ada
  orang yang mungkin menganggapnya benar, ganti pengecohnya. Jangan pakai penghubung sebab (ので, ために, のおかげで),
  lawan (のに, くせに, ものの, ながら), atau tambahan (うえに, ばかりか) bila kalimatnya masih masuk akal dengan itu, dan
  jangan pakai sinonim pola jawabannya. Pakai sambungan yang tidak mungkin (ついでに atau たびに setelah kata sifat) atau
  arti yang jelas tidak masuk akal (temuan peninjau PR #257: おかげで, のに, dan ので tadinya bisa dianggap benar).
- Pola yang di sumber bernama berlabel N2 atau N1 dan tidak berlabel N3 tidak dibuat soal (penyelarasan pola N3,
  12 Desember 2026): 27 baris dikeluarkan, tersisa 83.
- Jawaban dan pengecoh pendek, 2 sampai 8 huruf, dan berbentuk sama. Kalau kalimat Paw menulis pola dengan kanji
  (一方, 最中, 向け, 合う), tulis 【kanji|kana】 supaya pilihannya tetap kana dan jawabannya tidak kelihatan dari ejaannya.
"""

import json
import os

# Perbaikan khusus Latihan soal (tanpa mengubah pola_isian.json yang dipakai bersama soal L09 Paw):
# hilangkan kalimat ambigu (かみは二まい tanpa kanji) dan pengecoh bentuk palsu (でしたです, たばます, させせられました).
_OVERRIDES = {
    (5, 'counter'): ('ペンは【一本|いっぽん】です', ['いちまい', 'ひとり', 'いっさい']),
    (7, 'masu'): ('先生は【食べます|たべます】', ['たべたり', 'たべたら', 'たべても']),
    (9, 'aru'): ('テレビが【あります】', ['います', 'あったら', 'あっても']),
    (9, 'iru'): ('ねこが【います】', ['あります', 'いたら', 'いても']),
    (49, 'ndesu'): ('あたまが痛い【んです】', ['なんです', 'なのです', 'だからです']),
    (49, 'ndesuka'): ('どこへ行く【んです】か', ['なんです', 'なのです', 'でした']),
    (50, 'ndesuga'): ('案内所へ行きたい【んです】が、近いですか', ['なんです', 'なのです', 'でした']),
    (50, 'kanou'): ('ひらがなとカタカナが【読めます|よめます】', ['よみます', 'よんだり', 'よんだら']),
    (66, 'shieki-kyoka'): ('店長はスタッフにじゆうにシフトを【選ばせます|えらばせます】', ['えらばせたら', 'えらばせたり', 'えらばせても']),
    (89, 'saserareru'): ('道のそうじを【させられました】', ['させられたら', 'させられたり', 'させられても']),
}

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pola_isian.json'), encoding='utf-8') as _file:
    POLA = [
        (paw, key, *_OVERRIDES[(paw, key)]) if (paw, key) in _OVERRIDES else (paw, key, marked, wrong)
        for paw, key, marked, wrong, *flags in json.load(_file)['baris']
        if not flags
    ]
