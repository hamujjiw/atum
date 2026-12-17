from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-212',
    series='Yokohama · Tahap 10 · Kereta dan layanan',
    goals=[
        'menyatakan "baik ... maupun ..., tetap sama" secara formal memakai Nにせよ',
        'menyampaikan kabar resmi dari pihak lain ("menurut kabar ...") dengan 〜とのことだ',
        'mengenal kosakata loket layanan, etika tamu, penerbitan, dan berita',
        'membaca dan menulis 5 kanji N2: 敬 謝 領 刊 載',
    ],
    warmup=[
        fill('安全のためとあれば、時間をかけても確認します', 'とあれば', lead='Lengkapi:', hint='kalau demi'),
        fill('問い合わせが多いとすると、対応の人がたりません', 'とすると', lead='Lengkapi:', hint='kalau benar'),
        fill('料金の金額がちがうとすると、会社へ行くべきです', 'とすると', lead='Lengkapi:', hint='kalau benar'),
    ],
    vocab=[
        ('Loket dan etika tamu', ['madoguchi', 'raikyaku', 'ryoushuusho', 'ojigi', 'seijitsu', 'moushiageru']),
        ('Penerbitan dan berita', ['shinkan', 'keisai', 'kiji', 'houdou', 'kisha', 'sokuhou']),
    ],
    trace=['kiji', 'kisha'],
    spell=['ojigi', 'shinkan'],
    patterns=[
        Pattern(
            'ni-seyo',
            'Nにせよ: baik ... maupun ... (tetap sama)',
            'N1 + にせよ + N2 + にせよ、kesimpulan',
            examples=['敬語にせよふつうの言葉にせよ、ていねいに話すべきです', '社員にせよお客様にせよ、感謝の心が大切です'],
            body='Pola *にせよ〜にせよ* dipakai untuk menyebut dua pihak atau pilihan berbeda, lalu menegaskan bahwa aturan, sikap, atau hasilnya tetap berlaku sama bagi keduanya. Ragamnya lebih formal daripada percakapan sehari-hari.',
            tips=[
                'Biasanya dipakai berpasangan (社員にせよお客様にせよ), dan klausa belakang berisi pendapat atau prinsip penting.',
                'Jika hanya dipakai sekali di depan, artinya menjadi "meskipun ..." dengan nada tegas dan tertulis.',
            ],
            exercise=[
                fill('敬語にせよふつうの言葉にせよ、ていねいに話すべきです', 'にせよ', hint='baik ...'),
                order('社員にせよお客様にせよ、感謝の心が大切です', ['社員にせよ', 'お客様にせよ、', '感謝の心が', '大切です']),
                write('Tulis: "Baik staf maupun tamu, rasa terima kasih penting."', '社員にせよお客様にせよ、感謝の心が大切です'),
            ],
        ),
        Pattern(
            'to-no-koto-da',
            '〜とのことだ: menurut kabar / katanya (resmi)',
            'Kalimat bentuk biasa + とのことだ / とのことです',
            examples=['横浜の記事が雑誌に掲載されるとのことです', '新刊は来年でるとのことです'],
            body='Gunakan *とのことだ* atau *とのことです* untuk meneruskan pesan, pengumuman, atau kabar dari pihak lain secara sopan dan resmi. Pola ini sering muncul saat melaporkan isi telepon, surel kantor, atau berita.',
            tips=[
                'Jauh lebih sopan daripada *sou da* atau *tte*; sangat cocok dipakai saat melapor kepada atasan atau pelanggan.',
                'Untuk meneruskan informasi dengan sumber jelas, dapat diawali 報道によると sebelum kalimat とのことです.',
            ],
            exercise=[
                fill('横浜の記事が雑誌に掲載されるとのことです', 'とのことです', hint='menurut kabar'),
                order('新刊は来年でるとのことです', ['新刊は', '来年', 'でる', 'とのことです']),
                write('Tulis: "Menurut kabar, buku terbitan baru keluar tahun depan."', '新刊は来年でるとのことです'),
            ],
        ),
    ],
    kanji_words={
        '敬': [('敬語', 'けいご', 'bahasa hormat')],
        '謝': [('感謝', 'かんしゃ', 'rasa terima kasih')],
        '領': [('領収書', 'りょうしゅうしょ', 'kuitansi')],
        '刊': [('新刊', 'しんかん', 'buku terbitan baru')],
        '載': [('掲載', 'けいさい', 'pemuatan artikel')],
    },
    dialog={
        'title': 'Sikap tulus dan kabar terbitan baru',
        'intro': 'Sambil memeriksa pesan di meja informasi dekat Museum Berita Jepang, Tanaka dan Rina membahas etika pelayanan dan kabar soal buku serta artikel Yokohama.',
        'lines': [
            ('Tanaka', '社員にせよお客様にせよ、感謝の心が大切です'),
            ('Rina', '敬語にせよふつうの言葉にせよ、ていねいに話すべきです'),
            ('Tanaka', '横浜の記事が雑誌に掲載されるとのことです'),
            ('Rina', '報道によると、てんらんかいはせいこうしたとのことです'),
            ('Tanaka', '新刊は来年でるとのことです'),
        ],
        'questions': [
            ask('Sikap apa yang penting dimiliki baik staf maupun pelanggan?', 'Rasa terima kasih (感謝の心).'),
            ask('Kapan buku terbitan baru akan keluar menurut kabar Tanaka?', 'Tahun depan (来年).'),
        ],
    },
    culture=[
        (
            'Newspark, Museum Berita Jepang di Kannai',
            'Yokohama adalah tempat terbitnya surat kabar harian Jepang pertama pada 1871. Di distrik Kannai berdiri Newspark (Japan Newspaper Museum) yang memamerkan mesin cetak lama dan sejarah dunia 報道.',
        ),
        (
            'Ketelitian kuitansi dan pesan tertulis di Jepang',
            'Di loket layanan, pelanggan bisnis sering meminta 領収書 dengan nama perusahaan tertulis tepat dan stempel resmi. Saat menitip pesan di kantor, staf juga mencatat rapi lalu meneruskannya memakai とのことです.',
        ),
    ],
    final=[
        read('敬語にせよふつうの言葉にせよ、ていねいに話すべきです'),
        read('横浜の記事が雑誌に掲載されるとのことです'),
        write('Tulis: "Menurut kabar, buku terbitan baru keluar tahun depan."', '新刊は来年でるとのことです'),
        kanji_write(('けいご', '敬語'), ('かんしゃ', '感謝'), ('りょうしゅうしょ', '領収書'), ('しんかん', '新刊')),
    ],
    can=[
        'menyatakan "baik ... maupun ..." secara formal memakai Nにせよ',
        'menyampaikan kabar atau informasi resmi dari pihak lain memakai 〜とのことだ',
        'membaca dan menulis kanji 敬 謝 領 刊 載',
    ],
)
