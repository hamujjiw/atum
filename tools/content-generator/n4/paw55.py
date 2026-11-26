"""Paw 55 (Kota 4 Kobe · Tahap 2 · Tetangga & Paket): Tolong, Ya (〜てほしい / 〜てもらいたい / 〜ように言われた).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-55 ← k4-u3):
- 3 pola tata bahasa: `te-hoshii`, `te-moraitai`, `you-ni-iwareta`.
- 6 kanji baru slot 3 Kobe (`kanji_kobe.py`): 貸 (貸す), 借 (借りる), 返 (返す), 伝 (伝える), 隣 (隣), 親 (親).
- 15 kosakata kunci baru Kobe (14 kata blueprint + `oya` untuk pembawa `親`, ditambah kata bentukan `-te`/`-nai`/lapor + rujukan silang kata lama `next-door`, `rain`, `friend`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-55 ---
        kobe_word('rusu', 'るす', 'tidak di rumah, kosong', 'away from home', '留守'),
        kobe_word('takuhaibin', 'たくはいびん', 'paket kurir', 'home delivery parcel', '宅配便'),
        kobe_word('osusowake', 'おすそわけ', 'berbagi makanan dengan tetangga', 'sharing food with neighbors', 'お裾分け'),
        kobe_word('beranda', 'ベランダ', 'balkon', 'balcony'),
        kobe_word('sentakumono', 'せんたくもの', 'cucian', 'laundry', '洗濯物'),
        kobe_word('chuushajou', 'ちゅうしゃじょう', 'tempat parkir', 'parking lot', '駐車場'),
        kobe_word('urusai', 'うるさい', 'berisik', 'noisy, loud'),
        kobe_word('azukaru-v', 'あずかる', 'menjaga sementara, dititipi', 'to keep, to look after', '預かる'),
        kobe_word('tsutaeru-v', 'つたえる', 'menyampaikan pesan', 'to convey, to pass on', '伝える'),
        kobe_word('kasu-v', 'かす', 'meminjamkan', 'to lend', '貸す'),
        kobe_word('kariru-v', 'かりる', 'meminjam', 'to borrow', '借りる'),
        kobe_word('kaesu-v', 'かえす', 'mengembalikan', 'to return, to give back', '返す'),
        kobe_word('wazawaza', 'わざわざ', 'repot-repot, sengaja datang', 'going out of one\'s way'),
        kobe_word('otagaisama', 'おたがいさま', 'sama-sama saling membantu', 'we are all in the same boat', 'お互い様'),
        kobe_word('oya', 'おや', 'orang tua', 'parent', '親'),
        # --- Kata bentukan untuk pola てほしい / てもらいたい / ように言われた ---
        form('kashite', 'かして', 'meminjamkan (bentuk -te)', 'lend (-te)', '貸して'),
        form('kaeshite', 'かえして', 'mengembalikan (bentuk -te)', 'return (-te)', '返して'),
        form('azukatte', 'あずかって', 'menjaga titipan (bentuk -te)', 'look after (-te)', '預かって'),
        form('tsutaete', 'つたえて', 'menyampaikan (bentuk -te)', 'pass on (-te)', '伝えて'),
        form('irete-kobe', 'いれて', 'memasukkan (bentuk -te)', 'bring inside (-te)', '入れて'),
        form('torikonde', 'とりこんで', 'mengangkat cucian (bentuk -te)', 'take in laundry (-te)', '取り込んで'),
        form('tomete-kobe', 'とめて', 'memarkir (bentuk -te)', 'park (-te)', '止めて'),
        form('tomenai', 'とめない', 'tidak memarkir (bentuk -nai)', 'not park (-nai)', '止めない'),
        form('sawaganaide', 'さわがないで', 'jangan berisik (-naide)', 'not make noise (-naide)', '騒がないで'),
        form('wasurenaide', 'わすれないで', 'jangan lupa (-naide)', 'not forget (-naide)', '忘れないで'),
        form('iwaremashita', 'いわれました', 'diberi tahu / disuruh (pasif)', 'was told', '言われました'),
        form('tanomaremashita-kobe', 'たのまれました', 'dimintai tolong (pasif)', 'was asked to', '頼まれました'),
        form('tsutaemasu', 'つたえます', 'menyampaikan (sopan)', 'will pass on (polite)', '伝えます'),
        form('karitai', 'かりたい', 'ingin meminjam (keinginan sendiri)', 'want to borrow', '借りたい'),
    ]

    p = KobePaw(
        55,
        text('Tolong, ya', 'Requests & relaying messages'),
        words,
        [],
        {
            'te-hoshii': {
                'title': 'NにVてほしいです・Vないでほしいです',
                'reason': text(
                    'Pakai NにVてほしいです untuk berharap orang lain melakukan sesuatu, atau Vないでほしいです untuk berharap orang lain tidak melakukannya.',
                    'Use NにVてほしいです to express wanting someone else to do something, or Vないでほしいです to want them not to do it.',
                ),
            },
            'te-moraitai': {
                'title': 'NにVてもらいたいです・Vてもらいたいんですが',
                'reason': text(
                    'Pakai Vてもらいたい(んですが) untuk meminta bantuan kepada orang lain dengan nada lebih halus dan sopan dibanding てほしい.',
                    'Use Vてもらいたい(んですが) to ask for a favor more softly and politely than てほしい.',
                ),
            },
            'you-ni-iwareta': {
                'title': 'V(kamus/ない)ように言われました・頼まれました・伝えます',
                'reason': text(
                    'Pakai bentuk kamus/ない + ように言われました / 頼まれました / 伝えます untuk melaporkan atau meneruskan pesan dan permintaan secara tidak langsung.',
                    'Use dictionary/ない form + ように言われました / 頼まれました / 伝えます to report or relay an indirect request or instruction.',
                ),
            },
        },
        prev='paw-54',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('貸', 'kasu-v', 'か'),
        p.make_carrier('借', 'kariru-v', 'か'),
        p.make_carrier('返', 'kaesu-v', 'かえ'),
        p.make_carrier('伝', 'tsutaeru-v', 'つた'),
        p.make_carrier('隣', 'next-door', 'となり'),
        p.make_carrier('親', 'oya', 'おや'),
    ]

    # --- Langkah 1: te-hoshii (berharap orang lain melakukan / tidak melakukan sesuatu) ---
    TAKUHAI_HOSHII = L('{rusu}のとき、{takuhaibin}を{azukatte}ほしいです',
                       'Saat saya tidak di rumah, saya harap kamu mau dititipi paket kurir.',
                       'When I am away, I would like you to hold the delivery parcel.', 'te-hoshii')
    KASA_KASHITE = L('{friend}に{umbrella}を{kashite}ほしいです',
                     'Saya harap teman mau meminjamkan payung.',
                     'I want my friend to lend me an umbrella.', 'te-hoshii')
    HON_KAESHITE = L('{tomorrow}までに{book}を{kaeshite}ほしいです',
                     'Saya harap kamu mengembalikan bukunya paling lambat besok.',
                     'I want you to return the book by tomorrow.', 'te-hoshii')
    URUSAI_NAIDE = L('{night}は{urusai}ので、{sawaganaide}ほしいです',
                     'Karena malam berisik, saya harap jangan membuat gaduh.',
                     'Since it is loud at night, I would like you not to make noise.', 'te-hoshii')
    WASURENAIDE_H = L('{kagi}を{wasurenaide}ほしいです',
                      'Saya harap kamu tidak melupakan kuncinya.',
                      'I want you not to forget the key.', 'te-hoshii')
    OYA_TSUTAETE = L('{oya}に{juusho}を{tsutaete}ほしいです',
                     'Saya harap kamu menyampaikan alamat itu kepada orang tua.',
                     'I want you to pass the address on to my parents.', 'te-hoshii')

    # --- Langkah 2: te-moraitai & you-ni-iwareta (minta tolong halus & titip pesan) ---
    SENTAKU_MORAITAI = L('{rain}なので、{beranda}の{sentakumono}を{torikonde}もらいたいんですが',
                         'Karena hujan, bolehkah saya minta tolong mengangkat cucian di balkon?',
                         'Since it is raining, could I ask you to bring in the laundry on the balcony?', 'te-moraitai')
    AZUKATTE_MORAITAI = L('{next-door}の{person}に{takuhaibin}を{azukatte}もらいたいです',
                          'Saya ingin minta tolong tetangga sebelah menjaga titipan paket kurir.',
                          'I would like to ask my next-door neighbor to hold the parcel.', 'te-moraitai')
    TSUTAETE_MORAITAI = L('{friend}に{osusowake}のことを{tsutaete}もらいたいんですが',
                          'Bolehkah saya minta tolong menyampaikan soal makanan berbagi ini ke teman?',
                          'Could I ask you to tell our friend about this shared food?', 'te-moraitai')
    CHUUSHA_IWARETA = L('{chuushajou}に{tomenai}ように{iwaremashita}',
                        'Saya diberi tahu agar tidak memarkir di tempat parkir itu.',
                        'I was told not to park in that parking lot.', 'you-ni-iwareta')
    KAESU_TANOMARETA = L('{next-door}から{book}を{kaesu-v}ように{tanomaremashita-kobe}',
                         'Saya dimintai tolong oleh tetangga sebelah untuk mengembalikan buku.',
                         'I was asked by next door to return the book.', 'you-ni-iwareta')
    OYA_TSUTAEMASU = L('{oya}へ{tomorrow}{return-v}ように{tsutaemasu}',
                       'Saya akan menyampaikan pesan kepada orang tua agar pulang besok.',
                       'I will relay the message to my parents to come home tomorrow.', 'you-ni-iwareta')

    # --- Langkah 3: Kontras G9 keinginan diri (〜たい) vs harapan ke orang lain (〜てほしい / 〜てもらいたい) ---
    CONTRAST_SELF = L('{self}は{friend}から{book}を{karitai}んですが',
                      'Saya sendiri ingin meminjam buku dari teman.',
                      'I myself want to borrow a book from my friend.', 'te-moraitai')
    CONTRAST_OTHER = L('{friend}に{book}を{kashite}ほしいです',
                       'Saya berharap teman meminjamkan buku kepada saya.',
                       'I want my friend to lend me a book.', 'te-hoshii')
    CONTRAST_POLITE = L('{friend}に{book}を{kashite}もらいたいんですが',
                        'Bolehkah saya minta tolong teman meminjamkan buku (lebih halus)?',
                        'Could I politely ask my friend to lend me a book?', 'te-moraitai')
    CONTRAST_RELAY = L('{takuhaibin}を{irete-kobe}おくように{tanomaremashita-kobe}',
                       'Saya dimintai tolong agar memasukkan paket kurir ke dalam.',
                       'I was asked to bring the delivery parcel inside.', 'you-ni-iwareta')

    # --- Langkah 4: Obrolan di lorong apartemen Kobe ---
    HALL_1 = L('{wazawaza}{osusowake}を{tsutaete}もらいたいです',
               'Maaf merepotkan, saya ingin minta tolong meneruskan makanan berbagi ini.',
               'Sorry for the trouble, I would like to ask you to pass along this shared food.', 'te-moraitai')
    HALL_2 = L('{otagaisama}です、{rusu}のときは{azukatte}ほしいです',
               'Sama-sama saling membantu; kalau saya sedang tidak di rumah, tolong bantu titip juga ya.',
               'We all help each other out; when I am away, I would like you to hold mine too.', 'te-hoshii')
    HALL_3 = L('{beranda}の{sentakumono}を{torikonde}おくように{iwaremashita}',
               'Saya diberi tahu agar mengangkat cucian di balkon lebih dulu.',
               'I was told to take in the laundry from the balcony.', 'you-ni-iwareta')

    groups = {
        'parcel': ['rusu', 'takuhaibin', 'osusowake', 'azukaru-v', 'wazawaza'],
        'balcony': ['beranda', 'sentakumono', 'chuushajou', 'urusai', 'otagaisama'],
        'exchange': ['kasu-v', 'kariru-v', 'kaesu-v', 'tsutaeru-v', 'oya'],
        'forms-a': ['kashite', 'kaeshite', 'azukatte', 'tsutaete', 'karitai'],
        'forms-b': ['irete-kobe', 'torikonde', 'tomete-kobe', 'tomenai', 'sawaganaide'],
        'forms-c': ['wasurenaide', 'iwaremashita', 'tanomaremashita-kobe', 'tsutaemasu'],
    }

    steps = [
        step(
            'one',
            'Berharap tolong lakukan / jangan',
            'Wanting others to do / not do',
            [
                {'words': [*groups['parcel'], 'kasu-v', 'kariru-v', 'kaesu-v', 'urusai', 'oya', 'tsutaeru-v', *groups['forms-a'], 'sawaganaide', 'wasurenaide']},
                p.pattern(
                    'te-hoshii',
                    'Pakai NにVてほしいです saat berharap orang lain melakukan sesuatu, dan Vないでほしいです saat berharap tidak melakukan sesuatu: るすのとき、たくはいびんをあずかってほしいです.',
                    'Use NにVてほしいです when you want someone else to do something, and Vないでほしいです when you want them not to: るすのとき、たくはいびんをあずかってほしいです.',
                    TAKUHAI_HOSHII,
                    URUSAI_NAIDE,
                ),
                {'carrier': '貸'},
                {'carrier': '借'},
                {'carrier': '返'},
            ],
            [
                understand('s1-listen-takuhai', 'listen', [TAKUHAI_HOSHII], [KASA_KASHITE], [HON_KAESHITE]),
                understand('s1-read-naide', 'read', [URUSAI_NAIDE], [WASURENAIDE_H], [OYA_TSUTAETE]),
                p.carrier_q('s1-carrier-kasu', 'kasu-v', ['kasu-v', 'kariru-v', 'kaesu-v']),
                p.carrier_q('s1-carrier-kariru', 'kariru-v', ['kariru-v', 'kasu-v', 'kaesu-v']),
                p.carrier_q('s1-carrier-kaesu', 'kaesu-v', ['kaesu-v', 'kasu-v', 'kariru-v']),
                p.write(
                    's1-write-takuhai',
                    'te-hoshii',
                    '{rusu}のとき、{takuhaibin}を{azukatte}ほしいです',
                    'Katakan bahwa saat kamu tidak di rumah, kamu berharap paket kurir dijaga sementara.',
                    'Say that when you are away, you want the delivery parcel looked after.',
                ),
                p.write(
                    's1-write-kaeshite',
                    'te-hoshii',
                    '{tomorrow}までに{book}を{kaeshite}ほしいです',
                    'Katakan bahwa kamu berharap bukunya dikembalikan paling lambat besok.',
                    'Say that you want the book returned by tomorrow.',
                ),
                match('s1-match-parcel', groups['parcel']),
                match('s1-match-exchange', groups['exchange']),
                match('s1-match-formsa', groups['forms-a']),
            ],
        ),
        step(
            'two',
            'Minta tolong halus & titip pesan',
            'Polite favors & relaying messages',
            [
                {'words': ['beranda', 'sentakumono', 'chuushajou', 'otagaisama', 'irete-kobe', 'torikonde', 'tomete-kobe', 'tomenai', 'iwaremashita', 'tanomaremashita-kobe', 'tsutaemasu']},
                p.pattern(
                    'te-moraitai',
                    'Pakai Vてもらいたい(んですが) untuk meminta bantuan ke tetangga atau kenalan dengan lebih halus: べらんだのせんたくものをとりこんでもらいたいんですが.',
                    'Use Vてもらいたい(んですが) to ask neighbors or acquaintances for a favor more gently: べらんだのせんたくものをとりこんでもらいたいんですが.',
                    SENTAKU_MORAITAI,
                    AZUKATTE_MORAITAI,
                ),
                p.pattern(
                    'you-ni-iwareta',
                    'Pakai V(kamus/ない)ように言われました / 頼まれました / 伝えます untuk meneruskan perintah atau permintaan tidak langsung: ちゅうしゃじょうにとめないようにいわれました.',
                    'Use V(dict/ない)ように言われました / 頼まれました / 伝えます to relay an indirect request or instruction: ちゅうしゃじょうにとめないようにいわれました.',
                    CHUUSHA_IWARETA,
                    KAESU_TANOMARETA,
                ),
                {'carrier': '伝'},
                {'carrier': '隣'},
                {'carrier': '親'},
            ],
            [
                understand('s2-listen-sentaku', 'listen', [SENTAKU_MORAITAI], [AZUKATTE_MORAITAI], [TSUTAETE_MORAITAI]),
                understand('s2-read-iwareta', 'read', [CHUUSHA_IWARETA], [KAESU_TANOMARETA], [OYA_TSUTAEMASU]),
                p.carrier_q('s2-carrier-tsutaeru', 'tsutaeru-v', ['tsutaeru-v', 'azukaru-v', 'kaesu-v']),
                p.carrier_q('s2-carrier-tonari', 'next-door', ['next-door', 'oya', 'beranda']),
                p.carrier_q('s2-carrier-oya', 'oya', ['oya', 'next-door', 'friend']),
                p.write(
                    's2-write-sentaku',
                    'te-moraitai',
                    '{rain}なので、{beranda}の{sentakumono}を{torikonde}もらいたいんですが',
                    'Minta tolong dengan halus karena hujan agar cucian di balkon diangkat.',
                    'Politely ask for the balcony laundry to be brought in because it is raining.',
                ),
                p.write(
                    's2-write-chuusha',
                    'you-ni-iwareta',
                    '{chuushajou}に{tomenai}ように{iwaremashita}',
                    'Laporkan bahwa kamu diberi tahu agar tidak memarkir di tempat parkir itu.',
                    'Report that you were told not to park in that parking lot.',
                ),
                match('s2-match-balcony', groups['balcony']),
                match('s2-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'three',
            'Kontras keinginan diri vs orang lain',
            'Self desire vs wanting others to act',
            [],
            [
                # Kontras eksplisit G9: 〜たい (saya ingin melakukan) vs 〜てほしい (harapan langsung) vs 〜てもらいたい (minta tolong halus)
                understand('s3-read-contrast-self', 'read', [CONTRAST_SELF], [CONTRAST_OTHER], [CONTRAST_POLITE]),
                understand('s3-listen-contrast-other', 'listen', [CONTRAST_OTHER], [CONTRAST_SELF], [CONTRAST_RELAY]),
                understand('s3-read-contrast-polite', 'read', [CONTRAST_POLITE], [CONTRAST_OTHER], [CONTRAST_RELAY]),
                p.write(
                    's3-write-other',
                    'te-hoshii',
                    '{friend}に{book}を{kashite}ほしいです',
                    'Katakan kamu berharap temanmu meminjamkan buku kepadamu.',
                    'Say that you want your friend to lend you a book.',
                ),
                p.write(
                    's3-write-polite',
                    'te-moraitai',
                    '{friend}に{book}を{kashite}もらいたいんですが',
                    'Minta tolong dengan nada lebih halus agar teman meminjamkan buku.',
                    'Politely ask if your friend could lend you a book.',
                ),
                match('s3-match-formsc', groups['forms-c']),
            ],
        ),
        step(
            'four',
            'Obrolan di lorong apartemen',
            'Chatting in the apartment hallway',
            [],
            [
                understand('s4-listen-hall', 'listen', [HALL_1, HALL_2], [AZUKATTE_MORAITAI, URUSAI_NAIDE], [TSUTAETE_MORAITAI, KASA_KASHITE]),
                understand('s4-read-hall3', 'read', [HALL_3], [CONTRAST_RELAY], [CHUUSHA_IWARETA]),
                p.write(
                    's4-write-hall2',
                    'te-hoshii',
                    '{otagaisama}です、{rusu}のときは{azukatte}ほしいです',
                    'Jawab "sama-sama saling membantu" dan katakan kamu berharap dititipi juga saat rumah kosong.',
                    'Reply that we help each other out, and say you want them to hold your parcel when you are away.',
                ),
                p.write(
                    's4-write-relay',
                    'you-ni-iwareta',
                    '{next-door}から{book}を{kaesu-v}ように{tanomaremashita-kobe}',
                    'Sampaikan bahwa kamu dimintai tolong tetangga sebelah untuk mengembalikan buku.',
                    'Say that you were asked by next door to return the book.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan tetangga & titip pesan',
            'Neighbors & errands challenge',
            [],
            [
                p.write(
                    'palm-hoshii',
                    'te-hoshii',
                    '{night}は{urusai}ので、{sawaganaide}ほしいです',
                    'Katakan karena malam berisik, kamu berharap jangan membuat gaduh.',
                    'Say that because it is loud at night, you would like them not to make noise.',
                ),
                p.write(
                    'palm-moraitai',
                    'te-moraitai',
                    '{next-door}の{person}に{takuhaibin}を{azukatte}もらいたいです',
                    'Katakan kamu ingin minta tolong tetangga sebelah menjaga titipan paket kurir.',
                    'Say you would like to ask your next-door neighbor to look after the delivery parcel.',
                ),
                p.write(
                    'palm-iwareta',
                    'you-ni-iwareta',
                    '{oya}へ{tomorrow}{return-v}ように{tsutaemasu}',
                    'Katakan kamu akan menyampaikan pesan ke orang tua agar pulang besok.',
                    'Say you will pass on the message to your parents to come home tomorrow.',
                ),
                understand('palm-listen', 'listen', [HALL_1, HALL_3], [CONTRAST_OTHER, CHUUSHA_IWARETA], [SENTAKU_MORAITAI, OYA_TSUTAETE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-hoshii',
                    'te-hoshii',
                    '{oya}に{juusho}を{tsutaete}ほしいです',
                    'Katakan kamu berharap alamat itu disampaikan kepada orang tua.',
                    'Say you want the address passed on to your parents.',
                ),
                p.write(
                    'rev-moraitai',
                    'te-moraitai',
                    '{friend}に{osusowake}のことを{tsutaete}もらいたいんですが',
                    'Minta tolong dengan halus agar menyampaikan soal makanan berbagi ini ke teman.',
                    'Politely ask someone to tell your friend about this shared food.',
                ),
                p.write(
                    'rev-iwareta',
                    'you-ni-iwareta',
                    '{beranda}の{sentakumono}を{torikonde}おくように{iwaremashita}',
                    'Laporkan bahwa kamu diberi tahu agar mengangkat cucian di balkon.',
                    'Report that you were told to take in the laundry from the balcony.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_POLITE, HALL_2], [TAKUHAI_HOSHII, KAESU_TANOMARETA], [KASA_KASHITE, OYA_TSUTAEMASU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw55():
    return _build()


if __name__ == '__main__':
    PAW55 = build_paw55()
    print(PAW55['id'], len(PAW55['words']), [c['char'] for c in PAW55['carriers']])
