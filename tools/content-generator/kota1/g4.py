# Kota 1 (Fukuoka) baru, Tahap 4 "Angka dan Belanja": Unit 7 (angka) dan Unit 8 (belanja).
# Angka に, さん, dan ご tidak masuk pemotong kalimat sendirian (sama dengan partikel に dan sapaan さん), jadi di
# kalimat angka dipakai bersama satuannya: にばん, さんびゃく, ごせん. Gabungan itu didaftarkan ke butir angkanya.
from core import *
from g1 import (SAN, KA, HAI_SOU, SOU_KA, IIE_CHIGAU, SUMIMASEN, ARIGATOU_S, DOUMO_ARIGATOU, MOUICHIDO,
                WAKARIMASHITA, DAIJOUBU)
from g2 import WD, JA, MO
from g3 import KU, KORE, WHY_KORE, DOUZO, IRASSHAI, SUMI_KORE_NAN, KORE_NAN, HAI_DOUZO, OISHII_Q

stage(17, 'Angka dan Belanja', 'Numbers and Shopping',
      'Menyebut angka, menanyakan harga, dan memilih barang yang mau dibeli.',
      'Say numbers, ask prices, and pick what you want to buy.', 'pemburu-harga')


def count(surface, meaning, english, item):
    """Angka bersama satuannya, dihitung sebagai butir angka itu."""
    add_entry(surface, surface, meaning, english, item=item, pos='num', form='count')


gloss('ばん', 'ばん', 'nomor', 'number')

# =====================================================================================================
unit('f-u7', 17, 'Angka', 'Numbers',
     'Menyebut angka untuk nomor dan harga',
     'Say numbers for things like menu items, lockers, and prices', [
         ('Angka 1 sampai 5', 'Numbers 1 to 5', 'pola'),
         ('Angka 6 sampai 10', 'Numbers 6 to 10', 'pola'),
         ('Ratusan dan ribuan', 'Hundreds and thousands', 'pola'),
         ('Praktik: nomor loker', 'Practice: locker numbers', 'cerita'),
     ])

# ---------- Paw 1: angka 1 sampai 5 ----------
ichi = word('ichi', 'いち', pos='num')
ni = word('ni', 'に', pos='num', entry=False)
san = word('san-3', 'さん', pos='num', entry=False)
yon = word('yon', 'よん', pos='num')
go = word('go', 'ご', pos='num', entry=False)
count('にばん', 'nomor dua', 'number two', ni)
count('さんばん', 'nomor tiga', 'number three', san)
count('ごばん', 'nomor lima', 'number five', go)
fill_group('いちばん', 'にばん', 'さんばん', 'よんばん', 'ごばん', 'ろくばん', 'ななばん', 'はちばん', 'きゅうばん',
           'じゅうばん')

KORE_ICHI_Q = S('これはいちですか。', 'Apakah ini angka satu?', 'Is this the number one?', [KORE, WD, KA])
HAI_ICHI = S('はい、いちです。', 'Ya, angka satu.', "Yes, it's one.",
             context=('Jawaban untuk "Apakah ini angka satu?"', 'Answer to "Is this the number one?"'))
KORE_NIBAN_Q = S('これはにばんですか。', 'Apakah ini nomor dua?', 'Is this number two?', [KORE, WD, KA])
HAI_NIBAN = S('はい、にばんです。', 'Ya, nomor dua.', "Yes, it's number two.",
              context=('Jawaban untuk "Apakah ini nomor dua?"', 'Answer to "Is this number two?"'))
IIE_SANBAN = S('いいえ、さんばんです。', 'Bukan, nomor tiga.', "No, it's number three.",
               context=('Jawaban untuk "Apakah ini nomor dua?"', 'Answer to "Is this number two?"'))
SORE_SANBAN = S('それはさんばんです。', 'Itu adalah nomor tiga.', "That's number three.", [KORE, WD])
NIBAN_KU = S('にばんをください。', 'Saya minta nomor dua.', 'Number two, please.', [KU])
SANBAN_ONEGAI = S('さんばん、おねがいします。', 'Tolong nomor tiga.', 'Number three, please.')
SUMI_SANBAN_Q = S('すみません、これはさんばんですか。', 'Permisi, apakah ini nomor tiga?', 'Excuse me, is this number three?',
                  [KORE, WD, KA])
KORE_NOT_NIBAN = S('これはにばんじゃないです。', 'Ini bukan nomor dua.', "This isn't number two.", [KORE, WD, JA])
YONBAN_KU = S('よんばんをください。', 'Saya minta nomor empat.', 'Number four, please.', [KU])
GOBAN_ONEGAI = S('ごばん、おねがいします。', 'Tolong nomor lima.', 'Number five, please.')
KORE_YONBAN_Q = S('これはよんばんですか。', 'Apakah ini nomor empat?', 'Is this number four?', [KORE, WD, KA])
IIE_GOBAN = S('いいえ、ごばんです。', 'Bukan, nomor lima.', "No, it's number five.",
              context=('Jawaban untuk "Apakah ini nomor empat?"', 'Answer to "Is this number four?"'))
