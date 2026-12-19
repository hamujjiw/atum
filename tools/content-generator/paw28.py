import paw27  # noqa: F401  kata Paw 27 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('flower', 'はな', 'bunga', 'flower', '花'),
    word('sakura', 'さくら', 'bunga sakura', 'cherry blossom', '桜'),
    word('hanami', 'はなみ', 'melihat bunga sakura', 'cherry blossom viewing', '花見'),
    word('forget-v', 'わすれる', 'lupa', 'to forget', '忘れる'),
    word('worry-n', 'しんぱい', 'khawatir', 'worry, concern', '心配'),
    word('passport', 'パスポート', 'paspor', 'passport'),
    word('pay-v', 'はらう', 'membayar', 'to pay', '払う'),
    word('return-obj', 'かえす', 'mengembalikan', 'to return (something)', '返す'),
    word('decide-v', 'きめる', 'memutuskan', 'to decide', '決める'),
    word('keep-rule', 'まもる', 'mematuhi, menjaga', 'to keep, to obey', '守る'),
    word('rule-n', 'ルール', 'aturan', 'rule'),
    word('by-time', 'までに', 'paling lambat, sebelum', 'by (a deadline)'),
    word('all-n', 'ぜんぶ', 'semuanya', 'all, everything', '全部'),
    word('surely', 'かならず', 'pasti, selalu', 'certainly, without fail', '必ず'),
    word('remember-v', 'おぼえる', 'mengingat, menghafal', 'to remember, to memorize', '覚える'),
    form('forget-nai', 'わすれない', 'tidak lupa (bentuk ない)', 'not forget (ない-form)', '忘れない'),
    form('worry-nai', 'しんぱいしない', 'tidak khawatir (bentuk ない)', 'not worry (ない-form)', '心配しない'),
    form('eat-nai', 'たべない', 'tidak makan (bentuk ない)', 'not eat (ない-form)', '食べない'),
    form('drink-nai', 'のまない', 'tidak minum (bentuk ない)', 'not drink (ない-form)', '飲まない'),
    form('go-nai', 'いかない', 'tidak pergi (bentuk ない)', 'not go (ない-form)', '行かない'),
    form('touch-nai', 'さわらない', 'tidak menyentuh (bentuk ない)', 'not touch (ない-form)', '触らない'),
    form('take-photo-nai', 'とらない', 'tidak memotret (bentuk ない)', 'not take photos (ない-form)', '撮らない'),
    form('pay-nai', 'はらわない', 'tidak membayar (bentuk ない)', 'not pay (ない-form)', '払わない'),
    form('return-obj-nai', 'かえさない', 'tidak mengembalikan (bentuk ない)', 'not return (ない-form)', '返さない'),
    form('take-off-nai', 'ぬがない', 'tidak melepas (bentuk ない)', 'not take off (ない-form)', '脱がない'),
    form('remember-nai', 'おぼえない', 'tidak menghafal (bentuk ない)', 'not memorize (ない-form)', '覚えない'),
    form('drink-nakereba', 'のまなければ', 'harus minum (...なりません)', 'must drink (...なりません)', '飲まなければ'),
    form('return-nakereba', 'かえさなければ', 'harus mengembalikan (...なりません)', 'must return (...なりません)', '返さなければ'),
    form('pay-nakutemo', 'はらわなくても', 'tidak perlu membayar (...いいです)', 'need not pay (...いいです)', '払わなくても'),
    form('take-off-nakutemo', 'ぬがなくても', 'tidak perlu melepas (...いいです)', 'need not take off (...いいです)', '脱がなくても'),
    form('go-nakutemo', 'いかなくても', 'tidak perlu pergi (...いいです)', 'need not go (...いいです)', '行かなくても'),
]

