from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-01',
    title='Kenalkan diri',
    series='Fukuoka · Tahap 1 · Kenalan',
    goals=[
        'memperkenalkan diri dengan pola わたしは…です',
        'menyangkal dengan sopan memakai じゃないです',
        'mengucapkan salam dasar dan sapaan dengan さん',
        'menulis kata perkenalan dan sapaan dalam hiragana dan katakana',
    ],
    warmup=[],
    kana_practice=[
        ('Hiragana perkenalan', ['self', 'student', 'teacher']),
        ('Sapaan sehari-hari', ['hello', 'thanks']),
    ],
    vocab=[
        ('Diri dan orang', ['self', 'you', 'person', 'name', 'title']),
        ('Peran', ['student', 'teacher', 'pupil', 'exchange']),
        ('Negara dan asal', ['japan', 'indonesia', 'country', 'japanese', 'indonesian']),
        ('Salam', ['hello', 'morning', 'evening', 'pleased', 'regards', 'thanks', 'sorry', 'please']),
    ],
    trace=['self', 'name', 'japan'],
    trace_extra={'self': 1, 'name': 1},
    kana_extra={'self': 2, 'student': 2, 'teacher': 2, 'hello': 2, 'thanks': 2},
    spell=['person', 'teacher', 'country', 'thanks'],
    patterns=[
        Pattern(
            'identity',
            'AはBです: "A adalah B"',
            'orang / diri + は + nama atau peran + です',
            examples=['わたしはがくせいです', 'あなたはせんせいです', 'わたしはせいとです'],
            body='Dalam bahasa Jepang, kata kerja penutup *です* selalu di akhir kalimat. Partikel *は* menandai topik yang '
                 'sedang dibicarakan dan *dibaca "wa"*, bukan "ha".',
            tips=[
                'Partikel topik ditulis は tapi dibaca "wa": jangan ditulis ✗{わ} di tengah kalimat.',
                'Untuk menyapa orang lain, tambahkan さん di belakang namanya. Jangan memakai さん untuk diri sendiri.',
            ],
            exercise=[
                fill('わたしはがくせいです', 'は', lead='Isi partikel:', hint='saya adalah mahasiswa'),
                fill('あなたはせんせいです', 'せんせい', lead='Lengkapi:', hint='kamu adalah guru'),
                order('わたしはせいとです', ['わたし', 'は', 'せいと', 'です']),
                write('Tulis: "Kamu adalah mahasiswa."', 'あなたはがくせいです'),
            ],
        ),
        Pattern(
            'deny',
            'AはBじゃないです: "A bukan B"',
            'orang / diri + は + B + じゃないです',
            examples=['わたしはせんせいじゃないです', 'わたしはせいとじゃないです'],
            body='Untuk menyangkal secara santai namun tetap sopan, ganti *です* dengan *じゃないです*. Susunan bagian '
                 'depan kalimat tidak berubah sama sekali.',
            tips=[
                'Perhatikan huruf kecil ゃ pada じゃないです: bukan ✗{じやないです}.',
                'Tetap tutup dengan です di akhir supaya terdengar sopan saat baru berkenalan.',
            ],
            exercise=[
                fill('わたしはせんせいじゃないです', 'じゃないです', hint='bukan'),
                fill('わたしはせいとじゃないです', 'せいと', hint='murid'),
                order('わたしはせんせいじゃないです', ['わたし', 'は', 'せんせい', 'じゃないです']),
                write('Tulis: "Saya bukan murid."', 'わたしはせいとじゃないです'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Hari pertama di Fukuoka',
        'intro': 'Rina dan Tanaka baru bertemu di depan ruang kelas. Baca keras-keras sambil perhatikan partikel は.',
        'lines': [
            ('Rina', 'わたしはがくせいです'),
            ('Tanaka', 'わたしはせんせいじゃないです'),
            ('Tanaka', 'わたしはせいとです'),
            ('Rina', 'あなたはがくせいです'),
        ],
        'questions': [
            ask('Apa peran Rina di percakapan ini?', 'Mahasiswa.'),
            ask('Apakah Tanaka seorang guru? Dari kalimat mana kamu tahu?', 'Bukan. Tanaka bilang わたしはせんせいじゃないです.'),
            ask('Partikel は di kalimat わたしはがくせいです dibaca apa?', 'Dibaca "wa".'),
        ],
    },
    culture=[
        (
            'Membungkuk saat kenalan',
            'Saat pertama kali bertemu, orang Jepang biasanya mengucap はじめまして sambil membungkuk ringan, lalu '
            'menutup dengan よろしく. Jabat tangan jarang dipakai di perkenalan santai.',
        ),
        (
            'Sapaan dengan さん',
            'Menyebut nama orang tanpa さん bisa terasa terlalu akrab bagi orang yang baru dikenal. Pakai nama + さん '
            'sebagai standar aman, tapi jangan pernah menempelkan さん ke nama sendiri.',
        ),
    ],
    final=[
        read('わたしはがくせいです'),
        read('わたしはせんせいじゃないです'),
        write('Tulis: "Saya adalah guru."', 'わたしはせんせいです'),
        write('Tulis: "Kamu adalah guru."', 'あなたはせんせいです'),
    ],
    can=[
        'memperkenalkan diri dengan pola わたしは…です',
        'menyangkal dengan sopan memakai じゃないです',
        'mengucapkan salam dasar dan memakai さん dengan tepat',
        'menulis kata perkenalan utama dalam kana',
    ],
    minutes=35,
)
