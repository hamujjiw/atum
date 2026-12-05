import paw30  # noqa: F401  kata Paw 30 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('hand', 'て', 'tangan', 'hand', '手'),
    word('yatai', 'やたい', 'warung tenda', 'food stall', '屋台'),
    word('plushie', 'ぬいぐるみ', 'boneka kain', 'stuffed toy'),
    word('cute', 'かわいい', 'imut, lucu', 'cute', '可愛い'),
    word('awesome', 'すごい', 'hebat, keren', 'amazing, awesome', '凄い'),
    word('cas-yes', 'うん', 'iya (santai)', 'yeah'),
    word('cas-no', 'ううん', 'tidak, nggak (santai)', 'nah, no (casual)'),
    word('copula-da', 'だ', 'adalah (biasa)', 'is (plain)'),
    word('copula-datta', 'だった', 'adalah (lampau biasa)', 'was (plain)'),
    word('copula-janai', 'じゃない', 'bukan (biasa)', 'is not (plain)'),
    word('again-adv', 'また', 'lagi', 'again'),
    word('later-adv', 'あとで', 'nanti, sesudahnya', 'later', '後で'),
    form('come-nai', 'こない', 'tidak datang (bentuk ない)', 'not come (ない-form)', '来ない'),
    form('do-ta', 'した', 'melakukan (bentuk た)', 'did (た-form)'),
    form('watch-ta', 'みたよ', 'sudah menonton, lho (santai)', 'watched, you know (casual)', '見たよ'),
    form('buy-ta', 'かった', 'membeli (bentuk た)', 'bought (た-form)', '買った'),
    form('drink-ta', 'のんだ', 'minum (bentuk た)', 'drank (た-form)', '飲んだ'),
    form('speak-ta', 'はなした', 'berbicara (bentuk た)', 'spoke (た-form)', '話した'),
    form('come-ta', 'きたよ', 'sudah datang, lho (santai)', 'came, you know (casual)', '来たよ'),
    form('was-interesting', 'おもしろかった', 'dulu seru, menarik (biasa)', 'was interesting (plain)'),
    form('was-tasty', 'おいしかった', 'dulu enak (biasa)', 'was delicious (plain)'),
    form('not-busy', 'いそがしくない', 'tidak sibuk (biasa)', 'not busy (plain)', '忙しくない'),
    form('not-free', 'ひまじゃない', 'tidak senggang (biasa)', 'not free (plain)', '暇じゃない'),
]

P = Paw(31, text('Ngobrol santai dengan bentuk biasa', 'Chat casually using the plain form'), WORDS, [], {
    'futsuu-v': {'title': 'Bentuk biasa kata kerja (Vkamus・Vない・Vた)',
                 'reason': text('Dengan teman dekat, ます diganti bentuk biasa: いく (pergi), いかない (tidak pergi), いった (sudah pergi).',
                                'With close friends, ます becomes plain form: いく (go), いかない (don’t go), いった (went).')},
    'futsuu-adj': {'title': 'Bentuk biasa kata sifat & kata benda (いA・なA/Nだ)',
                   'reason': text('Sifat い lepas です (かわいい, おいしかった). Sifat な dan benda pakai だ / じゃない / だった (ひまだ, ひまじゃない).',
                                  'い-adjectives drop です (かわいい, おいしかった). な-adjectives and nouns use だ / じゃない / だった.')},
    'futsuu-q': {'title': 'Tanya jawab santai (うん・ううん・〜？)',
                 'reason': text('Pertanyaan santai cukup menaikkan nada akhir tanpa か; jawab dengan うん (iya) atau ううん (nggak).',
                                'Casual questions simply raise intonation without か; answer with うん (yeah) or ううん (nah).')},
}, prev='paw-30')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('手', 'hand', 'て'),
     'example': {'jp': '手', 'kana': 'て', 'meaning': text('tangan', 'hand')}},
]

