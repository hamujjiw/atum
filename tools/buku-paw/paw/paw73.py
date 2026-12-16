from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-73',
    series='Kobe · Tahap 1 · Mulai tinggal di Kobe',
    goals=[
        'menyatakan keputusan yang kamu ambil sendiri memakai V(kamus)ことにしました',
        'menyatakan keputusan yang datang dari luar memakai V(kamus)ことになりました',
        'mengenal kosakata menyewa apartemen di Kobe (ふどうさんや, やちん, しききん, 大家さん)',
        'membaca dan menulis 4 kanji tempat tinggal: 住 家 部 屋',
    ],
    warmup=[
        fill('岡山へ先月来たばかりです', 'ばかり', lead='Lengkapi:', hint='baru saja'),
        fill('ホームで待っている間に、きびだんごを買っておきました', '間に', lead='Lengkapi:', hint='selama menunggu'),
        order('お客様との会話は始まったばかりです', ['お客様', 'との', '会話', 'は', '始まった', 'ばかり', 'です']),
    ],
    vocab=[
        ('Pindah dan mencari tempat tinggal', ['hikkosu-v', 'tenkin', 'shinkyo', 'hitorigurashi', 'fudousanya', 'madori']),
        ('Sewa dan keputusan', ['yachin', 'shikikin', 'ooya', 'keiyaku-suru', 'kotonishimashita', 'kotoninarimashita']),
    ],
    trace=['shinkyo', 'yachin'],
    spell=['madori', 'shikikin', 'tenkin'],
    patterns=[
        Pattern(
            'koto-ni-suru',
            'V(kamus)ことにする: keputusan yang diambil sendiri',
            'V(kamus) / V(ない) + ことにしました ("saya memutuskan untuk ...")',
            examples=[
                '駅から近いしんきょに住むことにしました',
            ],
            body='Saat kamu sendiri yang menentukan pilihan, misalnya memilih apartemen baru atau memulai sesuatu, '
                 'gunakan *V(kamus)ことにしました* (*住むことにしました*, *ひっこす* + *ことにしました*). Kata kerja '
                 'di depannya memakai bentuk kamus (atau bentuk ない bila memutuskan *tidak* melakukan sesuatu).',
            tips=[
                'ことにする selalu menunjukkan kemauan dan keputusan pembicara sendiri (bukan diputuskan kantor atau aturan).',
                'Jangan memakai bentuk ます sebelum ことにしました: 住むことにしました, bukan ✗{住みますことにしました}.',
            ],
            exercise=[
                fill('駅から近いしんきょに住むことにしました', 'ことにしました', hint='memutuskan untuk'),
                order('駅から近いしんきょに住むことにしました', ['駅', 'から', '近い', 'しんきょ', 'に', '住む', 'ことにしました']),
                write('Tulis: "Saya memutuskan tinggal di rumah baru yang dekat dari stasiun."', '駅から近いしんきょに住むことにしました'),
            ],
        ),
        Pattern(
            'koto-ni-naru',
            'V(kamus)ことになる: hal yang diputuskan dari luar',
            'V(kamus) / V(ない) + ことになりました ("sudah diputuskan bahwa ...")',
            examples=[
                '大家さんとけいやくすることになりました',
            ],
            body='Kebalikan dari ことにしました, pola *V(kamus)ことになりました* dipakai saat keputusan datang dari '
                 '*luar dirimu*, misalnya aturan kantor (*てんきん*), kesepakatan dengan pemilik rumah (*大家さん*), '
                 'atau hasil pembicaraan bersama (*大家さんとけいやくすることになりました*).',
            tips=[
                'Bedakan nuansanya: ことにしました ("aku yang memutuskan") vs ことになりました ("sudah diputuskan / jadinya begitu").',
                'Orang Jepang sering memilih ことになりました meski ikut memutuskan agar terdengar lebih rendah hati dan lembut.',
            ],
            exercise=[
                fill('大家さんとけいやくすることになりました', 'ことになりました', hint='sudah diputuskan'),
                order('大家さんとけいやくすることになりました', ['大家さん', 'と', 'けいやくする', 'ことになりました']),
                write('Tulis: "Diputuskan saya kontrak dengan pemilik rumah."', '大家さんとけいやくすることになりました'),
            ],
        ),
    ],
    kanji_words={
        '住': [('住む', 'すむ', 'tinggal'), ('住んでいます', 'すんでいます', 'tinggal (keadaan)')],
        '家': [('家', 'いえ', 'rumah'), ('大家さん', 'おおやさん', 'pemilik rumah sewa')],
        '部': [('部屋', 'へや', 'kamar')],
        '屋': [('部屋', 'へや', 'kamar'), ('八百屋', 'やおや', 'toko sayur')],
    },
    dialog={
        'title': 'Mulai hidup baru di apartemen Kobe',
        'intro': 'Rina mengabari Tanaka bahwa ia pindah tugas ke Kobe dan kontrak apartemen barunya sudah ditetapkan.',
        'lines': [
            ('Tanaka', 'どこへ行くんですか'),
            ('Rina', 'てんきんで神戸へひっこすことになりました'),
            ('Tanaka', 'そうなんですか'),
            ('Rina', '駅から近いしんきょに住むことにしました'),
            ('Rina', '大家さんとけいやくすることになりました'),
            ('Tanaka', 'お別れはさびしいですが、また会いましょう'),
        ],
        'questions': [
            ask('Mengapa Rina pindah ke Kobe, dan di mana lokasi rumah barunya?', 'Karena pindah tugas (てんきん); rumah barunya dekat dari stasiun (駅から近いしんきょ).'),
            ask('Apa perbedaan alasan Rina memakai ことにしました di baris keempat dan ことになりました di baris kelima?', 'Tinggal dekat stasiun adalah keputusannya sendiri (ことにしました), sedangkan kontrak dengan pemilik rumah merupakan kesepakatan bersama (ことになりました).'),
        ],
    },
    culture=[
        (
            'Menyewa apartemen lewat ふどうさんや di Jepang',
            'Saat mulai ひとりぐらし (hidup sendiri) di kota seperti Kobe, penyewa mengunjungi ふどうさんや (agen '
            'properti) untuk melihat まどり (denah ruangan seperti 1K atau 1LDK), menanyakan やちん (sewa bulanan), '
            'serta biaya awal seperti しききん (uang jaminan).',
        ),
        (
            'Tinggal di kota pelabuhan Kobe',
            'Kobe terbentang ramping di antara Gunung Rokko di utara dan laut di selatan. Karena jalur kereta membentang '
            'sejajar pantai, mencari rumah yang dekat dari stasiun (駅から近い) sangat memudahkan aktivitas harian.',
        ),
    ],
    final=[
        read('駅から近いしんきょに住むことにしました'),
        read('大家さんとけいやくすることになりました'),
        write('Tulis: "Saya memutuskan tinggal di rumah baru yang dekat dari stasiun."', '駅から近いしんきょに住むことにしました'),
        kanji_write(('すむ', '住む'), ('いえ', '家'), ('へや', '部屋'), ('おおやさん', '大家さん')),
    ],
    can=[
        'membedakan keputusan sendiri (ことにしました) dan keputusan dari luar (ことになりました)',
        'memahami kosakata dasar menyewa apartemen di Jepang',
        'membaca dan menulis kanji 住 家 部 屋',
    ],
)
