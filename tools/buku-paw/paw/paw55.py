from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-55',
    series='Okayama · Tahap 4 · Rencana dan mencoba',
    goals=[
        'mengajak dengan santai memakai bentuk volisional (〜よう / 〜おう) dan menyatakan niat dengan 〜ようと思っています',
        'menyatakan rencana yang sudah lebih mantap memakai V(kamus/ない)つもりです',
        'membahas rencana perjalanan ke Kurashiki (くらしき) dan Pulau Naoshima (なおしま)',
        'membaca dan menulis 4 kanji perencanaan: 決 計 画 島',
    ],
    warmup=[
        fill('旅館をよやくしておきます', 'ておきます', lead='Lengkapi:', hint='pesan dulu'),
        fill('かぎを忘れてしまいました', 'しまいました', lead='Lengkapi:', hint='telanjur lupa'),
        fill('タオルをここに置いておきます', 'おきます', lead='Lengkapi:', hint='taruh dulu'),
    ],
    vocab=[
        ('Menyusun rencana', ['keikaku', 'yotei', 'kimaru-v', 'gaidobukku', 'koosu', 'mazu', 'tsugini', 'tanoshimi']),
        ('Wisata dan aktivitas', ['kurashiki', 'naoshima', 'renkyuu', 'minato', 'higaeri', 'sanpo-n', 'shashin-toru', 'tamesu-v']),
        ('Ajakan dan niat', ['ikou-v', 'torou-v', 'norou-v', 'shiyou-v', 'kimeyou-v', 'tabeyou-v', 'omotteimasu']),
    ],
    trace=[],
    spell=[],
    patterns=[
        Pattern(
            'ikou',
            '〜よう・〜ようと思っています: ajakan santai & menyatakan niat',
            'V(volisional) · V(volisional) + と思っています',
            examples=[
                '明日くらしきへ行こう',
            ],
            body='Bentuk volisional adalah versi santai dari 〜ましょう untuk mengajak teman akrab (*食べます → 食べよう*, '
                 '*決める → 決めよう*, *行きます → いこう*, *します → しよう*). Jika di belakangnya ditambahkan '
                 '*おもっています*, maknanya berubah menjadi niat pribadi yang sudah terpikirkan sejak tadi.',
            tips=[
                'Golongan II cukup ganti ます jadi よう (食べよう, 決めよう); golongan I ubah bunyi i menjadi o + う (いこう, のろう, とろう).',
            ],
            exercise=[
                fill('明日くらしきへ行こう', '行こう', hint='ayo pergi (santai)'),
                order('明日くらしきへ行こう', ['明日', 'くらしき', 'へ', '行こう']),
                fill('ガイドブックでコースを決めよう', '決めよう', hint='ayo putuskan'),
            ],
        ),
        Pattern(
            'tsumori',
            'V(kamus/ない)つもりです: menyatakan rencana mantap',
            'V(kamus) / V(ない) + つもりです',
            examples=[
                'なおしまで旅館にとまるつもりです',
            ],
            body='Tambahkan *つもりです* langsung sesudah kata kerja bentuk kamus (*とまるつもりです*) atau bentuk ない '
                 'untuk menyatakan rencana yang sudah cukup pasti akan kamu lakukan (atau tidak kamu lakukan).',
            tips=[
                'Di depan つもりです pakai bentuk kamus atau ない, bukan bentuk ます: とまるつもりです, bukan ✗{とまりますつもりです}.',
            ],
            exercise=[
                fill('なおしまで旅館にとまるつもりです', 'つもりです', hint='berencana'),
                fill('なおしまで旅館にとまるつもりです', 'とまる', hint='menginap (kamus)'),
                ask('Apa beda nuansa bentuk volisional + おもっています dengan つもりです?', 'おもっています menyatakan niat yang baru dipertimbangkan, sedangkan つもりです menyatakan rencana yang sudah lebih mantap.'),
            ],
        ),
    ],
    kanji_words={
        '決': [('決める', 'きめる', 'memutuskan'), ('決まる', 'きまる', 'diputuskan')],
        '計': [('計画', 'けいかく', 'rencana'), ('時計', 'とけい', 'jam dinding')],
        '画': [('計画', 'けいかく', 'rencana')],
        '島': [('島', 'しま', 'pulau')],
    },
    dialog={
        'title': 'Merencanakan perjalanan ke Naoshima',
        'intro': 'Rina dan Tanaka membahas rencana perjalanan dari Okayama ke Pulau Naoshima saat akhir pekan.',
        'lines': [
            ('Tanaka', 'なおしまで旅館にとまるつもりです'),
            ('Rina', '明日くらしきへ行こう'),
            ('Tanaka', 'タオルをここに置いておきます'),
            ('Rina', 'きっぷをなくしてしまいました'),
            ('Tanaka', 'どうしたんですか'),
        ],
        'questions': [
            ask('Apa rencana Tanaka saat pergi ke Naoshima?', 'Menginap di ryokan di Naoshima (なおしまで旅館にとまるつもりです).'),
            ask('Apa ajakan Rina dan kejadian tak terduga apa yang menimpanya?', 'Rina mengajak pergi ke Kurashiki besok (明日くらしきへ行こう), lalu tiketnya hilang (きっぷをなくしてしまいました).'),
        ],
    },
    culture=[
        (
            'Pulau seni Naoshima (なおしま)',
            'Dari Pelabuhan Uno di Prefektur Okayama, kapal feri menuju Pulau なおしま hanya memakan waktu sekitar '
            '20 menit. Pulau kecil di Laut Pedalaman Seto ini terkenal di seluruh dunia karena museum dan patung seni terbuka.',
        ),
        (
            'Wisata sehari (ひがえり) ke Kurashiki',
            'くらしき berjarak kurang dari 20 menit dengan kereta dari Stasiun Okayama. Kawasan kanal tuanya yang '
            'bernama Bikan sangat populer untuk さんぽ (jalan-jalan santai) dan wisata pulang-pergi sehari (ひがえり).',
        ),
    ],
    final=[
        read('なおしまで旅館にとまるつもりです'),
        read('きっぷをなくしてしまいました'),
        write('Tulis: "Ayo lakukan begitu saja." (santai)', 'そうしよう'),
        kanji_write(('きめる', '決める'), ('けいかく', '計画'), ('しま', '島')),
    ],
    can=[
        'mengajak dengan santai memakai bentuk volisional dan menyatakan niat',
        'menjelaskan rencana yang mantap dengan V(kamus)つもりです',
        'membaca dan menulis kanji 決 計 画 島',
    ],
)
