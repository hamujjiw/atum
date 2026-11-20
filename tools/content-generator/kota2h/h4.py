# Kota 2 (Hiroshima) baru, Tahap 5 "Yang Kusuka": Unit h-u7 (hobi dan alasan) dan h-u8 (kesan tentang kota).
from core import *
from h3 import *  # noqa: F401,F403

stage(5, 'Yang Kusuka', 'Things I Like',
      'Bilang suka dan tidak suka beserta alasannya, lalu menceritakan kesan tentang kota dan tempat.',
      "Say what you like and don't and why, then describe your impressions of towns and places.", 'penggemar')

name('ひろしま', 'ひろしま', 'Hiroshima', 'Hiroshima', 'Hiroshima')
gloss('まだまだ', 'まだまだ', 'masih jauh (merendah)', 'not there yet (modest)')
gloss('な', 'な', '(penghubung kata sifat -na)', '(na-adjective link)')
gloss('ですから', 'ですから', 'karena', 'because')

gloss('人', 'ひと', 'orang', 'person')
gloss('クラス', 'クラス', 'kelas', 'class')
gloss('きれいで', 'きれいで', 'indah dan', 'pretty and')

# =====================================================================================================
unit('h-u7', 5, 'Hobiku', 'My Hobbies',
     'Bilang suka atau tidak, suka yang seperti apa, dan alasannya',
     "Say what you like or don't, what kind, and why", [
         ('Bilang suka dan tidak suka', "Say what you like and don't", 'pola'),
         ('Menjelaskan suka yang seperti apa', 'Say what kind you like', 'pola'),
         ('Memberi alasan', 'Give a reason', 'pola'),
         ('Praktik: masuk klub', 'Practice: joining a club', 'cerita'),
     ])

collect('ギター', '🎸', 'gitar', 'guitar', key='gitaa')
collect('ピアノ', '🎹', 'piano', 'piano', key='piano')
collect('すもう', '🤼', 'sumo', 'sumo', key='sumou')

word('anohito', 'あの人', 'あのひと')
word('nihongo', '日本語', 'にほんご')
word('sukoshi', '少し', 'すこし')

GA_SUKI = pattern('ga-suki', 'Nがすきです', 'suka N', 'like N', 'おんがくがすきです')
DONNA = pattern('donna', 'どんなN', 'N seperti apa', 'what kind of N', 'どんなえいがですか')
TOTEMO = pattern('totemo-amari', 'とても・あまり', 'sangat, tidak begitu', 'very, not very', 'とてもおもしろいです')
KARA = pattern('kara-alasan', '〜から、〜', 'karena ~', 'because ~', 'いそがしいですから')
GA_JOUZU = pattern('ga-jouzu', 'Nがじょうずです', 'pandai N', 'good at N', 'りょうりがじょうずです')

# ---------- Paw 1: suka dan tidak suka ----------
suki = adj_na('suki', 'すき', meaning='suka', english='like')
kanji_form('suki', '好き')
kirai = adj_na('kirai', 'きらい', meaning='benci, tidak suka', english='dislike, hate')

SUSHI_SUKI = S('すしが好きです。', 'Saya suka sushi.', 'I like sushi.', [GA_SUKI])
NEKO_SUKI = S('ねこが好きです。', 'Saya suka kucing.', 'I like cats.', [GA_SUKI])
RAAMEN_SUKI_Q = S('ラーメンが好きですか。', 'Apakah kamu suka ramen?', 'Do you like ramen?', [GA_SUKI])
HAI_SUKI = S('はい、好きです。', 'Ya, saya suka.', 'Yes, I do.', [GA_SUKI],
             context=('Jawaban untuk "Apakah kamu suka ramen?"', 'Answer to "Do you like ramen?"'))
KOOHII_KIRAI = S('コーヒーがきらいです。', 'Saya tidak suka kopi.', "I don't like coffee.", [GA_SUKI])
NANI_SUKI = S('何が好きですか。', 'Kamu suka apa?', 'What do you like?', [GA_SUKI])
INU_KIRAI_Q = S('いぬがきらいですか。', 'Apakah kamu tidak suka anjing?', "Don't you like dogs?", [GA_SUKI])
IIE_INU_SUKI = S('いいえ、いぬも好きです。', 'Tidak, saya juga suka anjing.', 'No, I like dogs too.')
ANIME_SUKI = S('リナさんはアニメが好きです。', 'Mbak Rina suka anime.', 'Rina likes anime.', [SAN])

CARD_GA_SUKI = card('Nがすきです',
                    'Hal yang disukai ditandai が, bukan を: すしが好きです, saya suka sushi. Lawannya きらいです.',
                    'What you like is marked with が, not を: すしが好きです, I like sushi. The opposite is きらいです.',
                    [SUSHI_SUKI, KOOHII_KIRAI])

ongaku = word('ongaku', 'おんがく')
ryouri = word('ryouri', 'りょうり')

ONGAKU_SUKI = S('おんがくが好きです。', 'Saya suka musik.', 'I like music.')
RYOURI_SUKI_Q = S('りょうりが好きですか。', 'Apakah kamu suka memasak?', 'Do you like cooking?')
NIHON_RYOURI = S('にほんのりょうりが好きです。', 'Saya suka masakan Jepang.', 'I like Japanese food.', [NO])
ONGAKU_KIRAI = S('このおんがくはきらいです。', 'Saya tidak suka musik ini.', "I don't like this music.", [KONO])
INDO_RYOURI = S('インドネシアのりょうりはおいしいです。', 'Masakan Indonesia enak.', 'Indonesian food is delicious.', [NO])
MAINICHI_ONGAKU = S('ジョンさんはおんがくが好きです。', 'Mas John suka musik.', 'John likes music.', [SAN])

