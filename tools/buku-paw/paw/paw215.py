from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-215',
    series='Yokohama · Tahap 12 · Menuju Tokyo',
    goals=[
        'menandai batas terakhir sebelum sesuatu berhenti atau berakhir memakai Nをかぎりに',
        'menekankan nilai sejati baru terasa justru setelah melakukan V dengan Vてこそ',
        'mengenal kosakata pesta perpisahan, cenderamata, dan kenangan',
        'membaca dan menulis 5 kanji N2: 歓 賞 贈 郷 懐',
    ],
    warmup=[
        fill('受賞を皆で祝うことができて、うれしいかぎりです', 'かぎりです', lead='Lengkapi:', hint='sungguh amat'),
        fill('聞いたかぎりでは、宴会には観光客も来ます', 'かぎりでは', lead='Lengkapi:', hint='sejauh'),
        fill('見たかぎりでは、色彩がいちばんきれいでした', 'かぎりでは', lead='Lengkapi:', hint='sejauh'),
    ],
    vocab=[
        ('Pesta dan bingkisan', ['okurimono', 'kinenhin', 'shoukin', 'hanabi-n2', 'seidai', 'soubetsukai']),
        ('Kenangan dan keberangkatan', ['kokyou', 'natsukashii', 'dousoukai', 'kisei', 'furikaeru', 'nobiru', 'tabidachi']),
    ],
    trace=['nobiru', 'kisei'],
    spell=['kokyou', 'hanabi-n2'],
    patterns=[
        Pattern(
            'wo-kagiri-ni',
            'Nをかぎりに: dengan ... sebagai batas terakhir',
            'N(waktu/acara penutup) + をかぎりに + berakhir/tutup',
            examples=['今日の宴会をかぎりに、横浜の仕事が終わります', '今月をかぎりに、古い倉庫の展示が終わります'],
            body='Pola *をかぎりに* menandai satu tanggal, bulan, atau acara sebagai kesempatan terakhir sebelum suatu kegiatan, pekerjaan, atau pameran resmi berakhir. Sering dipakai dalam pengumuman penutupan atau pamitan.',
            tips=[
                'Kata benda di depannya selalu berupa penanda akhir waktu atau acara, seperti 今日, 今月, atau 宴会.',
                'Jangan tertukar dengan かぎりでは (sejauh yang diketahui); をかぎりに selalu diikuti kata kerja berakhir (終わります).',
            ],
            exercise=[
                fill('今日の宴会をかぎりに、横浜の仕事が終わります', 'をかぎりに', hint='sebagai batas akhir'),
                order('今月をかぎりに、古い倉庫の展示が終わります', ['今月を', 'かぎりに、', '古い倉庫の展示が', '終わります']),
                write('Tulis: "Berakhir bulan ini, pameran di gudang lama tutup."', '今月をかぎりに、古い倉庫の展示が終わります'),
            ],
        ),
        Pattern(
            'te-koso',
            'Vてこそ: justru setelah ... baru terasa',
            'V(て) + こそ + hasil/pemahaman sejati',
            examples=['横浜にすんでこそ、潮風のよさが分かります', '努力してこそ、能力は伸びるでしょう'],
            body='Gunakan *てこそ* untuk menekankan bahwa justru setelah benar-benar mengalami atau melakukan V, barulah seseorang bisa memahami nilai sejati atau meraih hasil yang diinginkan. Tanpa V, hal itu tidak akan terwujud.',
            tips=[
                'Sangat sering diakhiri ungkapan kesadaran atau pertumbuhan seperti 分かります atau 伸びるでしょう.',
                'Partikel こそ memberi penekanan kuat ("justru dengan inilah"), berbeda dari bentuk て biasa yang sekadar urutan.',
            ],
            exercise=[
                fill('横浜にすんでこそ、潮風のよさが分かります', 'でこそ', hint='justru setelah'),
                order('努力してこそ、能力は伸びるでしょう', ['努力して', 'こそ、', '能力は', '伸びるでしょう']),
                write('Tulis: "Dengan berusaha keras, barulah kemampuan tumbuh."', '努力してこそ、能力は伸びるでしょう'),
            ],
        ),
    ],
    kanji_words={
        '歓': [('歓迎', 'かんげい', 'penyambutan')],
        '賞': [('受賞', 'じゅしょう', 'menerima penghargaan')],
        '贈': [('贈り物', 'おくりもの', 'bingkisan, hadiah')],
        '郷': [('故郷', 'こきょう', 'kampung halaman')],
        '懐': [('懐かしい', 'なつかしい', 'penuh kenangan')],
    },
    dialog={
        'title': 'Pesta perpisahan dan kenangan Yokohama',
        'intro': 'Pada malam jamuan penutup kerja di Yokohama, Rina dan Tanaka menoleh ke belakang, berbagi rasa syukur, dan mengenang hangatnya angin laut teluk.',
        'lines': [
            ('Rina', '横浜のあたたかい歓迎は、心からありがたいかぎりです'),
            ('Tanaka', '今日の宴会をかぎりに、横浜の仕事が終わります'),
            ('Rina', '今月をかぎりに、古い倉庫の展示が終わります'),
            ('Tanaka', '故郷をはなれてこそ、かぞくの大切さが分かります'),
            ('Rina', '横浜にすんでこそ、潮風のよさが分かります'),
        ],
        'questions': [
            ask('Apa yang berakhir setelah jamuan hari ini?', 'Pekerjaan di Yokohama berakhir (横浜の仕事が終わります).'),
            ask('Apa yang baru terasa setelah meninggalkan kampung halaman?', 'Betapa pentingnya keluarga (かぞくの大切さ).'),
        ],
    },
    culture=[
        (
            'Tradisi sobetsukai dan bingkisan kenangan',
            'Saat rekan kerja pindah kota atau menyelesaikan tugas, kantor di Jepang biasa menggelar jamuan perpisahan. Peserta menyiapkan 贈り物 kecil, buket bunga, atau kartu pesan bersama sebagai kenang-kenangan.',
        ),
        (
            'Oleh-oleh khas dari pelabuhan Yokohama',
            'Pengunjung yang hendak meninggalkan Yokohama gemar membeli cenderamata ikonik seperti kue biskuit mentega bergaya klasik, siomay kaleng khas stasiun Yokohama, teh harum Pecinan, atau syal sutra bermotif teluk.',
        ),
    ],
    final=[
        read('今日の宴会をかぎりに、横浜の仕事が終わります'),
        read('横浜にすんでこそ、潮風のよさが分かります'),
        write('Tulis: "Dengan berusaha keras, barulah kemampuan tumbuh."', '努力してこそ、能力は伸びるでしょう'),
        kanji_write(('かんげい', '歓迎'), ('じゅしょう', '受賞'), ('おくりもの', '贈り物'), ('こきょう', '故郷'), ('なつかしい', '懐かしい')),
    ],
    can=[
        'menandai batas terakhir sebelum sesuatu berakhir memakai Nをかぎりに',
        'menekankan nilai sejati baru terasa setelah melakukan sesuatu memakai Vてこそ',
        'membaca dan menulis kanji 歓 賞 贈 郷 懐',
    ],
)
