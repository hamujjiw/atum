# Kota 1 (Fukuoka) baru, Tahap 1 "Hari Pertama": Unit 1 (salam) dan Unit 2 (kalau bingung).
# Rancangan: docs/Restrukturisasi_Kurikulum_atum.md 2.5 dan 2.6, aturan docs/Pedoman_Kurikulum_atum.md.
# Kota strict: penyusun sesi (core.strict_sesi) memilih bentuk soal sesuai kuota G19 dan batas G16; spesifikasi
# cukup memberi kata baru, kartu pola, kalimat, dan soal tugas (R untuk balasan, SC untuk situasi) per sesi.
# Huruf tidak menentukan kata: kalimat boleh memuat huruf yang belum dikenalkan (romaji dan suara tetap tampil).
from core import *

city('fukuoka', 'Fukuoka', '福岡', 'ふくおか',
     'Mulai dari nol: salam, kenalan, makan, belanja, dan jalan-jalan di kota, sambil belajar semua kana.',
     'Start from zero: greetings, meeting people, eating, shopping, and getting around town, while learning '
     'all the kana.', beginner=True, strict=True, sessions=128, kana_end='f-u16',
     level=('Mulai dari nol', 'Starting from zero'),
     can=[('Menyapa, berterima kasih, dan minta maaf sesuai situasi',
           'Greet, thank, and apologize in a way that fits the moment'),
          ('Bilang tidak paham dan minta orang mengulang dengan pelan',
           "Say you don't understand and ask people to repeat slowly"),
          ('Memperkenalkan diri: nama, asal, dan pekerjaan', 'Introduce yourself: your name, country, and job'),
          ('Memesan makanan dan minuman, menanyakan harga, lalu membayar',
           'Order food and drinks, ask the price, and pay'),
          ('Menanyakan tempat, naik kendaraan, dan membaca semua kana',
           'Ask where places are, ride transport, and read all the kana')])

stage(1, 'Hari Pertama', 'First Day',
      'Menyapa, berterima kasih, minta maaf, dan bilang kalau belum paham.',
      "Say hello, say thanks, apologize, and say when you don't understand yet.", 'siap-ke-jepang')

name('リナ', 'リナ', 'Rina', 'Rina (nama)', 'Rina (name)')
name('たなか', 'たなか', 'Tanaka', 'Tanaka (nama keluarga)', 'Tanaka (family name)')
name('やまだ', 'やまだ', 'Yamada', 'Yamada (nama keluarga)', 'Yamada (family name)')
name('キム', 'キム', 'Kim', 'Kim (nama)', 'Kim (name)')
name('ジョン', 'ジョン', 'John', 'John (nama)', 'John (name)')
name('さくら', 'さくら', 'Sakura', 'Sakura (nama)', 'Sakura (name)')
name('みどり', 'みどり', 'Midori', 'Midori (nama)', 'Midori (name)')

# Kelompok kata sejenis untuk pengecoh isi bagian kosong. Kata yang belum diajarkan dilewati saat dipakai.
fill_group('たなか', 'やまだ', 'キム', 'ジョン', 'リナ', 'さくら')
fill_group('おはようございます', 'こんにちは', 'こんばんは')
fill_group('さようなら', 'またね', 'おやすみなさい')
fill_group('ありがとうございます', 'すみません', 'ごめんなさい', 'どういたしまして')
fill_group('もういちど', 'ゆっくり')
fill_group('みず', 'おちゃ', 'コーヒー', 'ジュース')
fill_group('すし', 'ごはん', 'うどん', 'ラーメン', 'パン', 'ケーキ', 'おにぎり', 'サラダ', 'サンドイッチ')
fill_group('これ', 'それ', 'あれ')
fill_group('この', 'その', 'あの')
fill_group('ここ', 'そこ', 'あそこ')
fill_group('にほん', 'インドネシア', 'かんこく', 'アメリカ')
fill_group('がくせい', 'せんせい', 'いしゃ', 'かいしゃいん')
fill_group('かさ', 'かばん', 'ほん', 'かぎ', 'さいふ', 'ケータイ')
fill_group('トイレ', 'でぐち', 'いりぐち', 'エレベーター', 'びょういん', 'えき', 'みせ', 'ホテル')
fill_group('にほんご', 'えいご', 'インドネシアご')

SAN = pattern('san', '〜さん', 'Pak, Bu, Mbak, Mas (sopan)', 'Mr., Ms. (polite)', 'たなかさん')
KA = pattern('desu-ka', '〜ですか', 'Apakah ~? (pertanyaan)', 'Is it ~? (question)', 'たなかさんですか')
form_pattern('q', 'q', KA)
spare('か', KA)

