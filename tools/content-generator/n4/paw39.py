"""Paw 39 (Kota 3 Okayama · Tahap 2 · Sambil dan Persiapan): Sambil dan Juga (〜ながら / 〜し、〜し / それに).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-39 ← k2-u3):
- 3 pola tata bahasa: `nagara`, `shi-shi`, `soreni-kara`.
- 6 kanji N4 baru: 音 (音楽), 楽 (音楽), 静 (静か), 便 (便利), 利 (便利), 室 (教室).
- 26 kosakata kunci blueprint (19 kata baru + 7 kata dasar N5 yang sudah dikenal, ditambah
  kata bentukan pangkal ます / ながら untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-39 ---
        n4_word('fuben', 'ふべん', 'tidak praktis', 'inconvenient', '不便'),
        n4_word('kafe', 'カフェ', 'kafe', 'café'),
        n4_word('dezaato', 'デザート', 'hidangan penutup', 'dessert'),
        n4_word('pafe', 'パフェ', 'parfait buah Okayama', 'fruit parfait'),
        n4_word('waifai', 'ワイファイ', 'Wi-Fi', 'Wi-Fi', 'Wi-Fi'),
        n4_word('hiroi-a', 'ひろい', 'luas', 'spacious, wide', '広い'),
        n4_word('semai-a', 'せまい', 'sempit', 'narrow, cramped', '狭い'),
        n4_word('akarui-a', 'あかるい', 'terang', 'bright', '明るい'),
        n4_word('kurai-a', 'くらい', 'gelap', 'dark', '暗い'),
        n4_word('shinsetsu', 'しんせつ', 'ramah, baik hati', 'kind, friendly', '親切'),
        n4_word('saabisu', 'サービス', 'pelayanan', 'service'),
        n4_word('soreni', 'それに', 'lagipula, selain itu', 'besides, moreover'),
        n4_word('sounanda', 'そうなんだ', 'oh begitu ya (santai)', 'oh, I see (casual)'),
        n4_word('hataraku-v', 'はたらく', 'bekerja', 'to work', '働く'),
        n4_word('arubaito', 'アルバイト', 'kerja paruh waktu', 'part-time job'),
        n4_word('memosuru-v', 'メモする', 'mencatat', 'to take notes'),
        n4_word('rajio', 'ラジオ', 'radio', 'radio'),
        n4_word('keshiki', 'けしき', 'pemandangan', 'scenery, view', '景色'),
        n4_word('ochitsuku-v', 'おちつく', 'nyaman, menenangkan', 'to feel calm, relaxing', '落ち着く'),
        # --- Kata bentukan untuk pola ながら / し / から ---
        form('kikinagara', 'ききながら', 'sambil mendengarkan', 'while listening', '聞きながら'),
        form('nominagara', 'のみながら', 'sambil minum', 'while drinking', '飲みながら'),
        form('tabenagara', 'たべながら', 'sambil makan', 'while eating', '食べながら'),
        form('minagara', 'みながら', 'sambil melihat', 'while watching', '見ながら'),
        form('shinagara', 'しながら', 'sambil melakukan', 'while doing'),
        form('memoshinagara', 'メモしながら', 'sambil mencatat', 'while taking notes'),
        form('benkyoushiteimasu', 'べんきょうしています', 'sedang belajar', 'am studying', '勉強しています'),
        form('hanashimasu', 'はなします', 'berbicara', 'to speak', '話します'),
    ]

    p = N4Paw(
        39,
        text('Sambil dan juga', 'While and also'),
        words,
        [],
        {
            'nagara': {
                'title': 'V(pangkal ます)ながら、V2',
                'reason': text(
                    'Pasang ながら pada pangkal ます kegiatan sampingan; kegiatan utamanya ditaruh di akhir kalimat.',
                    'Attach ながら to the ます-stem of the side activity; place the main activity at the end.',
                ),
            },
            'shi-shi': {
                'title': '(biasa)し、(biasa)し',
                'reason': text(
                    'Pakai 〜し、〜し (pakai だし sesudah kata benda/sifat な) untuk menyebut lebih dari satu alasan atau keunggulan.',
                    'Use 〜し、〜し (だし after nouns/な-adjectives) to list more than one reason or good point.',
                ),
            },
            'soreni-kara': {
                'title': 'それに・(biasa)から・そうなんだ',
                'reason': text(
                    'それに menambah alasan baru; (biasa)から menjelaskan sebab secara santai; そうなんだ adalah tanggapan akrab.',
                    'それに adds another reason; plain-form から states a casual cause; そうなんだ is a friendly reply.',
                ),
            },
        },
        prev='paw-38',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('音', 'music', 'おん'),
        p.make_carrier('楽', 'music', 'がく'),
        p.make_carrier('静', 'quiet', 'しず'),
        p.make_carrier('便', 'convenient', 'べん'),
        p.make_carrier('利', 'convenient', 'り'),
        p.make_carrier('室', 'classroom', 'しつ'),
    ]

    # --- Langkah 1: nagara ---
    ONGAKU_STUDY = L('{music}を{kikinagara}、{study-masu}', 'Saya belajar sambil mendengarkan musik.', 'I study while listening to music.', 'nagara')
    COFFEE_READ = L('{kafe}で{coffee}を{nominagara}、{book}を{read-masu}', 'Di kafe saya membaca buku sambil minum kopi.', 'At the café I read a book while drinking coffee.', 'nagara')
    PAFE_TALK = L('{pafe}を{tabenagara}、{friend}と{hanashimasu}', 'Saya mengobrol dengan teman sambil makan parfait.', 'I chat with my friend while eating a parfait.', 'nagara')
    RAJIO_STUDY = L('{rajio}を{kikinagara}、{study-masu}', 'Saya belajar sambil mendengarkan radio.', 'I study while listening to the radio.', 'nagara')
    KESHIKI_TEA = L('{keshiki}を{minagara}、{tea}を{drink-masu}', 'Saya minum teh sambil melihat pemandangan.', 'I drink tea while enjoying the view.', 'nagara')
    BAITO_STUDY = L('{arubaito}を{shinagara}、{japanese}を{benkyoushiteimasu}', 'Saya belajar bahasa Jepang sambil kerja paruh waktu.', "I'm studying Japanese while working part-time.", 'nagara')
    CLASS_MEMO = L('{classroom}で{memoshinagara}{listen-v}', 'Di ruang kelas saya mendengarkan sambil mencatat.', 'In the classroom I listen while taking notes.', 'nagara')

    # --- Langkah 2: shi-shi ---
    KAFE_SHI = L('{this-n}{kafe}は{quiet}だし、{waifai}も{aru-masu}し', 'Kafe ini tenang, ada Wi-Fi juga.', 'This café is quiet, and it has Wi-Fi too.', 'shi-shi')
    HEYA_SHI = L('{room}は{hiroi-a}し、{akarui-a}し、{ochitsuku-v}', 'Kamarnya luas, terang, dan menenangkan.', 'The room is spacious, bright, and relaxing.', 'shi-shi')
    HOTEL_SHI = L('{station}から{near-a}し、{convenient}だし', 'Dekat dari stasiun, praktis pula.', "It's close to the station, and convenient too.", 'shi-shi')
    SERVICE_SHI = L('{saabisu}も{good}し、{shinsetsu}だし', 'Pelayanannya bagus, ramah pula.', 'The service is good, and the staff are kind too.', 'shi-shi')
    KISSATEN_SHI = L('{kissaten}は{dezaato}も{delicious}し、{cheap}し', 'Di kedai kopi itu dessert-nya enak dan murah juga.', 'At that coffee shop the desserts are tasty and cheap too.', 'shi-shi')
    SEMAI_SHI = L('{this-n}{room}は{semai-a}し、{kurai-a}し、{fuben}です', 'Kamar ini sempit, gelap, dan tidak praktis.', 'This room is cramped, dark, and inconvenient.', 'shi-shi')

    # --- Langkah 3: soreni-kara ---
    SORENI_QUIET = L('{station}から{near-a}です、{soreni}{quiet}です', 'Dekat dari stasiun, lagipula tenang.', "It's near the station, and besides it's quiet.", 'soreni-kara')
    SORENI_PAFE = L('{this-n}{kafe}は{hiroi-a}です、{soreni}{pafe}が{delicious}です', 'Kafe ini luas, lagipula parfait-nya enak.', 'This café is spacious, and besides the parfait is delicious.', 'soreni-kara')
    KARA_CAFE = L('{quiet}だから、{this-n}{kafe}で{study-masu}', 'Karena tenang, saya belajar di kafe ini.', "Because it's quiet, I study at this café.", 'soreni-kara')
    KARA_NIGIYAKA = L('{lively}だから、{friend}と{go-masu}', 'Karena ramai, saya pergi bersama teman.', "Because it's lively, I go with my friend.", 'soreni-kara')
    SOUNANDA_REPLY = L('{sounanda}、{kafe}で{hataraku-v}んですか', 'Oh gitu, kamu bekerja di kafe ya?', 'Oh I see, you work at a café?', 'soreni-kara')
    KARA_OCHITSUKU = L('{keshiki}が{good}から、{ochitsuku-v}', 'Karena pemandangannya bagus, rasanya menenangkan.', 'Because the view is nice, it feels relaxing.', 'soreni-kara')

    groups = {
        'cafe': ['kafe', 'dezaato', 'pafe', 'waifai'],
        'space': ['hiroi-a', 'semai-a', 'akarui-a', 'kurai-a'],
        'vibe': ['fuben', 'shinsetsu', 'saabisu', 'ochitsuku-v'],
        'life': ['hataraku-v', 'arubaito', 'memosuru-v', 'rajio', 'keshiki'],
        'conn': ['soreni', 'sounanda', 'benkyoushiteimasu', 'hanashimasu'],
        'nagara-f': ['kikinagara', 'nominagara', 'tabenagara', 'minagara', 'shinagara', 'memoshinagara'],
    }

    steps = [
        step(
            'one',
            'Sambil melakukan sesuatu',
            'Doing two things at once',
            [
                {'words': [*groups['cafe'], *groups['life'], *groups['nagara-f'], 'benkyoushiteimasu', 'hanashimasu']},
                p.pattern(
                    'nagara',
                    'Pakai V(pangkal ます)ながら untuk kegiatan sampingan, lalu taruh kegiatan utamanya di akhir: おんがくをききながら、べんきょうします.',
                    'Use V(ます-stem)ながら for the side activity and put the main action last: おんがくをききながら、べんきょうします.',
                    ONGAKU_STUDY,
                    COFFEE_READ,
                ),
                {'carrier': '音'},
                {'carrier': '楽'},
                {'carrier': '静'},
            ],
            [
                understand('s1-listen-ongaku', 'listen', [ONGAKU_STUDY], [RAJIO_STUDY], [COFFEE_READ]),
                understand('s1-read-pafe', 'read', [PAFE_TALK], [KESHIKI_TEA], [BAITO_STUDY]),
                understand('s1-read-memo', 'read', [CLASS_MEMO], [ONGAKU_STUDY], [COFFEE_READ]),
                p.carrier_q('s1-carrier-ongaku', 'music', ['music', 'rajio', 'keshiki']),
                p.carrier_q('s1-carrier-shizuka', 'quiet', ['quiet', 'kafe', 'pafe']),
                p.write(
                    's1-write-ongaku',
                    'nagara',
                    '{music}を{kikinagara}、{study-masu}',
                    'Bilang kamu belajar sambil mendengarkan musik.',
                    'Say you study while listening to music.',
                ),
                p.write(
                    's1-write-coffee',
                    'nagara',
                    '{kafe}で{coffee}を{nominagara}、{book}を{read-masu}',
                    'Bilang di kafe kamu membaca buku sambil minum kopi.',
                    'Say you read a book while drinking coffee at a café.',
                ),
                match('s1-match-cafe', groups['cafe']),
                match('s1-match-life', groups['life']),
                match('s1-match-nagara', groups['nagara-f']),
            ],
        ),
        step(
            'two',
            'Sudah begitu, ini juga',
            'Not only that...',
            [
                {'words': [*groups['space'], *groups['vibe']]},
                p.pattern(
                    'shi-shi',
                    'Sebut beberapa alasan sekaligus dengan 〜し、〜し (kata benda & sifat な memakai だし): ひろいし、あかるいし.',
                    'List multiple reasons with 〜し、〜し (nouns & な-adjectives take だし): ひろいし、あかるいし.',
                    KAFE_SHI,
                    HEYA_SHI,
                ),
                {'carrier': '便'},
                {'carrier': '利'},
                {'carrier': '室'},
            ],
            [
                understand('s2-listen-kafe', 'listen', [KAFE_SHI], [HOTEL_SHI], [SERVICE_SHI]),
                understand('s2-read-heya', 'read', [HEYA_SHI], [SEMAI_SHI], [KISSATEN_SHI]),
                p.carrier_q('s2-carrier-benri', 'convenient', ['convenient', 'fuben', 'shinsetsu']),
                p.carrier_q('s2-carrier-shitsu', 'classroom', ['classroom', 'hiroi-a', 'semai-a']),
                p.write(
                    's2-write-hotel',
                    'shi-shi',
                    '{station}から{near-a}し、{convenient}だし',
                    'Bilang tempatnya dekat dari stasiun dan praktis pula.',
                    "Say it's close to the station and convenient too.",
                ),
                p.write(
                    's2-write-heya',
                    'shi-shi',
                    '{room}は{hiroi-a}し、{akarui-a}し、{ochitsuku-v}',
                    'Bilang kamarnya luas, terang, dan menenangkan.',
                    'Say the room is spacious, bright, and relaxing.',
                ),
                match('s2-match-space', groups['space']),
                match('s2-match-vibe', groups['vibe']),
            ],
        ),
        step(
            'three',
            'Lagipula...',
            'Besides...',
            [
                {'words': ['soreni', 'sounanda']},
                p.pattern(
                    'soreni-kara',
                    'Tambahkan alasan dengan それに (lagipula), sebut sebab santai dengan (biasa)から, dan tanggapi akrab dengan そうなんだ.',
                    'Add a reason with それに (besides), give a casual cause with plain から, and respond warmly with そうなんだ.',
                    SORENI_QUIET,
                    KARA_CAFE,
                ),
            ],
            [
                understand('s3-listen-soreni', 'listen', [SORENI_QUIET], [SORENI_PAFE], [KARA_CAFE]),
                understand('s3-read-kara', 'read', [KARA_NIGIYAKA], [KARA_OCHITSUKU], [SOUNANDA_REPLY]),
                p.write(
                    's3-write-soreni',
                    'soreni-kara',
                    '{station}から{near-a}です、{soreni}{quiet}です',
                    'Bilang dekat dari stasiun, lagipula tenang.',
                    "Say it's near the station, and besides it's quiet.",
                ),
                p.write(
                    's3-write-kara',
                    'soreni-kara',
                    '{quiet}だから、{this-n}{kafe}で{study-masu}',
                    'Bilang karena tenang, kamu belajar di kafe ini.',
                    "Say that because it's quiet, you study at this café.",
                ),
                match('s3-match-conn', groups['conn']),
            ],
        ),
        step(
            'four',
            'Di kafe dekat Stasiun Okayama',
            'At a café near Okayama Station',
            [],
            [
                understand('s4-listen-chat1', 'listen', [BAITO_STUDY, SOUNANDA_REPLY], [ONGAKU_STUDY, SORENI_QUIET], [KESHIKI_TEA, KARA_OCHITSUKU]),
                understand('s4-read-chat2', 'read', [KAFE_SHI, SORENI_PAFE], [SEMAI_SHI, KARA_CAFE], [SERVICE_SHI, KISSATEN_SHI]),
                p.write(
                    's4-write-baito',
                    'nagara',
                    '{arubaito}を{shinagara}、{japanese}を{benkyoushiteimasu}',
                    'Ceritakan bahwa kamu belajar bahasa Jepang sambil kerja paruh waktu.',
                    "Say you're studying Japanese while working part-time.",
                ),
                p.write(
                    's4-write-pafe',
                    'soreni-kara',
                    '{this-n}{kafe}は{hiroi-a}です、{soreni}{pafe}が{delicious}です',
                    'Rekomendasikan kafe ini: luas, lagipula parfait-nya enak.',
                    'Recommend this café: spacious, and besides the parfait is delicious.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Kafe Okayama',
            'Okayama café challenge',
            [],
            [
                p.write(
                    'palm-nagara',
                    'nagara',
                    '{keshiki}を{minagara}、{tea}を{drink-masu}',
                    'Bilang kamu minum teh sambil melihat pemandangan.',
                    'Say you drink tea while enjoying the view.',
                ),
                p.write(
                    'palm-shi',
                    'shi-shi',
                    '{saabisu}も{good}し、{shinsetsu}だし',
                    'Puji tempat itu: pelayanannya bagus dan ramah pula.',
                    'Praise the place: the service is good and the staff are kind too.',
                ),
                p.write(
                    'palm-soreni',
                    'soreni-kara',
                    '{keshiki}が{good}から、{ochitsuku-v}',
                    'Bilang karena pemandangannya bagus, tempatnya menenangkan.',
                    'Say that because the view is nice, it feels relaxing.',
                ),
                understand('palm-listen', 'listen', [BAITO_STUDY, SOUNANDA_REPLY], [KAFE_SHI, SORENI_PAFE], [PAFE_TALK, KARA_NIGIYAKA]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-nagara',
                    'nagara',
                    '{rajio}を{kikinagara}、{study-masu}',
                    'Bilang kamu belajar sambil mendengarkan radio.',
                    'Say you study while listening to the radio.',
                ),
                p.write(
                    'rev-shi',
                    'shi-shi',
                    '{this-n}{kafe}は{quiet}だし、{waifai}も{aru-masu}し',
                    'Bilang kafe ini tenang dan ada Wi-Fi juga.',
                    'Say this café is quiet and has Wi-Fi too.',
                ),
                p.write(
                    'rev-soreni',
                    'soreni-kara',
                    '{lively}だから、{friend}と{go-masu}',
                    'Bilang karena ramai, kamu pergi bersama teman.',
                    "Say that because it's lively, you go with a friend.",
                ),
                understand('rev-listen', 'listen', [KAFE_SHI, SORENI_PAFE], [BAITO_STUDY, SOUNANDA_REPLY], [ONGAKU_STUDY, KARA_CAFE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw39():
    return _build()


PAW39 = build_paw39()
