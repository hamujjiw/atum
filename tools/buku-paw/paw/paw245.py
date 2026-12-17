from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-245',
    series='Sendai · Tahap 3 · Teluk Matsushima',
    goals=[
        'menarik kesimpulan logis dari ucapan atau kenyataan sebelumnya memakai 〜ということは',
        'menyatakan tetap maju tanpa gentar menghadapi rintangan memakai Nをものともせず',
        'mengenal kosakata arang, potongan bumbu, serta laut dan teluk Matsushima',
        'membaca dan menulis 5 kanji N2: 盆 厚 薄 浪 浅',
    ],
    warmup=[
        fill('牛たんは仙台の有名な食べ物といってもいいです', 'といってもいい', lead='Lengkapi:', hint='boleh dibilang'),
        fill('厚切りの牛肉はやわらかいといってもいいです', 'といってもいい', lead='Lengkapi:', hint='boleh dibilang'),
        fill('ずんだは甘いというか、爽やかな味です', 'というか', lead='Lengkapi:', hint='atau tepatnya'),
    ],
    vocab=[
        ('Arang dan rasa', ['mokutan', 'danro', 'asazuke', 'usugiri', 'usuaji', 'atsumi']),
        ('Laut Matsushima', ['matsushima', 'harou', 'asai', 'kaitei', 'takaramono', 'shinju', 'mezurashii']),
    ],
    trace=['mokutan', 'matsushima'],
    spell=['asai', 'shinju'],
    patterns=[
        Pattern(
            'to-iu-koto-wa',
            '〜ということは: artinya / berarti ...',
            'Bentuk biasa A + ということは、 + kesimpulan B',
            examples=['木炭をつかうということは、香りがよくなるのですね', '暖炉に火があるということは、今日は寒いですね'],
            body='Pola *ということは* mengulang atau merangkum fakta A lalu *menarik kesimpulan logis* B ("artinya ..."). Di akhir kalimat, pola ini sering berpasangan dengan *ことです* untuk menjelaskan makna atau *のですね* untuk memastikan pemahaman.',
            tips=[
                'Cocok dipakai untuk mengecek apakah kesimpulanmu dari ucapan lawan bicara sudah benar.',
                'Perhatikan pola penutupnya: jika subjeknya berupa definisi (薄味にするということは), akhiran ことです membuat kalimat rapi.',
            ],
            exercise=[
                fill('木炭をつかうということは、香りがよくなるのですね', 'ということは', hint='artinya / berarti'),
                order('暖炉に火があるということは、今日は寒いですね', ['暖炉に', '火がある', 'ということは、', '今日は寒いですね']),
                write('Tulis: "Ada api di perapian berarti hari ini terasa dingin."', '暖炉に火があるということは、今日は寒いですね'),
            ],
        ),
        Pattern(
            'wo-monotomosezu',
            'Nをものともせず: tanpa gentar menghadapi N',
            'N (rintangan berat / bahaya) + をものともせず + aksi berani',
            examples=['波浪をものともせず、船は松島へすすみます', '嵐をものともせず、古い木は島にたっています'],
            body='Pola *をものともせず* menggambarkan seseorang atau sesuatu yang *tetap maju tanpa gentar* meski menghadapi rintangan besar seperti ombak tinggi, badai, atau angin kencang. Nadanya tegas, heroik, dan biasa muncul dalam laporan atau narasi.',
            tips=[
                'N di depan をものともせず harus berupa kesulitan atau ancaman berat (波浪, 嵐, 強い風), bukan hal sepele.',
                'Hindari memakai pola ini untuk menyombongkan usaha sendiri; gunakan untuk menggambarkan pihak lain atau alam.',
            ],
            exercise=[
                fill('波浪をものともせず、船は松島へすすみます', 'をものともせず', hint='tanpa gentar'),
                order('嵐をものともせず、古い木は島にたっています', ['嵐を', 'ものともせず、', '古い木は', '島にたっています']),
                write('Tulis: "Tanpa gentar badai, pohon tua berdiri di pulau itu."', '嵐をものともせず、古い木は島にたっています'),
            ],
        ),
    ],
    kanji_words={
        '盆': [('茶盆', 'ちゃぼん', 'nampan saji teh')],
        '厚': [('厚切り', 'あつぎり', 'potongan tebal')],
        '薄': [('薄い', 'うすい', 'tipis, ringan (rasa)')],
        '浪': [('波浪', 'はろう', 'gelombang laut besar')],
        '浅': [('浅い', 'あさい', 'dangkal')],
    },
    dialog={
        'title': 'Menuju pelabuhan Matsushima',
        'intro': 'Sebelum naik kapal menuju Teluk Matsushima, Rina dan Tanaka menghangatkan diri di dekat perapian kedai sambil mengamati cuaca laut di luar jendela.',
        'lines': [
            ('Rina', '暖炉に火があるということは、今日は寒いですね'),
            ('Tanaka', '薄味にするということは、ざいりょうの味をいかすことです'),
            ('Rina', '木炭をつかうということは、香りがよくなるのですね'),
            ('Tanaka', '波浪をものともせず、船は松島へすすみます'),
            ('Rina', '強い風をものともせず、鳥は海をとびます'),
        ],
        'questions': [
            ask('Apa tujuan memakai bumbu ringan menurut Tanaka?', 'Untuk menonjolkan rasa asli bahan makanan (薄味にするということは、ざいりょうの味をいかすことです).'),
            ask('Apa yang dilakukan kapal dan burung meski cuaca laut berangin dan berombak?', 'Kapal tetap melaju ke Matsushima tanpa gentar ombak besar, dan burung tetap terbang menerjang angin kencang.'),
        ],
    },
    culture=[
        (
            'Hangatnya robata dan aroma arang kayu',
            'Di wilayah utara seperti Tohoku, teknik memanggang di atas bara arang kayu (*mokutan*) dekat perapian (*robata*) bukan hanya memberi aroma asap yang harum, tetapi juga menjaga ruang kedai tetap hangat sepanjang musim dingin.',
        ),
        (
            'Asazuke dan filosofi bumbu ringan',
            'Dalam masakan Jepang, *asazuke* (acar sayur yang direndam singkat) dan *usuaji* (bumbu ringan) bertujuan menjaga kesegaran dan rasa alami bahan. Rasa gurih lembutnya menjadi penyeimbang ideal setelah menyantap panggangan arang.',
        ),
    ],
    final=[
        read('薄味にするということは、ざいりょうの味をいかすことです'),
        read('波浪をものともせず、船は松島へすすみます'),
        write('Tulis: "Tanpa gentar angin kencang, burung terbang di laut."', '強い風をものともせず、鳥は海をとびます'),
        kanji_write(('ちゃぼん', '茶盆'), ('あつぎり', '厚切り'), ('うすい', '薄い'), ('はろう', '波浪'), ('あさい', '浅い')),
    ],
    can=[
        'menarik kesimpulan logis dari fakta sebelumnya memakai 〜ということは',
        'menggambarkan ketangguhan menghadapi rintangan memakai Nをものともせず',
        'membaca dan menulis kanji 盆 厚 薄 浪 浅',
    ],
)
