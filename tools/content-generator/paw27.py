import paw26  # noqa: F401  kata Paw 26 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


WORDS = [
    word('many-a', 'おおい', 'banyak (jumlah)', 'many, numerous', '多い'),
    word('few-a', 'すくない', 'sedikit (jumlah)', 'few, scarce', '少ない'),
    word('wide-a', 'ひろい', 'luas', 'wide, spacious', '広い'),
    word('narrow-a', 'せまい', 'sempit', 'narrow, cramped', '狭い'),
    word('heavy-a', 'おもい', 'berat', 'heavy', '重い'),
    word('light-a', 'かるい', 'ringan', 'light (weight)', '軽い'),
    word('difficult-a', 'むずかしい', 'sulit, susah', 'difficult, hard', '難しい'),
    word('easy-a', 'やさしい', 'mudah', 'easy', '易しい'),
    word('bright-a', 'あかるい', 'terang, ceria', 'bright, cheerful', '明るい'),
    word('dark-a', 'くらい', 'gelap', 'dark', '暗い'),
    word('strong-a', 'つよい', 'kuat', 'strong', '強い'),
    word('weak-a', 'よわい', 'lemah', 'weak', '弱い'),
    word('price-n', 'ねだん', 'harga', 'price', '値段'),
    word('world-n', 'せかい', 'dunia', 'world', '世界'),
    word('yori', 'より', 'daripada', 'than'),
    word('hou', 'ほう', 'sisi, yang lebih ...', 'side, way (in comparison)', '方'),
    word('zutto', 'ずっと', 'jauh lebih ...', 'much more, by far'),
    word('compare-v', 'くらべる', 'membandingkan', 'to compare', '比べる'),
    word('equal-same', 'おなじくらい', 'kira-kira sama', 'about the same', '同じくらい'),
]

P = Paw(27, text('Bandingkan dua pilihan dan sebut yang paling', 'Compare two options and name the best'), WORDS, [], {
    'yori': {'title': 'AはBより〜です',
             'reason': text('Untuk membandingkan dua hal: AはBより + kata sifat + です (A lebih ... daripada B).',
                            'To compare two things: AはBより + adjective + です (A is more ... than B).')},
    'dochira': {'title': 'AとBとどちらが〜ですか・Aのほうが〜です',
                'reason': text('Tanya pilihan terbaik dari dua hal dengan どちらが; jawab dengan Aのほうが〜です.',
                               'Ask which of two is more ... with どちらが; answer with Aのほうが〜です.')},
    'ichiban': {'title': 'Grupのなかで〜がいちばん〜です',
                'reason': text('Untuk yang paling dari tiga atau lebih: Grupのなかで + Xがいちばん + kata sifat + です.',
                               'For the superlative among three or more: Groupのなかで + Xがいちばん + adjective + です.')},
}, prev='paw-26')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('多', 'many-a', 'おお'),
    carrier('少', 'few-a', 'すく'),
    carrier('赤', 'red-a', 'あか'),
    carrier('安', 'cheap', 'やす'),
]

SHINKANSEN_FAST = L('{shinkansen}は{bus}より{fast-a}です', 'Shinkansen lebih cepat daripada bus.',
                    'The shinkansen is faster than the bus.', 'yori')
BUS_CHEAP = L('{bus}は{taxi}より{zutto}{cheap}です', 'Bus jauh lebih murah daripada taksi.',
              'The bus is much cheaper than a taxi.', 'yori')
TOKYO_MANY = L('{tokyo}は{hiroshima}より{person}が{many-a}です', 'Tokyo lebih banyak orangnya daripada Hiroshima.',
               'Tokyo has more people than Hiroshima.', 'yori')
PARK_WIDE = L('{this-n}{park}は{that-n}{park}より{wide-a}です', 'Taman ini lebih luas daripada taman itu.',
              'This park is wider than that park.', 'yori')
ROOM_NARROW = L('{this-n}{room}は{narrow-a}ですが、{bright-a}です', 'Kamar ini sempit, tetapi terang.',
                'This room is small, but bright.', None)
