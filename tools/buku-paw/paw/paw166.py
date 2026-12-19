from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-166',
    series='Nagoya · Tahap 11 · Inuyama',
    goals=[
        'menebak perilaku seseorang berdasarkan sifatnya yang sudah dikenal memakai Nのことだから',
        'menyatakan tekad penolakan kuat ("mana mungkin aku ...!") dengan V(kamus)ものか',
        'mengenal kosakata karakter keluarga, polisi, dan kejahatan',
        'membaca dan menulis 5 kanji N3: 兄 姉 警 察 官',
    ],
    warmup=[
        fill('お土産を買いわすれました', 'わすれました', lead='Lengkapi:', hint='lupa membeli'),
        fill('かぎを掛けたつもりでした', 'つもり', lead='Lengkapi:', hint='mengira sudah'),
        fill('必死に走ったつもりでしたが、間に合いませんでした', '走った', lead='Lengkapi:', hint='berlari'),
    ],
    vocab=[
        ('Sifat orang', ['ganko', 'atatameru', 'hiyasu', 'niru', 'kizamu', 'mazeru']),
        ('Hukum dan keamanan', ['keisatsukan', 'hanzai', 'wazato', 'kakusu', 'kakureru', 'tataku']),
    ],
    trace=['ganko'],
    spell=['keisatsukan', 'hanzai'],
    patterns=[
        Pattern(
            'koto-dakara',
            'Nのことだから: kalau N sih, pasti ... (tebakan dari sifatnya)',
            'N (orang yang dikenal) + のことだから、+ きっと / 多分 + tebakan',
            examples=['兄のことだから、多分遅刻するでしょう', '姉のことだから、だいじょうぶです'],
            body='Gunakan *Nのことだから* saat kamu menebak apa yang pasti terjadi atau dilakukan oleh seseorang yang sifat dan kebiasaannya sudah kamu hafal ("kakakku sih, pasti telat lagi", "kakek kan keras kepala, pasti tetap bangun pagi").',
            tips=[
                'Pola ini khusus untuk orang yang kamu kenal dekat (兄, 姉, 君, お祖父さん), tidak dipakai untuk orang asing atau benda mati.',
            ],
            exercise=[
                fill('姉のことだから、だいじょうぶです', 'のことだから', hint='kalau ... sih'),
                order('兄のことだから、多分遅刻するでしょう', ['兄のことだから、', '多分', '遅刻する', 'でしょう']),
                write('Tulis: "Kamu sih, pasti lulus."', '君のことだから、きっと合格するでしょう'),
            ],
        ),
        Pattern(
            'mono-ka',
            'V(kamus)ものか: mana mungkin aku ...! (tekad penolakan kuat)',
            'V(kamus) + ものか',
            examples=['彼に負けるものか', '犯罪なんかするものか'],
            body='Akhiran *ものか* adalah kalimat retoris penuh emosi yang berarti "sama sekali tidak!" atau "mana mungkin aku mau/akan melakukan itu!" (*負けるものか* = mana mungkin aku kalah!, *うそなんかつくものか* = mana mungkin aku bohong!).',
            tips=[
                'Meskipun diakhiri か, pola ものか bukan pertanyaan; nadanya tegas menolak dan dipakai dalam obrolan akrab atau monolog batin.',
            ],
            exercise=[
                fill('彼に負けるものか', 'ものか', hint='mana mungkin'),
                order('犯罪なんかするものか', ['犯罪なんか', 'する', 'ものか']),
                write('Tulis: "Mana mungkin aku bohong!"', 'うそなんかつくものか'),
            ],
        ),
    ],
    kanji_words={
        '兄': [('兄', 'あに', 'kakak laki-laki saya')],
        '姉': [('姉', 'あね', 'kakak perempuan saya')],
        '警': [('警察官', 'けいさつかん', 'polisi')],
        '察': [('警察官', 'けいさつかん', 'polisi')],
        '官': [('警察官', 'けいさつかん', 'polisi')],
    },
    dialog={
        'title': 'Membahas sifat kakak dan keluarga',
        'intro': 'Sambil membaca pesan keluarga di Nagoya, Rina dan Tanaka bertukar cerita tentang sifat anggota keluarga masing-masing.',
        'lines': [
            ('Tanaka', '兄のことだから、多分遅刻するでしょう'),
            ('Rina', '姉のことだから、だいじょうぶです'),
            ('Tanaka', '君のことだから、きっと合格するでしょう'),
            ('Rina', '犯罪なんかするものか'),
            ('Tanaka', '彼に負けるものか'),
        ],
        'questions': [
            ask('Apa yang ditebak Tanaka tentang kakak laki-laki dan lawan bicaranya?', 'Kakaknya mungkin terlambat, dan lawan bicaranya pasti lulus (きっと合格するでしょう).'),
            ask('Sikap tegas apa yang diucapkan Rina dan Tanaka di akhir percakapan?', 'Rina menegaskan mana mungkin berbuat jahat (犯罪なんかするものか) dan Tanaka menegaskan mana mungkin kalah (彼に負けるものか).'),
        ],
    },
    culture=[
        (
            'Pos polisi kecil (koban) dan 警察官 di Jepang',
            'Di sudut kota dan dekat stasiun Jepang, pos polisi kecil (koban) dijaga 警察官 yang ramah membantu warga serta wisatawan—mulai dari menunjukkan arah jalan sampai mengurus barang tertinggal.',
        ),
        (
            'Membedakan sebutan keluarga sendiri vs keluarga orang lain',
            'Di Jepang kita menyebut kakak sendiri 兄 dan 姉 saat berbicara tentang mereka kepada orang luar, sedangkan untuk menyapa langsung atau menyebut kakak orang lain dipakai bentuk sopan dengan awalan お dan akhiran さん.',
        ),
    ],
    final=[
        read('兄のことだから、多分遅刻するでしょう'),
        read('君のことだから、きっと合格するでしょう'),
        write('Tulis: "Mana mungkin aku kalah dari dia!"', '彼に負けるものか'),
        kanji_write(('あに', '兄'), ('あね', '姉'), ('けいさつかん', '警察官'), ('けいさつかん', '警察官'), ('けいさつかん', '警察官')),
    ],
    can=[
        'menebak sikap seseorang berdasarkan karakter yang dikenal memakai Nのことだから',
        'menyatakan tekad penolakan tegas memakai V(kamus)ものか',
        'membaca dan menulis kanji 兄 姉 警 察 官',
    ],
)
