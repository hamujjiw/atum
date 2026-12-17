from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-204',
    series='Yokohama · Tahap 6 · Taman Yamashita',
    goals=[
        'menyatakan doa atau harapan tulus yang tiada henti memakai 〜てやまない',
        'mengungkapkan rasa terima kasih mendalam atau tak tertahan dengan N／V(kamus)にたえない',
        'mengenal kosakata mitigasi bencana, evakuasi, penyelamatan, dan kedamaian',
        'membaca dan menulis 5 kanji N2: 霧 氷 災 避 救',
    ],
    warmup=[
        fill('赤貝はおいしいことはおいしいが、値段が高いです', 'ことは', lead='Lengkapi:', hint='memang ... sih'),
        fill('霧がこくて、沖の船が心配でなりません', 'でなりません', lead='Lengkapi:', hint='sangat ...'),
        fill('災害のひがいを見て、かなしくてなりません', 'てなりません', lead='Lengkapi:', hint='sangat ...'),
    ],
    vocab=[
        ('Jenis bencana dan waspada', ['tsunami', 'kasai', 'shinsui', 'koori', 'chuuihou', 'keikai', 'bousai']),
        ('Evakuasi dan harapan', ['hinan', 'hinanjo', 'kyuujo', 'bichiku', 'shinrai', 'heion']),
    ],
    trace=['hinan', 'koori'],
    spell=['tsunami', 'kasai'],
    patterns=[
        Pattern(
            'te-yamanai',
            '〜てやまない: tiada henti (berharap/berdoa)',
            'V(て) + やまない / やみません',
            examples=['災害のあと、町のへいおんをのぞんでやみません', 'きゅうじょたいの安全をいのってやみません'],
            body='Pola *てやまない* adalah ungkapan resmi yang berarti "terus-menerus tanpa henti". Pola ini khusus dipakai untuk harapan, doa, keinginan baik, atau rasa hormat yang sangat tulus dari lubuk hati pembicara.',
            tips=[
                'Kata kerja yang dipakai terbatas pada harapan atau hormat, seperti いのって (berdoa) dan のぞんで (berharap).',
                'Lazim muncul dalam pidato, surat resmi, atau pesan duka dan ucapan selamat, bukan obrolan santai.',
            ],
            exercise=[
                fill('災害のあと、町のへいおんをのぞんでやみません', 'やみません', hint='tiada henti'),
                order('きゅうじょたいの安全をいのってやみません', ['きゅうじょたいの', '安全を', 'いのって', 'やみません']),
                write('Tulis: "Saya tiada henti mendoakan keselamatan tim penyelamat."', 'きゅうじょたいの安全をいのってやみません'),
            ],
        ),
        Pattern(
            'ni-taenai',
            'N／V(kamus)にたえない: amat ... / tak tega',
            'N(perasaan) / V(kamus indra) + にたえない',
            examples=['救助の支援には感謝にたえません', '災害のひがいは見るにたえません'],
            body='Pola *にたえない* punya dua nuansa sesuai kata di depannya. Bersama kata benda perasaan seperti 感謝 atau 残念, artinya "amat sangat ...". Bersama kata kerja indra seperti 見る, artinya "terlalu menyedihkan hingga tak tega".',
            tips=[
                'Dengan kata benda: 感謝にたえません berarti "amat berterima kasih", sedangkan 残念にたえません berarti "sangat disayangkan".',
                'Dengan kata kerja bentuk kamus: 見るにたえません menandakan sesuatu terlalu parah atau pilu untuk disaksikan.',
            ],
            exercise=[
                fill('救助の支援には感謝にたえません', 'にたえません', hint='amat sangat'),
                order('災害のひがいは見るにたえません', ['災害の', 'ひがいは', '見る', 'にたえません']),
                write('Tulis: "Kerusakan akibat bencana itu tak tega dilihat."', '災害のひがいは見るにたえません'),
            ],
        ),
    ],
    kanji_words={
        '霧': [('霧', 'きり', 'kabut')],
        '氷': [('氷', 'こおり', 'es')],
        '災': [('災害', 'さいがい', 'bencana alam')],
        '避': [('避難', 'ひなん', 'evakuasi, pengungsian')],
        '救': [('救助', 'きゅうじょ', 'penyelamatan')],
    },
    dialog={
        'title': 'Belajar siaga bencana bersama warga',
        'intro': 'Seusai mengunjungi pusat edukasi mitigasi bencana di Yokohama, Tanaka dan Rina menyampaikan rasa terima kasih kepada tim penyelamat serta doa bagi kota.',
        'lines': [
            ('Tanaka', '災害のひがいは見るにたえません'),
            ('Rina', '災害のひがいを見て、かなしくてなりません'),
            ('Tanaka', '救助の支援には感謝にたえません'),
            ('Rina', 'きゅうじょたいの安全をいのってやみません'),
            ('Tanaka', '横浜の成長とへいおんをのぞんでやみません'),
        ],
        'questions': [
            ask('Atas hal apa Tanaka merasa amat berterima kasih?', 'Atas dukungan penyelamatan (救助の支援).'),
            ask('Apa yang terus diharapkan Tanaka bagi Yokohama?', 'Pertumbuhan dan kedamaian Yokohama (成長とへいおん).'),
        ],
    },
    culture=[
        (
            'Yokohama Citizens Disaster Prevention Center',
            'Di pusat mitigasi bencana dekat Stasiun Yokohama, pengunjung dapat berlatih menghadapi simulasi gempa, memadamkan api awal, dan mengenal jalur 避難 secara langsung. Belajar siaga dimulai sejak sekolah dasar.',
        ),
        (
            'Bangkitnya Yokohama setelah gempa 1923',
            'Gempa Besar Kanto 1923 menghancurkan sebagian besar pelabuhan Yokohama. Warga membangun kembali kota dengan menata jalan lebih lebar dan memanfaatkan puing untuk menciptakan Taman Yamashita yang asri.',
        ),
    ],
    final=[
        read('災害のあと、町のへいおんをのぞんでやみません'),
        read('救助の支援には感謝にたえません'),
        write('Tulis: "Kerusakan akibat bencana itu tak tega dilihat."', '災害のひがいは見るにたえません'),
        kanji_write(('きり', '霧'), ('こおり', '氷'), ('さいがい', '災害'), ('ひなん', '避難'), ('きゅうじょ', '救助')),
    ],
    can=[
        'menyatakan doa atau harapan tulus tiada henti memakai 〜てやまない',
        'mengungkapkan rasa mendalam atau tak tega memakai N／V(kamus)にたえない',
        'membaca dan menulis kanji 霧 氷 災 避 救',
    ],
)