# =====================================================================================================
unit('f-u1', 1, 'Salam', 'Greetings',
     'Menyapa orang, pamit, dan bilang terima kasih',
     'Greet people, say goodbye, and say thank you', [
         ('Menyapa orang', 'Greet people', 'pola'),
         ('Pamit dan selamat malam', 'Say goodbye and good night', 'pola'),
         ('Bilang terima kasih', 'Say thank you', 'pola'),
         ('Praktik: pagi di penginapan', 'Practice: morning at the inn', 'cerita'),
     ])

# ---------- Paw 1: menyapa orang ----------
konnichiwa = word('konnichiwa', 'こんにちは', pos='exp', romaji='konnichiwa')
ohayou = word('ohayou', 'おはようございます', pos='exp', romaji='ohayō gozaimasu')
konbanwa = word('konbanwa', 'こんばんは', pos='exp', romaji='konbanwa')

KONNICHIWA = S('こんにちは。', 'Selamat siang.', 'Good afternoon.')
OHAYOU = S('おはようございます。', 'Selamat pagi.', 'Good morning.')
KONBANWA = S('こんばんは。', 'Selamat malam.', 'Good evening.')
T_OHAYOU = S('たなかさん、おはようございます。', 'Selamat pagi, Pak Tanaka.', 'Good morning, Mr. Tanaka.', [SAN])
Y_KONNICHIWA = S('やまださん、こんにちは。', 'Selamat siang, Bu Yamada.', 'Good afternoon, Ms. Yamada.', [SAN])
R_KONNICHIWA = S('リナさん、こんにちは。', 'Selamat siang, Mbak Rina.', 'Good afternoon, Rina.', [SAN])
Y_OHAYOU = S('やまださん、おはようございます。', 'Selamat pagi, Bu Yamada.', 'Good morning, Ms. Yamada.', [SAN])
T_KONNICHIWA = S('たなかさん、こんにちは。', 'Selamat siang, Pak Tanaka.', 'Good afternoon, Mr. Tanaka.', [SAN])
R_OHAYOU = S('リナさん、おはようございます。', 'Selamat pagi, Mbak Rina.', 'Good morning, Rina.', [SAN])
T_KONBANWA = S('たなかさん、こんばんは。', 'Selamat malam, Pak Tanaka.', 'Good evening, Mr. Tanaka.', [SAN])
Y_KONBANWA = S('やまださん、こんばんは。', 'Selamat malam, Bu Yamada.', 'Good evening, Ms. Yamada.', [SAN])
R_KONBANWA = S('リナさん、こんばんは。', 'Selamat malam, Mbak Rina.', 'Good evening, Rina.', [SAN])
K_OHAYOU = S('キムさん、おはようございます。', 'Selamat pagi, Mas Kim.', 'Good morning, Kim.', [SAN])

CARD_SAN = card('〜さん',
                'Untuk memanggil orang dengan sopan, tambahkan さん sesudah namanya. Jangan pakai さん untuk '
                'namamu sendiri.',
                "To address someone politely, add さん after their name. Don't use さん for your own name.",
                [T_OHAYOU, Y_KONNICHIWA])

T_MORNING = SC('Jam tujuh pagi. Kamu bertemu Pak Tanaka di depan penginapan. Kamu bilang ...',
               "It's 7 a.m. You run into Mr. Tanaka outside the inn. You say ...",
               T_OHAYOU, [T_KONBANWA, T_KONNICHIWA])
T_EVENING = SC('Jam delapan malam. Bu Yamada baru pulang kerja. Kamu bilang ...',
               "It's 8 p.m. Ms. Yamada just got home from work. You say ...",
               Y_KONBANWA, [Y_OHAYOU, Y_KONNICHIWA])
T_NOON = R('Siang hari, Mbak Rina menyapamu di kampus:', 'At noon, Rina greets you on campus:',
           KONNICHIWA, R_KONNICHIWA, [R_KONBANWA, R_OHAYOU])
T_KIM_MORNING = SC('Pagi-pagi Mas Kim keluar dari kamarnya. Kamu bilang ...',
                   'Early in the morning, Kim comes out of his room. You say ...',
                   K_OHAYOU, [T_KONBANWA, R_KONNICHIWA])

lesson(
    lambda: sesi(new=[konnichiwa, ohayou, konbanwa], sents=[KONNICHIWA, OHAYOU, KONBANWA], target=13),
    lambda: sesi(card=CARD_SAN,
                 sents=[T_OHAYOU, Y_KONNICHIWA, R_KONNICHIWA, Y_KONBANWA, T_KONBANWA, R_OHAYOU, K_OHAYOU,
                        T_KONNICHIWA],
                 tasks=[T_MORNING, T_EVENING, T_NOON]),
)

# ---------- Paw 2: pamit dan selamat malam ----------
sayounara = word('sayounara', 'さようなら', pos='exp', romaji='sayōnara')
oyasumi = word('oyasuminasai', 'おやすみなさい', pos='exp')
matane = word('matane', 'またね', pos='exp')

