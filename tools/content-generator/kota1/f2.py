# Kota 1 (Fukuoka), Tahap 2: Unit 3 (ini dan itu) dan Unit 4 (angka dan harga).
from core import *
from f1 import KA, KU, HAI_SOU, SUMIMASEN, ARIGATOU_S, IRASSHAI, DOUZO

stage(17, 'Ini Apa?', 'What Is This?',
      'Menunjuk benda, bertanya ini atau itu, dan menanyakan harga.',
      'Point at things, ask this or that, and ask how much.', 'pemburu-harga')

KORE = pattern('kore', 'これ・それ・あれ', 'ini, itu, yang di sana itu', 'this, that, that over there', 'これはかさです')
KONO = pattern('kono', 'この・その・あの + N', 'N ini, N itu', 'this N, that N', 'このかばん')
KAKA = pattern('ka-ka', 'N1ですか、N2ですか', 'N1 atau N2?', 'N1 or N2?', 'おちゃですか、みずですか')
JA = pattern('ja-arimasen', 'N1はN2じゃないです', 'N1 bukan N2', 'N1 is not N2', 'これはかさじゃないです')
form_pattern('noun', 'neg', JA)
spare('は', KORE)
spare('じゃないです', JA)
needs('じゃないです', JA)

# =====================================================================================================
unit('k1-u3', 17, 'Ini dan Itu', 'This and That',
     'Menunjuk benda dan bertanya ini atau itu',
     'Point at things and ask whether it is this or that', [
         ('Ini apa?', 'What is this?', 'pola'),
         ('Sepatu ini', 'These shoes', 'pola'),
         ('Atau?', 'Or?', 'pola'),
         ('Di toko payung', 'At the umbrella shop', 'cerita'),
     ])

# ---------- Pelajaran 1: ini apa? ----------
kore = word('kore', 'これ', 'これ', 'ini', 'this', pos='demo')
sore = word('sore', 'それ', 'それ', 'itu', 'that', pos='demo')
kasa = word('kasa', 'かさ', 'かさ', 'payung', 'umbrella', '☂️')
are = word('are', 'あれ', 'あれ', 'yang di sana itu', 'that over there', pos='demo')
kaban = word('kaban', 'かばん', 'かばん', 'tas', 'bag', '👜')
hon = word('hon', 'ほん', 'ほん', 'buku', 'book', '📕')
nan = word('nan', 'なん', 'なん', 'apa', 'what', pos='q')
kagi = word('kagi', 'かぎ', 'かぎ', 'kunci', 'key', '🔑')
saifu = word('saifu', 'さいふ', 'さいふ', 'dompet', 'wallet', '👛')

KORE_KASA = S('これはかさです。', 'Ini adalah payung.', 'This is an umbrella.', [KORE])
SORE_KASA = S('それはかさです。', 'Itu adalah payung.', "That's an umbrella.", [KORE])
KORE_KASA_Q = S('これはかさですか。', 'Apakah ini payung?', 'Is this an umbrella?', [KORE, KA])
SORE_KASA_Q = S('それはかさですか。', 'Apakah itu payung?', 'Is that an umbrella?', [KORE, KA])
ARE_KABAN = S('あれはかばんです。', 'Yang di sana itu adalah tas.', 'That over there is a bag.', [KORE])
KORE_HON = S('これはほんです。', 'Ini adalah buku.', 'This is a book.', [KORE])
ARE_KABAN_Q = S('あれはかばんですか。', 'Apakah yang di sana itu tas?', 'Is that over there a bag?', [KORE, KA])
IIE_KASA = S('いいえ、かさです。', 'Bukan, itu payung.', "No, it's an umbrella.")
SORE_HON_Q = S('それはほんですか。', 'Apakah itu buku?', 'Is that a book?', [KORE, KA])
KORE_NAN = S('これはなんですか。', 'Ini apa?', 'What is this?', [KORE, KA])
SORE_NAN = S('それはなんですか。', 'Itu apa?', 'What is that?', [KORE, KA])
ARE_NAN = S('あれはなんですか。', 'Yang di sana itu apa?', 'What is that over there?', [KORE, KA])
KORE_KAGI = S('これはかぎです。', 'Ini adalah kunci.', 'This is a key.', [KORE])
SORE_SAIFU = S('それはさいふです。', 'Itu adalah dompet.', "That's a wallet.", [KORE])
KORE_SUSHI = S('これはすしです。', 'Ini adalah sushi.', 'This is sushi.', [KORE])

