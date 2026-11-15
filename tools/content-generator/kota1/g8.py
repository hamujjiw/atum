# Kota 1 (Fukuoka) baru, Tahap 8 "Jalan-jalan": Unit 15 (naik kendaraan) dan Unit 16 (sehari di Fukuoka).
# Unit 16 menggabungkan situasi Fukuoka. Penyusun sesi strict menuntut butir baru di setiap sesi paw 1 sampai 3
# (G16), jadi tiap sesi itu membawa satu ungkapan kecil dari situasinya (おひさしぶりです, おすすめ, ...).
# Kalimat dan soal tugas unit sebelumnya dipakai ulang lewat impor bintang.
from core import *
from g1 import *  # noqa: F401,F403
from g2 import *  # noqa: F401,F403
from g3 import *  # noqa: F401,F403
from g4 import *  # noqa: F401,F403
from g5 import *  # noqa: F401,F403
from g6 import *  # noqa: F401,F403
from g7 import *  # noqa: F401,F403

stage(33, 'Jalan-jalan', 'Getting Around',
      'Naik bus, kereta, dan taksi, lalu menjalani sehari penuh di Fukuoka dengan semua yang sudah kamu pelajari.',
      "Ride buses, trains, and taxis, then get through a whole day in Fukuoka with everything you've learned.",
      'penjelajah-fukuoka')

MADE = pattern('made-onegai', 'Nまでおねがいします', 'tolong ke N, sampai N', 'to N, please', 'えきまでおねがいします')
spare('まで', MADE)
WHY_MADE = ('まで artinya "sampai". Di taksi, sebut tujuannya lalu までおねがいします.',
            'まで means "as far as". In a taxi, say where you are going, then までおねがいします.')
en(*WHY_MADE)

# =====================================================================================================
unit('f-u15', 33, 'Naik Kendaraan', 'Getting a Ride',
     'Memilih kendaraan dan minta diantar ke tujuan',
     'Choose how to get around and ask to be taken where you need to go', [
         ('Mencari bus, taksi, dan kereta', 'Find the bus, a taxi, and the train', 'pola'),
         ('Minta diantar ke tujuan', 'Ask to be taken somewhere', 'pola'),
         ('Bicara soal mobil dan sepeda', 'Talk about cars and bikes', 'pola'),
         ('Praktik: naik taksi ke hotel', 'Practice: a taxi to the hotel', 'cerita'),
     ])

# ---------- Paw 1: bus, taksi, dan kereta ----------
basu = word('basu', 'バス')
takushii = word('takushii', 'タクシー')
densha = word('densha', 'でんしゃ', meaning='kereta', english='train', emoji='🚃')

BASU_DOKO = S('バスはどこですか。', 'Busnya di mana?', 'Where is the bus?', [DOKO])
TAKUSHII_ASOKO = S('タクシーはあそこです。', 'Taksinya di sana.', 'The taxis are over there.', [KOKO])
ARE_BASU_Q = S('あれはバスですか。', 'Apakah yang di sana itu bus?', 'Is that over there a bus?', [KORE, WD, KA])
IIE_TAKUSHII = S('いいえ、タクシーです。', 'Bukan, taksi.', "No, it's a taxi.",
                 context=('Jawaban untuk "Apakah yang di sana itu bus?"', 'Answer to "Is that over there a bus?"'))
SUMI_TAKUSHII = S('すみません、タクシーは？', 'Permisi, taksinya?', 'Excuse me, where can I get a taxi?')
KONO_BASU_IKURA = S('このバスはいくらですか。', 'Ongkos bus ini berapa?', 'How much is this bus?', [KONO, WD, IKURA])
BASU_NIHYAKU = S('バスはにひゃくえんです。', 'Ongkos busnya dua ratus yen.', 'The bus is 200 yen.', [WD, YEN])
TAKUSHII_TAKAI = S('タクシーはたかいです。', 'Taksinya mahal.', 'Taxis are expensive.', [WD])
BASU_YASUI = S('バスはやすいです。', 'Busnya murah.', 'The bus is cheap.', [WD])
why(WHY_ARE, ARE_BASU_Q)
why(WHY_KONO, KONO_BASU_IKURA)
why(WHY_KOKO, TAKUSHII_ASOKO)

DENSHA_DOKO = S('でんしゃはどこですか。', 'Keretanya di mana?', 'Where is the train?', [DOKO])
DENSHA_ASOKO = S('でんしゃはあそこです。', 'Keretanya di sana.', 'The train is over there.', [KOKO])
BASU_DENSHA_Q = S('バスですか、でんしゃですか。', 'Bus atau kereta?', 'Bus or train?', [KAKA])
DENSHA_DESU = S('でんしゃです。', 'Kereta.', 'The train.',
                context=('Jawaban untuk "Bus atau kereta?"', 'Answer to "Bus or train?"'))
DENSHA_YASUI = S('でんしゃはやすいです。', 'Keretanya murah.', 'The train is cheap.', [WD])
DENSHA_HOOMU = S('でんしゃのホームはどこですか。', 'Peron keretanya di mana?', 'Where is the train platform?',
                 [NO, DOKO])
TAKAI_YASUI = S('タクシーはたかいです。でんしゃはやすいです。', 'Taksi mahal. Kereta murah.',
                'Taxis are expensive. Trains are cheap.', [WD])
ARE_DENSHA_Q = S('あれはでんしゃですか。', 'Apakah yang di sana itu kereta?', 'Is that over there a train?',
                 [KORE, WD, KA])
