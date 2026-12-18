import paw20  # noqa: F401  kata Paw 20 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('speak-v', 'はなす', 'berbicara', 'to speak', '話す'),
    form('speak-masu', 'はなします', 'berbicara (sopan)', 'speak (polite)', '話します'),
    word('japanese-lang', 'にほんご', 'bahasa Jepang', 'Japanese language', '日本語'),
    word('english-lang', 'えいご', 'bahasa Inggris', 'English language', '英語'),
    word('word-n', 'ことば', 'kata, bahasa', 'word, language', '言葉'),
    word('meaning-n', 'いみ', 'arti, makna', 'meaning', '意味'),
    word('question-n', 'しつもん', 'pertanyaan', 'question', '質問'),
    word('answer-n', 'こたえ', 'jawaban', 'answer', '答え'),
    word('kanji-n', 'かんじ', 'kanji', 'kanji', '漢字'),
    word('hiragana-n', 'ひらがな', 'hiragana', 'hiragana', '平仮名'),
    word('katakana-n', 'カタカナ', 'katakana', 'katakana'),
    word('sentence-n', 'ぶんしょう', 'kalimat, teks', 'sentence, text', '文章'),
    word('class-n', 'じゅぎょう', 'pelajaran, kelas', 'class, lesson', '授業'),
    word('exam-n', 'しけん', 'ujian', 'exam', '試験'),
    word('test-n', 'テスト', 'tes', 'test'),
    word('practice-n', 'れんしゅう', 'latihan', 'practice', '練習'),
    word('teach-v', 'おしえる', 'mengajar, memberi tahu', 'to teach, to tell', '教える'),
    form('teach-masu', 'おしえます', 'mengajar (sopan)', 'teach (polite)', '教えます'),
    word('learn-v', 'ならう', 'belajar (dari seseorang)', 'to learn (from someone)', '習う'),
    form('learn-masu', 'ならいます', 'belajar dari (sopan)', 'learn from (polite)', '習います'),
    word('understand-v', 'わかる', 'mengerti, paham', 'to understand', '分かる'),
    form('understand-masu', 'わかります', 'mengerti (sopan)', 'understand (polite)', '分かります'),
    form('understand-masen', 'わかりません', 'tidak mengerti', 'do not understand', '分かりません'),
    word('once-more', 'もういちど', 'sekali lagi', 'once more', 'もう一度'),
    word('slowly', 'ゆっくり', 'pelan-pelan', 'slowly'),
]

P = Paw(21, text('Bicara soal bahasa dan belajar', 'Talk about language and learning'), WORDS, [], {
    'wakaru': {'title': 'Nがわかります・わかりません',
               'reason': text('Objek yang dipahami pakai が (bukan を): にほんごがわかります.',
                              'What you understand takes が (not を): にほんごがわかります.')},
    'ni-learn': {'title': 'N1にN2をおしえます・ならいます',
                 'reason': text('Orang yang diajari atau tempat belajar pakai に: せんせいにならいます.',
                                'The person you teach or learn from takes に: せんせいにならいます.')},
    'de-lang': {'title': 'Nではなします・かきます',
                'reason': text('Bahasa atau aksara yang dipakai ditandai で: にほんごではなします.',
                               'The language or script you use takes で: にほんごではなします.')},
}, prev='paw-20')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('話', 'speak-v', 'はな'),
    carrier('語', 'japanese-lang', 'ご'),
    carrier('聞', 'listen-v', 'き'),
    {'char': '先', 'word': 'teacher', 'jp': '先生', 'reading': 'せん'},
]

UNDERSTAND_JP = L('{self}は{japanese-lang}が{little}{understand-masu}', 'Saya sedikit mengerti bahasa Jepang.',
                  'I understand a little Japanese.', 'wakaru')
NOT_UNDERSTAND_KANJI = L('{kanji-n}が{not-much}{understand-masen}', 'Saya kurang mengerti kanji.',
                         'I do not understand kanji very well.', 'wakaru')
