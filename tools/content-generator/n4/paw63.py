"""Paw 63 (Kota 4 Kobe · Tahap 2 · Minta Tolong dan Meneruskan Pesan Tetangga): (〜てほしい・〜ないでほしい / 〜てくれない・〜てもらえない / 〜ように言われた).

Mengikuti rancangan `docs/Pemetaan_Kobe_N4_atum.md` (branch `claude/kobe-pemetaan`, paw-55, kini paw-63):
- 3 pola tata bahasa sesuai `docs/Penyelarasan_Pola_N4_atum.md` (PR #90): `te-hoshii`, `te-kurenai`, `youni-iwareta`
  (てもらいたい tidak jadi slot sendiri).
- 6 kanji N4 baru: 貸 (貸す), 借 (借りる), 返 (返す), 伝 (伝える), 隣 (隣), 親 (親切).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('tsutaeru-v', 'つたえる', 'menyampaikan (pesan)', 'to pass on (a message)', '伝える'),
        n4_word('dengon', 'でんごん', 'pesan titipan', 'message (left for someone)', '伝言'),
        form('hoshii-te', 'ほしい', 'ingin (orang lain melakukan)', 'want (someone to do)', new_sense=True),
        form('kaeshite', 'かえして', 'kembalikan (bentuk て)', 'return (te-form)', '返して'),
        form('shinaide', 'しないで', 'tidak melakukan (bentuk ないで)', 'without doing (naide form)'),
        form('kurenai', 'くれない', 'mau ... nggak? (minta tolong santai)', 'will you ...? (casual request)'),
        form('moraenai', 'もらえない', 'bisa ... nggak? (minta tolong santai)', 'could you ...? (casual request)'),
        form('youni-iwaremashita', 'ようにいわれました', 'diminta untuk', 'was told to', 'ように言われました'),
        n4_word('osusowake', 'おすそわけ', 'berbagi kelebihan (makanan dll.)', 'sharing extras with others', 'お裾分け'),
        n4_word('okaeshi', 'おかえし', 'balasan hadiah', 'return gift', 'お返し'),
        n4_word('moushiwakenai', 'もうしわけない', 'merasa sungkan, mohon maaf', 'sorry, inexcusable', '申し訳ない'),
        n4_word('otagaisama', 'おたがいさま', 'sama-sama saling membantu', 'we are in the same boat', 'お互い様'),
        n4_word('dougu', 'どうぐ', 'alat, perkakas', 'tool', '道具'),
        n4_word('hashigo', 'はしご', 'tangga lipat', 'ladder'),
        n4_word('urusai', 'うるさい', 'berisik', 'noisy'),
        n4_word('chuui-suru', 'ちゅういする', 'menegur, memperingatkan', 'to warn, to caution', '注意する'),
        n4_word('rusu', 'るす', 'tidak ada di rumah', 'being away from home', '留守'),
        n4_word('takuhaibin', 'たくはいびん', 'paket kiriman kurir', 'home delivery parcel', '宅配便'),
        n4_word('kozutsumi', 'こづつみ', 'paket kecil', 'small package', '小包'),
        n4_word('azukaru-v', 'あずかる', 'menyimpankan (barang orang)', 'to look after (something)', '預かる'),
    ]

    p = N4Paw(
        63,
        text('Minta tolong ke tetangga', 'Asking the neighbors'),
        words,
        [],
        {
            'te-hoshii': {
                'title': 'Vてほしい・Vないでほしい',
                'reason': text(
                    'Pakai Vてほしいです untuk berharap orang lain melakukan sesuatu, dan Vないでほしいです untuk berharap mereka tidak melakukannya.',
                    'Use Vてほしいです when you want someone to do something, and Vないでほしいです when you want them not to.',
                ),
            },
            'te-kurenai': {
                'title': 'Vてくれない・Vてもらえない',
                'reason': text(
                    'Pakai Vてくれない? atau Vてもらえない? untuk minta tolong secara santai ke orang yang akrab.',
                    'Use Vてくれない? or Vてもらえない? to casually ask someone close for a favor.',
                ),
            },
            'youni-iwareta': {
                'title': 'V(kamus/ない)ように言われた',
                'reason': text(
                    'Pakai 〜ように言われました untuk meneruskan permintaan atau pesan dari orang lain.',
                    'Use 〜ように言われました to pass on a request or message from someone else.',
                ),
            },
        },
        prev='paw-62',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('貸', 'lend-v', 'か', 'lend-te'),
        p.make_carrier('返', 'return-obj', 'かえ', 'kaeshite'),
        p.make_carrier('借', 'borrow-v', 'か'),
        p.make_carrier('隣', 'next-door', 'となり'),
        p.make_carrier('伝', 'tsutaeru-v', 'つた', 'dengon'),
        p.make_carrier('親', 'kind-na', 'しん'),
    ]

    KASA_HOSHII = L('{umbrella}を{lend-te}{hoshii-te}です',
                    'Saya ingin kamu meminjamkan payung.',
                    'I want you to lend me an umbrella.', 'te-hoshii')
    HON_HOSHII = L('{tomorrow}{book}を{kaeshite}{hoshii-te}です',
                   'Saya ingin kamu mengembalikan buku besok.',
                   'I want you to return the book tomorrow.', 'te-hoshii')
    DENWA_HOSHII = L('{night}は{phone-n}{shinaide}{hoshii-te}です',
                     'Malam hari saya ingin kamu tidak menelepon.',
                     'At night I want you not to call.', 'te-hoshii')

    TETSUDAI_KURENAI = L('{chotto}{help-te}{kurenai}',
                         'Bisa bantu aku sebentar?',
                         'Can you help me for a bit?', 'te-kurenai')
    JITENSHA_MORAENAI = L('{bicycle}を{lend-te}{moraenai}',
                          'Bisa pinjamin sepedanya?',
                          'Could you lend me the bicycle?', 'te-kurenai')
    KAGI_KURENAI = L('{kagi}を{kaeshite}{kurenai}',
                     'Bisa kembalikan kuncinya?',
                     'Can you give the key back?', 'te-kurenai')

    RULE_IWARETA = L('{ooya}に{kimari}を{keep-rule}{youni-iwaremashita}',
                     'Saya diminta pemilik rumah menaati peraturan.',
                     'The landlord told me to follow the rules.', 'youni-iwareta')
    HON_IWARETA = L('{next-door}の{person}に{book}を{return-obj}{youni-iwaremashita}',
                    'Saya diminta orang sebelah mengembalikan buku.',
                    'The person next door told me to return the book.', 'youni-iwareta')
    DENGON_IWARETA = L('{dengon}を{ooya}に{tsutaeru-v}{youni-iwaremashita}',
                       'Saya diminta menyampaikan pesan titipan ke pemilik rumah.',
                       'I was told to pass the message on to the landlord.', 'youni-iwareta')
    SHINSETSU = L('{next-door}の{person}は{kind-na}です',
                  'Orang sebelah baik hati.',
                  'The person next door is kind.', 'te-kurenai')

    DOUGU_HOSHII = L('{dougu}を{lend-te}{hoshii-te}です',
                     'Saya ingin dipinjami alatnya.',
                     'I would like you to lend me the tool.', 'te-hoshii')
    HASHIGO_KURENAI = L('{hashigo}を{lend-te}{kurenai}',
                        'Bisa pinjamin tangga lipatnya?',
                        'Can you lend me the ladder?', 'te-kurenai')
    KOZUTSUMI_IWARETA = L('{rusu}の{aida}に{kozutsumi}を{azukaru-v}{youni-iwaremashita}',
                          'Saya diminta menyimpankan paket kecil selama dia tidak di rumah.',
                          'I was asked to look after a package while they were away.', 'youni-iwareta')

    groups = {
        'gift': ['osusowake', 'okaeshi', 'moushiwakenai', 'otagaisama'],
        'tools': ['dougu', 'hashigo', 'urusai', 'chuui-suru'],
        'parcel': ['rusu', 'takuhaibin', 'kozutsumi', 'azukaru-v'],
        'hoshii-g': ['hoshii-te', 'kaeshite', 'shinaide'],
        'kurenai-g': ['kurenai', 'moraenai', 'kaeshite'],
        'iwareta-g': ['tsutaeru-v', 'dengon', 'youni-iwaremashita'],
    }

    steps = [
        step(
            'one',
            'Aku ingin kamu',
            'I want you to',
            [
                {'words': [*groups['hoshii-g'], *groups['gift']]},
                p.pattern(
                    'te-hoshii',
                    'Pakai てほしいです untuk harapan pada orang lain, dan ないでほしいです untuk larangan halus: かさをかしてほしいです.',
                    'Use てほしいです for what you want others to do, and ないでほしいです for a soft "please don\'t": かさをかしてほしいです.',
                    KASA_HOSHII,
                    DENWA_HOSHII,
                ),
                {'carrier': '貸'},
                {'carrier': '返'},
            ],
            [
                understand('s1-listen-kasa', 'listen', [KASA_HOSHII], [HON_HOSHII], [DENWA_HOSHII]),
                understand('s1-read-denwa', 'read', [DENWA_HOSHII], [KASA_HOSHII], [HON_HOSHII]),
                p.carrier_q('s1-carrier-kasu', 'lend-v', ['lend-v', 'borrow-v', 'return-obj']),
                p.carrier_q('s1-carrier-kaesu', 'return-obj', ['return-obj', 'lend-v', 'borrow-v']),
                p.write(
                    's1-write-kasa',
                    'te-hoshii',
                    '{umbrella}を{lend-te}{hoshii-te}です',
                    'Katakan: saya ingin kamu meminjamkan payung.',
                    'Say: I want you to lend me an umbrella.',
                ),
                p.write(
                    's1-write-denwa',
                    'te-hoshii',
                    '{night}は{phone-n}{shinaide}{hoshii-te}です',
                    'Katakan: malam hari saya ingin kamu tidak menelepon.',
                    'Say: at night I want you not to call.',
                ),
                match('s1-match-hoshii', groups['hoshii-g']),
                match('s1-match-gift', groups['gift']),
            ],
        ),
        step(
            'two',
            'Minta tolong santai',
            'Asking casually',
            [
                {'words': ['kurenai', 'moraenai', *groups['tools']]},
                p.pattern(
                    'te-kurenai',
                    'Pakai てくれない? atau てもらえない? untuk minta tolong santai: ちょっとてつだってくれない?',
                    'Use てくれない? or てもらえない? for a casual favor: ちょっとてつだってくれない?',
                    TETSUDAI_KURENAI,
                    JITENSHA_MORAENAI,
                ),
                {'carrier': '借'},
                {'carrier': '隣'},
            ],
            [
                understand('s2-listen-tetsudai', 'listen', [TETSUDAI_KURENAI], [JITENSHA_MORAENAI], [KASA_HOSHII]),
                understand('s2-read-kagi', 'read', [KAGI_KURENAI], [HON_HOSHII], [TETSUDAI_KURENAI]),
                p.carrier_q('s2-carrier-kariru', 'borrow-v', ['borrow-v', 'lend-v', 'return-obj']),
                p.carrier_q('s2-carrier-tonari', 'next-door', ['next-door', 'neighborhood', 'person']),
                p.write(
                    's2-write-jitensha',
                    'te-kurenai',
                    '{bicycle}を{lend-te}{moraenai}',
                    'Minta tolong santai: bisa pinjamin sepedanya?',
                    'Ask casually: could you lend me the bicycle?',
                ),
                p.write(
                    's2-write-kagi',
                    'te-kurenai',
                    '{kagi}を{kaeshite}{kurenai}',
                    'Minta tolong santai: bisa kembalikan kuncinya?',
                    'Ask casually: can you give the key back?',
                ),
                match('s2-match-kurenai', groups['kurenai-g']),
                match('s2-match-tools', groups['tools']),
                understand('s2-listen-hashigo', 'listen', [HASHIGO_KURENAI], [DOUGU_HOSHII], [KAGI_KURENAI]),
            ],
        ),
        step(
            'three',
            'Meneruskan pesan',
            'Passing on a message',
            [
                {'words': [*groups['iwareta-g'], *groups['parcel']]},
                p.pattern(
                    'youni-iwareta',
                    'Pakai ようにいわれました untuk meneruskan permintaan orang lain: おおやさんにきまりをまもるようにいわれました.',
                    'Use ようにいわれました to pass on what someone asked you: おおやさんにきまりをまもるようにいわれました.',
                    RULE_IWARETA,
                    DENGON_IWARETA,
                ),
                {'carrier': '伝'},
                {'carrier': '親'},
            ],
            [
                understand('s3-listen-rule', 'listen', [RULE_IWARETA], [HON_IWARETA], [KAGI_KURENAI]),
                understand('s3-read-dengon', 'read', [DENGON_IWARETA], [RULE_IWARETA], [SHINSETSU]),
                p.carrier_q('s3-carrier-tsutaeru', 'tsutaeru-v', ['tsutaeru-v', 'help-v', 'say-v']),
                p.carrier_q('s3-carrier-shinsetsu', 'kind-na', ['kind-na', 'quiet', 'next-door']),
                p.write(
                    's3-write-rule',
                    'youni-iwareta',
                    '{ooya}に{kimari}を{keep-rule}{youni-iwaremashita}',
                    'Teruskan pesannya: saya diminta pemilik rumah menaati peraturan.',
                    'Pass it on: the landlord told me to follow the rules.',
                ),
                p.write(
                    's3-write-hon',
                    'youni-iwareta',
                    '{next-door}の{person}に{book}を{return-obj}{youni-iwaremashita}',
                    'Teruskan pesannya: saya diminta orang sebelah mengembalikan buku.',
                    'Pass it on: the person next door told me to return the book.',
                ),
                match('s3-match-iwareta', groups['iwareta-g']),
                match('s3-match-parcel', groups['parcel']),
                understand('s3-listen-kozutsumi', 'listen', [KOZUTSUMI_IWARETA], [DENGON_IWARETA], [HASHIGO_KURENAI]),
            ],
        ),
        step(
            'four',
            'Pesan dari tetangga',
            'A note from the neighbors',
            [],
            [
                understand('s4-listen-tonari', 'listen', [SHINSETSU, TETSUDAI_KURENAI], [HON_IWARETA, KASA_HOSHII], [DENGON_IWARETA, DENWA_HOSHII]),
                understand('s4-read-dengon', 'read', [DENGON_IWARETA, HON_HOSHII], [RULE_IWARETA, KAGI_KURENAI], [JITENSHA_MORAENAI, SHINSETSU]),
                match('s4-match-mix', ['dengon', 'tsutaeru-v', 'kurenai', 'shinaide']),
                understand('s4-read-kozutsumi', 'read', [KOZUTSUMI_IWARETA], [DOUGU_HOSHII], [HASHIGO_KURENAI]),
                p.write(
                    's4-write-dengon',
                    'youni-iwareta',
                    '{dengon}を{ooya}に{tsutaeru-v}{youni-iwaremashita}',
                    'Teruskan pesannya: saya diminta menyampaikan pesan titipan ke pemilik rumah.',
                    'Pass it on: I was told to pass the message on to the landlord.',
                ),
                p.write(
                    's4-write-hon',
                    'te-hoshii',
                    '{tomorrow}{book}を{kaeshite}{hoshii-te}です',
                    'Katakan: saya ingin kamu mengembalikan buku besok.',
                    'Say: I want you to return the book tomorrow.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-hoshii',
                    'te-hoshii',
                    '{umbrella}を{lend-te}{hoshii-te}です',
                    'Katakan: saya ingin kamu meminjamkan payung.',
                    'Say: I want you to lend me an umbrella.',
                ),
                p.write(
                    'palm-kurenai',
                    'te-kurenai',
                    '{chotto}{help-te}{kurenai}',
                    'Minta tolong santai: bisa bantu aku sebentar?',
                    'Ask casually: can you help me for a bit?',
                ),
                p.write(
                    'palm-iwareta',
                    'youni-iwareta',
                    '{dengon}を{ooya}に{tsutaeru-v}{youni-iwaremashita}',
                    'Teruskan pesannya: saya diminta menyampaikan pesan titipan ke pemilik rumah.',
                    'Pass it on: I was told to pass the message on to the landlord.',
                ),
                understand('palm-read-dougu', 'read', [DOUGU_HOSHII, KOZUTSUMI_IWARETA], [HASHIGO_KURENAI, DENGON_IWARETA], [KASA_HOSHII, SHINSETSU]),
                understand('palm-listen', 'listen', [DENWA_HOSHII, RULE_IWARETA], [KASA_HOSHII, HON_IWARETA], [KAGI_KURENAI, SHINSETSU]),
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
                    '{night}は{phone-n}{shinaide}{hoshii-te}です',
                    'Katakan: malam hari saya ingin kamu tidak menelepon.',
                    'Say: at night I want you not to call.',
                ),
                p.write(
                    'rev-kurenai',
                    'te-kurenai',
                    '{kagi}を{kaeshite}{kurenai}',
                    'Minta tolong santai: bisa kembalikan kuncinya?',
                    'Ask casually: can you give the key back?',
                ),
                p.write(
                    'rev-iwareta',
                    'youni-iwareta',
                    '{ooya}に{kimari}を{keep-rule}{youni-iwaremashita}',
                    'Teruskan pesannya: saya diminta pemilik rumah menaati peraturan.',
                    'Pass it on: the landlord told me to follow the rules.',
                ),
                understand('rev-read-hashigo', 'read', [HASHIGO_KURENAI], [DOUGU_HOSHII], [KAGI_KURENAI]),
                understand('rev-listen-kozutsumi', 'listen', [KOZUTSUMI_IWARETA], [RULE_IWARETA], [HASHIGO_KURENAI]),
                understand('rev-listen', 'listen', [HON_HOSHII, DENGON_IWARETA], [KASA_HOSHII, RULE_IWARETA], [JITENSHA_MORAENAI, SHINSETSU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw63():
    """Bangun Paw 63 (Kota 4 Kobe · Tahap 2) secara bersih."""
    return _build()
