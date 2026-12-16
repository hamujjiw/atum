from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-42',
    series='Hiroshima · Tahap 9 · Pengalaman dan perubahan',
    goals=[
        'menyatakan urutan tegas "setelah V1, lalu V2" memakai V1てから、V2',
        'menyatakan perubahan keadaan ("menjadi ...") memakai 〜くなります dan 〜になります',
        'menjawab "belum pernah sama sekali" dengan いいえ、いちどもありません',
    ],
    warmup=[
        fill('みやじまへ行ったことがあります', '行った', lead='Lengkapi:', hint='pernah pergi'),
        fill('ふじさんに登ったことがありますか', 'ことがありますか', lead='Lengkapi:', hint='apakah pernah'),
        fill('はい、いちどあります', 'いちど', lead='Lengkapi:', hint='sekali'),
    ],
    vocab=[
        ('Urutan setelah (Vてから)', ['go-te-kara', 'eat-te-kara', 'return-te-kara', 'wash-te-kara', 'toki', 'line-up']),
        ('Perubahan keadaan (なる)', ['naru-v', 'naru-masu', 'naru-mashita', 'warm-ku', 'cold-ku', 'skilled-ni']),
    ],
    trace=['eat-te-kara', 'naru-masu', 'warm-ku'],
    spell=['return-te-kara', 'line-up', 'cold-ku', 'skilled-ni'],
    patterns=[
        Pattern(
            'te-kara',
            'V1てから、V2: urutan tegas ("setelah selesai V1, baru V2")',
            'V1 bentuk て + から、 + V2',
            examples=[
                'ばんごはんを食べてから、薬を飲みます',
                '家へ帰ってから、しゅくだいをします',
                'へいわこうえんへ行ってから、お城を見ます',
            ],
            body='Tambahkan *から* tepat di belakang kata kerja bentuk *て* untuk menegaskan bahwa kegiatan pertama '
                 'selesai dulu, baru dilanjutkan kegiatan kedua (*食べてから* "setelah makan", *帰ってから* "setelah '
                 'pulang", *行ってから* "setelah pergi"). Berbeda dari V1て、V2 biasa, *てから* menekankan urutannya.',
            tips=[
                'Jangan tertukar: から sesudah です/ます berarti "karena", sedangkan から tepat sesudah bentuk て berarti "setelah".',
            ],
            exercise=[
                fill('ばんごはんを食べてから、薬を飲みます', '食べてから', hint='setelah makan'),
                order('家へ帰ってから、しゅくだいをします', ['家へ', '帰ってから、', 'しゅくだいを', 'します']),
                write('Tulis: "Setelah mencuci (tangan), saya sarapan."', '洗ってから朝ご飯を食べます'),
            ],
        ),
        Pattern(
            'ni-naru',
            'いAくなります・なA/Nになります: perubahan keadaan ("menjadi ...")',
            'sifat い: ganti い → くなります · sifat な / kata benda: + になります',
            examples=[
                '春はあたたかくなります',
                '日本語が上手になりました',
            ],
            body='Kata kerja *なる* (*なります* / *なりました*) berarti "menjadi". Untuk kata sifat *い*, ganti い '
                 'menjadi *く* sebelum なります (*あたたかく* + なります, *さむく* + なります). Untuk kata sifat *な* '
                 'dan *kata benda*, tambahkan *に* sebelum なります (*じょうずに* + なりました, 先生 + に + なりました).',
            tips=[
                'Jangan menempelkan に ke kata sifat い: bukan ✗{あたたかいになります}, melainkan あたたかくなります.',
            ],
            exercise=[
                fill('春はあたたかくなります', 'あたたかく', hint='menjadi hangat'),
                order('日本語が上手になりました', ['日本語が', '上手に', 'なりました']),
                write('Tulis: "Teman saya menjadi guru."', '友だちは先生になりました'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Jadwal sore dan perkembangan belajar',
        'intro': 'Rina menceritakan rencana kunjungannya di Hiroshima dan kemajuan belajarnya kepada Tanaka.',
        'lines': [
            ('Rina', 'へいわこうえんへ行ってから、お城を見ます'),
            ('Tanaka', '春はあたたかくなります'),
            ('Rina', '家へ帰ってから、しゅくだいをします'),
            ('Tanaka', '日本語が上手になりました'),
            ('Tanaka', 'ふじさんに登ったことがありますか'),
            ('Rina', 'いいえ、いちどもありません'),
        ],
        'questions': [
            ask('Apa urutan rencana jalan-jalan Rina?', 'Pergi ke Taman Perdamaian dulu, baru melihat kastel.'),
            ask('Apa yang akan dilakukan Rina setelah pulang ke rumah?', 'Mengerjakan PR (しゅくだいをします).'),
            ask('Apakah Rina pernah mendaki Gunung Fuji dalam percakapan ini?', 'Belum pernah sekali pun (いいえ、いちどもありません).'),
        ],
    },
    culture=[
        (
            'Budaya mengantre (ならぶ) di tempat umum',
            'Di peron stasiun, kedai okonomiyaki populer, maupun loket tiket di Jepang, orang selalu tertib ならぶ '
            'sesuai garis di lantai tanpa menyelak antrean.',
        ),
        (
            'Perubahan musim dan suhu di Jepang',
            'Orang Jepang sangat peka pada perubahan musim. Kalimat seperti 春はあたたかくなります ("musim semi menjadi '
            'hangat") sering membuka obrolan ramah sehari-hari.',
        ),
    ],
    final=[
        read('ばんごはんを食べてから、薬を飲みます'),
        read('お祭りで花火を見たことがあります'),
        write('Tulis: "Sudah menjadi malam."', 'もう夜になりました'),
        write('Tulis: "Teman saya menjadi guru."', '友だちは先生になりました'),
    ],
    can=[
        'menjelaskan urutan tegas dua kegiatan memakai V1てから、V2',
        'menjelaskan perubahan keadaan dengan いAくなります dan なA/Nになります',
        'menolak pengalaman secara tegas dengan いいえ、いちどもありません',
    ],
    minutes=35,
)
