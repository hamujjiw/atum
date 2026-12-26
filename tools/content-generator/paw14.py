import paw13  # noqa: F401  kata Paw 13 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def to(place, verb='go-masu', pre='', first='に'):
    particles = (first, 'へ' if first == 'に' else 'に')
    prefixes = list(dict.fromkeys([f'[{{self}}は]{pre}', f'{pre}[{{self}}は]'])) if pre else ['[{self}は]']
    return [f'{pr}{{{place}}}{p}{{{verb}}}' for p in particles for pr in prefixes]


WORDS = [
    word('go-v', 'いく', 'pergi', 'to go', '行く'),
    form('go-masu', 'いきます', 'pergi (sopan)', 'go (polite)', '行きます'),
    word('station', 'えき', 'stasiun', 'station', '駅'),
    word('bank', 'ぎんこう', 'bank', 'bank', '銀行'),
    word('post-office', 'ゆうびんきょく', 'kantor pos', 'post office', '郵便局'),
    word('hospital', 'びょういん', 'rumah sakit', 'hospital', '病院'),
    word('library', 'としょかん', 'perpustakaan', 'library', '図書館'),
    word('park', 'こうえん', 'taman kota', 'park', '公園'),
    word('return-v', 'かえる', 'pulang', 'to go home', '帰る'),
    form('return-masu', 'かえります', 'pulang (sopan)', 'go home (polite)', '帰ります'),
    word('arrive-v', 'つく', 'tiba', 'to arrive', '着く'),
    form('arrive-masu', 'つきます', 'tiba (sopan)', 'arrive (polite)', '着きます'),
    word('enter-v', 'はいる', 'masuk', 'to enter', '入る'),
    form('enter-masu', 'はいります', 'masuk (sopan)', 'enter (polite)', '入ります'),
    word('town', 'まち', 'kota kecil', 'town', '町'),
    word('village', 'むら', 'desa', 'village', '村'),
    word('embassy', 'たいしかん', 'kedutaan', 'embassy', '大使館'),
    word('come-v', 'くる', 'datang', 'to come', '来る'),
    form('come-masu', 'きます', 'datang (sopan)', 'come (polite)', '来ます'),
    word('leave-v', 'でる', 'keluar, berangkat', 'to leave', '出る'),
    form('leave-masu', 'でます', 'berangkat (sopan)', 'leave (polite)', '出ます'),
    word('live-v', 'すむ', 'tinggal', 'to live', '住む'),
    word('road', 'みち', 'jalan', 'road', '道'),
    word('map', 'ちず', 'peta', 'map', '地図'),
    word('bus', 'バス', 'bus', 'bus'),
    word('bus-stop', 'バスてい', 'halte bus', 'bus stop', 'バス停'),
    word('police-box', 'こうばん', 'pos polisi', 'police box', '交番'),
    word('corner', 'かど', 'sudut jalan', 'corner', '角'),
]

P = Paw(14, text('Tentukan ke mana dan dari mana', 'Say where to and where from'), WORDS, [], {
    'ni-iku': {'title': 'Tempatに行きます',
               'reason': text('Tujuan pakai に.', 'The destination takes に.')},
    'he-iku': {'title': 'Tempatへ行きます',
               'reason': text('Arah pakai へ, dibaca え.', 'Direction takes へ, read え.')},
    'kara-kuru': {'title': 'Tempatから来ます',
                  'reason': text('Asal pakai から.', 'The starting point takes から.')},
}, prev='paw-13')
L = P.line
CARRIERS = P.carriers
CARRIERS += [carrier('行', 'go-v', 'い'), carrier('来', 'come-v', 'く')]

STATION_GO = L('{tomorrow}{station}に{go-masu}', 'Besok saya pergi ke stasiun.', "I'm going to the station tomorrow.", 'ni-iku')
BANK_GO = L('{today}{bank}に{go-masu}', 'Hari ini saya pergi ke bank.', "I'm going to the bank today.", 'ni-iku')
LIBRARY_GO = L('{library}に{go-masu}', 'Saya pergi ke perpustakaan.', "I'm going to the library.", 'ni-iku')
ASK_WHERE = L('{where}に{go-masu}か', 'Pergi ke mana?', 'Where are you going?', 'ni-iku')
SAY_PARK = L('{park}に{go-masu}', 'Saya pergi ke taman.', "I'm going to the park.", 'ni-iku')
SAY_POST = L('{post-office}に{go-masu}', 'Saya pergi ke kantor pos.', "I'm going to the post office.", 'ni-iku')
HOME_SIX = L('{six}{hour-o}に{house}に{return-masu}', 'Saya pulang ke rumah jam enam.', 'I go home at six.', 'ni-iku')
ARRIVE_NINE = L('{eight}{hour-o}に{station}に{arrive-masu}', 'Saya tiba di stasiun jam delapan.',
                'I arrive at the station at eight.', 'ni-iku')
