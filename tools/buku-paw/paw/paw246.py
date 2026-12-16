from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-246',
    series='Sendai · Tahap 3 · Teluk Matsushima',
    goals=[
        'menyatakan suatu hal wajar sehingga tak perlu sampai V memakai V(kamus)にあたらない',
        'menggambarkan dua unsur yang saling berpadu menghasilkan kesan kuat memakai Nとあいまって',
        'mengenal kosakata pelabuhan Shiogama, kapal wisata, pulau kecil, dan hasil laut',
        'membaca dan menulis 5 kanji N2: 底 宝 玉 珠 珍',
    ],
    warmup=[
        fill('木炭をつかうということは、香りがよくなるのですね', 'ということは', lead='Lengkapi:', hint='berarti'),
        fill('波浪をものともせず、船は松島へすすみます', 'をものともせず', lead='Lengkapi:', hint='tanpa gentar'),
        fill('嵐をものともせず、古い木は島にたっています', 'をものともせず', lead='Lengkapi:', hint='tanpa gentar'),
    ],
    vocab=[
        ('Teluk dan pusaka', ['shiogama', 'yuuransen', 'uchiumi', 'kojima', 'tooasa', 'kokuhou']),
        ('Permata dan hasil laut', ['tama-gem', 'takara', 'hougyoku', 'minasoko', 'chinmi', 'yakinori', 'wakame']),
    ],
    trace=['shiogama', 'kojima'],
    spell=['kokuhou', 'uchiumi'],
    patterns=[
        Pattern(
            'ni-ataranai',
            'V(kamus)にあたらない: tidak perlu / tak mengherankan',
            'V(kamus) / N(aksi) + にあたらない (sopan: にあたりません)',
            examples=['松島が人気なのは、驚くにあたりません', '国宝の歴史が深いのは、疑うにあたりません'],
            body='Pola *にあたらない* menyatakan bahwa suatu hal sudah wajar atau jelas alasannya sehingga *tidak perlu sampai melakukan V* (misalnya heran, ragu, atau khawatir). Nadanya tenang, objektif, dan agak resmi.',
            tips=[
                'Kata kerja yang paling sering muncul adalah 驚く ("heran"), 疑う ("ragu"), dan 心配する ("khawatir").',
                'Pola ini bukan larangan keras, melainkan penegasan bahwa reaksi berlebihan memang tidak beralasan.',
            ],
            exercise=[
                fill('松島が人気なのは、驚くにあたりません', 'にあたりません', hint='tak mengherankan'),
                order('国宝の歴史が深いのは、疑うにあたりません', ['国宝の歴史が', '深いのは、', '疑う', 'にあたりません']),
                write('Tulis: "Sejarah pusaka nasional ini dalam, tak diragukan."', '国宝の歴史が深いのは、疑うにあたりません'),
            ],
        ),
        Pattern(
            'to-aimatte',
            'Nとあいまって: berpadu bersama N',
            'A は/の + B + とあいまって + hasil / kesan lebih kuat',
            examples=['内海の波は小島とあいまってきれいです', '焼きのりの香りは塩の味とあいまっておいしいです'],
            body='Pola *とあいまって* menunjukkan dua unsur yang *saling melengkapi dan berpadu* sehingga melahirkan kesan yang lebih indah, nikmat, atau kuat daripada bila berdiri sendiri. Pola ini kerap dipakai untuk menggambarkan pemandangan atau cita rasa.',
            tips=[
                'Pastikan ada dua unsur berbeda yang bekerja bersama (misalnya ombak dan pulau kecil, atau aroma nori dan rasa garam).',
                'Nuansanya puitis dan agak tertulis, sangat cocok untuk catatan perjalanan atau ulasan kuliner.',
            ],
            exercise=[
                fill('内海の波は小島とあいまってきれいです', 'とあいまって', hint='berpadu dengan'),
                order('焼きのりの香りは塩の味とあいまっておいしいです', ['焼きのりの香りは', '塩の味', 'とあいまって', 'おいしいです']),
                write('Tulis: "Aroma nori panggang berpadu garam terasa lezat."', '焼きのりの香りは塩の味とあいまっておいしいです'),
            ],
        ),
    ],
    kanji_words={
        '底': [('海底', 'かいてい', 'dasar laut')],
        '宝': [('宝物', 'たからもの', 'harta karun')],
        '玉': [('玉', 'たま', 'permata, butiran bulat')],
        '珠': [('真珠', 'しんじゅ', 'mutiara')],
        '珍': [('珍しい', 'めずらしい', 'langka, tidak biasa')],
    },
    dialog={
        'title': 'Berlayar di perairan tenang Matsushima',
        'intro': 'Dari dek kapal wisata yang mengitari Teluk Matsushima pada pagi hari, Rina dan Tanaka mengagumi gugusan pulau kecil pinus serta mencicipi nori panggang setempat.',
        'lines': [
            ('Tanaka', '遊覧船は安全なので、心配するにあたりません'),
            ('Rina', '内海の波は小島とあいまってきれいです'),
            ('Tanaka', '松島が人気なのは、驚くにあたりません'),
            ('Rina', '焼きのりの香りは塩の味とあいまっておいしいです'),
            ('Tanaka', '朝の光は松島の海とあいまってすばらしいです'),
        ],
        'questions': [
            ask('Mengapa menurut Tanaka penumpang tidak perlu mengkhawatirkan kapal wisata?', 'Karena kapal wisata itu aman (遊覧船は安全なので、心配するにあたりません).'),
            ask('Dua hal apa yang berpadu membuat nori panggang terasa lezat?', 'Aroma nori panggang dan rasa garam (焼きのりの香りは塩の味とあいまっておいしいです).'),
        ],
    },
    culture=[
        (
            'Matsushima, satu dari Nihon Sankei',
            'Teluk Matsushima yang bertabur lebih dari 260 pulau kecil berhiaskan pohon pinus diakui sebagai salah satu *Nihon Sankei* (Tiga Pemandangan Terbaik Jepang), bersama Miyajima di Hiroshima dan Amanohashidate di Kyoto.',
        ),
        (
            'Pelabuhan Shiogama dan pusaka pesisir',
            'Tak jauh dari Matsushima berdiri Shiogama, kota pelabuhan bersejarah yang terkenal dengan kuil tua pelindung pelaut serta pasar hasil laut segarnya. Rumput laut *yakinori* dan *wakame* dari teluk ini pun menjadi oleh-oleh favorit.',
        ),
    ],
    final=[
        read('遊覧船は安全なので、心配するにあたりません'),
        read('朝の光は松島の海とあいまってすばらしいです'),
        write('Tulis: "Matsushima sangat populer, itu tak mengherankan."', '松島が人気なのは、驚くにあたりません'),
        kanji_write(('かいてい', '海底'), ('たからもの', '宝物'), ('たま', '玉'), ('しんじゅ', '真珠'), ('めずらしい', '珍しい')),
    ],
    can=[
        'menyatakan suatu reaksi tidak perlu karena sudah wajar memakai V(kamus)にあたらない',
        'menggambarkan perpaduan dua unsur yang saling menguatkan memakai Nとあいまって',
        'membaca dan menulis kanji 底 宝 玉 珠 珍',
    ],
)
