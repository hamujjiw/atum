from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-184',
    series='Shizuoka · Tahap 8 · Hamamatsu',
    goals=[
        'menekankan contoh paling sederhana atau ekstrem ("bahkan ... pun") memakai Nすら',
        'menyatakan "jangankan N, hal yang lebih mudah pun tidak" dengan Nはおろか',
        'mengenal kosakata Danau Hamana, rawa, kapal layar, dan sayap unggas',
        'membaca dan menulis 5 kanji N2: 湖 沼 帆 群 羽',
    ],
    warmup=[
        fill('はままつの音楽をききつくしました', 'つくしました', lead='Lengkapi:', hint='sampai habis'),
        fill('音楽会でバイオリンをひいてみせます', 'てみせます', lead='Lengkapi:', hint='pasti buktikan'),
        fill('次の音楽会でせいこうしてみせます', 'てみせます', lead='Lengkapi:', hint='pasti buktikan'),
    ],
    vocab=[
        ('Danau, rawa, dan kapal layar', ['hamanako', 'mizuumi', 'kosui', 'numa', 'numachi', 'kohan', 'ho-sail']),
        ('Pelayaran dan kawanan burung', ['hansen', 'mure', 'hane', 'habataku', 'o-tail', 'tsubasa']),
    ],
    trace=['hansen', 'habataku'],
    spell=['mizuumi', 'tsubasa'],
    patterns=[
        Pattern(
            'sura',
            'Nすら: bahkan N pun (ragam tegas)',
            'N + すら + pernyataan (sering negatif)',
            examples=['朝は風すらふいていません', 'はまなこは鳥の声すらしません'],
            body='Partikel *すら* adalah padanan lebih tegas dan sedikit tertulis dari *さえ* ("bahkan ... pun"). Pola ini mengangkat contoh paling dasar atau paling ringan untuk menegaskan keadaan ekstrem (*風すらふいていません* = bahkan angin pun tidak bertiup).',
            tips=[
                'すら menggantikan partikel は dan が (bukan ✗{風がすら}), lalu paling sering diikuti bentuk sangkal.',
                'Cocok untuk melukiskan suasana hening, kesibukan berat, atau situasi yang sangat tidak terduga.',
            ],
            exercise=[
                fill('朝は風すらふいていません', 'すら', hint='bahkan ... pun'),
                order('はまなこは鳥の声すらしません', ['はまなこは', '鳥の声すら', 'しません']),
                write('Tulis: "Di Danau Hamana, suara burung pun tak ada."', 'はまなこは鳥の声すらしません'),
            ],
        ),
        Pattern(
            'wa-oroka',
            'Nはおろか: jangankan N, ... pun tidak',
            'N(hal lebih tinggi) + はおろか + hal dasar + も〜ない',
            examples=['この帆船はおろか、ボートにものれません', '鳥の群れはおろか、いちわもみえません'],
            body='Pola *Nはおろか* berarti "jangankan N, hal yang jauh lebih kecil/sederhana pun tidak". Letakkan hal yang *lebih besar atau sulit* sebelum *はおろか* (*鳥の群れ*), lalu hal yang *lebih mendasar* di belakangnya (*いちわもみえません* = seekor pun tidak tampak).',
            tips=[
                'Klausa belakang hampir selalu berbentuk negatif dan memakai も (atau さえ / すら) untuk menekankan perbandingan.',
                'Hati-hati jangan membalik urutannya: tempatkan hal besar dulu (はまなこはおろか), baru hal kecil (公園にもいけません).',
            ],
            exercise=[
                fill('この帆船はおろか、ボートにものれません', 'はおろか', hint='jangankan'),
                order('鳥の群れはおろか、いちわもみえません', ['鳥の群れは', 'おろか、', 'いちわも', 'みえません']),
                write('Tulis: "Jangankan kawanan burung, seekor pun tiada."', '鳥の群れはおろか、いちわもみえません'),
            ],
        ),
    ],
    kanji_words={
        '湖': [('湖', 'みずうみ', 'danau')],
        '沼': [('沼', 'ぬま', 'rawa')],
        '帆': [('帆', 'ほ', 'layar perahu')],
        '群': [('群れ', 'むれ', 'kawanan, gerombolan')],
        '羽': [('羽', 'はね', 'bulu unggas, sayap')],
    },
    dialog={
        'title': 'Pagi sunyi di tepi Danau Hamana',
        'intro': 'Tiba pagi-pagi sekali di tepi Danau Hamana, Rina dan Tanaka mendapati permukaan danau yang sangat tenang tanpa angin maupun kawanan burung.',
        'lines': [
            ('Rina', '朝は風すらふいていません'),
            ('Tanaka', 'はまなこは鳥の声すらしません'),
            ('Rina', '鳥の群れはおろか、いちわもみえません'),
            ('Tanaka', 'この帆船はおろか、ボートにものれません'),
            ('Rina', 'いそがしくて、湖すらみにいけません'),
        ],
        'questions': [
            ask('Bagaimana suasana angin di pagi hari menurut Rina?', 'Bahkan angin pun tidak bertiup (朝は風すらふいていません).'),
            ask('Apa yang dikatakan Tanaka soal naik kapal layar dan perahu?', 'Jangankan kapal layar, perahu pun tidak bisa dinaiki (この帆船はおろか、ボートにものれません).'),
        ],
    },
    culture=[
        (
            'Danau Hamana, danau air payau di barat Shizuoka',
            'Danau Hamana terhubung langsung dengan Samudra Pasifik di sisi selatannya sehingga airnya bersifat payau (campuran tawar dan asin). Kekayaan ekosistem ini menjadikannya sentra budidaya belut (*unagi*) terkenal sejak lebih dari seabad lalu.',
        ),
        (
            'Olah raga layar dan pemandangan Kanzanji',
            'Saat angin bertiup stabil, Danau Hamana menjadi lokasi favorit untuk berlayar, kano, dan bersepeda mengitari garis pantai. Di tepi timurnya berdiri kawasan wisata Kanzanji yang memiliki kereta gantung melintasi permukaan danau.',
        ),
    ],
    final=[
        read('いそがしくて、湖すらみにいけません'),
        read('はまなこはおろか、公園にもいけません'),
        write('Tulis: "Di pagi hari, bahkan angin pun tak bertiup."', '朝は風すらふいていません'),
        kanji_write(('みずうみ', '湖'), ('ぬま', '沼'), ('ほ', '帆'), ('むれ', '群れ'), ('はね', '羽')),
    ],
    can=[
        'menekankan contoh paling sederhana memakai Nすら',
        'menyatakan "jangankan N, ... pun tidak" dengan Nはおろか',
        'membaca dan menulis kanji 湖 沼 帆 群 羽',
    ],
)
