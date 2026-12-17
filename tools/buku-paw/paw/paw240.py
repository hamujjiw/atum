from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-240',
    series='Tokyo · Tahap 12 · Puncak Tokyo',
    goals=[
        'menyatakan proses panjang yang berujung pada hasil akhir memakai N・Vにいたる',
        'menyatakan perubahan sikap saat topik atau momen besar tiba memakai 〜となると',
        'mengenal kosakata lisensi, awal langkah baru, dan langit berbintang',
        'membaca dan menulis 5 kanji N2: 了 免 宇 宙 星',
    ],
    warmup=[
        fill('指導を期待こそすれ、批判することはありません', 'こそすれ', lead='Lengkapi:', hint='justru ... takkan'),
        fill('今日をもって、東京の講義を修了します', 'をもって', lead='Lengkapi:', hint='terhitung hari ini'),
        fill('卒業をもって、大学の勉強が終わります', 'をもって', lead='Lengkapi:', hint='dengan kelulusan ini'),
    ],
    vocab=[
        ('Kelulusan dan langkah baru', ['menkyo', 'seikatsu', 'menkyoshou', 'shingaku', 'shousho', 'kadode']),
        ('Langit malam dan luar angkasa', ['uchuu', 'hoshizora', 'tenmondai', 'kibou', 'yozora', 'wakusei', 'bouenkyou']),
    ],
    trace=['uchuu', 'kibou'],
    spell=['kadode', 'yozora'],
    patterns=[
        Pattern(
            'ni-itaru',
            'N・Vにいたる: akhirnya berujung pada ...',
            'N / V(kamus) + にいたる / にいたりました',
            examples=['長い研究のけっか、理論が完成するにいたりました', '毎日の勉強により、卒業と修了にいたりました'],
            body='Pola *にいたる* menyatakan bahwa setelah melewati proses panjang atau berbagai tahapan, akhirnya tercapai hasil penting tersebut. Pola ini sering dipakai dalam bentuk lampau resmi *にいたりました* untuk laporan, pidato, atau ringkasan perjalanan.',
            tips=[
                'Bisa menempel pada kata benda (卒業と修了にいたりました, 取得にいたりました) maupun kata kerja kamus (完成するにいたりました).',
                'Biasanya didahului penanda sebab atau proses panjang seperti 長い研究のけっか atau 毎日の勉強により.',
            ],
            exercise=[
                fill('長い研究のけっか、理論が完成するにいたりました', 'にいたりました', hint='berujung pada'),
                order('毎日の勉強により、卒業と修了にいたりました', ['毎日の', '勉強により、', '卒業と修了', 'にいたりました']),
                write('Tulis: "Berkat belajar tiap hari, tercapai kelulusan dan penuntasan."', '毎日の勉強により、卒業と修了にいたりました'),
            ],
        ),
        Pattern(
            'to-naruto',
            '〜となると: begitu menyangkut / tiba saat ...',
            'N / V(biasa) + となると + perubahan sikap atau kenyataan',
            examples=['宇宙や星空の話となると、彼は声があかるくなります', '卒業となると、きぼうと心配がどちらもあります'],
            body='Pola *〜となると* menandai dua hal: ketika suatu momen penting akhirnya tiba, atau ketika topik pembicaraan beralih ke hal tertentu sehingga sikap dan perasaan seseorang berubah berbeda dari biasanya.',
            tips=[
                'Kata benda menempel langsung tanpa だ (卒業となると, 話となると, 社会での生活となると).',
                'Sering diikuti perubahan antusiasme atau kesadaran baru, seperti 声があかるくなります atau 責任が大切です.',
            ],
            exercise=[
                fill('宇宙や星空の話となると、彼は声があかるくなります', 'となると', hint='kalau menyangkut'),
                order('卒業となると、きぼうと心配がどちらもあります', ['卒業となると、', 'きぼうと心配が', 'どちらも', 'あります']),
                write('Tulis: "Begitu tiba saat kelulusan, harapan dan cemas sama-sama ada."', '卒業となると、きぼうと心配がどちらもあります'),
            ],
        ),
    ],
    kanji_words={
        '了': [('修了', 'しゅうりょう', 'penuntasan kursus')],
        '免': [('免許', 'めんきょ', 'surat izin, lisensi')],
        '宇': [('宇宙', 'うちゅう', 'luar angkasa')],
        '宙': [('宇宙', 'うちゅう', 'luar angkasa')],
        '星': [('星空', 'ほしぞら', 'langit berbintang')],
    },
    dialog={
        'title': 'Menatap langit malam, menuntaskan Tokyo',
        'intro': 'Seusai upacara penutupan kursus di Tokyo, Rina dan Tanaka berdiri di halaman observatorium menatap langit malam sambil merayakan langkah baru mereka.',
        'lines': [
            ('Tanaka', '今日をもって、東京の講義を修了します'),
            ('Rina', '毎日の勉強により、卒業と修了にいたりました'),
            ('Tanaka', '長い勉強のけっか、免許の取得にいたりました'),
            ('Rina', '卒業となると、きぼうと心配がどちらもあります'),
            ('Tanaka', '宇宙や星空の話となると、彼は声があかるくなります'),
        ],
        'questions': [
            ask('Apa yang berhasil diraih berkat belajar setiap hari menurut Rina?', 'Kelulusan dan penuntasan kursus (毎日の勉強により、卒業と修了にいたりました).'),
            ask('Bagaimana perubahan sikap saat topik beralih ke angkasa dan bintang?', 'Suaranya menjadi ceria (宇宙や星空の話となると、彼は声があかるくなります).'),
        ],
    },
    culture=[
        (
            'Observatorium Astronomi Nasional di Mitaka',
            'Di pinggiran barat 東京 yang rimbun, Observatorium Astronomi Nasional Jepang di Mitaka menyimpan kubah teleskop bersejarah sejak 1924. Kawasannya terbuka gratis bagi umum untuk belajar tentang 宇宙 dan mengamati 星空.',
        ),
        (
            'Menuntaskan 24 bab puncak perjalanan Tokyo',
            'Selamat! Kamu telah menuntaskan seluruh 24 bab 東京, mulai dari 渋谷, Asakusa, 秋葉原, hingga Marunouchi, hukum, riset, sastra, dan langit malam Mitaka. Terus jaga ketekunanmu saat melangkah ke tantangan N2 berikutnya!',
        ),
    ],
    final=[
        read('長い勉強のけっか、免許の取得にいたりました'),
        read('社会での生活となると、じょうしきと責任が大切です'),
        write('Tulis: "Hasil belajar panjang berujung pada perolehan lisensi."', '長い勉強のけっか、免許の取得にいたりました'),
        kanji_write(('しゅうりょう', '修了'), ('めんきょ', '免許'), ('うちゅう', '宇宙'), ('ほしぞら', '星空')),
    ],
    can=[
        'menyatakan proses panjang yang berujung pada hasil akhir memakai N・Vにいたる',
        'menyatakan perubahan sikap saat topik atau momen besar tiba memakai 〜となると',
        'membaca dan menulis kanji 了 免 宇 宙 星',
    ],
)
