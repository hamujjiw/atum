import paw22  # noqa: F401  kata Paw 22 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings, new_sense=False):
    return {**word(key, jp, id, en, *spellings, new_sense=new_sense), 'form': True}


WORDS = [
    word('break-n', 'きゅうけい', 'istirahat sejenak', 'break, short rest', '休憩'),
    word('ticket-gate', 'かいさつ', 'gerbang tiket stasiun', 'ticket gate', '改札'),
    word('info-desk', 'あんないじょ', 'pusat informasi', 'information desk', '案内所'),
    word('platform', 'ホーム', 'peron', 'platform'),
    word('transfer-n', 'のりかえ', 'ganti kereta, transit', 'transfer (trains)', '乗り換え'),
    word('tram', 'ろめんでんしゃ', 'trem', 'streetcar, tram', '路面電車'),
    word('ticket-office', 'きっぷうりば', 'loket tiket', 'ticket office', '切符売り場'),
    word('parking-lot', 'ちゅうしゃじょう', 'tempat parkir', 'parking lot', '駐車場'),
    word('open-tr', 'あける', 'membuka (sesuatu)', 'to open (something)', '開ける'),
    form('open-tr-masu', 'あけます', 'membuka (sopan)', 'open (polite)', '開けます'),
    form('open-te', 'あけて', 'buka (bentuk て)', 'open (て-form)', '開けて'),
    word('close-tr', 'しめる', 'menutup (sesuatu)', 'to close (something)', '閉める'),
    form('close-tr-masu', 'しめます', 'menutup (sopan)', 'close (polite)', '閉めます'),
    form('close-te', 'しめて', 'tutup (bentuk て)', 'close (て-form)', '閉めて'),
    word('turn-on', 'つける', 'menyalakan', 'to turn on'),
    form('turn-on-masu', 'つけます', 'menyalakan (sopan)', 'turn on (polite)'),
    form('turn-on-te', 'つけて', 'nyalakan (bentuk て)', 'turn on (て-form)'),
    word('turn-off', 'けす', 'mematikan', 'to turn off', '消す'),
    form('turn-off-masu', 'けします', 'mematikan (sopan)', 'turn off (polite)', '消します'),
    form('turn-off-te', 'けして', 'matikan (bentuk て)', 'turn off (て-form)', '消して'),
    word('sit-v', 'すわる', 'duduk', 'to sit', '座る'),
    form('sit-masu', 'すわります', 'duduk (sopan)', 'sit (polite)', '座ります'),
    form('sit-te', 'すわって', 'duduk (bentuk て)', 'sit (て-form)', '座って'),
    word('stand-v', 'たつ', 'berdiri', 'to stand', '立つ'),
    form('stand-masu', 'たちます', 'berdiri (sopan)', 'stand (polite)', '立ちます'),
    form('stand-te', 'たって', 'berdiri (bentuk て)', 'stand (て-form)', '立って'),
    word('help-v', 'てつだう', 'membantu', 'to help', '手伝う'),
    form('help-masu', 'てつだいます', 'membantu (sopan)', 'help (polite)', '手伝います'),
    form('help-te', 'てつだって', 'bantu (bentuk て)', 'help (て-form)', '手伝って'),
    word('call-v', 'よぶ', 'memanggil', 'to call', '呼ぶ'),
    form('call-masu', 'よびます', 'memanggil (sopan)', 'call (polite)', '呼びます'),
    form('call-te', 'よんで', 'panggil (bentuk て)', 'call (て-form)', '呼んで'),
    word('hurry-v', 'いそぐ', 'buru-buru', 'to hurry', '急ぐ'),
    form('hurry-masu', 'いそぎます', 'buru-buru (sopan)', 'hurry (polite)', '急ぎます'),
    form('hurry-te', 'いそいで', 'buru-buru (bentuk て)', 'hurry (て-form)', '急いで'),
    word('show-v', 'みせる', 'memperlihatkan', 'to show', '見せる'),
    form('show-masu', 'みせます', 'memperlihatkan (sopan)', 'show (polite)', '見せます'),
    form('show-te', 'みせて', 'perlihatkan (bentuk て)', 'show (て-form)', '見せて'),
    word('onegaishimasu', 'おねがいします', 'mohon bantuannya, tolong', 'please (request)', 'お願いします'),
    word('chotto', 'ちょっと', 'sebentar, sedikit', 'a little, a moment'),
    form('wait-te', 'まって', 'tunggu (bentuk て)', 'wait (て-form)', '待って'),
    form('write-te', 'かいて', 'tulis (bentuk て)', 'write (て-form)', '書いて'),
    form('read-te', 'よんで', 'baca (bentuk て)', 'read (て-form)', '読んで', new_sense=True),
    form('teach-te', 'おしえて', 'beri tahu (bentuk て)', 'tell, teach (て-form)', '教えて'),
    form('watch-te', 'みて', 'lihat (bentuk て)', 'look (て-form)', '見て'),
    form('come-te', 'きて', 'datang (bentuk て)', 'come (て-form)', '来て'),
    form('do-te', 'して', 'lakukan (bentuk て)', 'do (て-form)'),
]

