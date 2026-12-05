"""Paw 61 (Kota 4 Kobe · Tahap 1 · Mulai Tinggal di Kobe): Memutuskan & Jadwal (〜ことにする / 〜ことになる / 〜予定だ).

Mengikuti rancangan `docs/Pemetaan_Kobe_N4_atum.md` (branch `claude/kobe-pemetaan`, paw-53, kini paw-61):
- 3 pola tata bahasa sesuai `docs/Penyelarasan_Pola_N4_atum.md` (PR #90): `koto-ni-suru`, `koto-ni-naru`, `yotei-da`
  (ことにしている ditunda ke N3).
- 4 kanji N4 baru (Paw transisi paling ringan): 住 (住む), 家 (家), 部・屋 (部屋).
- Kata pembawa kanji semuanya sudah dikenal sejak N5; kata baru sedikit agar transisi dari Okayama ringan.
- Perabot, alat elektronik, dan sinar matahari dikenalkan di jari jadwal (Paw 62 di Kobe 24), supaya Paw pertama kota
  tidak lebih berat dari median (keputusan pemilik 5 Desember 2026).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('hikkosu-v', 'ひっこす', 'pindah rumah', 'to move house', '引っ越す'),
        n4_word('tenkin', 'てんきん', 'pindah tugas kerja', 'job transfer', '転勤'),
        n4_word('shinkyo', 'しんきょ', 'rumah baru', 'new home', '新居'),
        n4_word('ooya', 'おおやさん', 'pemilik rumah sewa', 'landlord', '大家さん'),
        form('kotonishimashita', 'ことにしました', 'memutuskan untuk', 'decided to'),
        form('kotoninarimashita', 'ことになりました', 'sudah diputuskan bahwa', 'it has been decided that'),
        form('keiyaku-suru', 'けいやくする', 'membuat kontrak', 'to sign a contract', '契約する'),
        form('jisui-suru', 'じすいする', 'memasak sendiri', 'to cook for oneself', '自炊する'),
        n4_word('yachin', 'やちん', 'uang sewa rumah', 'rent', '家賃'),
        n4_word('shikikin', 'しききん', 'uang jaminan sewa', 'security deposit', '敷金'),
        n4_word('fudousanya', 'ふどうさんや', 'agen properti', 'real estate agent', '不動産屋'),
        n4_word('madori', 'まどり', 'denah ruangan', 'floor plan', '間取り'),
        n4_word('kagu', 'かぐ', 'perabot', 'furniture', '家具'),
        n4_word('kaden', 'かでん', 'alat elektronik rumah', 'home appliances', '家電'),
        n4_word('hiatari', 'ひあたり', 'masuknya sinar matahari', 'sunlight (in a room)', '日当たり'),
        n4_word('hitorigurashi', 'ひとりぐらし', 'hidup sendiri', 'living alone', '一人暮らし'),
        n4_word('tetsuzuki', 'てつづき', 'prosedur, urusan administrasi', 'procedure, paperwork', '手続き'),
        n4_word('yakusho', 'やくしょ', 'kantor pemerintah kota', 'city office', '役所'),
        n4_word('juusho', 'じゅうしょ', 'alamat', 'address', '住所'),
        n4_word('hikkoshiya', 'ひっこしや', 'jasa pindahan', 'moving company', '引っ越し屋'),
    ]

    p = N4Paw(
        61,
        text('Mulai tinggal di Kobe', 'Starting life in Kobe'),
        words,
        [],
        {
            'koto-ni-suru': {
                'title': 'V(kamus)ことにする',
                'reason': text(
                    'Pakai V(kamus)ことにしました untuk keputusan yang kamu ambil sendiri.',
                    'Use V(dict)ことにしました for a decision you made yourself.',
                ),
            },
            'koto-ni-naru': {
                'title': 'V(kamus)ことになる',
                'reason': text(
                    'Pakai V(kamus)ことになりました saat keputusan datang dari luar, misalnya kantor atau pemilik rumah.',
                    'Use V(dict)ことになりました when the decision came from outside, like your company or landlord.',
                ),
            },
            'yotei-da': {
                'title': 'V(kamus)予定です・Nの予定です',
                'reason': text(
                    'Pakai 〜予定です untuk jadwal yang sudah direncanakan, misalnya hari pindahan.',
                    'Use 〜予定です for something already scheduled, like moving day.',
                ),
            },
        },
        prev='paw-60',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('住', 'live-v', 'す'),
        p.make_carrier('家', 'house', 'いえ', 'ooya'),
        p.make_carrier('部', 'room', 'へ'),
        p.make_carrier('屋', 'room', 'や'),
    ]

    KOBE_SUMU = L('{kobe}に{live-v}{kotonishimashita}',
                  'Saya memutuskan untuk tinggal di Kobe.',
                  'I decided to live in Kobe.', 'koto-ni-suru')
    SHINKYO_SUMU = L('{station}から{near-a}{shinkyo}に{live-v}{kotonishimashita}',
                     'Saya memutuskan tinggal di rumah baru yang dekat dari stasiun.',
                     'I decided to live in a new home near the station.', 'koto-ni-suru')
    APATO_KARIRU = L('{apartment}を{borrow-v}{kotonishimashita}',
                     'Saya memutuskan menyewa apartemen.',
                     'I decided to rent an apartment.', 'koto-ni-suru')
    MACHI_ARUKU = L('{friend}と{kobe}の{town}を{walk-v}{kotonishimashita}',
                    'Saya memutuskan jalan-jalan di kota Kobe bersama teman.',
                    'I decided to walk around Kobe with a friend.', 'koto-ni-suru')

    TENKIN_NARU = L('{tenkin}で{kobe}へ{hikkosu-v}{kotoninarimashita}',
                    'Karena pindah tugas, saya jadi pindah ke Kobe.',
                    'Because of a job transfer, I am moving to Kobe.', 'koto-ni-naru')
    KEIYAKU_NARU = L('{ooya}と{keiyaku-suru}{kotoninarimashita}',
                     'Sudah diputuskan saya membuat kontrak dengan pemilik rumah.',
                     'It has been decided that I sign a contract with the landlord.', 'koto-ni-naru')
    KAISHA_NARU = L('{kobe}の{company}で{work-v}{kotoninarimashita}',
                    'Sudah diputuskan saya bekerja di perusahaan di Kobe.',
                    'It has been decided that I work at a company in Kobe.', 'koto-ni-naru')

    HIKKOSU_YOTEI = L('{next-week}{hikkosu-v}{yotei}です',
                      'Saya dijadwalkan pindah minggu depan.',
                      'I am scheduled to move next week.', 'yotei-da')
    KEIYAKU_YOTEI = L('{sat}に{ooya}と{keiyaku-suru}{yotei}です',
                      'Hari Sabtu saya dijadwalkan membuat kontrak dengan pemilik rumah.',
                      'On Saturday I am scheduled to sign a contract with the landlord.', 'yotei-da')
    KAISHA_YOTEI = L('{next-month}から{kobe}の{company}で{work-v}{yotei}です',
                     'Mulai bulan depan saya dijadwalkan bekerja di perusahaan di Kobe.',
                     'From next month I am scheduled to work at a company in Kobe.', 'yotei-da')
    JISUI_YOTEI = L('{shinkyo}では{every-day}{jisui-suru}{yotei}です',
                    'Di rumah baru saya berencana masak sendiri setiap hari.',
                    'At the new home I plan to cook for myself every day.', 'yotei-da')

    FUDOUSAN_SURU = L('{fudousanya}で{apartment}を{borrow-v}{kotonishimashita}',
                      'Saya memutuskan menyewa apartemen lewat agen properti.',
                      'I decided to rent an apartment through a real estate agent.', 'koto-ni-suru')
    HITORI_SURU = L('{kobe}で{hitorigurashi}を{do-v}{kotonishimashita}',
                    'Saya memutuskan hidup sendiri di Kobe.',
                    'I decided to live alone in Kobe.', 'koto-ni-suru')
    KAGU_YOTEI = L('{sat}に{kagu}を{buy-v}{yotei}です',
                   'Hari Sabtu saya berencana membeli perabot.',
                   'On Saturday I plan to buy furniture.', 'yotei-da')
    TETSUZUKI_YOTEI = L('{tomorrow}{yakusho}で{tetsuzuki}を{do-v}{yotei}です',
                        'Besok saya dijadwalkan mengurus administrasi di kantor pemerintah kota.',
                        'Tomorrow I am scheduled to do the paperwork at the city office.', 'yotei-da')

    groups = {
        'rent': ['yachin', 'shikikin', 'fudousanya', 'madori'],
        'home': ['kagu', 'kaden', 'hiatari'],
        'office': ['tetsuzuki', 'yakusho', 'juusho', 'hikkoshiya'],
        'move': ['hikkosu-v', 'tenkin', 'shinkyo', 'kotonishimashita'],
        'contract': ['ooya', 'keiyaku-suru', 'kotoninarimashita', 'hitorigurashi'],
        'plan': ['jisui-suru', 'yotei', 'hikkoshi'],
    }

    steps = [
        step(
            'one',
            'Aku memutuskan',
            'I decided',
            [
                {'words': [*groups['move'], *groups['rent']]},
                p.pattern(
                    'koto-ni-suru',
                    'Pakai ことにしました sesudah kata kerja bentuk kamus untuk keputusanmu sendiri: こうべにすむことにしました.',
                    'Use ことにしました after a dictionary-form verb for your own decision: こうべにすむことにしました.',
                    KOBE_SUMU,
                    APATO_KARIRU,
                ),
                {'carrier': '住'},
                {'carrier': '家'},
            ],
            [
                understand('s1-listen-sumu', 'listen', [KOBE_SUMU], [MACHI_ARUKU], [SHINKYO_SUMU]),
                understand('s1-read-shinkyo', 'read', [SHINKYO_SUMU], [APATO_KARIRU], [MACHI_ARUKU]),
                p.carrier_q('s1-carrier-sumu', 'live-v', ['live-v', 'house', 'walk-v']),
                p.carrier_q('s1-carrier-ie', 'house', ['house', 'apartment', 'shinkyo']),
                p.write(
                    's1-write-sumu',
                    'koto-ni-suru',
                    '{kobe}に{live-v}{kotonishimashita}',
                    'Katakan: saya memutuskan untuk tinggal di Kobe.',
                    'Say: I decided to live in Kobe.',
                ),
                p.write(
                    's1-write-kariru',
                    'koto-ni-suru',
                    '{apartment}を{borrow-v}{kotonishimashita}',
                    'Katakan: saya memutuskan menyewa apartemen.',
                    'Say: I decided to rent an apartment.',
                ),
                match('s1-match-move', groups['move']),
                match('s1-match-rent', groups['rent']),
            ],
        ),
        step(
            'two',
            'Sudah diputuskan',
            'It has been decided',
            [
                {'words': groups['contract']},
                p.pattern(
                    'koto-ni-naru',
                    'Pakai ことになりました kalau keputusannya datang dari luar dirimu: てんきんでこうべへひっこすことになりました.',
                    'Use ことになりました when the decision came from outside: てんきんでこうべへひっこすことになりました.',
                    TENKIN_NARU,
                    KEIYAKU_NARU,
                ),
                {'carrier': '部'},
                {'carrier': '屋'},
            ],
            [
                understand('s2-listen-tenkin', 'listen', [TENKIN_NARU], [KOBE_SUMU], [APATO_KARIRU]),
                understand('s2-read-kaisha', 'read', [KAISHA_NARU], [KEIYAKU_NARU], [SHINKYO_SUMU]),
                p.carrier_q('s2-carrier-heya', 'room', ['room', 'house', 'apartment']),
                p.write(
                    's2-write-keiyaku',
                    'koto-ni-naru',
                    '{ooya}と{keiyaku-suru}{kotoninarimashita}',
                    'Katakan: sudah diputuskan saya membuat kontrak dengan pemilik rumah.',
                    'Say: it has been decided that I sign a contract with the landlord.',
                ),
                p.write(
                    's2-write-tenkin',
                    'koto-ni-naru',
                    '{tenkin}で{kobe}へ{hikkosu-v}{kotoninarimashita}',
                    'Katakan: karena pindah tugas, saya jadi pindah ke Kobe.',
                    'Say: because of a job transfer, I am moving to Kobe.',
                ),
                match('s2-match-contract', groups['contract']),
                understand('s2-listen-hitori', 'listen', [HITORI_SURU], [FUDOUSAN_SURU], [KOBE_SUMU]),
            ],
        ),
        step(
            'three',
            'Jadwal pindahan',
            'Moving schedule',
            [
                {'words': ['jisui-suru', *groups['office'], *groups['home']]},
                p.pattern(
                    'yotei-da',
                    'Pakai よていです sesudah kata kerja bentuk kamus atau Nの untuk jadwal: らいしゅうひっこすよていです.',
                    'Use よていです after a dictionary-form verb or Nの for a schedule: らいしゅうひっこすよていです.',
                    JISUI_YOTEI,
                    HIKKOSU_YOTEI,
                ),
            ],
            [
                understand('s3-listen-jisui', 'listen', [JISUI_YOTEI], [HIKKOSU_YOTEI], [KAISHA_YOTEI]),
                understand('s3-read-keiyaku', 'read', [KEIYAKU_YOTEI], [KAISHA_YOTEI], [MACHI_ARUKU]),
                p.write(
                    's3-write-hikkosu',
                    'yotei-da',
                    '{next-week}{hikkosu-v}{yotei}です',
                    'Katakan: saya dijadwalkan pindah minggu depan.',
                    'Say: I am scheduled to move next week.',
                ),
                p.write(
                    's3-write-keiyaku',
                    'yotei-da',
                    '{sat}に{ooya}と{keiyaku-suru}{yotei}です',
                    'Katakan: hari Sabtu saya dijadwalkan membuat kontrak dengan pemilik rumah.',
                    'Say: on Saturday I am scheduled to sign a contract with the landlord.',
                ),
                match('s3-match-plan', groups['plan']),
                match('s3-match-office', groups['office']),
                match('s3-match-home', groups['home']),
                understand('s3-listen-kagu', 'listen', [KAGU_YOTEI], [TETSUZUKI_YOTEI], [HIKKOSU_YOTEI]),
            ],
        ),
        step(
            'four',
            'Hari pertama di apartemen',
            'First day at the apartment',
            [],
            [
                understand('s4-listen-heya', 'listen', [TENKIN_NARU, SHINKYO_SUMU], [KOBE_SUMU, KAISHA_NARU], [KEIYAKU_NARU, MACHI_ARUKU]),
                understand('s4-read-jadwal', 'read', [APATO_KARIRU, KAISHA_YOTEI], [SHINKYO_SUMU, JISUI_YOTEI], [KEIYAKU_YOTEI, HIKKOSU_YOTEI]),
                match('s4-match-mix', ['tenkin', 'ooya', 'jisui-suru', 'shinkyo']),
                understand('s4-read-tetsuzuki', 'read', [TETSUZUKI_YOTEI], [KAGU_YOTEI], [FUDOUSAN_SURU]),
                p.write(
                    's4-write-kaisha',
                    'koto-ni-naru',
                    '{kobe}の{company}で{work-v}{kotoninarimashita}',
                    'Katakan: sudah diputuskan saya bekerja di perusahaan di Kobe.',
                    'Say: it has been decided that I work at a company in Kobe.',
                ),
                p.write(
                    's4-write-jisui',
                    'yotei-da',
                    '{shinkyo}では{every-day}{jisui-suru}{yotei}です',
                    'Katakan: di rumah baru saya berencana masak sendiri setiap hari.',
                    'Say: at the new home I plan to cook for myself every day.',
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
                    'palm-suru',
                    'koto-ni-suru',
                    '{station}から{near-a}{shinkyo}に{live-v}{kotonishimashita}',
                    'Katakan: saya memutuskan tinggal di rumah baru yang dekat dari stasiun.',
                    'Say: I decided to live in a new home near the station.',
                ),
                p.write(
                    'palm-naru',
                    'koto-ni-naru',
                    '{ooya}と{keiyaku-suru}{kotoninarimashita}',
                    'Katakan: sudah diputuskan saya membuat kontrak dengan pemilik rumah.',
                    'Say: it has been decided that I sign a contract with the landlord.',
                ),
                p.write(
                    'palm-yotei',
                    'yotei-da',
                    '{next-month}から{kobe}の{company}で{work-v}{yotei}です',
                    'Katakan: mulai bulan depan saya dijadwalkan bekerja di perusahaan di Kobe.',
                    'Say: from next month I am scheduled to work at a company in Kobe.',
                ),
                understand('palm-read-hitori', 'read', [HITORI_SURU, KAGU_YOTEI], [FUDOUSAN_SURU, TETSUZUKI_YOTEI], [KOBE_SUMU, JISUI_YOTEI]),
                understand('palm-listen', 'listen', [MACHI_ARUKU, KEIYAKU_YOTEI], [KOBE_SUMU, HIKKOSU_YOTEI], [TENKIN_NARU, KAISHA_YOTEI]),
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
                    '{friend}と{kobe}の{town}を{walk-v}{kotonishimashita}',
                    'Katakan: saya memutuskan jalan-jalan di kota Kobe bersama teman.',
                    'Say: I decided to walk around Kobe with a friend.',
                ),
                p.write(
                    'rev-naru',
                    'koto-ni-naru',
                    '{tenkin}で{kobe}へ{hikkosu-v}{kotoninarimashita}',
                    'Katakan: karena pindah tugas, saya jadi pindah ke Kobe.',
                    'Say: because of a job transfer, I am moving to Kobe.',
                ),
                p.write(
                    'rev-yotei',
                    'yotei-da',
                    '{next-week}{hikkosu-v}{yotei}です',
                    'Katakan: saya dijadwalkan pindah minggu depan.',
                    'Say: I am scheduled to move next week.',
                ),
                understand('rev-read-kagu', 'read', [KAGU_YOTEI], [TETSUZUKI_YOTEI], [HITORI_SURU]),
                understand('rev-listen-fudousan', 'listen', [FUDOUSAN_SURU], [HITORI_SURU], [APATO_KARIRU]),
                understand('rev-listen', 'listen', [KOBE_SUMU, JISUI_YOTEI], [APATO_KARIRU, KEIYAKU_YOTEI], [KEIYAKU_NARU, HIKKOSU_YOTEI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw61():
    """Bangun Paw 61 (Kota 4 Kobe · Tahap 1) secara bersih."""
    return _build()
