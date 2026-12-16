from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-167',
    series='Nagoya · Tahap 12 · Pamit dari Nagoya',
    goals=[
        'menyatakan seseorang sama sekali tidak mau / tidak berusaha melakukan sesuatu memakai V(よう)としない',
        'menolak atau menyatakan sulit melakukan sesuatu secara sopan dengan V(ます)かねる',
        'mengenal kosakata berita kota, politik, pensiun, hak, dan bahasa sopan',
        'membaca dan menulis 5 kanji N3: 亡 犯 罪 政 権',
    ],
    warmup=[
        fill('兄のことだから、多分遅刻するでしょう', 'のことだから', lead='Lengkapi:', hint='kalau ... sih'),
        fill('彼に負けるものか', 'ものか', lead='Lengkapi:', hint='mana mungkin'),
        fill('君のことだから、きっと合格するでしょう', '合格', lead='Lengkapi:', hint='lulus'),
    ],
    vocab=[
        ('Kehendak dan keluarga', ['hanasou', 'kaerou', 'nakunaru', 'shinji', 'modoru', 'azukeru', 'sodatsu', 'niou']),
        ('Berita dan bahasa resmi', ['seiji', 'intai', 'kenri', 'zonjimasu', 'media', 'sunawachi']),
    ],
    trace=['seiji', 'kenri'],
    spell=['intai', 'zonjimasu'],
    patterns=[
        Pattern(
            'you-to-shinai',
            'V(よう)としない: sama sekali tidak mau / tidak mencoba ...',
            'V(bentuk ajakan よう) + としません / としませんでした',
            examples=['彼は警察官に話そうとしません', '子供は野菜を食べようとしません'],
            body='Gunakan *V(よう)としません* saat menggambarkan orang lain yang keras kepala *sama sekali tidak menunjukkan niat* untuk melakukan V ("tidak mau bicara ke polisi", "tidak mau makan sayur").',
            tips=[
                'Pola ini dipakai untuk mengamati sikap orang ketiga (彼, 子供, 姉), bukan untuk menolak ajakan untuk diri sendiri.',
            ],
            exercise=[
                fill('彼は警察官に話そうとしません', '話そうとしません', hint='tidak mau bicara'),
                order('子供は野菜を食べようとしません', ['子供は', '野菜を', '食べようと', 'しません']),
                write('Tulis: "Sebelum kakek meninggal, kakak tidak mau pulang dari rumah sakit."', 'おじいさんが亡くなる前、姉は病院から帰ろうとしませんでした'),
            ],
        ),
        Pattern(
            'kaneru',
            'V(ます)かねる: sulit untuk ... (penolakan halus dan resmi)',
            'V(akar ます) + かねます',
            examples=['政治の話には賛成しかねます'],
            body='Tempelkan *かねます* pada akar *ます* untuk menyatakan dengan sangat sopan dan profesional bahwa kamu *sulit* atau *tidak bisa* menyetujui, menjawab, atau memenuhi permintaan ("soal politik itu, saya sulit setuju").',
            tips=[
                'Jangan tertukar! V(ます)かねない berarti "bisa-bisa terjadi hal buruk", sedangkan V(ます)かねます berarti "maaf, saya sulit/tidak bisa melakukannya".',
            ],
            exercise=[
                fill('政治の話には賛成しかねます', 'かねます', hint='sulit untuk'),
                order('政治の話には賛成しかねます', ['政治の話には', '賛成し', 'かねます']),
                write('Tulis: "Soal politik itu, saya sulit setuju."', '政治の話には賛成しかねます'),
            ],
        ),
    ],
    kanji_words={
        '亡': [('亡くなる', 'なくなる', 'meninggal')],
        '犯': [('犯罪', 'はんざい', 'kejahatan')],
        '罪': [('犯罪', 'はんざい', 'kejahatan')],
        '政': [('政治', 'せいじ', 'politik')],
        '権': [('権利', 'けんり', 'hak')],
    },
    dialog={
        'title': 'Membahas berita malam di Nagoya',
        'intro': 'Sambil menonton berita malam di televisi Nagoya, Sato dan Rina mengomentari kasus yang diberitakan serta sikap sopan dalam diskusi.',
        'lines': [
            ('Sato', '彼は警察官に話そうとしません'),
            ('Rina', 'おじいさんが亡くなる前、姉は病院から帰ろうとしませんでした'),
            ('Sato', '子供は野菜を食べようとしません'),
            ('Rina', '政治の話には賛成しかねます'),
        ],
        'questions': [
            ask('Siapa saja yang digambarkan tidak mau melakukan sesuatu dengan 〜ようとしません?', 'Orang di berita (tidak mau bicara ke polisi), kakak perempuan (tidak mau pulang dari rumah sakit sebelum kakek meninggal), dan anak kecil (tidak mau makan sayur).'),
            ask('Bagaimana cara Rina menyatakan ketidaksetujuannya secara sopan?', 'Ia memakai pola V(ます)かねます: 政治の話には賛成しかねます.'),
        ],
    },
    culture=[
        (
            'Menolak secara elegan dengan 〜かねます di dunia kerja',
            'Dalam layanan pelanggan dan bisnis Jepang, menolak mentah-mentah dengan "できません" terdengar keras. Karyawan dilatih memakai bentuk halus seperti 分かりかねます atau 賛成しかねます agar hubungan tetap profesional.',
        ),
        (
            'Bahasa merendah ぞんじます dalam surat dan kantor',
            'Kata ぞんじます adalah bentuk rendah hati (kenjougo) dari 思います ("mengira / merasa"). Untuk arti "mengetahui" (知っています) dalam bahasa bisnis, bentuk rendah hati yang baku adalah *zonjite orimasu*.',
        ),
    ],
    final=[
        read('彼は警察官に話そうとしません'),
        read('政治の話には賛成しかねます'),
        write('Tulis: "Anak itu tidak mau makan sayur."', '子供は野菜を食べようとしません'),
        kanji_write(('なくなる', '亡くなる'), ('はんざい', '犯罪'), ('せいじ', '政治'), ('けんり', '権利')),
    ],
    can=[
        'menggambarkan orang lain yang sama sekali tidak mau melakukan aksi memakai V(よう)としません',
        'menyatakan penolakan sopan dan profesional memakai V(ます)かねます',
        'membaca dan menulis kanji 亡 犯 罪 政 権',
    ],
)
