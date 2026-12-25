"""Paw 76 (Kota 4 Kobe · Pemetaan tahap 8 · Perpisahan): ばよかった / といい / のに (padahal).

Spesifikasi sumber Pemetaan Kobe Paw 68 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
- 3 pola: `ba-yokatta` (menyesal), `to-ii` (berharap), `noni-padahal` (hasil di luar harapan).
- 6 kanji: 神 戸 (神戸), 残 念 (残念), 世 (お世話), 迎 (迎える).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('motto', 'もっと', 'lebih banyak lagi', 'more'),
        form('benkyousureba', 'べんきょうすれば', 'kalau belajar', 'if (I) study', '勉強すれば'),
        form('toreba', 'とれば', 'kalau memotret', 'if (I) take (a photo)', '撮れば'),
        form('kureba', 'くれば', 'kalau datang', 'if (I) come', '来れば'),
        n4_word('zannen', 'ざんねん', 'sayang sekali', 'a pity', '残念'),
        form('aeru', 'あえる', 'bisa bertemu', 'can meet', '会える'),
        form('toiidesune', 'といいですね', 'semoga', 'I hope'),
        form('noni', 'のに', 'padahal', 'even though'),
        form('yakusokushita', 'やくそくした', 'sudah berjanji', 'promised', '約束した'),
        form('kimasendeshita', 'きませんでした', 'tidak datang', 'did not come', '来ませんでした'),
        form('benkyoushita', 'べんきょうした', 'sudah belajar', 'studied', '勉強した'),
        form('nareta', 'なれた', 'sudah terbiasa', 'got used to', '慣れた'),
        n4_word('mukaeru-v', 'むかえる', 'menjemput, menyambut', 'to welcome, to pick up', '迎える'),
        form('mukaeni', 'むかえに', 'untuk menjemput', 'to pick up', '迎えに'),
    ]

    p = N4Paw(
        76,
        text('Perpisahan', 'Farewell'),
        words,
        [],
        {
            'ba-yokatta': {
                'title': 'Vばよかった',
                'reason': text(
                    'Pakai Vばよかったです untuk menyesal: seharusnya kamu melakukannya.',
                    'Use Vばよかったです for regret: you wish you had done it.',
                ),
            },
            'to-ii': {
                'title': 'V(kamus)といいですね',
                'reason': text(
                    'Pakai 〜といいですね untuk harapan baik bagi dirimu atau orang lain.',
                    'Use 〜といいですね to hope something good happens, for you or someone else.',
                ),
            },
            'noni-padahal': {
                'title': 'Vた、Aのに (padahal)',
                'reason': text(
                    'Pakai 〜のに untuk hasil yang tidak sesuai harapan, sering dengan rasa kecewa.',
                    'Use 〜のに for an outcome that went against what you expected, often with disappointment.',
                ),
            },
        },
        prev='paw-75',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('神', 'kobe', 'こう', 'shrine'),
        p.make_carrier('戸', 'kobe', 'べ', 'setooohashi'),
        p.make_carrier('残', 'zannen', 'ざん'),
        p.make_carrier('念', 'zannen', 'ねん'),
        p.make_carrier('世', 'osewaninarimashita', 'せ'),
        p.make_carrier('迎', 'mukaeru-v', 'むか'),
    ]

    BENKYOU = L('{motto}{japanese-lang}を{benkyousureba}{good-past}',
                'Seharusnya saya belajar bahasa Jepang lebih banyak.',
                'I wish I had studied more Japanese.', 'ba-yokatta')
    SHASHIN = L('{photo}を{motto}{toreba}{good-past}',
                'Seharusnya saya memotret lebih banyak.',
                'I wish I had taken more photos.', 'ba-yokatta')
    HAYAKU = L('{hayaku}{kureba}{good-past}',
               'Seharusnya saya datang lebih awal.',
               'I wish I had come earlier.', 'ba-yokatta')
    ROKKOU = L('{rokkousan}にも{ikeba}{good-past}',
               'Seharusnya saya pergi ke Gunung Rokko juga.',
               'I wish I had gone to Mount Rokko too.', 'ba-yokatta')

    AERU = L('{again-adv}{aeru}{toiidesune}',
             'Semoga kita bisa bertemu lagi.',
             'I hope we can meet again.', 'to-ii')
    HARERU = L('{tomorrow}{hareru-v}{toiidesune}',
               'Semoga besok cerah.',
               'I hope it is sunny tomorrow.', 'to-ii')
    TOMODACHI = L('{new}{town}でも{friend}が{can-v}{toiidesune}',
                  'Semoga di kota baru kamu juga dapat teman.',
                  'I hope you make friends in the new town too.', 'to-ii')
    MANIAU = L('{shinkansen}に{maniau-v}{toiidesune}',
               'Semoga kamu sempat naik shinkansen.',
               'I hope you make the shinkansen.', 'to-ii')

    YAKUSOKU = L('{yakusokushita}{noni}、{friend}は{kimasendeshita}',
                 'Padahal sudah janji, teman saya tidak datang.',
                 'Even though we promised, my friend did not come.', 'noni-padahal')
    TEST = L('{benkyoushita}{noni}、{test-n}は{dame-na}でした',
             'Padahal sudah belajar, tesnya gagal.',
             'Even though I studied, I failed the test.', 'noni-padahal')
    TENKI = L('{tenki}がよかった{noni}、{rain}が{furidashimashita}',
              'Padahal cuacanya bagus, hujan tiba-tiba turun.',
              'Even though the weather was nice, it started to rain.', 'noni-padahal')
    NARETA = L('{kobe}に{nareta}{noni}、{hikkosu-v}{kotoninarimashita}',
               'Padahal sudah terbiasa di Kobe, harus pindah.',
               'Just when I got used to Kobe, I have to move.', 'noni-padahal')

    OSEWA = L('{osewaninarimashita}。{again-adv}{aeru}{toiidesune}',
              'Terima kasih atas bantuannya. Semoga kita bisa bertemu lagi.',
              'Thank you for everything. I hope we can meet again.', 'to-ii')
    MUKAE = L('{station}まで{friend}が{mukaeni}{come-masu}',
              'Teman datang menjemput saya sampai stasiun.',
              'My friend comes to pick me up at the station.', None)

    groups = {
        'regret': ['motto', 'benkyousureba', 'toreba', 'kureba'],
        'hope': ['zannen', 'aeru', 'toiidesune'],
        'but': ['noni', 'yakusokushita', 'kimasendeshita', 'benkyoushita'],
        'bye': ['nareta', 'osewaninarimashita', 'mukaeru-v', 'mukaeni'],
    }

    steps = [
        step(
            'one',
            'Seharusnya',
            'I wish I had',
            [
                {'words': [*groups['regret'], 'zannen']},
                p.pattern(
                    'ba-yokatta',
                    'Pakai bentuk ば lalu よかったです untuk menyesal: もっとにほんごをべんきょうすればよかったです.',
                    'Use the ba-form plus よかったです for regret: もっとにほんごをべんきょうすればよかったです.',
                    BENKYOU,
                    HAYAKU,
                ),
                {'carrier': '残'},
                {'carrier': '念'},
            ],
            [
                understand('s1-listen-benkyou', 'listen', [BENKYOU], [SHASHIN], [HAYAKU]),
                understand('s1-read-rokkou', 'read', [ROKKOU], [HAYAKU], [BENKYOU]),
                p.carrier_q('s1-carrier-zannen', 'zannen', ['zannen', 'motto', 'kobe']),
                p.write(
                    's1-write-benkyou',
                    'ba-yokatta',
                    '{motto}{japanese-lang}を{benkyousureba}{good-past}',
                    'Katakan: “Seharusnya saya belajar bahasa Jepang lebih banyak.”',
                    'Say: “I wish I had studied more Japanese.”',
                ),
                p.write(
                    's1-write-shashin',
                    'ba-yokatta',
                    '{photo}を{motto}{toreba}{good-past}',
                    'Katakan: “Seharusnya saya memotret lebih banyak.”',
                    'Say: “I wish I had taken more photos.”',
                ),
                p.write(
                    's1-write-hayaku',
                    'ba-yokatta',
                    '{hayaku}{kureba}{good-past}',
                    'Katakan: “Seharusnya saya datang lebih awal.”',
                    'Say: “I wish I had come earlier.”',
                ),
                match('s1-match-regret', groups['regret']),
            ],
        ),
        step(
            'two',
            'Semoga',
            'I hope',
            [
                {'words': ['aeru', 'toiidesune']},
                p.pattern(
                    'to-ii',
                    'Pakai bentuk kamus lalu といいですね untuk harapan baik: またあえるといいですね.',
                    'Use the dictionary form plus といいですね to hope: またあえるといいですね.',
                    AERU,
                    HARERU,
                ),
                {'carrier': '神'},
                {'carrier': '戸'},
            ],
            [
                understand('s2-listen-aeru', 'listen', [AERU], [HARERU], [BENKYOU]),
                understand('s2-read-tomodachi', 'read', [TOMODACHI], [MANIAU], [AERU]),
                p.carrier_q('s2-carrier-kobe', 'kobe', ['kobe', 'okayama', 'town']),
                p.write(
                    's2-write-aeru',
                    'to-ii',
                    '{again-adv}{aeru}{toiidesune}',
                    'Katakan ke teman: “Semoga kita bisa bertemu lagi.”',
                    'Tell a friend: “I hope we can meet again.”',
                ),
                p.write(
                    's2-write-hareru',
                    'to-ii',
                    '{tomorrow}{hareru-v}{toiidesune}',
                    'Katakan: “Semoga besok cerah.”',
                    'Say: “I hope it is sunny tomorrow.”',
                ),
                p.write(
                    's2-write-maniau',
                    'to-ii',
                    '{shinkansen}に{maniau-v}{toiidesune}',
                    'Katakan ke teman: “Semoga kamu sempat naik shinkansen.”',
                    'Tell a friend: “I hope you make the shinkansen.”',
                ),
                match('s2-match-hope', groups['hope']),
            ],
        ),
        step(
            'three',
            'Padahal',
            'Even though',
            [
                {'words': [*groups['but'], 'nareta', 'mukaeru-v', 'mukaeni']},
                p.pattern(
                    'noni-padahal',
                    'Pakai のに untuk hasil yang tidak sesuai harapan: やくそくしたのに、ともだちはきませんでした.',
                    'Use のに for an outcome you did not expect: やくそくしたのに、ともだちはきませんでした.',
                    YAKUSOKU,
                    NARETA,
                ),
                {'carrier': '世'},
                {'carrier': '迎'},
            ],
            [
                understand('s3-listen-yakusoku', 'listen', [YAKUSOKU], [TEST], [AERU]),
                understand('s3-read-tenki', 'read', [TENKI], [NARETA], [YAKUSOKU]),
                p.carrier_q('s3-carrier-osewa', 'osewaninarimashita', ['osewaninarimashita', 'zannen', 'thanks-past']),
                p.carrier_q('s3-carrier-mukaeru', 'mukaeru-v', ['mukaeru-v', 'nareru-v', 'hikkosu-v']),
                p.write(
                    's3-write-yakusoku',
                    'noni-padahal',
                    '{yakusokushita}{noni}[、]{friend}は{kimasendeshita}',
                    'Katakan: “Padahal sudah janji, teman saya tidak datang.”',
                    'Say: “Even though we promised, my friend did not come.”',
                ),
                p.write(
                    's3-write-test',
                    'noni-padahal',
                    '{benkyoushita}{noni}[、]{test-n}は{dame-na}でした',
                    'Katakan: “Padahal sudah belajar, tesnya gagal.”',
                    'Say: “Even though I studied, I failed the test.”',
                ),
                p.write(
                    's3-write-nareta',
                    'noni-padahal',
                    '{kobe}に{nareta}{noni}[、]{hikkosu-v}{kotoninarimashita}',
                    'Katakan: “Padahal sudah terbiasa dengan Kobe, saya harus pindah.”',
                    'Say: “Just when I got used to Kobe, I have to move.”',
                ),
                match('s3-match-but', groups['but']),
                match('s3-match-bye', groups['bye']),
                understand('s3-listen-osewa', 'listen', [OSEWA], [MUKAE], [TENKI]),
            ],
        ),
        step(
            'four',
            'Hari terakhir',
            'The last day',
            [],
            [
                understand('s4-listen-mix', 'listen', [SHASHIN, AERU], [ROKKOU, HARERU], [HAYAKU, MANIAU]),
                understand('s4-read-mix', 'read', [NARETA, TOMODACHI], [TEST, AERU], [YAKUSOKU, HARERU]),
                understand('s4-read-mukae', 'read', [MUKAE], [OSEWA], [TENKI]),
                p.write(
                    's4-write-rokkou',
                    'ba-yokatta',
                    '{rokkousan}にも{ikeba}{good-past}',
                    'Katakan: “Seharusnya saya pergi ke Gunung Rokko juga.”',
                    'Say: “I wish I had gone to Mount Rokko too.”',
                ),
                p.write(
                    's4-write-tomodachi',
                    'to-ii',
                    '{new}{town}でも{friend}が{can-v}{toiidesune}',
                    'Katakan ke teman: “Semoga di kota baru kamu juga dapat teman.”',
                    'Tell a friend: “I hope you make friends in the new town too.”',
                ),
                p.write(
                    's4-write-tenki',
                    'noni-padahal',
                    ['{tenki}がよかった{noni}[、]{rain}が{furidashimashita}',
                     '{tenki}が良かった{noni}[、]{rain}が{furidashimashita}'],
                    'Katakan: “Padahal cuacanya bagus, hujan tiba-tiba turun.”',
                    'Say: “Even though the weather was nice, it started to rain.”',
                ),
                match('s4-match-mix', ['motto', 'toiidesune', 'noni', 'osewaninarimashita']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-yokatta',
                    'ba-yokatta',
                    '{motto}{japanese-lang}を{benkyousureba}{good-past}',
                    'Katakan: “Seharusnya saya belajar bahasa Jepang lebih banyak.”',
                    'Say: “I wish I had studied more Japanese.”',
                ),
                p.write(
                    'palm-toii',
                    'to-ii',
                    '{again-adv}{aeru}{toiidesune}',
                    'Katakan ke teman: “Semoga kita bisa bertemu lagi.”',
                    'Tell a friend: “I hope we can meet again.”',
                ),
                p.write(
                    'palm-noni',
                    'noni-padahal',
                    '{kobe}に{nareta}{noni}[、]{hikkosu-v}{kotoninarimashita}',
                    'Katakan: “Padahal sudah terbiasa dengan Kobe, saya harus pindah.”',
                    'Say: “Just when I got used to Kobe, I have to move.”',
                ),
                understand('palm-read', 'read', [HAYAKU, TEST], [SHASHIN, HARERU], [ROKKOU, YAKUSOKU]),
                understand('palm-listen', 'listen', [BENKYOU, MANIAU], [AERU, TENKI], [TOMODACHI, NARETA]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-yokatta',
                    'ba-yokatta',
                    '{photo}を{motto}{toreba}{good-past}',
                    'Katakan: “Seharusnya saya memotret lebih banyak.”',
                    'Say: “I wish I had taken more photos.”',
                ),
                p.write(
                    'rev-toii',
                    'to-ii',
                    '{tomorrow}{hareru-v}{toiidesune}',
                    'Katakan: “Semoga besok cerah.”',
                    'Say: “I hope it is sunny tomorrow.”',
                ),
                p.write(
                    'rev-noni',
                    'noni-padahal',
                    '{yakusokushita}{noni}[、]{friend}は{kimasendeshita}',
                    'Katakan: “Padahal sudah janji, teman saya tidak datang.”',
                    'Say: “Even though we promised, my friend did not come.”',
                ),
                understand('rev-read-test', 'read', [TEST], [TENKI], [MANIAU]),
                understand('rev-listen-osewa', 'listen', [OSEWA], [MUKAE], [AERU]),
                understand('rev-listen', 'listen', [BENKYOU, HARERU], [SHASHIN, NARETA], [HAYAKU, YAKUSOKU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw76():
    """Bangun Paw 76 (spesifikasi sumber Pemetaan Kobe Paw 68) secara bersih."""
    return _build()
