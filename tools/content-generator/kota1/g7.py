# Kota 1 (Fukuoka) baru, Tahap 7 "Toko dan Konbini": Unit 13 (di konbini) dan Unit 14 (di toko).
# Kata katakana dikenalkan dari situasinya (Pedoman G11), bukan dikelompokkan menurut huruf.
from core import *
from g1 import (KA, HAI_SOU, SOU_KA, IIE_CHIGAU, SUMIMASEN, ARIGATOU_S, DOUMO_ARIGATOU, DAIJOUBU, IIE_DAIJOUBU,
                MOUICHIDO)
from g2 import WD, JA
from g3 import KU, KORE, WHY_KORE, DOUZO, HAI_DOUZO, IRASSHAI, HAI_OKAWARI, OISHII_Q, KORE_NAN
from g4 import IKURA, KONO, KAKA, WHY_KONO, YEN, ZENBU_IKURA, ZENBU_SEN, SEN_DOUZO, HYAKU_DOUZO, KORE_IKURA
from g5 import NO, NOMONO, WHY_NO
from g6 import KOKO, DOKO, WHY_KOKO, WHY_KOCHIRA

stage(32, 'Toko dan Konbini', 'Shops and Konbini',
      'Belanja di minimarket dan toko: memilih, menjawab kasir, membayar, dan mencari barang.',
      'Shop at a konbini and in stores: choose things, answer the cashier, pay, and find what you need.',
      'raja-konbini')

TO = pattern('to', 'N1とN2', 'N1 dan N2', 'N1 and N2', 'パンとサラダ')
spare('と', TO)


def why(w, *sents):
    for x in sents:
        x.why = w


def count(surface, meaning, english, item):
    add_entry(surface, surface, meaning, english, item=item, pos='num', form='count')


count('さんえん', 'tiga yen', 'three yen', 'vocab:san-3')
count('ごえん', 'lima yen', 'five yen', 'vocab:go')

# =====================================================================================================
unit('f-u13', 32, 'Di Konbini', 'At the Konbini',
     'Membeli makanan di minimarket dan menjawab pertanyaan kasir',
     'Buy food at a konbini and answer the cashier', [
         ('Memilih roti dan nasi kepal', 'Choose bread and rice balls', 'pola'),
         ('Menjawab soal kantong dan dihangatkan', 'Answer about bags and heating food up', 'pola'),
         ('Membayar di kasir', 'Pay at the register', 'pola'),
         ('Praktik: belanja di konbini', 'Practice: shopping at the konbini', 'cerita'),
     ])

# ---------- Paw 1: roti dan nasi kepal ----------
konbini = word('konbini', 'コンビニ')
pan = word('pan', 'パン')
onigiri = word('onigiri', 'おにぎり')
sandoicchi = word('sandoicchi', 'サンドイッチ')
sarada = word('sarada', 'サラダ')

KONBINI_DOKO = S('コンビニはどこですか。', 'Minimarketnya di mana?', 'Where is the konbini?', [DOKO])
KONBINI_ASOKO = S('コンビニはあそこです。', 'Minimarketnya di sana.', 'The konbini is over there.', [KOKO])
PAN_KU = S('パンをください。', 'Saya minta roti.', "I'd like some bread.", [KU])
KONO_PAN_IKURA = S('このパンはいくらですか。', 'Roti ini berapa harganya?', 'How much is this bread?', [KONO, WD, IKURA])
ONIGIRI_KU = S('おにぎりをください。', 'Saya minta nasi kepal.', "I'd like a rice ball.", [KU])
KORE_ONIGIRI_Q = S('これはおにぎりですか。', 'Apakah ini nasi kepal?', 'Is this a rice ball?', [KORE, WD, KA])
HAI_ONIGIRI = S('はい、おにぎりです。', 'Ya, nasi kepal.', "Yes, it's a rice ball.",
                context=('Jawaban untuk "Apakah ini nasi kepal?"', 'Answer to "Is this a rice ball?"'))
SONO_ONIGIRI_OISHII = S('そのおにぎりはおいしいです。', 'Nasi kepal itu enak.', 'That rice ball is tasty.', [KONO, WD])
PAN_ONIGIRI_Q = S('パンですか、おにぎりですか。', 'Roti atau nasi kepal?', 'Bread or a rice ball?', [KAKA])
ONIGIRI_DESU = S('おにぎりです。', 'Nasi kepal.', 'A rice ball.',
                 context=('Jawaban untuk "Roti atau nasi kepal?"', 'Answer to "Bread or a rice ball?"'))
why(WHY_KONO, KONO_PAN_IKURA, SONO_ONIGIRI_OISHII)
why(WHY_KOKO, KONBINI_ASOKO)

SANDO_KU = S('サンドイッチをください。', 'Saya minta roti isi.', "I'd like a sandwich.", [KU])
KONO_SANDO_IKURA = S('このサンドイッチはいくらですか。', 'Roti isi ini berapa harganya?', 'How much is this sandwich?',
                     [KONO, WD, IKURA])
SARADA_ONEGAI = S('サラダ、おねがいします。', 'Tolong saladnya.', 'A salad, please.')
KONO_SARADA_YASUI = S('このサラダはやすいです。', 'Salad ini murah.', 'This salad is cheap.', [KONO, WD])
SANDO_SANBYAKU = S('サンドイッチはさんびゃくえんです。', 'Roti isinya tiga ratus yen.', 'The sandwich is 300 yen.',
                   [WD, YEN])
