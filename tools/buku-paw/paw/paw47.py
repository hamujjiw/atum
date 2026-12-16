from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-47',
    series='Hiroshima · Tahap 12 · Pendapat dan rencana',
    goals=[
        'menyampaikan pendapat dan dugaan memakai (bentuk biasa)と思います',
        'menyampaikan ucapan orang lain atau berita memakai (bentuk biasa)と言いました',
        'memastikan perkiraan kepada lawan bicara memakai (bentuk biasa)でしょう？',
        'membaca dan menulis kanji 言',
    ],
    warmup=[
        fill('おばあさんがおかしをくれました', 'くれました', lead='Lengkapi:', hint='memberi kepada saya'),
        fill('だれにこのマフラーをもらいましたか', 'もらいましたか', lead='Lengkapi:', hint='menerima'),
        fill('先生が日本語をおしえてくれました', 'おしえてくれました', lead='Lengkapi:', hint='mengajari saya'),
    ],
    vocab=[
        ('Pendapat dan perkiraan', ['think-v', 'think-masu', 'opinion-n', 'design-n', 'useful-na', 'about-n', 'probably', 'deshou']),
        ('Kabar dan ucapan', ['say-v', 'say-masu', 'say-mashita', 'say-te-imasu', 'news-n', 'weather-forecast', 'study-abroad']),
        ('Bentuk biasa dalam kutipan', ['rain-not-fall', 'not-tasty-plain', 'will-become-cold']),
    ],
    trace=['probably', 'think-masu'],
    spell=['opinion-n', 'useful-na', 'news-n'],
    patterns=[
        Pattern(
            'to-omou',
            '(bentuk biasa)と思います: menyatakan pendapat dan dugaan',
            'kalimat bentuk biasa + と + おもいます',
            examples=[
                '明日は雨が降ると思います',
                'みやじまはとてもきれいだと思います',
                'ほんとうにすごいと思います',
            ],
            body='Ubah isi pendapat ke *bentuk biasa* lalu tambah *とおもいます*. Kata benda dan sifat *な* perlu '
                 '*だ* (*きれいだと思います*), sedangkan sifat *い* tidak memakai だ.',
            tips=[
                'Sebelum と思います pakai bentuk biasa: 降ると思います, bukan ✗{降りますと思います}.',
            ],
            exercise=[
                fill('明日は雨が降ると思います', '降る', hint='turun (bentuk biasa)'),
                order('みやじまはとてもきれいだと思います', ['みやじまは', 'とても', 'きれいだ', 'と思います']),
            ],
        ),
        Pattern(
            'to-iu',
            '(bentuk biasa)と言いました: menyampaikan kabar dan ucapan',
            'sumberは + kalimat bentuk biasa + と + いいました / いっています',
            examples=[
                'ニュースは明日は雨だと言いました',
                '先生は明日は休みだと言いました',
            ],
            body='Ganti おもいます menjadi *いいました* ("berkata") untuk menyampaikan ucapan orang, *ニュース*, atau '
                 '*てんきよほう*. Kata benda tetap memakai *だ* sebelum と (*雨だと言いました*).',
            tips=[
                'Partikel と di sini penanda kutipan ("bahwa"), bukan kata sambung "dan".',
            ],
            exercise=[
                fill('ニュースは明日は雨だと言いました', '雨だと', hint='bahwa hujan'),
                write('Tulis: "Teman bilang akan pergi ke Kyoto."', '友だちはきょうとへ行くと言いました'),
            ],
        ),
        Pattern(
            'deshou-q',
            '(bentuk biasa)でしょう？: memastikan perkiraan ("..., kan?")',
            'bentuk biasa (tanpa だ) + でしょう？',
            examples=[
                '明日も寒いでしょう？',
                '仕事は大変でしょう？',
                '夏のひろしまは暑いでしょう？',
            ],
            body='Tambahkan *でしょう？* dengan nada naik untuk memastikan perkiraan ("..., kan?"). Kata benda '
                 'dan sifat *な* menempel langsung *tanpa だ* (*大変でしょう？*).',
            tips=[
                'Jangan selipkan だ sebelum でしょう: 大変でしょう？, bukan ✗{大変だでしょう？}.',
            ],
            exercise=[
                fill('明日も寒いでしょう？', 'でしょう？', hint='..., kan?'),
                order('夏のひろしまは暑いでしょう？', ['夏の', 'ひろしまは', '暑い', 'でしょう？']),
            ],
        ),
    ],
    kanji_words={
        '言': [('言う', 'いう', 'berkata, menyebut')],
    },
    dialog={
        'title': 'Membahas desain dan cuaca besok',
        'intro': 'Tanaka meminta pendapat Rina tentang sebuah desain, lalu mereka membahas prakiraan cuaca besok.',
        'lines': [
            ('Tanaka', 'このデザインについて、どう思いますか'),
            ('Rina', 'ほんとうにすごいと思います'),
            ('Rina', 'ニュースは明日は雨だと言いました'),
            ('Tanaka', '明日は雨が降らないと思います'),
            ('Tanaka', '明日も寒いでしょう？'),
        ],
        'questions': [
            ask('Bagaimana pendapat Rina tentang desain tersebut?', 'Benar-benar keren (ほんとうにすごいと思います).'),
            ask('Apa kata berita soal cuaca besok, dan apakah Tanaka setuju?', 'Berita bilang hujan, tapi menurut Tanaka tidak akan turun hujan.'),
        ],
    },
    culture=[
        (
            'Menyampaikan pendapat secara lembut di Jepang',
            'Menutup opini dengan と思います (dan kadang たぶん "mungkin") membuat pendapat terdengar sopan dan '
            'tidak memaksa, bahkan saat kamu cukup yakin dengan jawabanmu.',
        ),
        (
            'Mengecek てんきよほう sebelum berangkat',
            'Warga Jepang terbiasa menonton ニュース atau mengecek てんきよほう setiap pagi untuk memutuskan perlu '
            'membawa payung atau jaket hangat hari itu.',
        ),
    ],
    final=[
        read('先生は明日は休みだと言いました'),
        read('仕事は大変でしょう？'),
        write('Tulis: "Teman bilang akan pergi ke Kyoto."', '友だちはきょうとへ行くと言いました'),
        kanji_write(('いう', '言う')),
    ],
    can=[
        'menyampaikan pendapat dan dugaan dengan (bentuk biasa)と思います',
        'melaporkan ucapan orang atau berita dengan (bentuk biasa)と言いました',
        'memastikan perkiraan dengan (bentuk biasa)でしょう？',
        'membaca dan menulis kanji 言',
    ],
)
