from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-06',
    series='Fukuoka · Tahap 3 · Makan dan belanja',
    goals=[
        'menggunakan bentuk sopan kata kerja ます (たべます, のみます)',
        'menyebut objek makan dan minum dengan partikel を',
        'bertanya "apakah kamu makan/minum ...?" dengan 〜ますか',
        'membaca dan menulis 3 kanji: 食 飲 水',
    ],
    warmup=[
        fill('にひゃくえんです', 'にひゃくえん', lead='Harga:', hint='dua ratus yen'),
        fill('あなたはインドネシアじんです', 'は', lead='Isi partikel:', hint='kamu orang Indonesia'),
        fill('わたしはりゅうがくせいじゃないです', 'じゃないです', lead='Lengkapi:', hint='bukan'),
    ],
    vocab=[
        ('Kata kerja', ['eat', 'eat-masu', 'drink-v', 'drink-masu']),
        ('Waktu makan dan menu', ['meal', 'breakfast', 'lunch', 'dinner', 'curry', 'ramen', 'bento', 'cooking']),
        ('Bahan makanan', ['rice', 'meat', 'beef', 'pork', 'chicken', 'fish', 'vegetable', 'fruit', 'egg', 'apple', 'banana']),
        ('Alat makan', ['rice-bowl', 'chopsticks']),
    ],
    trace=['eat-masu', 'drink-masu', 'meal'],
    trace_extra={'eat-masu': 1, 'drink-masu': 1},
    spell=['fish', 'vegetable', 'egg', 'chopsticks'],
    patterns=[
        Pattern(
            'masu',
            'Vます: bentuk sopan kata kerja',
            'orang + は + kata kerja ます',
            examples=['わたしはたべます', 'わたしはのみます', 'ともだちはのみます', 'せんせいはたべます'],
            body='Kata kerja di kamus berakhir seperti *たべる* (makan) dan *のみます* berasal dari *のむ* (minum). Saat '
                 'berbicara sopan kepada orang lain, pakai bentuk *〜ます*: *たべます* dan *のみます*. Tidak perlu menambah '
                 'です lagi sesudah ます.',
            tips=[
                'Jangan menambah です di belakang ます: ✗{たべますです} → たべます.',
            ],
            exercise=[
                fill('わたしはたべます', 'たべます', hint='makan'),
                fill('わたしはのみます', 'のみます', hint='minum'),
                order('ともだちはのみます', ['ともだち', 'は', 'のみます']),
                write('Tulis: "Guru makan."', 'せんせいはたべます'),
            ],
        ),
        Pattern(
            'object',
            'NをV: menandai makanan atau minuman yang dimakan',
            'benda + を + たべます / のみます',
            examples=['さかなをたべます', 'おちゃをのみます', 'にくをたべます', 'みずをのみます', 'りんごをたべます'],
            body='Partikel *を* menandai objek yang dikenai kata kerja. Ingat urutannya: *objek dulu, baru kata kerja*. '
                 '"Makan ikan" menjadi *さかなをたべます* ("ikan を makan"). Kalau pelakunya sudah jelas, わたしは sering tidak '
                 'perlu disebut.',
            tips=[
                'Partikel を dibaca "o", tapi selalu ditulis dengan huruf を, bukan ✗{お}.',
            ],
            exercise=[
                fill('さかなをたべます', 'を', hint='partikel objek'),
                fill('おちゃをのみます', 'のみます', hint='minum'),
                order('にくをたべます', ['にく', 'を', 'たべます']),
                write('Tulis: "Saya makan telur."', 'たまごをたべます'),
            ],
        ),
        Pattern(
            'ask',
            'Vますか: bertanya kebiasaan atau tawaran makan',
            'benda + を + Vますか · はい、Vます',
            examples=['カレーをたべますか', 'はい、たべます', 'ラーメンをたべますか', 'はい、のみます', 'ひるごはんをたべますか'],
            body='Tambahkan *か* di belakang bentuk ます untuk bertanya. Saat menjawab "ya", kamu tidak perlu mengulang '
                 'objeknya: cukup *はい、たべます* atau *はい、のみます*.',
            tips=[
                'Untuk makanan selalu たべます, untuk minuman selalu のみます: jangan tertukar ✗{おちゃをたべます}.',
            ],
            exercise=[
                fill('カレーをたべますか', 'か', hint='tanda tanya'),
                fill('おべんとうをたべますか', 'おべんとう', hint='bekal'),
                order('ひるごはんをたべますか', ['ひるごはん', 'を', 'たべますか']),
                write('Tulis: "Saya makan bekal."', 'おべんとうをたべます'),
            ],
        ),
    ],
    kanji_words={
        '食': [('食べる', 'たべる', 'makan'), ('食べます', 'たべます', 'makan (sopan)')],
        '飲': [('飲む', 'のむ', 'minum'), ('飲みます', 'のみます', 'minum (sopan)')],
        '水': [('水', 'みず', 'air')],
    },
    dialog={
        'title': 'Makan siang bersama',
        'intro': 'Rina dan Tanaka memilih makan siang di kantin kampus.',
        'lines': [
            ('Tanaka', 'ひるごはんをたべますか'),
            ('Rina', 'はい、たべます'),
            ('Tanaka', 'カレーをたべますか'),
            ('Rina', 'おべんとうをたべます'),
            ('Tanaka', 'ラーメンをたべますか'),
            ('Rina', 'はい、のみます'),
        ],
        'questions': [
            ask('Apa yang dimakan Rina saat makan siang?', 'Bekal (おべんとう).'),
            ask('Kenapa jawaban はい、たべます tidak perlu mengulang kata ひるごはん?', 'Karena objeknya sudah jelas dari pertanyaan sebelumnya.'),
        ],
    },
    culture=[
        (
            'Mengucap sebelum dan sesudah makan',
            'Sebelum mulai makan, orang Jepang mengatupkan tangan dan mengucap ungkapan syukur untuk makanan dan pembuatnya. '
            'Setelah selesai makan, ada ucapan terima kasih khusus lagi sebelum meninggalkan meja.',
        ),
        (
            'Aturan sumpit',
            'Hindari menancapkan sumpit tegak lurus di atas nasi atau mengoper makanan langsung dari sumpit ke sumpit, '
            'karena kedua gerakan itu dikaitkan dengan upacara pemakaman di Jepang.',
        ),
    ],
    final=[
        read('バナナをたべます'),
        write('Tulis: "Saya minum air."', 'みずをのみます'),
        write('Tulis: "Apakah kamu makan kari?"', 'カレーをたべますか'),
        kanji_write(('みず', '水'), ('たべます', '食べます'), ('のみます', '飲みます')),
    ],
    can=[
        'memakai たべます dan のみます dalam kalimat sopan',
        'menandai objek dengan partikel を sebelum kata kerja',
        'bertanya dan menjawab singkat dengan Vますか dan はい、Vます',
        'membaca dan menulis kanji 食 飲 水',
    ],
)