UNDERSTAND_MEANING = L('{this-n}{word-n}の{meaning-n}が{understand-masu}', 'Saya mengerti arti kata ini.',
                       'I understand the meaning of this word.', 'wakaru')
NOT_UNDERSTAND_ANS = L('{answer-n}が{not-at-all}{understand-masen}', 'Saya sama sekali tidak mengerti jawabannya.',
                       'I do not understand the answer at all.', 'wakaru')
ASK_UNDERSTAND = L('{japanese-lang}が{understand-masu}か', 'Apakah kamu mengerti bahasa Jepang?',
                   'Do you understand Japanese?', 'wakaru')
YES_UNDERSTAND = L('{yes}、{little}{understand-masu}', 'Ya, saya mengerti sedikit.',
                   'Yes, I understand a little.', 'wakaru')

SPEAK_JP = L('{class-n}で{japanese-lang}で{speak-masu}', 'Di kelas saya berbicara dalam bahasa Jepang.',
             'I speak in Japanese in class.', 'de-lang')
SPEAK_EN = L('{friend}と{english-lang}で{speak-masu}', 'Saya berbicara bahasa Inggris dengan teman.',
             'I speak in English with my friend.', 'de-lang')
WRITE_HIRA = L('{hiragana-n}で{name}を{write-masu}', 'Saya menulis nama dengan hiragana.',
               'I write my name in hiragana.', 'de-lang')
WRITE_KATA_NAME = L('{katakana-n}で{name}を{write-masu}', 'Saya menulis nama dengan katakana.',
                    'I write my name in katakana.', 'de-lang')
WRITE_KATA = L('{katakana-n}で{word-n}を{write-masu}', 'Saya menulis kata dengan katakana.',
               'I write words in katakana.', 'de-lang')
WRITE_KANJI = L('{kanji-n}で{sentence-n}を{write-masu}', 'Saya menulis kalimat dengan kanji.',
                'I write sentences in kanji.', 'de-lang')
SPEAK_SLOW = L('{slowly}{japanese-lang}で{speak-masu}', 'Saya berbicara bahasa Jepang pelan-pelan.',
               'I speak Japanese slowly.', 'de-lang')

LEARN_TEACHER = L('{teacher}に{japanese-lang}を{learn-masu}', 'Saya belajar bahasa Jepang dari guru.',
                  'I learn Japanese from my teacher.', 'ni-learn')
TEACH_FRIEND = L('{friend}に{english-lang}を{teach-masu}', 'Saya mengajar bahasa Inggris kepada teman.',
                 'I teach English to my friend.', 'ni-learn')
TEACH_MEANING = L('{teacher}は{word-n}の{meaning-n}を{teach-masu}', 'Guru menjelaskan arti kata.',
                  'The teacher explains the meaning of the word.', 'ni-learn')
LEARN_COOKING = L('{mother}に{cooking}を{learn-masu}', 'Saya belajar memasak dari ibu.',
                  'I learn cooking from my mother.', 'ni-learn')
PRACTICE_EXAM = L('{every-day}{japanese-lang}を{study-masu}',
                  'Saya belajar bahasa Jepang setiap hari.', 'I study Japanese every day.', 'wakaru')
EXAM_TOMORROW = L('{tomorrow}{exam-n}が{aru-masu}', 'Besok ada ujian.', 'There is an exam tomorrow.', None)
TEST_HARD = L('{today}の{test-n}は{tough-na}でした', 'Tes hari ini berat.', "Today's test was tough.", None)
ASK_MEANING = L('{this-n}{word-n}の{meaning-n}は{what}ですか', 'Apa arti kata ini?',
                'What does this word mean?', None)
ASK_QUESTION = L('{question-n}が{aru-masu}', 'Saya punya pertanyaan.', 'I have a question.', None)
PRACTICE_TODAY = L('{today}は{practice-n}が{aru-masu}', 'Hari ini ada latihan.', 'There is practice today.', None)
ONCE_MORE_SLOW = L('{once-more}{slowly}{speak-masu}', 'Saya berbicara sekali lagi pelan-pelan.',
                   'I speak once more slowly.', None)

