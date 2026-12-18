import paw16  # noqa: F401  kata Paw 16 terdaftar lebih dulu
from pawkit import Paw, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def dest(before, place, after):
    prefixes = list(dict.fromkeys([f'[{{self}}は]{before}', f'{before}[{{self}}は]'])) if before else ['[{self}は]']
    return [f'{pr}{{{place}}}{p}{after}' for p in ('に', 'へ') for pr in prefixes]


WORDS = [
    word('travel', 'りょこう', 'perjalanan wisata', 'trip', '旅行'),
    word('foreign', 'がいこく', 'luar negeri', 'abroad', '外国'),
    word('airport', 'くうこう', 'bandara', 'airport', '空港'),
    word('hotel', 'ホテル', 'hotel', 'hotel'),
    word('stay-v', 'とまる', 'menginap', 'to stay over', '泊まる', new_sense=True),
    word('photo', 'しゃしん', 'foto', 'photo', '写真'),
    word('take-photo', 'とる', 'memotret', 'to take (a photo)', '撮る'),
    word('send-v', 'おくる', 'mengirim', 'to send', '送る'),
    word('make-v', 'つくる', 'membuat', 'to make', '作る'),
    word('souvenir', 'おみやげ', 'oleh-oleh', 'souvenir', 'お土産', 'みやげ', '土産'),
    form('go-mashita', 'いきました', 'pergi (lampau)', 'went', '行きました'),
    form('eat-mashita', 'たべました', 'makan (lampau)', 'ate', '食べました'),
    form('buy-mashita', 'かいました', 'membeli (lampau)', 'bought', '買いました'),
    form('take-mashita', 'とりました', 'memotret (lampau)', 'took', '撮りました'),
    form('stay-mashita', 'とまりました', 'menginap (lampau)', 'stayed', '泊まりました'),
    form('make-mashita', 'つくりました', 'membuat (lampau)', 'made', '作りました'),
    form('send-mashita', 'おくりました', 'mengirim (lampau)', 'sent', '送りました'),
    form('travel-mashita', 'りょこうしました', 'berwisata (lampau)', 'traveled', '旅行しました'),
    word('homework', 'しゅくだい', 'PR', 'homework', '宿題'),
    word('luggage', 'にもつ', 'barang bawaan', 'luggage', '荷物'),
    word('fukuro', 'ふくろ', 'kantong', 'bag (plastic)', '袋'),
    word('hold-v', 'もつ', 'membawa', 'to hold', '持つ'),
    word('put-out-v', 'だす', 'mengeluarkan', 'to take out', '出す'),
    word('wait-v', 'まつ', 'menunggu', 'to wait', '待つ'),
    word('take-time', 'かかる', 'memakan (waktu)', 'to take (time)'),
    word('go-out-v', 'でかける', 'keluar rumah', 'to go out', '出かける'),
    word('foreigner', 'がいこくじん', 'orang asing', 'foreigner', '外国人'),
    form('do-mashita', 'しました', 'melakukan (lampau)', 'did'),
    form('wait-mashita', 'まちました', 'menunggu (lampau)', 'waited', '待ちました'),
    form('take-time-mashita', 'かかりました', 'memakan waktu (lampau)', 'took (time)'),
    form('go-out-mashita', 'でかけました', 'keluar rumah (lampau)', 'went out', '出かけました'),
    form('go-masendeshita', 'いきませんでした', 'tidak pergi (lampau)', "didn't go", '行きませんでした'),
    form('eat-masendeshita', 'たべませんでした', 'tidak makan (lampau)', "didn't eat", '食べませんでした'),
    form('do-masendeshita', 'しませんでした', 'tidak melakukan (lampau)', "didn't do"),
    form('watch-masendeshita', 'みませんでした', 'tidak menonton (lampau)', "didn't watch", '見ませんでした'),
    form('buy-masendeshita', 'かいませんでした', 'tidak membeli (lampau)', "didn't buy", '買いませんでした'),
    form('come-mashita', 'きました', 'datang (lampau)', 'came', '来ました'),
    word('dou', 'どう', 'bagaimana', 'how'),
    word('doumo', 'どうも', 'sungguh (terima kasih)', 'thanks a lot'),
    word('really', 'ほんとう', 'sungguh', 'really', '本当', 'ほんと'),
]

P = Paw(17, text('Ceritakan kegiatan kemarin', 'Tell what you did yesterday'), WORDS, [], {
    'mashita': {'title': 'Vました',
                'reason': text('Sudah terjadi: ます jadi ました.', 'In the past: ます becomes ました.')},
    'masendeshita': {'title': 'Vませんでした',
                     'reason': text('Tidak terjadi: ません jadi ませんでした.', "Didn't happen: ません becomes ませんでした.")},
    'kara-kimashita': {'title': 'Tempatから来ました',
                       'reason': text('Asal pakai から, lalu 来ました.', 'The origin takes から, then 来ました.')},
}, prev='paw-16')
L = P.line
CARRIERS = P.carriers