CAS_GO_YATAI = L('{tomorrow}、{yatai}へ{go-v}？', 'Besok mau pergi ke warung tenda?',
                 'Going to the food stall tomorrow?', 'futsuu-q')
CAS_YES_GO = L('{cas-yes}、{go-v}', 'Iya, pergi.', 'Yeah, I am going.', 'futsuu-v')
CAS_NO_GO = L('{cas-no}、{go-nai}', 'Nggak, nggak pergi.', 'Nah, I am not going.', 'futsuu-v')
CAS_SISTER_COME = L('{younger-sister}も{come-v}？', 'Adik perempuanmu juga ikut?',
                    'Is your younger sister coming too?', 'futsuu-q')
CAS_NO_COME = L('{cas-no}、{come-nai}', 'Nggak, nggak datang.', 'Nah, she is not coming.', 'futsuu-v')
CAS_WHAT_DID = L('{yesterday}、なにを{do-ta}？', 'Kemarin ngapain?', 'What did you do yesterday?', 'futsuu-q')
CAS_WATCH_MOVIE = L('{movie}を{see-ta}。{was-interesting}よ', 'Nonton film. Seru, lho.',
                    'Watched a movie. It was fun.', 'futsuu-v')
CAS_BOUGHT_PLUSH = L('{cute}{plushie}を{buy-ta}', 'Beli boneka imut.', 'Bought a cute stuffed toy.', 'futsuu-v')
CAS_DRANK_TEA = L('{tea}を{drink-ta}', 'Minum teh.', 'Drank tea.', 'futsuu-v')
CAS_SPOKE_FRIEND = L('{friend}と{speak-ta}', 'Ngobrol sama teman.', 'Talked with a friend.', 'futsuu-v')
CAS_WASH_HAND = L('{hand}を{wash-v}', 'Mencuci tangan.', 'Wash hands.', 'futsuu-v')
CAS_LATER_COME = L('{later-adv}{come-ta}', 'Datang belakangan, lho.', 'Came later, you know.', 'futsuu-v')
CAS_SAW_FIREWORKS = L('{fireworks}を{watch-ta}', 'Sudah lihat kembang api, lho.',
                      'Saw the fireworks, you know.', 'futsuu-v')

CAS_FREE_Q = L('{tomorrow}、{free-time}？', 'Besok senggang?', 'Free tomorrow?', 'futsuu-q')
CAS_YES_FREE = L('{cas-yes}、{free-time}{copula-da}', 'Iya, senggang.', 'Yeah, I am free.', 'futsuu-adj')
CAS_NO_NOT_FREE = L('{cas-no}、{not-free}', 'Nggak, nggak senggang.', 'Nah, I am not free.', 'futsuu-adj')
CAS_YATAI_TASTY = L('{this-n}{yatai}、{delicious}ね', 'Warung tenda ini enak, ya.',
                    'This food stall is tasty, huh.', 'futsuu-adj')
CAS_RAMEN_WAS_TASTY = L('{yesterday}の{ramen}は{was-tasty}', 'Ramen kemarin enak.',
                        'Yesterday’s ramen was delicious.', 'futsuu-adj')
CAS_AWESOME = L('{mt-fuji}は{awesome}ね', 'Gunung Fuji keren, ya.', 'Mount Fuji is amazing, huh.', 'futsuu-adj')
CAS_NOT_BUSY = L('{today}は{not-busy}', 'Hari ini tidak sibuk.', 'Today is not busy.', 'futsuu-adj')
CAS_RAIN_PAST = L('{yesterday}は{rain}{copula-datta}', 'Kemarin hujan.', 'It was rainy yesterday.', 'futsuu-adj')
CAS_NOT_STUDENT = L('{that-n}{person}は{student}{copula-janai}', 'Orang itu bukan pelajar.',
                    'That person is not a student.', 'futsuu-adj')
