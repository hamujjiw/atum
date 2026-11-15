# Kota 1 (Fukuoka) baru, Tahap 6 "Tempat dan Arah": Unit 11 (tempat di kota) dan Unit 12 (di mana?).
# Unit 11 belum memakai ここ dan どこ: tempat ditunjuk dengan これ dan あれ, dan ditanyakan dengan "N は？".
from core import *
from g1 import (KA, HAI_SOU, SOU_KA, IIE_CHIGAU, SUMIMASEN, ARIGATOU_S, DOUMO_ARIGATOU, MOUICHIDO, SUMI_MOUICHIDO,
                WAKARIMASHITA, WAKARIMASEN, SUMI_YUKKURI, DAIJOUBU)
from g2 import WD, JA
from g3 import KORE, WHY_KORE, DOUZO, KORE_NAN
from g4 import KONO, WHY_KONO, KORE_TAKAI
from g5 import NO, WHY_ARE, WHY_NO, ARE_NAN, SUMI_ARE_NAN

stage(19, 'Tempat dan Arah', 'Places and Directions',
      'Mengenali tempat penting di kota, menanyakan letaknya, dan memahami arah.',
      'Recognize key places in town, ask where they are, and follow directions.', 'penunjuk-jalan')

KOKO = pattern('koko', 'Nはここです', 'N ada di sini', 'N is here', 'トイレはここです')
DOKO = pattern('doko', 'Nはどこですか', 'N di mana?', 'Where is N?', 'トイレはどこですか')


def why(w, *sents):
    for x in sents:
        x.why = w


# =====================================================================================================
unit('f-u11', 19, 'Tempat di Kota', 'Places in Town',
     'Mengenali dan menyebut tempat penting di kota',
     'Recognize and name key places in town', [
         ('Mencari toilet dan hotel', 'Look for the restroom and the hotel', 'pola'),
         ('Menyebut stasiun, rumah sakit, dan toko', 'Name the station, the hospital, and shops', 'pola'),
         ('Mencari pintu masuk dan keluar', 'Find the way in and the way out', 'pola'),
         ('Praktik: membaca papan di stasiun', 'Practice: reading signs at the station', 'cerita'),
     ])

# ---------- Paw 1: toilet dan hotel ----------
toire = word('toire', 'トイレ')
hoteru = word('hoteru', 'ホテル')

SUMI_TOIRE = S('すみません、トイレは？', 'Permisi, toiletnya?', 'Excuse me, the restroom?')
TOIRE_II = S('すみません、トイレ、いいですか。', 'Permisi, boleh pakai toilet?', 'Excuse me, may I use the restroom?', [KA])
ARE_TOIRE_Q = S('あれはトイレですか。', 'Apakah yang di sana itu toilet?', 'Is that over there the restroom?', [KORE, WD, KA])
HAI_TOIRE = S('はい、トイレです。', 'Ya, toilet.', "Yes, it's the restroom.",
              context=('Jawaban untuk "Apakah yang di sana itu toilet?"', 'Answer to "Is that over there the restroom?"'))
KORE_NOT_TOIRE = S('これはトイレじゃないです。', 'Ini bukan toilet.', "This isn't the restroom.", [KORE, WD, JA])
TOIRE_ARE = S('トイレはあれです。', 'Toiletnya yang di sana itu.', "The restroom is that one over there.", [WD, KORE])
TOIRE_KORE_Q = S('トイレはこれですか。', 'Apakah toiletnya yang ini?', 'Is this one the restroom?', [WD, KORE, KA])
HAI_DOUZO_T = S('はい、どうぞ。トイレはあれです。', 'Ya, silakan. Toiletnya yang di sana itu.',
                "Sure, go ahead. The restroom is that one over there.", [WD, KORE])
why(WHY_ARE, ARE_TOIRE_Q, KORE_NOT_TOIRE, TOIRE_ARE, TOIRE_KORE_Q, HAI_DOUZO_T)

ARE_HOTERU = S('あれはホテルです。', 'Yang di sana itu adalah hotel.', 'That over there is a hotel.', [KORE, WD])
KORE_HOTERU_Q = S('これはホテルですか。', 'Apakah ini hotel?', 'Is this a hotel?', [KORE, WD, KA])
HOTERU_ARE_Q = S('ホテルはあれですか。', 'Apakah hotelnya yang di sana itu?', 'Is the hotel that one over there?',
                 [WD, KORE, KA])
KONO_HOTERU_TAKAI = S('このホテルはたかいです。', 'Hotel ini mahal.', 'This hotel is expensive.', [KONO, WD])
SONO_HOTERU_YASUI_Q = S('そのホテルはやすいですか。', 'Apakah hotel itu murah?', 'Is that hotel cheap?', [KONO, WD, KA])
ANO_HOTERU_II = S('あのホテルはいいです。', 'Hotel yang di sana itu bagus.', 'That hotel over there is nice.', [KONO, WD])
SUMI_HOTERU = S('すみません、ホテルは？', 'Permisi, hotelnya?', 'Excuse me, the hotel?')
HAI_ARE_DESU = S('はい、あれです。', 'Ya, yang di sana itu.', "Yes, that one over there.", [KORE],
                 context=('Jawaban untuk "Apakah hotelnya yang di sana itu?"', 'Answer to "Is the hotel that one over there?"'))
why(WHY_ARE, ARE_HOTERU, KORE_HOTERU_Q, HOTERU_ARE_Q, HAI_ARE_DESU)
why(WHY_KONO, KONO_HOTERU_TAKAI, SONO_HOTERU_YASUI_Q, ANO_HOTERU_II)

CARD_NWA = card('N は？',
                'Untuk bertanya singkat, cukup sebut tempatnya lalu は dengan nada naik: トイレは？ (toiletnya?).',
                'For a quick question, say the place, then は with a rising tone: トイレは？ (the restroom?).',
                [SUMI_TOIRE, TOIRE_ARE], english_title='N は？')

