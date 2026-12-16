from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-36',
    series='Hiroshima · Tahap 6 · Keadaan dan keinginan',
    goals=[
        'menyatakan keinginan terhadap benda memakai Nがほしいです',
        'menyatakan keinginan melakukan kegiatan memakai Vたいです dan Vたくないです',
        'menyebut tujuan kepergian memakai pola Tempatへ N/Vにいきます',
        'membaca dan menulis 3 kanji: 山 川 白',
    ],
    warmup=[
        fill('私はこの町に住んでいます', '住んでいます', lead='Lengkapi:', hint='tinggal'),
        fill('その人の名前を知りません', '知りません', lead='Lengkapi:', hint='tidak tahu'),
    ],
    vocab=[
        ('Alam dan kota Jepang', ['mountain', 'river', 'pond', 'scenery', 'miyajima', 'hiroshima', 'osaka', 'kyoto', 'tokyo']),
        ('Keinginan dan keterangan', ['want-thing', 'present', 'camera', 'climb-v', 'something', 'somewhere', 'already', 'not-yet']),
        ('Bentuk ingin (Vたい)', ['go-tai', 'eat-tai', 'drink-tai', 'buy-tai', 'see-tai', 'meet-tai', 'climb-tai', 'swim-tai', 'not-want-go', 'not-want-eat']),
    ],
    trace=['want-thing', 'go-tai'],
    spell=['scenery', 'camera', 'eat-tai'],
    patterns=[
        Pattern(
            'hoshii',
            'Nがほしいです: menginginkan suatu benda',
            'topik + は + benda + が + ほしいです',
            examples=[
                '私は新しいカメラがほしいです',
                'たんじょうびにプレゼントがほしいです',
            ],
            body='Untuk ingin memiliki *benda*, pakai sifat い *ほしいです* dengan partikel *が*.',
            tips=[
                'ほしい hanya untuk benda; untuk kegiatan pakai Vたい, bukan ✗{行くがほしいです}.',
            ],
            exercise=[
                fill('私は新しいカメラがほしいです', 'が', hint='partikel keinginan'),
                write('Tulis: "Sekarang saya ingin waktu."', '今時間がほしいです'),
            ],
        ),
        Pattern(
            'tai',
            'Vたいです・Vたくないです: ingin melakukan kegiatan',
            'akar ます + たいです / たくないです',
            examples=[
                'らいしゅうみやじまへ行きたいです',
                '雨ですから、外へ行きたくないです',
                '冷たい何かを飲みたいです',
            ],
            body='Lepas *ます* lalu ganti *たいです* ("ingin") atau *たくないです* ("tidak ingin"). Tanya "sudah?" '
                 'dengan *もう* dan jawab "belum" dengan *いいえ、まだです*.',
            tips=[
                'Jangan tempel たい ke bentuk kamus: bukan ✗{行くたいです}, melainkan 行きたいです.',
            ],
            exercise=[
                fill('らいしゅうみやじまへ行きたいです', '行きたい', hint='ingin pergi'),
                order('おおさかでおみやげを買いたいです', ['おおさかで', 'おみやげ', 'を', '買いたいです']),
            ],
        ),
        Pattern(
            'ni-iku',
            'Tempatへ N/Vにいきます: pergi untuk tujuan tertentu',
            'tempat + へ + (objekを) + kata benda kegiatan / akar ます + に + いきます',
            examples=[
                'デパートへ買い物に行きます',
                '町へラーメンをたべに行きます',
            ],
            body='Pakai partikel *に* sebelum いきます untuk tujuan pergi, baik dengan kata benda kegiatan '
                 '(買い物に行きます) maupun akar ます (たべに行きます, およぎに行きます).',
            tips=[
                'Partikel tujuan adalah に setelah akar ます: たべに行きます, bukan ✗{食べますに行きます}.',
            ],
            exercise=[
                fill('デパートへ買い物に行きます', 'に', hint='untuk (tujuan)'),
                write('Tulis: "Saya pergi ke kolam renang untuk berenang."', 'プールへおよぎに行きます'),
            ],
        ),
    ],
    kanji_words={
        '山': [('山', 'やま', 'gunung')],
        '川': [('川', 'かわ', 'sungai')],
        '白': [('白い', 'しろい', 'putih')],
    },
    dialog={
        'title': 'Rencana makan siang dan liburan',
        'intro': 'Tanaka menanyakan apakah Rina sudah makan siang sekaligus rencana libur musim panasnya.',
        'lines': [
            ('Tanaka', 'もう昼ご飯を食べましたか'),
            ('Rina', 'いいえ、まだです'),
            ('Rina', '町へラーメンをたべに行きます'),
            ('Tanaka', '夏休みにどこかへ行きたいですか'),
            ('Rina', 'はい、みやじまへ行きたいです'),
        ],
        'questions': [
            ask('Apakah Rina sudah makan siang? Ke mana dia pergi?', 'Belum (いいえ、まだです); dia pergi ke kota untuk makan ramen.'),
            ask('Ke mana Rina ingin pergi saat libur musim panas?', 'Ke Miyajima (みやじま).'),
        ],
    },
    culture=[
        (
            'Kota-kota yang terhubung shinkansen dari Hiroshima',
            'Dari ひろしま, kamu bisa naik shinkansen menuju おおさか, きょうと, hingga とうきょう ke arah timur, '
            'atau kembali ke Fukuoka ke arah barat. Liburan akhir pekan lintas kota sangat umum di Jepang.',
        ),
        (
            'Menanyakan keinginan orang lain secara halus',
            'Pola ほしい dan Vたい terutama dipakai untuk keinginan diri sendiri atau saat bertanya kepada teman dekat. '
            'Kepada tamu atau atasan, orang lebih sering menawarkan sesuatu dengan kalimat sopan daripada bertanya langsung.',
        ),
    ],
    final=[
        read('デパートへ買い物に行きます'),
        read('冷たい何かを飲みたいです'),
        write('Tulis: "Saya ingin mendaki gunung itu."', 'その山に登りたいです'),
        kanji_write(('やま', '山'), ('かわ', '川'), ('しろい', '白い')),
    ],
    can=[
        'menyatakan keinginan benda dengan Nがほしいです',
        'menyatakan keinginan kegiatan dengan Vたいです dan Vたくないです',
        'menjelaskan tujuan perjalanan memakai Tempatへ N/Vにいきます',
        'membaca dan menulis kanji 山 川 白',
    ],
)
