# Kota 2 (Hiroshima) baru, Tahap 7 "Liburan": Unit h-u11 (liburan kemarin dan membandingkan) dan h-u12 (ingin).
from core import *
from h5 import *  # noqa: F401,F403

stage(7, 'Liburan', 'Holidays',
      'Menceritakan liburan yang sudah lewat, membandingkan pilihan, dan bilang ingin apa dan ingin ke mana.',
      'Talk about a past holiday, compare options, and say what you want and where you want to go.', 'pelancong')

gloss('より', 'より', 'daripada', 'than')
gloss('のほう', 'のほう', 'yang (lebih)', 'the one (that is more)')
gloss('に', 'に', 'di, ke, pada; untuk (tujuan)', 'at, to, on; in order to')
gloss('で', 'で', 'di, dengan; (di antara)', 'at, by, with; (among)')
fill_group('なつ', 'ふゆ')
name('ふくおか', 'ふくおか', 'Fukuoka', 'Fukuoka', 'Fukuoka')

gloss('じゃなかったです', 'じゃなかったです', 'bukan (lampau, sopan)', 'was not (polite)', romaji='ja nakatta desu')
gloss('どこも', 'どこも', '(tidak) ke mana pun', '(not) anywhere')

# =====================================================================================================
unit('h-u11', 7, 'Liburan Kemarin', 'My Last Holiday',
     'Menceritakan liburan yang sudah lewat dan membandingkan dua pilihan',
     'Talk about a past holiday and compare two options', [
         ('Bercerita cuaca', 'Talk about the weather', 'pola'),
         ('Bercerita yang menyenangkan', 'Say what was fun', 'pola'),
         ('Membandingkan dua hal', 'Compare two things', 'pola'),
         ('Praktik: memilih tujuan liburan', 'Practice: picking a destination', 'cerita'),
     ])

collect('パスポート', '🛂', 'paspor', 'passport', key='pasupooto')

KATTA = pattern('katta', '(い)かったです', '~ (kata sifat -i, lampau)', 'was ~ (i-adjective)', 'さむかったです')
KUTE = pattern('kute-de', '(い)くて・(な)で', 'sambungan kata sifat (dan)', 'linking adjectives (and)',
               'ひろくて、あかるいです')
TOKI = pattern('toki', '〜とき、〜', 'ketika ~', 'when ~', 'ひまなとき')
YORI = pattern('yori', 'N1はN2より〜です', 'N1 lebih ~ daripada N2', 'N1 is more ~ than N2', 'でんしゃはバスよりはやいです')
DOCHIRA = pattern('dochira', 'N1とN2とどちらが〜ですか', 'mana yang lebih ~, N1 atau N2?', 'which is more ~, N1 or N2?',
                  'なつとふゆとどちらがすきですか')
ICHIBAN = pattern('ichiban', 'Nで何がいちばん〜ですか', 'di antara N, apa yang paling ~?', 'what is the most ~ in N?',
                  'くだもので何がいちばんすきですか')
form_pattern('adj', 'past', KATTA)
spare('より', YORI)

# ---------- Paw 1: cuaca ----------
samui = adj_i('samui', 'さむい', meaning='dingin (cuaca)', english='cold (weather)', emoji='🥶')
atsui = adj_i('atsui', 'あつい', meaning='panas', english='hot', emoji='🔥')

KINOU_SAMUI = S('きのうはさむかったです。', 'Kemarin dingin.', 'It was cold yesterday.', [KATTA])
KYOU_ATSUI = S('今日はあついですね。', 'Hari ini panas, ya.', "It's hot today, isn't it.", [NE])
SHUUMATSU_ATSUI = S('しゅうまつはとてもあつかったです。', 'Akhir pekan sangat panas.', 'It was really hot over the weekend.',
                    [KATTA])
RAAMEN_OISHIKATTA = S('ラーメンはおいしかったです。', 'Ramennya enak.', 'The ramen was delicious.', [KATTA])
EIGA_OMOSHIROKATTA = S('えいがはおもしろかったです。', 'Filmnya seru.', 'The movie was fun.', [KATTA])
MIYAJIMA_SAMUI_Q = S('みやじまはさむかったですか。', 'Apakah di Miyajima dingin?', 'Was it cold at Miyajima?', [KATTA])
SAMUKUNAKATTA = S('いいえ、さむくなかったです。', 'Tidak, tidak dingin.', "No, it wasn't cold.",
                  context=('Jawaban untuk "Apakah di Miyajima dingin?"', 'Answer to "Was it cold at Miyajima?"'))
HOTERU_TAKAKATTA = S('ホテルはたかかったです。', 'Hotelnya mahal.', 'The hotel was expensive.', [KATTA])
SHIKEN_MUZUKASHI = S('しごとはいそがしかったです。', 'Kerjaannya sibuk.', 'Work was busy.', [KATTA])

CARD_KATTA = card('(い)かったです',
                  'Untuk hal yang sudah lewat, い pada kata sifat -i menjadi かった: さむい, さむかったです. '
                  'Bentuk tidaknya くなかったです.',
                  'For the past, the い of an i-adjective becomes かった: さむい, さむかったです. The negative is '
                  'くなかったです.',
                  [KINOU_SAMUI, RAAMEN_OISHIKATTA])

tenki = word('tenki', '天気', 'てんき', 'cuaca', 'weather', '⛅')
ame = word('ame', '雨', 'あめ', 'hujan', 'rain', '☔')

KINOU_AME = S('きのうは雨でした。', 'Kemarin hujan.', 'It rained yesterday.', [DESHITA])
TENKI_II = S('今日はいい天気ですね。', 'Hari ini cuacanya bagus, ya.', "It's nice weather today, isn't it.", [NE])
TENKI_DOU = S('みやじまの天気はどうでしたか。', 'Bagaimana cuaca di Miyajima?', 'How was the weather at Miyajima?', [NO])
AME_JA = S('雨じゃなかったです。', 'Tidak hujan.', "It didn't rain.",
           context=('Jawaban untuk "Bagaimana cuaca di Miyajima?"', 'Answer to "How was the weather at Miyajima?"'))