P = Paw(28, text('Pahami larangan lembut, kewajiban, dan pengecualian', 'Express gentle prohibitions, obligations, and exemptions'), WORDS, [], {
    'naide': {'title': 'Vないでください',
              'reason': text('Untuk meminta orang agar tidak melakukan sesuatu: bentuk Vない + でください (tolong jangan ...).',
                             'To politely ask someone not to do something: Vない-form + でください (please do not ...).')},
    'nakereba': {'title': 'Vなければなりません',
                 'reason': text('Untuk kewajiban: ganti い pada Vない jadi ければなりません (harus ...).',
                                'For obligation: replace い in Vない with ければなりません (must ...).')},
    'nakutemo': {'title': 'Vなくてもいいです',
                 'reason': text('Untuk hal yang tidak perlu dilakukan: ganti い pada Vない jadi くてもいいです (tidak perlu ...).',
                                'For no obligation: replace い in Vない with くてもいいです (do not have to ...).')},
}, prev='paw-27')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('魚', 'fish', 'さかな'),
     'example': {'jp': '魚', 'kana': 'さかな', 'meaning': text('ikan', 'fish')}},
    {**carrier('花', 'flower', 'はな'),
     'example': {'jp': '花見', 'kana': 'はなみ', 'meaning': text('melihat bunga sakura', 'cherry blossom viewing')}},
    {'char': '子', 'word': 'child', 'jp': '子供', 'reading': 'こ',
     'example': {'jp': '子供', 'kana': 'こども', 'meaning': text('anak', 'child')}},
]

DONT_FORGET_PASS = L('{passport}を{forget-nai}でください', 'Tolong jangan lupa paspornya.',
                     'Please do not forget your passport.', 'naide')
DONT_WORRY = L('{worry-nai}でください', 'Tolong jangan khawatir.',
               'Please do not worry.', 'naide')
DONT_PHOTO = L('{here}で{photo}を{take-photo-nai}でください', 'Tolong jangan memotret di sini.',
               'Please do not take photos here.', 'naide')
DONT_TOUCH_FLOWER = L('{sakura}の{flower}に{touch-nai}でください', 'Tolong jangan menyentuh bunga sakura.',
                      'Please do not touch the cherry blossoms.', 'naide')
DONT_EAT_FISH = L('{that-n}{fish}を{eat-nai}でください', 'Tolong jangan makan ikan itu.',
                  'Please do not eat that fish.', 'naide')
DONT_FORGET_UMBRELLA = L('{umbrella}を{forget-nai}でください', 'Tolong jangan lupa payungnya.',
                         'Please do not forget your umbrella.', 'naide')
DONT_TOUCH_FISH = L('{that-n}{fish}に{touch-nai}でください', 'Tolong jangan menyentuh ikan itu.',
                    'Please do not touch that fish.', 'naide')
DONT_FORGET_PHOTO = L('{photo}を{forget-nai}でください', 'Tolong jangan lupa fotonya.',
                      'Please do not forget the photo.', 'naide')
DONT_EAT_HERE = L('{here}で{eat-nai}でください', 'Tolong jangan makan di sini.',
                  'Please do not eat here.', 'naide')
DONT_DRINK_HERE = L('{here}で{drink-nai}でください', 'Tolong jangan minum di sini.',
                    'Please do not drink here.', 'naide')
DONT_GO_OUTSIDE = L('{outside}へ{go-nai}でください', 'Tolong jangan pergi ke luar.',
                    'Please do not go outside.', 'naide')
DONT_EAT_OUTSIDE = L('{outside}で{eat-nai}でください', 'Tolong jangan makan di luar.',
                     'Please do not eat outside.', 'naide')
CHILD_HANAMI = L('{child}と{park}で{hanami}をします', 'Saya melihat bunga sakura di taman bersama anak.',
                 'I go cherry blossom viewing in the park with the children.', None)

MUST_MED = L('{every-day}{medicine}を{drink-nakereba}なりません', 'Setiap hari harus minum obat.',
             'You must take medicine every day.', 'nakereba')
MUST_RETURN_BOOK = L('{tomorrow}{by-time}{book}を{return-nakereba}なりません',
                     'Paling lambat besok harus mengembalikan bukunya.',
                     'You must return the book by tomorrow.', 'nakereba')
MUST_DECIDE_RULE = L('{surely}{rule-n}を{keep-rule}、{decide-v}',
                     'Pasti mematuhi aturan dan memutuskan.',
                     'Always follow the rules and decide.', None)
MUST_DRINK_WATER = L('{water}を{drink-nakereba}なりません', 'Harus minum air.',
                     'You must drink water.', 'nakereba')
MUST_DRINK_WATER_DAY = L('{every-day}{water}を{drink-nakereba}なりません', 'Setiap hari harus minum air.',
                         'You must drink water every day.', 'nakereba')
