from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-77',
    series='Kobe · Tahap 3 · Pesan dan paket',
    goals=[
        'meneruskan permintaan atau pesan dari orang lain memakai V(kamus/ない)ように言われました',
        'menyatakan dugaan berdasar alasan kuat ("seharusnya ...") memakai V(kamus)はずです',
        'mengenal kosakata pesan titipan (伝言) dan pengiriman paket kurir (たくはいびん)',
        'membaca dan menulis 4 kanji: 伝 遅 違 必',
    ],
    warmup=[
        fill('夜は電話しないでほしいです', 'しないで', lead='Lengkapi:', hint='jangan menelepon'),
        fill('はしごを貸してくれない', '貸して', lead='Lengkapi:', hint='pinjamkan'),
        order('かぎを返してくれない', ['かぎ', 'を', '返して', 'くれない']),
    ],
    vocab=[
        ('Pesan dan pengelola', ['tsutaeru-v', 'dengon', 'youni-iwaremashita', 'rusu', 'kanrinin']),
        ('Paket kurir dan dugaan', ['takuhaibin', 'kozutsumi', 'azukaru-v', 'hazudesu', 'tashika', 'chigau-v', 'atesaki', 'haitatsu', 'saihaitatsu', 'uketoru-v']),
    ],
    trace=['dengon', 'atesaki'],
    spell=['haitatsu', 'rusu', 'tashika'],
    patterns=[
        Pattern(
            'youni-iwareta',
            'V(kamus/ない)ように言われました: diminta orang lain untuk ...',
            'pemberi pesan + に + V(kamus/ない) + ように言われました',
            examples=[
                '大家さんに決まりを守るように言われました',
                '伝言を大家さんに伝えるように言われました',
                'るすの間にこづつみをあずかるように言われました',
            ],
            body='Untuk menceritakan bahwa *seseorang berpesan atau memintamu melakukan sesuatu*, gabungkan bentuk '
                 'kamus (atau bentuk ない) + *ように言われました* (bentuk pasif dari 言う). Orang yang memberi pesan '
                 'ditandai dengan partikel *に* (*大家さんに...言われました*, *隣の人に...言われました*).',
            tips=[
                'Perhatikan pasangan: 〜ようにしてください (saat diminta langsung) → 〜ように言われました (saat kamu ceritakan lagi ke orang lain).',
                'Jangan memakai bentuk ます sebelum ように言われました: 守るように言われました, bukan ✗{守りますように言われました}.',
            ],
            exercise=[
                fill('大家さんに決まりを守るように言われました', 'ように言われました', hint='diminta untuk'),
                order('伝言を大家さんに伝えるように言われました', ['伝言', 'を', '大家さん', 'に', '伝える', 'ように言われました']),
                write('Tulis: "Saya diminta orang sebelah mengembalikan buku."', '隣の人に本を返すように言われました'),
            ],
        ),
        Pattern(
            'hazu-da',
            'V(kamus)はずです: dugaan kuat ("seharusnya ...")',
            'bentuk biasa (Nの / なAな) + はずです',
            examples=[
                '今日荷物が届くはずです',
                '荷物はドアの前にあるはずです',
            ],
            body='Pola *はずです* berarti *"seharusnya / pastinya"* berdasarkan bukti, jadwal, atau perhitungan logis '
                 '(*今日荷物が届くはずです* karena kamu sudah cek resi; *かんりにんは今日いるはずです* karena jam kerjanya).',
            tips=[
                'はず adalah kata benda, jadi kata benda sebelumnya memakai の dan kata sifat な memakai な; untuk kata kerja bentuk kamus/た tinggal menempel (届くはずです, 違うはずです).',
                'Tambahkan たしか ("kalau tidak salah ingat") di awal kalimat jika ingin terdengar lebih santai.',
            ],
            exercise=[
                fill('今日荷物が届くはずです', 'はずです', hint='seharusnya'),
                order('今日荷物が届くはずです', ['今日', '荷物', 'が', '届く', 'はずです']),
                write('Tulis: "Alamat tujuannya pasti salah."', 'あてさきが違うはずです'),
            ],
        ),
    ],
    kanji_words={
        '伝': [('伝える', 'つたえる', 'menyampaikan (pesan)'), ('手伝います', 'てつだいます', 'membantu (sopan)')],
        '遅': [('遅い', 'おそい', 'lambat')],
        '違': [('違う', 'ちがう', 'berbeda, salah'), ('間違いない', 'まちがいない', 'tidak salah lagi')],
        '必': [('必ず', 'かならず', 'pasti, selalu')],
    },
    dialog={
        'title': 'Titipan pesan dan paket di apartemen',
        'intro': 'Rina menceritakan pesan dari pemilik rumah dan tetangganya kepada Tanaka sambil menunggu kiriman paket.',
        'lines': [
            ('Rina', '大家さんに決まりを守るように言われました'),
            ('Rina', '伝言を大家さんに伝えるように言われました'),
            ('Rina', 'るすの間にこづつみをあずかるように言われました'),
            ('Tanaka', '今日荷物が届くはずです'),
            ('Tanaka', '荷物はドアの前にあるはずです'),
        ],
        'questions': [
            ask('Apa yang diminta pemilik rumah kepada Rina?', 'Menaati peraturan (決まりを守るように言われました).'),
            ask('Apa yang dititipkan tetangga kepada Rina selama ia pergi?', 'Menyimpankan paket kecil selama ia tidak di rumah (るすの間にこづつみをあずかるように言われました).'),
            ask('Di mana Tanaka menduga barang kirimannya berada?', 'Di depan pintu (ドアの前にあるはずです).'),
        ],
    },
    culture=[
        (
            'たくはいびん dan さいはいたつ di Jepang',
            'Jasa kurir paket (たくはいびん) di Jepang terkenal sangat tepat waktu dan memungkinkan penerima memilih '
            'jendela jam antar. Kalau sedang るす (tidak di rumah), kamu bisa meminta さいはいたつ (antar ulang gratis) lewat ponsel.',
        ),
        (
            'Peran かんりにん di gedung apartemen',
            'Apartemen menengah hingga besar di Jepang biasanya memiliki かんりにん (pengelola gedung) di lobi pada '
            'pagi atau siang hari. Mereka membantu menjaga kebersihan, menerima pertanyaan warga, dan mengawasi kotak paket.',
        ),
    ],
    final=[
        read('大家さんに決まりを守るように言われました'),
        read('今日荷物が届くはずです'),
        write('Tulis: "Pengelola gedung seharusnya ada hari ini."', 'かんりにんは今日いるはずです'),
        kanji_write(('つたえる', '伝える'), ('おそい', '遅い'), ('ちがう', '違う'), ('かならず', '必ず')),
    ],
    can=[
        'meneruskan permintaan orang lain memakai Vように言われました',
        'menyatakan dugaan berdasar alasan logis dengan Vはずです',
        'membaca dan menulis kanji 伝 遅 違 必',
    ],
)