ASHITA_AME = S('あしたは雨ですか。', 'Apakah besok hujan?', 'Will it rain tomorrow?')
TENKI_YOKATTA = S('天気はよかったです。', 'Cuacanya bagus.', 'The weather was good.', [KATTA])
AME_KARA = S('雨ですから、うちにいます。', 'Karena hujan, saya di rumah saja.', "It's raining, so I'm staying home.", [KARA])

T_COLD = SC('Temanmu bertanya soal cuaca di Miyajima kemarin. Kemarin dingin sekali. Kamu bilang ...',
            "Your friend asks about the weather at Miyajima yesterday. It was very cold. You say ...",
            KINOU_SAMUI, [KYOU_ATSUI, SAMUKUNAKATTA])
T_WEATHER_OK = R('Ibumu bertanya lewat telepon. Cuacanya bagus:', 'Your mother asks on the phone. The weather was good:',
                 TENKI_DOU, TENKI_YOKATTA, [KINOU_AME, ASHITA_AME])
T_RAMEN_GOOD = R('Pak Tanaka bertanya soal ramen kemarin. Ramennya enak:', "Mr. Tanaka asks about yesterday's ramen. It was delicious:",
                 S('ラーメンはどうでしたか。', 'Bagaimana ramennya?', 'How was the ramen?', [DOU]),
                 RAAMEN_OISHIKATTA, [HOTERU_TAKAKATTA, KINOU_SAMUI])

lesson(
    lambda: sesi(new=[samui, atsui], card=CARD_KATTA,
                 sents=[KINOU_SAMUI, KYOU_ATSUI, SHUUMATSU_ATSUI, RAAMEN_OISHIKATTA, EIGA_OMOSHIROKATTA, MIYAJIMA_SAMUI_Q,
                        SAMUKUNAKATTA, HOTERU_TAKAKATTA, SHIKEN_MUZUKASHI]),
    lambda: sesi(new=[tenki, ame],
                 sents=[KINOU_AME, TENKI_II, TENKI_DOU, AME_JA, ASHITA_AME, TENKI_YOKATTA, AME_KARA],
                 tasks=[T_COLD, T_WEATHER_OK, T_RAMEN_GOOD]),
)

# ---------- Paw 2: yang menyenangkan ----------
tanoshii = adj_i('tanoshii', 'たのしい')
paatii = word('paatii', 'パーティー')

PAATII_TANOSHII = S('パーティーはたのしかったです。', 'Pestanya menyenangkan.', 'The party was fun.', [KATTA])
YASUKUTE_OISHII = S('このみせはやすくて、おいしいです。', 'Toko ini murah dan enak.', 'This place is cheap and good.',
                    [KONO, KUTE])
KIREI_DE_SHIZUKA = S('みやじまはきれいで、しずかでした。', 'Miyajima indah dan tenang.', 'Miyajima was pretty and quiet.',
                     [KUTE])
OOKIKUTE_ATARASHII = S('駅は大きくて、新しいです。', 'Stasiunnya besar dan baru.', 'The station is big and new.', [KUTE])
TANOSHIKUTE_HAYAI = S('しゅうまつはたのしくて、いい天気でした。', 'Akhir pekan menyenangkan dan cuacanya bagus.',
                      'The weekend was fun and the weather was nice.', [KUTE])
PAATII_DOU = S('パーティーはどうでしたか。', 'Bagaimana pestanya?', 'How was the party?', [DOU])
NIGIYAKA_DE = S('パーティーはにぎやかで、たのしかったです。', 'Pestanya ramai dan menyenangkan.', 'The party was lively and fun.',
                [KUTE])

CARD_KUTE = card('(い)くて・(な)で',
                 'Untuk menyambung dua sifat: kata sifat -i jadi くて (やすくて), kata sifat -na pakai で (きれいで).',
                 'To link two descriptions: an i-adjective becomes くて (やすくて), a na-adjective takes で (きれいで).',
                 [YASUKUTE_OISHII, KIREI_DE_SHIZUKA])

natsu = word('natsu', 'なつ', meaning='musim panas', english='summer', emoji='🌻')
toki = word('toki', 'とき', meaning='waktu, ketika', english='when, time', pos='n')

NATSU_ATSUI = S('ひろしまのなつはあついです。', 'Musim panas di Hiroshima panas.', 'Summer in Hiroshima is hot.', [NO])
KODOMO_TOKI = S('子どものとき、ねこがいました。', 'Waktu kecil, saya punya kucing.', 'When I was a kid, I had a cat.',
                [TOKI])
YASUMI_TOKI = S('休みのとき、何をしますか。', 'Waktu libur, kamu ngapain?', 'What do you do on your days off?', [TOKI])
YASUMI_TOKI_A = S('休みのとき、えいがを見ます。', 'Waktu libur, saya menonton film.', 'On my days off, I watch movies.',
                  [TOKI])
NATSU_TOKI = S('休みのとき、みやじまへ行きました。', 'Waktu libur, saya pergi ke Miyajima.',
               'On my day off, I went to Miyajima.', [TOKI])
AME_TOKI = S('雨のとき、うちでテレビを見ます。', 'Waktu hujan, saya menonton TV di rumah.', 'When it rains, I watch TV at home.',
             [TOKI])
NATSU_SUKI = S('なつが好きです。', 'Saya suka musim panas.', 'I like summer.')

