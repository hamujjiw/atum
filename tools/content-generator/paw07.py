import paw06  # noqa: F401  kata Paw 06 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word

WORDS = [
    word('delicious', 'おいしい', 'enak', 'tasty', '美味しい'),
    word('bad-taste', 'まずい', 'tidak enak', 'tastes bad', '不味い'),
    word('sweet', 'あまい', 'manis', 'sweet', '甘い'),
    word('spicy', 'からい', 'pedas', 'spicy', '辛い'),
    word('hot', 'あつい', 'panas', 'hot (to touch)', '熱い'),
    word('cold', 'つめたい', 'dingin', 'cold (to touch)', '冷たい'),
    word('expensive', 'たかい', 'mahal', 'expensive', '高い'),
    word('cheap', 'やすい', 'murah', 'cheap', '安い'),
    word('big', 'おおきい', 'besar', 'big', '大きい'),
    word('small', 'ちいさい', 'kecil', 'small', '小さい'),
    word('new', 'あたらしい', 'baru', 'new', '新しい'),
    word('old', 'ふるい', 'lama', 'old (things)', '古い'),
    word('good', 'よい', 'bagus', 'good', '良い', 'いい'),
    word('bad', 'わるい', 'buruk', 'bad', '悪い'),
    word('pretty', 'きれい', 'cantik', 'pretty, clean', '綺麗'),
    word('quiet', 'しずか', 'tenang', 'quiet', '静か'),
    word('lively', 'にぎやか', 'ramai', 'lively', '賑やか'),
    word('convenient', 'べんり', 'praktis', 'handy', '便利'),
    word('healthy', 'げんき', 'sehat', 'well', '元気'),
    word('same', 'おなじ', 'sama', 'same', '同じ'),
    word('sturdy', 'じょうぶ', 'kuat', 'sturdy', '丈夫'),
    word('what-kind', 'どんな', 'seperti apa', 'what kind of'),
]

P = Paw(7, text('Nilai makanan dan barang', 'Rate food and things'), WORDS, [], {
    'i-adj': {'title': 'いAです',
              'reason': text('Sifat い langsung diikuti です: おいしいです.', 'An い word goes straight before です: おいしいです.')},
    'na-adj': {'title': 'なAです',
               'reason': text('Sifat な diikuti です tanpa な: しずかです.', 'A な word takes です without な: しずかです.')},
    'donna': {'title': 'どんなNですか',
              'reason': text('Tanya dengan どんな + benda + ですか.', 'Ask with どんな + noun + ですか.')},
    'part': {'title': 'NはNがAです',
             'reason': text('は untuk topik, が untuk bagian yang punya sifat.', 'は for the topic, が for the part with the trait.')},
}, prev='paw-06')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('大', 'big', 'おお'),
    carrier('小', 'small', 'ちい'),
    carrier('高', 'expensive', 'たか'),
]

RAMEN_TASTY = L('{ramen}は{delicious}です', 'Ramennya enak.', 'The ramen is tasty.', 'i-adj')
CURRY_SPICY = L('{curry}は{spicy}です', 'Karinya pedas.', 'The curry is spicy.', 'i-adj')
COFFEE_HOT = L('{coffee}は{hot}です', 'Kopinya panas.', 'The coffee is hot.', 'i-adj')
WATER_COLD = L('{water}は{cold}です', 'Airnya dingin.', 'The water is cold.', 'i-adj')
JUICE_SWEET = L('{juice}は{sweet}です', 'Jusnya manis.', 'The juice is sweet.', 'i-adj')
BREAD_BAD = L('{this-n}{bread}は{bad-taste}です', 'Roti ini tidak enak.', 'This bread tastes bad.', 'i-adj')
BAG_BIG = L('{this-n}{bag}は{big}です', 'Tas ini besar.', 'This bag is big.', 'i-adj')
BAG_SMALL = L('{this-n}{bag}は{small}です', 'Tas ini kecil.', 'This bag is small.', 'i-adj')
BOOK_NEW = L('{that-n}{book}は{new}です', 'Buku itu baru.', 'That book is new.', 'i-adj')
DICT_OLD = L('{that-n}{dictionary}は{old}です', 'Kamus itu lama.', 'That dictionary is old.', 'i-adj')
PEN_CHEAP = L('{this-n}{pen}は{cheap}です', 'Pulpen ini murah.', 'This pen is cheap.', 'i-adj')
PEN_EXPENSIVE = L('{this-n}{pen}は{expensive}です', 'Pulpen ini mahal.', 'This pen is expensive.', 'i-adj')

