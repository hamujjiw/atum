import paw35  # noqa: F401  kata Paw 35 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('fire-n', 'ひ', 'api', 'fire', '火'),
    word('soil-n', 'つち', 'tanah', 'soil, earth', '土'),
    word('okayama', 'おかやま', 'Okayama', 'Okayama', '岡山'),
    word('if-moshi', 'もし', 'seandainya, jikalau', 'if (hypothetical)'),
    word('contact-n', 'れんらく', 'kabar, menghubungi', 'contact, getting in touch', '連絡'),
    word('effort-v', 'がんばる', 'berusaha keras, semangat', 'to do one’s best', '頑張る'),
    word('dream-n', 'ゆめ', 'mimpi, cita-cita', 'dream', '夢'),
    word('memory-n', 'おもいで', 'kenangan', 'memory, recollection', '思い出'),
    word('farewell-n', 'おわかれ', 'perpisahan', 'farewell, parting', 'お別れ'),
    word('safe-na', 'あんぜん', 'aman', 'safe, safety', '安全'),
    form('arrive-tara', 'ついたら', 'kalau sudah sampai', 'when/if arriving', '着いたら'),
    form('rain-tara', 'ふったら', 'kalau turun hujan', 'if it rains', '降ったら'),
    form('eat-tara', 'たべたら', 'sesudah makan', 'after eating', '食べたら'),
    form('free-dattara', 'ひまだったら', 'kalau senggang', 'if free', '暇だったら'),
    form('rain-temo', 'ふっても', 'walaupun turun hujan', 'even if it rains', '降っても'),
    form('expensive-temo', 'たかくても', 'walaupun mahal', 'even if expensive', '高くても'),
    form('difficult-temo', 'むずかしくても', 'walaupun sulit', 'even if difficult', '難しくても'),
    form('tired-temo', 'つかれても', 'walaupun lelah', 'even if tired', '疲れても'),
    form('cold-temo', 'さむくても', 'walaupun dingin', 'even if cold', '寒くても'),
    form('contact-masu', 'れんらくします', 'menghubungi (sopan)', 'contact (polite)', '連絡します'),
    form('effort-masu', 'がんばります', 'berusaha keras (sopan)', 'do my best (polite)', '頑張ります'),
]

P = Paw(36, text('Buat rencana bersyarat dan pamit menuju Okayama', 'Make conditional plans and say farewell before Okayama'), WORDS, [], {
    'tara-cond': {'title': 'Vたら・いAかったら・なA/Nだったら',
                  'reason': text('Untuk syarat "kalau ..." atau urutan "sesudah ...": bentuk Vた + ら (ついたら), benda/なA + だったら (ひまだったら).',
                                 'For "if ..." or "once ...": Vた-form + ら (ついたら), noun/な-adj + だったら (ひまだったら).')},
    'temo-conc': {'title': 'Vても・いAくても・なA/Nでも',
                  'reason': text('Untuk "walaupun ...": Vて + も (ふっても), sifat い ganti い jadi くても (たかくても, むずかしくても).',
                                 'For "even if ...": Vて + も (ふっても), い-adj changes い to くても (たかくても, むずかしくても).')},
    'hiroshima-bye': {'title': 'Pamit & janji kota berikut',
                      'reason': text('Gabungkan たら, ても, dan ucapan terima kasih saat pamit ke Okayama.',
                                     'Combine たら, ても, and thanks when saying goodbye for Okayama.')},
}, prev='paw-35')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('火', 'fire-n', 'ひ'),
     'example': {'jp': '花火', 'kana': 'はなび', 'meaning': text('kembang api', 'fireworks')}},
    {**carrier('土', 'soil-n', 'つち'),
     'example': {'jp': '土', 'kana': 'つち', 'meaning': text('tanah', 'soil')}},
]

TARA_OKAYAMA = L('{okayama}に{arrive-tara}、{contact-masu}ね', 'Kalau sudah sampai di Okayama, saya kabari ya.',
                 'Once I arrive in Okayama, I will contact you.', 'tara-cond')
TARA_AIRPORT = L('{airport}に{arrive-tara}、{phone-n}をしてください', 'Kalau sudah sampai di bandara, tolong telepon.',
                 'When you arrive at the airport, please call.', 'tara-cond')
TARA_STATION = L('{station}に{arrive-tara}、{contact-masu}', 'Kalau sudah sampai di stasiun, saya hubungi.',
                 'When I get to the station, I will get in touch.', 'tara-cond')