T_FUN_PARTY = R('Mbak Rina bertanya soal pesta kemarin. Pestanya ramai dan menyenangkan:',
                "Rina asks about yesterday's party. It was lively and fun:",
                PAATII_DOU, NIGIYAKA_DE, [YASUKUTE_OISHII, HOTERU_TAKAKATTA])
T_CHEAP_GOOD = SC('Kamu mengajak temanmu ke kedai langgananmu. Kamu bilang kedainya murah dan enak ...',
                  "You're taking your friend to your favorite little restaurant. You say it's cheap and good ...",
                  YASUKUTE_OISHII, [OOKIKUTE_ATARASHII, NATSU_ATSUI])
T_DAY_OFF_DO = R('Teman barumu bertanya. Waktu libur kamu menonton film:', 'Your new friend asks. On days off you watch movies:',
                 YASUMI_TOKI, YASUMI_TOKI_A, [AME_TOKI, NATSU_TOKI])

lesson(
    lambda: sesi(new=[tanoshii, paatii], card=CARD_KUTE,
                 sents=[PAATII_TANOSHII, YASUKUTE_OISHII, KIREI_DE_SHIZUKA, OOKIKUTE_ATARASHII, TANOSHIKUTE_HAYAI,
                        PAATII_DOU, NIGIYAKA_DE]),
    lambda: sesi(new=[natsu, toki], card=card('〜とき、〜',
                                               'N + のとき artinya "waktu N": 休みのとき, waktu libur. 子どものとき, '
                                               'waktu kecil.',
                                               'N + のとき means "when (it is) N": 休みのとき, on days off. 子どものとき, '
                                               'when I was a kid.',
                                               [YASUMI_TOKI_A, KODOMO_TOKI]),
                 sents=[NATSU_ATSUI, KODOMO_TOKI, YASUMI_TOKI, YASUMI_TOKI_A, NATSU_TOKI, AME_TOKI, NATSU_SUKI],
                 tasks=[T_FUN_PARTY, T_CHEAP_GOOD, T_DAY_OFF_DO]),
)

# ---------- Paw 3: membandingkan ----------
fuyu = word('fuyu', 'ふゆ', meaning='musim dingin', english='winter', emoji='⛄')
hayai = adj_i('hayai', 'はやい', meaning='cepat', english='fast', emoji='⚡')

DENSHA_HAYAI = S('でんしゃはバスよりはやいです。', 'Kereta lebih cepat daripada bus.', 'Trains are faster than buses.', [YORI])
FUYU_SAMUI = S('ふゆはなつよりさむいです。', 'Musim dingin lebih dingin daripada musim panas.', 'Winter is colder than summer.',
               [YORI])
KOKO_YASUI = S('このみせはデパートよりやすいです。', 'Toko ini lebih murah daripada department store.',
               'This shop is cheaper than the department store.', [KONO, YORI])
FUNE_HAYAI = S('ふねはバスよりはやいですよ。', 'Kapal lebih cepat daripada bus, lho.', 'The boat is faster than the bus, you know.',
               [YORI, YO])
TOUKYOU_OOKII = S('ひろしまはふくおかより大きいですか。', 'Apakah Hiroshima lebih besar daripada Fukuoka?',
                  'Is Hiroshima bigger than Fukuoka?', [YORI])
FUYU_SUKI = S('ふゆが好きです。', 'Saya suka musim dingin.', 'I like winter.')
TAKUSHII_HAYAI = S('タクシーははやいですが、たかいです。', 'Taksi cepat, tapi mahal.', "Taxis are fast, but expensive.",
                   [GA_DEMO])

CARD_YORI = card('N1はN2より〜です',
                 'より artinya "daripada": でんしゃはバスよりはやいです, kereta lebih cepat daripada bus. Kata "lebih" '
                 'tidak perlu ditulis.',
                 'より means "than": でんしゃはバスよりはやいです, trains are faster than buses. No word for "more" is needed.',
                 [DENSHA_HAYAI, FUYU_SAMUI])

dochira = word('dochira', 'どちら', meaning='yang mana (dari dua)', english='which (of two)', pos='q')

NATSU_FUYU_Q = S('なつとふゆとどちらが好きですか。', 'Kamu lebih suka musim panas atau musim dingin?',
                 'Which do you like better, summer or winter?', [DOCHIRA])
FUYU_NO_HOU = S('ふゆのほうが好きです。', 'Saya lebih suka musim dingin.', 'I like winter better.', [DOCHIRA])
DENSHA_BASU_Q = S('でんしゃとバスとどちらがはやいですか。', 'Mana yang lebih cepat, kereta atau bus?',
                  'Which is faster, the train or the bus?', [DOCHIRA])
DENSHA_NO_HOU = S('でんしゃのほうがはやいです。', 'Kereta lebih cepat.', 'The train is faster.', [DOCHIRA])
SUSHI_RAAMEN_Q = S('すしとラーメンとどちらが好きですか。', 'Kamu lebih suka sushi atau ramen?',
                   'Which do you like better, sushi or ramen?', [DOCHIRA])
RAAMEN_NO_HOU = S('ラーメンのほうが好きです。', 'Saya lebih suka ramen.', 'I like ramen better.', [DOCHIRA])
DOCHIRA_Q = S('どちらがいいですか。', 'Yang mana yang bagus?', 'Which one is better?', [DOCHIRA])

T_TRAIN_FASTER = R('Temanmu bertanya. Kereta lebih cepat:', 'Your friend asks. The train is faster:',
                   DENSHA_BASU_Q, DENSHA_NO_HOU, [DENSHA_HAYAI, TAKUSHII_HAYAI])
T_WINTER = R('Mbak Rina bertanya. Kamu lebih suka musim dingin:', 'Rina asks. You like winter better:',
             NATSU_FUYU_Q, FUYU_NO_HOU, [FUYU_SAMUI, NATSU_SUKI])
