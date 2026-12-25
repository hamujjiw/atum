"""Paw 75 (Kota 4 Kobe · Pemetaan tahap 8 · Masak nabe bergantian): うちに / かわりに / Vた後で.

Spesifikasi sumber Pemetaan Kobe Paw 67 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
Keputusan pemilik 3 Desember 2026 (pilihan B): slot おきに dan から作る、でできている diganti うちに dan かわりに dari
Tabel 4 Penyelarasan.
- 3 pola: `uchi-ni`, `kawari-ni`, `ta-ato-de`.
- 7 kanji: 野 菜 (野菜), 切 (切る), 飯 (ご飯), 持 (持つ), 品 (品物), 昼 (昼).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('nabe', 'なべ', 'nabe, masakan panci', 'hot pot', '鍋'),
        n4_word('shinsen', 'しんせん', 'segar', 'fresh', '新鮮'),
        form('uchini', 'うちに', 'selagi', 'while (still)'),
        form('samenai', 'さめない', 'belum dingin', 'not getting cold', '冷めない'),
        form('kaerimashou', 'かえりましょう', 'ayo pulang', "let's go home", '帰りましょう'),
        form('tsukurimashou', 'つくりましょう', 'ayo masak', "let's make it", '作りましょう'),
        n4_word('cut-v', 'きる', 'memotong', 'to cut', '切る', new_sense=True),
        form('kirimasu', 'きります', 'memotong (sopan)', 'cut (polite)', '切ります'),
        form('kitta', 'きった', 'memotong (bentuk た)', 'cut (ta-form)', '切った'),
        form('kawarini', 'かわりに', 'sebagai ganti', 'instead of'),
        n4_word('toufu', 'とうふ', 'tahu', 'tofu', '豆腐'),
        n4_word('udon', 'うどん', 'udon', 'udon noodles'),
        form('iremashita', 'いれました', 'memasukkan (lampau)', 'put in', '入れました'),
        form('araimasu', 'あらいます', 'mencuci (sopan)', 'wash (polite)', '洗います'),
        form('aratta', 'あらった', 'mencuci (bentuk た)', 'washed (ta-form)', '洗った'),
    ]

    p = N4Paw(
        75,
        text('Masak nabe bergantian', 'Taking turns cooking nabe'),
        words,
        [],
        {
            'uchi-ni': {
                'title': 'Aうちに、Vないうちに',
                'reason': text(
                    'Pakai 〜うちに untuk melakukan sesuatu selagi keadaan belum berubah.',
                    'Use 〜うちに to do something while things have not changed yet.',
                ),
            },
            'kawari-ni': {
                'title': 'Nのかわりに、Vかわりに',
                'reason': text(
                    'Pakai 〜かわりに untuk mengganti sesuatu atau seseorang dengan yang lain.',
                    'Use 〜かわりに to swap one thing or person for another.',
                ),
            },
            'ta-ato-de': {
                'title': 'Vた後で',
                'reason': text(
                    'Pakai Vたあとで untuk langkah yang dikerjakan sesudah langkah lain.',
                    'Use Vたあとで for a step done after another step.',
                ),
            },
        },
        prev='paw-74',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('野', 'vegetable', 'や'),
        p.make_carrier('菜', 'vegetable', 'さい'),
        p.make_carrier('切', 'cut-v', 'き'),
        p.make_carrier('飯', 'meal', 'はん'),
        p.make_carrier('持', 'hold-v', 'も'),
        p.make_carrier('品', 'shinamono', 'しな'),
        p.make_carrier('昼', 'noon', 'ひる'),
    ]

    ATSUI = L('{hot}{uchini}{eat-mashou}',
              'Ayo makan selagi panas.',
              "Let's eat while it's hot.", 'uchi-ni')
    SHINSEN = L('{vegetable}が{shinsen}な{uchini}{tsukurimashou}',
                'Ayo masak selagi sayurnya masih segar.',
                "Let's cook while the vegetables are fresh.", 'uchi-ni')
    AKARUI = L('{bright-a}{uchini}{kaerimashou}',
               'Ayo pulang selagi masih terang.',
               "Let's go home while it's still light.", 'uchi-ni')
    SAMENAI = L('{nabe}が{samenai}{uchini}{tabete}ください',
                'Makanlah sebelum nabe-nya dingin.',
                'Please eat before the hot pot gets cold.', 'uchi-ni')

    TOUFU = L('{meat}の{kawarini}{toufu}を{put-in-masu}',
              'Sebagai ganti daging, saya masukkan tahu.',
              'I put in tofu instead of meat.', 'kawari-ni')
    TOMODACHI = L('{friend}の{kawarini}{self}が{kirimasu}',
                  'Saya yang memotong, menggantikan teman.',
                  "I'll do the cutting instead of my friend.", 'kawari-ni')
    UDON = L('{meal}の{kawarini}{udon}を{iremashita}',
             'Sebagai ganti nasi, saya memasukkan udon.',
             'I put in udon instead of rice.', 'kawari-ni')
    SARA = L('{vegetable}を{cut-v}{kawarini}、{plate}を{araimasu}',
             'Sebagai ganti memotong sayur, saya mencuci piring.',
             'Instead of cutting vegetables, I will wash the dishes.', 'kawari-ni')

    KITTA = L('{vegetable}を{kitta}{later-adv}、{nabe}に{put-in-masu}',
              'Sesudah memotong sayur, saya masukkan ke nabe.',
              'After cutting the vegetables, I put them in the pot.', 'ta-ato-de')
    TABETA = L('{eat-ta}{later-adv}、{plate}を{araimasu}',
               'Sesudah makan, saya mencuci piring.',
               'After eating, I wash the dishes.', 'ta-ato-de')
    HIRU = L('{lunch}を{eat-ta}{later-adv}、{shopping}に{go-masu}',
             'Sesudah makan siang, saya pergi belanja.',
             'After lunch, I go shopping.', 'ta-ato-de')
    NABE = L('{nabe}を{eat-ta}{later-adv}、{plate}を{araimasu}',
             'Sesudah makan nabe, saya mencuci piring.',
             'After eating the hot pot, I wash the dishes.', 'ta-ato-de')
    TE = L('{hand}を{aratta}{later-adv}、{vegetable}を{kirimasu}',
           'Sesudah mencuci tangan, saya memotong sayur.',
           'After washing my hands, I cut the vegetables.', 'ta-ato-de')

    JUNBAN = L('{junban}に{nabe}のざいりょうを{carry-te}くることにしました',
               'Kami memutuskan membawa bahan nabe bergiliran.',
               'We decided to bring the hot pot ingredients in turns.', None)

    groups = {
        'while': ['nabe', 'shinsen', 'uchini', 'samenai'],
        'go': ['kaerimashou', 'tsukurimashou', 'junban'],
        'instead': ['kawarini', 'toufu', 'udon', 'iremashita'],
        'cut': ['cut-v', 'kirimasu', 'kitta', 'araimasu'],
        'after': ['aratta', 'kitta', 'junban'],
    }

    steps = [
        step(
            'one',
            'Selagi panas',
            "While it's hot",
            [
                {'words': [*groups['while'], 'kaerimashou', 'tsukurimashou']},
                p.pattern(
                    'uchi-ni',
                    'Pakai うちに untuk melakukan sesuatu selagi keadaan belum berubah: あついうちにたべましょう.',
                    "Use うちに to do something before things change: あついうちにたべましょう.",
                    ATSUI,
                    SAMENAI,
                ),
                {'carrier': '野'},
                {'carrier': '菜'},
                {'carrier': '品'},
            ],
            [
                understand('s1-listen-atsui', 'listen', [ATSUI], [AKARUI], [SHINSEN]),
                understand('s1-read-samenai', 'read', [SAMENAI], [SHINSEN], [ATSUI]),
                p.carrier_q('s1-carrier-yasai', 'vegetable', ['vegetable', 'meat', 'nabe']),
                p.carrier_q('s1-carrier-shinamono', 'shinamono', ['shinamono', 'vegetable', 'plate']),
                p.write(
                    's1-write-atsui',
                    'uchi-ni',
                    '{hot}{uchini}{eat-mashou}',
                    'Ajak teman: ayo makan selagi panas.',
                    "Invite a friend: let's eat while it's hot.",
                ),
                p.write(
                    's1-write-akarui',
                    'uchi-ni',
                    '{bright-a}{uchini}{kaerimashou}',
                    'Ajak teman: ayo pulang selagi masih terang.',
                    "Invite a friend: let's go home while it's still light.",
                ),
                p.write(
                    's1-write-samenai',
                    'uchi-ni',
                    '{nabe}が{samenai}{uchini}{tabete}ください',
                    'Katakan: “Makanlah sebelum nabe-nya dingin.”',
                    'Say: “Please eat before the hot pot gets cold.”',
                ),
                match('s1-match-while', groups['while']),
                understand('s1-listen-junban', 'listen', [JUNBAN], [SHINSEN], [AKARUI]),
            ],
        ),
        step(
            'two',
            'Sebagai ganti',
            'Instead',
            [
                {'words': [*groups['instead'], 'cut-v', 'kirimasu', 'araimasu']},
                p.pattern(
                    'kawari-ni',
                    'Pakai Nのかわりに untuk mengganti sesuatu dengan yang lain: にくのかわりにとうふをいれます.',
                    'Use Nのかわりに to swap one thing for another: にくのかわりにとうふをいれます.',
                    TOUFU,
                    TOMODACHI,
                ),
                {'carrier': '切'},
                {'carrier': '飯'},
            ],
            [
                understand('s2-listen-toufu', 'listen', [TOUFU], [UDON], [ATSUI]),
                understand('s2-read-tomodachi', 'read', [TOMODACHI], [SARA], [TOUFU]),
                p.carrier_q('s2-carrier-kiru', 'cut-v', ['cut-v', 'hold-v', 'wash-v']),
                p.carrier_q('s2-carrier-gohan', 'meal', ['meal', 'udon', 'toufu']),
                p.write(
                    's2-write-toufu',
                    'kawari-ni',
                    '{meat}の{kawarini}{toufu}を{put-in-masu}',
                    'Katakan: “Sebagai ganti daging, saya masukkan tahu.”',
                    'Say: “I put in tofu instead of meat.”',
                ),
                p.write(
                    's2-write-tomodachi',
                    'kawari-ni',
                    '{friend}の{kawarini}{self}が{kirimasu}',
                    'Katakan: “Saya yang memotong, menggantikan teman.”',
                    "Say: “I'll do the cutting instead of my friend.”",
                ),
                p.write(
                    's2-write-udon',
                    'kawari-ni',
                    '{meal}の{kawarini}{udon}を{iremashita}',
                    'Katakan: “Sebagai ganti nasi, saya memasukkan udon.”',
                    'Say: “I put in udon instead of rice.”',
                ),
                match('s2-match-instead', groups['instead']),
                match('s2-match-go', groups['go']),
            ],
        ),
        step(
            'three',
            'Sesudah itu',
            'After that',
            [
                {'words': ['kitta', 'aratta']},
                p.pattern(
                    'ta-ato-de',
                    'Pakai bentuk た lalu あとで untuk langkah berikutnya: やさいをきったあとで、なべにいれます.',
                    'Use the ta-form plus あとで for the next step: やさいをきったあとで、なべにいれます.',
                    KITTA,
                    TABETA,
                ),
                {'carrier': '持'},
                {'carrier': '昼'},
            ],
            [
                understand('s3-listen-kitta', 'listen', [KITTA], [TE], [NABE]),
                understand('s3-read-hiru', 'read', [HIRU], [TABETA], [KITTA]),
                p.carrier_q('s3-carrier-motsu', 'hold-v', ['hold-v', 'cut-v', 'put-in-v']),
                p.carrier_q('s3-carrier-hiru', 'noon', ['noon', 'night', 'morning-t']),
                p.write(
                    's3-write-kitta',
                    'ta-ato-de',
                    '{vegetable}を{kitta}{later-adv}[、]{nabe}に{put-in-masu}',
                    'Katakan: “Sesudah memotong sayur, saya masukkan ke nabe.”',
                    'Say: “After cutting the vegetables, I put them in the pot.”',
                ),
                p.write(
                    's3-write-tabeta',
                    'ta-ato-de',
                    '{eat-ta}{later-adv}[、]{plate}を{araimasu}',
                    'Katakan: “Sesudah makan, saya mencuci piring.”',
                    'Say: “After eating, I wash the dishes.”',
                ),
                p.write(
                    's3-write-te',
                    'ta-ato-de',
                    '{hand}を{aratta}{later-adv}[、]{vegetable}を{kirimasu}',
                    'Katakan: “Sesudah mencuci tangan, saya memotong sayur.”',
                    'Say: “After washing my hands, I cut the vegetables.”',
                ),
                match('s3-match-cut', groups['cut']),
                match('s3-match-after', groups['after']),
                understand('s3-listen-sara', 'listen', [SARA], [UDON], [HIRU]),
            ],
        ),
        step(
            'four',
            'Malam nabe',
            'Nabe night',
            [],
            [
                understand('s4-listen-mix', 'listen', [ATSUI, TOUFU], [SAMENAI, UDON], [AKARUI, TOMODACHI]),
                understand('s4-read-mix', 'read', [KITTA, SHINSEN], [TE, SAMENAI], [TABETA, ATSUI]),
                understand('s4-read-junban', 'read', [JUNBAN], [HIRU], [SARA]),
                p.write(
                    's4-write-shinsen',
                    'uchi-ni',
                    '{vegetable}が{shinsen}な{uchini}{tsukurimashou}',
                    'Ajak teman: ayo masak selagi sayurnya masih segar.',
                    "Invite a friend: let's cook while the vegetables are fresh.",
                ),
                p.write(
                    's4-write-sara',
                    'kawari-ni',
                    '{vegetable}を{cut-v}{kawarini}[、]{plate}を{araimasu}',
                    'Katakan: “Sebagai ganti memotong sayur, saya mencuci piring.”',
                    'Say: “Instead of cutting vegetables, I will wash the dishes.”',
                ),
                p.write(
                    's4-write-hiru',
                    'ta-ato-de',
                    '{lunch}を{eat-ta}{later-adv}[、]{shopping}に{go-masu}',
                    'Katakan: “Sesudah makan siang, saya pergi belanja.”',
                    'Say: “After lunch, I go shopping.”',
                ),
                match('s4-match-mix', ['nabe', 'kawarini', 'kitta', 'shinsen']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-uchini',
                    'uchi-ni',
                    '{nabe}が{samenai}{uchini}{tabete}ください',
                    'Katakan: “Makanlah sebelum nabe-nya dingin.”',
                    'Say: “Please eat before the hot pot gets cold.”',
                ),
                p.write(
                    'palm-kawarini',
                    'kawari-ni',
                    '{meat}の{kawarini}{toufu}を{put-in-masu}',
                    'Katakan: “Sebagai ganti daging, saya masukkan tahu.”',
                    'Say: “I put in tofu instead of meat.”',
                ),
                p.write(
                    'palm-atode',
                    'ta-ato-de',
                    '{hand}を{aratta}{later-adv}[、]{vegetable}を{kirimasu}',
                    'Katakan: “Sesudah mencuci tangan, saya memotong sayur.”',
                    'Say: “After washing my hands, I cut the vegetables.”',
                ),
                understand('palm-read', 'read', [SHINSEN, UDON], [ATSUI, TOMODACHI], [AKARUI, SARA]),
                understand('palm-listen', 'listen', [SAMENAI, KITTA], [ATSUI, TABETA], [AKARUI, HIRU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-uchini',
                    'uchi-ni',
                    '{hot}{uchini}{eat-mashou}',
                    'Ajak teman: ayo makan selagi panas.',
                    "Invite a friend: let's eat while it's hot.",
                ),
                p.write(
                    'rev-kawarini',
                    'kawari-ni',
                    '{meal}の{kawarini}{udon}を{iremashita}',
                    'Katakan: “Sebagai ganti nasi, saya memasukkan udon.”',
                    'Say: “I put in udon instead of rice.”',
                ),
                p.write(
                    'rev-atode',
                    'ta-ato-de',
                    '{eat-ta}{later-adv}[、]{plate}を{araimasu}',
                    'Katakan: “Sesudah makan, saya mencuci piring.”',
                    'Say: “After eating, I wash the dishes.”',
                ),
                understand('rev-read-tomodachi', 'read', [TOMODACHI], [TOUFU], [AKARUI]),
                understand('rev-listen-te', 'listen', [TE], [KITTA], [SAMENAI]),
                understand('rev-listen', 'listen', [ATSUI, HIRU], [SHINSEN, TABETA], [AKARUI, KITTA]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw75():
    """Bangun Paw 75 (spesifikasi sumber Pemetaan Kobe Paw 67) secara bersih."""
    return _build()
