from pawkit import Paw, first_utterance, match, step, text, understand, word

WORDS = [
    word('what', 'なん', 'apa', 'what', '何', 'なに'),
    word('this', 'これ', 'ini', 'this one'),
    word('that', 'それ', 'itu (dekat kamu)', 'that one (near you)'),
    word('over', 'あれ', 'yang di sana', 'that one over there'),
    word('which', 'どれ', 'yang mana', 'which one'),
    word('this-n', 'この', 'ini (+ benda)', 'this (+ noun)'),
    word('that-n', 'その', 'itu (+ benda)', 'that (+ noun)'),
    word('over-n', 'あの', 'di sana itu (+ benda)', 'that over there (+ noun)'),
    word('which-n', 'どの', 'yang mana (+ benda)', 'which (+ noun)'),
    word('school', 'がっこう', 'sekolah', 'school', '学校'),
    word('university', 'だいがく', 'universitas', 'university', '大学'),
    word('classroom', 'きょうしつ', 'ruang kelas', 'classroom', '教室'),
    word('book', 'ほん', 'buku', 'book', '本'),
    word('notebook', 'ノート', 'buku tulis', 'notebook'),
    word('pencil', 'えんぴつ', 'pensil', 'pencil', '鉛筆'),
    word('pen', 'ペン', 'pena', 'pen'),
    word('eraser', 'けしゴム', 'penghapus', 'eraser', '消しゴム'),
    word('dictionary', 'じしょ', 'kamus', 'dictionary', '辞書'),
    word('paper', 'かみ', 'kertas', 'paper', '紙'),
    word('desk', 'つくえ', 'meja', 'desk', '机'),
    word('chair', 'いす', 'kursi', 'chair', '椅子', 'イス'),
    word('bag', 'かばん', 'tas', 'bag', '鞄', 'カバン'),
    word('ballpoint', 'ボールペン', 'bolpoin', 'ballpoint pen'),
]

CARRIERS = [
    {'char': '学', 'word': 'student', 'jp': '学生', 'reading': 'がく'},
    {'char': '生', 'word': 'student', 'jp': '学生', 'reading': 'せい'},
    {'char': '何', 'word': 'what', 'jp': '何', 'reading': 'なん'},
    {'char': '本', 'word': 'book', 'jp': '本', 'reading': 'ほん'},
]

P = Paw(3, text('Tunjuk benda di kelas', 'Point at things in class'), WORDS, CARRIERS, {
    'kosoa': {'title': 'これ・それ・あれ',
              'reason': text('Pilih これ, それ, atau あれ sesuai letak benda.', 'Pick これ, それ or あれ by where it is.')},
    'ask': {'title': 'なんですか・どれですか',
            'reason': text('Tanya dengan なんですか atau どれですか.', 'Ask with なんですか or どれですか.')},
    'kono': {'title': 'この・その・あの＋N',
             'reason': text('Taruh この, その, atau あの tepat sebelum kata benda.', 'Put この, その or あの right before the noun.')},
}, prev='paw-02')
L = P.line

THIS_BOOK = L('{this}は{book}です', 'Ini adalah buku.', 'This is a book.', 'kosoa')
THAT_BOOK = L('{that}は{book}です', 'Itu adalah buku.', 'That is a book.', 'kosoa')
THIS_PEN = L('{this}は{pen}です', 'Ini adalah pena.', 'This is a pen.', 'kosoa')
THAT_PENCIL = L('{that}は{pencil}です', 'Itu adalah pensil.', 'That is a pencil.', 'kosoa')
OVER_NOTEBOOK = L('{over}は{notebook}です', 'Yang di sana adalah buku tulis.', 'That one over there is a notebook.', 'kosoa')
THIS_NOTEBOOK = L('{this}は{notebook}です', 'Ini adalah buku tulis.', 'This is a notebook.', 'kosoa')
THIS_PENCIL = L('{this}は{pencil}です', 'Ini adalah pensil.', 'This is a pencil.', 'kosoa')

