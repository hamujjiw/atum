from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-223',
    series='Tokyo · Tahap 4 · Marunouchi',
    goals=[
        'menyatakan hal yang berlaku menurut aturan atau di atas kertas memakai Nのうえでは',
        'menyatakan tekad kuat setelah memutuskan sesuatu memakai V(た)うえは',
        'mengenal kosakata perkantoran, jabatan, dan strategi usaha di Marunouchi',
        'membaca dan menulis 5 kanji N2: 執 専 兼 昇 針',
    ],
    warmup=[
        fill('お金がなくて、秋葉原へいこうにもいけません', 'いこうにもいけません', lead='Lengkapi:', hint='mau pergi pun tak bisa'),
        fill('私の設計は名匠の技術にはおよびません', 'にはおよびません', lead='Lengkapi:', hint='tak sebanding'),
        fill('試作の測定は心配するにはおよびません', 'にはおよびません', lead='Lengkapi:', hint='tidak perlu sampai'),
    ],
    vocab=[
        ('Peran dan organisasi kantor', ['shippitsu', 'senmon', 'kennin', 'marunouchi', 'unnei', 'soshiki']),
        ('Karier dan strategi usaha', ['shoushin', 'houshin', 'senryaku', 'jigyou', 'toushi', 'zaisei']),
    ],
    trace=['soshiki', 'jigyou'],
    spell=['senmon', 'toushi'],
    patterns=[
        Pattern(
            'ue-de-wa',
            'Nのうえでは: menurut / di atas kertas',
            'N + のうえでは + pernyataan atau kondisi resmi',
            examples=['資料のうえでは、この設計がいちばん良いです', 'ルールのうえでは、兼任は問題がありません'],
            body='Pola *Nのうえでは* membatasi pernyataan pada sudut pandang teori, dokumen, rencana, atau aturan ("di atas kertas" / "menurut ..."). Sering tersirat bahwa praktik di lapangan bisa saja berbeda dari dokumen.',
            tips=[
                'Hubungkan kata benda dengan partikel の lalu うえでは (計画のうえでは, 資料のうえでは, ルールのうえでは).',
                'Jangan tertukar dengan *ue de* ("setelah melakukan sesuatu"); tambahan は menandai batasan aspek atau sudut pandang.',
            ],
            exercise=[
                fill('資料のうえでは、この設計がいちばん良いです', 'のうえでは', hint='menurut dokumen'),
                order('ルールのうえでは、兼任は問題がありません', ['ルールの', 'うえでは、', '兼任は', '問題がありません']),
                write('Tulis: "Menurut aturan, rangkap jabatan tidak ada masalah."', 'ルールのうえでは、兼任は問題がありません'),
            ],
        ),
        Pattern(
            'ue-wa',
            'V(た)うえは: karena sudah ..., maka harus ...',
            'V(た) + うえは + tekad, kewajiban, atau niat',
            examples=['昇進したうえは、責任をもってがんばります', '兼任を決めたうえは、精一杯働きます'],
            body='Pola *V(た)うえは* mengungkapkan tekad tegas atau tanggung jawab setelah suatu keputusan diambil atau keadaan sudah terjadi. Karena tidak bisa mundur lagi, bagian belakang selalu berisi niat, usaha, atau keharusan.',
            tips=[
                'Bentuk yang paling umum sebelum うえは adalah kata kerja lampau V(た), seperti 昇進したうえは dan 決めたうえは.',
                'Hindari menaruh fakta biasa atau kejadian pasif di belakangnya; gunakan kalimat tekad seperti がんばります atau つもりです.',
            ],
            exercise=[
                fill('昇進したうえは、責任をもってがんばります', 'うえは', hint='karena sudah'),
                order('兼任を決めたうえは、精一杯働きます', ['兼任を', '決めたうえは、', '精一杯', '働きます']),
                write('Tulis: "Karena sudah memutuskan rangkap jabatan, saya bekerja sekuat tenaga."', '兼任を決めたうえは、精一杯働きます'),
            ],
        ),
    ],
    kanji_words={
        '執': [('執筆', 'しっぴつ', 'penulisan karya')],
        '専': [('専門', 'せんもん', 'bidang keahlian')],
        '兼': [('兼任', 'けんにん', 'rangkap jabatan')],
        '昇': [('昇進', 'しょうしん', 'kenaikan jabatan')],
        '針': [('方針', 'ほうしん', 'arah kebijakan')],
    },
    dialog={
        'title': 'Rapat proyek di distrik Marunouchi',
        'intro': 'Di ruang rapat sebuah gedung perkantoran di Marunouchi, Rina dan Tanaka memeriksa jadwal kerja terbaru serta peran baru setelah promosi tim.',
        'lines': [
            ('Rina', '計画のうえでは、まるのうちの仕事は明日終わります'),
            ('Tanaka', '資料のうえでは、この設計がいちばん良いです'),
            ('Rina', 'ルールのうえでは、兼任は問題がありません'),
            ('Tanaka', '昇進したうえは、責任をもってがんばります'),
            ('Rina', '新しい方針を決めたうえは、戦略をじっこうするつもりです'),
        ],
        'questions': [
            ask('Kapan pekerjaan Marunouchi selesai menurut rencana?', 'Menurut rencana, pekerjaan itu selesai besok (計画のうえでは、まるのうちの仕事は明日終わります).'),
            ask('Bagaimana tekad Tanaka setelah naik jabatan?', 'Ia akan berusaha dengan penuh tanggung jawab (昇進したうえは、責任をもってがんばります).'),
        ],
    },
    culture=[
        (
            'Kawasan bisnis Marunouchi di depan Stasiun Tokyo',
            'Distrik Marunouchi membentang antara bangunan bata merah Stasiun 東京 (1914) dan Istana Kekaisaran. Selain menjadi pusat bank dan kantor besar, jalan pohon *Naka-dori* ramai oleh kafe serta galeri seni di jam istirahat.',
        ),
        (
            'Prinsip kerja *hou-ren-sou* di kantor Jepang',
            'Di perkantoran Tokyo, karyawan baru dibiasakan menerapkan *hou-ren-sou*: melapor (*houkoku*), menghubungi (*renraku*), dan berkonsultasi (*soudan*). Kebiasaan ini menjaga 計画 dan 方針 tim besar tetap selaras.',
        ),
    ],
    final=[
        read('計画のうえでは、まるのうちの仕事は明日終わります'),
        read('新しい方針を決めたうえは、戦略をじっこうするつもりです'),
        write('Tulis: "Menurut dokumen, rancangan ini yang paling bagus."', '資料のうえでは、この設計がいちばん良いです'),
        kanji_write(('しっぴつ', '執筆'), ('せんもん', '専門'), ('けんにん', '兼任'), ('しょうしん', '昇進'), ('ほうしん', '方針')),
    ],
    can=[
        'menyatakan hal yang berlaku di atas kertas atau aturan memakai Nのうえでは',
        'menyatakan tekad kuat sesudah suatu keputusan memakai V(た)うえは',
        'membaca dan menulis kanji 執 専 兼 昇 針',
    ],
)
