from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-148',
    series='Nagoya · Tahap 2 · Kastil dan kuil',
    goals=[
        'mengungkapkan rasa haru atau kagum yang mendalam ("betapa ...!") memakai 〜ことか',
        'merendahkan atau membatasi tingkat sesuatu ("hanya ... saja") dengan Nにすぎない',
        'mengenal kosakata Kuil Atsuta, nyawa, dan kebetulan',
        'membaca dan menulis 5 kanji N3: 単 識 命 偶 君',
    ],
    warmup=[
        fill('木造というのは木で作った建物のことです', 'というのは', lead='Lengkapi:', hint='adalah'),
        fill('名古屋といえばしゃちほこです', 'といえば', lead='Lengkapi:', hint='kalau soal'),
        fill('愛知県といえば、例えば車の会社が有名です', '例えば', lead='Lengkapi:', hint='misalnya'),
    ],
    vocab=[
        ('Kuil dan keluarga', ['atsutajinguu', 'musuko', 'kimi', 'shinjiru', 'ushinau']),
        ('Perasaan dan nasib', ['ureshikatta', 'inochi', 'guuzen', 'ichibu', 'zentai', 'nayamu', 'motomeru', 'jiyuu']),
    ],
    trace=['inochi', 'guuzen'],
    spell=['musuko', 'atsutajinguu'],
    patterns=[
        Pattern(
            'koto-ka',
            '〜ことか: betapa ... nya! (perasaan mendalam)',
            'どんなに / なんと + A / V(biasa) + ことか',
            examples=['君に会ったときは、どんなにうれしかったことか', '命は、なんと大切なことか'],
            body='Gunakan *〜ことか* bersama kata seru *どんなに* atau *なんと* di depannya untuk meluapkan rasa haru, kagum, atau takjub yang dalam ("betapa senangnya!", "betapa berharganya nyawa!").',
            tips=[
                'Meski berakhiran か, pola 〜ことか bukan pertanyaan yang meminta jawaban, melainkan kalimat seru penuh emosi.',
            ],
            exercise=[
                fill('命は、なんと大切なことか', 'ことか', hint='betapa ... nya'),
                order('君に会ったときは、どんなにうれしかったことか', ['君に会ったときは、', 'どんなに', 'うれしかった', 'ことか']),
                write('Tulis: "Betapa senangnya saat anakku lulus."', '息子が合格したときは、どんなにうれしかったことか'),
            ],
        ),
        Pattern(
            'ni-suginai',
            'Nにすぎない: hanya / cuma N saja (tidak lebih)',
            'N / V(biasa) + にすぎません',
            examples=['それはうわさにすぎません', '私は学生にすぎません'],
            body='Pakai *Nにすぎません* untuk menegaskan bahwa sesuatu tidak sebesar atau sepenting yang dikira—"hanya gosip belaka", "cuma kebetulan saja", atau nada rendah hati "saya cuma mahasiswa".',
            tips=[
                'Jangan tertukar dengan akhiran すぎます ("terlalu", seperti 食べすぎました): にすぎません bermakna "tidak lebih dari / cuma sekadar".',
            ],
            exercise=[
                fill('それはうわさにすぎません', 'にすぎません', hint='hanya ... saja'),
                order('私は学生にすぎません', ['私は', '学生', 'にすぎません']),
                write('Tulis: "Itu cuma kebetulan."', 'それは偶然にすぎません'),
            ],
        ),
    ],
    kanji_words={
        '単': [('単語', 'たんご', 'kosakata')],
        '識': [('知識', 'ちしき', 'pengetahuan')],
        '命': [('命', 'いのち', 'nyawa')],
        '偶': [('偶然', 'ぐうぜん', 'kebetulan')],
        '君': [('君', 'きみ', 'kamu')],
    },
    dialog={
        'title': 'Pagi tenang di Kuil Atsuta',
        'intro': 'Sambil berjalan di hutan rindang Kuil Atsuta Nagoya, Rina dan Yuki berbincang tentang arti pertemuan dan gosip sekitar.',
        'lines': [
            ('Yuki', '君に会ったときは、どんなにうれしかったことか'),
            ('Rina', '命は、なんと大切なことか'),
            ('Yuki', 'それはうわさにすぎません'),
            ('Rina', '私は学生にすぎません'),
        ],
        'questions': [
            ask('Apa yang dirasakan Yuki saat bertemu Rina?', 'Ia merasa betapa senangnya waktu bertemu (どんなにうれしかったことか).'),
            ask('Bagaimana tanggapan Yuki tentang kabar burung yang mereka bahas?', 'Ia bilang itu cuma gosip belaka (うわさにすぎません).'),
        ],
    },
    culture=[
        (
            'Kuil suci あつたじんぐう di tengah kota Nagoya',
            'あつたじんぐう (Atsuta Jingu) adalah salah satu kuil Shinto paling dihormati di Jepang dan telah berdiri sekitar 1.900 tahun. Dikelilingi pohon kamper raksasa, suasananya teduh dan damai meski berada di tengah kota besar.',
        ),
        (
            'Nuansa sapaan 君 dalam bahasa Jepang',
            'Kata 君 ("kamu") dipakai secara akrab dari orang yang lebih tua kepada yang lebih muda, antarteman dekat, atau dalam lirik lagu. Jangan memakai 君 kepada atasan, guru, atau orang yang baru dikenal.',
        ),
    ],
    final=[
        read('君に会ったときは、どんなにうれしかったことか'),
        read('それはうわさにすぎません'),
        write('Tulis: "Betapa berharganya nyawa."', '命は、なんと大切なことか'),
        kanji_write(('たんご', '単語'), ('ちしき', '知識'), ('いのち', '命'), ('ぐうぜん', '偶然'), ('きみ', '君')),
    ],
    can=[
        'mengungkapkan rasa kagum atau haru mendalam memakai 〜ことか',
        'menegaskan sesuatu "hanya sekadar" memakai Nにすぎません',
        'membaca dan menulis kanji 単 識 命 偶 君',
    ],
)