T_CAFE_TOILET = SC('Kamu di kafe dan perlu ke toilet. Kamu bilang ke pelayan ...',
                   'You are in a café and need the restroom. You say to the server ...',
                   TOIRE_II, [SUMI_HOTERU, KORE_NOT_TOIRE])
T_STAFF_TOILET = R('Kamu bekerja di kafe. Seorang tamu bilang:', 'You work at a café. A customer says:',
                   TOIRE_II, HAI_DOUZO_T, [KORE_NOT_TOIRE, SOU_KA])
T_HOTEL_FAR = R('Temanmu menunjuk gedung tinggi di kejauhan. Itu hotel kalian:',
                'Your friend points at a tall building in the distance. It is your hotel:',
                HOTERU_ARE_Q, HAI_ARE_DESU, [IIE_CHIGAU, ANO_HOTERU_II])
T_LOST_HOTEL = SC('Kamu bingung mencari hotelmu. Kamu bertanya singkat ke orang yang lewat ...',
                  "You can't find your hotel. You ask a passer-by quickly ...",
                  SUMI_HOTERU, [SUMI_TOIRE, ARE_HOTERU])

lesson(
    lambda: sesi(new=[toire], card=CARD_NWA,
                 sents=[SUMI_TOIRE, TOIRE_II, ARE_TOIRE_Q, HAI_TOIRE, KORE_NOT_TOIRE, TOIRE_ARE, TOIRE_KORE_Q,
                        HAI_DOUZO_T, ARE_NAN]),
    lambda: sesi(new=[hoteru],
                 sents=[ARE_HOTERU, KORE_HOTERU_Q, HOTERU_ARE_Q, KONO_HOTERU_TAKAI, SONO_HOTERU_YASUI_Q, ANO_HOTERU_II,
                        SUMI_HOTERU, HAI_ARE_DESU, TOIRE_ARE],
                 tasks=[T_CAFE_TOILET, T_STAFF_TOILET, T_HOTEL_FAR, T_LOST_HOTEL]),
)

# ---------- Paw 2: stasiun, rumah sakit, dan toko ----------
eki = word('eki', 'えき')
byouin = word('byouin', 'びょういん')
mise = word('mise', 'みせ')

EKI_ARE = S('えきはあれです。', 'Stasiunnya yang di sana itu.', 'The station is that one over there.', [WD, KORE])
ARE_EKI_Q = S('あれはえきですか。', 'Apakah yang di sana itu stasiun?', 'Is that over there the station?', [KORE, WD, KA])
IIE_BYOUIN = S('いいえ、びょういんです。', 'Bukan, rumah sakit.', "No, it's a hospital.",
               context=('Jawaban untuk "Apakah yang di sana itu stasiun?"', 'Answer to "Is that over there the station?"'))
SUMI_EKI = S('すみません、えきは？', 'Permisi, stasiunnya?', 'Excuse me, the station?')
KORE_BYOUIN_Q = S('これはびょういんですか。', 'Apakah ini rumah sakit?', 'Is this a hospital?', [KORE, WD, KA])
HAI_BYOUIN = S('はい、びょういんです。', 'Ya, rumah sakit.', "Yes, it's a hospital.",
               context=('Jawaban untuk "Apakah ini rumah sakit?"', 'Answer to "Is this a hospital?"'))
ANO_BYOUIN_II = S('あのびょういんはいいです。', 'Rumah sakit yang di sana itu bagus.', 'That hospital over there is good.',
                  [KONO, WD])
SUMI_BYOUIN = S('すみません、びょういんは？', 'Permisi, rumah sakitnya?', 'Excuse me, the hospital?')
ARE_NOT_EKI = S('あれはえきじゃないです。', 'Yang di sana itu bukan stasiun.', "That over there isn't the station.",
                [KORE, WD, JA])
why(WHY_ARE, EKI_ARE, ARE_EKI_Q, KORE_BYOUIN_Q, ARE_NOT_EKI)
why(WHY_KONO, ANO_BYOUIN_II)

ARE_MISE_Q = S('あれはみせですか。', 'Apakah yang di sana itu toko?', 'Is that over there a shop?', [KORE, WD, KA])
KONO_MISE_YASUI = S('このみせはやすいです。', 'Toko ini murah.', 'This shop is cheap.', [KONO, WD])
SONO_MISE_TAKAI_Q = S('そのみせはたかいですか。', 'Apakah toko itu mahal?', 'Is that shop expensive?', [KONO, WD, KA])
ANO_RAAMEN_MISE = S('あのみせはラーメンのみせです。', 'Toko yang di sana itu adalah kedai ramen.',
                    'That shop over there is a ramen shop.', [KONO, WD, NO])
KORE_DARE_MISE = S('これはだれのみせですか。', 'Ini toko siapa?', 'Whose shop is this?', [KORE, WD, NO, KA])
T_NO_MISE = S('たなかさんのみせです。', 'Toko Pak Tanaka.', "It's Mr. Tanaka's shop.", [NO],
              context=('Jawaban untuk "Ini toko siapa?"', 'Answer to "Whose shop is this?"'))
MISE_KEEKI = S('このみせのケーキはおいしいです。', 'Kue di toko ini enak.', "This shop's cakes are tasty.",
               [KONO, NO, WD])
why(WHY_KONO, KONO_MISE_YASUI, SONO_MISE_TAKAI_Q, ANO_RAAMEN_MISE, MISE_KEEKI)
why(WHY_NO, KORE_DARE_MISE, T_NO_MISE)

T_FAR_EKI = SC('Kamu melihat gedung besar di ujung jalan dan menduga itu stasiun. Kamu bertanya ke temanmu ...',
               'You see a big building at the end of the street and think it is the station. You ask your friend ...',
               ARE_EKI_Q, [EKI_ARE, KORE_BYOUIN_Q])
