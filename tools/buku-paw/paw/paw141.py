from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-141',
    series='Kyoto · Tahap 11 · Perasaan',
    goals=[
        'mengesampingkan satu hal dulu untuk menyoroti poin utama memakai Nはともかく',
        'mengungkapkan rasa kaget, tak menyangka, atau meremehkan dengan 〜なんて',
        'mengenal kosakata iklan, penilaian barang, dan kepercayaan lokal',
        'membaca dan menulis 5 kanji N3: 商 告 構 飛 機',
    ],
    warmup=[
        fill('祖父の家は庭もあれば車もあります', 'もあれば', lead='Lengkapi:', hint='ada ... juga'),
        fill('これは子ども向けの本です', '向け', lead='Lengkapi:', hint='khusus untuk'),
        fill('市場には観光客むけの商品が多いです', '商品', lead='Lengkapi:', hint='barang dagangan'),
    ],
    vocab=[
        ('Belanja dan iklan', ['koukoku', 'kekkou', 'setsuyaku', 'muda', 'shouhi', 'kekkyoku']),
        ('Kepercayaan', ['kamisama', 'mottainai', 'tsui', 'kakei', 'kanpeki', 'sokkuri']),
    ],
    trace=['koukoku'],
    spell=['kekkou', 'kamisama'],
    patterns=[
        Pattern(
            'wa-tomokaku',
            'Nはともかく: soal N nanti dulu, yang penting ...',
            'N + はともかく + hal yang lebih disoroti',
            examples=['値段はともかくデザインが良いです', '味はともかく店はきれいです'],
            body='Gunakan *Nはともかく* saat kamu ingin menyisihkan penilaian terhadap N terlebih dulu agar pendengar fokus pada poin utama di belakang ("soal harga nanti dulu, desainnya bagus").',
            tips=[
                'Sering kali N di depan はともかく sebenarnya agak kurang memuaskan atau belum pasti, tetapi hal di belakang jauh lebih menonjol.',
            ],
            exercise=[
                fill('値段はともかくデザインが良いです', 'はともかく', hint='soal ... nanti dulu'),
                order('味はともかく店はきれいです', ['味は', 'ともかく', '店は', 'きれいです']),
                write('Tulis: "Soal iklan nanti dulu, barangnya lumayan bagus."', '広告はともかく商品はけっこう良いです'),
            ],
        ),
        Pattern(
            'nante',
            'Nなんて／〜なんて: masa sih ... / sampai-sampai ... (kaget)',
            'N / bentuk biasa + なんて + reaksi kaget / kesan',
            examples=['これが安いなんてびっくりしました', 'ねこが神様なんて面白いです'],
            body='Partikel *なんて* adalah versi ekspresif percakapan untuk menunjukkan rasa terkejut, tak percaya, atau kagum atas suatu fakta ("masa sih ini murah, saya kaget!", "kucing jadi dewa, unik juga!").',
            tips=[
                'Kata benda dan kata sifat な langsung menempel tanpa だ sebelum なんて (ねこが神様なんて), atau boleh memakai だなんて untuk menegaskan.',
            ],
            exercise=[
                fill('これが安いなんてびっくりしました', 'なんて', hint='masa sih / sampai'),
                order('ねこが神様なんて面白いです', ['ねこが', '神様なんて', '面白いです']),
                write('Tulis: "Masa sih toko ini populer, saya kaget."', 'この店が人気だなんてびっくりしました'),
            ],
        ),
    ],
    kanji_words={
        '商': [('商品', 'しょうひん', 'barang dagangan')],
        '告': [('広告', 'こうこく', 'iklan')],
        '構': [('けっ構', 'けっこう', 'lumayan, cukup')],
        '飛': [('飛行機', 'ひこうき', 'pesawat')],
        '機': [('飛行機', 'ひこうき', 'pesawat')],
    },
    dialog={
        'title': 'Memilih oleh-oleh di Pasar Nishiki',
        'intro': 'Kenji dan Rina melihat-lihat toko suvenir unik di dekat Pasar Nishiki sambil membandingkan harga, desain, dan patung kucing.',
        'lines': [
            ('Kenji', '市場には観光客むけの商品が多いです'),
            ('Rina', '値段はともかくデザインが良いです'),
            ('Kenji', '広告はともかく商品はけっこう良いです'),
            ('Rina', 'これが安いなんてびっくりしました'),
            ('Kenji', 'ねこが神様なんて面白いです'),
        ],
        'questions': [
            ask('Apa perbedaan fokus Rina dan Kenji soal barang di toko itu?', 'Rina menyoroti desainnya yang bagus, sedangkan Kenji menyoroti barangnya yang lumayan bagus.'),
            ask('Hal unik apa yang membuat Kenji terkesan lucu?', 'Kucing dianggap sebagai dewa (ねこが神様なんて面白いです).'),
        ],
    },
    culture=[
        (
            'Kucing keberuntungan dan kuil kecil di Kyoto',
            'Di toko-toko tua Kyoto sering terpajang Maneki-neko (patung kucing melambai) pengundang rezeki, dan bahkan ada kuil kecil bernuansa kucing yang disukai wisatawan karena keunikannya.',
        ),
        (
            'Makna dua sisi kata けっこう',
            'Kata けっこう bisa berarti "lumayan / cukup bagus" (商品はけっこう良いです), tetapi saat menolak tawaran di toko dengan sopan (mengucapkan けっこう + です), artinya berubah menjadi "cukup, terima kasih (tidak usah)".',
        ),
    ],
    final=[
        read('値段はともかくデザインが良いです'),
        read('ねこが神様なんて面白いです'),
        write('Tulis: "Masa sih ini murah, saya kaget."', 'これが安いなんてびっくりしました'),
        kanji_write(('しょうひん', '商品'), ('こうこく', '広告'), ('かまいません', '構いません'), ('ひこうき', '飛行機'), ('ひこうき', '飛行機')),
    ],
    can=[
        'mengesampingkan satu aspek dulu untuk menyoroti hal lain memakai Nはともかく',
        'mengungkapkan rasa terkejut atau tak menyangka memakai 〜なんて',
        'membaca dan menulis kanji 商 告 構 飛 機',
    ],
)