ENTER_BANK = L('{bank}に{enter-masu}', 'Saya masuk ke bank.', 'I go into the bank.', None)
TOMORROW_PARK = L('{tomorrow}{park}に{go-masu}', 'Besok saya pergi ke taman.', "I'm going to the park tomorrow.", 'ni-iku')
TOMORROW_LIBRARY = L('{tomorrow}{library}に{go-masu}', 'Besok saya pergi ke perpustakaan.',
                     "I'm going to the library tomorrow.", 'ni-iku')

HOSPITAL_HE = L('{hospital}へ{go-masu}', 'Saya pergi ke rumah sakit.', "I'm going to the hospital.", 'he-iku')
TOWN_HE = L('{town}へ{go-masu}', 'Saya pergi ke kota.', "I'm going into town.", 'he-iku')
EMBASSY_HE = L('{tomorrow}{embassy}へ{go-masu}', 'Besok saya pergi ke kedutaan.', "I'm going to the embassy tomorrow.", 'he-iku')
VILLAGE_HE = L('{village}へ{return-masu}', 'Saya pulang ke desa.', "I'm going back to the village.", 'he-iku')
PARK_HE = L('{today}{park}へ{go-masu}', 'Hari ini saya pergi ke taman.', "I'm going to the park today.", 'he-iku')
TODAY_HOSPITAL_HE = L('{today}{hospital}へ{go-masu}', 'Hari ini saya pergi ke rumah sakit.',
                      "I'm going to the hospital today.", 'he-iku')

INDO_COME = L('{station}から{come-masu}', 'Saya datang dari stasiun.', "I'm coming from the station.", 'kara-kuru')
FRIEND_COME = L('{friend}は{station}から{come-masu}', 'Teman saya datang dari stasiun.',
                'My friend is coming from the station.', 'kara-kuru')
BUS_LEAVE = L('{bus}は{bus-stop}から{leave-masu}', 'Busnya berangkat dari halte.', 'The bus leaves from the bus stop.', 'kara-kuru')
RINA_COME = L('{teacher}は{village}から{come-masu}', 'Guru datang dari desa.', 'The teacher comes from a village.', 'kara-kuru')
ASK_FROM = L('{where}から{come-masu}か', 'Datang dari mana?', 'Where are you coming from?', 'kara-kuru')
SAY_JAPAN = L('{school}から{come-masu}', 'Saya datang dari sekolah.', "I'm coming from school.", 'kara-kuru')
SAY_TOWN = L('{town}から{come-masu}', 'Saya datang dari kota.', 'I come from town.', 'kara-kuru')
TODAY_TOWN_COME = L('{today}{town}から{come-masu}', 'Hari ini saya datang dari kota.',
                    'I come from town today.', 'kara-kuru')
TODAY_HOUSE_COME = L('{today}{house}から{come-masu}', 'Hari ini saya datang dari rumah.',
                     "I'm coming from home today.", 'kara-kuru')
TODAY_BANK_COME = L('{today}{bank}から{come-masu}', 'Hari ini saya datang dari bank.',
                    "I'm coming from the bank today.", 'kara-kuru')
STUDENT_COME = L('{student}は{school}から{come-masu}', 'Mahasiswa datang dari sekolah.',
                 'The student comes from school.', 'kara-kuru')
TEACHER_TOWN_COME = L('{teacher}は{town}から{come-masu}', 'Guru datang dari kota.',
                      'The teacher comes from town.', 'kara-kuru')
MOTHER_SHOP_COME = L('{mother}は{shop}から{come-masu}', 'Ibu saya datang dari toko.', 'My mother is coming from the shop.',
                     'kara-kuru')
