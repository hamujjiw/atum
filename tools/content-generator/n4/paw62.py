"""Paw 62 (Kota 4 Kobe · Tahap 5 · Balai Warga & Sebab Akibat): Berkat, Gara-gara & Hampir (〜おかげで / 〜せいで / 〜ところだった).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-62 ← k4-u10):
- 3 pola tata bahasa: `okagede`, `seide`, `tokoro-datta`.
- 6 kanji baru slot 10 Kobe (`kanji_kobe.py`): 事 (事故), 故 (事故), 合 (間に合う), 転 (自転車), 自 (自転車), 走 (走る).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `maniau-v`, `bicycle`, `run-v`, `train`, `shinkansen`, `station`, `bus`, `rain`, `umbrella`, `friend`, `chikoku`, `tasukeru-v`, `road`, `okureru-v`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-62 ---
        kobe_word('jiko', 'じこ', 'kecelakaan', 'accident', '事故'),
        kobe_word('juutai', 'じゅうたい', 'kemacetan lalu lintas', 'traffic jam', '渋滞'),
        kobe_word('oudanhodou', 'おうだんほどう', 'zebra cross, penyeberangan', 'crosswalk', '横断歩道'),
        kobe_word('noriokureru-v', 'のりおくれる', 'ketinggalan kereta/bus', 'to miss a train/bus', '乗り遅れる'),
        kobe_word('butsukaru-v', 'ぶつかる', 'menabrak, bertabrakan', 'to bump into, to collide'),
        kobe_word('suberu-v', 'すべる', 'terpeleset, licin', 'to slip, to slide', '滑る'),
        kobe_word('abunaku', 'あぶなく', 'hampir saja, nyaris', 'nearly, almost (narrowly)', '危なく'),
        kobe_word('girigiri', 'ぎりぎり', 'mepet, nyaris pas', 'just barely, at the last moment'),
        kobe_word('nebou', 'ねぼう', 'bangun kesiangan', 'oversleeping', '寝坊'),
        kobe_word('tasukatta', 'たすかった', 'untunglah, tertolong', 'what a relief, that saved me', '助かった'),
        kobe_word('hotto', 'ほっと', 'merasa lega', 'with relief'),
        kobe_word('mousukoshide', 'もうすこしで', 'sedikit lagi, hampir saja', 'almost, nearly', 'もう少しで'),
        kobe_word('sannomiya', 'さんのみや', 'Sannomiya (pusat Kobe)', 'Sannomiya', '三宮'),
        kobe_word('shinkobe', 'しんこうべ', 'Stasiun Shin-Kobe', 'Shin-Kobe Station', '新神戸'),
        kobe_word('unten-kobe', 'うんてん', 'mengemudi, menyetir', 'driving', '運転'),
        # --- Kata bentukan untuk pola おかげで / せいで / ところだった ---
        form('maniaimashita', 'まにあいました', 'sempat, tepat waktu (lampau sopan)', 'made it in time (polite)', '間に合いました'),
        form('okuremashita-kobe', 'おくれました', 'terlambat (lampau sopan)', 'was delayed/late (polite)', '遅れました'),
        form('chikokushimashita', 'ちこくしました', 'datang terlambat (lampau sopan)', 'was late (polite)', '遅刻しました'),
        form('hashirimashita', 'はしりました', 'berlari (lampau sopan)', 'ran (polite)', '走りました'),
        form('korobu-v', 'ころぶ', 'terjatuh, tersandung', 'to fall down, to trip', '転ぶ'),
        form('nuremasendeshita', 'ぬれませんでした', 'tidak kehujanan/basah (sopan)', 'did not get wet (polite)', '濡れませんでした'),
        form('tasuketekureta', 'たすけてくれた', 'menolong saya (bentuk -ta)', 'helped me (-ta)', '助けてくれた'),
        form('neboushita', 'ねぼうした', 'bangun kesiangan (bentuk -ta)', 'overslept (-ta)', '寝坊した'),
        form('hottoshimashita', 'ほっとしました', 'merasa lega (lampau sopan)', 'felt relieved (polite)'),
        form('ugoiteimasen', 'うごいていません', 'tidak bergerak/berjalan (kereta)', 'is not running/moving', '動いていません'),
        form('kashitekureta', 'かしてくれた', 'meminjamkan kepada saya (-ta)', 'lent me (-ta)', '貸してくれた'),
        form('subetta', 'すべった', 'terpeleset (bentuk -ta)', 'slipped (-ta)', '滑った'),
    ]

    p = KobePaw(
        62,
        text('Berkat, gara-gara & hampir', 'Thanks to, because of & almost'),
        words,
        [],
        {
            'okagede': {
                'title': '(biasa/Nの)おかげで',
                'reason': text(
                    'Pakai おかげで untuk menyebut sebab yang membawa hasil baik atau rasa syukur ("berkat ~").',
                    'Use おかげで to state a cause that led to a good outcome or gratitude ("thanks to ~").',
                ),
            },
            'seide': {
                'title': '(biasa/Nの)せいで・せいだ',
                'reason': text(
                    'Pakai せいで untuk menyebut sebab yang membawa hasil buruk, gangguan, atau keluhan ("gara-gara ~").',
                    'Use せいで to state a cause that led to a bad outcome, trouble, or complaint ("because of / due to the fault of ~").',
                ),
            },
            'tokoro-datta': {
                'title': 'もう少しでV(kamus)ところでした',
                'reason': text(
                    'Pakai もう少しで (atau 危なく) + V(kamus)ところでした untuk kejadian buruk yang nyaris menimpa tetapi untungnya tidak jadi terjadi.',
                    'Use もう少しで (or 危なく) + V(dict)ところでした for a bad event that nearly happened but was narrowly avoided.',
                ),
            },
        },
        prev='paw-61',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('事', 'jiko', 'じ'),
        p.make_carrier('故', 'jiko', 'こ'),
        p.make_carrier('合', 'maniau-v', 'あ'),
        p.make_carrier('転', 'bicycle', 'てん'),
        p.make_carrier('自', 'bicycle', 'じ'),
        p.make_carrier('走', 'run-v', 'はし'),
    ]

    # --- Langkah 1: okagede & seide (berkat vs gara-gara) ---
    TOMODACHI_OKAGE = L('{friend}のおかげで、{shinkansen}に{maniaimashita}',
                        'Berkat teman, saya sempat naik Shinkansen tepat waktu.',
                        'Thanks to my friend, I made it in time for the Shinkansen.', 'okagede')
    KASA_OKAGE = L('{umbrella}を{kashitekureta}おかげで、{nuremasendeshita}',
                   'Berkat dipinjami payung, saya tidak kehujanan.',
                   'Thanks to lending me an umbrella, I did not get wet.', 'okagede')
    TASUKE_OKAGE = L('{friend}が{tasuketekureta}おかげで、{girigiri}{maniaimashita}',
                     'Berkat teman yang menolong, saya sempat tepat waktu meski mepet.',
                     'Thanks to my friend helping me, I barely made it in time.', 'okagede')
    AME_SEIDE = L('{rain}のせいで、{train}が{okuremashita-kobe}',
                  'Gara-gara hujan, keretanya terlambat.',
                  'Because of the rain, the train was delayed.', 'seide')
    JIKO_SEIDE = L('{jiko}と{juutai}のせいで、{bus}が{okuremashita-kobe}',
                   'Gara-gara kecelakaan dan kemacetan, busnya terlambat.',
                   'Because of the accident and traffic jam, the bus was delayed.', 'seide')
    NEBOU_SEIDE = L('{neboushita}せいで、{chikokushimashita}',
                    'Gara-gara bangun kesiangan, saya datang terlambat.',
                    'Because I overslept, I arrived late.', 'seide')

    # --- Langkah 2: tokoro-datta (hampir saja terjadi) ---
    NORIOKURERU_TOKORO = L('{mousukoshide}{shinkansen}に{noriokureru-v}ところでした',
                           'Sedikit lagi saya hampir ketinggalan Shinkansen.',
                           'I almost missed the Shinkansen.', 'tokoro-datta')
    KOROBU_TOKORO = L('{oudanhodou}で{subetta}とき、{abunaku}{korobu-v}ところでした',
                      'Saat terpeleset di zebra cross, saya nyaris terjatuh.',
                      'When I slipped at the crosswalk, I nearly fell down.', 'tokoro-datta')
    BUTSUKARU_TOKORO = L('{mousukoshide}{bicycle}に{butsukaru-v}ところでした',
                         'Sedikit lagi saya hampir tertabrak sepeda.',
                         'I almost bumped into a bicycle.', 'tokoro-datta')
    OTOSU_TOKORO = L('{station}へ{hashirimashita}、{abunaku}{kagi}を{otosu-v}ところでした',
                     'Saya berlari ke stasiun dan nyaris menjatuhkan kunci.',
                     'I ran to the station and nearly dropped my keys.', 'tokoro-datta')
    JIKO_UGOKU = L('{unten-kobe}の{jiko}のために、{sannomiya}の{train}が{ugoiteimasen}',
                   'Karena kecelakaan lalu lintas, kereta di Sannomiya sedang tidak berjalan.',
                   'Due to a driving accident, the trains at Sannomiya are not running.', 'seide')
    MANIAU_RUN = L('{shinkobe}まで{run-v}と、{maniau-v}はずです',
                   'Kalau berlari sampai Shin-Kobe, seharusnya masih sempat.',
                   'If we run to Shin-Kobe, we should make it in time.', 'okagede')

    # --- Langkah 3: Kontras sebab-akibat G9 (おかげで positif vs せいで negatif vs ので netral) ---
    CONTRAST_OKAGE = L('{bicycle}のおかげで、{sannomiya}に{girigiri}{maniaimashita}',
                       'Berkat sepeda, saya sempat tiba di Sannomiya mepet waktu (sebab positif).',
                       'Thanks to the bicycle, I barely made it to Sannomiya in time (positive cause).', 'okagede')
    CONTRAST_SEIDE = L('{juutai}のせいで、{sannomiya}に{chikokushimashita}',
                       'Gara-gara macet, saya datang terlambat ke Sannomiya (sebab negatif).',
                       'Because of the traffic jam, I arrived late to Sannomiya (negative cause).', 'seide')
    CONTRAST_NODE = L('{rain}で{road}が{suberu-v}ので、きをつけて{walk-v}ます',
                      'Karena jalanan licin akibat hujan, saya berjalan dengan hati-hati (sebab netral).',
                      'Since the road is slippery from rain, I walk carefully (neutral cause).', 'seide')
    CONTRAST_TOKORO = L('{mousukoshide}{noriokureru-v}ところでした、{hottoshimashita}',
                        'Hampir saja ketinggalan kereta, saya merasa lega sekali.',
                        'I almost missed the train; I felt so relieved.', 'tokoro-datta')

    # --- Langkah 4: Mengejar Shinkansen di Stasiun Sannomiya & Shin-Kobe ---
    STATION_CHAT_1 = L('{neboushita}せいで、{mousukoshide}{shinkobe}の{shinkansen}に{noriokureru-v}ところでした',
                       'Gara-gara kesiangan, saya hampir saja ketinggalan Shinkansen di Shin-Kobe.',
                       'Because I overslept, I almost missed the Shinkansen at Shin-Kobe.', 'tokoro-datta')
    STATION_CHAT_2 = L('{friend}が{tasuketekureta}おかげで、{girigiri}{maniaimashita}',
                       'Berkat bantuan teman, saya sempat tepat waktu mepet sekali.',
                       'Thanks to my friend helping me, I barely made it in time.', 'okagede')
    STATION_CHAT_3 = L('{tasukatta}、{hottoshimashita}、{abunaku}{korobu-v}ところでした',
                       'Untunglah, saya lega sekali; tadi nyaris terjatuh juga.',
                       'What a relief, I feel so relieved; I nearly fell down too.', 'tokoro-datta')

    groups = {
        'traffic': ['jiko', 'juutai', 'oudanhodou', 'sannomiya', 'shinkobe'],
        'mishap': ['noriokureru-v', 'butsukaru-v', 'suberu-v', 'nebou', 'unten-kobe'],
        'relief': ['abunaku', 'girigiri', 'tasukatta', 'hotto', 'mousukoshide'],
        'forms-a': ['maniaimashita', 'okuremashita-kobe', 'chikokushimashita', 'hashirimashita', 'korobu-v', 'nuremasendeshita'],
        'forms-b': ['tasuketekureta', 'neboushita', 'hottoshimashita', 'ugoiteimasen', 'kashitekureta', 'subetta'],
    }

    steps = [
        step(
            'one',
            'Berkat & gara-gara',
            'Thanks to & because of',
            [
                {'words': [*groups['traffic'], 'nebou', 'girigiri', 'maniaimashita', 'okuremashita-kobe', 'chikokushimashita', 'nuremasendeshita', 'tasuketekureta', 'neboushita', 'kashitekureta', 'ugoiteimasen']},
                p.pattern(
                    'okagede',
                    'Pakai (biasa/Nの)おかげで untuk sebab yang menghasilkan akibat baik atau rasa syukur ("berkat ~"): ともだちのおかげで、しんかんせんにまにあいました.',
                    'Use (plain/Nの)おかげで for a cause with a positive result ("thanks to ~"): ともだちのおかげで、しんかんせんにまにあいました.',
                    TOMODACHI_OKAGE,
                    KASA_OKAGE,
                ),
                p.pattern(
                    'seide',
                    'Pakai (biasa/Nの)せいで untuk sebab yang menimbulkan akibat buruk atau keluhan ("gara-gara ~"): あめのせいで、でんしゃがおくれました.',
                    'Use (plain/Nの)せいで for a cause with a negative result ("because of ~"): あめのせいで、でんしゃがおくれました.',
                    AME_SEIDE,
                    JIKO_SEIDE,
                ),
                {'carrier': '事'},
                {'carrier': '故'},
                {'carrier': '合'},
            ],
            [
                understand('s1-listen-okage', 'listen', [TOMODACHI_OKAGE], [KASA_OKAGE], [TASUKE_OKAGE]),
                understand('s1-read-seide', 'read', [AME_SEIDE], [JIKO_SEIDE], [NEBOU_SEIDE]),
                p.carrier_q('s1-carrier-jiko', 'jiko', ['jiko', 'juutai', 'nebou']),
                p.carrier_q('s1-carrier-maniau', 'maniau-v', ['maniau-v', 'okureru-v', 'tasukeru-v']),
                p.write(
                    's1-write-okage',
                    'okagede',
                    '{friend}のおかげで、{shinkansen}に{maniaimashita}',
                    'Katakan bahwa berkat teman kamu sempat naik Shinkansen tepat waktu.',
                    'Say that thanks to your friend you made it in time for the Shinkansen.',
                ),
                p.write(
                    's1-write-seide',
                    'seide',
                    '{rain}のせいで、{train}が{okuremashita-kobe}',
                    'Katakan bahwa gara-gara hujan keretanya terlambat.',
                    'Say that because of the rain the train was delayed.',
                ),
                match('s1-match-traffic', groups['traffic']),
            ],
        ),
        step(
            'two',
            'Hampir saja ketinggalan kereta!',
            'Almost missed the train!',
            [
                {'words': ['noriokureru-v', 'butsukaru-v', 'suberu-v', 'unten-kobe', 'abunaku', 'tasukatta', 'hotto', 'mousukoshide', 'hashirimashita', 'korobu-v', 'hottoshimashita', 'subetta']},
                p.pattern(
                    'tokoro-datta',
                    'Pakai もうすこしで (atau あぶなく) + V(kamus)ところでした untuk kejadian buruk yang hampir terjadi tetapi untungnya selamat: もうすこしでしんかんせんにのりおくれるところでした.',
                    'Use もうすこしで (or あぶなく) + V(dict)ところでした for a close call that was narrowly avoided: もうすこしでしんかんせんにのりおくれるところでした.',
                    NORIOKURERU_TOKORO,
                    BUTSUKARU_TOKORO,
                ),
                {'carrier': '転'},
                {'carrier': '自'},
                {'carrier': '走'},
            ],
            [
                understand('s2-listen-tokoro', 'listen', [NORIOKURERU_TOKORO], [BUTSUKARU_TOKORO], [KOROBU_TOKORO]),
                understand('s2-read-otosu', 'read', [OTOSU_TOKORO], [JIKO_UGOKU], [MANIAU_RUN]),
                p.carrier_q('s2-carrier-bicycle', 'bicycle', ['bicycle', 'train', 'bus']),
                p.carrier_q('s2-carrier-run', 'run-v', ['run-v', 'suberu-v', 'butsukaru-v']),
                p.write(
                    's2-write-tokoro',
                    'tokoro-datta',
                    '{mousukoshide}{shinkansen}に{noriokureru-v}ところでした',
                    'Katakan bahwa sedikit lagi kamu hampir ketinggalan Shinkansen.',
                    'Say that you almost missed the Shinkansen.',
                ),
                p.write(
                    's2-write-butsukaru',
                    'tokoro-datta',
                    '{mousukoshide}{bicycle}に{butsukaru-v}ところでした',
                    'Katakan bahwa sedikit lagi kamu hampir tertabrak sepeda.',
                    'Say that you almost bumped into a bicycle.',
                ),
                match('s2-match-mishap', groups['mishap']),
                match('s2-match-relief', groups['relief']),
            ],
        ),
        step(
            'three',
            'Kontras おかげで vs せいで vs ので',
            'Contrast: thanks to vs fault of vs neutral reason',
            [],
            [
                # Kontras eksplisit G9: おかげで (positif) vs せいで (negatif) vs ので (netral)
                understand('s3-read-contrast-okage', 'read', [CONTRAST_OKAGE], [CONTRAST_SEIDE], [CONTRAST_NODE]),
                understand('s3-listen-contrast-seide', 'listen', [CONTRAST_SEIDE], [CONTRAST_OKAGE], [JIKO_SEIDE]),
                understand('s3-read-contrast-tokoro', 'read', [CONTRAST_TOKORO], [NORIOKURERU_TOKORO], [KOROBU_TOKORO]),
                p.write(
                    's3-write-contrast-okage',
                    'okagede',
                    '{bicycle}のおかげで、{sannomiya}に{girigiri}{maniaimashita}',
                    'Katakan dengan ungkapan sebab positif bahwa berkat sepeda kamu sempat tiba di Sannomiya mepet waktu.',
                    'Say using the positive-cause pattern that thanks to the bicycle you barely made it to Sannomiya in time.',
                ),
                p.write(
                    's3-write-contrast-seide',
                    'seide',
                    '{juutai}のせいで、{sannomiya}に{chikokushimashita}',
                    'Katakan dengan ungkapan sebab negatif bahwa gara-gara macet kamu terlambat ke Sannomiya.',
                    'Say using the negative-cause pattern that because of the traffic jam you were late to Sannomiya.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Mengejar kereta di Stasiun Shin-Kobe',
            'Catching the train at Shin-Kobe Station',
            [],
            [
                understand('s4-listen-station', 'listen', [STATION_CHAT_1, STATION_CHAT_2], [NEBOU_SEIDE, TASUKE_OKAGE], [AME_SEIDE, KASA_OKAGE]),
                understand('s4-read-station3', 'read', [STATION_CHAT_3], [CONTRAST_TOKORO], [OTOSU_TOKORO]),
                p.write(
                    's4-write-station1',
                    'tokoro-datta',
                    '{neboushita}せいで、{mousukoshide}{shinkobe}の{shinkansen}に{noriokureru-v}ところでした',
                    'Ceritakan bahwa gara-gara kesiangan kamu hampir saja ketinggalan Shinkansen di Shin-Kobe.',
                    'Tell your friend that because you overslept you almost missed the Shinkansen at Shin-Kobe.',
                ),
                p.write(
                    's4-write-station3',
                    'tokoro-datta',
                    '{tasukatta}、{hottoshimashita}、{abunaku}{korobu-v}ところでした',
                    'Ucapkan untunglah dan lega sekali, serta katakan tadi nyaris terjatuh juga.',
                    'Say what a relief and that you feel relieved, adding you nearly fell down too.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan sebab & kejadian nyaris',
            'Causes & near-misses challenge',
            [],
            [
                p.write(
                    'palm-okage',
                    'okagede',
                    '{umbrella}を{kashitekureta}おかげで、{nuremasendeshita}',
                    'Katakan bahwa berkat dipinjami payung kamu tidak kehujanan.',
                    'Say that thanks to lending you an umbrella you did not get wet.',
                ),
                p.write(
                    'palm-seide',
                    'seide',
                    '{jiko}と{juutai}のせいで、{bus}が{okuremashita-kobe}',
                    'Katakan bahwa gara-gara kecelakaan dan kemacetan busnya terlambat.',
                    'Say that because of the accident and traffic jam the bus was delayed.',
                ),
                p.write(
                    'palm-tokoro',
                    'tokoro-datta',
                    '{oudanhodou}で{subetta}とき、{abunaku}{korobu-v}ところでした',
                    'Katakan bahwa saat terpeleset di zebra cross kamu nyaris terjatuh.',
                    'Say that when you slipped at the crosswalk you nearly fell down.',
                ),
                understand('palm-listen', 'listen', [STATION_CHAT_1, STATION_CHAT_3], [TOMODACHI_OKAGE, JIKO_SEIDE], [CONTRAST_OKAGE, BUTSUKARU_TOKORO]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-okage',
                    'okagede',
                    '{friend}のおかげで、{shinkansen}に{maniaimashita}',
                    'Katakan bahwa berkat teman kamu sempat naik Shinkansen tepat waktu.',
                    'Say that thanks to your friend you made it in time for the Shinkansen.',
                ),
                p.write(
                    'rev-seide',
                    'seide',
                    '{neboushita}せいで、{chikokushimashita}',
                    'Katakan bahwa gara-gara bangun kesiangan kamu datang terlambat.',
                    'Say that because you overslept you arrived late.',
                ),
                p.write(
                    'rev-tokoro',
                    'tokoro-datta',
                    '{mousukoshide}{shinkansen}に{noriokureru-v}ところでした',
                    'Katakan bahwa sedikit lagi kamu hampir ketinggalan Shinkansen.',
                    'Say that you almost missed the Shinkansen.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_SEIDE, STATION_CHAT_2], [CONTRAST_OKAGE, CONTRAST_TOKORO], [AME_SEIDE, OTOSU_TOKORO]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw62():
    return _build()


if __name__ == '__main__':
    PAW62 = build_paw62()
    print(PAW62['id'], len(PAW62['words']), [c['char'] for c in PAW62['carriers']])
