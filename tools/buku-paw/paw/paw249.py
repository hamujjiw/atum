from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-249',
    series='Sendai · Tahap 5 · Aoba & Kimono',
    goals=[
        'menyatakan latar visual foto atau latar belakang peristiwa memakai Nをはいけいに',
        'mengungkapkan sesuatu dilakukan lebih dulu sebelum N berlangsung memakai Nにさきんじて',
        'mengenal kosakata klan Date Masamune, samurai, kastil, dan perlengkapan zirah',
        'membaca dan menulis 5 kanji N2: 剣 矢 旗 陣 兵',
    ],
    warmup=[
        fill('友達は家に帰るなり、暖炉のまえにすわりました', 'なり', lead='Lengkapi:', hint='begitu ... langsung'),
        fill('歴史のじじつにそくして、刀の展示をひらきます', 'にそくして', lead='Lengkapi:', hint='berdasarkan'),
        fill('きそくにそくして、弓と矢のれんしゅうをします', 'にそくして', lead='Lengkapi:', hint='sesuai dengan'),
    ],
    vocab=[
        ('Date dan zaman Sengoku', ['date', 'masamune', 'samurai', 'joushu', 'sengoku', 'kashin']),
        ('Zirah dan lambang', ['touken', 'nihontou', 'yumiya', 'hatajirushi', 'kabuto', 'yoroi', 'mikazuki']),
    ],
    trace=['date', 'samurai'],
    spell=['touken', 'mikazuki'],
    patterns=[
        Pattern(
            'wo-haikei-ni',
            'Nをはいけいに: berlatar belakang N',
            'N (pemandangan / sebab sosial) + をはいけいに、 + kalimat utama',
            examples=['青葉山をはいけいに、まさむねの写真をとりました', 'だての歴史をはいけいに、仙台の文化はそだちました'],
            body='Pola *をはいけいに* memiliki dua fungsi: menyebut *latar belakang visual* sebuah foto atau panggung, serta menyebut *faktor sejarah atau sosial* yang mendorong terjadinya suatu tren atau peristiwa. Gayanya rapi dan banyak dipakai dalam narasi.',
            tips=[
                'Perhatikan konteks N: 青葉山 adalah latar gambar nyata, sedangkan 歴史 atau 人気 adalah faktor pendorong di balik peristiwa.',
                'Jika menjelaskan sebab sosial, をはいけいに terdengar lebih objektif dan resmi dibanding sekadar menyebut alasan biasa.',
            ],
            exercise=[
                fill('青葉山をはいけいに、まさむねの写真をとりました', 'をはいけいに', hint='berlatar belakang'),
                order('だての歴史をはいけいに、仙台の文化はそだちました', ['だての歴史', 'をはいけいに、', '仙台の文化は', 'そだちました']),
                write('Tulis: "Berlatar sejarah Date, budaya Sendai pun berkembang."', 'だての歴史をはいけいに、仙台の文化はそだちました'),
            ],
        ),
        Pattern(
            'ni-sakinjite',
            'Nにさきんじて: mendahului / lebih dulu sebelum N',
            'N (acara / kegiatan / awal) + にさきんじて、 + aksi persiapan',
            examples=['祭りの開催にさきんじて、かぶととよろいをかざります', '展示の開始にさきんじて、日本刀をていねいにみがきます'],
            body='Pola *にさきんじて* berarti *"lebih dulu sebelum N dimulai"*. Pola ini dipakai dalam situasi resmi untuk menyebut acara pembuka, persiapan penting, atau langkah pelopor yang dilakukan mendahului peristiwa utama.',
            tips=[
                'N umumnya berupa kata benda acara atau titik mula seperti 開催 ("penyelenggaraan"), 開始 ("dimulainya"), atau 出発.',
                'Nadanya jauh lebih formal daripada sekadar menyebut "sebelum"; cocok untuk pengumuman festival dan pameran.',
            ],
            exercise=[
                fill('祭りの開催にさきんじて、かぶととよろいをかざります', 'にさきんじて', hint='sebelum digelar'),
                order('展示の開始にさきんじて、日本刀をていねいにみがきます', ['展示の開始', 'にさきんじて、', '日本刀を', 'ていねいにみがきます']),
                write('Tulis: "Sebelum pameran dimulai, katana dipoles dengan teliti."', '展示の開始にさきんじて、日本刀をていねいにみがきます'),
            ],
        ),
    ],
    kanji_words={
        '剣': [('刀剣', 'とうけん', 'pedang dan bilah')],
        '矢': [('矢', 'や', 'anak panah')],
        '旗': [('旗', 'はた', 'bendera, panji')],
        '陣': [('出陣', 'しゅつじん', 'keberangkatan ke medan')],
        '兵': [('兵士', 'へいし', 'prajurit, tentara')],
    },
    dialog={
        'title': 'Mengenal warisan Date Masamune',
        'intro': 'Di halaman bukit Kastil Aoba yang menghadap pusat kota, Rina memotret patung berkuda Date Masamune sambil mendengar cerita persiapan pameran dari Tanaka.',
        'lines': [
            ('Rina', '青葉山をはいけいに、まさむねの写真をとりました'),
            ('Tanaka', 'だての歴史をはいけいに、仙台の文化はそだちました'),
            ('Rina', '刀剣の人気をはいけいに、観光客がふえています'),
            ('Tanaka', '祭りの開催にさきんじて、かぶととよろいをかざります'),
            ('Rina', '展示の開始にさきんじて、日本刀をていねいにみがきます'),
        ],
        'questions': [
            ask('Apa yang menjadi latar belakang meningkatnya jumlah wisatawan menurut Rina?', 'Kepopuleran pedang tradisional (刀剣の人気をはいけいに、観光客がふえています).'),
            ask('Persiapan apa yang dilakukan sebelum festival dan pameran dimulai?', 'Helm dan zirah dipajang sebelum festival, lalu katana dipoles dengan teliti sebelum pameran dimulai.'),
        ],
    },
    culture=[
        (
            'Date Masamune dan helm bulan sabit',
            'Date Masamune mendirikan Sendai pada tahun 1600 dan dijuluki "Naga Bermata Satu". Helm (*kabuto*) hitamnya yang berhias bulan sabit (*mikazuki*) emas asimetris menjadi simbol kebanggaan kota yang tampil di patung berkuda Kastil Aoba.',
        ),
        (
            'Mausoleum Zuihoden dan estetika Date',
            'Klan Date terkenal menyukai seni penuh warna gaya Momoyama, dikenal sebagai *Date bunka*. Kamu bisa melihatnya di Zuihoden, kompleks makam Masamune di tengah hutan cedar yang dihiasi ukiran rumit berlapis pernis dan emas.',
        ),
    ],
    final=[
        read('青葉山をはいけいに、まさむねの写真をとりました'),
        read('祭りの開催にさきんじて、かぶととよろいをかざります'),
        write('Tulis: "Berlatar kepopuleran pedang, jumlah turis meningkat."', '刀剣の人気をはいけいに、観光客がふえています'),
        kanji_write(('とうけん', '刀剣'), ('や', '矢'), ('はた', '旗'), ('しゅつじん', '出陣'), ('へいし', '兵士')),
    ],
    can=[
        'menyatakan latar visual maupun latar belakang peristiwa memakai Nをはいけいに',
        'mengungkapkan langkah yang mendahului acara resmi memakai Nにさきんじて',
        'membaca dan menulis kanji 剣 矢 旗 陣 兵',
    ],
)