MOTHER_POST_COME = L('{mother}は{post-office}から{come-masu}', 'Ibu saya datang dari kantor pos.',
                     'My mother is coming from the post office.', 'kara-kuru')
FATHER_HOSPITAL_COME = L('{father}は{hospital}から{come-masu}', 'Ayah saya datang dari rumah sakit.',
                         'My father is coming from the hospital.', 'kara-kuru')
FATHER_UNIVERSITY_COME = L('{father}は{university}から{come-masu}', 'Ayah saya datang dari universitas.',
                           'My father is coming from the university.', 'kara-kuru')
FRIEND_INDONESIA_COME = L('{friend}は{indonesia}から{come-masu}', 'Teman saya datang dari Indonesia.',
                          'My friend is coming from Indonesia.', 'kara-kuru')
FRIEND_JAPAN_COME = L('{friend}は{japan}から{come-masu}', 'Teman saya datang dari Jepang.',
                      'My friend is coming from Japan.', 'kara-kuru')
SISTER_PARK_COME = L('{younger-sister}は{park}から{come-masu}', 'Adik perempuan saya datang dari taman.',
                     'My younger sister is coming from the park.', 'kara-kuru')
SISTER_SCHOOL_COME = L('{younger-sister}は{school}から{come-masu}', 'Adik perempuan saya datang dari sekolah.',
                       'My younger sister is coming from school.', 'kara-kuru')
CAT_GARDEN = L('{cat}は{garden}から{come-masu}', 'Kucingnya datang dari halaman.', 'The cat comes from the garden.', 'kara-kuru')
CAT_KITCHEN = L('{cat}は{kitchen}から{come-masu}', 'Kucingnya datang dari dapur.', 'The cat comes from the kitchen.',
                'kara-kuru')
BUS_EIGHT = L('{bus}は{eight}{hour-o}に{station}から{leave-masu}', 'Busnya berangkat dari stasiun jam delapan.',
              'The bus leaves from the station at eight.', 'kara-kuru')
BUS_SIX = L('{bus}は{six}{hour-o}に{station}から{leave-masu}', 'Busnya berangkat dari stasiun jam enam.',
            'The bus leaves from the station at six.', 'kara-kuru')
BUS_EIGHT_SCHOOL = L('{bus}は{eight}{hour-o}に{school}から{leave-masu}', 'Busnya berangkat dari sekolah jam delapan.',
                     'The bus leaves from the school at eight.', 'kara-kuru')
MOTHER_SHOP_GO = L('{mother}は{shop}に{go-masu}', 'Ibu saya pergi ke toko.', 'My mother is going to the shop.', 'ni-iku')
FATHER_HOSPITAL_GO = L('{father}は{hospital}に{go-masu}', 'Ayah saya pergi ke rumah sakit.',
                       'My father is going to the hospital.', 'ni-iku')
FRIEND_INDONESIA_BACK = L('{friend}は{indonesia}に{return-masu}', 'Teman saya pulang ke Indonesia.',
                          'My friend is going back to Indonesia.', 'ni-iku')
SISTER_PARK_BE = L('{younger-sister}は{park}に{iru-masu}', 'Adik perempuan saya ada di taman.',
                   'My younger sister is in the park.', None)
CAT_GARDEN_BE = L('{cat}は{garden}に{iru-masu}', 'Kucingnya ada di halaman.', 'The cat is in the garden.', None)
FROM_UNIVERSITY = L('{university}から{come-masu}', 'Datang dari universitas.', 'From the university.', 'kara-kuru')
TO_UNIVERSITY = L('{university}に{go-masu}', 'Pergi ke universitas.', 'To the university.', 'ni-iku')
TO_HOSPITAL = L('{hospital}に{go-masu}', 'Pergi ke rumah sakit.', 'To the hospital.', 'ni-iku')
ASK_FATHER = L('{father}は{where}から{come-masu}か', 'Ayah datang dari mana?', 'Where is your father coming from?', 'kara-kuru')
FROM_BANK = L('{bank}から{come-masu}', 'Datang dari bank.', 'From the bank.', 'kara-kuru')
FROM_HOSPITAL = L('{hospital}から{come-masu}', 'Datang dari rumah sakit.', 'From the hospital.', 'kara-kuru')
ASK_FATHER_TO = L('{father}は{where}に{go-masu}か', 'Ayah pergi ke mana?', 'Where is your father going?', 'ni-iku')
TO_BANK = L('{bank}に{go-masu}', 'Pergi ke bank.', 'To the bank.', 'ni-iku')

