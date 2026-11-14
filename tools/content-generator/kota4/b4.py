# Kota 4 (Kobe), Tahap 4 Makin Tinggi (stage 25): Unit 7 (〜ば〜ほど, 〜ほど〜ない, 〜ぐらい, 〜ほどです) dan
# Unit 8 (pangkal V + はじめます・おわります・つづけます, pangkal V + だします, 〜てきます・〜ていきます).
from core import *
from t2 import NE, MASHOU, MASENKA
from t4 import YORI
from t5 import TAI, TE_KUDASAI, TE_IMASU, TEKARA
from t6 import NARU, NAIDE
from t7 import DESHOU, TO_COND
from t8 import TARA
from k4 import BA
from k7 import NODE, NOGA

name('ろっこうさん', 'ろっこうさん', 'Rokkōsan', 'Gunung Rokko', 'Mount Rokko')

# =====================================================================================================
unit('k4-u7', 25, 'Makin… Makin', 'The More… the More',
     'Membandingkan derajat dan bilang "makin ... makin"',
     'Compare degrees and say "the more ..., the more"', [
         ('Makin tinggi', 'The higher you go', 'pola'),
         ('Tidak seindah', 'Not as pretty', 'pola'),
         ('Sampai-sampai', 'So much that', 'pola'),
         ('Di puncak Rokko', 'On top of Rokko', 'cerita'),
     ])

gloss('ぐらい', 'ぐらい', 'sekitar; sampai (begitu)', 'about; so ... that')
gloss('ほど', 'ほど', 'makin; se- (tidak se-); sampai', 'the more; as (not as); so much that')

BA_HODO = pattern('ba-hodo', 'V(ば) V(kamus)ほど、〜', 'makin V, makin ~', 'the more you V, the more ~',
                  'のぼればのぼるほど、さむくなります')
HODO_NAI = pattern('hodo-nai', 'N1はN2ほど〜ない', 'N1 tidak se~ N2', 'N1 is not as ~ as N2',
                   'バスはでんしゃほどはやくありません')
GURAI = pattern('gurai-teido', '〜くらい・ぐらい (derajat)', 'sampai (begitu) ~', 'so ~ that',
                'いきができないぐらい、さかがきついです')
HODO_DESU = pattern('hodo-desu', '〜ほどです', 'sampai-sampai ~', 'so much that ~', 'あしがいたいほどです')

for _v in ('vocab:noborimasu', 'vocab:arukimasu'):
    conj(_v, 'ba')
adj_more('vocab:samui', 'kereba')

# ---------- Pelajaran 1: makin tinggi ----------
roopuwee = word('roopuwee', 'ロープウェー', meaning='kereta gantung', english='ropeway, cable car', emoji='🚡')
choujou = word('choujou', 'ちょうじょう', meaning='puncak (gunung)', english='summit', emoji='🏔️')

NOBOREBA = S('のぼればのぼるほど、さむくなります。', 'Makin tinggi kita mendaki, makin dingin.',
             'The higher you climb, the colder it gets.', [BA_HODO, NARU])
YASUKEREBA_HODO = S('やすければやすいほど、いいです。', 'Makin murah, makin bagus.', 'The cheaper, the better.',
                    [BA_HODO])
ROOPU_NOREBA = S('ロープウェーに乗れば、すぐちょうじょうにつきます。',
                 'Kalau naik kereta gantung, sebentar saja sudah sampai puncak.',
                 "If you take the ropeway, you'll reach the summit in no time.", [BA])
ROOPU_IKU = S('ロープウェーで山の上まで行きます。', 'Saya naik kereta gantung sampai ke atas gunung.',
              'I take the ropeway up the mountain.')
CHOUJOU_SUKOSHI = S('ちょうじょうまで、もう少しです。', 'Sedikit lagi sampai puncak.', "We're almost at the summit.")
CHOUJOU_SAMUI = S('ちょうじょうはさむいでしょう。', 'Di puncak pasti dingin.', "It'll probably be cold at the summit.",
                  [DESHOU])

CARD_BA_HODO = card('V(ば) V(kamus)ほど',
                    'Bentuk ば saja berarti kalau: ロープウェーに乗れば、すぐちょうじょうにつきます. Kalau bentuk ば diikuti kata yang sama dalam bentuk kamus dan ほど, artinya makin ... makin: のぼればのぼるほど、さむくなります. Kata sifat juga bisa: やすければやすいほど、いいです.',
                    'The ば form alone means if: ロープウェーに乗れば、すぐちょうじょうにつきます. When the ば form is followed by the same word in dictionary form plus ほど, it means the more ..., the more: のぼればのぼるほど、さむくなります. Adjectives work too: やすければやすいほど、いいです.',
                    [ROOPU_NOREBA, NOBOREBA, YASUKEREBA_HODO])

motto = word('motto', 'もっと', meaning='lebih, lagi', english='more', pos='adv')
zutto = word('zutto', 'ずっと', meaning='jauh (lebih); terus', english='much (more); all along', pos='adv')

MOTTO_UE = S('もっと上までのぼりたいです。', 'Saya ingin mendaki lebih tinggi lagi.', 'I want to climb higher.',
             [TAI])
