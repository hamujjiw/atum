"""Paw 67 (Kota 4 Kobe · Tahap 8 · Dapur & Perpisahan Kobe): Sekalian, Gantian & Setiap Kali (〜かわりに / 〜たびに / 〜ついでに).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-67 ← k4-u15):
- 3 pola tata bahasa: `kawari-ni`, `tabi-ni`, `tsuide-ni`.
- 6 kanji baru slot 15 Kobe (`kanji_kobe.py`): 野 (野菜), 菜 (野菜), 切 (切る), 飯 (ご飯), 持 (持つ), 品 (食品).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `vegetable`, `meal`, `hold-v`, `supermarket`, `shopping`, `bread`, `meat`, `fish`, `friend`, `kobe`, `shop`, `today`, `tomorrow`, `buy-v`, `make-v`, `go-v`, `come-v`, `wash-v`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-67 ---
        kobe_word('touban', 'とうばん', 'giliran tugas, piket', 'duty, turn', '当番'),
        kobe_word('zairyou', 'ざいりょう', 'bahan masakan', 'ingredients, materials', '材料'),
        kobe_word('satou', 'さとう', 'gula', 'sugar', '砂糖'),
        kobe_word('shouyu', 'しょうゆ', 'kecap asin', 'soy sauce', '醤油'),
        kobe_word('nabe', 'なべ', 'panci, masakan nabe', 'pot, hot pot', '鍋'),
        kobe_word('manaita', 'まないた', 'talenan', 'cutting board', 'まな板'),
        kobe_word('koutai', 'こうたい', 'bergantian, tukar giliran', 'taking turns, shift change', '交代'),
        kobe_word('kiru-cut', 'きる', 'memotong', 'to cut, to chop', '切る'),
        kobe_word('yaku-v', 'やく', 'memanggang, menggoreng di wajan', 'to grill, to bake, to pan-fry', '焼く'),
        kobe_word('yuderu-v', 'ゆでる', 'merebus', 'to boil', '茹でる'),
        kobe_word('tsuideni', 'ついでに', 'sekalian, sambil lalu', 'while at it, on the way'),
        kobe_word('shokuhin', 'しょくひん', 'bahan pangan, produk makanan', 'food products, groceries', '食品'),
        kobe_word('daidokoro', 'だいどころ', 'dapur', 'kitchen', '台所'),
        kobe_word('aji-kobe', 'あじ', 'rasa (masakan)', 'taste, flavor', '味'),
        kobe_word('reshipi', 'レシピ', 'resep masakan', 'recipe'),
        # --- Kata bentukan untuk pola かわりに / たびに / ついでに ---
        form('kawarini', 'かわりに', 'sebagai ganti, imbalannya', 'instead of, in exchange for', '代わりに'),
        form('tabini', 'たびに', 'setiap kali ~', 'every time ~', '度に'),
        form('kirimasu-k67', 'きります', 'memotong (sopan)', 'cut (polite)', '切ります'),
        form('yakimasu-k67', 'やきます', 'memanggang (sopan)', 'grill, bake (polite)', '焼きます'),
        form('yudemashita-k67', 'ゆでました', 'merebus (lampau sopan)', 'boiled (polite past)', '茹でました'),
        form('kattekite', 'かってきて', 'tolong belikan sekalian (bentuk -te)', 'buy and bring back (-te)', '買ってきて'),
        form('tsukurimasu-k67', 'つくります', 'membuat (sopan)', 'make (polite)', '作ります'),
        form('araimasu-k67', 'あらいます', 'mencuci (sopan)', 'wash (polite)', '洗います'),
        form('mochimashita-k67', 'もちました', 'membawa, memegang (lampau sopan)', 'carried, held (polite past)', '持ちました'),
        form('itta-k67', 'いった', 'pergi (lampau biasa)', 'went (plain past)', '行った'),
        form('kitta-k67', 'きった', 'memotong (lampau biasa)', 'cut (plain past)', '切った'),
        form('kiki-nagara', 'ききながら', 'sambil mendengarkan (serentak)', 'while listening (simultaneous)', '聞きながら'),
        form('omoidashimasu', 'おもいだします', 'teringat kembali (sopan)', 'remember, recall (polite)', '思い出します'),
    ]

    p = KobePaw(
        67,
        text('Sekalian, gantian & setiap kali', 'Instead of, every time & while at it'),
        words,
        [],
        {
            'kawari-ni': {
                'title': 'Nのかわりに・V(biasa)かわりに',
                'reason': text(
                    'Pakai かわりに untuk menggantikan seseorang/benda ("sebagai ganti ~") atau pertukaran tugas yang seimbang ("gantinya / imbalannya ~").',
                    'Use かわりに to substitute for a person or item ("instead of ~") or to arrange a fair swap of tasks ("in return for ~").',
                ),
            },
            'tabi-ni': {
                'title': 'Nのたびに・V(kamus)たびに',
                'reason': text(
                    'Pakai たびに sesudah bentuk kamus atau Nの untuk hal yang selalu terjadi berulang kali setiap kali kejadian itu datang.',
                    'Use たびに after a dictionary form or Nの for something that consistently happens every single time an event occurs.',
                ),
            },
            'tsuide-ni': {
                'title': 'Nのついでに・V(kamus/た)ついでに',
                'reason': text(
                    'Pakai ついでに saat kamu melakukan aksi utama lalu memanfaatkan kesempatan yang sama untuk melakukan hal sampingan ("sekalian ~").',
                    'Use ついでに when you take advantage of a main errand to do a quick side task ("while at it / on the way").',
                ),
            },
        },
        prev='paw-66',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('野', 'vegetable', 'や'),
        p.make_carrier('菜', 'vegetable', 'さい'),
        p.make_carrier('切', 'kiru-cut', 'き'),
        p.make_carrier('飯', 'meal', 'はん'),
        p.make_carrier('持', 'hold-v', 'も'),
        p.make_carrier('品', 'shokuhin', 'ひん'),
    ]

    # --- Langkah 1: kawari-ni & tabi-ni (gantian piket masak & setiap kali belanja) ---
    TOUBAN_KAWARI = L('{today}は{friend}の{kawarini}{touban}をします',
                      'Hari ini saya mengerjakan piket sebagai ganti teman.',
                      'Today I will take duty instead of my friend.', 'kawari-ni')
    NABE_KAWARI = L('{vegetable}を{kiru-cut}{kawarini}、{nabe}と{manaita}を{araimasu-k67}',
                    'Sebagai ganti memotong sayuran, saya mencuci panci dan talenan.',
                    'In return for you chopping the vegetables, I will wash the pot and cutting board.', 'kawari-ni')
    SATOU_KAWARI = L('{satou}の{kawarini}、あまいくだものをいれます',
                     'Sebagai pengganti gula, saya memasukkan buah yang manis.',
                     'Instead of sugar, I add sweet fruit.', 'kawari-ni')
    KOUTAI_KAWARI = L('{meat}を{yaku-v}{kawarini}、{meal}を{tsukurimasu-k67}',
                      'Sebagai ganti memanggang daging, saya membuat nasi.',
                      'In exchange for grilling the meat, I will cook the rice.', 'kawari-ni')
    KOBE_TABI = L('{kobe}へ{come-v}{tabini}、この{shop}で{bread}を{buy-masu}',
                  'Setiap kali datang ke Kobe, saya membeli roti di toko ini.',
                  'Every time I come to Kobe, I buy bread at this shop.', 'tabi-ni')
    RESHIPI_TABI = L('{nabe}を{make-v}{tabini}、おばあさんの{reshipi}を{omoidashimasu}',
                     'Setiap kali membuat masakan nabe, saya teringat resep nenek.',
                     'Every time I make hot pot, I remember Grandma’s recipe.', 'tabi-ni')
    SUPER_TABI = L('{supermarket}へ{go-v}{tabini}、あたらしい{shokuhin}をみます',
                   'Setiap kali pergi ke supermarket, saya melihat bahan pangan baru.',
                   'Every time I go to the supermarket, I look at new food products.', 'tabi-ni')

    # --- Langkah 2: tsuide-ni (titip kecap & bahan masakan sekalian belanja) ---
    SHOUYU_TSUIDE = L('{shopping}に{go-v}{tsuideni}、{shouyu}を{kattekite}くれますか',
                      'Sekalian pergi belanja, maukah kamu membelikan kecap asin?',
                      'While going shopping, could you buy soy sauce for me?', 'tsuide-ni')
    SATOU_TSUIDE = L('{supermarket}へ{itta-k67}{tsuideni}、{satou}と{vegetable}も{buy-mashita}',
                     'Sekalian pergi ke supermarket, saya membeli gula dan sayuran juga.',
                     'While I went to the supermarket, I bought sugar and vegetables too.', 'tsuide-ni')
    ZAIRYOU_TSUIDE = L('{shokuhin}を{buy-v}{tsuideni}、{nabe}の{zairyou}も{mochimashita-k67}',
                       'Sekalian membeli bahan pangan, saya membawa bahan masakan nabe juga.',
                       'While buying groceries, I carried the hot pot ingredients too.', 'tsuide-ni')
    MANAITA_TSUIDE = L('{vegetable}を{kitta-k67}{tsuideni}、{daidokoro}の{manaita}も{araimasu-k67}',
                       'Sekalian setelah memotong sayuran, saya mencuci talenan dapur juga.',
                       'While I am done cutting vegetables, I will wash the kitchen cutting board too.', 'tsuide-ni')

    # --- Langkah 3: Kontras G9 (ながら serentak vs ついでに titipan sekalian; とき tunggal vs たびに berulang) ---
    CONTRAST_NAGARA = L('{music}を{kiki-nagara}{daidokoro}で{vegetable}を{kirimasu-k67}',
                        'Saya memotong sayuran di dapur sambil mendengarkan musik (serentak ながら).',
                        'I chop vegetables in the kitchen while listening to music (simultaneous ながら).', 'tsuide-ni')
    CONTRAST_TSUIDE = L('{daidokoro}へ{go-v}{tsuideni}、{shouyu}を{hold-v}てきてください',
                        'Sekalian pergi ke dapur, tolong bawakan kecap asin (aksi sampingan ついでに).',
                        'While heading to the kitchen, please bring the soy sauce (side errand ついでに).', 'tsuide-ni')
    CONTRAST_TOKI = L('{nabe}を{make-v}とき、{vegetable}を{yudemashita-k67}',
                      'Ketika membuat nabe (saat itu), saya merebus sayuran (とき).',
                      'When making hot pot (that time), I boiled the vegetables (とき).', 'tabi-ni')
    CONTRAST_TABINI = L('{nabe}を{make-v}{tabini}、{aji-kobe}がよくなります',
                        'Setiap kali membuat nabe, rasanya selalu makin enak (berulang たびに).',
                        'Every time I make hot pot, the flavor gets better (repeatedly たびに).', 'tabi-ni')

    # --- Langkah 4: Masak nabe bersama di dapur apartemen ---
    NABE_1 = L('{today}は{koutai}で{touban}だから、{vegetable}を{kiru-cut}{kawarini}{fish}を{yakimasu-k67}',
               'Hari ini kita bergantian piket, jadi sebagai ganti memotong sayuran aku memanggang ikan.',
               'Today we are taking turns on duty, so instead of cutting vegetables I will grill the fish.', 'kawari-ni')
    NABE_2 = L('{supermarket}へ{go-v}{tsuideni}、{shouyu}と{satou}を{kattekite}くれる？',
               'Sekalian pergi ke supermarket, bisa tolong belikan kecap asin dan gula?',
               'While going to the supermarket, can you pick up soy sauce and sugar?', 'tsuide-ni')
    NABE_3 = L('{daidokoro}で{nabe}を{make-v}{tabini}、みんなで{meal}をたべるのがたのしいです',
               'Setiap kali membuat nabe di dapur, makan nasi bersama semua orang rasanya menyenangkan.',
               'Every time we make hot pot in the kitchen, eating a meal together is fun.', 'tabi-ni')

    groups = {
        'kitchen': ['touban', 'zairyou', 'satou', 'shouyu', 'nabe'],
        'cooking': ['manaita', 'koutai', 'kiru-cut', 'yaku-v', 'yuderu-v'],
        'food': ['tsuideni', 'shokuhin', 'daidokoro', 'aji-kobe', 'reshipi'],
        'forms-a': ['kawarini', 'tabini', 'kirimasu-k67', 'yakimasu-k67', 'yudemashita-k67', 'kattekite'],
        'forms-b': ['tsukurimasu-k67', 'araimasu-k67', 'mochimashita-k67', 'itta-k67', 'kitta-k67', 'kiki-nagara', 'omoidashimasu'],
    }

    steps = [
        step(
            'one',
            'Gantian masak & setiap kali ke toko',
            'Taking turns & every time at the shop',
            [
                {'words': [*groups['kitchen'], 'manaita', 'koutai', 'kiru-cut', 'yaku-v', 'reshipi', 'kawarini', 'tabini', 'tsukurimasu-k67', 'araimasu-k67', 'omoidashimasu']},
                p.pattern(
                    'kawari-ni',
                    'Pakai Nのかわりに atau V(biasa)かわりに untuk menggantikan seseorang/benda atau bertukar tugas: きょうはともだちのかわりにとうばんをします.',
                    'Use Nのかわりに or V(plain)かわりに to substitute for someone/something or swap tasks: きょうはともだちのかわりにとうばんをします.',
                    TOUBAN_KAWARI,
                    NABE_KAWARI,
                ),
                p.pattern(
                    'tabi-ni',
                    'Pakai Nのたびに atau V(kamus)たびに untuk hal yang selalu terjadi setiap kali peristiwa itu berulang: こうべへくるたびに、このみせでパンをかいます.',
                    'Use Nのたびに or V(dict)たびに for something that happens every single time: こうべへくるたびに、このみせでパンをかいます.',
                    KOBE_TABI,
                    RESHIPI_TABI,
                ),
                {'carrier': '野'},
                {'carrier': '菜'},
                {'carrier': '切'},
            ],
            [
                understand('s1-listen-kawari', 'listen', [TOUBAN_KAWARI], [NABE_KAWARI], [SATOU_KAWARI]),
                understand('s1-read-tabini', 'read', [KOBE_TABI], [RESHIPI_TABI], [KOUTAI_KAWARI]),
                p.carrier_q('s1-carrier-yasai', 'vegetable', ['vegetable', 'shouyu', 'satou']),
                p.carrier_q('s1-carrier-kiru', 'kiru-cut', ['kiru-cut', 'yaku-v', 'nabe']),
                p.write(
                    's1-write-kawari',
                    'kawari-ni',
                    '{today}は{friend}の{kawarini}{touban}をします',
                    'Katakan bahwa hari ini kamu mengerjakan piket sebagai ganti teman.',
                    'Say that today you will take duty instead of your friend.',
                ),
                p.write(
                    's1-write-tabini',
                    'tabi-ni',
                    '{kobe}へ{come-v}{tabini}、この{shop}で{bread}を{buy-masu}',
                    'Katakan bahwa setiap kali datang ke Kobe kamu membeli roti di toko ini.',
                    'Say that every time you come to Kobe you buy bread at this shop.',
                ),
                match('s1-match-kitchen', groups['kitchen']),
            ],
        ),
        step(
            'two',
            'Sekalian belanja titip kecap',
            'Picking up soy sauce while shopping',
            [
                {'words': ['yuderu-v', *groups['food'], 'kirimasu-k67', 'yakimasu-k67', 'yudemashita-k67', 'kattekite', 'mochimashita-k67', 'itta-k67', 'kitta-k67', 'kiki-nagara']},
                p.pattern(
                    'tsuide-ni',
                    'Pakai Nのついでに atau V(kamus/た)ついでに untuk melakukan hal sampingan sekalian saat mengerjakan aksi utama: かいものにいくついでに、しょうゆをかってきてくれますか.',
                    'Use Nのついでに or V(dict/た)ついでに to do a side errand while doing a main task: かいものにいくついでに、しょうゆをかってきてくれますか.',
                    SHOUYU_TSUIDE,
                    SATOU_TSUIDE,
                ),
                {'carrier': '飯'},
                {'carrier': '持'},
                {'carrier': '品'},
            ],
            [
                understand('s2-listen-tsuide', 'listen', [SHOUYU_TSUIDE], [SATOU_TSUIDE], [ZAIRYOU_TSUIDE]),
                understand('s2-read-tsuide', 'read', [MANAITA_TSUIDE], [SUPER_TABI], [ZAIRYOU_TSUIDE]),
                p.carrier_q('s2-carrier-gohan', 'meal', ['meal', 'nabe', 'shokuhin']),
                p.carrier_q('s2-carrier-motsu', 'hold-v', ['hold-v', 'kiru-cut', 'yuderu-v']),
                p.carrier_q('s2-carrier-shokuhin', 'shokuhin', ['shokuhin', 'zairyou', 'meal']),
                p.write(
                    's2-write-tsuide',
                    'tsuide-ni',
                    '{shopping}に{go-v}{tsuideni}、{shouyu}を{kattekite}くれますか',
                    'Tanyakan: sekalian pergi belanja, maukah kamu membelikan kecap asin?',
                    'Ask: while going shopping, could you buy soy sauce for me?',
                ),
                p.write(
                    's2-write-satou',
                    'tsuide-ni',
                    '{supermarket}へ{itta-k67}{tsuideni}、{satou}と{vegetable}も{buy-mashita}',
                    'Katakan bahwa sekalian pergi ke supermarket kamu membeli gula dan sayuran juga.',
                    'Say that while you went to the supermarket you bought sugar and vegetables too.',
                ),
                match('s2-match-cooking', groups['cooking']),
                match('s2-match-food', groups['food']),
            ],
        ),
        step(
            'three',
            'Kontras sambil serentak vs sekalian & setiap kali',
            'Contrast: simultaneous vs while-at-it & every time',
            [],
            [
                # Kontras eksplisit G9: ながら (serentak) vs ついでに (sampingan); とき (tunggal) vs たびに (berulang)
                understand('s3-read-nagara-tsuide', 'read', [CONTRAST_TSUIDE], [CONTRAST_NAGARA], [MANAITA_TSUIDE]),
                understand('s3-listen-toki-tabini', 'listen', [CONTRAST_TABINI], [CONTRAST_TOKI], [SUPER_TABI]),
                understand('s3-read-contrast-nagara', 'read', [CONTRAST_NAGARA], [CONTRAST_TSUIDE], [SHOUYU_TSUIDE]),
                p.write(
                    's3-write-tsuide-contrast',
                    'tsuide-ni',
                    '{daidokoro}へ{go-v}{tsuideni}、{shouyu}を{hold-v}てきてください',
                    'Minta tolong dengan pola "sekalian": sekalian pergi ke dapur, tolong bawakan kecap asin.',
                    'Ask using the "while at it" pattern: while heading to the kitchen, please bring the soy sauce.',
                ),
                p.write(
                    's3-write-tabini-contrast',
                    'tabi-ni',
                    '{nabe}を{make-v}{tabini}、{aji-kobe}がよくなります',
                    'Katakan bahwa setiap kali membuat nabe, rasanya selalu makin enak.',
                    'Say that every time you make hot pot, the flavor gets better.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Masak nabe bersama di dapur apartemen',
            'Cooking hot pot together in the apartment kitchen',
            [],
            [
                understand('s4-listen-nabe', 'listen', [NABE_1, NABE_2], [TOUBAN_KAWARI, SHOUYU_TSUIDE], [NABE_KAWARI, SATOU_TSUIDE]),
                understand('s4-read-nabe3', 'read', [NABE_3], [RESHIPI_TABI], [SUPER_TABI]),
                p.write(
                    's4-write-nabe1',
                    'kawari-ni',
                    '{vegetable}を{kiru-cut}{kawarini}、{nabe}と{manaita}を{araimasu-k67}',
                    'Katakan di dapur: sebagai ganti memotong sayuran, kamu akan mencuci panci dan talenan.',
                    'Say in the kitchen: in return for chopping the vegetables, you will wash the pot and cutting board.',
                ),
                p.write(
                    's4-write-nabe2',
                    'tsuide-ni',
                    '{shokuhin}を{buy-v}{tsuideni}、{nabe}の{zairyou}も{mochimashita-k67}',
                    'Katakan bahwa sekalian membeli bahan pangan, kamu membawa bahan masakan nabe juga.',
                    'Say that while buying groceries you carried the hot pot ingredients too.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan dapur bersama Kobe',
            'Kobe shared kitchen challenge',
            [],
            [
                p.write(
                    'palm-kawari',
                    'kawari-ni',
                    '{satou}の{kawarini}、あまいくだものをいれます',
                    'Katakan bahwa sebagai pengganti gula kamu memasukkan buah yang manis.',
                    'Say that instead of sugar you add sweet fruit.',
                ),
                p.write(
                    'palm-tabi',
                    'tabi-ni',
                    '{nabe}を{make-v}{tabini}、おばあさんの{reshipi}を{omoidashimasu}',
                    'Katakan bahwa setiap kali membuat masakan nabe kamu teringat resep nenek.',
                    'Say that every time you make hot pot you remember Grandma’s recipe.',
                ),
                p.write(
                    'palm-tsuide',
                    'tsuide-ni',
                    '{vegetable}を{kitta-k67}{tsuideni}、{daidokoro}の{manaita}も{araimasu-k67}',
                    'Katakan bahwa sekalian setelah memotong sayuran kamu mencuci talenan dapur juga.',
                    'Say that while done cutting vegetables you will wash the kitchen cutting board too.',
                ),
                understand('palm-listen', 'listen', [NABE_2, NABE_3], [CONTRAST_TSUIDE, CONTRAST_TABINI], [CONTRAST_NAGARA, CONTRAST_TOKI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-kawari',
                    'kawari-ni',
                    '{meat}を{yaku-v}{kawarini}、{meal}を{tsukurimasu-k67}',
                    'Katakan bahwa sebagai ganti memanggang daging kamu membuat nasi.',
                    'Say that in exchange for grilling the meat you will cook the rice.',
                ),
                p.write(
                    'rev-tabi',
                    'tabi-ni',
                    '{supermarket}へ{go-v}{tabini}、あたらしい{shokuhin}をみます',
                    'Katakan bahwa setiap kali pergi ke supermarket kamu melihat bahan pangan baru.',
                    'Say that every time you go to the supermarket you look at new food products.',
                ),
                p.write(
                    'rev-tsuide',
                    'tsuide-ni',
                    '{shopping}に{go-v}{tsuideni}、{shouyu}を{kattekite}くれますか',
                    'Tanyakan: sekalian pergi belanja, maukah kamu membelikan kecap asin?',
                    'Ask: while going shopping, could you buy soy sauce for me?',
                ),
                understand('rev-listen', 'listen', [CONTRAST_TSUIDE, NABE_1], [CONTRAST_NAGARA, KOUTAI_KAWARI], [CONTRAST_TOKI, ZAIRYOU_TSUIDE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw67():
    return _build()


if __name__ == '__main__':
    PAW67 = build_paw67()
    print(PAW67['id'], len(PAW67['words']), [c['char'] for c in PAW67['carriers']])
