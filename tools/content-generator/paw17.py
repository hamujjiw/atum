import paw16  # noqa: F401  kata Paw 16 terdaftar lebih dulu
from pawkit import Paw, match, step, text, understand, word


def form(key, jp, id, en, *spellings):
    return {**word(key, jp, id, en, *spellings), 'form': True}


def dest(before, place, after):
    prefixes = list(dict.fromkeys([f'[{{self}}は]{before}', f'{before}[{{self}}は]'])) if before else ['[{self}は]']
    return [f'{pr}{{{place}}}{p}{after}' for p in ('に', 'へ') for pr in prefixes]


WORDS = [
    word('travel', 'りょこう', 'perjalanan wisata', 'trip', '旅行'),
    word('foreign', 'がいこく', 'luar negeri', 'abroad', '外国'),
    word('airport', 'くうこう', 'bandara', 'airport', '空港'),
    word('hotel', 'ホテル', 'hotel', 'hotel'),
    word('stay-v', 'とまる', 'menginap', 'to stay over', '泊まる', new_sense=True),
    word('photo', 'しゃしん', 'foto', 'photo', '写真'),
    word('take-photo', 'とる', 'memotret', 'to take (a photo)', '撮る'),
    word('send-v', 'おくる', 'mengirim', 'to send', '送る'),
    word('make-v', 'つくる', 'membuat', 'to make', '作る'),
    word('souvenir', 'おみやげ', 'oleh-oleh', 'souvenir', 'お土産', 'みやげ', '土産'),
    form('go-mashita', 'いきました', 'pergi (lampau)', 'went', '行きました'),
    form('eat-mashita', 'たべました', 'makan (lampau)', 'ate', '食べました'),
    form('buy-mashita', 'かいました', 'membeli (lampau)', 'bought', '買いました'),
    form('take-mashita', 'とりました', 'memotret (lampau)', 'took', '撮りました'),
    form('stay-mashita', 'とまりました', 'menginap (lampau)', 'stayed', '泊まりました'),
    form('make-mashita', 'つくりました', 'membuat (lampau)', 'made', '作りました'),
    form('send-mashita', 'おくりました', 'mengirim (lampau)', 'sent', '送りました'),
    form('travel-mashita', 'りょこうしました', 'berwisata (lampau)', 'traveled', '旅行しました'),
    word('homework', 'しゅくだい', 'PR', 'homework', '宿題'),
    word('luggage', 'にもつ', 'barang bawaan', 'luggage', '荷物'),
    word('fukuro', 'ふくろ', 'kantong', 'bag (plastic)', '袋'),
    word('hold-v', 'もつ', 'membawa', 'to hold', '持つ'),
    word('put-out-v', 'だす', 'mengeluarkan', 'to take out', '出す'),
    word('wait-v', 'まつ', 'menunggu', 'to wait', '待つ'),
    word('take-time', 'かかる', 'memakan (waktu)', 'to take (time)'),
    word('go-out-v', 'でかける', 'keluar rumah', 'to go out', '出かける'),
    word('foreigner', 'がいこくじん', 'orang asing', 'foreigner', '外国人'),
    form('do-mashita', 'しました', 'melakukan (lampau)', 'did'),
    form('wait-mashita', 'まちました', 'menunggu (lampau)', 'waited', '待ちました'),
    form('take-time-mashita', 'かかりました', 'memakan waktu (lampau)', 'took (time)'),
    form('go-out-mashita', 'でかけました', 'keluar rumah (lampau)', 'went out', '出かけました'),
    form('go-masendeshita', 'いきませんでした', 'tidak pergi (lampau)', "didn't go", '行きませんでした'),
    form('eat-masendeshita', 'たべませんでした', 'tidak makan (lampau)', "didn't eat", '食べませんでした'),
    form('do-masendeshita', 'しませんでした', 'tidak melakukan (lampau)', "didn't do"),
    form('watch-masendeshita', 'みませんでした', 'tidak menonton (lampau)', "didn't watch", '見ませんでした'),
    form('buy-masendeshita', 'かいませんでした', 'tidak membeli (lampau)', "didn't buy", '買いませんでした'),
    form('come-mashita', 'きました', 'datang (lampau)', 'came', '来ました'),
    word('dou', 'どう', 'bagaimana', 'how'),
    word('doumo', 'どうも', 'sungguh (terima kasih)', 'thanks a lot'),
    word('really', 'ほんとう', 'sungguh', 'really', '本当', 'ほんと'),
]