BAG_HEAVY = L('{this-n}{bag}は{that-n}{bag}より{heavy-a}です', 'Tas ini lebih berat daripada tas itu.',
              'This bag is heavier than that bag.', 'yori')
BAG_LIGHT = L('{red-a}{bag}は{light-a}です', 'Tas merah itu ringan.',
              'The red bag is light.', None)
KANJI_HARD = L('{kanji-n}は{hiragana-n}より{difficult-a}です', 'Kanji lebih sulit daripada hiragana.',
               'Kanji is more difficult than hiragana.', 'yori')
HIRA_EASY = L('{hiragana-n}は{kanji-n}より{easy-a}です', 'Hiragana lebih mudah daripada kanji.',
              'Hiragana is easier than kanji.', 'yori')
NIGHT_DARK = L('{night}の{road}は{dark-a}です', 'Jalan pada malam hari gelap.',
               'The road at night is dark.', None)
WIND_STRONG = L('{today}は{wind}が{strong-a}です', 'Hari ini anginnya kencang.',
                'The wind is strong today.', None)
WIND_WEAK = L('{yesterday}より{wind}が{weak-a}です', 'Anginnya lebih pelan daripada kemarin.',
              'The wind is weaker than yesterday.', 'yori')
PRICE_COMPARE = L('{shop}の{price-n}を{compare-v}', 'Membandingkan harga toko.',
                  'Compare the shop prices.', None)
PRICE_SAME = L('{two}つの{price-n}は{equal-same}です', 'Harga keduanya kira-kira sama.',
               'The prices of the two are about the same.', None)
FEW_PEOPLE = L('{today}は{customer}が{few-a}です', 'Hari ini pelanggannya sedikit.',
               'There are few customers today.', None)

ASK_SEASON = L('{summer}と{winter}と{dochira}が{like-na}ですか', 'Antara musim panas dan musim dingin, mana yang lebih kamu suka?',
               'Between summer and winter, which do you like better?', 'dochira')
ANS_WINTER = L('{winter}の{hou}が{like-na}です', 'Saya lebih suka musim dingin.',
               'I like winter better.', 'dochira')
ASK_DRINK = L('{coffee}と{tea}と{dochira}が{like-na}ですか', 'Antara kopi dan teh, mana yang lebih kamu suka?',
              'Between coffee and tea, which do you prefer?', 'dochira')
ANS_TEA = L('{tea}の{hou}が{like-na}です', 'Saya lebih suka teh.',
            'I prefer tea.', 'dochira')
ASK_FAST = L('{train}と{bus}と{dochira}が{fast-a}ですか', 'Antara kereta dan bus, mana yang lebih cepat?',
             'Between the train and the bus, which is faster?', 'dochira')
ANS_TRAIN = L('{train}の{hou}が{zutto}{fast-a}です', 'Kereta jauh lebih cepat.',
              'The train is much faster.', 'dochira')

BEST_SEASON = L('{season}の{inside}で{spring}が{most}{like-na}です', 'Di antara semua musim, saya paling suka musim semi.',
                'Among the seasons, I like spring the most.', 'ichiban')
BEST_FOOD = L('{japan}の{cooking}の{inside}で{okonomiyaki}が{most}{delicious}です',
              'Di antara masakan Jepang, okonomiyaki paling enak.',
              'Among Japanese dishes, okonomiyaki is the tastiest.', 'ichiban')
BEST_WORLD = L('{world-n}の{inside}で{this-n}{scenery}が{most}{pretty}です',
               'Di seluruh dunia, pemandangan ini paling indah.',
               'In the whole world, this scenery is the prettiest.', 'ichiban')
ASK_BEST_SEASON = L('{season}の{inside}でいつが{most}{like-na}ですか', 'Di antara semua musim, kapan yang paling kamu suka?',
                    'Among the seasons, which time do you like most?', 'ichiban')
ANS_AUTUMN = L('{autumn}が{most}{like-na}です', 'Saya paling suka musim gugur.',
               'I like autumn the most.', 'ichiban')

