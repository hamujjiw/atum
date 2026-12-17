from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-261',
    series='Sendai · Tahap 11 · Sehat & Ekonomi',
    goals=[
        'memberi nasihat atau larangan halus ("sebaiknya tidak ...") memakai V(kamus)べきではない',
        'menggambarkan tingkat perasaan atau keadaan yang tinggi lewat perbandingan memakai 〜ほどだ',
        'mengenal kosakata bagian tubuh, sendi, pernapasan, denyut nadi, dan pencernaan',
        'membaca dan menulis 5 kanji N2: 肝 脳 膝 腕 胸',
    ],
    warmup=[
        fill('文芸の本をよまないようでは、感想文はかけません', 'ようでは', lead='Lengkapi:', hint='kalau sampai tidak'),
        fill('胃腸がよわくても、少しならたべないこともありません', 'こともありません', lead='Lengkapi:', hint='masih bisa'),
        fill('肝心な本なら、今日のうちによまないこともありません', 'こともありません', lead='Lengkapi:', hint='bisa saja'),
    ],
    vocab=[
        ('Bagian tubuh', ['nou', 'mune', 'kyoubu', 'ude', 'tekubi', 'hiza', 'ashikubi']),
        ('Fungsi dan sendi', ['kokyuu', 'shinkokyuu', 'myakuhaku', 'shinkei', 'kansetsu', 'shouka']),
    ],
    trace=['hiza', 'mune'],
    spell=['kokyuu', 'tekubi'],
    patterns=[
        Pattern(
            'beki-dewa-nai',
            'V(kamus)べきではない: sebaiknya tidak V',
            'V(kamus) + べきではない (sopan: べきではありません)',
            examples=['膝が痛いときは、外を走るべきではありません', '胸が痛いときは、運動をするべきではありません'],
            body='Pola *べきではない* adalah bentuk sangkal dari *べきだ*, dipakai untuk memberi *nasihat tegas atau larangan berdasarkan akal sehat, kesehatan, atau moral* ("sebaiknya tidak ..."). Dalam ragam sopan, gunakan *べきではありません*.',
            tips=[
                'Hubungkan langsung ke bentuk kamus (走るべきではありません, 持つべきではありません, するべきではありません).',
                'Karena nadanya agak tegas, pola ini cocok untuk saran umum kesehatan atau aturan, bukan perintah kepada atasan.',
            ],
            exercise=[
                fill('膝が痛いときは、外を走るべきではありません', 'べきではありません', hint='sebaiknya tidak'),
                order('胸が痛いときは、運動をするべきではありません', ['胸が痛いときは、', '運動をする', 'べきではありません']),
                write('Tulis: "Saat dada terasa nyeri, sebaiknya tak olahraga."', '胸が痛いときは、運動をするべきではありません'),
            ],
        ),
        Pattern(
            'hodo-da',
            '〜ほどだ: sampai-sampai ... (sangat)',
            'V(biasa / ない) + ほどだ (sopan: ほどです)',
            examples=['脈拍がはやくて、自分でも驚くほどです', '関節がいたくて、外をあるけないほどです'],
            body='Pola *ほどだ* menggambarkan *seberapa tinggi tingkat suatu keadaan atau rasa* dengan menyebut *akibat nyata atau perbandingan ekstrem* di depannya ("sampai-sampai saya terkejut", "sampai tak kuat berjalan").',
            tips=[
                'Sebabnya sering disebut dulu dengan bentuk て (はやくて, いたくて, つかれて), lalu ditutup akibat + ほどです.',
                'Bisa dipakai dengan bentuk positif (驚くほどです) maupun negatif (あるけないほどです, あがらないほどです).',
            ],
            exercise=[
                fill('脈拍がはやくて、自分でも驚くほどです', 'ほどです', hint='sampai-sampai'),
                order('関節がいたくて、外をあるけないほどです', ['関節がいたくて、', '外をあるけない', 'ほどです']),
                write('Tulis: "Persendian sakit sampai tak kuat jalan di luar."', '関節がいたくて、外をあるけないほどです'),
            ],
        ),
    ],
    kanji_words={
        '肝': [('肝心', 'かんじん', 'paling pokok')],
        '脳': [('脳', 'のう', 'otak')],
        '膝': [('膝', 'ひざ', 'lutut')],
        '腕': [('腕', 'うで', 'lengan')],
        '胸': [('胸', 'むね', 'dada')],
    },
    dialog={
        'title': 'Menjaga kebugaran setelah jalan jauh',
        'intro': 'Seusai banyak berjalan menjelajahi taman dan bukit di Sendai, Rina merasa pegal dan Tanaka mengingatkan agar tidak memaksakan diri saat tubuh nyeri.',
        'lines': [
            ('Rina', '今日はつかれて、腕があがらないほどです'),
            ('Tanaka', '腕や手首が痛いときは、重い荷物を持つべきではありません'),
            ('Rina', '脈拍がはやくて、自分でも驚くほどです'),
            ('Tanaka', '胸が痛いときは、運動をするべきではありません'),
            ('Rina', '膝が痛いときは、外を走るべきではありません'),
        ],
        'questions': [
            ask('Seberapa lelah Rina hari ini?', 'Sangat lelah sampai lengannya tak terangkat (今日はつかれて、腕があがらないほどです).'),
            ask('Apa saran Tanaka saat lengan atau pergelangan tangan terasa sakit?', 'Sebaiknya tidak mengangkat barang berat (腕や手首が痛いときは、重い荷物を持つべきではありません).'),
        ],
    },
    culture=[
        (
            'Olahraga ringan dan napas dalam di taman kota',
            'Warga Sendai gemar menjaga kebugaran dengan jalan pagi di sepanjang tepi Sungai Hirose atau Taman Kotodai. Melakukan peregangan ringan dan *shinkokyuu* (tarikan napas dalam) sebelum beraktivitas membantu mencegah nyeri sendi saat udara dingin.',
        ),
        (
            'Pemeriksaan kesehatan rutin di Jepang',
            'Sekolah, kampus, dan perusahaan di Jepang rutin menggelar *kenkou shindan* (pemeriksaan kesehatan tahunan) yang mencakup pengecekan tinggi, berat, tekanan darah, dan area dada. Kebiasaan ini mendorong deteksi dini sebelum keluhan memburuk.',
        ),
    ],
    final=[
        read('腕や手首が痛いときは、重い荷物を持つべきではありません'),
        read('今日はつかれて、腕があがらないほどです'),
        write('Tulis: "Denyut nadi sangat cepat sampai saya terkejut."', '脈拍がはやくて、自分でも驚くほどです'),
        kanji_write(('かんじん', '肝心'), ('のう', '脳'), ('ひざ', '膝'), ('うで', '腕'), ('むね', '胸')),
    ],
    can=[
        'memberi nasihat atau larangan halus memakai V(kamus)べきではない',
        'menggambarkan tingkat keadaan lewat perbandingan kuat memakai 〜ほどだ',
        'membaca dan menulis kanji 肝 脳 膝 腕 胸',
    ],
)
