"""Paw 44 (Kota 3 Okayama · Tahap 4 · Kalau dan Supaya): Supaya dan Demi (〜ように / 〜ようになりました / 〜ために・〜のに).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-44 ← k2-u8):
- 3 pola tata bahasa: `youni`, `youni-narimashita`, `tameni-noni`.
- 6 kanji N4 baru: 習 (習う / 練習), 勉 (勉強), 強 (勉強), 使 (使う), 貯 (貯金), 通 (通う).
- 27 kosakata kunci blueprint (21 kata baru + 6 kata dasar N5 yang dirujuk silang:
  `study-v`, `dictionary`, `notebook`, `homework`, `every-day`, `convenient`, ditambah
  bentuk potensial/negatif/sopan untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-44 ---
        n4_word('narau-v', 'ならう', 'belajar (dari guru)', 'to learn (from a teacher)', '習う'),
        n4_word('renshuu', 'れんしゅう', 'latihan', 'practice', '練習'),
        n4_word('benkyou', 'べんきょう', 'belajar (kata benda)', 'study', '勉強'),
        n4_word('tsukau-v', 'つかう', 'menggunakan, memakai', 'to use', '使う'),
        n4_word('chokin', 'ちょきん', 'menabung, tabungan', 'saving money, savings', '貯金'),
        n4_word('kayou-v', 'かよう', 'pulang-pergi rutin (ke sekolah/kerja)', 'to commute regularly', '通う'),
        n4_word('apuri', 'アプリ', 'aplikasi', 'app'),
        n4_word('hatsuon', 'はつおん', 'pelafalan, pengucapan', 'pronunciation', '発音'),
        n4_word('kaiwa', 'かいわ', 'percakapan', 'conversation', '会話'),
        n4_word('shiken', 'しけん', 'ujian', 'exam, test', '試験'),
        n4_word('goukaku', 'ごうかく', 'lulus (ujian)', 'passing (an exam)', '合格'),
        n4_word('mokuhyou', 'もくひょう', 'target, tujuan', 'goal, target', '目標'),
        n4_word('shourai', 'しょうらい', 'masa depan', 'future', '将来'),
        n4_word('keiken', 'けいけん', 'pengalaman', 'experience', '経験'),
        n4_word('yume', 'ゆめ', 'impian, mimpi', 'dream', '夢'),
        n4_word('koe', 'こえ', 'suara', 'voice', '声'),
        n4_word('hakkiri', 'はっきり', 'dengan jelas', 'clearly'),
        n4_word('nareru-v', 'なれる', 'terbiasa', 'to get used to', '慣れる'),
        n4_word('fueru-v', 'ふえる', 'bertambah', 'to increase', '増える'),
        n4_word('naruhodone', 'なるほどね', 'oh, begitu ya', 'I see, makes sense'),
        n4_word('yakunitatsu', 'やくにたつ', 'berguna, bermanfaat', 'to be useful', '役に立つ'),
        n4_word('muzukashii', 'むずかしい', 'sulit, susah', 'difficult, hard', '難しい'),
        # --- Kata bentukan untuk pola ように / ようになりました / ために / のに ---
        form('yomeru', 'よめる', 'bisa membaca (biasa)', 'can read (plain)', '読める'),
        form('hanaseru', 'はなせる', 'bisa berbicara (biasa)', 'can speak (plain)', '話せる'),
        form('kikoeru', 'きこえる', 'terdengar', 'can be heard', '聞こえる'),
        form('wasurenai', 'わすれない', 'tidak lupa (bentuk -nai)', 'not forget', '忘れない'),
        form('renshuushimasu', 'れんしゅうします', 'berlatih (sopan)', 'to practice (polite)', '練習します'),
        form('chokinshiteimasu', 'ちょきんしています', 'sedang menabung', 'am saving money', '貯金しています'),
        form('kayotteimasu', 'かよっています', 'rutin berangkat / les', 'am commuting / attending', '通っています'),
        form('naraimasu', 'ならいます', 'belajar dari guru (sopan)', 'to learn (polite)', '習います'),
        form('tsukaimasu', 'つかいます', 'menggunakan (sopan)', 'to use (polite)', '使います'),
        form('kakimasu-n4', 'かきます', 'menulis (sopan)', 'to write (polite)', '書きます'),
        form('yakunitachimasu', 'やくにたちます', 'berguna (sopan)', 'is useful (polite)', '役に立ちます'),
        form('narimashita-n4', 'なりました', 'menjadi (lampau sopan)', 'became', 'なりました'),
    ]

    p = N4Paw(
        44,
        text('Supaya dan demi', 'So that & for'),
        words,
        [],
        {
            'youni': {
                'title': 'V(potensial/ない)ように、〜',
                'reason': text(
                    'Pakai ように setelah bentuk potensial, kata kerja keadaan, atau bentuk ない untuk menyatakan harapan/tujuan ("supaya bisa ~ / supaya tidak ~").',
                    'Use ように after potential, state, or ない verbs to state a goal ("so that I can ~ / so that I do not ~").',
                ),
            },
            'youni-narimashita': {
                'title': 'V(potensial/kamus)ようになりました',
                'reason': text(
                    'Menyatakan perubahan kemampuan atau kebiasaan dari sebelumnya belum bisa menjadi sekarang sudah bisa.',
                    'Expresses a change in ability or habit—going from not being able before to being able now.',
                ),
            },
            'tameni-noni': {
                'title': 'V(kamus)ために・Nのために・V(kamus)のに',
                'reason': text(
                    'ために dipakai untuk tujuan usaha yang disengaja (kata kerja kamus atau Nの); のに menjelaskan kegunaan suatu alat atau benda.',
                    'ために expresses a deliberate purpose (dictionary verb or Nの); のに describes what a tool or item is used for.',
                ),
            },
        },
        prev='paw-43',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('習', 'renshuu', 'しゅう', 'narau-v'),
        p.make_carrier('勉', 'benkyou', 'べん'),
        p.make_carrier('強', 'benkyou', 'きょう'),
        p.make_carrier('使', 'tsukau-v', 'つか'),
        p.make_carrier('貯', 'chokin', 'ちょ'),
        p.make_carrier('通', 'kayou-v', 'かよ'),
    ]

    # --- Langkah 1: youni & youni-narimashita ---
    KANJI_YOUNI = L('{kanji}が{yomeru}ように、{every-day}{renshuushimasu}',
                    'Supaya bisa membaca kanji, saya berlatih setiap hari.',
                    'I practice every day so that I can read kanji.', 'youni')
    KAIWA_YOUNI = L('{kaiwa}が{hanaseru}ように、{classroom}へ{kayotteimasu}',
                    'Supaya bisa bercakap-cakap, saya rutin datang ke kelas.',
                    'I attend class regularly so that I can hold conversations.', 'youni')
    WASURENAI_YOUNI = L('{wasurenai}ように、{notebook}に{kakimasu-n4}',
                        'Supaya tidak lupa, saya menulisnya di buku catatan.',
                        'I write it down in my notebook so I will not forget.', 'youni')
    KOE_YOUNI = L('{hakkiri}{kikoeru}ように、{big}{koe}で{hanashimasu}',
                  'Supaya terdengar jelas, saya berbicara dengan suara keras.',
                  'I speak in a loud voice so it can be heard clearly.', 'youni')
    KANJI_NARIMASHITA = L('{kanji}が{yomeru}ように{narimashita-n4}',
                          'Sekarang saya sudah bisa membaca kanji.',
                          'I have become able to read kanji.', 'youni-narimashita')
    HATSUON_NARIMASHITA = L('{hatsuon}に{nareru-v}ように{narimashita-n4}',
                            'Sekarang saya mulai terbiasa dengan pelafalannya.',
                            'I have started getting used to the pronunciation.', 'youni-narimashita')
    KAIWA_NARIMASHITA = L('{teacher}と{kaiwa}が{hanaseru}ように{narimashita-n4}',
                          'Sekarang saya sudah bisa bercakap dengan guru.',
                          'I have become able to chat with the teacher.', 'youni-narimashita')
    KEIKEN_FUERU = L('{okayama}で{keiken}が{fueru-v}ように、{every-day}{naraimasu}',
                     'Supaya pengalaman di Okayama bertambah, saya belajar dari guru setiap hari.',
                     'I learn from my teacher every day so my experience in Okayama grows.', 'youni')

    # --- Langkah 2: tameni-noni ---
    TRAVEL_TAMENI = L('{kurashiki}の{travel}のために、{chokinshiteimasu}',
                      'Demi perjalanan ke Kurashiki, saya sedang menabung.',
                      'I am saving money for the trip to Kurashiki.', 'tameni-noni')
    SHIKEN_TAMENI = L('{shiken}の{goukaku}のために、{benkyou}を{renshuushimasu}',
                      'Demi lulus ujian, saya rajin latihan belajar.',
                      'I practice studying in order to pass the exam.', 'tameni-noni')
    SHOURAI_TAMENI = L('{shourai}の{yume}のために、{kaiwa}を{naraimasu}',
                       'Demi impian masa depan, saya belajar percakapan.',
                       'For my future dream, I learn conversation.', 'tameni-noni')
    MOKUHYOU_TAMENI = L('{mokuhyou}のために、{homework}を{every-day}{study-masu}',
                        'Demi target, saya mengerjakan PR dan belajar setiap hari.',
                        'For my goal, I study my homework every day.', 'tameni-noni')
    APURI_NONI = L('{this-n}{apuri}は{kanji}を{narau-v}のに{convenient}です',
                   'Aplikasi ini praktis untuk belajar kanji.',
                   'This app is convenient for learning kanji.', 'tameni-noni')
    JISHO_NONI = L('{dictionary}は{kanji}を{narau-v}のに{yakunitachimasu}',
                   'Kamus berguna untuk belajar kanji.',
                   'A dictionary is useful for learning kanji.', 'tameni-noni')
    NOTE_NONI = L('{notebook}は{muzukashii}{benkyou}の{renshuu}に{tsukaimasu}',
                  'Buku catatan dipakai untuk latihan pelajaran yang sulit.',
                  'I use a notebook for practicing difficult studies.', 'tameni-noni')
    NARUHODO_LINE = L('{naruhodone}、{apuri}は{renshuu}するのに{yakunitachimasu}',
                      'Oh begitu ya, aplikasi berguna untuk berlatih.',
                      'I see, an app is useful for practicing.', 'tameni-noni')

    # --- Langkah 3: kontras ように vs ために ---
    CONTRAST_YOUNI = L('{muzukashii}{kanji}が{yomeru}ように、{apuri}を{tsukaimasu}',
                       'Supaya bisa membaca kanji sulit, saya memakai aplikasi.',
                       'I use an app so that I can read difficult kanji.', 'youni')
    CONTRAST_TAMENI = L('{shourai}の{mokuhyou}のために、{chokinshiteimasu}',
                        'Demi target masa depan, saya sedang menabung.',
                        'I am saving money for my future goal.', 'tameni-noni')

    groups = {
        'study': ['narau-v', 'renshuu', 'benkyou', 'hatsuon', 'kaiwa'],
        'tools': ['tsukau-v', 'apuri', 'chokin', 'kayou-v', 'yakunitatsu'],
        'goals': ['shiken', 'goukaku', 'mokuhyou', 'shourai', 'yume'],
        'progress': ['keiken', 'koe', 'hakkiri', 'nareru-v', 'fueru-v'],
        'nuance': ['naruhodone', 'muzukashii', 'yomeru', 'hanaseru', 'kikoeru'],
        'forms1': ['wasurenai', 'renshuushimasu', 'chokinshiteimasu', 'kayotteimasu', 'naraimasu'],
        'forms2': ['tsukaimasu', 'kakimasu-n4', 'yakunitachimasu', 'narimashita-n4'],
    }

    steps = [
        step(
            'one',
            'Supaya bisa & sekarang sudah bisa',
            'So that & came to be able',
            [
                {'words': [*groups['study'], *groups['progress'], 'yomeru', 'hanaseru', 'kikoeru', 'wasurenai', 'renshuushimasu', 'naraimasu', 'kakimasu-n4', 'narimashita-n4']},
                p.pattern(
                    'youni',
                    'Pakai ように setelah bentuk potensial/keadaan atau ない: よめるように (supaya bisa membaca), わすれないように (supaya tidak lupa).',
                    'Use ように after potential, state, or ない verbs: よめるように (so I can read), わすれないように (so I do not forget).',
                    KANJI_YOUNI,
                    WASURENAI_YOUNI,
                ),
                p.pattern(
                    'youni-narimashita',
                    'Tambahkan ようになりました untuk menceritakan kemajuan: かんじがよめるようになりました (sekarang sudah bisa membaca kanji).',
                    'Add ようになりました to share progress: かんじがよめるようになりました (I became able to read kanji).',
                    KANJI_NARIMASHITA,
                    KAIWA_NARIMASHITA,
                ),
                {'carrier': '習'},
                {'carrier': '勉'},
                {'carrier': '強'},
            ],
            [
                understand('s1-listen-youni', 'listen', [KANJI_YOUNI], [WASURENAI_YOUNI], [KOE_YOUNI]),
                understand('s1-read-nari', 'read', [KANJI_NARIMASHITA], [KAIWA_NARIMASHITA], [HATSUON_NARIMASHITA]),
                understand('s1-read-keiken', 'read', [KEIKEN_FUERU], [KANJI_YOUNI], [KOE_YOUNI]),
                p.carrier_q('s1-carrier-narau', 'renshuu', ['renshuu', 'narau-v', 'benkyou']),
                p.carrier_q('s1-carrier-benkyou', 'benkyou', ['benkyou', 'renshuu', 'kaiwa']),
                p.write(
                    's1-write-youni',
                    'youni',
                    '{wasurenai}ように、{notebook}に{kakimasu-n4}',
                    'Bilang supaya tidak lupa, saya menulisnya di buku catatan.',
                    'Say you write it in your notebook so you will not forget.',
                ),
                p.write(
                    's1-write-nari',
                    'youni-narimashita',
                    '{kanji}が{yomeru}ように{narimashita-n4}',
                    'Ceritakan kemajuanmu: sekarang saya sudah bisa membaca kanji.',
                    'Share your progress: I have become able to read kanji.',
                ),
                match('s1-match-study', groups['study']),
                match('s1-match-progress', groups['progress']),
            ],
        ),
        step(
            'two',
            'Demi perjalanan & untuk...',
            'For the trip & used for...',
            [
                {'words': [*groups['tools'], *groups['goals'], 'chokinshiteimasu', 'kayotteimasu', 'tsukaimasu', 'yakunitachimasu']},
                p.pattern(
                    'tameni-noni',
                    'Pakai Nのために / Vために untuk tujuan yang disengaja (menabung demi perjalanan); pakai Vのに untuk kegunaan alat (aplikasi praktis untuk belajar).',
                    'Use Nのために / Vために for a deliberate goal (saving for a trip); use Vのに for a tool\'s function (an app useful for learning).',
                    TRAVEL_TAMENI,
                    APURI_NONI,
                ),
                {'carrier': '使'},
                {'carrier': '貯'},
                {'carrier': '通'},
            ],
            [
                understand('s2-listen-tameni', 'listen', [TRAVEL_TAMENI], [SHIKEN_TAMENI], [MOKUHYOU_TAMENI]),
                understand('s2-read-noni', 'read', [APURI_NONI], [JISHO_NONI], [SHOURAI_TAMENI]),
                p.carrier_q('s2-carrier-tsukau', 'tsukau-v', ['tsukau-v', 'chokin', 'kayou-v']),
                p.carrier_q('s2-carrier-chokin', 'chokin', ['chokin', 'shiken', 'mokuhyou']),
                p.carrier_q('s2-carrier-kayou', 'kayou-v', ['kayou-v', 'tsukau-v', 'narau-v']),
                p.write(
                    's2-write-tameni',
                    'tameni-noni',
                    '{kurashiki}の{travel}のために、{chokinshiteimasu}',
                    'Bilang demi perjalanan ke Kurashiki, saya sedang menabung.',
                    'Say you are saving money for the trip to Kurashiki.',
                ),
                p.write(
                    's2-write-noni',
                    'tameni-noni',
                    '{this-n}{apuri}は{kanji}を{narau-v}のに{convenient}です',
                    'Jelaskan kegunaan alat: aplikasi ini praktis untuk belajar kanji.',
                    'Explain a tool\'s use: this app is convenient for learning kanji.',
                ),
                match('s2-match-tools', groups['tools']),
                match('s2-match-goals', groups['goals']),
                match('s2-match-forms1', groups['forms1']),
            ],
        ),
        step(
            'three',
            'Bedanya ように dan ために',
            'Comparing ように and ために',
            [
                {'words': ['naruhodone', 'muzukashii']},
            ],
            [
                understand('s3-listen-contrast', 'listen', [CONTRAST_YOUNI], [CONTRAST_TAMENI], [NARUHODO_LINE]),
                understand('s3-read-note', 'read', [NOTE_NONI], [KAIWA_YOUNI], [CONTRAST_TAMENI]),
                p.write(
                    's3-write-youni-c',
                    'youni',
                    '{muzukashii}{kanji}が{yomeru}ように、{apuri}を{tsukaimasu}',
                    'Bilang supaya bisa membaca kanji sulit, saya memakai aplikasi.',
                    'Say you use an app so that you can read difficult kanji.',
                ),
                p.write(
                    's3-write-tameni-c',
                    'tameni-noni',
                    '{shourai}の{mokuhyou}のために、{chokinshiteimasu}',
                    'Bilang demi target masa depan, saya sedang menabung.',
                    'Say you are saving money for your future goal.',
                ),
                match('s3-match-nuance', groups['nuance']),
                match('s3-match-forms2', groups['forms2']),
            ],
        ),
        step(
            'four',
            'Obrolan di kelas bahasa Okayama',
            'Chat at the Okayama language class',
            [],
            [
                understand('s4-listen-class1', 'listen', [KANJI_YOUNI, KANJI_NARIMASHITA], [KAIWA_YOUNI, KAIWA_NARIMASHITA], [TRAVEL_TAMENI, APURI_NONI]),
                understand('s4-read-class2', 'read', [CONTRAST_YOUNI, NARUHODO_LINE], [SHIKEN_TAMENI, JISHO_NONI], [KOE_YOUNI, HATSUON_NARIMASHITA]),
                p.write(
                    's4-write-kaiwa',
                    'youni-narimashita',
                    '{teacher}と{kaiwa}が{hanaseru}ように{narimashita-n4}',
                    'Ceritakan ke temanmu: sekarang saya sudah bisa bercakap dengan guru.',
                    'Tell your friend: I have become able to chat with the teacher.',
                ),
                p.write(
                    's4-write-jisho',
                    'tameni-noni',
                    '{dictionary}は{kanji}を{narau-v}のに{yakunitachimasu}',
                    'Bilang kamus berguna untuk belajar kanji.',
                    'Say a dictionary is useful for learning kanji.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Kelas Okayama',
            'Okayama language class challenge',
            [],
            [
                p.write(
                    'palm-youni',
                    'youni',
                    '{kaiwa}が{hanaseru}ように、{classroom}へ{kayotteimasu}',
                    'Bilang supaya bisa bercakap-cakap, saya rutin datang ke kelas.',
                    'Say you attend class regularly so that you can hold conversations.',
                ),
                p.write(
                    'palm-nari',
                    'youni-narimashita',
                    '{hatsuon}に{nareru-v}ように{narimashita-n4}',
                    'Bilang sekarang saya mulai terbiasa dengan pelafalannya.',
                    'Say you have started getting used to the pronunciation.',
                ),
                p.write(
                    'palm-tameni',
                    'tameni-noni',
                    '{shiken}の{goukaku}のために、{benkyou}を{renshuushimasu}',
                    'Bilang demi lulus ujian, saya rajin latihan belajar.',
                    'Say you practice studying in order to pass the exam.',
                ),
                understand('palm-listen', 'listen', [TRAVEL_TAMENI, APURI_NONI], [KANJI_YOUNI, KANJI_NARIMASHITA], [WASURENAI_YOUNI, KOE_YOUNI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-youni',
                    'youni',
                    '{kanji}が{yomeru}ように、{every-day}{renshuushimasu}',
                    'Bilang supaya bisa membaca kanji, saya berlatih setiap hari.',
                    'Say you practice every day so that you can read kanji.',
                ),
                p.write(
                    'rev-nari',
                    'youni-narimashita',
                    '{kanji}が{yomeru}ように{narimashita-n4}',
                    'Bilang sekarang saya sudah bisa membaca kanji.',
                    'Say you have become able to read kanji.',
                ),
                p.write(
                    'rev-tameni',
                    'tameni-noni',
                    '{kurashiki}の{travel}のために、{chokinshiteimasu}',
                    'Bilang demi perjalanan ke Kurashiki, saya sedang menabung.',
                    'Say you are saving money for the trip to Kurashiki.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_YOUNI, CONTRAST_TAMENI], [KAIWA_YOUNI, KAIWA_NARIMASHITA], [SHIKEN_TAMENI, APURI_NONI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw44():
    return _build()


PAW44 = build_paw44()