MOTTO_YUKKURI = S('もっとゆっくりあるいてください。', 'Tolong jalan lebih pelan.', 'Please walk more slowly.',
                  [TE_KUDASAI])
ZUTTO_SAMUI = S('山の上は、下よりずっとさむいです。', 'Di atas gunung jauh lebih dingin daripada di bawah.',
                "It's much colder up the mountain than down below.", [YORI])
ARUKEBA = S('あるけばあるくほど、つかれます。', 'Makin jauh berjalan, makin capek.', 'The more you walk, the more tired you get.',
            [BA_HODO])
kurabemasu = verb('kurabemasu', 'くらべる', 'くらべる', 'ru', 'membandingkan', 'compare')

KURABETE = S('きのうとくらべて、きょうはずっとさむいです。', 'Dibandingkan kemarin, hari ini jauh lebih dingin.',
             "Compared to yesterday, today is much colder.")
KURABERU_TO = S('こうべと広島をくらべると、どちらが好きですか。',
                'Kalau dibandingkan, kamu lebih suka Kobe atau Hiroshima?',
                'Comparing Kobe and Hiroshima, which do you like better?', [TO_COND])
KURABEMASHITA = S('二つのねだんをくらべました。', 'Saya membandingkan dua harganya.', 'I compared the two prices.')

lesson(
    lambda: sesi(new=[roopuwee, choujou], card=CARD_BA_HODO,
                 sents=[NOBOREBA, ROOPU_NOREBA, YASUKEREBA_HODO, ROOPU_IKU, CHOUJOU_SUKOSHI, CHOUJOU_SAMUI]),
    lambda: sesi(new=[motto, zutto],
                 sents=[MOTTO_UE, MOTTO_YUKKURI, ZUTTO_SAMUI, ARUKEBA, NOBOREBA, ROOPU_IKU, CHOUJOU_SUKOSHI]),
    lambda: sesi(new=[kurabemasu],
                 sents=[KURABETE, KURABERU_TO, KURABEMASHITA, ARUKEBA, ZUTTO_SAMUI, MOTTO_UE, ROOPU_NOREBA,
                        YASUKEREBA_HODO]),
)


@exam_extra
def _s_motto(s):
    scene(s, 'Temanmu berjalan terlalu cepat di jalan setapak Rokko. Kamu bilang:',
          'Your friend is walking too fast on the Rokko trail. You say:', MOTTO_YUKKURI,
          [ROOPU_IKU, KURABEMASHITA])


# ---------- Pelajaran 2: tidak seindah ----------
yakei = word('yakei', '夜景', 'やけい', meaning='pemandangan malam', english='night view', emoji='🌃')
keshiki = word('keshiki', '景色', 'けしき', meaning='pemandangan', english='scenery')

YAKEI_HODO = S('こうべの夜景ほどきれいな景色はありません。', 'Tidak ada pemandangan seindah pemandangan malam Kobe.',
               "There's no view as pretty as Kobe at night.", [HODO_NAI])
BASU_HODO = S('バスはでんしゃほどはやくありません。', 'Bus tidak secepat kereta.', "Buses aren't as fast as trains.",
              [HODO_NAI])
ROOPU_YORI = S('ロープウェーはバスよりはやいです。', 'Kereta gantung lebih cepat daripada bus.',
               'The ropeway is faster than the bus.', [YORI])
YAKEI_MINI = S('夜景を見に行きましょう。', 'Ayo pergi melihat pemandangan malam.', "Let's go see the night view.",
               [MASHOU])
SAMUKEREBA = S('さむければさむいほど、夜景がきれいに見えます。', 'Makin dingin, pemandangan malam makin jelas terlihat.',
               'The colder it is, the clearer the night view looks.', [BA_HODO])
KESHIKI_KIREI = S('ちょうじょうからの景色は、とてもきれいでした。', 'Pemandangan dari puncak sangat indah.',
                  'The view from the summit was beautiful.')

CARD_HODO_NAI = card('N1はN2ほど〜ない',
                     'Untuk bilang lebih, kamu sudah kenal より: ロープウェーはバスよりはやいです. Untuk bilang tidak se-, pakai ほど dengan bentuk negatif: バスはでんしゃほどはやくありません. ほど selalu diikuti bentuk negatif. Kalimat N ほど ... はありません artinya tidak ada yang se- N: こうべの夜景ほどきれいな景色はありません.',
                     "To say more, you already know より: ロープウェーはバスよりはやいです. To say not as, use ほど with a negative form: バスはでんしゃほどはやくありません. ほど always takes a negative here. N ほど ... はありません means nothing is as ... as N: こうべの夜景ほどきれいな景色はありません.",
                     [ROOPU_YORI, BASU_HODO, YAKEI_HODO])

minato = word('minato', '港', 'みなと', meaning='pelabuhan', english='port', emoji='⚓')
suzushii = adj_i('suzushii', 'すずしい', meaning='sejuk', english='cool (weather)')

MINATO_MIERU = S('山の上から、こうべの港が見えます。', 'Dari atas gunung, pelabuhan Kobe terlihat.',
                 'You can see the port of Kobe from the top of the mountain.')
