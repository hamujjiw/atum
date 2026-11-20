# Kota 2 (Hiroshima) baru, Tahap 6 "Di Sekitarku": Unit h-u9 (letak barang) dan h-u10 (jumlah dan lama).
from core import *
from h4 import *  # noqa: F401,F403

stage(6, 'Di Sekitarku', 'Around Me',
      'Bilang ada apa dan di mana, lalu memesan sejumlah barang, bilang berapa orang, dan berapa lama.',
      'Say what is where, then order a number of things, say how many people, and how long it takes.',
      'jago-hitung')

for _jp, _kana, _id, _en in (
        ('三人', 'さんにん', 'tiga orang', 'three people'), ('四人', 'よにん', 'empat orang', 'four people'),
        ('五人', 'ごにん', 'lima orang', 'five people'),
        ('一時間', 'いちじかん', 'satu jam', 'one hour'), ('二時間', 'にじかん', 'dua jam', 'two hours'),
        ('三時間', 'さんじかん', 'tiga jam', 'three hours'), ('三十分', 'さんじゅっぷん', '30 menit', '30 minutes'),
        ('十五分', 'じゅうごふん', '15 menit', '15 minutes'), ('二十分', 'にじゅっぷん', '20 menit', '20 minutes'),
        ('十分', 'じゅっぷん', '10 menit', '10 minutes'), ('五分', 'ごふん', '5 menit', '5 minutes')):
    gloss(_jp, _kana, _id, _en)
gloss('など', 'など', 'dan lain-lain', 'and so on')
gloss('だけ', 'だけ', 'hanya', 'only')

gloss('はこ', 'はこ', 'kotak', 'box')
gloss('二人で', 'ふたりで', 'berdua', 'the two of us')
gloss('ぐらい', 'ぐらい', 'sekitar', 'about')

# =====================================================================================================
unit('h-u9', 6, 'Ada di Mana?', 'Where Is It?',
     'Bilang ada atau tidak ada, dan letak barang dan tempat',
     'Say whether something is there, and where things and places are', [
         ('Bilang ada apa di kamar', "Say what's in the room", 'pola'),
         ('Menyebut letak', 'Say where things are', 'pola'),
         ('Menunjukkan kanan dan kiri', 'Point out left and right', 'pola'),
         ('Praktik: mencari kunci', 'Practice: looking for your keys', 'cerita'),
     ])

collect('テーブル', '🍽️', 'meja makan', 'table', key='teeburu')
collect('スプーン', '🥄', 'sendok', 'spoon', key='supuun')

NI_GA = pattern('ni-ga-arimasu', 'N(tempat)にNがあります・います', 'di tempat ada N', 'there is N at a place',
                'にわにねこがいます')
POS = pattern('ichi', 'Nのうえ・した・なか', 'di atas, di bawah, di dalam N', 'on, under, in N', 'つくえのうえ')
WA_NI = pattern('wa-ni-arimasu', 'NはN(tempat)にあります・います', 'N ada di tempat', 'N is at a place',
                'えきはがっこうのまえにあります')
YA = pattern('ya', 'N1やN2(など)', 'N1, N2, dan lain-lain', 'N1, N2, and so on', 'ほんやしゃしんなど')
spare('や', YA)
word('inu', '犬', 'いぬ')
word('deguchi', '出口', 'でぐち')
word('iriguchi', '入口', 'いりぐち')

# ---------- Paw 1: ada apa di kamar ----------
heya = word('heya', 'へや', meaning='kamar', english='room', emoji='🚪')
tsukue = word('tsukue', 'つくえ', emoji='🗄️')

HEYA_TSUKUE = S('へやにつくえがあります。', 'Di kamar ada meja.', "There's a desk in the room.", [NI_GA])
HEYA_NANI = S('へやに何がありますか。', 'Di kamar ada apa?', "What's in the room?", [NI_GA])
HEYA_TEREBI = S('へやにテレビがあります。', 'Di kamar ada TV.', "There's a TV in the room.", [NI_GA])
HEYA_TEREBI_NAI = S('へやにテレビはありません。', 'Di kamar tidak ada TV.', "There's no TV in the room.", [NI_GA])
TSUKUE_HON = S('つくえに本があります。', 'Di meja ada buku.', "There's a book on the desk.", [NI_GA])
EKI_KONBINI = S('駅にコンビニがあります。', 'Di stasiun ada konbini.', "There's a convenience store at the station.",
                [NI_GA])
HOTERU_GINKOU_Q = S('ホテルにぎんこうがありますか。', 'Apakah di hotel ada bank?', 'Is there a bank in the hotel?', [NI_GA])
IIE_NAI = S('いいえ、ありません。', 'Tidak, tidak ada.', "No, there isn't.",
            context=('Jawaban untuk "Apakah di hotel ada bank?"', 'Answer to "Is there a bank in the hotel?"'))
HEYA_HIROI = S('このへやは大きいですね。', 'Kamar ini besar, ya.', "This room is big, isn't it.", [KONO, NE])

CARD_NI_GA = card('N(tempat)にNがあります',
                  'Untuk bilang "di sana ada ...": tempat + に, benda + が + あります. Kalau tidak ada: ありません.',
                  'To say "there is ... at a place": place + に, thing + が + あります. If not: ありません.',
                  [HEYA_TSUKUE, TSUKUE_HON])

