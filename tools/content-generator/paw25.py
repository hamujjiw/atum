import paw24  # noqa: F401  kata Paw 24 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('letter', 'てがみ', 'surat', 'letter', '手紙'),
    word('newspaper', 'しんぶん', 'koran', 'newspaper', '新聞'),
    word('magazine', 'ざっし', 'majalah', 'magazine', '雑誌'),
    word('manga', 'まんが', 'komik manga', 'manga', '漫画'),
    word('bookstore', 'ほんや', 'toko buku', 'bookstore', '本屋'),
    word('email', 'メール', 'email', 'email'),
    word('fall-v', 'ふる', 'turun (hujan/salju)', 'to fall (rain/snow)', '降る'),
    word('know-v', 'しる', 'mengetahui, mengenal', 'to know', '知る'),
    word('glasses', 'めがね', 'kacamata', 'glasses', '眼鏡', 'メガネ'),
    word('wear-glasses', 'かける', 'memakai (kacamata)', 'to put on (glasses)'),
    word('prep-n', 'じゅんび', 'persiapan', 'preparation', '準備'),
    word('marriage', 'けっこん', 'pernikahan', 'marriage', '結婚'),
    form('write-te-imasu', 'かいています', 'sedang menulis', 'is writing', '書いています'),
    form('read-te-imasu', 'よんでいます', 'sedang membaca', 'is reading', '読んでいます'),
    form('eat-te-imasu', 'たべています', 'sedang makan', 'is eating', '食べています'),
    form('drink-te-imasu', 'のんでいます', 'sedang minum', 'is drinking', '飲んでいます'),
    form('wait-te-imasu', 'まっています', 'sedang menunggu', 'is waiting', '待っています'),
    form('fall-te-imasu', 'ふっています', 'sedang turun (hujan/salju)', 'is falling (rain/snow)', '降っています'),
    form('talk-te-imasu', 'はなしています', 'sedang berbicara', 'is talking', '話しています'),
    form('live-te-imasu', 'すんでいます', 'tinggal (keadaan)', 'lives, is living', '住んでいます'),
    form('know-te-imasu', 'しっています', 'tahu, mengenal', 'knows', '知っています'),
    form('not-know', 'しりません', 'tidak tahu', 'do not know', '知りません'),
    form('hold-te-imasu', 'もっています', 'punya, sedang membawa', 'has, is holding', '持っています'),
    form('wear-te-imasu', 'きています', 'sedang memakai (baju)', 'is wearing (clothes)', '着ています'),
    form('glasses-te-imasu', 'かけています', 'memakai kacamata (keadaan)', 'is wearing (glasses)'),
    form('marry-te-imasu', 'けっこんしています', 'sudah menikah', 'is married', '結婚しています'),
]

P = Paw(25, text('Ceritakan yang sedang berlangsung dan keadaan', 'Describe ongoing actions and states'), WORDS, [], {
    'te-imasu': {'title': 'Vています (sedang berlangsung)',
                 'reason': text('Pakai Vて + います untuk kegiatan yang sedang berlangsung sekarang.',
                                'Use Vて + います for actions happening right now.')},
    'te-state': {'title': 'Vています (keadaan menetap)',
                 'reason': text('Untuk すんでいます, もっています, しっています, きている, bentuk ています menyatakan keadaan yang menetap.',
                                'For すんでいます, もっています, しっています, and きている, ています describes a lasting state.')},
    'shitte': {'title': 'しっています・しりません',
               'reason': text('Bentuk negatif dari しっています adalah しりません (bukan しっていません).',
                              'The negative of しっています is しりません (not しっていません).')},
}, prev='paw-24')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('書', 'write-v', 'か'),
    carrier('読', 'read-v', 'よ'),
]

WRITING_LETTER = L('{now-t}{letter}を{write-te-imasu}', 'Sekarang saya sedang menulis surat.',
                   'I am writing a letter now.', 'te-imasu')
READING_NEWS = L('{father}は{newspaper}を{read-te-imasu}', 'Ayah saya sedang membaca koran.',
                 'My father is reading the newspaper.', 'te-imasu')
READING_MANGA = L('{younger-brother}は{room}で{manga}を{read-te-imasu}', 'Adik laki-laki saya sedang membaca manga di kamar.',
                  'My younger brother is reading manga in his room.', 'te-imasu')
READING_MAG = L('{bookstore}で{magazine}を{read-te-imasu}', 'Saya sedang membaca majalah di toko buku.',
                'I am reading a magazine at the bookstore.', 'te-imasu')
WRITING_EMAIL = L('{friend}に{email}を{write-te-imasu}', 'Saya sedang menulis email kepada teman.',
                  'I am writing an email to my friend.', 'te-imasu')
