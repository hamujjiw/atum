# Kota 4 (Kobe): kerangka kota dan delapan tahap (id tahap 22 sampai 29, id unit k4-u1 sampai k4-u16).
# Unit tiap tahap ditulis bertahap di b1.py sampai b8.py (langkah B4 sampai B11); sementara tahapnya kosong.
from core import *

city('kobe', 'Kobe', '神戸', 'こうべ',
     'Menengah awal: hidup sebagai warga, aturan lingkungan, ke klinik, siaga bencana, dan ngobrol santai.',
     'Early intermediate: life as a resident, neighborhood rules, the clinic, disaster readiness, and casual chat.',
     level=('Menengah awal', 'Early intermediate'),
     can=[('Menceritakan keputusan dan kebiasaanmu', 'Tell what you decided and what you usually do'),
          ('Mengikuti aturan lingkungan dan minta tolong ke tetangga',
           'Follow neighborhood rules and ask neighbors for help'),
          ('Menjelaskan gejala ke dokter', 'Describe your symptoms to a doctor'),
          ('Menyebut sebab, akibat, dan apa yang sebaiknya dilakukan',
           'Give causes, results, and what you should do'),
          ('Ngobrol santai seperti teman', 'Chat casually like a friend')])

STAGES_KOBE = [
    (22, 'Pindahan', 'Moving In', 'Menceritakan keputusan dan hal yang sudah ditentukan.',
     'Tell what you decided and what has been settled.', 'warga-kobe'),
    (23, 'Tetangga', 'Neighbors', 'Minta tolong, menyampaikan pesan, dan menyimpulkan dengan yakin.',
     'Ask for help, pass on messages, and draw confident conclusions.', 'tetangga-baik'),
    (24, 'Sakit dan Sehat', 'Sick and Well', 'Bilang selagi sempat, dan menjelaskan gejala ke dokter.',
     'Say what you do while you still can, and describe symptoms to a doctor.', 'sehat-selalu'),
    (25, 'Makin Tinggi', 'Higher and Higher', 'Membandingkan derajat dan menyebut sebab serta akibat.',
     'Compare degrees and give causes and results.', 'pendaki-rokko'),
    (26, 'Kabar Lingkungan', 'Neighborhood News', 'Membicarakan suatu topik dan menyebut dari mana kabarnya.',
     'Talk about a topic and say where the news came from.', 'warta-lingkungan'),
    (27, 'Siaga', 'Ready for Anything', 'Siaga bencana sehari-hari dan apa yang sebaiknya dilakukan.',
     'Everyday disaster readiness and what you should do.', 'warga-siaga'),
    (28, 'Santai dengan Teman', 'Casual with Friends', 'Ngobrol santai, mengutip omongan orang, dan memastikan ingatan.',
     'Chat casually, quote people, and check your memory.', 'akrab-kobe'),
    (29, 'Sampai Jumpa, Kobe', 'See You, Kobe', 'Bertukar tugas, menyebut setiap kali, dan berpamitan.',
     'Swap chores, say every time, and say goodbye.', 'tamat-kobe'),
]
for sid, title, english_title, summary, english_summary, badge in STAGES_KOBE:
    stage(sid, title, english_title, summary, english_summary, badge)
