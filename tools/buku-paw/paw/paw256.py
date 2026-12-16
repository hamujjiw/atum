from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-256',
    series='Sendai · Tahap 8 · Standar & Festival',
    goals=[
        'menyatakan nada pasrah atau realistis bahwa hasilnya sama saja memakai どうせ〜',
        'mengungkapkan rasa sayang atau kecewa karena usaha tak terbayar memakai せっかく〜のに',
        'mengenal kosakata membungkus, menempel poster, ilustrasi, dan catatan pelengkap',
        'membaca dan menulis 5 kanji N2: 囲 包 貼 磨 掘',
    ],
    warmup=[
        fill('はたして試験に合格できるでしょうか', 'はたして', lead='Lengkapi:', hint='apakah benar-benar'),
        fill('辞典がいかに便利かよくわかりました', 'いかに', lead='Lengkapi:', hint='betapa'),
        fill('毎日の努力がいかに大切かわかります', 'いかに', lead='Lengkapi:', hint='betapa'),
    ],
    vocab=[
        ('Bungkus dan kerja tangan', ['kakomu', 'kakoi', 'tsutsumigami', 'migakiageru', 'horu', 'umeru', 'umaru']),
        ('Poster dan catatan', ['harigami', 'haritsukeru', 'sashie', 'sashikomu', 'soeru', 'soegaki']),
    ],
    trace=['kakomu', 'harigami'],
    spell=['sashie', 'soeru'],
    patterns=[
        Pattern(
            'douse',
            'どうせ〜: toh / bagaimanapun juga ...',
            'どうせ + alasan (ので) / pengandaian (なら) + keputusan',
            examples=['どうせ外は雨なので、貼り紙は中にします', 'どうせ包み紙をつかうなら、きれいな色にします'],
            body='Kata *どうせ* bernada *pasrah atau realistis*: *"toh akhirnya sama saja ..."*. Saat dipasangkan dengan *なら* ("kalau toh ..."), polanya justru berguna untuk memilih opsi terbaik sekalian, misalnya memilih warna kertas bungkus yang indah.',
            tips=[
                'どうせ〜ので dipakai untuk menerima kenyataan lalu menyesuaikan rencana (どうせ外は雨なので).',
                'どうせ〜なら bernuansa positif-praktis: "kalau toh harus dilakukan, sekalian pilih yang bagus".',
            ],
            exercise=[
                fill('どうせ外は雨なので、貼り紙は中にします', 'どうせ', hint='toh'),
                order('どうせ包み紙をつかうなら、きれいな色にします', ['どうせ', '包み紙を', 'つかうなら、', 'きれいな色にします']),
                write('Tulis: "Kalau toh pakai kertas bungkus, pilih warna indah."', 'どうせ包み紙をつかうなら、きれいな色にします'),
            ],
        ),
        Pattern(
            'sekkaku',
            'せっかく〜のに: padahal susah-susah ..., malah ...',
            'せっかく + bentuk biasa + のに、 + hasil mengecewakan',
            examples=['せっかく貼り紙をつくったのに、風でとびました', 'せっかく挿絵をかいたのに、家にわすれました'],
            body='Pola *せっかく〜のに* menyampaikan *rasa sayang atau kecewa* karena usaha, waktu, atau kesempatan langka yang sudah dicurahkan ternyata berakhir sia-sia atau tidak berjalan sesuai harapan. Nadanya sangat alami dalam percakapan sehari-hari.',
            tips=[
                'Bagian depan memuat usaha bernilai atau peluang bagus (つくった, かいた), bukan hal buruk.',
                'Bagian sesudah のに memuat hasil yang berlawanan dan mengecewakan seperti とびました atau わすれました.',
            ],
            exercise=[
                fill('せっかく貼り紙をつくったのに、風でとびました', 'のに', hint='padahal ... malah'),
                order('せっかく挿絵をかいたのに、家にわすれました', ['せっかく', '挿絵を', 'かいたのに、', '家にわすれました']),
                write('Tulis: "Padahal sudah gambar ilustrasi, lupa di rumah."', 'せっかく挿絵をかいたのに、家にわすれました'),
            ],
        ),
    ],
    kanji_words={
        '囲': [('囲む', 'かこむ', 'mengelilingi')],
        '包': [('包み紙', 'つつみがみ', 'kertas pembungkus')],
        '貼': [('貼り紙', 'はりがみ', 'poster tempel')],
        '磨': [('磨き上げる', 'みがきあげる', 'memoles hingga kilap')],
        '掘': [('掘る', 'ほる', 'menggali')],
    },
    dialog={
        'title': 'Menyiapkan poster dan bungkus acara',
        'intro': 'Menjelang acara komunitas di Sendai, Rina dan Tanaka menyiapkan poster, ilustrasi, serta kertas pembungkus suvenir sambil menghadapi hujan di luar ruangan.',
        'lines': [
            ('Tanaka', 'どうせ外は雨なので、貼り紙は中にします'),
            ('Rina', 'せっかく貼り紙をつくったのに、風でとびました'),
            ('Tanaka', 'どうせ包み紙をつかうなら、きれいな色にします'),
            ('Rina', 'せっかく挿絵をかいたのに、家にわすれました'),
            ('Tanaka', 'どうせ明日も忙しいので、今日やりましょう'),
        ],
        'questions': [
            ask('Mengapa poster akhirnya dipasang di dalam ruangan?', 'Karena di luar sedang hujan (どうせ外は雨なので、貼り紙は中にします).'),
            ask('Dua kendala apa yang dialami Rina saat persiapan?', 'Poster yang sudah dibuat terbang tertiup angin, dan ilustrasi yang sudah digambar tertinggal di rumah.'),
        ],
    },
    culture=[
        (
            'Estetika kertas bungkus di Jepang',
            'Dalam budaya memberi hadiah di Jepang, cara membungkus (*tsutsumigami*) sama pentingnya dengan isinya. Toko oleh-oleh Sendai biasanya menanyakan apakah barang untuk pribadi atau hadiah, lalu melipat kertas rapi sebagai tanda hormat.',
        ),
        (
            'Soegaki, catatan hangat pelengkap kiriman',
            'Saat mengirim bingkisan atau dokumen, orang Jepang sering menyelipkan *soegaki* — selembar kartu kecil berisi beberapa kalimat ucapan terima kasih atau perhatian terhadap musim. Sentuhan sederhana ini membuat kiriman terasa lebih akrab.',
        ),
    ],
    final=[
        read('どうせ明日も忙しいので、今日やりましょう'),
        read('せっかく添え書きをかいたのに、手紙をだせませんでした'),
        write('Tulis: "Toh di luar hujan, poster kita pasang di dalam."', 'どうせ外は雨なので、貼り紙は中にします'),
        kanji_write(('かこむ', '囲む'), ('つつみがみ', '包み紙'), ('はりがみ', '貼り紙'), ('みがきあげる', '磨き上げる'), ('ほる', '掘る')),
    ],
    can=[
        'menyatakan sikap pasrah atau realistis memakai どうせ〜',
        'mengungkapkan rasa sayang karena usaha tak terbayar memakai せっかく〜のに',
        'membaca dan menulis kanji 囲 包 貼 磨 掘',
    ],
)
