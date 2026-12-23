import paw03  # noqa: F401  kata Paw 03 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings, extension=False, new_sense=False):
    return {**word(key, jp, id, en, *spellings, extension=extension, new_sense=new_sense), 'form': True}


NUMBERS = [
    word('zero', 'ゼロ', 'nol', 'zero', '0'),
    word('one', 'いち', 'satu', 'one', '一', '1'),
    word('two', 'に', 'dua', 'two', '二', '2'),
    word('three', 'さん', 'tiga', 'three', '三', '3', new_sense=True),
    word('four', 'よん', 'empat', 'four', '四', 'し', '4'),
    word('five', 'ご', 'lima', 'five', '五', '5'),
    word('six', 'ろく', 'enam', 'six', '六', '6'),
    word('seven', 'なな', 'tujuh', 'seven', '七', 'しち', '7'),
    word('eight', 'はち', 'delapan', 'eight', '八', '8'),
    word('nine', 'きゅう', 'sembilan', 'nine', '九', 'く', '9'),
    word('ten', 'じゅう', 'sepuluh', 'ten', '十', '10'),
]
TSU = [
    form('hitotsu', 'ひとつ', 'satu (buah)', 'one (thing)', '一つ', '1つ'),
    form('futatsu', 'ふたつ', 'dua (buah)', 'two (things)', '二つ', '2つ'),
    form('mittsu', 'みっつ', 'tiga (buah)', 'three (things)', '三つ', '3つ'),
    form('yottsu', 'よっつ', 'empat (buah)', 'four (things)', '四つ', '4つ'),
    form('itsutsu', 'いつつ', 'lima (buah)', 'five (things)', '五つ', '5つ'),
    form('muttsu', 'むっつ', 'enam (buah)', 'six (things)', '六つ', '6つ'),
    form('nanatsu', 'ななつ', 'tujuh (buah)', 'seven (things)', '七つ', '7つ'),
    form('yattsu', 'やっつ', 'delapan (buah)', 'eight (things)', '八つ', '8つ'),
    form('kokonotsu', 'ここのつ', 'sembilan (buah)', 'nine (things)', '九つ', '9つ'),
    form('too', 'とお', 'sepuluh (buah)', 'ten (things)', '十', new_sense=True),
]
COUNTERS = [
    form('mai', 'まい', 'lembar (benda tipis)', 'sheets (flat things)', '枚'),
    form('hon-counter', 'ほん', 'batang (benda panjang)', 'long things (counter)', '本', new_sense=True),
    form('ippon', 'いっぽん', 'satu batang', 'one long thing', '一本', '1本'),
    form('sanbon', 'さんぼん', 'tiga batang', 'three long things', '三本', '3本'),
    form('nin', 'にん', 'orang (hitungan)', 'people (counter)', '人'),
    form('hitori', 'ひとり', 'satu orang', 'one person', '一人', '1人'),
    form('futari', 'ふたり', 'dua orang', 'two people', '二人', '2人'),
]
EXTRA_COUNTERS = [
    form('ko', 'こ', 'buah (benda kecil)', 'small things (counter)', '個', extension=True),
    form('dai', 'だい', 'unit (mesin)', 'machines (counter)', '台', extension=True),
    form('hiki', 'ひき', 'ekor (hewan kecil)', 'small animals (counter)', '匹', extension=True),
    form('hai-counter', 'はい', 'gelas atau mangkuk', 'cups or bowls (counter)', '杯', extension=True, new_sense=True),
    form('satsu', 'さつ', 'buku (hitungan)', 'books (counter)', '冊', extension=True),
]
THINGS = [
    word('how-many', 'いくつ', 'berapa (buah)', 'how many'),
    word('box', 'はこ', 'kotak', 'box', '箱'),
    word('cup', 'コップ', 'gelas', 'glass'),
    word('plate', 'さら', 'piring', 'plate', '皿', 'おさら', 'お皿'),
]
AMOUNTS = [
    word('hundred', 'ひゃく', 'seratus', 'hundred', '百', '100'),
    word('thousand', 'せん', 'seribu', 'thousand', '千', '1000'),
    word('ten-thousand', 'まん', 'sepuluh ribu', 'ten thousand', '万'),
    word('half', 'はん', 'setengah', 'half', '半'),
    word('many', 'たくさん', 'banyak', 'a lot'),
    word('little', 'すこし', 'sedikit', 'a little', '少し'),
    word('gram', 'グラム', 'gram', 'gram'),
]

