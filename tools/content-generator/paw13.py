import paw12  # noqa: F401  kata Paw 12 terdaftar lebih dulu
from pawkit import Paw, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def itu(*rests):
    return [f'{{{d}}}は{rest}' for rest in rests for d in ('that', 'over')]


WORDS = [
    word('red-a', 'あかい', 'merah', 'red', '赤い'),
    word('blue-a', 'あおい', 'biru', 'blue', '青い'),
    word('white-a', 'しろい', 'putih', 'white', '白い'),
    word('black-a', 'くろい', 'hitam', 'black', '黒い'),
    word('yellow-a', 'きいろい', 'kuning', 'yellow', '黄色い'),
    word('shirt', 'シャツ', 'kemeja', 'shirt'),
    word('hat', 'ぼうし', 'topi', 'hat', '帽子'),
    word('shoes', 'くつ', 'sepatu', 'shoes', '靴'),
    word('clothes', 'ふく', 'baju', 'clothes', '服'),
    word('trousers', 'ズボン', 'celana', 'trousers'),
    word('skirt', 'スカート', 'rok', 'skirt'),
    word('socks', 'くつした', 'kaus kaki', 'socks', '靴下'),
    word('long', 'ながい', 'panjang', 'long', '長い'),
    word('short', 'みじかい', 'pendek', 'short', '短い'),
    word('round', 'まるい', 'bundar', 'round', '丸い'),
    form('ookina', 'おおきな', 'besar (+N)', 'big (+N)', '大きな'),
    form('chiisana', 'ちいさな', 'kecil (+N)', 'small (+N)', '小さな'),
    word('color', 'いろ', 'warna', 'color', '色'),
    word('red-n', 'あか', 'merah (warna)', 'red (color)', '赤'),
    word('yellow-n', 'きいろ', 'kuning (warna)', 'yellow (color)', '黄色'),
    word('black-n', 'くろ', 'hitam (warna)', 'black (color)', '黒'),
    word('white-n', 'しろ', 'putih (warna)', 'white (color)', '白'),
    word('blue-n', 'あお', 'biru (warna)', 'blue (color)', '青'),
    word('green', 'みどり', 'hijau', 'green', '緑'),
    word('brown', 'ちゃいろ', 'cokelat', 'brown', '茶色'),
    form('naniiro', 'なにいろ', 'warna apa', 'what color', '何色'),
]

P = Paw(13, text('Pilih barang dari cirinya', 'Pick things by their look'), WORDS, [], {
    'i-n': {'title': 'いA＋N',
            'reason': text('Kata sifat い langsung di depan N.', 'An い adjective goes right before N.')},
    'na-n': {'title': 'なA＋な＋N',
             'reason': text('Kata sifat な pakai な di depan N.', 'A な adjective takes な before N.')},
    'iro': {'title': 'みどりのN',
            'reason': text('Nama warna pakai の di depan N.', 'A color noun takes の before N.')},
}, prev='paw-12')
L = P.line

RED_SHIRT = L('{this}は{red-a}{shirt}です', 'Ini kemeja merah.', "It's a red shirt.", 'i-n')
WHITE_HAT = L('{this}は{white-a}{hat}です', 'Ini topi putih.', "It's a white hat.", 'i-n')
BLUE_SHIRT = L('{that}は{blue-a}{shirt}です', 'Itu kemeja biru.', "That's a blue shirt.", 'i-n')
BLACK_SHOES = L('{this-n}{black-a}{shoes}は{expensive}です', 'Sepatu hitam ini mahal.',
                'These black shoes are expensive.', 'i-n')
