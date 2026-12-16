from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-61',
    series='Okayama · Tahap 7 · Oleh-oleh dan kabar',
    goals=[
        'menyatakan kesan dari tampilan luar ("kelihatannya ...") dengan 〜そうです',
        'menyatakan keadaan berlebih ("terlalu ...") memakai 〜すぎます',
        'mengenal oleh-oleh khas Okayama seperti マスカット, びぜんやき, dan ジーンズ',
        'membaca dan menulis 4 kanji belanja: 重 軽 甘 買',
    ],
    warmup=[
        fill('かんじが読めるようになりました', 'ようになりました', lead='Lengkapi:', hint='sekarang sudah bisa'),
        fill('くらしきの旅行のために、貯金しています', 'のために', lead='Lengkapi:', hint='demi perjalanan'),
        fill('このアプリはかんじを習うのに便利です', 'のに', lead='Lengkapi:', hint='untuk belajar'),
    ],
    vocab=[
        ('Oleh-oleh dan belanja', ['masukatto', 'jamu', 'zerii', 'bizenyaki', 'jiinzu', 'shinamono', 'saizu', 'erabu-v']),
        ('Tekstur dan kesan 〜そう', ['yawarakai-a', 'katai-a', 'pittari', 'amasou', 'oishisou', 'yosasou', 'omosasou', 'karusou']),
        ('Berlebihan (〜すぎます)', ['takasugimasu', 'omosugimasu', 'amasugimasu', 'ookisugimasu', 'tabesugimashita']),
    ],
    trace=[],
    spell=[],
    patterns=[
        Pattern(
            'sou-mitame',
            '〜そうです (kelihatannya): menyampaikan kesan dari tampilan',
            'pangkal kata sifat い (buang い) / kata sifat な + そうです · いい → よさそうです',
            examples=[
                'この桃は甘そうです',
                'びぜんやきのデザインがよさそうです',
                'そのはこは重そうです',
            ],
            body='Untuk menebak rasa atau ciri benda dari tampilannya ("kelihatannya manis / berat / bagus"), buang '
                 'akhiran *い* pada kata sifat い lalu tempelkan *そうです* (*甘い → 甘そうです*, *重い → 重そうです*, '
                 '*軽い → 軽そうです*). Pengecualian penting: *いい* berubah menjadi *よさそうです*.',
            tips=[
                'Jangan menyisakan い sebelum そうです untuk makna "kelihatannya": 甘そうです, bukan ✗{甘いそうです}; pengecualian いい → よさそうです.',
            ],
            exercise=[
                fill('この桃は甘そうです', '甘そう', hint='kelihatannya manis'),
                fill('びぜんやきのデザインがよさそうです', 'よさそう', hint='kelihatannya bagus'),
                write('Tulis: "Kantong ini kelihatannya ringan."', 'このふくろは軽そうです'),
            ],
        ),
        Pattern(
            'sugimasu',
            '〜すぎます: menyatakan sesuatu yang "terlalu ..."',
            'pangkal kata sifat い / な / pangkal Vます + すぎます',
            examples=[
                'きびだんごを食べすぎました',
                'スーツケースは重すぎます',
            ],
            body='Tambahkan *すぎます* pada pangkal kata sifat (*重い → 重すぎます*, *甘い → 甘すぎます*, *大きい → 大きすぎます*) '
                 'atau pangkal kata kerja ます (*食べます → 食べすぎました*) untuk bilang sesuatu melewati batas wajar '
                 '("terlalu berat", "terlalu banyak makan").',
            tips=[
                'Buang い pada kata sifat い sebelum すぎます (重すぎます, bukan ✗{重いすぎます}); tambahkan ちょっと agar keluhan terdengar lembut.',
            ],
            exercise=[
                fill('スーツケースは重すぎます', '重すぎます', hint='terlalu berat'),
                fill('このジーンズはサイズが大きすぎます', '大きすぎます', hint='terlalu besar'),
                order('このゼリーはちょっと甘すぎます', ['この', 'ゼリー', 'は', 'ちょっと', '甘すぎます']),
            ],
        ),
    ],
    kanji_words={
        '重': [('重い', 'おもい', 'berat'), ('重そう', 'おもそう', 'kelihatannya berat')],
        '軽': [('軽い', 'かるい', 'ringan'), ('軽そう', 'かるそう', 'kelihatannya ringan')],
        '甘': [('甘い', 'あまい', 'manis'), ('甘そう', 'あまそう', 'kelihatannya manis')],
        '買': [('買います', 'かいます', 'membeli (sopan)'), ('買いましょうか', 'かいましょうか', 'beli, yuk?')],
    },
    dialog={
        'title': 'Memilih oleh-oleh khas Okayama',
        'intro': 'Rina dan Tanaka berkeliling toko oleh-oleh di Stasiun Okayama untuk memilih buah dan kerajinan lokal.',
        'lines': [
            ('Rina', 'この桃は甘そうです'),
            ('Tanaka', 'きびだんごはやわらかいし、甘そうです'),
            ('Rina', 'びぜんやきのデザインがよさそうです'),
            ('Rina', 'スーツケースは重すぎます'),
            ('Tanaka', 'きびだんごを食べすぎました'),
        ],
        'questions': [
            ask('Apa kesan Rina saat melihat buah persik dan keramik Bizen?', 'Persiknya kelihatannya manis (甘そうです) dan desain keramik Bizen kelihatannya bagus (よさそうです).'),
            ask('Apa keluhan Rina tentang kopernya dan apa yang diakui Tanaka?', 'Koper Rina terlalu berat (重すぎます), dan Tanaka terlalu banyak makan kibidango (食べすぎました).'),
        ],
    },
    culture=[
        (
            'びぜんやき, keramik legendaris Okayama',
            'びぜんやき (keramik Bizen) berasal dari Kota Bizen di Prefektur Okayama dan termasuk enam tungku keramik '
            'tertua di Jepang. Keramik ini dibakar tanpa glasir sehingga corak cokelat kemerahannya terbentuk alami dari api dan abu kayu.',
        ),
        (
            'Denim Kojima dan anggur マスカット',
            'Kawasan Kojima di Kurashiki (Okayama) dikenal sebagai pusat kelahiran ジーンズ (denim) berkualitas tinggi '
            'di Jepang, sementara anggur マスカット dan persik putih menjadi buah unggulan kebanggaan warga setempat.',
        ),
    ],
    final=[
        read('この桃は甘そうです'),
        read('スーツケースは重すぎます'),
        write('Tulis: "Kotak itu kelihatannya berat."', 'そのはこは重そうです'),
        kanji_write(('おもい', '重い'), ('かるい', '軽い'), ('あまい', '甘い'), ('かいます', '買います')),
    ],
    can=[
        'menyampaikan kesan dari tampilan luar dengan 〜そうです dan よさそうです',
        'menyatakan keadaan yang berlebihan memakai 〜すぎます',
        'membaca dan menulis kanji 重 軽 甘 買',
    ],
)
