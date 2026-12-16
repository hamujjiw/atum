from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-80',
    series='Kobe · Tahap 4 · Rumah hangat dan klinik',
    goals=[
        'menyatakan kegiatan yang berlangsung sepanjang suatu rentang waktu memakai 〜間 (tanpa に)',
        'menyatakan hal yang kadang-kadang terjadi memakai V(kamus/ない)ことがあります',
        'mengenal kosakata berkunjung ke klinik (もんしんひょう, まちあいしつ, かんごし, しょうじょう)',
        'membaca dan menulis 4 kanji kesehatan: 痛 悪 元 心',
    ],
    warmup=[
        fill('部屋をあたたかくします', 'あたたかく', lead='Lengkapi:', hint='menjadi hangat'),
        fill('電気をつけたまま寝ます', 'つけたまま', lead='Lengkapi:', hint='tetap menyala'),
        order('夜は部屋をしずかにします', ['夜', 'は', '部屋', 'を', 'しずかに', 'します']),
    ],
    vocab=[
        ('Keadaan di kamar', ['tsuketeimasu', 'neteiru', 'kanki', 'madogiwa', 'nemurenai']),
        ('Gejala dan kunjungan klinik', ['kaze-gimi', 'shoujou', 'kenkou', 'monshinhyou', 'machiaishitsu', 'kangoshi', 'chuusha']),
    ],
    trace=['kenkou', 'shoujou'],
    spell=['kanki', 'kangoshi', 'chuusha'],
    patterns=[
        Pattern(
            'aida',
            'Nの間／Vている間: "sepanjang waktu itu terus ..."',
            'Nの / Vている + 間 + (ずっと) + kegiatan yang berlangsung terus',
            examples=[
                '夜の間ずっとだんぼうをつけています',
                'ねている間ずっとかしつきをつけています',
            ],
            body='Berbeda dari 〜間に (Paw 72, untuk satu kejadian singkat di tengah rentang), pola *〜間* *tanpa に* '
                 'dipakai ketika kegiatan kedua berlangsung *terus-menerus sepanjang rentang waktu itu*, sering '
                 'dipertegas dengan kata *ずっと* (*夜の間ずっとだんぼうをつけています*).',
            tips=[
                'Ingat perbedaannya: 〜間に = satu aksi singkat di tengah jalan; 〜間 (tanpa に) = terus-menerus dari awal sampai akhir (sering bersama ずっと).',
                'Setelah kata benda pakai の (夜の間); setelah kata kerja pakai bentuk ている (ねている間).',
            ],
            exercise=[
                fill('夜の間ずっとだんぼうをつけています', '間', hint='sepanjang (tanpa に)'),
                order('ねている間ずっとかしつきをつけています', ['ねている', '間', 'ずっと', 'かしつき', 'を', 'つけています']),
                write('Tulis: "Sepanjang malam saya terus menyalakan pemanas."', '夜の間ずっとだんぼうをつけています'),
            ],
        ),
        Pattern(
            'koto-ga-aru',
            'V(kamus/ない)ことがあります: "kadang-kadang ..."',
            'V(kamus) / V(ない) + ことがあります',
            examples=[
                '夜に熱が出ることがあります',
                '夜にせきが出ることがあります',
                '夜にねむれないことがあります',
            ],
            body='Perhatikan bentuk kata kerja di depan *ことがあります*: bila memakai bentuk *kamus* (*出る*, *ねむれない*) '
                 'atau bentuk *ない*, artinya bukan pengalaman masa lalu, melainkan *"kadang-kadang terjadi"* '
                 '(*夜に熱が出ることがあります*). Pola ini sangat berguna saat menjelaskan gejala ke dokter.',
            tips=[
                'Bedakan bentuknya: Vたことがあります ("pernah mengalami") vs V(kamus/ない)ことがあります ("kadang-kadang terjadi").',
                'Untuk menjelaskan gejala yang naik-turun di klinik, pola 〜ことがあります jauh lebih tepat daripada bentuk selalu.',
            ],
            exercise=[
                fill('夜に熱が出ることがあります', 'ことがあります', hint='kadang-kadang'),
                order('夜にねむれないことがあります', ['夜', 'に', 'ねむれない', 'ことがあります']),
                write('Tulis: "Kadang saya batuk di malam hari."', '夜にせきが出ることがあります'),
            ],
        ),
    ],
    kanji_words={
        '痛': [('痛い', 'いたい', 'sakit, nyeri')],
        '悪': [('悪い', 'わるい', 'buruk, tidak enak')],
        '元': [('元気', 'げんき', 'sehat, bersemangat'), ('お元気で', 'おげんきで', 'semoga sehat selalu')],
        '心': [('心ぱい', 'しんぱい', 'khawatir')],
    },
    dialog={
        'title': 'Menjelaskan keluhan di klinik Kobe',
        'intro': 'Karena agak masuk angin (かぜぎみ), Rina memeriksakan diri ke klinik dekat apartemennya.',
        'lines': [
            ('Dokter', 'どうしましたか'),
            ('Rina', '夜に熱が出ることがあります'),
            ('Rina', '夜にせきが出ることがあります'),
            ('Dokter', 'そうなんですか'),
            ('Rina', 'ねている間ずっとかしつきをつけています'),
            ('Dokter', '熱がありますから、むりしないほうがいいです'),
        ],
        'questions': [
            ask('Dua keluhan apa yang kadang dialami Rina pada malam hari?', 'Kadang demam (熱が出る) dan kadang batuk (せきが出る).'),
            ask('Alat apa yang terus dinyalakan Rina selama tidur, dan apa saran dokter?', 'Pelembap udara (かしつき); dokter menyarankan agar tidak memaksakan diri karena demam (むりしないほうがいいです).'),
        ],
    },
    culture=[
        (
            'もんしんひょう di まちあいしつ klinik Jepang',
            'Saat pertama kali berobat di klinik Jepang, pasien mengisi もんしんひょう (formulir riwayat keluhan) di '
            'まちあいしつ (ruang tunggu) berisi しょうじょう (gejala), alergi, dan obat yang diminum sebelum dipanggil かんごし (perawat).',
        ),
        (
            'Pentingnya かんき (ganti udara) di musim dingin',
            'Meskipun udara dingin, dokter dan warga di Jepang rutin melakukan かんき (membuka jendela beberapa menit) '
            'supaya udara kamar segar dan kelembapan tidak pengap saat pemanas dinyalakan lama.',
        ),
    ],
    final=[
        read('ねている間ずっとかしつきをつけています'),
        read('夜に熱が出ることがあります'),
        write('Tulis: "Kadang saya tidak bisa tidur di malam hari."', '夜にねむれないことがあります'),
        kanji_write(('いたい', '痛い'), ('わるい', '悪い'), ('げんき', '元気')),
    ],
    can=[
        'membedakan 〜間 (sepanjang rentang, tanpa に) dan 〜間に (satu titik di tengah rentang)',
        'menyatakan kejadian yang kadang-kadang terjadi dengan V(kamus/ない)ことがあります',
        'membaca dan menulis kanji 痛 悪 元 心',
    ],
)
