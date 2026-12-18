import paw08  # noqa: F401  kata Paw 08 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word

WORDS = [
    word('top', 'うえ', 'atas', 'on top', '上'),
    word('under', 'した', 'bawah', 'under', '下'),
    word('inside', 'なか', 'dalam', 'inside', '中'),
    word('outside', 'そと', 'luar', 'outside', '外'),
    word('front', 'まえ', 'depan', 'in front', '前'),
    word('behind', 'うしろ', 'belakang', 'behind', '後ろ'),
    word('right', 'みぎ', 'kanan', 'right', '右'),
    word('left', 'ひだり', 'kiri', 'left', '左'),
    word('beside', 'よこ', 'samping', 'beside', '横'),
    word('next-door', 'となり', 'sebelah', 'next to', '隣'),
    word('by', 'そば', 'sisi', 'by', '側', '傍'),
    word('near', 'ちかく', 'dekat', 'nearby', '近く'),
    word('far-side', 'むこう', 'seberang', 'across', '向こう'),
    word('here', 'ここ', 'sini', 'here'),
    word('there-p', 'そこ', 'situ', 'there'),
    word('yonder', 'あそこ', 'sana', 'over there'),
    word('where', 'どこ', 'mana', 'where'),
    word('way-in', 'いりぐち', 'pintu masuk', 'entrance', '入口', '入り口'),
    word('way-out', 'でぐち', 'pintu keluar', 'exit', '出口'),
    word('first-floor', 'いっかい', 'lantai satu', 'first floor', '一階', '1階', '1かい'),
    word('elevator', 'エレベーター', 'lift', 'elevator'),
    word('building', 'たてもの', 'gedung', 'building', '建物'),
]

P = Paw(9, text('Temukan barang dan ruangan', 'Find things and rooms'), WORDS, [], {
    'ni-ga': {'title': 'TempatにNがあります',
              'reason': text('Tempat dulu dengan に, lalu Nが.', 'Place first with に, then Nが.')},
    'wa-ni': {'title': 'NはTempatにあります',
              'reason': text('Nは dulu, lalu tempat dengan に.', 'Nは first, then the place with に.')},
    'doko': {'title': 'Nはどこですか',
             'reason': text('Tanya dengan どこ, jawab ここ, そこ, atau あそこ.', 'Ask with どこ, answer ここ, そこ or あそこ.')},
}, prev='paw-08')
L = P.line
CARRIERS = P.carriers


def spot(char, key, reading, jp, kana, id, en):
    return {**carrier(char, key, reading), 'example': {'jp': jp, 'kana': kana, 'meaning': text(id, en)}}


TOP_CARRIERS = [
    spot('上', 'top', 'うえ', 'つくえの上', 'つくえのうえ', 'di atas meja', 'on the desk'),
    spot('下', 'under', 'した', 'いすの下', 'いすのした', 'di bawah kursi', 'under the chair'),
    spot('中', 'inside', 'なか', 'かばんの中', 'かばんのなか', 'di dalam tas', 'in the bag'),
]
SIDE_CARRIERS = [
    spot('右', 'right', 'みぎ', 'ドアの右', 'ドアのみぎ', 'di kanan pintu', 'right of the door'),
    spot('左', 'left', 'ひだり', 'ドアの左', 'ドアのひだり', 'di kiri pintu', 'left of the door'),
]
CARRIERS += [*TOP_CARRIERS, *SIDE_CARRIERS]

DESK_BOOK = L('{desk}の{top}に{book}が{aru-masu}', 'Ada buku di atas meja.', "There's a book on the desk.", 'ni-ga')
CHAIR_CAT = L('{chair}の{under}に{cat}が{iru-masu}', 'Ada kucing di bawah kursi.', "There's a cat under the chair.", 'ni-ga')
BAG_WALLET = L('{bag}の{inside}に{wallet}が{aru-masu}', 'Ada dompet di dalam tas.', "There's a wallet in the bag.", 'ni-ga')
GARDEN_DOG = L('{garden}に{dog}が{iru-masu}', 'Ada anjing di taman.', "There's a dog in the garden.", 'ni-ga')
DOOR_BOY = L('{door}の{front}に{boy}が{iru-masu}', 'Ada anak laki-laki di depan pintu.',
             "There's a boy in front of the door.", 'ni-ga')
HOUSE_GARDEN = L('{house}の{behind}に{garden}が{aru-masu}', 'Ada taman di belakang rumah.',
                 "There's a garden behind the house.", 'ni-ga')
