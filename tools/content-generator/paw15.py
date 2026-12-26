from itertools import permutations

import paw14  # noqa: F401  kata Paw 14 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def orders(parts, end, pre=''):
    """Semua urutan frasa (tiap frasa boleh punya beberapa bentuk), lalu predikat."""
    out = []
    for perm in permutations(parts):
        combos = ['']
        for options in perm:
            options = [options] if isinstance(options, str) else options
            combos = [c + o for c in combos for o in options]
        out += [pre + c + end for c in combos]
    return out


def dest(place):
    return [f'{{{place}}}に', f'{{{place}}}へ']


WORDS = [
    word('train', 'でんしゃ', 'kereta', 'train', '電車'),
    word('subway', 'ちかてつ', 'kereta bawah tanah', 'subway', '地下鉄'),
    word('shinkansen', 'しんかんせん', 'shinkansen', 'bullet train', '新幹線'),
    word('bicycle', 'じてんしゃ', 'sepeda', 'bicycle', '自転車'),
    word('car', 'くるま', 'mobil', 'car', '車'),
    word('taxi', 'タクシー', 'taksi', 'taxi'),
    word('airplane', 'ひこうき', 'pesawat', 'airplane', '飛行機'),
    word('automobile', 'じどうしゃ', 'kendaraan bermotor', 'automobile', '自動車'),
    word('ticket', 'きっぷ', 'tiket', 'ticket', '切符'),
    word('ride-v', 'のる', 'naik', 'to ride', '乗る'),
    form('ride-masu', 'のります', 'naik (sopan)', 'ride (polite)', '乗ります'),
    word('get-off-v', 'おりる', 'turun', 'to get off', '降りる'),
    form('get-off-masu', 'おります', 'turun (sopan)', 'get off (polite)', '降ります'),
    word('walk-v', 'あるく', 'berjalan kaki', 'to walk', '歩く'),
    form('walk-masu', 'あるきます', 'berjalan kaki (sopan)', 'walk (polite)', '歩きます'),
    word('stop-v', 'とまる', 'berhenti', 'to stop', '止まる'),
    form('stop-masu', 'とまります', 'berhenti (sopan)', 'stop (polite)', '止まります'),
    word('north', 'きた', 'utara', 'north', '北'),
    word('meter', 'メートル', 'meter', 'meter'),
    word('cross-v', 'わたる', 'menyeberang', 'to cross', '渡る'),
    word('turn-v', 'まがる', 'belok', 'to turn', '曲がる'),
    word('straight', 'まっすぐ', 'lurus', 'straight'),
    word('near-a', 'ちかい', 'dekat', 'near', '近い'),
    word('far-a', 'とおい', 'jauh', 'far', '遠い'),
    word('slow-a', 'おそい', 'lambat', 'slow', '遅い'),
    word('fast-a', 'はやい', 'cepat', 'fast', '速い'),
]

P = Paw(15, text('Pilih perjalanan dan teman', 'Pick your ride and company'), WORDS, [], {
    'de-tool': {'title': 'NでV',
                'reason': text('Kendaraan atau alat pakai で.', 'A vehicle or tool takes で.')},
    'de-place': {'title': 'TempatでV',
                 'reason': text('Tempat kegiatan pakai で.', 'The place of an action takes で.')},
    'to': {'title': 'NとV',
           'reason': text('Bersama siapa pakai と.', 'Who you do it with takes と.')},
}, prev='paw-14')
L = P.line
CARRIERS = P.carriers
CARRIERS += [carrier('電', 'train', 'でん'), carrier('車', 'car', 'くるま'), carrier('駅', 'station', 'えき')]

TRAIN_SCHOOL = L('{train}で{school}に{go-masu}', 'Saya pergi ke sekolah naik kereta.', 'I go to school by train.', 'de-tool')
PLANE_JAPAN = L('{airplane}で{japan}に{go-masu}', 'Saya pergi ke Jepang naik pesawat.', 'I go to Japan by plane.', 'de-tool')
BIKE_PARK = L('{bicycle}で{park}に{go-masu}', 'Saya pergi ke taman naik sepeda.', 'I go to the park by bike.', 'de-tool')
TAXI_HOME = L('{taxi}で{house}に{return-masu}', 'Saya pulang naik taksi.', 'I go home by taxi.', 'de-tool')
SUBWAY_GO = L('{subway}で{station}に{go-masu}', 'Saya pergi ke stasiun naik kereta bawah tanah.',
              'I go to the station by subway.', 'de-tool')
