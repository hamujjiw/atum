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


def step(key, id, en, cards, exercises):
    return {'key': key, 'title': text(id, en), 'cards': cards, 'exercises': exercises}


STUDENT = line('identity', 'student')
TEACHER = line('identity', 'teacher')
NOT_TEACHER = line('deny', 'teacher')
NOT_STUDENT = line('deny', 'student')
CORE_WORDS = ['self', 'student', 'teacher']
EXTENSION_WORDS = [
    ['pupil', 'exchange', 'japanese', 'indonesian'],
    ['you', 'person', 'name', 'title'],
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
        word('exchange', 'りゅうがくせい', 'pelajar internasional', 'international student'),
        word('japanese', 'にほんじん', 'orang Jepang', 'Japanese person'),
        word('indonesian', 'インドネシアじん', 'orang Indonesia', 'Indonesian person'),
        word('japan', 'にほん', 'Jepang', 'Japan'),
        word('indonesia', 'インドネシア', 'Indonesia', 'Indonesia'),
        word('country', 'くに', 'negara', 'country'),
        word('hello', 'こんにちは', 'halo', 'hello'),
        word('pleased', 'はじめまして', 'salam saat pertama bertemu', 'nice to meet you'),
        word('regards', 'よろしく', 'salam akrab setelah kenalan', 'informal greeting after an introduction'),
        word('morning', 'おはよう', 'selamat pagi (akrab)', 'good morning (informal)'),
        word('evening', 'こんばんは', 'selamat malam (saat menyapa)', 'good evening'),
        word('thanks', 'ありがとう', 'terima kasih', 'thank you'),
        word('sorry', 'すみません', 'permisi atau maaf', 'excuse me or sorry'),
        word('title', 'さん', 'sapaan sopan setelah nama orang lain', 'polite title after another person’s name'),
        word('please', 'どうぞ', 'silakan', 'go ahead'),
    ],
    'patterns': {
        'identity': {'topic': 'は', 'ending': 'です'},
        'deny': {'topic': 'は', 'ending': 'じゃないです'},
    },
    'steps': [
        step('one', 'Sebutkan peranmu', 'Say what you are', [
            {'words': CORE_WORDS},
            {'pattern': 'identity',
             'body': text('Pakai は untuk menandai topik. Sebagai partikel, は dibaca wa, tapi ketik ha. '
                          'Dalam kata はな, bunyinya ha. Untuk topik “saya”, mulai dengan わたしは. '
                          'Akhiri dengan です agar terdengar sopan. '
                          'Saat kenalan, kamu juga boleh langsung bilang nama lalu です.',
                          'Use は to mark the topic. As a particle, は sounds like wa, but type ha. '
                          'In the word はな, it sounds like ha. To make “I” the topic, start with わたしは. '
                          'End with です to sound polite. '
                          'When introducing yourself, you can also say just your name followed by です.'),
             'examples': [STUDENT, TEACHER]},
        ], [
            understand('read-student', 'read', [STUDENT], [[TEACHER]], 1),
            understand('hear-teacher', 'listen', [TEACHER], [[STUDENT]]),
        ]),
        step('two', 'Sangkal sebuah peran', 'Say what you aren’t', [
            {'pattern': 'deny',
             'body': text('Untuk bilang bukan, pakai じゃないです setelah peran, bukan です.',
                          'To say you aren’t something, put じゃないです after the role instead of です.'),
             'examples': [NOT_TEACHER]},
        ], [
            understand('read-denial', 'read', [NOT_TEACHER], [[TEACHER], [NOT_STUDENT]], 1),
            understand('hear-denial', 'listen', [NOT_TEACHER], [[TEACHER]]),
        ]),
        step('three', 'Kenalkan dirimu', 'Introduce yourself', [], [
            write('first-intro', 'introduce',
                  'Kenalkan dirimu dengan satu kalimat memakai です.',
                  'Introduce yourself in one sentence using です.'),
            write('first-denial', 'deny',
                  'Kartu peranmu mahasiswa. Bilang bahwa kamu bukan guru.',
                  'Your role card says you’re a college student. Say that you aren’t a teacher.',
                  role='teacher'),
        ]),
        step('four', 'Balas kenalan', 'Respond to an introduction', [
            *({'words': words} for words in EXTENSION_WORDS),
        ], [
            *(match(f'practice-words-{i}', words) for i, words in enumerate(EXTENSION_WORDS, 1)),
            write('respond', 'topic',
                  'Teman barumu menyebut perannya. Balas sebagai mahasiswa. Sebutkan “saya” sebagai topik.',
                  'Your new friend says what they are. Reply as a college student. Say “I” as the topic.',
                  role='student', npc=TEACHER),
        ]),
        step('palm', 'Bukti kenalan', 'Show what you can do', [], [
            write('palm-intro', 'topic',
                  'Di pertemuan pertama, sebutkan “saya” sebagai topik dan perkenalkan diri sebagai guru.',
                  'At a first meeting, say “I” as the topic and introduce yourself as a teacher.',
                  role='teacher'),
            write('palm-denial', 'deny',
                  'Kartu peranmu guru. Bilang bahwa kamu bukan mahasiswa.',
                  'Your role card says you’re a teacher. Say that you aren’t a college student.',
                  role='student'),
            understand('palm-dialog', 'listen', [STUDENT, NOT_TEACHER],
                       [[TEACHER, NOT_STUDENT], [NOT_STUDENT, TEACHER]], 2),
        ]),
        step('review', 'Ulang kenalan', 'Review introductions', [], [
            write('review-intro', 'topic',
                  'Dalam pertemuan kelas, sebutkan “saya” sebagai topik. Kenalkan diri sebagai mahasiswa.',
                  'At a class meeting, say “I” as the topic. Introduce yourself as a college student.',
                  role='student'),
            write('review-denial', 'deny',
                  'Temanmu salah menebak peranmu. Bilang bahwa kamu bukan guru.',
                  'Your new friend gets your role wrong. Say that you aren’t a teacher.',
                  role='teacher'),
            understand('review-dialog', 'listen', [NOT_TEACHER, TEACHER],
                       [[NOT_STUDENT, TEACHER], [NOT_TEACHER, STUDENT]], 1),
            *(match(f'review-words-{i}', words) for i, words in enumerate([CORE_WORDS, *EXTENSION_WORDS], 1)),
        ]),
    ],
}
