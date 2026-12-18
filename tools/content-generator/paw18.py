import paw17  # noqa: F401  kata Paw 17 terdaftar lebih dulu
from pawkit import Paw, carrier, match, step, text, understand, word


def neg(pre):
    return [f'{pre}{end}' for end in ('じゃなかったです', 'ではなかったです', 'じゃありませんでした', 'ではありませんでした')]


WORDS = [
    word('tenki', 'てんき', 'cuaca', 'weather', '天気'),
    word('rain', 'あめ', 'hujan', 'rain', '雨'),
    word('snow', 'ゆき', 'salju', 'snow', '雪'),
    word('wind', 'かぜ', 'angin', 'wind', '風'),
    word('cloudy', 'くもり', 'mendung', 'cloudy', '曇り'),
    word('sunny', 'はれ', 'cerah', 'sunny', '晴れ'),
    word('sky', 'そら', 'langit', 'sky', '空'),
    word('spring', 'はる', 'musim semi', 'spring', '春'),
    word('summer', 'なつ', 'musim panas', 'summer', '夏'),
    word('autumn', 'あき', 'musim gugur', 'autumn', '秋'),
    word('winter', 'ふゆ', 'musim dingin', 'winter', '冬'),
    word('season', 'きせつ', 'musim', 'season', '季節'),
    word('hot-weather', 'あつい', 'panas (cuaca)', 'hot (weather)', '暑い', new_sense=True),
    word('cold-weather', 'さむい', 'dingin (cuaca)', 'cold (weather)', '寒い'),
    word('cool', 'すずしい', 'sejuk', 'cool', '涼しい'),
    word('warm', 'あたたかい', 'hangat', 'warm', '暖かい'),
    word('fun-a', 'たのしい', 'menyenangkan', 'fun', '楽しい'),
    word('interesting', 'おもしろい', 'menarik', 'interesting', '面白い'),
    word('boring', 'つまらない', 'membosankan', 'boring'),
    word('umbrella', 'かさ', 'payung', 'umbrella', '傘'),
    word('sasu-v', 'さす', 'memakai (payung)', 'to open (an umbrella)', '差す'),
]

P = Paw(18, text('Jelaskan keadaan yang lalu', 'Describe how things were'), WORDS, [], {
    'deshita': {'title': 'Nでした',
                'reason': text('Sudah lalu: です jadi でした.', 'In the past: です becomes でした.')},
    'janakatta': {'title': 'Nじゃなかったです',
                  'reason': text('Bukan, dulu: じゃないです jadi じゃなかったです.',
                                  'Was not: じゃないです becomes じゃなかったです.')},
}, prev='paw-17')
L = P.line
CARRIERS = P.carriers
CARRIERS += [
    carrier('天', 'tenki', 'てん'),
    carrier('気', 'tenki', 'き'),
    carrier('雨', 'rain', 'あめ'),
]

YEST_RAIN = L('{yesterday}は{rain}でした', 'Kemarin hujan.', 'It rained yesterday.', 'deshita')
TENKI_RAIN = L('{yesterday}の{tenki}は{rain}でした', 'Cuaca kemarin hujan.', "Yesterday's weather was rain.", 'deshita')
YEST_SNOW = L('{yesterday}は{snow}でした', 'Kemarin turun salju.', 'It snowed yesterday.', 'deshita')
YEST_SUNNY = L('{yesterday}は{sunny}でした', 'Kemarin cerah.', 'It was sunny yesterday.', 'deshita')
MORNING_CLOUDY = L('{morning-t}は{cloudy}でした', 'Tadi pagi mendung.', 'It was cloudy this morning.', 'deshita')
DAYOFF = L('{yesterday}は{day-off}でした', 'Kemarin hari libur.', 'Yesterday was a day off.', 'deshita')
FATHER_TEACHER = L('{father}は{teacher}でした', 'Dulu ayah saya guru.', 'My father was a teacher.', 'deshita')
ASK_RAIN = L('{yesterday}は{rain}でしたか', 'Apakah kemarin hujan?', 'Did it rain yesterday?', 'deshita')
YES_RAIN = L('{yes}、{rain}でした', 'Ya, hujan.', 'Yes, it rained.', 'deshita')
HOW_TENKI = L('{tenki}は{dou}でしたか', 'Bagaimana cuacanya?', 'How was the weather?', 'deshita')
COLD_WINTER = L('{cold-weather}{winter}でした', 'Waktu itu musim dingin yang dingin.', 'It was a cold winter.', 'deshita')
WARM_SPRING = L('{warm}{spring}でした', 'Musim seminya hangat.', 'It was a warm spring.', 'deshita')
COOL_AUTUMN = L('{cool}{autumn}でした', 'Musim gugurnya sejuk.', 'It was a cool autumn.', 'deshita')
HOT_SUMMER = L('{hot-weather}{summer}でした', 'Waktu itu musim panas yang panas.', 'It was a hot summer.', 'deshita')
FUN_TRIP = L('{fun-a}{travel}でした', 'Waktu itu perjalanan yang menyenangkan.', 'It was a fun trip.', 'deshita')
GOOD_MOVIE = L('{interesting}{movie}でした', 'Waktu itu film yang menarik.', 'It was an interesting movie.', 'deshita')

