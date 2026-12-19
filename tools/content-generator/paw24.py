import paw23  # noqa: F401  kata Paw 23 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('east', 'ひがし', 'timur', 'east', '東'),
    word('west', 'にし', 'barat', 'west', '西'),
    word('south', 'みなみ', 'selatan', 'south', '南'),
    word('mouth', 'くち', 'mulut, pintu', 'mouth, gate', '口'),
    word('middle', 'まんなか', 'tepat di tengah', 'right in the middle', '真ん中'),
    word('traffic-light', 'しんごう', 'lampu lalu lintas', 'traffic light', '信号'),
    word('intersection', 'こうさてん', 'persimpangan', 'intersection', '交差点'),
    word('hondori', 'ほんどおり', 'jalan Hondōri', 'Hondōri street', '本通り'),
    word('east-exit', 'ひがしぐち', 'pintu timur', 'east exit', '東口'),
    word('west-exit', 'にしぐち', 'pintu barat', 'west exit', '西口'),
    word('north-exit', 'きたぐち', 'pintu utara', 'north exit', '北口'),
    word('south-exit', 'みなみぐち', 'pintu selatan', 'south exit', '南口'),
    word('push-v', 'おす', 'menekan, mendorong', 'to push, to press', '押す'),
    form('push-masu', 'おします', 'menekan (sopan)', 'push (polite)', '押します'),
    form('push-te', 'おして', 'tekan (bentuk て)', 'push (て-form)', '押して'),
    word('pull-v', 'ひく', 'menarik', 'to pull', '引く'),
    form('pull-masu', 'ひきます', 'menarik (sopan)', 'pull (polite)', '引きます'),
    form('pull-te', 'ひいて', 'tarik (bentuk て)', 'pull (て-form)', '引いて'),
    word('use-v', 'つかう', 'menggunakan', 'to use', '使う'),
    form('use-masu', 'つかいます', 'menggunakan (sopan)', 'use (polite)', '使います'),
    form('use-te', 'つかって', 'gunakan (bentuk て)', 'use (て-form)', '使って'),
    word('borrow-v', 'かりる', 'meminjam', 'to borrow', '借りる'),
    form('borrow-masu', 'かります', 'meminjam (sopan)', 'borrow (polite)', '借ります'),
    form('borrow-te', 'かりて', 'pinjam (bentuk て)', 'borrow (て-form)', '借りて'),
    word('lend-v', 'かす', 'meminjamkan', 'to lend', '貸す'),
    form('lend-masu', 'かします', 'meminjamkan (sopan)', 'lend (polite)', '貸します'),
    form('lend-te', 'かして', 'pinjamkan (bentuk て)', 'lend (て-form)', '貸して'),
    word('dame-na', 'だめ', 'tidak boleh, gagal', 'no good, not allowed', '駄目'),
    word('prohibited', 'きんし', 'dilarang (papan tanda)', 'prohibited', '禁止'),
    word('touch-v', 'さわる', 'menyentuh', 'to touch', '触る'),
    form('touch-masu', 'さわります', 'menyentuh (sopan)', 'touch (polite)', '触ります'),
    form('touch-te', 'さわって', 'sentuh (bentuk て)', 'touch (て-form)', '触って'),
    form('take-photo-te', 'とって', 'memotret (bentuk て)', 'take a photo (て-form)', '撮って'),
    form('enter-te', 'はいって', 'masuk (bentuk て)', 'enter (て-form)', '入って'),
    form('leave-te', 'でて', 'keluar (bentuk て)', 'exit, leave (て-form)', '出て'),
    form('turn-te', 'まがって', 'belok (bentuk て)', 'turn (て-form)', '曲がって'),
    form('cross-te', 'わたって', 'menyeberang (bentuk て)', 'cross (て-form)', '渡って'),
    form('go-te', 'いって', 'pergi (bentuk て)', 'go (て-form)', '行って'),
]