SARADA_OISHII_Q = S('サラダはおいしいですか。', 'Apakah saladnya enak?', 'Is the salad good?', [WD, KA])
ANO_SANDO_TAKAI = S('あのサンドイッチはたかいです。', 'Roti isi yang di sana itu mahal.', 'That sandwich over there is expensive.',
                    [KONO, WD])
SARADA_SANDO_Q = S('サラダですか、サンドイッチですか。', 'Salad atau roti isi?', 'A salad or a sandwich?', [KAKA])
why(WHY_KONO, KONO_SANDO_IKURA, KONO_SARADA_YASUI, ANO_SANDO_TAKAI)

T_FIND_KONBINI = SC('Kamu lapar dan mencari minimarket. Kamu bertanya ke orang yang lewat ...',
                    "You're hungry and looking for a konbini. You ask a passer-by ...",
                    KONBINI_DOKO, [KONBINI_ASOKO, PAN_KU])
T_PICK = R('Temanmu bertanya. Kamu mau nasi kepal:', 'Your friend asks. You want a rice ball:',
           PAN_ONIGIRI_Q, ONIGIRI_DESU, [HAI_SOU, PAN_KU])
T_SANDO_PRICE = SC('Roti isi di rak tidak ada label harganya. Kamu memegangnya dan bertanya ...',
                   "The sandwich on the shelf has no price tag. You pick it up and ask ...",
                   KONO_SANDO_IKURA, [SANDO_SANBYAKU, SANDO_KU])
T_SALAD_GOOD = R('Temanmu makan salad dari minimarket. Kamu bertanya, dan dia menjawab:',
                 "Your friend is eating a konbini salad. You ask, and they answer:",
                 SARADA_OISHII_Q, S('はい、おいしいです。やすいです。', 'Iya, enak. Murah juga.', "Yeah, it's good. Cheap, too."),
                 [IIE_CHIGAU, KONO_SARADA_YASUI])
T_WANT_SANDO = SC('Kamu mau beli roti isi untuk sarapan. Kamu bilang ke penjual ...',
                  'You want a sandwich for breakfast. You tell the clerk ...',
                  SANDO_KU, [SARADA_ONEGAI, KONO_SANDO_IKURA])

lesson(
    lambda: sesi(new=[konbini, pan, onigiri],
                 sents=[KONBINI_DOKO, KONBINI_ASOKO, PAN_KU, KONO_PAN_IKURA, ONIGIRI_KU, KORE_ONIGIRI_Q, HAI_ONIGIRI,
                        SONO_ONIGIRI_OISHII, PAN_ONIGIRI_Q, ONIGIRI_DESU]),
    lambda: sesi(new=[sandoicchi, sarada],
                 sents=[SANDO_KU, KONO_SANDO_IKURA, SARADA_ONEGAI, KONO_SARADA_YASUI, SANDO_SANBYAKU, SARADA_OISHII_Q,
                        ANO_SANDO_TAKAI, SARADA_SANDO_Q, ONIGIRI_KU],
                 tasks=[T_FIND_KONBINI, T_PICK, T_SANDO_PRICE, T_SALAD_GOOD, T_WANT_SANDO]),
)

# ---------- Paw 2: kantong dan dihangatkan ----------
fukuro = word('fukuro', 'ふくろ', meaning='kantong', english='bag', emoji='🛍️')
atatame = word('atatamemasuka', 'あたためますか', meaning='mau dihangatkan?', english='shall I heat it up?', pos='exp',
               emoji=False)

FUKURO_Q = S('ふくろは？', 'Kantongnya?', 'Do you need a bag?')
FUKURO_DAIJOUBU = S('ふくろはだいじょうぶです。', 'Kantongnya tidak usah.', "I don't need a bag.", [WD])
FUKURO_ONEGAI = S('ふくろ、おねがいします。', 'Tolong kantongnya.', 'A bag, please.')
FUKURO_KU = S('ふくろをください。', 'Saya minta kantong.', "I'd like a bag.", [KU])
KONO_FUKURO_IKURA = S('このふくろはいくらですか。', 'Kantong ini berapa harganya?', 'How much is this bag?',
                      [KONO, WD, IKURA])
FUKURO_SANEN = S('ふくろはさんえんです。', 'Kantongnya tiga yen.', 'The bag is 3 yen.', [WD, YEN])
FUKURO_GOEN_Q = S('ふくろはごえんですか。', 'Apakah kantongnya lima yen?', 'Is the bag 5 yen?', [WD, YEN, KA])
IIE_SANEN = S('いいえ、さんえんです。', 'Bukan, tiga yen.', "No, it's 3 yen.", [YEN],
              context=('Jawaban untuk "Apakah kantongnya lima yen?"', 'Answer to "Is the bag 5 yen?"'))
why(WHY_KONO, KONO_FUKURO_IKURA)

ATATAME = S('あたためますか。', 'Mau dihangatkan?', 'Shall I heat it up?')
ONIGIRI_ATATAME = S('おにぎり、あたためますか。', 'Nasi kepalnya mau dihangatkan?', 'Shall I heat up the rice ball?')
PAN_ATATAME = S('このパン、あたためますか。', 'Roti ini mau dihangatkan?', 'Shall I heat up this bread?', [KONO])
SANDO_ATATAME = S('サンドイッチ、あたためますか。', 'Roti isinya mau dihangatkan?', 'Shall I heat up the sandwich?')
why(WHY_KONO, PAN_ATATAME)

CARD_ATATAME = card('あたためますか',
                    'Kasir konbini sering bertanya あたためますか (mau dihangatkan?). Jawab はい、おねがいします kalau '
                    'mau, atau いいえ、だいじょうぶです kalau tidak.',
                    'Konbini cashiers often ask あたためますか (shall I heat it up?). Say はい、おねがいします if you want '
                    'it, or いいえ、だいじょうぶです if not.',
                    [ONIGIRI_ATATAME, ATATAME])