NO_RAIN = L('{no}、{rain}じゃなかったです', 'Tidak, tidak hujan.', "No, it didn't rain.", 'janakatta')
NOT_RAIN = L('{yesterday}は{rain}じゃなかったです', 'Kemarin tidak hujan.', "It didn't rain yesterday.", 'janakatta')
NOT_DAYOFF = L('{yesterday}は{day-off}じゃなかったです', 'Kemarin bukan hari libur.', "Yesterday wasn't a day off.",
               'janakatta')
NOT_STUDENT = L('{last-year}は{student}じゃなかったです', 'Tahun lalu saya bukan pelajar.',
                "I wasn't a student last year.", 'janakatta')
NOT_SUNNY = L('{tenki}は{sunny}じゃなかったです', 'Cuacanya tidak cerah.', "The weather wasn't sunny.", 'janakatta')
NOT_BORING = L('{boring}{movie}じゃなかったです', 'Waktu itu bukan film yang membosankan.', "It wasn't a boring movie.",
               'janakatta')

GROUPS = {
    'weather': ['rain', 'snow', 'wind', 'cloudy'],
    'sky': ['tenki', 'sky', 'sunny'],
    'seasons': ['spring', 'summer', 'autumn', 'winter'],
    'temp': ['hot-weather', 'cold-weather', 'cool', 'warm', 'season'],
    'feel': ['fun-a', 'interesting', 'boring', 'umbrella', 'sasu-v'],
}

