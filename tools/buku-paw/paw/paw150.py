from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-150',
    series='Nagoya · Tahap 3 · Cuaca Nagoya',
    goals=[
        'menyatakan hasil yang bertentangan dengan perkiraan/keinginan memakai Nにはんして',
        'menyatakan syarat batas keadaan ("selama masih ...") dengan V(kamus)かぎり',
        'mengenal kosakata ramalan cuaca, badai salju, pendapat, dan kesalahpahaman',
        'membaca dan menulis 5 kanji N3: 吹 積 疑 誤 否',
    ],
    warmup=[
        fill('あつたじんぐうで心をこめていのりました', 'をこめて', lead='Lengkapi:', hint='dengan sepenuh'),
        fill('社長にかわって私が発表します', 'にかわって', lead='Lengkapi:', hint='menggantikan'),
        fill('心をこめて歌を歌います', '歌います', lead='Lengkapi:', hint='bernyanyi'),
    ],
    vocab=[
        ('Cuaca dan keadaan', ['tsumorimashita', 'amarimashita', 'hashirimasen', 'tsuzuku', 'mitomeru', 'hakaru', 'shimesu']),
        ('Pendapat dan perkiraan', ['sansei', 'yosou', 'utagau', 'gokai', 'hitei', 'fusegu', 'sakeru']),
    ],
    trace=['yosou', 'gokai'],
    spell=['sansei', 'utagau'],
    patterns=[
        Pattern(
            'ni-hanshite',
            'Nにはんして: berlawanan / bertentangan dengan N',
            'N (ramalan / perkiraan / pendapat) + にはんして + hasil sebaliknya',
            examples=['予報にはんして、雪が積もりました', '父の意見にはんして、私は名古屋で働くことにしました'],
            body='Gunakan *Nにはんして* ketika kenyataan atau keputusan yang terjadi justru *berlawanan* dengan perkiraan, ramalan cuaca (*予報*), atau pendapat orang lain (*意見*).',
            tips=[
                'N di depan にはんして biasanya berupa harapan, perkiraan, aturan, atau pendapat (予報, 予想, 意見).',
            ],
            exercise=[
                fill('予報にはんして、雪が積もりました', 'にはんして', hint='berlawanan dengan'),
                order('父の意見にはんして、私は名古屋で働くことにしました', ['父の意見にはんして、', '私は', '名古屋で', '働くことにしました']),
                write('Tulis: "Berlawanan dengan ramalan, saljunya menumpuk."', '予報にはんして、雪が積もりました'),
            ],
        ),
        Pattern(
            'kagiri',
            'V(kamus)かぎり: selama masih ... / sejauh ...',
            'V(biasa) / A + かぎり + keadaan yang terus berlaku',
            examples=['吹雪が続くかぎり、バスは走りません', '私がいるかぎり、君はだいじょうぶです'],
            body='Pakai *かぎり* untuk menetapkan batas syarat: *selama* keadaan di depan masih berlangsung, keadaan di belakang terus berlaku ("selama badai salju berlanjut, bus tidak jalan"). Bisa juga berarti "semampu mungkin" (*できるかぎり*).',
            tips=[
                'Perhatikan bedanya: できるかぎり berarti "semampu/sebisa mungkin", sedangkan V(kamus)かぎり berarti "selama V masih berlangsung".',
            ],
            exercise=[
                fill('吹雪が続くかぎり、バスは走りません', 'かぎり', hint='selama'),
                order('私がいるかぎり、君はだいじょうぶです', ['私が', 'いるかぎり、', '君は', 'だいじょうぶです']),
                write('Tulis: "Saya akan berusaha semampu saya."', 'できるかぎりがんばります'),
            ],
        ),
    ],
    kanji_words={
        '吹': [('吹雪', 'ふぶき', 'badai salju')],
        '積': [('積もりました', 'つもりました', 'menumpuk (lampau)')],
        '疑': [('疑う', 'うたがう', 'curiga, ragu')],
        '誤': [('誤解', 'ごかい', 'salah paham')],
        '否': [('否定', 'ひてい', 'menyangkal')],
    },
    dialog={
        'title': 'Salju tak terduga di Nagoya',
        'intro': 'Salju turun mendadak di luar ramalan cuaca Nagoya, dan Sato memberi tahu Rina tentang kondisi transportasi.',
        'lines': [
            ('Rina', '予報にはんして、雪が積もりました'),
            ('Sato', '吹雪のため、電車にかわってバスが走ります'),
            ('Sato', '吹雪が続くかぎり、バスは走りません'),
            ('Rina', '父の意見にはんして、私は名古屋で働くことにしました'),
            ('Sato', '私がいるかぎり、君はだいじょうぶです'),
        ],
        'questions': [
            ask('Apa yang terjadi berlawanan dengan ramalan cuaca hari itu?', 'Salju menumpuk (雪が積もりました).'),
            ask('Keputusan apa yang diambil Rina walau berlawanan dengan pendapat ayahnya?', 'Ia memutuskan bekerja di Nagoya (名古屋で働くことにしました).'),
        ],
    },
    culture=[
        (
            'Angin dingin "Ibuki-oroshi" di musim dingin Nagoya',
            'Meski terletak di dataran rendah, Nagoya di musim dingin sering diterpa angin gunung dingin dari arah Gunung Ibuki sehingga sesekali turun salju mendadak yang mengejutkan di luar 予報.',
        ),
        (
            'Layanan bus pengganti saat cuaca ekstrem',
            'Jika jalur kereta terganggu akibat 吹雪 atau angin kencang, perusahaan kereta di Jepang sigap mengumumkan transportasi alternatif (seperti bus pengganti) lewat papan layar stasiun dan aplikasi.',
        ),
    ],
    final=[
        read('予報にはんして、雪が積もりました'),
        read('吹雪が続くかぎり、バスは走りません'),
        write('Tulis: "Selama aku ada, kamu aman."', '私がいるかぎり、君はだいじょうぶです'),
        kanji_write(('ふぶき', '吹雪'), ('つもりました', '積もりました'), ('うたがう', '疑う'), ('ごかい', '誤解'), ('ひてい', '否定')),
    ],
    can=[
        'menyatakan hasil yang berlawanan dengan perkiraan memakai Nにはんして',
        'menyatakan batas syarat yang terus berlaku memakai V(kamus)かぎり',
        'membaca dan menulis kanji 吹 積 疑 誤 否',
    ],
)
