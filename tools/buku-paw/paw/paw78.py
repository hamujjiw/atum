from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-78',
    series='Kobe · Tahap 3 · Pesan dan paket',
    goals=[
        'menyangkal keras suatu dugaan ("tidak mungkin ...") dengan V(kamus)はずがありません',
        'menyatakan "hanya / cuma ..." dengan nuansa kurang memakai Nしか〜ない',
        'mengenal kosakata pengecekan paket (ふざいひょう, おくりじょう, ごうしつ, ひょうさつ)',
        'membaca dan menulis 4 kanji: 方 冷 温 消',
    ],
    warmup=[
        fill('大家さんに決まりを守るように言われました', '言われました', lead='Lengkapi:', hint='diminta'),
        fill('今日荷物が届くはずです', 'はずです', lead='Lengkapi:', hint='seharusnya'),
        order('あてさきが違うはずです', ['あてさき', 'が', '違う', 'はずです']),
    ],
    vocab=[
        ('Mengecek pengiriman paket', ['hazuganai', 'okureru-v', 'machigai', 'kakunin-suru', 'fuzaihyou', 'sashidashinin', 'okurijou', 'nakami']),
        ('Alamat dan batasan (しか)', ['shika-only', 'arimasen', 'imasen', 'goushitsu', 'hyousatsu', 'mukai']),
    ],
    trace=['okurijou', 'goushitsu'],
    spell=['nakami', 'mukai', 'hyousatsu'],
    patterns=[
        Pattern(
            'hazu-ga-nai',
            'V(kamus)はずがありません: menyangkal ("tidak mungkin ...")',
            'bentuk biasa + はずがありません',
            examples=[
                'はいたつが遅れるはずがありません',
                '荷物が違うはずがありません',
                'おくりじょうの住所が違うはずがありません',
            ],
            body='Bentuk sangkalan dari はずです adalah *はずがありません* ("tidak mungkin ..."). Pola ini dipakai '
                 'ketika berdasarkan fakta atau pengecekanmu, kamu yakin 100% sesuatu tidak mungkin terjadi '
                 '(*荷物が違うはずがありません*, *間違いがあるはずがありません*).',
            tips=[
                'Perhatikan bedanya: 違うはずです ("pasti salah") vs 違うはずがありません ("tidak mungkin salah").',
                'Untuk menyangkal secara kuat pakai はずがありません (atau santai はずがない), bukan ✗{はずじゃありません}.',
            ],
            exercise=[
                fill('荷物が違うはずがありません', 'はずがありません', hint='tidak mungkin'),
                order('おくりじょうの住所が違うはずがありません', ['おくりじょう', 'の', '住所', 'が', '違う', 'はずがありません']),
                write('Tulis: "Tidak mungkin ada kesalahan."', '間違いがあるはずがありません'),
            ],
        ),
        Pattern(
            'shika-nai',
            'Nしか〜ない: "cuma / hanya ..." (dengan rasa kurang)',
            'benda / jumlah + しか + kata kerja negatif (ありません / いません / ません)',
            examples=[
                'はこが一つしかありません',
                '荷物は一つしかありません',
            ],
            body='Partikel *しか* selalu berpasangan dengan *bentuk negatif* (*ありません*, *いません*, dll.) untuk '
                 'menyatakan *"hanya / cuma"* disertai perasaan bahwa jumlahnya *sedikit atau kurang dari harapan* '
                 '(*はこが一つしかありません*, *かんりにんしかいません*).',
            tips=[
                'しか WAJIB ditutup bentuk negatif: 一つしかありません, bukan ✗{一つしかあります}.',
                'Beda だけ vs しか: だけ (netral + kalimat positif), sedangkan しか (terasa kurang + kalimat negatif). Partikel は/が/を biasanya tergantikan oleh しか.',
            ],
            exercise=[
                fill('はこが一つしかありません', 'しか', hint='hanya (dengan negatif)'),
                order('かんりにんしかいません', ['かんりにん', 'しか', 'いません']),
                write('Tulis: "Di papan nama hanya ada satu nama."', 'ひょうさつには名前が一つしかありません'),
            ],
        ),
    ],
    kanji_words={
        '方': [('方', 'ほう', 'sisi, yang lebih ...')],
        '冷': [('冷たい', 'つめたい', 'dingin (benda/air)')],
        '温': [('気温', 'きおん', 'suhu udara'), ('体温計', 'たいおんけい', 'termometer')],
        '消': [('消す', 'けす', 'mematikan, menghapus'), ('消しゴム', 'けしゴム', 'penghapus')],
    },
    dialog={
        'title': 'Mengecek paket yang dikira salah antar',
        'intro': 'Rina dan Tanaka memeriksa label pengiriman dan jumlah kotak paket yang tiba di apartemen.',
        'lines': [
            ('Tanaka', 'はいたつが遅れるはずがありません'),
            ('Rina', '荷物が違うはずがありません'),
            ('Tanaka', 'おくりじょうの住所が違うはずがありません'),
            ('Rina', 'はこが一つしかありません'),
            ('Tanaka', '荷物は一つしかありません'),
        ],
        'questions': [
            ask('Apa tiga hal yang menurut Rina dan Tanaka tidak mungkin terjadi?', 'Pengantarannya terlambat, barangnya salah, dan alamat di label pengirimannya salah.'),
            ask('Ada berapa kotak barang yang mereka temukan? Kata apa yang menunjukkan rasa sedikit?', 'Hanya ada satu kotak/barang (一つしかありません).'),
        ],
    },
    culture=[
        (
            'ふざいひょう di kotak surat apartemen',
            'Kalau kurir datang saat kamu tidak di rumah, mereka memasukkan ふざいひょう (slip pemberitahuan) berisi '
            'nama さしだしにん (pengirim), kode QR, dan nomor pelacakan supaya kamu bisa langsung menjadwalkan antar ulang.',
        ),
        (
            'ひょうさつ dan ごうしつ agar paket tepat sasaran',
            'Banyak rumah di Jepang memasang ひょうさつ (papan nama) di pintu atau kotak surat, dan apartemen '
            'menuliskan ごうしつ (nomor kamar) dengan jelas supaya kurir mudah memastikan おくりじょう (label kirim) tidak tertukar.',
        ),
    ],
    final=[
        read('おくりじょうの住所が違うはずがありません'),
        read('はこが一つしかありません'),
        write('Tulis: "Tidak mungkin isinya berbeda."', 'なかみが違うはずがありません'),
        kanji_write(('ほう', '方'), ('つめたい', '冷たい'), ('きおん', '気温'), ('けす', '消す')),
    ],
    can=[
        'menyangkal dugaan dengan kuat memakai V(kamus)はずがありません',
        'memakai Nしか〜ない dengan bentuk negatif untuk arti "cuma / hanya"',
        'membaca dan menulis kanji 方 冷 温 消',
    ],
)