SAYOUNARA = S('さようなら。', 'Sampai jumpa.', 'Goodbye.')
OYASUMI = S('おやすみなさい。', 'Selamat tidur.', 'Good night.')
T_SAYOUNARA = S('たなかさん、さようなら。', 'Sampai jumpa, Pak Tanaka.', 'Goodbye, Mr. Tanaka.', [SAN])
Y_OYASUMI = S('やまださん、おやすみなさい。', 'Selamat tidur, Bu Yamada.', 'Good night, Ms. Yamada.', [SAN])
Y_SAYOUNARA = S('やまださん、さようなら。', 'Sampai jumpa, Bu Yamada.', 'Goodbye, Ms. Yamada.', [SAN])
R_OYASUMI = S('リナさん、おやすみなさい。', 'Selamat tidur, Mbak Rina.', 'Good night, Rina.', [SAN])
K_SAYOUNARA = S('キムさん、さようなら。', 'Sampai jumpa, Mas Kim.', 'Goodbye, Kim.', [SAN])
MATANE = S('またね。', 'Sampai nanti.', 'See you.')
R_MATANE = S('リナさん、またね。', 'Sampai nanti, Mbak Rina.', 'See you, Rina.', [SAN])
K_MATANE = S('キムさん、またね。', 'Sampai nanti, Mas Kim.', 'See you, Kim.', [SAN])
K_OYASUMI = S('キムさん、おやすみなさい。', 'Selamat tidur, Mas Kim.', 'Good night, Kim.', [SAN])

T_BYE_TEACHER = SC('Kelas selesai. Kamu pamit ke gurumu, Bu Yamada. Kamu bilang ...',
                   'Class is over. You say goodbye to your teacher, Ms. Yamada. You say ...',
                   Y_SAYOUNARA, [Y_OYASUMI, Y_KONNICHIWA])
T_ROOMMATE = SC('Jam sebelas malam. Mbak Rina, teman sekamarmu, mau tidur. Kamu bilang ...',
                "It's 11 p.m. Rina, your roommate, is going to bed. You say ...",
                R_OYASUMI, [R_KONBANWA, R_OHAYOU])
T_SEEYOU = R('Mas Kim, teman sekelasmu, pulang duluan. Dia bilang:', 'Kim, your classmate, heads home first. He says:',
             MATANE, K_MATANE, [K_OHAYOU, K_OYASUMI])

lesson(
    lambda: sesi(new=[sayounara, oyasumi],
                 sents=[SAYOUNARA, OYASUMI, T_SAYOUNARA, Y_OYASUMI, Y_SAYOUNARA, R_OYASUMI, K_SAYOUNARA]),
    lambda: sesi(new=[matane],
                 sents=[MATANE, R_MATANE, K_MATANE, K_OYASUMI, Y_SAYOUNARA, T_KONBANWA],
                 tasks=[T_BYE_TEACHER, T_ROOMMATE, T_SEEYOU]),
)

# ---------- Paw 3: bilang terima kasih ----------
arigatou_g = word('arigatou', 'ありがとうございます', pos='exp', romaji='arigatō gozaimasu')
arigatou = word('arigatou-kasual', 'ありがとう', pos='exp', romaji='arigatō')
doumo = word('doumo', 'どうも', meaning='terima kasih (singkat)', english='thanks (short)', pos='exp', romaji='dōmo')
douitashi = word('douitashimashite', 'どういたしまして', pos='exp')

ARIGATOU_S = S('ありがとうございます。', 'Terima kasih.', 'Thank you.')
ARIGATOU = S('ありがとう。', 'Makasih.', 'Thanks.')
T_ARIGATOU = S('たなかさん、ありがとうございます。', 'Terima kasih, Pak Tanaka.', 'Thank you, Mr. Tanaka.', [SAN])
R_ARIGATOU = S('リナさん、ありがとう。', 'Makasih, Mbak Rina.', 'Thanks, Rina.', [SAN])
Y_ARIGATOU = S('やまださん、ありがとうございます。', 'Terima kasih, Bu Yamada.', 'Thank you, Ms. Yamada.', [SAN])
K_ARIGATOU = S('キムさん、ありがとう。', 'Makasih, Mas Kim.', 'Thanks, Kim.', [SAN])
ARIGATOU_MATANE = S('ありがとう。またね。', 'Makasih. Sampai nanti.', 'Thanks. See you.')
DOUMO_ARIGATOU = S('どうもありがとうございます。', 'Terima kasih banyak.', 'Thank you very much.')
DOUITASHI = S('どういたしまして。', 'Sama-sama.', "You're welcome.")
Y_DOUMO = S('やまださん、どうもありがとうございます。', 'Terima kasih banyak, Bu Yamada.',
            'Thank you very much, Ms. Yamada.', [SAN])
