def text(id, en):
    return {'id': id, 'en': en}


def word(key, jp, id, en):
    return {'key': key, 'jp': jp, 'meaning': text(id, en)}


def line(pattern, predicate, topic='self'):
    return {'pattern': pattern, 'predicate': predicate, 'topic': topic}


def understand(key, modality, lines, distractors, answer=0):
    choices = [*distractors]
    choices.insert(answer, lines)
    return {'key': key, 'kind': modality, 'lines': lines, 'choices': choices, 'answer': answer}


def write(key, target, id, en, **kwargs):
    return {'key': key, 'kind': 'write', 'target': target, 'prompt': text(id, en), **kwargs}


def match(key, words):
    return {'key': key, 'kind': 'match', 'words': words}


def marks():
    """Kartu ゛ dan ゜ tepat sebelum kata bertitik pertama (がくせい); dijelaskan lewat kana dan klip huruf, tanpa romaji."""
    def pair(source, target, id, en):
        return {'from': source, 'to': target, 'note': text(id, en)}
    return {'marks': {
        'title': text('Huruf bertitik', 'Marked letters'),
        'body': text('Dua titik kecil di pojok (が) bikin bunyinya lebih berat. Lingkaran kecil (ぱ) cuma ada di baris は. '
                     'Ketuk hurufnya untuk dengar.',
                     'Two small dots in the corner (が) make the sound heavier. The small circle (ぱ) only goes on the は row. '
                     'Tap a letter to listen.'),
        'pairs': [
            pair('か', 'が', 'dua titik', 'two dots'),
            pair('は', 'ば', 'dua titik', 'two dots'),
            pair('は', 'ぱ', 'lingkaran', 'circle'),
            pair('カ', 'ガ', 'sama di katakana', 'same in katakana'),
        ],
    }}


def step(key, id, en, cards, exercises):
    return {'key': key, 'title': text(id, en), 'cards': cards, 'exercises': exercises}


STUDENT = line('identity', 'student')
TEACHER = line('identity', 'teacher')
NOT_TEACHER = line('deny', 'teacher')
NOT_STUDENT = line('deny', 'student')
PUPIL = line('identity', 'pupil')
EXCHANGE = line('identity', 'exchange')
JAPANESE = line('identity', 'japanese')
INDONESIAN = line('identity', 'indonesian')
NOT_PUPIL = line('deny', 'pupil')
NOT_EXCHANGE = line('deny', 'exchange')
NOT_JAPANESE = line('deny', 'japanese')
NOT_INDONESIAN = line('deny', 'indonesian')
CORE_WORDS = ['self', 'you', 'student', 'teacher']
EXTENSION_WORDS = [
    ['pupil', 'exchange', 'japanese', 'indonesian'],
    ['person', 'name', 'title'],
    ['japan', 'indonesia', 'country'],
    ['hello', 'pleased', 'regards', 'please'],
    ['morning', 'evening', 'thanks', 'sorry'],
]

