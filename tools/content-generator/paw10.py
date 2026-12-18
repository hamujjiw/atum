import paw09  # noqa: F401  kata Paw 09 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word

def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


WORDS = [
    word('hour-o', 'じ', 'jam (pukul)', "o'clock", '時'),
    word('minute', 'ふん', 'menit', 'minute', '分'),
    form('ichiji', 'いちじ', 'jam satu', "one o'clock", '一時', '1時'),
    form('ippun', 'いっぷん', 'satu menit', 'one minute', '一分', '1分'),
    form('ichijihan', 'いちじはん', 'jam setengah dua', 'half past one', '一時半', '1時半'),
    form('nanji', 'なんじ', 'jam berapa', 'what time', '何時'),
    form('gofun', 'ごふん', 'lima menit', 'five minutes', '五分', '5分'),
    word('clock', 'とけい', 'jam dinding', 'clock', '時計'),
    word('today', 'きょう', 'hari ini', 'today', '今日'),
    word('tomorrow', 'あした', 'besok', 'tomorrow', '明日'),
    word('yesterday', 'きのう', 'kemarin', 'yesterday', '昨日'),
    word('tonight', 'こんばん', 'malam ini', 'tonight', '今晩'),
    word('one-day', 'いちにち', 'satu hari', 'one day', '一日'),
    word('half-part', 'はんぶん', 'separuh', 'half (a part)', '半分'),
    word('day-o', 'にち', 'tanggal', 'day (date)', '日'),
    word('month-o', 'がつ', 'bulan ke-', 'month (name)', '月'),
    word('year-o', 'ねん', 'tahun', 'year', '年'),
    form('ichigatsu', 'いちがつ', 'Januari', 'January', '一月', '1月'),
    form('nangatsu', 'なんがつ', 'bulan apa', 'which month', '何月'),
    form('ichinen', 'いちねん', 'satu tahun', 'one year', '一年', '1年'),
    word('this-week', 'こんしゅう', 'minggu ini', 'this week', '今週'),
    word('next-week', 'らいしゅう', 'minggu depan', 'next week', '来週'),
    word('last-week', 'せんしゅう', 'minggu lalu', 'last week', '先週'),
    word('this-month', 'こんげつ', 'bulan ini', 'this month', '今月'),
    word('next-month', 'らいげつ', 'bulan depan', 'next month', '来月'),
    word('last-month', 'せんげつ', 'bulan lalu', 'last month', '先月'),
    word('this-year', 'ことし', 'tahun ini', 'this year', '今年'),
    word('next-year', 'らいねん', 'tahun depan', 'next year', '来年'),
    word('last-year', 'きょねん', 'tahun lalu', 'last year', '去年'),
    word('birthday', 'たんじょうび', 'ulang tahun', 'birthday', '誕生日'),
    word('age-o', 'さい', 'tahun (umur)', 'years old', '歳', '才'),
    word('twenty-age', 'はたち', 'umur 20', 'twenty years old', '二十歳', '20歳', '二十才', '20才'),
    form('nansai', 'なんさい', 'umur berapa', 'how old', '何歳', '何才'),
]

P = Paw(10, text('Baca hari dan jam', 'Read days and times'), WORDS, [], {
    'ji': {'title': '～時・～分',
           'reason': text('Angka + じ untuk jam, + ふん untuk menit.', 'Number + じ for the hour, + ふん for minutes.')},
    'when': {'title': '～時にVます',
             'reason': text('Jam pakai に; あした dan こんばん tanpa に.', 'Clock times take に; あした and こんばん take none.')},
    'date': {'title': '～月',
             'reason': text('Angka + がつ untuk nama bulan.', 'Number + がつ names the month.')},
    'age': {'title': '～歳',
            'reason': text('Angka + さい untuk umur.', 'Number + さい for age.')},
}, prev='paw-09')
L = P.line
CARRIERS = P.carriers


TIME_CARRIERS = [carrier('時', 'ichiji', 'じ'), carrier('分', 'ippun', 'ぷん'), carrier('半', 'ichijihan', 'はん')]
DATE_CARRIERS = [carrier('日', 'one-day', 'にち'), carrier('月', 'ichigatsu', 'がつ'), carrier('年', 'ichinen', 'ねん')]
CARRIERS += [*TIME_CARRIERS, *DATE_CARRIERS]