MINATO_YAKEI = S('港の夜景はとてもきれいです。', 'Pemandangan malam di pelabuhan sangat indah.',
                 'The night view of the port is beautiful.')
SUZUSHII_NE = S('山の上はすずしいですね。', 'Di atas gunung sejuk, ya.', "It's nice and cool up the mountain, huh.", [NE])
SHITA_HODO = S('ここは、下ほどあつくありません。', 'Di sini tidak sepanas di bawah.', "It isn't as hot here as down below.",
               [HODO_NAI])
SUZUSHIKU = S('夜になって、すずしくなりましたね。', 'Sudah malam, jadi sejuk, ya.', "Now that it's night, it's cooled down.",
              [NARU, NE])

kuuki = word('kuuki', 'くうき', meaning='udara', english='air')

KUUKI_OISHII = S('山の上は、くうきがおいしいです。', 'Udara di atas gunung segar.', 'The air up the mountain is so fresh.')
KUUKI_HODO = S('町のくうきは、山ほどきれいではありません。', 'Udara kota tidak sebersih udara gunung.',
               "The air in town isn't as clean as on the mountain.", [HODO_NAI])
KUUKI_IREKAERU = S('まどをあけて、くうきを入れましょう。', 'Ayo buka jendela dan masukkan udara segar.',
                   "Let's open the window and let some air in.", [MASHOU])

lesson(
    lambda: sesi(new=[yakei, keshiki], card=CARD_HODO_NAI,
                 sents=[YAKEI_HODO, BASU_HODO, ROOPU_YORI, YAKEI_MINI, KESHIKI_KIREI, SAMUKEREBA]),
    lambda: sesi(new=[minato, suzushii],
                 sents=[MINATO_MIERU, MINATO_YAKEI, SUZUSHII_NE, SHITA_HODO, SUZUSHIKU, YAKEI_HODO, KESHIKI_KIREI]),
    lambda: sesi(new=[kuuki],
                 sents=[KUUKI_OISHII, KUUKI_HODO, KUUKI_IREKAERU, BASU_HODO, MINATO_MIERU, SUZUSHII_NE, YAKEI_MINI,
                        ZUTTO_SAMUI]),
)


@exam_extra
def _r_yakei(s):
    reply(s, 'Di puncak Rokko malam hari, temanmu bertanya apakah pemandangannya bagus. Kamu menjawab:',
          'At the top of Rokko at night, your friend asks if the view is nice. You answer:', YAKEI_MINI, YAKEI_HODO,
          [KURABEMASHITA, KUUKI_IREKAERU])


# ---------- Pelajaran 3: sampai-sampai ----------
haikingu = word('haikingu', 'ハイキング', meaning='mendaki santai (hiking)', english='hiking', emoji='🥾')
saka = word('saka', 'さか', meaning='tanjakan, jalan menanjak', english='slope, hill')

HAIKINGU_IKU = S('ハイキングに行きませんか。', 'Mau ikut mendaki?', 'Do you want to go hiking?', [MASENKA])
HAIKINGU_JIKAN = S('ハイキングは三時間ぐらいかかります。', 'Pendakiannya makan waktu sekitar tiga jam.',
                   'The hike takes about three hours.')
SAKA_NOBOREBA = S('このさかをのぼれば、港が見えます。', 'Kalau mendaki tanjakan ini, pelabuhannya terlihat.',
                  'If you climb this slope, you can see the port.', [BA])
WASURERU_HODO = S('しゃしんをとるのをわすれるほど、きれいな景色でした。',
                  'Pemandangannya begitu indah sampai saya lupa memotret.',
                  'The view was so pretty that I forgot to take pictures.', [HODO_DESU])
ASHI_HODO = S('たくさんのぼって、足がいたいほどです。', 'Saya banyak mendaki, sampai-sampai kaki saya sakit.',
              "I've climbed so much that my legs hurt.", [HODO_DESU])

CARD_GURAI = card('〜くらい・ぐらい・ほど (derajat)',
                  'Sesudah angka, ぐらい artinya sekitar: ハイキングは三時間ぐらいかかります. Sesudah kata kerja atau kata sifat, ぐらい dan ほど menyebut seberapa: sampai begitu. いきができないぐらい、さかがきついです. ほど terdengar sedikit lebih kuat: たくさんのぼって、足がいたいほどです.',
                  "After a number, ぐらい means about: ハイキングは三時間ぐらいかかります. After a verb or adjective, ぐらい and ほど show how much: so ... that. いきができないぐらい、さかがきついです. ほど sounds a bit stronger: たくさんのぼって、足がいたいほどです.",
                  [HAIKINGU_JIKAN, ASHI_HODO, WASURERU_HODO])

kitsui = adj_i('kitsui', 'きつい', meaning='melelahkan, berat (tenaga)', english='tough, exhausting')
iki = word('iki', 'いき', meaning='napas', english='breath')

IKI_GURAI = S('いきができないぐらい、さかがきついです。', 'Tanjakannya berat sampai susah bernapas.',
              "The slope is so steep I can hardly breathe.", [GURAI])
