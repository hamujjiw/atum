# Kota 7 (Nagoya, N3): kerangka kota dan delapan tahap lama (id tahap 50 sampai 57) untuk kartu kota dan surat;
# materinya 24 Paw (133–156) di n3/nagoya24.py, petanya 12 tahap Paw seperti Osaka dan Kyoto.
from core import *

city('nagoya', 'Nagoya', '名古屋', 'なごや',
     'Menengah: kastil, pabrik mobil, kuliner khas, bisbol, dan berita kota.',
     'Intermediate: the castle, car factories, local food, baseball, and city news.',
     level=('Menengah', 'Intermediate'),
     can=[('Menjelaskan arti, batas, dan perbandingan', 'Explain meanings, limits, and comparisons'),
          ('Membaca pengumuman dan berita singkat', 'Read notices and short news'),
          ('Menyatakan tekad dan hal yang hampir terjadi', 'Express resolve and near misses'),
          ('Menolak dan menanggapi dengan sopan', 'Decline and respond politely')])

STAGES_NAGOYA = [
    (50, 'Tiba di Nagoya', 'Arriving in Nagoya', 'Arti kata, kalau bicara soal, dan hanya saja.',
     'What a word means, speaking of, and nothing more.', 'warga-nagoya'),
    (51, 'Kuil Atsuta', 'Atsuta Shrine', 'Sepenuh hati, menggantikan, dan berlawanan dengan.',
     'With all your heart, in place of, and contrary to.', 'kuil-nagoya'),
    (52, 'Jalan-jalan di Osu', 'Exploring Osu', 'Setelah dicoba, tidak sampai, dan jangankan.',
     'After trying, not as much as, and far from.', 'osu-nagoya'),
    (53, 'Menara TV', 'The TV Tower', 'Meskipun, cocok untuk, dan tidak menyangka.',
     'Even if, suited to, and to my surprise.', 'menara-nagoya'),
    (54, 'Pabrik Mobil', 'The Car Factory', 'Menanggapi, bukan saatnya, dan bisa-bisa.',
     'In response to, in no state to, and might well.', 'pabrik-nagoya'),
    (55, 'Akuarium', 'The Aquarium', 'Dilihat dari, karena sudah, dan hampir.',
     'Judging from, now that, and almost.', 'akuarium-nagoya'),
    (56, 'Inuyama', 'Inuyama', 'Lupa melakukan, merasa sudah, dan mana mungkin.',
     'Forgetting to, I thought I had, and no way.', 'inuyama-nagoya'),
    (57, 'Sampai Jumpa, Nagoya', 'Goodbye, Nagoya', 'Tidak mau, sulit untuk, dan tidak akan.',
     "Won't even try, unable to, and will never.", 'tamat-nagoya'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_NAGOYA:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Nagoya: hanya kanji yang sudah diajarkan sampai Paw 156.
sign('名古屋駅', 'なごやえき', 'Stasiun Nagoya', 'Nagoya Station', 'stasiun')
sign('工場', 'こうじょう', 'pabrik', 'factory', 'jalan')
sign('水族館', 'すいぞくかん', 'akuarium', 'aquarium', 'jalan')
sign('警察', 'けいさつ', 'polisi', 'police', 'jalan')
sign('出口', 'でぐち', 'pintu keluar', 'exit', 'stasiun')