why(WHY_ARE, ARE_DENSHA_Q)
why(WHY_KOKO, DENSHA_ASOKO)

T_TAXI_WHERE = SC('Kamu baru keluar dari stasiun dengan koper besar. Kamu mencari taksi. Kamu bertanya ...',
                  'You just walked out of the station with a big suitcase. You look for a taxi. You ask ...',
                  SUMI_TAKUSHII, [TAKUSHII_ASOKO, BASU_DOKO])
T_NOT_BUS = R('Temanmu menunjuk mobil di ujung jalan dan bertanya. Itu taksi:',
              'Your friend points at a car down the street and asks. It is a taxi:',
              ARE_BASU_Q, IIE_TAKUSHII, [HAI_SOU, TAKUSHII_TAKAI])
T_BUS_FARE = SC('Kamu naik bus dan ingin tahu ongkosnya. Kamu bertanya ke sopir ...',
                'You get on a bus and want to know the fare. You ask the driver ...',
                KONO_BASU_IKURA, [BASU_NIHYAKU, BASU_DOKO])
T_TRAIN_PICK = R('Temanmu bertanya mau naik apa. Kamu mau naik kereta:', 'Your friend asks how you want to go. You want the train:',
                 BASU_DENSHA_Q, DENSHA_DESU, [HAI_SOU, DENSHA_YASUI])
T_CHEAPER = SC('Temanmu mau naik taksi, tapi kamu ingin hemat. Kamu bilang ...',
               'Your friend wants a taxi, but you want to save money. You say ...',
               TAKAI_YASUI, [TAKUSHII_TAKAI, DENSHA_DOKO])

lesson(
    lambda: sesi(new=[basu, takushii],
                 sents=[BASU_DOKO, TAKUSHII_ASOKO, ARE_BASU_Q, IIE_TAKUSHII, SUMI_TAKUSHII, KONO_BASU_IKURA, BASU_NIHYAKU,
                        TAKUSHII_TAKAI, BASU_YASUI]),
    lambda: sesi(new=[densha],
                 sents=[DENSHA_DOKO, DENSHA_ASOKO, BASU_DENSHA_Q, DENSHA_DESU, DENSHA_YASUI, DENSHA_HOOMU, TAKAI_YASUI,
                        ARE_DENSHA_Q],
                 tasks=[T_TAXI_WHERE, T_NOT_BUS, T_BUS_FARE, T_TRAIN_PICK, T_CHEAPER]),
)

# ---------- Paw 2: minta diantar ----------
ekimae = word('ekimae', 'えきまえ', meaning='depan stasiun', english='in front of the station', emoji=False)

EKI_MADE = S('えきまでおねがいします。', 'Tolong ke stasiun.', 'To the station, please.', [MADE])
HOTERU_MADE = S('ホテルまでおねがいします。', 'Tolong ke hotel.', 'To the hotel, please.', [MADE])
BYOUIN_MADE = S('びょういんまでおねがいします。', 'Tolong ke rumah sakit.', 'To the hospital, please.', [MADE])
SUMI_DEPAATO_MADE = S('すみません、デパートまでおねがいします。', 'Permisi, tolong ke toserba.',
                      'Excuse me, to the department store, please.', [MADE])
EKI_MADE_IKURA = S('えきまでいくらですか。', 'Sampai stasiun berapa?', 'How much is it to the station?', [MADE, IKURA])
HOTERU_MADE_Q = S('ホテルまでですか。', 'Sampai hotel?', 'To the hotel?', [MADE, KA])
HAI_HOTERU_MADE = S('はい、ホテルまでおねがいします。', 'Ya, tolong sampai hotel.', 'Yes, to the hotel, please.', [MADE],
                    context=('Jawaban untuk "Sampai hotel?"', 'Answer to "To the hotel?"'))
KONBINI_MADE = S('コンビニまでおねがいします。', 'Tolong ke minimarket.', 'To the konbini, please.', [MADE])
why(WHY_MADE, EKI_MADE, HOTERU_MADE, BYOUIN_MADE, SUMI_DEPAATO_MADE, EKI_MADE_IKURA, HOTERU_MADE_Q, HAI_HOTERU_MADE,
    KONBINI_MADE)

CARD_MADE = card('N まで おねがいします',
                 'Di taksi, sebut tujuan lalu までおねがいします: えきまでおねがいします (tolong ke stasiun).',
                 'In a taxi, say the place, then までおねがいします: えきまでおねがいします (to the station, please).',
                 [EKI_MADE, HOTERU_MADE])

EKIMAE_MADE = S('えきまえまでおねがいします。', 'Tolong ke depan stasiun.', 'To the front of the station, please.', [MADE])
EKIMAE_HOTERU = S('えきまえのホテルはいいです。', 'Hotel di depan stasiun bagus.', 'The hotel in front of the station is nice.',
                  [NO, WD])
EKIMAE_IKURA = S('えきまえまでいくらですか。', 'Sampai depan stasiun berapa?', 'How much is it to the front of the station?',
                 [MADE, IKURA])
EKIMAE_KONBINI = S('えきまえのコンビニはあそこです。', 'Minimarket di depan stasiun ada di sana.',
                   'The konbini in front of the station is over there.', [NO, KOKO])
KONO_BASU_EKIMAE_Q = S('このバスはえきまえまでですか。', 'Apakah bus ini sampai depan stasiun?',
                       'Does this bus go to the front of the station?', [KONO, WD, MADE, KA])