CAS_HAND_CUTE = L('{cat}の{hand}は{cute}', 'Tangan kucing itu imut.', 'The cat’s paw is cute.', 'futsuu-adj')
CAS_AGAIN_MEET = L('{again-adv}{meet-v}', 'Ketemu lagi.', 'Meet again.', 'futsuu-v')

# Pengecoh soal baca/dengar yang sepola atau sekata kerja dengan jawabannya (G44 poin 2: label gaya santai saja
# tidak membuat dua kalimat mirip).
CAS_BOUGHT_TEA = L('{tea}を{buy-ta}', 'Beli teh.', 'Bought tea.', 'futsuu-v')
CAS_SAW_PLUSH = L('{cute}{plushie}を{see-ta}', 'Lihat boneka imut.', 'Saw a cute stuffed toy.', 'futsuu-v')
CAS_WASH_PLATE = L('{plate}を{wash-v}', 'Mencuci piring.', 'Wash the plates.', 'futsuu-v')
CAS_WASH_CAT_HAND = L('{cat}の{hand}を{wash-v}', 'Mencuci tangan kucing.', 'Wash the cat’s paws.', 'futsuu-v')
CAS_LATER_WATCHED = L('{later-adv}{watch-ta}', 'Nonton belakangan, lho.', 'Watched it later, you know.', 'futsuu-v')
CAS_FRIEND_CAME = L('{friend}が{come-ta}', 'Teman datang, lho.', 'A friend came, you know.', 'futsuu-v')
CAS_TODAY_BUSY = L('{today}は{busy}', 'Hari ini sibuk.', 'Today is busy.', 'futsuu-adj')
CAS_TODAY_NOT_FREE = L('{today}は{not-free}', 'Hari ini tidak senggang.', 'Not free today.', 'futsuu-adj')
CAS_YATAI_AWESOME = L('{this-n}{yatai}、{awesome}ね', 'Warung tenda ini keren, ya.', 'This food stall is amazing, huh.',
                      'futsuu-adj')
CAS_RAMEN_TASTY = L('{this-n}{ramen}、{delicious}ね', 'Ramen ini enak, ya.', 'This ramen is tasty, huh.', 'futsuu-adj')
CAS_HAND_SMALL = L('{cat}の{hand}は{small}', 'Tangan kucing itu kecil.', 'The cat’s paw is small.', 'futsuu-adj')
CAS_HAND_BIG = L('{cat}の{hand}は{big}', 'Tangan kucing itu besar.', 'The cat’s paw is big.', 'futsuu-adj')
CAS_TODAY_FREE_Q = L('{today}、{free-time}？', 'Hari ini senggang?', 'Free today?', 'futsuu-q')
CAS_YES_COME = L('{cas-yes}、{come-v}', 'Iya, datang.', 'Yeah, she is coming.', 'futsuu-v')
CAS_FRIEND_COME = L('{friend}も{come-v}？', 'Temanmu juga ikut?', 'Is your friend coming too?', 'futsuu-q')
CAS_GO_YATAI_TODAY = L('{today}、{yatai}へ{go-v}？', 'Hari ini mau pergi ke warung tenda?',
                       'Going to the food stall today?', 'futsuu-q')
CAS_WHAT_DID_TODAY = L('{today}、なにを{do-ta}？', 'Hari ini ngapain?', 'What did you do today?', 'futsuu-q')

GROUPS = {
    'casual1': ['hand', 'yatai', 'plushie', 'cute', 'awesome'],
    'casual2': ['cas-yes', 'cas-no', 'copula-da', 'copula-datta', 'copula-janai'],
    'time-adv': ['again-adv', 'later-adv', 'come-nai', 'do-ta'],
    'ta-cas': ['watch-ta', 'buy-ta', 'drink-ta', 'speak-ta', 'come-ta'],
    'adj-cas': ['was-interesting', 'was-tasty', 'not-busy', 'not-free'],
}

