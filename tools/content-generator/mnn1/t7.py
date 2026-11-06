# Tahap 7: Unit 13 (bab 21, pendapat) dan Unit 14 (bab 22 dan 23, kalimat penjelas dan ketika).
from core import *
from t1 import KA, WD, JA, NO, SAN, KONO, DOKO
from t2 import (JINI, MASEN, MASHITA, NE, YO, WO, DE_BASHO, E, DESHITA, WO_SHIMASU, TO_WITH)
from t3 import I_DESU, KUNAI, GA_SUKI, GA_ARU, KARA, TOTEMO, DOU, I_NOUN, NA_NOUN
from t4 import NI_GA, POS, KATTA
from t5 import TAI, TE_KUDASAI, TE_IMASU, TE_STATE, TE_CHAIN
from t6 import FUTSUU, NARU

stage(20, 'Pendapat dan Cerita', 'Opinions and Stories',
      'Menyampaikan pendapat, mengutip ucapan orang, menjelaskan benda dan orang, serta bilang kapan sesuatu terjadi.',
      "Give opinions, report what people said, describe things and people, and say when things happen.",
      'pemimpi')

# =====================================================================================================
unit('u13', 20, 'Menurut Saya', 'In My Opinion',
     'Menyampaikan pendapat, mengutip ucapan orang lain, dan memastikan sesuatu',
     "Give your opinion, report what others said, and check that something is so", [
         ('Menurut saya...', 'I think...', 'pola'),
         ('Katanya...', 'They said...', 'pola'),
         ('..., kan?', '..., right?', 'pola'),
         ('Ada acara', "There's an event", 'cerita'),
     ])

TO_OMOU = pattern('to-omoimasu', '(biasa)と思います', 'menurut saya ~', 'I think ~', 'あしたはあめがふるとおもいます')
TO_IU = pattern('to-iimasu', '(biasa)と言いました', '(orang) bilang ~', '(someone) said ~', 'あしたはやすみだといいました')
DESHOU = pattern('deshou', '(biasa)でしょう？', '~, kan?', '~, right?', 'あしたもさむいでしょう？')
DE_ARU = pattern('de-arimasu', 'N(tempat)でN(acara)があります', 'di tempat ada acara N', 'there is an event at a place',
                 'こうえんでおまつりがあります')
gloss('と', 'と', 'dan, dengan; (kutipan)', 'and, with; (quote)')
gloss('でしょう', 'でしょう', '..., kan? (memastikan)', '..., right? (checking)')
gloss('について', 'について', 'tentang', 'about')
gloss('だった', 'だった', 'adalah (lampau, santai)', 'was (casual)')
spare('と', TO_OMOU)
spare('でしょう', DESHOU)

# ---------- Pelajaran 1: menurut saya... ----------
omou = verb('omoimasu', '思う', 'おもう', 'u', 'berpikir, merasa', 'think', '💭')
tabun = word('tabun', 'たぶん', meaning='mungkin', english='probably', pos='adv')
honto = word('hontou', 'ほんとう', meaning='benar, sungguh', english='true, real', pos='an')
nyuusu = word('nyuusu', 'ニュース', meaning='berita', english='news', emoji='📰')
onaji = adj_na('onaji', 'おなじ', meaning='sama', english='the same')
iken = word('iken', 'いけん', meaning='pendapat', english='opinion', emoji='🗣️')

AME_FURU = S('あしたは雨がふると思います。', 'Menurut saya besok akan hujan.', 'I think it will rain tomorrow.', [TO_OMOU])
NIHONGO_OMOU = S('にほんごはおもしろいと思います。', 'Menurut saya bahasa Jepang menarik.', 'I think Japanese is interesting.',
                 [TO_OMOU])
RINA_KONAI = S('たぶんリナさんは来ないと思います。', 'Mungkin Mbak Rina tidak datang.', "I don't think Rina is coming.",
               [TO_OMOU])
DOU_OMOU = S('どう思いますか。', 'Bagaimana menurut Anda?', 'What do you think?', [TO_OMOU, KA])
TABUN_SHIZUKA = S('あのまちはしずかだと思います。', 'Menurut saya kota itu tenang.', 'I think that town is quiet.',
                  [TO_OMOU])
HONTOU_Q = S('それはほんとうですか。', 'Apakah itu benar?', 'Is that true?', [KA])
NYUUSU_HONTOU = S('そのニュースはほんとうだと思います。', 'Menurut saya berita itu benar.', 'I think that news is true.',
                  [TO_OMOU])
