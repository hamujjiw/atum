from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-45',
    series='Hiroshima · Tahap 11 · Waktu dan saling bantu',
    goals=[
        'menjelaskan waktu terjadinya sesuatu ("saat / ketika ...") memakai 〜とき',
        'menjelaskan akibat otomatis mesin atau petunjuk jalan memakai V(kamus)と、〜',
        'menanyakan cara mengoperasikan mesin atau rute jalan memakai どうやってVますか',
        'membaca dan menulis kanji 外',
    ],
    warmup=[
        fill('これはみやじまでとった写真です', 'とった', lead='Lengkapi:', hint='yang diambil'),
        fill('めがねをかけている人はしゃちょうです', 'かけている', lead='Lengkapi:', hint='yang memakai kacamata'),
        fill('朝ご飯を食べる時間がありません', '食べる', lead='Lengkapi:', hint='untuk makan'),
    ],
    vocab=[
        ('Jalan dan perasaan', ['crosswalk', 'bridge-n', 'free-na', 'lonely-a', 'how-to-do']),
        ('Mesin dan tindakan', ['broken-n', 'sound-n', 'put-in-v', 'put-in-masu', 'turn-dial', 'turn-dial-masu', 'move-v', 'move-masu', 'trouble-v', 'trouble-masu']),
    ],
    trace=['how-to-do', 'lonely-a'],
    spell=['broken-n', 'bridge-n', 'sound-n'],
    patterns=[
        Pattern(
            'toki-clause',
            '〜とき: menyatakan "ketika / saat ..."',
            'V(kamus/た) + とき · いA + とき · なAな + とき · Nの + とき',
            examples=[
                'さびしい時、かぞくに電話をします',
                '雨の時、外へ行かないです',
            ],
            body='Kata *とき* ("saat") menempel di belakang bentuk biasa V / sifat *い*, sifat *な* + *な* (*ひまな* + とき), '
                 'dan kata benda + *の* (*雨の時*).',
            tips=[
                'Jangan lupa の setelah kata benda sebelum とき: 雨の時, bukan ✗{雨時}.',
            ],
            exercise=[
                fill('さびしい時、かぞくに電話をします', '時', hint='saat'),
                order('雨の時、外へ行かないです', ['雨の', '時、', '外へ', '行かないです']),
            ],
        ),
        Pattern(
            'to-cond',
            'V(kamus)と、〜: akibat otomatis pada mesin dan arah jalan',
            'V bentuk kamus + と、 + hasil yang pasti terjadi',
            examples=[
                'このボタンをおすと、きっぷが出ます',
                'しんごうを右へまがると、ぎんこうがあります',
                'まっすぐ行くと、橋があります',
            ],
            body='Pasang *と* di belakang bentuk kamus untuk hasil otomatis pada mesin atau petunjuk arah jalan.',
            tips=[
                'Klausa sesudah と khusus fakta otomatis, tidak dipakai untuk permintaan (ください) atau ajakan.',
            ],
            exercise=[
                fill('このボタンをおすと、きっぷが出ます', 'おすと', hint='kalau menekan'),
                write('Tulis: "Kalau memasukkan uang, kembaliannya keluar."', 'お金を入れるとおつりが出ます'),
            ],
        ),
        Pattern(
            'douyatte',
            'どうやってVますか: menanyakan cara atau rute',
            '(topikは) + どうやって + Vますか',
            examples=[
                'きっぷはどうやって買いますか',
                '駅までどうやって行きますか',
            ],
            body='Pakai *どうやって* ("bagaimana caranya?") untuk menanyakan cara pakai mesin atau rute, dan '
                 '*そして* ("lalu") untuk menyambung langkah.',
            tips=[
                'Bedakan どう ("bagaimana kesannya?") dengan どうやって ("bagaimana caranya?").',
            ],
            exercise=[
                fill('きっぷはどうやって買いますか', 'どうやって', hint='bagaimana caranya'),
                order('駅までどうやって行きますか', ['駅まで', 'どうやって', '行きますか']),
            ],
        ),
    ],
    kanji_words={
        '外': [('外', 'そと', 'luar')],
    },
    dialog={
        'title': 'Membeli tiket dan bertanya jalan ke stasiun',
        'intro': 'Rina bertanya kepada petugas cara membeli tiket di mesin otomatis sekaligus arah berjalan.',
        'lines': [
            ('Rina', 'きっぷはどうやって買いますか'),
            ('Petugas', 'お金を入れます。そしてボタンをおします'),
            ('Petugas', 'このボタンをおすと、きっぷが出ます'),
            ('Rina', '駅までどうやって行きますか'),
            ('Petugas', 'まっすぐ行くと、橋があります'),
        ],
        'questions': [
            ask('Apa dua langkah membeli tiket yang dijelaskan petugas?', 'Masukkan uang, lalu tekan tombolnya.'),
            ask('Apa yang muncul saat Rina berjalan lurus?', 'Ada jembatan (橋).'),
        ],
    },
    culture=[
        (
            'Enam sungai dan banyak jembatan (はし) di Hiroshima',
            'Kota Hiroshima dibangun di atas delta sungai yang bercabang enam, sehingga saat berjalan di kota kamu '
            'akan sangat sering melewati はし (jembatan) dan おうだんほどう sambil melihat pemandangan air.',
        ),
        (
            'Mesin tiket otomatis di stasiun Jepang',
            'Hampir semua stasiun memiliki mesin tiket yang cepat dan mudah: masukkan uang (いれます), tekan tombol '
            'tarif (おします), lalu ambil tiket dan kembalian. Kalau mesin こしょう (rusak), panggil petugas di gerbang.',
        ),
    ],
    final=[
        read('ここを右へまわすと、音が出ます'),
        read('おうだんほどうを渡る時、右と左を見ます'),
        write('Tulis: "Saat pulang ke rumah, saya pergi ke supermarket."', '家へ帰る時スーパーへ行きます'),
        kanji_write(('そと', '外')),
    ],
    can=[
        'menjelaskan waktu kejadian memakai 〜とき dengan sambungan yang tepat',
        'menjelaskan sebab-akibat mesin dan rute memakai V(kamus)と、〜',
        'menanyakan cara dan rute dengan どうやってVますか',
        'membaca dan menulis kanji 外',
    ],
)
