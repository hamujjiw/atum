from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-155',
    series='Nagoya · Tahap 6 · Menara TV',
    goals=[
        'menyatakan konsesi ("biarpun / meskipun ... sekalipun") memakai Nにしても',
        'menyatakan dua pilihan yang ujungnya sama ("mau ... atau ..., tetap ...") dengan Nにしろ',
        'mengenal kosakata Menara TV Nagoya, acara TV, dan penampilan',
        'membaca dan menulis 5 kanji N3: 在 王 抱 組 演',
    ],
    warmup=[
        fill('太陽が出るどころか、雨がふりだしました', 'どころか', lead='Lengkapi:', hint='bukannya ..., malah'),
        fill('おおすは安いばかりか、種類も多いです', 'ばかりか', lead='Lengkapi:', hint='bukan cuma'),
        fill('彼は貧しいどころか、金持ちです', '金持ち', lead='Lengkapi:', hint='orang kaya'),
    ],
    vocab=[
        ('Menara TV dan acara', ['terebitou', 'bangumi', 'shutsuen', 'kyoushi', 'houritsu', 'gimu', 'kyoka', 'shounin-approval']),
        ('Orang dan keadaan', ['ousama', 'fuzai', 'daku', 'kyouiku', 'shakai', 'yameru']),
    ],
    trace=['fuzai', 'bangumi'],
    spell=['terebitou', 'shutsuen'],
    patterns=[
        Pattern(
            'ni-shitemo',
            'Nにしても: biarpun / meskipun N sekalipun',
            'N / V(biasa) + にしても + prinsip / saran',
            examples=['王様にしても、ルールは守るべきです', '忙しいにしても、れんらくは欲しいです'],
            body='Gunakan *にしても* untuk mengakui satu keadaan atau contoh ekstrem ("biarpun raja", "biarpun sibuk", "biarpun cuma gendong anak") lalu menegaskan kewajiban atau saran yang tetap berlaku.',
            tips=[
                'Di depan にしても, kata benda, kata sifat い, dan kata kerja bentuk biasa langsung menempel tanpa だ (王様にしても, 忙しいにしても, 抱くにしても).',
            ],
            exercise=[
                fill('王様にしても、ルールは守るべきです', 'にしても', hint='biarpun'),
                order('子供を抱くにしても、荷物が多いと大変です', ['子供を', '抱くにしても、', '荷物が多いと', '大変です']),
                write('Tulis: "Biarpun sibuk, saya tetap ingin dikabari."', '忙しいにしても、れんらくは欲しいです'),
            ],
        ),
        Pattern(
            'ni-shiro',
            'Nにしろ: mau ... maupun ..., sama saja',
            'A + にしろ + B + にしろ + kesimpulan yang sama',
            examples=['番組に出演するにしろしないにしろ、れんらくをください'],
            body='Pola *にしろ* sering dipakai berpasangan (*AにしろBにしろ*) untuk menyatakan bahwa dari dua pilihan yang ada, tindakan atau hasilnya tetap sama ("mau tampil atau tidak, tetap beri kabar"). Dipakai tunggal pun berarti "biarpun".',
            tips=[
                'にしろ mirip にしても, tetapi bentuk berpasangan Vするにしろしないにしろ sangat khas untuk menegaskan "pilih mana pun sama saja".',
            ],
            exercise=[
                fill('番組に出演するにしろしないにしろ、れんらくをください', 'にしろ', hint='mau ... maupun'),
                order('番組に出演するにしろしないにしろ、れんらくをください', ['番組に', '出演するにしろ', 'しないにしろ、', 'れんらくをください']),
                write('Tulis: "Baik dewasa maupun anak, perlu tiket."', '大人にしろ子供にしろ、チケットが必要です'),
            ],
        ),
    ],
    kanji_words={
        '在': [('不在', 'ふざい', 'tidak ada di tempat')],
        '王': [('王様', 'おうさま', 'raja')],
        '抱': [('抱く', 'だく', 'menggendong, memeluk')],
        '組': [('番組', 'ばんぐみ', 'acara TV')],
        '演': [('出演', 'しゅつえん', 'tampil (di acara)')],
    },
    dialog={
        'title': 'Undangan syuting di Menara TV Nagoya',
        'intro': 'Sato mendapat tawaran tampil di acara lokal dekat Menara TV Nagoya dan berdiskusi dengan Rina soal aturan dan jadwal.',
        'lines': [
            ('Rina', '番組に出演するにしろしないにしろ、れんらくをください'),
            ('Sato', '忙しいにしても、れんらくは欲しいです'),
            ('Rina', '王様にしても、ルールは守るべきです'),
            ('Sato', '大人にしろ子供にしろ、チケットが必要です'),
        ],
        'questions': [
            ask('Apa yang diminta Rina apa pun keputusan Sato soal acara TV itu?', 'Tetap memberi kabar (れんらくをください).'),
            ask('Siapa saja yang perlu tiket menurut Sato?', 'Baik dewasa maupun anak-anak (大人にしろ子供にしろ).'),
        ],
    },
    culture=[
        (
            'Menara TV Nagoya (Chubu Electric Power MIRAI TOWER)',
            'テレビとう di kawasan Sakae adalah menara siaran TV pertama yang dibangun di Jepang pada tahun 1954! Kini menara bersejarah ini menjadi landmark lampu malam di tengah Taman Hisaya Odori.',
        ),
        (
            'Pentingnya memberi kabar meski 不在',
            'Di Jepang, kebiasaan memberi kabar lebih awal bila tidak ada di tempat (不在) atau berhalangan hadir dianggap etika dasar agar rekan kerja maupun pengirim paket tidak menunggu sia-sia.',
        ),
    ],
    final=[
        read('王様にしても、ルールは守るべきです'),
        read('番組に出演するにしろしないにしろ、れんらくをください'),
        write('Tulis: "Biarpun cuma gendong anak, kalau barangnya banyak repot."', '子供を抱くにしても、荷物が多いと大変です'),
        kanji_write(('ふざい', '不在'), ('おうさま', '王様'), ('だく', '抱く'), ('ばんぐみ', '番組'), ('しゅつえん', '出演')),
    ],
    can=[
        'menyatakan konsesi atau syarat tetap berlaku memakai Nにしても',
        'menyatakan dua pilihan berujung sama memakai Nにしろ',
        'membaca dan menulis kanji 在 王 抱 組 演',
    ],
)
