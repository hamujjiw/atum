import paw32  # noqa: F401  kata Paw 32 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('put-in-v', 'いれる', 'memasukkan', 'to put in, to insert', '入れる'),
    word('come-out-v', 'でる', 'keluar, muncul', 'to come out, to leave', '出る'),
    word('turn-dial', 'まわす', 'memutar', 'to turn, to twist', '回す'),
    word('sound-n', 'おと', 'suara, bunyi', 'sound', '音'),
    word('change-money', 'おつり', 'uang kembalian', 'change (money)', 'お釣り'),
    word('crosswalk', 'おうだんほどう', 'penyeberangan jalan', 'crosswalk', '横断歩道'),
    word('bridge-n', 'はし', 'jembatan', 'bridge', '橋'),
    word('park-lot-v', 'とまる', 'berhenti', 'to stop (intransitive)', '止まる'),
    word('move-v', 'うごく', 'bergerak, beroperasi', 'to move, to operate', '動く'),
    word('trouble-v', 'こまる', 'kesulitan, bingung', 'to be troubled', '困る'),
    word('broken-n', 'こしょう', 'rusak (mesin)', 'breakdown, out of order', '故障'),
    word('how-to-do', 'どうやって', 'bagaimana caranya', 'how, in what way'),
    word('free-na', 'ひまな', 'senggang (sebelum とき)', 'free (before とき)', '暇な'),
    word('lonely-a', 'さびしい', 'kesepian, sedih', 'lonely', '寂しい'),
    form('come-out-masu', 'でます', 'keluar (sopan)', 'comes out (polite)', '出ます'),
    form('stop-masu-intr', 'とまります', 'berhenti (sopan)', 'stops (polite)', '止まります'),
    form('move-masu', 'うごきます', 'bergerak (sopan)', 'moves (polite)', '動きます'),
    form('trouble-masu', 'こまります', 'kesulitan (sopan)', 'be troubled (polite)', '困ります'),
    form('turn-dial-masu', 'まわします', 'memutar (sopan)', 'turns (polite)', '回します'),
    form('put-in-masu', 'いれます', 'memasukkan (sopan)', 'puts in (polite)', '入れます'),
    form('turn-right-v', 'まがる', 'belok (bentuk kamus)', 'to turn (dictionary form)', '曲がる'),
]

P = Paw(33, text('Ceritakan waktu kejadian dan sebab-akibat mesin/jalan', 'Talk about when things happen and natural results'), WORDS, [], {
    'toki-clause': {'title': 'V(kamus/た)・いA・なAな・Nの + とき',
                    'reason': text('Untuk menyatakan "ketika / saat ...": Vkamus/Vた + とき, いA + とき, なAな + とき, atau Nの + とき.',
                                   'To say "when ...": V-dict/Vた + とき, い-adj + とき, な-adjな + とき, or Nの + とき.')},
    'to-cond': {'title': 'V(kamus)と、〜',
                'reason': text('Untuk akibat otomatis pada mesin, petunjuk jalan, atau kebiasaan: Vkamus + と、hasilnya selalu terjadi.',
                               'For automatic results on machines, directions, or habits: V-dict + と always leads to the result.')},
    'douyatte': {'title': 'どうやってVますか',
                 'reason': text('Untuk menanyakan cara mengoperasikan mesin atau rute menuju tempat: どうやって + Vますか.',
                                'To ask how to operate a machine or get somewhere: どうやって + Vますか.')},
}, prev='paw-32')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    {**carrier('外', 'outside', 'そと'),
     'example': {'jp': '外', 'kana': 'そと', 'meaning': text('luar', 'outside')}},
]

TOKI_CHILD = L('{child}の{toki}、{outside}でよく{play-v}', 'Waktu kecil, sering bermain di luar.',
               'When I was a child, I often played outside.', 'toki-clause')
TOKI_FREE = L('{free-na}{toki}、{music}を{listen-v}', 'Saat senggang, mendengarkan musik.',
              'When free, listen to music.', 'toki-clause')
TOKI_LONELY = L('{lonely-a}{toki}、{family}に{phone-n}をします', 'Saat kesepian, saya menelepon keluarga.',
                'When I am lonely, I call my family.', 'toki-clause')
