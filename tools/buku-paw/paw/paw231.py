from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-231',
    series='Tokyo · Tahap 8 · Sastra dan keseharian',
    goals=[
        'menyatakan jumlah terlalu banyak hingga tak habis dikerjakan memakai V(ます)きれない',
        'menggambarkan kesan perasaan dari tampilan luar ("tampak ...") memakai 〜げ',
        'mengenal kosakata apresiasi seni, pembacaan nyaring, dan penerbitan',
        'membaca dan menulis 5 kanji N2: 鑑 朗 翻 訳 版',
    ],
    warmup=[
        fill('一人でいると、わけもなく不安になります', 'わけもなく', lead='Lengkapi:', hint='tanpa alasan jelas'),
        fill('有名な戯曲には理解しがたいところもあります', 'がたい', lead='Lengkapi:', hint='sulit untuk'),
        fill('研究室で論文を書くのが、わけもなく楽しいです', 'わけもなく', lead='Lengkapi:', hint='tanpa alasan jelas'),
    ],
    vocab=[
        ('Apresiasi seni dan bacaan', ['kanshou', 'roudoku', 'shishuu', 'daihon', 'koten', 'byousha', 'kessaku']),
        ('Penerbitan dan terjemahan', ['honyaku', 'shuppan', 'monogatari', 'shuppansha', 'mokuji', 'genbun']),
    ],
    trace=['koten', 'mokuji'],
    spell=['daihon', 'genbun'],
    patterns=[
        Pattern(
            'kirenai',
            'V(ます)きれない: tak sanggup diselesaikan semua',
            'V(akar ます) + きれない / きれません',
            examples=['美術館の作品が多いので、一日では鑑賞しきれません', '図書館の文学の本は、全部よみきれません'],
            body='Akhiran *きれない* adalah bentuk negatif dari *kiru* ("menuntaskan sampai habis"). Setelah akar ます, artinya jumlah, ukuran, atau tingkatnya terlalu banyak sehingga tidak sanggup diselesaikan seluruhnya.',
            tips=[
                'Sering berpasangan dengan kata seperti 全部 atau 多いので untuk menegaskan jumlah yang melimpah.',
                'Dalam ragam sopan, gunakan きれません (よみきれません, 鑑賞しきれません, 朗読しきれません).',
            ],
            exercise=[
                fill('美術館の作品が多いので、一日では鑑賞しきれません', 'しきれません', hint='tak habis diapresiasi'),
                order('図書館の文学の本は、全部よみきれません', ['図書館の', '文学の本は、', '全部', 'よみきれません']),
                write('Tulis: "Buku sastra di perpustakaan tak mungkin habis dibaca semua."', '図書館の文学の本は、全部よみきれません'),
            ],
        ),
        Pattern(
            'ge',
            '〜げ: tampak / kelihatan berkesan ...',
            'いA(hapus い) / なA(akar) + げ (berlaku seperti kata sifat な)',
            examples=['物語を朗読する子供は、とてもたのしげです', '作家は心配げな顔で、翻訳の表現を見ます'],
            body='Akhiran *〜げ* menempel pada akar kata sifat perasaan untuk menggambarkan kesan batin orang lain yang tampak dari wajah, suara, atau sikapnya ("tampak ..."). Gaya bahasanya halus dan sering muncul di novel atau laporan.',
            tips=[
                'Berfungsi seperti kata sifat な: gunakan げな sebelum kata benda (残念げな声, 心配げな顔) dan げです di akhir kalimat.',
                'Biasanya dipakai untuk mengamati orang lain dari luar, bukan untuk menyebut perasaan diri sendiri secara langsung.',
            ],
            exercise=[
                fill('物語を朗読する子供は、とてもたのしげです', 'げです', hint='tampak gembira'),
                order('作家は心配げな顔で、翻訳の表現を見ます', ['作家は', '心配げな顔で、', '翻訳の表現を', '見ます']),
                write('Tulis: "Penulis melihat ungkapan terjemahan dengan wajah tampak cemas."', '作家は心配げな顔で、翻訳の表現を見ます'),
            ],
        ),
    ],
    kanji_words={
        '鑑': [('鑑賞', 'かんしょう', 'apresiasi seni')],
        '朗': [('朗読', 'ろうどく', 'pembacaan nyaring')],
        '翻': [('翻訳', 'ほんやく', 'terjemahan')],
        '訳': [('翻訳', 'ほんやく', 'terjemahan')],
        '版': [('出版', 'しゅっぱん', 'penerbitan')],
    },
    dialog={
        'title': 'Dari museum seni ke acara baca puisi',
        'intro': 'Setelah menghabiskan siang di museum seni Ueno, Rina dan Tanaka mampir ke acara pembacaan nyaring dan bincang buku terjemahan di perpustakaan kota.',
        'lines': [
            ('Tanaka', '名匠の作品は言葉で説明しがたいほどすばらしいです'),
            ('Rina', '美術館の作品が多いので、一日では鑑賞しきれません'),
            ('Tanaka', '物語を朗読する子供は、とてもたのしげです'),
            ('Rina', 'ししゅうが多いので、今日じゅうに朗読しきれません'),
            ('Tanaka', '出版がおくれたので、彼は残念げな声でした'),
        ],
        'questions': [
            ask('Mengapa karya di museum tidak habis diapresiasi dalam sehari?', 'Karena jumlah karyanya sangat banyak (美術館の作品が多いので、一日では鑑賞しきれません).'),
            ask('Mengapa suaranya terdengar penuh sesal menurut Tanaka?', 'Karena penerbitannya tertunda (出版がおくれたので、彼は残念げな声でした).'),
        ],
    },
    culture=[
        (
            'Klaster museum seni di Taman 上野',
            'Taman 上野 dikenal sebagai pusat budaya terbesar di 東京. Di satu area hijau berkumpul Museum Nasional Tokyo, Museum Seni Barat Nasional, dan Museum Seni Metropolitan, sehingga warga sering 鑑賞 seni sepanjang akhir pekan.',
        ),
        (
            'Perpustakaan Parlemen Nasional di Nagatacho',
            'Berdasarkan sistem serah simpan, setiap buku dan terbitan (出版) yang dipublikasikan di Jepang disimpan di Perpustakaan Parlemen Nasional di Tokyo. Siapa pun yang berusia dewasa dapat mendaftar untuk membaca koleksinya.',
        ),
    ],
    final=[
        read('ししゅうが多いので、今日じゅうに朗読しきれません'),
        read('出版がおくれたので、彼は残念げな声でした'),
        write('Tulis: "Anak yang membacakan kisah itu tampak sangat gembira."', '物語を朗読する子供は、とてもたのしげです'),
        kanji_write(('かんしょう', '鑑賞'), ('ろうどく', '朗読'), ('ほんやく', '翻訳'), ('しゅっぱん', '出版')),
    ],
    can=[
        'menyatakan jumlah terlalu banyak hingga tak habis dikerjakan memakai V(ます)きれない',
        'menggambarkan kesan perasaan orang lain dari luar memakai 〜げ',
        'membaca dan menulis kanji 鑑 朗 翻 訳 版',
    ],
)