HAI_EKIMAE = S('はい、えきまえまでです。', 'Ya, sampai depan stasiun.', 'Yes, it goes to the front of the station.', [MADE],
               context=('Jawaban untuk "Apakah bus ini sampai depan stasiun?"',
                        'Answer to "Does this bus go to the front of the station?"'))
why(WHY_MADE, EKIMAE_MADE, EKIMAE_IKURA, HAI_EKIMAE)
why(WHY_KONO, KONO_BASU_EKIMAE_Q)

T_TO_STATION = SC('Kamu naik taksi dan mau ke stasiun. Kamu bilang ke sopir ...',
                  'You get in a taxi and want to go to the station. You tell the driver ...',
                  EKI_MADE, [EKI_MADE_IKURA, SUMI_EKI_DOKO])
T_DRIVER_ASKS = R('Kamu menyebut nama hotelmu. Sopir taksi memastikan:', 'You say the name of your hotel. The driver checks:',
                  HOTERU_MADE_Q, HAI_HOTERU_MADE, [HOTERU_DOKO, IIE_CHIGAU])
T_SICK_TAXI = SC('Temanmu tiba-tiba demam tinggi. Kalian naik taksi. Kamu bilang ke sopir ...',
                 'Your friend suddenly has a high fever. You take a taxi. You tell the driver ...',
                 BYOUIN_MADE, [HOTERU_MADE, SUMI_BYOUIN])
T_FARE_ASK = SC('Sebelum naik taksi, kamu ingin tahu ongkos ke depan stasiun. Kamu bertanya ...',
                'Before getting in the taxi, you want to know the fare to the front of the station. You ask ...',
                EKIMAE_IKURA, [EKIMAE_MADE, KONO_BASU_IKURA])
T_RIGHT_BUS = R('Kamu sopir bus. Penumpang bertanya. Bus kamu memang ke depan stasiun:',
                'You drive a bus. A passenger asks. Your bus does go to the front of the station:',
                KONO_BASU_EKIMAE_Q, HAI_EKIMAE, [IIE_CHIGAU, EKIMAE_HOTERU])

lesson(
    lambda: sesi(card=CARD_MADE,
                 sents=[EKI_MADE, HOTERU_MADE, BYOUIN_MADE, SUMI_DEPAATO_MADE, EKI_MADE_IKURA, HOTERU_MADE_Q,
                        HAI_HOTERU_MADE, KONBINI_MADE, TAKUSHII_ASOKO]),
    lambda: sesi(new=[ekimae],
                 sents=[EKIMAE_MADE, EKIMAE_HOTERU, EKIMAE_IKURA, EKIMAE_KONBINI, KONO_BASU_EKIMAE_Q, HAI_EKIMAE,
                        EKI_MADE],
                 tasks=[T_TO_STATION, T_DRIVER_ASKS, T_SICK_TAXI, T_FARE_ASK, T_RIGHT_BUS]),
)

# ---------- Paw 3: mobil dan sepeda ----------
kuruma = word('kuruma', 'くるま')
jitensha = word('jitensha', 'じてんしゃ', meaning='sepeda', english='bicycle', emoji='🚲')

KORE_W_KURUMA = S('これはわたしのくるまです。', 'Ini adalah mobil saya.', 'This is my car.', [KORE, WD, NO])
ARE_DARE_KURUMA = S('あれはだれのくるまですか。', 'Yang di sana itu mobil siapa?', 'Whose car is that over there?',
                    [KORE, WD, NO, KA])
T_NO_KURUMA = S('たなかさんのくるまです。', 'Mobil Pak Tanaka.', "It's Mr. Tanaka's car.", [SAN, NO],
                context=('Jawaban untuk "Yang di sana itu mobil siapa?"', 'Answer to "Whose car is that over there?"'))
KONO_KURUMA_TAKAI = S('このくるまはたかいです。', 'Mobil ini mahal.', 'This car is expensive.', [KONO, WD])
KURUMA_DOKO = S('くるまはどこですか。', 'Mobilnya di mana?', 'Where is the car?', [DOKO])
KURUMA_ASOKO = S('くるまはあそこです。', 'Mobilnya di sana.', 'The car is over there.', [KOKO])
ANO_KURUMA_TAKUSHII_Q = S('あのくるまはタクシーですか。', 'Apakah mobil yang di sana itu taksi?',
                          'Is that car over there a taxi?', [KONO, WD, KA])
IIE_CHICHI_KURUMA = S('いいえ、ちちのくるまです。', 'Bukan, mobil ayah saya.', "No, it's my father's car.", [NO],
                      context=('Jawaban untuk "Apakah mobil yang di sana itu taksi?"', 'Answer to "Is that car over there a taxi?"'))
why(WHY_ARE, KORE_W_KURUMA, ARE_DARE_KURUMA)
why(WHY_KONO, KONO_KURUMA_TAKAI, ANO_KURUMA_TAKUSHII_Q)
why(WHY_KOKO, KURUMA_ASOKO)

JITENSHA_DOKO = S('じてんしゃはどこですか。', 'Sepedanya di mana?', 'Where is the bike?', [DOKO])
KONO_JITENSHA_W = S('このじてんしゃはわたしのです。', 'Sepeda ini punya saya.', 'This bike is mine.', [KONO, WD, NOMONO])
SONO_JITENSHA_DARE = S('そのじてんしゃはだれのですか。', 'Sepeda itu punya siapa?', 'Whose bike is that?',
                       [KONO, WD, NOMONO, KA])