iru = verb('imasu', 'いる', 'いる', 'ru', 'ada (orang, hewan)', 'there is (people, animals)')
isu = word('isu', 'いす')

NEKO_IRU = S('へやにねこがいます。', 'Di kamar ada kucing.', "There's a cat in the room.", [NI_GA])
DARE_IRU = S('へやにだれがいますか。', 'Di kamar ada siapa?', "Who's in the room?", [NI_GA])
ISU_NEKO = S('いすにねこがいます。', 'Di kursi ada kucing.', "There's a cat on the chair.")
KOUEN_INU = S('こうえんに犬がいます。', 'Di taman ada anjing.', "There's a dog in the park.")
ISU_ARU_Q = S('へやにいすがありますか。', 'Apakah di kamar ada kursi?', 'Is there a chair in the room?')
TANAKA_IRU_Q = S('たなかさんはいますか。', 'Apakah Pak Tanaka ada?', 'Is Mr. Tanaka in?', [SAN])
IIE_IMASEN = S('いいえ、いません。', 'Tidak, dia tidak ada.', "No, he isn't.",
               context=('Jawaban untuk "Apakah Pak Tanaka ada?"', 'Answer to "Is Mr. Tanaka in?"'))
ISU_FURUI = S('このいすは古いです。', 'Kursi ini tua.', 'This chair is old.', [KONO])

T_NO_TV = R('Temanmu mau menonton TV di kamarmu dan bertanya. Kamarmu tidak punya TV:',
            "Your friend wants to watch TV in your room and asks. There's no TV:",
            S('へやにテレビがありますか。', 'Apakah di kamar ada TV?', 'Is there a TV in your room?', [NI_GA]),
            S('いいえ、テレビはありません。', 'Tidak, tidak ada TV.', "No, there's no TV.", [NI_GA]),
            [HEYA_TSUKUE, NEKO_IRU])
T_CAT_ROOM = SC('Kamu kaget melihat kucing tetangga di kamarmu. Kamu memberi tahu teman sekamarmu ...',
                "You're surprised to find the neighbor's cat in your room. You tell your roommate ...",
                NEKO_IRU, [KOUEN_INU, HEYA_TEREBI])
T_TANAKA_OUT = R('Seseorang datang ke kantor dan bertanya. Pak Tanaka sedang keluar:',
                 'Someone comes to the office and asks. Mr. Tanaka is out:',
                 TANAKA_IRU_Q, IIE_IMASEN, [IIE_NAI, ISU_NEKO])

lesson(
    lambda: sesi(new=[heya, tsukue], card=CARD_NI_GA,
                 sents=[HEYA_TSUKUE, HEYA_NANI, HEYA_TEREBI, HEYA_TEREBI_NAI, TSUKUE_HON, EKI_KONBINI, HOTERU_GINKOU_Q,
                        IIE_NAI, HEYA_HIROI]),
    lambda: sesi(new=[iru, isu],
                 sents=[NEKO_IRU, DARE_IRU, ISU_NEKO, KOUEN_INU, ISU_ARU_Q, TANAKA_IRU_Q, IIE_IMASEN, ISU_FURUI],
                 tasks=[T_NO_TV, T_CAT_ROOM, T_TANAKA_OUT]),
)

# ---------- Paw 2: letak ----------
ue = word('ue', '上', 'うえ', 'atas', 'top, on', '⬆️')
shita = word('shita', '下', 'した')

TSUKUE_UE = S('つくえの上に本があります。', 'Di atas meja ada buku.', "There's a book on the desk.", [POS])
ISU_SHITA = S('いすの下にねこがいます。', 'Di bawah kursi ada kucing.', "There's a cat under the chair.", [POS])
UE_NANI = S('つくえの上に何がありますか。', 'Di atas meja ada apa?', "What's on the desk?", [POS])
TSUKUE_SHITA_KABAN = S('つくえの下にかばんがあります。', 'Di bawah meja ada tas.', "There's a bag under the desk.", [POS])
TEREBI_UE = S('テレビの上にとけいがあります。', 'Di atas TV ada jam.', "There's a clock on the TV.", [POS])
KASA_SHITA_Q = S('かさはいすの下ですか。', 'Apakah payungnya di bawah kursi?', 'Is the umbrella under the chair?', [POS])
HAI_SHITA = S('はい、いすの下です。', 'Ya, di bawah kursi.', "Yes, it's under the chair.", [POS],
              context=('Jawaban untuk "Apakah payungnya di bawah kursi?"', 'Answer to "Is the umbrella under the chair?"'))
UE_SHITA_Q = S('上ですか、下ですか。', 'Di atas atau di bawah?', 'On top or underneath?', [KAKA])

CARD_POS = card('Nのうえ・した・なか',
                'Letak ditulis benda + の + letak + に: つくえの上に, di atas meja. 下 bawah, 中 dalam, 前 depan.',
                'Location is noun + の + position + に: つくえの上に, on the desk. 下 under, 中 inside, 前 in front.',
                [TSUKUE_UE, ISU_SHITA])

naka = word('naka', '中', 'なか', 'dalam', 'inside', pos='n')
mae = word('mae', '前', 'まえ', 'depan; sebelum', 'front; before', pos='n')

KABAN_NAKA = S('かばんの中にさいふがあります。', 'Di dalam tas ada dompet.', "There's a wallet in the bag.", [POS])
EKI_MAE_TAXI = S('駅の前にタクシーがいます。', 'Di depan stasiun ada taksi.', "There's a taxi in front of the station.",
                 [POS])
