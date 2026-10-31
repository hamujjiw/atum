# Kota 1 (Fukuoka), Tahap 4: Unit 7 (katakana di kota) dan Unit 8 (di mana?).
from core import *
from f1 import KA, KU, HAI_SOU, ARIGATOU_S, DOUMO_ARIGATOU, IRASSHAI, DOUZO, OCHA_DESU
from f2 import KORE, KONO, KAKA, JA, IKURA, YEN, HYAKU_EN, GOHYAKU_EN, SEN_EN, JA_KORE_KU
from f3 import WD, SAN, NO, NOMONO, MO

stage(19, 'Di Kota', 'Around Town',
      'Membaca katakana di menu dan papan, lalu mencari toilet, stasiun, dan toko.',
      'Read katakana on menus and signs, then find the restroom, the station, and shops.', 'jago-katakana')

# =====================================================================================================
unit('k1-u7', 19, 'Katakana di Kota', 'Katakana in Town',
     'Membaca kata serapan di menu, papan, dan toko',
     'Read loanwords on menus, signs, and in shops', [
         ('Kopi dan jus', 'Coffee and juice', 'pola'),
         ('Naik apa?', 'Getting around', 'pola'),
         ('Barang-barang', 'Things', 'pola'),
         ('Di kafe', 'At the cafe', 'cerita'),
     ])

# ---------- Pelajaran 1: kopi dan jus ----------
koohii = word('koohii', 'コーヒー', 'コーヒー', 'kopi', 'coffee', '☕')
juusu = word('juusu', 'ジュース', 'ジュース', 'jus', 'juice', '🧃')
keeki = word('keeki', 'ケーキ', meaning='kue', english='cake', emoji='🍰')
pan = word('pan', 'パン', 'パン', 'roti', 'bread', '🍞')
sandoicchi = word('sandoicchi', 'サンドイッチ', 'サンドイッチ', 'roti isi', 'sandwich', '🥪')
sarada = word('sarada', 'サラダ', 'サラダ', 'salad', 'salad', '🥗')

KOOHII_KU = S('コーヒーをください。', 'Saya minta kopi.', "I'd like coffee.", [KU])
JUUSU_KU = S('ジュースをください。', 'Saya minta jus.', "I'd like juice.", [KU])
KAKA_KOOHII = S('コーヒーですか、おちゃですか。', 'Kopi atau teh?', 'Coffee or tea?', [KAKA])
KOOHII_DESU = S('コーヒーです。', 'Kopi.', 'Coffee.')
KOOHII_OISHII = S('このコーヒーはおいしいです。', 'Kopi ini enak.', 'This coffee is good.', [KONO])
KEEKI_KU = S('ケーキをください。', 'Saya minta kue.', "I'd like cake.", [KU])
PAN_KU = S('パンをください。', 'Saya minta roti.', "I'd like bread.", [KU])
KEEKI_IKURA = S('このケーキはいくらですか。', 'Kue ini berapa?', 'How much is this cake?', [KONO, IKURA])
PAN_IKURA = S('パンはいくらですか。', 'Rotinya berapa?', 'How much is the bread?', [IKURA])
SANDO_KU = S('サンドイッチをください。', 'Saya minta roti isi.', "I'd like a sandwich.", [KU])
SARADA_OISHII = S('このサラダはおいしいです。', 'Salad ini enak.', 'This salad is good.', [KONO])
KAKA_PAN = S('パンですか、ごはんですか。', 'Roti atau nasi?', 'Bread or rice?', [KAKA])
PAN_DESU = S('パンです。', 'Roti.', 'Bread.')

CARD_KATA = card('Katakana',
                 'Kata dari bahasa asing ditulis dengan katakana. ー memanjangkan bunyi sebelumnya: コーヒー dibaca "kōhī".',
                 'Words from other languages are written in katakana. ー stretches the sound before it: コーヒー is "kōhī".',
                 [KOOHII_KU, JUUSU_KU], english_title='Katakana')


@exam_extra
def _r_kaka(s):
    reply(s, 'Pelayan kafe bertanya. Kamu mau kopi:', 'The cafe staff asks. You want coffee:',
          KAKA_KOOHII, KOOHII_DESU, [OCHA_DESU, HAI_SOU])


