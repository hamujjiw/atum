from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-189',
    series='Shizuoka · Tahap 11 · Tekstil & Mesin',
    goals=[
        'menyatakan keadaan tidak berubah selama V belum dilakukan memakai Vないかぎり',
        'memberi pengakuan halus ("bukannya tidak ...") dengan Vないわけではない',
        'mengenal kosakata logam, oli, pengukuran, perkakas, dan mesin pabrik',
        'membaca dan menulis 5 kanji N2: 鋼 銅 油 幅 量',
    ],
    warmup=[
        fill('木綿の布地を使うほかありません', 'ほかありません', lead='Lengkapi:', hint='tak ada pilihan'),
        fill('安全じょう、鋼の軸を使います', 'じょう', lead='Lengkapi:', hint='demi'),
        fill('仕事じょう、毎日二輪車に乗ります', 'じょう', lead='Lengkapi:', hint='untuk urusan'),
    ],
    vocab=[
        ('Logam, oli, dan komponen mesin', ['dousen', 'seidou', 'abura', 'sekiyu', 'kougu', 'haguruma', 'enjin']),
        ('Ukuran, bobot, dan produksi', ['haba', 'habahiroi', 'juuryou', 'tairyou', 'ryousan', 'suuchi']),
    ],
    trace=['haguruma', 'juuryou'],
    spell=['dousen', 'ryousan'],
    patterns=[
        Pattern(
            'nai-kagiri',
            'Vないかぎり: selama belum / tidak melakukan V',
            'V(bentuk ない) + かぎり + keadaan tidak berubah',
            examples=['油をささないかぎり、うごきません', 'この銅線をつながないかぎり、つきません'],
            body='Pola *Vないかぎり* berarti "selama V tidak dilakukan, hasil di belakang tidak akan terjadi" (*油をささないかぎり、うごきません* = selama tidak diberi oli, tak akan bergerak). Pola ini menegaskan satu syarat mutlak sebelum keadaan bisa berubah.',
            tips=[
                'Klausa belakang hampir selalu berbentuk negatif atau menyatakan kondisi tetap sama selama syarat V belum dipenuhi.',
                'Bandingkan dengan なければ: ないかぎり lebih resmi dan menekankan durasi syarat ("terus-menerus selama belum ...").',
            ],
            exercise=[
                fill('油をささないかぎり、うごきません', 'ないかぎり', hint='selama tidak'),
                order('この銅線をつながないかぎり、つきません', ['この銅線を', 'つながないかぎり、', 'つきません']),
                write('Tulis: "Selama kabel tembaga ini tak disambung, padam."', 'この銅線をつながないかぎり、つきません'),
            ],
        ),
        Pattern(
            'nai-wake-dewa-nai',
            'Vないわけではない: bukannya tidak bisa / mau',
            'V(bentuk ない) + わけではない / わけではありません',
            examples=['この工具がつかえないわけではありません', '量産できないわけではありません'],
            body='Pola *Vないわけではない* (sopan: *わけではありません*) adalah penyangkalan ganda yang berarti "bukannya tidak ...". Dipakai saat kamu mengakui sesuatu *sebenarnya bisa atau benar*, tetapi dengan nada halus atau ada syarat tertentu di baliknya.',
            tips=[
                'Sering dipakai sebelum menambahkan "tetapi ..." secara tersirat, misalnya: bukannya tak bisa diperbaiki, cuma butuh waktu.',
                'Sangat sering menempel pada bentuk potensial negatif seperti つかえない, なおせない, dan できない.',
            ],
            exercise=[
                fill('この工具がつかえないわけではありません', 'わけではありません', hint='bukannya tidak'),
                order('量産できないわけではありません', ['量産', 'できない', 'わけではありません']),
                write('Tulis: "Bukannya tidak bisa diproduksi massal."', '量産できないわけではありません'),
            ],
        ),
    ],
    kanji_words={
        '鋼': [('鋼', 'はがね', 'baja')],
        '銅': [('銅線', 'どうせん', 'kabel tembaga')],
        '油': [('油', 'あぶら', 'minyak, oli')],
        '幅': [('幅', 'はば', 'lebar')],
        '量': [('重量', 'じゅうりょう', 'bobot, berat')],
    },
    dialog={
        'title': 'Memeriksa mesin di bengkel Shizuoka',
        'intro': 'Saat melihat langsung cara kerja bengkel perakitan mesin dan perkakas di Shizuoka, Tanaka menjelaskan prinsip dasar perawatan kepada Rina.',
        'lines': [
            ('Tanaka', '油をささないかぎり、うごきません'),
            ('Rina', 'この銅線をつながないかぎり、つきません'),
            ('Tanaka', '道の幅をはからないかぎり、つくれません'),
            ('Rina', 'この工具がつかえないわけではありません'),
            ('Tanaka', '車のエンジンをなおせないわけではありません'),
        ],
        'questions': [
            ask('Apa syarat agar mesin bisa bergerak menurut Tanaka?', 'Harus diberi oli; selama tidak diberi oli, mesin tak akan bergerak (油をささないかぎり、うごきません).'),
            ask('Apa yang terjadi selama kabel tembaga belum disambung?', 'Alatnya tetap padam (この銅線をつながないかぎり、つきません).'),
        ],
    },
    culture=[
        (
            'Shizuoka, ibu kota model plastik Jepang',
            'Selain industri mesin dan motor, Kota Shizuoka memproduksi mayoritas *plastic model* (*puramoderu*) di Jepang. Tradisi pertukangan kayu presisi berabad-abad berpadu dengan ketelitian cetakan logam, roda gigi, dan pengukuran angka.',
        ),
        (
            'Ketelitian pengukuran di dunia manufaktur Jepang',
            'Di bengkel dan pabrik Jepang, pengecekan *suuchi* (nilai angka), bobot, dan pelumasan dilakukan rutin sebelum mesin dijalankan. Budaya *monozukuri* menekankan bahwa keandalan produk lahir dari perawatan detail kecil setiap hari.',
        ),
    ],
    final=[
        read('道の幅をはからないかぎり、つくれません'),
        read('車のエンジンをなおせないわけではありません'),
        write('Tulis: "Selama tidak diberi oli, tak akan bergerak."', '油をささないかぎり、うごきません'),
        kanji_write(('はがね', '鋼'), ('どうせん', '銅線'), ('あぶら', '油'), ('はば', '幅'), ('じゅうりょう', '重量')),
    ],
    can=[
        'menyatakan syarat yang menahan perubahan memakai Vないかぎり',
        'memberi pengakuan halus dengan Vないわけではない',
        'membaca dan menulis kanji 鋼 銅 油 幅 量',
    ],
)
