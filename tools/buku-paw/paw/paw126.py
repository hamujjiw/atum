from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-126',
    series='Kyoto · Tahap 3 · Kuil dan sejarah',
    goals=[
        'menyatakan syarat mutlak negatif ("kalau tidak ..., tidak akan bisa") memakai V(ない)ことには',
        'menyatakan satu syarat yang sudah mencukupi ("asal ... saja") dengan Nさえ〜ば',
        'mengenal kosakata upacara teh, matcha, wagashi, dan tata krama',
        'membaca dan menulis 5 kanji N3: 菓 両 力 幸 特',
    ],
    warmup=[
        fill('お寺が多いことから寺の町と呼ばれます', 'ことから', lead='Lengkapi:', hint='karena'),
        fill('茶道について調べたうえで教室に入ります', 'うえで', lead='Lengkapi:', hint='setelah'),
        fill('値段を調べたうえで買います', '値段', lead='Lengkapi:', hint='harga'),
    ],
    vocab=[
        ('Teh dan tata krama', ['matcha', 'wagashi', 'osahou', 'naraeru', 'oboereba', 'kosei', 'sainou']),
        ('Keluarga dan syarat', ['kikanai', 'ryoushin', 'areba', 'chikara', 'shiawase', 'sonkei', 'kansha']),
    ],
    trace=['matcha', 'chikara'],
    spell=['wagashi', 'shiawase'],
    patterns=[
        Pattern(
            'nai-koto-ni-wa',
            'V(ない)ことには: kalau tidak ..., tidak akan ...',
            'V(ない) + ことには + bentuk negatif',
            examples=['飲まないことにはまっちゃの味は分かりません', '和菓子は食べないことには好きかきらいか分かりません'],
            body='Gunakan *V(ない)ことには* untuk menegaskan bahwa tanpa melakukan V lebih dulu, hasil di belakang mustahil terwujud ("kalau tidak dicicipi, tidak akan tahu rasanya"). Klausa belakang selalu *negatif*.',
            tips=[
                'Pola ini mirip V(て)からでないと, tetapi memakai bentuk ない di depan (飲まないことには) dan selalu menuntut akhiran negatif.',
            ],
            exercise=[
                fill('飲まないことにはまっちゃの味は分かりません', 'ことには', hint='kalau tidak'),
                order('飲まないことにはまっちゃの味は分かりません', ['飲まない', 'ことには', 'まっちゃの味は', '分かりません']),
                write('Tulis: "Kalau tidak berlatih, tidak akan jadi jago."', 'れんしゅうしないことには上手になりません'),
            ],
        ),
        Pattern(
            'sae-ba',
            'Nさえ〜ば: asal ada / asal ... saja, sudah cukup',
            'N + さえ + V(ば) + hasil',
            examples=['時間さえあれば毎日習います'],
            body='Pasangan *Nさえ〜ば* menunjukkan satu syarat paling penting: asal syarat tunggal itu terpenuhi, hal lainnya tidak lagi menjadi masalah ("asal ada waktu saja, saya belajar tiap hari").',
            tips=[
                'Jangan lupa memasangkan さえ dengan bentuk syarat ば di belakangnya (時間さえあれば, お茶さえあれば).',
            ],
            exercise=[
                fill('時間さえあれば毎日習います', 'さえあれば', hint='asal ada'),
                order('時間さえあれば毎日習います', ['時間', 'さえ', 'あれば', '毎日習います']),
                write('Tulis: "Asal ada teh, saya bahagia."', 'お茶さえあれば幸せです'),
            ],
        ),
    ],
    kanji_words={
        '菓': [('わ菓子', 'わがし', 'kue Jepang')],
        '両': [('両親', 'りょうしん', 'orang tua')],
        '力': [('力', 'ちから', 'tenaga, kekuatan')],
        '幸': [('幸せ', 'しあわせ', 'bahagia')],
        '特': [('特別', 'とくべつ', 'istimewa')],
    },
    dialog={
        'title': 'Mencoba kelas matcha pertama kali',
        'intro': 'Yuki mengajak Rina mencicipi matcha dan kue tradisional di kelas upacara teh di Kyoto.',
        'lines': [
            ('Yuki', '飲まないことにはまっちゃの味は分かりません'),
            ('Rina', '時間さえあれば毎日習います'),
            ('Yuki', '和菓子は食べないことには好きかきらいか分かりません'),
            ('Rina', 'お茶さえあれば幸せです'),
        ],
        'questions': [
            ask('Apa kata Yuki tentang cara mengetahui rasa matcha?', 'Kalau tidak diminum sendiri, rasanya tidak akan ketahuan (飲まないことにはまっちゃの味は分かりません).'),
            ask('Apa syarat satu-satunya agar Rina mau berlatih setiap hari?', 'Asal ada waktu (時間さえあれば).'),
        ],
    },
    culture=[
        (
            'Pasangan manis わがし dan pahit まっちゃ',
            'Dalam upacara teh Kyoto, tamu menyantap わがし (kue manis Jepang berbahan pasta kacang merah atau mochi) *sebelum* meminum まっちゃ agar rasa manisnya menyeimbangkan pahit lembut teh hijau.',
        ),
        (
            'Uji, penghasil まっちゃ legendaris dekat Kyoto',
            'Kota Uji di selatan Kyoto sudah terkenal sebagai penghasil teh hijau terbaik di Jepang sejak berabad-abad lalu. Banyak kedai tua di sepanjang Sungai Uji menyajikan es krim, kue, hingga teh segar Uji.',
        ),
    ],
    final=[
        read('飲まないことにはまっちゃの味は分かりません'),
        read('時間さえあれば毎日習います'),
        write('Tulis: "Kalau tidak berlatih, tidak akan jadi jago."', 'れんしゅうしないことには上手になりません'),
        kanji_write(('おかし', 'お菓子'), ('りょうしん', '両親'), ('ちから', '力'), ('しあわせ', '幸せ'), ('とくべつ', '特別')),
    ],
    can=[
        'menyatakan syarat mutlak negatif memakai V(ない)ことには',
        'menekankan satu syarat yang cukup memakai Nさえ〜ば',
        'membaca dan menulis kanji 菓 両 力 幸 特',
    ],
)