NAKA_NANI = S('かばんの中に何がありますか。', 'Di dalam tas ada apa?', "What's in the bag?", [POS])
MISE_MAE = S('みせの前で会いましょう。', 'Ayo ketemu di depan toko.', "Let's meet in front of the shop.", [POS])
REIZOU_NAKA = S('はこの中にケーキがあります。', 'Di dalam kotak ada kue.', "There's a cake in the box.", [POS])
GINKOU_MAE = S('ぎんこうの前にバスがあります。', 'Di depan bank ada bus.', "There's a bus in front of the bank.", [POS])
KAGI_NAKA_Q = S('かぎはかばんの中ですか。', 'Apakah kuncinya di dalam tas?', 'Are the keys in your bag?', [POS])

T_WALLET = R('Teman sekamarmu bertanya. Dompetmu ada di dalam tas:', 'Your roommate asks. Your wallet is in your bag:',
             S('さいふはどこですか。', 'Dompetnya di mana?', "Where's your wallet?", [DOKO]),
             S('かばんの中です。', 'Di dalam tas.', 'In the bag.', [POS],
               context=('Jawaban untuk "Dompetnya di mana?"', 'Answer to "Where\'s your wallet?"')),
             [HAI_SHITA, NAKA_NANI])
T_MEET_FRONT = SC('Kamu mau ketemu Mbak Rina di depan toko buku. Kamu bilang ...',
                  "You want to meet Rina in front of the bookshop. You say ...",
                  MISE_MAE, [EKI_MAE_TAXI, KABAN_NAKA])
T_ON_DESK = R('Temanmu mencari bukunya dan bertanya. Bukunya ada di atas meja:',
              'Your friend is looking for their book and asks. It is on the desk:',
              S('本はどこですか。', 'Bukunya di mana?', "Where's the book?", [DOKO]),
              S('つくえの上です。', 'Di atas meja.', 'On the desk.', [POS],
                context=('Jawaban untuk "Bukunya di mana?"', 'Answer to "Where\'s the book?"')),
              [HAI_SHITA, TEREBI_UE])

lesson(
    lambda: sesi(new=[ue, shita], card=CARD_POS,
                 sents=[TSUKUE_UE, ISU_SHITA, UE_NANI, TSUKUE_SHITA_KABAN, TEREBI_UE, KASA_SHITA_Q, HAI_SHITA,
                        UE_SHITA_Q]),
    lambda: sesi(new=[naka, mae],
                 sents=[KABAN_NAKA, EKI_MAE_TAXI, NAKA_NANI, MISE_MAE, REIZOU_NAKA, GINKOU_MAE, KAGI_NAKA_Q],
                 tasks=[T_WALLET, T_MEET_FRONT, T_ON_DESK]),
)

# ---------- Paw 3: kanan dan kiri ----------
migi = word('migi', '右', 'みぎ', 'kanan', 'right', '➡️')
hidari = word('hidari', '左', 'ひだり', 'kiri', 'left', '⬅️')

TOIRE_MIGI = S('トイレは右にあります。', 'Toiletnya ada di kanan.', 'The restroom is on the right.', [WA_NI])
EKI_HIDARI = S('駅は左にあります。', 'Stasiunnya ada di kiri.', 'The station is on the left.', [WA_NI])
GINKOU_DOKO_ARU = S('ぎんこうはどこにありますか。', 'Bank ada di mana?', 'Where is the bank?', [WA_NI])
GINKOU_MAE_ARU = S('ぎんこうは駅の前にあります。', 'Bank ada di depan stasiun.', 'The bank is in front of the station.',
                   [WA_NI, POS])
TANAKA_DOKO_IRU = S('たなかさんはどこにいますか。', 'Pak Tanaka ada di mana?', 'Where is Mr. Tanaka?', [SAN, WA_NI])
TANAKA_HEYA = S('たなかさんはへやにいます。', 'Pak Tanaka ada di kamar.', 'Mr. Tanaka is in his room.', [SAN, WA_NI])
MIGI_DESUKA = S('右ですか、左ですか。', 'Kanan atau kiri?', 'Right or left?', [KAKA])
KONBINI_HIDARI = S('コンビニは左です。', 'Konbininya di kiri.', 'The convenience store is on the left.')

CARD_WA_NI = card('NはN(tempat)にあります',
                  'Kalau bendanya sudah jelas dan kamu mau bilang letaknya: N は + tempat + に あります (benda) atau '
                  'います (orang, hewan).',
                  'When the thing is known and you want to say where it is: N は + place + に あります (things) or '
                  'います (people, animals).',
                  [TOIRE_MIGI, TANAKA_HEYA])

tonari = word('tonari', 'となり', meaning='sebelah', english='next to')
shashin = word('shashin', 'しゃしん')

GINKOU_TONARI = S('コンビニはぎんこうのとなりにあります。', 'Konbini ada di sebelah bank.',
                  'The convenience store is next to the bank.', [WA_NI, POS])
SHASHIN_DOKO = S('しゃしんはどこにありますか。', 'Fotonya ada di mana?', 'Where is the photo?', [WA_NI])
SHASHIN_UE = S('しゃしんはテレビの上にあります。', 'Fotonya ada di atas TV.', 'The photo is on the TV.', [WA_NI, POS])
TONARI_DARE = S('となりの人はだれですか。', 'Siapa orang di sebelahmu?', 'Who is the person next to you?', [NO])
KAZOKU_SHASHIN = S('これはかぞくのしゃしんです。', 'Ini adalah foto keluarga saya.', 'This is a photo of my family.',
                   [KORE, NO])
