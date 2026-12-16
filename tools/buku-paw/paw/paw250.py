from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-250',
    series='Sendai · Tahap 5 · Aoba & Kimono',
    goals=[
        'menegaskan bahwa suatu unsur ikut masuk dalam hitungan keseluruhan memakai Nをふくめて',
        'menyatakan sesuatu datang berurutan atau menyambung tepat sesudah N memakai Nにつづいて',
        'mengenal kosakata arsitektur rumah tradisional Jepang dan bagian busana kimono',
        'membaca dan menulis 5 kanji N2: 棟 廊 床 垣 塀',
    ],
    warmup=[
        fill('青葉山をはいけいに、まさむねの写真をとりました', 'をはいけいに', lead='Lengkapi:', hint='berlatar belakang'),
        fill('だての歴史をはいけいに、仙台の文化はそだちました', 'をはいけいに', lead='Lengkapi:', hint='berlatar'),
        fill('祭りの開催にさきんじて、かぶととよろいをかざります', 'にさきんじて', lead='Lengkapi:', hint='sebelum digelar'),
    ],
    vocab=[
        ('Bangunan dan pagar', ['bettou', 'rouka', 'kairou', 'yuka', 'hei', 'dobei', 'kakine']),
        ('Ruang dan kimono', ['tokonoma', 'todana', 'engawa', 'shouji', 'obi', 'furisode']),
    ],
    trace=['rouka', 'obi'],
    spell=['bettou', 'kakine'],
    patterns=[
        Pattern(
            'wo-fukumete',
            'Nをふくめて: termasuk N di dalamnya',
            'N + をふくめて、 + jumlah / cakupan keseluruhan',
            examples=['別棟をふくめて、この旅館には三つの建物があります', '廊下をふくめて、建物の床を毎日ふきます'],
            body='Pola *をふくめて* menegaskan bahwa *N ikut dimasukkan ke dalam hitungan atau cakupan keseluruhan* yang dibicarakan. Biasanya N adalah contoh bagian yang mungkin tidak langsung terpikirkan jika tidak disebutkan secara eksplisit.',
            tips=[
                'N di depan をふくめて merupakan bagian dari kelompok lebih besar (misalnya 別棟 adalah salah satu dari 三つの建物).',
                'Pola ini efektif untuk penjelasan biaya, jumlah orang, daftar bangunan, atau cakupan pekerjaan bersih-bersih.',
            ],
            exercise=[
                fill('別棟をふくめて、この旅館には三つの建物があります', 'をふくめて', hint='termasuk'),
                order('廊下をふくめて、建物の床を毎日ふきます', ['廊下を', 'ふくめて、', '建物の床を', '毎日ふきます']),
                write('Tulis: "Termasuk koridor, lantai bangunan dilap tiap hari."', '廊下をふくめて、建物の床を毎日ふきます'),
            ],
        ),
        Pattern(
            'ni-tsuzuite',
            'Nにつづいて: menyambung / tepat sesudah N',
            'N + につづいて、 + ruang / aksi / kejadian berikutnya',
            examples=['廊下につづいて、長い回廊が庭までひろがります', 'えんがわにつづいて、明るいしょうじの部屋があります'],
            body='Pola *につづいて* menunjukkan urutan yang *menyambung langsung sesudah N*, baik secara *ruang* (lorong tersambung ke selasar dan beranda) maupun secara *waktu/kegiatan* (selesai membersihkan satu bagian, lanjut ke bagian berikutnya).',
            tips=[
                'Bisa dipakai untuk menjelaskan denah bangunan saat memandu tamu, atau urutan kegiatan berantai.',
                'Untuk menekankan urutan acara yang jauh lebih resmi dalam berita atau upacara, kamu akan belajar variasi lanjutannya di Paw berikutnya.',
            ],
            exercise=[
                fill('廊下につづいて、長い回廊が庭までひろがります', 'につづいて', hint='menyambung'),
                order('えんがわにつづいて、明るいしょうじの部屋があります', ['えんがわ', 'につづいて、', '明るいしょうじの', '部屋があります']),
                write('Tulis: "Menyambung beranda, ada kamar berpintu shoji cerah."', 'えんがわにつづいて、明るいしょうじの部屋があります'),
            ],
        ),
    ],
    kanji_words={
        '棟': [('別棟', 'べっとう', 'bangunan samping, paviliun')],
        '廊': [('廊下', 'ろうか', 'lorong, koridor')],
        '床': [('床', 'ゆか', 'lantai')],
        '垣': [('垣根', 'かきね', 'pagar batas halaman')],
        '塀': [('塀', 'へい', 'tembok pagar')],
    },
    dialog={
        'title': 'Berkeliling ryokan kayu tradisional',
        'intro': 'Saat menginap di penginapan tradisional dekat kawasan Aoba, Tanaka menunjukkan susunan bangunan, koridor panjang, dan kamar berpintu shoji kepada Rina.',
        'lines': [
            ('Tanaka', '別棟をふくめて、この旅館には三つの建物があります'),
            ('Rina', '廊下につづいて、長い回廊が庭までひろがります'),
            ('Tanaka', 'えんがわにつづいて、明るいしょうじの部屋があります'),
            ('Rina', '廊下をふくめて、建物の床を毎日ふきます'),
            ('Tanaka', '塀と垣根をふくめて、庭のまわりをなおしました'),
        ],
        'questions': [
            ask('Ada berapa bangunan di ryokan tersebut termasuk paviliunnya?', 'Ada tiga bangunan (別棟をふくめて、この旅館には三つの建物があります).'),
            ask('Apa yang terletak tepat menyambung setelah beranda kayu (engawa)?', 'Sebuah kamar cerah berpintu shoji (えんがわにつづいて、明るいしょうじの部屋があります).'),
        ],
    },
    culture=[
        (
            'Reruntuhan Kastil Aoba dan rumah kayu klasik',
            'Di puncak Aobayama tersisa dinding batu raksasa Kastil Sendai beserta paviliun menara sudut yang dipugar. Rumah tradisional di sekitarnya memadukan *engawa* (beranda kayu) dan pintu kertas *shoji* yang melembutkan cahaya matahari.',
        ),
        (
            'Tokonoma dan Sendai tansu',
            'Dalam ruang tamu gaya Jepang, *tokonoma* adalah ceruk khusus untuk memajang gulungan kaligrafi dan rangkaian bunga musiman. Di Sendai, ruang klasik sering dilengkapi *Sendai tansu*, lemari kayu zelkova berlapis pernis dan engsel besi tempa.',
        ),
    ],
    final=[
        read('別棟をふくめて、この旅館には三つの建物があります'),
        read('床の間につづいて、戸棚のそうじもていねいにしました'),
        write('Tulis: "Menyambung lorong, selasar panjang meluas ke taman."', '廊下につづいて、長い回廊が庭までひろがります'),
        kanji_write(('べっとう', '別棟'), ('ろうか', '廊下'), ('ゆか', '床'), ('かきね', '垣根'), ('へい', '塀')),
    ],
    can=[
        'menegaskan unsur yang ikut masuk dalam hitungan memakai Nをふくめて',
        'menyatakan urutan ruang atau kegiatan yang menyambung memakai Nにつづいて',
        'membaca dan menulis kanji 棟 廊 床 垣 塀',
    ],
)