P = Paw(4, text('Hitung barang', 'Count things'),
        [*NUMBERS, *THINGS, *AMOUNTS, *TSU, *COUNTERS, *EXTRA_COUNTERS], [], {
    'tsu': {'title': 'いくつ、～つ',
            'reason': text('Hitung benda dengan bentuk ～つ.', 'Count things with the ～つ forms.')},
    'counter': {'title': '～まい、～ほん',
                'reason': text('Pakai まい untuk benda tipis, ほん untuk benda panjang.', 'Use まい for flat things, ほん for long things.')},
    'people': {'title': 'ひとり、ふたり、～にん',
               'reason': text('Hitung orang dengan ひとり, ふたり, atau ～にん.', 'Count people with ひとり, ふたり or ～にん.')},
}, prev='paw-03')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier(c, k, r, ex) for c, k, r, ex in [
        ('一', 'one', 'いち', 'hitotsu'), ('二', 'two', 'に', 'futari'), ('三', 'three', 'さん', 'sanbon'),
        ('四', 'four', 'よん', 'yottsu'), ('五', 'five', 'ご', 'itsutsu'), ('六', 'six', 'ろく', 'muttsu'),
        ('七', 'seven', 'なな', 'nanatsu'), ('八', 'eight', 'はち', 'yattsu')]
]

CUP_HOW = L('{cup}は{how-many}ですか', 'Gelasnya berapa?', 'How many glasses?', 'tsu')
CUP_TWO = L('{cup}は{futatsu}です', 'Gelasnya dua.', 'There are two glasses.', 'tsu')
CUP_THREE = L('{cup}は{mittsu}です', 'Gelasnya tiga.', 'There are three glasses.', 'tsu')
BOX_HOW = L('{box}は{how-many}ですか', 'Kotaknya berapa?', 'How many boxes?', 'tsu')
BOX_THREE = L('{box}は{mittsu}です', 'Kotaknya tiga.', 'There are three boxes.', 'tsu')
BOX_FOUR = L('{box}は{yottsu}です', 'Kotaknya empat.', 'There are four boxes.', 'tsu')
BOX_FIVE = L('{box}は{itsutsu}です', 'Kotaknya lima.', 'There are five boxes.', 'tsu')
PLATE_FIVE = L('{plate}は{itsutsu}です', 'Piringnya lima.', 'There are five plates.', 'tsu')
PLATE_FOUR = L('{plate}は{yottsu}です', 'Piringnya empat.', 'There are four plates.', 'tsu')
PLATE_HOW = L('{plate}は{how-many}ですか', 'Piringnya berapa?', 'How many plates?', 'tsu')
BOX_ONE = L('{box}は{hitotsu}です', 'Kotaknya satu.', 'There is one box.', 'tsu')
BOX_TWO = L('{box}は{futatsu}です', 'Kotaknya dua.', 'There are two boxes.', 'tsu')
CUP_FOUR = L('{cup}は{yottsu}です', 'Gelasnya empat.', 'There are four glasses.', 'tsu')
CUP_SIX = L('{cup}は{muttsu}です', 'Gelasnya enam.', 'There are six glasses.', 'tsu')
PLATE_TWO = L('{plate}は{futatsu}です', 'Piringnya dua.', 'There are two plates.', 'tsu')
PLATE_SIX = L('{plate}は{muttsu}です', 'Piringnya enam.', 'There are six plates.', 'tsu')

PAPER_TWO = L('{paper}は{two}{mai}です', 'Kertasnya dua lembar.', 'There are two sheets of paper.', 'counter')
PAPER_THREE = L('{paper}は{three}{mai}です', 'Kertasnya tiga lembar.', 'There are three sheets of paper.', 'counter')
PEN_ONE = L('{pen}は{ippon}です', 'Penanya satu batang.', 'There is one pen.', 'counter')
PEN_TWO = L('{pen}は{two}{hon-counter}です', 'Penanya dua batang.', 'There are two pens.', 'counter')
PENCIL_THREE = L('{pencil}は{sanbon}です', 'Pensilnya tiga batang.', 'There are three pencils.', 'counter')
PENCIL_ONE = L('{pencil}は{ippon}です', 'Pensilnya satu batang.', 'There is one pencil.', 'counter')
PAPER_ONE = L('{paper}は{one}{mai}です', 'Kertasnya satu lembar.', 'There is one sheet of paper.', 'counter')
PAPER_FOUR = L('{paper}は{four}{mai}です', 'Kertasnya empat lembar.', 'There are four sheets of paper.', 'counter')
PEN_THREE = L('{pen}は{sanbon}です', 'Penanya tiga batang.', 'There are three pens.', 'counter')
PENCIL_TWO = L('{pencil}は{two}{hon-counter}です', 'Pensilnya dua batang.', 'There are two pencils.', 'counter')

