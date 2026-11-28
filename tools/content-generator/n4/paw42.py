"""Paw 42 (Kota 3 Okayama · Tahap 3 · Rencana dan Saran): Saran dan Kemungkinan (〜たほうがいい / 〜ないほうがいい / 〜でしょう・〜かもしれない).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-42 ← k2-u6):
- 3 pola tata bahasa: `ta-hou-ga-ii`, `nai-hou-ga-ii`, `deshou-kamo`.
- 6 kanji N4 baru: 病 (病院), 院 (病院), 薬 (薬), 体 (体), 熱 (熱), 晴 (晴れる).
- 27 kosakata kunci blueprint (25 kata baru termasuk `kaze-cold` untuk masuk angin agar tidak
  bentrok dengan `wind`, + 2 kata dasar N5 `hospital` & `umbrella`, ditambah kata kerja
  bentuk `-ta`/`-nai` untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-42 ---
        n4_word('kusuri', 'くすり', 'obat', 'medicine', '薬'),
        n4_word('karada', 'からだ', 'tubuh, badan', 'body', '体'),
        n4_word('netsu', 'ねつ', 'demam', 'fever', '熱'),
        n4_word('hareru-v', 'はれる', 'menjadi cerah', 'to clear up (weather)', '晴れる'),
        n4_word('kaze-cold', 'かぜ', 'masuk angin, flu ringan', 'a cold', '風邪'),
        n4_word('seki', 'せき', 'batuk', 'cough', '咳'),
        n4_word('nodo-itai', 'のどがいたい', 'sakit tenggorokan', 'sore throat', '喉が痛い'),
        n4_word('onaka-itai', 'おなかがいたい', 'sakit perut', 'stomachache', 'お腹が痛い'),
        n4_word('guai-warui', 'ぐあいがわるい', 'tidak enak badan', 'feeling unwell', '具合が悪い'),
        n4_word('isha', 'いしゃ', 'dokter', 'doctor', '医者'),
        n4_word('kurinikku', 'クリニック', 'klinik', 'clinic'),
        n4_word('shinsatsu', 'しんさつ', 'pemeriksaan dokter', 'medical exam', '診察'),
        n4_word('hokenshou', 'ほけんしょう', 'kartu asuransi kesehatan', 'health insurance card', '保険証'),
        n4_word('taionkei', 'たいおんけい', 'termometer', 'thermometer', '体温計'),
        n4_word('yukkuri', 'ゆっくり', 'pelan-pelan, dengan santai', 'slowly, comfortably'),
        n4_word('muri-suru', 'むりをする', 'memaksakan diri', 'to overdo it', '無理をする'),
        n4_word('naoru-v', 'なおる', 'sembuh', 'to recover, to heal', '治る'),
        n4_word('chuushi', 'ちゅうし', 'batal, dibatalkan', 'cancellation', '中止'),
        n4_word('enki', 'えんき', 'ditunda', 'postponement', '延期'),
        n4_word('tashikani', 'たしかに', 'betul juga, memang', 'indeed, certainly', '確かに'),
        n4_word('tabun', 'たぶん', 'mungkin, barangkali', 'probably, perhaps', '多分'),
        n4_word('kitto', 'きっと', 'pasti', 'surely, certainly'),
        n4_word('moshikashitara', 'もしかしたら', 'jangan-jangan, bisa jadi', 'maybe, by any chance'),
        n4_word('kooto', 'コート', 'mantel, jaket tebal', 'coat'),
        n4_word('atatakaku-suru', 'あたたかくする', 'menghangatkan diri', 'to keep warm', '暖かくする'),
        # --- Bentuk -ta dan -nai untuk pola saran & dugaan ---
        form('nonda', 'のんだ', 'minum (bentuk -ta)', 'drank / took (medicine)', '飲んだ'),
        form('yasunda', 'やすんだ', 'beristirahat (bentuk -ta)', 'rested', '休んだ'),
        form('itta-v', 'いった', 'pergi (bentuk -ta)', 'went', '行った'),
        form('motta', 'もった', 'membawa (bentuk -ta)', 'carried / brought', '持った'),
        form('shita-v', 'した', 'melakukan (bentuk -ta)', 'did'),
        form('murishinai', 'むりしない', 'tidak memaksakan diri', 'not overdo it', '無理しない'),
        form('dekakenai', 'でかけない', 'tidak keluar rumah', 'not go out', '出かけない'),
        form('nomanai', 'のまない', 'tidak minum', 'not drink', '飲まない'),
        form('furu-v', 'ふる', 'turun (hujan/salju)', 'to fall (rain/snow)', '降る'),
    ]

    p = N4Paw(
        42,
        text('Saran dan kemungkinan', 'Advice & possibility'),
        words,
        [],
        {
            'ta-hou-ga-ii': {
                'title': 'Vたほうがいいです',
                'reason': text(
                    'Pakai bentuk lampau (た) + ほうがいいです untuk memberi saran "sebaiknya lakukan...".',
                    'Use the past (た) form + ほうがいいです to advise "you had better do...".',
                ),
            },
            'nai-hou-ga-ii': {
                'title': 'Vないほうがいいです',
                'reason': text(
                    'Pakai bentuk negatif biasa (ない) + ほうがいいです untuk memberi saran "sebaiknya jangan...".',
                    'Use the plain negative (ない) form + ほうがいいです to advise "you had better not...".',
                ),
            },
            'deshou-kamo': {
                'title': '〜でしょう・〜かもしれません・たしかに',
                'reason': text(
                    '〜でしょう untuk dugaan cukup kuat (sering bersama たぶん/きっと); 〜かもしれません untuk kemungkinan (もしかしたら).',
                    '〜でしょう expresses a strong guess (often with たぶん/きっと); 〜かもしれません expresses a possibility (もしかしたら).',
                ),
            },
        },
        prev='paw-41',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('病', 'hospital', 'びょう'),
        p.make_carrier('院', 'hospital', 'いん'),
        p.make_carrier('薬', 'kusuri', 'くすり'),
        p.make_carrier('体', 'karada', 'からだ'),
        p.make_carrier('熱', 'netsu', 'ねつ'),
        p.make_carrier('晴', 'hareru-v', 'は'),
    ]

    # --- Langkah 1: ta-hou-ga-ii ---
    KUSURI_HOU = L('{kusuri}を{nonda}ほうがいいです', 'Sebaiknya minum obat.', "You'd better take medicine.", 'ta-hou-ga-ii')
    YASUNDA_HOU = L('{today}は{yukkuri}{yasunda}ほうがいいです', 'Hari ini sebaiknya beristirahat pelan-pelan.', "You'd better rest well today.", 'ta-hou-ga-ii')
    BYOUIN_HOU = L('{hospital}へ{itta-v}ほうがいいです', 'Sebaiknya pergi ke rumah sakit.', "You'd better go to the hospital.", 'ta-hou-ga-ii')
    KURINIKKU_HOU = L('{hokenshou}を{motta}ほうがいいです', 'Sebaiknya membawa kartu asuransi.', "You'd better bring your health insurance card.", 'ta-hou-ga-ii')
    KOOTO_HOU = L('{kooto}を{motta}ほうがいいです', 'Sebaiknya membawa mantel.', "You'd better bring a coat.", 'ta-hou-ga-ii')
    KASA_HOU = L('{umbrella}を{motta}ほうがいいです', 'Sebaiknya membawa payung.', "You'd better bring an umbrella.", 'ta-hou-ga-ii')
    ATATAKAKU_HOU = L('{karada}を{atatakaku-suru}ほうがいいです', 'Sebaiknya menghangatkan tubuh.', "You'd better keep your body warm.", 'ta-hou-ga-ii')
    SHINSATSU_HOU = L('{kurinikku}で{shinsatsu}を{shita-v}ほうがいいです', 'Sebaiknya periksa ke klinik.', "You'd better get examined at the clinic.", 'ta-hou-ga-ii')

    # --- Langkah 2: nai-hou-ga-ii ---
    MURI_HOU = L('{netsu}が{aru-masu}から、{murishinai}ほうがいいです',
                 'Karena demam, sebaiknya jangan memaksakan diri.',
                 "Since you have a fever, you'd better not overdo it.", 'nai-hou-ga-ii')
    DEKAKENAI_HOU = L('{today}は{dekakenai}ほうがいいです', 'Hari ini sebaiknya jangan keluar rumah.', "You'd better not go out today.", 'nai-hou-ga-ii')
    COFFEE_NAI = L('{onaka-itai}から、{coffee}は{nomanai}ほうがいいです',
                   'Karena sakit perut, sebaiknya jangan minum kopi.',
                   "Since your stomach hurts, you'd better not drink coffee.", 'nai-hou-ga-ii')
    KURASHIKI_NAI = L('{kaze-cold}だから、{kurashiki}へ{ikanai}ほうがいいです',
                      'Karena masuk angin, sebaiknya jangan pergi ke Kurashiki.',
                      "Since you have a cold, you'd better not go to Kurashiki.", 'nai-hou-ga-ii')
    SEKI_NAI = L('{seki}と{nodo-itai}から、{murishinai}ほうがいいです',
                 'Karena batuk dan sakit tenggorokan, sebaiknya jangan memaksakan diri.',
                 "Since you have a cough and sore throat, you'd better not push yourself.", 'nai-hou-ga-ii')
    GUAI_NAI = L('{guai-warui}から、{dekakenai}ほうがいいです',
                 'Karena tidak enak badan, sebaiknya jangan keluar rumah.',
                 "Since you feel unwell, you'd better not go out.", 'nai-hou-ga-ii')

    # --- Langkah 3: deshou-kamo ---
    ASHITA_HARERU = L('{tomorrow}は{tabun}{hareru-v}でしょう', 'Besok kemungkinan besar akan cerah.', 'Tomorrow it will probably clear up.', 'deshou-kamo')
    KITTO_NAORU = L('{kusuri}を{nonda}ら、{kitto}{naoru-v}でしょう', 'Kalau minum obat, pasti akan sembuh.', "If you take medicine, you'll surely recover.", 'deshou-kamo')
    AME_KAMO = L('{moshikashitara}{rain}が{furu-v}かもしれません', 'Jangan-jangan nanti turun hujan.', 'It might rain by any chance.', 'deshou-kamo')
    ENKI_KAMO = L('{travel}は{enki}かもしれません', 'Perjalanannya mungkin ditunda.', 'The trip might be postponed.', 'deshou-kamo')
    CHUUSHI_KAMO = L('{rain}だから、{chuushi}かもしれません', 'Karena hujan, mungkin dibatalkan.', 'Because of the rain, it might be canceled.', 'deshou-kamo')
    TASHIKANI_SOU = L('{tashikani}、{yukkuri}{yasunda}ほうがいいです', 'Betul juga, sebaiknya istirahat pelan-pelan.', "Indeed, I'd better rest comfortably.", 'deshou-kamo')
    ISHA_TAION = L('{isha}が{taionkei}で{netsu}を{watch-masu}', 'Dokter mengecek demam dengan termometer.', 'The doctor checks the fever with a thermometer.', 'ta-hou-ga-ii')

    groups = {
        'clinic': ['kusuri', 'isha', 'kurinikku', 'shinsatsu', 'hokenshou'],
        'body': ['karada', 'netsu', 'kaze-cold', 'seki', 'taionkei'],
        'symptoms': ['nodo-itai', 'onaka-itai', 'guai-warui', 'naoru-v'],
        'care': ['yukkuri', 'muri-suru', 'atatakaku-suru', 'kooto'],
        'weather-p': ['hareru-v', 'chuushi', 'enki', 'furu-v'],
        'guess': ['tashikani', 'tabun', 'kitto', 'moshikashitara'],
        'ta-f': ['nonda', 'yasunda', 'itta-v', 'motta', 'shita-v'],
        'nai-f': ['murishinai', 'dekakenai', 'nomanai'],
    }

    steps = [
        step(
            'one',
            'Sebaiknya lakukan...',
            "You'd better...",
            [
                {'words': [*groups['clinic'], *groups['care'], *groups['ta-f'], 'karada']},
                p.pattern(
                    'ta-hou-ga-ii',
                    'Pakai Vたほうがいいです untuk memberi saran yang baik: くすりをのんだほうがいいです (sebaiknya minum obat).',
                    'Use Vたほうがいいです to give positive advice: くすりをのんだほうがいいです (you had better take medicine).',
                    KUSURI_HOU,
                    YASUNDA_HOU,
                ),
                {'carrier': '病'},
                {'carrier': '院'},
                {'carrier': '薬'},
            ],
            [
                understand('s1-listen-kusuri', 'listen', [KUSURI_HOU], [YASUNDA_HOU], [BYOUIN_HOU]),
                understand('s1-read-hoken', 'read', [KURINIKKU_HOU], [KOOTO_HOU], [SHINSATSU_HOU]),
                understand('s1-read-atata', 'read', [ATATAKAKU_HOU], [KASA_HOU], [KUSURI_HOU]),
                p.carrier_q('s1-carrier-byouin', 'hospital', ['hospital', 'kurinikku', 'shinsatsu']),
                p.carrier_q('s1-carrier-kusuri', 'kusuri', ['kusuri', 'hokenshou', 'isha']),
                p.write(
                    's1-write-kusuri',
                    'ta-hou-ga-ii',
                    '{kusuri}を{nonda}ほうがいいです',
                    'Beri saran kepada temanmu: sebaiknya minum obat.',
                    'Advise your friend to take medicine.',
                ),
                p.write(
                    's1-write-byouin',
                    'ta-hou-ga-ii',
                    '{hospital}へ{itta-v}ほうがいいです',
                    'Beri saran: sebaiknya pergi ke rumah sakit.',
                    'Advise them to go to the hospital.',
                ),
                match('s1-match-clinic', groups['clinic']),
                match('s1-match-care', groups['care']),
                match('s1-match-ta', groups['ta-f']),
            ],
        ),
        step(
            'two',
            'Sebaiknya jangan...',
            'Better not...',
            [
                {'words': ['netsu', 'kaze-cold', 'seki', 'taionkei', *groups['symptoms'], *groups['nai-f'], 'hareru-v']},
                p.pattern(
                    'nai-hou-ga-ii',
                    'Pakai Vないほうがいいです untuk larangan halus: むりしないほうがいいです (sebaiknya jangan memaksakan diri).',
                    'Use Vないほうがいいです for gentle advice not to do something: むりしないほうがいいです.',
                    MURI_HOU,
                    DEKAKENAI_HOU,
                ),
                {'carrier': '体'},
                {'carrier': '熱'},
                {'carrier': '晴'},
            ],
            [
                understand('s2-listen-muri', 'listen', [MURI_HOU], [DEKAKENAI_HOU], [COFFEE_NAI]),
                understand('s2-read-kurashiki', 'read', [KURASHIKI_NAI], [SEKI_NAI], [GUAI_NAI]),
                p.carrier_q('s2-carrier-karada', 'karada', ['karada', 'netsu', 'seki']),
                p.carrier_q('s2-carrier-netsu', 'netsu', ['netsu', 'kaze-cold', 'karada']),
                p.carrier_q('s2-carrier-hareru', 'hareru-v', ['hareru-v', 'naoru-v', 'kaze-cold']),
                p.write(
                    's2-write-dekakenai',
                    'nai-hou-ga-ii',
                    '{today}は{dekakenai}ほうがいいです',
                    'Beri saran: hari ini sebaiknya jangan keluar rumah.',
                    "Advise them not to go out today.",
                ),
                p.write(
                    's2-write-muri',
                    'nai-hou-ga-ii',
                    '{netsu}が{aru-masu}から、{murishinai}ほうがいいです',
                    'Bilang karena demam, sebaiknya jangan memaksakan diri.',
                    "Say that since they have a fever, they'd better not overdo it.",
                ),
                match('s2-match-body', groups['body']),
                match('s2-match-symptoms', groups['symptoms']),
                match('s2-match-nai', groups['nai-f']),
            ],
        ),
        step(
            'three',
            'Mungkin & sepertinya',
            'Maybe & probably',
            [
                {'words': ['chuushi', 'enki', 'furu-v', *groups['guess']]},
                p.pattern(
                    'deshou-kamo',
                    '〜でしょう untuk dugaan cukup yakin (たぶん・きっと); 〜かもしれません untuk kemungkinan (もしかしたら).',
                    '〜でしょう for a confident guess (たぶん・きっと); 〜かもしれません for a possibility (もしかしたら).',
                    ASHITA_HARERU,
                    AME_KAMO,
                ),
            ],
            [
                understand('s3-listen-hareru', 'listen', [ASHITA_HARERU], [KITTO_NAORU], [AME_KAMO]),
                understand('s3-read-enki', 'read', [ENKI_KAMO], [CHUUSHI_KAMO], [TASHIKANI_SOU]),
                p.write(
                    's3-write-hareru',
                    'deshou-kamo',
                    '{tomorrow}は{tabun}{hareru-v}でしょう',
                    'Tebak cuaca: besok kemungkinan besar akan cerah.',
                    'Guess the weather: tomorrow it will probably clear up.',
                ),
                p.write(
                    's3-write-ame',
                    'deshou-kamo',
                    '{moshikashitara}{rain}が{furu-v}かもしれません',
                    'Bilang jangan-jangan nanti turun hujan.',
                    'Say it might rain by any chance.',
                ),
                match('s3-match-weather', groups['weather-p']),
                match('s3-match-guess', groups['guess']),
            ],
        ),
        step(
            'four',
            'Di klinik dekat stasiun',
            'At a clinic near the station',
            [],
            [
                understand('s4-listen-clinic1', 'listen', [MURI_HOU, TASHIKANI_SOU], [KUSURI_HOU, KITTO_NAORU], [KURASHIKI_NAI, ENKI_KAMO]),
                understand('s4-read-clinic2', 'read', [ISHA_TAION, YASUNDA_HOU], [GUAI_NAI, DEKAKENAI_HOU], [AME_KAMO, KASA_HOU]),
                p.write(
                    's4-write-tashikani',
                    'deshou-kamo',
                    '{tashikani}、{yukkuri}{yasunda}ほうがいいです',
                    'Setujui saran dokter: betul juga, sebaiknya istirahat pelan-pelan.',
                    "Agree with the doctor: indeed, I'd better rest comfortably.",
                ),
                p.write(
                    's4-write-enki',
                    'deshou-kamo',
                    '{travel}は{enki}かもしれません',
                    'Bilang perjalanannya mungkin ditunda.',
                    'Say the trip might be postponed.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Klinik Okayama',
            'Okayama clinic challenge',
            [],
            [
                p.write(
                    'palm-ta-hou',
                    'ta-hou-ga-ii',
                    '{today}は{yukkuri}{yasunda}ほうがいいです',
                    'Beri saran: hari ini sebaiknya beristirahat pelan-pelan.',
                    "Advise: today you'd better rest well.",
                ),
                p.write(
                    'palm-nai-hou',
                    'nai-hou-ga-ii',
                    '{kaze-cold}だから、{kurashiki}へ{ikanai}ほうがいいです',
                    'Beri saran: karena masuk angin, sebaiknya jangan pergi ke Kurashiki.',
                    "Advise: since you have a cold, you'd better not go to Kurashiki.",
                ),
                p.write(
                    'palm-kamo',
                    'deshou-kamo',
                    '{rain}だから、{chuushi}かもしれません',
                    'Bilang karena hujan, mungkin dibatalkan.',
                    'Say because of the rain, it might be canceled.',
                ),
                understand('palm-listen', 'listen', [KURASHIKI_NAI, TASHIKANI_SOU], [AME_KAMO, KASA_HOU], [MURI_HOU, KITTO_NAORU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ta-hou',
                    'ta-hou-ga-ii',
                    '{hokenshou}を{motta}ほうがいいです',
                    'Beri saran: sebaiknya membawa kartu asuransi.',
                    "Advise: you'd better bring your health insurance card.",
                ),
                p.write(
                    'rev-nai-hou',
                    'nai-hou-ga-ii',
                    '{onaka-itai}から、{coffee}は{nomanai}ほうがいいです',
                    'Beri saran: karena sakit perut, sebaiknya jangan minum kopi.',
                    "Advise: since your stomach hurts, you'd better not drink coffee.",
                ),
                p.write(
                    'rev-kamo',
                    'deshou-kamo',
                    '{kusuri}を{nonda}ら、{kitto}{naoru-v}でしょう',
                    'Tenangkan temanmu: kalau minum obat, pasti akan sembuh.',
                    "Reassure your friend: if you take medicine, you'll surely recover.",
                ),
                understand('rev-listen', 'listen', [AME_KAMO, KASA_HOU], [MURI_HOU, TASHIKANI_SOU], [KURASHIKI_NAI, ENKI_KAMO]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw42():
    return _build()


PAW42 = build_paw42()
