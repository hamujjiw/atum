from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-133',
    series='Kyoto · Tahap 7 · Kerajinan Kyoto',
    goals=[
        'menyatakan penyangkalan umum ("belum tentu ...") memakai 〜とはかぎらない',
        'meluruskan gambaran agar lebih tepat ("lebih tepatnya ...") dengan 〜というより',
        'mengenal kosakata dialek Kyoto (kyoukotoba) dan tradisi bubuzuke',
        'membaca dan menulis 5 kanji N3: 皆 偉 疲 腹 歴',
    ],
    warmup=[
        fill('かぞくとともに京都に住んでいます', 'とともに', lead='Lengkapi:', hint='bersama'),
        fill('給料にくわえてこうつうひももらいます', 'にくわえて', lead='Lengkapi:', hint='selain / ditambah'),
        fill('雨にくわえて風も強いです', '強い', lead='Lengkapi:', hint='kencang'),
    ],
    vocab=[
        ('Dialek dan budaya Kyoto', ['kyoukotoba', 'bubuzuke', 'gouriteki', 'reigi', 'nichijouteki']),
        ('Orang dan sifat', ['minna', 'erai', 'sahou', 'kigaru', 'taido', 'tekisetsu', 'komakai']),
    ],
    trace=['minna', 'erai'],
    spell=['bubuzuke', 'kyoukotoba'],
    patterns=[
        Pattern(
            'towa-kagiranai',
            '〜とはかぎらない: belum tentu / tidak selalu ...',
            'bentuk biasa + とはかぎりません',
            examples=['京都の人が皆京ことばを話すとはかぎりません', '有名な店がおいしいとはかぎりません'],
            body='Gunakan *〜とはかぎりません* untuk meluruskan anggapan umum bahwa sesuatu tidak berlaku 100% tanpa pengecualian ("toko terkenal belum tentu enak", "barang mahal belum tentu bagus").',
            tips=[
                'Kata benda dan kata sifat な di depan とはかぎりません boleh tanpa だ (親切とはかぎりません).',
            ],
            exercise=[
                fill('有名な店がおいしいとはかぎりません', 'とはかぎりません', hint='belum tentu'),
                order('京都の人が皆京ことばを話すとはかぎりません', ['京都の人が', '皆', '京ことばを', '話す', 'とはかぎりません']),
                write('Tulis: "Orang berkedudukan tinggi belum tentu baik hati."', '偉い人が親切とはかぎりません'),
            ],
        ),
        Pattern(
            'to-iu-yori',
            '〜というより: lebih tepatnya ... (daripada ...)',
            'A + というより + B',
            examples=['京ことばは方言というより文化です', 'ぶぶづけは料理というよりあいさつです'],
            body='Pakai *AというよりB* untuk menggeser istilah A ke gambaran B yang dirasa jauh lebih tepat ("lebih tepatnya budaya daripada sekadar dialek", "lebih tepatnya keluarga daripada sekadar teman").',
            tips=[
                'Bagian yang dianggap lebih tepat selalu diletakkan di belakang というより (B), bukan di depan (A).',
            ],
            exercise=[
                fill('京ことばは方言というより文化です', 'というより', hint='lebih tepatnya'),
                order('ぶぶづけは料理というよりあいさつです', ['ぶぶづけは', '料理', 'というより', 'あいさつです']),
                write('Tulis: "Dia lebih tepatnya keluarga, bukan teman."', '彼は友達というよりかぞくです'),
            ],
        ),
    ],
    kanji_words={
        '皆': [('皆', 'みんな', 'semua orang')],
        '偉': [('偉い', 'えらい', 'hebat, berkedudukan tinggi')],
        '疲': [('疲れる', 'つかれる', 'lelah')],
        '腹': [('お腹', 'おなか', 'perut')],
        '歴': [('歴し', 'れきし', 'sejarah')],
    },
    dialog={
        'title': 'Membahas dialek dan budaya halus Kyoto',
        'intro': 'Di kantin kampus Kyoto, Tanaka menjelaskan seluk-beluk dialek Kyoto dan kisah terkenal soal bubuzuke kepada Rina.',
        'lines': [
            ('Tanaka', '京都の人が皆京ことばを話すとはかぎりません'),
            ('Rina', 'そうなんですか'),
            ('Tanaka', '京ことばは方言というより文化です'),
            ('Rina', 'ほんとうにすごいと思います'),
            ('Tanaka', 'ぶぶづけは料理というよりあいさつです'),
        ],
        'questions': [
            ask('Apakah semua warga Kyoto berbicara memakai dialek Kyoto?', 'Belum tentu semua orang Kyoto berbicara dialek Kyoto.'),
            ask('Menurut Tanaka, bubuzuke itu lebih tepatnya apa?', 'Lebih tepatnya salam atau ungkapan basa-basi (あいさつ), bukan sekadar masakan.'),
        ],
    },
    culture=[
        (
            'Kisah halus ぶぶづけ di Kyoto',
            'ぶぶづけ (nasi siram teh hijau) terkenal dalam anekdot budaya komunikasi Kyoto: bila tuan rumah tiba-tiba menawarkan ぶぶづけ saat tamu sudah bertamu sangat lama, sering kali itu isyarat sopan bahwa sudah waktunya berpamitan.',
        ),
        (
            'Kelembutan きょうことば',
            'きょうことば (dialek Kyoto) dikenal lembut dan bernada melengkung, misalnya sapaan "ookini" atau "okoshiyasu" (selamat datang). Tidak semua anak muda Kyoto memakainya setiap hari, tetapi bentuk halusnya tetap hidup di toko tua dan dunia seni.',
        ),
    ],
    final=[
        read('京都の人が皆京ことばを話すとはかぎりません'),
        read('ぶぶづけは料理というよりあいさつです'),
        write('Tulis: "Toko terkenal belum tentu enak."', '有名な店がおいしいとはかぎりません'),
        kanji_write(('みんな', '皆'), ('えらい', '偉い'), ('つかれる', '疲れる'), ('おなか', 'お腹')),
    ],
    can=[
        'menyatakan penyangkalan umum memakai 〜とはかぎりません',
        'memilih gambaran yang lebih tepat memakai 〜というより',
        'membaca dan menulis kanji 皆 偉 疲 腹 歴',
    ],
)
