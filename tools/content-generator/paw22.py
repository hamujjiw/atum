import paw21  # noqa: F401  kata Paw 21 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('company', 'かいしゃ', 'perusahaan', 'company', '会社'),
    word('office-worker', 'かいしゃいん', 'karyawan perusahaan', 'office worker', '会社員'),
    word('work-n', 'しごと', 'pekerjaan', 'work, job', '仕事'),
    word('part-time', 'アルバイト', 'kerja paruh waktu', 'part-time job'),
    word('work-v', 'はたらく', 'bekerja', 'to work', '働く'),
    form('work-masu', 'はたらきます', 'bekerja (sopan)', 'work (polite)', '働きます'),
    word('manager', 'てんちょう', 'kepala toko, manajer', 'shop manager', '店長'),
    word('boss', 'しゃちょう', 'direktur, bos perusahaan', 'company president', '社長'),
    word('customer', 'おきゃくさん', 'tamu, pelanggan', 'customer, guest', 'お客さん'),
    word('adult', 'おとな', 'orang dewasa', 'adult', '大人'),
    word('grandpa', 'おじいさん', 'kakek', 'grandfather', 'お祖父さん'),
    word('grandma', 'おばあさん', 'nenek', 'grandmother', 'お祖母さん'),
    word('baby', 'あかちゃん', 'bayi', 'baby', '赤ちゃん'),
    word('neighborhood', 'きんじょ', 'lingkungan sekitar, tetangga', 'neighborhood', '近所'),
    word('free-time', 'ひま', 'senggang, luang', 'free, not busy', '暇'),
    word('busy', 'いそがしい', 'sibuk', 'busy', '忙しい'),
    word('kind-na', 'しんせつ', 'ramah, baik hati', 'kind, friendly', '親切'),
    word('skilled', 'じょうず', 'pandai, mahir', 'good at, skilled', '上手'),
    word('unskilled', 'へた', 'kurang mahir, payah', 'poor at, unskilled', '下手'),
    word('hobby', 'しゅみ', 'hobi', 'hobby', '趣味'),
    word('song', 'うた', 'lagu', 'song', '歌'),
    word('sing-v', 'うたう', 'bernyanyi', 'to sing', '歌う'),
    form('sing-masu', 'うたいます', 'bernyanyi (sopan)', 'sing (polite)', '歌います'),
]

P = Paw(22, text('Ceritakan pekerjaan dan kemahiran', 'Talk about work and skills'), WORDS, [], {
    'jouzu': {'title': 'Nがじょうずです、へたです',
              'reason': text('Kemahiran memakai が: りょうりがじょうずです (untuk diri sendiri biasanya merendah).',
                             'Skills take が: りょうりがじょうずです (usually modest about yourself).')},
    'desuga': {'title': '〜ですが、〜',
               'reason': text('Sambung dua kalimat kontras dengan ですが (tetapi).',
                              'Join two contrasting clauses with ですが (but).')},
}, prev='paw-21')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('校', 'school', 'こう'),
    {**carrier('店', 'shop', 'みせ'),
     'example': {'jp': '店', 'kana': 'みせ', 'meaning': text('toko', 'shop')}},
    {'char': '男', 'word': 'man', 'jp': '男', 'reading': 'おとこ',
     'example': {'jp': '男の人', 'kana': 'おとこのひと', 'meaning': text('pria', 'man')}},
    {'char': '女', 'word': 'woman', 'jp': '女', 'reading': 'おんな',
     'example': {'jp': '女の人', 'kana': 'おんなのひと', 'meaning': text('wanita', 'woman')}},
]

WORK_SHOP = L('{self}は{shop}で{part-time}をします',
              'Saya kerja paruh waktu di toko.', 'I work part-time at a shop.', None)
WORK_COMPANY = L('{father}は{company}で{work-masu}', 'Ayah saya bekerja di perusahaan.',
                 'My father works at a company.', None)
