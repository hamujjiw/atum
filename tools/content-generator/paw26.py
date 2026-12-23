import paw25  # noqa: F401  kata Paw 25 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('mountain', 'やま', 'gunung', 'mountain', '山'),
    word('river', 'かわ', 'sungai', 'river', '川'),
    word('pond', 'いけ', 'kolam, telaga', 'pond', '池'),
    word('scenery', 'けしき', 'pemandangan', 'scenery, view', '景色'),
    word('miyajima', 'みやじま', 'Miyajima', 'Miyajima', '宮島'),
    word('hiroshima', 'ひろしま', 'Hiroshima', 'Hiroshima', '広島'),
    word('tokyo', 'とうきょう', 'Tokyo', 'Tokyo', '東京'),
    word('osaka', 'おおさか', 'Osaka', 'Osaka', '大阪'),
    word('kyoto', 'きょうと', 'Kyoto', 'Kyoto', '京都'),
    word('climb-v', 'のぼる', 'mendaki', 'to climb', '登る'),
    word('want-thing', 'ほしい', 'ingin (benda)', 'want (something)', '欲しい'),
    word('present', 'プレゼント', 'hadiah', 'present, gift'),
    word('camera', 'カメラ', 'kamera', 'camera'),
    word('something', 'なにか', 'sesuatu', 'something', '何か'),
    word('somewhere', 'どこか', 'suatu tempat', 'somewhere', '何処か'),
    word('already', 'もう', 'sudah, lagi', 'already, more'),
    word('not-yet', 'まだ', 'belum, masih', 'not yet, still'),
    form('go-tai', 'いきたい', 'ingin pergi', 'want to go', '行きたい'),
    form('eat-tai', 'たべたい', 'ingin makan', 'want to eat', '食べたい'),
    form('drink-tai', 'のみたい', 'ingin minum', 'want to drink', '飲みたい'),
    form('buy-tai', 'かいたい', 'ingin membeli', 'want to buy', '買いたい'),
    form('see-tai', 'みたい', 'ingin melihat', 'want to see', '見たい'),
    form('meet-tai', 'あいたい', 'ingin bertemu', 'want to meet', '会いたい'),
    form('climb-tai', 'のぼりたい', 'ingin mendaki', 'want to climb', '登りたい'),
    form('swim-tai', 'およぎたい', 'ingin berenang', 'want to swim', '泳ぎたい'),
    form('not-want-eat', 'たべたくない', 'tidak ingin makan', 'do not want to eat', '食べたくない'),
    form('not-want-go', 'いきたくない', 'tidak ingin pergi', 'do not want to go', '行きたくない'),
]

P = Paw(26, text('Ceritakan keinginan dan rencana liburan', 'Express desires and holiday plans'), WORDS, [], {
    'hoshii': {'title': 'Nがほしいです',
               'reason': text('Untuk menginginkan benda, pakai N + がほしいです.',
                              'To want a thing, use N + がほしいです.')},
    'tai': {'title': 'Vたいです、Vたくないです',
            'reason': text('Ganti ます jadi たいです (ingin melakukan) atau たくないです (tidak ingin).',
                           'Replace ます with たいです (want to do) or たくないです (do not want to).')},
    'ni-iku': {'title': 'Tempatへ N/Vにいきます',
               'reason': text('Tujuan pergi pakai に: かいものにいきます (pergi untuk berbelanja), たべにいきます (pergi untuk makan).',
                              'Purpose of going takes に: かいものにいきます (go shopping), たべにいきます (go to eat).')},
}, prev='paw-25')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('山', 'mountain', 'やま'),
     'example': {'jp': '山', 'kana': 'やま', 'meaning': text('gunung', 'mountain')}},
    {**carrier('川', 'river', 'かわ'),
     'example': {'jp': '川', 'kana': 'かわ', 'meaning': text('sungai', 'river')}},
    carrier('白', 'white-a', 'しろ'),
]

WANT_CAMERA = L('{self}は{new}{camera}が{want-thing}です', 'Saya ingin kamera baru.',
                'I want a new camera.', 'hoshii')
WANT_PRESENT = L('{birthday}に{present}が{want-thing}です', 'Saat ulang tahun saya ingin hadiah.',
                 'I want a present for my birthday.', 'hoshii')
WANT_TIME = L('{now-t}{hours-time}が{want-thing}です', 'Sekarang saya ingin waktu luang.',
              'I want some time right now.', 'hoshii')
ASK_WANT = L('{now-t}なにが{most}{want-thing}ですか', 'Sekarang apa yang paling kamu inginkan?',
             'What do you want most right now?', 'hoshii')
WANT_COLD_DRINK = L('{something}{cold}ものを{drink-tai}です', 'Saya ingin minum sesuatu yang dingin.',
                    'I want to drink something cold.', 'tai')

