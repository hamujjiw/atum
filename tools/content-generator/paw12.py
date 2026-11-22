import paw11  # noqa: F401  kata Paw 11 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('am', 'ごぜん', 'pagi (a.m.)', 'a.m.', '午前'),
    word('pm', 'ごご', 'siang, sore (p.m.)', 'p.m.', '午後'),
    word('mon', 'げつようび', 'Senin', 'Monday', '月曜日', '月曜'),
    word('tue', 'かようび', 'Selasa', 'Tuesday', '火曜日', '火曜'),
    word('wed', 'すいようび', 'Rabu', 'Wednesday', '水曜日', '水曜'),
    word('thu', 'もくようび', 'Kamis', 'Thursday', '木曜日', '木曜'),
    word('fri', 'きんようび', 'Jumat', 'Friday', '金曜日', '金曜'),
    word('sat', 'どようび', 'Sabtu', 'Saturday', '土曜日', '土曜'),
    word('sun', 'にちようび', 'Minggu', 'Sunday', '日曜日', '日曜'),
    word('hours-time', 'じかん', 'waktu, jam (lama)', 'time, hours', '時間'),
    word('now-t', 'いま', 'sekarang', 'now', '今'),
    word('begin-v', 'はじまる', 'mulai', 'to begin', '始まる'),
    word('end-v', 'おわる', 'selesai', 'to end', '終わる'),
    word('open-v', 'あく', 'buka', 'to open', '開く'),
    word('shut-v', 'しまる', 'tutup', 'to close', '閉まる'),
    form('begin-masu', 'はじまります', 'mulai (sopan)', 'begins (polite)', '始まります'),
    form('end-masu', 'おわります', 'selesai (sopan)', 'ends (polite)', '終わります'),
    form('open-masu', 'あきます', 'buka (sopan)', 'opens (polite)', '開きます'),
    form('shut-masu', 'しまります', 'tutup (sopan)', 'closes (polite)', '閉まります'),
    word('when-q', 'いつ', 'kapan', 'when'),
    word('two-days-ago', 'おととい', 'kemarin lusa', 'day before yesterday', '一昨日'),
    word('two-days-later', 'あさって', 'lusa', 'day after tomorrow', '明後日'),
    word('every-week', 'まいしゅう', 'setiap minggu', 'every week', '毎週'),
    word('every-month', 'まいつき', 'setiap bulan', 'every month', '毎月'),
    word('day-off', 'やすみ', 'libur', 'day off', '休み'),
    word('summer-break', 'なつやすみ', 'libur musim panas', 'summer break', '夏休み'),
]

P = Paw(12, text('Atur jadwal', 'Plan your schedule'), WORDS, [], {
    'kara': {'title': '～から～まで',
             'reason': text('Mulai pakai から, akhir pakai まで.', 'Start takes から, end takes まで.')},
    'goro': {'title': '～ごろ・～くらい',
             'reason': text('Jam pakai ごろ; lama pakai くらい.', 'A clock time takes ごろ; a length takes くらい.')},
    'itsu': {'title': 'いつですか',
             'reason': text('Tanya waktu dengan いつ.', 'Ask about time with いつ.')},
}, prev='paw-11')
L = P.line
CARRIERS = P.carriers
DAY_CARRIERS = [carrier('午', 'am', 'ご'), carrier('前', 'am', 'ぜん'), carrier('後', 'pm', 'ご'), carrier('曜', 'sun', 'よう')]
CARRIERS += [*DAY_CARRIERS, carrier('間', 'hours-time', 'かん')]

SHOP_HOURS = L('{shop}は{am}{ten}{hour-o}から{pm}{eight}{hour-o}までです',
               'Tokonya buka dari jam sepuluh pagi sampai jam delapan malam.',
               'The shop is open from 10 a.m. to 8 p.m.', 'kara')
MON_FRI = L('{mon}から{fri}まで{study-masu}', 'Saya belajar dari Senin sampai Jumat.',
            'I study from Monday to Friday.', 'kara')
TUE_THU = L('{tue}から{thu}まで{rest-masu}', 'Saya libur dari Selasa sampai Kamis.', 'I rest from Tuesday to Thursday.', 'kara')
SAT_SUN = L('{sat}から{sun}までです', 'Dari Sabtu sampai Minggu.', 'From Saturday to Sunday.', 'kara')
BREAK_AUG = L('{summer-break}は{eight}{month-o}からです', 'Libur musim panas mulai bulan Agustus.',
              'Summer break starts in August.', 'kara')

