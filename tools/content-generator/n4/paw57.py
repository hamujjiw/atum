"""Paw 57 (Kota 4 Kobe · Tahap 3 · Sakit & Sehat): Selagi Masih & Dibiarkan (〜うちに / 〜まま / 〜っぱなし).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-57 ← k4-u5):
- 3 pola tata bahasa: `uchi-ni`, `mama`, `ppanashi`.
- 6 kanji baru slot 5 Kobe (`kanji_kobe.py`): 冷 (冷たい), 温 (温かい), 消 (消す), 寝 (寝る), 窓 (窓), 昼 (昼).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `cold`, `warm`, `sleep-v`, `window`, `noon`, `eakon`, `denki`, `futon`, `door`, `shoes`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-57 ---
        kobe_word('sutoobu', 'ストーブ', 'penghangat ruangan', 'room heater'),
        kobe_word('moufu', 'もうふ', 'selimut', 'blanket', '毛布'),
        kobe_word('makura', 'まくら', 'bantal', 'pillow', '枕'),
        kobe_word('yuka', 'ゆか', 'lantai', 'floor', '床'),
        kobe_word('sameru-v', 'さめる', 'mendingin (makanan/minuman)', 'to cool down (food/drink)', '冷める'),
        kobe_word('hieru-v', 'ひえる', 'menjadi dingin (badan/udara)', 'to get chilly (body/air)', '冷える'),
        kobe_word('tsukeru-v', 'つける', 'menyalakan (lampu/AC)', 'to turn on (light/AC)'),
        kobe_word('kesu-v', 'けす', 'mematikan (lampu/AC)', 'to turn off, to erase', '消す'),
        kobe_word('yonaka', 'よなか', 'tengah malam', 'middle of the night', '夜中'),
        kobe_word('yuube', 'ゆうべ', 'tadi malam', 'last night', '昨夜'),
        kobe_word('nebusoku', 'ねぶそく', 'kurang tidur', 'lack of sleep', '寝不足'),
        kobe_word('gussuri', 'ぐっすり', 'tidur nyenyak', 'soundly (asleep)'),
        kobe_word('wakai', 'わかい', 'muda', 'young', '若い'),
        kobe_word('suupu', 'スープ', 'sup', 'soup'),
        kobe_word('hosu-v', 'ほす', 'menjemur (futon/cucian)', 'to air out, to hang dry', '干す'),
        # --- Kata bentukan untuk pola うちに / まま / っぱなし ---
        form('samenai', 'さめない', 'belum dingin / tidak dingin (-nai)', 'not cool down (-nai)', '冷めない'),
        form('hienai', 'ひえない', 'belum menjadi dingin (-nai)', 'not get chilly (-nai)', '冷えない'),
        form('tsuketa', 'つけた', 'menyalakan (bentuk -ta)', 'turned on (-ta)'),
        form('aketa', 'あけた', 'membuka (bentuk -ta)', 'opened (-ta)', '開けた'),
        form('keshita', 'けした', 'mematikan (bentuk -ta)', 'turned off (-ta)', '消した'),
        form('keshinai', 'けさない', 'tidak mematikan (bentuk -nai)', 'not turn off (-nai)', '消さない'),
        form('neta', 'ねた', 'tidur (bentuk -ta)', 'slept (-ta)', '寝た'),
        form('nemashita-kobe', 'ねました', 'tidur (lampau sopan)', 'slept (polite)', '寝ました'),
        form('tsukeppanashi', 'つけっぱなし', 'dibiarkan menyala terus', 'left turned on'),
        form('akeppanashi', 'あけっぱなし', 'dibiarkan terbuka terus', 'left wide open', '開けっぱなし'),
        form('dashippanashi', 'だしっぱなし', 'dibiarkan keluar berserakan', 'left out', '出しっぱなし'),
        form('haite-kobe', 'はいた', 'memakai sepatu (bentuk -ta)', 'wearing shoes (-ta)', '履いた'),
        form('hairanaide', 'はいらないで', 'jangan masuk (-naide)', 'do not enter (-naide)', '入らないで'),
        form('tabemashou-kobe', 'たべましょう', 'ayo makan', 'let us eat', '食べましょう'),
    ]

    p = KobePaw(
        57,
        text('Selagi masih & dibiarkan', 'While still & left as-is'),
        words,
        [],
        {
            'uchi-ni': {
                'title': 'A/Nの/Vているうちに・Vないうちに',
                'reason': text(
                    'Pakai うちに untuk melakukan sesuatu selagi keadaan masih mendukung atau sebelum keadaan telanjur berubah (mis. selagi sup masih hangat / sebelum dingin).',
                    'Use うちに for doing something while a favorable state still lasts or before it changes (e.g., while soup is warm / before it gets cold).',
                ),
            },
            'mama': {
                'title': 'Vた/Vない/A/Nのまま',
                'reason': text(
                    'Pakai まま secara netral/deskriptif saat suatu keadaan tetap dibiarkan begitu saja tanpa diubah (mis. tidur dengan selimut/sepatu tetap terpakai).',
                    'Use まま neutrally to describe a state remaining unchanged as it is (e.g., sleeping with the heater on or shoes left on).',
                ),
            },
            'ppanashi': {
                'title': 'V(pangkal ます)っぱなしです',
                'reason': text(
                    'Pakai っぱなし sesudah pangkal ます untuk keadaan yang dibiarkan terus dengan nuansa teledor, lupa mematikan/menutup, atau mengganggu.',
                    'Use っぱなし after the ます-stem for leaving something running or open carelessly, often with a critical or regretful nuance.',
                ),
            },
        },
        prev='paw-56',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('冷', 'cold', 'つめ', jp_override='冷たい'),
        p.make_carrier('温', 'warm', 'あたた', jp_override='温かい'),
        p.make_carrier('消', 'kesu-v', 'け'),
        p.make_carrier('寝', 'sleep-v', 'ね'),
        p.make_carrier('窓', 'window', 'まど'),
        p.make_carrier('昼', 'noon', 'ひる'),
    ]

    # --- Langkah 1: uchi-ni (selagi masih hangat / sebelum berubah) ---
    SUUPU_UCHI = L('{suupu}が{warm}うちに、{tabemashou-kobe}',
                   'Selagi supnya masih hangat, ayo kita makan.',
                   'While the soup is still warm, let us eat.', 'uchi-ni')
    SAMENAI_UCHI = L('{suupu}が{samenai}うちに、{drink-v}ようにしています',
                     'Saya berusaha meminumnya sebelum supnya mendingin.',
                     'I try to drink the soup before it cools down.', 'uchi-ni')
    HIENAI_UCHI = L('{room}が{hienai}うちに、{sutoobu}を{tsukeru-v}ことにします',
                    'Sebelum kamar menjadi dingin, saya memutuskan menyalakan penghangat.',
                    'Before the room gets chilly, I will turn on the heater.', 'uchi-ni')
    HIRU_UCHI = L('{noon}の{warm}うちに、{futon}を{hosu-v}ことにしています',
                  'Selagi siang hari masih hangat, saya membiasakan menjemur futon.',
                  'While it is warm during the daytime, I make it a rule to air out the futon.', 'uchi-ni')
    WAKAI_UCHI = L('{wakai}うちに、{many}{town}に{live-v}たいです',
                   'Selagi masih muda, saya ingin tinggal di banyak kota.',
                   'While I am young, I want to live in many towns.', 'uchi-ni')
    TSUMETAI_UCHI = L('{water}が{cold}うちに、{drink-v}ことにします',
                      'Selagi airnya masih dingin, saya putuskan untuk meminumnya.',
                      'While the water is still cold, I will drink it.', 'uchi-ni')

    # --- Langkah 2: mama & ppanashi (tetap dalam keadaan vs dibiarkan teledor) ---
    DENKI_MAMA = L('{yuube}、{denki}を{tsuketa}まま{nemashita-kobe}',
                   'Tadi malam saya tidur dengan lampu tetap menyala.',
                   'Last night I fell asleep with the light left on.', 'mama')
    MADO_MAMA = L('{window}を{aketa}まま{neta}ので、{room}が{hieru-v}はずです',
                  'Karena tidur dengan jendela terbuka, seharusnya kamarnya jadi dingin.',
                  'Since I slept with the window open, the room should get chilly.', 'mama')
    KUTSU_MAMA = L('{shoes}を{haite-kobe}まま{room}へ{hairanaide}ほしいです',
                   'Saya harap jangan masuk kamar dengan sepatu tetap terpakai.',
                   'I would like you not to enter the room with your shoes still on.', 'mama')
    KESANAI_MAMA = L('{sutoobu}を{keshinai}まま{yonaka}まで{nemashita-kobe}',
                     'Saya tidur sampai tengah malam tanpa mematikan penghangat ruangan.',
                     'I slept until the middle of the night without turning off the heater.', 'mama')
    EAKON_PPANASHI = L('{yuube}、{eakon}が{tsukeppanashi}でした',
                       'Tadi malam AC-nya dibiarkan menyala terus.',
                       'Last night the air conditioner was left running all night.', 'ppanashi')
    MADO_PPANASHI = L('{window}が{akeppanashi}なので、{cold}{wind}が{enter-v}はずです',
                      'Karena jendela dibiarkan terbuka terus, seharusnya angin dingin masuk.',
                      'Because the window is left wide open, cold wind must be coming in.', 'ppanashi')
    MAKURA_PPANASHI = L('{yuka}に{moufu}と{makura}が{dashippanashi}です',
                        'Selimut dan bantal dibiarkan berserakan di lantai.',
                        'The blanket and pillow are left lying out on the floor.', 'ppanashi')

    # --- Langkah 3: Kontras G9 (〜たまま netral/deskriptif vs 〜っぱなし teledor/mengganggu) ---
    CONTRAST_MAMA = L('{eakon}を{tsuketa}まま{gussuri}{nemashita-kobe}',
                      'Saya tidur nyenyak dalam keadaan AC tetap menyala (netral).',
                      'I slept soundly with the AC kept on (neutral state).', 'mama')
    CONTRAST_PPANASHI = L('{eakon}が{tsukeppanashi}で、{nebusoku}になりました',
                          'AC dibiarkan nyala terus (teledor), sampai saya jadi kurang tidur.',
                          'The AC was left running carelessly, and I ended up sleep-deprived.', 'ppanashi')
    CONTRAST_KESU = L('{sleep-v}まえに{sutoobu}を{kesu-v}ようにしてください',
                      'Tolong usahakan mematikan penghangat sebelum tidur.',
                      'Please make sure to turn off the heater before sleeping.', 'uchi-ni')
    CONTRAST_DOOR = L('{door}が{akeppanashi}です、{kesu-v}まえに{window}もみましょう',
                      'Pintu dibiarkan terbuka terus; sebelum mematikan lampu, mari cek jendela juga.',
                      'The door was left open; before turning things off, let us check the window too.', 'ppanashi')

    # --- Langkah 4: Pagi bersama teman yang menginap di Kobe ---
    MORNING_1 = L('{yuube}{eakon}が{tsukeppanashi}だったので、{nebusoku}です',
                  'Karena tadi malam AC dibiarkan nyala terus, saya kurang tidur.',
                  'Because the AC was left on all last night, I am short on sleep.', 'ppanashi')
    MORNING_2 = L('{suupu}が{samenai}うちに、{warm}まま{tabemashou-kobe}',
                  'Sebelum supnya mendingin, ayo makan selagi masih hangat.',
                  'Before the soup cools down, let us eat while it stays warm.', 'uchi-ni')
    MORNING_3 = L('{noon}の{warm}うちに、{moufu}と{futon}を{hosu-v}ことにしました',
                  'Saya memutuskan menjemur selimut dan futon selagi siang masih hangat.',
                  'I decided to air out the blanket and futon while daytime is warm.', 'uchi-ni')

    groups = {
        'temp': ['sutoobu', 'suupu', 'sameru-v', 'hieru-v', 'tsukeru-v', 'kesu-v'],
        'bed': ['moufu', 'makura', 'yuka', 'hosu-v', 'wakai'],
        'night': ['yonaka', 'yuube', 'nebusoku', 'gussuri'],
        'forms-a': ['samenai', 'hienai', 'tsuketa', 'aketa', 'keshita', 'keshinai'],
        'forms-b': ['neta', 'nemashita-kobe', 'tsukeppanashi', 'akeppanashi', 'dashippanashi', 'haite-kobe', 'hairanaide', 'tabemashou-kobe'],
    }

    steps = [
        step(
            'one',
            'Selagi hangat & sebelum dingin',
            'While warm & before it cools',
            [
                {'words': [*groups['temp'], 'wakai', 'hosu-v', 'samenai', 'hienai', 'tabemashou-kobe', 'keshita']},
                p.pattern(
                    'uchi-ni',
                    'Pakai うちに untuk mengerjakan sesuatu selagi keadaan masih cocok atau sebelum berubah: すうぷがさめないうちに、たべましょう.',
                    'Use うちに to do something while a state still lasts or before it changes: すうぷがさめないうちに、たべましょう.',
                    SUUPU_UCHI,
                    SAMENAI_UCHI,
                ),
                {'carrier': '冷'},
                {'carrier': '温'},
                {'carrier': '消'},
            ],
            [
                understand('s1-listen-suupu', 'listen', [SUUPU_UCHI], [SAMENAI_UCHI], [HIENAI_UCHI]),
                understand('s1-read-hiru', 'read', [HIRU_UCHI], [WAKAI_UCHI], [TSUMETAI_UCHI]),
                p.carrier_q('s1-carrier-tsumetai', 'cold', ['cold', 'warm', 'wakai']),
                p.carrier_q('s1-carrier-atatakai', 'warm', ['warm', 'cold', 'suupu']),
                p.carrier_q('s1-carrier-kesu', 'kesu-v', ['kesu-v', 'tsukeru-v', 'hosu-v']),
                p.write(
                    's1-write-suupu',
                    'uchi-ni',
                    '{suupu}が{warm}うちに、{tabemashou-kobe}',
                    'Ajak temanmu makan selagi supnya masih hangat.',
                    'Invite your friend to eat while the soup is still warm.',
                ),
                p.write(
                    's1-write-hienai',
                    'uchi-ni',
                    '{room}が{hienai}うちに、{sutoobu}を{tsukeru-v}ことにします',
                    'Katakan kamu memutuskan menyalakan penghangat sebelum kamar menjadi dingin.',
                    'Say that you will turn on the heater before the room gets chilly.',
                ),
                match('s1-match-temp', groups['temp']),
            ],
        ),
        step(
            'two',
            'Dibiarkan nyala semalaman',
            'Left on all night',
            [
                {'words': ['moufu', 'makura', 'yuka', *groups['night'], 'tsuketa', 'aketa', 'keshinai', 'neta', 'nemashita-kobe', 'tsukeppanashi', 'akeppanashi', 'dashippanashi', 'haite-kobe', 'hairanaide']},
                p.pattern(
                    'mama',
                    'Pakai まま untuk menyatakan suatu keadaan yang tetap dibiarkan tanpa diubah secara netral: ゆうべ、でんきをつけたままねました.',
                    'Use まま neutrally when something stays as it is without changing: ゆうべ、でんきをつけたままねました.',
                    DENKI_MAMA,
                    KUTSU_MAMA,
                ),
                p.pattern(
                    'ppanashi',
                    'Pakai pangkal ます + っぱなし saat sesuatu dibiarkan nyala, terbuka, atau berserakan terus dengan nuansa teledor: エアコンがつけっぱなしでした.',
                    'Use the ます-stem + っぱなし when something is carelessly left running, open, or lying out: エアコンがつけっぱなしでした.',
                    EAKON_PPANASHI,
                    MAKURA_PPANASHI,
                ),
                {'carrier': '寝'},
                {'carrier': '窓'},
                {'carrier': '昼'},
            ],
            [
                understand('s2-listen-mama', 'listen', [DENKI_MAMA], [MADO_MAMA], [KUTSU_MAMA]),
                understand('s2-read-ppanashi', 'read', [EAKON_PPANASHI], [MADO_PPANASHI], [MAKURA_PPANASHI]),
                p.carrier_q('s2-carrier-neru', 'sleep-v', ['sleep-v', 'kesu-v', 'tsukeru-v']),
                p.carrier_q('s2-carrier-mado', 'window', ['window', 'yuka', 'makura']),
                p.carrier_q('s2-carrier-hiru', 'noon', ['noon', 'yonaka', 'yuube']),
                p.write(
                    's2-write-denki',
                    'mama',
                    '{yuube}、{denki}を{tsuketa}まま{nemashita-kobe}',
                    'Katakan bahwa tadi malam kamu tidur dengan lampu tetap menyala.',
                    'Say that last night you slept with the light left on.',
                ),
                p.write(
                    's2-write-eakon',
                    'ppanashi',
                    '{yuube}、{eakon}が{tsukeppanashi}でした',
                    'Katakan bahwa tadi malam AC dibiarkan menyala terus.',
                    'Say that last night the air conditioner was left on.',
                ),
                match('s2-match-bed', groups['bed']),
                match('s2-match-night', groups['night']),
            ],
        ),
        step(
            'three',
            'Kontras まま vs っぱなし',
            'Contrast: neutral state vs careless',
            [],
            [
                # Kontras eksplisit G9: 〜たまま (netral/deskriptif) vs 〜っぱなし (teledor/mengganggu)
                understand('s3-read-contrast-mama', 'read', [CONTRAST_MAMA], [CONTRAST_PPANASHI], [KESANAI_MAMA]),
                understand('s3-listen-contrast-ppanashi', 'listen', [CONTRAST_PPANASHI], [CONTRAST_MAMA], [CONTRAST_DOOR]),
                understand('s3-read-contrast-door', 'read', [CONTRAST_DOOR], [MAKURA_PPANASHI], [CONTRAST_KESU]),
                p.write(
                    's3-write-mama',
                    'mama',
                    '{eakon}を{tsuketa}まま{gussuri}{nemashita-kobe}',
                    'Katakan secara netral bahwa kamu tidur nyenyak dengan AC tetap menyala.',
                    'Neutrally state that you slept soundly with the AC kept on.',
                ),
                p.write(
                    's3-write-ppanashi',
                    'ppanashi',
                    '{yuka}に{moufu}と{makura}が{dashippanashi}です',
                    'Tegur dengan nuansa teledor bahwa selimut dan bantal dibiarkan berserakan di lantai.',
                    'Point out carelessly left items: the blanket and pillow are left out on the floor.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Pagi bersama teman yang menginap',
            'Morning with a friend staying over',
            [],
            [
                understand('s4-listen-morning', 'listen', [MORNING_1, MORNING_2], [EAKON_PPANASHI, SUUPU_UCHI], [MADO_PPANASHI, HIRU_UCHI]),
                understand('s4-read-morning3', 'read', [MORNING_3], [HIRU_UCHI], [WAKAI_UCHI]),
                p.write(
                    's4-write-morning1',
                    'ppanashi',
                    '{yuube}{eakon}が{tsukeppanashi}だったので、{nebusoku}です',
                    'Ceritakan ke temanmu bahwa karena tadi malam AC dibiarkan nyala terus, kamu kurang tidur.',
                    'Tell your friend that because the AC was left on last night, you lack sleep.',
                ),
                p.write(
                    's4-write-morning3',
                    'uchi-ni',
                    '{noon}の{warm}うちに、{moufu}と{futon}を{hosu-v}ことにしました',
                    'Katakan kamu memutuskan menjemur selimut dan futon selagi siang masih hangat.',
                    'Say you decided to air out the blanket and futon while daytime is warm.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan selagi & dibiarkan',
            'While-still & left-as-is challenge',
            [],
            [
                p.write(
                    'palm-uchi',
                    'uchi-ni',
                    '{suupu}が{samenai}うちに、{drink-v}ようにしています',
                    'Katakan kamu berusaha meminum supnya sebelum mendingin.',
                    'Say that you try to drink the soup before it cools down.',
                ),
                p.write(
                    'palm-mama',
                    'mama',
                    '{sutoobu}を{keshinai}まま{yonaka}まで{nemashita-kobe}',
                    'Katakan kamu tidur sampai tengah malam tanpa mematikan penghangat ruangan.',
                    'Say that you slept until midnight without turning off the heater.',
                ),
                p.write(
                    'palm-ppanashi',
                    'ppanashi',
                    '{eakon}が{tsukeppanashi}で、{nebusoku}になりました',
                    'Katakan AC dibiarkan nyala terus sehingga kamu jadi kurang tidur.',
                    'Say that the AC was left running carelessly and you ended up sleep-deprived.',
                ),
                understand('palm-listen', 'listen', [MORNING_1, MORNING_3], [DENKI_MAMA, TSUMETAI_UCHI], [MADO_MAMA, WAKAI_UCHI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-uchi',
                    'uchi-ni',
                    '{noon}の{warm}うちに、{futon}を{hosu-v}ことにしています',
                    'Katakan kamu membiasakan menjemur futon selagi siang masih hangat.',
                    'Say you make it a rule to air out the futon while daytime is warm.',
                ),
                p.write(
                    'rev-mama',
                    'mama',
                    '{shoes}を{haite-kobe}まま{room}へ{hairanaide}ほしいです',
                    'Katakan kamu berharap jangan masuk kamar dengan sepatu tetap terpakai.',
                    'Say you would like them not to enter the room with shoes still on.',
                ),
                p.write(
                    'rev-ppanashi',
                    'ppanashi',
                    '{window}が{akeppanashi}なので、{cold}{wind}が{enter-v}はずです',
                    'Katakan karena jendela dibiarkan terbuka terus, seharusnya angin dingin masuk.',
                    'Say that because the window is left wide open, cold wind must be coming in.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_MAMA, CONTRAST_PPANASHI], [SUUPU_UCHI, KUTSU_MAMA], [HIENAI_UCHI, MORNING_2]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw57():
    return _build()


if __name__ == '__main__':
    PAW57 = build_paw57()
    print(PAW57['id'], len(PAW57['words']), [c['char'] for c in PAW57['carriers']])
