from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-75',
    series='Kobe · Tahap 2 · Sampah dan tetangga',
    goals=[
        'meminta orang lain membiasakan suatu hal dengan sopan memakai V(kamus/ない)ようにしてください',
        'menyatakan batas waktu penyelesaian ("paling lambat ...") memakai N / V(kamus)までに',
        'memahami aturan pemilahan sampah (ぶんべつ) dan pengumuman warga di lingkungan tempat tinggal',
        'membaca dan menulis 4 kanji: 場 捨 返 借',
    ],
    warmup=[
        fill('毎朝ごみを出すようにしています', 'ようにしています', lead='Lengkapi:', hint='berusaha rutin'),
        fill('町の決まりを守るようにしています', '守る', lead='Lengkapi:', hint='menaati'),
        fill('町の決まりを守るようにしています', 'ようにしています', lead='Lengkapi:', hint='berusaha rutin'),
    ],
    vocab=[
        ('Pemilahan sampah', ['bunbetsu', 'bunbetsu-suru', 'kan-can', 'bin-bottle', 'petto-botoru', 'gomibukuro']),
        ('Aturan dan lingkungan warga', ['youni-shitekudasai', 'basho', 'suteru-v', 'shuushuubi', 'kairanban', 'jichikai', 'souon']),
    ],
    trace=[],
    spell=['basho', 'souon'],
    patterns=[
        Pattern(
            'youni-shitekudasai',
            'V(kamus/ない)ようにしてください: tolong usahakan / biasakan',
            'V(kamus) / V(ない) + ようにしてください',
            examples=[
                'ごみは分別するようにしてください',
                'もえるごみは月曜日に出すようにしてください',
                'かんとびんは分別するようにしています',
            ],
            body='Bila 〜てください terdengar seperti perintah langsung satu kali, pola *〜ようにしてください* '
                 '("tolong usahakan untuk ...") terdengar lebih halus dan cocok untuk *aturan berulang* atau imbauan '
                 'lingkungan (*ごみは分別するようにしてください*).',
            tips=[
                'Bedakan akhiran keduanya: ようにしています (kebiasaan diri sendiri) vs ようにしてください (imbauan sopan kepada orang lain).',
                'Di depan ようにしてください selalu pakai bentuk kamus (分別する, 出す, 捨てる) atau bentuk ない.',
            ],
            exercise=[
                fill('ごみは分別するようにしてください', 'ようにしてください', hint='tolong usahakan'),
                fill('ごみはこの場所に捨てるようにしてください', '捨てる', hint='membuang'),
                order('ごみはこの場所に捨てるようにしてください', ['ごみ', 'は', 'この', '場所', 'に', '捨てる', 'ようにしてください']),
            ],
        ),
        Pattern(
            'made-ni',
            'N・V(kamus)までに: batas waktu "paling lambat ..."',
            'waktu / tenggat + までに + tindakan yang selesai sebelum batas itu',
            examples=[
                'ごみは月曜日の朝までに出すようにしてください',
                'そだいごみはしゅうしゅうびの朝までに出すようにしてください',
            ],
            body='Partikel *までに* berarti *"paling lambat pada ..."*, menandai batas akhir kapan suatu tindakan '
                 'harus sudah selesai dilakukan (*月曜日の朝までに* = paling lambat Senin pagi).',
            tips=[
                'Bedakan まで dan までに: まで = terus berlangsung sampai titik waktu itu ("tidur sampai pagi"), sedangkan までに = batas akhir penyelesaian ("keluarkan sampah paling lambat pagi").',
            ],
            exercise=[
                fill('ごみは月曜日の朝までに出すようにしてください', 'までに', hint='paling lambat'),
                fill('そだいごみはしゅうしゅうびの朝までに出すようにしてください', 'までに', hint='paling lambat pagi'),
                order('ごみは月曜日の朝までに出すようにしてください', ['ごみ', 'は', '月曜日', 'の', '朝', 'までに', '出す', 'ようにしてください']),
            ],
        ),
    ],
    kanji_words={
        '場': [('場所', 'ばしょ', 'tempat, lokasi'), ('乗り場', 'のりば', 'tempat naik kendaraan')],
        '捨': [('捨てる', 'すてる', 'membuang')],
        '返': [('返す', 'かえす', 'mengembalikan')],
        '借': [('借りる', 'かりる', 'meminjam'), ('借りて', 'かりて', 'pinjam (bentuk て)')],
    },
    dialog={
        'title': 'Penjelasan aturan sampah di apartemen Kobe',
        'intro': 'Pemilik apartemen menjelaskan jadwal dan pemilahan sampah kepada Rina sebagai penghuni baru.',
        'lines': [
            ('Pemilik', 'ごみは分別するようにしてください'),
            ('Rina', 'かんとびんは分別するようにしています'),
            ('Pemilik', 'もえるごみは月曜日に出すようにしてください'),
            ('Rina', '明日の朝までにごみを分別するようにしています'),
            ('Pemilik', 'ごみは月曜日の朝までに出すようにしてください'),
            ('Pemilik', 'そだいごみはしゅうしゅうびの朝までに出すようにしてください'),
        ],
        'questions': [
            ask('Sampah apa saja yang sudah biasa dipilah oleh Rina?', 'Kaleng dan botol kaca (かんとびん).'),
            ask('Kapan batas waktu mengeluarkan sampah yang bisa dibakar?', 'Paling lambat Senin pagi (月曜日の朝までに).'),
            ask('Kapan batas waktu mengeluarkan sampah barang besar (そだいごみ)?', 'Paling lambat pagi hari pengambilan sampah (しゅうしゅうびの朝までに).'),
        ],
    },
    culture=[
        (
            'Kantong ごみぶくろ resmi Kota Kobe',
            'Di Kobe, warga membeli ごみぶくろ (kantong sampah resmi kota) di supermarket atau konbini dengan warna '
            'berbeda sesuai jenisnya (もえるごみ, かん, びん, ペットボトル). Sampah umumnya ditaruh di 場所 khusus pagi hari sebelum truk datang.',
        ),
        (
            'かいらんばん dan じちかい di lingkungan rumah',
            'Banyak permukiman di Jepang punya じちかい (perkumpulan warga) yang mengedarkan かいらんばん (papan edaran '
            'warga) berisi jadwal kegiatan, kebersihan, dan imbauan mengurangi そうおん (kebisingan) malam hari.',
        ),
    ],
    final=[
        read('ごみは月曜日の朝までに出すようにしてください'),
        read('かんとびんは分別するようにしています'),
        fill('ごみは分別するようにしてください', '分別する', lead='Lengkapi:', hint='memilah'),
        kanji_write(('ばしょ', '場所'), ('すてる', '捨てる'), ('かえす', '返す'), ('かりる', '借りる')),
    ],
    can=[
        'menyampaikan imbauan rutin dengan sopan memakai Vようにしてください',
        'membedakan batas waktu までに dan rentang sampai まで',
        'membaca dan menulis kanji 場 捨 返 借',
    ],
)
