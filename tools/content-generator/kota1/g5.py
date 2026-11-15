# Kota 1 (Fukuoka) baru, Tahap 5 "Barang dan Orang": Unit 9 (barang bawaan) dan Unit 10 (keluarga dan teman).
from core import *
from g1 import (SAN, KA, HAI_SOU, SOU_KA, IIE_CHIGAU, SUMIMASEN, ARIGATOU_S, DOUMO_ARIGATOU, DOUITASHI, MOUICHIDO,
                WAKARIMASHITA, DAIJOUBU, HAI_KIM, MATANE)
from g2 import WD, JA, MO, JIN, HAJIME, KOCHIRA_T, KOCHIRA_K, T_SENSEI, W_GAKUSEI, K_KANKOKU
from g3 import KU, KORE, WHY_KORE, DOUZO, HAI_DOUZO, KORE_NAN, SORE_NAN, SUMI_KORE_NAN
from g4 import IKURA, KONO, KAKA, WHY_KONO, YEN, KORE_IKURA, KORE_TAKAI, SORE_YASUI, NANBAN_Q

stage(31, 'Barang dan Orang', 'Things and People',
      'Menyebut barang bawaanmu, bertanya punya siapa, dan bercerita tentang keluarga dan teman.',
      'Name the things you carry, ask whose things are, and talk about your family and friends.',
      'penjaga-barang')

NO = pattern('no', 'N1のN2', 'N2 milik N1', "N1's N2", 'わたしのかさ')
NOMONO = pattern('no-mono', 'Nの', 'punya N', "N's (one)", 'わたしのです')

WHY_ARE = ('これ dekat kamu, それ dekat lawan bicara, あれ jauh dari kalian berdua.',
           'これ is near you, それ is near the other person, あれ is far from both of you.')
en(*WHY_ARE)
WHY_NO = ('の menghubungkan pemilik dan barangnya: わたしのかさ (payung saya). Pemilik ditulis dulu.',
          'の links the owner and the thing: わたしのかさ (my umbrella). The owner comes first.')
en(*WHY_NO)
WHY_NOMONO = ('Kalau barangnya sudah jelas, cukup わたしの (punya saya) tanpa nama barangnya.',
              'When the thing is already clear, just say わたしの (mine) without naming it.')
en(*WHY_NOMONO)


def why(w, *sents):
    for x in sents:
        x.why = w


# =====================================================================================================
unit('f-u9', 31, 'Barang Bawaanku', 'My Things',
     'Menyebut barang bawaan dan menanyakan punya siapa',
     'Name the things you carry and ask whose they are', [
         ('Menunjuk ini, itu, dan yang di sana', 'Point at this, that, and that over there', 'pola'),
         ('Menyebut isi tas', "Say what's in your bag", 'pola'),
         ('Bertanya punya siapa', 'Ask whose it is', 'pola'),
         ('Praktik: payung ketinggalan', 'Practice: the forgotten umbrella', 'cerita'),
     ])
collect('くつ', '👟', 'sepatu', 'shoes')
collect('とけい', '⌚', 'jam', 'watch, clock')
collect('めがね', '👓', 'kacamata', 'glasses')
collect('ぼうし', '🧢', 'topi', 'hat, cap')

# ---------- Paw 1: ini, itu, dan yang di sana ----------
are = word('are', 'あれ')
kasa = word('kasa', 'かさ')
kaban = word('kaban', 'かばん')
hon = word('hon', 'ほん')

ARE_NAN = S('あれはなんですか。', 'Yang di sana itu apa?', 'What is that over there?', [KORE, WD, KA])
SUMI_ARE_NAN = S('すみません、あれはなんですか。', 'Permisi, yang di sana itu apa?', 'Excuse me, what is that over there?',
                 [KORE, WD, KA])
ARE_KASA = S('あれはかさです。', 'Yang di sana itu adalah payung.', "That over there is an umbrella.", [KORE, WD])
KORE_KASA_Q = S('これはかさですか。', 'Apakah ini payung?', 'Is this an umbrella?', [KORE, WD, KA])
HAI_KASA = S('はい、かさです。', 'Ya, payung.', "Yes, it's an umbrella.",
             context=('Jawaban untuk "Apakah ini payung?"', 'Answer to "Is this an umbrella?"'))
ARE_KASA_Q = S('あれはかさですか。', 'Apakah yang di sana itu payung?', 'Is that over there an umbrella?', [KORE, WD, KA])
SORE_NOT_KASA = S('それはかさじゃないです。', 'Itu bukan payung.', "That isn't an umbrella.", [KORE, WD, JA])
KASA_KU = S('かさをください。', 'Saya minta payung.', "I'd like an umbrella.", [KU])
KORE_ARE_Q = S('これですか、あれですか。', 'Yang ini atau yang di sana itu?', 'This one or that one over there?', [KORE, KAKA])
ARE_DESU = S('あれです。', 'Yang di sana itu.', 'That one over there.', [KORE],
             context=('Jawaban untuk "Yang ini atau yang di sana itu?"', 'Answer to "This one or that one over there?"'))
why(WHY_ARE, ARE_NAN, SUMI_ARE_NAN, ARE_KASA, KORE_KASA_Q, ARE_KASA_Q, SORE_NOT_KASA, KORE_ARE_Q, ARE_DESU)

KORE_KABAN = S('これはかばんです。', 'Ini adalah tas.', 'This is a bag.', [KORE, WD])
SORE_HON_Q = S('それはほんですか。', 'Apakah itu buku?', 'Is that a book?', [KORE, WD, KA])
HAI_HON = S('はい、ほんです。', 'Ya, buku.', "Yes, it's a book.",
            context=('Jawaban untuk "Apakah itu buku?"', 'Answer to "Is that a book?"'))
ARE_KABAN_Q = S('あれはかばんですか。', 'Apakah yang di sana itu tas?', 'Is that over there a bag?', [KORE, WD, KA])
IIE_KABAN = S('いいえ、かばんです。', 'Bukan, tas.', "No, it's a bag.",
              context=('Jawaban untuk "Apakah itu buku?"', 'Answer to "Is that a book?"'))
