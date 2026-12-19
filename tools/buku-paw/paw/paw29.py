from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-29',
    series='Hiroshima · Tahap 3 · Keahlian dan minta tolong',
    goals=[
        'menyebut keahlian atau kekurangan memakai N + が + じょうず・へた + です',
        'menyambung dua pernyataan yang kontras dengan 〜ですが、〜',
        'mengenal kosakata pekerjaan, hobi, dan orang di lingkungan sekitar',
        'membaca dan menulis 4 kanji: 校 店 男 女',
    ],
    warmup=[
        fill('日本語が分かりますか', 'が', lead='Isi partikel:', hint='apakah mengerti'),
        fill('先生に日本語を習います', '習います', lead='Lengkapi:', hint='belajar dari'),
        fill('ひらがなで名前を書きます', 'で', lead='Isi partikel:', hint='dengan hiragana'),
    ],
    vocab=[
        ('Pekerjaan dan toko', ['company', 'office-worker', 'work-n', 'part-time', 'work-v', 'work-masu', 'manager', 'boss', 'customer']),
        ('Orang di sekitar', ['neighborhood', 'adult', 'baby', 'grandpa', 'grandma']),
        ('Keahlian, hobi, dan sifat', ['skilled', 'unskilled', 'hobby', 'song', 'sing-v', 'sing-masu', 'busy', 'free-time', 'kind-na']),
    ],
    trace=['skilled', 'work-n'],
    spell=['hobby', 'unskilled', 'free-time'],
    patterns=[
        Pattern(
            'jouzu',
            'N + が + じょうず・へた + です: mahir dan kurang mahir',
            'orang + は + bidang + が + じょうず / へた + です',
            examples=[
                '友だちは料理が上手です',
                '私はテニスが下手です',
                '先生は歌がとても上手です',
            ],
            body='Sifat な *じょうず* ("mahir") dan *へた* ("kurang mahir") menandai bidangnya dengan *が*. '
                 'Biasanya *じょうず* dipakai untuk memuji orang lain, sedangkan untuk diri sendiri orang lebih sering '
                 'merendah dengan *へた* atau *あまり* + *じょうず* + *じゃないです*.',
            tips=[
                'Jangan memuji diri sendiri dengan じょうず di depan orang baru; pakai へた atau すき.',
            ],
            exercise=[
                fill('友だちは料理が上手です', 'が', hint='partikel keahlian'),
                order('先生は歌がとても上手です', ['先生', 'は', '歌', 'が', 'とても上手です']),
            ],
        ),
        Pattern(
            'desuga',
            '〜ですが、〜: menyambung dua kalimat kontras ("tetapi")',
            'kalimat 1 + が、 + kalimat 2',
            examples=[
                '仕事は大変ですが、楽しいです',
                '歌がすきですが、下手です',
                'この店は小さいですが、お客さんがたくさんいます',
            ],
            body='Tambahkan *が* sesudah です (menjadi *ですが、*) untuk menyambung dua hal yang berlawanan '
                 '("berat, tetapi menyenangkan"). Pola ini membuat kalimat terdengar halus dan mengalir.',
            tips=[
                'が di sini kata sambung "tetapi" setelah です, bukan partikel subjek.',
            ],
            exercise=[
                fill('仕事は大変ですが、楽しいです', 'ですが', hint='tetapi'),
                write('Tulis: "Hari ini sibuk, tetapi besok senggang."', '今日は忙しいですが明日はひまです'),
            ],
        ),
    ],
    kanji_words={
        '校': [('学校', 'がっこう', 'sekolah')],
        '店': [('店', 'みせ', 'toko')],
        '男': [('男', 'おとこ', 'laki-laki')],
        '女': [('女', 'おんな', 'perempuan')],
    },
    dialog={
        'title': 'Hobi dan kerja paruh waktu',
        'intro': 'Rina dan Tanaka saling bercerita tentang keahlian serta pekerjaan di sebuah kedai Hiroshima.',
        'lines': [
            ('Tanaka', '友だちは料理が上手です'),
            ('Rina', '歌がすきですが、下手です'),
            ('Tanaka', '先生は歌がとても上手です'),
            ('Rina', '仕事は大変ですが、楽しいです'),
            ('Tanaka', 'この店は小さいですが、お客さんがたくさんいます'),
        ],
        'questions': [
            ask('Teman Tanaka mahir dalam hal apa, dan bagaimana dengan Rina?', 'Temannya mahir memasak; Rina suka menyanyi tetapi kurang mahir.'),
            ask('Bagaimana kondisi toko yang diceritakan Tanaka?', 'Tokonya kecil, tetapi pelanggannya banyak.'),
        ],
    },
    culture=[
        (
            'Budaya merendah saat dipuji',
            'Jika seseorang memuji bahasa Jepangmu dengan じょうず, balasan paling alami di Jepang adalah merendah, misalnya '
            'dengan bilang masih belum mahir atau masih terus belajar. Sikap ini dianggap sopan dan ramah.',
        ),
        (
            'Kata アルバイト dan てんちょう',
            'Kerja paruh waktu mahasiswa di Jepang disebut アルバイト (dari bahasa Jerman "Arbeit"), sedangkan kepala '
            'toko atau manajer kedai disapa てんちょう. Banyak pelajar asing bekerja paruh waktu di kafe atau toko.',
        ),
    ],
    final=[
        read('店にお客さんがたくさんいます'),
        read('駅に近いですが、静かです'),
        write('Tulis: "Ayah saya pandai memasak."', '父は料理が上手です'),
        kanji_write(('がっこう', '学校'), ('みせ', '店'), ('おとこ', '男'), ('おんな', '女')),
    ],
    can=[
        'menjelaskan keahlian memakai N + が + じょうず dan へた',
        'menyambung dua ide kontras dengan 〜ですが、〜',
        'menggunakan kosakata kerja, hobi, dan orang di sekitar',
        'membaca dan menulis kanji 校 店 男 女',
    ],
)
