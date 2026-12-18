import paw28  # noqa: F401  kata Paw 28 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('can-v', 'できる', 'bisa, mampu', 'can, to be able to', '出来る'),
    form('can-masu', 'できます', 'bisa (sopan)', 'can (polite)', '出来ます'),
    form('cannot-masen', 'できません', 'tidak bisa (sopan)', 'cannot (polite)', '出来ません'),
    word('koto', 'こと', 'hal, kegiatan (nominalisasi)', 'thing, act (nominalizer)', '事'),
    word('piano', 'ピアノ', 'piano', 'piano'),
    word('guitar', 'ギター', 'gitar', 'guitar'),
    word('play-inst', 'ひく', 'memainkan (alat musik petik/tuts)', 'to play (piano/guitar)', '弾く', new_sense=True),
    word('drive-n', 'うんてん', 'menyetir, mengemudi', 'driving', '運転'),
    word('card-n', 'カード', 'kartu', 'card'),
    word('cash-n', 'げんきん', 'uang tunai', 'cash', '現金'),
    word('ten-k-yen', 'いちまんえん', 'sepuluh ribu yen', 'ten thousand yen', '一万円'),
    word('meal-n', 'しょくじ', 'makan bersama, santapan', 'meal, dining', '食事'),
    word('collect-v', 'あつめる', 'mengumpulkan, mengoleksi', 'to collect', '集める'),
    word('stamp-n', 'きって', 'prangko', 'postage stamp', '切手'),
    word('picture-n', 'え', 'gambar, lukisan', 'picture, drawing', '絵'),
    word('soccer', 'サッカー', 'sepak bola', 'soccer'),
    word('baseball', 'やきゅう', 'bisbol', 'baseball', '野球'),
    word('ski-n', 'スキー', 'ski', 'skiing'),
    word('button-n', 'ボタン', 'tombol', 'button'),
    word('machine-n', 'きかい', 'mesin', 'machine', '機械'),
    word('before-n', 'まえに', 'sebelum', 'before', '前に'),
    word('phone-n', 'でんわ', 'telepon', 'telephone', '電話'),
    word('self-by', 'じぶん', 'diri sendiri', 'oneself', '自分'),
]

P = Paw(29, text('Ceritakan kemampuan, hobi, dan urutan', 'Talk about abilities, hobbies, and order of actions'), WORDS, [], {
    'koto-dekiru': {'title': 'V(kamus)ことができます・Nができます',
                    'reason': text('Untuk bilang bisa melakukan kegiatan: kata kerja bentuk kamus + ことができます, atau Nができます.',
                                   'To say you can do something: dictionary-form verb + ことができます, or Nができます.')},
    'shumi-koto': {'title': 'しゅみはV(kamus)ことです',
                   'reason': text('Untuk menjelaskan hobi berupa kegiatan: しゅみは + V bentuk kamus + ことです.',
                                  'To describe a hobby as an action: しゅみは + dictionary-form verb + ことです.')},
    'mae-ni': {'title': 'V(kamus)まえに・Nのまえに',
               'reason': text('Untuk bilang "sebelum ...": V bentuk kamus + まえに, atau Nのまえに.',
                              'To say "before ...": dictionary-form verb + まえに, or Nのまえに.')},
}, prev='paw-28')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('新', 'new', 'あたら'),
    carrier('金', 'money', 'かね'),
    {**carrier('万', 'ten-thousand', 'まん'),
     'example': {'jp': '一万円', 'kana': 'いちまんえん', 'meaning': text('sepuluh ribu yen', 'ten thousand yen')}},
]

CAN_SWIM = L('{self}は{sea}で{swim-v}{koto}が{can-masu}', 'Saya bisa berenang di laut.',
             'I can swim in the sea.', 'koto-dekiru')
CAN_PIANO = L('{younger-sister}は{piano}を{play-inst}{koto}が{can-masu}', 'Adik perempuan saya bisa bermain piano.',
              'My younger sister can play the piano.', 'koto-dekiru')
CAN_GUITAR = L('{friend}は{guitar}を{play-inst}{koto}が{can-masu}', 'Teman saya bisa bermain gitar.',
               'My friend can play the guitar.', 'koto-dekiru')
CAN_DRIVE = L('{father}は{car}の{drive-n}が{can-masu}', 'Ayah saya bisa menyetir mobil.',
              'My father can drive a car.', 'koto-dekiru')