KONO_KABAN_IKURA = S('このかばんはいくらですか。', 'Tas ini berapa harganya?', 'How much is this bag?', [KONO, WD, IKURA])
SONO_HON_KU = S('そのほんをください。', 'Saya minta buku itu.', "I'd like that book.", [KONO, KU])
ANO_KABAN_TAKAI = S('あのかばんはたかいです。', 'Tas yang di sana itu mahal.', 'That bag over there is expensive.',
                    [KONO, WD])
KONO_HON_YASUI = S('このほんはやすいです。', 'Buku ini murah.', 'This book is cheap.', [KONO, WD])
ARE_HON = S('あれはほんです。', 'Yang di sana itu adalah buku.', 'That over there is a book.', [KORE, WD])
why(WHY_ARE, KORE_KABAN, SORE_HON_Q, ARE_KABAN_Q, ARE_HON)
why(WHY_KONO, KONO_KABAN_IKURA, SONO_HON_KU, ANO_KABAN_TAKAI, KONO_HON_YASUI)

CARD_ARE = card('これ・それ・あれ',
                'あれ untuk benda yang jauh dari kamu dan lawan bicara. あれはかさです: yang di sana itu adalah '
                'payung.',
                'あれ is for things far from both you and the other person. あれはかさです: that over there is '
                'an umbrella.',
                [ARE_NAN, ARE_KASA])

T_FAR_THING = SC('Di ujung jalan ada benda besar berwarna merah. Kamu bertanya ke orang di sebelahmu ...',
                 "There's a big red thing at the end of the street. You ask the person next to you ...",
                 SUMI_ARE_NAN, [KORE_NAN, ARE_KASA])
T_RAIN = SC('Tiba-tiba hujan. Kamu masuk ke toko dan bilang ke penjual ...',
            'It suddenly starts raining. You walk into a shop and tell the clerk ...',
            KASA_KU, [KORE_KASA_Q, ARE_KASA])
T_FAR_KASA = R('Temanmu menunjuk benda panjang di pojok ruangan, jauh dari kalian. Itu payung:',
               'Your friend points at a long thing in the far corner of the room. It is an umbrella:',
               ARE_NAN, ARE_KASA, [KORE_KABAN, SOU_KA])
T_BOOK = R('Temanmu menunjuk buku di tanganmu dan bertanya:', 'Your friend points at the book in your hand and asks:',
           S('それはなんですか。', 'Itu apa?', 'What is that?', [KORE, WD, KA]),
           S('これはほんです。', 'Ini adalah buku.', 'This is a book.', [KORE, WD]), [ARE_HON, HAI_HON])
T_BAG_PRICE = SC('Kamu memegang tas di toko dan ingin tahu harganya. Kamu bertanya ...',
                 "You're holding a bag in a shop and want to know the price. You ask ...",
                 KONO_KABAN_IKURA, [ANO_KABAN_TAKAI, KORE_KABAN])

lesson(
    lambda: sesi(new=[are, kasa], card=CARD_ARE,
                 sents=[ARE_NAN, SUMI_ARE_NAN, ARE_KASA, KORE_KASA_Q, HAI_KASA, ARE_KASA_Q, SORE_NOT_KASA, KASA_KU,
                        KORE_ARE_Q, ARE_DESU]),
    lambda: sesi(new=[kaban, hon],
                 sents=[KORE_KABAN, SORE_HON_Q, HAI_HON, ARE_KABAN_Q, IIE_KABAN, KONO_KABAN_IKURA, SONO_HON_KU,
                        ANO_KABAN_TAKAI, KONO_HON_YASUI, ARE_HON],
                 tasks=[T_FAR_THING, T_RAIN, T_FAR_KASA, T_BOOK, T_BAG_PRICE]),
)

# ---------- Paw 2: isi tas ----------
saifu = word('saifu', 'さいふ')
kagi = word('kagi', 'かぎ')
keitai = word('keitai', 'ケータイ')

KORE_SAIFU = S('これはさいふです。', 'Ini adalah dompet.', 'This is a wallet.', [KORE, WD])
SORE_SAIFU_Q = S('それはさいふですか。', 'Apakah itu dompet?', 'Is that a wallet?', [KORE, WD, KA])
HAI_SAIFU = S('はい、さいふです。', 'Ya, dompet.', "Yes, it's a wallet.",
              context=('Jawaban untuk "Apakah itu dompet?"', 'Answer to "Is that a wallet?"'))
KAGI_ONEGAI = S('かぎ、おねがいします。', 'Tolong kuncinya.', 'The key, please.')
KAGI_ARIGATOU = S('かぎ、ありがとうございます。', 'Terima kasih untuk kuncinya.', 'Thank you for the key.')
KORE_KAGI_Q = S('これはかぎですか。', 'Apakah ini kunci?', 'Is this a key?', [KORE, WD, KA])
IIE_SAIFU = S('いいえ、さいふです。', 'Bukan, dompet.', "No, it's a wallet.",
              context=('Jawaban untuk "Apakah ini kunci?"', 'Answer to "Is this a key?"'))
SONO_KAGI_NANBAN = S('そのかぎはなんばんですか。', 'Kunci itu nomor berapa?', 'What number is that key?', [KONO, WD, KA])
KAGI_SANBAN = S('かぎはさんばんです。', 'Kuncinya nomor tiga.', 'The key is number three.', [WD])
KONO_SAIFU_YASUI = S('このさいふはやすいです。', 'Dompet ini murah.', 'This wallet is cheap.', [KONO, WD])
KAGI_DOUZO = S('かぎ、どうぞ。', 'Silakan, kuncinya.', "Here's your key.")
why(WHY_KORE, KORE_SAIFU, SORE_SAIFU_Q, KORE_KAGI_Q)
why(WHY_KONO, SONO_KAGI_NANBAN, KONO_SAIFU_YASUI)

KORE_KEITAI_Q = S('これはケータイですか。', 'Apakah ini HP?', 'Is this a phone?', [KORE, WD, KA])
HAI_KEITAI = S('はい、ケータイです。', 'Ya, HP.', "Yes, it's a phone.",
               context=('Jawaban untuk "Apakah ini HP?"', 'Answer to "Is this a phone?"'))
