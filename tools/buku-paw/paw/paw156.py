from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-156',
    series='Nagoya · Tahap 6 · Menara TV',
    goals=[
        'menyatakan kecocokan alami sesuatu bagi kelompok tertentu memakai Nむき',
        'mendefinisikan istilah atau mengungkapkan rasa tak menyangka dengan 〜とは',
        'mengenal kosakata dunia siaran, panggung, dan rute jalan kaki',
        'membaca dan menulis 5 kanji N3: 放 舞 師 徒 鳴',
    ],
    warmup=[
        fill('王様にしても、ルールは守るべきです', 'にしても', lead='Lengkapi:', hint='biarpun'),
        fill('番組に出演するにしろしないにしろ、れんらくをください', '出演', lead='Lengkapi:', hint='tampil'),
        fill('大人にしろ子供にしろ、チケットが必要です', 'チケット', lead='Lengkapi:', hint='tiket'),
    ],
    vocab=[
        ('Dunia siaran dan panggung', ['housou', 'butai', 'kane-bell', 'narasu', 'senkyo', 'touhyou', 'borantia', 'katsudou']),
        ('Wisata dan reaksi', ['toho', 'odorokimashita', 'jiken', 'keisatsu', 'ou']),
    ],
    trace=['butai', 'toho'],
    spell=['housou', 'narasu'],
    patterns=[
        Pattern(
            'muki',
            'Nむき: cocok / pas untuk N',
            'N (kelompok pengguna) + むきです',
            examples=['このコースは徒歩の観光客むきです'],
            body='Gunakan *Nむき* untuk menilai bahwa sifat suatu tempat, rute, atau benda secara alami *cocok* bagi kelompok N ("rute ini cocok untuk turis pejalan kaki").',
            tips=[
                'Bedakan N向け (むけ, sengaja dibuat atau dirancang khusus untuk target N, misalnya acara TV atau buku) dengan Nむき (sifatnya secara alami cocok atau sesuai untuk N).',
            ],
            exercise=[
                fill('このコースは徒歩の観光客むきです', 'むき', hint='cocok untuk'),
                order('このコースは徒歩の観光客むきです', ['このコースは', '徒歩の', '観光客むき', 'です']),
                write('Tulis: "Rute ini cocok untuk turis yang jalan kaki."', 'このコースは徒歩の観光客むきです'),
            ],
        ),
        Pattern(
            'to-wa',
            'Nとは: definisi resmi / rasa tak menyangka',
            'N + とは + definisi · V(biasa) + とは、+ rasa kaget',
            examples=['放送とは、テレビやラジオで伝えることです', '君が番組に出演するとは、おどろきました'],
            body='Pola *とは* punya dua peran penting di N3: (1) versi lebih ringkas dan resmi dari *というのは* untuk mendefinisikan istilah (*放送とは...*), dan (2) di belakang klausa kejadian untuk menyatakan rasa kaget tak menyangka (*出演するとは、おどろきました*).',
            tips=[
                'Lihat konteks kalimatnya: jika diikuti penjelasan 〜ことです artinya definisi; jika diikuti おどろきました artinya "tak disangka!".',
            ],
            exercise=[
                fill('君が番組に出演するとは、おどろきました', 'とは', hint='tak disangka'),
                order('放送とは、テレビやラジオで伝えることです', ['放送とは、', 'テレビやラジオで', '伝える', 'ことです']),
                write('Tulis: "Panggung adalah tempat orang yang tampil berdiri."', '舞台とは、出演する人が立つ所のことです'),
            ],
        ),
    ],
    kanji_words={
        '放': [('放送', 'ほうそう', 'siaran')],
        '舞': [('舞台', 'ぶたい', 'panggung')],
        '師': [('教師', 'きょうし', 'guru')],
        '徒': [('徒歩', 'とほ', 'jalan kaki')],
        '鳴': [('鳴らす', 'ならす', 'membunyikan')],
    },
    dialog={
        'title': 'Kejutan di acara siaran Menara TV',
        'intro': 'Rina kaget melihat teman sekantornya muncul di acara televisi lokal dari kawasan Menara TV Nagoya.',
        'lines': [
            ('Rina', '君が番組に出演するとは、おどろきました'),
            ('Kenji', '放送とは、テレビやラジオで伝えることです'),
            ('Rina', '大人にしろ子供にしろ、チケットが必要です'),
            ('Kenji', 'このコースは徒歩の観光客むきです'),
        ],
        'questions': [
            ask('Apa yang membuat Rina sangat terkejut?', 'Ia tidak menyangka Kenji tampil di acara TV (君が番組に出演するとは).'),
            ask('Rute wisata yang dibahas Kenji cocok untuk siapa?', 'Cocok untuk wisatawan yang berjalan kaki (徒歩の観光客むき).'),
        ],
    },
    culture=[
        (
            'Kawasan Sakae yang ramah 徒歩 di Nagoya',
            'Di sekitar Menara TV Nagoya di Sakae, taman kota Hisaya Odori membentang lurus dengan kafe, toko, dan ruang terbuka hijau yang sangat nyaman dijelajahi dengan 徒歩 (jalan kaki).',
        ),
        (
            'Televisi lokal dan budaya hiburan Nagoya',
            'Nagoya memiliki stasiun 放送 lokal aktif yang sering meliput langsung kafe sarapan, kuliner unik, dan acara panggung di sekitar Sakae serta Osu.',
        ),
    ],
    final=[
        read('このコースは徒歩の観光客むきです'),
        read('君が番組に出演するとは、おどろきました'),
        write('Tulis: "Siaran adalah menyampaikan lewat TV atau radio."', '放送とは、テレビやラジオで伝えることです'),
        kanji_write(('ほうそう', '放送'), ('ぶたい', '舞台'), ('きょうし', '教師'), ('とほ', '徒歩'), ('ならす', '鳴らす')),
    ],
    can=[
        'menyatakan kecocokan sesuatu bagi suatu kelompok memakai Nむき',
        'memakai とは baik untuk definisi resmi maupun rasa tak menyangka',
        'membaca dan menulis kanji 放 舞 師 徒 鳴',
    ],
)
