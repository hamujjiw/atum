import paw31  # noqa: F401  kata Paw 31 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('wear-hat', 'かぶる', 'memakai (topi)', 'to wear (a hat)', '被る'),
    word('wear-shoes', 'はく', 'memakai (celana, sepatu)', 'to put on (trousers, shoes)', '履く'),
    word('tie-n', 'ネクタイ', 'dasi', 'necktie'),
    word('coat-n', 'コート', 'mantel, jaket panjang', 'coat'),
    word('sweater-n', 'セーター', 'sweter', 'sweater'),
    word('meeting-n', 'かいぎ', 'rapat', 'meeting', '会議'),
    word('colleague', 'どうりょう', 'rekan kerja', 'colleague, coworker', '同僚'),
    word('story-n', 'はなし', 'cerita, pembicaraan', 'story, talk', '話'),
    word('place-n', 'ところ', 'tempat', 'place', '所'),
    word('thing-n', 'もの', 'benda, barang', 'thing, object', '物'),
    word('promise-n', 'やくそく', 'janji', 'promise, appointment', '約束'),
    word('errand-n', 'ようじ', 'urusan, keperluan', 'errand, business', '用事'),
    word('someday', 'いつか', 'suatu hari nanti', 'someday'),
    form('took-photo-ta', 'とった', 'memotret (bentuk た)', 'took (a photo, た-form)', '撮った'),
    form('sent-ta', 'おくった', 'mengirim (bentuk た)', 'sent (た-form)', '送った'),
    form('met-ta', 'あった', 'bertemu (bentuk た)', 'met (た-form)', '会った'),
    form('long-katta', 'ながかった', 'panjang (lampau)', 'was long', '長かった'),
    form('wearing-hat', 'かぶっている', 'sedang memakai topi (biasa)', 'wearing a hat (plain)', '被っている'),
    form('wearing-shoes', 'はいている', 'sedang memakai sepatu/celana (biasa)', 'wearing shoes/pants (plain)', '履いている'),
    form('wearing-clothes', 'きている', 'sedang memakai baju (biasa)', 'wearing clothes (plain)', '着ている'),
    form('living-plain', 'すんでいる', 'tinggal (bentuk biasa)', 'living (plain)', '住んでいる'),
    form('wearing-glasses', 'かけている', 'sedang memakai kacamata (biasa)', 'wearing glasses (plain)', '掛けている'),
]

P = Paw(32, text('Jelaskan benda dan orang dengan anak kalimat', 'Describe nouns and people with modifying clauses'), WORDS, [], {
    'mod-past': {'title': 'V(た) + N',
                 'reason': text('Untuk menerangkan benda dengan kejadian lampau ("N yang sudah ..."): letakkan Vた tepat sebelum N.',
                                'To modify a noun with a past action ("the N that ..."): place Vた right before N.')},
    'mod-state': {'title': 'V(ている) + N',
                  'reason': text('Untuk menunjuk orang/benda lewat pakaian atau keadaannya: Vている + ひと / いえ (orang yang memakai ...).',
                                 'To identify people/things by attire or state: Vている + ひと / いえ (the person wearing ...).')},
    'mod-plain': {'title': 'V(kamus/ない) + N、じかん、やくそく',
                  'reason': text('Bentuk kamus/ない + じかん / ところ / やくそく untuk menerangkan tujuan atau ketersediaan.',
                                 'Dictionary/ない form + じかん / ところ / やくそく describes purpose or availability.')},
}, prev='paw-31')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('会', 'company', 'かい'),
    carrier('長', 'long', 'なが'),
    carrier('青', 'blue-a', 'あお'),
]

MOD_PHOTO = L('{this}は{miyajima}で{took-photo-ta}{photo}です', 'Ini adalah foto yang saya ambil di Miyajima.',
              'This is a photo I took at Miyajima.', 'mod-past')
MOD_MOVIE = L('{yesterday}{see-ta}{movie}は{long-katta}です', 'Film yang saya tonton kemarin panjang.',
              'The movie I watched yesterday was long.', 'mod-past')
MOD_CAKE = L('{mother}が{make-ta}{sweets}は{delicious}です', 'Kue yang dibuat ibu enak.',
             'The sweets my mother made are delicious.', 'mod-past')
