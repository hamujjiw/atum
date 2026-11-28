import paw34  # noqa: F401  kata Paw 34 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('say-v', 'いう', 'berkata, menyebut', 'to say, to tell', '言う'),
    word('think-v', 'おもう', 'berpikir, merasa', 'to think', '思う'),
    word('news-n', 'ニュース', 'berita', 'news'),
    word('opinion-n', 'いけん', 'pendapat', 'opinion', '意見'),
    word('true-na', 'ほんとう', 'benar, sungguh', 'true, really', '本当'),
    word('study-abroad', 'りゅうがく', 'kuliah di luar negeri', 'studying abroad', '留学'),
    word('probably', 'たぶん', 'mungkin, barangkali', 'probably, maybe', '多分'),
    word('deshou', 'でしょう', '..., kan? / mungkin ...', '..., right? / probably'),
    word('weather-forecast', 'てんきよほう', 'prakiraan cuaca', 'weather forecast', '天気予報'),
    word('design-n', 'デザイン', 'desain', 'design'),
    word('useful-na', 'やくにたつ', 'bermanfaat, berguna', 'useful, helpful', '役に立つ'),
    word('about-n', 'について', 'tentang, mengenai', 'about, concerning'),
    form('think-masu', 'おもいます', 'menurut saya, berpikir (sopan)', 'think (polite)', '思います'),
    form('say-masu', 'いいます', 'berkata (sopan)', 'say (polite)', '言います'),
    form('say-mashita', 'いいました', 'telah berkata (sopan)', 'said (polite)', '言いました'),
    form('say-te-imasu', 'いっています', 'sedang berkata (sopan)', 'is saying (polite)', '言っています'),
    form('rain-fall-plain', 'ふる', 'turun (hujan/salju, biasa)', 'fall (rain/snow, plain)', '降る'),
    form('rain-not-fall', 'ふらない', 'tidak turun (hujan, biasa)', 'not fall (rain, plain)', '降らない'),
    form('not-tasty-plain', 'おいしくない', 'tidak enak (biasa)', 'not tasty (plain)'),
    form('will-become-cold', 'さむくなる', 'akan menjadi dingin (biasa)', 'will get cold (plain)', '寒くなる'),
]

P = Paw(35, text('Sampaikan pendapat, kabar, dan perkiraan', 'Express opinions, report news, and check assumptions'), WORDS, [], {
    'to-omou': {'title': '(bentuk biasa)と思います',
                'reason': text('Untuk menyatakan pendapat/dugaan: kalimat bentuk biasa + とおもいます. Kata benda/なA memakai だ.',
                               'To express opinions/guesses: plain-form clause + とおもいます. Nouns/な-adjectives add だ.')},
    'to-iu': {'title': '(bentuk biasa)と言いました',
              'reason': text('Untuk menyampaikan ucapan orang atau berita: kalimat bentuk biasa + といいました (bilang bahwa ...).',
                             'To report what someone or the news said: plain-form clause + といいました.')},
    'deshou-q': {'title': '(bentuk biasa)でしょう？',
                 'reason': text('Untuk memastikan sesuatu dengan lawan bicara (\"..., kan?\"): bentuk biasa (tanpa だ) + でしょう？.',
                                'To confirm something you assume (\"..., right?\"): plain form (dropping だ) + でしょう？.')},
}, prev='paw-34')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('言', 'say-v', 'い'),
]

OMOU_RAIN = L('{tomorrow}は{rain}が{rain-fall-plain}と{think-masu}', 'Menurut saya besok turun hujan.',
              'I think it will rain tomorrow.', 'to-omou')
OMOU_NO_RAIN = L('{tomorrow}は{rain}が{rain-not-fall}と{think-masu}', 'Menurut saya besok tidak turun hujan.',
                 'I do not think it will rain tomorrow.', 'to-omou')
OMOU_OKONOMI = L('{hiroshima}の{okonomiyaki}は{most}{delicious}と{think-masu}',
                 'Menurut saya okonomiyaki Hiroshima paling enak.',
                 'I think Hiroshima okonomiyaki is the most delicious.', 'to-omou')