IKEN_Q = S('リナさんのいけんはどうですか。', 'Bagaimana pendapat Mbak Rina?', "What do you think, Rina?", [DOU])
NIHON_TAKAI = S('とうきょうはにぎやかだと思います。',
                'Menurut saya Tokyo ramai.', 'I think Tokyo is lively.', [TO_OMOU])
ONAJI_IKEN = S('わたしもおなじいけんです。', 'Pendapat saya juga sama.', 'I have the same opinion.')
SHIKEN_KANTAN = S('しけんはかんたんだったと思います。', 'Menurut saya ujiannya mudah.', 'I think the exam was easy.',
                  [TO_OMOU])

CARD_TO_OMOU = card('(biasa)と思います',
                    'Untuk pendapat, pakai bentuk biasa + と思います: 雨がふると思います. Kata benda dan kata sifat -na memakai だ: しずかだと思います.',
                    'For opinions, use the plain form + と思います: 雨がふると思います. Nouns and na-adjectives take だ: しずかだと思います.',
                    [AME_FURU, TABUN_SHIZUKA])

lesson(
    lambda: sesi(new=[omou, tabun], card=CARD_TO_OMOU,
                 sents=[AME_FURU, NIHONGO_OMOU, RINA_KONAI, DOU_OMOU, TABUN_SHIZUKA]),
    lambda: sesi(new=[honto, nyuusu, iken],
                 sents=[HONTOU_Q, NYUUSU_HONTOU, IKEN_Q, NIHON_TAKAI, AME_FURU, DOU_OMOU]),
    lambda: sesi(new=[onaji],
                 sents=[ONAJI_IKEN, SHIKEN_KANTAN, NIHON_TAKAI, NYUUSU_HONTOU, RINA_KONAI, NIHONGO_OMOU, IKEN_Q],
                 extra=[change_to(NIHONGO_OMOU, 'other', 'にほんごはおもしろくないと思います。',
                                  ['にほんごはおもしろいです。', 'にほんごはおもしろかったです。'], [TO_OMOU, KUNAI])]),
)


@exam_extra
def _r_omou(s):
    reply(s, 'Temanmu bertanya soal bahasa Jepang. Menurutmu menarik:', 'Your friend asks about Japanese. You think it is interesting:',
          DOU_OMOU, NIHONGO_OMOU, [HONTOU_Q, RINA_KONAI])


# ---------- Pelajaran 2: katanya... ----------
katsu = verb('kachimasu', 'かつ', 'かつ', 'u', 'menang', 'win', '🏆')
makeru = verb('makemasu', 'まける', 'まける', 'ru', 'kalah', 'lose', '😞')
arubaito = word('arubaito', 'アルバイト', meaning='kerja paruh waktu', english='part-time job', emoji='🧑‍🍳')
kaigi = word('konsaato', 'コンサート', meaning='konser', english='concert', emoji='🎤')
bucho = word('ekiin', 'えきいん', meaning='petugas stasiun', english='station staff', emoji='🧑‍✈️')

gloss('いただきます', 'いただきます', 'selamat makan', "let's eat (said before meals)")
SENSEI_YASUMI = S('せんせいはあした休みだと言いました。', 'Guru bilang besok libur.', 'The teacher said tomorrow is a day off.',
                  [TO_IU])
TANAKA_IKU = S('たなかさんはパーティーに行くと言いました。', 'Pak Tanaka bilang dia akan pergi ke pesta.',
               'Mr. Tanaka said he will go to the party.', [SAN, TO_IU])
NAN_TO_ITTA = S('リナさんは何と言いましたか。', 'Mbak Rina bilang apa?', 'What did Rina say?', [SAN, TO_IU, KA])
RINA_ISOGASHII = S('いそがしいと言いました。', 'Dia bilang sibuk.', 'She said she was busy.', [TO_IU])
BUCHO_KAIGI = S('えきいんさんはでぐちはあそこだと言いました。', 'Petugas stasiun bilang pintu keluarnya di sana.',
                'The station staff said the exit is over there.', [SAN, TO_IU])
KAIGI_NANJI = S('コンサートは何時からですか。', 'Konsernya mulai jam berapa?', 'What time does the concert start?', [KA])
ITADAKIMASU_IU = S('食べるまえに「いただきます」と言います。', 'Sebelum makan, kita bilang "itadakimasu".',
                   'Before eating, you say "itadakimasu".', [TO_IU])
KIM_WAKARANAI = S('キムさんはわからないと言いました。', 'Mas Kim bilang dia tidak mengerti.', "Kim said he didn't understand.",
                  [SAN, TO_IU])

