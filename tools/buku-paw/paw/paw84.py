from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-84',
    series='Kobe · Tahap 6 · Cuaca berubah',
    goals=[
        'menyatakan kejadian yang mendadak mulai terjadi memakai V(pangkal ます) + だす',
        'menyatakan perubahan bertahap sampai sekarang (〜てきました) dan ke depan (〜ていきます)',
        'mengenal kosakata perubahan cuaca mendadak seperti 急に, ゆうだち, dan だんだん',
        'membaca dan menulis 4 kanji: 案 内 定 説',
    ],
    warmup=[
        fill('山のたかさにびっくりしました', 'たかさ', lead='Lengkapi:', hint='tingginya'),
        fill('夜から雨がふりはじめました', 'ふりはじめました', lead='Lengkapi:', hint='mulai turun'),
        order('ずっと雨がふりつづけています', ['ずっと', '雨', 'が', 'ふりつづけています']),
    ],
    vocab=[
        ('Mulai tiba-tiba (〜出す)', ['kyuuni', 'furidashimashita', 'fukidashimashita', 'nakidashimashita', 'yuudachi']),
        ('Perubahan bertahap (〜てくる・いく)', ['dandan', 'korekara', 'harete-kimashita', 'natte-kimashita', 'natte-ikimasu', 'kuraku', 'atsuku']),
    ],
    trace=['kyuuni', 'dandan'],
    spell=['yuudachi', 'korekara', 'kuraku'],
    patterns=[
        Pattern(
            'dasu',
            'V(pangkal ます) + だす: sesuatu yang tiba-tiba mulai',
            '急に + subjek + が + V(pangkal ます) + だしました',
            examples=[
                '急に雨がふりだしました',
                '急に赤ちゃんがなきだしました',
            ],
            body='Beda dari 〜はじめる yang bersifat netral atau terencana, pola *V(pangkal ます) + だす* menekankan '
                 'bahwa sesuatu *mulai secara tiba-tiba dan tak terduga* (*急に雨がふりだしました*, *急に風がふきだしました*, '
                 '*急に赤ちゃんがなきだしました*). Kata *急に* ("tiba-tiba") sering muncul bersamanya.',
            tips=[
                'Bedakan nuansanya: ふりはじめました (mulai turun secara umum) vs 急に雨がふりだしました (mendadak turun hujan di luar dugaan).',
                'Pola ini umumnya dipakai untuk fenomena alam atau reaksi spontan, jarang untuk kegiatan yang dijadwalkan sengaja.',
            ],
            exercise=[
                fill('急に雨がふりだしました', 'ふりだしました', hint='tiba-tiba turun'),
                order('急に風がふきだしました', ['急に', '風', 'が', 'ふきだしました']),
                write('Tulis: "Tiba-tiba hujan deras sore turun."', '急にゆうだちがふりだしました'),
            ],
        ),
        Pattern(
            'te-kuru',
            'Vて + くる／いく: perubahan yang makin terasa',
            'だんだん + Vてきました (sampai sekarang) · これから + Vていきます (ke depan)',
            examples=[
                'だんだん寒くなってきました',
                '急に空がくらくなってきました',
            ],
            body='Pola *〜てきました* menggambarkan perubahan yang *bergerak mendekat hingga keadaan sekarang* '
                 '(*だんだん寒くなってきました* = makin lama makin dingin sampai sekarang). Sebaliknya, *〜ていきます* '
                 'menggambarkan perubahan yang *berlanjut dari sekarang ke masa depan* (*これからあつくなっていきます*).',
            tips=[
                'Pasangkan kata kuncinya: だんだん sering menemani 〜てきました (perubahan menuju sekarang), sedangkan これから cocok dengan 〜ていきます (mulai sekarang ke depan).',
            ],
            exercise=[
                fill('だんだん寒くなってきました', 'なってきました', hint='makin menjadi'),
                order('だんだん空がはれてきました', ['だんだん', '空', 'が', 'はれてきました']),
                write('Tulis: "Mulai sekarang cuaca akan makin panas."', 'これからあつくなっていきます'),
            ],
        ),
    ],
    kanji_words={
        '案': [('案内所', 'あんないじょ', 'pusat informasi'), ('案内する', 'あんないする', 'memandu berkeliling')],
        '内': [('案内所', 'あんないじょ', 'pusat informasi')],
        '定': [('予定', 'よてい', 'jadwal, rencana')],
        '説': [('説めい', 'せつめい', 'penjelasan')],
    },
    dialog={
        'title': 'Hujan mendadak saat sore hari di Kobe',
        'intro': 'Langit di atas pelabuhan Kobe tiba-tiba berubah mendung. Rina dan Tanaka segera berteduh.',
        'lines': [
            ('Tanaka', '急に空がくらくなってきました'),
            ('Rina', '急に雨がふりだしました'),
            ('Tanaka', '急に赤ちゃんがなきだしました'),
            ('Rina', 'だんだん寒くなってきました'),
            ('Tanaka', '雲が多いし、風が強いみたいです'),
        ],
        'questions': [
            ask('Perubahan apa yang pertama kali dilihat Tanaka di langit?', 'Langit tiba-tiba menjadi gelap (急に空がくらくなってきました).'),
            ask('Dua hal mendadak apa yang langsung terjadi sesudahnya?', 'Hujan tiba-tiba turun (雨がふりだしました) dan bayi tiba-tiba menangis (赤ちゃんがなきだしました).'),
            ask('Apa yang dirasakan Rina terhadap suhu udara?', 'Cuacanya makin lama makin dingin (だんだん寒くなってきました).'),
        ],
    },
    culture=[
        (
            'ゆうだち (hujan deras sore musim panas)',
            'Pada sore hari musim panas di Jepang, langit bisa mendadak gelap lalu turun ゆうだち (hujan deras singkat). '
            'Meski mengejutkan, ゆうだち biasanya cepat reda dan membuat udara sore terasa lebih sejuk.',
        ),
        (
            'Payung lipat di kota pesisir dan gunung',
            'Karena Kobe diapit gunung dan laut, cuaca dapat berubah cepat (急に空がくらくなってきました). Membawa payung '
            'lipat kecil di tas dan mengecek radar hujan di ponsel adalah kebiasaan harian warga Kobe.',
        ),
    ],
    final=[
        read('急に雨がふりだしました'),
        read('だんだん寒くなってきました'),
        write('Tulis: "Tiba-tiba langit jadi gelap."', '急に空がくらくなってきました'),
        kanji_write(('あんないじょ', '案内所'), ('よてい', '予定')),
    ],
    can=[
        'menyatakan kejadian yang mendadak mulai dengan V(pangkal ます) + だす',
        'membedakan perubahan hingga kini (〜てきました) dan perubahan ke depan (〜ていきます)',
        'membaca dan menulis kanji 案 内 定 説',
    ],
)
