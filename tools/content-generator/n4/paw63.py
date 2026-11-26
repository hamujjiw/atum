"""Paw 63 (Kota 4 Kobe · Tahap 6 · Siaga & Kerja Bakti): Kalau Terjadi & Seharusnya (〜場合は / 〜としたら / 〜べきです).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-63 ← k4-u11):
- 3 pola tata bahasa: `baai-wa`, `to-shitara`, `beki-da`.
- 6 kanji baru slot 11 Kobe (`kanji_kobe.py`): 全 (安全), 危 (危険), 険 (危険), 逃 (逃げる), 立 (立つ), 要 (必要).
- 16 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `school`, `desk`, `under`, `elevator`, `water`, `bag`, `tsukau-v`, `hold-v`, `ochitsuku-v`, `mamoru-v`, `basho`, `ruuru`, `taifuu`, `night`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 16 kosakata kunci baru Kobe paw-63 ---
        kobe_word('jishin', 'じしん', 'gempa bumi', 'earthquake', '地震'),
        kobe_word('hinanjo', 'ひなんじょ', 'tempat pengungsian, titik evakuasi', 'evacuation shelter', '避難所'),
        kobe_word('hijouguchi', 'ひじょうぐち', 'pintu darurat', 'emergency exit', '非常口'),
        kobe_word('bousai', 'ぼうさい', 'siaga bencana, mitigasi', 'disaster preparedness', '防災'),
        kobe_word('kunren', 'くんれん', 'latihan (siaga/evakuasi)', 'drill, training', '訓練'),
        kobe_word('raito', 'ライト', 'senter, lampu darurat', 'flashlight'),
        kobe_word('hijoushoku', 'ひじょうしょく', 'makanan darurat', 'emergency food', '非常食'),
        kobe_word('pettobotoru', 'ペットボトル', 'botol plastik, air botol', 'plastic bottle'),
        kobe_word('yureru-v', 'ゆれる', 'berguncang, bergetar', 'to shake, to sway', '揺れる'),
        kobe_word('kakureru-v', 'かくれる', 'bersembunyi, berlindung', 'to hide, to take cover', '隠れる'),
        kobe_word('masaka', 'まさか', 'masa sih, tidak disangka', 'no way, surely not'),
        kobe_word('anzen', 'あんぜん', 'aman, keselamatan', 'safe, safety', '安全'),
        kobe_word('kiken', 'きけん', 'berbahaya, bahaya', 'dangerous, danger', '危険'),
        kobe_word('nigeru-v', 'にげる', 'melarikan diri, mengungsi', 'to escape, to evacuate', '逃げる'),
        kobe_word('tatsu-v', 'たつ', 'berdiri', 'to stand', '立つ'),
        kobe_word('hitsuyou', 'ひつよう', 'perlu, dibutuhkan', 'necessary, needed', '必要'),
        # --- Kata bentukan untuk pola 場合は / としたら / べきです ---
        form('kakurete-kudasai', 'かくれてください', 'tolong berlindung', 'please take cover', '隠れてください'),
        form('nigete-kudasai', 'にげてください', 'tolong mengungsi', 'please evacuate', '逃げてください'),
        form('ochitsuite-kudasai', 'おちついてください', 'tolong tenang', 'please stay calm', '落ち着いてください'),
        form('junbi-subeki', 'じゅんびすべきです', 'seharusnya menyiapkan (すべき)', 'should prepare', '準備すべきです'),
        form('kakunin-subeki', 'かくにんすべきです', 'seharusnya memeriksa (すべき)', 'should check/confirm', '確認すべきです'),
        form('yureta', 'ゆれた', 'berguncang (bentuk -ta)', 'shook (-ta)', '揺れた'),
        form('okita-kobe', 'おきた', 'terjadi (gempa, bentuk -ta)', 'occurred (-ta)', '起きた'),
        form('ireteokimasu', 'いれておきます', 'memasukkan untuk persediaan (-te oku)', 'put in beforehand', '入れておきます'),
        form('tsukattahougaii', 'つかわないほうがいいです', 'sebaiknya jangan memakai (saran)', 'better not use (advice)', '使わないほうがいいです'),
        form('tsukaubekidewa', 'つかうべきではありません', 'tidak seharusnya memakai (prinsip)', 'should not use (principle)', '使うべきではありません'),
        form('mamorubeki', 'まもるべきです', 'seharusnya mematuhi', 'should follow/obey', '守るべきです'),
        form('tatanai', 'たたない', 'tidak berdiri (bentuk -nai)', 'do not stand (-nai)', '立たない'),
    ]

    p = KobePaw(
        63,
        text('Kalau terjadi & seharusnya', 'In case of & should'),
        words,
        [],
        {
            'baai-wa': {
                'title': 'Nの/V(kamus/た/ない)場合は',
                'reason': text(
                    'Pakai 場合は untuk prosedur, aturan, atau panduan resmi tentang apa yang dilakukan apabila situasi tertentu terjadi ("apabila / dalam kasus ~").',
                    'Use 場合は for formal procedures, rules, or instructions on what to do in case a specific situation happens ("in the event of / if ~").',
                ),
            },
            'to-shitara': {
                'title': '(biasa)としたら',
                'reason': text(
                    'Pakai としたら untuk mengandaikan skenario hipotetis lalu memikirkan langkah atau akibatnya ("seandainya / andaikan memang ~").',
                    'Use としたら to suppose a hypothetical scenario and consider what would happen or what to do ("supposing that / if it were ~").',
                ),
            },
            'beki-da': {
                'title': 'V(kamus)べきです・べきではありません',
                'reason': text(
                    'Pakai V(kamus)べきです (する → すべき) untuk kewajiban atau prinsip yang semestinya dilakukan, dan べきではありません untuk hal yang tidak seharusnya dilakukan.',
                    'Use V(dict)べきです (する → すべき) for duty or principles one ought to follow, and べきではありません for things one should not do.',
                ),
            },
        },
        prev='paw-62',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('全', 'anzen', 'ぜん'),
        p.make_carrier('危', 'kiken', 'き'),
        p.make_carrier('険', 'kiken', 'けん'),
        p.make_carrier('逃', 'nigeru-v', 'に'),
        p.make_carrier('立', 'tatsu-v', 'た'),
        p.make_carrier('要', 'hitsuyou', 'よう'),
    ]

    # --- Langkah 1: baai-wa (apabila terjadi gempa / keadaan darurat) ---
    JISHIN_BAAI = L('{jishin}のばあいは、{desk}の{under}に{kakurete-kudasai}',
                    'Apabila terjadi gempa bumi, tolong berlindung di bawah meja.',
                    'In case of an earthquake, please take cover under the desk.', 'baai-wa')
    YURETA_BAAI = L('{room}が{yureta}ばあいは、{ochitsuite-kudasai}',
                    'Apabila kamar berguncang, tolong tetap tenang.',
                    'In case the room shakes, please stay calm.', 'baai-wa')
    KIKEN_BAAI = L('{kiken}なばあいは、{hijouguchi}から{school}の{hinanjo}へ{nigete-kudasai}',
                   'Apabila berbahaya, tolong mengungsi lewat pintu darurat ke tempat pengungsian sekolah.',
                   'In case of danger, please evacuate through the emergency exit to the school shelter.', 'baai-wa')
    BOUSAI_BAG = L('{bousai}の{bag}に{raito}と{hijoushoku}を{ireteokimasu}',
                   'Saya menyiapkan senter dan makanan darurat di dalam tas siaga bencana.',
                   'I keep a flashlight and emergency food ready in the disaster bag.', 'baai-wa')
    ANZEN_BASH = L('{school}の{hinanjo}は{anzen}な{basho}です',
                   'Tempat pengungsian di sekolah adalah tempat yang aman.',
                   'The evacuation shelter at the school is a safe place.', 'baai-wa')
    KUNREN_LINE = L('{bousai}{kunren}で{hijouguchi}の{basho}をおぼえます',
                    'Dalam latihan siaga bencana, saya mengingat lokasi pintu darurat.',
                    'In the disaster drill, I memorize the location of the emergency exit.', 'baai-wa')

    # --- Langkah 2: to-shitara & beki-da (seandainya & seharusnya/tidak seharusnya) ---
    NIGHT_TOSHITARA = L('{night}に{jishin}が{okita-kobe}としたら、{raito}が{hitsuyou}です',
                        'Seandainya gempa terjadi pada malam hari, senter dibutuhkan.',
                        'Supposing an earthquake occurred at night, a flashlight would be necessary.', 'to-shitara')
    NIGERU_TOSHITARA = L('{hinanjo}へ{nigeru-v}としたら、{water}の{pettobotoru}を{hold-v}ます',
                         'Seandainya mengungsi ke tempat pengungsian, saya membawa botol air minum.',
                         'Supposing we evacuate to a shelter, I will carry plastic bottles of water.', 'to-shitara')
    MASAKA_TOSHITARA = L('{masaka}{taifuu}が{kuru-v}としたら、{outside}に{tatanai}ほうがいいです',
                         'Seandainya topan benar-benar datang, sebaiknya jangan berdiri di luar.',
                         'If by any chance a typhoon comes, it is better not to stand outside.', 'to-shitara')
    ELEVATOR_BEKI = L('{jishin}のとき、{elevator}を{tsukaubekidewa}',
                      'Saat terjadi gempa, kita tidak seharusnya memakai lift.',
                      'During an earthquake, you should not use the elevator.', 'beki-da')
    JUNBI_BEKI = L('{always}{hijoushoku}と{pettobotoru}を{junbi-subeki}',
                   'Kita seharusnya selalu menyiapkan makanan darurat dan botol air minum.',
                   'We should always prepare emergency food and bottled water.', 'beki-da')
    KAKUNIN_BEKI = L('{hinanjo}と{hijouguchi}はまえに{kakunin-subeki}',
                     'Kita seharusnya memeriksa tempat pengungsian dan pintu darurat sebelumnya.',
                     'We should check the evacuation shelter and emergency exit beforehand.', 'beki-da')

    # --- Langkah 3: Kontras saran & syarat G9 (たほうがいい saran vs べきだ kewajiban; 場合は prosedur vs としたら pengandaian) ---
    CONTRAST_HOUGAII = L('{kiken}なので、{elevator}を{tsukattahougaii}',
                         'Karena berbahaya, sebaiknya kamu jangan memakai lift (saran pribadi).',
                         'Because it is dangerous, you had better not use the elevator (personal advice).', 'beki-da')
    CONTRAST_BEKI = L('{anzen}のために、{kunren}の{ruuru}を{mamorubeki}',
                      'Demi keselamatan, kita seharusnya mematuhi aturan latihan (prinsip/kewajiban).',
                      'For safety, we should obey the drill rules (principle/duty).', 'beki-da')
    CONTRAST_BAAI = L('{yureta}ばあいは、{tatsu-v}まえに{desk}の{under}に{kakureru-v}ことになっています',
                      'Apabila berguncang, aturannya adalah berlindung di bawah meja sebelum berdiri (prosedur).',
                      'In case of shaking, the rule is to take cover under a desk before standing (procedure).', 'baai-wa')
    CONTRAST_TOSHITARA = L('{now-t}{jishin}が{okita-kobe}としたら、どの{hijouguchi}から{nigeru-v}ますか',
                           'Seandainya gempa terjadi sekarang, lewat pintu darurat mana kamu mengungsi? (hipotetis)',
                           'Supposing an earthquake occurred right now, which emergency exit would you evacuate through? (hypothetical)', 'to-shitara')

    # --- Langkah 4: Latihan siaga bencana di sekolah lingkungan Kobe ---
    DRILL_CHAT_1 = L('{bousai}{kunren}の{basho}へきました、{jishin}のばあいは{desk}の{under}に{kakurete-kudasai}',
                     'Kita sudah tiba di tempat latihan siaga; apabila gempa, tolong berlindung di bawah meja.',
                     'We arrived at the disaster drill site; in case of an earthquake, please hide under a desk.', 'baai-wa')
    DRILL_CHAT_2 = L('{night}に{okita-kobe}としたら、{raito}と{pettobotoru}が{hitsuyou}ですね',
                     'Seandainya terjadi pada malam hari, senter dan botol air memang diperlukan ya.',
                     'Supposing it happened at night, a flashlight and plastic bottles are needed indeed.', 'to-shitara')
    DRILL_CHAT_3 = L('{kiken}ですから、{elevator}を{tsukaubekidewa}、{hijouguchi}を{kakunin-subeki}',
                     'Karena berbahaya, jangan pernah memakai lift; kita seharusnya memeriksa pintu darurat.',
                     'Because it is dangerous, we should not use the elevator; we should check the emergency exit.', 'beki-da')

    groups = {
        'disaster': ['jishin', 'hinanjo', 'hijouguchi', 'bousai', 'kunren'],
        'kit': ['raito', 'hijoushoku', 'pettobotoru', 'anzen', 'kiken', 'hitsuyou'],
        'action': ['yureru-v', 'kakureru-v', 'masaka', 'nigeru-v', 'tatsu-v'],
        'forms-a': ['kakurete-kudasai', 'nigete-kudasai', 'ochitsuite-kudasai', 'junbi-subeki', 'kakunin-subeki', 'yureta'],
        'forms-b': ['okita-kobe', 'ireteokimasu', 'tsukattahougaii', 'tsukaubekidewa', 'mamorubeki', 'tatanai'],
    }

    steps = [
        step(
            'one',
            'Apabila terjadi & keselamatan',
            'In case of & safety',
            [
                {'words': [*groups['disaster'], 'anzen', 'kiken', 'yureru-v', 'kakureru-v', 'raito', 'hijoushoku', 'kakurete-kudasai', 'nigete-kudasai', 'ochitsuite-kudasai', 'yureta', 'ireteokimasu']},
                p.pattern(
                    'baai-wa',
                    'Pakai Nの/V(kamus/た)場合は untuk prosedur resmi apabila suatu keadaan terjadi: じしんのばあいは、つくえのしたにかくれてください.',
                    'Use Nの/V(dict/た)場合は for formal procedures in case a situation happens: じしんのばあいは、つくえのしたにかくれてください.',
                    JISHIN_BAAI,
                    YURETA_BAAI,
                ),
                {'carrier': '全'},
                {'carrier': '危'},
                {'carrier': '険'},
            ],
            [
                understand('s1-listen-baai', 'listen', [JISHIN_BAAI], [YURETA_BAAI], [BOUSAI_BAG]),
                understand('s1-read-anzen', 'read', [ANZEN_BASH], [KUNREN_LINE], [BOUSAI_BAG]),
                p.carrier_q('s1-carrier-anzen', 'anzen', ['anzen', 'kiken', 'bousai']),
                p.carrier_q('s1-carrier-kiken', 'kiken', ['kiken', 'anzen', 'jishin']),
                p.write(
                    's1-write-jishin',
                    'baai-wa',
                    '{jishin}のばあいは、{desk}の{under}に{kakurete-kudasai}',
                    'Katakan bahwa apabila terjadi gempa bumi, tolong berlindung di bawah meja.',
                    'Say that in case of an earthquake, please take cover under the desk.',
                ),
                p.write(
                    's1-write-yureta',
                    'baai-wa',
                    '{room}が{yureta}ばあいは、{ochitsuite-kudasai}',
                    'Katakan bahwa apabila kamar berguncang, tolong tetap tenang.',
                    'Say that in case the room shakes, please stay calm.',
                ),
                match('s1-match-disaster', groups['disaster']),
            ],
        ),
        step(
            'two',
            'Seandainya & seharusnya jangan pakai lift',
            'Supposing & should not use the elevator',
            [
                {'words': ['pettobotoru', 'hitsuyou', 'masaka', 'nigeru-v', 'tatsu-v', 'junbi-subeki', 'kakunin-subeki', 'okita-kobe', 'tsukattahougaii', 'tsukaubekidewa', 'mamorubeki', 'tatanai']},
                p.pattern(
                    'to-shitara',
                    'Pakai (biasa)としたら untuk mengandaikan suatu skenario ("seandainya ~"): よるにじしんがおきたとしたら、らいとがひつようです.',
                    'Use (plain)としたら to suppose a hypothetical scenario ("supposing that ~"): よるにじしんがおきたとしたら、らいとがひつようです.',
                    NIGHT_TOSHITARA,
                    NIGERU_TOSHITARA,
                ),
                p.pattern(
                    'beki-da',
                    'Pakai V(kamus)べきです (する → すべき) untuk kewajiban atau prinsip keselamatan, dan べきではありません untuk larangan prinsip: えれべーたーをつかうべきではありません.',
                    'Use V(dict)べきです (する → すべき) for duty/safety principles, and べきではありません for things you should not do: えれべーたーをつかうべきではありません.',
                    ELEVATOR_BEKI,
                    JUNBI_BEKI,
                ),
                {'carrier': '逃'},
                {'carrier': '立'},
                {'carrier': '要'},
            ],
            [
                understand('s2-listen-toshitara', 'listen', [NIGHT_TOSHITARA], [NIGERU_TOSHITARA], [MASAKA_TOSHITARA]),
                understand('s2-read-beki', 'read', [ELEVATOR_BEKI], [JUNBI_BEKI], [KAKUNIN_BEKI]),
                p.carrier_q('s2-carrier-nigeru', 'nigeru-v', ['nigeru-v', 'kakureru-v', 'yureru-v']),
                p.carrier_q('s2-carrier-tatsu', 'tatsu-v', ['tatsu-v', 'nigeru-v', 'kakureru-v']),
                p.carrier_q('s2-carrier-hitsuyou', 'hitsuyou', ['hitsuyou', 'anzen', 'kiken']),
                p.write(
                    's2-write-toshitara',
                    'to-shitara',
                    '{night}に{jishin}が{okita-kobe}としたら、{raito}が{hitsuyou}です',
                    'Katakan bahwa seandainya gempa terjadi pada malam hari, senter dibutuhkan.',
                    'Say that supposing an earthquake occurred at night, a flashlight would be necessary.',
                ),
                p.write(
                    's2-write-beki',
                    'beki-da',
                    '{jishin}のとき、{elevator}を{tsukaubekidewa}',
                    'Katakan bahwa saat terjadi gempa kita tidak seharusnya memakai lift.',
                    'Say that during an earthquake you should not use the elevator.',
                ),
                match('s2-match-kit', groups['kit']),
                match('s2-match-action', groups['action']),
            ],
        ),
        step(
            'three',
            'Kontras たほうがいい vs べきだ & 場合は vs としたら',
            'Contrast: advice vs principle & procedure vs hypothetical',
            [],
            [
                # Kontras eksplisit G9: たほうがいい (saran) vs べきだ (prinsip); 場合は (prosedur) vs としたら (pengandaian)
                understand('s3-read-contrast-beki', 'read', [CONTRAST_BEKI], [CONTRAST_HOUGAII], [JUNBI_BEKI]),
                understand('s3-listen-contrast-baai', 'listen', [CONTRAST_BAAI], [CONTRAST_TOSHITARA], [KIKEN_BAAI]),
                understand('s3-read-contrast-toshitara', 'read', [CONTRAST_TOSHITARA], [CONTRAST_BAAI], [NIGHT_TOSHITARA]),
                p.write(
                    's3-write-contrast-beki',
                    'beki-da',
                    '{anzen}のために、{kunren}の{ruuru}を{mamorubeki}',
                    'Katakan dengan ungkapan prinsip bahwa demi keselamatan kita seharusnya mematuhi aturan latihan.',
                    'Say using the principle pattern that for safety we should obey the drill rules.',
                ),
                p.write(
                    's3-write-kiken-baai',
                    'baai-wa',
                    '{kiken}なばあいは、{hijouguchi}から{school}の{hinanjo}へ{nigete-kudasai}',
                    'Katakan bahwa apabila berbahaya tolong mengungsi lewat pintu darurat ke tempat pengungsian sekolah.',
                    'Say that in case of danger please evacuate through the emergency exit to the school shelter.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Latihan siaga di sekolah lingkungan',
            'Disaster drill at the local school',
            [],
            [
                understand('s4-listen-drill', 'listen', [DRILL_CHAT_1, DRILL_CHAT_2], [JISHIN_BAAI, NIGHT_TOSHITARA], [YURETA_BAAI, NIGERU_TOSHITARA]),
                understand('s4-read-drill3', 'read', [DRILL_CHAT_3], [ELEVATOR_BEKI], [KAKUNIN_BEKI]),
                p.write(
                    's4-write-drill2',
                    'to-shitara',
                    '{night}に{okita-kobe}としたら、{raito}と{pettobotoru}が{hitsuyou}ですね',
                    'Sampaikan dalam latihan bahwa seandainya terjadi pada malam hari, senter dan botol air memang diperlukan.',
                    'Say during the drill that supposing it happened at night, a flashlight and plastic bottles are needed indeed.',
                ),
                p.write(
                    's4-write-drill3',
                    'beki-da',
                    '{kiken}ですから、{elevator}を{tsukaubekidewa}、{hijouguchi}を{kakunin-subeki}',
                    'Katakan bahwa karena berbahaya kita tidak seharusnya memakai lift dan seharusnya memeriksa pintu darurat.',
                    'Say that because it is dangerous we should not use the elevator and should check the emergency exit.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan siaga bencana',
            'Disaster preparedness challenge',
            [],
            [
                p.write(
                    'palm-baai',
                    'baai-wa',
                    '{room}が{yureta}ばあいは、{ochitsuite-kudasai}',
                    'Katakan bahwa apabila kamar berguncang tolong tetap tenang.',
                    'Say that in case the room shakes please stay calm.',
                ),
                p.write(
                    'palm-toshitara',
                    'to-shitara',
                    '{hinanjo}へ{nigeru-v}としたら、{water}の{pettobotoru}を{hold-v}ます',
                    'Katakan bahwa seandainya mengungsi ke tempat pengungsian kamu membawa botol air minum.',
                    'Say that supposing we evacuate to a shelter you will carry plastic bottles of water.',
                ),
                p.write(
                    'palm-beki',
                    'beki-da',
                    '{always}{hijoushoku}と{pettobotoru}を{junbi-subeki}',
                    'Katakan bahwa kita seharusnya selalu menyiapkan makanan darurat dan botol air minum.',
                    'Say that we should always prepare emergency food and bottled water.',
                ),
                understand('palm-listen', 'listen', [DRILL_CHAT_1, DRILL_CHAT_3], [CONTRAST_BAAI, CONTRAST_BEKI], [KIKEN_BAAI, CONTRAST_HOUGAII]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-baai',
                    'baai-wa',
                    '{jishin}のばあいは、{desk}の{under}に{kakurete-kudasai}',
                    'Katakan bahwa apabila terjadi gempa bumi tolong berlindung di bawah meja.',
                    'Say that in case of an earthquake please take cover under the desk.',
                ),
                p.write(
                    'rev-toshitara',
                    'to-shitara',
                    '{night}に{jishin}が{okita-kobe}としたら、{raito}が{hitsuyou}です',
                    'Katakan bahwa seandainya gempa terjadi pada malam hari, senter dibutuhkan.',
                    'Say that supposing an earthquake occurred at night, a flashlight would be necessary.',
                ),
                p.write(
                    'rev-beki',
                    'beki-da',
                    '{hinanjo}と{hijouguchi}はまえに{kakunin-subeki}',
                    'Katakan bahwa kita seharusnya memeriksa tempat pengungsian dan pintu darurat sebelumnya.',
                    'Say that we should check the evacuation shelter and emergency exit beforehand.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_BEKI, DRILL_CHAT_2], [CONTRAST_HOUGAII, CONTRAST_TOSHITARA], [ELEVATOR_BEKI, BOUSAI_BAG]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw63():
    return _build()


if __name__ == '__main__':
    PAW63 = build_paw63()
    print(PAW63['id'], len(PAW63['words']), [c['char'] for c in PAW63['carriers']])
