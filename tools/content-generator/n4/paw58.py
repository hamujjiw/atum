"""Paw 58 (Kota 4 Kobe · Tahap 3 · Sakit & Sehat): Di Klinik Kobe (〜ことがある frekuensi / 〜てばかりいる / 〜ずに・〜ないで).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-58 ← k4-u6):
- 3 pola tata bahasa: `koto-ga-aru-freq`, `te-bakari-iru`, `zuni-naide`.
- 6 kanji baru slot 6 Kobe (`kanji_kobe.py`): 医 (医者), 者 (医者), 痛 (痛い), 悪 (悪い), 元 (元気), 心 (心).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `isha`, `itai-a`, `bad`, `healthy`, `sometimes`, `seki`, `kusuri`, `kaze-cold`, `kurinikku`, `shinsatsu`, `atama`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-58 ---
        kobe_word('guai', 'ぐあい', 'kondisi badan', 'physical condition', '具合'),
        kobe_word('hanamizu', 'はなみず', 'ingus, pilek', 'runny nose', '鼻水'),
        kobe_word('zutsuu', 'ずつう', 'sakit kepala', 'headache', '頭痛'),
        kobe_word('hakike', 'はきけ', 'mual', 'nausea', '吐き気'),
        kobe_word('memai', 'めまい', 'pusing berkunang-kunang', 'dizziness', '眩暈'),
        kobe_word('shohousen', 'しょほうせん', 'resep dokter', 'medical prescription', '処方箋'),
        kobe_word('masuku', 'マスク', 'masker', 'face mask'),
        kobe_word('chuusha', 'ちゅうしゃ', 'suntikan', 'injection, shot', '注射'),
        kobe_word('hotondo', 'ほとんど', 'hampir seluruhnya, jarang sekali (+negatif)', 'almost all, hardly'),
        kobe_word('tamani', 'たまに', 'sesekali', 'occasionally'),
        kobe_word('odaijini', 'おだいじに', 'semoga lekas sembuh', 'take care, get well soon', 'お大事に'),
        kobe_word('kokoro', 'こころ', 'hati, perasaan', 'heart, mind', '心'),
        kobe_word('okayu', 'おかゆ', 'bubur nasi', 'rice porridge', 'お粥'),
        kobe_word('asagohan', 'あさごはん', 'sarapan pagi', 'breakfast', '朝ご飯'),
        kobe_word('shinpai-kobe', 'あんしん', 'lega, tenang hati', 'relief, peace of mind', '安心'),
        # --- Kata bentukan untuk pola ことがある / てばかりいる / ずに・ないで ---
        form('deru-kobe', 'でる', 'keluar, muncul (gejala)', 'appear, come out (symptom)', '出る'),
        form('suru-freq', 'する', 'terasa (mual/pusing)', 'feel (nausea/dizziness)'),
        form('nemurenai', 'ねむれない', 'tidak bisa tidur', 'cannot sleep', '眠れない'),
        form('nete-bakari', 'ねて', 'tidur (bentuk -te)', 'sleeping (-te)', '寝て'),
        form('nonde-bakari', 'のんで', 'minum (bentuk -te)', 'drinking (-te)', '飲んで'),
        form('asobite-kobe', 'みて', 'menonton (bentuk -te)', 'watching (-te)', '見て'),
        form('tabeta-kobe', 'たべた', 'makan (lampau -ta)', 'ate (-ta)', '食べた'),
        form('tabezu', 'たべず', 'tanpa makan (bentuk -zu)', 'without eating (-zu)', '食べず'),
        form('tabenaide', 'たべないで', 'tanpa makan (percakapan -naide)', 'without eating (-naide)', '食べないで'),
        form('nomazu', 'のまず', 'tanpa minum (bentuk -zu)', 'without drinking (-zu)', '飲まず'),
        form('sezu', 'せず', 'tanpa melakukan (bentuk -zu)', 'without doing (-zu)'),
        form('shinaide', 'しないで', 'tanpa melakukan (percakapan -naide)', 'without doing (-naide)'),
        form('moraimashita', 'もらいました', 'menerima (sopan lampau)', 'received (polite)'),
    ]

    p = KobePaw(
        58,
        text('Di klinik Kobe', 'At the Kobe clinic'),
        words,
        [],
        {
            'koto-ga-aru-freq': {
                'title': 'V(kamus/ない)ことがあります',
                'reason': text(
                    'Pakai bentuk kamus atau ない + ことがあります untuk menyatakan sesuatu yang kadang-kadang atau sesekali terjadi (bedakan dengan bentuk た + ことがある = pernah).',
                    'Use dictionary or ない form + ことがあります to say something happens occasionally (contrast with た + ことがある = have experienced).',
                ),
            },
            'te-bakari-iru': {
                'title': 'Vてばかりいます・Nばかり',
                'reason': text(
                    'Pakai Vてばかりいます (atau Nばかり) untuk kebiasaan yang dilakukan terus-terusan atau melulu (bedakan dengan Vたばかり = baru saja selesai).',
                    'Use Vてばかりいます (or Nばかり) for doing nothing but one thing repeatedly (contrast with Vたばかり = just finished).',
                ),
            },
            'zuni-naide': {
                'title': 'Vずに・Vないで',
                'reason': text(
                    'Pakai Vずに (lebih rapi/tulis; する → せずに) atau Vないで (percakapan sehari-hari) untuk menyatakan melakukan tindakan utama tanpa melakukan hal lain terlebih dahulu.',
                    'Use Vずに (neater/written; する → せずに) or Vないで (everyday speech) to say you did the main action without doing something else first.',
                ),
            },
        },
        prev='paw-57',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('医', 'isha', 'い'),
        p.make_carrier('者', 'isha', 'しゃ'),
        p.make_carrier('痛', 'itai-a', 'いた'),
        p.make_carrier('悪', 'bad', 'わる'),
        p.make_carrier('元', 'healthy', 'げん'),
        p.make_carrier('心', 'kokoro', 'こころ'),
    ]

    # --- Langkah 1: koto-ga-aru-freq (gejala yang kadang-kadang muncul di klinik) ---
    SEKI_FREQ = L('{night}に{seki}と{hanamizu}が{deru-kobe}ことがあります',
                  'Di malam hari kadang-kadang keluar batuk dan pilek.',
                  'At night I occasionally get a cough and runny nose.', 'koto-ga-aru-freq')
    MEMAI_FREQ = L('{sometimes}{hakike}や{memai}が{suru-freq}ことがあります',
                   'Kadang-kadang terasa mual atau pusing berkunang-kunang.',
                   'Sometimes I feel nausea or dizziness.', 'koto-ga-aru-freq')
    NEMURENAI_FREQ = L('{zutsuu}で{nemurenai}ことがあります',
                       'Kadang-kadang saya tidak bisa tidur karena sakit kepala.',
                       'Sometimes I cannot sleep because of a headache.', 'koto-ga-aru-freq')
    TAMANI_FREQ = L('{tamani}{guai}が{bad}ことがあります',
                    'Sesekali kondisi badan terasa kurang enak.',
                    'Occasionally my physical condition feels bad.', 'koto-ga-aru-freq')
    ATAMA_FREQ = L('{morning-t}、{atama}が{itai-a}ことがあります',
                   'Di pagi hari kadang-kadang kepala saya sakit.',
                   'In the morning I sometimes have a headache.', 'koto-ga-aru-freq')
    HOTONDO_FREQ = L('{hotondo}{healthy}ですが、{tamani}{kaze-cold}をひくことがあります',
                     'Hampir selalu sehat, tetapi sesekali masuk angin.',
                     'I am almost always healthy, though I catch a cold occasionally.', 'koto-ga-aru-freq')

    # --- Langkah 2: te-bakari-iru & zuni-naide (melulu & tanpa melakukan sesuatu) ---
    NETE_BAKARI = L('{kaze-cold}のとき、{room}で{nete-bakari}ばかりいます',
                    'Saat masuk angin, saya terus-terusan tidur di kamar.',
                    'When I have a cold, I do nothing but sleep in my room.', 'te-bakari-iru')
    COFFEE_BAKARI = L('{cold}{coffee}を{nonde-bakari}ばかりいます',
                      'Saya melulu minum kopi dingin terus-terusan.',
                      'I keep drinking nothing but cold coffee.', 'te-bakari-iru')
    TV_BAKARI = L('{night}に{tv}を{asobite-kobe}ばかりいます',
                  'Di malam hari saya melulu menonton TV terus-terusan.',
                  'At night I do nothing but watch TV.', 'te-bakari-iru')
    ASAGOHAN_ZUNI = L('{asagohan}を{tabezu}に{kurinikku}へ{kimashita-n4}',
                      'Saya datang ke klinik tanpa sarapan pagi.',
                      'I came to the clinic without eating breakfast.', 'zuni-naide')
    CHUUSHA_ZUNI = L('{chuusha}を{sezu}に{shohousen}を{moraimashita}',
                     'Saya menerima resep dokter tanpa disuntik.',
                     'I received a prescription without getting an injection.', 'zuni-naide')
    KUSURI_ZUNI = L('{kusuri}を{nomazu}に{nemashita-kobe}',
                    'Saya tidur tanpa meminum obat.',
                    'I went to sleep without taking medicine.', 'zuni-naide')
    MASUKU_NAIDE = L('{masuku}を{shinaide}でかけてはいけません',
                     'Jangan keluar tanpa memakai masker.',
                     'You must not go out without wearing a mask.', 'zuni-naide')

    # --- Langkah 3: Kontras krusial G9 (たばかり baru saja vs てばかりいる melulu; ずに rapi vs ないで percakapan) ---
    CONTRAST_TEBAKARI = L('{today}は{room}で{nete-bakari}ばかりいます',
                          'Hari ini saya melulu tidur terus-terusan di kamar.',
                          'Today I have been doing nothing but sleeping in my room.', 'te-bakari-iru')
    CONTRAST_TABAKARI = L('{sakki}{okayu}を{tabeta-kobe}{bakari}です',
                          'Saya baru saja selesai makan bubur tadi (baru saja, bukan melulu).',
                          'I just finished eating rice porridge a moment ago (just did, not repeatedly).', 'te-bakari-iru')
    CONTRAST_ZUNI = L('{asagohan}を{tabezu}に{shinsatsu}をうけました',
                      'Saya menjalani pemeriksaan tanpa sarapan (gaya rapi ずに).',
                      'I had a medical exam without eating breakfast (neater ずに).', 'zuni-naide')
    CONTRAST_NAIDE = L('{asagohan}を{tabenaide}{kurinikku}へきました',
                       'Saya datang ke klinik tanpa sarapan (gaya percakapan ないで).',
                       'I came to the clinic without eating breakfast (everyday ないで).', 'zuni-naide')

    # --- Langkah 4: Konsultasi dokter di klinik Kobe bersama Ace ---
    CLINIC_1 = L('{teacher}、{tamani}{zutsuu}と{memai}が{suru-freq}ことがあります',
                 'Dokter, sesekali saya merasakan sakit kepala dan pusing berkunang-kunang.',
                 'Doctor, I occasionally feel headaches and dizziness.', 'koto-ga-aru-freq')
    CLINIC_2 = L('{asagohan}を{tabezu}に{coffee}を{nonde-bakari}ばかりいます',
                 'Tanpa sarapan pagi, saya melulu minum kopi terus.',
                 'Without eating breakfast, I just keep drinking coffee.', 'zuni-naide')
    CLINIC_3 = L('{shohousen}をだします、{kokoro}も{shinpai-kobe}して{odaijini}',
                 'Saya berikan resep obatnya; tenangkan hati juga dan semoga lekas sembuh.',
                 'I will write a prescription; put your mind at ease and get well soon.', 'koto-ga-aru-freq')

    groups = {
        'symptom': ['guai', 'hanamizu', 'zutsuu', 'hakike', 'memai'],
        'clinic': ['shohousen', 'masuku', 'chuusha', 'odaijini', 'okayu'],
        'freq': ['hotondo', 'tamani', 'kokoro', 'asagohan', 'shinpai-kobe'],
        'forms-a': ['deru-kobe', 'suru-freq', 'nemurenai', 'nete-bakari', 'nonde-bakari', 'asobite-kobe'],
        'forms-b': ['tabeta-kobe', 'tabezu', 'tabenaide', 'nomazu', 'sezu', 'shinaide', 'moraimashita'],
    }

    steps = [
        step(
            'one',
            'Kadang-kadang batuk & pusing',
            'Occasional cough & dizziness',
            [
                {'words': [*groups['symptom'], 'hotondo', 'tamani', 'deru-kobe', 'suru-freq', 'nemurenai']},
                p.pattern(
                    'koto-ga-aru-freq',
                    'Pakai V(kamus/ない)ことがあります untuk hal yang kadang-kadang atau sesekali terjadi: よるにせきとはなみずがでることがあります (bedakan dengan Vたことがある = pernah).',
                    'Use V(dict/ない)ことがあります for things that happen occasionally: よるにせきとはなみずがでることがあります (unlike Vたことがある = have experienced).',
                    SEKI_FREQ,
                    MEMAI_FREQ,
                ),
                {'carrier': '医'},
                {'carrier': '者'},
                {'carrier': '痛'},
            ],
            [
                understand('s1-listen-seki', 'listen', [SEKI_FREQ], [MEMAI_FREQ], [NEMURENAI_FREQ]),
                understand('s1-read-tamani', 'read', [TAMANI_FREQ], [ATAMA_FREQ], [HOTONDO_FREQ]),
                p.carrier_q('s1-carrier-isha', 'isha', ['isha', 'zutsuu', 'hanamizu']),
                p.carrier_q('s1-carrier-itai', 'itai-a', ['itai-a', 'bad', 'healthy']),
                p.write(
                    's1-write-seki',
                    'koto-ga-aru-freq',
                    '{night}に{seki}と{hanamizu}が{deru-kobe}ことがあります',
                    'Jelaskan bahwa di malam hari kadang-kadang keluar batuk dan pilek.',
                    'Explain that at night you occasionally get a cough and runny nose.',
                ),
                p.write(
                    's1-write-zutsuu',
                    'koto-ga-aru-freq',
                    '{zutsuu}で{nemurenai}ことがあります',
                    'Jelaskan bahwa kadang-kadang kamu tidak bisa tidur karena sakit kepala.',
                    'Explain that sometimes you cannot sleep because of a headache.',
                ),
                match('s1-match-symptom', groups['symptom']),
            ],
        ),
        step(
            'two',
            'Terus-terusan & tanpa sarapan',
            'Non-stop habits & without doing',
            [
                {'words': [*groups['clinic'], 'kokoro', 'asagohan', 'shinpai-kobe', 'nete-bakari', 'nonde-bakari', 'asobite-kobe', *groups['forms-b']]},
                p.pattern(
                    'te-bakari-iru',
                    'Pakai Vてばかりいます untuk kebiasaan berlebihan yang dilakukan terus-terusan: かぜのとき、へやでねてばかりいます.',
                    'Use Vてばかりいます for doing one thing over and over to excess: かぜのとき、へやでねてばかりいます.',
                    NETE_BAKARI,
                    COFFEE_BAKARI,
                ),
                p.pattern(
                    'zuni-naide',
                    'Pakai Vずに (bentuk rapi; する → せずに) atau Vないで (percakapan) untuk "tanpa melakukan ~": あさごはんをたべずにくりにっくへきました.',
                    'Use Vずに (neater; する → せずに) or Vないで (everyday speech) for "without doing ~": あさごはんをたべずにくりにっくへきました.',
                    ASAGOHAN_ZUNI,
                    CHUUSHA_ZUNI,
                ),
                {'carrier': '悪'},
                {'carrier': '元'},
                {'carrier': '心'},
            ],
            [
                understand('s2-listen-bakari', 'listen', [NETE_BAKARI], [COFFEE_BAKARI], [TV_BAKARI]),
                understand('s2-read-zuni', 'read', [ASAGOHAN_ZUNI], [CHUUSHA_ZUNI], [KUSURI_ZUNI]),
                p.carrier_q('s2-carrier-warui', 'bad', ['bad', 'healthy', 'itai-a']),
                p.carrier_q('s2-carrier-genki', 'healthy', ['healthy', 'bad', 'kokoro']),
                p.carrier_q('s2-carrier-kokoro', 'kokoro', ['kokoro', 'guai', 'okayu']),
                p.write(
                    's2-write-bakari',
                    'te-bakari-iru',
                    '{cold}{coffee}を{nonde-bakari}ばかりいます',
                    'Katakan kamu melulu minum kopi dingin terus-terusan.',
                    'Say that you keep drinking nothing but cold coffee.',
                ),
                p.write(
                    's2-write-zuni',
                    'zuni-naide',
                    '{chuusha}を{sezu}に{shohousen}を{moraimashita}',
                    'Katakan kamu menerima resep dokter tanpa disuntik.',
                    'Say that you received a prescription without getting an injection.',
                ),
                match('s2-match-clinic', groups['clinic']),
                match('s2-match-freq', groups['freq']),
            ],
        ),
        step(
            'three',
            'Kontras たばかり vs てばかり & ずに vs ないで',
            'Contrast: just did vs non-stop & ずに vs ないで',
            [],
            [
                # Kontras eksplisit G9: Vたばかり (baru saja) vs Vてばかりいる (melulu) & Vずに (rapi) vs Vないで (percakapan)
                understand('s3-read-contrast-bakari', 'read', [CONTRAST_TABAKARI], [CONTRAST_TEBAKARI], [TV_BAKARI]),
                understand('s3-listen-contrast-zuni', 'listen', [CONTRAST_ZUNI], [CONTRAST_NAIDE], [KUSURI_ZUNI]),
                understand('s3-read-contrast-naide', 'read', [CONTRAST_NAIDE], [CONTRAST_ZUNI], [MASUKU_NAIDE]),
                p.write(
                    's3-write-tebakari',
                    'te-bakari-iru',
                    '{night}に{tv}を{asobite-kobe}ばかりいます',
                    'Katakan bahwa di malam hari kamu melulu menonton TV terus-terusan.',
                    'Say that at night you do nothing but watch TV.',
                ),
                p.write(
                    's3-write-zuni',
                    'zuni-naide',
                    '{asagohan}を{tabezu}に{kurinikku}へ{kimashita-n4}',
                    'Katakan dengan bentuk rapi "tanpa melakukan" bahwa kamu datang ke klinik tanpa sarapan pagi.',
                    'Say using the neat "without doing" form that you came to the clinic without eating breakfast.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Konsultasi dokter di klinik',
            'Seeing the doctor at the clinic',
            [],
            [
                understand('s4-listen-clinic', 'listen', [CLINIC_1, CLINIC_2], [SEKI_FREQ, COFFEE_BAKARI], [MEMAI_FREQ, KUSURI_ZUNI]),
                understand('s4-read-clinic3', 'read', [CLINIC_3], [TAMANI_FREQ], [CHUUSHA_ZUNI]),
                p.write(
                    's4-write-clinic1',
                    'koto-ga-aru-freq',
                    '{teacher}、{tamani}{zutsuu}と{memai}が{suru-freq}ことがあります',
                    'Sampaikan ke dokter bahwa sesekali kamu merasakan sakit kepala dan pusing berkunang-kunang.',
                    'Tell the doctor that you occasionally feel headaches and dizziness.',
                ),
                p.write(
                    's4-write-kusuri',
                    'zuni-naide',
                    '{kusuri}を{nomazu}に{nemashita-kobe}',
                    'Katakan kepada dokter bahwa kamu tidur tanpa meminum obat.',
                    'Tell the doctor that you went to sleep without taking medicine.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan klinik & gejala',
            'Clinic & symptoms challenge',
            [],
            [
                p.write(
                    'palm-freq',
                    'koto-ga-aru-freq',
                    '{sometimes}{hakike}や{memai}が{suru-freq}ことがあります',
                    'Katakan bahwa kadang-kadang terasa mual atau pusing berkunang-kunang.',
                    'Say that sometimes you feel nausea or dizziness.',
                ),
                p.write(
                    'palm-bakari',
                    'te-bakari-iru',
                    '{kaze-cold}のとき、{room}で{nete-bakari}ばかりいます',
                    'Katakan bahwa saat masuk angin kamu terus-terusan tidur di kamar.',
                    'Say that when you have a cold you do nothing but sleep in your room.',
                ),
                p.write(
                    'palm-zuni',
                    'zuni-naide',
                    '{masuku}を{shinaide}でかけてはいけません',
                    'Katakan bahwa jangan keluar tanpa memakai masker.',
                    'Say that you must not go out without wearing a mask.',
                ),
                understand('palm-listen', 'listen', [CLINIC_1, CLINIC_3], [NEMURENAI_FREQ, ASAGOHAN_ZUNI], [ATAMA_FREQ, NETE_BAKARI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-freq',
                    'koto-ga-aru-freq',
                    '{tamani}{guai}が{bad}ことがあります',
                    'Katakan bahwa sesekali kondisi badan terasa kurang enak.',
                    'Say that occasionally your physical condition feels bad.',
                ),
                p.write(
                    'rev-bakari',
                    'te-bakari-iru',
                    '{night}に{tv}を{asobite-kobe}ばかりいます',
                    'Katakan bahwa di malam hari kamu melulu menonton TV terus-terusan.',
                    'Say that at night you do nothing but watch TV.',
                ),
                p.write(
                    'rev-zuni',
                    'zuni-naide',
                    '{chuusha}を{sezu}に{shohousen}を{moraimashita}',
                    'Katakan bahwa kamu menerima resep dokter tanpa disuntik.',
                    'Say that you received a prescription without getting an injection.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_ZUNI, CLINIC_3], [SEKI_FREQ, TV_BAKARI], [HOTONDO_FREQ, CONTRAST_NAIDE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw58():
    return _build()


if __name__ == '__main__':
    PAW58 = build_paw58()
    print(PAW58['id'], len(PAW58['words']), [c['char'] for c in PAW58['carriers']])
