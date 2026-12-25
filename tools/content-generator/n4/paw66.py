"""Paw 66 (Kota 4 Kobe · Tahap 3 · Di Klinik): (Vる／Vない + ことがある / 〜がする / 〜ないで).

Mengikuti `docs/arsip/Pemetaan_Kobe_N4_atum.md` (paw-58, kini paw-66) dan Tabel 3 `docs/Penyelarasan_Pola_N4_atum.md`:
- 3 pola tata bahasa: `koto-ga-aru`, `ga-suru`, `naide` (てばかりいる dan varian ずに ditunda ke N3).
- 6 kanji N4 baru: 医 者 (医者), 痛 (痛い), 悪 (悪い), 元 (元気), 心 (心配).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        form('nemurenai', 'ねむれない', 'tidak bisa tidur', 'cannot sleep', '眠れない'),
        n4_word('kaze-gimi', 'かぜぎみ', 'agak masuk angin', 'a bit of a cold', '風邪気味'),
        n4_word('shoujou', 'しょうじょう', 'gejala', 'symptom', '症状'),
        n4_word('kenkou', 'けんこう', 'kesehatan', 'health', '健康'),
        n4_word('monshinhyou', 'もんしんひょう', 'formulir keluhan', 'medical questionnaire', '問診票'),
        n4_word('machiaishitsu', 'まちあいしつ', 'ruang tunggu', 'waiting room', '待合室'),
        n4_word('kangoshi', 'かんごし', 'perawat', 'nurse', '看護師'),
        n4_word('chuusha', 'ちゅうしゃ', 'suntikan', 'injection', '注射'),
        n4_word('samuke', 'さむけ', 'rasa menggigil', 'chills', '寒気'),
        n4_word('memai', 'めまい', 'pusing berputar', 'dizziness'),
        n4_word('hakike', 'はきけ', 'rasa mual', 'nausea', '吐き気'),
        n4_word('nioi', 'におい', 'bau', 'smell', '匂い'),
        n4_word('zukizuki', 'ずきずき', 'berdenyut (nyeri)', 'throbbing (pain)'),
        n4_word('kayui', 'かゆい', 'gatal', 'itchy', '痒い'),
        n4_word('yakkyoku', 'やっきょく', 'apotek', 'pharmacy', '薬局'),
        n4_word('shohousen', 'しょほうせん', 'resep obat', 'prescription', '処方箋'),
        form('tabenaide', 'たべないで', 'tanpa makan', 'without eating', '食べないで'),
        form('nomanaide', 'のまないで', 'tanpa minum', 'without drinking', '飲まないで'),
        form('motanaide', 'もたないで', 'tanpa membawa', 'without bringing', '持たないで'),
        form('sleep-mashita', 'ねました', 'sudah tidur', 'slept', '寝ました'),
        n4_word('shinsatsuken', 'しんさつけん', 'kartu periksa klinik', 'patient card', '診察券'),
    ]

    p = N4Paw(
        66,
        text('Di klinik', 'At the clinic'),
        words,
        [],
        {
            'koto-ga-aru': {
                'title': 'Vる／Vない + ことがある',
                'reason': text(
                    'Pakai 〜ことがあります untuk hal yang kadang terjadi.',
                    'Use 〜ことがあります for something that happens sometimes.',
                ),
            },
            'ga-suru': {
                'title': 'N + がする',
                'reason': text(
                    'Pakai 〜がします untuk rasa di badan, bau, atau suara yang terasa.',
                    'Use 〜がします for a feeling in the body, a smell, or a sound you notice.',
                ),
            },
            'naide': {
                'title': 'Vない + で',
                'reason': text(
                    'Pakai 〜ないで untuk melakukan sesuatu tanpa melakukan hal lain dulu.',
                    'Use 〜ないで to do something without doing something else first.',
                ),
            },
        },
        prev='paw-65',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('医', 'isha', 'い'),
        p.make_carrier('者', 'isha', 'しゃ'),
        p.make_carrier('痛', 'painful', 'いた'),
        p.make_carrier('悪', 'bad', 'わる'),
        p.make_carrier('元', 'healthy', 'げん'),
        p.make_carrier('心', 'worry-n', 'しん'),
    ]

    NETSU_KOTO = L('{night}に{fever}が{leave-v}ことがあります',
                   'Kadang saya demam di malam hari.',
                   'Sometimes I get a fever at night.', 'koto-ga-aru')
    ASAGOHAN_KOTO = L('{breakfast}を{eat-nai}ことがあります',
                      'Kadang saya tidak sarapan.',
                      'Sometimes I skip breakfast.', 'koto-ga-aru')
    NEMURENAI_KOTO = L('{night}に{nemurenai}ことがあります',
                       'Kadang saya tidak bisa tidur di malam hari.',
                       'Sometimes I cannot sleep at night.', 'koto-ga-aru')
    SEKI_KOTO = L('{night}に{seki}が{leave-v}ことがあります',
                  'Kadang saya batuk di malam hari.',
                  'Sometimes I cough at night.', 'koto-ga-aru')

    SAMUKE = L('{samuke}がします',
               'Saya merasa menggigil.',
               'I have the chills.', 'ga-suru')
    MEMAI = L('{memai}がします',
              'Saya merasa pusing.',
              'I feel dizzy.', 'ga-suru')
    HAKIKE = L('{hakike}がします',
               'Saya merasa mual.',
               'I feel sick to my stomach.', 'ga-suru')
    KUSURI_NIOI = L('{medicine}の{nioi}がします',
                    'Tercium bau obat.',
                    'It smells like medicine.', 'ga-suru')

    TABENAIDE = L('{breakfast}を{tabenaide}{come-mashita}',
                  'Saya datang tanpa sarapan.',
                  'I came without eating breakfast.', 'naide')
    NOMANAIDE = L('{medicine}を{nomanaide}{sleep-mashita}',
                  'Saya tidur tanpa minum obat.',
                  'I slept without taking my medicine.', 'naide')
    SHINSATSUKEN = L('{shinsatsuken}を{motanaide}{come-mashita}',
                     'Saya datang tanpa membawa kartu periksa.',
                     'I came without my patient card.', 'naide')
    HOKENSHOU = L('{hokenshou}を{motanaide}{come-mashita}',
                  'Saya datang tanpa membawa kartu asuransi.',
                  'I came without my insurance card.', 'naide')

    groups = {
        'clinic-g': ['nemurenai', 'kaze-gimi', 'shoujou', 'kenkou'],
        'place-g': ['monshinhyou', 'machiaishitsu', 'kangoshi', 'chuusha'],
        'feel-g': ['samuke', 'memai', 'hakike', 'nioi'],
        'sick-g': ['zukizuki', 'kayui', 'yakkyoku', 'shohousen'],
        'naide-g': ['tabenaide', 'nomanaide', 'motanaide', 'sleep-mashita'],
    }

    steps = [
        step(
            'one',
            'Kadang terjadi',
            'Sometimes it happens',
            [
                {'words': [*groups['clinic-g'], *groups['place-g']]},
                p.pattern(
                    'koto-ga-aru',
                    'Pakai 〜ことがあります untuk hal yang kadang terjadi: よるにねつがでることがあります.',
                    'Use 〜ことがあります for something that happens sometimes: よるにねつがでることがあります.',
                    NETSU_KOTO,
                    ASAGOHAN_KOTO,
                ),
                {'carrier': '医'},
                {'carrier': '者'},
            ],
            [
                understand('s1-listen-netsu', 'listen', [NETSU_KOTO], [SEKI_KOTO], [ASAGOHAN_KOTO]),
                understand('s1-read-nemurenai', 'read', [NEMURENAI_KOTO], [ASAGOHAN_KOTO], [NETSU_KOTO]),
                p.carrier_q('s1-carrier-isha', 'isha', ['isha', 'body', 'throat']),
                p.write(
                    's1-write-netsu',
                    'koto-ga-aru',
                    '{night}に{fever}が{leave-v}ことがあります',
                    'Katakan: “Kadang saya demam di malam hari.”',
                    'Say: “Sometimes I get a fever at night.”',
                ),
                p.write(
                    's1-write-asagohan',
                    'koto-ga-aru',
                    '{breakfast}を{eat-nai}ことがあります',
                    'Katakan: “Kadang saya tidak sarapan.”',
                    'Say: “Sometimes I skip breakfast.”',
                ),
                match('s1-match-clinic', groups['clinic-g']),
                match('s1-match-place', groups['place-g']),
                understand('s1-listen-seki', 'listen', [SEKI_KOTO], [NEMURENAI_KOTO], [NETSU_KOTO]),
            ],
        ),
        step(
            'two',
            'Rasanya begini',
            'How it feels',
            [
                {'words': [*groups['feel-g'], *groups['sick-g']]},
                p.pattern(
                    'ga-suru',
                    'Pakai 〜がします untuk rasa yang muncul di badan: さむけがします.',
                    'Use 〜がします for a feeling in the body: さむけがします.',
                    SAMUKE,
                    KUSURI_NIOI,
                ),
                {'carrier': '痛'},
                {'carrier': '悪'},
            ],
            [
                understand('s2-listen-samuke', 'listen', [SAMUKE], [MEMAI], [NETSU_KOTO]),
                understand('s2-read-hakike', 'read', [HAKIKE], [SAMUKE], [SEKI_KOTO]),
                p.carrier_q('s2-carrier-itai', 'painful', ['painful', 'sleepy', 'strong-a']),
                p.carrier_q('s2-carrier-warui', 'bad', ['bad', 'pretty', 'weak-a']),
                p.write(
                    's2-write-memai',
                    'ga-suru',
                    '{memai}がします',
                    'Katakan: “Saya merasa pusing.”',
                    'Say: “I feel dizzy.”',
                ),
                p.write(
                    's2-write-nioi',
                    'ga-suru',
                    '{medicine}の{nioi}がします',
                    'Katakan: “Tercium bau obat.”',
                    'Say: “It smells like medicine.”',
                ),
                match('s2-match-feel', groups['feel-g']),
                match('s2-match-sick', groups['sick-g']),
                understand('s2-listen-nioi', 'listen', [KUSURI_NIOI], [HAKIKE], [ASAGOHAN_KOTO]),
                understand('s2-read-memai', 'read', [MEMAI], [HAKIKE], [NEMURENAI_KOTO]),
            ],
        ),
        step(
            'three',
            'Tanpa melakukannya',
            'Without doing it',
            [
                {'words': [*groups['naide-g'], 'shinsatsuken']},
                p.pattern(
                    'naide',
                    'Pakai 〜ないで untuk melakukan sesuatu tanpa hal lain: あさごはんをたべないできました.',
                    'Use 〜ないで to do something without doing another thing: あさごはんをたべないできました.',
                    TABENAIDE,
                    SHINSATSUKEN,
                ),
                {'carrier': '元'},
                {'carrier': '心'},
            ],
            [
                understand('s3-listen-tabenaide', 'listen', [TABENAIDE], [NOMANAIDE], [ASAGOHAN_KOTO]),
                understand('s3-read-shinsatsuken', 'read', [SHINSATSUKEN], [HOKENSHOU], [SAMUKE]),
                p.carrier_q('s3-carrier-genki', 'healthy', ['healthy', 'pretty', 'body']),
                p.carrier_q('s3-carrier-shinpai', 'worry-n', ['worry-n', 'healthy', 'medicine']),
                p.write(
                    's3-write-nomanaide',
                    'naide',
                    '{medicine}を{nomanaide}{sleep-mashita}',
                    'Katakan: “Saya tidur tanpa minum obat.”',
                    'Say: “I slept without taking my medicine.”',
                ),
                p.write(
                    's3-write-hokenshou',
                    'naide',
                    '{hokenshou}を{motanaide}{come-mashita}',
                    'Katakan: “Saya datang tanpa membawa kartu asuransi.”',
                    'Say: “I came without my insurance card.”',
                ),
                match('s3-match-naide', groups['naide-g']),
                understand('s3-listen-hokenshou', 'listen', [HOKENSHOU], [TABENAIDE], [MEMAI]),
            ],
        ),
        step(
            'four',
            'Bicara dengan dokter',
            'Talking to the doctor',
            [],
            [
                understand('s4-listen-mix', 'listen', [SAMUKE, NETSU_KOTO], [MEMAI, SEKI_KOTO], [HAKIKE, TABENAIDE]),
                understand('s4-read-mix', 'read', [NEMURENAI_KOTO, NOMANAIDE], [ASAGOHAN_KOTO, TABENAIDE], [KUSURI_NIOI, SHINSATSUKEN]),
                match('s4-match-mix', ['shinsatsuken', 'samuke', 'motanaide', 'yakkyoku']),
                p.write(
                    's4-write-samuke',
                    'ga-suru',
                    '{samuke}がします',
                    'Katakan: “Saya merasa menggigil.”',
                    'Say: “I have the chills.”',
                ),
                p.write(
                    's4-write-seki',
                    'koto-ga-aru',
                    '{night}に{seki}が{leave-v}ことがあります',
                    'Katakan: “Kadang saya batuk di malam hari.”',
                    'Say: “Sometimes I cough at night.”',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-koto',
                    'koto-ga-aru',
                    '{night}に{nemurenai}ことがあります',
                    'Katakan: “Kadang saya tidak bisa tidur di malam hari.”',
                    'Say: “Sometimes I cannot sleep at night.”',
                ),
                p.write(
                    'palm-ga',
                    'ga-suru',
                    '{hakike}がします',
                    'Katakan: “Saya merasa mual.”',
                    'Say: “I feel sick to my stomach.”',
                ),
                p.write(
                    'palm-naide',
                    'naide',
                    '{shinsatsuken}を{motanaide}{come-mashita}',
                    'Katakan: “Saya datang tanpa membawa kartu periksa.”',
                    'Say: “I came without my patient card.”',
                ),
                understand('palm-read', 'read', [MEMAI, HOKENSHOU], [SAMUKE, SHINSATSUKEN], [NETSU_KOTO, NOMANAIDE]),
                understand('palm-listen', 'listen', [SEKI_KOTO, TABENAIDE], [NETSU_KOTO, NOMANAIDE], [KUSURI_NIOI, ASAGOHAN_KOTO]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-koto',
                    'koto-ga-aru',
                    '{breakfast}を{eat-nai}ことがあります',
                    'Katakan: “Kadang saya tidak sarapan.”',
                    'Say: “Sometimes I skip breakfast.”',
                ),
                p.write(
                    'rev-ga',
                    'ga-suru',
                    '{medicine}の{nioi}がします',
                    'Katakan: “Tercium bau obat.”',
                    'Say: “It smells like medicine.”',
                ),
                p.write(
                    'rev-naide',
                    'naide',
                    '{breakfast}を{tabenaide}{come-mashita}',
                    'Katakan: “Saya datang tanpa sarapan.”',
                    'Say: “I came without eating breakfast.”',
                ),
                understand('rev-read-nomanaide', 'read', [NOMANAIDE], [TABENAIDE], [SEKI_KOTO]),
                understand('rev-listen-memai', 'listen', [MEMAI], [SAMUKE], [HOKENSHOU]),
                understand('rev-listen', 'listen', [HAKIKE, NEMURENAI_KOTO], [KUSURI_NIOI, NETSU_KOTO], [SHINSATSUKEN, TABENAIDE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
                match('rev-match-card', ['shinsatsuken', 'chuusha', 'samuke', 'tabenaide']),
            ],
        ),
    ]
    return p.build(steps)


def build_paw66():
    """Bangun Paw 66 (Kota 4 Kobe · Tahap 3) secara bersih."""
    return _build()
