from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-209',
    series='Yokohama · Tahap 9 · Gaya hidup dan rapat',
    goals=[
        'menyatakan "tidak hanya ..., melainkan juga ..." secara resmi memakai Nのみならず',
        'menandai titik awal sesuatu yang lalu menyebar luas dengan Nをかわきりに',
        'mengenal kosakata usulan rapat, jalur rel, dan perkeretaapian ibu kota',
        'membaca dan menulis 5 kanji N2: 譲 諾 審 軌 環',
    ],
    warmup=[
        fill('損失がおおきくて、計画を撤回せざるをえません', 'せざるをえません', lead='Lengkapi:', hint='terpaksa'),
        fill('料金の問題で、古い制限を廃止せざるをえません', 'せざるをえません', lead='Lengkapi:', hint='terpaksa'),
        fill('審判の判断を拒否することはありえません', 'ありえません', lead='Lengkapi:', hint='mustahil'),
    ],
    vocab=[
        ('Usulan dan sidang', ['iken-n2', 'shoudaku', 'yuzuru', 'shikai', 'gijiroku', 'tasuuketsu', 'igi']),
        ('Kereta dan jalur rel', ['shutoken', 'rosen', 'kidou', 'senro', 'tetsudou', 'koutsuu-n2']),
    ],
    trace=['rosen', 'senro'],
    spell=['yuzuru', 'shikai'],
    patterns=[
        Pattern(
            'nomi-narazu',
            'Nのみならず: tidak hanya ..., melainkan juga',
            'N1 + のみならず、N2 + も + pernyataan resmi',
            examples=['承諾は社員のみならず、お客様からもえました', '討論では譲る心のみならず、合意も大切です'],
            body='Pola *のみならず* adalah bentuk resmi dan tertulis dari "tidak hanya N1, tetapi juga N2". Pola ini lazim ditemukan pada laporan, berita, pengumuman publik, serta presentasi kerja untuk memperluas cakupan pernyataan.',
            tips=[
                'Bagian belakang hampir selalu dipasangkan dengan も (misalnya お客様からも atau 合意も).',
                'Jangan selipkan だ setelah kata benda; langsung tulis 社員のみならず, 譲る心のみならず, atau 会社のみならず.',
            ],
            exercise=[
                fill('承諾は社員のみならず、お客様からもえました', 'のみならず', hint='tidak hanya'),
                order('討論では譲る心のみならず、合意も大切です', ['討論では', '譲る心', 'のみならず、', '合意も大切です']),
                write('Tulis: "Dalam debat, sikap mengalah dan sepakat penting."', '討論では譲る心のみならず、合意も大切です'),
            ],
        ),
        Pattern(
            'wo-kawakiri-ni',
            'Nをかわきりに: dimulai dari ... lalu meluas',
            'N(titik awal) + をかわきりに + perluasan/rangkaian',
            examples=['横浜をかわきりに、首都圏の路線が拡大しました', '首都圏をかわきりに、環境の支援が始まります'],
            body='Gunakan *をかわきりに* untuk menandai satu tempat, kota, atau acara sebagai pemicu pertama sebelum kegiatan yang sama berlanjut ke banyak tempat lain secara beruntun. Pola ini sering dipakai untuk menggambarkan pembukaan jalur, konser, atau proyek yang meluas.',
            tips=[
                'Bagian belakang biasanya menggambarkan perluasan atau rangkaian, seperti 拡大しました atau つぎつぎとふえました.',
                'Berbeda dari "mulai dari" biasa, pola ini menyiratkan awal yang positif dan terus berkembang luas.',
            ],
            exercise=[
                fill('横浜をかわきりに、首都圏の路線が拡大しました', 'をかわきりに', hint='dimulai dari'),
                order('首都圏をかわきりに、環境の支援が始まります', ['首都圏', 'をかわきりに、', '環境の支援が', '始まります']),
                write('Tulis: "Dimulai dari ibu kota, dukungan lingkungan dimulai."', '首都圏をかわきりに、環境の支援が始まります'),
            ],
        ),
    ],
    kanji_words={
        '譲': [('譲る', 'ゆずる', 'mengalah, menyerahkan')],
        '諾': [('承諾', 'しょうだく', 'persetujuan')],
        '審': [('審判', 'しんぱん', 'penilaian, wasit')],
        '軌': [('軌道', 'きどう', 'lintasan, jalur rel')],
        '環': [('環境', 'かんきょう', 'lingkungan')],
    },
    dialog={
        'title': 'Dari persetujuan proyek hingga jalur rel',
        'intro': 'Usai usulan disepakati bersama dalam rapat, Rina dan Tanaka berbincang soal pentingnya sikap mengalah dan sejarah meluasnya jalur kereta dari Yokohama.',
        'lines': [
            ('Rina', 'このていあんは会社のみならず、地域にも利益があります'),
            ('Tanaka', '承諾は社員のみならず、お客様からもえました'),
            ('Rina', '討論では譲る心のみならず、合意も大切です'),
            ('Tanaka', '横浜をかわきりに、首都圏の路線が拡大しました'),
            ('Rina', '湾岸の軌道をかわきりに、新しい路線がつぎつぎとふえました'),
        ],
        'questions': [
            ask('Selain perusahaan, siapa lagi yang mendapat manfaat dari usulan itu?', 'Daerah setempat (地域にも利益があります).'),
            ask('Dari kota mana jalur kereta wilayah ibu kota mulai meluas?', 'Dari Yokohama (横浜をかわきりに).'),
        ],
    },
    culture=[
        (
            'Jalur kereta api pertama Jepang (1872)',
            'Jalur kereta penumpang pertama di Jepang resmi dibuka tahun 1872 menghubungkan Shimbashi di Tokyo dengan Sakuragicho di Yokohama. Sejak itu, jaringan rel meluas pesat ke seluruh 首都圏.',
        ),
        (
            'Jalur Minatomirai yang menyusuri bawah teluk',
            'Dibuka pada 2004, jalur bawah tanah Minatomirai menghubungkan Stasiun Yokohama dengan Minato Mirai, Bashamichi, dan Motomachi-Chukagai. Setiap stasiun dirancang dengan gaya arsitektur unik.',
        ),
    ],
    final=[
        read('承諾は社員のみならず、お客様からもえました'),
        read('横浜をかわきりに、首都圏の路線が拡大しました'),
        write('Tulis: "Dalam debat, sikap mengalah dan sepakat penting."', '討論では譲る心のみならず、合意も大切です'),
        kanji_write(('ゆずる', '譲る'), ('しんぱん', '審判'), ('きどう', '軌道'), ('かんきょう', '環境')),
    ],
    can=[
        'menyatakan "tidak hanya ..., melainkan juga ..." secara resmi memakai Nのみならず',
        'menandai titik awal rangkaian yang meluas memakai Nをかわきりに',
        'membaca dan menulis kanji 譲 諾 審 軌 環',
    ],
)
