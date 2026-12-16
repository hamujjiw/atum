from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-193',
    series='Yokohama · Tahap 1 · Pelabuhan Yokohama',
    goals=[
        'menyatakan momen atau acara resmi ("pada saat ...") memakai Nにさいして',
        'menunjukkan kejadian pemicu perubahan besar ("berawal dari ...") dengan Nをけいきに',
        'mengenal kosakata pelabuhan Yokohama, pelayaran, dan perdagangan',
        'membaca dan menulis 5 kanji N2: 浜 湾 貿 契 航',
    ],
    warmup=[
        fill('郵送はふつかというところです', 'というところ', lead='Lengkapi:', hint='kira-kira'),
        fill('この駅までじゅっぷんというところです', 'というところ', lead='Lengkapi:', hint='kira-kira'),
        fill('かならずしも高いとはかぎりません', 'かならずしも', lead='Lengkapi:', hint='tidak selalu'),
    ],
    vocab=[
        ('Pelabuhan dan pelayaran', ['yokohama', 'wangan', 'kouro', 'koukai', 'teihaku', 'senchou']),
        ('Dagang dan administrasi', ['boueki', 'keiyaku', 'zeikan', 'kamotsu', 'funabin', 'shukuhaku']),
    ],
    trace=['kouro', 'boueki'],
    spell=['keiyaku', 'kamotsu'],
    patterns=[
        Pattern(
            'ni-saishite',
            'Nにさいして: pada saat / dalam rangka',
            'N(acara/kegiatan) + にさいして + tindakan penting',
            examples=['契約にさいして、内容をよく考えます', '横浜での宿泊にさいして、予定をきめました'],
            body='Pola *にさいして* adalah padanan resmi untuk "pada saat" atau "dalam rangka". Biasanya dipakai saat menghadapi acara khusus, kontrak, atau keberangkatan penting yang menuntut persiapan maupun perhatian cermat dari pelakunya.',
            tips=[
                'Dipakai untuk peristiwa resmi atau jarang terjadi; hindari untuk kegiatan rutin seperti makan siang biasa.',
                'Untuk menerangkan kata benda di belakangnya, tambahkan の (*ni saishite no*) agar menjadi frasa keterangan resmi.',
            ],
            exercise=[
                fill('契約にさいして、内容をよく考えます', 'にさいして', hint='pada saat'),
                order('横浜での宿泊にさいして、予定をきめました', ['横浜での', '宿泊', 'にさいして、', '予定を', 'きめました']),
                write('Tulis: "Saat menginap di Yokohama, saya menentukan jadwal."', '横浜での宿泊にさいして、予定をきめました'),
            ],
        ),
        Pattern(
            'wo-keiki-ni',
            'Nをけいきに: berawal dari / dengan titik balik',
            'N(kejadian/momentum) + をけいきに + perubahan besar',
            examples=['航海をけいきに、世界の文化を知るようになりました', '貿易をけいきに、横浜は大きく変わりました'],
            body='Gunakan *をけいきに* untuk menandai satu kejadian sebagai titik balik atau pemicu perubahan besar. Bagian belakangnya selalu menggambarkan hasil baru atau arah hidup yang berbeda dari kondisi sebelumnya.',
            tips=[
                'Jangan tertukar dengan にさいして: をけいきに selalu memicu *perubahan* nyata, bukan sekadar penanda waktu.',
                'Pasangannya langsung kata benda peristiwa atau bentuk yang dibendakan; bagian akhir sering berupa 変わりました.',
            ],
            exercise=[
                fill('航海をけいきに、世界の文化を知るようになりました', 'をけいきに', hint='berawal dari'),
                order('貿易をけいきに、横浜は大きく変わりました', ['貿易', 'をけいきに、', '横浜は', '大きく', '変わりました']),
                write('Tulis: "Berawal dari perdagangan, Yokohama berubah besar."', '貿易をけいきに、横浜は大きく変わりました'),
            ],
        ),
    ],
    kanji_words={
        '浜': [('横浜', 'よこはま', 'Yokohama')],
        '湾': [('湾岸', 'わんがん', 'tepi teluk')],
        '貿': [('貿易', 'ぼうえき', 'perdagangan')],
        '契': [('契約', 'けいやく', 'kontrak')],
        '航': [('航海', 'こうかい', 'pelayaran')],
    },
    dialog={
        'title': 'Tiba di Pelabuhan Yokohama',
        'intro': 'Baru tiba di kawasan pelabuhan Yokohama, Rina berbincang dengan Tanaka mengenai jadwal menginap, urusan kontrak, dan sejarah dagang kota ini.',
        'lines': [
            ('Tanaka', 'この駅までじゅっぷんというところです'),
            ('Rina', '横浜での宿泊にさいして、予定をきめました'),
            ('Tanaka', '契約にさいして、社員がていねいに説明します'),
            ('Rina', '貿易をけいきに、横浜は大きく変わりました'),
            ('Tanaka', '湾岸での貿易をけいきに、町がにぎやかになりました'),
        ],
        'questions': [
            ask('Apa yang dilakukan Rina menjelang menginap di Yokohama?', 'Ia sudah menentukan jadwalnya (予定をきめました).'),
            ask('Apa pemicu berubahnya Yokohama menjadi kota yang ramai?', 'Perdagangan di tepi teluk (湾岸での貿易).'),
        ],
    },
    culture=[
        (
            'Terbukanya Pelabuhan Yokohama tahun 1859',
            'Yokohama berawal dari desa nelayan kecil sebelum dibuka sebagai pelabuhan dagang internasional pada 1859. Sejak itu, kota ini menjadi gerbang utama masuknya budaya modern ke Jepang.',
        ),
        (
            'Jejak perdagangan sutra dan tepi teluk',
            'Pada abad ke-19, ekspor sutra mentah dari Yokohama menghubungkan Jepang dengan pasar dunia. Kini kawasan 湾岸 berubah menjadi destinasi tepi laut yang memadukan dermaga dan gedung modern.',
        ),
    ],
    final=[
        read('契約にさいして、内容をよく考えます'),
        read('航海をけいきに、世界の文化を知るようになりました'),
        write('Tulis: "Berawal dari perdagangan, Yokohama berubah besar."', '貿易をけいきに、横浜は大きく変わりました'),
        kanji_write(('よこはま', '横浜'), ('わんがん', '湾岸'), ('ぼうえき', '貿易'), ('けいやく', '契約'), ('こうかい', '航海')),
    ],
    can=[
        'menyatakan momen atau acara resmi memakai Nにさいして',
        'menjelaskan kejadian titik balik perubahan memakai Nをけいきに',
        'membaca dan menulis kanji 浜 湾 貿 契 航',
    ],
)