TARA_RAIN_HOME = L('{rain}が{rain-tara}、{house}で{movie}を{watch-mashou}', 'Kalau hujan, ayo nonton film di rumah.',
                   'If it rains, let us watch a movie at home.', 'tara-cond')
TARA_FREE_GO = L('{if-moshi}{free-dattara}、{together}{go-mashou}', 'Seandainya senggang, ayo pergi bersama.',
                 'If you are free, let us go together.', 'tara-cond')
TARA_EAT_GO = L('{meal}を{eat-tara}、{go-mashou}', 'Sesudah makan, ayo berangkat.',
                'After eating, let us go.', 'tara-cond')
ASK_IF_RAIN = L('{if-moshi}{rain}が{rain-tara}、{dou}しますか', 'Seandainya hujan, kamu bagaimana?',
                'If it rains, what will you do?', 'tara-cond')

TEMO_RAIN_GO = L('{rain}が{rain-temo}、{okayama}へ{go-masu}', 'Walaupun hujan, saya tetap pergi ke Okayama.',
                 'Even if it rains, I will go to Okayama.', 'temo-conc')
TEMO_EXPENSIVE = L('{expensive-temo}、{this-n}{camera}を{buy-tai}です', 'Walaupun mahal, saya ingin membeli kamera ini.',
                   'Even if it is expensive, I want to buy this camera.', 'temo-conc')
TEMO_KANJI = L('{kanji-n}は{difficult-temo}、{interesting}です', 'Walaupun sulit, kanji itu menarik.',
               'Even though kanji is difficult, it is interesting.', 'temo-conc')
TEMO_TIRED = L('{tired-temo}、{every-day}{study-masu}', 'Walaupun lelah, saya belajar setiap hari.',
               'Even if I am tired, I study every day.', 'temo-conc')
TEMO_COLD = L('{cold-temo}、{sea}へ{go-tai}です', 'Walaupun dingin, saya ingin pergi ke laut.',
              'Even if it is cold, I want to go to the sea.', 'temo-conc')
FIRE_SOIL = L('{fire-n}と{soil-n}は{safe-na}に{keep-rule}', 'Menjaga api dan tanah dengan aman.',
              'Keep fire and soil safe.', None)

BYE_MEMORY = L('{hiroshima}の{memory-n}は{most}{good}{experience}でした',
               'Kenangan Hiroshima adalah pengalaman terbaik.',
               'Memories of Hiroshima were the best experience.', 'hiroshima-bye')
BYE_DREAM = L('{okayama}で{new}{dream-n}のために{effort-masu}', 'Di Okayama saya akan berusaha untuk mimpi baru.',
              'In Okayama I will do my best for a new dream.', 'hiroshima-bye')
BYE_FAREWELL = L('{farewell-n}は{lonely-a}ですが、{again-adv}{meet-mashou}',
                 'Perpisahan memang sedih, tetapi ayo bertemu lagi.',
                 'Parting is lonely, but let us meet again.', 'hiroshima-bye')
BYE_CONTACT = L('{okayama}に{arrive-tara}、{contact-n}を{effort-v}',
                'Kalau sudah sampai di Okayama, berusaha memberi kabar.',
                'Once arriving in Okayama, make sure to keep in touch.', 'hiroshima-bye')
BYE_THANKS = L('{hiroshima}の{friend}、{various}{teach-te}くれて{thanks-past}',
               'Teman Hiroshima, terima kasih sudah mengajari banyak hal.',
               'Hiroshima friends, thank you for teaching me so much.', 'hiroshima-bye')
BYE_FIRE_SAFE = L('{fire-n}に{be-careful}、{soil-n}の{flower}を{watch-masu}',
                  'Berhati-hati dengan api, melihat bunga di tanah.',
                  'Be careful with fire, and look at the flowers on the earth.', 'hiroshima-bye')

GROUPS = {
    'grad-n': ['fire-n', 'soil-n', 'okayama', 'if-moshi', 'contact-n'],
    'grad-v': ['effort-v', 'dream-n', 'memory-n', 'farewell-n', 'safe-na'],
    'tara-f': ['arrive-tara', 'rain-tara', 'eat-tara', 'free-dattara'],
    'temo-f': ['rain-temo', 'expensive-temo', 'difficult-temo', 'tired-temo', 'cold-temo'],
    'bye-f': ['contact-masu', 'effort-masu', 'okayama'],
}

