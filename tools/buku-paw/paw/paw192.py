from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-192',
    series='Shizuoka · Tahap 12 · Sehat & Pamit',
    goals=[
        'menyatakan perkiraan jumlah atau waktu ("kira-kira ...") memakai 〜というところだ',
        'membuat penyangkalan sebagian ("tidak selalu ...") dengan かならずしも〜ない',
        'mengenal kosakata pos, kartu pos, amplop, keberlimpahan, dan perjalanan pamit',
        'membaca dan menulis 5 kanji N2: 露 郵 封 豊 恵',
    ],
    warmup=[
        fill('母の涙をよそに、行きました', 'をよそに', lead='Lengkapi:', hint='mengabaikan'),
        fill('医者のちゅういをよそに、運動します', 'をよそに', lead='Lengkapi:', hint='mengabaikan'),
        fill('湿気もかまわず、窓をあけました', 'もかまわず', lead='Lengkapi:', hint='tanpa peduli'),
    ],
    vocab=[
        ('Pos, amplop, dan kartu pos', ['yuubin', 'yuusou', 'yuubinbutsu', 'yuubinbangou', 'fuutou', 'ehagaki', 'sokutatsu']),
        ('Segel, berkah, dan perjalanan', ['kaifuu', 'doufuu', 'houfu', 'megumi', 'megumareru', 'tabiji']),
    ],
    trace=['ehagaki', 'yuubin'],
    spell=['fuutou', 'tabiji'],
    patterns=[
        Pattern(
            'to-iu-tokoro-da',
            '〜というところだ: kira-kira / paling banyak',
            'Jumlah / waktu / perkiraan + というところだ(です)',
            examples=['郵送はふつかというところです', 'この駅までじゅっぷんというところです'],
            body='Pola *というところだ* (sopan: *というところです*) diletakkan sesudah angka, jumlah, atau durasi untuk menyatakan *perkiraan kasar* ("kira-kira dua hari", "sekitar sepuluh menit"). Sering menyiratkan batas atas yang wajar ("paling banyak sekitar ...").',
            tips=[
                'Berbeda dari *gurai* yang sangat umum, というところです terdengar lebih rapi, seperti saat petugas memberi perkiraan waktu kirim atau jarak.',
                'Pastikan bagian di depannya berupa perkiraan kuantitas, biaya, atau durasi (ふつか, じゅうまい, じゅっぷん).',
            ],
            exercise=[
                fill('郵送はふつかというところです', 'というところです', hint='kira-kira'),
                order('この駅までじゅっぷんというところです', ['この駅まで', 'じゅっぷん', 'というところです']),
                write('Tulis: "Ke stasiun ini kira-kira sepuluh menit."', 'この駅までじゅっぷんというところです'),
            ],
        ),
        Pattern(
            'kanarazushimo',
            'かならずしも〜ない: tidak selalu demikian',
            'かならずしも + ... + bentuk sangkal',
            examples=['その旅路はかならずしもらくではありません', 'かならずしも高いとはかぎりません'],
            body='Kata keterangan *かならずしも* *harus* berpasangan dengan bentuk sangkal di akhir kalimat untuk membentuk *penyangkalan sebagian* ("tidak selalu ..."). Contohnya *かならずしもらくではありません* berarti perjalanan itu tidak selalu mudah, meski kadang menyenangkan.',
            tips=[
                'Jangan pernah menutup kalimat かならずしも dengan bentuk positif; pasangannya selalu negatif seperti ではありません atau とはかぎりません.',
                'Gunakan untuk menyampaikan pendapat yang seimbang dan menghindari kesimpulan terlalu mutlak.',
            ],
            exercise=[
                fill('その旅路はかならずしもらくではありません', 'かならずしも', hint='tidak selalu'),
                order('かならずしも高いとはかぎりません', ['かならずしも', '高いとは', 'かぎりません']),
                write('Tulis: "Tidak selalu berarti harganya mahal."', 'かならずしも高いとはかぎりません'),
            ],
        ),
    ],
    kanji_words={
        '露': [('朝露', 'あさつゆ', 'embun pagi')],
        '郵': [('郵便', 'ゆうびん', 'pos, layanan pos')],
        '封': [('封筒', 'ふうとう', 'amplop')],
        '豊': [('豊富', 'ほうふ', 'melimpah, beragam')],
        '恵': [('恵み', 'めぐみ', 'berkah, anugerah')],
    },
    dialog={
        'title': 'Mengirim kartu pos sebelum menuju Yokohama',
        'intro': 'Di hari terakhirnya di Shizuoka, Rina mengirim kartu pos bergambar Gunung Fuji dari kantor pos dekat stasiun sebelum berpamitan kepada Tanaka menuju Yokohama.',
        'lines': [
            ('Rina', '郵送はふつかというところです'),
            ('Tanaka', '今日の封筒はじゅうまいというところです'),
            ('Rina', 'この駅までじゅっぷんというところです'),
            ('Tanaka', 'その旅路はかならずしもらくではありません'),
            ('Rina', 'お別れはさびしいですが、また会いましょう'),
        ],
        'questions': [
            ask('Berapa lama perkiraan waktu pengiriman pos menurut Rina?', 'Kira-kira dua hari (郵送はふつかというところです).'),
            ask('Apa kesan Tanaka tentang perjalanan itu?', 'Perjalanan itu tidak selalu terasa mudah (その旅路はかならずしもらくではありません).'),
        ],
    },
    culture=[
        (
            'Mengirim kartu pos kenangan dari Shizuoka',
            'Di Jepang, kantor pos menjual kartu pos lokal (*gotochi forumu kado*) bermotif khas daerah—untuk Shizuoka tentu saja Gunung Fuji, teh hijau, dan mikan. Kamu bisa meminta cap pos bergambar pemandangan setempat sebagai kenang-kenangan.',
        ),
        (
            'Tuntas Shizuoka, melaju ke Yokohama!',
            'Selamat! Kamu telah menuntaskan 24 Paw pertama N2 di Shizuoka, dari kaki Gunung Fuji, kebun teh, Izu, Atami, hingga Hamamatsu dan Danau Hamana. Selanjutnya jalur Tokaido akan membawamu ke kota pelabuhan kosmopolitan Yokohama.',
        ),
    ],
    final=[
        read('今日の封筒はじゅうまいというところです'),
        read('かならずしも新しい絵はがきだけではありません'),
        write('Tulis: "Perjalanan itu tidak selalu terasa mudah."', 'その旅路はかならずしもらくではありません'),
        kanji_write(('あさつゆ', '朝露'), ('ゆうびん', '郵便'), ('ふうとう', '封筒'), ('ほうふ', '豊富'), ('めぐみ', '恵み')),
    ],
    can=[
        'menyatakan perkiraan jumlah atau waktu memakai 〜というところだ',
        'membuat penyangkalan sebagian dengan かならずしも〜ない',
        'membaca dan menulis kanji 露 郵 封 豊 恵',
    ],
)
