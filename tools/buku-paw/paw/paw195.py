from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-195',
    series='Yokohama · Tahap 2 · Pecinan dan Gudang Bata',
    goals=[
        'menyatakan "bukan hanya ..., melainkan juga ..." dengan penekanan memakai Nはもとより',
        'memuji hasil yang pantas sesuai reputasi atau usaha dengan 〜だけあって',
        'mengenal kosakata memasak, rasa, dan suasana kedai di Pecinan',
        'membaca dan menulis 5 kanji N2: 香 蒸 焼 辛 皿',
    ],
    warmup=[
        fill('開国にさきだって、横浜で議論がはじまりました', 'にさきだって', lead='Lengkapi:', hint='menjelang'),
        fill('中華街は天気をとわず観光客が多いです', 'をとわず', lead='Lengkapi:', hint='tanpa memandang'),
        fill('横浜の中華街はようびをとわずにぎやかです', 'をとわず', lead='Lengkapi:', hint='tanpa memandang'),
    ],
    vocab=[
        ('Memasak dan rasa', ['shokuzai', 'kaori', 'musu', 'yaku', 'futtou', 'yuge', 'shiokarai']),
        ('Kedai dan menikmati', ['honba', 'ryouriya', 'chouri', 'bunryou', 'ajiwau', 'gaishoku']),
    ],
    trace=['kaori', 'yuge'],
    spell=['musu', 'honba'],
    patterns=[
        Pattern(
            'wa-motoyori',
            'Nはもとより: bukan hanya ... (sudah tentu)',
            'N1 + はもとより、N2 + も / まで + pernyataan',
            examples=['中華街では、香りはもとより食べ物の品質もすばらしいです', '辛い食べ物はもとより、肉まんもおいしいです'],
            body='Pola *はもとより* berarti "N1 tentu saja sudah pasti, bahkan N2 juga". Ragam ini lebih resmi dan tegas dibandingkan pola biasa, cocok saat memaparkan keunggulan berlapis dari suatu tempat, layanan, atau hidangan.',
            tips=[
                'Bagian belakang hampir selalu memakai partikel も atau ばかりか untuk menekankan cakupan yang lebih luas.',
                'Letakkan hal yang paling wajar di depan はもとより, lalu taruh hal tambahan yang ingin ditonjolkan di belakang.',
            ],
            exercise=[
                fill('中華街では、香りはもとより食べ物の品質もすばらしいです', 'はもとより', hint='bukan hanya'),
                order('辛い食べ物はもとより、肉まんもおいしいです', ['辛い食べ物は', 'もとより、', '肉まんも', 'おいしいです']),
                write('Tulis: "Bukan hanya makanan pedas, bakpao juga enak."', '辛い食べ物はもとより、肉まんもおいしいです'),
            ],
        ),
        Pattern(
            'dake-atte',
            '〜だけあって: pantas saja / sesuai reputasi',
            'V(biasa) / いA / なAな / N + だけあって + pujian',
            examples=['中華街で有名な料理屋だけあって、調理がていねいです', '本場の料理屋だけあって、香りがすばらしいです'],
            body='Gunakan *だけあって* untuk mengungkapkan kekaguman bahwa mutu sesuatu benar-benar sepadan dengan reputasi, status, atau kerja kerasnya. Nuansa yang muncul hampir selalu positif dan bernada memuji.',
            tips=[
                'Setelah kata benda langsung tempel だけあって tanpa の (misalnya 本場の料理屋だけあって, bukan ✗{料理屋のだけあって}).',
                'Pola ini dipakai untuk hasil positif; untuk sebab yang memicu perasaan kuat atau akibat negatif, pakai pola lain.',
            ],
            exercise=[
                fill('中華街で有名な料理屋だけあって、調理がていねいです', 'だけあって', hint='sesuai reputasi'),
                order('本場の料理屋だけあって、香りがすばらしいです', ['本場の', '料理屋', 'だけあって、', '香りが', 'すばらしいです']),
                write('Tulis: "Sesuai reputasi kedai asli, aromanya luar biasa."', '本場の料理屋だけあって、香りがすばらしいです'),
            ],
        ),
    ],
    kanji_words={
        '香': [('香り', 'かおり', 'aroma, wangi')],
        '蒸': [('蒸す', 'むす', 'mengukus')],
        '焼': [('焼く', 'やく', 'memanggang, membakar')],
        '辛': [('辛い', 'からい', 'pedas')],
        '皿': [('皿', 'さら', 'piring')],
    },
    dialog={
        'title': 'Mencicipi hidangan autentik Chukagai',
        'intro': 'Uap kukusan dan wangi rempah memenuhi gang Pecinan. Rina dan Tanaka mampir ke kedai terkenal untuk menikmati makanan pedas dan bakpao.',
        'lines': [
            ('Rina', '横浜の中華街はようびをとわずにぎやかです'),
            ('Tanaka', '中華街では、香りはもとより食べ物の品質もすばらしいです'),
            ('Rina', 'しょくざいはもとより、蒸すか焼くかも大切です'),
            ('Tanaka', '本場の料理屋だけあって、香りがすばらしいです'),
            ('Rina', '辛い食べ物はもとより、肉まんもおいしいです'),
        ],
        'questions': [
            ask('Selain bahan masakan, apa lagi yang dianggap penting oleh Rina?', 'Cara mengukus atau memanggangnya (蒸すか焼くか).'),
            ask('Mengapa Tanaka memuji aroma masakan di kedai itu?', 'Karena kedainya autentik (本場の料理屋だけあって).'),
        ],
    },
    culture=[
        (
            'Sepuluh gerbang warna-warni di Chukagai',
            'Pecinan Yokohama dikelilingi sepuluh gerbang tradisional yang dirancang mengikuti prinsip feng shui. Setiap arah mata angin punya warna simbolis, seperti biru di timur dan merah di selatan.',
        ),
        (
            'Budaya tabearuki dan ragam rasa Tiongkok',
            'Di 中華街 terdapat ratusan kedai dari berbagai tradisi kuliner seperti Kanton, Sichuan, dan Shanghai. Wisatawan juga senang berjalan santai sambil menyantap jajanan hangat yang baru selesai dikukus.',
        ),
    ],
    final=[
        read('しょくざいはもとより、蒸すか焼くかも大切です'),
        read('中華街で有名な料理屋だけあって、調理がていねいです'),
        write('Tulis: "Sesuai reputasi kedai asli, aromanya luar biasa."', '本場の料理屋だけあって、香りがすばらしいです'),
        kanji_write(('かおり', '香り'), ('むす', '蒸す'), ('やく', '焼く'), ('からい', '辛い'), ('さら', '皿')),
    ],
    can=[
        'menyatakan keunggulan berlapis ("bukan hanya ...") memakai Nはもとより',
        'memuji sesuatu yang sesuai reputasi atau usaha memakai 〜だけあって',
        'membaca dan menulis kanji 香 蒸 焼 辛 皿',
    ],
)
