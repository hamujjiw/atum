from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-32',
    series='Hiroshima · Tahap 4 · Arah dan izin',
    goals=[
        'meminta izin dengan sopan memakai pola Vてもいいですか',
        'memberi izin dengan はい、いいですよ atau menolak halus',
        'memahami dan menyampaikan larangan tegas dengan Vてはいけません',
    ],
    warmup=[
        fill('ここに名前を書いてください', '書いて', lead='Lengkapi:', hint='tulis (bentuk て)'),
        fill('ちょっと手伝ってください', '手伝って', lead='Lengkapi:', hint='bantu (bentuk て)'),
        fill('テレビを消してください', '消して', lead='Lengkapi:', hint='matikan (bentuk て)'),
    ],
    vocab=[
        ('Kata kerja izin dan aksi', ['push-v', 'push-masu', 'pull-v', 'pull-masu', 'use-v', 'use-masu', 'borrow-v', 'borrow-masu', 'lend-v', 'lend-masu', 'touch-v', 'touch-masu']),
        ('Bentuk て', ['push-te', 'pull-te', 'use-te', 'borrow-te', 'lend-te', 'take-photo-te', 'enter-te', 'touch-te']),
        ('Tanda larangan', ['dame-na', 'prohibited']),
    ],
    trace=['use-te', 'borrow-te', 'prohibited'],
    spell=['push-te', 'pull-te', 'lend-te', 'dame-na'],
    patterns=[
        Pattern(
            'temoii',
            'Vてもいいですか: meminta dan memberi izin',
            'V bentuk て + もいいですか · はい、いいですよ',
            examples=[
                'ここで写真をとってもいいですか',
                'ここに座ってもいいですか',
                'ここに入ってもいいですか',
                'このペンを使ってもいいですか',
            ],
            body='Untuk bertanya "bolehkah saya ...?", tempelkan *もいいですか* pada kata kerja bentuk *て*. '
                 'Jawaban menyetujui yang ramah adalah *はい、いいですよ* ("Ya, boleh"). Perhatikan bahwa *かりる* '
                 'berarti "meminjam", sedangkan *かす* berarti "meminjamkan".',
            tips=[
                'Pakai bentuk て sebelum もいいですか: 入ってもいいですか, bukan ✗{入りますもいいですか}.',
            ],
            exercise=[
                fill('ここで写真をとってもいいですか', 'とってもいい', hint='boleh memotret'),
                order('このペンを使ってもいいですか', ['このペン', 'を', '使っても', 'いいですか']),
                write('Tulis: "Bolehkah saya meminjam buku ini?"', 'この本を借りてもいいですか'),
            ],
        ),
        Pattern(
            'tewa-ikemasen',
            'Vてはいけません: larangan tegas dan aturan tempat umum',
            'V bentuk て + はいけません',
            examples=[
                'ここで写真をとってはいけません',
                'ここに入ってはいけません',
                'ここで車を使ってはいけません',
            ],
            body='Untuk menyatakan larangan resmi atau aturan ("dilarang ..."), sambungkan kata kerja bentuk *て* '
                 'dengan *はいけません*. Ungkapan ini sering dipakai untuk menjelaskan papan tanda *きんし* ("dilarang") '
                 'di kuil, museum, stasiun, atau ruang pameran.',
            tips=[
                'Pola Vてはいけません bernada sangat tegas; jangan dipakai sembarangan untuk menolak atasan atau orang lebih tua secara langsung.',
            ],
            exercise=[
                fill('ここに入ってはいけません', '入って', hint='masuk (bentuk て)'),
                order('ここで写真をとってはいけません', ['ここで', '写真を', 'とっては', 'いけません']),
                write('Tulis: "Dilarang menyentuh rusa."', 'しかにさわってはいけません'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Aturan di dalam kuil',
        'intro': 'Rina menanyakan izin kepada petugas sebelum masuk dan memotret di area kuil.',
        'lines': [
            ('Rina', 'ここに入ってもいいですか'),
            ('Petugas', 'はい、いいですよ'),
            ('Rina', 'ここで写真をとってもいいですか'),
            ('Petugas', 'いいえ、だめです'),
            ('Petugas', 'ここで写真をとってはいけません'),
            ('Rina', 'ここに座ってもいいですか'),
        ],
        'questions': [
            ask('Apakah Rina diperbolehkan masuk ke area tersebut?', 'Ya, boleh (はい、いいですよ).'),
            ask('Apa yang dilarang di tempat itu?', 'Memotret (写真をとってはいけません).'),
            ask('Izin apa lagi yang ditanyakan Rina di akhir percakapan?', 'Bolehkah duduk di sini.'),
        ],
    },
    culture=[
        (
            'Etika memotret di kuil dan museum Jepang',
            'Banyak kuil, museum, dan galeri di Hiroshima memperbolehkan foto di halaman luar, tetapi memasang '
            'tanda きんし di dalam ruang utama. Bertanya ここで + とってもいいですか dulu selalu dihargai.',
        ),
        (
            'Bedanya だめ dan きんし',
            'だめ dipakai dalam percakapan sehari-hari ("tidak boleh / jangan"), sedangkan きんし adalah istilah '
            'resmi yang biasa tercetak di papan larangan tempat umum.',
        ),
    ],
    final=[
        read('このペンを使ってもいいですか'),
        read('ここで車を使ってはいけません'),
        write('Tulis: "Dilarang menyentuh rusa."', 'しかにさわってはいけません'),
        write('Tulis: "Bolehkah saya meminjam buku ini?"', 'この本を借りてもいいですか'),
    ],
    can=[
        'meminta izin dengan sopan memakai Vてもいいですか',
        'memahami dan menyebut larangan dengan Vてはいけません',
        'membedakan かりる (meminjam) dan かす (meminjamkan)',
    ],
    minutes=35,
)
