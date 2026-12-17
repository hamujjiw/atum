from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-180',
    series='Shizuoka · Tahap 6 · Pesisir Izu',
    goals=[
        'menyatakan hal yang berlaku pada kedua sisi berlawanan memakai 〜につけ〜につけ',
        'mengungkapkan keadaan khusus saat mencapai musim atau tahap tertentu dengan Nともなると',
        'mengenal kosakata garis pantai, tebing terjal, daratan, dan tepi laut Izu',
        'membaca dan menulis 5 kanji N2: 崖 洞 陸 隅 央',
    ],
    warmup=[
        fill('落ち葉をみつつ、公園をあるきます', 'つつ', lead='Lengkapi:', hint='sambil (resmi)'),
        fill('岩と崖をこえてどうくつにつきました', 'をこえて', lead='Lengkapi:', hint='melewati'),
        fill('国をこえていずへ観光客が来ます', 'をこえて', lead='Lengkapi:', hint='melampaui'),
    ],
    vocab=[
        ('Daratan, teluk, dan pulau', ['rikuchi', 'jouriku', 'tairiku', 'irie', 'miho', 'ritou', 'katasumi']),
        ('Garis pantai, tebing, dan ombak', ['kaigansen', 'dangai', 'aranami', 'umibe', 'ganseki', 'kaikyou']),
    ],
    trace=['kaigansen', 'rikuchi'],
    spell=['aranami', 'katasumi'],
    patterns=[
        Pattern(
            'ni-tsuke',
            '〜につけ〜につけ: baik ... maupun ...',
            'A + につけ + B + につけ + reaksi / keadaan sama',
            examples=['うれしいにつけ悲しいにつけ、海を見ます', '雨につけ風につけ、海岸線はかわります'],
            body='Pola berpasangan *〜につけ〜につけ* berarti "baik saat A maupun saat B" atau "ketika A maupun B". Umumnya *A* dan *B* adalah pasangan makna berlawanan (*うれしい / 悲しい*, *良い / 悪い*, *雨 / 風*) yang memicu reaksi atau akibat serupa.',
            tips=[
                'Bentuk ini bisa ditempelkan langsung pada kata sifat い (うれしいにつけ), kata benda (雨につけ), atau bentuk kamus kata kerja.',
                'Sering dipakai untuk perasaan yang selalu muncul atau kebiasaan saat menghadapi dua sisi keadaan hidup.',
            ],
            exercise=[
                fill('うれしいにつけ悲しいにつけ、海を見ます', 'につけ', lead='Lengkapi:', hint='baik saat (pertama)'),
                order('雨につけ風につけ、海岸線はかわります', ['雨につけ', '風につけ、', '海岸線は', 'かわります']),
                write('Tulis: "Saat hujan maupun berangin, garis pantai berubah."', '雨につけ風につけ、海岸線はかわります'),
            ],
        ),
        Pattern(
            'to-mo-naruto',
            'Nともなると: begitu mencapai tahap atau musim N',
            'N(musim / tingkat / skala) + ともなると',
            examples=['冬ともなると、海辺は寒いです', '夏ともなると、いずの海辺はにぎやかです'],
            body='Pola *Nともなると* digunakan saat sesuatu sudah mencapai *musim, usia, jabatan, atau skala N*, sehingga muncul suasana atau tuntutan khusus yang berbeda dari biasanya (*冬ともなると* = begitu masuk musim dingin).',
            tips=[
                'Berbeda dari *ni naru to* yang sekadar menyatakan pergantian waktu, ともなると menonjolkan nuansa "begitu sampai tahap itu, wajar jika ...".',
                'Kata benda N tidak hanya musim (夏, 冬), tetapi juga bisa berupa kedudukan tinggi atau jumlah besar.',
            ],
            exercise=[
                fill('冬ともなると、海辺は寒いです', 'ともなると', hint='begitu masuk'),
                order('夏ともなると、いずの海辺はにぎやかです', ['夏ともなると、', 'いずの', '海辺は', 'にぎやかです']),
                write('Tulis: "Begitu masuk musim panas, tepi laut Izu ramai."', '夏ともなると、いずの海辺はにぎやかです'),
            ],
        ),
    ],
    kanji_words={
        '崖': [('崖', 'がけ', 'tebing curam')],
        '洞': [('洞窟', 'どうくつ', 'gua, rongga batu')],
        '陸': [('陸地', 'りくち', 'daratan')],
        '隅': [('片隅', 'かたすみ', 'sudut, pojok')],
        '央': [('中央', 'ちゅうおう', 'pusat, tengah')],
    },
    dialog={
        'title': 'Garis pantai Izu sepanjang musim',
        'intro': 'Sambil duduk memandang deburan ombak di tepi Semenanjung Izu, Rina dan Tanaka mengobrol tentang kebiasaan memandang laut dan wajah pantai Izu di tiap musim.',
        'lines': [
            ('Rina', 'うれしいにつけ悲しいにつけ、海を見ます'),
            ('Tanaka', '良いにつけ悪いにつけ、かぞくにはなします'),
            ('Rina', '雨につけ風につけ、海岸線はかわります'),
            ('Tanaka', '冬ともなると、あらなみがつよくなります'),
            ('Rina', '夏ともなると、いずの海辺はにぎやかです'),
        ],
        'questions': [
            ask('Apa yang selalu dilakukan Rina saat senang maupun sedih?', 'Ia memandang laut (うれしいにつけ悲しいにつけ、海を見ます).'),
            ask('Bagaimana kondisi ombak begitu memasuki musim dingin?', 'Ombak besar semakin kuat (冬ともなると、あらなみがつよくなります).'),
        ],
    },
    culture=[
        (
            'Garis pantai Jogasaki dan lanskap Izu',
            'Di sisi timur Izu, pantai Jogasaki membentang dengan tebing lava hitam yang menjorok ke Samudra Pasifik. Jalur jalan kaki di sepanjang tebing menawarkan pemandangan ombak kencang saat musim dingin dan laut biru jernih saat musim panas.',
        ),
        (
            'Dua wajah Semenanjung Izu',
            'Ketika musim panas tiba, teluk-teluk kecil Izu seperti Shimoda ramai wisatawan pantai. Sebaliknya, pada musim dingin angin laut lebih dingin, tetapi udara yang kering membuat panorama laut dan langit tampak sangat bersih.',
        ),
    ],
    final=[
        read('良いにつけ悪いにつけ、かぞくにはなします'),
        read('冬ともなると、あらなみがつよくなります'),
        write('Tulis: "Begitu masuk musim dingin, tepi laut dingin."', '冬ともなると、海辺は寒いです'),
        kanji_write(('がけ', '崖'), ('りくち', '陸地'), ('ちゅうおう', '中央')),
    ],
    can=[
        'menyatakan hal yang berlaku pada kedua sisi memakai 〜につけ〜につけ',
        'mengungkapkan keadaan khusus saat mencapai musim atau tahap tertentu dengan Nともなると',
        'membaca dan menulis kanji 崖 洞 陸 隅 央',
    ],
)
