from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-224',
    series='Tokyo · Tahap 4 · Marunouchi',
    goals=[
        'meluruskan kesimpulan ("hanya karena ..., bukan berarti ...") memakai 〜ことにはならない',
        'menyatakan sikap atau pandangan dari posisi tertentu memakai Nとしては',
        'mengenal kosakata Balai Kota Tokyo, pemerintahan, dan perekrutan SDM',
        'membaca dan menulis 5 kanji N2: 略 裁 庁 採 択',
    ],
    warmup=[
        fill('ルールのうえでは、兼任は問題がありません', 'のうえでは', lead='Lengkapi:', hint='menurut aturan'),
        fill('兼任を決めたうえは、精一杯働きます', 'うえは', lead='Lengkapi:', hint='karena sudah'),
        fill('昇進したうえは、責任をもってがんばります', 'うえは', lead='Lengkapi:', hint='karena sudah'),
    ],
    vocab=[
        ('Pemerintahan dan Balai Kota', ['saiketsu', 'tochou', 'shinjuku', 'gyousei', 'shingi', 'gikai', 'chiji']),
        ('Perekrutan dan SDM', ['saiyou', 'sentaku-choice', 'shorui', 'jinjibu', 'jinji', 'oubo']),
    ],
    trace=['chiji', 'jinji'],
    spell=['oubo', 'gikai'],
    patterns=[
        Pattern(
            'koto-ni-wa-naranai',
            '〜ことにはならない: bukan berarti ...',
            'V・いA(biasa) / なA(な) + ことにはならない',
            examples=['方針を決めただけでは、問題が終わったことにはなりません', '昇進しただけでは、せいこうしたことにはなりません'],
            body='Pola *〜ことにはならない* menyangkal kesimpulan logis yang terlalu cepat. Kamu memakainya untuk menegaskan bahwa satu syarat atau tindakan belum cukup untuk langsung dianggap hasil akhir.',
            tips=[
                'Sangat sering berpasangan dengan だけでは di bagian depan ("hanya dengan ..., belum berarti ...").',
                'Perhatikan kata kerja sebelum ことにはなりません sering berbentuk lampau た untuk menandai hasil yang disangkal.',
            ],
            exercise=[
                fill('方針を決めただけでは、問題が終わったことにはなりません', 'ことにはなりません', hint='bukan berarti'),
                order('昇進しただけでは、せいこうしたことにはなりません', ['昇進しただけでは、', 'せいこうした', 'ことには', 'なりません']),
                write('Tulis: "Hanya karena naik jabatan, bukan berarti sudah sukses."', '昇進しただけでは、せいこうしたことにはなりません'),
            ],
        ),
        Pattern(
            'to-shite-wa',
            'Nとしては: sebagai / dari posisi N',
            'N + としては + pendapat, sikap, atau harapan',
            examples=['私としては、この選択がいちばん良いと思います', '人事部としては、採用のルールを守るべきです'],
            body='Pola *Nとしては* menyatakan penilaian, harapan, atau sikap resmi yang dilihat dari peran, jabatan, atau posisi N. Polanya bisa dipakai untuk diri sendiri (私としては) maupun lembaga (会社としては, 人事部としては).',
            tips=[
                'Berbeda dari *toshite* ("berperan sebagai"), tambahan は menandai batas sudut pandang yang bisa berbeda dari pihak lain.',
                'Sering diikuti ungkapan pendapat seperti と思います, べきです, atau 欲しいです di akhir kalimat.',
            ],
            exercise=[
                fill('私としては、この選択がいちばん良いと思います', 'としては', hint='dari posisi saya'),
                order('人事部としては、採用のルールを守るべきです', ['人事部としては、', '採用のルールを', '守るべきです']),
                write('Tulis: "Sebagai bagian SDM, kami seharusnya mematuhi aturan perekrutan."', '人事部としては、採用のルールを守るべきです'),
            ],
        ),
    ],
    kanji_words={
        '略': [('戦略', 'せんりゃく', 'strategi')],
        '裁': [('裁決', 'さいけつ', 'keputusan resmi')],
        '庁': [('都庁', 'とちょう', 'Balai Kota Tokyo')],
        '採': [('採用', 'さいよう', 'perekrutan')],
        '択': [('選択', 'せんたく', 'pilihan')],
    },
    dialog={
        'title': 'Membahas kebijakan dan perekrutan',
        'intro': 'Sambil makan siang dekat Balai Kota Tokyo di Shinjuku, Rina dan Tanaka mendiskusikan aturan perekrutan perusahaan serta arti kesuksesan karier.',
        'lines': [
            ('Tanaka', '昇進したうえは、責任をもってがんばります'),
            ('Rina', '昇進しただけでは、せいこうしたことにはなりません'),
            ('Tanaka', '都庁へ行っただけでは、行政を理解したことにはなりません'),
            ('Rina', '会社としては、専門の知識がある人が欲しいです'),
            ('Tanaka', '私としては、この選択がいちばん良いと思います'),
        ],
        'questions': [
            ask('Apa tanggapan Rina tentang kenaikan jabatan?', 'Hanya karena naik jabatan, bukan berarti sudah sukses (昇進しただけでは、せいこうしたことにはなりません).'),
            ask('Kandidat seperti apa yang diinginkan perusahaan menurut Rina?', 'Orang yang memiliki keahlian khusus (会社としては、専門の知識がある人が欲しいです).'),
        ],
    },
    culture=[
        (
            'Menara kembar 都庁 di Nishi-Shinjuku',
            'Gedung 都庁 (Balai Kota Tokyo) rancangan arsitek Kenzo Tange rampung pada 1991 dan menjadi ikon pencakar langit Shinjuku. Ruang observasi di lantai 45 terbuka gratis bagi umum, memperlihatkan panorama kota hingga Gunung Fuji.',
        ),
        (
            'Musim rekrutmen *shuukatsu* di Tokyo',
            'Setiap tahun, mahasiswa tingkat akhir di Jepang menjalani *shuukatsu* (kegiatan mencari kerja) dengan mengenakan setelan jas gelap rapi. Proses 採用 biasanya dimulai dari seleksi berkas dan wawancara berjenjang bersama 人事部.',
        ),
    ],
    final=[
        read('都庁へ行っただけでは、行政を理解したことにはなりません'),
        read('会社としては、専門の知識がある人が欲しいです'),
        write('Tulis: "Dari posisi saya, pilihan ini saya rasa yang terbaik."', '私としては、この選択がいちばん良いと思います'),
        kanji_write(('せんりゃく', '戦略'), ('さいけつ', '裁決'), ('とちょう', '都庁'), ('さいよう', '採用'), ('せんたく', '選択')),
    ],
    can=[
        'meluruskan kesimpulan tergesa-gesa memakai 〜ことにはならない',
        'menyatakan pendapat dari peran atau posisi tertentu memakai Nとしては',
        'membaca dan menulis kanji 略 裁 庁 採 択',
    ],
)
