# Tahap 4: Unit 7 (bab 10, ada dan tidak ada) dan Unit 8 (bab 11 dan 12, menghitung, lampau, perbandingan).
from core import *
from t1 import KA, WD, JA, NO, SAN, KONO, DOKO, KU
from t2 import (UCHI_TEREBI, JINI, MASEN, MASHITA, MASENDESHITA, NE, YO, WO, DE_BASHO, E, DESHITA, KARAMADE, WO_SHIMASU,
                MASENKA)
from t3 import (I_DESU, KUNAI, NA_DESU, DOU, GA_SUKI, GA_ARU, KARA, TOTEMO)

# =====================================================================================================
unit('u7', 5, 'Ada di Mana?', 'Where Is It?',
     'Bilang ada atau tidak ada, dan letak benda di sekitarmu',
     'Say what is there and where things are around you', [
         ('Ada apa di sana?', "What's there?", 'pola'),
         ('Di atas, di bawah', 'On top, underneath', 'pola'),
         ('Kamarku', 'My room', 'pola'),
         ('Mencari barang', 'Looking for things', 'cerita'),
     ])

collect_existing('vocab:hidari', 'vocab:onnanoko', 'vocab:otokonohito', 'vocab:otokonoko')

NI_GA = pattern('ni-ga-arimasu', 'N(tempat)にNがあります・います', 'di tempat ada N', 'there is N at a place',
                'にわにねこがいます')
WA_NI = pattern('wa-ni-arimasu', 'NはN(tempat)にあります・います', 'N ada di tempat', 'N is at a place',
                'えきはがっこうのまえにあります')
POS = pattern('ichi', 'Nのうえ・した・なか', 'di atas, di bawah, di dalam N', 'on, under, in N', 'つくえのうえ')
YA = pattern('ya', 'N1やN2(など)', 'N1, N2, dan lain-lain', 'N1, N2, and so on', 'ほんやしゃしんなど')
spare('に', NI_GA)
spare('が', NI_GA)
spare('や', YA)
gloss('など', 'など', 'dan lain-lain', 'and so on')

# ---------- Pelajaran 1: ada apa di sana? ----------
iru = verb('imasu', 'いる', 'いる', 'ru', 'ada (orang, hewan)', 'there is (people, animals)')
neko = word('neko', 'ねこ')
inu = word('inu', 'いぬ')
kanji_form('inu', '犬')
kanji('犬', 'anjing', None, 'ケン', 'いぬ')
tsukue = word('tsukue', 'つくえ', emoji='🗄️')
isu = word('isu', 'いす')
niwa = word('niwa', 'にわ')
kouen = word('kouen', 'こうえん', meaning='taman', english='park', emoji='🏞️')
ki = word('ki', '木', 'き', 'pohon', 'tree', '🌳')
otokonohito = word('otokonohito', '男の人', 'おとこのひと', emoji='🧔')

ASOKO_NEKO = S('あそこにねこがいます。', 'Di sana ada kucing.', "There's a cat over there.", [NI_GA])
KOKO_INU = S('ここにいぬがいます。', 'Di sini ada anjing.', "There's a dog here.", [NI_GA])
NEKO_Q = S('ねこがいますか。', 'Apakah ada kucing?', 'Is there a cat?', [NI_GA, KA])
IIE_IMASEN = S('いいえ、いません。', 'Tidak, tidak ada.', "No, there isn't.", [MASEN])
KYOU_SENSEI = S('学校にせんせいがいます。', 'Di sekolah ada guru.', "There's a teacher at the school.", [NI_GA])
SOKO_INU_Q = S('そこにいぬがいますか。', 'Apakah di situ ada anjing?', 'Is there a dog there?', [NI_GA, KA])
KYOU_TSUKUE = S('ここにつくえがあります。', 'Di sini ada meja.', "There's a desk here.", [NI_GA])
NIWA_HANA = S('にわに花があります。', 'Di halaman ada bunga.', 'There are flowers in the garden.', [NI_GA])
ISU_Q = S('いすがありますか。', 'Apakah ada kursi?', 'Is there a chair?', [NI_GA, KA])
NIWA_NEKO = S('にわにねこがいます。', 'Di halaman ada kucing.', "There's a cat in the garden.", [NI_GA])
ISU_NEG = S('いいえ、ありません。', 'Tidak, tidak ada barangnya.', "No, there isn't one.", [MASEN])
KOUEN_OTOKO = S('こうえんに男の人がいます。', 'Di taman ada seorang pria.', "There's a man in the park.", [NI_GA])
KOUEN_KI = S('こうえんに木があります。', 'Di taman ada pohon.', 'There are trees in the park.', [NI_GA])
DARE_IMASU = S('こうえんにだれがいますか。', 'Siapa yang ada di taman?', "Who's in the park?", [NI_GA, KA])
NANI_ARIMASU = S('にわに何がありますか。', 'Di halaman ada apa?', "What's in the garden?", [NI_GA, KA])
KI_TO_HANA = S('木と花があります。', 'Ada pohon dan bunga.', 'There are trees and flowers.', [NI_GA])

CARD_NI_GA = card('N(tempat)にNがあります・います',
                  'あります untuk benda dan tumbuhan, います untuk orang dan hewan. Tempatnya ditandai に, yang ada ditandai が.',
                  'あります is for things and plants, います for people and animals. The place takes に and what is there takes が.',
                  [ASOKO_NEKO, KYOU_TSUKUE])

CARD_NI_DE = card('に lawan で',
                  'Dua-duanya sering diartikan "di". に untuk tempat sesuatu ada (あります・います), で untuk tempat kegiatan berlangsung.',
                  'Both often mean "at". に is where something is (あります・います), で is where an action happens.',
                  [NIWA_HANA, UCHI_TEREBI], english_title='に vs で')

lesson(
    lambda: sesi(new=[iru, neko, inu], card=CARD_NI_GA,
                 sents=[ASOKO_NEKO, KOKO_INU, NEKO_Q, IIE_IMASEN, KYOU_SENSEI, SOKO_INU_Q]),
    lambda: sesi(new=[tsukue, isu, niwa], card=CARD_NI_DE,
                 sents=[KYOU_TSUKUE, NIWA_HANA, ISU_Q, NIWA_NEKO, ISU_NEG, KOKO_INU],
                 extra=[change(NIWA_HANA, 'neg'),
                        particle(NIWA_HANA, 'に', ['で', 'を'],
                                 'あります dan います memakai に untuk tempat: にわに花があります. で untuk tempat kegiatan, seperti うちでテレビを見ます.',
                                 'あります and います take に for the place: にわに花があります. で is for where an action happens, as in うちでテレビを見ます.')]),
    lambda: sesi(new=[kouen, ki, otokonohito],
                 sents=[KOUEN_OTOKO, KOUEN_KI, DARE_IMASU, NANI_ARIMASU, KI_TO_HANA, NIWA_NEKO],
                 extra=[particle(KOUEN_KI, 'に', ['で', 'へ'],
                                 'Tempat sesuatu ada ditandai に: こうえんに木があります. で dipakai kalau ada kegiatan di sana.',
                                 'The place where something is takes に: こうえんに木があります. で is used when an action happens there.')]),
)


_r_neko = R('Temanmu bertanya. Kamu tidak melihat kucing:', "Your friend asks. You don't see a cat:", NEKO_Q, IIE_IMASEN, [ISU_NEG, ASOKO_NEKO])


# ---------- Pelajaran 2: di atas, di bawah ----------
ue = word('ue', '上', 'うえ', 'atas', 'top, on', '⬆️')
shita = word('shita', '下', 'した')
naka = word('naka', '中', 'なか', 'dalam', 'inside', pos='n')
mae = word('mae', '前', 'まえ', 'depan; sebelum', 'front; before', pos='n')
ushiro = word('ushiro', 'うしろ', meaning='belakang', english='behind')
kanji_form('ushiro', '後ろ')
tonari = word('tonari', 'となり', meaning='sebelah', english='next to')
migi = word('migi', '右', 'みぎ', 'kanan', 'right', '➡️')
hidari = word('hidari', '左', 'ひだり', 'kiri', 'left', '⬅️')
chikaku = word('chikaku', 'ちかく', meaning='dekat', english='near, nearby')

TSUKUE_UE = S('つくえの上にほんがあります。', 'Ada buku di atas meja.', "There's a book on the desk.", [POS, NI_GA])
ISU_SHITA = S('いすの下にねこがいます。', 'Ada kucing di bawah kursi.', "There's a cat under the chair.", [POS, NI_GA])
KABAN_NAKA_Q = S('かばんの中に何がありますか。', 'Di dalam tas ada apa?', "What's in the bag?", [POS, NI_GA, KA])
KABAN_PEN = S('かばんの中にさいふがあります。', 'Ada dompet di dalam tas.', "There's a wallet in the bag.", [POS, NI_GA])
TSUKUE_SHITA_Q = S('つくえの下に何がありますか。', 'Di bawah meja ada apa?', "What's under the desk?", [POS, NI_GA, KA])
EKI_MAE = S('駅は学校の前にあります。', 'Stasiun ada di depan sekolah.', 'The station is in front of the school.',
            [WA_NI, POS])
