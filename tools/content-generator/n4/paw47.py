"""Paw 47 (Kota 3 Okayama · Tahap 6 · Kena dan Izin Kerja): Kena Juga (Bentuk Pasif 〜られる).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-47 ← k2-u11):
- 3 pola tata bahasa: `ukemi`, `ukemi-meiwaku`, `ukemi-de`.
- 6 kanji N4 baru: 落 (落とす), 怒 (怒る), 褒 (褒める), 盗 (盗む), 壊 (壊す), 割 (割る).
- 27 kosakata kunci blueprint (24 kata baru + 3 kata dasar N5/Batch 1 yang dirujuk silang:
  `otosu-v` di paw-40, `bicycle`, `cup`, ditambah bentuk pasif lampau/keadaan untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-47 ---
        n4_word('okoru-v', 'おこる', 'marah, memarahi', 'to get angry, to scold', '怒る'),
        n4_word('homeru-v', 'ほめる', 'memuji', 'to praise', '褒める'),
        n4_word('nusumu-v', 'ぬすむ', 'mencuri', 'to steal', '盗む'),
        n4_word('kowasu-v', 'こわす', 'merusak (transitif)', 'to break (something)', '壊す'),
        n4_word('waru-v', 'わる', 'memecahkan (transitif)', 'to crack, to break (glass/plate)', '割る'),
        n4_word('fumu-v', 'ふむ', 'menginjak', 'to step on', '踏む'),
        n4_word('osu-v', 'おす', 'mendorong, menekan', 'to push, to press', '押す'),
        n4_word('warau-v', 'わらう', 'tertawa, menertawakan', 'to laugh', '笑う'),
        n4_word('sasou-v', 'さそう', 'mengajak', 'to invite', '誘う'),
        n4_word('tanomu-v', 'たのむ', 'meminta tolong, memesan', 'to ask a favor, to order', '頼む'),
        n4_word('shikaru-v', 'しかる', 'menegur, memarahi', 'to scold', '叱る'),
        n4_word('naku-v', 'なく', 'menangis', 'to cry', '泣く'),
        n4_word('nureru-v', 'ぬれる', 'basah kuyup', 'to get wet', '濡れる'),
        n4_word('ashi', 'あし', 'kaki', 'foot, leg', '足'),
        n4_word('manindensha', 'まんいんでんしゃ', 'kereta penuh sesak', 'packed train', '満員電車'),
        n4_word('osara', 'おさら', 'piring', 'plate, dish', 'お皿'),
        n4_word('bijutsukan', 'びじゅつかん', 'museum seni', 'art museum', '美術館'),
        n4_word('hiraku-v', 'ひらく', 'mengadakan, membuka', 'to hold (an event), to open', '開く'),
        n4_word('sekaijuu', 'せかいじゅう', 'di seluruh dunia', 'around the world', '世界中'),
        n4_word('saiaku', 'さいあく', 'parah sekali, sial banget', 'the worst', '最悪'),
        n4_word('bikkuri-suru', 'びっくりする', 'kaget, terkejut', 'to be surprised'),
        n4_word('hotto-suru', 'ほっとする', 'merasa lega', 'to feel relieved'),
        n4_word('hidoi-a', 'ひどい', 'parah, keterlaluan', 'terrible, awful'),
        n4_word('meiwaku', 'めいわく', 'merepotkan, gangguan', 'trouble, annoyance', '迷惑'),
        # --- Bentuk pasif (ukemi) untuk templat kalimat ---
        form('homeraremashita', 'ほめられました', 'dipuji', 'was praised', '褒められました'),
        form('okoraremashita', 'おこられました', 'dimarahi', 'was scolded', '怒られました'),
        form('shikararemashita', 'しかられました', 'ditegur', 'was scolded', '叱られました'),
        form('sasowaremashita', 'さそわれました', 'diajak', 'was invited', '誘われました'),
        form('tanomaremashita', 'たのまれました', 'dimintai tolong', 'was asked a favor', '頼まれました'),
        form('warawaremashita', 'わらわれました', 'ditertawakan', 'was laughed at', '笑われました'),
        form('furaremashita', 'ふられました', 'kehujanan (kena hujan)', 'got rained on', '降られました'),
        form('fumaremashita', 'ふまれました', 'terinjak', 'got stepped on', '踏まれました'),
        form('osaremashita', 'おされました', 'terdorong', 'got pushed', '押されました'),
        form('nusumaremashita', 'ぬすまれました', 'dicuri', 'got stolen', '盗まれました'),
        form('kowasaremashita', 'こわされました', 'dirusak', 'got broken', '壊されました'),
        form('wararemashita', 'わられました', 'dipecahkan', 'got broken/cracked', '割られました'),
        form('nakaremashita', 'なかれました', 'ditangisi (terganggu tangisan)', 'got cried on', '泣かれました'),
        form('tsukurareteimasu', 'つくられています', 'dibuat (pasif fakta)', 'is made / produced', '作られています'),
        form('hirakareteimasu', 'ひらかれています', 'diadakan (pasif fakta)', 'is held', '開かれています'),
        form('aishite-rarete', 'しられています', 'dikenal (pasif fakta)', 'is known', '知られています'),
        form('nuremashita', 'ぬれました', 'basah kuyup (lampau)', 'got wet', '濡れました'),
    ]

    p = N4Paw(
        47,
        text('Kena juga', 'Happened to me'),
        words,
        [],
        {
            'ukemi': {
                'title': 'N(pelaku)にV(pasif)られました',
                'reason': text(
                    'Bentuk pasif langsung menceritakan hal yang dilakukan orang lain kepadamu (dipuji, dimarahi, diajak); pelakunya ditandai partikel に.',
                    'The direct passive tells what someone else did to you (praised, scolded, invited); mark the doer with に.',
                ),
            },
            'ukemi-meiwaku': {
                'title': 'NにNをV(pasif)られました・雨に降られました',
                'reason': text(
                    'Pasif merugikan (meiwaku) menyatakan kejadian tak enak yang menimpamu, seperti kaki terinjak di kereta atau kehujanan di jalan pulang.',
                    'The suffering (meiwaku) passive expresses an unwelcome event that affected you, like getting your foot stepped on or getting caught in the rain.',
                ),
            },
            'ukemi-de': {
                'title': 'Nは(tempat)でV(pasif)ています',
                'reason': text(
                    'Saat pelakunya tidak penting (fakta umum seperti produk khas atau acara), pakai bentuk pasif + ています (dibuat di / diadakan di).',
                    'When the doer is unimportant (general facts like local products or events), use passive + ています (is made in / is held at).',
                ),
            },
        },
        prev='paw-46',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('落', 'otosu-v', 'お'),
        p.make_carrier('怒', 'okoru-v', 'おこ'),
        p.make_carrier('褒', 'homeru-v', 'ほ'),
        p.make_carrier('盗', 'nusumu-v', 'ぬす'),
        p.make_carrier('壊', 'kowasu-v', 'こわ'),
        p.make_carrier('割', 'waru-v', 'わ'),
    ]

    # --- Langkah 1: ukemi (pasif langsung) ---
    SENSEI_HOMERU = L('{teacher}に{homeraremashita}', 'Saya dipuji oleh guru.', 'I was praised by the teacher.', 'ukemi')
    SENSEI_OKORU = L('{teacher}に{okoraremashita}', 'Saya dimarahi oleh guru.', 'I was scolded by the teacher.', 'ukemi')
    SENSEI_SHIKARU = L('{homework}を{wasurete}、{teacher}に{shikararemashita}', 'Karena lupa PR, saya ditegur guru.', 'Because I forgot my homework, I was scolded by the teacher.', 'ukemi')
    FRIEND_SASOU = L('{friend}に{matsuri}へ{sasowaremashita}', 'Saya diajak teman pergi ke festival.', 'I was invited to the festival by my friend.', 'ukemi')
    FRIEND_TANOMU = L('{friend}に{photo}を{tanomaremashita}', 'Saya dimintai tolong teman untuk memotret.', 'I was asked by my friend to take a photo.', 'ukemi')
    MINNA_WARAU = L('{machigaete}、{everyone}に{warawaremashita}', 'Karena keliru, saya ditertawakan semua orang.', 'Because I made a mistake, I was laughed at by everyone.', 'ukemi')
    HOTTO_LINE = L('{teacher}に{homeraremashita}から、{hotto-suru}', 'Karena dipuji guru, saya merasa lega.', 'Since I was praised by the teacher, I feel relieved.', 'ukemi')

    # --- Langkah 2: ukemi-meiwaku (pasif merugikan) ---
    AME_FURARETA = L('{road}で{rain}に{furaremashita}', 'Saya kehujanan di jalan.', 'I got caught in the rain on the road.', 'ukemi-meiwaku')
    AME_NURETA = L('{rain}に{furaremashita}から、{zenbu}{nuremashita}', 'Karena kehujanan, semuanya basah kuyup.', 'Because I got rained on, everything got soaked.', 'ukemi-meiwaku')
    ASHI_FUMARETA = L('{manindensha}で{person}に{ashi}を{fumaremashita}', 'Di kereta penuh sesak, kaki saya terinjak orang.', 'On the packed train, someone stepped on my foot.', 'ukemi-meiwaku')
    MANIN_OSARETA = L('{manindensha}で{osaremashita}、{hidoi-a}です', 'Di kereta penuh saya terdorong, parah sekali.', 'I got pushed on the packed train; it was awful.', 'ukemi-meiwaku')
    JITENSHA_NUSUMU = L('{station}の{near}で{bicycle}を{nusumaremashita}', 'Di dekat stasiun sepeda saya dicuri.', 'My bicycle was stolen near the station.', 'ukemi-meiwaku')
    KOPPU_WARARETA = L('{child}に{cup}と{osara}を{wararemashita}', 'Gelas dan piring saya dipecahkan anak-anak.', 'My glass and plate were broken by a child.', 'ukemi-meiwaku')
    BAG_KOWASARETA = L('{bag}を{kowasaremashita}、{saiaku}です', 'Tas saya dirusak, sial banget.', 'My bag got broken; it is the worst.', 'ukemi-meiwaku')
    CHILD_NAKARETA = L('{bus}で{child}に{nakaremashita}、{meiwaku}でした', 'Di bus saya terganggu anak yang menangis, merepotkan.', 'A child cried next to me on the bus; it was troublesome.', 'ukemi-meiwaku')

    # --- Langkah 3: ukemi-de (pasif fakta produk & acara Okayama) ---
    MOMO_OKAYAMA = L('{oishisou}{momo}は{okayama}で{tsukurareteimasu}',
                     'Buah persik yang kelihatan enak dibuat/dihasilkan di Okayama.',
                     'Delicious-looking peaches are produced in Okayama.', 'ukemi-de')
    BIZEN_SEKAI = L('{bizenyaki}は{sekaijuu}で{aishite-rarete}',
                    'Keramik Bizen dikenal di seluruh dunia.',
                    'Bizen pottery is known around the world.', 'ukemi-de')
    IBENTO_BIJUTSU = L('{bijutsukan}で{ibento}が{hirakareteimasu}',
                       'Di museum seni sedang diadakan acara.',
                       'An event is being held at the art museum.', 'ukemi-de')
    BIKKURI_LINE = L('{wallet}を{otoshite}、{bikkuri-suru}',
                     'Saya menjatuhkan dompet dan terkejut.',
                     'I dropped my wallet and was surprised.', 'ukemi')

    groups = {
        'actions1': ['nusumu-v', 'kowasu-v', 'waru-v', 'fumu-v', 'osu-v'],
        'actions2': ['okoru-v', 'homeru-v', 'warau-v', 'sasou-v', 'tanomu-v', 'shikaru-v'],
        'incident': ['naku-v', 'nureru-v', 'ashi', 'manindensha', 'osara', 'nuremashita'],
        'culture': ['bijutsukan', 'hiraku-v', 'sekaijuu', 'tsukurareteimasu', 'hirakareteimasu', 'aishite-rarete'],
        'feelings': ['saiaku', 'bikkuri-suru', 'hotto-suru', 'hidoi-a', 'meiwaku'],
        'ukemi1': ['homeraremashita', 'okoraremashita', 'shikararemashita', 'sasowaremashita', 'tanomaremashita', 'warawaremashita'],
        'ukemi2': ['furaremashita', 'fumaremashita', 'osaremashita', 'nusumaremashita', 'kowasaremashita', 'wararemashita', 'nakaremashita'],
    }

    steps = [
        step(
            'one',
            'Dimarahi dan dipuji',
            'Scolded and praised',
            [
                {'words': ['okoru-v', 'homeru-v', 'warau-v', 'sasou-v', 'tanomu-v', 'shikaru-v', *groups['ukemi1'], 'hotto-suru', 'bikkuri-suru']},
                p.pattern(
                    'ukemi',
                    'Ubah kata kerja ke pasif (〜られる / 〜れる) dan tandai pelakunya dengan に: せんせいにほめられました (dipuji guru).',
                    'Change the verb to passive (〜られる / 〜れる) and mark the doer with に: せんせいにほめられました (was praised by the teacher).',
                    SENSEI_HOMERU,
                    FRIEND_SASOU,
                ),
                {'carrier': '落'},
                {'carrier': '怒'},
                {'carrier': '褒'},
            ],
            [
                understand('s1-listen-homeru', 'listen', [SENSEI_HOMERU], [SENSEI_OKORU], [FRIEND_SASOU]),
                understand('s1-read-shikaru', 'read', [SENSEI_SHIKARU], [FRIEND_TANOMU], [MINNA_WARAU]),
                understand('s1-read-hotto', 'read', [HOTTO_LINE], [BIKKURI_LINE], [SENSEI_OKORU]),
                p.carrier_q('s1-carrier-otosu', 'otosu-v', ['otosu-v', 'okoru-v', 'homeru-v']),
                p.carrier_q('s1-carrier-okoru', 'okoru-v', ['okoru-v', 'homeru-v', 'shikaru-v']),
                p.carrier_q('s1-carrier-homeru', 'homeru-v', ['homeru-v', 'okoru-v', 'sasou-v']),
                p.write(
                    's1-write-homeru',
                    'ukemi',
                    '{teacher}に{homeraremashita}',
                    'Ceritakan kabar baik: saya dipuji oleh guru.',
                    'Share good news: I was praised by the teacher.',
                ),
                p.write(
                    's1-write-sasou',
                    'ukemi',
                    '{friend}に{matsuri}へ{sasowaremashita}',
                    'Ceritakan: saya diajak teman pergi ke festival.',
                    'Say: I was invited to the festival by my friend.',
                ),
                match('s1-match-ukemi1', groups['ukemi1']),
                match('s1-match-actions2', groups['actions2']),
            ],
        ),
        step(
            'two',
            'Kehujanan & barang rusak',
            'Caught in the rain & broken',
            [
                {'words': ['nusumu-v', 'kowasu-v', 'waru-v', 'fumu-v', 'osu-v', *groups['incident'], *groups['ukemi2'], 'saiaku', 'hidoi-a', 'meiwaku']},
                p.pattern(
                    'ukemi-meiwaku',
                    'Pasif merugikan memakai に untuk sumber gangguan dan を untuk milikmu yang terkena: あめにふられました (kehujanan), あしをふまれました (kaki terinjak).',
                    'The suffering passive marks the cause with に and your affected item with を: あめにふられました (got rained on), あしをふまれました (had my foot stepped on).',
                    AME_FURARETA,
                    ASHI_FUMARETA,
                ),
                {'carrier': '盗'},
                {'carrier': '壊'},
                {'carrier': '割'},
            ],
            [
                understand('s2-listen-ame', 'listen', [AME_FURARETA], [ASHI_FUMARETA], [JITENSHA_NUSUMU]),
                understand('s2-read-koppu', 'read', [KOPPU_WARARETA], [BAG_KOWASARETA], [CHILD_NAKARETA]),
                understand('s2-read-nureta', 'read', [AME_NURETA], [MANIN_OSARETA], [JITENSHA_NUSUMU]),
                p.carrier_q('s2-carrier-nusumu', 'nusumu-v', ['nusumu-v', 'kowasu-v', 'waru-v']),
                p.carrier_q('s2-carrier-kowasu', 'kowasu-v', ['kowasu-v', 'waru-v', 'nusumu-v']),
                p.carrier_q('s2-carrier-waru', 'waru-v', ['waru-v', 'kowasu-v', 'fumu-v']),
                p.write(
                    's2-write-ame',
                    'ukemi-meiwaku',
                    '{road}で{rain}に{furaremashita}',
                    'Ceritakan kejadian sial: saya kehujanan di jalan.',
                    'Share an unlucky event: I got caught in the rain on the road.',
                ),
                p.write(
                    's2-write-ashi',
                    'ukemi-meiwaku',
                    '{manindensha}で{person}に{ashi}を{fumaremashita}',
                    'Ceritakan: di kereta penuh sesak, kaki saya terinjak orang.',
                    'Say: on the packed train, someone stepped on my foot.',
                ),
                match('s2-match-actions1', groups['actions1']),
                match('s2-match-incident', groups['incident']),
                match('s2-match-ukemi2', groups['ukemi2']),
            ],
        ),
        step(
            'three',
            'Dibuat di Okayama',
            'Made in Okayama',
            [
                {'words': groups['culture']},
                p.pattern(
                    'ukemi-de',
                    'Untuk fakta umum (produk khas, acara, benda terkenal), pakai Nは(tempat)で〜られています tanpa perlu menyebut pelakunya.',
                    'For general facts (local goods, events, famous things), use Nは(place)で〜られています without naming a doer.',
                    MOMO_OKAYAMA,
                    IBENTO_BIJUTSU,
                ),
            ],
            [
                understand('s3-listen-de', 'listen', [MOMO_OKAYAMA], [BIZEN_SEKAI], [IBENTO_BIJUTSU]),
                understand('s3-read-sekai', 'read', [BIZEN_SEKAI], [MOMO_OKAYAMA], [IBENTO_BIJUTSU]),
                p.write(
                    's3-write-bizen',
                    'ukemi-de',
                    '{bizenyaki}は{sekaijuu}で{aishite-rarete}',
                    'Jelaskan fakta umum: keramik Bizen dikenal di seluruh dunia.',
                    'State a general fact: Bizen pottery is known around the world.',
                ),
                p.write(
                    's3-write-ibento',
                    'ukemi-de',
                    '{bijutsukan}で{ibento}が{hirakareteimasu}',
                    'Jelaskan acara kota: di museum seni sedang diadakan acara.',
                    'Describe a town event: an event is being held at the art museum.',
                ),
                match('s3-match-culture', groups['culture']),
                match('s3-match-feelings', groups['feelings']),
            ],
        ),
        step(
            'four',
            'Curhat sore hari di rumah',
            'Venting about a rough day at home',
            [],
            [
                understand('s4-listen-vent1', 'listen', [AME_NURETA, ASHI_FUMARETA], [SENSEI_SHIKARU, HOTTO_LINE], [JITENSHA_NUSUMU, BAG_KOWASARETA]),
                understand('s4-read-vent2', 'read', [MANIN_OSARETA, SENSEI_HOMERU], [KOPPU_WARARETA, CHILD_NAKARETA], [MOMO_OKAYAMA, IBENTO_BIJUTSU]),
                p.write(
                    's4-write-jitensha',
                    'ukemi-meiwaku',
                    '{station}の{near}で{bicycle}を{nusumaremashita}',
                    'Ceritakan insiden: di dekat stasiun sepeda saya dicuri.',
                    'Report the incident: my bicycle was stolen near the station.',
                ),
                p.write(
                    's4-write-hotto',
                    'ukemi',
                    '{teacher}に{homeraremashita}から、{hotto-suru}',
                    'Tutup curhat dengan kabar baik: karena dipuji guru, saya merasa lega.',
                    'End on a bright note: since I was praised by the teacher, I feel relieved.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Hari Sial Okayama',
            'Okayama rough day challenge',
            [],
            [
                p.write(
                    'palm-ukemi',
                    'ukemi',
                    '{teacher}に{okoraremashita}',
                    'Ceritakan: saya dimarahi oleh guru.',
                    'Say: I was scolded by the teacher.',
                ),
                p.write(
                    'palm-meiwaku',
                    'ukemi-meiwaku',
                    '{child}に{cup}と{osara}を{wararemashita}',
                    'Ceritakan: gelas dan piring saya dipecahkan anak-anak.',
                    'Say: my glass and plate were broken by a child.',
                ),
                p.write(
                    'palm-de',
                    'ukemi-de',
                    '{oishisou}{momo}は{okayama}で{tsukurareteimasu}',
                    'Jelaskan: buah persik yang kelihatan enak dihasilkan di Okayama.',
                    'Explain: delicious-looking peaches are produced in Okayama.',
                ),
                understand('palm-listen', 'listen', [AME_FURARETA, SENSEI_HOMERU], [ASHI_FUMARETA, FRIEND_SASOU], [JITENSHA_NUSUMU, BIZEN_SEKAI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ukemi',
                    'ukemi',
                    '{friend}に{photo}を{tanomaremashita}',
                    'Ceritakan: saya dimintai tolong teman untuk memotret.',
                    'Say: I was asked by my friend to take a photo.',
                ),
                p.write(
                    'rev-meiwaku',
                    'ukemi-meiwaku',
                    '{rain}に{furaremashita}から、{zenbu}{nuremashita}',
                    'Ceritakan: karena kehujanan, semuanya basah kuyup.',
                    'Say: because I got rained on, everything got soaked.',
                ),
                p.write(
                    'rev-de',
                    'ukemi-de',
                    '{bijutsukan}で{ibento}が{hirakareteimasu}',
                    'Jelaskan: di museum seni sedang diadakan acara.',
                    'Explain: an event is being held at the art museum.',
                ),
                understand('rev-listen', 'listen', [SENSEI_SHIKARU, HOTTO_LINE], [AME_NURETA, MANIN_OSARETA], [MOMO_OKAYAMA, BIZEN_SEKAI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw47():
    return _build()


PAW47 = build_paw47()
