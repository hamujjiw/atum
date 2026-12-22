# Kota 10 (Tokyo, N2): kerangka kota dan delapan tahap lama (id tahap 66 sampai 73) untuk kartu kota dan surat;
# materinya 24 Paw (217–240) di n2/tokyo24.py, petanya 12 tahap Paw seperti kota N3, Shizuoka, dan Yokohama.
from core import *

city('tokyo', 'Tokyo', '東京', 'とうきょう',
     'Puncak N2: ibu kota, teknologi, hukum, lingkungan, riset, sastra, dan kesiapan JLPT N2.',
     'N2 peak: the capital, technology, law, environment, research, literature, and JLPT N2 readiness.',
     level=('Menengah atas', 'Upper intermediate'),
     can=[('Menyampaikan argumen kritis, perbandingan, dan sudut pandang', 'Present critical arguments, contrasts, and perspectives'),
          ('Membaca artikel hukum, lingkungan, dan ulasan budaya', 'Read articles on law, environment, and cultural reviews'),
          ('Memahami pengumuman resmi, aturan, dan ungkapan sastra', 'Understand formal notices, rules, and literary expressions'),
          ('Menuntaskan materi kosakata, kanji, dan tata bahasa JLPT N2', 'Complete JLPT N2 vocabulary, kanji, and grammar')])

STAGES_TOKYO = [
    (66, 'Stasiun Tokyo', 'Tokyo Station', 'Kecuali, mengesampingkan, dan sepadan dengan namanya.',
     'Except for, setting aside, and living up to its name.', 'warga-tokyo'),
    (67, 'Asakusa & Akihabara', 'Asakusa & Akihabara', 'Bertolak belakang, biarpun begitu, dan layak untuk …',
     'In stark contrast, even though, and worthy of …', 'tradisi-tokyo'),
    (68, 'Marunouchi', 'Marunouchi', 'Di atas kertas, karena sudah terlanjur, dan dari sudut pandang.',
     'On paper, now that it is done, and from the viewpoint of.', 'kantor-tokyo'),
    (69, 'Hukum & Alam', 'Law & Environment', 'Sepanjang, sampai hal terkecil, dan paling mantap.',
     'Throughout, down to the smallest detail, and nothing beats.', 'hukum-tokyo'),
    (70, 'Kampus & Sastra', 'Campus & Literature', 'Jadi intinya, sulit diterima batin, dan tak habis dikerjakan.',
     'So that means, hard to accept, and unable to finish all.', 'sastra-tokyo'),
    (71, 'Hidup di Tokyo', 'Life in Tokyo', 'Berlumuran, serba penuh, dan dilarang keras.',
     'Covered in, all full of, and strictly forbidden.', 'hidup-tokyo'),
    (72, 'Opini & Zaman', 'Opinions & Eras', 'Bukan tidak mungkin, paling aman, dan percuma walau dilakukan.',
     'Not impossible, nothing better than, and no use even if.', 'opini-tokyo'),
    (73, 'Puncak Tokyo', 'Peak of Tokyo', 'Tanpa melalui, dengan / terhitung mulai, dan kalau sudah menyangkut.',
     'Without going through, with / as of, and once it comes to.', 'tamat-tokyo'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_TOKYO:
    stage(sid, title, english_title, summary, english_summary, badge)

# Papan kota Tokyo: hanya kanji yang sudah diajarkan sampai Paw 240.
sign('東京駅', 'とうきょうえき', 'Stasiun Tokyo', 'Tokyo Station', 'stasiun')
sign('立入禁止', 'たちいりきんし', 'dilarang masuk', 'no entry', 'jalan')
sign('都庁', 'とちょう', 'Balai Kota Tokyo', 'Tokyo Metropolitan Government', 'jalan')
sign('温泉', 'おんせん', 'pemandian air panas', 'hot spring', 'jalan')

# Frasa komposit N2 supaya pemotong glosarium tidak mencocokkan 間もなく (まもなく) di dalam 時間もなく.
gloss('時間もなく', 'じかんもなく', 'tanpa sempat / tak punya waktu', 'without even time', always=True)
gloss('なしで', 'なしで', 'tanpa', 'without', always=True)
gloss('うまく', 'うまく', 'dengan baik / lancar', 'well / smoothly', always=True)
gloss('分かりました', 'わかりました', 'mengerti (lampau)', 'understood', always=True)
gloss('住める', 'すめる', 'bisa tinggal', 'can live', always=True)
# 日 sendirian dibaca にち di glosarium.
gloss('寒い日', 'さむいひ', 'hari yang dingin', 'cold day', always=True)