JITENSHA_KOKO = S('じてんしゃはここです。', 'Sepedanya di sini.', 'The bike is here.', [KOKO])
ANO_JITENSHA_II = S('あのじてんしゃはいいです。', 'Sepeda yang di sana itu bagus.', 'That bike over there is nice.',
                    [KONO, WD])
KURUMA_JITENSHA_Q = S('くるまですか、じてんしゃですか。', 'Mobil atau sepeda?', 'Car or bike?', [KAKA])
JITENSHA_DESU = S('じてんしゃです。', 'Sepeda.', 'A bike.',
                  context=('Jawaban untuk "Mobil atau sepeda?"', 'Answer to "Car or bike?"'))
JITENSHA_YASUI = S('じてんしゃはやすいです。', 'Sepeda itu murah.', 'Bikes are cheap.', [WD], topic_itu=True)
why(WHY_KONO, KONO_JITENSHA_W, SONO_JITENSHA_DARE, ANO_JITENSHA_II)
why(WHY_KOKO, JITENSHA_KOKO)

T_WHOSE_CAR = R('Temanmu menunjuk mobil merah di parkiran dan bertanya. Itu mobil Pak Tanaka:',
                "Your friend points at a red car in the parking lot and asks. It's Mr. Tanaka's:",
                ARE_DARE_KURUMA, T_NO_KURUMA, [KORE_W_KURUMA, HAI_SOU])
T_NOT_TAXI = R('Temanmu mengira mobil di depan rumahmu taksi. Itu mobil ayahmu:',
               "Your friend thinks the car in front of your house is a taxi. It's your father's:",
               ANO_KURUMA_TAKUSHII_Q, IIE_CHICHI_KURUMA, [HAI_SOU, IIE_TAKUSHII])
T_MY_BIKE = SC('Seseorang hendak memindahkan sepedamu dari parkiran. Kamu bilang ...',
               'Someone is about to move your bike from the bike rack. You say ...',
               KONO_JITENSHA_W, [SONO_JITENSHA_DARE, ANO_JITENSHA_II])
T_CAR_OR_BIKE = R('Temanmu bertanya kamu ke kampus naik apa. Kamu naik sepeda:',
                  'Your friend asks how you get to campus. You ride a bike:',
                  KURUMA_JITENSHA_Q, JITENSHA_DESU, [HAI_SOU, DENSHA_DESU])
T_BIKE_HERE = SC('Temanmu mencari sepeda kalian. Sepedanya tepat di sebelahmu. Kamu bilang ...',
                 'Your friend is looking for your bikes. They are right next to you. You say ...',
                 JITENSHA_KOKO, [JITENSHA_DOKO, KURUMA_ASOKO])

lesson(
    lambda: sesi(new=[kuruma],
                 sents=[KORE_W_KURUMA, ARE_DARE_KURUMA, T_NO_KURUMA, KONO_KURUMA_TAKAI, KURUMA_DOKO, KURUMA_ASOKO,
                        ANO_KURUMA_TAKUSHII_Q, IIE_CHICHI_KURUMA]),
    lambda: sesi(new=[jitensha],
                 sents=[JITENSHA_DOKO, KONO_JITENSHA_W, SONO_JITENSHA_DARE, JITENSHA_KOKO, ANO_JITENSHA_II,
                        KURUMA_JITENSHA_Q, JITENSHA_DESU, JITENSHA_YASUI],
                 tasks=[T_WHOSE_CAR, T_NOT_TAXI, T_MY_BIKE, T_CAR_OR_BIKE, T_BIKE_HERE]),
)

# ---------- Paw 4: praktik, naik taksi ke hotel ----------
otsuri = word('otsuri', 'おつり', meaning='uang kembalian', english='change (money)', emoji='🪙')
kokode = word('kokodeiidesu', 'ここでいいです', meaning='di sini saja', english='here is fine', pos='exp', emoji=False)

OTSURI_DOUZO = S('おつり、どうぞ。', 'Silakan, kembaliannya.', "Here's your change.")
OTSURI_ARIGATOU = S('おつり、ありがとうございます。', 'Terima kasih untuk kembaliannya.', 'Thank you for the change.')
OTSURI_HYAKU = S('おつりはひゃくえんです。', 'Kembaliannya seratus yen.', 'Your change is 100 yen.', [WD, YEN])
HOTERU_MADE_IKURA = S('ホテルまでいくらですか。', 'Sampai hotel berapa?', 'How much is it to the hotel?', [MADE, IKURA])
KOKODE = S('ここでいいです。', 'Di sini saja.', 'Here is fine.')
SUMI_KOKODE = S('すみません、ここでいいです。', 'Permisi, di sini saja.', 'Excuse me, here is fine.')
HOTERU_KOKODE = S('ホテルはあそこです。ここでいいです。', 'Hotelnya di sana. Di sini saja.',
                  "The hotel's over there. Here is fine.", [KOKO])
why(WHY_KOKO, KOKODE, SUMI_KOKODE, HOTERU_KOKODE)

P_GET_IN = SC('Kamu naik taksi di depan stasiun. Kamu bilang ke sopir ...', 'You get in a taxi in front of the station. You tell the driver ...',
              HOTERU_MADE, [HOTERU_MADE_IKURA, HOTERU_DOKO])
P_HOW_MUCH = SC('Sebelum taksi berangkat, kamu ingin tahu ongkos ke hotel. Kamu bertanya ...',
                'Before the taxi leaves, you want to know the fare to the hotel. You ask ...',
                HOTERU_MADE_IKURA, [HOTERU_MADE, ZENBU_IKURA])
