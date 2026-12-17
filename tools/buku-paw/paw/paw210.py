from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-210',
    series='Yokohama · Tahap 9 · Gaya hidup dan rapat',
    goals=[
        'menegaskan sebab atau hakikat tunggal ("tidak lain adalah ...") memakai Nにほかならない',
        'menyatakan suatu hal tidak hanya terbatas pada satu tempat dengan Nにかぎったことではない',
        'mengenal kosakata wilayah kota, kantor distrik, dan operasional kereta',
        'membaca dan menulis 5 kanji N2: 域 圏 郊 区 郡',
    ],
    warmup=[
        fill('討論では譲る心のみならず、合意も大切です', 'のみならず', lead='Lengkapi:', hint='tidak hanya'),
        fill('横浜をかわきりに、首都圏の路線が拡大しました', 'をかわきりに', lead='Lengkapi:', hint='dimulai dari'),
        fill('首都圏をかわきりに、環境の支援が始まります', 'をかわきりに', lead='Lengkapi:', hint='dimulai dari'),
    ],
    vocab=[
        ('Wilayah dan jadwal', ['kinkou', 'chiku', 'gun-county', 'kuyakusho', 'kenchou', 'jikokuhyou']),
        ('Operasional kereta', ['unkou', 'shinkansen-n2', 'teisha', 'shihatsu', 'shuuten', 'sharyou', 'chien']),
    ],
    trace=['chiku', 'chien'],
    spell=['kinkou', 'teisha'],
    patterns=[
        Pattern(
            'ni-hoka-naranai',
            'Nにほかならない: tidak lain adalah ...',
            'N(sebab/hakikat) + にほかならない / にほかなりません',
            examples=['近郊の成長は、路線の拡大のけっかにほかなりません', '交通網のせいこうは、地域の協力にほかなりません'],
            body='Pola *にほかならない* digunakan untuk menegaskan dengan penuh keyakinan bahwa sebab atau inti suatu hal "tidak lain dan tidak bukan adalah N". Ragamnya tegas dan resmi, sering dipakai dalam pidato atau kesimpulan.',
            tips=[
                'Karena bernada sangat yakin, hindari menggabungkannya dengan kata dugaan lemah seperti "mungkin".',
                'Sangat sering muncul bersama kata benda hasil atau sebab seperti 協力 atau 努力のけっか.',
            ],
            exercise=[
                fill('近郊の成長は、路線の拡大のけっかにほかなりません', 'にほかなりません', hint='tidak lain adalah'),
                order('交通網のせいこうは、地域の協力にほかなりません', ['交通網の', 'せいこうは、', '地域の協力', 'にほかなりません']),
                write('Tulis: "Sukses jaringan transit tak lain buah kerja sama."', '交通網のせいこうは、地域の協力にほかなりません'),
            ],
        ),
        Pattern(
            'ni-kagitta-koto-dewa-nai',
            'Nにかぎったことではない: bukan cuma di ... saja',
            'N(tempat/hal) + にかぎったことではない',
            examples=['電車のおくれは特急にかぎったことではありません', '人口の問題は郡にかぎったことではありません'],
            body='Gunakan *にかぎったことではない* untuk menjelaskan bahwa suatu masalah atau fenomena tidak hanya terjadi pada N saja, melainkan juga dialami tempat, kelompok, atau waktu lain. Cocok untuk meluruskan anggapan bahwa sebuah persoalan cuma milik satu pihak.',
            tips=[
                'Sering dipakai untuk menanggapi keluhan atau isu umum seperti masalah lingkungan, penduduk, atau kereta terlambat.',
                'Langsung menempel pada kata benda (首都圏にかぎったことではありません, 特急にかぎったことではありません).',
            ],
            exercise=[
                fill('電車のおくれは特急にかぎったことではありません', 'にかぎったことではありません', hint='bukan cuma pada'),
                order('人口の問題は郡にかぎったことではありません', ['人口の問題は', '郡に', 'かぎったこと', 'ではありません']),
                write('Tulis: "Masalah penduduk tidak terbatas pada kabupaten."', '人口の問題は郡にかぎったことではありません'),
            ],
        ),
    ],
    kanji_words={
        '域': [('地域', 'ちいき', 'daerah')],
        '圏': [('首都圏', 'しゅとけん', 'wilayah ibu kota')],
        '郊': [('近郊', 'きんこう', 'pinggiran kota dekat')],
        '区': [('区役所', 'くやくしょ', 'kantor distrik')],
        '郡': [('郡', 'ぐん', 'kabupaten')],
    },
    dialog={
        'title': 'Menunggu kereta di Stasiun Yokohama',
        'intro': 'Sambil mengecek papan jadwal kereta di Stasiun Yokohama, Rina dan Tanaka mengobrol tentang pesatnya pertumbuhan pinggiran kota dan isu transportasi.',
        'lines': [
            ('Tanaka', '交通網のせいこうは、地域の協力にほかなりません'),
            ('Rina', '近郊の成長は、路線の拡大のけっかにほかなりません'),
            ('Tanaka', '安全な運転は、毎日の努力のけっかにほかなりません'),
            ('Rina', '電車のおくれは特急にかぎったことではありません'),
            ('Tanaka', '環境の問題は首都圏にかぎったことではありません'),
        ],
        'questions': [
            ask('Apa kunci keberhasilan jaringan transportasi menurut Tanaka?', 'Tidak lain adalah kerja sama daerah (地域の協力).'),
            ask('Apakah keterlambatan kereta hanya terjadi pada kereta ekspres?', 'Tidak, bukan terbatas pada kereta ekspres saja.'),
        ],
    },
    culture=[
        (
            'Stasiun Yokohama dan enam operator kereta',
            'Stasiun Yokohama termasuk salah satu stasiun tersibuk di dunia karena dilayani enam perusahaan kereta sekaligus. Dari sini, penumpang mudah berpindah menuju Tokyo, Kamakura, hingga kawasan 近郊.',
        ),
        (
            'Delapan belas distrik di Kota Yokohama',
            'Sebagai kota berpenduduk terbesar kedua di Jepang setelah 23 distrik khusus Tokyo, Yokohama terbagi menjadi 18 distrik (*ku*). Layanan warga seperti surat domisili ditangani langsung di setiap 区役所.',
        ),
    ],
    final=[
        read('近郊の成長は、路線の拡大のけっかにほかなりません'),
        read('環境の問題は首都圏にかぎったことではありません'),
        write('Tulis: "Masalah penduduk tidak terbatas pada kabupaten."', '人口の問題は郡にかぎったことではありません'),
        kanji_write(('ちいき', '地域'), ('しゅとけん', '首都圏'), ('きんこう', '近郊'), ('くやくしょ', '区役所'), ('ぐん', '郡')),
    ],
    can=[
        'menegaskan sebab atau hakikat tunggal memakai Nにほかならない',
        'menyatakan suatu hal tidak terbatas pada satu tempat memakai Nにかぎったことではない',
        'membaca dan menulis kanji 域 圏 郊 区 郡',
    ],
)
