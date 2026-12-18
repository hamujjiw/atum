import paw07  # noqa: F401  kata Paw 07 terdaftar lebih dulu
from pawkit import Paw, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('be-thing', 'ある', 'ada (benda)', 'to be there (things)', '有る', '在る'),
    word('be-alive', 'いる', 'ada (makhluk)', 'to be there (living things)', '居る'),
    form('aru-masu', 'あります', 'ada (benda, sopan)', 'there is (things, polite)', '有ります', '在ります'),
    form('iru-masu', 'います', 'ada (makhluk, sopan)', 'there is (living, polite)', '居ます'),
    word('house', 'いえ', 'rumah', 'house', '家'),
    word('room', 'へや', 'kamar', 'room', '部屋'),
    word('kitchen', 'だいどころ', 'dapur', 'kitchen', '台所'),
    word('bath', 'おふろ', 'kamar mandi', 'bath', 'お風呂', '風呂', 'ふろ'),
    word('toilet', 'トイレ', 'toilet', 'toilet'),
    word('entrance', 'げんかん', 'pintu masuk rumah', 'entryway', '玄関'),
    word('garden', 'にわ', 'halaman', 'garden', '庭'),
    word('window', 'まど', 'jendela', 'window', '窓'),
    word('door', 'ドア', 'pintu', 'door'),
    word('apartment', 'アパート', 'apartemen', 'apartment'),
    word('stairs', 'かいだん', 'tangga', 'stairs', '階段'),
    word('bed', 'ベッド', 'kasur', 'bed'),
    word('table', 'テーブル', 'meja makan', 'table'),
    word('tv', 'テレビ', 'TV', 'TV'),
    word('fridge', 'れいぞうこ', 'kulkas', 'fridge', '冷蔵庫'),
    word('boy', 'おとこのこ', 'anak laki-laki', 'boy', '男の子'),
    word('girl', 'おんなのこ', 'anak perempuan', 'girl', '女の子'),
    word('cat', 'ねこ', 'kucing', 'cat', '猫'),
    word('dog', 'いぬ', 'anjing', 'dog', '犬'),
    word('bird', 'とり', 'burung', 'bird', '鳥'),
]

P = Paw(8, text('Sebut apa dan siapa yang ada', 'Say what and who is there'), WORDS, [], {
    'aru': {'title': 'Nがあります',
            'reason': text('Benda pakai があります.', 'Things take があります.')},
    'iru': {'title': 'Nがいます',
            'reason': text('Orang dan hewan pakai がいます.', 'People and animals take がいます.')},
}, prev='paw-07')
L = P.line

TV_IS = L('{tv}が{aru-masu}', 'Ada TV.', "There's a TV.", 'aru')
BED_IS = L('{bed}が{aru-masu}', 'Ada kasur.', "There's a bed.", 'aru')
TABLE_IS = L('{table}が{aru-masu}', 'Ada meja makan.', "There's a table.", 'aru')
FRIDGE_IS = L('{fridge}が{aru-masu}', 'Ada kulkas.', "There's a fridge.", 'aru')
KITCHEN_IS = L('{kitchen}が{aru-masu}', 'Ada dapur.', "There's a kitchen.", 'aru')
WINDOW_IS = L('{window}が{aru-masu}', 'Ada jendela.', "There's a window.", 'aru')
GARDEN_IS = L('{garden}が{aru-masu}', 'Ada taman.', "There's a garden.", 'aru')
STAIRS_IS = L('{stairs}が{aru-masu}', 'Ada tangga.', "There are stairs.", 'aru')
ASK_BATH = L('{bath}が{aru-masu}か', 'Apakah ada kamar mandi?', 'Is there a bath?', 'aru')
ASK_TOILET = L('{toilet}が{aru-masu}か', 'Apakah ada toilet?', 'Is there a toilet?', 'aru')
YES_ARU = L('{yes}、{aru-masu}', 'Ya, ada.', 'Yes, there is.', 'aru')
ROOM_WINDOW = L('{this-n}{room}は{window}が{aru-masu}', 'Kamar ini ada jendelanya.', 'This room has a window.', 'aru')
HOUSE_GARDEN = L('{self}の{house}は{garden}が{aru-masu}', 'Rumahku ada tamannya.', 'My house has a garden.', 'aru')

CAT_IS = L('{cat}が{iru-masu}', 'Ada kucing.', "There's a cat.", 'iru')
DOG_IS = L('{dog}が{iru-masu}', 'Ada anjing.', "There's a dog.", 'iru')
BIRD_IS = L('{bird}が{iru-masu}', 'Ada burung.', "There's a bird.", 'iru')
BOY_IS = L('{boy}が{iru-masu}', 'Ada anak laki-laki.', "There's a boy.", 'iru')
GIRL_IS = L('{girl}が{iru-masu}', 'Ada anak perempuan.', "There's a girl.", 'iru')
ASK_DOG = L('{dog}が{iru-masu}か', 'Apakah ada anjing?', 'Is there a dog?', 'iru')
ASK_CAT = L('{cat}が{iru-masu}か', 'Apakah ada kucing?', 'Is there a cat?', 'iru')
YES_IRU = L('{yes}、{iru-masu}', 'Ya, ada.', 'Yes, there is.', 'iru')

