from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-186',
    series='Shizuoka · Tahap 9 · Danau Hamana',
    goals=[
        'menyatakan terlambat melakukan sesuatu sehingga melewatkan waktunya memakai V(ます)おくれる',
        'memperingatkan agar bertindak sebelum V terlanjur terjadi dengan Vてからではおそい',
        'mengenal kosakata perlintasan kereta, arah lalu lintas, dan rangkaian kereta api',
        'membaca dan menulis 5 kanji N2: 踏 駐 延 順 逆',
    ],
    warmup=[
        fill('どの季節であれ、水鳥がいます', 'であれ', lead='Lengkapi:', hint='apa pun'),
        fill('だれであれ、野鳥にはさわってはいけません', 'であれ', lead='Lengkapi:', hint='siapa pun'),
        fill('汽船のきっぷをかいそこないました', 'そこないました', lead='Lengkapi:', hint='gagal membeli'),
    ],
    vocab=[
        ('Kereta, rel, dan perlintasan', ['fumikiri', 'ressha', 'tekkyou', 'kyuukou', 'chuusharyou', 'enchou']),
        ('Langkah, urutan, dan arah', ['fumidasu', 'junchou', 'juni', 'gyaku', 'gyakusou', 'gyakufuu', 'gyakuhoukou']),
    ],
    trace=['fumikiri', 'junchou'],
    spell=['gyakusou', 'kyuukou'],
    patterns=[
        Pattern(
            'okureru',
            'V(ます)おくれる: terlambat / ketinggalan melakukan V',
            'V(akar ます) + おくれる / おくれました',
            examples=['踏切でまって、電車にのりおくれました', '次の駅でおりおくれました'],
            body='Pola *Vおくれる* menempel pada akar *ます* kata kerja untuk menyatakan kamu *terlambat bertindak* sehingga melewatkan waktunya (*のりおくれました* = ketinggalan naik; *おりおくれました* = terlambat turun di stasiun).',
            tips=[
                'Perhatikan partikelnya: tetap gunakan に saat ketinggalan kendaraan (電車にのりおくれました, 次の駅でおりおくれました).',
                'Untuk menekankan rasa sesal, tambahkan てしまいました (バスにのりおくれてしまいました).',
            ],
            exercise=[
                fill('踏切でまって、電車にのりおくれました', 'おくれました', hint='terlambat / ketinggalan'),
                order('次の駅でおりおくれました', ['次の', '駅で', 'おりおくれました']),
                write('Tulis: "Saya terlambat turun di stasiun berikutnya."', '次の駅でおりおくれました'),
            ],
        ),
        Pattern(
            'te-kara-dewa-osoi',
            'Vてからではおそい: sudah terlambat kalau V terjadi',
            'V(bentuk て) + からではおそい(です)',
            examples=['大きい事故がおきてからではおそいです', 'この列車がでてからではおそいです'],
            body='Pola *Vてからではおそい* memberi peringatan agar segera bertindak *sebelum* hal buruk atau peristiwa penting *V* terlanjur terjadi ("sudah terlambat kalau kecelakaan besar terjadi"). Sangat umum dipakai dalam imbauan keselamatan dan jadwal.',
            tips=[
                'Secara harfiah berarti "kalau baru setelah V, sudah terlambat", sehingga secara tersirat mengajak lawan bicara bertindak sekarang juga.',
                'Biasanya diakhiri おそいです (sopan) atau おそい (biasa); kata kerja di depan selalu berbentuk て (おきて, 逆走して, でて).',
            ],
            exercise=[
                fill('大きい事故がおきてからではおそいです', 'からではおそい', hint='terlambat jika sudah'),
                order('この列車がでてからではおそいです', ['この列車が', 'でてからでは', 'おそいです']),
                write('Tulis: "Sudah terlambat kalau kereta ini berangkat."', 'この列車がでてからではおそいです'),
            ],
        ),
    ],
    kanji_words={
        '踏': [('踏切', 'ふみきり', 'perlintasan kereta')],
        '駐': [('駐車料', 'ちゅうしゃりょう', 'biaya parkir')],
        '延': [('延長', 'えんちょう', 'perpanjangan')],
        '順': [('順調', 'じゅんちょう', 'lancar, mulus')],
        '逆': [('逆', 'ぎゃく', 'terbalik, kebalikan')],
    },
    dialog={
        'title': 'Bergegas mengejar kereta Oigawa',
        'intro': 'Di dekat perlintasan kereta api, Rina dan Tanaka saling mengingatkan jadwal keberangkatan rangkaian kereta dan keselamatan di jalan.',
        'lines': [
            ('Rina', '踏切でまって、電車にのりおくれました'),
            ('Tanaka', 'この列車がでてからではおそいです'),
            ('Rina', '次の駅でおりおくれました'),
            ('Tanaka', '大きい事故がおきてからではおそいです'),
            ('Rina', '車が逆走してからではおそいです'),
        ],
        'questions': [
            ask('Mengapa Rina ketinggalan kereta?', 'Karena menunggu di perlintasan kereta (踏切でまって、電車にのりおくれました).'),
            ask('Peringatan apa yang diucapkan Tanaka terkait kecelakaan?', 'Sudah terlambat kalau kecelakaan besar terlanjur terjadi (大きい事故がおきてからではおそいです).'),
        ],
    },
    culture=[
        (
            'Jalur Kereta Oigawa dan jembatan besi',
            'Oigawa Railway yang melintasi pedalaman Shizuoka terkenal karena melestarikan lokomotif uap asli serta kereta lokal bersejarah. Relnya menyusuri lembah kebun teh dan melintasi jembatan besi (*tekkyou*) panjang di atas sungai.',
        ),
        (
            'Aturan berhenti sejenak di perlintasan kereta',
            'Di Jepang, setiap pengemudi mobil wajib berhenti penuh sebelum melintasi perlintasan kereta (*fumikiri*) untuk memastikan aman dari dua arah, bahkan saat palang terbuka. Ketepatan waktu kereta membuat disiplin lalu lintas amat dijaga.',
        ),
    ],
    final=[
        read('バスにのりおくれてしまいました'),
        read('車が逆走してからではおそいです'),
        write('Tulis: "Sudah terlambat kalau kecelakaan besar terjadi."', '大きい事故がおきてからではおそいです'),
        kanji_write(('ふみきり', '踏切'), ('ちゅうしゃりょう', '駐車料'), ('えんちょう', '延長'), ('じゅんちょう', '順調'), ('ぎゃく', '逆')),
    ],
    can=[
        'menyatakan terlambat melakukan sesuatu memakai V(ます)おくれる',
        'memperingatkan agar bertindak sebelum terlambat dengan Vてからではおそい',
        'membaca dan menulis kanji 踏 駐 延 順 逆',
    ],
)
