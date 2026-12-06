import paw18  # noqa: F401  kata Paw 18 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def neg_na(pre):
    return [f'{pre}{end}' for end in ('じゃないです', 'ではないです', 'じゃありません', 'ではありません')]


def neg_i(stem, *alt_stems):
    stems = (stem, *alt_stems)
    return [f'{s}{end}' for s in stems for end in ('くないです', 'くありません')]


WORDS = [
    word('tree', 'き', 'pohon', 'tree', '木'),
    word('leaf', 'はっぱ', 'daun', 'leaf', '葉っぱ'),
    word('woods', 'もり', 'hutan kecil', 'woods', '森'),
    word('like-na', 'すき', 'suka', 'liked, fond of', '好き'),
    word('dislike-na', 'きらい', 'tidak suka', 'disliked', '嫌い'),
    word('very', 'とても', 'sangat', 'very'),
    word('not-at-all', 'ぜんぜん', 'sama sekali (+negatif)', 'not at all (+negative)', '全然'),
    word('okonomiyaki', 'おこのみやき', 'okonomiyaki', 'okonomiyaki', 'お好み焼き'),
    word('momiji-manju', 'もみじまんじゅう', 'kue momiji manju', 'momiji manju', 'もみじ饅頭'),
    word('shrine', 'じんじゃ', 'kuil Shinto', 'Shinto shrine', '神社'),
    word('deer', 'しか', 'rusa', 'deer', '鹿'),
    word('sea', 'うみ', 'laut', 'sea', '海'),
    word('island', 'しま', 'pulau', 'island', '島'),
    word('boat', 'ふね', 'kapal, perahu', 'boat, ship', '船'),
    word('ferry', 'フェリー', 'feri', 'ferry'),
    word('famous', 'ゆうめい', 'terkenal', 'famous', '有名'),
    word('lovely', 'すてき', 'indah sekali, keren', 'lovely, wonderful', '素敵'),
    word('why', 'どうして', 'mengapa', 'why'),
    word('most', 'いちばん', 'paling', 'most, number one', '一番'),
    word('separate', 'べつ', 'lain, berbeda', 'different, separate', '別'),
    form('not-tasty', 'おいしくないです', 'tidak enak', 'not tasty', '美味しくないです'),
    form('not-spicy', 'からくないです', 'tidak pedas', 'not spicy', '辛くないです'),
    form('not-expensive', 'たかくないです', 'tidak mahal', 'not expensive', '高くないです'),
    form('not-good', 'よくないです', 'tidak bagus', 'not good', '良くないです'),
    form('not-quiet', 'しずかじゃないです', 'tidak tenang', 'not quiet', '静かじゃないです'),
]

P = Paw(19, text('Ceritakan kesukaan dan kesan kota', 'Share likes and city impressions'), WORDS, [], {
    'suki': {'title': 'Nがすきです・きらいです',
             'reason': text('Yang disukai atau tidak disukai pakai が, bukan を.',
                            'What you like or dislike takes が, not を.')},
    'adj-neg': {'title': '〜くないです・〜じゃないです',
                'use': text('Buat bilang sesuatu “tidak …”',
                            'To say something is “not …”'),
                'reason': text('Sifat い ganti い jadi くないです (いい→よくないです); sifat な tambah じゃないです.',
                               'For い-adjectives change い to くないです (いい→よくないです); for な-adjectives add じゃないです.')},
    'kara-why': {'title': '〜から・どうして',
                 'reason': text('Tanya alasan dengan どうして; akhiri alasan dengan から.',
                                'Ask why with どうして; end a reason with から.')},
}, prev='paw-18')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('木', 'tree', 'き'),
     'example': {'jp': '木', 'kana': 'き', 'meaning': text('pohon', 'tree')}},
]

LIKE_OKONOMI = L('{self}は{okonomiyaki}が{like-na}です', 'Saya suka okonomiyaki.', 'I like okonomiyaki.', 'suki')
LIKE_MOMIJI = L('{self}は{momiji-manju}が{very}{like-na}です', 'Saya sangat suka kue momiji manju.',
                'I like momiji manju very much.', 'suki')
