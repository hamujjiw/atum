"""Paw 38 (Kota 3 Okayama · Tahap 1 · Jalan-jalan di Kota): Bisa atau Tidak (Bentuk Potensial).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-38 ← k2-u2):
- 3 pola tata bahasa: `kanou`, `kanou-neg`, `mou-kanou-neg`.
- 6 kanji N4 baru: 作 (作る), 料 (料理), 理 (料理), 味 (味), 肉 (肉), 桃 (桃).
- 27 kosakata kunci blueprint (17 kata baru + 10 kata dasar N5 yang sudah dikenal, ditambah
  bentuk potensial yang digunakan dalam templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-38 ---
        n4_word('momo', 'もも', 'buah persik', 'peach', '桃'),
        n4_word('kibidango', 'きびだんご', 'kibidango (kue khas Okayama)', 'kibidango (Okayama sweet)', '吉備団子'),
        n4_word('aji', 'あじ', 'rasa', 'taste, flavor', '味'),
        n4_word('nattou', 'なっとう', 'natto (kedelai fermentasi)', 'natto (fermented soybeans)', '納豆'),
        n4_word('wasabi', 'わさび', 'wasabi', 'wasabi', '山葵'),
        n4_word('kanji', 'かんじ', 'kanji', 'kanji', '漢字'),
        n4_word('hiragana', 'ひらがな', 'hiragana', 'hiragana', '平仮名'),
        n4_word('katakana', 'カタカナ', 'katakana', 'katakana', '片仮名'),
        n4_word('utau-v', 'うたう', 'menyanyi', 'to sing', '歌う'),
        n4_word('untensuru-v', 'うんてんする', 'menyetir', 'to drive', '運転する'),
        n4_word('hiku-piano', 'ひく', 'memainkan (piano/gitar)', 'to play (piano/guitar)', '弾く'),
        n4_word('piano-n4', 'ピアノ', 'piano', 'piano'),
        n4_word('yokattara', 'よかったら', 'kalau mau, silakan', 'if you like', '良かったら'),
        n4_word('onaka-ippai', 'おなかいっぱい', 'kenyang sekali', 'completely full', 'お腹いっぱい'),
        n4_word('mada-n4', 'まだ', 'masih, belum', 'still, not yet'),
        n4_word('mou-n4', 'もう', 'sudah', 'already, anymore'),
        n4_word('zenzen-n4', 'ぜんぜん', 'sama sekali tidak', 'not at all', '全然'),
        # --- Bentuk potensial untuk latihan pola kanou / kanou-neg / mou-kanou-neg ---
        form('taberaremasu', 'たべられます', 'bisa makan', 'can eat', '食べられます'),
        form('taberaremasen', 'たべられません', 'tidak bisa makan', "can't eat", '食べられません'),
        form('yomemasu', 'よめます', 'bisa membaca', 'can read', '読めます'),
        form('yomemasen', 'よめません', 'tidak bisa membaca', "can't read", '読めません'),
        form('tsukuremasu', 'つくれます', 'bisa membuat', 'can make', '作れます'),
        form('oyogemasu', 'およげます', 'bisa berenang', 'can swim', '泳げます'),
        form('utaemasu', 'うたえます', 'bisa menyanyi', 'can sing', '歌えます'),
        form('hikemasu', 'ひけます', 'bisa memainkan', 'can play (instrument)', '弾けます'),
        form('untendekimasu', 'うんてんできます', 'bisa menyetir', 'can drive', '運転できます'),
        form('untendekimasen', 'うんてんできません', 'tidak bisa menyetir', "can't drive", '運転できません'),
        form('kaemasu', 'かえます', 'bisa membeli', 'can buy', '買えます'),
        form('koraremasu', 'こられます', 'bisa datang', 'can come', '来られます'),
    ]

    p = N4Paw(
        38,
        text('Bisa atau tidak', "Can or can't"),
        words,
        [],
        {
            'kanou': {
                'title': 'V(potensial)ます・Nが〜',
                'reason': text(
                    'Bentuk potensial menyatakan bisa melakukan sesuatu; objeknya biasanya memakai partikel が (bukan を).',
                    'The potential form expresses ability; its object normally takes the particle が rather than を.',
                ),
            },
            'kanou-neg': {
                'title': 'V(potensial)ません',
                'reason': text(
                    'Ganti ます menjadi ません untuk menyatakan tidak bisa atau pantangan makanan.',
                    'Change ます to ません to say you cannot do something or have a dietary restriction.',
                ),
            },
            'mou-kanou-neg': {
                'title': 'もうV(potensial)ません・よかったら',
                'reason': text(
                    'もう + potensial negatif artinya sudah tidak sanggup lagi; よかったら dipakai untuk menawarkan dengan ramah.',
                    'もう + negative potential means you cannot anymore; よかったら gently offers something ("if you like").',
                ),
            },
        },
        prev='paw-37',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('作', 'make-v', 'つく'),
        p.make_carrier('料', 'cooking', 'りょう'),
        p.make_carrier('理', 'cooking', 'り'),
        p.make_carrier('味', 'aji', 'あじ'),
        p.make_carrier('肉', 'meat', 'にく'),
        p.make_carrier('桃', 'momo', 'もも'),
    ]

    # --- Langkah 1: kanou ---
    KANJI_YOMEMASU = L('{kanji}が{little}{yomemasu}', 'Saya bisa membaca sedikit kanji.', 'I can read a little kanji.', 'kanou')
    HIRAGANA_YOMEMASU = L('{hiragana}と{katakana}が{yomemasu}', 'Saya bisa membaca hiragana dan katakana.', 'I can read hiragana and katakana.', 'kanou')
    RYOURI_TSUKUREMASU = L('{japan}の{cooking}が{tsukuremasu}', 'Saya bisa membuat masakan Jepang.', 'I can cook Japanese food.', 'kanou')
    PIANO_HIKEMASU = L('{piano-n4}が{hikemasu}', 'Saya bisa bermain piano.', 'I can play the piano.', 'kanou')
    OYOGEMASU = L('{self}は{oyogemasu}', 'Saya bisa berenang.', 'I can swim.', 'kanou')
    UTAEMASU = L('{japanese}で{utaemasu}', 'Saya bisa menyanyi dalam bahasa Jepang.', 'I can sing in Japanese.', 'kanou')
    UNTEN_DEKIMASU = L('{car}が{untendekimasu}', 'Saya bisa menyetir mobil.', 'I can drive a car.', 'kanou')
    ASHITA_KORAREMASU = L('{tomorrow}{okayama}へ{koraremasu}か', 'Apakah kamu bisa datang ke Okayama besok?', 'Can you come to Okayama tomorrow?', 'kanou')

    # --- Langkah 2: kanou-neg ---
    BUTANIKU_NG = L('{pork}が{taberaremasen}', 'Saya tidak bisa makan daging babi.', "I can't eat pork.", 'kanou-neg')
    KARAI_NG = L('{spicy}{cooking}が{zenzen-n4}{taberaremasen}', 'Saya sama sekali tidak bisa makan masakan pedas.', "I can't eat spicy food at all.", 'kanou-neg')
    NATTOU_NG = L('{nattou}が{mada-n4}{taberaremasen}', 'Saya belum bisa makan natto.', "I still can't eat natto.", 'kanou-neg')
    WASABI_NG = L('{wasabi}が{taberaremasen}', 'Saya tidak bisa makan wasabi.', "I can't eat wasabi.", 'kanou-neg')
    TORINIKU_OK = L('{chicken}と{beef}は{taberaremasu}', 'Kalau daging ayam dan sapi, saya bisa makan.', 'As for chicken and beef, I can eat them.', 'kanou')
    KANJI_NG = L('{kanji}が{mada-n4}{yomemasen}', 'Saya belum bisa membaca kanji.', "I can't read kanji yet.", 'kanou-neg')
    UNTEN_NG = L('{car}は{untendekimasen}', 'Saya tidak bisa menyetir mobil.', "I can't drive a car.", 'kanou-neg')
    AJI_GOOD = L('{momo}の{aji}は{delicious}です', 'Rasa buah persiknya enak.', 'The peach flavor is delicious.', 'kanou')

    # --- Langkah 3: mou-kanou-neg & tempat ---
    MOU_TABE_NG = L('{onaka-ippai}です、{mou-n4}{taberaremasen}', 'Saya sudah kenyang sekali, sudah tidak bisa makan lagi.', "I'm completely full, I can't eat anymore.", 'mou-kanou-neg')
    YOKATTARA_KIBI = L('{yokattara}{kibidango}が{taberaremasu}よ', 'Kalau mau, kamu bisa makan kibidango lho.', 'If you like, you can have some kibidango.', 'mou-kanou-neg')
    EKI_KAEMASU = L('{station}で{kibidango}と{momo}が{kaemasu}', 'Di stasiun bisa beli kibidango dan buah persik.', 'You can buy kibidango and peaches at the station.', 'kanou')
    MOU_NOMI_NG = L('{mou-n4}{taberaremasen}', 'Saya sudah tidak sanggup makan lagi.', "I can't eat anymore.", 'mou-kanou-neg')
    RYOKOU_MOMO = L('{travel}で{okayama}の{momo}が{taberaremasu}', 'Dalam perjalanan ini kita bisa makan persik Okayama.', 'On this trip we can eat Okayama peaches.', 'kanou')
    ASK_PORK = L('{this-n}{cooking}に{pork}が{aru-masu}か', 'Apakah di masakan ini ada daging babi?', 'Is there pork in this dish?', 'kanou-neg')
    NO_PORK_OK = L('{no}、{chicken}ですから{taberaremasu}', 'Tidak, karena ini daging ayam, kamu bisa memakannya.', "No, it's chicken so you can eat it.", 'kanou')

    groups = {
        'okayama-food': ['momo', 'kibidango', 'aji', 'yokattara'],
        'diet': ['nattou', 'wasabi', 'onaka-ippai', 'zenzen-n4'],
        'scripts': ['kanji', 'hiragana', 'katakana', 'mada-n4'],
        'skills': ['utau-v', 'untensuru-v', 'hiku-piano', 'piano-n4', 'mou-n4'],
        'pot-1': ['taberaremasu', 'taberaremasen', 'yomemasu', 'yomemasen'],
        'pot-2': ['tsukuremasu', 'oyogemasu', 'utaemasu', 'hikemasu'],
        'pot-3': ['untendekimasu', 'untendekimasen', 'kaemasu', 'koraremasu'],
    }

    steps = [
        step(
            'one',
            'Bisa baca dan makan',
            'Can read and eat',
            [
                {'words': [*groups['scripts'], *groups['skills'], *groups['pot-1'], *groups['pot-2']]},
                p.pattern(
                    'kanou',
                    'Bentuk potensial menyatakan kemampuan: 食べます→食べられます, 読みます→読めます, 作ります→作れます. Objeknya pakai が.',
                    'Potential forms express ability: 食べます→食べられます, 読みます→読めます, 作ります→作れます. Use が for the object.',
                    KANJI_YOMEMASU,
                    RYOURI_TSUKUREMASU,
                ),
                {'carrier': '作'},
                {'carrier': '料'},
                {'carrier': '理'},
            ],
            [
                understand('s1-listen-kanji', 'listen', [KANJI_YOMEMASU], [HIRAGANA_YOMEMASU], [RYOURI_TSUKUREMASU]),
                understand('s1-read-piano', 'read', [PIANO_HIKEMASU], [OYOGEMASU], [UTAEMASU]),
                p.carrier_q('s1-carrier-tsukuru', 'make-v', ['make-v', 'utau-v', 'hiku-piano']),
                p.carrier_q('s1-carrier-ryouri', 'cooking', ['cooking', 'kanji', 'piano-n4']),
                p.write(
                    's1-write-kanji',
                    'kanou',
                    '{kanji}が{little}{yomemasu}',
                    'Bilang kamu bisa membaca sedikit kanji.',
                    'Say you can read a little kanji.',
                ),
                p.write(
                    's1-write-ryouri',
                    'kanou',
                    '{japan}の{cooking}が{tsukuremasu}',
                    'Bilang kamu bisa membuat masakan Jepang.',
                    'Say you can cook Japanese food.',
                ),
                match('s1-match-scripts', groups['scripts']),
                match('s1-match-skills', groups['skills']),
                match('s1-match-pot1', groups['pot-1']),
                match('s1-match-pot2', groups['pot-2']),
            ],
        ),
        step(
            'two',
            'Tidak bisa & pantangan',
            "Can't and food limits",
            [
                {'words': [*groups['diet'], *groups['okayama-food'], *groups['pot-3']]},
                p.pattern(
                    'kanou-neg',
                    'Pakai bentuk potensial negatif (〜られません / 〜えません) untuk menyatakan tidak bisa atau pantangan makan.',
                    'Use the negative potential (〜られません / 〜えません) to state inability or dietary restrictions.',
                    BUTANIKU_NG,
                    KARAI_NG,
                ),
                {'carrier': '味'},
                {'carrier': '肉'},
                {'carrier': '桃'},
            ],
            [
                understand('s2-listen-pork', 'listen', [BUTANIKU_NG], [NATTOU_NG], [WASABI_NG]),
                understand('s2-read-karai', 'read', [KARAI_NG], [TORINIKU_OK], [KANJI_NG]),
                understand('s2-read-unten', 'read', [UNTEN_NG], [UNTEN_DEKIMASU], [ASHITA_KORAREMASU]),
                p.carrier_q('s2-carrier-aji', 'aji', ['aji', 'momo', 'kibidango']),
                p.carrier_q('s2-carrier-niku', 'meat', ['meat', 'nattou', 'wasabi']),
                p.carrier_q('s2-carrier-momo', 'momo', ['momo', 'kibidango', 'aji']),
                p.write(
                    's2-write-pork',
                    'kanou-neg',
                    '{pork}が{taberaremasen}',
                    'Bilang kamu tidak bisa makan daging babi.',
                    "Say you can't eat pork.",
                ),
                p.write(
                    's2-write-nattou',
                    'kanou-neg',
                    '{nattou}が{mada-n4}{taberaremasen}',
                    'Bilang kamu belum bisa makan natto.',
                    "Say you still can't eat natto.",
                ),
                match('s2-match-diet', groups['diet']),
                match('s2-match-okayama-food', groups['okayama-food']),
                match('s2-match-pot3', groups['pot-3']),
            ],
        ),
        step(
            'three',
            'Sudah kenyang & kuliner Okayama',
            'Full & Okayama treats',
            [
                p.pattern(
                    'mou-kanou-neg',
                    'もう + potensial negatif artinya sudah tidak sanggup lagi. Untuk menawarkan dengan ramah, awali dengan よかったら.',
                    'もう + negative potential means you cannot do more. Start with よかったら to offer warmly.',
                    MOU_TABE_NG,
                    YOKATTARA_KIBI,
                ),
            ],
            [
                understand('s3-listen-full', 'listen', [MOU_TABE_NG], [YOKATTARA_KIBI], [EKI_KAEMASU]),
                understand('s3-read-station', 'read', [EKI_KAEMASU], [RYOKOU_MOMO], [AJI_GOOD]),
                p.write(
                    's3-write-full',
                    'mou-kanou-neg',
                    '{onaka-ippai}です、{mou-n4}{taberaremasen}',
                    'Bilang kamu sudah kenyang sekali dan tidak bisa makan lagi.',
                    "Say you're completely full and can't eat anymore.",
                ),
                p.write(
                    's3-write-station',
                    'kanou',
                    '{station}で{kibidango}と{momo}が{kaemasu}',
                    'Bilang di stasiun bisa membeli kibidango dan buah persik.',
                    'Say you can buy kibidango and peaches at the station.',
                ),
            ],
        ),
        step(
            'four',
            'Di kedai makan Okayama',
            'At an Okayama diner',
            [],
            [
                understand('s4-listen-diner1', 'listen', [ASK_PORK, NO_PORK_OK], [ASHITA_KORAREMASU, BUTANIKU_NG], [YOKATTARA_KIBI, MOU_NOMI_NG]),
                understand('s4-read-diner2', 'read', [YOKATTARA_KIBI, MOU_TABE_NG], [TORINIKU_OK, WASABI_NG], [RYOKOU_MOMO, AJI_GOOD]),
                p.write(
                    's4-write-diner1',
                    'kanou-neg',
                    '{wasabi}が{taberaremasen}',
                    'Beri tahu pelayan bahwa kamu tidak bisa makan wasabi.',
                    "Tell the server you can't eat wasabi.",
                ),
                p.write(
                    's4-write-diner2',
                    'mou-kanou-neg',
                    '{mou-n4}{taberaremasen}',
                    'Tolak tambah makan dengan bilang kamu sudah tidak sanggup makan lagi.',
                    "Politely decline more food by saying you can't eat anymore.",
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Kedai Okayama',
            'Okayama diner challenge',
            [],
            [
                p.write(
                    'palm-kanou',
                    'kanou',
                    '{piano-n4}が{hikemasu}',
                    'Bilang kamu bisa bermain piano.',
                    'Say you can play the piano.',
                ),
                p.write(
                    'palm-kanou-neg',
                    'kanou-neg',
                    '{spicy}{cooking}が{zenzen-n4}{taberaremasen}',
                    'Bilang kamu sama sekali tidak bisa makan masakan pedas.',
                    "Say you can't eat spicy food at all.",
                ),
                p.write(
                    'palm-mou-neg',
                    'mou-kanou-neg',
                    '{yokattara}{kibidango}が{taberaremasu}よ',
                    'Tawarkan kibidango dengan ramah ("kalau mau...").',
                    'Warmly offer kibidango ("if you like...").',
                ),
                understand('palm-listen', 'listen', [ASK_PORK, NO_PORK_OK], [YOKATTARA_KIBI, MOU_TABE_NG], [ASHITA_KORAREMASU, UNTEN_NG]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-kanou',
                    'kanou',
                    '{chicken}と{beef}は{taberaremasu}',
                    'Bilang kalau daging ayam dan sapi, kamu bisa makan.',
                    'Say you can eat chicken and beef.',
                ),
                p.write(
                    'rev-kanou-neg',
                    'kanou-neg',
                    '{kanji}が{mada-n4}{yomemasen}',
                    'Bilang kamu belum bisa membaca kanji.',
                    "Say you can't read kanji yet.",
                ),
                p.write(
                    'rev-mou-neg',
                    'mou-kanou-neg',
                    '{onaka-ippai}です、{mou-n4}{taberaremasen}',
                    'Bilang kamu sudah kenyang sekali, tidak bisa makan lagi.',
                    "Say you're completely full and can't eat anymore.",
                ),
                understand('rev-listen', 'listen', [YOKATTARA_KIBI, MOU_TABE_NG], [ASK_PORK, NO_PORK_OK], [KANJI_YOMEMASU, KANJI_NG]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw38():
    return _build()


PAW38 = build_paw38()