P = Paw(23, text('Minta tolong dengan sopan', 'Make polite requests'), WORDS, [], {
    'te-form': {'title': 'Bentuk Vて Grup 1',
                'reason': text('Grup 2: ます→て; Grup 3: します→して, きます→きて; Grup 1: い/ち/り→って, み/び/に→んで, き→いて (行く→行って), ぎ→いで, し→して.',
                               'Group 2: ます→て; Group 3: します→して, きます→きて; Group 1: い/ち/り→って, み/び/に→んで, き→いて (行く→行って), ぎ→いで, し→して.')},
    'te-kudasai': {'title': 'Vてください',
                   'reason': text('Pakai Vて + ください untuk meminta tolong atau mempersilakan dengan sopan.',
                                  'Use Vて + ください to make polite requests or invitations.')},
}, prev='paw-22')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('今', 'now-t', 'いま'),
     'example': {'jp': '今', 'kana': 'いま', 'meaning': text('sekarang', 'now')}},
    carrier('休', 'rest-v', 'やす'),
    carrier('入', 'way-in', 'いり'),
    carrier('出', 'way-out', 'で'),
]

OPEN_WINDOW = L('{window}を{open-te}ください', 'Tolong buka jendelanya.', 'Please open the window.', 'te-kudasai')
CLOSE_DOOR = L('{door}を{close-te}ください', 'Tolong tutup pintunya.', 'Please close the door.', 'te-kudasai')
TURN_ON_TV = L('{tv}を{turn-on-te}ください', 'Tolong nyalakan TV-nya.', 'Please turn on the TV.', 'te-kudasai')
TURN_OFF_TV = L('{tv}を{turn-off-te}ください', 'Tolong matikan TV-nya.', 'Please turn off the TV.', 'te-form')
SHOW_TICKET = L('{ticket}を{show-te}ください', 'Tolong perlihatkan tiketnya.', 'Please show your ticket.', 'te-kudasai')
LOOK_HERE = L('{here}を{watch-te}ください', 'Tolong lihat ke sini.', 'Please look here.', 'te-kudasai')
COME_HERE = L('{here}に{come-te}ください', 'Tolong datang ke sini.', 'Please come here.', 'te-kudasai')
TAKE_BREAK = L('{chotto}{break-n}を{do-te}ください', 'Silakan istirahat sejenak.', 'Please take a short break.', 'te-kudasai')
OPEN_DOOR = L('{door}を{open-te}ください', 'Tolong buka pintunya.', 'Please open the door.', 'te-kudasai')
CLOSE_WINDOW = L('{window}を{close-te}ください', 'Tolong tutup jendelanya.', 'Please close the window.', 'te-kudasai')
WATCH_TV = L('{tv}を{watch-te}ください', 'Tolong tonton televisinya.', 'Please watch the TV.', 'te-kudasai')
SHOW_MAP = L('{map}を{show-te}ください', 'Tolong perlihatkan petanya.', 'Please show the map.', 'te-kudasai')
WATCH_MAP = L('{map}を{watch-te}ください', 'Tolong lihat petanya.', 'Please look at the map.', 'te-kudasai')
SHOW_BOOK = L('{book}を{show-te}ください', 'Tolong perlihatkan bukunya.', 'Please show the book.', 'te-kudasai')
WATCH_BOOK = L('{book}を{watch-te}ください', 'Tolong lihat bukunya.', 'Please look at the book.', 'te-kudasai')

WAIT_MOMENT = L('{chotto}{wait-te}ください', 'Tolong tunggu sebentar.', 'Please wait a moment.', 'te-form')
SIT_HERE = L('{here}に{sit-te}ください', 'Silakan duduk di sini.', 'Please sit here.', 'te-form')
STAND_UP = L('{here}に{stand-te}ください', 'Tolong berdiri di sini.', 'Please stand here.', 'te-form')
WRITE_NAME = L('{here}に{name}を{write-te}ください', 'Tolong tulis namamu di sini.', 'Please write your name here.', 'te-form')
READ_BOOK = L('{this-n}{sentence-n}を{read-te}ください', 'Tolong baca kalimat ini.', 'Please read this sentence.', 'te-form')
CALL_TAXI = L('{taxi}を{call-te}ください', 'Tolong panggilkan taksi.', 'Please call a taxi.', 'te-form')
WAIT_TAXI = L('{taxi}を{wait-te}ください', 'Tolong tunggu taksinya.', 'Please wait for the taxi.', 'te-form')
HURRY_PLEASE = L('{hurry-te}ください', 'Tolong cepat sedikit.', 'Please hurry.', 'te-form')

