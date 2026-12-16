from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-115',
    series='Osaka · Tahap 10 · Cuaca dan kejadian',
    goals=[
        'menyatakan tujuan berupa keadaan ("supaya ...") memakai V(kamus/ない)ように',
        'menyatakan persetujuan setengah hati ("bukannya tidak ...") dengan V(ない)ことはない',
        'mengenal kosakata kehati-hatian sehari-hari dan kemampuan potensial',
        'membaca dan menulis 5 kanji N3: 込 顔 宿 覚 留',
    ],
    warmup=[
        fill('外に出たとたん、雨がふりだしました', 'とたん', lead='Lengkapi:', hint='begitu'),
        fill('会議の最中に電話がかかってきました', '最中', lead='Lengkapi:', hint='tengah-tengah'),
        fill('試合の最中に雨がふりだしました', '試合', lead='Lengkapi:', hint='pertandingan'),
    ],
    vocab=[
        ('Tujuan agar tidak lalai', ['okurenai', 'memo', 'ookiku', 'hikanai', 'joutai', 'kouritsu', 'meikaku']),
        ('Kemampuan (bentuk negatif)', ['taberarenai', 'ikenai', 'yomenai', 'bunkatsu', 'touitsu', 'chousei']),
    ],
    trace=['memo', 'ookiku'],
    spell=['hikanai', 'yomenai'],
    patterns=[
        Pattern(
            'youni-mokuteki',
            'V(kamus/ない)ように: supaya ... (tujuan keadaan)',
            'V(potensial / ない / non-kehendak) + ように + usaha',
            examples=['忘れないようにメモをします', '遅れないように早く出ます', '聞こえるように大きな声で話します'],
            body='Pakai *〜ように* di belakang bentuk *ない* (*忘れないように*, *遅れないように*) atau kata kerja potensial/keadaan (*聞こえるように*) untuk menyatakan tujuan dari usaha yang kita lakukan.',
            tips=[
                'Bedakan ように (untuk kata kerja keadaan/potensial/negatif) dengan ために (untuk aksi yang bisa kita kendalikan langsung oleh subjek sama).',
            ],
            exercise=[
                fill('忘れないようにメモをします', 'ように', hint='supaya'),
                order('遅れないように早く出ます', ['遅れない', 'ように', '早く', '出ます']),
                write('Tulis: "Saya bicara dengan suara keras supaya terdengar."', '聞こえるように大きな声で話します'),
            ],
        ),
        Pattern(
            'nai-koto-wa-nai',
            'V(ない)ことはない: bukannya tidak ... (bisa sih, tapi ...)',
            'V(ない) + ことはないです',
            examples=['なっとうは食べられないことはないです', '自転車で行けないことはないです'],
            body='Negatif ganda *〜ないことはないです* berarti "bukannya tidak bisa" atau "bisa saja sih, meski tidak terlalu antusias/mudah". Nuansanya lembut dan tidak sepenuhnya positif maupun negatif.',
            tips=[
                'Perhatikan dua unsur negatifnya: 食べられない (tidak bisa makan) + ことはない (bukannya tidak) = masih bisa makan, walaupun kurang suka.',
            ],
            exercise=[
                fill('自転車で行けないことはないです', 'ことはないです', hint='bukannya tidak'),
                order('なっとうは食べられないことはないです', ['なっとうは', '食べられない', 'ことはないです']),
                write('Tulis: "Kanji bukannya tidak bisa saya baca."', 'かんじは読めないことはないです'),
            ],
        ),
    ],
    kanji_words={
        '込': [('申し込み', 'もうしこみ', 'pendaftaran')],
        '顔': [('顔', 'かお', 'wajah')],
        '宿': [('宿題', 'しゅくだい', 'PR')],
        '覚': [('覚える', 'おぼえる', 'mengingat, menghafal')],
        '留': [('留学', 'りゅうがく', 'kuliah di luar negeri')],
    },
    dialog={
        'title': 'Persiapan membantu tetangga',
        'intro': 'Rina dan Yuki bersiap-siap menghadiri kegiatan warga di lingkungan apartemen sambil mengobrol tentang natto dan cara mencatat jadwal.',
        'lines': [
            ('Rina', '忘れないようにメモをします'),
            ('Yuki', '遅れないように早く出ます'),
            ('Rina', 'かぜを引かないようにあつぎをします'),
            ('Yuki', 'なっとうは食べられないことはないです'),
            ('Rina', '自転車で行けないことはないです'),
        ],
        'questions': [
            ask('Apa yang dilakukan Rina supaya tidak lupa dan tidak masuk angin?', 'Ia mencatat (メモをします) dan memakai baju tebal (あつぎをします).'),
            ask('Apakah Yuki benar-benar benci natto atau masih bisa memakannya?', 'Ia masih bisa memakannya, walau tidak terlalu suka (食べられないことはないです).'),
        ],
    },
    culture=[
        (
            'Sisi sopan dari jawaban setengah setuju di Jepang',
            'Orang Jepang jarang menolak atau menjawab terlalu mentah. Ungkapan seperti 食べられないことはないです memungkinkan kita tetap jujur tanpa membuat tuan rumah merasa tidak enak.',
        ),
        (
            'Bersepeda di kota datar Osaka',
            'Sebagian besar pusat Osaka berpermukaan datar, sehingga sepeda menjadi alat transportasi harian andalan warga untuk ke stasiun, pasar, atau membantu tetangga.',
        ),
    ],
    final=[
        read('かぜを引かないようにあつぎをします'),
        read('なっとうは食べられないことはないです'),
        write('Tulis: "Saya mencatat supaya tidak lupa."', '忘れないようにメモをします'),
        kanji_write(('もうしこみ', '申し込み'), ('かお', '顔'), ('しゅくだい', '宿題'), ('おぼえる', '覚える'), ('りゅうがく', '留学')),
    ],
    can=[
        'menyatakan tujuan berupa keadaan memakai V(kamus/ない)ように',
        'mengungkapkan persetujuan lembut memakai V(ない)ことはないです',
        'membaca dan menulis kanji 込 顔 宿 覚 留',
    ],
)
