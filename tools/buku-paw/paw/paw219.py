from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-219',
    series='Tokyo · Tahap 2 · Shibuya dan Asakusa',
    goals=[
        'mengungkapkan rasa sedikit lega ("setidaknya masih mending") memakai 〜だけましだ',
        'menenangkan atau merendah ("bukan hal besar sampai ...") memakai 〜ほどのことではない',
        'mengenal kosakata tren mode, gedung pencakar langit, dan toko legendaris',
        'membaca dan menulis 5 kanji N2: 魅 憧 驚 純 粋',
    ],
    warmup=[
        fill('他の予定はさておき、まずあさくさへ行きます', 'はさておき', lead='Lengkapi:', hint='kesampingkan dulu'),
        fill('渋谷は最先端の町だけのことはあります', 'だけのことはあります', lead='Lengkapi:', hint='memang sepadan'),
        fill('買い物はさておき、上野の柳を見ます', 'はさておき', lead='Lengkapi:', hint='kesampingkan dulu'),
    ],
    vocab=[
        ('Tren dan pusat keramaian', ['ryuukou', 'hankagai', 'fukusou', 'hanayaka', 'saishin', 'senren', 'tenpo']),
        ('Kesan dan toko berkelas', ['akogareru', 'odoroku', 'junsui', 'shinise', 'kousoubiru', 'koukyuu']),
    ],
    trace=['shinise', 'tenpo'],
    spell=['odoroku', 'koukyuu'],
    patterns=[
        Pattern(
            'dake-mashi-da',
            '〜だけましだ: setidaknya masih mending',
            'V・いA(biasa) / なA(な) / N(である) + だけましだ',
            examples=['驚くほど忙しいけど、仕事があるだけましです', '流行の店は高いけど、駅に近いだけましです'],
            body='Pola *〜だけましだ* menggambarkan rasa lega yang terbatas: situasinya tidak ideal, tetapi masih lebih baik dibandingkan keadaan yang lebih buruk. Biasanya didahului klausa keluhan dengan *けど* atau *が* lalu diikuti satu sisi positif.',
            tips=[
                'Dalam ragam sopan, だけましだ berubah menjadi だけましです. Jangan lupa menambahkan な setelah kata sifat な (静かなだけましです).',
                'Pola ini bernuansa "menghibur diri", bukan pujian penuh; cocok untuk keadaan pas-pasan yang tetap patut disyukuri.',
            ],
            exercise=[
                fill('驚くほど忙しいけど、仕事があるだけましです', 'だけましです', hint='masih mending'),
                order('流行の店は高いけど、駅に近いだけましです', ['流行の店は', '高いけど、', '駅に近い', 'だけましです']),
                write('Tulis: "Toko tren itu mahal, tapi mending dekat stasiun."', '流行の店は高いけど、駅に近いだけましです'),
            ],
        ),
        Pattern(
            'hodo-no-koto-dewa-nai',
            '〜ほどのことではない: bukan hal besar sampai ...',
            'V(kamus) / N + ほどのことではない',
            examples=['しにせの値段は心配するほどのことではありません', '高層ビルにあがるほどのことではありません'],
            body='Pola *〜ほどのことではない* dipakai untuk mengecilkan kekhawatiran atau menyatakan suatu hal tidak cukup serius sampai perlu tindakan tertentu. Di percakapan, pola ini sangat sering dipakai untuk menenangkan lawan bicara.',
            tips=[
                'Dalam bentuk sopan, akhiran menjadi ほどのことではありません, dan di percakapan santai sering terdengar sebagai *hodo no koto ja nai*.',
                'Sering menempel pada kata kerja seperti 心配する (tidak perlu sampai cemas) atau tindakan khusus seperti あがる.',
            ],
            exercise=[
                fill('しにせの値段は心配するほどのことではありません', 'ほどのことではありません', hint='bukan hal besar'),
                order('高層ビルにあがるほどのことではありません', ['高層ビルに', 'あがる', 'ほどのことでは', 'ありません']),
                write('Tulis: "Itu bukan hal besar sampai harus naik ke gedung pencakar langit."', '高層ビルにあがるほどのことではありません'),
            ],
        ),
    ],
    kanji_words={
        '魅': [('魅力', 'みりょく', 'daya tarik')],
        '憧': [('憧れる', 'あこがれる', 'mendambakan')],
        '驚': [('驚く', 'おどろく', 'terkejut')],
        '純': [('純粋', 'じゅんすい', 'murni')],
        '粋': [('純粋', 'じゅんすい', 'murni')],
    },
    dialog={
        'title': 'Melihat toko tren dan toko legendaris',
        'intro': 'Sambil berjalan dari kawasan Shibuya menuju deretan toko lama di dekat Ginza, Rina dan Tanaka bertukar cerita soal biaya hidup, toko tren, dan kesibukan kerja.',
        'lines': [
            ('Rina', '渋谷は最先端の町だけのことはあります'),
            ('Tanaka', '流行の店は高いけど、駅に近いだけましです'),
            ('Rina', '憧れる銀座の部屋はせまいけど、静かなだけましです'),
            ('Tanaka', 'しにせの値段は心配するほどのことではありません'),
            ('Rina', '驚くほど忙しいけど、仕事があるだけましです'),
        ],
        'questions': [
            ask('Apa sisi positif kamar impian di Ginza menurut Rina?', 'Meskipun sempit, setidaknya kamar itu tenang (憧れる銀座の部屋はせまいけど、静かなだけましです).'),
            ask('Bagaimana Tanaka menenangkan Rina soal harga di toko legendaris?', 'Ia bilang harganya bukan hal yang perlu dicemaskan (しにせの値段は心配するほどのことではありません).'),
        ],
    },
    culture=[
        (
            'Shibuya Scramble dan denyut 流行 Tokyo',
            'Di depan Stasiun 渋谷, penyeberangan Scramble menjadi simbol pusat tren Jepang. Ribuan orang melintas serempak saat lampu hijau, dikelilingi layar raksasa, gedung mode, dan pusat budaya pop anak muda.',
        ),
        (
            'Toko legendaris しにせ di tengah pencakar langit',
            'Di kawasan Nihonbashi, Asakusa, dan Ginza, banyak しにせ yang telah bertahan lebih dari seratus tahun. Toko kue *wagashi*, alat tulis, atau kain kimono ini hidup berdampingan tepat di bawah gedung 高層ビル.',
        ),
    ],
    final=[
        read('憧れる銀座の部屋はせまいけど、静かなだけましです'),
        read('純粋な質問なので、心配するほどのことではありません'),
        write('Tulis: "Sibuknya bikin terkejut, tapi mending masih ada kerja."', '驚くほど忙しいけど、仕事があるだけましです'),
        kanji_write(('みりょく', '魅力'), ('あこがれる', '憧れる'), ('おどろく', '驚く'), ('じゅんすい', '純粋')),
    ],
    can=[
        'mengungkapkan rasa lega terbatas memakai 〜だけましだ',
        'menenangkan atau mengecilkan persoalan memakai 〜ほどのことではない',
        'membaca dan menulis kanji 魅 憧 驚 純 粋',
    ],
)
