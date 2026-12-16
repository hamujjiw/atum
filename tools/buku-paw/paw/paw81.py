from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-81',
    series='Kobe · Tahap 5 · Pelabuhan dan Rokko',
    goals=[
        'menyatakan sensasi indra atau gejala di tubuh (bau, pusing, mual) memakai Nがします',
        'menyatakan melakukan sesuatu tanpa melakukan hal lain dulu memakai Vないで',
        'mengenal kosakata gejala (めまい, はきけ, さむけ) serta urusan やっきょく dan しょほうせん',
        'membaca dan menulis 4 kanji alam: 海 港 景 登',
    ],
    warmup=[
        fill('夜の間ずっとだんぼうをつけています', 'ずっと', lead='Lengkapi:', hint='terus-menerus'),
        fill('夜に熱が出ることがあります', '出る', lead='Lengkapi:', hint='muncul demam'),
        order('夜にせきが出ることがあります', ['夜', 'に', 'せき', 'が', '出る', 'ことがあります']),
    ],
    vocab=[
        ('Gejala dan indra (〜がする)', ['samuke', 'memai', 'hakike', 'nioi', 'zukizuki', 'kayui']),
        ('Klinik, apotek, dan bentuk ないで', ['yakkyoku', 'shohousen', 'shinsatsuken', 'tabenaide', 'nomanaide', 'motanaide', 'sleep-mashita']),
    ],
    trace=['yakkyoku', 'nioi'],
    spell=['memai', 'hakike', 'shohousen'],
    patterns=[
        Pattern(
            'ga-suru',
            'Nがします: menyatakan yang dirasakan tubuh atau dicium',
            'bau / rasa / suara / gejala + が + します',
            examples=[
                '薬のにおいがします',
                'はきけがします',
            ],
            body='Untuk menyatakan sensasi yang *terasa sendiri oleh indra atau tubuh*, seperti bau (*におい*), '
                 'rasa pusing (*めまい*), mual (*はきけ*), menggigil (*さむけ*), suara, atau rasa makanan, gunakan '
                 'pola tetap *Nがします* (*薬のにおいがします*, *めまいがします*).',
            tips=[
                'Di pola ini partikelnya selalu が (bukan を): はきけがします, bukan ✗{はきけをします}.',
                'Pola Nがします tidak hanya untuk sakit, tapi juga untuk hal menyenangkan seperti bau kopi atau suara laut.',
            ],
            exercise=[
                fill('薬のにおいがします', 'がします', hint='tercium'),
                order('薬のにおいがします', ['薬', 'の', 'におい', 'がします']),
                write('Tulis: "Saya merasa pusing."', 'めまいがします'),
            ],
        ),
        Pattern(
            'naide',
            'Vないで: melakukan sesuatu "tanpa melakukan ..."',
            'V(bentuk ない) + で + kegiatan utama',
            examples=[
                'しんさつけんをもたないで来ました',
                '薬をのまないでねました',
            ],
            body='Tambahkan *で* langsung sesudah bentuk *ない* (*もたないで*, *のまないで*, *たべないで*) untuk '
                 'menyatakan bahwa kegiatan utama dilakukan *tanpa* melakukan hal pertama terlebih dulu '
                 '(*薬をのまないでねました* = tidur tanpa minum obat).',
            tips=[
                'Jangan tertukar dengan なくて (yang menyatakan sebab negatif): 薬をのまないでねました berarti "tidur tanpa minum obat", bukan "karena tidak minum obat".',
                'Perhatikan bentuk ない sebelum で: 持つ → もたないで, 飲む → のまないで, 食べる → たべないで.',
            ],
            exercise=[
                fill('しんさつけんをもたないで来ました', 'もたないで', hint='tanpa membawa'),
                order('薬をのまないでねました', ['薬', 'を', 'のまないで', 'ねました']),
                write('Tulis: "Saya datang tanpa membawa kartu asuransi."', 'ほけんしょうをもたないで来ました'),
            ],
        ),
    ],
    kanji_words={
        '海': [('海', 'うみ', 'laut')],
        '港': [('港', 'みなと', 'pelabuhan'), ('空港', 'くうこう', 'bandara')],
        '景': [('景しき', 'けしき', 'pemandangan')],
        '登': [('登る', 'のぼる', 'mendaki'), ('登りたい', 'のぼりたい', 'ingin mendaki')],
    },
    dialog={
        'title': 'Periksa keluhan di klinik Kobe',
        'intro': 'Karena merasa kurang sehat sejak semalam, Rina memeriksakan diri ke dokter di klinik dekat apartemennya.',
        'lines': [
            ('Dokter', 'どうしましたか'),
            ('Rina', 'はきけがします'),
            ('Rina', 'めまいがします'),
            ('Dokter', 'そうなんですか'),
            ('Rina', '薬をのまないでねました'),
            ('Dokter', '今日はゆっくり休んだほうがいいです'),
        ],
        'questions': [
            ask('Dua gejala apa yang dirasakan Rina?', 'Ia merasa mual (はきけがします) dan pusing (めまいがします).'),
            ask('Apa yang terlewat tidak dilakukan Rina semalam, dan apa saran dokter?', 'Ia tidur tanpa minum obat (薬をのまないでねました); dokter menyarankan beristirahat pelan-pelan hari ini.'),
        ],
    },
    culture=[
        (
            'しんさつけん dan sistem apotek terpisah (やっきょく)',
            'Setiap klinik di Jepang mengeluarkan しんさつけん (kartu periksa khusus klinik itu) pada kunjungan pertama. '
            'Sesudah periksa, pasien membawa しょほうせん (resep) ke やっきょく (apotek) terpisah untuk menebus obat.',
        ),
        (
            'Pelabuhan Kobe (港) yang terbuka sejak era Meiji',
            'Kobe adalah salah satu kota pelabuhan internasional tertua di Jepang. Setelah sembuh dan kembali segar, '
            'berjalan di tepi 海 (laut) dan 港 (pelabuhan) sambil menghirup angin laut adalah favorit warga setempat.',
        ),
    ],
    final=[
        read('薬のにおいがします'),
        read('しんさつけんをもたないで来ました'),
        write('Tulis: "Saya tidur tanpa minum obat."', '薬をのまないでねました'),
        kanji_write(('うみ', '海'), ('みなと', '港'), ('のぼる', '登る')),
    ],
    can=[
        'menyatakan sensasi indra atau gejala tubuh memakai Nがします',
        'menyatakan melakukan sesuatu tanpa melakukan hal lain memakai Vないで',
        'membaca dan menulis kanji 海 港 景 登',
    ],
)