STUDENTS_TWO = L('{student}は{futari}です', 'Mahasiswanya dua orang.', 'There are two students.', 'people')
TEACHER_ONE = L('{teacher}は{hitori}です', 'Gurunya satu orang.', 'There is one teacher.', 'people')
FRIENDS_THREE = L('{friend}は{three}{nin}です', 'Temannya tiga orang.', 'There are three friends.', 'people')
FRIENDS_TWO = L('{friend}は{futari}です', 'Temannya dua orang.', 'There are two friends.', 'people')
STUDENTS_THREE = L('{student}は{three}{nin}です', 'Mahasiswanya tiga orang.', 'There are three students.', 'people')
TEACHER_TWO = L('{teacher}は{futari}です', 'Gurunya dua orang.', 'There are two teachers.', 'people')
FRIENDS_ONE = L('{friend}は{hitori}です', 'Temannya satu orang.', 'There is one friend.', 'people')
CHILD_FIVE = L('{child}は{five}{nin}です', 'Anaknya lima orang.', 'There are five children.', 'people')

keys = lambda entries: [e['key'] for e in entries]
GROUPS = {
    'n1': keys(NUMBERS[:6]),
    'n2': keys(NUMBERS[6:]),
    'things': keys(THINGS),
    't1': keys(TSU[:5]),
    't2': keys(TSU[5:]),
    'c1': ['mai', 'hon-counter', 'nin'],
    'c2': ['ippon', 'sanbon', 'hitori', 'futari'],
    'a1': ['hundred', 'thousand', 'ten-thousand', 'half'],
    'a2': ['many', 'little', 'gram'],
    'extra': keys(EXTRA_COUNTERS),
}
NUMBER_CHOICES = [['one', 'three', 'five'], ['two', 'four', 'eight'], ['six', 'seven', 'eight']]

