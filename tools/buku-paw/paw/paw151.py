from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-151',
    series='Nagoya · Tahap 4 · Rasa Nagoya',
    goals=[
        'memberikan alasan pribadi sambil meminta maklum memakai 〜ものだから',
        'membandingkan dua sisi berlawanan dari satu hal dengan 〜はんめん',
        'mengenal kosakata kuliner khas Nagoya (morning kafe, tebasaki, miso katsu)',
        'membaca dan menulis 5 kanji N3: 賛 余 堂 種 類',
    ],
    warmup=[
        fill('予報にはんして、雪が積もりました', 'にはんして', lead='Lengkapi:', hint='berlawanan dengan'),
        fill('吹雪が続くかぎり、バスは走りません', 'かぎり', lead='Lengkapi:', hint='selama'),
        fill('できるかぎりがんばります', 'できる', lead='Lengkapi:', hint='bisa / mampu'),
    ],
    vocab=[
        ('Kuliner khas Nagoya', ['moorningu', 'tebasaki', 'misokatsu', 'shokudou', 'nougyou', 'seisan', 'inaka']),
        ('Ciri dan penilaian', ['kemuri', 'shurui', 'kikou', 'tekitou', 'karorii', 'sangyou', 'kougyou']),
    ],
    trace=['shokudou', 'shurui'],
    spell=['tebasaki', 'misokatsu'],
    patterns=[
        Pattern(
            'mono-dakara',
            '〜ものだから: soalnya ... (alasan minta maklum)',
            'bentuk biasa (なA + な) + ものだから + akibat tak disengaja',
            examples=['モーニングが安いものだから、毎日きっさてんに行きます', 'てばさきがおいしいものだから、食べすぎました'],
            body='Gunakan *〜ものだから* dalam percakapan untuk menjelaskan alasan pribadi atau membela diri dengan halus ("soalnya sayap ayamnya enak banget, jadinya makan kebanyakan"). Kata sifat *な* memakai *な* di depannya.',
            tips=[
                'Jangan pakai ものだから untuk kalimat perintah atau ajakan di belakang (✗{安いものだから買いましょう}); pola ini untuk menjelaskan hasil yang sudah atau biasa terjadi.',
            ],
            exercise=[
                fill('てばさきがおいしいものだから、食べすぎました', 'ものだから', hint='soalnya'),
                order('煙が多いものだから、窓を開けることにしました', ['煙が多い', 'ものだから、', '窓を開ける', 'ことにしました']),
                write('Tulis: "Soalnya paket sarapannya murah, aku ke kafe tiap hari."', 'モーニングが安いものだから、毎日きっさてんに行きます'),
            ],
        ),
        Pattern(
            'hanmen',
            '〜はんめん: di satu sisi ..., namun di sisi lain ...',
            'V(biasa) / いA / なA + な + はんめん + sisi berlawanan',
            examples=['食堂は安いはんめん、種類が少ないです', '名古屋の気候は、夏が暑いはんめん、冬は寒いです'],
            body='Pakai *〜はんめん* untuk membandingkan kelebihan dan kekurangan dari *satu objek yang sama* ("kantinnya murah, di sisi lain menunya sedikit", "miso katsu enak, di sisi lain kalorinya tinggi").',
            tips=[
                'Berbeda dari うえに (dua sisi searah), はんめん selalu memasangkan dua sisi yang bertolak belakang (plus vs minus) dari hal yang sama.',
            ],
            exercise=[
                fill('食堂は安いはんめん、種類が少ないです', 'はんめん', hint='di sisi lain'),
                order('食堂は安いはんめん、種類が少ないです', ['食堂は', '安いはんめん、', '種類が', '少ないです']),
                write('Tulis: "Iklim Nagoya panas di musim panas, tapi dingin di musim dingin."', '名古屋の気候は、夏が暑いはんめん、冬は寒いです'),
            ],
        ),
    ],
    kanji_words={
        '賛': [('賛成', 'さんせい', 'setuju')],
        '余': [('余りました', 'あまりました', 'tersisa (lampau)')],
        '堂': [('食堂', 'しょくどう', 'kantin')],
        '種': [('種類', 'しゅるい', 'jenis')],
        '類': [('種類', 'しゅるい', 'jenis')],
    },
    dialog={
        'title': 'Sarapan di kafe klasik Nagoya',
        'intro': 'Kenji dan Rina menikmati sarapan kafe khas Nagoya sambil mengobrol tentang kuliner lokal dan kantin kantor.',
        'lines': [
            ('Kenji', 'モーニングが安いものだから、毎日きっさてんに行きます'),
            ('Rina', 'てばさきがおいしいものだから、食べすぎました'),
            ('Kenji', '煙が多いものだから、窓を開けることにしました'),
            ('Rina', '食堂は安いはんめん、種類が少ないです'),
            ('Kenji', '予想にはんして、食べ物が余りました'),
        ],
        'questions': [
            ask('Kenapa Kenji pergi ke kafe (きっさてん) setiap hari?', 'Karena paket sarapannya (モーニング) murah.'),
            ask('Apa kelebihan sekaligus kekurangan kantin menurut Rina?', 'Kelebihannya murah, tetapi di sisi lain jenis menunya sedikit.'),
        ],
    },
    culture=[
        (
            'Budaya モーニング di きっさてん Nagoya',
            'Nagoya terkenal di seluruh Jepang dengan budaya モーニング (sarapan kafe): cukup memesan segelas kopi di pagi hari, tamu langsung mendapat roti panggang tebal, telur rebus, bahkan pasta kacang merah (ogura toast) tanpa biaya tambahan!',
        ),
        (
            'Nagoya Meshi: てばさき dan みそカツ',
            'Kuliner khas Nagoya ("Nagoya Meshi") punya cita rasa gurih kuat, seperti てばさき (sayap ayam goreng berbumbu lada manis) dan みそカツ (katsu babi/ayam dengan saus miso merah kental khas Aichi).',
        ),
    ],
    final=[
        read('てばさきがおいしいものだから、食べすぎました'),
        read('食堂は安いはんめん、種類が少ないです'),
        write('Tulis: "Soalnya asapnya banyak, aku putuskan buka jendela."', '煙が多いものだから、窓を開けることにしました'),
        kanji_write(('さんせい', '賛成'), ('あまりました', '余りました'), ('しょくどう', '食堂'), ('しゅるい', '種類')),
    ],
    can=[
        'menyampaikan alasan pribadi dengan lembut memakai 〜ものだから',
        'membandingkan dua sisi berlawanan dari satu hal memakai 〜はんめん',
        'membaca dan menulis kanji 賛 余 堂 種 類',
    ],
)