PAW36 = P.build([
    step('one', 'Kalimat syarat & urutan (〜たら)', 'Conditional & sequential plans (〜たら)', [
        {'words': [*GROUPS['grad-n'], *GROUPS['tara-f'], 'contact-masu']},
        P.pattern('tara-cond', 'Bentuk Vた + ら artinya "kalau ..." atau "sesudah ...". Benda/なA memakai だったら.',
                  'Vた-form + ら means "if ..." or "once ...". Nouns and な-adjectives use だったら.',
                  TARA_OKAYAMA, TARA_RAIN_HOME),
        {'carrier': '火'},
        {'carrier': '土'},
    ], [
        understand('tr-listen', 'listen', [ASK_IF_RAIN, TARA_RAIN_HOME], [TARA_OKAYAMA], [TARA_AIRPORT]),
        understand('tr-read', 'read', [TARA_STATION], [TARA_FREE_GO], [TARA_EAT_GO]),
        understand('tr-read-2', 'read', [TARA_EAT_GO, TARA_AIRPORT],
                   [TARA_EAT_GO, TARA_STATION], [TARA_OKAYAMA, TARA_AIRPORT]),
        P.carrier('carrier-hi', 'fire-n', ['fire-n', 'water', 'tree']),
        P.carrier('carrier-tsuchi', 'soil-n', ['soil-n', 'mountain', 'river']),
        P.write('tr-okayama-guided', 'tara-cond', '{okayama}に{arrive-tara}{contact-masu}[ね]',
                'Bilang: “Kalau sudah sampai di Okayama, saya akan mengabari.”',
                'Say: “Once I arrive in Okayama, I will contact you.”'),
        P.write('tr-rain-guided', 'tara-cond', '{rain}が{rain-tara}{house}で{movie}を{watch-mashou}',
                'Bilang: “Kalau hujan, ayo menonton film di rumah.”',
                'Say: “If it rains, let us watch a movie at home.”'),
        match('grad-n-words', GROUPS['grad-n']),
        match('tara-f-words', GROUPS['tara-f']),
    ]),
    step('two', 'Walaupun begitu tetap dilakukan (〜ても)', 'Even if so (〜ても)', [
        {'words': [*GROUPS['temo-f'], 'safe-na']},
        P.pattern('temo-conc', 'Vて + も (ふっても) atau いA ganti い jadi くても (むずかしくても) artinya "walaupun ...".',
                  'Vて + も (ふっても) or い-adj changing い to くても (むずかしくても) means "even if ...".',
                  TEMO_RAIN_GO, TEMO_KANJI),
    ], [
        understand('tm-listen', 'listen', [ASK_IF_RAIN, TEMO_RAIN_GO], [TEMO_EXPENSIVE], [TEMO_KANJI]),
        understand('tm-read', 'read', [TEMO_TIRED], [TEMO_COLD], [FIRE_SOIL]),
        understand('tm-read-2', 'read', [TEMO_COLD, TEMO_TIRED],
                   [TEMO_COLD, TEMO_RAIN_GO], [TEMO_KANJI, TEMO_TIRED]),
        P.write('tm-rain-guided', 'temo-conc', [f'{{rain}}が{{rain-temo}}{{okayama}}{p}{{go-masu}}' for p in ('へ', 'に')],
                'Bilang: “Walaupun hujan, saya tetap pergi ke Okayama.”',
                'Say: “Even if it rains, I will go to Okayama.”'),
        P.write('tm-kanji-guided', 'temo-conc', '{kanji-n}は{difficult-temo}{interesting}です',
                'Bilang: “Walaupun sulit, kanji itu menarik.”',
                'Say: “Even though kanji is difficult, it is interesting.”'),
        match('temo-f-words', GROUPS['temo-f']),
    ]),
    step('three', 'Pamit dari Hiroshima menuju Okayama', 'Farewell to Hiroshima, onward to Okayama', [
        {'words': ['effort-v', 'dream-n', 'memory-n', 'farewell-n', 'effort-masu']},
        P.pattern('hiroshima-bye', 'Gabungkan たら, ても, dan rasa terima kasih untuk berpamitan dan melangkah ke kota berikutnya.',
                  'Combine たら, ても, and gratitude to say goodbye and step into the next city.',
                  BYE_MEMORY, BYE_FAREWELL),
    ], [
        understand('by-listen', 'listen', [BYE_FAREWELL], [BYE_MEMORY], [BYE_DREAM]),
        understand('by-read', 'read', [BYE_THANKS], [BYE_CONTACT], [BYE_FIRE_SAFE]),
        understand('by-read-2', 'read', [BYE_DREAM, BYE_FAREWELL],
                   [BYE_DREAM, BYE_MEMORY], [BYE_THANKS, BYE_FAREWELL]),
        P.write('by-dream-guided', 'hiroshima-bye', '{okayama}で{new}{dream-n}のために{effort-masu}',
                'Bilang: “Di Okayama saya akan berusaha untuk mimpi baru.”',
                'Say: “In Okayama I will do my best for a new dream.”'),
        P.write('by-farewell-guided', 'hiroshima-bye', '{farewell-n}は{lonely-a}ですが{again-adv}{meet-mashou}',
                'Bilang: “Perpisahan memang sedih, tetapi ayo bertemu lagi.”',
                'Say: “Parting is lonely, but let us meet again.”'),
        match('grad-v-words', GROUPS['grad-v']),
        match('bye-f-words', GROUPS['bye-f']),
    ]),
    step('four', 'Malam terakhir di peron stasiun Hiroshima', 'Last evening on the Hiroshima station platform', [], [
        understand('mix-listen', 'listen', [ASK_IF_RAIN, TEMO_RAIN_GO], [ASK_IF_RAIN, TARA_RAIN_HOME], [BYE_FAREWELL]),
        understand('mix-read', 'read', [BYE_THANKS], [TEMO_TIRED], [TARA_AIRPORT]),
        P.write('tr-transfer', 'tara-cond', '{airport}に{arrive-tara}{phone-n}をしてください',
                'Bilang: “Kalau sudah sampai di bandara, tolong telepon.”',
                'Say: “When you arrive at the airport, please call.”'),
        P.write('tm-transfer', 'temo-conc', '{tired-temo}{every-day}{study-masu}',
                'Bilang: “Walaupun lelah, saya belajar setiap hari.”',
                'Say: “Even if I am tired, I study every day.”'),
        P.write('by-transfer', 'hiroshima-bye', '{hiroshima}の{memory-n}は{most}{good}{experience}でした',
                'Bilang: “Kenangan Hiroshima adalah pengalaman terbaik.”',
                'Say: “Memories of Hiroshima were the best experience.”'),
    ]),
    step('palm', 'Buat rencana bersyarat dan pamit menuju Okayama', 'Make conditional plans and say farewell before Okayama', [], [
        P.write('palm-tr', 'tara-cond', '[{meal}を]{eat-tara}{go-mashou}',
                'Bilang: “Sesudah makan, ayo berangkat.”', 'Say: “After eating, let us go.”'),
        P.write('palm-tm', 'temo-conc', [f'{{cold-temo}}{{sea}}{p}{{go-tai}}です' for p in ('へ', 'に')],
                'Bilang: “Walaupun dingin, saya ingin pergi ke laut.”',
                'Say: “Even if it is cold, I want to go to the sea.”'),
        P.write('palm-by', 'hiroshima-bye', '{hiroshima}の{friend}{various}{teach-te}くれて{thanks-past}',
                'Bilang: “Teman Hiroshima, terima kasih banyak sudah mengajari berbagai hal.”',
                'Say: “Hiroshima friends, thank you very much for teaching me so many things.”'),
        understand('palm-listen', 'listen', [ASK_IF_RAIN, TARA_RAIN_HOME], [ASK_IF_RAIN, TEMO_RAIN_GO], [BYE_DREAM]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-tr', 'tara-cond', '{okayama}に{arrive-tara}{contact-masu}[ね]',
                'Bilang: “Kalau sudah sampai di Okayama, saya akan mengabari.”',
                'Say: “Once I arrive in Okayama, I will contact you.”'),
        P.write('review-tm', 'temo-conc', [f'{{rain}}が{{rain-temo}}{{okayama}}{p}{{go-masu}}' for p in ('へ', 'に')],
                'Bilang: “Walaupun hujan, saya tetap pergi ke Okayama.”',
                'Say: “Even if it rains, I will go to Okayama.”'),
        P.write('review-by', 'hiroshima-bye', '{okayama}で{new}{dream-n}のために{effort-masu}',
                'Bilang: “Di Okayama saya akan berusaha untuk mimpi baru.”',
                'Say: “In Okayama I will do my best for a new dream.”'),
        understand('review-listen', 'listen', [ASK_IF_RAIN, TEMO_RAIN_GO], [ASK_IF_RAIN, TARA_RAIN_HOME], [BYE_MEMORY]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
