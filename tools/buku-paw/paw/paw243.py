from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-243',
    series='Sendai · Tahap 2 · Sake & Gyutan',
    goals=[
        'menyatakan sesuatu dilakukan tanpa menyertakan unsur N memakai Nぬきで',
        'mengungkapkan keadaan yang bertahan sejak dulu atau cara lama memakai Nながらに',
        'mengenal kosakata gudang sake, pematangan, tepung, dan bumbu fermentasi',
        'membaca dan menulis 5 kanji N2: 蔵 瓶 酢 粉 糖',
    ],
    warmup=[
        fill('仙台は寒いですが、青葉山にいたっては雪がのこります', 'にいたっては', lead='Lengkapi:', hint='apalagi'),
        fill('仙台への引っ越しをきに、酒蔵をたずねました', 'をきに', lead='Lengkapi:', hint='sejak / berawal dari'),
        fill('卒業をきに、みやぎで酒蔵の仕事をはじめました', 'をきに', lead='Lengkapi:', hint='berawal dari'),
    ],
    vocab=[
        ('Sake dan pematangan', ['kura', 'jizake', 'kamosu', 'jukusei', 'shinshu', 'shikomi']),
        ('Bumbu dan tepung', ['komeko', 'komezu', 'komugiko', 'miso', 'shouyu', 'amazake']),
    ],
    trace=['jizake', 'komeko'],
    spell=['shinshu', 'amazake'],
    patterns=[
        Pattern(
            'nuki-de',
            'Nぬきで: tanpa menyertakan N',
            'N + ぬきで / ぬきでは / ぬきでも',
            examples=['この魚の料理は酢ぬきでつくります', '地酒の製造はじゅくせいぬきではできません'],
            body='Pola *ぬきで* berarti *"tanpa N"*, yakni sengaja melewatkan bahan, langkah, atau unsur yang biasanya selalu ada. Kamu juga bisa menambahkan partikel menjadi *ぬきでは* ("tanpa N, tidak bisa ...") atau *ぬきでも* ("walau tanpa N").',
            tips=[
                'ぬきで sangat praktis saat memesan makanan atau menjelaskan proses ("tanpa cuka", "tanpa gula").',
                'Saat diikuti kalimat negatif seperti できません, bentuk yang wajar dipakai adalah ぬきでは.',
            ],
            exercise=[
                fill('この魚の料理は酢ぬきでつくります', 'ぬきで', hint='tanpa'),
                order('地酒の製造はじゅくせいぬきではできません', ['地酒の', '製造は', 'じゅくせいぬきでは', 'できません']),
                write('Tulis: "Pembuatan sake lokal tak bisa tanpa pematangan."', '地酒の製造はじゅくせいぬきではできません'),
            ],
        ),
        Pattern(
            'nagara-ni',
            'Nながらに: tetap seperti sejak N',
            'N + ながらに + kata kerja / sifat yang bertahan',
            examples=['この蔵では昔ながらに新酒をつくります', 'みやぎでは昔ながらにみそをつくりつづけています'],
            body='Pola *ながらに* menempel pada kata benda untuk menunjukkan suatu keadaan atau cara yang *tetap bertahan seperti sejak dahulu* tanpa berubah. Ungkapan yang paling sering kamu temui adalah *昔ながらに* ("dengan cara lama seperti dulu").',
            tips=[
                'Jangan tertukar dengan ながら ("sambil"); ながらに di sini menempel pada kata benda untuk menegaskan sifat yang bertahan.',
                'Untuk menerangkan kata benda di belakangnya, bentuk 昔ながらに kerap dipakai dalam kalimat tentang tradisi kuliner dan kriya.',
            ],
            exercise=[
                fill('この蔵では昔ながらに新酒をつくります', 'ながらに', hint='seperti sejak dulu'),
                order('みやぎでは昔ながらにみそをつくりつづけています', ['みやぎでは', '昔ながらに', 'みそを', 'つくりつづけています']),
                write('Tulis: "Di Miyagi, miso terus dibuat dengan cara lama."', 'みやぎでは昔ながらにみそをつくりつづけています'),
            ],
        ),
    ],
    kanji_words={
        '蔵': [('蔵', 'くら', 'gudang tradisional')],
        '瓶': [('瓶', 'びん', 'botol kaca')],
        '酢': [('酢', 'す', 'cuka')],
        '粉': [('粉', 'こな', 'tepung, bubuk')],
        '糖': [('糖分', 'とうぶん', 'kadar gula')],
    },
    dialog={
        'title': 'Rahasia gudang sake dan bumbu Miyagi',
        'intro': 'Di dalam gudang fermentasi tua di Miyagi, Tanaka menjelaskan proses pembuatan sake baru serta miso dan kecap asin tradisional kepada Rina.',
        'lines': [
            ('Tanaka', 'この蔵では昔ながらに新酒をつくります'),
            ('Rina', '地酒の製造はじゅくせいぬきではできません'),
            ('Tanaka', 'みやぎでは昔ながらにみそをつくりつづけています'),
            ('Rina', 'この店では昔ながらにしょうゆをうっています'),
            ('Tanaka', '米粉のお菓子は糖分ぬきでもおいしいです'),
        ],
        'questions': [
            ask('Apa yang tidak boleh dilewatkan dalam pembuatan sake lokal?', 'Tahap pematangan (地酒の製造はじゅくせいぬきではできません).'),
            ask('Bagaimana cara pembuatan sake baru, miso, dan kecap asin di tempat tersebut?', 'Semuanya dibuat dan dijual dengan cara tradisional seperti dahulu (昔ながらに).'),
        ],
    },
    culture=[
        (
            'Jizake dan bola cedar tanda panen baru',
            'Setiap musim dingin saat *shinshu* (sake panen baru) selesai diperas, pabrik *jizake* di Tohoku menggantung bola daun cedar hijau bernama *sugidama* di depan pintu. Warnanya yang perlahan kecokelatan menandai proses pematangan.',
        ),
        (
            'Sendai miso dan kehangatan amazake',
            'Sendai dikenal dengan *Sendai miso* berwarna merah tua yang gurih dan difermentasi lama. Selain itu, ada *amazake*, minuman beras manis tradisional berbasis *koji* yang bebas alkohol dan nikmat diminum hangat saat cuaca dingin.',
        ),
    ],
    final=[
        read('この魚の料理は酢ぬきでつくります'),
        read('この蔵では昔ながらに新酒をつくります'),
        write('Tulis: "Kue tepung beras ini enak walau tanpa gula."', '米粉のお菓子は糖分ぬきでもおいしいです'),
        kanji_write(('くら', '蔵'), ('びん', '瓶'), ('す', '酢'), ('こな', '粉'), ('とうぶん', '糖分')),
    ],
    can=[
        'menyatakan sesuatu dilakukan tanpa unsur tertentu memakai Nぬきで',
        'mengungkapkan tradisi yang bertahan seperti dulu memakai Nながらに',
        'membaca dan menulis kanji 蔵 瓶 酢 粉 糖',
    ],
)
