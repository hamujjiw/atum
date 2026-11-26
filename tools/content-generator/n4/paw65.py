"""Paw 65 (Kota 4 Kobe · Tahap 7 · Santai & Kitano): Ngobrol Santai di Kafe (〜ちゃう/とく/てる/なきゃ / 〜って・〜っけ / 〜とか・〜なんか).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-65 ← k4-u13):
- 3 pola tata bahasa: `kogo-shukuyaku`, `tte-kke`, `toka-nanka`.
- 6 kanji baru slot 13 Kobe (`kanji_kobe.py`): 写 (写真), 真 (写真), 映 (映画), 洋 (洋食), 有 (有名), 私 (私).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `photo`, `movie`, `yuumei`, `self`, `kafe`, `bread`, `coffee`, `friend`, `shop`, `delicious`, `many`, `today`, `tomorrow`, `what`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-65 ---
        kobe_word('panya', 'パンや', 'toko roti', 'bakery', 'パン屋'),
        kobe_word('keekiya', 'ケーキや', 'toko kue', 'cake shop', 'ケーキ屋'),
        kobe_word('chuukagai', 'ちゅうかがい', 'Chinatown (Nankinmachi)', 'Chinatown (Nankinmachi)', '中華街'),
        kobe_word('butaman', 'ぶたまん', 'bakpao daging kukus khas Kobe', 'steamed pork bun', '豚まん'),
        kobe_word('suiitsu', 'スイーツ', 'makanan manis, dessert', 'sweets, desserts'),
        kobe_word('oshaberi', 'おしゃべり', 'mengobrol santai', 'chatting, conversation'),
        kobe_word('jitsuwa', 'じつは', 'sebenarnya', 'actually, to tell the truth', '実は'),
        kobe_word('yappari', 'やっぱり', 'benar kan, tetap saja', 'as expected, after all'),
        kobe_word('meccha', 'めっちゃ', 'banget, sangat (warna lokal Kansai)', 'super, really (Kansai casual)'),
        kobe_word('majime', 'まじめ', 'serius, tekun', 'serious, earnest', '真面目'),
        kobe_word('hisashiburi', 'ひさしぶり', 'lama tidak bertemu', 'long time no see', '久しぶり'),
        kobe_word('maane', 'まあね', 'yah, begitulah', 'well, kind of'),
        kobe_word('yakusoku', 'やくそく', 'janji', 'promise, appointment', '約束'),
        kobe_word('youshoku', 'ようしょく', 'makanan gaya Barat', 'Western-style food', '洋食'),
        kobe_word('namae-kobe', 'なまえ', 'nama (toko/orang)', 'name', '名前'),
        # --- Kata bentukan untuk kontraksi lisan & kutipan kasual ---
        form('tabechatta', 'たべちゃった', 'telanjur habis makan (kontraksi てしまった)', 'ended up eating (casual contraction)', '食べちゃった'),
        form('tabeteshimatta', 'たべてしまった', 'telanjur habis makan (bentuk baku)', 'ended up eating (standard)', '食べてしまった'),
        form('kattoku', 'かっとく', 'beli duluan (kontraksi ておく)', 'buy in advance (casual contraction)', '買っとく'),
        form('katteoku', 'かっておく', 'beli duluan (bentuk baku)', 'buy in advance (standard)', '買っておく'),
        form('shitteru', 'しってる', 'tahu, kenal (kontraksi ている)', 'know (casual contraction)', '知ってる'),
        form('ikanakya', 'いかなきゃ', 'harus pergi (kontraksi なければ)', 'gotta go (casual contraction)', '行かなきゃ'),
        form('ikanakereba', 'いかなければ', 'harus pergi (bentuk baku)', 'must go (standard)', '行かなければ'),
        form('itteta', 'いってた', 'bilang tadi (kontraksi と言っていた)', 'was saying (casual contraction)', '言ってた'),
        form('toitteita', 'といっていた', 'mengatakan tadi (bentuk baku)', 'was saying (standard)', 'と言っていた'),
        form('oishiitte', 'おいしいって', 'katanya enak (kutipan santai)', 'heard it is delicious (casual quote)'),
        form('dakkek65', 'だっけ', 'apa/jam berapa ya tadi? (memastikan ingatan)', 'what was it again? (memory check)'),
        form('totteta', 'とってた', 'sedang memotret (kontraksi ていた)', 'was taking (photo, casual)', '撮ってた'),
        form('nanji-k65', 'なんじ', 'jam berapa', 'what time', '何時'),
        form('miteiru-k65', 'みてる', 'sedang menonton (kontraksi ている)', 'watching (casual contraction)', '見てる'),
        form('ooi-k65', 'おおい', 'banyak (jumlah)', 'many, numerous', '多い'),
    ]

    p = KobePaw(
        65,
        text('Ngobrol santai di kafe', 'Casual chat at a cafe'),
        words,
        [],
        {
            'kogo-shukuyaku': {
                'title': '〜ちゃう・〜とく・〜てる・〜なきゃ',
                'reason': text(
                    'Dalam obrolan santai sehari-hari, bentuk baku sering disingkat: てしまう → ちゃう (でしまう → じゃう), ておく → とく, ている → てる, なければ → なきゃ.',
                    'In everyday casual speech, standard forms contract: てしまう → ちゃう (でしまう → じゃう), ておく → とく, ている → てる, なければ → なきゃ.',
                ),
            },
            'tte-kke': {
                'title': '〜って・〜っけ',
                'reason': text(
                    'Pakai って untuk mengutip kabar santai ("katanya ~") atau menyebut nama, dan っけ untuk memastikan ingatan yang agak samar ("tadi jam berapa ya?").',
                    'Use って to casually quote hearsay ("they say ~") or refer to a name, and っけ to check a hazy memory ("what time was it again?").',
                ),
            },
            'toka-nanka': {
                'title': 'AとかBとか・Nなんか',
                'reason': text(
                    'Pakai AとかBとか untuk menyebut beberapa contoh secara santai ("seperti A, B, dan lainnya"), serta Nなんか untuk menyebut contoh santai atau merendah ("orang seperti saya ~").',
                    'Use AとかBとか to list casual examples ("like A, B, and so on"), and Nなんか to offer a casual suggestion or sound modest ("someone like me ~").',
                ),
            },
        },
        prev='paw-64',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('写', 'photo', 'しゃ'),
        p.make_carrier('真', 'photo', 'しん'),
        p.make_carrier('映', 'movie', 'えい'),
        p.make_carrier('洋', 'youshoku', 'よう'),
        p.make_carrier('有', 'yuumei', 'ゆう'),
        p.make_carrier('私', 'self', 'わたし'),
    ]

    # --- Langkah 1: kogo-shukuyaku (kontraksi lisan di kafe Kobe) ---
    BUTAMAN_CHAU = L('{yappari}{butaman}をぜんぶ{tabechatta}',
                     'Benar kan, saya telanjur makan habis semua bakpaonya.',
                     'As expected, I ended up eating all the steamed buns.', 'kogo-shukuyaku')
    PAN_TOKU = L('{tomorrow}のために{panya}で{bread}を{kattoku}',
                 'Demi besok, saya beli roti duluan di toko roti ya.',
                 'For tomorrow, I will buy bread ahead of time at the bakery.', 'kogo-shukuyaku')
    EIGA_TERU = L('{friend}は{yuumei}な{movie}を{miteiru-k65}',
                  'Teman sedang menonton film yang terkenal.',
                  'My friend is watching a famous movie.', 'kogo-shukuyaku')
    SHASHIN_TERU = L('{kafe}のまえで{photo}を{totteta}',
                     'Tadi sedang memotret foto di depan kafe.',
                     'I was taking photos in front of the cafe.', 'kogo-shukuyaku')
    CHUUKA_NAKYA = L('{yakusoku}があるから、もう{chuukagai}へ{ikanakya}',
                     'Karena ada janji, saya sudah harus pergi ke Chinatown nih.',
                     'Since I have a promise to keep, I gotta head to Chinatown now.', 'kogo-shukuyaku')
    SHITTERU_LINE = L('{keekiya}の{namae-kobe}、{shitteru}',
                      'Tahu nama toko kuenya tidak?',
                      'Do you know the name of the cake shop?', 'kogo-shukuyaku')

    # --- Langkah 2: tte-kke & toka-nanka (kutipan santai, cek ingatan, contoh santai) ---
    YOUSHOKU_TTE = L('{chuukagai}の{youshoku}は{meccha}{oishiitte}',
                     'Katanya makanan gaya Barat di dekat Chinatown enak banget.',
                     'They say the Western-style food near Chinatown is super delicious.', 'tte-kke')
    YAKUSOKU_KKE = L('{tomorrow}の{yakusoku}、{nanji-k65}{dakkek65}',
                     'Janji besok itu, jam berapa ya tadi?',
                     'What time was our plan tomorrow again?', 'tte-kke')
    NAMAE_KKE = L('あの{yuumei}な{panya}、なんという{namae-kobe}{dakkek65}',
                  'Toko roti yang terkenal itu, siapa namanya ya tadi?',
                  'What was the name of that famous bakery again?', 'tte-kke')
    FRIEND_ITTETA = L('{friend}が{keekiya}へいくって{itteta}',
                      'Teman tadi bilang katanya mau pergi ke toko kue.',
                      'My friend was saying they are going to the cake shop.', 'tte-kke')
    SUIITSU_TOKA = L('{panya}とか{keekiya}とか、{suiitsu}の{shop}が{ooi-k65}って',
                     'Katanya banyak toko dessert seperti toko roti, toko kue, dan lainnya.',
                     'They say there are lots of dessert shops like bakeries, cake shops, and so on.', 'toka-nanka')
    WATASHI_NANKA = L('{self}なんか、{oshaberi}ばかりで{majime}じゃないよ',
                      'Orang seperti saya cuma banyak mengobrol, tidak serius kok.',
                      'Someone like me just chats all the time and is not serious at all.', 'toka-nanka')
    BUTAMAN_NANKA = L('{jitsuwa}{butaman}なんか{delicious}よ、{maane}',
                      'Sebenarnya camilan seperti bakpao kukus enak lho, yah begitulah.',
                      'Actually, something like steamed pork buns is delicious—well, kind of.', 'toka-nanka')

    # --- Langkah 3: Kontras baku vs lisan G9 ---
    CONTRAST_BAKU_SHIMAU = L('{suiitsu}をぜんぶ{tabeteshimatta}',
                             'Saya telanjur memakan habis semua dessert (bentuk baku てしまった).',
                             'I ended up eating all the sweets (standard てしまった).', 'kogo-shukuyaku')
    CONTRAST_BAKU_OKU = L('{panya}で{bread}を{katteoku}',
                          'Saya membeli roti terlebih dahulu di toko roti (bentuk baku ておく).',
                          'I buy bread in advance at the bakery (standard ておく).', 'kogo-shukuyaku')
    CONTRAST_BAKU_NAKEREBA = L('{yakusoku}があるので、{chuukagai}へ{ikanakereba}',
                               'Karena ada janji, saya harus pergi ke Chinatown (bentuk baku なければ).',
                               'Since I have an appointment, I must go to Chinatown (standard なければ).', 'kogo-shukuyaku')
    CONTRAST_BAKU_ITTE = L('{friend}が{yuumei}だ{toitteita}',
                           'Teman tadi mengatakan bahwa tempat itu terkenal (bentuk baku と言っていた).',
                           'My friend was saying that it is famous (standard と言っていた).', 'tte-kke')

    # --- Langkah 4: Nongkrong di kafe dekat Nankinmachi ---
    CAFE_1 = L('{hisashiburi}だね、きょうは{kafe}でゆっくり{oshaberi}しよう',
               'Lama tidak bertemu ya! Hari ini ayo ngobrol santai di kafe.',
               'Long time no see! Today let us chat slowly at the cafe.', 'toka-nanka')
    CAFE_2 = L('{jitsuwa}{chuukagai}の{butaman}とか{youshoku}とか、{meccha}{oishiitte}',
               'Sebenarnya katanya makanan seperti bakpao Chinatown dan makanan gaya Barat enak banget.',
               'Actually they say Chinatown pork buns and Western food and such are super tasty.', 'tte-kke')
    CAFE_3 = L('{tomorrow}の{yakusoku}は{nanji-k65}{dakkek65}、{bread}を{kattoku}ね',
               'Janji besok jam berapa ya tadi? Aku beli roti duluan ya.',
               'What time was our plan tomorrow again? I will buy bread ahead of time.', 'kogo-shukuyaku')

    groups = {
        'shops': ['panya', 'keekiya', 'chuukagai', 'butaman', 'suiitsu'],
        'chat': ['oshaberi', 'jitsuwa', 'yappari', 'meccha', 'majime'],
        'casual': ['hisashiburi', 'maane', 'yakusoku', 'youshoku', 'namae-kobe'],
        'forms-contract': [
            'tabechatta', 'tabeteshimatta', 'kattoku', 'katteoku',
            'shitteru', 'ikanakya', 'ikanakereba',
        ],
        'forms-quote': [
            'itteta', 'toitteita', 'oishiitte', 'dakkek65',
            'totteta', 'nanji-k65', 'miteiru-k65', 'ooi-k65',
        ],
    }

    steps = [
        step(
            'one',
            'Kontraksi obrolan nyata',
            'Everyday spoken contractions',
            [
                {'words': [*groups['shops'], 'yappari', 'yakusoku', 'namae-kobe', 'tabechatta', 'kattoku', 'shitteru', 'ikanakya', 'totteta', 'miteiru-k65']},
                p.pattern(
                    'kogo-shukuyaku',
                    'Dalam percakapan santai: てしまう → ちゃう, ておく → とく, ている → てる, なければ → なきゃ. Contoh: ぶたまんをぜんぶたべちゃった.',
                    'In casual speech: てしまう → ちゃう, ておく → とく, ている → てる, なければ → なきゃ. Example: ぶたまんをぜんぶたべちゃった.',
                    BUTAMAN_CHAU,
                    PAN_TOKU,
                ),
                {'carrier': '写'},
                {'carrier': '真'},
                {'carrier': '映'},
            ],
            [
                understand('s1-listen-chau', 'listen', [BUTAMAN_CHAU], [PAN_TOKU], [CHUUKA_NAKYA]),
                understand('s1-read-teru', 'read', [EIGA_TERU], [SHASHIN_TERU], [SHITTERU_LINE]),
                p.carrier_q('s1-carrier-shashin', 'photo', ['photo', 'movie', 'panya']),
                p.carrier_q('s1-carrier-eiga', 'movie', ['movie', 'photo', 'keekiya']),
                p.write(
                    's1-write-chau',
                    'kogo-shukuyaku',
                    '{yappari}{butaman}をぜんぶ{tabechatta}',
                    'Katakan secara santai bahwa benar kan, kamu telanjur makan habis semua bakpaonya.',
                    'Say casually that as expected you ended up eating all the steamed buns.',
                ),
                p.write(
                    's1-write-nakya',
                    'kogo-shukuyaku',
                    '{yakusoku}があるから、もう{chuukagai}へ{ikanakya}',
                    'Katakan secara santai bahwa karena ada janji, kamu sudah harus pergi ke Chinatown.',
                    'Say casually that because you have a promise to keep, you gotta head to Chinatown now.',
                ),
                match('s1-match-shops', groups['shops']),
            ],
        ),
        step(
            'two',
            'Katanya, jam berapa tadi & contoh santai',
            'Casual quotes, memory checks & examples',
            [
                {'words': [*groups['chat'], 'hisashiburi', 'maane', 'youshoku', 'itteta', 'oishiitte', 'dakkek65', 'nanji-k65', 'ooi-k65']},
                p.pattern(
                    'tte-kke',
                    'Pakai 〜って untuk kutipan santai ("katanya ~") dan 〜っけ untuk memastikan ingatan ("jam berapa ya tadi?"): あしたのやくそく、なんじだっけ.',
                    'Use 〜って for casual hearsay ("they say ~") and 〜っけ to check a memory ("what time was it again?"): あしたのやくそく、なんじだっけ.',
                    YOUSHOKU_TTE,
                    YAKUSOKU_KKE,
                ),
                p.pattern(
                    'toka-nanka',
                    'Pakai AとかBとか untuk menyebut contoh secara santai dan Nなんか untuk contoh santai atau merendah: パンやとかケーキやとか、スイーツのみせがおおいって.',
                    'Use AとかBとか for casual examples and Nなんか for casual suggestions or modesty: パンやとかケーキやとか、スイーツのみせがおおいって.',
                    SUIITSU_TOKA,
                    WATASHI_NANKA,
                ),
                {'carrier': '洋'},
                {'carrier': '有'},
                {'carrier': '私'},
            ],
            [
                understand('s2-listen-kke', 'listen', [YAKUSOKU_KKE], [NAMAE_KKE], [YOUSHOKU_TTE]),
                understand('s2-read-toka', 'read', [SUIITSU_TOKA], [WATASHI_NANKA], [BUTAMAN_NANKA]),
                p.carrier_q('s2-carrier-youshoku', 'youshoku', ['youshoku', 'butaman', 'panya']),
                p.carrier_q('s2-carrier-yuumei', 'yuumei', ['yuumei', 'majime', 'youshoku']),
                p.carrier_q('s2-carrier-watashi', 'self', ['self', 'yuumei', 'oshaberi']),
                p.write(
                    's2-write-kke',
                    'tte-kke',
                    '{tomorrow}の{yakusoku}、{nanji-k65}{dakkek65}',
                    'Tanyakan sambil memastikan ingatan: janji besok itu jam berapa ya tadi?',
                    'Ask while checking your memory: what time was our plan tomorrow again?',
                ),
                p.write(
                    's2-write-nanka',
                    'toka-nanka',
                    '{self}なんか、{oshaberi}ばかりで{majime}じゃないよ',
                    'Katakan dengan merendah santai bahwa orang seperti dirimu cuma banyak mengobrol, tidak serius.',
                    'Say modestly and casually that someone like you just chats all the time and is not serious.',
                ),
                match('s2-match-chat', groups['chat']),
                match('s2-match-casual', groups['casual']),
            ],
        ),
        step(
            'three',
            'Kontras bentuk baku vs lisan',
            'Contrast: standard vs casual spoken forms',
            [
                {'words': ['tabeteshimatta', 'katteoku', 'ikanakereba', 'toitteita']},
            ],
            [
                # Kontras eksplisit G9: baku (てしまった/ておく/なければ/と言っていた) vs lisan (ちゃう/とく/なきゃ/って)
                understand('s3-read-baku-chau', 'read', [BUTAMAN_CHAU], [CONTRAST_BAKU_SHIMAU], [PAN_TOKU]),
                understand('s3-listen-baku-oku', 'listen', [CONTRAST_BAKU_OKU], [PAN_TOKU], [CONTRAST_BAKU_NAKEREBA]),
                understand('s3-read-baku-itte', 'read', [CONTRAST_BAKU_ITTE], [FRIEND_ITTETA], [YOUSHOKU_TTE]),
                p.write(
                    's3-write-toku',
                    'kogo-shukuyaku',
                    '{tomorrow}のために{panya}で{bread}を{kattoku}',
                    'Katakan dengan bentuk lisan ringkas bahwa demi besok kamu akan beli roti duluan di toko roti.',
                    'Say using the casual contraction that for tomorrow you will buy bread ahead of time at the bakery.',
                ),
                p.write(
                    's3-write-itteta',
                    'tte-kke',
                    '{friend}が{keekiya}へいくって{itteta}',
                    'Katakan secara santai bahwa teman tadi bilang katanya mau pergi ke toko kue.',
                    'Say casually that your friend was saying they are going to the cake shop.',
                ),
                match('s3-match-contract', groups['forms-contract']),
                match('s3-match-quote', groups['forms-quote']),
            ],
        ),
        step(
            'four',
            'Nongkrong di kafe dekat Nankinmachi',
            'Hanging out at a cafe near Nankinmachi',
            [],
            [
                understand('s4-listen-cafe', 'listen', [CAFE_1, CAFE_2], [SUIITSU_TOKA, BUTAMAN_CHAU], [YAKUSOKU_KKE, SHITTERU_LINE]),
                understand('s4-read-cafe3', 'read', [CAFE_3], [PAN_TOKU], [NAMAE_KKE]),
                p.write(
                    's4-write-cafe2',
                    'tte-kke',
                    '{jitsuwa}{chuukagai}の{butaman}とか{youshoku}とか、{meccha}{oishiitte}',
                    'Ceritakan kepada teman bahwa sebenarnya katanya makanan seperti bakpao Chinatown dan makanan gaya Barat enak banget.',
                    'Tell your friend that actually they say Chinatown steamed buns and Western food and such are super delicious.',
                ),
                p.write(
                    's4-write-cafe3',
                    'toka-nanka',
                    '{panya}とか{keekiya}とか、{suiitsu}の{shop}が{ooi-k65}って',
                    'Katakan bahwa katanya banyak toko dessert seperti toko roti, toko kue, dan lainnya.',
                    'Say that they hear there are many dessert shops like bakeries, cake shops, and so on.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan obrolan santai Kobe',
            'Kobe casual chat challenge',
            [],
            [
                p.write(
                    'palm-contract',
                    'kogo-shukuyaku',
                    '{kafe}のまえで{photo}を{totteta}',
                    'Katakan secara santai bahwa tadi kamu sedang memotret foto di depan kafe.',
                    'Say casually that you were taking photos in front of the cafe.',
                ),
                p.write(
                    'palm-tte',
                    'tte-kke',
                    '{chuukagai}の{youshoku}は{meccha}{oishiitte}',
                    'Katakan secara santai bahwa katanya makanan gaya Barat di dekat Chinatown enak banget.',
                    'Say casually that they say the Western-style food near Chinatown is super delicious.',
                ),
                p.write(
                    'palm-toka',
                    'toka-nanka',
                    '{jitsuwa}{butaman}なんか{delicious}よ、{maane}',
                    'Katakan secara santai bahwa sebenarnya camilan seperti bakpao kukus enak lho, yah begitulah.',
                    'Say casually that actually something like steamed pork buns is delicious—well, kind of.',
                ),
                understand('palm-listen', 'listen', [CAFE_2, CAFE_3], [CONTRAST_BAKU_ITTE, EIGA_TERU], [BUTAMAN_NANKA, CONTRAST_BAKU_SHIMAU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-contract',
                    'kogo-shukuyaku',
                    '{yakusoku}があるから、もう{chuukagai}へ{ikanakya}',
                    'Katakan secara santai bahwa karena ada janji kamu sudah harus pergi ke Chinatown.',
                    'Say casually that since you have a promise to keep you gotta head to Chinatown now.',
                ),
                p.write(
                    'rev-kke',
                    'tte-kke',
                    '{tomorrow}の{yakusoku}、{nanji-k65}{dakkek65}',
                    'Tanyakan sambil memastikan ingatan: janji besok itu jam berapa ya tadi?',
                    'Ask while checking your memory: what time was our plan tomorrow again?',
                ),
                p.write(
                    'rev-toka',
                    'toka-nanka',
                    '{self}なんか、{oshaberi}ばかりで{majime}じゃないよ',
                    'Katakan dengan merendah santai bahwa orang seperti dirimu cuma banyak mengobrol, tidak serius.',
                    'Say modestly and casually that someone like you just chats all the time and is not serious.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_BAKU_OKU, CAFE_1], [CONTRAST_BAKU_NAKEREBA, NAMAE_KKE], [SHASHIN_TERU, SUIITSU_TOKA]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw65():
    return _build()


if __name__ == '__main__':
    PAW65 = build_paw65()
    print(PAW65['id'], len(PAW65['words']), [c['char'] for c in PAW65['carriers']])