ASK_TIME = L('{nanji}ですか', 'Jam berapa?', 'What time is it?', 'ji')
IT_ONE = L('{ichiji}です', 'Jam satu.', "It's one o'clock.", 'ji')
IT_THREE_HALF = L('{three}{hour-o}{half}です', 'Jam setengah empat.', "It's half past three.", 'ji')
IT_TEN_FIVE = L('{ten}{hour-o}{gofun}です', 'Jam sepuluh lewat lima.', "It's five past ten.", 'ji')
IT_TWO = L('{two}{hour-o}です', 'Jam dua.', "It's two o'clock.", 'ji')
IT_SIX_HALF = L('{six}{hour-o}{half}です', 'Jam setengah tujuh.', "It's half past six.", 'ji')
IT_FIVE = L('{five}{hour-o}です', 'Jam lima.', "It's five o'clock.", 'ji')
IT_EIGHT_HALF = L('{eight}{hour-o}{half}です', 'Jam setengah sembilan.', "It's half past eight.", 'ji')

EAT_SIX = L('{six}{hour-o}に{eat-masu}', 'Saya makan jam enam.', 'I eat at six.', 'when')
DINNER_EIGHT = L('{eight}{hour-o}に{dinner}を{eat-masu}', 'Saya makan malam jam delapan.', 'I have dinner at eight.', 'when')
TOMORROW_CURRY = L('{tomorrow}{curry}を{eat-masu}', 'Besok saya makan kari.', "I'll eat curry tomorrow.", None)
TONIGHT_RAMEN = L('{tonight}{ramen}を{eat-masu}', 'Malam ini saya makan ramen.', "I'll eat ramen tonight.", None)
TODAY_COFFEE = L('{today}{coffee}を{drink-masu}', 'Hari ini saya minum kopi.', "I'll drink coffee today.", None)
ASK_WHEN = L('{nanji}に{eat-masu}か', 'Jam berapa kamu makan?', 'What time do you eat?', 'when')
BREAKFAST_SIX = L('{six}{hour-o}に{breakfast}を{eat-masu}', 'Saya sarapan jam enam.', 'I eat breakfast at six.', 'when')

BDAY_MARCH = L('{birthday}は{three}{month-o}です', 'Ulang tahun saya bulan Maret.', 'My birthday is in March.', 'date')
BDAY_MAY = L('{birthday}は{five}{month-o}です', 'Ulang tahun saya bulan Mei.', 'My birthday is in May.', 'date')
BDAY_OCT = L('{birthday}は{ten}{month-o}です', 'Ulang tahun saya bulan Oktober.', 'My birthday is in October.', 'date')
ASK_BDAY = L('{birthday}は{nangatsu}ですか', 'Ulang tahunmu bulan apa?', 'Which month is your birthday?', 'date')
SAY_JUNE = L('{six}{month-o}です', 'Bulan Juni.', "It's in June.", 'date')
SAY_FEB = L('{two}{month-o}です', 'Bulan Februari.', "It's in February.", 'date')
SAY_OCT = L('{ten}{month-o}です', 'Bulan Oktober.', "It's in October.", 'date')

ASK_AGE = L('{nansai}ですか', 'Umurnya berapa?', 'How old are you?', 'age')
SELF_TWENTY = L('{self}は{twenty-age}です', 'Umur saya dua puluh tahun.', "I'm twenty.", 'age')
CHILD_FIVE = L('{child}は{five}{age-o}です', 'Anak itu umur lima tahun.', 'The child is five.', 'age')
SISTER_THREE = L('{younger-sister}は{three}{age-o}です', 'Adik perempuan saya umur tiga tahun.', 'My little sister is three.', 'age')
SAY_TWENTY = L('{twenty-age}です', 'Dua puluh tahun.', "I'm twenty.", 'age')
SAY_SIX = L('{six}{age-o}です', 'Enam tahun.', "I'm six.", 'age')
BROTHER_SIX = L('{younger-brother}は{six}{age-o}です', 'Adik laki-laki saya umur enam tahun.', 'My little brother is six.', 'age')
CHILD_THREE = L('{child}は{three}{age-o}です', 'Anak itu umur tiga tahun.', 'The child is three.', 'age')

