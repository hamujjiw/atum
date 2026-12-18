import paw15  # noqa: F401  kata Paw 15 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def dest(before, place, after):
    return [f'{before}{{{place}}}{p}{after}' for p in ('に', 'へ')]


WORDS = [
    word('movie', 'えいが', 'film', 'movie', '映画'),
    word('cinema', 'えいがかん', 'bioskop', 'cinema', '映画館'),
    word('music', 'おんがく', 'musik', 'music', '音楽'),
    word('sports', 'スポーツ', 'olahraga', 'sports'),
    word('tennis', 'テニス', 'tenis', 'tennis'),
    word('pool', 'プール', 'kolam renang', 'pool'),
    word('kissaten', 'きっさてん', 'kafe', 'coffee shop', '喫茶店'),
    word('restaurant', 'レストラン', 'restoran', 'restaurant'),
    word('together', 'いっしょ', 'bersama', 'together', '一緒'),
    word('swim-v', 'およぐ', 'berenang', 'to swim', '泳ぐ'),
    form('watch-masenka', 'みませんか', 'mau nonton?', 'want to watch?', '見ませんか'),
    form('do-masenka', 'しませんか', 'mau main?', 'want to play?'),
    form('drink-masenka', 'のみませんか', 'mau minum?', 'want to drink?', '飲みませんか'),
    form('swim-masenka', 'およぎませんか', 'mau berenang?', 'want to swim?', '泳ぎませんか'),
    form('play-masenka', 'あそびませんか', 'mau main bareng?', 'want to hang out?', '遊びませんか'),
    form('go-mashou', 'いきましょう', 'ayo pergi', "let's go", '行きましょう'),
    form('watch-mashou', 'みましょう', 'ayo nonton', "let's watch", '見ましょう'),
    form('eat-mashou', 'たべましょう', 'ayo makan', "let's eat", '食べましょう'),
    form('drink-mashou', 'のみましょう', 'ayo minum', "let's drink", '飲みましょう'),
    word('meet-v', 'あう', 'bertemu', 'to meet', '会う'),
    word('play-v', 'あそぶ', 'bermain', 'to play', '遊ぶ'),
    word('stroll-v', 'さんぽする', 'jalan-jalan', 'to take a walk', '散歩する'),
    word('buy-v', 'かう', 'membeli', 'to buy', '買う'),
    word('run-v', 'はしる', 'berlari', 'to run', '走る'),
    form('meet-mashou', 'あいましょう', 'ayo bertemu', "let's meet", '会いましょう'),
    form('run-mashou', 'はしりましょう', 'ayo lari', "let's run", '走りましょう'),
    form('stroll-mashou', 'さんぽしましょう', 'ayo jalan-jalan', "let's take a walk", '散歩しましょう'),
    form('meet-mashouka', 'あいましょうか', 'bertemu, yuk?', 'shall we meet?', '会いましょうか'),
    form('eat-mashouka', 'たべましょうか', 'makan, yuk?', 'shall we eat?', '食べましょうか'),
    form('buy-mashouka', 'かいましょうか', 'beli, yuk?', 'shall we buy?', '買いましょうか'),
    word('dochira', 'どちら', 'yang mana (dari dua)', 'which (of two)'),
    word('soredewa', 'それでは', 'kalau begitu (sopan)', 'well then'),
    word('jaa', 'じゃあ', 'kalau begitu', 'so then'),
    word('sweets', 'おかし', 'kue, camilan', 'sweets', 'お菓子'),
    word('other', 'ほか', 'yang lain', 'other', '他'),
    form('buy-masu', 'かいます', 'membeli (sopan)', 'buy (polite)', '買います'),
]

