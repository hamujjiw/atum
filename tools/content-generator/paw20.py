import paw19  # noqa: F401  kata Paw 19 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('eye', 'め', 'mata', 'eye', '目'),
    word('ear', 'みみ', 'telinga', 'ear', '耳'),
    word('face', 'かお', 'wajah', 'face', '顔'),
    word('head', 'あたま', 'kepala', 'head', '頭'),
    word('foot', 'あし', 'kaki', 'foot, leg', '足'),
    word('body', 'からだ', 'tubuh, badan', 'body', '体'),
    word('throat', 'のど', 'tenggorokan', 'throat', '喉'),
    word('stomach', 'おなか', 'perut', 'stomach', 'お腹'),
    word('fever', 'ねつ', 'demam', 'fever', '熱'),
    word('medicine', 'くすり', 'obat', 'medicine', '薬'),
    word('illness', 'びょうき', 'sakit (penyakit)', 'illness', '病気'),
    word('painful', 'いたい', 'sakit, nyeri', 'painful, sore', '痛い'),
    word('tough-na', 'たいへん', 'berat, repot', 'hard, tough', '大変'),
    word('all-right', 'だいじょうぶ', 'tidak apa-apa', 'all right, okay', '大丈夫'),
    word('sleepy', 'ねむい', 'mengantuk', 'sleepy', '眠い'),
    word('tire-v', 'つかれる', 'lelah', 'to get tired', '疲れる'),
    form('tired-mashita', 'つかれました', 'lelah (sudah)', 'got tired', '疲れました'),
    word('pharmacy', 'くすりや', 'apotek', 'pharmacy', '薬屋'),
    word('what-happened', 'どうしましたか', 'ada apa?, sakit apa?', 'what happened?'),
    word('take-care', 'おだいじに', 'semoga lekas sembuh', 'take care, get well soon', 'お大事に'),
    word('be-careful', 'きをつける', 'berhati-hati', 'to be careful', '気をつける'),
    form('hot-past', 'あつかったです', 'panas (lampau)', 'was hot', '暑かったです'),
    form('fun-past', 'たのしかったです', 'menyenangkan (lampau)', 'was fun', '楽しかったです'),
    form('good-past', 'よかったです', 'bagus (lampau)', 'was good', '良かったです'),
    form('tasty-past', 'おいしかったです', 'enak (lampau)', 'was tasty', '美味しかったです'),
    form('not-cold-past', 'さむくなかったです', 'tidak dingin (lampau)', 'was not cold', '寒くなかったです'),
    form('not-fun-past', 'たのしくなかったです', 'tidak menyenangkan (lampau)', 'was not fun', '楽しくなかったです'),
    form('cheap-kute', 'やすくて', 'murah dan ...', 'cheap and ...', '安くて'),
    form('big-kute', 'おおきくて', 'besar dan ...', 'big and ...', '大きくて'),
    form('hot-kute', 'あつくて', 'panas dan ...', 'hot and ...', '暑くて'),
]

P = Paw(20, text('Ceritakan keadaan badan dan perasaan', 'Describe how your body and mind feel'), WORDS, [], {
    'itai': {'title': '〜がいたいです・どうしましたか',
             'reason': text('Sebut bagian tubuh + がいたいです; tanya kondisi dengan どうしましたか.',
                            'Name the body part + がいたいです; ask what is wrong with どうしましたか.')},
    'i-past': {'title': 'いAかったです・いAくなかったです',
               'reason': text('Lampau sifat い: ganti い jadi かったです / くなかったです (いい→よかったです).',
                              'Past い-adj: replace い with かったです / くなかったです (いい→よかったです).')},
    'adj-link': {'title': 'いAくて〜・なAで〜',
                 'reason': text('Sambung sifat い pakai くて (やすくて); sifat な pakai で (しずかで).',
                                'Link い-adj with くて (やすくて); link な-adj with で (しずかで).')},
}, prev='paw-19')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('目', 'eye', 'め'),
     'example': {'jp': '目', 'kana': 'め', 'meaning': text('mata', 'eye')}},
]

