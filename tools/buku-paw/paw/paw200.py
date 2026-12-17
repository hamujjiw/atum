from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-200',
    series='Yokohama · Tahap 4 · Pasar dan kerja tim',
    goals=[
        'menyatakan capaian di usia muda atau dua peran sekaligus memakai Nにして',
        'menyimpulkan sifat umum atau hakikat sesuatu ("begitulah ...") dengan 〜というものだ',
        'mengenal kosakata prestasi, kekompakan tim, mata uang, dan perbankan',
        'membaca dan menulis 5 kanji N2: 挑 遂 績 貨 幣',
    ],
    warmup=[
        fill('改正にもとづいて、支援の内容が変わります', 'にもとづいて', lead='Lengkapi:', hint='berdasarkan'),
        fill('営業にかけては、彼は会社でいちばん強いです', 'にかけては', lead='Lengkapi:', hint='kalau soal'),
        fill('料理の知識にかけては、先生がすばらしいです', 'にかけては', lead='Lengkapi:', hint='kalau soal'),
    ],
    vocab=[
        ('Prestasi dan kolaborasi', ['togeru', 'tassei', 'danketsu', 'dandori', 'hojo', 'torikumu', 'kyoudou']),
        ('Mata uang dan bank', ['tsuuka', 'shihei', 'kawase', 'shikin', 'kouza', 'zandaka']),
    ],
    trace=['togeru', 'hojo'],
    spell=['tsuuka', 'kouza'],
    patterns=[
        Pattern(
            'ni-shite',
            'Nにして: masih ... saja / sekaligus',
            'N(usia/peran/status) + にして + capaian/peran kedua',
            examples=['彼は学生にして、大きな成長を遂げることができました', '横浜は貿易の町にして、芸術の町でもあります'],
            body='Pola *にして* punya dua fungsi utama bernada resmi: menyoroti capaian mengejutkan pada tahap atau usia tertentu ("masih mahasiswa saja sudah ..."), serta menggabungkan dua peran sekaligus ("sekaligus juga ...").',
            tips=[
                'Saat menggabungkan dua peran setara, kalimat belakang biasanya diakhiri でもあります (seperti 芸術の町でもあります).',
                'Saat menyoroti usia atau status, isinya selalu pencapaian yang melampaui dugaan umum, bukan hal biasa.',
            ],
            exercise=[
                fill('彼は学生にして、大きな成長を遂げることができました', 'にして', hint='masih ... saja'),
                order('横浜は貿易の町にして、芸術の町でもあります', ['横浜は', '貿易の町', 'にして、', '芸術の町でも', 'あります']),
                write('Tulis: "Yokohama kota perdagangan sekaligus kota seni."', '横浜は貿易の町にして、芸術の町でもあります'),
            ],
        ),
        Pattern(
            'to-iu-mono-da',
            '〜というものだ: memang begitulah ...',
            'N / V(biasa) / A(biasa) + というものだ / というものです',
            examples=['通貨と紙幣をしるのは貿易のきほんというものです', '努力してせいこうするのが成長というものです'],
            body='Gunakan *というものだ* di akhir kalimat untuk merangkum hakikat, definisi alami, atau kebenaran umum dari suatu hal. Nuansanya tegas dan bijak, seperti berkata "memang begitulah yang namanya ...".',
            tips=[
                'Sering dipakai dengan subjek berpola "...のが N というものです" untuk menegaskan makna sejati dari kata benda N.',
                'Untuk percakapan sopan, gunakan bentuk というものです agar terdengar rapi tanpa terlalu menggurui.',
            ],
            exercise=[
                fill('通貨と紙幣をしるのは貿易のきほんというものです', 'というものです', hint='itulah'),
                order('努力してせいこうするのが成長というものです', ['努力して', 'せいこうするのが', '成長', 'というものです']),
                write('Tulis: "Berusaha keras lalu berhasil, begitulah bertumbuh."', '努力してせいこうするのが成長というものです'),
            ],
        ),
    ],
    kanji_words={
        '挑': [('挑戦', 'ちょうせん', 'tantangan')],
        '遂': [('遂げる', 'とげる', 'menuntaskan')],
        '績': [('成績', 'せいせき', 'prestasi, nilai')],
        '貨': [('通貨', 'つうか', 'mata uang')],
        '幣': [('紙幣', 'しへい', 'uang kertas')],
    },
    dialog={
        'title': 'Dua wajah Yokohama dan dasar ekonomi',
        'intro': 'Sambil melintas di distrik bank bersejarah Bashamichi, Rina dan Tanaka membahas pesona ganda Yokohama, pertumbuhan diri, serta pentingnya mengenal mata uang.',
        'lines': [
            ('Rina', '横浜は貿易の町にして、芸術の町でもあります'),
            ('Tanaka', '彼は学生にして、大きな成長を遂げることができました'),
            ('Rina', '努力してせいこうするのが成長というものです'),
            ('Tanaka', '通貨と紙幣をしるのは貿易のきほんというものです'),
            ('Rina', 'かわせがかわればぶっかもかわるのが経済というものです'),
        ],
        'questions': [
            ask('Dua identitas apa yang dimiliki Yokohama menurut Rina?', 'Kota perdagangan sekaligus kota seni (貿易の町 dan 芸術の町).'),
            ask('Apa yang terjadi pada harga barang jika kurs berubah?', 'Harga barang pun ikut berubah (ぶっかもかわる).'),
        ],
    },
    culture=[
        (
            'Museum Sejarah Prefektur Kanagawa',
            'Berdiri di bekas gedung Yokohama Specie Bank dari tahun 1904, bangunan berkubah neoklasik ini menyimpan jejak peran Yokohama dalam 貿易 internasional dan pertukaran 通貨 sejak era Meiji.',
        ),
        (
            'Bashamichi, jalan kereta kuda bersejarah',
            'Nama Bashamichi berarti "jalan kereta kuda" yang dulu menghubungkan pelabuhan dengan kawasan pemukiman asing. Lampu gas bergaya klasik dan trotoar batanya masih dipertahankan hingga sekarang.',
        ),
    ],
    final=[
        read('彼は学生にして、大きな成長を遂げることができました'),
        read('かわせがかわればぶっかもかわるのが経済というものです'),
        write('Tulis: "Yokohama kota perdagangan sekaligus kota seni."', '横浜は貿易の町にして、芸術の町でもあります'),
        kanji_write(('ちょうせん', '挑戦'), ('とげる', '遂げる'), ('せいせき', '成績'), ('つうか', '通貨'), ('しへい', '紙幣')),
    ],
    can=[
        'menyatakan capaian mengejutkan atau dua peran sekaligus memakai Nにして',
        'menyimpulkan sifat umum atau hakikat sesuatu memakai 〜というものだ',
        'membaca dan menulis kanji 挑 遂 績 貨 幣',
    ],
)