P_STOP = SC('Hotelnya sudah kelihatan di ujung jalan dan kamu mau turun sekarang. Kamu bilang ...',
            'You can see the hotel down the street and want to get out now. You say ...',
            SUMI_KOKODE, [HOTERU_ASOKO, EKI_MADE])
P_FARE = R('Sopir bilang:', 'The driver says:', ZENBU_SEN, SEN_DOUZO, [HYAKU_DOUZO, OTSURI_ARIGATOU])
P_CHANGE = R('Kamu memberi dua ribu yen. Sopir menyerahkan kembalian dan bilang:',
             'You hand over 2,000 yen. The driver gives you change and says:',
             OTSURI_DOUZO, OTSURI_ARIGATOU, [DOUITASHI, OTSURI_HYAKU])
P_DRIVER = R('Kamu sopir taksi. Penumpang bilang:', 'You drive a taxi. The passenger says:', EKI_MADE,
             WAKARIMASHITA, [IIE_CHIGAU, OTSURI_DOUZO])

lesson(
    lambda: sesi(new=[otsuri],
                 sents=[OTSURI_DOUZO, OTSURI_ARIGATOU, OTSURI_HYAKU, HOTERU_MADE_IKURA, EKIMAE_MADE, DENSHA_HOOMU],
                 tasks=[P_GET_IN, P_HOW_MUCH, P_FARE, P_CHANGE, T_TAXI_WHERE, T_TO_STATION]),
    lambda: sesi(new=[kokode],
                 sents=[KOKODE, SUMI_KOKODE, HOTERU_KOKODE, HOTERU_MADE, OTSURI_DOUZO, KONO_JITENSHA_W],
                 tasks=[P_STOP, P_DRIVER, T_DRIVER_ASKS, T_FARE_ASK, T_TRAIN_PICK, T_CHEAPER]),
)
end_unit()

# =====================================================================================================
unit('f-u16', 33, 'Sehari di Fukuoka', 'A Day in Fukuoka',
     'Menjalani sehari penuh di kota: bertemu orang, makan, belanja, dan mencari jalan',
     'Get through a whole day in town: meet people, eat, shop, and find your way', [
         ('Menyapa dan kenalan lagi', 'Greet people and make new friends', 'pola'),
         ('Memesan dan membayar', 'Order and pay', 'pola'),
         ('Bertanya jalan', 'Ask for directions', 'pola'),
         ('Praktik: hari terakhir di Fukuoka', 'Practice: your last day in Fukuoka', 'cerita'),
     ])

# ---------- Paw 1: menyapa dan kenalan lagi ----------
ohisashiburi = word('ohisashiburidesu', 'おひさしぶりです', meaning='lama tidak bertemu', english='long time no see',
                    pos='exp', emoji=False)
matakondo = word('matakondo', 'またこんど', meaning='lain kali', english='next time', pos='exp', emoji=False)

OHISASHI = S('おひさしぶりです。', 'Lama tidak bertemu.', 'Long time no see.')
T_OHISASHI = S('たなかさん、おひさしぶりです。', 'Pak Tanaka, lama tidak bertemu.', 'Mr. Tanaka, long time no see.', [SAN])
Y_OHISASHI_GENKI = S('やまださん、おひさしぶりです。げんきですか。', 'Bu Yamada, lama tidak bertemu. Apa kabar?',
                     'Ms. Yamada, long time no see. How are you?', [SAN, KA])
GENKI_KIM_WA = S('はい、げんきです。キムさんは？', 'Ya, saya baik. Kalau Mas Kim?', "Yes, I'm fine. How about you, Kim?",
                 [SAN])
OHISASHI_TOMO = S('おひさしぶりです。こちらはともだちのリナさんです。', 'Lama tidak bertemu. Ini teman saya, Mbak Rina.',
                  'Long time no see. This is my friend Rina.', [WD, NO, SAN])
R_HAJIME_INDO = S('はじめまして。リナです。インドネシアじんです。', 'Salam kenal. Saya Rina. Saya orang Indonesia.',
                  "Nice to meet you. I'm Rina. I'm Indonesian.", [JIN])
W_DAIGAKU_NIHONGO = S('わたしはだいがくせいです。にほんごはすこしわかります。',
                      'Saya adalah mahasiswa. Saya sedikit mengerti bahasa Jepang.',
                      "I'm a university student. I understand a little Japanese.", [WD])
OHISASHI_GENKI_Q = S('おひさしぶりです。げんきですか。', 'Lama tidak bertemu. Apa kabar?', 'Long time no see. How are you?',
                     [KA])

JA_MATAKONDO = S('じゃ、またこんど。', 'Kalau begitu, sampai lain kali.', 'Well then, see you next time.')
MATAKONDO_ONEGAI = S('またこんど、おねがいします。', 'Lain kali saja.', 'Maybe next time.')
T_MATAKONDO = S('たなかさん、またこんど。', 'Pak Tanaka, sampai lain kali.', 'Mr. Tanaka, see you next time.', [SAN])
SAYOUNARA_MATAKONDO = S('さようなら。またこんど。', 'Selamat tinggal. Sampai lain kali.', 'Goodbye. See you next time.')
SUMI_MATAKONDO = S('すみません、またこんど、おねがいします。', 'Maaf, lain kali saja.', "Sorry, maybe next time.")

T_OLD_FRIEND = R('Kamu bertemu teman lama yang sudah berbulan-bulan tidak kamu lihat. Dia bilang:',
                 "You run into a friend you haven't seen for months. They say:",
                 OHISASHI, OHISASHI_GENKI_Q, [HAJIME, DOUITASHI])
