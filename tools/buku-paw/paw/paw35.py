from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-35',
    series='Hiroshima · Tahap 6 · Keadaan dan keinginan',
    goals=[
        'menggunakan Vています untuk menyatakan keadaan menetap (tinggal, punya, memakai, menikah)',
        'bertanya dan menjawab soal pengetahuan memakai しっています dan しりません',
        'menghindari kesalahan umum pada bentuk negatif しっています',
    ],
    warmup=[
        fill('今てがみを書いています', '書いています', lead='Lengkapi:', hint='sedang menulis'),
        fill('今雨が降っています', '降っています', lead='Lengkapi:', hint='sedang turun'),
        fill('おとうとは部屋でまんがを読んでいます', '読んでいます', lead='Lengkapi:', hint='sedang membaca'),
    ],
    vocab=[
        ('Keadaan menetap', ['live-te-imasu', 'hold-te-imasu', 'wear-te-imasu', 'glasses', 'wear-glasses', 'glasses-te-imasu', 'marriage', 'marry-te-imasu']),
        ('Tahu dan tidak tahu', ['know-v', 'know-te-imasu', 'not-know']),
    ],
    trace=['live-te-imasu', 'hold-te-imasu', 'know-te-imasu'],
    spell=['glasses', 'marriage', 'not-know', 'wear-te-imasu'],
    patterns=[
        Pattern(
            'te-state',
            'Vています (keadaan menetap): tinggal, punya, memakai',
            'subjek + は + tempatに / bendaを + Vています',
            examples=[
                '私はこの町に住んでいます',
                '先生はめがねをかけています',
            ],
            body='Selain aksi yang sedang berlangsung, *Vています* juga menyatakan *keadaan hasil perubahan yang '
                 'masih berlanjut*. Contoh pentingnya: *すんでいます* (tinggal), *もっています* (punya/membawa), '
                 '*きています* (memakai baju), *かけています* (memakai kacamata), dan *けっこんしています* (sudah menikah).',
            tips=[
                'Untuk tempat tinggal pakai partikel に bersama すんでいます, bukan で: この町 + に + すんでいます.',
                'Kata kerja memakai berbeda sesuai bendanya: baju memakai きています, sedangkan めがね memakai かけています.',
            ],
            exercise=[
                fill('私はこの町に住んでいます', '住んでいます', hint='tinggal'),
                order('先生はめがねをかけています', ['先生', 'は', 'めがね', 'を', 'かけています']),
                write('Tulis: "Saya punya kamus bahasa Jepang."', '日本語のじしょを持っています'),
            ],
        ),
        Pattern(
            'shitte',
            'しっています・しりません: menyatakan tahu dan tidak tahu',
            'N + を + しっていますか · はい、しっています / いいえ、しりません',
            examples=[
                'その本屋を知っていますか',
                'はい、知っています',
                'いいえ、知りません',
                'その人の名前を知りません',
                'この駅の近くを知っています',
            ],
            body='Kata kerja *しる* berarti "mengetahui". Karena "tahu" adalah keadaan yang menetap, bentuk '
                 'positifnya selalu memakai *しっています*. Namun bentuk negatifnya *bukan* ✗{しっていません}, melainkan '
                 '*しりません* ("tidak tahu").',
            tips=[
                'Bentuk negatif dari しっています adalah しりません, bukan ✗{しっていません}.',
            ],
            exercise=[
                fill('その本屋を知っていますか', '知っています', hint='tahu'),
                fill('その人の名前を知りません', '知りません', hint='tidak tahu'),
                order('この駅の近くを知っています', ['この駅の', '近く', 'を', '知っています']),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Mengenal lingkungan baru',
        'intro': 'Tanaka sudah lama tinggal di Hiroshima dan membantu Rina mengenali sekitar stasiun.',
        'lines': [
            ('Tanaka', '私はこの町に住んでいます'),
            ('Tanaka', 'この駅の近くを知っています'),
            ('Rina', 'その本屋を知っていますか'),
            ('Tanaka', 'はい、知っています'),
            ('Rina', '先生はめがねをかけています'),
            ('Tanaka', 'その人の名前を知りません'),
        ],
        'questions': [
            ask('Apakah Tanaka mengenal daerah dekat stasiun?', 'Ya, Tanaka tinggal di kota ini dan tahu daerah dekat stasiun.'),
            ask('Apakah Tanaka mengetahui toko buku yang ditanyakan Rina?', 'Ya, tahu (はい、知っています).'),
            ask('Apa ciri guru yang disebut Rina, dan apakah Tanaka tahu namanya?', 'Gurunya memakai kacamata; Tanaka tidak tahu nama orang itu.'),
        ],
    },
    culture=[
        (
            'Bedanya しりません dan わかりません',
            'しりません berarti tidak tahu karena belum punya informasinya (misalnya nama orang atau alamat toko). '
            'わかりません berarti tidak mengerti isi atau maknanya (misalnya arti kata atau soal ujian).',
        ),
        (
            'Kata kerja "memakai" yang spesifik di Jepang',
            'Bahasa Indonesia cukup memakai satu kata "memakai", tetapi bahasa Jepang membedakannya berdasarkan '
            'bagian tubuh: baju atas memakai きています, kacamata memakai かけています, dan nanti kamu juga akan '
            'mengenal kata khusus untuk topi dan sepatu.',
        ),
    ],
    final=[
        read('その本屋を知っていますか'),
        read('その人の名前を知りません'),
        write('Tulis: "Saya tinggal di kota ini."', 'この町に住んでいます'),
        write('Tulis: "Teman saya memakai kemeja putih."', '友だちは白いシャツを着ています'),
    ],
    can=[
        'menggunakan Vています untuk keadaan menetap seperti すんでいます, もっています, かけています',
        'memakai しっています untuk positif dan しりません untuk negatif',
        'membedakan pemakaian しりません dan わかりません',
    ],
    minutes=35,
)
