from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-254',
    series='Sendai · Tahap 7 · Geologi & Kriya',
    goals=[
        'menyatakan tindakan yang diulang kembali atau dibalas memakai V(ます)かえす',
        'menyatakan batas tertinggi jumlah yang tergolong kecil memakai せいぜい〜',
        'mengenal kosakata lapisan tanah, tekstur, ukiran kayu, serta angka kelipatan dan nol',
        'membaca dan menulis 5 kanji N2: 均 奥 丈 倍 億',
    ],
    warmup=[
        fill('職人は最後まで仕事をやりとおしました', 'とおしました', lead='Lengkapi:', hint='sampai tuntas'),
        fill('鉱石の硬度をはかりおえました', 'おえました', lead='Lengkapi:', hint='selesai'),
        fill('鉱山の資料をよみおえました', 'おえました', lead='Lengkapi:', hint='selesai'),
    ],
    vocab=[
        ('Geologi dan kriya', ['okuyuki', 'okufukai', 'chishitsu', 'chisou', 'shitsukan', 'kibori']),
        ('Kelipatan dan angka', ['bai', 'nibai', 'bairitsu', 'ichioku', 'icchou', 'reiten', 'reido']),
    ],
    trace=['chisou', 'kibori'],
    spell=['nibai', 'reido'],
    patterns=[
        Pattern(
            'kaesu',
            'V(ます)かえす: mengulang kembali / membalas V',
            'V(akar ます) + かえす (sopan: かえします)',
            examples=['地質のノートを最後までよみかえします', '地層の写真を皆でみかえしました'],
            body='Kata kerja majemuk *Vかえす* berarti *melakukan kembali tindakan dari awal untuk memastikan atau mengenang* (seperti membaca ulang catatan atau melihat kembali foto). Dalam konteks interaksi, pola ini juga bisa berarti menanyakan kembali atau membalas.',
            tips=[
                'Hubungkan dengan akar ます: よみかえします ("baca ulang"), みかえしました ("lihat kembali"), ききかえしました ("tanya kembali").',
                'Sangat berguna saat belajar untuk membedakan kegiatan baru dari peninjauan ulang (review).',
            ],
            exercise=[
                fill('地質のノートを最後までよみかえします', 'かえします', hint='membaca ulang'),
                order('地層の写真を皆でみかえしました', ['地層の写真を', '皆で', 'みかえしました']),
                write('Tulis: "Kami melihat kembali foto lapisan tanah bersama."', '地層の写真を皆でみかえしました'),
            ],
        ),
        Pattern(
            'seizei',
            'せいぜい〜: paling banyak / paling lama hanya ...',
            'せいぜい + angka / jumlah / ukuran',
            examples=['今年の倍率はせいぜい二倍です', '勉強の時間はせいぜいにじかんです'],
            body='Kata keterangan *せいぜい* diletakkan di depan angka atau jumlah untuk menyatakan *batas atas yang menurut pembicara tergolong kecil atau tidak banyak* ("paling banyak hanya ...", "mentok-mentok ...").',
            tips=[
                'Selalu mengandung perkiraan batas maksimal yang rendah (せいぜい二倍, せいぜいにじかん, せいぜいごせんえん).',
                'Hati-hati pada konteks sopan: jangan memakai せいぜい untuk meremehkan usaha atau pemberian orang lain.',
            ],
            exercise=[
                fill('今年の倍率はせいぜい二倍です', 'せいぜい', hint='paling banyak'),
                order('勉強の時間はせいぜいにじかんです', ['勉強の時間は', 'せいぜい', 'にじかんです']),
                write('Tulis: "Waktu belajarnya paling lama hanya dua jam."', '勉強の時間はせいぜいにじかんです'),
            ],
        ),
    ],
    kanji_words={
        '均': [('均等', 'きんとう', 'merata setara')],
        '奥': [('奥行き', 'おくゆき', 'kedalaman ruang')],
        '丈': [('丈夫', 'じょうぶ', 'kuat')],
        '倍': [('倍', 'ばい', 'kali lipat')],
        '億': [('一億', 'いちおく', 'seratus juta')],
    },
    dialog={
        'title': 'Meninjau catatan geologi dan biaya',
        'intro': 'Usai kunjungan lapangan melihat lapisan tanah dan ruang pamer kriya kayu, Rina dan Tanaka mengulas catatan belajar serta memperkirakan rasio dan biaya perjalanan.',
        'lines': [
            ('Rina', '地質のノートを最後までよみかえします'),
            ('Tanaka', '地層の写真を皆でみかえしました'),
            ('Rina', '先生に意味をもういちどききかえしました'),
            ('Tanaka', '今年の倍率はせいぜい二倍です'),
            ('Rina', '旅行の費用はせいぜいごせんえんです'),
        ],
        'questions': [
            ask('Apa yang dilakukan Rina terhadap catatan geologi dan pertanyaan kepada guru?', 'Ia membaca ulang catatannya sampai akhir dan menanyakan kembali maknanya kepada guru.'),
            ask('Berapa perkiraan batas tertinggi biaya perjalanan menurut Rina?', 'Paling banyak lima ribu yen (旅行の費用はせいぜいごせんえんです).'),
        ],
    },
    culture=[
        (
            'Tamamushi-nuri dan kriya ukiran kayu',
            'Sendai terkenal akan kriya pernis *Tamamushi-nuri* yang memantulkan kilau lembut kehijauan dan kemerahan seperti sayap kumbang permata. Selain pernis, daerah Miyagi juga kaya ukiran kayu (*kibori*) yang menonjolkan tekstur serat alami.',
        ),
        (
            'Sejarah tambang dan geologi Miyagi',
            'Di bagian utara Miyagi pernah berdiri kawasan tambang Hosokura yang beroperasi lebih dari seribu tahun dan kini menjadi taman wisata geologi. Lapisan tanah vulkanik Tohoku menyimpan jejak panjang letusan purba dan sejarah mineral Jepang.',
        ),
    ],
    final=[
        read('先生に意味をもういちどききかえしました'),
        read('今年の倍率はせいぜい二倍です'),
        write('Tulis: "Biaya perjalanannya paling banyak lima ribu yen."', '旅行の費用はせいぜいごせんえんです'),
        kanji_write(('きんとう', '均等'), ('おくゆき', '奥行き'), ('じょうぶ', '丈夫'), ('ばい', '倍'), ('いちおく', '一億')),
    ],
    can=[
        'menyatakan tindakan yang diulang kembali memakai V(ます)かえす',
        'menyatakan batas tertinggi jumlah yang tergolong kecil memakai せいぜい〜',
        'membaca dan menulis kanji 均 奥 丈 倍 億',
    ],
)