CARD_KORE = card('これ・それ・あれ',
                 'これ untuk benda di dekatmu, それ untuk benda di dekat lawan bicara, あれ untuk benda yang jauh dari kalian berdua. は di sini dibaca "wa".',
                 'これ is for things near you, それ for things near the other person, and あれ for things far from both of you. Here は is read "wa".',
                 [KORE_KASA, SORE_KASA])
CARD_NAN = card('〜はなんですか',
                'なん artinya apa. Ganti nama bendanya dengan なん untuk bertanya: これはなんですか artinya "Ini apa?".',
                'なん means what. Put なん where the thing would go to ask: これはなんですか means "What is this?".',
                [KORE_NAN, KORE_KAGI])


@exam_extra
def _r_kagi(s):
    reply(s, 'Temanmu menunjuk kunci yang kamu pegang:', 'Your friend points at the key in your hand:',
          SORE_NAN, KORE_KAGI, [SORE_SAIFU, ARE_KABAN])


lesson(
    lambda: sesi(new=[kore, sore, kasa], card=CARD_KORE,
                 sents=[KORE_KASA, SORE_KASA, KORE_KASA_Q, SORE_KASA_Q, HAI_SOU, KORE_SUSHI]),
    lambda: sesi(new=[are, kaban, hon],
                 sents=[ARE_KABAN, KORE_HON, ARE_KABAN_Q, IIE_KASA, SORE_HON_Q, KORE_KASA]),
    lambda: sesi(new=[nan, kagi, saifu], card=CARD_NAN,
                 sents=[KORE_NAN, SORE_NAN, ARE_NAN, KORE_KAGI, SORE_SAIFU, KORE_HON]),
)

# ---------- Pelajaran 2: sepatu ini ----------
kono = word('kono', 'この', 'この', 'ini (+ benda)', 'this (+ noun)', pos='demo-n')
sono = word('sono', 'その', 'その', 'itu (+ benda)', 'that (+ noun)', pos='demo-n')
kutsu = word('kutsu', 'くつ', 'くつ', 'sepatu', 'shoes', '👟')
ano = word('ano', 'あの', 'あの', 'yang di sana itu (+ benda)', 'that over there (+ noun)', pos='demo-n')
tokei = word('tokei', 'とけい', 'とけい', 'jam', 'watch, clock', '⌚')
megane = word('megane', 'めがね', meaning='kacamata', english='glasses', emoji='👓')
boushi = word('boushi', 'ぼうし', meaning='topi', english='hat', emoji='🧢')

KONO_KUTSU_KU = S('このくつをください。', 'Saya minta sepatu ini.', "I'd like these shoes.", [KONO, KU])
SONO_KUTSU_KU = S('そのくつをください。', 'Saya minta sepatu itu.', "I'd like those shoes.", [KONO, KU])
KONO_SUSHI = S('このすしはおいしいです。', 'Sushi ini enak.', 'This sushi is tasty.', [KONO])
SONO_KASA_KU = S('そのかさをください。', 'Saya minta payung itu.', "I'd like that umbrella.", [KONO, KU])
KONO_KUTSU_Q = S('このくつですか。', 'Sepatu yang ini?', 'These shoes?', [KONO, KA])
ANO_TOKEI_KU = S('あのとけいをください。', 'Saya minta jam yang di sana itu.', "I'd like that watch over there.",
                 [KONO, KU])
ANO_KABAN_KU = S('あのかばんをください。', 'Saya minta tas yang di sana itu.', "I'd like that bag over there.",
                 [KONO, KU])
SONO_HON_KU = S('そのほんをください。', 'Saya minta buku itu.', "I'd like that book.", [KONO, KU])
KONO_TOKEI_Q = S('このとけいですか。', 'Jam yang ini?', 'This watch?', [KONO, KA])
KONO_MEGANE_Q = S('このめがねですか。', 'Kacamata yang ini?', 'These glasses?', [KONO, KA])
HAI_SONO_MEGANE = S('はい、そのめがねです。', 'Ya, kacamata itu.', 'Yes, those glasses.', [KONO])
KONO_BOUSHI_KU = S('このぼうしをください。', 'Saya minta topi ini.', "I'd like this hat.", [KONO, KU])
ANO_BOUSHI = S('あのぼうしはなんですか。', 'Topi yang di sana itu apa?', 'What is that hat over there?', [KONO, KA])