T_DOUMO = S('たなかさん、どうもありがとうございます。', 'Terima kasih banyak, Pak Tanaka.',
            'Thank you very much, Mr. Tanaka.', [SAN])

CARD_ARIGATOU = card('ありがとう',
                     'ありがとうございます sopan, untuk orang yang lebih tua atau belum akrab. ありがとう santai, '
                     'untuk teman.',
                     'ありがとうございます is polite, for people older than you or people you just met. '
                     'ありがとう is casual, for friends.',
                     [T_ARIGATOU, R_ARIGATOU], english_title='ありがとう')

T_UMBRELLA = SC('Bu Yamada mengembalikan payungmu yang ketinggalan. Kamu bilang ...',
                'Ms. Yamada returns the umbrella you left behind. You say ...',
                Y_ARIGATOU, [Y_SAYOUNARA, Y_OYASUMI])
T_WELCOME = R('Kamu meminjamkan pulpen ke Mbak Rina. Dia bilang:', 'You lend Rina a pen. She says:',
              R_ARIGATOU, DOUITASHI, [SAYOUNARA, OHAYOU])
T_FRIEND_TEA = SC('Mas Kim, temanmu, membelikanmu teh. Kamu bilang ...',
                  'Kim, your friend, buys you some tea. You say ...',
                  K_ARIGATOU, [K_SAYOUNARA, K_OYASUMI])
T_BIG_THANKS = SC('Pak Tanaka mengantarmu sampai ke stasiun. Kamu sangat berterima kasih. Kamu bilang ...',
                  'Mr. Tanaka walks you all the way to the station. You are really grateful. You say ...',
                  T_DOUMO, [T_KONBANWA, T_SAYOUNARA])

lesson(
    lambda: sesi(new=[arigatou_g, arigatou], card=CARD_ARIGATOU,
                 sents=[ARIGATOU_S, ARIGATOU, T_ARIGATOU, R_ARIGATOU, Y_ARIGATOU, K_ARIGATOU],
                 tasks=[T_FRIEND_TEA]),
    lambda: sesi(new=[doumo, douitashi],
                 sents=[DOUMO_ARIGATOU, DOUITASHI, Y_DOUMO, T_DOUMO, Y_ARIGATOU, R_MATANE, ARIGATOU_MATANE],
                 tasks=[T_UMBRELLA, T_WELCOME, T_BIG_THANKS]),
)

# ---------- Paw 4: praktik, pagi di penginapan ----------
ittekimasu = word('ittekimasu', 'いってきます', meaning='saya berangkat dulu', english="I'm off", pos='exp')
itterasshai = word('itterasshai', 'いってらっしゃい', meaning='hati-hati di jalan', english='take care, see you later',
                   pos='exp')

ITTEKIMASU = S('いってきます。', 'Saya berangkat dulu.', "I'm off.")
Y_ITTEKIMASU = S('やまださん、いってきます。', 'Bu Yamada, saya berangkat dulu.', "Ms. Yamada, I'm off.", [SAN])
ITTERASSHAI = S('いってらっしゃい。', 'Hati-hati di jalan.', 'Take care.')
R_ITTERASSHAI = S('リナさん、いってらっしゃい。', 'Hati-hati di jalan, Mbak Rina.', 'Take care, Rina.', [SAN])
T_ITTERASSHAI = S('たなかさん、いってらっしゃい。', 'Hati-hati di jalan, Pak Tanaka.', 'Take care, Mr. Tanaka.', [SAN])

P_MORNING = SC('Pagi di penginapan. Kamu bertemu pemiliknya, Bu Yamada. Kamu bilang ...',
               'Morning at the inn. You meet the owner, Ms. Yamada. You say ...',
               Y_OHAYOU, [Y_KONBANWA, Y_OYASUMI])
P_TOWEL = SC('Bu Yamada memberimu handuk bersih. Kamu bilang ...', 'Ms. Yamada gives you a clean towel. You say ...',
             DOUMO_ARIGATOU, [DOUITASHI, OYASUMI])
P_LEAVE = SC('Kamu mau keluar jalan-jalan. Kamu pamit ke Bu Yamada. Kamu bilang ...',
             "You're heading out for a walk. You tell Ms. Yamada you're leaving. You say ...",
             Y_ITTEKIMASU, [Y_OYASUMI, Y_KONBANWA])
P_GREET_BACK = R('Bu Yamada menyapamu di dapur pagi-pagi:', 'Ms. Yamada greets you in the kitchen early in the morning:',
                 OHAYOU, Y_OHAYOU, [Y_SAYOUNARA, Y_KONBANWA])
P_THANKS_BACK = R('Kamu membantu Pak Tanaka membawa tasnya. Dia bilang:', 'You help Mr. Tanaka carry his bag. He says:',
                  DOUMO_ARIGATOU, DOUITASHI, [ARIGATOU, MATANE])