T_NO_BAG = R('Kamu membeli satu botol air. Kasir bertanya:', 'You are buying one bottle of water. The cashier asks:',
             FUKURO_Q, FUKURO_DAIJOUBU, [FUKURO_ONEGAI, HAI_SOU])
T_NEED_BAG = R('Belanjaanmu banyak. Kasir bertanya:', 'You have a lot of things. The cashier asks:',
               FUKURO_Q, FUKURO_ONEGAI, [FUKURO_DAIJOUBU, IIE_CHIGAU])
T_BAG_PRICE = SC('Kamu ingin tahu harga kantong belanja di kasir. Kamu bertanya ...',
                 'You want to know how much a shopping bag costs at the register. You ask ...',
                 KONO_FUKURO_IKURA, [FUKURO_SANEN, FUKURO_KU])
T_HEAT_YES = R('Kamu membeli nasi kepal dingin dan ingin makan yang hangat. Kasir bertanya:',
               'You bought a cold rice ball and want it warm. The cashier asks:',
               ONIGIRI_ATATAME, HAI_OKAWARI, [IIE_DAIJOUBU, FUKURO_DAIJOUBU])
T_HEAT_NO = R('Kamu mau makan roti isi nanti di rumah. Kasir bertanya:',
              "You'll eat the sandwich later at home. The cashier asks:",
              SANDO_ATATAME, IIE_DAIJOUBU, [HAI_OKAWARI, FUKURO_ONEGAI])
T_ASK_HEAT = SC('Kamu bekerja paruh waktu di konbini. Pelanggan membeli nasi kepal. Tanyakan apakah mau dihangatkan ...',
                'You work part-time at a konbini. A customer buys a rice ball. Ask if they want it warmed up ...',
                ONIGIRI_ATATAME, [FUKURO_Q, FUKURO_DAIJOUBU])

lesson(
    lambda: sesi(new=[fukuro],
                 sents=[FUKURO_Q, FUKURO_DAIJOUBU, FUKURO_ONEGAI, FUKURO_KU, KONO_FUKURO_IKURA, FUKURO_SANEN,
                        FUKURO_GOEN_Q, IIE_SANEN, IIE_DAIJOUBU]),
    lambda: sesi(new=[atatame], card=CARD_ATATAME,
                 sents=[ATATAME, ONIGIRI_ATATAME, PAN_ATATAME, SANDO_ATATAME, HAI_OKAWARI, IIE_DAIJOUBU, FUKURO_Q,
                        FUKURO_DAIJOUBU],
                 tasks=[T_NO_BAG, T_NEED_BAG, T_BAG_PRICE, T_HEAT_YES, T_HEAT_NO, T_ASK_HEAT]),
)

# ---------- Paw 3: membayar ----------
kaado = word('kaado', 'カード', meaning='kartu', english='card', emoji='💳')
reshiito = word('reshiito', 'レシート', meaning='struk', english='receipt', emoji='🧾')

KAADO_II = S('カード、いいですか。', 'Boleh pakai kartu?', 'Can I pay by card?', [KA])
HAI_KAADO = S('はい、カード、だいじょうぶです。', 'Ya, kartu bisa.', 'Yes, cards are fine.',
              context=('Jawaban untuk "Boleh pakai kartu?"', 'Answer to "Can I pay by card?"'))
KAADO_DAIJOUBU_Q = S('カードはだいじょうぶですか。', 'Apakah kartu bisa?', 'Do you take cards?', [WD, KA])
KAADO_ONEGAI = S('カード、おねがいします。', 'Pakai kartu, tolong.', 'By card, please.')
KORE_W_KAADO = S('これはわたしのカードです。', 'Ini adalah kartu saya.', 'This is my card.', [KORE, WD, NO])
KAADO_DOUZO = S('カード、どうぞ。', 'Silakan, kartunya.', "Here's my card.")
SONO_KAADO_DARE = S('そのカードはだれのですか。', 'Kartu itu punya siapa?', 'Whose card is that?', [KONO, WD, NOMONO, KA])
why(WHY_KONO, SONO_KAADO_DARE)
why(WHY_NO, KORE_W_KAADO)

RESHIITO_ONEGAI = S('レシート、おねがいします。', 'Tolong struknya.', 'The receipt, please.')
RESHIITO_DAIJOUBU = S('レシートはだいじょうぶです。', 'Struknya tidak usah.', "I don't need the receipt.", [WD])
RESHIITO_DOUZO = S('レシート、どうぞ。', 'Silakan, struknya.', "Here's your receipt.")
RESHIITO_KU = S('レシートをください。', 'Saya minta struk.', "I'd like a receipt.", [KU])
KORE_RESHIITO_Q = S('これはレシートですか。', 'Apakah ini struk?', 'Is this the receipt?', [KORE, WD, KA])
RESHIITO_ARIGATOU = S('レシート、ありがとうございます。', 'Terima kasih untuk struknya.', 'Thanks for the receipt.')
RESHIITO_Q = S('レシートは？', 'Struknya?', 'Do you want the receipt?')
why(WHY_KORE, KORE_RESHIITO_Q)

T_CARD_Q = SC('Uang tunaimu habis. Di kasir, kamu bertanya ...', "You're out of cash. At the register you ask ...",
              KAADO_II, [KAADO_DOUZO, RESHIITO_ONEGAI])
