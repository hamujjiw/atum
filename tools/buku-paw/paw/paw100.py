from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-100',
    series='Osaka · Tahap 2 · Kerja di Osaka',
    goals=[
        'mengungkapkan perbandingan bertingkat "makin ..., makin ..." dengan V(ば) V(kamus)ほど',
        'membandingkan dua hal dengan N1はN2ほど〜ない ("tidak se-... N2")',
        'mengenal kosakata kuliner khas Osaka serta perbedaan Kansai dan Kanto',
        'membaca dan menulis 5 kanji N3: 銀 験 英 去 答',
    ],
    warmup=[
        fill('私にとっておおさかはとくべつな町です', 'にとって', lead='Lengkapi:', hint='bagi'),
        fill('新人はきそくを守るべきです', 'べき', lead='Lengkapi:', hint='seharusnya'),
        fill('社員にとって休みは大切です', '大切', lead='Lengkapi:', hint='penting'),
    ],
    vocab=[
        ('Kuliner dan wilayah', ['takoyaki', 'kushikatsu', 'dashi', 'kansai', 'kantou', 'fuumi', 'ajitsuke', 'eiyou']),
        ('Bentuk syarat dan rasa', ['tabereba', 'mireba', 'kangaereba', 'kokunai', 'atsukunai', 'hikaku', 'reitou', 'shoumikigen']),
    ],
    trace=['dashi', 'kansai'],
    spell=['takoyaki', 'kantou'],
    patterns=[
        Pattern(
            'ba-hodo',
            'V(ば) V(kamus)ほど: makin ..., makin ...',
            'V(ば) + V(kamus) + ほど + hasil',
            examples=['たこやきは食べれば食べるほどおいしいです', 'おおさかの町は見れば見るほど面白いです'],
            body='Ulangi kata kerja yang sama dalam bentuk *ば* lalu bentuk kamus + *ほど* untuk menyatakan makin sering atau makin lama suatu hal dilakukan, hasilnya makin terasa (misalnya *食べれば食べるほど*, *見れば見るほど*).',
            tips=[
                'Kedua kata kerja di depan dan di belakang harus kata yang sama: 食べれば食べるほど, bukan ✗{食べればおいしいほど}.',
            ],
            exercise=[
                fill('たこやきは食べれば食べるほどおいしいです', '食べれば食べるほど', hint='makin dimakan makin'),
                order('おおさかの町は見れば見るほど面白いです', ['おおさかの町は', '見れば', '見るほど', '面白いです']),
                write('Tulis: "Bahasa Jepang makin dipelajari makin seru."', '日本語は勉強すれば勉強するほど楽しいです'),
            ],
        ),
        Pattern(
            'hodo-nai',
            'N1はN2ほど〜ない: tidak se-... N2',
            'N1 + は + N2 + ほど + A/V(negatif)',
            examples=['とうきょうのうどんはおおさかほどおいしくないです', 'かんさいのだしはかんとうほどこくないです'],
            body='Pakai *N2ほど + negatif* saat ingin menyatakan bahwa N1 tingkatannya masih di bawah N2. Bagian akhirnya *harus negatif* (seperti *おいしくないです*, *こくないです*, *暑くないです*).',
            tips=[
                'Jangan akhiri pola N2ほど dengan bentuk positif: pakai かんとうほどこくないです, bukan ✗{かんとうほどこいです}.',
            ],
            exercise=[
                fill('かんさいのだしはかんとうほどこくないです', 'ほど', hint='se- (tingkat)'),
                order('とうきょうのうどんはおおさかほどおいしくないです', ['とうきょうのうどんは', 'おおさかほど', 'おいしくないです']),
                write('Tulis: "Musim panas tahun ini tidak sepanas tahun lalu."', '今年の夏は去年ほど暑くないです'),
            ],
        ),
    ],
    kanji_words={
        '銀': [('銀行', 'ぎんこう', 'bank')],
        '験': [('試験', 'しけん', 'ujian')],
        '英': [('英語', 'えいご', 'bahasa Inggris')],
        '去': [('去年', 'きょねん', 'tahun lalu')],
        '答': [('答え', 'こたえ', 'jawaban')],
    },
    dialog={
        'title': 'Beda rasa Kansai dan Kanto',
        'intro': 'Sambil makan takoyaki dan udon di Osaka, Yuki dan Rina membandingkan cita rasa Kansai dengan Kanto.',
        'lines': [
            ('Yuki', '熱いうちに食べましょう'),
            ('Rina', 'たこやきは食べれば食べるほどおいしいです'),
            ('Yuki', 'かんさいのだしはかんとうほどこくないです'),
            ('Rina', 'とうきょうのうどんはおおさかほどおいしくないです'),
            ('Yuki', 'おおさかの町は見れば見るほど面白いです'),
        ],
        'questions': [
            ask('Bagaimana perbandingan kaldu Kansai dan Kanto menurut Yuki?', 'Kaldu Kansai tidak sepekat kaldu Kanto.'),
            ask('Bagaimana kesan Yuki terhadap kota Osaka?', 'Makin dilihat makin menarik (おおさかの町は見れば見るほど面白いです).'),
        ],
    },
    culture=[
        (
            'Kuah udon bening khas かんさい',
            'Di wilayah かんさい (termasuk Osaka dan Kyoto), kuah udon dibuat dengan だし dari kombu dan kecap asin encer sehingga warnanya bening dan gurih ringan, berbeda dari kuah かんとう yang lebih gelap dan pekat.',
        ),
        (
            'Aturan makan くしかつ di Osaka',
            'Osaka dikenal dengan julukan "dapur Jepang" berkat たこやき dan くしかつ. Di kedai くしかつ tradisional, ada aturan terkenal "nido-zuke kinshi" (dilarang mencelupkan tusukan ke saus bersama lebih dari sekali).',
        ),
    ],
    final=[
        read('かんさいのだしはかんとうほどこくないです'),
        read('今年の夏は去年ほど暑くないです'),
        write('Tulis: "Takoyaki makin dimakan makin enak."', 'たこやきは食べれば食べるほどおいしいです'),
        kanji_write(('ぎんこう', '銀行'), ('しけん', '試験'), ('えいご', '英語'), ('きょねん', '去年'), ('こたえ', '答え')),
    ],
    can=[
        'menyatakan peningkatan bertahap dengan V(ば) V(kamus)ほど',
        'membandingkan dua hal memakai N1はN2ほど〜ない',
        'membaca dan menulis kanji 銀 験 英 去 答',
    ],
)