P = Paw(24, text('Minta izin, pahami larangan, dan arah mata angin', 'Ask permission, rules, and compass directions'),
        WORDS, [], {
    'temoii': {'title': 'Vてもいいですか',
               'reason': text('Minta izin pakai Vて + もいいですか; jawab はい、いいですよ.',
                              'Ask permission with Vて + もいいですか; reply はい、いいですよ.')},
    'tewa-ikemasen': {'title': 'Vてはいけません',
                      'reason': text('Larangan tegas pakai Vて + はいけません (dilarang ...).',
                                     'Strict prohibition uses Vて + はいけません (must not ...).')},
    'te-seq': {'title': 'V1て、V2',
               'reason': text('Rangkai dua aksi berurutan dengan V1て、V2: keluar lalu belok.',
                              'Chain two actions in order with V1て、V2: exit, then turn.')},
}, prev='paw-23')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('東', 'east', 'ひがし'),
     'example': {'jp': '東口', 'kana': 'ひがしぐち', 'meaning': text('pintu timur', 'east exit')}},
    {**carrier('西', 'west', 'にし'),
     'example': {'jp': '西口', 'kana': 'にしぐち', 'meaning': text('pintu barat', 'west exit')}},
    {**carrier('北', 'north', 'きた'),
     'example': {'jp': '北口', 'kana': 'きたぐち', 'meaning': text('pintu utara', 'north exit')}},
    {**carrier('南', 'south', 'みなみ'),
     'example': {'jp': '南口', 'kana': 'みなみぐち', 'meaning': text('pintu selatan', 'south exit')}},
    {**carrier('口', 'mouth', 'くち'),
     'example': {'jp': '入口', 'kana': 'いりぐち', 'meaning': text('pintu masuk', 'entrance')}},
]

MAY_PHOTO = L('{here}で{photo}を{take-photo-te}もいいですか', 'Bolehkah saya memotret di sini?',
              'May I take photos here?', 'temoii')
YES_FINE = L('{yes}、いいですよ', 'Ya, boleh.', 'Yes, go ahead.', None)
MAY_SIT = L('{here}に{sit-te}もいいですか', 'Bolehkah saya duduk di sini?', 'May I sit here?', 'temoii')
MAY_USE = L('{this-n}{pen}を{use-te}もいいですか', 'Bolehkah saya memakai pena ini?',
            'May I use this pen?', 'temoii')
MAY_BORROW = L('{this-n}{book}を{borrow-te}もいいですか', 'Bolehkah saya meminjam buku ini?',
               'May I borrow this book?', 'temoii')
MAY_USE_BOOK = L('{this-n}{book}を{use-te}もいいですか', 'Bolehkah saya memakai buku ini?',
                 'May I use this book?', 'temoii')
MAY_BORROW_PEN = L('{this-n}{pen}を{borrow-te}もいいですか', 'Bolehkah saya meminjam pena ini?',
                   'May I borrow this pen?', 'temoii')
MAY_ENTER = L('{here}に{enter-te}もいいですか', 'Bolehkah saya masuk ke sini?', 'May I enter here?', 'temoii')
LEND_PLEASE = L('{umbrella}を{lend-te}ください', 'Tolong pinjamkan payungnya.', 'Please lend me an umbrella.', None)

NO_PHOTO = L('{here}で{photo}を{take-photo-te}はいけません', 'Dilarang memotret di sini.',
             'You must not take photos here.', 'tewa-ikemasen')
NO_ENTER = L('{here}に{enter-te}はいけません', 'Dilarang masuk ke sini.', 'You must not enter here.', 'tewa-ikemasen')
NO_TOUCH = L('{deer}に{touch-te}はいけません', 'Dilarang menyentuh rusa.', 'You must not touch the deer.', 'tewa-ikemasen')
NO_USE = L('{here}で{car}を{use-te}はいけません', 'Dilarang memakai mobil di sini.',
           'You must not use a car here.', 'tewa-ikemasen')
NO_DAME = L('{no}、{dame-na}です', 'Tidak, tidak boleh.', 'No, that is not allowed.', None)
PHOTO_PROHIBITED = L('{photo}は{prohibited}です', 'Dilarang memotret (papan tanda).',
                     'Photography is prohibited.', None)
PUSH_DOOR = L('{this-n}{door}を{push-te}ください', 'Tolong dorong pintu ini.', 'Please push this door.', None)
PULL_DOOR = L('{that-n}{door}を{pull-te}ください', 'Tolong tarik pintu itu.', 'Please pull that door.', None)

EXIT_TURN_RIGHT = L('{east-exit}を{leave-te}、{right}に{turn-te}ください',
                    'Keluar dari pintu timur, lalu belok kanan.',
                    'Exit the east gate, then turn right.', 'te-seq')
