from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-33',
    series='Hiroshima · Tahap 5 · Urutan dan aksi',
    goals=[
        'merangkai dua kegiatan berurutan dalam satu kalimat memakai V1て、V2',
        'memahami dan memberi petunjuk arah jalan dengan pintu mata angin',
        'mengenal kosakata jalan seperti しんごう, こうさてん, dan ほんどおり',
        'membaca dan menulis 5 kanji: 東 西 北 南 口',
    ],
    warmup=[
        fill('ここに入ってもいいですか', '入ってもいい', lead='Lengkapi:', hint='boleh masuk'),
        fill('ここで写真をとってはいけません', 'はいけません', lead='Lengkapi:', hint='dilarang'),
        fill('はい、いいですよ', 'いいですよ', lead='Berikan izin:', hint='boleh'),
    ],
    vocab=[
        ('Mata angin dan pintu stasiun', ['east', 'west', 'south', 'mouth', 'east-exit', 'west-exit', 'north-exit', 'south-exit']),
        ('Jalan dan persimpangan', ['traffic-light', 'intersection', 'middle', 'hondori']),
        ('Bentuk て petunjuk arah', ['go-te', 'leave-te', 'turn-te', 'cross-te']),
    ],
    trace=['east-exit', 'traffic-light', 'turn-te'],
    spell=['west-exit', 'north-exit', 'south-exit', 'intersection'],
    patterns=[
        Pattern(
            'te-seq',
            'V1て、V2: merangkai dua tindakan secara berurutan',
            'V1 bentuk て、 + V2 (ます / ください)',
            examples=[
                '東口を出て、右にまがってください',
                'しんごうを渡って、左にまがってください',
                'まっすぐ行って、こうさてんを右にまがってください',
            ],
            body='Bentuk *て* juga berfungsi menyambung dua kegiatan yang terjadi berurutan ("lakukan V1, lalu V2"). '
                 'Pola ini sangat sering dipakai untuk petunjuk jalan: keluar dari pintu stasiun (*出て*), menyeberang '
                 '(*わたって*), atau berjalan lurus (*行って*), lalu berbelok (*まがってください*). Waktu dan kesopanan '
                 'kalimat ditentukan oleh kata kerja terakhir.',
            tips=[
                'Perhatikan partikel を dipakai untuk tempat yang dilewati atau ditinggalkan: 東口を出て ("keluar dari pintu timur").',
                'Urutan aksi mengikuti urutan kalimat: V1 selalu terjadi sebelum V2.',
            ],
            exercise=[
                fill('東口を出て、右にまがってください', '出て', hint='keluar lalu ...'),
                fill('しんごうを渡って、左にまがってください', 'まがって', hint='belok'),
                order('まっすぐ行って、こうさてんを右にまがってください', ['まっすぐ', '行って、', 'こうさてんを', '右に', 'まがってください']),
                write('Tulis: "Keluar dari pintu barat lalu pergi ke Hondōri."', '西口を出て本通りへ行きます'),
            ],
        ),
    ],
    kanji_words={
        '東': [('東', 'ひがし', 'timur'), ('東口', 'ひがしぐち', 'pintu timur')],
        '西': [('西', 'にし', 'barat'), ('西口', 'にしぐち', 'pintu barat')],
        '北': [('北口', 'きたぐち', 'pintu utara')],
        '南': [('南', 'みなみ', 'selatan'), ('南口', 'みなみぐち', 'pintu selatan')],
        '口': [('口', 'くち', 'mulut, pintu'), ('入口', 'いりぐち', 'pintu masuk')],
    },
    dialog={
        'title': 'Mencari pintu keluar stasiun',
        'intro': 'Rina bertanya arah keluar menuju jalan utama di pusat kota Hiroshima.',
        'lines': [
            ('Rina', '出口はどこですか'),
            ('Petugas', 'このドアをおしてください'),
            ('Petugas', '東口を出て、右にまがってください'),
            ('Rina', 'ここに入ってもいいですか'),
            ('Petugas', 'いいえ、だめです'),
            ('Petugas', 'まっすぐ行って、こうさてんを右にまがってください'),
        ],
        'questions': [
            ask('Dari pintu mana Rina diminta keluar?', 'Dari pintu timur (東口).'),
            ask('Apakah Rina boleh masuk ke tempat yang ia tanyakan?', 'Tidak boleh (いいえ、だめです).'),
            ask('Setelah jalan lurus sampai persimpangan, Rina harus belok ke mana?', 'Belok ke kanan (右).'),
        ],
    },
    culture=[
        (
            'Pintu mata angin di stasiun Jepang',
            'Stasiun besar di Jepang hampir selalu menamai pintunya dengan arah mata angin: 東口, 西口, 北口, dan 南口. '
            'Mengenali lima kanji 東 西 北 南 口 langsung membuat navigasi stasiun jauh lebih mudah.',
        ),
        (
            'Jalan perbelanjaan ほんどおり di Hiroshima',
            'ほんどおり adalah arkade belanja beratap panjang di pusat kota Hiroshima yang ramai pejalan kaki, toko '
            'oleh-oleh, kafe, dan kedai okonomiyaki.',
        ),
    ],
    final=[
        read('東口を出て、右にまがってください'),
        read('しんごうを渡って、左にまがってください'),
        write('Tulis: "Keluar dari pintu barat lalu pergi ke Hondōri."', '西口を出て本通りへ行きます'),
        kanji_write(('ひがし', '東'), ('にし', '西'), ('きた', '北'), ('みなみ', '南'), ('くち', '口')),
    ],
    can=[
        'merangkai dua kegiatan berurutan memakai V1て、V2',
        'memahami petunjuk arah dengan pintu mata angin, persimpangan, dan lampu lalu lintas',
        'membaca dan menulis kanji 東 西 北 南 口',
    ],
)
