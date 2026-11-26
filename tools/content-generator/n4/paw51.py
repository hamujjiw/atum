"""Paw 51 (Kota 3 Okayama · Tahap 8 · Rendah Hati dan Pamitan): Bahasa Rendah Hati (Kenjougo — 申します / 参ります / お〜します / 〜ていただけませんか).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-51 ← k2-u15):
- 3 pola tata bahasa: `kenjougo-tokushu`, `o-shimasu`, `te-itadakemasenka`.
- 6 kanji N4 baru: 申 (申します), 参 (参ります), 届 (届ける), 送 (送る), 助 (助ける), 礼 (お礼).
- 26 kosakata kunci blueprint (24 kata baru + 2 kata sebelumnya yang dirujuk silang:
  `tetsudau-v` di paw-48 dan `annai` di paw-50, ditambah bentuk kata kerja rendah hati
  untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-51 ---
        n4_word('mousu-v', 'もうす', 'bernama, berkata (rendah hati)', 'to be called, to say (humble)', '申す'),
        n4_word('mairu-v', 'まいる', 'pergi, datang (rendah hati)', 'to go, to come (humble)', '参る'),
        n4_word('todoku-v', 'とどく', 'tiba, sampai (paket/pesan)', 'to arrive, to reach (package/message)', '届く'),
        n4_word('todokeru-v', 'とどける', 'mengantarkan, menyampaikan', 'to deliver, to hand over', '届ける'),
        n4_word('okuru-v', 'おくる', 'mengirim, mengantar', 'to send, to see off', '送る'),
        n4_word('tasukeru-v', 'たすける', 'menolong, menyelamatkan', 'to help, to rescue', '助ける'),
        n4_word('orei', 'おれい', 'ucapan terima kasih, tanda terima kasih', 'thanks, expression of gratitude', 'お礼'),
        n4_word('oru-v', 'おる', 'ada, tinggal (rendah hati)', 'to be (humble)'),
        n4_word('itasu-v', 'いたす', 'melakukan (rendah hati)', 'to do (humble)', '致す'),
        n4_word('ukagau-v', 'うかがう', 'bertanya, berkunjung (rendah hati)', 'to ask, to visit (humble)', '伺う'),
        n4_word('haikensuru-v', 'はいけんする', 'melihat (rendah hati)', 'to look at, to inspect (humble)', '拝見する'),
        n4_word('goenryonaku', 'ごえんりょなく', 'jangan sungkan, silakan tanpa ragu', 'without hesitation, please feel free', 'ご遠慮なく'),
        n4_word('aisatsu', 'あいさつ', 'salam, sambutan', 'greeting, address', '挨拶'),
        n4_word('shoukai', 'しょうかい', 'perkenalan, memperkenalkan', 'introduction', '紹介'),
        n4_word('jikoshoukai', 'じこしょうかい', 'perkenalan diri', 'self-introduction', '自己紹介'),
        n4_word('osewaninaru', 'おせわになる', 'menerima bantuan, merepotkan dengan hormat', 'to be in someone\'s care', 'お世話になる'),
        n4_word('meishi', 'めいし', 'kartu nama', 'business card', '名刺'),
        n4_word('renrakusaki', 'れんらくさき', 'info kontak', 'contact details', '連絡先'),
        n4_word('meeru', 'メール', 'surel, email', 'email'),
        n4_word('denwabangou', 'でんわばんごう', 'nomor telepon', 'phone number', '電話番号'),
        n4_word('nimotsu-motsu', 'にもつをもつ', 'membawakan barang', 'to carry luggage', '荷物を持つ'),
        n4_word('makotoni', 'まことに', 'sungguh-sungguh, dengan tulus (formal)', 'truly, sincerely (formal)', '誠に'),
        n4_word('okagesamade', 'おかげさまで', 'berkat bantuan Anda, puji syukur', 'thanks to you'),
        n4_word('douzoyoroshiku', 'どうぞよろしく', 'mohon kerja sama dan bantuannya', 'pleased to meet you / best regards'),
        # --- Bentuk kata kerja rendah hati & sopan untuk templat kalimat ---
        form('moushimasu', 'もうします', 'bernama / berkata (rendah hati sopan)', 'am called / say (humble)', '申します'),
        form('mairimasu', 'まいります', 'pergi / datang (rendah hati sopan)', 'go / come (humble)', '参ります'),
        form('mairimashita', 'まいりました', 'telah datang / pergi (rendah hati lampau)', 'came / went (humble)', '参りました'),
        form('orimasu', 'おります', 'ada / tinggal (rendah hati sopan)', 'am / stay (humble)'),
        form('itashimasu', 'いたします', 'melakukan (rendah hati sopan)', 'do (humble)', '致します'),
        form('itadakimasu-n4', 'いただきます', 'menerima / makan / minum (rendah hati)', 'receive / eat / drink (humble)'),
        form('ukagaimasu', 'うかがいます', 'bertanya / berkunjung (rendah hati)', 'ask / visit (humble)', '伺います'),
        form('haikenshimashita', 'はいけんしました', 'telah melihat (rendah hati lampau)', 'looked at (humble)', '拝見しました'),
        form('omochishimasu', 'おもちします', 'biar saya bawakan (rendah hati)', 'I will carry it for you (humble)', 'お持ちします'),
        form('goannaishimasu', 'ごあんないします', 'biar saya pandu (rendah hati)', 'I will guide you (humble)', 'ご案内します'),
        form('ookurishimasu', 'おおくりします', 'biar saya kirimkan / antarkan (rendah hati)', 'I will send / escort you (humble)', 'お送りします'),
        form('otodokeshimasu', 'おとどけします', 'biar saya antarkan (rendah hati)', 'I will deliver it (humble)', 'お届けします'),
        form('oshiete-itadakemasenka', 'おしえていただけませんか', 'sudikah Anda memberitahu saya?', 'could you kindly tell me?', '教えていただけませんか'),
        form('tetsudatte-itadakemasenka', 'てつだっていただけませんか', 'sudikah Anda membantu saya?', 'could you kindly help me?', '手伝っていただけませんか'),
        form('okutte-itadakemasenka', 'おくっていただけませんか', 'sudikah Anda mengirimkannya?', 'could you kindly send it?', '送っていただけませんか'),
        form('todokimashita', 'とどきました', 'telah tiba / sampai (paket)', 'arrived (package)', '届きました'),
        form('tasukete-itadakimashita', 'たすけていただきました', 'telah ditolong (rendah hati)', 'was kindly helped (humble)', '助けていただきました'),
    ]

    p = N4Paw(
        51,
        text('Bahasa rendah hati (Kenjougo)', 'Humble language (Kenjougo)'),
        words,
        [],
        {
            'kenjougo-tokushu': {
                'title': 'まいります・おります・いたします・申します・いただきます',
                'reason': text(
                    'Kata kerja rendah hati khusus (kenjougo) merendahkan tindakan diri sendiri untuk menghormati lawan bicara: 申します (bernama), 参ります (pergi/datang), おります (ada), いたします (melakukan), いただきます (menerima/makan).',
                    'Special humble verbs (kenjougo) lower your own action to show respect: 申します (be called), 参ります (go/come), おります (be), いたします (do), いただきます (receive/eat).',
                ),
            },
            'o-shimasu': {
                'title': 'おV(pangkal ます)します・ごNします',
                'reason': text(
                    'Saat menawarkan atau melakukan sesuatu untuk tamu/orang lain dengan rendah hati, pakai お + pangkal ます + します (お持ちします = biar saya bawakan) atau ご + kata benda + します (ご案内します = biar saya pandu).',
                    'When humbly offering or doing something for a guest or others, use お + masu-stem + します (お持ちします = I will carry it for you) or ご + noun + します (ご案内します = I will show you around).',
                ),
            },
            'te-itadakemasenka': {
                'title': 'Vていただけませんか・ご遠慮なく',
                'reason': text(
                    'Pakai 〜ていただけませんか untuk meminta tolong dengan sangat sopan kepada orang yang dihormati, dan ご遠慮なく saat mempersilakan agar tamu tidak sungkan.',
                    'Use 〜ていただけませんか to ask a favor very politely, and ご遠慮なく to tell guests not to hesitate.',
                ),
            },
        },
        prev='paw-50',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('申', 'moushimasu', 'もう', 'mousu-v'),
        p.make_carrier('参', 'mairimasu', 'まい', 'mairu-v'),
        p.make_carrier('届', 'todokeru-v', 'とど', 'todoku-v'),
        p.make_carrier('送', 'okuru-v', 'おく', 'ookurishimasu'),
        p.make_carrier('助', 'tasukeru-v', 'たす'),
        p.make_carrier('礼', 'orei', 'れい'),
    ]

    # --- Langkah 1: kenjougo-tokushu (perkenalan resmi & merendahkan diri di Okayama) ---
    MOUSHIMASU_LINE = L('{self}は{okayama}から{mairimashita}、{jikoshoukai}を{itashimasu}',
                        'Saya datang dari Okayama; perkenankan saya memperkenalkan diri.',
                        'I came from Okayama; allow me to introduce myself.', 'kenjougo-tokushu')
    ORIMASU_LINE = L('{self}は{okayama}に{orimasu}、{douzoyoroshiku}',
                     'Saya tinggal di Okayama; mohon bantuannya.',
                     'I reside in Okayama; pleased to meet you.', 'kenjougo-tokushu')
    ITADAKIMASU_LINE = L('{orei}に{kibidango}を{itadakimasu-n4}、{makotoni}{thanks}ございます',
                         'Saya terima kibidango ini sebagai tanda terima kasih; sungguh terima kasih banyak.',
                         'I humbly accept the kibidango with gratitude; thank you very much indeed.', 'kenjougo-tokushu')
    UKAGAU_LINE = L('{tomorrow}、{teacher}の{house}へ{ukagaimasu}',
                    'Besok saya akan berkunjung ke rumah guru (rendah hati).',
                    'Tomorrow I will humbly visit the teacher\'s home.', 'kenjougo-tokushu')
    HAIKEN_LINE = L('{meishi}を{haikenshimashita}、{okagesamade}{tasukete-itadakimashita}',
                    'Saya telah melihat kartu nama Anda; berkat Anda saya sangat terbantu.',
                    'I humbly looked at your business card; thanks to you I was helped.', 'kenjougo-tokushu')
    AISATSU_MAIRU = L('{aisatsu}に{mairimasu}、{name}を{moushimasu}',
                      'Saya datang untuk memberi salam dan menyebutkan nama saya.',
                      'I am coming to pay my respects and state my name.', 'kenjougo-tokushu')

    # --- Langkah 2: o-shimasu & te-itadakemasenka (menawarkan bantuan & permintaan sangat sopan) ---
    OMOCHI_LINE = L('{okyakusama}の{luggage}を{omochishimasu}',
                    'Biar saya bawakan barang bawaan tamu.',
                    'Let me carry your luggage for you.', 'o-shimasu')
    GOANNAI_LINE = L('{kochira}の{room}へ{goannaishimasu}',
                     'Biar saya pandu Anda ke kamar sebelah sini.',
                     'Let me show you to the room this way.', 'o-shimasu')
    OOKURI_LINE = L('{station}まで{ookurishimasu}、{goenryonaku}{please}',
                    'Biar saya antarkan sampai stasiun; jangan sungkan, silakan.',
                    'Let me see you off to the station; please do not hesitate.', 'o-shimasu')
    OTODOKE_LINE = L('{meeru}で{renrakusaki}を{otodokeshimasu}',
                     'Saya akan menyampaikan info kontak melalui surel.',
                     'I will deliver the contact details by email.', 'o-shimasu')
    OSHIETE_ITADAKU = L('{denwabangou}を{oshiete-itadakemasenka}',
                        'Sudikah Anda memberitahu nomor teleponnya?',
                        'Could you kindly tell me the phone number?', 'te-itadakemasenka')
    TETSUDAU_ITADAKU = L('{goenryonaku}、{nimotsu-motsu}のを{tetsudatte-itadakemasenka}',
                         'Mohon maaf merepotkan, sudikah Anda membantu membawakan barang ini?',
                         'Excuse me, could you kindly help carry the luggage?', 'te-itadakemasenka')

    # --- Langkah 3: Sonkeigo vs Kenjougo & acara ramah-tamah warga Okayama ---
    OKUTTE_ITADAKU = L('{photo}を{meeru}で{okutte-itadakemasenka}',
                       'Sudikah Anda mengirimkan fotonya lewat surel?',
                       'Could you kindly send the photos by email?', 'te-itadakemasenka')
    TODOITA_OREI = L('{momo}が{todokimashita}ので、{orei}の{aisatsu}を{itashimasu}',
                     'Karena buah persiknya telah sampai, saya menyampaikan salam terima kasih.',
                     'Since the peaches arrived, I am expressing my thanks.', 'kenjougo-tokushu')
    SHOUKAI_LINE = L('{friend}を{shoukai}{itashimasu}、{osewaninaru}ことになりました',
                     'Perkenankan saya memperkenalkan teman; kami akan banyak menerima bantuan Anda.',
                     'Allow me to introduce my friend; we will be in your care.', 'kenjougo-tokushu')
    KONTRAST_LINE = L('{teacher}は{ryokan}へ{irasshaimasu}が、{self}は{station}へ{mairimasu}',
                      'Guru pergi ke penginapan (hormat), sedangkan saya pergi ke stasiun (rendah hati).',
                      'The teacher goes to the ryokan (honorific), while I go to the station (humble).', 'kenjougo-tokushu')
    GOENRYO_TEA = L('{goenryonaku}{tea}を{meshiagarimasuka}、{self}が{omochishimasu}',
                    'Jangan sungkan, apakah Anda berkenan minum teh? Biar saya bawakan.',
                    'Please do not hesitate, would you like tea? I will bring it for you.', 'o-shimasu')

    groups = {
        'humble-v': ['mousu-v', 'mairu-v', 'oru-v', 'itasu-v', 'ukagau-v', 'haikensuru-v'],
        'send-help': ['todoku-v', 'todokeru-v', 'okuru-v', 'tasukeru-v', 'orei', 'nimotsu-motsu'],
        'greeting': ['aisatsu', 'shoukai', 'jikoshoukai', 'osewaninaru', 'goenryonaku'],
        'contact': ['meishi', 'renrakusaki', 'meeru', 'denwabangou'],
        'phrases': ['makotoni', 'okagesamade', 'douzoyoroshiku'],
        'forms-a': ['moushimasu', 'mairimasu', 'mairimashita', 'orimasu', 'itashimasu', 'itadakimasu-n4', 'ukagaimasu', 'haikenshimashita'],
        'forms-b': ['omochishimasu', 'goannaishimasu', 'ookurishimasu', 'otodokeshimasu', 'oshiete-itadakemasenka', 'tetsudatte-itadakemasenka', 'okutte-itadakemasenka', 'todokimashita', 'tasukete-itadakimashita'],
    }

    steps = [
        step(
            'one',
            'Perkenalan & merendahkan diri',
            'Formal intro & humble verbs',
            [
                {'words': [*groups['humble-v'], *groups['greeting'], *groups['phrases'], *groups['forms-a'], 'todoku-v', 'todokeru-v', 'orei', 'meishi', 'tasukete-itadakimashita']},
                p.pattern(
                    'kenjougo-tokushu',
                    'Gunakan kata kerja rendah hati khusus untuk tindakan diri sendiri: もうします (bernama/berkata), まいります (pergi/datang), おります (ada), いたします (melakukan), いただきます (menerima).',
                    'Use special humble verbs for your own actions: もうします (be called/say), まいります (go/come), おります (be), いたします (do), いただきます (receive).',
                    MOUSHIMASU_LINE,
                    ORIMASU_LINE,
                ),
                {'carrier': '申'},
                {'carrier': '参'},
                {'carrier': '届'},
            ],
            [
                understand('s1-listen-mousu', 'listen', [MOUSHIMASU_LINE], [ORIMASU_LINE], [ITADAKIMASU_LINE]),
                understand('s1-read-ukagau', 'read', [UKAGAU_LINE], [HAIKEN_LINE], [AISATSU_MAIRU]),
                p.carrier_q('s1-carrier-mousu', 'moushimasu', ['moushimasu', 'mairimasu', 'itashimasu']),
                p.carrier_q('s1-carrier-mairu', 'mairimasu', ['mairimasu', 'moushimasu', 'orimasu']),
                p.carrier_q('s1-carrier-todokeru', 'todokeru-v', ['todokeru-v', 'todoku-v', 'ukagau-v']),
                p.write(
                    's1-write-orimasu',
                    'kenjougo-tokushu',
                    '{self}は{okayama}に{orimasu}、{douzoyoroshiku}',
                    'Perkenalkan diri dengan rendah hati: saya tinggal di Okayama; mohon bantuannya.',
                    'Introduce yourself humbly: I reside in Okayama; pleased to meet you.',
                ),
                p.write(
                    's1-write-ukagau',
                    'kenjougo-tokushu',
                    '{tomorrow}、{teacher}の{house}へ{ukagaimasu}',
                    'Katakan dengan rendah hati: besok saya akan berkunjung ke rumah guru.',
                    'Say humbly: tomorrow I will visit the teacher\'s home.',
                ),
                match('s1-match-humble', groups['humble-v']),
                match('s1-match-greeting', groups['greeting']),
            ],
        ),
        step(
            'two',
            'Biar saya bawakan & mohon bantuannya',
            'Let me carry that & polite requests',
            [
                {'words': ['okuru-v', 'tasukeru-v', 'nimotsu-motsu', *groups['contact'], *groups['forms-b']]},
                p.pattern(
                    'o-shimasu',
                    'Tawarkan bantuan dengan rendah hati memakai お + pangkal ます + します (おもちします = biar saya bawakan) atau ご + kata benda + します (ごあんないします = biar saya pandu).',
                    'Offer help humbly with お + masu-stem + します (おもちします = I will carry it) or ご + noun + します (ごあんないします = I will guide you).',
                    OMOCHI_LINE,
                    GOANNAI_LINE,
                ),
                p.pattern(
                    'te-itadakemasenka',
                    'Minta tolong secara sangat sopan memakai 〜ていただけませんか: でんわばんごうをおしえていただけませんか (sudikah Anda memberitahu nomor teleponnya?).',
                    'Ask a favor very politely with 〜ていただけませんか: でんわばんごうをおしえていただけませんか (could you kindly tell me the phone number?).',
                    OSHIETE_ITADAKU,
                    OKUTTE_ITADAKU,
                ),
                {'carrier': '送'},
                {'carrier': '助'},
                {'carrier': '礼'},
            ],
            [
                understand('s2-listen-omochi', 'listen', [OMOCHI_LINE], [GOANNAI_LINE], [OOKURI_LINE]),
                understand('s2-read-itadaku', 'read', [OSHIETE_ITADAKU], [TETSUDAU_ITADAKU], [OTODOKE_LINE]),
                p.carrier_q('s2-carrier-okuru', 'okuru-v', ['okuru-v', 'todokeru-v', 'tasukeru-v']),
                p.carrier_q('s2-carrier-tasukeru', 'tasukeru-v', ['tasukeru-v', 'okuru-v', 'mousu-v']),
                p.carrier_q('s2-carrier-orei', 'orei', ['orei', 'aisatsu', 'meishi']),
                p.write(
                    's2-write-omochi',
                    'o-shimasu',
                    '{okyakusama}の{luggage}を{omochishimasu}',
                    'Tawarkan dengan rendah hati: biar saya bawakan barang bawaan tamu.',
                    'Offer humbly: let me carry your luggage for you.',
                ),
                p.write(
                    's2-write-oshiete',
                    'te-itadakemasenka',
                    '{denwabangou}を{oshiete-itadakemasenka}',
                    'Minta dengan sangat sopan: sudikah Anda memberitahu nomor teleponnya?',
                    'Ask very politely: could you kindly tell me the phone number?',
                ),
                match('s2-match-send-help', groups['send-help']),
                match('s2-match-contact', groups['contact']),
            ],
        ),
        step(
            'three',
            'Sonkeigo vs Kenjougo',
            'Honorific vs Humble',
            [],
            [
                understand('s3-listen-kontras', 'listen', [KONTRAST_LINE], [GOENRYO_TEA], [TODOITA_OREI]),
                understand('s3-read-shoukai', 'read', [SHOUKAI_LINE], [OKUTTE_ITADAKU], [OOKURI_LINE]),
                p.write(
                    's3-write-goannai',
                    'o-shimasu',
                    '{kochira}の{room}へ{goannaishimasu}',
                    'Tawarkan dengan rendah hati: biar saya pandu Anda ke kamar sebelah sini.',
                    'Offer humbly: let me show you to the room this way.',
                ),
                p.write(
                    's3-write-okutte',
                    'te-itadakemasenka',
                    '{photo}を{meeru}で{okutte-itadakemasenka}',
                    'Minta dengan sangat sopan: sudikah Anda mengirimkan fotonya lewat surel?',
                    'Ask very politely: could you kindly send the photos by email?',
                ),
                match('s3-match-phrases', groups['phrases']),
                match('s3-match-forms-a', groups['forms-a']),
                match('s3-match-forms-b', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Acara ramah-tamah Okayama',
            'Okayama community gathering',
            [],
            [
                understand('s4-listen-gather1', 'listen', [MOUSHIMASU_LINE, OMOCHI_LINE], [ITADAKIMASU_LINE, OOKURI_LINE], [KONTRAST_LINE, GOENRYO_TEA]),
                understand('s4-read-gather2', 'read', [TODOITA_OREI, OSHIETE_ITADAKU], [SHOUKAI_LINE, OKUTTE_ITADAKU], [HAIKEN_LINE, OTODOKE_LINE]),
                p.write(
                    's4-write-ookuri',
                    'o-shimasu',
                    '{station}まで{ookurishimasu}、{goenryonaku}{please}',
                    'Tawarkan dengan rendah hati: biar saya antarkan sampai stasiun; jangan sungkan, silakan.',
                    'Offer humbly: let me see you off to the station; please do not hesitate.',
                ),
                p.write(
                    's4-write-kontras',
                    'kenjougo-tokushu',
                    '{teacher}は{ryokan}へ{irasshaimasu}が、{self}は{station}へ{mairimasu}',
                    'Bedakan pelaku: guru pergi ke penginapan (hormat), sedangkan saya pergi ke stasiun (rendah hati).',
                    'Contrast the actors: the teacher goes to the ryokan (honorific), while I go to the station (humble).',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Ramah-Tamah',
            'Humble language challenge',
            [],
            [
                p.write(
                    'palm-kenjougo',
                    'kenjougo-tokushu',
                    '{self}は{okayama}に{orimasu}、{douzoyoroshiku}',
                    'Perkenalkan diri dengan rendah hati: saya tinggal di Okayama; mohon bantuannya.',
                    'Introduce yourself humbly: I reside in Okayama; pleased to meet you.',
                ),
                p.write(
                    'palm-oshimasu',
                    'o-shimasu',
                    '{okyakusama}の{luggage}を{omochishimasu}',
                    'Tawarkan dengan rendah hati: biar saya bawakan barang bawaan tamu.',
                    'Offer humbly: let me carry your luggage for you.',
                ),
                p.write(
                    'palm-itadakemasenka',
                    'te-itadakemasenka',
                    '{denwabangou}を{oshiete-itadakemasenka}',
                    'Minta dengan sangat sopan: sudikah Anda memberitahu nomor teleponnya?',
                    'Ask very politely: could you kindly tell me the phone number?',
                ),
                understand('palm-listen', 'listen', [GOANNAI_LINE, TODOITA_OREI], [UKAGAU_LINE, OKUTTE_ITADAKU], [GOENRYO_TEA, HAIKEN_LINE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-kenjougo',
                    'kenjougo-tokushu',
                    '{tomorrow}、{teacher}の{house}へ{ukagaimasu}',
                    'Katakan dengan rendah hati: besok saya akan berkunjung ke rumah guru.',
                    'Say humbly: tomorrow I will visit the teacher\'s home.',
                ),
                p.write(
                    'rev-oshimasu',
                    'o-shimasu',
                    '{kochira}の{room}へ{goannaishimasu}',
                    'Tawarkan dengan rendah hati: biar saya pandu Anda ke kamar sebelah sini.',
                    'Offer humbly: let me show you to the room this way.',
                ),
                p.write(
                    'rev-itadakemasenka',
                    'te-itadakemasenka',
                    '{photo}を{meeru}で{okutte-itadakemasenka}',
                    'Minta dengan sangat sopan: sudikah Anda mengirimkan fotonya lewat surel?',
                    'Ask very politely: could you kindly send the photos by email?',
                ),
                understand('rev-listen', 'listen', [MOUSHIMASU_LINE, OOKURI_LINE], [KONTRAST_LINE, OTODOKE_LINE], [SHOUKAI_LINE, ITADAKIMASU_LINE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw51():
    """Bangun Paw 51 (Kota 3 Okayama · Tahap 8) secara bersih."""
    return _build()