DOCHIRA_KATSU = S('どちらがかつと思いますか。', 'Menurut Anda siapa yang menang?', 'Who do you think will win?',
                  [TO_OMOU, KA])
NIHON_KATSU = S('にほんがかつと思います。', 'Menurut saya Jepang menang.', 'I think Japan will win.', [TO_OMOU])
KINOU_MAKETA = S('きのうはまけました。', 'Kemarin kami kalah.', 'We lost yesterday.',
                 [MASHITA])
RINA_ARUBAITO = S('リナさんはアルバイトをしていると言いました。', 'Mbak Rina bilang dia sedang kerja paruh waktu.',
                  'Rina said she has a part-time job.', [SAN, TO_IU, TE_IMASU])
CARD_TO_IU = card('(biasa)と言いました',
                  'Untuk menyampaikan ucapan orang lain: bentuk biasa + と言いました. Ucapan persis ditulis dalam 「 」.',
                  "To report what someone said: plain form + と言いました. Exact words go inside 「 」.",
                  [SENSEI_YASUMI, ITADAKIMASU_IU])

lesson(
    lambda: sesi(new=[katsu, makeru], card=CARD_TO_IU,
                 sents=[SENSEI_YASUMI, TANAKA_IKU, NAN_TO_ITTA, RINA_ISOGASHII, DOCHIRA_KATSU, NIHON_KATSU,
                        KINOU_MAKETA]),
    lambda: sesi(new=[kaigi, bucho],
                 sents=[BUCHO_KAIGI, KAIGI_NANJI, ITADAKIMASU_IU, SENSEI_YASUMI, NAN_TO_ITTA, RINA_ISOGASHII]),
    lambda: sesi(new=[arubaito],
                 sents=[RINA_ARUBAITO, KIM_WAKARANAI, TANAKA_IKU, BUCHO_KAIGI, AME_FURU, KAIGI_NANJI, NYUUSU_HONTOU],
                 extra=[_r_omou]),
)


@exam_extra
def _r_itta(s):
    reply(s, 'Temanmu bertanya. Mbak Rina tadi bilang dia sibuk:', 'Your friend asks. Rina said she was busy:',
          NAN_TO_ITTA, RINA_ISOGASHII, [KAIGI_NANJI, TANAKA_IKU])


# ---------- Pelajaran 3: ..., kan? ----------
nagai = adj_i('nagai', 'ながい', meaning='panjang, lama', english='long')
kanji_form('nagai', '長い')
kanji('長', 'panjang; kepala', 'long; head', 'チョウ', 'なが（い）')
kitto = word('kitto', 'きっと', meaning='pasti', english='surely', pos='adv')
saikin = word('saikin', 'さいきん', meaning='akhir-akhir ini', english='lately', pos='time')
tsukareru = verb('tsukaremasu', 'つかれる', 'つかれる', 'ru', 'lelah', 'get tired', '😮‍💨')

ASHITA_SAMUI_DESHOU = S('あしたもさむいでしょう？', 'Besok juga dingin, kan?', "It'll be cold tomorrow too, right?", [DESHOU])
PAATII_IKU_DESHOU = S('パーティーに行くでしょう？', 'Kamu ikut ke pesta, kan?', "You're coming to the party, right?", [DESHOU])
EE_IKIMASU = S('ええ、行きます。', 'Iya, saya ikut.', "Yeah, I'll go.")
TSUKARETA_DESHOU = S('つかれたでしょう？', 'Capek, kan?', 'You must be tired, right?', [DESHOU])
TSUKAREMASHITA = S('ええ、とてもつかれました。', 'Iya, capek sekali.', "Yeah, I'm really tired.", [TOTEMO, MASHITA])
KAIGI_NAGAI = S('コンサートはながかったでしょう？', 'Konsernya lama, kan?', 'The concert was long, right?', [DESHOU])
NIHONGO_MUZUKASHII_DESHOU = S('にほんごはむずかしいでしょう？', 'Bahasa Jepang sulit, kan?', 'Japanese is hard, right?', [DESHOU])
IIE_OMOSHIROI = S('いいえ、おもしろいですよ。', 'Nggak, seru kok.', "No, it's fun!", [YO])
TSUKARETA_KARA = S('つかれましたから、うちで休みます。',
                   'Karena capek, saya istirahat di rumah.', "I'm tired, so I'll rest at home.", [KARA])

SAIKIN_ISOGASHII = S('さいきんいそがしいでしょう？', 'Akhir-akhir ini sibuk, kan?', "You've been busy lately, right?",
                     [DESHOU])