T_MEET_TANAKA = SC('Kamu bertemu lagi dengan Pak Tanaka setelah lama tidak bertemu. Kamu bilang ...',
                   'You see Mr. Tanaka again after a long time. You say ...',
                   T_OHISASHI, [T_KONNICHIWA, KOCHIRA_T])
T_BRING_RINA = SC('Kamu bertemu teman lama dan ingin mengenalkan Mbak Rina yang datang bersamamu. Kamu bilang ...',
                  'You meet an old friend and want to introduce Rina, who came with you. You say ...',
                  OHISASHI_TOMO, [R_TOMO, R_HAJIME_INDO])
T_HOW_ABOUT = R('Mas Kim bertanya kabarmu. Kamu baik-baik saja:', "Kim asks how you are. You're doing fine:",
                S('キムです。おひさしぶりです。げんきですか。', 'Saya Kim. Lama tidak bertemu. Apa kabar?',
                  "It's Kim. Long time no see. How are you?", [KA]),
                GENKI_KIM_WA, [OHISASHI, SOU_KA])
T_DECLINE = SC('Temanmu mengajak makan, tapi kamu sudah kenyang. Kamu menolak dengan sopan ...',
               "Your friend invites you to eat, but you're already full. You turn it down politely ...",
               SUMI_MATAKONDO, [JA_MATAKONDO, ONAKA])
T_PART = SC('Obrolan dengan Pak Tanaka selesai. Kalian pasti bertemu lagi. Kamu bilang ...',
            "Your chat with Mr. Tanaka is over. You'll surely meet again. You say ...",
            T_MATAKONDO, [T_OHISASHI, SAYOUNARA])

lesson(
    lambda: sesi(new=[ohisashiburi],
                 sents=[OHISASHI, T_OHISASHI, Y_OHISASHI_GENKI, GENKI_KIM_WA, OHISASHI_TOMO, R_HAJIME_INDO,
                        W_DAIGAKU_NIHONGO, OHISASHI_GENKI_Q]),
    lambda: sesi(new=[matakondo],
                 sents=[JA_MATAKONDO, MATAKONDO_ONEGAI, T_MATAKONDO, SAYOUNARA_MATAKONDO, SUMI_MATAKONDO, OHISASHI,
                        GENKI_KIM_WA],
                 tasks=[T_OLD_FRIEND, T_MEET_TANAKA, T_BRING_RINA, T_HOW_ABOUT, T_DECLINE, T_PART]),
)

# ---------- Paw 2: memesan dan membayar ----------
osusume = word('osusume', 'おすすめ', meaning='rekomendasi', english='recommendation', emoji=False)
okaikei = word('okaikei', 'おかいけい', meaning='bon, tagihan', english='the bill, the check', emoji='🧾')

OSUSUME_Q = S('おすすめはなんですか。', 'Apa rekomendasinya?', 'What do you recommend?', [WD, KA])
SUMI_OSUSUME = S('すみません、おすすめはなんですか。', 'Permisi, apa rekomendasinya?', 'Excuse me, what do you recommend?',
                 [WD, KA])
OSUSUME_RAAMEN = S('おすすめはラーメンです。', 'Rekomendasinya ramen.', 'We recommend the ramen.', [WD])
JA_OSUSUME_KU = S('じゃ、おすすめをください。', 'Kalau begitu, saya minta yang direkomendasikan.',
                  "Then I'll have what you recommend.", [KU])
MISE_OSUSUME_Q = S('このみせのおすすめはなんですか。', 'Apa rekomendasi toko ini?', "What's this shop's recommendation?",
                   [KONO, NO, WD, KA])
OSUSUME_KORE = S('おすすめはこれです。', 'Rekomendasinya yang ini.', 'I recommend this one.', [WD, KORE])
OSUSUME_OMIYAGE_Q = S('おすすめのおみやげはなんですか。', 'Oleh-oleh yang direkomendasikan apa?',
                      'Which souvenir do you recommend?', [NO, WD, KA])
why(WHY_KONO, MISE_OSUSUME_Q)
why(WHY_KORE, OSUSUME_KORE)

OKAIKEI_ONEGAI = S('おかいけい、おねがいします。', 'Tolong bonnya.', 'The check, please.')
SUMI_OKAIKEI = S('すみません、おかいけい、おねがいします。', 'Permisi, tolong bonnya.', 'Excuse me, the check, please.')
OKAIKEI_NISEN = S('おかいけいはにせんえんです。', 'Tagihannya dua ribu yen.', 'Your bill is 2,000 yen.', [WD, YEN])
OKAIKEI_IKURA = S('おかいけいはいくらですか。', 'Tagihannya berapa?', 'How much is the bill?', [WD, IKURA])
GOCHI_OKAIKEI = S('ごちそうさまでした。おかいけい、おねがいします。', 'Terima kasih atas makanannya. Tolong bonnya.',
                  'Thank you for the meal. The check, please.')

T_WHAT_GOOD = SC('Kamu masuk ke kedai yang menunya tidak kamu kenal. Kamu bertanya ke pelayan ...',
                 "You walk into a stall with a menu you don't know. You ask the server ...",
                 SUMI_OSUSUME, [OSUSUME_RAAMEN, MENYUU_KU])
T_TAKE_IT = R('Kamu bertanya rekomendasinya. Pelayan menjawab:', 'You ask what they recommend. The server answers:',
              OSUSUME_RAAMEN, JA_OSUSUME_KU, [OSUSUME_Q, OISHII])