CLASS_QUIET = L('{classroom}は{quiet}です', 'Kelasnya tenang.', 'The classroom is quiet.', 'na-adj')
SHOP_LIVELY = L('{this-n}{shop}は{lively}です', 'Toko ini ramai.', 'This shop is lively.', 'na-adj')
SUPER_HANDY = L('{supermarket}は{convenient}です', 'Supermarketnya praktis.', 'The supermarket is handy.', 'na-adj')
FRIEND_WELL = L('{friend}は{healthy}です', 'Temanku sehat.', 'My friend is well.', 'na-adj')
PLATE_PRETTY = L('{this-n}{plate}は{pretty}です', 'Piring ini cantik.', 'This plate is pretty.', 'na-adj')
BAG_STURDY = L('{that-n}{bag}は{sturdy}です', 'Tas itu kuat.', 'That bag is sturdy.', 'na-adj')

ASK_SHOP = L('{that-n}{shop}は{what-kind}{shop}ですか', 'Toko itu toko seperti apa?', 'What kind of shop is that?', 'donna')
ASK_FOOD = L('{indonesia}{cooking}は{what-kind}{cooking}ですか', 'Masakan Indonesia seperti apa?',
             'What is Indonesian food like?', 'donna')
ASK_DICT = L('{this-n}{dictionary}は{what-kind}{dictionary}ですか', 'Kamus ini kamus seperti apa?',
             'What kind of dictionary is this?', 'donna')
SAY_LIVELY = L('{lively}です', 'Ramai.', "It's lively.", 'na-adj')
SAY_QUIET = L('{quiet}です', 'Tenang.', "It's quiet.", 'na-adj')
SAY_SPICY = L('{spicy}です', 'Pedas.', "It's spicy.", 'i-adj')
SAY_SWEET = L('{sweet}です', 'Manis.', "It's sweet.", 'i-adj')
SAY_HANDY = L('{convenient}です', 'Praktis.', "It's handy.", 'na-adj')

SHOP_RAMEN = L('{this-n}{shop}は{ramen}が{delicious}です', 'Ramen di toko ini enak.', "This shop's ramen is tasty.", 'part')
SUPER_FRUIT = L('{supermarket}は{fruit}が{cheap}です', 'Buah di supermarket murah.',
                'Fruit is cheap at the supermarket.', 'part')
DEPT_BREAD = L('{department}は{bread}が{expensive}です', 'Roti di department store mahal.',
               'Bread is pricey at the department store.', 'part')
CURRY_MEAT = L('{this-n}{curry}は{meat}が{big}です', 'Daging di kari ini besar.', 'This curry has big meat.', 'part')

GROUPS = {
    'taste': ['delicious', 'bad-taste', 'sweet'],
    'heat': ['spicy', 'hot', 'cold'],
    'price': ['expensive', 'cheap', 'good', 'bad'],
    'size': ['big', 'small', 'new', 'old'],
    'feel': ['pretty', 'quiet', 'lively', 'convenient'],
    'sort': ['healthy', 'same', 'sturdy'],
}
REVIEW_GROUPS = {**GROUPS, 'kind': ['what-kind', 'same', 'healthy']}
DONNA = '[{%s}は]{what-kind}{%s}ですか'

