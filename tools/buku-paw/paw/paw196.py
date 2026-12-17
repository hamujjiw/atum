from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-196',
    series='Yokohama · Tahap 2 · Pecinan dan Gudang Bata',
    goals=[
        'menjelaskan akibat yang makin terasa kuat karena alasan tertentu memakai 〜だけに',
        'mengungkapkan penyesalan akibat satu sebab kecil dengan 〜ばかりに',
        'mengenal kosakata Gudang Bata Merah, pameran seni, dan teater',
        'membaca dan menulis 5 kanji N2: 倉 庫 展 彫 筆',
    ],
    warmup=[
        fill('辛い食べ物はもとより、肉まんもおいしいです', 'はもとより', lead='Lengkapi:', hint='bukan hanya'),
        fill('本場の料理屋だけあって、香りがすばらしいです', 'だけあって', lead='Lengkapi:', hint='sesuai reputasi'),
        fill('しょくざいはもとより、蒸すか焼くかも大切です', 'はもとより', lead='Lengkapi:', hint='bukan hanya'),
    ],
    vocab=[
        ('Gudang dan pameran', ['souko', 'akarenga', 'tenrankai', 'meisaku', 'gaka', 'aburae', 'choukoku']),
        ('Alat seni dan teater', ['fude', 'gekijou', 'kigeki', 'higeki', 'enshutsu', 'kyakuseki']),
    ],
    trace=['souko', 'fude'],
    spell=['meisaku', 'kigeki'],
    patterns=[
        Pattern(
            'dake-ni',
            '〜だけに: justru karena ... (makin terasa)',
            'V(biasa) / いA / なAな / N + だけに + akibat/rasa',
            examples=['あかれんがの倉庫は歴史があるだけに、観光客が多いです', '展示が有名なだけに、週末は人が多いです'],
            body='Pola *だけに* menyatakan akibat atau perasaan menjadi makin kuat justru karena alasan di depannya. Berbeda dari だけあって yang cenderung memuji, pola ini dapat dipakai untuk hasil positif, netral, maupun kekecewaan.',
            tips=[
                'Perhatikan sambungannya: kata sifat な memakai な (有名なだけに), sedangkan kata benda langsung tanpa な atau の.',
                'Sering menggambarkan kesebandingan: makin besar usaha, makin besar pula rasa haru atau kecewa yang muncul.',
            ],
            exercise=[
                fill('あかれんがの倉庫は歴史があるだけに、観光客が多いです', 'だけに', hint='justru karena'),
                order('展示が有名なだけに、週末は人が多いです', ['展示が', '有名なだけに、', '週末は', '人が多いです']),
                write('Tulis: "Karena pamerannya terkenal, akhir pekan ramai."', '展示が有名なだけに、週末は人が多いです'),
            ],
        ),
        Pattern(
            'bakari-ni',
            '〜ばかりに: hanya gara-gara ... (sesal)',
            'V(biasa) / いA / なAな / Nである + ばかりに + akibat buruk',
            examples=['きっぷを忘れたばかりに、劇場にはいれませんでした', '筆を忘れたばかりに、授業にまにあいませんでした'],
            body='Gunakan *ばかりに* saat satu kesalahan atau sebab kecil memicu akibat buruk yang sangat disesali. Bentuk ini terasa emosional karena pembicara merasa seandainya hal sepele itu tidak terjadi, masalahnya bisa dihindari.',
            tips=[
                'Kalimat belakang hampir selalu berupa kejadian tak diinginkan dan sering memakai bentuk lampau penuh sesal.',
                'Jangan dipakai untuk hasil yang menggembirakan; untuk sebab positif, gunakan pola だけに atau おかげで.',
            ],
            exercise=[
                fill('きっぷを忘れたばかりに、劇場にはいれませんでした', 'ばかりに', hint='hanya gara-gara'),
                order('筆を忘れたばかりに、授業にまにあいませんでした', ['筆を', '忘れた', 'ばかりに、', '授業に', 'まにあいませんでした']),
                write('Tulis: "Hanya gara-gara lupa kuas, saya telat masuk kelas."', '筆を忘れたばかりに、授業にまにあいませんでした'),
            ],
        ),
    ],
    kanji_words={
        '倉': [('倉庫', 'そうこ', 'gudang')],
        '庫': [('倉庫', 'そうこ', 'gudang')],
        '展': [('展示', 'てんじ', 'pameran')],
        '彫': [('彫刻', 'ちょうこく', 'patung ukiran')],
        '筆': [('筆', 'ふで', 'kuas tulis')],
    },
    dialog={
        'title': 'Akhir pekan di Gudang Bata Merah',
        'intro': 'Setelah puas makan di Pecinan, Rina dan Tanaka berjalan menuju Gudang Bata Merah untuk melihat pameran seni, lalu bercerita soal pengalaman lupa tiket.',
        'lines': [
            ('Tanaka', 'あかれんがの倉庫は歴史があるだけに、観光客が多いです'),
            ('Rina', '展示が有名なだけに、週末は人が多いです'),
            ('Tanaka', 'てんらんかいのための努力が大きいだけに、感動も大きいです'),
            ('Rina', 'きっぷを忘れたばかりに、劇場にはいれませんでした'),
            ('Tanaka', '彫刻を見るのをいそいだばかりに、カメラをわすれました'),
        ],
        'questions': [
            ask('Mengapa akhir pekan di Gudang Bata Merah ramai pengunjung?', 'Karena pamerannya terkenal (展示が有名なだけに).'),
            ask('Apa akibat yang dialami Rina ketika lupa membawa tiket?', 'Ia tidak bisa masuk ke gedung teater (劇場にはいれませんでした).'),
        ],
    },
    culture=[
        (
            'Yokohama Akarenga Soko, gudang era Meiji',
            'Dibangun awal 1900-an sebagai gudang bea cukai pelabuhan, dua gedung bata merah ini sempat rusak saat gempa 1923 sebelum dipugar. Kini menjadi ruang budaya, toko kerajinan, dan aula pertunjukan.',
        ),
        (
            'Festival musiman di halaman Akarenga',
            'Lapangan terbuka di antara kedua gedung 倉庫 tak pernah sepi acara sepanjang tahun. Dari pasar bunga musim semi, pasar malam musim panas, hingga pasar Natal dan arena seluncur es di musim dingin.',
        ),
    ],
    final=[
        read('あかれんがの倉庫は歴史があるだけに、観光客が多いです'),
        read('きっぷを忘れたばかりに、劇場にはいれませんでした'),
        write('Tulis: "Karena pamerannya terkenal, akhir pekan ramai."', '展示が有名なだけに、週末は人が多いです'),
        kanji_write(('そうこ', '倉庫'), ('ざいこ', '在庫'), ('てんじ', '展示'), ('ちょうこく', '彫刻'), ('ふで', '筆')),
    ],
    can=[
        'menyatakan akibat yang makin terasa kuat memakai 〜だけに',
        'mengungkapkan penyesalan akibat satu sebab kecil memakai 〜ばかりに',
        'membaca dan menulis kanji 倉 庫 展 彫 筆',
    ],
)
