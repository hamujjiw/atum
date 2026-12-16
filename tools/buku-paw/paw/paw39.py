from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-39',
    series='Hiroshima · Tahap 8 · Aturan dan kemampuan',
    goals=[
        'menyatakan kewajiban memakai Vなければなりません ("harus ...")',
        'menyatakan pengecualian memakai Vなくてもいいです ("tidak perlu ...")',
        'menyebut batas waktu kewajiban dengan までに ("paling lambat")',
    ],
    warmup=[
        fill('パスポートを忘れないでください', '忘れないで', lead='Lengkapi:', hint='jangan lupa'),
        fill('しんぱいしないでください', 'しないで', lead='Lengkapi:', hint='jangan khawatir'),
        fill('さくらの花にさわらないでください', 'さわらないで', lead='Lengkapi:', hint='jangan menyentuh'),
    ],
    vocab=[
        ('Aturan dan batas waktu', ['rule-n', 'decide-v', 'keep-rule', 'remember-v', 'by-time', 'all-n', 'surely']),
        ('Kewajiban dan pengecualian', ['pay-nai', 'return-obj-nai', 'take-off-nai', 'drink-nakereba', 'return-nakereba', 'pay-nakutemo', 'take-off-nakutemo', 'go-nakutemo']),
    ],
    trace=['by-time', 'surely', 'drink-nakereba'],
    spell=['rule-n', 'all-n', 'remember-v', 'pay-nakutemo'],
    patterns=[
        Pattern(
            'nakereba',
            'Vなければなりません: menyatakan kewajiban ("harus ...")',
            'V bentuk ない: ganti い → ければなりません',
            examples=[
                '毎日薬を飲まなければなりません',
                '明日までに本を返さなければなりません',
                '全部返さなければなりません',
                '水を飲まなければなりません',
            ],
            body='Untuk menyatakan sesuatu yang *harus* dilakukan, mulai dari kata kerja *bentuk ない*, lepas い '
                 'terakhir, lalu sambung dengan *ければなりません* (のまない → *のまなければ* + なりません, かえさない '
                 '→ *かえさなければ* + なりません). Pakai *までに* untuk tenggat ("paling lambat besok").',
            tips=[
                'Bedakan まで ("sampai", kegiatan terus berlangsung) dengan までに ("paling lambat", batas akhir selesai).',
            ],
            exercise=[
                fill('毎日薬を飲まなければなりません', '飲まなければ', hint='harus minum'),
                fill('明日までに本を返さなければなりません', 'までに', hint='paling lambat'),
                order('全部返さなければなりません', ['全部', '返さなければ', 'なりません']),
            ],
        ),
        Pattern(
            'nakutemo',
            'Vなくてもいいです: menyatakan tidak perlu ("tidak usah ...")',
            'V bentuk ない: ganti い → くてもいいです',
            examples=[
                '子どもはお金をはらわなくてもいいです',
                'ここでくつをぬがなくてもいいです',
                'くつをぬがなくてもいいですか',
                'はい、ぬがなくてもいいです',
            ],
            body='Untuk menyatakan sesuatu *tidak perlu* dilakukan, lepas い terakhir dari bentuk ない lalu ganti '
                 'dengan *くてもいいです* (はらわない → *はらわなくても* + いいです, ぬがない → *ぬがなくても* + いいです). '
                 'Pola ini sangat berguna saat menanyakan apakah suatu aturan berlaku atau ada pengecualian.',
            tips=[
                'Jangan tertukar: Vてもいいです = "boleh melakukan", sedangkan Vなくてもいいです = "tidak perlu melakukan".',
            ],
            exercise=[
                fill('ここでくつをぬがなくてもいいです', 'ぬがなくても', hint='tidak perlu melepas'),
                order('子どもはお金をはらわなくてもいいです', ['子どもは', 'お金を', 'はらわなくても', 'いいです']),
                write('Tulis: "Besok tidak perlu pergi ke perusahaan."', '明日はかいしゃへ行かなくてもいいです'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Aturan di ruang baca komunitas',
        'intro': 'Rina bertanya aturan masuk dan peminjaman buku kepada petugas balai warga di Hiroshima.',
        'lines': [
            ('Rina', 'くつをぬがなくてもいいですか'),
            ('Petugas', 'はい、ぬがなくてもいいです'),
            ('Rina', 'お金をはらわなくてもいいですか'),
            ('Petugas', 'はい、はらわなくてもいいです'),
            ('Petugas', '明日までに本を返さなければなりません'),
            ('Petugas', '全部返さなければなりません'),
        ],
        'questions': [
            ask('Apakah Rina perlu melepas sepatu dan membayar uang di sana?', 'Tidak perlu melepas sepatu dan tidak perlu membayar.'),
            ask('Kapan batas waktu mengembalikan buku?', 'Paling lambat besok (明日までに).'),
            ask('Apa aturan pengembalian yang ditekankan petugas di akhir?', 'Semuanya harus dikembalikan (全部返さなければなりません).'),
        ],
    },
    culture=[
        (
            'Aturan melepas sepatu di Jepang',
            'Di rumah, penginapan tradisional, dan ruang tatami, sepatu selalu dilepas. Namun di perpustakaan, '
            'museum, dan kafe modern, pengunjung biasanya boleh tetap memakai sepatu — jadi wajar sekali bertanya '
            'くつをぬがなくてもいいですか kalau ragu.',
        ),
        (
            'Ketepatan batas waktu (までに)',
            'Di Jepang, tanggal pengembalian buku, formulir, atau tugas sangat dijaga. Kata までに menegaskan bahwa '
            'tindakan harus tuntas paling lambat pada waktu yang disebutkan.',
        ),
    ],
    final=[
        read('毎日薬を飲まなければなりません'),
        read('子どもはお金をはらわなくてもいいです'),
        write('Tulis: "Harus minum air."', '水を飲まなければなりません'),
        write('Tulis: "Besok tidak perlu pergi ke perusahaan."', '明日はかいしゃへ行かなくてもいいです'),
    ],
    can=[
        'menyatakan kewajiban memakai Vなければなりません',
        'menyatakan tidak perlu memakai Vなくてもいいです',
        'memakai までに untuk batas waktu pengumpulan atau pengembalian',
    ],
    minutes=35,
)