T_GIFT = SC('Di toko oleh-oleh, kamu bingung memilih. Kamu bertanya ke penjual ...',
            "At a souvenir shop, you can't decide. You ask the clerk ...",
            OSUSUME_OMIYAGE_Q, [OMIYAGE_DOKO, KONO_OMIYAGE_IKURA])
T_PAY_NOW = SC('Kamu selesai makan dan mau membayar. Kamu memanggil pelayan dan bilang ...',
               "You're done eating and want to pay. You call the server over and say ...",
               SUMI_OKAIKEI, [OKAWARI, OKAIKEI_IKURA])
T_BILL = R('Pelayan membawa bon dan bilang:', 'The server brings the bill and says:', OKAIKEI_NISEN, KAADO_II,
           [OKAIKEI_IKURA, FUKURO_DAIJOUBU])

lesson(
    lambda: sesi(new=[osusume],
                 sents=[OSUSUME_Q, SUMI_OSUSUME, OSUSUME_RAAMEN, JA_OSUSUME_KU, MISE_OSUSUME_Q, OSUSUME_KORE,
                        OSUSUME_OMIYAGE_Q, RAAMEN_KU]),
    lambda: sesi(new=[okaikei],
                 sents=[OKAIKEI_ONEGAI, SUMI_OKAIKEI, OKAIKEI_NISEN, OKAIKEI_IKURA, GOCHI_OKAIKEI, OSUSUME_Q, KAADO_II],
                 tasks=[T_WHAT_GOOD, T_TAKE_IT, T_GIFT, T_PAY_NOW, T_BILL]),
)

# ---------- Paw 3: bertanya jalan ----------
kado = word('kado', 'かど', meaning='sudut jalan, pojok', english='street corner', emoji=False)
mukou = word('mukou', 'むこう', meaning='seberang', english='across, the other side', pos='place', emoji=False)

KONBINI_KADO = S('コンビニはあのかどです。', 'Minimarketnya di pojok itu.', 'The konbini is on that corner.', [KONO, WD])
KADO_RAAMEN = S('かどのみせはラーメンのみせです。', 'Toko di pojok adalah kedai ramen.', 'The shop on the corner is a ramen shop.',
                [NO, WD])
EKI_MASSUGU_KADO = S('えきはまっすぐ、あのかどです。', 'Stasiunnya lurus, di pojok itu.',
                     'The station is straight ahead, on that corner.', [KONO, WD])
ANO_KADO_BYOUIN_Q = S('あのかどはびょういんですか。', 'Apakah di pojok itu rumah sakit?', 'Is that a hospital on the corner?',
                      [KONO, WD, KA])
IIE_HOTERU = S('いいえ、ホテルです。', 'Bukan, hotel.', "No, it's a hotel.",
               context=('Jawaban untuk "Apakah di pojok itu rumah sakit?"', 'Answer to "Is that a hospital on the corner?"'))
SONO_KADO_KONBINI = S('そのかどのコンビニはやすいです。', 'Minimarket di pojok itu murah.',
                      'The konbini on that corner is cheap.', [KONO, NO, WD])
KADO_HOTERU_Q = S('かどのホテルはたかいですか。', 'Apakah hotel di pojok mahal?', 'Is the hotel on the corner expensive?',
                  [NO, WD, KA])
why(WHY_KONO, KONBINI_KADO, EKI_MASSUGU_KADO, ANO_KADO_BYOUIN_Q, SONO_KADO_KONBINI)

EKI_MUKOU = S('えきはむこうです。', 'Stasiunnya di seberang.', 'The station is across the street.', [WD])
BASU_MUKOU_Q = S('バスはむこうですか。', 'Apakah busnya di seberang?', 'Is the bus on the other side?', [WD, KA])
HAI_MUKOU = S('はい、むこうです。', 'Ya, di seberang.', 'Yes, on the other side.',
              context=('Jawaban untuk "Apakah busnya di seberang?"', 'Answer to "Is the bus on the other side?"'))
MUKOU_MISE_YASUI = S('むこうのみせはやすいです。', 'Toko di seberang murah.', 'The shop across the street is cheap.',
                     [NO, WD])
TOIRE_MUKOU_KADO = S('トイレはむこうのかどです。', 'Toiletnya di pojok seberang.', 'The restroom is on the far corner.',
                     [NO, WD])
SUMI_EKI_MUKOU_Q = S('すみません、えきはむこうですか。', 'Permisi, apakah stasiunnya di seberang?',
                     'Excuse me, is the station across the street?', [WD, KA])
IIE_EKI_KADO = S('いいえ、えきはあのかどです。', 'Bukan, stasiunnya di pojok itu.', "No, the station is on that corner.",
                 [KONO, WD], context=('Jawaban untuk "Apakah stasiunnya di seberang?"',
                                      'Answer to "Is the station across the street?"'))
why(WHY_KONO, IIE_EKI_KADO)

T_KONBINI_CORNER = R('Seorang turis bertanya. Minimarketnya di pojok yang kalian lihat:',
                     'A tourist asks. The konbini is on the corner you can both see:',
                     S('すみません、コンビニはどこですか。', 'Permisi, minimarketnya di mana?', 'Excuse me, where is the konbini?',
                       [DOKO]), KONBINI_KADO, [KONBINI_ASOKO, HAI_SOU])
T_GIVE_WAY = SC('Turis bertanya arah ke stasiun. Stasiunnya lurus lalu di pojok yang terlihat. Kamu bilang ...',
                'A tourist asks the way to the station. It is straight ahead, on the corner you can see. You say ...',
                EKI_MASSUGU_KADO, [EKI_MUKOU, EKI_MASSUGU])