PAW01 = {
    'id': 'paw-01',
    'words': [
        word('self', 'わたし', 'saya', 'I'),
        word('student', 'がくせい', 'mahasiswa', 'college student'),
        word('teacher', 'せんせい', 'guru', 'teacher'),
        word('you', 'あなた', 'kamu', 'you'),
        word('person', 'ひと', 'orang', 'person'),
        word('name', 'なまえ', 'nama', 'name'),
        word('pupil', 'せいと', 'murid', 'pupil'),
        word('exchange', 'りゅうがくせい', 'pelajar asing', 'foreign student'),
        word('japanese', 'にほんじん', 'orang Jepang', 'Japanese person'),
        word('indonesian', 'インドネシアじん', 'orang Indonesia', 'Indonesian person'),
        word('japan', 'にほん', 'Jepang', 'Japan'),
        word('indonesia', 'インドネシア', 'Indonesia', 'Indonesia'),
        word('country', 'くに', 'negara', 'country'),
        word('hello', 'こんにちは', 'halo', 'hello'),
        word('pleased', 'はじめまして', 'salam kenal', 'nice to meet you'),
        word('regards', 'よろしく', 'salam akrab', 'let’s get along'),
        word('morning', 'おはよう', 'selamat pagi', 'good morning'),
        word('evening', 'こんばんは', 'selamat malam', 'good evening'),
        word('thanks', 'ありがとう', 'terima kasih', 'thank you'),
        word('sorry', 'すみません', 'permisi atau maaf', 'excuse me or sorry'),
        word('title', 'さん', 'sapaan setelah nama', 'polite title'),
        word('please', 'どうぞ', 'silakan', 'go ahead'),
    ],
    'patterns': {
        'identity': {'topic': 'は', 'ending': 'です'},
        'deny': {'topic': 'は', 'ending': 'じゃないです'},
    },
    'steps': [
        step('one', 'Sebutkan peranmu', 'Say what you are', [
            {'words': CORE_WORDS[:2]},
            marks(),
            {'words': CORE_WORDS[2:]},
            {'pattern': 'identity',
             'body': text('は dibaca わ', 'は is read as わ'),
             'examples': [STUDENT, TEACHER]},
            {'words': ['pupil', 'exchange'], 'session': 1},
            {'words': ['japanese', 'indonesian'], 'session': 2},
        ], [
            understand('read-student', 'read', [STUDENT], [[TEACHER]], 1),
            understand('hear-teacher', 'listen', [TEACHER], [[STUDENT]]),
            understand('read-pupil', 'read', [PUPIL], [[EXCHANGE], [TEACHER]]),
            understand('hear-exchange', 'listen', [EXCHANGE], [[PUPIL], [STUDENT]], 1),
            understand('read-japanese', 'read', [JAPANESE], [[INDONESIAN], [EXCHANGE]], 2),
            understand('hear-indonesian', 'listen', [INDONESIAN], [[JAPANESE], [PUPIL]]),
            match('practice-words-1', EXTENSION_WORDS[0]),
            write('one-write-student', 'topic',
                  'Tulis: “Saya adalah mahasiswa.”',
                  'Write: “I am a college student.”',
                  role='student'),
            write('one-write-teacher', 'topic',
                  'Tulis: “Saya adalah guru.”',
                  'Write: “I am a teacher.”',
                  role='teacher'),
            write('one-write-pupil', 'topic',
                  'Tulis: “Saya adalah murid.”',
                  'Write: “I am a pupil.”',
                  role='pupil'),
            write('one-write-japanese', 'topic',
                  'Tulis: “Saya adalah orang Jepang.”',
                  'Write: “I am a Japanese person.”',
                  role='japanese'),
        ]),
        step('two', 'Sangkal sebuah peran', 'Say what you aren’t', [
            {'pattern': 'deny',
             'body': text('', ''),
             'examples': [NOT_TEACHER]},
        ], [
            understand('read-denial', 'read', [NOT_TEACHER], [[TEACHER], [NOT_STUDENT]], 1),
            understand('hear-denial', 'listen', [NOT_TEACHER], [[TEACHER]]),
            understand('read-not-pupil', 'read', [NOT_PUPIL], [[PUPIL], [NOT_EXCHANGE]], 2),
            understand('hear-not-exchange', 'listen', [NOT_EXCHANGE], [[EXCHANGE], [NOT_PUPIL]]),
            understand('read-not-japanese', 'read', [NOT_JAPANESE], [[NOT_INDONESIAN], [JAPANESE]], 1),
            understand('hear-not-indonesian', 'listen', [NOT_INDONESIAN], [[INDONESIAN], [NOT_JAPANESE]], 2),
            understand('read-not-student', 'read', [NOT_STUDENT], [[STUDENT], [NOT_TEACHER]]),
        ]),
        step('three', 'Kenalkan dirimu', 'Introduce yourself', [
            {'words': EXTENSION_WORDS[1]},
            {'words': EXTENSION_WORDS[2], 'session': 1},
        ], [
            write('first-intro', 'introduce',
                  'Kenalkan dirimu dengan です.',
                  'Introduce yourself using です.'),
            write('first-denial', 'deny',
                  'Bilang kamu bukan guru.',
                  'Say you aren’t a teacher.',
                  role='teacher'),
            match('practice-words-2', EXTENSION_WORDS[1]),
            match('practice-words-3', EXTENSION_WORDS[2]),
        ]),
        step('four', 'Balas kenalan', 'Respond to an introduction', [
            {'words': EXTENSION_WORDS[3]},
            {'words': EXTENSION_WORDS[4], 'session': 1},
        ], [
            match('practice-words-4', EXTENSION_WORDS[3]),
            match('practice-words-5', EXTENSION_WORDS[4]),
            write('respond', 'topic',
                  'Balas: “Saya adalah mahasiswa.”',
                  'Reply: “I am a college student.”',
                  role='student', npc=TEACHER),
        ]),
        step('palm', 'Bukti kenalan', 'Show what you can do', [], [
            write('palm-intro', 'topic',
                  'Bilang “Saya adalah guru.”',
                  'Say “I am a teacher.”',
                  role='teacher'),
            write('palm-denial', 'deny',
                  'Bilang kamu bukan mahasiswa.',
                  'Say you aren’t a student.',
                  role='student'),
            understand('palm-dialog', 'listen', [STUDENT, NOT_TEACHER],
                       [[TEACHER, NOT_STUDENT], [NOT_STUDENT, TEACHER]], 2),
        ]),
        step('review', 'Ulang kenalan', 'Review introductions', [], [
            write('review-intro', 'topic',
                  'Ketik “Saya adalah mahasiswa.”',
                  'Type “I am a college student.”',
                  role='student'),
            write('review-denial', 'deny',
                  'Koreksi: “Saya bukan guru.”',
                  'Correct them: “I’m not a teacher.”',
                  role='teacher'),
            understand('review-dialog', 'listen', [NOT_TEACHER, TEACHER],
                       [[NOT_STUDENT, TEACHER], [NOT_TEACHER, STUDENT]], 1),
            *(match(f'review-words-{i}', words) for i, words in enumerate([CORE_WORDS, *EXTENSION_WORDS], 1)),
        ]),
    ],
}