TONARI_HEYA = S('リナさんはとなりのへやにいます。', 'Mbak Rina ada di kamar sebelah.', 'Rina is in the room next door.',
                [SAN, NO])
EKI_TONARI = S('ホテルは駅のとなりです。', 'Hotelnya di sebelah stasiun.', 'The hotel is next to the station.', [NO])

T_RESTROOM = R('Di restoran, kamu bertanya letak toilet. Pelayan bilang toiletnya di kanan. Temanmu bertanya:',
               'At the restaurant, you asked for the restroom. The server said it is on the right. Your friend asks:',
               S('トイレはどこにありますか。', 'Toiletnya ada di mana?', 'Where is the restroom?', [WA_NI]),
               TOIRE_MIGI, [EKI_HIDARI, KONBINI_HIDARI])
T_NEXT_BANK = SC('Seorang turis bertanya letak konbini. Konbininya di sebelah bank. Kamu bilang ...',
                 'A tourist asks where the convenience store is. It is next to the bank. You say ...',
                 GINKOU_TONARI, [GINKOU_MAE_ARU, EKI_TONARI])
T_RINA_WHERE = R('Pak Tanaka mencari Mbak Rina dan bertanya. Dia di kamar sebelah:', 'Mr. Tanaka is looking for Rina and asks. She is in the room next door:',
                 S('リナさんはどこにいますか。', 'Mbak Rina ada di mana?', 'Where is Rina?', [SAN, WA_NI]),
                 TONARI_HEYA, [TANAKA_HEYA, SHASHIN_UE])

lesson(
    lambda: sesi(new=[migi, hidari], card=CARD_WA_NI,
                 sents=[TOIRE_MIGI, EKI_HIDARI, GINKOU_DOKO_ARU, GINKOU_MAE_ARU, TANAKA_DOKO_IRU, TANAKA_HEYA,
                        MIGI_DESUKA, KONBINI_HIDARI]),
    lambda: sesi(new=[tonari, shashin],
                 sents=[GINKOU_TONARI, SHASHIN_DOKO, SHASHIN_UE, TONARI_DARE, KAZOKU_SHASHIN, TONARI_HEYA, EKI_TONARI],
                 tasks=[T_RESTROOM, T_NEXT_BANK, T_RINA_WHERE]),
)

# ---------- Paw 4: praktik, mencari kunci ----------
beddo = word('beddo', 'ベッド', meaning='tempat tidur', english='bed', emoji='🛏️')
reizouko = word('reizouko', 'れいぞうこ', meaning='kulkas', english='fridge', emoji='🧊')

P_KAGI_NAI = S('かぎがありません。', 'Kuncinya tidak ada.', "I can't find my keys.")
P_BEDDO_UE = S('ベッドの上にありませんか。', 'Tidak ada di atas tempat tidur?', "Isn't it on the bed?", [POS])
P_KABAN_YA = S('かばんの中に本やケータイがあります。', 'Di dalam tas ada buku, ponsel, dan lain-lain.',
               'There are books, a phone, and so on in the bag.', [YA])
P_BEDDO_SHITA = S('ベッドの下にありました。', 'Ternyata ada di bawah tempat tidur.', 'It was under the bed.')
P_SUSHI_YA = S('すしやラーメンが好きです。', 'Saya suka sushi, ramen, dan lain-lain.', 'I like sushi, ramen, and so on.', [YA])
P_EIGA_YA = S('しゅうまつはえいがやテレビを見ます。', 'Akhir pekan saya menonton film, TV, dan lain-lain.',
              'On weekends I watch movies, TV, and so on.', [YA])
P_REIZOUKO_YA = S('れいぞうこにジュースやケーキがあります。', 'Di kulkas ada jus, kue, dan lain-lain.',
                  'There are juice, cake, and so on in the fridge.', [YA])
P_REIZOUKO_NANI = S('れいぞうこに何がありますか。', 'Di kulkas ada apa?', "What's in the fridge?")
P_TSUKUE_YA = S('つくえの上に本やペンがあります。', 'Di atas meja ada buku, pena, dan lain-lain.',
                'There are books, pens, and so on on the desk.', [YA, POS])

P_LOST_KEY = SC('Kamu mau berangkat, tapi kuncimu tidak ketemu. Kamu bilang ke teman sekamarmu ...',
                "You're about to leave, but you can't find your keys. You tell your roommate ...",
                P_KAGI_NAI, [P_BEDDO_SHITA, NAKA_NANI])
P_BAG_ITEMS = R('Teman sekamarmu bertanya isi tasmu. Ada buku dan ponsel:', 'Your roommate asks what is in your bag. Books and a phone:',
                NAKA_NANI, P_KABAN_YA, [P_SUSHI_YA, KAGI_NAKA_Q])
P_FOUND = SC('Kamu menemukan kuncimu di bawah tempat tidur. Kamu bilang ...', 'You find your keys under the bed. You say ...',
             P_BEDDO_SHITA, [P_BEDDO_UE, P_KAGI_NAI])