P_SEND_OFF = R('Mbak Rina berangkat kuliah. Dia bilang:', 'Rina is leaving for class. She says:',
               ITTEKIMASU, R_ITTERASSHAI, [R_OYASUMI, R_ARIGATOU])
P_SEND_TANAKA = R('Pak Tanaka berangkat kerja. Dia bilang:', 'Mr. Tanaka is leaving for work. He says:',
                  ITTEKIMASU, ITTERASSHAI, [OYASUMI, DOUITASHI])
P_NIGHT_BACK = SC('Malam hari kamu kembali ke penginapan. Bu Yamada ada di depan. Kamu bilang ...',
                  'In the evening you get back to the inn. Ms. Yamada is out front. You say ...',
                  Y_KONBANWA, [Y_OHAYOU, Y_ITTEKIMASU])
P_SLEEP = SC('Sudah larut malam. Kamu mau tidur dan pamit ke Mas Kim. Kamu bilang ...',
             "It's late. You're going to bed and say good night to Kim. You say ...",
             OYASUMI, [OHAYOU, ITTEKIMASU])

lesson(
    lambda: sesi(new=[ittekimasu],
                 sents=[ITTEKIMASU, Y_ITTEKIMASU, Y_DOUMO, R_OHAYOU, K_SAYOUNARA, ARIGATOU],
                 tasks=[P_MORNING, P_TOWEL, P_LEAVE, P_GREET_BACK, P_THANKS_BACK, T_KIM_MORNING]),
    lambda: sesi(new=[itterasshai],
                 sents=[ITTERASSHAI, R_ITTERASSHAI, T_ITTERASSHAI, SAYOUNARA, DOUITASHI, ARIGATOU_S, MATANE,
                        KONBANWA],
                 tasks=[P_SEND_OFF, P_SEND_TANAKA, P_NIGHT_BACK, P_SLEEP, T_NOON]),
)
end_unit()

# =====================================================================================================
unit('f-u2', 1, 'Kalau Bingung', 'When You Get Stuck',
     'Minta maaf, bilang tidak paham, dan minta diulang',
     "Apologize, say you don't understand, and ask someone to repeat", [
         ('Minta maaf dan permisi', 'Apologize and say excuse me', 'pola'),
         ('Bilang tidak paham', "Say you don't understand", 'pola'),
         ('Ya, tidak, dan betul', "Yes, no, and that's right", 'pola'),
         ('Praktik: minta diulang', 'Practice: ask them to say it again', 'cerita'),
     ])

# ---------- Paw 1: minta maaf dan permisi ----------
sumimasen = word('sumimasen', 'すみません', meaning='permisi', english='excuse me', pos='exp')
gomen = word('gomennasai', 'ごめんなさい', pos='exp')
daijoubu = word('daijoubu', 'だいじょうぶ', pos='exp', romaji='daijōbu')

SUMIMASEN = S('すみません。', 'Permisi.', 'Excuse me.')
GOMEN = S('ごめんなさい。', 'Maaf.', 'Sorry.')
T_SUMIMASEN = S('すみません、たなかさん。', 'Permisi, Pak Tanaka.', 'Excuse me, Mr. Tanaka.', [SAN])
R_GOMEN = S('リナさん、ごめんなさい。', 'Maaf, Mbak Rina.', 'Sorry, Rina.', [SAN])
Y_GOMEN = S('やまださん、ごめんなさい。', 'Maaf, Bu Yamada.', 'Sorry, Ms. Yamada.', [SAN])
Y_SUMIMASEN = S('すみません、やまださん。', 'Permisi, Bu Yamada.', 'Excuse me, Ms. Yamada.', [SAN])
K_GOMEN = S('キムさん、ごめんなさい。', 'Maaf, Mas Kim.', 'Sorry, Kim.', [SAN])
DAIJOUBU = S('だいじょうぶです。', 'Tidak apa-apa.', "It's okay.")
T_DAIJOUBU = S('たなかさん、だいじょうぶです。', 'Pak Tanaka, tidak apa-apa.', "Mr. Tanaka, it's okay.", [SAN])
DAIJOUBU_ARIGATOU = S('だいじょうぶです。ありがとうございます。', 'Tidak apa-apa, terima kasih.', "It's okay, thank you.")
SUMI_ARIGATOU = S('すみません、ありがとうございます。', 'Maaf merepotkan, terima kasih.', 'Sorry for the trouble, thank you.')

T_STEP = SC('Di kereta, kamu tidak sengaja menginjak kaki Mbak Rina. Kamu bilang ...',
            "On the train, you accidentally step on Rina's foot. You say ...",
            R_GOMEN, [R_ARIGATOU, R_MATANE])
T_SPILL = R('Mas Kim menumpahkan sedikit teh ke bukumu. Dia bilang:', 'Kim spills a little tea on your book. He says:',
            GOMEN, DAIJOUBU, [DOUITASHI, ITTERASSHAI])
