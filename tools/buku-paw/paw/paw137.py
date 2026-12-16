from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-137',
    series='Kyoto · Tahap 9 · Bahasa halus',
    goals=[
        'membuka kalimat dengan ungkapan perasaan ("yang bikin kaget/sayang sekali ...") memakai A／V(た)ことに',
        'menyatakan kekhawatiran atau risiko kejadian buruk dengan 〜おそれがある',
        'mengenal kosakata ruang tamu tatami, perasaan takjub/malu, dan peringatan bencana',
        'membaca dan menulis 5 kanji N3: 恥 字 靴 規 想',
    ],
    warmup=[
        fill('寒くてしょうがありません', 'しょうがありません', lead='Lengkapi:', hint='banget'),
        fill('面白いから笑わずにはいられません', '笑わずに', lead='Lengkapi:', hint='tanpa tertawa'),
        fill('眠くてしょうがありません', '眠くて', lead='Lengkapi:', hint='mengantuk'),
    ],
    vocab=[
        ('Perasaan dan suasana tamu', ['ozashiki', 'kanshin', 'odoroita', 'hazukashii', 'yorokobi', 'shinjou']),
        ('Peringatan cuaca', ['kouzui', 'hageshii', 'kibishii', 'yudan', 'shinchou', 'hoken']),
    ],
    trace=['kanshin', 'kouzui'],
    spell=['ozashiki', 'hazukashii'],
    patterns=[
        Pattern(
            'koto-ni',
            'A／V(た)ことに: yang bikin ... / untungnya / sayangnya',
            'A(い / な) / V(た perasaan) + ことに、+ fakta',
            examples=['おどろいたことにおざしきにまいこがいました', '残念なことに雨で祭りが中止になりました'],
            body='Taruh kata sifat perasaan (*残念な*, *恥ずかしい*) atau bentuk *た* (*おどろいた*) + *ことに* di awal kalimat untuk membingkai emosi pembicara terhadap kabar yang akan disampaikan.',
            tips=[
                'Hanya kata sifat/kerja perasaan (kaget, senang, menyesal, malu, kagum) yang bisa memakai pola 〜ことに di awal kalimat.',
            ],
            exercise=[
                fill('残念なことに雨で祭りが中止になりました', 'ことに', hint='sayang sekali'),
                order('おどろいたことにおざしきにまいこがいました', ['おどろいた', 'ことに', 'おざしきに', 'まいこがいました']),
                write('Tulis: "Yang bikin malu, saya salah jalan."', '恥ずかしいことに道を間違えたんです'),
            ],
        ),
        Pattern(
            'osore-ga-aru',
            '〜おそれがある: dikhawatirkan / berisiko terjadi',
            'V(kamus) / N + の + おそれがあります',
            examples=['明日は台風が来るおそれがあります', '川のこうずいのおそれがあります'],
            body='Gunakan *〜おそれがあります* dalam ragam berita, pengumuman resmi, atau peringatan untuk menyatakan kemungkinan terjadinya hal *buruk atau berbahaya* (topan, banjir, kereta berhenti).',
            tips=[
                'Jangan pakai おそれがあります untuk kejadian baik (✗{合格するおそれがあります}); pola ini khusus untuk risiko negatif.',
            ],
            exercise=[
                fill('明日は台風が来るおそれがあります', 'おそれがあります', hint='dikhawatirkan'),
                order('川のこうずいのおそれがあります', ['川の', 'こうずいの', 'おそれが', 'あります']),
                write('Tulis: "Dikhawatirkan kereta berhenti karena salju."', '雪で電車が止まるおそれがあります'),
            ],
        ),
    ],
    kanji_words={
        '恥': [('恥ずかしい', 'はずかしい', 'malu')],
        '字': [('漢字', 'かんじ', 'kanji')],
        '靴': [('靴', 'くつ', 'sepatu')],
        '規': [('規そく', 'きそく', 'peraturan')],
        '想': [('感想', 'かんそう', 'kesan, pendapat')],
    },
    dialog={
        'title': 'Kabar festival dan peringatan topan',
        'intro': 'Sambil menyimak berita cuaca di Kyoto, Sato dan Rina berbincang tentang acara ruang tatami dan festival yang batal.',
        'lines': [
            ('Rina', 'おどろいたことにおざしきにまいこがいました'),
            ('Sato', '恥ずかしいことに道を間違えたんです'),
            ('Rina', '残念なことに雨で祭りが中止になりました'),
            ('Sato', '明日は台風が来るおそれがあります'),
            ('Sato', '川のこうずいのおそれがあります'),
        ],
        'questions': [
            ask('Kenapa festivalnya dibatalkan?', 'Karena hujan (雨で祭りが中止になりました).'),
            ask('Dua hal buruk apa yang dikhawatirkan terjadi menurut Sato?', 'Topan datang besok (台風が来る) dan banjir sungai (川のこうずい).'),
        ],
    },
    culture=[
        (
            'Jamuan tradisional おざしき di Kyoto',
            'おざしき adalah ruangan beralas tatami di rumah teh tradisional (ochaya) atau ryokan tempat tamu dijamu dengan hidangan musiman, musik shamisen, dan tarian まいこ.',
        ),
        (
            'Bahasa peringatan cuaca di televisi Jepang',
            'Saat musim topan atau hujan lebat, penyiar berita dan peringatan ponsel di Jepang hampir selalu memakai pola resmi seperti おそれがあります agar warga bersiap menghadapi risiko banjir atau gangguan kereta.',
        ),
    ],
    final=[
        read('おどろいたことにおざしきにまいこがいました'),
        read('明日は台風が来るおそれがあります'),
        write('Tulis: "Sayang sekali, festivalnya batal karena hujan."', '残念なことに雨で祭りが中止になりました'),
        kanji_write(('はずかしい', '恥ずかしい'), ('かんじ', '漢字'), ('くつ', '靴'), ('かんそう', '感想')),
    ],
    can=[
        'membuka kalimat dengan perasaan pembicara memakai A／V(た)ことに',
        'menyatakan risiko kemungkinan buruk memakai 〜おそれがあります',
        'membaca dan menulis kanji 恥 字 靴 規 想',
    ],
)