WAKE_GORO = L('{six}{hour-o}ごろ{wake-masu}', 'Saya bangun sekitar jam enam.', 'I get up around six.', 'goro')
STUDY_KURAI = L('{one}{hours-time}くらい{study-masu}', 'Saya belajar sekitar satu jam.', 'I study for about an hour.', 'goro')
REST_KURAI = L('{two}{hours-time}くらい{rest-masu}', 'Saya istirahat sekitar dua jam.', 'I rest for about two hours.', 'goro')
SHUT_GORO = L('{shop}は{pm}{eight}{hour-o}ごろ{shut-masu}', 'Tokonya tutup sekitar jam delapan malam.',
              'The shop closes around 8 p.m.', 'goro')
OPEN_GORO = L('{department}は{am}{ten}{hour-o}ごろ{open-masu}', 'Departemennya buka sekitar jam sepuluh pagi.',
              'The department store opens around 10 a.m.', 'goro')
END_GORO = L('{pm}{five}{hour-o}ごろ{end-masu}', 'Selesai sekitar jam lima sore.', 'It ends around 5 p.m.', 'goro')

ASK_DAY_OFF = L('{day-off}は{when-q}ですか', 'Liburnya kapan?', 'When is your day off?', 'itsu')
SAY_SUN = L('{sun}です', 'Hari Minggu.', "It's Sunday.", 'itsu')
SAY_LATER = L('{two-days-later}です', 'Lusa.', "It's the day after tomorrow.", 'itsu')
ASK_BEGIN = L('{when-q}{begin-masu}か', 'Kapan mulainya?', 'When does it start?', 'itsu')
SAY_NOW = L('{now-t}{begin-masu}', 'Mulai sekarang.', 'It starts now.', 'itsu')
ASK_BREAK = L('{summer-break}は{when-q}からですか', 'Libur musim panas mulai kapan?', 'When does summer break start?', 'itsu')

GROUPS = {
    'ampm': ['am', 'pm', 'now-t'],
    'week-a': ['mon', 'tue', 'wed', 'thu'],
    'week-b': ['fri', 'sat', 'sun'],
    'verbs': ['begin-v', 'end-v', 'open-v', 'shut-v'],
    'polite': ['begin-masu', 'end-masu', 'open-masu', 'shut-masu'],
    'span': ['hours-time', 'now-t', 'every-week'],
    'days': ['when-q', 'two-days-ago', 'two-days-later'],
    'every': ['every-week', 'every-month', 'day-off', 'summer-break'],
}
DAY = ['am', 'pm', 'sun']

