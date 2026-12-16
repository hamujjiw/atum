from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-135',
    series='Kyoto · Tahap 8 · Kampus Kyoto',
    goals=[
        'menyatakan keyakinan pribadi ("sudah pasti ...") dengan nada lebih santai memakai 〜にきまっている',
        'menyatakan firasat atau kesan samar ("rasanya ...") dengan 〜きがする',
        'mengenal kosakata perasaan, pencarian, dan suasana gunung malam',
        'membaca dan menulis 5 kanji N3: 怖 探 悲 眠 耳',
    ],
    warmup=[
        fill('高いからといっておいしいわけではありません', 'からといって', lead='Lengkapi:', hint='hanya karena'),
        fill('きつねの絵があるから神社にちがいありません', 'にちがいありません', lead='Lengkapi:', hint='pasti'),
        fill('道を間違えたにちがいありません', '間違えた', lead='Lengkapi:', hint='salah'),
    ],
    vocab=[
        ('Kesan dan perasaan', ['uso', 'kowai', 'kanashii', 'hi-day', 'touzen', 'hotondo', 'sukunakutomo']),
        ('Mencari dan berjalan', ['sagasu', 'sagashite-iru', 'aruita', 'osoraku', 'ayashii', 'okashii']),
    ],
    trace=['uso', 'kowai'],
    spell=['sagasu', 'kanashii'],
    patterns=[
        Pattern(
            'ni-kimatteiru',
            '〜にきまっている: sudah pasti ... (keyakinan subjektif)',
            'bentuk biasa (tanpa だ) + にきまっています',
            examples=['その話はうそにきまっています', '夜の山は怖いにきまっています'],
            body='Gunakan *〜にきまっています* saat pembicara merasa suatu hal sudah jelas pasti menurut akal sehat atau penilaian pribadinya ("cerita itu sudah pasti bohong", "hari festival sudah pasti ramai").',
            tips=[
                'Dibanding にちがいありません yang berbasis bukti nyata, にきまっています terasa lebih subjektif dan kasual.',
            ],
            exercise=[
                fill('その話はうそにきまっています', 'にきまっています', hint='sudah pasti'),
                order('夜の山は怖いにきまっています', ['夜の山は', '怖い', 'にきまっています']),
                write('Tulis: "Hari festival sudah pasti ramai."', '祭りのひはこんでいるにきまっています'),
            ],
        ),
        Pattern(
            'ki-ga-suru',
            '〜きがする: rasanya / ada firasat ...',
            'bentuk biasa + きがします',
            examples=['この道は前にも歩いたきがします', 'だれかが私を探しているきがします'],
            body='Pakai *〜きがします* untuk menyampaikan firasat, ingatan samar, atau kesan yang belum 100% pasti ("rasanya pernah lewat jalan ini", "rasanya ada yang mencari saya").',
            tips=[
                'きがします selalu merujuk pada firasat pembicara sendiri, bukan untuk melaporkan dugaan orang lain secara langsung.',
            ],
            exercise=[
                fill('この道は前にも歩いたきがします', 'きがします', hint='rasanya'),
                order('だれかが私を探しているきがします', ['だれかが', '私を', '探している', 'きがします']),
                write('Tulis: "Rasanya saya mimpi sedih."', '悲しい夢を見たきがします'),
            ],
        ),
    ],
    kanji_words={
        '怖': [('怖い', 'こわい', 'seram, takut')],
        '探': [('探す', 'さがす', 'mencari')],
        '悲': [('悲しい', 'かなしい', 'sedih')],
        '眠': [('眠い', 'ねむい', 'mengantuk')],
        '耳': [('耳', 'みみ', 'telinga')],
    },
    dialog={
        'title': 'Tersesat di jalur bukit Fushimi',
        'intro': 'Saat sore mulai turun di jalur pendakian kecil Kyoto, Rina dan Kenji saling berbagi firasat mereka tentang jalan pulang.',
        'lines': [
            ('Kenji', '道を間違えたにちがいありません'),
            ('Rina', 'この道は前にも歩いたきがします'),
            ('Kenji', '夜の山は怖いにきまっています'),
            ('Rina', 'だれかが私を探しているきがします'),
            ('Kenji', 'その話はうそにきまっています'),
        ],
        'questions': [
            ask('Kenapa Rina merasa tidak asing dengan jalan yang mereka lalui?', 'Karena rasanya jalan itu pernah ia lewati sebelumnya (前にも歩いたきがします).'),
            ask('Bagaimana kesan Kenji tentang gunung di malam hari?', 'Sudah pasti seram (夜の山は怖いにきまっています).'),
        ],
    },
    culture=[
        (
            'Jalur pendakian Gunung Inari di Kyoto',
            'Banyak wisatawan hanya berfoto di deretan torii bawah Fushimi Inari, padahal jalurnya terus mendaki sampai puncak Gunung Inari (sekitar 2 jam pulang-pergi). Sebaiknya mulai turun sebelum gelap karena jalur hutan cepat sepi di malam hari.',
        ),
        (
            'Tiga tingkat keyakinan dugaan di N3',
            'Perhatikan gradasi tiga pola yang baru kamu pelajari: きがします (firasat samar) → にちがいありません (yakin kuat berdasarkan bukti) → にきまっています (yakin tegas menurut akal sehat pribadi).',
        ),
    ],
    final=[
        read('その話はうそにきまっています'),
        read('この道は前にも歩いたきがします'),
        write('Tulis: "Gunung di malam hari sudah pasti seram."', '夜の山は怖いにきまっています'),
        kanji_write(('こわい', '怖い'), ('さがす', '探す'), ('かなしい', '悲しい'), ('ねむい', '眠い'), ('みみ', '耳')),
    ],
    can=[
        'menyatakan keyakinan pribadi yang kuat memakai 〜にきまっています',
        'mengungkapkan firasat atau kesan samar memakai 〜きがします',
        'membaca dan menulis kanji 怖 探 悲 眠 耳',
    ],
)
