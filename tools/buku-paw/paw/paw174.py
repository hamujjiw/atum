from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-174',
    series='Shizuoka · Tahap 3 · Shiraito & Sunpu',
    goals=[
        'menyatakan kegiatan di bawah bimbingan atau pengaruh seseorang memakai Nのもとで',
        'menerangkan peran atau kedudukan suatu kata benda dengan NとしてのN',
        'mengenal kosakata arsitektur kastil, situs sejarah, dan kota persinggahan kuno',
        'membaca dan menulis 5 kanji N2: 堀 瓦 柱 軒 扉',
    ],
    warmup=[
        fill('滝に着くやいなや、雨がふりだしました', 'やいなや', lead='Lengkapi:', hint='begitu tiba'),
        fill('春が来るやいなや、雪解けがはじまりました', 'やいなや', lead='Lengkapi:', hint='begitu tiba'),
        fill('町をあげて祭りをひらきます', 'をあげて', lead='Lengkapi:', hint='seluruh ... bersama'),
    ],
    vocab=[
        ('Bangunan dan bagian kastil', ['hashira', 'noki', 'tobira', 'joumon', 'sotobori', 'shirakabe']),
        ('Sejarah dan jalan raya kuno', ['joukamachi', 'jouseki', 'fukugen', 'shiseki', 'shukuba', 'kaidou', 'touji']),
    ],
    trace=['joukamachi', 'shirakabe'],
    spell=['hashira', 'tobira'],
    patterns=[
        Pattern(
            'moto-de',
            'Nのもとで: di bawah bimbingan atau pengaruh N',
            'N(orang / tokoh / kondisi) + のもとで',
            examples=['藩主のもとで城下町がひろがりました', '先生のもとでじょうせきの歴史をまなびます'],
            body='Pola *Nのもとで* menunjukkan bahwa suatu kegiatan, pembelajaran, atau zaman berlangsung *di bawah* bimbingan, pengaruh, atau kekuasaan *N* (*先生のもとで* = di bawah bimbingan guru). Nuansanya lebih rapi daripada sekadar menyebut "bersama".',
            tips=[
                'Pakai のもとで saat ada hubungan pembimbing-murid, pemimpin-rakyat, atau aturan/kondisi tertentu.',
                'Untuk menerangkan kata benda sejarah atau zaman, pola ini sangat lazim dipasangkan dengan nama tokoh seperti とくがわのもとで.',
            ],
            exercise=[
                fill('藩主のもとで城下町がひろがりました', 'のもとで', hint='di bawah'),
                order('先生のもとでじょうせきの歴史をまなびます', ['先生のもとで', 'じょうせきの', '歴史を', 'まなびます']),
                write('Tulis: "Di bawah guru, saya belajar sejarah bekas kastil."', '先生のもとでじょうせきの歴史をまなびます'),
            ],
        ),
        Pattern(
            'to-shite-no',
            'NとしてのN: sebagai (menerangkan kata benda)',
            'N(peran / status) + としての + N',
            examples=['すんぷはしせきとしてのかちがあります', 'すんぷは宿場としての歴史があります'],
            body='Saat *として* ("sebagai") perlu menerangkan kata benda di belakangnya, tambahkan *の* menjadi *としての* (*しせきとしてのかち* = nilai sebagai situs bersejarah). Pola ini merangkum peran, fungsi, atau kedudukan suatu tempat maupun orang.',
            tips=[
                'Bedakan として (diikuti kata kerja) dengan としての (diikuti kata benda seperti かち atau 歴史).',
                'Pola ini membantu kamu menulis kalimat ringkas dan padat makna tanpa perlu memotongnya menjadi dua kalimat terpisah.',
            ],
            exercise=[
                fill('すんぷはしせきとしてのかちがあります', 'としての', hint='sebagai'),
                order('すんぷは宿場としての歴史があります', ['すんぷは', '宿場としての', '歴史が', 'あります']),
                write('Tulis: "Sunpu punya sejarah sebagai kota persinggahan."', 'すんぷは宿場としての歴史があります'),
            ],
        ),
    ],
    kanji_words={
        '堀': [('堀', 'ほり', 'parit kastil')],
        '瓦': [('瓦', 'かわら', 'genteng')],
        '柱': [('柱', 'はしら', 'tiang, pilar')],
        '軒': [('軒', 'のき', 'emperan atap')],
        '扉': [('扉', 'とびら', 'daun pintu, gerbang')],
    },
    dialog={
        'title': 'Menyusuri bekas Kastil Sunpu',
        'intro': 'Sambil berkeliling Taman Kastil Sunpu yang dikelilingi parit dan gerbang kayu rekonstruksi, Tanaka bercerita tentang peran penting Sunpu pada zaman Edo.',
        'lines': [
            ('Tanaka', '藩主のもとで城下町がひろがりました'),
            ('Rina', 'とくがわのもとで平和な時代がつづきました'),
            ('Tanaka', 'すんぷは宿場としての歴史があります'),
            ('Rina', 'すんぷはしせきとしてのかちがあります'),
            ('Tanaka', 'かいどうは古い道としてのかちがあります'),
        ],
        'questions': [
            ask('Apa yang berkembang di bawah penguasa klan menurut Tanaka?', 'Kota kastil meluas di bawah penguasa klan (藩主のもとで城下町がひろがりました).'),
            ask('Apa nilai penting Sunpu menurut Rina?', 'Sunpu memiliki nilai sebagai situs bersejarah (すんぷはしせきとしてのかちがあります).'),
        ],
    },
    culture=[
        (
            'Kastil Sunpu dan Tokugawa Ieyasu',
            'Kastil Sunpu adalah kediaman masa purnatugas Tokugawa Ieyasu, pendiri Keshogunan Edo. Kini beberapa gerbang, menara jaga (*yagura*), dan dinding putihnya telah direkonstruksi dengan teknik pertukangan kayu tradisional.',
        ),
        (
            'Fuchu-juku di jalur kuno Tokaido',
            'Kota Shizuoka dulu dikenal sebagai *Fuchu-juku*, kota persinggahan (*shukuba*) ke-19 dari 53 pos di sepanjang jalan raya Tokaido yang menghubungkan Edo dan Kyoto. Jejak kota kastilnya masih terasa di tata jalan pusat kota.',
        ),
    ],
    final=[
        read('とくがわのもとで平和な時代がつづきました'),
        read('かいどうは古い道としてのかちがあります'),
        write('Tulis: "Di bawah penguasa klan, kota kastil meluas."', '藩主のもとで城下町がひろがりました'),
        kanji_write(('ほり', '堀'), ('かわら', '瓦'), ('はしら', '柱'), ('のき', '軒'), ('とびら', '扉')),
    ],
    can=[
        'menyatakan kegiatan di bawah bimbingan atau pengaruh memakai Nのもとで',
        'menerangkan peran atau status kata benda dengan NとしてのN',
        'membaca dan menulis kanji 堀 瓦 柱 軒 扉',
    ],
)