GROUPS = {
    'go': ['go-v', 'come-v', 'return-v'],
    'places1': ['station', 'bank', 'post-office', 'hospital'],
    'places2': ['library', 'park', 'embassy', 'police-box'],
    'move': ['arrive-v', 'enter-v', 'leave-v', 'live-v'],
    'polite': ['go-masu', 'return-masu', 'arrive-masu', 'enter-masu'],
    'polite2': ['come-masu', 'leave-masu', 'go-masu'],
    'area': ['town', 'village', 'road', 'corner'],
    'things': ['map', 'bus-stop', 'bus'],
}
GO = ['go-v', 'come-v', 'return-v']

PAW14 = P.build([
    step('one', 'Pergi ke', 'Going to', [
        {'words': ['go-v', 'go-masu', *GROUPS['places1'], 'library', 'park']},
        P.pattern('ni-iku', 'Tempat + に + 行きます.', 'Place + に + 行きます.', STATION_GO, BANK_GO),
        {'carrier': '行'},
    ], [
        understand('ni-listen', 'listen', [LIBRARY_GO], [STATION_GO], [BANK_GO]),
        understand('ni-read', 'read', [SAY_POST], [SAY_PARK], [LIBRARY_GO]),
        understand('ni-read-2', 'read', [SAY_PARK], [TOMORROW_PARK], [LIBRARY_GO]),
        understand('ni-read-3', 'read', [TOMORROW_LIBRARY], [STATION_GO], [LIBRARY_GO]),
        P.carrier('carrier-iku', 'go-v', ['go-v', 'station', 'bank']),
        P.write('ni-guided', 'ni-iku', to('station', pre='{tomorrow}'), 'Bilang: “Besok saya pergi ke stasiun.”',
                "Say: “I'm going to the station tomorrow.”"),
        match('places1-words', GROUPS['places1']),
        match('go-places-words', ['go-v', 'library', 'park']),
    ]),
    step('two', 'Pulang, tiba, masuk', 'Home, arrive, enter', [
        {'words': ['return-v', 'return-masu', 'arrive-v', 'arrive-masu', 'enter-v', 'enter-masu',
                   'town', 'village', 'embassy']},
        P.pattern('he-iku', 'Tempat + へ + 行きます.', 'Place + へ + 行きます.', HOSPITAL_HE, TOWN_HE),
    ], [
        understand('he-listen', 'listen', [EMBASSY_HE], [HOSPITAL_HE], [TOWN_HE]),
        understand('move-read', 'read', [HOME_SIX], [ARRIVE_NINE], [ENTER_BANK]),
        understand('he-read', 'read', [VILLAGE_HE], [TOWN_HE], [PARK_HE]),
        understand('he-read-2', 'read', [TODAY_HOSPITAL_HE], [HOSPITAL_HE], [PARK_HE]),
        P.write('he-guided', 'he-iku', to('hospital', first='へ'), 'Bilang: “Saya pergi ke rumah sakit.”',
                "Say: “I'm going to the hospital.”"),
        match('move-polite-words', GROUPS['polite']),
        match('region-words', ['town', 'village', 'embassy']),
    ]),
    step('three', 'Dari mana?', 'Where from?', [
        {'words': ['come-v', 'come-masu', 'leave-v', 'leave-masu', 'live-v', 'road', 'map', 'bus', 'bus-stop',
                   'police-box', 'corner']},
        P.pattern('kara-kuru', 'Tempat + から + 来ます.', 'Place + から + 来ます.', INDO_COME, FRIEND_COME),
        {'carrier': '来'},
    ], [
        understand('kara-listen', 'listen', [ASK_FROM, SAY_JAPAN], [ASK_FROM, SAY_TOWN], [ASK_WHERE, SAY_PARK]),
        understand('kara-read', 'read', [BUS_LEAVE], [RINA_COME], [FRIEND_COME]),
        understand('kara-read-2', 'read', [MOTHER_SHOP_COME], [MOTHER_POST_COME], [MOTHER_SHOP_GO]),
        understand('kara-read-3', 'read', [FATHER_HOSPITAL_COME], [FATHER_UNIVERSITY_COME], [FATHER_HOSPITAL_GO]),
        understand('kara-read-5', 'read', [SISTER_PARK_COME], [SISTER_SCHOOL_COME], [SISTER_PARK_BE]),
        understand('kara-read-6', 'read', [RINA_COME, STUDENT_COME],
                   [RINA_COME, TEACHER_TOWN_COME], [FRIEND_COME, STUDENT_COME]),
        understand('kara-read-8', 'read', [BUS_EIGHT], [BUS_SIX], [BUS_EIGHT_SCHOOL]),
        understand('kara-listen-2', 'listen', [ASK_FATHER, FROM_BANK], [ASK_FATHER, FROM_HOSPITAL], [ASK_FATHER_TO, TO_BANK]),
        P.carrier('carrier-kuru', 'come-v', GO),
        P.write('kara-guided', 'kara-kuru', '[{self}は]{station}から{come-masu}', 'Bilang: “Saya datang dari stasiun.”',
                "Say: “I'm coming from the station.”"),
        match('go-come-words', GROUPS['go']),
        match('move-words', GROUPS['move']),
        match('street-words', ['road', 'corner', 'police-box']),
        match('thing-words', GROUPS['things']),
        match('polite2-words', GROUPS['polite2']),
    ]),
    step('four', 'Ke mana, dari mana', 'Where to, where from', [], [
        understand('mix-listen', 'listen', [ASK_WHERE, TO_UNIVERSITY], [ASK_WHERE, TO_HOSPITAL], [ASK_FROM, FROM_UNIVERSITY]),
        understand('kara-read-4', 'read', [FRIEND_INDONESIA_COME], [FRIEND_JAPAN_COME], [FRIEND_INDONESIA_BACK]),
        understand('kara-read-7', 'read', [CAT_GARDEN], [CAT_KITCHEN], [CAT_GARDEN_BE]),
        understand('kara-read-9', 'read', [TODAY_BANK_COME], [TODAY_HOUSE_COME], [BANK_GO]),
        understand('mix-read', 'read', [ARRIVE_NINE], [HOME_SIX], [RINA_COME]),
        P.write('ni-transfer', 'ni-iku', to('house', 'return-masu', '{six}{hour-o}に'),
                'Bilang: “Saya pulang ke rumah jam enam.”', 'Say: “I go home at six.”'),
        P.write('he-transfer', 'he-iku', to('embassy', pre='{tomorrow}', first='へ'), 'Bilang: “Besok saya pergi ke kedutaan.”',
                "Say: “I'm going to the embassy tomorrow.”"),
        P.write('kara-transfer', 'kara-kuru', '[{self}の]{friend}は{station}から{come-masu}', 'Bilang: “Teman saya datang dari stasiun.”',
                'Say: “My friend is coming from the station.”'),
    ]),
    step('palm', 'Tentukan ke mana dan dari mana', 'Say where to and where from', [], [
        P.write('palm-ni', 'ni-iku', [f'{{where}}{p}{{go-masu}}か' for p in ('に', 'へ')], 'Tanya mau pergi ke mana.',
                'Ask where someone is going.'),
        P.write('palm-he', 'he-iku', to('town', first='へ'), 'Bilang: “Saya pergi ke kota.”', "Say: “I'm going into town.”"),
        P.write('palm-kara', 'kara-kuru', ['{where}から{come-masu}か', '{where}からきましたか', '{where}から来ましたか'],
                'Tanya datang dari mana.', 'Ask where someone is coming from.'),
        understand('palm-listen', 'listen', [ASK_FROM, SAY_TOWN], [ASK_FROM, SAY_JAPAN], [ASK_WHERE, SAY_POST]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-ni', 'ni-iku', to('library'), 'Bilang: “Saya pergi ke perpustakaan.”', "Say: “I'm going to the library.”"),
        P.write('review-he', 'he-iku', to('village', 'return-masu', first='へ'), 'Bilang: “Saya pulang ke desa.”',
                "Say: “I'm going back to the village.”"),
        P.write('review-kara', 'kara-kuru', '{bus}は{bus-stop}から{leave-masu}', 'Bilang: “Busnya berangkat dari halte.”',
                'Say: “The bus leaves from the bus stop.”'),
        understand('review-listen', 'listen', [ASK_WHERE, SAY_PARK], [ASK_WHERE, SAY_POST], [ASK_FROM, SAY_TOWN]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