EATING_LUNCH = L('{now-t}{lunch}を{eat-te-imasu}', 'Sekarang saya sedang makan siang.',
                 'I am eating lunch now.', 'te-imasu')
DRINKING_TEA = L('{mother}は{tea}を{drink-te-imasu}', 'Ibu saya sedang minum teh.',
                 'My mother is drinking tea.', 'te-imasu')
WAITING_STATION = L('{station}の{front}で{wait-te-imasu}', 'Saya sedang menunggu di depan stasiun.',
                    'I am waiting in front of the station.', 'te-imasu')
RAIN_FALLING = L('{now-t}{rain}が{fall-te-imasu}', 'Sekarang sedang turun hujan.',
                 'It is raining right now.', 'te-imasu')
SNOW_FALLING = L('{outside}は{snow}が{fall-te-imasu}', 'Di luar sedang turun salju.',
                 'It is snowing outside.', 'te-imasu')
TALKING_TEACHER = L('{teacher}と{japanese-lang}で{talk-te-imasu}', 'Saya sedang berbicara bahasa Jepang dengan guru.',
                    'I am talking in Japanese with the teacher.', 'te-imasu')
PREP_TRAVEL = L('{travel}の{prep-n}をしています', 'Saya sedang menyiapkan perjalanan.',
                'I am preparing for the trip.', 'te-imasu')
NOW_MAG = L('{now-t}{magazine}を{read-te-imasu}', 'Sekarang saya sedang membaca majalah.',
            'I am reading a magazine now.', 'te-imasu')
NOW_EMAIL = L('{now-t}{email}を{write-te-imasu}', 'Sekarang saya sedang menulis email.',
              'I am writing an email now.', 'te-imasu')

LIVE_TOWN = L('{self}は{this-n}{town}に{live-te-imasu}', 'Saya tinggal di kota ini.',
              'I live in this town.', 'te-state')
HAVE_DICT = L('{japanese-lang}の{dictionary}を{hold-te-imasu}', 'Saya punya kamus bahasa Jepang.',
              'I have a Japanese dictionary.', 'te-state')
HAVE_UMBRELLA = L('{umbrella}を{hold-te-imasu}', 'Saya sedang membawa payung.',
                  'I have an umbrella with me.', 'te-state')
WEAR_SHIRT = L('{friend}は{white-a}{shirt}を{wear-te-imasu}', 'Teman saya memakai kemeja putih.',
               'My friend is wearing a white shirt.', 'te-state')
WEAR_GLASSES = L('{teacher}は{glasses}を{glasses-te-imasu}', 'Guru memakai kacamata.',
                 'The teacher is wearing glasses.', 'te-state')
BROTHER_MARRIED = L('{older-brother}は{marry-te-imasu}', 'Kakak laki-laki saya sudah menikah.',
                    'My older brother is married.', 'te-state')

ASK_KNOW_SHOP = L('{that-n}{bookstore}を{know-te-imasu}か', 'Apakah kamu tahu toko buku itu?',
                  'Do you know that bookstore?', 'shitte')
YES_KNOW = L('{yes}、{know-te-imasu}', 'Ya, saya tahu.', 'Yes, I know.', 'shitte')
NO_DONT_KNOW = L('{no}、{not-know}', 'Tidak, saya tidak tahu.', 'No, I do not know.', 'shitte')
KNOW_STATION = L('{this-n}{station}の{near}を{know-te-imasu}', 'Saya tahu daerah dekat stasiun ini.',
                 'I know the area near this station.', 'shitte')
DONT_KNOW_NAME = L('{that-n}{person}の{name}を{not-know}', 'Saya tidak tahu nama orang itu.',
                   'I do not know that person’s name.', 'shitte')
KNOW_NAME = L('{that-n}{person}の{name}を{know-te-imasu}', 'Saya tahu nama orang itu.',
              'I know that person’s name.', 'shitte')
DONT_KNOW_SHOP = L('{that-n}{bookstore}を{not-know}', 'Saya tidak tahu toko buku itu.',
                   'I do not know that bookstore.', 'shitte')

GROUPS = {
    'reading': ['letter', 'newspaper', 'magazine', 'manga', 'bookstore', 'email'],
    'prog1': ['write-te-imasu', 'read-te-imasu', 'eat-te-imasu', 'drink-te-imasu'],
    'prog2': ['wait-te-imasu', 'fall-v', 'fall-te-imasu', 'talk-te-imasu', 'prep-n'],
    'state1': ['live-te-imasu', 'hold-te-imasu', 'wear-te-imasu', 'glasses'],
    'state2': ['wear-glasses', 'glasses-te-imasu', 'marriage', 'marry-te-imasu'],
    'know': ['know-v', 'know-te-imasu', 'not-know'],
}

