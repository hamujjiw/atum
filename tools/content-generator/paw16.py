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
    'to-ya': {'title': 'NとN、NやN',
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
TEA_INVITE = L('{kissaten}で{tea}を{drink-masenka}', 'Apakah kamu mau minum teh di kafe?',
               'Want to have tea at a café?', 'masenka')

TONIGHT_MOVIE_INVITE = L('{tonight}{movie}を{watch-masenka}', 'Apakah malam ini kamu mau nonton film?',
                         'Want to watch a movie tonight?', 'masenka')
JUICE_INVITE = L('{kissaten}で{juice}を{drink-masenka}', 'Apakah kamu mau minum jus di kafe?',
                 'Want to have juice at a café?', 'masenka')
SUNDAY_POOL_INVITE = L('{sun}に{pool}で{swim-masenka}', 'Apakah hari Minggu kamu mau berenang di kolam renang?',
                       'Want to swim at the pool on Sunday?', 'masenka')
SATURDAY_POOL_INVITE = L('{sat}に{pool}で{swim-masenka}', 'Apakah hari Sabtu kamu mau berenang di kolam renang?',
                         'Want to swim at the pool on Saturday?', 'masenka')
PARK_PLAY_INVITE = L('{park}で{play-masenka}', 'Apakah kamu mau main di taman?', 'Want to hang out in the park?', 'masenka')
HOME_PLAY_INVITE = L('{house}で{play-masenka}', 'Apakah kamu mau main di rumah?', 'Want to hang out at home?', 'masenka')
NEXTWEEK_PLAY_INVITE = L('{next-week}{play-masenka}', 'Apakah minggu depan kamu mau main?',
                         'Want to hang out next week?', 'masenka')
FRIDAY_TENNIS_INVITE = L('{fri}に{tennis}を{do-masenka}', 'Apakah hari Jumat kamu mau main tenis?',
                         'Want to play tennis on Friday?', 'masenka')
PARK_TENNIS_INVITE = L('{park}で{tennis}を{do-masenka}', 'Apakah kamu mau main tenis di taman?',
                       'Want to play tennis in the park?', 'masenka')

GO_LETS = L('{go-mashou}', 'Ayo pergi.', "Let's go.", 'mashou')
WATCH_LETS = L('{movie}を{watch-mashou}', 'Ayo nonton film.', "Let's watch a movie.", 'mashou')
EAT_LETS = L('{together}に{eat-mashou}', 'Ayo makan bersama.', "Let's eat together.", 'mashou')
DRINK_LETS = L('{coffee}を{drink-mashou}', 'Ayo minum kopi.', "Let's have coffee.", 'mashou')
CINEMA_LETS = L('{cinema}に{go-mashou}', 'Ayo pergi ke bioskop.', "Let's go to the cinema.", 'mashou')
MEET_LETS = L('{soredewa}{station}で{meet-mashou}', 'Kalau begitu, ayo bertemu di stasiun.', "Well then, let's meet at the station.", 'mashou')
RUN_LETS = L('{jaa}{park}で{run-mashou}', 'Kalau begitu, ayo lari di taman.', "So let's run in the park.", 'mashou')
STROLL_LETS = L('{park}で{stroll-mashou}', 'Ayo jalan-jalan di taman.', "Let's take a walk in the park.", 'mashou')
TOGETHER_WATCH_LETS = L('{together}に{movie}を{watch-mashou}', 'Ayo nonton film bersama.',
                        "Let's watch a movie together.", 'mashou')
RESTAURANT_LETS = L('{restaurant}に{go-mashou}', 'Ayo pergi ke restoran.', "Let's go to the restaurant.", 'mashou')

RAMEN_LETS = L('{ramen}を{eat-mashou}', 'Ayo makan ramen.', "Let's eat ramen.", 'mashou')
FISH_LETS = L('{fish}を{eat-mashou}', 'Ayo makan ikan.', "Let's eat fish.", 'mashou')
BUS_LETS = L('{bus}で{go-mashou}', 'Ayo pergi naik bus.', "Let's go by bus.", 'mashou')
TAXI_LETS = L('{taxi}で{go-mashou}', 'Ayo pergi naik taksi.', "Let's go by taxi.", 'mashou')
LIBRARY_LETS = L('{library}に{go-mashou}', 'Ayo pergi ke perpustakaan.', "Let's go to the library.", 'mashou')
DEPARTMENT_LETS = L('{department}に{go-mashou}', 'Ayo pergi ke toserba.', "Let's go to the department store.", 'mashou')
TOGETHER_LUNCH_LETS = L('{together}に{lunch}を{eat-mashou}', 'Ayo makan siang bersama.', "Let's have lunch together.",
                        'mashou')
TOGETHER_DINNER_LETS = L('{together}に{dinner}を{eat-mashou}', 'Ayo makan malam bersama.', "Let's have dinner together.",
                         'mashou')
TOGETHER_TV_LETS = L('{together}に{tv}を{watch-mashou}', 'Ayo menonton TV bersama.', "Let's watch TV together.", 'mashou')
FRONT_MEET = L('{station}の{front}で{meet-mashou}', 'Ayo bertemu di depan stasiun.', "Let's meet in front of the station.",
               'mashou')
DEPT_FRONT_MEET = L('{department}の{front}で{meet-mashou}', 'Ayo bertemu di depan toserba.',
                    "Let's meet in front of the department store.", 'mashou')

PARK_SHALL = L('{park}で{meet-mashouka}', 'Bagaimana kalau bertemu di taman?', 'Shall we meet in the park?', 'mashouka')
LIBRARY_SHALL = L('{library}で{meet-mashouka}', 'Bagaimana kalau bertemu di perpustakaan?', 'Shall we meet at the library?',
                  'mashouka')
BENTO_SHALL = L('{bento}を{buy-mashouka}', 'Bagaimana kalau kita beli bekal?', 'Shall we buy boxed lunches?', 'mashouka')
TICKET_SHALL = L('{ticket}を{buy-mashouka}', 'Bagaimana kalau kita beli tiket?', 'Shall we buy tickets?', 'mashouka')
FISH_SHALL = L('{fish}を{eat-mashouka}', 'Bagaimana kalau kita makan ikan?', 'Shall we eat fish?', 'mashouka')
RAMEN_SHALL = L('{ramen}を{eat-mashouka}', 'Bagaimana kalau kita makan ramen?', 'Shall we eat ramen?', 'mashouka')

MEET_SHALL = L('{station}で{meet-mashouka}', 'Bagaimana kalau bertemu di stasiun?', 'Shall we meet at the station?', 'mashouka')
ASK_TIME = L('{nanji}に{meet-mashouka}', 'Kita bertemu jam berapa?', 'What time shall we meet?', 'mashouka')
ASK_EAT = L('なにを{eat-mashouka}', 'Kita makan apa?', 'What shall we eat?', 'mashouka')
BUY_SHALL = L('{dochira}を{buy-mashouka}', 'Kita beli yang mana?', 'Which one shall we buy?', 'mashouka')

COFFEE_OR = L('{coffee}か{juice}を{drink-masu}', 'Saya minum kopi atau jus.', 'I drink coffee or juice.', 'ka')
MEET_OR = L('{restaurant}か{kissaten}で{meet-mashou}', 'Ayo bertemu di restoran atau kafe.',
            "Let's meet at a restaurant or a café.", 'ka')
PEOPLE_OR = L('{hitori}か{futari}です', 'Satu atau dua orang.', 'One or two people.', 'ka')
TEA_OR = L('{tea}か{coffee}を{drink-mashou}', 'Ayo minum teh atau kopi.', "Let's have tea or coffee.", 'ka')

APPLE_OR = L('{apple}か{banana}を{eat-masu}', 'Saya makan apel atau pisang.', "I'll eat an apple or a banana.", 'ka')
BUS_OR = L('{bus}か{train}で{go-masu}', 'Saya pergi naik bus atau kereta.', "I'll go by bus or train.", 'ka')
TAXI_OR = L('{bus}か{taxi}で{go-masu}', 'Saya pergi naik bus atau taksi.', "I'll go by bus or taxi.", 'ka')
CAR_OR = L('{car}か{train}で{go-masu}', 'Saya pergi naik mobil atau kereta.', "I'll go by car or train.", 'ka')
WEEKEND_OR = L('{sat}か{sun}に{meet-mashou}', 'Ayo bertemu hari Sabtu atau Minggu.', "Let's meet on Saturday or Sunday.",
               'ka')
FRIDAY_OR = L('{fri}か{sat}に{meet-mashou}', 'Ayo bertemu hari Jumat atau Sabtu.', "Let's meet on Friday or Saturday.", 'ka')

MEAT_VEGETABLE = L('{meat}と{vegetable}を{eat-masu}', 'Saya makan daging dan sayur.', 'I eat meat and vegetables.', 'to-ya')
FISH_VEGETABLE = L('{fish}と{vegetable}を{eat-masu}', 'Saya makan ikan dan sayur.', 'I eat fish and vegetables.', 'to-ya')
MEAT_YA = L('{meat}や{vegetable}を{eat-masu}', 'Saya makan daging, sayur, dan lain-lain.', 'I eat meat, vegetables and so on.',
            'to-ya')
SHIRT_TROUSERS = L('{shirt}と{trousers}を{buy-masu}', 'Saya beli kemeja dan celana.', 'I buy a shirt and trousers.', 'to-ya')
SHIRT_YA = L('{shirt}や{trousers}を{buy-masu}', 'Saya beli kemeja, celana, dan lain-lain.',
             'I buy shirts, trousers and so on.', 'to-ya')
HAT_SHOES = L('{hat}と{shoes}を{buy-masu}', 'Saya beli topi dan sepatu.', 'I buy a hat and shoes.', 'to-ya')
SAY_BOOK_YA = L('{book}や{notebook}です', 'Buku, buku tulis, dan lain-lain.', 'Books, notebooks and so on.', 'to-ya')
SAY_BOOK_TO = L('{book}と{notebook}です', 'Buku dan buku tulis.', 'A book and a notebook.', 'to-ya')
SAY_PEN_TO = L('{pen}と{notebook}です', 'Pena dan buku tulis.', 'A pen and a notebook.', 'to-ya')

BREAD_EGG = L('{bread}と{egg}を{eat-masu}', 'Saya makan roti dan telur.', 'I eat bread and eggs.', 'to-ya')
SWEETS_YA = L('{sweets}や{juice}を{buy-masu}', 'Saya beli kue, jus, dan lain-lain.', 'I buy sweets, juice and so on.', 'to-ya')
CINEMA_YA = L('{cinema}や{restaurant}に{go-masu}', 'Saya pergi ke bioskop, restoran, dan lain-lain.',
              'I go to cinemas, restaurants and so on.', 'to-ya')
ASK_OTHER = L('{other}になにを{buy-masu}か', 'Beli apa lagi?', 'What else are you buying?', None)
SAY_TO = L('{sweets}と{juice}です', 'Kue dan jus.', 'Sweets and juice.', 'to-ya')
SAY_YA = L('{bread}や{egg}です', 'Roti, telur, dan lain-lain.', 'Bread, eggs and so on.', 'to-ya')
TONIGHT_TV_INVITE = L('{tonight}{tv}を{watch-masenka}', 'Apakah malam ini kamu mau menonton TV?',
                      'Want to watch TV tonight?', 'masenka')
TOGETHER_JUICE_INVITE = L('{together}に{juice}を{drink-masenka}', 'Apakah kamu mau minum jus bersama?',
                          'Want to have juice together?', 'masenka')
SUNDAY_PLAY_INVITE = L('{sun}に{park}で{play-masenka}', 'Apakah hari Minggu kamu mau main di taman?',
                       'Want to hang out in the park on Sunday?', 'masenka')
FRIDAY_PLAY_INVITE = L('{fri}に{play-masenka}', 'Apakah hari Jumat kamu mau main?', 'Want to hang out on Friday?', 'masenka')
NEXTWEEK_SPORTS_INVITE = L('{next-week}{sports}を{do-masenka}', 'Apakah minggu depan kamu mau berolahraga?',
                           'Want to play sports next week?', 'masenka')
TONIGHT_RAMEN_LETS = L('{tonight}{ramen}を{eat-mashou}', 'Malam ini ayo makan ramen.', "Let's eat ramen tonight.", 'mashou')
BUS_TOWN_LETS = L('{bus}で{town}に{go-mashou}', 'Ayo pergi ke kota naik bus.', "Let's go to town by bus.", 'mashou')
TOMORROW_LIBRARY_LETS = L('{tomorrow}{library}に{go-mashou}', 'Besok ayo pergi ke perpustakaan.',
                          "Let's go to the library tomorrow.", 'mashou')
TOMORROW_LUNCH_LETS = L('{tomorrow}{lunch}を{eat-mashou}', 'Besok ayo makan siang.', "Let's have lunch tomorrow.", 'mashou')
TONIGHT_TV_LETS = L('{tonight}{tv}を{watch-mashou}', 'Malam ini ayo menonton TV.', "Let's watch TV tonight.", 'mashou')
THREE_PARK_SHALL = L('{three}{hour-o}に{park}で{meet-mashouka}', 'Bagaimana kalau bertemu di taman jam tiga?',
                     'Shall we meet in the park at three?', 'mashouka')
EAT_BENTO_SHALL = L('{bento}を{eat-mashouka}', 'Bagaimana kalau kita makan bekal?',
                    'Shall we eat our boxed lunches?', 'mashouka')
BUY_FISH_SHALL = L('{fish}を{buy-mashouka}', 'Bagaimana kalau kita beli ikan?', 'Shall we buy fish?', 'mashouka')
APPLE_EGG_OR = L('{apple}か{egg}を{eat-masu}', 'Saya makan apel atau telur.', "I'll eat an apple or an egg.", 'ka')
BANANA_OR = L('{banana}か{bread}を{eat-masu}', 'Saya makan pisang atau roti.', "I'll eat a banana or bread.", 'ka')
SUNDAY_OR = L('{sun}か{mon}に{meet-mashou}', 'Ayo bertemu hari Minggu atau Senin.', "Let's meet on Sunday or Monday.", 'ka')
INSIDE_MEET = L('{station}の{inside}で{meet-mashou}', 'Ayo bertemu di dalam stasiun.', "Let's meet inside the station.", 'mashou')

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
        understand('invite-read-2', 'read', [TONIGHT_MOVIE_INVITE], [MOVIE_INVITE], [TONIGHT_TV_INVITE]),
        understand('invite-read-3', 'read', [JUICE_INVITE], [COFFEE_INVITE], [TOGETHER_JUICE_INVITE]),
        understand('invite-read-4', 'read', [SUNDAY_POOL_INVITE], [SATURDAY_POOL_INVITE], [SUNDAY_PLAY_INVITE]),
        understand('invite-read-5', 'read', [PARK_PLAY_INVITE], [HOME_PLAY_INVITE], [PARK_TENNIS_INVITE]),
        understand('invite-read-6', 'read', [FRIDAY_TENNIS_INVITE], [TENNIS_INVITE], [FRIDAY_PLAY_INVITE]),
        understand('invite-read-7', 'read', [NEXTWEEK_SPORTS_INVITE], [SPORTS_INVITE], [NEXTWEEK_PLAY_INVITE]),
        understand('lets-read-2', 'read', [RAMEN_LETS], [FISH_LETS], [TONIGHT_RAMEN_LETS]),
        understand('lets-read-3', 'read', [BUS_LETS], [TAXI_LETS], [BUS_TOWN_LETS]),
        understand('lets-read-4', 'read', [LIBRARY_LETS], [DEPARTMENT_LETS], [TOMORROW_LIBRARY_LETS]),
        understand('lets-read-5', 'read', [TOGETHER_LUNCH_LETS], [TOGETHER_DINNER_LETS], [TOMORROW_LUNCH_LETS]),
        understand('lets-read-6', 'read', [TOGETHER_TV_LETS], [TOGETHER_WATCH_LETS], [TONIGHT_TV_LETS]),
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
        understand('shall-read-2', 'read', [PARK_SHALL], [LIBRARY_SHALL], [THREE_PARK_SHALL]),
        understand('shall-read-3', 'read', [BENTO_SHALL], [TICKET_SHALL], [EAT_BENTO_SHALL]),
        understand('shall-read-4', 'read', [FISH_SHALL], [RAMEN_SHALL], [BUY_FISH_SHALL]),
        understand('ka-read-2', 'read', [APPLE_OR], [APPLE_EGG_OR], [BANANA_OR]),
        understand('ka-read-3', 'read', [BUS_OR], [TAXI_OR], [CAR_OR]),
        understand('ka-read-4', 'read', [WEEKEND_OR], [FRIDAY_OR], [SUNDAY_OR]),
        understand('lets2-read-2', 'read', [FRONT_MEET], [DEPT_FRONT_MEET], [INSIDE_MEET]),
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
        understand('list-read-2', 'read', [MEAT_VEGETABLE], [MEAT_YA], [FISH_VEGETABLE]),
        understand('list-read-3', 'read', [SHIRT_YA], [SHIRT_TROUSERS], [HAT_SHOES]),
        understand('list-listen-2', 'listen', [ASK_OTHER, SAY_BOOK_YA], [ASK_OTHER, SAY_BOOK_TO], [ASK_OTHER, SAY_PEN_TO]),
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
