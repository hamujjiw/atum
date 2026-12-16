from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-26',
    series='Hiroshima · Tahap 1 · Kesukaan dan badan',
    goals=[
        'menyebut nama bagian tubuh dasar dalam bahasa Jepang',
        'menanyakan kondisi teman yang tampak sakit dengan どうしましたか',
        'menjelaskan bagian tubuh yang sakit dengan pola Bagian tubuh + が + いたい + です',
        'membaca dan menulis kanji 目',
    ],
    warmup=[
        fill('私はおこのみやきがすきです', 'すき', lead='Lengkapi:', hint='suka'),
        fill('どうしておこのみやきがすきですか', 'どうして', lead='Lengkapi:', hint='mengapa'),
        fill('このカレーはからくないです', 'からくない', lead='Lengkapi:', hint='tidak pedas'),
    ],
    vocab=[
        ('Bagian tubuh', ['head', 'face', 'eye', 'ear', 'throat', 'stomach', 'foot', 'body']),
        ('Keluhan dan apotek', ['painful', 'fever', 'illness', 'medicine', 'pharmacy', 'what-happened']),
    ],
    trace=['head', 'throat', 'medicine'],
    spell=['stomach', 'fever', 'illness', 'pharmacy'],
    patterns=[
        Pattern(
            'itai',
            '〜が いたい です・どうしましたか: mengeluhkan rasa sakit',
            'どうしましたか · bagian tubuh + が + いたい + です',
            examples=[
                'あたまが痛いです',
                'のどが痛いです',
                'おなかが痛いです',
                '目が痛いです',
            ],
            body='Saat melihat teman terlihat tidak enak badan atau di klinik/apotek, pertanyaan yang paling sering '
                 'terdengar adalah *どうしましたか* ("Ada apa? / Sakit apa?"). Untuk menjawab bagian tubuh mana yang '
                 'nyeri, sebut nama bagian tubuh lalu tambahkan *が* + *いたい* + *です*. Untuk demam, pakai *ねつ* + *があります*.',
            tips=[
                'Bagian tubuh yang sakit ditandai partikel が: あたま + が + いたい + です, bukan ✗{あたまをいたいです}.',
                'Kata くすり ("obat") dipakai bersama kata kerja のみます ("minum obat") dalam bahasa Jepang, dan dibeli di くすりや.',
            ],
            exercise=[
                fill('あたまが痛いです', 'が', hint='partikel keluhan'),
                fill('のどが痛いです', 'のど', hint='tenggorokan'),
                order('薬屋で薬を買いました', ['薬屋', 'で', '薬', 'を', '買いました']),
                write('Tulis: "Kaki saya sakit."', 'あしが痛いです'),
            ],
        ),
    ],
    kanji_words={
        '目': [('目', 'め', 'mata')],
    },
    dialog={
        'title': 'Kelelahan setelah jalan-jalan',
        'intro': 'Setelah seharian berjalan di Hiroshima, Tanaka dan Rina saling bercerita tentang bagian tubuh yang terasa sakit.',
        'lines': [
            ('Tanaka', 'あたまが痛いです'),
            ('Rina', 'あしが痛いです'),
            ('Rina', '目が痛いです'),
            ('Tanaka', 'のどが痛いです'),
            ('Rina', '薬屋で薬を買いました'),
        ],
        'questions': [
            ask('Bagian tubuh Rina mana saja yang sakit?', 'Kaki (あし) dan mata (め).'),
            ask('Apa keluhan yang dirasakan Tanaka?', 'Kepala (あたま) dan tenggorokannya (のど) sakit.'),
            ask('Apa yang sudah dilakukan Rina?', 'Rina sudah membeli obat di apotek.'),
        ],
    },
    culture=[
        (
            'Apotek dan toko obat di Jepang',
            'Di kota seperti Hiroshima, toko obat modern mudah ditemukan di dekat stasiun. Selain menjual くすり '
            'bebas untuk sakit kepala atau demam, banyak apotek juga menyediakan apoteker yang siap membantu jika '
            'kamu menjelaskan gejala sederhana.',
        ),
        (
            'Perbedaan あし untuk kaki',
            'Satu kata あし dalam bahasa Jepang mencakup tungkai sekaligus telapak kaki. Jadi pola あし + が + いたい '
            'bisa dipakai baik saat betis pegal sehabis jalan jauh maupun saat telapak kaki nyeri.',
        ),
    ],
    final=[
        read('おなかが痛いです'),
        read('薬屋で薬を買いました'),
        write('Tulis: "Saya demam."', '熱があります'),
        kanji_write(('め', '目')),
    ],
    can=[
        'menyebut nama bagian tubuh dasar seperti あたま, め, みみ, のど, おなか, あし',
        'bertanya kondisi teman dengan どうしましたか',
        'menjelaskan keluhan dengan pola Bagian tubuh + が + いたい + です',
        'membaca dan menulis kanji 目',
    ],
    minutes=35,
)