KITSUI_SAKA = S('きついさかですね。', 'Tanjakannya berat, ya.', "This is a tough slope, huh.", [NE])
SAKA_KITSUKUTE = S('さかがきつくて、つかれました。', 'Tanjakannya berat, jadi saya capek.', 'The slope was tough, so I got tired.')
IKI_YUKKURI = S('ゆっくりいきをしてください。', 'Tolong bernapas pelan-pelan.', 'Please breathe slowly.', [TE_KUDASAI])
TE_GURAI = S('ちょうじょうは、手がつめたくなるぐらいさむかったです。',
                  'Di puncak dinginnya sampai tangan terasa membeku.',
                  'It was so cold at the summit that my hands went numb.', [GURAI])

lesson(
    lambda: sesi(new=[haikingu, saka], card=CARD_GURAI,
                 sents=[HAIKINGU_IKU, HAIKINGU_JIKAN, SAKA_NOBOREBA, WASURERU_HODO, ASHI_HODO, NOBOREBA]),
    lambda: sesi(new=[kitsui, iki],
                 sents=[IKI_GURAI, KITSUI_SAKA, SAKA_KITSUKUTE, IKI_YUKKURI, ASHI_HODO, SHITA_HODO, MOTTO_YUKKURI]),
    lambda: sesi(sents=[IKI_GURAI, TE_GURAI, WASURERU_HODO, ARUKEBA, YAKEI_HODO, KUUKI_HODO, SAKA_NOBOREBA, KURABETE,
                        HAIKINGU_IKU]),
)


@exam_extra
def _s_iki(s):
    scene(s, 'Di tengah tanjakan, temanmu bertanya kenapa kamu berhenti. Kamu bilang:',
          'Halfway up the slope, your friend asks why you stopped. You say:', IKI_GURAI,
          [MINATO_YAKEI, KURABERU_TO])


# ---------- Pelajaran 4: di puncak Rokko ----------
OTSUKARESAMA = S('おつかれさまです。ちょうじょうにつきましたよ。', 'Capek, ya. Kita sudah sampai di puncak.',
                 'Good work. We made it to the summit.')
ROKKOU = S('ろっこうさんからの景色は、ほんとうにきれいですね。', 'Pemandangan dari Gunung Rokko benar-benar indah, ya.',
           'The view from Mount Rokko is really beautiful, huh.', [NE])


def _r_otsukare(s):
    reply(s, 'Setelah tiga jam mendaki, kalian akhirnya sampai di puncak. Temanmu bilang:',
          'After three hours of climbing, you finally reach the summit. Your friend says:', OTSUKARESAMA, ROKKOU,
          [KURABEMASHITA, HAIKINGU_IKU])


@exam_extra
def _s_otsukare(s):
    scene(s, 'Temanmu baru selesai pendakian panjang dan duduk kecapekan. Kamu bilang:',
          'Your friend just finished a long hike and sits down, worn out. You say:', OTSUKARESAMA,
          [ROOPU_YORI, SUZUSHIKU])


lesson(
    lambda: sesi(new=['vocab:otsukaresama'],
                 sents=[OTSUKARESAMA, ROKKOU, CHOUJOU_SAMUI, ZUTTO_SAMUI, SAKA_KITSUKUTE, YAKEI_MINI],
                 extra=[_r_otsukare, _s_motto]),
    lambda: sesi(sents=[OTSUKARESAMA, ASHI_HODO, TE_GURAI, KUUKI_OISHII, MINATO_MIERU, SAMUKEREBA, KITSUI_SAKA, MOTTO_UE],
                 extra=[_r_yakei, _s_iki]),
    lambda: sesi(sents=[ROKKOU, IKI_YUKKURI, KESHIKI_KIREI, SUZUSHII_NE, NOBOREBA, HAIKINGU_JIKAN,
                        KUUKI_IREKAERU, KURABETE],
                 extra=[_s_otsukare, _r_otsukare]),
)
kanji_form('noborimasu', '登ります')
kanji_form('samui', '寒い')
kanji_form('atsui', '暑い')
kanji_form('umi', '海')
kanji('登', 'mendaki, naik', 'climb', 'トウ、ト', 'のぼ(る)')
kanji('寒', 'dingin (cuaca)', 'cold (weather)', 'カン', 'さむ(い)')
kanji('暑', 'panas (cuaca)', 'hot (weather)', 'ショ', 'あつ(い)')
kanji('海', 'laut', 'sea', 'カイ', 'うみ')
kanji('港', 'pelabuhan', 'port', 'コウ', 'みなと')
kanji('景', 'pemandangan', 'scenery', 'ケイ', '')
kanji('色', 'warna', 'color', 'ショク、シキ', 'いろ')
sign('港', 'みなと', 'pelabuhan', 'port', 'jalan')
end_unit()

# =====================================================================================================
unit('k4-u8', 25, 'Mulai dan Terus', 'Starting and Keeping On',
     'Menyebut awal, akhir, dan perubahan yang sedang berlangsung',
     'Talk about how things start, end, and keep changing', [
         ('Mulai dan selesai', 'Start and finish', 'pola'),
         ('Tiba-tiba hujan', 'Sudden rain', 'pola'),
         ('Makin lama makin', 'Little by little', 'pola'),
         ('Topan datang', 'A typhoon is coming', 'cerita'),
     ])

