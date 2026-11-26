"""Paw 60 (Kota 4 Kobe · Tahap 4 · Gunung Rokko & Cuaca): Mulai, Terus & Berubah (〜始める・続ける・終わる / 〜出す / 〜てくる・ていく).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-60 ← k4-u8):
- 3 pola tata bahasa: `hajimeru-tsuzukeru-owaru`, `dasu-aspect`, `te-kuru-te-iku`.
- 6 kanji baru slot 8 Kobe (`kanji_kobe.py`): 暑 (暑い), 続 (続ける), 変 (変わる), 動 (動く), 暗 (暗い), 止 (止む).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `hot-weather`, `kurai-a`, `rain`, `wind`, `sky`, `kumo`, `kaminari`, `taifuu`, `cold-weather`, `minato`, `umi`, `fueru-v`, `read-v`, `walk-v`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-60 ---
        kobe_word('arashi', 'あらし', 'badai', 'storm', '嵐'),
        kobe_word('niji', 'にじ', 'pelangi', 'rainbow', '虹'),
        kobe_word('heru-v', 'へる', 'berkurang', 'to decrease', '減る'),
        kobe_word('hirogaru-v', 'ひろがる', 'meluas, membentang', 'to spread out', '広がる'),
        kobe_word('yamu-v', 'やむ', 'reda (hujan/angin)', 'to stop, to let up (rain/wind)', '止む'),
        kobe_word('tsuzukeru-v', 'つづける', 'melanjutkan, meneruskan', 'to continue', '続ける'),
        kobe_word('kawaru-v', 'かわる', 'berubah', 'to change', '変わる'),
        kobe_word('ugoku-v', 'うごく', 'bergerak', 'to move', '動く'),
        kobe_word('dandan', 'だんだん', 'berangsur-angsur', 'gradually'),
        kobe_word('dondon', 'どんどん', 'makin cepat, pesat', 'rapidly, steadily'),
        kobe_word('kyuuni', 'きゅうに', 'tiba-tiba, mendadak', 'suddenly', '急に'),
        kobe_word('youyaku', 'ようやく', 'akhirnya (setelah lama)', 'finally, at last'),
        kobe_word('madamada', 'まだまだ', 'masih belum, masih jauh', 'still not yet, still a long way'),
        kobe_word('amayadori', 'あまやどり', 'berteduh dari hujan', 'taking shelter from rain', '雨宿り'),
        kobe_word('korekara-kobe', 'これから', 'mulai sekarang, ke depan', 'from now on'),
        # --- Kata bentukan untuk pola 始める・続ける・終わる / 出す / てくる・ていく ---
        form('furihajimemashita', 'ふりはじめました', 'mulai turun (hujan, bertahap)', 'started falling (rain)', '降り始めました'),
        form('furidashimashita', 'ふりだしました', 'tiba-tiba mulai turun hujan', 'suddenly started raining', '降り出しました'),
        form('fukidashimashita', 'ふきだしました', 'tiba-tiba mulai bertiup (angin)', 'suddenly started blowing', '吹き出しました'),
        form('hashiridashimashita', 'はしりだしました', 'tiba-tiba mulai berlari', 'suddenly started running', '走り出しました'),
        form('arukitsuzukemasu', 'あるきつづけます', 'terus berjalan kaki', 'keep walking', '歩き続けます'),
        form('yomiowarimashita', 'よみおわりました', 'selesai membaca', 'finished reading', '読み終わりました'),
        form('kurakunattekita', 'くらくなってきました', 'mulai menjadi gelap (sampai kini)', 'has started getting dark', '暗くなってきました'),
        form('samukunatteiku', 'さむくなっていきます', 'akan makin dingin (ke depan)', 'will keep getting colder', '寒くなっていきます'),
        form('atsukunattekita', 'あつくなってきました', 'mulai terasa panas (sampai kini)', 'has started getting hot', '暑くなってきました'),
        form('fuetekimashita', 'ふえてきました', 'makin bertambah (sampai kini)', 'has been increasing', '増えてきました'),
        form('hetteikimasu', 'へっていきます', 'akan makin berkurang (ke depan)', 'will keep decreasing', '減っていきます'),
        form('yamimashita', 'やみました', 'telah reda (hujan)', 'stopped (rain)', '止みました'),
        form('hirogattekimashita', 'ひろがってきました', 'mulai membentang luas', 'has spread out', '広がってきました'),
        form('kawattekimashita', 'かわってきました', 'mulai berubah (sampai kini)', 'has begun to change', '変わってきました'),
    ]

    p = KobePaw(
        60,
        text('Mulai, terus & berubah', 'Starts, continuation & change'),
        words,
        [],
        {
            'hajimeru-tsuzukeru-owaru': {
                'title': 'V(pangkal)始める・続ける・終わる',
                'reason': text(
                    'Tempelkan 始める (mulai bertahap), 続ける (terus melakukan), atau 終わる (selesai) langsung sesudah pangkal ます untuk menandai fase tindakan.',
                    'Attach 始める (start), 続ける (continue), or 終わる (finish) right after the ます-stem to mark the phase of an action.',
                ),
            },
            'dasu-aspect': {
                'title': 'V(pangkal)出す',
                'reason': text(
                    'Tempelkan 出す sesudah pangkal ます untuk menyatakan tindakan atau gejala alam yang mulai secara tiba-tiba dan tak terduga (mis. hujan mendadak turun).',
                    'Attach 出す after the ます-stem for an action or natural event that breaks out suddenly and unexpectedly (e.g., sudden rain).',
                ),
            },
            'te-kuru-te-iku': {
                'title': 'Vてきます・Vていきます',
                'reason': text(
                    'Pakai Vてきます untuk perubahan yang bergerak dari dulu hingga terasa sekarang, dan Vていきます untuk perubahan yang berlanjut dari sekarang ke depan.',
                    'Use Vてきます for a change progressing up to the present, and Vていきます for a change continuing from now into the future.',
                ),
            },
        },
        prev='paw-59',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('暑', 'hot-weather', 'あつ'),
        p.make_carrier('続', 'tsuzukeru-v', 'つづ'),
        p.make_carrier('変', 'kawaru-v', 'か'),
        p.make_carrier('動', 'ugoku-v', 'うご'),
        p.make_carrier('暗', 'kurai-a', 'くら'),
        p.make_carrier('止', 'yamu-v', 'や'),
    ]

    # --- Langkah 1: hajimeru-tsuzukeru-owaru (mulai, terus, selesai) ---
    AME_HAJIME = L('{dandan}{rain}が{furihajimemashita}',
                   'Berangsur-angsur hujan mulai turun.',
                   'Gradually it began to rain.', 'hajimeru-tsuzukeru-owaru')
    ARUKI_TSUZUKE = L('{minato}まで{arukitsuzukemasu}',
                      'Saya terus berjalan kaki sampai pelabuhan.',
                      'I keep walking all the way to the harbor.', 'hajimeru-tsuzukeru-owaru')
    YOMI_OWARI = L('{youyaku}{tenkiyohou}を{yomiowarimashita}',
                   'Akhirnya saya selesai membaca prakiraan cuaca.',
                   'I finally finished reading the weather forecast.', 'hajimeru-tsuzukeru-owaru')
    TSUZUKERU_LINE = L('{hot-weather}ひでも{haikingu}を{tsuzukeru-v}ことにしました',
                       'Walau hari panas, saya memutuskan tetap melanjutkan mendaki.',
                       'Even on hot days, I decided to keep hiking.', 'hajimeru-tsuzukeru-owaru')
    KAWARU_LINE = L('{taifuu}のまえは{tenki}が{kawaru-v}はずです',
                    'Sebelum topan, cuacanya pasti berubah.',
                    'Before a typhoon, the weather is sure to change.', 'hajimeru-tsuzukeru-owaru')
    UGOKU_LINE = L('{kumo}が{dondon}{ugoku-v}のがみえます',
                   'Terlihat awan bergerak makin cepat.',
                   'You can see the clouds moving rapidly.', 'hajimeru-tsuzukeru-owaru')

    # --- Langkah 2: dasu-aspect & te-kuru-te-iku (tiba-tiba & arah perubahan) ---
    KYUUNI_FURI = L('{kyuuni}{rain}が{furidashimashita}',
                    'Tiba-tiba hujan mulai turun deras.',
                    'It suddenly started raining.', 'dasu-aspect')
    KAZE_FUKI = L('{arashi}の{wind}が{kyuuni}{fukidashimashita}',
                  'Angin badai tiba-tiba mulai bertiup kencang.',
                  'The storm wind suddenly began to blow.', 'dasu-aspect')
    HASHIRI_DASHI = L('{kaminari}がおおきくて、{hashiridashimashita}',
                      'Karena petirnya keras, saya tiba-tiba mulai berlari.',
                      'Because the thunder was loud, I suddenly started running.', 'dasu-aspect')
    KURAKU_KITA = L('{sky}が{dandan}{kurakunattekita}',
                    'Langit berangsur-angsur mulai menjadi gelap.',
                    'The sky has gradually started getting dark.', 'te-kuru-te-iku')
    ATSUKU_KITA = L('{today}は{atsukunattekita}ので、{water}をのみます',
                    'Karena hari ini mulai terasa panas, saya minum air.',
                    'Since it has started getting hot today, I will drink water.', 'te-kuru-te-iku')
    SAMUKU_IKU = L('{korekara-kobe}{dondon}{samukunatteiku}',
                   'Mulai sekarang udara akan makin cepat menjadi dingin.',
                   'From now on it will keep getting colder rapidly.', 'te-kuru-te-iku')

    # --- Langkah 3: Kontras aspek G9 (始める bertahap vs 出す mendadak; てくる sampai kini vs ていく ke depan) ---
    CONTRAST_HAJIME = L('{sky}がくもって、{dandan}{rain}が{furihajimemashita}',
                        'Langit mendung lalu hujan berangsur mulai turun (bertahap).',
                        'The sky clouded over and it gradually began to rain (gradual start).', 'hajimeru-tsuzukeru-owaru')
    CONTRAST_DASU = L('{kyuuni}{kaminari}がなって、{rain}が{furidashimashita}',
                      'Tiba-tiba petir menyambar dan hujan mendadak turun (tak terduga).',
                      'Thunder suddenly struck and it burst into rain (sudden start).', 'dasu-aspect')
    CONTRAST_KURU = L('{minato}のひとが{dandan}{fuetekimashita}',
                      'Orang di pelabuhan berangsur makin bertambah sampai sekarang.',
                      'People at the harbor have gradually been increasing up to now.', 'te-kuru-te-iku')
    CONTRAST_IKU = L('{korekara-kobe}{kumo}が{dandan}{hetteikimasu}',
                     'Mulai sekarang awannya akan berangsur makin berkurang.',
                     'From now on the clouds will gradually keep decreasing.', 'te-kuru-te-iku')

    # --- Langkah 4: Berteduh bersama Mochi di dekat Pelabuhan Kobe sampai pelangi muncul ---
    MOCHI_CHAT_1 = L('{kyuuni}{arashi}になって{rain}が{furidashimashita}、{amayadori}をしましょう',
                     'Tiba-tiba jadi badai dan hujan turun mendadak, ayo kita berteduh.',
                     'A storm hit and it suddenly started raining; let us take shelter.', 'dasu-aspect')
    MOCHI_CHAT_2 = L('{madamada}{kurai-a}ですが、{wind}が{dandan}{kawattekimashita}',
                     'Langit masih gelap, tetapi anginnya berangsur mulai berubah.',
                     'It is still dark, though the wind has gradually begun to change.', 'te-kuru-te-iku')
    MOCHI_CHAT_3 = L('{youyaku}{rain}が{yamimashita}、{umi}のうえに{niji}が{hirogattekimashita}',
                     'Akhirnya hujannya reda, pelangi mulai membentang di atas laut.',
                     'Finally the rain stopped, and a rainbow has spread out over the sea.', 'te-kuru-te-iku')

    groups = {
        'storm': ['arashi', 'niji', 'amayadori', 'kyuuni', 'youyaku'],
        'change': ['heru-v', 'hirogaru-v', 'yamu-v', 'tsuzukeru-v', 'kawaru-v'],
        'pace': ['ugoku-v', 'dandan', 'dondon', 'madamada', 'korekara-kobe'],
        'forms-a': ['furihajimemashita', 'furidashimashita', 'fukidashimashita', 'hashiridashimashita', 'arukitsuzukemasu', 'yomiowarimashita'],
        'forms-b': ['kurakunattekita', 'samukunatteiku', 'atsukunattekita', 'fuetekimashita', 'hetteikimasu', 'yamimashita', 'hirogattekimashita', 'kawattekimashita'],
    }

    steps = [
        step(
            'one',
            'Mulai, terus & selesai',
            'Start, continue & finish',
            [
                {'words': [*groups['change'], 'youyaku', 'dandan', 'dondon', 'ugoku-v', 'furihajimemashita', 'arukitsuzukemasu', 'yomiowarimashita']},
                p.pattern(
                    'hajimeru-tsuzukeru-owaru',
                    'Pakai V(pangkal)始める (mulai), 続ける (terus), atau 終わる (selesai) untuk fase tindakan: だんだんあめがふりはじめました.',
                    'Use V(stem)始める (start), 続ける (continue), or 終わる (finish) for action phases: だんだんあめがふりはじめました.',
                    AME_HAJIME,
                    ARUKI_TSUZUKE,
                ),
                {'carrier': '暑'},
                {'carrier': '続'},
                {'carrier': '変'},
            ],
            [
                understand('s1-listen-hajime', 'listen', [AME_HAJIME], [ARUKI_TSUZUKE], [YOMI_OWARI]),
                understand('s1-read-owari', 'read', [YOMI_OWARI], [TSUZUKERU_LINE], [KAWARU_LINE]),
                p.carrier_q('s1-carrier-atsui', 'hot-weather', ['hot-weather', 'cold-weather', 'cool']),
                p.carrier_q('s1-carrier-tsuzukeru', 'tsuzukeru-v', ['tsuzukeru-v', 'kawaru-v', 'ugoku-v']),
                p.carrier_q('s1-carrier-kawaru', 'kawaru-v', ['kawaru-v', 'tsuzukeru-v', 'heru-v']),
                p.write(
                    's1-write-hajime',
                    'hajimeru-tsuzukeru-owaru',
                    '{dandan}{rain}が{furihajimemashita}',
                    'Katakan bahwa hujan berangsur-angsur mulai turun.',
                    'Say that it gradually began to rain.',
                ),
                p.write(
                    's1-write-tsuzuke',
                    'hajimeru-tsuzukeru-owaru',
                    '{minato}まで{arukitsuzukemasu}',
                    'Katakan bahwa kamu terus berjalan kaki sampai pelabuhan.',
                    'Say that you keep walking all the way to the harbor.',
                ),
                match('s1-match-change', groups['change']),
            ],
        ),
        step(
            'two',
            'Tiba-tiba hujan & makin gelap',
            'Sudden rain & getting dark',
            [
                {'words': ['arashi', 'niji', 'amayadori', 'kyuuni', 'madamada', 'korekara-kobe', 'furidashimashita', 'fukidashimashita', 'hashiridashimashita', *groups['forms-b']]},
                p.pattern(
                    'dasu-aspect',
                    'Pakai V(pangkal)出す untuk sesuatu yang mulai secara tiba-tiba: きゅうにあめがふりだしました.',
                    'Use V(stem)出す for something starting suddenly: きゅうにあめがふりだしました.',
                    KYUUNI_FURI,
                    KAZE_FUKI,
                ),
                p.pattern(
                    'te-kuru-te-iku',
                    'Pakai Vてきます untuk perubahan sampai sekarang (そらがだんだんくらくなってきました) dan Vていきます untuk perubahan ke depan (これからさむくなっていきます).',
                    'Use Vてきます for change up to now (そらがだんだんくらくなってきました) and Vていきます for change going forward (これからさむくなっていきます).',
                    KURAKU_KITA,
                    SAMUKU_IKU,
                ),
                {'carrier': '動'},
                {'carrier': '暗'},
                {'carrier': '止'},
            ],
            [
                understand('s2-listen-dasu', 'listen', [KYUUNI_FURI], [KAZE_FUKI], [HASHIRI_DASHI]),
                understand('s2-read-tekuru', 'read', [KURAKU_KITA], [ATSUKU_KITA], [SAMUKU_IKU]),
                p.carrier_q('s2-carrier-ugoku', 'ugoku-v', ['ugoku-v', 'yamu-v', 'kawaru-v']),
                p.carrier_q('s2-carrier-kurai', 'kurai-a', ['kurai-a', 'hot-weather', 'cold-weather']),
                p.carrier_q('s2-carrier-yamu', 'yamu-v', ['yamu-v', 'heru-v', 'hirogaru-v']),
                p.write(
                    's2-write-dasu',
                    'dasu-aspect',
                    '{kyuuni}{rain}が{furidashimashita}',
                    'Katakan bahwa hujan tiba-tiba mulai turun.',
                    'Say that it suddenly started raining.',
                ),
                p.write(
                    's2-write-teiku',
                    'te-kuru-te-iku',
                    '{korekara-kobe}{dondon}{samukunatteiku}',
                    'Katakan bahwa mulai sekarang udara akan makin cepat menjadi dingin.',
                    'Say that from now on it will keep getting colder rapidly.',
                ),
                match('s2-match-storm', groups['storm']),
                match('s2-match-pace', groups['pace']),
            ],
        ),
        step(
            'three',
            'Kontras 始める vs 出す & てくる vs ていく',
            'Contrast: gradual vs sudden & toward now vs forward',
            [],
            [
                # Kontras eksplisit G9: 始める (bertahap) vs 出す (mendadak); てくる (sampai kini) vs ていく (ke depan)
                understand('s3-read-contrast-dasu', 'read', [CONTRAST_DASU], [CONTRAST_HAJIME], [KAZE_FUKI]),
                understand('s3-listen-contrast-kuru', 'listen', [CONTRAST_KURU], [CONTRAST_IKU], [KURAKU_KITA]),
                understand('s3-read-contrast-iku', 'read', [CONTRAST_IKU], [CONTRAST_KURU], [SAMUKU_IKU]),
                p.write(
                    's3-write-contrast-dasu',
                    'dasu-aspect',
                    '{arashi}の{wind}が{kyuuni}{fukidashimashita}',
                    'Katakan dengan bentuk mulai mendadak bahwa angin badai tiba-tiba mulai bertiup.',
                    'Say using the sudden-start form that the storm wind suddenly began to blow.',
                ),
                p.write(
                    's3-write-contrast-kuru',
                    'te-kuru-te-iku',
                    '{minato}のひとが{dandan}{fuetekimashita}',
                    'Katakan bahwa orang di pelabuhan berangsur makin bertambah sampai sekarang.',
                    'Say that people at the harbor have gradually been increasing up to now.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Berteduh bersama Mochi di pelabuhan',
            'Sheltering with Mochi by the harbor',
            [],
            [
                understand('s4-listen-mochi', 'listen', [MOCHI_CHAT_1, MOCHI_CHAT_2], [KYUUNI_FURI, KURAKU_KITA], [KAZE_FUKI, SAMUKU_IKU]),
                understand('s4-read-niji', 'read', [MOCHI_CHAT_3], [MOCHI_CHAT_2], [CONTRAST_IKU]),
                p.write(
                    's4-write-mochi1',
                    'dasu-aspect',
                    '{kyuuni}{arashi}になって{rain}が{furidashimashita}、{amayadori}をしましょう',
                    'Ajak Mochi berteduh karena tiba-tiba jadi badai dan hujan turun mendadak.',
                    'Invite Mochi to take shelter because a storm hit and it suddenly started raining.',
                ),
                p.write(
                    's4-write-mochi3',
                    'te-kuru-te-iku',
                    '{youyaku}{rain}が{yamimashita}、{umi}のうえに{niji}が{hirogattekimashita}',
                    'Katakan bahwa akhirnya hujan reda dan pelangi mulai membentang di atas laut.',
                    'Say that finally the rain stopped and a rainbow has spread out over the sea.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan cuaca pelabuhan',
            'Harbor weather challenge',
            [],
            [
                p.write(
                    'palm-hajime',
                    'hajimeru-tsuzukeru-owaru',
                    '{youyaku}{tenkiyohou}を{yomiowarimashita}',
                    'Katakan bahwa akhirnya kamu selesai membaca prakiraan cuaca.',
                    'Say that you finally finished reading the weather forecast.',
                ),
                p.write(
                    'palm-dasu',
                    'dasu-aspect',
                    '{kaminari}がおおきくて、{hashiridashimashita}',
                    'Katakan bahwa karena petirnya keras kamu tiba-tiba mulai berlari.',
                    'Say that because the thunder was loud you suddenly started running.',
                ),
                p.write(
                    'palm-tekuru',
                    'te-kuru-te-iku',
                    '{sky}が{dandan}{kurakunattekita}',
                    'Katakan bahwa langit berangsur-angsur mulai menjadi gelap.',
                    'Say that the sky has gradually started getting dark.',
                ),
                understand('palm-listen', 'listen', [MOCHI_CHAT_1, MOCHI_CHAT_3], [AME_HAJIME, CONTRAST_IKU], [YOMI_OWARI, ATSUKU_KITA]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-hajime',
                    'hajimeru-tsuzukeru-owaru',
                    '{minato}まで{arukitsuzukemasu}',
                    'Katakan bahwa kamu terus berjalan kaki sampai pelabuhan.',
                    'Say that you keep walking all the way to the harbor.',
                ),
                p.write(
                    'rev-dasu',
                    'dasu-aspect',
                    '{kyuuni}{rain}が{furidashimashita}',
                    'Katakan bahwa hujan tiba-tiba mulai turun.',
                    'Say that it suddenly started raining.',
                ),
                p.write(
                    'rev-teiku',
                    'te-kuru-te-iku',
                    '{korekara-kobe}{dondon}{samukunatteiku}',
                    'Katakan bahwa mulai sekarang udara akan makin cepat menjadi dingin.',
                    'Say that from now on it will keep getting colder rapidly.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_DASU, MOCHI_CHAT_3], [CONTRAST_HAJIME, MOCHI_CHAT_2], [CONTRAST_KURU, UGOKU_LINE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw60():
    return _build()


if __name__ == '__main__':
    PAW60 = build_paw60()
    print(PAW60['id'], len(PAW60['words']), [c['char'] for c in PAW60['carriers']])