TOKI_RAIN = L('{rain}の{toki}、{outside}へ{go-nai}です', 'Saat hujan, tidak pergi ke luar.',
              'When it rains, do not go outside.', 'toki-clause')
TOKI_GO_OUT = L('{house}を{come-out-v}{toki}、{window}を{close-tr-masu}', 'Saat keluar rumah, saya menutup jendela.',
                'When leaving home, I close the window.', 'toki-clause')
TOKI_TROUBLE = L('{trouble-v}{toki}、{teacher}に{listen-v}', 'Saat kesulitan, bertanya kepada guru.',
                 'When in trouble, ask the teacher.', 'toki-clause')
TOKI_CROSS = L('{crosswalk}を{cross-v}{toki}、{right}と{left}を{watch-masu}',
               'Saat menyeberang di penyeberangan jalan, saya melihat kanan dan kiri.',
               'When crossing at a crosswalk, I look right and left.', 'toki-clause')
TOKI_RETURN = L('{house}へ{return-v}{toki}、{supermarket}へ{go-masu}', 'Saat pulang ke rumah, saya mampir ke supermarket.',
                'On my way home, I go to the supermarket.', 'toki-clause')

TO_BUTTON = L('{this-n}{button-n}を{push-v}と、{ticket}が{come-out-masu}',
              'Kalau menekan tombol ini, tiketnya keluar.',
              'When you press this button, the ticket comes out.', 'to-cond')
TO_MONEY = L('{money}を{put-in-v}と、{change-money}が{come-out-masu}',
             'Kalau memasukkan uang, uang kembalian keluar.',
             'When you put in money, change comes out.', 'to-cond')
TO_DIAL = L('{here}を{right}へ{turn-dial}と、{sound-n}が{big}くなります',
            'Kalau memutar ini ke kanan, suaranya menjadi besar.',
            'When you turn this to the right, the sound gets louder.', 'to-cond')
TO_STRAIGHT = L('{straight}{go-v}と、{bridge-n}が{aru-masu}', 'Kalau jalan lurus, ada jembatan.',
                'If you go straight, there is a bridge.', 'to-cond')
TO_RIGHT = L('{traffic-light}を{right}へ{turn-right-v}と、{bank}が{aru-masu}',
             'Kalau belok kanan di lampu lalu lintas, ada bank.',
             'Turn right at the traffic light and you will find the bank.', 'to-cond')
TO_STOP = L('{red-a}{button-n}を{push-v}と、{machine-n}が{stop-masu-intr}',
            'Kalau menekan tombol merah, mesinnya berhenti.',
            'When you press the red button, the machine stops.', 'to-cond')
TO_MOVE = L('{blue-a}{button-n}を{push-v}と、{machine-n}が{move-masu}',
            'Kalau menekan tombol biru, mesinnya bergerak.',
            'When you press the blue button, the machine operates.', 'to-cond')
TO_BROKEN = L('{machine-n}が{broken-n}の{toki}、{trouble-masu}', 'Saat mesin rusak, kita kesulitan.',
              'When a machine is out of order, it is troublesome.', 'to-cond')

ASK_HOW_TICKET = L('{ticket}は{how-to-do}{buy-masu}か', 'Tiketnya dibeli dengan cara bagaimana?',
                   'How do you buy a ticket?', 'douyatte')
ANS_HOW_TICKET = L('{money}を{put-in-masu}。そして{button-n}を{push-masu}',
                   'Masukkan uang. Lalu tekan tombolnya.',
                   'Put in money. Then press the button.', 'douyatte')
ASK_HOW_STATION = L('{station}まで{how-to-do}{go-masu}か', 'Ke stasiun pergi dengan cara bagaimana?',
                    'How do you get to the station?', 'douyatte')
ANS_HOW_STATION = L('{bridge-n}を{cross-te}、{left}へ{turn-te}ください',
                    'Seberangi jembatan, lalu belok kiri.',
                    'Cross the bridge, then turn left.', 'douyatte')