T_CHEAPER = SC('Temanmu mau beli payung di department store. Kamu bilang toko ini lebih murah ...',
               "Your friend wants to buy an umbrella at the department store. You say this shop is cheaper ...",
               KOKO_YASUI, [TAKUSHII_HAYAI, DOCHIRA_Q])

lesson(
    lambda: sesi(new=[fuyu, hayai], card=CARD_YORI,
                 sents=[DENSHA_HAYAI, FUYU_SAMUI, KOKO_YASUI, FUNE_HAYAI, TOUKYOU_OOKII, FUYU_SUKI, TAKUSHII_HAYAI]),
    lambda: sesi(new=[dochira], card=card('N1とN2とどちらが〜ですか',
                                          'Untuk bertanya mana yang lebih: N1とN2とどちらが〜ですか. Jawabannya: N のほうが〜です.',
                                          'To ask which is more: N1とN2とどちらが〜ですか. The answer: N のほうが〜です.',
                                          [NATSU_FUYU_Q, FUYU_NO_HOU]),
                 sents=[NATSU_FUYU_Q, FUYU_NO_HOU, DENSHA_BASU_Q, DENSHA_NO_HOU, SUSHI_RAAMEN_Q, RAAMEN_NO_HOU, DOCHIRA_Q],
                 tasks=[T_TRAIN_FASTER, T_WINTER, T_CHEAPER]),
)

# ---------- Paw 4: praktik, tujuan liburan ----------
ichiban = word('ichiban', 'いちばん', pos='adv')
hiroi = adj_i('hiroi', 'ひろい')
kanji_form('hiroi', '広い')

P_ICHIBAN_Q = S('りょうりで何がいちばん好きですか。', 'Di antara masakan, kamu paling suka apa?',
                'What food do you like most?', [ICHIBAN])
P_SUSHI_ICHIBAN = S('すしがいちばん好きです。', 'Saya paling suka sushi.', 'I like sushi the most.', [ICHIBAN])
P_MIYAJIMA_ICHIBAN = S('みやじまがいちばんきれいでした。', 'Miyajima paling indah.', 'Miyajima was the prettiest.', [ICHIBAN])
P_DOKO_ICHIBAN = S('どこがいちばんよかったですか。', 'Mana yang paling bagus?', 'Where was the best?', [ICHIBAN])
P_NOMIMONO_ICHIBAN = S('のみもので何がいちばん好きですか。', 'Di antara minuman, kamu paling suka apa?',
                       'What drink do you like most?', [ICHIBAN])
P_OCHA_ICHIBAN = S('おちゃがいちばん好きです。', 'Saya paling suka teh.', 'I like tea the most.', [ICHIBAN])
P_YUUMEI_ICHIBAN = S('ひろしまで何がいちばん有名ですか。', 'Apa yang paling terkenal di Hiroshima?',
                     'What is Hiroshima most famous for?', [ICHIBAN])
P_OKONOMI_ICHIBAN = S('おこのみやきがいちばん有名です。', 'Okonomiyaki yang paling terkenal.', 'Okonomiyaki is the most famous.',
                      [ICHIBAN])
P_UMI_HIROI = S('みやじまはひろくて、きれいでした。', 'Miyajima luas dan indah.', 'Miyajima was big and beautiful.', [KUTE])
P_KOUEN_HIROI = S('このこうえんは広いですね。', 'Taman ini luas, ya.', "This park is big, isn't it.", [KONO, NE])
P_YAMA_UMI = S('みやじまとこうえんとどちらがいいですか。', 'Mana yang lebih bagus, Miyajima atau taman?',
               'Which is better, Miyajima or the park?', [DOCHIRA])

P_FAV_FOOD = R('Pak Tanaka bertanya. Kamu paling suka sushi:', 'Mr. Tanaka asks. You like sushi most:',
               P_ICHIBAN_Q, P_SUSHI_ICHIBAN, [RAAMEN_NO_HOU, FUYU_SUKI])
P_BEST_PLACE = R('Pak Tanaka bertanya tempat terbaik selama liburanmu. Miyajima paling indah:',
                 'Mr. Tanaka asks the best place on your trip. Miyajima was the prettiest:',
                 P_DOKO_ICHIBAN, P_MIYAJIMA_ICHIBAN, [KIREI_DE_SHIZUKA, TENKI_YOKATTA])
P_WHICH_PLACE = SC('Kamu dan temanmu bingung mau ke Miyajima atau taman. Kamu bertanya pendapatnya ...',
                   "You and your friend can't decide between Miyajima and the park. You ask what they think ...",
                   P_YAMA_UMI, [P_KOUEN_HIROI, DOCHIRA_Q])
P_SEA = R('Temanmu bertanya soal Miyajima. Miyajima luas dan indah:', 'Your friend asks about Miyajima. It was big and beautiful:',
          S('みやじまはどうでしたか。', 'Bagaimana Miyajima?', 'How was Miyajima?', [DOU]),
          P_UMI_HIROI, [P_KOUEN_HIROI, KINOU_SAMUI])

lesson(
    lambda: sesi(new=[ichiban], card=card('Nで何がいちばん〜ですか',
                                          'いちばん artinya "paling": すしがいちばん好きです. Di antara beberapa hal: N で.',
                                          'いちばん means "most": すしがいちばん好きです. Among a group: N で.',
                                          [P_ICHIBAN_Q, P_SUSHI_ICHIBAN]),
                 sents=[P_NOMIMONO_ICHIBAN, P_OCHA_ICHIBAN, P_YUUMEI_ICHIBAN, P_OKONOMI_ICHIBAN, SUSHI_RAAMEN_Q,
                        TENKI_II, DENSHA_HAYAI, YASUKUTE_OISHII, NATSU_ATSUI],
                 tasks=[P_FAV_FOOD, P_BEST_PLACE, T_COLD, T_FUN_PARTY, T_TRAIN_FASTER, T_WEATHER_OK]),
    lambda: sesi(new=[hiroi],
                 sents=[P_UMI_HIROI, P_KOUEN_HIROI, P_YAMA_UMI, KIREI_DE_SHIZUKA, FUYU_NO_HOU, KINOU_AME],
                 tasks=[P_WHICH_PLACE, P_SEA, T_RAMEN_GOOD, T_CHEAP_GOOD, T_WINTER, T_DAY_OFF_DO]),
)
end_unit()

