from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-63',
    series='Okayama · Tahap 8 · Cuaca dan hari sial',
    goals=[
        'menyampaikan dugaan berdasarkan kabar atau informasi dengan 〜らしいです dan 〜らしいよ',
        'menyatakan dugaan dari tanda yang dilihat atau dirasakan dengan 〜ようです dan 〜みたいです',
        'membahas kondisi cuaca seperti 風, 雲, 雪, serta keramaian toko dan kafe',
        'membaca dan menulis 4 kanji cuaca: 報 風 雲 雪',
    ],
    warmup=[
        fill('こんばん岡山で祭りがあるそうです', 'そうです', lead='Lengkapi:', hint='katanya ada'),
        fill('サイズがぴったりで、はきやすいです', 'はきやすい', lead='Lengkapi:', hint='nyaman dipakai'),
        order('ポスターによると、イベントでパレードとおどりがあるそうです', ['ポスター', 'によると、', 'イベント', 'で', 'パレード', 'と', 'おどり', 'が', 'ある', 'そうです']),
    ],
    vocab=[
        ('Kabar dan keramaian', ['komu-v', 'heiten', 'raamenya', 'gyouretsu', 'rashiiyo', 'kondeiru', 'suiteiru', 'hontouni']),
        ('Dugaan dan cuaca', ['douyara', 'kumo', 'kaminari', 'futta']),
    ],
    trace=[],
    spell=['kumo', 'futta'],
    patterns=[
        Pattern(
            'rashii',
            '(bentuk biasa)らしいです・らしいよ: dugaan dari kabar yang didengar',
            'bentuk biasa (tanpa だ untuk N/なA) + らしいです / らしいよ',
            examples=[
                'うわさでは、そのラーメン屋は閉店らしいです',
                'ネットによると、おいしいラーメン屋はぎょうれつが出来るらしいよ',
            ],
            body='Pola *らしいです* dipakai untuk menyampaikan dugaan berdasarkan *kabar, rumor, atau info dari luar* '
                 '(misalnya *うわさ*, *ネット*, atau *天気予報*). Kata benda dan kata sifat な langsung menempel tanpa '
                 'だ (*へいてん + らしいです*). Untuk obrolan akrab dengan teman, pakai akhiran *らしいよ*.',
            tips=[
                'Jangan selipkan だ sebelum らしい pada kata benda: へいてん + らしいです, bukan ✗{へいてんだらしいです}.',
                'Beda そうです (katanya) vs らしいです: そうです melaporkan info apa adanya, sedangkan らしいです mengandung unsur dugaan pembicara sendiri.',
            ],
            exercise=[
                ask('Bagaimana menggabungkan kata benda へいてん dengan らしいです tanpa keliru memakai だ?', 'へいてん + らしいです (langsung menempel tanpa だ).'),
                ask('Apa perbedaan nuansa antara akhiran らしいです dan らしいよ?', 'らしいです dipakai dalam percakapan sopan, sedangkan らしいよ dipakai dalam obrolan santai dengan teman.'),
                ask('Kapan kita memilih らしいです dibanding みたいです?', 'らしいです dipakai untuk dugaan dari info/kabar yang didengar (misalnya うわさ atau ネット), sedangkan みたいです untuk dugaan dari hal yang dilihat atau dirasakan langsung.'),
            ],
        ),
        Pattern(
            'you-mitai',
            '〜ようです・〜みたいです: "sepertinya" dari tanda langsung',
            'bentuk biasa + ようです (Nの / なAな) · bentuk biasa + みたいです (N / なA langsung)',
            examples=[
                '雲が多いし、風が強いみたいです',
                'どうやら夜に雪が降ったようです',
                '今日のカフェは空いているようです',
                'ぎょうれつがあるから、ほんとうにおいしいみたいです',
            ],
            body='Saat kamu melihat atau merasakan tanda langsung di depan mata — awan tebal, jalan basah, atau antrean '
                 'panjang — pakai *〜ようです* (lebih rapi) atau *〜みたいです* (lebih santai) untuk bilang "sepertinya...". '
                 'Kata keterangan *どうやら* ("tampaknya") sering mendampingi pola ini.',
            tips=[
                'Perhatikan sambungan kata benda: ようです memakai の, sedangkan みたいです langsung menempel tanpa の atau だ.',
                'Untuk kata kerja bentuk biasa dan kata sifat い, keduanya tinggal menempel langsung: 降ったようです, 強いみたいです.',
            ],
            exercise=[
                fill('雲が多いし、風が強いみたいです', 'みたいです', hint='sepertinya (santai)'),
                order('どうやら夜に雪が降ったようです', ['どうやら', '夜', 'に', '雪', 'が', '降った', 'ようです']),
                write('Tulis: "Di sekitar stasiun sepertinya sedang ramai padat."', '駅のあたりはこんでいるみたいです'),
            ],
        ),
    ],
    kanji_words={
        '報': [('予報', 'よほう', 'prakiraan, ramalan'), ('天気予報', 'てんきよほう', 'prakiraan cuaca')],
        '風': [('風', 'かぜ', 'angin')],
        '雲': [('雲', 'くも', 'awan')],
        '雪': [('雪', 'ゆき', 'salju')],
    },
    dialog={
        'title': 'Mengecek cuaca dan kafe di hari festival',
        'intro': 'Rina dan Tanaka melihat langit mendung dan mengintip keramaian di sekitar kafe serta kedai dekat stasiun.',
        'lines': [
            ('Tanaka', '雲が多いし、風が強いみたいです'),
            ('Rina', 'どうやら夜に雪が降ったようです'),
            ('Tanaka', '今日のカフェは空いているようです'),
            ('Rina', 'ぎょうれつがあるから、ほんとうにおいしいみたいです'),
        ],
        'questions': [
            ask('Bagaimana keadaan cuaca yang dilihat Tanaka?', 'Awannya banyak dan sepertinya anginnya kencang.'),
            ask('Apa dugaan Rina soal cuaca tadi malam?', 'Tampaknya tadi malam turun salju (どうやら夜に雪が降ったようです).'),
            ask('Dari mana Rina menyimpulkan kedai di depan mereka sungguh enak?', 'Karena ada antrean panjang (ぎょうれつがあるから).'),
        ],
    },
    culture=[
        (
            'ぎょうれつ di depan kedai ramen Jepang',
            'Di Jepang, melihat ぎょうれつ (antrean panjang) di depan ラーメンや atau kafe populer adalah pemandangan biasa. '
            'Antrean tertib di pinggir trotoar tanpa menghalangi pintu toko sebelah sering dianggap jaminan rasa yang enak.',
        ),
        (
            'Cuaca musim dingin di Okayama',
            'Meski Okayama bagian selatan jarang turun 雪 (salju) tebal, angin dingin (風が強い) dari pegunungan utara '
            'kadang membawa salju tipis di malam hari. Mengecek 天気予報 sebelum keluar rumah sangat membantu.',
        ),
    ],
    final=[
        read('雲が多いし、風が強いみたいです'),
        read('どうやら夜に雪が降ったようです'),
        write('Tulis: "Hari ini kafenya sepertinya sedang sepi lengang."', '今日のカフェは空いているようです'),
        kanji_write(('よほう', '予報'), ('かぜ', '風'), ('くも', '雲'), ('ゆき', '雪')),
    ],
    can=[
        'membedakan dugaan dari kabar (らしいです / らしいよ) dan dari tanda langsung (ようです / みたいです)',
        'menggunakan どうやら bersama 〜ようです untuk dugaan yang hati-hati',
        'membaca dan menulis kanji 報 風 雲 雪',
    ],
)
