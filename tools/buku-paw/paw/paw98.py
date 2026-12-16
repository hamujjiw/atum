from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-98',
    series='Osaka · Tahap 1 · Tiba di Osaka',
    goals=[
        'menyatakan melakukan sesuatu tanpa melakukan hal lain memakai V(ない)ずに',
        'menyebut peran atau kedudukan seseorang dengan Nとして',
        'mengenal kosakata posisi dan rutinitas hari pertama kerja di Osaka',
        'membaca dan menulis 5 kanji N3: 不 用 度 以 界',
    ],
    warmup=[
        fill('おおさかに引っ越したばかりです', '引っ越した', lead='Lengkapi:', hint='pindah (lampau)'),
        fill('社員はせいふくを着ることになっています', '着る', lead='Lengkapi:', hint='memakai'),
        fill('ごみは朝出すことになっています', '出す', lead='Lengkapi:', hint='membuang / mengeluarkan'),
    ],
    vocab=[
        ('Bentuk tanpa (〜ずに)', ['tabezuni', 'tsukawazuni', 'nezuni', 'iwazuni', 'shussha', 'kekkin', 'yoteihyou']),
        ('Peran dan kegiatan kantor', ['chourei', 'tsuuyaku', 'kenshuusei', 'daihyou', 'eigyou', 'seishain', 'haken', 'tantou', 'joushi']),
    ],
    trace=['chourei', 'eigyou'],
    spell=['tsuuyaku', 'daihyou'],
    patterns=[
        Pattern(
            'zuni',
            'V(ない)ずに: tanpa melakukan',
            'V(akar ない) + ずに + tindakan utama',
            examples=['朝ご飯を食べずに会社へ行きました'],
            body='Untuk menyatakan tindakan dilakukan *tanpa* melakukan hal lain, buang *ない* pada bentuk negatif lalu ganti dengan *ずに* (misalnya *食べずに*, *寝ずに*). Nuansanya sedikit lebih rapi dan ringkas daripada *ないで*.',
            tips=[
                'Khusus kata kerja する, bentuk negatif "tanpa melakukan" berubah tidak beraturan menjadi bentuk pendek (se-zuni), bukan ✗{しずに}.',
            ],
            exercise=[
                fill('朝ご飯を食べずに会社へ行きました', '食べずに', hint='tanpa makan'),
                order('朝ご飯を食べずに会社へ行きました', ['朝ご飯を', '食べずに', '会社へ', '行きました']),
                write('Tulis: "Kemarin saya belajar tanpa tidur."', 'きのうは寝ずに勉強をしました'),
            ],
        ),
        Pattern(
            'toshite',
            'Nとして: sebagai (peran atau kedudukan)',
            'N + として + predikat',
            examples=['つうやくとしておおさかの会社で働きます', 'けんしゅうせいとしてにほんに来ました'],
            body='Pakai *Nとして* untuk menegaskan status, profesi, atau posisi seseorang maupun suatu benda dalam konteks tertentu ("sebagai penerjemah", "sebagai peserta pelatihan kerja").',
            tips=[
                'として menempel langsung pada kata benda tanpa partikel の: けんしゅうせいとして, bukan ✗{けんしゅうせいのとして}.',
            ],
            exercise=[
                fill('つうやくとしておおさかの会社で働きます', 'として', hint='sebagai'),
                order('けんしゅうせいとしてにほんに来ました', ['けんしゅうせい', 'として', 'にほんに', '来ました']),
                write('Tulis: "Saya bekerja sebagai penerjemah di perusahaan di Osaka."', 'つうやくとしておおさかの会社で働きます'),
            ],
        ),
    ],
    kanji_words={
        '不': [('不便', 'ふべん', 'tidak praktis')],
        '用': [('用事', 'ようじ', 'urusan, keperluan')],
        '度': [('一度', 'いちど', 'satu kali, sekali')],
        '以': [('以外', 'いがい', 'selain')],
        '界': [('世界', 'せかい', 'dunia')],
    },
    dialog={
        'title': 'Perkenalan di kantor baru',
        'intro': 'Di hari pertama kerja di Osaka, Rina dan Kenji mengobrol sebelum apel pagi dimulai.',
        'lines': [
            ('Kenji', '朝ご飯を食べずに会社へ行きました'),
            ('Rina', 'つうやくとしておおさかの会社で働きます'),
            ('Kenji', 'けんしゅうせいとしてにほんに来ました'),
            ('Rina', 'ごみは朝出すことになっています'),
            ('Kenji', 'もっと日本語を勉強すればよかったです'),
        ],
        'questions': [
            ask('Rina bekerja sebagai apa di perusahaan Osaka?', 'Sebagai penerjemah lisan (つうやく).'),
            ask('Kenji datang ke Jepang dengan status apa, dan apa yang tidak sempat ia lakukan pagi ini?', 'Ia datang sebagai peserta pelatihan kerja (けんしゅうせい), dan pergi ke kantor tanpa sarapan.'),
        ],
    },
    culture=[
        (
            'Budaya ちょうれい di perusahaan Jepang',
            'Banyak perusahaan dan toko di Jepang mengadakan ちょうれい (apel pagi singkat) sebelum jam kerja dimulai untuk menyapa rekan, berbagi jadwal hari itu, dan mengecek target bersama.',
        ),
        (
            'Karier pekerja asing di kawasan Kansai',
            'Osaka dan sekitarnya punya banyak pabrik, perusahaan dagang, serta layanan wisata yang mempekerjakan けんしゅうせい dan つうやく dari Asia Tenggara, termasuk Indonesia.',
        ),
    ],
    final=[
        read('朝ご飯を食べずに会社へ行きました'),
        read('けんしゅうせいとしてにほんに来ました'),
        write('Tulis: "Saya bekerja sebagai penerjemah di perusahaan di Osaka."', 'つうやくとしておおさかの会社で働きます'),
        kanji_write(('ふべん', '不便'), ('ようじ', '用事'), ('いちど', '一度'), ('いがい', '以外'), ('せかい', '世界')),
    ],
    can=[
        'menyatakan tindakan tanpa melakukan hal lain memakai V(ない)ずに',
        'menyebut peran atau status seseorang memakai Nとして',
        'membaca dan menulis kanji 不 用 度 以 界',
    ],
)