T_NOT_EKI = R('Temanmu menunjuk gedung di kejauhan dan bertanya. Itu rumah sakit:',
              'Your friend points at a building in the distance and asks. It is a hospital:',
              ARE_EKI_Q, IIE_BYOUIN, [HAI_SOU, EKI_ARE])
T_SICK = SC('Kakimu sakit dan kamu perlu dokter. Kamu bertanya singkat ke orang di jalan ...',
            'Your leg hurts and you need a doctor. You ask someone on the street quickly ...',
            SUMI_BYOUIN, [SUMI_EKI, KORE_BYOUIN_Q])
T_GOOD_SHOP = SC('Kamu dan temanmu lewat di depan toko kue langgananmu. Kamu bilang ...',
                 'You and a friend walk past your favorite cake shop. You say ...',
                 MISE_KEEKI, [KONO_MISE_YASUI, ANO_RAAMEN_MISE])
T_WHOSE_SHOP = R('Temanmu bertanya tentang toko di depan kalian. Itu toko Pak Tanaka:',
                 "Your friend asks about the shop in front of you. It's Mr. Tanaka's:",
                 KORE_DARE_MISE, T_NO_MISE, [ARE_MISE_Q, SOU_KA])

lesson(
    lambda: sesi(new=[eki, byouin],
                 sents=[EKI_ARE, ARE_EKI_Q, IIE_BYOUIN, SUMI_EKI, KORE_BYOUIN_Q, HAI_BYOUIN, ANO_BYOUIN_II, SUMI_BYOUIN,
                        ARE_NOT_EKI]),
    lambda: sesi(new=[mise],
                 sents=[ARE_MISE_Q, KONO_MISE_YASUI, SONO_MISE_TAKAI_Q, ANO_RAAMEN_MISE, KORE_DARE_MISE, T_NO_MISE,
                        MISE_KEEKI, SUMI_EKI],
                 tasks=[T_FAR_EKI, T_NOT_EKI, T_SICK, T_GOOD_SHOP, T_WHOSE_SHOP]),
)

# ---------- Paw 3: pintu masuk dan keluar ----------
deguchi = word('deguchi', 'でぐち')
iriguchi = word('iriguchi', 'いりぐち')
erebeetaa = word('erebeetaa', 'エレベーター')

DEGUCHI_ARE = S('でぐちはあれです。', 'Pintu keluarnya yang di sana itu.', 'The exit is that one over there.', [WD, KORE])
IRIGUCHI_KORE_Q = S('いりぐちはこれですか。', 'Apakah pintu masuknya yang ini?', 'Is this one the entrance?',
                    [WD, KORE, KA])
IIE_DEGUCHI = S('いいえ、それはでぐちです。', 'Bukan, itu pintu keluar.', "No, that's the exit.", [KORE, WD],
                context=('Jawaban untuk "Apakah pintu masuknya yang ini?"', 'Answer to "Is this one the entrance?"'))
SUMI_DEGUCHI = S('すみません、でぐちは？', 'Permisi, pintu keluarnya?', 'Excuse me, the exit?')
KORE_NOT_IRIGUCHI = S('これはいりぐちじゃないです。', 'Ini bukan pintu masuk.', "This isn't the entrance.", [KORE, WD, JA])
ARE_IRIGUCHI_Q = S('あれはいりぐちですか。', 'Apakah yang di sana itu pintu masuk?', 'Is that over there the entrance?',
                   [KORE, WD, KA])
EKI_IRIGUCHI = S('えきのいりぐちはあれです。', 'Pintu masuk stasiunnya yang di sana itu.',
                 "The station entrance is that one over there.", [NO, WD, KORE])
SUMI_IRIGUCHI = S('すみません、いりぐちは？', 'Permisi, pintu masuknya?', 'Excuse me, the entrance?')
why(WHY_ARE, DEGUCHI_ARE, IRIGUCHI_KORE_Q, IIE_DEGUCHI, KORE_NOT_IRIGUCHI, ARE_IRIGUCHI_Q, EKI_IRIGUCHI)

EREBEETAA_ARE = S('エレベーターはあれです。', 'Lift-nya yang di sana itu.', 'The elevator is that one over there.',
                  [WD, KORE])
SUMI_EREBEETAA = S('すみません、エレベーターは？', 'Permisi, lift-nya?', 'Excuse me, the elevator?')
KORE_EREBEETAA_Q = S('これはエレベーターですか。', 'Apakah ini lift?', 'Is this the elevator?', [KORE, WD, KA])
HAI_EREBEETAA = S('はい、エレベーターです。', 'Ya, lift.', "Yes, it's the elevator.",
                  context=('Jawaban untuk "Apakah ini lift?"', 'Answer to "Is this the elevator?"'))
HOTERU_EREBEETAA = S('ホテルのエレベーターはあれです。', 'Lift hotelnya yang di sana itu.',
                     "The hotel's elevator is that one over there.", [NO, WD, KORE])
ARE_DEGUCHI_Q = S('あれはでぐちですか。', 'Apakah yang di sana itu pintu keluar?', 'Is that over there the exit?',
                  [KORE, WD, KA])
IIE_EREBEETAA = S('いいえ、エレベーターです。', 'Bukan, lift.', "No, it's the elevator.",
                  context=('Jawaban untuk "Apakah yang di sana itu pintu keluar?"', 'Answer to "Is that over there the exit?"'))
why(WHY_ARE, EREBEETAA_ARE, KORE_EREBEETAA_Q, HOTERU_EREBEETAA, ARE_DEGUCHI_Q)

T_EXIT = SC('Kamu di dalam toserba dan mau pulang. Kamu bertanya singkat ke petugas ...',
            'You are inside a department store and want to leave. You quickly ask a clerk ...',
            SUMI_DEGUCHI, [SUMI_IRIGUCHI, DEGUCHI_ARE])