STEM_HAJIME = pattern('stem-hajimemasu', '(pangkal V)はじめます・おわります・つづけます', 'mulai, selesai, terus V',
                      'start, finish, keep V-ing', 'あめがふりはじめました')
STEM_DASU = pattern('stem-dashimasu', '(pangkal V)だします', 'tiba-tiba mulai V', 'suddenly start V-ing',
                    'きゅうにあめがふりだしました')
TE_KURU = pattern('te-kimasu-henka', 'Vてきます・Vていきます', 'makin ~ (sampai sekarang, ke depan)',
                  'getting more ~ (until now, from now on)', 'だんだんさむくなってきました')

# ---------- Pelajaran 1: mulai dan selesai ----------
tsuzukemasu = verb('tsuzukemasu', '続ける', 'つづける', 'ru', 'meneruskan', 'continue')
youyaku = word('youyaku', 'ようやく', meaning='akhirnya', english='finally, at last', pos='adv')

compound('vocab:yomimasu', 'stem', 'はじめました', 'mulai {m}', 'started {m}ing')
compound('vocab:yomimasu', 'stem', 'おわりました', 'selesai {m}', 'finished {m}ing')
compound('vocab:tabemasu', 'stem', 'おわってから', 'sesudah selesai {m}', 'after finishing {m}ing')
compound('vocab:arukimasu', 'stem', 'つづけました', 'terus {m}', 'kept {m}ing')
compound('vocab:furimasu', 'stem', 'はじめました', 'mulai {m}', 'started {m}ing')
compound('vocab:furimasu', 'stem', 'つづけています', 'terus {m}', 'keeps {m}ing')

YOMI_HAJIME = S('この本は、きのう読みはじめました。', 'Saya mulai membaca buku ini kemarin.',
                'I started reading this book yesterday.', [STEM_HAJIME])
YOUYAKU_YOMI = S('ようやく読みおわりました。', 'Akhirnya selesai juga saya membacanya.', 'I finally finished reading it.',
                 [STEM_HAJIME])
SHIGOTO_HAJIME = S('あしたから新しいしごとをはじめます。', 'Mulai besok saya memulai pekerjaan baru.',
                   'I start a new job tomorrow.')
ARUKI_TSUZUKE = S('三時間もあるきつづけました。', 'Saya terus berjalan sampai tiga jam.', 'I kept walking for three hours.',
                  [STEM_HAJIME])
TABE_OWATTE = S('ごはんを食べおわってから、テレビを見ます。', 'Sesudah selesai makan, saya menonton TV.',
                "After I finish eating, I'll watch TV.", [STEM_HAJIME, TEKARA])
NIHONGO_TSUZUKE = S('このしごとを、ずっと続けています。', 'Saya sudah lama terus menekuni pekerjaan ini.',
                    "I've been doing this job for a long time.", [TE_IMASU])

CARD_STEM_HAJIME = card('(pangkal V)はじめます・おわります・つづけます',
                        'はじめます dan おわります sudah kamu kenal sebagai kata sendiri: あしたから新しいしごとをはじめます. Kalau ditempel ke pangkal kata kerja (bentuk ます tanpa ます), artinya mulai V, selesai V, dan terus V: 読みはじめました, 読みおわりました, あるきつづけました.',
                        'You already know はじめます and おわります as words on their own: あしたから新しいしごとをはじめます. Attached to a verb stem (the ます form without ます), they mean start V-ing, finish V-ing, and keep V-ing: 読みはじめました, 読みおわりました, あるきつづけました.',
                        [SHIGOTO_HAJIME, YOMI_HAJIME, ARUKI_TSUZUKE])

sora = word('sora', '空', 'そら', meaning='langit', english='sky')
kurai = adj_i('kurai', '暗い', 'くらい', meaning='gelap', english='dark')

FURI_HAJIME = S('雨がふりはじめました。', 'Hujan mulai turun.', "It's started to rain.", [STEM_HAJIME])
FURI_TSUZUKE = S('雨が三日もふりつづけています。', 'Hujan terus turun sampai tiga hari.',
                 "It's been raining for three days straight.", [STEM_HAJIME])
SORA_KURAKU = S('空が暗くなりました。', 'Langitnya jadi gelap.', 'The sky has gone dark.', [NARU])
KUMORI_DESHOU = S('あしたは、くもりでしょう。', 'Besok mungkin mendung.', 'It will probably be cloudy tomorrow.', [DESHOU])
KURAI_MICHI = S('暗い道を一人であるかないでください。', 'Tolong jangan jalan sendirian di jalan yang gelap.',
                "Please don't walk alone on dark streets.", [NAIDE])
SORA_KIREI = S('きょうは空がとてもきれいです。', 'Hari ini langitnya indah sekali.', 'The sky is really pretty today.')

fuemasu = verb('fuemasu', 'ふえる', 'ふえる', 'ru', 'bertambah', 'increase')
herimasu = verb('herimasu', 'へる', 'へる', 'u', 'berkurang', 'decrease')

