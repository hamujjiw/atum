from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-157',
    series='Nagoya · Tahap 7 · Pabrik mobil',
    goals=[
        'menyebut lokasi, waktu, atau bidang dalam gaya resmi memakai Nにおいて',
        'menyatakan persiapan menjelang momen penting ("dalam rangka ...") dengan Nにあたって',
        'mengenal kosakata pabrik mobil Aichi, ekonomi, sains, dan wawancara kerja',
        'membaca dan menulis 5 kanji N3: 輸 済 科 害 務',
    ],
    warmup=[
        fill('このコースは徒歩の観光客むきです', 'むき', lead='Lengkapi:', hint='cocok untuk'),
        fill('放送とは、テレビやラジオで伝えることです', 'とは', lead='Lengkapi:', hint='adalah'),
        fill('君が番組に出演するとは、おどろきました', 'おどろきました', lead='Lengkapi:', hint='kaget'),
    ],
    vocab=[
        ('Industri dan ekonomi', ['koujou', 'yushutsu', 'keizai', 'kagaku', 'susunde-iru', 'kougai', 'fuyasu', 'herasu']),
        ('Karier dan kantor', ['mensetsu', 'onsha', 'shirabemashita', 'jimusho', 'kensaku', 'tateru', 'matomeru', 'hirogeru']),
    ],
    trace=['koujou', 'keizai'],
    spell=['kagaku', 'jimusho'],
    patterns=[
        Pattern(
            'ni-oite',
            'Nにおいて: di (tempat / bidang / waktu resmi)',
            'N (tempat / bidang) + において',
            examples=['愛知県は車の輸出において一番です', '名古屋は経済において大切な町です'],
            body='Pola *Nにおいて* adalah bentuk resmi dan tertulis dari partikel *で* untuk menyebut bidang bahasan (*経済において*, *科学において*, *輸出において*) atau tempat resmi. Sangat sering dipakai di berita, laporan, dan pidato.',
            tips=[
                'Jangan pakai において untuk obrolan harian santai seperti ✗{家においてご飯を食べます}; simpan untuk konteks resmi atau bidang luas.',
            ],
            exercise=[
                fill('名古屋は経済において大切な町です', 'において', hint='dalam bidang'),
                order('科学において、この会社は進んでいる', ['科学において、', 'この会社は', '進んで', 'いる']),
                write('Tulis: "Aichi nomor satu dalam ekspor mobil."', '愛知県は車の輸出において一番です'),
            ],
        ),
        Pattern(
            'ni-atatte',
            'Nにあたって: dalam rangka / menjelang memulai N',
            'N / V(kamus) + にあたって + persiapan / sambutan',
            examples=['新しい事務所をひらくにあたって、皆にあいさつしました'],
            body='Gunakan *にあたって* saat menghadapi momen awal yang penting dan positif (membuka kantor baru, mulai bekerja di pabrik, menghadapi wawancara) untuk menjelaskan persiapan atau ucapan sambutannya.',
            tips=[
                'にあたって dipakai untuk tonggak baru yang besar atau resmi, bukan aktivitas kecil sehari-hari seperti ✗{寝るにあたって}.',
            ],
            exercise=[
                fill('新しい事務所をひらくにあたって、皆にあいさつしました', 'にあたって', hint='dalam rangka'),
                order('新しい事務所をひらくにあたって、皆にあいさつしました', ['新しい事務所を', 'ひらくにあたって、', '皆に', 'あいさつしました']),
                write('Tulis: "Menjelang kerja di pabrik, saya mencari tahu aturannya."', '工場で働くにあたって、ルールを調べました'),
            ],
        ),
    ],
    kanji_words={
        '輸': [('輸出', 'ゆしゅつ', 'ekspor')],
        '済': [('経済', 'けいざい', 'ekonomi')],
        '科': [('科学', 'かがく', 'sains')],
        '害': [('公害', 'こうがい', 'polusi')],
        '務': [('事務所', 'じむしょ', 'kantor')],
    },
    dialog={
        'title': 'Kunjungan ke kawasan industri Aichi',
        'intro': 'Sato mengajak Rina melihat kantor dan pabrik otomotif di Prefektur Aichi sambil menjelaskan peran ekonominya.',
        'lines': [
            ('Sato', '愛知県は車の輸出において一番です'),
            ('Rina', '名古屋は経済において大切な町です'),
            ('Sato', '科学において、この会社は進んでいる'),
            ('Rina', '新しい事務所をひらくにあたって、皆にあいさつしました'),
        ],
        'questions': [
            ask('Dalam bidang apa Prefektur Aichi menempati peringkat pertama?', 'Dalam ekspor mobil (車の輸出において一番です).'),
            ask('Apa yang dilakukan Rina dalam rangka membuka kantor baru?', 'Ia menyapa semua orang (皆にあいさつしました).'),
        ],
    },
    culture=[
        (
            'Aichi, jantung industri otomotif Jepang',
            'Prefektur Aichi di sekitar Nagoya adalah pusat manufaktur dan 輸出 mobil terbesar Jepang, termasuk markas besar Toyota. Di Nagoya juga ada museum industri yang memamerkan sejarah mesin tenun hingga robotika mobil.',
        ),
        (
            'Beda おんしゃ dan 会社 saat めんせつ',
            'Saat mengikuti めんせつ (wawancara kerja) di Jepang, pelamar menyebut perusahaan tujuan secara sopan dengan おんしゃ ("perusahaan Anda") dalam pembicaraan lisan.',
        ),
    ],
    final=[
        read('愛知県は車の輸出において一番です'),
        read('新しい事務所をひらくにあたって、皆にあいさつしました'),
        write('Tulis: "Dalam ekonomi, Nagoya kota yang penting."', '名古屋は経済において大切な町です'),
        kanji_write(('ゆしゅつ', '輸出'), ('けいざい', '経済'), ('かがく', '科学'), ('こうがい', '公害'), ('じむしょ', '事務所')),
    ],
    can=[
        'menyebut bidang atau tempat secara resmi memakai Nにおいて',
        'menyatakan persiapan menjelang awal kegiatan penting memakai にあたって',
        'membaca dan menulis kanji 輸 済 科 害 務',
    ],
)