T_CALL = SC('Kamu mau bertanya ke petugas stasiun. Pertama, kamu memanggilnya. Kamu bilang ...',
            "You want to ask a station attendant something. First, you get their attention. You say ...",
            SUMIMASEN, [GOMEN, DOUITASHI])
T_LATE = R('Pak Tanaka terlambat lima menit. Dia bilang:', 'Mr. Tanaka is five minutes late. He says:',
           SUMIMASEN, T_DAIJOUBU, [T_SAYOUNARA, T_ITTERASSHAI])

lesson(
    lambda: sesi(new=[sumimasen, gomen],
                 sents=[SUMIMASEN, GOMEN, T_SUMIMASEN, R_GOMEN, Y_GOMEN, Y_SUMIMASEN, K_GOMEN]),
    lambda: sesi(new=[daijoubu],
                 sents=[DAIJOUBU, T_DAIJOUBU, DAIJOUBU_ARIGATOU, SUMI_ARIGATOU, GOMEN, SUMIMASEN, K_GOMEN],
                 tasks=[T_STEP, T_SPILL, T_CALL, T_LATE]),
)

# ---------- Paw 2: bilang tidak paham ----------
wakarimasen = word('wakarimasen', 'わかりません', meaning='saya tidak paham', english="I don't understand", pos='exp')
mouichido = word('mouichido', 'もういちど', pos='adv')
onegai = word('onegaishimasu', 'おねがいします', meaning='tolong', english='please', pos='exp', romaji='onegai shimasu')
yukkuri = word('yukkuri', 'ゆっくり', pos='adv')

WAKARIMASEN = S('わかりません。', 'Saya tidak paham.', "I don't understand.")
SUMI_WAKARI = S('すみません、わかりません。', 'Maaf, saya tidak paham.', "Sorry, I don't understand.")
MOUICHIDO = S('もういちどおねがいします。', 'Tolong ulangi sekali lagi.', 'One more time, please.')
SUMI_MOUICHIDO = S('すみません、もういちどおねがいします。', 'Maaf, tolong ulangi sekali lagi.',
                   'Sorry, one more time, please.')
T_MOUICHIDO = S('たなかさん、もういちどおねがいします。', 'Pak Tanaka, tolong ulangi sekali lagi.',
                'Mr. Tanaka, one more time, please.', [SAN])
GOMEN_WAKARI = S('ごめんなさい、わかりません。', 'Aduh, maaf, saya tidak paham.', "Oh, sorry, I don't understand.")
YUKKURI = S('ゆっくりおねがいします。', 'Tolong pelan-pelan.', 'Slowly, please.')
SUMI_YUKKURI = S('すみません、ゆっくりおねがいします。', 'Maaf, tolong pelan-pelan.', 'Sorry, slowly, please.')
MOUICHIDO_YUKKURI = S('もういちど、ゆっくりおねがいします。', 'Tolong ulangi sekali lagi, pelan-pelan.',
                      'Once more, slowly, please.')
Y_YUKKURI = S('やまださん、ゆっくりおねがいします。', 'Bu Yamada, tolong pelan-pelan.', 'Ms. Yamada, slowly, please.',
              [SAN])
K_MOUICHIDO = S('キムさん、もういちどおねがいします。', 'Mas Kim, tolong ulangi sekali lagi.',
                'Kim, one more time, please.', [SAN])

CARD_ONEGAI = card('おねがいします',
                   'おねがいします artinya "tolong". Taruh sesudah yang kamu minta: もういちど おねがいします, '
                   'tolong sekali lagi.',
                   'おねがいします means "please". Put it after what you ask for: もういちど おねがいします, '
                   'once more, please.',
                   [MOUICHIDO, SUMI_MOUICHIDO], english_title='おねがいします')

T_FAST = SC('Petugas stasiun menjelaskan arah dengan cepat sekali. Kamu bilang ...',
            'A station attendant explains the way really fast. You say ...',
            SUMI_YUKKURI, [GOMEN, DOUITASHI])
T_MISSED = SC('Kamu tidak dengar apa yang dikatakan Pak Tanaka. Kamu bilang ...',
              "You didn't catch what Mr. Tanaka said. You say ...",
              T_MOUICHIDO, [T_SAYOUNARA, T_ARIGATOU])
T_STRANGER = SC('Orang di jalan bertanya sesuatu, tapi kamu sama sekali tidak paham. Kamu bilang ...',
                "Someone on the street asks you something, but you don't understand at all. You say ...",
                SUMI_WAKARI, [DOUMO_ARIGATOU, DAIJOUBU])
T_KIM_AGAIN = SC('Mas Kim menyebut nama tempat, tapi kamu belum menangkapnya. Kamu bilang ...',
                 "Kim says the name of a place, but you didn't catch it. You say ...",
                 K_MOUICHIDO, [K_GOMEN, K_ARIGATOU])

