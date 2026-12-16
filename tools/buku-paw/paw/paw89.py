from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-89',
    series='Kobe · Tahap 9 · Kerja bakti',
    goals=[
        'mengenali bentuk perintah tegas (逃げろ, 止まれ, 守れ, 行け) pada rambu jalan dan seruan darurat',
        'menyatakan hal yang terpaksa dilakukan karena disuruh orang lain memakai kausatif-pasif Vさせられました',
        'mengenal kosakata kerja bakti lingkungan (さぎょう, くさとり, ぐんて)',
        'membaca dan menulis 4 kanji: 地 洗 起 忙',
    ],
    warmup=[
        fill('じしんの場合はつくえの下に入ってください', '場合は', lead='Lengkapi:', hint='kalau terjadi'),
        fill('水をじゅんびする必要があります', '必要があります', lead='Lengkapi:', hint='perlu'),
        order('危険な所に入ってはいけません', ['危険', 'な', '所', 'に', '入って', 'はいけません']),
    ],
    vocab=[
        ('Bentuk perintah darurat', ['nigero', 'mamore', 'ike']),
        ('Kerja bakti dan kausatif-pasif', ['sagyou', 'kusatori', 'gunte', 'saseraremashita', 'arawaseraremashita', 'motaseraremashita']),
    ],
    trace=['sagyou', 'gunte'],
    spell=['kusatori', 'nigero', 'mamore'],
    patterns=[
        Pattern(
            'meireikei',
            'Bentuk perintah (逃げろ・止まれ): seruan darurat dan rambu',
            'golongan I: bunyi u → e (止まる → 止まれ, 行く → 行け) · golongan II: る → ろ (逃げる → 逃げろ)',
            examples=[
                '早く逃げろ',
                '高い所へ逃げろ',
                'ここに止まれとかいてあります',
            ],
            body='Bentuk perintah (*meireikei* / perintah langsung) terdengar sangat keras sehingga *tidak '
                 'dipakai untuk meminta tolong biasa*. Namun bentuk ini wajib kamu kenali karena muncul di *rambu lalu '
                 'lintas* (*止まれ*), *seruan darurat saat gempa/tsunami* (*早く逃げろ*, *高い所へ逃げろ*, *あたまを守れ*), '
                 'dan sorakan olahraga.',
            tips=[
                'Jangan pernah memakai bentuk perintah seperti 逃げろ atau 行け saat berbicara sopan kepada orang lain; gunakan 〜てください.',
                'Perhatikan polanya: golongan I ubah bunyi u ke e (止まれ, 守れ, 行け); golongan II ganti る menjadi ろ (逃げろ).',
            ],
            exercise=[
                fill('ここに止まれとかいてあります', '止まれ', hint='berhenti!'),
                order('あたまを守れ', ['あたま', 'を', '守れ']),
                write('Tulis seruan latihan darurat: "Pergi ke tempat evakuasi!"', 'ひなんばしょへ行け'),
            ],
        ),
        Pattern(
            'saserareru',
            'V(させ)られました: terpaksa melakukan karena disuruh',
            'V(kausatif-pasif)られました ("disuruh / terpaksa melakukan ...")',
            examples=[
                '土曜日の朝、くさとりをさせられました',
                '道のそうじをさせられました',
            ],
            body='Gabungan kausatif + pasif (*させられました*) menyatakan bahwa kamu *disuruh* melakukan sesuatu dan '
                 'merasa *terpaksa atau agak berat* melakukannya (*くさとりをさせられました*, *そうじをさせられました*, '
                 '*窓を洗わせられました*). Untuk する, bentuknya *させられました*; untuk golongan I seperti 洗う, menjadi *洗わせられました*.',
            tips=[
                'Bandingkan sudut pandangnya: 店長はスタッフに店をそうじさせます ("menyuruh staf") vs 道のそうじをさせられました ("saya disuruh bersih-bersih").',
                'Karena membawa nuansa "terpaksa / repot", jangan dipakai bila kamu sebenarnya senang hati membantu.',
            ],
            exercise=[
                fill('道のそうじをさせられました', 'させられました', hint='disuruh melakukan'),
                order('窓を洗わせられました', ['窓', 'を', '洗わせられました']),
                write('Tulis: "Sabtu pagi saya disuruh mencabut rumput."', '土曜日の朝、くさとりをさせられました'),
            ],
        ),
    ],
    kanji_words={
        '地': [('地しん', 'じしん', 'gempa bumi')],
        '洗': [('洗う', 'あらう', 'mencuci'), ('洗ってから', 'あらってから', 'setelah mencuci')],
        '起': [('起きる', 'おきる', 'bangun'), ('起きます', 'おきます', 'bangun (sopan)')],
        '忙': [('忙しい', 'いそがしい', 'sibuk')],
    },
    dialog={
        'title': 'Dari latihan darurat ke kerja bakti pagi',
        'intro': 'Rina dan Tanaka menceritakan seruan saat latihan darurat serta pengalaman kerja bakti Sabtu pagi.',
        'lines': [
            ('Petugas', '早く逃げろ'),
            ('Petugas', '高い所へ逃げろ'),
            ('Rina', 'ここに止まれとかいてあります'),
            ('Tanaka', '土曜日の朝、くさとりをさせられました'),
            ('Rina', '道のそうじをさせられました'),
        ],
        'questions': [
            ask('Apa dua seruan darurat yang diteriakkan petugas saat latihan?', 'Cepat lari (早く逃げろ) dan lari ke tempat yang tinggi (高い所へ逃げろ).'),
            ask('Tulisan rambu apa yang dilihat Rina?', '止まれ ("Berhenti!").'),
            ask('Pekerjaan apa yang terpaksa dilakukan Tanaka dan Rina pada Sabtu pagi?', 'Tanaka disuruh mencabut rumput (くさとり) dan Rina disuruh membersihkan jalan (道のそうじ).'),
        ],
    },
    culture=[
        (
            'Rambu segitiga merah 止まれ di jalan Jepang',
            'Di hampir setiap persimpangan kecil di permukiman Jepang terdapat rambu segitiga merah bertuliskan 止まれ '
            '("Berhenti total"). Aturan ini berlaku bagi mobil maupun 自転車 (sepeda) demi keselamatan pejalan kaki.',
        ),
        (
            'Kerja bakti warga dengan ぐんて',
            'Permukiman di Jepang rutin mengadakan kerja bakti pagi bersama (さぎょう) seperti くさとり (mencabut rumput) '
            'dan membersihkan selokan. Warga biasanya datang memakai ぐんて (sarung tangan katun putih kerja).',
        ),
    ],
    final=[
        read('ここに止まれとかいてあります'),
        read('土曜日の朝、くさとりをさせられました'),
        write('Tulis: "Saya disuruh mencuci jendela."', '窓を洗わせられました'),
        kanji_write(('あらう', '洗う'), ('おきる', '起きる'), ('いそがしい', '忙しい')),
    ],
    can=[
        'mengenali bentuk perintah tegas (逃げろ, 止まれ, 守れ, 行け) pada rambu dan situasi darurat',
        'menceritakan hal yang terpaksa dilakukan karena disuruh dengan kausatif-pasif Vさせられました',
        'membaca dan menulis kanji 地 洗 起 忙',
    ],
)
