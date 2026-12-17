from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-179',
    series='Shizuoka · Tahap 6 · Pesisir Izu',
    goals=[
        'menyatakan dua tindakan oleh subjek yang sama secara bersamaan memakai V(ます)つつ',
        'mengungkapkan arti melintasi tempat atau melampaui batas dengan Nをこえて',
        'mengenal kosakata dedaunan, buah, hutan pinus pesisir, dan pantai berbatu Izu',
        'membaca dan menulis 5 kanji N2: 茂 苗 酸 岬 岩',
    ],
    warmup=[
        fill('今年のみかんは去年にもまして甘いです', 'にもまして', lead='Lengkapi:', hint='lebih daripada'),
        fill('今年の花は去年にもましてきれいです', 'にもまして', lead='Lengkapi:', hint='lebih daripada'),
        fill('みかんは甘いとどうじに酸味もあります', 'とどうじに', lead='Lengkapi:', hint='sekaligus'),
    ],
    vocab=[
        ('Dedaunan, buah, dan pinus', ['koeda', 'kareha', 'ochiba', 'kajuu', 'kajitsu', 'matsubara']),
        ('Pesisir dan tebing Izu', ['izu', 'misaki', 'gake', 'doukutsu', 'hantou', 'iwaba']),
    ],
    trace=['ochiba', 'matsubara'],
    spell=['misaki', 'doukutsu'],
    patterns=[
        Pattern(
            'tsutsu',
            'V(ます)つつ: sambil melakukan V (resmi)',
            'V(akar ます) + つつ + tindakan utama',
            examples=['まつばらをあるきつつ、海を見ます', '落ち葉をみつつ、公園をあるきます'],
            body='Pola *Vつつ* adalah padanan lebih formal dan tertulis dari *Vながら* ("sambil ..."). Tempelkan pada akar *ます* kata kerja pertama (*あるきつつ* = sambil berjalan). Kedua tindakan harus dilakukan oleh *subjek yang sama*, dengan fokus utama di bagian belakang.',
            tips=[
                'Dalam obrolan santai sehari-hari ながら lebih lazim, sedangkan つつ sering muncul di esai, catatan perjalanan, dan pengumuman resmi.',
                'Pastikan kata kerja sebelum つつ menunjukkan aktivitas yang bisa berlangsung cukup lama (あるきつつ, みつつ, のみつつ).',
            ],
            exercise=[
                fill('まつばらをあるきつつ、海を見ます', 'つつ', hint='sambil (resmi)'),
                order('落ち葉をみつつ、公園をあるきます', ['落ち葉を', 'みつつ、', '公園を', 'あるきます']),
                write('Tulis: "Sambil lihat daun gugur, saya jalan di taman."', '落ち葉をみつつ、公園をあるきます'),
            ],
        ),
        Pattern(
            'wo-koete',
            'Nをこえて: melewati tempat atau melampaui batas',
            'N(tempat / batas / negara) + をこえて',
            examples=['岬をこえて船がすすみます', '国をこえていずへ観光客が来ます'],
            body='Pola *Nをこえて* dipakai baik secara harfiah untuk *melintasi* tempat (*岬をこえて* = melewati tanjung) maupun secara kiasan untuk *melampaui* batas negara, zaman, usia, atau angka (*国をこえて* = melampaui batas negara).',
            tips=[
                'Untuk menerangkan kata benda di belakangnya, ubah menjadi *wo koeta*. Di tengah kalimat sebelum kata kerja, pakai をこえて.',
                'Cocok untuk menceritakan rute pelayaran atau perjalanan, sekaligus hubungan lintas negara dan budaya.',
            ],
            exercise=[
                fill('岬をこえて船がすすみます', 'をこえて', hint='melewati'),
                order('国をこえていずへ観光客が来ます', ['国をこえて', 'いずへ', '観光客が', '来ます']),
                write('Tulis: "Melampaui batas negara, turis datang ke Izu."', '国をこえていずへ観光客が来ます'),
            ],
        ),
    ],
    kanji_words={
        '茂': [('茂る', 'しげる', 'tumbuh rimbun')],
        '苗': [('苗', 'なえ', 'bibit tanaman')],
        '酸': [('酸味', 'さんみ', 'rasa asam')],
        '岬': [('岬', 'みさき', 'tanjung')],
        '岩': [('岩', 'いわ', 'batu karang')],
    },
    dialog={
        'title': 'Menyusuri hutan pinus menuju pesisir Izu',
        'intro': 'Rina dan Tanaka berjalan santai di tepi hutan pinus sambil menikmati sari buah, lalu menatap kapal yang berlayar mengitari tanjung Semenanjung Izu.',
        'lines': [
            ('Rina', 'まつばらをあるきつつ、海を見ます'),
            ('Tanaka', 'かじゅうをのみつつ、友達とはなします'),
            ('Rina', '岬をこえて船がすすみます'),
            ('Tanaka', '岩と崖をこえてどうくつにつきました'),
            ('Rina', '国をこえていずへ観光客が来ます'),
        ],
        'questions': [
            ask('Apa yang dilakukan Rina sambil berjalan di hutan pinus?', 'Ia melihat laut (まつばらをあるきつつ、海を見ます).'),
            ask('Melewati apa Tanaka hingga tiba di gua?', 'Melewati batu karang dan tebing (岩と崖をこえてどうくつにつきました).'),
        ],
    },
    culture=[
        (
            'Miho no Matsubara, pinus hijau berlatar Fuji',
            'Di sisi selatan Shimizu terbentang *Miho no Matsubara*, deretan lebih dari 30.000 pohon pinus pesisir sepanjang sekitar 7 kilometer. Panorama laut biru, pinus, dan puncak Fuji di sini terdaftar sebagai bagian Warisan Dunia UNESCO.',
        ),
        (
            'Gua laut Dogashima dan tebing vulkanik Izu',
            'Semenanjung Izu terkenal sebagai taman bumi global (UNESCO Global Geopark). Di pantai barat Dogashima, erosi ombak pada tebing vulkanik membentuk gua laut *Tensodo* yang dapat disusuri dengan perahu wisata saat ombak tenang.',
        ),
    ],
    final=[
        read('かじゅうをのみつつ、友達とはなします'),
        read('岩と崖をこえてどうくつにつきました'),
        write('Tulis: "Perahu itu melaju melewati tanjung tersebut."', '岬をこえて船がすすみます'),
        kanji_write(('しげる', '茂る'), ('なえ', '苗'), ('さんみ', '酸味'), ('みさき', '岬'), ('いわ', '岩')),
    ],
    can=[
        'menyatakan dua tindakan bersamaan oleh subjek yang sama memakai V(ます)つつ',
        'mengungkapkan arti melintasi tempat atau melampaui batas dengan Nをこえて',
        'membaca dan menulis kanji 茂 苗 酸 岬 岩',
    ],
)
