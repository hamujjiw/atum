from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-04',
    series='Fukuoka · Tahap 2 · Benda dan angka',
    goals=[
        'menyebut angka 0 sampai 10 dalam bahasa Jepang',
        'menghitung benda umum dari 1 sampai 10 dengan ひとつ sampai とお',
        'menanyakan jumlah benda memakai いくつですか',
        'membaca dan menulis 4 kanji angka pertama: 一 二 三 四',
    ],
    warmup=[
        fill('あれはノートです', 'あれ', lead='Jauh dari kalian berdua:'),
        fill('この本はじしょです', 'この', lead='Lengkapi:', hint='buku ini'),
        fill('どの本ですか', 'どの', lead='Lengkapi:', hint='yang mana'),
    ],
    vocab=[
        ('Angka 0 sampai 5', ['zero', 'one', 'two', 'three', 'four', 'five']),
        ('Angka 6 sampai 10', ['six', 'seven', 'eight', 'nine', 'ten']),
        ('Benda dan tanya', ['how-many', 'box', 'cup', 'plate']),
        ('Hitungan 1 sampai 5', ['hitotsu', 'futatsu', 'mittsu', 'yottsu', 'itsutsu']),
        ('Hitungan 6 sampai 10', ['muttsu', 'nanatsu', 'yattsu', 'kokonotsu', 'too']),
    ],
    trace=['hitotsu', 'futatsu', 'how-many'],
    trace_extra={'hitotsu': 1, 'futatsu': 1},
    spell=['box', 'plate', 'mittsu', 'too'],
    patterns=[
        Pattern(
            'tsu',
            'いくつ・〜つ: menghitung benda umum (1–10)',
            'benda + は + いくつですか · ひとつ〜とお + です',
            examples=['はこはいくつですか', 'はこは三つです', 'コップは二つです', 'はこは四つです'],
            body='Saat menghitung benda umum dari 1 sampai 10 seperti kotak (*はこ*), gelas (*コップ*), atau piring (*さら*), '
                 'pakai seri hitungan asli Jepang: *ひとつ, ふたつ, 三つ, 四つ, いつつ, むっつ, ななつ, やっつ, ここのつ, とお*. '
                 'Kata tanyanya adalah *いくつ* ("berapa buah?"). Seri ini praktis dipakai saat kamu belum tahu satuan khususnya.',
            tips=[
                'Perhatikan huruf kecil っ pada みっつ (3), よっつ (4), むっつ (6), dan やっつ (8).',
                'Angka 10 tidak memakai akhiran つ: cukup とお, bukan ✗{とおつ}.',
            ],
            exercise=[
                fill('はこはいくつですか', 'いくつ', hint='berapa buah'),
                fill('コップは二つです', '二つ', hint='dua buah'),
                order('はこは三つです', ['はこ', 'は', '三つ', 'です']),
                write('Tulis: "Piringnya dua."', 'さらは二つです'),
                write('Tulis: "Gelasnya empat."', 'コップは四つです'),
            ],
        ),
    ],
    kanji_words={
        '一': [('一', 'いち', 'satu'), ('一つ', 'ひとつ', 'satu buah')],
        '二': [('二', 'に', 'dua'), ('二つ', 'ふたつ', 'dua buah')],
        '三': [('三', 'さん', 'tiga'), ('三つ', 'みっつ', 'tiga buah')],
        '四': [('四', 'よん', 'empat'), ('四つ', 'よっつ', 'empat buah')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Menyiapkan meja kelas',
        'intro': 'Rina dan Tanaka menghitung kotak dan gelas sebelum acara penyambutan kelas dimulai.',
        'lines': [
            ('Tanaka', 'はこはいくつですか'),
            ('Rina', 'はこは三つです'),
            ('Tanaka', 'コップはいくつですか'),
            ('Rina', 'コップは二つです'),
            ('Tanaka', 'これは本です'),
            ('Rina', 'はこは四つです'),
        ],
        'questions': [
            ask('Di awal percakapan, ada berapa kotak yang dihitung Rina?', 'Tiga kotak (はこは三つです).'),
            ask('Ada berapa gelas yang mereka siapkan?', 'Dua gelas (コップは二つです).'),
            ask('Kata tanya apa yang dipakai Tanaka untuk menanyakan jumlah benda?', 'いくつ (はこはいくつですか, コップはいくつですか).'),
        ],
    },
    culture=[
        (
            'Angka 4 dan 9 di Jepang',
            'Angka 4 bisa dibaca し atau よん, dan 9 bisa dibaca く atau きゅう. Karena し mirip kata "mati" dan く mirip '
            '"sengsara", dalam hitungan sehari-hari orang lebih sering memakai よん dan きゅう.',
        ),
        (
            'Keampuhan seri ひとつ〜とお',
            'Bahasa Jepang punya banyak satuan hitung khusus sesuai bentuk benda. Kalau kamu lupa satuan khususnya untuk '
            'benda berjumlah 1 sampai 10, seri ひとつ〜とお hampir selalu dipahami dengan jelas.',
        ),
    ],
    final=[
        read('はこは四つです'),
        read('コップはいくつですか'),
        write('Tulis: "Kotaknya tiga."', 'はこは三つです'),
        kanji_write(('いち', '一'), ('に', '二'), ('さん', '三'), ('よん', '四')),
    ],
    can=[
        'menyebut angka 0 sampai 10 dengan lancar',
        'menghitung benda umum dengan ひとつ sampai とお',
        'menanyakan jumlah benda memakai いくつですか',
        'membaca dan menulis kanji 一 二 三 四',
    ],
    minutes=40,
)
