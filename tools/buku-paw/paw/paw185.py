from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-185',
    series='Shizuoka · Tahap 9 · Danau Hamana',
    goals=[
        'menyatakan aturan berlaku bagi siapa pun atau apa pun memakai Nであれ',
        'mengungkapkan kegagalan atau terlewatnya kesempatan dengan V(ます)そこなう',
        'mengenal kosakata burung air Danau Hamana dan kereta uap bersejarah',
        'membaca dan menulis 5 kanji N2: 尾 翼 匹 汽 筒',
    ],
    warmup=[
        fill('朝は風すらふいていません', 'すら', lead='Lengkapi:', hint='bahkan ... pun'),
        fill('いそがしくて、湖すらみにいけません', 'すら', lead='Lengkapi:', hint='bahkan ... pun'),
        fill('はまなこはおろか、公園にもいけません', 'はおろか', lead='Lengkapi:', hint='jangankan'),
    ],
    vocab=[
        ('Satwa danau dan burung liar', ['ippiki', 'hakuchou', 'yachou', 'mizudori', 'wataridori', 'kame']),
        ('Kereta uap, kapal, dan tabung', ['kiteki', 'kisen', 'kikansha', 'jouki', 'tsutsu', 'suitou', 'entotsu']),
    ],
    trace=['kikansha', 'wataridori'],
    spell=['hakuchou', 'kiteki'],
    patterns=[
        Pattern(
            'de-are',
            'Nであれ: siapa pun / apa pun N-nya',
            'Kata tanya / N + であれ · N1であれN2であれ',
            examples=['だれであれ、野鳥にはさわってはいけません', '白鳥であれかめであれ、えさはあげません'],
            body='Pola *Nであれ* adalah bentuk agak resmi dari *Nでも* ("siapa pun / apa pun / baik A maupun B") yang menegaskan bahwa aturan atau fakta tetap berlaku tanpa pengecualian. Bisa dipakai tunggal (*だれであれ*, *どの季節であれ*) atau berpasangan (*AであれBであれ*).',
            tips=[
                'Sering dipakai pada papan aturan taman, pengumuman resmi, atau pernyataan prinsip yang berlaku untuk semua orang.',
                'Bila ingin menyebut dua contoh sejenis sekaligus, ulangi tanpa partikel lain di antaranya: 白鳥であれかめであれ.',
            ],
            exercise=[
                fill('だれであれ、野鳥にはさわってはいけません', 'であれ', hint='siapa pun'),
                order('白鳥であれかめであれ、えさはあげません', ['白鳥であれ', 'かめであれ、', 'えさは', 'あげません']),
                write('Tulis: "Baik angsa maupun kura-kura tak diberi makan."', '白鳥であれかめであれ、えさはあげません'),
            ],
        ),
        Pattern(
            'sokonau',
            'V(ます)そこなう: gagal / terlewat melakukan V',
            'V(akar ます) + そこなう / そこないました',
            examples=['機関車の汽笛をききそこないました', 'えんとつの写真をとりそこないました'],
            body='Pola *Vそこなう* menempel pada akar *ます* kata kerja untuk menyatakan kamu *terlewat kesempatan* atau *gagal* melakukan sesuatu padahal berniat melakukannya (*ききそこないました* = terlewat mendengar; *とりそこないました* = gagal memotret).',
            tips=[
                'Sangat sering dipakai untuk momen singkat yang terlewat: mendengar suara (ききそこないました), memotret (とりそこないました), atau membeli tiket (かいそこないました).',
                'Hati-hati: pola ini lebih menekankan kesempatan yang meleset, berbeda dari おくれる yang fokus pada keterlambatan waktu.',
            ],
            exercise=[
                fill('機関車の汽笛をききそこないました', 'そこないました', hint='terlewat'),
                order('えんとつの写真をとりそこないました', ['えんとつの', '写真を', 'とりそこないました']),
                write('Tulis: "Saya gagal memotret cerobong asapnya."', 'えんとつの写真をとりそこないました'),
            ],
        ),
    ],
    kanji_words={
        '尾': [('尾', 'お', 'ekor')],
        '翼': [('翼', 'つばさ', 'sayap')],
        '匹': [('一匹', 'いっぴき', 'satu ekor (hewan kecil)')],
        '汽': [('汽笛', 'きてき', 'peluit kereta uap')],
        '筒': [('筒', 'つつ', 'tabung, silinder')],
    },
    dialog={
        'title': 'Mengamati burung liar dan peluit kereta uap',
        'intro': 'Sambil mengamati burung air di Danau Hamana sebelum naik kereta wisata bersejarah, Tanaka mengingatkan aturan taman dan Rina bercerita soal momen yang terlewat.',
        'lines': [
            ('Tanaka', 'どの季節であれ、水鳥がいます'),
            ('Rina', 'だれであれ、野鳥にはさわってはいけません'),
            ('Tanaka', '白鳥であれかめであれ、えさはあげません'),
            ('Rina', '機関車の汽笛をききそこないました'),
            ('Tanaka', 'えんとつの写真をとりそこないました'),
        ],
        'questions': [
            ask('Larangan apa yang disebutkan Rina tentang burung liar?', 'Siapa pun tidak boleh menyentuh burung liar (だれであれ、野鳥にはさわってはいけません).'),
            ask('Apa yang terlewat didengar oleh Rina?', 'Ia terlewat mendengar peluit lokomotif (機関車の汽笛をききそこないました).'),
        ],
    },
    culture=[
        (
            'Habitat burung migran di Danau Hamana',
            'Setiap musim dingin, kawanan burung air dan burung migran seperti camar berkepala hitam (*yurikamome*) dan itik liar singgah di tepi Danau Hamana. Pengunjung diimbau menjaga jarak agar satwa liar tetap tenang di habitat alaminya.',
        ),
        (
            'Pesona kereta uap dan kapal wisata retro',
            'Shizuoka juga digemari pencinta transportasi klasik. Di jalur Oigawa masih beroperasi lokomotif uap (*SL*) berpeluit nyaring, sementara di Danau Hamana kapal wisata bergaya klasik melintasi perairan tenang dari dermaga ke dermaga.',
        ),
    ],
    final=[
        read('どの季節であれ、水鳥がいます'),
        read('汽船のきっぷをかいそこないました'),
        write('Tulis: "Saya terlewat mendengar peluit lokomotif."', '機関車の汽笛をききそこないました'),
        kanji_write(('お', '尾'), ('つばさ', '翼'), ('いっぴき', '一匹'), ('きてき', '汽笛'), ('つつ', '筒')),
    ],
    can=[
        'menyatakan aturan berlaku tanpa kecuali memakai Nであれ',
        'mengungkapkan kegagalan atau kesempatan terlewat dengan V(ます)そこなう',
        'membaca dan menulis kanji 尾 翼 匹 汽 筒',
    ],
)