NEKO_USHIRO = S('ねこはいすのうしろにいます。', 'Kucingnya ada di belakang kursi.', 'The cat is behind the chair.', [WA_NI, POS])
SUUPAA_DOKO = S('スーパーはどこにありますか。', 'Supermarketnya ada di mana?', 'Where is the supermarket?', [WA_NI, KA])
BYOUIN_TONARI = S('びょういんのとなりにあります。', 'Ada di sebelah rumah sakit.', "It's next to the hospital.", [WA_NI, POS])
RINA_DOKO = S('リナさんはどこにいますか。', 'Mbak Rina ada di mana?', 'Where is Rina?', [SAN, WA_NI, KA])
KYOU_NAKA = S('みせの中にいます。', 'Ada di dalam toko.', "She's inside the shop.", [WA_NI, POS])
TOIRE_MIGI = S('トイレはエレベーターの右にあります。', 'Toilet ada di sebelah kanan lift.', 'The restroom is to the right of the elevator.',
               [WA_NI, POS])
UCHI_CHIKAKU = S('うちのちかくにスーパーがあります。', 'Ada supermarket di dekat rumah.', "There's a supermarket near my house.",
                 [POS, NI_GA])
EKI_HIDARI = S('駅の左にこうえんがあります。', 'Ada taman di sebelah kiri stasiun.', "There's a park to the left of the station.",
               [POS, NI_GA])
GAKKOU_CHIKAKU_Q = S('学校のちかくにこうえんがありますか。', 'Apakah ada taman di dekat sekolah?', 'Is there a park near the school?',
                     [POS, NI_GA, KA])

CARD_POS = card('NのうえNのした',
                'Letak ditulis benda + の + posisi: つくえの上 di atas meja, いすの下 di bawah kursi, かばんの中 di dalam tas.',
                'A position is noun + の + place word: つくえの上 on the desk, いすの下 under the chair, かばんの中 in the bag.',
                [TSUKUE_UE, ISU_SHITA], 'NのうえNのした')
CARD_WA_NI = card('NはN(tempat)にあります・います',
                  'Kalau yang dibahas bendanya, pakai は: 駅は学校の前にあります artinya stasiun ada di depan sekolah.',
                  'When the thing itself is the topic, use は: 駅は学校の前にあります means the station is in front of the school.',
                  [EKI_MAE, NEKO_USHIRO])

lesson(
    lambda: sesi(new=[ue, shita, naka], card=CARD_POS,
                 sents=[TSUKUE_UE, ISU_SHITA, KABAN_NAKA_Q, KABAN_PEN, TSUKUE_SHITA_Q]),
    lambda: sesi(new=[mae, ushiro, tonari], card=CARD_WA_NI,
                 sents=[EKI_MAE, NEKO_USHIRO, SUUPAA_DOKO, BYOUIN_TONARI, RINA_DOKO, KYOU_NAKA]),
    lambda: sesi(new=[migi, hidari, chikaku],
                 sents=[TOIRE_MIGI, UCHI_CHIKAKU, EKI_HIDARI, GAKKOU_CHIKAKU_Q, EKI_MAE, TSUKUE_UE],
                 extra=[change(UCHI_CHIKAKU, 'q')]),
)


_r_suupaa = R('Orang di jalan bertanya. Supermarketnya di sebelah rumah sakit:', 'Someone on the street asks. The supermarket is next to the hospital:', SUUPAA_DOKO, BYOUIN_TONARI, [KABAN_PEN, NEKO_USHIRO])


# ---------- Pelajaran 3: kamarku ----------
heya = word('heya', 'へや', meaning='kamar', english='room', emoji='🚪')
beddo = word('beddo', 'ベッド', meaning='tempat tidur', english='bed', emoji='🛏️')
reizouko = word('reizouko', 'れいぞうこ', meaning='kulkas', english='fridge', emoji='🧊')
teeburu = word('teeburu', 'テーブル', meaning='meja makan', english='table', emoji='🍽️')
shashin = word('shashin', 'しゃしん')
kodomo = word('kodomo', '子ども', 'こども')
onnanoko = word('onnanoko', '女の子', 'おんなのこ')
otokonoko = word('otokonoko', '男の子', 'おとこのこ')

HEYA_BEDDO = S('へやにベッドがあります。', 'Di kamar ada tempat tidur.', "There's a bed in the room.", [NI_GA])
REIZOUKO_MIZU = S('れいぞうこの中にみずがあります。', 'Ada air di dalam kulkas.', "There's water in the fridge.", [POS, NI_GA])
HEYA_DARE = S('へやにだれがいますか。', 'Siapa yang ada di kamar?', "Who's in the room?", [NI_GA, KA])
REIZOUKO_Q = S('れいぞうこに何がありますか。', 'Di kulkas ada apa?', "What's in the fridge?", [NI_GA, KA])
HEYA_NANIMO = S('へやに何もありません。', 'Di kamar tidak ada apa-apa.', "There's nothing in the room.", [MASEN])
TEEBURU_YA = S('テーブルの上にしゃしんや花などがあります。', 'Di atas meja ada foto, bunga, dan lain-lain.',
               'There are photos, flowers, and so on on the table.', [POS, YA])
HEYA_YA = S('へやにベッドやテーブルがあります。', 'Di kamar ada tempat tidur, meja, dan lain-lain.',
            'There are a bed, a table, and so on in the room.', [YA, NI_GA])
SHASHIN_DOKO = S('しゃしんはどこにありますか。', 'Fotonya ada di mana?', 'Where is the photo?', [WA_NI, KA])
TEEBURU_UE = S('テーブルの上にあります。', 'Ada di atas meja.', "It's on the table.", [WA_NI, POS])
KOUEN_KODOMO = S('こうえんに子どもがいます。', 'Di taman ada anak-anak.', 'There are kids in the park.', [NI_GA])
HEYA_ONNANOKO = S('へやに女の子がいます。', 'Di kamar ada anak perempuan.', "There's a girl in the room.", [NI_GA])
OTOKONOKO_DOKO = S('男の子はどこにいますか。', 'Anak laki-laki itu ada di mana?', 'Where is the boy?', [WA_NI, KA])
NIWA_OTOKONOKO = S('にわにいます。', 'Ada di halaman.', "He's in the garden.", [WA_NI])
KOUEN_YA = S('こうえんに子どもや男の人などがいます。', 'Di taman ada anak-anak, pria, dan lain-lain.',
             'There are kids, men, and so on in the park.', [YA, NI_GA])

CARD_YA = card('N1やN2(など)',
               'や dipakai untuk menyebut beberapa contoh saja, biasanya diakhiri など (dan lain-lain). と menyebut semuanya.',
               'や lists just a few examples and often ends with など (and so on). と lists everything.',
               [TEEBURU_YA, HEYA_YA])

lesson(
    lambda: sesi(new=[heya, beddo, reizouko],
                 sents=[HEYA_BEDDO, REIZOUKO_MIZU, HEYA_DARE, REIZOUKO_Q, HEYA_NANIMO, ISU_SHITA]),
    lambda: sesi(new=[teeburu, shashin], card=CARD_YA,
                 sents=[TEEBURU_YA, HEYA_YA, SHASHIN_DOKO, TEEBURU_UE, HEYA_BEDDO, KABAN_NAKA_Q]),
    lambda: sesi(new=[kodomo, onnanoko, otokonoko],
                 sents=[KOUEN_KODOMO, HEYA_ONNANOKO, OTOKONOKO_DOKO, NIWA_OTOKONOKO, KOUEN_YA, HEYA_DARE],
                 extra=[change(KOUEN_KODOMO, 'neg')]),
)


# ---------- Pelajaran 4: mencari barang ----------

KAGI_DOKO = S('わたしのかぎはどこにありますか。', 'Kunci saya ada di mana?', 'Where are my keys?', [NO, WA_NI, KA])
KAGI_TSUKUE = S('かぎはつくえの上にありますよ。', 'Kuncinya ada di atas meja lho.', 'Your keys are on the desk.',
                [WA_NI, POS, YO])
KEITAI_NAI = S('ケータイがありません。', 'HP saya tidak ada.', "I can't find my phone.", [GA_ARU, MASEN])
SAIFU_KABAN = S('さいふはかばんの中にあります。', 'Dompetnya ada di dalam tas.', 'The wallet is in the bag.', [WA_NI, POS])
KEITAI_BEDDO = S('ケータイはベッドの下にありました。', 'HP-nya ada di bawah tempat tidur.', 'The phone was under the bed.',
                 [WA_NI, POS, MASHITA])