PAW04 = P.build([
    step('one', 'Angka', 'Numbers', [
        {'words': [*GROUPS['n1'], *GROUPS['n2']]},
    ], [
        match('numbers-low', GROUPS['n1']),
        match('numbers-high', GROUPS['n2']),
    ]),
    step('two', 'Hitung dengan ～つ', 'Count with ～つ', [
        {'words': [*GROUPS['things'], *GROUPS['t1'], *GROUPS['t2']]},
        P.pattern('tsu', 'ひとつ sampai とお. いくつ artinya berapa.',
                  'ひとつ to とお. いくつ means how many.', BOX_HOW, BOX_THREE),
    ], [
        understand('tsu-listen', 'listen', [CUP_HOW, CUP_TWO], [CUP_HOW, CUP_THREE], [BOX_HOW, CUP_TWO]),
        understand('tsu-read', 'read', [PLATE_FIVE], [PLATE_FOUR], [BOX_FIVE]),
        understand('tsu-read-2', 'read', [PLATE_HOW, PLATE_FOUR], [PLATE_HOW, PLATE_FIVE], [BOX_HOW, PLATE_FOUR]),
        understand('tsu-read-3', 'read', [BOX_HOW, BOX_FIVE], [BOX_HOW, BOX_FOUR], [CUP_HOW, BOX_FIVE]),
        understand('tsu-read-4', 'read', [CUP_HOW, CUP_THREE], [CUP_HOW, CUP_TWO], [BOX_HOW, CUP_THREE]),
        understand('tsu-read-5', 'read', [BOX_ONE, PLATE_TWO], [BOX_ONE, PLATE_SIX], [BOX_TWO, PLATE_TWO]),
        understand('tsu-read-6', 'read', [CUP_FOUR, PLATE_SIX], [CUP_FOUR, PLATE_FIVE], [CUP_SIX, PLATE_SIX]),
        P.write('tsu-guided', 'tsu', '{box}は{mittsu}です',
                'Ada tiga kotak. Bilang kotaknya tiga.', 'There are three boxes. Say there are three.'),
        match('things-words', GROUPS['things']),
        match('tsu-low', GROUPS['t1']),
        match('tsu-high', GROUPS['t2']),
    ]),
    step('three', 'Pencacah', 'Counters', [
        {'words': ['mai', 'hon-counter', 'ippon', 'sanbon']},
        P.pattern('counter', 'まい untuk benda tipis, ほん untuk benda panjang.',
                  'まい for flat things, ほん for long things.', PAPER_TWO, PEN_ONE),
        {'words': ['nin', 'hitori', 'futari']},
        P.pattern('people', 'ひとり, ふたり, lalu angka＋にん.',
                  'ひとり, ふたり, then number＋にん.', STUDENTS_TWO, FRIENDS_THREE),
    ], [
        understand('counter-listen', 'listen', [PAPER_TWO], [PAPER_THREE], [PEN_TWO]),
        understand('counter-read', 'read', [PENCIL_THREE], [PENCIL_ONE], [PAPER_THREE]),
        understand('counter-read-2', 'read', [PAPER_THREE, PEN_TWO], [PAPER_THREE, PEN_THREE], [PAPER_FOUR, PEN_TWO]),
        understand('counter-read-3', 'read', [PENCIL_ONE, PAPER_FOUR], [PENCIL_ONE, PAPER_ONE], [PENCIL_TWO, PAPER_FOUR]),
        P.write('counter-guided', 'counter', '{paper}は{two}{mai}です',
                'Ada dua lembar kertas. Bilang jumlahnya.', 'There are two sheets of paper. Say how many.'),
        understand('people-listen', 'listen', [TEACHER_ONE], [STUDENTS_TWO], [FRIENDS_THREE]),
        understand('people-read-2', 'read', [STUDENTS_THREE, TEACHER_TWO],
                   [STUDENTS_THREE, TEACHER_ONE], [STUDENTS_TWO, TEACHER_TWO]),
        understand('people-read-3', 'read', [FRIENDS_TWO, CHILD_FIVE],
                   [FRIENDS_TWO, FRIENDS_ONE], [FRIENDS_ONE, CHILD_FIVE]),
        P.write('people-guided', 'people', '{friend}は{futari}です',
                'Temanmu dua orang. Bilang jumlahnya.', 'You have two friends here. Say how many.'),
        match('counter-words', GROUPS['c1']),
        match('counted-words', GROUPS['c2']),
    ]),
    step('four', 'Jumlah besar dan kecil', 'Big and small amounts', [
        {'words': [*GROUPS['a1'], *GROUPS['a2']]},
        {'words': list(GROUPS['extra'])},
        *({'carrier': c['char']} for c in CARRIERS),
    ], [
        P.carrier('carrier-three', 'three', NUMBER_CHOICES[0]),
        P.carrier('carrier-four', 'four', NUMBER_CHOICES[1]),
        P.carrier('carrier-seven', 'seven', NUMBER_CHOICES[2]),
        P.carrier('carrier-one', 'one', NUMBER_CHOICES[0]),
        match('amount-big', GROUPS['a1']),
        match('amount-small', GROUPS['a2']),
        match('extra-counters', GROUPS['extra']),
        P.write('tsu-transfer', 'tsu', '{cup}は{yottsu}です',
                'Ada empat gelas. Bilang jumlahnya.', 'There are four glasses. Say how many.'),
        P.write('counter-transfer', 'counter', '{pen}は{ippon}です',
                'Ada satu pena. Bilang jumlahnya.', 'There is one pen. Say how many.'),
        P.write('people-transfer', 'people', '{student}は{three}{nin}です',
                'Mahasiswanya tiga orang. Bilang jumlahnya.', 'There are three students. Say how many.'),
    ]),
    step('palm', 'Hitung barang', 'Count things', [], [
        P.write('palm-tsu', 'tsu', '{plate}は{futatsu}です',
                'Ada dua piring. Sebut jumlahnya.', 'There are two plates. Say how many.'),
        P.write('palm-counter', 'counter', '{pencil}は{sanbon}です',
                'Ada tiga pensil. Sebut jumlahnya.', 'There are three pencils. Say how many.'),
        P.write('palm-people', 'people', '{teacher}は{hitori}です',
                'Gurunya satu orang. Sebut jumlahnya.', 'There is one teacher. Say how many.'),
        understand('palm-listen', 'listen', [BOX_HOW, BOX_FOUR], [BOX_HOW, BOX_THREE], [CUP_HOW, BOX_FOUR]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-tsu', 'tsu', '{box}は{itsutsu}です',
                'Ada lima kotak. Sebut jumlahnya.', 'There are five boxes. Say how many.'),
        P.write('review-counter', 'counter', '{paper}は{three}{mai}です',
                'Ada tiga lembar kertas. Sebut jumlahnya.', 'There are three sheets of paper. Say how many.'),
        P.write('review-people', 'people', '{student}は{futari}です',
                'Mahasiswanya dua orang. Sebut jumlahnya.', 'There are two students. Say how many.'),
        understand('review-listen', 'listen', [PAPER_TWO, FRIENDS_THREE],
                   [PAPER_THREE, FRIENDS_THREE], [PAPER_TWO, STUDENTS_THREE]),
        *(match(f'review-{name}', GROUPS[name]) for name in ['n1', 'n2', 'things', 't1', 't2', 'c1', 'c2', 'a1', 'a2']),
    ]),
])
