from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-117',
    series='Osaka · Tahap 11 · Tetangga dan kenangan',
    goals=[
        'memberikan saran atau prinsip penting memakai V(kamus)ことだ',
        'menegaskan alasan secara kuat ("justru karena ...") dengan 〜からこそ',
        'mengenal kosakata ketekunan belajar, kegagalan, dan keberhasilan',
        'membaca dan menulis 5 kanji N3: 庭 勤 居 困 刻',
    ],
    warmup=[
        fill('明日は試験だから、休むわけにはいきません', 'わけにはいきません', lead='Lengkapi:', hint='tidak bisa begitu saja'),
        fill('おさななじみとはよくけんかしたものです', 'ものです', lead='Lengkapi:', hint='dulu sering'),
        fill('学生の時は毎日うどんを食べたものです', '毎日', lead='Lengkapi:', hint='tiap hari'),
    ],
    vocab=[
        ('Kebiasaan dan usaha belajar', ['tsuzukeru-v', 'hayane', 'kurikaeshite', 'kiroku', 'keizoku', 'kaizen', 'baransu', 'juuyou']),
        ('Perjuangan dan hasil', ['kurou', 'ureshii', 'shippai', 'seikou', 'dekimashita', 'seichou', 'konnan']),
    ],
    trace=['kiroku', 'kurou'],
    spell=['hayane', 'seikou'],
    patterns=[
        Pattern(
            'koto-da',
            'V(kamus)ことだ: sebaiknya / kuncinya adalah ...',
            'V(kamus / ない) + ことです',
            examples=['日本語が上手になりたいなら、毎日続けることです', 'つかれた時は早寝することです'],
            body='Gunakan *V(kamus)ことです* untuk menyampaikan nasihat inti atau kunci keberhasilan ("kuncinya adalah terus berlatih", "sebaiknya tidur lebih cepat"). Lebih bersifat saran prinsip dibanding perintah langsung.',
            tips=[
                'Bentuk ini dipakai memberi nasihat kepada teman atau bawahan; hindari memakainya untuk menasihati atasan langsung.',
            ],
            exercise=[
                fill('つかれた時は早寝することです', 'ことです', hint='sebaiknya'),
                order('つかれた時は早寝することです', ['つかれた時は', '早寝', 'する', 'ことです']),
                write('Tulis: "Untuk kanji, kuncinya menulis berulang-ulang."', 'かんじはくりかえして書くことです'),
            ],
        ),
        Pattern(
            'karakoso',
            '〜からこそ: justru karena ...',
            'bentuk biasa (N / なA + だ) + からこそ + hasil',
            examples=['くろうしたからこそ、合格がうれしいです', 'しっぱいしたからこそ、せいこうできました'],
            body='Tambahkan *こそ* di belakang *から* untuk menyorot satu alasan utama secara penuh perasaan ("justru karena pernah gagal, saya bisa berhasil"). Sering dipakai untuk hasil yang positif atau bermakna.',
            tips=[
                'Untuk kata benda, pakai だ sebelum からこそ; untuk kata kerja atau kata sifat い, langsung からこそ (くろうしたからこそ, しっぱいしたからこそ).',
            ],
            exercise=[
                fill('くろうしたからこそ、合格がうれしいです', 'からこそ', hint='justru karena'),
                order('しっぱいしたからこそ、せいこうできました', ['しっぱいした', 'からこそ、', 'せいこう', 'できました']),
                write('Tulis: "Justru karena susah payah, lulusnya terasa senang."', 'くろうしたからこそ、合格がうれしいです'),
            ],
        ),
    ],
    kanji_words={
        '庭': [('庭', 'にわ', 'taman')],
        '勤': [('転勤', 'てんきん', 'pindah tugas kerja')],
        '居': [('新居', 'しんきょ', 'rumah baru')],
        '困': [('困る', 'こまる', 'kesulitan, bingung')],
        '刻': [('遅刻', 'ちこく', 'terlambat')],
    },
    dialog={
        'title': 'Tips belajar bahasa Jepang',
        'intro': 'Setelah lulus ujian bahasa, Rina berbagi tips belajar kepada Kenji yang sedang menyiapkan target berikutnya.',
        'lines': [
            ('Rina', '日本語が上手になりたいなら、毎日続けることです'),
            ('Rina', 'つかれた時は早寝することです'),
            ('Kenji', 'かんじはくりかえして書くことです'),
            ('Rina', 'くろうしたからこそ、合格がうれしいです'),
            ('Kenji', 'しっぱいしたからこそ、せいこうできました'),
        ],
        'questions': [
            ask('Apa kunci agar jago bahasa Jepang menurut Rina?', 'Terus belajar setiap hari (毎日続けることです).'),
            ask('Kenapa kelulusan terasa begitu menggembirakan bagi Rina?', 'Justru karena ia sudah berjuang susah payah (くろうしたからこそ).'),
        ],
    },
    culture=[
        (
            'Semangat belajar sedikit demi sedikit',
            'Dalam budaya belajar Jepang, ketekunan harian (つづける) jauh lebih dihargai daripada belajar kebut semalam. Prinsip くりかえして menulis kanji dan mencatat きろく adalah cara klasik menaklukkan ujian JLPT.',
        ),
        (
            'Makna kata くろう dalam budaya kerja Jepang',
            'Kata くろう (susah payah) sering dipandang positif di Jepang: pengalaman melewati kesulitan dianggap menempa kedewasaan, sehingga hasil akhirnya terasa makin berharga.',
        ),
    ],
    final=[
        read('日本語が上手になりたいなら、毎日続けることです'),
        read('しっぱいしたからこそ、せいこうできました'),
        write('Tulis: "Kalau capek, sebaiknya tidur cepat."', 'つかれた時は早寝することです'),
        kanji_write(('にわ', '庭'), ('てんきん', '転勤'), ('しんきょ', '新居'), ('こまる', '困る'), ('ちこく', '遅刻')),
    ],
    can=[
        'memberi nasihat penting memakai V(kamus)ことです',
        'menegaskan alasan utama memakai 〜からこそ',
        'membaca dan menulis kanji 庭 勤 居 困 刻',
    ],
)
