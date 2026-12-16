from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-110',
    series='Osaka · Tahap 7 · Musim festival',
    goals=[
        'menenangkan lawan bicara ("tidak perlu ...") dengan V(kamus)ことはない',
        'menyatakan perbedaan atau sebab bergantung pada sesuatu memakai Nによって',
        'mengenal kosakata dialek, daerah, kebiasaan, dan cara berpikir',
        'membaca dan menulis 5 kanji N3: 収 番 術 配 声',
    ],
    warmup=[
        fill('土曜日にかいゆうかんへ行くつもりでした', 'つもりでした', lead='Lengkapi:', hint='tadinya berniat'),
        fill('5分遅れてもかまいません', 'かまいません', lead='Lengkapi:', hint='tidak apa-apa'),
        fill('早く起きるつもりでした', '起きる', lead='Lengkapi:', hint='bangun'),
    ],
    vocab=[
        ('Menenangkan lawan bicara', ['aseru-v', 'enryo', 'wazawaza', 'fuyou', 'hissu', 'fuan', 'anshin']),
        ('Keberagaman daerah', ['chiiki', 'hougen', 'kangaekata', 'shuukan', 'chigaimasu', 'sorezore', 'chigai', 'tokuchou']),
    ],
    trace=['enryo', 'chiiki'],
    spell=['hougen', 'shuukan'],
    patterns=[
        Pattern(
            'koto-wa-nai',
            'V(kamus)ことはない: tidak perlu ...',
            'V(kamus) + ことはありません',
            examples=['心配することはありません', 'あせることはありません', 'えんりょすることはありません'],
            body='Pakai *V(kamus)ことはありません* untuk menenangkan orang lain bahwa suatu tindakan tidak diperlukan ("tidak perlu khawatir", "tidak perlu sungkan"). Nada kalimatnya hangat dan meyakinkan.',
            tips=[
                'Bedakan V(た)ことはありません (belum pernah melakukan) dengan V(kamus)ことはありません (tidak perlu melakukan).',
            ],
            exercise=[
                fill('心配することはありません', 'ことはありません', hint='tidak perlu'),
                order('わざわざ来ることはありません', ['わざわざ', '来る', 'ことはありません']),
                write('Tulis: "Tidak perlu sungkan."', 'えんりょすることはありません'),
            ],
        ),
        Pattern(
            'niyotte',
            'Nによって: tergantung N / berbeda menurut N',
            'N + によって + 違います / berubah-ubah',
            examples=['ちいきによって方言が違います', '人によって考え方が違います'],
            body='Gunakan *Nによって* untuk menjelaskan bahwa suatu hal berubah-ubah tergantung faktor N ("tergantung daerahnya, dialeknya berbeda"). Pola ini sangat sering dipasangkan dengan *違います*.',
            tips=[
                'Selain arti "tergantung", によって juga dipakai untuk arti "oleh" (kalimat pasif) atau "karena/melalui" dalam ragam formal.',
            ],
            exercise=[
                fill('ちいきによって方言が違います', 'によって', hint='tergantung'),
                order('人によって考え方が違います', ['人によって', '考え方が', '違います']),
                write('Tulis: "Dialek berbeda-beda tergantung daerah."', 'ちいきによって方言が違います'),
            ],
        ),
    ],
    kanji_words={
        '収': [('収集日', 'しゅうしゅうび', 'hari pengambilan sampah')],
        '番': [('一番', 'いちばん', 'paling')],
        '術': [('美術館', 'びじゅつかん', 'museum seni')],
        '配': [('心配', 'しんぱい', 'khawatir')],
        '声': [('声', 'こえ', 'suara')],
    },
    dialog={
        'title': 'Menyesuaikan diri dengan dialek Kansai',
        'intro': 'Rina baru pindah ke Osaka dan agak cemas karena belum terbiasa dengan dialek setempat, lalu Yuki menenangkannya.',
        'lines': [
            ('Rina', 'おおさかに引っ越したばかりです'),
            ('Yuki', '心配することはありません'),
            ('Yuki', 'ちいきによって方言が違います'),
            ('Rina', '国によって習慣が違います'),
            ('Yuki', 'あせることはありません'),
        ],
        'questions': [
            ask('Bagaimana cara Yuki menenangkan Rina?', 'Ia bilang tidak perlu khawatir (心配することはありません) dan tidak perlu panik (あせることはありません).'),
            ask('Apa yang berbeda-beda tergantung daerah dan tergantung negara?', 'Dialek (方言) berbeda tergantung daerah, dan kebiasaan (習慣) berbeda tergantung negara.'),
        ],
    },
    culture=[
        (
            'Ciri khas ほうげん Osaka (Kansai-ben)',
            'Di Osaka kamu akan sering mendengar sapaan dan akhiran khas ほうげん setempat seperti "ookini" (terima kasih) dan "nande yanen" (apa-apaan sih). Meski berbeda dari bahasa baku, intonasinya justru membuat suasana cepat cair.',
        ),
        (
            'Sisi kanan eskalator di Osaka',
            'Satu contoh nyata しゅうかん yang berbeda antar daerah Jepang: di Tokyo orang berdiri di sisi kiri eskalator, sedangkan di Osaka orang berdiri di sisi kanan dan menyisakan sisi kiri untuk yang berjalan.',
        ),
    ],
    final=[
        read('わざわざ来ることはありません'),
        read('人によって考え方が違います'),
        write('Tulis: "Tidak perlu khawatir."', '心配することはありません'),
        kanji_write(('しゅうしゅうび', '収集日'), ('いちばん', '一番'), ('びじゅつかん', '美術館'), ('しんぱい', '心配'), ('こえ', '声')),
    ],
    can=[
        'menenangkan lawan bicara dengan V(kamus)ことはありません',
        'menyatakan perbedaan bergantung faktor tertentu memakai Nによって',
        'membaca dan menulis kanji 収 番 術 配 声',
    ],
)
