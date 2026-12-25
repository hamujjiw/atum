"""Paw 67 (Kota 4 Kobe · Tahap 4 · Mendaki Rokko): (見える / 〜だけで / 形容詞 + さ).

Mengikuti `docs/arsip/Pemetaan_Kobe_N4_atum.md` (paw-59, kini paw-67) dan Tabel 3 `docs/Penyelarasan_Pola_N4_atum.md`:
- 3 pola tata bahasa: `mieru`, `dake-de`, `sa` (ば〜ほど, ほど〜ない, dan ほど／くらい derajat ditunda ke N3).
- 6 kanji N4 baru: 海 (海), 港 (港), 景 (景色), 登 (登る), 色 (色), 寒 (寒い).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('choujou', 'ちょうじょう', 'puncak', 'summit', '頂上'),
        n4_word('kiri', 'きり', 'kabut', 'fog', '霧'),
        n4_word('tenboudai', 'てんぼうだい', 'menara pandang', 'observation deck', '展望台'),
        n4_word('rokkousan', 'ろっこうさん', 'Gunung Rokko', 'Mount Rokko', '六甲山'),
        n4_word('kaigan', 'かいがん', 'pantai', 'coast', '海岸'),
        n4_word('suiheisen', 'すいへいせん', 'garis cakrawala laut', 'horizon', '水平線'),
        n4_word('tooku', 'とおく', 'jauh di sana', 'far away', '遠く'),
        form('mienai', 'みえない', 'tidak terlihat', 'cannot be seen', '見えない'),
        form('dake-de', 'だけで', 'hanya dengan', 'just by'),
        n4_word('yakei', 'やけい', 'pemandangan malam', 'night view', '夜景'),
        n4_word('tozan', 'とざん', 'pendakian gunung', 'mountain climbing', '登山'),
        n4_word('yamamichi', 'やまみち', 'jalan gunung', 'mountain path', '山道'),
        n4_word('roopuuei', 'ロープウェイ', 'kereta gantung', 'ropeway'),
        n4_word('keeburukaa', 'ケーブルカー', 'kereta kabel', 'cable car'),
        form('bikkuri-shimashita', 'びっくりしました', 'kaget', 'was surprised'),
        form('ookisa', 'おおきさ', 'besarnya', 'size', '大きさ'),
        form('takasa', 'たかさ', 'tingginya', 'height', '高さ'),
        form('samusa', 'さむさ', 'dinginnya', 'coldness', '寒さ'),
        form('hirosa', 'ひろさ', 'luasnya', 'width, vastness', '広さ'),
        form('utsukushisa', 'うつくしさ', 'indahnya', 'beauty', '美しさ'),
    ]

    p = N4Paw(
        67,
        text('Mendaki Rokko', 'Climbing Rokko'),
        words,
        [],
        {
            'mieru': {
                'title': 'N が 見える',
                'reason': text(
                    'Pakai 〜がみえます untuk sesuatu yang terlihat dengan sendirinya.',
                    'Use 〜がみえます for something you can see from where you are.',
                ),
            },
            'dake-de': {
                'title': 'Vる + だけで',
                'reason': text(
                    'Pakai 〜だけで untuk hasil yang muncul hanya dengan melakukan itu.',
                    'Use 〜だけで for a result that comes just from doing that.',
                ),
            },
            'sa': {
                'title': 'A-い → A-さ',
                'reason': text(
                    'Ganti い jadi さ untuk menyebut ukuran atau rasa sebagai kata benda.',
                    'Change い to さ to talk about a quality as a noun.',
                ),
            },
        },
        prev='paw-66',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('海', 'sea', 'うみ'),
        p.make_carrier('港', 'minato', 'みなと'),
        p.make_carrier('景', 'scenery', 'け', 'yakei'),
        p.make_carrier('登', 'climb-v', 'のぼ'),
        p.make_carrier('色', 'color', 'いろ'),
        p.make_carrier('寒', 'cold-weather', 'さむ'),
    ]

    UMI_MIERU = L('{mountain}から{sea}が{miemasu}',
                  'Dari gunung terlihat laut.',
                  'You can see the sea from the mountain.', 'mieru')
    MINATO_MIERU = L('{mountain}から{minato}が{miemasu}',
                     'Dari gunung terlihat pelabuhan.',
                     'You can see the harbor from the mountain.', 'mieru')
    MACHI_MIERU = L('{choujou}から{town}が{miemasu}',
                    'Dari puncak terlihat kota.',
                    'You can see the town from the summit.', 'mieru')
    FUNE_MIERU = L('{here}から{boat}が{miemasu}',
                   'Dari sini terlihat kapal.',
                   'You can see a ship from here.', 'mieru')

    KESHIKI_DAKE = L('{scenery}を{watch-v}{dake-de}{fun-a}です',
                     'Hanya melihat pemandangan saja sudah menyenangkan.',
                     'Just looking at the view is fun.', 'dake-de')
    NOBORU_DAKE = L('{climb-v}{dake-de}{tired-mashita}',
                    'Baru mendaki saja sudah lelah.',
                    'Just climbing made me tired.', 'dake-de')
    YAKEI_DAKE = L('{yakei}を{watch-v}{dake-de}{healthy}に{naru-masu}',
                   'Melihat pemandangan malam saja jadi semangat.',
                   'Just seeing the night view cheers me up.', 'dake-de')

    TAKASA = L('{mountain}の{takasa}に{bikkuri-shimashita}',
               'Saya kaget dengan tingginya gunung.',
               'I was surprised by how high the mountain is.', 'sa')
    SAMUSA = L('{choujou}の{samusa}に{bikkuri-shimashita}',
               'Saya kaget dengan dinginnya puncak.',
               'I was surprised by how cold the summit is.', 'sa')
    HIROSA = L('{sea}の{hirosa}に{bikkuri-shimashita}',
               'Saya kaget dengan luasnya laut.',
               'I was surprised by how wide the sea is.', 'sa')
    UTSUKUSHISA = L('{yakei}の{utsukushisa}に{bikkuri-shimashita}',
                    'Saya kaget dengan indahnya pemandangan malam.',
                    'I was surprised by how beautiful the night view is.', 'sa')

    groups = {
        'view-g': ['choujou', 'kiri', 'tenboudai', 'rokkousan'],
        'far-g': ['kaigan', 'suiheisen', 'tooku', 'mienai'],
        'go-g': ['dake-de', 'yakei', 'tozan', 'yamamichi'],
        'ride-g': ['roopuuei', 'keeburukaa', 'bikkuri-shimashita', 'ookisa'],
        'sa-g': ['takasa', 'samusa', 'hirosa', 'utsukushisa'],
    }

    steps = [
        step(
            'one',
            'Terlihat dari atas',
            'Seen from above',
            [
                {'words': [*groups['view-g'], *groups['far-g']]},
                p.pattern(
                    'mieru',
                    'Pakai 〜がみえます untuk sesuatu yang terlihat: やまからうみがみえます.',
                    'Use 〜がみえます for something you can see: やまからうみがみえます.',
                    UMI_MIERU,
                    MACHI_MIERU,
                ),
                {'carrier': '海'},
                {'carrier': '港'},
            ],
            [
                understand('s1-listen-umi', 'listen', [UMI_MIERU], [MINATO_MIERU], [FUNE_MIERU]),
                understand('s1-read-machi', 'read', [MACHI_MIERU], [UMI_MIERU], [FUNE_MIERU]),
                p.carrier_q('s1-carrier-umi', 'sea', ['sea', 'mountain', 'sky']),
                p.carrier_q('s1-carrier-minato', 'minato', ['minato', 'town', 'boat']),
                p.write(
                    's1-write-minato',
                    'mieru',
                    '{mountain}から{minato}が{miemasu}',
                    'Katakan: “Dari gunung terlihat pelabuhan.”',
                    'Say: “You can see the harbor from the mountain.”',
                ),
                p.write(
                    's1-write-fune',
                    'mieru',
                    '{here}から{boat}が{miemasu}',
                    'Katakan: “Dari sini terlihat kapal.”',
                    'Say: “You can see a ship from here.”',
                ),
                match('s1-match-view', groups['view-g']),
                match('s1-match-far', groups['far-g']),
                understand('s1-listen-fune', 'listen', [FUNE_MIERU], [MACHI_MIERU], [UMI_MIERU]),
            ],
        ),
        step(
            'two',
            'Hanya dengan itu',
            'Just by doing that',
            [
                {'words': [*groups['go-g'], *groups['ride-g']]},
                p.pattern(
                    'dake-de',
                    'Pakai 〜だけで untuk hasil dari satu hal saja: けしきをみるだけでたのしいです.',
                    'Use 〜だけで for a result from just one thing: けしきをみるだけでたのしいです.',
                    KESHIKI_DAKE,
                    NOBORU_DAKE,
                ),
                {'carrier': '景'},
                {'carrier': '登'},
            ],
            [
                understand('s2-listen-keshiki', 'listen', [KESHIKI_DAKE], [YAKEI_DAKE], [UMI_MIERU]),
                understand('s2-read-noboru', 'read', [NOBORU_DAKE], [KESHIKI_DAKE], [MINATO_MIERU]),
                p.carrier_q('s2-carrier-keshiki', 'scenery', ['scenery', 'sky', 'town']),
                p.carrier_q('s2-carrier-noboru', 'climb-v', ['climb-v', 'run-v', 'watch-v']),
                p.write(
                    's2-write-noboru',
                    'dake-de',
                    '{climb-v}{dake-de}{tired-mashita}',
                    'Katakan: “Baru mendaki saja sudah lelah.”',
                    'Say: “Just climbing made me tired.”',
                ),
                p.write(
                    's2-write-keshiki',
                    'dake-de',
                    '{scenery}を{watch-v}{dake-de}{fun-a}です',
                    'Katakan: “Hanya melihat pemandangan saja sudah menyenangkan.”',
                    'Say: “Just looking at the view is fun.”',
                ),
                match('s2-match-go', groups['go-g']),
                match('s2-match-ride', groups['ride-g']),
                understand('s2-listen-yakei', 'listen', [YAKEI_DAKE], [NOBORU_DAKE], [MACHI_MIERU]),
                understand('s2-read-yakei', 'read', [YAKEI_DAKE], [KESHIKI_DAKE], [FUNE_MIERU]),
            ],
        ),
        step(
            'three',
            'Seberapa tinggi',
            'How high',
            [
                {'words': groups['sa-g']},
                p.pattern(
                    'sa',
                    'Ganti い jadi さ untuk menyebut ukurannya: たかい → たかさ.',
                    'Change い to さ to name the quality: たかい → たかさ.',
                    TAKASA,
                    HIROSA,
                ),
                {'carrier': '色'},
                {'carrier': '寒'},
            ],
            [
                understand('s3-listen-takasa', 'listen', [TAKASA], [SAMUSA], [KESHIKI_DAKE]),
                understand('s3-read-hirosa', 'read', [HIROSA], [TAKASA], [UMI_MIERU]),
                p.carrier_q('s3-carrier-iro', 'color', ['color', 'clothes', 'sky']),
                p.carrier_q('s3-carrier-samui', 'cold-weather', ['cold-weather', 'fun-a', 'cold']),
                p.write(
                    's3-write-samusa',
                    'sa',
                    '{choujou}の{samusa}に{bikkuri-shimashita}',
                    'Katakan: “Saya kaget dengan dinginnya puncak.”',
                    'Say: “I was surprised by how cold the summit is.”',
                ),
                p.write(
                    's3-write-utsukushisa',
                    'sa',
                    '{yakei}の{utsukushisa}に{bikkuri-shimashita}',
                    'Katakan: “Saya kaget dengan indahnya pemandangan malam.”',
                    'Say: “I was surprised by how beautiful the night view is.”',
                ),
                match('s3-match-sa', groups['sa-g']),
                understand('s3-listen-utsukushisa', 'listen', [UTSUKUSHISA], [HIROSA], [NOBORU_DAKE]),
            ],
        ),
        step(
            'four',
            'Di puncak Rokko',
            'On top of Rokko',
            [],
            [
                understand('s4-listen-mix', 'listen', [MINATO_MIERU, SAMUSA], [UMI_MIERU, TAKASA], [FUNE_MIERU, KESHIKI_DAKE]),
                understand('s4-read-mix', 'read', [MACHI_MIERU, YAKEI_DAKE], [FUNE_MIERU, NOBORU_DAKE], [HIROSA, UTSUKUSHISA]),
                match('s4-match-mix', ['choujou', 'dake-de', 'takasa', 'kaigan']),
                p.write(
                    's4-write-umi',
                    'mieru',
                    '{mountain}から{sea}が{miemasu}',
                    'Katakan: “Dari gunung terlihat laut.”',
                    'Say: “You can see the sea from the mountain.”',
                ),
                p.write(
                    's4-write-takasa',
                    'sa',
                    '{mountain}の{takasa}に{bikkuri-shimashita}',
                    'Katakan: “Saya kaget dengan tingginya gunung.”',
                    'Say: “I was surprised by how high the mountain is.”',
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
                    'palm-mieru',
                    'mieru',
                    '{choujou}から{town}が{miemasu}',
                    'Katakan: “Dari puncak terlihat kota.”',
                    'Say: “You can see the town from the summit.”',
                ),
                p.write(
                    'palm-dake',
                    'dake-de',
                    '{yakei}を{watch-v}{dake-de}{healthy}に{naru-masu}',
                    'Katakan: “Hanya melihat pemandangan malam saja jadi semangat.”',
                    'Say: “Just seeing the night view cheers me up.”',
                ),
                p.write(
                    'palm-sa',
                    'sa',
                    '{sea}の{hirosa}に{bikkuri-shimashita}',
                    'Katakan: “Saya kaget dengan luasnya laut.”',
                    'Say: “I was surprised by how wide the sea is.”',
                ),
                understand('palm-read', 'read', [UMI_MIERU, UTSUKUSHISA], [MINATO_MIERU, HIROSA], [KESHIKI_DAKE, SAMUSA]),
                understand('palm-listen', 'listen', [NOBORU_DAKE, MACHI_MIERU], [KESHIKI_DAKE, FUNE_MIERU], [TAKASA, YAKEI_DAKE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-mieru',
                    'mieru',
                    '{mountain}から{minato}が{miemasu}',
                    'Katakan: “Dari gunung terlihat pelabuhan.”',
                    'Say: “You can see the harbor from the mountain.”',
                ),
                p.write(
                    'rev-dake',
                    'dake-de',
                    '{climb-v}{dake-de}{tired-mashita}',
                    'Katakan: “Baru mendaki saja sudah lelah.”',
                    'Say: “Just climbing made me tired.”',
                ),
                p.write(
                    'rev-sa',
                    'sa',
                    '{choujou}の{samusa}に{bikkuri-shimashita}',
                    'Katakan: “Saya kaget dengan dinginnya puncak.”',
                    'Say: “I was surprised by how cold the summit is.”',
                ),
                understand('rev-read-fune', 'read', [FUNE_MIERU], [MACHI_MIERU], [YAKEI_DAKE]),
                understand('rev-listen-hirosa', 'listen', [HIROSA], [UTSUKUSHISA], [UMI_MIERU]),
                understand('rev-listen', 'listen', [KESHIKI_DAKE, TAKASA], [YAKEI_DAKE, SAMUSA], [MINATO_MIERU, NOBORU_DAKE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw67():
    """Bangun Paw 67 (Kota 4 Kobe · Tahap 4) secara bersih."""
    return _build()
