from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-228',
    series='Tokyo · Tahap 6 · Alam dan sains',
    goals=[
        'menyatakan sebab resmi atau puitis ("oleh karena ...") memakai Nゆえに',
        'menyatakan pilihan terbaik yang tegas ("paling mantap ...") memakai N・Vにかぎる',
        'mengenal kosakata daur ulang, pengurangan limbah, dan tumbuhan kota',
        'membaca dan menulis 5 kanji N2: 循 再 棄 削 排',
    ],
    warmup=[
        fill('憲法から小さなきそくにいたるまで、よく調べます', 'にいたるまで', lead='Lengkapi:', hint='hingga sampai ke'),
        fill('皆の努力しだいで、環境はきれいになります', 'しだいで', lead='Lengkapi:', hint='tergantung pada'),
        fill('循環の制度しだいで、東京の環境が大きく変わります', 'しだいで', lead='Lengkapi:', hint='tergantung pada'),
    ],
    vocab=[
        ('Daur ulang dan limbah', ['saisei', 'haiki', 'ondanka', 'haikibutsu', 'sakugen', 'sakujo', 'haishutsu']),
        ('Hemat energi dan tumbuhan', ['toboshii', 'yasei', 'setsuden', 'shokubutsu', 'kaishuu', 'shokubutsuen']),
    ],
    trace=['yasei', 'haiki'],
    spell=['saisei', 'kaishuu'],
    patterns=[
        Pattern(
            'yue-ni',
            'Nゆえに: oleh karena / disebabkan N',
            'N + (の)ゆえに + akibat (ragam resmi / tulisan)',
            examples=['資源の不足ゆえに、再生の技術が大切です', '温暖化ゆえに、夏の東京はひじょうに暑いです'],
            body='Pola *Nゆえに* adalah cara resmi dan bergaya tertulis untuk menyatakan alasan atau penyebab, setara dengan *tame ni* atau ので. Pola ini sering muncul di berita, esai, dan pernyataan hukum maupun sastra.',
            tips=[
                'Kata benda dapat menempel langsung (温暖化ゆえに, 不足ゆえに) atau memakai の sebelum ゆえに.',
                'Hindari memakai ゆえに untuk obrolan ringan sehari-hari; bagian belakang juga tidak boleh berupa perintah atau ajakan.',
            ],
            exercise=[
                fill('資源の不足ゆえに、再生の技術が大切です', 'ゆえに', hint='oleh karena'),
                order('温暖化ゆえに、夏の東京はひじょうに暑いです', ['温暖化', 'ゆえに、', '夏の東京は', 'ひじょうに暑いです']),
                write('Tulis: "Oleh karena pemanasan global, musim panas Tokyo amat terik."', '温暖化ゆえに、夏の東京はひじょうに暑いです'),
            ],
        ),
        Pattern(
            'ni-kagiru',
            'N・Vにかぎる: paling mantap memang ...',
            'N / V(kamus / ない) + にかぎる (pendapat tegas)',
            examples=['ごみの排出をへらすには、再生にかぎります', '寒いひは、温泉に入るにかぎります'],
            body='Pola *Nにかぎる* atau *Vにかぎる* mengungkapkan keyakinan pribadi pembicara bahwa pilihan tersebut adalah yang paling cocok atau paling efektif dalam situasi tertentu ("tidak ada yang lebih mantap daripada ...").',
            tips=[
                'Bisa menempel pada kata kerja kamus (入るにかぎります, 歩くにかぎります) maupun kata benda langsung (再生にかぎります).',
                'Pola ini khusus untuk pendapat subjektif pembicara sendiri; jangan dipakai untuk melaporkan pendapat orang ketiga begitu saja.',
            ],
            exercise=[
                fill('ごみの排出をへらすには、再生にかぎります', 'にかぎります', hint='paling mantap memang'),
                order('寒いひは、温泉に入るにかぎります', ['寒いひは、', '温泉に', '入る', 'にかぎります']),
                write('Tulis: "Di hari dingin, paling mantap memang berendam onsen."', '寒いひは、温泉に入るにかぎります'),
            ],
        ),
    ],
    kanji_words={
        '循': [('循環', 'じゅんかん', 'sirkulasi, daur')],
        '再': [('再生', 'さいせい', 'daur ulang, pemulihan')],
        '棄': [('廃棄', 'はいき', 'pembuangan limbah')],
        '削': [('削除', 'さくじょ', 'penghapusan')],
        '排': [('排出', 'はいしゅつ', 'emisi, pembuangan')],
    },
    dialog={
        'title': 'Berjalan santai di kebun raya Tokyo',
        'intro': 'Mengunjungi kebun raya di akhir pekan, Rina dan Tanaka berbincang tentang cuaca panas Tokyo, pentingnya daur ulang, serta cara favorit melepas lelah.',
        'lines': [
            ('Rina', '温暖化ゆえに、夏の東京はひじょうに暑いです'),
            ('Tanaka', '資源の不足ゆえに、再生の技術が大切です'),
            ('Rina', 'ごみの排出をへらすには、再生にかぎります'),
            ('Tanaka', '廃棄の問題ゆえに、新しい法律をじっしします'),
            ('Rina', '疲れた時は、しょくぶつえんを歩くにかぎります'),
        ],
        'questions': [
            ask('Mengapa teknologi daur ulang menjadi penting menurut Tanaka?', 'Oleh karena kekurangan sumber daya (資源の不足ゆえに、再生の技術が大切です).'),
            ask('Apa cara terbaik melepas lelah menurut Rina?', 'Berjalan-jalan di kebun raya (疲れた時は、しょくぶつえんを歩くにかぎります).'),
        ],
    },
    culture=[
        (
            'Kebun Raya Koishikawa, tertua di Jepang',
            'Di Bunkyo-ku terdapat Kebun Raya Koishikawa yang berawal dari kebun tanaman obat zaman Edo (1684). Kini dikelola Universitas 東京, kebun ini menjadi ruang riset sekaligus tempat tenang menikmati ribuan jenis tumbuhan.',
        ),
        (
            'Jadwal pemilahan sampah dan daur ulang di Tokyo',
            'Setiap distrik di 東京 memiliki aturan ketat untuk mengurangi 廃棄 dan mendorong 再生. Botol plastik, kaleng, kertas, dan sampah dapur dipisah lalu dikumpulkan pada hari tertentu agar mudah didaur ulang.',
        ),
    ],
    final=[
        read('廃棄の問題ゆえに、新しい法律をじっしします'),
        read('疲れた時は、しょくぶつえんを歩くにかぎります'),
        write('Tulis: "Oleh karena kekurangan sumber daya, teknologi daur ulang menjadi penting."', '資源の不足ゆえに、再生の技術が大切です'),
        kanji_write(('じゅんかん', '循環'), ('さいせい', '再生'), ('はいき', '廃棄'), ('はいしゅつ', '排出')),
    ],
    can=[
        'menyatakan sebab dalam ragam resmi memakai Nゆえに',
        'mengungkapkan pilihan terbaik secara tegas memakai N・Vにかぎる',
        'membaca dan menulis kanji 循 再 棄 削 排',
    ],
)