MUST_RETURN_ALL = L('{all-n}{return-nakereba}なりません', 'Semuanya harus dikembalikan.',
                    'You must return everything.', 'nakereba')
NOT_DRINK_COLD = L('{cold}{drink}を{drink-nai}でください', 'Tolong jangan minum minuman dingin.',
                   'Please do not drink cold drinks.', 'naide')
NOT_REMEMBER_ALL = L('{all-n}{remember-nai}でください', 'Tolong jangan menghafal semuanya sekaligus.',
                     'Please do not memorize everything.', 'naide')
NOT_GO_OUT = L('{today}は{outside}へ{go-nai}でください', 'Hari ini tolong jangan pergi ke luar.',
               'Please do not go outside today.', 'naide')

NEEDNT_PAY = L('{child}は{money}を{pay-nakutemo}いいです', 'Anak-anak tidak perlu membayar.',
               'Children do not have to pay.', 'nakutemo')
NEEDNT_SHOES = L('{here}で{shoes}を{take-off-nakutemo}いいです', 'Di sini tidak perlu melepas sepatu.',
                 'You do not have to take off your shoes here.', 'nakutemo')
NEEDNT_GO = L('{tomorrow}は{company}へ{go-nakutemo}いいです', 'Besok tidak perlu pergi ke perusahaan.',
              'You do not have to go to the company tomorrow.', 'nakutemo')
ASK_SHOES = L('{shoes}を{take-off-nakutemo}いいですか', 'Apakah tidak perlu melepas sepatu?',
              'Do I not need to take off my shoes?', 'nakutemo')
YES_NEEDNT = L('{yes}、{take-off-nakutemo}いいです', 'Ya, tidak perlu dilepas.',
               'Yes, you do not have to take them off.', 'nakutemo')
ASK_PAY = L('{money}を{pay-nakutemo}いいですか', 'Apakah tidak perlu membayar?',
            'Do I not need to pay?', 'nakutemo')
YES_FREE = L('{yes}、{pay-nakutemo}いいです', 'Ya, tidak perlu membayar.',
             'Yes, you do not need to pay.', 'nakutemo')
NOT_PAY_YET = L('{now-t}はまだ{pay-nai}', 'Sekarang belum membayar.',
                'Not paying right now.', None)
NOT_RETURN_YET = L('{book}をまだ{return-obj-nai}', 'Belum mengembalikan bukunya.',
                   'Have not returned the book yet.', None)
NOT_TAKE_OFF = L('{shoes}を{take-off-nai}', 'Tidak melepas sepatu.',
                 'Not taking off shoes.', None)

GROUPS = {
    'spring-n': ['flower', 'sakura', 'hanami', 'passport'],
    'verbs1': ['forget-v', 'worry-n', 'pay-v', 'return-obj'],
    'verbs2': ['decide-v', 'keep-rule', 'rule-n', 'remember-v'],
    'adverbs': ['by-time', 'all-n', 'surely'],
    'nai1': ['forget-nai', 'worry-nai', 'eat-nai', 'drink-nai'],
    'nai2': ['go-nai', 'touch-nai', 'take-photo-nai', 'remember-nai'],
    'nai3': ['pay-nai', 'return-obj-nai', 'take-off-nai'],
    'must': ['drink-nakereba', 'return-nakereba', 'pay-nakutemo', 'take-off-nakutemo', 'go-nakutemo'],
}