GO_MIYAJIMA = L('{next-week}{miyajima}へ{go-tai}です', 'Minggu depan saya ingin pergi ke Miyajima.',
                'I want to go to Miyajima next week.', 'tai')
GO_TOKYO = L('{summer-break}に{tokyo}へ{go-tai}です', 'Saat libur musim panas saya ingin pergi ke Tokyo.',
             'I want to go to Tokyo during summer break.', 'tai')
GO_KYOTO = L('{autumn}に{kyoto}へ{go-tai}です', 'Saat musim gugur saya ingin pergi ke Kyoto.',
             'I want to go to Kyoto in autumn.', 'tai')
EAT_OKONOMI = L('{hiroshima}で{okonomiyaki}を{eat-tai}です', 'Saya ingin makan okonomiyaki di Hiroshima.',
                'I want to eat okonomiyaki in Hiroshima.', 'tai')
BUY_SOUVENIR = L('{osaka}で{souvenir}を{buy-tai}です', 'Saya ingin membeli oleh-oleh di Osaka.',
                 'I want to buy souvenirs in Osaka.', 'tai')
SEE_SCENERY = L('{white-a}{mountain}の{scenery}を{see-tai}です', 'Saya ingin melihat pemandangan gunung putih.',
                'I want to see the scenery of the white mountain.', 'tai')
CLIMB_MT = L('{that-n}{mountain}に{climb-tai}です', 'Saya ingin mendaki gunung itu.',
             'I want to climb that mountain.', 'tai')
SWIM_SEA = L('{summer}は{sea}で{swim-tai}です', 'Saat musim panas saya ingin berenang di laut.',
             'In summer I want to swim in the sea.', 'tai')
MEET_FRIEND = L('{hiroshima}の{friend}に{meet-tai}です', 'Saya ingin bertemu teman di Hiroshima.',
                'I want to meet my friend in Hiroshima.', 'tai')
NOT_EAT_SPICY = L('{now-t}なにも{not-want-eat}です', 'Sekarang saya tidak ingin makan apa pun.',
                  'I do not want to eat anything right now.', 'tai')
NOT_GO_OUT = L('{rain}ですから、{outside}へ{not-want-go}です', 'Karena hujan, saya tidak ingin pergi ke luar.',
               'Because it is raining, I do not want to go outside.', 'tai')
ASK_SOMEWHERE = L('{summer-break}に{somewhere}へ{go-tai}ですか', 'Saat libur musim panas apakah kamu ingin pergi ke suatu tempat?',
                  'Do you want to go somewhere during summer break?', 'tai')
YES_MIYAJIMA = L('{yes}、{miyajima}へ{go-tai}です', 'Ya, saya ingin pergi ke Miyajima.',
                 'Yes, I want to go to Miyajima.', 'tai')

GO_SHOPPING = L('{department}へ{shopping}に{go-masu}', 'Saya pergi ke toserba untuk berbelanja.',
                'I go to the department store to shop.', 'ni-iku')
GO_STROLL_RIVER = L('{river}と{pond}の{near}へ{stroll-mashou}', 'Ayo jalan-jalan ke dekat sungai dan kolam.',
                    'Let us take a walk near the river and pond.', None)
GO_EAT_RAMEN = L('{town}へ{ramen}をたべに{go-masu}', 'Saya pergi ke kota untuk makan ramen.',
                 'I go to town to eat ramen.', 'ni-iku')
GO_SEE_SHRINE = L('{miyajima}へ{shrine}をみに{go-masu}', 'Saya pergi ke Miyajima untuk melihat kuil.',
                  'I go to Miyajima to see the shrine.', 'ni-iku')
GO_SWIM_POOL = L('{pool}へおよぎに{go-masu}', 'Saya pergi ke kolam renang untuk berenang.',
                 'I go to the pool to swim.', 'ni-iku')
ASK_ALREADY = L('{already}{lunch}を{eat-mashita}か', 'Apakah kamu sudah makan siang?',
                'Have you already eaten lunch?', None)
NOT_YET_ANS = L('{no}、{not-yet}です', 'Belum.', 'No, not yet.', None)
ASK_BREAKFAST = L('{already}{breakfast}を{eat-mashita}か', 'Apakah kamu sudah sarapan?',
                  'Have you already had breakfast?', None)
YES_ATE = L('{yes}、{eat-mashita}', 'Ya, sudah makan.', 'Yes, I have eaten.', None)