KONO_KEITAI_TAKAI = S('このケータイはたかいです。', 'HP ini mahal.', 'This phone is expensive.', [KONO, WD])
KEITAI_IKURA = S('すみません、このケータイはいくらですか。', 'Permisi, HP ini berapa harganya?',
                 'Excuse me, how much is this phone?', [KONO, WD, IKURA])
ARE_KEITAI_Q = S('あれはケータイですか。', 'Apakah yang di sana itu HP?', 'Is that over there a phone?', [KORE, WD, KA])
IIE_KAGI = S('いいえ、かぎです。', 'Bukan, kunci.', "No, it's a key.",
             context=('Jawaban untuk "Apakah yang di sana itu HP?"', 'Answer to "Is that over there a phone?"'))
SORE_NOT_KEITAI = S('それはケータイじゃないです。', 'Itu bukan HP.', "That isn't a phone.", [KORE, WD, JA])
KEITAI_DAIJOUBU = S('ケータイはだいじょうぶです。', 'HP-nya tidak apa-apa.', 'The phone is fine.', [WD])
why(WHY_ARE, KORE_KEITAI_Q, ARE_KEITAI_Q, SORE_NOT_KEITAI)
why(WHY_KONO, KONO_KEITAI_TAKAI, KEITAI_IKURA)

T_HOTEL_KEY = SC('Petugas hotel menyerahkan kunci kamarmu. Kamu bilang ...',
                 'The hotel clerk hands you your room key. You say ...',
                 KAGI_ARIGATOU, [KAGI_ONEGAI, KORE_KAGI_Q])
T_ASK_KEY = SC('Kamu kembali ke hotel dan mau mengambil kunci kamarmu di meja depan. Kamu bilang ...',
               'You come back to the hotel and want your room key from the front desk. You say ...',
               KAGI_ONEGAI, [KAGI_ARIGATOU, KAGI_DOUZO])
T_KEY_NO = R('Kamu memegang kunci loker nomor tiga. Petugas menunjuknya dan bertanya:',
             "You're holding the key to locker three. The attendant points at it and asks:",
             SONO_KAGI_NANBAN, S('さんばんです。', 'Nomor tiga.', "It's number three.",
                                 context=('Jawaban untuk "Kunci itu nomor berapa?"', 'Answer to "What number is that key?"')),
             [HAI_SOU, KAGI_DOUZO])
T_DROPPED = R('HP-mu jatuh. Temanmu memungutnya dan bertanya. Layarnya tidak retak:',
              "You drop your phone. Your friend picks it up and asks. The screen isn't cracked:",
              S('ケータイ、だいじょうぶですか。', 'HP-mu tidak apa-apa?', 'Is your phone okay?', [KA]),
              KEITAI_DAIJOUBU, [SORE_NOT_KEITAI, HAI_KEITAI])
T_WALLET = R('Temanmu menunjuk benda di tanganmu. Itu dompetmu:', 'Your friend points at the thing in your hand. It is your wallet:',
             SORE_SAIFU_Q, HAI_SAIFU, [IIE_KAGI, SOU_KA])

lesson(
    lambda: sesi(new=[saifu, kagi],
                 sents=[KORE_SAIFU, SORE_SAIFU_Q, HAI_SAIFU, KAGI_ONEGAI, KAGI_ARIGATOU, KORE_KAGI_Q, IIE_SAIFU,
                        SONO_KAGI_NANBAN, KAGI_SANBAN, KONO_SAIFU_YASUI, KAGI_DOUZO]),
    lambda: sesi(new=[keitai],
                 sents=[KORE_KEITAI_Q, HAI_KEITAI, KONO_KEITAI_TAKAI, KEITAI_IKURA, ARE_KEITAI_Q, IIE_KAGI,
                        SORE_NOT_KEITAI, KEITAI_DAIJOUBU, KORE_SAIFU],
                 tasks=[T_HOTEL_KEY, T_ASK_KEY, T_KEY_NO, T_DROPPED, T_WALLET]),
)

# ---------- Paw 3: punya siapa? ----------
dare = word('dare', 'だれ')

KORE_W_KASA = S('これはわたしのかさです。', 'Ini adalah payung saya.', 'This is my umbrella.', [KORE, WD, NO])
SORE_W_KABAN = S('それはわたしのかばんです。', 'Itu adalah tas saya.', "That's my bag.", [KORE, WD, NO])
KORE_DARE_KASA = S('これはだれのかさですか。', 'Ini payung siapa?', 'Whose umbrella is this?', [KORE, WD, NO, KA])
SORE_T_HON = S('それはたなかさんのほんです。', 'Itu adalah buku Pak Tanaka.', "That's Mr. Tanaka's book.",
               [KORE, WD, SAN, NO])
KORE_R_KEITAI_Q = S('これはリナさんのケータイですか。', 'Apakah ini HP Mbak Rina?', "Is this Rina's phone?",
                    [KORE, WD, SAN, NO, KA])
HAI_R_KEITAI = S('はい、リナさんのケータイです。', 'Ya, HP Mbak Rina.', "Yes, it's Rina's phone.", [SAN, NO],
                 context=('Jawaban untuk "Apakah ini HP Mbak Rina?"', 'Answer to "Is this Rina\'s phone?"'))
SORE_DARE_KAGI = S('それはだれのかぎですか。', 'Itu kunci siapa?', 'Whose key is that?', [KORE, WD, NO, KA])
ARE_Y_KASA = S('あれはやまださんのかさです。', 'Yang di sana itu adalah payung Bu Yamada.',
               "That over there is Ms. Yamada's umbrella.", [KORE, WD, SAN, NO])
W_SAIFU_Q = S('これはわたしのさいふですか。', 'Apakah ini dompet saya?', 'Is this my wallet?', [KORE, WD, NO, KA])
why(WHY_NO, KORE_W_KASA, SORE_W_KABAN, KORE_DARE_KASA, SORE_T_HON, KORE_R_KEITAI_Q, HAI_R_KEITAI, SORE_DARE_KAGI,
    ARE_Y_KASA, W_SAIFU_Q)

KORE_W = S('これはわたしのです。', 'Ini punya saya.', "This is mine.", [KORE, WD, NOMONO])
SORE_DARE = S('それはだれのですか。', 'Itu punya siapa?', 'Whose is that?', [KORE, WD, NOMONO, KA])
KONO_KASA_DARE = S('このかさはだれのですか。', 'Payung ini punya siapa?', 'Whose umbrella is this?',
                   [KONO, WD, NOMONO, KA])