P_FRIDGE = R('Teman sekamarmu lapar dan bertanya. Di kulkas ada jus dan kue:', 'Your roommate is hungry and asks. There are juice and cake in the fridge:',
             P_REIZOUKO_NANI, P_REIZOUKO_YA, [P_KABAN_YA, TSUKUE_UE])

lesson(
    lambda: sesi(new=[beddo], card=card('N1やN2(など)',
                                         'や menyebut beberapa contoh, tidak semua: 本やケータイ, buku, ponsel, dan '
                                         'lain-lain. と menyebut semuanya.',
                                         'や lists some examples, not everything: 本やケータイ, books, a phone, and so '
                                         'on. と lists everything.',
                                         [P_KABAN_YA, P_TSUKUE_YA]),
                 sents=[P_KAGI_NAI, P_BEDDO_UE, P_KABAN_YA, P_TSUKUE_YA, P_SUSHI_YA, P_EIGA_YA, KABAN_NAKA],
                 tasks=[P_LOST_KEY, P_BAG_ITEMS, T_NO_TV, T_WALLET, T_RESTROOM, T_CAT_ROOM]),
    lambda: sesi(new=[reizouko],
                 sents=[P_BEDDO_SHITA, P_REIZOUKO_YA, P_REIZOUKO_NANI, TSUKUE_UE, TANAKA_HEYA, ISU_SHITA],
                 tasks=[P_FOUND, P_FRIDGE, T_TANAKA_OUT, T_MEET_FRONT, T_NEXT_BANK, T_RINA_WHERE]),
)
end_unit()

# =====================================================================================================
unit('h-u10', 6, 'Berapa Banyak?', 'How Many?',
     'Memesan sejumlah barang, bilang berapa orang, dan berapa lama',
     'Order a number of things, say how many people, and how long it takes', [
         ('Memesan beberapa buah', 'Order a few of something', 'pola'),
         ('Bilang berapa orang', 'Say how many people', 'pola'),
         ('Bilang berapa lama', 'Say how long it takes', 'pola'),
         ('Praktik: di kedai okonomiyaki', 'Practice: at an okonomiyaki shop', 'cerita'),
     ])

collect('きょうだい', '👫', 'saudara kandung', 'siblings', key='kyoudai')
collect('おとこのこ', '👦', 'anak laki-laki', 'boy', key='otokonoko', jp='男の子')
collect('おんなのこ', '👧', 'anak perempuan', 'girl', key='onnanoko', jp='女の子')
collect('おじいさん', '👴', 'kakek', 'grandfather', key='ojiisan')

word('en', '円', 'えん')
word('sen-1000', '千', 'せん')

KAZU = pattern('kazoeru', 'Nを(jumlah)ください', 'minta N sejumlah ~', 'N, (number) please', 'りんごをひとつください')
NINZU = pattern('ninzu', '〜人', 'jumlah orang', 'number of people', 'ふたりいます')
KIKAN = pattern('kikan', '〜時間・〜分かかります', 'memakan waktu ~', 'takes ~ (time)', 'じゅっぷんかかります')
DAKE = pattern('dake', '〜だけ', 'hanya ~', 'only ~', 'いちじかんだけ')
spare('だけ', DAKE)

# ---------- Paw 1: beberapa buah ----------
hitotsu = word('hitotsu', 'ひとつ', meaning='satu (buah)', english='one (thing)', pos='count')
kanji_form('hitotsu', '一つ')
futatsu = word('futatsu', 'ふたつ', meaning='dua (buah)', english='two (things)', pos='count')
kanji_form('futatsu', '二つ')

RINGO_HITOTSU = S('りんごを一つください。', 'Saya minta apel satu.', "One apple, please.", [KAZU])
KEEKI_FUTATSU = S('ケーキを二つください。', 'Saya minta kue dua.', "Two pieces of cake, please.", [KAZU])
ONIGIRI_FUTATSU = S('おにぎりを二つください。', 'Saya minta onigiri dua.', "Two onigiri, please.", [KAZU])
MIKAN_HITOTSU = S('みかんを一つください。', 'Saya minta jeruk satu.', "One mandarin, please.", [KAZU])
KORE_HITOTSU = S('これを一つください。', 'Saya minta ini satu.', "One of these, please.", [KORE, KAZU])
PAN_FUTATSU_Q = S('パンを二つですね。', 'Rotinya dua, ya.', "Two pieces of bread, right?", [NE])
HAI_FUTATSU = S('はい、二つです。', 'Ya, dua.', 'Yes, two.',
                context=('Jawaban untuk "Rotinya dua, ya."', 'Answer to "Two pieces of bread, right?"'))
SORE_FUTATSU = S('それを二つおねがいします。', 'Tolong itu dua.', 'Two of those, please.', [KORE])

CARD_KAZU = card('Nを(jumlah)ください',
                 'Untuk menghitung barang dipakai 一つ (ひとつ), 二つ (ふたつ), 三つ (みっつ). Jumlah ditaruh sesudah を: '
                 'りんごを一つください.',
                 'To count things, use 一つ (ひとつ), 二つ (ふたつ), 三つ (みっつ). The number goes after を: '
                 'りんごを一つください.',
                 [RINGO_HITOTSU, KEEKI_FUTATSU])

mittsu = word('mittsu', 'みっつ', meaning='tiga (buah)', english='three (things)', pos='count')
kanji_form('mittsu', '三つ')
kau = verb('kaimasu', '買う', 'かう', 'u')

