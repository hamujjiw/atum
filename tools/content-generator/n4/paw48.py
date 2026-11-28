"""Paw 48 (Kota 3 Okayama · Tahap 6 · Kena dan Izin Kerja): Menyuruh, Membiarkan & Minta Izin (Bentuk Kausatif 〜させる / 〜させてください).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-48 ← k2-u12):
- 3 pola tata bahasa: `shieki`, `shieki-kyoka`, `sasete-kudasai`.
- 6 kanji N4 baru: 働 (働く), 早 (早い), 帰 (帰る), 許 (許す), 頼 (頼む), 運 (運ぶ).
- 27 kosakata kunci blueprint (23 kata baru + 4 kata dasar N5/Batch 1/paw-47 yang dirujuk silang:
  `hataraku-v` di paw-39, `return-v` & `rest-v` di N5, `tanomu-v` di paw-47, dengan `hayai-early`
  khusus kanji `早` agar terbedakan dari `fast-a` `速い`, ditambah bentuk kausatif & kausatif-pasif
  reseptif untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-48 ---
        n4_word('hayai-early', 'はやい', 'lebih awal, cepat (waktu)', 'early', '早い'),
        n4_word('yurusu-v', 'ゆるす', 'mengizinkan, memaafkan', 'to allow, to forgive', '許す'),
        n4_word('hakobu-v', 'はこぶ', 'mengangkut, membawa', 'to carry, to transport', '運ぶ'),
        n4_word('tenchou', 'てんちょう', 'manajer toko', 'shop manager', '店長'),
        n4_word('sutaffu', 'スタッフ', 'staf, karyawan', 'staff'),
        n4_word('shifuto', 'シフト', 'jadwal shift kerja', 'work shift'),
        n4_word('kyuukei', 'きゅうけい', 'istirahat kerja', 'break (at work)', '休憩'),
        n4_word('zangyou', 'ざんぎょう', 'lembur', 'overtime work', '残業'),
        n4_word('epuron', 'エプロン', 'celemek', 'apron'),
        n4_word('reji', 'レジ', 'kasir', 'cash register'),
        n4_word('zaiko', 'ざいこ', 'stok barang', 'inventory, stock', '在庫'),
        n4_word('souji', 'そうじ', 'bersih-bersih', 'cleaning', '掃除'),
        n4_word('tetsudau-v', 'てつだう', 'membantu', 'to help', '手伝う'),
        n4_word('makaseru-v', 'まかせる', 'mempercayakan, menyerahkan tugas', 'to entrust, to leave to someone', '任せる'),
        n4_word('jiyuuni', 'じゆうに', 'dengan bebas', 'freely', '自由に'),
        n4_word('hayabiki', 'はやびき', 'pulang lebih awal (izin kerja)', 'leaving work early', '早退'),
        n4_word('chikoku', 'ちこく', 'terlambat', 'being late, tardiness', '遅刻'),
        n4_word('renraku', 'れんらく', 'menghubungi, kabar', 'contact, notice', '連絡'),
        n4_word('kyouryoku', 'きょうりょく', 'kerja sama', 'cooperation', '協力'),
        n4_word('otsukaresama', 'おつかれさま', 'terima kasih atas kerja kerasnya', 'good work today', 'お疲れ様'),
        n4_word('shitsureishimasu', 'しつれいします', 'permisi (masuk/pamit)', 'excuse me', '失礼します'),
        n4_word('tasukaru-v', 'たすかる', 'sangat terbantu', 'to be helped, to be a big help', '助かる'),
        n4_word('shouchishimashita', 'しょうちしました', 'baik, dimengerti (sopan kerja)', 'understood, certainly', '承知しました'),
        # --- Bentuk kausatif & minta izin untuk templat kalimat ---
        form('hayaku', 'はやく', 'lebih awal, cepat-cepat', 'early (adverb)', '早く'),
        form('hakobasemashita', 'はこばせました', 'menyuruh mengangkut', 'made (someone) carry', '運ばせました'),
        form('tetsudawasemashita', 'てつだわせました', 'menyuruh membantu', 'made (someone) help', '手伝わせました'),
        form('soujisaseru', 'そうじさせます', 'menyuruh membersihkan', 'makes (someone) clean', '掃除させます'),
        form('hatarakasemasu', 'はたらかせます', 'menyuruh bekerja', 'makes (someone) work', '働かせます'),
        form('yasumasemashita', 'やすませました', 'mengizinkan beristirahat', 'let (someone) rest', '休ませました'),
        form('erabasemasu', 'えらばせます', 'membiarkan memilih', 'lets (someone) choose', '選ばせます'),
        form('kaerasete-kudasai', 'かえらせてください', 'izinkan saya pulang', 'please let me go home', '帰らせてください'),
        form('kaerasete-itadakemasenka', 'かえらせていただけませんか', 'bolehkah saya izin pulang (sangat sopan)', 'could you please let me go home', '帰らせていただけませんか'),
        form('yasumasete-kudasai', 'やすませてください', 'izinkan saya libur/istirahat', 'please let me take off / rest', '休ませてください'),
        form('tetsudawasete-kudasai', 'てつだわせてください', 'izinkan saya membantu', 'please let me help', '手伝わせてください'),
        form('matasaremashita', 'またされました', 'dibuat menunggu (kausatif-pasif)', 'was made to wait', '待たされました'),
        form('tasukarimasu', 'たすかります', 'sangat terbantu (sopan)', 'that really helps', '助かります'),
        form('makasemasu', 'まかせます', 'mempercayakan (sopan)', 'entrust to (polite)', '任せます'),
    ]

    p = N4Paw(
        48,
        text('Menyuruh & minta izin', 'Make, let & ask permission'),
        words,
        [],
        {
            'shieki': {
                'title': 'Nに/をV(kausatif)させます',
                'reason': text(
                    'Bentuk kausatif (〜させる / 〜せる) menyatakan menyuruh atau membuat seseorang melakukan sesuatu; orang yang disuruh ditandai に (jika ada objek を) atau を.',
                    'The causative form (〜させる / 〜せる) means making someone do something; mark the person with に (when there is an を object) or を.',
                ),
            },
            'shieki-kyoka': {
                'title': 'Nに/をV(kausatif)させる (membiarkan/mengizinkan)',
                'reason': text(
                    'Bentuk kausatif juga bermakna membiarkan atau mengizinkan orang lain melakukan hal yang ia inginkan (mis. manajer mengizinkan staf istirahat).',
                    'The causative form also means letting or allowing someone to do what they want (e.g., the manager lets staff take a break).',
                ),
            },
            'sasete-kudasai': {
                'title': 'V(kausatif)てください・ていただけませんか',
                'reason': text(
                    'Pakai 〜させてください ("izinkan saya ~") atau 〜させていただけませんか (sangat sopan di tempat kerja) untuk meminta izin melakukan sesuatu.',
                    'Use 〜させてください ("please let me ~") or 〜させていただけませんか (extra polite at work) to ask permission to do something.',
                ),
            },
        },
        prev='paw-47',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('働', 'hataraku-v', 'はたら'),
        p.make_carrier('早', 'hayai-early', 'はや', 'hayaku'),
        p.make_carrier('帰', 'return-v', 'かえ'),
        p.make_carrier('許', 'yurusu-v', 'ゆる'),
        p.make_carrier('頼', 'tanomu-v', 'たの'),
        p.make_carrier('運', 'hakobu-v', 'はこ'),
    ]

    # --- Langkah 1: shieki (menyuruh di tempat kerja paruh waktu) ---
    TENCHOU_HAKOBU = L('{tenchou}は{sutaffu}に{box}を{hakobasemashita}',
                       'Manajer toko menyuruh staf mengangkut kotak.',
                       'The shop manager had the staff carry the boxes.', 'shieki')
    TENCHOU_SOUJI = L('{tenchou}は{sutaffu}に{shop}を{soujisaseru}',
                      'Manajer toko menyuruh staf membersihkan toko.',
                      'The shop manager has the staff clean the shop.', 'shieki')
    TENCHOU_TETSUDAU = L('{tenchou}は{self}に{reji}を{tetsudawasemashita}',
                         'Manajer toko menyuruh saya membantu di kasir.',
                         'The shop manager had me help at the register.', 'shieki')
    ZANGYOU_HATARAKU = L('{zangyou}で{sutaffu}を{hatarakasemasu}',
                         'Membuat staf bekerja saat lembur.',
                         'Making the staff work overtime.', 'shieki')
    EPURON_ZAIKO = L('{tenchou}は{sutaffu}に{zaiko}を{hakobasemashita}',
                     'Manajer toko menyuruh staf mengangkut stok barang.',
                     'The shop manager had the staff carry the stock.', 'shieki')
    SHIFUTO_MAKASERU = L('{tenchou}は{sutaffu}に{shifuto}の{kyouryoku}を{makasemasu}',
                         'Manajer mempercayakan kerja sama jadwal shift kepada staf.',
                         'The manager entrusts shift cooperation to the staff.', 'shieki')

    # --- Langkah 2: shieki-kyoka & sasete-kudasai ---
    TENCHOU_YASUMU = L('{tenchou}は{sutaffu}を{kyuukei}で{yasumasemashita}',
                       'Manajer toko mengizinkan staf beristirahat saat jam istirahat.',
                       'The shop manager let the staff rest during the break.', 'shieki-kyoka')
    JIYUU_ERABU = L('{tenchou}は{sutaffu}に{jiyuuni}{shifuto}を{erabasemasu}',
                    'Manajer membiarkan staf memilih jadwal shift dengan bebas.',
                    'The manager lets the staff choose their shifts freely.', 'shieki-kyoka')
    HAYAKU_KAERU = L('{today}は{hayaku}{kaerasete-kudasai}',
                     'Hari ini izinkan saya pulang lebih awal.',
                     'Please let me go home early today.', 'sasete-kudasai')
    HAYAKU_POLITE = L('{tomorrow}、{hayaku}{kaerasete-itadakemasenka}',
                      'Besok, bolehkah saya meminta izin pulang lebih awal?',
                      'Tomorrow, could you please let me leave early?', 'sasete-kudasai')
    ASHITA_YASUMU = L('{tomorrow}の{arubaito}を{yasumasete-kudasai}',
                      'Izinkan saya libur dari kerja paruh waktu besok.',
                      'Please let me take tomorrow off from my part-time job.', 'sasete-kudasai')
    TETSUDAU_IZIN = L('{zaiko}の{souji}を{tetsudawasete-kudasai}',
                      'Izinkan saya membantu membersihkan stok barang.',
                      'Please let me help clean the stock area.', 'sasete-kudasai')
    SHOUCHI_LINE = L('{shouchishimashita}、{renraku}してくれて{tasukarimasu}',
                     'Baik dimengerti, terima kasih sudah menghubungi, sangat terbantu.',
                     'Understood; thank you for letting me know—that really helps.', 'sasete-kudasai')

    # --- Langkah 3: kontras pasif vs kausatif + kausatif-pasif reseptif ---
    MATASARETA = L('{reji}で{little}{matasaremashita}',
                   'Di kasir saya sempat dibuat menunggu sebentar.',
                   'I was made to wait a little at the register.', 'shieki')
    CHIKOKU_YURUSU = L('{chikoku}と{hayabiki}は{renraku}すれば{yurusu-v}',
                       'Terlambat dan pulang awal diizinkan kalau memberi kabar.',
                       'Being late or leaving early is allowed if you give notice.', 'shieki-kyoka')
    OTSUKARE_LINE = L('{otsukaresama}、{shitsureishimasu}',
                      'Terima kasih atas kerja kerasnya, saya permisi pulang duluan.',
                      'Good work today; excuse me for leaving.', 'sasete-kudasai')
    TASUKARU_LINE = L('{tetsudawasete-kudasai}、{kyouryoku}すれば{tasukarimasu}',
                      'Izinkan saya membantu; kalau bekerja sama pasti sangat terbantu.',
                      'Please let me help; cooperating will really help.', 'sasete-kudasai')

    groups = {
        'workplace': ['tenchou', 'sutaffu', 'shifuto', 'kyuukei', 'zangyou'],
        'shop-duty': ['epuron', 'reji', 'zaiko', 'souji', 'hakobu-v'],
        'perm-vocab': ['hayai-early', 'yurusu-v', 'tetsudau-v', 'makaseru-v', 'jiyuuni'],
        'etiquette': ['hayabiki', 'chikoku', 'renraku', 'kyouryoku', 'tasukaru-v'],
        'greetings': ['otsukaresama', 'shitsureishimasu', 'shouchishimashita', 'hayaku', 'tasukarimasu', 'makasemasu'],
        'shieki-f': ['hakobasemashita', 'tetsudawasemashita', 'soujisaseru', 'hatarakasemasu', 'yasumasemashita', 'erabasemasu'],
        'izin-f': ['kaerasete-kudasai', 'kaerasete-itadakemasenka', 'yasumasete-kudasai', 'tetsudawasete-kudasai', 'matasaremashita'],
    }

    steps = [
        step(
            'one',
            'Kerja & disuruh manajer',
            'Work & told by the manager',
            [
                {'words': [*groups['workplace'], *groups['shop-duty'], 'hayai-early', 'hayaku', 'hakobasemashita', 'tetsudawasemashita', 'soujisaseru', 'hatarakasemasu', 'makaseru-v', 'makasemasu', 'kyouryoku']},
                p.pattern(
                    'shieki',
                    'Ubah kata kerja ke kausatif (〜させます / 〜せます) untuk menyatakan menyuruh seseorang melakukan tugas: はこばせました (menyuruh mengangkut).',
                    'Change the verb to causative (〜させます / 〜せます) to say you make someone do a task: はこばせました (had them carry).',
                    TENCHOU_HAKOBU,
                    TENCHOU_SOUJI,
                ),
                {'carrier': '働'},
                {'carrier': '早'},
                {'carrier': '帰'},
            ],
            [
                understand('s1-listen-hakobu', 'listen', [TENCHOU_HAKOBU], [TENCHOU_SOUJI], [TENCHOU_TETSUDAU]),
                understand('s1-read-zangyou', 'read', [ZANGYOU_HATARAKU], [EPURON_ZAIKO], [SHIFUTO_MAKASERU]),
                p.carrier_q('s1-carrier-hataraku', 'hataraku-v', ['hataraku-v', 'hakobu-v', 'return-v']),
                p.carrier_q('s1-carrier-hayai', 'hayai-early', ['hayai-early', 'zangyou', 'kyuukei']),
                p.carrier_q('s1-carrier-kaeru', 'return-v', ['return-v', 'hataraku-v', 'hakobu-v']),
                p.write(
                    's1-write-hakobu',
                    'shieki',
                    '{tenchou}は{sutaffu}に{box}を{hakobasemashita}',
                    'Ceritakan tugas toko: manajer toko menyuruh staf mengangkut kotak.',
                    'Describe a shop task: the shop manager had the staff carry the boxes.',
                ),
                p.write(
                    's1-write-reji',
                    'shieki',
                    '{tenchou}は{self}に{reji}を{tetsudawasemashita}',
                    'Ceritakan: manajer toko menyuruh saya membantu di kasir.',
                    'Say: the shop manager had me help at the register.',
                ),
                match('s1-match-workplace', groups['workplace']),
                match('s1-match-duty', groups['shop-duty']),
            ],
        ),
        step(
            'two',
            'Mengizinkan & minta izin',
            'Letting & asking permission',
            [
                {'words': ['yurusu-v', 'tetsudau-v', 'jiyuuni', 'yasumasemashita', 'erabasemasu', 'kaerasete-kudasai', 'kaerasete-itadakemasenka', 'yasumasete-kudasai', 'tetsudawasete-kudasai', 'shouchishimashita', 'renraku', 'tasukarimasu']},
                p.pattern(
                    'shieki-kyoka',
                    'Kausatif juga dipakai untuk membiarkan atau mengizinkan: てんちょうはスタッフをやすませました (manajer mengizinkan staf beristirahat).',
                    'The causative also means letting or allowing: てんちょうはスタッフをやすませました (the manager let the staff rest).',
                    TENCHOU_YASUMU,
                    JIYUU_ERABU,
                ),
                p.pattern(
                    'sasete-kudasai',
                    'Pakai 〜させてください atau 〜させていただけませんか untuk meminta izin sopan: はやくかえらせていただけませんか (bolehkah saya izin pulang lebih awal?).',
                    'Use 〜させてください or 〜させていただけませんか to politely ask permission: はやくかえらせていただけませんか (could you let me leave early?).',
                    HAYAKU_KAERU,
                    HAYAKU_POLITE,
                ),
                {'carrier': '許'},
                {'carrier': '頼'},
                {'carrier': '運'},
            ],
            [
                understand('s2-listen-kyoka', 'listen', [TENCHOU_YASUMU], [JIYUU_ERABU], [HAYAKU_KAERU]),
                understand('s2-read-izin', 'read', [HAYAKU_POLITE], [ASHITA_YASUMU], [TETSUDAU_IZIN]),
                understand('s2-read-shouchi', 'read', [SHOUCHI_LINE], [HAYAKU_KAERU], [TENCHOU_YASUMU]),
                p.carrier_q('s2-carrier-yurusu', 'yurusu-v', ['yurusu-v', 'tetsudau-v', 'makaseru-v']),
                p.carrier_q('s2-carrier-tanomu', 'tanomu-v', ['tanomu-v', 'yurusu-v', 'hakobu-v']),
                p.carrier_q('s2-carrier-hakobu', 'hakobu-v', ['hakobu-v', 'tetsudau-v', 'yurusu-v']),
                p.write(
                    's2-write-kaeru',
                    'sasete-kudasai',
                    '{today}は{hayaku}{kaerasete-kudasai}',
                    'Minta izin ke manajer: hari ini izinkan saya pulang lebih awal.',
                    'Ask your manager: please let me go home early today.',
                ),
                p.write(
                    's2-write-polite',
                    'sasete-kudasai',
                    '{tomorrow}、{hayaku}{kaerasete-itadakemasenka}',
                    'Minta izin dengan sangat sopan: besok, bolehkah saya izin pulang lebih awal?',
                    'Ask very politely: tomorrow, could you please let me leave early?',
                ),
                match('s2-match-perm', groups['perm-vocab']),
                match('s2-match-shieki', groups['shieki-f']),
            ],
        ),
        step(
            'three',
            'Bedanya pasif vs kausatif',
            'Passive vs Causative',
            [
                {'words': ['hayabiki', 'chikoku', 'tasukaru-v', 'otsukaresama', 'shitsureishimasu', 'matasaremashita']},
            ],
            [
                understand('s3-listen-contrast', 'listen', [MATASARETA], [CHIKOKU_YURUSU], [OTSUKARE_LINE]),
                understand('s3-read-tasukaru', 'read', [TASUKARU_LINE], [MATASARETA], [CHIKOKU_YURUSU]),
                p.write(
                    's3-write-yasumu',
                    'sasete-kudasai',
                    '{tomorrow}の{arubaito}を{yasumasete-kudasai}',
                    'Minta izin libur: izinkan saya libur dari kerja paruh waktu besok.',
                    'Ask for time off: please let me take tomorrow off from my part-time job.',
                ),
                p.write(
                    's3-write-erabu',
                    'shieki-kyoka',
                    '{tenchou}は{sutaffu}に{jiyuuni}{shifuto}を{erabasemasu}',
                    'Ceritakan: manajer membiarkan staf memilih jadwal shift dengan bebas.',
                    'Say: the manager lets the staff choose their shifts freely.',
                ),
                match('s3-match-etiquette', groups['etiquette']),
                match('s3-match-greetings', groups['greetings']),
                match('s3-match-izin', groups['izin-f']),
            ],
        ),
        step(
            'four',
            'Di toko tempat kerja paruh waktu',
            'At the part-time shop',
            [],
            [
                understand('s4-listen-shop1', 'listen', [HAYAKU_POLITE, SHOUCHI_LINE], [TENCHOU_HAKOBU, TENCHOU_YASUMU], [TETSUDAU_IZIN, OTSUKARE_LINE]),
                understand('s4-read-shop2', 'read', [TENCHOU_SOUJI, JIYUU_ERABU], [ASHITA_YASUMU, CHIKOKU_YURUSU], [EPURON_ZAIKO, TASUKARU_LINE]),
                p.write(
                    's4-write-tetsudau',
                    'sasete-kudasai',
                    '{zaiko}の{souji}を{tetsudawasete-kudasai}',
                    'Tawarkan bantuan dengan sopan: izinkan saya membantu membersihkan stok barang.',
                    'Offer help politely: please let me help clean the stock area.',
                ),
                p.write(
                    's4-write-yasumasu',
                    'shieki-kyoka',
                    '{tenchou}は{sutaffu}を{kyuukei}で{yasumasemashita}',
                    'Ceritakan: manajer toko mengizinkan staf beristirahat saat jam istirahat.',
                    'Say: the shop manager let the staff rest during the break.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Kerja Paruh Waktu',
            'Part-time job challenge',
            [],
            [
                p.write(
                    'palm-shieki',
                    'shieki',
                    '{tenchou}は{sutaffu}に{shop}を{soujisaseru}',
                    'Ceritakan: manajer toko menyuruh staf membersihkan toko.',
                    'Say: the shop manager has the staff clean the shop.',
                ),
                p.write(
                    'palm-kyoka',
                    'shieki-kyoka',
                    '{tenchou}は{sutaffu}を{kyuukei}で{yasumasemashita}',
                    'Ceritakan: manajer toko mengizinkan staf beristirahat saat jam istirahat.',
                    'Say: the shop manager let the staff rest during the break.',
                ),
                p.write(
                    'palm-izin',
                    'sasete-kudasai',
                    '{tomorrow}、{hayaku}{kaerasete-itadakemasenka}',
                    'Minta izin dengan sangat sopan: besok, bolehkah saya izin pulang lebih awal?',
                    'Ask very politely: tomorrow, could you please let me leave early?',
                ),
                understand('palm-listen', 'listen', [HAYAKU_KAERU, SHOUCHI_LINE], [TENCHOU_HAKOBU, OTSUKARE_LINE], [JIYUU_ERABU, TASUKARU_LINE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-shieki',
                    'shieki',
                    '{tenchou}は{sutaffu}に{box}を{hakobasemashita}',
                    'Ceritakan: manajer toko menyuruh staf mengangkut kotak.',
                    'Say: the shop manager had the staff carry the boxes.',
                ),
                p.write(
                    'rev-kyoka',
                    'shieki-kyoka',
                    '{tenchou}は{sutaffu}に{jiyuuni}{shifuto}を{erabasemasu}',
                    'Ceritakan: manajer membiarkan staf memilih jadwal shift dengan bebas.',
                    'Say: the manager lets the staff choose their shifts freely.',
                ),
                p.write(
                    'rev-izin',
                    'sasete-kudasai',
                    '{today}は{hayaku}{kaerasete-kudasai}',
                    'Minta izin: hari ini izinkan saya pulang lebih awal.',
                    'Ask permission: please let me go home early today.',
                ),
                understand('rev-listen', 'listen', [TENCHOU_TETSUDAU, TENCHOU_YASUMU], [HAYAKU_POLITE, SHOUCHI_LINE], [MATASARETA, OTSUKARE_LINE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw48():
    return _build()


PAW48 = build_paw48()
