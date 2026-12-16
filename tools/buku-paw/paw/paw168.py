from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-168',
    series='Nagoya · Tahap 12 · Pamit dari Nagoya',
    goals=[
        'mengungkapkan pertentangan dalam satu subjek ("meskipun ..., tetap ...") memakai 〜ながらも',
        'menyatakan tekad kuat tidak akan mengulangi sesuatu ("tidak akan ...") dengan V(kamus)まい',
        'mengenal kosakata perpisahan Nagoya, dukungan keluarga, dan penutup N3',
        'membaca dan menulis 5 kanji N3: 支 退 存 殺 婦',
    ],
    warmup=[
        fill('彼は警察官に話そうとしません', 'としません', lead='Lengkapi:', hint='tidak mau'),
        fill('政治の話には賛成しかねます', 'かねます', lead='Lengkapi:', hint='sulit untuk'),
        fill('彼の引退は信じかねます', '引退', lead='Lengkapi:', hint='pensiun'),
    ],
    vocab=[
        ('Keluarga dan dukungan', ['fuufu', 'sasaeru', 'sasaete']),
        ('Berita dan tekad', ['satsujin', 'nidoto']),
    ],
    trace=['fuufu', 'nidoto'],
    spell=['sasaeru', 'satsujin'],
    patterns=[
        Pattern(
            'nagara-mo',
            '〜ながらも: meskipun ..., tetap ...',
            'V(akar ます) / いA / N + ながらも + keadaan bertentangan',
            examples=['貧しいながらも、夫婦は幸せです', '彼は引退しながらも、ドラゴンズを支えています'],
            body='Tambahkan *も* pada *ながら* menjadi *ながらも* untuk membentuk arti "meskipun ..., tetap ..." pada *subjek yang sama* ("meski miskin, pasangan itu bahagia", "meski sudah pensiun, tetap mendukung Dragons").',
            tips=[
                'Kata kerja memakai akar ます (引退しながらも), sedangkan kata sifat い dan kata benda langsung menempel (貧しいながらも, 小さな店ながらも).',
            ],
            exercise=[
                fill('貧しいながらも、夫婦は幸せです', 'ながらも', hint='meskipun'),
                order('彼は引退しながらも、ドラゴンズを支えています', ['彼は', '引退しながらも、', 'ドラゴンズを', '支えています']),
                write('Tulis: "Meski toko kecil, toko ini menopang kota."', '小さな店ながらも、町を支える店です'),
            ],
        ),
        Pattern(
            'mai',
            'V(kamus)まい: tekad "tidak akan pernah ... lagi"',
            'V(kamus) + まい',
            examples=['二度とうそは言うまい', '殺人の映画は二度と見るまい'],
            body='Akhiran *まい* menyatakan tekad batin yang tegas dan bergaya sastra/tertulis untuk *tidak akan melakukan* sesuatu lagi (*二度とうそは言うまい* = aku tidak akan bohong lagi, *名古屋の事は忘れるまい* = aku tidak akan melupakan Nagoya).',
            tips=[
                'まい sering berpasangan dengan 二度と ("tidak akan untuk kedua kalinya") untuk memperkuat sumpah atau tekad pribadi.',
            ],
            exercise=[
                fill('二度とうそは言うまい', 'まい', hint='tidak akan'),
                order('殺人の映画は二度と見るまい', ['殺人の映画は', '二度と', '見る', 'まい']),
                write('Tulis: "Aku tidak akan melupakan Nagoya."', '名古屋の事は忘れるまい'),
            ],
        ),
    ],
    kanji_words={
        '支': [('支える', 'ささえる', 'mendukung, menopang')],
        '退': [('引退', 'いんたい', 'pensiun')],
        '存': [('存じます', 'ぞんじます', 'tahu (sopan)')],
        '殺': [('殺人', 'さつじん', 'pembunuhan')],
        '婦': [('夫婦', 'ふうふ', 'suami istri')],
    },
    dialog={
        'title': 'Pamit dari Nagoya, tuntas perjalanan N3',
        'intro': 'Di hari terakhirnya di Nagoya sekaligus penutup perjalanan N3 dari Osaka, Kyoto, hingga Nagoya, Rina berpamitan kepada Tanaka dan Yuki.',
        'lines': [
            ('Tanaka', '彼の引退は信じかねます'),
            ('Yuki', '彼は引退しながらも、ドラゴンズを支えています'),
            ('Tanaka', '貧しいながらも、夫婦は幸せです'),
            ('Rina', '残念ながらも、名古屋を出ることにしました'),
            ('Rina', '二度とうそは言うまい'),
        ],
        'questions': [
            ask('Meskipun sudah pensiun, apa yang tetap dilakukan tokoh yang dibahas Yuki?', 'Ia tetap mendukung tim Dragons (ドラゴンズを支えています).'),
            ask('Keputusan berat apa yang diambil Rina di akhir percakapan?', 'Meski merasa sayang, ia memutuskan meninggalkan Nagoya (残念ながらも、名古屋を出ることにしました).'),
        ],
    },
    culture=[
        (
            'Menuntaskan 3 kota N3: Osaka, Kyoto, dan Nagoya',
            'Selamat! Kamu telah melintasi tiga kota besar jalur Tokaido-Kansai—dari ramainya Osaka, tenangnya tradisi Kyoto, hingga denyut industri dan kuliner Nagoya—sambil menuntaskan seluruh tata bahasa dan kanji tingkat N3.',
        ),
        (
            'Sapaan perpisahan dan janji kenangan di Jepang',
            'Saat berpindah kota di Jepang, selain mengucapkan terima kasih atas semua bantuan, orang sering mengungkapkan rasa berat hati secara halus seperti 残念ながらも serta tekad menjaga kenangan kota yang ditinggalkan.',
        ),
    ],
    final=[
        read('彼は引退しながらも、ドラゴンズを支えています'),
        read('残念ながらも、名古屋を出ることにしました'),
        write('Tulis: "Aku tidak akan melupakan Nagoya."', '名古屋の事は忘れるまい'),
        kanji_write(('ささえる', '支える'), ('いんたい', '引退'), ('ぞんじます', '存じます'), ('さつじん', '殺人'), ('ふうふ', '夫婦')),
    ],
    can=[
        'mengungkapkan pertentangan dalam satu subjek memakai 〜ながらも',
        'menyatakan tekad kuat untuk tidak mengulangi sesuatu memakai V(kamus)まい',
        'membaca dan menulis kanji 支 退 存 殺 婦',
    ],
)
