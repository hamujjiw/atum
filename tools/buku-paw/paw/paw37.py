from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-37',
    series='Hiroshima · Tahap 7 · Bandingkan dan larangan',
    goals=[
        'membandingkan dua hal memakai pola AはBより〜です',
        'bertanya dan memilih satu dari dua pilihan dengan どちらが dan Aのほうが〜です',
        'menyebut yang paling unggul dari satu kelompok dengan Grupの中で〜がいちばん〜です',
        'membaca dan menulis 4 kanji: 多 少 赤 安',
    ],
    warmup=[
        fill('私は新しいカメラがほしいです', 'ほしい', lead='Lengkapi:', hint='ingin (benda)'),
        fill('らいしゅうみやじまへ行きたいです', '行きたい', lead='Lengkapi:', hint='ingin pergi'),
    ],
    vocab=[
        ('Pasangan kata sifat', ['many-a', 'few-a', 'wide-a', 'narrow-a', 'heavy-a', 'light-a', 'difficult-a', 'easy-a', 'bright-a', 'dark-a', 'strong-a', 'weak-a']),
        ('Pembanding dan skala', ['yori', 'zutto', 'hou', 'equal-same', 'compare-v', 'price-n', 'world-n']),
    ],
    trace=['yori', 'zutto'],
    spell=['wide-a', 'heavy-a', 'light-a'],
    patterns=[
        Pattern(
            'yori',
            'AはBより〜です: membandingkan dua hal',
            'A + は + B + より + (ずっと) + kata sifat + です',
            examples=[
                'しんかんせんはバスよりはやいです',
                'かんじはひらがなよりむずかしいです',
            ],
            body='Letakkan *より* ("daripada") di belakang pembanding B untuk menyatakan "A lebih ... daripada B". '
                 'Tambahkan *ずっと* untuk "jauh lebih ...".',
            tips=[
                'より menempel di belakang B: バスよりはやいです ("lebih cepat daripada bus").',
            ],
            exercise=[
                fill('しんかんせんはバスよりはやいです', 'より', hint='daripada'),
                write('Tulis: "Bus jauh lebih murah daripada taksi."', 'バスはタクシーよりずっと安いです'),
            ],
        ),
        Pattern(
            'dochira',
            'AとBとどちらが〜ですか・Aのほうが〜です: memilih dari dua hal',
            'AとBと + どちらが + sifat + ですか · Aのほうが + sifat + です',
            examples=[
                '夏と冬とどちらがすきですか',
                '冬のほうがすきです',
                '電車のほうがずっとはやいです',
            ],
            body='Tanya pilihan dari dua hal dengan *AとBとどちらが〜ですか*, lalu jawab memakai *Aのほうが〜です* '
                 '("sisi A lebih ...").',
            tips=[
                'Untuk tepat dua pilihan, selalu pakai どちら, bukan ✗{どれ} atau ✗{なに}.',
            ],
            exercise=[
                fill('夏と冬とどちらがすきですか', 'どちらが', hint='mana yang lebih'),
                order('電車のほうがずっとはやいです', ['電車の', 'ほうが', 'ずっと', 'はやいです']),
            ],
        ),
        Pattern(
            'ichiban',
            'Grupの中で〜がいちばん〜です: menyebut yang paling',
            'Grup + の中で + X + が + いちばん + sifat + です',
            examples=[
                'きせつの中で春がいちばんすきです',
                'にほんの料理の中でおこのみやきがいちばんおいしいです',
            ],
            body='Untuk tiga pilihan atau lebih, sebut cakupannya dengan *の中で* lalu sorot yang paling unggul '
                 'memakai *がいちばん*.',
            tips=[
                'Jangan memakai どちら untuk tiga pilihan atau lebih; pakai の中で + いちばん.',
            ],
            exercise=[
                fill('きせつの中で春がいちばんすきです', 'いちばん', hint='paling'),
                order('きせつの中でいつがいちばんすきですか', ['きせつの', '中で', 'いつが', 'いちばん', 'すきですか']),
            ],
        ),
    ],
    kanji_words={
        '多': [('多い', 'おおい', 'banyak (jumlah)')],
        '少': [('少ない', 'すくない', 'sedikit (jumlah)')],
        '赤': [('赤い', 'あかい', 'merah')],
        '安': [('安い', 'やすい', 'murah')],
    },
    dialog={
        'title': 'Memilih musim dan transportasi',
        'intro': 'Tanaka dan Rina membandingkan musim favorit serta transportasi cepat di Jepang.',
        'lines': [
            ('Tanaka', '夏と冬とどちらがすきですか'),
            ('Rina', '冬のほうがすきです'),
            ('Rina', '電車とバスとどちらがはやいですか'),
            ('Tanaka', '電車のほうがずっとはやいです'),
        ],
        'questions': [
            ask('Antara musim panas dan musim dingin, mana yang lebih disukai Rina?', 'Musim dingin (冬のほうがすきです).'),
            ask('Mana yang jauh lebih cepat menurut Tanaka?', 'Kereta (電車のほうがずっとはやいです).'),
        ],
    },
    culture=[
        (
            'Shinkansen vs bus malam antarkota',
            'Saat bepergian dari Hiroshima ke Osaka atau Tokyo, wisatawan sering membandingkan kecepatan dan ねだん. '
            'しんかんせん jauh lebih cepat, sedangkan バス malam biasanya jauh lebih 安い untuk hemat biaya.',
        ),
        (
            'Dua arti kata やさしい',
            'Kata sifat やさしい punya dua makna: "mudah" (lawan kata むずかしい untuk soal atau bahasa) dan "ramah / '
            'lembut hati" saat menggambarkan sifat seseorang.',
        ),
    ],
    final=[
        read('この部屋はせまいですが、明るいです'),
        read('にほんの料理の中でおこのみやきがいちばんおいしいです'),
        write('Tulis: "Tokyo lebih banyak orangnya daripada Hiroshima."', 'とうきょうはひろしまより人が多いです'),
        kanji_write(('おおい', '多い'), ('すくない', '少ない'), ('あかい', '赤い'), ('やすい', '安い')),
    ],
    can=[
        'membandingkan dua hal memakai AはBより〜です',
        'memilih dari dua hal dengan どちらが dan Aのほうが〜です',
        'menyebut yang paling dari kelompok memakai の中で〜がいちばん〜です',
        'membaca dan menulis kanji 多 少 赤 安',
    ],
)