GROUPS = {
    'nature': ['mountain', 'river', 'pond', 'scenery'],
    'cities': ['miyajima', 'hiroshima', 'tokyo', 'osaka', 'kyoto'],
    'want-n': ['want-thing', 'present', 'camera', 'climb-v'],
    'indef': ['something', 'somewhere', 'already', 'not-yet'],
    'tai1': ['go-tai', 'eat-tai', 'drink-tai', 'buy-tai'],
    'tai2': ['see-tai', 'meet-tai', 'climb-tai', 'swim-tai'],
    'tai-neg': ['not-want-eat', 'not-want-go', 'want-thing'],
}

PAW26 = P.build([
    step('one', 'Bilang ingin punya benda', 'Say what you want to have', [
        {'words': [*GROUPS['nature'], *GROUPS['want-n']]},
        P.pattern('hoshii', 'Untuk menginginkan benda: Nがほしいです.',
                  'To say you want a thing: Nがほしいです.', WANT_CAMERA, WANT_PRESENT),
        {'carrier': '山'},
        {'carrier': '川'},
        {'carrier': '白'},
    ], [
        understand('hoshii-listen', 'listen', [WANT_CAMERA], [WANT_PRESENT], [WANT_TIME]),
        understand('hoshii-read', 'read', [ASK_WANT], [WANT_TIME], [WANT_PRESENT]),
        P.carrier('carrier-yama', 'mountain', ['mountain', 'river', 'sea']),
        P.carrier('carrier-kawa', 'river', ['river', 'mountain', 'pond']),
        P.carrier('carrier-shiro', 'white-a', ['white-a', 'red-a', 'blue-a']),
        P.write('hoshii-camera-guided', 'hoshii', '[{self}は]{new}{camera}が{want-thing}です',
                'Bilang: “Saya ingin kamera baru.”', 'Say: “I want a new camera.”'),
        P.write('hoshii-present-guided', 'hoshii', '{birthday}に{present}が{want-thing}です',
                'Bilang: “Saat ulang tahun saya ingin hadiah.”', 'Say: “I want a present for my birthday.”'),
        match('nature-words', GROUPS['nature']),
        match('want-n-words', GROUPS['want-n']),
    ]),
    step('two', 'Bilang ingin melakukan sesuatu', 'Say what you want to do', [
        {'words': [*GROUPS['cities'], *GROUPS['tai1'], *GROUPS['tai2'], 'not-want-eat', 'not-want-go']},
        P.pattern('tai', 'Ganti ます jadi たいです (ingin) atau たくないです (tidak ingin).',
                  'Change ます to たいです (want to) or たくないです (do not want to).', GO_MIYAJIMA, NOT_GO_OUT),
    ], [
        understand('tai-listen', 'listen', [GO_MIYAJIMA], [EAT_OKONOMI], [CLIMB_MT]),
        understand('tai-read', 'read', [SEE_SCENERY], [SWIM_SEA], [MEET_FRIEND]),
        understand('tai-neg-read', 'read', [NOT_GO_OUT], [NOT_EAT_SPICY], [BUY_SOUVENIR]),
        P.write('tai-go-guided', 'tai', [f'[{{self}}は]{{next-week}}{{miyajima}}{p}{{go-tai}}です' for p in ('へ', 'に')],
                'Bilang: “Minggu depan saya ingin pergi ke Miyajima.”', 'Say: “I want to go to Miyajima next week.”'),
        P.write('tai-eat-guided', 'tai', '{hiroshima}で{okonomiyaki}を{eat-tai}です',
                'Bilang: “Saya ingin makan okonomiyaki di Hiroshima.”', 'Say: “I want to eat okonomiyaki in Hiroshima.”'),
        P.write('tai-climb-guided', 'tai', '{that-n}{mountain}に{climb-tai}です',
                'Bilang: “Saya ingin mendaki gunung itu.”', 'Say: “I want to climb that mountain.”'),
        match('cities-words', GROUPS['cities']),
        match('tai1-words', GROUPS['tai1']),
        match('tai2-words', GROUPS['tai2']),
        match('tai-neg-words', GROUPS['tai-neg']),
    ]),
    step('three', 'Pergi untuk suatu tujuan', 'Go somewhere for a purpose', [
        {'words': list(GROUPS['indef'])},
        P.pattern('ni-iku', 'Tujuan pergi pakai に: Tempatへ + kata benda/akar ます + にいきます.',
                  'Purpose of going uses に: Placeへ + noun/ます-stem + にいきます.', GO_SHOPPING, GO_EAT_RAMEN),
    ], [
        understand('purpose-listen', 'listen', [ASK_ALREADY, NOT_YET_ANS],
                   [ASK_BREAKFAST, NOT_YET_ANS], [ASK_ALREADY, YES_ATE]),
        understand('purpose-read', 'read', [GO_SEE_SHRINE], [GO_EAT_RAMEN], [GO_SWIM_POOL]),
        understand('indef-read', 'read', [WANT_COLD_DRINK], [GO_STROLL_RIVER], [GO_TOKYO]),
        P.write('purpose-shop-guided', 'ni-iku', [f'[{{self}}は]{{department}}{p}{{shopping}}に{{go-masu}}' for p in ('へ', 'に')],
                'Bilang: “Saya pergi ke toserba untuk berbelanja.”', 'Say: “I go to the department store to shop.”'),
        P.write('purpose-ramen-guided', 'ni-iku',
                [f'[{{self}}は]{{town}}{p}{{ramen}}を{v}{{go-masu}}' for p in ('へ', 'に') for v in ('たべに', '食べに')],
                'Bilang: “Saya pergi ke kota untuk makan ramen.”', 'Say: “I go to town to eat ramen.”'),
        match('indef-words', GROUPS['indef']),
    ]),
    step('four', 'Rencana liburan dari Hiroshima', 'Holiday plans from Hiroshima', [], [
        understand('mix-listen', 'listen', [ASK_SOMEWHERE, YES_MIYAJIMA],
                   [ASK_ALREADY, NOT_YET_ANS], [GO_KYOTO]),
        understand('mix-read', 'read', [BUY_SOUVENIR], [GO_SEE_SHRINE], [NOT_EAT_SPICY]),
        P.write('hoshii-transfer', 'hoshii', '{now-t}{hours-time}が{want-thing}です',
                'Bilang: “Sekarang saya ingin waktu luang.”', 'Say: “I want some time right now.”'),
        P.write('tai-transfer', 'tai', [f'[{{self}}は]{{summer-break}}に{{tokyo}}{p}{{go-tai}}です' for p in ('へ', 'に')],
                'Bilang: “Saat libur musim panas saya ingin pergi ke Tokyo.”', 'Say: “I want to go to Tokyo during summer break.”'),
        P.write('purpose-transfer', 'ni-iku',
                [f'[{{self}}は]{{miyajima}}{p}{{shrine}}を{v}{{go-masu}}' for p in ('へ', 'に') for v in ('みに', '見に')],
                'Bilang: “Saya pergi ke Miyajima untuk melihat kuil.”', 'Say: “I go to Miyajima to see the shrine.”'),
    ]),
    step('palm', 'Ceritakan keinginan dan rencana liburan', 'Express desires and holiday plans', [], [
        P.write('palm-hoshii', 'hoshii', '[{self}は]{new}{camera}が{want-thing}です',
                'Bilang: “Saya ingin kamera baru.”', 'Say: “I want a new camera.”'),
        P.write('palm-tai', 'tai',
                ['[{self}は]{hiroshima}で{friend}に{meet-tai}です', '[{self}は]{hiroshima}の{friend}に{meet-tai}です'],
                'Bilang: “Saya ingin bertemu teman di Hiroshima.”', 'Say: “I want to meet my friend in Hiroshima.”'),
        P.write('palm-purpose', 'ni-iku',
                [f'[{{self}}は]{{pool}}{p}{v}{{go-masu}}' for p in ('へ', 'に') for v in ('およぎに', '泳ぎに')],
                'Bilang: “Saya pergi ke kolam renang untuk berenang.”', 'Say: “I go to the pool to swim.”'),
        understand('palm-listen', 'listen', [ASK_SOMEWHERE, YES_MIYAJIMA],
                   [ASK_ALREADY, NOT_YET_ANS], [SEE_SCENERY]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-hoshii', 'hoshii',
                ['{now-t}なにが{most}{want-thing}ですか', '{now-t}何が{most}{want-thing}ですか'],
                'Tanya sekarang apa yang paling dia inginkan.', 'Ask what they want most right now.'),
        P.write('review-tai', 'tai', '{summer}は{sea}で{swim-tai}です',
                'Bilang: “Saat musim panas saya ingin berenang di laut.”', 'Say: “In summer I want to swim in the sea.”'),
        P.write('review-purpose', 'ni-iku', [f'[{{self}}は]{{department}}{p}{{shopping}}に{{go-masu}}' for p in ('へ', 'に')],
                'Bilang: “Saya pergi ke toserba untuk berbelanja.”', 'Say: “I go to the department store to shop.”'),
        understand('review-listen', 'listen', [ASK_ALREADY, NOT_YET_ANS],
                   [ASK_BREAKFAST, NOT_YET_ANS], [ASK_ALREADY, YES_ATE]),
        *(match(f'review-words-{name}', words) for name, words in {
            'nature': GROUPS['nature'],
            'cities': GROUPS['cities'],
            'want-n': GROUPS['want-n'],
            'indef': GROUPS['indef'],
            'tai1': GROUPS['tai1'],
            'tai2': GROUPS['tai2'],
            'tai-neg': GROUPS['tai-neg'],
        }.items()),
    ]),
])
