# Kota 5 (Osaka, N3): kerangka kota dan delapan tahap lama (id tahap 34 sampai 41) untuk kartu kota; materinya
# 24 Paw (85–108) di n3/osaka24.py, petanya 12 tahap Paw seperti Kobe.
from core import *

city('osaka', 'Osaka', '大阪', 'おおさか',
     'Menengah: kerja, kuliner, belanja, festival, dan ngobrol santai ala Osaka.',
     'Intermediate: work, food, shopping, festivals, and casual Osaka chat.',
     level=('Menengah', 'Intermediate'),
     can=[('Menceritakan hal yang baru saja terjadi dan aturan di kantor', 'Talk about what just happened and office rules'),
          ('Membandingkan dan menilai dengan alasan', 'Compare and judge with reasons'),
          ('Menyebut kebiasaan, kecenderungan, dan kenangan', 'Describe habits, tendencies, and memories'),
          ('Ngobrol santai seperti orang Osaka', 'Chat casually like an Osaka local')])

STAGES_OSAKA = [
    (34, 'Tiba di Osaka', 'Arriving in Osaka', 'Hal yang baru terjadi, aturan, dan peran di kantor.',
     'What just happened, rules, and your role at work.', 'warga-osaka'),
    (35, 'Kota Kuliner', 'Food City', 'Makin lama makin enak, dan perasaan yang kuat.',
     'The more, the better, and strong feelings.', 'pencicip-osaka'),
    (36, 'Pasar dan Obrolan', 'Markets and Chats', 'Menyimpulkan, membantah, dan ngobrol santai.',
     'Draw conclusions, push back, and chat casually.', 'pasar-osaka'),
    (37, 'Jalan dan Kebiasaan', 'Getting Around', 'Setiap kali, sekalian, dan kebiasaan sehari-hari.',
     'Every time, while you are at it, and daily habits.', 'jalan-osaka'),
    (38, 'Musim Festival', 'Festival Season', 'Bahkan, sampai-sampai, dan rencana yang batal.',
     'Even, so much that, and plans that fell through.', 'festival-osaka'),
    (39, 'Kantor dan Tawa', 'Work and Laughs', 'Tergantung, terhadap, dan pura-pura.',
     'Depending on, toward, and pretending.', 'tawa-osaka'),
    (40, 'Cuaca dan Tetangga', 'Weather and Neighbors', 'Terus makin, begitu, dan supaya.',
     'More and more, the moment, and so that.', 'tetangga-osaka'),
    (41, 'Sampai Jumpa, Osaka', 'See You, Osaka', 'Kenangan, perbandingan, dan tekad.',
     'Memories, comparisons, and resolve.', 'tamat-osaka'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_OSAKA:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Osaka: hanya kanji yang diajarkan di Paw 85–108.
sign('注意', 'ちゅうい', 'hati-hati', 'caution', 'jalan')
sign('売店', 'ばいてん', 'kios', 'kiosk', 'stasiun')
sign('受付', 'うけつけ', 'meja resepsionis', 'reception', 'toko')
sign('足元注意', 'あしもとちゅうい', 'hati-hati melangkah', 'watch your step', 'jalan')
sign('回送', 'かいそう', 'tidak melayani penumpang', 'not in service', 'stasiun')
