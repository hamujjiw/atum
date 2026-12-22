# Kota 11 (Sendai, N2): kerangka kota dan delapan tahap lama (id tahap 82 sampai 89) untuk kartu kota dan surat;
# materinya 24 Paw (241–264) di n2/sendai24.py, petanya 12 tahap Paw seperti kota N3, Shizuoka, Yokohama, dan Tokyo.
from core import *

city('sendai', 'Sendai', '仙台', 'せんだい',
     'Kota pepohonan Tohoku: Jalan Aoba, pabrik sake, gyutan, Teluk Matsushima, Kastil Aoba, Pegunungan Zao, kesehatan, dan puncak Tanabata N2.',
     'Tohoku city of trees: Aoba-dori, sake breweries, gyutan, Matsushima Bay, Aoba Castle, Zao Mountains, health, and the Tanabata N2 finale.',
     level=('Menengah atas', 'Upper intermediate'),
     can=[('Mengungkapkan definisi, pengecualian, dan perbandingan nuansa N2 secara tepat', 'Express N2 definitions, exceptions, and nuanced contrasts accurately'),
          ('Membaca kisah sejarah Tohoku, arsitektur tradisi, dan geologi pegunungan', 'Read stories on Tohoku history, traditional architecture, and mountain geology'),
          ('Memahami bacaan tentang arsip, sastra kampus, kesehatan, dan ekonomi lokal', 'Understand texts on archives, campus literature, health, and local economy'),
          ('Menguasai ungkapan syarat, dugaan resmi, dan penekanan penutup JLPT N2', 'Master formal conditions, suppositions, and closing emphasis for JLPT N2')])

STAGES_SENDAI = [
    (82, 'Tiba & Jalan Aoba', 'Arrival & Aoba-dori', 'Kedatangan di Sendai, Jalan Aoba, pabrik sake, dan fermentasi Tohoku.',
     'Arrival in Sendai, Aoba-dori Avenue, sake breweries, and Tohoku fermentation.', 'warga-sendai'),
    (83, 'Kuliner Sendai', 'Sendai Cuisine', 'Dapur tradisional, gyutan panggang arang, dan cita rasa khas Sendai.',
     'Traditional pantry, charcoal-grilled gyutan, and signature flavors of Sendai.', 'kuliner-sendai'),
    (84, 'Matsushima & Musim', 'Matsushima & Seasons', 'Teluk Matsushima, harta laut pesisir, langit, embun beku, dan malam Tohoku.',
     'Matsushima Bay, coastal sea treasures, skies, frost, and Tohoku nights.', 'matsushima-sendai'),
    (85, 'Kastil Aoba', 'Aoba Castle', 'Jejak Date Masamune, Kastil Aoba, arsitektur tradisi, dan kimono.',
     'Legacy of Date Masamune, Aoba Castle, traditional architecture, and kimono.', 'aoba-sendai'),
    (86, 'Zao & Kriya', 'Zao & Crafts', 'Pegunungan Zao, satwa rimba Tohoku, geologi, dan bahan kriya ukir.',
     'Zao Mountains, Tohoku forest wildlife, geology, and carving craft materials.', 'zao-sendai'),
    (87, 'Standar & Arsip', 'Standards & Archives', 'Angka, standar pendidikan, persiapan festival, dan arsip perpustakaan.',
     'Numbers, education standards, festival preparation, and library archives.', 'arsip-sendai'),
    (88, 'Sastra & Kesehatan', 'Literature & Health', 'Sastra kampus, kesehatan tubuh manusia, klinik, dan kerja lokal.',
     'Campus literature, human body health, clinics, and local work.', 'sehat-sendai'),
    (89, 'Puncak Tanabata', 'Tanabata Finale', 'Ekonomi lokal, perayaan Tanabata, dan penutup perjalanan JLPT N2.',
     'Local economy, Tanabata festival, and the finale of the JLPT N2 route.', 'tamat-sendai'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_SENDAI:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Sendai: hanya kanji yang sudah diajarkan sampai Paw 264.
sign('仙台駅', 'せんだいえき', 'Stasiun Sendai', 'Sendai Station', 'stasiun')
sign('青葉城', 'あおばじょう', 'Kastil Aoba', 'Aoba Castle', 'jalan')
sign('松島湾', 'まつしまわん', 'Teluk Matsushima', 'Matsushima Bay', 'jalan')
sign('蔵王', 'ざおう', 'Zao', 'Zao', 'jalan')

# Bentuk yang ditulis kanji di kalimat Paw tanpa butir sendiri, supaya furigana dan bunyinya benar.
gloss('開けない', 'あけない', 'tidak membuka', "don't open", always=True)
