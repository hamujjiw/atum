from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-85',
    series='Kobe · Tahap 7 · Balai warga',
    goals=[
        'menyampaikan pandangan atau julukan yang umum dikatakan orang banyak dengan 〜と言われています',
        'meneruskan isi pengumuman atau kabar yang diterima memakai 〜ということです',
        'mengenal kosakata balai warga (こうみんかん), papan pengumuman (けいじばん), dan pendaftaran acara',
        'membaca dan menulis 4 kanji: 明 集 建 公',
    ],
    warmup=[
        fill('急に雨がふりだしました', 'ふりだしました', lead='Lengkapi:', hint='tiba-tiba turun'),
        fill('だんだん寒くなってきました', 'なってきました', lead='Lengkapi:', hint='makin dingin'),
        order('急に空がくらくなってきました', ['急に', '空', 'が', 'くらく', 'なってきました']),
    ],
    vocab=[
        ('Balai warga dan kegiatan', ['kouminkan', 'keijiban', 'oshirase', 'juumin', 'atsumaru-v', 'sanka-suru']),
        ('Info dan pendaftaran', ['iwareteimasu', 'toiukotodesu', 'muryou', 'moushikomi', 'shimekiri']),
    ],
    trace=['kouminkan', 'shimekiri'],
    spell=['keijiban', 'muryou', 'moushikomi'],
    patterns=[
        Pattern(
            'to-iwarete-iru',
            '〜と言われています: hal yang umum dikatakan orang banyak',
            'kalimat bentuk biasa + と + 言われています ("disebut / konon dikatakan bahwa ...")',
            examples=[
                'この公園のさくらはきれいだと言われています',
                'このこうみんかんは町でいちばんふるい建物だと言われています',
            ],
            body='Pola *〜と言われています* (bentuk pasif sedang dari 言う) dipakai untuk menyampaikan fakta populer, '
                 'julukan, atau pendapat umum masyarakat — bukan sekadar pendapat pribadi (*きれいだと言われています*, '
                 '*ふるい建物だと言われています*). Di belakang kata benda dan kata sifat な, pakai *だ*.',
            tips=[
                'Jangan lupakan だ sebelum と言われています untuk kata benda dan kata sifat な: きれいだと言われています, bukan ✗{きれいと言われています}.',
                'Pola ini sangat sering muncul saat memperkenalkan keistimewaan kota, makanan khas, atau bangunan bersejarah.',
            ],
            exercise=[
                fill('この公園のさくらはきれいだと言われています', 'と言われています', hint='disebut / dikatakan'),
                order('この公園のさくらはきれいだと言われています', ['この', '公園', 'の', 'さくら', 'は', 'きれい', 'だと', '言われています']),
                write('Tulis: "Festival di pelabuhan disebut ramai."', '港の祭りはにぎやかだと言われています'),
            ],
        ),
        Pattern(
            'to-iu-koto',
            '〜ということです: menyampaikan isi pengumuman atau kabar',
            'kalimat bentuk biasa + ということです ("katanya / isinya adalah ...")',
            examples=[
                '土曜日にこうみんかんでかいぎがあるということです',
                '祭りはむりょうだということです',
            ],
            body='Pola *〜ということです* berfungsi seperti 〜そうです ("katanya"), tetapi terdengar sedikit lebih '
                 '*rapi dan jelas*, sangat pas saat meneruskan isi pengumuman di papan, rapat warga, atau berita resmi '
                 '(*かいぎがあるということです*, *むりょうだということです*).',
            tips=[
                'Sama seperti と言われています, kata benda dan kata sifat な memakai だ sebelum ということです: 祭りはむりょうだということです.',
                'Gunakan pola ini saat merangkum isi けいじばん atau おしらせ kepada teman atau keluarga.',
            ],
            exercise=[
                fill('祭りはむりょうだということです', 'だということです', hint='katanya gratis'),
                order('もうしこみのしめきりは金曜日だということです', ['もうしこみ', 'の', 'しめきり', 'は', '金曜日', 'だ', 'ということです']),
                write('Tulis: "Katanya acara melihat sakura hari Minggu batal."', '日曜日の花見は中止だということです'),
            ],
        ),
    ],
    kanji_words={
        '明': [('明日', 'あした', 'besok'), ('説明', 'せつめい', 'penjelasan')],
        '集': [('集まる', 'あつまる', 'berkumpul'), ('集める', 'あつめる', 'mengumpulkan')],
        '建': [('建物', 'たてもの', 'gedung, bangunan')],
        '公': [('公園', 'こうえん', 'taman kota')],
    },
    dialog={
        'title': 'Membaca pengumuman di balai warga Kobe',
        'intro': 'Rina dan Tanaka mampir ke papan pengumuman balai warga dekat apartemen untuk mengecek acara akhir pekan.',
        'lines': [
            ('Tanaka', 'このこうみんかんは町でいちばんふるい建物だと言われています'),
            ('Rina', 'この公園のさくらはきれいだと言われています'),
            ('Tanaka', '土曜日にこうみんかんでかいぎがあるということです'),
            ('Rina', '祭りはむりょうだということです'),
        ],
        'questions': [
            ask('Apa julukan balai warga yang mereka kunjungi?', 'Gedung paling tua di kota ini (町でいちばんふるい建物だと言われています).'),
            ask('Apa dua informasi yang mereka baca dari pengumuman?', 'Hari Sabtu ada rapat di balai warga dan festivalnya gratis (むりょう).'),
        ],
    },
    culture=[
        (
            'こうみんかん (balai warga) pusat komunitas Jepang',
            'Di hampir setiap distrik di Kobe terdapat こうみんかん tempat じゅうみん (warga) berkumpul untuk rapat, '
            'festival lokal, hingga kelas bahasa Jepang sukarela yang biayanya むりょう (gratis) atau sangat terjangkau.',
        ),
        (
            'Memperhatikan もうしこみ dan しめきり di けいじばん',
            'Papan pengumuman (けいじばん) di depan balai warga dan apartemen sering mencantumkan jadwal acara lengkap '
            'dengan cara もうしこみ (pendaftaran) serta しめきり (tenggat waktu) yang ditepati secara disiplin.',
        ),
    ],
    final=[
        read('この公園のさくらはきれいだと言われています'),
        read('土曜日にこうみんかんでかいぎがあるということです'),
        write('Tulis: "Katanya batas pendaftarannya hari Jumat."', 'もうしこみのしめきりは金曜日だということです'),
        kanji_write(('あした', '明日'), ('あつまる', '集まる'), ('たてもの', '建物'), ('こうえん', '公園')),
    ],
    can=[
        'menyampaikan hal yang umum dikatakan orang banyak memakai 〜と言われています',
        'meneruskan isi pengumuman atau kabar dengan 〜ということです',
        'membaca dan menulis kanji 明 集 建 公',
    ],
)
