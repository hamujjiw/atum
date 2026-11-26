"""Paw 37 (Kota 3 Okayama · Tahap 1 · Jalan-jalan di Kota): Ada Apa? (〜んです / 〜んですか / 〜んですが).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-37 ← k2-u1):
- 3 pola tata bahasa: `ndesu`, `ndesuka`, `ndesuga`.
- 6 kanji N4 baru: 岡 (岡山), 道 (道), 近 (近い), 遠 (遠い), 乗 (乗る), 降 (降りる).
- 28 kosakata kunci blueprint (18 kata baru + referensi silang 10 kata dasar N5 yang sudah
  dikenal, ditambah kata bentukan templat kalimat agar seluruh 28 kosakata kunci muncul aktif).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-37 (menggenapi 28 target kosakata kunci bersama kata N5) ---
        n4_word('okayama', 'おかやま', 'Okayama', 'Okayama', '岡山'),
        n4_word('onaka', 'おなか', 'perut', 'stomach', 'お腹'),
        n4_word('suku-v', 'すく', 'kosong (perut)', 'to get empty (stomach)', '空く'),
        n4_word('nodo', 'のど', 'tenggorokan', 'throat', '喉'),
        n4_word('kawaku-v', 'かわく', 'kering (haus)', 'to get dry (thirsty)', '乾く'),
        n4_word('atama', 'あたま', 'kepala', 'head', '頭'),
        n4_word('tsukareru-v', 'つかれる', 'lelah', 'to get tired', '疲れる'),
        n4_word('nakusu-v', 'なくす', 'menghilangkan', 'to lose (something)', '無くす'),
        n4_word('mayou-v', 'まよう', 'tersesat', 'to get lost', '迷う'),
        n4_word('wasureru-v', 'わすれる', 'lupa', 'to forget', '忘れる'),
        n4_word('hajimete', 'はじめて', 'pertama kali', 'for the first time', '初めて'),
        n4_word('noriba', 'のりば', 'tempat naik kendaraan', 'boarding stop', '乗り場'),
        n4_word('tsugi', 'つぎ', 'berikutnya', 'next', '次'),
        n4_word('annaijo', 'あんないじょ', 'pusat informasi', 'information desk', '案内所'),
        n4_word('ekiin', 'えきいん', 'petugas stasiun', 'station staff', '駅員'),
        n4_word('oshieru-v', 'おしえる', 'memberi tahu', 'to tell, to teach', '教える'),
        n4_word('sou-adv', 'そう', 'begitu', 'so, like that'),
        n4_word('chotto-n4', 'ちょっと', 'sebentar, agak', 'a little, a moment'),
        n4_word('korakuen', 'こうらくえん', 'Taman Korakuen', 'Korakuen Garden', '後楽園'),
        n4_word('itai-a', 'いたい', 'sakit, nyeri', 'painful, sore', '痛い'),
        # --- Kata bentukan untuk pola 〜んです / 〜んですか / 〜んですが ---
        form('suita', 'すいた', 'lapar (lampau)', 'got hungry', '空いた'),
        form('kawaita', 'かわいた', 'haus (lampau)', 'got thirsty', '乾いた'),
        form('tsukareta', 'つかれた', 'lelah (lampau)', 'got tired', '疲れた'),
        form('nakushita', 'なくした', 'kehilangan (lampau)', 'lost', '無くした'),
        form('mayotta', 'まよった', 'tersesat (lampau)', 'got lost', '迷った'),
        form('wasureta', 'わすれた', 'lupa (lampau)', 'forgot', '忘れた'),
        form('doushita', 'どうした', 'kenapa, terjadi apa', 'what happened'),
        form('ikitai', 'いきたい', 'ingin pergi', 'want to go', '行きたい'),
        form('noritai', 'のりたい', 'ingin naik', 'want to ride', '乗りたい'),
        form('oritai', 'おりたい', 'ingin turun', 'want to get off', '降りたい'),
        form('kaitai', 'かいたい', 'ingin membeli', 'want to buy', '買いたい'),
        form('oshiete-kudasai', 'おしえてください', 'tolong beri tahu', 'please tell me', '教えてください'),
    ]

    p = N4Paw(
        37,
        text('Ada apa?', "What's going on?"),
        words,
        [],
        {
            'ndesu': {
                'title': '〜んです・Nなんです',
                'reason': text(
                    'Pakai 〜んです sesudah bentuk biasa (atau なんです sesudah kata benda) untuk menjelaskan keadaan dan alasan secara lembut.',
                    'Use 〜んです after plain forms (or なんです after nouns) to softly explain a situation or reason.',
                ),
            },
            'ndesuka': {
                'title': '〜んですか・どうしたんですか',
                'reason': text(
                    'Pakai 〜んですか saat melihat sesuatu yang mencolok dan ingin menanyakan keadaan atau alasannya.',
                    'Use 〜んですか when you notice something and want to ask for the situation or reason.',
                ),
            },
            'ndesuga': {
                'title': '〜んですが、〜',
                'reason': text(
                    'Akhiri kalimat pembuka dengan 〜んですが sebelum meminta bantuan atau bertanya agar terdengar halus.',
                    'End your opening remark with 〜んですが before asking for help or directions so it sounds soft and polite.',
                ),
            },
        },
        prev='paw-36',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('岡', 'okayama', 'おか'),
        p.make_carrier('道', 'road', 'みち'),
        p.make_carrier('近', 'near-a', 'ちか'),
        p.make_carrier('遠', 'far-a', 'とお'),
        p.make_carrier('乗', 'ride-v', 'の'),
        p.make_carrier('降', 'get-off-v', 'お'),
    ]

    # --- Langkah 1: ndesu (kondisi fisik & masalah di Stasiun Okayama) ---
    ONAKA_SUITA = L('{onaka}が{suita}んです', 'Saya lapar.', "I'm hungry.", 'ndesu')
    NODO_KAWAITA = L('{nodo}が{kawaita}んです', 'Saya haus.', "I'm thirsty.", 'ndesu')
    ATAMA_ITAI = L('{atama}が{itai-a}んです', 'Kepala saya sakit.', 'I have a headache.', 'ndesu')
    CHOTTO_TSUKARETA = L('{chotto-n4}{tsukareta}んです', 'Saya agak lelah.', "I'm a bit tired.", 'ndesu')
    MICHI_MAYOTTA = L('{road}に{mayotta}んです', 'Saya tersesat di jalan.', 'I got lost on the way.', 'ndesu')
    SAIFU_NAKUSHITA = L('{wallet}を{nakushita}んです', 'Dompet saya hilang.', 'I lost my wallet.', 'ndesu')
    KIPPU_WASURETA = L('{ticket}を{wasureta}んです', 'Tiket saya ketinggalan.', 'I forgot my ticket.', 'ndesu')
    OKAYAMA_HAJIMETE = L('{okayama}は{hajimete}なんです', 'Ini pertama kalinya saya ke Okayama.', "It's my first time in Okayama.", 'ndesu')
    SOU_NANDESU = L('{sou-adv}なんです', 'Memang begitu.', "That's right.", 'ndesu')

    # --- Langkah 2: ndesuka (bertanya keadaan & arah di Okayama) ---
    DOUSHITA_Q = L('{doushita}んですか', 'Ada apa?', "What's wrong?", 'ndesuka')
    DOKO_IKU_Q = L('{where}へ{go-v}んですか', 'Kamu mau pergi ke mana?', 'Where are you headed?', 'ndesuka')
    TSUGI_ORIRU_Q = L('{tsugi}の{bus-stop}で{get-off-v}んですか', 'Apakah kamu turun di halte berikutnya?', 'Are you getting off at the next bus stop?', 'ndesuka')
    BASU_NORU_Q = L('{noriba}から{bus}に{ride-v}んですか', 'Apakah naik bus dari tempat naik itu?', 'Do you take the bus from that boarding stop?', 'ndesuka')
    TOOI_Q = L('{korakuen}は{station}から{far-a}んですか', 'Apakah Korakuen jauh dari stasiun?', 'Is Korakuen far from the station?', 'ndesuka')
    CHIKAI_A = L('{no}、{near-a}んです', 'Tidak, dekat kok.', "No, it's close.", 'ndesu')
    MACHI_CHIZU_Q = L('{town}の{map}を{watch-v}んですか', 'Kamu sedang melihat peta kota?', 'Are you looking at a map of the town?', 'ndesuka')

    # --- Langkah 3: ndesuga (membuka permintaan halus di loket/pusat informasi) ---
    KORAKUEN_GA = L('{korakuen}へ{ikitai}んですが、{noriba}は{where}ですか',
                    'Permisi, saya mau ke Korakuen, tempat naik busnya di mana ya?',
                    "Excuse me, I'd like to go to Korakuen; where is the boarding stop?", 'ndesuga')
    KIPPU_GA = L('{ticket}を{kaitai}んですが、{oshiete-kudasai}',
                 'Permisi, saya mau beli tiket, tolong beri tahu caranya.',
                 "Excuse me, I'd like to buy a ticket; please show me how.", 'ndesuga')
    MAYOTTA_GA = L('{road}に{mayotta}んですが、{map}を{oshiete-kudasai}',
                   'Permisi, saya tersesat, tolong tunjukkan di peta.',
                   "Excuse me, I'm lost; please point it out on the map.", 'ndesuga')
    ORITAI_GA = L('{korakuen}で{oritai}んですが、{tsugi}ですか',
                  'Permisi, saya mau turun di Korakuen, apakah di halte berikutnya?',
                  "Excuse me, I'd like to get off at Korakuen; is it the next stop?", 'ndesuga')
    ANNAIJO_GA = L('{annaijo}へ{ikitai}んですが、{near-a}ですか',
                   'Permisi, saya mau ke pusat informasi, apakah dekat?',
                   "Excuse me, I'd like to go to the info desk; is it nearby?", 'ndesuga')
    EKIIN_GA = L('{bus}に{noritai}んですが、{ekiin}は{where}ですか',
                 'Permisi, saya mau naik bus, petugas stasiunnya di mana ya?',
                 "Excuse me, I'd like to take the bus; where is the station staff?", 'ndesuga')
    SOU_Q = L('{sou-adv}なんですか', 'Oh, begitu ya?', 'Oh, is that so?', 'ndesuka')

    groups = {
        'body': ['onaka', 'suku-v', 'nodo', 'kawaku-v'],
        'trouble': ['atama', 'itai-a', 'tsukareru-v', 'nakusu-v'],
        'lost': ['okayama', 'mayou-v', 'wasureru-v', 'hajimete'],
        'transit': ['korakuen', 'noriba', 'tsugi', 'chotto-n4'],
        'desk': ['annaijo', 'ekiin', 'oshieru-v', 'sou-adv'],
        'forms-1': ['suita', 'kawaita', 'tsukareta', 'nakushita'],
        'forms-2': ['mayotta', 'wasureta', 'doushita', 'ikitai'],
        'forms-3': ['noritai', 'oritai', 'kaitai', 'oshiete-kudasai'],
    }

    steps = [
        step(
            'one',
            'Ada apa?',
            "What's wrong?",
            [
                {'words': [*groups['body'], *groups['trouble'], *groups['lost'], *groups['forms-1'], 'mayotta', 'wasureta', 'chotto-n4', 'sou-adv']},
                p.pattern(
                    'ndesu',
                    'Tambahkan んです sesudah bentuk biasa (atau なんです sesudah kata benda) untuk menjelaskan alasan/keadaan: おなかがすいたんです.',
                    'Add んです after plain forms (or なんです after nouns) to explain a state or reason: おなかがすいたんです.',
                    ONAKA_SUITA,
                    MICHI_MAYOTTA,
                ),
                {'carrier': '岡'},
                {'carrier': '道'},
                {'carrier': '近'},
            ],
            [
                understand('s1-listen-onaka', 'listen', [ONAKA_SUITA], [NODO_KAWAITA], [ATAMA_ITAI]),
                understand('s1-read-mayotta', 'read', [MICHI_MAYOTTA], [SAIFU_NAKUSHITA], [KIPPU_WASURETA]),
                understand('s1-read-okayama', 'read', [OKAYAMA_HAJIMETE], [CHOTTO_TSUKARETA], [SOU_NANDESU]),
                p.carrier_q('s1-carrier-oka', 'okayama', ['okayama', 'onaka', 'nodo']),
                p.carrier_q('s1-carrier-michi', 'road', ['road', 'okayama', 'atama']),
                p.carrier_q('s1-carrier-chika', 'near-a', ['near-a', 'itai-a', 'hajimete']),
                p.write(
                    's1-write-onaka',
                    'ndesu',
                    '{onaka}が{suita}んです',
                    'Jelaskan dengan lembut bahwa kamu lapar.',
                    "Softly explain that you're hungry.",
                ),
                p.write(
                    's1-write-mayotta',
                    'ndesu',
                    '{road}に{mayotta}んです',
                    'Jelaskan bahwa kamu tersesat di jalan.',
                    'Explain that you got lost on the way.',
                ),
                match('s1-match-body', groups['body']),
                match('s1-match-trouble', groups['trouble']),
                match('s1-match-lost', groups['lost']),
                match('s1-match-forms1', groups['forms-1']),
            ],
        ),
        step(
            'two',
            'Mau ke mana?',
            'Where are you headed?',
            [
                {'words': ['korakuen', 'noriba', 'tsugi', 'doushita', 'ikitai']},
                p.pattern(
                    'ndesuka',
                    'Pakai んですか untuk bertanya keadaan atau alasan yang menarik perhatianmu, seperti どうしたんですか (ada apa?).',
                    'Use んですか to ask about a noticeable situation or reason, such as どうしたんですか (what happened?).',
                    DOUSHITA_Q,
                    DOKO_IKU_Q,
                ),
                {'carrier': '遠'},
                {'carrier': '乗'},
                {'carrier': '降'},
            ],
            [
                understand('s2-listen-doushita', 'listen', [DOUSHITA_Q, ONAKA_SUITA], [DOKO_IKU_Q, CHIKAI_A], [TOOI_Q, CHIKAI_A]),
                understand('s2-read-tsugi', 'read', [TSUGI_ORIRU_Q], [BASU_NORU_Q], [MACHI_CHIZU_Q]),
                understand('s2-listen-tooi', 'listen', [TOOI_Q, CHIKAI_A], [DOUSHITA_Q, NODO_KAWAITA], [DOKO_IKU_Q, OKAYAMA_HAJIMETE]),
                p.carrier_q('s2-carrier-tooi', 'far-a', ['far-a', 'near-a', 'tsugi']),
                p.carrier_q('s2-carrier-noru', 'ride-v', ['ride-v', 'get-off-v', 'suku-v']),
                p.carrier_q('s2-carrier-oriru', 'get-off-v', ['get-off-v', 'ride-v', 'mayou-v']),
                p.write(
                    's2-write-doushita',
                    'ndesuka',
                    '{doushita}んですか',
                    'Tanya temanmu yang tampak lesu: ada apa?',
                    "Ask your tired-looking friend what's wrong.",
                ),
                p.write(
                    's2-write-doko',
                    'ndesuka',
                    '{where}へ{go-v}んですか',
                    'Tanya temanmu dia mau pergi ke mana.',
                    'Ask your friend where they are headed.',
                ),
                match('s2-match-transit', groups['transit']),
                match('s2-match-forms2', groups['forms-2']),
            ],
        ),
        step(
            'three',
            'Permisi, saya mau...',
            "Excuse me, I'd like...",
            [
                {'words': ['annaijo', 'ekiin', 'oshieru-v', *groups['forms-3']]},
                p.pattern(
                    'ndesuga',
                    'Buka permintaan atau pertanyaan secara halus dengan 〜んですが lalu lanjutkan pertanyaanmu.',
                    'Lead softly into a request or question with 〜んですが before asking what you need.',
                    KORAKUEN_GA,
                    KIPPU_GA,
                ),
            ],
            [
                understand('s3-listen-korakuen', 'listen', [KORAKUEN_GA], [ORITAI_GA], [ANNAIJO_GA]),
                understand('s3-read-kippu', 'read', [KIPPU_GA], [MAYOTTA_GA], [EKIIN_GA]),
                understand('s3-read-sou', 'read', [SOU_Q], [DOUSHITA_Q], [SOU_NANDESU]),
                p.write(
                    's3-write-kippu',
                    'ndesuga',
                    '{ticket}を{kaitai}んですが、{oshiete-kudasai}',
                    'Buka dengan halus bahwa kamu mau beli tiket dan minta diberi tahu caranya.',
                    "Softly say you want to buy a ticket and ask to be shown how.",
                ),
                p.write(
                    's3-write-korakuen',
                    'ndesuga',
                    '{korakuen}へ{ikitai}んですが、{noriba}は{where}ですか',
                    'Tanya dengan halus di mana tempat naik bus menuju Korakuen.',
                    'Politely ask where the boarding stop for Korakuen is.',
                ),
                match('s3-match-desk', groups['desk']),
                match('s3-match-forms3', groups['forms-3']),
            ],
        ),
        step(
            'four',
            'Di loket Stasiun Okayama',
            'At Okayama Station counter',
            [],
            [
                understand('s4-listen-dialog1', 'listen', [DOUSHITA_Q, MICHI_MAYOTTA], [DOUSHITA_Q, KIPPU_WASURETA], [DOKO_IKU_Q, OKAYAMA_HAJIMETE]),
                understand('s4-read-dialog2', 'read', [KORAKUEN_GA, CHIKAI_A], [ORITAI_GA, SOU_NANDESU], [ANNAIJO_GA, CHIKAI_A]),
                understand('s4-listen-dialog3', 'listen', [MAYOTTA_GA], [EKIIN_GA], [KIPPU_GA]),
                p.write(
                    's4-write-okayama',
                    'ndesu',
                    '{okayama}は{hajimete}なんです',
                    'Jelaskan ke petugas bahwa ini pertama kalinya kamu ke Okayama.',
                    "Tell the staff it's your first time in Okayama.",
                ),
                p.write(
                    's4-write-oritai',
                    'ndesuga',
                    '{korakuen}で{oritai}んですが、{tsugi}ですか',
                    'Tanya dengan halus apakah kamu harus turun di halte berikutnya untuk ke Korakuen.',
                    'Softly ask if Korakuen is the next stop.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Stasiun Okayama',
            'Okayama Station challenge',
            [],
            [
                p.write(
                    'palm-ndesu',
                    'ndesu',
                    '{nodo}が{kawaita}んです',
                    'Jelaskan dengan lembut bahwa kamu haus.',
                    "Softly explain that you're thirsty.",
                ),
                p.write(
                    'palm-ndesuka',
                    'ndesuka',
                    '{tsugi}の{bus-stop}で{get-off-v}んですか',
                    'Tanya apakah dia turun di halte bus berikutnya.',
                    'Ask whether they are getting off at the next bus stop.',
                ),
                p.write(
                    'palm-ndesuga',
                    'ndesuga',
                    '{annaijo}へ{ikitai}んですが、{near-a}ですか',
                    'Tanya dengan halus apakah pusat informasi dekat.',
                    'Softly ask whether the information desk is nearby.',
                ),
                understand('palm-listen', 'listen', [DOUSHITA_Q, SAIFU_NAKUSHITA], [DOUSHITA_Q, ATAMA_ITAI], [TOOI_Q, CHIKAI_A]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ndesu',
                    'ndesu',
                    '{chotto-n4}{tsukareta}んです',
                    'Jelaskan bahwa kamu agak lelah.',
                    "Explain that you're a bit tired.",
                ),
                p.write(
                    'rev-ndesuka',
                    'ndesuka',
                    '{noriba}から{bus}に{ride-v}んですか',
                    'Tanya apakah naik bus dari tempat naik itu.',
                    'Ask if you board the bus from that boarding stop.',
                ),
                p.write(
                    'rev-ndesuga',
                    'ndesuga',
                    '{road}に{mayotta}んですが、{map}を{oshiete-kudasai}',
                    'Bilang kamu tersesat dan minta ditunjukkan di peta.',
                    "Say you're lost and ask to be shown on the map.",
                ),
                understand('rev-listen', 'listen', [TOOI_Q, CHIKAI_A], [DOUSHITA_Q, KIPPU_WASURETA], [DOKO_IKU_Q, SOU_NANDESU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw37():
    return _build()


PAW37 = build_paw37()