MITTSU_KAU = S('りんごを三つ買いました。', 'Saya sudah membeli apel tiga.', 'I bought three apples.')
NANI_KAU = S('スーパーで何を買いますか。', 'Kamu mau beli apa di supermarket?', 'What are you buying at the supermarket?')
PAN_MITTSU = S('パンを三つください。', 'Saya minta roti tiga.', 'Three pieces of bread, please.', [KAZU])
KINOU_KAU = S('きのうデパートでかばんを買いました。', 'Kemarin saya membeli tas di department store.',
              'I bought a bag at the department store yesterday.')
OMIYAGE_KAU = S('おみやげを買いましょう。', 'Ayo beli oleh-oleh.', "Let's buy some souvenirs.")
KAU_Q = S('このかさを買いますか。', 'Apakah kamu membeli payung ini?', 'Are you buying this umbrella?', [KONO])
HAI_KAU = S('はい、買います。', 'Ya, saya beli.', "Yes, I'll buy it.",
            context=('Jawaban untuk "Apakah kamu membeli payung ini?"', 'Answer to "Are you buying this umbrella?"'))

T_TWO_ONIGIRI = SC('Di konbini, kamu mau onigiri dua. Kamu bilang ke kasir ...', 'At the convenience store, you want two onigiri. You tell the cashier ...',
                   ONIGIRI_FUTATSU, [MIKAN_HITOTSU, OMIYAGE_KAU])
T_CONFIRM = R('Kasir memastikan pesananmu. Kamu memang minta roti dua:', 'The cashier confirms your order. You did ask for two:',
              PAN_FUTATSU_Q, HAI_FUTATSU, [PAN_MITTSU, HAI_KAU])
T_BUY_WHAT = R('Teman sekamarmu bertanya. Kamu mau beli apel tiga:', 'Your roommate asks. You are buying three apples:',
               NANI_KAU, S('りんごを三つ買います。', 'Saya membeli apel tiga.', "I'm buying three apples."),
               [MITTSU_KAU, KINOU_KAU])

lesson(
    lambda: sesi(new=[hitotsu, futatsu], card=CARD_KAZU,
                 sents=[RINGO_HITOTSU, KEEKI_FUTATSU, ONIGIRI_FUTATSU, MIKAN_HITOTSU, KORE_HITOTSU, PAN_FUTATSU_Q,
                        HAI_FUTATSU, SORE_FUTATSU]),
    lambda: sesi(new=[mittsu, kau],
                 sents=[MITTSU_KAU, NANI_KAU, PAN_MITTSU, KINOU_KAU, OMIYAGE_KAU, KAU_Q, HAI_KAU],
                 tasks=[T_TWO_ONIGIRI, T_CONFIRM, T_BUY_WHAT]),
)

# ---------- Paw 2: berapa orang ----------
hitori = word('hitori', '一人', 'ひとり', pos='count')
futari = word('futari', '二人', 'ふたり', pos='count')

FUTARI_DESU = S('二人です。', 'Berdua.', "Two of us.", [NINZU],
                context=('Jawaban untuk pertanyaan pelayan "Berapa orang?"', 'Answer to the server\'s "How many people?"'))
HITORI_DESU = S('一人です。', 'Sendiri.', 'Just one.', [NINZU],
                context=('Jawaban untuk pertanyaan pelayan "Berapa orang?"', 'Answer to the server\'s "How many people?"'))
SANNIN_DESU = S('三人です。', 'Bertiga.', 'Three of us.', [NINZU],
                context=('Jawaban untuk pertanyaan pelayan "Berapa orang?"', 'Answer to the server\'s "How many people?"'))
KAZOKU_YONIN = S('かぞくは四人です。', 'Keluarga saya berempat.', 'There are four people in my family.', [NINZU])
HEYA_FUTARI = S('へやに二人います。', 'Di kamar ada dua orang.', 'There are two people in the room.', [NINZU])
TOMO_FUTARI = S('ともだちと二人で行きます。', 'Saya pergi berdua dengan teman.', "I'm going with a friend, just the two of us.",
                [NINZU])
HITORI_KURU = S('一人で来ました。', 'Saya datang sendirian.', 'I came alone.')

CARD_NINZU = card('〜人',
                  'Menghitung orang: 一人 (ひとり), 二人 (ふたり), lalu 三人 (さんにん), 四人 (よにん). Di restoran '
                  'cukup jawab 二人です.',
                  'Counting people: 一人 (ひとり), 二人 (ふたり), then 三人 (さんにん), 四人 (よにん). At a restaurant, '
                  'just answer 二人です.',
                  [FUTARI_DESU, KAZOKU_YONIN])

nannin = word('nannin', '何人', 'なんにん', pos='q')
otona = word('otona', 'おとな', emoji='🧑')
kanji_form('otona', '大人')

NANNIN_Q = S('何人ですか。', 'Berapa orang?', 'How many people?', [NINZU])
KAZOKU_NANNIN = S('かぞくは何人ですか。', 'Keluargamu berapa orang?', 'How many people are in your family?', [NINZU])
OTONA_FUTARI = S('大人二人です。', 'Dewasa dua orang.', 'Two adults.', [NINZU],
                 context=('Di loket tiket', 'At the ticket counter'))
OTONA_IKURA = S('大人はいくらですか。', 'Dewasa berapa harganya?', 'How much is it for adults?', [IKURA])
NANNIN_IMASU = S('へやに何人いますか。', 'Di kamar ada berapa orang?', 'How many people are in the room?', [NINZU])
GONIN_IMASU = S('五人います。', 'Ada lima orang.', 'There are five people.', [NINZU],
                context=('Jawaban untuk "Di kamar ada berapa orang?"', 'Answer to "How many people are in the room?"'))