HEAD_HURTS = L('{head}が{painful}です', 'Kepala saya sakit.', 'My head hurts.', 'itai')
THROAT_HURTS = L('{throat}が{painful}です', 'Tenggorokan saya sakit.', 'My throat hurts.', 'itai')
STOMACH_HURTS = L('{stomach}が{painful}です', 'Perut saya sakit.', 'My stomach hurts.', 'itai')
EYE_HURTS = L('{eye}が{painful}です', 'Mata saya sakit.', 'My eye hurts.', 'itai')
FOOT_HURTS = L('{foot}が{painful}です', 'Kaki saya sakit.', 'My foot hurts.', 'itai')
EAR_HURTS = L('{ear}が{painful}です', 'Telinga saya sakit.', 'My ear hurts.', 'itai')
BODY_HURTS = L('{body}が{painful}です', 'Badan saya sakit.', 'My body hurts.', 'itai')
TODAY_HEAD = L('{today}は{head}が{painful}です', 'Hari ini kepala saya sakit.', 'My head hurts today.', 'itai')
TODAY_THROAT = L('{today}は{throat}が{painful}です', 'Hari ini tenggorokan saya sakit.',
                 'My throat hurts today.', 'itai')
TODAY_STOMACH = L('{today}は{stomach}が{painful}です', 'Hari ini perut saya sakit.',
                  'My stomach hurts today.', 'itai')
TODAY_EYE = L('{today}は{eye}が{painful}です', 'Hari ini mata saya sakit.', 'My eye hurts today.', 'itai')
HAVE_FEVER = L('{fever}が{aru-masu}', 'Saya demam.', 'I have a fever.', None)
DRINK_MED = L('{medicine}を{drink-masu}', 'Saya minum obat.', 'I take medicine.', None)
BUY_MED = L('{pharmacy}で{medicine}を{buy-mashita}', 'Saya membeli obat di apotek.',
            'I bought medicine at the pharmacy.', None)
ASK_WRONG = L('{what-happened}', 'Ada apa? Sakit apa?', 'What happened?', 'itai')
SAY_TAKE_CARE = L('{take-care}', 'Semoga lekas sembuh.', 'Get well soon.', 'itai')
VERY_TIRED = L('{today}は{very}{tired-mashita}', 'Hari ini saya sangat lelah.', 'Today I got very tired.', None)
IM_OKAY = L('{all-right}です', 'Tidak apa-apa.', "I'm all right.", None)

YEST_HOT = L('{yesterday}は{hot-past}', 'Kemarin panas.', 'Yesterday was hot.', 'i-past')
TRIP_FUN = L('{travel}は{very}{fun-past}', 'Perjalanannya sangat menyenangkan.', 'The trip was very fun.', 'i-past')
OKONOMI_TASTY = L('{okonomiyaki}は{tasty-past}', 'Okonomiyakinya enak.', 'The okonomiyaki was tasty.', 'i-past')
TENKI_GOOD = L('{yesterday}の{tenki}は{good-past}', 'Cuaca kemarin bagus.', "Yesterday's weather was good.", 'i-past')
YEST_NOT_COLD = L('{yesterday}は{not-cold-past}', 'Kemarin tidak dingin.', 'Yesterday was not cold.', 'i-past')
MOVIE_NOT_FUN = L('{movie}は{not-fun-past}', 'Filmnya tidak menyenangkan.', 'The movie was not fun.', 'i-past')
BODY_SLEEPY = L('{body}が{tired-mashita}から、{sleepy}です', 'Karena badan lelah, saya mengantuk.',
                'Because my body is tired, I am sleepy.', None)

CHEAP_TASTY = L('{this-n}{okonomiyaki}は{cheap-kute}{delicious}です', 'Okonomiyaki ini murah dan enak.',
                'This okonomiyaki is cheap and tasty.', 'adj-link')
BIG_PRETTY = L('{that-n}{park}は{big-kute}{pretty}です', 'Taman itu besar dan cantik.',
               'That park is big and pretty.', 'adj-link')
QUIET_PRETTY = L('{this-n}{room}は{quiet}で{pretty}です', 'Kamar ini tenang dan bersih.',
                 'This room is quiet and clean.', 'adj-link')
FAMOUS_LIVELY = L('{that-n}{town}は{famous}で{lively}です', 'Kota itu terkenal dan ramai.',
                  'That town is famous and lively.', 'adj-link')
HOT_TOUGH = L('{today}は{hot-kute}{tough-na}です', 'Hari ini panas dan melelahkan.',
              'Today is hot and tough.', 'adj-link')
