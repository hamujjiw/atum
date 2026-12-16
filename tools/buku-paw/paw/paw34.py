from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-34',
    series='Hiroshima · Tahap 5 · Urutan dan aksi',
    goals=[
        'menceritakan kegiatan yang sedang berlangsung sekarang memakai Vています',
        'menceritakan cuaca yang sedang turun (hujan atau salju) dengan ふっています',
        'mengenal kosakata bacaan dan komunikasi seperti てがみ, しんぶん, まんが, メール',
        'membaca dan menulis 2 kanji: 書 読',
    ],
    warmup=[
        fill('東口を出て、右にまがってください', '出て', lead='Lengkapi:', hint='keluar lalu ...'),
        fill('しんごうを渡って、左にまがってください', '渡って', lead='Lengkapi:', hint='menyeberang lalu ...'),
        fill('このドアをおしてください', 'おして', lead='Lengkapi:', hint='dorong'),
    ],
    vocab=[
        ('Bacaan dan komunikasi', ['letter', 'newspaper', 'magazine', 'manga', 'bookstore', 'email', 'prep-n']),
        ('Sedang berlangsung (Vています)', ['write-te-imasu', 'read-te-imasu', 'eat-te-imasu', 'drink-te-imasu', 'wait-te-imasu', 'talk-te-imasu', 'fall-v', 'fall-te-imasu']),
    ],
    trace=['letter', 'write-te-imasu', 'read-te-imasu'],
    spell=['newspaper', 'magazine', 'bookstore', 'prep-n'],
    patterns=[
        Pattern(
            'te-imasu',
            'Vています: kegiatan yang sedang berlangsung sekarang',
            'subjek + は + (tempatで + objekを) + V bentuk て + います',
            examples=[
                '今てがみを書いています',
                '今雨が降っています',
                'おとうとは部屋でまんがを読んでいます',
                'はははお茶を飲んでいます',
                '今昼ご飯を食べています',
            ],
            body='Gabungkan kata kerja bentuk *て* dengan *います* untuk menyatakan kegiatan yang *sedang* terjadi '
                 'saat ini ("sedang menulis", "sedang membaca", "sedang makan"). Untuk hujan atau salju yang sedang '
                 'turun, pakai kata kerja *ふる* menjadi *ふっています*, misalnya 今 + 雨 + が + *ふっています*.',
            tips=[
                'Jangan lupa bentuk て sebelum います: 書いています ("sedang menulis"), bukan ✗{書きますいます}.',
                'Untuk cuaca yang sedang turun, pakai partikel が bersama ふっています: 雨が降っています.',
            ],
            exercise=[
                fill('今てがみを書いています', '書いています', hint='sedang menulis'),
                fill('今雨が降っています', '降っています', hint='sedang turun'),
                order('おとうとは部屋でまんがを読んでいます', ['おとうと', 'は', '部屋で', 'まんがを', '読んでいます']),
                write('Tulis: "Saya sedang menunggu di depan stasiun."', '駅の前で待っています'),
            ],
        ),
    ],
    kanji_words={
        '書': [('書く', 'かく', 'menulis'), ('書いています', 'かいています', 'sedang menulis')],
        '読': [('読む', 'よむ', 'membaca'), ('読んでいます', 'よんでいます', 'sedang membaca')],
    },
    dialog={
        'title': 'Kabar sore lewat telepon',
        'intro': 'Rina dan Tanaka saling bertukar kabar tentang apa yang sedang dilakukan di rumah masing-masing.',
        'lines': [
            ('Rina', '今雨が降っています'),
            ('Tanaka', '今昼ご飯を食べています'),
            ('Rina', '今てがみを書いています'),
            ('Tanaka', 'はははお茶を飲んでいます'),
            ('Tanaka', 'おとうとは部屋でまんがを読んでいます'),
        ],
        'questions': [
            ask('Bagaimana cuaca di tempat Rina dan apa yang sedang dilakukannya?', 'Sedang turun hujan, dan Rina sedang menulis surat.'),
            ask('Apa yang sedang dilakukan ibu Tanaka?', 'Sedang minum teh.'),
            ask('Di mana adik laki-laki Tanaka membaca manga?', 'Di kamar (部屋で).'),
        ],
    },
    culture=[
        (
            'Kirim てがみ dan kartu pos di Jepang',
            'Meski メール dan pesan singkat dipakai setiap hari, menulis てがみ tangan atau kartu pos musiman masih '
            'sangat disukai di Jepang untuk mengirim kabar hangat kepada teman di kota lain.',
        ),
        (
            'Toko buku (ほんや) dan pojok まんが',
            'Di kota-kota Jepang, ほんや bukan hanya menjual buku pelajaran dan しんぶん, tetapi juga rak luas berisi '
            'ざっし dan まんが baru. Banyak pembaca berdiri membaca sebentar sebelum membeli.',
        ),
    ],
    final=[
        read('外は雪が降っています'),
        read('はははお茶を飲んでいます'),
        write('Tulis: "Ayah sedang membaca koran."', 'ちちは新聞を読んでいます'),
        kanji_write(('かく', '書く'), ('よむ', '読む')),
    ],
    can=[
        'menceritakan kegiatan yang sedang berlangsung dengan Vています',
        'mengabarkan hujan atau salju yang sedang turun dengan ふっています',
        'mengenal kosakata bacaan dan komunikasi sehari-hari',
        'membaca dan menulis kanji 書 読',
    ],
    minutes=35,
)