SONO_KABAN_T = S('そのかばんはたなかさんのです。', 'Tas itu punya Pak Tanaka.', "That bag is Mr. Tanaka's.",
                 [KONO, WD, SAN, NOMONO])
ANO_KEITAI_R_Q = S('あのケータイはリナさんのですか。', 'Apakah HP yang di sana itu punya Mbak Rina?',
                   "Is that phone over there Rina's?", [KONO, WD, SAN, NOMONO, KA])
IIE_KIM_NO = S('いいえ、キムさんのです。', 'Bukan, punya Mas Kim.', "No, it's Kim's.", [SAN, NOMONO],
               context=('Jawaban untuk "Apakah HP yang di sana itu punya Mbak Rina?"', 'Answer to "Is that phone over there Rina\'s?"'))
W_NO_JA = S('わたしのじゃないです。', 'Bukan punya saya.', "It's not mine.", [NOMONO, JA])
W_NO_DESU = S('わたしのです。', 'Punya saya.', "It's mine.", [NOMONO],
              context=('Jawaban untuk "Itu punya siapa?"', 'Answer to "Whose is that?"'))
why(WHY_NOMONO, KORE_W, SORE_DARE, KONO_KASA_DARE, SONO_KABAN_T, ANO_KEITAI_R_Q, IIE_KIM_NO, W_NO_JA, W_NO_DESU)

CARD_NO = card('N1 の N2',
               'の menghubungkan pemilik dan barangnya: わたしのかさ (payung saya), たなかさんのほん (buku Pak Tanaka). '
               'Untuk bertanya: だれのかさですか (payung siapa?).',
               'の links an owner to a thing: わたしのかさ (my umbrella), たなかさんのほん (Mr. Tanaka\'s book). '
               'To ask: だれのかさですか (whose umbrella?).',
               [KORE_W_KASA, KORE_DARE_KASA])
CARD_NOMONO = card('N の (punya N)',
                   'Kalau barangnya sudah jelas, nama barangnya boleh dibuang: このかさはわたしのです (payung ini '
                   'punya saya).',
                   'When the thing is clear, drop its name: このかさはわたしのです (this umbrella is mine).',
                   [KORE_W, KONO_KASA_DARE], english_title="N の (N's)")

T_WHOSE_KASA = SC('Ada payung tertinggal di meja kafe. Kamu bertanya ke orang-orang di dekat situ ...',
                  'Someone left an umbrella on a café table. You ask the people nearby ...',
                  KONO_KASA_DARE, [KORE_W_KASA, ARE_KASA_Q])
T_MINE = R('Petugas mengangkat tas dan bertanya. Itu tasmu:', 'The staff member holds up a bag and asks. It is your bag:',
           SORE_DARE, W_NO_DESU, [W_NO_JA, SOU_KA])
T_NOT_MINE = R('Petugas menunjuk kunci di meja dan bertanya ke kamu. Itu bukan kuncimu:',
               "The staff member points at a key on the table and asks you. It isn't yours:",
               SORE_DARE_KAGI, W_NO_JA, [W_NO_DESU, HAI_SOU])
T_RINA_PHONE = SC('Kamu menemukan HP di kursi. Kamu menduga itu HP Mbak Rina. Kamu bertanya ke temanmu ...',
                  "You find a phone on a chair. You think it's Rina's. You ask your friend ...",
                  KORE_R_KEITAI_Q, [HAI_R_KEITAI, KORE_DARE_KASA])
T_TANAKA_BAG = R('Temanmu menunjuk tas di dekatnya. Itu tas Pak Tanaka:', "Your friend points at a bag next to them. It's Mr. Tanaka's:",
                 SORE_DARE, SONO_KABAN_T, [IIE_KIM_NO, KORE_W])

lesson(
    lambda: sesi(new=[dare], card=CARD_NO,
                 sents=[KORE_W_KASA, SORE_W_KABAN, KORE_DARE_KASA, SORE_T_HON, KORE_R_KEITAI_Q, HAI_R_KEITAI,
                        SORE_DARE_KAGI, ARE_Y_KASA, W_SAIFU_Q, KORE_SAIFU]),
    lambda: sesi(card=CARD_NOMONO,
                 sents=[KORE_W, SORE_DARE, KONO_KASA_DARE, SONO_KABAN_T, ANO_KEITAI_R_Q, IIE_KIM_NO, W_NO_JA,
                        W_NO_DESU, KORE_DARE_KASA],
                 tasks=[T_WHOSE_KASA, T_MINE, T_NOT_MINE, T_RINA_PHONE, T_TANAKA_BAG]),
)

# ---------- Paw 4: praktik, payung ketinggalan ----------
wasuremono = word('wasuremono', 'わすれもの', meaning='barang ketinggalan', english='lost item, something left behind',
                  emoji=False)
ja = word('ja', 'じゃ', pos='exp')

SUMI_WASURE = S('すみません、わすれものです。', 'Permisi, ada barang yang ketinggalan.', 'Excuse me, someone left this behind.')
KORE_WASURE_Q = S('これはわすれものですか。', 'Apakah ini barang ketinggalan?', 'Is this a lost item?', [KORE, WD, KA])
HAI_WASURE = S('はい、わすれものです。', 'Ya, barang ketinggalan.', "Yes, someone left it behind.",
               context=('Jawaban untuk "Apakah ini barang ketinggalan?"', 'Answer to "Is this a lost item?"'))
ANO_KASA_W = S('あのかさはわたしのです。', 'Payung yang di sana itu punya saya.', "That umbrella over there is mine.",
               [KONO, WD, NOMONO])
W_KASA_ARIGATOU = S('わたしのかさです。ありがとうございます。', 'Payung saya. Terima kasih.',
                    "It's my umbrella. Thank you.", [NO])
