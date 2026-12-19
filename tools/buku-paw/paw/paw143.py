from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-143',
    series='Kyoto · Tahap 12 · Pamit dari Kyoto',
    goals=[
        'menyatakan pemicu atau awal mula sebuah perubahan memakai Nをきっかけに',
        'menyatakan pertentangan lembut ("meskipun ..., tapi ...") dengan 〜ものの',
        'mengenal kosakata awal mula, kunjungan, perjalanan, dan cita-cita',
        'membaca dan menulis 5 kanji N3: 訪 途 平 和 成',
    ],
    warmup=[
        fill('旅館に着きしだいれんらくします', 'しだい', lead='Lengkapi:', hint='begitu tiba'),
        fill('皆で助け合うことが大切です', '合う', lead='Lengkapi:', hint='saling'),
        fill('仕事が終わりしだい帰ります', '終わり', lead='Lengkapi:', hint='selesai'),
    ],
    vocab=[
        ('Pemicu dan cita-cita', ['kikkake', 'tazuneru', 'tochuu', 'shourai-yume', 'majime', 'nesshin']),
        ('Kontras (〜ものの)', ['kimeta-mono', 'naratta-mono', 'jishin-conf', 'kesshin', 'koukai-regret', 'yatto', 'katsuyou']),
    ],
    trace=['kikkake', 'tochuu'],
    spell=['tazuneru', 'shourai-yume'],
    patterns=[
        Pattern(
            'wo-kikkake-ni',
            'Nをきっかけに: berawal dari / dipicu oleh N',
            'N / V(biasa)こと + をきっかけに + perubahan besar',
            examples=['留学をきっかけに日本が好きになりました', 'アルバイトをきっかけに将来の夢ができました'],
            body='Gunakan *Nをきっかけに* untuk menunjuk satu peristiwa titik balik yang mengawali perubahan penting, minat baru, atau hubungan ("berawal dari kerja sambilan, saya punya cita-cita masa depan").',
            tips=[
                'Jika pemicunya berupa kata kerja, ubah menjadi kata benda dengan こと dulu: 訪ねることをきっかけに.',
            ],
            exercise=[
                fill('留学をきっかけに日本が好きになりました', 'をきっかけに', hint='berawal dari'),
                order('アルバイトをきっかけに将来の夢ができました', ['アルバイトを', 'きっかけに', '将来の夢が', 'できました']),
                write('Tulis: "Berawal dari mengunjungi kakek, saya datang ke Kyoto."', '祖父を訪ねることをきっかけに京都に来ました'),
            ],
        ),
        Pattern(
            'monono',
            '〜ものの: meskipun sudah ..., tapi ...',
            'bentuk biasa (N / なA + である) + ものの + kenyataan berlawanan',
            examples=['帰ると決めたもののさびしいです', '京ことばを習ったものの分からないことが多いです'],
            body='Pola *〜ものの* adalah penghubung agak rapi yang mengakui fakta di depan lalu memunculkan perasaan atau hasil yang belum sesuai harapan di belakang ("meski sudah belajar dialek Kyoto, masih banyak yang belum paham").',
            tips=[
                'ものの bernuansa lebih tenang dan tertulis dibanding penghubung が atau のに, dan sering diikuti bentuk lampau atau keadaan nyata di depan (決めたものの, 習ったものの).',
            ],
            exercise=[
                fill('帰ると決めたもののさびしいです', 'ものの', hint='meskipun sudah'),
                order('京ことばを習ったものの分からないことが多いです', ['京ことばを', '習ったものの', '分からないことが', '多いです']),
                write('Tulis: "Meski tidak percaya diri, saya akan berusaha."', '自信はないもののがんばります'),
            ],
        ),
    ],
    kanji_words={
        '訪': [('訪ねる', 'たずねる', 'berkunjung')],
        '途': [('途中', 'とちゅう', 'di tengah jalan')],
        '平': [('平和公園', 'へいわこうえん', 'Taman Perdamaian')],
        '和': [('平和公園', 'へいわこうえん', 'Taman Perdamaian')],
        '成': [('成こう', 'せいこう', 'keberhasilan')],
    },
    dialog={
        'title': 'Mengenang awal mula datang ke Kyoto',
        'intro': 'Sambil minum teh bersama menjelang akhir masa tinggal di Kyoto, Rina dan Yuki mengenang titik awal perjalanan mereka.',
        'lines': [
            ('Rina', '留学をきっかけに日本が好きになりました'),
            ('Yuki', 'アルバイトをきっかけに将来の夢ができました'),
            ('Rina', '祖父を訪ねることをきっかけに京都に来ました'),
            ('Rina', '帰ると決めたもののさびしいです'),
            ('Yuki', '京ことばを習ったものの分からないことが多いです'),
        ],
        'questions': [
            ask('Apa yang menjadi pemicu Yuki menemukan cita-cita masa depannya?', 'Kerja sambilan (アルバイトをきっかけに).'),
            ask('Bagaimana perasaan Rina meski ia sudah memutuskan untuk pergi?', 'Ia merasa sedih / kesepian (さびしいです).'),
        ],
    },
    culture=[
        (
            'Pertemuan kecil (きっかけ) di perjalanan Jepang',
            'Dalam kehidupan mahasiswa dan perantau di Kyoto, hal-hal sederhana seperti bekerja paruh waktu atau menyapa orang di perjalanan pulang (途中) sering menjadi きっかけ persahabatan jangka panjang.',
        ),
        (
            'Musim perpisahan dan awal baru di bulan Maret–April',
            'Di Jepang, tahun ajaran dan masa kerja baru dimulai bulan April. Menjelang akhir Maret, banyak mahasiswa dan pekerja mengalami perasaan campuran—bangga melangkah maju, namun tetap さびしい meninggalkan kota tempat mereka belajar.',
        ),
    ],
    final=[
        read('アルバイトをきっかけに将来の夢ができました'),
        read('帰ると決めたもののさびしいです'),
        write('Tulis: "Berawal dari kuliah di luar negeri, saya jadi suka Jepang."', '留学をきっかけに日本が好きになりました'),
        kanji_write(('たずねる', '訪ねる'), ('とちゅう', '途中'), ('へいわこうえん', '平和公園'), ('へいわこうえん', '平和公園')),
    ],
    can=[
        'menyatakan titik awal sebuah perubahan memakai Nをきっかけに',
        'mengungkapkan pertentangan halus memakai 〜ものの',
        'membaca dan menulis kanji 訪 途 平 和 成',
    ],
)