BOSS_KIND = L('{boss}は{very}{kind-na}です', 'Direkturnya sangat ramah.', 'The company president is very kind.', None)
MANAGER_BUSY = L('{manager}は{every-day}{busy}です', 'Kepala tokonya sibuk setiap hari.',
                 'The shop manager is busy every day.', None)
OFFICE_WORKER_IS = L('{older-brother}は{office-worker}です', 'Kakak laki-laki saya karyawan perusahaan.',
                     'My older brother is an office worker.', None)
CUSTOMER_MANY = L('{shop}に{customer}が{many}{iru-masu}', 'Di toko ada banyak pelanggan.',
                  'There are many customers at the shop.', None)
NEIGHBOR_GRANDPA = L('{neighborhood}の{grandpa}と{grandma}は{kind-na}です', 'Kakek dan nenek di lingkungan sekitar ramah.',
                     'The grandpa and grandma in the neighborhood are kind.', None)
BABY_ADULT = L('{park}に{adult}と{baby}が{iru-masu}', 'Di taman ada orang dewasa dan bayi.',
               'There are adults and babies in the park.', None)

FRIEND_COOKING = L('{friend}は{cooking}が{skilled}です', 'Teman saya pandai memasak.',
                   'My friend is good at cooking.', 'jouzu')
FATHER_COOKING = L('{father}は{cooking}が{skilled}です', 'Ayah saya pandai memasak.',
                   'My father is good at cooking.', 'jouzu')
MANAGER_ENGLISH = L('{manager}は{english-lang}が{skilled}です', 'Kepala tokonya pandai bahasa Inggris.',
                    'The shop manager is good at English.', 'jouzu')
TEACHER_SONG = L('{teacher}は{song}が{very}{skilled}です', 'Guru sangat pandai menyanyi.',
                 'The teacher is very good at singing.', 'jouzu')
SELF_UNSKILLED = L('{self}は{tennis}が{unskilled}です', 'Saya kurang mahir bermain tenis.',
                   'I am poor at tennis.', 'jouzu')
SELF_MODEST = L('{self}は{japanese-lang}が{not-much}{skilled}じゃないです',
                'Bahasa Jepang saya belum begitu mahir.', 'I am not very good at Japanese yet.', 'jouzu')
HOBBY_MUSIC = L('{self}の{hobby}は{music}です', 'Hobi saya adalah musik.', 'My hobby is music.', None)
SING_SONG = L('{every-day}{song}を{sing-masu}', 'Saya bernyanyi setiap hari.', 'I sing songs every day.', None)

WORK_HARD_FUN = L('{work-n}は{tough-na}ですが、{fun-a}です', 'Pekerjaannya berat, tetapi menyenangkan.',
                  'The work is tough, but it is fun.', 'desuga')
SHOP_SMALL_BUSY = L('{this-n}{shop}は{small}ですが、{customer}が{many}{iru-masu}',
                    'Toko ini kecil, tetapi pelanggannya banyak.',
                    'This shop is small, but there are many customers.', 'desuga')
LIKE_BUT_UNSKILLED = L('{song}が{like-na}ですが、{unskilled}です',
                       'Saya suka menyanyi, tetapi kurang mahir.',
                       'I like songs, but I am not good at singing.', 'desuga')
TODAY_BUSY_TOMORROW = L('{today}は{busy}ですが、{tomorrow}は{free-time}です',
                        'Hari ini sibuk, tetapi besok senggang.',
                        'Today is busy, but tomorrow is free.', 'desuga')
NEAR_BUT_QUIET = L('{station}に{near-a}ですが、{quiet}です',
                   'Dekat dengan stasiun, tetapi tenang.',
                   'It is near the station, but quiet.', 'desuga')

GROUPS = {
    'work': ['company', 'office-worker', 'work-n', 'part-time'],
    'staff': ['work-v', 'work-masu', 'manager', 'boss', 'customer'],
    'people': ['adult', 'grandpa', 'grandma', 'baby', 'neighborhood'],
    'state': ['free-time', 'busy', 'kind-na'],
    'skill': ['skilled', 'unskilled', 'hobby', 'song', 'sing-v', 'sing-masu'],
}