lesson(
    lambda: sesi(new=[koohii, juusu], card=CARD_KATA,
                 sents=[KOOHII_KU, JUUSU_KU, KAKA_KOOHII, KOOHII_DESU, KOOHII_OISHII]),
    lambda: sesi(new=[keeki, pan], kana='ペポ',
                 sents=[KEEKI_KU, PAN_KU, KEEKI_IKURA, PAN_IKURA, KAKA_PAN, PAN_DESU]),
    lambda: sesi(new=[sandoicchi, sarada],
                 sents=[SANDO_KU, SARADA_OISHII, KAKA_KOOHII, KOOHII_DESU, KEEKI_IKURA],
                 extra=[_r_kaka]),
)

# ---------- Pelajaran 2: naik apa? ----------
basu = word('basu', 'バス', 'バス', 'bus', 'bus', '🚌')
takushii = word('takushii', 'タクシー', 'タクシー', 'taksi', 'taxi', '🚕')
hoteru = word('hoteru', 'ホテル', 'ホテル', 'hotel', 'hotel', '🏨')
toire = word('toire', 'トイレ', 'トイレ', 'toilet', 'restroom', '🚻')
depaato = word('depaato', 'デパート', 'デパート', 'toserba', 'department store', '🏬')
erebeetaa = word('erebeetaa', 'エレベーター', 'エレベーター', 'lift', 'elevator', '🛗')

KORE_BASU = S('これはバスですか。', 'Apakah ini bus?', 'Is this a bus?', [KORE, KA])
IIE_TAKUSHII = S('いいえ、タクシーです。', 'Bukan, ini taksi.', "No, it's a taxi.")
ARE_BASU = S('あれはバスです。', 'Yang di sana itu bus.', 'That over there is a bus.', [KORE])
KONO_HOTERU = S('このホテルはたかいです。', 'Hotel ini mahal.', 'This hotel is expensive.', [KONO])
HOTERU_NO_TOIRE = S('ホテルのトイレです。', 'Ini toilet hotel.', "It's the hotel restroom.", [NO])
KORE_TOIRE_Q = S('これはトイレですか。', 'Apakah ini toilet?', 'Is this the restroom?', [KORE, KA])
ARE_HOTERU = S('あれはホテルです。', 'Yang di sana itu hotel.', 'That over there is a hotel.', [KORE])
ARE_DEPAATO_Q = S('あれはデパートですか。', 'Apakah yang di sana itu toserba?', 'Is that a department store over there?',
                  [KORE, KA])
IIE_HOTERU = S('いいえ、ホテルです。', 'Bukan, itu hotel.', "No, it's a hotel.")
DEPAATO_EV = S('デパートのエレベーターです。', 'Ini lift toserba.', "It's the department store elevator.", [NO])
KORE_EV_Q = S('これはエレベーターですか。', 'Apakah ini lift?', 'Is this the elevator?', [KORE, KA])

lesson(
    lambda: sesi(new=[basu, takushii], kana='ホ',
                 sents=[KORE_BASU, IIE_TAKUSHII, ARE_BASU, HAI_SOU]),
    lambda: sesi(new=[hoteru, toire],
                 sents=[KONO_HOTERU, HOTERU_NO_TOIRE, KORE_TOIRE_Q, ARE_HOTERU, KORE_BASU]),
    lambda: sesi(new=[depaato, erebeetaa],
                 sents=[ARE_DEPAATO_Q, IIE_HOTERU, DEPAATO_EV, KORE_EV_Q, ARE_HOTERU, IIE_TAKUSHII]),
)

# ---------- Pelajaran 3: barang-barang ----------
terebi = word('terebi', 'テレビ', 'テレビ', 'televisi', 'TV', '📺')
kamera = word('kamera', 'カメラ', meaning='kamera', english='camera', emoji='📷')
anime = word('anime', 'アニメ', 'アニメ', 'anime', 'anime', '🎬')
geemu = word('geemu', 'ゲーム', 'ゲーム', 'gim', 'game', '🎮')
nooto = word('nooto', 'ノート', 'ノート', 'buku catatan', 'notebook', '📓')
pen = word('pen', 'ペン', 'ペン', 'pulpen', 'pen', '🖊️')