LIKE_SEA = L('{sea}が{like-na}です', 'Saya suka laut.', 'I like the sea.', 'suki')
LIKE_DEER = L('{deer}が{like-na}です', 'Saya suka rusa.', 'I like deer.', 'suki')
DISLIKE_SPICY = L('{self}は{spicy}{food}が{dislike-na}です', 'Saya tidak suka makanan pedas.',
                  'I dislike spicy food.', 'suki')
BEST_OKONOMI = L('{okonomiyaki}が{most}{like-na}です',
                 'Saya paling suka okonomiyaki.', 'I like okonomiyaki the most.', 'suki')
ASK_LIKE = L('なにが{most}{like-na}ですか', 'Apa yang paling kamu suka?', 'What do you like most?', 'suki')
FRIEND_SHRINE = L('{friend}は{shrine}が{like-na}です', 'Teman saya suka kuil Shinto.',
                  'My friend likes Shinto shrines.', 'suki')

NOT_SPICY_CURRY = L('{this-n}{curry}は{not-spicy}', 'Kari ini tidak pedas.', 'This curry is not spicy.', 'adj-neg')
NOT_EXPENSIVE_SHOP = L('{this-n}{shop}は{not-expensive}', 'Toko ini tidak mahal.', 'This shop is not expensive.', 'adj-neg')
NOT_TASTY_COFFEE = L('{that-n}{coffee}は{not-tasty}', 'Kopi itu tidak enak.', 'That coffee is not tasty.', 'adj-neg')
NOT_GOOD_TENKI = L('{today}の{tenki}は{not-good}', 'Cuaca hari ini tidak bagus.', "Today's weather is not good.", 'adj-neg')
NOT_QUIET_TOWN = L('{this-n}{town}は{not-quiet}', 'Kota ini tidak sepi.', 'This town is not quiet.', 'adj-neg')
NOT_AT_ALL_SPICY = L('{not-at-all}{not-spicy}', 'Sama sekali tidak pedas.', 'Not spicy at all.', 'adj-neg')
NOT_AT_ALL_EXP = L('{ferry}は{not-at-all}{not-expensive}', 'Ferinya sama sekali tidak mahal.',
                   'The ferry is not expensive at all.', 'adj-neg')
ISLAND_LOVELY = L('{this-n}{island}は{very}{lovely}です', 'Pulau ini sangat indah.', 'This island is very lovely.', None)
SHRINE_FAMOUS = L('{that-n}{shrine}は{famous}です', 'Kuil Shinto itu terkenal.', 'That shrine is famous.', None)

WHY_LIKE = L('{why}{okonomiyaki}が{like-na}ですか', 'Mengapa kamu suka okonomiyaki?',
             'Why do you like okonomiyaki?', 'kara-why')
BECAUSE_TASTY = L('{very}{delicious}ですから', 'Karena sangat enak.', 'Because it is very tasty.', 'kara-why')
BECAUSE_FAMOUS = L('{famous}ですから', 'Karena terkenal.', 'Because it is famous.', 'kara-why')
BECAUSE_CHEAP = L('{cheap}ですから', 'Karena murah.', 'Because it is cheap.', 'kara-why')
LIKE_BECAUSE = L('{delicious}ですから、{okonomiyaki}が{like-na}です', 'Karena enak, saya suka okonomiyaki.',
                 'Because it is tasty, I like okonomiyaki.', 'kara-why')
GO_ISLAND_WHY = L('{island}は{lovely}ですから、{ferry}で{go-masu}', 'Karena pulaunya indah, saya pergi naik feri.',
                  'Because the island is lovely, I go by ferry.', 'kara-why')
PARK_TREES = L('{park}に{tree}と{leaf}が{aru-masu}', 'Di taman ada pohon dan daun.',
               'There are trees and leaves in the park.', None)
WOODS_SEPARATE = L('{woods}の{boat}は{separate}です', 'Perahu di hutan itu berbeda.',
                   'The boat by the woods is a different one.', None)