PAW12 = P.build([
    step('one', 'Dari jam berapa?', 'From what time?', [
        {'words': ['am', 'pm', *GROUPS['week-a'], *GROUPS['week-b']]},
        P.pattern('kara', 'Mulai + から, akhir + まで.', 'Start + から, end + まで.', SAT_SUN, BREAK_AUG),
        *({'carrier': c['char']} for c in DAY_CARRIERS),
    ], [
        understand('kara-listen', 'listen', [TUE_THU], [MON_FRI], [SAT_SUN]),
        understand('kara-read', 'read', [SHOP_HOURS], [TUE_THU], [MON_FRI]),
        P.carrier('carrier-go', 'am', DAY),
        P.carrier('carrier-zen', 'am', DAY),
        P.carrier('carrier-gogo', 'pm', DAY),
        P.carrier('carrier-you', 'sun', DAY),
        P.write('kara-guided', 'kara', '[{self}は]{mon}から{fri}まで{study-masu}', 'Bilang kamu belajar dari Senin sampai Jumat.',
                'Say you study from Monday to Friday.'),
        match('ampm-words', ['am', 'pm', 'sun']),
        match('week-a-words', GROUPS['week-a']),
        match('week-b-words', GROUPS['week-b']),
    ]),
    step('two', 'Sekitar', 'About', [
        {'words': ['hours-time', 'now-t', *GROUPS['verbs'], *GROUPS['polite']]},
        P.pattern('goro', 'Jam + ごろ, lama + くらい.', 'Clock time + ごろ, length + くらい.', WAKE_GORO, STUDY_KURAI),
        {'carrier': '間'},
    ], [
        understand('goro-listen', 'listen', [SHUT_GORO], [OPEN_GORO], [END_GORO]),
        understand('goro-read', 'read', [REST_KURAI], [STUDY_KURAI], [WAKE_GORO]),
        P.carrier('carrier-kan', 'hours-time', ['hours-time', 'now-t', 'am']),
        P.write('goro-guided', 'goro', '[{self}は]{six}{hour-o}ごろ{wake-masu}', 'Bilang kamu bangun sekitar jam enam.',
                'Say you get up around six.'),
        match('ampm-now-words', GROUPS['ampm']),
        match('length-words', ['hours-time', 'now-t', 'pm']),
        match('verb-words', GROUPS['verbs']),
        match('polite-words', GROUPS['polite']),
    ]),
    step('three', 'Kapan?', 'When?', [
        {'words': [*GROUPS['days'], 'every-week', 'every-month', 'day-off', 'summer-break']},
        P.pattern('itsu', 'いつ untuk tanya waktu.', 'いつ asks when.', ASK_DAY_OFF, SAY_SUN),
    ], [
        understand('itsu-listen', 'listen', [ASK_BEGIN, SAY_NOW], [ASK_DAY_OFF, SAY_NOW], [ASK_BEGIN, SAY_SUN]),
        understand('itsu-read', 'read', [ASK_BREAK], [ASK_DAY_OFF], [BREAK_AUG]),
        P.write('itsu-guided', 'itsu', '{day-off}は{when-q}ですか', 'Tanya liburnya kapan.', 'Ask when the day off is.'),
        match('day-words', GROUPS['days']),
        match('every-words', GROUPS['every']),
    ]),
    step('four', 'Jadwal toko', 'Shop hours', [], [
        understand('mix-read', 'read', [SHOP_HOURS], [SHUT_GORO], [OPEN_GORO]),
        understand('mix-listen', 'listen', [ASK_BREAK, BREAK_AUG], [ASK_DAY_OFF, SAY_LATER], [ASK_BEGIN, SAY_NOW]),
        P.write('kara-transfer', 'kara', '{sat}から{sun}までです', 'Bilang dari Sabtu sampai Minggu.',
                'Say from Saturday to Sunday.'),
        P.write('kurai-transfer', 'goro', ['[{self}は]{two}{hours-time}くらい{rest-masu}', '[{self}は]{two}{hours-time}ぐらい{rest-masu}'],
                'Bilang kamu istirahat sekitar dua jam.', 'Say you rest for about two hours.'),
        P.write('itsu-transfer', 'itsu', '{when-q}{begin-masu}か', 'Tanya kapan mulainya.', 'Ask when it starts.'),
    ]),
    step('palm', 'Atur jadwal', 'Plan your schedule', [], [
        P.write('palm-kara', 'kara', '[{self}は]{tue}から{thu}まで{rest-masu}', 'Bilang kamu libur dari Selasa sampai Kamis.',
                'Say you rest from Tuesday to Thursday.'),
        P.write('palm-goro', 'goro', ['[{self}は]{one}{hours-time}くらい{study-masu}', '[{self}は]{one}{hours-time}ぐらい{study-masu}'],
                'Bilang kamu belajar sekitar satu jam.', 'Say you study for about an hour.'),
        P.write('palm-itsu', 'itsu', '{summer-break}は{when-q}からですか', 'Tanya libur musim panas mulai kapan.',
                'Ask when summer break starts.'),
        understand('palm-listen', 'listen', [ASK_DAY_OFF, SAY_SUN], [ASK_DAY_OFF, SAY_LATER], [ASK_BREAK, SAY_SUN]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-kara', 'kara', '[{self}は]{mon}から{fri}まで{study-masu}', 'Bilang kamu belajar dari Senin sampai Jumat.',
                'Say you study from Monday to Friday.'),
        P.write('review-goro', 'goro', '[{self}は]{six}{hour-o}ごろ{wake-masu}', 'Bilang kamu bangun sekitar jam enam.',
                'Say you get up around six.'),
        P.write('review-itsu', 'itsu', '{day-off}は{when-q}ですか', 'Tanya liburnya kapan.', 'Ask when the day off is.'),
        understand('review-listen', 'listen', [ASK_BEGIN, SAY_NOW], [ASK_BEGIN, SAY_SUN], [ASK_DAY_OFF, SAY_NOW]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