P = Paw(17, text('Ceritakan kegiatan kemarin', 'Tell what you did yesterday'), WORDS, [], {
    'mashita': {'title': 'Vました',
                'reason': text('Sudah terjadi: ます jadi ました.', 'In the past: ます becomes ました.')},
    'masendeshita': {'title': 'Vませんでした',
                     'reason': text('Tidak terjadi: ません jadi ませんでした.', "Didn't happen: ません becomes ませんでした.")},
    'kara-kimashita': {'title': 'Tempatから来ました',
                       'reason': text('Asal pakai から, lalu 来ました.', 'The origin takes から, then 来ました.')},
}, prev='paw-16')
L = P.line
CARRIERS = P.carriers

GO_AIRPORT = L('{yesterday}{airport}に{go-mashita}', 'Kemarin saya pergi ke bandara.', 'I went to the airport yesterday.', 'mashita')
EAT_RAMEN = L('{yesterday}{ramen}を{eat-mashita}', 'Kemarin saya makan ramen.', 'I ate ramen yesterday.', 'mashita')
BUY_GIFT = L('{souvenir}を{buy-mashita}', 'Saya membeli oleh-oleh.', 'I bought souvenirs.', 'mashita')
TAKE_PHOTO = L('{photo}を{take-mashita}', 'Saya mengambil foto.', 'I took photos.', 'mashita')
STAY_HOTEL = L('{hotel}に{stay-mashita}', 'Saya menginap di hotel.', 'I stayed at a hotel.', 'mashita')
MAKE_CURRY = L('{curry}を{make-mashita}', 'Saya membuat kari.', 'I made curry.', 'mashita')
SEND_PHOTO = L('{photo}を{send-mashita}', 'Saya mengirim foto.', 'I sent photos.', 'mashita')
TRAVEL_JP = L('{last-year}{japan}を{travel-mashita}', 'Tahun lalu saya berwisata keliling Jepang.',
              'I traveled around Japan last year.', 'mashita')
WAIT_STATION = L('{station}で{wait-mashita}', 'Saya menunggu di stasiun.', 'I waited at the station.', 'mashita')
TOOK_HOUR = L('{one}{hours-time}{take-time-mashita}', 'Butuh satu jam.', 'It took an hour.', 'mashita')
WENT_OUT = L('{yesterday}{go-out-mashita}', 'Kemarin saya pergi keluar.', 'I went out yesterday.', 'mashita')
DID_HW = L('{homework}を{do-mashita}か', 'Apakah kamu sudah mengerjakan PR?', 'Did you do your homework?', 'mashita')
FATHER_BANK = L('{father}は{last-month}{bank}に{go-mashita}', 'Bulan lalu ayah saya pergi ke bank.',
                'My father went to the bank last month.', 'mashita')
FATHER_POST = L('{father}は{last-month}{hospital}に{go-mashita}', 'Bulan lalu ayah saya pergi ke rumah sakit.',
                'My father went to the hospital last month.', 'mashita')
LASTWEEK_CINEMA = L('{last-week}{cinema}に{go-mashita}', 'Minggu lalu saya pergi ke bioskop.',
                    'I went to the cinema last week.', 'mashita')
BROTHER_FISH = L('{younger-brother}は{fish}を{eat-mashita}', 'Adik laki-laki saya makan ikan.',
                 'My younger brother ate fish.', 'mashita')
BROTHER_MEAT = L('{younger-brother}は{meat}を{eat-mashita}', 'Adik laki-laki saya makan daging.',
                 'My younger brother ate meat.', 'mashita')
PARK_PHOTO = L('{park}で{photo}を{take-mashita}', 'Saya mengambil foto di taman.', 'I took photos in the park.', 'mashita')
HOTEL_PHOTO = L('{hotel}で{photo}を{take-mashita}', 'Saya mengambil foto di hotel.', 'I took photos at the hotel.',
                'mashita')
MOTHER_DINNER = L('{mother}は{dinner}を{make-mashita}', 'Ibu saya membuat makan malam.', 'My mother made dinner.',
                  'mashita')
MOTHER_SWEETS = L('{mother}は{sweets}を{make-mashita}', 'Ibu saya membuat kue.', 'My mother made sweets.', 'mashita')
LASTWEEK_SHOES = L('{last-week}{shoes}を{buy-mashita}', 'Minggu lalu saya membeli sepatu.', 'I bought shoes last week.',
                   'mashita')
