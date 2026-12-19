from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-248',
    series='Sendai · Tahap 4 · Musim Tohoku',
    goals=[
        'menyatakan pelaku yang sama seketika melakukan aksi berikutnya memakai V(kamus)なり',
        'mengungkapkan tindakan atau penilaian yang berpegang pada fakta/aturan memakai Nにそくして',
        'mengenal kosakata angin musim, malam festival, serta perlengkapan samurai klasik',
        'membaca dan menulis 5 kanji N2: 宵 陰 瞬 刀 弓',
    ],
    warmup=[
        fill('窓をあけたかあけないかのうちに、霜がみえました', 'かあけないかのうちに', lead='Lengkapi:', hint='belum sempat penuh'),
        fill('太陽がでたかでないかのうちに、霜がとけました', 'かでないかのうちに', lead='Lengkapi:', hint='baru saja'),
        fill('雪はふったそばから、太陽の光でとけます', 'そばから', lead='Lengkapi:', hint='baru saja ... langsung'),
    ],
    vocab=[
        ('Musim dan malam', ['seireki', 'mabataki', 'haruarashi', 'kogarashi', 'yamakage', 'yoimatsuri']),
        ('Senjata dan pasukan', ['katana', 'yumi', 'ya-arrow', 'hata', 'shutsujin', 'heishi']),
    ],
    trace=['seireki', 'katana'],
    spell=['hata', 'heishi'],
    patterns=[
        Pattern(
            'nari-sugu',
            'V(kamus)なり: begitu V, seketika langsung ...',
            'V1(kamus) + なり、 + V2(lampau) — subjek sama',
            examples=['友達は家に帰るなり、暖炉のまえにすわりました', '子供は窓を開けるなり、寒さですぐにしめました'],
            body='Pola *なり* menunjukkan *pelaku yang sama* melakukan aksi kedua *seketika itu juga* tepat sesudah aksi pertama, biasanya karena dorongan spontan atau terasa sedikit mengejutkan bagi pengamat. Kalimatnya hampir selalu berbentuk lampau.',
            tips=[
                'Hubungkan なり ke bentuk kamus (帰るなり, 開けるなり), bukan bentuk lampau.',
                'Subjek V1 dan V2 wajib sama, dan pola ini biasanya dipakai untuk menceritakan perilaku orang lain (友達, 子供).',
            ],
            exercise=[
                fill('友達は家に帰るなり、暖炉のまえにすわりました', 'なり', hint='begitu ... langsung'),
                order('子供は窓を開けるなり、寒さですぐにしめました', ['子供は', '窓を開けるなり、', '寒さで', 'すぐにしめました']),
                write('Tulis: "Begitu buka jendela, anak itu langsung menutupnya."', '子供は窓を開けるなり、寒さですぐにしめました'),
            ],
        ),
        Pattern(
            'ni-sokushite',
            'Nにそくして: berpegang / berdasarkan N',
            'N (fakta / catatan / aturan) + にそくして + tindakan',
            examples=['歴史のじじつにそくして、刀の展示をひらきます', '古い記録にそくして、出陣の旗をつくりました'],
            body='Pola *にそくして* berarti *"sesuai dengan"* atau *"berpegang erat pada N"* tanpa menyimpang dari fakta, catatan lama, kenyataan, atau aturan yang berlaku. Gaya bahasanya resmi, sering muncul dalam penjelasan museum, berita, dan laporan.',
            tips=[
                'N di depannya berupa acuan objektif seperti じじつ ("fakta"), 記録 ("catatan"), atau きそく ("aturan").',
                'Pola ini menekankan kesetiaan pada sumber acuan agar tidak mengarang atau melenceng dari kenyataan.',
            ],
            exercise=[
                fill('歴史のじじつにそくして、刀の展示をひらきます', 'にそくして', hint='berdasarkan'),
                order('古い記録にそくして、出陣の旗をつくりました', ['古い記録', 'にそくして、', '出陣の旗を', 'つくりました']),
                write('Tulis: "Berdasarkan catatan lama, panji pasukan dibuat ulang."', '古い記録にそくして、出陣の旗をつくりました'),
            ],
        ),
    ],
    kanji_words={
        '宵': [('宵空', 'よいぞら', 'langit senja awal malam')],
        '陰': [('日陰', 'ひかげ', 'tempat teduh, bayangan')],
        '瞬': [('瞬間', 'しゅんかん', 'momen, sekejap')],
        '刀': [('刀', 'かたな', 'pedang Jepang')],
        '弓': [('弓', 'ゆみ', 'busur panah')],
    },
    dialog={
        'title': 'Malam festival dan pameran sejarah',
        'intro': 'Sambil bersiap mengunjungi pameran sejarah di Sendai dan malam menjelang festival, Rina dan Tanaka bercerita tentang teman mereka serta ketelitian tim museum.',
        'lines': [
            ('Rina', '友達は家に帰るなり、暖炉のまえにすわりました'),
            ('Tanaka', 'かぞくは駅に着くなり、宵祭りの写真をとりました'),
            ('Rina', '歴史のじじつにそくして、刀の展示をひらきます'),
            ('Tanaka', '古い記録にそくして、出陣の旗をつくりました'),
            ('Rina', 'きそくにそくして、弓と矢のれんしゅうをします'),
        ],
        'questions': [
            ask('Apa yang langsung dilakukan keluarga begitu tiba di stasiun?', 'Mereka langsung memotret suasana malam menjelang festival (かぞくは駅に着くなり、宵祭りの写真をとりました).'),
            ask('Dengan dasar apa panji pasukan dibuat ulang?', 'Berdasarkan catatan lama (古い記録にそくして、出陣の旗をつくりました).'),
        ],
    },
    culture=[
        (
            'Yoimatsuri, hangatnya malam pra-festival',
            'Sebelum puncak perayaan dimulai, banyak kota di Jepang menggelar *yoimatsuri* pada malam sebelumnya. Di Sendai, malam 5 Agustus menjelang Tanabata dimeriahkan pertunjukan kembang api besar di sekitar taman Nishi Koen.',
        ),
        (
            'Seni pedang dan panahan di museum Sendai',
            'Di Sendai City Museum, pengunjung dapat mempelajari koleksi baju zirah, panji, busur panah, dan *katana* peninggalan klan Date. Setiap reproduksi pameran disusun cermat mengikuti catatan sejarah zaman Edo agar tetap akurat.',
        ),
    ],
    final=[
        read('友達は家に帰るなり、暖炉のまえにすわりました'),
        read('歴史のじじつにそくして、刀の展示をひらきます'),
        write('Tulis: "Sesuai dengan aturan, kami berlatih busur dan panah."', 'きそくにそくして、弓と矢のれんしゅうをします'),
        kanji_write(('よいぞら', '宵空'), ('ひかげ', '日陰'), ('しゅんかん', '瞬間'), ('かたな', '刀'), ('ゆみ', '弓')),
    ],
    can=[
        'menyatakan aksi kedua yang langsung dilakukan pelaku sama memakai V(kamus)なり',
        'mengungkapkan tindakan yang berpegang pada fakta atau aturan memakai Nにそくして',
        'membaca dan menulis kanji 宵 陰 瞬 刀 弓',
    ],
)