HEAD_AND_FEVER = L('{head}が{painful}です。{fever}も{aru-masu}', 'Kepala saya sakit. Saya juga demam.',
                   'My head hurts. I also have a fever.', 'itai')

GROUPS = {
    'head': ['eye', 'ear', 'face', 'head'],
    'body': ['foot', 'body', 'throat', 'stomach'],
    'sick': ['fever', 'medicine', 'illness', 'painful', 'pharmacy'],
    'feel': ['tough-na', 'all-right', 'sleepy', 'tire-v', 'tired-mashita'],
    'care': ['what-happened', 'take-care', 'be-careful'],
    'past': ['hot-past', 'fun-past', 'good-past', 'tasty-past'],
    'past-neg': ['not-cold-past', 'not-fun-past', 'cheap-kute', 'big-kute', 'hot-kute'],
}

PAW20 = P.build([
    step('one', 'Bagian tubuh dan rasa sakit', 'Body parts and pain', [
        {'words': [*GROUPS['head'], *GROUPS['body'], *GROUPS['sick']]},
        P.pattern('itai', 'Bagian tubuh + がいたいです; tanya dengan どうしましたか.',
                  'Body part + がいたいです; ask with どうしましたか.', HEAD_HURTS, THROAT_HURTS),
        {'carrier': '目'},
    ], [
        understand('itai-listen', 'listen', [STOMACH_HURTS], [HEAD_HURTS], [THROAT_HURTS]),
        understand('itai-read', 'read', [EYE_HURTS], [FOOT_HURTS], [HAVE_FEVER]),
        understand('med-read', 'read', [BUY_MED], [DRINK_MED], [HAVE_FEVER]),
        understand('itai-read-2', 'read', [ASK_WRONG, HAVE_FEVER],
                   [ASK_WRONG, HEAD_HURTS], [THROAT_HURTS, HAVE_FEVER]),
        understand('itai-read-3', 'read', [EAR_HURTS, BODY_HURTS],
                   [EAR_HURTS, FOOT_HURTS], [HEAD_HURTS, BODY_HURTS]),
        understand('itai-read-4', 'read', [TODAY_HEAD, TODAY_THROAT],
                   [TODAY_HEAD, TODAY_STOMACH], [HEAD_HURTS, TODAY_THROAT]),
        understand('itai-read-5', 'read', [TODAY_STOMACH, TODAY_EYE],
                   [TODAY_STOMACH, TODAY_HEAD], [EYE_HURTS, TODAY_EYE]),
        P.carrier('carrier-me', 'eye', ['eye', 'ear', 'face']),
        P.write('itai-guided', 'itai', '{head}が{painful}です',
                'Bilang: “Kepala saya sakit.”', 'Say: “My head hurts.”'),
        P.write('fever-guided', 'itai', '{foot}が{painful}です',
                'Bilang: “Kaki saya sakit.”', 'Say: “My foot hurts.”'),
        match('head-words', GROUPS['head']),
        match('body-words', GROUPS['body']),
        match('sick-words', GROUPS['sick']),
    ]),
    step('two', 'Ceritakan kesan yang lalu', 'Tell how things were', [
        {'words': [*GROUPS['feel'], *GROUPS['past'], 'not-cold-past', 'not-fun-past']},
        P.pattern('i-past', 'いA → かったです / くなかったです (いい → よかったです).',
                  'い-adj → かったです / くなかったです (いい → よかったです).',
                  YEST_HOT, YEST_NOT_COLD),
    ], [
        understand('past-listen', 'listen', [TRIP_FUN], [OKONOMI_TASTY], [TENKI_GOOD]),
        understand('past-read', 'read', [YEST_NOT_COLD], [MOVIE_NOT_FUN], [YEST_HOT]),
        understand('tired-read', 'read', [VERY_TIRED], [BODY_SLEEPY], [IM_OKAY]),
        P.write('past-guided', 'i-past', '{yesterday}は{hot-past}',
                'Bilang: “Kemarin panas.”', 'Say: “Yesterday was hot.”'),
        P.write('past-good', 'i-past', '{yesterday}の{tenki}は{good-past}',
                'Bilang: “Cuaca kemarin bagus.”', "Say: “Yesterday's weather was good.”"),
        P.write('past-neg-guided', 'i-past',
                ['{yesterday}は{not-cold-past}', '{yesterday}はさむくありませんでした', '{yesterday}は寒くありませんでした'],
                'Bilang: “Kemarin tidak dingin.”', 'Say: “Yesterday was not cold.”'),
        match('feel-words', GROUPS['feel']),
        match('past-words', GROUPS['past']),
    ]),
    step('three', 'Gabungkan dua ciri', 'Combine two traits', [
        {'words': [*GROUPS['care'], 'cheap-kute', 'big-kute', 'hot-kute']},
        P.pattern('adj-link', 'いA pakai くて (やすくて); なA pakai で (しずかで).',
                  'い-adj uses くて (やすくて); な-adj uses で (しずかで).',
                  CHEAP_TASTY, QUIET_PRETTY),
    ], [
        understand('link-listen', 'listen', [ASK_WRONG, HEAD_HURTS], [ASK_WRONG, THROAT_HURTS], [IM_OKAY]),
        understand('link-read', 'read', [BIG_PRETTY], [FAMOUS_LIVELY], [HOT_TOUGH]),
        P.write('link-i-guided', 'adj-link', '{this-n}{okonomiyaki}は{cheap-kute}{delicious}です',
                'Bilang: “Okonomiyaki ini murah dan enak.”', 'Say: “This okonomiyaki is cheap and tasty.”'),
        P.write('link-na-guided', 'adj-link', '{this-n}{room}は{quiet}で{pretty}です',
                'Bilang: “Kamar ini tenang dan bersih.”', 'Say: “This room is quiet and clean.”'),
        match('care-words', GROUPS['care']),
        match('past-neg-words', GROUPS['past-neg']),
    ]),
    step('four', 'Miko menengok saat masuk angin', 'Miko visits when you catch a cold', [], [
        understand('mix-listen', 'listen', [ASK_WRONG, THROAT_HURTS, SAY_TAKE_CARE],
                   [ASK_WRONG, IM_OKAY], [VERY_TIRED, SAY_TAKE_CARE]),
        understand('mix-read', 'read', [FAMOUS_LIVELY], [HOT_TOUGH], [BUY_MED]),
        P.write('itai-transfer', 'itai', '{throat}が{painful}です',
                'Bilang: “Tenggorokan saya sakit.”', 'Say: “My throat hurts.”'),
        P.write('past-transfer', 'i-past', '{okonomiyaki}は{tasty-past}',
                'Bilang: “Okonomiyakinya enak (lampau).”', 'Say: “The okonomiyaki was tasty.”'),
        P.write('link-transfer', 'adj-link', '{that-n}{park}は{big-kute}{pretty}です',
                'Bilang: “Taman itu besar dan cantik.”', 'Say: “That park is big and pretty.”'),
    ]),
    step('palm', 'Ceritakan keadaan badan dan perasaan', 'Describe how your body and mind feel', [], [
        P.write('palm-itai', 'itai', '{stomach}が{painful}です',
                'Bilang: “Perut saya sakit.”', 'Say: “My stomach hurts.”'),
        P.write('palm-past', 'i-past', '{travel}は{very}{fun-past}',
                'Bilang: “Perjalanannya sangat menyenangkan.”', 'Say: “The trip was very fun.”'),
        P.write('palm-link', 'adj-link', '{that-n}{town}は{famous}で{lively}です',
                'Bilang: “Kota itu terkenal dan ramai.”', 'Say: “That town is famous and lively.”'),
        understand('palm-listen', 'listen', [ASK_WRONG, HEAD_HURTS],
                   [ASK_WRONG, THROAT_HURTS], [ASK_WRONG, IM_OKAY]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-itai', 'itai', '{foot}が{painful}です',
                'Bilang: “Kaki saya sakit.”', 'Say: “My foot hurts.”'),
        P.write('review-past', 'i-past', '{movie}は{not-fun-past}',
                'Bilang: “Filmnya tidak menyenangkan.”', 'Say: “The movie was not fun.”'),
        P.write('review-link', 'adj-link', '{today}は{hot-kute}{tough-na}です',
                'Bilang: “Hari ini panas dan melelahkan.”', 'Say: “Today is hot and tough.”'),
        understand('review-listen', 'listen', [ASK_WRONG, STOMACH_HURTS], [ASK_WRONG, EYE_HURTS], [BODY_SLEEPY]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
