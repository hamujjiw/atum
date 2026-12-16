from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-120',
    series='Osaka · Tahap 12 · Pamit dari Osaka',
    goals=[
        'menambahkan kelebihan atau kekurangan yang searah memakai 〜うえに',
        'menyatakan tekad kuat karena suatu hal sudah dilakukan dengan V(た)からには',
        'mengenal kosakata perpisahan dan pesona kota Osaka',
        'membaca dan menulis 5 kanji N3: 緒 草 暮 慣 泳',
    ],
    warmup=[
        fill('外国人にしては、日本語が上手です', 'にしては', lead='Lengkapi:', hint='untuk ukuran'),
        fill('たとえおおさかをはなれても、忘れません', 'たとえ', lead='Lengkapi:', hint='sekalipun'),
        fill('冬にしては、あたたかいです', 'あたたかい', lead='Lengkapi:', hint='hangat'),
    ],
    vocab=[
        ('Pesona kota Osaka', ['koutsuu', 'ninjou', 'koseiteki', 'manzoku', 'antei', 'kachi']),
        ('Tekad di tahap akhir', ['kimeta', 'saigo', 'yaru-v', 'jikkou', 'jitsugen', 'shinpo']),
    ],
    trace=['koutsuu', 'ninjou'],
    spell=['saigo', 'koseiteki'],
    patterns=[
        Pattern(
            'ueni',
            '〜うえに: selain itu juga / ditambah lagi',
            'V(biasa) / いA / なA + な / N + の + うえに',
            examples=['おおさかはこうつうが便利なうえに、食べ物が安いです', 'この町の人は親切なうえに、面白いです'],
            body='Gunakan *〜うえに* untuk menumpuk dua penilaian yang *searah* (sama-sama positif atau sama-sama negatif). Contohnya: "praktis, ditambah lagi murah" atau "baik hati, ditambah lagi lucu".',
            tips=[
                'Jangan gabungkan hal positif dan negatif dengan うえに (✗{安いうえにまずい}); kedua sisi harus searah.',
            ],
            exercise=[
                fill('この町の人は親切なうえに、面白いです', 'うえに', hint='ditambah lagi'),
                order('おおさかはこうつうが便利なうえに、食べ物が安いです', ['おおさかは', 'こうつうが便利な', 'うえに、', '食べ物が安いです']),
                write('Tulis: "Osaka penuh kehangatan hati, ditambah lagi ramai."', 'おおさかはにんじょうがあるうえに、にぎやかです'),
            ],
        ),
        Pattern(
            'karaniwa',
            'V(た)からには: karena sudah ..., maka harus ...',
            'V(た / kamus) + からには + tekad / kewajiban',
            examples=['おおさかに来たからには、必ずたこやきを食べます', 'やくそくしたからには、守るべきです', '決めたからには、最後までやるつもりです'],
            body='Pola *〜からには* menyatakan tekad, keinginan kuat, atau kewajiban moral yang muncul karena langkah pertama sudah terjadi ("karena sudah memutuskan, harus dijalankan sampai akhir").',
            tips=[
                'Klausa belakang selalu berupa tekad, saran, atau kewajiban (たい, べき, つもり), bukan sekadar fakta cuaca atau kejadian acak.',
            ],
            exercise=[
                fill('決めたからには、最後までやるつもりです', 'からには', hint='karena sudah'),
                order('やくそくしたからには、守るべきです', ['やくそくした', 'からには、', '守る', 'べきです']),
                write('Tulis: "Karena sudah datang ke Osaka, saya pasti makan takoyaki."', 'おおさかに来たからには、必ずたこやきを食べます'),
            ],
        ),
    ],
    kanji_words={
        '緒': [('一緒', 'いっしょ', 'bersama')],
        '草': [('草取り', 'くさとり', 'mencabut rumput')],
        '暮': [('一人暮らし', 'ひとりぐらし', 'hidup sendiri')],
        '慣': [('慣れる', 'なれる', 'terbiasa')],
        '泳': [('泳ぐ', 'およぐ', 'berenang')],
    },
    dialog={
        'title': 'Pamit dari Osaka menuju Kyoto',
        'intro': 'Di hari terakhirnya di Osaka, Rina berpamitan kepada Tanaka dan Yuki sebelum melanjutkan perjalanan ke Kyoto.',
        'lines': [
            ('Rina', 'おおさかはこうつうが便利なうえに、食べ物が安いです'),
            ('Tanaka', 'この町の人は親切なうえに、面白いです'),
            ('Yuki', 'おおさかに来たからには、必ずたこやきを食べます'),
            ('Rina', '決めたからには、最後までやるつもりです'),
            ('Tanaka', 'やくそくしたからには、守るべきです'),
        ],
        'questions': [
            ask('Dua hal positif apa yang disukai Rina dari kota Osaka?', 'Transportasinya praktis (こうつうが便利) dan makanannya murah (食べ物が安い).'),
            ask('Apa tekad Rina sebelum meninggalkan Osaka?', 'Karena sudah memutuskan, ia berniat melakukannya sampai akhir (最後までやるつもりです).'),
        ],
    },
    culture=[
        (
            'Kehangatan にんじょう khas Osaka',
            'Salah satu hal yang paling dirindukan pendatang setelah meninggalkan Osaka adalah にんじょう (kehangatan hati warganya)—dari pemilik kedai yang ramah mengajak ngobrol sampai tetangga yang cepat membantu.',
        ),
        (
            'Dari Osaka ke Kyoto hanya setengah jam kereta',
            'Jaringan こうつう Kansai sangat rapat: dari Stasiun Osaka atau Umeda, kereta ekspres langsung membawa penumpang ke pusat Kyoto dalam waktu sekitar 30 hingga 45 menit.',
        ),
    ],
    final=[
        read('おおさかはこうつうが便利なうえに、食べ物が安いです'),
        read('決めたからには、最後までやるつもりです'),
        write('Tulis: "Karena sudah datang ke Jepang, saya belajar bahasa Jepang."', 'にほんに来たからには、日本語を勉強します'),
        kanji_write(('いっしょ', '一緒'), ('くさとり', '草取り'), ('ひとりぐらし', '一人暮らし'), ('なれる', '慣れる'), ('およぐ', '泳ぐ')),
    ],
    can=[
        'menambahkan hal searah memakai 〜うえに',
        'menyatakan tekad kuat setelah memutuskan sesuatu memakai V(た)からには',
        'membaca dan menulis kanji 緒 草 暮 慣 泳',
    ],
)
