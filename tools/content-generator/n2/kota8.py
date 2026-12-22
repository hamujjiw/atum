# Kota 9 (Yokohama, N2): kerangka kota dan delapan tahap lama (id tahap 58 sampai 65) untuk kartu kota dan surat;
# materinya 24 Paw (193–216) di n2/yokohama24.py, petanya 12 tahap Paw seperti kota N3 dan Shizuoka.
from core import *

city('yokohama', 'Yokohama', '横浜', 'よこはま',
     'Menengah atas: pelabuhan modern, Minato Mirai, bisnis internasional, seni, dan diskusi mendalam.',
     'Upper intermediate: modern port, Minato Mirai, international business, art, and deeper discussion.',
     level=('Menengah atas', 'Upper intermediate'),
     can=[('Menjelaskan syarat, alasan, dan titik balik secara resmi', 'Explain conditions, reasons, and turning points formally'),
          ('Membahas isu bisnis, ekonomi, dan berita masyarakat', 'Discuss business, economy, and social news'),
          ('Menyampaikan nuansa perasaan, penyesalan, dan penekanan', 'Express nuanced feelings, regret, and emphasis'),
          ('Memahami pengumuman resmi dan percakapan kerja', 'Understand formal notices and workplace conversations')])

STAGES_YOKOHAMA = [
    (58, 'Pelabuhan Yokohama', 'Port of Yokohama', 'Dalam rangka, menjadikan titik balik, dan menjelang.',
     'On the occasion of, as a turning point, and ahead of.', 'warga-yokohama'),
    (59, 'Gudang Bata Merah', 'Red Brick Warehouse', 'Sesuai reputasi, hanya gara-gara, dan dilihat dari.',
     'True to reputation, just because, and judging even from.', 'seni-yokohama'),
    (60, 'Bisnis & Taman Yamashita', 'Business & Yamashita Park',
     'Berdasarkan, kalau soal keahlian, kalau bisa, dan padahal seandainya.',
     'Based on, when it comes to skill, if I possibly could, and even though.', 'bisnis-yokohama'),
    (61, 'Siaga Cuaca Teluk', 'Bay Weather Safety',
     'Memang … sih tapi, terasa tak tertahan, dan berharap tiada henti.',
     'Indeed … but, cannot help feeling, and endlessly wishing.', 'taman-yokohama'),
    (62, 'Sejarah Pelabuhan', 'Port History', 'Setelah proses panjang, ujung-ujungnya, dan karena terlalu.',
     'After a long process, in the end, and out of excessive emotion.', 'sejarah-yokohama'),
    (63, 'Rapat & Negosiasi', 'Meetings & Negotiation', 'Terpaksa harus, bukan hanya, dan tak lain adalah.',
     'Forced to, not only, and none other than.', 'rapat-yokohama'),
    (64, 'Berita & Media', 'News & Media', 'Kalau demi / kalau memang, menurut kabar, dan dianggap sebagai.',
     'If it is for the sake of, word has it, and widely regarded as.', 'media-yokohama'),
    (65, 'Menuju Tokyo', 'Bound for Tokyo', 'Sangat luar biasa, sejauh yang diketahui, dan justru setelah.',
     'To the utmost, as far as I know, and precisely after.', 'tamat-yokohama'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_YOKOHAMA:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Yokohama: hanya kanji yang sudah diajarkan sampai Paw 216.
sign('横浜駅', 'よこはまえき', 'Stasiun Yokohama', 'Yokohama Station', 'stasiun')
sign('中華街', 'ちゅうかがい', 'Pecinan (Chukagai)', 'Chinatown', 'jalan')
sign('避難所', 'ひなんじょ', 'tempat pengungsian', 'evacuation shelter', 'jalan')
sign('展示室', 'てんじしつ', 'ruang pameran', 'exhibition room', 'jalan')

# Kata komposit dan bentuk ubahan N2 supaya pemotong glosarium tidak memecah atau salah membaca (mis. 撤回する != 撤 + 回す).
gloss('撤回する', 'てっかいする', 'mencabut / menarik kembali', 'withdraw / revoke', always=True)
gloss('通った', 'とおった', 'melewati (lampau)', 'passed through', always=True)
gloss('作曲家', 'さっきょくか', 'komponis', 'composer', always=True)
gloss('温かい', 'あたたかい', 'hangat', 'warm', always=True)
gloss('日本一', 'にほんいち', 'nomor satu di Jepang', 'number one in Japan', always=True)