JA_KORE_DARE = S('じゃ、これはだれのですか。', 'Kalau begitu, ini punya siapa?', 'Then whose is this?', [KORE, WD, NOMONO, KA])
JA_SORE_KU = S('じゃ、それをください。', 'Kalau begitu, saya minta itu.', "Then I'll take that one.", [KORE, KU])
JA_MATANE = S('じゃ、またね。', 'Kalau begitu, sampai nanti.', 'Well then, see you.')
JA_ARE_Q = S('じゃ、あれですか。', 'Kalau begitu, yang di sana itu?', 'Then is it that one over there?', [KORE, KA])
why(WHY_ARE, KORE_WASURE_Q, JA_ARE_Q, JA_SORE_KU)
why(WHY_NOMONO, ANO_KASA_W, JA_KORE_DARE)

P_FOUND = SC('Kamu menemukan payung di kursi kereta. Kamu memberikannya ke petugas dan bilang ...',
             'You find an umbrella on a train seat. You hand it to the staff and say ...',
             SUMI_WASURE, [ANO_KASA_W, KASA_KU])
P_WHICH = R('Petugas menunjukkan payung biru dan bertanya. Payungmu bukan yang biru:',
            "The staff member shows you a blue umbrella and asks. Yours isn't the blue one:",
            S('このかさですか。', 'Payung ini?', 'Is it this umbrella?', [KONO, KA]), IIE_CHIGAU, [HAI_SOU, W_NO_DESU])
P_FAR = SC('Kamu melihat payungmu di rak paling belakang. Kamu bilang ke petugas ...',
           'You spot your umbrella on the very back shelf. You tell the staff member ...',
           ANO_KASA_W, [KONO_KASA_DARE, SORE_NOT_KASA])
P_GOT_IT = SC('Petugas menyerahkan payungmu. Kamu bilang ...', 'The staff member hands you your umbrella. You say ...',
              W_KASA_ARIGATOU, [W_NO_JA, SUMI_WASURE])
P_STILL = R('Petugas menunjuk payung lain di rak belakang dan bertanya. Itu payungmu:',
            'The staff member points at another umbrella on the back shelf and asks. It is yours:',
            JA_ARE_Q, HAI_SOU, [W_NO_JA, SOU_KA])
P_BYE = SC('Urusan payung selesai. Kamu pamit ke temanmu yang menemanimu dengan santai ...',
           "The umbrella is sorted. You say a casual bye to the friend who came with you ...",
           JA_MATANE, [MATANE, DOUITASHI])

lesson(
    lambda: sesi(new=[wasuremono],
                 sents=[SUMI_WASURE, KORE_WASURE_Q, HAI_WASURE, ANO_KASA_W, W_KASA_ARIGATOU, SONO_KABAN_T],
                 tasks=[P_FOUND, P_FAR, P_GOT_IT, T_WHOSE_KASA, T_RAIN, T_HOTEL_KEY]),
    lambda: sesi(new=[ja],
                 sents=[JA_KORE_DARE, JA_SORE_KU, JA_MATANE, JA_ARE_Q, KORE_W, ARE_KEITAI_Q],
                 tasks=[P_WHICH, P_STILL, P_BYE, T_MINE, T_NOT_MINE, T_FAR_KASA]),
)
end_unit()

# =====================================================================================================
unit('f-u10', 31, 'Keluarga dan Teman', 'Family and Friends',
     'Bercerita tentang keluarga, teman, dan hewan peliharaan',
     'Talk about your family, your friends, and your pets', [
         ('Mengenalkan keluargaku', 'Introduce my family', 'pola'),
         ('Bercerita tentang temanku', 'Talk about my friends', 'pola'),
         ('Bercerita tentang hewan peliharaan', 'Talk about pets', 'pola'),
         ('Praktik: lihat foto keluarga', 'Practice: looking at family photos', 'cerita'),
     ])
name('タマ', 'タマ', 'Tama', 'Tama (nama kucing)', 'Tama (cat name)')
WHY_HAHA = ('はは dan ちち dipakai untuk ibu dan ayahmu sendiri saat bercerita ke orang lain.',
            'はは and ちち are for your own mother and father when you talk about them to others.')
en(*WHY_HAHA)

# ---------- Paw 1: keluargaku ----------
haha = word('haha', 'はは')
chichi = word('chichi', 'ちち')
kazoku = word('kazoku', 'かぞく')

KORE_HAHA = S('これはははです。', 'Ini ibu saya.', 'This is my mother.', [KORE, WD])
KORE_CHICHI = S('これはちちです。', 'Ini ayah saya.', 'This is my father.', [KORE, WD])
HAHA_SENSEI = S('はははせんせいです。', 'Ibu saya adalah guru.', 'My mother is a teacher.', [WD])
CHICHI_ISHA = S('ちちはいしゃです。', 'Ayah saya adalah dokter.', 'My father is a doctor.', [WD])
CHICHI_KAISHA = S('ちちはかいしゃいんです。', 'Ayah saya adalah karyawan.', 'My father is an office worker.', [WD])
HAHA_NOT_NIHON = S('はははにほんじんじゃないです。', 'Ibu saya bukan orang Jepang.', "My mother isn't Japanese.",
                   [WD, JIN, JA])
CHICHI_INDO = S('ちちはインドネシアじんです。', 'Ayah saya adalah orang Indonesia.', 'My father is Indonesian.', [WD, JIN])
HAHA_MO = S('ははもかいしゃいんです。', 'Ibu saya juga karyawan.', 'My mother is an office worker too.', [MO])
SORE_CHICHI_KABAN = S('それはちちのかばんです。', 'Itu adalah tas ayah saya.', "That's my father's bag.", [KORE, WD, NO])
why(WHY_HAHA, HAHA_SENSEI, CHICHI_ISHA, HAHA_NOT_NIHON)

KORE_KAZOKU = S('これはわたしのかぞくです。', 'Ini keluarga saya.', 'This is my family.', [KORE, WD, NO])
KAZOKU_GENKI = S('わたしのかぞくはげんきです。', 'Keluarga saya sehat.', 'My family is doing well.', [NO, WD])
KAZOKU_Q = S('これはリナさんのかぞくですか。', 'Apakah ini keluarga Mbak Rina?', "Is this Rina's family?",
             [KORE, WD, SAN, NO, KA])
HAI_KAZOKU = S('はい、わたしのかぞくです。', 'Ya, keluarga saya.', "Yes, it's my family.", [NO],
               context=('Jawaban untuk "Apakah ini keluarga Mbak Rina?"', 'Answer to "Is this Rina\'s family?"'))