PAW25 = P.build([
    step('one', 'Sedang melakukan sesuatu', 'Actions happening right now', [
        {'words': [*GROUPS['reading'], *GROUPS['prog1'], *GROUPS['prog2']]},
        P.pattern('te-imasu', 'Vて + います menyatakan kegiatan yang sedang berlangsung sekarang.',
                  'Vて + います expresses an action happening right now.', WRITING_LETTER, RAIN_FALLING),
        {'carrier': '書'},
        {'carrier': '読'},
    ], [
        understand('prog-listen', 'listen', [WRITING_LETTER], [READING_NEWS], [RAIN_FALLING]),
        understand('prog-read', 'read', [READING_MANGA], [WAITING_STATION], [WRITING_EMAIL]),
        understand('weather-read', 'read', [SNOW_FALLING], [TALKING_TEACHER], [EATING_LUNCH]),
        understand('prog-read-2', 'read', [READING_NEWS, WAITING_STATION],
                   [READING_NEWS, WRITING_LETTER], [DRINKING_TEA, WAITING_STATION]),
        understand('prog-read-3', 'read', [READING_MAG, WRITING_EMAIL],
                   [READING_MAG, WRITING_LETTER], [EATING_LUNCH, WRITING_EMAIL]),
        understand('prog-read-4', 'read', [TALKING_TEACHER, PREP_TRAVEL],
                   [TALKING_TEACHER, WRITING_LETTER], [EATING_LUNCH, PREP_TRAVEL]),
        understand('prog-read-5', 'read', [NOW_MAG], [READING_MAG], [WRITING_LETTER]),
        understand('prog-read-6', 'read', [NOW_EMAIL], [WRITING_EMAIL], [WRITING_LETTER]),
        P.carrier('carrier-kaku', 'write-v', ['write-v', 'read-v', 'listen-v']),
        P.carrier('carrier-yomu', 'read-v', ['read-v', 'write-v', 'watch-v']),
        P.write('prog-write-guided', 'te-imasu', '[{now-t}]{letter}を{write-te-imasu}',
                'Bilang: “Saya sedang menulis surat sekarang.”', 'Say: “I am writing a letter now.”'),
        P.write('prog-rain-guided', 'te-imasu', '[{now-t}]{rain}が{fall-te-imasu}',
                'Bilang: “Sekarang sedang turun hujan.”', 'Say: “It is raining right now.”'),
        match('reading-words', ['letter', 'newspaper', 'magazine', 'manga']),
        match('media-words', ['bookstore', 'email', 'prep-n', 'fall-v']),
        match('prog1-words', GROUPS['prog1']),
        match('prog2-words', ['wait-te-imasu', 'fall-te-imasu', 'talk-te-imasu']),
    ]),
    step('two', 'Tinggal, punya, dan memakai', 'Living, having, and wearing', [
        {'words': [*GROUPS['state1'], *GROUPS['state2']]},
        P.pattern('te-state', 'すんでいます (tinggal), もっています (punya), きています/かけています (memakai), けっこんしています (menikah).',
                  'すんでいます (live), もっています (have), きています/かけています (wear), けっこんしています (married).',
                  LIVE_TOWN, WEAR_GLASSES),
    ], [
        understand('state-listen', 'listen', [LIVE_TOWN], [HAVE_DICT], [WEAR_SHIRT]),
        understand('state-read', 'read', [WEAR_GLASSES], [BROTHER_MARRIED], [HAVE_UMBRELLA]),
        understand('state-read-2', 'read', [HAVE_DICT, HAVE_UMBRELLA],
                   [HAVE_DICT, WEAR_SHIRT], [WEAR_GLASSES, HAVE_UMBRELLA]),
        understand('state-read-3', 'read', [BROTHER_MARRIED, LIVE_TOWN],
                   [BROTHER_MARRIED, WEAR_SHIRT], [WEAR_GLASSES, LIVE_TOWN]),
        P.write('state-live-guided', 'te-state', '[{self}は]{this-n}{town}に{live-te-imasu}',
                'Bilang: “Saya tinggal di kota ini.”', 'Say: “I live in this town.”'),
        P.write('state-glasses-guided', 'te-state', '{teacher}は{glasses}を{glasses-te-imasu}',
                'Bilang: “Guru memakai kacamata.”', 'Say: “The teacher is wearing glasses.”'),
        match('state1-words', GROUPS['state1']),
        match('state2-words', GROUPS['state2']),
    ]),
    step('three', 'Tahu dan tidak tahu', 'Knowing and not knowing', [
        {'words': list(GROUPS['know'])},
        P.pattern('shitte', 'Tahu: しっています. Tidak tahu: しりません (bukan しっていません).',
                  'Know: しっています. Do not know: しりません (not しっていません).', ASK_KNOW_SHOP, NO_DONT_KNOW),
    ], [
        understand('know-listen', 'listen', [ASK_KNOW_SHOP, NO_DONT_KNOW],
                   [ASK_KNOW_SHOP, YES_KNOW], [DONT_KNOW_NAME]),
        understand('know-read', 'read', [KNOW_STATION], [DONT_KNOW_NAME], [PREP_TRAVEL]),
        understand('know-read-2', 'read', [DONT_KNOW_NAME], [KNOW_NAME], [DONT_KNOW_SHOP]),
        understand('know-read-3', 'read', [KNOW_NAME], [DONT_KNOW_NAME], [ASK_KNOW_SHOP]),
        understand('know-read-4', 'read', [DONT_KNOW_SHOP], [ASK_KNOW_SHOP], [KNOW_NAME]),
        P.write('know-yes-guided', 'shitte', '{yes}{know-te-imasu}',
                'Jawab ya, kamu tahu.', 'Answer yes, you know.'),
        P.write('know-no-guided', 'shitte', '{no}{not-know}',
                'Jawab tidak, kamu tidak tahu.', 'Answer no, you do not know.'),
        match('know-words', GROUPS['know']),
    ]),
    step('four', 'Kabar teman di Hiroshima', 'Catching up with friends in Hiroshima', [], [
        understand('mix-listen', 'listen', [ASK_KNOW_SHOP, YES_KNOW],
                   [ASK_KNOW_SHOP, NO_DONT_KNOW], [READING_MAG]),
        understand('mix-read', 'read', [DRINKING_TEA], [BROTHER_MARRIED], [TALKING_TEACHER]),
        P.write('prog-transfer', 'te-imasu', '{father}は{newspaper}を{read-te-imasu}',
                'Bilang: “Ayah saya sedang membaca koran.”', 'Say: “My father is reading the newspaper.”'),
        P.write('state-transfer', 'te-state', '{japanese-lang}の{dictionary}を{hold-te-imasu}',
                'Bilang: “Saya punya kamus bahasa Jepang.”', 'Say: “I have a Japanese dictionary.”'),
        P.write('know-transfer', 'shitte', '{that-n}{person}の{name}を{not-know}',
                'Bilang: “Saya tidak tahu nama orang itu.”', 'Say: “I do not know that person’s name.”'),
    ]),
    step('palm', 'Ceritakan yang sedang berlangsung dan keadaan', 'Describe ongoing actions and states', [], [
        P.write('palm-prog', 'te-imasu', '{station}の{front}で{wait-te-imasu}',
                'Bilang: “Saya sedang menunggu di depan stasiun.”', 'Say: “I am waiting in front of the station.”'),
        P.write('palm-state', 'te-state', '{friend}は{white-a}{shirt}を{wear-te-imasu}',
                'Bilang: “Teman saya memakai kemeja putih.”', 'Say: “My friend is wearing a white shirt.”'),
        P.write('palm-know', 'shitte', '{that-n}{bookstore}を{know-te-imasu}か',
                'Tanya apakah dia tahu toko buku itu.', 'Ask if they know that bookstore.'),
        understand('palm-listen', 'listen', [ASK_KNOW_SHOP, NO_DONT_KNOW],
                   [ASK_KNOW_SHOP, YES_KNOW], [WRITING_LETTER]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-prog', 'te-imasu', '{now-t}{lunch}を{eat-te-imasu}',
                'Bilang: “Sekarang saya sedang makan siang.”', 'Say: “I am eating lunch now.”'),
        P.write('review-state', 'te-state', '{older-brother}は{marry-te-imasu}',
                'Bilang: “Kakak laki-laki saya sudah menikah.”', 'Say: “My older brother is married.”'),
        P.write('review-know', 'shitte', '{this-n}{station}の{near}を{know-te-imasu}',
                'Bilang: “Saya tahu daerah dekat stasiun ini.”', 'Say: “I know the area near this station.”'),
        understand('review-listen', 'listen', [ASK_KNOW_SHOP, YES_KNOW],
                   [ASK_KNOW_SHOP, NO_DONT_KNOW], [SNOW_FALLING]),
        *(match(f'review-words-{name}', words) for name, words in {
            'reading1': ['letter', 'newspaper', 'magazine', 'manga'],
            'reading2': ['bookstore', 'email', 'prep-n', 'fall-v'],
            'prog1': GROUPS['prog1'],
            'prog2': ['wait-te-imasu', 'fall-te-imasu', 'talk-te-imasu'],
            'state1': GROUPS['state1'],
            'state2': GROUPS['state2'],
            'know': GROUPS['know'],
        }.items()),
    ]),
])