GROUPS = {
    'nature': ['tree', 'leaf', 'woods', 'deer'],
    'taste-feel': ['like-na', 'dislike-na', 'very', 'most'],
    'hiroshima': ['okonomiyaki', 'momiji-manju', 'shrine', 'famous'],
    'island': ['sea', 'island', 'boat', 'ferry'],
    'neg-adj': ['not-tasty', 'not-spicy', 'not-expensive', 'not-good', 'not-quiet'],
    'reason': ['not-at-all', 'lovely', 'why', 'separate'],
}

PAW19 = P.build([
    step('one', 'Bilang suka dan tidak suka', 'Say what you like and dislike', [
        {'words': [*GROUPS['nature'], *GROUPS['taste-feel'], *GROUPS['hiroshima']]},
        P.pattern('suki', 'Objek suka/tidak suka pakai が: Nがすきです.',
                  'The object of liking takes が: Nがすきです.', LIKE_OKONOMI, DISLIKE_SPICY),
        {'carrier': '木'},
    ], [
        understand('suki-listen', 'listen', [LIKE_MOMIJI], [LIKE_OKONOMI], [DISLIKE_SPICY]),
        understand('suki-read', 'read', [BEST_OKONOMI], [LIKE_DEER], [FRIEND_SHRINE]),
        understand('park-read', 'read', [PARK_TREES], [SHRINE_FAMOUS], [LIKE_DEER]),
        P.carrier('carrier-ki', 'tree', ['tree', 'leaf', 'woods']),
        P.write('suki-guided', 'suki', '[{self}は]{okonomiyaki}が{like-na}です',
                'Bilang kamu suka okonomiyaki.', 'Say you like okonomiyaki.'),
        P.write('suki-best', 'suki', '[{self}は]{okonomiyaki}が{most}{like-na}です',
                'Bilang kamu paling suka okonomiyaki.', 'Say you like okonomiyaki the most.'),
        match('nature-words', GROUPS['nature']),
        match('taste-feel-words', GROUPS['taste-feel']),
        match('hiroshima-words', GROUPS['hiroshima']),
    ]),
    step('two', 'Bilang tidak begitu ...', 'Say it is not ...', [
        {'words': [*GROUPS['island'], *GROUPS['neg-adj'], 'not-at-all']},
        P.pattern('adj-neg',
                  'Kata sifat い: からい → からくないです\n'
                  'Kata sifat な: しずか → しずかじゃないです\n'
                  'Khusus: いい jadi よくないです',
                  'い-adjective: からい → からくないです\n'
                  'な-adjective: しずか → しずかじゃないです\n'
                  'Special: いい becomes よくないです',
                  NOT_SPICY_CURRY, NOT_QUIET_TOWN),
    ], [
        understand('neg-listen', 'listen', [NOT_EXPENSIVE_SHOP], [NOT_TASTY_COFFEE], [NOT_QUIET_TOWN]),
        understand('neg-read', 'read', [NOT_GOOD_TENKI], [NOT_AT_ALL_SPICY], [NOT_AT_ALL_EXP]),
        understand('island-read', 'read', [LIKE_SEA], [NOT_AT_ALL_EXP], [NOT_QUIET_TOWN]),
        P.write('neg-i-guided', 'adj-neg',
                ['{this-n}{curry}は{not-spicy}', *[f'{{this-n}}{{curry}}は{x}' for x in neg_i('から', '辛')]],
                'Bilang kari ini tidak pedas.', 'Say this curry is not spicy.'),
        P.write('neg-na-guided', 'adj-neg',
                ['{this-n}{town}は{not-quiet}', *neg_na('{this-n}{town}は{quiet}')],
                'Bilang kota ini tidak sepi.', 'Say this town is not quiet.'),
        match('island-words', GROUPS['island']),
        match('neg-adj-words', GROUPS['neg-adj']),
    ]),
    step('three', 'Beri alasan', 'Give a reason', [
        {'words': ['lovely', 'why', 'separate']},
        P.pattern('kara-why', 'Tanya dengan どうして, jawab alasan + から.',
                  'Ask with どうして, answer reason + から.', WHY_LIKE, BECAUSE_TASTY),
    ], [
        understand('why-listen', 'listen', [WHY_LIKE, BECAUSE_TASTY], [WHY_LIKE, BECAUSE_CHEAP], [ASK_LIKE, LIKE_OKONOMI]),
        understand('why-read', 'read', [LIKE_BECAUSE], [GO_ISLAND_WHY], [ISLAND_LOVELY]),
        understand('separate-read', 'read', [WOODS_SEPARATE], [BECAUSE_FAMOUS], [ISLAND_LOVELY]),
        P.write('why-guided', 'kara-why', '{why}{okonomiyaki}が{like-na}ですか',
                'Tanya mengapa suka okonomiyaki.', 'Ask why they like okonomiyaki.'),
        P.write('kara-guided', 'kara-why', '[{very}]{delicious}ですから',
                'Jawab karena sangat enak.', 'Answer because it is very tasty.'),
        match('reason-words', GROUPS['reason']),
    ]),
    step('four', 'Kesan pertama di Hiroshima', 'First impressions of Hiroshima', [], [
        understand('mix-listen', 'listen', [WHY_LIKE, BECAUSE_FAMOUS], [ASK_LIKE, LIKE_MOMIJI], [NOT_QUIET_TOWN]),
        understand('mix-read', 'read', [GO_ISLAND_WHY], [NOT_GOOD_TENKI], [ISLAND_LOVELY]),
        P.write('suki-transfer', 'suki', '[{self}は]{spicy}{food}が{dislike-na}です',
                'Bilang kamu tidak suka makanan pedas.', 'Say you dislike spicy food.'),
        P.write('neg-transfer', 'adj-neg',
                ['{today}の{tenki}は{not-good}', *[f'{{today}}の{{tenki}}は{x}' for x in neg_i('よ', '良')]],
                'Bilang cuaca hari ini tidak bagus.', "Say today's weather is not good."),
        P.write('kara-transfer', 'kara-why', '{delicious}ですから{okonomiyaki}が{like-na}です',
                'Bilang karena enak, kamu suka okonomiyaki.', 'Say because it is tasty, you like okonomiyaki.'),
    ]),
    step('palm', 'Ceritakan kesukaan dan kesan kota', 'Share likes and city impressions', [], [
        P.write('palm-suki', 'suki', '[{self}は]{momiji-manju}が{very}{like-na}です',
                'Bilang kamu sangat suka kue momiji manju.', 'Say you like momiji manju very much.'),
        P.write('palm-neg', 'adj-neg',
                ['{this-n}{shop}は{not-expensive}', *[f'{{this-n}}{{shop}}は{x}' for x in neg_i('たか', '高')]],
                'Bilang toko ini tidak mahal.', 'Say this shop is not expensive.'),
        P.write('palm-kara', 'kara-why', '{famous}ですから',
                'Jawab karena terkenal.', 'Answer because it is famous.'),
        understand('palm-listen', 'listen', [WHY_LIKE, BECAUSE_TASTY], [WHY_LIKE, BECAUSE_FAMOUS], [NOT_AT_ALL_EXP]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-suki', 'suki', '[{self}は]{sea}が{like-na}です',
                'Bilang kamu suka laut.', 'Say you like the sea.'),
        P.write('review-neg', 'adj-neg',
                ['{ferry}は{not-at-all}{not-expensive}',
                 *[f'{{ferry}}は{{not-at-all}}{x}' for x in neg_i('たか', '高')]],
                'Bilang ferinya sama sekali tidak mahal.', 'Say the ferry is not expensive at all.'),
        P.write('review-kara', 'kara-why', '{cheap}ですから',
                'Jawab karena murah.', 'Answer because it is cheap.'),
        understand('review-listen', 'listen', [ASK_LIKE, BEST_OKONOMI], [WHY_LIKE, BECAUSE_CHEAP], [LIKE_BECAUSE]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