PAW18 = P.build([
    step('one', 'Cuaca kemarin', "Yesterday's weather", [
        {'words': [*GROUPS['weather'], *GROUPS['sky']]},
        P.pattern('deshita', 'です jadi でした.', 'です becomes でした.', YEST_RAIN, DAYOFF),
        {'carrier': '天'},
        {'carrier': '気'},
        {'carrier': '雨'},
    ], [
        understand('weather-listen', 'listen', [YEST_SNOW], [YEST_SUNNY], [MORNING_CLOUDY]),
        understand('weather-read', 'read', [TENKI_RAIN], [YEST_SUNNY], [FATHER_TEACHER]),
        understand('ask-listen', 'listen', [ASK_RAIN, YES_RAIN], [HOW_TENKI, YEST_RAIN], [DAYOFF]),
        P.carrier('carrier-tenki', 'tenki', ['tenki', 'sky', 'rain']),
        P.carrier('carrier-ame', 'rain', ['rain', 'snow', 'wind']),
        P.write('deshita-guided', 'deshita', '{yesterday}は{rain}でした', 'Bilang: “Kemarin hujan.”',
                'Say: “It rained yesterday.”'),
        P.write('deshita-snow', 'deshita', '{yesterday}は{snow}でした', 'Bilang: “Kemarin turun salju.”',
                'Say: “It snowed yesterday.”'),
        match('weather-words', GROUPS['weather']),
        match('sky-words', GROUPS['sky']),
    ]),
    step('two', 'Bukan begitu', "It wasn't", [
        {'words': [*GROUPS['seasons'], *GROUPS['temp']]},
        P.pattern('janakatta', 'じゃないです jadi じゃなかったです.', 'じゃないです becomes じゃなかったです.', NOT_RAIN,
                  NOT_STUDENT),
    ], [
        understand('neg-listen', 'listen', [ASK_RAIN, NO_RAIN], [ASK_RAIN, YES_RAIN], [NOT_DAYOFF]),
        understand('neg-read', 'read', [NOT_SUNNY], [NOT_DAYOFF], [YEST_SUNNY]),
        understand('season-read', 'read', [COLD_WINTER], [WARM_SPRING], [COOL_AUTUMN]),
        understand('season-listen', 'listen', [HOT_SUMMER], [COLD_WINTER], [WARM_SPRING]),
        P.write('neg-guided', 'janakatta', neg('{yesterday}は{rain}'), 'Bilang: “Kemarin tidak hujan.”',
                "Say: “It didn't rain yesterday.”"),
        P.write('season-write', 'deshita', '{cold-weather}{winter}でした', 'Bilang: “Waktu itu adalah musim dingin yang dingin.”',
                'Say: “It was a cold winter.”'),
        match('season-words', GROUPS['seasons']),
        match('temp-words', GROUPS['temp']),
    ]),
    step('three', 'Kesan', 'How it felt', [
        {'words': list(GROUPS['feel'])},
    ], [
        understand('feel-read', 'read', [FUN_TRIP], [GOOD_MOVIE], [NOT_BORING]),
        understand('feel-listen', 'listen', [HOW_TENKI, YEST_SUNNY], [HOW_TENKI, YEST_RAIN], [FUN_TRIP]),
        P.write('fun-guided', 'deshita', '{fun-a}{travel}でした', 'Bilang: “Waktu itu adalah perjalanan yang menyenangkan.”',
                'Say: “It was a fun trip.”'),
        P.write('boring-guided', 'janakatta', neg('{boring}{movie}'), 'Bilang: “Waktu itu bukan film yang membosankan.”',
                "Say: “It wasn't a boring movie.”"),
        match('feel-words', GROUPS['feel']),
    ]),
    step('four', 'Cerita cuaca', 'Talk about the weather', [], [
        understand('mix-listen', 'listen', [ASK_RAIN, NO_RAIN], [HOW_TENKI, YEST_RAIN], [NOT_STUDENT]),
        understand('mix-read', 'read', [HOT_SUMMER], [NOT_SUNNY], [GOOD_MOVIE]),
        P.write('deshita-transfer', 'deshita', '{morning-t}は{cloudy}でした', 'Bilang: “Tadi pagi mendung.”',
                'Say: “It was cloudy this morning.”'),
        P.write('neg-transfer', 'janakatta',
                [*neg('[{self}は]{last-year}は{student}'), *neg('{last-year}[は]{self}は{student}')],
                'Bilang: “Tahun lalu saya bukan pelajar.”', "Say: “I wasn't a student last year.”"),
        P.write('ask-transfer', 'deshita', '{yesterday}は{rain}でしたか', 'Tanya apakah kemarin hujan.',
                'Ask if it rained yesterday.'),
    ]),
    step('palm', 'Jelaskan keadaan yang lalu', 'Describe how things were', [], [
        P.write('palm-deshita', 'deshita', ['{yesterday}の{tenki}は{sunny}でした', '{yesterday}は{sunny}でした'],
                'Bilang: “Cuaca kemarin cerah.”', 'Say: “The weather was sunny yesterday.”'),
        P.write('palm-neg', 'janakatta', neg('{yesterday}は{day-off}'), 'Bilang: “Kemarin bukan hari libur.”',
                "Say: “Yesterday wasn't a day off.”"),
        understand('palm-listen', 'listen', [ASK_RAIN, NO_RAIN], [ASK_RAIN, YES_RAIN], [HOW_TENKI, YEST_SUNNY]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-deshita', 'deshita', '{interesting}{movie}でした', 'Bilang: “Waktu itu adalah film yang menarik.”',
                'Say: “It was an interesting movie.”'),
        P.write('review-neg', 'janakatta', neg('{yesterday}は{snow}'), 'Bilang: “Kemarin tidak turun salju.”',
                "Say: “It didn't snow yesterday.”"),
        understand('review-listen', 'listen', [HOW_TENKI, YEST_RAIN], [HOW_TENKI, YEST_SUNNY], [ASK_RAIN, YEST_RAIN]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
