from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-229',
    series='Tokyo · Tahap 7 · Kampus dan riset',
    goals=[
        'menyimpulkan secara logis ("jadi intinya / artinya ...") memakai 〜というわけだ',
        'meluruskan anggapan ("bukan berarti selalu ...") memakai 〜というわけではない',
        'mengenal kosakata perkuliahan, hipotesis, dan metode riset kampus',
        'membaca dan menulis 5 kanji N2: 講 義 仮 検 証',
    ],
    warmup=[
        fill('温暖化ゆえに、夏の東京はひじょうに暑いです', 'ゆえに', lead='Lengkapi:', hint='oleh karena'),
        fill('寒いひは、温泉に入るにかぎります', 'にかぎります', lead='Lengkapi:', hint='paling mantap'),
        fill('ごみの排出をへらすには、再生にかぎります', 'にかぎります', lead='Lengkapi:', hint='paling mantap'),
    ],
    vocab=[
        ('Perkuliahan dan akademisi', ['kougi', 'gakkai', 'riron', 'daigakuin', 'gakusha', 'teigi']),
        ('Riset dan pengujian', ['kasetsu', 'kenshou', 'jikken', 'bunseki', 'kansatsu', 'suisoku']),
    ],
    trace=['kougi', 'riron'],
    spell=['kasetsu', 'bunseki'],
    patterns=[
        Pattern(
            'to-iu-wake-da',
            '〜というわけだ: jadi artinya ...',
            'V・いA(biasa) / なA・N(だ→な/だった) + というわけだ',
            examples=['大学の講義が終わったので、明日は休みというわけです', '仮説を検証したので、原因がわかったというわけです'],
            body='Pola *〜というわけだ* dipakai untuk menarik kesimpulan wajar dari alasan atau fakta yang sudah jelas sebelumnya ("jadi intinya ..." / "berarti ..."). Sangat sering didahului penghubung sebab seperti ので atau から.',
            tips=[
                'Dalam ragam sopan, akhiran menjadi というわけです. Kata benda langsung menempel tanpa だ (休みというわけです).',
                'Pola ini bukan menyampaikan fakta baru yang mengejutkan, melainkan merangkum makna dari informasi yang barusan disebut.',
            ],
            exercise=[
                fill('大学の講義が終わったので、明日は休みというわけです', 'というわけです', hint='jadi artinya'),
                order('仮説を検証したので、原因がわかったというわけです', ['仮説を検証', 'したので、', '原因がわかった', 'というわけです']),
                write('Tulis: "Karena hipotesis diverifikasi, penyebabnya terungkap."', '仮説を検証したので、原因がわかったというわけです'),
            ],
        ),
        Pattern(
            'to-iu-wake-dewa-nai',
            '〜というわけではない: bukan berarti ...',
            'V・いA(biasa) / なA・N + というわけではない',
            examples=['分析が終わったからといって、検証がいらないというわけではありません', '講義が難しいからといって、分からないというわけではありません'],
            body='Pola *〜というわけではない* melembutkan penyangkalan atau meluruskan anggapan keliru ("meski begitu, bukan berarti selalu ..."). Cocok dipakai dalam diskusi ilmiah, ulasan, dan percakapan sopan.',
            tips=[
                'Sangat sering berpasangan dengan からといって di depan ("meskipun ..., bukan berarti ...").',
                'Bandingkan dengan ことにはならない: というわけではない lebih luas dan bisa dipakai untuk menolak generalisasi sehari-hari.',
            ],
            exercise=[
                fill('分析が終わったからといって、検証がいらないというわけではありません', 'というわけではありません', hint='bukan berarti'),
                order('講義が難しいからといって、分からないというわけではありません', ['講義が難しい', 'からといって、', '分からない', 'というわけではありません']),
                write('Tulis: "Meskipun kuliahnya sulit, bukan berarti tidak bisa paham."', '講義が難しいからといって、分からないというわけではありません'),
            ],
        ),
    ],
    kanji_words={
        '講': [('講義', 'こうぎ', 'kuliah')],
        '義': [('講義', 'こうぎ', 'kuliah')],
        '仮': [('仮説', 'かせつ', 'hipotesis')],
        '検': [('検証', 'けんしょう', 'verifikasi')],
        '証': [('検証', 'けんしょう', 'verifikasi')],
    },
    dialog={
        'title': 'Berdiskusi usai kuliah di kampus Tokyo',
        'intro': 'Sambil duduk di halaman kampus seusai kuliah sore, Rina dan Tanaka membahas hasil verifikasi hipotesis serta jadwal mereka setelah presentasi konferensi.',
        'lines': [
            ('Rina', '大学の講義が終わったので、明日は休みというわけです'),
            ('Tanaka', '学会で発表したので、理論が有名になったというわけです'),
            ('Rina', '講義が難しいからといって、分からないというわけではありません'),
            ('Tanaka', 'じっけんがせいこうしたからといって、理論が完成したというわけではありません'),
            ('Rina', '疲れた時は、しょくぶつえんを歩くにかぎります'),
        ],
        'questions': [
            ask('Mengapa teori itu menjadi terkenal menurut Tanaka?', 'Karena sudah dipresentasikan di konferensi ilmiah (学会で発表したので、理論が有名になったというわけです).'),
            ask('Apa peringatan Tanaka meski eksperimennya berhasil?', 'Bukan berarti teorinya sudah tuntas (じっけんがせいこうしたからといって、理論が完成したというわけではありません).'),
        ],
    },
    culture=[
        (
            'Kampus Hongo dan Gerbang Merah *Akamon*',
            'Di Bunkyo-ku berdiri kampus Hongo Universitas 東京 yang terkenal dengan gerbang kayu merah *Akamon* peninggalan zaman Edo (1827). Tiap akhir musim gugur, jalan utamanya berubah keemasan oleh daun pohon ginkgo.',
        ),
        (
            'Budaya seminar *zemi* dan laboratorium kampus',
            'Di universitas Jepang, mahasiswa tingkat atas tidak hanya duduk di ruang 講義 besar. Mereka bergabung ke kelas seminar kecil (*zemi*) atau laboratorium riset untuk mendiskusikan 仮説, melakukan 検証, dan menulis skripsi bersama.',
        ),
    ],
    final=[
        read('学会で発表したので、理論が有名になったというわけです'),
        read('じっけんがせいこうしたからといって、理論が完成したというわけではありません'),
        write('Tulis: "Karena kuliah universitas usai, berarti besok libur."', '大学の講義が終わったので、明日は休みというわけです'),
        kanji_write(('こうぎ', '講義'), ('かせつ', '仮説'), ('けんしょう', '検証')),
    ],
    can=[
        'menarik kesimpulan wajar dari suatu alasan memakai 〜というわけだ',
        'meluruskan anggapan atau generalisasi memakai 〜というわけではない',
        'membaca dan menulis kanji 講 義 仮 検 証',
    ],
)