T_CARD_OK = R('Kamu kasir di toko. Pelanggan bertanya. Toko kamu menerima kartu:',
              'You are a cashier. A customer asks. Your shop takes cards:',
              KAADO_II, HAI_KAADO, [SOU_KA, RESHIITO_DOUZO])
T_HAND_CARD = SC('Kasir bilang semuanya seribu yen. Kamu menyerahkan kartumu dan bilang ...',
                 'The cashier says it is 1,000 yen in total. You hand over your card and say ...',
                 KAADO_DOUZO, [SEN_DOUZO, KAADO_II])
T_NO_RECEIPT = R('Kasir menyodorkan struk. Kamu tidak memerlukannya:', "The cashier offers you the receipt. You don't need it:",
                 RESHIITO_Q, RESHIITO_DAIJOUBU, [RESHIITO_ARIGATOU, FUKURO_DAIJOUBU])
T_WANT_RECEIPT = SC('Kamu butuh struk untuk laporan kantor, tapi kasir lupa memberikannya. Kamu bilang ...',
                    'You need a receipt for work, but the cashier forgot to give you one. You say ...',
                    RESHIITO_ONEGAI, [RESHIITO_DAIJOUBU, KORE_RESHIITO_Q])

lesson(
    lambda: sesi(new=[kaado],
                 sents=[KAADO_II, HAI_KAADO, KAADO_DAIJOUBU_Q, KAADO_ONEGAI, KORE_W_KAADO, KAADO_DOUZO, SONO_KAADO_DARE,
                        ZENBU_SEN, ZENBU_IKURA]),
    lambda: sesi(new=[reshiito],
                 sents=[RESHIITO_ONEGAI, RESHIITO_DAIJOUBU, RESHIITO_DOUZO, RESHIITO_KU, KORE_RESHIITO_Q,
                        RESHIITO_ARIGATOU, RESHIITO_Q, KAADO_DOUZO],
                 tasks=[T_CARD_Q, T_CARD_OK, T_HAND_CARD, T_NO_RECEIPT, T_WANT_RECEIPT]),
)

# ---------- Paw 4: praktik, belanja di konbini ----------
PAN_TO_SARADA = S('パンとサラダをください。', 'Saya minta roti dan salad.', "I'd like bread and a salad.", [TO, KU])
ONIGIRI_TO_OCHA = S('おにぎりとおちゃをください。', 'Saya minta nasi kepal dan teh.', "I'd like a rice ball and tea.",
                    [TO, KU])
SANDO_TO_KOOHII = S('サンドイッチとコーヒー、おねがいします。', 'Tolong roti isi dan kopi.', 'A sandwich and a coffee, please.',
                    [TO])
PAN_TO_JUUSU_IKURA = S('パンとジュースはいくらですか。', 'Roti dan jusnya berapa?', 'How much are the bread and the juice?',
                       [TO, WD, IKURA])
ONIGIRI_TO_PAN = S('おにぎりとパンです。', 'Nasi kepal dan roti.', 'A rice ball and some bread.', [TO],
                   context=('Jawaban untuk "Mau beli apa?"', 'Answer to "What are you buying?"'))
ZENBU_YONHYAKU = S('ぜんぶでよんひゃくえんです。', 'Semuanya empat ratus yen.', "It's 400 yen all together.", [YEN])
CARD_TO = card('N1 と N2',
               'と menggabungkan dua benda: パンとサラダ (roti dan salad). Hanya untuk benda, bukan untuk kalimat.',
               'と joins two nouns: パンとサラダ (bread and a salad). Only for nouns, not for whole sentences.',
               [PAN_TO_SARADA, ONIGIRI_TO_OCHA])

P_WELCOME = R('Kamu masuk ke konbini. Petugas bilang:', 'You walk into a konbini. The clerk says:',
              IRASSHAI, S('こんにちは。', 'Halo.', 'Hello.'), [ARIGATOU_S, DOUZO])
P_ORDER_TWO = SC('Di kasir, kamu mau roti dan salad. Kamu bilang ...', 'At the register, you want bread and a salad. You say ...',
                 PAN_TO_SARADA, [PAN_ONIGIRI_Q, SARADA_ONEGAI])
P_DRINK_TOO = SC('Kamu mau nasi kepal dan teh hangat. Kamu bilang ...', 'You want a rice ball and hot tea. You say ...',
                 ONIGIRI_TO_OCHA, [ONIGIRI_KU, ONIGIRI_DESU])
P_TOTAL = SC('Kamu meletakkan roti dan jus di meja kasir. Kamu ingin tahu totalnya ...',
             'You put bread and juice on the counter. You want to know the total ...',
             PAN_TO_JUUSU_IKURA, [ZENBU_YONHYAKU, KONO_PAN_IKURA])
P_PAY = R('Kamu mau bayar pakai kartu. Kasir bilang:', 'You want to pay by card. The cashier says:', ZENBU_YONHYAKU,
          S('じゃ、カード、おねがいします。', 'Kalau begitu, pakai kartu, tolong.', "Then by card, please."),
          [RESHIITO_DAIJOUBU, FUKURO_DAIJOUBU])
P_COFFEE = SC('Pagi-pagi kamu mampir ke konbini untuk beli roti isi dan kopi. Kamu bilang ke kasir ...',
              'Early in the morning you drop by a konbini for a sandwich and coffee. You tell the cashier ...',
              SANDO_TO_KOOHII, [SANDO_KU, KAADO_II])

