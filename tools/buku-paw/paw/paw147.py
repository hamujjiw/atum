from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-147',
    series='Nagoya · Tahap 2 · Kastil dan kuil',
    goals=[
        'mendefinisikan atau menjelaskan arti sebuah istilah memakai Nというのは',
        'menyebut hal pertama yang langsung teringat dari suatu topik dengan Nといえば',
        'mengenal kosakata arsitektur kastil kayu, samurai, dan Meieki',
        'membaca dan menulis 5 kanji N3: 石 門 造 戦 例',
    ],
    warmup=[
        fill('急いでいるひにかぎって電車が遅れました', 'にかぎって', lead='Lengkapi:', hint='justru saat'),
        fill('しゃちほこは名古屋城にかぎらず他のお城にもあります', 'にかぎらず', lead='Lengkapi:', hint='bukan hanya'),
        fill('テストのひにかぎってねぼうしてしまいます', 'ねぼう', lead='Lengkapi:', hint='kesiangan'),
    ],
    vocab=[
        ('Kastil dan sejarah', ['mokuzou', 'bushou', 'tatakau', 'ishi', 'mon-gate', 'sensou', 'heiwa']),
        ('Bahasa dan kawasan', ['tango', 'meieki', 'tatoeba', 'chishiki', 'seifu', 'kokkai', 'gaikou']),
    ],
    trace=['ishi', 'meieki'],
    spell=['mokuzou', 'tatoeba'],
    patterns=[
        Pattern(
            'to-iu-no-wa',
            'Nというのは: yang dimaksud N itu adalah ...',
            'N + というのは + penjelasan + のことです / です',
            examples=['しゃちほこというのはお城の上にある魚のようなかざりです', '木造というのは木で作った建物のことです'],
            body='Gunakan *Nというのは* untuk mengangkat satu istilah asing atau kata khusus sebagai topik lalu menjelaskan definisinya secara jelas. Di akhir kalimat sering ditutup dengan *のことです*.',
            tips=[
                'Jika menjelaskan kata benda secara umum, akhiri dengan 〜のことです (木で作った建物のことです) agar definisinya terasa utuh dan alami.',
            ],
            exercise=[
                fill('木造というのは木で作った建物のことです', 'というのは', hint='yang dimaksud ... adalah'),
                order('しゃちほこというのはお城の上にある魚のようなかざりです', ['しゃちほこというのは', 'お城の上にある', '魚のような', 'かざりです']),
                write('Tulis: "Bushou itu orang yang bertarung di zaman dulu."', 'ぶしょうというのは昔たたかった人のことです'),
            ],
        ),
        Pattern(
            'to-ieba',
            'Nといえば: kalau bicara soal N, yang langsung teringat ...',
            'N + といえば + ciri paling terkenal / asosiasi',
            examples=['名古屋といえばしゃちほこです', '名古屋城といえば、大きな石と門が有名です'],
            body='Pakai *Nといえば* saat menyebut hal pertama yang otomatis terlintas di benak orang ketika mendengar N ("kalau ngomong Nagoya, ya shachihoko!", "kalau soal Aichi, perusahaan mobilnya terkenal").',
            tips=[
                'Nといえば juga berguna untuk menyambung percakapan ke topik terkait yang baru saja disebut lawan bicara.',
            ],
            exercise=[
                fill('名古屋といえばしゃちほこです', 'といえば', hint='kalau bicara soal'),
                order('名古屋城といえば、大きな石と門が有名です', ['名古屋城といえば、', '大きな石と', '門が', '有名です']),
                write('Tulis: "Kalau soal Aichi, misalnya perusahaan mobilnya terkenal."', '愛知県といえば、例えば車の会社が有名です'),
            ],
        ),
    ],
    kanji_words={
        '石': [('石', 'いし', 'batu')],
        '門': [('門', 'もん', 'gerbang')],
        '造': [('木造', 'もくぞう', 'bangunan kayu')],
        '戦': [('戦う', 'たたかう', 'bertarung')],
        '例': [('例えば', 'たとえば', 'misalnya')],
    },
    dialog={
        'title': 'Mengenal Kastil Nagoya dan sejarah samurai',
        'intro': 'Sambil berkeliling halaman Kastil Nagoya, Sato menjelaskan istilah sejarah dan ciri khas Nagoya kepada Rina.',
        'lines': [
            ('Sato', '名古屋といえばしゃちほこです'),
            ('Sato', 'しゃちほこというのはお城の上にある魚のようなかざりです'),
            ('Rina', '名古屋城といえば、大きな石と門が有名です'),
            ('Sato', '木造というのは木で作った建物のことです'),
        ],
        'questions': [
            ask('Apa arti kata 木造 menurut penjelasan Sato?', 'Bangunan yang dibuat dari kayu (木で作った建物のことです).'),
            ask('Dua hal apa yang terkenal dari Kastil Nagoya menurut Rina?', 'Batu besar (大きな石) dan gerbangnya (門).'),
        ],
    },
    culture=[
        (
            'Tiga ぶしょう besar lahir di wilayah Aichi',
            'Prefektur Aichi adalah tanah kelahiran tiga panglima besar penyatu Jepang (Oda Nobunaga, Toyotomi Hideyoshi, dan Tokugawa Ieyasu). Di Kastil Nagoya bahkan sering ada kelompok aktor ぶしょう yang menyapa wisatawan.',
        ),
        (
            'Sebutan lokal めいえき untuk Stasiun Nagoya',
            'Warga lokal jarang menyebut kawasan sekitar Stasiun Nagoya dengan nama panjang; mereka menyingkatnya めいえき (dari 名 di Nagoya dan 駅 = stasiun) untuk menyebut area stasiun dan pertokoannya.',
        ),
    ],
    final=[
        read('木造というのは木で作った建物のことです'),
        read('名古屋城といえば、大きな石と門が有名です'),
        write('Tulis: "Kalau ngomong Nagoya, ya shachihoko."', '名古屋といえばしゃちほこです'),
        kanji_write(('いし', '石'), ('もん', '門'), ('もくぞう', '木造'), ('たたかう', '戦う'), ('たとえば', '例えば')),
    ],
    can=[
        'menjelaskan arti suatu istilah secara jelas memakai Nというのは',
        'menyebut hal paling khas dari suatu topik memakai Nといえば',
        'membaca dan menulis kanji 石 門 造 戦 例',
    ],
)
