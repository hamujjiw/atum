"""Paw 64 (Kota 4 Kobe · Tahap 6 · Siaga & Kerja Bakti): Terpaksa & Baru Hendak (〜させられる / 〜ようとする / 〜ようとしない).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-64 ← k4-u12):
- 3 pola tata bahasa: `shieki-ukemi`, `you-to-suru`, `you-to-shinai`.
- 6 kanji baru slot 12 Kobe (`kanji_kobe.py`): 洗 (洗う), 起 (起きる), 歌 (歌う), 忙 (忙しい), 仕 (仕事), 業 (作業).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `wash-v`, `wake-v`, `utau-v`, `sun`, `morning-t`, `park`, `friend`, `rain`, `go-out-v`, `house`, `room`, `everyone`, `hayaku`, `today`, `station`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-64 ---
        kobe_word('kusatori', 'くさとり', 'mencabut rumput', 'weeding', '草取り'),
        kobe_word('gomihiroi', 'ごみひろい', 'memungut sampah', 'trash pickup', 'ごみ拾い'),
        kobe_word('rajiotaisou', 'ラジオたいそう', 'senam radio pagi', 'morning radio calisthenics', 'ラジオ体操'),
        kobe_word('atokatazuke', 'あとかたづけ', 'membereskan setelah acara', 'cleaning up afterward', '後片付け'),
        kobe_word('narabu-v', 'ならぶ', 'berbaris, antre', 'to line up, to queue', '並ぶ'),
        kobe_word('iyaiya', 'いやいや', 'dengan ogah-ogahan, terpaksa', 'reluctantly, unwillingly'),
        kobe_word('kekkyoku', 'けっきょく', 'akhirnya, ujung-ujungnya', 'in the end, after all', '結局'),
        kobe_word('sonotoki', 'そのとき', 'pada saat itu', 'at that time', 'その時'),
        kobe_word('nakanaka', 'なかなか', 'sulit, tak kunjung (+negatif)', 'not easily, hardly'),
        kobe_word('isogashii-a', 'いそがしい', 'sibuk', 'busy', '忙しい'),
        kobe_word('shigoto', 'しごと', 'pekerjaan', 'work, job', '仕事'),
        kobe_word('sagyou', 'さぎょう', 'pekerjaan lapangan, tugas kerja bakti', 'task, field work', '作業'),
        kobe_word('katadukeru-v', 'かたづける', 'membereskan, merapikan', 'to tidy up, to put away', '片付ける'),
        kobe_word('hakobu-kobe', 'はこぶ', 'mengangkut, memindahkan', 'to carry, to transport', '運ぶ'),
        kobe_word('makaseru-k64', 'まかせる', 'menyerahkan (tugas), mempercayakan', 'to leave to someone, to entrust', '任せる'),
        # --- Kata bentukan untuk pola させられる / ようとする / ようとしない ---
        form('saserareta', 'させられた', 'dipaksa melakukan (lampau biasa)', 'was made to do (plain past)'),
        form('saseraremashita', 'させられました', 'dipaksa melakukan (lampau sopan)', 'was made to do (polite past)'),
        form('matasaremashita-k64', 'またされました', 'terpaksa menunggu lama (sopan)', 'was made to wait (polite)', '待たされました'),
        form('ikasaremashita', 'いかされました', 'terpaksa disuruh pergi (sopan)', 'was made to go (polite)', '行かされました'),
        form('arawasaremashita', 'あらわされました', 'terpaksa disuruh mencuci (sopan)', 'was made to wash (polite)', '洗わされました'),
        form('utawasaremashita', 'うたわされました', 'terpaksa disuruh bernyanyi (sopan)', 'was made to sing (polite)', '歌わされました'),
        form('hanasaseraremashita', 'はなさせられました', 'terpaksa disuruh berbicara (sopan)', 'was made to speak (polite)', '話させられました'),
        form('kakaremashita-k64', 'かかれました', 'ditulis (pasif sopan)', 'was written (passive polite)', '書かれました'),
        form('kakasemashita-k64', 'かかせました', 'menyuruh menulis (kausatif sopan)', 'made someone write (causative polite)', '書かせました'),
        form('kakasaremashita-k64', 'かかされました', 'terpaksa disuruh menulis (kausatif-pasif sopan)', 'was forced to write (causative-passive polite)', '書かされました'),
        form('dekakeyou', 'でかけよう', 'hendak keluar rumah (volisional)', 'about to go out (volitional)', '出かけよう'),
        form('okiyou', 'おきよう', 'hendak bangun (volisional)', 'about to wake up (volitional)', '起きよう'),
        form('hakobou', 'はこぼう', 'hendak mengangkut (volisional)', 'about to carry (volitional)', '運ぼう'),
        form('katadukeyou', 'かたづけよう', 'hendak membereskan (volisional)', 'about to tidy up (volitional)', '片付けよう'),
        form('tetsudaou', 'てつだおう', 'hendak membantu (volisional)', 'try to help (volitional)', '手伝おう'),
        form('narabou', 'ならぼう', 'hendak berbaris (volisional)', 'about to line up (volitional)', '並ぼう'),
        form('kimashita-k64', 'きました', 'datang (lampau sopan)', 'came (polite past)', '来ました'),
        form('furimashita-k64', 'ふりました', 'turun hujan (lampau sopan)', 'rained (polite past)', '降りました'),
        form('owaranai-k64', 'おわりません', 'tidak selesai (sopan)', 'does not finish (polite)', '終わりません'),
        form('hanashita-k64', 'はなした', 'berbicara (lampau biasa)', 'spoke (plain past)', '話した'),
    ]

    p = KobePaw(
        64,
        text('Terpaksa & baru hendak', 'Causative-passive & about to'),
        words,
        [],
        {
            'shieki-ukemi': {
                'title': 'Vさせられます・V(a)されます',
                'reason': text(
                    'Pakai bentuk kausatif-pasif untuk menyatakan kamu disuruh atau terpaksa melakukan sesuatu (Gol. 2 & する: させられる; Gol. 1 disingkat -(a)される kecuali akhir す tetap させられる, mis. 話させられる).',
                    'Use causative-passive to say you were made or forced to do something (Group 2 & する: させられる; Group 1 shortens to -(a)される except -す verbs which stay させられる, e.g., 話させられる).',
                ),
            },
            'you-to-suru': {
                'title': 'V(volisional)とします・としたとき',
                'reason': text(
                    'Pakai bentuk volisional + とする / としたとき untuk saat baru hendak memulai suatu tindakan ketika hal lain terjadi, atau berusaha melakukan sesuatu.',
                    'Use volitional form + とする / としたとき for being right about to do something when another event happens, or trying hard to do something.',
                ),
            },
            'you-to-shinai': {
                'title': 'V(volisional)としません・なかなか〜ない',
                'reason': text(
                    'Pakai V(volisional)としません saat seseorang sama sekali tidak mau berusaha melakukannya, dan なかなか + negatif untuk hal yang tak kunjung selesai atau berhasil.',
                    'Use V(volitional)としません when someone refuses to even try doing something, and なかなか + negative for something that will not easily finish or happen.',
                ),
            },
        },
        prev='paw-63',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('洗', 'wash-v', 'あら'),
        p.make_carrier('起', 'wake-v', 'お'),
        p.make_carrier('歌', 'utau-v', 'うた'),
        p.make_carrier('忙', 'isogashii-a', 'いそが'),
        p.make_carrier('仕', 'shigoto', 'し'),
        p.make_carrier('業', 'sagyou', 'ぎょう'),
    ]

    # --- Langkah 1: shieki-ukemi (terpaksa ikut kerja bakti Minggu pagi) ---
    KUSATORI_SU = L('{sun}の{morning-t}、{kusatori}を{saseraremashita}',
                    'Pada Minggu pagi saya terpaksa disuruh mencabut rumput.',
                    'On Sunday morning I was made to do weeding.', 'shieki-ukemi')
    GOMI_SU = L('{iyaiya}{park}の{gomihiroi}を{saseraremashita}',
                'Dengan ogah-ogahan saya disuruh memungut sampah di taman.',
                'I was reluctantly made to pick up trash in the park.', 'shieki-ukemi')
    MATA_SU = L('{park}で{narabu-v}とき、ながく{matasaremashita-k64}',
                'Saat berbaris di taman, saya terpaksa menunggu lama.',
                'When lining up at the park, I was made to wait a long time.', 'shieki-ukemi')
    ARAWA_SU = L('{atokatazuke}のあとで、みんなに{arawasaremashita}',
                 'Setelah beres-beres, saya disuruh semua orang mencuci peralatan.',
                 'After cleaning up, everyone made me wash the tools.', 'shieki-ukemi')
    UTAWA_SU = L('{rajiotaisou}のまえに、おおきく{utawasaremashita}',
                 'Sebelum senam radio pagi, saya terpaksa disuruh menyanyi keras.',
                 'Before morning radio calisthenics, I was made to sing loudly.', 'shieki-ukemi')
    IKA_SU = L('{isogashii-a}のに、{station}まで{ikasaremashita}',
               'Padahal sedang sibuk, saya disuruh pergi sampai ke stasiun.',
               'Even though I was busy, I was made to go all the way to the station.', 'shieki-ukemi')

    # --- Langkah 2: you-to-suru & you-to-shinai (baru hendak keluar & tak kunjung mau/selesai) ---
    DEKAKE_TO = L('{house}を{dekakeyou}としたとき、{friend}が{kimashita-k64}',
                  'Persis saat saya baru hendak keluar rumah, teman datang.',
                  'Just as I was about to leave the house, my friend arrived.', 'you-to-suru')
    OKIRU_TO = L('{hayaku}{okiyou}としたとき、{rain}が{furimashita-k64}',
                 'Saat saya baru hendak bangun pagi-pagi, hujan turun.',
                 'Just as I was about to wake up early, it started raining.', 'you-to-suru')
    HAKOBU_TO = L('{sagyou}のあとで{hakobou}としましたが、おもかったです',
                  'Setelah kerja lapangan saya berusaha mengangkutnya, tetapi berat.',
                  'After the field work I tried to carry it, but it was heavy.', 'you-to-suru')
    NARABU_TO = L('{sonotoki}{narabou}としましたが、{shigoto}がはじまりました',
                  'Pada saat itu saya hendak berbaris, tetapi pekerjaan sudah dimulai.',
                  'At that time I was about to line up, but the work started.', 'you-to-suru')
    TETSUDAU_SHINAI = L('{friend}は{atokatazuke}を{tetsudaou}としません',
                        'Teman tidak mau berusaha membantu membereskan setelah acara.',
                        'My friend will not even try to help clean up afterward.', 'you-to-shinai')
    KATADUKE_SHINAI = L('{room}を{katadukeyou}としないので、{makaseru-k64}ことができません',
                        'Karena dia tidak mau berusaha merapikan kamar, saya tidak bisa menyerahkannya padanya.',
                        'Because they will not even try to tidy the room, I cannot leave it to them.', 'you-to-shinai')
    NAKANAKA_SHINAI = L('{isogashii-a}{shigoto}が{nakanaka}{owaranai-k64}',
                        'Pekerjaan yang sibuk ini tak kunjung selesai.',
                        'This busy work will not finish anytime soon.', 'you-to-shinai')

    # --- Langkah 3: Kontras G9 (pasif vs kausatif vs kausatif-pasif & akhir す) ---
    CONTRAST_UKEMI = L('{shigoto}のメモが{kakaremashita-k64}',
                       'Catatan pekerjaan itu telah ditulis (pasif: dikenai tindakan).',
                       'The work memo was written (passive: underwent the action).', 'shieki-ukemi')
    CONTRAST_SHIEKI = L('{teacher}が{everyone}にメモを{kakasemashita-k64}',
                        'Guru menyuruh semua orang menulis catatan (kausatif: menyuruh).',
                        'The teacher had everyone write a memo (causative: made others do).', 'shieki-ukemi')
    CONTRAST_SHIEKI_UKEMI = L('{iyaiya}{sagyou}のメモを{kakasaremashita-k64}',
                              'Dengan ogah-ogahan saya terpaksa disuruh menulis catatan tugas (kausatif-pasif).',
                              'I was reluctantly forced to write the task memo (causative-passive).', 'shieki-ukemi')
    CONTRAST_SU_VERB = L('{everyone}のまえで{hanasaseraremashita}',
                         'Saya terpaksa disuruh berbicara di depan semua orang (akhir す tetap させられる).',
                         'I was made to speak in front of everyone (-す verbs keep させられる).', 'shieki-ukemi')

    # --- Langkah 4: Kerja bakti Minggu pagi bersama Miko ---
    MIKO_1 = L('{today}{dekakeyou}としたとき、{rajiotaisou}と{kusatori}を{saseraremashita}',
               'Hari ini pas saya baru hendak keluar, saya malah disuruh ikut senam radio dan cabut rumput.',
               'Today just as I was about to head out, I was made to do radio calisthenics and weeding.', 'shieki-ukemi')
    MIKO_2 = L('{kekkyoku}{sonotoki}{gomihiroi}もして、{sagyou}が{nakanaka}{owaranai-k64}',
               'Ujung-ujungnya saat itu saya memungut sampah juga, dan tugasnya tak kunjung selesai.',
               'In the end I picked up trash too at that time, and the task will not finish easily.', 'you-to-shinai')
    MIKO_3 = L('{atokatazuke}はみんなに{makaseru-k64}ことにします、もう{isogashii-a}です',
               'Beres-beresnya saya putuskan serahkan ke yang lain, saya sudah sibuk.',
               'I will leave the cleanup to everyone else; I am already busy.', 'you-to-suru')

    groups = {
        'chores': ['kusatori', 'gomihiroi', 'rajiotaisou', 'atokatazuke', 'narabu-v'],
        'adverbs': ['iyaiya', 'kekkyoku', 'sonotoki', 'nakanaka', 'isogashii-a'],
        'tasks': ['shigoto', 'sagyou', 'katadukeru-v', 'hakobu-kobe', 'makaseru-k64'],
        'forms-su': [
            'saserareta', 'saseraremashita', 'matasaremashita-k64', 'ikasaremashita',
            'arawasaremashita', 'utawasaremashita', 'hanasaseraremashita',
            'kakaremashita-k64', 'kakasemashita-k64', 'kakasaremashita-k64',
        ],
        'forms-vol': [
            'dekakeyou', 'okiyou', 'hakobou', 'katadukeyou', 'tetsudaou',
            'narabou', 'kimashita-k64', 'furimashita-k64', 'owaranai-k64', 'hanashita-k64',
        ],
    }

    steps = [
        step(
            'one',
            'Terpaksa ikut kerja bakti',
            'Made to join neighborhood cleanup',
            [
                {'words': [*groups['chores'], 'iyaiya', 'isogashii-a', 'saserareta', 'saseraremashita', 'matasaremashita-k64', 'ikasaremashita', 'arawasaremashita', 'utawasaremashita']},
                p.pattern(
                    'shieki-ukemi',
                    'Pakai bentuk kausatif-pasif Vさせられます / V(a)されます saat kamu terpaksa atau disuruh melakukan sesuatu: にちようびのあさ、くさとりをさせられました.',
                    'Use causative-passive Vさせられます / V(a)されます when you were forced or made to do something: にちようびのあさ、くさとりをさせられました.',
                    KUSATORI_SU,
                    MATA_SU,
                ),
                {'carrier': '洗'},
                {'carrier': '起'},
                {'carrier': '歌'},
            ],
            [
                understand('s1-listen-kusatori', 'listen', [KUSATORI_SU], [GOMI_SU], [MATA_SU]),
                understand('s1-read-arawa', 'read', [ARAWA_SU], [UTAWA_SU], [IKA_SU]),
                p.carrier_q('s1-carrier-arau', 'wash-v', ['wash-v', 'wake-v', 'utau-v']),
                p.carrier_q('s1-carrier-okiru', 'wake-v', ['wake-v', 'wash-v', 'narabu-v']),
                p.carrier_q('s1-carrier-utau', 'utau-v', ['utau-v', 'wash-v', 'wake-v']),
                p.write(
                    's1-write-kusatori',
                    'shieki-ukemi',
                    '{sun}の{morning-t}、{kusatori}を{saseraremashita}',
                    'Katakan bahwa pada Minggu pagi kamu terpaksa disuruh mencabut rumput.',
                    'Say that on Sunday morning you were made to do weeding.',
                ),
                p.write(
                    's1-write-mata',
                    'shieki-ukemi',
                    '{park}で{narabu-v}とき、ながく{matasaremashita-k64}',
                    'Katakan bahwa saat berbaris di taman kamu terpaksa menunggu lama.',
                    'Say that when lining up at the park you were made to wait a long time.',
                ),
                match('s1-match-chores', groups['chores']),
            ],
        ),
        step(
            'two',
            'Baru mau keluar & tak kunjung selesai',
            'About to head out & refuses to try',
            [
                {'words': [*groups['tasks'], 'kekkyoku', 'sonotoki', 'nakanaka', *groups['forms-vol']]},
                p.pattern(
                    'you-to-suru',
                    'Pakai V(volisional)とします / としたとき untuk saat baru hendak melakukan sesuatu ketika hal lain terjadi: いえをでかけようとしたとき、ともだちがきました.',
                    'Use V(volitional)とします / としたとき when you were right about to do something as another event occurred: いえをでかけようとしたとき、ともだちがきました.',
                    DEKAKE_TO,
                    HAKOBU_TO,
                ),
                p.pattern(
                    'you-to-shinai',
                    'Pakai V(volisional)としません untuk "tidak mau berusaha sama sekali", dan なかなか + negatif untuk "tak kunjung ~": いそがしいしごとがなかなかおわりません.',
                    'Use V(volitional)としません for "will not even try", and なかなか + negative for "will not easily ~": いそがしいしごとがなかなかおわりません.',
                    TETSUDAU_SHINAI,
                    NAKANAKA_SHINAI,
                ),
                {'carrier': '忙'},
                {'carrier': '仕'},
                {'carrier': '業'},
            ],
            [
                understand('s2-listen-dekake', 'listen', [DEKAKE_TO], [OKIRU_TO], [HAKOBU_TO]),
                understand('s2-read-shinai', 'read', [TETSUDAU_SHINAI], [KATADUKE_SHINAI], [NAKANAKA_SHINAI]),
                p.carrier_q('s2-carrier-isogashii', 'isogashii-a', ['isogashii-a', 'shigoto', 'sagyou']),
                p.carrier_q('s2-carrier-shigoto', 'shigoto', ['shigoto', 'sagyou', 'atokatazuke']),
                p.carrier_q('s2-carrier-sagyou', 'sagyou', ['sagyou', 'shigoto', 'kusatori']),
                p.write(
                    's2-write-dekake',
                    'you-to-suru',
                    '{house}を{dekakeyou}としたとき、{friend}が{kimashita-k64}',
                    'Katakan bahwa persis saat kamu baru hendak keluar rumah, teman datang.',
                    'Say that just as you were about to leave the house, your friend arrived.',
                ),
                p.write(
                    's2-write-nakanaka',
                    'you-to-shinai',
                    '{isogashii-a}{shigoto}が{nakanaka}{owaranai-k64}',
                    'Katakan bahwa pekerjaan yang sibuk ini tak kunjung selesai.',
                    'Say that this busy work will not finish anytime soon.',
                ),
                match('s2-match-adverbs', groups['adverbs']),
                match('s2-match-tasks', groups['tasks']),
            ],
        ),
        step(
            'three',
            'Kontras pasif, kausatif & kausatif-pasif',
            'Contrast: passive, causative & causative-passive',
            [
                {'words': ['hanasaseraremashita', 'kakaremashita-k64', 'kakasemashita-k64', 'kakasaremashita-k64']},
            ],
            [
                # Kontras eksplisit G9: pasif (書かれた) vs kausatif (書かせた) vs kausatif-pasif (書かされた) + akhir す (話させられた)
                understand('s3-read-triad-su', 'read', [CONTRAST_SHIEKI_UKEMI], [CONTRAST_SHIEKI], [CONTRAST_UKEMI]),
                understand('s3-listen-su-verb', 'listen', [CONTRAST_SU_VERB], [UTAWA_SU], [ARAWA_SU]),
                understand('s3-read-contrast-shinai', 'read', [KATADUKE_SHINAI], [NARABU_TO], [DEKAKE_TO]),
                p.write(
                    's3-write-triad',
                    'shieki-ukemi',
                    '{iyaiya}{sagyou}のメモを{kakasaremashita-k64}',
                    'Katakan dengan bentuk terpaksa bahwa dengan ogah-ogahan kamu disuruh menulis catatan tugas.',
                    'Say using the forced form that you were reluctantly made to write the task memo.',
                ),
                p.write(
                    's3-write-hanasu',
                    'shieki-ukemi',
                    '{everyone}のまえで{hanasaseraremashita}',
                    'Katakan bahwa kamu terpaksa disuruh berbicara di depan semua orang.',
                    'Say that you were made to speak in front of everyone.',
                ),
                match('s3-match-formssu', groups['forms-su']),
                match('s3-match-formsvol', groups['forms-vol']),
            ],
        ),
        step(
            'four',
            'Kerja bakti Minggu pagi bersama Miko',
            'Sunday morning cleanup with Miko',
            [],
            [
                understand('s4-listen-miko', 'listen', [MIKO_1, MIKO_2], [KUSATORI_SU, NAKANAKA_SHINAI], [DEKAKE_TO, TETSUDAU_SHINAI]),
                understand('s4-read-miko3', 'read', [MIKO_3], [HAKOBU_TO], [GOMI_SU]),
                p.write(
                    's4-write-miko1',
                    'shieki-ukemi',
                    '{today}{dekakeyou}としたとき、{rajiotaisou}と{kusatori}を{saseraremashita}',
                    'Ceritakan kepada Miko bahwa hari ini pas kamu baru hendak keluar, kamu disuruh ikut senam radio dan cabut rumput.',
                    'Tell Miko that today just as you were about to head out, you were made to do radio calisthenics and weeding.',
                ),
                p.write(
                    's4-write-miko2',
                    'you-to-shinai',
                    '{friend}は{atokatazuke}を{tetsudaou}としません',
                    'Katakan bahwa teman tidak mau berusaha membantu membereskan setelah acara.',
                    'Say that your friend will not even try to help clean up afterward.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan kerja bakti Kobe',
            'Kobe cleanup challenge',
            [],
            [
                p.write(
                    'palm-su',
                    'shieki-ukemi',
                    '{iyaiya}{park}の{gomihiroi}を{saseraremashita}',
                    'Katakan bahwa dengan ogah-ogahan kamu disuruh memungut sampah di taman.',
                    'Say that you were reluctantly made to pick up trash in the park.',
                ),
                p.write(
                    'palm-youtosuru',
                    'you-to-suru',
                    '{hayaku}{okiyou}としたとき、{rain}が{furimashita-k64}',
                    'Katakan bahwa saat kamu baru hendak bangun pagi-pagi, hujan turun.',
                    'Say that just as you were about to wake up early, it started raining.',
                ),
                p.write(
                    'palm-youtoshinai',
                    'you-to-shinai',
                    '{room}を{katadukeyou}としないので、{makaseru-k64}ことができません',
                    'Katakan bahwa karena dia tidak mau berusaha merapikan kamar, kamu tidak bisa menyerahkannya padanya.',
                    'Say that because they will not try to tidy the room, you cannot leave it to them.',
                ),
                understand('palm-listen', 'listen', [MIKO_1, CONTRAST_SU_VERB], [KUSATORI_SU, OKIRU_TO], [IKA_SU, KATADUKE_SHINAI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-su',
                    'shieki-ukemi',
                    '{sun}の{morning-t}、{kusatori}を{saseraremashita}',
                    'Katakan bahwa pada Minggu pagi kamu terpaksa disuruh mencabut rumput.',
                    'Say that on Sunday morning you were made to do weeding.',
                ),
                p.write(
                    'rev-youtosuru',
                    'you-to-suru',
                    '{house}を{dekakeyou}としたとき、{friend}が{kimashita-k64}',
                    'Katakan bahwa persis saat kamu baru hendak keluar rumah, teman datang.',
                    'Say that just as you were about to leave the house, your friend arrived.',
                ),
                p.write(
                    'rev-youtoshinai',
                    'you-to-shinai',
                    '{isogashii-a}{shigoto}が{nakanaka}{owaranai-k64}',
                    'Katakan bahwa pekerjaan yang sibuk ini tak kunjung selesai.',
                    'Say that this busy work will not finish anytime soon.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_SHIEKI_UKEMI, MIKO_2], [CONTRAST_UKEMI, MATA_SU], [CONTRAST_SHIEKI, HAKOBU_TO]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw64():
    return _build()


if __name__ == '__main__':
    PAW64 = build_paw64()
    print(PAW64['id'], len(PAW64['words']), [c['char'] for c in PAW64['carriers']])