T_LIKE_WHAT = R('Teman barumu bertanya. Kamu paling suka musik:', 'Your new friend asks. You love music most:',
                NANI_SUKI, ONGAKU_SUKI, [NEKO_SUKI, KOOHII_KIRAI])
T_NO_COFFEE = SC('Rekanmu menawarkan kopi. Kamu harus menolak karena kamu tidak suka kopi ...',
                 "Your coworker offers coffee. You have to say no because you don't like coffee ...",
                 KOOHII_KIRAI, [OCHA_NOMANAI, RYOURI_SUKI_Q])
T_LIKE_RAMEN = R('Pak Tanaka bertanya. Kamu suka sekali ramen:', 'Mr. Tanaka asks. You really like ramen:',
                 RAAMEN_SUKI_Q, HAI_SUKI, [IIE_INU_SUKI, NIHON_RYOURI])

lesson(
    lambda: sesi(new=[suki, kirai], card=CARD_GA_SUKI,
                 sents=[SUSHI_SUKI, NEKO_SUKI, RAAMEN_SUKI_Q, HAI_SUKI, KOOHII_KIRAI, NANI_SUKI, INU_KIRAI_Q,
                        IIE_INU_SUKI, ANIME_SUKI]),
    lambda: sesi(new=[ongaku, ryouri],
                 sents=[ONGAKU_SUKI, RYOURI_SUKI_Q, NIHON_RYOURI, ONGAKU_KIRAI, INDO_RYOURI, MAINICHI_ONGAKU, NANI_SUKI],
                 tasks=[T_LIKE_WHAT, T_NO_COFFEE, T_LIKE_RAMEN]),
)

# ---------- Paw 2: seperti apa ----------
donna = word('donna', 'どんな', pos='q')

DONNA_ONGAKU = S('どんなおんがくが好きですか。', 'Kamu suka musik yang seperti apa?', 'What kind of music do you like?',
                 [DONNA])
DONNA_EIGA = S('どんなえいがを見ますか。', 'Kamu menonton film yang seperti apa?', 'What kind of movies do you watch?',
               [DONNA])
DONNA_RYOURI = S('どんなりょうりが好きですか。', 'Kamu suka masakan yang seperti apa?', 'What kind of food do you like?',
                 [DONNA])
NIHON_EIGA = S('にほんのえいがが好きです。', 'Saya suka film Jepang.', 'I like Japanese movies.', [NO])
DONNA_HITO = S('たなかさんはどんな人ですか。', 'Pak Tanaka orangnya seperti apa?', 'What kind of person is Mr. Tanaka?',
               [SAN, DONNA])
DONNA_MACHI = S('どんなケーキが好きですか。', 'Kamu suka kue yang seperti apa?', 'What kind of cake do you like?',
                [DONNA])
ANIME_ONGAKU = S('アニメのおんがくが好きです。', 'Saya suka musik anime.', 'I like anime music.', [NO])
DONNA_NOMIMONO = S('どんなのみものが好きですか。', 'Kamu suka minuman yang seperti apa?', 'What kind of drinks do you like?',
                   [DONNA])

CARD_DONNA = card('どんなN',
                  'どんな + benda artinya "N yang seperti apa": どんなおんがくが好きですか.',
                  'どんな + noun means "what kind of N": どんなおんがくが好きですか.',
                  [DONNA_ONGAKU, DONNA_EIGA])

totemo = word('totemo', 'とても', pos='adv')
amari = word('amari', 'あまり', pos='adv')

TOTEMO_SUKI = S('すしがとても好きです。', 'Saya sangat suka sushi.', 'I really like sushi.', [TOTEMO])
AMARI_SUKI_JA = S('コーヒーはあまり好きじゃないです。', 'Saya tidak begitu suka kopi.', "I don't really like coffee.",
                  [TOTEMO])
TOTEMO_OISHII = S('このラーメンはとてもおいしいです。', 'Ramen ini sangat enak.', 'This ramen is really good.',
                  [KONO, TOTEMO])
AMARI_TAKAKUNAI = S('このみせはあまりたかくないです。', 'Toko ini tidak begitu mahal.', "This shop isn't very expensive.",
                    [KONO, TOTEMO])
TOTEMO_TAIHEN = S('しごとはとてもたいへんです。', 'Kerjanya sangat berat.', 'Work is really tough.', [TOTEMO])
AMARI_MINAI = S('テレビはあまり見ません。', 'Saya jarang menonton TV.', "I don't watch much TV.", [TOTEMO])
ONGAKU_TOTEMO = S('おんがくがとても好きです。', 'Saya sangat suka musik.', 'I love music.', [TOTEMO])

T_KIND_MUSIC = R('Teman klubmu bertanya. Kamu suka musik anime:', 'A friend from your club asks. You like anime music:',
                 DONNA_ONGAKU, ANIME_ONGAKU, [NIHON_EIGA, ONGAKU_SUKI])
T_NOT_REALLY = R('Pak Tanaka menawarkan kopi lagi dan bertanya. Kamu tidak begitu suka:',
                 "Mr. Tanaka offers coffee again and asks. You don't really like it:",
                 S('コーヒーは好きですか。', 'Apakah kamu suka kopi?', 'Do you like coffee?', [GA_SUKI]),
                 AMARI_SUKI_JA, [TOTEMO_SUKI, KOOHII_NOMI])
