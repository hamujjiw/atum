from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-262',
    series='Sendai · Tahap 11 · Sehat & Ekonomi',
    goals=[
        'menyatakan keadaan sudah terlanjur berubah sehingga sulit diubah memakai Nとなっては',
        'mengkritik atau heran terhadap tindakan ekstrem demi tujuan memakai Vてまで',
        'mengenal kosakata klinik, pemeriksaan, apoteker, resep obat, serta pekerjaan dan upah',
        'membaca dan menulis 5 kanji N2: 診 療 看 剤 課',
    ],
    warmup=[
        fill('膝が痛いときは、外を走るべきではありません', 'べきではありません', lead='Lengkapi:', hint='sebaiknya tidak'),
        fill('脈拍がはやくて、自分でも驚くほどです', 'ほどです', lead='Lengkapi:', hint='sampai-sampai'),
        fill('今日はつかれて、腕があがらないほどです', 'ほどです', lead='Lengkapi:', hint='sampai'),
    ],
    vocab=[
        ('Klinik dan obat', ['shinryou', 'shinryoujo', 'shoshin', 'iryouhi', 'kango', 'yakuzaishi', 'yakuzai']),
        ('Resep dan kerja', ['shohou', 'kachou', 'nikka', 'chingin', 'unchin', 'kasegu']),
    ],
    trace=['shinryou', 'kango'],
    spell=['nikka', 'kasegu'],
    patterns=[
        Pattern(
            'to-natte-wa',
            'Nとなっては: kalau sudah begini / menjadi N',
            'N (keadaan / waktu sekarang) + となっては、 + keputusan terbatas',
            examples=['今となっては、診療所へいくしかありません', 'このじょうたいとなっては、看護が必要です'],
            body='Pola *となっては* menyatakan bahwa *situasi sudah terlanjur berubah menjadi N* dan sulit dikembalikan seperti semula. Karena itu, bagian belakang umumnya berisi pasrah, penyesalan ringan, atau satu-satunya langkah realistis yang tersisa.',
            tips=[
                'Sering dipakai dengan 今 ("sekarang"), このじょうたい ("kondisi ini"), atau そのじょうきょう ("situasi itu").',
                'Kerap berpasangan dengan しかありません ("hanya bisa ...") atau ほかありません ("tak ada jalan selain ...").',
            ],
            exercise=[
                fill('今となっては、診療所へいくしかありません', 'となっては', hint='kalau sudah begini'),
                order('このじょうたいとなっては、看護が必要です', ['このじょうたい', 'となっては、', '看護が', '必要です']),
                write('Tulis: "Dengan kondisi ini, perawatan pasien diperlukan."', 'このじょうたいとなっては、看護が必要です'),
            ],
        ),
        Pattern(
            'te-made',
            'Vてまで: sampai rela melakukan V demi ...',
            'Vて + まで、 + tindakan / kritik / nasihat',
            examples=['体をこわしてまで、お金を稼ぐ必要はありません', '休みをなくしてまで、会社で働くべきではありません'],
            body='Pola *てまで* menyoroti *tindakan ekstrem atau pengorbanan berlebihan* demi mencapai sesuatu, disertai rasa heran, kritik, atau penolakan ("sampai merusak badan demi ...", "sampai menghapus libur demi ...").',
            tips=[
                'Sering ditutup bentuk negatif atau nasihat seperti 必要はありません ("tak perlu") atau べきではありません ("jangan").',
                'Beda dengan まで biasa yang berarti batas jarak/waktu, Vてまで menilai pengorbanan yang terlalu jauh.',
            ],
            exercise=[
                fill('体をこわしてまで、お金を稼ぐ必要はありません', 'てまで', hint='sampai rela'),
                order('休みをなくしてまで、会社で働くべきではありません', ['休みをなくしてまで、', '会社で働く', 'べきではありません']),
                write('Tulis: "Jangan sampai hapus libur demi bekerja di kantor."', '休みをなくしてまで、会社で働くべきではありません'),
            ],
        ),
    ],
    kanji_words={
        '診': [('診療', 'しんりょう', 'layanan pemeriksaan medis')],
        '療': [('医療費', 'いりょうひ', 'biaya pengobatan')],
        '看': [('看護', 'かんご', 'perawatan pasien')],
        '剤': [('薬剤師', 'やくざいし', 'apoteker')],
        '課': [('課長', 'かちょう', 'kepala seksi')],
    },
    dialog={
        'title': 'Berobat ke klinik dan menjaga batas kerja',
        'intro': 'Karena kelelahan belum mereda, Tanaka menyarankan Rina pergi ke klinik lokal sambil mengingatkan pentingnya menyeimbangkan pekerjaan dan kesehatan.',
        'lines': [
            ('Rina', '今となっては、診療所へいくしかありません'),
            ('Tanaka', 'そのじょうきょうとなっては、診療をうけるほかありません'),
            ('Rina', 'このじょうたいとなっては、看護が必要です'),
            ('Tanaka', '体をこわしてまで、お金を稼ぐ必要はありません'),
            ('Rina', '休みをなくしてまで、会社で働くべきではありません'),
        ],
        'questions': [
            ask('Apa satu-satunya langkah yang harus dilakukan Rina dalam kondisi tersebut?', 'Pergi ke klinik dan menjalani pemeriksaan (今となっては、診療所へいくしかありません).'),
            ask('Pesan apa yang disepakati Tanaka dan Rina tentang pekerjaan?', 'Tidak perlu merusak badan demi mencari uang dan tidak seharusnya menghapus hari libur demi bekerja di kantor.'),
        ],
    },
    culture=[
        (
            'Klinik lokal dan pemisahan resep obat',
            'Di Jepang, untuk keluhan ringan warga biasanya mendatangi *shinryoujo* (klinik kecil di lingkungan sekitar) daripada langsung ke rumah sakit besar. Dokter menulis resep (*shohou*), lalu pasien menebusnya di apotek terpisah bersama *yakuzaishi* (apoteker).',
        ),
        (
            'Kartu asuransi kesehatan nasional',
            'Penduduk jangka panjang di Jepang, termasuk pelajar internasional, terdaftar dalam asuransi kesehatan nasional. Dengan menunjukkan kartu asuransi saat kunjungan pertama (*shoshin*), pasien umumnya hanya menanggung sebagian biaya pengobatan (*iryouhi*).',
        ),
    ],
    final=[
        read('そのじょうきょうとなっては、診療をうけるほかありません'),
        read('高い運賃をはらってまで、遠い店へいきません'),
        write('Tulis: "Tak perlu sampai rusak badan demi mencari uang."', '体をこわしてまで、お金を稼ぐ必要はありません'),
        kanji_write(('しんりょう', '診療'), ('いりょうひ', '医療費'), ('かんご', '看護'), ('やくざいし', '薬剤師'), ('かちょう', '課長')),
    ],
    can=[
        'menyatakan situasi yang sudah terlanjur berubah memakai Nとなっては',
        'mengkritik pengorbanan berlebihan demi suatu tujuan memakai Vてまで',
        'membaca dan menulis kanji 診 療 看 剤 課',
    ],
)
