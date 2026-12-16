from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-69',
    series='Okayama · Tahap 11 · Sopan di kafe',
    goals=[
        'mempersilakan tamu atau lawan bicara dengan sangat sopan memakai おV(pangkal ます)ください',
        'menghormati tindakan tamu atau atasan memakai bentuk hormat teratur おV(pangkal ます)になります',
        'mengenal kosakata pelayanan di kafe dan penginapan seperti フロント, おしぼり, dan ゆかた',
        'membaca dan menulis 4 kanji: 待 座 茶 様',
    ],
    warmup=[
        fill('雨なので、おおはらびじゅつかんへ来ました', 'なので', lead='Lengkapi:', hint='karena hujan'),
        fill('しゃちょうは旅館にいらっしゃいました', 'いらっしゃいました', lead='Lengkapi:', hint='telah tiba (hormat)'),
        fill('先生はきびだんごがおいしいとおっしゃいました', 'おっしゃいました', lead='Lengkapi:', hint='berkata (hormat)'),
    ],
    vocab=[
        ('Pelayanan penginapan dan kafe', ['furonto', 'annai', 'kochira', 'zabuton', 'yukata', 'oshibori', 'chekkuin', 'chekkuauto', 'choushoku', 'yuushoku']),
        ('Mempersilakan (おVください)', ['shoushou', 'kashikomarimashita', 'osuwarikudasai', 'omachikudasai', 'ohairikudasai', 'gorankudasai']),
        ('Bentuk hormat おVになります', ['oyomininarimasu', 'okaerininarimasu', 'okakininarimashita', 'oyasumininarimasu']),
    ],
    trace=[],
    spell=[],
    patterns=[
        Pattern(
            'o-kudasai',
            'おV(pangkal ます)ください: mempersilakan tamu dengan sangat sopan',
            'お + V(pangkal ます) + ください · ごらんください ("silakan lihat")',
            examples=[
                'どうぞ、こちらの席にお座りください',
                'フロントでしょうしょうお待ちください',
                'どうぞ、ゆっくりおんせんにお入りください',
            ],
            body='Saat mempersilakan tamu duduk, masuk, atau menunggu di kafe dan penginapan, bentuk 〜てください biasa '
                 'masih kurang formal. Gantilah menjadi *お + pangkal ます + ください* (*座って → お座りください*, '
                 '*待って → お待ちください*, *入って → お入りください*). Untuk "silakan lihat", pakai bentuk khusus *ごらんください*.',
            tips=[
                'Jangan menaruh て sebelum ください dalam pola ini: お座りください, bukan ✗{お座ってください}.',
            ],
            exercise=[
                fill('どうぞ、こちらの席にお座りください', 'お座りください', hint='silakan duduk (hormat)'),
                fill('フロントでしょうしょうお待ちください', 'お待ちください', hint='mohon tunggu (hormat)'),
                fill('かしこまりました。チェックインの案内をごらんください', 'ごらんください', hint='silakan lihat (hormat)'),
            ],
        ),
        Pattern(
            'o-ni-narimasu',
            'おV(pangkal ます)になります: menghormati tindakan orang lain',
            'お + V(pangkal ます) + になります',
            examples=[
                '朝食のあと、お客様はチェックアウトしてお帰りになります',
            ],
            body='Untuk kata kerja yang tidak punya bentuk hormat khusus (seperti *帰る*, *読む*, *書く*, *休む*), '
                 'buat bentuk hormat teratur dengan mengapit pangkal ます memakai *お〜になります*: '
                 '*帰ります → お帰りになります*, *読みます → およみになります*, *休む → おやすみになります*.',
            tips=[
                'お〜になります hanya dipakai untuk tindakan tamu, guru, atau atasan, bukan untuk diri sendiri.',
            ],
            exercise=[
                fill('朝食のあと、お客様はチェックアウトしてお帰りになります', 'お帰りになります', hint='pulang (hormat)'),
                fill('朝食のあと、お客様はチェックアウトしてお帰りになります', 'お客様', hint='tamu (hormat)'),
                ask('Bagaimana mengubah 帰ります menjadi bentuk hormat teratur untuk tamu?', 'お帰りになります (お + pangkal ます + になります).'),
            ],
        ),
    ],
    kanji_words={
        '待': [('待つ', 'まつ', 'menunggu'), ('待ちました', 'まちました', 'menunggu (lampau)')],
        '座': [('座る', 'すわる', 'duduk'), ('座って', 'すわって', 'duduk (bentuk て)')],
        '茶': [('お茶', 'おちゃ', 'teh')],
        '様': [('お客様', 'おきゃくさま', 'tamu, pelanggan (hormat)')],
    },
    dialog={
        'title': 'Menyambut tamu di penginapan',
        'intro': 'Staf penginapan di Okayama melayani Rina di meja resepsionis, mencatat jadwal kepulangan direktur, dan mempersilakannya menikmati onsen.',
        'lines': [
            ('Staf', 'フロントでしょうしょうお待ちください'),
            ('Rina', 'ここに座ってもいいですか'),
            ('Staf', 'どうぞ、こちらの席にお座りください'),
            ('Rina', 'しゃちょうは明日お帰りになります'),
            ('Staf', 'どうぞ、ゆっくりおんせんにお入りください'),
        ],
        'questions': [
            ask('Di mana tamu diminta menunggu di awal?', 'Sebentar di meja resepsionis (フロント).'),
            ask('Kapan Pak Direktur akan pulang menurut Rina?', 'Besok (明日お帰りになります).'),
        ],
    },
    culture=[
        (
            'おしぼり dan ざぶとん saat bertamu di ruang tatami',
            'Di kafe tradisional dan 旅館, tamu langsung diberi おしぼり (handuk basah hangat di musim dingin atau '
            'sejuk di musim panas) untuk menyeka tangan sebelum minum お茶. Saat di ruang tatami, hindari menginjak ざぶとん.',
        ),
        (
            'Cara mengenakan ゆかた menuju おんせん',
            'Saat menginap di 旅館, tamu boleh memakai ゆかた untuk bersantai atau berjalan menuju ruang ganti pemandian air panas (saat masuk kolam, ゆかた tetap dilepas). '
            'Selalu lipat sisi kiri ゆかた di atas sisi kanan (kanan di atas kiri hanya dipakai untuk jenazah di Jepang).',
        ),
    ],
    final=[
        read('どうぞ、こちらの席にお座りください'),
        read('朝食のあと、お客様はチェックアウトしてお帰りになります'),
        fill('フロントでしょうしょうお待ちください', 'しょうしょう', lead='Lengkapi:', hint='sebentar (sopan)'),
        kanji_write(('まつ', '待つ'), ('すわる', '座る'), ('おちゃ', 'お茶'), ('おきゃくさま', 'お客様')),
    ],
    can=[
        'mempersilakan tamu dengan sangat sopan memakai おV(pangkal ます)ください',
        'memakai bentuk hormat teratur おV(pangkal ます)になります untuk menghormati orang lain',
        'membaca dan menulis kanji 待 座 茶 様',
    ],
)