MOD_LETTER = L('{friend}が{sent-ta}{letter}を{read-masu}', 'Saya membaca surat yang dikirim teman.',
               'I read the letter my friend sent.', 'mod-past')
MOD_BOOK = L('{company}の{colleague}に{met-ta}{story-n}をします', 'Saya bercerita tentang pertemuan dengan rekan perusahaan.',
             'I tell the story of meeting a company colleague.', 'mod-past')
MOD_BOUGHT = L('{that}は{hiroshima}で{buy-ta}{souvenir}です', 'Itu adalah oleh-oleh yang saya beli di Hiroshima.',
               'That is the souvenir I bought in Hiroshima.', 'mod-past')
MOD_COAT = L('{blue-a}{coat-n}を{buy-ta}{shop}は{near-a}です', 'Toko tempat saya membeli mantel biru itu dekat.',
             'The shop where I bought the blue coat is near.', 'mod-past')

MOD_KIMONO = L('{kimono}を{wearing-clothes}{person}は{younger-sister}です',
               'Orang yang memakai kimono adalah adik perempuan saya.',
               'The person wearing a kimono is my younger sister.', 'mod-state')
MOD_GLASSES = L('{glasses}を{wearing-glasses}{person}は{boss}です',
                'Orang yang memakai kacamata adalah direktur perusahaan.',
                'The person wearing glasses is the company president.', 'mod-state')
MOD_HAT = L('{hat}を{wearing-hat}{person}は{who}ですか', 'Siapa orang yang memakai topi?',
            'Who is the person wearing a hat?', 'mod-state')
MOD_SHOES = L('{white-a}{shoes}を{wearing-shoes}{person}は{colleague}です',
              'Orang yang memakai sepatu putih adalah rekan kerja saya.',
              'The person wearing white shoes is my colleague.', 'mod-state')
MOD_HOUSE = L('{self}が{living-plain}{house}は{station}の{near}です', 'Rumah yang saya tinggali dekat stasiun.',
              'The house I live in is near the station.', 'mod-state')
MOD_SWEATER = L('{blue-a}{sweater-n}を{wearing-clothes}{person}は{friend}です',
                'Orang yang memakai sweter biru adalah teman saya.',
                'The person wearing the blue sweater is my friend.', 'mod-state')
MOD_TIE = L('{long}{tie-n}と{coat-n}を{wear-hat}、{wear-shoes}',
            'Dasi panjang dan mantel, memakai topi dan sepatu.',
            'A long tie and coat, wearing a hat and shoes.', None)

MOD_NO_TIME = L('{breakfast}を{eat}{hours-time}がありません', 'Saya tidak punya waktu untuk sarapan.',
                'I have no time to eat breakfast.', 'mod-plain')
MOD_PROMISE = L('{today}は{friend}と{meet-v}{promise-n}があります', 'Hari ini saya ada janji bertemu teman.',
                'Today I have plans to meet a friend.', 'mod-plain')
MOD_ERRAND = L('{company}で{meeting-n}をする{errand-n}があります', 'Saya ada urusan rapat di perusahaan.',
               'I have an errand to hold a meeting at the company.', 'mod-plain')
MOD_PLACE = L('{hiroshima}は{someday}{live-v}{place-n}です', 'Hiroshima adalah tempat yang suatu hari akan saya tinggali.',
              'Hiroshima is a place where I will live someday.', 'mod-plain')
MOD_THING = L('{travel}に{hold-v}{thing-n}を{prep-n}します', 'Saya menyiapkan barang yang dibawa untuk berwisata.',
              'I prepare the things to bring for the trip.', 'mod-plain')
ASK_WHO_HAT = L('{blue-a}{hat}を{wearing-hat}{person}は{who}ですか', 'Siapa orang yang memakai topi biru?',
                'Who is the person wearing the blue hat?', 'mod-state')
ANS_HAT_FRIEND = L('{hiroshima}の{company}の{friend}です', 'Teman dari perusahaan di Hiroshima.',
                   'A friend from the company in Hiroshima.', None)