T_WRONG_DOOR = R('Seorang turis menunjuk pintu di dekatmu dan bertanya. Itu pintu keluar:',
                 'A tourist points at the door next to you and asks. It is the exit:',
                 IRIGUCHI_KORE_Q, IIE_DEGUCHI, [HAI_SOU, EKI_IRIGUCHI])
T_LIFT = SC('Kopermu berat. Kamu mencari lift di hotel. Kamu bertanya singkat ...',
            'Your suitcase is heavy. You look for the elevator at the hotel. You ask quickly ...',
            SUMI_EREBEETAA, [SUMI_DEGUCHI, KORE_EREBEETAA_Q])
T_NOT_EXIT = R('Temanmu menunjuk pintu besi di ujung lorong dan bertanya. Itu lift:',
               'Your friend points at a metal door at the end of the hall and asks. It is the elevator:',
               ARE_DEGUCHI_Q, IIE_EREBEETAA, [HAI_SOU, HAI_EREBEETAA])

lesson(
    lambda: sesi(new=[deguchi, iriguchi],
                 sents=[DEGUCHI_ARE, IRIGUCHI_KORE_Q, IIE_DEGUCHI, SUMI_DEGUCHI, KORE_NOT_IRIGUCHI, ARE_IRIGUCHI_Q,
                        EKI_IRIGUCHI, SUMI_IRIGUCHI]),
    lambda: sesi(new=[erebeetaa],
                 sents=[EREBEETAA_ARE, SUMI_EREBEETAA, KORE_EREBEETAA_Q, HAI_EREBEETAA, HOTERU_EREBEETAA, ARE_DEGUCHI_Q,
                        IIE_EREBEETAA, DEGUCHI_ARE],
                 tasks=[T_EXIT, T_WRONG_DOOR, T_LIFT, T_NOT_EXIT]),
)

# ---------- Paw 4: praktik, membaca papan di stasiun ----------
kaisatsu = word('kaisatsu', 'かいさつ', meaning='gerbang tiket', english='ticket gate', emoji='🚧')
annaijo = word('annaijo', 'あんないじょ', meaning='pusat informasi', english='information desk', emoji='ℹ️')

KAISATSU_ARE = S('かいさつはあれです。', 'Gerbang tiketnya yang di sana itu.', 'The ticket gate is that one over there.',
                 [WD, KORE])
SUMI_KAISATSU = S('すみません、かいさつは？', 'Permisi, gerbang tiketnya?', 'Excuse me, the ticket gate?')
ARE_KAISATSU_Q = S('あれはかいさつですか。', 'Apakah yang di sana itu gerbang tiket?', 'Is that over there the ticket gate?',
                   [KORE, WD, KA])
EKI_DEGUCHI_Q = S('これはえきのでぐちですか。', 'Apakah ini pintu keluar stasiun?', 'Is this the station exit?',
                  [KORE, WD, NO, KA])
SUMI_ANNAIJO = S('すみません、あんないじょは？', 'Permisi, pusat informasinya?', 'Excuse me, the information desk?')
ANNAIJO_ARE = S('あんないじょはあれです。', 'Pusat informasinya yang di sana itu.',
                'The information desk is that one over there.', [WD, KORE])
ARE_ANNAIJO_Q = S('あれはあんないじょですか。', 'Apakah yang di sana itu pusat informasi?',
                  'Is that over there the information desk?', [KORE, WD, KA])
HAI_ANNAIJO = S('はい、あんないじょです。', 'Ya, pusat informasi.', "Yes, it's the information desk.",
                context=('Jawaban untuk "Apakah yang di sana itu pusat informasi?"',
                         'Answer to "Is that over there the information desk?"'))
why(WHY_ARE, KAISATSU_ARE, ARE_KAISATSU_Q, EKI_DEGUCHI_Q, ANNAIJO_ARE, ARE_ANNAIJO_Q)

P_GATE = SC('Kamu turun dari kereta dan mencari jalan keluar lewat gerbang tiket. Kamu bertanya singkat ...',
            'You get off the train and look for the ticket gate. You ask quickly ...',
            SUMI_KAISATSU, [SUMI_DEGUCHI, KAISATSU_ARE])
P_GATE_FAR = R('Turis di sebelahmu bertanya. Gerbang tiketnya jauh di depan kalian:',
               'The tourist next to you asks. The ticket gate is far ahead of you:',
               SUMI_KAISATSU, KAISATSU_ARE, [ARE_KAISATSU_Q, SOU_KA])
P_INFO = SC('Kamu bingung membaca papan stasiun. Kamu mencari pusat informasi. Kamu bertanya ...',
            "You can't make sense of the station signs. You look for the information desk. You ask ...",
            SUMI_ANNAIJO, [SUMI_KAISATSU, ANNAIJO_ARE])
P_INFO_THERE = R('Temanmu menunjuk loket di ujung lorong dan bertanya. Itu pusat informasi:',
                 'Your friend points at a counter at the end of the hall and asks. It is the information desk:',
                 ARE_ANNAIJO_Q, HAI_ANNAIJO, [IIE_EREBEETAA, ANNAIJO_ARE])
P_FAST = SC('Petugas menjelaskan sesuatu dengan cepat. Kamu bilang ...',
            'The station staff explain something very fast. You say ...',
            SUMI_YUKKURI, [SUMI_ANNAIJO, WAKARIMASHITA])

lesson(
    lambda: sesi(new=[kaisatsu],
                 sents=[KAISATSU_ARE, SUMI_KAISATSU, ARE_KAISATSU_Q, EKI_DEGUCHI_Q, EKI_IRIGUCHI, ARE_NOT_EKI],
                 tasks=[P_GATE, P_GATE_FAR, T_EXIT, T_LOST_HOTEL, T_SICK, T_CAFE_TOILET]),
    lambda: sesi(new=[annaijo],
                 sents=[SUMI_ANNAIJO, ANNAIJO_ARE, ARE_ANNAIJO_Q, HAI_ANNAIJO, HOTERU_EREBEETAA, ARE_TOIRE_Q],
                 tasks=[P_INFO, P_INFO_THERE, P_FAST, T_FAR_EKI, T_LIFT, T_WRONG_DOOR]),
)
end_unit()

