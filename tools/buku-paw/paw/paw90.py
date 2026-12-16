from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-90',
    series='Kobe · Tahap 9 · Kerja bakti',
    goals=[
        'menyatakan mengerjakan ulang sesuatu supaya lebih benar memakai V(pangkal ます)なおします',
        'membedakan Nについて ("tentang ...") dan Nによると ("menurut ...")',
        'membahas tugas kerja bakti (作業) dan cara memilah sampah (分け方)',
        'membaca dan menulis 4 kanji: 仕 業 写 真',
    ],
    warmup=[
        fill('ここに止まれとかいてあります', '止まれ', lead='Lengkapi:', hint='berhenti!'),
        fill('道のそうじをさせられました', 'させられました', lead='Lengkapi:', hint='disuruh'),
        order('あたまを守れ', ['あたま', 'を', '守れ']),
    ],
    vocab=[
        ('Mengerjakan ulang (〜なおす)', ['wakenaoshimashita', 'kakinaoshimashita', 'arainaoshimashita', 'kangaenaoshimasu']),
        ('Penjelasan dan sumber kabar', ['wakekata', 'niyoruto', 'setsumeishimasu']),
    ],
    trace=['wakekata', 'niyoruto'],
    spell=['wakenaoshimashita', 'kakinaoshimashita', 'setsumeishimasu'],
    patterns=[
        Pattern(
            'naosu',
            'V(pangkal ます)なおします: mengerjakan ulang supaya benar',
            'V(pangkal ます) + なおします / なおしました',
            examples=[
                'ごみをわけなおしました',
                '名前をかきなおしました',
                '窓をあらいなおしました',
            ],
            body='Tambahkan *なおします* pada pangkal kata kerja ます untuk menyatakan *mengulang kembali suatu tindakan '
                 'dari awal supaya lebih rapi atau benar* (*わけなおしました* = memilah ulang, *かきなおしました* = menulis '
                 'ulang, *あらいなおしました* = mencuci ulang, *かんがえなおします* = memikirkan ulang).',
            tips=[
                'Beda また + V ("melakukan lagi lain waktu") vs Vなおします ("mengulang untuk memperbaiki kesalahan atau menyempurnakan hasil").',
                'Tempelkan なおします pada pangkal ます, bukan bentuk kamus (かきなおしました, bukan ✗{かくなおしました}).',
            ],
            exercise=[
                fill('ごみをわけなおしました', 'わけなおしました', hint='memilah ulang'),
                order('予定をかんがえなおします', ['予定', 'を', 'かんがえなおします']),
                write('Tulis: "Saya mencuci ulang jendelanya."', '窓をあらいなおしました'),
            ],
        ),
        Pattern(
            'nitsuite-niyoruto',
            'Nについて・Nによると: "tentang ..." & "menurut ..."',
            'topik + について + 説明します / 質問 · sumber + によると、 + ...だそうです',
            examples=[
                'ごみの分け方について説明します',
                '天気予報によると、午後は雨だそうです',
                'お知らせによると、作業は朝からだそうです',
            ],
            body='Dua pasangan partikel yang mirip bentuknya tapi berbeda fungsi: *Nについて* berarti *"tentang / mengenai N"* '
                 '(dipakai bersama menjelaskan, bertanya, atau belajar: *分け方について説明します*, *くんれんについて質問があります*). '
                 'Sedangkan *Nによると* berarti *"menurut sumber N"* dan biasanya ditutup dengan *〜そうです* (*天気予報によると、午後は雨だそうです*).',
            tips=[
                'Jangan tertukar: について menunjuk *topik bahasan*, sedangkan によると menunjuk *sumber informasi* dan berpasangan dengan そうです / ということです.',
            ],
            exercise=[
                fill('ごみの分け方について説明します', 'について', hint='tentang'),
                order('天気予報によると、午後は雨だそうです', ['天気予報', 'によると、', '午後', 'は', '雨', 'だそうです']),
                write('Tulis: "Saya punya pertanyaan tentang latihan."', 'くんれんについて質問があります'),
            ],
        ),
    ],
    kanji_words={
        '仕': [('仕事', 'しごと', 'pekerjaan')],
        '業': [('作業', 'さぎょう', 'pekerjaan, tugas')],
        '写': [('写真', 'しゃしん', 'foto')],
        '真': [('写真', 'しゃしん', 'foto'), ('真ん中', 'まんなか', 'tepat di tengah')],
    },
    dialog={
        'title': 'Hari Sabtu sibuk kerja bakti warga',
        'intro': 'Rina dan Tanaka mengikuti kerja bakti warga Kobe dari pagi hingga membereskan ulang sampah dan jendela.',
        'lines': [
            ('Tanaka', 'お知らせによると、作業は朝からだそうです'),
            ('Petugas', 'ごみの分け方について説明します'),
            ('Rina', 'ごみをわけなおしました'),
            ('Tanaka', '窓をあらいなおしました'),
            ('Rina', '作業の土曜日は忙しい一日でした'),
        ],
        'questions': [
            ask('Mulai kapan kerja bakti berlangsung menurut pengumuman?', 'Mulai pagi hari (作業は朝からだそうです).'),
            ask('Apa topik yang dijelaskan petugas kepada warga?', 'Tentang cara memilah sampah (ごみの分け方について).'),
            ask('Apa yang dikerjakan ulang oleh Rina dan Tanaka?', 'Rina memilah ulang sampah (ごみをわけなおしました) dan Tanaka mencuci ulang jendela (窓をあらいなおしました).'),
        ],
    },
    culture=[
        (
            'Ketelitian memperbaiki lewat ungkapan 〜なおします',
            'Dalam bahasa Jepang, akhiran 〜なおします (seperti かきなおしました atau かんがえなおします) mencerminkan sikap '
            'kerja yang rapi: tidak ragu mengulang dari awal bila hasil pertama belum bersih atau belum tepat.',
        ),
        (
            'Mengecek 天気予報 sebelum 作業 luar ruang',
            'Karena jadwal kerja bakti (作業) warga sering melibatkan halaman dan taman luar ruang, pengurus '
            'lingkungan selalu memantau 天気予報 (prakiraan cuaca) dan memberi tahu lewat お知らせ bila hujan turun.',
        ),
    ],
    final=[
        read('ごみの分け方について説明します'),
        read('天気予報によると、午後は雨だそうです'),
        write('Tulis: "Saya menulis ulang nama saya."', '名前をかきなおしました'),
        kanji_write(('しごと', '仕事'), ('さぎょう', '作業'), ('しゃしん', '写真')),
    ],
    can=[
        'menyatakan mengulang tindakan supaya lebih benar memakai V(pangkal ます)なおします',
        'membedakan Nについて ("tentang") dan Nによると ("menurut")',
        'membaca dan menulis kanji 仕 業 写 真',
    ],
)