KORE_TEREBI = S('これはテレビです。', 'Ini televisi.', "This is a TV.", [KORE])
KONO_KAMERA_TAKAI = S('このカメラはたかいです。', 'Kamera ini mahal.', 'This camera is expensive.', [KONO])
KAMERA_DARE = S('このカメラはだれのですか。', 'Kamera ini punya siapa?', 'Whose camera is this?', [KONO, NOMONO, KA])
NIHON_ANIME = S('にほんのアニメです。', 'Ini anime Jepang.', "It's a Japanese anime.", [NO])
GEEMU_IKURA = S('このゲームはいくらですか。', 'Gim ini berapa?', 'How much is this game?', [KONO, IKURA])
W_GEEMU = S('わたしのゲームです。', 'Ini gim saya.', "It's my game.", [NO])
NOOTO_KU = S('ノートをください。', 'Saya minta buku catatan.', "I'd like a notebook.", [KU])
PEN_MO = S('ペンもください。', 'Pulpen juga, ya.', 'A pen too, please.', [MO])
KONO_PEN_W = S('このペンはわたしのです。', 'Pulpen ini punya saya.', 'This pen is mine.', [KONO, NOMONO])
NOOTO_HYAKU = S('ノートはひゃくえんです。', 'Buku catatannya seratus yen.', 'The notebook is 100 yen.', [YEN])

lesson(
    lambda: sesi(new=[terebi, kamera, anime], kana='ウオ',
                 sents=[KORE_TEREBI, KONO_KAMERA_TAKAI, KAMERA_DARE, NIHON_ANIME]),
    lambda: sesi(new=[geemu], kana='ソマ',
                 sents=[GEEMU_IKURA, W_GEEMU, NIHON_ANIME, KAMERA_DARE, KONO_KAMERA_TAKAI]),
    lambda: sesi(new=[nooto, pen], kana='ツハ',
                 sents=[NOOTO_KU, PEN_MO, KONO_PEN_W, NOOTO_HYAKU, GEEMU_IKURA]),
)

# ---------- Pelajaran 4: di kafe ----------
menyuu = word('menyuu', 'メニュー', 'メニュー', 'menu', 'menu', '📋')

MENYUU_KU = S('メニューをください。', 'Saya minta menunya.', "I'd like the menu.", [KU])
SUMI_MENYUU = S('すみません、メニューをください。', 'Permisi, saya minta menunya.', "Excuse me, could I have the menu?",
                [KU])
KOOHII_ONEGAI = S('コーヒー、おねがいします。', 'Tolong kopinya.', 'Coffee, please.')
KEEKI_MO = S('ケーキもおねがいします。', 'Kuenya juga, ya.', 'Cake too, please.', [MO])
KOOHII_IKURA = S('コーヒーはいくらですか。', 'Kopinya berapa?', 'How much is the coffee?', [IKURA])
GOHYAKU_DESU = S('ごひゃくえんです。', 'Lima ratus yen.', "It's 500 yen.", [YEN])


@exam_extra
def _s_menyuu(s):
    scene(s, 'Kamu baru duduk di kafe dan mau melihat menu.', 'You just sat down at a cafe and want to see the menu.',
          SUMI_MENYUU, [KOOHII_DESU, KEEKI_IKURA])


@exam_extra
def _r_koohii_ikura(s):
    reply(s, 'Kamu bertanya harga kopi. Penjual menjawab:', 'You ask how much the coffee is. The clerk answers:',
          KOOHII_IKURA, GOHYAKU_EN, [KAKA_KOOHII, IRASSHAI])


lesson(
    lambda: sesi(new=[menyuu], kana='フヘモ',
                 sents=[MENYUU_KU, SUMI_MENYUU, KOOHII_ONEGAI, KEEKI_MO, IRASSHAI],
                 extra=[_s_menyuu]),
    lambda: sesi(kana='ヤユヨロ',
                 sents=[KOOHII_IKURA, GOHYAKU_DESU, KOOHII_ONEGAI, KEEKI_MO, DOUZO, ARIGATOU_S],
                 extra=[_r_koohii_ikura]),
    lambda: sesi(kana='ワヌヲセ',
                 sents=[SUMI_MENYUU, KAKA_KOOHII, KOOHII_DESU, SANDO_KU, PEN_MO, JA_KORE_KU, ARIGATOU_S],
                 extra=[_r_kaka, _s_menyuu, _r_koohii_ikura]),
)
end_unit()

