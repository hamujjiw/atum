from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-79',
    series='Kobe · Tahap 4 · Rumah hangat dan klinik',
    goals=[
        'menyatakan sengaja mengubah keadaan sesuatu memakai kata sifat い(く) / な(に) + します',
        'menyatakan sesuatu yang dibiarkan tetap dalam keadaan semula dengan Vたまま',
        'mengenal kosakata menghangatkan kamar saat musim dingin (だんぼう, かしつき, もうふ, ゆたんぽ)',
        'membaca dan menulis 4 kanji: 寝 窓 医 者',
    ],
    warmup=[
        fill('はいたつが遅れるはずがありません', 'はずがありません', lead='Lengkapi:', hint='tidak mungkin'),
        fill('はこが一つしかありません', 'しか', lead='Lengkapi:', hint='cuma satu'),
        order('かんりにんしかいません', ['かんりにん', 'しか', 'いません']),
    ],
    vocab=[
        ('Mengatur suhu dan kamar', ['shimasu-make', 'shizuka-ni', 'suzushiku', 'danbou', 'ondo', 'shitsudo', 'kashitsuki', 'kansou-suru']),
        ('Keadaan tetap dan musim dingin', ['mama', 'aketa', 'tsuketa', 'shimeta', 'moufu', 'yutanpo', 'atsugi', 'hiekomu']),
    ],
    trace=['danbou', 'kashitsuki'],
    spell=['ondo', 'moufu', 'yutanpo'],
    patterns=[
        Pattern(
            'ku-suru',
            'A-く／Na-に + する: sengaja mengubah keadaan menjadi ...',
            'objek + を + いA(く) / なA(に) + します',
            examples=[
                '部屋をあたたかくします',
                '夜は部屋をしずかにします',
                'エアコンで部屋をあたたかくします',
                'だんぼうで部屋をあたたかくします',
            ],
            body='Beda dari 〜くなります / 〜になります (berubah dengan sendirinya), pola *〜くします* (kata sifat い, '
                 'ganti い jadi く) dan *〜にします* (kata sifat な, tambah に) menyatakan *tindakan sengaja* mengubah '
                 'keadaan suatu hal (*部屋をあたたかくします*, *部屋をしずかにします*).',
            tips=[
                'Karena ini tindakan sengaja, benda yang diubah memakai partikel を: 部屋をあたたかくします.',
                'Perhatikan bedanya: kata sifat い memakai く (あたたかくします, すずしく), kata sifat な memakai に (しずかにします).',
            ],
            exercise=[
                fill('部屋をあたたかくします', 'あたたかくします', hint='menghangatkan'),
                order('夜は部屋をしずかにします', ['夜', 'は', '部屋', 'を', 'しずかに', 'します']),
                write('Tulis: "Saya menghangatkan kamar dengan pemanas."', 'だんぼうで部屋をあたたかくします'),
            ],
        ),
        Pattern(
            'mama',
            'Vたまま: dibiarkan tetap dalam keadaan semula',
            'V(bentuk た) + まま + です / tindakan berikutnya',
            examples=[
                '窓をあけたままです',
                '窓をしめたままです',
                '電気をつけたまま寝ます',
            ],
            body='Tempelkan *まま* sesudah kata kerja bentuk *た* (*あけたまま*, *つけたまま*, *しめたまま*) untuk '
                 'menggambarkan keadaan yang *dibiarkan terus begitu tanpa diubah*, sering kali di luar kebiasaan normal '
                 '(*電気をつけたまま寝ます* = tidur dengan lampu tetap menyala).',
            tips=[
                'Di depan まま selalu bentuk た (あけたまま, つけたまま), bukan bentuk て (✗{あけてまま}).',
                'Pola ini bisa ditutup です (窓をあけたままです) atau diikuti kegiatan lain (エアコンをつけたまま寝ます).',
            ],
            exercise=[
                fill('窓をあけたままです', 'まま', hint='dibiarkan tetap'),
                order('電気をつけたまま寝ます', ['電気', 'を', 'つけた', 'まま', '寝ます']),
                write('Tulis: "Saya tidur dengan AC tetap menyala."', 'エアコンをつけたまま寝ます'),
            ],
        ),
    ],
    kanji_words={
        '寝': [('寝る', 'ねる', 'tidur'), ('寝ます', 'ねます', 'tidur (sopan)')],
        '窓': [('窓', 'まど', 'jendela')],
        '医': [('医者', 'いしゃ', 'dokter')],
        '者': [('医者', 'いしゃ', 'dokter')],
    },
    dialog={
        'title': 'Menjaga kamar tetap hangat di malam dingin',
        'intro': 'Suhu malam di Kobe mulai turun. Rina dan Tanaka membahas cara menghangatkan kamar sebelum tidur.',
        'lines': [
            ('Rina', 'だんぼうで部屋をあたたかくします'),
            ('Tanaka', '窓をあけたままです'),
            ('Rina', '窓をしめたままです'),
            ('Tanaka', '夜は部屋をしずかにします'),
            ('Rina', '電気をつけたまま寝ます'),
        ],
        'questions': [
            ask('Dengan apa Rina menghangatkan kamarnya?', 'Dengan pemanas ruangan (だんぼうで部屋をあたたかくします).'),
            ask('Kebiasaan apa yang dilakukan Rina saat tidur?', 'Tidur dengan lampu tetap menyala (電気をつけたまま寝ます).'),
            ask('Apa yang dilakukan Tanaka terhadap suasana kamar di malam hari?', 'Membuat kamar tenang (夜は部屋をしずかにします).'),
        ],
    },
    culture=[
        (
            'だんぼう dan かしつき di musim dingin Jepang',
            'Sebagian besar apartemen di Jepang tidak memakai pemanas terpusat melainkan AC pemanas (だんぼう) per kamar. '
            'Karena udara musim dingin sangat kering (かんそうする), banyak warga menyalakan かしつき (pelembap udara) untuk menjaga しつど dan tenggorokan.',
        ),
        (
            'ゆたんぽ dan あつぎ hemat listrik',
            'Untuk menghemat listrik saat udara ひえこむ (sangat dingin), orang Jepang sering memakai pakaian berlapis '
            '(あつぎ), selimut tebal (もうふ), dan ゆたんぽ (botol air panas yang diletakkan di dekat kaki saat tidur).',
        ),
    ],
    final=[
        read('エアコンで部屋をあたたかくします'),
        read('電気をつけたまま寝ます'),
        write('Tulis: "Jendelanya masih dibiarkan terbuka."', '窓をあけたままです'),
        kanji_write(('ねる', '寝る'), ('まど', '窓'), ('いしゃ', '医者')),
    ],
    can=[
        'menyatakan sengaja mengubah keadaan dengan いA(く)します dan なA(に)します',
        'menjelaskan kondisi yang dibiarkan tetap begitu memakai Vたまま',
        'membaca dan menulis kanji 寝 窓 医 者',
    ],
)
