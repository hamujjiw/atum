from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-173',
    series='Shizuoka · Tahap 3 · Shiraito & Sunpu',
    goals=[
        'menyatakan peristiwa yang terjadi seketika begitu V berlangsung dengan V(kamus)やいなや',
        'mengungkapkan kerja sama seluruh kota atau wilayah memakai Nをあげて',
        'mengenal kosakata lembah Shiraito, sumber air, dan bagian utama kastil Sunpu',
        'membaca dan menulis 5 kanji N2: 沢 滴 沈 殿 藩',
    ],
    warmup=[
        fill('おおいがわの清流は絵であるかのようにきれいです', 'かのように', lead='Lengkapi:', hint='seakan-akan'),
        fill('雲がでたかとおもうと、沢に雨がふりました', 'かとおもうと', lead='Lengkapi:', hint='baru saja ... langsung'),
        fill('風がふいたかとおもうと、つり橋がゆれました', 'かとおもうと', lead='Lengkapi:', hint='baru saja ... langsung'),
    ],
    vocab=[
        ('Lembah dan sumber air', ['keikoku', 'suigen', 'yukidoke', 'shibuki', 'kawazoi', 'toumei']),
        ('Warisan kastil Sunpu', ['sunpu', 'tokugawa', 'goten', 'hanshu', 'hori', 'kawara-tile', 'ishigaki']),
    ],
    trace=['yukidoke', 'ishigaki'],
    spell=['hanshu', 'toumei'],
    patterns=[
        Pattern(
            'ya-ina-ya',
            'V(kamus)やいなや: begitu V, seketika ...',
            'V(kamus) + やいなや + peristiwa segera',
            examples=['けいこくに着くやいなや、しぶきがみえました', '春が来るやいなや、雪解けがはじまりました'],
            body='Pola *Vやいなや* menggambarkan dua peristiwa yang berlangsung *hampir tanpa jeda* ("begitu tiba, percikan air langsung terlihat"). Gaya bahasanya agak tertulis dan dipakai untuk fakta nyata yang terjadi seketika, bukan ajakan atau perintah.',
            tips=[
                'Berbeda dari Vたかとおもうと yang memakai bentuk た, やいなや menempel langsung pada bentuk kamus kata kerja (着くやいなや, 来るやいなや).',
                'Jangan akhiri kalimat やいなや dengan permintaan, larangan, atau niat; tutuplah dengan kejadian nyata yang sudah atau segera terlihat.',
            ],
            exercise=[
                fill('けいこくに着くやいなや、しぶきがみえました', 'やいなや', hint='begitu / seketika'),
                order('春が来るやいなや、雪解けがはじまりました', ['春が来る', 'やいなや、', '雪解けが', 'はじまりました']),
                write('Tulis: "Begitu musim semi tiba, salju mulai mencair."', '春が来るやいなや、雪解けがはじまりました'),
            ],
        ),
        Pattern(
            'wo-agete',
            'Nをあげて: seluruh N bersatu bersama',
            'N(kota / wilayah / organisasi) + をあげて',
            examples=['町をあげて祭りをひらきます', '静岡は町をあげて城をまもります'],
            body='Pola *Nをあげて* berarti seluruh anggota *N* mengerahkan tenaga bersama-sama untuk satu kegiatan besar (*町をあげて* = seluruh kota bersama-sama). Kata benda *N* harus berupa wadah kolektif seperti kota, wilayah, sekolah, atau negara.',
            tips=[
                'N tidak boleh berupa benda mati tunggal atau satu orang; gunakan kata benda kelompok seperti 町 atau ちいき.',
                'Cocok untuk suasana meriah, pelestarian budaya, atau kampanye besar yang melibatkan seluruh warga.',
            ],
            exercise=[
                fill('町をあげて祭りをひらきます', 'をあげて', hint='seluruh ... bersama'),
                order('静岡は町をあげて城をまもります', ['静岡は', '町をあげて', '城を', 'まもります']),
                write('Tulis: "Shizuoka menjaga kastil bersama seluruh kota."', '静岡は町をあげて城をまもります'),
            ],
        ),
    ],
    kanji_words={
        '沢': [('沢', 'さわ', 'sungai lembah')],
        '滴': [('滴', 'しずく', 'tetesan air')],
        '沈': [('沈む', 'しずむ', 'tenggelam, terbenam')],
        '殿': [('御殿', 'ごてん', 'balai istana')],
        '藩': [('藩主', 'はんしゅ', 'penguasa klan')],
    },
    dialog={
        'title': 'Dari Air Terjun Shiraito menuju Sunpu',
        'intro': 'Rina dan Tanaka singgah di Air Terjun Shiraito di Fujinomiya sebelum melanjutkan perjalanan menuju pusat kota Shizuoka yang menjaga kawasan kastilnya.',
        'lines': [
            ('Rina', 'けいこくに着くやいなや、しぶきがみえました'),
            ('Tanaka', '滝に着くやいなや、雨がふりだしました'),
            ('Rina', '春が来るやいなや、雪解けがはじまりました'),
            ('Tanaka', '静岡は町をあげて城をまもります'),
            ('Rina', 'ちいきをあげて堀といしがきをまもります'),
        ],
        'questions': [
            ask('Apa yang langsung terjadi begitu tiba di air terjun menurut Tanaka?', 'Hujan langsung mulai turun (滝に着くやいなや、雨がふりだしました).'),
            ask('Apa yang dijaga bersama oleh seluruh wilayah menurut Rina?', 'Parit dan dinding batu kastil (ちいきをあげて堀といしがきをまもります).'),
        ],
    },
    culture=[
        (
            'Air Terjun Shiraito, benang putih dari Fuji',
            'Nama *Shiraito* berarti "benang putih". Ratusan aliran air dingin yang merembes dari tebing melengkung selebar sekitar 150 meter ini berasal dari lelehan salju Gunung Fuji yang tersaring lapisan batuan selama bertahun-tahun.',
        ),
        (
            'Merawat warisan sejarah di jantung Shizuoka',
            'Warga Shizuoka aktif melestarikan parit (*hori*) dan dinding batu (*ishigaki*) peninggalan kawasan Kastil Sunpu. Selain menjadi taman kota, tempat ini kerap dipakai untuk festival sejarah dan upacara budaya tahunan.',
        ),
    ],
    final=[
        read('滝に着くやいなや、雨がふりだしました'),
        read('ちいきをあげて堀といしがきをまもります'),
        write('Tulis: "Seluruh kota bersama-sama menggelar festival."', '町をあげて祭りをひらきます'),
        kanji_write(('さわ', '沢'), ('しずく', '滴'), ('しずむ', '沈む'), ('ごてん', '御殿'), ('はんしゅ', '藩主')),
    ],
    can=[
        'menyatakan peristiwa yang terjadi seketika dengan V(kamus)やいなや',
        'mengungkapkan kerja sama seluruh kota atau wilayah memakai Nをあげて',
        'membaca dan menulis kanji 沢 滴 沈 殿 藩',
    ],
)
