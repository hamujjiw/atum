import paw04  # noqa: F401  kata Paw 04 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word

WORDS = [
    word('yen', 'えん', 'yen', 'yen', '円'),
    word('how-much', 'いくら', 'berapa (harga)', 'how much'),
    word('money', 'おかね', 'uang', 'money', 'お金', 'かね'),
    word('shop', 'みせ', 'toko', 'shop', '店'),
    word('clerk', 'てんいん', 'pegawai toko', 'shop clerk', '店員'),
    word('department', 'デパート', 'toserba', 'department store'),
    word('supermarket', 'スーパー', 'supermarket', 'supermarket'),
    word('sell', 'うる', 'menjual', 'to sell', '売る'),
    word('shopping', 'かいもの', 'belanja', 'shopping', '買い物', '買物'),
    word('wallet', 'さいふ', 'dompet', 'wallet', '財布'),
    word('change', 'おつり', 'uang kembalian', 'change (money)', 'お釣り', 'つり'),
    word('cup-k', 'カップ', 'cangkir', 'cup'),
    word('food', 'たべもの', 'makanan', 'food', '食べ物', '食べもの'),
    word('drink', 'のみもの', 'minuman', 'drink', '飲み物', '飲みもの'),
    word('bread', 'パン', 'roti', 'bread'),
    word('water', 'みず', 'air', 'water', '水', 'おみず', 'お水'),
    word('milk', 'ぎゅうにゅう', 'susu', 'milk', '牛乳', 'ミルク'),
    word('coffee', 'コーヒー', 'kopi', 'coffee', '珈琲'),
    word('tea', 'おちゃ', 'teh', 'tea', 'お茶', 'ちゃ', '茶'),
    word('juice', 'ジュース', 'jus', 'juice'),
    word('greengrocer', 'やおや', 'toko sayur', 'greengrocer', '八百屋'),
    {**word('nihyaku', 'にひゃく', 'dua ratus', 'two hundred', '二百', '200'), 'form': True},
    {**word('sanbyaku', 'さんびゃく', 'tiga ratus', 'three hundred', '三百', '300'), 'form': True},
]

P = Paw(5, text('Pesan makan dan bayar', 'Order food and pay'), WORDS, [], {
    'price': {'title': '～えん・いくら',
              'reason': text('Tanya dengan いくらですか, jawab dengan angka＋えん.', 'Ask with いくらですか, answer with number＋えん.')},
    'order': {'title': 'Nをください',
              'reason': text('Minta barang dengan Nをください.', 'Ask for something with Nをください.')},
    'only': {'title': 'Nだけ',
             'reason': text('Taruh だけ tepat setelah barangnya.', 'Put だけ right after the item.')},
}, prev='paw-04')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('九', 'nine', 'きゅう', 'kokonotsu'),
    {**carrier('十', 'ten', 'じゅう'), 'example': {'jp': '十円', 'kana': 'じゅうえん', 'meaning': text('sepuluh yen', 'ten yen')}},
    carrier('百', 'hundred', 'ひゃく', 'sanbyaku'),
    {**carrier('千', 'thousand', 'せん'), 'example': {'jp': '千円', 'kana': 'せんえん', 'meaning': text('seribu yen', 'a thousand yen')}},
    {**carrier('円', 'yen', 'えん'), 'example': {'jp': '百円', 'kana': 'ひゃくえん', 'meaning': text('seratus yen', 'a hundred yen')}},
]