SORE_YONBAN = S('それはよんばんです。', 'Itu adalah nomor empat.', "That's number four.", [KORE, WD])
SORE_GOBAN_Q = S('それはごばんですか。', 'Apakah itu nomor lima?', 'Is that number five?', [KORE, WD, KA])
for _x in (SORE_SANBAN, SORE_YONBAN, SORE_GOBAN_Q, KORE_NIBAN_Q, KORE_YONBAN_Q):
    _x.why = WHY_KORE

T_SET_TWO = SC('Di kedai, paket makan nomor dua kelihatan enak. Kamu bilang ke pelayan ...',
               'At a food stall, set meal number two looks good. You tell the server ...',
               NIBAN_KU, [KORE_NIBAN_Q, HAI_NIBAN])
T_WRONG_NO = SC('Pelayan menaruh paket nomor dua, padahal kamu pesan nomor lima. Kamu bilang ...',
                'The server sets down set number two, but you ordered number five. You say ...',
                S('いいえ、ごばんです。すみません。', 'Bukan, nomor lima. Maaf, ya.', "No, it's number five. Sorry."),
                [HAI_SOU, SOU_KA])
T_FOUR = SC('Kamu mau paket nomor empat. Kamu bilang ke pelayan ...', 'You want set number four. You tell the server ...',
            YONBAN_KU, [KORE_YONBAN_Q, SORE_YONBAN])

lesson(
    lambda: sesi(new=[ichi, ni, san],
                 sents=[KORE_ICHI_Q, HAI_ICHI, KORE_NIBAN_Q, HAI_NIBAN, IIE_SANBAN, SORE_SANBAN, NIBAN_KU,
                        SANBAN_ONEGAI, SUMI_SANBAN_Q]),
    lambda: sesi(new=[yon, go],
                 sents=[YONBAN_KU, GOBAN_ONEGAI, KORE_YONBAN_Q, IIE_GOBAN, SORE_YONBAN, SORE_GOBAN_Q, KORE_NOT_NIBAN],
                 tasks=[T_SET_TWO, T_WRONG_NO, T_FOUR]),
)

# ---------- Paw 2: angka 6 sampai 10 ----------
roku = word('roku', 'ろく', pos='num')
nana = word('nana', 'なな', pos='num')
hachi = word('hachi', 'はち', pos='num')
kyuu = word('kyuu', 'きゅう', pos='num')
juu = word('juu', 'じゅう', pos='num')

ROKUBAN_KU = S('ろくばんをください。', 'Saya minta nomor enam.', 'Number six, please.', [KU])
NANABAN_ONEGAI = S('ななばん、おねがいします。', 'Tolong nomor tujuh.', 'Number seven, please.')
KORE_HACHIBAN_Q = S('これははちばんですか。', 'Apakah ini nomor delapan?', 'Is this number eight?', [KORE, WD, KA])
IIE_NANABAN = S('いいえ、ななばんです。', 'Bukan, nomor tujuh.', "No, it's number seven.",
                context=('Jawaban untuk "Apakah ini nomor delapan?"', 'Answer to "Is this number eight?"'))
SORE_ROKUBAN = S('それはろくばんです。', 'Itu adalah nomor enam.', "That's number six.", [KORE, WD])
HAI_HACHIBAN = S('はい、はちばんです。', 'Ya, nomor delapan.', "Yes, it's number eight.",
                 context=('Jawaban untuk "Apakah ini nomor delapan?"', 'Answer to "Is this number eight?"'))
SUMI_ROKUBAN_Q = S('すみません、これはろくばんですか。', 'Permisi, apakah ini nomor enam?', 'Excuse me, is this number six?',
                   [KORE, WD, KA])
KYUUBAN_KU = S('きゅうばんをください。', 'Saya minta nomor sembilan.', 'Number nine, please.', [KU])
JUUBAN_ONEGAI = S('じゅうばん、おねがいします。', 'Tolong nomor sepuluh.', 'Number ten, please.')
KORE_JUUBAN_Q = S('これはじゅうばんですか。', 'Apakah ini nomor sepuluh?', 'Is this number ten?', [KORE, WD, KA])
IIE_KYUUBAN = S('いいえ、きゅうばんです。', 'Bukan, nomor sembilan.', "No, it's number nine.",
                context=('Jawaban untuk "Apakah ini nomor sepuluh?"', 'Answer to "Is this number ten?"'))
SORE_JUUBAN = S('それはじゅうばんです。', 'Itu adalah nomor sepuluh.', "That's number ten.", [KORE, WD])
KORE_NOT_KYUU = S('これはきゅうばんじゃないです。', 'Ini bukan nomor sembilan.', "This isn't number nine.", [KORE, WD, JA])
for _x in (KORE_HACHIBAN_Q, SORE_ROKUBAN, KORE_JUUBAN_Q, SORE_JUUBAN, KORE_NOT_KYUU, SUMI_ROKUBAN_Q):
    _x.why = WHY_KORE

T_SEVEN = SC('Kamu mau paket makan nomor tujuh. Kamu bilang ...', 'You want set meal number seven. You say ...',
             NANABAN_ONEGAI, [IIE_NANABAN, SORE_ROKUBAN])