HITO_FUETA = S('このまちは、人がふえました。', 'Di kota ini orangnya bertambah.', 'More people live in this town now.')
SHIGOTO_FUETE = S('しごとがふえて、たいへんです。', 'Pekerjaan bertambah, jadi repot.', "I've got more work, so it's tough.")
AME_HETTA = S('雨がふると、こうえんの人がへります。', 'Kalau hujan turun, orang di taman berkurang.',
              'When it rains, there are fewer people in the park.', [TO_COND])
OKANE_HETTA = S('ひっこしで、おかねがへりました。', 'Karena pindahan, uang saya berkurang.', 'Moving ate into my savings.')

lesson(
    lambda: sesi(new=[tsuzukemasu, youyaku], card=CARD_STEM_HAJIME,
                 sents=[YOMI_HAJIME, YOUYAKU_YOMI, SHIGOTO_HAJIME, ARUKI_TSUZUKE, TABE_OWATTE, NIHONGO_TSUZUKE]),
    lambda: sesi(new=[sora, kurai],
                 sents=[FURI_HAJIME, FURI_TSUZUKE, SORA_KURAKU, KUMORI_DESHOU, KURAI_MICHI, SORA_KIREI,
                        YOMI_HAJIME]),
    lambda: sesi(new=[fuemasu, herimasu],
                 sents=[HITO_FUETA, SHIGOTO_FUETE, AME_HETTA, OKANE_HETTA, ARUKI_TSUZUKE, FURI_TSUZUKE,
                        NIHONGO_TSUZUKE, SORA_KURAKU]),
)


@exam_extra
def _r_youyaku(s):
    reply(s, 'Temanmu bertanya apakah buku yang kamu pinjam sudah selesai dibaca. Kamu menjawab:',
          'Your friend asks if you finished the book you borrowed. You answer:', YOMI_HAJIME, YOUYAKU_YOMI,
          [HITO_FUETA, SORA_KIREI])


# ---------- Pelajaran 2: tiba-tiba hujan ----------
kyuuni = word('kyuuni', '急に', 'きゅうに', meaning='tiba-tiba', english='suddenly', pos='adv')
arashi = word('arashi', 'あらし', meaning='badai', english='storm', emoji='⛈️')
kaminari = word('kaminari', 'かみなり', meaning='petir, guruh', english='thunder', emoji='⚡')

compound('vocab:furimasu', 'stem', 'だしました', 'tiba-tiba mulai {m}', 'suddenly started {m}ing')
compound('vocab:arukimasu', 'stem', 'だしました', 'tiba-tiba mulai {m}', 'suddenly started {m}ing')

KYUU_FURIDASHI = S('急に雨がふりだしました。', 'Tiba-tiba hujan turun.', 'Suddenly it started to rain.', [STEM_DASU])
KYUU_ARUKIDASHI = S('ねこが急にあるきだしました。', 'Kucingnya tiba-tiba mulai berjalan.', 'The cat suddenly started walking.',
                    [STEM_DASU])
ARASHI_IE = S('あらしのときは、家にいましょう。', 'Kalau ada badai, ayo di rumah saja.', "Let's stay home when there's a storm.",
              [MASHOU])
ARASHI_KAERU = S('あらしが来るので、早く帰りましょう。', 'Badai akan datang, jadi ayo cepat pulang.',
                 "A storm is coming, so let's go home early.", [NODE, MASHOU])
KAMINARI_OTO = S('かみなりの音が大きいです。', 'Suara petirnya keras.', 'The thunder is loud.')
KAMINARI_NEKO = S('ねこは、かみなりがきらいです。', 'Kucing tidak suka petir.', 'Cats hate thunder.')

CARD_STEM_DASU = card('(pangkal V)だします',
                      'はじめます menyebut awal dengan netral: 雨がふりはじめました. だします juga berarti mulai, tapi tiba-tiba dan tidak terduga, jadi sering dipakai dengan 急に: 急に雨がふりだしました. だします biasanya untuk hal yang terjadi sendiri, bukan rencana.',
                      'はじめます just says something starts: 雨がふりはじめました. だします also means start, but suddenly and unexpectedly, so it often goes with 急に: 急に雨がふりだしました. だします is usually for things that just happen, not plans.',
                      [FURI_HAJIME, KYUU_FURIDASHI, KYUU_ARUKIDASHI])

niji = word('niji', 'にじ', meaning='pelangi', english='rainbow', emoji='🌈')
yamimasu = verb('yamimasu', 'やむ', 'やむ', 'u', 'berhenti (hujan, salju)', 'stop (rain, snow)')

NIJI_DETE = S('見て、にじが出ていますよ。', 'Lihat, ada pelangi!', "Look, there's a rainbow!")
AME_YANDA = S('雨がやみました。', 'Hujannya sudah berhenti.', 'The rain has stopped.')
YANDARA = S('雨がやんだら、行きましょう。', 'Kalau hujannya sudah berhenti, ayo pergi.', "Let's go once the rain stops.",
            [TARA, MASHOU])
NIJI_MITA = S('雨がやんで、空ににじが出ました。', 'Hujan berhenti, lalu pelangi muncul di langit.',
              'The rain stopped, and a rainbow appeared in the sky.')
