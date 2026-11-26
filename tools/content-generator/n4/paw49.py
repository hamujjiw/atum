"""Paw 49 (Kota 3 Okayama · Tahap 7 · Bertanya dan Hormat): Apakah, Bahwa & Karena (〜か / 〜かどうか / 〜のは・のが / 〜ので).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-49 ← k2-u13):
- 3 pola tata bahasa: `ka-dou-ka`, `no-wa-ga`, `node`.
- 6 kanji N4 baru: 知 (知る), 考 (考える), 質 (質問), 問 (質問 / 問題), 調 (調べる), 美 (美術館).
- 27 kosakata kunci blueprint (25 kata baru + 2 kata N4 sebelumnya yang dirujuk silang:
  `bijutsukan` di paw-39 dan `kimeru-v` di paw-41, ditambah bentuk konjugasi untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-49 ---
        n4_word('shiru-v', 'しる', 'mengetahui, mengenal', 'to know', '知る'),
        n4_word('kangaeru-v', 'かんがえる', 'berpikir, memikirkan', 'to think, to consider', '考える'),
        n4_word('shitsumon', 'しつもん', 'pertanyaan', 'question', '質問'),
        n4_word('mondai', 'もんだい', 'masalah, soal', 'problem, question', '問題'),
        n4_word('shiraberu-v', 'しらべる', 'memeriksa, mencari tahu', 'to look up, to check', '調べる'),
        n4_word('tenji', 'てんじ', 'pameran', 'exhibition', '展示'),
        n4_word('sakuhin', 'さくひん', 'karya seni', 'artwork, piece of work', '作品'),
        n4_word('e-art', 'え', 'lukisan, gambar', 'painting, picture', '絵'),
        n4_word('gaido', 'ガイド', 'pemandu wisata/museum', 'guide'),
        n4_word('satsuei', 'さつえい', 'pemotretan, mengambil foto', 'photography, filming', '撮影'),
        n4_word('kinshi', 'きんし', 'dilarang, larangan', 'prohibited, forbidden', '禁止'),
        n4_word('uketsuke', 'うけつけ', 'meja resepsionis, loket informasi', 'reception desk', '受付'),
        n4_word('kaijou', 'かいじょう', 'tempat acara, ruang pameran', 'venue, hall', '会場'),
        n4_word('junban', 'じゅんばん', 'urutan, giliran', 'order, turn', '順番'),
        n4_word('setsumei', 'せつめい', 'penjelasan', 'explanation', '説明'),
        n4_word('riyuu', 'りゆう', 'alasan', 'reason', '理由'),
        n4_word('tashikameru-v', 'たしかめる', 'memastikan, mengecek ulang', 'to confirm, to make sure', '確かめる'),
        n4_word('kizuku-v', 'きづく', 'menyadari', 'to notice, to realize', '気づく'),
        n4_word('machigainai', 'まちがいない', 'tidak salah lagi, pasti benar', 'no doubt, unmistakable', '間違いない'),
        n4_word('ojamashimasu', 'おじゃまします', 'permisi (saat bertamu ke rumah orang)', 'excuse me for intruding', 'お邪魔します'),
        n4_word('temiyage', 'てみやげ', 'buah tangan saat bertamu', 'small gift for a host', '手土産'),
        n4_word('kyoumi', 'きょうみ', 'minat, ketertarikan', 'interest', '興味'),
        n4_word('kansou', 'かんそう', 'kesan, pendapat', 'impression, thoughts', '感想'),
        n4_word('subarashii', 'すばらしい', 'luar biasa, mengagumkan', 'wonderful, splendid', '素晴らしい'),
        n4_word('igaito', 'いがいと', 'ternyata, di luar dugaan', 'surprisingly, unexpectedly', '意外と'),
        # --- Bentuk kata kerja & frasa untuk templat kalimat ---
        form('shitteimasu', 'しっています', 'mengetahui, tahu (sopan)', 'know (polite)', '知っています'),
        form('shitteimasuka', 'しっていますか', 'apakah kamu tahu?', 'do you know?', '知っていますか'),
        form('wakarimasen', 'わかりません', 'tidak tahu, tidak mengerti', 'do not know', '分かりません'),
        form('shirabemasu', 'しらべます', 'mencari tahu, memeriksa (sopan)', 'will check (polite)', '調べます'),
        form('tashikamemasu', 'たしかめます', 'memastikan (sopan)', 'will confirm (polite)', '確かめます'),
        form('kangaemasu', 'かんがえます', 'memikirkan (sopan)', 'will think about (polite)', '考えます'),
        form('aiteiru', 'あいている', 'sedang buka (biasa)', 'is open (plain)', '開いている'),
        form('suki-n4', 'すき', 'suka', 'like, fond of', '好き'),
        form('jouzu-n4', 'じょうず', 'pandai, mahir', 'good at, skillful', '上手'),
        form('oohara', 'おおはらびじゅつかん', 'Museum Seni Ohara', 'Ohara Museum of Art', '大原美術館'),
        form('toreru-n4', 'とれる', 'bisa mengambil (foto)', 'can take (a photo)', '撮れる'),
        form('kikemasu', 'きけます', 'bisa mendengarkan', 'can listen to', '聞けます'),
        form('arimasu-n4', 'あります', 'ada (sopan)', 'there is (polite)', 'あります'),
        form('kimashita-n4', 'きました', 'datang (lampau sopan)', 'came (polite)', '来ました'),
    ]

    p = N4Paw(
        49,
        text('Apakah, bahwa & karena', 'Whether, nominalizing & because'),
        words,
        [],
        {
            'ka-dou-ka': {
                'title': '(tanya biasa)か、〜・(biasa)かどうか、〜',
                'reason': text(
                    'Sisipkan pertanyaan ke dalam kalimat dengan bentuk biasa + か (ada kata tanya: 何時に開くか) atau かどうか (tanpa kata tanya: 開いているかどうか = buka atau tidak).',
                    'Embed a question using plain form + か (with a question word: 何時に開くか) or かどうか (yes/no: 開いているかどうか = whether or not it is open).',
                ),
            },
            'no-wa-ga': {
                'title': 'V(kamus)のは〜です・V(kamus)のが好き／上手です',
                'reason': text(
                    'Tambahkan の sesudah bentuk kamus kata kerja untuk mengubah kegiatan menjadi frasa benda (\"melihat lukisan itu menyenangkan / saya suka melihat karya seni\").',
                    'Add の after a dictionary-form verb to turn an action into a noun phrase (\"looking at paintings is fun / I like viewing artworks\").',
                ),
            },
            'node': {
                'title': '(biasa / Nな)ので、〜',
                'reason': text(
                    'Pakai ので untuk menyatakan alasan yang objektif, halus, dan sopan di tempat umum atau saat bertamu; sesudah kata benda/sifat-na gunakan なので.',
                    'Use ので to give an objective, softer, more polite reason in public or when visiting someone; after a noun or na-adjective, use なので.',
                ),
            },
        },
        prev='paw-48',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('知', 'shiru-v', 'し'),
        p.make_carrier('考', 'kangaeru-v', 'かんが'),
        p.make_carrier('質', 'shitsumon', 'しつ'),
        p.make_carrier('問', 'shitsumon', 'もん', 'mondai'),
        p.make_carrier('調', 'shiraberu-v', 'しら'),
        p.make_carrier('美', 'bijutsukan', 'び', 'oohara'),
    ]

    # --- Langkah 1: ka-dou-ka (pertanyaan sisipan di Museum Seni Kurashiki) ---
    FUNE_NANJI = L('{fune}が{what}{hour-o}に{leave-v}か、{shitteimasuka}',
                   'Apakah kamu tahu kapalnya berangkat jam berapa?',
                   'Do you know what time the boat leaves?', 'ka-dou-ka')
    AITE_KADOUKA = L('{tomorrow}、{bijutsukan}が{aiteiru}かどうか、{shirabemasu}',
                     'Saya akan mencari tahu apakah besok museum seninya buka atau tidak.',
                     'I will check whether the art museum is open tomorrow.', 'ka-dou-ka')
    SATSUEI_KADOUKA = L('{kaijou}で{photo}が{toreru-n4}かどうか、{uketsuke}で{tashikamemasu}',
                        'Saya akan memastikan di resepsionis apakah boleh memotret di ruang pameran.',
                        'I will confirm at reception whether photos can be taken in the venue.', 'ka-dou-ka')
    GAIDO_WAKARANAI = L('{gaido}の{setsumei}が{when-q}か、{wakarimasen}',
                        'Saya tidak tahu kapan penjelasan pemandunya dimulai.',
                        'I do not know when the guide explanation is.', 'ka-dou-ka')
    RIYUU_KANGAERU = L('{mondai}の{riyuu}を{kangaemasu}',
                       'Saya memikirkan alasan dari masalah itu.',
                       'I think about the reason for the problem.', 'ka-dou-ka')
    SHITSUMON_SHIRU = L('{shitsumon}の{junban}を{shitteimasu}',
                        'Saya tahu urutan pertanyaannya.',
                        'I know the order of the questions.', 'ka-dou-ka')

    # --- Langkah 2: no-wa-ga & node (nominalisasi kegiatan & alasan halus) ---
    E_MIRU_SUKI = L('{bijutsukan}で{e-art}を{watch-v}のが{suki-n4}です',
                    'Saya suka melihat lukisan di museum seni.',
                    'I like looking at paintings at the art museum.', 'no-wa-ga')
    SAKUHIN_TANOSHII = L('{oohara}の{sakuhin}を{watch-v}のは{fun-a}です',
                         'Melihat karya seni di Museum Seni Ohara itu menyenangkan.',
                         'Viewing artworks at the Ohara Museum of Art is fun.', 'no-wa-ga')
    GAIDO_JOUZU = L('{gaido}は{tenji}を{setsumei}するのが{jouzu-n4}です',
                    'Pemandunya pandai menjelaskan pameran.',
                    'The guide is good at explaining the exhibition.', 'no-wa-ga')
    SATSUEI_KINSHI = L('{satsuei}は{kinshi}なので、{photo}を{watch-masen}',
                       'Karena pemotretan dilarang, saya tidak memotret di sini.',
                       'Since photography is prohibited, I do not take photos here.', 'node')
    AME_NODE = L('{rain}なので、{oohara}へ{kimashita-n4}',
                 'Karena hujan, saya datang ke Museum Seni Ohara.',
                 'Since it is raining, I came to the Ohara Museum of Art.', 'node')
    KYOU_NODE = L('{tenji}に{kyoumi}が{arimasu-n4}ので、{kurashiki}へ{kimashita-n4}',
                  'Karena tertarik pada pamerannya, saya datang ke Kurashiki.',
                  'Since I am interested in the exhibition, I came to Kurashiki.', 'node')

    # --- Langkah 3: kontras から vs ので & ungkapan bertamu おじゃまします ---
    OJAMA_LINE = L('{ojamashimasu}、{temiyage}に{kibidango}を{motta}',
                   'Permisi masuk; saya membawa kibidango sebagai buah tangan.',
                   'Excuse me for intruding; I brought kibidango as a small gift.', 'node')
    SUBARASHII_KANSOU = L('{tenji}は{igaito}{subarashii}ので、{kansou}を{write-masu}',
                          'Karena pamerannya ternyata luar biasa, saya menulis kesan saya.',
                          'Since the exhibition is surprisingly wonderful, I will write my impressions.', 'node')
    KIZUKU_MACHIGAI = L('{sakuhin}の{riyuu}に{kizuku-v}のは{interesting}です',
                        'Menyadari alasan di balik karya seni itu menarik.',
                        'Noticing the reason behind an artwork is interesting.', 'no-wa-ga')
    MACHIGAINAI_LINE = L('{oohara}が{subarashii}のは{machigainai}です',
                         'Bahwa Museum Seni Ohara luar biasa itu tidak salah lagi.',
                         'There is no doubt that the Ohara Museum of Art is wonderful.', 'no-wa-ga')
    GAIDO_KIKU = L('{uketsuke}で{setsumei}が{kikemasu}ので、{shitsumon}します',
                   'Karena bisa mendengar penjelasan di resepsionis, saya akan bertanya.',
                   'Since we can hear an explanation at reception, I will ask a question.', 'node')

    groups = {
        'info': ['shiru-v', 'kangaeru-v', 'shitsumon', 'mondai', 'shiraberu-v'],
        'museum': ['oohara', 'tenji', 'sakuhin', 'e-art', 'gaido'],
        'rules': ['satsuei', 'kinshi', 'uketsuke', 'kaijou', 'junban'],
        'reason': ['setsumei', 'riyuu', 'tashikameru-v', 'kizuku-v', 'machigainai'],
        'visit': ['ojamashimasu', 'temiyage', 'kyoumi', 'kansou', 'subarashii', 'igaito'],
        'forms-a': ['shitteimasu', 'shitteimasuka', 'wakarimasen', 'shirabemasu', 'tashikamemasu', 'kangaemasu'],
        'forms-b': ['aiteiru', 'suki-n4', 'jouzu-n4', 'toreru-n4', 'kikemasu', 'arimasu-n4', 'kimashita-n4'],
    }

    steps = [
        step(
            'one',
            'Tahu kapan & apakah...',
            'Know when & whether...',
            [
                {'words': [*groups['info'], *groups['forms-a'], 'aiteiru', 'uketsuke', 'kaijou', 'junban', 'gaido', 'setsumei', 'riyuu', 'tashikameru-v', 'toreru-n4']},
                p.pattern(
                    'ka-dou-ka',
                    'Sisipkan pertanyaan dengan bentuk biasa + か (ada kata tanya) atau かどうか (apakah ... atau tidak): びじゅつかんがあいているかどうか、しらべます.',
                    'Embed a question with plain form + か (with a question word) or かどうか (whether or not): びじゅつかんがあいているかどうか、しらべます.',
                    FUNE_NANJI,
                    AITE_KADOUKA,
                ),
                {'carrier': '知'},
                {'carrier': '考'},
                {'carrier': '質'},
            ],
            [
                understand('s1-listen-fune', 'listen', [FUNE_NANJI], [AITE_KADOUKA], [GAIDO_WAKARANAI]),
                understand('s1-read-satsuei', 'read', [SATSUEI_KADOUKA], [RIYUU_KANGAERU], [SHITSUMON_SHIRU]),
                p.carrier_q('s1-carrier-shiru', 'shiru-v', ['shiru-v', 'kangaeru-v', 'shiraberu-v']),
                p.carrier_q('s1-carrier-kangaeru', 'kangaeru-v', ['kangaeru-v', 'shiru-v', 'shitsumon']),
                p.write(
                    's1-write-fune',
                    'ka-dou-ka',
                    '{fune}が{what}{hour-o}に{leave-v}か、{shitteimasuka}',
                    'Tanyakan secara tidak langsung: apakah kamu tahu kapalnya berangkat jam berapa?',
                    'Ask indirectly: do you know what time the boat leaves?',
                ),
                p.write(
                    's1-write-aite',
                    'ka-dou-ka',
                    '{tomorrow}、{bijutsukan}が{aiteiru}かどうか、{shirabemasu}',
                    'Katakan: saya akan mencari tahu apakah besok museum seninya buka atau tidak.',
                    'Say: I will check whether the art museum is open tomorrow.',
                ),
                match('s1-match-info', groups['info']),
                match('s1-match-forms-a', groups['forms-a']),
            ],
        ),
        step(
            'two',
            'Melakukan itu seru & karena...',
            'Doing X is fun & since...',
            [
                {'words': ['oohara', 'tenji', 'sakuhin', 'e-art', 'satsuei', 'kinshi', 'kyoumi', 'suki-n4', 'jouzu-n4', 'kikemasu', 'arimasu-n4', 'kimashita-n4']},
                p.pattern(
                    'no-wa-ga',
                    'Tambahkan の pada bentuk kamus kata kerja untuk menyebut kegiatan sebagai benda: えをみるのがすきです (suka melihat lukisan).',
                    'Add の to a dictionary-form verb to treat an activity as a noun: えをみるのがすきです (I like looking at paintings).',
                    E_MIRU_SUKI,
                    SAKUHIN_TANOSHII,
                ),
                p.pattern(
                    'node',
                    'Pakai ので (atau なので untuk kata benda/sifat-na) untuk memberi alasan yang sopan dan halus: あめなので、おおはらびじゅつかんへきました.',
                    'Use ので (or なので for nouns/na-adjectives) to give a polite, gentle reason: あめなので、おおはらびじゅつかんへきました.',
                    AME_NODE,
                    KYOU_NODE,
                ),
                {'carrier': '問'},
                {'carrier': '調'},
                {'carrier': '美'},
            ],
            [
                understand('s2-listen-suki', 'listen', [E_MIRU_SUKI], [SAKUHIN_TANOSHII], [GAIDO_JOUZU]),
                understand('s2-read-node', 'read', [AME_NODE], [KYOU_NODE], [SATSUEI_KINSHI]),
                p.carrier_q('s2-carrier-shitsumon', 'shitsumon', ['shitsumon', 'mondai', 'setsumei']),
                p.carrier_q('s2-carrier-shiraberu', 'shiraberu-v', ['shiraberu-v', 'shiru-v', 'tashikameru-v']),
                p.carrier_q('s2-carrier-bijutsukan', 'bijutsukan', ['bijutsukan', 'oohara', 'kaijou']),
                p.write(
                    's2-write-suki',
                    'no-wa-ga',
                    '{bijutsukan}で{e-art}を{watch-v}のが{suki-n4}です',
                    'Ceritakan hobi: saya suka melihat lukisan di museum seni.',
                    'Talk about a hobby: I like looking at paintings at the art museum.',
                ),
                p.write(
                    's2-write-ame',
                    'node',
                    '{rain}なので、{oohara}へ{kimashita-n4}',
                    'Beri alasan halus: karena hujan, saya datang ke Museum Seni Ohara.',
                    'Give a polite reason: since it is raining, I came to the Ohara Museum of Art.',
                ),
                match('s2-match-museum', groups['museum']),
                match('s2-match-rules', groups['rules']),
            ],
        ),
        step(
            'three',
            'Alasan halus & bertamu',
            'Polite reasons & visiting',
            [
                {'words': ['kizuku-v', 'machigainai', 'ojamashimasu', 'temiyage', 'kansou', 'subarashii', 'igaito']},
            ],
            [
                understand('s3-listen-ojama', 'listen', [OJAMA_LINE], [SUBARASHII_KANSOU], [GAIDO_KIKU]),
                understand('s3-read-kizuku', 'read', [KIZUKU_MACHIGAI], [MACHIGAINAI_LINE], [GAIDO_JOUZU]),
                p.write(
                    's3-write-ojama',
                    'node',
                    '{tenji}は{igaito}{subarashii}ので、{kansou}を{write-masu}',
                    'Katakan: karena pamerannya ternyata luar biasa, saya menulis kesan saya.',
                    'Say: since the exhibition is surprisingly wonderful, I will write my impressions.',
                ),
                p.write(
                    's3-write-sakuhin',
                    'no-wa-ga',
                    '{oohara}の{sakuhin}を{watch-v}のは{fun-a}です',
                    'Ceritakan: melihat karya seni di Museum Seni Ohara itu menyenangkan.',
                    'Say: viewing artworks at the Ohara Museum of Art is fun.',
                ),
                match('s3-match-reason', groups['reason']),
                match('s3-match-visit', groups['visit']),
                match('s3-match-forms-b', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Di Museum Seni Kurashiki',
            'At the Kurashiki Art Museum',
            [],
            [
                understand('s4-listen-museum1', 'listen', [SATSUEI_KADOUKA, GAIDO_KIKU], [FUNE_NANJI, AME_NODE], [AITE_KADOUKA, OJAMA_LINE]),
                understand('s4-read-museum2', 'read', [E_MIRU_SUKI, SUBARASHII_KANSOU], [SAKUHIN_TANOSHII, KYOU_NODE], [KIZUKU_MACHIGAI, SATSUEI_KINSHI]),
                p.write(
                    's4-write-satsuei',
                    'ka-dou-ka',
                    '{kaijou}で{photo}が{toreru-n4}かどうか、{uketsuke}で{tashikamemasu}',
                    'Katakan: saya akan memastikan di resepsionis apakah boleh memotret di ruang pameran.',
                    'Say: I will confirm at reception whether photos can be taken in the venue.',
                ),
                p.write(
                    's4-write-kyoumi',
                    'node',
                    '{tenji}に{kyoumi}が{arimasu-n4}ので、{kurashiki}へ{kimashita-n4}',
                    'Beri alasan halus: karena tertarik pada pamerannya, saya datang ke Kurashiki.',
                    'Give a polite reason: since I am interested in the exhibition, I came to Kurashiki.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Museum Kurashiki',
            'Kurashiki Museum challenge',
            [],
            [
                p.write(
                    'palm-kadouka',
                    'ka-dou-ka',
                    '{tomorrow}、{bijutsukan}が{aiteiru}かどうか、{shirabemasu}',
                    'Katakan: saya akan mencari tahu apakah besok museum seninya buka atau tidak.',
                    'Say: I will check whether the art museum is open tomorrow.',
                ),
                p.write(
                    'palm-nowaga',
                    'no-wa-ga',
                    '{bijutsukan}で{e-art}を{watch-v}のが{suki-n4}です',
                    'Ceritakan: saya suka melihat lukisan di museum seni.',
                    'Say: I like looking at paintings at the art museum.',
                ),
                p.write(
                    'palm-node',
                    'node',
                    '{rain}なので、{oohara}へ{kimashita-n4}',
                    'Beri alasan halus: karena hujan, saya datang ke Museum Seni Ohara.',
                    'Give a polite reason: since it is raining, I came to the Ohara Museum of Art.',
                ),
                understand('palm-listen', 'listen', [FUNE_NANJI, OJAMA_LINE], [AITE_KADOUKA, KYOU_NODE], [GAIDO_WAKARANAI, SUBARASHII_KANSOU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-kadouka',
                    'ka-dou-ka',
                    '{fune}が{what}{hour-o}に{leave-v}か、{shitteimasuka}',
                    'Tanyakan secara tidak langsung: apakah kamu tahu kapalnya berangkat jam berapa?',
                    'Ask indirectly: do you know what time the boat leaves?',
                ),
                p.write(
                    'rev-nowaga',
                    'no-wa-ga',
                    '{oohara}の{sakuhin}を{watch-v}のは{fun-a}です',
                    'Ceritakan: melihat karya seni di Museum Seni Ohara itu menyenangkan.',
                    'Say: viewing artworks at the Ohara Museum of Art is fun.',
                ),
                p.write(
                    'rev-node',
                    'node',
                    '{tenji}に{kyoumi}が{arimasu-n4}ので、{kurashiki}へ{kimashita-n4}',
                    'Beri alasan halus: karena tertarik pada pamerannya, saya datang ke Kurashiki.',
                    'Give a polite reason: since I am interested in the exhibition, I came to Kurashiki.',
                ),
                understand('rev-listen', 'listen', [SATSUEI_KADOUKA, SUBARASHII_KANSOU], [E_MIRU_SUKI, AME_NODE], [GAIDO_KIKU, OJAMA_LINE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw49():
    return _build()