ASK_HOW = L('なにで{go-masu}か', 'Pergi naik apa?', 'How are you going?', 'de-tool')
SAY_BUS = L('{bus}で{go-masu}', 'Saya naik bus.', "I'm going by bus.", 'de-tool')
SAY_CAR = L('{car}で{go-masu}', 'Saya naik mobil.', "I'm going by car.", 'de-tool')
SAY_SHINKANSEN = L('{shinkansen}で{go-masu}', 'Saya naik shinkansen.', "I'm going by bullet train.", 'de-tool')

LIB_STUDY = L('{library}で{study-masu}', 'Saya belajar di perpustakaan.', 'I study at the library.', 'de-place')
STATION_OFF = L('{station}で{get-off-masu}', 'Saya turun di stasiun.', 'I get off at the station.', 'de-place')
STATION_RIDE = L('{station}で{train}に{ride-masu}', 'Saya naik kereta di stasiun.', 'I get on the train at the station.', 'de-place')
PARK_WALK = L('{park}で{walk-masu}', 'Saya berjalan kaki di taman.', 'I walk in the park.', 'de-place')
BUS_STOP = L('{bus}は{bus-stop}で{stop-masu}', 'Busnya berhenti di halte.', 'The bus stops at the bus stop.', 'de-place')
SHOP_COFFEE = L('{shop}で{coffee}を{drink-masu}', 'Saya minum kopi di toko.', 'I drink coffee at the shop.', 'de-place')

FRIEND_GO = L('{friend}と{park}に{go-masu}', 'Saya pergi ke taman dengan teman.', 'I go to the park with a friend.', 'to')
MOTHER_SHOP = L('{mother}と{shop}に{go-masu}', 'Saya pergi ke toko dengan ibu.', 'I go to the shop with my mother.', 'to')
FAMILY_EAT = L('{family}と{eat-masu}', 'Saya makan dengan keluarga.', 'I eat with my family.', 'to')
FRIEND_STUDY = L('{friend}と{study-masu}', 'Saya belajar dengan teman.', 'I study with a friend.', 'to')
ASK_WHO = L('{who}と{go-masu}か', 'Pergi dengan siapa?', 'Who are you going with?', 'to')
SAY_FRIEND = L('{friend}と{go-masu}', 'Saya pergi dengan teman.', 'I go with a friend.', 'to')
SAY_FAMILY = L('{family}と{go-masu}', 'Saya pergi dengan keluarga.', 'I go with my family.', 'to')

GROUPS = {
    'vehicles': ['train', 'subway', 'shinkansen', 'bicycle'],
    'ride-things': ['car', 'taxi', 'airplane', 'ticket'],
    'moves': ['ride-v', 'get-off-v', 'walk-v', 'stop-v'],
    'moves-polite': ['ride-masu', 'get-off-masu', 'walk-masu', 'stop-masu'],
    'misc': ['automobile', 'meter', 'north'],
    'route': ['cross-v', 'turn-v', 'straight'],
    'adj': ['near-a', 'far-a', 'slow-a', 'fast-a'],
}