GROUPS = {
    'verbs': ['be-thing', 'be-alive', 'aru-masu', 'iru-masu'],
    'furniture': ['bed', 'table', 'tv', 'fridge'],
    'house': ['house', 'room', 'kitchen', 'bath'],
    'parts': ['toilet', 'entrance', 'garden', 'window'],
    'fixtures': ['door', 'apartment', 'stairs'],
    'beings': ['boy', 'girl', 'cat', 'dog', 'bird'],
}

PAW08 = P.build([
    step('one', 'Ada benda', 'Things that are there', [
        {'words': ['be-thing', 'aru-masu', *GROUPS['furniture']]},
        P.pattern('aru', 'Benda: が lalu あります.', 'Things: が then あります.', TV_IS, BED_IS),
    ], [
        understand('aru-listen', 'listen', [FRIDGE_IS], [TABLE_IS], [TV_IS]),
        understand('aru-read', 'read', [TABLE_IS], [BED_IS], [FRIDGE_IS]),
        P.write('aru-guided', 'aru', '{tv}が{aru-masu}', 'Bilang: “Ada TV.”', "Say: “There's a TV.”"),
        match('furniture-words', GROUPS['furniture']),
    ]),
    step('two', 'Di rumah', 'Around the house', [
        {'words': [*GROUPS['house'], *GROUPS['parts'], *GROUPS['fixtures']]},
    ], [
        understand('house-read', 'read', [KITCHEN_IS], [GARDEN_IS], [WINDOW_IS]),
        understand('house-listen', 'listen', [ASK_BATH, YES_ARU], [ASK_TOILET, YES_ARU], [STAIRS_IS]),
        P.write('aru-ask', 'aru', '{toilet}が{aru-masu}か', 'Tanya apakah ada toilet.', 'Ask if there is a toilet.'),
        match('house-words', GROUPS['house']),
        match('part-words', GROUPS['parts']),
        match('fixture-words', GROUPS['fixtures']),
    ]),
    step('three', 'Ada makhluk', 'Living things that are there', [
        {'words': ['be-alive', 'iru-masu', *GROUPS['beings']]},
        P.pattern('iru', 'Orang dan hewan: が lalu います.', 'People and animals: が then います.', CAT_IS, BOY_IS),
    ], [
        understand('iru-listen', 'listen', [DOG_IS], [CAT_IS], [BIRD_IS]),
        understand('iru-read', 'read', [GIRL_IS], [BOY_IS], [DOG_IS]),
        P.write('iru-guided', 'iru', '{bird}が{iru-masu}', 'Bilang: “Ada burung.”', "Say: “There's a bird.”"),
        match('being-words', GROUPS['beings']),
        match('verb-words', GROUPS['verbs']),
    ]),
    step('four', 'Benda atau makhluk?', 'Thing or living?', [], [
        understand('mix-listen', 'listen', [ASK_DOG, YES_IRU], [ASK_CAT, YES_IRU], [ASK_BATH, YES_ARU]),
        understand('mix-read', 'read', [ROOM_WINDOW], [HOUSE_GARDEN], [GARDEN_IS]),
        P.write('aru-transfer', 'aru', '{fridge}が{aru-masu}か', 'Tanya apakah ada kulkas.', 'Ask if there is a fridge.'),
        P.write('iru-transfer', 'iru', '{girl}が{iru-masu}', 'Bilang: “Ada anak perempuan.”', "Say: “There's a girl.”"),
        P.write('room-transfer', 'aru', '{this-n}{room}は{window}が{aru-masu}',
                'Bilang: “Kamar ini ada jendelanya.”', 'Say: “This room has a window.”'),
    ]),
    step('palm', 'Sebut apa dan siapa yang ada', 'Say what and who is there', [], [
        P.write('palm-aru', 'aru', '{kitchen}が{aru-masu}', 'Bilang: “Ada dapur.”', "Say: “There's a kitchen.”"),
        P.write('palm-iru', 'iru', '{dog}が{iru-masu}', 'Bilang: “Ada anjing.”', "Say: “There's a dog.”"),
        P.write('palm-ask', 'iru', '{cat}が{iru-masu}か', 'Tanya apakah ada kucing.', 'Ask if there is a cat.'),
        understand('palm-listen', 'listen', [ASK_TOILET, YES_ARU], [ASK_DOG, YES_IRU], [ASK_BATH, YES_ARU]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-aru', 'aru', '{garden}が{aru-masu}', 'Bilang: “Ada taman.”', "Say: “There's a garden.”"),
        P.write('review-iru', 'iru', '{boy}が{iru-masu}', 'Bilang: “Ada anak laki-laki.”', "Say: “There's a boy.”"),
        P.write('review-ask', 'aru', '{bath}が{aru-masu}か', 'Tanya apakah ada kamar mandi.', 'Ask if there is a bath.'),
        understand('review-listen', 'listen', [ASK_CAT, YES_IRU], [ASK_DOG, YES_IRU], [ASK_TOILET, YES_ARU]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