CHICHI_MO_GENKI = S('ちちもげんきです。', 'Ayah saya juga sehat.', 'My father is doing well too.', [MO])
KAZOKU_GENKI_Q = S('かぞくはげんきですか。', 'Apakah keluargamu sehat?', 'Is your family doing well?', [WD, KA])
HAI_MINNA = S('はい、かぞくはげんきです。', 'Ya, keluarga saya sehat.', 'Yes, my family is doing well.', [WD],
              context=('Jawaban untuk "Apakah keluargamu sehat?"', 'Answer to "Is your family doing well?"'))
SORE_DARE_Q = S('それはだれですか。', 'Itu siapa?', 'Who is that?', [KORE, WD, KA])
HAHA_DESU = S('ははです。', 'Ibu saya.', "That's my mother.",
              context=('Jawaban untuk "Itu siapa?" sambil menunjuk foto', 'Answer to "Who is that?" about a photo'))
why(WHY_KORE, KORE_KAZOKU, KAZOKU_Q, SORE_DARE_Q)

CARD_HAHA = card('はは・ちち',
                 'Saat bercerita tentang keluargamu sendiri, pakai はは (ibu saya) dan ちち (ayah saya): '
                 'はははせんせいです.',
                 'When talking about your own family, use はは (my mother) and ちち (my father): はははせんせいです.',
                 [KORE_HAHA, HAHA_SENSEI])

T_PHOTO = SC('Kamu menunjukkan foto keluargamu ke teman sekelas. Kamu bilang ...',
             'You show a photo of your family to a classmate. You say ...',
             KORE_KAZOKU, [KAZOKU_GENKI, KORE_HAHA])
T_WHO_PHOTO = R('Temanmu menunjuk seorang perempuan di fotomu dan bertanya. Itu ibumu:',
                'Your friend points at a woman in your photo and asks. It is your mother:',
                SORE_DARE_Q, HAHA_DESU, [HAHA_SENSEI, SOU_KA])
T_FAMILY_WELL = R('Bu Yamada bertanya tentang keluargamu di Indonesia. Mereka sehat:',
                  'Ms. Yamada asks about your family in Indonesia. They are doing well:',
                  KAZOKU_GENKI_Q, HAI_MINNA, [KORE_KAZOKU, IIE_CHIGAU])
T_DAD_JOB = SC('Temanmu ingin tahu pekerjaan ayahmu. Ayahmu dokter. Kamu bilang ...',
               "Your friend wants to know what your father does. He's a doctor. You say ...",
               CHICHI_ISHA, [CHICHI_KAISHA, HAHA_SENSEI])

lesson(
    lambda: sesi(new=[haha, chichi], card=CARD_HAHA,
                 sents=[KORE_HAHA, KORE_CHICHI, HAHA_SENSEI, CHICHI_ISHA, CHICHI_KAISHA, HAHA_NOT_NIHON, CHICHI_INDO,
                        HAHA_MO, SORE_CHICHI_KABAN]),
    lambda: sesi(new=[kazoku],
                 sents=[KORE_KAZOKU, KAZOKU_GENKI, KAZOKU_Q, HAI_KAZOKU, CHICHI_MO_GENKI, KAZOKU_GENKI_Q, HAI_MINNA,
                        SORE_DARE_Q, HAHA_DESU],
                 tasks=[T_PHOTO, T_WHO_PHOTO, T_FAMILY_WELL, T_DAD_JOB]),
)

# ---------- Paw 2: temanku ----------
tomodachi = word('tomodachi', 'ともだち')
anohito = word('anohito', 'あのひと')

R_TOMO = S('リナさんはわたしのともだちです。', 'Mbak Rina adalah teman saya.', 'Rina is my friend.', [SAN, WD, NO])
K_TOMO = S('キムさんはわたしのともだちです。', 'Mas Kim adalah teman saya.', 'Kim is my friend.', [SAN, WD, NO])
KOCHIRA_TOMO = S('こちらはともだちのキムさんです。', 'Ini teman saya, Mas Kim.', 'This is my friend Kim.', [WD, NO, SAN])
TOMO_NIHON = S('ともだちはにほんじんです。', 'Teman saya adalah orang Jepang.', 'My friend is Japanese.', [WD, JIN])
TOMO_MO_GAKUSEI = S('ともだちもがくせいです。', 'Teman saya juga pelajar.', 'My friend is a student too.', [MO])
T_MO_TOMO = S('たなかさんもわたしのともだちです。', 'Pak Tanaka juga teman saya.', 'Mr. Tanaka is my friend too.',
              [SAN, MO, NO])
TOMO_KANKOKU_Q = S('ともだちはかんこくじんですか。', 'Apakah temanmu adalah orang Korea?', 'Is your friend Korean?',
                   [WD, JIN, KA])
HAI_TOMO_KANKOKU = S('はい、ともだちはかんこくじんです。', 'Ya, teman saya adalah orang Korea.', 'Yes, my friend is Korean.',
                     [WD, JIN], context=('Jawaban untuk "Apakah temanmu adalah orang Korea?"',
                                         'Answer to "Is your friend Korean?"'))
CARD_TOMO = card('わたしのともだち',
                 'Untuk mengenalkan teman: こちらはともだちのキムさんです (ini teman saya, Mas Kim).',
                 'To introduce a friend: こちらはともだちのキムさんです (this is my friend Kim).',
                 [KOCHIRA_TOMO, R_TOMO], english_title='my friend')

ANO_DARE = S('あのひとはだれですか。', 'Orang itu siapa?', 'Who is that person?', [WD, KA])
ANO_TANAKA = S('あのひとはたなかさんです。', 'Orang itu Pak Tanaka.', 'That person is Mr. Tanaka.', [WD, SAN])
ANO_TOMO = S('あのひとはわたしのともだちです。', 'Orang itu adalah teman saya.', 'That person is my friend.', [WD, NO])
ANO_MO_Q = S('あのひともがくせいですか。', 'Apakah orang itu juga pelajar?', 'Is that person a student too?', [MO, KA])
IIE_SENSEI_ANO = S('いいえ、あのひとはせんせいです。', 'Bukan, orang itu adalah guru.', "No, that person is a teacher.",
                   [WD], context=('Jawaban untuk "Apakah orang itu juga pelajar?"', 'Answer to "Is that person a student too?"'))