T_LOVE_SUSHI = SC('Di restoran sushi, temanmu bertanya apakah kamu senang. Kamu bilang kamu sangat suka sushi ...',
                  "At a sushi restaurant, your friend asks if you're enjoying it. You say you really like sushi ...",
                  TOTEMO_SUKI, [AMARI_SUKI_JA, SUSHI_TABE_Q])

lesson(
    lambda: sesi(new=[donna], card=CARD_DONNA,
                 sents=[DONNA_ONGAKU, DONNA_EIGA, DONNA_RYOURI, NIHON_EIGA, DONNA_HITO, DONNA_MACHI, ANIME_ONGAKU,
                        DONNA_NOMIMONO, NEKO_SUKI]),
    lambda: sesi(new=[totemo, amari], card=card('とても・あまり',
                                                'とても artinya "sangat". あまり + bentuk tidak artinya "tidak begitu": '
                                                'あまり好きじゃないです.',
                                                'とても means "very". あまり with a negative means "not very": '
                                                'あまり好きじゃないです.',
                                                [TOTEMO_SUKI, AMARI_SUKI_JA]),
                 sents=[TOTEMO_SUKI, AMARI_SUKI_JA, TOTEMO_OISHII, AMARI_TAKAKUNAI, TOTEMO_TAIHEN, AMARI_MINAI,
                        ONGAKU_TOTEMO],
                 tasks=[T_KIND_MUSIC, T_NOT_REALLY, T_LOVE_SUSHI]),
)

# ---------- Paw 3: alasan ----------
doushite = word('doushite', 'どうして', meaning='kenapa', english='why', pos='q')

DOUSHITE_SUKI = S('どうしてにほんごが好きですか。', 'Kenapa kamu suka bahasa Jepang?', 'Why do you like Japanese?', [KARA])
ANIME_KARA = S('アニメが好きですから。', 'Karena saya suka anime.', 'Because I like anime.', [KARA])
OISHII_KARA = S('おいしいですから、毎日食べます。', 'Karena enak, saya makan setiap hari.', 'Because it tastes good, I eat it every day.',
                [KARA])
TAKAI_KARA = S('たかいですから、ちょっと…。', 'Karena mahal, agak...', "It's expensive, so... no thanks.", [KARA])
DOUSHITE_IKANAI = S('どうして行きませんか。', 'Kenapa kamu tidak pergi?', "Why aren't you going?", [KARA])
SHIGOTO_KARA = S('しごとですから、行きません。', 'Karena ada kerja, saya tidak pergi.', "I have work, so I'm not going.",
                 [KARA])
DOUSHITE_KIRAI = S('どうしてコーヒーがきらいですか。', 'Kenapa kamu tidak suka kopi?', "Why don't you like coffee?")
TAKAKUNAI_KARA = S('やすいですから、このみせが好きです。', 'Karena murah, saya suka toko ini.',
                   'I like this shop because it\'s cheap.', [KONO, KARA])

CARD_KARA = card('〜から、〜',
                 'から sesudah alasan artinya "karena": たかいですから、買いません. Menjawab どうして (kenapa) '
                 'cukup dengan 〜ですから.',
                 'から after a reason means "because": たかいですから、買いません. To answer どうして (why), just '
                 'say 〜ですから.',
                 [TAKAI_KARA, ANIME_KARA])

jouzu = adj_na('jouzu', 'じょうず', meaning='pandai, jago', english='good at')
kanji_form('jouzu', '上手')
heta = adj_na('heta', 'へた', meaning='payah, tidak pandai', english='bad at')
kanji_form('heta', '下手')

RYOURI_JOUZU = S('リナさんはりょうりが上手です。', 'Mbak Rina pandai memasak.', 'Rina is good at cooking.', [SAN, GA_JOUZU])
NIHONGO_JOUZU = S('にほんごが上手ですね。', 'Bahasa Jepangmu bagus, ya.', 'Your Japanese is good.', [GA_JOUZU, NE])
IIE_HETA = S('いいえ、へたです。', 'Ah, saya masih payah.', "Oh no, I'm not good at it.")
EIGO_HETA = S('わたしはえいごが下手です。', 'Saya payah bahasa Inggris.', "I'm bad at English.", [GA_JOUZU])
TANAKA_JOUZU_Q = S('たなかさんはえいごが上手ですか。', 'Apakah Pak Tanaka pandai bahasa Inggris?',
                   'Is Mr. Tanaka good at English?', [SAN, GA_JOUZU])
RYOURI_HETA_KARA = S('りょうりが下手ですから、毎日ラーメンを食べます。', 'Karena saya payah masak, setiap hari saya makan ramen.',
                     "I'm bad at cooking, so I eat ramen every day.", [GA_JOUZU])
JOUZU_JA = S('わたしは上手じゃないです。', 'Saya tidak pandai.', "I'm not good at it.", [GA_JOUZU])

T_WHY_JP = R('Pak Tanaka bertanya kenapa kamu belajar bahasa Jepang. Alasannya anime:',
             'Mr. Tanaka asks why you study Japanese. The reason is anime:',
             DOUSHITE_SUKI, ANIME_KARA, [SHIGOTO_KARA, OISHII_KARA])
