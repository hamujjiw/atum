from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-164',
    series='Nagoya · Tahap 10 · Dragons',
    goals=[
        'menyatakan melakukan sesuatu sampai tuntas meski berat memakai V(ます)ぬく',
        'menyatakan penyangkalan tegas santai ("mana mungkin ...!") dengan V(ます)っこない',
        'mengenal kosakata ketangguhan olahraga, Inuyama, dan pengejaran',
        'membaca dan menulis 5 kanji N3: 位 破 争 村 馬',
    ],
    warmup=[
        fill('天気にかかわらず、試合はあります', 'にかかわらず', lead='Lengkapi:', hint='apa pun'),
        fill('雨にもかかわらず、ファンがたくさん来ました', 'にもかかわらず', lead='Lengkapi:', hint='meskipun'),
        fill('一位を争う試合にもかかわらず、お客さんが少ないです', '一位', lead='Lengkapi:', hint='peringkat satu'),
    ],
    vocab=[
        ('Berjuang sampai tuntas', ['nage', 'hashiri', 'tatakai', 'yari', 'tsurai', 'nuku', 'akirameru']),
        ('Inuyama dan aksi', ['inuyama', 'tabe', 'uma', 'oikakeru', 'oitsuke', 'wakari', 'masaka', 'meguru']),
    ],
    trace=['tsurai', 'inuyama'],
    spell=['uma', 'oikakeru'],
    patterns=[
        Pattern(
            'nuku',
            'V(ます)ぬく: terus berjuang melakukan sampai tuntas',
            'V(akar ます) + ぬく / ぬきました',
            examples=['彼は最後まで投げぬきました', '名古屋の道を走りぬきました'],
            body='Tempelkan *ぬく* pada akar *ます* untuk memuji kegigihan melakukan sesuatu yang berat sampai benar-benar tuntas tanpa menyerah (*投げぬきました* = melempar sampai akhir, *戦いぬきました* = bertarung sampai akhir, *走りぬきました* = berlari sampai tuntas).',
            tips=[
                'Bedakan V(ます)きる (fokus selesai/habis 100%, seperti 読み切る) dengan V(ます)ぬく (fokus perjuangan keras pantang menyerah sampai akhir).',
            ],
            exercise=[
                fill('彼は最後まで投げぬきました', '投げぬきました', hint='melempar sampai akhir'),
                order('名古屋の道を走りぬきました', ['名古屋の道を', '走り', 'ぬきました']),
                write('Tulis: "Dragons bertarung sampai akhir."', 'ドラゴンズは最後まで戦いぬきました'),
            ],
        ),
        Pattern(
            'kkonai',
            'V(ます)っこない: mana mungkin ...! (santai)',
            'V(akar ます) + っこない',
            examples=['犬山まで歩いて行けっこないよ'],
            body='Gunakan *V(ます)っこない* dalam obrolan santai saat pembicara yakin 100% bahwa sesuatu *mustahil terjadi* ("mana mungkin jalan kaki sampai Inuyama!", "mana mungkin terkejar!").',
            tips=[
                'っこない bernada sangat kasual dan emosional (versi santai dari わけがない); dalam percakapan alami biasanya tidak ditempel です dan dihindari di rapat formal.',
            ],
            exercise=[
                fill('犬山まで歩いて行けっこないよ', 'っこない', hint='mana mungkin'),
                order('犬山まで歩いて行けっこないよ', ['犬山まで', '歩いて', '行けっこないよ']),
                write('Tulis: "Mana mungkin jalan kaki sampai Inuyama."', '犬山まで歩いて行けっこないよ'),
            ],
        ),
    ],
    kanji_words={
        '位': [('一位', 'いちい', 'peringkat satu')],
        '破': [('破る', 'やぶる', 'memecahkan')],
        '争': [('争う', 'あらそう', 'bersaing, berebut')],
        '村': [('村', 'むら', 'desa')],
        '馬': [('馬', 'うま', 'kuda')],
    },
    dialog={
        'title': 'Semangat sampai akhir dan rencana ke Inuyama',
        'intro': 'Selesai pertandingan bisbol di Nagoya, Kenji dan Rina memuji semangat pemain lalu bercanda soal rencana jalan kaki ke Inuyama.',
        'lines': [
            ('Kenji', '彼は最後まで投げぬきました'),
            ('Rina', 'ほんとうにすごいと思います'),
            ('Kenji', 'ドラゴンズは最後まで戦いぬきました'),
            ('Rina', '犬山まで歩いて行けっこないよ'),
            ('Kenji', '名古屋の道を走りぬきました'),
        ],
        'questions': [
            ask('Bagaimana perjuangan tim Dragons menurut Kenji?', 'Mereka bertarung sampai akhir (最後まで戦いぬきました).'),
            ask('Kenapa Rina memakai pola 〜っこない tentang perjalanan ke Inuyama?', 'Karena menurutnya mana mungkin berjalan kaki sampai ke Inuyama (犬山まで歩いて行けっこないよ).'),
        ],
    },
    culture=[
        (
            'Kota kastil tua 犬山 (Inuyama) di utara Aichi',
            '犬山 berjarak sekitar 30 menit naik kereta Meitetsu dari Nagoya dan terkenal dengan Kastil Inuyama, salah satu dari 12 menara kastil kayu asli zaman feodal yang masih berdiri utuh di Jepang.',
        ),
        (
            'Maraton dan olahraga di Nagoya',
            'Nagoya setiap tahun menjadi tuan rumah Nagoya Women’s Marathon yang diikuti puluhan ribu pelari dari seluruh dunia yang berjuang 走りぬきました menyusuri jalanan utama kota.',
        ),
    ],
    final=[
        read('彼は最後まで投げぬきました'),
        read('犬山まで歩いて行けっこないよ'),
        write('Tulis: "Dragons bertarung sampai akhir."', 'ドラゴンズは最後まで戦いぬきました'),
        kanji_write(('いちい', '一位'), ('やぶる', '破る'), ('あらそう', '争う'), ('むら', '村'), ('うま', '馬')),
    ],
    can=[
        'menyatakan ketangguhan menyelesaikan hal berat memakai V(ます)ぬく',
        'menyatakan penyangkalan tegas dalam obrolan santai memakai V(ます)っこない',
        'membaca dan menulis kanji 位 破 争 村 馬',
    ],
)
