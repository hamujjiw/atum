# Kota 6 (Kyoto, N3): kerangka kota dan delapan tahap lama (id tahap 42 sampai 49) untuk kartu kota dan surat; materinya
# 24 Paw (109–132) di n3/kyoto24.py, petanya 12 tahap Paw seperti Osaka.
from core import *

city('kyoto', 'Kyoto', '京都', 'きょうと',
     'Menengah: rumah kayu, kuil, upacara teh, festival, dan bahasa halus ala Kyoto.',
     'Intermediate: wooden houses, temples, tea ceremony, festivals, and polite Kyoto speech.',
     level=('Menengah', 'Intermediate'),
     can=[('Menceritakan pengalaman sejak awal dan aturan rumah', 'Talk about experiences since they began and house rules'),
          ('Menjelaskan sebab, perubahan, dan perbandingan', 'Explain causes, changes, and comparisons'),
          ('Menebak dan menyatakan perasaan yang kuat', 'Make guesses and express strong feelings'),
          ('Berbicara halus seperti orang Kyoto', 'Speak politely like a Kyoto local')])

STAGES_KYOTO = [
    (42, 'Tiba di Kyoto', 'Arriving in Kyoto', 'Pertama kali, sejak itu, dan aturan rumah kayu.',
     'For the first time, ever since, and wooden house rules.', 'warga-kyoto'),
    (43, 'Kuil dan Sejarah', 'Temples and History', 'Berpusat pada, mulai dari, dan karena itu.',
     'Centered on, starting with, and because of that.', 'kuil-kyoto'),
    (44, 'Upacara Teh', 'Tea Ceremony', 'Setelah, kalau tidak, dan asal saja.',
     'After, unless, and as long as.', 'teh-kyoto'),
    (45, 'Sungai Kamo', 'The Kamo River', 'Menyusuri, melalui, dan setiap.',
     'Along, through, and every.', 'sungai-kyoto'),
    (46, 'Kampus dan Kerajinan', 'Campus and Crafts', 'Setengah jadi, sampai habis, dan baru jadi.',
     'Half done, all the way, and fresh.', 'kampus-kyoto'),
    (47, 'Dugaan dan Perasaan', 'Guesses and Feelings', 'Pasti, rasanya, dan tidak tertahan.',
     'Must be, I feel like, and cannot help it.', 'rasa-kyoto'),
    (48, 'Gion Matsuri', 'Gion Festival', 'Bukan hanya, sudah pasti, dan ini juga itu juga.',
     'Not only, of course, and both this and that.', 'festival-kyoto'),
    (49, 'Sampai Jumpa, Kyoto', 'Goodbye, Kyoto', 'Begitu, saling, dan berdasarkan.',
     'As soon as, each other, and based on.', 'tamat-kyoto'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_KYOTO:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Kyoto: hanya kanji yang sudah diajarkan sampai Paw 132.
sign('京都駅', 'きょうとえき', 'Stasiun Kyoto', 'Kyoto Station', 'stasiun')
sign('工事中', 'こうじちゅう', 'sedang ada perbaikan', 'under construction', 'jalan')
sign('市場', 'いちば', 'pasar', 'market', 'toko')
sign('商品', 'しょうひん', 'barang dagangan', 'goods', 'toko')
sign('観光', 'かんこう', 'wisata', 'sightseeing', 'jalan')