PAW28 = P.build([
    step('one', 'Tolong jangan ... (Vないでください)', 'Please do not ... (Vないでください)', [
        {'words': [*GROUPS['spring-n'], *GROUPS['verbs1'], *GROUPS['nai1'], *GROUPS['nai2']]},
        P.pattern('naide', 'Bentuk Vない + でください artinya tolong jangan lakukan.',
                  'Vない-form + でください means please do not do it.', DONT_FORGET_PASS, DONT_WORRY),
        {'carrier': '魚'},
        {'carrier': '花'},
        {'carrier': '子'},
    ], [
        understand('naide-listen', 'listen', [DONT_FORGET_PASS], [DONT_WORRY], [DONT_PHOTO]),
        understand('naide-read', 'read', [DONT_TOUCH_FLOWER], [DONT_EAT_FISH], [CHILD_HANAMI]),
        understand('naide-more', 'read', [NOT_DRINK_COLD], [NOT_GO_OUT], [DONT_FORGET_UMBRELLA]),
        understand('naide-read-2', 'read', [DONT_PHOTO], [DONT_EAT_HERE], [DONT_FORGET_PHOTO]),
        understand('naide-read-3', 'read', [DONT_EAT_HERE], [DONT_DRINK_HERE], [DONT_PHOTO]),
        understand('naide-read-4', 'read', [DONT_DRINK_HERE], [DONT_EAT_HERE], [DONT_PHOTO]),
        understand('naide-read-5', 'read', [DONT_FORGET_PHOTO], [DONT_PHOTO], [DONT_EAT_HERE]),
        understand('naide-read-6', 'read', [DONT_EAT_FISH], [DONT_TOUCH_FISH], [DONT_EAT_HERE]),
        understand('naide-read-7', 'read', [DONT_TOUCH_FISH], [DONT_EAT_FISH], [DONT_DRINK_HERE]),
        understand('naide-read-8', 'read', [DONT_GO_OUTSIDE], [DONT_EAT_OUTSIDE], [DONT_EAT_HERE]),
        understand('naide-read-9', 'read', [DONT_EAT_OUTSIDE], [DONT_GO_OUTSIDE], [DONT_DRINK_HERE]),
        P.carrier('carrier-sakana', 'fish', ['fish', 'flower', 'child']),
        P.carrier('carrier-hana', 'flower', ['flower', 'sakura', 'tree']),
        P.carrier('carrier-ko', 'child', ['child', 'adult', 'friend']),
        P.write('naide-pass-guided', 'naide', '{passport}を{forget-nai}でください',
                'Bilang: “Tolong jangan lupa paspornya.”', 'Say: “Please do not forget your passport.”'),
        P.write('naide-worry-guided', 'naide', '{worry-nai}でください',
                'Bilang: “Tolong jangan khawatir.”', 'Say: “Please do not worry.”'),
        match('spring-words', GROUPS['spring-n']),
        match('verbs1-words', GROUPS['verbs1']),
        match('nai1-words', GROUPS['nai1']),
        match('nai2-words', GROUPS['nai2']),
    ]),
    step('two', 'Harus melakukan (Vなければなりません)', 'Must do (Vなければなりません)', [
        {'words': [*GROUPS['verbs2'], *GROUPS['adverbs'], 'drink-nakereba', 'return-nakereba']},
        P.pattern('nakereba', 'Ganti い pada bentuk ない jadi ければなりません (harus ...).',
                  'Replace い in the ない-form with ければなりません (must ...).', MUST_MED, MUST_RETURN_BOOK),
    ], [
        understand('must-listen', 'listen', [MUST_MED], [MUST_RETURN_BOOK], [MUST_DRINK_WATER]),
        understand('must-read', 'read', [MUST_RETURN_ALL], [MUST_DECIDE_RULE], [NOT_REMEMBER_ALL]),
        understand('must-read-2', 'read', [MUST_DRINK_WATER, MUST_MED],
                   [MUST_DRINK_WATER, MUST_RETURN_ALL], [MUST_DRINK_WATER_DAY, MUST_MED]),
        understand('must-read-3', 'read', [MUST_DRINK_WATER_DAY], [MUST_DRINK_WATER], [MUST_MED]),
        P.write('must-med-guided', 'nakereba', '{every-day}{medicine}を{drink-nakereba}なりません',
                'Bilang: “Setiap hari harus minum obat.”', 'Say: “You must take medicine every day.”'),
        P.write('must-return-guided', 'nakereba', '{tomorrow}{by-time}{book}を{return-nakereba}なりません',
                'Bilang: “Paling lambat besok harus mengembalikan buku.”', 'Say: “You must return the book by tomorrow.”'),
        match('verbs2-words', GROUPS['verbs2']),
        match('adverbs-words', GROUPS['adverbs']),
    ]),
    step('three', 'Tidak perlu melakukan (Vなくてもいいです)', 'Do not have to (Vなくてもいいです)', [
        {'words': [*GROUPS['nai3'], 'pay-nakutemo', 'take-off-nakutemo', 'go-nakutemo']},
        P.pattern('nakutemo', 'Ganti い pada bentuk ない jadi くてもいいです (tidak perlu ...).',
                  'Replace い in the ない-form with くてもいいです (do not have to ...).', NEEDNT_PAY, NEEDNT_SHOES),
    ], [
        understand('neednt-listen', 'listen', [ASK_SHOES, YES_NEEDNT],
                   [ASK_PAY, YES_FREE], [NEEDNT_GO]),
        understand('neednt-read', 'read', [NEEDNT_PAY], [NOT_PAY_YET], [NOT_RETURN_YET]),
        understand('neednt-more', 'read', [NOT_TAKE_OFF], [NEEDNT_SHOES], [NEEDNT_GO]),
        understand('neednt-read-2', 'read', [NEEDNT_GO, NEEDNT_SHOES],
                   [NEEDNT_GO, NEEDNT_PAY], [ASK_SHOES, NEEDNT_SHOES]),
        P.write('neednt-pay-guided', 'nakutemo', '{child}は[{money}を]{pay-nakutemo}いいです',
                'Bilang: “Anak-anak tidak perlu membayar.”', 'Say: “Children do not have to pay.”'),
        P.write('neednt-shoes-guided', 'nakutemo', '{here}で{shoes}を{take-off-nakutemo}いいです',
                'Bilang: “Di sini tidak perlu melepas sepatu.”', 'Say: “You do not have to take off your shoes here.”'),
        match('nai3-words', GROUPS['nai3']),
        match('must-words', GROUPS['must']),
    ]),
    step('four', 'Di apotek dan klinik Hiroshima', 'At a Hiroshima pharmacy and clinic', [], [
        understand('mix-listen', 'listen', [ASK_PAY, YES_FREE],
                   [ASK_SHOES, YES_NEEDNT], [MUST_MED]),
        understand('mix-read', 'read', [DONT_TOUCH_FLOWER], [MUST_RETURN_BOOK], [NEEDNT_GO]),
        P.write('naide-transfer', 'naide', '{here}で{photo}を{take-photo-nai}でください',
                'Bilang: “Tolong jangan memotret di sini.”', 'Say: “Please do not take photos here.”'),
        P.write('must-transfer', 'nakereba', '{all-n}{return-nakereba}なりません',
                'Bilang: “Semuanya harus dikembalikan.”', 'Say: “You must return everything.”'),
        P.write('neednt-transfer', 'nakutemo', [f'{{tomorrow}}は{{company}}{p}{{go-nakutemo}}いいです' for p in ('へ', 'に')],
                'Bilang: “Besok tidak perlu pergi ke perusahaan.”', 'Say: “You do not have to go to the company tomorrow.”'),
    ]),
    step('palm', 'Pahami larangan lembut, kewajiban, dan pengecualian', 'Express gentle prohibitions, obligations, and exemptions', [], [
        P.write('palm-naide', 'naide', '{umbrella}を{forget-nai}でください',
                'Bilang: “Tolong jangan lupa payungnya.”', 'Say: “Please do not forget your umbrella.”'),
        P.write('palm-must', 'nakereba', '{water}を{drink-nakereba}なりません',
                'Bilang: “Kamu harus minum air.”', 'Say: “You must drink water.”'),
        P.write('palm-neednt', 'nakutemo', '{child}は[{money}を]{pay-nakutemo}いいです',
                'Bilang: “Anak-anak tidak perlu membayar.”', 'Say: “Children do not have to pay.”'),
        understand('palm-listen', 'listen', [ASK_SHOES, YES_NEEDNT],
                   [ASK_PAY, YES_FREE], [DONT_FORGET_PASS]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-naide', 'naide', '{sakura}の{flower}に{touch-nai}でください',
                'Bilang: “Tolong jangan menyentuh bunga sakura.”', 'Say: “Please do not touch the cherry blossoms.”'),
        P.write('review-must', 'nakereba', '{every-day}{medicine}を{drink-nakereba}なりません',
                'Bilang: “Setiap hari harus minum obat.”', 'Say: “You must take medicine every day.”'),
        P.write('review-neednt', 'nakutemo', '{here}で{shoes}を{take-off-nakutemo}いいです',
                'Bilang: “Di sini tidak perlu melepas sepatu.”', 'Say: “You do not have to take off your shoes here.”'),
        understand('review-listen', 'listen', [ASK_PAY, YES_FREE],
                   [ASK_SHOES, YES_NEEDNT], [MUST_RETURN_BOOK]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