GROUPS = {
    'time': ['hour-o', 'minute', 'clock'],
    'one-time': ['ichiji', 'ippun', 'ichijihan'],
    'ask-time': ['nanji', 'gofun', 'ichiji'],
    'days': ['today', 'tomorrow', 'yesterday', 'tonight'],
    'span': ['one-day', 'half-part', 'today'],
    'dates': ['day-o', 'month-o', 'year-o', 'birthday'],
    'one-date': ['one-day', 'ichigatsu', 'ichinen'],
    'ask-date': ['nangatsu', 'ichigatsu', 'birthday'],
    'weeks': ['this-week', 'next-week', 'last-week'],
    'months': ['this-month', 'next-month', 'last-month'],
    'years': ['this-year', 'next-year', 'last-year'],
    'age': ['age-o', 'twenty-age', 'nansai'],
}
TIME = GROUPS['one-time']
DATE = GROUPS['one-date']

PAW10 = P.build([
    step('one', 'Jam berapa?', 'What time is it?', [
        {'words': [*GROUPS['time'], *GROUPS['one-time'], 'nanji', 'gofun']},
        P.pattern('ji', 'Angka + じ, lalu ふん atau はん.', 'Number + じ, then ふん or はん.', ASK_TIME, IT_ONE),
        *({'carrier': c['char']} for c in TIME_CARRIERS),
    ], [
        understand('ji-listen', 'listen', [IT_TEN_FIVE], [IT_THREE_HALF], [IT_TWO]),
        understand('ji-read', 'read', [IT_SIX_HALF], [IT_THREE_HALF], [IT_ONE]),
        understand('ji-read-2', 'read', [IT_TWO, IT_THREE_HALF], [IT_TWO, IT_EIGHT_HALF], [IT_FIVE, IT_THREE_HALF]),
        understand('ji-read-3', 'read', [IT_FIVE, IT_EIGHT_HALF], [IT_FIVE, IT_SIX_HALF], [IT_ONE, IT_EIGHT_HALF]),
        P.carrier('carrier-hour', 'ichiji', TIME),
        P.carrier('carrier-minute', 'ippun', TIME),
        P.carrier('carrier-half', 'ichijihan', TIME),
        P.write('ji-guided', 'ji', '{three}{hour-o}{half}です', 'Bilang: “Sekarang jam setengah empat.”',
                "Say: “It's half past three.”"),
        match('time-words', GROUPS['time']),
        match('one-time-words', GROUPS['one-time']),
        match('ask-time-words', GROUPS['ask-time']),
    ]),
    step('two', 'Kapan?', 'When?', [
        {'words': [*GROUPS['days'], 'one-day', 'half-part']},
        P.pattern('when', 'Jam + に; あした tanpa に.', 'Clock time + に; あした takes none.', EAT_SIX, TOMORROW_CURRY),
    ], [
        understand('when-listen', 'listen', [DINNER_EIGHT], [EAT_SIX], [TONIGHT_RAMEN]),
        understand('when-read', 'read', [TODAY_COFFEE], [TONIGHT_RAMEN], [TOMORROW_CURRY]),
        understand('when-read-2', 'read', [TONIGHT_RAMEN, BREAKFAST_SIX],
                   [TONIGHT_RAMEN, DINNER_EIGHT], [TOMORROW_CURRY, BREAKFAST_SIX]),
        P.write('when-guided', 'when', '[{self}は]{six}{hour-o}に{eat-masu}', 'Bilang: “Saya makan jam enam.”',
                'Say: “I eat at six.”'),
        match('day-words', GROUPS['days']),
        match('span-words', GROUPS['span']),
    ]),
    step('three', 'Bulan dan tahun', 'Months and years', [
        {'words': [*GROUPS['dates'], 'ichigatsu', 'nangatsu', 'ichinen', *GROUPS['weeks'], *GROUPS['months'], *GROUPS['years']]},
        P.pattern('date', 'Angka + がつ untuk nama bulan.', 'Number + がつ names the month.', BDAY_MARCH, ASK_BDAY),
        *({'carrier': c['char']} for c in DATE_CARRIERS),
    ], [
        understand('date-listen', 'listen', [ASK_BDAY, SAY_JUNE], [ASK_BDAY, SAY_FEB], [ASK_TIME, SAY_JUNE]),
        understand('date-read', 'read', [BDAY_OCT], [BDAY_MAY], [BDAY_MARCH]),
        understand('date-read-2', 'read', [BDAY_MAY, SAY_FEB], [BDAY_MAY, SAY_OCT], [BDAY_MARCH, SAY_FEB]),
        P.carrier('carrier-day', 'one-day', DATE),
        P.carrier('carrier-month', 'ichigatsu', DATE),
        P.carrier('carrier-year', 'ichinen', DATE),
        P.write('date-guided', 'date', '[{birthday}は]{five}{month-o}です', 'Bilang: “Ulang tahun saya bulan Mei.”',
                'Say: “My birthday is in May.”'),
        match('date-words', GROUPS['dates']),
        match('one-date-words', GROUPS['one-date']),
        match('ask-date-words', GROUPS['ask-date']),
        match('week-words', GROUPS['weeks']),
        match('month-words', GROUPS['months']),
        match('year-words', GROUPS['years']),
    ]),
    step('four', 'Umur', 'Age', [
        {'words': ['age-o', 'twenty-age', 'nansai']},
        P.pattern('age', 'Angka + さい untuk umur.', 'Number + さい for age.', ASK_AGE, SELF_TWENTY),
    ], [
        understand('age-listen', 'listen', [ASK_AGE, SAY_SIX], [ASK_AGE, SAY_TWENTY], [ASK_TIME, SAY_SIX]),
        understand('age-read', 'read', [CHILD_FIVE], [SISTER_THREE], [SELF_TWENTY]),
        understand('age-read-2', 'read', [SISTER_THREE, BROTHER_SIX],
                   [SISTER_THREE, CHILD_FIVE], [CHILD_THREE, BROTHER_SIX]),
        P.write('age-guided', 'age', '[{child}は]{five}{age-o}です', 'Bilang: “Anak itu umur lima tahun.”',
                'Say: “The child is five.”'),
        P.write('when-transfer', 'when', '[{self}は]{eight}{hour-o}に{dinner}を{eat-masu}',
                'Bilang: “Saya makan malam jam delapan.”', 'Say: “I have dinner at eight.”'),
        match('age-words', GROUPS['age']),
    ]),
    step('palm', 'Baca hari dan jam', 'Read days and times', [], [
        P.write('palm-ji', 'ji', '{ten}{hour-o}{gofun}です', 'Bilang: “Sekarang jam sepuluh lewat lima.”',
                "Say: “It's five past ten.”"),
        P.write('palm-when', 'when', '[{self}は]{tomorrow}{curry}を{eat-masu}', 'Bilang: “Besok saya makan kari.”',
                "Say: “I'll eat curry tomorrow.”"),
        P.write('palm-date', 'date', '{birthday}は{nangatsu}ですか', 'Tanya ulang tahun temanmu bulan apa.',
                "Ask which month your friend's birthday is."),
        P.write('palm-age', 'age', '{nansai}ですか', 'Tanya umur temanmu.', "Ask your friend's age."),
        understand('palm-listen', 'listen', [ASK_WHEN, EAT_SIX], [ASK_WHEN, DINNER_EIGHT], [ASK_TIME, IT_TWO]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-ji', 'ji', '{nanji}ですか', 'Tanya sekarang jam berapa.', 'Ask what time it is.'),
        P.write('review-when', 'when', '[{self}は]{tonight}{ramen}を{eat-masu}', 'Bilang: “Malam ini saya makan ramen.”',
                "Say: “I'll eat ramen tonight.”"),
        P.write('review-date', 'date', '[{birthday}は]{three}{month-o}です', 'Bilang: “Ulang tahun saya bulan Maret.”',
                'Say: “My birthday is in March.”'),
        P.write('review-age', 'age', '[{self}は]{twenty-age}です', 'Bilang: “Umur saya dua puluh tahun.”',
                "Say: “I'm twenty.”"),
        understand('review-listen', 'listen', [ASK_AGE, SAY_TWENTY], [ASK_BDAY, SAY_FEB], [ASK_AGE, SAY_SIX]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
