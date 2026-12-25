"""Paw 62 (Kota 4 Kobe · Tahap 1 · Aturan Sampah dan Lingkungan): Usahakan & Paling Lambat (〜ようにしている / 〜ようにしてください / 〜までに).

Mengikuti rancangan `docs/arsip/Pemetaan_Kobe_N4_atum.md` (branch `claude/kobe-pemetaan`, paw-54, kini paw-62):
- 3 pola tata bahasa sesuai `docs/Penyelarasan_Pola_N4_atum.md` (PR #90): `youni-shiteiru`, `youni-shitekudasai`,
  `made-ni` (ことになっている ditunda ke N3).
- 5 kanji N4 baru: 町 (町), 所 (所), 場 (場所), 捨 (捨てる), 守 (守る).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('gomi', 'ごみ', 'sampah', 'garbage, trash'),
        n4_word('suteru-v', 'すてる', 'membuang', 'to throw away', '捨てる'),
        n4_word('basho', 'ばしょ', 'tempat, lokasi', 'place, location', '場所'),
        n4_word('kimari', 'きまり', 'peraturan, ketentuan', 'rule, regulation', '決まり'),
        n4_word('bunbetsu', 'ぶんべつ', 'pemilahan sampah', 'sorting (garbage)', '分別'),
        form('youni-shiteimasu', 'ようにしています', 'berusaha untuk (rutin)', 'try to (make a point of)'),
        form('youni-shitekudasai', 'ようにしてください', 'tolong usahakan untuk', 'please make sure to'),
        form('bunbetsu-suru', 'ぶんべつする', 'memilah sampah', 'to sort garbage', '分別する'),
        n4_word('moeru-gomi', 'もえるごみ', 'sampah yang bisa dibakar', 'burnable garbage', '燃えるごみ'),
        n4_word('moenai-gomi', 'もえないごみ', 'sampah yang tidak bisa dibakar', 'non-burnable garbage', '燃えないごみ'),
        n4_word('shigen-gomi', 'しげんごみ', 'sampah daur ulang', 'recyclable garbage', '資源ごみ'),
        n4_word('sodai-gomi', 'そだいごみ', 'sampah barang besar', 'bulky garbage', '粗大ごみ'),
        n4_word('kan-can', 'かん', 'kaleng', 'can', '缶'),
        n4_word('bin-bottle', 'びん', 'botol kaca', 'glass bottle', '瓶'),
        n4_word('petto-botoru', 'ペットボトル', 'botol plastik', 'plastic bottle'),
        n4_word('gomibukuro', 'ごみぶくろ', 'kantong sampah', 'garbage bag', 'ごみ袋'),
        n4_word('shuushuubi', 'しゅうしゅうび', 'hari pengambilan sampah', 'collection day', '収集日'),
        n4_word('kairanban', 'かいらんばん', 'papan edaran warga', 'neighborhood circular', '回覧板'),
        n4_word('jichikai', 'じちかい', 'perkumpulan warga', 'residents association', '自治会'),
        n4_word('souon', 'そうおん', 'kebisingan', 'noise', '騒音'),
    ]

    p = N4Paw(
        62,
        text('Aturan sampah di kota', 'Garbage rules in town'),
        words,
        [],
        {
            'youni-shiteiru': {
                'title': 'V(kamus/ない)ようにしている',
                'reason': text(
                    'Pakai 〜ようにしています untuk hal yang terus kamu usahakan setiap hari.',
                    'Use 〜ようにしています for something you keep trying to do every day.',
                ),
            },
            'youni-shitekudasai': {
                'title': 'V(kamus/ない)ようにしてください',
                'reason': text(
                    'Pakai 〜ようにしてください untuk meminta orang lain membiasakan sesuatu dengan sopan.',
                    'Use 〜ようにしてください to politely ask someone to make a habit of something.',
                ),
            },
            'made-ni': {
                'title': 'N、V(kamus)までに',
                'reason': text(
                    'Pakai 〜までに untuk batas waktu: sesuatu harus selesai paling lambat saat itu.',
                    'Use 〜までに for a deadline: something has to be done by that time.',
                ),
            },
        },
        prev='paw-61',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('町', 'town', 'まち'),
        p.make_carrier('所', 'place-n', 'ところ'),
        p.make_carrier('場', 'basho', 'ば'),
        p.make_carrier('捨', 'suteru-v', 'す'),
        p.make_carrier('守', 'keep-rule', 'まも'),
    ]

    ASA_DASU = L('{every-morning}{gomi}を{put-out-v}{youni-shiteimasu}',
                 'Saya berusaha mengeluarkan sampah setiap pagi.',
                 'I make a point of taking out the garbage every morning.', 'youni-shiteiru')
    RULE_MAMORU = L('{town}の{kimari}を{keep-rule}{youni-shiteimasu}',
                    'Saya berusaha menaati peraturan kota.',
                    'I try to follow the town rules.', 'youni-shiteiru')
    HAYAKU_NERU = L('{night}は{hayaku}{sleep-v}{youni-shiteimasu}',
                    'Malam hari saya berusaha tidur lebih awal.',
                    'I try to go to bed early at night.', 'youni-shiteiru')

    BUNBETSU_KUDASAI = L('{gomi}は{bunbetsu-suru}{youni-shitekudasai}',
                         'Tolong usahakan memilah sampah.',
                         'Please make sure to sort the garbage.', 'youni-shitekudasai')
    BASHO_KUDASAI = L('{gomi}は{this-n}{basho}に{suteru-v}{youni-shitekudasai}',
                      'Tolong usahakan membuang sampah di tempat ini.',
                      'Please make sure to throw garbage away at this place.', 'youni-shitekudasai')
    MADO_KUDASAI = L('{night}は{window}を{close-tr}{youni-shitekudasai}',
                     'Malam hari tolong usahakan menutup jendela.',
                     'Please make sure to close the window at night.', 'youni-shitekudasai')

    GETSU_MADENI = L('{gomi}は{mon}の{morning-t}{by-time}{put-out-v}{youni-shitekudasai}',
                     'Tolong keluarkan sampah paling lambat Senin pagi.',
                     'Please put the garbage out by Monday morning.', 'made-ni')
    JITENSHA_MADENI = L('{bicycle}は{night}{by-time}{this-n}{basho}に{oku-v}{youni-shitekudasai}',
                        'Tolong taruh sepeda di tempat ini sebelum malam.',
                        'Please leave your bicycle at this place by night.', 'made-ni')
    ASU_MADENI = L('{tomorrow}の{morning-t}{by-time}{gomi}を{bunbetsu-suru}{youni-shiteimasu}',
                   'Saya berusaha memilah sampah paling lambat besok pagi.',
                   'I try to sort the garbage by tomorrow morning.', 'made-ni')

    MOERU_KUDASAI = L('{moeru-gomi}は{mon}に{put-out-v}{youni-shitekudasai}',
                      'Tolong keluarkan sampah yang bisa dibakar hari Senin.',
                      'Please put out burnable garbage on Monday.', 'youni-shitekudasai')
    KAN_SHITEIRU = L('{kan-can}と{bin-bottle}は{bunbetsu-suru}{youni-shiteimasu}',
                     'Saya berusaha memilah kaleng dan botol kaca.',
                     'I try to sort cans and glass bottles.', 'youni-shiteiru')
    SODAI_MADENI = L('{sodai-gomi}は{shuushuubi}の{morning-t}{by-time}{put-out-v}{youni-shitekudasai}',
                     'Tolong keluarkan sampah barang besar paling lambat pagi hari pengambilan.',
                     'Please put out bulky garbage by the morning of collection day.', 'made-ni')

    groups = {
        'kinds': ['moeru-gomi', 'moenai-gomi', 'shigen-gomi', 'sodai-gomi'],
        'items': ['kan-can', 'bin-bottle', 'petto-botoru', 'gomibukuro'],
        'local': ['shuushuubi', 'kairanban', 'jichikai', 'souon'],
        'gomi-g': ['gomi', 'kimari', 'youni-shiteimasu'],
        'sort': ['bunbetsu', 'bunbetsu-suru', 'youni-shitekudasai'],
        'throw': ['basho', 'suteru-v', 'by-time'],
    }

    steps = [
        step(
            'one',
            'Aku berusaha',
            'I try to',
            [
                {'words': [*groups['gomi-g'], *groups['kinds']]},
                p.pattern(
                    'youni-shiteiru',
                    'Pakai ようにしています untuk usaha yang kamu jaga: まいあさごみをだすようにしています.',
                    'Use ようにしています for an effort you keep up: まいあさごみをだすようにしています.',
                    ASA_DASU,
                    RULE_MAMORU,
                ),
                {'carrier': '町'},
                {'carrier': '守'},
            ],
            [
                understand('s1-listen-dasu', 'listen', [ASA_DASU], [HAYAKU_NERU], [RULE_MAMORU]),
                understand('s1-read-mamoru', 'read', [RULE_MAMORU], [HAYAKU_NERU], [ASA_DASU]),
                p.carrier_q('s1-carrier-machi', 'town', ['town', 'neighborhood', 'station']),
                p.carrier_q('s1-carrier-mamoru', 'keep-rule', ['keep-rule', 'put-out-v', 'sleep-v']),
                p.write(
                    's1-write-dasu',
                    'youni-shiteiru',
                    '{every-morning}{gomi}を{put-out-v}{youni-shiteimasu}',
                    'Katakan: “Saya berusaha mengeluarkan sampah setiap pagi.”',
                    'Say: “I make a point of taking out the garbage every morning.”',
                ),
                p.write(
                    's1-write-neru',
                    'youni-shiteiru',
                    '{night}は{hayaku}{sleep-v}{youni-shiteimasu}',
                    'Katakan: “Malam hari saya berusaha tidur lebih awal.”',
                    'Say: “I try to go to bed early at night.”',
                ),
                match('s1-match-gomi', groups['gomi-g']),
                match('s1-match-kinds', groups['kinds']),
            ],
        ),
        step(
            'two',
            'Tolong usahakan',
            'Please make sure to',
            [
                {'words': [*groups['sort'], *groups['items']]},
                p.pattern(
                    'youni-shitekudasai',
                    'Pakai ようにしてください untuk meminta orang lain membiasakan sesuatu: ごみはぶんべつするようにしてください.',
                    'Use ようにしてください to ask someone to make a habit of something: ごみはぶんべつするようにしてください.',
                    BUNBETSU_KUDASAI,
                    MADO_KUDASAI,
                ),
                {'carrier': '所'},
            ],
            [
                understand('s2-listen-bunbetsu', 'listen', [BUNBETSU_KUDASAI], [ASA_DASU], [MADO_KUDASAI]),
                understand('s2-read-mado', 'read', [MADO_KUDASAI], [BUNBETSU_KUDASAI], [RULE_MAMORU]),
                p.carrier_q('s2-carrier-tokoro', 'place-n', ['place-n', 'town', 'neighborhood']),
                p.write(
                    's2-write-bunbetsu',
                    'youni-shitekudasai',
                    '{gomi}は{bunbetsu-suru}{youni-shitekudasai}',
                    'Minta dengan sopan: tolong usahakan memilah sampah.',
                    'Ask politely: please make sure to sort the garbage.',
                ),
                p.write(
                    's2-write-mado',
                    'youni-shitekudasai',
                    '{night}は{window}を{close-tr}{youni-shitekudasai}',
                    'Minta dengan sopan: malam hari tolong usahakan menutup jendela.',
                    'Ask politely: please make sure to close the window at night.',
                ),
                match('s2-match-sort', groups['sort']),
                match('s2-match-items', groups['items']),
                understand('s2-listen-kan', 'listen', [KAN_SHITEIRU], [MOERU_KUDASAI], [ASA_DASU]),
            ],
        ),
        step(
            'three',
            'Paling lambat',
            'By the deadline',
            [
                {'words': ['basho', 'suteru-v', *groups['local']]},
                p.pattern(
                    'made-ni',
                    'Pakai までに untuk batas waktu: ごみはげつようびのあさまでにだすようにしてください.',
                    'Use までに for a deadline: ごみはげつようびのあさまでにだすようにしてください.',
                    GETSU_MADENI,
                    JITENSHA_MADENI,
                ),
                {'carrier': '場'},
                {'carrier': '捨'},
            ],
            [
                understand('s3-listen-getsu', 'listen', [GETSU_MADENI], [JITENSHA_MADENI], [ASA_DASU]),
                understand('s3-read-asu', 'read', [ASU_MADENI], [BUNBETSU_KUDASAI], [GETSU_MADENI]),
                understand('s3-listen-basho', 'listen', [BASHO_KUDASAI], [MADO_KUDASAI], [JITENSHA_MADENI]),
                p.carrier_q('s3-carrier-basho', 'basho', ['basho', 'place-n', 'gomi']),
                p.carrier_q('s3-carrier-suteru', 'suteru-v', ['suteru-v', 'put-out-v', 'oku-v']),
                p.write(
                    's3-write-getsu',
                    'made-ni',
                    '{gomi}は{mon}の{morning-t}{by-time}{put-out-v}{youni-shitekudasai}',
                    'Sampaikan batas waktunya: tolong keluarkan sampah paling lambat Senin pagi.',
                    'Give the deadline: please put the garbage out by Monday morning.',
                ),
                p.write(
                    's3-write-jitensha',
                    'made-ni',
                    '{bicycle}は{night}{by-time}{this-n}{basho}に{oku-v}{youni-shitekudasai}',
                    'Sampaikan batas waktunya: tolong taruh sepeda di tempat ini sebelum malam.',
                    'Give the deadline: please leave your bicycle at this place by night.',
                ),
                match('s3-match-throw', groups['throw']),
                match('s3-match-local', groups['local']),
                understand('s3-listen-sodai', 'listen', [SODAI_MADENI], [GETSU_MADENI], [KAN_SHITEIRU]),
            ],
        ),
        step(
            'four',
            'Papan aturan apartemen',
            'The apartment notice board',
            [],
            [
                understand('s4-listen-board', 'listen', [GETSU_MADENI, BUNBETSU_KUDASAI], [ASU_MADENI, MADO_KUDASAI], [JITENSHA_MADENI, ASA_DASU]),
                understand('s4-read-board', 'read', [BASHO_KUDASAI, RULE_MAMORU], [MADO_KUDASAI, HAYAKU_NERU], [BUNBETSU_KUDASAI, ASA_DASU]),
                match('s4-match-mix', ['gomi', 'bunbetsu', 'basho', 'kimari']),
                understand('s4-read-sodai', 'read', [SODAI_MADENI], [MOERU_KUDASAI], [KAN_SHITEIRU]),
                p.write(
                    's4-write-basho',
                    'youni-shitekudasai',
                    '{gomi}は{this-n}{basho}に{suteru-v}{youni-shitekudasai}',
                    'Minta dengan sopan: tolong usahakan membuang sampah di tempat ini.',
                    'Ask politely: please make sure to throw garbage away at this place.',
                ),
                p.write(
                    's4-write-asu',
                    'made-ni',
                    '{tomorrow}の{morning-t}{by-time}{gomi}を{bunbetsu-suru}{youni-shiteimasu}',
                    'Katakan: “Saya berusaha memilah sampah paling lambat besok pagi.”',
                    'Say: “I try to sort the garbage by tomorrow morning.”',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-shiteiru',
                    'youni-shiteiru',
                    '{town}の{kimari}を{keep-rule}{youni-shiteimasu}',
                    'Katakan: “Saya berusaha menaati peraturan kota.”',
                    'Say: “I try to follow the town rules.”',
                ),
                p.write(
                    'palm-kudasai',
                    'youni-shitekudasai',
                    '{gomi}は{bunbetsu-suru}{youni-shitekudasai}',
                    'Minta dengan sopan: tolong usahakan memilah sampah.',
                    'Ask politely: please make sure to sort the garbage.',
                ),
                p.write(
                    'palm-madeni',
                    'made-ni',
                    '{gomi}は{mon}の{morning-t}{by-time}{put-out-v}{youni-shitekudasai}',
                    'Sampaikan batas waktunya: tolong keluarkan sampah paling lambat Senin pagi.',
                    'Give the deadline: please put the garbage out by Monday morning.',
                ),
                understand('palm-read-kan', 'read', [KAN_SHITEIRU, SODAI_MADENI], [MOERU_KUDASAI, GETSU_MADENI], [ASA_DASU, BASHO_KUDASAI]),
                understand('palm-listen', 'listen', [RULE_MAMORU, BASHO_KUDASAI], [HAYAKU_NERU, MADO_KUDASAI], [ASU_MADENI, JITENSHA_MADENI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-shiteiru',
                    'youni-shiteiru',
                    '{every-morning}{gomi}を{put-out-v}{youni-shiteimasu}',
                    'Katakan: “Saya berusaha mengeluarkan sampah setiap pagi.”',
                    'Say: “I make a point of taking out the garbage every morning.”',
                ),
                p.write(
                    'rev-kudasai',
                    'youni-shitekudasai',
                    '{night}は{window}を{close-tr}{youni-shitekudasai}',
                    'Minta dengan sopan: malam hari tolong usahakan menutup jendela.',
                    'Ask politely: please make sure to close the window at night.',
                ),
                p.write(
                    'rev-madeni',
                    'made-ni',
                    '{bicycle}は{night}{by-time}{this-n}{basho}に{oku-v}{youni-shitekudasai}',
                    'Sampaikan batas waktunya: tolong taruh sepeda di tempat ini sebelum malam.',
                    'Give the deadline: please leave your bicycle at this place by night.',
                ),
                understand('rev-read-moeru', 'read', [MOERU_KUDASAI], [SODAI_MADENI], [KAN_SHITEIRU]),
                understand('rev-listen-sodai', 'listen', [SODAI_MADENI], [KAN_SHITEIRU], [GETSU_MADENI]),
                understand('rev-listen', 'listen', [ASA_DASU, GETSU_MADENI], [HAYAKU_NERU, BUNBETSU_KUDASAI], [RULE_MAMORU, JITENSHA_MADENI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw62():
    """Bangun Paw 62 (Kota 4 Kobe · Tahap 1) secara bersih."""
    return _build()
