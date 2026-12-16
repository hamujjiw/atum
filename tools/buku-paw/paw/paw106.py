from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-106',
    series='Osaka · Tahap 5 · Jalan-jalan kota',
    goals=[
        'mengkritik kebiasaan melakukan satu hal terus-menerus memakai V(て)ばかりいる',
        'menjelaskan keadaan yang dibiarkan begitu saja dengan V(ます)っぱなし',
        'mengenal kosakata kebiasaan harian di rumah dan perangkat rumah tangga',
        'membaca dan menulis 5 kanji N3: 将 向 際 面 側',
    ],
    warmup=[
        fill('買い物のついでに銀行へ行きます', 'ついでに', lead='Lengkapi:', hint='sekalian'),
        fill('一日おきにジョギングをします', 'おきに', lead='Lengkapi:', hint='selang'),
        fill('かんじょうせんの電車は5分おきに来ます', '5分', lead='Lengkapi:', hint='lima menit'),
    ],
    vocab=[
        ('Kebiasaan waktu luang', ['nete', 'asonde', 'geemu', 'sumaho', 'undou', 'sutoresu', 'kaifuku']),
        ('Dibiarkan begitu saja', ['tsukeppanashi', 'akeppanashi', 'dashippanashi', 'tachippanashi', 'suidou', 'yobou', 'chiryou', 'shindan']),
    ],
    trace=['sumaho', 'undou'],
    spell=['geemu', 'suidou'],
    patterns=[
        Pattern(
            'te-bakari',
            'V(て)ばかりいる: melulu melakukan satu hal',
            'V(て) + ばかりいます',
            examples=['休みは寝てばかりいます', 'おとうとはゲームで遊んでばかりいます'],
            body='Beda dari *V(た)ばかり* ("baru saja"), pola *V(て)ばかりいます* bermakna "kerjanya cuma itu terus" tanpa melakukan hal lain. Biasanya bernada mengeluh atau menyindir kebiasaan kurang baik.',
            tips=[
                'Ingat bedanya: V(た)ばかり (baru saja melakukan, seperti 着いたばかりです) vs V(て)ばかりいます (melakukan itu melulu, seperti 寝てばかりいます).',
            ],
            exercise=[
                fill('休みは寝てばかりいます', 'ばかりいます', hint='melulu'),
                order('おとうとはゲームで遊んでばかりいます', ['おとうとは', 'ゲームで', '遊んで', 'ばかりいます']),
                write('Tulis: "Saya lihat ponsel melulu."', 'スマホを見てばかりいます'),
            ],
        ),
        Pattern(
            'ppanashi',
            'V(ます)っぱなし: dibiarkan terus begitu',
            'V(akar ます) + っぱなしです',
            examples=['電気がつけっぱなしです', '窓が開けっぱなしでした'],
            body='Tempelkan *っぱなし* pada akar *ます* untuk menyatakan suatu benda dibiarkan dalam keadaan tidak dibereskan (lampu lupa dimatikan, jendela lupa ditutup, air lupa dimatikan).',
            tips=[
                'Biasanya bernuansa negatif/tegur karena lupa merapikan; hindari memakainya untuk hal positif.',
            ],
            exercise=[
                fill('電気がつけっぱなしです', 'つけっぱなし', hint='dibiarkan menyala'),
                order('窓が開けっぱなしでした', ['窓が', '開けっぱなし', 'でした']),
                write('Tulis: "Air kerannya dibiarkan mengalir."', '水道の水が出しっぱなしです'),
            ],
        ),
    ],
    kanji_words={
        '将': [('将来', 'しょうらい', 'masa depan')],
        '向': [('向かい', 'むかい', 'seberang')],
        '際': [('窓際', 'まどぎわ', 'dekat jendela')],
        '面': [('面白い', 'おもしろい', 'menarik')],
        '側': [('窓側', 'まどがわ', 'kursi dekat jendela')],
    },
    dialog={
        'title': 'Hari libur di apartemen',
        'intro': 'Yuki mampir ke apartemen Kenji pada hari libur dan kaget melihat kamar yang berantakan.',
        'lines': [
            ('Kenji', '休みは寝てばかりいます'),
            ('Kenji', 'スマホを見てばかりいます'),
            ('Yuki', '電気がつけっぱなしです'),
            ('Yuki', '窓が開けっぱなしでした'),
        ],
        'questions': [
            ask('Apa saja kebiasaan Kenji saat hari libur?', 'Ia tidur melulu dan melihat ponsel melulu.'),
            ask('Dua hal apa yang dibiarkan lupa dimatikan atau ditutup di kamar Kenji?', 'Lampu dibiarkan menyala dan jendela dibiarkan terbuka.'),
        ],
    },
    culture=[
        (
            'Kebiasaan hemat listrik di apartemen Jepang',
            'Tarif listrik dan air di Jepang dihitung ketat per penggunaan bulanan. Karena itu, membiarkan lampu つけっぱなし atau keran だしっぱなし sering langsung diingatkan oleh teman sekamar maupun keluarga.',
        ),
        (
            'Berdiri terus di kereta penuh (たちっぱなし)',
            'Kata たちっぱなし sering dipakai komuter di kota besar seperti Osaka saat mereka terpaksa berdiri terus selama perjalanan kereta jam sibuk tanpa mendapat kursi.',
        ),
    ],
    final=[
        read('休みは寝てばかりいます'),
        read('窓が開けっぱなしでした'),
        write('Tulis: "Lampunya dibiarkan menyala."', '電気がつけっぱなしです'),
        kanji_write(('しょうらい', '将来'), ('むかい', '向かい'), ('まどぎわ', '窓際'), ('おもしろい', '面白い'), ('まどがわ', '窓側')),
    ],
    can=[
        'mengungkapkan kebiasaan berulang kurang baik dengan V(て)ばかりいます',
        'menyebut keadaan yang dibiarkan lupa dibereskan memakai V(ます)っぱなし',
        'membaca dan menulis kanji 将 向 際 面 側',
    ],
)