# =====================================================================================================
unit('f-u12', 19, 'Di Mana?', 'Where Is It?',
     'Menanyakan letak tempat dan memahami arah yang ditunjukkan',
     'Ask where places are and follow the directions you get', [
         ('Bilang di sini, di situ, dan di sana', 'Say here, there, and over there', 'pola'),
         ('Bertanya di mana', 'Ask where something is', 'pola'),
         ('Menunjukkan arah', 'Point the way', 'pola'),
         ('Praktik: tersesat di stasiun', 'Practice: lost at the station', 'cerita'),
     ])
WHY_KOKO = ('ここ di sini (dekat kamu), そこ di situ (dekat lawan bicara), あそこ di sana (jauh dari kalian berdua).',
            'ここ is here (near you), そこ is there (near the other person), あそこ is over there (far from both).')
en(*WHY_KOKO)
WHY_KOCHIRA = ('こちら dan あちら menunjuk arah dengan sopan: こちら sebelah sini, あちら sebelah sana.',
               'こちら and あちら point the way politely: こちら this way, あちら that way.')
en(*WHY_KOCHIRA)

# ---------- Paw 1: di sini, di situ, di sana ----------
koko = word('koko', 'ここ', meaning='di sini', english='here', pos='place')
soko = word('soko', 'そこ', meaning='di situ', english='there', pos='place')
asoko = word('asoko', 'あそこ', meaning='di sana', english='over there', pos='place')

TOIRE_KOKO = S('トイレはここです。', 'Toiletnya di sini.', 'The restroom is here.', [KOKO])
TOIRE_SOKO = S('トイレはそこです。', 'Toiletnya di situ.', 'The restroom is right there.', [KOKO])
KOKO_TOIRE_Q = S('ここはトイレですか。', 'Apakah di sini toiletnya?', 'Is this the restroom?', [WD, KA])
IIE_SOKO = S('いいえ、トイレはそこです。', 'Bukan, toiletnya di situ.', 'No, the restroom is right there.', [KOKO])
KAGI_KOKO = S('かぎはここです。', 'Kuncinya di sini.', 'The key is here.', [KOKO])
SAIFU_SOKO = S('さいふはそこです。', 'Dompetnya di situ.', 'The wallet is right there.', [KOKO])
KOKO_EKI_Q = S('ここはえきですか。', 'Apakah di sini stasiunnya?', 'Is this the station?', [WD, KA])
DEGUCHI_SOKO = S('でぐちはそこです。', 'Pintu keluarnya di situ.', 'The exit is right there.', [KOKO])
KEITAI_KOKO = S('ケータイはここです。', 'HP-nya di sini.', 'The phone is here.', [KOKO])
why(WHY_KOKO, TOIRE_KOKO, TOIRE_SOKO, KOKO_TOIRE_Q, IIE_SOKO, KAGI_KOKO, SAIFU_SOKO, KOKO_EKI_Q, DEGUCHI_SOKO,
    KEITAI_KOKO)

TOIRE_ASOKO = S('トイレはあそこです。', 'Toiletnya di sana.', 'The restroom is over there.', [KOKO])
HOTERU_ASOKO = S('ホテルはあそこです。', 'Hotelnya di sana.', 'The hotel is over there.', [KOKO])
KOKO_HOTERU = S('ここはホテルです。', 'Di sini hotelnya.', 'This is the hotel.', [WD])
EKI_ASOKO_Q = S('えきはあそこですか。', 'Apakah stasiunnya di sana?', 'Is the station over there?', [KOKO, KA])
IIE_EKI_SOKO = S('いいえ、えきはそこです。', 'Bukan, stasiunnya di situ.', 'No, the station is right there.', [KOKO])
EREBEETAA_ASOKO = S('エレベーターはあそこです。', 'Lift-nya di sana.', 'The elevator is over there.', [KOKO])
IRIGUCHI_ASOKO = S('いりぐちはあそこです。', 'Pintu masuknya di sana.', 'The entrance is over there.', [KOKO])
MISE_ASOKO = S('みせはあそこです。', 'Tokonya di sana.', 'The shop is over there.', [KOKO])
BYOUIN_NOT_KOKO = S('びょういんはここじゃないです。', 'Rumah sakitnya bukan di sini.', "The hospital isn't here.",
                    [KOKO, JA])
why(WHY_KOKO, TOIRE_ASOKO, HOTERU_ASOKO, KOKO_HOTERU, EKI_ASOKO_Q, IIE_EKI_SOKO, EREBEETAA_ASOKO, IRIGUCHI_ASOKO,
    MISE_ASOKO, BYOUIN_NOT_KOKO)

CARD_KOKO = card('ここ・そこ・あそこ',
                 'Seperti これ, それ, あれ, tapi untuk tempat: ここ di sini, そこ di situ, あそこ di sana. '
                 'トイレはここです: toiletnya di sini.',
                 'Like これ, それ, and あれ, but for places: ここ here, そこ there, あそこ over there. '
                 'トイレはここです: the restroom is here.',
                 [TOIRE_KOKO, TOIRE_SOKO])

T_HOTEL_THERE = SC('Temanmu mencari hotel kalian. Hotelnya jauh di ujung jalan. Kamu bilang ...',
                   'Your friend is looking for your hotel. It is far down the street. You say ...',
                   HOTERU_ASOKO, [KOKO_HOTERU, TOIRE_SOKO])
T_HERE_STATION = R('Seorang turis bertanya. Kalian sedang berdiri di depan stasiun:',
                   'A tourist asks. You are both standing right in front of the station:',
                   KOKO_EKI_Q, HAI_SOU, [IIE_EKI_SOKO, SOU_KA])