lesson(
    lambda: sesi(card=CARD_TO,
                 sents=[PAN_TO_SARADA, ONIGIRI_TO_OCHA, SANDO_TO_KOOHII, PAN_TO_JUUSU_IKURA, ONIGIRI_TO_PAN,
                        ZENBU_YONHYAKU],
                 tasks=[P_WELCOME, P_ORDER_TWO, P_DRINK_TOO, T_NO_BAG, T_HEAT_YES, T_CARD_Q]),
    lambda: sesi(sents=[PAN_TO_SARADA, SANDO_TO_KOOHII, ONIGIRI_TO_PAN, KONO_SANDO_IKURA, FUKURO_Q, RESHIITO_Q],
                 tasks=[P_TOTAL, P_PAY, P_COFFEE, T_NEED_BAG, T_HEAT_NO, T_NO_RECEIPT]),
)
end_unit()

# =====================================================================================================
unit('f-u14', 32, 'Di Toko', 'At the Store',
     'Mencari dan membeli barang di toko dan toserba',
     'Find and buy things in shops and department stores', [
         ('Mencari barang elektronik', 'Look for electronics', 'pola'),
         ('Membeli alat tulis', 'Buy stationery', 'pola'),
         ('Bertanya letak barang di toserba', 'Ask where things are in a department store', 'pola'),
         ('Praktik: beli oleh-oleh', 'Practice: buying souvenirs', 'cerita'),
     ])

# ---------- Paw 1: barang elektronik ----------
terebi = word('terebi', 'テレビ')
kamera = word('kamera', 'カメラ')
geemu = word('geemu', 'ゲーム')
anime = word('anime', 'アニメ')

KONO_TEREBI_IKURA = S('このテレビはいくらですか。', 'TV ini berapa harganya?', 'How much is this TV?', [KONO, WD, IKURA])
ANO_TEREBI_YASUI = S('あのテレビはやすいです。', 'TV yang di sana itu murah.', 'That TV over there is cheap.', [KONO, WD])
SONO_KAMERA_II_Q = S('そのカメラはいいですか。', 'Apakah kamera itu bagus?', 'Is that camera good?', [KONO, WD, KA])
KONO_KAMERA_KU = S('このカメラをください。', 'Saya minta kamera ini.', "I'd like this camera.", [KONO, KU])
KAMERA_DOKO = S('カメラはどこですか。', 'Kameranya di mana?', 'Where are the cameras?', [DOKO])
TEREBI_ASOKO = S('テレビはあそこです。', 'TV-nya di sana.', 'The TVs are over there.', [KOKO])
KORE_DARE_KAMERA = S('これはだれのカメラですか。', 'Ini kamera siapa?', 'Whose camera is this?', [KORE, WD, NO, KA])
KAMERA_TAKAI = S('カメラはたかいです。', 'Kameranya mahal.', 'The camera is expensive.', [WD])
why(WHY_KONO, KONO_TEREBI_IKURA, ANO_TEREBI_YASUI, SONO_KAMERA_II_Q, KONO_KAMERA_KU)
why(WHY_NO, KORE_DARE_KAMERA)

GEEMU_DOKO = S('ゲームはどこですか。', 'Gimnya di mana?', 'Where are the games?', [DOKO])
KONO_GEEMU_II = S('このゲームはいいです。', 'Gim ini bagus.', 'This game is good.', [KONO, WD])
KORE_ANIME_GEEMU = S('これはアニメのゲームです。', 'Ini adalah gim anime.', 'This is an anime game.', [KORE, WD, NO])
ANIME_HON_DOKO = S('アニメのほんはどこですか。', 'Buku anime di mana?', 'Where are the anime books?', [NO, DOKO])
SONO_GEEMU_IKURA = S('そのゲームはいくらですか。', 'Gim itu berapa harganya?', 'How much is that game?', [KONO, WD, IKURA])
GEEMU_NISEN = S('ゲームはにせんえんです。', 'Gimnya dua ribu yen.', 'The game is 2,000 yen.', [WD, YEN])
ANIME_GEEMU_Q = S('アニメですか、ゲームですか。', 'Anime atau gim?', 'Anime or games?', [KAKA])
GEEMU_DESU = S('ゲームです。', 'Gim.', 'Games.',
               context=('Jawaban untuk "Anime atau gim?"', 'Answer to "Anime or games?"'))
why(WHY_KONO, KONO_GEEMU_II, SONO_GEEMU_IKURA)
why(WHY_NO, KORE_ANIME_GEEMU, ANIME_HON_DOKO)

T_CAMERA_WHERE = SC('Kamu masuk ke toko elektronik dan mencari kamera. Kamu bertanya ke petugas ...',
                    'You walk into an electronics store looking for cameras. You ask a clerk ...',
                    KAMERA_DOKO, [TEREBI_ASOKO, KONO_KAMERA_KU])
T_TV_THERE = R('Pelanggan cari TV (letaknya di ujung toko). Jawab:',
               'You work at an electronics store. A customer is looking for TVs. They are at the far end:',
               S('テレビはどこですか。', 'TV-nya di mana?', 'Where are the TVs?', [DOKO]), TEREBI_ASOKO,
               [KAMERA_TAKAI, HAI_SOU])
T_BUY_CAMERA = SC('Kamu sudah memilih kamera di tanganmu. Kamu bilang ke petugas ...',
                  'You have picked out the camera in your hand. You tell the clerk ...',
                  KONO_KAMERA_KU, [SONO_KAMERA_II_Q, KAMERA_DOKO])