# =====================================================================================================
unit('k1-u8', 19, 'Di Mana?', 'Where Is It?',
     'Mencari toilet, stasiun, dan toko',
     'Find the restroom, the station, and shops', [
         ('Di sini', 'Here', 'pola'),
         ('Di mana?', 'Where is it?', 'pola'),
         ('Di stasiun', 'At the station', 'pola'),
         ('Tersesat', 'Lost in town', 'cerita'),
     ])

KOKO = pattern('koko', 'Nはここです', 'N ada di sini', 'N is here', 'トイレはここです')
DOKO = pattern('doko', 'Nはどこですか', 'N di mana?', 'Where is N?', 'トイレはどこですか')

# ---------- Pelajaran 1: di sini ----------
koko = word('koko', 'ここ', 'ここ', 'di sini', 'here', pos='place')
soko = word('soko', 'そこ', 'そこ', 'di situ', 'there', pos='place')
asoko = word('asoko', 'あそこ', 'あそこ', 'di sana', 'over there', pos='place')

TOIRE_KOKO = S('トイレはここです。', 'Toiletnya di sini.', 'The restroom is here.', [KOKO])
TOIRE_SOKO = S('トイレはそこです。', 'Toiletnya di situ.', 'The restroom is right there.', [KOKO])
KOKO_TOIRE_Q = S('ここはトイレですか。', 'Apakah di sini toilet?', 'Is this the restroom?', [KOKO, KA])
IIE_SOKO = S('いいえ、トイレはそこです。', 'Bukan, toiletnya di situ.', 'No, the restroom is right there.', [KOKO])
KAGI_KOKO = S('かぎはここです。', 'Kuncinya di sini.', 'The key is here.', [KOKO])
SAIFU_SOKO = S('さいふはそこです。', 'Dompetnya di situ.', 'The wallet is right there.', [KOKO])
TOIRE_ASOKO = S('トイレはあそこです。', 'Toiletnya di sana.', 'The restroom is over there.', [KOKO])
HOTERU_ASOKO = S('ホテルはあそこです。', 'Hotelnya di sana.', 'The hotel is over there.', [KOKO])
KOKO_HOTERU = S('ここはホテルです。', 'Di sini hotel.', 'This is the hotel.', [KOKO])

CARD_KOKO = card('ここ・そこ・あそこ',
                 'Sama seperti これ, それ, あれ, tapi untuk tempat: ここ di sini, そこ di situ, あそこ di sana. Nはここです artinya N ada di sini.',
                 'Like これ, それ, and あれ, but for places: ここ here, そこ there, あそこ over there. Nはここです means N is here.',
                 [TOIRE_KOKO, KOKO_TOIRE_Q])

lesson(
    lambda: sesi(new=[koko, soko], card=CARD_KOKO, kana='ぜべ',
                 sents=[TOIRE_KOKO, TOIRE_SOKO, KOKO_TOIRE_Q, IIE_SOKO, KAGI_KOKO, SAIFU_SOKO]),
    lambda: sesi(new=[asoko], kana='ぱぴ',
                 sents=[TOIRE_ASOKO, HOTERU_ASOKO, KOKO_HOTERU, TOIRE_KOKO, KAGI_KOKO]),
    lambda: sesi(kana='ぷぺぽ',
                 sents=[KOKO_TOIRE_Q, IIE_SOKO, HOTERU_ASOKO, SAIFU_SOKO, TOIRE_SOKO, KOKO_HOTERU]),
)

# ---------- Pelajaran 2: di mana? ----------
doko = word('doko', 'どこ', 'どこ', 'di mana', 'where', pos='q')
deguchi = word('deguchi', 'でぐち', 'でぐち', 'pintu keluar', 'exit', emoji=False)
iriguchi = word('iriguchi', 'いりぐち', 'いりぐち', 'pintu masuk', 'entrance', emoji=False)

