from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-227',
    series='Tokyo · Tahap 6 · Alam dan sains',
    goals=[
        'menyatakan cakupan menyeluruh hingga hal terkecil memakai Nにいたるまで',
        'menyatakan hasil yang bergantung pada satu faktor memakai Nしだいで',
        'mengenal kosakata sistem aturan, pelestarian, dan ekosistem alam',
        'membaca dan menulis 5 kanji N2: 護 施 禁 保 源',
    ],
    warmup=[
        fill('国際条約からみれば、この問題は協力が必要です', 'からみれば', lead='Lengkapi:', hint='dilihat dari'),
        fill('1年をつうじて、東京は観光客が多いです', 'をつうじて', lead='Lengkapi:', hint='sepanjang'),
        fill('裁判をつうじて、憲法の大切さが分かります', 'をつうじて', lead='Lengkapi:', hint='melalui'),
    ],
    vocab=[
        ('Peraturan dan lembaga hukum', ['hogo', 'jisshi', 'seido', 'kiyaku', 'saibansho', 'hourei', 'jourei']),
        ('Pelestarian dan ekosistem', ['hozen', 'shigen', 'junkan', 'shizen', 'seitaikei', 'shinrin']),
    ],
    trace=['hogo', 'seido'],
    spell=['shizen', 'shigen'],
    patterns=[
        Pattern(
            'ni-itaru-made',
            'Nにいたるまで: sampai ke N sekalipun',
            'Aから + B + にいたるまで + tindakan menyeluruh',
            examples=['禁止のルールから保護の制度にいたるまで、くわしく知っています', '憲法から小さなきそくにいたるまで、よく調べます'],
            body='Pola *Nにいたるまで* menekankan bahwa suatu cakupan sangat luas dan tuntas, mulai dari hal besar atau umum hingga detail terkecil atau tahap paling akhir. Polanya jauh lebih tegas daripada sekadar まで.',
            tips=[
                'Hampir selalu berpasangan dengan から di depan untuk menunjukkan rentang utuh, seperti 憲法から小さなきそくにいたるまで.',
                'Cocok dipakai pada laporan resmi, penjelasan persiapan, atau saat memuji ketelitian seseorang.',
            ],
            exercise=[
                fill('禁止のルールから保護の制度にいたるまで、くわしく知っています', 'にいたるまで', hint='hingga sampai ke'),
                order('憲法から小さなきそくにいたるまで、よく調べます', ['憲法から', '小さなきそくに', 'いたるまで、', 'よく調べます']),
                write('Tulis: "Dari konstitusi hingga aturan kecil, saya periksa baik-baik."', '憲法から小さなきそくにいたるまで、よく調べます'),
            ],
        ),
        Pattern(
            'shidai-de',
            'Nしだいで: bergantung pada N',
            'N + しだいで + hasil yang bisa berubah',
            examples=['資源の保全しだいで、未来の自然が変わります', '皆の努力しだいで、環境はきれいになります'],
            body='Pola *Nしだいで* menyatakan bahwa hasil akhir sangat ditentukan oleh faktor N. Karena N bisa berbeda-beda, bagian belakang biasanya berisi kata kerja perubahan seperti 変わります atau なります.',
            tips=[
                'N menempel langsung tanpa partikel (努力しだいで, 保全しだいで, 制度しだいで). Di akhir kalimat, bentuknya *shidai da*.',
                'Jangan tertukar dengan V(ます)しだい ("segera setelah V selesai"); sebelum kata benda, artinya "tergantung pada".',
            ],
            exercise=[
                fill('資源の保全しだいで、未来の自然が変わります', 'しだいで', hint='tergantung pada'),
                order('皆の努力しだいで、環境はきれいになります', ['皆の努力', 'しだいで、', '環境は', 'きれいになります']),
                write('Tulis: "Tergantung usaha semua orang, lingkungan bisa jadi bersih."', '皆の努力しだいで、環境はきれいになります'),
            ],
        ),
    ],
    kanji_words={
        '護': [('保護', 'ほご', 'perlindungan')],
        '施': [('施設', 'しせつ', 'fasilitas umum')],
        '禁': [('禁止', 'きんし', 'dilarang (papan tanda)')],
        '保': [('保全', 'ほぜん', 'pelestarian')],
        '源': [('資源', 'しげん', 'sumber daya')],
    },
    dialog={
        'title': 'Membahas aturan dan lingkungan Tokyo',
        'intro': 'Sambil berjalan di jalur teduh taman kota, Rina dan Tanaka mendiskusikan aturan pelestarian alam serta bagaimana peran warga menentukan masa depan lingkungan Tokyo.',
        'lines': [
            ('Tanaka', '国際条約からみれば、この問題は協力が必要です'),
            ('Rina', '憲法から小さなきそくにいたるまで、よく調べます'),
            ('Tanaka', '新しい制度のじゅんびからじっしにいたるまで、ていねいにしました'),
            ('Rina', '循環の制度しだいで、東京の環境が大きく変わります'),
            ('Tanaka', '資源の保全しだいで、未来の自然が変わります'),
        ],
        'questions': [
            ask('Sejauh mana persiapan sistem aturan baru dilakukan?', 'Dilakukan dengan teliti dari persiapan hingga pelaksanaannya (新しい制度のじゅんびからじっしにいたるまで、ていねいにしました).'),
            ask('Menurut Tanaka, masa depan alam bergantung pada apa?', 'Bergantung pada pelestarian sumber daya (資源の保全しだいで、未来の自然が変わります).'),
        ],
    },
    culture=[
        (
            'Hutan Meiji Jingu, paru-paru hijau buatan di pusat kota',
            'Di sebelah Stasiun Harajuku terhampar hutan kuil Meiji Jingu yang dibangun sejak 1920 dari sekitar 100.000 pohon sumbangan seluruh Jepang. Kini hutan itu tumbuh menjadi 自然 mandiri tempat hidup ratusan satwa kota.',
        ),
        (
            'Peraturan daerah larangan merokok sambil jalan',
            'Banyak distrik di Tokyo memberlakukan 禁止 merokok sambil berjalan di trotoar umum, dipelopori Chiyoda-ku sejak 2002. Sebagai gantinya, pemerintah kota menyediakan 施設 area merokok tertutup di dekat stasiun.',
        ),
    ],
    final=[
        read('新しい制度のじゅんびからじっしにいたるまで、ていねいにしました'),
        read('循環の制度しだいで、東京の環境が大きく変わります'),
        write('Tulis: "Tergantung pelestarian sumber daya, alam masa depan berubah."', '資源の保全しだいで、未来の自然が変わります'),
        kanji_write(('ほご', '保護'), ('しせつ', '施設'), ('きんし', '禁止'), ('ほぜん', '保全'), ('しげん', '資源')),
    ],
    can=[
        'menyatakan cakupan menyeluruh hingga hal kecil memakai Nにいたるまで',
        'menyatakan hasil yang bergantung pada satu faktor memakai Nしだいで',
        'membaca dan menulis kanji 護 施 禁 保 源',
    ],
)