LASTWEEK_HAT = L('{last-week}{hat}を{buy-mashita}', 'Minggu lalu saya membeli topi.', 'I bought a hat last week.',
                 'mashita')
LASTMONTH_SHOES = L('{last-month}{shoes}を{buy-mashita}', 'Bulan lalu saya membeli sepatu.',
                    'I bought shoes last month.', 'mashita')
NEAR_HOTEL = L('{station}の{near}の{hotel}に{stay-mashita}', 'Saya menginap di hotel dekat stasiun.',
               'I stayed at a hotel near the station.', 'mashita')
TRAIN_LIBRARY = L('{train}で{library}に{go-mashita}', 'Saya pergi ke perpustakaan naik kereta.',
                  'I went to the library by train.', 'mashita')
BUS_LIBRARY = L('{bus}で{library}に{go-mashita}', 'Saya pergi ke perpustakaan naik bus.',
                'I went to the library by bus.', 'mashita')
TRAIN_DEPARTMENT = L('{train}で{department}に{go-mashita}', 'Saya pergi ke toserba naik kereta.',
                     'I went to the department store by train.', 'mashita')
BROTHER_CAR = L('{older-brother}は{car}を{buy-mashita}', 'Kakak laki-laki saya membeli mobil.',
                'My older brother bought a car.', 'mashita')
BROTHER_BIKE = L('{older-brother}は{bicycle}を{buy-mashita}', 'Kakak laki-laki saya membeli sepeda.',
                 'My older brother bought a bicycle.', 'mashita')
FAMILY_TRAVEL = L('{family}と{travel-mashita}', 'Saya berwisata dengan keluarga.', 'I traveled with my family.', 'mashita')
FRIEND_TRAVEL = L('{friend}と{travel-mashita}', 'Saya berwisata dengan teman.', 'I traveled with a friend.', 'mashita')
ASK_WENT = L('{yesterday}{where}に{go-mashita}か', 'Kemarin kamu pergi ke mana?', 'Where did you go yesterday?', 'mashita')
WENT_POOL = L('{pool}に{go-mashita}', 'Saya pergi ke kolam renang.', 'I went to the pool.', 'mashita')
WENT_PARK = L('{park}に{go-mashita}', 'Saya pergi ke taman.', 'I went to the park.', 'mashita')
ASK_ATE = L('なにを{eat-mashita}か', 'Kamu makan apa?', 'What did you eat?', 'mashita')
ATE_EGG = L('{egg}を{eat-mashita}', 'Saya makan telur.', 'I ate eggs.', 'mashita')
ATE_BREAD = L('{bread}を{eat-mashita}', 'Saya makan roti.', 'I ate bread.', 'mashita')

NO_HW = L('{yesterday}{homework}を{do-masendeshita}', 'Kemarin saya tidak mengerjakan PR.',
          "I didn't do my homework yesterday.", 'masendeshita')
NO_SCHOOL = L('{yesterday}{school}に{go-masendeshita}', 'Kemarin saya tidak pergi ke sekolah.',
              "I didn't go to school yesterday.", 'masendeshita')
NO_BREAKFAST = L('{breakfast}を{eat-masendeshita}', 'Tadi saya tidak sarapan.', "I didn't have breakfast.", 'masendeshita')
NO_TV = L('{tv}を{watch-masendeshita}', 'Tadi saya tidak menonton TV.', "I didn't watch TV.", 'masendeshita')
NO_GIFT = L('{souvenir}を{buy-masendeshita}', 'Tadi saya tidak membeli oleh-oleh.', "I didn't buy souvenirs.", 'masendeshita')
NO_DID = L('{no}、{do-masendeshita}', 'Tidak, saya tidak mengerjakannya.', "No, I didn't.", 'masendeshita')
YES_DID = L('{yes}、{do-mashita}', 'Ya, sudah.', 'Yes, I did.', 'mashita')

BROTHER_NO_VEGETABLE = L('{younger-brother}は{vegetable}を{eat-masendeshita}', 'Adik laki-laki saya tidak makan sayur.',
                         "My younger brother didn't eat vegetables.", 'masendeshita')
