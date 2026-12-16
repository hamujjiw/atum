from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-105',
    series='Osaka · Tahap 5 · Jalan-jalan kota',
    goals=[
        'menyatakan melakukan sesuatu "sekalian" memakai V(kamus/た)／Nのついでに',
        'menyatakan selang waktu teratur dengan angka + おきに',
        'mengenal kosakata urusan harian, binatu, dan jalur kereta lingkar Osaka',
        'membaca dan menulis 5 kanji N3: 取 加 受 初 指',
    ],
    warmup=[
        fill('私は忘れっぽいです', 'っぽい', lead='Lengkapi:', hint='gampang ...'),
        fill('おおさかに来るたびにたこやきを食べます', 'たびに', lead='Lengkapi:', hint='setiap kali'),
        fill('この歌を聞くたびにかぞくを思い出します', '聞く', lead='Lengkapi:', hint='mendengar'),
    ],
    vocab=[
        ('Urusan harian dan layanan', ['konbini', 'kakitome', 'kuriiningu', 'dashimashita', 'oroshimasu', 'tsuukin', 'tsuugaku']),
        ('Kereta dan rutinitas', ['kanjousen', 'kaisoku', 'jogingu', 'mizuyari', 'teiki', 'koutai', 'kenshin']),
    ],
    trace=['konbini', 'kaisoku'],
    spell=['jogingu', 'mizuyari'],
    patterns=[
        Pattern(
            'tsuideni',
            'V(kamus/た)／Nのついでに: sekalian ...',
            'V(kamus / た) / N + の + ついでに + urusan tambahan',
            examples=['買い物のついでに銀行へ行きます', 'ゆうびんきょくに行ったついでに書留を送りました'],
            body='Gunakan *ついでに* saat kamu memanfaatkan kegiatan utama (di depan) untuk *sekalian* mengerjakan urusan tambahan (di belakang). Kegiatan tambahannya bukan tujuan utama perjalanan.',
            tips=[
                'Jangan pakai ついでに kalau kegiatan belakang justru jauh lebih penting atau tidak bisa dilakukan sambil lalu.',
            ],
            exercise=[
                fill('買い物のついでに銀行へ行きます', 'ついでに', hint='sekalian'),
                order('買い物のついでに銀行へ行きます', ['買い物の', 'ついでに', '銀行へ', '行きます']),
                write('Tulis: "Sekalian ke kantor pos, saya kirim surat tercatat."', 'ゆうびんきょくに行ったついでに書留を送りました'),
            ],
        ),
        Pattern(
            'okini',
            '〜おきに: berselang setiap ...',
            'jumlah waktu / jarak + おきに',
            examples=['かんじょうせんの電車は5分おきに来ます', '一日おきにジョギングをします'],
            body='Pola *おきに* menyatakan jeda yang teratur di antara dua kejadian. Perhatikan: untuk satuan jam/menit seperti *5分おきに* artinya tiap 5 menit, sedangkan *一日おきに* berarti berselang satu hari (dua hari sekali).',
            tips=[
                'Hati-hati dengan 一日おきに: artinya "selang sehari" (hari ini lari, besok libur, lusa lari), bukan setiap hari.',
            ],
            exercise=[
                fill('かんじょうせんの電車は5分おきに来ます', 'おきに', hint='setiap selang'),
                order('一日おきにジョギングをします', ['一日', 'おきに', 'ジョギングを', 'します']),
                write('Tulis: "Kereta jalur lingkar datang setiap lima menit."', 'かんじょうせんの電車は5分おきに来ます'),
            ],
        ),
    ],
    kanji_words={
        '取': [('間取り', 'まどり', 'denah ruangan')],
        '加': [('参加者', 'さんかしゃ', 'peserta')],
        '受': [('受け取る', 'うけとる', 'menerima')],
        '初': [('初めて', 'はじめて', 'pertama kali')],
        '指': [('指定席', 'していせき', 'kursi reservasi')],
    },
    dialog={
        'title': 'Urusan akhir pekan di dekat stasiun',
        'intro': 'Sato bertemu Rina di dekat stasiun Jalur Lingkar Osaka saat sama-sama mengurus keperluan akhir pekan.',
        'lines': [
            ('Rina', '買い物のついでに銀行へ行きます'),
            ('Sato', 'ゆうびんきょくに行ったついでに書留を送りました'),
            ('Rina', 'かんじょうせんの電車は5分おきに来ます'),
            ('Sato', '一日おきにジョギングをします'),
        ],
        'questions': [
            ask('Sekalian berbelanja, Rina mau pergi ke mana?', 'Ke bank (銀行).'),
            ask('Seberapa sering kereta jalur lingkar datang dan seberapa sering Sato jogging?', 'Kereta datang tiap 5 menit, dan Sato jogging dua hari sekali (一日おきに).'),
        ],
    },
    culture=[
        (
            'Jalur Lingkar Osaka (かんじょうせん)',
            'Seperti Yamanote di Tokyo, Osaka punya JR Osaka Loop Line (かんじょうせん) yang melingkari pusat kota melewati Stasiun Osaka, Kyobashi, Tennoji, dan Morinomiya dengan frekuensi kereta sangat rapat.',
        ),
        (
            'Layanan lengkap di コンビニ Jepang',
            'Di Jepang, コンビニ buka 24 jam dan tidak cuma menjual makanan: kita bisa tarik tunai di ATM, bayar tagihan listrik, cetak dokumen, hingga mengirim paket sekalian lewat.',
        ),
    ],
    final=[
        read('買い物のついでに銀行へ行きます'),
        read('一日おきにジョギングをします'),
        write('Tulis: "Kereta jalur lingkar datang setiap lima menit."', 'かんじょうせんの電車は5分おきに来ます'),
        kanji_write(('まどり', '間取り'), ('さんかしゃ', '参加者'), ('うけとる', '受け取る'), ('はじめて', '初めて'), ('していせき', '指定席')),
    ],
    can=[
        'menyatakan urusan sambilan dengan V(kamus/た)／Nのついでに',
        'menyatakan interval waktu teratur dengan 〜おきに',
        'membaca dan menulis kanji 取 加 受 初 指',
    ],
)