YELLOW_HAT = L('{over}は{yellow-a}{hat}です', 'Itu topi kuning.', "That's a yellow hat.", 'i-n')
LONG_SKIRT = L('{that}は{long}{skirt}です', 'Itu rok panjang.', "That's a long skirt.", 'i-n')
SHORT_TROUSERS = L('{this}は{short}{trousers}です', 'Ini celana pendek.', 'These are shorts.', 'i-n')
ROUND_TABLE = L('{this}は{round}{table}です', 'Ini meja bundar.', "It's a round table.", 'i-n')
BIG_BAG = L('{over}は{ookina}{bag}です', 'Itu tas besar.', "That's a big bag.", 'i-n')
SMALL_HAT = L('{this}は{chiisana}{hat}です', 'Ini topi kecil.', "It's a small hat.", 'i-n')
BIG_BLACK_BAG = L('{that}は{ookina}{black-a}{bag}です', 'Itu tas hitam besar.', "That's a big black bag.", 'i-n')
ASK_WHICH = L('{which-n}{shirt}ですか', 'Kemeja yang mana?', 'Which shirt?', None)
SAY_RED = L('{red-a}{shirt}です', 'Kemeja merah.', 'The red shirt.', 'i-n')
SAY_WHITE = L('{white-a}{shirt}です', 'Kemeja putih.', 'The white shirt.', 'i-n')

PRETTY_CLOTHES = L('{this}は{pretty}な{clothes}です', 'Ini baju cantik.', "These are pretty clothes.", 'na-n')
HANDY_BAG = L('{that}は{convenient}な{bag}です', 'Itu tas praktis.', "That's a handy bag.", 'na-n')
QUIET_ROOM = L('{quiet}な{room}です', 'Kamarnya tenang.', "It's a quiet room.", 'na-n')
PRETTY_COLOR = L('{pretty}な{color}です', 'Warnanya cantik.', "It's a pretty color.", 'na-n')
STURDY_SHOES = L('{this}は{sturdy}な{shoes}です', 'Ini sepatu kuat.', 'These are sturdy shoes.', 'na-n')

COLOR_RED = L('{color}は{red-n}です', 'Warnanya merah.', "The color is red.", 'iro')
GREEN_SHIRT = L('{green}の{shirt}です', 'Kemeja hijau.', "It's a green shirt.", 'iro')
BROWN_SHOES = L('{this}は{brown}の{shoes}です', 'Ini sepatu cokelat.', 'These are brown shoes.', 'iro')
GREEN_SKIRT = L('{that}は{green}の{skirt}です', 'Itu rok hijau.', "That's a green skirt.", 'iro')
ASK_COLOR = L('{color}は{what}ですか', 'Warnanya apa?', 'What color is it?', 'iro')
SAY_BLUE = L('{blue-n}です', 'Biru.', "It's blue.", 'iro')
SAY_BLACK = L('{black-n}です', 'Hitam.', "It's black.", 'iro')

GROUPS = {
    'colors-a': ['red-a', 'blue-a', 'white-a', 'black-a', 'yellow-a'],
    'wear-a': ['shirt', 'hat', 'shoes'],
    'clothes': ['clothes', 'trousers', 'skirt', 'socks'],
    'shape': ['long', 'short', 'round'],
    'size': ['ookina', 'chiisana', 'long'],
    'color-n': ['color', 'red-n', 'yellow-n', 'black-n'],
    'color-n2': ['white-n', 'blue-n', 'green', 'brown'],
    'ask-color': ['naniiro', 'yellow-n', 'green'],
}

