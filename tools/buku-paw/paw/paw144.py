from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-144',
    series='Kyoto · Tahap 12 · Pamit dari Kyoto',
    goals=[
        'menyatakan pengandaian ekstrem ("kalaupun / seandainya pun ...") memakai 〜としても',
        'menyatakan bahan dasar atau sumber pembuatan sesuatu dengan Nをもとに',
        'mengenal kosakata kenangan, buku harian, novel, tokoh utama, dan fakta',
        'membaca dan menulis 5 kanji N3: 主 期 代 備 財',
    ],
    warmup=[
        fill('留学をきっかけににほんが好きになりました', 'をきっかけに', lead='Lengkapi:', hint='berawal dari'),
        fill('帰るときめたもののさびしいです', 'ものの', lead='Lengkapi:', hint='meskipun sudah'),
        fill('じしんはないもののがんばります', 'がんばります', lead='Lengkapi:', hint='berusaha'),
    ],
    vocab=[
        ('Perpisahan dan hati', ['iku-toshitemo', 'kokoro', 'kesshite', 'yuuki', 'tsuini', 'akogare']),
        ('Catatan dan karya cerita', ['nikki', 'shousetsu', 'shujinkou', 'jijitsu', 'youyaku', 'kagakuteki']),
    ],
    trace=['nikki', 'kokoro'],
    spell=['jijitsu', 'shousetsu'],
    patterns=[
        Pattern(
            'to-shitemo',
            '〜としても: kalaupun / seandainya pun ...',
            'bentuk biasa (N / なA + だ) + としても + hasil tetap sama',
            examples=['東京へいくとしても京都を忘れません', '雨だとしても祭りに行きます'],
            body='Gunakan *〜としても* untuk membuat pengandaian sementara ("kalaupun pergi ke Tokyo", "kalaupun hujan") lalu menegaskan bahwa keputusan atau sikap kita di belakang tetap tidak berubah.',
            tips=[
                'Kata benda memakai だとしても (雨だとしても), sedangkan kata kerja langsung としても (いくとしても, はなれるとしても).',
            ],
            exercise=[
                fill('雨だとしても祭りに行きます', 'だとしても', hint='kalaupun'),
                order('東京へいくとしても京都を忘れません', ['東京へ', 'いくとしても', '京都を', '忘れません']),
                write('Tulis: "Kalaupun berpisah jauh, hati kita tetap bersama."', '遠くにはなれるとしても、心は一緒です'),
            ],
        ),
        Pattern(
            'wo-moto-ni',
            'Nをもとに: berdasarkan / berbahan dasar N',
            'N (data / fakta / pengalaman / buku harian) + をもとに',
            examples=['日記をもとに小説を書きます', 'じじつをもとに映画を作りました'],
            body='Pakai *Nをもとに* untuk menyebut sumber inspirasi, data, atau bahan dasar pembuatan karya, cerita, atau rencana ("menulis novel berdasarkan buku harian", "membuat film berdasarkan fakta").',
            tips=[
                'Partikel di depan もとに adalah を (日記をもとに, じじつをもとに), dan selalu diikuti kata kerja berkarya atau menyusun (書く, 作る).',
            ],
            exercise=[
                fill('じじつをもとに映画を作りました', 'をもとに', hint='berdasarkan'),
                order('日記をもとに小説を書きます', ['日記を', 'もとに', '小説を', '書きます']),
                write('Tulis: "Saya menulis novel berdasarkan buku harian."', '日記をもとに小説を書きます'),
            ],
        ),
    ],
    kanji_words={
        '主': [('主人公', 'しゅじんこう', 'tokoh utama')],
        '期': [('えん期', 'えんき', 'ditunda')],
        '代': [('代表', 'だいひょう', 'perwakilan')],
        '備': [('じゅん備', 'じゅんび', 'persiapan')],
        '財': [('財ふ', 'さいふ', 'dompet')],
    },
    dialog={
        'title': 'Pamit dari Kyoto menuju Nagoya',
        'intro': 'Sebelum naik Shinkansen dari Stasiun Kyoto menuju Nagoya, Rina berpamitan kepada Sato dan menceritakan buku hariannya.',
        'lines': [
            ('Rina', '東京へいくとしても京都を忘れません'),
            ('Sato', '雨だとしても祭りに行きます'),
            ('Rina', '遠くにはなれるとしても、心は一緒です'),
            ('Rina', '日記をもとに小説を書きます'),
            ('Sato', 'じじつをもとに映画を作りました'),
        ],
        'questions': [
            ask('Apa yang akan ditulis Rina berdasarkan buku hariannya?', 'Ia akan menulis novel (小説を書きます).'),
            ask('Apa janji Rina kalaupun suatu saat pergi ke kota lain seperti Tokyo?', 'Ia tidak akan melupakan Kyoto (京都を忘れません).'),
        ],
    },
    culture=[
        (
            'Kyoto sebagai inspirasi 小説 dan sastra Jepang',
            'Sejak karya klasik Hikayat Genji lebih dari seribu tahun lalu hingga 小説 modern, lorong kuil, sungai, dan pergantian musim di Kyoto selalu menjadi latar inspirasi penulis dan sutradara Jepang.',
        ),
        (
            'Dari Stasiun Kyoto ke Nagoya lewat Shinkansen Tokaido',
            'Dari Stasiun Kyoto yang megah dan futuristis, Shinkansen Nozomi meluncur ke arah timur melewati Danau Biwa dan tiba di Nagoya hanya dalam waktu sekitar 35 menit!',
        ),
    ],
    final=[
        read('東京へいくとしても京都を忘れません'),
        read('日記をもとに小説を書きます'),
        write('Tulis: "Film dibuat berdasarkan fakta."', 'じじつをもとに映画を作りました'),
        kanji_write(('しゅじんこう', '主人公'), ('だいひょう', '代表')),
    ],
    can=[
        'menyatakan pengandaian ekstrem memakai 〜としても',
        'menyebut bahan dasar atau sumber karya memakai Nをもとに',
        'membaca dan menulis kanji 主 期 代 備 財',
    ],
)