CARD_KONO = card('この・その・あの + N',
                 'この, その, dan あの selalu diikuti benda: このくつ sepatu ini, そのかさ payung itu. これ, それ, dan あれ berdiri sendiri.',
                 'この, その, and あの always come before a noun: このくつ is these shoes, そのかさ is that umbrella. これ, それ, and あれ stand alone.',
                 [KONO_KUTSU_KU, SONO_KASA_KU])


@exam_extra
def _s_kutsu(s):
    scene(s, 'Kamu mau membeli sepatu yang dipegang pegawai toko.', "You want to buy the shoes the clerk is holding.",
          SONO_KUTSU_KU, [KONO_KUTSU_Q, ANO_BOUSHI])


lesson(
    lambda: sesi(new=[kono, sono, kutsu], card=CARD_KONO,
                 sents=[KONO_KUTSU_KU, SONO_KUTSU_KU, KONO_SUSHI, SONO_KASA_KU, KONO_KUTSU_Q]),
    lambda: sesi(new=[ano, tokei],
                 sents=[ANO_TOKEI_KU, ANO_KABAN_KU, SONO_HON_KU, KONO_TOKEI_Q, KONO_SUSHI, HAI_SOU]),
    lambda: sesi(new=[megane, boushi],
                 sents=[KONO_MEGANE_Q, HAI_SONO_MEGANE, KONO_BOUSHI_KU, ANO_BOUSHI, SONO_KUTSU_KU],
                 extra=[_s_kutsu]),
)

# ---------- Pelajaran 3: atau? ----------
KAKA_OCHA = S('おちゃですか、みずですか。', 'Teh atau air?', 'Tea or water?', [KAKA])
OCHA_DESU2 = S('おちゃです。', 'Teh.', 'Tea.')
KAKA_SUSHI = S('すしですか、さかなですか。', 'Sushi atau ikan?', 'Sushi or fish?', [KAKA])
KAKA_NIKU = S('これはにくですか、さかなですか。', 'Ini daging atau ikan?', 'Is this meat or fish?', [KORE, KAKA])
SAKANA_DESU = S('さかなです。', 'Ikan.', 'Fish.')
KAKA_KASA = S('それはかさですか、かばんですか。', 'Itu payung atau tas?', 'Is that an umbrella or a bag?', [KORE, KAKA])
KASA_DESU = S('かさです。', 'Payung.', 'Umbrella.')
KASA_NEG = S('これはかさじゃないです。', 'Ini bukan payung.', "This isn't an umbrella.", [KORE, JA])
HON_NEG = S('それはほんじゃないです。', 'Itu bukan buku.', "That isn't a book.", [KORE, JA])
IIE_KASA_NEG = S('いいえ、かさじゃないです。', 'Bukan, itu bukan payung.', "No, it isn't an umbrella.", [JA])
TOKEI_NEG = S('あれはとけいじゃないです。', 'Yang di sana itu bukan jam.', "That over there isn't a clock.", [KORE, JA])
SUSHI_NEG = S('これはすしじゃないです。', 'Ini bukan sushi.', "This isn't sushi.", [KORE, JA])
IIE_SUSHI_NEG = S('いいえ、すしじゃないです。', 'Bukan, ini bukan sushi.', "No, it isn't sushi.", [JA])

CARD_KAKA = card('N1ですか、N2ですか',
                 'Dua pertanyaan berurutan artinya "N1 atau N2?". Jawabnya langsung dengan salah satunya, tanpa はい atau いいえ.',
                 'Two questions in a row mean "N1 or N2?". Answer with one of them directly, without はい or いいえ.',
                 [KAKA_OCHA, OCHA_DESU2])
CARD_JA = card('N1はN2じゃないです',
               'Untuk bilang "bukan", ganti です dengan じゃないです. Bentuk ini yang biasa dipakai saat ngobrol.',
               'To say "is not", swap です for じゃないです. This is the form people use when they talk.',
               [KASA_NEG, HON_NEG])


