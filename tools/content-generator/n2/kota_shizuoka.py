# Kota 8 (Shizuoka, N2): kerangka kota dan delapan tahap lama (id tahap 74 sampai 81) untuk kartu kota dan surat;
# materinya 24 Paw (169–192) di n2/shizuoka24.py, petanya 12 tahap Paw seperti kota N3, Yokohama, dan Tokyo.
from core import *

city('shizuoka', 'Shizuoka', '静岡', 'しずおか',
     'Menengah atas: Gunung Fuji, kebun teh hijau, Air Terjun Shiraito, Kastil Sunpu, Pelabuhan Shimizu, Semenanjung Izu, onsen Atami, kota musik Hamamatsu, dan kereta uap Oigawa.',
     'Upper intermediate: Mount Fuji, green tea fields, Shiraito Falls, Sunpu Castle, Port of Shimizu, Izu Peninsula, Atami hot springs, Hamamatsu music city, and the Oigawa steam train.',
     level=('Menengah atas', 'Upper intermediate'),
     can=[('Menceritakan perjalanan alam, pesisir, dan budaya daerah secara rinci', 'Describe nature travel, coastlines, and regional culture in detail'),
          ('Memahami bacaan tentang pertanian, perikanan, dan kerajinan tradisi', 'Understand texts on farming, fisheries, and traditional crafts'),
          ('Membahas musik, industri, kesehatan, dan cuaca sehari-hari', 'Discuss music, industry, health, and everyday weather'),
          ('Menjelaskan sebab, urutan, perbandingan, dan kesimpulan dengan luwes', 'Explain causes, sequences, contrasts, and conclusions smoothly')])

STAGES_SHIZUOKA = [
    (74, 'Tiba & Gunung Fuji', 'Arrival & Mt. Fuji', 'Kedatangan di Shizuoka, panorama kaki Gunung Fuji, dan kebun teh hijau.',
     'Arrival in Shizuoka, views at the foot of Mount Fuji, and green tea fields.', 'warga-shizuoka'),
    (75, 'Sungai Oi & Sunpu', 'Oi River & Sunpu', 'Lembah Sungai Oi, Air Terjun Shiraito, dan sejarah Kastil Sunpu.',
     'Oi River valley, Shiraito Falls, and the history of Sunpu Castle.', 'sejarah-shizuoka'),
    (76, 'Shimizu & Panen', 'Shimizu & Harvest', 'Pelabuhan Shimizu, pasar ikan, kuliner laut, dan musim panen.',
     'Port of Shimizu, fish market, seafood cuisine, and harvest season.', 'panen-shizuoka'),
    (77, 'Kebun Buah & Izu', 'Orchards & Izu', 'Kebun buah mikan, flora pesisir, dan pemandangan Semenanjung Izu.',
     'Mikan orchards, coastal flora, and scenery of the Izu Peninsula.', 'pesisir-shizuoka'),
    (78, 'Onsen & Musik', 'Onsen & Music', 'Pemandian air panas Atami, relaksasi, dan Hamamatsu kota musik.',
     'Atami hot springs, relaxation, and Hamamatsu the music city.', 'musik-shizuoka'),
    (79, 'Danau & Kereta Uap', 'Lake & Steam Train', 'Danau Hamana, satwa air, dan perjalanan naik kereta uap Oigawa.',
     'Lake Hamana, lakeside wildlife, and riding the Oigawa steam train.', 'kereta-shizuoka'),
    (80, 'Kriya & Industri', 'Crafts & Industry', 'Kriya lak tradisional, tekstil, industri lokal, dan mesin pengukuran.',
     'Traditional lacquerware crafts, textiles, local industry, and measurement machines.', 'kriya-shizuoka'),
    (81, 'Menuju Yokohama', 'Bound for Yokohama', 'Kebugaran tubuh, kesehatan, cuaca, dan pamit menuju Yokohama.',
     'Physical fitness, health, weather, and farewell bound for Yokohama.', 'tamat-shizuoka'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_SHIZUOKA:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Shizuoka: hanya kanji yang sudah diajarkan sampai Paw 192.
sign('静岡駅', 'しずおかえき', 'Stasiun Shizuoka', 'Shizuoka Station', 'stasiun')
sign('富士山', 'ふじさん', 'Gunung Fuji', 'Mount Fuji', 'jalan')
sign('清水港', 'しみずこう', 'Pelabuhan Shimizu', 'Port of Shimizu', 'jalan')
sign('茶畑', 'ちゃばたけ', 'kebun teh', 'tea field', 'jalan')