T_NOT_TEN = R('Kamu memegang tiket nomor sembilan. Petugas menunjuknya dan bertanya:',
              'You are holding ticket number nine. The attendant points at it and asks:',
              S('それはじゅうばんですか。', 'Apakah itu nomor sepuluh?', 'Is that number ten?', [KORE, WD, KA]),
              S('いいえ、これはきゅうばんです。', 'Bukan, ini nomor sembilan.', "No, this is number nine.", [KORE, WD]),
              [HAI_SOU, SOU_KA])
T_SIX_Q = SC('Kamu ingin memastikan kursi di depanmu nomor enam. Kamu bertanya ke petugas ...',
             'You want to check that the seat in front of you is number six. You ask the attendant ...',
             SUMI_ROKUBAN_Q, [ROKUBAN_KU, SORE_ROKUBAN])

lesson(
    lambda: sesi(new=[roku, nana, hachi],
                 sents=[ROKUBAN_KU, NANABAN_ONEGAI, KORE_HACHIBAN_Q, IIE_NANABAN, SORE_ROKUBAN, HAI_HACHIBAN,
                        SUMI_ROKUBAN_Q, SANBAN_ONEGAI]),
    lambda: sesi(new=[kyuu, juu],
                 sents=[KYUUBAN_KU, JUUBAN_ONEGAI, KORE_JUUBAN_Q, IIE_KYUUBAN, SORE_JUUBAN, KORE_NOT_KYUU,
                        HAI_HACHIBAN],
                 tasks=[T_SEVEN, T_NOT_TEN, T_SIX_Q]),
)

# ---------- Paw 3: ratusan dan ribuan ----------
en_ = word('en', 'えん', pos='n')
hyaku = word('hyaku', 'ひゃく', pos='num')
sen = word('sen-1000', 'せん', pos='num')
YEN = pattern('en', '〜えんです', 'harganya ~ yen', "it's ~ yen", 'ひゃくえんです')
for _s, _m, _e in (('にひゃく', 'dua ratus', 'two hundred'), ('さんびゃく', 'tiga ratus', 'three hundred'),
                   ('ごひゃく', 'lima ratus', 'five hundred'), ('ろっぴゃく', 'enam ratus', 'six hundred'),
                   ('はっぴゃく', 'delapan ratus', 'eight hundred')):
    count(_s, _m, _e, hyaku)
for _s, _m, _e in (('にせん', 'dua ribu', 'two thousand'), ('さんぜん', 'tiga ribu', 'three thousand'),
                   ('ごせん', 'lima ribu', 'five thousand'), ('はっせん', 'delapan ribu', 'eight thousand')):
    count(_s, _m, _e, sen)