THAT_WHAT = L('{that}は{what}ですか', 'Itu apa?', 'What is that?', 'ask')
THIS_WHAT = L('{this}は{what}ですか', 'Ini apa?', 'What is this?', 'ask')
THIS_DICTIONARY = L('{this}は{dictionary}です', 'Ini adalah kamus.', 'This is a dictionary.', 'kosoa')
THAT_DICTIONARY = L('{that}は{dictionary}です', 'Itu adalah kamus.', 'That is a dictionary.', 'kosoa')
THIS_PAPER = L('{this}は{paper}です', 'Ini adalah kertas.', 'This is paper.', 'kosoa')
DICTIONARY_WHICH = L('{dictionary}は{which}ですか', 'Kamusnya yang mana?', 'Which one is the dictionary?', 'ask')
ERASER_WHICH = L('{eraser}は{which}ですか', 'Penghapusnya yang mana?', 'Which one is the eraser?', 'ask')
THAT_ERASER = L('{that}は{eraser}です', 'Itu adalah penghapus.', 'That is an eraser.', 'kosoa')

THIS_BOOK_DICTIONARY = L('{this-n}{book}は{dictionary}です', 'Buku ini adalah kamus.', 'This book is a dictionary.', 'kono')
OVER_TEACHER = L('{over-n}{person}は{teacher}です', 'Orang di sana itu adalah guru.', 'That person over there is a teacher.', 'kono')
THAT_PEN_BALLPOINT = L('{that-n}{pen}は{ballpoint}です', 'Pena itu adalah bolpoin.', 'That pen is a ballpoint pen.', 'kono')
THIS_PEN_BALLPOINT = L('{this-n}{pen}は{ballpoint}です', 'Pena ini adalah bolpoin.', 'This pen is a ballpoint pen.', 'kono')
WHICH_BOOK = L('{which-n}{book}ですか', 'Buku yang mana?', 'Which book?', 'kono')
THIS_BOOK_ANSWER = L('{this-n}{book}です', 'Buku yang ini.', 'This book.', 'kono')
THAT_BOOK_ANSWER = L('{that-n}{book}です', 'Buku yang itu.', 'That book.', 'kono')
OVER_DESK_TEACHER = L('{over-n}{desk}は{teacher}の{desk}です', 'Meja di sana itu meja guru.', 'That desk over there is the teacher’s desk.', 'kono')
THIS_BAG_FRIEND = L('{this-n}{bag}は{friend}の{bag}です', 'Tas ini tas teman.', 'This bag is a friend’s bag.', 'kono')

GROUPS = [
    ['this', 'that', 'over', 'book'],
    ['notebook', 'pen', 'pencil'],
    ['what', 'which', 'dictionary'],
    ['paper', 'eraser', 'ballpoint'],
    ['this-n', 'that-n', 'over-n', 'which-n'],
    ['school', 'university', 'classroom'],
    ['desk', 'chair', 'bag'],
]
REVIEW_GROUPS = [
    ['this', 'that', 'over', 'which'],
    ['this-n', 'that-n', 'over-n', 'which-n'],
    ['what', 'book', 'notebook', 'pen'],
    ['pencil', 'eraser', 'ballpoint', 'dictionary'],
    ['paper', 'desk', 'chair', 'bag'],
    ['school', 'university', 'classroom'],
]