PAW15 = P.build([
    step('one', 'Naik apa?', 'By what?', [
        {'words': [*GROUPS['vehicles'], *GROUPS['ride-things'], 'automobile']},
        P.pattern('de-tool', 'Kendaraan + で + V.', 'Vehicle + で + V.', TRAIN_SCHOOL, PLANE_JAPAN),
        {'carrier': '電'}, {'carrier': '車'},
    ], [
        understand('tool-listen', 'listen', [BIKE_PARK], [TRAIN_SCHOOL], [PLANE_JAPAN]),
        understand('tool-read', 'read', [TAXI_HOME], [SUBWAY_GO], [BIKE_PARK]),
        P.carrier('carrier-den', 'train', ['train', 'car', 'bicycle']),
        P.carrier('carrier-kuruma', 'car', ['car', 'train', 'taxi']),
        P.write('tool-guided', 'de-tool', orders(['{train}で', dest('school')], '{go-masu}', pre='[{self}は]'),
                'Bilang: “Saya pergi ke sekolah naik kereta.”', 'Say: “I go to school by train.”'),
        match('vehicle-words', GROUPS['vehicles']),
        match('ride-thing-words', GROUPS['ride-things']),
    ]),
    step('two', 'Di mana?', 'Where?', [
        {'words': [*GROUPS['moves'], *GROUPS['moves-polite'], 'meter', 'north']},
        P.pattern('de-place', 'Tempat + で + V.', 'Place + で + V.', LIB_STUDY, STATION_OFF),
        {'carrier': '駅'},
    ], [
        understand('place-listen', 'listen', [PARK_WALK], [LIB_STUDY], [STATION_OFF]),
        understand('place-read', 'read', [BUS_STOP], [STATION_RIDE], [SHOP_COFFEE]),
        P.carrier('carrier-eki', 'station', ['station', 'library', 'park']),
        P.write('place-guided', 'de-place', '[{self}は]{library}で{study-masu}', 'Bilang: “Saya belajar di perpustakaan.”',
                'Say: “I study at the library.”'),
        match('move-words', GROUPS['moves']),
        match('move-polite-words', GROUPS['moves-polite']),
        match('misc-words', GROUPS['misc']),
    ]),
    step('three', 'Dengan siapa?', 'With whom?', [
        {'words': [*GROUPS['route'], *GROUPS['adj']]},
        P.pattern('to', 'Orang + と + V.', 'Person + と + V.', FRIEND_GO, MOTHER_SHOP),
    ], [
        understand('to-listen', 'listen', [ASK_WHO, SAY_FRIEND], [ASK_WHO, SAY_FAMILY], [ASK_HOW, SAY_BUS]),
        understand('to-read', 'read', [FAMILY_EAT], [FRIEND_STUDY], [FRIEND_GO]),
        P.write('to-guided', 'to', orders(['{friend}と', dest('park')], '{go-masu}', pre='[{self}は]'),
                'Bilang: “Saya pergi ke taman dengan teman.”', 'Say: “I go to the park with a friend.”'),
        match('route-words', GROUPS['route']),
        match('adj-words', GROUPS['adj']),
    ]),
    step('four', 'Naik apa, di mana, dengan siapa', 'How, where, with whom', [], [
        understand('mix-listen', 'listen', [ASK_HOW, SAY_CAR], [ASK_HOW, SAY_SHINKANSEN], [ASK_WHO, SAY_FAMILY]),
        understand('mix-read', 'read', [STATION_RIDE], [STATION_OFF], [MOTHER_SHOP]),
        P.write('tool-transfer', 'de-tool', orders(['{airplane}で', dest('japan')], '{go-masu}', pre='[{self}は]'),
                'Bilang: “Saya pergi ke Jepang naik pesawat.”', 'Say: “I go to Japan by plane.”'),
        P.write('place-transfer', 'de-place', '[{self}は]{station}で{get-off-masu}', 'Bilang: “Saya turun di stasiun.”',
                'Say: “I get off at the station.”'),
        P.write('to-transfer', 'to', '[{self}は]{family}と{eat-masu}', 'Bilang: “Saya makan dengan keluarga.”',
                'Say: “I eat with my family.”'),
    ]),
    step('palm', 'Pilih perjalanan dan teman', 'Pick your ride and company', [], [
        P.write('palm-tool', 'de-tool', ['なにで{go-masu}か', '何で{go-masu}か'], 'Tanya pergi naik apa.', 'Ask how someone is going.'),
        P.write('palm-place', 'de-place', '[{self}は]{park}で{walk-masu}', 'Bilang: “Saya berjalan kaki di taman.”',
                'Say: “I walk in the park.”'),
        P.write('palm-to', 'to', '{who}と{go-masu}か', 'Tanya pergi dengan siapa.', 'Ask who someone is going with.'),
        understand('palm-listen', 'listen', [ASK_WHO, SAY_FAMILY], [ASK_WHO, SAY_FRIEND], [ASK_HOW, SAY_CAR]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-tool', 'de-tool', orders(['{bicycle}で', dest('park')], '{go-masu}', pre='[{self}は]'),
                'Bilang: “Saya pergi ke taman naik sepeda.”', 'Say: “I go to the park by bike.”'),
        P.write('review-place', 'de-place', '{bus}は{bus-stop}で{stop-masu}', 'Bilang: “Busnya berhenti di halte.”',
                'Say: “The bus stops at the bus stop.”'),
        P.write('review-to', 'to', '[{self}は]{friend}と{study-masu}', 'Bilang: “Saya belajar dengan teman.”',
                'Say: “I study with a friend.”'),
        understand('review-listen', 'listen', [ASK_HOW, SAY_SHINKANSEN], [ASK_HOW, SAY_BUS], [ASK_WHO, SAY_FRIEND]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