fill_group('ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく')
fill_group('せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'はっせん')

HYAKU_EN = S('ひゃくえんです。', 'Harganya seratus yen.', "It's 100 yen.", [YEN])
KORE_HYAKU = S('これはひゃくえんです。', 'Ini harganya seratus yen.', 'This is 100 yen.', [KORE, WD, YEN])
SORE_SANBYAKU_Q = S('それはさんびゃくえんですか。', 'Apakah itu harganya tiga ratus yen?', 'Is that 300 yen?',
                    [KORE, WD, YEN, KA])
HAI_SANBYAKU = S('はい、さんびゃくえんです。', 'Ya, tiga ratus yen.', "Yes, it's 300 yen.", [YEN],
                 context=('Jawaban untuk "Apakah itu tiga ratus yen?"', 'Answer to "Is that 300 yen?"'))
GOHYAKU_EN = S('ごひゃくえんです。', 'Harganya lima ratus yen.', "It's 500 yen.", [YEN])
HYAKU_DOUZO = S('ひゃくえん、どうぞ。', 'Silakan, seratus yen.', "Here's 100 yen.")
IIE_HAPPYAKU = S('いいえ、はっぴゃくえんです。', 'Bukan, delapan ratus yen.', "No, it's 800 yen.", [YEN],
                 context=('Jawaban untuk "Apakah itu tiga ratus yen?"', 'Answer to "Is that 300 yen?"'))
KORE_NIHYAKU_Q = S('これはにひゃくえんですか。', 'Apakah ini harganya dua ratus yen?', 'Is this 200 yen?',
                   [KORE, WD, YEN, KA])
SEN_EN = S('せんえんです。', 'Harganya seribu yen.', "It's 1,000 yen.", [YEN])
NISEN_EN = S('にせんえんです。', 'Harganya dua ribu yen.', "It's 2,000 yen.", [YEN])
KORE_SANZEN = S('これはさんぜんえんです。', 'Ini harganya tiga ribu yen.', 'This is 3,000 yen.', [KORE, WD, YEN])
SEN_DOUZO = S('せんえん、どうぞ。', 'Silakan, seribu yen.', "Here's 1,000 yen.")
SORE_GOSEN_Q = S('それはごせんえんですか。', 'Apakah itu harganya lima ribu yen?', 'Is that 5,000 yen?',
                 [KORE, WD, YEN, KA])
IIE_SEN = S('いいえ、せんえんです。', 'Bukan, seribu yen.', "No, it's 1,000 yen.", [YEN],
            context=('Jawaban untuk "Apakah itu lima ribu yen?"', 'Answer to "Is that 5,000 yen?"'))
for _x in (KORE_HYAKU, SORE_SANBYAKU_Q, KORE_NIHYAKU_Q, KORE_SANZEN, SORE_GOSEN_Q):
    _x.why = WHY_KORE

CARD_YEN = card('〜えんです',
                'Harga disebut dengan angka lalu えん: ひゃくえん (100 yen). Beberapa angka berubah bunyi: '
                'さんびゃく, はっぴゃく, さんぜん.',
                'Prices are a number plus えん: ひゃくえん (100 yen). Some numbers change sound: さんびゃく, '
                'はっぴゃく, さんぜん.',
                [HYAKU_EN, KORE_HYAKU])

T_PAY_100 = SC('Kasir bilang harganya seratus yen. Kamu memberikan uangnya dan bilang ...',
               'The cashier says it costs 100 yen. You hand over the money and say ...',
               HYAKU_DOUZO, [HYAKU_EN, KORE_HYAKU])
T_NOT_300 = R('Pembeli tanya harga gantungan kunci (800 yen):',
              'You are selling a key chain for 800 yen. A customer points at it and asks:',
              SORE_SANBYAKU_Q, IIE_HAPPYAKU, [HAI_SANBYAKU, SOU_KA])
T_PAY_1000 = SC('Harganya seribu yen. Kamu menyerahkan uang seribu yen dan bilang ...',
                'It costs 1,000 yen. You hand over a 1,000 yen bill and say ...',
                SEN_DOUZO, [SEN_EN, HYAKU_DOUZO])

lesson(
    lambda: sesi(new=[en_, hyaku], card=CARD_YEN,
                 sents=[HYAKU_EN, KORE_HYAKU, SORE_SANBYAKU_Q, HAI_SANBYAKU, GOHYAKU_EN, HYAKU_DOUZO, IIE_HAPPYAKU,
                        KORE_NIHYAKU_Q, KYUUBAN_KU, JUUBAN_ONEGAI, SORE_JUUBAN, IIE_GOBAN]),
    lambda: sesi(new=[sen],
                 sents=[SEN_EN, NISEN_EN, KORE_SANZEN, SEN_DOUZO, SORE_GOSEN_Q, IIE_SEN, GOHYAKU_EN, NANABAN_ONEGAI,
                        KORE_NOT_KYUU, HAI_HACHIBAN],
                 tasks=[T_PAY_100, T_NOT_300, T_PAY_1000]),
)

# ---------- Paw 4: praktik, nomor loker ----------
nanban = word('nanban', 'なんばん', meaning='nomor berapa', english='what number', pos='n')
rokkaa = word('rokkaa', 'ロッカー', meaning='loker', english='locker', emoji='🔐', pos='n')

NANBAN_Q = S('なんばんですか。', 'Nomor berapa?', 'What number is it?', [KA])
SUMI_NANBAN = S('すみません、なんばんですか。', 'Permisi, nomor berapa?', 'Excuse me, what number is it?', [KA])
SORE_NANBAN = S('それはなんばんですか。', 'Itu nomor berapa?', 'What number is that?', [KORE, WD, KA])
KORE_NANABAN = S('これはななばんです。', 'Ini adalah nomor tujuh.', 'This is number seven.', [KORE, WD])
ROKKAA_NANBAN = S('ロッカーはなんばんですか。', 'Lokernya nomor berapa?', "What number is the locker?", [WD, KA])
ROKKAA_SANBAN = S('ロッカーはさんばんです。', 'Lokernya nomor tiga.', 'The locker is number three.', [WD])
ROKKAA_JUU = S('ロッカーはじゅうばんです。', 'Lokernya nomor sepuluh.', 'The locker is number ten.', [WD])
ROKKAA_Q = S('これはロッカーですか。', 'Apakah ini loker?', 'Is this a locker?', [KORE, WD, KA])
for _x in (SORE_NANBAN, KORE_NANABAN, ROKKAA_Q):
    _x.why = WHY_KORE

P_ASK_NO = SC('Petugas memberimu tiket, tapi nomornya tidak kelihatan. Kamu bertanya ...',
              "The attendant gives you a ticket, but you can't see the number. You ask ...",
              SUMI_NANBAN, [SORE_SANBAN, NANABAN_ONEGAI])
P_SEVEN = R('Petugas menunjuk tiketmu dan bertanya:', 'The attendant points at your ticket and asks:',
            SORE_NANBAN, KORE_NANABAN, [ROKUBAN_KU, SOU_KA])
P_AGAIN = SC('Petugas menyebut nomor lokermu terlalu cepat. Minta dia mengulang sekali lagi ...',
             'The attendant says your locker number too fast. Ask them to repeat it once more ...', MOUICHIDO, [WAKARIMASHITA, NANBAN_Q])
P_LOCKER_Q = SC('Di pemandian air panas, kamu mau tahu nomor lokermu. Kamu bertanya ...',
                "At the hot spring, you want to know your locker number. You ask ...",
                ROKKAA_NANBAN, [ROKKAA_SANBAN, ROKKAA_Q])
P_LOCKER_A = R('Kamu memegang kunci loker nomor tiga. Temanmu bertanya:', "You're holding the key for locker three. Your friend asks:",
               ROKKAA_NANBAN, ROKKAA_SANBAN, [IIE_SANBAN, SORE_SANBAN])
P_COINS = R('Loker itu butuh koin seratus yen. Temanmu bertanya:', 'The locker takes a 100 yen coin. Your friend asks:',
            S('ロッカーはひゃくえんですか。', 'Apakah lokernya seratus yen?', 'Is the locker 100 yen?', [WD, YEN, KA]),
            S('はい、ひゃくえんです。', 'Ya, seratus yen.', "Yes, it's 100 yen.", [YEN],
              context=('Jawaban untuk "Apakah lokernya seratus yen?"', 'Answer to "Is the locker 100 yen?"')),
            [IIE_SEN, HAI_ICHI])

lesson(
    lambda: sesi(new=[nanban],
                 sents=[NANBAN_Q, SUMI_NANBAN, SORE_NANBAN, KORE_NANABAN, IIE_KYUUBAN, GOHYAKU_EN],
                 tasks=[P_ASK_NO, P_SEVEN, P_AGAIN, T_SET_TWO, T_PAY_100, T_SEVEN]),
    lambda: sesi(new=[rokkaa],
                 sents=[ROKKAA_NANBAN, ROKKAA_SANBAN, ROKKAA_JUU, ROKKAA_Q, NISEN_EN, YONBAN_KU],
                 tasks=[P_LOCKER_Q, P_LOCKER_A, P_COINS, T_NOT_TEN, T_PAY_1000, T_WRONG_NO]),
)
end_unit()

# =====================================================================================================
unit('f-u8', 17, 'Belanja', 'Shopping',
     'Menanyakan harga dan memilih barang yang mau dibeli',
     'Ask prices and pick what you want to buy', [
         ('Menanyakan harga', 'Ask the price', 'pola'),
         ('Bilang mahal dan murah', 'Say expensive or cheap', 'pola'),
         ('Memilih yang ini atau itu', 'Choose this one or that one', 'pola'),
         ('Praktik: di pasar buah', 'Practice: at the fruit market', 'cerita'),
     ])

IKURA = pattern('ikura', 'Nはいくらですか', 'N berapa harganya?', 'How much is N?', 'これはいくらですか')
KONO = pattern('kono', 'この・その・あの + N', 'N ini, N itu', 'this N, that N', 'このケーキ')
KAKA = pattern('ka-ka', 'N1ですか、N2ですか', 'N1 atau N2?', 'N1 or N2?', 'これですか、それですか')

# ---------- Paw 1: menanyakan harga ----------
ikura = word('ikura', 'いくら', pos='n')
zenbude = word('zenbude', 'ぜんぶで', meaning='semuanya (jumlahnya)', english='all together, in total', pos='adv')

KORE_IKURA = S('これはいくらですか。', 'Ini berapa harganya?', 'How much is this?', [KORE, WD, IKURA])
SORE_IKURA = S('それはいくらですか。', 'Itu berapa harganya?', 'How much is that?', [KORE, WD, IKURA])
SUMI_KORE_IKURA = S('すみません、これはいくらですか。', 'Permisi, ini berapa harganya?', 'Excuse me, how much is this?',
                    [KORE, WD, IKURA])
KEEKI_IKURA = S('ケーキはいくらですか。', 'Kuenya berapa harganya?', 'How much is the cake?', [WD, IKURA])
KOOHII_IKURA = S('コーヒーはいくらですか。', 'Kopinya berapa harganya?', 'How much is the coffee?', [WD, IKURA])
IKURA_Q = S('いくらですか。', 'Berapa harganya?', 'How much is it?', [IKURA])
KORE_YONHYAKU = S('これはよんひゃくえんです。', 'Ini harganya empat ratus yen.', 'This is 400 yen.', [KORE, WD, YEN])
RAAMEN_HAPPYAKU = S('ラーメンははっぴゃくえんです。', 'Ramennya delapan ratus yen.', 'The ramen is 800 yen.', [WD, YEN])
ZENBU_IKURA = S('ぜんぶでいくらですか。', 'Semuanya berapa?', 'How much is it all together?', [IKURA])
ZENBU_SEN = S('ぜんぶでせんえんです。', 'Semuanya seribu yen.', "It's 1,000 yen all together.", [YEN])
ZENBU_NISEN = S('ぜんぶでにせんごひゃくえんです。', 'Semuanya dua ribu lima ratus yen.', "It's 2,500 yen in total.", [YEN])
SUMI_ZENBU = S('すみません、ぜんぶでいくらですか。', 'Permisi, semuanya berapa?', 'Excuse me, how much is it all together?',
               [IKURA])
for _x in (KORE_IKURA, SORE_IKURA, SUMI_KORE_IKURA, KORE_YONHYAKU):
    _x.why = WHY_KORE

CARD_IKURA = card('N はいくらですか',
                  'いくら artinya "berapa (harga)". Tanya harga dengan N はいくらですか. Jawabannya 〜えんです.',
                  'いくら means "how much". Ask the price with N はいくらですか. The answer is 〜えんです.',
                  [KORE_IKURA, KORE_YONHYAKU])

T_PRICE = SC('Kue di etalase tak ada label harga. Tanyakan:',
             "You see a cake in the display, but there's no price tag. You ask the clerk ...",
             KEEKI_IKURA, [KORE_YONHYAKU, KORE_NAN])
T_TOTAL = SC('Kamu membeli tiga barang. Kamu ingin tahu totalnya. Kamu bertanya ...',
             'You are buying three things. You want to know the total. You ask ...',
             SUMI_ZENBU, [ZENBU_SEN, SUMI_KORE_IKURA])
T_ANSWER_PRICE = R('Kamu menjaga stan kue. Kuenya empat ratus yen. Pembeli bertanya:',
                   "You're running a cake stand. The cakes are 400 yen. A customer asks:",
                   SORE_IKURA, KORE_YONHYAKU, [ZENBU_SEN, HAI_DOUZO])

lesson(
    lambda: sesi(new=[ikura], card=CARD_IKURA,
                 sents=[KORE_IKURA, SORE_IKURA, SUMI_KORE_IKURA, KEEKI_IKURA, KOOHII_IKURA, IKURA_Q, KORE_YONHYAKU,
                        RAAMEN_HAPPYAKU, GOHYAKU_EN, SEN_DOUZO, IIE_SEN, HYAKU_DOUZO]),
    lambda: sesi(new=[zenbude],
                 sents=[ZENBU_IKURA, ZENBU_SEN, ZENBU_NISEN, SUMI_ZENBU, RAAMEN_HAPPYAKU, KOOHII_IKURA],
                 tasks=[T_PRICE, T_TOTAL, T_ANSWER_PRICE]),
)

# ---------- Paw 2: mahal dan murah ----------
takai = adj_i('takai', 'たかい', meaning='mahal', english='expensive')
yasui = adj_i('yasui', 'やすい', meaning='murah', english='cheap')
ii = adj_i('ii', 'いい', meaning='bagus, baik', english='good')

TAKAI = S('たかいです。', 'Mahal.', "It's expensive.")
KORE_TAKAI = S('これはたかいです。', 'Ini mahal.', 'This is expensive.', [KORE, WD])
SORE_YASUI = S('それはやすいです。', 'Itu murah.', "That's cheap.", [KORE, WD])
TAKAI_Q = S('たかいですか。', 'Apakah mahal?', 'Is it expensive?', [KA])
IIE_YASUI = S('いいえ、やすいです。', 'Tidak, murah.', "No, it's cheap.")
KEEKI_YASUI = S('ケーキはやすいです。', 'Kuenya murah.', 'The cake is cheap.', [WD])
RAAMEN_TAKAI_Q = S('ラーメンはたかいですか。', 'Apakah ramennya mahal?', 'Is the ramen expensive?', [WD, KA])
KOOHII_TAKAI = S('コーヒーはたかいです。', 'Kopinya mahal.', 'The coffee is expensive.', [WD])
KORE_NOT_TAKAI = S('これはたかくないです。', 'Ini tidak mahal.', "This isn't expensive.", [KORE, WD])
II_DESU = S('いいです。', 'Bagus.', "It's good.")
KORE_II = S('これはいいです。', 'Ini bagus.', 'This one is good.', [KORE, WD])
SORE_II_Q = S('それはいいですか。', 'Apakah itu bagus?', 'Is that one good?', [KORE, WD, KA])
YASUI_II = S('やすいです。いいです。', 'Murah. Bagus.', "It's cheap. Nice.")
HAI_II = S('はい、いいです。', 'Ya, bagus.', "Yes, it's good.")
for _x in (KORE_TAKAI, SORE_YASUI, KORE_NOT_TAKAI, KORE_II, SORE_II_Q):
    _x.why = WHY_KORE

T_TOO_PRICEY = SC('Harga tas itu sepuluh ribu yen. Menurutmu mahal. Kamu bilang ke temanmu ...',
                  'The bag costs 10,000 yen. You think that is expensive. You tell your friend ...',
                  KORE_TAKAI, [SORE_YASUI, KORE_II])
T_CHEAP_Q = R('Temanmu bertanya tentang ramen di kedai itu. Harganya cuma lima ratus yen:',
              'Your friend asks about the ramen at that stall. It only costs 500 yen:',
              RAAMEN_TAKAI_Q, IIE_YASUI, [HAI_SOU, KOOHII_TAKAI])
T_LIKE_IT = R('Kamu mencoba sepatu. Penjual bertanya. Kamu suka:', 'You try on shoes. The clerk asks. You like them:',
              SORE_II_Q, HAI_II, [IIE_YASUI, TAKAI_Q])

lesson(
    lambda: sesi(new=[takai, yasui],
                 sents=[TAKAI, KORE_TAKAI, SORE_YASUI, TAKAI_Q, IIE_YASUI, KEEKI_YASUI, RAAMEN_TAKAI_Q, KOOHII_TAKAI]),
    lambda: sesi(new=[ii],
                 sents=[II_DESU, KORE_II, SORE_II_Q, YASUI_II, HAI_II, KEEKI_YASUI],
                 tasks=[T_TOO_PRICEY, T_CHEAP_Q, T_LIKE_IT]),
)

# ---------- Paw 3: memilih yang ini atau itu ----------
kono = word('kono', 'この', pos='det')
sono = word('sono', 'その', pos='det')
ano = word('ano', 'あの', pos='det')

KONO_KEEKI_IKURA = S('このケーキはいくらですか。', 'Kue ini berapa harganya?', 'How much is this cake?', [KONO, WD, IKURA])
SONO_KOOHII_KU = S('そのコーヒーをください。', 'Saya minta kopi itu.', "I'd like that coffee.", [KONO, KU])
KONO_RAAMEN_OISHII = S('このラーメンはおいしいです。', 'Ramen ini enak.', 'This ramen is tasty.', [KONO, WD])
SONO_KEEKI_YASUI = S('そのケーキはやすいです。', 'Kue itu murah.', 'That cake is cheap.', [KONO, WD])
KONO_OCHA_TAKAI_Q = S('このおちゃはたかいですか。', 'Apakah teh ini mahal?', 'Is this tea expensive?', [KONO, WD, KA])
SONO_JUUSU_II = S('そのジュースはいいです。', 'Jus itu bagus.', 'That juice is good.', [KONO, WD])
KONO_KU = S('このケーキをください。', 'Saya minta kue ini.', "I'd like this cake.", [KONO, KU])
ANO_KEEKI_IKURA = S('あのケーキはいくらですか。', 'Kue yang di sana itu berapa harganya?', 'How much is that cake over there?',
                    [KONO, WD, IKURA])
ANO_KEEKI_KU = S('あのケーキをください。', 'Saya minta kue yang di sana itu.', "I'd like that cake over there.", [KONO, KU])
KORE_SORE_Q = S('これですか、それですか。', 'Yang ini atau yang itu?', 'This one or that one?', [KORE, KAKA])
KORE_DESU = S('これです。', 'Yang ini.', 'This one.', [KORE],
              context=('Jawaban untuk "Yang ini atau yang itu?"', 'Answer to "This one or that one?"'))
OCHA_KOOHII_Q = S('おちゃですか、コーヒーですか。', 'Teh atau kopi?', 'Tea or coffee?', [KAKA])
KOOHII_DESU = S('コーヒーです。', 'Kopi.', 'Coffee.',
                context=('Jawaban untuk "Teh atau kopi?"', 'Answer to "Tea or coffee?"'))
ANO_RAAMEN_TAKAI = S('あのラーメンはたかいです。', 'Ramen yang di sana itu mahal.', 'That ramen over there is expensive.',
                     [KONO, WD])
WHY_KONO = ('この, その, dan あの selalu diikuti benda: このケーキ. この dekat kamu, その dekat lawan bicara, '
            'あの jauh dari keduanya.',
            'この, その, and あの always come before a noun: このケーキ. この is near you, その is near the other '
            'person, あの is far from both.')
en(*WHY_KONO)
for _x in (KONO_KEEKI_IKURA, SONO_KOOHII_KU, KONO_RAAMEN_OISHII, SONO_KEEKI_YASUI, KONO_OCHA_TAKAI_Q, SONO_JUUSU_II,
           KONO_KU, ANO_KEEKI_IKURA, ANO_KEEKI_KU, ANO_RAAMEN_TAKAI):
    _x.why = WHY_KONO
KORE_SORE_Q.why = KORE_DESU.why = WHY_KORE

CARD_KONO = card('この・その + N',
                 'この dan その selalu diikuti benda: このケーキ (kue ini), そのコーヒー (kopi itu). これ dan それ '
                 'berdiri sendiri.',
                 'この and その always come before a noun: このケーキ (this cake), そのコーヒー (that coffee). これ and '
                 'それ stand alone.',
                 [KONO_KEEKI_IKURA, SONO_KOOHII_KU])
CARD_KAKA = card('N1ですか、N2ですか',
                 'Untuk menawarkan pilihan, ulang ですか: おちゃですか、コーヒーですか (teh atau kopi?).',
                 'To offer a choice, repeat ですか: おちゃですか、コーヒーですか (tea or coffee?).',
                 [OCHA_KOOHII_Q, KORE_SORE_Q])

T_THIS_CAKE = SC('Kamu menunjuk kue di depanmu. Kamu mau membelinya. Kamu bilang ...',
                 'You point at the cake right in front of you. You want to buy it. You say ...',
                 KONO_KU, [KONO_KEEKI_IKURA, SONO_KEEKI_YASUI])
T_FAR_CAKE = SC('Kue yang kamu mau ada jauh di rak belakang. Kamu bertanya harganya ...',
                'The cake you want is far away on the back shelf. You ask the price ...',
                ANO_KEEKI_IKURA, [KONO_KEEKI_IKURA, ANO_KEEKI_KU])
T_CHOICE = R('Bu Yamada bertanya. Kamu mau kopi:', 'Ms. Yamada asks. You want coffee:',
             OCHA_KOOHII_Q, KOOHII_DESU, [HAI_SOU, SOU_KA])
T_WHICH = R('Penjual memegang dua kue dan bertanya. Kamu mau yang dia pegang di tangan kanan, yang dekat kamu:',
            'The clerk holds up two cakes and asks. You want the one in their right hand, nearer to you:',
            KORE_SORE_Q, S('それです。', 'Yang itu.', 'That one.', [KORE],
                           context=('Jawaban untuk "Yang ini atau yang itu?"', 'Answer to "This one or that one?"')),
            [HAI_SOU, IIE_CHIGAU])

lesson(
    lambda: sesi(new=[kono, sono], card=CARD_KONO,
                 sents=[KONO_KEEKI_IKURA, SONO_KOOHII_KU, KONO_RAAMEN_OISHII, SONO_KEEKI_YASUI, KONO_OCHA_TAKAI_Q,
                        SONO_JUUSU_II, KONO_KU, KORE_TAKAI, II_DESU]),
    lambda: sesi(new=[ano], card=CARD_KAKA,
                 sents=[ANO_KEEKI_IKURA, ANO_KEEKI_KU, KORE_SORE_Q, KORE_DESU, OCHA_KOOHII_Q, KOOHII_DESU,
                        ANO_RAAMEN_TAKAI],
                 tasks=[T_THIS_CAKE, T_FAR_CAKE, T_CHOICE, T_WHICH]),
)

# ---------- Paw 4: praktik, di pasar buah ----------
ringo = word('ringo', 'りんご', pos='n')
mikan = word('mikan', 'みかん', pos='n')

RINGO_IKURA = S('りんごはいくらですか。', 'Apelnya berapa harganya?', 'How much are the apples?', [WD, IKURA])
KONO_RINGO_KU = S('このりんごをください。', 'Saya minta apel ini.', "I'd like these apples.", [KONO, KU])
RINGO_HYAKU = S('りんごはひゃくえんです。', 'Apelnya seratus yen.', 'The apples are 100 yen.', [WD, YEN])
RINGO_YASUI = S('このりんごはやすいです。', 'Apel ini murah.', 'These apples are cheap.', [KONO, WD])
MIKAN_IKURA = S('みかんはいくらですか。', 'Jeruknya berapa harganya?', 'How much are the mandarins?', [WD, IKURA])
ANO_MIKAN_KU = S('あのみかんをください。', 'Saya minta jeruk yang di sana itu.', "I'd like those mandarins over there.",
                 [KONO, KU])
MIKAN_OISHII = S('このみかんはおいしいです。', 'Jeruk ini enak.', 'These mandarins are tasty.', [KONO, WD])
RINGO_MIKAN_Q = S('りんごですか、みかんですか。', 'Apel atau jeruk?', 'Apples or mandarins?', [KAKA])
MIKAN_DESU = S('みかんです。', 'Jeruk.', 'Mandarins.',
               context=('Jawaban untuk "Apel atau jeruk?"', 'Answer to "Apples or mandarins?"'))
for _x in (KONO_RINGO_KU, RINGO_YASUI, ANO_MIKAN_KU, MIKAN_OISHII):
    _x.why = WHY_KONO

P_WELCOME = R('Kamu sampai di kios buah. Penjual bilang:', 'You reach a fruit stall. The seller says:',
              IRASSHAI, RINGO_IKURA, [ZENBU_SEN, KORE_DESU])
P_BUY_APPLE = SC('Apel di depanmu murah dan segar. Kamu bilang ...', 'The apples in front of you are cheap and fresh. You say ...',
                 KONO_RINGO_KU, [RINGO_IKURA, RINGO_HYAKU])
P_TOTAL = SC('Kamu membeli apel dan jeruk. Kamu menanyakan totalnya ...', 'You are buying apples and mandarins. You ask for the total ...',
             ZENBU_IKURA, [ZENBU_SEN, RINGO_IKURA])
P_PAY = R('Penjual bilang:', 'The seller says:', ZENBU_SEN, SEN_DOUZO, [HYAKU_DOUZO, RINGO_HYAKU])
P_PICK = R('Penjual bertanya. Kamu mau jeruk:', 'The seller asks. You want mandarins:', RINGO_MIKAN_Q, MIKAN_DESU,
           [HAI_SOU, IIE_YASUI])
P_FAR = SC('Jeruk yang kamu mau ada jauh di belakang kios. Kamu bilang ...', 'The mandarins you want are far back in the stall. You say ...',
           ANO_MIKAN_KU, [MIKAN_OISHII, MIKAN_IKURA])
P_THANKS = SC('Penjual memberimu satu jeruk gratis. Kamu bilang ...', 'The seller gives you a free mandarin. You say ...',
              DOUMO_ARIGATOU, [HAI_DOUZO, IRASSHAI])
P_TASTE = R('Penjual memberimu jeruk untuk dicoba, lalu bertanya. Jeruknya enak:',
            'The seller lets you try a mandarin, then asks. It tastes good:',
            OISHII_Q, MIKAN_OISHII, [MIKAN_IKURA, TAKAI_Q])

lesson(
    lambda: sesi(new=[ringo],
                 sents=[RINGO_IKURA, KONO_RINGO_KU, RINGO_HYAKU, RINGO_YASUI, ZENBU_NISEN, SONO_KEEKI_YASUI],
                 tasks=[P_WELCOME, P_BUY_APPLE, P_TOTAL, P_PAY, T_PRICE, T_TOO_PRICEY]),
    lambda: sesi(new=[mikan],
                 sents=[MIKAN_IKURA, ANO_MIKAN_KU, MIKAN_OISHII, RINGO_MIKAN_Q, MIKAN_DESU, KONO_KU],
                 tasks=[P_PICK, P_FAR, P_THANKS, P_TASTE, T_CHOICE, T_CHEAP_Q]),
)
end_unit()

stage_exam(17)
checkpoint(17)