BROTHER_NO_FRUIT = L('{younger-brother}は{fruit}を{eat-masendeshita}', 'Adik laki-laki saya tidak makan buah.',
                     "My younger brother didn't eat fruit.", 'masendeshita')
LASTWEEK_NO_MOVIE = L('{last-week}{movie}を{watch-masendeshita}', 'Minggu lalu saya tidak nonton film.',
                      "I didn't watch a movie last week.", 'masendeshita')
LASTMONTH_NO_MOVIE = L('{last-month}{movie}を{watch-masendeshita}', 'Bulan lalu saya tidak nonton film.',
                       "I didn't watch a movie last month.", 'masendeshita')
LASTWEEK_NO_TV = L('{last-week}{tv}を{watch-masendeshita}', 'Minggu lalu saya tidak menonton TV.',
                   "I didn't watch TV last week.", 'masendeshita')
NO_CLOTHES = L('{department}で{clothes}を{buy-masendeshita}', 'Saya tidak membeli baju di toserba.',
               "I didn't buy clothes at the department store.", 'masendeshita')
NO_BAG = L('{department}で{bag}を{buy-masendeshita}', 'Saya tidak membeli tas di toserba.',
           "I didn't buy a bag at the department store.", 'masendeshita')
WAIT_FRIEND = L('{park}で{friend}を{wait-mashita}', 'Saya menunggu teman di taman.', 'I waited for a friend in the park.',
                'mashita')
WAIT_BROTHER = L('{park}で{younger-brother}を{wait-mashita}', 'Saya menunggu adik laki-laki di taman.',
                 'I waited for my younger brother in the park.', 'mashita')
MOTHER_OUT_NIGHT = L('{mother}は{night}{six}{hour-o}に{go-out-mashita}', 'Ibu saya pergi keluar jam enam malam.',
                     'My mother went out at six in the evening.', 'mashita')

FROM_INDONESIA = L('{indonesia}から{come-mashita}', 'Saya berasal dari Indonesia.', 'I came from Indonesia.', 'kara-kimashita')
FROM_FOREIGN = L('{foreign}から{come-mashita}', 'Saya datang dari luar negeri.', 'I came from abroad.', 'kara-kimashita')
FROM_AIRPORT = L('{airport}から{come-mashita}', 'Saya datang dari bandara.', 'I came from the airport.', 'kara-kimashita')
FRIEND_JAPAN = L('{friend}は{last-month}{japan}から{come-mashita}', 'Bulan lalu teman saya datang dari Jepang.',
                 'My friend came from Japan last month.', 'kara-kimashita')
FRIEND_INDONESIA = L('{friend}は{last-month}{indonesia}から{come-mashita}', 'Bulan lalu teman saya datang dari Indonesia.',
                     'My friend came from Indonesia last month.', 'kara-kimashita')
TEACHER_UNIVERSITY = L('{teacher}は{university}から{come-mashita}', 'Guru datang dari universitas.',
                       'The teacher came from the university.', 'kara-kimashita')
TEACHER_HOTEL = L('{teacher}は{hotel}から{come-mashita}', 'Guru datang dari hotel.', 'The teacher came from the hotel.',
                  'kara-kimashita')
SISTER_SCHOOL = L('{younger-sister}は{school}から{come-mashita}', 'Adik perempuan saya datang dari sekolah.',
                  'My younger sister came from school.', 'kara-kimashita')
SISTER_PARK = L('{younger-sister}は{park}から{come-mashita}', 'Adik perempuan saya datang dari taman.',
                'My younger sister came from the park.', 'kara-kimashita')
WHERE_FROM = L('{where}から{come-mashita}か', 'Kamu datang dari mana?', 'Where did you come from?', 'kara-kimashita')
HOTEL_HOW = L('{hotel}は{dou}ですか', 'Hotelnya bagaimana?', "How's the hotel?", None)
REALLY = L('{really}ですか', 'Benarkah?', 'Really?', None)
THANKS = L('{doumo}{thanks}', 'Terima kasih banyak.', 'Thanks a lot.', None)
LASTWEEK_POOL = L('{last-week}{pool}に{go-mashita}', 'Minggu lalu saya pergi ke kolam renang.',
                  'I went to the pool last week.', 'mashita')
YEST_CINEMA = L('{yesterday}{cinema}に{go-mashita}', 'Kemarin saya pergi ke bioskop.',
                'I went to the cinema yesterday.', 'mashita')
