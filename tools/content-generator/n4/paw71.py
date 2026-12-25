"""Paw 71 (Kota 4 Kobe · Pemetaan tahap 6 · Latihan siaga bencana): 場合は / 必要がある / 命令形.

Spesifikasi sumber Pemetaan Kobe Paw 63 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
- 3 pola: `baai-wa`, `hitsuyou-ga-aru`, `meireikei`. Bentuk perintah hanya untuk mengenali seruan dan tanda darurat,
  bukan cara minta tolong ke tetangga.
- 7 kanji: 全 (安全), 危 険 (危険), 逃 (逃げる), 立 (立つ), 要 (必要), 地 (地震).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('jishin', 'じしん', 'gempa bumi', 'earthquake', '地震'),
        n4_word('kaji', 'かじ', 'kebakaran', 'fire (in a building)', '火事'),
        n4_word('baai', 'ばあい', 'kalau terjadi, dalam hal', 'in case of', '場合'),
        n4_word('nigeru-v', 'にげる', 'lari menyelamatkan diri', 'to escape', '逃げる'),
        form('nigete', 'にげて', 'menyelamatkan diri (bentuk て)', 'escaping (te-form)', '逃げて'),
        form('tsukawanaide', 'つかわないで', 'jangan memakai', 'without using', '使わないで'),
        n4_word('kunren', 'くんれん', 'latihan (darurat)', 'drill', '訓練'),
        n4_word('hitsuyou', 'ひつよう', 'perlu', 'necessary', '必要'),
        form('hitsuyougaarimasu', 'ひつようがあります', 'perlu', 'it is necessary', '必要があります'),
        form('hitsuyouwaarimasen', 'ひつようはありません', 'tidak perlu', 'it is not necessary', '必要はありません'),
        n4_word('junbi-suru', 'じゅんびする', 'menyiapkan', 'to prepare', '準備する'),
        n4_word('hinanbasho', 'ひなんばしょ', 'tempat evakuasi', 'evacuation site', '避難場所'),
        n4_word('kaichuudentou', 'かいちゅうでんとう', 'senter', 'flashlight', '懐中電灯'),
        n4_word('kiken', 'きけん', 'bahaya', 'danger', '危険'),
        form('nigero', 'にげろ', 'lari! (perintah)', 'run! (command)', '逃げろ'),
        form('mamore', 'まもれ', 'lindungi! (perintah)', 'protect! (command)', '守れ'),
        form('ike', 'いけ', 'pergi! (perintah)', 'go! (command)', '行け', new_sense=True),
        form('tomare', 'とまれ', 'berhenti! (perintah)', 'stop! (command)', '止まれ'),
        n4_word('takai-basho', 'たかいところ', 'tempat yang tinggi', 'high ground', '高い所', '高いところ'),
    ]

    p = N4Paw(
        71,
        text('Latihan siaga bencana', 'Disaster drill'),
        words,
        [],
        {
            'baai-wa': {
                'title': 'Nの場合は、Vる場合は',
                'reason': text(
                    'Pakai 〜場合は untuk aturan yang berlaku kalau suatu keadaan terjadi.',
                    'Use 〜場合は for what to do if a situation happens.',
                ),
            },
            'hitsuyou-ga-aru': {
                'title': 'V(kamus)必要があります',
                'reason': text(
                    'Pakai 〜必要があります untuk hal yang perlu dilakukan; bentuk negatifnya 必要はありません.',
                    'Use 〜必要があります for what needs doing; the negative is 必要はありません.',
                ),
            },
            'meireikei': {
                'title': 'Bentuk perintah (逃げろ、止まれ)',
                'reason': text(
                    'Bentuk perintah muncul di seruan darurat dan rambu. Kenali saja; jangan dipakai untuk minta tolong.',
                    'The command form shows up in emergency shouts and road signs. Learn to recognize it; do not use it to ask for help.',
                ),
            },
        },
        prev='paw-70',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('全', 'safe-na', 'ぜん'),
        p.make_carrier('危', 'kiken', 'き'),
        p.make_carrier('険', 'kiken', 'けん'),
        p.make_carrier('逃', 'nigeru-v', 'に'),
        p.make_carrier('立', 'stand-v', 'た'),
        p.make_carrier('要', 'hitsuyou', 'よう'),
        p.make_carrier('地', 'jishin', 'じ'),
    ]

    TSUKUE = L('{jishin}の{baai}は{desk}の{under}に{enter-te}ください',
               'Kalau terjadi gempa, masuklah ke bawah meja.',
               'In case of an earthquake, get under a desk.', 'baai-wa')
    KAJI = L('{kaji}の{baai}は{elevator}を{tsukawanaide}ください',
             'Kalau terjadi kebakaran, jangan memakai lift.',
             'In case of fire, do not use the elevator.', 'baai-wa')
    KOUEN = L('{jishin}の{baai}は{park}に{nigete}ください',
              'Kalau terjadi gempa, menyelamatkan dirilah ke taman.',
              'In case of an earthquake, evacuate to the park.', 'baai-wa')
    AME = L('{rain}の{baai}は{kunren}は{chuushi}です',
            'Kalau hujan, latihannya batal.',
            'If it rains, the drill is cancelled.', 'baai-wa')

    MIZU = L('{water}を{junbi-suru}{hitsuyougaarimasu}',
             'Perlu menyiapkan air.',
             'You need to prepare water.', 'hitsuyou-ga-aru')
    HINAN = L('{hinanbasho}を{kakunin-suru}{hitsuyougaarimasu}',
              'Perlu mengecek tempat evakuasi.',
              'You need to check the evacuation site.', 'hitsuyou-ga-aru')
    DENTOU = L('{kaichuudentou}を{junbi-suru}{hitsuyougaarimasu}',
               'Perlu menyiapkan senter.',
               'You need to prepare a flashlight.', 'hitsuyou-ga-aru')
    KODOMO = L('{child}は{sanka-suru}{hitsuyouwaarimasen}',
               'Anak-anak tidak perlu ikut.',
               'Children do not need to take part.', 'hitsuyou-ga-aru')

    NIGERO = L('{hayaku}{nigero}',
               'Cepat, lari!',
               'Quick, run!', 'meireikei')
    TAKAI = L('{takai-basho}へ{nigero}',
              'Lari ke tempat yang tinggi!',
              'Run to high ground!', 'meireikei')
    ATAMA = L('{head}を{mamore}',
              'Lindungi kepala!',
              'Protect your head!', 'meireikei')
    IKE = L('{hinanbasho}へ{ike}',
            'Pergi ke tempat evakuasi!',
            'Go to the evacuation site!', 'meireikei')

    KIKEN = L('{kiken}な{place-n}に{enter-te}はいけません',
              'Tidak boleh masuk ke tempat berbahaya.',
              'You must not enter dangerous places.', None)
    TOMARE = L('ここに{tomare}とかいてあります',
               'Di sini tertulis: berhenti!',
               'It says "stop!" here.', None)

    groups = {
        'case': ['jishin', 'kaji', 'baai', 'kunren'],
        'escape': ['nigeru-v', 'nigete', 'tsukawanaide', 'takai-basho'],
        # ひつよう dan ひつようがあります sama-sama "perlu", jadi dipisah ke dua kelompok pasangan (G20).
        'need': ['junbi-suru', 'hitsuyougaarimasu', 'hitsuyouwaarimasen', 'hinanbasho'],
        'tools': ['hitsuyou', 'kaichuudentou', 'kiken', 'tomare'],
        'command': ['nigero', 'mamore', 'ike', 'tomare'],
    }

    steps = [
        step(
            'one',
            'Kalau terjadi',
            'In case of',
            [
                {'words': [*groups['case'], *groups['escape']]},
                p.pattern(
                    'baai-wa',
                    'Pakai Nのばあいは untuk aturan saat keadaan itu terjadi: じしんのばあいはつくえのしたにはいってください.',
                    'Use Nのばあいは for what to do in that situation: じしんのばあいはつくえのしたにはいってください.',
                    TSUKUE,
                    KAJI,
                ),
                {'carrier': '地'},
                {'carrier': '逃'},
                {'carrier': '立'},
            ],
            [
                understand('s1-listen-tsukue', 'listen', [TSUKUE], [KAJI], [KOUEN]),
                understand('s1-read-ame', 'read', [AME], [KOUEN], [TSUKUE]),
                p.carrier_q('s1-carrier-jishin', 'jishin', ['jishin', 'kaji', 'kunren']),
                p.carrier_q('s1-carrier-nigeru', 'nigeru-v', ['nigeru-v', 'run-v', 'stand-v']),
                p.write(
                    's1-write-tsukue',
                    'baai-wa',
                    '{jishin}の{baai}は{desk}の{under}に{enter-te}ください',
                    'Katakan: “Kalau terjadi gempa, masuklah ke bawah meja.”',
                    'Say: “In case of an earthquake, get under a desk.”',
                ),
                p.write(
                    's1-write-kaji',
                    'baai-wa',
                    '{kaji}の{baai}は{elevator}を{tsukawanaide}ください',
                    'Katakan: “Kalau terjadi kebakaran, jangan memakai lift.”',
                    'Say: “In case of fire, do not use the elevator.”',
                ),
                p.write(
                    's1-write-kouen',
                    'baai-wa',
                    '{jishin}の{baai}は{park}に{nigete}ください',
                    'Katakan: “Kalau terjadi gempa, menyelamatkan dirilah ke taman.”',
                    'Say: “In case of an earthquake, evacuate to the park.”',
                ),
                match('s1-match-case', groups['case']),
                match('s1-match-escape', groups['escape']),
            ],
        ),
        step(
            'two',
            'Yang perlu disiapkan',
            'What you need to prepare',
            [
                {'words': [*groups['need'], *groups['tools']]},
                p.pattern(
                    'hitsuyou-ga-aru',
                    'Pakai ひつようがあります sesudah kata kerja bentuk kamus: みずをじゅんびするひつようがあります.',
                    'Use ひつようがあります after a dictionary-form verb: みずをじゅんびするひつようがあります.',
                    MIZU,
                    HINAN,
                ),
                {'carrier': '要'},
                {'carrier': '全'},
            ],
            [
                understand('s2-listen-mizu', 'listen', [MIZU], [HINAN], [TSUKUE]),
                understand('s2-read-dentou', 'read', [DENTOU], [KODOMO], [MIZU]),
                p.carrier_q('s2-carrier-hitsuyou', 'hitsuyou', ['hitsuyou', 'baai', 'hinanbasho']),
                p.carrier_q('s2-carrier-anzen', 'safe-na', ['safe-na', 'kiken', 'quiet']),
                p.write(
                    's2-write-mizu',
                    'hitsuyou-ga-aru',
                    '{water}を{junbi-suru}{hitsuyougaarimasu}',
                    'Katakan: “Perlu menyiapkan air.”',
                    'Say: “You need to prepare water.”',
                ),
                p.write(
                    's2-write-hinan',
                    'hitsuyou-ga-aru',
                    '{hinanbasho}を{kakunin-suru}{hitsuyougaarimasu}',
                    'Katakan: “Perlu mengecek tempat evakuasi.”',
                    'Say: “You need to check the evacuation site.”',
                ),
                p.write(
                    's2-write-kodomo',
                    'hitsuyou-ga-aru',
                    '{child}は{sanka-suru}{hitsuyouwaarimasen}',
                    'Katakan: “Anak-anak tidak perlu ikut.”',
                    'Say: “Children do not need to take part.”',
                ),
                match('s2-match-need', groups['need']),
                match('s2-match-tools', groups['tools']),
                understand('s2-listen-kiken', 'listen', [KIKEN], [DENTOU], [HINAN]),
            ],
        ),
        step(
            'three',
            'Seruan darurat',
            'Emergency shouts',
            [
                {'words': ['nigero', 'mamore', 'ike']},
                p.pattern(
                    'meireikei',
                    'Bentuk perintah terdengar tegas, misalnya にげろ dari にげる. Kenali di seruan dan rambu; untuk minta tolong tetap pakai てください.',
                    'The command form sounds harsh, like にげろ from にげる. Recognize it in shouts and signs; to ask for help, keep using てください.',
                    NIGERO,
                    TAKAI,
                ),
                {'carrier': '危'},
                {'carrier': '険'},
            ],
            [
                understand('s3-listen-nigero', 'listen', [NIGERO], [ATAMA], [IKE]),
                understand('s3-read-takai', 'read', [TAKAI], [IKE], [ATAMA]),
                p.carrier_q('s3-carrier-kiken', 'kiken', ['kiken', 'safe-na', 'jishin']),
                p.write(
                    's3-write-takai',
                    'meireikei',
                    '{takai-basho}へ{nigero}',
                    'Tulis seruan di latihan: lari ke tempat yang tinggi!',
                    'Write the drill shout: run to high ground!',
                ),
                p.write(
                    's3-write-atama',
                    'meireikei',
                    '{head}を{mamore}',
                    'Tulis seruan di latihan: lindungi kepala!',
                    'Write the drill shout: protect your head!',
                ),
                p.write(
                    's3-write-ike',
                    'meireikei',
                    '{hinanbasho}へ{ike}',
                    'Tulis seruan di latihan: pergi ke tempat evakuasi!',
                    'Write the drill shout: go to the evacuation site!',
                ),
                match('s3-match-command', groups['command']),
                understand('s3-listen-tomare', 'listen', [TOMARE], [KIKEN], [NIGERO]),
            ],
        ),
        step(
            'four',
            'Hari latihan',
            'Drill day',
            [],
            [
                understand('s4-listen-latihan', 'listen', [TSUKUE, MIZU], [KAJI, HINAN], [KOUEN, DENTOU]),
                understand('s4-read-seruan', 'read', [KOUEN, TAKAI], [TSUKUE, NIGERO], [KAJI, ATAMA]),
                understand('s4-read-ame', 'read', [AME], [KODOMO], [KIKEN]),
                p.write(
                    's4-write-ame',
                    'baai-wa',
                    '{rain}の{baai}は{kunren}は{chuushi}です',
                    'Katakan: “Kalau hujan, latihannya batal.”',
                    'Say: “If it rains, the drill is cancelled.”',
                ),
                p.write(
                    's4-write-dentou',
                    'hitsuyou-ga-aru',
                    '{kaichuudentou}を{junbi-suru}{hitsuyougaarimasu}',
                    'Katakan: “Perlu menyiapkan senter.”',
                    'Say: “You need to prepare a flashlight.”',
                ),
                p.write(
                    's4-write-nigero',
                    'meireikei',
                    '{hayaku}{nigero}',
                    'Tulis seruan di latihan: cepat, lari!',
                    'Write the drill shout: quick, run!',
                ),
                match('s4-match-mix', ['jishin', 'hitsuyou', 'nigero', 'kaichuudentou']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-baai',
                    'baai-wa',
                    '{kaji}の{baai}は{elevator}を{tsukawanaide}ください',
                    'Katakan: “Kalau terjadi kebakaran, jangan memakai lift.”',
                    'Say: “In case of fire, do not use the elevator.”',
                ),
                p.write(
                    'palm-hitsuyou',
                    'hitsuyou-ga-aru',
                    '{hinanbasho}を{kakunin-suru}{hitsuyougaarimasu}',
                    'Katakan: “Perlu mengecek tempat evakuasi.”',
                    'Say: “You need to check the evacuation site.”',
                ),
                p.write(
                    'palm-meirei',
                    'meireikei',
                    '{head}を{mamore}',
                    'Tulis seruan di latihan: lindungi kepala!',
                    'Write the drill shout: protect your head!',
                ),
                understand('palm-read', 'read', [AME, DENTOU], [KOUEN, MIZU], [TSUKUE, KODOMO]),
                understand('palm-listen', 'listen', [KAJI, IKE], [TSUKUE, NIGERO], [KOUEN, TAKAI]),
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
                    '{jishin}の{baai}は{desk}の{under}に{enter-te}ください',
                    'Katakan: “Kalau terjadi gempa, masuklah ke bawah meja.”',
                    'Say: “In case of an earthquake, get under a desk.”',
                ),
                p.write(
                    'rev-hitsuyou',
                    'hitsuyou-ga-aru',
                    '{water}を{junbi-suru}{hitsuyougaarimasu}',
                    'Katakan: “Perlu menyiapkan air.”',
                    'Say: “You need to prepare water.”',
                ),
                p.write(
                    'rev-meirei',
                    'meireikei',
                    '{takai-basho}へ{nigero}',
                    'Tulis seruan di latihan: lari ke tempat yang tinggi!',
                    'Write the drill shout: run to high ground!',
                ),
                understand('rev-read-kodomo', 'read', [KODOMO], [AME], [HINAN]),
                understand('rev-listen-ike', 'listen', [IKE], [ATAMA], [TAKAI]),
                understand('rev-listen', 'listen', [KOUEN, HINAN], [KAJI, DENTOU], [TSUKUE, MIZU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw71():
    """Bangun Paw 71 (spesifikasi sumber Pemetaan Kobe Paw 63) secara bersih."""
    return _build()
