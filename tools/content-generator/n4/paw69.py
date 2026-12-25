"""Paw 69 (Kota 4 Kobe · Pemetaan tahap 5 · Papan pengumuman balai warga): と言われている / ということ / 以外.

Spesifikasi sumber Pemetaan Kobe Paw 61 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`
(`docs/Rancangan_N4_48_Paw_atum.md` bagian 4):
- 3 pola: `to-iwarete-iru` (keterangan umum), `to-iu-koto` (isi pengumuman yang dibaca), `igai` (pengecualian).
- 8 kanji: 案 内 (案内), 定 (予定), 説 明 (説明), 集 (集まる), 建 (建物), 公 (公園).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('kouminkan', 'こうみんかん', 'balai warga', 'community hall', '公民館'),
        n4_word('keijiban', 'けいじばん', 'papan pengumuman', 'notice board', '掲示板'),
        n4_word('oshirase', 'おしらせ', 'pengumuman', 'notice', 'お知らせ'),
        form('iwareteimasu', 'いわれています', 'dikatakan, disebut', 'is said to be', '言われています'),
        n4_word('juumin', 'じゅうみん', 'warga', 'resident', '住民'),
        n4_word('atsumaru-v', 'あつまる', 'berkumpul', 'to gather', '集まる'),
        n4_word('sanka-suru', 'さんかする', 'ikut serta', 'to take part', '参加する'),
        n4_word('muryou', 'むりょう', 'gratis', 'free of charge', '無料'),
        form('toiukotodesu', 'ということです', 'katanya, isinya', 'it says that'),
        n4_word('moushikomi', 'もうしこみ', 'pendaftaran', 'application', '申し込み', '申込み'),
        n4_word('shimekiri', 'しめきり', 'batas waktu', 'deadline', '締め切り', '締切'),
        n4_word('igai', 'いがい', 'selain', 'except, other than', '以外'),
        form('tsukaemasen', 'つかえません', 'tidak bisa memakai', 'cannot use', '使えません'),
        form('sanka-dekimasu', 'さんかできます', 'bisa ikut serta', 'can take part', '参加できます'),
        form('aiteimasu', 'あいています', 'buka', 'is open', '開いています'),
        n4_word('sankasha', 'さんかしゃ', 'peserta', 'participant', '参加者'),
        n4_word('soudan', 'そうだん', 'konsultasi', 'consultation', '相談'),
    ]

    p = N4Paw(
        69,
        text('Papan pengumuman balai warga', 'The community hall notice board'),
        words,
        [],
        {
            'to-iwarete-iru': {
                'title': '〜と言われています',
                'reason': text(
                    'Pakai 〜と言われています untuk hal yang umum dikatakan orang, bukan pendapatmu sendiri.',
                    'Use 〜と言われています for something people generally say, not your own opinion.',
                ),
            },
            'to-iu-koto': {
                'title': '〜ということです',
                'reason': text(
                    'Pakai 〜ということです untuk menyampaikan isi pengumuman atau kabar yang kamu baca.',
                    'Use 〜ということです to pass on what a notice or message says.',
                ),
            },
            'igai': {
                'title': 'N以外',
                'reason': text(
                    'Pakai N以外 untuk menyebut pengecualian: semua selain N.',
                    'Use N以外 for an exception: everything except N.',
                ),
            },
        },
        prev='paw-68',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('案', 'annai', 'あん'),
        p.make_carrier('内', 'annai', 'ない'),
        p.make_carrier('定', 'yotei', 'てい'),
        p.make_carrier('説', 'setsumei', 'せつ'),
        p.make_carrier('明', 'setsumei', 'めい'),
        p.make_carrier('集', 'atsumaru-v', 'あつ'),
        p.make_carrier('建', 'building', 'たて'),
        p.make_carrier('公', 'park', 'こう'),
    ]

    MINATO = L('{kobe}は{minato}の{town}だと{iwareteimasu}',
               'Kobe disebut kota pelabuhan.',
               'Kobe is said to be a port town.', 'to-iwarete-iru')
    FURUI = L('この{kouminkan}は{town}で{most}{old}{building}だと{iwareteimasu}',
              'Balai warga ini disebut gedung paling tua di kota ini.',
              'This community hall is said to be the oldest building in town.', 'to-iwarete-iru')
    SAKURA = L('この{park}の{sakura}は{pretty}だと{iwareteimasu}',
               'Bunga sakura di taman ini disebut cantik.',
               'The cherry blossoms in this park are said to be beautiful.', 'to-iwarete-iru')
    MATSURI = L('{minato}の{matsuri}は{lively}だと{iwareteimasu}',
                'Festival di pelabuhan disebut ramai.',
                'The festival at the port is said to be lively.', 'to-iwarete-iru')

    KAIGI = L('{sat}に{kouminkan}で{meeting-n}がある{toiukotodesu}',
              'Katanya hari Sabtu ada rapat di balai warga.',
              'It says there is a meeting at the community hall on Saturday.', 'to-iu-koto')
    MURYOU = L('{matsuri}は{muryou}だ{toiukotodesu}',
               'Katanya festivalnya gratis.',
               'It says the festival is free.', 'to-iu-koto')
    SHIMEKIRI = L('{moushikomi}の{shimekiri}は{fri}だ{toiukotodesu}',
                  'Katanya batas pendaftarannya hari Jumat.',
                  'It says the application deadline is Friday.', 'to-iu-koto')
    CHUUSHI = L('{sun}の{hanami}は{chuushi}だ{toiukotodesu}',
                'Katanya acara melihat sakura hari Minggu batal.',
                'It says the cherry blossom viewing on Sunday is cancelled.', 'to-iu-koto')

    CHUUSHA = L('{juumin}{igai}は{parking-lot}を{tsukaemasen}',
                'Selain warga tidak bisa memakai tempat parkir.',
                'Nobody except residents can use the parking lot.', 'igai')
    NICHIYOU = L('{kouminkan}は{sun}{igai}{aiteimasu}',
                 'Balai warga buka setiap hari selain hari Minggu.',
                 'The community hall is open every day except Sunday.', 'igai')
    JUUMIN_SANKA = L('{juumin}{igai}も{matsuri}に{sanka-dekimasu}',
                     'Selain warga juga bisa ikut festival.',
                     'People other than residents can also join the festival.', 'igai')
    SOUDAN = L('{sat}{igai}は{soudan}が{can-masu}',
               'Selain hari Sabtu bisa konsultasi.',
               'You can get a consultation on any day except Saturday.', 'igai')

    ATSUMARU = L('{sankasha}は{kouminkan}に{atsumaru-v}{toiukotodesu}',
                 'Katanya peserta berkumpul di balai warga.',
                 'It says participants gather at the community hall.', 'to-iu-koto')
    KEIJIBAN = L('{keijiban}の{oshirase}の{meeting-n}は{juumin}{igai}も{sanka-dekimasu}',
                 'Rapat di pengumuman papan itu juga bisa diikuti orang selain warga.',
                 'Non-residents can also join the meeting on the notice board.', 'igai')

    groups = {
        'hall': ['kouminkan', 'keijiban', 'oshirase', 'iwareteimasu'],
        'event': ['juumin', 'atsumaru-v', 'sanka-suru', 'muryou'],
        'notice': ['toiukotodesu', 'moushikomi', 'shimekiri'],
        'except': ['igai', 'tsukaemasen', 'sanka-dekimasu', 'aiteimasu'],
        'people': ['sankasha', 'soudan', 'juumin'],
    }

    steps = [
        step(
            'one',
            'Katanya umum',
            'What people say',
            [
                {'words': groups['hall']},
                p.pattern(
                    'to-iwarete-iru',
                    'Pakai といわれています sesudah bentuk biasa untuk hal yang umum dikatakan: こうべはみなとのまちだといわれています.',
                    'Use といわれています after a plain form for what people generally say: こうべはみなとのまちだといわれています.',
                    MINATO,
                    SAKURA,
                ),
                {'carrier': '案'},
                {'carrier': '内'},
                {'carrier': '定'},
            ],
            [
                understand('s1-listen-minato', 'listen', [MINATO], [SAKURA], [MATSURI]),
                understand('s1-read-furui', 'read', [FURUI], [MINATO], [SAKURA]),
                p.carrier_q('s1-carrier-annai', 'annai', ['annai', 'setsumei', 'yotei']),
                p.carrier_q('s1-carrier-yotei', 'yotei', ['yotei', 'annai', 'oshirase']),
                p.write(
                    's1-write-minato',
                    'to-iwarete-iru',
                    '{kobe}は{minato}の{town}だと{iwareteimasu}',
                    'Katakan: “Kobe disebut kota pelabuhan.”',
                    'Say: “Kobe is said to be a port town.”',
                ),
                p.write(
                    's1-write-sakura',
                    'to-iwarete-iru',
                    'この{park}の{sakura}は{pretty}だと{iwareteimasu}',
                    'Katakan: “Bunga sakura di taman ini disebut cantik.”',
                    'Say: “The cherry blossoms in this park are said to be beautiful.”',
                ),
                p.write(
                    's1-write-matsuri',
                    'to-iwarete-iru',
                    '{minato}の{matsuri}は{lively}だと{iwareteimasu}',
                    'Katakan: “Festival di pelabuhan disebut ramai.”',
                    'Say: “The festival at the port is said to be lively.”',
                ),
                match('s1-match-hall', groups['hall']),
            ],
        ),
        step(
            'two',
            'Isi pengumuman',
            'What the notice says',
            [
                {'words': [*groups['event'], *groups['notice']]},
                p.pattern(
                    'to-iu-koto',
                    'Pakai ということです untuk menyampaikan isi pengumuman yang kamu baca: まつりはむりょうだということです.',
                    'Use ということです to pass on what a notice says: まつりはむりょうだということです.',
                    KAIGI,
                    MURYOU,
                ),
                {'carrier': '説'},
                {'carrier': '明'},
                {'carrier': '集'},
            ],
            [
                understand('s2-listen-kaigi', 'listen', [KAIGI], [MURYOU], [MINATO]),
                understand('s2-read-shimekiri', 'read', [SHIMEKIRI], [CHUUSHI], [KAIGI]),
                p.carrier_q('s2-carrier-setsumei', 'setsumei', ['setsumei', 'annai', 'oshirase']),
                p.carrier_q('s2-carrier-atsumaru', 'atsumaru-v', ['atsumaru-v', 'sanka-suru', 'enter-v']),
                p.write(
                    's2-write-kaigi',
                    'to-iu-koto',
                    '{sat}に{kouminkan}で{meeting-n}がある{toiukotodesu}',
                    'Katakan: “Katanya hari Sabtu ada rapat di balai warga.”',
                    'Say: “It says there is a meeting at the community hall on Saturday.”',
                ),
                p.write(
                    's2-write-muryou',
                    'to-iu-koto',
                    '{matsuri}は{muryou}だ{toiukotodesu}',
                    'Katakan: “Katanya festivalnya gratis.”',
                    'Say: “It says the festival is free.”',
                ),
                p.write(
                    's2-write-shimekiri',
                    'to-iu-koto',
                    '{moushikomi}の{shimekiri}は{fri}だ{toiukotodesu}',
                    'Katakan: “Katanya batas pendaftarannya hari Jumat.”',
                    'Say: “It says the application deadline is Friday.”',
                ),
                match('s2-match-event', groups['event']),
                match('s2-match-notice', groups['notice']),
            ],
        ),
        step(
            'three',
            'Selain itu',
            'Except for that',
            [
                {'words': [*groups['except'], 'sankasha', 'soudan']},
                p.pattern(
                    'igai',
                    'Pakai いがい sesudah kata benda untuk pengecualian: じゅうみんいがいはちゅうしゃじょうをつかえません.',
                    'Use いがい after a noun for an exception: じゅうみんいがいはちゅうしゃじょうをつかえません.',
                    CHUUSHA,
                    NICHIYOU,
                ),
                {'carrier': '建'},
                {'carrier': '公'},
            ],
            [
                understand('s3-listen-chuusha', 'listen', [CHUUSHA], [NICHIYOU], [JUUMIN_SANKA]),
                understand('s3-read-sanka', 'read', [JUUMIN_SANKA], [SOUDAN], [CHUUSHA]),
                p.carrier_q('s3-carrier-tatemono', 'building', ['building', 'kouminkan', 'house']),
                p.carrier_q('s3-carrier-kouen', 'park', ['park', 'minato', 'town']),
                p.write(
                    's3-write-chuusha',
                    'igai',
                    '{juumin}{igai}は{parking-lot}を{tsukaemasen}',
                    'Katakan: “Selain warga tidak bisa memakai tempat parkir.”',
                    'Say: “Nobody except residents can use the parking lot.”',
                ),
                p.write(
                    's3-write-nichiyou',
                    'igai',
                    '{kouminkan}は{sun}{igai}{aiteimasu}',
                    'Katakan: “Balai warga buka setiap hari selain hari Minggu.”',
                    'Say: “The community hall is open every day except Sunday.”',
                ),
                p.write(
                    's3-write-sanka',
                    'igai',
                    '{juumin}{igai}も{matsuri}に{sanka-dekimasu}',
                    'Katakan: “Selain warga juga bisa ikut festival.”',
                    'Say: “People other than residents can also join the festival.”',
                ),
                match('s3-match-except', groups['except']),
                match('s3-match-people', groups['people']),
                understand('s3-listen-atsumaru', 'listen', [ATSUMARU], [CHUUSHI], [MURYOU]),
            ],
        ),
        step(
            'four',
            'Membaca papan',
            'Reading the board',
            [],
            [
                understand('s4-listen-papan', 'listen', [MINATO, KAIGI], [SAKURA, MURYOU], [FURUI, CHUUSHA]),
                understand('s4-read-papan', 'read', [KEIJIBAN], [JUUMIN_SANKA], [ATSUMARU]),
                understand('s4-read-mix', 'read', [NICHIYOU, SHIMEKIRI], [CHUUSHA, MURYOU], [SOUDAN, KAIGI]),
                p.write(
                    's4-write-furui',
                    'to-iwarete-iru',
                    'この{kouminkan}は{town}で{most}{old}{building}だと{iwareteimasu}',
                    'Katakan: “Balai warga ini disebut gedung paling tua di kota ini.”',
                    'Say: “This community hall is said to be the oldest building in town.”',
                ),
                p.write(
                    's4-write-chuushi',
                    'to-iu-koto',
                    '{sun}の{hanami}は{chuushi}だ{toiukotodesu}',
                    'Katakan: “Katanya acara melihat sakura hari Minggu batal.”',
                    'Say: “It says the cherry blossom viewing on Sunday is cancelled.”',
                ),
                p.write(
                    's4-write-soudan',
                    'igai',
                    '{sat}{igai}は{soudan}が{can-masu}',
                    'Katakan: “Selain hari Sabtu bisa konsultasi.”',
                    'Say: “You can get a consultation on any day except Saturday.”',
                ),
                match('s4-match-mix', ['keijiban', 'muryou', 'igai', 'sankasha']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-iwareru',
                    'to-iwarete-iru',
                    '{minato}の{matsuri}は{lively}だと{iwareteimasu}',
                    'Katakan: “Festival di pelabuhan disebut ramai.”',
                    'Say: “The festival at the port is said to be lively.”',
                ),
                p.write(
                    'palm-koto',
                    'to-iu-koto',
                    '{sankasha}は{kouminkan}に{atsumaru-v}{toiukotodesu}',
                    'Katakan: “Katanya peserta berkumpul di balai warga.”',
                    'Say: “It says participants gather at the community hall.”',
                ),
                p.write(
                    'palm-igai',
                    'igai',
                    '{juumin}{igai}は{parking-lot}を{tsukaemasen}',
                    'Katakan: “Selain warga tidak bisa memakai tempat parkir.”',
                    'Say: “Nobody except residents can use the parking lot.”',
                ),
                understand('palm-read', 'read', [FURUI, SHIMEKIRI], [MINATO, CHUUSHI], [SAKURA, KAIGI]),
                understand('palm-listen', 'listen', [MATSURI, NICHIYOU], [MINATO, CHUUSHA], [SAKURA, SOUDAN]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-iwareru',
                    'to-iwarete-iru',
                    'この{park}の{sakura}は{pretty}だと{iwareteimasu}',
                    'Katakan: “Bunga sakura di taman ini disebut cantik.”',
                    'Say: “The cherry blossoms in this park are said to be beautiful.”',
                ),
                p.write(
                    'rev-koto',
                    'to-iu-koto',
                    '{matsuri}は{muryou}だ{toiukotodesu}',
                    'Katakan: “Katanya festivalnya gratis.”',
                    'Say: “It says the festival is free.”',
                ),
                p.write(
                    'rev-igai',
                    'igai',
                    '{kouminkan}は{sun}{igai}{aiteimasu}',
                    'Katakan: “Balai warga buka setiap hari selain hari Minggu.”',
                    'Say: “The community hall is open every day except Sunday.”',
                ),
                understand('rev-read-sanka', 'read', [JUUMIN_SANKA], [ATSUMARU], [MATSURI]),
                understand('rev-listen-kaigi', 'listen', [KAIGI], [SHIMEKIRI], [FURUI]),
                understand('rev-listen', 'listen', [MINATO, SOUDAN], [SAKURA, CHUUSHI], [FURUI, NICHIYOU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw69():
    """Bangun Paw 69 (spesifikasi sumber Pemetaan Kobe Paw 61) secara bersih."""
    return _build()
