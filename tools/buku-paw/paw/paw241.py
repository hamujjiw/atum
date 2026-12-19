from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-241',
    series='Sendai · Tahap 1 · Tiba di Sendai',
    goals=[
        'menyatakan sifat hakiki atau kebenaran umum tentang sesuatu memakai Nというものは',
        'mengungkapkan arti "meskipun N" dalam nada tegas atau resmi memakai Nといえども',
        'mengenal kosakata kedatangan di Sendai, pohon cedar, doa, dan pendirian usaha',
        'membaca dan menulis 5 kanji N2: 仙 杉 祈 尊 周',
    ],
    warmup=[
        fill('長い研究のけっか、理論が完成するにいたりました', 'にいたりました', lead='Lengkapi:', hint='berujung pada'),
        fill('毎日の勉強により、卒業と修了にいたりました', 'にいたりました', lead='Lengkapi:', hint='mencapai tahap'),
        fill('卒業となると、きぼうと心配がどちらもあります', 'となると', lead='Lengkapi:', hint='begitu tiba saat'),
    ],
    vocab=[
        ('Sendai dan alam', ['sendai', 'tohoku', 'aoba', 'sugi', 'suginamiki', 'isshuu']),
        ('Doa dan usaha', ['inoru', 'inori', 'toutoi', 'sougyou', 'seizou', 'hokoru']),
    ],
    trace=['sendai', 'inoru'],
    spell=['aoba', 'isshuu'],
    patterns=[
        Pattern(
            'to-iu-mono-wa',
            'Nというものは: yang namanya N itu ...',
            'N + というものは + kebenaran umum / sifat hakiki',
            examples=['伝統というものは長い時間をかけてまもるものです', '創業というものは努力と工夫からうまれます'],
            body='Pola *というものは* mengangkat suatu *kata benda* lalu menjelaskan sifat hakiki atau kebenaran umum yang berlaku luas. Nadanya reflektif, cocok untuk membicarakan tradisi, usaha, atau nilai hidup, dan sering ditutup dengan *ものです*.',
            tips=[
                'Berbeda dari topik biasa, というものは menonjolkan definisi atau hakikat umum ("yang namanya tradisi ...").',
                'Pola ini dipakai untuk konsep umum seperti 伝統 atau 創業, bukan untuk menunjuk satu benda konkret tertentu.',
            ],
            exercise=[
                fill('伝統というものは長い時間をかけてまもるものです', 'というものは', hint='yang namanya'),
                order('創業というものは努力と工夫からうまれます', ['創業', 'というものは', '努力と工夫', 'からうまれます']),
                write('Tulis: "Yang namanya pendirian usaha lahir dari upaya."', '創業というものは努力と工夫からうまれます'),
            ],
        ),
        Pattern(
            'to-ie-domo',
            'Nといえども: meskipun / sekalipun N',
            'N + といえども + kenyataan yang tidak dikecualikan',
            examples=['東北といえども、夏の昼は暑いです', '春といえども、仙台の朝は寒いです'],
            body='Pola *といえども* menyatakan *"meskipun N"* atau *"sekalipun N"* dalam nada tegas dan agak resmi. Kalimat ini menegaskan bahwa sifat atau aturan tertentu tetap berlaku tanpa pengecualian bagi N, termasuk bagi tempat atau profesi khusus.',
            tips=[
                'Nuansanya lebih tegas dan resmi daripada bentuk biasa; sering dipakai dalam pidato, tulisan, atau pengamatan umum.',
                'Setelah koma, munculkan fakta yang sedikit mengejutkan dari citra N, seperti 東北 yang tetap panas saat siang musim panas.',
            ],
            exercise=[
                fill('東北といえども、夏の昼は暑いです', 'といえども', hint='meskipun'),
                order('春といえども、仙台の朝は寒いです', ['春', 'といえども、', '仙台の朝は', '寒いです']),
                write('Tulis: "Walau sudah musim semi, pagi di Sendai tetap dingin."', '春といえども、仙台の朝は寒いです'),
            ],
        ),
    ],
    kanji_words={
        '仙': [('仙台', 'せんだい', 'Sendai')],
        '杉': [('杉', 'すぎ', 'pohon cedar Jepang')],
        '祈': [('祈る', 'いのる', 'berdoa, memohon')],
        '尊': [('尊い', 'とうとい', 'mulia, sangat berharga')],
        '周': [('一周', 'いっしゅう', 'satu putaran penuh')],
    },
    dialog={
        'title': 'Langkah pertama di Kota Sendai',
        'intro': 'Baru tiba di Sendai untuk memulai perjalanan kota terakhir N2, Rina berbincang dengan Tanaka tentang tradisi, pepohonan cedar tua, dan iklim wilayah Tohoku.',
        'lines': [
            ('Rina', '伝統というものは長い時間をかけてまもるものです'),
            ('Tanaka', '創業というものは努力と工夫からうまれます'),
            ('Rina', '古い杉というものは静かな力をもっています'),
            ('Tanaka', '東北といえども、夏の昼は暑いです'),
            ('Rina', '職人といえども、毎日のれんしゅうが大切です'),
        ],
        'questions': [
            ask('Bagaimana Rina dan Tanaka menggambarkan tradisi dan pendirian usaha?', 'Tradisi dijaga dalam waktu lama, sedangkan pendirian usaha lahir dari upaya dan kreativitas (伝統というものは長い時間をかけてまもるものです).'),
            ask('Apa yang tetap penting dilakukan meskipun seseorang sudah menjadi perajin?', 'Latihan setiap hari tetap penting (職人といえども、毎日のれんしゅうが大切です).'),
        ],
    },
    culture=[
        (
            'Sendai, Mori no Miyako (Kota Pepohonan)',
            'Sendai adalah ibu kota Prefektur Miyagi sekaligus kota terbesar di Tohoku. Julukannya *Mori no Miyako* lahir dari jalan lebar seperti Aoba-dori dan Jozenji-dori yang dipayungi deretan pohon zelkova dan cedar tua.',
        ),
        (
            'Deretan pohon cedar dan doa di Tohoku',
            'Di sekitar kuil tua wilayah Tohoku, kamu akan sering menjumpai *suginamiki* atau deretan pohon cedar tinggi berusia ratusan tahun. Jalur teduh ini menjadi tempat warga berjalan tenang sambil memanjatkan doa keselamatan.',
        ),
    ],
    final=[
        read('伝統というものは長い時間をかけてまもるものです'),
        read('東北といえども、夏の昼は暑いです'),
        write('Tulis: "Sekalipun perajin, latihan tiap hari tetap penting."', '職人といえども、毎日のれんしゅうが大切です'),
        kanji_write(('せんだい', '仙台'), ('すぎ', '杉'), ('いのる', '祈る'), ('とうとい', '尊い'), ('いっしゅう', '一周')),
    ],
    can=[
        'menyatakan sifat hakiki suatu hal memakai Nというものは',
        'mengungkapkan arti "meskipun N" secara tegas memakai Nといえども',
        'membaca dan menulis kanji 仙 杉 祈 尊 周',
    ],
)
