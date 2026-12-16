from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-134',
    series='Kyoto · Tahap 7 · Kerajinan Kyoto',
    goals=[
        'menolak kesimpulan sepihak ("hanya karena ..., bukan berarti ...") memakai 〜からといって',
        'menyatakan keyakinan kuat ("pasti ...") dengan 〜にちがいない',
        'mengenal kosakata Fushimi Inari, gerbang torii, dan sikap jujur',
        'membaca dan menulis 5 kanji N3: 解 正 直 反 史',
    ],
    warmup=[
        fill('有名な店がおいしいとはかぎりません', 'とはかぎりません', lead='Lengkapi:', hint='belum tentu'),
        fill('京ことばは方言というより文化です', 'というより', lead='Lengkapi:', hint='lebih tepatnya'),
        fill('彼は友達というよりかぞくです', 'かぞく', lead='Lengkapi:', hint='keluarga'),
    ],
    vocab=[
        ('Sikap dan pemahaman', ['rikai', 'shoujiki', 'hantai', 'dekita', 'shitsurei', 'sunao', 'kihonteki']),
        ('Kuil Fushimi Inari', ['fushimiinari', 'torii', 'kitsune', 'machigaeta', 'negai', 'daitai', 'yahari']),
    ],
    trace=['torii', 'kitsune'],
    spell=['rikai', 'shoujiki'],
    patterns=[
        Pattern(
            'kara-to-itte',
            '〜からといって: hanya karena ..., bukan berarti ...',
            'bentuk biasa (N / なA + だ) + からといって + 〜わけではありません',
            examples=['理解できたからといって話せるわけではありません', '高いからといっておいしいわけではありません'],
            body='Gunakan *〜からといって* untuk mematahkan kesimpulan terburu-buru dari satu alasan saja ("hanya karena mahal, bukan berarti pasti enak"). Hampir selalu berpasangan dengan akhir negatif seperti *わけではありません* atau *とはかぎりません*.',
            tips=[
                'Jangan pakai からといって dengan kalimat penutup positif; klausa belakangnya hampir selalu menyangkal kesimpulan mutlak.',
            ],
            exercise=[
                fill('高いからといっておいしいわけではありません', 'からといって', hint='hanya karena'),
                order('理解できたからといって話せるわけではありません', ['理解できた', 'からといって', '話せる', 'わけではありません']),
                write('Tulis: "Jujur bukan berarti semua hal harus diucapkan."', '正直だからといって何でも言うわけではありません'),
            ],
        ),
        Pattern(
            'ni-chigainai',
            '〜にちがいない: pasti / tidak salah lagi',
            'bentuk biasa (tanpa だ) + にちがいありません',
            examples=['鳥居がたくさんあるからふしみいなりにちがいありません', 'きつねの絵があるから神社にちがいありません'],
            body='Pola *〜にちがいありません* menyatakan tebakan atau kesimpulan yang hampir 100% diyakini pembicara berdasarkan bukti yang dilihat ("banyak gerbang torii, jadi pasti ini Fushimi Inari").',
            tips=[
                'Kata benda dan kata sifat な langsung menempel tanpa だ: 神社にちがいありません, bukan ✗{神社だにちがいありません}.',
            ],
            exercise=[
                fill('きつねの絵があるから神社にちがいありません', 'にちがいありません', hint='pasti'),
                order('鳥居がたくさんあるからふしみいなりにちがいありません', ['鳥居が', 'たくさんあるから', 'ふしみいなりに', 'ちがいありません']),
                write('Tulis: "Pasti saya salah jalan."', '道を間違えたにちがいありません'),
            ],
        ),
    ],
    kanji_words={
        '解': [('理解', 'りかい', 'pemahaman')],
        '正': [('正直', 'しょうじき', 'jujur')],
        '直': [('正直', 'しょうじき', 'jujur')],
        '反': [('反たい', 'はんたい', 'menentang, berlawanan')],
        '史': [('歴史', 'れきし', 'sejarah')],
    },
    dialog={
        'title': 'Menyusuri gerbang merah Fushimi Inari',
        'intro': 'Sambil melihat foto dan berjalan menuju Fushimi Inari, Kenji dan Yuki mengobrol tentang belajar bahasa dan simbol kuil Shinto.',
        'lines': [
            ('Kenji', '理解できたからといって話せるわけではありません'),
            ('Yuki', '正直だからといって何でも言うわけではありません'),
            ('Kenji', '鳥居がたくさんあるからふしみいなりにちがいありません'),
            ('Yuki', 'きつねの絵があるから神社にちがいありません'),
            ('Kenji', '高いからといっておいしいわけではありません'),
        ],
        'questions': [
            ask('Kenapa Kenji yakin tempat di foto itu adalah Fushimi Inari?', 'Karena ada banyak gerbang torii (鳥居がたくさんあるから).'),
            ask('Dari gambar apa Yuki yakin tempat itu adalah kuil Shinto?', 'Dari gambar rubah (きつねの絵).'),
        ],
    },
    culture=[
        (
            'Ribuan 鳥居 merah di ふしみいなり',
            'Kuil ふしみいなり (Fushimi Inari Taisha) di selatan Kyoto termasyhur dengan terowongan ribuan gerbang 鳥居 berwarna merah jingga (Senbon Torii) yang disumbangkan oleh perusahaan dan individu sebagai doa kelancaran usaha.',
        ),
        (
            'Mengapa patung きつね ada di Kuil Inari?',
            'Dalam kepercayaan Shinto, きつね (rubah) bukanlah dewa itu sendiri, melainkan utusan suci dewa Inari (pelindung panen padi dan kemakmuran). Patung rubah sering tampak menggigit kunci lumbung atau gulungan di mulutnya.',
        ),
    ],
    final=[
        read('正直だからといって何でも言うわけではありません'),
        read('きつねの絵があるから神社にちがいありません'),
        write('Tulis: "Hanya karena mahal, bukan berarti enak."', '高いからといっておいしいわけではありません'),
        kanji_write(('りかい', '理解'), ('しょうじき', '正直'), ('しょうじき', '正直'), ('れきし', '歴史')),
    ],
    can=[
        'menolak kesimpulan sepihak dengan 〜からといって',
        'menyatakan dugaan penuh keyakinan memakai 〜にちがいありません',
        'membaca dan menulis kanji 解 正 直 反 史',
    ],
)
