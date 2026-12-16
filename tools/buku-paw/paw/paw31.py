from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-31',
    series='Hiroshima · Tahap 4 · Arah dan izin',
    goals=[
        'mengubah kata kerja Grup 1 ke bentuk て sesuai bunyi akhirannya',
        'meminta tolong memakai kata kerja Grup 1 + ください (まって, かいて, てつだって, けして)',
        'mengenal kosakata fasilitas stasiun dan trem di Hiroshima',
        'membaca dan menulis 2 kanji: 入 出',
    ],
    warmup=[
        fill('窓を開けてください', '開けて', lead='Lengkapi:', hint='tolong buka'),
        fill('きっぷを見せてください', '見せて', lead='Lengkapi:', hint='tolong perlihatkan'),
        fill('ちょっときゅうけいをしてください', 'してください', lead='Lengkapi:', hint='silakan lakukan'),
    ],
    vocab=[
        ('Stasiun dan trem', ['ticket-gate', 'info-desk', 'platform', 'transfer-n', 'tram', 'ticket-office', 'parking-lot', 'onegaishimasu']),
        ('Kata kerja Grup 1', ['turn-off', 'turn-off-masu', 'sit-v', 'sit-masu', 'stand-v', 'stand-masu', 'hurry-v', 'hurry-masu', 'call-v', 'call-masu', 'help-v', 'help-masu']),
        ('Bentuk て Grup 1', ['turn-off-te', 'sit-te', 'stand-te', 'wait-te', 'write-te', 'call-te', 'hurry-te', 'read-te', 'help-te']),
        ('Bentuk て Grup 2', ['teach-te']),
    ],
    trace=['wait-te', 'sit-te'],
    spell=['ticket-gate', 'platform', 'transfer-n'],
    patterns=[
        Pattern(
            'te-form',
            'Bentuk Vて Grup 1: aturan perubahan bunyi',
            'い/ち/り→って · み/び/に→んで · き→いて · ぎ→いで · し→して',
            examples=[
                'テレビを消してください',
                'ここに名前を書いてください',
                'ちょっと手伝ってください',
            ],
            body='Kata kerja Grup 1 berubah ke *bentuk て* tergantung suku kata tepat sebelum ます. Akhiran *い・ち・り* '
                 'menjadi *って* (*まって*, *すわって*, *たって*, *てつだって*); akhiran *み・び・に* menjadi *んで* '
                 '(*よんで*); *き* menjadi *いて* (*かいて*), *ぎ* menjadi *いで* (*いそいで*), dan *し* menjadi *して* '
                 '(*けして*).',
            tips=[
                'Perhatikan perbedaan いそぎます → いそいで (memakai で) dan かきます → かいて (memakai て).',
                'Hati-hati pada いきます: bentuk て-nya memakai って, bukan ✗{いいて}.',
            ],
            exercise=[
                fill('ここに名前を書いてください', '書いて', hint='tulis (bentuk て)'),
                order('テレビを消してください', ['テレビ', 'を', '消して', 'ください']),
                write('Tulis: "Tolong beri tahu cara ganti kereta."', 'のりかえをおしえてください'),
            ],
        ),
    ],
    kanji_words={
        '入': [('入口', 'いりぐち', 'pintu masuk gedung')],
        '出': [('出口', 'でぐち', 'pintu keluar')],
    },
    dialog={
        'title': 'Bertanya di stasiun Hiroshima',
        'intro': 'Rina meminta bantuan petugas di pusat informasi stasiun sebelum naik kereta.',
        'lines': [
            ('Rina', 'ちょっと手伝ってください'),
            ('Petugas', 'きっぷうりばはホームの近くにあります'),
            ('Rina', 'ちょっと待ってください'),
            ('Petugas', 'きっぷを見せてください'),
            ('Petugas', 'ここに名前を書いてください'),
        ],
        'questions': [
            ask('Di mana letak loket tiket menurut petugas?', 'Di dekat peron (ホーム).'),
            ask('Dua hal apa yang diminta petugas kepada Rina?', 'Memperlihatkan tiket dan menulis nama.'),
        ],
    },
    culture=[
        (
            'Trem (ろめんでんしゃ) ikon kota Hiroshima',
            'Hiroshima terkenal memiliki jaringan ろめんでんしゃ (trem jalan raya) terbesar di Jepang. Warga lokal '
            'dan wisatawan memakainya untuk berkeliling pusat kota sampai dekat pelabuhan menuju Miyajima.',
        ),
        (
            'Pusat informasi (あんないじょ) di stasiun besar',
            'Kalau bingung mencari ホーム atau jalur のりかえ di stasiun Jepang, langsung saja menuju あんないじょ '
            'dan katakan おねがいします. Petugas stasiun sangat terbiasa memandu pendatang.',
        ),
    ],
    final=[
        read('きっぷうりばはホームの近くにあります'),
        read('ここに名前を書いてください'),
        write('Tulis: "Tolong panggilkan taksi."', 'タクシーをよんでください'),
        kanji_write(('はいる', '入る'), ('でる', '出る')),
    ],
    can=[
        'mengubah kata kerja Grup 1 ke bentuk て dengan benar',
        'memakai Vてください untuk meminta tolong dalam situasi stasiun',
        'mengenal istilah penting stasiun dan trem di Hiroshima',
        'membaca dan menulis kanji 入 出',
    ],
)