GO_AIRPORT = L('{yesterday}{airport}に{go-mashita}', 'Kemarin saya pergi ke bandara.', 'I went to the airport yesterday.', 'mashita')
EAT_RAMEN = L('{yesterday}{ramen}を{eat-mashita}', 'Kemarin saya makan ramen.', 'I ate ramen yesterday.', 'mashita')
BUY_GIFT = L('{souvenir}を{buy-mashita}', 'Saya membeli oleh-oleh.', 'I bought souvenirs.', 'mashita')
TAKE_PHOTO = L('{photo}を{take-mashita}', 'Saya mengambil foto.', 'I took photos.', 'mashita')
STAY_HOTEL = L('{hotel}に{stay-mashita}', 'Saya menginap di hotel.', 'I stayed at a hotel.', 'mashita')
MAKE_CURRY = L('{curry}を{make-mashita}', 'Saya membuat kari.', 'I made curry.', 'mashita')
SEND_PHOTO = L('{photo}を{send-mashita}', 'Saya mengirim foto.', 'I sent photos.', 'mashita')
TRAVEL_JP = L('{last-year}{japan}を{travel-mashita}', 'Tahun lalu saya berwisata keliling Jepang.',
              'I traveled around Japan last year.', 'mashita')
WAIT_STATION = L('{station}で{wait-mashita}', 'Saya menunggu di stasiun.', 'I waited at the station.', 'mashita')
TOOK_HOUR = L('{one}{hours-time}{take-time-mashita}', 'Butuh satu jam.', 'It took an hour.', 'mashita')
WENT_OUT = L('{yesterday}{go-out-mashita}', 'Kemarin saya pergi keluar.', 'I went out yesterday.', 'mashita')
DID_HW = L('{homework}を{do-mashita}か', 'Apakah kamu sudah mengerjakan PR?', 'Did you do your homework?', 'mashita')
YEST_PHOTO = L('{yesterday}{photo}を{take-mashita}', 'Kemarin saya mengambil foto.',
               'I took photos yesterday.', 'mashita')
YEST_SEND_PHOTO = L('{yesterday}{photo}を{send-mashita}', 'Kemarin saya mengirim foto.',
                    'I sent photos yesterday.', 'mashita')
YEST_GIFT = L('{yesterday}{souvenir}を{buy-mashita}', 'Kemarin saya membeli oleh-oleh.',
              'I bought souvenirs yesterday.', 'mashita')
YEST_CURRY = L('{yesterday}{curry}を{eat-mashita}', 'Kemarin saya makan kari.',
               'I ate curry yesterday.', 'mashita')
YEST_HOTEL = L('{yesterday}{hotel}に{stay-mashita}', 'Kemarin saya menginap di hotel.',
               'I stayed at a hotel yesterday.', 'mashita')
YEST_STATION = L('{yesterday}{station}に{go-mashita}', 'Kemarin saya pergi ke stasiun.',
                 'I went to the station yesterday.', 'mashita')
YEST_MAKE_CURRY = L('{yesterday}{curry}を{make-mashita}', 'Kemarin saya membuat kari.',
                    'I made curry yesterday.', 'mashita')
LASTWEEK_FOREIGN = L('{last-week}{foreign}に{go-mashita}', 'Minggu lalu saya pergi ke luar negeri.',
                     'I went abroad last week.', 'mashita')
LASTWEEK_STATION = L('{last-week}{station}に{go-mashita}', 'Minggu lalu saya pergi ke stasiun.',
                     'I went to the station last week.', 'mashita')

NO_HW = L('{yesterday}{homework}を{do-masendeshita}', 'Kemarin saya tidak mengerjakan PR.',
          "I didn't do my homework yesterday.", 'masendeshita')
NO_SCHOOL = L('{yesterday}{school}に{go-masendeshita}', 'Kemarin saya tidak pergi ke sekolah.',
              "I didn't go to school yesterday.", 'masendeshita')
NO_BREAKFAST = L('{breakfast}を{eat-masendeshita}', 'Tadi saya tidak sarapan.', "I didn't have breakfast.", 'masendeshita')
NO_TV = L('{tv}を{watch-masendeshita}', 'Tadi saya tidak menonton TV.', "I didn't watch TV.", 'masendeshita')
NO_GIFT = L('{souvenir}を{buy-masendeshita}', 'Tadi saya tidak membeli oleh-oleh.', "I didn't buy souvenirs.", 'masendeshita')
NO_DID = L('{no}、{do-masendeshita}', 'Tidak, saya tidak mengerjakannya.', "No, I didn't.", 'masendeshita')
YES_DID = L('{yes}、{do-mashita}', 'Ya, sudah.', 'Yes, I did.', 'mashita')

