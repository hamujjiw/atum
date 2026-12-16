from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-76',
    series='Kobe · Tahap 2 · Sampah dan tetangga',
    goals=[
        'menyatakan keinginan agar orang lain melakukan atau tidak melakukan sesuatu dengan Vてほしい dan Vないでほしい',
        'meminta tolong secara santai kepada teman atau tetangga akrab memakai Vてくれない dan Vてもらえない',
        'mengenal budaya bertetangga di Jepang seperti おすそわけ, おかえし, dan おたがいさま',
        'membaca dan menulis 4 kanji: 隣 親 荷 思',
    ],
    warmup=[
        fill('ごみは分別するようにしてください', '分別する', lead='Lengkapi:', hint='memilah sampah'),
        fill('ごみは月曜日の朝までに出すようにしてください', 'までに', lead='Lengkapi:', hint='paling lambat'),
        fill('かんとびんは分別するようにしています', 'ようにしています', lead='Lengkapi:', hint='berusaha memilah'),
    ],
    vocab=[
        ('Harapan dan minta tolong', ['hoshii-te', 'kaeshite', 'shinaide', 'kurenai', 'moraenai']),
        ('Bertetangga dan peralatan', ['osusowake', 'okaeshi', 'moushiwakenai', 'otagaisama', 'dougu', 'hashigo', 'urusai', 'chuui-suru']),
    ],
    trace=[],
    spell=['hashigo', 'urusai'],
    patterns=[
        Pattern(
            'te-hoshii',
            'Vてほしい・Vないでほしい: ingin orang lain melakukan / tidak melakukan',
            'Vて + ほしいです (ingin dia melakukan) · Vない + でほしいです (ingin dia tidak melakukan)',
            examples=[
                'かさを貸してほしいです',
                'どうぐを貸してほしいです',
                '夜は電話しないでほしいです',
            ],
            body='Beda dari Vたい ("aku ingin melakukan sendiri"), pola *Vてほしいです* menyatakan harapanmu agar '
                 '*orang lain* melakukan sesuatu untukmu (*かさを貸してほしいです*). Untuk berharap orang lain *tidak* '
                 'melakukan sesuatu, pakai *Vないでほしいです* (*夜は電話しないでほしいです*).',
            tips=[
                'Untuk permintaan negatif pakai ないでほしいです (電話しないでほしいです), bukan ✗{電話しなくてほしいです}.',
                'Karena nadanya cukup langsung, 〜てほしいです lebih cocok ke teman sebaya atau keluarga; ke atasan gunakan 〜ていただけませんか.',
            ],
            exercise=[
                fill('かさを貸してほしいです', '貸してほしい', hint='ingin meminjamkan'),
                order('夜は電話しないでほしいです', ['夜', 'は', '電話', 'しないで', 'ほしい', 'です']),
                write('Tulis: "Saya ingin dipinjami alatnya."', 'どうぐを貸してほしいです'),
            ],
        ),
        Pattern(
            'te-kurenai',
            'Vてくれない・Vてもらえない: minta tolong santai ke teman akrab',
            'Vて + くれない ("mau ... nggak?") · Vて + もらえない ("bisa ... nggak?")',
            examples=[
                'はしごを貸してくれない',
            ],
            body='Kepada teman dekat atau tetangga yang sudah akrab, kamu bisa meminta tolong secara santai dengan '
                 '*Vてくれない* (dengan intonasi naik di akhir) atau *Vてもらえない* yang terasa sedikit lebih lembut '
                 '(*はしごを貸してくれない*, *かぎを返してくれない*).',
            tips=[
                'Ucapkan dengan nada bertanya naik di akhir kalimat agar terdengar ramah seperti permintaan, bukan pernyataan negatif.',
                'Perhatikan bedanya: 貸す = meminjamkan (はしごを貸してくれない = "bisa pinjamin tangga nggak?"), sedangkan 返す = mengembalikan.',
            ],
            exercise=[
                fill('はしごを貸してくれない', 'くれない', hint='minta tolong santai'),
                order('はしごを貸してくれない', ['はしご', 'を', '貸して', 'くれない']),
                write('Tulis: "Bisa kembalikan kuncinya?" (santai)', 'かぎを返してくれない'),
            ],
        ),
    ],
    kanji_words={
        '隣': [('隣', 'となり', 'sebelah, tetangga sebelah')],
        '親': [('親せつ', 'しんせつ', 'ramah, baik hati')],
        '荷': [('荷物', 'にもつ', 'barang bawaan, paket')],
        '思': [('思う', 'おもう', 'berpikir, merasa'), ('思います', 'おもいます', 'menurut saya (sopan)')],
    },
    dialog={
        'title': 'Saling pinjam alat dengan tetangga sebelah',
        'intro': 'Rina mulai akrab dengan tetangganya di apartemen Kobe dan saling meminjam perkakas rumah.',
        'lines': [
            ('Rina', 'かさを貸してほしいです'),
            ('Rina', 'どうぐを貸してほしいです'),
            ('Rina', 'はしごを貸してくれない'),
            ('Tetangga', '夜は電話しないでほしいです'),
            ('Tetangga', 'もえるごみは月曜日に出すようにしてください'),
        ],
        'questions': [
            ask('Tiga barang apa yang ingin dipinjam Rina?', 'Payung (かさ), perkakas/alat (どうぐ), dan tangga lipat (はしご).'),
            ask('Apa harapan tetangga kepada Rina pada malam hari?', 'Agar Rina tidak menelepon di malam hari (夜は電話しないでほしいです).'),
            ask('Pengingat apa yang juga disampaikan tetangga di akhir?', 'Mengeluarkan sampah yang bisa dibakar pada hari Senin.'),
        ],
    },
    culture=[
        (
            'おすそわけ, おかえし, dan semangat おたがいさま',
            'Saat mendapat banyak buah atau oleh-oleh, warga Jepang sering berbagi ke 隣 (tetangga sebelah) — tradisi '
            'ini disebut おすそわけ. Bila teman merasa sungkan (もうしわけない), balasan hangatnya adalah おたがいさま ("kita saling bantu kok").',
        ),
        (
            'Menjaga ketenangan malam di apartemen',
            'Dinding apartemen kecil di Jepang sering cukup tipis, sehingga suara telepon malam, mesin cuci, atau '
            'musik keras mudah dianggap うるさい (berisik). Menjaga jam tenang membuat hubungan dengan tetangga tetap nyaman.',
        ),
    ],
    final=[
        read('夜は電話しないでほしいです'),
        read('はしごを貸してくれない'),
        write('Tulis: "Saya ingin kamu meminjamkan payung."', 'かさを貸してほしいです'),
        kanji_write(('となり', '隣'), ('にもつ', '荷物'), ('おもう', '思う')),
    ],
    can=[
        'menyatakan harapan terhadap tindakan orang lain dengan Vてほしい dan Vないでほしい',
        'meminta tolong santai kepada orang akrab dengan Vてくれない dan Vてもらえない',
        'membaca dan menulis kanji 隣 親 荷 思',
    ],
)