# =====================================================================================================
unit('h-u12', 7, 'Aku Ingin ...', 'I Want To ...',
     'Bilang ingin apa dan ingin ke mana, lalu membuat rencana liburan',
     'Say what you want and where you want to go, then plan a holiday', [
         ('Bilang ingin punya', 'Say what you want to have', 'pola'),
         ('Bilang ingin melakukan', 'Say what you want to do', 'pola'),
         ('Pergi untuk sesuatu', 'Go somewhere to do something', 'pola'),
         ('Praktik: rencana liburan musim panas', 'Practice: summer plans', 'cerita'),
     ])

collect('セーター', '🧶', 'sweter', 'sweater', key='seetaa')
collect('シャツ', '👔', 'kemeja', 'shirt', key='shatsu')
collect('スカート', '👗', 'rok', 'skirt', key='sukaato')
collect('ズボン', '👖', 'celana panjang', 'pants', key='zubon')

word('haha', '母', 'はは')
word('chichi', '父', 'ちち')

HOSHII = pattern('hoshii', 'Nがほしいです', 'ingin punya N', 'want N', 'カメラがほしいです')
TAI = pattern('tai', 'Vたいです', 'ingin V', 'want to V', 'ラーメンがたべたいです')
NI_IKU = pattern('ni-ikimasu', 'N(tempat)へVにいきます', 'pergi ke tempat untuk V', 'go somewhere to V',
                 'デパートへかいものにいきます')
NANIKA = pattern('nanika', '何か・どこか', 'sesuatu, suatu tempat', 'something, somewhere', 'どこかいきますか')
MOU = pattern('mou-mashita', 'もうVました', 'sudah V', 'have already V-ed', 'もうたべました')
form_pattern('verb', 'tai', TAI)

# ---------- Paw 1: ingin punya ----------
hoshii = adj_i('hoshii', 'ほしい', meaning='ingin (punya)', english='want (to have)', emoji='🤩')
purezento = word('purezento', 'プレゼント', meaning='hadiah', english='present, gift', emoji='🎁')
kutsu = word('kutsu', 'くつ', meaning='sepatu', english='shoes', emoji='👟')

KAMERA_HOSHII = S('新しいカメラがほしいです。', 'Saya ingin kamera baru.', 'I want a new camera.', [HOSHII])
NANI_HOSHII = S('何がほしいですか。', 'Kamu ingin apa?', 'What do you want?', [HOSHII])
KUTSU_HOSHII = S('新しいくつがほしいです。', 'Saya ingin sepatu baru.', 'I want new shoes.', [HOSHII])
KUTSU_TAKAI = S('このくつは高いですね。', 'Sepatu ini mahal, ya.', "These shoes are expensive, aren't they.", [KONO, NE])
PUREZENTO_NANI = S('プレゼントは何がいいですか。', 'Hadiahnya apa yang bagus?', 'What would be a good present?')
NANIMO_HOSHIKUNAI = S('今は何もほしくないです。', 'Sekarang saya tidak ingin apa-apa.', "I don't want anything right now.",
                      [HOSHII])
KEEKI_HOSHII = S('ケーキがほしいですか。', 'Apakah kamu mau kue?', 'Do you want some cake?', [HOSHII])
PUREZENTO_KAU = S('ともだちのプレゼントを買いました。', 'Saya membeli hadiah untuk teman.', "I bought a present for my friend.",
                  [NO])
HOSHII_KAMERA_YO = S('このカメラがほしいですよ。', 'Saya ingin kamera ini, lho.', 'I really want this camera.', [KONO, YO])

CARD_HOSHII = card('Nがほしいです',
                   'Ingin punya sesuatu: N + が + ほしいです. ほしい adalah kata sifat -i, jadi bentuk tidaknya ほしくないです.',
                   'To want something: N + が + ほしいです. ほしい is an i-adjective, so the negative is ほしくないです.',
                   [KAMERA_HOSHII, NANI_HOSHII])

tanjoubi = word('tanjoubi', 'たんじょうび')
natsuyasumi = word('natsuyasumi', 'なつやすみ', meaning='liburan musim panas', english='summer vacation', emoji='🏖️')

TANJOUBI_ITSU = S('たんじょうびはいつですか。', 'Ulang tahunmu kapan?', 'When is your birthday?')
TANJOUBI_NANI = S('たんじょうびに何がほしいですか。', 'Untuk ulang tahun kamu ingin apa?', 'What do you want for your birthday?',
                  [HOSHII])
TANJOUBI_KAMERA = S('たんじょうびにカメラがほしいです。', 'Untuk ulang tahun saya ingin kamera.', 'I want a camera for my birthday.',
                    [HOSHII])
TANJOUBI_PAATII = S('土曜日はたんじょうびのパーティーです。', 'Hari Sabtu ada pesta ulang tahun.',
                    "Saturday is the birthday party.", [NO])
TANJOUBI_PUREZENTO = S('たんじょうびのプレゼントです。どうぞ。', 'Hadiah ulang tahun untukmu. Silakan.',
                       "Here's your birthday present.", [NO])
NATSUYASUMI_ITSU = S('なつやすみはいつからですか。', 'Liburan musim panasnya mulai kapan?', 'When does summer vacation start?')
NATSUYASUMI_HOSHII = S('なつやすみに新しいカメラがほしいです。', 'Saat liburan musim panas saya ingin kamera baru.',
                       'I want a new camera for summer vacation.', [HOSHII])
