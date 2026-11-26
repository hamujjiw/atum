"""Paw 43 (Kota 3 Okayama · Tahap 4 · Kalau dan Supaya): Kalau Begitu (〜ば / 〜ばいいですか / 〜なら).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-43 ← k2-u7):
- 3 pola tata bahasa: `ba`, `ba-ii`, `nara`.
- 6 kanji N4 baru: 急 (急ぐ), 城 (城 / 岡山城), 橋 (橋), 歩 (歩く), 渡 (渡る), 園 (後楽園 / 公園).
- 27 kosakata kunci blueprint (18 kata baru + 9 kata dasar N5/Batch 1 yang dirujuk silang:
  `walk-v`, `cross-v`, `korakuen`, `park`, `corner`, `straight`, `turn-v`, `hours-time`, `near`,
  ditambah bentuk syarat `-ba` & `-nakereba` untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-43 ---
        n4_word('isogu-v', 'いそぐ', 'terburu-buru', 'to hurry', '急ぐ'),
        n4_word('shiro', 'しろ', 'kastel, benteng', 'castle', '城'),
        n4_word('okayamajou', 'おかやまじょう', 'Kastel Okayama', 'Okayama Castle', '岡山城'),
        n4_word('hashi-bridge', 'はし', 'jembatan', 'bridge', '橋'),
        n4_word('kousaten', 'こうさてん', 'persimpangan', 'intersection', '交差点'),
        n4_word('shingou', 'しんごう', 'lampu lalu lintas', 'traffic light', '信号'),
        n4_word('tsukiatari', 'つきあたり', 'ujung jalan', 'end of the street', '突き当たり'),
        n4_word('nyuujouryou', 'にゅうじょうりょう', 'tiket masuk, biaya masuk', 'admission fee', '入場料'),
        n4_word('panfuretto', 'パンフレット', 'brosur, pamflet', 'brochure, pamphlet'),
        n4_word('koinrokkaa', 'コインロッカー', 'loker koin', 'coin locker'),
        n4_word('osusume', 'おすすめ', 'rekomendasi', 'recommendation', 'お勧め'),
        n4_word('yuumei', 'ゆうめい', 'terkenal', 'famous', '有名'),
        n4_word('rekishi', 'れきし', 'sejarah', 'history', '歴史'),
        n4_word('teien', 'ていえん', 'taman tradisional Jepang', 'traditional garden', '庭園'),
        n4_word('rentasaikuru', 'レンタサイクル', 'sewa sepeda', 'rental bicycle'),
        n4_word('maniau-v', 'まにあう', 'sempat, tepat waktu', 'to make it in time', '間に合う'),
        n4_word('atari', 'あたり', 'sekitar sini, daerah sekitar', 'around here, vicinity', '辺り'),
        n4_word('setooohashi', 'せとおおはし', 'Jembatan Seto Ohashi', 'Seto Ohashi Bridge', '瀬戸大橋'),
        # --- Bentuk -ba / -nakereba untuk pola syarat & saran rute ---
        form('isogeba', 'いそげば', 'kalau terburu-buru', 'if you hurry', '急げば'),
        form('isoganakereba', 'いそがなければ', 'kalau tidak buru-buru', "if you don't hurry", '急がなければ'),
        form('arukeba', 'あるけば', 'kalau berjalan kaki', 'if you walk', '歩けば'),
        form('watareba', 'わたれば', 'kalau menyeberang', 'if you cross', '渡れば'),
        form('magareba', 'まがれば', 'kalau belok', 'if you turn', '曲がれば'),
        form('ikeba', 'いけば', 'kalau pergi', 'if you go', '行けば'),
        form('noreba', 'のれば', 'kalau naik', 'if you ride', '乗れば'),
        form('kaeba', 'かえば', 'kalau membeli', 'if you buy', '買えば'),
        form('ireba', 'いれば', 'kalau memasukkan / menaruh', 'if you put in', '入れれば'),
        form('tsukimasu', 'つきます', 'tiba, sampai', 'to arrive', '着きます'),
        form('maniamasu', 'まにあいます', 'sempat, tepat waktu (sopan)', 'will make it in time', '間に合います'),
        form('maniaimasen', 'まにあいません', 'tidak sempat (sopan)', "won't make it in time", '間に合いません'),
        form('miemasu', 'みえます', 'terlihat', 'is visible', '見えます'),
        form('arimasu-v', 'あります', 'ada (benda)', 'there is', '有ります'),
        form('irereba', 'いれれば', 'kalau menaruh di dalam', 'if you put it in', '入れれば'),
    ]

    p = N4Paw(
        43,
        text('Kalau begitu', 'If & as for that'),
        words,
        [],
        {
            'ba': {
                'title': 'V(ば)、〜・Vなければ、〜',
                'reason': text(
                    'Bentuk ば menyatakan syarat umum ("kalau melakukan ~, maka ~"); bentuk negatifnya memakai 〜なければ ("kalau tidak ~").',
                    'The ば-form states a general condition ("if you do ~, then ~"); its negative uses 〜なければ ("if you do not ~").',
                ),
            },
            'ba-ii': {
                'title': '(kata tanya) Vばいいですか',
                'reason': text(
                    'Gabungkan kata tanya (どう・どこ・いつ) dengan bentuk ば + いいですか untuk menanyakan cara atau pilihan terbaik.',
                    'Pair a question word (どう, どこ, いつ) with the ば-form + いいですか to ask for advice or the best way.',
                ),
            },
            'nara': {
                'title': 'N / (biasa)なら、〜',
                'reason': text(
                    'Pakai なら untuk menanggapi topik yang disebut lawan bicara ("kalau soal ~, sebaiknya ~").',
                    'Use なら to respond to a topic raised by the other person ("if it is about ~, then ~").',
                ),
            },
        },
        prev='paw-42',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('急', 'isogu-v', 'いそ'),
        p.make_carrier('城', 'okayamajou', 'じょう', 'shiro'),
        p.make_carrier('橋', 'hashi-bridge', 'はし', 'setooohashi'),
        p.make_carrier('歩', 'walk-v', 'ある'),
        p.make_carrier('渡', 'cross-v', 'わた'),
        p.make_carrier('園', 'korakuen', 'えん', 'park'),
    ]

    # --- Langkah 1: ba (syarat umum & petunjuk jalan Okayama) ---
    ISOGEBA_MANIAU = L('{isogeba}、{train}に{maniamasu}', 'Kalau buru-buru, masih sempat naik kereta.', 'If we hurry, we will make the train.', 'ba')
    ISOGANAKEREBA_NG = L('{isoganakereba}、{hours-time}に{maniaimasen}', 'Kalau tidak buru-buru, tidak akan tepat waktu.', "If we don't hurry, we won't make it on time.", 'ba')
    MASSUGU_ARUKU = L('{straight}{arukeba}、{korakuen}に{tsukimasu}', 'Kalau jalan lurus terus, akan sampai di Taman Korakuen.', 'If you walk straight, you will reach Korakuen Garden.', 'ba')
    HASHI_WATARU = L('{hashi-bridge}を{watareba}、{okayamajou}が{miemasu}', 'Kalau menyeberangi jembatan, Kastel Okayama akan terlihat.', 'If you cross the bridge, you will see Okayama Castle.', 'ba')
    SHINGOU_MAGARU = L('{shingou}を{right}へ{magareba}、{park}が{arimasu-v}', 'Kalau belok kanan di lampu lalu lintas, ada taman.', 'If you turn right at the traffic light, there is a park.', 'ba')
    KADO_MAGARU = L('{kousaten}の{corner}を{left}へ{magareba}、{near}です', 'Kalau belok kiri di tikungan persimpangan, sudah dekat.', 'If you turn left at the intersection corner, it is close.', 'ba')
    TSUKIATARI_BA = L('{tsukiatari}を{right}へ{magareba}、{shiro}が{miemasu}', 'Kalau belok kanan di ujung jalan, kastelnya terlihat.', 'If you turn right at the end of the street, the castle comes into view.', 'ba')

    # --- Langkah 2: ba-ii (bertanya rute & cara terbaik) ---
    DOU_IKEBA = L('{okayamajou}へ{dou}{ikeba}{good}ですか', 'Sebaiknya bagaimana cara pergi ke Kastel Okayama?', 'How should I get to Okayama Castle?', 'ba-ii')
    DOKO_WATAREBA = L('{which-n}{hashi-bridge}を{watareba}{good}ですか', 'Sebaiknya menyeberangi jembatan yang mana?', 'Which bridge should I cross?', 'ba-ii')
    DOKO_KAEBA = L('{nyuujouryou}の{ticket}は{where}で{kaeba}{good}ですか', 'Sebaiknya beli tiket masuk di mana?', 'Where should I buy the admission ticket?', 'ba-ii')
    DOKO_IREREBA = L('{suutsukeesu}は{where}の{koinrokkaa}に{irereba}{good}ですか', 'Sebaiknya koper ditaruh di loker koin sebelah mana?', 'Which coin locker should I put my suitcase in?', 'ba-ii')
    NANI_NOREBA = L('{korakuen}へ{what}に{noreba}{good}ですか', 'Sebaiknya naik apa untuk pergi ke Korakuen?', 'What should I take to go to Korakuen?', 'ba-ii')
    PANFU_DOKO = L('{panfuretto}は{where}で{kaeba}{good}ですか', 'Brosurnya sebaiknya dicari atau dibeli di mana?', 'Where should I get the brochure?', 'ba-ii')

    # --- Langkah 3: nara (rekomendasi berdasarkan topik lawan bicara) ---
    OMIYAGE_NARA = L('{souvenir}なら、{kibidango}が{osusume}です', 'Kalau soal oleh-oleh, rekomendasinya kibidango.', 'If it is souvenirs, I recommend kibidango.', 'nara')
    TEIEN_NARA = L('{teien}なら、{korakuen}が{yuumei}です', 'Kalau soal taman tradisional, Korakuen yang terkenal.', 'If it is a traditional garden, Korakuen is famous.', 'nara')
    REKISHI_NARA = L('{rekishi}なら、{okayamajou}へ{ikeba}{good}です', 'Kalau soal sejarah, sebaiknya pergi ke Kastel Okayama.', 'If you like history, you should go to Okayama Castle.', 'nara')
    ATARI_NARA = L('{this-n}{atari}なら、{rentasaikuru}が{convenient}です', 'Kalau di sekitar sini, sewa sepeda sangat praktis.', 'Around this area, a rental bicycle is convenient.', 'nara')
    SETO_NARA = L('{umi}の{keshiki}なら、{setooohashi}が{osusume}です', 'Kalau soal pemandangan laut, rekomendasinya Jembatan Seto Ohashi.', 'For ocean views, Seto Ohashi Bridge is recommended.', 'nara')
    KAWAI_NARA = L('{okayamajou}へ{go-v}なら、{hashi-bridge}を{watareba}{near}です', 'Kalau mau ke Kastel Okayama, menyeberangi jembatan lebih dekat.', 'If you are going to Okayama Castle, crossing the bridge is closer.', 'nara')

    groups = {
        'landmarks': ['shiro', 'okayamajou', 'hashi-bridge', 'teien', 'setooohashi'],
        'street': ['kousaten', 'shingou', 'tsukiatari', 'atari', 'isogu-v'],
        'tourist': ['nyuujouryou', 'panfuretto', 'koinrokkaa', 'rentasaikuru', 'maniau-v'],
        'recommend': ['osusume', 'yuumei', 'rekishi'],
        'ba-f': ['isogeba', 'isoganakereba', 'arukeba', 'watareba', 'magareba'],
        'ba-ask': ['ikeba', 'noreba', 'kaeba', 'ireba', 'irereba'],
        'result-f': ['tsukimasu', 'maniamasu', 'maniaimasen', 'miemasu', 'arimasu-v'],
    }

    steps = [
        step(
            'one',
            'Kalau berjalan terus...',
            'If you keep going...',
            [
                {'words': [*groups['landmarks'], *groups['street'], *groups['ba-f'], *groups['result-f']]},
                p.pattern(
                    'ba',
                    'Ubah kata kerja ke bentuk ば untuk syarat umum: あるけば (kalau berjalan), わたれば (kalau menyeberang); negatifnya いそがなければ (kalau tidak buru-buru).',
                    'Use the ば-form for general conditions: あるけば (if you walk), わたれば (if you cross); negative いそがなければ (if you do not hurry).',
                    MASSUGU_ARUKU,
                    ISOGANAKEREBA_NG,
                ),
                {'carrier': '急'},
                {'carrier': '城'},
                {'carrier': '橋'},
            ],
            [
                understand('s1-listen-aruku', 'listen', [MASSUGU_ARUKU], [HASHI_WATARU], [SHINGOU_MAGARU]),
                understand('s1-read-isogu', 'read', [ISOGEBA_MANIAU], [ISOGANAKEREBA_NG], [KADO_MAGARU]),
                understand('s1-read-tsukiatari', 'read', [TSUKIATARI_BA], [HASHI_WATARU], [SHINGOU_MAGARU]),
                p.carrier_q('s1-carrier-isogu', 'isogu-v', ['isogu-v', 'walk-v', 'cross-v']),
                p.carrier_q('s1-carrier-shiro', 'okayamajou', ['okayamajou', 'shiro', 'teien']),
                p.carrier_q('s1-carrier-hashi', 'hashi-bridge', ['hashi-bridge', 'kousaten', 'shingou']),
                p.write(
                    's1-write-aruku',
                    'ba',
                    '{straight}{arukeba}、{korakuen}に{tsukimasu}',
                    'Jelaskan arah: kalau jalan lurus terus, akan sampai di Taman Korakuen.',
                    'Give directions: if you walk straight, you will reach Korakuen Garden.',
                ),
                p.write(
                    's1-write-isogu',
                    'ba',
                    '{isogeba}、{train}に{maniamasu}',
                    'Bilang kalau buru-buru, masih sempat naik kereta.',
                    'Say that if we hurry, we will make the train.',
                ),
                match('s1-match-landmarks', groups['landmarks']),
                match('s1-match-street', groups['street']),
                match('s1-match-ba', groups['ba-f']),
                match('s1-match-result', groups['result-f']),
            ],
        ),
        step(
            'two',
            'Sebaiknya bagaimana?',
            'What should I do?',
            [
                {'words': [*groups['tourist'], *groups['ba-ask']]},
                p.pattern(
                    'ba-ii',
                    'Pakai kata tanya + Vばいいですか untuk bertanya cara terbaik: どういけばいいですか (sebaiknya pergi lewat mana/bagaimana?).',
                    'Use a question word + Vばいいですか to ask for the best way: どういけばいいですか (how should I go?).',
                    DOU_IKEBA,
                    DOKO_KAEBA,
                ),
                {'carrier': '歩'},
                {'carrier': '渡'},
                {'carrier': '園'},
            ],
            [
                understand('s2-listen-dou', 'listen', [DOU_IKEBA], [DOKO_WATAREBA], [NANI_NOREBA]),
                understand('s2-read-ticket', 'read', [DOKO_KAEBA], [DOKO_IREREBA], [PANFU_DOKO]),
                p.carrier_q('s2-carrier-aruku', 'walk-v', ['walk-v', 'isogu-v', 'cross-v']),
                p.carrier_q('s2-carrier-wataru', 'cross-v', ['cross-v', 'walk-v', 'turn-v']),
                p.carrier_q('s2-carrier-en', 'korakuen', ['korakuen', 'park', 'teien']),
                p.write(
                    's2-write-dou',
                    'ba-ii',
                    '{okayamajou}へ{dou}{ikeba}{good}ですか',
                    'Tanyakan sebaiknya bagaimana cara pergi ke Kastel Okayama.',
                    'Ask how you should get to Okayama Castle.',
                ),
                p.write(
                    's2-write-doko',
                    'ba-ii',
                    '{nyuujouryou}の{ticket}は{where}で{kaeba}{good}ですか',
                    'Tanyakan sebaiknya beli tiket masuk di mana.',
                    'Ask where you should buy the admission ticket.',
                ),
                match('s2-match-tourist', groups['tourist']),
                match('s2-match-ba-ask', groups['ba-ask']),
            ],
        ),
        step(
            'three',
            'Kalau soal oleh-oleh...',
            'If it is souvenirs...',
            [
                {'words': groups['recommend']},
                p.pattern(
                    'nara',
                    'Pakai Nなら untuk menanggapi topik lawan bicara dan memberi saran: おみやげなら、きびだんごがおすすめです (kalau soal oleh-oleh, rekomendasinya kibidango).',
                    'Use Nなら to pick up the other person\'s topic and recommend something: おみやげなら、きびだんごがおすすめです.',
                    OMIYAGE_NARA,
                    TEIEN_NARA,
                ),
            ],
            [
                understand('s3-listen-nara', 'listen', [OMIYAGE_NARA], [TEIEN_NARA], [ATARI_NARA]),
                understand('s3-read-rekishi', 'read', [REKISHI_NARA], [SETO_NARA], [KAWAI_NARA]),
                p.write(
                    's3-write-omiyage',
                    'nara',
                    '{souvenir}なら、{kibidango}が{osusume}です',
                    'Beri rekomendasi: kalau soal oleh-oleh, rekomendasinya kibidango.',
                    'Recommend: if it is souvenirs, kibidango is recommended.',
                ),
                p.write(
                    's3-write-atari',
                    'nara',
                    '{this-n}{atari}なら、{rentasaikuru}が{convenient}です',
                    'Bilang kalau di sekitar sini, sewa sepeda sangat praktis.',
                    'Say that around this area, a rental bicycle is convenient.',
                ),
                match('s3-match-recommend', groups['recommend']),
            ],
        ),
        step(
            'four',
            'Bertanya jalan ke Korakuen & Kastel',
            'Asking directions to Korakuen & Castle',
            [],
            [
                understand('s4-listen-route1', 'listen', [DOU_IKEBA, HASHI_WATARU], [NANI_NOREBA, MASSUGU_ARUKU], [DOKO_KAEBA, SHINGOU_MAGARU]),
                understand('s4-read-route2', 'read', [KAWAI_NARA, TSUKIATARI_BA], [REKISHI_NARA, TEIEN_NARA], [ATARI_NARA, SETO_NARA]),
                p.write(
                    's4-write-bridge',
                    'ba',
                    '{hashi-bridge}を{watareba}、{okayamajou}が{miemasu}',
                    'Jelaskan rute: kalau menyeberangi jembatan, Kastel Okayama akan terlihat.',
                    'Explain the route: if you cross the bridge, you will see Okayama Castle.',
                ),
                p.write(
                    's4-write-teien',
                    'nara',
                    '{teien}なら、{korakuen}が{yuumei}です',
                    'Tanggapi temanmu: kalau soal taman tradisional, Korakuen yang terkenal.',
                    'Reply to your friend: for traditional gardens, Korakuen is famous.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Korakuen & Kastel',
            'Korakuen & Castle challenge',
            [],
            [
                p.write(
                    'palm-ba',
                    'ba',
                    '{isoganakereba}、{hours-time}に{maniaimasen}',
                    'Bilang kalau tidak buru-buru, tidak akan tepat waktu.',
                    "Say that if we don't hurry, we won't make it on time.",
                ),
                p.write(
                    'palm-ba-ii',
                    'ba-ii',
                    '{which-n}{hashi-bridge}を{watareba}{good}ですか',
                    'Tanyakan sebaiknya menyeberangi jembatan yang mana.',
                    'Ask which bridge you should cross.',
                ),
                p.write(
                    'palm-nara',
                    'nara',
                    '{umi}の{keshiki}なら、{setooohashi}が{osusume}です',
                    'Beri saran: kalau soal pemandangan laut, rekomendasinya Jembatan Seto Ohashi.',
                    'Recommend: for ocean views, Seto Ohashi Bridge is recommended.',
                ),
                understand('palm-listen', 'listen', [DOU_IKEBA, HASHI_WATARU], [OMIYAGE_NARA, ATARI_NARA], [ISOGEBA_MANIAU, MASSUGU_ARUKU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ba',
                    'ba',
                    '{shingou}を{right}へ{magareba}、{park}が{arimasu-v}',
                    'Jelaskan arah: kalau belok kanan di lampu lalu lintas, ada taman.',
                    'Give directions: if you turn right at the traffic light, there is a park.',
                ),
                p.write(
                    'rev-ba-ii',
                    'ba-ii',
                    '{korakuen}へ{what}に{noreba}{good}ですか',
                    'Tanyakan sebaiknya naik apa untuk pergi ke Korakuen.',
                    'Ask what you should take to go to Korakuen.',
                ),
                p.write(
                    'rev-nara',
                    'nara',
                    '{rekishi}なら、{okayamajou}へ{ikeba}{good}です',
                    'Beri saran: kalau soal sejarah, sebaiknya pergi ke Kastel Okayama.',
                    'Advise: if you like history, you should go to Okayama Castle.',
                ),
                understand('rev-listen', 'listen', [ISOGEBA_MANIAU, MASSUGU_ARUKU], [DOKO_KAEBA, OMIYAGE_NARA], [KAWAI_NARA, SETO_NARA]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw43():
    return _build()


PAW43 = build_paw43()
