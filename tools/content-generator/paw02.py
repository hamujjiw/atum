from paw01 import PAW01, match, step, text, word


WORDS = [
    word('friend', 'ともだち', 'teman', 'friend'),
    word('family', 'かぞく', 'keluarga', 'family', '家族'),
    word('father', 'ちち', 'ayah saya', 'my father', '父'),
    word('mother', 'はは', 'ibu saya', 'my mother', '母'),
    word('older-brother', 'あに', 'kakak laki-laki saya', 'my older brother', '兄'),
    word('older-sister', 'あね', 'kakak perempuan saya', 'my older sister', '姉'),
    word('younger-brother', 'おとうと', 'adik laki-laki', 'younger brother', '弟'),
    word('younger-sister', 'いもうと', 'adik perempuan', 'younger sister', '妹'),
    word('your-father', 'おとうさん', 'ayah (sapaan)', 'father (address)'),
    word('your-mother', 'おかあさん', 'ibu (sapaan)', 'mother (address)'),
    word('your-older-brother', 'おにいさん', 'kakak laki-laki (sapaan)', 'older brother (address)'),
    word('your-older-sister', 'おねえさん', 'kakak perempuan (sapaan)', 'older sister (address)'),
    word('child', 'こども', 'anak', 'child'),
    word('man', 'おとこ', 'laki-laki', 'man'),
    word('woman', 'おんな', 'perempuan', 'woman'),
    word('who', 'だれ', 'siapa', 'who', '誰'),
    word('who-polite', 'どなた', 'siapa (lebih sopan)', 'who (more polite)'),
    word('everyone', 'みなさん', 'semuanya (sapaan)', 'everyone (address)'),
    word('goodbye', 'さようなら', 'selamat tinggal', 'goodbye'),
    word('yeah', 'ええ', 'iya', 'yeah'),
    word('siblings', 'きょうだい', 'saudara kandung', 'siblings'),
    word('yes', 'はい', 'ya', 'yes'),
    {**word('no', 'いいえ', 'tidak', 'no'), 'extension': True},
]

CARRIERS = [
    {'char': '人', 'word': 'person', 'jp': '人', 'reading': 'ひと'},
    {'char': '名', 'word': 'name', 'jp': '名前', 'reading': 'な'},
    {'char': '国', 'word': 'country', 'jp': '国', 'reading': 'くに'},
]
KNOWN = {w['key']: w for w in [*PAW01['words'], *WORDS]}
KNOWN['rina'] = word('rina', 'リナさん', 'Rina', 'Rina')
TITLES = {'ask': '〜ですか', 'relation': 'NのN', 'also': 'Nも'}


# Susunan kalimat Paw 2 (kunci kata atau teks), supaya Paw 3 ke atas bisa menulis ulang kalimatnya berkanji (G45).
PARTS = {}


def line(lhs, rhs, id, en, *, pattern, topic=None, answer=None):
    ending = 'ですか' if pattern == 'ask' and answer is None else 'です'
    particle = {'ask': 'は', 'relation': 'の', 'also': 'も'}[pattern]
    keys = [key for key in [lhs, rhs, topic, answer] if key is not None]
    parts = []
    if answer:
        parts += [(answer, None), (None, '、')]
    if topic:
        parts += [(topic, None), (None, 'は')]
    if lhs:
        parts += [(lhs, None), (None, particle)]
    parts += [(rhs, None), (None, ending)]
    jp = ''.join(KNOWN[key]['jp'] if key else literal for key, literal in parts)
    PARTS.setdefault(jp, parts)
    return {'pattern': pattern, 'words': keys, 'jp': jp, 'meaning': text(id, en)}


def understand(key, kind, lines, *distractors):
    return {'key': key, 'kind': kind, 'lines': lines, 'choices': [lines, *distractors]}


def first_utterance(key, lines, *distractors):
    return {'key': key, 'kind': 'listen', 'lines': lines, 'focus': 'first',
            'choices': [[line] for line in [lines[0], *distractors]]}


def pattern(key, id, en, *examples):
    return {'pattern': key, 'title': TITLES[key], 'body': text(id, en), 'examples': list(examples)}


def write(key, target, subject, predicate, id, en, *, context=None, cue=None):
    entry = {
        'key': key, 'kind': 'write', 'target': target, 'subject': subject, 'predicate': predicate,
        'prompt': text(id, en),
    }
    if context:
        entry['context'] = context
    if cue:
        entry['cue'] = cue
    return entry