CHICHI_TANJOUBI = S('父のたんじょうびは土曜日です。', 'Ulang tahun ayah saya hari Sabtu.', "My dad's birthday is on Saturday.",
                    [NO])
HAHA_PUREZENTO = S('母にプレゼントを買いました。', 'Saya membeli hadiah untuk ibu.', 'I bought a present for my mom.')
RAISHUU_TANJOUBI = S('らいしゅうはリナさんのたんじょうびです。', 'Minggu depan ulang tahun Mbak Rina.',
                     "Next week is Rina's birthday.", [SAN, NO])

T_WANT_WHAT = R('Ibumu bertanya kamu ingin hadiah apa. Kamu ingin kamera:', 'Your mother asks what present you want. You want a camera:',
                TANJOUBI_NANI, TANJOUBI_KAMERA, [KUTSU_HOSHII, NANIMO_HOSHIKUNAI])
T_GIFT_IDEA = SC('Minggu depan ulang tahun Mbak Rina. Kamu minta saran ke Pak Tanaka ...',
                 "It's Rina's birthday next week. You ask Mr. Tanaka for ideas ...",
                 PUREZENTO_NANI, [TANJOUBI_ITSU, PUREZENTO_KAU])
T_NOTHING = R('Di toko, temanmu bertanya. Kamu sedang tidak ingin apa-apa:', "At the shop, your friend asks. You don't want anything right now:",
              NANI_HOSHII, NANIMO_HOSHIKUNAI, [HOSHII_KAMERA_YO, KEEKI_HOSHII])

lesson(
    lambda: sesi(new=[hoshii, purezento, kutsu], card=CARD_HOSHII,
                 sents=[KAMERA_HOSHII, NANI_HOSHII, KUTSU_HOSHII, KUTSU_TAKAI, PUREZENTO_NANI, NANIMO_HOSHIKUNAI, KEEKI_HOSHII,
                        PUREZENTO_KAU, HOSHII_KAMERA_YO]),
    lambda: sesi(new=[tanjoubi, natsuyasumi],
                 sents=[TANJOUBI_ITSU, TANJOUBI_NANI, TANJOUBI_KAMERA, TANJOUBI_PAATII, TANJOUBI_PUREZENTO,
                        RAISHUU_TANJOUBI, NATSUYASUMI_ITSU, NATSUYASUMI_HOSHII, CHICHI_TANJOUBI,
                        HAHA_PUREZENTO],
                 tasks=[T_WANT_WHAT, T_GIFT_IDEA, T_NOTHING]),
)

# ---------- Paw 2: ingin melakukan ----------
oyogu = verb('oyogimasu', 'およぐ', 'およぐ', 'u', 'berenang', 'swim', '🏊')
umi = word('umi', 'うみ', meaning='laut, pantai', english='sea, beach', emoji='🌊')

UMI_OYOGITAI = S('うみでおよぎたいです。', 'Saya ingin berenang di laut.', 'I want to swim in the sea.', [TAI])
NANI_SHITAI = S('何がしたいですか。', 'Kamu ingin melakukan apa?', 'What do you want to do?', [TAI])
RAAMEN_TABETAI = S('ラーメンが食べたいです。', 'Saya ingin makan ramen.', 'I want to eat ramen.', [TAI])
MIYAJIMA_IKITAI = S('みやじまへ行きたいです。', 'Saya ingin pergi ke Miyajima.', 'I want to go to Miyajima.', [TAI])
NANI_TABETAI = S('何が食べたいですか。', 'Kamu ingin makan apa?', 'What do you want to eat?', [TAI])
EIGA_MITAI = S('このえいがが見たいです。', 'Saya ingin menonton film ini.', 'I want to watch this movie.', [KONO, TAI])
IKITAKUNAI = S('今日はどこも行きたくないです。', 'Hari ini saya tidak ingin ke mana-mana.', "I don't want to go anywhere today.",
               [TAI])
UMI_OYOGU = S('なつはうみでおよぎます。', 'Saat musim panas saya berenang di laut.', 'In summer I swim in the sea.')

CARD_TAI = card('Vたいです',
                'Ingin melakukan sesuatu: ganti ます dengan たいです. 行きます, 行きたいです (ingin pergi). Bendanya '
                'boleh ditandai が: ラーメンが食べたいです.',
                'To want to do something, change ます to たいです. 行きます, 行きたいです (want to go). The object can '
                'take が: ラーメンが食べたいです.',
                [MIYAJIMA_IKITAI, RAAMEN_TABETAI])

yama = word('yama', '山', 'やま', 'gunung', 'mountain', '⛰️')
noboru = verb('noborimasu', 'のぼる', 'のぼる', 'u', 'mendaki, naik', 'climb')

YAMA_NOBORITAI = S('山にのぼりたいです。', 'Saya ingin mendaki gunung.', 'I want to climb a mountain.', [TAI])
MIYAJIMA_YAMA = S('みやじまに山がありますよ。', 'Di Miyajima ada gunung, lho.', "There's a mountain on Miyajima, you know.",
                  [YO])
YAMA_UMI_Q = S('山とうみとどちらが好きですか。', 'Kamu lebih suka gunung atau laut?', 'Which do you like better, mountains or the sea?',
               [DOCHIRA])
YAMA_NO_HOU = S('山のほうが好きです。', 'Saya lebih suka gunung.', 'I like mountains better.', [DOCHIRA])
NOBORIMASHITA = S('きのう山にのぼりました。', 'Kemarin saya mendaki gunung.', 'I climbed a mountain yesterday.')
NOBORITAI_Q = S('いっしょにのぼりませんか。', 'Mau mendaki bareng?', 'Want to climb it together?', [MASENKA])
TSUKARE_TAI = S('今日は山へ行きたくないです。', 'Hari ini saya tidak ingin ke gunung.', "I don't want to go to the mountains today.",
                [TAI])

