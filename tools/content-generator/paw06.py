import paw05  # noqa: F401  kata Paw 05 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('eat', 'たべる', 'makan', 'to eat', '食べる'),
    word('drink-v', 'のむ', 'minum', 'to drink', '飲む'),
    form('eat-masu', 'たべます', 'makan (sopan)', 'eat (polite)', '食べます'),
    form('drink-masu', 'のみます', 'minum (sopan)', 'drink (polite)', '飲みます'),
    word('rice', 'こめ', 'beras', 'uncooked rice', '米', 'おこめ', 'お米'),
    word('meal', 'ごはん', 'nasi', 'cooked rice', 'ご飯', '御飯'),
    word('meat', 'にく', 'daging', 'meat', '肉', 'おにく', 'お肉'),
    word('fish', 'さかな', 'ikan', 'fish', '魚', 'おさかな', 'お魚'),
    word('vegetable', 'やさい', 'sayur', 'vegetables', '野菜'),
    word('fruit', 'くだもの', 'buah', 'fruit', '果物'),
    word('egg', 'たまご', 'telur', 'egg', '卵', '玉子'),
    word('apple', 'りんご', 'apel', 'apple', 'リンゴ', '林檎'),
    word('banana', 'バナナ', 'pisang', 'banana'),
    word('breakfast', 'あさごはん', 'sarapan', 'breakfast', '朝ご飯', '朝ごはん'),
    word('lunch', 'ひるごはん', 'makan siang', 'lunch', '昼ご飯', '昼ごはん'),
    word('dinner', 'ばんごはん', 'makan malam', 'dinner', '晩ご飯', '晩ごはん'),
    word('curry', 'カレー', 'kari', 'curry'),
    word('ramen', 'ラーメン', 'ramen', 'ramen'),
    word('bento', 'おべんとう', 'bekal', 'boxed lunch', 'お弁当', '弁当', 'べんとう'),
    word('rice-bowl', 'ちゃわん', 'mangkuk nasi', 'rice bowl', '茶碗', 'お茶碗', 'おちゃわん'),
    word('chopsticks', 'はし', 'sumpit', 'chopsticks', '箸', 'おはし', 'お箸'),
    word('cooking', 'りょうり', 'masakan', 'cooking', '料理'),
    word('beef', 'ぎゅうにく', 'daging sapi', 'beef', '牛肉'),
    word('pork', 'ぶたにく', 'daging babi', 'pork', '豚肉'),
    word('chicken', 'とりにく', 'daging ayam', 'chicken', '鶏肉', '鳥肉'),
]

P = Paw(6, text('Bicara tentang makanan', 'Talk about food'), WORDS, [], {
    'masu': {'title': 'Vます',
             'reason': text('Pakai bentuk ます: たべます, のみます.', 'Use the ます form: たべます, のみます.')},
    'object': {'title': 'NをV',
               'reason': text('Tandai yang dimakan atau diminum dengan を.', 'Mark what you eat or drink with を.')},
    'ask': {'title': 'Vますか',
            'reason': text('Akhiri dengan ますか untuk bertanya.', 'End with ますか to ask.')},
}, prev='paw-05')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('食', 'eat', 'た'),
    carrier('飲', 'drink-v', 'の'),
    {**carrier('水', 'water', 'みず'), 'example': {'jp': 'お水', 'kana': 'おみず', 'meaning': text('air', 'water')}},
]

I_EAT = L('{self}は{eat-masu}', 'Saya makan.', 'I eat.', 'masu')
I_DRINK = L('{self}は{drink-masu}', 'Saya minum.', 'I drink.', 'masu')
TEACHER_EATS = L('{teacher}は{eat-masu}', 'Guru makan.', 'The teacher eats.', 'masu')
FRIEND_DRINKS = L('{friend}は{drink-masu}', 'Teman minum.', 'My friend drinks.', 'masu')