GROUPS = {
    'clothes-v': ['wear-hat', 'wear-shoes', 'tie-n', 'coat-n', 'sweater-n'],
    'work-n': ['meeting-n', 'colleague', 'story-n', 'place-n'],
    'plan-n': ['thing-n', 'promise-n', 'errand-n', 'someday'],
    'mod-ta': ['took-photo-ta', 'sent-ta', 'met-ta', 'long-katta'],
    'mod-iru': ['wearing-hat', 'wearing-shoes', 'wearing-clothes', 'living-plain', 'wearing-glasses'],
}

PAW32 = P.build([
    step('one', 'Menerangkan benda dengan Vた', 'Describing nouns with Vた', [
        {'words': [*GROUPS['work-n'], *GROUPS['mod-ta'], 'coat-n']},
        P.pattern('mod-past', 'Letakkan kalimat bentuk た tepat di depan kata benda: とったしゃしん (foto yang diambil).',
                  'Place a た-form clause directly before a noun: とったしゃしん (the photo taken).',
                  MOD_PHOTO, MOD_BOUGHT),
        {'carrier': '会'},
        {'carrier': '長'},
    ], [
        understand('mp-listen', 'listen', [MOD_PHOTO], [MOD_BOUGHT], [MOD_CAKE]),
        understand('mp-read', 'read', [MOD_MOVIE], [MOD_LETTER], [MOD_BOOK]),
        understand('mp-more', 'read', [MOD_COAT], [MOD_PHOTO], [MOD_CAKE]),
        P.carrier('carrier-kai', 'company', ['company', 'school', 'shop']),
        P.carrier('carrier-naga', 'long', ['long', 'short', 'big']),
        P.write('mp-photo-guided', 'mod-past', '{this}は{miyajima}で{took-photo-ta}{photo}です',
                'Bilang: “Ini adalah foto yang saya ambil di Miyajima.”', 'Say: “This is a photo I took at Miyajima.”'),
        P.write('mp-cake-guided', 'mod-past', '{mother}が{make-ta}{sweets}は{delicious}です',
                'Bilang: “Kue yang dibuat ibu enak.”', 'Say: “The sweets my mother made are delicious.”'),
        match('work-n-words', GROUPS['work-n']),
        match('mod-ta-words', GROUPS['mod-ta']),
    ]),
    step('two', 'Menunjuk orang dengan Vている', 'Identifying people with Vている', [
        {'words': ['wear-hat', 'wear-shoes', 'tie-n', 'sweater-n', *GROUPS['mod-iru']]},
        P.pattern('mod-state', 'Bentuk ている + ひと untuk menunjuk orang lewat pakaian atau keadaannya.',
                  'Use ている + ひと to identify someone by what they wear or their state.',
                  MOD_KIMONO, MOD_GLASSES),
        {'carrier': '青'},
    ], [
        understand('ms-listen', 'listen', [ASK_WHO_HAT, ANS_HAT_FRIEND], [MOD_KIMONO], [MOD_GLASSES]),
        understand('ms-read', 'read', [MOD_HAT], [MOD_SHOES], [MOD_HOUSE]),
        understand('ms-more', 'read', [MOD_SWEATER], [MOD_TIE], [MOD_KIMONO]),
        P.carrier('carrier-ao', 'blue-a', ['blue-a', 'red-a', 'white-a']),
        P.write('ms-kimono-guided', 'mod-state', '{kimono}を{wearing-clothes}{person}は{younger-sister}です',
                'Bilang: “Orang yang memakai kimono adalah adik perempuan saya.”', 'Say: “The person wearing a kimono is my younger sister.”'),
        P.write('ms-house-guided', 'mod-state',
                ['{self}が{living-plain}{house}は{station}の{near}です',
                 '{self}が{living-plain}{house}は{station}の{near}に{aru-masu}',
                 '{self}が{living-plain}{house}は{station}に{near-a}です'],
                'Bilang: “Rumah yang saya tinggali dekat stasiun.”', 'Say: “The house I live in is near the station.”'),
        match('clothes-v-words', GROUPS['clothes-v']),
        match('mod-iru-words', GROUPS['mod-iru']),
    ]),
    step('three', 'Waktu, janji, dan urusan (Vkamus + N)', 'Time, promises, and errands (dictionary form + N)', [
        {'words': list(GROUPS['plan-n'])},
        P.pattern('mod-plain', 'Bentuk kamus + じかん / やくそく / ようじ menyatakan waktu atau rencana melakukan sesuatu.',
                  'Dictionary form + じかん / やくそく / ようじ expresses time, appointments, or errands to do something.',
                  MOD_NO_TIME, MOD_PROMISE),
    ], [
        understand('mn-listen', 'listen', [MOD_NO_TIME], [MOD_PROMISE], [MOD_ERRAND]),
        understand('mn-read', 'read', [MOD_PLACE], [MOD_THING], [MOD_PROMISE]),
        P.write('mn-time-guided', 'mod-plain', '{breakfast}を{eat}{hours-time}がありません',
                'Bilang: “Saya tidak punya waktu untuk sarapan.”', 'Say: “I have no time to eat breakfast.”'),
        P.write('mn-promise-guided', 'mod-plain', '{today}は{friend}と{meet-v}{promise-n}があります',
                'Bilang: “Hari ini saya ada janji bertemu teman.”', 'Say: “Today I have plans to meet a friend.”'),
        match('plan-n-words', GROUPS['plan-n']),
    ]),
    step('four', 'Melihat foto dan mengenalkan rekan di Hiroshima', 'Looking at photos and introducing colleagues in Hiroshima', [], [
        understand('mix-listen', 'listen', [ASK_WHO_HAT, ANS_HAT_FRIEND], [MOD_NO_TIME], [MOD_PHOTO]),
        understand('mix-read', 'read', [MOD_SWEATER], [MOD_ERRAND], [MOD_LETTER]),
        P.write('mp-transfer', 'mod-past', '{that}は{hiroshima}で{buy-ta}{souvenir}です',
                'Bilang: “Itu adalah oleh-oleh yang saya beli di Hiroshima.”', 'Say: “That is the souvenir I bought in Hiroshima.”'),
        P.write('ms-transfer', 'mod-state', '{glasses}を{wearing-glasses}{person}は{boss}です',
                'Bilang: “Orang yang memakai kacamata adalah direktur perusahaan.”', 'Say: “The person wearing glasses is the company president.”'),
        P.write('mn-transfer', 'mod-plain', '{company}で{meeting-n}をする{errand-n}があります',
                'Bilang: “Saya ada urusan rapat di perusahaan.”', 'Say: “I have an errand to hold a meeting at the company.”'),
    ]),
    step('palm', 'Jelaskan benda dan orang dengan anak kalimat', 'Describe nouns and people with modifying clauses', [], [
        P.write('palm-mp', 'mod-past', '{friend}が{sent-ta}{letter}を{read-masu}',
                'Bilang: “Saya membaca surat yang dikirim teman.”', 'Say: “I read the letter my friend sent.”'),
        P.write('palm-ms', 'mod-state', '{blue-a}{sweater-n}を{wearing-clothes}{person}は{friend}です',
                'Bilang: “Orang yang memakai sweter biru adalah teman saya.”', 'Say: “The person wearing the blue sweater is my friend.”'),
        P.write('palm-mn', 'mod-plain', '{hiroshima}は{someday}{live-v}{place-n}です',
                'Bilang: “Hiroshima adalah tempat yang suatu hari akan saya tinggali.”', 'Say: “Hiroshima is a place where I will live someday.”'),
        understand('palm-listen', 'listen', [ASK_WHO_HAT, ANS_HAT_FRIEND], [MOD_BOUGHT], [MOD_PROMISE]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-mp', 'mod-past', '{this}は{miyajima}で{took-photo-ta}{photo}です',
                'Bilang: “Ini adalah foto yang saya ambil di Miyajima.”', 'Say: “This is a photo I took at Miyajima.”'),
        P.write('review-ms', 'mod-state', '{kimono}を{wearing-clothes}{person}は{younger-sister}です',
                'Bilang: “Orang yang memakai kimono adalah adik perempuan saya.”', 'Say: “The person wearing a kimono is my younger sister.”'),
        P.write('review-mn', 'mod-plain', '{breakfast}を{eat}{hours-time}がありません',
                'Bilang: “Saya tidak punya waktu untuk sarapan.”', 'Say: “I have no time to eat breakfast.”'),
        understand('review-listen', 'listen', [ASK_WHO_HAT, ANS_HAT_FRIEND], [MOD_CAKE], [MOD_NO_TIME]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
