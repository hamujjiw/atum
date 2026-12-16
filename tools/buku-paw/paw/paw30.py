from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-30',
    series='Hiroshima · Tahap 3 · Keahlian dan minta tolong',
    goals=[
        'membentuk kata kerja bentuk て untuk Grup 2 dan Grup 3 (あけて, しめて, みて, して, きて)',
        'meminta tolong atau mempersilakan dengan sopan memakai Vてください',
        'memakai kata ちょっと untuk memperhalus permintaan',
        'membaca dan menulis 2 kanji: 今 休',
    ],
    warmup=[
        fill('友だちは料理が上手です', '上手', lead='Lengkapi:', hint='pandai'),
        fill('仕事は大変ですが、楽しいです', 'ですが', lead='Lengkapi:', hint='tetapi'),
        fill('駅に近いですが、静かです', '静か', lead='Lengkapi:', hint='tenang'),
    ],
    vocab=[
        ('Kata kerja tindakan', ['open-tr', 'open-tr-masu', 'close-tr', 'close-tr-masu', 'turn-on', 'turn-on-masu', 'show-v', 'show-masu']),
        ('Bentuk て', ['open-te', 'close-te', 'turn-on-te', 'show-te', 'watch-te', 'come-te', 'do-te']),
        ('Istirahat dan penghalus', ['break-n', 'chotto']),
    ],
    trace=['open-te', 'close-te', 'chotto'],
    spell=['turn-on-te', 'show-te', 'break-n', 'come-te'],
    patterns=[
        Pattern(
            'te-kudasai',
            'Vてください: meminta tolong dan mempersilakan dengan sopan',
            'V bentuk て + ください',
            examples=[
                '窓を開けてください',
                'ドアを閉めてください',
                'きっぷを見せてください',
                'テレビをつけてください',
                'ちょっときゅうけいをしてください',
            ],
            body='Untuk meminta tolong atau mempersilakan seseorang melakukan sesuatu ("tolong buka ...", "silakan '
                 'istirahat"), ubah kata kerja ke *bentuk て* lalu tambahkan *ください*. Pada Grup 2 (あけます, しめます, '
                 'つけます, みせます, みます) dan Grup 3 (します, きます), caranya sangat mudah: cukup ganti *ます* '
                 'menjadi *て* (*あけて*, *しめて*, *つけて*, *みせて*, *みて*, *して*, *きて*).',
            tips=[
                'Jangan menempelkan ください ke bentuk ます: bukan ✗{あけますください}, melainkan あけて + ください.',
                'Menambahkan ちょっと ("sebentar") di awal membuat permintaan terasa lebih lembut dan ramah.',
            ],
            exercise=[
                fill('窓を開けてください', '開けて', hint='buka (bentuk て)'),
                fill('テレビをつけてください', 'つけて', hint='nyalakan (bentuk て)'),
                order('きっぷを見せてください', ['きっぷ', 'を', '見せて', 'ください']),
                write('Tulis: "Silakan istirahat sejenak."', 'ちょっときゅうけいをしてください'),
            ],
        ),
    ],
    kanji_words={
        '今': [('今', 'いま', 'sekarang')],
        '休': [('休む', 'やすむ', 'istirahat')],
    },
    dialog={
        'title': 'Naik feri ke pulau',
        'intro': 'Rina dan Tanaka bersiap naik feri menuju pulau wisata di Hiroshima.',
        'lines': [
            ('Rina', '島はすてきですから、フェリーで行きます'),
            ('Petugas', 'きっぷを見せてください'),
            ('Rina', '窓を開けてください'),
            ('Tanaka', 'ドアを閉めてください'),
            ('Tanaka', 'ちょっときゅうけいをしてください'),
        ],
        'questions': [
            ask('Mengapa Rina pergi naik feri?', 'Karena pulaunya indah sekali.'),
            ask('Apa yang diminta petugas kepada penumpang?', 'Memperlihatkan tiket (きっぷを見せてください).'),
            ask('Apa ajakan Tanaka di akhir percakapan?', 'Silakan beristirahat sejenak (ちょっときゅうけいをしてください).'),
        ],
    },
    culture=[
        (
            'Bedanya Nをください dan Vてください',
            'Pada pelajaran belanja dulu, kamu sudah mengenal Nをください ("tolong beri barang N"). Kali ini Vてください '
            'memakai kata kerja bentuk て untuk meminta tindakan ("tolong lakukan V").',
        ),
        (
            'Kesopanan saat meminta tolong',
            'Meskipun Vてください sudah sopan, kepada orang yang baru dikenal biasanya orang Jepang mengawali kalimat '
            'dengan すみません ("permisi, maaf") sebelum mengucapkan permintaan.',
        ),
    ],
    final=[
        read('ドアを閉めてください'),
        read('島はすてきですから、フェリーで行きます'),
        write('Tulis: "Tolong nyalakan TV-nya."', 'テレビをつけてください'),
        kanji_write(('いま', '今'), ('やすむ', '休む')),
    ],
    can=[
        'mengubah kata kerja Grup 2 dan Grup 3 ke bentuk て',
        'meminta tolong atau mempersilakan memakai Vてください',
        'memperhalus permintaan dengan ちょっと',
        'membaca dan menulis kanji 今 休',
    ],
    minutes=35,
)