GROUPS = {
    'langs': ['speak-v', 'speak-masu', 'japanese-lang', 'english-lang'],
    'words-n': ['word-n', 'meaning-n', 'question-n', 'answer-n'],
    'scripts': ['kanji-n', 'hiragana-n', 'katakana-n', 'sentence-n'],
    'study-n': ['class-n', 'exam-n', 'test-n', 'practice-n'],
    'verbs': ['teach-v', 'teach-masu', 'learn-v', 'learn-masu'],
    'know': ['understand-v', 'understand-masu', 'understand-masen', 'once-more', 'slowly'],
}

PAW21 = P.build([
    step('one', 'Bicara dan mendengar bahasa', 'Speak and understand languages', [
        {'words': [*GROUPS['langs'], *GROUPS['scripts'], 'understand-v', 'understand-masu', 'understand-masen']},
        P.pattern('wakaru', 'Objek yang dipahami pakai が: にほんごがわかります.',
                  'What you understand takes が: にほんごがわかります.', UNDERSTAND_JP, NOT_UNDERSTAND_KANJI),
        P.pattern('de-lang', 'Bahasa/aksara pakai で: にほんごではなします.',
                  'Language/script takes で: にほんごではなします.', SPEAK_EN, WRITE_HIRA),
        {'carrier': '話'},
        {'carrier': '語'},
        {'carrier': '聞'},
    ], [
        understand('lang-listen', 'listen', [ASK_UNDERSTAND, YES_UNDERSTAND], [SPEAK_EN], [NOT_UNDERSTAND_KANJI]),
        understand('lang-read', 'read', [WRITE_KATA_NAME], [WRITE_KANJI], [WRITE_HIRA]),
        P.carrier('carrier-hanasu', 'speak-v', ['speak-v', 'listen-v', 'japanese-lang']),
        P.carrier('carrier-go', 'japanese-lang', ['japanese-lang', 'english-lang', 'kanji-n']),
        P.carrier('carrier-kiku', 'listen-v', ['listen-v', 'speak-v', 'watch-v']),
        P.write('wakaru-guided', 'wakaru', '[{self}は]{japanese-lang}が{little}{understand-masu}',
                'Bilang: “Saya sedikit mengerti bahasa Jepang.”', 'Say: “I understand a little Japanese.”'),
        P.write('de-lang-guided', 'de-lang', '[{self}は]{hiragana-n}で{name}を{write-masu}',
                'Bilang: “Saya menulis nama dengan hiragana.”', 'Say: “I write my name in hiragana.”'),
        match('lang-words', GROUPS['langs']),
        match('script-words', GROUPS['scripts']),
    ]),
    step('two', 'Mengajar dan belajar', 'Teach and learn', [
        {'words': [*GROUPS['verbs'], *GROUPS['study-n']]},
        P.pattern('ni-learn', 'Penerima/sumber belajar pakai に: せんせいにならいます.',
                  'Person taught or learned from takes に: せんせいにならいます.', LEARN_TEACHER, TEACH_FRIEND),
        {'carrier': '先'},
    ], [
        understand('learn-listen', 'listen', [LEARN_TEACHER], [TEACH_FRIEND], [LEARN_COOKING]),
        understand('study-read', 'read', [EXAM_TOMORROW], [TEST_HARD], [PRACTICE_TODAY]),
        P.carrier('carrier-sen', 'teacher', ['teacher', 'student', 'friend']),
        P.write('learn-guided', 'ni-learn', '[{self}は]{teacher}に{japanese-lang}を{learn-masu}',
                'Bilang: “Saya belajar bahasa Jepang dari guru.”', 'Say: “I learn Japanese from my teacher.”'),
        P.write('teach-guided', 'ni-learn', '[{self}は]{friend}に{english-lang}を{teach-masu}',
                'Bilang: “Saya mengajar bahasa Inggris kepada teman.”', 'Say: “I teach English to my friend.”'),
        match('verb-words', GROUPS['verbs']),
        match('study-n-words', GROUPS['study-n']),
    ]),
    step('three', 'Bertanya arti dan ulangi pelan', 'Ask meanings and repeat slowly', [
        {'words': [*GROUPS['words-n'], 'once-more', 'slowly']},
    ], [
        understand('meaning-listen', 'listen', [ASK_MEANING], [ASK_QUESTION], [NOT_UNDERSTAND_ANS]),
        understand('meaning-read', 'read', [UNDERSTAND_MEANING], [TEACH_MEANING], [ONCE_MORE_SLOW]),
        P.write('meaning-guided', 'wakaru', '{this-n}{word-n}の{meaning-n}が{understand-masu}',
                'Bilang: “Saya mengerti arti kata ini.”', 'Say: “I understand the meaning of this word.”'),
        P.write('slow-guided', 'de-lang', '{slowly}{japanese-lang}で{speak-masu}',
                'Bilang: “Saya berbicara bahasa Jepang pelan-pelan.”', 'Say: “I speak Japanese slowly.”'),
        match('word-n-words', GROUPS['words-n']),
        match('know-words', GROUPS['know']),
    ]),
    step('four', 'Belajar bareng di kafe', 'Study together at a café', [], [
        understand('mix-listen', 'listen', [ASK_UNDERSTAND, YES_UNDERSTAND], [ASK_MEANING], [ONCE_MORE_SLOW]),
        understand('mix-read', 'read', [TEACH_MEANING], [WRITE_KANJI], [NOT_UNDERSTAND_ANS]),
        P.write('wakaru-transfer', 'wakaru', '{kanji-n}が{not-much}{understand-masen}',
                'Bilang: “Saya kurang mengerti kanji.”', 'Say: “I do not understand kanji very well.”'),
        P.write('de-lang-transfer', 'de-lang', '{friend}と{english-lang}で{speak-masu}',
                'Bilang: “Saya berbicara bahasa Inggris dengan teman.”', 'Say: “I speak in English with my friend.”'),
        P.write('learn-transfer', 'ni-learn', '{mother}に{cooking}を{learn-masu}',
                'Bilang: “Saya belajar memasak dari ibu.”', 'Say: “I learn cooking from my mother.”'),
    ]),
    step('palm', 'Bicara soal bahasa dan belajar', 'Talk about language and learning', [], [
        P.write('palm-wakaru', 'wakaru', '{answer-n}が{not-at-all}{understand-masen}',
                'Bilang: “Saya sama sekali tidak mengerti jawabannya.”', 'Say: “I do not understand the answer at all.”'),
        P.write('palm-de-lang', 'de-lang', '{class-n}で{japanese-lang}で{speak-masu}',
                'Bilang: “Di kelas saya berbicara dalam bahasa Jepang.”', 'Say: “I speak in Japanese in class.”'),
        P.write('palm-ni-learn', 'ni-learn', '{teacher}は{student}に{word-n}の{meaning-n}を{teach-masu}',
                'Bilang: “Guru menjelaskan arti kata kepada mahasiswa.”',
                'Say: “The teacher explains the meaning of the word to the college student.”'),
        understand('palm-listen', 'listen', [ASK_UNDERSTAND, YES_UNDERSTAND], [ASK_QUESTION], [EXAM_TOMORROW]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-wakaru', 'wakaru', '{japanese-lang}が{understand-masu}か',
                'Tanya apakah dia mengerti bahasa Jepang.', 'Ask if they understand Japanese.'),
        P.write('review-de-lang', 'de-lang', '{katakana-n}で{word-n}を{write-masu}',
                'Bilang: “Saya menulis kata dengan katakana.”', 'Say: “I write words in katakana.”'),
        P.write('review-ni-learn', 'ni-learn', '[{self}は]{teacher}に{japanese-lang}を{learn-masu}',
                'Bilang: “Saya belajar bahasa Jepang dari guru.”', 'Say: “I learn Japanese from my teacher.”'),
        understand('review-listen', 'listen', [ASK_MEANING, UNDERSTAND_MEANING],
                   [ASK_MEANING, TEACH_MEANING], [ASK_UNDERSTAND, YES_UNDERSTAND]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