T_MODEST = R('Ibu pemilik kedai memuji bahasa Jepangmu. Kamu menjawab dengan rendah hati:',
             'The shop owner praises your Japanese. You answer modestly:',
             NIHONGO_JOUZU, IIE_HETA, [HAI_SUKI, RYOURI_JOUZU])
T_NOT_GOING = R('Temanmu bertanya kenapa kamu tidak ikut. Kamu ada kerja:', "Your friend asks why you aren't coming. You have work:",
                DOUSHITE_IKANAI, SHIGOTO_KARA, [ANIME_KARA, TAKAI_KARA])

lesson(
    lambda: sesi(new=[doushite], card=CARD_KARA,
                 sents=[DOUSHITE_SUKI, ANIME_KARA, OISHII_KARA, TAKAI_KARA, DOUSHITE_IKANAI, SHIGOTO_KARA,
                        DOUSHITE_KIRAI, TAKAKUNAI_KARA]),
    lambda: sesi(new=[jouzu, heta], card=card('Nがじょうずです',
                                               'Pandai sesuatu: N が上手です. Payah: N が下手です. Kalau dipuji, '
                                               'orang Jepang biasa merendah: いいえ、へたです.',
                                               'Good at something: N が上手です. Bad at it: N が下手です. When praised, '
                                               'people usually play it down: いいえ、へたです.',
                                               [RYOURI_JOUZU, EIGO_HETA]),
                 sents=[RYOURI_JOUZU, NIHONGO_JOUZU, IIE_HETA, EIGO_HETA, TANAKA_JOUZU_Q, RYOURI_HETA_KARA, JOUZU_JA],
                 tasks=[T_WHY_JP, T_MODEST, T_NOT_GOING]),
)

# ---------- Paw 4: praktik, masuk klub ----------
shumi = word('shumi', 'しゅみ', emoji='🎨')

P_SHUMI_Q = S('しゅみは何ですか。', 'Apa hobimu?', "What's your hobby?")
P_SHUMI_ONGAKU = S('しゅみはおんがくです。', 'Hobi saya musik.', 'My hobby is music.')
P_DONNA_Q = S('どんなアニメが好きですか。', 'Kamu suka anime yang seperti apa?', 'What kind of anime do you like?', [DONNA])
P_ANIME_YO = S('アニメがとても好きですよ。', 'Saya sangat suka anime, lho.', 'I really love anime, you know.', [YO])
P_SHUMI_RYOURI = S('しゅみはりょうりです。', 'Hobi saya memasak.', 'My hobby is cooking.')
P_JOUZU_KARA = S('りょうりが好きですから、毎日りょうりをします。', 'Karena saya suka memasak, setiap hari saya masak.',
                 'I like cooking, so I cook every day.', [KARA])

manga = word('manga', 'まんが')
P_MANGA = S('まんがが好きです。', 'Saya suka manga.', 'I like manga.')
P_MANGA_Q = S('どんなまんがが好きですか。', 'Kamu suka manga yang seperti apa?', 'What kind of manga do you like?', [DONNA])
P_MANGA_NIHONGO = S('まんがでにほんごをべんきょうします。', 'Saya belajar bahasa Jepang lewat manga.', 'I study Japanese with manga.')

P_HOBBY = R('Di klub kampus, ketua klub bertanya. Hobimu musik:', 'At a campus club, the club leader asks. Your hobby is music:',
            P_SHUMI_Q, P_SHUMI_ONGAKU, [P_SHUMI_RYOURI, NANI_SUKI])
P_KIND = R('Ketua klub bertanya lebih jauh. Kamu sangat suka anime:',
           'The club leader asks more. You really love anime:',
           P_DONNA_Q, P_ANIME_YO, [ANIME_KARA, AMARI_MINAI])
P_ASK_HOBBY = SC('Sekarang giliranmu bertanya hobi ketua klub ...', "Now it's your turn to ask the club leader's hobby ...",
                 P_SHUMI_Q, [P_SHUMI_ONGAKU, DONNA_HITO])
P_COOK = R('Ketua klub bertanya kenapa kamu pandai masak. Kamu suka memasak dan masak setiap hari:',
           'The club leader asks why you cook so well. You like cooking and cook every day:',
           S('どうしてりょうりが上手ですか。', 'Kenapa kamu pandai memasak?', 'Why are you so good at cooking?', [KARA]),
           P_JOUZU_KARA, [RYOURI_HETA_KARA, IIE_HETA])

lesson(
    lambda: sesi(new=[shumi],
                 sents=[P_SHUMI_Q, P_SHUMI_ONGAKU, P_DONNA_Q, P_ANIME_YO, DONNA_RYOURI, ONGAKU_TOTEMO],
                 tasks=[P_HOBBY, P_KIND, T_LIKE_WHAT, T_KIND_MUSIC, T_WHY_JP, T_NO_COFFEE]),
    lambda: sesi(new=[manga],
                 sents=[P_SHUMI_RYOURI, P_JOUZU_KARA, P_MANGA, P_MANGA_Q, P_MANGA_NIHONGO, RYOURI_JOUZU, NIHONGO_JOUZU],
                 tasks=[P_ASK_HOBBY, P_COOK, T_LIKE_RAMEN, T_NOT_REALLY, T_MODEST, T_NOT_GOING]),
)
end_unit()

