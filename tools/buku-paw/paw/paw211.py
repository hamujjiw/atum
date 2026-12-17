from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-211',
    series='Yokohama · Tahap 10 · Kereta dan layanan',
    goals=[
        'menyatakan kesiapan melakukan apa pun demi sesuatu ("kalau demi ...") memakai N・V(biasa)とあれば',
        'menarik kesimpulan logis dari satu asumsi ("kalau benar begitu ...") dengan 〜とすると',
        'mengenal kosakata pelayanan tamu, bahasa hormat, dan respons pelanggan',
        'membaca dan menulis 5 kanji N2: 接 遇 応 伺 承',
    ],
    warmup=[
        fill('交通網のせいこうは、地域の協力にほかなりません', 'にほかなりません', lead='Lengkapi:', hint='tidak lain adalah'),
        fill('人口の問題は郡にかぎったことではありません', 'にかぎったことではありません', lead='Lengkapi:', hint='bukan cuma pada'),
        fill('安全な運転は、毎日の努力のけっかにほかなりません', 'にほかなりません', lead='Lengkapi:', hint='tidak lain adalah'),
    ],
    vocab=[
        ('Pelayanan dan respons', ['sekkyaku', 'omotenashi', 'taiou', 'toiawase', 'henshin', 'shouchi', 'shazai']),
        ('Bahasa hormat dan sikap', ['keigo', 'sonkeigo', 'kenjougo', 'teineigo', 'uketamawaru', 'taiguu']),
    ],
    trace=['keigo', 'taiou'],
    spell=['shazai', 'henshin'],
    patterns=[
        Pattern(
            'to-areba',
            'N・V(biasa)とあれば: kalau demi / kalau memang',
            'N / V(biasa) + とあれば + tekad/tindakan penuh',
            examples=['お客様のためとあれば、接客のれんしゅうを毎日します', '必要なこととあれば、いつでもてつだいます'],
            body='Pola *とあれば* menegaskan tekad kuat pembicara: jika demi seseorang atau jika memang suatu hal penting, ia rela mengerahkan usaha ekstra. Sering dipakai dalam konteks pelayanan, keselamatan, maupun keluarga.',
            tips=[
                'Gabungan paling umum adalah 〜のためとあれば (misalnya お客様のためとあれば atau 安全のためとあれば).',
                'Kalimat belakang selalu menunjukkan kesediaan atau usaha nyata, bukan keluhan atau pasrah.',
            ],
            exercise=[
                fill('お客様のためとあれば、接客のれんしゅうを毎日します', 'とあれば', hint='kalau demi'),
                order('必要なこととあれば、いつでもてつだいます', ['必要なこと', 'とあれば、', 'いつでも', 'てつだいます']),
                write('Tulis: "Kalau memang hal yang perlu, saya siap membantu kapan saja."', '必要なこととあれば、いつでもてつだいます'),
            ],
        ),
        Pattern(
            'to-suru-to',
            '〜とすると: kalau benar begitu, berarti ...',
            'V(biasa) / いA / なAだ / Nだ + とすると + kesimpulan',
            examples=['会社が承知したとすると、明日から計画が始まります', '問い合わせが多いとすると、対応の人がたりません'],
            body='Gunakan *とすると* untuk menetapkan satu perkiraan atau informasi sebagai asumsi sementara, lalu menarik kesimpulan logis atau langkah yang harus diambil di bagian belakang kalimat. Pola ini sangat berguna saat rapat perencanaan maupun menganalisis situasi kerja.',
            tips=[
                'Kalimat belakang biasanya berupa perkiraan, dampak, atau saran (misalnya 会社へ行くべきです).',
                'Berbeda dari とあれば yang berisi tekad emosional, とすると dipakai untuk penalaran tenang dan logis.',
            ],
            exercise=[
                fill('会社が承知したとすると、明日から計画が始まります', 'とすると', hint='kalau benar'),
                order('問い合わせが多いとすると、対応の人がたりません', ['問い合わせが', '多いとすると、', '対応の人が', 'たりません']),
                write('Tulis: "Kalau benar pertanyaan banyak, staf penanganan kurang."', '問い合わせが多いとすると、対応の人がたりません'),
            ],
        ),
    ],
    kanji_words={
        '接': [('接客', 'せっきゃく', 'pelayanan tamu')],
        '遇': [('待遇', 'たいぐう', 'perlakuan, fasilitas kerja')],
        '応': [('対応', 'たいおう', 'penanganan, respons')],
        '伺': [('伺う', 'うかがう', 'bertanya, berkunjung (rendah hati)')],
        '承': [('承知', 'しょうち', 'maklum, siap dilaksanakan')],
    },
    dialog={
        'title': 'Menjaga mutu layanan pelanggan',
        'intro': 'Saat mengikuti pelatihan layanan tamu di sebuah hotel tepi teluk Yokohama, Rina dan Tanaka membahas kesiapan staf serta simulasi jumlah pertanyaan pelanggan.',
        'lines': [
            ('Rina', 'お客様のためとあれば、接客のれんしゅうを毎日します'),
            ('Tanaka', '安全のためとあれば、時間をかけても確認します'),
            ('Rina', '問い合わせが多いとすると、対応の人がたりません'),
            ('Tanaka', '会社が承知したとすると、明日から計画が始まります'),
            ('Rina', '必要なこととあれば、いつでもてつだいます'),
        ],
        'questions': [
            ask('Apa yang dilakukan Rina demi melayani pelanggan?', 'Ia berlatih melayani setiap hari (接客のれんしゅうを毎日します).'),
            ask('Apa kesimpulan jika jumlah pertanyaan pelanggan banyak?', 'Staf penanganannya akan kurang (対応の人がたりません).'),
        ],
    },
    culture=[
        (
            'Hotel New Grand dan tradisi omotenashi',
            'Dibuka tahun 1927 di depan Taman Yamashita, Hotel New Grand adalah ikon keramahan Yokohama yang memadukan layanan Barat dan おもてなし Jepang. Beberapa hidangan populer seperti spaghetti Napolitan lahir di sini.',
        ),
        (
            'Tiga lapis bahasa hormat saat melayani tamu',
            'Dalam dunia 接客 di Jepang, petugas memadukan 敬語 yang terdiri dari bahasa sopan umum, peninggi lawan bicara, dan perendah hati. Ungkapan seperti 承知 menandakan staf siap menindaklanjuti permintaan dengan sigap.',
        ),
    ],
    final=[
        read('お客様のためとあれば、接客のれんしゅうを毎日します'),
        read('会社が承知したとすると、明日から計画が始まります'),
        write('Tulis: "Kalau memang hal yang perlu, saya siap membantu kapan saja."', '必要なこととあれば、いつでもてつだいます'),
        kanji_write(('せっきゃく', '接客'), ('たいぐう', '待遇'), ('たいおう', '対応'), ('うかがう', '伺う'), ('しょうち', '承知')),
    ],
    can=[
        'menyatakan kesiapan melakukan sesuatu demi hal penting memakai N・V(biasa)とあれば',
        'menarik kesimpulan logis dari satu asumsi memakai 〜とすると',
        'membaca dan menulis kanji 接 遇 応 伺 承',
    ],
)