EAT_FISH = L('{fish}を{eat-masu}', 'Saya makan ikan.', 'I eat fish.', 'object')
EAT_MEAT = L('{meat}を{eat-masu}', 'Saya makan daging.', 'I eat meat.', 'object')
DRINK_TEA = L('{tea}を{drink-masu}', 'Saya minum teh.', 'I drink tea.', 'object')
DRINK_WATER = L('{water}を{drink-masu}', 'Saya minum air.', 'I drink water.', 'object')
EAT_APPLE = L('{apple}を{eat-masu}', 'Saya makan apel.', 'I eat an apple.', 'object')
EAT_BANANA = L('{banana}を{eat-masu}', 'Saya makan pisang.', 'I eat a banana.', 'object')
EAT_EGG = L('{egg}を{eat-masu}', 'Saya makan telur.', 'I eat an egg.', 'object')

ASK_CURRY = L('{curry}を{eat-masu}か', 'Apakah kamu makan kari?', 'Do you eat curry?', 'ask')
ASK_RAMEN = L('{ramen}を{eat-masu}か', 'Apakah kamu makan ramen?', 'Do you eat ramen?', 'ask')
YES_EAT = L('{yes}、{eat-masu}', 'Ya, saya makan.', 'Yes, I eat it.', 'masu')
YES_DRINK = L('{yes}、{drink-masu}', 'Ya, saya minum.', 'Yes, I drink it.', 'masu')
ASK_BENTO = L('{bento}を{eat-masu}か', 'Apakah kamu makan bekal?', 'Do you eat a boxed lunch?', 'ask')
EAT_BENTO = L('{bento}を{eat-masu}', 'Saya makan bekal.', 'I eat a boxed lunch.', 'object')
ASK_LUNCH = L('{lunch}を{eat-masu}か', 'Apakah kamu makan siang?', 'Do you eat lunch?', 'ask')
ASK_COFFEE = L('{coffee}を{drink-masu}か', 'Apakah kamu minum kopi?', 'Do you drink coffee?', 'ask')

GROUPS = {
    'verbs': ['eat', 'drink-v', 'eat-masu', 'drink-masu'],
    'staples': ['rice', 'meal', 'meat', 'fish', 'vegetable'],
    'fresh': ['fruit', 'egg', 'apple', 'banana'],
    'meals': ['breakfast', 'lunch', 'dinner'],
    'dishes': ['curry', 'ramen', 'bento'],
    'table': ['rice-bowl', 'chopsticks', 'cooking'],
    'meats': ['beef', 'pork', 'chicken'],
}
OBJECT = '[{self}は]{%s}を{%s}'
ASK = '[{you}は]{%s}を{%s}か'

