from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-158',
    series='Nagoya · Tahap 7 · Pabrik mobil',
    goals=[
        'menyatakan tindakan yang memenuhi harapan atau permintaan memakai Nにこたえて',
        'membentuk kata kerja bermakna "masuk ke dalam" atau "mendalam" dengan V(ます)こむ',
        'mengenal kosakata dunia kerja pabrik, kemampuan, harapan, dan tanggung jawab',
        'membaca dan menulis 5 kanji N3: 能 御 進 責 線',
    ],
    warmup=[
        fill('名古屋は経済において大切な町です', 'において', lead='Lengkapi:', hint='dalam bidang'),
        fill('新しい事務所をひらくにあたって、皆にあいさつしました', 'にあたって', lead='Lengkapi:', hint='dalam rangka'),
        fill('工場で働くにあたって、ルールを調べました', 'ルール', lead='Lengkapi:', hint='aturan'),
    ],
    vocab=[
        ('Harapan dan kinerja', ['nouryoku', 'youbou', 'fan', 'kitai', 'kawarimashita', 'sekinin', 'migaku', 'nobasu', 'susumeru']),
        ('Kata kerja 〜こむ', ['omoikonde-imashita', 'kakikomimasu', 'tobikomimashita', 'nyuuryoku', 'gamen', 'kumitateru', 'settei']),
    ],
    trace=['kitai', 'sekinin'],
    spell=['nouryoku', 'youbou'],
    patterns=[
        Pattern(
            'ni-kotaete',
            'Nにこたえて: memenuhi / menanggapi N',
            'N (要望 / 期待 / 声) + にこたえて + usaha / hasil',
            examples=['お客さんの要望にこたえて、新しい車を作りました', '皆の声にこたえて、食堂のメニューが変わりました'],
            body='Gunakan *Nにこたえて* untuk tindakan nyata yang dibuat demi *memenuhi* permintaan pelanggan (*要望*), harapan (*期待*), atau suara banyak orang (*皆の声*).',
            tips=[
                'N di depan にこたえて bukan pertanyaan ujian biasa, melainkan harapan, dukungan, atau permintaan banyak pihak.',
            ],
            exercise=[
                fill('お客さんの要望にこたえて、新しい車を作りました', 'にこたえて', hint='memenuhi'),
                order('皆の声にこたえて、食堂のメニューが変わりました', ['皆の声に', 'こたえて、', '食堂のメニューが', '変わりました']),
                write('Tulis: "Memenuhi harapan penggemar, dia berusaha sekuat tenaga."', 'ファンの声にこたえて、彼は精一杯がんばります'),
            ],
        ),
        Pattern(
            'komu',
            'V(ます)こむ: masuk ke dalam / melakukan sampai mendalam',
            'V(akar ます) + こむ（込む）',
            examples=['彼は責任が私にあると思い込んでいました', '名前と住所を書き込みます'],
            body='Akhiran *こむ* (*込む*) menambah dua nuansa pada kata kerja: (1) gerak fisik masuk ke dalam (*飛び込みました* = melompat masuk, *書き込みます* = menuliskan ke dalam formulir) atau (2) keadaan yang masuk terlalu dalam (*思い込んでいました* = terlanjur yakin keliru).',
            tips=[
                '思い込んでいました hampir selalu berarti berkeyakinan kuat yang ternyata keliru atau salah sangka.',
            ],
            exercise=[
                fill('名前と住所を書き込みます', '書き込みます', hint='mengisi tulisan'),
                order('彼は責任が私にあると思い込んでいました', ['彼は', '責任が私にあると', '思い込んで', 'いました']),
                write('Tulis: "Saya melompat masuk ke kolam renang."', 'プールに飛び込みました'),
            ],
        ),
    ],
    kanji_words={
        '能': [('能力', 'のうりょく', 'kemampuan')],
        '御': [('御社', 'おんしゃ', 'perusahaan Anda')],
        '進': [('進んでいる', 'すすんでいる', 'maju')],
        '責': [('責任', 'せきにん', 'tanggung jawab')],
        '線': [('水平線', 'すいへいせん', 'garis cakrawala laut')],
    },
    dialog={
        'title': 'Perbaikan produk di pabrik mobil',
        'intro': 'Di sela kerja di perusahaan manufaktur Aichi, Tanaka dan Rina membahas masukan pelanggan dan formulir tugas.',
        'lines': [
            ('Tanaka', 'お客さんの要望にこたえて、新しい車を作りました'),
            ('Rina', '皆の声にこたえて、食堂のメニューが変わりました'),
            ('Rina', 'ファンの声にこたえて、彼は精一杯がんばります'),
            ('Tanaka', '彼は責任が私にあると思い込んでいました'),
            ('Rina', '名前と住所を書き込みます'),
        ],
        'questions': [
            ask('Kenapa pabrik membuat mobil baru dan kantin mengubah menunya?', 'Untuk memenuhi permintaan pelanggan (要望にこたえて) dan menanggapi suara semua orang (皆の声にこたえて).'),
            ask('Apa kesalahpahaman yang diyakini orang yang diceritakan Tanaka?', 'Ia keliru meyakini bahwa tanggung jawabnya ada pada Tanaka (責任が私にあると思い込んでいました).'),
        ],
    },
    culture=[
        (
            'Semangat "Kaizen" di pabrik Aichi',
            'Pabrik-pabrik di Aichi memopulerkan filosofi perbaikan terus-menerus (Kaizen): masukan kecil dari pekerja maupun 要望 pelanggan dicatat dan langsung dipakai menyempurnakan produk serta kantin kerja.',
        ),
        (
            'Nuansa gerak masuk pada kata kerja 込む',
            'Di Jepang, akhiran 込む sering membentuk kata kerja sehari-hari yang konkret: 書き込みます dipakai saat mengisi formulir pendaftaran atau layanan, sedangkan 飛び込みました (seperti プールに飛び込みました) menggambarkan gerakan melompat masuk ke dalam air.',
        ),
    ],
    final=[
        read('お客さんの要望にこたえて、新しい車を作りました'),
        read('彼は責任が私にあると思い込んでいました'),
        write('Tulis: "Saya mengisi nama dan alamat."', '名前と住所を書き込みます'),
        kanji_write(('のうりょく', '能力'), ('おんしゃ', '御社'), ('すすんでいる', '進んでいる'), ('せきにん', '責任'), ('すいへいせん', '水平線')),
    ],
    can=[
        'menyatakan tindakan yang memenuhi harapan/permintaan memakai Nにこたえて',
        'memahami dan memakai kata kerja majemuk V(ます)込む',
        'membaca dan menulis kanji 能 御 進 責 線',
    ],
)