BROTHER_BUY_FISH = L('{younger-brother}は{fish}を{buy-mashita}', 'Adik laki-laki saya membeli ikan.',
                     'My younger brother bought fish.', 'mashita')
PARK_BENTO = L('{park}で{bento}を{eat-mashita}', 'Saya makan bekal di taman.', 'I ate my boxed lunch in the park.', 'mashita')
MOTHER_ATE_DINNER = L('{mother}は{dinner}を{eat-mashita}', 'Ibu saya makan malam.', 'My mother ate dinner.', 'mashita')
NEAR_AIRPORT_HOTEL = L('{airport}の{near}の{hotel}に{stay-mashita}', 'Saya menginap di hotel dekat bandara.',
                       'I stayed at a hotel near the airport.', 'mashita')
FRONT_HOTEL = L('{station}の{front}の{hotel}に{stay-mashita}', 'Saya menginap di hotel depan stasiun.',
                'I stayed at a hotel in front of the station.', 'mashita')
BROTHER_BY_CAR = L('{older-brother}は{car}で{go-mashita}', 'Kakak laki-laki saya pergi naik mobil.',
                   'My older brother went by car.', 'mashita')
FATHER_YEST_BANK = L('{father}は{yesterday}{bank}に{go-mashita}', 'Kemarin ayah saya pergi ke bank.',
                     'My father went to the bank yesterday.', 'mashita')
FAMILY_HOTEL = L('{family}と{hotel}に{stay-mashita}', 'Saya menginap di hotel dengan keluarga.',
                 'I stayed at a hotel with my family.', 'mashita')
ASK_WENT_LASTWEEK = L('{last-week}{where}に{go-mashita}か', 'Minggu lalu kamu pergi ke mana?',
                      'Where did you go last week?', 'mashita')
ASK_BOUGHT = L('なにを{buy-mashita}か', 'Kamu beli apa?', 'What did you buy?', 'mashita')
BOUGHT_EGG = L('{egg}を{buy-mashita}', 'Saya membeli telur.', 'I bought eggs.', 'mashita')
BROTHER_NO_BUY_VEGETABLE = L('{younger-brother}は{vegetable}を{buy-masendeshita}', 'Adik laki-laki saya tidak membeli sayur.',
                             "My younger brother didn't buy vegetables.", 'masendeshita')
BROTHER_NO_UNIV = L('{older-brother}は{today}{university}に{go-masendeshita}',
                    'Hari ini kakak laki-laki saya tidak pergi ke universitas.',
                    "My older brother didn't go to university today.", 'masendeshita')
BROTHER_NO_LIBRARY = L('{older-brother}は{today}{library}に{go-masendeshita}',
                       'Hari ini kakak laki-laki saya tidak pergi ke perpustakaan.',
                       "My older brother didn't go to the library today.", 'masendeshita')
BROTHER_LASTWEEK_NO_UNIV = L('{older-brother}は{last-week}{university}に{go-masendeshita}',
                             'Minggu lalu kakak laki-laki saya tidak pergi ke universitas.',
                             "My older brother didn't go to university last week.", 'masendeshita')
SHOP_NO_CLOTHES = L('{shop}で{clothes}を{buy-masendeshita}', 'Saya tidak membeli baju di toko.',
                    "I didn't buy clothes at the shop.", 'masendeshita')
WAIT_FRIEND_AIRPORT = L('{airport}で{friend}を{wait-mashita}', 'Saya menunggu teman di bandara.',
                        'I waited for a friend at the airport.', 'mashita')
TRAIN_THREE = L('{train}で{three}{hours-time}{take-time-mashita}', 'Naik kereta butuh tiga jam.',
                'It took three hours by train.', 'mashita')
TRAIN_TWO = L('{train}で{two}{hours-time}{take-time-mashita}', 'Naik kereta butuh dua jam.',
              'It took two hours by train.', 'mashita')
BUS_THREE = L('{bus}で{three}{hours-time}{take-time-mashita}', 'Naik bus butuh tiga jam.',
              'It took three hours by bus.', 'mashita')
MOTHER_OUT_SIX = L('{mother}は{morning-t}{six}{hour-o}に{go-out-mashita}', 'Ibu saya pergi keluar jam enam pagi.',
                   'My mother went out at six in the morning.', 'mashita')
