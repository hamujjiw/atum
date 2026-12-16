from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-264',
    series='Sendai · Tahap 12 · Tanabata & Puncak',
    goals=[
        'mengungkapkan batas maksimal tenaga, suara, atau perasaan amat dalam memakai Nのかぎり',
        'mengakui hal sebelumnya lalu menambahkan kesan baru di awal kalimat memakai それにしても',
        'mengenal kosakata puncak Tanabata, harapan, kemakmuran, ikatan, dan rasa pencapaian',
        'membaca dan menulis 5 kanji N2: 札 秀 繁 盛 儀',
    ],
    warmup=[
        fill('毎日の努力いかんで、稼ぎはかわります', 'いかんで', lead='Lengkapi:', hint='tergantung pada'),
        fill('手紙にかえて、たんざくに願いをかきます', 'にかえて', lead='Lengkapi:', hint='sebagai ganti'),
        fill('言葉にかえて、きれいな花をわたします', 'にかえて', lead='Lengkapi:', hint='sebagai ganti'),
    ],
    vocab=[
        ('Meriah dan upacara', ['yuushuu', 'hanei', 'hanjou', 'sakan', 'moriagaru', 'gishiki', 'nafuda']),
        ('Tanabata dan puncak', ['denpyou', 'sasa', 'negaigoto', 'kizuna', 'tasseikan', 'shimekukuri']),
    ],
    trace=['kizuna', 'sakan'],
    spell=['hanei', 'gishiki'],
    patterns=[
        Pattern(
            'no-kagiri',
            'Nのかぎり: segenap / sekuat / amat sangat ...',
            'N (tenaga / suara / emosi kuat) + のかぎり (だ / です)',
            examples=['力のかぎり、七夕を応援します', '皆の協力は感謝のかぎりです'],
            body='Pola *のかぎり* memiliki dua nuansa resmi dan penuh emosi: *mengerahkan batas maksimal* (*力のかぎり* = segenap tenaga, *声のかぎり* = sekuat suara), serta *menutup kalimat dengan perasaan amat dalam* (*感謝のかぎりです* = amat sangat bersyukur).',
            tips=[
                'Di awal/tengah kalimat, 力のかぎり dan 声のかぎり menerangkan kata kerja (応援します, よびます).',
                'Di akhir kalimat, 感謝のかぎりです dipakai sebagai ungkapan terima kasih yang sangat tulus dan formal.',
            ],
            exercise=[
                fill('力のかぎり、七夕を応援します', 'のかぎり', hint='dengan segenap'),
                order('皆の協力は感謝のかぎりです', ['皆の協力は', '感謝', 'のかぎりです']),
                write('Tulis: "Kerja sama semua orang amat saya syukuri."', '皆の協力は感謝のかぎりです'),
            ],
        ),
        Pattern(
            'sore-ni-shitemo',
            'それにしても: meski begitu / lagipula ...',
            'Kalimat A。それにしても、 + kesan atau komentar baru B',
            examples=['それにしても、今年の七夕はにぎやかですね', 'それにしても、天の川は本当にきれいです'],
            body='Kata sambung *それにしても* di awal kalimat dipakai untuk *mengakui fakta atau topik sebelumnya*, lalu *menambahkan kesan, kekaguman, atau komentar lain* yang sedikit beralih sudut pandang ("meski begitu, tahun ini meriah sekali ya").',
            tips=[
                'Berbeda dari kata pertentangan keras, それにしても tetap menerima ucapan sebelumnya sambil mengajak melihat sisi lain.',
                'Sangat alami untuk menghangatkan obrolan saat menikmati pemandangan, cuaca, atau suasana festival.',
            ],
            exercise=[
                fill('それにしても、今年の七夕はにぎやかですね', 'それにしても', hint='meski begitu'),
                order('それにしても、天の川は本当にきれいです', ['それにしても、', '天の川は', '本当にきれいです']),
                write('Tulis: "Meski begitu, langit Bima Sakti sungguh indah."', 'それにしても、天の川は本当にきれいです'),
            ],
        ),
    ],
    kanji_words={
        '札': [('名札', 'なふだ', 'papan nama dada')],
        '秀': [('優秀', 'ゆうしゅう', 'unggul cemerlang')],
        '繁': [('繁栄', 'はんえい', 'kemakmuran')],
        '盛': [('盛ん', 'さかん', 'meriah berkembang')],
        '儀': [('儀式', 'ぎしき', 'upacara adat')],
    },
    dialog={
        'title': 'Malam puncak Tanabata di Sendai',
        'intro': 'Di bawah hiasan pita angin dan langit cerah festival Tanabata yang menutup perjalanan panjang N2, Rina dan Tanaka berbagi rasa syukur serta kekaguman bersama.',
        'lines': [
            ('Rina', 'それにしても、今年の七夕はにぎやかですね'),
            ('Tanaka', '力のかぎり、七夕を応援します'),
            ('Rina', '声のかぎり、皆の名前をよびます'),
            ('Tanaka', '皆の協力は感謝のかぎりです'),
            ('Rina', 'それにしても、天の川は本当にきれいです'),
        ],
        'questions': [
            ask('Bagaimana Rina dan Tanaka menunjukkan semangat serta rasa terima kasih mereka?', 'Mereka mendukung segenap tenaga, memanggil nama semua sekuat suara, dan amat mensyukuri kerja sama semua orang.'),
            ask('Dua hal apa yang dikagumi Rina pada malam puncak tersebut?', 'Betapa meriahnya festival Tanabata tahun ini dan betapa indahnya langit Bima Sakti (天の川).'),
        ],
    },
    culture=[
        (
            'Sendai Tanabata Matsuri, puncak musim panas',
            'Digelar setiap 6–8 Agustus, Sendai Tanabata adalah salah satu festival musim panas terbesar di Tohoku. Lebih dari tiga ribu hiasan *fukinagashi* raksasa dari kertas *washi* buatan tangan menggantung megah dan melambai lembut ditiup angin.',
        ),
        (
            'Tuntas 4 kota N2: Shizuoka, Yokohama, Tokyo, Sendai',
            'Selamat! Kamu telah menuntaskan seluruh perjalanan N2 melintasi empat kota: sejuknya kebun teh Shizuoka, pelabuhan modern Yokohama, dinamisnya Tokyo, hingga hangatnya Sendai. Rasa pencapaian dan *kizuna* belajarmu akan selalu menemani langkah berikutnya.',
        ),
    ],
    final=[
        read('声のかぎり、皆の名前をよびます'),
        read('それにしても、今日の夜はすずしいですね'),
        write('Tulis: "Dengan segenap tenaga, saya dukung Tanabata."', '力のかぎり、七夕を応援します'),
        kanji_write(('なふだ', '名札'), ('ゆうしゅう', '優秀'), ('はんえい', '繁栄'), ('さかん', '盛ん'), ('ぎしき', '儀式')),
    ],
    can=[
        'mengungkapkan batas maksimal tenaga atau perasaan mendalam memakai Nのかぎり',
        'mengakui hal sebelumnya lalu menambahkan kesan lain memakai それにしても',
        'membaca dan menulis kanji 札 秀 繁 盛 儀',
    ],
)