P = Paw(16, text('Ajak teman dan pilih opsi', 'Invite friends and pick options'), WORDS, [], {
    'masenka': {'title': 'Vませんか',
                'reason': text('Mengajak dengan sopan: ます jadi ませんか.', 'A polite invite: ます becomes ませんか.')},
    'mashou': {'title': 'Vましょう',
               'reason': text('Ayo: ます jadi ましょう.', "Let's: ます becomes ましょう.")},
    'mashouka': {'title': 'Vましょうか',
                 'reason': text('Menawarkan atau mengusulkan: ましょうか.', 'Offer or suggest: ましょうか.')},
    'ka': {'title': 'NかN',
           'reason': text('Atau pakai か di antara dua N.', 'Or: か between two nouns.')},
    'to-ya': {'title': 'NとN・NやN',
              'reason': text('と untuk daftar lengkap; や untuk contoh.', 'と for a full list; や for examples.')},
}, prev='paw-15')
L = P.line
CARRIERS = P.carriers
CARRIERS += [carrier('見', 'watch-v', 'み')]

MOVIE_INVITE = L('{together}に{movie}を{watch-masenka}', 'Apakah kamu mau nonton film bersama?', 'Want to watch a movie together?', 'masenka')
TENNIS_INVITE = L('{tomorrow}{tennis}を{do-masenka}', 'Apakah besok kamu mau main tenis?', 'Want to play tennis tomorrow?', 'masenka')
COFFEE_INVITE = L('{kissaten}で{coffee}を{drink-masenka}', 'Apakah kamu mau minum kopi di kafe?', 'Want to have coffee at a café?', 'masenka')
POOL_INVITE = L('{pool}で{swim-masenka}', 'Apakah kamu mau berenang di kolam renang?', 'Want to swim at the pool?', 'masenka')
PLAY_INVITE = L('{together}に{play-masenka}', 'Apakah kamu mau main bareng?', 'Want to hang out?', 'masenka')
SPORTS_INVITE = L('{tomorrow}{sports}を{do-masenka}', 'Apakah besok kamu mau berolahraga?',
                  'Want to play sports tomorrow?', 'masenka')
TOMORROW_MOVIE_INVITE = L('{tomorrow}{movie}を{watch-masenka}', 'Apakah besok kamu mau nonton film?',
                          'Want to watch a movie tomorrow?', 'masenka')
TEA_INVITE = L('{kissaten}で{tea}を{drink-masenka}', 'Apakah kamu mau minum teh di kafe?',
               'Want to have tea at a café?', 'masenka')
TOMORROW_COFFEE_INVITE = L('{tomorrow}{coffee}を{drink-masenka}', 'Apakah besok kamu mau minum kopi?',
                           'Want to have coffee tomorrow?', 'masenka')
TOMORROW_POOL_INVITE = L('{tomorrow}{pool}で{swim-masenka}', 'Apakah besok kamu mau berenang di kolam renang?',
                         'Want to swim at the pool tomorrow?', 'masenka')

GO_LETS = L('{go-mashou}', 'Ayo pergi.', "Let's go.", 'mashou')
WATCH_LETS = L('{movie}を{watch-mashou}', 'Ayo nonton film.', "Let's watch a movie.", 'mashou')
EAT_LETS = L('{together}に{eat-mashou}', 'Ayo makan bersama.', "Let's eat together.", 'mashou')
DRINK_LETS = L('{coffee}を{drink-mashou}', 'Ayo minum kopi.', "Let's have coffee.", 'mashou')
CINEMA_LETS = L('{cinema}に{go-mashou}', 'Ayo pergi ke bioskop.', "Let's go to the cinema.", 'mashou')
MEET_LETS = L('{soredewa}{station}で{meet-mashou}', 'Kalau begitu, ayo bertemu di stasiun.', "Well then, let's meet at the station.", 'mashou')
RUN_LETS = L('{jaa}{park}で{run-mashou}', 'Kalau begitu, ayo lari di taman.', "So let's run in the park.", 'mashou')
STROLL_LETS = L('{park}で{stroll-mashou}', 'Ayo jalan-jalan di taman.', "Let's take a walk in the park.", 'mashou')
TEA_LETS = L('{tea}を{drink-mashou}', 'Ayo minum teh.', "Let's have tea.", 'mashou')
TOGETHER_COFFEE_LETS = L('{together}に{coffee}を{drink-mashou}', 'Ayo minum kopi bersama.',
                         "Let's have coffee together.", 'mashou')