T_WANT_SWIM = SC('Musim panas tiba. Kamu bilang ke temanmu bahwa kamu ingin berenang di laut ...',
                 "Summer is here. You tell your friend you want to swim in the sea ...",
                 UMI_OYOGITAI, [UMI_OYOGU, YAMA_NOBORITAI])
T_WANT_EAT = R('Pak Tanaka mengajak makan malam dan bertanya. Kamu ingin ramen:', 'Mr. Tanaka invites you to dinner and asks. You want ramen:',
               NANI_TABETAI, RAAMEN_TABETAI, [EIGA_MITAI, RAAMEN_NO_HOU])
T_MOUNTAIN = R('Temanmu bertanya. Kamu lebih suka gunung:', 'Your friend asks. You prefer mountains:',
               YAMA_UMI_Q, YAMA_NO_HOU, [YAMA_NOBORITAI, FUYU_NO_HOU])

lesson(
    lambda: sesi(new=[oyogu, umi], card=CARD_TAI,
                 sents=[UMI_OYOGITAI, NANI_SHITAI, RAAMEN_TABETAI, MIYAJIMA_IKITAI, NANI_TABETAI, EIGA_MITAI,
                        UMI_OYOGU]),
    lambda: sesi(new=[yama, noboru],
                 sents=[YAMA_NOBORITAI, MIYAJIMA_YAMA, S('ともだちに会いたいです。', 'Saya ingin ketemu teman.',
                                                        'I want to see my friends.', [TAI]),
                        YAMA_UMI_Q, YAMA_NO_HOU, NOBORIMASHITA, NOBORITAI_Q],
                 tasks=[T_WANT_SWIM, T_WANT_EAT, T_MOUNTAIN]),
)

# ---------- Paw 3: pergi untuk sesuatu ----------
kaimono = word('kaimono', 'かいもの', emoji='🛍️')
kanji_form('kaimono', '買いもの')
sanpo = word('sanpo', 'さんぽ')

KAIMONO_IKU = S('デパートへ買いものに行きます。', 'Saya pergi belanja ke department store.',
                "I'm going shopping at the department store.", [NI_IKU])
SANPO_IKU = S('こうえんへさんぽに行きます。', 'Saya pergi jalan-jalan ke taman.', "I'm going for a walk in the park.", [NI_IKU])
GOHAN_TABE_NI = S('駅へごはんを食べに行きます。', 'Saya pergi makan ke stasiun.', "I'm going to the station to eat.",
                  [NI_IKU])
NANI_SHI_NI = S('みやじまへおよぎに行きます。', 'Saya pergi ke Miyajima untuk berenang.', "I'm going to Miyajima to swim.",
                [NI_IKU])
HANABI_MI_NI = S('花火を見に行きました。', 'Saya pergi menonton kembang api.', 'I went to see the fireworks.', [NI_IKU])
KAIMONO_SUKI = S('買いものが好きです。', 'Saya suka belanja.', 'I like shopping.')
TOMO_AI_NI = S('ふくおかへともだちに会いに行きます。', 'Saya pergi ke Fukuoka untuk ketemu teman.',
               "I'm going to Fukuoka to see a friend.", [NI_IKU])

CARD_NI_IKU = card('N(tempat)へVにいきます',
                   'Tujuan pergi: pangkal kata kerja (ます dibuang) + に行きます. 食べます, 食べに行きます. Untuk kata '
                   'benda kegiatan: 買いものに行きます.',
                   'The purpose of going: verb stem (drop ます) + に行きます. 食べます, 食べに行きます. With an activity '
                   'noun: 買いものに行きます.',
                   [GOHAN_TABE_NI, KAIMONO_IKU])

nanika = word('nanika', '何か', 'なにか', pos='exp')
dokoka = word('dokoka', 'どこか', pos='exp')

NANIKA_TABE = S('何か食べませんか。', 'Mau makan sesuatu?', 'Want to eat something?', [NANIKA])
DOKOKA_IKU = S('しゅうまつはどこか行きますか。', 'Akhir pekan kamu pergi ke suatu tempat?', 'Are you going anywhere this weekend?',
               [NANIKA])
NANIKA_NOMI = S('何か飲みたいです。', 'Saya ingin minum sesuatu.', 'I want to drink something.', [NANIKA])
DOKOKA_IKITAI = S('どこか行きたいですね。', 'Ingin pergi ke suatu tempat, ya.', "I'd love to go somewhere.", [NANIKA, NE])
NANIKA_KAU = S('何か買いましたか。', 'Kamu membeli sesuatu?', 'Did you buy anything?', [NANIKA])
IIE_NANIMO_KAU = S('いいえ、何も買いませんでした。', 'Tidak, saya tidak membeli apa-apa.', "No, I didn't buy anything.",
                   context=('Jawaban untuk "Kamu membeli sesuatu?"', 'Answer to "Did you buy anything?"'))
HAI_DOKOKA = S('はい、山へ行きます。', 'Ya, saya pergi ke gunung.', "Yes, I'm going to the mountains.",
               context=('Jawaban untuk "Akhir pekan kamu pergi ke suatu tempat?"', 'Answer to "Are you going anywhere this weekend?"'))

T_WHY_GO = R('Pak Tanaka bertanya kenapa kamu ke Fukuoka. Kamu mau ketemu teman:', "Mr. Tanaka asks why you're going to Fukuoka. You're seeing a friend:",
             S('どうしてふくおかへ行きますか。', 'Kenapa kamu ke Fukuoka?', 'Why are you going to Fukuoka?'),
             TOMO_AI_NI, [KAIMONO_IKU, HANABI_MI_NI])
