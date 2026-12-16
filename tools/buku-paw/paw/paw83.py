from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-83',
    series='Kobe · Tahap 6 · Cuaca berubah',
    goals=[
        'mengubah kata sifat い menjadi kata benda ukuran atau tingkat memakai akhiran さ (たかさ, ひろさ, さむさ)',
        'menyatakan awal, kelanjutan, dan akhir suatu kejadian dengan V(pangkal ます) + はじめます・つづけています・おわりました',
        'mengenal kosakata cuaca di Jepang seperti こさめ, おおあめ, あらし, dan musim hujan つゆ',
        'membaca dan menulis 4 kanji: 動 止 変 暗',
    ],
    warmup=[
        fill('山から海が見えます', '見えます', lead='Lengkapi:', hint='terlihat'),
        fill('景色を見るだけで楽しいです', 'だけで', lead='Lengkapi:', hint='hanya dengan'),
        fill('夜景を見るだけで元気になります', 'だけで', lead='Lengkapi:', hint='hanya melihat saja'),
    ],
    vocab=[
        ('Ukuran dari kata sifat (〜さ)', ['takasa', 'samusa', 'hirosa', 'utsukushisa']),
        ('Mulai, terus, dan selesai', ['furihajimemashita', 'furitsuzukete-imasu', 'tabeowarimashita']),
        ('Cuaca dan laut', ['kosame', 'arashi', 'ooame', 'tsuyu', 'nami']),
    ],
    trace=[],
    spell=['kosame', 'nami'],
    patterns=[
        Pattern(
            'sa',
            'いA → Aさ: mengubah kata sifat menjadi kata benda ukuran',
            'kata sifat い (buang い) + さ ("tingginya", "luasnya", "dinginnya", "indahnya")',
            examples=[
                '山のたかさにびっくりしました',
                '海のひろさにびっくりしました',
            ],
            body='Untuk membicarakan *tingkat atau ukuran* suatu sifat sebagai kata benda ("tingginya gunung", "luasnya '
                 'laut", "dinginnya puncak"), buang akhiran *い* pada kata sifat い lalu tambahkan *さ*: '
                 '*たかい → たかさ*, *ひろい → ひろさ*, *さむい → さむさ*, *おおきい → おおきさ*.',
            tips=[
                'Jangan menyisakan い sebelum さ: たかさ, bukan ✗{たかいさ}.',
                'Karena hasil 〜さ adalah kata benda, kamu bisa memasangnya dengan の dan partikel lain (山のたかさにびっくりしました).',
            ],
            exercise=[
                fill('山のたかさにびっくりしました', 'たかさ', hint='tingginya'),
                order('ちょうじょうのさむさにびっくりしました', ['ちょうじょう', 'の', 'さむさ', 'に', 'びっくりしました']),
                write('Tulis: "Saya kaget dengan indahnya pemandangan malam."', '夜景のうつくしさにびっくりしました'),
            ],
        ),
        Pattern(
            'hajimeru',
            'V(pangkal ます) + はじめます／つづけています／おわりました: mulai, terus, selesai',
            'V(pangkal ます) + はじめました (mulai) / つづけています (terus) / おわりました (selesai)',
            examples=[
                '夜から雨がふりはじめました',
                'ずっと雪がふりつづけています',
            ],
            body='Tempelkan *はじめました* (mulai), *つづけています* (terus berlangsung), atau *おわりました* '
                 '(selesai tuntas) langsung di belakang pangkal kata kerja ます untuk menandai fase sebuah kegiatan '
                 'atau cuaca (*ふりはじめました*, *ふりつづけています*, *たべおわりました*).',
            tips=[
                'Gunakan pangkal ます tanpa ます (ふり + はじめました), bukan bentuk kamus (✗{ふるはじめました}).',
                'Untuk cuaca yang masih terus turun sampai sekarang, pakai bentuk sedang: ずっと雨がふりつづけています.',
            ],
            exercise=[
                fill('夜から雨がふりはじめました', 'ふりはじめました', hint='mulai turun'),
                order('ずっと雨がふりつづけています', ['ずっと', '雨', 'が', 'ふりつづけています']),
                write('Tulis: "Salju mulai turun sejak malam."', '夜から雪がふりはじめました'),
            ],
        ),
    ],
    kanji_words={
        '動': [('動く', 'うごく', 'bergerak, beroperasi'), ('動きます', 'うごきます', 'bergerak (sopan)')],
        '止': [('止まる', 'とまる', 'berhenti'), ('止まります', 'とまります', 'berhenti (sopan)')],
        '変': [('大変', 'たいへん', 'berat, repot')],
        '暗': [('暗い', 'くらい', 'gelap')],
    },
    dialog={
        'title': 'Kagum di Gunung Rokko saat cuaca berubah',
        'intro': 'Rina dan Tanaka bercerita tentang perjalanan ke Gunung Rokko dan perubahan cuaca sejak malam hari.',
        'lines': [
            ('Rina', '山のたかさにびっくりしました'),
            ('Tanaka', '海のひろさにびっくりしました'),
            ('Rina', '雲が多いし、風が強いみたいです'),
            ('Tanaka', '夜から雨がふりはじめました'),
            ('Rina', 'ずっと雪がふりつづけています'),
        ],
        'questions': [
            ask('Dua hal apa yang membuat Rina dan Tanaka terkejut?', 'Tingginya gunung (山のたかさ) dan luasnya laut (海のひろさ).'),
            ask('Sejak kapan hujan mulai turun menurut Tanaka?', 'Sejak malam hari (夜から雨がふりはじめました).'),
            ask('Apa arti pola ふりつづけています di baris terakhir?', 'Salju terus turun tanpa henti.'),
        ],
    },
    culture=[
        (
            'Musim hujan つゆ di Jepang',
            'Antara Juni hingga pertengahan Juli, sebagian besar wilayah Jepang termasuk Kobe memasuki つゆ (musim '
            'hujan). Hujan rintik (こさめ) maupun hujan lebat (おおあめ) sering turun berhari-hari (ふりつづけています).',
        ),
        (
            'Beda suhu kota pelabuhan dan puncak Rokko',
            'Meski pusat Kota Kobe di tepi laut terasa hangat, udara di puncak Gunung Rokko bisa beberapa derajat '
            'lebih dingin — banyak pengunjung terkejut dengan さむさ (dinginnya) di puncak sehingga jaket tipis selalu disarankan.',
        ),
    ],
    final=[
        read('海のひろさにびっくりしました'),
        read('夜から雨がふりはじめました'),
        fill('ちょうじょうのさむさにびっくりしました', 'さむさ', lead='Lengkapi:', hint='dinginnya'),
        kanji_write(('うごく', '動く'), ('とまる', '止まる'), ('たいへん', '大変'), ('くらい', '暗い')),
    ],
    can=[
        'mengubah kata sifat い menjadi kata benda ukuran dengan akhiran さ',
        'menyatakan awal, kelanjutan, dan akhir kejadian dengan V(pangkal ます) + はじめました・つづけています・おわりました',
        'membaca dan menulis kanji 動 止 変 暗',
    ],
)
