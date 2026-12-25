"""Paw 70 (Kota 4 Kobe · Pemetaan tahap 5 · Hampir ketinggalan kereta): てよかった / おかげで、せいで / Vて、Nで (sebab).

Spesifikasi sumber Pemetaan Kobe Paw 62 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
Keputusan pemilik 3 Desember 2026 (pilihan B): slot てすみません diganti おかげで、せいで dari Tabel 4 Penyelarasan.
- 3 pola: `te-yokatta`, `okage-sei`, `te-de-riyuu`.
- 6 kanji: 事 故 (事故), 合 (間に合う), 転 自 (自転車), 走 (走る).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('maniau-v', 'まにあう', 'sempat, tepat waktu', 'to make it in time', '間に合う'),
        form('maniatte', 'まにあって', 'sempat (bentuk て)', 'making it in time (te-form)', '間に合って'),
        form('kiite', 'きいて', 'bertanya (bentuk て)', 'asking (te-form)', '聞いて'),
        n4_word('jiko', 'じこ', 'kecelakaan', 'accident', '事故'),
        form('okagede', 'おかげで', 'berkat', 'thanks to'),
        form('seide', 'せいで', 'gara-gara', 'because of (bad result)'),
        form('maniaimashita', 'まにあいました', 'sempat (lampau)', 'made it in time', '間に合いました'),
        form('okuremashita', 'おくれました', 'terlambat (lampau)', 'was late', '遅れました'),
        form('kondeimashita', 'こんでいました', 'sedang padat (lampau)', 'was crowded', '混んでいました'),
        form('tomarimashita', 'とまりました', 'berhenti (lampau)', 'stopped', '止まりました', new_sense=True),
        form('hashitte', 'はしって', 'berlari (bentuk て)', 'running (te-form)', '走って'),
        n4_word('nebou-suru', 'ねぼうする', 'kesiangan', 'to oversleep', '寝坊する'),
        form('neboushite', 'ねぼうして', 'kesiangan (bentuk て)', 'oversleeping (te-form)', '寝坊して'),
        form('chikokushimashita', 'ちこくしました', 'terlambat datang', 'was late (arrived late)', '遅刻しました'),
        form('chikokushimasendeshita', 'ちこくしませんでした', 'tidak terlambat', 'was not late', '遅刻しませんでした'),
        n4_word('hassha', 'はっしゃ', 'keberangkatan kereta', 'departure (of a train)', '発車'),
        n4_word('kakekomu-v', 'かけこむ', 'lari masuk buru-buru', 'to rush in', '駆け込む'),
        n4_word('abunai', 'あぶない', 'berbahaya', 'dangerous', '危ない'),
    ]

    p = N4Paw(
        70,
        text('Hampir ketinggalan kereta', 'Almost missing the train'),
        words,
        [],
        {
            'te-yokatta': {
                'title': 'Vてよかったです',
                'reason': text(
                    'Pakai Vてよかったです untuk rasa lega karena sudah melakukan sesuatu.',
                    'Use Vてよかったです for relief that you did something.',
                ),
            },
            'okage-sei': {
                'title': 'Nのおかげで、Nのせいで',
                'reason': text(
                    'Pakai おかげで untuk sebab yang membantu dan せいで untuk sebab yang merugikan.',
                    'Use おかげで for a cause that helped and せいで for a cause that caused trouble.',
                ),
            },
            'te-de-riyuu': {
                'title': 'Vて、Nで (sebab)',
                'reason': text(
                    'Pakai bentuk て atau Nで untuk menyebut sebab dari keadaan sesudahnya.',
                    'Use the te-form or Nで to give the cause of what follows.',
                ),
            },
        },
        prev='paw-69',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('事', 'jiko', 'じ'),
        p.make_carrier('故', 'jiko', 'こ'),
        p.make_carrier('合', 'maniau-v', 'あ'),
        p.make_carrier('転', 'bicycle', 'てん'),
        p.make_carrier('自', 'bicycle', 'じ'),
        p.make_carrier('走', 'run-v', 'はし'),
    ]

    DENSHA = L('{train}に{maniatte}{good-past}',
               'Syukur saya sempat naik kereta.',
               'I am glad I made the train.', 'te-yokatta')
    TAXI = L('{taxi}に{notte}{good-past}',
             'Untung saya naik taksi.',
             'Good thing I took a taxi.', 'te-yokatta')
    HAYAKU = L('{hayaku}{house}を{leave-te}{good-past}',
               'Untung saya berangkat dari rumah lebih awal.',
               'Good thing I left home early.', 'te-yokatta')
    KIITE = L('{ekiin}に{kiite}{good-past}',
              'Untung saya bertanya ke petugas stasiun.',
              'Good thing I asked the station staff.', 'te-yokatta')

    EKIIN = L('{ekiin}の{okagede}{maniaimashita}',
              'Berkat petugas stasiun, saya sempat.',
              'Thanks to the station staff, I made it.', 'okage-sei')
    JIKO = L('{jiko}の{seide}{train}が{okuremashita}',
             'Gara-gara kecelakaan, keretanya terlambat.',
             'Because of an accident, the train was late.', 'okage-sei')
    TOMODACHI = L('{friend}の{okagede}{chikokushimasendeshita}',
                  'Berkat teman, saya tidak terlambat.',
                  'Thanks to my friend, I was not late.', 'okage-sei')
    AME = L('{rain}の{seide}{road}が{kondeimashita}',
            'Gara-gara hujan, jalannya padat.',
            'Because of the rain, the roads were crowded.', 'okage-sei')

    TOMARU = L('{jiko}で{train}が{tomarimashita}',
               'Kereta berhenti karena kecelakaan.',
               'The train stopped because of an accident.', 'te-de-riyuu')
    YUKI = L('{snow}で{bus}が{okuremashita}',
             'Busnya terlambat karena salju.',
             'The bus was late because of the snow.', 'te-de-riyuu')
    HASHITTE = L('{hashitte}{tired-mashita}',
                 'Saya lelah karena berlari.',
                 'I got tired from running.', 'te-de-riyuu')
    NEBOU = L('{neboushite}{chikokushimashita}',
              'Saya terlambat karena kesiangan.',
              'I was late because I overslept.', 'te-de-riyuu')

    HOOMU = L('{platform}に{kakekomu-v}のは{abunai}です',
              'Lari masuk buru-buru ke peron itu berbahaya.',
              'Rushing onto the platform is dangerous.', None)
    HASSHA = L('{hassha}の{before-n}{maniaimashita}',
               'Saya sempat sebelum kereta berangkat.',
               'I made it before the train left.', None)

    groups = {
        'relief': ['maniau-v', 'maniatte', 'kiite'],
        'cause': ['jiko', 'okagede', 'seide', 'maniaimashita'],
        'late': ['okuremashita', 'kondeimashita', 'chikokushimasendeshita', 'hassha'],
        'reason': ['tomarimashita', 'hashitte', 'nebou-suru', 'neboushite'],
        'rush': ['chikokushimashita', 'kakekomu-v', 'abunai'],
    }

    steps = [
        step(
            'one',
            'Untung sempat',
            'Glad I made it',
            [
                {'words': groups['relief']},
                p.pattern(
                    'te-yokatta',
                    'Pakai bentuk て lalu よかったです untuk rasa lega: でんしゃにまにあってよかったです.',
                    'Use the te-form plus よかったです for relief: でんしゃにまにあってよかったです.',
                    DENSHA,
                    TAXI,
                ),
                {'carrier': '合'},
                {'carrier': '走'},
            ],
            [
                understand('s1-listen-densha', 'listen', [DENSHA], [TAXI], [KIITE]),
                understand('s1-read-hayaku', 'read', [HAYAKU], [DENSHA], [TAXI]),
                p.carrier_q('s1-carrier-maniau', 'maniau-v', ['maniau-v', 'ride-v', 'run-v']),
                p.carrier_q('s1-carrier-hashiru', 'run-v', ['run-v', 'maniau-v', 'walk-v']),
                p.write(
                    's1-write-densha',
                    'te-yokatta',
                    '{train}に{maniatte}{good-past}',
                    'Katakan: “Syukur saya sempat naik kereta.”',
                    'Say: “I am glad I made the train.”',
                ),
                p.write(
                    's1-write-taxi',
                    'te-yokatta',
                    '{taxi}に{notte}{good-past}',
                    'Katakan: “Untung saya naik taksi.”',
                    'Say: “Good thing I took a taxi.”',
                ),
                p.write(
                    's1-write-kiite',
                    'te-yokatta',
                    '{ekiin}に{kiite}{good-past}',
                    'Katakan: “Untung saya bertanya ke petugas stasiun.”',
                    'Say: “Good thing I asked the station staff.”',
                ),
                match('s1-match-relief', groups['relief']),
            ],
        ),
        step(
            'two',
            'Berkat dan gara-gara',
            'Thanks to and because of',
            [
                {'words': [*groups['cause'], *groups['late']]},
                p.pattern(
                    'okage-sei',
                    'Pakai Nのおかげで untuk sebab yang membantu dan Nのせいで untuk sebab yang merugikan: じこのせいででんしゃがおくれました.',
                    'Use Nのおかげで for a helpful cause and Nのせいで for a harmful one: じこのせいででんしゃがおくれました.',
                    EKIIN,
                    JIKO,
                ),
                {'carrier': '事'},
                {'carrier': '故'},
            ],
            [
                understand('s2-listen-ekiin', 'listen', [EKIIN], [JIKO], [DENSHA]),
                understand('s2-read-ame', 'read', [AME], [TOMODACHI], [EKIIN]),
                p.carrier_q('s2-carrier-jiko', 'jiko', ['jiko', 'hassha', 'train']),
                p.write(
                    's2-write-ekiin',
                    'okage-sei',
                    '{ekiin}の{okagede}{maniaimashita}',
                    'Katakan: “Berkat petugas stasiun, saya sempat.”',
                    'Say: “Thanks to the station staff, I made it.”',
                ),
                p.write(
                    's2-write-jiko',
                    'okage-sei',
                    '{jiko}の{seide}{train}が{okuremashita}',
                    'Katakan: “Gara-gara kecelakaan, keretanya terlambat.”',
                    'Say: “Because of an accident, the train was late.”',
                ),
                p.write(
                    's2-write-ame',
                    'okage-sei',
                    '{rain}の{seide}{road}が{kondeimashita}',
                    'Katakan: “Gara-gara hujan, jalannya padat.”',
                    'Say: “Because of the rain, the roads were crowded.”',
                ),
                match('s2-match-cause', groups['cause']),
                match('s2-match-late', groups['late']),
                understand('s2-listen-hassha', 'listen', [HASSHA], [TOMODACHI], [JIKO]),
            ],
        ),
        step(
            'three',
            'Karena itu',
            'Because of that',
            [
                {'words': [*groups['reason'], *groups['rush']]},
                p.pattern(
                    'te-de-riyuu',
                    'Pakai bentuk て atau Nで untuk menyebut sebab: じこででんしゃがとまりました.',
                    'Use the te-form or Nで to give a cause: じこででんしゃがとまりました.',
                    TOMARU,
                    HASHITTE,
                ),
                {'carrier': '転'},
                {'carrier': '自'},
            ],
            [
                understand('s3-listen-tomaru', 'listen', [TOMARU], [YUKI], [JIKO]),
                understand('s3-read-nebou', 'read', [NEBOU], [HASHITTE], [TOMARU]),
                p.carrier_q('s3-carrier-jitensha', 'bicycle', ['bicycle', 'bus', 'taxi']),
                p.write(
                    's3-write-tomaru',
                    'te-de-riyuu',
                    '{jiko}で{train}が{tomarimashita}',
                    'Katakan: “Kereta berhenti karena kecelakaan.”',
                    'Say: “The train stopped because of an accident.”',
                ),
                p.write(
                    's3-write-yuki',
                    'te-de-riyuu',
                    '{snow}で{bus}が{okuremashita}',
                    'Katakan: “Busnya terlambat karena salju.”',
                    'Say: “The bus was late because of the snow.”',
                ),
                p.write(
                    's3-write-nebou',
                    'te-de-riyuu',
                    '{neboushite}{chikokushimashita}',
                    'Katakan: “Saya terlambat karena kesiangan.”',
                    'Say: “I was late because I overslept.”',
                ),
                match('s3-match-reason', groups['reason']),
                match('s3-match-rush', groups['rush']),
                understand('s3-listen-hoomu', 'listen', [HOOMU], [HASSHA], [YUKI]),
            ],
        ),
        step(
            'four',
            'Cerita pagi tadi',
            'This morning\'s story',
            [],
            [
                understand('s4-listen-pagi', 'listen', [NEBOU, TAXI], [HASHITTE, DENSHA], [YUKI, KIITE]),
                understand('s4-read-pagi', 'read', [AME, HAYAKU], [JIKO, TAXI], [TOMODACHI, DENSHA]),
                understand('s4-read-tomaru', 'read', [TOMARU], [YUKI], [AME]),
                p.write(
                    's4-write-hayaku',
                    'te-yokatta',
                    '{hayaku}{house}を{leave-te}{good-past}',
                    'Katakan: “Untung saya berangkat dari rumah lebih awal.”',
                    'Say: “Good thing I left home early.”',
                ),
                p.write(
                    's4-write-tomodachi',
                    'okage-sei',
                    '{friend}の{okagede}{chikokushimasendeshita}',
                    'Katakan: “Berkat teman, saya tidak terlambat.”',
                    'Say: “Thanks to my friend, I was not late.”',
                ),
                p.write(
                    's4-write-hashitte',
                    'te-de-riyuu',
                    '{hashitte}{tired-mashita}',
                    'Katakan: “Saya lelah karena berlari.”',
                    'Say: “I got tired from running.”',
                ),
                match('s4-match-mix', ['jiko', 'abunai', 'nebou-suru', 'okagede']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-yokatta',
                    'te-yokatta',
                    '{train}に{maniatte}{good-past}',
                    'Katakan: “Syukur saya sempat naik kereta.”',
                    'Say: “I am glad I made the train.”',
                ),
                p.write(
                    'palm-sei',
                    'okage-sei',
                    '{jiko}の{seide}{train}が{okuremashita}',
                    'Katakan: “Gara-gara kecelakaan, keretanya terlambat.”',
                    'Say: “Because of an accident, the train was late.”',
                ),
                p.write(
                    'palm-riyuu',
                    'te-de-riyuu',
                    '{neboushite}{chikokushimashita}',
                    'Katakan: “Saya terlambat karena kesiangan.”',
                    'Say: “I was late because I overslept.”',
                ),
                understand('palm-read', 'read', [EKIIN, YUKI], [AME, HASHITTE], [TOMODACHI, TOMARU]),
                understand('palm-listen', 'listen', [KIITE, NEBOU], [TAXI, TOMARU], [HAYAKU, YUKI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-yokatta',
                    'te-yokatta',
                    '{taxi}に{notte}{good-past}',
                    'Katakan: “Untung saya naik taksi.”',
                    'Say: “Good thing I took a taxi.”',
                ),
                p.write(
                    'rev-okage',
                    'okage-sei',
                    '{ekiin}の{okagede}{maniaimashita}',
                    'Katakan: “Berkat petugas stasiun, saya sempat.”',
                    'Say: “Thanks to the station staff, I made it.”',
                ),
                p.write(
                    'rev-riyuu',
                    'te-de-riyuu',
                    '{snow}で{bus}が{okuremashita}',
                    'Katakan: “Busnya terlambat karena salju.”',
                    'Say: “The bus was late because of the snow.”',
                ),
                understand('rev-read-ame', 'read', [AME], [EKIIN], [HAYAKU]),
                understand('rev-listen-tomaru', 'listen', [TOMARU], [HASHITTE], [DENSHA]),
                understand('rev-listen', 'listen', [DENSHA, JIKO], [KIITE, AME], [TAXI, NEBOU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw70():
    """Bangun Paw 70 (spesifikasi sumber Pemetaan Kobe Paw 62) secara bersih."""
    return _build()