YUKI_YAMANAI = S('雪がなかなかやみませんね。', 'Saljunya tidak berhenti-berhenti, ya.', "The snow just won't stop, huh.",
                 [NE])

taifuu = word('taifuu', 'たいふう', meaning='topan', english='typhoon', emoji='🌀')
hirogarimasu = verb('hirogarimasu', '広がる', 'ひろがる', 'u', 'meluas, menyebar', 'spread')

TAIFUU_MADO = S('たいふうが来るので、まどをしめてください。', 'Topan akan datang, jadi tolong tutup jendelanya.',
                "A typhoon is coming, so please close the windows.", [NODE, TE_KUDASAI])
TAIFUU_DENSHA = S('たいふうで、でんしゃがおくれています。', 'Karena topan, keretanya terlambat.',
                  "The trains are delayed because of the typhoon.", [TE_IMASU])
KAZE_HIROGARU = S('学校で、かぜが広がっています。', 'Flu sedang menyebar di sekolah.', "There's a cold going around at school.",
                  [TE_IMASU])
KESHIKI_HIROGARU = S('ちょうじょうにつくと、きれいな景色が広がりました。',
                     'Begitu sampai di puncak, pemandangan indah terbentang.',
                     'When we reached the summit, a beautiful view spread out before us.', [TO_COND])

lesson(
    lambda: sesi(new=[kyuuni, arashi, kaminari], card=CARD_STEM_DASU,
                 sents=[KYUU_FURIDASHI, FURI_HAJIME, KYUU_ARUKIDASHI, ARASHI_IE, KAMINARI_OTO, KAMINARI_NEKO]),
    lambda: sesi(new=[niji, yamimasu],
                 sents=[NIJI_DETE, AME_YANDA, YANDARA, NIJI_MITA, YUKI_YAMANAI, ARASHI_KAERU, KYUU_FURIDASHI]),
    lambda: sesi(new=[taifuu, hirogarimasu],
                 sents=[TAIFUU_MADO, TAIFUU_DENSHA, KAZE_HIROGARU, KESHIKI_HIROGARU, ARASHI_KAERU, KAMINARI_OTO,
                        YANDARA, KYUU_ARUKIDASHI]),
)


@exam_extra
def _s_kyuuni(s):
    scene(s, 'Kamu sampai di rumah basah kuyup. Teman serumahmu bertanya kenapa. Kamu bilang:',
          'You get home soaking wet. Your housemate asks why. You say:', KYUU_FURIDASHI,
          [NIJI_DETE, SORA_KIREI])


# ---------- Pelajaran 3: makin lama makin ----------
dandan = word('dandan', 'だんだん', meaning='makin lama makin, sedikit demi sedikit', english='gradually', pos='adv')
dondon = word('dondon', 'どんどん', meaning='terus-menerus, dengan cepat', english='rapidly, steadily', pos='adv')

compound('vocab:narimasu', 'te', 'きました', 'makin {m} (sampai sekarang)', 'have been {m}ing')
compound('vocab:narimasu', 'te', 'いきます', 'akan makin {m}', 'will keep {m}ing')

DANDAN_SAMUKU = S('だんだんさむくなってきました。', 'Makin lama makin dingin.', "It's been getting colder.", [TE_KURU])
KOREKARA_SAMUKU = S('これからさむくなっていきます。', 'Mulai sekarang akan makin dingin.', "It's going to keep getting colder.",
                    [TE_KURU])
SAMUKU_NATTA = S('さむくなりましたね。', 'Sudah jadi dingin, ya.', "It's gotten cold, huh.", [NARU, NE])
DONDON_JOUZU = S('にほんごがどんどん上手になってきました。', 'Bahasa Jepangmu makin lama makin jago.',
                 "Your Japanese has been getting better and better.", [TE_KURU])
SORA_DANDAN = S('空がだんだん暗くなってきました。', 'Langitnya makin lama makin gelap.', "The sky's been getting darker.",
                [TE_KURU])

CARD_TE_KURU = card('Vてきます・Vていきます',
                    'なりました hanya bilang sudah berubah: さむくなりましたね. Dengan てきました, perubahannya terasa berjalan sedikit demi sedikit sampai sekarang: だんだんさむくなってきました. Dengan ていきます, perubahannya akan berlanjut mulai sekarang: これからさむくなっていきます.',
                    "なりました just says something has changed: さむくなりましたね. With てきました, the change feels like it's been happening little by little up to now: だんだんさむくなってきました. With ていきます, the change will keep going from now on: これからさむくなっていきます.",
                    [SAMUKU_NATTA, DANDAN_SAMUKU, KOREKARA_SAMUKU])

kawarimasu = verb('kawarimasu', '変わる', 'かわる', 'u', 'berubah', 'change')
madamada = word('madamada', 'まだまだ', meaning='masih (jauh)', english='still (a long way)', pos='adv')

compound('vocab:kawarimasu', 'te', 'きました', 'makin {m} (sampai sekarang)', 'have been {m}ing')
compound('vocab:kawarimasu', 'te', 'いきます', 'akan terus {m}', 'will keep {m}ing')