FROM_INDONESIA = L('{indonesia}から{come-mashita}', 'Saya berasal dari Indonesia.', 'I came from Indonesia.', 'kara-kimashita')
FROM_FOREIGN = L('{foreign}から{come-mashita}', 'Saya datang dari luar negeri.', 'I came from abroad.', 'kara-kimashita')
FROM_AIRPORT = L('{airport}から{come-mashita}', 'Saya datang dari bandara.', 'I came from the airport.', 'kara-kimashita')
WHERE_FROM = L('{where}から{come-mashita}か', 'Kamu datang dari mana?', 'Where did you come from?', 'kara-kimashita')
HOTEL_HOW = L('{hotel}は{dou}ですか', 'Hotelnya bagaimana?', "How's the hotel?", None)
REALLY = L('{really}ですか', 'Benarkah?', 'Really?', None)
THANKS = L('{doumo}{thanks}', 'Terima kasih banyak.', 'Thanks a lot.', None)

GROUPS = {
    'trip': ['travel', 'foreign', 'airport', 'hotel'],
    'verbs': ['stay-v', 'take-photo', 'send-v', 'make-v'],
    'past1': ['go-mashita', 'eat-mashita', 'buy-mashita', 'take-mashita'],
    'past2': ['stay-mashita', 'make-mashita', 'send-mashita', 'travel-mashita'],
    'gift': ['photo', 'souvenir', 'luggage'],
    'things': ['homework', 'fukuro', 'foreigner'],
    'verbs2': ['hold-v', 'put-out-v', 'wait-v', 'take-time'],
    'past3': ['do-mashita', 'wait-mashita', 'take-time-mashita', 'go-out-mashita', 'go-out-v'],
    'neg': ['go-masendeshita', 'eat-masendeshita', 'do-masendeshita', 'watch-masendeshita', 'buy-masendeshita'],
    'talk': ['come-mashita', 'dou', 'doumo', 'really'],
}

