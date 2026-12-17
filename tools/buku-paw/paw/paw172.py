from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-172',
    series='Shizuoka · Tahap 2 · Teh & Sungai',
    goals=[
        'membuat perumpamaan hidup ("seakan-akan ...") memakai 〜かのように',
        'menyatakan perubahan mendadak tepat setelah kejadian dengan Vたかとおもうと',
        'mengenal kosakata Sungai Oi, aliran jernih, perahu kecil, dan jembatan gantung',
        'membaca dan menulis 5 kanji N2: 清 河 滝 澄 舟',
    ],
    warmup=[
        fill('せいちゃは三つの仕事からなります', 'からなります', lead='Lengkapi:', hint='terdiri atas'),
        fill('言うまでもなく、新茶はおいしいです', 'までもなく', lead='Lengkapi:', hint='tanpa perlu'),
        fill('この肥料は三つのざいりょうからなります', 'からなります', lead='Lengkapi:', hint='terdiri atas'),
    ],
    vocab=[
        ('Sungai dan kejernihan air', ['ooigawa', 'shiraito', 'seiryuu', 'kasen', 'sumikiru', 'kiyoi']),
        ('Lembah, arus, dan penyeberangan', ['kobune', 'sawa', 'shizuku', 'asase', 'jouryuu', 'karyuu', 'tsuribashi']),
    ],
    trace=['seiryuu', 'sumikiru'],
    spell=['kobune', 'tsuribashi'],
    patterns=[
        Pattern(
            'ka-no-you-ni',
            '〜かのように: seakan-akan / seolah-olah',
            'V / いA(biasa) · N / なA + である + かのように',
            examples=['しらいとの水は雪であるかのように白いです', '滝は光がふるかのようにみえます'],
            body='Pola *かのように* menggambarkan sesuatu *seakan-akan* seperti hal lain, padahal kenyataannya bukan. Sebelum kata benda atau kata sifat *な*, sisipkan *である* (*雪であるかのように*, *絵であるかのように*) untuk memberi kesan hidup dan resmi.',
            tips=[
                'Pakai かのように saat menjelaskan kata kerja atau kata sifat; untuk menerangkan kata benda di belakangnya, ubah menjadi *ka no you na*.',
                'Sering berpasangan dengan kata kerja pengamatan seperti みえます ("tampak") untuk melukiskan pemandangan alam.',
            ],
            exercise=[
                fill('しらいとの水は雪であるかのように白いです', 'かのように', hint='seakan-akan'),
                order('滝は光がふるかのようにみえます', ['滝は', '光がふる', 'かのように', 'みえます']),
                write('Tulis: "Air terjun itu tampak seakan cahaya turun."', '滝は光がふるかのようにみえます'),
            ],
        ),
        Pattern(
            'ka-to-omou-to',
            'Vたかとおもうと: baru saja V, langsung ...',
            'V(bentuk た) + かとおもうと + perubahan mendadak',
            examples=['雨がふったかとおもうと、すぐにはれました', '風がふいたかとおもうと、つり橋がゆれました'],
            body='Pola *Vたかとおもうと* menyatakan perubahan mendadak yang langsung terjadi tepat sesudah kejadian pertama ("baru saja hujan turun, langsung cerah"). Pola ini dipakai untuk peristiwa cepat yang umumnya di luar kendali pembicara.',
            tips=[
                'Kata kerja di depan harus dalam bentuk lampau た (ふった, でた, ふいた), dan klausa belakang hampir selalu berbentuk lampau pula.',
                'Sering dipakai untuk menggambarkan cuaca pegunungan, angin, atau reaksi alam yang berubah dalam sekejap.',
            ],
            exercise=[
                fill('雨がふったかとおもうと、すぐにはれました', 'かとおもうと', hint='baru saja ... langsung'),
                order('風がふいたかとおもうと、つり橋がゆれました', ['風がふいた', 'かとおもうと、', 'つり橋が', 'ゆれました']),
                write('Tulis: "Baru saja angin bertiup, jembatan gantung goyang."', '風がふいたかとおもうと、つり橋がゆれました'),
            ],
        ),
    ],
    kanji_words={
        '清': [('清流', 'せいりゅう', 'aliran air jernih')],
        '河': [('河川', 'かせん', 'perairan sungai')],
        '滝': [('滝', 'たき', 'air terjun')],
        '澄': [('澄み切る', 'すみきる', 'menjadi sangat jernih')],
        '舟': [('小舟', 'こぶね', 'perahu kecil')],
    },
    dialog={
        'title': 'Cuaca lembah di tepi Sungai Oi',
        'intro': 'Rina dan Tanaka menyusuri lembah Sungai Oi yang airnya jernih kebiruan. Di pegunungan, cuaca bisa berganti cepat sambil mereka menikmati aliran sungai.',
        'lines': [
            ('Rina', 'おおいがわの清流は絵であるかのようにきれいです'),
            ('Tanaka', 'しらいとの水は雪であるかのように白いです'),
            ('Rina', '雲がでたかとおもうと、沢に雨がふりました'),
            ('Tanaka', '雨がふったかとおもうと、すぐにはれました'),
            ('Rina', '風がふいたかとおもうと、つり橋がゆれました'),
        ],
        'questions': [
            ask('Dengan apa Rina membandingkan aliran jernih Sungai Oi?', 'Ia membandingkannya dengan lukisan (おおいがわの清流は絵であるかのようにきれいです).'),
            ask('Apa yang terjadi tepat setelah angin bertiup?', 'Jembatan gantung langsung bergoyang (風がふいたかとおもうと、つり橋がゆれました).'),
        ],
    },
    culture=[
        (
            'Sungai Oi, pembatas alami jalur Tokaido',
            'Sungai Oi mengalir dari Pegunungan Alpen Selatan menuju Teluk Suruga. Pada zaman Edo, tidak ada jembatan besar yang dibangun di sini, sehingga para pelancong menyeberang dipikul petugas sungai (*kawagoe*) saat air sedang surut.',
        ),
        (
            'Jembatan gantung Sumatakyo',
            'Di kawasan hulu Sungai Oi terdapat lembah Sumatakyo yang terkenal dengan jembatan gantung *Yume no Tsuribashi*. Panjangnya sekitar 90 meter di atas danau bendungan berwarna biru kehijauan yang tampak seperti lukisan.',
        ),
    ],
    final=[
        read('おおいがわの清流は絵であるかのようにきれいです'),
        read('雲がでたかとおもうと、沢に雨がふりました'),
        write('Tulis: "Air Shiraito berwarna putih seakan salju."', 'しらいとの水は雪であるかのように白いです'),
        kanji_write(('せいりゅう', '清流'), ('かせん', '河川'), ('たき', '滝'), ('すみきる', '澄み切る'), ('こぶね', '小舟')),
    ],
    can=[
        'membuat perumpamaan hidup memakai 〜かのように',
        'menyatakan perubahan mendadak tepat setelah kejadian dengan Vたかとおもうと',
        'membaca dan menulis kanji 清 河 滝 澄 舟',
    ],
)