OUTSIDE_BIRD = L('{outside}に{bird}が{iru-masu}', 'Ada burung di luar.', "There's a bird outside.", 'ni-ga')
TV_TABLE = L('{tv}の{beside}に{table}が{aru-masu}', 'Ada meja di samping TV.', "There's a table beside the TV.", 'ni-ga')
SHOP_SUPER = L('{shop}の{next-door}に{supermarket}が{aru-masu}', 'Ada supermarket di sebelah toko.',
               "There's a supermarket next to the shop.", 'ni-ga')
WINDOW_BED = L('{window}の{by}に{bed}が{aru-masu}', 'Ada kasur di sisi jendela.', "There's a bed by the window.", 'ni-ga')
ELEV_TOILET = L('{elevator}の{far-side}に{toilet}が{aru-masu}', 'Ada toilet di seberang lift.',
                "There's a toilet across from the elevator.", 'ni-ga')

CAT_ROOM = L('{cat}は{room}に{iru-masu}', 'Kucingnya ada di kamar.', 'The cat is in the room.', 'wa-ni')
TOILET_LEFT = L('{toilet}は{left}に{aru-masu}', 'Toiletnya ada di kiri.', 'The toilet is on the left.', 'wa-ni')
KITCHEN_RIGHT = L('{kitchen}は{right}に{aru-masu}', 'Dapurnya ada di kanan.', 'The kitchen is on the right.', 'wa-ni')
FRIEND_OUTSIDE = L('{friend}は{outside}に{iru-masu}', 'Temanku ada di luar.', 'My friend is outside.', 'wa-ni')
DICT_DESK = L('{dictionary}は{desk}の{top}に{aru-masu}', 'Kamusnya ada di atas meja.', 'The dictionary is on the desk.', 'wa-ni')
ELEV_NEAR = L('{elevator}は{way-in}の{near}に{aru-masu}', 'Liftnya ada di dekat pintu masuk.',
              'The elevator is near the entrance.', 'wa-ni')
SHOP_FLOOR = L('{shop}は{first-floor}に{aru-masu}', 'Tokonya ada di lantai satu.', 'The shop is on the first floor.', 'wa-ni')
TEACHER_BUILDING = L('{teacher}は{building}の{inside}に{iru-masu}', 'Gurunya ada di dalam gedung.',
                     'The teacher is inside the building.', 'wa-ni')

ASK_TOILET = L('{toilet}は{where}ですか', 'Toiletnya di mana?', 'Where is the toilet?', 'doko')
ASK_EXIT = L('{way-out}は{where}ですか', 'Pintu keluarnya di mana?', 'Where is the exit?', 'doko')
ASK_ELEV = L('{elevator}は{where}ですか', 'Liftnya di mana?', 'Where is the elevator?', 'doko')
SAY_YONDER = L('{yonder}です', 'Di sana.', "It's over there.", 'doko')
SAY_HERE = L('{here}です', 'Di sini.', "It's here.", 'doko')
SAY_THERE = L('{there-p}です', 'Di situ.', "It's there.", 'doko')

GROUPS = {
    'spots': ['top', 'under', 'inside'],
    'around': ['outside', 'front', 'behind'],
    'sides': ['right', 'left', 'next-door'],
    'distance': ['beside', 'near', 'far-side'],
    'by': ['by', 'left', 'far-side'],
    'places': ['here', 'there-p', 'yonder', 'where'],
    'building': ['way-in', 'way-out', 'first-floor', 'elevator', 'building'],
}
TOP = ['top', 'under', 'inside']
SIDE = ['right', 'left', 'near']