TOGETHER_WATCH_LETS = L('{together}に{movie}を{watch-mashou}', 'Ayo nonton film bersama.',
                        "Let's watch a movie together.", 'mashou')
RESTAURANT_LETS = L('{restaurant}に{go-mashou}', 'Ayo pergi ke restoran.', "Let's go to the restaurant.", 'mashou')
TOGETHER_RESTAURANT_LETS = L('{together}に{restaurant}に{go-mashou}', 'Ayo pergi ke restoran bersama.',
                             "Let's go to the restaurant together.", 'mashou')

MEET_SHALL = L('{station}で{meet-mashouka}', 'Bagaimana kalau bertemu di stasiun?', 'Shall we meet at the station?', 'mashouka')
ASK_TIME = L('{nanji}に{meet-mashouka}', 'Kita bertemu jam berapa?', 'What time shall we meet?', 'mashouka')
ASK_EAT = L('なにを{eat-mashouka}', 'Kita makan apa?', 'What shall we eat?', 'mashouka')
BUY_SHALL = L('{dochira}を{buy-mashouka}', 'Kita beli yang mana?', 'Which one shall we buy?', 'mashouka')

COFFEE_OR = L('{coffee}か{juice}を{drink-masu}', 'Saya minum kopi atau jus.', 'I drink coffee or juice.', 'ka')
MEET_OR = L('{restaurant}か{kissaten}で{meet-mashou}', 'Ayo bertemu di restoran atau kafe.',
            "Let's meet at a restaurant or a café.", 'ka')
PEOPLE_OR = L('{hitori}か{futari}です', 'Satu atau dua orang.', 'One or two people.', 'ka')
TEA_OR = L('{tea}か{coffee}を{drink-mashou}', 'Ayo minum teh atau kopi.', "Let's have tea or coffee.", 'ka')

BREAD_EGG = L('{bread}と{egg}を{eat-masu}', 'Saya makan roti dan telur.', 'I eat bread and eggs.', 'to-ya')
SWEETS_YA = L('{sweets}や{juice}を{buy-masu}', 'Saya beli kue, jus, dan lain-lain.', 'I buy sweets, juice and so on.', 'to-ya')
CINEMA_YA = L('{cinema}や{restaurant}に{go-masu}', 'Saya pergi ke bioskop, restoran, dan lain-lain.',
              'I go to cinemas, restaurants and so on.', 'to-ya')
ASK_OTHER = L('{other}になにを{buy-masu}か', 'Beli apa lagi?', 'What else are you buying?', None)
SAY_TO = L('{sweets}と{juice}です', 'Kue dan jus.', 'Sweets and juice.', 'to-ya')
SAY_YA = L('{bread}や{egg}です', 'Roti, telur, dan lain-lain.', 'Bread, eggs and so on.', 'to-ya')

GROUPS = {
    'fun': ['movie', 'music', 'sports', 'tennis'],
    'places': ['cinema', 'pool', 'kissaten', 'restaurant'],
    'invite': ['watch-masenka', 'drink-masenka', 'swim-masenka', 'play-masenka'],
    'lets': ['go-mashou', 'watch-mashou', 'eat-mashou', 'drink-mashou'],
    'verbs': ['meet-v', 'play-v', 'stroll-v', 'buy-v'],
    'move': ['swim-v', 'together', 'do-masenka'],
    'lets2': ['run-v', 'meet-mashou', 'run-mashou', 'stroll-mashou'],
    'shall': ['meet-mashouka', 'eat-mashouka', 'buy-mashouka'],
    'talk': ['dochira', 'soredewa', 'other'],
    'snack': ['sweets', 'jaa', 'buy-masu'],
}

