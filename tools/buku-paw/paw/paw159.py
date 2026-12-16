from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-159',
    series='Nagoya · Tahap 8 · Kereta masa depan',
    goals=[
        'menyatakan keadaan sedang tidak memungkinkan ("bukan saatnya ...") memakai 〜どころではない',
        'menyatakan kekhawatiran akibat buruk ("bisa-bisa ...") dengan V(ます)かねない',
        'mengenal kosakata usaha keras, penilaian, penanganan, dan penyebab masalah',
        'membaca dan menulis 5 kanji N3: 努 判 処 欠 原',
    ],
    warmup=[
        fill('お客さんの要望にこたえて、新しい車を作りました', 'にこたえて', lead='Lengkapi:', hint='memenuhi'),
        fill('名前と住所を書き込みます', '込みます', lead='Lengkapi:', hint='mengisi ke dalam'),
        fill('彼は責任が私にあると思い込んでいました', '責任', lead='Lengkapi:', hint='tanggung jawab'),
    ],
    vocab=[
        ('Kesibukan dan usaha', ['doryoku', 'kesseki', 'isogashikute', 'itakute', 'naosu', 'mochiageru', 'orosu']),
        ('Penilaian dan risiko', ['handan', 'gen-in', 'taisho', 'okoshi', 'nari', 'sousa', 'kowareru', 'moeru']),
    ],
    trace=['doryoku', 'handan'],
    spell=['kesseki', 'taisho'],
    patterns=[
        Pattern(
            'dokoro-dewa-nai',
            '〜どころではない: bukan saatnya / boro-boro bisa ...',
            'N / V(kamus) + どころではありません',
            examples=['忙しくて、旅行どころではありません', 'テストの前で、遊ぶどころではありません'],
            body='Gunakan *〜どころではありません* ketika kondisi saat ini terlalu sibuk, sakit, atau genting sehingga mustahil memikirkan hal di depan ("saking sibuknya, bukan saatnya liburan", "perut sakit, boro-boro makan").',
            tips=[
                'Bedakan どころか ("bukannya A, malah B") dengan どころではありません ("keadaannya sama sekali tidak memungkinkan untuk A").',
            ],
            exercise=[
                fill('忙しくて、旅行どころではありません', 'どころではありません', hint='bukan saatnya'),
                order('テストの前で、遊ぶどころではありません', ['テストの前で、', '遊ぶ', 'どころでは', 'ありません']),
                write('Tulis: "Tidak punya uang, bukan saatnya belanja."', 'お金がないので、買い物どころではありません'),
            ],
        ),
        Pattern(
            'kanenai',
            'V(ます)かねない: bisa-bisa terjadi (hal buruk)',
            'V(akar ます) + かねません',
            examples=['適当な判断は事故を起こしかねません', '対処が遅いと、大きな問題になりかねません'],
            body='Tempelkan *かねません* pada akar *ます* untuk memperingatkan adanya risiko buruk bila suatu kelalaian dibiarkan ("penilaian asal-asalan bisa-bisa menimbulkan kecelakaan").',
            tips=[
                'Meski berbentuk negatif (かねない), artinya positif-khawatir: "sangat mungkin bisa terjadi (hal yang tidak diinginkan)".',
            ],
            exercise=[
                fill('適当な判断は事故を起こしかねません', 'かねません', hint='bisa-bisa'),
                order('対処が遅いと、大きな問題になりかねません', ['対処が', '遅いと、', '大きな問題に', 'なりかねません']),
                write('Tulis: "Penilaian asal-asalan bisa-bisa menimbulkan kecelakaan."', '適当な判断は事故を起こしかねません'),
            ],
        ),
    ],
    kanji_words={
        '努': [('努力', 'どりょく', 'usaha keras')],
        '判': [('判断', 'はんだん', 'penilaian')],
        '処': [('対処', 'たいしょ', 'penanganan')],
        '欠': [('欠席', 'けっせき', 'absen')],
        '原': [('原いん', 'げんいん', 'penyebab')],
    },
    dialog={
        'title': 'Keselamatan kerja di proyek kereta',
        'intro': 'Menjelang proyek kereta berkecepatan tinggi di Nagoya, Sato dan Kenji membahas jadwal padat serta standar keselamatan.',
        'lines': [
            ('Kenji', '忙しくて、旅行どころではありません'),
            ('Rina', 'テストの前で、遊ぶどころではありません'),
            ('Sato', '適当な判断は事故を起こしかねません'),
            ('Sato', '対処が遅いと、大きな問題になりかねません'),
            ('Kenji', 'お金がないので、買い物どころではありません'),
        ],
        'questions': [
            ask('Kenapa Kenji tidak sempat liburan dan tidak bisa belanja?', 'Karena terlalu sibuk (忙しくて) dan tidak punya uang (お金がないので).'),
            ask('Dua hal apa yang bisa berujung buruk menurut peringatan Sato?', 'Penilaian asal-asalan bisa menimbulkan kecelakaan, dan penanganan lambat bisa menjadi masalah besar.'),
        ],
    },
    culture=[
        (
            'Standar "shisa kanko" di perkeretaapian Jepang',
            'Masinis dan petugas stasiun di Jepang menerapkan kebiasaan menunjuk dan melafalkan sinyal (shisa kanko) untuk mencegah 適当な判断 agar risiko kecelakaan bisa ditekan nyaris nol.',
        ),
        (
            'Arti dua arah kata てきとう',
            'Kata 適当 sebenarnya bisa berarti "cocok / sesuai" (dalam konteks resmi), tetapi dalam percakapan sehari-hari seperti 適当な判断 sering bermakna "asal-asalan / sembarangan". Perhatikan konteks kalimatnya!',
        ),
    ],
    final=[
        read('テストの前で、遊ぶどころではありません'),
        read('対処が遅いと、大きな問題になりかねません'),
        write('Tulis: "Saking sibuknya, bukan saatnya liburan."', '忙しくて、旅行どころではありません'),
        kanji_write(('どりょく', '努力'), ('はんだん', '判断'), ('たいしょ', '対処'), ('けっせき', '欠席')),
    ],
    can=[
        'menyatakan situasi tidak memungkinkan untuk sesuatu memakai 〜どころではありません',
        'memperingatkan risiko akibat buruk memakai V(ます)かねません',
        'membaca dan menulis kanji 努 判 処 欠 原',
    ],
)
