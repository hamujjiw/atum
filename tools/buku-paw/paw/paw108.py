from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-108',
    series='Osaka · Tahap 6 · Kebiasaan sehari-hari',
    goals=[
        'mengungkapkan tingkat keadaan ekstrem ("sampai-sampai ...") memakai 〜くらい',
        'menyebut benda atau tempat yang penuh hal tak nyaman dengan Nだらけ',
        'mengenal kosakata suasana sesudah festival dan musim panas Osaka',
        'membaca dan menulis 5 kanji N3: 標 格 局 状 球',
    ],
    warmup=[
        fill('冬は運動不足になりがちです', 'がち', lead='Lengkapi:', hint='cenderung'),
        fill('天神祭は子どもさえ知っています', 'さえ', lead='Lengkapi:', hint='bahkan'),
        fill('場所取りの時間さえありません', '時間', lead='Lengkapi:', hint='waktu'),
    ],
    vocab=[
        ('Kesan kuat di festival', ['nakitai', 'hitogomi', 'kandou', 'denai']),
        ('Kondisi kotor dan lelah', ['doro', 'ase', 'kizu', 'katsuide']),
    ],
    trace=['kandou', 'doro'],
    spell=['hitogomi', 'kizu'],
    patterns=[
        Pattern(
            'kurai',
            '〜くらい: sampai-sampai (tingkat keadaan)',
            'V(biasa) / A + くらい + gambaran keadaan',
            examples=['花火はなきたいくらいきれいでした', 'おおさかの夏はねむれないくらい暑いです'],
            body='Selain berarti "kira-kira" untuk jumlah, *くらい* di belakang kata kerja atau kata sifat menggambarkan seberapa ekstrem suatu keadaan lewat perumpamaan ("indah sampai mau menangis", "panas sampai tak bisa tidur").',
            tips=[
                'Bagian di depan くらい memakai bentuk biasa (なきたいくらい, ねむれないくらい), bukan bentuk sopan ✗{ねむれませんくらい}.',
            ],
            exercise=[
                fill('おおさかの夏はねむれないくらい暑いです', 'くらい', hint='sampai-sampai'),
                order('花火はなきたいくらいきれいでした', ['花火は', 'なきたい', 'くらい', 'きれいでした']),
                write('Tulis: "Musim panas Osaka panasnya sampai tidak bisa tidur."', 'おおさかの夏はねむれないくらい暑いです'),
            ],
        ),
        Pattern(
            'darake',
            'Nだらけ: penuh dengan N (hal kotor atau tak enak)',
            'N + だらけです / だらけになりました',
            examples=['公園はごみだらけです', 'くつがどろだらけになりました'],
            body='Tempelkan *だらけ* langsung pada kata benda untuk menunjukkan sesuatu dipenuhi atau berlumuran hal yang tidak menyenangkan seperti sampah (*ごみ*), lumpur (*どろ*), keringat (*あせ*), atau kesalahan.',
            tips=[
                'Jangan gunakan だらけ untuk hal menyenangkan seperti bunga atau hadiah (✗{プレゼントだらけ}); pola ini hampir selalu bernuansa negatif.',
            ],
            exercise=[
                fill('公園はごみだらけです', 'だらけ', hint='penuh dengan'),
                order('くつがどろだらけになりました', ['くつが', 'どろだらけに', 'なりました']),
                write('Tulis: "Habis menggotong tandu, saya penuh keringat."', 'みこしをかついで、あせだらけです'),
            ],
        ),
    ],
    kanji_words={
        '標': [('目標', 'もくひょう', 'target, tujuan')],
        '格': [('合格', 'ごうかく', 'lulus (ujian)')],
        '局': [('薬局', 'やっきょく', 'apotek')],
        '状': [('送り状', 'おくりじょう', 'label pengiriman')],
        '球': [('野球', 'やきゅう', 'bisbol')],
    },
    dialog={
        'title': 'Pulang dari pesta kembang api',
        'intro': 'Selesai menonton kembang api Festival Tenjin, Kenji dan Rina berjalan pulang sambil bercerita tentang panasnya malam Osaka.',
        'lines': [
            ('Rina', '花火はなきたいくらいきれいでした'),
            ('Kenji', 'おおさかの夏はねむれないくらい暑いです'),
            ('Rina', '公園はごみだらけです'),
            ('Kenji', 'くつがどろだらけになりました'),
        ],
        'questions': [
            ask('Seindah apa kembang apinya menurut Rina?', 'Indah sampai ingin menangis (なきたいくらいきれいでした).'),
            ask('Apa yang terjadi pada taman dan sepatu Kenji setelah festival?', 'Tamannya penuh sampah (ごみだらけ) dan sepatu Kenji penuh lumpur (どろだらけ).'),
        ],
    },
    culture=[
        (
            'Panas lembap musim panas Kansai',
            'Musim panas di Osaka terkenal sangat panas dan lembap, bahkan di malam hari suhunya sering tetap tinggi (nettaiya). Warga banyak membawa handuk kecil untuk mengelap あせ dan kipas lipat saat festival.',
        ),
        (
            'Etika membawa pulang sampah di acara ramai',
            'Di Jepang tempat sampah umum di pinggir jalan cukup jarang, sehingga panitia festival besar menyiapkan pos pemilahan khusus atau mengimbau pengunjung membawa pulang sampah sendiri agar taman tidak ごみだらけ.',
        ),
    ],
    final=[
        read('花火はなきたいくらいきれいでした'),
        read('くつがどろだらけになりました'),
        write('Tulis: "Tamannya penuh sampah."', '公園はごみだらけです'),
        kanji_write(('もくひょう', '目標'), ('ごうかく', '合格'), ('やっきょく', '薬局'), ('おくりじょう', '送り状'), ('やきゅう', '野球')),
    ],
    can=[
        'menggambarkan tingkat ekstrem suatu keadaan dengan 〜くらい',
        'menyatakan sesuatu dipenuhi hal tak nyaman memakai Nだらけ',
        'membaca dan menulis kanji 標 格 局 状 球',
    ],
)
