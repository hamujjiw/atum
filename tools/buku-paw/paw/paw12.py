from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-12',
    series='Fukuoka, Tahap 6: Jam dan tanggal',
    goals=[
        'menyebut nama bulan dengan angka + 月 (がつ) dan bertanya 何月ですか',
        'mengenal kata waktu minggu, bulan, dan tahun (こんしゅう, らいげつ, きょねん)',
        'menanyakan dan menyebut umur dengan なんさいですか, 〜さい, dan はたち',
        'membaca dan menulis 3 kanji kalender: 日 月 年',
    ],
    warmup=[
        fill('何時ですか', '何時', lead='Lengkapi:', hint='jam berapa'),
        fill('六時に食べます', 'に', lead='Isi partikel:', hint='pada jam enam'),
        fill('明日カレーを食べます', '明日', lead='Lengkapi:', hint='besok'),
    ],
    vocab=[
        ('Kalender dan ulang tahun', ['day-o', 'month-o', 'year-o', 'birthday', 'ichigatsu', 'nangatsu', 'ichinen']),
        ('Minggu dan bulan', ['last-week', 'this-week', 'next-week', 'last-month', 'this-month', 'next-month']),
        ('Tahun dan umur', ['last-year', 'this-year', 'next-year', 'age-o', 'twenty-age', 'nansai']),
    ],
    trace=['birthday', 'this-week', 'twenty-age'],
    trace_extra={'birthday': 1},
    spell=['this-year', 'last-year', 'next-month', 'nansai'],
    patterns=[
        Pattern(
            'date',
            '〜月: menyebut dan menanyakan nama bulan',
            'angka (1–12) + 月 (がつ) + です; 何月ですか',
            examples=['たんじょうびは何月ですか', 'たんじょうびは三月です', 'たんじょうびは十月です', '六月です'],
            body='Nama bulan dalam bahasa Jepang sangat teratur: cukup angka 1 sampai 12 + *月* (がつ). Januari adalah '
                 '*一月* (いちがつ), Maret adalah *三月* (さんがつ), Oktober adalah *十月* (じゅうがつ). Untuk bertanya '
                 '"bulan apa?", pakai *何月ですか* (なんがつですか).',
            tips=[
                'Bulan dalam bahasa Jepang memakai angka + 月 (がつ): 一月, 三月, 六月, 十月. Tidak ada nama bulan khusus seperti "Januari" atau "Maret".',
                'Saat menyebut tanggal dengan 日 (にち), ingat juga kata 一日 (いちにち) untuk "satu hari".',
            ],
            exercise=[
                fill('たんじょうびは何月ですか', '何月', hint='bulan apa'),
                fill('たんじょうびは三月です', '三月', hint='Maret'),
                order('たんじょうびは十月です', ['たんじょうび', 'は', '十月', 'です']),
                write('Tulis: "Ulang tahun saya bulan Mei."', 'たんじょうびは五月です'),
            ],
        ),
        Pattern(
            'age',
            '〜さい、はたち: menanyakan dan menyebut umur',
            'なんさいですか; angka + さい + です; はたちです',
            examples=['なんさいですか', '私ははたちです', '子どもは五さいです', '六さいです'],
            body='Untuk menyebut umur, tambahkan *さい* di belakang angka: *五さい* (5 tahun), *六さい* (6 tahun). '
                 'Khusus untuk umur 20 tahun, bahasa Jepang punya kata sendiri yang sangat sering dipakai, yaitu *はたち*.',
            tips=[
                'Umur 20 tahun umumnya disebut はたち, bukan ✗{にじゅうさい} dalam percakapan sehari-hari.',
                'Untuk anak kecil atau teman sebaya, なんさいですか sudah alami; ke orang yang lebih tua sebaiknya hati-hati menanyakan umur.',
            ],
            exercise=[
                fill('なんさいですか', 'なんさい', hint='umur berapa'),
                fill('私ははたちです', 'はたち', hint='20 tahun'),
                order('子どもは五さいです', ['子ども', 'は', '五さい', 'です']),
                write('Tulis: "Umur saya dua puluh tahun."', '私ははたちです'),
            ],
        ),
    ],
    kanji_words={
        '日': [('一日', 'いちにち', 'satu hari'), ('日', 'にち', 'tanggal')],
        '月': [('一月', 'いちがつ', 'Januari'), ('何月', 'なんがつ', 'bulan apa')],
        '年': [('一年', 'いちねん', 'satu tahun')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Ulang tahun dan umur',
        'intro': 'Rina dan Tanaka mengobrol tentang bulan ulang tahun dan umur anggota keluarga.',
        'lines': [
            ('Tanaka', 'たんじょうびは何月ですか'),
            ('Rina', 'たんじょうびは三月です'),
            ('Tanaka', 'たんじょうびは十月です'),
            ('Tanaka', 'なんさいですか'),
            ('Rina', '私ははたちです'),
            ('Tanaka', '子どもは五さいです'),
        ],
        'questions': [
            ask('Bulan apa ulang tahun Rina dan bulan apa ulang tahun Tanaka?', 'Rina bulan Maret (三月); Tanaka bulan Oktober (十月).'),
            ask('Berapa umur Rina?', 'Dua puluh tahun (はたち).'),
            ask('Berapa umur anak yang disebutkan Tanaka?', 'Lima tahun (五さい).'),
        ],
    },
    culture=[
        (
            'Makna istimewa umur はたち (20 tahun)',
            'Di Jepang, usia 20 tahun (*はたち*) secara tradisi dirayakan sebagai gerbang kedewasaan dengan upacara '
            'khusus di bulan Januari (*一月*), saat anak muda mengenakan pakaian tradisional bersama teman sekolahnya.',
        ),
        (
            'Pola minggu, bulan, dan tahun',
            'Perhatikan awalan yang seragam: せんしゅう dan せんげつ untuk yang lalu, こんしゅう dan こんげつ untuk sekarang, '
            'serta らいしゅう, らいげつ, dan らいねん untuk berikutnya.',
        ),
    ],
    final=[
        read('たんじょうびは十月です'),
        read('子どもは五さいです'),
        write('Tulis: "Ulang tahun saya bulan Maret."', 'たんじょうびは三月です'),
        kanji_write(('いちがつ', '一月'), ('いちねん', '一年'), ('にち', '日')),
    ],
    can=[
        'menyebut nama bulan dengan angka + 月 dan bertanya 何月ですか',
        'membedakan kata waktu minggu, bulan, dan tahun (せんしゅう、こんしゅう、らいしゅう)',
        'menanyakan dan menyebut umur dengan なんさいですか, 〜さい, dan はたち',
        'membaca dan menulis kanji 日 月 年',
    ],
    minutes=40,
)