KITTO_KURU = S('リナさんはきっと来ると思います。', 'Saya yakin Mbak Rina pasti datang.', "I'm sure Rina will come.",
               [SAN, TO_OMOU])
CARD_DESHOU = card('(biasa)でしょう？',
                   'でしょう dengan nada naik dipakai untuk memastikan hal yang kamu kira lawan bicara setuju, seperti "..., kan?".',
                   'でしょう with a rising tone checks something you expect the listener to agree with, like "..., right?".',
                   [ASHITA_SAMUI_DESHOU, PAATII_IKU_DESHOU])

lesson(
    lambda: sesi(new=[tsukareru], card=CARD_DESHOU,
                 sents=[ASHITA_SAMUI_DESHOU, PAATII_IKU_DESHOU, EE_IKIMASU, TSUKARETA_DESHOU, TSUKAREMASHITA]),
    lambda: sesi(new=[nagai],
                 sents=[NIHONGO_MUZUKASHII_DESHOU, IIE_OMOSHIROI, TSUKARETA_KARA, KAIGI_NAGAI, ASHITA_SAMUI_DESHOU,
                        EE_IKIMASU]),
    lambda: sesi(new=[kitto, saikin],
                 sents=[SAIKIN_ISOGASHII, KITTO_KURU, TSUKARETA_DESHOU, NIHONGO_MUZUKASHII_DESHOU, IIE_OMOSHIROI,
                        DOU_OMOU],
                 extra=[_r_itta]),
)


@exam_extra
def _r_deshou(s):
    reply(s, 'Temanmu bertanya. Menurutmu bahasa Jepang malah seru:', 'Your friend asks. You actually think Japanese is fun:',
          NIHONGO_MUZUKASHII_DESHOU, IIE_OMOSHIROI, [TSUKAREMASHITA, EE_IKIMASU])


# ---------- Pelajaran 4: ada acara ----------
omatsuri = word('omatsuri', 'おまつり', meaning='festival', english='festival', emoji='🏮')
shiai = word('shiai', 'しあい', meaning='pertandingan', english='match, game', emoji='🏟️')
hanabi = word('hanabi', 'はなび', meaning='kembang api', english='fireworks', emoji='🎆')
kanji_form('hanabi', '花火')

KOUEN_MATSURI = S('こうえんでおまつりがあります。', 'Di taman ada festival.', "There's a festival in the park.", [DE_ARU])
DOKO_SHIAI = S('どこでサッカーのしあいがありますか。', 'Pertandingan sepak bola diadakan di mana?', 'Where is the soccer match?',
               [DE_ARU, NO, KA])
GAKKOU_SHIAI = S('学校でしあいがあります。', 'Di sekolah ada pertandingan.', "There's a match at school.", [DE_ARU])
HANABI_MITAI = S('はなびが見たいです。', 'Saya ingin melihat kembang api.', 'I want to see the fireworks.', [TAI])
MATSURI_TANOSHII = S('おまつりはたのしいと思います。', 'Menurut saya festivalnya seru.', 'I think the festival will be fun.',
                     [TO_OMOU])
HANABI_ITSU = S('はなびはいつですか。', 'Kembang apinya kapan?', 'When are the fireworks?', [KA])
DOYOUBI_HANABI = S('土曜日です。', 'Hari Sabtu.', "It's on Saturday.")
ISSHO_MATSURI = S('いっしょにおまつりに行きませんか。', 'Maukah pergi ke festival bersama?', 'Want to go to the festival together?',
                  [WO])
KAIGI_ARU = S('あしたコンサートがあります。', 'Besok ada konser.', "There's a concert tomorrow.", [GA_ARU])


@exam_extra
def _r_hanabi(s):
    reply(s, 'Temanmu bertanya. Kembang apinya hari Sabtu:', 'Your friend asks. The fireworks are on Saturday:',
          HANABI_ITSU, DOYOUBI_HANABI, [HANABI_MITAI, KOUEN_MATSURI])


@exam_extra
def _s_matsuri(s):
    scene(s, 'Kamu memberi tahu temanmu ada festival di taman.', "You tell your friend there's a festival in the park.",
          KOUEN_MATSURI, [ISSHO_MATSURI, MATSURI_TANOSHII])