TOIRE_DOKO = S('トイレはどこですか。', 'Toiletnya di mana?', 'Where is the restroom?', [DOKO])
DEGUCHI_DOKO = S('でぐちはどこですか。', 'Pintu keluarnya di mana?', 'Where is the exit?', [DOKO])
DEGUCHI_ASOKO = S('でぐちはあそこです。', 'Pintu keluarnya di sana.', 'The exit is over there.', [KOKO])
ASOKO_DEGUCHI_Q = S('あそこはでぐちですか。', 'Apakah di sana pintu keluar?', 'Is that the exit over there?', [KOKO, KA])
KEITAI_DOKO = S('わたしのケータイはどこですか。', 'HP saya di mana?', "Where's my phone?", [NO, DOKO])
IRIGUCHI_DOKO = S('いりぐちはどこですか。', 'Pintu masuknya di mana?', 'Where is the entrance?', [DOKO])
IRIGUCHI_KOKO = S('いりぐちはここです。', 'Pintu masuknya di sini.', 'The entrance is here.', [KOKO])
EV_DOKO = S('エレベーターはどこですか。', 'Liftnya di mana?', 'Where is the elevator?', [DOKO])
EV_SOKO = S('エレベーターはそこです。', 'Liftnya di situ.', 'The elevator is right there.', [KOKO])
SUMI_TOIRE = S('すみません、トイレはどこですか。', 'Permisi, toiletnya di mana?', 'Excuse me, where is the restroom?',
               [DOKO])

CARD_DOKO = card('Nはどこですか',
                 'どこ artinya di mana. Jawab dengan ここ, そこ, atau あそこ.',
                 'どこ means where. Answer with ここ, そこ, or あそこ.',
                 [TOIRE_DOKO, TOIRE_ASOKO])


@exam_extra
def _r_toire(s):
    reply(s, 'Temanmu bertanya. Toiletnya ada jauh di sana:', 'Your friend asks. The restroom is far over there:',
          TOIRE_DOKO, TOIRE_ASOKO, [KAGI_KOKO, HAI_SOU])


@exam_extra
def _r_deguchi(s):
    reply(s, 'Seseorang di toserba bertanya. Pintu keluarnya jauh di sana:',
          'Someone at the department store asks. The exit is far over there:',
          DEGUCHI_DOKO, DEGUCHI_ASOKO, [EV_SOKO, KOKO_HOTERU])


lesson(
    lambda: sesi(new=[doko], card=CARD_DOKO,
                 sents=[TOIRE_DOKO, TOIRE_ASOKO, SUMI_TOIRE, KEITAI_DOKO, TOIRE_SOKO]),
    lambda: sesi(new=[deguchi, iriguchi],
                 sents=[DEGUCHI_DOKO, DEGUCHI_ASOKO, ASOKO_DEGUCHI_Q, IRIGUCHI_DOKO, IRIGUCHI_KOKO]),
    lambda: sesi(sents=[EV_DOKO, EV_SOKO, SUMI_TOIRE, IRIGUCHI_KOKO, DEGUCHI_ASOKO, KEITAI_DOKO],
                 extra=[_r_toire, _r_deguchi]),
)

# ---------- Pelajaran 3: di stasiun ----------
eki = word('eki', 'えき', 'えき', 'stasiun', 'station', '🚉')
byouin = word('byouin', 'びょういん', 'びょういん', 'rumah sakit', 'hospital', '🏥')
kuruma = word('kuruma', 'くるま', 'くるま', 'mobil', 'car', '🚗')

EKI_DOKO = S('えきはどこですか。', 'Stasiunnya di mana?', 'Where is the station?', [DOKO])
EKI_ASOKO = S('えきはあそこです。', 'Stasiunnya di sana.', 'The station is over there.', [KOKO])
KOKO_EKI_Q = S('ここはえきですか。', 'Apakah di sini stasiun?', 'Is this the station?', [KOKO, KA])
EKI_NO_TOIRE = S('えきのトイレはどこですか。', 'Toilet stasiunnya di mana?', 'Where is the station restroom?',
                 [NO, DOKO])