WALLET_HOW = L('{wallet}は{how-much}ですか', 'Dompetnya berapa?', 'How much is the wallet?', 'price')
WALLET_1000 = L('{wallet}は{thousand}{yen}です', 'Dompetnya seribu yen.', 'The wallet is a thousand yen.', 'price')
WALLET_300 = L('{wallet}は{sanbyaku}{yen}です', 'Dompetnya tiga ratus yen.', 'The wallet is three hundred yen.', 'price')
CUP_HOW = L('{cup-k}は{how-much}ですか', 'Cangkirnya berapa?', 'How much is the cup?', 'price')
CUP_100 = L('{cup-k}は{hundred}{yen}です', 'Cangkirnya seratus yen.', 'The cup is a hundred yen.', 'price')
CUP_500 = L('{cup-k}は{five}{hundred}{yen}です', 'Cangkirnya lima ratus yen.', 'The cup is five hundred yen.', 'price')
MILK_HOW = L('{milk}は{how-much}ですか', 'Susunya berapa?', 'How much is the milk?', 'price')
MILK_200 = L('{milk}は{nihyaku}{yen}です', 'Susunya dua ratus yen.', 'The milk is two hundred yen.', 'price')
MILK_300 = L('{milk}は{sanbyaku}{yen}です', 'Susunya tiga ratus yen.', 'The milk is three hundred yen.', 'price')
PRICE_200 = L('{nihyaku}{yen}です', 'Dua ratus yen.', 'Two hundred yen.', 'price')
PRICE_300 = L('{sanbyaku}{yen}です', 'Tiga ratus yen.', 'Three hundred yen.', 'price')
PRICE_1000 = L('{thousand}{yen}です', 'Seribu yen.', 'A thousand yen.', 'price')
JUICE_HOW = L('{juice}は{how-much}ですか', 'Jusnya berapa?', 'How much is the juice?', 'price')

BREAD_PLEASE = L('{bread}をください', 'Minta roti.', 'Bread, please.', 'order')
COFFEE_TWO = L('{coffee}を{futatsu}ください', 'Minta kopi dua.', 'Two coffees, please.', 'order')
COFFEE_PLEASE = L('{coffee}をください', 'Minta kopi.', 'Coffee, please.', 'order')
TEA_TWO = L('{tea}を{futatsu}ください', 'Minta teh dua.', 'Two teas, please.', 'order')
JUICE_PLEASE = L('{juice}をください', 'Minta jus.', 'Juice, please.', 'order')
MILK_PLEASE = L('{milk}をください', 'Minta susu.', 'Milk, please.', 'order')
JUICE_THREE = L('{juice}を{mittsu}ください', 'Minta jus tiga.', 'Three juices, please.', 'order')
WATER_PLEASE = L('{water}をください', 'Minta air.', 'Water, please.', 'order')

TEA_ONLY = L('{tea}だけください', 'Teh saja.', 'Just tea, please.', 'only')
WATER_ONLY_IS = L('{water}だけです', 'Air saja.', 'Just water.', 'only')
WATER_ONLY = L('{water}だけください', 'Minta air saja.', 'Just water, please.', 'only')
BREAD_ONLY = L('{bread}だけください', 'Minta roti saja.', 'Just bread, please.', 'only')

GROUPS = {
    'price': ['yen', 'how-much', 'money', 'wallet'],
    'shop': ['shop', 'clerk', 'change', 'cup-k'],
    'hundreds': ['hundred', 'nihyaku', 'sanbyaku'],
    'food': ['food', 'drink', 'bread', 'water'],
    'drinks': ['milk', 'coffee', 'tea', 'juice'],
    'places': ['department', 'supermarket', 'greengrocer', 'sell', 'shopping'],
}