lesson(
    lambda: sesi(new=[omatsuri, shiai], card=card('N(tempat)でN(acara)があります',
                                                   'Untuk acara seperti festival atau konser, tempatnya ditandai で, bukan に: こうえんでおまつりがあります.',
                                                   'For events like festivals or concerts, the place takes で, not に: こうえんでおまつりがあります.',
                                                   [KOUEN_MATSURI, GAKKOU_SHIAI]),
                 sents=[KOUEN_MATSURI, DOKO_SHIAI, GAKKOU_SHIAI, ISSHO_MATSURI, KAIGI_ARU]),
    lambda: sesi(new=[hanabi],
                 sents=[HANABI_MITAI, MATSURI_TANOSHII, HANABI_ITSU, DOYOUBI_HANABI, KOUEN_MATSURI, PAATII_IKU_DESHOU],
                 extra=[_r_hanabi]),
    lambda: sesi(sents=[ISSHO_MATSURI, DOKO_SHIAI, MATSURI_TANOSHII, BUCHO_KAIGI, TSUKARETA_DESHOU, NIHON_TAKAI],
                 extra=[_s_matsuri, _r_deshou]),
)
end_unit()

# =====================================================================================================
unit('u14', 20, 'Yang Mana dan Kapan', 'Which One and When',
     'Menjelaskan orang dan benda dengan kalimat, bilang kapan sesuatu terjadi, dan memberi petunjuk jalan',
     'Describe people and things with a phrase, say when things happen, and give directions', [
         ('Orang yang...', 'The person who...', 'pola'),
         ('Baju dan gaya', 'Clothes and style', 'pola'),
         ('Ketika...', 'When...', 'pola'),
         ('Di jalan', 'On the street', 'cerita'),
     ])

MOD = pattern('meishi-shuushoku', 'V(biasa) + N', 'N yang V', 'N that V', 'わたしがとったしゃしん')
TOKI = pattern('toki', '〜とき、〜', 'ketika ~', 'when ~', 'ひまなとき')
TO_COND = pattern('to-jouken', 'V(kamus)と、〜', 'kalau V, (pasti) ~', 'when you V, ~ (always)',
                  'このボタンをおすと、きっぷがでます')
WO_MOVE = pattern('wo-idou', 'N(tempat)をVます', 'melewati, menyusuri N', 'go along, through N', 'このみちをまっすぐいきます')
gloss('人', 'ひと', 'orang', 'person')
gloss('おやすみなさい', 'おやすみなさい', 'selamat tidur', 'good night')
gloss('気をつけて', 'きをつけて', 'hati-hati', 'be careful', romaji='ki o tsukete')
gloss('つぎ', 'つぎ', 'berikutnya', 'next')
gloss('どの', 'どの', 'yang mana (+ benda)', 'which (+ noun)')

# ---------- Pelajaran 1: orang yang... ----------
megane = word('megane', 'めがね', meaning='kacamata', english='glasses', emoji='👓')
kakeru = verb('kakemasu', 'かける', 'かける', 'ru', 'memakai (kacamata)', 'wear (glasses)')
boushi = word('boushi', 'ぼうし')
kaburu = verb('kaburimasu', 'かぶる', 'かぶる', 'u', 'memakai (topi)', 'wear (a hat)')
akai = adj_i('akai', 'あかい', meaning='merah', english='red', emoji='🔴')
kuroi = adj_i('kuroi', 'くろい', meaning='hitam', english='black', emoji='⚫')
ie = word('ie', 'いえ', meaning='rumah (bangunan)', english='house (building)', emoji='🏡')

MEGANE_HITO = S('めがねをかけている人はだれですか。', 'Orang yang memakai kacamata itu siapa?',
                "Who's the person wearing glasses?", [MOD, TE_STATE, KA])
MEGANE_TANAKA = S('めがねをかけている人はたなかさんです。', 'Orang yang memakai kacamata itu adalah Pak Tanaka.',
                  'The person wearing glasses is Mr. Tanaka.', [MOD, TE_STATE, SAN])
WATASHI_TOTTA = S('これはわたしがとったしゃしんです。', 'Ini adalah foto yang saya ambil.', 'This is a photo I took.', [MOD])
KINOU_MITA_EIGA = S('きのう見たえいがはおもしろかったです。', 'Film yang saya tonton kemarin seru.',
                    'The movie I watched yesterday was fun.', [MOD, KATTA])
BOUSHI_RINA = S('あかいぼうしをかぶっている人はリナさんです。', 'Orang yang memakai topi merah itu adalah Mbak Rina.',
                'The person in the red hat is Rina.', [MOD, TE_STATE, SAN])
KUROI_KABAN = S('くろいかばんをもっている人はせんせいです。', 'Orang yang membawa tas hitam itu adalah guru.',
                'The person with the black bag is the teacher.', [MOD, TE_STATE])
