from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-109',
    series='Osaka · Tahap 7 · Musim festival',
    goals=[
        'menyatakan rencana atau niat yang batal terlaksana memakai V(kamus)つもりだった',
        'memberi izin dengan sopan ("tidak apa-apa ...") memakai V(て)もかまいません',
        'mengenal kosakata tempat wisata Osaka (Kaiyukan, USJ) dan izin ringan',
        'membaca dan menulis 5 kanji N3: 役 付 由 難 優',
    ],
    warmup=[
        fill('花火はなきたいくらいきれいでした', 'くらい', lead='Lengkapi:', hint='sampai-sampai'),
        fill('公園はごみだらけです', 'だらけ', lead='Lengkapi:', hint='penuh'),
        fill('くつがどろだらけになりました', 'どろ', lead='Lengkapi:', hint='lumpur'),
    ],
    vocab=[
        ('Rencana jalan-jalan', ['kaiyuukan', 'usj', 'chiketto', 'tejun', 'dankai', 'kaishi']),
        ('Memberi izin', ['kamaimasen', 'okuretemo', 'tsukattemo', 'kaettemo', 'kanou', 'yuukou', 'youi-n3']),
    ],
    trace=['chiketto', 'kaiyuukan'],
    spell=['kamaimasen', 'kaettemo'],
    patterns=[
        Pattern(
            'tsumori-datta',
            'V(kamus)つもりだった: tadinya berniat (tapi batal)',
            'V(kamus / ない) + つもりでした',
            examples=['土曜日にかいゆうかんへ行くつもりでした', 'ユーエスジェーのチケットを買うつもりでした'],
            body='Jika *つもりです* menyatakan rencana yang masih akan dijalankan, bentuk lampau *つもりでした* menunjukkan niat yang sudah direncanakan sebelumnya tetapi akhirnya batal atau tidak jadi dilakukan.',
            tips=[
                'Pakai bentuk kamus sebelum つもりでした (行くつもりでした), bukan bentuk lampau ✗{行ったつもりでした} (yang artinya berbeda: "merasa seolah sudah pergi").',
            ],
            exercise=[
                fill('土曜日にかいゆうかんへ行くつもりでした', 'つもりでした', hint='tadinya mau'),
                order('ユーエスジェーのチケットを買うつもりでした', ['ユーエスジェーの', 'チケットを', '買う', 'つもりでした']),
                write('Tulis: "Rencananya saya mau bangun pagi."', '早く起きるつもりでした'),
            ],
        ),
        Pattern(
            'temo-kamawanai',
            'V(て)もかまいません: tidak apa-apa / boleh saja',
            'V(て) + もかまいません',
            examples=['5分遅れてもかまいません', 'カードを使ってもかまいません'],
            body='Pola *〜てもかまいません* berarti "tidak keberatan" atau "tidak masalah kalau melakukan itu". Dibanding *〜てもいいです*, ungkapannya lebih lembut dan sering dipakai saat memberi kelonggaran.',
            tips=[
                'かまいません sudah mengandung bentuk negatif ("tidak masalah"), jadi jangan dipakai untuk menolak izin.',
            ],
            exercise=[
                fill('5分遅れてもかまいません', 'もかまいません', hint='tidak apa-apa'),
                order('カードを使ってもかまいません', ['カードを', '使っても', 'かまいません']),
                write('Tulis: "Pulang lebih awal juga tidak apa-apa."', '早く帰ってもかまいません'),
            ],
        ),
    ],
    kanji_words={
        '役': [('役所', 'やくしょ', 'kantor pemerintah kota')],
        '付': [('受付', 'うけつけ', 'meja resepsionis, loket informasi')],
        '由': [('理由', 'りゆう', 'alasan')],
        '難': [('難しい', 'むずかしい', 'sulit, susah')],
        '優': [('優しそう', 'やさしそう', 'kelihatan baik hati')],
    },
    dialog={
        'title': 'Rencana akhir pekan berubah',
        'intro': 'Rina bercerita kepada Tanaka tentang rencananya yang sempat bergeser, dan Tanaka menenangkannya dengan berbagai kelonggaran.',
        'lines': [
            ('Rina', '早く起きるつもりでした'),
            ('Tanaka', '5分遅れてもかまいません'),
            ('Rina', 'ユーエスジェーのチケットを買うつもりでした'),
            ('Tanaka', 'カードを使ってもかまいません'),
            ('Rina', '土曜日にかいゆうかんへ行くつもりでした'),
            ('Tanaka', '明日晴れるといいですね'),
        ],
        'questions': [
            ask('Dua rencana akhir pekan apa yang tadinya mau dilakukan Rina?', 'Membeli tiket USJ dan pergi ke Kaiyukan hari Sabtu.'),
            ask('Dua kelonggaran apa yang diberikan Tanaka?', 'Terlambat 5 menit tidak apa-apa dan memakai kartu juga tidak apa-apa.'),
        ],
    },
    culture=[
        (
            'Dua destinasi favorit di Teluk Osaka',
            'かいゆうかん (Osaka Aquarium Kaiyukan) terkenal dengan tangki raksasa hiu paus, sedangkan ユーエスジェー (Universal Studios Japan) terletak tepat di seberangnya di kawasan pelabuhan Osaka.',
        ),
        (
            'Menyebut ユーエスジェー dengan sebutan lokal Osaka',
            'Di Tokyo orang sering menyebut taman hiburan ini ユーエスジェー (USJ), sementara warga lokal Osaka lebih akrab menyingkatnya "Yuniba" dalam obrolan sehari-hari.',
        ),
    ],
    final=[
        read('土曜日にかいゆうかんへ行くつもりでした'),
        read('カードを使ってもかまいません'),
        write('Tulis: "Telat lima menit juga tidak apa-apa."', '5分遅れてもかまいません'),
        kanji_write(('やくしょ', '役所'), ('うけつけ', '受付'), ('りゆう', '理由'), ('むずかしい', '難しい'), ('やさしそう', '優しそう')),
    ],
    can=[
        'menyatakan rencana yang batal memakai V(kamus)つもりでした',
        'memberi izin dengan halus memakai V(て)もかまいません',
        'membaca dan menulis kanji 役 付 由 難 優',
    ],
)
