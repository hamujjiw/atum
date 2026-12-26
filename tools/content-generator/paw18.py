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
LASTWEEK_SNOW = L('{last-week}は{snow}でした', 'Minggu lalu turun salju.', 'It snowed last week.', 'deshita')
LASTWEEK_RAIN = L('{last-week}は{rain}でした', 'Minggu lalu hujan.', 'It rained last week.', 'deshita')
MOTHER_CLERK = L('{mother}は{clerk}でした', 'Dulu ibu saya pegawai toko.', 'My mother was a shop clerk.', 'deshita')
MOTHER_TEACHER = L('{mother}は{teacher}でした', 'Dulu ibu saya guru.', 'My mother was a teacher.', 'deshita')
HERE_STATION = L('{here}は{station}でした', 'Dulu di sini stasiun.', 'This used to be a station.', 'deshita')
HERE_SCHOOL = L('{here}は{school}でした', 'Dulu di sini sekolah.', 'This used to be a school.', 'deshita')
ASK_LUNCH = L('{lunch}は{what}でしたか', 'Makan siangnya tadi apa?', 'What was for lunch?', 'deshita')
WAS_CURRY = L('{curry}でした', 'Kari.', 'It was curry.', 'deshita')
WAS_FISH = L('{fish}でした', 'Ikan.', 'It was fish.', 'deshita')
ASK_PRICE = L('{how-much}でしたか', 'Tadi harganya berapa?', 'How much was it?', 'deshita')
WAS_THOUSAND = L('{thousand}{yen}でした', 'Seribu yen.', 'It was a thousand yen.', 'deshita')
WAS_HUNDRED = L('{hundred}{yen}でした', 'Seratus yen.', 'It was a hundred yen.', 'deshita')
GOOD_BOOK = L('{interesting}{book}でした', 'Waktu itu buku yang menarik.', 'It was an interesting book.', 'deshita')
BORING_BOOK = L('{boring}{book}でした', 'Waktu itu buku yang membosankan.', 'It was a boring book.', 'deshita')
TASTY_RAMEN = L('{delicious}{ramen}でした', 'Ramennya enak.', 'It was tasty ramen.', 'deshita')
SPICY_RAMEN = L('{spicy}{ramen}でした', 'Ramennya pedas.', 'It was spicy ramen.', 'deshita')
CHEAP_RAMEN = L('{cheap}{ramen}でした', 'Ramennya murah.', 'It was cheap ramen.', 'deshita')
QUIET_HOTEL = L('{quiet}な{hotel}でした', 'Hotelnya tenang.', 'It was a quiet hotel.', 'deshita')
PRETTY_HOTEL = L('{pretty}な{hotel}でした', 'Hotelnya cantik.', 'It was a pretty hotel.', 'deshita')
SMALL_HOTEL = L('{small}{hotel}でした', 'Hotelnya kecil.', 'It was a small hotel.', 'deshita')

NO_RAIN = L('{no}、{rain}じゃなかったです', 'Tidak, tidak hujan.', "No, it didn't rain.", 'janakatta')
NOT_RAIN = L('{yesterday}は{rain}じゃなかったです', 'Kemarin tidak hujan.', "It didn't rain yesterday.", 'janakatta')
NOT_DAYOFF = L('{yesterday}は{day-off}じゃなかったです', 'Kemarin bukan hari libur.', "Yesterday wasn't a day off.",
               'janakatta')
NOT_STUDENT = L('{last-year}は{student}じゃなかったです', 'Tahun lalu saya bukan pelajar.',
                "I wasn't a student last year.", 'janakatta')
NOT_SUNNY = L('{tenki}は{sunny}じゃなかったです', 'Cuacanya tidak cerah.', "The weather wasn't sunny.", 'janakatta')
NOT_BORING = L('{boring}{movie}じゃなかったです', 'Waktu itu bukan film yang membosankan.', "It wasn't a boring movie.",
               'janakatta')
