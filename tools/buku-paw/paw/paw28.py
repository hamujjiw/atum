from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-28',
    series='Hiroshima · Tahap 2 · Kesan dan belajar',
    goals=[
        'menyatakan pemahaman bahasa atau kata memakai N + が + わかります・わかりません',
        'menjelaskan belajar dari dan mengajar seseorang memakai partikel に',
        'menyebut bahasa atau aksara yang dipakai dengan partikel で',
        'membaca dan menulis 4 kanji: 話 語 聞 先',
    ],
    warmup=[
        fill('きのうは暑かったです', '暑かった', lead='Lengkapi:', hint='panas (lampau)'),
        fill('この部屋は静かできれいです', '静かで', lead='Lengkapi:', hint='tenang dan ...'),
    ],
    vocab=[
        ('Bahasa dan aksara', ['japanese-lang', 'english-lang', 'kanji-n', 'hiragana-n', 'katakana-n', 'word-n', 'sentence-n', 'meaning-n']),
        ('Berbicara dan belajar', ['speak-v', 'speak-masu', 'understand-v', 'understand-masu', 'understand-masen', 'teach-v', 'teach-masu', 'learn-v', 'learn-masu']),
        ('Kelas dan latihan', ['class-n', 'exam-n', 'test-n', 'practice-n', 'question-n', 'answer-n', 'once-more', 'slowly']),
    ],
    trace=['speak-v', 'slowly'],
    spell=['kanji-n', 'question-n', 'answer-n'],
    patterns=[
        Pattern(
            'wakaru',
            'N + が + わかります・わかりません: mengerti sesuatu',
            'topik + は + N + が + わかります / わかりません',
            examples=[
                '私は日本語が少し分かります',
                'かんじがあまり分かりません',
                '日本語が分かりますか',
            ],
            body='*わかります* ("mengerti") memakai partikel *が* di belakang hal yang dipahami. Padukan dengan '
                 '*すこし* (sedikit), *あまり* + negatif (kurang), atau *ぜんぜん* + negatif (sama sekali tidak).',
            tips=[
                'Objek わかります memakai が, bukan を: 日本語が分かります, bukan ✗{日本語を分かります}.',
            ],
            exercise=[
                fill('私は日本語が少し分かります', 'が', hint='partikel paham'),
                order('かんじがあまり分かりません', ['かんじ', 'が', 'あまり', '分かりません']),
            ],
        ),
        Pattern(
            'ni-learn',
            'N1にN2を + ならいます・おしえます: belajar dari dan mengajar',
            'orang + に + pelajaran + を + ならいます / おしえます',
            examples=[
                '先生に日本語を習います',
                '友だちにえいごをおしえます',
            ],
            body='Partikel *に* menandai orang sumber ilmu pada *ならいます* ("belajar dari") maupun penerima ilmu pada '
                 '*おしえます* ("mengajar kepada"). Materinya tetap memakai *を*.',
            tips=[
                'ならいます dipakai jika ada yang mengajari; belajar mandiri memakai べんきょうします.',
            ],
            exercise=[
                fill('先生に日本語を習います', 'に', hint='dari guru'),
                write('Tulis: "Saya belajar memasak dari ibu."', 'ははに料理を習います'),
            ],
        ),
        Pattern(
            'de-lang',
            'Nで + はなします・かきます: bahasa atau aksara yang dipakai',
            'bahasa / aksara + で + はなします / かきます',
            examples=[
                '友だちとえいごで話します',
                'ひらがなで名前を書きます',
            ],
            body='Bahasa dan aksara dianggap alat komunikasi, sehingga ditandai partikel *で* ("dengan / dalam"), '
                 'seperti *日本語で話します* atau *カタカナで*.',
            tips=[
                'Untuk "berbicara dalam bahasa X", pakai で: えいごで話します, bukan ✗{えいごに話します}.',
            ],
            exercise=[
                fill('ひらがなで名前を書きます', 'で', hint='dengan hiragana'),
                order('友だちとえいごで話します', ['友だち', 'と', 'えいご', 'で', '話します']),
            ],
        ),
    ],
    kanji_words={
        '話': [('話す', 'はなす', 'berbicara')],
        '語': [('日本語', 'にほんご', 'bahasa Jepang')],
        '聞': [('聞く', 'きく', 'mendengar')],
        '先': [('先生', 'せんせい', 'guru')],
    },
    dialog={
        'title': 'Belajar bahasa Jepang bersama',
        'intro': 'Rina bercerita kepada Tanaka tentang kelas bahasa Jepang menjelang ujian besok.',
        'lines': [
            ('Tanaka', '日本語が分かりますか'),
            ('Rina', 'はい、少し分かります'),
            ('Rina', 'かんじがあまり分かりません'),
            ('Tanaka', '先生はことばのいみをおしえます'),
            ('Rina', '先生に日本語を習います'),
            ('Tanaka', '明日しけんがあります'),
        ],
        'questions': [
            ask('Seberapa jauh Rina mengerti bahasa Jepang dan kanji?', 'Mengerti sedikit bahasa Jepang, tetapi kurang mengerti kanji.'),
            ask('Dari siapa Rina belajar bahasa Jepang, dan ada apa besok?', 'Dari guru (先生); besok ada ujian (しけん).'),
        ],
    },
    culture=[
        (
            'Tiga aksara yang bekerja bersama',
            'Bahasa Jepang memakai ひらがな untuk partikel dan akhiran, カタカナ untuk nama asing dan kata serapan, '
            'serta かんじ untuk makna inti. Nama orang Indonesia pun biasanya ditulis dengan カタカナ di formulir Jepang.',
        ),
        (
            'Ungkapan penyelamat saat belum paham',
            'Jika lawan bicara terlalu cepat, kata ゆっくり ("pelan-pelan") dan もういちど ("sekali lagi") sangat '
            'membantu. Orang Jepang umumnya senang memperlambat tempo bicara saat tahu kamu sedang belajar.',
        ),
    ],
    final=[
        read('カタカナで名前を書きます'),
        read('友だちにえいごをおしえます'),
        write('Tulis: "Saya sedikit mengerti bahasa Jepang."', '日本語が少し分かります'),
        kanji_write(('はなす', '話す'), ('にほんご', '日本語'), ('きく', '聞く'), ('せんせい', '先生')),
    ],
    can=[
        'menyatakan tingkat pemahaman dengan N + が + わかります・わかりません',
        'memakai partikel に untuk ならいます dan おしえます',
        'menyebut bahasa atau aksara yang dipakai dengan で',
        'membaca dan menulis kanji 話 語 聞 先',
    ],
)
