"""Paw 59 (Kota 4 Kobe · Tahap 4 · Gunung Rokko & Cuaca): Makin Tinggi ke Rokko (〜ば〜ほど / 〜ほど〜ない / 〜ほど・くらい).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-59 ← k4-u7):
- 3 pola tata bahasa: `ba-hodo`, `hodo-nai`, `hodo-kurai-deg`.
- 6 kanji baru slot 7 Kobe (`kanji_kobe.py`): 海 (海), 港 (港), 景 (景色), 色 (景色), 登 (登る), 寒 (寒い).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `umi`, `minato`, `keshiki`, `cold-weather`, `cool`, `kobe`, `pretty`, `tsukareru-v`, `otsukaresama`, `top`, `wind`, `friend`, `night`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-59 ---
        kobe_word('yakei', 'やけい', 'pemandangan malam', 'night view', '夜景'),
        kobe_word('roopuwee', 'ロープウェー', 'kereta gantung', 'ropeway, cable car'),
        kobe_word('choujou', 'ちょうじょう', 'puncak gunung', 'mountain summit', '頂上'),
        kobe_word('haikingu', 'ハイキング', 'mendaki santai', 'hiking'),
        kobe_word('kitsui', 'きつい', 'berat, melelahkan (tanjakan)', 'tough, steep, tiring'),
        kobe_word('saka', 'さか', 'tanjakan, lereng', 'slope, hill', '坂'),
        kobe_word('iki', 'いき', 'napas', 'breath', '息'),
        kobe_word('kuuki', 'くうき', 'udara', 'air, atmosphere', '空気'),
        kobe_word('kuraberu-v', 'くらべる', 'membandingkan', 'to compare', '比べる'),
        kobe_word('zutto', 'ずっと', 'jauh lebih, terus-menerus', 'much more, all along'),
        kobe_word('noboru-v', 'のぼる', 'mendaki, naik', 'to climb, to ascend', '登る'),
        kobe_word('rokkousan', 'ろっこうさん', 'Gunung Rokko', 'Mt. Rokko', '六甲山'),
        kobe_word('sankai-kobe', 'さんぽみち', 'jalur jalan kaki', 'walking trail', '散歩道'),
        kobe_word('koubekou-view', 'てんぼうだい', 'gardu pandang', 'observation deck', '展望台'),
        kobe_word('hodo-kobe', 'ほど', 'sebesar, sampai-sampai, makin', 'to the extent of, as ... as'),
        # --- Kata bentukan untuk pola ば〜ほど / ほど〜ない / ほど・くらい ---
        form('noboreba', 'のぼれば', 'kalau mendaki (bentuk -ba)', 'if climbing (-ba)', '登れば'),
        form('arukeba-kobe', 'あるけば', 'kalau berjalan (bentuk -ba)', 'if walking (-ba)', '歩けば'),
        form('mireba', 'みれば', 'kalau melihat (bentuk -ba)', 'if looking (-ba)', '見れば'),
        form('samukunaru', 'さむくなります', 'menjadi dingin (sopan)', 'gets cold (polite)', '寒くなります'),
        form('suzushikunaru', 'すずしくなります', 'menjadi sejuk (sopan)', 'gets cool (polite)', '涼しくなります'),
        form('kitsukunaru', 'きつくなります', 'menjadi berat/melelahkan (sopan)', 'gets tougher (polite)'),
        form('kireininaru', 'きれいになります', 'menjadi indah (sopan)', 'becomes prettier (polite)'),
        form('arimasen-kobe', 'ありません', 'tidak ada (sopan)', 'there is not (polite)'),
        form('arukenai-kobe', 'あるけない', 'tidak bisa berjalan (potensial negatif)', 'cannot walk', '歩けない'),
        form('tsukaremashita-kobe', 'つかれました', 'lelah (lampau sopan)', 'got tired (polite)', '疲れました'),
        form('samukute', 'さむくて', 'dingin sehingga (-te)', 'cold so (-te)', '寒くて'),
        form('kireru-kobe', 'きれる', 'terengah-engah, habis (napas)', 'run out of (breath)', '切れる'),
        form('kurabemashita', 'くらべました', 'membandingkan (lampau sopan)', 'compared (polite)', '比べました'),
    ]

    p = KobePaw(
        59,
        text('Makin tinggi ke Rokko', 'The higher you climb Rokko'),
        words,
        [],
        {
            'ba-hodo': {
                'title': 'VばVほど・AければAいほど',
                'reason': text(
                    'Pakai VばVほど (atau AければAいほど) untuk perbandingan bertingkat "makin ~, makin ~" seiring meningkatnya tindakan atau keadaan.',
                    'Use VばVほど (or AければAいほど) to express proportional change: "the more ~, the more ~".',
                ),
            },
            'hodo-nai': {
                'title': 'Nほど〜ない・ありません',
                'reason': text(
                    'Pakai Nほど〜ない untuk menyatakan tidak ada hal lain yang menandingi N ("tidak ada yang se-~ N"), atau A tidak se-~ N.',
                    'Use Nほど〜ない to state that nothing matches N ("nothing is as ~ as N"), or that A is not as ~ as N.',
                ),
            },
            'hodo-kurai-deg': {
                'title': 'V(biasa)/Nほど・くらい',
                'reason': text(
                    'Pakai ほど untuk menyatakan derajat tinggi/ekstrem ("sampai-sampai ~"), sedangkan くらい dipakai untuk perkiraan kadar yang lebih ringan.',
                    'Use ほど for a high or extreme degree ("to the extent that ~"), whereas くらい expresses a milder approximate degree.',
                ),
            },
        },
        prev='paw-58',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('海', 'umi', 'うみ'),
        p.make_carrier('港', 'minato', 'みなと'),
        p.make_carrier('景', 'keshiki', 'け'),
        p.make_carrier('色', 'keshiki', 'しき'),
        p.make_carrier('登', 'noboru-v', 'のぼ'),
        p.make_carrier('寒', 'cold-weather', 'さむ'),
    ]

    # --- Langkah 1: ba-hodo (makin mendaki Rokko makin sejuk/dingin/indah) ---
    NOBOREBA_SAMUI = L('{top}へ{noboreba}{noboru-v}{hodo-kobe}、{samukunaru}',
                       'Makin mendaki ke atas, udara makin menjadi dingin.',
                       'The higher you climb up, the colder it gets.', 'ba-hodo')
    ROKKOU_SUZUSHII = L('{rokkousan}は{noboreba}{noboru-v}{hodo-kobe}、{kuuki}が{suzushikunaru}',
                        'Di Gunung Rokko, makin tinggi mendaki, udaranya makin sejuk.',
                        'On Mt. Rokko, the higher you climb, the cooler the air becomes.', 'ba-hodo')
    SAKA_KITSUI = L('{saka}を{arukeba-kobe}{walk-v}{hodo-kobe}、{kitsukunaru}',
                    'Makin berjalan menanjak di lereng, rasanya makin berat.',
                    'The further you walk up the slope, the tougher it gets.', 'ba-hodo')
    YAKEI_MIREBA = L('{minato}の{yakei}は{mireba}{watch-v}{hodo-kobe}、{kireininaru}',
                     'Pemandangan malam pelabuhan makin dilihat makin indah.',
                     'The more you look at the harbor night view, the prettier it becomes.', 'ba-hodo')
    UMI_KESHIKI = L('{choujou}から{umi}と{minato}の{keshiki}を{kurabemashita}',
                    'Dari puncak gunung saya membandingkan pemandangan laut dan pelabuhan.',
                    'From the summit I compared the view of the sea and the harbor.', 'ba-hodo')
    ROOPUWEE_LINE = L('{haikingu}は{roopuwee}より{zutto}{kitsui}です',
                      'Mendaki santai jauh lebih melelahkan daripada naik kereta gantung.',
                      'Hiking is much tougher than taking the ropeway.', 'ba-hodo')

    # --- Langkah 2: hodo-nai & hodo-kurai-deg (tidak ada seindah & sampai-sampai) ---
    KOBE_HODO_NAI = L('{kobe}の{yakei}{hodo-kobe}{pretty}な{keshiki}は{arimasen-kobe}',
                      'Tidak ada pemandangan yang seindah pemandangan malam Kobe.',
                      'There is no scenery as beautiful as the night view of Kobe.', 'hodo-nai')
    ROKKOU_HODO_NAI = L('{rokkousan}{hodo-kobe}{kuuki}が{cool}ところは{arimasen-kobe}',
                        'Tidak ada tempat yang udaranya sesejuk Gunung Rokko.',
                        'There is no place with air as cool as Mt. Rokko.', 'hodo-nai')
    UMI_HODO_NAI = L('{today}は{yesterday}{hodo-kobe}{cold-weather}ではありません',
                     'Hari ini tidak sedingin kemarin.',
                     'Today is not as cold as yesterday.', 'hodo-nai')
    ARUKENAI_HODO = L('{arukenai-kobe}{hodo-kobe}{tsukaremashita-kobe}',
                      'Saya lelah sampai-sampai tidak bisa berjalan lagi.',
                      'I got so tired that I could not walk anymore.', 'hodo-kurai-deg')
    IKI_HODO = L('{iki}が{kireru-kobe}{hodo-kobe}{saka}を{noboru-v}のは{kitsui}です',
                 'Mendaki tanjakan sampai napas terengah-engah itu berat.',
                 'Climbing the slope until you run out of breath is tough.', 'hodo-kurai-deg')
    SAMUKUTE_KURAI = L('{choujou}は{cold-weather}くらい{wind}が{tsuyoi-a}です',
                       'Di puncak gunung anginnya kencang sampai terasa dingin.',
                       'At the summit the wind is strong enough to feel cold.', 'hodo-kurai-deg')

    # --- Langkah 3: Kontras perbandingan G9 (より〜のほうが vs ほど〜ない; くらい ringan vs ほど ekstrem) ---
    CONTRAST_YORI = L('{sankai-kobe}より{roopuwee}のほうが{zutto}{fast-a}です',
                      'Kereta gantung jauh lebih cepat daripada jalur jalan kaki (perbandingan langsung).',
                      'The ropeway is much faster than the walking trail (direct comparison).', 'hodo-nai')
    CONTRAST_HODO = L('{sankai-kobe}は{roopuwee}{hodo-kobe}{fast-a}ではありません',
                      'Jalur jalan kaki tidak secepat kereta gantung (perbandingan negatif).',
                      'The walking trail is not as fast as the ropeway (negative comparison).', 'hodo-nai')
    CONTRAST_DEG_HODO = L('{koubekou-view}で{arukenai-kobe}{hodo-kobe}{tsukaremashita-kobe}',
                          'Di gardu pandang saya lelah sampai-sampai tidak bisa berjalan (derajat ekstrem).',
                          'At the observation deck I was tired to the point of not walking (extreme degree).', 'hodo-kurai-deg')
    CONTRAST_DEG_KURAI = L('{saka}はすこし{iki}がきれるくらい{kitsui}です',
                           'Tanjakannya cukup berat sampai napas agak terengah (kadar lebih ringan).',
                           'The slope is tough enough to get slightly out of breath (milder degree).', 'hodo-kurai-deg')

    # --- Langkah 4: Di puncak Gunung Rokko menikmati pemandangan malam Kobe ---
    ROKKOU_CHAT_1 = L('{choujou}へ{noboreba}{noboru-v}{hodo-kobe}、{umi}と{minato}の{keshiki}が{kireininaru}',
                      'Makin tinggi mendaki ke puncak, pemandangan laut dan pelabuhan makin indah.',
                      'The higher we climb to the summit, the prettier the sea and harbor view becomes.', 'ba-hodo')
    ROKKOU_CHAT_2 = L('{koubekou-view}からの{yakei}{hodo-kobe}{pretty}な{keshiki}は{arimasen-kobe}',
                      'Tidak ada pemandangan seindah pemandangan malam dari gardu pandang ini.',
                      'There is no view as beautiful as the night view from this observation deck.', 'hodo-nai')
    ROKKOU_CHAT_3 = L('{haikingu}、{otsukaresama}、{arukenai-kobe}{hodo-kobe}{tsukaremashita-kobe}',
                      'Kerja bagus mendakinya, saya lelah sampai tidak bisa jalan lagi.',
                      'Good job on the hike, I am tired to the point I cannot walk.', 'hodo-kurai-deg')

    groups = {
        'rokko': ['yakei', 'roopuwee', 'choujou', 'haikingu', 'rokkousan'],
        'climb': ['kitsui', 'saka', 'iki', 'kuuki', 'noboru-v'],
        'compare': ['kuraberu-v', 'zutto', 'sankai-kobe', 'koubekou-view', 'hodo-kobe'],
        'forms-a': ['noboreba', 'arukeba-kobe', 'mireba', 'samukunaru', 'suzushikunaru', 'kitsukunaru'],
        'forms-b': ['kireininaru', 'arimasen-kobe', 'arukenai-kobe', 'tsukaremashita-kobe', 'samukute', 'kireru-kobe', 'kurabemashita'],
    }

    steps = [
        step(
            'one',
            'Makin naik makin sejuk',
            'The higher, the cooler',
            [
                {'words': [*groups['rokko'], 'kuuki', 'noboru-v', 'hodo-kobe', 'noboreba', 'arukeba-kobe', 'mireba', 'samukunaru', 'suzushikunaru', 'kireininaru']},
                p.pattern(
                    'ba-hodo',
                    'Pakai VばVほど untuk menyatakan perbandingan bertingkat "makin ~, makin ~": うえへのぼればのぼるほど、さむくなります.',
                    'Use VばVほど to express "the more ~, the more ~": うえへのぼればのぼるほど、さむくなります.',
                    NOBOREBA_SAMUI,
                    ROKKOU_SUZUSHII,
                ),
                {'carrier': '海'},
                {'carrier': '港'},
                {'carrier': '景'},
            ],
            [
                understand('s1-listen-noboreba', 'listen', [NOBOREBA_SAMUI], [ROKKOU_SUZUSHII], [YAKEI_MIREBA]),
                understand('s1-read-rokkou', 'read', [ROKKOU_SUZUSHII], [NOBOREBA_SAMUI], [ROKKOU_CHAT_1]),
                p.carrier_q('s1-carrier-umi', 'umi', ['umi', 'minato', 'keshiki']),
                p.carrier_q('s1-carrier-minato', 'minato', ['minato', 'umi', 'yakei']),
                p.write(
                    's1-write-noboreba',
                    'ba-hodo',
                    '{top}へ{noboreba}{noboru-v}{hodo-kobe}、{samukunaru}',
                    'Katakan bahwa makin mendaki ke atas, udara makin menjadi dingin.',
                    'Say that the higher you climb up, the colder it gets.',
                ),
                p.write(
                    's1-write-rokkou',
                    'ba-hodo',
                    '{rokkousan}は{noboreba}{noboru-v}{hodo-kobe}、{kuuki}が{suzushikunaru}',
                    'Katakan bahwa di Gunung Rokko, makin tinggi mendaki, udaranya makin sejuk.',
                    'Say that on Mt. Rokko, the higher you climb, the cooler the air becomes.',
                ),
                match('s1-match-rokko', groups['rokko']),
            ],
        ),
        step(
            'two',
            'Tidak ada seindah pemandangan malam Kobe',
            'Nothing as pretty as Kobe night view',
            [
                {'words': ['kitsui', 'saka', 'iki', 'kuraberu-v', 'zutto', 'sankai-kobe', 'koubekou-view', 'kitsukunaru', 'arimasen-kobe', 'arukenai-kobe', 'tsukaremashita-kobe', 'samukute', 'kireru-kobe', 'kurabemashita']},
                p.pattern(
                    'hodo-nai',
                    'Pakai Nほど〜ありません untuk menyatakan tidak ada yang se-~ N: こうべのやけいほどきれいなけしきはありません.',
                    'Use Nほど〜ありません to say nothing is as ~ as N: こうべのやけいほどきれいなけしきはありません.',
                    KOBE_HODO_NAI,
                    ROKKOU_HODO_NAI,
                ),
                p.pattern(
                    'hodo-kurai-deg',
                    'Pakai V(biasa)ほど untuk menyatakan derajat tinggi "sampai-sampai ~": あるけないほどつかれました. Untuk kadar lebih ringan, pakai くらい.',
                    'Use V(plain)ほど for an extreme degree ("so much that ~"): あるけないほどつかれました. For a milder degree, use くらい.',
                    ARUKENAI_HODO,
                    IKI_HODO,
                ),
                {'carrier': '色'},
                {'carrier': '登'},
                {'carrier': '寒'},
            ],
            [
                understand('s2-listen-kobe-hodo', 'listen', [KOBE_HODO_NAI], [ROKKOU_HODO_NAI], [UMI_HODO_NAI]),
                understand('s2-read-arukenai', 'read', [ARUKENAI_HODO], [IKI_HODO], [SAMUKUTE_KURAI]),
                p.carrier_q('s2-carrier-keshiki', 'keshiki', ['keshiki', 'yakei', 'kuuki']),
                p.carrier_q('s2-carrier-noboru', 'noboru-v', ['noboru-v', 'kuraberu-v', 'walk-v']),
                p.carrier_q('s2-carrier-samui', 'cold-weather', ['cold-weather', 'cool', 'kitsui']),
                p.write(
                    's2-write-kobe-hodo',
                    'hodo-nai',
                    '{kobe}の{yakei}{hodo-kobe}{pretty}な{keshiki}は{arimasen-kobe}',
                    'Katakan bahwa tidak ada pemandangan yang seindah pemandangan malam Kobe.',
                    'Say that there is no scenery as beautiful as the night view of Kobe.',
                ),
                p.write(
                    's2-write-arukenai',
                    'hodo-kurai-deg',
                    '{arukenai-kobe}{hodo-kobe}{tsukaremashita-kobe}',
                    'Katakan bahwa kamu lelah sampai-sampai tidak bisa berjalan lagi.',
                    'Say that you got so tired that you could not walk anymore.',
                ),
                match('s2-match-climb', groups['climb']),
                match('s2-match-compare', groups['compare']),
            ],
        ),
        step(
            'three',
            'Kontras perbandingan & derajat',
            'Comparison & degree contrast',
            [],
            [
                # Kontras eksplisit G9: より〜のほうが vs ほど〜ない; ほど ekstrem vs くらい ringan
                understand('s3-read-contrast-hodo', 'read', [CONTRAST_HODO], [CONTRAST_YORI], [UMI_HODO_NAI]),
                understand('s3-listen-contrast-deg', 'listen', [CONTRAST_DEG_HODO], [CONTRAST_DEG_KURAI], [SAMUKUTE_KURAI]),
                understand('s3-read-saka', 'read', [SAKA_KITSUI], [ROOPUWEE_LINE], [UMI_KESHIKI]),
                p.write(
                    's3-write-contrast-hodo',
                    'hodo-nai',
                    '{sankai-kobe}は{roopuwee}{hodo-kobe}{fast-a}ではありません',
                    'Katakan dengan perbandingan negatif bahwa jalur jalan kaki tidak secepat kereta gantung.',
                    'Say using a negative comparison that the walking trail is not as fast as the ropeway.',
                ),
                p.write(
                    's3-write-saka',
                    'ba-hodo',
                    '{saka}を{arukeba-kobe}{walk-v}{hodo-kobe}、{kitsukunaru}',
                    'Katakan bahwa makin berjalan menanjak di lereng, rasanya makin berat.',
                    'Say that the further you walk up the slope, the tougher it gets.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Di puncak Gunung Rokko',
            'At the summit of Mt. Rokko',
            [],
            [
                understand('s4-listen-rokko', 'listen', [ROKKOU_CHAT_1, ROKKOU_CHAT_2], [NOBOREBA_SAMUI, KOBE_HODO_NAI], [SAKA_KITSUI, ROKKOU_HODO_NAI]),
                understand('s4-read-chat3', 'read', [ROKKOU_CHAT_3], [ARUKENAI_HODO], [ROOPUWEE_LINE]),
                p.write(
                    's4-write-chat1',
                    'ba-hodo',
                    '{choujou}へ{noboreba}{noboru-v}{hodo-kobe}、{umi}と{minato}の{keshiki}が{kireininaru}',
                    'Katakan bahwa makin tinggi mendaki ke puncak, pemandangan laut dan pelabuhan makin indah.',
                    'Say that the higher you climb to the summit, the prettier the sea and harbor view becomes.',
                ),
                p.write(
                    's4-write-chat2',
                    'hodo-nai',
                    '{koubekou-view}からの{yakei}{hodo-kobe}{pretty}な{keshiki}は{arimasen-kobe}',
                    'Kagumi di puncak bahwa tidak ada pemandangan seindah pemandangan malam dari gardu pandang.',
                    'Admire at the summit that there is no view as beautiful as the night view from the observation deck.',
                ),
                p.write(
                    's4-write-chat3',
                    'hodo-kurai-deg',
                    '{haikingu}、{otsukaresama}、{arukenai-kobe}{hodo-kobe}{tsukaremashita-kobe}',
                    'Ucapkan terima kasih atas kerja keras mendaki santai dan bilang kamu lelah sampai tidak bisa berjalan.',
                    'Thank your friend for the hike and say you are tired to the point you cannot walk.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Gunung Rokko',
            'Mt. Rokko challenge',
            [],
            [
                p.write(
                    'palm-bahodo',
                    'ba-hodo',
                    '{minato}の{yakei}は{mireba}{watch-v}{hodo-kobe}、{kireininaru}',
                    'Katakan bahwa pemandangan malam pelabuhan makin dilihat makin indah.',
                    'Say that the more you look at the harbor night view, the prettier it becomes.',
                ),
                p.write(
                    'palm-hodonai',
                    'hodo-nai',
                    '{rokkousan}{hodo-kobe}{kuuki}が{cool}ところは{arimasen-kobe}',
                    'Katakan bahwa tidak ada tempat yang udaranya sesejuk Gunung Rokko.',
                    'Say that there is no place with air as cool as Mt. Rokko.',
                ),
                p.write(
                    'palm-deg',
                    'hodo-kurai-deg',
                    '{iki}が{kireru-kobe}{hodo-kobe}{saka}を{noboru-v}のは{kitsui}です',
                    'Katakan bahwa mendaki tanjakan sampai napas terengah-engah itu berat.',
                    'Say that climbing the slope until you run out of breath is tough.',
                ),
                understand('palm-listen', 'listen', [ROKKOU_CHAT_1, ROKKOU_CHAT_3], [YAKEI_MIREBA, CONTRAST_DEG_KURAI], [NOBOREBA_SAMUI, CONTRAST_HODO]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-bahodo',
                    'ba-hodo',
                    '{top}へ{noboreba}{noboru-v}{hodo-kobe}、{samukunaru}',
                    'Katakan bahwa makin mendaki ke atas, udara makin menjadi dingin.',
                    'Say that the higher you climb up, the colder it gets.',
                ),
                p.write(
                    'rev-hodonai',
                    'hodo-nai',
                    '{kobe}の{yakei}{hodo-kobe}{pretty}な{keshiki}は{arimasen-kobe}',
                    'Katakan bahwa tidak ada pemandangan yang seindah pemandangan malam Kobe.',
                    'Say that there is no scenery as beautiful as the night view of Kobe.',
                ),
                p.write(
                    'rev-deg',
                    'hodo-kurai-deg',
                    '{arukenai-kobe}{hodo-kobe}{tsukaremashita-kobe}',
                    'Katakan bahwa kamu lelah sampai-sampai tidak bisa berjalan lagi.',
                    'Say that you got so tired that you could not walk anymore.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_HODO, ROKKOU_CHAT_2], [CONTRAST_YORI, UMI_HODO_NAI], [ROKKOU_SUZUSHII, ARUKENAI_HODO]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw59():
    return _build()


if __name__ == '__main__':
    PAW59 = build_paw59()
    print(PAW59['id'], len(PAW59['words']), [c['char'] for c in PAW59['carriers']])
