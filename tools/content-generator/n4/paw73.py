"""Paw 73 (Kota 4 Kobe · Pemetaan tahap 7 · Ngobrol santai di kafe): ようとする / としたら / ことにしている.

Spesifikasi sumber Pemetaan Kobe Paw 65 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
Keputusan pemilik 3 Desember 2026 (pilihan B): ketiga slot Pemetaan (Vて minta santai, って kutipan, とか) diganti
ようとする, としたら, dan ことにしている dari Tabel 4 Penyelarasan. Bentuk lama boleh muncul sebagai ungkapan di obrolan.
- 3 pola: `you-to-suru`, `to-shitara`, `koto-ni-shiteiru`.
- 7 kanji: 写 真 (写真), 映 (映画), 洋 (洋画), 有 (有名), 私 (私), 歌 (歌).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        form('neyou', 'ねよう', 'mau tidur (volisional)', 'let me sleep (volitional)', '寝よう'),
        form('nemuremasendeshita', 'ねむれませんでした', 'tidak bisa tidur', 'could not sleep', '眠れませんでした'),
        form('utaou', 'うたおう', 'mau bernyanyi (volisional)', 'let me sing (volitional)', '歌おう'),
        form('demasendeshita', 'でませんでした', 'tidak keluar', 'did not come out', '出ませんでした'),
        form('denwashiyou', 'でんわしよう', 'mau menelepon (volisional)', 'let me call (volitional)', '電話しよう'),
        form('toshitara', 'としたら', 'seandainya', 'supposing'),
        n4_word('youga', 'ようが', 'film Barat', 'western film', '洋画'),
        form('ikitaidesuka', 'いきたいですか', 'mau pergi?', 'would you like to go?', '行きたいですか'),
        form('kotonishiteimasu', 'ことにしています', 'membiasakan diri', 'make it a rule to'),
        n4_word('karaoke', 'カラオケ', 'karaoke', 'karaoke'),
    ]

    p = N4Paw(
        73,
        text('Ngobrol di kafe', 'Chatting at a café'),
        words,
        [],
        {
            'you-to-suru': {
                'title': 'V(volisional)とする',
                'reason': text(
                    'Pakai V(volisional)としました untuk usaha yang sudah dicoba, biasanya tidak berhasil.',
                    'Use V(volitional)としました for something you tried to do, usually without success.',
                ),
            },
            'to-shitara': {
                'title': 'V(kamus)としたら',
                'reason': text(
                    'Pakai 〜としたら untuk mengandaikan sesuatu, lalu bertanya atau memberi pilihan.',
                    'Use 〜としたら to suppose something, then ask or give a choice.',
                ),
            },
            'koto-ni-shiteiru': {
                'title': 'V(kamus)ことにしている',
                'reason': text(
                    'Pakai ことにしています untuk kebiasaan yang sengaja kamu jaga. Ini kelanjutan ことにする.',
                    'Use ことにしています for a habit you keep on purpose. It builds on ことにする.',
                ),
            },
        },
        prev='paw-72',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('写', 'photo', 'しゃ'),
        p.make_carrier('真', 'photo', 'しん'),
        p.make_carrier('映', 'movie', 'えい'),
        p.make_carrier('洋', 'youga', 'よう'),
        p.make_carrier('有', 'famous', 'ゆう'),
        p.make_carrier('私', 'self', 'わたし'),
        p.make_carrier('歌', 'song', 'うた'),
    ]

    NERU = L('{hayaku}{neyou}としましたが、{nemuremasendeshita}',
             'Saya coba tidur lebih awal, tapi tak bisa tidur.',
             'I tried to go to sleep early, but I could not sleep.', 'you-to-suru')
    SHASHIN = L('{photo}を{torou-v}としましたが、{rain}が{furidashimashita}',
                'Saya mau memotret, tapi hujan tiba-tiba turun.',
                'I was about to take a photo, but it started to rain.', 'you-to-suru')
    UTA = L('{song}を{utaou}としましたが、{koe}が{demasendeshita}',
            'Saya mencoba bernyanyi, tapi suara saya tidak keluar.',
            'I tried to sing, but my voice would not come out.', 'you-to-suru')
    DENWA = L('{friend}に{denwashiyou}としましたが、{friend}は{demasendeshita}',
              'Saya mencoba menelepon teman, tapi dia tidak mengangkat.',
              'I tried to call my friend, but they did not pick up.', 'you-to-suru')

    GAIKOKU = L('{foreign}に{go-v}{toshitara}、どこに{ikitaidesuka}',
                'Seandainya pergi ke luar negeri, kamu mau ke mana?',
                'If you went abroad, where would you like to go?', 'to-shitara')
    SUMU = L('{kobe}に{live-v}{toshitara}、{minato}の{near}がいいです',
             'Seandainya tinggal di Kobe, saya mau di dekat pelabuhan.',
             'If I lived in Kobe, I would want to be near the port.', 'to-shitara')
    EIGA = L('{movie}を{watch-v}{toshitara}、{youga}がいいです',
             'Seandainya nonton film, saya pilih film Barat.',
             'If I watched a movie, I would pick a western film.', 'to-shitara')
    KARAOKE = L('{karaoke}で{sing-v}{toshitara}、{famous}な{song}がいいです',
                'Seandainya bernyanyi di karaoke, saya pilih lagu terkenal.',
                'If I sang at karaoke, I would pick a famous song.', 'to-shitara')

    ARUKU = L('{every-day}{walk-v}{kotonishiteimasu}',
              'Saya membiasakan diri jalan kaki setiap hari.',
              'I make it a rule to walk every day.', 'koto-ni-shiteiru')
    NICHIYOU = L('{sun}は{movie}を{watch-v}{kotonishiteimasu}',
                 'Hari Minggu saya membiasakan diri menonton film.',
                 'On Sundays I make it a rule to watch a movie.', 'koto-ni-shiteiru')
    KOOHII = L('{night}は{coffee}を{drink-nai}{kotonishiteimasu}',
               'Malam hari saya membiasakan diri tidak minum kopi.',
               'I make it a rule not to drink coffee at night.', 'koto-ni-shiteiru')
    KENKOU = L('{kenkou}のために{every-day}{walk-v}{kotonishiteimasu}',
               'Demi kesehatan, saya biasakan jalan kaki tiap hari.',
               'For my health, I make it a habit to walk every day.', 'koto-ni-shiteiru')

    KAFE = L('{kafe}から{friend}に{denwashiyou}としました',
             'Dari kafe, saya mencoba menelepon teman.',
             'From the café, I tried to call my friend.', 'you-to-suru')

    groups = {
        'try': ['neyou', 'nemuremasendeshita', 'utaou', 'demasendeshita'],
        'call': ['denwashiyou', 'demasendeshita', 'utaou'],
        'suppose': ['toshitara', 'youga', 'ikitaidesuka'],
        'habit': ['kotonishiteimasu', 'karaoke', 'kenkou'],
    }

    steps = [
        step(
            'one',
            'Sudah dicoba',
            'I tried',
            [
                {'words': [*groups['try'], 'denwashiyou']},
                p.pattern(
                    'you-to-suru',
                    'Pakai bentuk volisional lalu としました untuk usaha yang sudah dicoba: はやくねようとしましたが、ねむれませんでした.',
                    'Use the volitional form plus としました for something you tried: はやくねようとしましたが、ねむれませんでした.',
                    NERU,
                    UTA,
                ),
                {'carrier': '写'},
                {'carrier': '真'},
                {'carrier': '歌'},
            ],
            [
                understand('s1-listen-neru', 'listen', [NERU], [UTA], [SHASHIN]),
                understand('s1-read-denwa', 'read', [DENWA], [SHASHIN], [NERU]),
                p.carrier_q('s1-carrier-shashin', 'photo', ['photo', 'movie', 'song']),
                p.carrier_q('s1-carrier-uta', 'song', ['song', 'photo', 'koe']),
                p.write(
                    's1-write-neru',
                    'you-to-suru',
                    '{hayaku}{neyou}としましたが[、]{nemuremasendeshita}',
                    'Katakan: “Saya mencoba tidur lebih awal, tapi tidak bisa tidur.”',
                    'Say: “I tried to go to sleep early, but I could not sleep.”',
                ),
                p.write(
                    's1-write-uta',
                    'you-to-suru',
                    '{song}を{utaou}としましたが[、]{koe}が{demasendeshita}',
                    'Katakan: “Saya mencoba bernyanyi, tapi suara saya tidak keluar.”',
                    'Say: “I tried to sing, but my voice would not come out.”',
                ),
                p.write(
                    's1-write-shashin',
                    'you-to-suru',
                    '{photo}を{torou-v}としましたが[、]{rain}が{furidashimashita}',
                    'Katakan: “Saya mau memotret, tapi hujan tiba-tiba turun.”',
                    'Say: “I was about to take a photo, but it started to rain.”',
                ),
                match('s1-match-try', groups['try']),
                understand('s1-listen-kafe', 'listen', [KAFE], [DENWA], [UTA]),
            ],
        ),
        step(
            'two',
            'Seandainya',
            'Supposing',
            [
                {'words': groups['suppose']},
                p.pattern(
                    'to-shitara',
                    'Pakai としたら sesudah bentuk kamus untuk mengandaikan: がいこくにいくとしたら、どこにいきたいですか.',
                    'Use としたら after the dictionary form to suppose: がいこくにいくとしたら、どこにいきたいですか.',
                    GAIKOKU,
                    EIGA,
                ),
                {'carrier': '映'},
                {'carrier': '洋'},
            ],
            [
                understand('s2-listen-gaikoku', 'listen', [GAIKOKU], [SUMU], [NERU]),
                understand('s2-read-eiga', 'read', [EIGA], [SUMU], [GAIKOKU]),
                p.carrier_q('s2-carrier-eiga', 'movie', ['movie', 'youga', 'photo']),
                p.carrier_q('s2-carrier-youga', 'youga', ['youga', 'movie', 'photo']),
                p.write(
                    's2-write-gaikoku',
                    'to-shitara',
                    '{foreign}に{go-v}{toshitara}[、]どこに{ikitaidesuka}',
                    'Tanya teman: seandainya pergi ke luar negeri, kamu mau ke mana?',
                    'Ask a friend: if you went abroad, where would you like to go?',
                ),
                p.write(
                    's2-write-sumu',
                    'to-shitara',
                    '{kobe}に{live-v}{toshitara}[、]{minato}の{near}がいいです',
                    'Katakan: “Seandainya tinggal di Kobe, saya mau di dekat pelabuhan.”',
                    'Say: “If I lived in Kobe, I would want to be near the port.”',
                ),
                p.write(
                    's2-write-eiga',
                    'to-shitara',
                    '{movie}を{watch-v}{toshitara}[、]{youga}がいいです',
                    'Katakan: “Seandainya nonton film, saya pilih film Barat.”',
                    'Say: “If I watched a movie, I would pick a western film.”',
                ),
                match('s2-match-suppose', groups['suppose']),
                match('s2-match-call', groups['call']),
            ],
        ),
        step(
            'three',
            'Kebiasaanku',
            'My habits',
            [
                {'words': ['kotonishiteimasu', 'karaoke']},
                p.pattern(
                    'koto-ni-shiteiru',
                    'Pakai ことにしています untuk kebiasaan yang sengaja kamu jaga: まいにちあるくことにしています.',
                    'Use ことにしています for a habit you keep on purpose: まいにちあるくことにしています.',
                    ARUKU,
                    KOOHII,
                ),
                {'carrier': '有'},
                {'carrier': '私'},
            ],
            [
                understand('s3-listen-aruku', 'listen', [ARUKU], [NICHIYOU], [EIGA]),
                understand('s3-read-koohii', 'read', [KOOHII], [KENKOU], [ARUKU]),
                p.carrier_q('s3-carrier-yuumei', 'famous', ['famous', 'kenkou', 'youga']),
                p.carrier_q('s3-carrier-watashi', 'self', ['self', 'friend', 'kenkou']),
                p.write(
                    's3-write-aruku',
                    'koto-ni-shiteiru',
                    '{every-day}{walk-v}{kotonishiteimasu}',
                    'Katakan: “Saya membiasakan diri jalan kaki setiap hari.”',
                    'Say: “I make it a rule to walk every day.”',
                ),
                p.write(
                    's3-write-koohii',
                    'koto-ni-shiteiru',
                    '{night}は{coffee}を{drink-nai}{kotonishiteimasu}',
                    'Katakan: “Malam hari saya membiasakan diri tidak minum kopi.”',
                    'Say: “I make it a rule not to drink coffee at night.”',
                ),
                p.write(
                    's3-write-nichiyou',
                    'koto-ni-shiteiru',
                    '{sun}は{movie}を{watch-v}{kotonishiteimasu}',
                    'Katakan: “Hari Minggu saya membiasakan diri menonton film.”',
                    'Say: “On Sundays I make it a rule to watch a movie.”',
                ),
                match('s3-match-habit', groups['habit']),
                understand('s3-listen-karaoke', 'listen', [KARAOKE], [KENKOU], [SUMU]),
            ],
        ),
        step(
            'four',
            'Obrolan sore',
            'Afternoon chat',
            [],
            [
                understand('s4-listen-mix', 'listen', [NERU, GAIKOKU], [UTA, EIGA], [SHASHIN, SUMU]),
                understand('s4-read-mix', 'read', [ARUKU, KARAOKE], [KOOHII, GAIKOKU], [NICHIYOU, EIGA]),
                understand('s4-read-denwa', 'read', [DENWA], [KAFE], [KENKOU]),
                p.write(
                    's4-write-denwa',
                    'you-to-suru',
                    '{friend}に{denwashiyou}としましたが[、]{friend}は{demasendeshita}',
                    'Katakan: “Saya mencoba menelepon teman, tapi dia tidak mengangkat.”',
                    'Say: “I tried to call my friend, but they did not pick up.”',
                ),
                p.write(
                    's4-write-karaoke',
                    'to-shitara',
                    '{karaoke}で{sing-v}{toshitara}[、]{famous}な{song}がいいです',
                    'Katakan: “Seandainya bernyanyi di karaoke, saya pilih lagu terkenal.”',
                    'Say: “If I sang at karaoke, I would pick a famous song.”',
                ),
                p.write(
                    's4-write-kenkou',
                    'koto-ni-shiteiru',
                    '{kenkou}のために{every-day}{walk-v}{kotonishiteimasu}',
                    'Katakan: “Demi kesehatan, saya membiasakan diri jalan kaki setiap hari.”',
                    'Say: “For my health, I make it a rule to walk every day.”',
                ),
                match('s4-match-mix', ['neyou', 'toshitara', 'kotonishiteimasu', 'youga']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-youtosuru',
                    'you-to-suru',
                    '{song}を{utaou}としましたが[、]{koe}が{demasendeshita}',
                    'Katakan: “Saya mencoba bernyanyi, tapi suara saya tidak keluar.”',
                    'Say: “I tried to sing, but my voice would not come out.”',
                ),
                p.write(
                    'palm-toshitara',
                    'to-shitara',
                    '{foreign}に{go-v}{toshitara}[、]どこに{ikitaidesuka}',
                    'Tanya teman: seandainya pergi ke luar negeri, kamu mau ke mana?',
                    'Ask a friend: if you went abroad, where would you like to go?',
                ),
                p.write(
                    'palm-shiteiru',
                    'koto-ni-shiteiru',
                    '{night}は{coffee}を{drink-nai}{kotonishiteimasu}',
                    'Katakan: “Malam hari saya membiasakan diri tidak minum kopi.”',
                    'Say: “I make it a rule not to drink coffee at night.”',
                ),
                understand('palm-read', 'read', [SHASHIN, SUMU], [NERU, KARAOKE], [UTA, NICHIYOU]),
                understand('palm-listen', 'listen', [DENWA, KOOHII], [NERU, EIGA], [UTA, ARUKU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-youtosuru',
                    'you-to-suru',
                    '{hayaku}{neyou}としましたが[、]{nemuremasendeshita}',
                    'Katakan: “Saya mencoba tidur lebih awal, tapi tidak bisa tidur.”',
                    'Say: “I tried to go to sleep early, but I could not sleep.”',
                ),
                p.write(
                    'rev-toshitara',
                    'to-shitara',
                    '{movie}を{watch-v}{toshitara}[、]{youga}がいいです',
                    'Katakan: “Seandainya nonton film, saya pilih film Barat.”',
                    'Say: “If I watched a movie, I would pick a western film.”',
                ),
                p.write(
                    'rev-shiteiru',
                    'koto-ni-shiteiru',
                    '{every-day}{walk-v}{kotonishiteimasu}',
                    'Katakan: “Saya membiasakan diri jalan kaki setiap hari.”',
                    'Say: “I make it a rule to walk every day.”',
                ),
                understand('rev-read-sumu', 'read', [SUMU], [GAIKOKU], [KOOHII]),
                understand('rev-listen-shashin', 'listen', [SHASHIN], [DENWA], [KENKOU]),
                understand('rev-listen', 'listen', [UTA, NICHIYOU], [NERU, ARUKU], [SHASHIN, EIGA]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw73():
    """Bangun Paw 73 (spesifikasi sumber Pemetaan Kobe Paw 65) secara bersih."""
    return _build()
