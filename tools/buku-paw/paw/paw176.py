from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-176',
    series='Shizuoka · Tahap 4 · Shimizu & Kuliner',
    goals=[
        'mengesampingkan satu hal untuk menyoroti hal lain memakai Nならともかく',
        'menyatakan cakupan yang meluas dan tidak berhenti di N dengan Nにとどまらず',
        'mengenal kosakata olahan ikan pasar, kesegaran bahan, dan pertanian desa',
        'membaca dan menulis 5 kanji N2: 塩 缶 煮 農 畑',
    ],
    warmup=[
        fill('鮮魚をぬきにしては市場はかたれません', 'をぬきにしては', lead='Lengkapi:', hint='tanpa ...'),
        fill('旬の魚をぬきにしては料理はつくれません', 'をぬきにしては', lead='Lengkapi:', hint='tanpa ...'),
        fill('昼といわず夜といわず船が港につきます', 'といわず', lead='Lengkapi:', hint='tak kenal (pertama)'),
    ],
    vocab=[
        ('Olahan ikan dan kesegaran', ['kanzume', 'nimono', 'himono', 'sashimi', 'shioyaki', 'sendo']),
        ('Pertanian dan hasil bumi', ['nouka', 'hatake', 'ine', 'shuukaku', 'nouson', 'nousanbutsu']),
    ],
    trace=['kanzume', 'shuukaku'],
    spell=['nimono', 'sendo'],
    patterns=[
        Pattern(
            'nara-tomokaku',
            'Nならともかく: N lain soal, yang ini ...',
            'N + ならともかく + hal yang lebih penting',
            examples=['かんづめならともかく、さしみは今日たべます', 'ひものならともかく、鮮魚は鮮度が大切です'],
            body='Pola *Nならともかく* berarti "kalau N sih lain soal / masih bisa dimaklumi, tetapi ..." untuk mengesampingkan *N* dan memusatkan perhatian pada hal di belakangnya. Sangat berguna saat membandingkan dua hal dengan perlakuan berbeda.',
            tips=[
                'N sebelum ならともかく dianggap lebih ringan, tahan lama, atau bisa ditunda; bagian sesudah koma membawa poin utama atau syarat ketat.',
                'Tidak perlu menambahkan だ sebelum ならともかく; langsung tempelkan pada kata benda (かんづめならともかく, 煮物ならともかく).',
            ],
            exercise=[
                fill('かんづめならともかく、さしみは今日たべます', 'ならともかく', hint='lain soal'),
                order('ひものならともかく、鮮魚は鮮度が大切です', ['ひもの', 'ならともかく、', '鮮魚は', '鮮度が大切です']),
                write('Tulis: "Ikan kering lain soal, kesegaran ikan penting."', 'ひものならともかく、鮮魚は鮮度が大切です'),
            ],
        ),
        Pattern(
            'ni-todomarazu',
            'Nにとどまらず: tidak hanya terbatas pada N',
            'N + にとどまらず + cakupan lebih luas',
            examples=['静岡はお茶にとどまらず米もつくります', '静岡はにほんにとどまらず世界で有名です'],
            body='Pola *Nにとどまらず* menyatakan bahwa suatu hal *tidak berhenti* pada *N* saja, melainkan meluas ke cakupan yang lebih besar ("tak hanya di Jepang, juga di dunia"). Kalimat sesudahnya sering memakai partikel *も* untuk menambah unsur lain.',
            tips=[
                'にとどまらず berarti harfiah "tidak berhenti di". Jadi urutan yang wajar adalah dari lingkup kecil ke besar (ちいき → 町, にほん → 世界).',
                'Nuansanya lebih formal dan kuat dibanding *dake de naku*, sering dijumpai di artikel berita, buku panduan, dan presentasi.',
            ],
            exercise=[
                fill('静岡はお茶にとどまらず米もつくります', 'にとどまらず', hint='tak terbatas pada'),
                order('静岡はにほんにとどまらず世界で有名です', ['静岡は', 'にほん', 'にとどまらず', '世界で有名です']),
                write('Tulis: "Shizuoka tak hanya dikenal di Jepang, juga dunia."', '静岡はにほんにとどまらず世界で有名です'),
            ],
        ),
    ],
    kanji_words={
        '塩': [('塩', 'しお', 'garam')],
        '缶': [('缶', 'かん', 'kaleng')],
        '煮': [('煮る', 'にる', 'merebus dengan bumbu')],
        '農': [('農家', 'のうか', 'petani, keluarga tani')],
        '畑': [('畑', 'はたけ', 'ladang, kebun')],
    },
    dialog={
        'title': 'Belanja bahan makan dari laut dan desa',
        'intro': 'Selesai dari pasar ikan, Rina dan Tanaka membeli lauk olahan dan beras lokal Shizuoka sambil membahas cara menyimpan makanan segar.',
        'lines': [
            ('Rina', 'かんづめならともかく、さしみは今日たべます'),
            ('Tanaka', 'ひものならともかく、鮮魚は鮮度が大切です'),
            ('Rina', '煮物ならともかく、しおやきはすぐできます'),
            ('Tanaka', '静岡はお茶にとどまらず米もつくります'),
            ('Rina', 'この米はちいきにとどまらず町にもとどきます'),
        ],
        'questions': [
            ask('Apa yang harus dimakan hari ini menurut Rina?', 'Sashimi harus dimakan hari ini (かんづめならともかく、さしみは今日たべます).'),
            ask('Selain teh, apa lagi yang dihasilkan Shizuoka menurut Tanaka?', 'Shizuoka juga menghasilkan beras (静岡はお茶にとどまらず米もつくります).'),
        ],
    },
    culture=[
        (
            'Shizuoka, pionir industri makanan kaleng',
            'Karena pasokan tuna dari Pelabuhan Shimizu melimpah, Shimizu berkembang menjadi pusat produksi ikan tuna kaleng (*tsuna-kan*) di Jepang sejak abad ke-20. Hingga kini, banyak merek makanan kaleng terkenal berasal dari Shizuoka.',
        ),
        (
            'Lumbung pangan beragam antara laut dan gunung',
            'Dengan iklim hangat, air jernih dari pegunungan, dan pesisir panjang, Shizuoka dikenal sebagai "etalase bahan pangan Jepang". Hasil buminya mencakup teh, beras, ikan kering (*himono*), melon, stroberi, hingga wasabi.',
        ),
    ],
    final=[
        read('煮物ならともかく、しおやきはすぐできます'),
        read('この米はちいきにとどまらず町にもとどきます'),
        write('Tulis: "Shizuoka tak hanya menanam teh, juga beras."', '静岡はお茶にとどまらず米もつくります'),
        kanji_write(('しお', '塩'), ('かん', '缶'), ('にる', '煮る'), ('のうか', '農家'), ('はたけ', '畑')),
    ],
    can=[
        'mengesampingkan satu hal untuk menyoroti hal utama memakai Nならともかく',
        'menyatakan cakupan yang meluas dengan Nにとどまらず',
        'membaca dan menulis kanji 塩 缶 煮 農 畑',
    ],
)