PAW22 = P.build([
    step('one', 'Pekerjaan dan orang di tempat kerja', 'Work and people at work', [
        {'words': [*GROUPS['work'], *GROUPS['staff'], *GROUPS['people'], *GROUPS['state'],
                   'skilled', 'unskilled']},
        P.pattern('jouzu', 'Hal yang dikuasai pakai が: りょうりがじょうずです.',
                  'What you are good or poor at takes が: りょうりがじょうずです.',
                  FRIEND_COOKING, SELF_UNSKILLED),
        {'carrier': '校'},
        {'carrier': '店'},
    ], [
        understand('work-listen', 'listen', [WORK_COMPANY], [MANAGER_BUSY], [BOSS_KIND]),
        understand('work-read', 'read', [CUSTOMER_MANY], [OFFICE_WORKER_IS], [NEIGHBOR_GRANDPA]),
        understand('people-read', 'read', [BABY_ADULT], [BOSS_KIND], [CUSTOMER_MANY]),
        understand('jouzu-read-2', 'read', [FATHER_COOKING, MANAGER_ENGLISH],
                   [FATHER_COOKING, FRIEND_COOKING], [SELF_UNSKILLED, MANAGER_ENGLISH]),
        P.carrier('carrier-kou', 'school', ['school', 'company', 'shop']),
        P.carrier('carrier-mise', 'shop', ['shop', 'company', 'school']),
        P.write('work-guided', 'jouzu', '{father}は{cooking}が{skilled}です',
                'Bilang: “Ayah saya pandai memasak.”', 'Say: “My father is good at cooking.”'),
        P.write('manager-guided', 'jouzu', '{manager}は{english-lang}が{skilled}です',
                'Bilang: “Kepala tokonya pandai bahasa Inggris.”', 'Say: “The shop manager is good at English.”'),
        match('work-words', GROUPS['work']),
        match('staff-words', GROUPS['staff']),
        match('people-words', GROUPS['people']),
    ]),
    step('two', 'Bilang mahir dan kurang mahir', 'Say good at and poor at', [
        {'words': ['hobby', 'song', 'sing-v', 'sing-masu']},
        {'carrier': '男'},
        {'carrier': '女'},
    ], [
        understand('skill-listen', 'listen', [TEACHER_SONG], [FRIEND_COOKING], [SELF_MODEST]),
        understand('skill-read', 'read', [SELF_UNSKILLED], [HOBBY_MUSIC], [SING_SONG]),
        understand('skill-read-2', 'read', [SELF_MODEST, SING_SONG],
                   [SELF_MODEST, SELF_UNSKILLED], [TEACHER_SONG, SING_SONG]),
        P.carrier('carrier-otoko', 'man', ['man', 'woman', 'adult']),
        P.carrier('carrier-onna', 'woman', ['woman', 'man', 'adult']),
        P.write('jouzu-guided', 'jouzu', '{friend}は{cooking}が{skilled}です',
                'Bilang: “Teman saya pandai memasak.”', 'Say: “My friend is good at cooking.”'),
        P.write('heta-guided', 'jouzu', '[{self}は]{tennis}が{unskilled}です',
                'Bilang: “Saya kurang mahir bermain tenis.”', 'Say: “I am poor at tennis.”'),
        match('state-words', GROUPS['state']),
        match('skill-words', ['skilled', 'unskilled', 'hobby', 'song']),
        match('sing-words', ['sing-v', 'sing-masu', 'hobby']),
    ]),
    step('three', 'Sambungkan dengan "tetapi"', 'Connect with "but"', [
        P.pattern('desuga', 'Sambung dua kalimat kontras dengan ですが.',
                  'Link two contrasting clauses with ですが.', WORK_HARD_FUN, LIKE_BUT_UNSKILLED),
    ], [
        understand('but-listen', 'listen', [SHOP_SMALL_BUSY], [WORK_HARD_FUN], [TODAY_BUSY_TOMORROW]),
        understand('but-read', 'read', [NEAR_BUT_QUIET], [LIKE_BUT_UNSKILLED], [TODAY_BUSY_TOMORROW]),
        understand('but-read-2', 'read', [TODAY_BUSY_TOMORROW, WORK_HARD_FUN],
                   [TODAY_BUSY_TOMORROW, LIKE_BUT_UNSKILLED], [NEAR_BUT_QUIET, WORK_HARD_FUN]),
        P.write('but-guided', 'desuga', '{work-n}は{tough-na}ですが{fun-a}です',
                'Bilang: “Pekerjaannya berat, tetapi menyenangkan.”', 'Say: “The work is tough, but fun.”'),
        P.write('but-time', 'desuga', '{today}は{busy}ですが{tomorrow}は{free-time}です',
                'Bilang: “Hari ini sibuk, tetapi besok senggang.”', 'Say: “Today is busy, but tomorrow is free.”'),
    ]),
    step('four', 'Ace mampir ke tempat kerjamu', 'Ace drops by your workplace', [], [
        understand('mix-listen', 'listen', [SHOP_SMALL_BUSY], [SELF_MODEST], [NEIGHBOR_GRANDPA]),
        understand('mix-read', 'read', [LIKE_BUT_UNSKILLED], [TEACHER_SONG], [CUSTOMER_MANY]),
        P.write('jouzu-transfer', 'jouzu', '{teacher}は{song}が{very}{skilled}です',
                'Bilang: “Guru sangat pandai menyanyi.”', 'Say: “The teacher is very good at singing.”'),
        P.write('desuga-transfer', 'desuga', '{song}が{like-na}ですが{unskilled}です',
                'Bilang: “Saya suka menyanyi, tetapi kurang mahir.”', 'Say: “I like songs, but I am poor at singing.”'),
        P.write('modest-transfer', 'jouzu',
                [f'[{{self}}は]{{japanese-lang}}が[まだ]{{not-much}}{{skilled}}{end}'
                 for end in ('じゃないです', 'ではないです', 'じゃありません', 'ではありません')],
                'Bilang: “Bahasa Jepang saya belum begitu mahir.”', 'Say: “I am not very good at Japanese yet.”'),
    ]),
    step('palm', 'Ceritakan pekerjaan dan kemahiran', 'Talk about work and skills', [], [
        P.write('palm-jouzu', 'jouzu', '{older-brother}は{tennis}が{skilled}です',
                'Bilang: “Kakak laki-laki saya pandai bermain tenis.”', 'Say: “My older brother is good at tennis.”'),
        P.write('palm-desuga', 'desuga', '{this-n}{shop}は{small}ですが{customer}が{many}{iru-masu}',
                'Bilang: “Toko ini kecil, tetapi pelanggannya banyak.”',
                'Say: “This shop is small, but there are many customers.”'),
        P.write('palm-quiet', 'desuga', '{station}に{near-a}ですが{quiet}です',
                'Bilang: “Dekat dengan stasiun, tetapi tenang.”', 'Say: “It is near the station, but quiet.”'),
        understand('palm-listen', 'listen', [WORK_HARD_FUN, FRIEND_COOKING],
                   [SHOP_SMALL_BUSY, SELF_UNSKILLED], [NEAR_BUT_QUIET, TEACHER_SONG]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-jouzu', 'jouzu', '{friend}は{cooking}が{skilled}です',
                'Bilang: “Teman saya pandai memasak.”', 'Say: “My friend is good at cooking.”'),
        P.write('review-desuga', 'desuga', '{today}は{busy}ですが{tomorrow}は{free-time}です',
                'Bilang: “Hari ini sibuk, tetapi besok senggang.”', 'Say: “Today is busy, but tomorrow is free.”'),
        understand('review-listen', 'listen', [LIKE_BUT_UNSKILLED, SING_SONG],
                   [SHOP_SMALL_BUSY, MANAGER_BUSY], [WORK_HARD_FUN, WORK_COMPANY]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
