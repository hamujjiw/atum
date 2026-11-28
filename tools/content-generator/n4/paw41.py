"""Paw 41 (Kota 3 Okayama · Tahap 3 · Rencana dan Saran): Ayo dan Niat (〜よう / 〜つもり / 〜てみる).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-41 ← k2-u5):
- 3 pola tata bahasa: `ikou`, `tsumori`, `te-mimasu`.
- 6 kanji N4 baru: 決 (決める), 計 (計画), 画 (計画), 島 (島), 船 (船), 試 (試す).
- 27 kosakata kunci blueprint (23 kata baru + 4 kata dasar N5 yang sudah dikenal, ditambah
  bentuk volisional & `-te` untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-41 ---
        n4_word('kimeru-v', 'きめる', 'memutuskan', 'to decide', '決める'),
        n4_word('kimaru-v', 'きまる', 'diputuskan', 'to be decided', '決まる'),
        n4_word('keikaku', 'けいかく', 'rencana', 'plan', '計画'),
        n4_word('shima', 'しま', 'pulau', 'island', '島'),
        n4_word('fune', 'ふね', 'kapal, feri', 'boat, ship, ferry', '船'),
        n4_word('tamesu-v', 'ためす', 'mencoba, menguji', 'to try out, to test', '試す'),
        n4_word('kurashiki', 'くらしき', 'Kurashiki', 'Kurashiki', '倉敷'),
        n4_word('naoshima', 'なおしま', 'Naoshima', 'Naoshima', '直島'),
        n4_word('minato', 'みなと', 'pelabuhan', 'port, harbor', '港'),
        n4_word('umi', 'うみ', 'laut', 'sea, ocean', '海'),
        n4_word('renkyuu', 'れんきゅう', 'libur panjang', 'long holiday weekend', '連休'),
        n4_word('yotei', 'よてい', 'jadwal, rencana', 'schedule, plan', '予定'),
        n4_word('gaidobukku', 'ガイドブック', 'buku panduan wisata', 'guidebook'),
        n4_word('koosu', 'コース', 'rute wisata', 'course, route'),
        n4_word('sekkaku', 'せっかく', 'mumpung, susah-susah', 'with much effort, since we are here'),
        n4_word('zettai', 'ぜったい', 'pasti, harus', 'definitely, absolutely', '絶対'),
        n4_word('sorosoro', 'そろそろ', 'sebentar lagi, sudah waktunya', 'soon, about time'),
        n4_word('mazu', 'まず', 'pertama-tama', 'first of all'),
        n4_word('tsugini', 'つぎに', 'selanjutnya', 'next, after that', '次に'),
        n4_word('shashin-toru', 'しゃしんをとる', 'memotret', 'to take photos', '写真を撮る'),
        n4_word('higaeri', 'ひがえり', 'perjalanan pulang-pergi sehari', 'day trip', '日帰り'),
        n4_word('sanpo-n', 'さんぽ', 'jalan-jalan santai', 'a stroll, walk', '散歩'),
        n4_word('tanoshimi', 'たのしみ', 'menantikan, tidak sabar', 'looking forward to', '楽しみ'),
        # --- Bentuk volisional & -te untuk pola ikou / tsumori / te-mimasu ---
        form('ikou-v', 'いこう', 'ayo pergi (volisional)', "let's go", '行こう'),
        form('tabeyou-v', 'たべよう', 'ayo makan (volisional)', "let's eat", '食べよう'),
        form('kimeyou-v', 'きめよう', 'ayo putuskan (volisional)', "let's decide", '決めよう'),
        form('shiyou-v', 'しよう', 'ayo lakukan (volisional)', "let's do"),
        form('torou-v', 'とろう', 'ayo foto (volisional)', "let's take (a photo)", '撮ろう'),
        form('norou-v', 'のろう', 'ayo naik (volisional)', "let's ride", '乗ろう'),
        form('omotteimasu', 'おもっています', 'sedang berpikir/berniat', 'am thinking of', '思っています'),
        form('ikanai', 'いかない', 'tidak pergi (bentuk -nai)', 'not go', '行かない'),
        form('tsukutte', 'つくって', 'membuat (bentuk -te)', 'make (-te)', '作って'),
        form('notte', 'のって', 'naik (bentuk -te)', 'ride (-te)', '乗って'),
        form('itte', 'いって', 'pergi (bentuk -te)', 'go (-te)', '行って'),
    ]

    p = N4Paw(
        41,
        text('Ayo dan niat', "Let's & intentions"),
        words,
        [],
        {
            'ikou': {
                'title': 'V(volisional)・V(volisional)と思っています',
                'reason': text(
                    'Bentuk volisional (〜よう / 〜おう) dipakai untuk mengajak santai; ditambah と思っています untuk menyatakan niat yang sedang dipikirkan.',
                    'The volitional form (〜よう / 〜おう) makes casual invitations; add と思っています to express an intention you are considering.',
                ),
            },
            'tsumori': {
                'title': 'V(kamus/ない)つもりです',
                'reason': text(
                    'Tambahkan つもりです sesudah kata kerja bentuk kamus (atau ない) untuk menyatakan rencana yang sudah lebih mantap.',
                    'Add つもりです after a dictionary (or ない) verb to state a firmer plan or intention.',
                ),
            },
            'te-mimasu': {
                'title': 'Vてみます・せっかく',
                'reason': text(
                    'Pakai Vてみます untuk menyatakan mencoba melakukan sesuatu; せっかく menekankan "mumpung sudah di sini".',
                    'Use Vてみます to say you will try doing something; せっかく emphasizes "since we came all this way".',
                ),
            },
        },
        prev='paw-40',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('決', 'kimeru-v', 'き'),
        p.make_carrier('計', 'keikaku', 'けい'),
        p.make_carrier('画', 'keikaku', 'かく'),
        p.make_carrier('島', 'shima', 'しま'),
        p.make_carrier('船', 'fune', 'ふね'),
        p.make_carrier('試', 'tamesu-v', 'ため'),
    ]

    # --- Langkah 1: ikou ---
    KURASHIKI_IKOU = L('{tomorrow}{kurashiki}へ{ikou-v}', 'Besok ayo pergi ke Kurashiki.', "Let's go to Kurashiki tomorrow.", 'ikou')
    KIBI_TABEYOU = L('{kibidango}を{tabeyou-v}', 'Ayo makan kibidango.', "Let's eat kibidango.", 'ikou')
    KOOSU_KIMEYOU = L('{gaidobukku}で{koosu}を{kimeyou-v}', 'Ayo tentukan rute wisata pakai buku panduan.', "Let's decide the route with the guidebook.", 'ikou')
    NAOSHIMA_OMOU = L('{summer-break}に{naoshima}へ{ikou-v}と{omotteimasu}',
                      'Saat libur musim panas saya berniat pergi ke Naoshima.',
                      "I'm thinking of going to Naoshima over summer break.", 'ikou')
    KEIKAKU_OMOU = L('{renkyuu}の{keikaku}を{kimeyou-v}と{omotteimasu}',
                     'Saya berniat menentukan rencana libur panjang.',
                     "I'm thinking of deciding our holiday plans.", 'ikou')
    SHASHIN_TOROU = L('{umi}の{near}で{photo}を{torou-v}', 'Ayo foto-foto di dekat laut.', "Let's take photos near the sea.", 'ikou')
    SOROSORO_IKOU = L('{sorosoro}{minato}へ{ikou-v}', 'Sebentar lagi ayo kita ke pelabuhan.', "Let's head to the port soon.", 'ikou')

    # --- Langkah 2: tsumori ---
    FUNE_TSUMORI = L('{minato}から{fune}で{shima}へ{go-v}つもりです',
                     'Saya berencana pergi ke pulau naik kapal dari pelabuhan.',
                     'I plan to take a boat from the port to the island.', 'tsumori')
    HIGAERI_TSUMORI = L('{kurashiki}は{train}で{higaeri}にするつもりです',
                        'Untuk Kurashiki saya berencana perjalanan pulang-pergi sehari naik kereta.',
                        'I plan to make Kurashiki a day trip by train.', 'tsumori')
    RYOKAN_TOMARU = L('{naoshima}で{ryokan}に{stay-v}つもりです',
                      'Saya berencana menginap di ryokan di Naoshima.',
                      'I plan to stay at a ryokan on Naoshima.', 'tsumori')
    IKANAI_TSUMORI = L('{tomorrow}は{where}へも{ikanai}つもりです',
                       'Besok saya berencana tidak pergi ke mana-mana.',
                       "Tomorrow I don't plan to go anywhere.", 'tsumori')
    MAZU_TSUGINI = L('{mazu}{kurashiki}で{sanpo-n}して、{tsugini}{souvenir}を{buy-v}つもりです',
                     'Pertama jalan-jalan santai di Kurashiki, selanjutnya saya berencana beli oleh-oleh.',
                     'First I will stroll around Kurashiki, then I plan to buy souvenirs.', 'tsumori')
    YOTEI_KIMARU = L('{renkyuu}の{yotei}が{kimaru-v}と{tanoshimi}です',
                     'Kalau jadwal libur panjang sudah diputuskan, rasanya tidak sabar.',
                     'Once the holiday schedule is decided, I look forward to it.', 'tsumori')

    # --- Langkah 3: te-mimasu ---
    SEKKAKU_TABE = L('{sekkaku}{okayama}へ来たから、{pafe}を{tabete}みます',
                     'Mumpung ke Okayama, saya akan mencoba makan parfait.',
                     "Since I came to Okayama, I'll try eating a parfait.", 'te-mimasu')
    KIBI_TSUKUTTE = L('{kibidango}を{tsukutte}みます', 'Saya akan mencoba membuat kibidango.', "I'll try making kibidango.", 'te-mimasu')
    FUNE_NOTTE = L('{zettai}{fune}に{notte}みます', 'Saya pasti akan mencoba naik kapal.', "I'll definitely try riding the ferry.", 'te-mimasu')
    TAMESU_SHASHIN = L('{kurashiki}で{shashin-toru}のを{tamesu-v}',
                       'Saya mencoba memotret di Kurashiki.',
                       'I try taking photos in Kurashiki.', 'te-mimasu')
    NAOSHIMA_ITTE = L('{sekkaku}だから、{naoshima}へ{itte}みます',
                      'Mumpung ada kesempatan, saya akan mencoba pergi ke Naoshima.',
                      "Since we're here, I'll try going to Naoshima.", 'te-mimasu')
    FUNE_NOROU = L('{fune}に{norou-v}', 'Ayo naik kapal.', "Let's get on the boat.", 'ikou')
    SOU_SHIYOU = L('{sou-adv}{shiyou-v}', 'Ayo lakukan begitu saja.', "Let's do that.", 'ikou')

    groups = {
        'plan': ['kimeru-v', 'kimaru-v', 'keikaku', 'yotei'],
        'seto': ['shima', 'fune', 'minato', 'umi'],
        'places': ['kurashiki', 'naoshima', 'gaidobukku', 'koosu'],
        'holiday': ['renkyuu', 'higaeri', 'sanpo-n', 'tanoshimi'],
        'try': ['tamesu-v', 'sekkaku', 'zettai', 'sorosoro'],
        'order': ['mazu', 'tsugini', 'shashin-toru'],
        'vol-1': ['ikou-v', 'tabeyou-v', 'kimeyou-v', 'shiyou-v'],
        'vol-2': ['torou-v', 'norou-v', 'omotteimasu', 'ikanai'],
        'te-try': ['tsukutte', 'notte', 'itte'],
    }

    steps = [
        step(
            'one',
            'Ayo & kepikiran mau...',
            "Let's & thinking of...",
            [
                {'words': [*groups['plan'], *groups['places'], *groups['vol-1'], 'torou-v', 'norou-v', 'omotteimasu', 'renkyuu']},
                p.pattern(
                    'ikou',
                    'Bentuk volisional (行こう・食べよう・しよう) untuk ajakan santai; tambah と思っています untuk niat yang sedang dipikirkan.',
                    'Use the volitional (行こう・食べよう・しよう) for casual invites; add と思っています for plans you are considering.',
                    KURASHIKI_IKOU,
                    NAOSHIMA_OMOU,
                ),
                {'carrier': '決'},
                {'carrier': '計'},
                {'carrier': '画'},
            ],
            [
                understand('s1-listen-kurashiki', 'listen', [KURASHIKI_IKOU], [KIBI_TABEYOU], [KOOSU_KIMEYOU]),
                understand('s1-read-naoshima', 'read', [NAOSHIMA_OMOU], [KEIKAKU_OMOU], [SOU_SHIYOU]),
                p.carrier_q('s1-carrier-kimeru', 'kimeru-v', ['kimeru-v', 'kimaru-v', 'keikaku']),
                p.carrier_q('s1-carrier-keikaku', 'keikaku', ['keikaku', 'yotei', 'koosu']),
                p.write(
                    's1-write-kurashiki',
                    'ikou',
                    '{tomorrow}{kurashiki}へ{ikou-v}',
                    'Ajak temanmu dengan santai: besok ayo pergi ke Kurashiki.',
                    "Casually invite your friend to go to Kurashiki tomorrow.",
                ),
                p.write(
                    's1-write-naoshima',
                    'ikou',
                    '{summer-break}に{naoshima}へ{ikou-v}と{omotteimasu}',
                    'Bilang saat libur musim panas kamu berniat pergi ke Naoshima.',
                    "Say you're thinking of going to Naoshima over summer break.",
                ),
                match('s1-match-plan', groups['plan']),
                match('s1-match-places', groups['places']),
                match('s1-match-vol1', groups['vol-1']),
            ],
        ),
        step(
            'two',
            'Berencana ke pulau',
            'Planning a trip',
            [
                {'words': [*groups['seto'], 'higaeri', 'sanpo-n', 'tanoshimi', *groups['order'], 'ikanai', 'tamesu-v']},
                p.pattern(
                    'tsumori',
                    'Pakai V(kamus/ない)つもりです untuk menyatakan rencana yang lebih mantap: ふねでしまへいくつもりです.',
                    'Use V(dictionary/ない)つもりです for firmer plans: ふねでしまへいくつもりです.',
                    FUNE_TSUMORI,
                    RYOKAN_TOMARU,
                ),
                {'carrier': '島'},
                {'carrier': '船'},
                {'carrier': '試'},
            ],
            [
                understand('s2-listen-fune', 'listen', [FUNE_TSUMORI], [HIGAERI_TSUMORI], [RYOKAN_TOMARU]),
                understand('s2-read-ikanai', 'read', [IKANAI_TSUMORI], [MAZU_TSUGINI], [YOTEI_KIMARU]),
                p.carrier_q('s2-carrier-shima', 'shima', ['shima', 'fune', 'umi']),
                p.carrier_q('s2-carrier-fune', 'fune', ['fune', 'minato', 'shima']),
                p.carrier_q('s2-carrier-tamesu', 'tamesu-v', ['tamesu-v', 'kimeru-v', 'kimaru-v']),
                p.write(
                    's2-write-fune',
                    'tsumori',
                    '{minato}から{fune}で{shima}へ{go-v}つもりです',
                    'Bilang kamu berencana pergi ke pulau naik kapal dari pelabuhan.',
                    'Say you plan to take a boat from the port to the island.',
                ),
                p.write(
                    's2-write-ikanai',
                    'tsumori',
                    '{tomorrow}は{where}へも{ikanai}つもりです',
                    'Bilang besok kamu berencana tidak pergi ke mana-mana.',
                    "Say tomorrow you don't plan to go anywhere.",
                ),
                match('s2-match-seto', groups['seto']),
                match('s2-match-holiday', groups['holiday']),
                match('s2-match-order', groups['order']),
                match('s2-match-vol2', groups['vol-2']),
            ],
        ),
        step(
            'three',
            'Mumpung di sini, coba yuk',
            "Since we're here, let's try",
            [
                {'words': ['sekkaku', 'zettai', 'sorosoro', *groups['te-try']]},
                p.pattern(
                    'te-mimasu',
                    'Pakai Vてみます untuk mencoba sesuatu. せっかく artinya "mumpung" saat tidak mau menyia-nyiakan kesempatan.',
                    'Use Vてみます to try doing something. せっかく means "since we came all this way".',
                    KIBI_TSUKUTTE,
                    NAOSHIMA_ITTE,
                ),
            ],
            [
                understand('s3-listen-kibi', 'listen', [KIBI_TSUKUTTE], [FUNE_NOTTE], [NAOSHIMA_ITTE]),
                understand('s3-read-sekkaku', 'read', [NAOSHIMA_ITTE], [TAMESU_SHASHIN], [FUNE_NOROU]),
                p.write(
                    's3-write-kibi',
                    'te-mimasu',
                    '{kibidango}を{tsukutte}みます',
                    'Bilang kamu akan mencoba membuat kibidango.',
                    "Say you'll try making kibidango.",
                ),
                p.write(
                    's3-write-fune',
                    'te-mimasu',
                    '{zettai}{fune}に{notte}みます',
                    'Bilang kamu pasti akan mencoba naik kapal.',
                    "Say you'll definitely try riding the boat.",
                ),
                match('s3-match-try', groups['try']),
                match('s3-match-te-try', groups['te-try']),
            ],
        ),
        step(
            'four',
            'Merencanakan akhir pekan di Taman',
            'Weekend plans at the park',
            [],
            [
                understand('s4-listen-plan1', 'listen', [KURASHIKI_IKOU, SOU_SHIYOU], [SOROSORO_IKOU, FUNE_NOROU], [KOOSU_KIMEYOU, KIBI_TABEYOU]),
                understand('s4-read-plan2', 'read', [HIGAERI_TSUMORI, NAOSHIMA_ITTE], [RYOKAN_TOMARU, KIBI_TSUKUTTE], [FUNE_TSUMORI, SHASHIN_TOROU]),
                p.write(
                    's4-write-sou',
                    'ikou',
                    '{sou-adv}{shiyou-v}',
                    'Setujui ajakan temanmu dengan santai ("ayo lakukan begitu saja").',
                    'Casually agree with your friend ("let\'s do that").',
                ),
                p.write(
                    's4-write-naoshima',
                    'te-mimasu',
                    '{sekkaku}だから、{naoshima}へ{itte}みます',
                    'Bilang mumpung ada kesempatan, kamu akan mencoba pergi ke Naoshima.',
                    "Say since you're here, you'll try going to Naoshima.",
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Rencana Setonaikai',
            'Setonaikai plan challenge',
            [],
            [
                p.write(
                    'palm-ikou',
                    'ikou',
                    '{gaidobukku}で{koosu}を{kimeyou-v}',
                    'Ajak teman menentukan rute wisata pakai buku panduan.',
                    "Suggest deciding the route with the guidebook.",
                ),
                p.write(
                    'palm-tsumori',
                    'tsumori',
                    '{naoshima}で{ryokan}に{stay-v}つもりです',
                    'Bilang kamu berencana menginap di ryokan di Naoshima.',
                    'Say you plan to stay at a ryokan on Naoshima.',
                ),
                p.write(
                    'palm-temimasu',
                    'te-mimasu',
                    '{kibidango}を{tsukutte}みます',
                    'Bilang kamu akan mencoba membuat kibidango.',
                    "Say you'll try making kibidango.",
                ),
                understand('palm-listen', 'listen', [KURASHIKI_IKOU, SOU_SHIYOU], [FUNE_TSUMORI, FUNE_NOTTE], [SOROSORO_IKOU, SHASHIN_TOROU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ikou',
                    'ikou',
                    '{sorosoro}{minato}へ{ikou-v}',
                    'Ajak teman: sebentar lagi ayo ke pelabuhan.',
                    "Suggest heading to the port soon.",
                ),
                p.write(
                    'rev-tsumori',
                    'tsumori',
                    '{kurashiki}は{train}で{higaeri}にするつもりです',
                    'Bilang untuk Kurashiki kamu berencana pulang-pergi sehari naik kereta.',
                    'Say you plan to make Kurashiki a day trip by train.',
                ),
                p.write(
                    'rev-temimasu',
                    'te-mimasu',
                    '{zettai}{fune}に{notte}みます',
                    'Bilang kamu pasti akan mencoba naik kapal.',
                    "Say you'll definitely try riding the boat.",
                ),
                understand('rev-listen', 'listen', [SOROSORO_IKOU, SOU_SHIYOU], [KURASHIKI_IKOU, KIBI_TABEYOU], [HIGAERI_TSUMORI, NAOSHIMA_ITTE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw41():
    return _build()


PAW41 = build_paw41()