def carrier_question(target):
    return {'key': f'carrier-{target}', 'kind': 'carrier', 'target': target}


ASK_STUDENT = line(None, 'student', 'Apakah kamu mahasiswa?', 'Are you a college student?', pattern='ask')
ASK_TEACHER = line(None, 'teacher', 'Apakah kamu guru?', 'Are you a teacher?', pattern='ask')
ASK_WHO = line(None, 'who', 'Siapa orang ini?', 'Who is this?', pattern='ask')
ASK_WHO_POLITE = line(None, 'who-polite', 'Siapa orangnya? (sopan)', 'Who is it? (polite)', pattern='ask')
YES_STUDENT = line(None, 'student', 'Ya, saya adalah mahasiswa.', 'Yes, I am a college student.', pattern='ask', answer='yes')
YES_TEACHER = line(None, 'teacher', 'Ya, saya adalah guru.', 'Yes, I am a teacher.', pattern='ask', answer='yes')
MY_FRIEND = line('self', 'friend', 'Rina adalah teman saya.', 'Rina is my friend.', pattern='relation', topic='rina')
RINAS_FRIEND = line('rina', 'friend', 'Dia adalah teman Rina.', 'They are Rina’s friend.', pattern='relation')
MY_SIBLING = line('self', 'older-sister', 'Dia adalah kakak perempuan saya.', 'She is my older sister.', pattern='relation')
MY_NAME = line('self', 'name', 'Ini nama saya.', 'This is my name.', pattern='relation')
# Pengecoh soal dengar dengan pokok dan kata isi yang sama dengan jawabannya (G44 poin 3).
MY_FRIEND_PLAIN = line('self', 'friend', 'Dia adalah teman saya.', 'They are my friend.', pattern='relation')
RINAS_FAMILY = line('rina', 'family', 'Mereka adalah keluarga Rina.', 'They are Rina’s family.', pattern='relation')
RINA_MY_SISTER = line('self', 'older-sister', 'Rina adalah kakak saya.', 'Rina is my sister.',
                      pattern='relation', topic='rina')
RINA_FRIENDS_SISTER = line('friend', 'your-older-sister', 'Rina adalah kakak teman saya.',
                           'Rina is my friend’s sister.', pattern='relation', topic='rina')
ME_TOO = line('self', 'student', 'Saya juga mahasiswa.', 'I am a college student too.', pattern='also')
FRIEND_TOO = line('friend', 'student', 'Teman saya juga mahasiswa.', 'My friend is a college student too.', pattern='also')
ME_TEACHER_TOO = line('self', 'teacher', 'Saya juga guru.', 'I am a teacher too.', pattern='also')
FRIEND_TEACHER_TOO = line('friend', 'teacher', 'Teman saya juga guru.', 'My friend is a teacher too.', pattern='also')

GROUPS = [
    ['who', 'who-polite', 'yes', 'no'],
    ['friend', 'family', 'father', 'mother'],
    ['older-brother', 'older-sister', 'younger-brother', 'younger-sister', 'siblings'],
    ['your-father', 'your-mother', 'your-older-brother', 'your-older-sister'],
    ['child', 'man', 'woman'],
    ['everyone', 'goodbye', 'yeah'],
]