ANO_DARE_TOMO = S('あのひとはだれのともだちですか。', 'Orang itu teman siapa?', 'Whose friend is that person?',
                  [WD, NO, KA])
R_NO_TOMO = S('リナさんのともだちです。', 'Teman Mbak Rina.', "Rina's friend.", [SAN, NO],
              context=('Jawaban untuk "Orang itu teman siapa?"', 'Answer to "Whose friend is that person?"'))
ANO_NIHON_Q = S('あのひとはにほんじんですか。', 'Apakah orang itu adalah orang Jepang?', 'Is that person Japanese?',
                [WD, JIN, KA])

T_INTRO_FRIEND = SC('Kamu mengenalkan Mas Kim, temanmu, ke Pak Tanaka. Kamu bilang ...',
                    'You introduce your friend Kim to Mr. Tanaka. You say ...',
                    KOCHIRA_TOMO, [K_TOMO, KOCHIRA_K])
T_WHO_THERE = SC('Di pesta, ada orang yang belum kamu kenal. Kamu bertanya ke temanmu ...',
                 "At a party, there's someone you don't know yet. You ask your friend ...",
                 ANO_DARE, [ANO_TANAKA, SORE_DARE_Q])
T_HE_FRIEND = R('Pak Tanaka melihat Mas Kim dan bertanya. Mas Kim temanmu:', 'Mr. Tanaka sees Kim and asks. Kim is your friend:',
                ANO_DARE, ANO_TOMO, [ANO_NIHON_Q, SOU_KA])
T_TEACHER = R('Temanmu menunjuk orang di pintu kelas dan bertanya. Orang itu gurumu:',
              'Your friend points at someone at the classroom door and asks. That person is your teacher:',
              ANO_MO_Q, IIE_SENSEI_ANO, [HAI_SOU, R_NO_TOMO])

lesson(
    lambda: sesi(new=[tomodachi], card=CARD_TOMO,
                 sents=[R_TOMO, K_TOMO, KOCHIRA_TOMO, TOMO_NIHON, TOMO_MO_GAKUSEI, T_MO_TOMO, TOMO_KANKOKU_Q,
                        HAI_TOMO_KANKOKU, CHICHI_INDO]),
    lambda: sesi(new=[anohito],
                 sents=[ANO_DARE, ANO_TANAKA, ANO_TOMO, ANO_MO_Q, IIE_SENSEI_ANO, ANO_DARE_TOMO, R_NO_TOMO,
                        ANO_NIHON_Q, R_TOMO],
                 tasks=[T_INTRO_FRIEND, T_WHO_THERE, T_HE_FRIEND, T_TEACHER, T_PHOTO]),
)

# ---------- Paw 3: hewan peliharaan ----------
neko = word('neko', 'ねこ')
inu = word('inu', 'いぬ')
petto = word('petto', 'ペット', meaning='hewan peliharaan', english='pet', emoji='🐾')

KORE_W_NEKO = S('これはわたしのねこです。', 'Ini kucing saya.', 'This is my cat.', [KORE, WD, NO])
SORE_INU_Q = S('それはいぬですか。', 'Apakah itu anjing?', 'Is that a dog?', [KORE, WD, KA])
IIE_NEKO = S('いいえ、ねこです。', 'Bukan, kucing.', "No, it's a cat.",
             context=('Jawaban untuk "Apakah itu anjing?"', 'Answer to "Is that a dog?"'))
ANO_INU_DARE = S('あのいぬはだれのですか。', 'Anjing yang di sana itu punya siapa?', 'Whose dog is that over there?',
                 [KONO, WD, NOMONO, KA])
TOMO_NO_DESU = S('ともだちのです。', 'Punya teman saya.', "It's my friend's.", [NOMONO],
                 context=('Jawaban untuk "Anjing yang di sana itu punya siapa?"', 'Answer to "Whose dog is that over there?"'))
KONO_NEKO_R = S('このねこはリナさんのです。', 'Kucing ini punya Mbak Rina.', "This cat is Rina's.", [KONO, WD, SAN, NOMONO])
INU_NEKO_Q = S('あれはいぬですか、ねこですか。', 'Yang di sana itu anjing atau kucing?', 'Is that over there a dog or a cat?',
               [KORE, WD, KAKA])
INU_DESU = S('いぬです。', 'Anjing.', "It's a dog.",
             context=('Jawaban untuk "Yang di sana itu anjing atau kucing?"', 'Answer to "Is that over there a dog or a cat?"'))
SORE_DARE_INU = S('それはだれのいぬですか。', 'Itu anjing siapa?', 'Whose dog is that?', [KORE, WD, NO, KA])
why(WHY_ARE, KORE_W_NEKO, SORE_INU_Q, INU_NEKO_Q, SORE_DARE_INU)
why(WHY_NOMONO, ANO_INU_DARE, KONO_NEKO_R, TOMO_NO_DESU)

PETTO_NEKO = S('わたしのペットはねこです。', 'Hewan peliharaan saya adalah kucing.', 'My pet is a cat.', [NO, WD])
PETTO_INU_Q = S('ペットはいぬですか。', 'Apakah hewan peliharaanmu anjing?', 'Is your pet a dog?', [WD, KA])
IIE_PETTO_NEKO = S('いいえ、ねこです。タマです。', 'Bukan, kucing. Namanya Tama.', "No, it's a cat. Her name is Tama.",
                   context=('Jawaban untuk "Apakah hewan peliharaanmu anjing?"', 'Answer to "Is your pet a dog?"'))
R_PETTO = S('リナさんのペットはいぬです。', 'Hewan peliharaan Mbak Rina adalah anjing.', "Rina's pet is a dog.",
            [SAN, NO, WD])
KORE_PETTO = S('これはわたしのペットです。', 'Ini hewan peliharaan saya.', 'This is my pet.', [KORE, WD, NO])
KONO_NEKO_NOT = S('このねこはペットじゃないです。', 'Kucing ini bukan hewan peliharaan.', "This cat isn't a pet.",
                  [KONO, WD, JA])
