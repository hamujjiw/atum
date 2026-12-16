from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-214',
    series='Yokohama · Tahap 11 · Media dan festival',
    goals=[
        'mengungkapkan perasaan yang sungguh luar biasa secara resmi memakai 〜かぎりだ',
        'membatasi pernyataan pada apa yang diketahui atau dilihat ("sejauh ...") dengan 〜かぎりでは',
        'mengenal kosakata festival, upacara, penghargaan, dan jamuan pesta',
        'membaca dan menulis 5 kanji N2: 祝 催 宴 拍 彩',
    ],
    warmup=[
        fill('横浜は貿易のきそをつくった町とされています', 'とされています', lead='Lengkapi:', hint='dianggap'),
        fill('記事が話題になったとみえて、読者が増えました', 'とみえて', lead='Lengkapi:', hint='tampaknya'),
        fill('宣伝がせいこうしたとみえて、店に人が多いです', 'とみえて', lead='Lengkapi:', hint='tampaknya'),
    ],
    vocab=[
        ('Upacara dan perayaan', ['iwau', 'kaisai', 'shikiten', 'gyouji', 'jushou', 'hyoushou', 'kangei']),
        ('Jamuan dan kemeriahan', ['enkai', 'kangeikai', 'kanpai', 'hakushu', 'seien', 'shikisai']),
    ],
    trace=['iwau', 'gyouji'],
    spell=['enkai', 'kanpai'],
    patterns=[
        Pattern(
            'kagiri-da',
            '〜かぎりだ: sungguh amat ... (resmi)',
            'いA / なAな + かぎりだ / かぎりです',
            examples=['祭りの開催がせいこうして、よろこばしいかぎりです', '受賞を皆で祝うことができて、うれしいかぎりです'],
            body='Pola *かぎりだ* mengikuti kata sifat perasaan untuk menyatakan emosi yang mencapai puncak atau luar biasa besar. Ungkapan ini terdengar hangat namun resmi, sering dipakai dalam pidato ucapan terima kasih dan selamat.',
            tips=[
                'Sering berpasangan dengan うれしいかぎりです, ありがたいかぎりです, dan よろこばしいかぎりです.',
                'Hanya dipakai untuk kata sifat perasaan (bahagia, syukur, sedih), bukan ukuran fisik seperti tinggi atau berat.',
            ],
            exercise=[
                fill('祭りの開催がせいこうして、よろこばしいかぎりです', 'かぎりです', hint='sungguh amat'),
                order('受賞を皆で祝うことができて、うれしいかぎりです', ['受賞を', '皆で祝うことができて、', 'うれしい', 'かぎりです']),
                write('Tulis: "Bisa rayakan penghargaan bersama, sungguh bahagia."', '受賞を皆で祝うことができて、うれしいかぎりです'),
            ],
        ),
        Pattern(
            'kagiri-dewa',
            '〜かぎりでは: sejauh yang saya tahu/lihat',
            'V(kamus/ている/た) / Nの + かぎりでは + informasi',
            examples=['見たかぎりでは、色彩がいちばんきれいでした', '聞いたかぎりでは、宴会には観光客も来ます'],
            body='Gunakan *かぎりでは* untuk memberi batas sopan bahwa pernyataanmu hanya berdasarkan informasi yang kamu ketahui, dengar, atau lihat sendiri. Cara ini menjaga agar ucapan tetap hati-hati dan akurat.',
            tips=[
                'Tiga bentuk yang paling sering dipakai adalah 知っているかぎりでは, 聞いたかぎりでは, dan 見たかぎりでは.',
                'Berbeda dari かぎりだ (puncak perasaan), かぎりでは membatasi ruang lingkup pengetahuan atau pengamatan.',
            ],
            exercise=[
                fill('見たかぎりでは、色彩がいちばんきれいでした', 'かぎりでは', hint='sejauh'),
                order('聞いたかぎりでは、宴会には観光客も来ます', ['聞いた', 'かぎりでは、', '宴会には', '観光客も来ます']),
                write('Tulis: "Sejauh yang saya dengar, turis juga datang."', '聞いたかぎりでは、宴会には観光客も来ます'),
            ],
        ),
    ],
    kanji_words={
        '祝': [('祝う', 'いわう', 'merayakan')],
        '催': [('開催', 'かいさい', 'penyelenggaraan acara')],
        '宴': [('宴会', 'えんかい', 'jamuan pesta')],
        '拍': [('拍手', 'はくしゅ', 'tepuk tangan')],
        '彩': [('色彩', 'しきさい', 'tata warna')],
    },
    dialog={
        'title': 'Suksesnya Festival Pelabuhan Yokohama',
        'intro': 'Di tengah sorak penonton dan warna-warni lampion festival, Tanaka dan Rina merayakan keberhasilan acara serta penghargaan yang diterima tim mereka.',
        'lines': [
            ('Tanaka', '受賞を皆で祝うことができて、うれしいかぎりです'),
            ('Rina', '横浜のあたたかい歓迎は、心からありがたいかぎりです'),
            ('Tanaka', '祭りの開催がせいこうして、よろこばしいかぎりです'),
            ('Rina', '見たかぎりでは、色彩がいちばんきれいでした'),
            ('Tanaka', '聞いたかぎりでは、宴会には観光客も来ます'),
        ],
        'questions': [
            ask('Apa yang paling indah dari festival sejauh pengamatan Rina?', 'Tata warnanya (色彩がいちばんきれいでした).'),
            ask('Siapa yang kabarnya juga akan menghadiri jamuan pesta?', 'Para wisatawan (観光客も来ます).'),
        ],
    },
    culture=[
        (
            'Yokohama Kaikosai, festival pembukaan pelabuhan',
            'Setiap awal Juni, Yokohama merayakan hari jadi pembukaan pelabuhannya lewat Yokohama Kaikosai di Minato Mirai. Acaranya mencakup konser terbuka, parade, kegiatan bahari, dan pertunjukan cahaya megah.',
        ),
        (
            'Festival Imlek dan Minato Mirai Smart Festival',
            'Selain perayaan bulan Juni, 中華街 merayakan Tahun Baru Imlek dengan tarian barongsai yang meriah, sedangkan musim panas dihangatkan konser dan pesta kembang api ribuan tembakan di atas teluk Yokohama.',
        ),
    ],
    final=[
        read('横浜のあたたかい歓迎は、心からありがたいかぎりです'),
        read('私が知っているかぎりでは、祭りの開催はせいこうでした'),
        write('Tulis: "Sejauh yang saya dengar, turis juga datang."', '聞いたかぎりでは、宴会には観光客も来ます'),
        kanji_write(('いわう', '祝う'), ('かいさい', '開催'), ('えんかい', '宴会'), ('はくしゅ', '拍手'), ('しきさい', '色彩')),
    ],
    can=[
        'mengungkapkan perasaan yang luar biasa secara resmi memakai 〜かぎりだ',
        'membatasi pernyataan pada hal yang diketahui memakai 〜かぎりでは',
        'membaca dan menulis kanji 祝 催 宴 拍 彩',
    ],
)