# =====================================================================================================
unit('h-u8', 5, 'Kota Ini Bagaimana?', "How's This Town?",
     'Menceritakan kesan tentang kota, tempat, dan makanan',
     'Describe your impressions of a town, places, and food', [
         ('Menggambarkan benda', 'Describe things', 'pola'),
         ('Menggambarkan tempat', 'Describe places', 'pola'),
         ('Bilang tidak begitu ...', "Say it's not so ...", 'pola'),
         ('Praktik: ditanya kesan Hiroshima', 'Practice: "how do you like Hiroshima?"', 'cerita'),
     ])

collect('にわ', '🌿', 'halaman', 'garden, yard', key='niwa')
collect('き', '🌳', 'pohon', 'tree', key='ki', jp='木')
collect('はな', '💐', 'bunga', 'flower', key='hana', jp='花')

adj_i('takai', '高い', 'たかい')
adj_i('yasui', '安い', 'やすい')
word('mise', '店', 'みせ')

I_DESU = pattern('i-desu', 'Nは(い)です', 'N itu ~ (kata sifat -i)', 'N is ~ (i-adjective)', 'このくるまはたかいです')
NA_DESU = pattern('na-desu', 'Nは(な)です', 'N itu ~ (kata sifat -na)', 'N is ~ (na-adjective)', 'このはなはきれいです')
NA_NOUN = pattern('na-adj-noun', '(な)な + N', 'kata sifat -na di depan benda', 'na-adjective before a noun',
                  'しずかなまち')
KUNAI = pattern('kunai', '(い)くないです', 'tidak ~ (kata sifat -i)', 'not ~ (i-adjective)', 'おもしろくないです')
I_NOUN = pattern('i-adj-noun', '(い) + N', 'kata sifat -i di depan benda', 'i-adjective before a noun',
                 'あたらしいかばん')
DOU = pattern('dou-desuka', 'Nはどうですか', 'Bagaimana N?', 'How is N?', 'にほんごはどうですか')
form_pattern('adj', 'neg', KUNAI)

# ---------- Paw 1: benda ----------
ookii = adj_i('ookii', '大きい', 'おおきい', emoji=False)
chiisai = adj_i('chiisai', '小さい', 'ちいさい', emoji=False)

KABAN_OOKII = S('このかばんは大きいです。', 'Tas ini besar.', 'This bag is big.', [KONO, I_DESU])
KASA_CHIISAI = S('そのかさは小さいです。', 'Payung itu kecil.', 'That umbrella is small.', [KONO, I_DESU])
EKI_OOKII = S('ひろしまの駅は大きいです。', 'Stasiun Hiroshima besar.', 'Hiroshima Station is big.', [NO, I_DESU])
HEYA_CHIISAI_Q = S('このホテルは小さいですか。', 'Apakah hotel ini kecil?', 'Is this hotel small?', [KONO, I_DESU])
KEEKI_OOKII = S('このケーキは大きいですね。', 'Kue ini besar, ya.', "This cake is big, isn't it.", [KONO, I_DESU, NE])
NEKO_CHIISAI = S('ねこは小さいです。', 'Kucingnya kecil.', 'The cat is small.', [I_DESU])
TAKAI_DESU = S('このカメラはたかいです。', 'Kamera ini mahal.', 'This camera is expensive.', [KONO, I_DESU])
OOKII_DESUKA = S('大きいですか、小さいですか。', 'Besar atau kecil?', 'Big or small?', [KAKA])

CARD_I_DESU = card('Nは(い)です',
                   'Kata sifat -i berakhir い dan langsung diikuti です: 大きいです, besar. たかい dan おいしい juga '
                   'kata sifat -i.',
                   'i-adjectives end in い and go straight before です: 大きいです, big. たかい and おいしい are '
                   'i-adjectives too.',
                   [KABAN_OOKII, KASA_CHIISAI])

word('hon', '本', 'ほん')
atarashii = adj_i('atarashii', '新しい', 'あたらしい')
furui = adj_i('furui', '古い', 'ふるい')

KEITAI_ATARASHII = S('わたしのケータイは新しいです。', 'Ponsel saya baru.', 'My phone is new.', [NO])
EKI_FURUI = S('この駅は古いです。', 'Stasiun ini tua.', 'This station is old.', [KONO])
HOTERU_ATARASHII_Q = S('そのホテルは新しいですか。', 'Apakah hotel itu baru?', 'Is that hotel new?', [KONO])
IIE_FURUI = S('いいえ、古いです。', 'Tidak, tua.', "No, it's old.",
              context=('Jawaban untuk "Apakah hotel itu baru?"', 'Answer to "Is that hotel new?"'))
MISE_ATARASHII = S('このみせは新しいですね。', 'Toko ini baru, ya.', "This shop is new, isn't it.", [KONO, NE])
HON_FURUI = S('この本は古いです。', 'Buku ini tua.', 'This book is old.', [KONO])
TOKEI_ATARASHII = S('たなかさんのとけいは新しいです。', 'Jam tangan Pak Tanaka baru.', "Mr. Tanaka's watch is new.",
                    [SAN, NO])

T_BIG_STATION = SC('Kamu baru tiba di Hiroshima dan kagum dengan stasiunnya. Kamu bilang ke temanmu ...',
                   "You just arrived in Hiroshima and you're amazed by the station. You tell your friend ...",
                   EKI_OOKII, [EKI_FURUI, NEKO_CHIISAI])
T_OLD_HOTEL = R('Temanmu bertanya soal hotel tempatmu menginap. Hotelnya tua:', "Your friend asks about the hotel you're staying at. It's old:",
                HOTERU_ATARASHII_Q, IIE_FURUI, [KEITAI_ATARASHII, HEYA_CHIISAI_Q])
