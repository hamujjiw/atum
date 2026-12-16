from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-82',
    series='Kobe · Tahap 5 · Pelabuhan dan Rokko',
    goals=[
        'menyatakan sesuatu yang terlihat dengan sendirinya di depan mata memakai Nが見えます',
        'menyatakan hasil yang langsung muncul "hanya dengan ..." memakai V(kamus)だけで',
        'mengenal kosakata mendaki Gunung Rokko (ろっこうさん) dan pemandangan malam (夜景) Kobe',
        'membaca dan menulis 4 kanji: 色 寒 暑 続',
    ],
    warmup=[
        fill('薬のにおいがします', 'がします', lead='Lengkapi:', hint='tercium'),
        fill('薬をのまないでねました', 'のまないで', lead='Lengkapi:', hint='tanpa minum'),
        order('しんさつけんをもたないで来ました', ['しんさつけん', 'を', 'もたないで', '来ました']),
    ],
    vocab=[
        ('Gunung Rokko dan pemandangan', ['rokkousan', 'choujou', 'kiri', 'tenboudai', 'kaigan', 'suiheisen', 'tooku', 'yakei']),
        ('Mendaki dan reaksi', ['tozan', 'yamamichi', 'roopuuei', 'keeburukaa', 'mienai', 'dake-de', 'bikkuri-shimashita', 'ookisa']),
    ],
    trace=['rokkousan', 'yakei'],
    spell=['choujou', 'tozan', 'kiri'],
    patterns=[
        Pattern(
            'mieru',
            'Nが見えます: menyatakan apa yang terlihat dengan sendirinya',
            'dari tempat (〜から) + objek + が + 見えます',
            examples=[
                '山から海が見えます',
                'ちょうじょうから町が見えます',
            ],
            body='Berbeda dari 見ます (sengaja menonton/melihat), kata kerja *見えます* berarti sesuatu *masuk ke '
                 'pandangan mata secara alami* (*山から海が見えます* = dari gunung lautnya terlihat). Objek yang '
                 'terlihat ditandai dengan partikel *が*.',
            tips=[
                'Jangan memakai を bersama 見えます: 山から海が見えます, bukan ✗{山から海を見えます}.',
                'Bandingkan: 夜景を見る ("sengaja menonton pemandangan malam") vs 町が見えます ("kota tampak terlihat dari sini").',
            ],
            exercise=[
                fill('山から海が見えます', '見えます', hint='terlihat'),
                order('山から港が見えます', ['山', 'から', '港', 'が', '見えます']),
                write('Tulis: "Dari sini terlihat kapal."', 'ここから船が見えます'),
            ],
        ),
        Pattern(
            'dake-de',
            'V(kamus)だけで: "hanya dengan ... saja sudah ..."',
            'V(kamus) + だけで + hasil / perasaan yang langsung muncul',
            examples=[
                '景色を見るだけで楽しいです',
                '登るだけでつかれました',
                '夜景を見るだけで元気になります',
            ],
            body='Tambahkan *だけで* setelah kata kerja bentuk kamus (*見るだけで*, *登るだけで*) untuk menekankan '
                 'bahwa *hanya melakukan satu hal ringan itu saja sudah cukup* menimbulkan perasaan atau hasil tertentu '
                 '(*夜景を見るだけで元気になります*).',
            tips=[
                'Beda だけ ("hanya benda X") dan だけで ("hanya dengan cara / tindakan X saja sudah cukup").',
                'Di belakang だけで biasanya muncul perubahan perasaan atau kondisi (楽しいです, つかれました, 元気になります).',
            ],
            exercise=[
                fill('景色を見るだけで楽しいです', 'だけで', hint='hanya dengan'),
                order('登るだけでつかれました', ['登る', 'だけで', 'つかれました']),
                order('夜景を見るだけで元気になります', ['夜景', 'を', '見る', 'だけで', '元気', 'に', 'なります']),
            ],
        ),
    ],
    kanji_words={
        '色': [('色', 'いろ', 'warna'), ('茶色', 'ちゃいろ', 'cokelat')],
        '寒': [('寒い', 'さむい', 'dingin (cuaca)')],
        '暑': [('暑い', 'あつい', 'panas (cuaca)')],
        '続': [('手続き', 'てつづき', 'prosedur, urusan administrasi')],
    },
    dialog={
        'title': 'Menikmati pemandangan dari Gunung Rokko',
        'intro': 'Setelah sembuh, Rina dan Tanaka naik ke Gunung Rokko di belakang Kota Kobe untuk melihat pelabuhan dan malam.',
        'lines': [
            ('Rina', '登るだけでつかれました'),
            ('Tanaka', '山から海が見えます'),
            ('Rina', 'ちょうじょうから町が見えます'),
            ('Tanaka', '景色を見るだけで楽しいです'),
            ('Rina', '夜景を見るだけで元気になります'),
        ],
        'questions': [
            ask('Apa yang dirasakan Rina setelah mendaki?', 'Baru mendaki saja sudah lelah (登るだけでつかれました).'),
            ask('Apa saja yang terlihat dari gunung dan puncaknya?', 'Laut (海) dan kota (町).'),
            ask('Apa yang membuat Rina kembali bersemangat?', 'Hanya dengan melihat pemandangan malam saja (夜景を見るだけで元気になります).'),
        ],
    },
    culture=[
        (
            'ろっこうさん dan akses ケーブルカー / ロープウェイ',
            'Gunung Rokko (ろっこうさん) berdiri tepat di utara pusat Kota Kobe. Selain mendaki lewat やまみち (jalur '
            'gunung), warga dan wisatawan bisa naik ケーブルカー (kereta kabel) atau ロープウェイ (kereta gantung) dengan mudah.',
        ),
        (
            '夜景 Kobe, pemandangan malam "sepuluh juta dolar"',
            'Panorama 夜景 (pemandangan malam) Kota Kobe dan teluknya dari てんぼうだい (menara pandang) Gunung Rokko '
            'masuk daftar tiga pemandangan malam paling terkenal di Jepang bersama Hakodate dan Nagasaki.',
        ),
    ],
    final=[
        read('山から海が見えます'),
        read('夜景を見るだけで元気になります'),
        write('Tulis: "Dari gunung terlihat pelabuhan."', '山から港が見えます'),
        kanji_write(('いろ', '色'), ('さむい', '寒い'), ('あつい', '暑い'), ('てつづき', '手続き')),
    ],
    can=[
        'menyatakan apa yang terlihat secara alami memakai Nが見えます',
        'menyatakan "hanya dengan ... saja sudah ..." memakai V(kamus)だけで',
        'membaca dan menulis kanji 色 寒 暑 続',
    ],
)