HELP_LUGGAGE = L('{chotto}{help-te}ください', 'Tolong bantu sebentar.', 'Please help me a moment.', 'te-kudasai')
TEACH_MAP = L('{transfer-n}を{teach-te}ください', 'Tolong beri tahu cara transitnya.', 'Please tell me the transfer.', 'te-kudasai')
TEACH_GATE = L('{ticket-gate}はどこですか。{teach-te}ください', 'Di mana gerbang tiketnya? Tolong beri tahu.',
               'Where is the ticket gate? Please tell me.', 'te-kudasai')
TRAM_RIDE = L('{tram}に{ride-masu}', 'Saya naik trem.', 'I ride the tram.', None)
ASK_INFO = L('{info-desk}できいてください', 'Tolong tanyakan di pusat informasi.',
             'Please ask at the information desk.', 'te-kudasai')
TICKET_OFFICE_IS = L('{ticket-office}は{platform}の{near}に{aru-masu}', 'Loket tiket ada di dekat peron.',
                     'The ticket office is near the platform.', None)
PARKING_IS = L('{parking-lot}は{way-out}の{front}に{aru-masu}', 'Tempat parkir ada di depan pintu keluar.',
               'The parking lot is in front of the exit.', None)
PLEASE_REQ = L('{chotto}{onegaishimasu}', 'Permisi, mohon bantuannya sebentar.', 'Excuse me, a quick favor please.', None)

GROUPS = {
    'station': ['break-n', 'ticket-gate', 'info-desk', 'platform'],
    'tram': ['transfer-n', 'tram', 'ticket-office', 'parking-lot'],
    'g2-verbs': ['open-tr', 'close-tr', 'turn-on', 'show-v'],
    'g2-te': ['open-te', 'close-te', 'turn-on-te', 'show-te', 'watch-te', 'come-te', 'do-te'],
    'g1-verbs': ['turn-off', 'sit-v', 'stand-v', 'help-v', 'call-v', 'hurry-v'],
    'g1-te': ['turn-off-te', 'sit-te', 'call-te', 'wait-te', 'write-te', 'stand-te', 'hurry-te'],
    'polite': ['open-tr-masu', 'close-tr-masu', 'turn-on-masu', 'turn-off-masu', 'sit-masu', 'stand-masu',
               'help-masu', 'call-masu', 'hurry-masu', 'show-masu'],
    'assist': ['help-te', 'teach-te', 'read-te', 'onegaishimasu', 'chotto'],
}