T_KEY_HERE = SC('Temanmu panik mencari kunci. Kuncinya ada di tanganmu. Kamu bilang ...',
                'Your friend is panicking about the key. It is in your hand. You say ...',
                KAGI_KOKO, [SAIFU_SOKO, KEITAI_KOKO])
T_WALLET_THERE = SC('Dompet temanmu ada di meja tepat di sebelahnya. Kamu bilang ...',
                    "Your friend's wallet is on the table right next to them. You say ...",
                    SAIFU_SOKO, [KAGI_KOKO, MISE_ASOKO])

lesson(
    lambda: sesi(new=[koko, soko], card=CARD_KOKO,
                 sents=[TOIRE_KOKO, TOIRE_SOKO, KOKO_TOIRE_Q, IIE_SOKO, KAGI_KOKO, SAIFU_SOKO, KOKO_EKI_Q,
                        DEGUCHI_SOKO, KEITAI_KOKO]),
    lambda: sesi(new=[asoko],
                 sents=[TOIRE_ASOKO, HOTERU_ASOKO, KOKO_HOTERU, EKI_ASOKO_Q, IIE_EKI_SOKO, EREBEETAA_ASOKO,
                        IRIGUCHI_ASOKO, MISE_ASOKO, BYOUIN_NOT_KOKO],
                 tasks=[T_HOTEL_THERE, T_HERE_STATION, T_KEY_HERE, T_WALLET_THERE]),
)

# ---------- Paw 2: bertanya di mana ----------
doko = word('doko', 'どこ', meaning='di mana', english='where', pos='place')
hoomu = word('hoomu', 'ホーム', meaning='peron', english='platform', emoji='🚉')

TOIRE_DOKO = S('トイレはどこですか。', 'Toiletnya di mana?', 'Where is the restroom?', [DOKO])
SUMI_EKI_DOKO = S('すみません、えきはどこですか。', 'Permisi, stasiunnya di mana?', 'Excuse me, where is the station?',
                  [DOKO])
HOTERU_DOKO = S('ホテルはどこですか。', 'Hotelnya di mana?', 'Where is the hotel?', [DOKO])
DEGUCHI_DOKO = S('でぐちはどこですか。', 'Pintu keluarnya di mana?', 'Where is the exit?', [DOKO])
EREBEETAA_DOKO = S('エレベーターはどこですか。', 'Lift-nya di mana?', 'Where is the elevator?', [DOKO])
BYOUIN_DOKO = S('びょういんはどこですか。', 'Rumah sakitnya di mana?', 'Where is the hospital?', [DOKO])
KOKO_DOKO = S('ここはどこですか。', 'Ini di mana?', 'Where are we?', [WD, KA])
SUMI_TOIRE_DOKO = S('すみません、トイレはどこですか。', 'Permisi, toiletnya di mana?', 'Excuse me, where is the restroom?',
                    [DOKO])
CARD_DOKO = card('N はどこですか',
                 'どこ artinya "di mana". Tanya tempat dengan N はどこですか; jawabannya N はここです, そこです, '
                 'atau あそこです.',
                 'どこ means "where". Ask with N はどこですか; the answer is N はここです, そこです, or あそこです.',
                 [TOIRE_DOKO, TOIRE_ASOKO])

HOOMU_DOKO = S('ホームはどこですか。', 'Peronnya di mana?', 'Where is the platform?', [DOKO])
HOOMU_ASOKO = S('ホームはあそこです。', 'Peronnya di sana.', 'The platform is over there.', [KOKO])
SUMI_HOOMU = S('すみません、ホームはどこですか。', 'Permisi, peronnya di mana?', 'Excuse me, where is the platform?',
               [DOKO])
HOOMU_KOKO_Q = S('ホームはここですか。', 'Apakah peronnya di sini?', 'Is the platform here?', [KOKO, KA])
HAI_KOKO = S('はい、ここです。', 'Ya, di sini.', "Yes, it's here.", [KOKO],
             context=('Jawaban untuk "Apakah peronnya di sini?"', 'Answer to "Is the platform here?"'))
HOOMU_NOT_SOKO = S('ホームはそこじゃないです。', 'Peronnya bukan di situ.', "The platform isn't there.", [KOKO, JA])
KAISATSU_DOKO = S('かいさつはどこですか。', 'Gerbang tiketnya di mana?', 'Where is the ticket gate?', [DOKO])
ROKKAA_DOKO = S('ロッカーはどこですか。', 'Lokernya di mana?', 'Where are the lockers?', [DOKO])
why(WHY_KOKO, HOOMU_ASOKO, HOOMU_KOKO_Q, HAI_KOKO, HOOMU_NOT_SOKO, KOKO_DOKO)

T_NEED_TOILET = SC('Kamu baru turun dari bus dan perlu ke toilet. Kamu bertanya ke petugas ...',
                   'You just got off the bus and need the restroom. You ask the staff ...',
                   SUMI_TOIRE_DOKO, [TOIRE_KOKO, SUMI_EKI_DOKO])
T_WHERE_AM_I = SC('Kamu keluar dari stasiun dan tidak tahu sedang ada di mana. Kamu bertanya ke orang yang lewat ...',
                  "You walk out of the station and have no idea where you are. You ask a passer-by ...",
                  KOKO_DOKO, [SUMI_EKI_DOKO, HOTERU_DOKO])
T_ASKED_EKI = R('Seorang turis bertanya ke kamu. Stasiunnya terlihat jauh di ujung jalan:',
                'A tourist asks you. The station is visible far down the street:',
                SUMI_EKI_DOKO, S('えきはあそこです。', 'Stasiunnya di sana.', 'The station is over there.', [KOKO]),
                [KOKO_EKI_Q, IIE_EKI_SOKO])