NOT_HOSPITAL = L('{here}は{hospital}じゃなかったです', 'Dulu di sini bukan rumah sakit.', "This wasn't a hospital.", 'janakatta')
NOT_BANK = L('{here}は{bank}じゃなかったです', 'Dulu di sini bukan bank.', "This wasn't a bank.", 'janakatta')
DINNER_NOT_FISH = L('{dinner}は{fish}じゃなかったです', 'Makan malamnya bukan ikan.', "Dinner wasn't fish.", 'janakatta')
DINNER_NOT_MEAT = L('{dinner}は{meat}じゃなかったです', 'Makan malamnya bukan daging.', "Dinner wasn't meat.", 'janakatta')
LASTWEEK_NOT_SNOW = L('{last-week}は{snow}じゃなかったです', 'Minggu lalu tidak turun salju.', "It didn't snow last week.", 'janakatta')
MOTHER_NOT_CLERK = L('{mother}は{clerk}じゃなかったです', 'Dulu ibu saya bukan pegawai toko.',
                     "My mother wasn't a shop clerk.", 'janakatta')
HERE_NOT_STATION = L('{here}は{station}じゃなかったです', 'Dulu di sini bukan stasiun.', "This wasn't a station.", 'janakatta')
ASK_DINNER = L('{dinner}は{what}でしたか', 'Makan malamnya tadi apa?', 'What was for dinner?', 'deshita')
WAS_TWO_THOUSAND = L('{two}{thousand}{yen}でした', 'Dua ribu yen.', 'It was two thousand yen.', 'deshita')
HERE_HOSPITAL = L('{here}は{hospital}でした', 'Dulu di sini rumah sakit.', 'This used to be a hospital.', 'deshita')
DINNER_FISH = L('{dinner}は{fish}でした', 'Makan malamnya ikan.', 'Dinner was fish.', 'deshita')
ASK_SCHOOL = L('{here}は{school}でしたか', 'Apakah dulu di sini sekolah?', 'Was this a school?', 'deshita')
YES_SCHOOL = L('{yes}、{school}でした', 'Ya, sekolah.', 'Yes, it was a school.', 'deshita')
NO_SCHOOL = L('{no}、{school}じゃなかったです', 'Tidak, bukan sekolah.', "No, it wasn't a school.", 'janakatta')
ASK_HOSPITAL = L('{here}は{hospital}でしたか', 'Apakah dulu di sini rumah sakit?', 'Was this a hospital?', 'deshita')
NO_HOSPITAL = L('{no}、{hospital}じゃなかったです', 'Tidak, bukan rumah sakit.', "No, it wasn't a hospital.", 'janakatta')
ASK_CLOUDY = L('{morning-t}は{cloudy}でしたか', 'Apakah tadi pagi mendung?', 'Was it cloudy this morning?', 'deshita')
YES_CLOUDY = L('{yes}、{cloudy}でした', 'Ya, mendung.', 'Yes, it was cloudy.', 'deshita')
NO_CLOUDY = L('{no}、{cloudy}じゃなかったです', 'Tidak, tidak mendung.', "No, it wasn't cloudy.", 'janakatta')
ASK_SUNNY = L('{morning-t}は{sunny}でしたか', 'Apakah tadi pagi cerah?', 'Was it sunny this morning?', 'deshita')
NO_SUNNY = L('{no}、{sunny}じゃなかったです', 'Tidak, tidak cerah.', "No, it wasn't sunny.", 'janakatta')
LASTWEEK_NOT_OFF = L('{last-week}は{day-off}じゃなかったです', 'Minggu lalu saya tidak libur.', "I wasn't off last week.", 'janakatta')
LASTWEEK_NOT_RAIN = L('{last-week}は{rain}じゃなかったです', 'Minggu lalu tidak hujan.', "It didn't rain last week.", 'janakatta')
LASTWEEK_OFF = L('{last-week}は{day-off}でした', 'Minggu lalu saya libur.', 'I was off last week.', 'deshita')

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
        understand('ask-listen-2', 'listen', [ASK_LUNCH, WAS_CURRY], [ASK_LUNCH, WAS_FISH], [ASK_DINNER, WAS_CURRY]),
        understand('ask-listen-3', 'listen', [ASK_PRICE, WAS_THOUSAND], [ASK_PRICE, WAS_HUNDRED],
                   [ASK_PRICE, WAS_TWO_THOUSAND]),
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
        understand('neg-listen', 'listen', [ASK_CLOUDY, NO_CLOUDY], [ASK_CLOUDY, YES_CLOUDY], [ASK_SUNNY, NO_SUNNY]),
        understand('neg-read', 'read', [NOT_SUNNY], [NOT_DAYOFF], [YEST_SUNNY]),
        understand('season-read', 'read', [COLD_WINTER], [WARM_SPRING], [COOL_AUTUMN]),
        understand('season-listen', 'listen', [HOT_SUMMER], [COLD_WINTER], [WARM_SPRING]),
        understand('weather-read-2', 'read', [LASTWEEK_SNOW], [LASTWEEK_RAIN], [LASTWEEK_NOT_SNOW]),
        understand('deshita-read', 'read', [MOTHER_CLERK], [MOTHER_TEACHER], [MOTHER_NOT_CLERK]),
        understand('deshita-read-2', 'read', [HERE_STATION], [HERE_SCHOOL], [HERE_NOT_STATION]),
        understand('neg-read-2', 'read', [NOT_HOSPITAL], [NOT_BANK], [HERE_HOSPITAL]),
        understand('neg-read-3', 'read', [DINNER_NOT_FISH], [DINNER_NOT_MEAT], [DINNER_FISH]),
        understand('neg-read-4', 'read', [LASTWEEK_NOT_OFF], [LASTWEEK_NOT_RAIN], [LASTWEEK_OFF]),
        P.write('neg-guided', 'janakatta', neg('{yesterday}は{rain}'), 'Bilang: “Kemarin tidak hujan.”',
                "Say: “It didn't rain yesterday.”"),
        P.write('season-write', 'deshita', '[それは]{cold-weather}{winter}でした', 'Bilang: “Waktu itu musim dingin yang dingin.”',
                'Say: “It was a cold winter.”'),
        match('season-words', GROUPS['seasons']),
        match('temp-words', GROUPS['temp']),
    ]),
    step('three', 'Kesan', 'How it felt', [
        {'words': list(GROUPS['feel'])},
    ], [
        understand('feel-read', 'read', [FUN_TRIP], [GOOD_MOVIE], [NOT_BORING]),
        understand('feel-listen', 'listen', [HOW_TENKI, YEST_SUNNY], [HOW_TENKI, YEST_RAIN], [FUN_TRIP]),
        understand('feel-read-2', 'read', [GOOD_BOOK], [BORING_BOOK], [GOOD_MOVIE]),
        understand('feel-read-3', 'read', [TASTY_RAMEN], [SPICY_RAMEN], [CHEAP_RAMEN]),
        understand('feel-read-4', 'read', [QUIET_HOTEL], [PRETTY_HOTEL], [SMALL_HOTEL]),
        P.write('fun-guided', 'deshita', '[それは]{fun-a}{travel}でした', 'Bilang: “Waktu itu perjalanan yang menyenangkan.”',
                'Say: “It was a fun trip.”'),
        P.write('boring-guided', 'janakatta', neg('[それは]{boring}{movie}'), 'Bilang: “Waktu itu bukan film yang membosankan.”',
                "Say: “It wasn't a boring movie.”"),
        match('feel-words', GROUPS['feel']),
    ]),
    step('four', 'Cerita cuaca', 'Talk about the weather', [], [
        understand('mix-listen', 'listen', [ASK_SCHOOL, NO_SCHOOL], [ASK_SCHOOL, YES_SCHOOL], [ASK_HOSPITAL, NO_HOSPITAL]),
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
        P.write('review-deshita', 'deshita', '[それは]{interesting}{movie}でした', 'Bilang: “Waktu itu film yang menarik.”',
                'Say: “It was an interesting movie.”'),
        P.write('review-neg', 'janakatta', neg('{yesterday}は{snow}'), 'Bilang: “Kemarin tidak turun salju.”',
                "Say: “It didn't snow yesterday.”"),
        understand('review-listen', 'listen', [HOW_TENKI, YEST_RAIN], [HOW_TENKI, YEST_SUNNY], [ASK_RAIN, YEST_RAIN]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
