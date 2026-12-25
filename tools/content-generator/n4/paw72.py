"""Paw 72 (Kota 4 Kobe · Pemetaan tahap 6 · Kerja bakti): させられる / V直す / について、によると.

Spesifikasi sumber Pemetaan Kobe Paw 64 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
Keputusan pemilik 3 Desember 2026 (pilihan B): slot てくれてありがとう diganti について、によると dari Tabel 4
Penyelarasan (によると sudah muncul sebagai ungkapan di Okayama bersama そうです kabar).
- 3 pola: `saserareru`, `naosu`, `nitsuite-niyoruto`.
- 5 kanji: 洗 (洗う), 起 (起きる), 忙 (忙しい), 仕 (仕事), 業 (作業).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('sagyou', 'さぎょう', 'pekerjaan, tugas', 'work, task', '作業'),
        n4_word('kusatori', 'くさとり', 'mencabut rumput', 'weeding', '草取り'),
        form('saseraremashita', 'させられました', 'disuruh melakukan', 'was made to do'),
        form('arawaseraremashita', 'あらわせられました', 'disuruh mencuci', 'was made to wash', '洗わせられました'),
        form('motaseraremashita', 'もたせられました', 'disuruh membawa', 'was made to carry', '持たせられました'),
        form('wakenaoshimashita', 'わけなおしました', 'memilah ulang', 'sorted again', '分け直しました'),
        form('kakinaoshimashita', 'かきなおしました', 'menulis ulang', 'rewrote', '書き直しました'),
        form('arainaoshimashita', 'あらいなおしました', 'mencuci ulang', 'washed again', '洗い直しました'),
        form('kangaenaoshimasu', 'かんがえなおします', 'memikirkan ulang', 'will rethink', '考え直します'),
        n4_word('wakekata', 'わけかた', 'cara memilah', 'how to sort', '分け方'),
        form('niyoruto', 'によると', 'menurut', 'according to'),
        form('setsumeishimasu', 'せつめいします', 'menjelaskan', 'will explain', '説明します'),
        n4_word('gunte', 'ぐんて', 'sarung tangan kerja', 'work gloves', '軍手'),
    ]

    p = N4Paw(
        72,
        text('Kerja bakti', 'Community cleanup'),
        words,
        [],
        {
            'saserareru': {
                'title': 'V(させ)られる',
                'reason': text(
                    'Pakai bentuk kausatif pasif untuk hal yang terpaksa kamu lakukan karena disuruh orang lain.',
                    'Use the causative passive for something you were made to do by someone else.',
                ),
            },
            'naosu': {
                'title': 'V(ます)直す',
                'reason': text(
                    'Pakai V(ます)直す untuk mengerjakan ulang sesuatu supaya benar.',
                    'Use V(stem)直す for redoing something to get it right.',
                ),
            },
            'nitsuite-niyoruto': {
                'title': 'Nについて、Nによると',
                'reason': text(
                    'Pakai Nについて untuk pokok bahasan dan Nによると untuk sumber kabar, biasanya bersama そうです.',
                    'Use Nについて for a topic and Nによると for a source of news, usually with そうです.',
                ),
            },
        },
        prev='paw-71',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('洗', 'wash-v', 'あら'),
        p.make_carrier('起', 'wake-v', 'お'),
        p.make_carrier('忙', 'busy', 'いそが'),
        p.make_carrier('仕', 'work-n', 'し'),
        p.make_carrier('業', 'sagyou', 'ぎょう'),
    ]

    KUSATORI = L('{sat}の{morning-t}、{kusatori}を{saseraremashita}',
                 'Sabtu pagi saya disuruh mencabut rumput.',
                 'On Saturday morning I was made to pull weeds.', 'saserareru')
    SOUJI = L('{road}の{souji}を{saseraremashita}',
              'Saya disuruh membersihkan jalan.',
              'I was made to clean the street.', 'saserareru')
    MADO = L('{window}を{arawaseraremashita}',
             'Saya disuruh mencuci jendela.',
             'I was made to wash the windows.', 'saserareru')
    FUKURO = L('{gomibukuro}を{many}{motaseraremashita}',
               'Saya disuruh membawa banyak kantong sampah.',
               'I was made to carry lots of garbage bags.', 'saserareru')

    WAKE = L('{gomi}を{wakenaoshimashita}',
             'Saya memilah ulang sampahnya.',
             'I sorted the garbage again.', 'naosu')
    NAMAE = L('{name}を{kakinaoshimashita}',
              'Saya menulis ulang nama saya.',
              'I rewrote my name.', 'naosu')
    ARAI = L('{window}を{arainaoshimashita}',
             'Saya mencuci ulang jendelanya.',
             'I washed the windows again.', 'naosu')
    YOTEI = L('{yotei}を{kangaenaoshimasu}',
              'Saya akan memikirkan ulang rencananya.',
              'I will rethink the plan.', 'naosu')

    WAKEKATA = L('{gomi}の{wakekata}{about-n}{setsumeishimasu}',
                 'Saya jelaskan tentang cara memilah sampah.',
                 'I will explain how to sort the garbage.', 'nitsuite-niyoruto')
    TENKI = L('{weather-forecast}{niyoruto}、{pm}は{rain}だそうです',
              'Menurut prakiraan cuaca, katanya sore nanti hujan.',
              'According to the weather forecast, it will rain this afternoon.', 'nitsuite-niyoruto')
    SHITSUMON = L('{kunren}{about-n}{question-n}があります',
                  'Saya punya pertanyaan tentang latihan.',
                  'I have a question about the drill.', 'nitsuite-niyoruto')
    OSHIRASE = L('{oshirase}{niyoruto}、{sagyou}は{morning-t}からだそうです',
                 'Menurut pengumuman, katanya kerja baktinya mulai pagi.',
                 'According to the notice, the cleanup starts in the morning.', 'nitsuite-niyoruto')

    GUNTE = L('{sagyou}には{gunte}が{hitsuyou}です',
              'Untuk kerja bakti perlu sarung tangan kerja.',
              'You need work gloves for the cleanup.', None)
    ISOGASHII = L('{sagyou}の{sat}は{busy}{one-day}でした',
                  'Sabtu kerja bakti itu sibuk seharian.',
                  'The Saturday of the cleanup was a busy day.', None)

    groups = {
        'made': ['sagyou', 'kusatori', 'saseraremashita', 'arawaseraremashita'],
        'carry': ['motaseraremashita', 'gunte', 'kusatori'],
        'again': ['wakenaoshimashita', 'kakinaoshimashita', 'arainaoshimashita', 'kangaenaoshimasu'],
        'about': ['wakekata', 'niyoruto', 'setsumeishimasu'],
        'news': ['niyoruto', 'about-n', 'gunte'],
    }

    steps = [
        step(
            'one',
            'Disuruh kerja',
            'Made to work',
            [
                {'words': [*groups['made'], 'motaseraremashita', 'gunte']},
                p.pattern(
                    'saserareru',
                    'Bentuk させられる berarti terpaksa melakukan karena disuruh: みちのそうじをさせられました.',
                    'させられる means you were made to do something: みちのそうじをさせられました.',
                    KUSATORI,
                    SOUJI,
                ),
                {'carrier': '業'},
                {'carrier': '洗'},
            ],
            [
                understand('s1-listen-kusatori', 'listen', [KUSATORI], [SOUJI], [MADO]),
                understand('s1-read-fukuro', 'read', [FUKURO], [MADO], [KUSATORI]),
                p.carrier_q('s1-carrier-sagyou', 'sagyou', ['sagyou', 'work-n', 'souji']),
                p.carrier_q('s1-carrier-arau', 'wash-v', ['wash-v', 'wake-v', 'busy']),
                p.write(
                    's1-write-souji',
                    'saserareru',
                    '{road}の{souji}を{saseraremashita}',
                    'Katakan: “Saya disuruh membersihkan jalan.”',
                    'Say: “I was made to clean the street.”',
                ),
                p.write(
                    's1-write-mado',
                    'saserareru',
                    '{window}を{arawaseraremashita}',
                    'Katakan: “Saya disuruh mencuci jendela.”',
                    'Say: “I was made to wash the windows.”',
                ),
                p.write(
                    's1-write-kusatori',
                    'saserareru',
                    '{sat}の{morning-t}[、]{kusatori}を{saseraremashita}',
                    'Katakan: “Sabtu pagi saya disuruh mencabut rumput.”',
                    'Say: “On Saturday morning I was made to pull weeds.”',
                ),
                match('s1-match-made', groups['made']),
                understand('s1-listen-gunte', 'listen', [GUNTE], [FUKURO], [SOUJI]),
            ],
        ),
        step(
            'two',
            'Kerjakan ulang',
            'Do it again',
            [
                {'words': groups['again']},
                p.pattern(
                    'naosu',
                    'Pakai bentuk ます tanpa ます lalu なおす untuk mengerjakan ulang: ごみをわけなおしました.',
                    'Use the masu-stem plus なおす to redo something: ごみをわけなおしました.',
                    WAKE,
                    NAMAE,
                ),
                {'carrier': '起'},
                {'carrier': '忙'},
            ],
            [
                understand('s2-listen-wake', 'listen', [WAKE], [NAMAE], [KUSATORI]),
                understand('s2-read-arai', 'read', [ARAI], [YOTEI], [WAKE]),
                p.carrier_q('s2-carrier-okiru', 'wake-v', ['wake-v', 'wash-v', 'stand-v']),
                p.carrier_q('s2-carrier-isogashii', 'busy', ['busy', 'kiken', 'quiet']),
                p.write(
                    's2-write-wake',
                    'naosu',
                    '{gomi}を{wakenaoshimashita}',
                    'Katakan: “Saya memilah ulang sampahnya.”',
                    'Say: “I sorted the garbage again.”',
                ),
                p.write(
                    's2-write-namae',
                    'naosu',
                    '{name}を{kakinaoshimashita}',
                    'Katakan: “Saya menulis ulang nama saya.”',
                    'Say: “I rewrote my name.”',
                ),
                p.write(
                    's2-write-yotei',
                    'naosu',
                    '{yotei}を{kangaenaoshimasu}',
                    'Katakan: “Saya akan memikirkan ulang rencananya.”',
                    'Say: “I will rethink the plan.”',
                ),
                match('s2-match-again', groups['again']),
                match('s2-match-carry', groups['carry']),
                understand('s2-listen-isogashii', 'listen', [ISOGASHII], [ARAI], [WAKE]),
            ],
        ),
        step(
            'three',
            'Tentang dan menurut',
            'About and according to',
            [
                {'words': groups['about']},
                p.pattern(
                    'nitsuite-niyoruto',
                    'Pakai Nについて untuk pokok bahasan dan Nによると untuk sumber kabar: てんきよほうによると、ごごはあめだそうです.',
                    'Use Nについて for a topic and Nによると for a news source: てんきよほうによると、ごごはあめだそうです.',
                    WAKEKATA,
                    TENKI,
                ),
                {'carrier': '仕'},
            ],
            [
                understand('s3-listen-wakekata', 'listen', [WAKEKATA], [SHITSUMON], [TENKI]),
                understand('s3-read-oshirase', 'read', [OSHIRASE], [TENKI], [SHITSUMON]),
                p.carrier_q('s3-carrier-shigoto', 'work-n', ['work-n', 'sagyou', 'souji']),
                p.write(
                    's3-write-wakekata',
                    'nitsuite-niyoruto',
                    '{gomi}の{wakekata}{about-n}{setsumeishimasu}',
                    'Katakan: “Saya jelaskan tentang cara memilah sampah.”',
                    'Say: “I will explain how to sort the garbage.”',
                ),
                p.write(
                    's3-write-tenki',
                    'nitsuite-niyoruto',
                    '{weather-forecast}{niyoruto}[、]{pm}は{rain}だそうです',
                    'Katakan: “Menurut prakiraan cuaca, katanya sore nanti hujan.”',
                    'Say: “According to the weather forecast, it will rain this afternoon.”',
                ),
                p.write(
                    's3-write-shitsumon',
                    'nitsuite-niyoruto',
                    '{kunren}{about-n}{question-n}があります',
                    'Katakan: “Saya punya pertanyaan tentang latihan.”',
                    'Say: “I have a question about the drill.”',
                ),
                match('s3-match-about', groups['about']),
                match('s3-match-news', groups['news']),
            ],
        ),
        step(
            'four',
            'Sesudah kerja bakti',
            'After the cleanup',
            [],
            [
                understand('s4-listen-mix', 'listen', [SOUJI, WAKE], [MADO, NAMAE], [KUSATORI, ARAI]),
                understand('s4-read-mix', 'read', [OSHIRASE, FUKURO], [TENKI, MADO], [SHITSUMON, SOUJI]),
                understand('s4-read-yotei', 'read', [YOTEI], [ARAI], [GUNTE]),
                p.write(
                    's4-write-fukuro',
                    'saserareru',
                    '{gomibukuro}を{many}{motaseraremashita}',
                    'Katakan: “Saya disuruh membawa banyak kantong sampah.”',
                    'Say: “I was made to carry lots of garbage bags.”',
                ),
                p.write(
                    's4-write-arai',
                    'naosu',
                    '{window}を{arainaoshimashita}',
                    'Katakan: “Saya mencuci ulang jendelanya.”',
                    'Say: “I washed the windows again.”',
                ),
                p.write(
                    's4-write-oshirase',
                    'nitsuite-niyoruto',
                    '{oshirase}{niyoruto}[、]{sagyou}は{morning-t}からだそうです',
                    'Katakan: “Menurut pengumuman, katanya kerja baktinya mulai pagi.”',
                    'Say: “According to the notice, the cleanup starts in the morning.”',
                ),
                match('s4-match-mix', ['sagyou', 'kangaenaoshimasu', 'about-n', 'gunte']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-saserareru',
                    'saserareru',
                    '{road}の{souji}を{saseraremashita}',
                    'Katakan: “Saya disuruh membersihkan jalan.”',
                    'Say: “I was made to clean the street.”',
                ),
                p.write(
                    'palm-naosu',
                    'naosu',
                    '{gomi}を{wakenaoshimashita}',
                    'Katakan: “Saya memilah ulang sampahnya.”',
                    'Say: “I sorted the garbage again.”',
                ),
                p.write(
                    'palm-niyoruto',
                    'nitsuite-niyoruto',
                    '{weather-forecast}{niyoruto}[、]{pm}は{rain}だそうです',
                    'Katakan: “Menurut prakiraan cuaca, katanya sore nanti hujan.”',
                    'Say: “According to the weather forecast, it will rain this afternoon.”',
                ),
                understand('palm-read', 'read', [FUKURO, YOTEI], [MADO, ARAI], [SOUJI, WAKE]),
                understand('palm-listen', 'listen', [KUSATORI, WAKEKATA], [SOUJI, SHITSUMON], [MADO, OSHIRASE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-saserareru',
                    'saserareru',
                    '{window}を{arawaseraremashita}',
                    'Katakan: “Saya disuruh mencuci jendela.”',
                    'Say: “I was made to wash the windows.”',
                ),
                p.write(
                    'rev-naosu',
                    'naosu',
                    '{name}を{kakinaoshimashita}',
                    'Katakan: “Saya menulis ulang nama saya.”',
                    'Say: “I rewrote my name.”',
                ),
                p.write(
                    'rev-nitsuite',
                    'nitsuite-niyoruto',
                    '{kunren}{about-n}{question-n}があります',
                    'Katakan: “Saya punya pertanyaan tentang latihan.”',
                    'Say: “I have a question about the drill.”',
                ),
                understand('rev-read-tenki', 'read', [TENKI], [OSHIRASE], [WAKEKATA]),
                understand('rev-listen-yotei', 'listen', [YOTEI], [NAMAE], [FUKURO]),
                understand('rev-listen', 'listen', [KUSATORI, WAKE], [FUKURO, ARAI], [SOUJI, YOTEI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw72():
    """Bangun Paw 72 (spesifikasi sumber Pemetaan Kobe Paw 64) secara bersih."""
    return _build()
