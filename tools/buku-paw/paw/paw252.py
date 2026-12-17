from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-252',
    series='Sendai · Tahap 6 · Zao & Satwa',
    goals=[
        'menekankan hanya N yang mampu mencapainya memakai Nにしてはじめて',
        'menyatakan situasi V yang tak tertahankan memakai Vてはかなわない',
        'mengenal kosakata Pegunungan Zao, pohon es, dan aneka satwa liar Tohoku',
        'membaca dan menulis 5 kanji N2: 角 爪 巣 鹿 熊',
    ],
    warmup=[
        fill('去年にひきつづき、今年も和室でお茶をのみます', 'にひきつづき', lead='Lengkapi:', hint='melanjutkan'),
        fill('蔵王の山はきれいな景色にことかきません', 'にことかきません', lead='Lengkapi:', hint='tak pernah kurang'),
        fill('仙台の旅行はおいしい食べ物とお土産にことかきません', 'にことかきません', lead='Lengkapi:', hint='tak pernah kurang'),
    ],
    vocab=[
        ('Zao dan alam', ['juhyou', 'okama', 'kinuorimono', 'subako', 'sudachi', 'kegawa']),
        ('Satwa rimba', ['shikanotsuno', 'kojika', 'koguma', 'saru', 'tanuki', 'usagi', 'kamoshika']),
    ],
    trace=['juhyou', 'kojika'],
    spell=['saru', 'usagi'],
    patterns=[
        Pattern(
            'ni-shite-hajimete',
            'Nにしてはじめて: hanya pada / oleh N barulah ...',
            'N (orang ahli / tempat istimewa) + にしてはじめて、 + hasil unik',
            examples=['職人にしてはじめて、この絹織物がつくれます', '蔵王にしてはじめて、このすばらしい景色にであえます'],
            body='Pola *にしてはじめて* menegaskan bahwa *hanya N saja*, bukan yang lain, yang mampu mencapai atau menghasilkan hal istimewa. Nadanya kagum dan sering memakai bentuk potensial.',
            tips=[
                'N berupa sosok ahli atau tempat bernilai tinggi (職人, 蔵王, 豊かな森).',
                'Sering diikuti bentuk potensial seperti つくれます atau であえます.',
            ],
            exercise=[
                fill('職人にしてはじめて、この絹織物がつくれます', 'にしてはじめて', hint='hanya ... yang bisa'),
                order('蔵王にしてはじめて、このすばらしい景色にであえます', ['蔵王', 'にしてはじめて、', 'このすばらしい景色', 'にであえます']),
                write('Tulis: "Hanya di Gunung Zao kita jumpai pemandangan ini."', '蔵王にしてはじめて、このすばらしい景色にであえます'),
            ],
        ),
        Pattern(
            'te-wa-kanawanai',
            'Vてはかなわない: tak sanggup kalau sampai V',
            'Vて / いAくて / なA・Nで + はかなわない (sopan: はかないません)',
            examples=['蔵王で毎日雪がふってはかないません', '山の道で熊にあってはかないません'],
            body='Pola *てはかなわない* mengungkapkan rasa *amat repot dan tak tertahankan* bila keadaan V terjadi ("tak sanggup kalau ..."). Sering dipakai untuk cuaca ekstrem atau bahaya.',
            tips=[
                'Bagian depan memuat situasi yang dihindari (毎日雪がふって, 熊にあって, 霧がでて).',
                'Bentuk sopannya adalah かないません seperti pada contoh di atas.',
            ],
            exercise=[
                fill('蔵王で毎日雪がふってはかないません', 'てはかないません', hint='tak sanggup kalau'),
                order('山の道で熊にあってはかないません', ['山の道で', '熊に', 'あっては', 'かないません']),
                write('Tulis: "Saya tak sanggup kalau bertemu beruang di jalan."', '山の道で熊にあってはかないません'),
            ],
        ),
    ],
    kanji_words={
        '角': [('鹿の角', 'しかのつの', 'tanduk rusa')],
        '爪': [('爪', 'つめ', 'cakar, kuku')],
        '巣': [('鳥の巣', 'とりのす', 'sarang burung')],
        '鹿': [('鹿', 'しか', 'rusa')],
        '熊': [('熊', 'くま', 'beruang')],
    },
    dialog={
        'title': 'Pemandangan Zao dan satwa gunung',
        'intro': 'Menjelang pendakian di Pegunungan Zao, Rina dan Tanaka mengagumi alam dan membahas hal yang perlu diwaspadai.',
        'lines': [
            ('Tanaka', '蔵王にしてはじめて、このすばらしい景色にであえます'),
            ('Rina', '豊かな森にしてはじめて、子鹿や子熊がそだちます'),
            ('Tanaka', '山の道で熊にあってはかないません'),
            ('Rina', 'じゅひょうのまえで霧がでてはかないません'),
            ('Tanaka', '蔵王の森は鳥の巣をみる場所にことかきません'),
        ],
        'questions': [
            ask('Di mana anak rusa dan anak beruang bisa tumbuh menurut Rina?', 'Hanya di hutan yang subur (豊かな森にしてはじめて、子鹿や子熊がそだちます).'),
            ask('Apa dua hal yang tidak ingin dialami Tanaka dan Rina di Zao?', 'Bertemu beruang di jalan gunung dan melihat kabut turun di depan pohon es (juhyou).'),
        ],
    },
    culture=[
        (
            'Juhyou, "monster salju" Pegunungan Zao',
            'Di musim dingin, angin barat laut meniup air superdingin ke cemara Zao hingga membeku berlapis. Fenomena ini disebut *juhyou* ("monster salju") yang terkenal di Jepang.',
        ),
        (
            'Danau Kawah Okama dan satwa Tohoku',
            'Saat hangat, Zao menampilkan Danau Kawah Okama hijau zamrud. Hutannya dihuni rubah, monyet, dan *kamoshika* (kambing hutan Jepang) yang dilindungi.',
        ),
    ],
    final=[
        read('職人にしてはじめて、この絹織物がつくれます'),
        read('じゅひょうのまえで霧がでてはかないません'),
        write('Tulis: "Hanya di hutan subur anak rusa dan beruang tumbuh."', '豊かな森にしてはじめて、子鹿や子熊がそだちます'),
        kanji_write(('しかのつの', '鹿の角'), ('つめ', '爪'), ('とりのす', '鳥の巣'), ('しか', '鹿'), ('くま', '熊')),
    ],
    can=[
        'menekankan keunikan yang hanya bisa dicapai oleh N memakai Nにしてはじめて',
        'menyatakan situasi yang tak tertahankan bila terjadi memakai Vてはかなわない',
        'membaca dan menulis kanji 角 爪 巣 鹿 熊',
    ],
)
