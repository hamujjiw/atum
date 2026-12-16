from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-205',
    series='Yokohama · Tahap 7 · Pantai dan cuaca teluk',
    goals=[
        'menyatakan hasil akhir setelah proses panjang dan berat memakai Nのすえに',
        'menyatakan proses lama yang berujung hasil buruk dengan Nのあげく',
        'mengenal kosakata situs sejarah, warisan budaya, dan kesyogunan',
        'membaca dan menulis 5 kanji N2: 碑 遺 跡 武 幕',
    ],
    warmup=[
        fill('きゅうじょたいの安全をいのってやみません', 'やみません', lead='Lengkapi:', hint='tiada henti'),
        fill('救助の支援には感謝にたえません', 'にたえません', lead='Lengkapi:', hint='amat sangat'),
        fill('災害のひがいは見るにたえません', 'にたえません', lead='Lengkapi:', hint='tak tega'),
    ],
    vocab=[
        ('Situs dan warisan', ['sekihi', 'isan', 'iseki', 'bunkazai', 'hakkutsu', 'kinenhi']),
        ('Sejarah dan kesyogunan', ['bakufu', 'shougun', 'daimyou', 'bushi', 'budou', 'koushou']),
    ],
    trace=['isan', 'bushi'],
    spell=['iseki', 'budou'],
    patterns=[
        Pattern(
            'sue-ni',
            'Nのすえに: setelah proses panjang',
            'N + のすえに / V(た) + すえに + hasil akhir',
            examples=['長いちょうさのすえに、古い遺跡をみつけました', '努力のすえに、文化財の展示をひらきました'],
            body='Pola *のすえに* menggambarkan hasil akhir yang akhirnya tercapai sesudah melewati proses panjang, melelahkan, dan penuh pertimbangan. Hasilnya bisa positif seperti penemuan besar maupun keputusan penting.',
            tips=[
                'Kata di depannya harus menunjukkan proses yang memakan waktu, misalnya ちょうさ, 議論, atau 努力.',
                'Berbeda dari のあげく yang hampir selalu negatif, のすえに sering dipakai untuk capaian baik atau netral.',
            ],
            exercise=[
                fill('長いちょうさのすえに、古い遺跡をみつけました', 'のすえに', hint='setelah panjang'),
                order('努力のすえに、文化財の展示をひらきました', ['努力の', 'すえに、', '文化財の展示を', 'ひらきました']),
                write('Tulis: "Setelah usaha panjang, pameran cagar budaya dibuka."', '努力のすえに、文化財の展示をひらきました'),
            ],
        ),
        Pattern(
            'ageku',
            'Nのあげく: ujung-ujungnya (hasil buruk)',
            'N + のあげく / V(た) + あげく + akibat buruk',
            examples=['長いこうしょうのあげく、契約は失敗に終わりました', '議論のあげく、問題が解決せずに会議がおわりました'],
            body='Gunakan *のあげく* ketika suatu proses lama, perdebatan, atau usaha keras akhirnya berujung pada hasil buruk atau tidak diharapkan. Nuansa kekecewaan dan rasa sia-sia terasa kuat karena waktu yang dihabiskan justru membuahkan kegagalan.',
            tips=[
                'Kalimat belakang hampir selalu berakhir negatif, seperti 失敗に終わりました atau 問題が解決せずに.',
                'Jangan gunakan pola ini untuk kelulusan, kemenangan, atau penemuan bahagia; pakailah のすえに untuk itu.',
            ],
            exercise=[
                fill('長いこうしょうのあげく、契約は失敗に終わりました', 'のあげく', hint='ujung-ujungnya'),
                order('議論のあげく、問題が解決せずに会議がおわりました', ['議論のあげく、', '問題が', '解決せずに', '会議がおわりました']),
                write('Tulis: "Usai debat lama, rapat berakhir tanpa masalah terpecahkan."', '議論のあげく、問題が解決せずに会議がおわりました'),
            ],
        ),
    ],
    kanji_words={
        '碑': [('石碑', 'せきひ', 'prasasti batu')],
        '遺': [('遺産', 'いさん', 'warisan sejarah')],
        '跡': [('遺跡', 'いせき', 'situs purbakala')],
        '武': [('武道', 'ぶどう', 'seni bela diri')],
        '幕': [('幕府', 'ばくふ', 'kesyogunan')],
    },
    dialog={
        'title': 'Menelusuri arsip sejarah Yokohama',
        'intro': 'Saat mengunjungi Yokohama Archives of History, Rina dan Tanaka berbincang mengenai penemuan situs tua, pelestarian prasasti, serta liku perundingan.',
        'lines': [
            ('Rina', '長いちょうさのすえに、古い遺跡をみつけました'),
            ('Tanaka', '議論のすえに、石碑を遺産としてまもることにきめました'),
            ('Rina', '努力のすえに、文化財の展示をひらきました'),
            ('Tanaka', '長いこうしょうのあげく、契約は失敗に終わりました'),
            ('Rina', '議論のあげく、問題が解決せずに会議がおわりました'),
        ],
        'questions': [
            ask('Apa yang ditemukan setelah survei panjang?', 'Sebuah situs tua (古い遺跡).'),
            ask('Bagaimana akhir dari perundingan panjang dalam cerita Tanaka?', 'Kontraknya berakhir gagal (契約は失敗に終わりました).'),
        ],
    },
    culture=[
        (
            'Yokohama Archives of History dan pohon tamakusu',
            'Gedung arsip sejarah ini berdiri di lokasi penandatanganan Perjanjian Kanagawa tahun 1854 antara utusan AS dan 幕府. Pohon kamper tua di halamannya bertahan bahkan setelah kebakaran gempa 1923.',
        ),
        (
            'Taman Sankeien dan warisan bangunan klasik',
            'Di selatan pelabuhan, Taman Sankeien memamerkan pagoda tiga tingkat, rumah teh, dan kediaman bersejarah yang dipindahkan dari Kyoto dan Kamakura. Sebagian besar ditetapkan sebagai 文化財 nasional.',
        ),
    ],
    final=[
        read('長いちょうさのすえに、古い遺跡をみつけました'),
        read('長いこうしょうのあげく、契約は失敗に終わりました'),
        write('Tulis: "Setelah usaha panjang, pameran cagar budaya dibuka."', '努力のすえに、文化財の展示をひらきました'),
        kanji_write(('せきひ', '石碑'), ('いさん', '遺産'), ('いせき', '遺跡'), ('ぶどう', '武道')),
    ],
    can=[
        'menyatakan hasil akhir setelah proses panjang memakai Nのすえに',
        'menyatakan proses lama yang berujung buruk memakai Nのあげく',
        'membaca dan menulis kanji 碑 遺 跡 武 幕',
    ],
)