BYOUIN_DOKO = S('びょういんはどこですか。', 'Rumah sakitnya di mana?', 'Where is the hospital?', [DOKO])
BYOUIN_ASOKO = S('びょういんはあそこです。', 'Rumah sakitnya di sana.', 'The hospital is over there.', [KOKO])
KOKO_BYOUIN = S('ここはびょういんです。', 'Di sini rumah sakit.', 'This is the hospital.', [KOKO])
KURUMA_DOKO = S('わたしのくるまはどこですか。', 'Mobil saya di mana?', "Where's my car?", [NO, DOKO])
KURUMA_SOKO = S('くるまはそこです。', 'Mobilnya di situ.', 'The car is right there.', [KOKO])
BASU_DOKO = S('バスはどこですか。', 'Busnya di mana?', 'Where is the bus?', [DOKO])
TAKUSHII_ASOKO = S('タクシーはあそこです。', 'Taksinya di sana.', 'The taxis are over there.', [KOKO])
MISE_DOKO = S('みせはどこですか。', 'Tokonya di mana?', "Where's the shop?", [DOKO])


@exam_extra
def _s_eki(s):
    scene(s, 'Kamu tersesat dan mau tahu letak stasiun.', "You're lost and want to know where the station is.",
          EKI_DOKO, [EKI_ASOKO, KOKO_HOTERU])


lesson(
    lambda: sesi(new=[eki], sents=[EKI_DOKO, EKI_ASOKO, KOKO_EKI_Q, EKI_NO_TOIRE, BASU_DOKO, TAKUSHII_ASOKO],
                 extra=[_s_eki]),
    lambda: sesi(new=[byouin, kuruma],
                 sents=[BYOUIN_DOKO, BYOUIN_ASOKO, KOKO_BYOUIN, KURUMA_DOKO, KURUMA_SOKO, EKI_DOKO]),
    lambda: sesi(sents=[MISE_DOKO, EKI_NO_TOIRE, KOKO_EKI_Q, TAKUSHII_ASOKO, BYOUIN_ASOKO, KURUMA_SOKO],
                 extra=[change(EV_SOKO, 'q')]),
)

# ---------- Pelajaran 4: tersesat ----------
HOTERU_DOKO = S('すみません、ホテルはどこですか。', 'Permisi, hotelnya di mana?', 'Excuse me, where is the hotel?',
                [DOKO])
DEPAATO_DOKO = S('デパートはどこですか。', 'Toserbanya di mana?', 'Where is the department store?', [DOKO])
DEPAATO_ASOKO = S('デパートはあそこです。', 'Toserbanya di sana.', 'The department store is over there.', [KOKO])


@exam_extra
def _r_hoteru(s):
    reply(s, 'Seorang turis bertanya. Hotelnya jauh di sana:', 'A tourist asks. The hotel is far over there:',
          HOTERU_DOKO, HOTERU_ASOKO, [KOKO_EKI_Q, DOUZO])


@exam_extra
def _s_toire(s):
    scene(s, 'Di toserba, kamu mau tahu letak toilet.', 'At the department store, you want to know where the restroom is.',
          SUMI_TOIRE, [TOIRE_ASOKO, JA_KORE_KU])


lesson(
    lambda: sesi(sents=[HOTERU_DOKO, HOTERU_ASOKO, DEPAATO_DOKO, DEPAATO_ASOKO, ARIGATOU_S, EKI_DOKO],
                 extra=[_r_hoteru, _s_toire]),
    lambda: sesi(sents=[SUMI_TOIRE, TOIRE_ASOKO, MISE_DOKO, EV_DOKO, EV_SOKO, ARIGATOU_S, KURUMA_DOKO],
                 extra=[_r_toire, _s_eki]),
    lambda: sesi(sents=[EKI_DOKO, EKI_ASOKO, DEGUCHI_DOKO, DEGUCHI_ASOKO, HOTERU_DOKO, BYOUIN_DOKO, DOUMO_ARIGATOU],
                 extra=[_r_deguchi, _r_hoteru, _s_toire]),
)
end_unit()

stage_exam(19)
checkpoint(19)
