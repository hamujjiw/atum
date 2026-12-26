from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-14',
    series='Fukuoka, Tahap 7: Hari-harimu',
    goals=[
        'mengubah kata kerja bentuk ます menjadi bentuk negatif ません ("tidak melakukan")',
        'memakai kata keterangan frekuensi いつも, よく, ときどき, dan あまり dengan tepat',
        'memasangkan あまり dengan ません untuk arti "jarang / tidak terlalu sering"',
        'menyebut kegiatan harian seperti belajar, membaca, menulis, dan menonton TV',
    ],
    warmup=[
        fill('毎朝六時に起きます', '毎朝', lead='Lengkapi:', hint='setiap pagi'),
        fill('まいばん十時に寝ます', 'に', lead='Isi partikel:', hint='jam sepuluh'),
        write('Tulis: "Setiap pagi saya minum kopi."', '毎朝コーヒーを飲みます'),
    ],
    vocab=[
        ('Kegiatan belajar dan santai', ['study-v', 'study-masu', 'read-v', 'read-masu', 'write-v', 'write-masu', 'listen-v', 'watch-v', 'watch-masu', 'do-v', 'rest-v', 'rest-masu']),
        ('Bentuk negatif ません', ['eat-masen', 'drink-masen', 'watch-masen', 'read-masen']),
        ('Frekuensi dan kegiatan rumah', ['always', 'often', 'sometimes', 'not-much', 'wear-v', 'take-off-v', 'wash-v']),
    ],
    trace=['sometimes', 'not-much', 'study-masu'],
    trace_extra={'not-much': 1},
    spell=['always', 'often', 'read-masu', 'rest-masu'],
    patterns=[
        Pattern(
            'masen',
            'Vません: menyatakan "tidak melakukan"',
            'objek + を + kata kerja ません',
            examples=['コーヒーを飲みません', '肉を食べません', '母はコーヒーを飲みません', 'おとうとは野菜を食べません'],
            body='Untuk mengatakan "tidak melakukan" secara sopan, cukup ganti akhiran *ます* menjadi *ません*. '
                 'Aturannya berlaku sama untuk semua kata kerja: *食べます → 食べません*, *飲みます → 飲みません*, '
                 '*見ます → 見ません*, dan *読みます → 読みません*.',
            tips=[
                'Jangan memakai じゃないです di belakang kata kerja: ✗{飲みますじゃないです} → 飲みません.',
            ],
            exercise=[
                fill('コーヒーを飲みません', '飲みません', hint='tidak minum'),
                fill('肉を食べません', '食べません', hint='tidak makan'),
                order('朝ご飯を食べません', ['朝ご飯', 'を', '食べません']),
                write('Tulis: "Saya tidak membaca buku."', '本を読みません'),
            ],
        ),
        Pattern(
            'amari',
            'あまりVません: menyatakan "jarang"',
            'あまり + objek + を + kata kerja ません',
            examples=['あまりテレビを見ません', 'あまり魚を食べません', '父はあまりテレビを見ません', 'ときどきラーメンを食べます'],
            body='Kata *あまり* berarti "tidak terlalu / jarang" dan *harus selalu berpasangan dengan bentuk negatif ません*. '
                 'Bandingkan dengan *ときどき* (kadang-kadang), *よく* (sering), dan *いつも* (selalu) yang memakai bentuk '
                 'positif *ます* seperti *ときどきラーメンを食べます*.',
            tips=[
                'あまり tidak pernah dipakai bersama bentuk positif ます: ✗{あまりテレビを見ます} → あまりテレビを見ません.',
            ],
            exercise=[
                fill('あまりテレビを見ません', 'あまり', hint='jarang'),
                fill('あまり魚を食べません', '食べません', hint='tidak makan'),
                order('あまり本を読みません', ['あまり', '本', 'を', '読みません']),
                write('Tulis: "Kadang-kadang saya makan ramen."', 'ときどきラーメンを食べます'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Kebiasaan di rumah',
        'intro': 'Tanaka dan Rina membandingkan kebiasaan sarapan, minum kopi, menonton TV, dan membaca buku.',
        'lines': [
            ('Tanaka', '朝ご飯を食べません'),
            ('Rina', '毎朝コーヒーを飲みます'),
            ('Tanaka', 'コーヒーを飲みません'),
            ('Rina', 'ときどきテレビを見ます'),
            ('Tanaka', 'あまりテレビを見ません'),
            ('Rina', 'あまり本を読みません'),
        ],
        'questions': [
            ask('Apa kebiasaan pagi Tanaka soal sarapan dan kopi?', 'Tanaka tidak sarapan (朝ご飯を食べません) dan tidak minum kopi (コーヒーを飲みません).'),
            ask('Siapa yang kadang-kadang menonton TV?', 'Rina (ときどきテレビを見ます).'),
            ask('Kenapa kalimat あまり本を読みません harus berakhir dengan 読みません, bukan 読みます?', 'Karena kata あまり selalu berpasangan dengan bentuk negatif ません.'),
        ],
    },
    culture=[
        (
            'Menolak halus dengan あまり…ません',
            'Daripada bilang langsung "tidak suka" atau "tidak pernah", orang Jepang sering melunakkannya dengan '
            'あまり…ません ("tidak terlalu sering"). Cara ini membuat percakapan terasa lebih santun.',
        ),
        (
            'Skala frekuensi sehari-hari',
            'Urutan dari paling sering ke paling jarang: いつも (selalu) → よく (sering) → ときどき (kadang-kadang) → '
            'あまり…ません (jarang). Tiga yang pertama memakai ます, yang terakhir wajib memakai ません.',
        ),
    ],
    final=[
        read('あまりジュースを飲みません'),
        read('朝ご飯を食べません'),
        write('Tulis: "Saya tidak menonton TV."', 'テレビを見ません'),
        write('Tulis: "Saya jarang menonton TV."', 'あまりテレビを見ません'),
    ],
    can=[
        'mengubah kata kerja ます menjadi bentuk negatif ません',
        'memasangkan あまり dengan bentuk ません untuk arti "jarang"',
        'membedakan いつも、よく、ときどき (+ ます) dan あまり (+ ません)',
        'menceritakan kebiasaan harian yang dilakukan maupun tidak dilakukan',
    ],
    minutes=35,
)