T_TABLE_TWO = R('Kamu masuk restoran bersama Mbak Rina. Pelayan bertanya:', 'You walk into a restaurant with Rina. The server asks:',
                NANNIN_Q, FUTARI_DESU, [HITORI_DESU, SANNIN_DESU])
T_FAMILY = R('Pak Tanaka bertanya soal keluargamu. Keluargamu berempat:', 'Mr. Tanaka asks about your family. There are four of you:',
             KAZOKU_NANNIN, KAZOKU_YONIN, [GONIN_IMASU, HEYA_FUTARI])
T_ADULT_PRICE = SC('Di loket museum, kamu mau tahu harga tiket dewasa. Kamu bertanya ...',
                   "At the museum counter, you want to know the adult ticket price. You ask ...",
                   OTONA_IKURA, [OTONA_FUTARI, NANNIN_Q])

lesson(
    lambda: sesi(new=[hitori, futari], card=CARD_NINZU,
                 sents=[FUTARI_DESU, HITORI_DESU, SANNIN_DESU, KAZOKU_YONIN, HEYA_FUTARI, TOMO_FUTARI, HITORI_KURU]),
    lambda: sesi(new=[nannin, otona],
                 sents=[NANNIN_Q, KAZOKU_NANNIN, OTONA_FUTARI, OTONA_IKURA, NANNIN_IMASU, GONIN_IMASU],
                 tasks=[T_TABLE_TWO, T_FAMILY, T_ADULT_PRICE]),
)

# ---------- Paw 3: berapa lama ----------
kakaru = verb('kakarimasu', 'かかる', 'かかる', 'u', 'memakan (waktu, biaya)', 'take (time), cost')
donokurai = word('donokurai', 'どのくらい', meaning='berapa lama, seberapa', english='how long, how much', pos='q')

DONOKURAI_Q = S('みやじままでどのくらいかかりますか。', 'Ke Miyajima makan waktu berapa lama?',
                'How long does it take to get to Miyajima?', [KIKAN])
ICHIJIKAN = S('一時間かかります。', 'Makan waktu satu jam.', 'It takes an hour.', [KIKAN])
EKI_JUPPUN = S('駅まであるいて十分かかります。', 'Ke stasiun jalan kaki makan waktu sepuluh menit.',
               'It takes ten minutes to walk to the station.', [KIKAN])
DENSHA_NIJIKAN = S('でんしゃで二時間かかります。', 'Naik kereta makan waktu dua jam.', 'It takes two hours by train.',
                   [KIKAN])
GAKKOU_DONOKURAI = S('学校までどのくらいかかりますか。', 'Ke sekolah makan waktu berapa lama?',
                     'How long does it take to get to school?', [KIKAN])
BASU_SANJUPPUN = S('バスで三十分かかります。', 'Naik bus makan waktu tiga puluh menit.', 'It takes thirty minutes by bus.',
                   [KIKAN])
FUNE_JUUGOFUN = S('ふねは十五分かかります。', 'Kapalnya makan waktu lima belas menit.', 'The boat takes fifteen minutes.',
                  [KIKAN])

CARD_KIKAN = card('〜時間・〜分かかります',
                  'Lama waktu: 一時間 (satu jam), 十分 (sepuluh menit), lalu かかります. Untuk bertanya: '
                  'どのくらいかかりますか.',
                  'For how long: 一時間 (one hour), 十分 (ten minutes), then かかります. To ask: どのくらいかかりますか.',
                  [ICHIJIKAN, EKI_JUPPUN])

nanpun = word('nanpun', '何分', 'なんぷん', meaning='berapa menit', english='how many minutes', pos='q')
ikutsu = word('ikutsu', 'いくつ', meaning='berapa (buah)', english='how many', pos='q')

NANPUN_Q = S('駅まで何分かかりますか。', 'Ke stasiun berapa menit?', 'How many minutes is it to the station?', [KIKAN])
GOFUN_DAKE = S('五分だけです。', 'Cuma lima menit.', "It's only five minutes.", [DAKE],
               context=('Jawaban untuk "Ke stasiun berapa menit?"', 'Answer to "How many minutes is it to the station?"'))
HITOTSU_DAKE = S('一つだけください。', 'Saya minta satu saja.', 'Just one, please.', [DAKE])
IKUTSU_Q = S('りんごをいくつ買いますか。', 'Kamu beli apel berapa?', 'How many apples are you buying?')
HITORI_DAKE = S('へやにはわたしだけです。', 'Di kamar hanya ada saya.', "I'm the only one in the room.", [DAKE])
ICHIJIKAN_DAKE = S('一時間だけべんきょうしました。', 'Saya belajar satu jam saja.', 'I only studied for an hour.', [DAKE])
IKUTSU_DESUKA = S('ケーキはいくつですか。', 'Kuenya berapa?', 'How many cakes?')

T_HOW_LONG = SC('Kamu mau ke Miyajima, tapi belum tahu lama perjalanannya. Kamu bertanya ke petugas ...',
                "You want to go to Miyajima but don't know how long the trip is. You ask the staff ...",
                DONOKURAI_Q, [ICHIJIKAN, NANPUN_Q])
