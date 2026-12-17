from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-197',
    series='Yokohama · Tahap 3 · Seni dan bisnis',
    goals=[
        'menilai keseluruhan dari satu detail awal ("dilihat dari ... saja") memakai Nからして',
        'menyatakan perasaan yang selalu muncul tiap melakukan sesuatu dengan 〜につけて',
        'mengenal kosakata seni musik, perusahaan, dan keuangan dasar',
        'membaca dan menulis 5 kanji N2: 劇 芸 奏 営 企',
    ],
    warmup=[
        fill('展示が有名なだけに、週末は人が多いです', 'だけに', lead='Lengkapi:', hint='justru karena'),
        fill('筆を忘れたばかりに、授業にまにあいませんでした', 'ばかりに', lead='Lengkapi:', hint='hanya gara-gara'),
        fill('きっぷを忘れたばかりに、劇場にはいれませんでした', 'ばかりに', lead='Lengkapi:', hint='hanya gara-gara'),
    ],
    vocab=[
        ('Seni dan musik', ['geijutsu', 'ensou', 'sakkyoku', 'gasshou', 'gakufu', 'onkyou']),
        ('Perusahaan dan keuangan', ['kigyou', 'keiei', 'zeikin', 'kabuka', 'kabunushi', 'keiri', 'kessan']),
    ],
    trace=['gakufu', 'keiri'],
    spell=['kigyou', 'kabuka'],
    patterns=[
        Pattern(
            'kara-shite',
            'Nからして: dilihat dari ... saja sudah',
            'N(contoh/detail awal) + からして + kesan/penilaian',
            examples=['あかれんがの倉庫は建物からして芸術のようです', '彫刻はかたちからして特別です'],
            body='Pola *からして* dipakai untuk mengambil satu contoh atau bagian paling awal sebagai bukti bahwa keseluruhannya pun luar biasa. Pembicara ingin berkata "dari bagian N-nya saja sudah kelihatan, apalagi selebihnya".',
            tips=[
                'Cocok untuk pujian maupun kritik; biasanya memakai penilaian atau dugaan subjektif di bagian belakang kalimat.',
                'Berbeda dari ungkapan sudut pandang biasa, からして menyoroti satu ciri mencolok yang langsung terlihat di awal.',
            ],
            exercise=[
                fill('あかれんがの倉庫は建物からして芸術のようです', 'からして', hint='dari ... saja'),
                order('彫刻はかたちからして特別です', ['彫刻は', 'かたち', 'からして', '特別です']),
                write('Tulis: "Ukiran itu dari bentuknya saja sudah istimewa."', '彫刻はかたちからして特別です'),
            ],
        ),
        Pattern(
            'ni-tsukete',
            '〜につけて: setiap kali ... selalu merasa',
            'V(kamus) / Nの + につけて(も) + perasaan alami',
            examples=['企業の経営を考えるにつけて、経験が大切だと思います', '横浜の海を見るにつけて、かぞくを思い出します'],
            body='Gunakan *につけて* untuk menyatakan setiap kali kamu melihat, mendengar, atau memikirkan sesuatu, perasaan tertentu selalu muncul dengan sendirinya. Kata kerja di depannya sering berkaitan dengan indra dan pikiran.',
            tips=[
                'Sering berpasangan dengan kata kerja 見る, 聞く, atau 考える; di belakangnya pakai rasa alami, bukan rencana atau perintah.',
                'Tambahkan partikel も di akhir (*ni tsukete mo*) untuk nuansa yang sedikit lebih lembut dan menyentuh perasaan.',
            ],
            exercise=[
                fill('企業の経営を考えるにつけて、経験が大切だと思います', 'につけて', hint='setiap kali'),
                order('横浜の海を見るにつけて、かぞくを思い出します', ['横浜の海を', '見るにつけて、', 'かぞくを', '思い出します']),
                write('Tulis: "Tiap melihat laut Yokohama, saya teringat keluarga."', '横浜の海を見るにつけて、かぞくを思い出します'),
            ],
        ),
    ],
    kanji_words={
        '劇': [('劇場', 'げきじょう', 'gedung teater')],
        '芸': [('芸術', 'げいじゅつ', 'seni, kesenian')],
        '奏': [('演奏', 'えんそう', 'pertunjukan musik')],
        '営': [('営業', 'えいぎょう', 'staf penjualan')],
        '企': [('企業', 'きぎょう', 'perusahaan, korporasi')],
    },
    dialog={
        'title': 'Mengagumi seni dan obrolan bisnis',
        'intro': 'Di area pameran tepi teluk, Rina dan Tanaka mengagumi ukiran serta musik, lalu obrolan mereka mengalir ke soal manajemen usaha dan rindu rumah.',
        'lines': [
            ('Rina', 'あかれんがの倉庫は建物からして芸術のようです'),
            ('Tanaka', '彫刻はかたちからして特別です'),
            ('Rina', '彼が作曲したきょくは演奏の音からしてすばらしいです'),
            ('Tanaka', '企業の経営を考えるにつけて、経験が大切だと思います'),
            ('Rina', '横浜の海を見るにつけて、かぞくを思い出します'),
        ],
        'questions': [
            ask('Apa yang tampak istimewa dari ukiran menurut Tanaka?', 'Dari bentuknya saja sudah istimewa (かたちからして特別です).'),
            ask('Siapa yang teringat oleh Rina tiap kali melihat laut Yokohama?', 'Keluarganya (かぞく).'),
        ],
    },
    culture=[
        (
            'Yokohama Triennale dan ruang seni modern',
            'Selain gedung bersejarah, Yokohama dikenal lewat Yokohama Museum of Art dan festival seni internasional Yokohama Triennale. Banyak instalasi 芸術 dipajang di tepi pelabuhan dan ruang publik.',
        ),
        (
            'Distrik bisnis Minato Mirai dan Kannai',
            'Hanya beberapa langkah dari ruang konser dan teater, kawasan Kannai dan Minato Mirai menjadi rumah kantor pusat berbagai 企業 besar, mulai dari teknologi hingga pelayaran dan perbankan.',
        ),
    ],
    final=[
        read('彼が作曲したきょくは演奏の音からしてすばらしいです'),
        read('企業の経営を考えるにつけて、経験が大切だと思います'),
        write('Tulis: "Ukiran itu dari bentuknya saja sudah istimewa."', '彫刻はかたちからして特別です'),
        kanji_write(('げきじょう', '劇場'), ('げいじゅつ', '芸術'), ('えんそう', '演奏'), ('えいぎょう', '営業'), ('きぎょう', '企業')),
    ],
    can=[
        'menilai keseluruhan dari satu detail awal memakai Nからして',
        'mengungkapkan perasaan yang muncul tiap kali melakukan sesuatu memakai 〜につけて',
        'membaca dan menulis kanji 劇 芸 奏 営 企',
    ],
)