OMOU_MIYAJIMA = L('{miyajima}は{very}{pretty}{copula-da}と{think-masu}',
                  'Menurut saya Miyajima sangat indah.',
                  'I think Miyajima is very beautiful.', 'to-omou')
OMOU_COME_NAI = L('{probably}{friend}は{come-nai}と{think-masu}', 'Mungkin teman tidak datang.',
                  'I think my friend probably will not come.', 'to-omou')
OMOU_GET_COLD = L('{tomorrow}は{will-become-cold}と{think-masu}', 'Menurut saya besok akan menjadi dingin.',
                  'I think it will get cold tomorrow.', 'to-omou')
OMOU_USEFUL = L('{japanese-lang}は{useful-na}と{think-masu}', 'Menurut saya bahasa Jepang bermanfaat.',
                'I think Japanese is useful.', 'to-omou')
ASK_OPINION = L('{this-n}{design-n}{about-n}、{dou}{think-masu}か', 'Bagaimana pendapatmu tentang desain ini?',
                'What do you think about this design?', 'to-omou')
ANS_OPINION = L('{true-na}に{awesome}と{think-masu}', 'Menurut saya benar-benar keren.',
                'I think it is really awesome.', 'to-omou')
OPINION_PLAIN = L('{opinion-n}を{think-v}、{say-v}。{not-tasty-plain}と{think-masu}',
                  'Memikirkan dan mengatakan pendapat; merasa tidak enak.',
                  'Think and state an opinion; think it is not tasty.', 'to-omou')

IU_NEWS_RAIN = L('{news-n}は{tomorrow}は{rain}{copula-da}と{say-mashita}', 'Berita bilang besok hujan.',
                 'The news said it will rain tomorrow.', 'to-iu')
IU_FORECAST = L('{weather-forecast}は{warm}と{say-te-imasu}', 'Prakiraan cuaca mengatakan cuaca hangat.',
                'The weather forecast says it is warm.', 'to-iu')
IU_TEACHER_OFF = L('{teacher}は{tomorrow}は{day-off}{copula-da}と{say-mashita}', 'Guru bilang besok libur.',
                   'The teacher said tomorrow is a day off.', 'to-iu')
IU_FRIEND_TRIP = L('{friend}は{kyoto}へ{go-v}と{say-mashita}', 'Teman bilang dia akan pergi ke Kyoto.',
                   'My friend said they are going to Kyoto.', 'to-iu')
IU_ABROAD = L('{younger-sister}は{japan}へ{study-abroad}すると{say-mashita}',
              'Adik perempuan saya bilang dia akan kuliah di Jepang.',
              'My younger sister said she will study abroad in Japan.', 'to-iu')
ASK_WHAT_SAID = L('{teacher}はなに と{say-mashita}か', 'Guru bilang apa?',
                  'What did the teacher say?', 'to-iu')
ASK_WHAT_CALLED = L('{this}は{japanese-lang}でなに と{say-masu}か', 'Ini disebut apa dalam bahasa Jepang?',
                    'What do you call this in Japanese?', 'to-iu')

DESHOU_COLD = L('{tomorrow}も{cold-weather}{deshou}？', 'Besok juga dingin, kan?',
                'It will be cold tomorrow too, right?', 'deshou-q')
DESHOU_TOUGH = L('{work-n}は{tough-na}{deshou}？', 'Pekerjaannya berat, kan?',
                 'Work must be tough, right?', 'deshou-q')
DESHOU_LONELY = L('{family}と{meet-v}{koto}ができなくて、{lonely-a}{deshou}？',
                  'Kamu kesepian karena tidak bisa bertemu keluarga, kan?',
                  'You must be lonely not being able to see your family, right?', 'deshou-q')
DESHOU_HOT = L('{summer}の{hiroshima}は{hot-weather}{deshou}？', 'Musim panas Hiroshima panas, kan?',
               'Hiroshima summers are hot, right?', 'deshou-q')