PAW05 = P.build([
    step('one', 'Tanya harga', 'Ask the price', [
        {'words': [*GROUPS['price'], *GROUPS['shop'], 'nihyaku', 'sanbyaku']},
        P.pattern('price', 'いくら artinya berapa. Harga: angka＋えん.',
                  'いくら means how much. Prices: number＋えん.', WALLET_HOW, WALLET_1000),
    ], [
        understand('price-listen', 'listen', [WALLET_1000], [WALLET_300], [CUP_100]),
        understand('price-read', 'read', [CUP_500], [CUP_100], [WALLET_300]),
        P.write('price-guided', 'price', ['[{this-n}]{wallet}は{how-much}ですか', '{this}は{how-much}ですか'],
                'Tanya harga dompet ini.', 'Ask how much this wallet is.'),
        match('price-words', GROUPS['price']),
        match('shop-words', GROUPS['shop']),
        match('hundred-words', GROUPS['hundreds']),
    ]),
    step('two', 'Pesan', 'Order', [
        {'words': [*GROUPS['food'], *GROUPS['drinks']]},
        P.pattern('order', 'を dibaca o, ketik wo.',
                  'を sounds like o, type wo.', BREAD_PLEASE, COFFEE_TWO),
    ], [
        understand('order-listen', 'listen', [COFFEE_TWO], [COFFEE_PLEASE], [TEA_TWO]),
        understand('order-read', 'read', [JUICE_THREE], [JUICE_PLEASE], [MILK_PLEASE]),
        P.write('order-guided', 'order', '{bread}を[{hitotsu}]ください',
                'Pesan satu roti.', 'Order one bread.'),
        match('food-words', GROUPS['food']),
        match('drink-words', GROUPS['drinks']),
    ]),
    step('three', 'Cuma itu', 'Just that', [
        {'words': list(GROUPS['places'])},
        P.pattern('only', 'だけ artinya saja atau cuma.', 'だけ means just or only.', TEA_ONLY, WATER_ONLY_IS),
    ], [
        understand('only-listen', 'listen', [WATER_ONLY], [WATER_PLEASE], [TEA_ONLY]),
        P.write('only-guided', 'only', '{tea}だけ[を]ください',
                'Kamu cuma mau teh. Pesan teh saja.', 'You only want tea. Order just tea.'),
        match('place-words', GROUPS['places']),
    ]),
    step('four', 'Bayar', 'Pay', [
        *({'carrier': c['char']} for c in CARRIERS),
    ], [
        P.carrier('carrier-nine', 'nine', ['nine', 'ten', 'hundred']),
        P.carrier('carrier-hundred', 'hundred', ['hundred', 'thousand', 'yen']),
        P.carrier('carrier-thousand', 'thousand', ['ten', 'hundred', 'thousand']),
        P.carrier('carrier-yen', 'yen', ['yen', 'thousand', 'nine']),
        P.write('price-transfer', 'price', ['{bread}は{sanbyaku}{yen}です', '{sanbyaku}{yen}です'],
                'Rotinya tiga ratus yen. Sebut harganya.', 'The bread is three hundred yen. Say the price.'),
        P.write('order-transfer', 'order', '{juice}を{futatsu}ください',
                'Pesan dua jus.', 'Order two juices.'),
        P.write('only-transfer', 'only', '{coffee}だけ[を]ください',
                'Kamu cuma mau kopi. Pesan kopi saja.', 'You only want coffee. Order just coffee.'),
    ]),
    step('palm', 'Pesan makan dan bayar', 'Order food and pay', [], [
        P.write('palm-price', 'price', ['[{this-n}]{coffee}は{how-much}ですか'],
                'Tanya harga kopi ini.', 'Ask how much this coffee is.'),
        P.write('palm-order', 'order', '{bread}を{mittsu}ください',
                'Pesan tiga roti.', 'Order three breads.'),
        P.write('palm-only', 'only', '{water}だけ[を]ください',
                'Kamu cuma mau air. Pesan.', 'You only want water. Order it.'),
        understand('palm-listen', 'listen', [MILK_HOW, PRICE_200], [MILK_HOW, PRICE_300], [JUICE_HOW, PRICE_200]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-price', 'price', ['{juice}は{nihyaku}{yen}です', '{nihyaku}{yen}です'],
                'Jusnya dua ratus yen. Sebut harganya.', 'The juice is two hundred yen. Say the price.'),
        P.write('review-order', 'order', '{tea}を[{hitotsu}]ください',
                'Pesan satu teh.', 'Order one tea.'),
        P.write('review-only', 'only', '{bread}だけ[を]ください',
                'Kamu cuma mau roti. Pesan.', 'You only want bread. Order it.'),
        understand('review-listen', 'listen', [COFFEE_TWO, PRICE_1000],
                   [COFFEE_PLEASE, PRICE_1000], [COFFEE_TWO, PRICE_300]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