T_SHORT = R('Turis bertanya. Stasiunnya dekat sekali, lima menit saja:', 'A tourist asks. The station is very close, only five minutes:',
            NANPUN_Q, GOFUN_DAKE, [ICHIJIKAN, BASU_SANJUPPUN])
T_JUST_ONE = SC('Pemilik toko menawarkan kue lebih banyak. Kamu cuma mau satu ...',
                'The shop owner offers you more cake. You only want one ...',
                HITOTSU_DAKE, [ONIGIRI_FUTATSU, IKUTSU_DESUKA])

lesson(
    lambda: sesi(new=[kakaru, donokurai], card=CARD_KIKAN,
                 sents=[DONOKURAI_Q, ICHIJIKAN, EKI_JUPPUN, DENSHA_NIJIKAN, GAKKOU_DONOKURAI, BASU_SANJUPPUN,
                        FUNE_JUUGOFUN]),
    lambda: sesi(new=[nanpun, ikutsu], card=card('〜だけ',
                                                  'だけ artinya "hanya, saja": 五分だけです, cuma lima menit.',
                                                  'だけ means "only, just": 五分だけです, only five minutes.',
                                                  [GOFUN_DAKE, HITOTSU_DAKE]),
                 sents=[NANPUN_Q, GOFUN_DAKE, HITOTSU_DAKE, IKUTSU_Q, HITORI_DAKE, ICHIJIKAN_DAKE, IKUTSU_DESUKA],
                 tasks=[T_HOW_LONG, T_SHORT, T_JUST_ONE]),
)

# ---------- Paw 4: praktik, kedai okonomiyaki ----------
kodomo = word('kodomo', '子ども', 'こども')
okonomiyaki = word('okonomiyaki', 'おこのみやき', meaning='okonomiyaki (dadar kubis khas)', english='okonomiyaki (savory pancake)',
                   emoji='🥞')

P_IRASSHAI = S('いらっしゃいませ。何人ですか。', 'Selamat datang. Berapa orang?', 'Welcome. How many people?', [NINZU])
P_OTONA_KODOMO = S('大人二人と子ども一人です。', 'Dewasa dua dan anak satu.', 'Two adults and one child.', [NINZU, TO])
P_KODOMO_IRU = S('子どもがいますか。', 'Apakah ada anak-anak?', 'Do you have children with you?')
P_OKONOMI_FUTATSU = S('おこのみやきを二つください。', 'Saya minta okonomiyaki dua.', 'Two okonomiyaki, please.', [KAZU])
P_JIKAN_Q = S('どのくらいかかりますか。', 'Makan waktu berapa lama?', 'How long will it take?', [KIKAN])
P_JUUGOFUN = S('十五分ぐらいかかります。', 'Sekitar lima belas menit.', 'About fifteen minutes.', [KIKAN])
P_OKONOMI_SEN = S('おこのみやきは一つ千円です。', 'Okonomiyaki satu seribu yen.', 'Okonomiyaki is 1,000 yen each.')
P_OKONOMI_OISHII = S('ひろしまのおこのみやきはおいしいですね。', 'Okonomiyaki Hiroshima enak, ya.',
                     "Hiroshima okonomiyaki is delicious, isn't it.", [NO, NE])

P_PARTY = R('Kamu datang ke kedai okonomiyaki bersama keluarga temanmu: dua dewasa dan satu anak. Pelayan bertanya:',
            "You come to an okonomiyaki shop with your friend's family: two adults and a child. The server asks:",
            P_IRASSHAI, P_OTONA_KODOMO, [FUTARI_DESU, SANNIN_DESU])
P_ORDER_TWO = SC('Kamu memesan okonomiyaki untuk dua orang dewasa ...', 'You order okonomiyaki for the two adults ...',
                 P_OKONOMI_FUTATSU, [HITOTSU_DAKE, P_JIKAN_Q])
P_WAIT = SC('Kalian lapar sekali. Kamu bertanya ke pelayan berapa lama masaknya ...',
            "You're all very hungry. You ask the server how long it will take ...",
            P_JIKAN_Q, [NANPUN_Q, P_IRASSHAI])
P_TASTY = R('Okonomiyakinya datang. Temanmu bertanya pendapatmu:', 'The okonomiyaki arrives. Your friend asks what you think:',
            S('おこのみやきはどうですか。', 'Bagaimana okonomiyakinya?', "How's the okonomiyaki?", [DOU]),
            P_OKONOMI_OISHII, [P_JUUGOFUN, OTONA_FUTARI])

lesson(
    lambda: sesi(new=[kodomo],
                 sents=[P_IRASSHAI, P_OTONA_KODOMO, P_KODOMO_IRU, OTONA_FUTARI, NANNIN_Q, RINGO_HITOTSU],
                 tasks=[P_PARTY, T_TABLE_TWO, T_TWO_ONIGIRI, T_FAMILY, T_HOW_LONG, T_CONFIRM]),
    lambda: sesi(new=[okonomiyaki],
                 sents=[P_OKONOMI_FUTATSU, P_JIKAN_Q, P_JUUGOFUN, P_OKONOMI_OISHII, P_OKONOMI_SEN, HITOTSU_DAKE],
                 tasks=[P_ORDER_TWO, P_WAIT, P_TASTY, T_ADULT_PRICE, T_SHORT, T_JUST_ONE]),
)
end_unit()

stage_exam(6)
checkpoint(6)