SAIFU_Q = S('さいふはどこですか。', 'Dompetnya di mana?', "Where's the wallet?", [DOKO])
TEEBURU_KEITAI = S('テーブルの上にケータイがあります。', 'Ada HP di atas meja.', "There's a phone on the table.", [POS, NI_GA])
NEKO_BEDDO = S('ねこはベッドの上にいますよ。', 'Kucingnya ada di atas tempat tidur lho.', 'The cat is on the bed, you know.',
               [WA_NI, POS, YO])


_r_kagi = R('Ibumu mencari kuncinya. Kamu melihatnya di atas meja:', 'Your mom is looking for her keys. You saw them on the desk:', KAGI_DOKO, KAGI_TSUKUE, [KEITAI_NAI, SAIFU_KABAN])


_s_keitai = SC('HP-mu hilang. Kamu bilang ke temanmu.', "Your phone is missing. You tell your friend.", KEITAI_NAI, [TEEBURU_KEITAI, SAIFU_Q])


lesson(
    lambda: sesi(
                 sents=[KAGI_DOKO, KAGI_TSUKUE, KEITAI_NAI, SAIFU_KABAN, SAIFU_Q, TEEBURU_KEITAI]),
    lambda: sesi(sents=[KEITAI_BEDDO, NEKO_BEDDO, SHASHIN_DOKO, TEEBURU_UE, KAGI_TSUKUE, UCHI_CHIKAKU, EKI_MAE]),
    lambda: sesi(sents=[HEYA_YA, KOUEN_YA, RINA_DOKO, KYOU_NAKA, NANI_ARIMASU, REIZOUKO_MIZU, TOIRE_MIGI],
                 extra=[change(SAIFU_KABAN, 'neg')]),
)

# ---------- Tugas tambahan unit ini ----------
T_CAT_THERE = SC('Kamu melihat kucing di ujung jalan dan bilang ke temanmu ...', 'You see a cat down the road and tell your friend ...',
                 ASOKO_NEKO, [KOKO_INU, NIWA_NEKO])
T_DOG_HERE = SC('Ada anjing di sampingmu dan kamu menunjuknya. Kamu bilang ...', 'There is a dog right next to you and you point at it. You say ...',
                KOKO_INU, [ASOKO_NEKO, KYOU_SENSEI])
T_ASK_CAT = SC('Kamu mau tahu apakah ada kucing di sini. Kamu bertanya ...', 'You want to know if there is a cat here. You ask ...',
               NEKO_Q, [ISU_Q, SOKO_INU_Q])
T_TEACHER = SC('Temanmu bertanya di sekolah ada siapa. Ada guru. Kamu bilang ...', 'Your friend asks who is at school. A teacher. You say ...',
               KYOU_SENSEI, [KOKO_INU, NIWA_NEKO])
T_DESK_HERE = SC('Kamu menunjuk meja di dekatmu. Kamu bilang ...', 'You point at a desk next to you. You say ...',
                 KYOU_TSUKUE, [NIWA_HANA, KOKO_INU])
T_ISU_NEG = R('Temanmu bertanya apakah ada kursi. Tidak ada:', 'Your friend asks if there is a chair. There is not:', ISU_Q,
              ISU_NEG, [IIE_IMASEN, NIWA_HANA])
T_FLOWERS_GARDEN = SC('Kamu melihat halaman yang penuh bunga. Kamu bilang ...', 'You see a garden full of flowers. You say ...',
                      NIWA_HANA, [KOUEN_KI, NIWA_NEKO])
T_PARK_TREES = SC('Kamu berdiri di taman dan melihat pohon-pohon. Kamu bilang ...', 'You stand in the park and see trees. You say ...',
                  KOUEN_KI, [NIWA_HANA, KI_TO_HANA])
T_WHAT_GARDEN = SC('Kamu mau tahu isi halaman. Kamu bertanya ...', 'You want to know what is in the garden. You ask ...',
                   NANI_ARIMASU, [DARE_IMASU, NEKO_Q])
T_WHO_PARK = SC('Kamu mau tahu siapa yang ada di taman. Kamu bertanya ...', 'You want to know who is in the park. You ask ...',
                DARE_IMASU, [NANI_ARIMASU, SOKO_INU_Q])
T_BOOK_DESK = SC('Temanmu mencari bukunya. Buku itu di atas meja. Kamu bilang ...', 'Your friend is looking for a book. It is on the desk. You say ...',
                 TSUKUE_UE, [ISU_SHITA, KABAN_PEN])
T_CAT_UNDER = SC('Kamu menemukan kucing bersembunyi di bawah kursi. Kamu bilang ...', 'You find a cat hiding under the chair. You say ...',
                 ISU_SHITA, [TSUKUE_UE, NEKO_USHIRO])
T_WALLET_BAG = SC('Temanmu mencari dompet. Dompet itu di dalam tas. Kamu bilang ...', 'Your friend is looking for a wallet. It is in the bag. You say ...',
                  KABAN_PEN, [TSUKUE_UE, TSUKUE_SHITA_Q])
T_WHAT_BAG = SC('Kamu mau tahu isi tas temanmu. Kamu bertanya ...', 'You want to know what is in your friend bag. You ask ...',
                KABAN_NAKA_Q, [TSUKUE_SHITA_Q, KOUEN_KI])
T_STATION_SCHOOL = SC('Turis bertanya di mana stasiun. Stasiunnya di depan sekolah. Kamu bilang ...', 'A tourist asks where the station is. In front of the school. You say ...',
                      EKI_MAE, [BYOUIN_TONARI, TOIRE_MIGI])
T_WHERE_SUPER = SC('Kamu mencari supermarket. Kamu bertanya ke orang di jalan ...', 'You are looking for a supermarket. You ask someone on the street ...',
                   SUUPAA_DOKO, [RINA_DOKO, SAIFU_Q])
T_WHERE_RINA = SC('Kamu mencari Mbak Rina. Kamu bertanya ...', 'You are looking for Rina. You ask ...',
                  RINA_DOKO, [SUUPAA_DOKO, SHASHIN_DOKO])
T_RINA_INSIDE = R('Temanmu bertanya Mbak Rina ada di mana. Dia ada di dalam toko:', 'Your friend asks where Rina is. She is inside the shop:',
                  RINA_DOKO, KYOU_NAKA, [BYOUIN_TONARI, TEEBURU_UE])
T_TOILET = SC('Kamu mencari toilet. Toilet ada di sebelah kanan lift. Kamu bilang ke turis ...', 'You are looking for the restroom. It is to the right of the lift. You tell a tourist ...',
              TOIRE_MIGI, [EKI_MAE, UCHI_CHIKAKU])
T_NEAR_HOME = SC('Temanmu bertanya apakah ada toko dekat rumahmu. Ada supermarket. Kamu bilang ...', 'Your friend asks if there is a shop near your home. A supermarket. You say ...',
                 UCHI_CHIKAKU, [EKI_MAE, BYOUIN_TONARI])
T_BED_ROOM = SC('Kamu menjelaskan isi kamarmu. Ada tempat tidur. Kamu bilang ...', 'You describe your room. There is a bed. You say ...',
                HEYA_BEDDO, [HEYA_NANIMO, REIZOUKO_MIZU])
T_FRIDGE_WATER = SC('Temanmu haus. Ada air di dalam kulkas. Kamu bilang ...', 'Your friend is thirsty. There is water in the fridge. You say ...',
                    REIZOUKO_MIZU, [HEYA_BEDDO, TEEBURU_UE])
T_ROOM_EMPTY = SC('Kamu baru pindah dan kamarmu masih kosong. Kamu bilang ...', 'You just moved and your room is still empty. You say ...',
                  HEYA_NANIMO, [HEYA_BEDDO, REIZOUKO_MIZU])
T_WHAT_FRIDGE = SC('Kamu mau tahu isi kulkas. Kamu bertanya ...', 'You want to know what is in the fridge. You ask ...',
                   REIZOUKO_Q, [HEYA_DARE, KABAN_NAKA_Q])
T_KIDS_PARK = SC('Kamu melihat anak-anak bermain di taman. Kamu bilang ...', 'You see kids playing in the park. You say ...',
                 KOUEN_KODOMO, [KOUEN_KI, NIWA_NEKO])
T_PHOTO_TABLE = R('Temanmu bertanya fotonya ada di mana. Fotonya di atas meja:', 'Your friend asks where the photo is. On the table:',
                  SHASHIN_DOKO, TEEBURU_UE, [NIWA_HANA, SAIFU_KABAN])
T_WALLET_WHERE = R('Temanmu bertanya dompetnya di mana. Di dalam tas:', 'Your friend asks where the wallet is. In the bag:',
                   SAIFU_Q, SAIFU_KABAN, [KAGI_TSUKUE, TEEBURU_UE])
T_KEYS_WHERE = SC('Kamu mencari kunci. Kamu bertanya ke temanmu ...', 'You are looking for your keys. You ask your friend ...',
                  KAGI_DOKO, [SAIFU_Q, SHASHIN_DOKO])
