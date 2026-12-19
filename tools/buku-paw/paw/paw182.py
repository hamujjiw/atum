from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-182',
    series='Shizuoka · Tahap 7 · Onsen Atami',
    goals=[
        'menyatakan seseorang atau sesuatu punya sisi atau kecenderungan tertentu memakai 〜ところがある',
        'menegaskan suatu pekerjaan diselesaikan sampai tuntas dengan V(ます)あげる',
        'mengenal kosakata khasiat onsen, kebugaran, dan alat musik Hamamatsu',
        'membaca dan menulis 5 kanji N2: 効 快 爽 弦 笛',
    ],
    warmup=[
        fill('入浴しては水を飲みます', 'ては', lead='Lengkapi:', hint='berulang lalu'),
        fill('ろてんぶろにはいっては海を見ます', 'ては', lead='Lengkapi:', hint='berulang lalu'),
        fill('そうじやらじゅんびやらで忙しいです', 'やら', lead='Lengkapi:', hint='dan lainnya (pertama)'),
    ],
    vocab=[
        ('Khasiat onsen dan rasa segar', ['bihada', 'kounou', 'kikime', 'kaimin', 'soukai', 'sawayaka']),
        ('Nada dan alat musik Hamamatsu', ['hamamatsu', 'gen', 'fue', 'yokobue', 'kuchibue', 'hibiki', 'koukyoukyoku']),
    ],
    trace=['sawayaka', 'koukyoukyoku'],
    spell=['kounou', 'kaimin'],
    patterns=[
        Pattern(
            'tokoro-ga-aru',
            '〜ところがある: punya sisi / kecenderungan ...',
            'V / いA(biasa) · なAな + ところがある',
            examples=['彼はすこししんちょうなところがあります', 'このおんせんはすこし不便なところがあります'],
            body='Pola *ところがある* (sopan: *ところがあります*) menyatakan bahwa seseorang atau sesuatu memiliki *sisi, bagian, atau kecenderungan* tertentu. Di sini *ところ* tidak merujuk tempat fisik, melainkan aspek sifat yang diungkapkan secara halus.',
            tips=[
                'Sering dipadukan dengan すこし ("sedikit/agak") agar komentar tentang sifat orang atau tempat terdengar lembut dan sopan.',
                'Untuk kata sifat な, jangan lupa sisipkan な sebelum ところ (しんちょうなところがあります).',
            ],
            exercise=[
                fill('彼はすこししんちょうなところがあります', 'ところがあります', hint='punya sisi'),
                order('このおんせんはすこし不便なところがあります', ['このおんせんは', 'すこし不便な', 'ところがあります']),
                write('Tulis: "Onsen ini punya sisi yang agak tidak praktis."', 'このおんせんはすこし不便なところがあります'),
            ],
        ),
        Pattern(
            'ageru',
            'V(ます)あげる: menyelesaikan V sampai tuntas',
            'V(akar ます) + あげる / あげました',
            examples=['はままつで笛をつくりあげました', '皆で交響曲をつくりあげました'],
            body='Tambahkan *あげる* pada akar *ます* kata kerja untuk menyatakan bahwa suatu karya atau pekerjaan *berhasil dituntaskan sepenuhnya* dengan usaha. Contohnya *つくりあげました* ("selesai membuat") dan *うたいあげました* ("menyanyikan sampai tuntas").',
            tips=[
                'Berbeda dari 終わる yang sekadar menandai waktu selesai, あげる menekankan rasa bangga atau jerih payah menyelesaikan sesuatu.',
                'Paling cocok dengan kata kerja kreatif atau penuh proses seperti membuat (*tsukuriageru*), menulis, atau menyanyi (*utaiageru*).',
            ],
            exercise=[
                fill('はままつで笛をつくりあげました', 'あげました', hint='tuntaskan'),
                order('皆で交響曲をつくりあげました', ['皆で', '交響曲を', 'つくりあげました']),
                write('Tulis: "Kami bersama menuntaskan sebuah simfoni."', '皆で交響曲をつくりあげました'),
            ],
        ),
    ],
    kanji_words={
        '効': [('効能', 'こうのう', 'khasiat')],
        '快': [('快眠', 'かいみん', 'tidur nyenyak')],
        '爽': [('爽やか', 'さわやか', 'segar, sejuk')],
        '弦': [('弦', 'げん', 'senar')],
        '笛': [('笛', 'ふえ', 'seruling')],
    },
    dialog={
        'title': 'Dari hangatnya onsen ke cerita musik',
        'intro': 'Sambil menikmati teh pagi sebelum berpindah ke arah barat menuju Hamamatsu, Rina dan Tanaka mengobrol tentang ryokan dan seruling buatan Hamamatsu.',
        'lines': [
            ('Rina', 'このおんせんはすこし不便なところがあります'),
            ('Tanaka', 'この旅館はすこし古いところがあります'),
            ('Rina', '彼はすこししんちょうなところがあります'),
            ('Tanaka', 'はままつで笛をつくりあげました'),
            ('Rina', '皆で交響曲をつくりあげました'),
        ],
        'questions': [
            ask('Bagaimana kesan Tanaka tentang penginapan mereka?', 'Penginapan itu punya bagian yang agak tua (この旅館はすこし古いところがあります).'),
            ask('Apa yang diselesaikan Tanaka di Hamamatsu?', 'Ia menyelesaikan sebuah seruling di Hamamatsu (はままつで笛をつくりあげました).'),
        ],
    },
    culture=[
        (
            'Atami ke Hamamatsu: timur dan barat Shizuoka',
            'Prefektur Shizuoka membentang luas dari timur ke barat di jalur Tokaido. Atami berada di ujung timur dekat Semenanjung Izu, sedangkan Hamamatsu terletak di ujung barat dan dapat dijangkau cepat naik Shinkansen.',
        ),
        (
            'Hamamatsu, kota industri musik dunia',
            'Hamamatsu dikenal sebagai "Kota Musik" Jepang karena di sinilah lahir produsen alat musik kelas dunia seperti Yamaha, Kawai, dan Roland. Kamu juga bisa melihat ribuan instrumen tradisional dunia di Museum Alat Musik Hamamatsu.',
        ),
    ],
    final=[
        read('この旅館はすこし古いところがあります'),
        read('彼は長い歌をうたいあげました'),
        write('Tulis: "Dia memiliki sisi yang agak berhati-hati."', '彼はすこししんちょうなところがあります'),
        kanji_write(('こうのう', '効能'), ('かいみん', '快眠'), ('さわやか', '爽やか'), ('げん', '弦'), ('ふえ', '笛')),
    ],
    can=[
        'menyatakan sisi atau kecenderungan tertentu secara halus memakai 〜ところがある',
        'menegaskan pekerjaan diselesaikan sampai tuntas dengan V(ます)あげる',
        'membaca dan menulis kanji 効 快 爽 弦 笛',
    ],
)