T_GAME_PRICE = R('Temanmu menunjuk gim di tanganmu dan bertanya. Harganya dua ribu yen:',
                 'Your friend points at the game in your hand and asks. It costs 2,000 yen:',
                 SONO_GEEMU_IKURA, S('にせんえんです。', 'Dua ribu yen.', "It's 2,000 yen.", [YEN],
                                     context=('Jawaban untuk "Gim itu berapa harganya?"', 'Answer to "How much is that game?"')),
                 [GEEMU_NISEN, KONO_GEEMU_II])
T_ANIME_OR = R('Temanmu bertanya kamu mau lihat apa di toko. Kamu mau lihat gim:',
               'Your friend asks what you want to look at in the shop. You want games:',
               ANIME_GEEMU_Q, GEEMU_DESU, [HAI_SOU, GEEMU_DOKO])

lesson(
    lambda: sesi(new=[terebi, kamera],
                 sents=[KONO_TEREBI_IKURA, ANO_TEREBI_YASUI, SONO_KAMERA_II_Q, KONO_KAMERA_KU, KAMERA_DOKO, TEREBI_ASOKO,
                        KORE_DARE_KAMERA, KAMERA_TAKAI]),
    lambda: sesi(new=[geemu, anime],
                 sents=[GEEMU_DOKO, KONO_GEEMU_II, KORE_ANIME_GEEMU, ANIME_HON_DOKO, SONO_GEEMU_IKURA, GEEMU_NISEN,
                        ANIME_GEEMU_Q, GEEMU_DESU, KAMERA_DOKO],
                 tasks=[T_CAMERA_WHERE, T_TV_THERE, T_BUY_CAMERA, T_GAME_PRICE, T_ANIME_OR]),
)

# ---------- Paw 2: alat tulis ----------
nooto = word('nooto', 'ノート')
pen = word('pen', 'ペン')
enpitsu = word('enpitsu', 'えんぴつ', meaning='pensil', english='pencil', emoji='✏️')
keshigomu = word('keshigomu', 'けしゴム', meaning='penghapus', english='eraser', emoji=False)

NOOTO_KU = S('ノートをください。', 'Saya minta buku catatan.', "I'd like a notebook.", [KU])
KONO_PEN_IKURA = S('このペンはいくらですか。', 'Pulpen ini berapa harganya?', 'How much is this pen?', [KONO, WD, IKURA])
PEN_HYAKU = S('ペンはひゃくえんです。', 'Pulpennya seratus yen.', 'The pen is 100 yen.', [WD, YEN])
KORE_W_NOOTO = S('これはわたしのノートです。', 'Ini adalah buku catatan saya.', 'This is my notebook.', [KORE, WD, NO])
SONO_PEN_DARE = S('そのペンはだれのですか。', 'Pulpen itu punya siapa?', 'Whose pen is that?', [KONO, WD, NOMONO, KA])
NOOTO_TO_PEN = S('ノートとペンをください。', 'Saya minta buku catatan dan pulpen.', "I'd like a notebook and a pen.",
                 [TO, KU])
ANO_NOOTO_YASUI = S('あのノートはやすいです。', 'Buku catatan yang di sana itu murah.', 'That notebook over there is cheap.',
                    [KONO, WD])
PEN_DOKO = S('ペンはどこですか。', 'Pulpennya di mana?', 'Where are the pens?', [DOKO])
why(WHY_KONO, KONO_PEN_IKURA, SONO_PEN_DARE, ANO_NOOTO_YASUI)
why(WHY_NO, KORE_W_NOOTO)

ENPITSU_KU = S('えんぴつをください。', 'Saya minta pensil.', "I'd like a pencil.", [KU])
KONO_KESHI_IKURA = S('このけしゴムはいくらですか。', 'Penghapus ini berapa harganya?', 'How much is this eraser?',
                     [KONO, WD, IKURA])
ENPITSU_TO_KESHI = S('えんぴつとけしゴムをください。', 'Saya minta pensil dan penghapus.', "I'd like a pencil and an eraser.",
                     [TO, KU])
KESHI_DOKO = S('けしゴムはどこですか。', 'Penghapusnya di mana?', 'Where are the erasers?', [DOKO])
ENPITSU_KOKO = S('えんぴつはここです。', 'Pensilnya di sini.', 'The pencils are here.', [KOKO])
KESHI_KASHITE = S('けしゴム、いいですか。', 'Boleh pinjam penghapusnya?', 'Can I borrow your eraser?', [KA])
SORE_ENPITSU_Q = S('それはえんぴつですか、ペンですか。', 'Itu pensil atau pulpen?', 'Is that a pencil or a pen?',
                   [KORE, WD, KAKA])
why(WHY_KONO, KONO_KESHI_IKURA)
why(WHY_KOKO, ENPITSU_KOKO)
why(WHY_KORE, SORE_ENPITSU_Q)

T_SCHOOL = SC('Besok hari pertama kelas bahasa Jepang. Di toko, kamu mau beli buku catatan dan pulpen. Kamu bilang ...',
              'Tomorrow is your first Japanese class. At the shop, you want to buy a notebook and a pen. You say ...',
              NOOTO_TO_PEN, [NOOTO_KU, PEN_DOKO])
T_PEN_PRICE = R('Kamu kasir; pelanggan tanya harga pulpen (100 yen):',
                'You are a cashier at a stationery shop. A customer points at a pen and asks. It is 100 yen:',
                KONO_PEN_IKURA, PEN_HYAKU, [NOOTO_KU, HAI_SOU])
T_BORROW = SC('Di kelas, kamu salah menulis dan tidak punya penghapus. Kamu bilang ke teman di sebelahmu ...',
              "In class you make a mistake and don't have an eraser. You say to the classmate next to you ...",
              KESHI_KASHITE, [KESHI_DOKO, ENPITSU_KU])