lesson(
    lambda: sesi(new=[wakarimasen, mouichido, onegai], card=CARD_ONEGAI,
                 sents=[WAKARIMASEN, SUMI_WAKARI, MOUICHIDO, SUMI_MOUICHIDO, T_MOUICHIDO, GOMEN_WAKARI,
                        K_MOUICHIDO]),
    lambda: sesi(new=[yukkuri],
                 sents=[YUKKURI, SUMI_YUKKURI, MOUICHIDO_YUKKURI, Y_YUKKURI, WAKARIMASEN, K_MOUICHIDO],
                 tasks=[T_FAST, T_MISSED, T_STRANGER, T_KIM_AGAIN]),
)

# ---------- Paw 3: ya, tidak, dan betul ----------
hai = word('hai', 'はい', pos='exp')
iie = word('iie', 'いいえ', meaning='bukan, tidak', pos='exp')
soudesu = word('soudesu', 'そうです', meaning='betul', english="that's right", pos='exp', romaji='sō desu')
chigaimasu = verb('chigaimasu', 'ちがう', 'ちがう', 'u', 'salah, bukan begitu', "that's wrong, that's not it")

DAIJOUBU_Q = S('だいじょうぶですか。', 'Apakah Anda tidak apa-apa?', 'Are you okay?', [KA])
HAI_DAIJOUBU = S('はい、だいじょうぶです。', 'Ya, tidak apa-apa.', "Yes, I'm okay.")
TANAKA_Q = S('たなかさんですか。', 'Apakah Anda Pak Tanaka?', 'Are you Mr. Tanaka?', [SAN, KA])
HAI_TANAKA = S('はい、たなかです。', 'Ya, saya Tanaka.', "Yes, I'm Tanaka.")
IIE_YAMADA = S('いいえ、やまだです。', 'Bukan, saya Yamada.', "No, I'm Yamada.")
KIM_Q = S('キムさんですか。', 'Apakah Anda Mas Kim?', 'Are you Kim?', [SAN, KA])
HAI_KIM = S('はい、キムです。', 'Ya, saya Kim.', "Yes, I'm Kim.")
RINA_Q = S('リナさんですか。', 'Apakah Anda Mbak Rina?', 'Are you Rina?', [SAN, KA])
IIE_SAKURA = S('いいえ、さくらです。', 'Bukan, saya Sakura.', "No, I'm Sakura.")
HAI_SOU = S('はい、そうです。', 'Ya, betul.', "Yes, that's right.")
IIE_CHIGAU = S('いいえ、ちがいます。', 'Bukan, salah orang.', "No, you've got the wrong person.")
SOU_KA = S('そうですか。', 'Oh, begitu.', 'Oh, I see.', [KA])
YAMADA_Q = S('やまださんですか。', 'Apakah Anda Bu Yamada?', 'Are you Ms. Yamada?', [SAN, KA])

CARD_KA = card('〜ですか',
               'Tambahkan か di akhir kalimat untuk bertanya. Jawab dengan はい (ya) atau いいえ (bukan).',
               'Add か at the end to make a question. Answer with はい (yes) or いいえ (no).',
               [TANAKA_Q, HAI_TANAKA])

T_OK_Q = R('Kamu tersandung di tangga. Bu Yamada bertanya:', 'You trip on the stairs. Ms. Yamada asks:',
           DAIJOUBU_Q, HAI_DAIJOUBU, [DOUITASHI, ITTERASSHAI])
T_WRONG_PERSON = SC('Seseorang memanggilmu "Tanaka-san?", padahal kamu bukan Pak Tanaka. Kamu bilang ...',
                    'Someone calls you "Tanaka-san?", but you are not Mr. Tanaka. You say ...',
                    IIE_CHIGAU, [HAI_SOU, SOU_KA])
T_YES_KIM = R('Kamu Kim. Petugas hotel bertanya:', 'You are Kim. The hotel clerk asks:',
              KIM_Q, HAI_SOU, [IIE_CHIGAU, SOU_KA])
T_FIND_RINA = R('Kamu menjemput Mbak Rina di bandara. Kamu bertanya "リナさんですか。" Orang itu bilang:',
                'You are picking up Rina at the airport. You ask "リナさんですか。" The person says:',
                IIE_SAKURA, SOU_KA, [HAI_DAIJOUBU, DOUITASHI])

lesson(
    lambda: sesi(new=[hai, iie], card=CARD_KA,
                 sents=[TANAKA_Q, HAI_TANAKA, IIE_YAMADA, KIM_Q, HAI_KIM, RINA_Q, IIE_SAKURA, DAIJOUBU_Q,
                        HAI_DAIJOUBU, YAMADA_Q]),
    lambda: sesi(new=[soudesu, chigaimasu],
                 sents=[HAI_SOU, IIE_CHIGAU, SOU_KA, YAMADA_Q, HAI_DAIJOUBU, RINA_Q],
                 tasks=[T_OK_Q, T_WRONG_PERSON, T_YES_KIM, T_FIND_RINA]),
)

