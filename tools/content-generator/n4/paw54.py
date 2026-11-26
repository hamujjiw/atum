"""Paw 54 (Kota 4 Kobe · Tahap 1 · Pindahan & Aturan): Aturan Sampah & Lingkungan (〜ようにしている / 〜ようにしてください / 〜ことになっている).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-54 ← k4-u2):
- 3 pola tata bahasa: `you-ni-shiteiru`, `you-ni-shite-kudasai`, `koto-ni-natteiru`.
- 6 kanji baru slot 2 Kobe (`kanji_kobe.py`): 所 (住所), 地 (地下), 場 (場所), 公 (公園), 捨 (捨てる), 守 (守る).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `juusho`, `park`, `night`, `quiet`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-54 ---
        kobe_word('gomi', 'ごみ', 'sampah', 'trash, garbage', 'ゴミ'),
        kobe_word('moerugomi', 'もえるごみ', 'sampah yang bisa dibakar', 'burnable garbage', '燃えるごみ'),
        kobe_word('shigengomi', 'しげんごみ', 'sampah daur ulang', 'recyclable waste', '資源ごみ'),
        kobe_word('bin', 'びん', 'botol kaca', 'glass bottle', '瓶'),
        kobe_word('kan-tin', 'かん', 'kaleng', 'can, tin', '缶'),
        kobe_word('ruuru', 'ルール', 'aturan', 'rule'),
        kobe_word('kairanban', 'かいらんばん', 'papan edaran tetangga', 'neighborhood circular notice', '回覧板'),
        kobe_word('suteru-v', 'すてる', 'membuang', 'to throw away, to discard', '捨てる'),
        kobe_word('mamoru-v', 'まもる', 'mematuhi, menjaga', 'to obey, to protect', '守る'),
        kobe_word('wakeru-v', 'わける', 'memilah, membagi', 'to sort, to divide', '分ける'),
        kobe_word('chuui', 'ちゅうい', 'peringatan, perhatian', 'caution, warning', '注意'),
        kobe_word('gomibukuro', 'ごみぶくろ', 'kantong sampah', 'garbage bag', 'ごみ袋'),
        kobe_word('basho', 'ばしょ', 'tempat, lokasi', 'place, location', '場所'),
        kobe_word('chika', 'ちか', 'bawah tanah', 'basement, underground', '地下'),
        kobe_word('gomioki', 'ごみおきば', 'tempat buang sampah', 'garbage collection spot', 'ごみ置き場'),
        # --- Kata bentukan untuk pola ようにしている / ようにしてください / ことになっている ---
        form('sutenai', 'すてない', 'tidak membuang (bentuk -nai)', 'not throw away (-nai)', '捨てない'),
        form('wasurenai-kobe', 'わすれずに', 'tanpa lupa', 'without forgetting', '忘れずに'),
        form('sawaganai', 'さわがない', 'tidak berisik (bentuk -nai)', 'not make noise (-nai)', '騒がない'),
        form('okurenai', 'おくれない', 'tidak terlambat (bentuk -nai)', 'not be late (-nai)', '遅れない'),
        form('dasu-v', 'だす', 'mengeluarkan (sampah)', 'put out (trash)', '出す'),
        form('dasanai', 'ださない', 'tidak mengeluarkan (bentuk -nai)', 'not put out (-nai)', '出さない'),
        form('arau-you', 'あらう', 'mencuci (kamus)', 'wash (dict)', '洗う'),
        form('mawasu-v', 'まわす', 'mengedarkan (papan edaran)', 'pass around (circular)', '回す'),
        form('iremasu-kobe', 'いれる', 'memasukkan (kamus)', 'put into (dict)', '入れる'),
        form('shizukanisuru', 'しずかにする', 'menjaga ketenangan', 'keep quiet', '静かにする'),
    ]

    p = KobePaw(
        54,
        text('Aturan sampah & lingkungan', 'Garbage & neighborhood rules'),
        words,
        [],
        {
            'you-ni-shiteiru': {
                'title': 'V(kamus/ない)ようにしています',
                'reason': text(
                    'Pakai ようにしています untuk menyatakan upaya berkelanjutan menjaga kebiasaan baik agar terlaksana atau tidak sampai terjadi.',
                    'Use ようにしています to describe an ongoing effort to keep up a good habit or avoid a mistake.',
                ),
            },
            'you-ni-shite-kudasai': {
                'title': 'V(kamus/ない)ようにしてください',
                'reason': text(
                    'Pakai ようにしてください untuk meminta orang lain dengan sopan agar mengusahakan sesuatu ("tolong usahakan supaya ~ / jangan sampai ~").',
                    'Use ようにしてください to politely ask someone to make sure they do or avoid something.',
                ),
            },
            'koto-ni-natteiru': {
                'title': 'V(kamus/ない)ことになっています',
                'reason': text(
                    'Pakai ことになっています untuk menyebut aturan, ketetapan, atau jadwal lingkungan yang sudah berlaku bagi semua warga.',
                    'Use ことになっています to state an established rule, regulation, or fixed neighborhood schedule.',
                ),
            },
        },
        prev='paw-53',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('所', 'juusho', 'しょ'),
        p.make_carrier('地', 'chika', 'ち'),
        p.make_carrier('場', 'basho', 'ば'),
        p.make_carrier('公', 'park', 'こう'),
        p.make_carrier('捨', 'suteru-v', 'す'),
        p.make_carrier('守', 'mamoru-v', 'まも'),
    ]

    # --- Langkah 1: you-ni-shiteiru (upaya menjaga kebiasaan baik di apartemen) ---
    GOMI_WAKERU = L('{every-day}{gomi}を{wakeru-v}ようにしています',
                    'Saya berusaha memilah sampah setiap hari.',
                    'I try to sort my trash every day.', 'you-ni-shiteiru')
    BIN_ARAU = L('{bin}と{kan-tin}を{arau-you}ようにしています',
                 'Saya berusaha mencuci botol kaca dan kaleng.',
                 'I make an effort to rinse glass bottles and cans.', 'you-ni-shiteiru')
    KOEN_SUTENAI = L('{park}に{gomi}を{sutenai}ようにしています',
                     'Saya berusaha agar tidak membuang sampah di taman umum.',
                     'I make sure not to throw trash in the park.', 'you-ni-shiteiru')
    CHIKA_SUTERU = L('{chika}の{basho}へ{shigengomi}を{dasu-v}ようにしています',
                     'Saya berusaha mengeluarkan sampah daur ulang ke tempat di bawah tanah.',
                     'I make an effort to put recyclables out at the basement spot.', 'you-ni-shiteiru')
    RUURU_MAMORU = L('{kinjo}の{ruuru}を{mamoru-v}ようにしています',
                     'Saya berusaha mematuhi aturan lingkungan sekitar.',
                     'I try to follow the neighborhood rules.', 'you-ni-shiteiru')
    YORU_SHIZUKA = L('{night}は{room}で{sawaganai}ようにしています',
                     'Di malam hari saya berusaha agar tidak berisik di kamar.',
                     'At night I try not to make noise in my room.', 'you-ni-shiteiru')

    # --- Langkah 2: you-ni-shite-kudasai & koto-ni-natteiru (permintaan halus & aturan warga) ---
    FUKURO_KUDASAI = L('{moerugomi}は{gomibukuro}に{iremasu-kobe}ようにしてください',
                       'Tolong usahakan memasukkan sampah bakar ke kantong sampah.',
                       'Please make sure to put burnable trash in a garbage bag.', 'you-ni-shite-kudasai')
    ASA_KUDASAI = L('{morning-t}の{gomi}に{okurenai}ようにしてください',
                    'Tolong usahakan jangan sampai terlambat membuang sampah pagi.',
                    'Please try not to miss the morning trash collection.', 'you-ni-shite-kudasai')
    KAIRAN_KUDASAI = L('{kairanban}を{next-door}へ{mawasu-v}ようにしてください',
                       'Tolong usahakan mengedarkan papan edaran ke tetangga sebelah.',
                       'Please make sure to pass the circular notice to next door.', 'you-ni-shite-kudasai')
    CHUUI_KUDASAI = L('{night}は{apartment}で{shizukanisuru}ようにしてください',
                      'Tolong usahakan menjaga ketenangan di apartemen pada malam hari.',
                      'Please make sure to keep quiet in the apartment at night.', 'you-ni-shite-kudasai')
    GOMI_NATTEIRU = L('{moerugomi}は{gomioki}へ{dasu-v}ことになっています',
                      'Aturannya sampah bakar dikeluarkan ke tempat buang sampah.',
                      'The rule is that burnable trash is put out at the collection spot.', 'koto-ni-natteiru')
    NIGHT_NATTEIRU = L('{night}に{gomi}を{dasanai}ことになっています',
                       'Aturannya tidak boleh mengeluarkan sampah pada malam hari.',
                       'The rule is not to put trash out at night.', 'koto-ni-natteiru')
    SHIGEN_NATTEIRU = L('{shigengomi}は{bin}と{kan-tin}に{wakeru-v}ことになっています',
                        'Aturannya sampah daur ulang dipilah menjadi botol kaca dan kaleng.',
                        'The rule is that recyclables are sorted into bottles and cans.', 'koto-ni-natteiru')

    # --- Langkah 3: Kontras G9 (upaya pribadi ようにしています vs aturan umum ことになっています) ---
    CONTRAST_EFFORT = L('{self}は{ruuru}を{mamoru-v}ようにしています',
                        'Saya sendiri berusaha menjaga kebiasaan mematuhi aturan.',
                        'I personally make an effort to follow the rules.', 'you-ni-shiteiru')
    CONTRAST_RULE = L('{apartment}では{ruuru}を{mamoru-v}ことになっています',
                      'Di apartemen ini sudah menjadi aturan bersama untuk mematuhi aturan.',
                      'In this apartment, it is an established rule to follow the rules.', 'koto-ni-natteiru')
    CONTRAST_REQ = L('{chuui}を{read-v}ようにしてください',
                     'Tolong usahakan untuk membaca peringatan yang ada.',
                     'Please make sure to read the caution notice.', 'you-ni-shite-kudasai')
    CONTRAST_CHIKA = L('{chika}の{basho}に{gomi}を{sutenai}ことになっています',
                       'Aturannya dilarang membuang sampah di lokasi bawah tanah.',
                       'The rule is not to dump trash in the basement area.', 'koto-ni-natteiru')

    # --- Langkah 4: Praktik papan edaran & hari buang sampah bersama Atum ---
    DIALOG_1 = L('{kairanban}に{chuui}があります、{moerugomi}は{morning-t}に{dasu-v}ことになっています',
                 'Di papan edaran ada peringatan; aturannya sampah bakar dikeluarkan pagi hari.',
                 'There is a notice on the circular; the rule is to put burnable trash out in the morning.', 'koto-ni-natteiru')
    DIALOG_2 = L('{wasurenai-kobe}{gomibukuro}に{iremasu-kobe}ようにしてください',
                 'Tolong usahakan memasukkan ke kantong sampah tanpa lupa.',
                 'Please make sure to put it in a garbage bag without forgetting.', 'you-ni-shite-kudasai')
    DIALOG_3 = L('{night}は{sawaganai}ようにしています',
                 'Pada malam hari saya berusaha agar tidak berisik.',
                 'At night I make sure not to be noisy.', 'you-ni-shiteiru')

    groups = {
        'trash': ['gomi', 'moerugomi', 'shigengomi', 'bin', 'kan-tin'],
        'rules': ['ruuru', 'kairanban', 'chuui', 'gomibukuro'],
        'places': ['basho', 'chika', 'gomioki', 'suteru-v', 'mamoru-v', 'wakeru-v'],
        'forms-a': ['sutenai', 'sawaganai', 'okurenai', 'arau-you'],
        'forms-b': ['dasu-v', 'dasanai', 'mawasu-v', 'iremasu-kobe', 'shizukanisuru', 'wasurenai-kobe'],
    }

    steps = [
        step(
            'one',
            'Berusaha menjaga aturan',
            'Trying to keep good habits',
            [
                {'words': [*groups['trash'], 'basho', 'chika', 'ruuru', 'suteru-v', 'mamoru-v', 'wakeru-v', *groups['forms-a'], 'dasu-v']},
                p.pattern(
                    'you-ni-shiteiru',
                    'Pakai ようにしています untuk usaha berkelanjutan menjaga kebiasaan baik atau menghindari kesalahan: まいにちごみをわけるようにしています.',
                    'Use ようにしています for an ongoing effort to keep a good habit or avoid mistakes: まいにちごみをわけるようにしています.',
                    GOMI_WAKERU,
                    KOEN_SUTENAI,
                ),
                {'carrier': '所'},
                {'carrier': '地'},
                {'carrier': '場'},
            ],
            [
                understand('s1-listen-wakeru', 'listen', [GOMI_WAKERU], [BIN_ARAU], [KOEN_SUTENAI]),
                understand('s1-read-chika', 'read', [CHIKA_SUTERU], [RUURU_MAMORU], [YORU_SHIZUKA]),
                p.carrier_q('s1-carrier-sho', 'juusho', ['juusho', 'basho', 'chika']),
                p.carrier_q('s1-carrier-chika', 'chika', ['chika', 'basho', 'gomi']),
                p.carrier_q('s1-carrier-basho', 'basho', ['basho', 'chika', 'ruuru']),
                p.write(
                    's1-write-wakeru',
                    'you-ni-shiteiru',
                    '{every-day}{gomi}を{wakeru-v}ようにしています',
                    'Katakan bahwa kamu berusaha memilah sampah setiap hari.',
                    'Say that you try to sort your trash every day.',
                ),
                p.write(
                    's1-write-sutenai',
                    'you-ni-shiteiru',
                    '{park}に{gomi}を{sutenai}ようにしています',
                    'Katakan bahwa kamu berusaha agar tidak membuang sampah di taman umum.',
                    'Say that you make sure not to throw trash in the park.',
                ),
                match('s1-match-trash', groups['trash']),
                match('s1-match-formsa', groups['forms-a']),
            ],
        ),
        step(
            'two',
            'Tolong usahakan & aturan warga',
            'Polite reminders & fixed rules',
            [
                {'words': ['kairanban', 'chuui', 'gomibukuro', 'gomioki', 'dasanai', 'mawasu-v', 'iremasu-kobe', 'shizukanisuru', 'wasurenai-kobe']},
                p.pattern(
                    'you-ni-shite-kudasai',
                    'Pakai ようにしてください untuk meminta dengan sopan agar seseorang mengusahakan sesuatu: かいらんばんをとなりへまわすようにしてください.',
                    'Use ようにしてください to politely ask someone to make sure they do something: かいらんばんをとなりへまわすようにしてください.',
                    KAIRAN_KUDASAI,
                    FUKURO_KUDASAI,
                ),
                p.pattern(
                    'koto-ni-natteiru',
                    'Pakai ことになっています untuk aturan tetap lingkungan atau jadwal yang berlaku umum: よるにごみをださないことになっています.',
                    'Use ことになっています for an established community rule or schedule: よるにごみをださないことになっています.',
                    GOMI_NATTEIRU,
                    NIGHT_NATTEIRU,
                ),
                {'carrier': '公'},
                {'carrier': '捨'},
                {'carrier': '守'},
            ],
            [
                understand('s2-listen-fukuro', 'listen', [FUKURO_KUDASAI], [ASA_KUDASAI], [KAIRAN_KUDASAI]),
                understand('s2-read-rule', 'read', [GOMI_NATTEIRU], [NIGHT_NATTEIRU], [SHIGEN_NATTEIRU]),
                p.carrier_q('s2-carrier-kouen', 'park', ['park', 'basho', 'gomioki']),
                p.carrier_q('s2-carrier-suteru', 'suteru-v', ['suteru-v', 'mamoru-v', 'wakeru-v']),
                p.carrier_q('s2-carrier-mamoru', 'mamoru-v', ['mamoru-v', 'suteru-v', 'wakeru-v']),
                p.write(
                    's2-write-kairan',
                    'you-ni-shite-kudasai',
                    '{kairanban}を{next-door}へ{mawasu-v}ようにしてください',
                    'Minta dengan sopan agar papan edaran diedarkan ke tetangga sebelah.',
                    'Politely ask someone to pass the circular notice to next door.',
                ),
                p.write(
                    's2-write-night',
                    'koto-ni-natteiru',
                    '{night}に{gomi}を{dasanai}ことになっています',
                    'Jelaskan bahwa aturannya tidak boleh mengeluarkan sampah pada malam hari.',
                    'Explain that the rule is not to put trash out at night.',
                ),
                match('s2-match-rules', groups['rules']),
                match('s2-match-places', groups['places']),
            ],
        ),
        step(
            'three',
            'Kontras upaya vs aturan',
            'Personal effort vs community rule',
            [],
            [
                # Kontras eksplisit G9: ようにしています (upaya pribadi) vs ことになっています (aturan umum) vs ようにしてください (permintaan halus)
                understand('s3-read-contrast-effort', 'read', [CONTRAST_EFFORT], [CONTRAST_RULE], [CONTRAST_REQ]),
                understand('s3-listen-contrast-rule', 'listen', [CONTRAST_RULE], [CONTRAST_EFFORT], [CONTRAST_CHIKA]),
                understand('s3-read-contrast-req', 'read', [CONTRAST_REQ], [CHUUI_KUDASAI], [CONTRAST_RULE]),
                p.write(
                    's3-write-effort',
                    'you-ni-shiteiru',
                    '{self}は{ruuru}を{mamoru-v}ようにしています',
                    'Katakan bahwa kamu sendiri berusaha menjaga kebiasaan mematuhi aturan.',
                    'Say that you personally make an effort to follow the rules.',
                ),
                p.write(
                    's3-write-rule',
                    'koto-ni-natteiru',
                    '{apartment}では{ruuru}を{mamoru-v}ことになっています',
                    'Katakan bahwa di apartemen ini sudah menjadi aturan bersama untuk mematuhi aturan.',
                    'Say that in this apartment, it is the established rule to follow the rules.',
                ),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Papan edaran & hari buang sampah',
            'Circular notice & trash day',
            [],
            [
                understand('s4-listen-dialog', 'listen', [DIALOG_1, DIALOG_2], [GOMI_NATTEIRU, ASA_KUDASAI], [SHIGEN_NATTEIRU, KAIRAN_KUDASAI]),
                understand('s4-read-dialog3', 'read', [DIALOG_3], [YORU_SHIZUKA], [NIGHT_NATTEIRU]),
                p.write(
                    's4-write-fukuro',
                    'you-ni-shite-kudasai',
                    '{moerugomi}は{gomibukuro}に{iremasu-kobe}ようにしてください',
                    'Ingatkan Atum dengan sopan agar memasukkan sampah bakar ke kantong sampah.',
                    'Politely remind Atum to put burnable trash in a garbage bag.',
                ),
                p.write(
                    's4-write-shigen',
                    'koto-ni-natteiru',
                    '{shigengomi}は{bin}と{kan-tin}に{wakeru-v}ことになっています',
                    'Jelaskan ke Atum bahwa aturannya sampah daur ulang dipilah menjadi botol kaca dan kaleng.',
                    'Explain to Atum that recyclables are to be sorted into glass bottles and cans.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan aturan warga Kobe',
            'Kobe house-rules challenge',
            [],
            [
                p.write(
                    'palm-shiteiru',
                    'you-ni-shiteiru',
                    '{bin}と{kan-tin}を{arau-you}ようにしています',
                    'Katakan bahwa kamu berusaha mencuci botol kaca dan kaleng.',
                    'Say that you make an effort to rinse glass bottles and cans.',
                ),
                p.write(
                    'palm-kudasai',
                    'you-ni-shite-kudasai',
                    '{morning-t}の{gomi}に{okurenai}ようにしてください',
                    'Minta dengan sopan agar tidak terlambat membuang sampah pagi.',
                    'Politely ask someone not to miss the morning trash collection.',
                ),
                p.write(
                    'palm-natteiru',
                    'koto-ni-natteiru',
                    '{moerugomi}は{gomioki}へ{dasu-v}ことになっています',
                    'Katakan bahwa aturannya sampah bakar dikeluarkan ke tempat buang sampah.',
                    'Say that the rule is to put burnable trash out at the collection spot.',
                ),
                understand('palm-listen', 'listen', [DIALOG_1, DIALOG_3], [CONTRAST_RULE, BIN_ARAU], [CHIKA_SUTERU, CHUUI_KUDASAI]),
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
                    'you-ni-shiteiru',
                    '{kinjo}の{ruuru}を{mamoru-v}ようにしています',
                    'Katakan bahwa kamu berusaha mematuhi aturan lingkungan sekitar.',
                    'Say that you try to follow the neighborhood rules.',
                ),
                p.write(
                    'rev-kudasai',
                    'you-ni-shite-kudasai',
                    '{night}は{apartment}で{shizukanisuru}ようにしてください',
                    'Minta dengan sopan agar menjaga ketenangan di apartemen pada malam hari.',
                    'Politely ask someone to keep quiet in the apartment at night.',
                ),
                p.write(
                    'rev-natteiru',
                    'koto-ni-natteiru',
                    '{chika}の{basho}に{gomi}を{sutenai}ことになっています',
                    'Katakan bahwa aturannya dilarang membuang sampah di lokasi bawah tanah.',
                    'Say that the rule is not to dump trash in the basement area.',
                ),
                understand('rev-listen', 'listen', [KAIRAN_KUDASAI, CONTRAST_EFFORT], [FUKURO_KUDASAI, RUURU_MAMORU], [DIALOG_2, NIGHT_NATTEIRU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw54():
    return _build()


if __name__ == '__main__':
    PAW54 = build_paw54()
    print(PAW54['id'], len(PAW54['words']), [c['char'] for c in PAW54['carriers']])
