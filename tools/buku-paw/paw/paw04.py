from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-04',
    series='Fukuoka · Tahap 2 · Di kelas dan angka',
    goals=[
        'menghitung benda umum dengan ひとつ sampai とお dan bertanya いくつですか',
        'memilih satuan hitung yang sesuai seperti まい, ほん, dan にん',
        'menghitung orang dengan ひとり, ふたり, dan 〜にん',
        'membaca dan menulis 8 kanji angka: 一 二 三 四 五 六 七 八',
    ],
    warmup=[
        fill('あれはノートです', 'あれ', lead='Jauh dari kalian berdua:'),
        fill('このほんはじしょです', 'この', lead='Lengkapi:', hint='buku ini'),
        fill('どのほんですか', 'どの', lead='Lengkapi:', hint='yang mana'),
    ],
    vocab=[
        ('Angka 0 sampai 10', ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']),
        ('Angka besar dan jumlah', ['hundred', 'thousand', 'ten-thousand', 'half', 'many', 'little', 'gram', 'how-many']),
        ('Hitungan 〜つ', ['hitotsu', 'futatsu', 'mittsu', 'yottsu', 'itsutsu', 'muttsu', 'nanatsu', 'yattsu', 'kokonotsu', 'too']),
        ('Benda dan satuan', ['box', 'cup', 'plate', 'mai', 'hon-counter', 'ippon', 'sanbon', 'ko', 'dai', 'hiki', 'hai-counter', 'satsu']),
        ('Hitung orang', ['nin', 'hitori', 'futari']),
    ],
    trace=['hitotsu', 'futatsu'],
    trace_extra={'hitotsu': 1, 'futatsu': 1},
    spell=['box', 'plate', 'hitori', 'futari'],
    patterns=[
        Pattern(
            'tsu',
            'いくつ・〜つ: menghitung benda umum',
            'benda + は + いくつですか / ひとつ〜とお + です',
            examples=['はこはいくつですか', 'はこはみっつです', 'コップはふたつです', 'さらはいつつです'],
            body='Saat menghitung benda umum dari 1 sampai 10 (seperti kotak, gelas, atau piring), pakai seri *ひとつ, '
                 'ふたつ, みっつ… とお*. Kata tanyanya *いくつ*. Seri ini praktis kalau kamu belum tahu satuan khususnya.',
            tips=[
                'Perhatikan っ kecil di みっつ (3), よっつ (4), むっつ (6), やっつ (8).',
                'Angka 10 tidak memakai つ: cukup とお.',
            ],
            exercise=[
                fill('はこはいくつですか', 'いくつ', hint='berapa'),
                order('はこはみっつです', ['はこ', 'は', 'みっつ', 'です']),
                write('Tulis: "Piringnya empat."', 'さらはよっつです'),
            ],
        ),
        Pattern(
            'counter',
            '〜まい・〜ほん: satuan sesuai bentuk benda',
            'benda + は + angka + まい / ほん + です',
            examples=['かみはにまいです', 'かみはさんまいです', 'ペンはいっぽんです', 'えんぴつはさんぼんです'],
            body='Bahasa Jepang memakai satuan hitung sesuai bentuk bendanya. Benda tipis seperti kertas memakai *まい*, '
                 'benda panjang seperti pena atau pensil memakai *ほん*. Bunyi ほん berubah di angka tertentu: *いっぽん* (1) '
                 'dan *さんぼん* (3).',
            tips=[
                '1 batang pena adalah いっぽん, bukan ✗{いちほん}. 3 batang adalah さんぼん, bukan ✗{さんほん}.',
            ],
            exercise=[
                fill('かみはにまいです', 'にまい', hint='dua lembar'),
                order('えんぴつはさんぼんです', ['えんぴつ', 'は', 'さんぼん', 'です']),
                write('Tulis: "Penanya dua batang."', 'ペンはにほんです'),
            ],
        ),
        Pattern(
            'people',
            'ひとり・ふたり・〜にん: menghitung orang',
            'orang + は + ひとり / ふたり / 〜にん + です',
            examples=['せんせいはひとりです', 'がくせいはふたりです', 'ともだちはさんにんです'],
            body='Untuk menghitung orang, 1 orang dan 2 orang punya bentuk khusus: *ひとり* dan *ふたり*. Mulai dari 3 orang '
                 'ke atas, cukup angka + *にん*, misalnya *さんにん*.',
            tips=[
                'Jangan bilang ✗{いちにん} atau ✗{ににん} untuk 1 dan 2 orang: selalu ひとり dan ふたり.',
            ],
            exercise=[
                fill('せんせいはひとりです', 'ひとり', hint='satu orang'),
                fill('がくせいはふたりです', 'ふたり', hint='dua orang'),
                order('ともだちはさんにんです', ['ともだち', 'は', 'さんにん', 'です']),
            ],
        ),
    ],
    kanji_words={
        '一': [('一', 'いち', 'satu')],
        '二': [('二', 'に', 'dua')],
        '三': [('三', 'さん', 'tiga')],
        '四': [('四', 'よん', 'empat')],
        '五': [('五', 'ご', 'lima')],
        '六': [('六', 'ろく', 'enam')],
        '七': [('七', 'なな', 'tujuh')],
        '八': [('八', 'はち', 'delapan')],
    },
    dialog={
        'title': 'Menyiapkan perlengkapan kelas',
        'intro': 'Rina dan Tanaka menghitung barang di meja sebelum kelas mulai.',
        'lines': [
            ('Tanaka', 'はこはいくつですか'),
            ('Rina', 'はこはみっつです'),
            ('Tanaka', 'コップはいくつですか'),
            ('Rina', 'コップはふたつです'),
            ('Tanaka', 'えんぴつはさんぼんです'),
            ('Rina', 'がくせいはふたりです'),
        ],
        'questions': [
            ask('Ada berapa kotak dan berapa gelas?', 'Tiga kotak dan dua gelas.'),
            ask('Kenapa pensil memakai さんぼん sedangkan gelas memakai ふたつ?', 'Pensil panjang jadi pakai ほん (さんぼん); gelas dihitung dengan seri 〜つ.'),
        ],
    },
    culture=[
        (
            'Angka 4 dan 9',
            'Angka 4 bisa dibaca し atau よん, dan 9 bisa dibaca く atau きゅう. Karena し mirip kata "mati" dan く mirip '
            '"sengsara", banyak tempat memilih よん dan きゅう.',
        ),
        (
            'Satuan hitung di kehidupan nyata',
            'Jangan stres menghafal semua satuan sekaligus. Kalau lupa satuan benda kecil, seri ひとつ〜とお hampir selalu '
            'dipahami orang Jepang.',
        ),
    ],
    final=[
        read('かみはさんまいです'),
        write('Tulis: "Kotaknya lima."', 'はこはいつつです'),
        write('Tulis: "Pensilnya satu batang."', 'えんぴつはいっぽんです'),
        kanji_write(('いち', '一'), ('さん', '三'), ('はち', '八')),
    ],
    can=[
        'menghitung benda dengan ひとつ sampai とお dan bertanya いくつ',
        'memakai まい untuk benda tipis dan ほん (いっぽん, さんぼん) untuk benda panjang',
        'menghitung orang dengan ひとり, ふたり, dan 〜にん',
        'membaca dan menulis kanji 一 二 三 四 五 六 七 八',
    ],
    minutes=45,
)
