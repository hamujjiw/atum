from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-242',
    series='Sendai · Tahap 1 · Tiba di Sendai',
    goals=[
        'menyoroti contoh yang paling mencolok atau ekstrem memakai Nにいたっては',
        'menyatakan peristiwa yang menjadi titik awal perubahan memakai Nをきに',
        'mengenal kosakata geografi Miyagi, kebanggaan, serta pabrik sake dan bahan dapur',
        'membaca dan menulis 5 kanji N2: 創 製 誇 醸 酔',
    ],
    warmup=[
        fill('伝統というものは長い時間をかけてまもるものです', 'というものは', lead='Lengkapi:', hint='yang namanya'),
        fill('東北といえども、夏の昼は暑いです', 'といえども', lead='Lengkapi:', hint='meskipun'),
        fill('職人といえども、毎日のれんしゅうが大切です', 'といえども', lead='Lengkapi:', hint='sekalipun'),
    ],
    vocab=[
        ('Miyagi dan warisan', ['miyagi', 'aobayama', 'hirosegawa', 'souritsu', 'seihou', 'hokorashii']),
        ('Sake dan bahan', ['sakagura', 'jouzou', 'you-v', 'binzume', 'su-vinegar', 'kona', 'toubun']),
    ],
    trace=['miyagi', 'sakagura'],
    spell=['seihou', 'jouzou'],
    patterns=[
        Pattern(
            'ni-itatte-wa',
            'Nにいたっては: apalagi / sampai pada N',
            'Fakta umum + N + にいたっては + kondisi paling mencolok',
            examples=['仙台は寒いですが、青葉山にいたっては雪がのこります', 'すぎなみきは静かですが、朝にいたっては鳥の声だけです'],
            body='Pola *にいたっては* dipakai setelah menyebut kondisi umum untuk *menyoroti satu contoh paling ekstrem atau mencolok* ("... apalagi N ..."). Kamu memakainya agar pendengar langsung melihat betapa jauh tingkat keadaan tersebut.',
            tips=[
                'Selalu tempelkan にいたっては langsung pada kata benda (青葉山にいたっては, 朝にいたっては) tanpa partikel tambahan.',
                'Berbeda dari contoh netral, bagian sesudah にいたっては biasanya memuat keadaan yang jauh lebih menonjol atau mengejutkan.',
            ],
            exercise=[
                fill('仙台は寒いですが、青葉山にいたっては雪がのこります', 'にいたっては', hint='apalagi'),
                order('すぎなみきは静かですが、朝にいたっては鳥の声だけです', ['すぎなみきは', '静かですが、', '朝にいたっては', '鳥の声だけです']),
                write('Tulis: "Deret cedar tenang, apalagi pagi hanya suara burung."', 'すぎなみきは静かですが、朝にいたっては鳥の声だけです'),
            ],
        ),
        Pattern(
            'wo-ki-ni',
            'Nをきに: menjadikan N sebagai titik awal',
            'N (peristiwa / tonggak) + をきに + perubahan / langkah baru',
            examples=['仙台への引っ越しをきに、酒蔵をたずねました', '東北旅行をきに、お酒の醸造をまなびました'],
            body='Pola *をきに* menjadikan suatu peristiwa penting atau momen peralihan sebagai *kesempatan sekaligus titik awal* untuk berubah atau memulai hal baru. Kata benda di depannya biasanya berupa tonggak hidup seperti pindah, lulus, atau perjalanan.',
            tips=[
                'をきに lebih resmi dan terasa seperti keputusan besar dibanding sekadar menyebut waktu kejadian biasa.',
                'Sering berpasangan dengan kata benda momen seperti 引っ越し, 旅行, atau 卒業 untuk membuka kebiasaan baru.',
            ],
            exercise=[
                fill('仙台への引っ越しをきに、酒蔵をたずねました', 'をきに', hint='saat / berawal dari'),
                order('東北旅行をきに、お酒の醸造をまなびました', ['東北旅行', 'をきに、', 'お酒の醸造を', 'まなびました']),
                write('Tulis: "Saat wisata Tohoku, saya belajar pembuatan sake."', '東北旅行をきに、お酒の醸造をまなびました'),
            ],
        ),
    ],
    kanji_words={
        '創': [('創業', 'そうぎょう', 'pendirian usaha')],
        '製': [('製造', 'せいぞう', 'pembuatan, produksi')],
        '誇': [('誇る', 'ほこる', 'membanggakan')],
        '醸': [('醸造', 'じょうぞう', 'pembuatan sake, fermentasi')],
        '酔': [('酔う', 'よう', 'mabuk (alkohol)')],
    },
    dialog={
        'title': 'Menyusuri Gunung Aoba dan pabrik sake',
        'intro': 'Setelah beberapa hari tinggal di Sendai, Rina bercerita kepada Tanaka tentang hawa dingin di sekitar Gunung Aoba dan kunjungannya ke pabrik sake tradisional.',
        'lines': [
            ('Tanaka', '仙台は寒いですが、青葉山にいたっては雪がのこります'),
            ('Rina', '春といえども、仙台の朝は寒いです'),
            ('Tanaka', 'すぎなみきは静かですが、朝にいたっては鳥の声だけです'),
            ('Rina', '仙台への引っ越しをきに、酒蔵をたずねました'),
            ('Tanaka', 'みやぎの米はおいしいですが、この製法にいたっては特別です'),
        ],
        'questions': [
            ask('Bagaimana kondisi Gunung Aoba dan deretan cedar pada pagi hari?', 'Di Gunung Aoba masih tersisa salju, dan pada pagi hari di deretan cedar hanya terdengar suara burung.'),
            ask('Apa yang dilakukan Rina sejak pindah ke Sendai?', 'Rina mengunjungi pabrik sake tradisional (仙台への引っ越しをきに、酒蔵をたずねました).'),
        ],
    },
    culture=[
        (
            'Gunung Aoba dan Sungai Hirose',
            'Pusat kota Sendai dibingkai oleh dua bentang alam ikonik: bukit hijau Aobayama di sisi barat dan Sungai Hirose yang mengalir jernih di bawahnya. Keduanya dahulu dipilih sebagai benteng alami kastil Sendai.',
        ),
        (
            'Pabrik sake tua di Prefektur Miyagi',
            'Miyagi terkenal akan beras berkualitas dan air lelehan salju dari pegunungan Ou. Di berbagai *sakagura* bersejarah, perajin memanfaatkan suhu musim dingin Tohoku agar fermentasi berlangsung lambat dan beraroma halus.',
        ),
    ],
    final=[
        read('仙台は寒いですが、青葉山にいたっては雪がのこります'),
        read('仙台への引っ越しをきに、酒蔵をたずねました'),
        write('Tulis: "Sejak lulus, saya mulai bekerja di pabrik sake Miyagi."', '卒業をきに、みやぎで酒蔵の仕事をはじめました'),
        kanji_write(('そうぎょう', '創業'), ('せいぞう', '製造'), ('ほこる', '誇る'), ('じょうぞう', '醸造'), ('よう', '酔う')),
    ],
    can=[
        'menyoroti contoh paling ekstrem atau mencolok memakai Nにいたっては',
        'menyatakan tonggak awal suatu perubahan memakai Nをきに',
        'membaca dan menulis kanji 創 製 誇 醸 酔',
    ],
)
