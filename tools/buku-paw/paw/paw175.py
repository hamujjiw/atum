from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-175',
    series='Shizuoka · Tahap 4 · Shimizu & Kuliner',
    goals=[
        'menyatakan sesuatu tidak mungkin berjalan tanpa hal tertentu memakai Nをぬきにして',
        'mengungkapkan cakupan "tidak pandang A maupun B" dengan AといわずBといわず',
        'mengenal kosakata Pelabuhan Shimizu, ikan segar, dan hasil laut khas Suruga',
        'membaca dan menulis 5 kanji N2: 鮮 凍 揚 卸 旬',
    ],
    warmup=[
        fill('とくがわのもとで平和な時代がつづきました', 'のもとで', lead='Lengkapi:', hint='di bawah'),
        fill('すんぷは宿場としての歴史があります', 'としての', lead='Lengkapi:', hint='sebagai'),
        fill('かいどうは古い道としてのかちがあります', 'としての', lead='Lengkapi:', hint='sebagai'),
    ],
    vocab=[
        ('Pelabuhan dan pasar ikan', ['shimizu', 'gyokou', 'sengyo', 'mizuage', 'oroshiuri', 'shun']),
        ('Hasil laut dan olahan', ['maguro', 'katsuo', 'sakuraebi', 'shirasu', 'kaisen', 'shio', 'agemono']),
    ],
    trace=['sengyo', 'agemono'],
    spell=['mizuage', 'oroshiuri'],
    patterns=[
        Pattern(
            'wo-nuki-ni-shite',
            'Nをぬきにして(は): tanpa N, tidak mungkin ...',
            'N + をぬきにしては + bentuk sangkal / tidak mungkin',
            examples=['まぐろをぬきにしては清水はかたれません', '旬の魚をぬきにしては料理はつくれません'],
            body='Pola *Nをぬきにしては* menegaskan bahwa sesuatu *tidak bisa berjalan atau diceritakan* tanpa menyertakan *N* (*まぐろをぬきにしては* = tanpa ikan tuna). Di belakangnya hampir selalu diikuti bentuk sangkal seperti *かたれません* atau *つくれません*.',
            tips=[
                'Tanpa は, pola Nをぬきにして bisa berarti "mengesampingkan / melewati N". Saat ditambah は, maknanya menjadi syarat mutlak.',
                'Sering dipakai untuk memperkenalkan ciri khas kota, tokoh kunci, atau bahan utama yang tidak tergantikan.',
            ],
            exercise=[
                fill('まぐろをぬきにしては清水はかたれません', 'をぬきにしては', hint='tanpa ... (mutlak)'),
                order('旬の魚をぬきにしては料理はつくれません', ['旬の魚', 'をぬきにしては', '料理は', 'つくれません']),
                write('Tulis: "Tanpa ikan musiman, masakan tak bisa dibuat."', '旬の魚をぬきにしては料理はつくれません'),
            ],
        ),
        Pattern(
            'to-iwazu',
            'Nといわず: tidak pandang A maupun B',
            'N1 + といわず + N2 + といわず',
            examples=['朝といわず夜といわずぎょこうはうごきます', '夏といわず冬といわず海鮮が人気です'],
            body='Gunakan *といわず* secara berpasangan (*AといわずBといわず*) untuk menyatakan "tidak pandang A maupun B" atau "di mana saja / kapan saja tanpa terkecuali". Pasangan kata benda biasanya berlawanan, seperti *朝* dan *夜* atau *夏* dan *冬*.',
            tips=[
                'Pola ini menekankan kesibukan, kebiasaan, atau keadaan yang berlangsung terus tanpa mengenal batas waktu atau tempat.',
                'Bedakan dari も〜も: といわず memberi kesan intensitas lebih kuat dan menyeluruh dalam bahasa agak resmi.',
            ],
            exercise=[
                fill('朝といわず夜といわずぎょこうはうごきます', 'といわず', lead='Lengkapi:', hint='tak kenal (pertama)'),
                order('夏といわず冬といわず海鮮が人気です', ['夏といわず', '冬といわず', '海鮮が', '人気です']),
                write('Tulis: "Tak kenal panas atau dingin, hasil laut populer."', '夏といわず冬といわず海鮮が人気です'),
            ],
        ),
    ],
    kanji_words={
        '鮮': [('鮮魚', 'せんぎょ', 'ikan segar')],
        '凍': [('冷凍', 'れいとう', 'beku, pembekuan')],
        '揚': [('揚げ物', 'あげもの', 'gorengan')],
        '卸': [('卸売', 'おろしうり', 'penjualan grosir')],
        '旬': [('旬', 'しゅん', 'musim terbaik (bahan)')],
    },
    dialog={
        'title': 'Pagi ramai di Pelabuhan Shimizu',
        'intro': 'Di kawasan Pelabuhan Shimizu yang menghadap Teluk Suruga, Rina menyaksikan aktivitas kapal ikan dan lapak pasar yang sibuk bersama Tanaka.',
        'lines': [
            ('Tanaka', '朝といわず夜といわずぎょこうはうごきます'),
            ('Rina', '昼といわず夜といわず船が港につきます'),
            ('Tanaka', 'まぐろをぬきにしては清水はかたれません'),
            ('Rina', '鮮魚をぬきにしては市場はかたれません'),
            ('Tanaka', '夏といわず冬といわず海鮮が人気です'),
        ],
        'questions': [
            ask('Apa yang tidak bisa dipisahkan dari cerita tentang Shimizu?', 'Ikan tuna (まぐろをぬきにしては清水はかたれません).'),
            ask('Kapan kapal-kapal tiba di pelabuhan menurut Rina?', 'Tak kenal siang atau malam (昼といわず夜といわず船が港につきます).'),
        ],
    },
    culture=[
        (
            'Shimizu, pelabuhan tuna nomor satu di Jepang',
            'Pelabuhan Shimizu mencatat volume pendaratan ikan tuna beku (*reitou maguro*) tertinggi di Jepang. Di sekitar pelabuhan terdapat Kashi-no-Ichi, pasar ikan tempat kamu bisa mencicipi semangkuk *kaisendon* segar.',
        ),
        (
            'Sakuraebi dan shirasu khas Teluk Suruga',
            'Teluk Suruga adalah teluk terdalam di Jepang sehingga kaya biota laut. Selain tuna, daerah ini terkenal dengan *sakuraebi* (udang mungil merah muda) dan *shirasu* (ikan teri putih) yang nikmat disantap segar atau digoreng renyah.',
        ),
    ],
    final=[
        read('鮮魚をぬきにしては市場はかたれません'),
        read('昼といわず夜といわず船が港につきます'),
        write('Tulis: "Tanpa ikan tuna, Shimizu tak bisa diceritakan."', 'まぐろをぬきにしては清水はかたれません'),
        kanji_write(('せんぎょ', '鮮魚'), ('れいとう', '冷凍'), ('あげもの', '揚げ物'), ('おろしうり', '卸売'), ('しゅん', '旬')),
    ],
    can=[
        'menyatakan syarat mutlak memakai Nをぬきにして(は)',
        'mengungkapkan cakupan "tidak pandang A maupun B" dengan AといわずBといわず',
        'membaca dan menulis kanji 鮮 凍 揚 卸 旬',
    ],
)