AKAI_KUTSU = S('あかいくつがほしいです。', 'Saya ingin sepatu merah.', 'I want red shoes.', [I_NOUN])
RINA_MACHI = S('リナさんがすんでいるまちはしずかです。', 'Kota tempat Mbak Rina tinggal tenang.', 'The town Rina lives in is quiet.',
               [MOD, TE_STATE, SAN])
SUMITAI_IE = S('わたしがすみたいいえは、ひろいいえです。', 'Rumah yang ingin saya tinggali adalah rumah yang luas.',
               'The house I want to live in is a big one.', [MOD, TAI])
TABERU_JIKAN = S('ごはんを食べる時間がありません。', 'Saya tidak punya waktu untuk makan.', "I don't have time to eat.",
                 [MOD, GA_ARU])
HAHA_KATTA = S('これは母が買ったかばんです。', 'Ini adalah tas yang dibeli ibu.', 'This is the bag my mom bought.', [MOD])

CARD_MOD = card('V(biasa) + N',
                'Kalimat bentuk biasa bisa ditaruh di depan benda untuk menjelaskannya: わたしがとったしゃしん foto yang saya ambil. Pelakunya ditandai が.',
                'A plain-form clause can go before a noun to describe it: わたしがとったしゃしん is the photo I took. The doer takes が.',
                [WATASHI_TOTTA, MEGANE_HITO])

lesson(
    lambda: sesi(new=[megane, kakeru, boushi], card=CARD_MOD,
                 sents=[MEGANE_HITO, MEGANE_TANAKA, WATASHI_TOTTA, KINOU_MITA_EIGA, HAHA_KATTA]),
    lambda: sesi(new=[kaburu, akai, kuroi],
                 sents=[BOUSHI_RINA, KUROI_KABAN, AKAI_KUTSU, MEGANE_HITO, WATASHI_TOTTA, HAHA_KATTA]),
    lambda: sesi(new=[ie],
                 sents=[RINA_MACHI, SUMITAI_IE, TABERU_JIKAN, KINOU_MITA_EIGA, BOUSHI_RINA, KUROI_KABAN]),
)


@exam_extra
def _r_megane(s):
    reply(s, 'Temanmu bertanya. Orang berkacamata itu Pak Tanaka:', 'Your friend asks. The person in glasses is Mr. Tanaka:',
          MEGANE_HITO, MEGANE_TANAKA, [BOUSHI_RINA, WATASHI_TOTTA])


# ---------- Pelajaran 2: baju dan gaya ----------
shatsu = word('shatsu', 'シャツ')
zubon = word('zubon', 'ズボン', meaning='celana panjang', english='pants', emoji='👖')
haku = verb('hakimasu', 'はく', 'はく', 'u', 'memakai (celana, sepatu)', 'wear (pants, shoes)')
sukaato = word('sukaato', 'スカート', meaning='rok', english='skirt', emoji='👗')
shiroi = adj_i('shiroi', '白い', 'しろい')
seetaa = word('seetaa', 'セーター')

ZUBON_KIM = S('ズボンをはいている人はキムさんです。', 'Orang yang memakai celana panjang itu adalah Mas Kim.',
              'The person wearing pants is Kim.', [MOD, TE_STATE, SAN])
SHATSU_HAHA = S('このシャツは母が買ったシャツです。', 'Kemeja ini adalah kemeja yang dibeli ibu.', 'This shirt is one my mom bought.',
                [MOD, KONO])
ZUBON_HOSHII = S('新しいズボンがほしいです。', 'Saya ingin celana panjang baru.', 'I want new pants.', [I_NOUN])
SHATSU_KITE = S('白いシャツを着ています。', 'Saya memakai kemeja putih.', "I'm wearing a white shirt.", [TE_STATE, I_NOUN])
SUKAATO_HITO = S('白いスカートをはいている人はだれですか。', 'Orang yang memakai rok putih itu siapa?',
                 "Who's the person in the white skirt?", [MOD, TE_STATE, KA])
SEETAA_HAHA = S('くろいセーターを着ている人は母です。', 'Orang yang memakai sweter hitam itu adalah ibu saya.',
                'The person in the black sweater is my mom.', [MOD, TE_STATE])
SEETAA_KATTA = S('きのうセーターを買いました。', 'Kemarin saya membeli sweter.', 'I bought a sweater yesterday.', [WO, MASHITA])
KUTSU_HAKU_Q = S('どのくつをはきますか。', 'Anda memakai sepatu yang mana?', 'Which shoes will you wear?', [WO, KA])

