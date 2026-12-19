from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-112',
    series='Osaka · Tahap 8 · Rencana dan rapat',
    goals=[
        'menyatakan berpura-pura melakukan sesuatu memakai V(biasa)ふりをする',
        'mengungkapkan sindiran atau kekesalan ("padahal ..., kok ...") dengan 〜くせに',
        'mengenal kosakata komedi manzai Osaka dan ungkapan keluhan santai',
        'membaca dan menulis 5 kanji N3: 失 差 横 呼 達',
    ],
    warmup=[
        fill('お客さんにたいしてていねいに話します', 'にたいして', lead='Lengkapi:', hint='terhadap'),
        fill('このあんけんにかんしてしりょうを送りました', 'にかんして', lead='Lengkapi:', hint='mengenai'),
        fill('ちょうさにかんして質問があります', '質問', lead='Lengkapi:', hint='pertanyaan'),
    ],
    vocab=[
        ('Panggung komedi Osaka', ['manzai', 'geinin', 'okotta', 'wakaranai', 'shitteiru', 'joudan', 'honki', 'himitsu']),
        ('Protes dan keluhan', ['iwanai', 'dekinai', 'monku', 'nanimo', 'shinai', 'fuman', 'shitsubou']),
    ],
    trace=['manzai', 'geinin'],
    spell=['monku', 'nanimo'],
    patterns=[
        Pattern(
            'furi',
            'V(た/ない)ふりをする: berpura-pura',
            'V(biasa) + ふりをします',
            examples=['知らないふりをしました', '寝ているふりをしました'],
            body='Gunakan *ふりをします* di belakang kata kerja bentuk biasa (*知らない*, *ねている*, *怒った*) untuk menyatakan seseorang berakting atau berpura-pura melakukan sesuatu.',
            tips=[
                'Untuk kata benda, pakai の di depan ふり, sedangkan kata kerja langsung menempel tanpa の (seperti 知らないふり atau ねているふり).',
            ],
            exercise=[
                fill('知らないふりをしました', 'ふり', hint='pura-pura'),
                order('まんざいでは分からないふりをします', ['まんざいでは', '分からない', 'ふりを', 'します']),
                write('Tulis: "Pelawak itu pura-pura marah."', 'げいにんは怒ったふりをしました'),
            ],
        ),
        Pattern(
            'kuseni',
            '〜くせに: padahal ..., kok ... (nada kesal)',
            'V(biasa) / A / N + の + くせに + sindiran',
            examples=['知っているくせに言わない', 'できないくせにもんくを言う', '何もしないくせにもんくを言う'],
            body='Pola *〜くせに* mirip *のに* ("padahal"), tetapi jauh lebih tajam karena mengandung rasa kesal, kritik, atau sindiran terhadap seseorang yang ucapannya tidak cocok dengan tindakannya.',
            tips=[
                'Jangan gunakan 〜くせに kepada atasan atau dalam situasi formal karena terdengar kasar dan menuduh.',
            ],
            exercise=[
                fill('知っているくせに言わない', 'くせに', hint='padahal (kesal)'),
                order('何もしないくせにもんくを言う', ['何も', 'しないくせに', 'もんくを', '言う']),
                write('Tulis: "Padahal nggak bisa, kok protes melulu."', 'できないくせにもんくを言う'),
            ],
        ),
    ],
    kanji_words={
        '失': [('失礼します', 'しつれいします', 'permisi (masuk/pamit)')],
        '差': [('差す', 'さす', 'memakai (payung)')],
        '横': [('横', 'よこ', 'samping')],
        '呼': [('呼ぶ', 'よぶ', 'memanggil')],
        '達': [('配達', 'はいたつ', 'pengantaran')],
    },
    dialog={
        'title': 'Nonton panggung manzai di Namba',
        'intro': 'Kenji dan Yuki menonton pertunjukan komedi manzai di Osaka sambil menirukan celetukan para pelawaknya.',
        'lines': [
            ('Yuki', 'まんざいでは分からないふりをします'),
            ('Kenji', '知らないふりをしました'),
            ('Yuki', '知っているくせに言わない'),
            ('Kenji', '何もしないくせにもんくを言う'),
            ('Yuki', '寝ているふりをしました'),
        ],
        'questions': [
            ask('Peran pura-pura apa yang sering muncul di panggung manzai menurut Yuki?', 'Pura-pura tidak mengerti (分からないふりをします).'),
            ask('Apa nuansa kalimat Kenji yang memakai 〜くせに?', 'Nada kesal atau menyindir: padahal tidak melakukan apa-apa, tetapi tetap protes.'),
        ],
    },
    culture=[
        (
            'Osaka, ibu kota komedi まんざい',
            'まんざい adalah komedi duet khas Osaka yang dimainkan oleh dua げいにん: satu peran "boke" (sengaja melucu atau pura-pura salah paham) dan satu peran "tsukkomi" (cepat menimpali dengan celetukan tajam).',
        ),
        (
            'Teater komedi di kawasan Namba',
            'Kawasan Namba di selatan Osaka memiliki teater komedi legendaris seperti Namba Grand Kagetsu, tempat penonton lokal dan wisatawan datang setiap hari untuk menonton pertunjukan まんざい secara langsung.',
        ),
    ],
    final=[
        read('まんざいでは分からないふりをします'),
        read('知っているくせに言わない'),
        write('Tulis: "Saya pura-pura tidur."', '寝ているふりをしました'),
        kanji_write(('しつれいします', '失礼します'), ('さす', '差す'), ('よこ', '横'), ('よぶ', '呼ぶ'), ('はいたつ', '配達')),
    ],
    can=[
        'menyatakan berpura-pura memakai V(biasa)ふりをします',
        'memahami dan memakai nada sindiran 〜くせに dengan tepat',
        'membaca dan menulis kanji 失 差 横 呼 達',
    ],
)
