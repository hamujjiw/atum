from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-07',
    series='Fukuoka · Tahap 4 · Makan dan rasa',
    goals=[
        'menggunakan bentuk sopan kata kerja ます (食べます, 飲みます)',
        'menyebut objek makan dan minum dengan partikel を',
        'bertanya "apakah kamu makan/minum ...?" dengan Vますか',
        'membaca dan menulis 3 kanji: 食 飲 水',
    ],
    warmup=[
        fill('二百円です', '二百円', lead='Harga:', hint='dua ratus yen'),
        fill('水だけください', 'だけ', lead='Lengkapi:', hint='saja'),
        fill('パンをください', 'を', lead='Isi partikel:', hint='minta roti'),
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
            examples=['私は食べます', '私は飲みます'],
            body='Kata kerja di kamus berakhir seperti *食べる* (makan) dan *飲む* (minum). Saat berbicara sopan kepada orang '
                 'lain, pakai bentuk *〜ます*: *食べます* dan *飲みます*. Tidak perlu menambah です lagi sesudah ます.',
            tips=[
                'Jangan menambah です di belakang ます: ✗{食べますです} → 食べます.',
            ],
            exercise=[
                fill('私は食べます', '食べます', hint='makan'),
                fill('私は飲みます', '飲みます', hint='minum'),
                order('私は食べます', ['私', 'は', '食べます']),
                write('Tulis: "Guru makan."', '先生は食べます'),
            ],
        ),
        Pattern(
            'object',
            'NをV: menandai makanan atau minuman yang dimakan',
            'benda + を + 食べます / 飲みます',
            examples=['魚を食べます', 'お茶を飲みます', '肉を食べます', 'バナナを食べます'],
            body='Partikel *を* menandai objek yang dikenai kata kerja. Ingat urutannya: *objek dulu, baru kata kerja*. '
                 '"Makan ikan" menjadi *魚を食べます* ("ikan を makan"). Kalau pelakunya sudah jelas, 私は sering tidak '
                 'perlu disebut.',
            tips=[
                'Partikel を dibaca "o", tapi selalu ditulis dengan huruf を, bukan ✗{お}.',
            ],
            exercise=[
                fill('魚を食べます', 'を', hint='partikel objek'),
                fill('お茶を飲みます', '飲みます', hint='minum'),
                order('肉を食べます', ['肉', 'を', '食べます']),
                write('Tulis: "Saya makan sayur."', '野菜を食べます'),
            ],
        ),
        Pattern(
            'ask',
            'Vますか: bertanya kebiasaan atau tawaran makan',
            'benda + を + Vますか · はい、Vます',
            examples=['カレーを食べますか', 'はい、食べます', 'コーヒーを飲みますか', 'はい、飲みます', 'ラーメンを食べますか'],
            body='Tambahkan *か* di belakang bentuk ます untuk bertanya. Saat menjawab "ya", kamu tidak perlu mengulang '
                 'objeknya: cukup *はい、食べます* atau *はい、飲みます*.',
            tips=[
                'Untuk makanan selalu 食べます, untuk minuman selalu 飲みます: jangan tertukar ✗{お茶を食べます}.',
            ],
            exercise=[
                fill('カレーを食べますか', 'か', hint='tanda tanya'),
                fill('おべんとうを食べますか', 'おべんとう', hint='bekal'),
                order('ラーメンを食べますか', ['ラーメン', 'を', '食べますか']),
                write('Tulis: "Apakah kamu makan ikan?"', '魚を食べますか'),
            ],
        ),
    ],
    kanji_words={
        '食': [('食べる', 'たべる', 'makan'), ('食べます', 'たべます', 'makan (sopan)')],
        '飲': [('飲む', 'のむ', 'minum'), ('飲みます', 'のみます', 'minum (sopan)')],
        '水': [('水', 'みず', 'air'), ('お水', 'おみず', 'air (sopan)')],
    },
    dialog={
        'title': 'Makan siang bersama',
        'intro': 'Rina dan Tanaka memilih makan siang dan minuman di kantin kampus.',
        'lines': [
            ('Tanaka', 'おべんとうを食べますか'),
            ('Rina', 'はい、食べます'),
            ('Tanaka', 'カレーを食べますか'),
            ('Rina', '魚を食べます'),
            ('Tanaka', 'コーヒーを飲みますか'),
            ('Rina', 'はい、飲みます'),
        ],
        'questions': [
            ask('Apa yang dimakan Rina di kantin?', 'Bekal dan ikan (おべんとう dan 魚).'),
            ask('Apakah Rina minum kopi? Dari kalimat mana kamu tahu?', 'Ya, Rina menjawab はい、飲みます.'),
            ask('Kenapa jawaban はい、食べます tidak perlu mengulang kata おべんとう?', 'Karena objeknya sudah jelas dari pertanyaan sebelumnya.'),
        ],
    },
    culture=[
        (
            'Mengucap sebelum dan sesudah makan',
            'Sebelum mulai makan, orang Jepang mengatupkan tangan dan mengucap ungkapan syukur untuk makanan dan pembuatnya. '
            'Setelah selesai makan, ada ucapan terima kasih khusus lagi sebelum meninggalkan meja.',
        ),
        (
            'Aturan sumpit (はし)',
            'Hindari menancapkan sumpit tegak lurus di atas nasi atau mengoper makanan langsung dari sumpit ke sumpit, '
            'karena kedua gerakan itu dikaitkan dengan upacara pemakaman di Jepang.',
        ),
    ],
    final=[
        read('バナナを食べます'),
        write('Tulis: "Saya minum susu."', 'ぎゅうにゅうを飲みます'),
        write('Tulis: "Apakah kamu makan kari?"', 'カレーを食べますか'),
        kanji_write(('みず', '水'), ('たべます', '食べます'), ('のみます', '飲みます')),
    ],
    can=[
        'memakai 食べます dan 飲みます dalam kalimat sopan',
        'menandai objek dengan partikel を sebelum kata kerja',
        'bertanya dan menjawab singkat dengan Vますか dan はい、Vます',
        'membaca dan menulis kanji 食 飲 水',
    ],
)