PAW16 = P.build([
    step('one', 'Ajak teman', 'Invite a friend', [
        {'words': [*GROUPS['fun'], *GROUPS['places'], 'together', 'swim-v', 'do-masenka', *GROUPS['invite'],
                   *GROUPS['lets']]},
        P.pattern('masenka', 'ます jadi ませんか.', 'ます becomes ませんか.', MOVIE_INVITE, TENNIS_INVITE),
        P.pattern('mashou', 'ます jadi ましょう.', 'ます becomes ましょう.', WATCH_LETS, EAT_LETS),
        {'carrier': '見'},
    ], [
        understand('invite-listen', 'listen', [MOVIE_INVITE], [COFFEE_INVITE], [POOL_INVITE]),
        understand('invite-read', 'read', [PLAY_INVITE], [POOL_INVITE], [TENNIS_INVITE]),
        understand('lets-read', 'read', [CINEMA_LETS], [DRINK_LETS], [WATCH_LETS]),
        understand('invite-read-2', 'read', [TOMORROW_MOVIE_INVITE], [MOVIE_INVITE], [TENNIS_INVITE]),
        understand('invite-read-3', 'read', [COFFEE_INVITE], [TEA_INVITE], [TOMORROW_COFFEE_INVITE]),
        understand('invite-read-4', 'read', [POOL_INVITE], [TOMORROW_POOL_INVITE], [TENNIS_INVITE]),
        understand('invite-read-5', 'read', [TOMORROW_COFFEE_INVITE], [COFFEE_INVITE], [SPORTS_INVITE]),
        understand('lets-read-2', 'read', [DRINK_LETS], [TOGETHER_COFFEE_LETS], [TEA_LETS]),
        understand('lets-read-3', 'read', [TOGETHER_WATCH_LETS, TOGETHER_RESTAURANT_LETS],
                   [TOGETHER_WATCH_LETS, RESTAURANT_LETS], [WATCH_LETS, TOGETHER_RESTAURANT_LETS]),
        P.carrier('carrier-mi', 'watch-v', ['watch-v', 'movie', 'music']),
        P.write('masenka-guided', 'masenka', '{together}に{movie}を{watch-masenka}', 'Ajak teman nonton film bersama.',
                'Invite a friend to watch a movie together.'),
        P.write('mashou-guided', 'mashou', dest('', 'cinema', '{go-mashou}'), 'Bilang: “Ayo pergi ke bioskop.”',
                "Say: “Let's go to the cinema.”"),
        match('fun-words', GROUPS['fun']),
        match('place-words', GROUPS['places']),
        match('invite-words', GROUPS['invite']),
        match('lets-words', GROUPS['lets']),
        match('move-words', GROUPS['move']),
    ]),
    step('two', 'Tawarkan pilihan', 'Offer a choice', [
        {'words': [*GROUPS['verbs'], *GROUPS['lets2'], *GROUPS['shall'], 'dochira', 'soredewa', 'jaa']},
        P.pattern('mashouka', 'ます jadi ましょうか.', 'ます becomes ましょうか.', MEET_SHALL, ASK_EAT),
        P.pattern('ka', 'N + か + N.', 'N + か + N.', COFFEE_OR),
    ], [
        understand('shall-listen', 'listen', [ASK_TIME], [MEET_SHALL], [ASK_EAT]),
        understand('shall-read', 'read', [BUY_SHALL], [ASK_EAT], [MEET_SHALL]),
        understand('ka-read', 'read', [PEOPLE_OR], [TEA_OR], [COFFEE_OR]),
        understand('lets2-read', 'read', [MEET_LETS], [RUN_LETS], [STROLL_LETS]),
        P.write('mashouka-guided', 'mashouka', '{station}で{meet-mashouka}', 'Usulkan bertemu di stasiun.',
                'Suggest meeting at the station.'),
        P.write('ka-guided', 'ka', '[{self}は]{coffee}か{juice}を{drink-masu}', 'Bilang: “Saya minum kopi atau jus.”',
                'Say: “I drink coffee or juice.”'),
        match('verb-words', GROUPS['verbs']),
        match('lets2-words', GROUPS['lets2']),
        match('shall-words', GROUPS['shall']),
        match('talk-words', ['dochira', 'soredewa', 'jaa']),
    ]),
    step('three', 'Sebut daftar', 'List things', [
        {'words': ['sweets', 'other', 'buy-masu']},
        P.pattern('to-ya', 'と lengkap, や contoh.', 'と complete, や examples.', BREAD_EGG, SWEETS_YA),
    ], [
        understand('list-listen', 'listen', [ASK_OTHER, SAY_TO], [ASK_OTHER, SAY_YA], [ASK_EAT, SAY_TO]),
        understand('list-read', 'read', [CINEMA_YA], [SWEETS_YA], [BREAD_EGG]),
        P.write('to-guided', 'to-ya', '[{self}は]{bread}と{egg}を{eat-masu}', 'Bilang: “Saya makan roti dan telur.”',
                'Say: “I eat bread and eggs.”'),
        P.write('ya-guided', 'to-ya', '[{self}は]{sweets}や{juice}を{buy-masu}',
                'Bilang: “Saya beli kue, jus, dan lain-lain.”', 'Say: “I buy sweets, juice and so on.”'),
        match('snack-words', GROUPS['snack']),
        match('other-words', ['other', 'sweets', 'buy-v']),
    ]),
    step('four', 'Ajak dan pilih', 'Invite and choose', [], [
        understand('mix-listen', 'listen', [MEET_OR], [CINEMA_LETS], [SWEETS_YA]),
        understand('mix-read', 'read', [MEET_LETS], [MEET_SHALL], [MEET_OR]),
        P.write('masenka-transfer', 'masenka', '{kissaten}で{coffee}を{drink-masenka}', 'Ajak teman minum kopi di kafe.',
                'Invite a friend for coffee at a café.'),
        P.write('mashou-transfer', 'mashou', ['{soredewa}{station}で{meet-mashou}', '{jaa}{station}で{meet-mashou}'],
                'Bilang: “Kalau begitu, ayo bertemu di stasiun.”', "Say: “Well then, let's meet at the station.”"),
        P.write('ka-transfer', 'ka', '{hitori}か{futari}です', 'Bilang: “Satu atau dua orang.”', 'Say: “One or two people.”'),
    ]),
    step('palm', 'Ajak teman dan pilih opsi', 'Invite friends and pick options', [], [
        P.write('palm-masenka', 'masenka', '{tomorrow}{tennis}を{do-masenka}', 'Ajak teman main tenis besok.',
                'Invite a friend to play tennis tomorrow.'),
        P.write('palm-mashouka', 'mashouka', '{nanji}に{meet-mashouka}', 'Tanya mau bertemu jam berapa.',
                'Ask what time to meet.'),
        P.write('palm-ka', 'ka', '{restaurant}か{kissaten}で{meet-mashou}', 'Ajak bertemu di restoran atau kafe.',
                "Say let's meet at a restaurant or a café."),
        P.write('palm-mashou', 'mashou', '{park}で{stroll-mashou}', 'Ajak jalan-jalan di taman.',
                "Say let's take a walk in the park."),
        P.write('palm-to', 'to-ya', '[{self}は]{sweets}と{juice}を{buy-masu}', 'Bilang: “Saya beli kue dan jus.”',
                'Say: “I buy sweets and juice.”'),
        understand('palm-listen', 'listen', [ASK_OTHER, SAY_YA], [ASK_OTHER, SAY_TO], [ASK_EAT, SAY_TO]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-masenka', 'masenka', '{pool}で{swim-masenka}', 'Ajak teman berenang di kolam renang.',
                'Invite a friend to swim at the pool.'),
        P.write('review-mashouka', 'mashouka', ['なにを{eat-mashouka}', '何を{eat-mashouka}'], 'Tanya mau makan apa.', 'Ask what to eat.'),
        P.write('review-ya', 'to-ya', dest('[{self}は]{cinema}や', 'restaurant', '{go-masu}'),
                'Bilang: “Saya pergi ke bioskop, restoran, dan lain-lain.”', 'Say: “I go to cinemas, restaurants and so on.”'),
        P.write('review-mashou', 'mashou', '{together}に{eat-mashou}', 'Bilang: “Ayo makan bersama.”',
                "Say: “Let's eat together.”"),
        P.write('review-ka', 'ka', '{tea}か{coffee}を{drink-mashou}', 'Ajak minum teh atau kopi.',
                "Say let's have tea or coffee."),
        understand('review-listen', 'listen', [PLAY_INVITE, GO_LETS], [ASK_EAT, SAY_YA], [ASK_OTHER, SAY_TO]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
