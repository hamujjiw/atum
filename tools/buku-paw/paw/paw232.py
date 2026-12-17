from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-232',
    series='Tokyo · Tahap 8 · Sastra dan keseharian',
    goals=[
        'menggambarkan sesuatu yang sekujur permukaannya berlumuran memakai Nまみれ',
        'menggambarkan keadaan yang semuanya serba satu hal memakai Nづくめ',
        'mengenal kosakata pekerjaan rumah tangga, cucian, dan perawatan keluarga',
        'membaca dan menulis 5 kanji N2: 濯 児 介 拭 鍋',
    ],
    warmup=[
        fill('図書館の文学の本は、全部よみきれません', 'きれません', lead='Lengkapi:', hint='tak habis dibaca'),
        fill('物語を朗読する子供は、とてもたのしげです', 'げです', lead='Lengkapi:', hint='tampak gembira'),
        fill('作家は心配げな顔で、翻訳の表現を見ます', 'げな', lead='Lengkapi:', hint='tampak cemas'),
    ],
    vocab=[
        ('Kebersihan dan pekerjaan rumah', ['sentakumono', 'fukitoru', 'yogore', 'zoukin', 'senzai', 'shiboru', 'shokki']),
        ('Keluarga dan perawatan', ['ikuji', 'kaigo', 'hokori', 'hoikuen', 'kanbyou', 'shuunou']),
    ],
    trace=['ikuji', 'kaigo'],
    spell=['hokori', 'shiboru'],
    patterns=[
        Pattern(
            'mamire',
            'Nまみれ: penuh berlumuran N',
            'N(lumpur, keringat, debu, dll.) + まみれ',
            examples=['子供がどろまみれで公園から帰ります', 'どろまみれの靴と洗濯物を洗います'],
            body='Akhiran *まみれ* menempel langsung pada kata benda cair, serbuk, atau kotoran untuk menggambarkan benda atau tubuh yang sekujur permukaannya penuh berlumuran zat itu (misalnya lumpur atau keringat). Nuansanya selalu kotor atau kurang nyaman.',
            tips=[
                'Gunakan の sebelum kata benda (どろまみれの靴) dan で untuk menerangkan keadaan saat beraksi (どろまみれで).',
                'Jangan dipakai untuk hal abstrak atau benda bersih yang menempel manis; fokusnya pada sesuatu yang melumuri permukaan.',
            ],
            exercise=[
                fill('子供がどろまみれで公園から帰ります', 'まみれで', hint='berlumuran'),
                order('どろまみれの靴と洗濯物を洗います', ['どろまみれの', '靴と', '洗濯物を', '洗います']),
                write('Tulis: "Saya mencuci sepatu dan cucian yang berlumuran lumpur."', 'どろまみれの靴と洗濯物を洗います'),
            ],
        ),
        Pattern(
            'zukume',
            'Nづくめ: semuanya serba N',
            'N + づくめ (berlaku seperti kata benda)',
            examples=['今日は良いことづくめで、とてもうれしいです', '今週は介護づくめで、とても忙しいです'],
            body='Akhiran *づくめ* menggambarkan situasi, pakaian, atau rentang waktu yang isinya semuanya serba N tanpa terkecuali. Polanya dapat bernuansa gembira (良いことづくめ) maupun melelahkan (仕事づくめ, 介護づくめ).',
            tips=[
                'N menempel langsung tanpa partikel, dan dapat diikuti で di tengah kalimat atau です di akhir kalimat.',
                'Cocok untuk merangkum jadwal padat atau rangkaian kejadian serupa selama sehari, seminggu, atau lebih.',
            ],
            exercise=[
                fill('今日は良いことづくめで、とてもうれしいです', 'づくめで', hint='serba hal baik'),
                order('今週は介護づくめで、とても忙しいです', ['今週は', '介護づくめで、', 'とても', '忙しいです']),
                write('Tulis: "Minggu ini serba urusan perawatan lansia, sibuk sekali."', '今週は介護づくめで、とても忙しいです'),
            ],
        ),
    ],
    kanji_words={
        '濯': [('洗濯物', 'せんたくもの', 'cucian, jemuran')],
        '児': [('育児', 'いくじ', 'pengasuhan anak')],
        '介': [('介護', 'かいご', 'perawatan lansia')],
        '拭': [('拭き取る', 'ふきとる', 'mengelap bersih')],
        '鍋': [('鍋', 'なべ', 'nabe, masakan panci')],
    },
    dialog={
        'title': 'Akhir pekan mengurus rumah di Tokyo',
        'intro': 'Sambil beristirahat setelah membereskan apartemen di akhir pekan, Rina dan Tanaka saling bercerita tentang cucian, bersih-bersih kamar, dan jadwal minggu depan.',
        'lines': [
            ('Rina', '子供がどろまみれで公園から帰ります'),
            ('Tanaka', 'どろまみれの靴と洗濯物を洗います'),
            ('Rina', '部屋のよごれをぞうきんで拭き取るのは、汗まみれで大変です'),
            ('Tanaka', '来週は仕事づくめで、休む時間がありません'),
            ('Rina', '今日は良いことづくめで、とてもうれしいです'),
        ],
        'questions': [
            ask('Mengapa mengelap noda kamar dengan kain lap terasa berat bagi Rina?', 'Karena membuat penuh keringat (部屋のよごれをぞうきんで拭き取るのは、汗まみれで大変です).'),
            ask('Bagaimana jadwal Tanaka minggu depan?', 'Minggu depan serba pekerjaan sehingga tidak ada waktu beristirahat (来週は仕事づくめで、休む時間がありません).'),
        ],
    },
    culture=[
        (
            'Suasana keseharian *shitamachi* di Yanaka',
            'Di sebelah utara 上野 terdapat kawasan Yanaka yang masih mempertahankan suasana kota tua 東京. Gang sempitnya dipenuhi rumah warga, taman bermain anak, dan jalan belanja *Yanaka Ginza* tempat tetangga saling menyapa.',
        ),
        (
            'Mesin cuci koin 24 jam di permukiman Tokyo',
            'Karena banyak apartemen di 東京 punya balkon kecil, gerai cuci koin (*koin randorii*) tersebar di tiap sudut permukiman. Saat musim hujan tiba, warga membawa 洗濯物 tebal dan selimut agar cepat kering dalam sekali putar.',
        ),
    ],
    final=[
        read('部屋のよごれをぞうきんで拭き取るのは、汗まみれで大変です'),
        read('来週は仕事づくめで、休む時間がありません'),
        write('Tulis: "Anak pulang dari taman dalam keadaan berlumuran lumpur."', '子供がどろまみれで公園から帰ります'),
        kanji_write(('せんたくもの', '洗濯物'), ('いくじ', '育児'), ('かいご', '介護'), ('ふきとる', '拭き取る'), ('なべ', '鍋')),
    ],
    can=[
        'menggambarkan benda atau orang yang penuh berlumuran memakai Nまみれ',
        'menggambarkan keadaan yang semuanya serba satu hal memakai Nづくめ',
        'membaca dan menulis kanji 濯 児 介 拭 鍋',
    ],
)