MACHI_KAWARU = S('こうべの町は、どんどん変わっていきます。', 'Kota Kobe akan terus berubah dengan cepat.',
                 'Kobe keeps changing fast.', [TE_KURU])
TENKI_KAWATTA = S('急に天気が変わりました。', 'Cuacanya tiba-tiba berubah.', 'The weather suddenly changed.')
KANGAE_KAWATTE = S('こうべに来て、わたしはだんだん変わってきました。',
                   'Sejak datang ke Kobe, saya pelan-pelan berubah.',
                   "Since coming to Kobe, I've slowly been changing.", [TE_KURU])
MADAMADA = S('わたしのにほんごは、まだまだです。', 'Bahasa Jepang saya masih jauh dari bagus.',
             'My Japanese still has a long way to go.')
MADAMADA_SAMUI = S('まだまださむいですね。', 'Masih dingin sekali, ya.', "It's still really cold, huh.", [NE])

ugokimasu = verb('ugokimasu', '動く', 'うごく', 'u', 'bergerak, berjalan (mesin)', 'move, run (machine)')

TAIFUU_UGOKU = S('たいふうがゆっくり動いています。', 'Topannya bergerak pelan.',
                 'The typhoon is moving slowly.', [TE_IMASU])
DENSHA_UGOKANAI = S('たいふうで、でんしゃが動いていません。', 'Karena topan, keretanya tidak jalan.',
                    "The trains aren't running because of the typhoon.", [TE_IMASU])
UGOKANAIDE = S('しゃしんをとるので、動かないでください。', 'Saya mau memotret, jadi jangan bergerak.',
               "I'm taking a picture, so please don't move.", [NODE, NAIDE])

lesson(
    lambda: sesi(new=[dandan, dondon], card=CARD_TE_KURU,
                 sents=[DANDAN_SAMUKU, KOREKARA_SAMUKU, SAMUKU_NATTA, DONDON_JOUZU, SORA_DANDAN, SORA_KURAKU]),
    lambda: sesi(new=[kawarimasu, madamada],
                 sents=[MACHI_KAWARU, TENKI_KAWATTA, KANGAE_KAWATTE, MADAMADA, MADAMADA_SAMUI, DANDAN_SAMUKU,
                        DONDON_JOUZU]),
    lambda: sesi(new=[ugokimasu],
                 sents=[TAIFUU_UGOKU, DENSHA_UGOKANAI, UGOKANAIDE, KOREKARA_SAMUKU, MACHI_KAWARU, TAIFUU_DENSHA,
                        HITO_FUETA, YANDARA]),
)


@exam_extra
def _r_madamada(s):
    reply(s, 'Tetanggamu, nenek Sato, memuji bahasa Jepangmu. Kamu menjawab dengan rendah hati:',
          'Your neighbor Mrs. Sato compliments your Japanese. You answer modestly:', DONDON_JOUZU, MADAMADA,
          [AME_YANDA, KAMINARI_OTO])


# ---------- Pelajaran 4: topan datang ----------
TAIFUU_KURU = S('あしたはたいふうが来るでしょう。', 'Besok mungkin topan datang.', 'A typhoon will probably come tomorrow.',
                [DESHOU])


def _s_taifuu(s):
    scene(s, 'Berita bilang topan sedang mendekat. Kamu mengingatkan teman serumahmu:',
          'The news says a typhoon is approaching. You remind your housemate:', TAIFUU_MADO,
          [NIJI_DETE, YOUYAKU_YOMI])


lesson(
    lambda: sesi(sents=[TAIFUU_KURU, SORA_DANDAN, KYUU_FURIDASHI, FURI_TSUZUKE, DENSHA_UGOKANAI, ARASHI_IE,
                        KAZE_HIROGARU],
                 extra=[_s_taifuu, _r_youyaku]),
    lambda: sesi(sents=[TAIFUU_KURU, TAIFUU_UGOKU, KAMINARI_NEKO, AME_HETTA, SHIGOTO_FUETE, KURAI_MICHI,
                        MADAMADA_SAMUI],
                 extra=[_s_kyuuni, _r_madamada]),
    lambda: sesi(sents=[AME_YANDA, NIJI_MITA, KESHIKI_HIROGARU, KANGAE_KAWATTE, YUKI_YAMANAI, OKANE_HETTA,
                        TENKI_KAWATTA, UGOKANAIDE],
                 extra=[_s_taifuu, _r_youyaku]),
)
kanji_form('kumori', '曇り')
kanji_form('owarimasu', '終わります')
kanji_form('kuuki', '空気')
kanji('曇', 'mendung', 'cloudy', 'ドン', 'くも(る)')
kanji('終', 'selesai', 'end, finish', 'シュウ', 'お(わる)')
kanji('続', 'berlanjut', 'continue', 'ゾク', 'つづ(く)、つづ(ける)')
kanji('変', 'berubah, aneh', 'change, strange', 'ヘン', 'か(わる)')
kanji('動', 'bergerak', 'move', 'ドウ', 'うご(く)')
kanji('空', 'langit, kosong', 'sky, empty', 'クウ', 'そら')
kanji('暗', 'gelap', 'dark', 'アン', 'くら(い)')
end_unit()

stage_exam(25)
