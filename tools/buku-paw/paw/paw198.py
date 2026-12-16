from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-198',
    series='Yokohama · Tahap 3 · Seni dan bisnis',
    goals=[
        'menyebut topik pusat diskusi atau perdebatan ("seputar ...") memakai Nをめぐって',
        'menyatakan keputusan berdasarkan pertimbangan fakta dengan Nをふまえて',
        'mengenal kosakata kantor, pasar, saham, pajak, dan laba rugi',
        'membaca dan menulis 5 kanji N2: 販 株 税 益 損',
    ],
    warmup=[
        fill('彫刻はかたちからして特別です', 'からして', lead='Lengkapi:', hint='dari ... saja'),
        fill('横浜の海を見るにつけて、かぞくを思い出します', 'につけて', lead='Lengkapi:', hint='setiap kali'),
        fill('あかれんがの倉庫は建物からして芸術のようです', 'からして', lead='Lengkapi:', hint='dari ... saja'),
    ],
    vocab=[
        ('Pasar dan penjualan', ['hanbai', 'torihiki', 'juyou', 'kyoukyuu', 'ryuutsuu', 'uriage', 'senryoku']),
        ('Saham, pajak, dan laba', ['kabushiki', 'shouhizei', 'rieki', 'sonshitsu', 'kuroji', 'akaji']),
    ],
    trace=['rieki', 'juyou'],
    spell=['akaji', 'uriage'],
    patterns=[
        Pattern(
            'wo-megutte',
            'Nをめぐって: seputar / menyangkut',
            'N(topik/isu) + をめぐって + debat/diskusi/persaingan',
            examples=['損失の理由をめぐって、社員がはなしあっています', '税金の問題をめぐって、議論がつづいています'],
            body='Pola *をめぐって* menyatakan beberapa pihak sedang berdiskusi, berdebat, atau bersaing seputar satu topik yang sama. Berbeda dari "tentang" biasa, pola ini menyiratkan adanya perbedaan sudut pandang.',
            tips=[
                'Kalimat belakang umumnya berisi kata seperti 議論, はなしあっています, atau いけんがわかれています.',
                'Untuk menerangkan kata benda di belakangnya, ubah akhirannya menjadi *o meguru* (misalnya masalah seputar pajak).',
            ],
            exercise=[
                fill('損失の理由をめぐって、社員がはなしあっています', 'をめぐって', hint='seputar'),
                order('税金の問題をめぐって、議論がつづいています', ['税金の', '問題を', 'めぐって、', '議論が', 'つづいています']),
                write('Tulis: "Perdebatan seputar masalah pajak terus berlanjut."', '税金の問題をめぐって、議論がつづいています'),
            ],
        ),
        Pattern(
            'wo-fumaete',
            'Nをふまえて: mempertimbangkan / berpijak pada',
            'N(fakta/hasil/pengalaman) + をふまえて + keputusan',
            examples=['取引のけっかをふまえて、販売の計画を考えます', '失敗の経験をふまえて、新しい計画を作りました'],
            body='Gunakan *をふまえて* saat mengambil keputusan, menyusun rencana, atau bertindak dengan menjadikan fakta, hasil, atau pengalaman sebelumnya sebagai pijakan. Sangat lazim muncul dalam rapat kerja dan berita.',
            tips=[
                'Mirip dengan "berdasarkan", namun をふまえて menekankan bahwa pengalaman atau hasil lama benar-benar dievaluasi dulu.',
                'Sebelum menerangkan kata benda, gunakan bentuk lampau *o fumaeta* (misalnya rencana yang berpijak pada pengalaman).',
            ],
            exercise=[
                fill('取引のけっかをふまえて、販売の計画を考えます', 'をふまえて', hint='berdasarkan'),
                order('失敗の経験をふまえて、新しい計画を作りました', ['失敗の', '経験を', 'ふまえて、', '新しい計画を', '作りました']),
                write('Tulis: "Mempertimbangkan kegagalan, kami buat rencana baru."', '失敗の経験をふまえて、新しい計画を作りました'),
            ],
        ),
    ],
    kanji_words={
        '販': [('販売', 'はんばい', 'penjualan')],
        '株': [('株式', 'かぶしき', 'saham')],
        '税': [('税金', 'ぜいきん', 'pajak')],
        '益': [('利益', 'りえき', 'keuntungan')],
        '損': [('損失', 'そんしつ', 'kerugian')],
    },
    dialog={
        'title': 'Evaluasi pajak dan rencana penjualan',
        'intro': 'Di sebuah ruang rapat dekat Yokohama Landmark Tower, Tanaka dan Rina membahas dinamika pajak, alasan kerugian, serta penyusunan rencana baru.',
        'lines': [
            ('Rina', '税金のニュースを聞くにつけて、経済がしんぱいになります'),
            ('Tanaka', '税金の問題をめぐって、議論がつづいています'),
            ('Rina', '損失の理由をめぐって、社員がはなしあっています'),
            ('Tanaka', '取引のけっかをふまえて、販売の計画を考えます'),
            ('Rina', '失敗の経験をふまえて、新しい計画を作りました'),
        ],
        'questions': [
            ask('Apa yang sedang didiskusikan para karyawan?', 'Alasan terjadinya kerugian (損失の理由).'),
            ask('Apa yang dijadikan pijakan saat menyusun rencana penjualan?', 'Hasil transaksi (取引のけっか).'),
        ],
    },
    culture=[
        (
            'Yokohama Landmark Tower dan pusat bisnis',
            'Menjulang setinggi 296 meter di tepi teluk, Yokohama Landmark Tower memadukan perkantoran, hotel, dan dek observasi Sky Garden. Di lantai bawahnya juga terdapat dok kapal batu warisan abad ke-19.',
        ),
        (
            'Cikal bakal bank modern dan bursa dagang',
            'Karena derasnya arus 貿易 asing sejak 1859, kawasan Kannai di Yokohama menjadi tempat lahirnya banyak bank valuta asing, kantor asuransi, dan surat kabar harian pertama di Jepang.',
        ),
    ],
    final=[
        read('損失の理由をめぐって、社員がはなしあっています'),
        read('取引のけっかをふまえて、販売の計画を考えます'),
        write('Tulis: "Perdebatan seputar masalah pajak terus berlanjut."', '税金の問題をめぐって、議論がつづいています'),
        kanji_write(('はんばい', '販売'), ('かぶしき', '株式'), ('ぜいきん', '税金'), ('りえき', '利益'), ('そんしつ', '損失')),
    ],
    can=[
        'menyebut topik pusat diskusi atau perdebatan memakai Nをめぐって',
        'menyatakan keputusan yang berpijak pada fakta memakai Nをふまえて',
        'membaca dan menulis kanji 販 株 税 益 損',
    ],
)