GROUPS = {
    'amount': ['many-a', 'few-a', 'wide-a', 'narrow-a'],
    'weight': ['heavy-a', 'light-a', 'difficult-a', 'easy-a'],
    'sense': ['bright-a', 'dark-a', 'strong-a', 'weak-a'],
    'comp1': ['yori', 'hou', 'zutto', 'price-n'],
    'comp2': ['world-n', 'compare-v', 'equal-same'],
}

PAW27 = P.build([
    step('one', 'Membandingkan dua hal (より)', 'Comparing two things (より)', [
        {'words': [*GROUPS['amount'], *GROUPS['weight'], 'yori', 'zutto']},
        P.pattern('yori', 'Bandingkan dua hal: AはBより + kata sifat + です.',
                  'Compare two things: AはBより + adjective + です.', SHINKANSEN_FAST, KANJI_HARD),
        {'carrier': '多'},
        {'carrier': '少'},
        {'carrier': '赤'},
        {'carrier': '安'},
    ], [
        understand('yori-listen', 'listen', [SHINKANSEN_FAST], [BUS_CHEAP], [TOKYO_MANY]),
        understand('yori-read', 'read', [KANJI_HARD], [BUS_CHEAP], [PARK_WIDE]),
        understand('weight-read', 'read', [BAG_HEAVY], [BAG_LIGHT], [FEW_PEOPLE]),
        P.carrier('carrier-ooi', 'many-a', ['many-a', 'few-a', 'wide-a']),
        P.carrier('carrier-sukunai', 'few-a', ['few-a', 'many-a', 'narrow-a']),
        P.carrier('carrier-akai', 'red-a', ['red-a', 'white-a', 'blue-a']),
        P.carrier('carrier-yasui', 'cheap', ['cheap', 'expensive', 'heavy-a']),
        P.write('yori-speed-guided', 'yori', '{shinkansen}は{bus}{yori}{fast-a}です',
                'Bilang: “Shinkansen lebih cepat daripada bus.”', 'Say: “The shinkansen is faster than the bus.”'),
        P.write('yori-kanji-guided', 'yori', '{kanji-n}は{hiragana-n}{yori}{difficult-a}です',
                'Bilang: “Kanji lebih sulit daripada hiragana.”', 'Say: “Kanji is more difficult than hiragana.”'),
        match('amount-words', GROUPS['amount']),
        match('weight-words', GROUPS['weight']),
    ]),
    step('two', 'Memilih satu dari dua (どちら・ほう)', 'Choosing one of two (どちら・ほう)', [
        {'words': [*GROUPS['sense'], 'hou', 'price-n']},
        P.pattern('dochira', 'Tanya dua pilihan: AとBとどちらが〜ですか. Jawab: Aのほうが〜です.',
                  'Ask between two: AとBとどちらが〜ですか. Answer: Aのほうが〜です.', ASK_SEASON, ANS_WINTER),
    ], [
        understand('dochira-listen', 'listen', [ASK_SEASON, ANS_WINTER],
                   [ASK_DRINK, ANS_TEA], [ASK_FAST, ANS_TRAIN]),
        understand('dochira-read', 'read', [ROOM_NARROW], [NIGHT_DARK], [WIND_STRONG]),
        understand('wind-read', 'read', [WIND_WEAK], [BUS_CHEAP], [BAG_LIGHT]),
        P.write('dochira-ask-guided', 'dochira', '{coffee}と{tea}と{dochira}が{like-na}ですか',
                'Tanya antara kopi dan teh, mana yang lebih disukai.', 'Ask whether they prefer coffee or tea.'),
        P.write('dochira-ans-guided', 'dochira', '{tea}の{hou}が{like-na}です',
                'Jawab kamu lebih suka teh.', 'Answer that you prefer tea.'),
        match('sense-words', GROUPS['sense']),
        match('comp1-words', GROUPS['comp1']),
    ]),
    step('three', 'Menyebut yang paling (いちばん)', 'Naming the most (いちばん)', [
        {'words': list(GROUPS['comp2'])},
        P.pattern('ichiban', 'Yang paling dari grup: Grupのなかで + Xがいちばん + kata sifat + です.',
                  'Best in a group: Groupのなかで + Xがいちばん + adjective + です.', BEST_SEASON, BEST_FOOD),
    ], [
        understand('ichiban-listen', 'listen', [ASK_BEST_SEASON, ANS_AUTUMN],
                   [ASK_SEASON, ANS_WINTER], [BEST_SEASON]),
        understand('ichiban-read', 'read', [BEST_FOOD], [BEST_WORLD], [PRICE_COMPARE]),
        understand('same-read', 'read', [PRICE_SAME], [BEST_SEASON], [FEW_PEOPLE]),
        P.write('ichiban-season-guided', 'ichiban', '{season}の{inside}で{spring}が{most}{like-na}です',
                'Bilang: “Di antara semua musim, saya paling suka musim semi.”',
                'Say: “Among the seasons, I like spring the most.”'),
        P.write('ichiban-world-guided', 'ichiban', '{world-n}の{inside}で{this-n}{scenery}が{most}{pretty}です',
                'Bilang: “Di seluruh dunia, pemandangan ini paling indah.”',
                'Say: “In the whole world, this scenery is the prettiest.”'),
        match('comp2-words', GROUPS['comp2']),
    ]),
    step('four', 'Memilih tujuan akhir pekan', 'Picking a weekend destination', [], [
        understand('mix-listen', 'listen', [ASK_FAST, ANS_TRAIN],
                   [ASK_DRINK, ANS_TEA], [TOKYO_MANY]),
        understand('mix-read', 'read', [BUS_CHEAP], [BEST_FOOD], [HIRA_EASY]),
        P.write('yori-transfer', 'yori', '{tokyo}は{hiroshima}{yori}{person}が{many-a}です',
                'Bilang: “Tokyo lebih banyak orangnya daripada Hiroshima.”',
                'Say: “Tokyo has more people than Hiroshima.”'),
        P.write('dochira-transfer', 'dochira', '{train}の{hou}が{zutto}{fast-a}です',
                'Bilang: “Kereta jauh lebih cepat.”', 'Say: “The train is much faster.”'),
        P.write('ichiban-transfer', 'ichiban', '{japan}の{cooking}の{inside}で{okonomiyaki}が{most}{delicious}です',
                'Bilang: “Di antara masakan Jepang, okonomiyaki paling enak.”',
                'Say: “Among Japanese dishes, okonomiyaki is the tastiest.”'),
    ]),
    step('palm', 'Bandingkan dua pilihan dan sebut yang paling', 'Compare two options and name the best', [], [
        P.write('palm-yori', 'yori', '{this-n}{park}は{that-n}{park}{yori}{wide-a}です',
                'Bilang: “Taman ini lebih luas daripada taman itu.”', 'Say: “This park is wider than that park.”'),
        P.write('palm-dochira', 'dochira', '{winter}の{hou}が{like-na}です',
                'Bilang: “Saya lebih suka musim dingin.”', 'Say: “I like winter better.”'),
        P.write('palm-ichiban', 'ichiban', '{autumn}が{most}{like-na}です',
                'Bilang: “Saya paling suka musim gugur.”', 'Say: “I like autumn the most.”'),
        understand('palm-listen', 'listen', [ASK_DRINK, ANS_TEA],
                   [ASK_SEASON, ANS_WINTER], [SHINKANSEN_FAST]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-yori', 'yori', '{bus}は{taxi}{yori}{zutto}{cheap}です',
                'Bilang: “Bus jauh lebih murah daripada taksi.”', 'Say: “The bus is much cheaper than a taxi.”'),
        P.write('review-dochira', 'dochira', '{train}と{bus}と{dochira}が{fast-a}ですか',
                'Tanya antara kereta dan bus, mana yang lebih cepat.', 'Ask whether the train or the bus is faster.'),
        P.write('review-ichiban', 'ichiban', '{season}の{inside}で{spring}が{most}{like-na}です',
                'Bilang: “Di antara semua musim, saya paling suka musim semi.”',
                'Say: “Among the seasons, I like spring the most.”'),
        understand('review-listen', 'listen', [ASK_BEST_SEASON, ANS_AUTUMN],
                   [ASK_FAST, ANS_TRAIN], [BAG_HEAVY]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
