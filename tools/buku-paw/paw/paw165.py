from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-165',
    series='Nagoya · Tahap 11 · Inuyama',
    goals=[
        'menyatakan lupa melakukan suatu aksi memakai V(ます)わすれる',
        'menyatakan perasaan mengira sudah melakukan padahal ternyata belum/salah dengan Vたつもり',
        'mengenal kosakata alam pedesaan Inuyama (hutan kecil, sawah, lansia)',
        'membaca dan menulis 5 kanji N3: 田 林 老 追 死',
    ],
    warmup=[
        fill('彼は最後まで投げぬきました', 'ぬきました', lead='Lengkapi:', hint='sampai akhir'),
        fill('名古屋の道を走りぬきました', 'ぬきました', lead='Lengkapi:', hint='sampai tuntas'),
        fill('犬山まで歩いて行けっこないよ', '犬山', lead='Lengkapi:', hint='Inuyama'),
    ],
    vocab=[
        ('Aksi yang terlupa (〜わすれる)', ['kake', 'kai', 'kiki', 'kaki', 'kaketa', 'oboeta', 'modosu', 'hirou']),
        ('Suasana Inuyama dan perjuangan', ['roujin', 'hisshi', 'hashitta', 'hayashi', 'tanbo', 'demashita', 'hodoku']),
    ],
    trace=['hayashi', 'tanbo'],
    spell=['roujin', 'hisshi'],
    patterns=[
        Pattern(
            'wasureru',
            'V(ます)わすれる: lupa melakukan V',
            'V(akar ます) + わすれる / わすれました',
            examples=['かぎを掛けわすれました', 'お土産を買いわすれました'],
            body='Tempelkan *わすれる* langsung di belakang akar *ます* untuk menyatakan kelupaan mengerjakan satu tindakan (*掛けわすれました* = lupa mengunci, *買いわすれました* = lupa membeli, *聞きわすれました* = lupa bertanya).',
            tips=[
                'Pola ini jauh lebih ringkas daripada menyebut 忘れる secara terpisah dan sangat sering dipakai dalam percakapan sehari-hari maupun formulir.',
            ],
            exercise=[
                fill('お土産を買いわすれました', '買いわすれました', hint='lupa membeli'),
                order('店員に道を聞きわすれました', ['店員に', '道を', '聞きわすれました']),
                write('Tulis: "Saya lupa mengunci."', 'かぎを掛けわすれました'),
            ],
        ),
        Pattern(
            'ta-tsumori',
            'Vたつもり: merasa / mengira sudah ... (padahal keliru)',
            'V(た) + つもりでした（が、+ kenyataan berbeda）',
            examples=['かぎを掛けたつもりでした', '必死に走ったつもりでしたが、間に合いませんでした'],
            body='Berbeda dari *V(kamus)つもり* ("berniat akan"), bentuk *V(た)つもりでした* berarti pembicara *merasa yakin sudah* melakukannya, padahal kenyataannya belum, salah, atau hasilnya meleset ("saya kira sudah mengunci", "saya kira sedang jalan di hutan Inuyama").',
            tips=[
                'Hafalkan bedanya: V(kamus)つもり (berniat akan melakukan, seperti 行くつもりでした) vs V(た)つもり (merasa sudah melakukannya, seperti 掛けたつもりでした).',
            ],
            exercise=[
                fill('かぎを掛けたつもりでした', 'つもりでした', hint='mengira sudah'),
                order('かぎを掛けたつもりでした', ['かぎを', '掛けた', 'つもりでした']),
                write('Tulis: "Sudah lari sekuat tenaga, tetap tidak keburu."', '必死に走ったつもりでしたが、間に合いませんでした'),
            ],
        ),
    ],
    kanji_words={
        '田': [('田んぼ', 'たんぼ', 'sawah')],
        '林': [('林', 'はやし', 'hutan kecil')],
        '老': [('老人', 'ろうじん', 'lansia')],
        '追': [('追いかける', 'おいかける', 'mengejar')],
        '死': [('必死', 'ひっし', 'mati-matian')],
    },
    dialog={
        'title': 'Cerita lucu jalan-jalan di Inuyama',
        'intro': 'Pulang dari jalan-jalan ke kawasan kastil dan pedesaan Inuyama, Kenji dan Yuki saling menceritakan kelupaan mereka.',
        'lines': [
            ('Kenji', 'かぎを掛けたつもりでした'),
            ('Kenji', 'かぎを掛けわすれました'),
            ('Yuki', 'そうなんですか'),
            ('Kenji', '必死に走ったつもりでしたが、間に合いませんでした'),
            ('Yuki', 'お土産を買いわすれました'),
        ],
        'questions': [
            ask('Apa yang lupa dilakukan Kenji padahal ia kira sudah melakukannya?', 'Ia lupa mengunci (かぎを掛けわすれました) padahal ia kira sudah mengunci (かぎを掛けたつもりでした).'),
            ask('Apa yang terjadi saat Kenji berlari, dan apa yang lupa dibeli Yuki?', 'Kenji tidak sempat (間に合いませんでした), dan Yuki lupa membeli oleh-oleh (お土産を買いわすれました).'),
        ],
    },
    culture=[
        (
            'Pemandangan 田んぼ dan 林 di pinggiran Aichi',
            'Hanya setengah jam keluar dari pusat gedung tinggi Nagoya menuju 犬山, pemandangan langsung berganti hamparan 田んぼ (sawah), 林 (hutan kecil), dan Sungai Kiso yang tenang.',
        ),
        (
            'Tradisi membeli お土産 setiap bepergian',
            'Di Jepang, membawa pulang お土産 (camilan kotak kecil yang mudah dibagi) untuk rekan kantor atau teman setelah jalan-jalan ke kota lain adalah kebiasaan hangat, sehingga お土産を買いわすれました sering bikin orang panik di stasiun!',
        ),
    ],
    final=[
        read('お土産を買いわすれました'),
        read('必死に走ったつもりでしたが、間に合いませんでした'),
        write('Tulis: "Saya kira sudah mengunci."', 'かぎを掛けたつもりでした'),
        kanji_write(('たんぼ', '田んぼ'), ('はやし', '林'), ('ろうじん', '老人'), ('おいかける', '追いかける'), ('ひっし', '必死')),
    ],
    can=[
        'menyatakan lupa melakukan suatu tindakan memakai V(ます)わすれる',
        'menyatakan merasa sudah melakukan padahal keliru memakai Vたつもりでした',
        'membaca dan menulis kanji 田 林 老 追 死',
    ],
)