PAW02 = {
    'id': 'paw-02',
    'title': text('Kenalkan orang lain', 'Introduce someone else'),
    'words': WORDS,
    # Nama diri tanpa kartu kata: tidak dikenalkan sebagai kata, tetapi tetap kata isi dan pokok kalimat (G44 poin 3).
    'names': [KNOWN['rina']],
    'carriers': CARRIERS,
    'steps': [
        step('one', 'Tanya peran', 'Ask about a role', [
            {'words': list(GROUPS[0])},
            pattern('ask', 'Tambah か untuk bertanya.', 'Add か to ask.', ASK_STUDENT, YES_STUDENT),
        ], [
            first_utterance('ask-listen', [ASK_STUDENT, YES_STUDENT], ASK_TEACHER, YES_TEACHER),
            understand('ask-read', 'read', [ASK_WHO_POLITE], [ASK_TEACHER], [YES_TEACHER]),
            understand('ask-read-2', 'read', [ASK_TEACHER, YES_TEACHER],
                       [ASK_TEACHER, YES_STUDENT], [ASK_STUDENT, YES_TEACHER]),
            understand('ask-read-who', 'read', [ASK_WHO], [ASK_TEACHER], [ASK_STUDENT]),
            match('ask-words', GROUPS[0]),
        ]),
        step('two', 'Jelaskan hubungan', 'Describe a relationship', [
            {'words': [*GROUPS[1], *GROUPS[2]]},
            pattern('relation', 'の menghubungkan dua kata benda.', 'の links two nouns.', MY_FRIEND, RINAS_FRIEND),
        ], [
            understand('relation-listen', 'listen', [RINAS_FRIEND], [MY_FRIEND_PLAIN], [RINAS_FAMILY]),
            understand('relation-read', 'read', [MY_SIBLING], [RINAS_FRIEND], [MY_NAME]),
            understand('relation-read-2', 'read', [MY_FRIEND_PLAIN], [RINAS_FRIEND], [MY_NAME]),
            understand('relation-read-3', 'read', [MY_FRIEND, RINAS_FAMILY],
                       [MY_FRIEND, RINAS_FRIEND], [RINA_MY_SISTER, RINAS_FAMILY]),
            write('relation-guided', 'relation', 'self', 'friend',
                  'Kenalkan temanmu.', 'Introduce your friend.',
                  cue=text('Rina itu temanmu.', 'Rina is your friend.')),
            match('relation-words', GROUPS[1]),
            match('siblings-words', GROUPS[2]),
        ]),
        step('three', 'Bilang juga', 'Say “too”', [
            pattern('also', 'も berarti “juga”.', 'も means “too”.', ME_TOO, FRIEND_TOO),
        ], [
            understand('also-listen', 'listen', [FRIEND_TOO], [ME_TOO], [ME_TEACHER_TOO]),
            understand('also-read', 'read', [ME_TEACHER_TOO], [ME_TOO], [FRIEND_TEACHER_TOO]),
            write('also-guided', 'also', 'self', 'student',
                  'Bilang: “Saya juga mahasiswa.”', 'Say: “I am a college student too.”',
                  context=YES_STUDENT),
        ]),
        step('four', 'Baca dan kenalkan', 'Read and introduce', [
            *({'words': group} for group in GROUPS[3:]),
            *({'carrier': carrier['word']} for carrier in CARRIERS),
        ], [
            *(carrier_question(c['word']) for c in CARRIERS),
            *(match(f'extension-{i}', group) for i, group in enumerate(GROUPS[3:], 1)),
            write('ask-transfer', 'ask', None, 'teacher',
                  'Tanya apakah dia guru.', 'Ask if they are a teacher.'),
            write('relation-transfer', 'relation', 'self', 'younger-sister',
                  'Kenalkan adik perempuanmu.', 'Introduce your younger sister.'),
        ]),
        step('palm', 'Kenalkan orang lain', 'Introduce someone else', [], [
            write('palm-ask', 'ask', None, 'student',
                  'Tanya apakah dia mahasiswa.', 'Ask if they are a college student.'),
            write('palm-relation', 'relation', 'self', 'older-sister',
                  'Kenalkan kakak perempuanmu.', 'Introduce your older sister.'),
            write('palm-also', 'also', 'friend', 'student',
                  'Bilang: “Teman saya juga mahasiswa.”', 'Say: “My friend is a college student too.”'),
            first_utterance('palm-listen', [MY_FRIEND, FRIEND_TOO], RINA_MY_SISTER, RINA_FRIENDS_SISTER),
        ]),
        step('review', 'Ingat lagi', 'Recall it', [], [
            write('review-ask', 'ask', None, 'teacher',
                  'Tanya: “Apakah kamu guru?”', 'Ask: “Are you a teacher?”'),
            write('review-relation', 'relation', 'self', 'younger-brother',
                  'Kenalkan adik laki-lakimu.', 'Introduce your younger brother.'),
            write('review-also', 'also', 'self', 'teacher',
                  'Bilang: “Saya juga guru.”', 'Say: “I am a teacher too.”'),
            understand('review-listen', 'listen', [RINAS_FRIEND, ME_TOO],
                       [MY_FRIEND, ME_TOO], [RINAS_FRIEND, FRIEND_TOO]),
            *(match(f'review-words-{i}', [key for key in group if not KNOWN[key].get('extension')])
              for i, group in enumerate(GROUPS, 1)),
        ]),
    ],
}