MOTHER_OUT_EIGHT = L('{mother}は{morning-t}{eight}{hour-o}に{go-out-mashita}', 'Ibu saya pergi keluar jam delapan pagi.',
                     'My mother went out at eight in the morning.', 'mashita')
FRIEND_LASTWEEK_JAPAN = L('{friend}は{last-week}{japan}から{come-mashita}', 'Minggu lalu teman saya datang dari Jepang.',
                          'My friend came from Japan last week.', 'kara-kimashita')
TEACHER_WENT_UNIVERSITY = L('{teacher}は{university}に{go-mashita}', 'Guru pergi ke universitas.',
                            'The teacher went to the university.', 'mashita')
SISTER_WENT_SCHOOL = L('{younger-sister}は{school}に{go-mashita}', 'Adik perempuan saya pergi ke sekolah.',
                       'My younger sister went to school.', 'mashita')
ASK_BREAKFAST = L('{breakfast}を{eat-mashita}か', 'Apakah kamu sudah sarapan?', 'Did you eat breakfast?', 'mashita')
ASK_DINNER = L('{dinner}を{eat-mashita}か', 'Apakah kamu sudah makan malam?', 'Did you eat dinner?', 'mashita')
YES_ATE = L('{yes}、{eat-mashita}', 'Ya, sudah makan.', 'Yes, I ate.', 'mashita')
NO_ATE = L('{no}、{eat-masendeshita}', 'Tidak, saya tidak makan.', "No, I didn't eat.", 'masendeshita')
TEACHER_FROM = L('{teacher}は{where}から{come-mashita}か', 'Guru datang dari mana?',
                 'Where did the teacher come from?', 'kara-kimashita')
FROM_UNIVERSITY = L('{university}から{come-mashita}', 'Datang dari universitas.', 'From the university.', 'kara-kimashita')
TEACHER_TO = L('{teacher}は{where}に{go-mashita}か', 'Guru pergi ke mana?', 'Where did the teacher go?', 'mashita')
TO_UNIVERSITY = L('{university}に{go-mashita}', 'Pergi ke universitas.', 'To the university.', 'mashita')

GROUPS = {
    'trip': ['travel', 'foreign', 'airport', 'hotel'],
    'verbs': ['stay-v', 'take-photo', 'send-v', 'make-v'],
    'past1': ['go-mashita', 'eat-mashita', 'buy-mashita', 'take-mashita'],
    'past2': ['stay-mashita', 'make-mashita', 'send-mashita', 'travel-mashita'],
    'gift': ['photo', 'souvenir', 'luggage'],
    'things': ['homework', 'fukuro', 'foreigner'],
    'verbs2': ['hold-v', 'put-out-v', 'wait-v', 'take-time'],
    'past3': ['do-mashita', 'wait-mashita', 'take-time-mashita', 'go-out-mashita', 'go-out-v'],
    'neg': ['go-masendeshita', 'eat-masendeshita', 'do-masendeshita', 'watch-masendeshita', 'buy-masendeshita'],
    'talk': ['come-mashita', 'dou', 'doumo', 'really'],
}