PAW23 = P.build([
    step('one', 'Bentuk て Grup 2 & 3 + minta tolong', 'Group 2 & 3 て-form + requests', [
        {'words': [*GROUPS['g2-verbs'], 'open-tr-masu', 'close-tr-masu', 'turn-on-masu', 'show-masu',
                   *GROUPS['g2-te'], 'break-n', 'chotto']},
        P.pattern('te-kudasai', 'Vて + ください untuk meminta tolong dengan sopan.',
                  'Vて + ください makes a polite request.', OPEN_WINDOW, CLOSE_DOOR),
        P.pattern('te-form', 'Tunggu: まちます → まって\nTulis: かきます → かいて\nBaca: よみます → よんで\nPergi: いきます → いって',
                  'Wait: まちます → まって\nWrite: かきます → かいて\nRead: よみます → よんで\nGo: いきます → いって', OPEN_WINDOW, TAKE_BREAK),
        {'carrier': '今'},
        {'carrier': '休'},
    ], [
        understand('g2-listen', 'listen', [CLOSE_DOOR], [OPEN_WINDOW], [TURN_ON_TV]),
        understand('g2-read', 'read', [SHOW_TICKET], [LOOK_HERE], [COME_HERE]),
        understand('g2-read-2', 'read', [OPEN_DOOR, CLOSE_WINDOW],
                   [OPEN_DOOR, CLOSE_DOOR], [OPEN_WINDOW, CLOSE_WINDOW]),
        understand('g2-read-3', 'read', [TURN_ON_TV, WATCH_TV],
                   [TURN_ON_TV, OPEN_DOOR], [OPEN_WINDOW, WATCH_TV]),
        understand('g2-read-4', 'read', [LOOK_HERE, COME_HERE],
                   [LOOK_HERE, OPEN_DOOR], [CLOSE_DOOR, COME_HERE]),
        understand('g2-read-5', 'read', [SHOW_MAP, WATCH_MAP],
                   [SHOW_MAP, SHOW_TICKET], [LOOK_HERE, WATCH_MAP]),
        understand('g2-read-6', 'read', [SHOW_BOOK, WATCH_BOOK],
                   [SHOW_BOOK, SHOW_MAP], [WATCH_MAP, WATCH_BOOK]),
        P.carrier('carrier-ima', 'now-t', ['now-t', 'today', 'yesterday']),
        P.carrier('carrier-yasumu', 'rest-v', ['rest-v', 'break-n', 'sleep-v']),
        P.write('open-guided', 'te-kudasai', '{window}を{open-te}ください',
                'Tolong minta membuka jendela.', 'Ask to open the window.'),
        P.write('close-guided', 'te-kudasai', '{door}を{close-te}ください',
                'Tolong minta menutup pintu.', 'Ask to close the door.'),
        match('g2-verb-words', GROUPS['g2-verbs']),
        match('g2-masu-words', ['open-tr-masu', 'close-tr-masu', 'turn-on-masu', 'show-masu']),
        match('g2-te-words', ['open-te', 'close-te', 'turn-on-te', 'show-te']),
        match('g3-te-words', ['watch-te', 'come-te', 'do-te', 'chotto']),
    ]),
    step('two', 'Bentuk て Grup 1 (って、んで、いて)', 'Group 1 て-form (って、んで、いて)', [
        {'words': [*GROUPS['g1-verbs'], 'turn-off-masu', 'sit-masu', 'stand-masu', 'help-masu',
                   'call-masu', 'hurry-masu', *GROUPS['g1-te'], 'read-te']},
        {'carrier': '入'},
        {'carrier': '出'},
    ], [
        understand('g1-listen', 'listen', [WAIT_MOMENT], [SIT_HERE], [STAND_UP]),
        understand('g1-read', 'read', [WRITE_NAME], [READ_BOOK], [CALL_TAXI]),
        understand('g1-turnoff', 'read', [TURN_OFF_TV], [HURRY_PLEASE], [SIT_HERE]),
        understand('g1-read-2', 'read', [SIT_HERE], [STAND_UP], [WAIT_MOMENT]),
        understand('g1-read-3', 'read', [STAND_UP], [SIT_HERE], [WAIT_MOMENT]),
        understand('g1-read-4', 'read', [HURRY_PLEASE], [WAIT_MOMENT], [SIT_HERE]),
        understand('g1-read-5', 'read', [CALL_TAXI], [WAIT_TAXI], [WAIT_MOMENT]),
        understand('g1-read-6', 'read', [WAIT_TAXI], [CALL_TAXI], [HURRY_PLEASE]),
        P.carrier('carrier-iri', 'way-in', ['way-in', 'way-out', 'station']),
        P.carrier('carrier-de', 'way-out', ['way-out', 'way-in', 'station']),
        P.write('wait-guided', 'te-kudasai', '{chotto}{wait-te}ください',
                'Bilang: “Tolong tunggu sebentar.”', 'Say: “Please wait a moment.”'),
        P.write('sit-guided', 'te-kudasai', '{here}に{sit-te}ください',
                'Bilang: “Silakan duduk di sini.”', 'Say: “Please sit here.”'),
        P.write('write-guided', 'te-kudasai', '{here}に{name}を{write-te}ください',
                'Bilang: “Tolong tulis namamu di sini.”', 'Say: “Please write your name here.”'),
        match('g1-verb-words', ['turn-off', 'sit-v', 'stand-v', 'help-v']),
        match('g1-verb2-words', ['call-v', 'hurry-v', 'turn-off-masu', 'sit-masu']),
        match('g1-masu-words', ['stand-masu', 'help-masu', 'call-masu', 'hurry-masu']),
        match('g1-te-words', ['wait-te', 'sit-te', 'write-te', 'call-te']),
        match('g1-te2-words', ['turn-off-te', 'stand-te', 'read-te', 'hurry-te']),
    ]),
    step('three', 'Di stasiun trem & minta bantuan', 'At the tram station & asking for help', [
        {'words': ['ticket-gate', 'info-desk', 'platform', *GROUPS['tram'],
                   'help-te', 'teach-te', 'onegaishimasu']},
    ], [
        understand('tram-listen', 'listen', [HELP_LUGGAGE], [TEACH_MAP], [PLEASE_REQ]),
        understand('tram-read', 'read', [TICKET_OFFICE_IS], [PARKING_IS], [TRAM_RIDE]),
        P.write('help-guided', 'te-kudasai', '[{chotto}]{help-te}ください',
                'Bilang: “Tolong bantu sebentar.”', 'Say: “Please help me a moment.”'),
        P.write('teach-guided', 'te-kudasai', '{transfer-n}を{teach-te}ください',
                'Bilang: “Tolong beri tahu cara transitnya.”', 'Say: “Please tell me the transfer.”'),
        match('station-words', GROUPS['station']),
        match('tram-words', GROUPS['tram']),
        match('assist-words', ['help-te', 'teach-te', 'onegaishimasu', 'hurry-te']),
    ]),
    step('four', 'Minta tolong di Stasiun Hiroshima', 'Asking for help at Hiroshima Station', [], [
        understand('mix-listen', 'listen', [SHOW_TICKET], [TEACH_MAP], [WAIT_MOMENT]),
        understand('mix-read', 'read', [ASK_INFO], [CALL_TAXI], [TAKE_BREAK]),
        P.write('call-transfer', 'te-kudasai', '{taxi}を{call-te}ください',
                'Bilang: “Tolong panggilkan taksi.”', 'Say: “Please call a taxi.”'),
        P.write('turnoff-transfer', 'te-kudasai', '{tv}を{turn-off-te}ください',
                'Bilang: “Tolong matikan TV-nya.”', 'Say: “Please turn off the TV.”'),
        P.write('show-transfer', 'te-kudasai', '{ticket}を{show-te}ください',
                'Bilang: “Tolong perlihatkan tiketnya.”', 'Say: “Please show your ticket.”'),
    ]),
    step('palm', 'Minta tolong dengan sopan', 'Make polite requests', [], [
        P.write('palm-open', 'te-kudasai', '{window}を{open-te}ください',
                'Bilang: “Tolong buka jendelanya.”', 'Say: “Please open the window.”'),
        P.write('palm-wait', 'te-form', '{chotto}{wait-te}ください',
                'Bilang: “Tolong tunggu sebentar.”', 'Say: “Please wait a moment.”'),
        P.write('palm-help', 'te-kudasai', '{chotto}{help-te}ください',
                'Bilang: “Tolong bantu sebentar.”', 'Say: “Please help me a moment.”'),
        understand('palm-listen', 'listen', [WRITE_NAME, SIT_HERE],
                   [SHOW_TICKET, OPEN_WINDOW], [WAIT_MOMENT, TAKE_BREAK]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-sit', 'te-kudasai', '{here}に{sit-te}ください',
                'Bilang: “Silakan duduk di sini.”', 'Say: “Please sit here.”'),
        P.write('review-teach', 'te-form', '{transfer-n}を{teach-te}ください',
                'Bilang: “Tolong beri tahu cara transitnya.”', 'Say: “Please tell me the transfer.”'),
        P.write('review-read', 'te-kudasai', '{this-n}{sentence-n}を{read-te}ください',
                'Bilang: “Tolong baca kalimat ini.”', 'Say: “Please read this sentence.”'),
        understand('review-listen', 'listen', [TURN_ON_TV, CLOSE_DOOR],
                   [TURN_OFF_TV, OPEN_WINDOW], [HELP_LUGGAGE, CALL_TAXI]),
        *(match(f'review-words-{name}', words) for name, words in {
            'station': GROUPS['station'],
            'tram': GROUPS['tram'],
            'g2-verbs': GROUPS['g2-verbs'],
            'g2-masu': ['open-tr-masu', 'close-tr-masu', 'turn-on-masu', 'show-masu'],
            'g2-te': ['open-te', 'close-te', 'turn-on-te', 'show-te'],
            'g3-te': ['watch-te', 'come-te', 'do-te', 'chotto'],
            'g1-verbs': ['turn-off', 'sit-v', 'stand-v', 'help-v'],
            'g1-verbs2': ['call-v', 'hurry-v', 'onegaishimasu', 'read-te'],
            'g1-masu1': ['turn-off-masu', 'sit-masu', 'stand-masu'],
            'g1-masu2': ['help-masu', 'call-masu', 'hurry-masu'],
            'g1-te1': ['turn-off-te', 'sit-te', 'stand-te', 'wait-te'],
            'g1-te2': ['write-te', 'call-te', 'hurry-te', 'help-te', 'teach-te'],
        }.items()),
    ]),
])
