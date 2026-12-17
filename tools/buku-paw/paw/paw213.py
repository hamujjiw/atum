from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-213',
    series='Yokohama · Tahap 11 · Media dan festival',
    goals=[
        'menyatakan sesuatu diakui atau dianggap secara umum memakai 〜とされている',
        'menyatakan dugaan kuat dari tanda yang terlihat ("tampaknya ...") dengan 〜とみえる',
        'mengenal kosakata media, redaksi, liputan, majalah, dan pembaca',
        'membaca dan menulis 5 kanji N2: 掲 録 誌 編 宣',
    ],
    warmup=[
        fill('社員にせよお客様にせよ、感謝の心が大切です', 'にせよ', lead='Lengkapi:', hint='baik ...'),
        fill('新刊は来年でるとのことです', 'とのことです', lead='Lengkapi:', hint='menurut kabar'),
        fill('横浜の記事が雑誌に掲載されるとのことです', 'とのことです', lead='Lengkapi:', hint='menurut kabar'),
    ],
    vocab=[
        ('Redaksi dan liputan', ['henshuu', 'genkou', 'midashi', 'kankou-book', 'tokushuu', 'rensai', 'wadai']),
        ('Media dan pembaca', ['choukan', 'shuukanshi', 'keiji', 'senden', 'dokusha', 'koudoku']),
    ],
    trace=['keiji', 'wadai'],
    spell=['dokusha', 'midashi'],
    patterns=[
        Pattern(
            'to-sarete-iru',
            '〜とされている: dianggap / diakui secara umum',
            'N / V(biasa) / いA / なAだ + とされている',
            examples=['この記事は読者の心をうごかしたとされています', '横浜は貿易のきそをつくった町とされています'],
            body='Pola *とされている* (bentuk pasif sopan *とされています*) dipakai untuk menyatakan suatu pandangan, penilaian, atau ketetapan yang diakui secara luas oleh masyarakat, ahli, atau sejarah tanpa menyebut pendapat pribadi.',
            tips=[
                'Setelah kata benda, だ boleh dihilangkan (町とされています), sedangkan kata sifat な memakai だ (必要だとされています).',
                'Sangat sering muncul dalam artikel berita, buku pelajaran, dan brosur museum karena nadanya objektif.',
            ],
            exercise=[
                fill('この記事は読者の心をうごかしたとされています', 'とされています', hint='dianggap'),
                order('横浜は貿易のきそをつくった町とされています', ['横浜は', '貿易のきそを', 'つくった町', 'とされています']),
                write('Tulis: "Yokohama dianggap kota pembangun fondasi dagang."', '横浜は貿易のきそをつくった町とされています'),
            ],
        ),
        Pattern(
            'to-mieru',
            '〜とみえる: tampaknya (dugaan dari tanda)',
            'V(biasa) / いA / なA(だ) / N(だ) + とみえて / とみえます',
            examples=['宣伝がせいこうしたとみえて、店に人が多いです', '記事が話題になったとみえて、読者が増えました'],
            body='Gunakan *とみえる* untuk membuat dugaan kuat berdasarkan tanda nyata yang tampak di depan mata. Di tengah kalimat, bentuk *とみえて* sering menghubungkan dugaan tersebut dengan bukti langsung di belakangnya.',
            tips=[
                'Perhatikan urutannya saat memakai とみえて: dugaan ditulis di depan, lalu bukti nyatanya (読者が増えました) di belakang.',
                'Cocok untuk menilai situasi pihak ketiga; jangan dipakai untuk menebak perasaan atau niat diri sendiri.',
            ],
            exercise=[
                fill('宣伝がせいこうしたとみえて、店に人が多いです', 'とみえて', hint='tampaknya'),
                order('記事が話題になったとみえて、読者が増えました', ['記事が', '話題になった', 'とみえて、', '読者が増えました']),
                write('Tulis: "Tampaknya artikel jadi topik, pembacanya naik."', '記事が話題になったとみえて、読者が増えました'),
            ],
        ),
    ],
    kanji_words={
        '掲': [('掲示', 'けいじ', 'pengumuman (tempel)')],
        '録': [('記録', 'きろく', 'catatan')],
        '誌': [('雑誌', 'ざっし', 'majalah')],
        '編': [('編集', 'へんしゅう', 'penyuntingan')],
        '宣': [('宣伝', 'せんでん', 'promosi, iklan')],
    },
    dialog={
        'title': 'Artikel viral dan liputan kota',
        'intro': 'Sambil membaca majalah baru di depan toko buku Yokohama, Rina dan Tanaka membahas sambutan hangat pembaca serta melihat mobil liputan yang baru pergi.',
        'lines': [
            ('Rina', '横浜の記事が雑誌に掲載されるとのことです'),
            ('Tanaka', '横浜は貿易のきそをつくった町とされています'),
            ('Rina', 'この記事は読者の心をうごかしたとされています'),
            ('Tanaka', '記事が話題になったとみえて、読者が増えました'),
            ('Rina', '報道の車がかえったので、しゅざいは終わったとみえます'),
        ],
        'questions': [
            ask('Bagaimana Yokohama dikenal menurut kalimat Tanaka?', 'Sebagai kota pembangun fondasi perdagangan.'),
            ask('Mengapa Rina menduga liputan wawancara sudah selesai?', 'Karena mobil beritanya sudah pulang (報道の車がかえったので).'),
        ],
    },
    culture=[
        (
            'Nihon Odori dan lokasi pemotretan majalah',
            'Jalan lebar Nihon Odori yang dipenuhi pohon ginkgo dan gedung batu klasik kerap dijadikan lokasi 記事 majalah, film, dan drama televisi. Saat musim gugur, daun kuning keemasan memenuhi trotoarnya.',
        ),
        (
            'Jaringan Museum Media dan penyiaran Yokohama',
            'Di gedung Yokohama Media and Communications Center (bekas Yokohama Information Culture Center), pengunjung juga bisa menemukan Broadcast Library yang menyimpan ribuan 記録 program televisi dan radio Jepang.',
        ),
    ],
    final=[
        read('雑誌や本の編集にはていねいな確認が必要だとされています'),
        read('宣伝がせいこうしたとみえて、店に人が多いです'),
        write('Tulis: "Yokohama dianggap kota pembangun fondasi dagang."', '横浜は貿易のきそをつくった町とされています'),
        kanji_write(('けいじ', '掲示'), ('きろく', '記録'), ('ざっし', '雑誌'), ('へんしゅう', '編集'), ('せんでん', '宣伝')),
    ],
    can=[
        'menyatakan sesuatu yang diakui secara umum memakai 〜とされている',
        'menyatakan dugaan kuat dari tanda yang terlihat memakai 〜とみえる',
        'membaca dan menulis kanji 掲 録 誌 編 宣',
    ],
)