T_PHONE_BED = SC('Kamu menemukan HP temanmu di bawah tempat tidur. Kamu bilang ...', "You found your friend's phone under the bed. You say ...",
                 KEITAI_BEDDO, [TEEBURU_KEITAI, KEITAI_NAI])
T_PHONE_TABLE = SC('Temanmu mencari HP. HP itu di atas meja. Kamu bilang ...', 'Your friend is looking for a phone. It is on the table. You say ...',
                   TEEBURU_KEITAI, [KEITAI_BEDDO, KAGI_TSUKUE])
T_CAT_ON_BED = SC('Temanmu mencari kucingnya. Kucing itu di atas tempat tidur. Kamu bilang ...', 'Your friend is looking for their cat. It is on the bed. You say ...',
                  NEKO_BEDDO, [NEKO_USHIRO, ISU_SHITA])

end_unit()

stage_exam(5)
checkpoint(5)

stage(6, 'Hitung', 'Counting',
      'Menghitung barang dan orang, lama dan seberapa sering, cerita kemarin, dan membandingkan.',
      'Counting things and people, how long and how often, talking about yesterday, and comparing.', 'jago-hitung')

# =====================================================================================================
unit('u8', 6, 'Berapa Banyak?', 'How Many?',
     'Menghitung barang dan orang, bilang berapa lama dan berapa kali',
     'Count things and people, and say how long and how often', [
         ('Berapa banyak?', 'How many?', 'pola'),
         ('Berapa orang? Berapa lama?', 'How many people? How long?', 'pola'),
         ('Latihan berhitung', 'Counting practice', 'campur'),
         ('Di toko buah', 'At the fruit stand', 'cerita'),
     ])

# Bentuk kanji (tugas 19): mulai unit ini kata berikut ditulis dengan kanji, sebelumnya kana.
kanji_form('raishuu', '来週')

KAZU = pattern('kazoeru', 'Nを(jumlah)ください', 'minta N sejumlah ~', 'N, (number) please', 'りんごをひとつください')
NINZU = pattern('ninzu', '〜人', 'jumlah orang', 'number of people', 'ふたりいます')
DAKE = pattern('dake', '〜だけ', 'hanya ~', 'only ~', 'いちじかんだけ')
KIKAN = pattern('kikan', '〜時間・〜分かかります', 'memakan waktu ~', 'takes ~ (time)', 'じゅっぷんかかります')
KAI = pattern('kai', '〜に〜回', '~ kali dalam ~', '~ times per ~', 'しゅうににかい')
KATTA = pattern('katta', '(い)かったです', '~ (kata sifat -i, lampau)', 'was ~ (i-adjective)', 'さむかったです')
KUNAKATTA = pattern('kunakatta', '(い)くなかったです', 'tidak ~ (kata sifat -i, lampau)', "wasn't ~ (i-adjective)",
                    'むずかしくなかったです')
JADESHITA = pattern('ja-arimasen-deshita', 'Nじゃなかったです', 'bukan N (lampau, sopan)', "wasn't N (polite)",
                    'あめじゃなかったです')
YORI = pattern('yori', 'N1はN2より〜です', 'N1 lebih ~ daripada N2', 'N1 is more ~ than N2', 'でんしゃはバスよりはやいです')
DOCHIRA = pattern('dochira', 'N1とN2とどちらが〜ですか', 'mana yang lebih ~, N1 atau N2?', 'which is more ~, N1 or N2?',
                  'なつとふゆとどちらがすきですか')
ICHIBAN = pattern('ichiban', 'Nで何がいちばん〜ですか', 'di antara N, apa yang paling ~?', 'what is the most ~ in N?',
                  'くだもので何がいちばんすきですか')
form_pattern('adj', 'past', KATTA)
form_pattern('adj', 'pastneg', KUNAKATTA)
form_pattern('noun', 'pastneg', JADESHITA)
gloss('より', 'より', 'daripada', 'than')
gloss('のほう', 'のほう', 'yang (lebih)', 'the one (that is more)')
gloss('だけ', 'だけ', 'hanya', 'only')
spare('より', YORI)
spare('だけ', DAKE)
needs('じゃなかったです', JADESHITA)
for _jp, _kana, _id, _en in (
        ('一まい', 'いちまい', 'satu lembar', 'one sheet'), ('二まい', 'にまい', 'dua lembar', 'two sheets'),
        ('三まい', 'さんまい', 'tiga lembar', 'three sheets'), ('五まい', 'ごまい', 'lima lembar', 'five sheets'),
        ('四人', 'よにん', 'empat orang', 'four people'), ('三人', 'さんにん', 'tiga orang', 'three people'),
        ('五人', 'ごにん', 'lima orang', 'five people'),
        ('一時間', 'いちじかん', 'satu jam', 'one hour'), ('二時間', 'にじかん', 'dua jam', 'two hours'),
        ('三時間', 'さんじかん', 'tiga jam', 'three hours'),
        ('週に', 'しゅうに', 'per minggu', 'per week'), ('一回', 'いっかい', 'satu kali', 'once'),
        ('二回', 'にかい', 'dua kali', 'twice'), ('三回', 'さんかい', 'tiga kali', 'three times'),
        ('何回', 'なんかい', 'berapa kali', 'how many times')):
    gloss(_jp, _kana, _id, _en)

# ---------- Pelajaran 1: berapa banyak? ----------
ringo = word('ringo', 'りんご', meaning='apel', english='apple', emoji='🍎')
hitotsu = word('hitotsu', 'ひとつ', meaning='satu (buah)', english='one (thing)', pos='count')
kanji_form('hitotsu', '一つ')
futatsu = word('futatsu', 'ふたつ', meaning='dua (buah)', english='two (things)', pos='count')
kanji_form('futatsu', '二つ')
mittsu = word('mittsu', 'みっつ', meaning='tiga (buah)', english='three (things)', pos='count')
kanji_form('mittsu', '三つ')
ikutsu = word('ikutsu', 'いくつ', meaning='berapa (buah)', english='how many', pos='q')
mikan = word('mikan', 'みかん', meaning='jeruk', english='mandarin orange', emoji='🍊')
kau = verb('kaimasu', '買う', 'かう', 'u')
chiketto = word('chiketto', 'チケット', meaning='tiket (acara)', english='ticket (event)', emoji='🎟️')
nanmai = word('nanmai', '何まい', 'なんまい', 'berapa lembar', 'how many (flat things)', pos='q')

RINGO_HITOTSU = S('りんごをひとつください。', 'Saya minta satu apel.', 'One apple, please.', [KAZU])
RINGO_FUTATSU = S('りんごをふたつ食べました。', 'Saya makan dua apel.', 'I ate two apples.', [WO, MASHITA])
MIKAN_MITTSU = S('みかんをみっつください。', 'Saya minta tiga jeruk.', 'Three mandarins, please.', [KAZU])
RINGO_IKUTSU = S('りんごはいくつありますか。', 'Ada berapa apel?', 'How many apples are there?', [GA_ARU, KA])
FUTATSU_ARU = S('ふたつあります。', 'Ada dua.', 'There are two.', [GA_ARU])
IKUTSU_KAI = S('みかんをいくつ買いますか。', 'Anda beli berapa jeruk?', 'How many mandarins will you buy?', [WO, KA])
MITTSU_KAI = S('みっつ買います。', 'Saya beli tiga.', "I'll buy three.")
KITTE_SANMAI = S('チケットを三まいください。', 'Saya minta tiga tiket.', 'Three tickets, please.', [KAZU])
HAGAKI_NANMAI = S('チケットを何まい買いましたか。', 'Anda membeli berapa lembar tiket?', 'How many tickets did you buy?',
                  [WO, MASHITA, KA])
GOMAI = S('五まい買いました。', 'Saya membeli lima lembar.', 'I bought five.', [MASHITA])
KITTE_NIMAI = S('チケットを二まい買いました。', 'Saya membeli dua tiket.', 'I bought two tickets.', [WO, MASHITA])

CARD_KAZU = card('Nを(jumlah)ください',
                 'Benda kecil dihitung ひとつ, ふたつ, みっつ. Benda tipis seperti tiket dihitung dengan まい. Jumlahnya ditaruh sebelum kata kerja.',
                 'Small things are counted ひとつ, ふたつ, みっつ. Flat things like tickets take まい. The number goes right before the verb.',
                 [RINGO_HITOTSU, KITTE_SANMAI])

lesson(
    lambda: sesi(new=[ringo, hitotsu, futatsu], card=CARD_KAZU,
                 sents=[RINGO_HITOTSU, RINGO_FUTATSU, FUTATSU_ARU, HEYA_BEDDO, TSUKUE_UE]),
    lambda: sesi(new=[mittsu, ikutsu, mikan],
                 sents=[MIKAN_MITTSU, RINGO_IKUTSU, FUTATSU_ARU, RINGO_HITOTSU, RINGO_FUTATSU]),
    lambda: sesi(new=[kau, chiketto, nanmai],
                 sents=[KITTE_SANMAI, HAGAKI_NANMAI, GOMAI, KITTE_NIMAI, IKUTSU_KAI, MITTSU_KAI]),
)


