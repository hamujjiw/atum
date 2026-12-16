from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-218',
    series='Tokyo · Tahap 1 · Tiba di Tokyo',
    goals=[
        'menunda satu topik demi hal lebih mendesak memakai Nはさておき',
        'memuji hasil yang sepadan dengan reputasi memakai 〜だけのことはある',
        'mengenal kosakata distrik terkenal dan daya tarik ibu kota Tokyo',
        'membaca dan menulis 5 kanji N2: 松 梅 柳 層 端',
    ],
    warmup=[
        fill('坂道をのぞいて、この町の道は広いです', 'をのぞいて', lead='Lengkapi:', hint='kecuali'),
        fill('値段はべつとして、桜色の服が好きです', 'はべつとして', lead='Lengkapi:', hint='terlepas dari'),
        fill('丘をのぞいて、この公園は静かです', 'をのぞいて', lead='Lengkapi:', hint='kecuali'),
    ],
    vocab=[
        ('Distrik dan penjuru kota', ['ueno', 'asakusa', 'shibuya', 'ginza', 'shuto', 'ensen']),
        ('Daya tarik dan pemandangan', ['yanagi', 'meisho', 'sentan', 'miryoku', 'kousou', 'saisentan']),
    ],
    trace=['ueno', 'ginza'],
    spell=['shuto', 'shibuya'],
    patterns=[
        Pattern(
            'wa-sateoki',
            'Nはさておき: kesampingkan N dulu',
            'N + はさておき + tindakan atau topik utama',
            examples=['他の予定はさておき、まずあさくさへ行きます', '買い物はさておき、上野の柳を見ます'],
            body='Pola *Nはさておき* dipakai untuk menaruh bahasan atau rencana N ke samping terlebih dahulu, lalu langsung berpindah ke hal yang lebih mendesak atau penting. Polanya lebih sering mengarah pada keputusan dan tindakan daripada sekadar penilaian.',
            tips=[
                'Mirip はべつとして, tetapi はさておき lebih menekankan "jangan bahas dulu, kerjakan hal utama sekarang" (sering diikuti まず).',
                'Kata benda N menempel langsung sebelum はさておき, dan kadang dipakai dalam bentuk resmi *wa sateoite*.',
            ],
            exercise=[
                fill('他の予定はさておき、まずあさくさへ行きます', 'はさておき', hint='kesampingkan dulu'),
                order('買い物はさておき、上野の柳を見ます', ['買い物は', 'さておき、', '上野の柳を', '見ます']),
                write('Tulis: "Kesampingkan belanja dulu, saya melihat pohon dedalu Ueno."', '買い物はさておき、上野の柳を見ます'),
            ],
        ),
        Pattern(
            'dake-no-koto-wa-aru',
            '〜だけのことはある: memang sepadan',
            'N / V・いA(biasa) / なA(な) + だけのことはある',
            examples=['東京はにほんの首都だけのことはあります', '渋谷は最先端の町だけのことはあります'],
            body='Pola *〜だけのことはある* mengungkapkan kekaguman bahwa mutu atau hasil sesuatu memang pantas dengan status, ketenaran, atau usaha besarnya. Kamu bisa menerjemahkannya sebagai "memang bukan main" atau "sepadan dengan namanya sebagai ...".',
            tips=[
                'Kata benda menempel langsung tanpa の (首都だけのことはあります), sedangkan kata sifat な memakai な (有名なだけのことはあります).',
                'Pola ini khusus untuk pujian atau kesan kagum yang masuk akal, bukan untuk mengeluhkan hal buruk.',
            ],
            exercise=[
                fill('東京はにほんの首都だけのことはあります', 'だけのことはあります', hint='memang sepadan'),
                order('渋谷は最先端の町だけのことはあります', ['渋谷は', '最先端の町', 'だけのことは', 'あります']),
                write('Tulis: "Shibuya memang sepadan sebagai kota paling mutakhir."', '渋谷は最先端の町だけのことはあります'),
            ],
        ),
    ],
    kanji_words={
        '松': [('松林', 'まつばやし', 'hutan pinus')],
        '梅': [('梅', 'うめ', 'prem, bunga prem')],
        '柳': [('柳', 'やなぎ', 'pohon dedalu')],
        '層': [('高層', 'こうそう', 'bertingkat tinggi')],
        '端': [('先端', 'せんたん', 'ujung terdepan')],
    },
    dialog={
        'title': 'Berkeliling Ueno, Asakusa, dan Ginza',
        'intro': 'Di akhir pekan pertama, Rina dan Tanaka menyusun rute singkat menjelajahi empat distrik terkenal Tokyo sambil mengagumi suasana ibu kota.',
        'lines': [
            ('Tanaka', '他の予定はさておき、まずあさくさへ行きます'),
            ('Rina', '昼ご飯はさておき、上野の美術館へ行きます'),
            ('Tanaka', '丘をのぞいて、この公園は静かです'),
            ('Rina', '東京はにほんの首都だけのことはあります'),
            ('Tanaka', '銀座は世界で有名なだけのことはあります'),
        ],
        'questions': [
            ask('Ke mana Tanaka ingin pergi terlebih dahulu?', 'Ia ingin pergi ke Asakusa terlebih dahulu (他の予定はさておき、まずあさくさへ行きます).'),
            ask('Apa pujian Tanaka terhadap distrik Ginza?', 'Ginza memang sepadan dengan ketenaran dunianya (銀座は世界で有名なだけのことはあります).'),
        ],
    },
    culture=[
        (
            'Jalur Ginza Line, kereta bawah tanah tertua di Asia',
            'Keempat distrik di bab ini — あさくさ, 上野, 銀座, dan 渋谷 — terhubung langsung oleh Tokyo Metro Ginza Line berwarna jingga. Bagian pertamanya antara Ueno dan Asakusa dibuka sejak Desember 1927.',
        ),
        (
            'Pohon 柳 dan sejarah nama distrik 銀座',
            'Nama 銀座 berasal dari pabrik percetakan koin perak pada zaman Edo. Sejak era Meiji, pohon dedalu (柳) ditanam di sepanjang jalan Ginza dan menjadi ikon nostalgia kawasan belanja elite Tokyo.',
        ),
    ],
    final=[
        read('昼ご飯はさておき、上野の美術館へ行きます'),
        read('銀座は世界で有名なだけのことはあります'),
        write('Tulis: "Tokyo memang sepadan dengan namanya sebagai ibu kota Jepang."', '東京はにほんの首都だけのことはあります'),
        kanji_write(('まつばやし', '松林'), ('うめ', '梅'), ('やなぎ', '柳'), ('こうそう', '高層'), ('せんたん', '先端')),
    ],
    can=[
        'menunda topik lain untuk fokus pada hal mendesak memakai Nはさておき',
        'memuji hasil yang sepadan dengan reputasi memakai 〜だけのことはある',
        'membaca dan menulis kanji 松 梅 柳 層 端',
    ],
)