PAW09 = P.build([
    step('one', 'Atas, bawah, dalam', 'On, under, in', [
        {'words': [*GROUPS['spots'], *GROUPS['around']]},
        P.pattern('ni-ga', 'Nの + posisi + に, lalu Nが.', 'Nの + spot + に, then Nが.', DESK_BOOK, CHAIR_CAT),
        *({'carrier': c['char']} for c in TOP_CARRIERS),
    ], [
        understand('ni-ga-listen', 'listen', [GARDEN_DOG], [OUTSIDE_BIRD], [DOOR_BOY]),
        understand('ni-ga-read', 'read', [HOUSE_GARDEN], [DOOR_BOY], [GARDEN_DOG]),
        P.carrier('carrier-top', 'top', TOP),
        P.carrier('carrier-under', 'under', TOP),
        P.carrier('carrier-inside', 'inside', TOP),
        P.write('ni-ga-guided', 'ni-ga', '{bag}の{inside}に{wallet}が{aru-masu}',
                'Bilang: “Ada dompet di dalam tas.”', "Say: “There's a wallet in the bag.”"),
        match('spot-words', GROUPS['spots']),
        match('around-words', GROUPS['around']),
    ]),
    step('two', 'Kanan dan kiri', 'Right and left', [
        {'words': [*GROUPS['sides'], *GROUPS['distance'], 'by']},
        P.pattern('wa-ni', 'Nは dulu, lalu tempat + に.', 'Nは first, then place + に.', CAT_ROOM, TOILET_LEFT),
        *({'carrier': c['char']} for c in SIDE_CARRIERS),
    ], [
        understand('wa-ni-listen', 'listen', [KITCHEN_RIGHT], [TOILET_LEFT], [FRIEND_OUTSIDE]),
        understand('side-read', 'read', [TV_TABLE], [SHOP_SUPER], [WINDOW_BED]),
        P.carrier('carrier-right', 'right', SIDE),
        P.carrier('carrier-left', 'left', SIDE),
        P.write('wa-ni-guided', 'wa-ni', '{friend}は{outside}に{iru-masu}',
                'Bilang: “Teman saya ada di luar.”', 'Say: “My friend is outside.”'),
        match('side-words', GROUPS['sides']),
        match('distance-words', GROUPS['distance']),
        match('by-words', GROUPS['by']),
    ]),
    step('three', 'Di mana?', 'Where is it?', [
        {'words': [*GROUPS['places'], *GROUPS['building']]},
        P.pattern('doko', 'どこ untuk tanya tempat.', 'どこ asks for a place.', ASK_TOILET, SAY_YONDER),
    ], [
        understand('doko-listen', 'listen', [ASK_EXIT, SAY_HERE], [ASK_EXIT, SAY_YONDER], [ASK_ELEV, SAY_HERE]),
        understand('building-read', 'read', [ELEV_NEAR], [SHOP_FLOOR], [TEACHER_BUILDING]),
        P.write('doko-guided', 'doko', ['{toilet}は{where}ですか', '{toilet}は{where}に{aru-masu}か'], 'Tanya toiletnya di mana.', 'Ask where the toilet is.'),
        match('place-words', GROUPS['places']),
        match('building-words', GROUPS['building']),
    ]),
    step('four', 'Di gedung', 'In the building', [], [
        understand('mix-read', 'read', [ELEV_TOILET], [SHOP_SUPER], [DICT_DESK]),
        understand('mix-listen', 'listen', [ASK_ELEV, SAY_THERE], [ASK_ELEV, SAY_YONDER], [ASK_TOILET, SAY_THERE]),
        P.write('ni-ga-transfer', 'ni-ga', '{garden}に{dog}が{iru-masu}', 'Bilang: “Ada anjing di taman.”',
                "Say: “There's a dog in the garden.”"),
        P.write('wa-ni-transfer', 'wa-ni', '{shop}は{first-floor}に{aru-masu}', 'Bilang: “Tokonya ada di lantai satu.”',
                'Say: “The shop is on the first floor.”'),
        P.write('doko-transfer', 'doko', ['{way-out}は{where}ですか', '{way-out}は{where}に{aru-masu}か'], 'Tanya pintu keluarnya di mana.',
                'Ask where the exit is.'),
    ]),
    step('palm', 'Temukan barang dan ruangan', 'Find things and rooms', [], [
        P.write('palm-ni-ga', 'ni-ga', '{desk}の{top}に{book}が{aru-masu}', 'Bilang: “Ada buku di atas meja.”',
                "Say: “There's a book on the desk.”"),
        P.write('palm-wa-ni', 'wa-ni', '{cat}は{room}に{iru-masu}', 'Bilang: “Kucingnya ada di kamar.”',
                'Say: “The cat is in the room.”'),
        P.write('palm-doko', 'doko', ['{elevator}は{where}ですか', '{elevator}は{where}に{aru-masu}か'], 'Tanya liftnya di mana.', 'Ask where the elevator is.'),
        understand('palm-listen', 'listen', [ASK_TOILET, SAY_THERE], [ASK_TOILET, SAY_HERE], [ASK_EXIT, SAY_THERE]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-ni-ga', 'ni-ga', '{chair}の{under}に{cat}が{iru-masu}', 'Bilang: “Ada kucing di bawah kursi.”',
                "Say: “There's a cat under the chair.”"),
        P.write('review-wa-ni', 'wa-ni', '{kitchen}は{right}に{aru-masu}', 'Bilang: “Dapurnya ada di kanan.”',
                'Say: “The kitchen is on the right.”'),
        P.write('review-doko', 'doko', ['{toilet}は{where}ですか', '{toilet}は{where}に{aru-masu}か'], 'Tanya toiletnya di mana.', 'Ask where the toilet is.'),
        understand('review-listen', 'listen', [ASK_EXIT, SAY_YONDER], [ASK_ELEV, SAY_YONDER], [ASK_EXIT, SAY_HERE]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
