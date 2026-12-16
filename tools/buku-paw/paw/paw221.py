from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-221',
    series='Tokyo · Tahap 3 · Tradisi dan Akihabara',
    goals=[
        'menyatakan pertentangan antara niat atau kesadaran dan kenyataan memakai V(ます)つつも',
        'memuji hal yang sungguh layak dinilai tinggi memakai Nにたる / Vにたる',
        'mengenal kosakata kaligrafi, kerajinan kain, serta teknologi dasar di Akihabara',
        'membaca dan menulis 5 kanji N2: 雅 趣 墨 械 基',
    ],
    warmup=[
        fill('古い工芸にひきかえ、最新の機械は速いです', 'にひきかえ', lead='Lengkapi:', hint='berbanding terbalik'),
        fill('技術が良いとはいえ、毎日の鍛錬が必要です', 'とはいえ', lead='Lengkapi:', hint='meskipun'),
        fill('趣味とはいえ、体を鍛えるのは大変です', 'とはいえ', lead='Lengkapi:', hint='meskipun'),
    ],
    vocab=[
        ('Seni tradisi dan kaligrafi', ['yuuga', 'sumi-ink', 'shodou', 'washi', 'orimono', 'senshoku']),
        ('Teknologi dan Akihabara', ['kihon', 'seimitsu', 'sekkei', 'akihabara', 'seigyo', 'kouzou', 'fukyuu']),
    ],
    trace=['sumi-ink', 'washi'],
    spell=['kihon', 'shodou'],
    patterns=[
        Pattern(
            'tsutsu-mo',
            'V(ます)つつも: meskipun sadar / tetap ...',
            'V(akar ます) + つつも + sikap atau fakta bertentangan',
            examples=['努力しつつも、名匠の技術にはまだおよびません', '心配しつつも、書道の鍛錬を続けるつもりです'],
            body='Pola *V(ます)つつも* adalah padanan resmi dari ながらも untuk kata kerja. Kamu memakainya ketika subjek yang sama sadar akan sesuatu atau sedang berusaha, namun kenyataan di belakangnya berjalan berlawanan.',
            tips=[
                'Cukup ambil akar ます lalu tempelkan つつも (心配しつつも, 努力しつつも, しりつつも). Subjek depan dan belakang harus sama.',
                'Partikel も di akhir menegaskan rasa kontras; sering muncul bersama kata kerja perasaan atau kesadaran dalam tulisan.',
            ],
            exercise=[
                fill('努力しつつも、名匠の技術にはまだおよびません', 'つつも', hint='meskipun terus'),
                order('心配しつつも、書道の鍛錬を続けるつもりです', ['心配しつつも、', '書道の鍛錬を', '続ける', 'つもりです']),
                write('Tulis: "Meskipun merasa cemas, saya berniat meneruskan latihan kaligrafi."', '心配しつつも、書道の鍛錬を続けるつもりです'),
            ],
        ),
        Pattern(
            'ni-taru',
            'Nにたる / Vにたる: sungguh layak untuk ...',
            'N / V(kamus) + にたる + N (penilaian resmi)',
            examples=['この精密な設計は信頼にたる技術です', '名匠の話は聞くにたる内容です'],
            body='Pola *Nにたる* atau *Vにたる* dipakai dalam ragam resmi untuk memuji sesuatu yang benar-benar memenuhi standar hingga pantas dipercaya, didengar, atau dikagumi. Bentuk kata benda yang mengikuti sering menjelaskan nilainya.',
            tips=[
                'Bisa menempel pada kata kerja kamus (聞くにたる, 驚くにたる) maupun kata benda bermakna tindakan (信頼にたる).',
                'Pola ini terutama dipakai untuk pujian atau penilaian serius; hindari memakainya untuk hal sepele sehari-hari.',
            ],
            exercise=[
                fill('この精密な設計は信頼にたる技術です', 'にたる', hint='layak untuk'),
                order('名匠の話は聞くにたる内容です', ['名匠の話は', '聞くにたる', '内容です']),
                write('Tulis: "Cerita sang maestro berisi hal yang layak didengar."', '名匠の話は聞くにたる内容です'),
            ],
        ),
    ],
    kanji_words={
        '雅': [('優雅', 'ゆうが', 'anggun')],
        '趣': [('趣味', 'しゅみ', 'hobi')],
        '墨': [('墨', 'すみ', 'tinta kaligrafi')],
        '械': [('機械', 'きかい', 'mesin')],
        '基': [('基本', 'きほん', 'dasar, pokok')],
    },
    dialog={
        'title': 'Dari ruang kaligrafi ke pameran Akihabara',
        'intro': 'Usai berlatih kaligrafi pagi hari, Rina dan Tanaka mengunjungi pameran mesin di Akihabara sambil membandingkan ketekunan seni tradisi dan rancangan teknologi.',
        'lines': [
            ('Tanaka', '技術が良いとはいえ、毎日の鍛錬が必要です'),
            ('Rina', '墨で和紙に書くのは難しいとしりつつも、がんばります'),
            ('Tanaka', '名匠の話は聞くにたる内容です'),
            ('Rina', '秋葉原の最新の機械は驚くにたるものです'),
            ('Tanaka', 'この精密な設計は信頼にたる技術です'),
        ],
        'questions': [
            ask('Bagaimana sikap Rina meski tahu menulis di washi pakai tinta sulit?', 'Ia tetap berusaha keras (墨で和紙に書くのは難しいとしりつつも、がんばります).'),
            ask('Bagaimana Tanaka menilai rancangan presisi di pameran itu?', 'Ia menyebutnya teknologi yang layak dipercaya (この精密な設計は信頼にたる技術です).'),
        ],
    },
    culture=[
        (
            'Toko kertas 和紙 bersejarah di Nihonbashi',
            'Tidak jauh dari Stasiun Tokyo, Nihonbashi masih menjaga toko kertas 和紙 tradisional yang berdiri sejak abad ke-17. Pengunjung dapat menyentuh berbagai tekstur kertas untuk 書道 dan mencoba teknik cetak kertas tangan.',
        ),
        (
            'Wajah awal 秋葉原 sebelum era modern',
            'Sebelum dikenal sebagai distrik budaya pop, 秋葉原 tumbuh pasca-Perang Dunia II sebagai pasar komponen radio dan alat listrik. Nama julukannya, *Denkigai* (kota listrik), masih melekat pada ratusan tokonya hingga kini.',
        ),
    ],
    final=[
        read('墨で和紙に書くのは難しいとしりつつも、がんばります'),
        read('秋葉原の最新の機械は驚くにたるものです'),
        write('Tulis: "Rancangan presisi ini adalah teknologi yang layak dipercaya."', 'この精密な設計は信頼にたる技術です'),
        kanji_write(('ゆうが', '優雅'), ('しゅみ', '趣味'), ('すみ', '墨'), ('きかい', '機械'), ('きほん', '基本')),
    ],
    can=[
        'menyatakan pertentangan dalam ragam resmi memakai V(ます)つつも',
        'memuji sesuatu yang sungguh layak dinilai tinggi memakai Nにたる / Vにたる',
        'membaca dan menulis kanji 雅 趣 墨 械 基',
    ],
)
