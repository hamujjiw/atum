from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-74',
    series='Kobe · Tahap 1 · Mulai tinggal di Kobe',
    goals=[
        'menyampaikan jadwal atau rencana yang sudah tersusun memakai V(kamus) / Nの + よていです',
        'menceritakan kebiasaan baik yang terus diusahakan tiap hari dengan V(kamus/ない)ようにしています',
        'mengenal kosakata urusan pindahan (やくしょ, てつづき, かぐ) dan jenis-jenis ごみ',
        'membaca dan menulis 4 kanji lingkungan: 町 所 守 貸',
    ],
    warmup=[
        fill('駅から近いしんきょに住むことにしました', 'ことにしました', lead='Lengkapi:', hint='memutuskan'),
        fill('大家さんとけいやくすることになりました', 'ことになりました', lead='Lengkapi:', hint='sudah diputuskan'),
        order('大家さんとけいやくすることになりました', ['大家さん', 'と', 'けいやくする', 'ことになりました']),
    ],
    vocab=[
        ('Urusan pindahan dan rumah', ['jisui-suru', 'tetsuzuki', 'yakusho', 'juusho', 'hikkoshiya', 'kagu', 'kaden', 'hiatari']),
        ('Aturan dan jenis sampah', ['gomi', 'kimari', 'youni-shiteimasu', 'moeru-gomi', 'moenai-gomi', 'shigen-gomi', 'sodai-gomi']),
    ],
    trace=[],
    spell=['juusho', 'kagu'],
    patterns=[
        Pattern(
            'yotei-da',
            'V(kamus)よていです・Nの + よていです: jadwal yang sudah direncanakan',
            'V(kamus) + よていです · kata benda + の + よていです',
            examples=[
                'しんきょでは毎日じすいする予定です',
                'らいしゅうひっこす予定です',
            ],
            body='Untuk menyampaikan *jadwal atau agenda* yang sudah dijadwalkan (misalnya tanggal pindah, mengurus '
                 'berkas di *やくしょ*, atau jadwal memasak sendiri *じすいする*), pakai kata kerja bentuk kamus + '
                 '*よていです* (atau kata benda + *の* + *よていです*). Berbeda dari つもりです yang lebih pribadi, *よていです* '
                 'menekankan agenda yang sudah terjadwal rapi.',
            tips=[
                'Di depan よていです, kata kerja memakai bentuk kamus (ひっこす + よていです, じすいする + よていです), bukan bentuk ます.',
                'Bila di depannya kata benda (seperti 旅行 atau しゅっぱつ), tambahkan の sebelum よていです.',
            ],
            exercise=[
                ask('Bagaimana menggabungkan kata kerja じすいする dengan pola よていです?', 'じすいする + よていです ("berencana / dijadwalkan memasak sendiri").'),
                ask('Apa perbedaan nuansa antara つもりです dan よていです?', 'つもりです menekankan niat pribadi pembicara, sedangkan よていです menekankan jadwal atau agenda yang sudah ditetapkan.'),
                ask('Bila kata sebelum よていです adalah kata benda, partikel apa yang harus diselipkan?', 'Partikel の (N + の + よていです).'),
            ],
        ),
        Pattern(
            'youni-shiteiru',
            'V(kamus/ない)ようにしています: kebiasaan yang terus diusahakan',
            'V(kamus) / V(ない) + ようにしています',
            examples=[
                '毎朝ごみを出すようにしています',
                '町の決まりを守るようにしています',
            ],
            body='Pola *ようにしています* menyatakan *kebiasaan baik yang secara sadar terus kamu usahakan* dalam '
                 'keseharian ("saya berusaha mengeluarkan sampah setiap pagi", "saya berusaha menaati aturan kota"). '
                 'Gunakan bentuk kamus untuk hal yang diusahakan rutin, atau bentuk ない untuk hal yang diusahakan tidak dilakukan.',
            tips=[
                'Bandingkan: sekadar mengeluarkan sampah (ごみを出す) vs 毎朝ごみを出すようにしています (terasa ada kesungguhan usaha menaatinya).',
                'Untuk usaha mencegah sesuatu (misalnya tidak tidur larut), pakai bentuk ない + ようにしています.',
            ],
            exercise=[
                fill('毎朝ごみを出すようにしています', 'ようにしています', hint='berusaha rutin'),
                order('毎朝ごみを出すようにしています', ['毎朝', 'ごみ', 'を', '出す', 'ようにしています']),
                write('Tulis: "Saya berusaha menaati peraturan kota."', '町の決まりを守るようにしています'),
            ],
        ),
    ],
    kanji_words={
        '町': [('町', 'まち', 'kota kecil, lingkungan kota')],
        '所': [('所', 'ところ', 'tempat'), ('近所', 'きんじょ', 'lingkungan sekitar, tetangga')],
        '守': [('守る', 'まもる', 'mematuhi, menjaga')],
        '貸': [('貸す', 'かす', 'meminjamkan'), ('貸して', 'かして', 'pinjamkan (bentuk て)')],
    },
    dialog={
        'title': 'Membiasakan diri dengan aturan kota baru',
        'intro': 'Rina dan Tanaka saling berbagi rencana pindah serta kebiasaan baru di Kobe.',
        'lines': [
            ('Rina', 'らいしゅうひっこす予定です'),
            ('Tanaka', 'そうなんですか'),
            ('Rina', 'しんきょでは毎日じすいする予定です'),
            ('Tanaka', '毎朝ごみを出すようにしています'),
            ('Rina', '町の決まりを守るようにしています'),
        ],
        'questions': [
            ask('Apa dua rencana Rina yang memakai pola 予定です?', 'Pindah minggu depan (らいしゅうひっこす予定です) dan masak sendiri setiap hari di rumah baru (毎日じすいする予定です).'),
            ask('Kebiasaan baik apa yang berusaha dijalankan Tanaka dan Rina?', 'Tanaka berusaha mengeluarkan sampah setiap pagi (毎朝ごみを出すようにしています), dan Rina berusaha menaati peraturan kota (町の決まりを守るようにしています).'),
        ],
    },
    culture=[
        (
            'Lapor alamat di やくしょ setelah pindah',
            'Di Jepang, warga yang pindah rumah wajib melakukan てつづき (pendaftaran じゅうしょ / alamat baru) di '
            'kantor kelurahan/kota (やくしょ) dalam waktu 14 hari. Di sana kamu juga menerima buku panduan aturan ごみ.',
        ),
        (
            'Empat kategori dasar ごみ di rumah Jepang',
            'Kehidupan warga di Kobe sangat dekat dengan pemilahan sampah: もえるごみ (bisa dibakar), もえないごみ '
            '(tidak bisa dibakar), しげんごみ (daur ulang), dan そだいごみ (barang besar seperti かぐ atau かでん lama yang perlu reservasi).',
        ),
    ],
    final=[
        read('毎朝ごみを出すようにしています'),
        read('町の決まりを守るようにしています'),
        write('Tulis: "Saya berusaha mengeluarkan sampah setiap pagi."', '毎朝ごみを出すようにしています'),
        kanji_write(('まち', '町'), ('ところ', '所'), ('まもる', '守る'), ('かす', '貸す')),
    ],
    can=[
        'menyatakan jadwal yang direncanakan dengan V(kamus) / Nの + よていです',
        'menceritakan kebiasaan rutin yang diusahakan dengan Vようにしています',
        'membaca dan menulis kanji 町 所 守 貸',
    ],
)