T_NEW_PHONE = SC('Temanmu melihat ponselmu yang mengilap. Kamu bilang ponselmu baru ...',
                 'Your friend notices your shiny phone. You say your phone is new ...',
                 KEITAI_ATARASHII, [TOKEI_ATARASHII, HON_FURUI])

lesson(
    lambda: sesi(new=[ookii, chiisai], card=CARD_I_DESU,
                 sents=[KABAN_OOKII, KASA_CHIISAI, EKI_OOKII, HEYA_CHIISAI_Q, KEEKI_OOKII, NEKO_CHIISAI, TAKAI_DESU,
                        OOKII_DESUKA]),
    lambda: sesi(new=[atarashii, furui],
                 sents=[KEITAI_ATARASHII, EKI_FURUI, HOTERU_ATARASHII_Q, IIE_FURUI, MISE_ATARASHII, HON_FURUI,
                        TOKEI_ATARASHII],
                 tasks=[T_BIG_STATION, T_OLD_HOTEL, T_NEW_PHONE]),
)

# ---------- Paw 2: tempat ----------
shizuka = adj_na('shizuka', 'しずか')
nigiyaka = adj_na('nigiyaka', 'にぎやか')

KOUEN_SHIZUKA = S('このこうえんはしずかです。', 'Taman ini tenang.', 'This park is quiet.', [KONO, NA_DESU])
EKIMAE_NIGIYAKA = S('えきまえはにぎやかです。', 'Depan stasiun ramai.', 'The area in front of the station is lively.',
                    [NA_DESU])
TOSHOKAN_SHIZUKA_Q = S('としょかんはしずかですか。', 'Apakah perpustakaannya tenang?', 'Is the library quiet?', [NA_DESU])
HAI_SHIZUKA = S('はい、とてもしずかです。', 'Ya, sangat tenang.', "Yes, it's very quiet.", [NA_DESU],
                context=('Jawaban untuk "Apakah perpustakaannya tenang?"', 'Answer to "Is the library quiet?"'))
OMATSURI_NIGIYAKA = S('おまつりはにぎやかですね。', 'Festivalnya ramai, ya.', "The festival is lively, isn't it.",
                      [NA_DESU, NE])
UCHI_SHIZUKA_JA = S('わたしのうちはしずかじゃないです。', 'Rumah saya tidak tenang.', "My house isn't quiet.", [NO, NA_DESU])
DEPAATO_NIGIYAKA = S('デパートはにぎやかでした。', 'Department store-nya ramai.', 'The department store was busy.',
                     [NA_DESU])

CARD_NA_DESU = card('Nは(な)です',
                    'Kata sifat -na seperti しずか dan にぎやか dipakai seperti benda: しずかです, しずかじゃないです.',
                    'na-adjectives like しずか and にぎやか work like nouns: しずかです, しずかじゃないです.',
                    [KOUEN_SHIZUKA, EKIMAE_NIGIYAKA])

kirei = adj_na('kirei', 'きれい')
machi = word('machi', 'まち', meaning='kota', english='town', emoji='🏙️')
kanji_form('machi', '町')

KIREI_NA_MACHI = S('きれいな町ですね。', 'Kotanya indah, ya.', "It's a pretty town, isn't it.", [NA_NOUN, NE])
SHIZUKA_NA_KOUEN = S('しずかなこうえんが好きです。', 'Saya suka taman yang tenang.', 'I like quiet parks.', [NA_NOUN])
NIGIYAKA_NA_MACHI = S('ひろしまはにぎやかな町です。', 'Hiroshima adalah kota yang ramai.', 'Hiroshima is a lively town.',
                      [NA_NOUN])
KIREI_NA_HOTERU = S('きれいなホテルですね。', 'Hotelnya bagus, ya.', "It's a nice hotel, isn't it.", [NA_NOUN, NE])
MIYAJIMA_KIREI = S('みやじまはとてもきれいです。', 'Miyajima sangat indah.', 'Miyajima is really beautiful.')
DONNA_MACHI_Q = S('ひろしまはどんな町ですか。', 'Hiroshima kota yang seperti apa?', 'What kind of town is Hiroshima?', [DONNA])
SHIZUKA_NA_MISE = S('しずかなみせへ行きましょう。', 'Ayo ke toko yang tenang.', "Let's go to a quiet place.", [NA_NOUN])

T_PRETTY_TOWN = SC('Kamu jalan-jalan di Miyajima bersama Mbak Rina. Kamu bilang kotanya indah ...',
                   "You're walking around Miyajima with Rina. You say it's a pretty town ...",
                   KIREI_NA_MACHI, [DEPAATO_NIGIYAKA, UCHI_SHIZUKA_JA])
T_WHAT_TOWN = R('Teman dari Indonesia bertanya lewat telepon. Hiroshima kota yang ramai:',
                'A friend from Indonesia asks over the phone. Hiroshima is a lively town:',
                DONNA_MACHI_Q, NIGIYAKA_NA_MACHI, [KOUEN_SHIZUKA, MIYAJIMA_KIREI])
T_QUIET_LIB = R('Temanmu mencari tempat belajar dan bertanya. Perpustakaannya tenang sekali:',
                'Your friend is looking for a place to study and asks. The library is very quiet:',
                TOSHOKAN_SHIZUKA_Q, HAI_SHIZUKA, [EKIMAE_NIGIYAKA, SHIZUKA_NA_KOUEN])

