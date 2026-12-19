from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-234',
    series='Tokyo · Tahap 9 · Aturan publik',
    goals=[
        'mengungkapkan harapan tulus yang terasa sulit terwujud memakai 〜ないものか',
        'menyampaikan nasihat umum atau norma moral memakai 〜ものではない',
        'mengenal kosakata etika, tata krama, sanksi, dan introspeksi diri',
        'membaca dan menulis 5 kanji N2: 序 徳 罰 厳 省',
    ],
    warmup=[
        fill('古い畳のじょうたいは、毎日わるくなるばかりです', 'ばかりです', lead='Lengkapi:', hint='terus memburuk'),
        fill('ほうていで写真をとるべからずと書いてあります', 'べからず', lead='Lengkapi:', hint='dilarang keras'),
        fill('学校のきそくに違反すべからずという決まりです', 'べからず', lead='Lengkapi:', hint='dilarang keras'),
    ],
    vocab=[
        ('Etika dan tenggang rasa', ['doutoku', 'manaa', 'rinri', 'hairyo', 'joushiki', 'sonchou', 'jikaku']),
        ('Sanksi dan introspeksi', ['shobatsu', 'chuukoku', 'genshu', 'hansei', 'koudou', 'genkaku']),
    ],
    trace=['manaa', 'rinri'],
    spell=['hansei', 'hairyo'],
    patterns=[
        Pattern(
            'nai-mono-ka',
            '〜ないものか: tidak bisakah ya ...?',
            'V(ない / potensial ない) + ものか / ものでしょうか',
            examples=['公共のマナーがもっとよくならないものでしょうか', '処罰なしで規律をまもれないものでしょうか'],
            body='Pola *〜ないものか* mengungkapkan harapan kuat pembicara agar sesuatu terjadi, disertai kesan bahwa hal itu sulit terwujud. Di percakapan sopan atau tulisan publik, akhiran *ものでしょうか* terdengar lebih halus dan reflektif.',
            tips=[
                'Sering memakai bentuk potensial negatif seperti まもれない atau perubahan よくならない, 守るようにならない.',
                'Ini bukan pertanyaan meminta informasi, melainkan keluhan halus atau seruan harapan yang tidak menuntut jawaban langsung.',
            ],
            exercise=[
                fill('公共のマナーがもっとよくならないものでしょうか', 'ものでしょうか', hint='tidak bisakah ya'),
                order('処罰なしで規律をまもれないものでしょうか', ['処罰なしで', '規律を', 'まもれない', 'ものでしょうか']),
                write('Tulis: "Tidak bisakah ya mematuhi disiplin tanpa sanksi hukuman?"', '処罰なしで規律をまもれないものでしょうか'),
            ],
        ),
        Pattern(
            'mono-dewa-nai',
            '〜ものではない: tidak sepantasnya ...',
            'V(kamus) + ものではない / ものではありません',
            examples=['公共の場所でマナーに違反するものではありません', '反省せずにうそをつくものではありません'],
            body='Pola *〜ものではない* menyampaikan larangan moral, norma sosial, atau nasihat umum ("secara akal sehat tidak sepantasnya melakukan ..."). Nuansanya lebih lembut dan mendidik dibandingkan べからず.',
            tips=[
                'Cocok untuk mengingatkan orang lain tentang etika umum seperti マナー, akal sehat, atau kejujuran.',
                'Hindari memakai pola ini untuk peraturan administratif sempit (seperti jam buka toko); fokusnya pada nilai moral.',
            ],
            exercise=[
                fill('公共の場所でマナーに違反するものではありません', 'ものではありません', hint='tidak sepantasnya'),
                order('反省せずにうそをつくものではありません', ['反省せずに', 'うそをつく', 'ものでは', 'ありません']),
                write('Tulis: "Tidak sepantasnya berbohong tanpa mau berintrospeksi."', '反省せずにうそをつくものではありません'),
            ],
        ),
    ],
    kanji_words={
        '序': [('秩序', 'ちつじょ', 'ketertiban umum')],
        '徳': [('道徳', 'どうとく', 'moral, etika')],
        '罰': [('処罰', 'しょばつ', 'sanksi, hukuman')],
        '厳': [('厳守', 'げんしゅ', 'kepatuhan ketat')],
        '省': [('反省', 'はんせい', 'introspeksi')],
    },
    dialog={
        'title': 'Bicara soal tata krama di stasiun',
        'intro': 'Sambil menunggu kereta di peron Tokyo pada jam sibuk, Rina dan Tanaka mengomentari poster tata krama serta pentingnya kesadaran bersama di ruang publik.',
        'lines': [
            ('Rina', '公共のマナーがもっとよくならないものでしょうか'),
            ('Tanaka', '処罰なしで規律をまもれないものでしょうか'),
            ('Rina', '皆が道徳を守るようにならないものでしょうか'),
            ('Tanaka', '公共の場所でマナーに違反するものではありません'),
            ('Rina', 'じょうしきのない行動をするものではありません'),
        ],
        'questions': [
            ask('Apa harapan Rina tentang semua orang?', 'Ia berharap semua orang mau menjaga etika moral (皆が道徳を守るようにならないものでしょうか).'),
            ask('Apa nasihat Tanaka tentang tempat umum?', 'Di tempat umum tidak sepantasnya melanggar tata krama (公共の場所でマナーに違反するものではありません).'),
        ],
    },
    culture=[
        (
            'Poster マナー ikonik di jaringan Tokyo Metro',
            'Sejak 1974, Tokyo Metro secara rutin memasang poster kampanye マナー bergambar kreatif setiap bulan. Alih-alih memerintah kasar, ilustrasinya mengingatkan penumpang agar memelankan suara, memberi kursi, dan menjaga ransel.',
        ),
        (
            'Budaya antre tertib di peron kereta Tokyo',
            'Di hampir semua stasiun 東京, tanda di lantai peron membagi barisan penumpang yang hendak naik di sisi kanan dan kiri pintu. Penumpang menunggu orang di dalam keluar dulu sehingga 秩序 tetap terjaga meski jam sibuk.',
        ),
    ],
    final=[
        read('皆が道徳を守るようにならないものでしょうか'),
        read('じょうしきのない行動をするものではありません'),
        write('Tulis: "Tidak bisakah ya tata krama publik menjadi lebih baik?"', '公共のマナーがもっとよくならないものでしょうか'),
        kanji_write(('ちつじょ', '秩序'), ('どうとく', '道徳'), ('しょばつ', '処罰'), ('げんしゅ', '厳守'), ('はんせい', '反省')),
    ],
    can=[
        'mengungkapkan harapan tulus yang terasa sulit memakai 〜ないものか',
        'menyampaikan nasihat moral dan norma umum memakai 〜ものではない',
        'membaca dan menulis kanji 序 徳 罰 厳 省',
    ],
)