CAN_CARD = L('{this-n}{shop}で{card-n}を{use-v}{koto}が{can-masu}', 'Di toko ini bisa memakai kartu.',
             'You can use a card at this shop.', 'koto-dekiru')
CANNOT_CASH = L('{this-n}{machine-n}は{cash-n}で{pay-v}{koto}が{cannot-masen}',
                'Mesin ini tidak bisa dibayar dengan uang tunai.',
                'You cannot pay with cash at this machine.', 'koto-dekiru')
CAN_TEN_K = L('{ten-k-yen}を{use-v}{koto}が{can-masu}か', 'Apakah bisa memakai uang sepuluh ribu yen?',
              'Can I use a ten-thousand-yen bill?', 'koto-dekiru')
CAN_CARD_Q = L('{this-n}{shop}で{card-n}を{use-v}{koto}が{can-masu}か', 'Apakah di toko ini bisa memakai kartu?',
               'Can I use a card at this shop?', 'koto-dekiru')
YES_CAN = L('{yes}、{can-masu}', 'Ya, bisa.', 'Yes, you can.', 'koto-dekiru')
NO_CANNOT = L('{no}、{cannot-masen}', 'Tidak, tidak bisa.', 'No, you cannot.', 'koto-dekiru')
CAN_SKI = L('{winter}は{ski-n}が{can-masu}', 'Saat musim dingin bisa bermain ski.',
            'In winter you can go skiing.', 'koto-dekiru')
CAN_COOK_SELF = L('{self-by}で{cooking}を{make-v}{koto}が{can-masu}', 'Saya bisa memasak sendiri.',
                  'I can cook by myself.', 'koto-dekiru')
CAN_READ_KANJI = L('{new}{kanji-n}を{read-v}{koto}が{can-masu}', 'Saya bisa membaca kanji baru.',
                   'I can read new kanji.', 'koto-dekiru')

HOBBY_COLLECT = L('{self}の{hobby}は{stamp-n}を{collect-v}{koto}です', 'Hobi saya mengumpulkan prangko.',
                  'My hobby is collecting stamps.', 'shumi-koto')
HOBBY_WATCH_SOCCER = L('{hobby}は{soccer}を{watch-v}{koto}です', 'Hobi saya menonton sepak bola.',
                       'My hobby is watching soccer.', 'shumi-koto')
HOBBY_BASEBALL = L('{older-brother}の{hobby}は{baseball}を{do-v}{koto}です', 'Hobi kakak laki-laki saya bermain bisbol.',
                   'My older brother’s hobby is playing baseball.', 'shumi-koto')
HOBBY_DRAW = L('{hobby}は{picture-n}をかく{koto}です', 'Hobi saya menggambar.',
               'My hobby is drawing pictures.', 'shumi-koto')
HOBBY_PHOTO = L('{hobby}は{photo}を{take-photo}{koto}です', 'Hobi saya memotret.',
                'My hobby is taking photos.', 'shumi-koto')
ASK_HOBBY = L('{hobby}は{what}ですか', 'Apa hobimu?', 'What is your hobby?', 'shumi-koto')

BEFORE_SLEEP = L('{sleep-v}{before-n}{book}を{read-masu}', 'Sebelum tidur saya membaca buku.',
                 'Before going to bed, I read a book.', 'mae-ni')
BEFORE_MEAL = L('{meal-n}の{before-n}{wash-v}', 'Mencuci sebelum makan.',
                'Wash before the meal.', 'mae-ni')
BEFORE_MEAL_POLITE = L('{meal-n}の{before-n}{medicine}を{drink-masu}', 'Sebelum makan saya minum obat.',
                       'Before a meal, I take medicine.', 'mae-ni')
BEFORE_COME = L('{come-v}{before-n}{phone-n}をしてください', 'Sebelum datang, tolong telepon dulu.',
                'Please call before you come.', 'mae-ni')
BEFORE_BUTTON = L('{ticket}を{buy-v}{before-n}{this-n}{button-n}を{push-masu}',
                  'Sebelum membeli tiket, tekan tombol ini.',
                  'Before buying a ticket, press this button.', 'mae-ni')
BEFORE_TRAVEL = L('{travel}の{before-n}{prep-n}をします', 'Sebelum berwisata saya melakukan persiapan.',
                  'Before traveling, I make preparations.', 'mae-ni')
CAN_PLAIN = L('{japanese-lang}を{speak-v}{koto}が{can-v}', 'Bisa berbicara bahasa Jepang.',
              'Able to speak Japanese.', 'koto-dekiru')