T_LEND = R('Teman sekelasmu bilang:', 'Your classmate says:', KESHI_KASHITE, HAI_DOUZO,
           [ENPITSU_KOKO, SOU_KA])
T_BOTH = SC('Kamu mau beli pensil dan penghapus sekaligus. Kamu bilang ...', 'You want to buy a pencil and an eraser. You say ...',
            ENPITSU_TO_KESHI, [ENPITSU_KU, KONO_KESHI_IKURA])

lesson(
    lambda: sesi(new=[nooto, pen],
                 sents=[NOOTO_KU, KONO_PEN_IKURA, PEN_HYAKU, KORE_W_NOOTO, SONO_PEN_DARE, NOOTO_TO_PEN, ANO_NOOTO_YASUI,
                        PEN_DOKO]),
    lambda: sesi(new=[enpitsu, keshigomu],
                 sents=[ENPITSU_KU, KONO_KESHI_IKURA, ENPITSU_TO_KESHI, KESHI_DOKO, ENPITSU_KOKO, KESHI_KASHITE,
                        SORE_ENPITSU_Q],
                 tasks=[T_SCHOOL, T_PEN_PRICE, T_BORROW, T_LEND, T_BOTH]),
)

# ---------- Paw 3: letak barang di toserba ----------
depaato = word('depaato', 'デパート')
misete = word('misetekudasai', 'みせてください', meaning='tolong perlihatkan', english='please show me', pos='exp',
              emoji=False)

DEPAATO_DOKO = S('デパートはどこですか。', 'Toserbanya di mana?', 'Where is the department store?', [DOKO])
DEPAATO_ASOKO = S('デパートはあそこです。', 'Toserbanya di sana.', 'The department store is over there.', [KOKO])
KONO_DEPAATO_TAKAI = S('このデパートはたかいです。', 'Toserba ini mahal.', 'This department store is expensive.', [KONO, WD])
DEPAATO_EREBEETAA = S('デパートのエレベーターはどこですか。', 'Lift di toserbanya di mana?',
                      "Where is the department store's elevator?", [NO, DOKO])
DEPAATO_TOIRE = S('デパートのトイレはあちらです。', 'Toilet toserbanya di sebelah sana.',
                  "The department store's restroom is that way.", [NO, WD])
SUMI_PEN_DOKO = S('すみません、ペンはどこですか。', 'Permisi, pulpennya di mana?', 'Excuse me, where are the pens?', [DOKO])
KAMERA_ACHIRA = S('カメラはあちらです。', 'Kameranya di sebelah sana.', 'The cameras are that way.', [WD])
why(WHY_KONO, KONO_DEPAATO_TAKAI)
why(WHY_KOCHIRA, DEPAATO_TOIRE, KAMERA_ACHIRA)

SONO_KAMERA_MISETE = S('そのカメラをみせてください。', 'Tolong perlihatkan kamera itu.', 'Please show me that camera.', [KONO])
ANO_KABAN_MISETE = S('あのかばんをみせてください。', 'Tolong perlihatkan tas yang di sana itu.',
                     'Please show me that bag over there.', [KONO])
KORE_MISETE = S('これをみせてください。', 'Tolong perlihatkan yang ini.', 'Please show me this one.', [KORE])
MENYUU_MISETE = S('メニューをみせてください。', 'Tolong perlihatkan menunya.', 'Please show me the menu.')
SONO_TEREBI_MISETE = S('すみません、そのテレビをみせてください。', 'Permisi, tolong perlihatkan TV itu.',
                       'Excuse me, please show me that TV.', [KONO])
HAI_DOUZO_MISETE = S('はい、どうぞ。こちらです。', 'Baik, silakan. Yang ini.', 'Sure. Here you are.')
why(WHY_KONO, SONO_KAMERA_MISETE, ANO_KABAN_MISETE, SONO_TEREBI_MISETE)
why(WHY_KORE, KORE_MISETE)

CARD_MISETE = card('N をみせてください',
                   'Untuk minta melihat barang dari dekat, sebut barangnya lalu をみせてください: そのカメラを'
                   'みせてください (tolong perlihatkan kamera itu).',
                   'To ask to see something up close, say the thing, then をみせてください: そのカメラをみせてください '
                   '(please show me that camera).',
                   [SONO_KAMERA_MISETE, KORE_MISETE], english_title='N をみせてください')

T_DEPT_WHERE = SC('Kamu mencari toserba di dekat stasiun. Kamu bertanya ke orang yang lewat ...',
                  'You are looking for the department store near the station. You ask a passer-by ...',
                  DEPAATO_DOKO, [DEPAATO_ASOKO, KONO_DEPAATO_TAKAI])
T_SHOW_CAMERA = SC('Kamera yang kamu incar ada di balik etalase di depan penjual. Kamu bilang ...',
                   "The camera you want is behind the glass, near the clerk. You say ...",
                   SONO_KAMERA_MISETE, [KONO_KAMERA_KU, KAMERA_DOKO])
KONO_KABAN_Q = S('このかばんはいいですか。', 'Apakah tas ini bagus?', 'Is this bag good?', [KONO, WD, KA],
                 why=WHY_KONO)
T_SHOW_BAG = SC('Ada tas bagus jauh di rak atas. Kamu minta penjual memperlihatkannya ...',
                "There's a nice bag high up on a far shelf. You ask the clerk to show it to you ...",
                ANO_KABAN_MISETE, [SONO_KAMERA_MISETE, KONO_KABAN_Q])
