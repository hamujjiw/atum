from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-59',
    series='Okayama · Tahap 6 · Supaya dan menabung',
    goals=[
        'menanggapi topik lawan bicara dan memberi rekomendasi memakai N / (biasa)なら、〜',
        'menyatakan tujuan "supaya bisa / supaya tidak ..." memakai V(potensial/ない)ように、〜',
        'memberi rekomendasi tempat wisata dan menjelaskan kebiasaan latihan bahasa Jepang',
        'membaca dan menulis 4 kanji: 渡 園 習 勉',
    ],
    warmup=[
        fill('岡山城へどう行けばいいですか', 'どう', lead='Lengkapi:', hint='bagaimana'),
        fill('つきあたりを右へまがれば、城が見えます', 'まがれば', lead='Lengkapi:', hint='kalau belok'),
        order('どの橋を渡ればいいですか', ['どの', '橋', 'を', '渡れば', 'いい', 'ですか']),
    ],
    vocab=[
        ('Rekomendasi dan belajar', ['osusume', 'rekishi', 'benkyou', 'renshuushimasu']),
        ('Tujuan dan kemajuan', ['koe', 'hakkiri', 'nareru-v', 'fueru-v', 'yomeru', 'kikoeru']),
    ],
    trace=['osusume', 'hakkiri'],
    spell=['rekishi', 'koe', 'nareru-v'],
    patterns=[
        Pattern(
            'nara',
            'N / (biasa)なら、〜: "kalau soal ..., sebaiknya ..."',
            'topik (N / bentuk biasa) + なら、 + saran / informasi',
            examples=[
                'おみやげなら、きびだんごがおすすめです',
                'れきしなら、岡山城へ行けばいいです',
                'このあたりなら、レンタサイクルが便利です',
            ],
            body='Pakai *なら* untuk menangkap topik yang disebut atau dicari lawan bicara, lalu langsung memberikan '
                 'rekomendasi atau informasi yang cocok (*おみやげなら、きびだんごがおすすめです*). Berbeda dari たら '
                 'dan ば, kata benda cukup langsung ditempel *なら* tanpa だ.',
            tips=[
                'Jangan tambahkan だ sebelum なら pada kata benda: おみやげなら, bukan ✗{おみやげだなら}.',
                'なら sangat alami dipakai saat memberi rekomendasi wisata, kuliner, atau oleh-oleh (おすすめ).',
            ],
            exercise=[
                fill('おみやげなら、きびだんごがおすすめです', 'なら', hint='kalau soal'),
                order('れきしなら、岡山城へ行けばいいです', ['れきし', 'なら、', '岡山城', 'へ', '行けば', 'いい', 'です']),
                write('Tulis: "Kalau di sekitar sini, sewa sepeda sangat praktis."', 'このあたりなら、レンタサイクルが便利です'),
            ],
        ),
        Pattern(
            'youni',
            'V(potensial/ない)ように、〜: menyatakan tujuan "supaya ..."',
            'V(potensial / keadaan / ない) + ように、 + tindakan usaha',
            examples=[
                'かんじが読めるように、毎日れんしゅうします',
                '忘れないように、ノートに書きます',
                'はっきり聞こえるように、大きいこえで話します',
                '岡山でけいけんがふえるように、毎日習います',
            ],
            body='Pola *〜ように、* menyatakan tujuan berupa *keadaan yang diinginkan* (bisa melakukan sesuatu, '
                 'tidak lupa, terdengar jelas, pengalaman bertambah). Karena itu, kata kerja di depan ように biasanya '
                 'berbentuk potensial (*読める*, *聞こえる*), bentuk ない (*忘れない*), atau kata kerja keadaan (*ふえる*).',
            tips=[
                'Di belakang ように selalu diikuti tindakan usaha yang sengaja kita lakukan (毎日れんしゅうします, ノートに書きます).',
                'Perhatikan bentuk negatif sebelum ように: 忘れないように ("supaya tidak lupa").',
            ],
            exercise=[
                fill('かんじが読めるように、毎日れんしゅうします', 'ように', hint='supaya'),
                order('忘れないように、ノートに書きます', ['忘れない', 'ように、', 'ノート', 'に', '書きます']),
                write('Tulis: "Supaya terdengar jelas, saya berbicara dengan suara keras."', 'はっきり聞こえるように、大きいこえで話します'),
            ],
        ),
    ],
    kanji_words={
        '渡': [('渡る', 'わたる', 'menyeberang'), ('渡って', 'わたって', 'menyeberang (bentuk て)')],
        '園': [('後楽園', 'こうらくえん', 'Taman Korakuen')],
        '習': [('習う', 'ならう', 'belajar (dari guru)'), ('習います', 'ならいます', 'belajar (sopan)')],
        '勉': [('勉きょう', 'べんきょう', 'belajar')],
    },
    dialog={
        'title': 'Rekomendasi wisata dan tips mencatat',
        'intro': 'Rina meminta rekomendasi tempat bersejarah dan oleh-oleh khas Okayama kepada Tanaka.',
        'lines': [
            ('Rina', '後楽園は駅から遠いんですか'),
            ('Tanaka', 'ていえんなら、後楽園が有名です'),
            ('Tanaka', 'れきしなら、岡山城へ行けばいいです'),
            ('Rina', 'そうなんですか'),
            ('Tanaka', 'おみやげなら、きびだんごがおすすめです'),
            ('Rina', '忘れないように、ノートに書きます'),
        ],
        'questions': [
            ask('Taman tradisional apa yang terkenal menurut Tanaka?', 'Taman Korakuen (後楽園).'),
            ask('Apa rekomendasi Tanaka untuk sejarah dan untuk oleh-oleh?', 'Untuk sejarah: Kastel Okayama (岡山城); untuk oleh-oleh: きびだんご.'),
            ask('Apa yang dilakukan Rina supaya tidak lupa semua rekomendasi itu?', 'Mencatatnya di buku catatan (忘れないように、ノートに書きます).'),
        ],
    },
    culture=[
        (
            'Jembatan Tsukimi antara 後楽園 dan 岡山城',
            'Taman 後楽園 dan 岡山城 hanya dipisahkan oleh Sungai Asahi. Pengunjung cukup menyeberangi Jembatan '
            'Tsukimi (橋を渡れば langsung tampak) sambil menikmati pemandangan kastel hitam yang memantul di permukaan sungai.',
        ),
        (
            'Budaya mencatat di buku kecil (ノート)',
            'Banyak pelajar dan pekerja di Jepang terbiasa membawa buku catatan kecil agar hal penting segera ditulis '
            '(忘れないように、ノートに書きます). Sikap mencatat saat dijelaskan juga dinilai sangat sopan dan sungguh-sungguh.',
        ),
    ],
    final=[
        read('おみやげなら、きびだんごがおすすめです'),
        read('かんじが読めるように、毎日れんしゅうします'),
        write('Tulis: "Kalau menyeberangi jembatan, Kastel Okayama akan terlihat."', '橋を渡れば、岡山城が見えます'),
        kanji_write(('わたる', '渡る'), ('こうらくえん', '後楽園'), ('ならう', '習う')),
    ],
    can=[
        'memberi saran atau tanggapan atas topik memakai N / (biasa)なら、〜',
        'menyatakan tujuan "supaya bisa / tidak ..." dengan Vように、〜',
        'membaca dan menulis kanji 渡 園 習 勉',
    ],
)