PAW31 = P.build([
    step('one', 'Kata kerja bentuk biasa', 'Plain-form verbs', [
        {'words': [*GROUPS['casual1'], *GROUPS['time-adv'], *GROUPS['ta-cas']]},
        P.pattern('futsuu-v', 'Untuk bicara santai, pakai bentuk kamus (いく), bentuk ない (いかない), dan bentuk た (いった).',
                  'For casual talk, use dictionary form (いく), ない-form (いかない), and た-form (いった).',
                  CAS_BOUGHT_PLUSH, CAS_DRANK_TEA),
        {'carrier': '手'},
    ], [
        understand('fv-listen', 'listen', [CAS_BOUGHT_PLUSH], [CAS_BOUGHT_TEA], [CAS_SAW_PLUSH]),
        understand('fv-read', 'read', [CAS_WASH_HAND], [CAS_WASH_PLATE], [CAS_WASH_CAT_HAND]),
        understand('fv-more', 'read', [CAS_LATER_COME], [CAS_LATER_WATCHED], [CAS_FRIEND_CAME]),
        P.carrier('carrier-te', 'hand', ['hand', 'eye', 'mouth']),
        P.write('fv-buy-guided', 'futsuu-v', '{cute}{plushie}を{buy-ta}',
                'Bilang secara santai kamu membeli boneka imut.', 'Say casually that you bought a cute stuffed toy.'),
        P.write('fv-drink-guided', 'futsuu-v', '{tea}を{drink-ta}',
                'Bilang secara santai kamu minum teh.', 'Say casually that you drank tea.'),
        match('casual1-words', GROUPS['casual1']),
        match('ta-cas-words', GROUPS['ta-cas']),
    ]),
    step('two', 'Kata sifat & benda bentuk biasa', 'Plain-form adjectives & nouns', [
        {'words': [*GROUPS['casual2'], *GROUPS['adj-cas']]},
        P.pattern('futsuu-adj', 'Sifat い langsung lepas です (かわいい, おいしかった). Sifat な dan benda pakai だ, じゃない, だった.',
                  'い-adjectives drop です (かわいい, おいしかった). な-adjectives and nouns take だ, じゃない, だった.',
                  CAS_RAMEN_WAS_TASTY, CAS_RAIN_PAST),
    ], [
        understand('fa-listen', 'listen', [CAS_NOT_BUSY], [CAS_TODAY_BUSY], [CAS_TODAY_NOT_FREE]),
        understand('fa-read', 'read', [CAS_YATAI_TASTY], [CAS_YATAI_AWESOME], [CAS_RAMEN_TASTY]),
        understand('fa-more', 'read', [CAS_HAND_CUTE], [CAS_HAND_SMALL], [CAS_HAND_BIG]),
        P.write('fa-ramen-guided', 'futsuu-adj', '{yesterday}の{ramen}は{was-tasty}',
                'Bilang secara santai ramen kemarin enak.', 'Say casually that yesterday’s ramen was delicious.'),
        P.write('fa-rain-guided', 'futsuu-adj', '{yesterday}は{rain}{copula-datta}',
                'Bilang secara santai kemarin hujan.', 'Say casually that it was rainy yesterday.'),
        match('casual2-words', GROUPS['casual2']),
        match('adj-cas-words', GROUPS['adj-cas']),
    ]),
    step('three', 'Tanya jawab santai dengan teman', 'Casual Q&A with friends', [
        P.pattern('futsuu-q', 'Tanya santai cukup naikkan nada akhir tanpa か (あした、ひま？). Jawab: うん (iya) / ううん (nggak).',
                  'Ask casually by raising intonation without か (あした、ひま？). Reply: うん (yeah) / ううん (nah).',
                  CAS_FREE_Q, CAS_GO_YATAI),
    ], [
        understand('fq-listen', 'listen', [CAS_FREE_Q, CAS_YES_FREE], [CAS_FREE_Q, CAS_NO_NOT_FREE], [CAS_TODAY_FREE_Q, CAS_YES_FREE]),
        understand('fq-read', 'read', [CAS_SISTER_COME, CAS_NO_COME], [CAS_SISTER_COME, CAS_YES_COME], [CAS_FRIEND_COME, CAS_NO_COME]),
        P.write('fq-free-guided', 'futsuu-q', '{tomorrow}{free-time}？',
                'Tanya temanmu secara santai: besok senggang?', 'Ask your friend casually: free tomorrow?'),
        P.write('fq-what-guided', 'futsuu-q', '{yesterday}なにを{do-ta}？',
                'Tanya temanmu secara santai: kemarin ngapain?', 'Ask your friend casually: what did you do yesterday?'),
        match('time-adv-words', GROUPS['time-adv']),
    ]),
    step('four', 'Ngobrol santai sepulang kerja di yatai', 'Casual chat at a food stall after work', [], [
        understand('mix-listen', 'listen', [CAS_GO_YATAI, CAS_YES_GO], [CAS_GO_YATAI, CAS_NO_GO], [CAS_GO_YATAI_TODAY, CAS_YES_GO]),
        understand('mix-read', 'read', [CAS_WHAT_DID, CAS_WATCH_MOVIE], [CAS_WHAT_DID, CAS_SAW_FIREWORKS], [CAS_WHAT_DID_TODAY, CAS_WATCH_MOVIE]),
        P.write('fv-transfer', 'futsuu-v', '{friend}と{speak-ta}',
                'Bilang secara santai kamu berbicara dengan teman.', 'Say casually that you talked with a friend.'),
        P.write('fa-transfer', 'futsuu-adj', '{cat}の{hand}は{cute}',
                'Bilang secara santai tangan kucing itu imut.', 'Say casually that the cat’s paw is cute.'),
        P.write('fq-transfer', 'futsuu-q', '{younger-sister}も{come-v}？',
                'Tanya temanmu secara santai apakah adik perempuannya ikut.', 'Ask casually if your friend’s younger sister is coming too.'),
    ]),
    step('palm', 'Ngobrol santai dengan bentuk biasa', 'Chat casually using the plain form', [], [
        P.write('palm-fv', 'futsuu-v', '{cas-no}{come-nai}',
                'Jawab secara santai: nggak, nggak datang.', 'Reply casually: nah, not coming.'),
        P.write('palm-fa', 'futsuu-adj', '{today}は{not-busy}',
                'Bilang secara santai hari ini tidak sibuk.', 'Say casually that today is not busy.'),
        P.write('palm-fq', 'futsuu-q', '{tomorrow}{yatai}へ{go-v}？',
                'Tanya temanmu secara santai apakah besok pergi ke warung tenda.', 'Ask casually if they are going to the food stall tomorrow.'),
        understand('palm-listen', 'listen', [CAS_SISTER_COME, CAS_NO_COME], [CAS_SISTER_COME, CAS_YES_COME], [CAS_FRIEND_COME, CAS_NO_COME]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-fv', 'futsuu-v', '{cute}{plushie}を{buy-ta}',
                'Bilang secara santai kamu membeli boneka imut.', 'Say casually that you bought a cute stuffed toy.'),
        P.write('review-fa', 'futsuu-adj', '{yesterday}は{rain}{copula-datta}',
                'Bilang secara santai kemarin hujan.', 'Say casually that it was rainy yesterday.'),
        P.write('review-fq', 'futsuu-q', '{tomorrow}{free-time}？',
                'Tanya temanmu secara santai: besok senggang?', 'Ask your friend casually: free tomorrow?'),
        understand('review-listen', 'listen', [CAS_FREE_Q, CAS_NO_NOT_FREE], [CAS_FREE_Q, CAS_YES_FREE], [CAS_TODAY_FREE_Q, CAS_NO_NOT_FREE]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
