"""Paw 66 (Kota 4 Kobe · Tahap 7 · Santai & Kitano): Seperti, Khas & Perasaan Orang Lain (〜みたいな/〜らしい khas / 〜っぽい / 〜がる・〜たがる).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-66 ← k4-u14):
- 3 pola tata bahasa: `mitaina-rashii-khas`, `ppoi`, `garu-tagaru`.
- 6 kanji baru slot 14 Kobe (`kanji_kobe.py`): 春 (春), 夏 (夏), 秋 (秋), 冬 (冬), 服 (洋服), 妹 (妹).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `spring`, `summer`, `autumn`, `winter`, `younger-sister`, `foreign`, `child`, `dog`, `cat`, `clothes`, `pretty`, `sweet`, `today`, `tomorrow`, `house`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-66 ---
        kobe_word('purin', 'プリン', 'puding khas Kobe', 'custard pudding'),
        kobe_word('ijinkan', 'いじんかん', 'rumah bersejarah gaya Barat Kitano', 'Kitano Western-style historic house', '異人館'),
        kobe_word('kazamidori', 'かざみどり', 'baling-baling ayam Kitano', 'weathercock of Kitano', '風見鶏'),
        kobe_word('ningyou', 'にんぎょう', 'boneka', 'doll, figurine', '人形'),
        kobe_word('otonashii', 'おとなしい', 'pendiam, kalem', 'quiet, gentle'),
        kobe_word('kowagaru-v', 'こわがる', 'terlihat takut (orang ketiga)', 'to show fear, to seem scared', '怖がる'),
        kobe_word('hoshigaru-v', 'ほしがる', 'terlihat menginginkan (orang ketiga)', 'to seem to want', '欲しがる'),
        kobe_word('iyagaru-v', 'いやがる', 'terlihat tidak suka, enggan (orang ketiga)', 'to seem reluctant, to dislike', '嫌がる'),
        kobe_word('hazukashigaru-v', 'はずかしがる', 'terlihat malu (orang ketiga)', 'to act shy, to seem embarrassed', '恥ずかしがる'),
        kobe_word('seikaku', 'せいかく', 'kepribadian, sifat', 'personality, character', '性格'),
        kobe_word('oshare', 'おしゃれ', 'modis, bergaya rapi', 'stylish, fashionable'),
        kobe_word('hade-na', 'はで', 'mencolok, ramai warnanya', 'flashy, loud (style)', '派手'),
        kobe_word('jimi-na', 'じみ', 'sederhana, kalem warnanya', 'plain, understated', '地味'),
        kobe_word('youfuku', 'ようふく', 'pakaian gaya Barat', 'Western clothes', '洋服'),
        kobe_word('kitano', 'きたの', 'kawasan Kitano (Kobe)', 'Kitano district (Kobe)', '北野'),
        # --- Kata bentukan untuk pola みたいな / らしい(khas) / っぽい / がる・たがる ---
        form('mitaina', 'みたいな', 'seperti ~ (+kata benda)', 'like ~ (+noun)'),
        form('rashiik66', 'らしい', 'khas ~, mencerminkan sifat ideal ~', 'typical of ~, fitting for ~'),
        form('kodomoppoi', 'こどもっぽい', 'kekanak-kanakan', 'childish', '子どもっぽい'),
        form('otonappoi', 'おとなっぽい', 'berkesan dewasa', 'mature-looking', '大人っぽい'),
        form('shiropoi', 'しろっぽい', 'agak keputih-putihan', 'whitish', '白っぽい'),
        form('akippoi', 'あきっぽい', 'mudah bosan', 'quick to get bored', '飽きっぽい'),
        form('kowagatteiru', 'こわがっています', 'sedang terlihat takut (orang ke-3)', 'is acting scared (3rd person)', '怖がっています'),
        form('hoshigatteiru', 'ほしがっています', 'sedang terlihat menginginkan (orang ke-3)', 'seems to want (3rd person)', '欲しがっています'),
        form('iyagatteiru', 'いやがっています', 'sedang terlihat enggan (orang ke-3)', 'seems reluctant (3rd person)', '嫌がっています'),
        form('hazukashigatteiru', 'はずかしがっています', 'sedang terlihat malu (orang ke-3)', 'is acting shy (3rd person)', '恥ずかしがっています'),
        form('ikitagatteiru', 'いきたがっています', 'terlihat ingin pergi (orang ke-3)', 'seems to want to go (3rd person)', '行きたがっています'),
        form('tabetagatteiru', 'たべたがっています', 'terlihat ingin makan (orang ke-3)', 'seems to want to eat (3rd person)', '食べたがっています'),
        form('hoshii-k66', 'ほしいです', 'ingin (orang ke-1: saya)', 'want (1st person: I)', '欲しいです'),
        form('ikitai-k66', 'いきたいです', 'ingin pergi (orang ke-1: saya)', 'want to go (1st person: I)', '行きたいです'),
        form('tenki-k66', 'てんき', 'cuaca', 'weather', '天気'),
    ]

    p = KobePaw(
        66,
        text('Seperti, khas & perasaan orang lain', "Like, typical & others' feelings"),
        words,
        [],
        {
            'mitaina-rashii-khas': {
                'title': 'NみたいなN・NらしいN',
                'reason': text(
                    'Pakai NみたいなN untuk perumpamaan ("seperti N"), dan NらしいN untuk sifat ideal atau ciri khas ("khas N", positif — berbeda dari らしい dugaan).',
                    'Use NみたいなN for simile ("like N"), and NらしいN for ideal or quintessential traits ("typical of N", positive — distinct from hearsay/conjecture らしい).',
                ),
            },
            'ppoi': {
                'title': 'N/A(pangkal)/V(pangkal)っぽい',
                'reason': text(
                    'Pakai っぽい untuk kesan samar, kemiripan warna/gaya, atau sifat yang agak condong negatif/kritis (mis. こどもっぽい = kekanak-kanakan, おとなっぽい = berkesan dewasa).',
                    'Use っぽい for a vague impression, color tint, or slightly critical tendency (e.g., こどもっぽい = childish, おとなっぽい = mature-looking).',
                ),
            },
            'garu-tagaru': {
                'title': 'A(pangkal)がる・V(pangkal)たがる',
                'reason': text(
                    'Pakai がる (こわがる, ほしがる, いやがる) dan Vたがる untuk menceritakan perasaan atau keinginan orang ketiga berdasarkan gerak-gerik yang tampak dari luar.',
                    'Use がる (こわがる, ほしがる, いやがる) and Vたがる to describe a third person’s feelings or desires from outward signs.',
                ),
            },
        },
        prev='paw-65',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('春', 'spring', 'はる'),
        p.make_carrier('夏', 'summer', 'なつ'),
        p.make_carrier('秋', 'autumn', 'あき'),
        p.make_carrier('冬', 'winter', 'ふゆ'),
        p.make_carrier('服', 'youfuku', 'ふく'),
        p.make_carrier('妹', 'younger-sister', 'いもうと'),
    ]

    # --- Langkah 1: mitaina-rashii-khas (Kitano seperti luar negeri & khas 4 musim) ---
    IJINKAN_MITAI = L('{kitano}の{ijinkan}は{foreign}{mitaina}{house}ですね',
                      'Rumah bersejarah Kitano itu rumah yang seperti di luar negeri ya.',
                      'The Kitano historic houses are like houses abroad, aren’t they.', 'mitaina-rashii-khas')
    NINGYOU_MITAI = L('{kazamidori}の{ningyou}は{pretty}で{oshare}ですね',
                      'Boneka baling-baling ayam itu cantik dan modis ya.',
                      'The weathercock figurine is pretty and stylish, isn’t it.', 'mitaina-rashii-khas')
    HARU_RASHII = L('{today}はあたたかくて、{spring}{rashiik66}{tenki-k66}ですね',
                    'Hari ini hangat, cuaca yang khas musim semi ya.',
                    'Today is warm—really typical spring weather, isn’t it.', 'mitaina-rashii-khas')
    AKI_RASHII = L('{kitano}は{autumn}{rashiik66}すずしいかぜがふきます',
                   'Di Kitano bertiup angin sejuk yang khas musim gugur.',
                   'A cool breeze typical of autumn blows in Kitano.', 'mitaina-rashii-khas')
    NATSU_FUYU = L('{summer}はあつく、{winter}は{winter}{rashiik66}さむさです',
                   'Musim panasnya panas, dan musim dinginnya memiliki dingin yang khas musim dingin.',
                   'Summer is hot, and winter has a chill typical of winter.', 'mitaina-rashii-khas')
    KODOMO_RASHII = L('{child}{rashiik66}すなおな{seikaku}ですね',
                      'Sifat polos yang khas anak-anak ya (nuansa positif).',
                      'What a candid personality typical of a child (positive nuance).', 'mitaina-rashii-khas')

    # --- Langkah 2: ppoi & garu-tagaru (kesan pakaian & perasaan adik perempuan) ---
    YOUFUKU_OTONA = L('この{youfuku}は{jimi-na}ですが、{otonappoi}ですよ',
                      'Pakaian gaya Barat ini kalem, tetapi berkesan dewasa lho.',
                      'These Western clothes are understated, yet mature-looking.', 'ppoi')
    KODOMOPPOI_LINE = L('{hade-na}{youfuku}はすこし{kodomoppoi}かもしれません',
                        'Pakaian yang mencolok itu mungkin agak kekanak-kanakan.',
                        'Those flashy clothes might look a bit childish.', 'ppoi')
    SHIROPPOI_LINE = L('{shiropoi}{clothes}は{oshare}で{spring}にあいます',
                       'Baju yang agak keputih-putihan itu modis dan cocok untuk musim semi.',
                       'Whitish clothes are stylish and suit spring.', 'ppoi')
    IMOUTO_KOWAGARU = L('{younger-sister}は{otonashii}ので、おおきい{dog}を{kowagatteiru}',
                        'Karena adik perempuan sifatnya pendiam, dia terlihat takut pada anjing besar.',
                        'Because my younger sister is quiet, she seems scared of big dogs.', 'garu-tagaru')
    IMOUTO_HOSHIGARU = L('{younger-sister}は{kazamidori}の{ningyou}を{hoshigatteiru}',
                         'Adik perempuan terlihat menginginkan boneka baling-baling ayam.',
                         'My younger sister seems to want the weathercock figurine.', 'garu-tagaru')
    IMOUTO_TABETAGARU = L('{younger-sister}は{sweet}{purin}を{tabetagatteiru}',
                          'Adik perempuan terlihat ingin makan puding yang manis.',
                          'My younger sister seems to want to eat sweet pudding.', 'garu-tagaru')
    CAT_IYAGARU = L('{cat}は{hade-na}{clothes}を{iyagatteiru}',
                    'Kucing terlihat enggan memakai baju yang mencolok.',
                    'The cat seems reluctant to wear flashy clothes.', 'garu-tagaru')

    # --- Langkah 3: Kontras G9 (子どもらしい vs 子どもっぽい; ほしい/たい org ke-1 vs ほしがる/たがる org ke-3) ---
    CONTRAST_RASHII = L('{child}{rashiik66}げんきな{seikaku}でいいですね',
                        'Bagus ya, kepribadian ceria yang khas anak-anak (らしい = positif).',
                        'It is nice to have a lively personality typical of a child (らしい = positive).', 'mitaina-rashii-khas')
    CONTRAST_PPOI = L('あのひとは{akippoi}し、すこし{kodomoppoi}です',
                      'Orang itu mudah bosan dan agak kekanak-kanakan (っぽい = cenderung kritis).',
                      'That person gets bored easily and is a bit childish (っぽい = mildly critical).', 'ppoi')
    CONTRAST_FIRST_PERSON = L('わたしは{kitano}へ{ikitai-k66}、{purin}も{hoshii-k66}',
                              'Saya ingin pergi ke Kitano, dan ingin puding juga (orang ke-1: たい・ほしい).',
                              'I want to go to Kitano and want pudding too (1st person: たい・ほしい).', 'garu-tagaru')
    CONTRAST_THIRD_PERSON = L('{younger-sister}も{kitano}へ{ikitagatteiru}',
                              'Adik perempuan juga terlihat ingin pergi ke Kitano (orang ke-3: たがっている).',
                              'My younger sister also seems to want to go to Kitano (3rd person: たがっている).', 'garu-tagaru')

    # --- Langkah 4: Jalan-jalan sore di Kitano bersama Ace ---
    KITANO_1 = L('{kitano}の{ijinkan}は{foreign}{mitaina}まちで、{oshare}ですね',
                 'Kawasan rumah Barat Kitano itu seperti kota luar negeri, modis sekali ya.',
                 'The Kitano Western houses feel like a town abroad—so stylish.', 'mitaina-rashii-khas')
    KITANO_2 = L('{younger-sister}は{hazukashigatteiru}けれど、{purin}を{tabetagatteiru}',
                 'Adik perempuan terlihat malu, tetapi kelihatan ingin makan puding.',
                 'My younger sister is acting shy, though she seems to want to eat pudding.', 'garu-tagaru')
    KITANO_3 = L('{jimi-na}けれど{otonappoi}{youfuku}が、{autumn}の{kitano}にあいますね',
                 'Pakaian gaya Barat yang kalem tapi berkesan dewasa cocok untuk Kitano di musim gugur ya.',
                 'Understated yet mature-looking Western clothes suit Kitano in autumn, don’t they.', 'ppoi')

    groups = {
        'kitano': ['purin', 'ijinkan', 'kazamidori', 'ningyou', 'kitano'],
        'feelings': ['otonashii', 'kowagaru-v', 'hoshigaru-v', 'iyagaru-v', 'hazukashigaru-v'],
        'style': ['seikaku', 'oshare', 'hade-na', 'jimi-na', 'youfuku'],
        'forms-look': [
            'mitaina', 'rashiik66', 'kodomoppoi', 'otonappoi',
            'shiropoi', 'akippoi', 'tenki-k66',
        ],
        'forms-garu': [
            'kowagatteiru', 'hoshigatteiru', 'iyagatteiru', 'hazukashigatteiru',
            'ikitagatteiru', 'tabetagatteiru', 'hoshii-k66', 'ikitai-k66',
        ],
    }

    steps = [
        step(
            'one',
            'Seperti di luar negeri & khas musim',
            'Like abroad & typical of the season',
            [
                {'words': [*groups['kitano'], 'seikaku', 'oshare', 'mitaina', 'rashiik66', 'tenki-k66']},
                p.pattern(
                    'mitaina-rashii-khas',
                    'Pakai NみたいなN untuk perumpamaan ("seperti N"), dan NらしいN untuk ciri khas ideal yang positif ("khas N"): きたののいじんかんはがいこくみたいないえですね.',
                    'Use NみたいなN for simile ("like N"), and NらしいN for positive quintessential traits ("typical of N"): きたののいじんかんはがいこくみたいないえですね.',
                    IJINKAN_MITAI,
                    HARU_RASHII,
                ),
                {'carrier': '春'},
                {'carrier': '夏'},
                {'carrier': '秋'},
            ],
            [
                understand('s1-listen-mitai', 'listen', [IJINKAN_MITAI], [HARU_RASHII], [AKI_RASHII]),
                understand('s1-read-rashii', 'read', [KODOMO_RASHII], [NATSU_FUYU], [NINGYOU_MITAI]),
                p.carrier_q('s1-carrier-haru', 'spring', ['spring', 'summer', 'autumn']),
                p.carrier_q('s1-carrier-natsu', 'summer', ['summer', 'spring', 'autumn']),
                p.carrier_q('s1-carrier-aki', 'autumn', ['autumn', 'spring', 'summer']),
                p.write(
                    's1-write-mitai',
                    'mitaina-rashii-khas',
                    '{kitano}の{ijinkan}は{foreign}{mitaina}{house}ですね',
                    'Katakan bahwa rumah bersejarah Kitano itu rumah yang seperti di luar negeri.',
                    'Say that the Kitano historic houses are like houses abroad.',
                ),
                p.write(
                    's1-write-haru',
                    'mitaina-rashii-khas',
                    '{today}はあたたかくて、{spring}{rashiik66}{tenki-k66}ですね',
                    'Katakan bahwa hari ini hangat dan cuacanya khas musim semi.',
                    'Say that today is warm and has typical spring weather.',
                ),
                match('s1-match-kitano', groups['kitano']),
            ],
        ),
        step(
            'two',
            'Kesan gaya & perasaan orang lain',
            "Style impressions & others' feelings",
            [
                {'words': [*groups['feelings'], 'hade-na', 'jimi-na', 'youfuku', 'kodomoppoi', 'otonappoi', 'shiropoi', 'akippoi', *groups['forms-garu']]},
                p.pattern(
                    'ppoi',
                    'Pakai っぽい untuk kesan samar atau gaya ("agak ke-~an / berkesan ~"): このようふくはじみですが、おとなっぽいですよ.',
                    'Use っぽい for an impression or tendency ("-ish / looking like ~"): このようふくはじみですが、おとなっぽいですよ.',
                    YOUFUKU_OTONA,
                    KODOMOPPOI_LINE,
                ),
                p.pattern(
                    'garu-tagaru',
                    'Pakai がる dan Vたがる untuk menceritakan perasaan atau keinginan orang ketiga dari tanda luar: いもうとはあまいプリンをたべたがっています.',
                    'Use がる and Vたがる to describe a third person’s feelings or wishes from outward signs: いもうとはあまいプリンをたべたがっています.',
                    IMOUTO_KOWAGARU,
                    IMOUTO_TABETAGARU,
                ),
                {'carrier': '冬'},
                {'carrier': '服'},
                {'carrier': '妹'},
            ],
            [
                understand('s2-listen-ppoi', 'listen', [YOUFUKU_OTONA], [KODOMOPPOI_LINE], [SHIROPPOI_LINE]),
                understand('s2-read-garu', 'read', [IMOUTO_KOWAGARU], [IMOUTO_HOSHIGARU], [CAT_IYAGARU]),
                p.carrier_q('s2-carrier-fuyu', 'winter', ['winter', 'spring', 'summer']),
                p.carrier_q('s2-carrier-youfuku', 'youfuku', ['youfuku', 'ningyou', 'purin']),
                p.carrier_q('s2-carrier-imouto', 'younger-sister', ['younger-sister', 'child', 'youfuku']),
                p.write(
                    's2-write-ppoi',
                    'ppoi',
                    'この{youfuku}は{jimi-na}ですが、{otonappoi}ですよ',
                    'Katakan bahwa pakaian gaya Barat ini kalem, tetapi berkesan dewasa.',
                    'Say that these Western clothes are understated, yet mature-looking.',
                ),
                p.write(
                    's2-write-tagaru',
                    'garu-tagaru',
                    '{younger-sister}は{sweet}{purin}を{tabetagatteiru}',
                    'Katakan bahwa adik perempuan terlihat ingin makan puding yang manis.',
                    'Say that your younger sister seems to want to eat sweet pudding.',
                ),
                match('s2-match-feelings', groups['feelings']),
                match('s2-match-style', groups['style']),
            ],
        ),
        step(
            'three',
            'Kontras khas vs kekanak-kanakan & orang ke-3',
            'Contrast: typical vs childish & 1st vs 3rd person',
            [],
            [
                # Kontras eksplisit G9: 子どもらしい (positif) vs 子どもっぽい (kritis); ほしい/たい (org ke-1) vs たがっている (org ke-3)
                understand('s3-read-rashii-ppoi', 'read', [CONTRAST_RASHII], [CONTRAST_PPOI], [KODOMOPPOI_LINE]),
                understand('s3-listen-1st-3rd', 'listen', [CONTRAST_THIRD_PERSON], [CONTRAST_FIRST_PERSON], [IMOUTO_HOSHIGARU]),
                understand('s3-read-contrast-ppoi', 'read', [CONTRAST_PPOI], [CONTRAST_RASHII], [YOUFUKU_OTONA]),
                p.write(
                    's3-write-ppoi-contrast',
                    'ppoi',
                    'あのひとは{akippoi}し、すこし{kodomoppoi}です',
                    'Katakan bahwa orang itu mudah bosan dan agak kekanak-kanakan.',
                    'Say that that person gets bored easily and is a bit childish.',
                ),
                p.write(
                    's3-write-3rd-person',
                    'garu-tagaru',
                    '{younger-sister}も{kitano}へ{ikitagatteiru}',
                    'Katakan dari sudut pandang orang ketiga bahwa adik perempuan juga terlihat ingin pergi ke Kitano.',
                    'Say from a third-person viewpoint that your younger sister also seems to want to go to Kitano.',
                ),
                match('s3-match-look', groups['forms-look']),
                match('s3-match-garu', groups['forms-garu']),
            ],
        ),
        step(
            'four',
            'Jalan-jalan sore di Kitano bersama Ace',
            'Afternoon stroll in Kitano with Ace',
            [],
            [
                understand('s4-listen-kitano', 'listen', [KITANO_1, KITANO_2], [IJINKAN_MITAI, IMOUTO_KOWAGARU], [HARU_RASHII, CAT_IYAGARU]),
                understand('s4-read-kitano3', 'read', [KITANO_3], [SHIROPPOI_LINE], [AKI_RASHII]),
                p.write(
                    's4-write-kitano2',
                    'garu-tagaru',
                    '{younger-sister}は{hazukashigatteiru}けれど、{purin}を{tabetagatteiru}',
                    'Ceritakan kepada Ace bahwa adik perempuan terlihat malu, tetapi kelihatan ingin makan puding.',
                    'Tell Ace that your younger sister is acting shy, though she seems to want to eat pudding.',
                ),
                p.write(
                    's4-write-kitano3',
                    'ppoi',
                    '{jimi-na}けれど{otonappoi}{youfuku}が、{autumn}の{kitano}にあいますね',
                    'Katakan bahwa pakaian gaya Barat yang kalem tapi berkesan dewasa cocok untuk Kitano di musim gugur.',
                    'Say that understated yet mature-looking Western clothes suit Kitano in autumn.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan jalan-jalan Kitano',
            'Kitano stroll challenge',
            [],
            [
                p.write(
                    'palm-rashii',
                    'mitaina-rashii-khas',
                    '{child}{rashiik66}すなおな{seikaku}ですね',
                    'Katakan dengan nuansa positif bahwa itu sifat polos yang khas anak-anak.',
                    'Say with a positive nuance that it is a candid personality typical of a child.',
                ),
                p.write(
                    'palm-ppoi',
                    'ppoi',
                    '{hade-na}{youfuku}はすこし{kodomoppoi}かもしれません',
                    'Katakan bahwa pakaian yang mencolok itu mungkin agak kekanak-kanakan.',
                    'Say that those flashy clothes might look a bit childish.',
                ),
                p.write(
                    'palm-garu',
                    'garu-tagaru',
                    '{younger-sister}は{kazamidori}の{ningyou}を{hoshigatteiru}',
                    'Katakan bahwa adik perempuan terlihat menginginkan boneka baling-baling ayam.',
                    'Say that your younger sister seems to want the weathercock figurine.',
                ),
                understand('palm-listen', 'listen', [KITANO_1, KITANO_3], [CONTRAST_RASHII, IMOUTO_KOWAGARU], [CONTRAST_PPOI, CAT_IYAGARU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-mitai',
                    'mitaina-rashii-khas',
                    '{kitano}の{ijinkan}は{foreign}{mitaina}{house}ですね',
                    'Katakan bahwa rumah bersejarah Kitano itu rumah yang seperti di luar negeri.',
                    'Say that the Kitano historic houses are like houses abroad.',
                ),
                p.write(
                    'rev-ppoi',
                    'ppoi',
                    'この{youfuku}は{jimi-na}ですが、{otonappoi}ですよ',
                    'Katakan bahwa pakaian gaya Barat ini kalem, tetapi berkesan dewasa.',
                    'Say that these Western clothes are understated, yet mature-looking.',
                ),
                p.write(
                    'rev-garu',
                    'garu-tagaru',
                    '{younger-sister}は{otonashii}ので、おおきい{dog}を{kowagatteiru}',
                    'Katakan bahwa karena adik perempuan sifatnya pendiam, dia terlihat takut pada anjing besar.',
                    'Say that because your younger sister is quiet, she seems scared of big dogs.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_THIRD_PERSON, KITANO_2], [CONTRAST_FIRST_PERSON, HARU_RASHII], [IMOUTO_TABETAGARU, SHIROPPOI_LINE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw66():
    return _build()


if __name__ == '__main__':
    PAW66 = build_paw66()
    print(PAW66['id'], len(PAW66['words']), [c['char'] for c in PAW66['carriers']])
