from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-207',
    series='Yokohama · Tahap 8 · Harapan dan sejarah',
    goals=[
        'menyatakan sesuatu terjadi tanpa pernah V memakai V(kamus)ことなく',
        'menyatakan hal yang pasti menggugah orang dengan V(ない)ずにはおかない',
        'mengenal kosakata penataan ruang, kenyamanan hidup, dan bahan kain',
        'membaca dan menulis 5 kanji N2: 衣 帽 袋 鏡 整',
    ],
    warmup=[
        fill('感動のあまり、塔のまえで言葉がでませんでした', 'のあまり', lead='Lengkapi:', hint='karena terlalu'),
        fill('鏡は部屋においたきり、つかっていません', 'たきり', lead='Lengkapi:', hint='sejak ... tak lagi'),
        fill('帽子を袋にいれたきり、わすれていました', 'たきり', lead='Lengkapi:', hint='sejak ... tak lagi'),
    ],
    vocab=[
        ('Ruang dan penataan', ['shitsunai', 'seiri', 'seiketsu', 'tana', 'hikidashi', 'tenjou', 'kurashi']),
        ('Kenyamanan dan bahan', ['kaiteki', 'kufuu', 'shizensa', 'kinu', 'nuno', 'udedokei']),
    ],
    trace=['tana', 'kinu'],
    spell=['seiri', 'kufuu'],
    patterns=[
        Pattern(
            'koto-naku',
            'V(kamus)ことなく: tanpa (pernah) ...',
            'V(kamus) + ことなく + tindakan/keadaan',
            examples=['彼は毎日やすむことなく、部屋の整理をつづけます', '努力をやめることなく、暮らしをよくしました'],
            body='Pola *ことなく* adalah ragam resmi dan tertulis dari "tanpa melakukan V". Dipakai untuk menekankan kelangsungan suatu kebiasaan tanpa henti atau keadaan yang berjalan mulus tanpa kendala berarti.',
            tips=[
                'Langsung menempel pada kata kerja bentuk kamus (やすむことなく, やめることなく, おきることなく).',
                'Lebih sering dipakai dalam tulisan, berita, atau pujian resmi; dalam obrolan santai lebih lazim *naide*.',
            ],
            exercise=[
                fill('彼は毎日やすむことなく、部屋の整理をつづけます', 'ことなく', hint='tanpa'),
                order('努力をやめることなく、暮らしをよくしました', ['努力を', 'やめる', 'ことなく、', '暮らしをよくしました']),
                write('Tulis: "Tanpa henti berusaha, kehidupan pun membaik."', '努力をやめることなく、暮らしをよくしました'),
            ],
        ),
        Pattern(
            'zu-ni-wa-okanai',
            'V(ない)ずにはおかない: pasti membuat / takkan gagal',
            'V(akar ない) + ずにはおかない / ずにはおきません',
            examples=['この室内の工夫はみる人をおどろかせずにはおきません', '装飾の自然さはお客様をよろこばせずにはおきません'],
            body='Gunakan *ずにはおかない* untuk menegaskan bahwa daya tarik atau kekuatan sesuatu pasti membuat orang lain tergerak, kagum, atau bereaksi. Sering memakai kata kerja kausatif ("membuat orang terkejut atau senang").',
            tips=[
                'Gabungan dua sangkalan (*zu* dan *okanai*) justru menghasilkan arti positif yang sangat tegas: "pasti ...".',
                'Perhatikan bentuk kata kerja kausatif di depannya: おどろかせずにはおきません dan よろこばせずにはおきません.',
            ],
            exercise=[
                fill('この室内の工夫はみる人をおどろかせずにはおきません', 'ずにはおきません', hint='pasti membuat'),
                order('装飾の自然さはお客様をよろこばせずにはおきません', ['装飾の自然さは', 'お客様を', 'よろこばせ', 'ずにはおきません']),
                write('Tulis: "Kealamian dekorasi pasti membuat tamu senang."', '装飾の自然さはお客様をよろこばせずにはおきません'),
            ],
        ),
    ],
    kanji_words={
        '衣': [('衣服', 'いふく', 'pakaian')],
        '帽': [('帽子', 'ぼうし', 'topi')],
        '袋': [('袋', 'ふくろ', 'kantong')],
        '鏡': [('鏡', 'かがみ', 'cermin')],
        '整': [('整理', 'せいり', 'perapian, penataan')],
    },
    dialog={
        'title': 'Menata rumah bergaya Yamate',
        'intro': 'Usai berkeliling rumah bergaya Barat di bukit Yamate, Rina dan Tanaka membahas penataan ruang yang bersih, kiat kreatif, dan kenyamanan tinggal.',
        'lines': [
            ('Rina', 'この室内の工夫はみる人をおどろかせずにはおきません'),
            ('Tanaka', '装飾の自然さはお客様をよろこばせずにはおきません'),
            ('Rina', '彼は毎日やすむことなく、部屋の整理をつづけます'),
            ('Tanaka', '室内はせいけつで、問題がおきることなく安心してくらせます'),
            ('Rina', '努力をやめることなく、暮らしをよくしました'),
        ],
        'questions': [
            ask('Apa kesan Rina terhadap kiat penataan ruang tersebut?', 'Pasti membuat orang yang melihatnya takjub.'),
            ask('Bagaimana cara hidup di dalam ruangan yang bersih menurut Tanaka?', 'Bisa tinggal dengan tenang tanpa terjadi masalah.'),
        ],
    },
    culture=[
        (
            'Rumah-rumah Barat bersejarah di Yamate',
            'Kawasan bukit Yamate dulu menjadi permukiman warga asing era Meiji dan Taisho. Beberapa rumah seperti Ehrismann Residence dan Berrick Hall kini dibuka gratis untuk melihat gaya 装飾 dan tata ruang klasik.',
        ),
        (
            'Museum Sutra Yokohama dan syal lokal',
            'Sejak era ekspor sutra, Yokohama terkenal dengan kerajinan tekstil dan syal sutra bermotif halus. Di Yokohama Silk Museum dekat Yamashita, pengunjung dapat mengenal sejarah 衣服 dan kain sutra.',
        ),
    ],
    final=[
        read('彼は毎日やすむことなく、部屋の整理をつづけます'),
        read('この室内の工夫はみる人をおどろかせずにはおきません'),
        write('Tulis: "Tanpa henti berusaha, kehidupan pun membaik."', '努力をやめることなく、暮らしをよくしました'),
        kanji_write(('いふく', '衣服'), ('ぼうし', '帽子'), ('ふくろ', '袋'), ('かがみ', '鏡'), ('せいり', '整理')),
    ],
    can=[
        'menyatakan tindakan tanpa pernah mengalami sesuatu memakai V(kamus)ことなく',
        'menegaskan sesuatu pasti menggugah orang lain memakai V(ない)ずにはおかない',
        'membaca dan menulis kanji 衣 帽 袋 鏡 整',
    ],
)