@exam_extra
def _r_kaka(s):
    reply(s, 'Pelayan bertanya. Kamu mau teh:', 'The server asks. You want tea:',
          KAKA_OCHA, OCHA_DESU2, [SAKANA_DESU, HAI_SOU])


@exam_extra
def _r_sushi_neg(s):
    reply(s, 'Temanmu menunjuk piring ikan bakar:', 'Your friend points at a plate of grilled fish:',
          S('それはすしですか。', 'Apakah itu sushi?', 'Is that sushi?', [KORE, KA]), IIE_SUSHI_NEG,
          [HAI_SOU, KASA_DESU])


lesson(
    lambda: sesi(card=CARD_KAKA,
                 sents=[KAKA_OCHA, OCHA_DESU2, KAKA_SUSHI, KAKA_NIKU, SAKANA_DESU, KAKA_KASA, KASA_DESU]),
    lambda: sesi(card=CARD_JA,
                 sents=[KASA_NEG, HON_NEG, IIE_KASA_NEG, TOKEI_NEG, SUSHI_NEG, IIE_SUSHI_NEG, KORE_KASA_Q],
                 extra=[change(KORE_HON, 'neg')]),
    lambda: sesi(sents=[KAKA_KASA, KASA_DESU, SUSHI_NEG, KAKA_NIKU, SAKANA_DESU, TOKEI_NEG, KONO_TOKEI_Q],
                 extra=[change(SORE_KASA, 'neg'), _r_kaka]),
)

# ---------- Pelajaran 4: di toko payung ----------
mise = word('mise', 'みせ', 'みせ', 'toko', 'shop', '🏪')
ja = word('ja', 'じゃ', 'じゃ', 'kalau begitu', 'well then', pos='exp')
ii = adj_i('ii', 'いい', 'いい', 'bagus, baik', 'good')

MISE_KASA = S('これはみせのかさですか。', 'Apakah ini payung toko?', "Is this the shop's umbrella?", [KORE, KA])
JA_KORE_KU = S('じゃ、これをください。', 'Kalau begitu, saya minta ini.', "Then I'll take this one.", [KU])
SUMI_KORE_NAN = S('すみません、これはなんですか。', 'Permisi, ini apa?', 'Excuse me, what is this?', [KORE, KA])
SORE_KASA2 = S('それはかさです。', 'Itu payung.', "That's an umbrella.", [KORE])
JA_SORE_KU = S('じゃ、それをください。', 'Kalau begitu, saya minta itu.', "Then I'll take that one.", [KU])
II_DESU = S('いいです。', 'Bagus.', 'Good.')
KONO_KASA_II = S('このかさ、いいですね。', 'Payung ini bagus, ya.', 'This umbrella is nice.', [KONO])
KONO_KASA_II_Q = S('このかさはいいですか。', 'Apakah payung ini bagus?', 'Is this umbrella good?', [KONO, KA])


@exam_extra
def _r_nan(s):
    reply(s, 'Di toko, kamu menunjuk benda di rak dan bertanya. Pegawai menjawab:',
          'At the shop, you point at something on the shelf. The clerk answers:',
          SUMI_KORE_NAN, SORE_KASA2, [KASA_NEG, ARIGATOU_S])


lesson(
    lambda: sesi(new=[mise, ja],
                 sents=[SUMI_KORE_NAN, SORE_KASA2, JA_SORE_KU, JA_KORE_KU, IRASSHAI, KONO_KUTSU_Q],
                 extra=[_r_nan]),
    lambda: sesi(new=[ii],
                 sents=[II_DESU, KONO_KASA_II_Q, JA_KORE_KU, ANO_BOUSHI, DOUZO, ARIGATOU_S],
                 extra=[_s_kutsu]),
    lambda: sesi(sents=[SUMI_KORE_NAN, SORE_KASA2, KAKA_KASA, KASA_DESU, JA_SORE_KU, ARIGATOU_S, SUSHI_NEG],
                 extra=[_r_nan, _r_kagi, _r_sushi_neg]),
)
end_unit()