PAW17 = P.build([
    step('one', 'Ceritakan kemarin', 'Tell about yesterday', [
        {'words': [*GROUPS['trip'], 'photo', 'souvenir', *GROUPS['verbs'], *GROUPS['past1'], *GROUPS['past2']]},
        P.pattern('mashita', 'ます jadi ました.', 'ます becomes ました.', GO_AIRPORT, EAT_RAMEN),
    ], [
        understand('past-listen', 'listen', [BUY_GIFT], [TAKE_PHOTO], [STAY_HOTEL]),
        understand('past-read', 'read', [MAKE_CURRY], [SEND_PHOTO], [TRAVEL_JP]),
        understand('trip-read', 'read', [STAY_HOTEL], [GO_AIRPORT], [BUY_GIFT]),
        understand('past-read-2', 'read', [LASTWEEK_FOREIGN, LASTWEEK_STATION],
                   [LASTWEEK_FOREIGN, YEST_STATION], [YEST_STATION, LASTWEEK_STATION]),
        understand('past-read-3', 'read', [YEST_CURRY], [EAT_RAMEN], [YEST_MAKE_CURRY]),
        understand('past-read-4', 'read', [TAKE_PHOTO, SEND_PHOTO],
                   [TAKE_PHOTO, YEST_SEND_PHOTO], [YEST_PHOTO, SEND_PHOTO]),
        understand('past-read-5', 'read', [YEST_PHOTO], [TAKE_PHOTO], [YEST_GIFT]),
        understand('past-read-6', 'read', [YEST_GIFT], [BUY_GIFT], [YEST_HOTEL]),
        understand('past-read-7', 'read', [YEST_HOTEL], [STAY_HOTEL], [GO_AIRPORT]),
        P.write('mashita-guided', 'mashita',
                ['[{self}は]{yesterday}{ramen}を{eat-mashita}', '{yesterday}[{self}は]{ramen}を{eat-mashita}'],
                'Bilang: “Kemarin saya makan ramen.”', 'Say: “I ate ramen yesterday.”'),
        P.write('mashita-photo', 'mashita', '[{self}は]{photo}を{take-mashita}', 'Bilang: “Saya mengambil foto.”',
                'Say: “I took photos.”'),
        match('trip-words', GROUPS['trip']),
        match('verb-words', [*GROUPS['verbs'], 'photo']),
        match('past1-words', GROUPS['past1']),
        match('past2-words', [*GROUPS['past2'], 'souvenir']),
    ]),
    step('two', 'Yang tidak dilakukan', "What you didn't do", [
        {'words': [*GROUPS['things'], 'luggage', *GROUPS['verbs2'], *GROUPS['past3'], *GROUPS['neg']]},
        P.pattern('masendeshita', 'ません jadi ませんでした.', 'ません becomes ませんでした.', NO_HW, NO_SCHOOL),
    ], [
        understand('neg-listen', 'listen', [DID_HW, NO_DID], [DID_HW, YES_DID], [NO_TV]),
        understand('neg-read', 'read', [NO_BREAKFAST], [NO_GIFT], [NO_TV]),
        understand('past3-read', 'read', [WAIT_STATION], [TOOK_HOUR], [WENT_OUT]),
        P.write('neg-guided', 'masendeshita', '[{self}は]{breakfast}を{eat-masendeshita}', 'Bilang: “Tadi saya tidak sarapan.”',
                "Say: “I didn't have breakfast.”"),
        P.write('neg-tv', 'masendeshita', '[{self}は]{tv}を{watch-masendeshita}', 'Bilang: “Tadi saya tidak menonton TV.”',
                "Say: “I didn't watch TV.”"),
        match('thing-words', [*GROUPS['things'], 'luggage']),
        match('verb2-words', GROUPS['verbs2']),
        match('past3-words', GROUPS['past3']),
        match('neg-words', GROUPS['neg']),
    ]),
    step('three', 'Dari mana', 'Where from', [
        {'words': list(GROUPS['talk'])},
        P.pattern('kara-kimashita', 'Tempat + から + 来ました.', 'Place + から + 来ました.', FROM_INDONESIA, FROM_FOREIGN),
    ], [
        understand('from-listen', 'listen', [WHERE_FROM, FROM_INDONESIA], [WHERE_FROM, FROM_AIRPORT], [REALLY, THANKS]),
        understand('talk-read', 'read', [HOTEL_HOW], [REALLY], [THANKS]),
        P.write('from-guided', 'kara-kimashita', '[{self}は]{indonesia}から{come-mashita}',
                'Bilang: “Saya berasal dari Indonesia.”', 'Say: “I came from Indonesia.”'),
        match('talk-words', GROUPS['talk']),
    ]),
    step('four', 'Ceritakan perjalanan', 'Tell about a trip', [], [
        understand('mix-listen', 'listen', [DID_HW, NO_DID], [GO_AIRPORT], [NO_SCHOOL]),
        understand('mix-read', 'read', [FROM_AIRPORT], [TRAVEL_JP], [NO_HW]),
        P.write('mashita-transfer', 'mashita', '[{self}は]{hotel}に{stay-mashita}', 'Bilang: “Saya menginap di hotel.”',
                'Say: “I stayed at a hotel.”'),
        P.write('neg-transfer', 'masendeshita', '[{self}は]{souvenir}を{buy-masendeshita}', 'Bilang: “Tadi saya tidak membeli oleh-oleh.”',
                "Say: “I didn't buy souvenirs.”"),
        P.write('from-transfer', 'kara-kimashita', '{where}から{come-mashita}か', 'Tanya dia datang dari mana.',
                'Ask where they came from.'),
    ]),
    step('palm', 'Ceritakan kegiatan kemarin', 'Tell what you did yesterday', [], [
        P.write('palm-mashita', 'mashita', dest('{yesterday}', 'airport', '{go-mashita}'),
                'Bilang: “Kemarin saya pergi ke bandara.”', 'Say: “I went to the airport yesterday.”'),
        P.write('palm-neg', 'masendeshita', dest('{yesterday}', 'school', '{go-masendeshita}'),
                'Bilang: “Kemarin saya tidak pergi ke sekolah.”', "Say: “I didn't go to school yesterday.”"),
        P.write('palm-from', 'kara-kimashita', '[{self}は]{foreign}から{come-mashita}',
                'Bilang: “Saya datang dari luar negeri.”', 'Say: “I came from abroad.”'),
        understand('palm-listen', 'listen', [DID_HW, NO_DID], [DID_HW, YES_DID], [WHERE_FROM, FROM_AIRPORT]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-mashita', 'mashita', '[{self}は]{curry}を{make-mashita}', 'Bilang: “Saya membuat kari.”', 'Say: “I made curry.”'),
        P.write('review-neg', 'masendeshita',
                ['[{self}は]{yesterday}{homework}を{do-masendeshita}', '{yesterday}[{self}は]{homework}を{do-masendeshita}'],
                'Bilang: “Kemarin saya tidak mengerjakan PR.”', "Say: “I didn't do my homework yesterday.”"),
        P.write('review-from', 'kara-kimashita', '[{self}は]{airport}から{come-mashita}', 'Bilang: “Saya datang dari bandara.”',
                'Say: “I came from the airport.”'),
        understand('review-listen', 'listen', [WHERE_FROM, FROM_INDONESIA], [DID_HW, YES_DID], [REALLY, THANKS]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