lesson(
    lambda: sesi(new=[shizuka, nigiyaka], card=CARD_NA_DESU,
                 sents=[KOUEN_SHIZUKA, EKIMAE_NIGIYAKA, TOSHOKAN_SHIZUKA_Q, HAI_SHIZUKA, OMATSURI_NIGIYAKA,
                        UCHI_SHIZUKA_JA, DEPAATO_NIGIYAKA, EKI_OOKII]),
    lambda: sesi(new=[kirei, machi], card=card('(な)な + N',
                                                'Di depan benda, kata sifat -na mendapat な: しずかなこうえん, taman '
                                                'yang tenang.',
                                                'Before a noun, a na-adjective takes な: しずかなこうえん, a quiet park.',
                                                [KIREI_NA_MACHI, SHIZUKA_NA_KOUEN]),
                 sents=[KIREI_NA_MACHI, SHIZUKA_NA_KOUEN, NIGIYAKA_NA_MACHI, KIREI_NA_HOTERU, MIYAJIMA_KIREI,
                        DONNA_MACHI_Q, SHIZUKA_NA_MISE],
                 tasks=[T_PRETTY_TOWN, T_WHAT_TOWN, T_QUIET_LIB]),
)

# ---------- Paw 3: tidak begitu ----------
omoshiroi = adj_i('omoshiroi', 'おもしろい')
isogashii = adj_i('isogashii', 'いそがしい')

EIGA_OMOSHIROKUNAI = S('そのえいがはおもしろくないです。', 'Film itu tidak seru.', "That movie isn't interesting.",
                       [KONO, KUNAI])
AMARI_ISOGASHIKUNAI = S('今日はあまりいそがしくないです。', 'Hari ini tidak begitu sibuk.', "Today isn't very busy.",
                        [KUNAI, TOTEMO])
TAKAKUNAI = S('このラーメンはたかくないです。', 'Ramen ini tidak mahal.', "This ramen isn't expensive.", [KONO, KUNAI])
OMOSHIROI_Q = S('にほんごのクラスはおもしろいですか。', 'Apakah kelas bahasa Jepangnya seru?', 'Is your Japanese class fun?')
SHIGOTO_ISOGASHII = S('しごとはいそがしいですか。', 'Apakah kerjaannya sibuk?', 'Is work busy?')
IIE_ISOGASHIKUNAI = S('いいえ、いそがしくないです。', 'Tidak, tidak sibuk.', "No, it isn't busy.", [KUNAI],
                      context=('Jawaban untuk "Apakah kerjaannya sibuk?"', 'Answer to "Is work busy?"'))
OOKIKUNAI = S('わたしのうちは大きくないです。', 'Rumah saya tidak besar.', "My house isn't big.", [NO, KUNAI])
TOTEMO_OMOSHIROI = S('このアニメはとてもおもしろいです。', 'Anime ini sangat seru.', 'This anime is really fun.', [KONO])

CARD_KUNAI = card('(い)くないです',
                  'Kata sifat -i jadi bentuk tidak dengan mengganti い menjadi くない: たかい, たかくないです. '
                  'Pengecualian: いい menjadi よくないです.',
                  'To make an i-adjective negative, change い to くない: たかい, たかくないです. Exception: いい becomes '
                  'よくないです.',
                  [TAKAKUNAI, EIGA_OMOSHIROKUNAI])

shinsetsu = adj_na('shinsetsu', 'しんせつ')
muzukashii = adj_i('muzukashii', 'むずかしい')

SHINSETSU_HITO = S('たなかさんはしんせつな人です。', 'Pak Tanaka adalah orang yang baik hati.', 'Mr. Tanaka is a kind person.',
                   [SAN, NA_NOUN])
MUZUKASHII_HON = S('むずかしい本はきらいです。', 'Saya tidak suka buku yang sulit.', "I don't like difficult books.",
                   [I_NOUN])
OMOSHIROI_EIGA = S('おもしろいえいがを見ました。', 'Saya menonton film yang seru.', 'I watched a fun movie.', [I_NOUN])
ATARASHII_KABAN = S('新しいかばんですね。', 'Tasnya baru, ya.', "That's a new bag, isn't it.", [I_NOUN, NE])
NIHONGO_MUZUKASHII = S('にほんごはむずかしいですが、おもしろいです。', 'Bahasa Jepang sulit, tapi seru.',
                       'Japanese is hard, but fun.', [GA_DEMO])
OISHII_MISE = S('おいしいラーメンを食べました。', 'Saya makan ramen yang enak.', 'I had some delicious ramen.', [I_NOUN])
OOKII_EKI = S('大きい駅ですね。', 'Stasiunnya besar, ya.', "It's a big station, isn't it.", [I_NOUN, NE])

T_NOT_BUSY = R('Rekanmu mau minta tolong dan bertanya. Hari ini kamu santai:', 'Your coworker wants a favor and asks. You are free today:',
               SHIGOTO_ISOGASHII, IIE_ISOGASHIKUNAI, [TOTEMO_TAIHEN, AMARI_ISOGASHIKUNAI])
T_JP_HARD = R('Pak Tanaka bertanya bagaimana belajar bahasa Jepang. Sulit, tapi seru:',
              'Mr. Tanaka asks how learning Japanese is going. Hard, but fun:',
              S('にほんごはむずかしいですか。', 'Apakah bahasa Jepang sulit?', 'Is Japanese hard?'),
              NIHONGO_MUZUKASHII, [MUZUKASHII_HON, OMOSHIROI_EIGA])