_s_ringo = SC('Di toko buah, kamu mau beli tiga jeruk.', 'At the fruit stand, you want to buy three mandarins.', MIKAN_MITTSU, [RINGO_HITOTSU, MITTSU_KAI])


# ---------- Pelajaran 2: berapa orang? berapa lama? ----------
hitori = word('hitori', '一人', 'ひとり', pos='count')
futari = word('futari', '二人', 'ふたり', pos='count')
nannin = word('nannin', '何人', 'なんにん', pos='q')
kakaru = verb('kakarimasu', 'かかる', 'かかる', 'u', 'memakan (waktu, biaya)', 'take (time), cost')
donokurai = word('donokurai', 'どのくらい', meaning='berapa lama, seberapa', english='how long, how much', pos='q')
maishuu = word('maishuu', '毎週', 'まいしゅう', 'setiap minggu', 'every week', pos='time')
tenisu = word('tenisu', 'テニス', meaning='tenis', english='tennis', emoji='🎾')
kyoudai = word('kyoudai', 'きょうだい', emoji='👫')

KAZOKU_NANNIN = S('かぞくは何人ですか。', 'Keluarga Anda berapa orang?', 'How many people are in your family?', [NINZU, KA])
YONIN = S('四人です。', 'Empat orang.', 'Four people.', [NINZU])
KODOMO_HITORI = S('子どもが一人います。', 'Saya punya satu anak.', 'I have one child.', [NINZU, NI_GA])
KYOUDAI_FUTARI = S('きょうだいが二人います。', 'Saya punya dua saudara.', 'I have two siblings.', [NINZU, NI_GA])
KYOUSHITSU_NANNIN = S('へやに何人いますか。', 'Di kamar ada berapa orang?', 'How many people are in the room?',
                      [NINZU, NI_GA, KA])
SANNIN = S('三人います。', 'Ada tiga orang.', 'There are three people.', [NINZU])
EKI_DONOKURAI = S('うちから駅までどのくらいかかりますか。', 'Dari rumah ke stasiun berapa lama?',
                  'How long does it take from your house to the station?', [KARAMADE, KIKAN, KA])
JUPPUN_KAKARU = S('あるいて十分かかります。', 'Jalan kaki sepuluh menit.', 'It takes ten minutes on foot.', [KIKAN])
ICHIJIKAN_DAKE = S('一時間だけべんきょうしました。', 'Saya hanya belajar satu jam.', 'I studied for only one hour.',
                   [DAKE, MASHITA])
NIJIKAN_KAKARU = S('でんしゃで二時間かかります。', 'Naik kereta dua jam.', 'It takes two hours by train.', [KIKAN])
HITORI_DAKE = S('へやに一人だけいます。', 'Di kamar hanya ada satu orang.', "There's only one person in the room.",
                [DAKE, NI_GA])
SHUU_NIKAI = S('週に二回テニスをします。', 'Saya main tenis dua kali seminggu.', 'I play tennis twice a week.',
               [KAI, WO_SHIMASU])
MAISHUU_TENISU = S('毎週テニスをします。', 'Saya main tenis setiap minggu.', 'I play tennis every week.', [WO_SHIMASU])
NANKAI_Q = S('週に何回テニスをしますか。', 'Berapa kali seminggu Anda main tenis?', 'How many times a week do you play tennis?',
             [KAI, WO_SHIMASU, KA])
SHUU_IKKAI = S('週に一回です。', 'Sekali seminggu.', 'Once a week.', [KAI])

CARD_NINZU = card('〜人',
                  'Orang dihitung: 一人 ひとり, 二人 ふたり, lalu 三人 さんにん, 四人 よにん, dan seterusnya. Tanyanya 何人.',
                  'People are counted 一人 ひとり, 二人 ふたり, then 三人 さんにん, 四人 よにん, and so on. Ask with 何人.',
                  [KAZOKU_NANNIN, KODOMO_HITORI])
CARD_KIKAN = card('〜かかります・〜だけ・〜に〜回',
                  'かかります dipakai untuk lama waktu: 十分かかります makan waktu sepuluh menit. だけ artinya hanya. 週に二回 dua kali seminggu.',
                  'かかります is for how long something takes: 十分かかります takes ten minutes. だけ means only. 週に二回 is twice a week.',
                  [EKI_DONOKURAI, ICHIJIKAN_DAKE])

lesson(
    lambda: sesi(new=[hitori, futari, nannin], card=CARD_NINZU,
                 sents=[KAZOKU_NANNIN, YONIN, KODOMO_HITORI, KYOUSHITSU_NANNIN, SANNIN]),
    lambda: sesi(new=[kakaru, donokurai, kyoudai], card=CARD_KIKAN,
                 sents=[EKI_DONOKURAI, JUPPUN_KAKARU, ICHIJIKAN_DAKE, NIJIKAN_KAKARU, HITORI_DAKE, KYOUDAI_FUTARI]),
    lambda: sesi(new=[maishuu, tenisu],
                 sents=[SHUU_NIKAI, MAISHUU_TENISU, NANKAI_Q, SHUU_IKKAI, KYOUDAI_FUTARI, YONIN],
                 extra=[change(MAISHUU_TENISU, 'past')]),
)


_r_kazoku = R('Temanmu bertanya. Keluargamu empat orang:', 'Your friend asks. There are four people in your family:', KAZOKU_NANNIN, YONIN, [SANNIN, KYOUDAI_FUTARI])


_r_donokurai = R('Temanmu bertanya. Ke stasiun kamu jalan kaki sepuluh menit:', 'Your friend asks. You walk to the station in ten minutes:', EKI_DONOKURAI, JUPPUN_KAKARU, [NIJIKAN_KAKARU, ICHIJIKAN_DAKE])


# ---------- Pelajaran 3: latihan berhitung ----------
_r_ikutsu = R('Penjual bertanya kamu mau beli berapa jeruk. Kamu mau tiga:', 'The seller asks how many mandarins you want. You want three:', IKUTSU_KAI, MITTSU_KAI, [FUTATSU_ARU, GOMAI])


_r_nankai = R('Temanmu bertanya seberapa sering kamu main tenis. Sekali seminggu:', 'Your friend asks how often you play tennis. Once a week:', NANKAI_Q, SHUU_IKKAI, [SANNIN, NIJIKAN_KAKARU])


_r_nanmai = R('Temanmu bertanya kamu beli berapa tiket. Kamu beli lima:', 'Your friend asks how many tickets you bought. You bought five:', HAGAKI_NANMAI, GOMAI, [MITTSU_KAI, YONIN])


lesson(
    lambda: sesi(sents=[RINGO_HITOTSU, RINGO_FUTATSU, MIKAN_MITTSU, RINGO_IKUTSU, FUTATSU_ARU, IKUTSU_KAI, MITTSU_KAI,
                        KITTE_SANMAI, HAGAKI_NANMAI, GOMAI, KITTE_NIMAI]),
    lambda: sesi(sents=[KAZOKU_NANNIN, YONIN, KODOMO_HITORI, KYOUDAI_FUTARI, KYOUSHITSU_NANNIN, SANNIN, HITORI_DAKE,
                        ICHIJIKAN_DAKE]),
    lambda: sesi(sents=[EKI_DONOKURAI, JUPPUN_KAKARU, NIJIKAN_KAKARU, SHUU_NIKAI, MAISHUU_TENISU, NANKAI_Q, SHUU_IKKAI,
                        ICHIJIKAN_DAKE]),
)


# ---------- Pelajaran 4: di toko buah ----------
_s_ringo_hitotsu = SC('Di toko buah, kamu cuma mau satu apel.', 'At the fruit stand, you just want one apple.', RINGO_HITOTSU, [RINGO_FUTATSU, MIKAN_MITTSU])


_r_ringo = R('Penjual bertanya soal stok apel. Tinggal dua:', 'The seller asks about the apples in stock. There are two left:', RINGO_IKUTSU, FUTATSU_ARU, [MITTSU_KAI, YONIN])


_s_chiketto = SC('Di loket, kamu mau beli tiga tiket.', 'At the ticket window, you want three tickets.', KITTE_SANMAI, [KITTE_NIMAI, GOMAI])


_r_heya = R('Temanmu bertanya ada berapa orang di kamar. Ada tiga:', 'Your friend asks how many people are in the room. Three:', KYOUSHITSU_NANNIN, SANNIN, [HITORI_DAKE, YONIN])


lesson(
    lambda: sesi(sents=[RINGO_HITOTSU, MIKAN_MITTSU, RINGO_IKUTSU, FUTATSU_ARU, IKUTSU_KAI, MITTSU_KAI, RINGO_FUTATSU]),
    lambda: sesi(sents=[KITTE_SANMAI, KITTE_NIMAI, HAGAKI_NANMAI, GOMAI, NIJIKAN_KAKARU, EKI_DONOKURAI, JUPPUN_KAKARU]),
    lambda: sesi(sents=[KAZOKU_NANNIN, YONIN, KYOUDAI_FUTARI, KODOMO_HITORI, KYOUSHITSU_NANNIN, SANNIN, HITORI_DAKE]),
)

