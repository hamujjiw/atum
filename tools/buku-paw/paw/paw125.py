from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-125',
    series='Kyoto · Tahap 3 · Kuil dan sejarah',
    goals=[
        'menjelaskan asal-usul nama atau alasan suatu fakta memakai 〜ことから',
        'menyatakan aksi yang dilakukan setelah menyelesaikan persiapan dengan V(た)うえで',
        'mengenal kosakata kuil, julukan tempat, dan upacara teh',
        'membaca dan menulis 5 kanji N3: 酒 末 寺 件 感',
    ],
    warmup=[
        fill('きよみずでらをちゅうしんに歩きます', 'をちゅうしんに', lead='Lengkapi:', hint='berpusat di'),
        fill('あらしやまをはじめきれいな所が多いです', 'をはじめ', lead='Lengkapi:', hint='mulai dari'),
        fill('にほんの文化をちゅうしんに研究をします', '文化', lead='Lengkapi:', hint='budaya'),
    ],
    vocab=[
        ('Asal-usul dan penamaan', ['tera', 'yobaremasu', 'nite-iru', 'na-n', 'yurai', 'densetsu', 'hyougen']),
        ('Persiapan belajar tradisi', ['sadou', 'shirabeta', 'soudanshita', 'ippanteki', 'shinri', 'seishitsu']),
    ],
    trace=['sadou', 'tera'],
    spell=['shirabeta', 'yobaremasu'],
    patterns=[
        Pattern(
            'koto-kara',
            '〜ことから: karena (fakta asal-usul / dasar penilaian)',
            'bentuk biasa (なA + な) + ことから + nama / kesimpulan',
            examples=['水がきれいなことからきよみずでらという名になりました', 'お寺が多いことから寺の町と呼ばれます'],
            body='Pola *〜ことから* dipakai untuk menjelaskan latar belakang nama tempat, julukan, atau dasar kesimpulan dari suatu ciri nyata ("karena airnya jernih, kuil itu diberi nama Kiyomizudera").',
            tips=[
                'Kata sifat な tetap memakai な sebelum ことから (きれいなことから), sedangkan kata sifat い dan kata kerja langsung menempel (多いことから).',
            ],
            exercise=[
                fill('お寺が多いことから寺の町と呼ばれます', 'ことから', hint='karena (asal julukan)'),
                order('声がにていることからかぞくだと分かります', ['声が', 'にていることから', 'かぞくだと', '分かります']),
                write('Tulis: "Karena kuilnya banyak, kota ini disebut kota kuil."', 'お寺が多いことから寺の町と呼ばれます'),
            ],
        ),
        Pattern(
            'ta-ue-de',
            'V(た)うえで: setelah ... (sebagai persiapan), baru ...',
            'V(た) + うえで + tindakan lanjutan',
            examples=['茶道について調べたうえで教室に入ります'],
            body='Gunakan *V(た)うえで* saat langkah pertama adalah persiapan penting yang diselesaikan lebih dulu sebelum mengambil keputusan atau langkah resmi di belakang ("setelah mencari tahu dulu, baru mendaftar kelas").',
            tips=[
                'Beda dari 〜うえに ("ditambah lagi"), pola V(た)うえで selalu memakai bentuk た dan menunjukkan urutan persiapan → keputusan.',
            ],
            exercise=[
                fill('茶道について調べたうえで教室に入ります', 'うえで', hint='setelah (persiapan)'),
                order('茶道について調べたうえで教室に入ります', ['茶道について', '調べたうえで', '教室に', '入ります']),
                write('Tulis: "Saya ikut kelas setelah cari tahu upacara teh."', '茶道について調べたうえで教室に入ります'),
            ],
        ),
    ],
    kanji_words={
        '酒': [('お酒', 'おさけ', 'sake, minuman keras')],
        '末': [('週末', 'しゅうまつ', 'akhir pekan')],
        '寺': [('お寺', 'おてら', 'kuil Buddha')],
        '件': [('案件', 'あんけん', 'urusan, proyek')],
        '感': [('感動', 'かんどう', 'terharu')],
    },
    dialog={
        'title': 'Asal nama Kiyomizudera dan kelas upacara teh',
        'intro': 'Sambil mengobrol tentang sejarah kuil Kyoto, Tanaka menjelaskan asal nama Kiyomizudera dan Rina menceritakan rencananya belajar upacara teh.',
        'lines': [
            ('Tanaka', '水がきれいなことからきよみずでらという名になりました'),
            ('Tanaka', 'お寺が多いことから寺の町と呼ばれます'),
            ('Rina', 'お茶をはじめお酒も有名です'),
            ('Rina', '茶道について調べたうえで教室に入ります'),
        ],
        'questions': [
            ask('Dari mana asal nama Kuil Kiyomizudera?', 'Karena airnya jernih (水がきれいなことから).'),
            ask('Apa yang dilakukan Rina sebelum mendaftar ke kelas upacara teh?', 'Ia mencari tahu dulu tentang upacara teh (茶道について調べたうえで).'),
        ],
    },
    culture=[
        (
            'Arti harfiah nama きよみずでら',
            'Nama きよみずでら berasal dari mata air jernih Air Terjun Otowa di dalam kompleks kuilnya ("kiyomizu" = air jernih). Pengunjung sering mengantre untuk meminum seteguk air dari tiga pancuran yang melambangkan kesehatan, studi, dan umur panjang.',
        ),
        (
            'Mengenal さどう (jalan teh) di Kyoto',
            'Kyoto adalah pusat aliran besar さどう (upacara teh Jepang). Belajar さどう bukan sekadar menyeduh teh, melainkan melatih ketenangan, perhatian kepada tamu, serta keindahan tiap musim.',
        ),
    ],
    final=[
        read('お寺が多いことから寺の町と呼ばれます'),
        read('茶道について調べたうえで教室に入ります'),
        write('Tulis: "Dari suaranya yang mirip, tampak mereka sekeluarga."', '声がにていることからかぞくだと分かります'),
        kanji_write(('おさけ', 'お酒'), ('しゅうまつ', '週末'), ('おてら', 'お寺'), ('あんけん', '案件'), ('かんどう', '感動')),
    ],
    can=[
        'menjelaskan asal-usul nama atau dasar kesimpulan dengan 〜ことから',
        'menyatakan urutan persiapan sebelum keputusan memakai V(た)うえで',
        'membaca dan menulis kanji 酒 末 寺 件 感',
    ],
)
