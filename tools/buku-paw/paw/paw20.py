from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-20',
    series='Fukuoka, Tahap 10: Jalan bareng',
    goals=[
        'mengajak teman secara sopan memakai pola Vませんか ("maukah kamu ...?")',
        'mengajak langsung atau menyambut ajakan memakai Vましょう ("ayo ...")',
        'memakai kata いっしょに ("bersama-sama") dalam kalimat ajakan',
        'membaca dan menulis kanji 見',
    ],
    warmup=[
        fill('電車で学校に行きます', 'で', lead='Isi partikel:', hint='naik kereta'),
        fill('としょかんで勉強します', 'で', lead='Isi partikel:', hint='di perpustakaan'),
        fill('友だちと公園に行きます', 'と', lead='Isi partikel:', hint='bersama teman'),
    ],
    vocab=[
        ('Hiburan dan tempat', ['movie', 'cinema', 'music', 'sports', 'tennis', 'pool', 'kissaten', 'restaurant', 'together', 'swim-v']),
        ('Ajakan Vませんか', ['do-masenka', 'watch-masenka', 'drink-masenka', 'swim-masenka', 'play-masenka']),
        ('Ajakan Vましょう', ['watch-mashou', 'eat-mashou', 'go-mashou', 'drink-mashou']),
    ],
    trace=['together', 'movie', 'watch-mashou'],
    trace_extra={'together': 1},
    spell=['music', 'cinema', 'kissaten', 'go-mashou'],
    patterns=[
        Pattern(
            'masenka',
            'Vませんか: mengajak dengan sopan ("maukah ...?")',
            '(いっしょに) + kegiatan + Vませんか',
            examples=['いっしょに映画を見ませんか', '金曜日にテニスをしませんか', '公園であそびませんか'],
            body='Untuk mengajak teman dengan sopan tanpa memaksa, ubah akhiran *ます* menjadi *ませんか*: '
                 '*見ます → 見ませんか* ("maukah menonton?"), *します → しませんか* ("maukah bermain?"). '
                 'Tambahkan *いっしょに* di depan kegiatan untuk arti "bersama-sama".',
            tips=[
                'Secara bentuk mirip negatif tanya ("tidakkah...?"), tetapi maknanya adalah ajakan halus yang memberi ruang bagi lawan bicara.',
                'いっしょ dipakai bersama partikel に di depan kata kerja: いっしょに映画を見ませんか.',
            ],
            exercise=[
                fill('いっしょに映画を見ませんか', '見ませんか', hint='mau nonton?'),
                fill('明日テニスをしませんか', 'しませんか', hint='mau main?'),
                order('いっしょにあそびませんか', ['いっしょに', 'あそびませんか']),
                write('Tulis: "Maukah minum kopi di kafe?"', 'きっさてんでコーヒーを飲みませんか'),
            ],
        ),
        Pattern(
            'mashou',
            'Vましょう: "ayo ..." dan jawaban menerima ajakan',
            '(いっしょに) + kegiatan + Vましょう',
            examples=['映画を見ましょう', 'ラーメンを食べましょう', 'としょかんに行きましょう', 'バスで行きましょう'],
            body='Ubah *ます* menjadi *ましょう* untuk arti *"ayo ..."*: *見ましょう* (ayo nonton), *食べましょう* '
                 '(ayo makan), *行きましょう* (ayo pergi). Pola ini juga dipakai sebagai jawaban bersemangat untuk '
                 'menerima ajakan *Vませんか*.',
            tips=[
                'Bedanya: Vませんか menanyakan kesediaan dengan lembut, sedangkan Vましょう lebih langsung ("Ayo!") atau untuk menyetujui ajakan.',
            ],
            exercise=[
                fill('映画を見ましょう', '見ましょう', hint='ayo nonton'),
                fill('映画館に行きましょう', '行きましょう', hint='ayo pergi'),
                order('いっしょに食べましょう', ['いっしょに', '食べましょう']),
                write('Tulis: "Ayo pergi ke bioskop."', '映画館に行きましょう'),
            ],
        ),
    ],
    kanji_words={
        '見': [('見る', 'みる', 'menonton / melihat'), ('見ましょう', 'みましょう', 'ayo nonton'), ('見ませんか', 'みませんか', 'mau nonton?')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Mengajak nonton dan makan',
        'intro': 'Tanaka mengajak Rina menghabiskan waktu luang bersama besok.',
        'lines': [
            ('Tanaka', 'いっしょにあそびませんか'),
            ('Rina', '行きましょう'),
            ('Tanaka', 'いっしょに映画を見ませんか'),
            ('Rina', '映画館に行きましょう'),
            ('Tanaka', '明日テニスをしませんか'),
            ('Rina', 'いっしょに食べましょう'),
        ],
        'questions': [
            ask('Apa saja kegiatan yang diajak Tanaka ke Rina?', 'Main bareng (あそびませんか), nonton film bersama (映画を見ませんか), dan main tenis besok (テニスをしませんか).'),
            ask('Bagaimana cara Rina menyambut ajakan nonton film?', 'Dengan mengatakan 映画館に行きましょう ("Ayo pergi ke bioskop").'),
            ask('Apa perbedaan nuansa antara 見ませんか dan 見ましょう?', '見ませんか mengajak dengan sopan menanyakan kesediaan, sedangkan 見ましょう berarti "ayo nonton" yang lebih langsung.'),
        ],
    },
    culture=[
        (
            'きっさてん (kafe klasik Jepang)',
            'Selain kafe modern, Jepang terkenal dengan きっさてん, kedai kopi bergaya retro yang tenang dengan menu '
            'kopi seduh tangan dan roti panggang. Tempat ini cocok untuk ngobrol santai atau membaca buku.',
        ),
        (
            'Mengajak tanpa membuat sungkan',
            'Bentuk ませんか sangat disukai di Jepang karena terdengar lembut dan memberi kebebasan bagi lawan bicara '
            'untuk menerima atau menolak tanpa merasa tertekan.',
        ),
    ],
    final=[
        read('らいしゅうスポーツをしませんか'),
        read('映画館に行きましょう'),
        write('Tulis: "Ayo nonton film."', '映画を見ましょう'),
        kanji_write(('みる', '見る'), ('みましょう', '見ましょう'), ('みませんか', '見ませんか')),
    ],
    can=[
        'mengajak teman secara sopan memakai Vませんか',
        'mengajak langsung atau menyambut ajakan memakai Vましょう',
        'memakai いっしょに untuk menyatakan kegiatan bersama',
        'membaca dan menulis kanji 見',
    ],
    minutes=40,
)