# =====================================================================================================
unit('k1-u4', 17, 'Angka dan Harga', 'Numbers and Prices',
     'Menyebut angka dan menanyakan harga',
     'Say numbers and ask how much things cost', [
         ('Satu sampai lima', 'One to five', 'pola'),
         ('Sampai seribu', 'Up to a thousand', 'pola'),
         ('Berapa harganya?', 'How much is it?', 'pola'),
         ('Di pasar', 'At the market', 'cerita'),
     ])

IKURA = pattern('ikura', 'Nはいくらですか', 'N berapa harganya?', 'How much is N?', 'これはいくらですか')
YEN = pattern('en', '〜えんです', 'harganya ~ yen', "it's ~ yen", 'ひゃくえんです')

# ---------- Pelajaran 1: satu sampai lima ----------
ichi = word('ichi', 'いち', meaning='satu', english='one', emoji='1️⃣')
ni = word('ni', 'に', meaning='dua', english='two', emoji='2️⃣', entry=False)
san = word('san-3', 'さん', meaning='tiga', english='three', emoji='3️⃣', entry=False)
yon = word('yon', 'よん', meaning='empat', english='four', emoji='4️⃣')
go = word('go', 'ご', meaning='lima', english='five', emoji='5️⃣', entry=False)
roku = word('roku', 'ろく', meaning='enam', english='six', emoji='6️⃣')
nana = word('nana', 'なな', meaning='tujuh', english='seven', emoji='7️⃣')
hachi = word('hachi', 'はち', meaning='delapan', english='eight', emoji='8️⃣')
kyuu = word('kyuu', 'きゅう', meaning='sembilan', english='nine', emoji='9️⃣')
juu = word('juu', 'じゅう', meaning='sepuluh', english='ten', emoji='🔟')
for _w in (ichi, ni, san, yon, go, roku, nana, hachi, kyuu, juu):
    POS[_w] = 'num'