K_PETTO_MO = S('キムさんのペットもねこです。', 'Hewan peliharaan Mas Kim juga kucing.', "Kim's pet is a cat too.",
               [SAN, NO, MO])
why(WHY_KONO, KONO_NEKO_NOT)

T_SHOW_CAT = SC('Kamu menunjukkan foto kucingmu di HP ke teman baru. Kamu bilang ...',
                'You show a new friend a photo of your cat on your phone. You say ...',
                KORE_W_NEKO, [KONO_NEKO_R, SORE_INU_Q])
T_PET_DOG = R('Temanmu melihat fotomu dan bertanya. Hewanmu kucing:', 'Your friend looks at your photo and asks. Your pet is a cat:',
              PETTO_INU_Q, IIE_PETTO_NEKO, [HAI_SOU, INU_DESU])
T_DOG_WHOSE = R('Seorang tetangga melihat anjing yang kamu ajak jalan dan bertanya. Itu anjing temanmu:',
                "A neighbor sees the dog you're walking and asks. It's your friend's dog:",
                SORE_DARE_INU, S('ともだちのいぬです。', 'Anjing teman saya.', "It's my friend's dog.", [NO],
                                 context=('Jawaban untuk "Itu anjing siapa?"', 'Answer to "Whose dog is that?"')),
                [KORE_W_NEKO, IIE_CHIGAU])
T_STRAY = SC('Kucing liar duduk di depan toko. Temanmu mengira itu kucing peliharaan. Kamu bilang ...',
             'A stray cat sits in front of a shop. Your friend thinks it is a pet. You say ...',
             KONO_NEKO_NOT, [KORE_PETTO, KONO_NEKO_R])

lesson(
    lambda: sesi(new=[neko, inu],
                 sents=[KORE_W_NEKO, SORE_INU_Q, IIE_NEKO, ANO_INU_DARE, TOMO_NO_DESU, KONO_NEKO_R, INU_NEKO_Q, INU_DESU,
                        SORE_DARE_INU]),
    lambda: sesi(new=[petto],
                 sents=[PETTO_NEKO, PETTO_INU_Q, IIE_PETTO_NEKO, R_PETTO, KORE_PETTO, KONO_NEKO_NOT, K_PETTO_MO,
                        ANO_DARE],
                 tasks=[T_SHOW_CAT, T_PET_DOG, T_DOG_WHOSE, T_STRAY]),
)

# ---------- Paw 4: praktik, lihat foto keluarga ----------
namae = word('namae', 'なまえ')

HAHA_NAMAE = S('ははのなまえはさくらです。', 'Nama ibu saya Sakura.', "My mother's name is Sakura.", [NO, WD])
NEKO_NAMAE = S('ねこのなまえはタマです。', 'Nama kucing saya Tama.', "My cat's name is Tama.", [NO, WD])
NEKO_NAMAE_Q = S('ねこのなまえはなんですか。', 'Siapa nama kucingnya?', "What's the cat's name?", [NO, WD, KA])
TOMO_NAMAE = S('ともだちのなまえはキムです。', 'Nama teman saya Kim.', "My friend's name is Kim.", [NO, WD])
INU_NAMAE_Q = S('いぬのなまえは？', 'Nama anjingnya?', "What's the dog's name?", [NO])
W_NAMAE = S('わたしのなまえはリナです。', 'Nama saya Rina.', 'My name is Rina.', [NO, WD])
KORE_DARE_Q = S('これはだれですか。', 'Ini siapa?', 'Who is this?', [KORE, WD, KA])
CHICHI_DESU = S('ちちです。', 'Ayah saya.', "That's my father.",
                context=('Jawaban untuk "Ini siapa?" sambil menunjuk foto', 'Answer to "Who is this?" about a photo'))
NEKO_MO_KAZOKU = S('ねこもかぞくです。', 'Kucing juga keluarga.', 'The cat is family too.', [MO])
why(WHY_KORE, KORE_DARE_Q)

P_CAT_NAME = R('Temanmu melihat kucing di fotomu dan bertanya. Namanya Tama:',
               'Your friend sees the cat in your photo and asks. Its name is Tama:',
               NEKO_NAMAE_Q, NEKO_NAMAE, [PETTO_NEKO, KORE_W_NEKO])
P_DAD = R('Temanmu menunjuk seorang laki-laki di foto dan bertanya. Itu ayahmu:',
          'Your friend points at a man in the photo and asks. It is your father:',
          KORE_DARE_Q, CHICHI_DESU, [HAHA_DESU, CHICHI_ISHA])
P_MOM_NAME = SC('Temanmu ingin tahu nama ibumu. Nama ibumu Sakura. Kamu bilang ...',
                "Your friend wants to know your mother's name. It's Sakura. You say ...",
                HAHA_NAMAE, [KORE_HAHA, HAHA_SENSEI])
P_DOG_NAME = SC('Di foto Mbak Rina ada anjing lucu. Kamu ingin tahu namanya. Kamu bertanya ...',
                "There's a cute dog in Rina's photo. You want to know its name. You ask ...",
                INU_NAMAE_Q, [NEKO_NAMAE_Q, SORE_DARE_INU])
P_CAT_FAMILY = SC('Temanmu bertanya kenapa kucingmu ada di foto keluarga. Kamu bilang ...',
                  'Your friend asks why your cat is in the family photo. You say ...',
                  NEKO_MO_KAZOKU, [KORE_PETTO, KORE_KAZOKU])

lesson(
    lambda: sesi(new=[namae],
                 sents=[HAHA_NAMAE, NEKO_NAMAE, NEKO_NAMAE_Q, TOMO_NAMAE, INU_NAMAE_Q, W_NAMAE, KORE_KAZOKU],
                 tasks=[P_CAT_NAME, P_MOM_NAME, P_DOG_NAME, T_PHOTO, T_WHO_PHOTO, T_INTRO_FRIEND]),
    lambda: sesi(sents=[KORE_DARE_Q, CHICHI_DESU, NEKO_MO_KAZOKU, KORE_CHICHI, ANO_TOMO, PETTO_NEKO],
                 tasks=[P_DAD, P_CAT_FAMILY, T_FAMILY_WELL, T_PET_DOG, T_HE_FRIEND, T_DAD_JOB]),
)
end_unit()

stage_exam(31)
checkpoint(31)