HOW_TURN_DIAL = L('{this-n}{machine-n}は{right}へ{turn-dial-masu}', 'Mesin ini diputar ke kanan.',
                  'You turn this machine to the right.', 'douyatte')

GROUPS = {
    'machine-v': ['put-in-v', 'come-out-v', 'turn-dial', 'sound-n', 'change-money'],
    'street-n': ['crosswalk', 'bridge-n', 'park-lot-v', 'move-v', 'turn-right-v'],
    'state-n': ['trouble-v', 'broken-n', 'how-to-do', 'free-na', 'lonely-a'],
    'masu-c1': ['come-out-masu', 'stop-masu-intr', 'move-masu'],
    'masu-c2': ['trouble-masu', 'turn-dial-masu', 'put-in-masu'],
}

PAW33 = P.build([
    step('one', 'Menyatakan waktu kejadian (〜とき)', 'Expressing when things happen (〜とき)', [
        {'words': [*GROUPS['state-n'], 'crosswalk', 'bridge-n', 'come-out-v']},
        P.pattern('toki-clause', 'Pakai とき untuk "ketika/saat ...": Nのとき, いAとき, なAなとき, Vkamus/Vたとき.',
                  'Use とき for "when ...": Nのとき, い-adjとき, な-adjなとき, V-dict/Vたとき.',
                  TOKI_LONELY, TOKI_RAIN),
        {'carrier': '外'},
    ], [
        understand('tk-listen', 'listen', [TOKI_LONELY], [TOKI_RAIN], [TOKI_GO_OUT]),
        understand('tk-read', 'read', [TOKI_CHILD], [TOKI_FREE], [TOKI_TROUBLE]),
        understand('tk-more', 'read', [TOKI_CROSS], [TOKI_RETURN], [TOKI_LONELY]),
        P.carrier('carrier-soto', 'outside', ['outside', 'inside', 'front']),
        P.write('tk-lonely-guided', 'toki-clause', '{lonely-a}{toki}{family}に{phone-n}をします',
                'Bilang saat kesepian, kamu menelepon keluarga.', 'Say when you are lonely, you call your family.'),
        P.write('tk-rain-guided', 'toki-clause', '{rain}の{toki}{outside}へ{go-nai}です',
                'Bilang saat hujan, tidak pergi ke luar.', 'Say when it rains, you do not go outside.'),
        match('state-n-words', GROUPS['state-n']),
    ]),
    step('two', 'Akibat otomatis pada mesin dan rute (Vと)', 'Automatic results on machines and routes (Vと)', [
        {'words': ['put-in-v', 'turn-dial', 'sound-n', 'change-money', 'park-lot-v', 'move-v', 'turn-right-v', *GROUPS['masu-c1']]},
        P.pattern('to-cond', 'Vkamus + と menyatakan hasil yang pasti terjadi saat tombol ditekan atau jalan diikuti.',
                  'V-dict + と expresses an automatic result when pressing a button or following directions.',
                  TO_BUTTON, TO_RIGHT),
    ], [
        understand('to-listen', 'listen', [TO_BUTTON], [TO_MONEY], [TO_RIGHT]),
        understand('to-read', 'read', [TO_STRAIGHT], [TO_STOP], [TO_MOVE]),
        understand('to-more', 'read', [TO_DIAL], [TO_MONEY], [TO_BUTTON]),
        P.write('to-button-guided', 'to-cond', '{this-n}{button-n}を{push-v}と{ticket}が{come-out-masu}',
                'Bilang kalau menekan tombol ini, tiketnya keluar.', 'Say when you press this button, the ticket comes out.'),
        P.write('to-right-guided', 'to-cond', '{traffic-light}を{right}へ{turn-right-v}と{bank}が{aru-masu}',
                'Bilang kalau belok kanan di lampu lalu lintas, ada bank.',
                'Say if you turn right at the traffic light, there is a bank.'),
        match('machine-v-words', GROUPS['machine-v']),
        match('street-n-words', GROUPS['street-n']),
    ]),
    step('three', 'Menanyakan cara (どうやって)', 'Asking how to do it (どうやって)', [
        {'words': GROUPS['masu-c2']},
        P.pattern('douyatte', 'Pakai どうやって + Vますか untuk menanyakan cara memakai mesin atau rute perjalanan.',
                  'Use どうやって + Vますか to ask how to use a machine or how to reach a place.',
                  ASK_HOW_TICKET, ASK_HOW_STATION),
    ], [
        understand('dy-listen', 'listen', [ASK_HOW_TICKET, ANS_HOW_TICKET], [ASK_HOW_STATION, ANS_HOW_STATION], [HOW_TURN_DIAL]),
        understand('dy-read', 'read', [ASK_HOW_STATION, ANS_HOW_STATION], [ASK_HOW_TICKET, ANS_HOW_TICKET], [TO_BROKEN]),
        P.write('dy-ticket-guided', 'douyatte', '{ticket}は{how-to-do}{buy-masu}か',
                'Tanya bagaimana cara membeli tiket.', 'Ask how to buy a ticket.'),
        P.write('dy-station-guided', 'douyatte', '{station}まで{how-to-do}{go-masu}か',
                'Tanya bagaimana cara pergi ke stasiun.', 'Ask how to get to the station.'),
        match('masu-c1-words', GROUPS['masu-c1']),
        match('masu-c2-words', GROUPS['masu-c2']),
    ]),
    step('four', 'Memandu teman di mesin tiket trem Hiroshima', 'Guiding a friend at the Hiroshima tram ticket machine', [], [
        understand('mix-listen', 'listen', [ASK_HOW_TICKET, ANS_HOW_TICKET], [TO_MONEY], [TO_STOP]),
        understand('mix-read', 'read', [TO_STRAIGHT], [TOKI_CROSS], [TO_BROKEN]),
        P.write('tk-transfer', 'toki-clause', '{house}を{come-out-v}{toki}{window}を{close-tr-masu}',
                'Bilang saat keluar rumah, kamu menutup jendela.', 'Say when leaving home, you close the window.'),
        P.write('to-transfer', 'to-cond', '{money}を{put-in-v}と{change-money}が{come-out-masu}',
                'Bilang kalau memasukkan uang, uang kembalian keluar.', 'Say when you put in money, change comes out.'),
        P.write('dy-transfer', 'douyatte', '{money}を{put-in-masu}',
                'Bilang: masukkan uang.', 'Say: put in money.'),
    ]),
    step('palm', 'Ceritakan waktu kejadian dan sebab-akibat', 'Talk about when things happen and natural results', [], [
        P.write('palm-tk', 'toki-clause', '{house}へ{return-v}{toki}{supermarket}へ{go-masu}',
                'Bilang saat pulang ke rumah, kamu pergi ke supermarket.', 'Say on your way home, you go to the supermarket.'),
        P.write('palm-to', 'to-cond', '{straight}{go-v}と{bridge-n}が{aru-masu}',
                'Bilang kalau jalan lurus, ada jembatan.', 'Say if you go straight, there is a bridge.'),
        P.write('palm-dy', 'douyatte', '{this-n}{machine-n}は{right}へ{turn-dial-masu}',
                'Bilang mesin ini diputar ke kanan.', 'Say you turn this machine to the right.'),
        understand('palm-listen', 'listen', [ASK_HOW_STATION, ANS_HOW_STATION], [ASK_HOW_TICKET, ANS_HOW_TICKET], [TO_MOVE]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-tk', 'toki-clause', '{lonely-a}{toki}{family}に{phone-n}をします',
                'Bilang saat kesepian, kamu menelepon keluarga.', 'Say when you are lonely, you call your family.'),
        P.write('review-to', 'to-cond', '{this-n}{button-n}を{push-v}と{ticket}が{come-out-masu}',
                'Bilang kalau menekan tombol ini, tiketnya keluar.', 'Say when you press this button, the ticket comes out.'),
        P.write('review-dy', 'douyatte', '{ticket}は{how-to-do}{buy-masu}か',
                'Tanya bagaimana cara membeli tiket.', 'Ask how to buy a ticket.'),
        understand('review-listen', 'listen', [ASK_HOW_TICKET, ANS_HOW_TICKET], [ASK_HOW_STATION, ANS_HOW_STATION], [TO_DIAL]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
