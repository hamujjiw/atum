from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-99',
    series='Osaka · Tahap 2 · Kerja di Osaka',
    goals=[
        'menyatakan penilaian dari sudut pandang seseorang memakai Nにとって',
        'mengungkapkan kewajiban moral atau anjuran kuat dengan V(kamus)べきだ',
        'mengenal kosakata nilai kerja, peraturan, dan hal berharga',
        'membaca dan menulis 5 kanji N3: 教 売 台 広 足',
    ],
    warmup=[
        fill('朝ご飯を食べずに会社へ行きました', 'ずに', lead='Lengkapi:', hint='tanpa'),
        fill('けんしゅうせいとしてにほんに来ました', 'として', lead='Lengkapi:', hint='sebagai'),
        fill('きのうは寝ずに勉強をしました', '寝ずに', lead='Lengkapi:', hint='tanpa tidur'),
    ],
    vocab=[
        ('Nilai dan sudut pandang', ['tokubetsu', 'taisetsu', 'jiman', 'ikigai', 'shokuba', 'buka', 'gijutsu', 'mokuteki']),
        ('Aturan dan sikap kerja', ['shinjin', 'kisoku', 'hayame', 'mendou', 'kakunin', 'houkoku', 'gyoumu', 'kaiketsu']),
    ],
    trace=['jiman', 'hayame'],
    spell=['kisoku', 'mendou'],
    patterns=[
        Pattern(
            'nitotte',
            'Nにとって: bagi / menurut sudut pandang N',
            'N (orang / kelompok) + にとって + penilaian',
            examples=['私にとっておおさかはとくべつな町です', 'かぞくは私にとって大切です'],
            body='Gunakan *Nにとって* untuk menunjukkan dari sudut pandang siapa suatu penilaian berlaku ("bagi saya", "bagi karyawan"). Kalimat di belakangnya biasanya berisi penilaian seperti *大切です* atau *とくべつな*.',
            tips=[
                'Jangan pakai にとって untuk fakta objektif murni tanpa penilaian; pola ini selalu membawa sudut pandang atau nilai bagi N.',
            ],
            exercise=[
                fill('かぞくは私にとって大切です', 'にとって', hint='bagi'),
                order('私にとっておおさかはとくべつな町です', ['私にとって', 'おおさかは', 'とくべつな', '町です']),
                write('Tulis: "Bagi karyawan, hari libur itu penting."', '社員にとって休みは大切です'),
            ],
        ),
        Pattern(
            'beki',
            'V(kamus)べきだ: seharusnya dilakukan',
            'V(kamus) + べきです',
            examples=['新人はきそくを守るべきです'],
            body='Pola *べきです* menyatakan hal yang semestinya dilakukan berdasarkan akal sehat, etika, atau tanggung jawab. Untuk larangan lembut ("seharusnya tidak"), tambahkan bentuk negatif di belakang *べき*.',
            tips=[
                'Hindari memakai べきです untuk memerintah atasan karena terkesan menggurui; pola ini lebih tepat untuk prinsip umum atau nasihat kepada rekan/bawahan.',
            ],
            exercise=[
                fill('新人はきそくを守るべきです', 'べきです', hint='seharusnya'),
                order('新人はきそくを守るべきです', ['新人は', 'きそくを', '守る', 'べきです']),
                write('Tulis: "Pagi hari seharusnya menyapa rekan kerja."', '朝はどうりょうにあいさつをするべきです'),
            ],
        ),
    ],
    kanji_words={
        '教': [('教室', 'きょうしつ', 'ruang kelas')],
        '売': [('売る', 'うる', 'menjual')],
        '台': [('台所', 'だいどころ', 'dapur')],
        '広': [('広い', 'ひろい', 'luas')],
        '足': [('足', 'あし', 'kaki')],
    },
    dialog={
        'title': 'Nasihat senior di kantor',
        'intro': 'Tanaka bercerita kepada Rina tentang makna pekerjaan di Osaka dan sikap yang diharapkan dari pegawai baru.',
        'lines': [
            ('Rina', '私にとっておおさかはとくべつな町です'),
            ('Tanaka', '社員にとって休みは大切です'),
            ('Tanaka', '新人はきそくを守るべきです'),
            ('Rina', 'かぞくは私にとって大切です'),
        ],
        'questions': [
            ask('Apa yang penting bagi karyawan menurut Tanaka?', 'Hari libur (休み).'),
            ask('Apa yang seharusnya dilakukan pegawai baru?', 'Menaati peraturan (きそくを守るべきです).'),
        ],
    },
    culture=[
        (
            'Konsep いきがい dalam keseharian',
            'Kata いきがい merujuk pada hal yang memberi alasan semangat menjalani hari—bisa pekerjaan, keluarga, atau hobi kecil. Di Osaka, banyak orang menemukannya lewat komunitas kerja dan kuliner lokal.',
        ),
        (
            'Sapaan pagi dan tepat waktu bagi しんじん',
            'Di lingkungan kantor Jepang, datang はやめ (sedikit lebih awal) dan memberi salam pagi yang jelas kepada rekan kerja dianggap cerminan sikap profesional bagi pegawai baru.',
        ),
    ],
    final=[
        read('社員にとって休みは大切です'),
        read('新人はきそくを守るべきです'),
        write('Tulis: "Keluarga itu berharga bagi saya."', 'かぞくは私にとって大切です'),
        kanji_write(('きょうしつ', '教室'), ('うる', '売る'), ('だいどころ', '台所'), ('ひろい', '広い'), ('あし', '足')),
    ],
    can=[
        'menyatakan sudut pandang seseorang dengan Nにとって',
        'menyampaikan anjuran atau kewajiban wajar memakai V(kamus)べきです',
        'membaca dan menulis kanji 教 売 台 広 足',
    ],
)
