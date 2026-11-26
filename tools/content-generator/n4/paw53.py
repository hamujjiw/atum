"""Paw 53 (Kota 4 Kobe · Tahap 1 · Pindahan & Aturan): Mulai Tinggal di Kobe (〜ことにする / 〜ことになる / 〜ことにしている).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-53 ← k4-u1):
- 3 pola tata bahasa: `koto-ni-suru`, `koto-ni-naru`, `koto-ni-shiteiru`.
- 6 kanji baru slot 1 Kobe (`kanji_kobe.py`): 住 (住む), 家 (家), 部 (部屋), 屋 (部屋), 建 (建物), 町 (町).
- 16 kosakata kunci baru Kobe (ditambah kata bentukan templat kalimat + rujukan silang kata lama `apartment`, `building`, `room`, `house`, `town`, `live-v`, `kobe`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 16 kosakata kunci baru Kobe paw-53 ---
        kobe_word('hikkosu-v', 'ひっこす', 'pindah rumah', 'to move house', '引っ越す'),
        kobe_word('yachin', 'やちん', 'uang sewa', 'rent', '家賃'),
        kobe_word('keiyaku', 'けいやく', 'kontrak', 'contract', '契約'),
        kobe_word('kuyakusho', 'くやくしょ', 'kantor kecamatan', 'ward office', '区役所'),
        kobe_word('juusho', 'じゅうしょ', 'alamat', 'address', '住所'),
        kobe_word('kinjo', 'きんじょ', 'lingkungan sekitar', 'neighborhood', '近所'),
        kobe_word('kagu', 'かぐ', 'perabot rumah', 'furniture', '家具'),
        kobe_word('hitorigurashi', 'ひとりぐらし', 'tinggal sendiri', 'living alone', '一人暮らし'),
        kobe_word('sagasu-v', 'さがす', 'mencari', 'to look for, to search', '探す'),
        kobe_word('fudousanya', 'ふどうさんや', 'agen properti', 'real estate agency', '不動産屋'),
        kobe_word('iyoiyo', 'いよいよ', 'akhirnya tiba saatnya', 'at last, finally'),
        kobe_word('raku-na', 'らく', 'nyaman, ringan, praktis', 'comfortable, easy', '楽'),
        kobe_word('korekarayoroshiku', 'これからよろしく', 'mohon kerja samanya mulai sekarang', 'nice to be your neighbor from now on'),
        kobe_word('tsumaranaimonodesuga', 'つまらないものですが', 'ini cuma sedikit oleh-oleh', 'it is just a small gift'),
        kobe_word('koubekou', 'こうべこう', 'Pelabuhan Kobe', 'Port of Kobe', '神戸港'),
        kobe_word('todokeru-kobe', 'とどけでる', 'melaporkan (administrasi)', 'to report, to register', '届け出る'),
        # --- Kata bentukan untuk pola ことにする / ことになる / ことにしている ---
        form('hikkoshimasu', 'ひっこします', 'pindah rumah (sopan)', 'move house (polite)', '引っ越します'),
        form('sagashimasu', 'さがします', 'mencari (sopan)', 'search for (polite)', '探します'),
        form('sumanai', 'すまない', 'tidak tinggal (bentuk -nai)', 'not live (-nai)', '住まない'),
        form('kawanai', 'かわない', 'tidak membeli (bentuk -nai)', 'not buy (-nai)', '買わない'),
        form('tsukawanai', 'つかわない', 'tidak memakai (bentuk -nai)', 'not use (-nai)', '使わない'),
        form('aruku-koto', 'あるく', 'berjalan kaki (kamus)', 'walk (dict)', '歩く'),
        form('souji-suru', 'そうじする', 'membersihkan', 'clean', '掃除する'),
        form('hayaku-neru', 'はやくねる', 'tidur lebih awal', 'go to bed early', '早く寝る'),
        form('keiyakusuru', 'けいやくする', 'membuat kontrak', 'sign a contract', '契約する'),
        form('kimeru-koto', 'きめる', 'menentukan', 'decide', '決める'),
        form('sumu-koto', 'すむ', 'tinggal (kamus)', 'live (dict)', '住む'),
    ]

    p = KobePaw(
        53,
        text('Mulai tinggal di Kobe', 'Settling in Kobe'),
        words,
        [],
        {
            'koto-ni-suru': {
                'title': 'V(kamus/ない)ことにします・ことにしました',
                'reason': text(
                    'Pakai ことにします / ことにしました sesudah bentuk kamus atau ない untuk menyatakan keputusan pribadi yang kamu pilih sendiri.',
                    'Use ことにします / ことにしました after a dictionary or ない form to state a personal decision you made yourself.',
                ),
            },
            'koto-ni-naru': {
                'title': 'V(kamus/ない)ことになります・ことになりました',
                'reason': text(
                    'Pakai ことになりました untuk ketetapan yang diputuskan oleh pihak luar, aturan, atau keadaan (bukan semata pilihan sendiri).',
                    'Use ことになりました for an outcome decided by outside circumstances, rules, or someone else.',
                ),
            },
            'koto-ni-shiteiru': {
                'title': 'V(kamus/ない)ことにしています',
                'reason': text(
                    'Pakai ことにしています untuk kebiasaan rutin yang secara sadar dan tegas kamu terapkan pada dirimu sendiri.',
                    'Use ことにしています for a regular personal rule or habit that you consciously keep.',
                ),
            },
        },
        prev='paw-52',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('住', 'live-v', 'す'),
        p.make_carrier('家', 'house', 'いえ'),
        p.make_carrier('部', 'room', 'へ'),
        p.make_carrier('屋', 'room', 'や'),
        p.make_carrier('建', 'building', 'た'),
        p.make_carrier('町', 'town', 'まち'),
    ]

    # --- Langkah 1: koto-ni-suru (keputusan pribadi saat pindah ke Kobe) ---
    KOBE_HIKKOSU = L('{kobe}へ{hikkosu-v}ことにしました',
                     'Saya memutuskan untuk pindah ke Kobe.',
                     'I decided to move to Kobe.', 'koto-ni-suru')
    HITORI_SUMU = L('{koubekou}の{near-a}{apartment}に{live-v}ことにしました',
                    'Saya memutuskan tinggal di apartemen dekat Pelabuhan Kobe.',
                    'I decided to live in an apartment near the Port of Kobe.', 'koto-ni-suru')
    KAGU_KAWANAI = L('{many}の{kagu}は{kawanai}ことにしました',
                     'Saya memutuskan untuk tidak membeli banyak perabot.',
                     'I decided not to buy a lot of furniture.', 'koto-ni-suru')
    FUD_SAGASU = L('{fudousanya}で{new}{room}を{sagasu-v}ことにします',
                   'Saya memutuskan mencari kamar baru di agen properti.',
                   'I will decide to look for a new room at the real estate agency.', 'koto-ni-suru')
    IE_SUMANAI = L('{old}{house}には{sumanai}ことにしました',
                   'Saya memutuskan tidak tinggal di rumah lama itu.',
                   'I decided not to live in that old house.', 'koto-ni-suru')
    RAKU_KIMERU = L('{raku-na}な{town}に{kimeru-koto}ことにしました',
                    'Saya memutuskan memilih kawasan yang nyaman.',
                    'I decided to pick a comfortable neighborhood.', 'koto-ni-suru')

    # --- Langkah 2: koto-ni-naru (ketetapan kontrak & pindah yang diputuskan keadaan) ---
    HITORI_NARU = L('{iyoiyo}{kobe}で{hitorigurashi}を{do-v}ことになりました',
                    'Akhirnya diputuskan bahwa saya akan tinggal sendiri di Kobe.',
                    'It has been decided that I will finally live alone in Kobe.', 'koto-ni-naru')
    KEIYAKU_NARU = L('{tomorrow}{fudousanya}で{keiyaku}を{do-v}ことになりました',
                     'Jadinya besok saya akan membuat kontrak di agen properti.',
                     'It has been arranged that I will sign the contract at the real estate agency tomorrow.', 'koto-ni-naru')
    KUYAKUSHO_NARU = L('{kuyakusho}へ{juusho}を{todokeru-kobe}ことになりました',
                       'Jadinya saya harus melaporkan alamat ke kantor kecamatan.',
                       'It has been arranged for me to register my address at the ward office.', 'koto-ni-naru')
    TATEMONO_NARU = L('{koubekou}の{near-a}{building}に{live-v}ことになりました',
                      'Jadinya saya akan tinggal di gedung dekat Pelabuhan Kobe.',
                      'It turned out that I will live in a building near the Port of Kobe.', 'koto-ni-naru')
    YACHIN_NARU = L('{yachin}は{every-day}ではなく、{new}{apartment}で{kimeru-koto}ことになりました',
                    'Jadinya uang sewa ditentukan di apartemen baru, bukan setiap hari.',
                    'It was decided that rent would be settled at the new apartment, not daily.', 'koto-ni-naru')
    YACHIN_SIMPLE = L('{kinjo}の{quiet}な{town}に{hikkosu-v}ことになりました',
                      'Jadinya saya pindah ke kawasan lingkungan yang tenang.',
                      'It has been decided that I will move to a quiet neighborhood.', 'koto-ni-naru')

    # --- Langkah 3: koto-ni-shiteiru (kebiasaan rutin + kontras G9 ことにしました vs ことになりました) ---
    ASA_ARUKU = L('{every-day}{kinjo}を{aruku-koto}ことにしています',
                  'Saya membiasakan diri berjalan kaki di lingkungan sekitar setiap hari.',
                  'I make it a rule to walk around the neighborhood every day.', 'koto-ni-shiteiru')
    SOUJI_SHITEIRU = L('{morning-t}、{room}を{souji-suru}ことにしています',
                       'Saya membiasakan diri membersihkan kamar setiap pagi.',
                       'I make it a rule to clean my room in the morning.', 'koto-ni-shiteiru')
    HAYAKU_SHITEIRU = L('{night}は{hayaku-neru}ことにしています',
                        'Saya membiasakan diri tidur lebih awal di malam hari.',
                        'I make it a rule to go to bed early at night.', 'koto-ni-shiteiru')
    TSUKAWANAI_SHITEIRU = L('{yachin}に{many}は{tsukawanai}ことにしています',
                            'Saya membiasakan diri tidak menghabiskan terlalu banyak untuk uang sewa.',
                            'I make it a rule not to spend too much on rent.', 'koto-ni-shiteiru')
    CONTRAST_SURU = L('{self}が{kobe}に{sumu-koto}ことにしました',
                      'Saya sendiri yang memutuskan untuk tinggal di Kobe.',
                      'I myself decided to live in Kobe.', 'koto-ni-suru')
    CONTRAST_NARU = L('{kobe}に{sumu-koto}ことになりました',
                      'Jadinya (telah diputuskan) saya akan tinggal di Kobe.',
                      'It has been decided that I will live in Kobe.', 'koto-ni-naru')

    # --- Langkah 4: Dialog hari pertama di apartemen Kobe ---
    AISATSU_1 = L('{tsumaranaimonodesuga}、{kinjo}に{hikkosu-v}ことになりました',
                  'Ini cuma sedikit oleh-oleh; jadinya saya pindah ke lingkungan ini.',
                  'It is just a small gift; I have come to move into this neighborhood.', 'koto-ni-naru')
    AISATSU_2 = L('{korekarayoroshiku}、{koubekou}の{town}に{live-v}ことにしました',
                  'Mohon kerja samanya mulai sekarang; saya memutuskan tinggal di kawasan Pelabuhan Kobe.',
                  'Nice to be your neighbor from now on; I decided to live in the Port of Kobe area.', 'koto-ni-suru')
    AISATSU_3 = L('{hitorigurashi}なので、{every-day}{room}を{souji-suru}ことにしています',
                  'Karena tinggal sendiri, saya membiasakan diri membersihkan kamar setiap hari.',
                  'Since I live alone, I make it a rule to clean my room every day.', 'koto-ni-shiteiru')

    groups = {
        'move': ['hikkosu-v', 'fudousanya', 'sagasu-v', 'kagu', 'koubekou'],
        'contract': ['yachin', 'keiyaku', 'kuyakusho', 'juusho', 'todokeru-kobe'],
        'life': ['hitorigurashi', 'kinjo', 'iyoiyo', 'raku-na'],
        'greet': ['korekarayoroshiku', 'tsumaranaimonodesuga', 'hikkoshimasu', 'sagashimasu'],
        'forms-a': ['sumanai', 'kawanai', 'tsukawanai', 'kimeru-koto'],
        'forms-b': ['aruku-koto', 'souji-suru', 'hayaku-neru', 'keiyakusuru', 'sumu-koto'],
    }

    steps = [
        step(
            'one',
            'Memutuskan pindah',
            'Deciding to move',
            [
                {'words': [*groups['move'], 'raku-na', 'sumanai', 'kawanai', 'tsukawanai', 'kimeru-koto', 'hikkoshimasu', 'sagashimasu']},
                p.pattern(
                    'koto-ni-suru',
                    'Tambahkan ことにします / ことにしました sesudah bentuk kamus atau ない untuk menyatakan keputusan pribadimu: こうべへひっこすことにしました.',
                    'Add ことにします / ことにしました after a dictionary or ない verb to state your own decision: こうべへひっこすことにしました.',
                    KOBE_HIKKOSU,
                    KAGU_KAWANAI,
                ),
                {'carrier': '住'},
                {'carrier': '家'},
                {'carrier': '部'},
                {'carrier': '屋'},
            ],
            [
                understand('s1-listen-kobe', 'listen', [KOBE_HIKKOSU], [HITORI_SUMU], [KAGU_KAWANAI]),
                understand('s1-read-fud', 'read', [FUD_SAGASU], [IE_SUMANAI], [RAKU_KIMERU]),
                p.carrier_q('s1-carrier-sumu', 'live-v', ['live-v', 'hikkosu-v', 'sagasu-v']),
                p.carrier_q('s1-carrier-ie', 'house', ['house', 'room', 'kagu']),
                p.carrier_q('s1-carrier-heya', 'room', ['room', 'house', 'apartment']),
                p.write(
                    's1-write-kobe',
                    'koto-ni-suru',
                    '{kobe}へ{hikkosu-v}ことにしました',
                    'Katakan bahwa kamu memutuskan untuk pindah ke Kobe.',
                    'Say that you decided to move to Kobe.',
                ),
                p.write(
                    's1-write-kagu',
                    'koto-ni-suru',
                    '{many}の{kagu}は{kawanai}ことにしました',
                    'Katakan bahwa kamu memutuskan untuk tidak membeli banyak perabot.',
                    'Say that you decided not to buy a lot of furniture.',
                ),
                match('s1-match-move', groups['move']),
                match('s1-match-formsa', groups['forms-a']),
            ],
        ),
        step(
            'two',
            'Jadinya tinggal di sini',
            'It was decided I will live here',
            [
                {'words': [*groups['contract'], 'hitorigurashi', 'kinjo', 'iyoiyo', 'keiyakusuru']},
                p.pattern(
                    'koto-ni-naru',
                    'Pakai ことになりました saat keputusan datang dari kontrak, aturan, atau keadaan luar: こうべでひとりぐらしをすることになりました.',
                    'Use ことになりました when a decision comes from a contract, rule, or outside circumstance: こうべでひとりぐらしをすることになりました.',
                    HITORI_NARU,
                    KUYAKUSHO_NARU,
                ),
                {'carrier': '建'},
                {'carrier': '町'},
            ],
            [
                understand('s2-listen-hitori', 'listen', [HITORI_NARU], [KEIYAKU_NARU], [KUYAKUSHO_NARU]),
                understand('s2-read-tatemono', 'read', [TATEMONO_NARU], [YACHIN_SIMPLE], [KUYAKUSHO_NARU]),
                p.carrier_q('s2-carrier-tatemono', 'building', ['building', 'kuyakusho', 'fudousanya']),
                p.carrier_q('s2-carrier-machi', 'town', ['town', 'kinjo', 'koubekou']),
                p.write(
                    's2-write-kuyakusho',
                    'koto-ni-naru',
                    '{kuyakusho}へ{juusho}を{todokeru-kobe}ことになりました',
                    'Katakan bahwa jadinya kamu melaporkan alamat ke kantor kecamatan.',
                    'Say that it was arranged for you to register your address at the ward office.',
                ),
                p.write(
                    's2-write-keiyaku',
                    'koto-ni-naru',
                    '{tomorrow}{fudousanya}で{keiyaku}を{do-v}ことになりました',
                    'Katakan bahwa jadinya besok kamu membuat kontrak di agen properti.',
                    'Say that it was arranged for you to sign the contract at the real estate agency tomorrow.',
                ),
                match('s2-match-contract', groups['contract']),
                match('s2-match-life', groups['life']),
            ],
        ),
        step(
            'three',
            'Membiasakan diri & kontras',
            'Personal habits & contrast',
            [
                {'words': ['korekarayoroshiku', 'tsumaranaimonodesuga', 'aruku-koto', 'souji-suru', 'hayaku-neru', 'sumu-koto']},
                p.pattern(
                    'koto-ni-shiteiru',
                    'Pakai ことにしています untuk kebiasaan yang kamu jaga sendiri setiap hari. Bedakan: ことにしました (keputusan pribadi) vs ことになりました (ketetapan luar).',
                    'Use ことにしています for a routine rule you keep yourself. Contrast: ことにしました (own decision) vs ことになりました (external outcome).',
                    ASA_ARUKU,
                    SOUJI_SHITEIRU,
                ),
            ],
            [
                understand('s3-listen-aruku', 'listen', [ASA_ARUKU], [SOUJI_SHITEIRU], [HAYAKU_SHITEIRU]),
                # Kontras eksplisit G9: ことにしました (keputusan sendiri) vs ことになりました (ketetapan luar)
                understand('s3-read-contrast-suru', 'read', [CONTRAST_SURU], [CONTRAST_NARU], [TSUKAWANAI_SHITEIRU]),
                understand('s3-read-contrast-naru', 'read', [CONTRAST_NARU], [CONTRAST_SURU], [ASA_ARUKU]),
                p.write(
                    's3-write-aruku',
                    'koto-ni-shiteiru',
                    '{every-day}{kinjo}を{aruku-koto}ことにしています',
                    'Katakan bahwa kamu membiasakan diri berjalan kaki di lingkungan sekitar setiap hari.',
                    'Say that you make it a rule to walk around the neighborhood every day.',
                ),
                p.write(
                    's3-write-hayaku',
                    'koto-ni-shiteiru',
                    '{night}は{hayaku-neru}ことにしています',
                    'Katakan bahwa kamu membiasakan diri tidur lebih awal di malam hari.',
                    'Say that you make it a rule to go to bed early at night.',
                ),
                match('s3-match-greet', groups['greet']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Hari pertama di apartemen Kobe',
            'First day at the Kobe apartment',
            [],
            [
                understand('s4-listen-aisatsu', 'listen', [AISATSU_1, AISATSU_2], [CONTRAST_NARU, HAYAKU_SHITEIRU], [HITORI_NARU, SOUJI_SHITEIRU]),
                understand('s4-read-aisatsu3', 'read', [AISATSU_3], [TSUKAWANAI_SHITEIRU], [YACHIN_SIMPLE]),
                p.write(
                    's4-write-aisatsu',
                    'koto-ni-naru',
                    '{tsumaranaimonodesuga}、{kinjo}に{hikkosu-v}ことになりました',
                    'Sapa tetangga barumu sambil menyerahkan oleh-oleh kecil dan katakan jadinya kamu pindah ke lingkungan ini.',
                    'Greet your new neighbor with a small gift and say you have moved into the neighborhood.',
                ),
                p.write(
                    's4-write-souji',
                    'koto-ni-shiteiru',
                    '{morning-t}、{room}を{souji-suru}ことにしています',
                    'Ceritakan ke temanmu bahwa kamu membiasakan diri membersihkan kamar setiap pagi.',
                    'Tell your friend that you make it a rule to clean your room in the morning.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan apartemen Kobe',
            'Kobe apartment challenge',
            [],
            [
                p.write(
                    'palm-suru',
                    'koto-ni-suru',
                    '{koubekou}の{near-a}{apartment}に{live-v}ことにしました',
                    'Katakan bahwa kamu memutuskan tinggal di apartemen dekat Pelabuhan Kobe.',
                    'Say that you decided to live in an apartment near the Port of Kobe.',
                ),
                p.write(
                    'palm-naru',
                    'koto-ni-naru',
                    '{iyoiyo}{kobe}で{hitorigurashi}を{do-v}ことになりました',
                    'Katakan bahwa akhirnya diputuskan kamu akan tinggal sendiri di Kobe.',
                    'Say that it was decided you will finally live alone in Kobe.',
                ),
                p.write(
                    'palm-shiteiru',
                    'koto-ni-shiteiru',
                    '{yachin}に{many}は{tsukawanai}ことにしています',
                    'Katakan bahwa kamu membiasakan diri tidak menghabiskan terlalu banyak untuk uang sewa.',
                    'Say that you make it a rule not to spend too much on rent.',
                ),
                understand('palm-listen', 'listen', [AISATSU_1, AISATSU_3], [KEIYAKU_NARU, KOBE_HIKKOSU], [CONTRAST_SURU, ASA_ARUKU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-suru',
                    'koto-ni-suru',
                    '{fudousanya}で{new}{room}を{sagasu-v}ことにします',
                    'Katakan bahwa kamu memutuskan mencari kamar baru di agen properti.',
                    'Say that you will decide to look for a new room at the real estate agency.',
                ),
                p.write(
                    'rev-naru',
                    'koto-ni-naru',
                    '{kinjo}の{quiet}な{town}に{hikkosu-v}ことになりました',
                    'Katakan bahwa jadinya kamu pindah ke kawasan lingkungan yang tenang.',
                    'Say that it has been decided that you will move to a quiet neighborhood.',
                ),
                p.write(
                    'rev-shiteiru',
                    'koto-ni-shiteiru',
                    '{every-day}{kinjo}を{aruku-koto}ことにしています',
                    'Katakan bahwa kamu membiasakan diri berjalan kaki di lingkungan sekitar setiap hari.',
                    'Say that you make it a rule to walk around the neighborhood every day.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_NARU, AISATSU_2], [HITORI_SUMU, KUYAKUSHO_NARU], [RAKU_KIMERU, HAYAKU_SHITEIRU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw53():
    return _build()


if __name__ == '__main__':
    PAW53 = build_paw53()
    print(PAW53['id'], len(PAW53['words']), [c['char'] for c in PAW53['carriers']])
