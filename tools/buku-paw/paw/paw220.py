from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-220',
    series='Tokyo · Tahap 2 · Shibuya dan Asakusa',
    goals=[
        'membandingkan dua hal yang bertolak belakang memakai Nにひきかえ',
        'mengakui fakta lalu menyebut kenyataan tak terduga memakai 〜とはいえ',
        'mengenal kosakata pengrajin, bengkel seni, dan latihan disiplin',
        'membaca dan menulis 5 kanji N2: 継 匠 技 鍛 錬',
    ],
    warmup=[
        fill('流行の店は高いけど、駅に近いだけましです', 'だけましです', lead='Lengkapi:', hint='masih mending'),
        fill('高層ビルにあがるほどのことではありません', 'ほどのことではありません', lead='Lengkapi:', hint='bukan hal besar'),
        fill('驚くほど忙しいけど、仕事があるだけましです', 'だけましです', lead='Lengkapi:', hint='masih mending'),
    ],
    vocab=[
        ('Kerajinan dan pewarisan', ['keishou', 'meishou', 'koubou', 'kougei', 'gihou', 'denshou']),
        ('Latihan dan ketekunan', ['kitaeru', 'tanren', 'jukuren', 'shugyou', 'deshi', 'shishou', 'sensai']),
    ],
    trace=['deshi', 'shishou'],
    spell=['kitaeru', 'koubou'],
    patterns=[
        Pattern(
            'ni-hikikae',
            'Nにひきかえ: berbanding terbalik dengan N',
            'N + にひきかえ + keadaan yang kontras',
            examples=['静かなこうぼうにひきかえ、渋谷はとてもにぎやかです', '古い工芸にひきかえ、最新の機械は速いです'],
            body='Pola *Nにひきかえ* menyoroti perbedaan yang sangat tajam antara dua hal, tempat, atau orang. Bagian belakang menggambarkan hal kedua yang keadaannya berlawanan secara mencolok dari N di depan.',
            tips=[
                'Cocok untuk kontras keras (tenang vs ramai, lama vs mutakhir), bukan sekadar perbedaan kecil biasa.',
                'Sering dipakai juga untuk merendah dengan membandingkan diri sendiri terhadap orang hebat, seperti 名匠の技術にひきかえ.',
            ],
            exercise=[
                fill('静かなこうぼうにひきかえ、渋谷はとてもにぎやかです', 'にひきかえ', hint='berbanding terbalik'),
                order('古い工芸にひきかえ、最新の機械は速いです', ['古い工芸', 'にひきかえ、', '最新の機械は', '速いです']),
                write('Tulis: "Berbanding terbalik dengan kerajinan lama, mesin terbaru cepat."', '古い工芸にひきかえ、最新の機械は速いです'),
            ],
        ),
        Pattern(
            'to-wa-ie',
            '〜とはいえ: meskipun memang ...',
            'N / V・いA・なA(biasa, だ bisa hilang) + とはいえ',
            examples=['技術が良いとはいえ、毎日の鍛錬が必要です', '趣味とはいえ、体を鍛えるのは大変です'],
            body='Pola *〜とはいえ* mengakui kebenaran satu fakta di bagian depan, lalu menyampaikan kenyataan lain yang berbeda dari dugaan umum. Nuansanya agak resmi dan sering dipakai dalam tulisan maupun ulasan.',
            tips=[
                'Setelah kata benda atau kata sifat な, だ biasanya dihilangkan sehingga langsung menjadi 名匠とはいえ atau 趣味とはいえ.',
                'Berbeda dari けど yang santai, とはいえ memberi bobot pengakuan bahwa fakta pertama benar-benar berlaku.',
            ],
            exercise=[
                fill('技術が良いとはいえ、毎日の鍛錬が必要です', 'とはいえ', hint='meskipun'),
                order('趣味とはいえ、体を鍛えるのは大変です', ['趣味とはいえ、', '体を鍛えるのは', '大変です']),
                write('Tulis: "Meskipun sekadar hobi, melatih badan tetap berat."', '趣味とはいえ、体を鍛えるのは大変です'),
            ],
        ),
    ],
    kanji_words={
        '継': [('継承', 'けいしょう', 'pewarisan')],
        '匠': [('名匠', 'めいしょう', 'maestro pengrajin')],
        '技': [('技術', 'ぎじゅつ', 'teknologi, teknik')],
        '鍛': [('鍛える', 'きたえる', 'melatih keras')],
        '錬': [('鍛錬', 'たんれん', 'penempaan diri')],
    },
    dialog={
        'title': 'Mengunjungi bengkel pengrajin Asakusa',
        'intro': 'Di sela jalan-jalan di kawasan Asakusa, Rina dan Tanaka mampir ke sebuah bengkel kerajinan tradisional yang hening dan mengobrol tentang ketekunan para maestro.',
        'lines': [
            ('Rina', '静かなこうぼうにひきかえ、渋谷はとてもにぎやかです'),
            ('Tanaka', '古い工芸にひきかえ、最新の機械は速いです'),
            ('Rina', '名匠の技術にひきかえ、私はまだ勉強しています'),
            ('Tanaka', '名匠とはいえ、ときどき失敗することもあります'),
            ('Rina', '純粋な質問なので、心配するほどのことではありません'),
        ],
        'questions': [
            ask('Apa yang dibandingkan Rina dengan bengkel seni yang tenang?', 'Ia membandingkannya dengan Shibuya yang sangat ramai (静かなこうぼうにひきかえ、渋谷はとてもにぎやかです).'),
            ask('Apa pendapat Tanaka tentang seorang maestro pengrajin?', 'Meskipun seorang maestro, kadang ia bisa gagal juga (名匠とはいえ、ときどき失敗することもあります).'),
        ],
    },
    culture=[
        (
            'Pengrajin Edo di sekitar Asakusa dan Sumida',
            'Di sisi timur Sungai Sumida dan Asakusa, banyak こうぼう keluarga yang masih membuat kerajinan khas Edo seperti kaca potong *Edo Kiriko* dan tenun *Edo Komon*. Pengunjung bahkan bisa ikut lokakarya singkat bersama pengrajinnya.',
        ),
        (
            'Tradisi 師匠 dan *deshi* dalam seni tradisi',
            'Dalam dunia kerajinan Jepang, seorang murid (でし) menempa diri melalui *shugyou* panjang di bawah bimbingan 師匠. Mereka sering belajar dengan mengamati gerak halus guru dan mengulang pekerjaan dasar setiap hari.',
        ),
    ],
    final=[
        read('名匠の技術にひきかえ、私はまだ勉強しています'),
        read('名匠とはいえ、ときどき失敗することもあります'),
        write('Tulis: "Meskipun tekniknya bagus, penempaan tiap hari tetap perlu."', '技術が良いとはいえ、毎日の鍛錬が必要です'),
        kanji_write(('けいしょう', '継承'), ('めいしょう', '名匠'), ('ぎじゅつ', '技術'), ('きたえる', '鍛える'), ('たんれん', '鍛錬')),
    ],
    can=[
        'membandingkan dua hal yang bertolak belakang memakai Nにひきかえ',
        'mengakui fakta lalu menyebut sisi tak terduga memakai 〜とはいえ',
        'membaca dan menulis kanji 継 匠 技 鍛 錬',
    ],
)