# ---------- Paw 4: praktik, minta diulang ----------
wakarimashita = word('wakarimashita', 'わかりました', meaning='baik, saya mengerti', english='understood, got it',
                     pos='exp')

WAKARIMASHITA = S('はい、わかりました。', 'Baik, saya mengerti.', 'Okay, understood.')
T_WAKARIMASHITA = S('たなかさん、わかりました。', 'Pak Tanaka, saya mengerti.', 'Mr. Tanaka, I understand.', [SAN])
T_YUKKURI = S('たなかさん、ゆっくりおねがいします。', 'Pak Tanaka, tolong pelan-pelan.', 'Mr. Tanaka, slowly, please.',
              [SAN])
SUMI_DAIJOUBU_Q = S('すみません、だいじょうぶですか。', 'Permisi, apakah Anda tidak apa-apa?', 'Excuse me, are you okay?',
                    [KA])
IIE_DAIJOUBU = S('いいえ、だいじょうぶです。', 'Tidak, tidak apa-apa.', "No, it's fine.")

P_GOT_IT = SC('Petugas menjelaskan sekali lagi dengan pelan. Sekarang kamu paham. Kamu bilang ...',
              'The attendant explains again slowly. Now you understand. You say ...',
              WAKARIMASHITA, [SUMI_WAKARI, GOMEN])
P_LOST = SC('Bu Yamada bicara panjang, dan kamu tidak paham sama sekali. Kamu bilang ...',
            "Ms. Yamada says a lot, and you don't understand any of it. You say ...",
            WAKARIMASEN, [WAKARIMASHITA, DAIJOUBU])
P_TOO_FAST = SC('Pak Tanaka bicara terlalu cepat. Kamu bilang ...', 'Mr. Tanaka is talking too fast. You say ...',
                T_YUKKURI, [T_SAYOUNARA, T_ARIGATOU])
P_ANNOUNCE = SC('Pengumuman di stasiun tidak terdengar jelas. Kamu bertanya ke petugas ...',
                "You couldn't hear the station announcement clearly. You ask an attendant ...",
                SUMI_MOUICHIDO, [DOUMO_ARIGATOU, OYASUMI])
P_SORRY_BACK = R('Kamu menabrak Pak Tanaka di lorong. Kamu bilang "ごめんなさい". Dia menjawab:',
                 'You bump into Mr. Tanaka in the hallway. You say "ごめんなさい". He answers:',
                 GOMEN, IIE_DAIJOUBU, [IIE_CHIGAU, DOUMO_ARIGATOU])
P_CHECK = R('Kamu melihat orang jatuh dari sepeda. Kamu bertanya ...', 'You see someone fall off a bike. You ask ...',
            SUMIMASEN, SUMI_DAIJOUBU_Q, [SUMI_MOUICHIDO, SUMI_YUKKURI])
WAKARI_Q = S('わかりましたか。', 'Apakah Anda sudah mengerti?', 'Did you get that?', [KA])
P_UNDERSTOOD = R('Pak Tanaka menjelaskan lagi pelan-pelan, lalu bertanya:', 'Mr. Tanaka explains again slowly, then asks:',
                 WAKARI_Q, WAKARIMASHITA, [IIE_CHIGAU, SOU_KA])
P_THANKS_HELP = SC('Petugas sudah membantumu sampai paham. Kamu bilang ...',
                   'The attendant helped you until you understood. You say ...',
                   DOUMO_ARIGATOU, [GOMEN, WAKARIMASEN])
P_NOT_RINA = R('Di lobi, seseorang bertanya padamu:', 'In the lobby, someone asks you:',
               RINA_Q, IIE_CHIGAU, [HAI_SOU, WAKARIMASHITA])

lesson(
    lambda: sesi(new=[wakarimashita],
                 sents=[WAKARIMASHITA, T_WAKARIMASHITA, WAKARI_Q, T_YUKKURI, MOUICHIDO_YUKKURI, GOMEN_WAKARI, SOU_KA],
                 tasks=[P_GOT_IT, P_LOST, P_TOO_FAST, P_ANNOUNCE, P_SORRY_BACK, P_THANKS_HELP]),
    lambda: sesi(sents=[SUMI_DAIJOUBU_Q, IIE_DAIJOUBU, T_WAKARIMASHITA, Y_YUKKURI, HAI_KIM, SUMI_WAKARI],
                 tasks=[P_CHECK, P_NOT_RINA, P_THANKS_HELP, P_UNDERSTOOD, T_KIM_AGAIN, T_SPILL]),
)
end_unit()

stage_exam(1)
checkpoint(1)
