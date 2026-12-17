from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-203',
    series='Yokohama · Tahap 6 · Taman Yamashita',
    goals=[
        'mengakui satu hal lalu menambahkan catatan ("memang ... sih, tapi ...") memakai 〜ことは〜が',
        'menyatakan perasaan alami yang sangat kuat dan tak tertahankan dengan 〜てならない',
        'mengenal kosakata pesisir, cuaca ekstrem, kabut, dan peringatan badai',
        'membaca dan menulis 5 kanji N2: 網 貝 潜 暴 雷',
    ],
    warmup=[
        fill('海にもぐれるものなら、魚をみたいです', 'ものなら', lead='Lengkapi:', hint='kalau bisa'),
        fill('早くきけばよかったものを、失敗してしまいました', 'ものを', lead='Lengkapi:', hint='padahal'),
        fill('潮風のふく砂浜へいけるものなら、毎日いきたいです', 'ものなら', lead='Lengkapi:', hint='kalau bisa'),
    ],
    vocab=[
        ('Pesisir dan biota laut', ['hamabe', 'akagai', 'kamome', 'kairyuu', 'bouhatei', 'kaisui', 'tadayou']),
        ('Cuaca ekstrem dan bencana', ['boufuu', 'gouu', 'noumu', 'keihou', 'saigai', 'higai']),
    ],
    trace=['kamome', 'hamabe'],
    spell=['higai', 'gouu'],
    patterns=[
        Pattern(
            'koto-wa-koto-da-ga',
            '〜ことは〜が: memang ... sih, tapi ...',
            'X + ことは + X + が / だが + catatan/syarat',
            examples=['横浜の砂浜はきれいなことはきれいだが、潮風が強いです', '赤貝はおいしいことはおいしいが、値段が高いです'],
            body='Pola *ことは〜が* mengulang kata yang sama untuk mengakui suatu fakta lebih dulu, lalu segera menambahkan sisi lain atau kelemahannya. Dalam bahasa Indonesia, rasanya persis seperti "memang ... sih, tapi ...".',
            tips=[
                'Perhatikan kata sifat な: pakai な sebelum ことは dan だ sebelum が (きれいなことはきれいだが).',
                'Kata yang diulang harus sama jenis dan bentuknya, sedangkan klausa belakang selalu membawa batasan atau kontras.',
            ],
            exercise=[
                fill('横浜の砂浜はきれいなことはきれいだが、潮風が強いです', 'ことは', hint='memang ... sih'),
                order('赤貝はおいしいことはおいしいが、値段が高いです', ['赤貝は', 'おいしいことは', 'おいしいが、', '値段が高いです']),
                write('Tulis: "Kerang merah memang enak sih, tapi harganya mahal."', '赤貝はおいしいことはおいしいが、値段が高いです'),
            ],
        ),
        Pattern(
            'te-naranai',
            '〜てならない: amat sangat ... (tak tertahan)',
            'いA(くて) / なA(で) / V(て) + ならない / なりません',
            examples=['暴風の警報がでて、かぞくがしんぱいでなりません', '霧がこくて、沖の船が心配でなりません'],
            body='Gunakan *てならない* untuk mengungkapkan emosi atau perasaan yang muncul spontan, begitu kuat, dan tidak bisa ditahan. Ragamnya lebih resmi daripada pola percakapan biasa, sering dipakai dalam berita atau surat.',
            tips=[
                'Bentuk いA berubah menjadi くて (かなしくてなりません), sedangkan なA menjadi で (心配でなりません).',
                'Hanya dipakai untuk perasaan atau sensasi alami yang tak bisa dikendalikan, bukan keinginan atau aksi sengaja.',
            ],
            exercise=[
                fill('暴風の警報がでて、かぞくがしんぱいでなりません', 'でなりません', hint='sangat ...'),
                order('霧がこくて、沖の船が心配でなりません', ['霧がこくて、', '沖の船が', '心配で', 'なりません']),
                write('Tulis: "Kabutnya tebal sekali, saya sangat cemas soal kapal di lepas pantai."', '霧がこくて、沖の船が心配でなりません'),
            ],
        ),
    ],
    kanji_words={
        '網': [('網', 'あみ', 'jaring')],
        '貝': [('赤貝', 'あかがい', 'kerang merah')],
        '潜': [('潜る', 'もぐる', 'menyelam')],
        '暴': [('暴風', 'ぼうふう', 'angin badai')],
        '雷': [('雷', 'かみなり', 'petir, guntur')],
    },
    dialog={
        'title': 'Cuaca teluk berubah dan kabut tebal',
        'intro': 'Sambil mengamati pantai dan ombak Yokohama yang mulai berkabut, Rina dan Tanaka mengobrol tentang kerang merah lalu mencemaskan kabar badai.',
        'lines': [
            ('Rina', '横浜の砂浜はきれいなことはきれいだが、潮風が強いです'),
            ('Tanaka', '赤貝はおいしいことはおいしいが、値段が高いです'),
            ('Rina', '霧がこくて、沖の船が心配でなりません'),
            ('Tanaka', '暴風の警報がでて、かぞくがしんぱいでなりません'),
            ('Rina', '災害のひがいを見て、かなしくてなりません'),
        ],
        'questions': [
            ask('Apa kekurangan pantai berpasir Yokohama menurut Rina?', 'Angin lautnya kuat (潮風が強いです).'),
            ask('Apa yang dicemaskan Tanaka setelah peringatan badai keluar?', 'Ia sangat mencemaskan keluarganya (かぞくがしんぱいでなりません).'),
        ],
    },
    culture=[
        (
            'Dermaga Osanbashi dan pemecah ombak teluk',
            'Dermaga penumpang Osanbashi terkenal dengan dek kayunya yang melengkung lembut seperti ombak tanpa tangga. Di sekeliling teluk juga terpasang pemecah ombak panjang untuk menahan arus saat cuaca buruk.',
        ),
        (
            'Sistem peringatan cuaca maritim di Jepang',
            'Sebagai negara kepulauan, Jepang memantau cuaca teluk dengan sangat ketat. Badan Meteorologi membedakan tingkat imbauan dan 警報 seperti angin badai, hujan lebat, atau kabut tebal demi keselamatan pelayaran.',
        ),
    ],
    final=[
        read('横浜の砂浜はきれいなことはきれいだが、潮風が強いです'),
        read('災害のひがいを見て、かなしくてなりません'),
        write('Tulis: "Kabutnya tebal sekali, saya sangat cemas soal kapal di lepas pantai."', '霧がこくて、沖の船が心配でなりません'),
        kanji_write(('あみ', '網'), ('あかがい', '赤貝'), ('もぐる', '潜る'), ('ぼうふう', '暴風'), ('かみなり', '雷')),
    ],
    can=[
        'mengakui satu hal lalu memberi catatan memakai 〜ことは〜が',
        'menyatakan perasaan alami yang sangat kuat memakai 〜てならない',
        'membaca dan menulis kanji 網 貝 潜 暴 雷',
    ],
)
