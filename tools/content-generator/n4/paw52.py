"""Paw 52 (Kota 3 Okayama · Tahap 8 · Rendah Hati dan Pamitan): Baru Saja & Sampai Jumpa, Okayama (〜ところ / 〜たばかり / 〜あいだに).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-52 ← k2-u16):
- 3 pola tata bahasa: `tokoro`, `ta-bakari`, `aida-ni`.
- 6 kanji N4 baru: 始 (始まる), 終 (終わる), 着 (着く), 発 (出発), 次 (次), 別 (別れる).
- 27 kosakata kunci blueprint (24 kata baru + 3 kata N5/N4 sebelumnya yang dirujuk silang:
  `tsugi` di paw-44, `shinkansen` di paw-37, `thanks` di N5, ditambah bentuk kata kerja
  untuk templat kalimat penanda waktu dan perpisahan di peron Shinkansen menuju Kobe).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-52 ---
        n4_word('hajimaru-v', 'はじまる', 'dimulai (intransitif)', 'to begin, to start (intransitive)', '始まる'),
        n4_word('hajimeru-v', 'はじめる', 'memulai (transitif)', 'to begin, to start (transitive)', '始める'),
        n4_word('owaru-v', 'おわる', 'berakhir, selesai', 'to end, to finish', '終わる'),
        n4_word('tsuku-v', 'つく', 'tiba, sampai', 'to arrive, to reach', '着く'),
        n4_word('shuppatsu', 'しゅっぱつ', 'keberangkatan', 'departure', '出発'),
        n4_word('wakareru-v', 'わかれる', 'berpisah', 'to part, to say farewell', '別れる'),
        n4_word('hoomu', 'ホーム', 'peron stasiun', 'station platform'),
        n4_word('kaisatsu', 'かいさつ', 'gerbang tiket stasiun', 'ticket gate', '改札'),
        n4_word('shiteiseki', 'していせき', 'kursi reservasi', 'reserved seat', '指定席'),
        n4_word('jiyuuseki', 'じゆうせき', 'kursi bebas', 'non-reserved seat', '自由席'),
        n4_word('madogawa', 'まどがわ', 'kursi dekat jendela', 'window seat', '窓側'),
        n4_word('nizukuri', 'にづくり', 'berkemas, mengepak barang', 'packing luggage', '荷造り'),
        n4_word('hikkoshi', 'ひっこし', 'pindahan rumah/kota', 'moving house', '引っ越し'),
        n4_word('omoide', 'おもいで', 'kenangan', 'memories', '思い出'),
        n4_word('osewaninarimashita', 'おせわになりました', 'terima kasih atas bantuan Anda selama ini', 'thank you for everything you have done for me', 'お世話になりました'),
        n4_word('ogenkide', 'おげんきで', 'jaga kesehatan, semoga sehat selalu', 'take care, stay well', 'お元気で'),
        n4_word('mataaimashou', 'またあいましょう', 'sampai jumpa lagi', 'let us meet again', 'また会いましょう'),
        n4_word('kobe', 'こうべ', 'Kobe (Kota 4 tujuan berikutnya)', 'Kobe', '神戸'),
        n4_word('choushi', 'ちょうし', 'kondisi, keadaan', 'condition, state', '調子'),
        n4_word('choudo', 'ちょうど', 'pas, tepat sekali', 'just, exactly'),
        n4_word('sakki', 'さっき', 'tadi, barusan', 'a moment ago, just now'),
        n4_word('mamonaku', 'まもなく', 'sebentar lagi, tidak lama lagi', 'soon, shortly', '間もなく'),
        n4_word('aida', 'あいだ', 'selama, rentang waktu', 'while, during', '間'),
        n4_word('miokuru-v', 'みおくる', 'mengantar keberangkatan', 'to see someone off', '見送る'),
        # --- Bentuk kata kerja untuk templat kalimat tokoro / ta-bakari / aida-ni ---
        form('tokoro', 'ところ', 'saat/titik waktu (baru akan/sedang/baru saja)', 'just about to / in the middle of / just finished'),
        form('bakari', 'ばかり', 'baru saja (secara psikologis)', 'just recently'),
        form('noru-tokoro', 'のるところ', 'baru akan naik', 'just about to board', '乗るところ'),
        form('tsuita', 'ついた', 'telah tiba (bentuk -ta)', 'arrived (plain past)', '着いた'),
        form('owatta', 'おわった', 'telah selesai (bentuk -ta)', 'finished (plain past)', '終わった'),
        form('hajimatta', 'はじまった', 'telah dimulai (bentuk -ta)', 'started (plain past)', '始まった'),
        form('kita-plain', 'きた', 'telah datang (bentuk -ta)', 'came (plain past)', '来た'),
        form('nizukurishiteiru', 'にづくりしている', 'sedang berkemas (biasa)', 'is packing (plain)', '荷造りしている'),
        form('matteiru', 'まっている', 'sedang menunggu (biasa)', 'is waiting (plain)', '待っている'),
        form('notteiru', 'のっている', 'sedang naik (biasa)', 'is riding (plain)', '乗っている'),
        form('shuppatsushimasu', 'しゅっぱつします', 'berangkat (sopan)', 'departs (polite)', '出発します'),
        form('miokurimashita', 'みおくりました', 'mengantar keberangkatan (lampau sopan)', 'saw someone off (polite)', '見送りました'),
        form('wakaremashita', 'わかれました', 'berpisah (lampau sopan)', 'parted ways (polite)', '別れました'),
        form('hajimemasu', 'はじめます', 'memulai (sopan)', 'starts (polite)', '始めます'),
    ]

    p = N4Paw(
        52,
        text('Baru saja & sampai jumpa, Okayama', 'Just now & see you, Okayama'),
        words,
        [],
        {
            'tokoro': {
                'title': 'V(kamus)ところ・Vているところ・Vたところです',
                'reason': text(
                    'Menandai titik tepat suatu kegiatan: V(kamus)ところです (baru akan dilakukan), Vているところです (sedang di tengah-tengah), Vたところです (baru saja selesai detik ini).',
                    'Marks the exact stage of an action: V(dict)ところです (just about to), Vているところです (right in the middle of), Vたところです (just finished this instant).',
                ),
            },
            'ta-bakari': {
                'title': 'Vたばかりです',
                'reason': text(
                    'Menyatakan \"baru saja\" menurut perasaan pembicara — bisa beberapa menit, hari, minggu, atau bulan lalu (mis. 先月来たばかりです = baru datang bulan lalu).',
                    'Means \"just did\" in the speaker\'s subjective sense — whether minutes, days, weeks, or months ago (e.g., 先月来たばかりです = just came last month).',
                ),
            },
            'aida-ni': {
                'title': 'Vているあいだに・Nのあいだに',
                'reason': text(
                    'Pakai 〜あいだに saat suatu kejadian singkat terjadi di tengah rentang waktu kegiatan lain (\"selama saya sedang berkemas / selama menunggu di peron\").',
                    'Use 〜あいだに when an event happens at some point during a span of time (\"while I was packing / while waiting on the platform\").',
                ),
            },
        },
        prev='paw-51',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('始', 'hajimaru-v', 'はじ', 'hajimeru-v'),
        p.make_carrier('終', 'owaru-v', 'お', 'owatta'),
        p.make_carrier('着', 'tsuku-v', 'つ', 'tsuita'),
        p.make_carrier('発', 'shuppatsu', 'はつ', 'shuppatsushimasu'),
        p.make_carrier('次', 'tsugi', 'つぎ'),
        p.make_carrier('別', 'wakareru-v', 'わか', 'wakaremashita'),
    ]

    # --- Langkah 1: tokoro (baru akan, sedang, baru selesai detik ini) ---
    IMA_NORU = L('{now-t}、{shinkansen}に{noru-tokoro}です',
                 'Sekarang saya baru akan naik Shinkansen.',
                 'I am just about to board the Shinkansen right now.', 'tokoro')
    CHOUDO_TSUITA = L('{choudo}{hoomu}に{tsuita}{tokoro}です',
                      'Saya pas baru saja tiba di peron.',
                      'I have just arrived at the platform.', 'tokoro')
    NIZUKURI_TOKORO = L('{now-t}、{hikkoshi}の{nizukurishiteiru}{tokoro}です',
                        'Sekarang saya sedang di tengah-tengah berkemas untuk pindahan.',
                        'Right now I am in the middle of packing for the move.', 'tokoro')
    OWATTA_TOKORO = L('{sakki}{nizukuri}が{owatta}{tokoro}です',
                      'Tadi berkemasnya baru saja selesai.',
                      'Packing just finished a moment ago.', 'tokoro')
    MAMONAKU_SHUPPATSU = L('{mamonaku}{tsugi}の{shinkansen}が{shuppatsushimasu}',
                           'Sebentar lagi Shinkansen berikutnya akan berangkat.',
                           'The next Shinkansen will depart shortly.', 'tokoro')
    HAJIMARU_KOBE = L('{kobe}での{new}{seikatsu-placeholder}', '', '', 'tokoro') if False else L(
        '{kobe}で{new}{keikaku}を{hajimemasu}',
        'Saya akan memulai rencana baru di Kobe.',
        'I will start a new plan in Kobe.',
        'tokoro',
    )

    # --- Langkah 2: ta-bakari & aida-ni (baru saja secara psikologis & selama rentang waktu) ---
    SENGETSU_BAKARI = L('{okayama}へ{last-month}{kita-plain}{bakari}です',
                        'Rasanya baru bulan lalu saya datang ke Okayama.',
                        'It feels like I just came to Okayama last month.', 'ta-bakari')
    HAJIMATTA_BAKARI = L('{okyakusama}との{kaiwa}は{hajimatta}{bakari}です',
                         'Obrolan dengan tamu baru saja dimulai.',
                         'The conversation with the guest just started.', 'ta-bakari')
    KAI_TSUITA_BAKARI = L('{kaisatsu}を{tsuita}{bakari}の{friend}が{miokurimashita}',
                          'Teman yang baru saja tiba di gerbang tiket ikut mengantar keberangkatan.',
                          'My friend who just arrived at the ticket gate saw me off.', 'ta-bakari')
    MATSU_AIDANI = L('{hoomu}で{matteiru}{aida}に、{kibidango}を{katte}おきました',
                     'Selama menunggu di peron, saya sempat membeli kibidango terlebih dahulu.',
                     'While waiting on the platform, I bought kibidango in advance.', 'aida-ni')
    NIZUKURI_AIDANI = L('{nizukurishiteiru}{aida}に、{omoide}の{photo}が{miemasu}',
                        'Selama berkemas, foto-foto kenangan terlihat lagi.',
                        'While packing, photos full of memories come into view.', 'aida-ni')
    NORU_AIDANI = L('{shinkansen}に{notteiru}{aida}に、{madogawa}の{shiteiseki}で{yukkuri}します',
                    'Selama naik Shinkansen, saya bersantai di kursi reservasi dekat jendela.',
                    'While riding the Shinkansen, I relax in the reserved window seat.', 'aida-ni')

    # --- Langkah 3: kontras 〜たところ vs 〜たばかり & perpisahan di Stasiun Okayama ---
    OSEWA_LINE = L('{okayama}では{osewaninarimashita}、{ogenkide}',
                   'Terima kasih atas segala bantuan selama di Okayama; semoga sehat selalu.',
                   'Thank you for everything in Okayama; please stay well.', 'aida-ni')
    MATA_KOBE = L('{kaisatsu}で{friend}と{wakaremashita}、{mataaimashou}',
                  'Saya berpisah dengan teman di gerbang tiket; sampai jumpa lagi.',
                  'I parted ways with my friend at the ticket gate; let us meet again.', 'tokoro')
    JIYUUSEKI_LINE = L('{shiteiseki}ではなく{jiyuuseki}ですが、{choushi}は{good}です',
                       'Bukan kursi reservasi melainkan kursi bebas, tapi kondisinya nyaman.',
                       'It is a non-reserved seat rather than reserved, but it feels good.', 'ta-bakari')
    OMOIDE_OKAYAMA = L('{okayama}の{omoide}は{sakki}{hajimatta}{bakari}のようです',
                       'Kenangan di Okayama rasanya seperti baru saja dimulai tadi.',
                       'My memories of Okayama feel as if they just began a moment ago.', 'ta-bakari')
    SHUPPATSU_AIDANI = L('{shuppatsu}の{aida}に、{friend}が{hoomu}で{miokurimashita}',
                         'Saat keberangkatan, teman mengantar saya dari peron.',
                         'During departure, my friend saw me off from the platform.', 'aida-ni')

    groups = {
        'timing': ['hajimaru-v', 'hajimeru-v', 'owaru-v', 'tsuku-v', 'shuppatsu', 'wakareru-v'],
        'station': ['hoomu', 'kaisatsu', 'shiteiseki', 'jiyuuseki', 'madogawa'],
        'moving': ['nizukuri', 'hikkoshi', 'omoide', 'kobe', 'miokuru-v'],
        'farewell': ['osewaninarimashita', 'ogenkide', 'mataaimashou', 'choushi'],
        'adverbs': ['choudo', 'sakki', 'mamonaku', 'aida'],
        'forms-a': ['tokoro', 'bakari', 'noru-tokoro', 'tsuita', 'owatta', 'hajimatta', 'kita-plain'],
        'forms-b': ['nizukurishiteiru', 'matteiru', 'notteiru', 'shuppatsushimasu', 'miokurimashita', 'wakaremashita', 'hajimemasu'],
    }

    steps = [
        step(
            'one',
            'Baru akan, sedang & baru selesai',
            'About to, in the middle of, just finished',
            [
                {'words': [*groups['timing'], *groups['adverbs'], *groups['forms-a'], 'hoomu', 'nizukuri', 'hikkoshi', 'kobe', 'nizukurishiteiru', 'shuppatsushimasu', 'hajimemasu']},
                p.pattern(
                    'tokoro',
                    'Pakai ところです untuk titik waktu kegiatan: のるところです (baru akan naik), にづくりしているところです (sedang berkemas), ついたところです (baru saja tiba detik ini).',
                    'Use ところです for the exact stage of an action: のるところです (about to board), にづくりしているところです (packing right now), ついたところです (just arrived).',
                    IMA_NORU,
                    CHOUDO_TSUITA,
                ),
                {'carrier': '始'},
                {'carrier': '終'},
                {'carrier': '着'},
            ],
            [
                understand('s1-listen-noru', 'listen', [IMA_NORU], [CHOUDO_TSUITA], [NIZUKURI_TOKORO]),
                understand('s1-read-owatta', 'read', [OWATTA_TOKORO], [MAMONAKU_SHUPPATSU], [HAJIMARU_KOBE]),
                p.carrier_q('s1-carrier-hajimaru', 'hajimaru-v', ['hajimaru-v', 'owaru-v', 'tsuku-v']),
                p.carrier_q('s1-carrier-owaru', 'owaru-v', ['owaru-v', 'hajimaru-v', 'wakareru-v']),
                p.carrier_q('s1-carrier-tsuku', 'tsuku-v', ['tsuku-v', 'hajimeru-v', 'owaru-v']),
                p.write(
                    's1-write-noru',
                    'tokoro',
                    '{now-t}、{shinkansen}に{noru-tokoro}です',
                    'Laporkan posisimu: sekarang saya baru akan naik Shinkansen.',
                    'Report your timing: I am just about to board the Shinkansen right now.',
                ),
                p.write(
                    's1-write-tsuita',
                    'tokoro',
                    '{choudo}{hoomu}に{tsuita}{tokoro}です',
                    'Katakan: saya pas baru saja tiba di peron.',
                    'Say: I have just arrived at the platform.',
                ),
                match('s1-match-timing', groups['timing']),
                match('s1-match-adverbs', groups['adverbs']),
            ],
        ),
        step(
            'two',
            'Baru saja & selama...',
            'Just recently & while...',
            [
                {'words': ['kaisatsu', 'shiteiseki', 'jiyuuseki', 'madogawa', 'omoide', 'miokuru-v', *groups['farewell'], 'matteiru', 'notteiru', 'miokurimashita', 'wakaremashita']},
                p.pattern(
                    'ta-bakari',
                    'Pakai Vたばかりです untuk \"baru saja\" secara perasaan, meskipun sudah lewat berminggu-minggu atau berbulan-bulan: せんげつきたばかりです.',
                    'Use Vたばかりです for \"just recently\" in a subjective sense, even weeks or months later: せんげつきたばかりです.',
                    SENGETSU_BAKARI,
                    HAJIMATTA_BAKARI,
                ),
                p.pattern(
                    'aida-ni',
                    'Pakai 〜あいだに saat suatu hal terjadi di tengah kegiatan yang sedang berlangsung: ホームでまっているあいだに、きびだんごをかっておきました.',
                    'Use 〜あいだに when something happens during another ongoing period: ホームでまっているあいだに、きびだんごをかっておきました.',
                    MATSU_AIDANI,
                    NIZUKURI_AIDANI,
                ),
                {'carrier': '発'},
                {'carrier': '次'},
                {'carrier': '別'},
            ],
            [
                understand('s2-listen-bakari', 'listen', [SENGETSU_BAKARI], [HAJIMATTA_BAKARI], [KAI_TSUITA_BAKARI]),
                understand('s2-read-aidani', 'read', [MATSU_AIDANI], [NIZUKURI_AIDANI], [NORU_AIDANI]),
                p.carrier_q('s2-carrier-shuppatsu', 'shuppatsu', ['shuppatsu', 'kaisatsu', 'hikkoshi']),
                p.carrier_q('s2-carrier-tsugi', 'tsugi', ['tsugi', 'aida', 'omoide']),
                p.carrier_q('s2-carrier-wakareru', 'wakareru-v', ['wakareru-v', 'miokuru-v', 'tsuku-v']),
                p.write(
                    's2-write-bakari',
                    'ta-bakari',
                    '{okayama}へ{last-month}{kita-plain}{bakari}です',
                    'Ungkapkan: rasanya baru bulan lalu saya datang ke Okayama.',
                    'Express: it feels like I just came to Okayama last month.',
                ),
                p.write(
                    's2-write-aidani',
                    'aida-ni',
                    '{hoomu}で{matteiru}{aida}に、{kibidango}を{katte}おきました',
                    'Ceritakan: selama menunggu di peron, saya sempat membeli kibidango terlebih dahulu.',
                    'Say: while waiting on the platform, I bought kibidango in advance.',
                ),
                match('s2-match-station', groups['station']),
                match('s2-match-moving', groups['moving']),
            ],
        ),
        step(
            'three',
            'たところ vs たばかり & pamitan',
            'Just finished vs recently & farewells',
            [],
            [
                understand('s3-listen-osewa', 'listen', [OSEWA_LINE], [MATA_KOBE], [SHUPPATSU_AIDANI]),
                understand('s3-read-omoide', 'read', [OMOIDE_OKAYAMA], [JIYUUSEKI_LINE], [NORU_AIDANI]),
                p.write(
                    's3-write-osewa',
                    'aida-ni',
                    '{okayama}では{osewaninarimashita}、{ogenkide}',
                    'Berpamitan hangat: terima kasih atas segala bantuan selama di Okayama; semoga sehat selalu.',
                    'Say a warm farewell: thank you for everything in Okayama; please stay well.',
                ),
                p.write(
                    's3-write-nizukuri',
                    'tokoro',
                    '{sakki}{nizukuri}が{owatta}{tokoro}です',
                    'Katakan: tadi berkemasnya baru saja selesai.',
                    'Say: packing just finished a moment ago.',
                ),
                match('s3-match-farewell', groups['farewell']),
                match('s3-match-forms-a', groups['forms-a']),
                match('s3-match-forms-b', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Peron Shinkansen Okayama',
            'Okayama Shinkansen platform',
            [],
            [
                understand('s4-listen-platform1', 'listen', [MAMONAKU_SHUPPATSU, OSEWA_LINE], [IMA_NORU, MATA_KOBE], [CHOUDO_TSUITA, SHUPPATSU_AIDANI]),
                understand('s4-read-platform2', 'read', [SENGETSU_BAKARI, NORU_AIDANI], [OMOIDE_OKAYAMA, NIZUKURI_AIDANI], [JIYUUSEKI_LINE, HAJIMARU_KOBE]),
                p.write(
                    's4-write-shuppatsu',
                    'tokoro',
                    '{mamonaku}{tsugi}の{shinkansen}が{shuppatsushimasu}',
                    'Katakan: sebentar lagi Shinkansen berikutnya akan berangkat.',
                    'Say: the next Shinkansen will depart shortly.',
                ),
                p.write(
                    's4-write-mata',
                    'tokoro',
                    '{kaisatsu}で{friend}と{wakaremashita}、{mataaimashou}',
                    'Ceritakan: saya berpisah dengan teman di gerbang tiket; sampai jumpa lagi.',
                    'Say: I parted ways with my friend at the ticket gate; let us meet again.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Akhir Okayama',
            'Okayama final challenge',
            [],
            [
                p.write(
                    'palm-tokoro',
                    'tokoro',
                    '{now-t}、{shinkansen}に{noru-tokoro}です',
                    'Laporkan posisimu: sekarang saya baru akan naik Shinkansen.',
                    'Report your timing: I am just about to board the Shinkansen right now.',
                ),
                p.write(
                    'palm-bakari',
                    'ta-bakari',
                    '{okayama}へ{last-month}{kita-plain}{bakari}です',
                    'Ungkapkan: rasanya baru bulan lalu saya datang ke Okayama.',
                    'Express: it feels like I just came to Okayama last month.',
                ),
                p.write(
                    'palm-aidani',
                    'aida-ni',
                    '{hoomu}で{matteiru}{aida}に、{kibidango}を{katte}おきました',
                    'Ceritakan: selama menunggu di peron, saya sempat membeli kibidango terlebih dahulu.',
                    'Say: while waiting on the platform, I bought kibidango in advance.',
                ),
                understand('palm-listen', 'listen', [OSEWA_LINE, OWATTA_TOKORO], [MAMONAKU_SHUPPATSU, OMOIDE_OKAYAMA], [MATA_KOBE, NORU_AIDANI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-tokoro',
                    'tokoro',
                    '{choudo}{hoomu}に{tsuita}{tokoro}です',
                    'Katakan: saya pas baru saja tiba di peron.',
                    'Say: I have just arrived at the platform.',
                ),
                p.write(
                    'rev-bakari',
                    'ta-bakari',
                    '{okyakusama}との{kaiwa}は{hajimatta}{bakari}です',
                    'Ceritakan: obrolan dengan tamu baru saja dimulai.',
                    'Say: the conversation with the guest just started.',
                ),
                p.write(
                    'rev-aidani',
                    'aida-ni',
                    '{nizukurishiteiru}{aida}に、{omoide}の{photo}が{miemasu}',
                    'Ceritakan: selama berkemas, foto-foto kenangan terlihat lagi.',
                    'Say: while packing, photos full of memories come into view.',
                ),
                understand('rev-listen', 'listen', [OSEWA_LINE, SENGETSU_BAKARI], [IMA_NORU, MATSU_AIDANI], [MATA_KOBE, HAJIMARU_KOBE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw52():
    """Bangun Paw 52 (Kota 3 Okayama · Tahap 8) secara bersih."""
    return _build()