T_KIND_TANAKA = SC('Ibumu bertanya lewat video call soal atasanmu. Kamu bilang Pak Tanaka orang yang baik hati ...',
                   'Your mother asks about your boss on a video call. You say Mr. Tanaka is a kind person ...',
                   SHINSETSU_HITO, [DONNA_HITO, RYOURI_JOUZU])

lesson(
    lambda: sesi(new=[omoshiroi, isogashii], card=CARD_KUNAI,
                 sents=[EIGA_OMOSHIROKUNAI, AMARI_ISOGASHIKUNAI, TAKAKUNAI, OMOSHIROI_Q, SHIGOTO_ISOGASHII,
                        IIE_ISOGASHIKUNAI, OOKIKUNAI, TOTEMO_OMOSHIROI]),
    lambda: sesi(new=[shinsetsu, muzukashii], card=card('(い) + N',
                                                         'Kata sifat -i langsung di depan benda, tanpa な: '
                                                         'おもしろいえいが, film yang seru.',
                                                         'An i-adjective goes straight before a noun, no な: '
                                                         'おもしろいえいが, a fun movie.',
                                                         [OMOSHIROI_EIGA, ATARASHII_KABAN]),
                 sents=[SHINSETSU_HITO, MUZUKASHII_HON, OMOSHIROI_EIGA, ATARASHII_KABAN, NIHONGO_MUZUKASHII, OOKII_EKI,
                        OISHII_MISE],
                 tasks=[T_NOT_BUSY, T_JP_HARD, T_KIND_TANAKA]),
)

# ---------- Paw 4: praktik, kesan tentang Hiroshima ----------
dou = word('dou', 'どう', pos='q')
yuumei = adj_na('yuumei', '有名', 'ゆうめい')
kanji_form('namae', '名前')

P_HIROSHIMA_DOU = S('ひろしまはどうですか。', 'Bagaimana Hiroshima?', 'How do you like Hiroshima?', [DOU])
P_KIREI_NIGIYAKA = S('きれいでにぎやかな町です。', 'Kotanya indah dan ramai.', "It's a pretty, lively town.")
P_RAAMEN_DOU = S('ひろしまのラーメンはどうですか。', 'Bagaimana ramen Hiroshima?', 'How is Hiroshima ramen?', [NO, DOU])
P_OISHII_YO = S('とてもおいしいですよ。', 'Enak sekali, lho.', "It's really good, you know.", [YO])
P_YUUMEI = S('みやじまは有名ですね。', 'Miyajima terkenal, ya.', "Miyajima is famous, isn't it.", [NE])
P_YUUMEI_MISE = S('有名なみせへ行きました。', 'Saya pergi ke toko yang terkenal.', 'I went to a famous shop.', [NA_NOUN])
P_HEYA_DOU = S('ホテルはどうですか。', 'Bagaimana hotelnya?', 'How is your hotel?', [DOU])
P_HIROI_HEYA = S('大きいですが、ちょっと古いです。', 'Besar, tapi agak tua.', "It's big, but a little old.", [GA_DEMO])

P_IMPRESSION = R('Ibu pemilik penginapan bertanya kesanmu. Hiroshima indah dan ramai:',
                 'The innkeeper asks your impression. Hiroshima is pretty and lively:',
                 P_HIROSHIMA_DOU, P_KIREI_NIGIYAKA, [UCHI_SHIZUKA_JA, OMOSHIROI_Q])
P_RAMEN_GOOD = R('Ibu pemilik penginapan bertanya soal ramen di dekat stasiun. Enak sekali:',
                 'The innkeeper asks about the ramen near the station. It was delicious:',
                 P_RAAMEN_DOU, P_OISHII_YO, [TAKAKUNAI, P_HIROI_HEYA])
P_ASK_ROOM = SC('Kamu mau tahu pendapat temanmu soal hotelnya. Kamu bertanya ...',
                "You want to know what your friend thinks of their hotel. You ask ...",
                P_HEYA_DOU, [P_HIROSHIMA_DOU, OOKIKUNAI])
P_ROOM_A = R('Temanmu balik bertanya soal hotelmu. Hotelnya besar, tapi agak tua:',
             'Your friend asks about your hotel. It is big, but a little old:',
             P_HEYA_DOU, P_HIROI_HEYA, [IIE_FURUI, KIREI_NA_HOTERU])

lesson(
    lambda: sesi(new=[dou],
                 sents=[P_HIROSHIMA_DOU, P_KIREI_NIGIYAKA, P_RAAMEN_DOU, P_OISHII_YO, P_HEYA_DOU, KIREI_NA_HOTERU],
                 tasks=[P_IMPRESSION, P_RAMEN_GOOD, T_BIG_STATION, T_PRETTY_TOWN, T_NOT_BUSY, T_OLD_HOTEL]),
    lambda: sesi(new=[yuumei],
                 sents=[P_YUUMEI, P_YUUMEI_MISE, P_HIROI_HEYA, MIYAJIMA_KIREI, OMOSHIROI_EIGA, SHINSETSU_HITO],
                 tasks=[P_ASK_ROOM, P_ROOM_A, T_WHAT_TOWN, T_QUIET_LIB, T_JP_HARD, T_KIND_TANAKA]),
)
end_unit()

stage_exam(5)
checkpoint(5)
