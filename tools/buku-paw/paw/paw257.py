from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-257',
    series='Sendai · Tahap 9 · Pustaka & Media',
    goals=[
        'menegaskan penyangkalan kuat ("sama sekali tidak / takkan pernah") memakai けっして〜ない',
        'mengungkapkan kenyataan yang berbalik di luar dugaan memakai 〜とおもいきや',
        'mengenal kosakata kerajinan kayu kokeshi serta ruang baca dan terbitan pustaka',
        'membaca dan menulis 5 kanji N2: 埋 挿 添 宛 籍',
    ],
    warmup=[
        fill('どうせ外は雨なので、貼り紙は中にします', 'どうせ', lead='Lengkapi:', hint='toh'),
        fill('せっかく貼り紙をつくったのに、風でとびました', 'せっかく', lead='Lengkapi:', hint='padahal susah-susah'),
        fill('せっかく添え書きをかいたのに、手紙をだせませんでした', 'のに', lead='Lengkapi:', hint='padahal ... malah'),
    ],
    vocab=[
        ('Kriya dan kokeshi', ['kokeshi', 'chiyogami', 'kazaritsuke', 'mokkou', 'shiage', 'tesagyou']),
        ('Pustaka dan surat', ['etsuran', 'etsuranshitsu', 'ichiran', 'gekkanshi', 'shoseki', 'zaiseki', 'atena']),
    ],
    trace=['kokeshi', 'shiage'],
    spell=['shoseki', 'ichiran'],
    patterns=[
        Pattern(
            'kesshite-nai',
            'けっして〜ない: sama sekali tidak / takkan pernah',
            '決して + bentuk negatif (〜ません / 〜ではありません)',
            examples=['このこけしの思い出は決してわすれません', '手作業の努力は決してむだではありません'],
            body='Kata *けっして* (kanji: *決して*) wajib berpasangan dengan *bentuk sangkal* untuk menegaskan penyangkalan atau janji dengan sangat kuat: *"sama sekali tidak"* atau *"takkan pernah"*. Nadanya tulus, tegas, dan sedikit resmi.',
            tips=[
                'Selalu pastikan akhir kalimat berbentuk negatif seperti わすれません, ではありません, atau いそぎません.',
                'Cocok dipakai untuk janji, prinsip kerja perajin, atau meyakinkan lawan bicara tentang suatu hal.',
            ],
            exercise=[
                fill('このこけしの思い出は決してわすれません', '決して', hint='takkan pernah'),
                order('手作業の努力は決してむだではありません', ['手作業の努力は', '決して', 'むだではありません']),
                write('Tulis: "Usaha pengerjaan tangan tidak pernah sia-sia."', '手作業の努力は決してむだではありません'),
            ],
        ),
        Pattern(
            'to-omoikiya',
            '〜とおもいきや: dikira ..., ternyata malah ...',
            'Bentuk biasa (V / いA / なA・Nだ) + とおもいきや、 + fakta mengejutkan',
            examples=['閲覧室は静かだとおもいきや、人が多いです', '古い書籍だとおもいきや、新しい月刊誌でした'],
            body='Pola *とおもいきや* mengungkapkan *rasa terkejut ringan* saat dugaan awal ternyata *berbalik di luar perkiraan*. Pola ini sering muncul dalam cerita, catatan perjalanan, atau obrolan untuk membangun kejutan kecil.',
            tips=[
                'Setelah kata benda atau kata sifat な, sertakan だ sebelum とおもいきや (静かだとおもいきや, 書籍だとおもいきや).',
                'Bagian belakang selalu menyajikan kenyataan yang bertolak belakang dengan perkiraan di depan.',
            ],
            exercise=[
                fill('閲覧室は静かだとおもいきや、人が多いです', 'とおもいきや', hint='dikira ... ternyata'),
                order('古い書籍だとおもいきや、新しい月刊誌でした', ['古い書籍だ', 'とおもいきや、', '新しい月刊誌', 'でした']),
                write('Tulis: "Dikira buku lama, ternyata majalah bulanan baru."', '古い書籍だとおもいきや、新しい月刊誌でした'),
            ],
        ),
    ],
    kanji_words={
        '埋': [('埋める', 'うめる', 'mengubur, menimbun')],
        '挿': [('挿絵', 'さしえ', 'gambar ilustrasi')],
        '添': [('添える', 'そえる', 'menyertakan')],
        '宛': [('宛名', 'あてな', 'nama penerima')],
        '籍': [('書籍', 'しょせき', 'terbitan buku')],
    },
    dialog={
        'title': 'Dari lokakarya kokeshi ke ruang baca',
        'intro': 'Setelah mencoba melukis boneka kayu kokeshi, Rina mampir ke perpustakaan kota bersama Tanaka dan bercerita tentang ketelitian perajin serta kejutan di ruang baca.',
        'lines': [
            ('Rina', 'このこけしの思い出は決してわすれません'),
            ('Tanaka', '木工の仕上げでは決していそぎません'),
            ('Rina', '手作業の努力は決してむだではありません'),
            ('Tanaka', '閲覧室は静かだとおもいきや、人が多いです'),
            ('Rina', '古い書籍だとおもいきや、新しい月刊誌でした'),
        ],
        'questions': [
            ask('Apa prinsip yang dipegang perajin saat tahap akhir kerajinan kayu?', 'Mereka tidak pernah tergesa-gesa (木工の仕上げでは決していそぎません).'),
            ask('Kejutan apa yang ditemui Tanaka di ruang baca?', 'Dikira ruang baca sepi, ternyata banyak orang (閲覧室は静かだとおもいきや、人が多いです).'),
        ],
    },
    culture=[
        (
            'Boneka kayu kokeshi khas Tohoku',
            'Boneka kayu *kokeshi* tanpa tangan dan kaki lahir di kota-kota *onsen* Tohoku sebagai mainan sekaligus cenderamata. Prefektur Miyagi terkenal dengan gaya Naruko (kepalanya berbunyi saat diputar) dan gaya Sakunami yang ramping.',
        ),
        (
            'Sendai Mediatheque, pustaka berdinding kaca',
            'Di tepi Jozenji-dori berdiri Sendai Mediatheque, perpustakaan dan pusat seni ikonik rancangan arsitek Toyo Ito. Dinding kacanya memantulkan rimbun pohon zelkova, dengan ruang baca terbuka yang selalu ramai pelajar dan warga.',
        ),
    ],
    final=[
        read('木工の仕上げでは決していそぎません'),
        read('図書館はあいているとおもいきや、今日は休みでした'),
        write('Tulis: "Kenangan boneka kokeshi ini takkan saya lupakan."', 'このこけしの思い出は決してわすれません'),
        kanji_write(('うめる', '埋める'), ('さしえ', '挿絵'), ('そえる', '添える'), ('あてな', '宛名'), ('しょせき', '書籍')),
    ],
    can=[
        'menegaskan penyangkalan kuat memakai けっして〜ない',
        'mengungkapkan kenyataan yang berbalik dari dugaan memakai 〜とおもいきや',
        'membaca dan menulis kanji 埋 挿 添 宛 籍',
    ],
)