PAW06 = P.build([
    step('one', 'Makan dan minum', 'Eat and drink', [
        {'words': list(GROUPS['verbs'])},
        P.pattern('masu', 'たべる jadi たべます, のむ jadi のみます.',
                  'たべる becomes たべます, のむ becomes のみます.', I_EAT, I_DRINK),
    ], [
        understand('masu-listen', 'listen', [I_DRINK], [I_EAT], [FRIEND_DRINKS]),
        understand('masu-read', 'read', [TEACHER_EATS], [I_EAT], [FRIEND_DRINKS]),
        P.write('masu-guided', 'masu', '[{self}は]{eat-masu}', 'Bilang: “Saya makan.”', 'Say: “I eat.”'),
        match('verb-words', GROUPS['verbs']),
    ]),
    step('two', 'Apa yang dimakan', 'What you eat', [
        {'words': [*GROUPS['staples'], *GROUPS['fresh']]},
        P.pattern('object', 'を menandai yang dimakan atau diminum.',
                  'を marks what you eat or drink.', EAT_FISH, DRINK_TEA),
    ], [
        understand('object-listen', 'listen', [EAT_MEAT], [EAT_FISH], [DRINK_WATER]),
        understand('object-read', 'read', [EAT_BANANA], [EAT_APPLE], [EAT_EGG]),
        P.write('object-guided', 'object', OBJECT % ('vegetable', 'eat-masu'),
                'Bilang: “Saya makan sayur.”', 'Say: “I eat vegetables.”'),
        match('staple-words', GROUPS['staples']),
        match('fresh-words', GROUPS['fresh']),
    ]),
    step('three', 'Tanya teman', 'Ask a friend', [
        {'words': [*GROUPS['meals'], *GROUPS['dishes']]},
        P.pattern('ask', 'Tambah か di akhir untuk bertanya.', 'Add か at the end to ask.', ASK_CURRY, YES_EAT),
    ], [
        understand('ask-listen', 'listen', [ASK_RAMEN, YES_EAT], [ASK_CURRY, YES_EAT], [ASK_RAMEN, YES_DRINK]),
        understand('ask-read', 'read', [ASK_BENTO], [EAT_BENTO], [ASK_LUNCH]),
        P.write('ask-guided', 'ask', ASK % ('ramen', 'eat-masu'),
                'Tanya apakah temanmu makan ramen.', 'Ask if your friend eats ramen.'),
        match('meal-words', GROUPS['meals']),
        match('dish-words', GROUPS['dishes']),
    ]),
    step('four', 'Di meja makan', 'At the table', [
        {'words': [*GROUPS['table'], *GROUPS['meats']]},
        *({'carrier': c['char']} for c in CARRIERS),
    ], [
        P.carrier('carrier-eat', 'eat', ['eat', 'drink-v', 'water']),
        P.carrier('carrier-drink', 'drink-v', ['eat', 'drink-v', 'water']),
        P.carrier('carrier-water', 'water', ['eat', 'drink-v', 'water']),
        match('table-words', GROUPS['table']),
        match('meat-words', GROUPS['meats']),
        P.write('masu-transfer', 'masu', '{teacher}は{drink-masu}',
                'Bilang: “Guru saya minum.”', 'Say: “My teacher drinks.”'),
        P.write('object-transfer', 'object', OBJECT % ('milk', 'drink-masu'),
                'Bilang: “Saya minum susu.”', 'Say: “I drink milk.”'),
        P.write('ask-transfer', 'ask', ASK % ('coffee', 'drink-masu'),
                'Tanya apakah temanmu minum kopi.', 'Ask if your friend drinks coffee.'),
    ]),
    step('palm', 'Bicara tentang makanan', 'Talk about food', [], [
        P.write('palm-masu', 'masu', '[{self}は]{drink-masu}', 'Bilang: “Saya minum.”', 'Say: “I drink.”'),
        P.write('palm-object', 'object', OBJECT % ('chicken', 'eat-masu'),
                'Bilang: “Saya makan daging ayam.”', 'Say: “I eat chicken.”'),
        P.write('palm-ask', 'ask', ASK % ('fish', 'eat-masu'),
                'Tanya apakah temanmu makan ikan.', 'Ask if your friend eats fish.'),
        understand('palm-listen', 'listen', [ASK_CURRY, YES_EAT], [ASK_RAMEN, YES_EAT], [ASK_CURRY, YES_DRINK]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-masu', 'masu', '{friend}は{eat-masu}', 'Bilang: “Teman saya makan.”', 'Say: “My friend eats.”'),
        P.write('review-object', 'object', OBJECT % ('meal', 'eat-masu'),
                'Bilang: “Saya makan nasi.”', 'Say: “I eat rice.”'),
        P.write('review-ask', 'ask', ASK % ('juice', 'drink-masu'),
                'Tanya apakah temanmu minum jus.', 'Ask if your friend drinks juice.'),
        understand('review-listen', 'listen', [ASK_COFFEE, YES_DRINK], [ASK_COFFEE, YES_EAT], [ASK_BENTO, YES_DRINK]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