kanji('回', 'kali', 'times, round', 'カイ、エ', 'まわ（る）')

# ---------- Tugas tambahan unit ini ----------
T_ONE_APPLE = SC('Di toko buah, kamu minta satu apel. Kamu bilang ...', 'At the fruit stand you ask for one apple. You say ...',
                 RINGO_HITOTSU, [MIKAN_MITTSU, RINGO_FUTATSU])
T_ATE_TWO = SC('Temanmu bertanya kamu makan apa tadi. Dua apel. Kamu bilang ...', 'Your friend asks what you ate. Two apples. You say ...',
               RINGO_FUTATSU, [RINGO_HITOTSU, MITTSU_KAI])
T_HOW_MANY_APPLES = SC('Kamu mau tahu berapa apel yang ada. Kamu bertanya ...', 'You want to know how many apples there are. You ask ...',
                       RINGO_IKUTSU, [IKUTSU_KAI, KITTE_SANMAI])
T_TWO_LEFT = R('Penjual bertanya soal stok apel. Tinggal dua:', 'The seller asks about the apples in stock. There are two left:',
               RINGO_IKUTSU, FUTATSU_ARU, [MITTSU_KAI, GOMAI])
T_HOW_MANY_BUY = SC('Penjual ingin tahu kamu mau beli berapa jeruk. Dia bertanya ...', 'The seller wants to know how many mandarins you will buy. They ask ...',
                    IKUTSU_KAI, [RINGO_IKUTSU, HAGAKI_NANMAI])
T_THREE_MANDARINS = SC('Di toko buah, kamu mau beli tiga jeruk. Kamu bilang ...', 'At the fruit stand you want to buy three mandarins. You say ...',
                       MIKAN_MITTSU, [RINGO_HITOTSU, RINGO_FUTATSU])
T_TICKETS_THREE = SC('Di loket, kamu mau beli tiga tiket. Kamu bilang ...', 'At the ticket window you want three tickets. You say ...',
                     KITTE_SANMAI, [KITTE_NIMAI, MIKAN_MITTSU])
T_BOUGHT_TWO_TIX = SC('Temanmu bertanya kamu beli apa. Dua tiket. Kamu bilang ...', 'Your friend asks what you bought. Two tickets. You say ...',
                      KITTE_NIMAI, [KITTE_SANMAI, GOMAI])
T_TIX_FIVE = R('Temanmu bertanya kamu beli berapa tiket. Lima:', 'Your friend asks how many tickets you bought. Five:',
               HAGAKI_NANMAI, GOMAI, [MITTSU_KAI, FUTATSU_ARU])
T_FAMILY_FOUR = R('Temanmu bertanya keluargamu berapa orang. Empat orang:', 'Your friend asks how many are in your family. Four:',
                  KAZOKU_NANNIN, YONIN, [SANNIN, SHUU_IKKAI])
T_ONE_CHILD = SC('Temanmu bertanya soal anakmu. Kamu punya satu anak. Kamu bilang ...', 'Your friend asks about your kids. You have one. You say ...',
                 KODOMO_HITORI, [KYOUDAI_FUTARI, HITORI_DAKE])
T_TWO_SIBLINGS = SC('Temanmu bertanya apakah kamu punya saudara. Dua orang. Kamu bilang ...', 'Your friend asks if you have siblings. Two. You say ...',
                    KYOUDAI_FUTARI, [KODOMO_HITORI, SANNIN])
T_ROOM_COUNT = SC('Kamu mau tahu ada berapa orang di kamar. Kamu bertanya ...', 'You want to know how many people are in the room. You ask ...',
                  KYOUSHITSU_NANNIN, [KAZOKU_NANNIN, EKI_DONOKURAI])
T_THREE_PEOPLE = R('Temanmu bertanya ada berapa orang di kamar. Ada tiga:', 'Your friend asks how many people are in the room. Three:',
                   KYOUSHITSU_NANNIN, SANNIN, [YONIN, HITORI_DAKE])
T_ONLY_ONE = SC('Kamu mengintip kamar dan hanya ada satu orang. Kamu bilang ...', 'You peek into the room and there is only one person. You say ...',
                HITORI_DAKE, [SANNIN, YONIN])
T_HOW_LONG = SC('Kamu mau tahu lama perjalanan ke stasiun. Kamu bertanya ...', 'You want to know how long it takes to the station. You ask ...',
                EKI_DONOKURAI, [KAZOKU_NANNIN, NANKAI_Q])
T_TEN_MIN = R('Temanmu bertanya ke stasiun jalan kaki berapa lama. Sepuluh menit:', 'Your friend asks how long to walk to the station. Ten minutes:',
              EKI_DONOKURAI, JUPPUN_KAKARU, [NIJIKAN_KAKARU, SHUU_IKKAI])
T_TWO_HOURS = SC('Temanmu bertanya perjalanan naik kereta. Dua jam. Kamu bilang ...', 'Your friend asks about the train ride. Two hours. You say ...',
                 NIJIKAN_KAKARU, [JUPPUN_KAKARU, ICHIJIKAN_DAKE])
T_STUDY_ONE_HOUR = SC('Gurumu bertanya berapa lama kamu belajar. Hanya satu jam. Kamu bilang ...', 'Your teacher asks how long you studied. Only one hour. You say ...',
                      ICHIJIKAN_DAKE, [NIJIKAN_KAKARU, HITORI_DAKE])
T_TENNIS_TWICE = SC('Temanmu bertanya seberapa sering kamu main tenis. Dua kali seminggu. Kamu bilang ...', 'Your friend asks how often you play tennis. Twice a week. You say ...',
                    SHUU_NIKAI, [SHUU_IKKAI, MAISHUU_TENISU])
T_TENNIS_WEEKLY = SC('Kamu bilang ke temanmu bahwa kamu main tenis setiap minggu.', 'You tell your friend you play tennis every week.',
                     MAISHUU_TENISU, [SHUU_NIKAI, SHUU_IKKAI])
T_HOW_OFTEN = SC('Kamu mau tahu seberapa sering temanmu main tenis. Kamu bertanya ...', 'You want to know how often your friend plays tennis. You ask ...',
                 NANKAI_Q, [EKI_DONOKURAI, KAZOKU_NANNIN])
T_ONCE_WEEK = R('Temanmu bertanya seberapa sering kamu main tenis. Sekali seminggu:', 'Your friend asks how often you play tennis. Once a week:',
                NANKAI_Q, SHUU_IKKAI, [SHUU_NIKAI, JUPPUN_KAKARU])

end_unit()

# =====================================================================================================
unit('u8b', 6, 'Kemarin dan Bandingkan', 'Yesterday and Comparing',
     'Bercerita hal yang sudah lewat dengan kata sifat, lalu membandingkan dua hal atau lebih',
     'Talk about the past with adjectives, then compare two or more things', [
         ('Kemarin dingin', 'It was cold yesterday', 'pola'),
         ('Mana yang lebih?', 'Which is more?', 'pola'),
         ('Latihan lampau dan banding', 'Past and comparing practice', 'campur'),
         ('Gimana kemarin?', 'How was yesterday?', 'cerita'),
     ])


# ---------- Pelajaran 3: kemarin dingin ----------
samui = adj_i('samui', 'さむい', meaning='dingin (cuaca)', english='cold (weather)', emoji='🥶')
atsui = adj_i('atsui', 'あつい', meaning='panas', english='hot', emoji='🔥')
tenki = word('tenki', '天気', 'てんき', 'cuaca', 'weather', '⛅')
ame = word('ame', '雨', 'あめ', 'hujan', 'rain', '☔')
paatii = word('paatii', 'パーティー')
tanoshii = adj_i('tanoshii', 'たのしい')
shiken = word('shiken', 'しけん')
kantan = adj_na('kantan', 'かんたん')
ii = adj_i('ii', 'いい', meaning='bagus, baik', english='good, nice', emoji='👍')