GROUPS = {
    'ability': ['can-v', 'can-masu', 'cannot-masen', 'koto'],
    'music-n': ['piano', 'guitar', 'play-inst', 'drive-n'],
    'pay-n': ['card-n', 'cash-n', 'ten-k-yen', 'meal-n'],
    'hobby-n': ['collect-v', 'stamp-n', 'picture-n', 'self-by'],
    'sports-n': ['soccer', 'baseball', 'ski-n'],
    'order-n': ['button-n', 'machine-n', 'before-n', 'phone-n'],
}

PAW29 = P.build([
    step('one', 'Bilang bisa dan tidak bisa', 'Say what you can and cannot do', [
        {'words': [*GROUPS['ability'], *GROUPS['music-n'], *GROUPS['pay-n']]},
        P.pattern('koto-dekiru', 'V(kamus) + ことができます artinya bisa melakukan; negatifnya できません.',
                  'V(dictionary) + ことができます means can do; negative is できません.', CAN_SWIM, CAN_CARD),
        {'carrier': '新'},
        {'carrier': '金'},
        {'carrier': '万'},
    ], [
        understand('can-listen', 'listen', [CAN_TEN_K, YES_CAN], [CAN_TEN_K, NO_CANNOT], [CAN_PIANO]),
        understand('can-read', 'read', [CAN_GUITAR], [CAN_DRIVE], [CAN_READ_KANJI]),
        understand('cash-read', 'read', [CAN_CARD], [CAN_PLAIN], [CAN_SWIM]),
        P.carrier('carrier-atarashii', 'new', ['new', 'old', 'cheap']),
        P.carrier('carrier-kane', 'money', ['money', 'ten-thousand', 'yen']),
        P.carrier('carrier-man', 'ten-thousand', ['ten-thousand', 'thousand', 'hundred']),
        P.write('can-swim-guided', 'koto-dekiru', '[{self}は]{sea}で{swim-v}{koto}が{can-masu}',
                'Bilang: “Saya bisa berenang di laut.”', 'Say: “I can swim in the sea.”'),
        P.write('can-card-guided', 'koto-dekiru', '{this-n}{shop}で{card-n}を{use-v}{koto}が{can-masu}',
                'Bilang: “Di toko ini bisa memakai kartu.”', 'Say: “You can use a card at this shop.”'),
        match('ability-words', GROUPS['ability']),
        match('music-n-words', GROUPS['music-n']),
        match('pay-n-words', GROUPS['pay-n']),
    ]),
    step('two', 'Ceritakan hobi berupa kegiatan', 'Describe hobbies as actions', [
        {'words': [*GROUPS['hobby-n'], *GROUPS['sports-n']]},
        P.pattern('shumi-koto', 'しゅみは + V(kamus) + ことです (hobiku adalah melakukan ...).',
                  'しゅみは + V(dictionary) + ことです (my hobby is doing ...).', HOBBY_COLLECT, HOBBY_WATCH_SOCCER),
    ], [
        understand('hobby-listen', 'listen', [ASK_HOBBY, HOBBY_COLLECT],
                   [ASK_HOBBY, HOBBY_WATCH_SOCCER], [HOBBY_BASEBALL]),
        understand('hobby-read', 'read', [HOBBY_DRAW], [HOBBY_PHOTO], [CAN_SKI]),
        understand('self-read', 'read', [CAN_COOK_SELF], [HOBBY_BASEBALL], [CAN_SWIM]),
        P.write('hobby-collect-guided', 'shumi-koto', '[{self}の]{hobby}は{stamp-n}を{collect-v}{koto}です',
                'Bilang: “Hobi saya adalah mengumpulkan prangko.”', 'Say: “My hobby is collecting stamps.”'),
        P.write('hobby-soccer-guided', 'shumi-koto', '[{self}の]{hobby}は{soccer}を{watch-v}{koto}です',
                'Bilang: “Hobi saya adalah menonton sepak bola.”', 'Say: “My hobby is watching soccer.”'),
        match('hobby-n-words', GROUPS['hobby-n']),
        match('sports-n-words', GROUPS['sports-n']),
    ]),
    step('three', 'Bilang "sebelum ..." (まえに)', 'Say "before ..." (まえに)', [
        {'words': list(GROUPS['order-n'])},
        P.pattern('mae-ni', 'Sebelum melakukan aksi: V(kamus) + まえに; sebelum kata benda: Nのまえに.',
                  'Before an action: V(dictionary) + まえに; before a noun: Nのまえに.', BEFORE_SLEEP, BEFORE_MEAL_POLITE),
    ], [
        understand('mae-listen', 'listen', [BEFORE_SLEEP], [BEFORE_COME], [BEFORE_MEAL_POLITE]),
        understand('mae-read', 'read', [BEFORE_BUTTON], [BEFORE_TRAVEL], [CANNOT_CASH]),
        P.write('mae-sleep-guided', 'mae-ni', '{sleep-v}{before-n}{book}を{read-masu}',
                'Bilang: “Sebelum tidur saya membaca buku.”', 'Say: “Before going to bed I read a book.”'),
        P.write('mae-meal-guided', 'mae-ni', '{meal-n}の{before-n}{medicine}を{drink-masu}',
                'Bilang: “Sebelum makan saya minum obat.”', 'Say: “Before a meal I take medicine.”'),
        match('order-n-words', GROUPS['order-n']),
    ]),
    step('four', 'Di mesin tiket trem Hiroshima', 'At the Hiroshima tram ticket machine', [], [
        understand('mix-listen', 'listen', [CAN_TEN_K, NO_CANNOT],
                   [CAN_TEN_K, YES_CAN], [BEFORE_BUTTON]),
        understand('mix-read', 'read', [CAN_COOK_SELF], [HOBBY_PHOTO], [BEFORE_TRAVEL]),
        P.write('can-transfer', 'koto-dekiru', '{father}は{car}の{drive-n}が{can-masu}',
                'Bilang: “Ayah saya bisa menyetir mobil.”', 'Say: “My father can drive a car.”'),
        P.write('hobby-transfer', 'shumi-koto', '[{self}の]{hobby}は{photo}を{take-photo}{koto}です',
                'Bilang: “Hobi saya adalah memotret.”', 'Say: “My hobby is taking photos.”'),
        P.write('mae-transfer', 'mae-ni', '{come-v}{before-n}{phone-n}をしてください',
                'Bilang: “Sebelum datang, tolong telepon dulu.”', 'Say: “Please call before you come.”'),
    ]),
    step('palm', 'Ceritakan kemampuan, hobi, dan urutan', 'Talk about abilities, hobbies, and order of actions', [], [
        P.write('palm-can', 'koto-dekiru', '{friend}は{guitar}を{play-inst}{koto}が{can-masu}',
                'Bilang: “Teman saya bisa bermain gitar.”', 'Say: “My friend can play the guitar.”'),
        P.write('palm-hobby', 'shumi-koto',
                [f'[{{self}}の]{{hobby}}は{{picture-n}}を{v}{{koto}}です' for v in ('かく', '書く', '描く')],
                'Bilang: “Hobi saya adalah menggambar.”', 'Say: “My hobby is drawing pictures.”'),
        P.write('palm-mae', 'mae-ni', '{travel}の{before-n}{prep-n}をします',
                'Bilang: “Sebelum berwisata saya melakukan persiapan.”', 'Say: “Before traveling I make preparations.”'),
        understand('palm-listen', 'listen', [CAN_TEN_K, YES_CAN],
                   [CAN_TEN_K, NO_CANNOT], [CAN_CARD_Q, YES_CAN]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-can', 'koto-dekiru', '{new}{kanji-n}を{read-v}{koto}が{can-masu}',
                'Bilang: “Saya bisa membaca kanji baru.”', 'Say: “I can read new kanji.”'),
        P.write('review-hobby', 'shumi-koto', '{older-brother}の{hobby}は{baseball}を{do-v}{koto}です',
                'Bilang: “Hobi kakak laki-laki saya bermain bisbol.”', 'Say: “My older brother’s hobby is playing baseball.”'),
        P.write('review-mae', 'mae-ni',
                ['{ticket}を{buy-v}{before-n}{this-n}{button-n}を{push-masu}',
                 '{ticket}を{buy-v}{before-n}{this-n}{button-n}を{push-te}ください'],
                'Bilang: “Sebelum membeli tiket, tekan tombol ini.”', 'Say: “Before buying a ticket, press this button.”'),
        understand('review-listen', 'listen', [ASK_HOBBY, HOBBY_WATCH_SOCCER],
                   [ASK_HOBBY, HOBBY_COLLECT], [CANNOT_CASH]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
