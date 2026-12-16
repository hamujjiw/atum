from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-67',
    series='Okayama · Tahap 10 · Museum dan tamu',
    goals=[
        'menyisipkan pertanyaan di dalam kalimat memakai 〜か dan 〜かどうか',
        'mengubah kegiatan menjadi frasa kata benda dengan V(kamus)のは dan V(kamus)のが',
        'mengenal kosakata berkunjung ke Museum Seni Ohara (おおはらびじゅつかん)',
        'membaca dan menulis 4 kanji: 知 考 質 問',
    ],
    warmup=[
        fill('店長はスタッフをきゅうけいで休ませました', '休ませました', lead='Lengkapi:', hint='mengizinkan istirahat'),
        fill('今日は早く帰らせてください', '帰らせてください', lead='Lengkapi:', hint='izinkan saya pulang'),
        fill('店長はスタッフにじゆうにシフトを選ばせます', '選ばせます', lead='Lengkapi:', hint='membiarkan memilih'),
    ],
    vocab=[
        ('Di Museum Seni Ohara', ['oohara', 'tenji', 'sakuhin', 'kaijou', 'uketsuke', 'gaido', 'setsumei', 'junban']),
        ('Mencari tahu dan berpikir', ['mondai', 'riyuu', 'shitteimasuka', 'shiraberu-v', 'shirabemasu', 'tashikameru-v', 'tashikamemasu', 'kangaeru-v', 'kangaemasu', 'kizuku-v']),
        ('Keadaan dan kesan', ['aiteiru', 'toreru-n4', 'machigainai', 'subarashii']),
    ],
    trace=[],
    spell=['tenji', 'gaido'],
    patterns=[
        Pattern(
            'ka-dou-ka',
            '〜か・〜かどうか: menyisipkan pertanyaan dalam kalimat',
            'kalimat tanya (bentuk biasa) + か / かどうか、 + 知っていますか / 調べます',
            examples=[
                '船が何時に出るか、知っていますか',
            ],
            body='Saat ingin menyisipkan pertanyaan ke dalam kalimat ("apakah kamu tahu kapalnya berangkat jam berapa?"), '
                 'ubah kalimat tanya itu ke *bentuk biasa* lalu akhiri dengan *か* bila ada kata tanya (*何時に出るか*), '
                 'atau *かどうか* bila pertanyaannya berupa ya/tidak ("apakah buka atau tidak": *あいている* + *かどうか*).',
            tips=[
                'Sebelum か atau かどうか, pakai bentuk biasa tanpa だ untuk kata benda/sifat な, dan jangan memakai bentuk ます (船が何時に出るか, bukan ✗{船が何時に出ますか、知っていますか}).',
                'Kata kerja yang paling sering mengikuti pola ini adalah 知っていますか, 調べます, dan たしかめます.',
            ],
            exercise=[
                fill('船が何時に出るか、知っていますか', 'か', hint='sisipan tanya'),
                fill('船が何時に出るか、知っていますか', '知っていますか', hint='apakah kamu tahu'),
                order('船が何時に出るか、知っていますか', ['船', 'が', '何', '時', 'に', '出る', 'か、', '知っていますか']),
            ],
        ),
        Pattern(
            'no-wa-ga',
            '〜のは〜です・〜のがすき: menjadikan kegiatan sebagai kata benda',
            'V(kamus) + のは + kata sifat + です · V(kamus) + のが + すきです',
            examples=[
                'びじゅつかんでえを見るのがすきです',
            ],
            body='Untuk membicarakan suatu kegiatan sebagai topik atau objek kesukaan ("melihat lukisan itu menyenangkan / '
                 'saya suka melihat lukisan"), tambahkan *の* tepat setelah kata kerja bentuk kamus (*見るの*). '
                 'Setelah itu, pasang partikel seperti kata benda biasa: *のは* (topik) atau *のが* (objek すき・じょうず).',
            tips=[
                'Kata kerja tidak bisa langsung diikuti は atau が tanpa の: 見るのがすきです, bukan ✗{見るがすきです}.',
                'Pola 〜のは〜です dipakai untuk menilai suatu kegiatan (misalnya 見るのは楽しいです), sedangkan 〜のがすきです untuk hobi atau kesukaan.',
            ],
            exercise=[
                fill('びじゅつかんでえを見るのがすきです', '見るのが', hint='melihat (sebagai objek suka)'),
                fill('びじゅつかんでえを見るのがすきです', 'すき', hint='suka'),
                order('びじゅつかんでえを見るのがすきです', ['びじゅつかん', 'で', 'え', 'を', '見る', 'のが', 'すき', 'です']),
            ],
        ),
    ],
    kanji_words={
        '知': [('知る', 'しる', 'mengetahui, mengenal'), ('知っています', 'しっています', 'tahu, mengenal')],
        '考': [('考える', 'かんがえる', 'berpikir, memikirkan'), ('考えます', 'かんがえます', 'memikirkan (sopan)')],
        '質': [('質問', 'しつもん', 'pertanyaan')],
        '問': [('質問', 'しつもん', 'pertanyaan')],
    },
    dialog={
        'title': 'Berkunjung ke museum seni di Kurashiki',
        'intro': 'Rina dan Tanaka mengobrol sebelum berkeliling museum seni dan mengecek jadwal kapal ke pulau.',
        'lines': [
            ('Tanaka', 'びじゅつかんでイベントが開かれています'),
            ('Rina', 'びじゅつかんでえを見るのがすきです'),
            ('Tanaka', '船が何時に出るか、知っていますか'),
            ('Rina', '忘れないように、ノートに書きます'),
        ],
        'questions': [
            ask('Apa yang sedang diadakan di museum seni menurut Tanaka?', 'Sedang diadakan acara (イベントが開かれています).'),
            ask('Kegiatan apa yang disukai Rina di museum seni?', 'Melihat lukisan (えを見るのがすきです).'),
            ask('Informasi apa yang ditanyakan Tanaka kepada Rina?', 'Jam berapa kapalnya berangkat (船が何時に出るか).'),
        ],
    },
    culture=[
        (
            'おおはらびじゅつかん di Kurashiki',
            'Didirikan pada tahun 1930 di Kawasan Bikan, Kurashiki (Okayama), おおはらびじゅつかん adalah museum seni '
            'Barat modern pertama di Jepang. Koleksi さくひん (karya seni) klasiknya dipajang di gedung bergaya Yunani kuno.',
        ),
        (
            'Etika berkunjung ke びじゅつかん Jepang',
            'Di dalam かいじょう (ruang pameran), pengunjung berjalan mengikuti じゅんばん (alur urutan), berbicara '
            'dengan suara pelan, dan selalu mengecek tanda di うけつけ apakah pengunjung boleh memotret atau tidak.',
        ),
    ],
    final=[
        read('船が何時に出るか、知っていますか'),
        read('びじゅつかんでえを見るのがすきです'),
        fill('びじゅつかんでイベントが開かれています', '開かれています', lead='Lengkapi:', hint='sedang diadakan'),
        kanji_write(('しる', '知る'), ('かんがえる', '考える'), ('しつもん', '質問')),
    ],
    can=[
        'menyisipkan kalimat tanya ke dalam kalimat dengan 〜か dan 〜かどうか',
        'mengubah kata kerja menjadi frasa benda dengan V(kamus)のは dan V(kamus)のが',
        'membaca dan menulis kanji 知 考 質 問',
    ],
)