CROSS_TURN_LEFT = L('{traffic-light}を{cross-te}、{left}に{turn-te}ください',
                    'Seberangi lampu lalu lintas, lalu belok kiri.',
                    'Cross at the traffic light, then turn left.', 'te-seq')
STRAIGHT_INTERSECTION = L('{straight}{go-te}、{intersection}を{right}に{turn-te}ください',
                          'Jalan lurus, lalu di persimpangan belok kanan.',
                          'Go straight, then turn right at the intersection.', 'te-seq')
WEST_TO_HONDORI = L('{west-exit}を{leave-te}、{hondori}へ{go-masu}',
                    'Keluar dari pintu barat, lalu pergi ke Jalan Hondōri.',
                    'Exit the west gate, then go to Hondōri Street.', 'te-seq')
EAST_TO_HONDORI = L('{east-exit}を{leave-te}、{hondori}へ{go-masu}',
                    'Keluar dari pintu timur, lalu pergi ke Jalan Hondōri.',
                    'Exit the east gate, then go to Hondōri Street.', 'te-seq')
EXIT_TURN_LEFT = L('{east-exit}を{leave-te}、{left}に{turn-te}ください',
                   'Keluar dari pintu timur, lalu belok kiri.',
                   'Exit the east gate, then turn left.', 'te-seq')
WEST_TURN_RIGHT = L('{west-exit}を{leave-te}、{right}に{turn-te}ください',
                    'Keluar dari pintu barat, lalu belok kanan.',
                    'Exit the west gate, then turn right.', 'te-seq')
CROSS_TURN_RIGHT = L('{traffic-light}を{cross-te}、{right}に{turn-te}ください',
                     'Seberangi lampu lalu lintas, lalu belok kanan.',
                     'Cross at the traffic light, then turn right.', 'te-seq')
NORTH_SOUTH = L('{north-exit}と{south-exit}の{middle}に{shop}が{aru-masu}',
                'Di tengah antara pintu utara dan pintu selatan ada toko.',
                'There is a shop right between the north exit and south exit.', None)
COMPASS_FOUR = L('{east}と{west}と{south}と{north}です', 'Timur, barat, selatan, dan utara.',
                 'East, west, south, and north.', None)

GROUPS = {
    'compass': ['east', 'west', 'south', 'mouth', 'middle'],
    'exits': ['east-exit', 'west-exit', 'north-exit', 'south-exit'],
    'street': ['traffic-light', 'intersection', 'hondori'],
    'actions1': ['push-v', 'pull-v', 'use-v', 'borrow-v', 'lend-v'],
    'actions2': ['touch-v', 'dame-na', 'prohibited'],
    'polite': ['push-masu', 'pull-masu', 'use-masu', 'borrow-masu', 'lend-masu', 'touch-masu'],
    'te-act': ['push-te', 'pull-te', 'use-te', 'borrow-te', 'lend-te', 'touch-te'],
    'te-dir': ['enter-te', 'leave-te', 'turn-te', 'cross-te', 'go-te'],
}