T_STAFF_SHOW = R('Kamu penjual di toserba. Pelanggan bilang:', 'You work at a department store. A customer says:',
                 SONO_TEREBI_MISETE, HAI_DOUZO_MISETE, [KAMERA_ACHIRA, SOU_KA])
T_PEN_WHERE = R('Kamu penjual di toserba. Pelanggan bertanya. Pulpen ada di bagian sebelah sana:',
                'You work at a department store. A customer asks. The pens are in the section that way:',
                SUMI_PEN_DOKO, S('ペンはあちらです。', 'Pulpennya di sebelah sana.', 'The pens are that way.', [WD]),
                [DEPAATO_TOIRE, HAI_DOUZO])

lesson(
    lambda: sesi(new=[depaato],
                 sents=[DEPAATO_DOKO, DEPAATO_ASOKO, KONO_DEPAATO_TAKAI, DEPAATO_EREBEETAA, DEPAATO_TOIRE, SUMI_PEN_DOKO,
                        KAMERA_ACHIRA, GEEMU_DOKO]),
    lambda: sesi(new=[misete], card=CARD_MISETE,
                 sents=[SONO_KAMERA_MISETE, ANO_KABAN_MISETE, KORE_MISETE, MENYUU_MISETE, SONO_TEREBI_MISETE,
                        HAI_DOUZO_MISETE, DEPAATO_DOKO],
                 tasks=[T_DEPT_WHERE, T_SHOW_CAMERA, T_SHOW_BAG, T_STAFF_SHOW, T_PEN_WHERE]),
)

# ---------- Paw 4: praktik, beli oleh-oleh ----------
omiyage = word('omiyage', 'おみやげ', meaning='oleh-oleh', english='souvenir', emoji='🛍️')

OMIYAGE_DOKO = S('おみやげはどこですか。', 'Oleh-olehnya di mana?', 'Where are the souvenirs?', [DOKO])
KORE_OMIYAGE = S('これはおみやげです。', 'Ini adalah oleh-oleh.', 'This is a souvenir.', [KORE, WD])
KONO_OMIYAGE_IKURA = S('このおみやげはいくらですか。', 'Oleh-oleh ini berapa harganya?', 'How much is this souvenir?',
                       [KONO, WD, IKURA])
HAHA_OMIYAGE = S('ははのおみやげです。', 'Oleh-oleh untuk ibu saya.', "It's a souvenir for my mother.", [NO],
                 context=('Jawaban untuk "Oleh-oleh untuk siapa?"', 'Answer to "Who is the souvenir for?"'))
OMIYAGE_DARE_Q = S('だれのおみやげですか。', 'Oleh-oleh untuk siapa?', 'Who is the souvenir for?', [NO, KA])
KORE_TO_SORE = S('これとそれをください。', 'Saya minta ini dan itu.', "I'd like this one and that one.", [KORE, TO, KU])
OMIYAGE_YASUI = S('このおみやげはやすいです。', 'Oleh-oleh ini murah.', 'This souvenir is cheap.', [KONO, WD])
why(WHY_KONO, KONO_OMIYAGE_IKURA, OMIYAGE_YASUI)
why(WHY_KORE, KORE_OMIYAGE, KORE_TO_SORE)
why(WHY_NO, HAHA_OMIYAGE, OMIYAGE_DARE_Q)

P_FIND = SC('Kamu masuk ke toserba dan ingin membeli oleh-oleh. Kamu bertanya ke petugas ...',
            'You enter a department store to buy souvenirs. You ask a clerk ...',
            OMIYAGE_DOKO, [KORE_OMIYAGE, DEPAATO_DOKO])
P_FOR_WHOM = R('Penjual bertanya. Oleh-oleh itu untuk ibumu:', 'The clerk asks. The souvenir is for your mother:',
               OMIYAGE_DARE_Q, HAHA_OMIYAGE, [KORE_OMIYAGE, HAI_SOU])
P_TWO = SC('Pilih 2 kotak kue (di tanganmu & di tangan penjual):',
           'You pick two boxes of sweets: one in your hand and one in the clerk\'s hand. You say ...',
           KORE_TO_SORE, [KORE_MISETE, OMIYAGE_YASUI])
P_PRICE = SC('Kotak oleh-oleh di tanganmu tidak ada harganya. Kamu bertanya ...',
             "The souvenir box in your hand has no price. You ask ...",
             KONO_OMIYAGE_IKURA, [OMIYAGE_DOKO, ZENBU_SEN])
P_WRAP_BAG = R('Kasir bertanya. Oleh-olehnya banyak:', 'The cashier asks. You have lots of souvenirs:',
               FUKURO_Q, FUKURO_ONEGAI, [FUKURO_DAIJOUBU, RESHIITO_DAIJOUBU])

lesson(
    lambda: sesi(new=[omiyage],
                 sents=[OMIYAGE_DOKO, KORE_OMIYAGE, KONO_OMIYAGE_IKURA, HAHA_OMIYAGE, OMIYAGE_DARE_Q, KORE_TO_SORE],
                 tasks=[P_FIND, P_FOR_WHOM, P_TWO, T_CAMERA_WHERE, T_SCHOOL, T_SHOW_CAMERA]),
    lambda: sesi(sents=[OMIYAGE_YASUI, KORE_TO_SORE, HAHA_OMIYAGE, SONO_KAMERA_MISETE, NOOTO_TO_PEN, ZENBU_IKURA],
                 tasks=[P_PRICE, P_WRAP_BAG, T_CARD_Q, T_BOTH, T_STAFF_SHOW, T_DEPT_WHERE]),
)
end_unit()

stage_exam(32)
checkpoint(32)
