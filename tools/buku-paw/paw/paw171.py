from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-171',
    series='Shizuoka · Tahap 2 · Teh & Sungai',
    goals=[
        'menjelaskan unsur pembentuk suatu keseluruhan memakai Nからなる',
        'menyatakan hal yang sudah jelas tanpa perlu dilakukan dengan V(kamus)までもなく',
        'mengenal kosakata cita rasa teh, pemetikan, pengolahan, dan budidaya',
        'membaca dan menulis 5 kanji N2: 芽 濃 淡 渋 肥',
    ],
    warmup=[
        fill('高原の風はことのほかすずしいです', 'ことのほか', lead='Lengkapi:', hint='di luar dugaan'),
        fill('新茶は長い冬をへてできます', 'をへて', lead='Lengkapi:', hint='setelah melewati'),
        fill('緑茶は努力をへて有名になりました', 'をへて', lead='Lengkapi:', hint='melalui'),
    ],
    vocab=[
        ('Cita rasa dan jenis teh', ['sencha', 'awai', 'shibui', 'noukou', 'shibumi', 'chaya']),
        ('Pemetikan dan budidaya', ['chatsumi', 'tedzumi', 'seicha', 'hiryou', 'saibai', 'dojou']),
    ],
    trace=['tedzumi', 'hiryou'],
    spell=['shibui', 'noukou'],
    patterns=[
        Pattern(
            'kara-naru',
            'Nからなる: terdiri atas unsur N',
            'N(unsur / bagian) + からなる / からなります',
            examples=['せいちゃは三つの仕事からなります', '静岡の緑茶はおおくの種類からなります'],
            body='Pola *Nからなる* (sopan: *からなります*) menjelaskan bahwa suatu benda, kelompok, atau proses *terdiri atas* unsur-unsur *N*. Pola ini sering muncul dalam tulisan informatif, brosur museum, dan penjelasan produk.',
            tips=[
                'Untuk menerangkan kata benda di belakangnya, pakai bentuk kamus からなる. Di akhir kalimat, pakai からなります atau *kara natte iru*.',
                'Unsur sebelum からなる biasanya berupa jumlah bagian, anggota, atau bahan baku (三つの仕事, おおくの種類, 三つのざいりょう).',
            ],
            exercise=[
                fill('せいちゃは三つの仕事からなります', 'からなります', hint='terdiri atas'),
                order('静岡の緑茶はおおくの種類からなります', ['静岡の', '緑茶は', 'おおくの種類', 'からなります']),
                write('Tulis: "Teh hijau Shizuoka terdiri atas banyak jenis."', '静岡の緑茶はおおくの種類からなります'),
            ],
        ),
        Pattern(
            'made-mo-naku',
            'V(kamus)までもなく: tanpa perlu sampai V',
            'V(kamus) + までもなく + pernyataan jelas',
            examples=['言うまでもなく、新茶はおいしいです', '聞くまでもなく、手摘みの茶葉は人気です'],
            body='Pola *Vまでもなく* berarti "tanpa perlu repot-repot melakukan V" karena hal berikutnya sudah jelas dan dapat dipastikan. Paling sering dipakai bersama kata kerja *言う* (*言うまでもなく* = tak perlu dikatakan lagi) dan *聞く* (*聞くまでもなく*).',
            tips=[
                'までもなく selalu diletakkan di tengah kalimat untuk mengantar klausa utama, berbeda dari *made mo nai* yang menutup kalimat.',
                'Pasangkan dengan bentuk kamus kata kerja; kalimat sesudahnya berisi fakta atau penilaian yang kamu anggap sudah umum diketahui.',
            ],
            exercise=[
                fill('言うまでもなく、新茶はおいしいです', 'までもなく', hint='tanpa perlu'),
                order('聞くまでもなく、手摘みの茶葉は人気です', ['聞くまでもなく、', '手摘みの', '茶葉は', '人気です']),
                write('Tulis: "Tanpa perlu ditanya, daun petik tangan populer."', '聞くまでもなく、手摘みの茶葉は人気です'),
            ],
        ),
    ],
    kanji_words={
        '芽': [('新芽', 'しんめ', 'tunas muda')],
        '濃': [('濃い', 'こい', 'pekat (rasa/warna)')],
        '淡': [('淡い', 'あわい', 'pudar, lembut (warna)')],
        '渋': [('渋い', 'しぶい', 'sepat')],
        '肥': [('肥料', 'ひりょう', 'pupuk')],
    },
    dialog={
        'title': 'Belajar mengolah teh di kedai kebun',
        'intro': 'Di sebuah kedai teh di tepi kebun Makinohara, Tanaka menjelaskan tahap pengolahan daun teh kepada Rina sambil menyeduh secangkir teh baru.',
        'lines': [
            ('Tanaka', '静岡の緑茶はおおくの種類からなります'),
            ('Rina', '言うまでもなく、新茶はおいしいです'),
            ('Tanaka', 'せいちゃは三つの仕事からなります'),
            ('Rina', '聞くまでもなく、手摘みの茶葉は人気です'),
            ('Tanaka', '言うまでもなく、さいばいにはどじょうが大切です'),
        ],
        'questions': [
            ask('Terdiri atas berapa pekerjaan pengolahan teh menurut Tanaka?', 'Pengolahan teh terdiri atas tiga pekerjaan (せいちゃは三つの仕事からなります).'),
            ask('Apa yang disebut Tanaka penting bagi budidaya teh?', 'Lapisan tanah penting bagi budidaya (言うまでもなく、さいばいにはどじょうが大切です).'),
        ],
    },
    culture=[
        (
            'Dataran tinggi Makinohara dan teknik fukamushi',
            'Hamparan kebun teh Makinohara di Shizuoka sangat luas dan kaya sinar matahari. Banyak petani di sini memakai teknik *fukamushicha* (pengukusan lebih lama) agar rasa sepat berkurang dan seduhan tampak hijau pekat.',
        ),
        (
            'Tiga tahap dasar pengolahan teh',
            'Setelah dipetik, daun teh hijau segera dikukus agar tidak teroksidasi, lalu digulung bertahap dan dikeringkan. Perubahan suhu air saat menyeduh ikut menentukan seberapa lembut (*awai*) atau pekat (*koi*) rasa yang muncul.',
        ),
    ],
    final=[
        read('この肥料は三つのざいりょうからなります'),
        read('言うまでもなく、さいばいにはどじょうが大切です'),
        write('Tulis: "Tanpa perlu dikatakan, teh panen baru itu enak."', '言うまでもなく、新茶はおいしいです'),
        kanji_write(('しんめ', '新芽'), ('こい', '濃い'), ('あわい', '淡い'), ('しぶい', '渋い'), ('ひりょう', '肥料')),
    ],
    can=[
        'menjelaskan unsur pembentuk suatu keseluruhan memakai Nからなる',
        'menyatakan hal yang sudah jelas tanpa perlu dilakukan dengan V(kamus)までもなく',
        'membaca dan menulis kanji 芽 濃 淡 渋 肥',
    ],
)
