"""Paw 46 (Kota 3 Okayama · Tahap 5 · Kelihatannya dan Katanya): Katanya & Sepertinya (〜そうです kabar / 〜らしい / 〜よう・みたい).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-46 ← k2-u10):
- 3 pola tata bahasa: `sou-denbun`, `rashii`, `you-mitai`.
- 6 kanji N4 baru: 祭 (祭り), 予 (予報), 報 (予報), 風 (風), 雲 (雲), 雪 (雪).
- 26 kosakata kunci blueprint (24 kata baru + 2 kata dasar N5 `wind` & `snow`, dengan
  `suku-sepi` untuk sepi/lengang agar tidak bentrok dengan `suku-v` lapar di paw-37,
  ditambah bentuk kata kerja lampau/keadaan untuk templat pola kabar & dugaan).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-46 ---
        n4_word('matsuri', 'まつり', 'festival', 'festival', '祭り'),
        n4_word('yohou', 'よほう', 'prakiraan, ramalan', 'forecast', '予報'),
        n4_word('tenkiyohou', 'てんきよほう', 'prakiraan cuaca', 'weather forecast', '天気予報'),
        n4_word('kumo', 'くも', 'awan', 'cloud', '雲'),
        n4_word('nyuusu', 'ニュース', 'berita', 'news'),
        n4_word('uwasa', 'うわさ', 'rumor, kabar angin', 'rumor', '噂'),
        n4_word('netto', 'ネット', 'internet', 'the internet'),
        n4_word('posutaa', 'ポスター', 'poster', 'poster'),
        n4_word('ibento', 'イベント', 'acara, event', 'event'),
        n4_word('pareedo', 'パレード', 'parade, pawai', 'parade'),
        n4_word('odori', 'おどり', 'tarian', 'dance', '踊り'),
        n4_word('yatai-n4', 'やたい', 'kedai kaki lima, stan makanan', 'food stall', '屋台'),
        n4_word('taifuu', 'たいふう', 'angin topan', 'typhoon', '台風'),
        n4_word('kaminari', 'かみなり', 'petir, guntur', 'thunder, lightning', '雷'),
        n4_word('kion', 'きおん', 'suhu udara', 'air temperature', '気温'),
        n4_word('sagaru-v', 'さがる', 'turun (suhu/harga)', 'to drop, to go down', '下がる'),
        n4_word('agaru-v', 'あがる', 'naik (suhu/harga)', 'to rise, to go up', '上がる'),
        n4_word('komu-v', 'こむ', 'ramai, padat', 'to get crowded', '混む'),
        n4_word('suku-sepi', 'すく', 'sepi, lengang', 'to become less crowded', '空く'),
        n4_word('heiten', 'へいてん', 'tutup toko (permanen / tutup hari itu)', 'closing of a shop', '閉店'),
        n4_word('raamenya', 'ラーメンや', 'kedai ramen', 'ramen shop', 'ラーメン屋'),
        n4_word('gyouretsu', 'ぎょうれつ', 'antrean panjang', 'long line, queue', '行列'),
        n4_word('rashiiyo', 'らしいよ', 'katanya lho (santai)', 'I heard that... (casual)'),
        n4_word('douyara', 'どうやら', 'tampaknya, sepertinya', 'apparently, it seems'),
        n4_word('hontouni', 'ほんとうに', 'sungguh, benar-benar', 'really, truly', '本当に'),
        # --- Kata bentukan untuk pola そうです (kabar) / らしい / よう・みたい ---
        form('kuru-v', 'くる', 'datang (bentuk kamus)', 'to come', '来る'),
        form('aru-plain', 'ある', 'ada (bentuk kamus)', 'to exist (plain)'),
        form('futta', 'ふった', 'turun hujan/salju (lampau)', 'fell (rain/snow)', '降った'),
        form('kondeiru', 'こんでいる', 'sedang ramai/padat', 'is crowded', '混んでいる'),
        form('suiteiru', 'すいている', 'sedang sepi/lengang', 'is uncrowded', '空いている'),
        form('dekiru-plain', 'できる', 'terbentuk, ada, bisa', 'to form / can do', '出来る'),
        form('tsuyoi-a', 'つよい', 'kuat, kencang', 'strong', '強い'),
        form('ooi-a', 'おおい', 'banyak', 'many, much', '多い'),
    ]

    p = N4Paw(
        46,
        text('Katanya & sepertinya', 'I heard & it seems'),
        words,
        [],
        {
            'sou-denbun': {
                'title': '(bentuk biasa)そうです',
                'reason': text(
                    'Pasang そうです langsung setelah bentuk biasa (termasuk い utuh atau だ untuk kata benda) untuk menyampaikan kabar dari sumber lain ("katanya ~").',
                    'Attach そうです directly after a plain form (keeping い, or だ after nouns) to report hearsay ("I heard that ~").',
                ),
            },
            'rashii': {
                'title': '(bentuk biasa)らしいです・らしいよ',
                'reason': text(
                    'らしいです menyatakan dugaan dari info atau rumor yang didengar (tanpa だ setelah kata benda/sifat な); らしいよ dipakai saat mengobrol santai.',
                    'らしいです expresses a guess based on heard info or rumor (no だ after nouns/な-adjectives); らしいよ is used casually.',
                ),
            },
            'you-mitai': {
                'title': '(biasa / Nの)ようです・(biasa / N)みたいです',
                'reason': text(
                    'ようです dan みたいです (lebih santai) menyatakan dugaan berdasarkan tanda yang kamu lihat, dengar, atau rasakan sendiri.',
                    'ようです and みたいです (more casual) express an inference from signs you directly see, hear, or sense.',
                ),
            },
        },
        prev='paw-45',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('祭', 'matsuri', 'まつ'),
        p.make_carrier('予', 'yohou', 'よ', 'tenkiyohou'),
        p.make_carrier('報', 'yohou', 'ほう', 'tenkiyohou'),
        p.make_carrier('風', 'wind', 'かぜ'),
        p.make_carrier('雲', 'kumo', 'くも'),
        p.make_carrier('雪', 'snow', 'ゆき'),
    ]

    # --- Langkah 1: sou-denbun (kabar festival & cuaca dari sumber) ---
    MATSURI_SOU = L('{tonight}{okayama}で{matsuri}が{aru-plain}そうです',
                    'Katanya malam ini ada festival di Okayama.',
                    'I heard there is a festival in Okayama tonight.', 'sou-denbun')
    TAIFUU_SOU = L('{tenkiyohou}によると、{tomorrow}{taifuu}が{kuru-v}そうです',
                   'Menurut prakiraan cuaca, katanya besok angin topan datang.',
                   'According to the weather forecast, a typhoon is coming tomorrow.', 'sou-denbun')
    KION_SAGARU_SOU = L('{nyuusu}によると、{kion}が{sagaru-v}そうです',
                        'Menurut berita, katanya suhu udara akan turun.',
                        'According to the news, the temperature will drop.', 'sou-denbun')
    KION_AGARU_SOU = L('{tomorrow}は{kion}が{agaru-v}そうです',
                       'Katanya besok suhu udara akan naik.',
                       'I heard the temperature will rise tomorrow.', 'sou-denbun')
    PARADE_SOU = L('{posutaa}によると、{ibento}で{pareedo}と{odori}が{aru-plain}そうです',
                   'Menurut poster, katanya di acara itu ada parade dan tarian.',
                   'According to the poster, there will be a parade and dance at the event.', 'sou-denbun')
    YATAI_SOU = L('{matsuri}は{yatai-n4}が{ooi-a}そうです',
                  'Katanya di festival itu kedai kaki limanya banyak.',
                  'I heard there are lots of food stalls at the festival.', 'sou-denbun')

    # --- Langkah 2: rashii & you-mitai ---
    RAAMEN_RASHII = L('{uwasa}では、{that-n}{raamenya}は{heiten}らしいです',
                      'Menurut rumor, katanya kedai ramen itu tutup.',
                      'Rumor has it that ramen shop is closing.', 'rashii')
    GYOURETSU_RASHII = L('{netto}によると、{delicious}{raamenya}は{gyouretsu}が{dekiru-plain}{rashiiyo}',
                         'Menurut internet, katanya kedai ramen enak itu selalu ada antrean panjang lho.',
                         'According to the internet, that delicious ramen shop gets a long line.', 'rashii')
    KAZE_MITAI = L('{kumo}が{ooi-a}し、{wind}が{tsuyoi-a}みたいです',
                   'Awannya banyak, dan sepertinya anginnya kencang.',
                   'There are lots of clouds, and it looks like the wind is strong.', 'you-mitai')
    YUKI_YOU = L('{douyara}{night}に{snow}が{futta}ようです',
                 'Tampaknya tadi malam turun salju.',
                 'Apparently it snowed during the night.', 'you-mitai')
    KAMINARI_MITAI = L('{moshikashitara}{kaminari}が{kuru-v}みたいです',
                       'Jangan-jangan sepertinya mau ada petir.',
                       'It seems thunder might be coming.', 'you-mitai')
    KOMU_MITAI = L('{station}の{atari}は{kondeiru}みたいです',
                   'Di sekitar stasiun sepertinya sedang ramai padat.',
                   'Around the station it looks crowded.', 'you-mitai')
    SUKU_YOU = L('{today}の{kafe}は{suiteiru}ようです',
                 'Hari ini kafenya sepertinya sedang sepi lengang.',
                 'Today the café seems uncrowded.', 'you-mitai')

    # --- Langkah 3: kontras そうです (kabar) vs そうです (tampak) vs みたい/らしい ---
    OISHII_SOU_DENBUN = L('{that-n}{raamenya}は{hontouni}{delicious}そうです',
                          'Katanya kedai ramen itu sungguh enak (mendengar dari orang lain).',
                          'I heard that ramen shop is truly delicious.', 'sou-denbun')
    OISHII_MITAI = L('{gyouretsu}が{aru-plain}から、{hontouni}{delicious}みたいです',
                     'Karena ada antrean panjang, sepertinya sungguh enak.',
                     'Since there is a long line, it seems truly delicious.', 'you-mitai')
    MATSURI_RASHII = L('{douyara}{tomorrow}の{ibento}も{komu-v}らしいです',
                       'Tampaknya acara besok juga katanya bakal ramai.',
                       'Apparently tomorrow\'s event is also going to be crowded.', 'rashii')

    groups = {
        'festival': ['matsuri', 'ibento', 'pareedo', 'odori', 'yatai-n4'],
        'media': ['yohou', 'tenkiyohou', 'nyuusu', 'uwasa', 'netto', 'posutaa'],
        'weather-n4': ['kumo', 'taifuu', 'kaminari', 'kion', 'sagaru-v', 'agaru-v'],
        'town-buzz': ['komu-v', 'suku-sepi', 'heiten', 'raamenya', 'gyouretsu'],
        'adverbs': ['rashiiyo', 'douyara', 'hontouni', 'tsuyoi-a', 'ooi-a'],
        'plain-f': ['kuru-v', 'aru-plain', 'futta', 'kondeiru', 'suiteiru', 'dekiru-plain'],
    }

    steps = [
        step(
            'one',
            'Katanya ada festival',
            'I heard there is a festival',
            [
                {'words': [*groups['festival'], *groups['media'], 'taifuu', 'kion', 'sagaru-v', 'agaru-v', 'kuru-v', 'aru-plain', 'ooi-a']},
                p.pattern(
                    'sou-denbun',
                    'Pakai bentuk biasa + そうです untuk menyampaikan kabar dari berita atau orang lain: おいしいそうです (katanya enak — い tetap utuh!).',
                    'Use plain form + そうです to report hearsay from news or others: おいしいそうです (I heard it is tasty — keep the い!).',
                    MATSURI_SOU,
                    TAIFUU_SOU,
                ),
                {'carrier': '祭'},
                {'carrier': '予'},
                {'carrier': '報'},
            ],
            [
                understand('s1-listen-matsuri', 'listen', [MATSURI_SOU], [TAIFUU_SOU], [PARADE_SOU]),
                understand('s1-read-kion', 'read', [KION_SAGARU_SOU], [KION_AGARU_SOU], [YATAI_SOU]),
                p.carrier_q('s1-carrier-matsuri', 'matsuri', ['matsuri', 'ibento', 'pareedo']),
                p.carrier_q('s1-carrier-yohou', 'yohou', ['yohou', 'tenkiyohou', 'nyuusu']),
                p.write(
                    's1-write-matsuri',
                    'sou-denbun',
                    '{tonight}{okayama}で{matsuri}が{aru-plain}そうです',
                    'Sampaikan kabar: katanya malam ini ada festival di Okayama.',
                    'Report the news: I heard there is a festival in Okayama tonight.',
                ),
                p.write(
                    's1-write-taifuu',
                    'sou-denbun',
                    '{tenkiyohou}によると、{tomorrow}{taifuu}が{kuru-v}そうです',
                    'Sampaikan kabar: menurut prakiraan cuaca, katanya besok angin topan datang.',
                    'Report: according to the weather forecast, a typhoon is coming tomorrow.',
                ),
                match('s1-match-festival', groups['festival']),
                match('s1-match-media', groups['media']),
            ],
        ),
        step(
            'two',
            'Sepertinya mau angin & salju',
            'Looks like wind & snow',
            [
                {'words': ['kumo', 'kaminari', *groups['town-buzz'], 'rashiiyo', 'douyara', 'tsuyoi-a', 'futta', 'kondeiru', 'suiteiru', 'dekiru-plain']},
                p.pattern(
                    'rashii',
                    'Pakai bentuk biasa + らしいです untuk dugaan dari info/rumor (tanpa だ sesudah kata benda): へいてんらしいです (katanya tutup toko).',
                    'Use plain form + らしいです for guesses based on heard info or rumor (no だ after nouns): へいてんらしいです.',
                    RAAMEN_RASHII,
                    GYOURETSU_RASHII,
                ),
                p.pattern(
                    'you-mitai',
                    'Pakai ようです / みたいです untuk dugaan dari tanda langsung yang terlihat atau terasa: ゆきがふったようです (tampaknya tadi turun salju).',
                    'Use ようです / みたいです for guesses from direct signs you see or feel: ゆきがふったようです (it seems it snowed).',
                    KAZE_MITAI,
                    YUKI_YOU,
                ),
                {'carrier': '風'},
                {'carrier': '雲'},
                {'carrier': '雪'},
            ],
            [
                understand('s2-listen-rashii', 'listen', [RAAMEN_RASHII], [GYOURETSU_RASHII], [KOMU_MITAI]),
                understand('s2-read-weather', 'read', [KAZE_MITAI], [YUKI_YOU], [KAMINARI_MITAI]),
                understand('s2-read-suku', 'read', [SUKU_YOU], [KOMU_MITAI], [RAAMEN_RASHII]),
                p.carrier_q('s2-carrier-kaze', 'wind', ['wind', 'kumo', 'snow']),
                p.carrier_q('s2-carrier-kumo', 'kumo', ['kumo', 'wind', 'taifuu']),
                p.carrier_q('s2-carrier-yuki', 'snow', ['snow', 'kumo', 'kaminari']),
                p.write(
                    's2-write-rashii',
                    'rashii',
                    '{uwasa}では、{that-n}{raamenya}は{heiten}らしいです',
                    'Ceritakan rumor: menurut rumor, katanya kedai ramen itu tutup.',
                    'Share the rumor: rumor has it that ramen shop is closing.',
                ),
                p.write(
                    's2-write-mitai',
                    'you-mitai',
                    '{station}の{atari}は{kondeiru}みたいです',
                    'Lihat keramaian: di sekitar stasiun sepertinya sedang ramai padat.',
                    'Looking at the crowd: around the station it looks crowded.',
                ),
                match('s2-match-weather', groups['weather-n4']),
                match('s2-match-town', groups['town-buzz']),
                match('s2-match-plain', groups['plain-f']),
            ],
        ),
        step(
            'three',
            'Kelihatannya vs Katanya',
            'Looks like vs I heard',
            [
                {'words': ['hontouni']},
            ],
            [
                understand('s3-listen-contrast', 'listen', [OISHII_SOU_DENBUN], [OISHII_MITAI], [MATSURI_RASHII]),
                understand('s3-read-contrast', 'read', [OISHII_MITAI], [OISHII_SOU_DENBUN], [SUKU_YOU]),
                p.write(
                    's3-write-denbun',
                    'sou-denbun',
                    '{that-n}{raamenya}は{hontouni}{delicious}そうです',
                    'Sampaikan kabar dari teman: katanya kedai ramen itu sungguh enak.',
                    'Report what you heard: I heard that ramen shop is truly delicious.',
                ),
                p.write(
                    's3-write-you',
                    'you-mitai',
                    '{douyara}{night}に{snow}が{futta}ようです',
                    'Dugaan dari jalan yang putih: tampaknya tadi malam turun salju.',
                    'Guess from the white street: apparently it snowed during the night.',
                ),
                match('s3-match-adverbs', groups['adverbs']),
            ],
        ),
        step(
            'four',
            'Bertukar kabar di Stasiun Okayama',
            'Catching up at Okayama Station',
            [],
            [
                understand('s4-listen-chat1', 'listen', [MATSURI_SOU, YATAI_SOU], [TAIFUU_SOU, KAZE_MITAI], [RAAMEN_RASHII, OISHII_MITAI]),
                understand('s4-read-chat2', 'read', [GYOURETSU_RASHII, OISHII_SOU_DENBUN], [PARADE_SOU, KOMU_MITAI], [KION_SAGARU_SOU, YUKI_YOU]),
                p.write(
                    's4-write-kion',
                    'sou-denbun',
                    '{nyuusu}によると、{kion}が{sagaru-v}そうです',
                    'Ceritakan berita: menurut berita, katanya suhu udara akan turun.',
                    'Report the news: according to the news, the temperature will drop.',
                ),
                p.write(
                    's4-write-gyouretsu',
                    'you-mitai',
                    '{gyouretsu}が{aru-plain}から、{hontouni}{delicious}みたいです',
                    'Bilang karena ada antrean panjang, sepertinya sungguh enak.',
                    'Say since there is a long line, it seems truly delicious.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Kabar Okayama',
            'Okayama news challenge',
            [],
            [
                p.write(
                    'palm-denbun',
                    'sou-denbun',
                    '{matsuri}は{yatai-n4}が{ooi-a}そうです',
                    'Sampaikan kabar: katanya di festival itu kedai kaki limanya banyak.',
                    'Report: I heard there are lots of food stalls at the festival.',
                ),
                p.write(
                    'palm-rashii',
                    'rashii',
                    '{douyara}{tomorrow}の{ibento}も{komu-v}らしいです',
                    'Bilang tampaknya acara besok juga katanya bakal ramai.',
                    'Say apparently tomorrow\'s event is also going to be crowded.',
                ),
                p.write(
                    'palm-mitai',
                    'you-mitai',
                    '{today}の{kafe}は{suiteiru}ようです',
                    'Bilang hari ini kafenya sepertinya sedang sepi lengang.',
                    'Say today the café seems uncrowded.',
                ),
                understand('palm-listen', 'listen', [TAIFUU_SOU, KAZE_MITAI], [MATSURI_SOU, KOMU_MITAI], [RAAMEN_RASHII, SUKU_YOU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-denbun',
                    'sou-denbun',
                    '{tomorrow}は{kion}が{agaru-v}そうです',
                    'Sampaikan kabar: katanya besok suhu udara akan naik.',
                    'Report: I heard the temperature will rise tomorrow.',
                ),
                p.write(
                    'rev-rashii',
                    'rashii',
                    '{uwasa}では、{that-n}{raamenya}は{heiten}らしいです',
                    'Ceritakan rumor: menurut rumor, katanya kedai ramen itu tutup.',
                    'Share the rumor: rumor has it that ramen shop is closing.',
                ),
                p.write(
                    'rev-mitai',
                    'you-mitai',
                    '{kumo}が{ooi-a}し、{wind}が{tsuyoi-a}みたいです',
                    'Lihat langit: awannya banyak, dan sepertinya anginnya kencang.',
                    'Look at the sky: there are lots of clouds, and it looks like the wind is strong.',
                ),
                understand('rev-listen', 'listen', [OISHII_SOU_DENBUN, OISHII_MITAI], [KION_SAGARU_SOU, YUKI_YOU], [PARADE_SOU, MATSURI_RASHII]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw46():
    return _build()


PAW46 = build_paw46()
