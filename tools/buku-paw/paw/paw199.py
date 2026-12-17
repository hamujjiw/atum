from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-199',
    series='Yokohama · Tahap 4 · Pasar dan kerja tim',
    goals=[
        'menyatakan tindakan yang disusun berdasarkan data atau aturan memakai Nにもとづいて',
        'memuji keunggulan seseorang di bidang tertentu dengan Nにかけては',
        'mengenal kosakata proyek, kerja tim, revisi aturan, dan perluasan usaha',
        'membaca dan menulis 5 kanji N2: 協 援 促 改 拡',
    ],
    warmup=[
        fill('税金の問題をめぐって、議論がつづいています', 'をめぐって', lead='Lengkapi:', hint='seputar'),
        fill('失敗の経験をふまえて、新しい計画を作りました', 'をふまえて', lead='Lengkapi:', hint='mempertimbangkan'),
        fill('損失の理由をふまえて、解決のほうほうをきめました', 'をふまえて', lead='Lengkapi:', hint='mempertimbangkan'),
    ],
    vocab=[
        ('Kerja tim dan tugas', ['shien', 'buntan', 'renkei', 'suikou', 'chousen', 'seiseki']),
        ('Strategi dan perubahan', ['jisseki', 'kaisei', 'sokushin', 'kakudai', 'shukushou', 'tanshuku']),
    ],
    trace=['shien', 'kaisei'],
    spell=['renkei', 'kakudai'],
    patterns=[
        Pattern(
            'ni-motozuite',
            'Nにもとづいて: berdasarkan data/aturan',
            'N(data/aturan/bukti) + にもとづいて + tindakan/rencana',
            examples=['じっせきにもとづいて、新しい計画を作りました', '改正にもとづいて、支援の内容が変わります'],
            body='Pola *にもとづいて* menyatakan suatu rencana, keputusan, atau aturan disusun berdasarkan landasan resmi seperti data, hasil riset, atau undang-undang. Nuansanya objektif dan rapi, berbeda dari opini pribadi.',
            tips=[
                'Berbeda dari をふまえて (mempertimbangkan pengalaman), にもとづいて menekankan acuan atau standar yang jelas.',
                'Saat menerangkan kata benda di belakangnya, ubah akhiran menjadi bentuk lampau *ni motozuita* sebelum kata benda.',
            ],
            exercise=[
                fill('じっせきにもとづいて、新しい計画を作りました', 'にもとづいて', hint='berdasarkan'),
                order('改正にもとづいて、支援の内容が変わります', ['改正', 'にもとづいて、', '支援の', '内容が', '変わります']),
                write('Tulis: "Berdasarkan revisi aturan, isi dukungan berubah."', '改正にもとづいて、支援の内容が変わります'),
            ],
        ),
        Pattern(
            'ni-kakete-wa',
            'Nにかけては: kalau soal ... (paling jago)',
            'N(bidang/keahlian) + にかけては + pujian tertinggi',
            examples=['営業にかけては、彼は会社でいちばん強いです', '料理の知識にかけては、先生がすばらしいです'],
            body='Gunakan *にかけては* untuk memuji seseorang yang paling unggul dan sulit ditandingi dalam satu bidang khusus. Polanya sering berarti "kalau soal bidang N, dia memang nomor satu atau tak kalah dari siapa pun".',
            tips=[
                'Kalimat belakang hampir selalu bernada pujian tinggi seperti いちばん強いです, だれにもまけません, atau すばらしいです.',
                'Hindari memakai pola ini untuk kelemahan; gunakan khusus untuk keahlian, bakat, atau semangat yang menonjol.',
            ],
            exercise=[
                fill('営業にかけては、彼は会社でいちばん強いです', 'にかけては', hint='kalau soal'),
                order('料理の知識にかけては、先生がすばらしいです', ['料理の知識', 'にかけては、', '先生が', 'すばらしいです']),
                write('Tulis: "Soal pengetahuan masakan, guru itu luar biasa."', '料理の知識にかけては、先生がすばらしいです'),
            ],
        ),
    ],
    kanji_words={
        '協': [('協力', 'きょうりょく', 'kerja sama')],
        '援': [('支援', 'しえん', 'dukungan')],
        '促': [('促進', 'そくしん', 'dorongan, percepatan')],
        '改': [('改正', 'かいせい', 'revisi aturan')],
        '拡': [('拡大', 'かくだい', 'perluasan')],
    },
    dialog={
        'title': 'Rencana tim dan keunggulan rekan',
        'intro': 'Sambil meninjau proyek baru di Yokohama, Tanaka dan Rina menyusun langkah berdasarkan rekam jejak dan saling memuji kekuatan anggota tim.',
        'lines': [
            ('Tanaka', '取引のけっかをふまえて、販売の計画を考えます'),
            ('Rina', 'じっせきにもとづいて、新しい計画を作りました'),
            ('Tanaka', '改正にもとづいて、支援の内容が変わります'),
            ('Rina', '営業にかけては、彼は会社でいちばん強いです'),
            ('Tanaka', '彼は挑戦するきもちにかけては、だれにもまけません'),
        ],
        'questions': [
            ask('Apa yang berubah berdasarkan revisi aturan?', 'Isi dukungannya berubah (支援の内容が変わります).'),
            ask('Dalam dua hal apa rekan mereka dipuji oleh Rina dan Tanaka?', 'Dalam penjualan (営業) dan semangat menantang (挑戦するきもち).'),
        ],
    },
    culture=[
        (
            'Pacifico Yokohama dan ruang pameran bisnis',
            'Kompleks konferensi Pacifico Yokohama di tepi teluk punya gedung hotel berbentuk layar kapal. Tempat ini rutin menjadi tuan rumah rapat internasional, pameran industri, dan kerja sama bisnis.',
        ),
        (
            'Budaya kerja sama di kantor Jepang',
            'Dalam proyek tim di Jepang, keputusan jarang diambil sepihak. Karyawan mengutamakan diskusi awal, 協力 antarbagian, dan evaluasi berbasis じっせき sebelum menjalankan rencana skala besar.',
        ),
    ],
    final=[
        read('研究のけっかにもとづいて、販売の促進を始めます'),
        read('営業にかけては、彼は会社でいちばん強いです'),
        write('Tulis: "Berdasarkan revisi aturan, isi dukungan berubah."', '改正にもとづいて、支援の内容が変わります'),
        kanji_write(('きょうりょく', '協力'), ('しえん', '支援'), ('そくしん', '促進'), ('かいせい', '改正'), ('かくだい', '拡大')),
    ],
    can=[
        'menyatakan tindakan berdasarkan data atau aturan memakai Nにもとづいて',
        'memuji keunggulan seseorang di satu bidang memakai Nにかけては',
        'membaca dan menulis kanji 協 援 促 改 拡',
    ],
)
