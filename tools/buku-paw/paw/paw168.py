from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-168',
    series='Nagoya · Tahap 12 · Pamit dari Nagoya',
    goals=[
        'mengungkapkan pertentangan dalam satu subjek ("meskipun ..., tetap ...") memakai 〜ながらも',
        'menyatakan tekad kuat tidak akan mengulangi sesuatu ("tidak akan ...") dengan 〜まい',
        'mengenal kosakata perpisahan Nagoya, dukungan keluarga, dan penutup N3',
        'membaca dan menulis 5 kanji N3: 支 退 存 殺 婦',
    ],
    warmup=[
        fill('彼は警察官に話そうとしません', 'としません', lead='Lengkapi:', hint='tidak mau'),
        fill('政治の話には賛成しかねます', 'かねます', lead='Lengkapi:', hint='sulit untuk'),
        fill('子供は野菜を食べようとしません', 'としません', lead='Lengkapi:', hint='tidak mau'),
    ],
    vocab=[
        ('Keluarga dan dukungan', ['fuufu', 'sasaeru', 'sasaete', 'musubu', 'maneku', 'tatamu', 'kawakasu']),
        ('Berita dan tekad', ['satsujin', 'nidoto', 'mushiro', 'tada', 'terasu', 'mageru', 'tsutsumu']),
    ],
    trace=['fuufu', 'nidoto'],
    spell=['sasaeru', 'satsujin'],
    patterns=[
        Pattern(
            'nagara-mo',
            '〜ながらも: meskipun ..., tetap ...',
            'V(akar ます) / いA / N + ながらも + keadaan bertentangan',
            examples=['貧しいながらも、夫婦は幸せです', '小さな店ながらも、町を支える店です'],
            body='Tambahkan *も* pada *ながら* menjadi *ながらも* untuk membentuk arti "meskipun ..., tetap ..." pada *subjek yang sama* ("meski miskin, pasangan itu bahagia", "meski toko kecil, toko ini menopang kota").',
            tips=[
                'Kata kerja memakai akar ます untuk keadaan atau proses yang berlangsung (bukan aksi sesaat), sedangkan kata sifat い dan kata benda langsung menempel (貧しいながらも, 小さな店ながらも).',
                'Dalam ungkapan "sayangnya ..." (*zannen nagara*), akhiran yang dipakai adalah ながら tanpa も.',
            ],
            exercise=[
                fill('貧しいながらも、夫婦は幸せです', 'ながらも', hint='meskipun'),
                order('小さな店ながらも、町を支える店です', ['小さな店', 'ながらも、', '町を支える', '店です']),
                write('Tulis: "Meski toko kecil, toko ini menopang kota."', '小さな店ながらも、町を支える店です'),
            ],
        ),
        Pattern(
            'mai',
            'Vまい: tekad "tidak akan pernah ... lagi"',
            'Grup 1: V(kamus) + まい · Grup 2: V(akar ない) + まい',
            examples=['二度とうそはつくまい', '名古屋のことはわすれまい'],
            body='Akhiran *まい* menyatakan tekad batin yang tegas dan bergaya tertulis untuk *tidak akan melakukan* sesuatu lagi (*二度とうそはつくまい* = aku tidak akan bohong lagi). Pada kaidah baku, Grup 1 memakai bentuk kamus (*つく* + *まい*), Grup 2 memakai akar ない (*忘れ* + *まい*, *見* + *まい*), sedangkan kata tak beraturan *する* menjadi *sumai / しまい* dan *来る* menjadi *komai*.',
            tips=[
                'まい sering berpasangan dengan 二度と ("tidak akan untuk kedua kalinya") untuk memperkuat sumpah atau tekad pribadi.',
                'Untuk Grup 2, bentuk baku memakai akar ない seperti わすれまい dan 見まい (bukan bentuk kamus).',
            ],
            exercise=[
                fill('二度とうそはつくまい', 'まい', hint='tidak akan'),
                order('名古屋のことはわすれまい', ['名古屋の', 'ことは', 'わすれまい']),
                write('Tulis: "Aku tidak akan melupakan Nagoya."', '名古屋のことはわすれまい'),
            ],
        ),
    ],
    kanji_words={
        '支': [('支える', 'ささえる', 'mendukung, menopang')],
        '退': [('引退', 'いんたい', 'pensiun')],
        '存': [('存じます', 'ぞんじます', 'mengira, merasa (rendah hati)')],
        '殺': [('殺人', 'さつじん', 'pembunuhan')],
        '婦': [('夫婦', 'ふうふ', 'suami istri')],
    },
    dialog={
        'title': 'Pamit dari Nagoya, tuntas perjalanan N3',
        'intro': 'Di hari terakhirnya di Nagoya sekaligus penutup perjalanan N3 dari Osaka, Kyoto, hingga Nagoya, Rina berpamitan kepada Tanaka sambil mengenang toko kecil langganan mereka.',
        'lines': [
            ('Tanaka', '小さな店ながらも、町を支える店です'),
            ('Rina', '貧しいながらも、夫婦は幸せです'),
            ('Tanaka', 'お別れはさびしいですが、また会いましょう'),
            ('Rina', '名古屋のことはわすれまい'),
            ('Tanaka', 'また会えるといいですね'),
        ],
        'questions': [
            ask('Bagaimana Tanaka menggambarkan toko kecil langganan mereka?', 'Meski toko kecil, toko itu menopang kota (小さな店ながらも、町を支える店です).'),
            ask('Tekad apa yang diucapkan Rina sebelum berpisah dari Nagoya?', 'Ia tidak akan melupakan Nagoya (名古屋のことはわすれまい).'),
        ],
    },
    culture=[
        (
            'Menuntaskan 3 kota N3: Osaka, Kyoto, dan Nagoya',
            'Selamat! Kamu telah melintasi tiga kota besar jalur Tokaido dan Kansai, dari ramainya Osaka, tenangnya tradisi Kyoto, hingga denyut industri dan kuliner Nagoya, sambil menuntaskan seluruh tata bahasa dan kanji tingkat N3.',
        ),
        (
            'Sapaan perpisahan dan janji kenangan di Jepang',
            'Saat berpindah kota di Jepang, selain mengucapkan terima kasih atas semua bantuan, orang sering mengungkapkan rasa berat hati secara halus seperti *zannen nagara* atau お別れはさびしいですが serta tekad menjaga kenangan kota yang ditinggalkan.',
        ),
    ],
    final=[
        read('貧しいながらも、夫婦は幸せです'),
        read('小さな店ながらも、町を支える店です'),
        write('Tulis: "Aku tidak akan melupakan Nagoya."', '名古屋のことはわすれまい'),
        kanji_write(('ささえる', '支える'), ('いんたい', '引退'), ('ぞんじます', '存じます'), ('さつじん', '殺人'), ('ふうふ', '夫婦')),
    ],
    can=[
        'mengungkapkan pertentangan dalam satu subjek memakai 〜ながらも',
        'menyatakan tekad kuat untuk tidak mengulangi sesuatu memakai 〜まい',
        'membaca dan menulis kanji 支 退 存 殺 婦',
    ],
)