KINOU_SAMUI = S('きのうはさむかったです。', 'Kemarin dingin.', 'It was cold yesterday.', [KATTA])
KYOU_ATSUI = S('きょうはあついですね。', 'Hari ini panas, ya.', "It's hot today, huh.", [I_DESU, NE])
TENKI_DOU = S('きのうの天気はどうでしたか。', 'Bagaimana cuaca kemarin?', 'How was the weather yesterday?', [NO, DOU])
SAMUKUNAKATTA = S('あまりさむくなかったです。', 'Tidak begitu dingin.', "It wasn't very cold.", [TOTEMO, KUNAKATTA])
KINOU_ATSUI = S('きのうはとてもあつかったです。', 'Kemarin panas sekali.', 'It was really hot yesterday.', [TOTEMO, KATTA])
KINOU_AME = S('きのうは雨でした。', 'Kemarin hujan.', 'It rained yesterday.', [DESHITA])
KINOU_AME_NEG = S('きのうは雨じゃなかったです。', 'Kemarin tidak hujan.', "It didn't rain yesterday.", [JADESHITA])
PAATII_TANOSHII = S('パーティーはたのしかったです。', 'Pestanya menyenangkan.', 'The party was fun.', [KATTA])
PAATII_DOU = S('パーティーはどうでしたか。', 'Bagaimana pestanya?', 'How was the party?', [DOU])
AME_PAATII = S('雨でしたが、たのしかったです。', 'Hujan, tetapi menyenangkan.', 'It rained, but it was fun.', [DESHITA, KATTA])
SHIKEN_KANTAN = S('しけんはかんたんでした。', 'Ujiannya mudah.', 'The exam was easy.', [DESHITA])
SHIKEN_KUNAKATTA = S('しけんはむずかしくなかったです。', 'Ujiannya tidak sulit.', "The exam wasn't hard.", [KUNAKATTA])
II_TENKI = S('いい天気ですね。', 'Cuacanya bagus, ya.', "It's nice weather, isn't it?", [NE])
KINOU_II_TENKI = S('きのうはいい天気でした。', 'Kemarin cuacanya bagus.', 'The weather was nice yesterday.', [DESHITA])
SHIKEN_DOU = S('しけんはどうでしたか。', 'Bagaimana ujiannya?', 'How was the exam?', [DOU])

CARD_KATTA = card('(い)かったです・(い)くなかったです',
                  'Kata sifat -i dalam bentuk lampau: い jadi かった (さむい → さむかった), くない jadi くなかった. です tetap di belakang.',
                  'Past i-adjectives: い becomes かった (さむい → さむかった), くない becomes くなかった. です stays at the end.',
                  [KINOU_SAMUI, SAMUKUNAKATTA])
CARD_JADESHITA = card('Nでした・Nじゃなかったです',
                      'Benda dan kata sifat -na dalam bentuk lampau: でした, dan negatifnya じゃなかったです.',
                      'Past nouns and na-adjectives use でした, and the negative is じゃなかったです.',
                      [KINOU_AME, KINOU_AME_NEG])

lesson(
    lambda: sesi(new=[samui, atsui, tenki], card=CARD_KATTA,
                 sents=[KINOU_SAMUI, KYOU_ATSUI, TENKI_DOU, SAMUKUNAKATTA, KINOU_ATSUI]),
    lambda: sesi(new=[ame, paatii, tanoshii], card=CARD_JADESHITA,
                 sents=[KINOU_AME, KINOU_AME_NEG, PAATII_TANOSHII, PAATII_DOU, AME_PAATII, KINOU_SAMUI],
                 extra=[change(PAATII_TANOSHII, 'pastneg')]),
    lambda: sesi(new=[shiken, kantan, ii],
                 sents=[SHIKEN_KANTAN, SHIKEN_KUNAKATTA, II_TENKI, KINOU_II_TENKI, SHIKEN_DOU, TENKI_DOU],
                 extra=[change(SHIKEN_KANTAN, 'pastneg')]),
)


_r_paatii = R('Temanmu bertanya soal pesta kemarin. Pestanya seru:', "Your friend asks about yesterday's party. It was fun:", PAATII_DOU, PAATII_TANOSHII, [KINOU_AME_NEG, SHIKEN_KANTAN])


_s_samui = SC('Kemarin dingin sekali. Kamu cerita ke temanmu.', 'It was freezing yesterday. You tell your friend.', KINOU_SAMUI, [KYOU_ATSUI, SAMUKUNAKATTA])


# ---------- Pelajaran 4: mana yang lebih? ----------
dochira = word('dochira', 'どちら', meaning='yang mana (dari dua)', english='which (of two)', pos='q')
natsu = word('natsu', 'なつ', meaning='musim panas', english='summer', emoji='🌻')
fuyu = word('fuyu', 'ふゆ', meaning='musim dingin', english='winter', emoji='⛄')
hayai = adj_i('hayai', 'はやい', meaning='cepat', english='fast', emoji='⚡')
ichiban = word('ichiban', 'いちばん', pos='adv')
kudamono = word('kudamono', 'くだもの')

DENSHA_YORI = S('でんしゃはバスよりはやいです。', 'Kereta lebih cepat daripada bus.', 'Trains are faster than buses.', [YORI])
NATSU_FUYU_Q = S('なつとふゆとどちらがすきですか。', 'Anda lebih suka musim panas atau musim dingin?',
                 'Which do you like better, summer or winter?', [DOCHIRA, GA_SUKI])
NATSU_HOU = S('なつのほうがすきです。', 'Saya lebih suka musim panas.', 'I like summer better.', [DOCHIRA, GA_SUKI])
FUYU_SAMUI = S('ふゆはなつよりさむいです。', 'Musim dingin lebih dingin daripada musim panas.', 'Winter is colder than summer.',
               [YORI])
DENSHA_BASU_Q = S('でんしゃとバスとどちらがはやいですか。', 'Mana yang lebih cepat, kereta atau bus?',
                  'Which is faster, the train or the bus?', [DOCHIRA])
DENSHA_HOU = S('でんしゃのほうがはやいです。', 'Kereta lebih cepat.', 'The train is faster.', [DOCHIRA])
KUDAMONO_ICHIBAN = S('くだもので何がいちばんすきですか。', 'Buah apa yang paling Anda suka?', 'Which fruit do you like the most?',
                     [ICHIBAN, GA_SUKI])
RINGO_ICHIBAN = S('りんごがいちばんすきです。', 'Saya paling suka apel.', 'I like apples the most.', [ICHIBAN, GA_SUKI])
MIKAN_YORI = S('みかんはりんごより安いです。', 'Jeruk lebih murah daripada apel.', 'Mandarins are cheaper than apples.', [YORI])
KAZOKU_ICHIBAN = S('かぞくでだれがいちばんはやいですか。', 'Di keluarga Anda, siapa yang paling cepat?',
                   "Who's the fastest in your family?", [ICHIBAN])
NATSU_ATSUI = S('なつはとてもあついです。', 'Musim panas sangat panas.', 'Summer is really hot.', [TOTEMO])

CARD_YORI = card('N1はN2より〜です',
                 'より artinya daripada: でんしゃはバスよりはやいです, kereta lebih cepat daripada bus.',
                 'より means than: でんしゃはバスよりはやいです means trains are faster than buses.',
                 [DENSHA_YORI, FUYU_SAMUI])
CARD_DOCHIRA = card('どちらが〜ですか・〜のほうが〜です',
                    'Untuk memilih dari dua: N1とN2とどちらが...ですか. Jawabnya N1のほうが...です.',
                    'To choose between two: N1とN2とどちらが...ですか. Answer with N1のほうが...です.',
                    [NATSU_FUYU_Q, NATSU_HOU])
CARD_ICHIBAN = card('Nで何がいちばん〜ですか',
                    'いちばん artinya paling. Kelompoknya ditandai で: くだもので何がいちばんすきですか.',
                    'いちばん means the most. The group takes で: くだもので何がいちばんすきですか.',
                    [KUDAMONO_ICHIBAN, RINGO_ICHIBAN])


_r_dochira = R('Temanmu bertanya. Kamu lebih suka musim panas:', 'Your friend asks. You prefer summer:', NATSU_FUYU_Q, NATSU_HOU, [FUYU_SAMUI, NATSU_ATSUI])


_r_ichiban = R('Temanmu bertanya. Buah favoritmu apel:', 'Your friend asks. Your favorite fruit is apples:', KUDAMONO_ICHIBAN, RINGO_ICHIBAN, [MIKAN_YORI, RINGO_HITOTSU])


lesson(
    lambda: sesi(new=[dochira, natsu, fuyu], card=CARD_DOCHIRA,
                 sents=[NATSU_FUYU_Q, NATSU_HOU, NATSU_ATSUI, KYOU_ATSUI, KINOU_SAMUI]),
    lambda: sesi(new=[hayai], card=CARD_YORI,
                 sents=[DENSHA_YORI, FUYU_SAMUI, DENSHA_BASU_Q, DENSHA_HOU, MIKAN_YORI, NATSU_HOU]),
    lambda: sesi(new=[ichiban, kudamono], card=CARD_ICHIBAN,
                 sents=[KUDAMONO_ICHIBAN, RINGO_ICHIBAN, KAZOKU_ICHIBAN, MIKAN_YORI, DENSHA_HOU, PAATII_TANOSHII]),
)


# ---------- Pelajaran 3: latihan lampau dan banding ----------
_r_shiken = R('Temanmu bertanya soal ujianmu. Ujiannya mudah:', 'Your friend asks about your exam. It was easy:', SHIKEN_DOU, SHIKEN_KANTAN, [KINOU_AME, PAATII_TANOSHII])