fill_group('いち', 'さん', 'よん', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう')

KORE_ICHI = S('これはいちですか。', 'Apakah ini satu?', 'Is this one?', [KORE, KA])
HAI_ICHI = S('はい、いちです。', 'Ya, satu.', "Yes, it's one.")
IIE_YON = S('いいえ、よんです。', 'Bukan, empat.', "No, it's four.")
SORE_YON = S('それはよんです。', 'Itu empat.', "That's four.", [KORE])
ROKU_Q = S('それはろくですか。', 'Apakah itu enam?', 'Is that six?', [KORE, KA])
HAI_ROKU = S('はい、ろくです。', 'Ya, enam.', "Yes, it's six.")
NANA_HACHI = S('なな、はち、きゅう。', 'Tujuh, delapan, sembilan.', 'Seven, eight, nine.')
KYUU_NEG = S('これはきゅうじゃないです。', 'Ini bukan sembilan.', "This isn't nine.", [KORE, JA])
ARE_NANA = S('あれはななです。', 'Yang di sana itu tujuh.', 'That over there is seven.', [KORE])
IIE_HACHI = S('いいえ、はちです。', 'Bukan, delapan.', "No, it's eight.")
JUU_DESU = S('じゅうです。', 'Sepuluh.', 'Ten.')

lesson(
    lambda: sesi(new=[ichi, ni, san], sents=[KORE_ICHI, HAI_ICHI]),
    lambda: sesi(new=[yon, go, roku], sents=[SORE_YON, ROKU_Q, HAI_ROKU, KORE_ICHI, IIE_YON]),
    lambda: sesi(new=[nana, hachi, kyuu],
                 sents=[NANA_HACHI, KYUU_NEG, ARE_NANA, IIE_HACHI, ROKU_Q, HAI_ROKU]),
)

# ---------- Pelajaran 2: sampai seribu ----------
hyaku = word('hyaku', 'ひゃく', 'ひゃく', 'seratus', 'one hundred', '💯')
sen = word('sen-1000', 'せん', 'せん', 'seribu', 'one thousand')
en_ = word('en', 'えん', 'えん', 'yen', 'yen', '💴')
for _w in (hyaku, sen):
    POS[_w] = 'num'
gloss('にひゃく', 'にひゃく', 'dua ratus', 'two hundred')
gloss('ごひゃく', 'ごひゃく', 'lima ratus', 'five hundred')
gloss('にせん', 'にせん', 'dua ribu', 'two thousand')
gloss('ごせん', 'ごせん', 'lima ribu', 'five thousand')
fill_group('ひゃく', 'にひゃく', 'ごひゃく', 'せん', 'にせん', 'ごせん')

JUU_HYAKU = S('じゅう、ひゃく、せん。', 'Sepuluh, seratus, seribu.', 'Ten, a hundred, a thousand.')
HYAKU_EN = S('ひゃくえんです。', 'Seratus yen.', "It's 100 yen.", [YEN])
NIHYAKU_EN = S('にひゃくえんです。', 'Dua ratus yen.', "It's 200 yen.", [YEN])
SEN_EN = S('せんえんです。', 'Seribu yen.', "It's 1,000 yen.", [YEN])
GOHYAKU_EN = S('ごひゃくえんです。', 'Lima ratus yen.', "It's 500 yen.", [YEN])
NISEN_EN = S('にせんえんです。', 'Dua ribu yen.', "It's 2,000 yen.", [YEN])
GOSEN_EN = S('ごせんえんです。', 'Lima ribu yen.', "It's 5,000 yen.", [YEN])
HYAKU_EN_Q = S('ひゃくえんですか。', 'Apakah seratus yen?', 'Is it 100 yen?', [YEN, KA])
IIE_SEN = S('いいえ、せんえんです。', 'Bukan, seribu yen.', "No, it's 1,000 yen.", [YEN])

CARD_YEN = card('〜えんです',
                'Harga disebut dengan angka + えん (yen). ひゃく seratus, せん seribu: にひゃくえん dua ratus yen, ごせんえん lima ribu yen.',
                'Prices are a number + えん (yen). ひゃく is a hundred, せん is a thousand: にひゃくえん is 200 yen, ごせんえん is 5,000 yen.',
                [HYAKU_EN, NISEN_EN])

lesson(
    lambda: sesi(new=[juu, hyaku, sen], sents=[JUU_HYAKU, JUU_DESU, NANA_HACHI, KYUU_NEG, ARE_NANA]),
    lambda: sesi(new=[en_], card=CARD_YEN,
                 sents=[HYAKU_EN, NIHYAKU_EN, SEN_EN, GOHYAKU_EN, NISEN_EN, HYAKU_EN_Q, IIE_SEN]),
    lambda: sesi(sents=[GOSEN_EN, GOHYAKU_EN, HYAKU_EN_Q, IIE_SEN, NIHYAKU_EN, SEN_EN, JUU_HYAKU]),
)

# ---------- Pelajaran 3: berapa harganya? ----------
ikura = word('ikura', 'いくら', 'いくら', 'berapa (harga)', 'how much', pos='q')
takai = adj_i('takai', 'たかい', 'たかい', 'mahal; tinggi', 'expensive; tall')
yasui = adj_i('yasui', 'やすい', meaning='murah', english='cheap')

KORE_IKURA = S('これはいくらですか。', 'Ini berapa?', 'How much is this?', [KORE, IKURA])
SORE_IKURA = S('それはいくらですか。', 'Itu berapa?', 'How much is that?', [KORE, IKURA])
KONO_KASA_IKURA = S('このかさはいくらですか。', 'Payung ini berapa?', 'How much is this umbrella?', [KONO, IKURA])
SONO_HON_IKURA = S('そのほんはいくらですか。', 'Buku itu berapa?', 'How much is that book?', [KONO, IKURA])
SUSHI_IKURA = S('すしはいくらですか。', 'Sushinya berapa?', 'How much is the sushi?', [IKURA])
TAKAI = S('たかいです。', 'Mahal.', 'Expensive.')
YASUI = S('やすいです。', 'Murah.', 'Cheap.')
TAKAI_Q = S('たかいですか。', 'Apakah mahal?', 'Is it expensive?', [KA])
IIE_YASUI = S('いいえ、やすいです。', 'Tidak, murah.', "No, it's cheap.")
KONO_TOKEI_TAKAI = S('このとけいはたかいです。', 'Jam ini mahal.', 'This watch is expensive.', [KONO])
KONO_KASA_YASUI = S('このかさはやすいです。', 'Payung ini murah.', 'This umbrella is cheap.', [KONO])
ANO_KUTSU_IKURA = S('あのくつはいくらですか。', 'Sepatu yang di sana itu berapa?', 'How much are those shoes over there?',
                    [KONO, IKURA])

CARD_IKURA = card('Nはいくらですか',
                  'いくら artinya berapa (harga). Tunjuk barangnya dengan これ atau このN, lalu tanya いくらですか.',
                  'いくら means how much. Point at the thing with これ or このN, then ask いくらですか.',
                  [KORE_IKURA, HYAKU_EN])


@exam_extra
def _r_ikura(s):
    reply(s, 'Kamu menunjuk payung di toko. Harganya seratus yen:',
          'You point at an umbrella in the shop. It costs 100 yen:',
          KONO_KASA_IKURA, HYAKU_EN, [TAKAI_Q, JA_KORE_KU])


lesson(
    lambda: sesi(new=[ikura], card=CARD_IKURA,
                 sents=[KORE_IKURA, SORE_IKURA, KONO_KASA_IKURA, HYAKU_EN, SONO_HON_IKURA, SEN_EN, SUSHI_IKURA]),
    lambda: sesi(new=[takai, yasui],
                 sents=[TAKAI, YASUI, TAKAI_Q, IIE_YASUI, KONO_TOKEI_TAKAI, KONO_KASA_YASUI, KORE_IKURA]),
    lambda: sesi(sents=[ANO_KUTSU_IKURA, GOSEN_EN, TAKAI_Q, IIE_YASUI, SUSHI_IKURA, NIHYAKU_EN, KONO_TOKEI_TAKAI],
                 extra=[_r_ikura]),
)

# ---------- Pelajaran 4: di pasar ----------
ringo = word('ringo', 'りんご', meaning='apel', english='apple', emoji='🍎')
mikan = word('mikan', 'みかん', 'みかん', 'jeruk mandarin', 'mandarin orange', '🍊')

RINGO_IKURA = S('りんごはいくらですか。', 'Apelnya berapa?', 'How much are the apples?', [IKURA])
MIKAN_IKURA = S('みかんはいくらですか。', 'Jeruknya berapa?', 'How much are the oranges?', [IKURA])
RINGO_KU = S('じゃ、りんごをください。', 'Kalau begitu, saya minta apel.', "Then I'd like apples.", [KU])
MIKAN_YASUI = S('みかんはやすいです。', 'Jeruknya murah.', 'The oranges are cheap.')
SUMI_IKURA = S('すみません、これはいくらですか。', 'Permisi, ini berapa?', 'Excuse me, how much is this?', [KORE, IKURA])
GOHYAKU_DESU_Q = S('ごひゃくえんですか。', 'Apakah lima ratus yen?', 'Is it 500 yen?', [YEN, KA])
HAI_GOHYAKU = S('はい、ごひゃくえんです。', 'Ya, lima ratus yen.', "Yes, it's 500 yen.", [YEN])


@exam_extra
def _s_ikura(s):
    scene(s, 'Di pasar, kamu mau tahu harga jeruk.', 'At the market, you want to know the price of the oranges.',
          MIKAN_IKURA, [MIKAN_YASUI, RINGO_KU])


@exam_extra
def _r_gohyaku(s):
    reply(s, 'Penjual bilang harganya. Kamu memastikan:', 'The seller tells you the price. You double-check:',
          GOHYAKU_EN, GOHYAKU_DESU_Q, [ARIGATOU_S, TAKAI])


lesson(
    lambda: sesi(new=[ringo, mikan],
                 sents=[RINGO_IKURA, MIKAN_IKURA, RINGO_KU, MIKAN_YASUI, HYAKU_EN, IRASSHAI],
                 extra=[_s_ikura]),
    lambda: sesi(sents=[SUMI_IKURA, GOHYAKU_EN, GOHYAKU_DESU_Q, HAI_GOHYAKU, TAKAI_Q, IIE_YASUI, RINGO_KU,
                        ARIGATOU_S],
                 extra=[_r_gohyaku]),
    lambda: sesi(sents=[SUMI_IKURA, NISEN_EN, TAKAI, JA_KORE_KU, MIKAN_IKURA, SEN_EN, KONO_KASA_YASUI],
                 extra=[_r_ikura, _s_ikura, _r_gohyaku]),
)
end_unit()

stage_exam(17)
checkpoint(17)
