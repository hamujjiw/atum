from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-202',
    series='Yokohama · Tahap 5 · Prestasi dan ekonomi',
    goals=[
        'menyatakan keinginan kuat yang sulit terwujud ("kalau memang bisa ...") memakai V(potensial)ものなら',
        'mengungkapkan penyesalan atau keluhan ("padahal kalau tadi ...") dengan 〜ものを',
        'mengenal kosakata Taman Yamashita, pantai, pasang surut, dan perikanan',
        'membaca dan menulis 5 kanji N2: 波 潮 砂 沖 漁',
    ],
    warmup=[
        fill('値段がやすければいいというものではありません', 'というものではありません', lead='Lengkapi:', hint='bukan berarti'),
        fill('彼の努力には感動させるものがあります', 'ものがあります', lead='Lengkapi:', hint='ada sesuatu'),
        fill('貿易の歴史には注目すべきものがあります', 'ものがあります', lead='Lengkapi:', hint='ada sesuatu'),
    ],
    vocab=[
        ('Pantai dan pasang surut', ['yamashita', 'shiokaze', 'sunahama', 'michishio', 'hikishio', 'engan']),
        ('Laut dan perikanan', ['oki', 'moguru', 'gyogyou', 'gyosen', 'ami', 'tsuru']),
    ],
    trace=['ami', 'oki'],
    spell=['moguru', 'tsuru'],
    patterns=[
        Pattern(
            'mono-nara',
            'V(potensial)ものなら: kalau memang bisa ...',
            'V(potensial) + ものなら + keinginan (〜たい)',
            examples=['山下公園の近くにすめるものなら、すんでみたいです', '海にもぐれるものなら、魚をみたいです'],
            body='Pola *ものなら* mengikuti kata kerja bentuk potensial untuk menyatakan angan-angan atau keinginan tulus yang kenyataannya sulit diwujudkan. Artinya "kalau memang bisa melakukan itu, ingin sekali rasanya ...".',
            tips=[
                'Pastikan kata kerja di depannya sudah berbentuk potensial (すめる, もぐれる, いける), bukan bentuk kamus biasa.',
                'Bagian belakang umumnya berisi bentuk keinginan seperti みたいです atau すんでみたいです, bukan fakta rutin.',
            ],
            exercise=[
                fill('山下公園の近くにすめるものなら、すんでみたいです', 'ものなら', hint='kalau bisa'),
                order('海にもぐれるものなら、魚をみたいです', ['海に', 'もぐれる', 'ものなら、', '魚をみたいです']),
                write('Tulis: "Kalau bisa menyelam di laut, saya mau lihat ikan."', '海にもぐれるものなら、魚をみたいです'),
            ],
        ),
        Pattern(
            'mono-wo',
            '〜ものを: padahal kalau tadi ... (sesal)',
            'V(ば)よかった + ものを + kenyataan mengecewakan',
            examples=['てんきよほうをみればよかったものを、かさももちませんでした', '早くきけばよかったものを、失敗してしまいました'],
            body='Gunakan *ものを* di tengah kalimat untuk mengekspresikan penyesalan, kekecewaan, atau sedikit rasa menyalahkan. Pembicara membandingkan pilihan yang seharusnya diambil dengan kenyataan buruk yang terlanjur terjadi.',
            tips=[
                'Paling sering dipasangkan dengan bentuk pengandaian lampau seperti きけばよかったものを atau みればよかったものを.',
                'Hindari dipakai untuk peristiwa biasa tanpa rasa sesal; ragamnya cukup halus dan sering muncul di tulisan.',
            ],
            exercise=[
                fill('てんきよほうをみればよかったものを、かさももちませんでした', 'ものを', hint='padahal'),
                order('早くきけばよかったものを、失敗してしまいました', ['早く', 'きけばよかった', 'ものを、', '失敗してしまいました']),
                write('Tulis: "Padahal kalau tadi cepat tanya, takkan gagal."', '早くきけばよかったものを、失敗してしまいました'),
            ],
        ),
    ],
    kanji_words={
        '波': [('波', 'なみ', 'ombak')],
        '潮': [('潮風', 'しおかぜ', 'angin laut')],
        '砂': [('砂浜', 'すなはま', 'pantai berpasir')],
        '沖': [('沖', 'おき', 'lepas pantai')],
        '漁': [('漁業', 'ぎょぎょう', 'perikanan')],
    },
    dialog={
        'title': 'Sore berangin di Taman Yamashita',
        'intro': 'Sambil menikmati angin laut di Taman Yamashita, Rina dan Tanaka mengobrol tentang impian tinggal dekat pantai dan pengalaman lupa mengecek cuaca.',
        'lines': [
            ('Rina', '山下公園の近くにすめるものなら、すんでみたいです'),
            ('Tanaka', '潮風のふく砂浜へいけるものなら、毎日いきたいです'),
            ('Rina', '海にもぐれるものなら、魚をみたいです'),
            ('Tanaka', 'てんきよほうをみればよかったものを、かさももちませんでした'),
            ('Rina', '早くきけばよかったものを、失敗してしまいました'),
        ],
        'questions': [
            ask('Apa yang ingin dilakukan Rina jika bisa menyelam di laut?', 'Ia ingin melihat ikan (魚をみたいです).'),
            ask('Mengapa Tanaka tidak membawa payung?', 'Karena ia tidak melihat prakiraan cuaca sebelumnya.'),
        ],
    },
    culture=[
        (
            'Taman Yamashita dan kapal Hikawa Maru',
            'Taman 山下 dibuka tahun 1930 di atas lahan reklamasi pascagempa Kanto. Di tepinya berlabuh kapal legendaris Hikawa Maru, kapal penumpang era 1930-an yang kini dibuka sebagai museum bahari.',
        ),
        (
            'Yokohama Bay Bridge dan angin teluk',
            'Dari bangku taman di pinggir laut, kamu dapat melihat lengkung jembatan kabel Yokohama Bay Bridge sepanjang 860 meter. Saat sore, 潮風 yang sejuk menjadikan jalur ini favorit untuk berjalan santai.',
        ),
    ],
    final=[
        read('山下公園の近くにすめるものなら、すんでみたいです'),
        read('早くきけばよかったものを、失敗してしまいました'),
        write('Tulis: "Kalau bisa menyelam di laut, saya mau lihat ikan."', '海にもぐれるものなら、魚をみたいです'),
        kanji_write(('なみ', '波'), ('しおかぜ', '潮風'), ('すなはま', '砂浜'), ('おき', '沖'), ('ぎょぎょう', '漁業')),
    ],
    can=[
        'menyatakan keinginan kuat yang sulit terwujud memakai V(potensial)ものなら',
        'mengungkapkan penyesalan terhadap pilihan sebelumnya memakai 〜ものを',
        'membaca dan menulis kanji 波 潮 砂 沖 漁',
    ],
)