lesson(
    lambda: sesi(new=[shatsu, zubon, haku],
                 sents=[ZUBON_KIM, SHATSU_HAHA, ZUBON_HOSHII, KUTSU_HAKU_Q, AKAI_KUTSU]),
    lambda: sesi(new=[sukaato, shiroi, seetaa],
                 sents=[SHATSU_KITE, SUKAATO_HITO, SEETAA_HAHA, SEETAA_KATTA, ZUBON_KIM, BOUSHI_RINA]),
    lambda: sesi(sents=[SUKAATO_HITO, SEETAA_HAHA, SHATSU_HAHA, MEGANE_TANAKA, RINA_MACHI, TABERU_JIKAN, KUTSU_HAKU_Q],
                 extra=[_r_megane]),
)


@exam_extra
def _s_seetaa(s):
    scene(s, 'Kamu menunjuk ibumu di keramaian. Dia memakai sweter hitam.', 'You point out your mom in a crowd. She is in a black sweater.',
          SEETAA_HAHA, [SEETAA_KATTA, SUKAATO_HITO])


# ---------- Pelajaran 3: ketika... ----------
toki = word('toki', 'とき', meaning='waktu, ketika', english='when, time', pos='n')
sabishii = adj_i('sabishii', 'さびしい', meaning='kesepian, sedih', english='lonely', emoji='🥺')

HIMA_TOKI = S('ひまなとき、ゲームをします。', 'Saat senggang, saya main gim.', "When I'm free, I play games.", [TOKI])
KODOMO_TOKI = S('子どものとき、とうきょうにすんでいました。', 'Waktu kecil, saya tinggal di Tokyo.',
                'When I was a kid, I lived in Tokyo.', [TOKI, TE_STATE])
SAMUI_TOKI = S('さむいとき、あついおちゃを飲みます。', 'Saat dingin, saya minum teh panas.',
               "When it's cold, I drink hot tea.", [TOKI, I_NOUN])
NERU_TOKI = S('ねるとき、「おやすみなさい」と言います。', 'Saat mau tidur, kita bilang "oyasuminasai".',
              'When going to bed, you say "oyasuminasai".', [TOKI, TO_IU])
SABISHII_TOKI = S('さびしいとき、かぞくに電話します。', 'Saat kesepian, saya menelepon keluarga.',
                  'When I feel lonely, I call my family.', [TOKI])
NIHON_ITTA_TOKI = S('にほんへ行ったとき、すしを食べました。', 'Waktu ke Jepang, saya makan sushi.',
                    'When I went to Japan, I ate sushi.', [TOKI, MASHITA])
HIMA_TOKI_Q = S('ひまなとき、何をしますか。', 'Saat senggang, Anda melakukan apa?', 'What do you do when you are free?',
                [TOKI, KA])

CARD_TOKI = card('〜とき、〜',
                 'とき artinya ketika. Di depannya bentuk biasa, kata sifat -na + な, atau benda + の: ひまなとき, 子どものとき.',
                 'とき means when. Before it comes a plain form, a na-adjective + な, or a noun + の: ひまなとき, 子どものとき.',
                 [HIMA_TOKI, KODOMO_TOKI])

lesson(
    lambda: sesi(new=[toki], card=CARD_TOKI,
                 sents=[HIMA_TOKI, KODOMO_TOKI, SAMUI_TOKI, NERU_TOKI, HIMA_TOKI_Q]),
    lambda: sesi(new=[sabishii],
                 sents=[SABISHII_TOKI, NIHON_ITTA_TOKI, HIMA_TOKI, SAMUI_TOKI, KODOMO_TOKI, RINA_MACHI]),
    lambda: sesi(sents=[NERU_TOKI, NIHON_ITTA_TOKI, SABISHII_TOKI, HIMA_TOKI_Q, SHATSU_KITE, TABERU_JIKAN,
                        KINOU_MITA_EIGA],
                 extra=[_s_seetaa]),
)


@exam_extra
def _r_hima(s):
    reply(s, 'Temanmu bertanya. Kalau senggang kamu main gim:', 'Your friend asks. When you are free you play games:',
          HIMA_TOKI_Q, HIMA_TOKI, [SABISHII_TOKI, KODOMO_TOKI])


