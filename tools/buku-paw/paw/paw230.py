from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-230',
    series='Tokyo · Tahap 7 · Kampus dan riset',
    goals=[
        'menyatakan perasaan atau hal yang muncul tanpa alasan jelas memakai 〜わけもなく',
        'menyatakan sesuatu yang amat sulit secara batin atau logika memakai V(ます)がたい',
        'mengenal kosakata makalah riset, esai sastra, dan naskah drama',
        'membaca dan menulis 5 kanji N2: 析 像 憶 随 戯',
    ],
    warmup=[
        fill('仮説を検証したので、原因がわかったというわけです', 'というわけです', lead='Lengkapi:', hint='jadi artinya'),
        fill('大学の講義が終わったので、明日は休みというわけです', 'というわけです', lead='Lengkapi:', hint='jadi artinya'),
        fill('講義が難しいからといって、分からないというわけではありません', 'というわけではありません', lead='Lengkapi:', hint='bukan berarti'),
    ],
    vocab=[
        ('Karya ilmiah dan wawasan', ['kousatsu', 'ronbun', 'kenkyuushitsu', 'bunken', 'gakumon', 'kyouyou', 'anki']),
        ('Sastra dan kepenulisan', ['zuihitsu', 'gikyoku', 'bungaku', 'sakka', 'ketsumatsu', 'shijin']),
    ],
    trace=['anki', 'sakka'],
    spell=['ronbun', 'shijin'],
    patterns=[
        Pattern(
            'wake-mo-naku',
            '〜わけもなく: tanpa alasan jelas',
            'わけもなく + kata sifat perasaan / perubahan',
            examples=['研究室で論文を書くのが、わけもなく楽しいです', '一人でいると、わけもなく不安になります'],
            body='Ungkapan *わけもなく* menggambarkan emosi atau reaksi yang muncul tiba-tiba tanpa sebab yang bisa dijelaskan. Polanya sangat alami untuk menceritakan suasana hati seperti sedih, cemas, atau justru senang.',
            tips=[
                'Kata わけ berarti "alasan"; bentuk わけもなく sering mendahului kata sifat perasaan seperti さびしくなりました, 不安になります, atau 楽しいです.',
                'Dalam ragam santai, polanya juga kerap dipakai untuk cerita pribadi, esai, maupun catatan harian.',
            ],
            exercise=[
                fill('研究室で論文を書くのが、わけもなく楽しいです', 'わけもなく', hint='tanpa alasan jelas'),
                order('一人でいると、わけもなく不安になります', ['一人でいると、', 'わけもなく', '不安に', 'なります']),
                write('Tulis: "Kalau sedang sendiri, tanpa alasan jelas saya merasa cemas."', '一人でいると、わけもなく不安になります'),
            ],
        ),
        Pattern(
            'gatai',
            'V(ます)がたい: sangat sulit untuk ...',
            'V(akar ます) + がたい (berlaku seperti kata sifat い)',
            examples=['名匠の作品は言葉で説明しがたいほどすばらしいです', '有名な戯曲には理解しがたいところもあります'],
            body='Akhiran *がたい* menempel pada akar ます untuk menyatakan sesuatu terasa hampir mustahil dilakukan karena hambatan psikologis, perasaan, atau logika — bukan karena kurang keterampilan fisik. Nuansanya agak resmi dan sastrawi.',
            tips=[
                'Berfungsi seperti kata sifat い, jadi langsung menerangkan kata benda: 理解しがたいところ, あらわしがたい魅力.',
                'Biasa dipakai dengan kata kerja pikiran/batin seperti 理解しがたい, 説明しがたい, dan あらわしがたい (bukan pekerjaan fisik ringan).',
            ],
            exercise=[
                fill('名匠の作品は言葉で説明しがたいほどすばらしいです', 'がたい', hint='sangat sulit'),
                order('有名な戯曲には理解しがたいところもあります', ['有名な戯曲には', '理解しがたい', 'ところも', 'あります']),
                write('Tulis: "Naskah drama terkenal punya bagian yang sulit dipahami."', '有名な戯曲には理解しがたいところもあります'),
            ],
        ),
    ],
    kanji_words={
        '析': [('分析', 'ぶんせき', 'analisis')],
        '像': [('想像', 'そうぞう', 'imajinasi, bayangan')],
        '憶': [('記憶', 'きおく', 'ingatan, memori')],
        '随': [('随筆', 'ずいひつ', 'esai sastra')],
        '戯': [('戯曲', 'ぎきょく', 'naskah drama')],
    },
    dialog={
        'title': 'Membaca esai sastra di ruang riset',
        'intro': 'Pada sore yang tenang di ruang riset kampus, Tanaka dan Rina beristirahat dari penyusunan makalah sambil mengobrol tentang esai penulis favorit mereka.',
        'lines': [
            ('Rina', '研究室で論文を書くのが、わけもなく楽しいです'),
            ('Tanaka', '古い記憶をおもいだして、わけもなくさびしくなりました'),
            ('Rina', 'この作家の随筆には言葉ではあらわしがたい魅力があります'),
            ('Tanaka', '有名な戯曲には理解しがたいところもあります'),
            ('Rina', '分析が終わったからといって、検証がいらないというわけではありません'),
        ],
        'questions': [
            ask('Bagaimana perasaan Rina saat menulis makalah di ruang riset?', 'Ia merasa senang tanpa alasan jelas (研究室で論文を書くのが、わけもなく楽しいです).'),
            ask('Apa pujian Rina terhadap esai sang penulis?', 'Esai itu punya pesona yang sulit diungkapkan dengan kata (この作家の随筆には言葉ではあらわしがたい魅力があります).'),
        ],
    },
    culture=[
        (
            'Jejak sastrawan Meiji di Bunkyo dan Sendagi',
            'Sastrawan besar seperti Natsume Soseki dan Mori Ogai pernah menetap di sekitar Hongo dan Sendagi, Tokyo. Jalanan tenang dan kuil kecil di kawasan ini banyak mengilhami novel, 随筆, dan karya modern Jepang.',
        ),
        (
            'Kanda-Jimbocho, kota buku bekas terbesar di Jepang',
            'Tidak jauh dari deretan universitas pusat 東京, distrik Jimbocho menaungi ratusan toko buku bekas yang berjajar rapi. Penggemar sastra dan peneliti datang berburu 戯曲 klasik, majalah lama, dan referensi langka.',
        ),
    ],
    final=[
        read('古い記憶をおもいだして、わけもなくさびしくなりました'),
        read('この作家の随筆には言葉ではあらわしがたい魅力があります'),
        write('Tulis: "Karya maestro itu indah luar biasa, sulit dijelaskan kata."', '名匠の作品は言葉で説明しがたいほどすばらしいです'),
        kanji_write(('ぶんせき', '分析'), ('そうぞう', '想像'), ('きおく', '記憶'), ('ずいひつ', '随筆'), ('ぎきょく', '戯曲')),
    ],
    can=[
        'mengungkapkan perasaan yang muncul tanpa alasan jelas memakai 〜わけもなく',
        'menyatakan kesulitan secara batin atau logika memakai V(ます)がたい',
        'membaca dan menulis kanji 析 像 憶 随 戯',
    ],
)
