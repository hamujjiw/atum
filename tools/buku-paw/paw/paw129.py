from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-129',
    series='Kyoto · Tahap 5 · Daun merah',
    goals=[
        'menyatakan perantara atau media mendapatkan sesuatu memakai Nをとおして',
        'menyatakan pengulangan di setiap satuan waktu/tempat dengan Nごとに',
        'mengenal kosakata hasil ujian, internet, dan pergantian musim',
        'membaca dan menulis 5 kanji N3: 寄 果 竹 池 宅',
    ],
    warmup=[
        fill('長い間にわたってこの祭りが開かれています', 'にわたって', lead='Lengkapi:', hint='selama'),
        fill('かもがわにそって歩きます', 'にそって', lead='Lengkapi:', hint='menyusuri'),
        fill('道にそって小さい店がならんでいます', '小さい店', lead='Lengkapi:', hint='toko kecil'),
    ],
    vocab=[
        ('Media dan hasil', ['intaanetto', 'kekka', 'gakki', 'eizou', 'onsei', 'bunpou', 'goi']),
        ('Waktu dan perubahan', ['sanjuppun', 'kawaru', 'bamen', 'danraku', 'tan-i', 'shusseki']),
    ],
    trace=['kekka', 'kawaru'],
    spell=['intaanetto', 'sanjuppun'],
    patterns=[
        Pattern(
            'wo-tooshite',
            'Nをとおして: melalui / lewat perantara N',
            'N (orang / media / pengalaman) + をとおして',
            examples=['友達をとおして大家さんを知っています', 'アルバイトをとおしていろいろな経験をしました'],
            body='Gunakan *Nをとおして* untuk menyebut perantara, baik orang, media (*インターネット*), maupun kegiatan (*アルバイト*), yang membuat kamu mengenal atau memperoleh sesuatu.',
            tips=[
                'Partikel di depan とおして adalah を (友達をとおして, アルバイトをとおして), dan bisa juga berarti "sepanjang suatu rentang waktu".',
            ],
            exercise=[
                fill('友達をとおして大家さんを知っています', 'をとおして', hint='melalui'),
                order('アルバイトをとおしていろいろな経験をしました', ['アルバイトを', 'とおして', 'いろいろな', '経験をしました']),
                write('Tulis: "Saya belajar bahasa melalui internet."', 'インターネットをとおして言葉を勉強します'),
            ],
        ),
        Pattern(
            'goto-ni',
            'Nごとに: setiap N',
            'N (waktu / tempat / satuan) + ごとに',
            examples=['季節ごとに川の色が変わります', '30分ごとにバスが来ます'],
            body='Pakai *Nごとに* untuk kejadian yang berulang teratur pada tiap satuan (*30分ごとに*, *駅ごとに*) atau berubah berbeda-beda di tiap kategori (*季節ごとに* = setiap musim).',
            tips=[
                'Bedakan 一日おきに (selang sehari / dua hari sekali) dengan ごとに (setiap satuan tanpa melompati, seperti 駅ごとに = di setiap stasiun).',
            ],
            exercise=[
                fill('季節ごとに川の色が変わります', 'ごとに', hint='setiap'),
                order('30分ごとにバスが来ます', ['30分', 'ごとに', 'バスが', '来ます']),
                write('Tulis: "Keretanya berhenti di setiap stasiun."', '駅ごとに電車が止まります'),
            ],
        ),
    ],
    kanji_words={
        '寄': [('寄り道', 'よりみち', 'mampir di jalan')],
        '果': [('けっ果', 'けっか', 'hasil')],
        '竹': [('竹', 'たけ', 'bambu')],
        '池': [('池', 'いけ', 'kolam, telaga')],
        '宅': [('宅配便', 'たくはいびん', 'paket kiriman kurir')],
    },
    dialog={
        'title': 'Cerita kerja sambilan dan empat musim Kyoto',
        'intro': 'Sambil menunggu bus di dekat Sungai Kamo, Rina dan Kenji mengobrol tentang cara kenal pemilik rumah dan perubahan musim di Kyoto.',
        'lines': [
            ('Rina', '友達をとおして大家さんを知っています'),
            ('Kenji', 'アルバイトをとおしていろいろな経験をしました'),
            ('Rina', 'インターネットをとおして言葉を勉強します'),
            ('Kenji', '季節ごとに川の色が変わります'),
            ('Rina', '30分ごとにバスが来ます'),
        ],
        'questions': [
            ask('Lewat siapa Rina mengenal pemilik rumahnya?', 'Melalui teman (友達をとおして).'),
            ask('Berapa menit sekali bus di halte itu datang?', 'Setiap tiga puluh menit (30分ごとに).'),
        ],
    },
    culture=[
        (
            'Wajah Kyoto yang berganti setiap 季節',
            'Daya tarik Kyoto adalah perubahan suasana tiap 季節: sakura merah muda di musim semi, hijau rimbun di musim panas, daun merah di musim gugur, dan atap kuil bersalju di musim dingin.',
        ),
        (
            'Mengenal kerabat dan pemilik rumah lewat perkenalan',
            'Di Jepang, perkenalan lewat teman atau kampus (友達をとおして) sangat membantu membangun kepercayaan awal saat mencari tempat tinggal maupun kerja sambilan.',
        ),
    ],
    final=[
        read('アルバイトをとおしていろいろな経験をしました'),
        read('季節ごとに川の色が変わります'),
        write('Tulis: "Bus datang setiap tiga puluh menit."', '30分ごとにバスが来ます'),
        kanji_write(('よりみち', '寄り道'), ('くだもの', '果物'), ('たけ', '竹'), ('いけ', '池'), ('たくはいびん', '宅配便')),
    ],
    can=[
        'menyebut perantara atau media memakai Nをとおして',
        'menyatakan pengulangan di tiap satuan memakai Nごとに',
        'membaca dan menulis kanji 寄 果 竹 池 宅',
    ],
)
