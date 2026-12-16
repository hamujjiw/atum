from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-170',
    series='Shizuoka · Tahap 1 · Tiba & Fuji',
    goals=[
        'menyatakan sesuatu terasa jauh lebih dari dugaan memakai ことのほか〜',
        'menjelaskan hasil setelah melewati waktu atau proses dengan Nをへて',
        'mengenal kosakata lereng Gunung Fuji, Suruga, dan kebun teh hijau',
        'membaca dan menulis 5 kanji N2: 照 脈 辺 緑 摘',
    ],
    warmup=[
        fill('名山ならではの雲海の景色です', 'ならでは', lead='Lengkapi:', hint='khas'),
        fill('山頂は寒いにそういありません', 'にそういありません', lead='Lengkapi:', hint='pasti'),
        fill('さんろくの朝日もきれいにそういありません', 'にそういありません', lead='Lengkapi:', hint='pasti'),
    ],
    vocab=[
        ('Lereng Fuji dan Suruga', ['shamen', 'yuuhi', 'kougen', 'kazan', 'suruga', 'tozanguchi']),
        ('Kebun dan daun teh hijau', ['ryokucha', 'chabatake', 'shincha', 'tsumu', 'shinme', 'koi-a', 'chaba']),
    ],
    trace=['chabatake', 'tozanguchi'],
    spell=['ryokucha', 'shincha'],
    patterns=[
        Pattern(
            'koto-no-hoka',
            'ことのほか〜: jauh lebih dari dugaan',
            'ことのほか + いA / なA / V',
            examples=['高原の風はことのほかすずしいです', 'するがの夕日はことのほかきれいでした'],
            body='Ungkapan keterangan *ことのほか* berarti "di luar dugaan" atau "jauh lebih ... dari yang diperkirakan". Letakkan tepat sebelum kata sifat atau kata kerja yang ingin kamu tekankan (*ことのほかすずしいです* = di luar dugaan sejuk).',
            tips=[
                'ことのほか bernuansa rapi dan sedikit puitis, cocok untuk laporan perjalanan, ulasan rasa, atau komentar sopan.',
                'Kata ini bisa dipakai untuk kesan positif maupun negatif, misalnya dingin yang tak terduga (登山口の朝はことのほか寒いです).',
            ],
            exercise=[
                fill('高原の風はことのほかすずしいです', 'ことのほか', hint='di luar dugaan'),
                order('するがの夕日はことのほかきれいでした', ['するがの', '夕日は', 'ことのほか', 'きれいでした']),
                write('Tulis: "Senja di Suruga di luar dugaan amat indah."', 'するがの夕日はことのほかきれいでした'),
            ],
        ),
        Pattern(
            'wo-hete',
            'Nをへて: setelah melewati waktu atau proses',
            'N(waktu / proses / tempat) + をへて',
            examples=['新茶は長い冬をへてできます', '緑茶は努力をへて有名になりました'],
            body='Pola *Nをへて* menyatakan bahwa suatu hasil tercapai setelah melalui rentang waktu, tahap usaha, atau pengalaman tertentu (*長い冬をへて* = setelah melewati musim dingin panjang). Fokusnya ada pada *proses perjalanan* menuju hasil tersebut.',
            tips=[
                'Gunakan をへて untuk rentang waktu panjang, musim, ujian, atau usaha—bukan untuk urutan aksi sepele seperti habis makan lalu tidur.',
                'Bandingkan dengan あとで: をへて menonjolkan perubahan atau buah kerja keras yang lahir dari proses N.',
            ],
            exercise=[
                fill('新茶は長い冬をへてできます', 'をへて', hint='setelah melewati'),
                order('緑茶は努力をへて有名になりました', ['緑茶は', '努力をへて', '有名に', 'なりました']),
                write('Tulis: "Teh hijau jadi terkenal setelah melalui usaha."', '緑茶は努力をへて有名になりました'),
            ],
        ),
    ],
    kanji_words={
        '照': [('照らす', 'てらす', 'menerangi')],
        '脈': [('山脈', 'さんみゃく', 'rangkaian pegunungan')],
        '辺': [('辺り', 'あたり', 'sekitar sini, daerah sekitar')],
        '緑': [('緑茶', 'りょくちゃ', 'teh hijau')],
        '摘': [('摘む', 'つむ', 'memetik (daun)')],
    },
    dialog={
        'title': 'Angin sejuk di lereng dan kebun teh',
        'intro': 'Rina dan Tanaka berjalan menuju dataran tinggi di kaki Gunung Fuji yang menghadap Suruga, melewati hamparan kebun teh hijau menjelang sore.',
        'lines': [
            ('Rina', '高原の風はことのほかすずしいです'),
            ('Tanaka', '登山口の朝はことのほか寒いです'),
            ('Rina', '新芽は寒い冬をへてそだちます'),
            ('Tanaka', '新茶は長い冬をへてできます'),
            ('Rina', 'するがの夕日はことのほかきれいでした'),
        ],
        'questions': [
            ask('Bagaimana rasa angin di dataran tinggi menurut Rina?', 'Anginnya di luar dugaan sejuk (高原の風はことのほかすずしいです).'),
            ask('Bagaimana teh panen baru (新茶) dihasilkan menurut Tanaka?', 'Teh baru jadi setelah melewati musim dingin yang panjang (新茶は長い冬をへてできます).'),
        ],
    },
    culture=[
        (
            'Dataran tinggi Asagiri dan sisi kaki Fuji',
            'Di sisi barat kaki Gunung Fuji terbentang dataran tinggi Asagiri yang sejuk dengan padang rumput dan kebun teh. Kabut tipis dan udara dingin membuat jarak pandang ke lereng vulkanik terasa dramatis saat pagi dan senja.',
        ),
        (
            'Musim shincha di Shizuoka',
            'Shizuoka dikenal sebagai sentra 緑茶 terbesar di Jepang. Setelah melewati musim dingin, tunas muda dipetik pada akhir April hingga Mei menjadi 新茶 yang harum segar, manis lembut, dan kaya aroma alami.',
        ),
    ],
    final=[
        read('登山口の朝はことのほか寒いです'),
        read('新芽は寒い冬をへてそだちます'),
        write('Tulis: "Teh baru jadi setelah musim dingin panjang."', '新茶は長い冬をへてできます'),
        kanji_write(('てらす', '照らす'), ('さんみゃく', '山脈'), ('あたり', '辺り'), ('りょくちゃ', '緑茶'), ('つむ', '摘む')),
    ],
    can=[
        'menyatakan sesuatu terasa jauh lebih dari dugaan memakai ことのほか〜',
        'menjelaskan hasil setelah melewati proses atau waktu dengan Nをへて',
        'membaca dan menulis kanji 照 脈 辺 緑 摘',
    ],
)
