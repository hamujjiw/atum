from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-188',
    series='Shizuoka · Tahap 10 · Kereta & Kriya',
    goals=[
        'menyatakan tidak ada pilihan lain selain melakukan V memakai V(kamus)ほかない',
        'menjelaskan sesuatu dari sudut pandang atau alasan tertentu dengan Nじょう',
        'mengenal kosakata jahit tangan, kain katun, roda, poros, dan baja',
        'membaca dan menulis 5 kanji N2: 糸 布 綿 輪 軸',
    ],
    warmup=[
        fill('職人のぎじゅつこそ大切です', 'こそ', lead='Lengkapi:', hint='justru ...-lah'),
        fill('今日こそふろしきを買います', 'こそ', lead='Lengkapi:', hint='justru hari ini'),
        fill('先生に聞くまでもありません', 'までもありません', lead='Lengkapi:', hint='tidak perlu sampai'),
    ],
    vocab=[
        ('Benang, kain, dan jahit tangan', ['tenui', 'ito', 'kiito', 'nunoji', 'momen', 'wata']),
        ('Roda, poros, dan baja', ['sharin', 'nirinsha', 'jiku', 'shajiku', 'hagane', 'tekkou']),
    ],
    trace=['nunoji', 'nirinsha'],
    spell=['momen', 'sharin'],
    patterns=[
        Pattern(
            'hoka-nai',
            'V(kamus)ほかない: tak ada pilihan selain V',
            'V(kamus) + ほかない / ほかありません',
            examples=['手縫いで直すほかありません', '新しい糸を買うほかありません'],
            body='Pola *Vほかない* (sopan: *ほかありません*) berarti "tidak ada jalan atau pilihan lain selain melakukan V". Nuansanya mengandung sikap menerima keadaan karena cara lain sudah tidak memungkinkan (*手縫いで直すほかありません*).',
            tips=[
                'Secara harfiah ほかない berarti "tidak ada yang lain", sehingga padanannya dalam gaya lebih santai adalah しかない.',
                'Kadang disisipkan は menjadi *hoka wa nai* untuk menegaskan bahwa benar-benar tinggal satu jalan itu saja.',
            ],
            exercise=[
                fill('手縫いで直すほかありません', 'ほかありません', hint='tak ada pilihan selain'),
                order('新しい糸を買うほかありません', ['新しい糸を', '買う', 'ほかありません']),
                write('Tulis: "Tak ada pilihan selain beli benang baru."', '新しい糸を買うほかありません'),
            ],
        ),
        Pattern(
            'jou-wa',
            'Nじょう: dari segi / demi / untuk alasan N',
            'N + じょう(の / は) + pernyataan',
            examples=['安全じょう、車輪を確認します', '仕事じょう、毎日二輪車に乗ります'],
            body='Akhiran *じょう* (bacaan *on* dari kanji atas) ditempelkan pada kata benda untuk menyatakan "dari sudut pandang N", "demi N", atau "berdasarkan urusan N" (*安全じょう* = demi keamanan; *仕事じょう* = demi pekerjaan).',
            tips=[
                'Cocok untuk alasan resmi, aturan kerja, kesehatan, atau keselamatan—bukan untuk benda konkret sehari-hari.',
                'Jika diikuti kata benda di belakangnya, tambahkan の (*anzen-jou no mondai*), sedangkan di awal klausa langsung diikuti koma.',
            ],
            exercise=[
                fill('安全じょう、車輪を確認します', 'じょう', hint='demi / dari segi'),
                order('仕事じょう、毎日二輪車に乗ります', ['仕事じょう、', '毎日', '二輪車に乗ります']),
                write('Tulis: "Untuk kerja, saya naik motor tiap hari."', '仕事じょう、毎日二輪車に乗ります'),
            ],
        ),
    ],
    kanji_words={
        '糸': [('糸', 'いと', 'benang')],
        '布': [('布地', 'ぬのじ', 'bahan kain')],
        '綿': [('木綿', 'もめん', 'katun')],
        '輪': [('車輪', 'しゃりん', 'roda')],
        '軸': [('軸', 'じく', 'poros, sumbu')],
    },
    dialog={
        'title': 'Dari bengkel kain ke bengkel kendaraan',
        'intro': 'Sambil memperbaiki kain katun yang sobek dan memeriksa sepeda motor sebelum perjalanan, Rina dan Tanaka bertukar cerita soal keterampilan tangan.',
        'lines': [
            ('Rina', '手縫いで直すほかありません'),
            ('Tanaka', '新しい糸を買うほかありません'),
            ('Rina', '木綿の布地を使うほかありません'),
            ('Tanaka', '安全じょう、車輪を確認します'),
            ('Rina', '安全じょう、鋼の軸を使います'),
        ],
        'questions': [
            ask('Bagaimana Rina memilih memperbaiki kainnya?', 'Dengan jahit tangan karena tak ada pilihan lain (手縫いで直すほかありません).'),
            ask('Mengapa Tanaka memeriksa roda kendaraan?', 'Demi keamanan (安全じょう、車輪を確認します).'),
        ],
    },
    culture=[
        (
            'Enshu-ori, tenun katun tradisional barat Shizuoka',
            'Wilayah Enshu di sekitar Hamamatsu terkenal sejak zaman Edo dengan *Enshu-ori*, kain katun (*momen*) yang kuat, lembut, dan bermotif garis rapi. Iklim hangat dan air jernih Sungai Tenryu membuat budidaya kapas serta pewarnaan berkembang pesat.',
        ),
        (
            'Dari mesin tenun ke industri kendaraan roda dua',
            'Tahukah kamu bahwa beberapa raksasa otomotif Jepang—seperti Suzuki dan cikal bakal Toyota—tumbuh dari industri alat tenun di sekitar Shizuoka bagian barat? Keahlian mekanik poros dan roda kemudian berkembang menjadi industri motor dan mobil.',
        ),
    ],
    final=[
        read('木綿の布地を使うほかありません'),
        read('安全じょう、鋼の軸を使います'),
        write('Tulis: "Demi keamanan, saya memeriksa rodanya."', '安全じょう、車輪を確認します'),
        kanji_write(('いと', '糸'), ('ぬのじ', '布地'), ('もめん', '木綿'), ('しゃりん', '車輪'), ('じく', '軸')),
    ],
    can=[
        'menyatakan tidak ada pilihan lain selain melakukan V memakai V(kamus)ほかない',
        'menjelaskan sudut pandang atau alasan resmi dengan Nじょう',
        'membaca dan menulis kanji 糸 布 綿 輪 軸',
    ],
)