# ---------- Pelajaran 4: di jalan ----------
michi = word('michi', '道', 'みち', 'jalan', 'road, street', '🛣️')
massugu = word('massugu', 'まっすぐ', meaning='lurus', english='straight ahead', pos='adv', emoji='⬆️')
magaru = verb('magarimasu', 'まがる', 'まがる', 'u', 'belok', 'turn', '↪️')
shingou = word('shingou', 'しんごう')
wataru = verb('watarimasu', 'わたる', 'わたる', 'u', 'menyeberang', 'cross')
deru = verb('demasu', '出る', 'でる', 'ru', 'keluar', 'go out', '🚪')
botan = word('botan', 'ボタン', meaning='tombol', english='button', emoji='🔘')
osu = verb('oshimasu', 'おす', 'おす', 'u', 'menekan', 'press, push')

MICHI_MASSUGU = S('この道をまっすぐ行ってください。', 'Tolong jalan lurus di jalan ini.', 'Please go straight along this road.',
                  [WO_MOVE, TE_KUDASAI])
MIGI_MAGATTE = S('つぎを右へまがってください。', 'Tolong belok kanan di depan.', 'Please turn right at the next corner.',
                 [WO_MOVE, TE_KUDASAI])
EKI_DOU_IKU = S('駅はどこですか。', 'Stasiunnya di mana?', 'Where is the station?',
                [DOKO])
SHINGOU_WATATTE = S('しんごうをわたってから、左へまがってください。', 'Setelah menyeberang di lampu lalu lintas, tolong belok kiri.',
                    'After crossing at the light, please turn left.', [WO_MOVE, TE_KUDASAI])
EKI_DETE = S('駅を出て、右へまがります。', 'Keluar dari stasiun, lalu belok kanan.', 'Exit the station, then turn right.',
             [WO_MOVE, TE_CHAIN])
MICHI_WATARU_TOKI = S('道をわたるとき、気をつけてください。', 'Saat menyeberang jalan, hati-hati, ya.',
                      'Be careful when you cross the street.', [TOKI, WO_MOVE])
BOTAN_OSU = S('このボタンをおすと、きっぷが出ます。', 'Kalau tombol ini ditekan, tiketnya keluar.',
              'When you press this button, the ticket comes out.', [TO_COND, KONO])
MIGI_MAGARU_TO = S('右へまがると、駅があります。', 'Kalau belok kanan, ada stasiun.', "Turn right and you'll find the station.",
                   [TO_COND])
KIPPU_KAU = S('どこできっぷを買いますか。', 'Di mana saya membeli tiket?', 'Where do I buy a ticket?', [DE_BASHO, WO, KA])
MASSUGU_IKU_TO = S('まっすぐ行くと、こうえんがあります。', 'Kalau jalan lurus, ada taman.', "Go straight and there's a park.",
                   [TO_COND])

CARD_TO_COND = card('V(kamus)と、〜・N(tempat)をVます',
                    'Bentuk kamus + と artinya "kalau ..., (pasti) ...": ボタンをおすと、きっぷが出ます. を juga menandai tempat yang dilewati: 道をわたります.',
                    'Dictionary form + と means "when ..., (always) ...": ボタンをおすと、きっぷが出ます. を also marks a place you move through: 道をわたります.',
                    [BOTAN_OSU, MICHI_MASSUGU])


@exam_extra
def _r_michi(s):
    reply(s, 'Turis bertanya letak stasiun. Stasiunnya ada kalau belok kanan:', 'A tourist asks where the station is. It is to the right:',
          EKI_DOU_IKU, MIGI_MAGARU_TO, [BOTAN_OSU, KIPPU_KAU])


@exam_extra
def _s_kippu(s):
    scene(s, 'Kamu menjelaskan cara memakai mesin tiket.', "You explain how to use the ticket machine.", BOTAN_OSU,
          [KIPPU_KAU, MIGI_MAGARU_TO])


lesson(
    lambda: sesi(new=[michi, massugu, magaru], card=CARD_TO_COND,
                 sents=[MICHI_MASSUGU, MIGI_MAGATTE, EKI_DOU_IKU, MASSUGU_IKU_TO, MIGI_MAGARU_TO]),
    lambda: sesi(new=[shingou, wataru, deru],
                 sents=[SHINGOU_WATATTE, EKI_DETE, MICHI_WATARU_TOKI, MICHI_MASSUGU, MIGI_MAGATTE, MASSUGU_IKU_TO],
                 extra=[_r_michi]),
    lambda: sesi(new=[botan, osu],
                 sents=[BOTAN_OSU, KIPPU_KAU, MIGI_MAGARU_TO, EKI_DETE, MICHI_WATARU_TOKI, HIMA_TOKI],
                 extra=[_s_kippu, _r_hima]),
)
end_unit()

stage_exam(20)
checkpoint(20)