T_PLATFORM = SC('Keretamu berangkat lima menit lagi, tapi kamu belum tahu peronnya. Kamu bertanya ke petugas ...',
                "Your train leaves in five minutes, but you don't know the platform. You ask the staff ...",
                SUMI_HOOMU, [HOOMU_KOKO_Q, KAISATSU_DOKO])
T_PLATFORM_HERE = R('Temanmu bertanya. Kalian sudah berdiri di peron yang benar:',
                    'Your friend asks. You are already standing on the right platform:',
                    HOOMU_KOKO_Q, HAI_KOKO, [HOOMU_ASOKO, HOOMU_NOT_SOKO])

lesson(
    lambda: sesi(new=[doko], card=CARD_DOKO,
                 sents=[TOIRE_DOKO, SUMI_EKI_DOKO, HOTERU_DOKO, DEGUCHI_DOKO, EREBEETAA_DOKO, BYOUIN_DOKO, KOKO_DOKO,
                        SUMI_TOIRE_DOKO, TOIRE_ASOKO]),
    lambda: sesi(new=[hoomu],
                 sents=[HOOMU_DOKO, HOOMU_ASOKO, SUMI_HOOMU, HOOMU_KOKO_Q, HAI_KOKO, HOOMU_NOT_SOKO, KAISATSU_DOKO,
                        ROKKAA_DOKO, DEGUCHI_DOKO],
                 tasks=[T_NEED_TOILET, T_WHERE_AM_I, T_ASKED_EKI, T_PLATFORM, T_PLATFORM_HERE]),
)

# ---------- Paw 3: menunjukkan arah ----------
achira = word('achira', 'あちら', meaning='sebelah sana (sopan)', english='that way (polite)', pos='place')
massugu = word('massugu', 'まっすぐ', meaning='lurus', english='straight ahead', pos='adv', emoji='⬆️')

ACHIRA_DESU = S('あちらです。', 'Di sebelah sana.', "It's that way.",
                context=('Jawaban untuk "Toiletnya di mana?"', 'Answer to "Where is the restroom?"'))
TOIRE_ACHIRA = S('トイレはあちらです。', 'Toiletnya di sebelah sana.', 'The restroom is that way.', [WD])
EKI_ACHIRA_Q = S('えきはあちらですか。', 'Apakah stasiunnya di sebelah sana?', 'Is the station that way?', [WD, KA])
EREBEETAA_ACHIRA = S('エレベーターはあちらです。', 'Lift-nya di sebelah sana.', 'The elevator is that way.', [WD])
DEGUCHI_KOCHIRA = S('でぐちはこちらです。', 'Pintu keluarnya di sebelah sini.', 'The exit is this way.', [WD])
KOCHIRA_DOUZO = S('こちら、どうぞ。', 'Silakan, sebelah sini.', 'This way, please.')
IRIGUCHI_ACHIRA_Q = S('いりぐちはあちらですか。', 'Apakah pintu masuknya di sebelah sana?', 'Is the entrance that way?',
                      [WD, KA])
IIE_KOCHIRA = S('いいえ、こちらです。', 'Bukan, di sebelah sini.', "No, it's this way.",
                context=('Jawaban untuk "Apakah pintu masuknya di sebelah sana?"', 'Answer to "Is the entrance that way?"'))
HOOMU_ACHIRA = S('ホームはあちらです。', 'Peronnya di sebelah sana.', 'The platform is that way.', [WD])
why(WHY_KOCHIRA, ACHIRA_DESU, TOIRE_ACHIRA, EKI_ACHIRA_Q, EREBEETAA_ACHIRA, DEGUCHI_KOCHIRA, KOCHIRA_DOUZO,
    IRIGUCHI_ACHIRA_Q, IIE_KOCHIRA, HOOMU_ACHIRA)

MASSUGU = S('まっすぐです。', 'Lurus saja.', "It's straight ahead.",
            context=('Jawaban untuk "Stasiunnya di mana?"', 'Answer to "Where is the station?"'))
EKI_MASSUGU = S('えきはまっすぐです。', 'Stasiunnya lurus saja.', 'The station is straight ahead.', [WD])
MASSUGU_ACHIRA = S('まっすぐ、あちらです。', 'Lurus, di sebelah sana.', "Straight ahead, that way.")
HOTERU_MASSUGU_Q = S('ホテルはまっすぐですか。', 'Apakah hotelnya lurus saja?', 'Is the hotel straight ahead?', [WD, KA])
HAI_MASSUGU = S('はい、まっすぐです。', 'Ya, lurus saja.', "Yes, straight ahead.",
                context=('Jawaban untuk "Apakah hotelnya lurus saja?"', 'Answer to "Is the hotel straight ahead?"'))
TOIRE_MASSUGU = S('トイレはまっすぐ、あそこです。', 'Toiletnya lurus, di sana.', 'The restroom is straight ahead, over there.',
                  [WD])
MISE_MASSUGU = S('みせはまっすぐです。', 'Tokonya lurus saja.', 'The shop is straight ahead.', [WD])
why(WHY_KOCHIRA, MASSUGU_ACHIRA)

CARD_ACHIRA = card('こちら・あちら',
                   'Untuk menunjukkan arah dengan sopan: こちらです (sebelah sini), あちらです (sebelah sana). '
                   'Petugas toko dan stasiun sering memakainya.',
                   'To point the way politely: こちらです (this way), あちらです (that way). Shop and station staff '
                   'use these a lot.',
                   [TOIRE_ACHIRA, DEGUCHI_KOCHIRA])

T_GUEST = SC('Kamu bekerja di restoran. Kamu mengantar tamu ke mejanya dan bilang ...',
             "You work at a restaurant. You lead a guest to their table and say ...",
             KOCHIRA_DOUZO, [IIE_KOCHIRA, DOUZO])
T_EXIT_HERE = R('Seorang tamu bertanya ke kamu. Pintu keluarnya di dekatmu:',
                'A guest asks you. The exit is close to where you stand:',
                DEGUCHI_DOKO, DEGUCHI_KOCHIRA, [TOIRE_ACHIRA, HAI_SOU])