_r_tenki = R('Temanmu bertanya soal cuaca kemarin. Tidak begitu dingin:', "Your friend asks about yesterday's weather. It wasn't very cold:", TENKI_DOU, SAMUKUNAKATTA, [KYOU_ATSUI, NATSU_ATSUI])


_r_hayai = R('Temanmu bertanya mana yang lebih cepat. Menurutmu kereta:', 'Your friend asks which is faster. You think the train is:', DENSHA_BASU_Q, DENSHA_HOU, [DENSHA_YORI, NATSU_HOU])


lesson(
    lambda: sesi(sents=[KINOU_SAMUI, KYOU_ATSUI, TENKI_DOU, SAMUKUNAKATTA, KINOU_ATSUI, KINOU_AME, KINOU_AME_NEG,
                        II_TENKI, KINOU_II_TENKI]),
    lambda: sesi(sents=[PAATII_TANOSHII, PAATII_DOU, AME_PAATII, SHIKEN_KANTAN, SHIKEN_KUNAKATTA, SHIKEN_DOU,
                        KINOU_AME]),
    lambda: sesi(sents=[DENSHA_YORI, NATSU_FUYU_Q, NATSU_HOU, FUYU_SAMUI, DENSHA_BASU_Q, DENSHA_HOU,
                        KUDAMONO_ICHIBAN, RINGO_ICHIBAN, MIKAN_YORI, KAZOKU_ICHIBAN]),
)


# ---------- Pelajaran 4: gimana kemarin? ----------
_s_ii_tenki = SC('Pagi ini cerah. Kamu menyapa tetanggamu soal cuaca.', "It's sunny this morning. You greet your neighbor about the weather.", II_TENKI, [KINOU_AME, TENKI_DOU])


_s_ame_paatii = SC('Kemarin pestanya kehujanan, tapi tetap seru. Kamu bercerita.', 'It rained at the party yesterday, but it was still fun. You tell someone.', AME_PAATII, [PAATII_TANOSHII, KINOU_AME_NEG])


_r_kazoku_ichiban = R('Temanmu bertanya buah apa yang paling kamu suka. Kamu paling suka apel:', 'Your friend asks which fruit you like most. You like apples the most:', KUDAMONO_ICHIBAN, RINGO_ICHIBAN, [MIKAN_YORI, NATSU_HOU])


lesson(
    lambda: sesi(sents=[TENKI_DOU, KINOU_SAMUI, SAMUKUNAKATTA, KINOU_II_TENKI, II_TENKI, KINOU_AME, KYOU_ATSUI]),
    lambda: sesi(sents=[PAATII_DOU, PAATII_TANOSHII, AME_PAATII, SHIKEN_DOU, SHIKEN_KANTAN, SHIKEN_KUNAKATTA,
                        KINOU_AME_NEG]),
    lambda: sesi(sents=[NATSU_FUYU_Q, NATSU_HOU, FUYU_SAMUI, NATSU_ATSUI, DENSHA_BASU_Q, DENSHA_HOU, MIKAN_YORI]),
)

# ---------- Tugas tambahan unit ini ----------
T_COLD_YEST = SC('Kemarin dingin sekali dan kamu cerita ke temanmu. Kamu bilang ...', 'It was freezing yesterday and you tell your friend. You say ...',
                 KINOU_SAMUI, [KINOU_ATSUI, KYOU_ATSUI])
T_HOT_TODAY = SC('Hari ini panas sekali dan kamu mengeluh ke temanmu. Kamu bilang ...', 'It is very hot today and you complain to your friend. You say ...',
                 KYOU_ATSUI, [KINOU_SAMUI, II_TENKI])
T_WEATHER_Q = SC('Kamu mau tahu bagaimana cuaca kemarin. Kamu bertanya ...', 'You want to know how the weather was yesterday. You ask ...',
                 TENKI_DOU, [PAATII_DOU, SHIKEN_DOU])
T_VERY_HOT_YEST = SC('Temanmu bertanya cuaca kemarin. Panas sekali. Kamu bilang ...', 'Your friend asks about yesterday. Very hot. You say ...',
                     KINOU_ATSUI, [SAMUKUNAKATTA, KINOU_SAMUI])
T_RAIN_YEST = SC('Temanmu bertanya kenapa kamu tidak keluar kemarin. Kemarin hujan. Kamu bilang ...', "Your friend asks why you stayed in yesterday. It rained. You say ...",
                 KINOU_AME, [KINOU_AME_NEG, KINOU_II_TENKI])
T_NO_RAIN_YEST = SC('Temanmu mengira kemarin hujan. Tidak hujan. Kamu bilang ...', 'Your friend thinks it rained yesterday. It did not. You say ...',
                    KINOU_AME_NEG, [KINOU_AME, KINOU_SAMUI])
T_NICE_WEATHER = SC('Pagi ini cerah. Kamu menyapa tetanggamu soal cuaca ...', "It's sunny this morning. You greet your neighbor about the weather ...",
                    II_TENKI, [KYOU_ATSUI, KINOU_II_TENKI])
T_NICE_YEST = SC('Kamu bilang ke temanmu bahwa kemarin cuacanya bagus.', 'You tell your friend the weather was nice yesterday.',
                 KINOU_II_TENKI, [KINOU_AME, II_TENKI])
T_PARTY_FUN = R('Temanmu bertanya soal pesta kemarin. Pestanya seru:', "Your friend asks about yesterday's party. It was fun:",
                PAATII_DOU, PAATII_TANOSHII, [SHIKEN_KANTAN, KINOU_AME])
T_PARTY_RAIN = SC('Pestanya kehujanan tapi tetap seru. Kamu bercerita ke temanmu ...', 'The party got rained on but was still fun. You tell your friend ...',
                  AME_PAATII, [PAATII_TANOSHII, KINOU_AME])
T_EXAM_EASY = R('Temanmu bertanya soal ujianmu. Ujiannya mudah:', 'Your friend asks about your exam. It was easy:',
                SHIKEN_DOU, SHIKEN_KANTAN, [PAATII_TANOSHII, SHIKEN_KUNAKATTA])
T_EXAM_NOT_HARD = SC('Temanmu mengira ujiannya sulit. Menurutmu tidak sulit. Kamu bilang ...', 'Your friend thinks the exam was hard. You think not. You say ...',
                     SHIKEN_KUNAKATTA, [SHIKEN_KANTAN, PAATII_TANOSHII])
T_TRAIN_FASTER = SC('Temanmu bertanya mana yang lebih cepat. Menurutmu kereta lebih cepat daripada bus. Kamu bilang ...', 'Your friend asks which is faster. You think trains beat buses. You say ...',
                    DENSHA_YORI, [DENSHA_HOU, FUYU_SAMUI])
T_WHICH_FASTER = SC('Kamu mau tahu mana yang lebih cepat, kereta atau bus. Kamu bertanya ...', 'You want to know which is faster, the train or the bus. You ask ...',
                    DENSHA_BASU_Q, [NATSU_FUYU_Q, KUDAMONO_ICHIBAN])
T_TRAIN_IS = R('Temanmu bertanya mana yang lebih cepat. Menurutmu kereta:', 'Your friend asks which is faster. You think the train:',
               DENSHA_BASU_Q, DENSHA_HOU, [NATSU_HOU, RINGO_ICHIBAN])
T_SUMMER_FAV = R('Temanmu bertanya kamu lebih suka musim apa. Musim panas:', 'Your friend asks which season you prefer. Summer:',
                 NATSU_FUYU_Q, NATSU_HOU, [DENSHA_HOU, RINGO_ICHIBAN])
T_WINTER_COLDER = SC('Kamu bilang ke temanmu bahwa musim dingin lebih dingin daripada musim panas.', 'You tell your friend winter is colder than summer.',
                     FUYU_SAMUI, [NATSU_ATSUI, DENSHA_YORI])
T_SUMMER_HOT = SC('Temanmu bertanya soal musim panas di kotamu. Panas sekali. Kamu bilang ...', 'Your friend asks about summer in your town. Very hot. You say ...',
                  NATSU_ATSUI, [FUYU_SAMUI, NATSU_HOU])
T_FRUIT_Q = SC('Kamu mau tahu buah favorit temanmu. Kamu bertanya ...', "You want to know your friend's favorite fruit. You ask ...",
               KUDAMONO_ICHIBAN, [NATSU_FUYU_Q, KAZOKU_ICHIBAN])
T_APPLE_FAV = R('Temanmu bertanya buah apa yang paling kamu suka. Apel:', 'Your friend asks which fruit you like best. Apples:',
                KUDAMONO_ICHIBAN, RINGO_ICHIBAN, [NATSU_HOU, DENSHA_HOU])
T_MIKAN_CHEAP = SC('Kamu bandingkan harga buah. Jeruk lebih murah daripada apel. Kamu bilang ...', 'You compare fruit prices. Mandarins are cheaper than apples. You say ...',
                   MIKAN_YORI, [RINGO_ICHIBAN, FUYU_SAMUI])

end_unit()

stage_exam(6)
checkpoint(6)