PAW17 = P.build([
    step('one', 'Ceritakan kemarin', 'Tell about yesterday', [
        {'words': [*GROUPS['trip'], 'photo', 'souvenir', *GROUPS['verbs'], *GROUPS['past1'], *GROUPS['past2']]},
        P.pattern('mashita', 'ます jadi ました.', 'ます becomes ました.', GO_AIRPORT, EAT_RAMEN),
    ], [
        understand('past-listen', 'listen', [BUY_GIFT], [TAKE_PHOTO], [STAY_HOTEL]),
        understand('past-read', 'read', [MAKE_CURRY], [SEND_PHOTO], [TRAVEL_JP]),
        understand('trip-read', 'read', [STAY_HOTEL], [GO_AIRPORT], [BUY_GIFT]),
        understand('past-read-2', 'read', [LASTWEEK_CINEMA], [LASTWEEK_POOL], [YEST_CINEMA]),
        understand('past-read-3', 'read', [BROTHER_FISH], [BROTHER_MEAT], [BROTHER_BUY_FISH]),
        understand('past-read-4', 'read', [PARK_PHOTO], [HOTEL_PHOTO], [PARK_BENTO]),
        understand('past-read-5', 'read', [MOTHER_DINNER], [MOTHER_SWEETS], [MOTHER_ATE_DINNER]),
        understand('past-read-6', 'read', [LASTWEEK_SHOES], [LASTWEEK_HAT], [LASTMONTH_SHOES]),
        understand('past-read-7', 'read', [NEAR_HOTEL], [NEAR_AIRPORT_HOTEL], [FRONT_HOTEL]),
        understand('past-read-8', 'read', [TRAIN_LIBRARY], [BUS_LIBRARY], [TRAIN_DEPARTMENT]),
        understand('past-read-9', 'read', [BROTHER_CAR], [BROTHER_BIKE], [BROTHER_BY_CAR]),
        understand('past-read-10', 'read', [FATHER_BANK], [FATHER_POST], [FATHER_YEST_BANK]),
        understand('past-read-11', 'read', [FAMILY_TRAVEL], [FRIEND_TRAVEL], [FAMILY_HOTEL]),
        understand('past-listen-2', 'listen', [ASK_WENT, WENT_POOL], [ASK_WENT, WENT_PARK], [ASK_WENT_LASTWEEK, WENT_POOL]),
        understand('past-listen-3', 'listen', [ASK_ATE, ATE_EGG], [ASK_ATE, ATE_BREAD], [ASK_BOUGHT, BOUGHT_EGG]),
        P.write('mashita-guided', 'mashita',
                ['[{self}は]{yesterday}{ramen}を{eat-mashita}', '{yesterday}[{self}は]{ramen}を{eat-mashita}'],
                'Bilang: “Kemarin saya makan ramen.”', 'Say: “I ate ramen yesterday.”'),
        P.write('mashita-photo', 'mashita', '[{self}は]{photo}を{take-mashita}', 'Bilang: “Saya mengambil foto.”',
                'Say: “I took photos.”'),
        match('trip-words', GROUPS['trip']),
        match('verb-words', [*GROUPS['verbs'], 'photo']),
        match('past1-words', GROUPS['past1']),
        match('past2-words', [*GROUPS['past2'], 'souvenir']),
    ]),
    step('two', 'Yang tidak dilakukan', "What you didn't do", [
        {'words': [*GROUPS['things'], 'luggage', *GROUPS['verbs2'], *GROUPS['past3'], *GROUPS['neg']]},
        P.pattern('masendeshita', 'ません jadi ませんでした.', 'ません becomes ませんでした.', NO_HW, NO_SCHOOL),
    ], [
        understand('neg-listen', 'listen', [DID_HW, NO_DID], [DID_HW, YES_DID], [NO_TV]),
        understand('neg-read', 'read', [NO_BREAKFAST], [NO_GIFT], [NO_TV]),
        understand('past3-read', 'read', [WAIT_STATION], [TOOK_HOUR], [WENT_OUT]),
        understand('neg-read-2', 'read', [BROTHER_NO_VEGETABLE], [BROTHER_NO_FRUIT], [BROTHER_NO_BUY_VEGETABLE]),
        understand('neg-read-3', 'read', [LASTWEEK_NO_MOVIE], [LASTMONTH_NO_MOVIE], [LASTWEEK_NO_TV]),
        understand('neg-read-4', 'read', [BROTHER_NO_UNIV], [BROTHER_NO_LIBRARY], [BROTHER_LASTWEEK_NO_UNIV]),
        understand('neg-read-5', 'read', [NO_CLOTHES], [NO_BAG], [SHOP_NO_CLOTHES]),
        understand('past3-read-2', 'read', [WAIT_FRIEND], [WAIT_BROTHER], [WAIT_FRIEND_AIRPORT]),
        understand('past3-read-3', 'read', [TRAIN_THREE], [TRAIN_TWO], [BUS_THREE]),
        understand('past3-read-4', 'read', [MOTHER_OUT_SIX], [MOTHER_OUT_EIGHT], [MOTHER_OUT_NIGHT]),
        P.write('neg-guided', 'masendeshita', '[{self}は]{breakfast}を{eat-masendeshita}', 'Bilang: “Tadi saya tidak sarapan.”',
                "Say: “I didn't have breakfast.”"),
        P.write('neg-tv', 'masendeshita', '[{self}は]{tv}を{watch-masendeshita}', 'Bilang: “Tadi saya tidak menonton TV.”',
                "Say: “I didn't watch TV.”"),
        match('thing-words', [*GROUPS['things'], 'luggage']),
        match('verb2-words', GROUPS['verbs2']),
        match('past3-words', GROUPS['past3']),
        match('neg-words', GROUPS['neg']),
    ]),
    step('three', 'Dari mana', 'Where from', [
        {'words': list(GROUPS['talk'])},
        P.pattern('kara-kimashita', 'Tempat + から + 来ました.', 'Place + から + 来ました.', FROM_INDONESIA, FROM_FOREIGN),
    ], [
        understand('from-listen', 'listen', [WHERE_FROM, FROM_INDONESIA], [WHERE_FROM, FROM_AIRPORT], [REALLY, THANKS]),
        understand('talk-read', 'read', [HOTEL_HOW], [REALLY], [THANKS]),
        understand('from-read', 'read', [FRIEND_JAPAN], [FRIEND_INDONESIA], [FRIEND_LASTWEEK_JAPAN]),
        understand('from-read-2', 'read', [TEACHER_UNIVERSITY], [TEACHER_HOTEL], [TEACHER_WENT_UNIVERSITY]),
        understand('from-read-3', 'read', [SISTER_SCHOOL], [SISTER_PARK], [SISTER_WENT_SCHOOL]),
        P.write('from-guided', 'kara-kimashita', '[{self}は]{indonesia}から{come-mashita}',
                'Bilang: “Saya berasal dari Indonesia.”', 'Say: “I came from Indonesia.”'),
        match('talk-words', GROUPS['talk']),
    ]),
    step('four', 'Ceritakan perjalanan', 'Tell about a trip', [], [
        understand('mix-listen', 'listen', [ASK_BREAKFAST, NO_ATE], [ASK_BREAKFAST, YES_ATE], [ASK_DINNER, NO_ATE]),
        understand('mix-read', 'read', [FROM_AIRPORT], [TRAVEL_JP], [NO_HW]),
        P.write('mashita-transfer', 'mashita', '[{self}は]{hotel}に{stay-mashita}', 'Bilang: “Saya menginap di hotel.”',
                'Say: “I stayed at a hotel.”'),
        P.write('neg-transfer', 'masendeshita', '[{self}は]{souvenir}を{buy-masendeshita}', 'Bilang: “Tadi saya tidak membeli oleh-oleh.”',
                "Say: “I didn't buy souvenirs.”"),
        P.write('from-transfer', 'kara-kimashita', '{where}から{come-mashita}か', 'Tanya dia datang dari mana.',
                'Ask where they came from.'),
    ]),
    step('palm', 'Ceritakan kegiatan kemarin', 'Tell what you did yesterday', [], [
        P.write('palm-mashita', 'mashita', dest('{yesterday}', 'airport', '{go-mashita}'),
                'Bilang: “Kemarin saya pergi ke bandara.”', 'Say: “I went to the airport yesterday.”'),
        P.write('palm-neg', 'masendeshita', dest('{yesterday}', 'school', '{go-masendeshita}'),
                'Bilang: “Kemarin saya tidak pergi ke sekolah.”', "Say: “I didn't go to school yesterday.”"),
        P.write('palm-from', 'kara-kimashita', '[{self}は]{foreign}から{come-mashita}',
                'Bilang: “Saya datang dari luar negeri.”', 'Say: “I came from abroad.”'),
        understand('palm-listen', 'listen', [DID_HW, NO_DID], [DID_HW, YES_DID], [WHERE_FROM, FROM_AIRPORT]),
    ]),
    step('review', 'Ingat lagi', 'Recall it', [], [
        P.write('review-mashita', 'mashita', '[{self}は]{curry}を{make-mashita}', 'Bilang: “Saya membuat kari.”', 'Say: “I made curry.”'),
        P.write('review-neg', 'masendeshita',
                ['[{self}は]{yesterday}{homework}を{do-masendeshita}', '{yesterday}[{self}は]{homework}を{do-masendeshita}'],
                'Bilang: “Kemarin saya tidak mengerjakan PR.”', "Say: “I didn't do my homework yesterday.”"),
        P.write('review-from', 'kara-kimashita', '[{self}は]{airport}から{come-mashita}', 'Bilang: “Saya datang dari bandara.”',
                'Say: “I came from the airport.”'),
        understand('review-listen', 'listen', [TEACHER_FROM, FROM_UNIVERSITY], [TEACHER_FROM, FROM_AIRPORT],
                   [TEACHER_TO, TO_UNIVERSITY]),
        *(match(f'review-words-{name}', words) for name, words in GROUPS.items()),
    ]),
])