T_SNACK = SC('Kalian sudah jalan lama dan kamu lapar. Kamu mengajak temanmu makan sesuatu ...',
             "You've been walking a long time and you're hungry. You suggest eating something ...",
             NANIKA_TABE, [NANIKA_KAU, GOHAN_TABE_NI])
T_BOUGHT_NOTHING = R('Teman sekamarmu bertanya sepulang kamu dari department store. Kamu tidak membeli apa-apa:',
                     'Your roommate asks when you get back from the department store. You bought nothing:',
                     NANIKA_KAU, IIE_NANIMO_KAU, [HAI_DOKOKA, KAIMONO_SUKI])

lesson(
    lambda: sesi(new=[kaimono, sanpo], card=CARD_NI_IKU,
                 sents=[KAIMONO_IKU, SANPO_IKU, GOHAN_TABE_NI, NANI_SHI_NI, HANABI_MI_NI, KAIMONO_SUKI, TOMO_AI_NI]),
    lambda: sesi(new=[nanika, dokoka], card=card('何か・どこか',
                                                  '何か artinya "sesuatu", どこか "ke suatu tempat". Dalam kalimat '
                                                  'tanya, partikel を dan へ biasanya tidak dipakai: 何か食べませんか.',
                                                  '何か means "something", どこか "somewhere". In questions, を and へ are '
                                                  'usually dropped: 何か食べませんか.',
                                                  [NANIKA_TABE, DOKOKA_IKU]),
                 sents=[NANIKA_TABE, DOKOKA_IKU, NANIKA_NOMI, DOKOKA_IKITAI, NANIKA_KAU, IIE_NANIMO_KAU, HAI_DOKOKA],
                 tasks=[T_WHY_GO, T_SNACK, T_BOUGHT_NOTHING]),
)

# ---------- Paw 4: praktik, rencana liburan musim panas ----------
mou = word('mou', 'もう', meaning='sudah', english='already', pos='adv')
mada = word('mada', 'まだ', meaning='belum, masih', english='not yet, still', pos='adv')

P_MOU_TABE = S('もうひるごはんを食べましたか。', 'Kamu sudah makan siang?', 'Have you had lunch yet?', [MOU])
P_MADA = S('いいえ、まだです。', 'Belum.', 'Not yet.', [MOU],
           context=('Jawaban untuk "Kamu sudah makan siang?"', 'Answer to "Have you had lunch yet?"'))
P_HAI_MOU = S('はい、もう食べました。', 'Ya, sudah.', 'Yes, I already ate.', [MOU])
P_KIPPU_MOU = S('プレゼントはもう買いましたか。', 'Kamu sudah beli hadiahnya?', 'Have you bought the present yet?', [MOU])
P_NATSU_IKITAI = S('なつやすみはみやじまへおよぎに行きたいです。', 'Liburan musim panas saya ingin berenang ke Miyajima.',
                   'For summer vacation I want to go swimming at Miyajima.', [NI_IKU, TAI])
P_ISSHO_IKOU = S('いっしょに行きませんか。', 'Mau pergi bareng?', 'Want to go together?', [MASENKA])
P_MADA_KAU = S('すみません、まだです。', 'Maaf, belum.', 'Sorry, not yet.',
                context=('Jawaban untuk "Kamu sudah beli hadiahnya?"', 'Answer to "Have you bought the present yet?"'))

P_LUNCH_YET = R('Temanmu mampir jam satu dan bertanya. Kamu belum makan:', "Your friend drops by at one and asks. You haven't eaten:",
                P_MOU_TABE, P_MADA, [P_HAI_MOU, NANIKA_NOMI])
P_SUMMER = R('Pak Tanaka bertanya rencana liburan musim panasmu. Kamu ingin berenang di Miyajima:',
             'Mr. Tanaka asks your summer vacation plans. You want to go swimming at Miyajima:',
             S('なつやすみは何をしたいですか。', 'Liburan musim panas kamu ingin ngapain?', 'What do you want to do for summer vacation?',
               [TAI]),
             P_NATSU_IKITAI, [YAMA_NOBORITAI, HANABI_MI_NI])
P_TICKET = SC('Temanmu yang mengurus hadiah untuk Mbak Rina. Kamu bertanya apakah dia sudah membelinya ...',
              "Your friend is handling the present for Rina. You ask if they've bought it yet ...",
              P_KIPPU_MOU, [P_MOU_TABE, NANIKA_KAU])
P_ALREADY = R('Temanmu mengajak makan, tapi kamu sudah makan:', 'Your friend asks you to eat, but you already did:',
              P_MOU_TABE, P_HAI_MOU, [NANIKA_NOMI, RAAMEN_TABETAI])

lesson(
    lambda: sesi(new=[mou], card=card('もうVました',
                                      'もう + ました artinya "sudah": もう食べました. Kalau belum, jawab いいえ、まだです.',
                                      'もう + ました means "already": もう食べました. If not yet, answer いいえ、まだです.',
                                      [P_MOU_TABE, P_HAI_MOU]),
                 sents=[P_MOU_TABE, P_HAI_MOU, P_KIPPU_MOU, P_NATSU_IKITAI, KAIMONO_IKU, YAMA_NOBORITAI, KUTSU_HOSHII],
                 tasks=[P_SUMMER, P_ALREADY, T_WANT_WHAT, T_WANT_SWIM, T_WHY_GO, T_NOTHING]),
    lambda: sesi(new=[mada],
                 sents=[P_MADA, P_MADA_KAU, P_ISSHO_IKOU, DOKOKA_IKITAI, TANJOUBI_KAMERA, NANI_TABETAI],
                 tasks=[P_LUNCH_YET, P_TICKET, T_GIFT_IDEA, T_WANT_EAT, T_MOUNTAIN, T_SNACK]),
)
end_unit()

stage_exam(7)
checkpoint(7)
