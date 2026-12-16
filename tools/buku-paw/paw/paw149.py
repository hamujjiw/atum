from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-149',
    series='Nagoya · Tahap 3 · Cuaca Nagoya',
    goals=[
        'menyatakan perasaan tulus yang dimasukkan ke dalam tindakan memakai Nをこめて',
        'menyatakan menggantikan peran atau tugas pihak lain dengan Nにかわって',
        'mengenal kosakata doa di kuil, jimat omamori, kebahagiaan, dan usaha penuh',
        'membaca dan menulis 5 kanji N3: 福 望 精 息 背',
    ],
    warmup=[
        fill('命は、なんと大切なことか', 'ことか', lead='Lengkapi:', hint='betapa'),
        fill('それはうわさにすぎません', 'にすぎません', lead='Lengkapi:', hint='cuma'),
        fill('それは偶然にすぎません', '偶然', lead='Lengkapi:', hint='kebetulan'),
    ],
    vocab=[
        ('Doa dan harapan di kuil', ['omamori', 'inorimashita', 'nozomu', 'koufuku', 'arawasu', 'enjo']),
        ('Usaha dan cuaca', ['seiippai', 'senaka', 'fubuki', 'hashirimasu', 'chikyuu', 'osen', 'iryou', 'fukushi']),
    ],
    trace=['omamori', 'koufuku'],
    spell=['seiippai', 'fubuki'],
    patterns=[
        Pattern(
            'wo-komete',
            'Nをこめて: dengan sepenuh N (perasaan tulus)',
            'N (心 / perasaan tulus) + をこめて + tindakan',
            examples=['あつたじんぐうで心をこめていのりました', '心をこめてかぞくに手紙を書きます'],
            body='Gunakan *Nをこめて* untuk menggambarkan bahwa suatu tindakan (berdoa, bernyanyi, memberi hadiah, berusaha) dilakukan dengan mencurahkan perasaan tulus seperti *心* (sepenuh hati).',
            tips=[
                'N di depan をこめて selalu berupa perasaan atau niat batin (seperti 心 atau harapan), bukan benda fisik.',
            ],
            exercise=[
                fill('あつたじんぐうで心をこめていのりました', '心をこめて', hint='sepenuh hati'),
                order('心をこめてかぞくに手紙を書きます', ['心をこめて', 'かぞくに', '手紙を', '書きます']),
                write('Tulis: "Saya bernyanyi sepenuh hati."', '心をこめて歌を歌います'),
            ],
        ),
        Pattern(
            'ni-kawatte',
            'Nにかわって: menggantikan peran/posisi N',
            'N (orang / alat) + にかわって + tindakan pengganti',
            examples=['父にかわって私があいさつします', '社長にかわって私が発表します'],
            body='Pakai *Nにかわって* saat seseorang bertindak mewakili orang lain ("menggantikan ayah", "menggantikan direktur") atau suatu benda menggantikan fungsi benda lain ("bus berjalan menggantikan kereta").',
            tips=[
                'Bedakan にかわって (menggantikan peran/perwakilan) dengan 〜かわりに ("sebagai gantinya / daripada").',
            ],
            exercise=[
                fill('社長にかわって私が発表します', 'にかわって', hint='menggantikan'),
                order('父にかわって私があいさつします', ['父にかわって', '私が', 'あいさつします']),
                write('Tulis: "Saya presentasi menggantikan bos."', '社長にかわって私が発表します'),
            ],
        ),
    ],
    kanji_words={
        '福': [('幸福', 'こうふく', 'kebahagiaan')],
        '望': [('望む', 'のぞむ', 'berharap')],
        '精': [('精一杯', 'せいいっぱい', 'sekuat tenaga')],
        '息': [('息子', 'むすこ', 'anak laki-laki')],
        '背': [('背中', 'せなか', 'punggung')],
    },
    dialog={
        'title': 'Berdoa di Kuil Atsuta dan mewakili sambutan',
        'intro': 'Selesai berdoa di Kuil Atsuta, Rina dan Tanaka berbincang soal surat untuk keluarga dan acara kantor.',
        'lines': [
            ('Rina', 'あつたじんぐうで心をこめていのりました'),
            ('Rina', '心をこめてかぞくに手紙を書きます'),
            ('Tanaka', '父にかわって私があいさつします'),
            ('Rina', '社長にかわって私が発表します'),
            ('Rina', '心をこめて歌を歌います'),
        ],
        'questions': [
            ask('Dua hal apa yang dilakukan Rina sepenuh hati untuk berdoa dan keluarga?', 'Berdoa di Kuil Atsuta (あつたじんぐうで心をこめていのりました) dan menulis surat untuk keluarga (心をこめてかぞくに手紙を書きます).'),
            ask('Siapa yang akan digantikan oleh Tanaka dan Rina?', 'Tanaka memberi sambutan menggantikan ayahnya, dan Rina presentasi menggantikan bosnya.'),
        ],
    },
    culture=[
        (
            'Tradisi おまもり di kuil Jepang',
            'おまもり adalah kantong kain kecil berisi doa dari kuil Shinto atau Buddha yang dibawa di tas untuk kesehatan, keselamatan lalu lintas, kelulusan, atau 幸福 keluarga. Biasanya おまもり lama dikembalikan ke kuil setelah setahun.',
        ),
        (
            'Etika mewakili atasan di acara resmi',
            'Dalam acara pernikahan atau presentasi kerja di Jepang, pembicara yang datang mewakili orang lain lazim membuka sambutan dengan frasa sopan seperti 父にかわって atau 社長にかわって.',
        ),
    ],
    final=[
        read('あつたじんぐうで心をこめていのりました'),
        read('父にかわって私があいさつします'),
        write('Tulis: "Saya menulis surat sepenuh hati untuk keluarga."', '心をこめてかぞくに手紙を書きます'),
        kanji_write(('こうふく', '幸福'), ('のぞむ', '望む'), ('せいいっぱい', '精一杯'), ('むすこ', '息子'), ('せなか', '背中')),
    ],
    can=[
        'menyatakan ketulusan perasaan dalam tindakan memakai Nをこめて',
        'menyatakan menggantikan peran pihak lain memakai Nにかわって',
        'membaca dan menulis kanji 福 望 精 息 背',
    ],
)
