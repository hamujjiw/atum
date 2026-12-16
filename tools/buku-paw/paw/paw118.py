from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-118',
    series='Osaka · Tahap 11 · Tetangga dan kenangan',
    goals=[
        'membandingkan dua hal secara langsung memakai Nにくらべて',
        'menyatakan hasil yang di luar perbandingan wajar ("untuk ukuran ...") dengan 〜わりに',
        'mengenal kosakata perbandingan kota, penduduk, curah hujan, dan porsi',
        'membaca dan menulis 5 kanji N3: 願 絵 越 欲 互',
    ],
    warmup=[
        fill('つかれた時は早寝することです', 'ことです', lead='Lengkapi:', hint='sebaiknya'),
        fill('しっぱいしたからこそ、せいこうできました', 'からこそ', lead='Lengkapi:', hint='justru karena'),
        fill('かんじはくりかえして書くことです', '書く', lead='Lengkapi:', hint='menulis'),
    ],
    vocab=[
        ('Perbandingan kota dan data', ['kurabete', 'kousuiryou', 'jinkou', 'fuemashita', 'kotonaru', 'hitoshii', 'heikin']),
        ('Kesan usia, porsi, dan gaya', ['nenrei', 'wakai', 'ryou', 'oshare', 'wariai', 'goukei', 'kanari']),
    ],
    trace=['jinkou', 'oshare'],
    spell=['nenrei', 'wakai'],
    patterns=[
        Pattern(
            'nikurabete',
            'Nにくらべて: dibandingkan dengan N',
            'N + にくらべて + hasil perbandingan',
            examples=['とうきょうにくらべて、おおさかはやちんが安いです', '去年にくらべて、かんこうきゃくが増えました'],
            body='Gunakan *Nにくらべて* untuk membandingkan suatu hal dengan acuan N ("dibanding Tokyo", "dibanding tahun lalu"). Polanya rapi dan cocok untuk obrolan maupun laporan singkat.',
            tips=[
                'Partikel に sebelum くらべて menandai acuan pembandingnya (とうきょうにくらべて, 去年にくらべて), lalu diikuti kondisi topik utamanya.',
            ],
            exercise=[
                fill('去年にくらべて、かんこうきゃくが増えました', 'にくらべて', hint='dibandingkan dengan'),
                order('とうきょうにくらべて、おおさかはやちんが安いです', ['とうきょうに', 'くらべて、', 'おおさかは', 'やちんが安いです']),
                write('Tulis: "Dibanding Kobe, penduduk Osaka banyak."', '神戸にくらべて、おおさかは人口が多いです'),
            ],
        ),
        Pattern(
            'wari-ni',
            '〜わりに: untuk ukuran ..., ternyata ...',
            'V(biasa) / A / N + の + わりに + hasil tak terduga',
            examples=['この店はねだんのわりにりょうが多いです', 'ねんれいのわりにわかいです'],
            body='Pakai *〜わりに* saat hasil di belakang terasa tidak sebanding dengan patokan di depan ("untuk ukuran harganya, porsinya banyak sekali", "untuk ukuran usianya, kelihatan muda").',
            tips=[
                'Kata benda wajib memakai の sebelum わりに (ねだんのわりに, ねんれいのわりに); jangan lupa の menjadi ✗{ねだんわりに}.',
            ],
            exercise=[
                fill('ねんれいのわりにわかいです', 'わりに', hint='untuk ukuran'),
                order('この店はねだんのわりにりょうが多いです', ['この店は', 'ねだんの', 'わりに', 'りょうが多いです']),
                write('Tulis: "Untuk ukuran sudah belajar, ujiannya jelek."', '勉強したわりに試験がだめでした'),
            ],
        ),
    ],
    kanji_words={
        '願': [('お願いします', 'おねがいします', 'mohon bantuannya, tolong')],
        '絵': [('絵', 'え', 'gambar, lukisan')],
        '越': [('引っ越し', 'ひっこし', 'pindahan rumah/kota')],
        '欲': [('欲しい', 'ほしい', 'ingin (benda)')],
        '互': [('お互い様', 'おたがいさま', 'sama-sama saling membantu')],
    },
    dialog={
        'title': 'Membandingkan biaya hidup di Osaka',
        'intro': 'Sambil makan siang di kedai murah dekat kantor, Tanaka dan Rina membandingkan Osaka dengan Tokyo dan tahun lalu.',
        'lines': [
            ('Tanaka', 'とうきょうにくらべて、おおさかはやちんが安いです'),
            ('Rina', 'この店はねだんのわりにりょうが多いです'),
            ('Tanaka', '去年にくらべて、かんこうきゃくが増えました'),
            ('Rina', '神戸にくらべて、おおさかは人口が多いです'),
            ('Tanaka', 'ねんれいのわりにわかいです'),
        ],
        'questions': [
            ask('Apa keunggulan Osaka dibanding Tokyo menurut Tanaka?', 'Biaya sewa tempat tinggal (やちん) di Osaka lebih murah.'),
            ask('Kenapa Rina memuji kedai makan tempat mereka berada?', 'Karena porsinya banyak untuk ukuran harganya (ねだんのわりにりょうが多いです).'),
        ],
    },
    culture=[
        (
            'Budaya "kuidaore" dan porsi ramah kantong di Osaka',
            'Osaka dijuluki kota "kuidaore" (makan enak sampai puas). Banyak kedai lokal di Osaka terkenal punya makanan enak dengan りょう melimpah meski harganya terjangkau dibanding Tokyo.',
        ),
        (
            'Sopan santun menanyakan ねんれい',
            'Memuji seseorang tampak awet muda dengan ねんれいのわりにわかいです umumnya disambut baik, namun menanyakan usia secara langsung kepada orang yang baru dikenal tetap sebaiknya dihindari di Jepang.',
        ),
    ],
    final=[
        read('とうきょうにくらべて、おおさかはやちんが安いです'),
        read('この店はねだんのわりにりょうが多いです'),
        write('Tulis: "Dia kelihatan muda untuk ukuran usianya."', 'ねんれいのわりにわかいです'),
        kanji_write(('おねがいします', 'お願いします'), ('え', '絵'), ('ひっこし', '引っ越し'), ('ほしい', '欲しい'), ('おたがいさま', 'お互い様')),
    ],
    can=[
        'membandingkan dua hal memakai Nにくらべて',
        'mengungkapkan hasil di luar patokan wajar dengan 〜わりに',
        'membaca dan menulis kanji 願 絵 越 欲 互',
    ],
)
