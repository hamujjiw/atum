from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-62',
    series='Okayama · Tahap 7 · Oleh-oleh dan kabar',
    goals=[
        'menilai kemudahan atau kesulitan melakukan sesuatu dengan V(pangkal ます)やすい dan にくい',
        'menyampaikan kabar dari sumber lain ("katanya ...") memakai (bentuk biasa)そうです',
        'membahas rasa makanan, kenyamanan barang, serta kabar acara 祭り di Okayama',
        'membaca dan menulis 4 kanji: 物 選 祭 予',
    ],
    warmup=[
        fill('この桃は甘そうです', '甘そう', lead='Lengkapi:', hint='kelihatannya manis'),
        fill('びぜんやきのデザインがよさそうです', 'よさそう', lead='Lengkapi:', hint='kelihatannya bagus'),
        order('スーツケースは重すぎます', ['スーツケース', 'は', '重すぎます']),
    ],
    vocab=[
        ('Mudah dan sulit (〜やすい・にくい)', ['mochiyasui', 'wareyasui', 'hakiyasui', 'mochinikui', 'erabiyasui', 'tsukaiyasui']),
        ('Rasa dan selera', ['suppai-a', 'nigai-a', 'shoppai-a', 'kiniirimashita']),
        ('Festival dan kabar', ['matsuri', 'ibento', 'pareedo', 'odori', 'yohou', 'uwasa', 'posutaa', 'taifuu', 'kion', 'sagaru-v', 'agaru-v', 'netto']),
    ],
    trace=[],
    spell=['uwasa', 'taifuu'],
    patterns=[
        Pattern(
            'yasui-nikui',
            'V(pangkal ます)やすい・にくい: mudah atau sulit dilakukan',
            'V(pangkal ます) + やすい (mudah / nyaman) · V(pangkal ます) + にくい (sulit)',
            examples=[
                'このはこは軽いし、持ちやすいです',
                '重いはこは持ちにくいです',
            ],
            body='Tempelkan *やすい* ("mudah / nyaman") atau *にくい* ("sulit") pada pangkal kata kerja ます untuk '
                 'menilai sifat benda saat dipakai: *もちやすい* (mudah dibawa), *もちにくい* (sulit dibawa), '
                 '*はきやすい* (nyaman dipakai untuk celana/sepatu), *つかいやすい* (mudah dipakai), *選びやすい* '
                 '(mudah dipilih), dan *われやすい* (mudah pecah). Hasil gabungannya berperilaku seperti kata sifat い.',
            tips=[
                'やすい di sini berarti "mudah/nyaman", bukan "murah" (やすい kata sifat berdiri sendiri).',
                'Perhatikan pasangan bentuknya: このジーンズはじょうぶではきやすいです ("Celana jin ini kuat dan nyaman dipakai").',
            ],
            exercise=[
                fill('サイズがぴったりで、はきやすいです', 'はきやすい', hint='nyaman dipakai'),
                order('サイズがぴったりで、はきやすいです', ['サイズ', 'が', 'ぴったり', 'で、', 'はきやすい', 'です']),
                write('Tulis: "Celana jin ini kuat dan nyaman dipakai."', 'このジーンズはじょうぶではきやすいです'),
            ],
        ),
        Pattern(
            'sou-denbun',
            '(bentuk biasa)そうです: menyampaikan kabar "katanya ..."',
            'sumber + によると、 + kalimat bentuk biasa + そうです',
            examples=[
                'こんばん岡山で祭りがあるそうです',
                'ポスターによると、イベントでパレードとおどりがあるそうです',
            ],
            body='Kalau kamu menyampaikan informasi yang *didengar atau dibaca dari sumber lain* (poster, berita, '
                 'teman, prakiraan cuaca), taruh *そうです* setelah kalimat *bentuk biasa yang utuh* (*あるそうです*, '
                 '*来るそうです*). Untuk menyebut sumber kabarnya, awali dengan *〜によると、* ("menurut ...").',
            tips=[
                'Bedakan dua 〜そうです: 甘そうです (buang い = "kelihatannya manis") vs 甘い + そうです (bentuk utuh = "katanya manis").',
                'Untuk kata benda atau kata sifat な sebelum そうです ("katanya"), bentuk biasa tetap memakai だ.',
            ],
            exercise=[
                fill('こんばん岡山で祭りがあるそうです', 'あるそうです', hint='katanya ada'),
                order('こんばん岡山で祭りがあるそうです', ['こんばん', '岡山', 'で', '祭り', 'が', 'ある', 'そうです']),
                order('ポスターによると、イベントでパレードとおどりがあるそうです', ['ポスター', 'によると、', 'イベント', 'で', 'パレード', 'と', 'おどり', 'が', 'ある', 'そうです']),
            ],
        ),
    ],
    kanji_words={
        '物': [('食べ物', 'たべもの', 'makanan'), ('飲み物', 'のみもの', 'minuman')],
        '選': [('選ぶ', 'えらぶ', 'memilih'), ('選びやすい', 'えらびやすい', 'mudah dipilih')],
        '祭': [('祭り', 'まつり', 'festival'), ('お祭り', 'おまつり', 'festival')],
        '予': [('予', 'よ', 'prakiraan (dalam よほう)')],
    },
    dialog={
        'title': 'Selai buah dan kabar festival malam ini',
        'intro': 'Sambil membereskan belanjaan oleh-oleh, Rina dan Tanaka membahas festival di Okayama.',
        'lines': [
            ('Rina', 'すっぱいジャムより甘いジャムが気に入りました'),
            ('Tanaka', 'スーツケースは重すぎます'),
            ('Tanaka', 'こんばん岡山で祭りがあるそうです'),
            ('Rina', 'ポスターによると、イベントでパレードとおどりがあるそうです'),
        ],
        'questions': [
            ask('Selai rasa apa yang lebih disukai Rina?', 'Selai manis daripada selai asam (すっぱいジャムより甘いジャムが気に入りました).'),
            ask('Acara apa yang katanya akan berlangsung di Okayama malam ini?', 'Festival (祭り).'),
            ask('Dari mana Rina tahu akan ada parade dan tarian?', 'Dari poster (ポスターによると).'),
        ],
    },
    culture=[
        (
            'Okayama Momotaro Matsuri (お祭り di Okayama)',
            'Setiap musim panas, Kota Okayama menggelar Momotaro Matsuri yang meriah dengan パレード (parade) dan '
            'おどり (tarian Uraja) di mana peserta merias wajah berwarna cerah dan menari bersama warga di jalan utama.',
        ),
        (
            'Stiker われやすい saat mengirim keramik',
            'Kalau membeli keramik seperti びぜんやき di Jepang, penjaga toko biasanya membungkusnya berlapis-lapis '
            'karena barang pecah belah (われやすい) diperlakukan sangat hati-hati di jasa pengiriman.',
        ),
    ],
    final=[
        read('こんばん岡山で祭りがあるそうです'),
        read('すっぱいジャムより甘いジャムが気に入りました'),
        write('Tulis: "Ukurannya pas sekali dan nyaman dipakai."', 'サイズがぴったりで、はきやすいです'),
        kanji_write(('たべもの', '食べ物'), ('えらぶ', '選ぶ'), ('まつり', '祭り')),
    ],
    can=[
        'menyatakan mudah atau sulit dilakukan dengan V(pangkal ます)やすい dan にくい',
        'menyampaikan kabar dari sumber lain dengan (bentuk biasa)そうです dan 〜によると',
        'membaca dan menulis kanji 物 選 祭 予',
    ],
)