T_BUS_ACROSS = R('Temanmu bertanya. Halte busnya ada di seberang jalan:', 'Your friend asks. The bus stop is across the street:',
                 BASU_MUKOU_Q, HAI_MUKOU, [IIE_CHIGAU, BASU_DOKO])
T_ASK_ACROSS = SC('Kamu melihat gedung di seberang jalan dan menduga itu stasiun. Kamu bertanya ke orang di sebelahmu ...',
                  'You see a building across the street and think it is the station. You ask the person next to you ...',
                  SUMI_EKI_MUKOU_Q, [EKI_MUKOU, ARE_EKI_Q])
T_CORNER_NOT = R('Turis bertanya ke kamu. Stasiunnya di pojok, bukan di seberang:',
                 "A tourist asks you. The station is on the corner, not across the street:",
                 SUMI_EKI_MUKOU_Q, IIE_EKI_KADO, [HAI_MUKOU, HAI_SOU])

lesson(
    lambda: sesi(new=[kado],
                 sents=[KONBINI_KADO, KADO_RAAMEN, EKI_MASSUGU_KADO, ANO_KADO_BYOUIN_Q, IIE_HOTERU, SONO_KADO_KONBINI,
                        KADO_HOTERU_Q, SUMI_EKI_DOKO]),
    lambda: sesi(new=[mukou],
                 sents=[EKI_MUKOU, BASU_MUKOU_Q, HAI_MUKOU, MUKOU_MISE_YASUI, TOIRE_MUKOU_KADO, SUMI_EKI_MUKOU_Q,
                        IIE_EKI_KADO, KONBINI_KADO],
                 tasks=[T_KONBINI_CORNER, T_GIVE_WAY, T_BUS_ACROSS, T_ASK_ACROSS, T_CORNER_NOT]),
)

# ---------- Paw 4: praktik, hari terakhir di Fukuoka ----------
P_CHECKOUT = SC('Pagi terakhir di Fukuoka. Kamu mengembalikan kunci kamar di meja depan hotel dan bilang ...',
                'Your last morning in Fukuoka. You return the room key at the hotel front desk and say ...',
                KAGI_DOUZO, [KAGI_ONEGAI, KAGI_ARIGATOU])
P_BREAKFAST = SC('Kamu mampir ke konbini untuk sarapan. Di kasir kamu bilang ...',
                 'You stop by a konbini for breakfast. At the register you say ...',
                 ONIGIRI_TO_OCHA, [ONIGIRI_ATATAME, FUKURO_Q])
P_GIFT_MOM = R('Di toko oleh-oleh, penjual bertanya. Oleh-oleh itu untuk ibumu:',
               'At the souvenir shop, the clerk asks. The souvenir is for your mother:',
               OMIYAGE_DARE_Q, HAHA_OMIYAGE, [KORE_OMIYAGE, OSUSUME_KORE])
P_TAXI_EKI = SC('Kopermu berat dan kamu harus mengejar kereta. Di taksi kamu bilang ...',
                'Your suitcase is heavy and you have a train to catch. In the taxi you say ...',
                EKI_MADE, [EKIMAE_IKURA, SUMI_EKI_DOKO])
P_PLATFORM = SC('Di stasiun, kamu belum tahu peron kereta ke Hiroshima. Kamu bertanya ke petugas ...',
                "At the station, you don't know the platform for the train to Hiroshima yet. You ask the staff ...",
                SUMI_HOOMU, [HOOMU_KOKO_Q, KAISATSU_DOKO])
P_FAST_TALK = SC('Petugas menjawab terlalu cepat. Kamu bilang ...', 'The staff member answers too fast. You say ...',
                 SUMI_YUKKURI, [WAKARI_ARIGATOU, SUMI_OKAIKEI])
P_BYE_TANAKA = R('Pak Tanaka datang ke stasiun untuk mengantarmu. Dia bilang:',
                 'Mr. Tanaka comes to the station to see you off. He says:',
                 T_MATAKONDO, S('たなかさん、ありがとうございます。またこんど。', 'Pak Tanaka, terima kasih. Sampai lain kali.',
                                'Thank you, Mr. Tanaka. See you next time.', [SAN]),
                 [OHISASHI, HAJIME])
P_WHOSE_BAG = R('Di peron, petugas menunjuk tas yang tertinggal di bangku dan bertanya. Itu tasmu:',
                'On the platform, a staff member points at a bag left on a bench and asks. It is yours:',
                SORE_DARE, W_NO_DESU, [W_NO_JA, OSUSUME_KORE])

lesson(
    lambda: sesi(sents=[SUMI_KOKO_DOKO, OHISASHI_TOMO, KORE_TO_SORE, HAHA_OMIYAGE, EKI_MUKOU, TAKAI_YASUI],
                 tasks=[P_CHECKOUT, P_BREAKFAST, P_GIFT_MOM, P_TAXI_EKI, T_WHAT_GOOD, T_DECLINE]),
    lambda: sesi(sents=[SUMI_HOOMU, DENSHA_HOOMU, SAYOUNARA_MATAKONDO, OKAIKEI_ONEGAI, KONBINI_KADO, KOKODE],
                 tasks=[P_PLATFORM, P_FAST_TALK, P_BYE_TANAKA, P_WHOSE_BAG, T_PAY_NOW, T_GIVE_WAY]),
)
end_unit()

stage_exam(33)
checkpoint(33)