DESHOU_YES = L('{yes}、{very}{hot-weather}です', 'Ya, sangat panas.',
               'Yes, it is very hot.', 'deshou-q')

GROUPS = {
    'op-base': ['say-v', 'think-v', 'news-n', 'opinion-n', 'true-na'],
    'op-info': ['study-abroad', 'probably', 'deshou', 'weather-forecast'],
    'op-extra': ['design-n', 'useful-na', 'about-n'],
    'op-masu': ['think-masu', 'say-masu', 'say-mashita', 'say-te-imasu'],
    'op-plain': ['rain-fall-plain', 'rain-not-fall', 'not-tasty-plain', 'will-become-cold'],
}

PAW35 = P.build([
    step('one', 'Menyampaikan pendapat (〜と思います)', 'Giving your opinion (〜と思います)', [
        {'words': [*GROUPS['op-base'], *GROUPS['op-extra'], 'probably', 'think-masu', *GROUPS['op-plain']]},
        P.pattern('to-omou', 'Kalimat bentuk biasa + とおもいます untuk bilang "menurut saya ...". Benda/なA tambah だ.',
                  'Plain-form clause + とおもいます means "I think ...". Nouns and な-adjectives take だ.',
                  OMOU_RAIN, OMOU_MIYAJIMA),
        {'carrier': '言'},
    ], [
        understand('om-listen', 'listen', [ASK_OPINION, ANS_OPINION], [OMOU_RAIN], [OMOU_OKONOMI]),
        understand('om-read', 'read', [OMOU_NO_RAIN], [OMOU_COME_NAI], [OMOU_GET_COLD]),
        understand('om-more', 'read', [OMOU_USEFUL], [OMOU_MIYAJIMA], [OPINION_PLAIN]),
        P.carrier('carrier-iu', 'say-v', ['say-v', 'speak-v', 'listen-v']),
        P.write('om-rain-guided', 'to-omou', '{tomorrow}は{rain}が{rain-fall-plain}と{think-masu}',
                'Bilang menurutmu besok turun hujan.', 'Say you think it will rain tomorrow.'),
        P.write('om-miyajima-guided', 'to-omou', '{miyajima}は{very}{pretty}{copula-da}と{think-masu}',
                'Bilang menurutmu Miyajima sangat indah.', 'Say you think Miyajima is very beautiful.'),
        match('op-base-words', GROUPS['op-base']),
        match('op-plain-words', GROUPS['op-plain']),
    ]),
    step('two', 'Menyampaikan ucapan & berita (〜と言いました)', 'Reporting speech & news (〜と言いました)', [
        {'words': ['study-abroad', 'weather-forecast', 'say-masu', 'say-mashita', 'say-te-imasu']},
        P.pattern('to-iu', 'Kalimat bentuk biasa + といいました untuk menyampaikan apa yang dikatakan seseorang atau berita.',
                  'Plain-form clause + といいました reports what someone or the news said.',
                  IU_NEWS_RAIN, IU_TEACHER_OFF),
    ], [
        understand('iu-listen', 'listen', [IU_NEWS_RAIN], [IU_TEACHER_OFF], [IU_FRIEND_TRIP]),
        understand('iu-read', 'read', [IU_FORECAST], [IU_ABROAD], [ASK_WHAT_CALLED]),
        P.write('iu-news-guided', 'to-iu', '{news-n}は{tomorrow}は{rain}{copula-da}と{say-mashita}',
                'Bilang berita mengatakan besok hujan.', 'Say the news said it will rain tomorrow.'),
        P.write('iu-friend-guided', 'to-iu', '{friend}は{kyoto}へ{go-v}と{say-mashita}',
                'Bilang temanmu mengatakan akan pergi ke Kyoto.', 'Say your friend said they are going to Kyoto.'),
        match('op-masu-words', GROUPS['op-masu']),
        match('op-extra-words', GROUPS['op-extra']),
    ]),
    step('three', 'Memastikan perkiraan (〜でしょう？)', 'Checking assumptions (〜でしょう？)', [
        {'words': ['deshou']},
        P.pattern('deshou-q', 'Bentuk biasa (tanpa だ) + でしょう？ dengan nada naik artinya "..., kan?".',
                  'Plain form (without だ) + でしょう？ with rising tone means "..., right?".',
                  DESHOU_COLD, DESHOU_TOUGH),
    ], [
        understand('ds-listen', 'listen', [DESHOU_HOT, DESHOU_YES], [DESHOU_COLD], [DESHOU_TOUGH]),
        understand('ds-read', 'read', [DESHOU_LONELY], [DESHOU_COLD], [DESHOU_TOUGH]),
        P.write('ds-cold-guided', 'deshou-q', '{tomorrow}も{cold-weather}{deshou}？',
                'Pastikan ke temanmu: besok juga dingin, kan?', 'Check with your friend: it will be cold tomorrow too, right?'),
        P.write('ds-tough-guided', 'deshou-q', '{work-n}は{tough-na}{deshou}？',
                'Pastikan ke temanmu: pekerjaannya berat, kan?', 'Check with your friend: work must be tough, right?'),
        match('op-info-words', GROUPS['op-info']),
    ]),
    step('four', 'Diskusi cuaca dan kabar teman di Hiroshima', 'Discussing weather and friends’ news in Hiroshima', [], [
        understand('mix-listen', 'listen', [DESHOU_HOT, DESHOU_YES], [ASK_OPINION, ANS_OPINION], [IU_FORECAST]),
        understand('mix-read', 'read', [IU_ABROAD], [OMOU_GET_COLD], [OMOU_USEFUL]),
        P.write('om-transfer', 'to-omou', '{hiroshima}の{okonomiyaki}は{most}{delicious}と{think-masu}',
                'Bilang menurutmu okonomiyaki Hiroshima paling enak.',
                'Say you think Hiroshima okonomiyaki is the most delicious.'),
        P.write('iu-transfer', 'to-iu', '{teacher}は{tomorrow}は{day-off}{copula-da}と{say-mashita}',
                'Bilang guru mengatakan besok libur.', 'Say the teacher said tomorrow is a day off.'),
        P.write('ds-transfer', 'deshou-q', '{summer}の{hiroshima}は{hot-weather}{deshou}？',
                'Pastikan: musim panas Hiroshima panas, kan?', 'Check: Hiroshima summers are hot, right?'),
    ]),
    step('palm', 'Sampaikan pendapat, kabar, dan perkiraan', 'Express opinions, report news, and check assumptions', [], [
        P.write('palm-om', 'to-omou', '{tomorrow}は{will-become-cold}と{think-masu}',
                'Bilang menurutmu besok akan menjadi dingin.', 'Say you think it will get cold tomorrow.'),
        P.write('palm-iu', 'to-iu', '{weather-forecast}は{warm}と{say-te-imasu}',
                'Bilang prakiraan cuaca mengatakan cuaca hangat.', 'Say the weather forecast says it is warm.'),
        P.write('palm-ds', 'deshou-q', '{work-n}は{tough-na}{deshou}？',
                'Pastikan: pekerjaannya berat, kan?', 'Check: work must be tough, right?'),
        understand('palm-listen', 'listen', [ASK_OPINION, ANS_OPINION], [DESHOU_HOT, DESHOU_YES], [IU_TEACHER_OFF]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-om', 'to-omou', '{tomorrow}は{rain}が{rain-fall-plain}と{think-masu}',
                'Bilang menurutmu besok turun hujan.', 'Say you think it will rain tomorrow.'),
        P.write('review-iu', 'to-iu', '{news-n}は{tomorrow}は{rain}{copula-da}と{say-mashita}',
                'Bilang berita mengatakan besok hujan.', 'Say the news said it will rain tomorrow.'),
        P.write('review-ds', 'deshou-q', '{tomorrow}も{cold-weather}{deshou}？',
                'Pastikan: besok juga dingin, kan?', 'Check: it will be cold tomorrow too, right?'),
        understand('review-listen', 'listen', [DESHOU_HOT, DESHOU_YES], [ASK_OPINION, ANS_OPINION], [OMOU_NO_RAIN]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
