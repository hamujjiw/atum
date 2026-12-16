from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-02',
    series='Fukuoka · Tahap 1 · Kenalan',
    goals=[
        'bertanya dengan か di akhir kalimat dan menjawab はい atau いいえ',
        'menanyakan "siapa?" secara sopan dengan どなたですか',
        'menghubungkan dua kata benda dengan partikel の ("milik / dari")',
        'memakai partikel も untuk arti "juga"',
        'membaca dan menulis 3 kanji pertama: 人 名 国',
    ],
    warmup=[
        fill('わたしはがくせいです', 'は', lead='Isi partikel:', hint='saya adalah mahasiswa'),
        fill('わたしはせんせいじゃないです', 'じゃないです', lead='Lengkapi:', hint='bukan'),
        write('Tulis: "Kamu adalah guru."', 'あなたはせんせいです'),
    ],
    vocab=[
        ('Keluarga sendiri', ['family', 'father', 'mother', 'older-brother', 'older-sister', 'younger-brother', 'younger-sister', 'siblings']),
        ('Keluarga orang lain', ['your-father', 'your-mother', 'your-older-brother', 'your-older-sister']),
        ('Orang dan tanya', ['friend', 'child', 'man', 'woman', 'everyone', 'who', 'who-polite']),
        ('Jawab dan pamit', ['yes', 'yeah', 'no', 'goodbye']),
    ],
    trace=['friend', 'family', 'father'],
    trace_extra={'friend': 1, 'family': 1},
    spell=['mother', 'child', 'yes', 'no'],
    patterns=[
        Pattern(
            'ask-ka',
            '〜ですか dan どなたですか: bertanya sopan',
            'kalimat + か · どなたですか',
            examples=['がくせいですか', 'はい、がくせいです', 'はい、せんせいです', 'どなたですか'],
            body='Untuk mengubah pernyataan jadi pertanyaan, cukup tambahkan *か* di ujung kalimat. Tidak perlu mengubah '
                 'urutan kata. Untuk menanyakan "siapa?" secara sopan ke orang yang belum akrab, pakai *どなたですか*.',
            tips=[
                'Dalam tulisan Jepang baku, kalimat tanya yang sudah memakai か biasanya cukup diakhiri titik 。.',
                'だれ lebih santai; untuk orang yang lebih tua atau baru dikenal, pakai どなた.',
            ],
            exercise=[
                fill('がくせいですか', 'か', hint='tanda tanya'),
                fill('はい、がくせいです', 'はい', hint='ya'),
                write('Tanya: "Apakah kamu guru?"', 'せんせいですか'),
                write('Tanya dengan sopan: "Siapa orangnya?"', 'どなたですか'),
            ],
        ),
        Pattern(
            'no-part',
            'AのB: kepemilikan dan hubungan',
            'pemilik / kelompok + の + benda atau orang',
            examples=['リナさんはわたしのともだちです', 'リナさんのともだちです', 'わたしのあねです'],
            body='Partikel *の* menghubungkan dua kata benda. Urutannya kebalikan bahasa Indonesia: "teman *saya*" jadi '
                 '*わたしのともだち* ("saya の teman"). Yang diterangkan selalu di belakang.',
            tips=[
                'Jangan dibalik: ✗{ともだちのわたし} artinya "saya milik teman", bukan "teman saya".',
                'Keluarga sendiri memakai ちち・はは・あに・あね; keluarga orang lain memakai おとうさん・おかあさん・おにいさん・おねえさん.',
            ],
            exercise=[
                fill('リナさんはわたしのともだちです', 'の', hint='milik saya'),
                fill('わたしのあねです', 'あね', hint='kakak perempuan saya'),
                order('リナさんはわたしのともだちです', ['リナさん', 'は', 'わたし', 'の', 'ともだち', 'です']),
                write('Tulis: "Dia adalah adik perempuan saya."', 'わたしのいもうとです'),
            ],
        ),
        Pattern(
            'mo-part',
            'AもBです: "A juga B"',
            'orang + も + peran + です',
            examples=['わたしもがくせいです', 'ともだちもがくせいです'],
            body='Saat hal yang sama berlaku untuk orang lain, ganti partikel *は* dengan *も* ("juga"). Jadi *も* '
                 'menggantikan は, bukan ditaruh di sebelahnya.',
            tips=[
                'Jangan menggabungkan は dan も bersama: ✗{わたしはもがくせいです} → わたしもがくせいです.',
            ],
            exercise=[
                fill('わたしもがくせいです', 'も', hint='juga'),
                fill('ともだちもがくせいです', 'ともだち', hint='teman'),
                order('ともだちもがくせいです', ['ともだち', 'も', 'がくせい', 'です']),
                write('Tulis: "Saya juga guru."', 'わたしもせんせいです'),
            ],
        ),
    ],
    kanji_words={
        '人': [('人', 'ひと', 'orang')],
        '名': [('名前', 'なまえ', 'nama')],
        '国': [('国', 'くに', 'negara')],
    },
    dialog={
        'title': 'Kenalkan teman',
        'intro': 'Tanaka bertemu Rina bersama temannya di lorong kampus. Perhatikan cara memakai の dan も.',
        'lines': [
            ('Tanaka', 'どなたですか'),
            ('Rina', 'リナさんのともだちです'),
            ('Tanaka', 'がくせいですか'),
            ('Rina', 'はい、がくせいです'),
            ('Tanaka', 'わたしもがくせいです'),
            ('Rina', 'ともだちもがくせいです'),
        ],
        'questions': [
            ask('Apa hubungan orang yang baru datang dengan Rina?', 'Teman Rina.'),
            ask('Apakah Tanaka juga mahasiswa? Dari kata apa kamu tahu?', 'Ya. Tanaka memakai も di わたしもがくせいです.'),
            ask('Apakah teman yang datang itu juga mahasiswa?', 'Ya, Rina mengatakan はい、がくせいです dan ともだちもがくせいです.'),
        ],
    },
    culture=[
        (
            'Dua sebutan keluarga',
            'Bahasa Jepang membedakan keluarga sendiri (ちち, はは) dan keluarga orang lain (おとうさん, おかあさん). '
            'Ini cara merendahkan sisi sendiri dan menghormati lawan bicara.',
        ),
        (
            'Menjawab はい dan ええ',
            'はい adalah "ya" yang sopan dan aman di segala suasana. ええ terdengar sedikit lebih lembut dan akrab dalam '
            'obrolan sehari-hari.',
        ),
    ],
    final=[
        read('リナさんはわたしのともだちです'),
        read('ともだちもがくせいです'),
        write('Tulis: "Dia adalah kakak perempuan saya."', 'わたしのあねです'),
        kanji_write(('ひと', '人'), ('くに', '国')),
    ],
    can=[
        'bertanya dengan か dan どなたですか',
        'menghubungkan dua kata benda dengan partikel の',
        'mengganti は dengan も untuk arti "juga"',
        'membedakan sebutan keluarga sendiri dan keluarga orang lain',
        'membaca dan menulis 人 名 国',
    ],
)