PAW03 = P.build([
    step('one', 'Tunjuk benda', 'Point at things', [
        {'words': [*GROUPS[0], *GROUPS[1]]},
        P.pattern('kosoa', 'これ dekat kamu, それ dekat lawan bicara, あれ jauh dari kalian.',
                  'これ is near you, それ near the listener, あれ far from you both.', THIS_BOOK, THAT_PENCIL),
    ], [
        understand('kosoa-listen', 'listen', [THIS_BOOK], [THAT_BOOK], [THIS_PEN]),
        understand('kosoa-read', 'read', [OVER_NOTEBOOK], [THIS_NOTEBOOK], [THAT_PENCIL]),
        P.write('kosoa-guided', 'kosoa', '{this}は{book}です',
                'Kamu pegang buku. Bilang ini buku.', 'You hold a book. Say this is a book.'),
        match('kosoa-words', GROUPS[0]),
        match('things-words', GROUPS[1]),
    ]),
    step('two', 'Tanya benda', 'Ask about things', [
        {'words': [*GROUPS[2], *GROUPS[3]]},
        P.pattern('ask', 'なん artinya apa. どれ untuk tanya yang mana.',
                  'なん means what. どれ asks which one.', THAT_WHAT, DICTIONARY_WHICH),
    ], [
        understand('ask-listen', 'listen', [THAT_WHAT, THIS_DICTIONARY],
                   [THIS_WHAT, THAT_DICTIONARY], [THAT_WHAT, THIS_PAPER]),
        understand('ask-read', 'read', [ERASER_WHICH], [THAT_ERASER], [THIS_WHAT]),
        P.write('ask-guided', 'ask', '{that}は{what}ですか',
                'Temanmu pegang sesuatu. Tanya itu apa.', 'Your friend holds something. Ask what it is.'),
        match('ask-words', GROUPS[2]),
        match('class-words', GROUPS[3]),
    ]),
    step('three', 'Tunjuk dengan kata benda', 'Point with a noun', [
        {'words': list(GROUPS[4])},
        P.pattern('kono', 'この, その, あの, どの selalu diikuti kata benda.',
                  'この, その, あの and どの always come before a noun.', THIS_BOOK_DICTIONARY, OVER_TEACHER),
    ], [
        understand('kono-listen', 'listen', [THAT_PEN_BALLPOINT], [THIS_PEN_BALLPOINT], [OVER_TEACHER]),
        first_utterance('kono-dialog', [WHICH_BOOK, THIS_BOOK_ANSWER], THAT_BOOK_ANSWER, THIS_BOOK_DICTIONARY),
        P.write('kono-guided', 'kono', '{this-n}{pen}は{ballpoint}です',
                'Bilang: “Pena ini bolpoin.”', 'Say: “This pen is a ballpoint pen.”'),
        match('kono-words', GROUPS[4]),
    ]),
    step('four', 'Di kelas', 'In class', [
        {'words': list(GROUPS[5])},
        {'words': list(GROUPS[6])},
        *({'carrier': c['char']} for c in CARRIERS),
    ], [
        P.carrier('carrier-student', 'student', ['student', 'what', 'book']),
        P.carrier('carrier-what', 'what', ['student', 'what', 'book']),
        P.carrier('carrier-book', 'book', ['student', 'what', 'book']),
        match('school-words', GROUPS[5]),
        match('furniture-words', GROUPS[6]),
        P.write('ask-transfer', 'ask', '{over}は{what}ですか',
                'Ada benda jauh di sana. Tanya itu apa.', 'Something is over there. Ask what it is.'),
        P.write('kono-transfer', 'kono', ['{over-n}{desk}は{teacher}の{desk}です', '{over-n}{desk}は{teacher}のです'],
                'Bilang: “Meja di sana itu meja guru.”', 'Say: “That desk over there is the teacher’s desk.”'),
    ]),
    step('palm', 'Tunjuk benda di kelas', 'Point at things in class', [], [
        P.write('palm-kosoa', 'kosoa', '{that}は{dictionary}です',
                'Temanmu pegang kamus. Bilang itu kamus.', 'Your friend holds a dictionary. Say that is a dictionary.'),
        P.write('palm-ask', 'ask', '{this}は{what}ですか',
                'Kamu pegang sesuatu. Tanya ini apa.', 'You hold something. Ask what this is.'),
        P.write('palm-kono', 'kono', ['{this-n}{bag}は[{self}の]{friend}の{bag}です', '{this-n}{bag}は[{self}の]{friend}のです'],
                'Bilang: “Tas ini tas teman saya.”', 'Say: “This bag is my friend’s bag.”'),
        understand('palm-listen', 'listen', [THIS_WHAT, THAT_PENCIL],
                   [THAT_WHAT, THIS_PENCIL], [THIS_WHAT, THAT_BOOK]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-kosoa', 'kosoa', '{over}は{chair}です',
                'Ada kursi jauh di sana. Bilang itu kursi.', 'A chair is over there. Say that is a chair.'),
        P.write('review-ask', 'ask', '{dictionary}は{which}ですか',
                'Tanya kamusnya yang mana.', 'Ask which one is the dictionary.'),
        P.write('review-kono', 'kono', ['{that-n}{pencil}は{self}の{pencil}です', '{that-n}{pencil}は{self}のです'],
                'Temanmu pegang pensilmu. Bilang pensil itu pensilmu.', 'Your friend holds your pencil. Say that pencil is yours.'),
        understand('review-listen', 'listen', [OVER_TEACHER, THIS_BOOK_DICTIONARY],
                   [OVER_TEACHER, THIS_BOOK], [THAT_PEN_BALLPOINT, THIS_BOOK_DICTIONARY]),
        *(match(f'review-words-{i}', group) for i, group in enumerate(REVIEW_GROUPS, 1)),
    ]),
])
