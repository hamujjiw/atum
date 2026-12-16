from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-160',
    series='Nagoya · Tahap 8 · Kereta masa depan',
    goals=[
        'menyatakan perubahan yang sedang berlangsung perlahan memakai V(ます)つつある',
        'memahami dan memakai bentuk pengumuman resmi ("karena ..." / "per ...") dengan Nにつき',
        'mengenal kosakata kereta maglev (Linear), museum kereta Nagoya, dan diskusi',
        'membaca dan menulis 5 kanji N3: 因 未 論 係 森',
    ],
    warmup=[
        fill('忙しくて、旅行どころではありません', 'どころではありません', lead='Lengkapi:', hint='bukan saatnya'),
        fill('適当な判断は事故を起こしかねません', 'かねません', lead='Lengkapi:', hint='bisa-bisa'),
        fill('原因が分からないと、同じ事故を起こしかねません', '原因', lead='Lengkapi:', hint='penyebab'),
    ],
    vocab=[
        ('Kereta masa depan', ['rinia', 'mirai', 'susumi', 'kawari', 'giron', 'tsunagu', 'chijimeru', 'tsuushin']),
        ('Museum dan pengumuman', ['tetsudoukan', 'toorenai', 'kankei', 'tadashi', 'nozoku', 'fukumeru', 'wakeru']),
    ],
    trace=['mirai', 'giron'],
    spell=['rinia', 'kankei'],
    patterns=[
        Pattern(
            'tsutsu-aru',
            'V(ます)つつある: sedang terus berubah / berproses',
            'V(akar ます perubahan) + つつあります',
            examples=['リニアの工事は進みつつあります', '未来の電車が完成しつつあります'],
            body='Gunakan *V(ます)つつあります* dalam gaya resmi atau berita untuk menggambarkan perubahan bertahap yang saat ini sedang bergerak maju (*変わりつつあります* = sedang terus berubah, *進みつつあります* = sedang terus berjalan).',
            tips=[
                'つつあります hanya dipakai dengan kata kerja perubahan/proses (変わりつつあります, 進みつつあります, 完成しつつあります), bukan aksi biasa seperti ✗{食べつつあります}.',
            ],
            exercise=[
                fill('リニアの工事は進みつつあります', 'つつあります', hint='sedang terus berjalan'),
                order('未来の電車が完成しつつあります', ['未来の電車が', '完成', 'しつつあります']),
                write('Tulis: "Kota Nagoya sedang terus berubah."', '名古屋の町は変わりつつあります'),
            ],
        ),
        Pattern(
            'ni-tsuki',
            'Nにつき: karena N (pengumuman resmi)',
            'N (sebab resmi) + につき、+ pemberitahuan',
            examples=['工事につき、関係のない人は入れません', '鉄道館は工事につき、休みです'],
            body='Pola *Nにつき* sangat sering muncul pada papan pengumuman di stasiun, jalan, dan toko untuk menyatakan alasan singkat secara formal ("karena ada konstruksi, jalan tidak bisa dilewati"). Di konteks tarif, *につき* juga berarti "per (satuan)".',
            tips=[
                'Nにつき khusus untuk bahasa papan pengumuman atau tulisan resmi, bukan percakapan santai dengan teman.',
            ],
            exercise=[
                fill('鉄道館は工事につき、休みです', 'につき', hint='karena (pengumuman)'),
                order('工事につき、関係のない人は入れません', ['工事につき、', '関係のない人は', '入れません']),
                write('Tulis: "Museum kereta tutup karena ada perbaikan."', '鉄道館は工事につき、休みです'),
            ],
        ),
    ],
    kanji_words={
        '因': [('原因', 'げんいん', 'penyebab')],
        '未': [('未来', 'みらい', 'masa depan')],
        '論': [('議論', 'ぎろん', 'diskusi')],
        '係': [('関係', 'かんけい', 'hubungan')],
        '森': [('森', 'もり', 'hutan kecil')],
    },
    dialog={
        'title': 'Kunjungan ke Museum Kereta Nagoya',
        'intro': 'Rina dan Kenji mengunjungi kawasan pelabuhan Nagoya dan melihat papan proyek kereta maglev serta museum kereta.',
        'lines': [
            ('Kenji', 'リニアの工事は進みつつあります'),
            ('Rina', '未来の電車が完成しつつあります'),
            ('Kenji', '名古屋の町は変わりつつあります'),
            ('Rina', '鉄道館は工事につき、休みです'),
            ('Kenji', '工事につき、関係のない人は入れません'),
        ],
        'questions': [
            ask('Proyek masa depan apa yang sedang terus berjalan di Nagoya?', 'Pembangunan kereta maglev (リニアの工事) dan kereta masa depan yang sedang menuju selesai (未来の電車が完成しつつあります).'),
            ask('Kenapa museum kereta tutup dan orang umum tidak boleh masuk?', 'Karena ada pekerjaan konstruksi atau perbaikan (工事につき).'),
        ],
    },
    culture=[
        (
            'Kereta リニア (Chuo Shinkansen) dan Nagoya',
            'Proyek kereta levitasi magnetik リニア (SCMAGLEV) dirancang menghubungkan Tokyo dan Nagoya berkecepatan sekitar 500 km/jam, memangkas perjalanan menjadi sekitar 40 menit saja.',
        ),
        (
            'SCMAGLEV and Railway Park (鉄道館) Nagoya',
            'Di Nagoya terdapat museum kereta besar milik JR Central yang memamerkan lokomotif uap klasik, deretan Shinkansen bersejarah, hingga kereta prototipe リニア yang memecahkan rekor kecepatan dunia.',
        ),
    ],
    final=[
        read('リニアの工事は進みつつあります'),
        read('工事につき、関係のない人は入れません'),
        write('Tulis: "Kereta masa depan sedang menuju selesai."', '未来の電車が完成しつつあります'),
        kanji_write(('げんいん', '原因'), ('みらい', '未来'), ('ぎろん', '議論'), ('かんけい', '関係'), ('もり', '森')),
    ],
    can=[
        'menggambarkan perubahan bertahap yang sedang berlangsung memakai V(ます)つつあります',
        'membaca dan memakai pengumuman resmi dengan Nにつき',
        'membaca dan menulis kanji 因 未 論 係 森',
    ],
)
