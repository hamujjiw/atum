from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-53',
    series='Okayama · Tahap 3 · Kamar dan ryokan',
    goals=[
        'menambah informasi dengan それに dan menjelaskan sebab memakai (biasa)から',
        'menjelaskan kondisi benda yang sengaja disiapkan dengan pola NがV(transitif)てあります',
        'mengenal kosakata kamar dan penginapan tradisional Jepang (りょかん)',
        'membaca dan menulis 4 kanji: 利 室 開 閉',
    ],
    warmup=[
        fill('このカフェは静かだし、ワイファイもありますし', '静かだし', lead='Lengkapi:', hint='tenang dan...'),
        fill('カフェでコーヒーを飲みながら、本を読みます', '飲みながら', lead='Lengkapi:', hint='sambil minum'),
        order('パフェを食べながら、友だちと話します', ['パフェ', 'を', '食べながら、', '友だち', 'と', '話します']),
    ],
    vocab=[
        ('Penghubung dan tanggapan', ['soreni', 'sounanda']),
        ('Kamar dan ryokan', ['ryokan', 'kagi', 'denki', 'eakon', 'futon', 'taoru']),
        ('Menyiapkan kamar', ['oku-v', 'oite', 'narabete', 'katazukete', 'yoyakushite']),
    ],
    trace=['ryokan', 'soreni'],
    spell=['kagi', 'futon', 'taoru'],
    patterns=[
        Pattern(
            'soreni-kara',
            'それに・(biasa)から・そうなんだ: menambah alasan & sebab',
            'kalimat 1、それに kalimat 2 · (biasa)から、hasil',
            examples=[
                '駅から近いです、それに静かです',
                'このカフェはひろいです、それにパフェがおいしいです',
                'にぎやかだから、友だちと行きます',
            ],
            body='Kata sambung *それに* ("lagipula / selain itu") menambah keunggulan atau fakta searah setelah '
                 'kalimat pertama. Untuk sebab yang lebih santai, tempelkan *から* setelah bentuk biasa — ingat '
                 'memakai *だから* untuk kata sifat な dan kata benda (*にぎやかだから*).',
            tips=[
                'Kata sifat な sebelum から butuh だ: にぎやかだから, bukan ✗{にぎやかから}.',
                'Pakai それに untuk hal yang senada (sama-sama positif atau sama-sama negatif), bukan hal yang bertentangan.',
            ],
            exercise=[
                fill('駅から近いです、それに静かです', 'それに', hint='lagipula'),
                order('このカフェはひろいです、それにパフェがおいしいです', ['この', 'カフェ', 'は', 'ひろい', 'です、', 'それに', 'パフェ', 'が', 'おいしい', 'です']),
                write('Tulis: "Karena ramai, saya pergi bersama teman."', 'にぎやかだから、友だちと行きます'),
            ],
        ),
        Pattern(
            'te-arimasu',
            'NがV(transitif)てあります: sesuatu sudah sengaja disiapkan',
            'benda + が + V(transitif)て + あります',
            examples=[
                'ドアが閉めてあります',
            ],
            body='Pola *Vてあります* menggambarkan keadaan suatu benda yang *sengaja* dilakukan atau disiapkan oleh '
                 'seseorang sebelumnya (misalnya pintu sudah ditutup, handuk sudah ditaruh). Kata kerjanya adalah kata '
                 'kerja transitif (*開ける*, *閉める*, *おく*), dan objeknya berubah memakai partikel *が*.',
            tips=[
                'Jangan memakai を bersama てあります untuk menyorot keadaannya: ドアが閉めてあります, bukan ✗{ドアを閉めてあります}.',
                'Bandingkan dengan 閉まります (sekadar kejadian menutup) vs 閉めてあります (terasa ada orang yang sengaja menutupnya).',
            ],
            exercise=[
                fill('ドアが閉めてあります', '閉めて', hint='sudah ditutup'),
                order('ドアが閉めてあります', ['ドア', 'が', '閉めて', 'あります']),
                ask('Apa nuansa yang tersirat dari kalimat ドアが閉めてあります?', 'Seseorang sengaja menutup pintu itu sebelumnya dan sekarang kondisinya tetap tertutup.'),
            ],
        ),
    ],
    kanji_words={
        '利': [('便利', 'べんり', 'praktis')],
        '室': [('きょう室', 'きょうしつ', 'ruang kelas')],
        '開': [('開ける', 'あける', 'membuka (sesuatu)'), ('開く', 'あく', 'buka')],
        '閉': [('閉める', 'しめる', 'menutup (sesuatu)'), ('閉まる', 'しまる', 'tutup')],
    },
    dialog={
        'title': 'Memilih kafe dan mengecek kamar',
        'intro': 'Rina dan Tanaka membandingkan tempat di dekat stasiun sebelum masuk ke kamar penginapan.',
        'lines': [
            ('Tanaka', '駅から近いです、それに静かです'),
            ('Rina', 'このカフェは静かだし、ワイファイもありますし'),
            ('Tanaka', 'このカフェはひろいです、それにパフェがおいしいです'),
            ('Rina', 'にぎやかだから、友だちと行きます'),
            ('Tanaka', 'ドアが閉めてあります'),
        ],
        'questions': [
            ask('Apa saja keunggulan kafe dan tempat dekat stasiun yang disebut mereka?', 'Dekat dari stasiun, tenang (静か), ada Wi-Fi, luas (ひろい), dan parfait-nya enak.'),
            ask('Mengapa Rina ingin pergi ke tempat yang ramai bersama temannya?', 'Karena suasananya ramai (にぎやかだから).'),
            ask('Bagaimana kondisi pintu saat mereka mengeceknya?', 'Pintunya sudah ditutup (ドアが閉めてあります).'),
        ],
    },
    culture=[
        (
            'Menginap di りょかん (penginapan tradisional)',
            'Di りょかん, tamu tidur di atas ふとん (kasur lipat) yang digelar di lantai tatami. Staf biasanya sudah '
            'menata kamar, handuk (タオル), dan teh sebelum tamu tiba — situasi persis di mana pola 〜てあります sering dipakai.',
        ),
        (
            'Kunci dan listrik kamar penginapan',
            'Banyak penginapan di Jepang memakai kunci fisik (かぎ) yang perlu dititipkan di resepsionis saat keluar, '
            'atau kartu kunci yang harus dimasukkan ke slot dinding agar lampu (でんき) dan AC (エアコン) menyala.',
        ),
    ],
    final=[
        read('駅から近いです、それに静かです'),
        read('ドアが閉めてあります'),
        write('Tulis: "Dekat dari stasiun, praktis pula."', '駅から近いし、便利だし'),
        kanji_write(('べんり', '便利'), ('あける', '開ける'), ('しめる', '閉める')),
    ],
    can=[
        'menambah alasan dengan それに dan menyatakan sebab santai dengan (biasa)から',
        'menjelaskan kondisi yang sudah disiapkan dengan NがVてあります',
        'membaca dan menulis kanji 利 室 開 閉',
    ],
)
