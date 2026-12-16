from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-107',
    series='Osaka · Tahap 6 · Kebiasaan sehari-hari',
    goals=[
        'menyatakan kecenderungan buruk yang sering terjadi memakai N／V(ます)がち',
        'menekankan contoh ekstrem ("bahkan ... pun") dengan Nさえ',
        'mengenal kosakata Festival Tenjin Osaka dan kesehatan harian',
        'membaca dan menulis 5 kanji N3: 任 引 興 増 確',
    ],
    warmup=[
        fill('休みは寝てばかりいます', 'ばかり', lead='Lengkapi:', hint='melulu'),
        fill('電気がつけっぱなしです', 'っぱなし', lead='Lengkapi:', hint='dibiarkan menyala'),
        fill('スマホを見てばかりいます', '見て', lead='Lengkapi:', hint='melihat'),
    ],
    vocab=[
        ('Kecenderungan dan kesehatan', ['wasuregachi', 'okuregachi', 'kumorigachi', 'fusoku', 'suimin', 'taichou', 'taion', 'kibun']),
        ('Festival Tenjin', ['tenjinmatsuri', 'mikoshi', 'kenbutsu', 'bashotori', 'sanka']),
        ('Kondisi ramai', ['omokute', 'ookute', 'motemasen']),
    ],
    trace=['fusoku', 'mikoshi'],
    spell=['suimin', 'kenbutsu'],
    patterns=[
        Pattern(
            'gachi',
            'N／V(ます)がち: cenderung / sering (hal kurang baik)',
            'N / V(akar ます) + がちです',
            examples=['冬は運動不足になりがちです', '忙しいとすいみん不足になりがちです'],
            body='Akhiran *がち* menempel pada kata benda (*くもりがち*) atau akar *ます* (*なりがち*, *忘れがち*) untuk menyatakan hal negatif atau kurang diinginkan yang sering terjadi berulang kali.',
            tips=[
                'Hindari memakai がち untuk hal baik seperti ✗{合格しがち}; pola ini khusus kecenderungan negatif atau merepotkan.',
            ],
            exercise=[
                fill('冬は運動不足になりがちです', 'なりがち', hint='cenderung menjadi'),
                order('忙しいとすいみん不足になりがちです', ['忙しいと', 'すいみん不足に', 'なりがちです']),
                write('Tulis: "Saya cenderung lupa kunci."', '私はかぎを忘れがちです'),
            ],
        ),
        Pattern(
            'sae',
            'Nさえ: bahkan N pun',
            'N (+ partikel) + さえ + predikat',
            examples=['天神祭は子どもさえ知っています', '見物の人が多くて、歩くことさえできません'],
            body='Pakai *さえ* untuk mengangkat contoh paling ekstrem atau paling dasar ("bahkan anak kecil pun tahu", "berjalan saja tidak bisa") sehingga pendengar langsung membayangkan betapa kuat keadaannya.',
            tips=[
                'Partikel が dan を biasanya digantikan oleh さえ (子どもさえ知っています, bukan ✗{子どもがさえ知っています}).',
            ],
            exercise=[
                fill('天神祭は子どもさえ知っています', 'さえ', hint='bahkan'),
                order('見物の人が多くて、歩くことさえできません', ['見物の人が', '多くて、', '歩くことさえ', 'できません']),
                write('Tulis: "Waktu untuk ambil tempat pun tidak ada."', '場所取りの時間さえありません'),
            ],
        ),
    ],
    kanji_words={
        '任': [('任せる', 'まかせる', 'mempercayakan, menyerahkan tugas')],
        '引': [('引く', 'ひく', 'menarik')],
        '興': [('興味', 'きょうみ', 'minat, ketertarikan')],
        '増': [('増える', 'ふえる', 'bertambah')],
        '確': [('確かに', 'たしかに', 'betul juga, memang')],
    },
    dialog={
        'title': 'Menjelang Festival Tenjin',
        'intro': 'Sato dan Rina membicarakan jadwal sibuk minggu ini dan ramainya Festival Tenjin di Osaka.',
        'lines': [
            ('Sato', '私はかぎを忘れがちです'),
            ('Rina', '忙しいとすいみん不足になりがちです'),
            ('Sato', '天神祭は子どもさえ知っています'),
            ('Rina', '見物の人が多くて、歩くことさえできません'),
            ('Sato', '冬は運動不足になりがちです'),
        ],
        'questions': [
            ask('Kebiasaan kurang baik apa yang disebut Sato di awal?', 'Ia cenderung lupa kunci (かぎを忘れがちです).'),
            ask('Kenapa Rina sampai tidak bisa berjalan di festival?', 'Karena penontonnya (見物の人) sangat banyak.'),
        ],
    },
    culture=[
        (
            'てんじんまつり, salah satu dari tiga festival terbesar Jepang',
            'てんじんまつり (Festival Tenjin) digelar setiap 24–25 Juli di Kuil Osaka Tenmangu. Puncaknya adalah arak-arakan みこし di darat, parade perahu di sungai, dan kembang api malam musim panas.',
        ),
        (
            'Tradisi ばしょとり saat festival dan hanami',
            'Menjelang kembang api atau musim sakura, warga sering datang lebih awal untuk ばしょとり (menandai tempat duduk dengan tikar). Di area ramai, datang terlambat bisa membuat kita tidak kebagian ruang sama sekali.',
        ),
    ],
    final=[
        read('忙しいとすいみん不足になりがちです'),
        read('天神祭は子どもさえ知っています'),
        write('Tulis: "Saat musim dingin, kita cenderung kurang olahraga."', '冬は運動不足になりがちです'),
        kanji_write(('まかせる', '任せる'), ('ひく', '引く'), ('きょうみ', '興味'), ('ふえる', '増える'), ('たしかに', '確かに')),
    ],
    can=[
        'menyatakan kecenderungan kurang baik dengan N／V(ます)がち',
        'menekankan contoh ekstrem memakai Nさえ',
        'membaca dan menulis kanji 任 引 興 増 確',
    ],
)