PAW07 = P.build([
    step('one', 'Rasa makanan', 'How food tastes', [
        {'words': [*GROUPS['taste'], *GROUPS['heat']]},
        P.pattern('i-adj', 'Sifat い langsung diikuti です.', 'An い word goes straight before です.',
                  RAMEN_TASTY, CURRY_SPICY),
    ], [
        understand('i-listen', 'listen', [COFFEE_HOT], [WATER_COLD], [JUICE_SWEET]),
        understand('i-read', 'read', [BREAD_BAD], [RAMEN_TASTY], [CURRY_SPICY]),
        P.write('i-guided', 'i-adj', '[{coffee}は]{hot}です', 'Bilang: “Kopinya panas.”', 'Say: “The coffee is hot.”'),
        match('taste-words', GROUPS['taste']),
        match('heat-words', GROUPS['heat']),
    ]),
    step('two', 'Ciri barang', 'What things are like', [
        {'words': [*GROUPS['price'], *GROUPS['size']]},
        *({'carrier': c['char']} for c in CARRIERS),
    ], [
        understand('thing-read', 'read', [BAG_BIG], [BAG_SMALL], [BOOK_NEW]),
        understand('thing-listen', 'listen', [PEN_CHEAP], [PEN_EXPENSIVE], [DICT_OLD]),
        P.carrier('carrier-big', 'big', ['big', 'small', 'expensive']),
        P.carrier('carrier-small', 'small', ['big', 'small', 'expensive']),
        P.carrier('carrier-expensive', 'expensive', ['big', 'small', 'expensive']),
        P.write('i-transfer', 'i-adj', '[{this-n}{bag}は]{small}です', 'Bilang: “Tas ini kecil.”', 'Say: “This bag is small.”'),
        match('price-words', GROUPS['price']),
        match('size-words', GROUPS['size']),
    ]),
    step('three', 'Tempat dan orang', 'Places and people', [
        {'words': [*GROUPS['feel'], *GROUPS['sort']]},
        P.pattern('na-adj', 'Sifat な diikuti です tanpa な.', 'A な word takes です without な.',
                  CLASS_QUIET, SHOP_LIVELY),
    ], [
        understand('na-listen', 'listen', [SUPER_HANDY], [CLASS_QUIET], [SHOP_LIVELY]),
        understand('na-read', 'read', [BAG_STURDY], [FRIEND_WELL], [PLATE_PRETTY]),
        P.write('na-guided', 'na-adj', '[{supermarket}は]{convenient}です',
                'Bilang: “Supermarketnya praktis.”', 'Say: “The supermarket is handy.”'),
        match('feel-words', GROUPS['feel']),
        match('sort-words', GROUPS['sort']),
    ]),
    step('four', 'Seperti apa?', 'What is it like?', [
        {'words': ['what-kind']},
        P.pattern('donna', 'どんな + benda untuk tanya seperti apa.', 'どんな + noun asks what it is like.',
                  ASK_SHOP, SAY_LIVELY),
        P.pattern('part', 'は topiknya, が bagian yang punya sifat.', 'は is the topic, が the part with the trait.',
                  SHOP_RAMEN, SUPER_FRUIT),
    ], [
        understand('donna-listen', 'listen', [ASK_FOOD, SAY_SPICY], [ASK_FOOD, SAY_SWEET], [ASK_SHOP, SAY_SPICY]),
        P.write('donna-guided', 'donna', DONNA % ('that-n}{shop', 'shop'),
                'Tanya toko itu toko seperti apa.', 'Ask what kind of shop that is.'),
        understand('part-read', 'read', [DEPT_BREAD], [SUPER_FRUIT], [CURRY_MEAT]),
        P.write('part-guided', 'part', '{this-n}{shop}は{ramen}が{delicious}です',
                'Bilang: “Ramen di toko ini enak.”', "Say: “This shop's ramen is tasty.”"),        match('kind-words', REVIEW_GROUPS['kind']),
    ]),
    step('palm', 'Nilai makanan dan barang', 'Rate food and things', [], [
        P.write('palm-i', 'i-adj', '[{curry}は]{spicy}です', 'Bilang: “Karinya pedas.”', 'Say: “The curry is spicy.”'),
        P.write('palm-na', 'na-adj', '[{classroom}は]{quiet}です', 'Bilang: “Kelasnya tenang.”', 'Say: “The classroom is quiet.”'),
        P.write('palm-donna', 'donna', DONNA % ('indonesia}{cooking', 'cooking'),
                'Tanya masakan Indonesia seperti apa.', 'Ask what Indonesian food is like.'),
        P.write('palm-part', 'part', '{supermarket}は{fruit}が{cheap}です',
                'Bilang: “Buah di supermarket murah.”', 'Say: “Fruit is cheap at the supermarket.”'),
        understand('palm-listen', 'listen', [ASK_DICT, SAY_HANDY], [ASK_DICT, SAY_QUIET], [ASK_SHOP, SAY_HANDY]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-i', 'i-adj', '[{juice}は]{sweet}です', 'Bilang: “Jusnya manis.”', 'Say: “The juice is sweet.”'),
        P.write('review-na', 'na-adj', '[{friend}は]{healthy}です', 'Bilang: “Teman saya sehat.”', 'Say: “My friend is well.”'),
        P.write('review-donna', 'donna', DONNA % ('this-n}{dictionary', 'dictionary'),
                'Tanya kamus ini kamus seperti apa.', 'Ask what kind of dictionary this is.'),
        P.write('review-part', 'part', '{department}は{bread}が{expensive}です',
                'Bilang: “Roti di department store mahal.”', 'Say: “Bread is pricey at the department store.”'),
        understand('review-listen', 'listen', [ASK_SHOP, SAY_QUIET], [ASK_SHOP, SAY_LIVELY], [ASK_FOOD, SAY_QUIET]),
        *(match(f'review-words-{name}', words) for name, words in REVIEW_GROUPS.items()),
    ]),
])
