from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-56',
    series='Okayama · Tahap 4 · Rencana dan mencoba',
    goals=[
        'menyatakan ingin mencoba melakukan sesuatu dengan Vてみます dan penekanan せっかく',
        'memberi saran "sebaiknya lakukan ..." memakai Vたほうがいいです',
        'mengenal kosakata perjalanan kapal dan pemeriksaan dokter di klinik',
        'membaca dan menulis 4 kanji: 船 試 病 院',
    ],
    warmup=[
        fill('なおしまで旅館にとまるつもりです', 'つもりです', lead='Lengkapi:', hint='berencana'),
        fill('明日くらしきへ行こう', '行こう', lead='Lengkapi:', hint='ayo pergi'),
        order('ガイドブックでコースを決めよう', ['ガイドブック', 'で', 'コース', 'を', '決めよう']),
    ],
    vocab=[
        ('Mencoba pengalaman baru', ['sekkaku', 'zettai', 'sorosoro', 'notte']),
        ('Klinik dan kesehatan', ['isha', 'kurinikku', 'shinsatsu', 'hokenshou', 'atatakaku-suru', 'yasunda', 'motta']),
    ],
    trace=['sekkaku', 'kurinikku'],
    spell=['zettai', 'isha', 'hokenshou'],
    patterns=[
        Pattern(
            'te-mimasu',
            'Vてみます・せっかく: mencoba melakukan sesuatu',
            'Vて + みます · せっかくだから、〜てみます',
            examples=[
                'きびだんごを作ってみます',
                'せっかくだから、なおしまへ行ってみます',
            ],
            body='Tambahkan *みます* (dalam hiragana) sesudah bentuk て untuk menyatakan *mencoba* suatu hal baru '
                 '(*作ってみます*, *行ってみます*, *乗ってみます*). Kata *せっかく* ("mumpung / sudah susah-susah") sering '
                 'dipakai bersama pola ini saat merasa sayang jika kesempatan dilewatkan.',
            tips=[
                'Jangan menulis みます dengan kanji 見ます pada pola 〜てみます karena artinya "mencoba", bukan "melihat".',
                'せっかくだから berarti "mumpung sudah ada kesempatan / sudah sampai di sini".',
            ],
            exercise=[
                fill('きびだんごを作ってみます', '作ってみます', hint='mencoba membuat'),
                order('せっかくだから、なおしまへ行ってみます', ['せっかく', 'だから、', 'なおしま', 'へ', '行って', 'みます']),
                write('Tulis: "Saya pasti akan mencoba naik kapal."', 'ぜったい船に乗ってみます'),
            ],
        ),
        Pattern(
            'ta-hou-ga-ii',
            'Vたほうがいいです: memberi saran "sebaiknya ..."',
            'V(bentuk た) + ほうがいいです',
            examples=[
                '今日はゆっくり休んだほうがいいです',
            ],
            body='Untuk memberi nasihat atau saran yang tegas tetapi tetap ramah ("sebaiknya lakukan..."), pakai '
                 'kata kerja bentuk lampau (*た*) lalu tambahkan *ほうがいいです* (*休んだほうがいいです*, *行ったほうがいいです*).',
            tips=[
                'Meski menyarankan hal yang belum dilakukan, kata kerjanya memakai bentuk た (行ったほうがいいです), bukan bentuk kamus untuk saran spesifik.',
                'Hindari memakai pola ini kepada atasan kecuali benar-benar diperlukan, karena nadanya cukup langsung.',
            ],
            exercise=[
                fill('今日はゆっくり休んだほうがいいです', '休んだ', hint='beristirahat (bentuk た)'),
                order('病院へ行ったほうがいいです', ['病院', 'へ', '行った', 'ほうがいいです']),
                write('Tulis: "Sebaiknya pergi ke rumah sakit."', '病院へ行ったほうがいいです'),
            ],
        ),
    ],
    kanji_words={
        '船': [('船', 'ふね', 'kapal, perahu')],
        '試': [('試す', 'ためす', 'mencoba, menguji')],
        '病': [('病院', 'びょういん', 'rumah sakit'), ('病気', 'びょうき', 'sakit (penyakit)')],
        '院': [('病院', 'びょういん', 'rumah sakit')],
    },
    dialog={
        'title': 'Mencoba hal baru sambil menjaga kesehatan',
        'intro': 'Rina bersemangat mencoba wisata di Okayama, tetapi Tanaka mengingatkannya agar tetap cukup beristirahat.',
        'lines': [
            ('Rina', 'せっかくだから、なおしまへ行ってみます'),
            ('Rina', 'きびだんごを作ってみます'),
            ('Tanaka', 'ガイドブックでコースを決めよう'),
            ('Tanaka', '今日はゆっくり休んだほうがいいです'),
        ],
        'questions': [
            ask('Dua hal apa yang ingin dicoba Rina di Okayama?', 'Pergi ke Naoshima dan membuat kibidango sendiri.'),
            ask('Apa saran Tanaka kepada Rina untuk hari ini?', 'Sebaiknya beristirahat pelan-pelan hari ini (今日はゆっくり休んだほうがいいです).'),
        ],
    },
    culture=[
        (
            'Makna hangat di balik せっかく',
            'Kata せっかく mencerminkan sikap menghargai waktu, tenaga, atau kebaikan orang lain. Saat teman jauh-jauh '
            'datang atau cuaca sedang cerah, orang Jepang sering berkata せっかくだから ("mumpung sudah begini") sebelum '
            'mencoba sesuatu.',
        ),
        (
            'ほけんしょう saat berobat di Jepang',
            'Jika tinggal di Jepang dan harus periksa ke クリニック atau 病院, selalu bawa ほけんしょう (kartu asuransi '
            'kesehatan). Dengan kartu ini, biaya pemeriksaan dokter (しんさつ) biasanya jauh lebih ringan.',
        ),
    ],
    final=[
        read('せっかくだから、なおしまへ行ってみます'),
        read('今日はゆっくり休んだほうがいいです'),
        write('Tulis: "Saya akan mencoba membuat kibidango."', 'きびだんごを作ってみます'),
        kanji_write(('ふね', '船'), ('ためす', '試す'), ('びょういん', '病院')),
    ],
    can=[
        'menyatakan ingin mencoba sesuatu memakai Vてみます dan せっかく',
        'memberi saran "sebaiknya ..." memakai Vたほうがいいです',
        'membaca dan menulis kanji 船 試 病 院',
    ],
)