T_WRONG_WAY = R('Turis menunjuk ke arah jauh dan bertanya. Pintu masuknya di dekatmu:',
                'A tourist points far away and asks. The entrance is right by you:',
                IRIGUCHI_ACHIRA_Q, IIE_KOCHIRA, [HAI_SOU, EREBEETAA_ACHIRA])
T_STRAIGHT = R('Temanmu bertanya. Hotelnya lurus di depan kalian:', 'Your friend asks. The hotel is straight ahead of you:',
               HOTERU_MASSUGU_Q, HAI_MASSUGU, [IIE_CHIGAU, MISE_MASSUGU])
T_TELL_WAY = SC('Seorang nenek bertanya arah ke stasiun. Stasiunnya lurus di depan. Kamu bilang ...',
                'An elderly woman asks the way to the station. It is straight ahead. You say ...',
                EKI_MASSUGU, [EKI_ACHIRA_Q, MISE_MASSUGU])

lesson(
    lambda: sesi(new=[achira], card=CARD_ACHIRA,
                 sents=[ACHIRA_DESU, TOIRE_ACHIRA, EKI_ACHIRA_Q, EREBEETAA_ACHIRA, DEGUCHI_KOCHIRA, KOCHIRA_DOUZO,
                        IRIGUCHI_ACHIRA_Q, IIE_KOCHIRA, HOOMU_ACHIRA]),
    lambda: sesi(new=[massugu],
                 sents=[MASSUGU, EKI_MASSUGU, MASSUGU_ACHIRA, HOTERU_MASSUGU_Q, HAI_MASSUGU, TOIRE_MASSUGU, MISE_MASSUGU,
                        TOIRE_DOKO],
                 tasks=[T_GUEST, T_EXIT_HERE, T_WRONG_WAY, T_STRAIGHT, T_TELL_WAY]),
)

# ---------- Paw 4: praktik, tersesat di stasiun ----------
sugu = word('sugu', 'すぐ', meaning='segera; dekat sekali', english='right away; right (there)', pos='adv', emoji=False)

SUGU_SOKO = S('すぐそこです。', 'Dekat sekali, di situ.', "It's right there.",
              context=('Jawaban untuk "Hotelnya di mana?"', 'Answer to "Where is the hotel?"'))
EKI_SUGU = S('えきはすぐそこです。', 'Stasiunnya dekat sekali, di situ.', 'The station is right there.', [KOKO])
TOIRE_SUGU_Q = S('トイレはすぐそこですか。', 'Apakah toiletnya dekat sekali, di situ?', 'Is the restroom right there?',
                 [KOKO, KA])
SUMI_KOKO_DOKO = S('すみません、ここはどこですか。', 'Permisi, ini di mana?', 'Excuse me, where are we?', [WD, KA])
WAKARI_ARIGATOU = S('はい、わかりました。ありがとうございます。', 'Baik, saya mengerti. Terima kasih.',
                    'Okay, got it. Thank you.')
EKI_DOKO_Q = S('えきはどこですか。', 'Stasiunnya di mana?', 'Where is the station?', [DOKO])
why(WHY_KOKO, SUGU_SOKO, EKI_SUGU, TOIRE_SUGU_Q, SUMI_KOKO_DOKO)

P_LOST = SC('Kamu tersesat di dalam stasiun besar. Kamu menghampiri petugas dan bilang ...',
            'You are lost inside a big station. You walk up to a staff member and say ...',
            SUMI_KOKO_DOKO, [SUMI_HOOMU, KOCHIRA_DOUZO])
P_HOTEL_NEAR = R('Kamu bertanya ke petugas di mana hotelmu. Petugas menjawab:',
                 'You ask the staff where your hotel is. The staff member answers:',
                 SUGU_SOKO, WAKARI_ARIGATOU, [WAKARIMASEN, HOTERU_DOKO])
P_ASK_EKI = SC('Kamu keluar lewat pintu yang salah dan kehilangan arah ke stasiun. Kamu bertanya ...',
               'You took the wrong exit and lost your way to the station. You ask ...',
               EKI_DOKO_Q, [EKI_SUGU, KOKO_EKI_Q])
P_AGAIN = SC('Petugas menunjukkan arah, tapi kamu tidak menangkapnya. Kamu bilang ...',
             'The staff member gives directions, but you miss them. You say ...',
             SUMI_MOUICHIDO, [WAKARI_ARIGATOU, MASSUGU])
P_NEAR = R('Temanmu menunjuk toilet tak jauh dari kalian dan bertanya:', 'Your friend points at a restroom close by and asks:',
           TOIRE_SUGU_Q, HAI_SOU, [IIE_CHIGAU, TOIRE_ACHIRA])
P_THANKS = SC('Petugas bilang stasiunnya lurus saja dan kamu paham. Kamu bilang ...',
              'The staff member says the station is straight ahead, and you get it. You say ...',
              WAKARI_ARIGATOU, [SUMI_MOUICHIDO, EKI_MASSUGU])

lesson(
    lambda: sesi(new=[sugu],
                 sents=[SUGU_SOKO, EKI_SUGU, TOIRE_SUGU_Q, SUMI_KOKO_DOKO, WAKARI_ARIGATOU, HOOMU_ACHIRA],
                 tasks=[P_LOST, P_HOTEL_NEAR, P_ASK_EKI, T_PLATFORM, T_HOTEL_THERE, T_TELL_WAY]),
    lambda: sesi(sents=[EKI_DOKO_Q, KOKO_DOKO, MASSUGU_ACHIRA, EKI_SUGU, HOOMU_DOKO, IIE_EKI_SOKO],
                 tasks=[P_AGAIN, P_NEAR, P_THANKS, T_NEED_TOILET, T_EXIT_HERE, T_STRAIGHT]),
)
end_unit()

stage_exam(19)
checkpoint(19)