PAW24 = P.build([
    step('one', 'Minta izin', 'Ask permission', [
        {'words': [*GROUPS['actions1'], 'use-masu', 'borrow-masu', 'lend-masu',
                   'use-te', 'borrow-te', 'lend-te', 'take-photo-te', 'enter-te']},
        P.pattern('temoii', 'Minta izin: Vて + もいいですか. Jawab: はい、いいですよ.',
                  'Ask permission: Vて + もいいですか. Reply: はい、いいですよ.', MAY_PHOTO, MAY_SIT),
    ], [
        understand('perm-listen', 'listen', [MAY_PHOTO, YES_FINE], [MAY_SIT, YES_FINE], [MAY_BORROW, YES_FINE]),
        understand('perm-read', 'read', [MAY_USE], [MAY_ENTER], [LEND_PLEASE]),
        understand('perm-read-2', 'read', [MAY_BORROW], [MAY_USE_BOOK], [MAY_USE]),
        understand('perm-read-3', 'read', [MAY_USE_BOOK], [MAY_BORROW], [MAY_BORROW_PEN]),
        understand('perm-read-4', 'read', [MAY_BORROW_PEN], [MAY_USE], [MAY_BORROW]),
        P.write('perm-photo-guided', 'temoii', '{here}で{photo}を{take-photo-te}もいいですか',
                'Tanya apakah boleh memotret di sini.', 'Ask if you may take photos here.'),
        P.write('perm-sit-guided', 'temoii', '{here}に{sit-te}もいいですか',
                'Tanya apakah boleh duduk di sini.', 'Ask if you may sit here.'),
        match('actions1-words', GROUPS['actions1']),
        match('perm-masu-words', ['use-masu', 'borrow-masu', 'lend-masu', 'enter-te']),
        match('perm-te-words', ['use-te', 'borrow-te', 'lend-te', 'take-photo-te']),
    ]),
    step('two', 'Pahami larangan', 'Understand prohibitions', [
        {'words': [*GROUPS['actions2'], 'push-masu', 'pull-masu', 'touch-masu',
                   'push-te', 'pull-te', 'touch-te']},
        P.pattern('tewa-ikemasen', 'Larangan tegas: Vて + はいけません (dilarang ...).',
                  'Strict rule: Vて + はいけません (must not ...).', NO_PHOTO, NO_ENTER),
    ], [
        understand('ban-listen', 'listen', [MAY_ENTER, NO_DAME], [MAY_PHOTO, YES_FINE], [NO_TOUCH]),
        understand('ban-read', 'read', [NO_PHOTO], [PHOTO_PROHIBITED], [NO_USE]),
        understand('door-read', 'read', [PUSH_DOOR], [PULL_DOOR], [NO_ENTER]),
        P.write('ban-enter-guided', 'tewa-ikemasen', '{here}に{enter-te}はいけません',
                'Bilang: “Dilarang masuk ke sini.”', 'Say: “You must not enter here.”'),
        P.write('ban-touch-guided', 'tewa-ikemasen', '{deer}に{touch-te}はいけません',
                'Bilang: “Dilarang menyentuh rusa.”', 'Say: “You must not touch the deer.”'),
        match('actions2-words', ['touch-v', 'touch-masu', 'dame-na', 'prohibited', 'touch-te']),
        match('push-pull-words', ['push-masu', 'pull-masu', 'push-te', 'pull-te']),
    ]),
    step('three', 'Arah mata angin & petunjuk jalan', 'Compass directions & wayfinding', [
        {'words': [*GROUPS['compass'], *GROUPS['exits'], *GROUPS['street'],
                   'leave-te', 'turn-te', 'cross-te', 'go-te']},
        P.pattern('te-seq', 'Rangkai dua langkah: V1て、V2 (keluar lalu belok).',
                  'Chain two steps: V1て、V2 (exit, then turn).', EXIT_TURN_RIGHT, CROSS_TURN_LEFT),
        {'carrier': '東'},
        {'carrier': '西'},
        {'carrier': '北'},
        {'carrier': '南'},
        {'carrier': '口'},
    ], [
        understand('dir-listen', 'listen', [EXIT_TURN_RIGHT], [CROSS_TURN_LEFT], [WEST_TO_HONDORI]),
        understand('dir-read', 'read', [STRAIGHT_INTERSECTION], [NORTH_SOUTH], [COMPASS_FOUR]),
        understand('dir-read-2', 'read', [EXIT_TURN_LEFT], [EXIT_TURN_RIGHT], [CROSS_TURN_LEFT]),
        understand('dir-read-3', 'read', [CROSS_TURN_RIGHT], [CROSS_TURN_LEFT], [EXIT_TURN_RIGHT]),
        understand('dir-read-4', 'read', [WEST_TO_HONDORI], [WEST_TURN_RIGHT], [EAST_TO_HONDORI]),
        understand('dir-read-5', 'read', [WEST_TURN_RIGHT], [WEST_TO_HONDORI], [EXIT_TURN_RIGHT]),
        understand('dir-read-6', 'read', [EAST_TO_HONDORI], [EXIT_TURN_RIGHT], [WEST_TO_HONDORI]),
        P.carrier('carrier-east', 'east', ['east', 'west', 'south']),
        P.carrier('carrier-west', 'west', ['west', 'east', 'north']),
        P.carrier('carrier-north', 'north', ['north', 'south', 'east']),
        P.carrier('carrier-south', 'south', ['south', 'north', 'west']),
        P.carrier('carrier-mouth', 'mouth', ['mouth', 'east', 'west']),
        P.write('seq-exit-guided', 'te-seq', '{east-exit}を{leave-te}{right}に{turn-te}ください',
                'Bilang: “Keluar dari pintu timur, lalu belok kanan.”',
                'Say: “Exit the east gate, then turn right.”'),
        P.write('seq-cross-guided', 'te-seq', '{traffic-light}を{cross-te}{left}に{turn-te}ください',
                'Bilang: “Seberangi lampu lalu lintas, lalu belok kiri.”',
                'Say: “Cross at the traffic light, then turn left.”'),
        match('compass-words', GROUPS['compass']),
        match('exits-words', GROUPS['exits']),
        match('street-words', ['traffic-light', 'intersection', 'hondori', 'leave-te']),
        match('te-dir-words', ['turn-te', 'cross-te', 'go-te', 'leave-te']),
    ]),
    step('four', 'Pagi di Kuil Miyajima', 'Morning at Miyajima Shrine', [], [
        understand('mix-listen', 'listen', [MAY_PHOTO, NO_DAME], [MAY_BORROW, YES_FINE], [EXIT_TURN_RIGHT]),
        understand('mix-read', 'read', [NO_TOUCH], [WEST_TO_HONDORI], [NORTH_SOUTH]),
        P.write('perm-transfer', 'temoii', '{this-n}{book}を{borrow-te}もいいですか',
                'Tanya apakah boleh meminjam buku ini.', 'Ask if you may borrow this book.'),
        P.write('ban-transfer', 'tewa-ikemasen', '{here}で{photo}を{take-photo-te}はいけません',
                'Bilang: “Dilarang memotret di sini.”', 'Say: “You must not take photos here.”'),
        P.write('seq-transfer', 'te-seq',
                [f'{{west-exit}}を{{leave-te}}{{hondori}}{p}{v}'
                 for p in ('へ', 'に') for v in ('{go-masu}', '{go-te}ください')],
                'Bilang: “Keluar dari pintu barat, lalu pergi ke Jalan Hondōri.”',
                'Say: “Exit the west gate, then go to Hondōri Street.”'),
    ]),
    step('palm', 'Minta izin, larangan, dan arah mata angin', 'Ask permission, rules, and compass directions', [], [
        P.write('palm-perm', 'temoii', '{this-n}{pen}を{use-te}もいいですか',
                'Tanya apakah boleh memakai pena ini.', 'Ask if you may use this pen.'),
        P.write('palm-ban', 'tewa-ikemasen', '{here}に{enter-te}はいけません',
                'Bilang: “Dilarang masuk ke sini.”', 'Say: “You must not enter here.”'),
        P.write('palm-seq', 'te-seq', '{east-exit}を{leave-te}{right}に{turn-te}ください',
                'Bilang: “Keluar dari pintu timur, lalu belok kanan.”',
                'Say: “Exit the east gate, then turn right.”'),
        understand('palm-listen', 'listen', [MAY_PHOTO, NO_DAME], [MAY_SIT, YES_FINE], [CROSS_TURN_LEFT]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-perm', 'temoii', '{here}に{enter-te}もいいですか',
                'Tanya apakah boleh masuk ke sini.', 'Ask if you may enter here.'),
        P.write('review-ban', 'tewa-ikemasen', '{here}で{car}を{use-te}はいけません',
                'Bilang: “Dilarang memakai mobil di sini.”', 'Say: “You must not use a car here.”'),
        P.write('review-seq', 'te-seq', '{straight}{go-te}{intersection}を{right}に{turn-te}ください',
                'Bilang: “Jalan lurus, lalu di persimpangan belok kanan.”',
                'Say: “Go straight, then turn right at the intersection.”'),
        understand('review-listen', 'listen', [MAY_BORROW, YES_FINE],
                   [MAY_ENTER, NO_DAME], [EXIT_TURN_RIGHT, CROSS_TURN_LEFT]),
        *(match(f'review-words-{name}', words) for name, words in {
            'compass': GROUPS['compass'],
            'exits': GROUPS['exits'],
            'street': GROUPS['street'],
            'actions1': GROUPS['actions1'],
            'actions2': ['touch-v', 'dame-na', 'prohibited', 'take-photo-te'],
            'polite1': ['push-masu', 'pull-masu', 'use-masu'],
            'polite2': ['borrow-masu', 'lend-masu', 'touch-masu'],
            'te-act1': ['push-te', 'pull-te', 'use-te'],
            'te-act2': ['borrow-te', 'lend-te', 'touch-te'],
            'te-dir': GROUPS['te-dir'],
        }.items()),
    ]),
])
