from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-181',
    series='Shizuoka · Tahap 7 · Onsen Atami',
    goals=[
        'menyatakan dua kegiatan yang diulang bergantian memakai VてはV',
        'menyebut beberapa hal atau perasaan yang bercampur aduk dengan 〜やら〜やら',
        'mengenal kosakata pemandian air panas Atami, onsen terbuka, dan perawatan kulit',
        'membaca dan menulis 5 kanji N2: 湯 浴 沸 暖 肌',
    ],
    warmup=[
        fill('良いにつけ悪いにつけ、かぞくにはなします', 'につけ', lead='Lengkapi:', hint='baik maupun (pertama)'),
        fill('冬ともなると、海辺は寒いです', 'ともなると', lead='Lengkapi:', hint='begitu masuk'),
        fill('冬ともなると、あらなみがつよくなります', 'ともなると', lead='Lengkapi:', hint='begitu masuk'),
    ],
    vocab=[
        ('Pemandian dan berendam onsen', ['atami', 'ashiyu', 'yubune', 'nyuuyoku', 'rotenburo', 'uchiyu', 'yokushitsu']),
        ('Air hangat dan sehabis mandi', ['yuagari', 'abiru', 'waku', 'wakasu', 'atatamaru', 'hada']),
    ],
    trace=['nyuuyoku', 'atatamaru'],
    spell=['ashiyu', 'wakasu'],
    patterns=[
        Pattern(
            'te-wa-te',
            'VてはV: berulang kali ... lalu ...',
            'V1(bentuk て) + は + V2 (berulang bergantian)',
            examples=['湯船にはいっては休みます', 'ろてんぶろにはいっては海を見ます'],
            body='Pola *V1てはV2* menggambarkan dua tindakan yang dilakukan *berulang-ulang secara bergantian* ("berendam lalu istirahat, berendam lagi lalu istirahat lagi"). Cocok untuk ritme santai, kebiasaan, atau pekerjaan yang terus berputar.',
            tips=[
                'Berbeda dari て biasa yang hanya menyebut satu urutan, tambahan は menegaskan pola pengulangan berkali-kali.',
                'Saat berendam di onsen, pola ini lazim dipakai bersama kata kerja santai seperti はいっては休みます atau はいっては海を見ます.',
            ],
            exercise=[
                fill('湯船にはいっては休みます', 'ては', hint='berulang lalu'),
                order('ろてんぶろにはいっては海を見ます', ['ろてんぶろに', 'はいっては', '海を', '見ます']),
                write('Tulis: "Saya berendam di onsen luar lalu menatap laut."', 'ろてんぶろにはいっては海を見ます'),
            ],
        ),
        Pattern(
            'yara-yara',
            '〜やら〜やら: ini, itu, dan macam-macam lainnya',
            'A + やら + B + やら + (で) + akibat / kesan',
            examples=['タオルやらゆかたやらでかばんがおもいです', 'うれしいやら悲しいやらでねられません'],
            body='Pola berpasangan *〜やら〜やら* menyebut beberapa benda, kegiatan, atau perasaan yang *bercampur aduk* sebagai contoh. Di belakangnya sering muncul partikel *で* untuk menyatakan akibatnya, seperti tas terasa berat, sibuk, atau sulit tidur.',
            tips=[
                'Berbeda dari や yang netral, やら〜やら membawa nuansa agak kewalahan, riuh, atau perasaan campur aduk.',
                'Bisa menempel langsung pada kata benda (タオルやらゆかたやら) maupun kata sifat い (うれしいやら悲しいやら).',
            ],
            exercise=[
                fill('タオルやらゆかたやらでかばんがおもいです', 'やら', lead='Lengkapi:', hint='dan lainnya (pertama)'),
                order('うれしいやら悲しいやらでねられません', ['うれしいやら', '悲しいやらで', 'ねられません']),
                write('Tulis: "Antara senang dan sedih, saya tak bisa tidur."', 'うれしいやら悲しいやらでねられません'),
            ],
        ),
    ],
    kanji_words={
        '湯': [('足湯', 'あしゆ', 'rendam kaki air panas')],
        '浴': [('入浴', 'にゅうよく', 'berendam, mandi')],
        '沸': [('沸く', 'わく', 'mendidih (air)')],
        '暖': [('暖まる', 'あたたまる', 'menjadi hangat')],
        '肌': [('肌', 'はだ', 'kulit')],
    },
    dialog={
        'title': 'Bersantai di penginapan onsen Atami',
        'intro': 'Setelah lelah berkeliling Izu, Rina dan Tanaka menginap di ryokan Atami yang terkenal dengan sumber air panasnya. Tas mereka penuh perlengkapan mandi.',
        'lines': [
            ('Rina', 'タオルやらゆかたやらでかばんがおもいです'),
            ('Tanaka', '湯船にはいっては休みます'),
            ('Rina', '入浴しては水を飲みます'),
            ('Tanaka', 'ろてんぶろにはいっては海を見ます'),
            ('Rina', 'うれしいやら悲しいやらでねられません'),
        ],
        'questions': [
            ask('Mengapa tas Rina terasa berat?', 'Karena penuh handuk, yukata, dan lainnya (タオルやらゆかたやらでかばんがおもいです).'),
            ask('Apa yang dilakukan Tanaka secara bergantian di onsen luar?', 'Ia berendam di onsen luar lalu menatap laut (ろてんぶろにはいっては海を見ます).'),
        ],
    },
    culture=[
        (
            'Atami, kota onsen bersejarah sejak zaman Edo',
            'Atami terletak di gerbang timur Semenanjung Izu dan memiliki ratusan sumber mata air panas yang kaya mineral garam. Konon Tokugawa Ieyasu sangat menyukainya hingga pernah mengirim air panas Atami ke Istana Edo.',
        ),
        (
            'Etika dan kebiasaan sehat saat berendam',
            'Sebelum masuk ke bak onsen (*yubune*), kamu wajib membilas tubuh di area pancuran dan tidak mencelupkan handuk ke dalam air. Mengatur jeda istirahat dan minum air di sela berendam membantu tubuh tetap nyaman.',
        ),
    ],
    final=[
        read('入浴しては水を飲みます'),
        read('そうじやらじゅんびやらで忙しいです'),
        write('Tulis: "Saya berulang kali berendam lalu istirahat."', '湯船にはいっては休みます'),
        kanji_write(('あしゆ', '足湯'), ('にゅうよく', '入浴'), ('わく', '沸く'), ('あたたまる', '暖まる'), ('はだ', '肌')),
    ],
    can=[
        'menyatakan dua kegiatan yang diulang bergantian memakai VてはV',
        'menyebut beberapa hal atau perasaan yang bercampur aduk dengan 〜やら〜やら',
        'membaca dan menulis kanji 湯 浴 沸 暖 肌',
    ],
)