PAW13 = P.build([
    step('one', 'Warna barang', 'Colors of things', [
        {'words': [*GROUPS['colors-a'], *GROUPS['wear-a']]},
        P.pattern('i-n', 'いA langsung + N.', 'いA right before N.', RED_SHIRT, WHITE_HAT),
    ], [
        understand('i-n-listen', 'listen', [BLUE_SHIRT], [RED_SHIRT], [YELLOW_HAT]),
        understand('i-n-read', 'read', [BLACK_SHOES], [WHITE_HAT], [BLUE_SHIRT]),
        P.write('i-n-guided', 'i-n', '{this}は{red-a}{shirt}です', 'Bilang: “Ini kemeja merah.”', "Say: “It's a red shirt.”"),
        match('color-a-words', GROUPS['colors-a']),
        match('wear-words', GROUPS['wear-a']),
    ]),
    step('two', 'Bentuk dan ukuran', 'Shape and size', [
        {'words': [*GROUPS['clothes'], *GROUPS['shape'], 'ookina', 'chiisana']},
        P.pattern('na-n', 'なA + な + N.', 'なA + な + N.', PRETTY_CLOTHES, HANDY_BAG),
    ], [
        understand('shape-listen', 'listen', [LONG_SKIRT], [SHORT_TROUSERS], [ROUND_TABLE]),
        understand('size-read', 'read', [BIG_BAG], [SMALL_HAT], [BIG_BLACK_BAG]),
        understand('na-n-read', 'read', [QUIET_ROOM], [PRETTY_CLOTHES], [STURDY_SHOES]),
        P.write('na-n-guided', 'na-n', '{this}は{pretty}な{clothes}です', 'Bilang: “Ini baju cantik.”',
                'Say: “These are pretty clothes.”'),
        match('clothes-words', GROUPS['clothes']),
        match('shape-words', GROUPS['shape']),
        match('size-words', GROUPS['size']),
    ]),
    step('three', 'Nama warna', 'Color names', [
        {'words': [*GROUPS['color-n'], *GROUPS['color-n2'], 'naniiro']},
        P.pattern('iro', 'Nama warna + の + N.', 'Color noun + の + N.', COLOR_RED, GREEN_SHIRT),
    ], [
        understand('iro-listen', 'listen', [ASK_COLOR, SAY_BLUE], [ASK_COLOR, SAY_BLACK], [ASK_WHICH, SAY_BLUE]),
        understand('iro-read', 'read', [BROWN_SHOES], [GREEN_SKIRT], [GREEN_SHIRT]),
        P.write('iro-guided', 'iro', '[{this}は]{green}の{shirt}です', 'Bilang: “Ini kemeja hijau.”', "Say: “It's a green shirt.”"),
        match('color-n-words', GROUPS['color-n']),
        match('color-n2-words', GROUPS['color-n2']),
        match('ask-color-words', GROUPS['ask-color']),
    ]),
    step('four', 'Pilih yang mana?', 'Which one?', [], [
        understand('mix-listen', 'listen', [ASK_WHICH, SAY_RED], [ASK_WHICH, SAY_WHITE], [ASK_COLOR, SAY_BLACK]),
        understand('mix-read', 'read', [BIG_BLACK_BAG], [BIG_BAG], [BLACK_SHOES]),
        P.write('i-n-transfer', 'i-n', itu('{ookina}{bag}です', '{big}{bag}です'), 'Bilang: “Itu tas besar.”', "Say: “That's a big bag.”"),
        P.write('na-n-transfer', 'na-n', itu('{convenient}な{bag}です'), 'Bilang: “Itu tas praktis.”',
                "Say: “That's a handy bag.”"),
        P.write('iro-transfer', 'iro', '{this}は{brown}の{shoes}です', 'Bilang: “Ini sepatu cokelat.”',
                'Say: “These are brown shoes.”'),
    ]),
    step('palm', 'Pilih barang dari cirinya', 'Pick things by their look', [], [
        P.write('palm-i-n', 'i-n', itu('{long}{skirt}です'), 'Bilang: “Itu rok panjang.”', "Say: “That's a long skirt.”"),
        P.write('palm-na-n', 'na-n', ['{pretty}な{color}です', '{color}は{pretty}です'], 'Bilang: “Warnanya cantik.”', "Say: “It's a pretty color.”"),
        P.write('palm-iro', 'iro', ['{color}は{what}ですか', '{naniiro}ですか'], 'Tanya warnanya apa.', 'Ask what color it is.'),
        understand('palm-listen', 'listen', [ASK_WHICH, SAY_WHITE], [ASK_WHICH, SAY_RED], [ASK_COLOR, SAY_BLUE]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-i-n', 'i-n', '{this}は{white-a}{hat}です', 'Bilang: “Ini topi putih.”', "Say: “It's a white hat.”"),
        P.write('review-na-n', 'na-n', '{this}は{sturdy}な{shoes}です', 'Bilang: “Ini sepatu kuat.”',
                'Say: “These are sturdy shoes.”'),
        P.write('review-iro', 'iro', itu('{green}の{skirt}です'), 'Bilang: “Itu rok hijau.”', "Say: “That's a green skirt.”"),
        understand('review-listen', 'listen', [ASK_COLOR, SAY_BLACK], [ASK_COLOR, SAY_BLUE], [ASK_WHICH, SAY_BLACK]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
