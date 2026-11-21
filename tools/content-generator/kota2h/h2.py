# Kota 2 (Hiroshima) baru, Tahap 3 "Minggu Ini": Unit h-u3 (hari) dan h-u4 (akhir pekan).
# Pola hanya ditandai di paw yang mengenalkannya dan beberapa kalimat sesudahnya, supaya batas G16 (pola lama 4 soal
# per sesi) tidak habis oleh pola yang ada di hampir semua kalimat (ます, に, を).
from core import *
from h1 import *  # noqa: F401,F403

stage(3, 'Minggu Ini', 'This Week',
      'Menyebut hari, menanyakan hari libur, dan menceritakan akhir pekanmu.',
      'Name the days, ask about days off, and talk about your weekend.', 'penjelajah')

gloss('何曜日', 'なんようび', 'hari apa', 'what day')
gloss('何', 'なに', 'apa', 'what')
gloss('けさ', 'けさ', 'tadi pagi', 'this morning')
gloss('ちかく', 'ちかく', 'dekat', 'near, nearby')
fill_group('月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日', '日曜日')
fill_group('きょう', 'あした', 'きのう')

# =====================================================================================================
unit('h-u3', 3, 'Hari Apa?', 'What Day Is It?',
     'Menyebut hari dan menanyakan hari libur',
     'Name the days and ask about days off', [
         ('Menyebut hari', 'Name the days of the week', 'pola'),
         ('Bilang hari ini, besok, kemarin', 'Say today, tomorrow, yesterday', 'pola'),
         ('Bertanya hari libur', 'Ask about days off', 'pola'),
         ('Praktik: toko tutup hari apa?', 'Practice: which day is the shop closed?', 'cerita'),
     ])

collect('やすみのひ', '📅', 'hari libur', 'day off', key='yasuminohi', jp='休みの日')
collect('しけん', '📋', 'ujian', 'exam', key='shiken')

YOUBI = pattern('youbi', 'Nは〜ようびです', 'N hari ~', 'N is ~day', 'きょうはげつようびです')
DESHITA = pattern('deshita', 'Nでした', 'N (lampau, sopan)', 'was N (polite)', 'やすみでした')
form_pattern('noun', 'past', DESHITA)
form_pattern('noun', 'pastneg', DESHITA)
needs('でした', DESHITA)

# ---------- Paw 1: nama hari ----------
nichi = word('nichiyoubi', '日曜日', 'にちようび', pos='day')
do_ = word('doyoubi', '土曜日', 'どようび', pos='day')

ARUBAITO_DO = S('アルバイトは土曜日です。', 'Kerja paruh waktunya hari Sabtu.', 'My part-time job is on Saturday.', [YOUBI])
ARUBAITO_NANYOUBI = S('アルバイトは何曜日ですか。', 'Kerja paruh waktunya hari apa?', 'What day is your part-time job?',
                      [YOUBI])
NICHI_YASUMU = S('日曜日は休みます。', 'Hari Minggu saya libur.', 'I take Sundays off.')
DO_BENKYOU = S('土曜日にべんきょうします。', 'Saya belajar hari Sabtu.', 'I study on Saturday.', [YOUBI])
NICHI_NANJI = S('日曜日は何時におきますか。', 'Hari Minggu kamu bangun jam berapa?', 'What time do you get up on Sunday?')
NICHI_GORO = S('日曜日は十時ごろおきます。', 'Hari Minggu saya bangun sekitar jam sepuluh.',
               'On Sunday I get up around ten.')
DO_NICHI_Q = S('土曜日ですか、日曜日ですか。', 'Hari Sabtu atau hari Minggu?', 'Saturday or Sunday?', [KAKA, YOUBI])
NICHI_DESU = S('アルバイトは日曜日です。', 'Kerja paruh waktunya hari Minggu.', 'My part-time job is on Sunday.',
               [YOUBI])
TANAKA_DO = S('たなかさんは土曜日もはたらきます。', 'Pak Tanaka juga kerja hari Sabtu.', 'Mr. Tanaka works on Saturdays too.',
              [SAN, YOUBI])

SHIGOTO_NANYOUBI = S('しごとは何曜日ですか。', 'Kerjanya hari apa?', 'What days do you work?', [YOUBI])
BENKYOU_NANYOUBI = S('たなかさんのしごとは何曜日ですか。', 'Pak Tanaka kerja hari apa?', 'What days does Mr. Tanaka work?',
                     [SAN, NO, YOUBI])
RINA_NANYOUBI = S('リナさんのアルバイトは何曜日ですか。', 'Kerja paruh waktu Mbak Rina hari apa?',
                  "What day is Rina's part-time job?", [SAN, NO, YOUBI])

CARD_YOUBI = card('Nは〜ようびです',
                  'Nama hari berakhir 曜日 (ようび): 日曜日 Minggu, 土曜日 Sabtu. Kegiatan pada hari itu memakai に '
                  'atau は: 土曜日にべんきょうします.',
                  'Day names end in 曜日 (ようび): 日曜日 Sunday, 土曜日 Saturday. For things you do that day, use '
                  'に or は: 土曜日にべんきょうします.',
                  [ARUBAITO_DO, DO_BENKYOU])

getsu = word('getsuyoubi', '月曜日', 'げつようび', pos='day')
sui = word('suiyoubi', '水曜日', 'すいようび', pos='day')
kanji_form('mizu', '水')

GETSU_SUI = S('月曜日から水曜日まではたらきます。', 'Saya kerja dari hari Senin sampai Rabu.',
              'I work from Monday to Wednesday.')
ARUBAITO_GETSU_SUI = S('アルバイトは月曜日と水曜日です。', 'Kerja paruh waktunya hari Senin dan Rabu.',
                       'My part-time job is on Monday and Wednesday.', [YOUBI])
SUI_YASUMU = S('水曜日は休みます。', 'Hari Rabu saya libur.', 'I take Wednesdays off.')
GETSU_OKI = S('月曜日は七時におきます。', 'Hari Senin saya bangun jam tujuh.', 'On Monday I get up at seven.')
TOSHOKAN_SUI = S('としょかんは水曜日から日曜日までです。', 'Perpustakaan buka dari hari Rabu sampai Minggu.',
                 'The library is open from Wednesday to Sunday.')
GETSU_Q = S('月曜日ですか。', 'Apakah hari Senin?', 'Is it Monday?',
            context=('Kamu menanyakan hari kerja paruh waktu temanmu', "You're asking about your friend's part-time job day"))
IIE_SUI = S('いいえ、水曜日です。', 'Bukan, hari Rabu.', "No, it's Wednesday.",
            context=('Jawaban untuk "Apakah hari Senin?"', 'Answer to "Is it Monday?"'))

T_JOB_DAY = R('Temanmu bertanya. Kerja paruh waktumu hari Senin dan Rabu:',
              'Your friend asks. Your part-time job is on Monday and Wednesday:',
              ARUBAITO_NANYOUBI, ARUBAITO_GETSU_SUI, [ARUBAITO_DO, SUI_YASUMU])
T_WORK_DAYS = SC('Rekan barumu bertanya jadwal kerjamu. Kamu kerja hari Senin sampai Rabu. Kamu bilang ...',
                 'A new coworker asks your schedule. You work Monday to Wednesday. You say ...',
                 GETSU_SUI, [ARUBAITO_DO, NICHI_YASUMU])
T_NOT_MON = R('Temanmu menebak. Kerja paruh waktumu sebenarnya hari Rabu:',
              'Your friend guesses. Your part-time job is actually on Wednesday:',
              GETSU_Q, IIE_SUI, [NICHI_DESU, GETSU_OKI])

lesson(
    lambda: sesi(new=[nichi, do_], card=CARD_YOUBI,
                 sents=[ARUBAITO_DO, ARUBAITO_NANYOUBI, NICHI_YASUMU, DO_BENKYOU, NICHI_NANJI, NICHI_GORO, DO_NICHI_Q,
                        NICHI_DESU, TANAKA_DO, SHIGOTO_NANYOUBI, BENKYOU_NANYOUBI, RINA_NANYOUBI]),
    lambda: sesi(new=[getsu, sui],
                 sents=[GETSU_SUI, ARUBAITO_GETSU_SUI, SUI_YASUMU, GETSU_OKI, TOSHOKAN_SUI, GETSU_Q, IIE_SUI,
                        NICHI_GORO],
                 tasks=[T_JOB_DAY, T_WORK_DAYS, T_NOT_MON]),
)

# ---------- Paw 2: hari ini, kemarin, besok ----------
kyou = word('kyou', 'きょう', 'きょう', pos='day')
kanji_form('kyou', '今日')
kinou = word('kinou', 'きのう', 'きのう', pos='day')

KYOU_GETSU = S('今日は月曜日です。', 'Hari ini hari Senin.', 'Today is Monday.', [YOUBI])
KINOU_NICHI = S('きのうは日曜日でした。', 'Kemarin hari Minggu.', 'Yesterday was Sunday.', [DESHITA])
KYOU_NANYOUBI = S('今日は何曜日ですか。', 'Hari ini hari apa?', 'What day is it today?', [YOUBI])
KINOU_NANYOUBI = S('きのうは何曜日でしたか。', 'Kemarin hari apa?', 'What day was it yesterday?', [DESHITA])
KINOU_SUI = S('きのうは水曜日でした。', 'Kemarin hari Rabu.', 'Yesterday was Wednesday.', [DESHITA])
KINOU_ARUBAITO = S('きのうはアルバイトでした。', 'Kemarin ada kerja paruh waktu.', 'I had my part-time job yesterday.',
                   [DESHITA])
KINOU_DO_Q = S('きのうは土曜日でしたか。', 'Apakah kemarin hari Sabtu?', 'Was yesterday Saturday?', [DESHITA])
IIE_NICHI_DESHITA = S('いいえ、日曜日でした。', 'Bukan, hari Minggu.', 'No, it was Sunday.', [DESHITA],
                      context=('Jawaban untuk "Apakah kemarin hari Sabtu?"', 'Answer to "Was yesterday Saturday?"'))
KINOU_GETSU = S('きのうは月曜日でした。', 'Kemarin hari Senin.', 'Yesterday was Monday.', [DESHITA])
KINOU_ARUBAITO_Q = S('きのうはアルバイトでしたか。', 'Apakah kemarin ada kerja paruh waktu?',
                     'Did you have your part-time job yesterday?', [DESHITA])
NICHI_SHIGOTO_D = S('日曜日はしごとでした。', 'Hari Minggu ada kerja.', 'I had work on Sunday.', [DESHITA])
SHIGOTO_MADE_D = S('しごとは五時まででした。', 'Kerjanya sampai jam lima.', 'Work went until five.', [DESHITA])
BENKYOU_MADE_D = S('アルバイトは九時まででした。', 'Kerja paruh waktunya sampai jam sembilan.',
                   'My part-time job went until nine.', [DESHITA])
KINOU_HATARAKU_D = S('きのうはしごとでしたか。', 'Apakah kemarin ada kerja?', 'Did you have work yesterday?', [DESHITA])
KYOU_SHIGOTO = S('今日はしごとです。', 'Hari ini ada kerja.', 'I have work today.')
KYOU_BENKYOU = S('今日は午後べんきょうします。', 'Hari ini saya belajar siang nanti.', "I'm studying this afternoon.")

CARD_DESHITA = card('Nでした',
                    'Untuk hal yang sudah lewat, です menjadi でした: 今日は月曜日です, きのうは日曜日でした.',
                    'For the past, です becomes でした: 今日は月曜日です (today is Monday), きのうは日曜日でした '
                    '(yesterday was Sunday).',
                    [KINOU_NICHI, KINOU_SUI])

ashita = word('ashita', 'あした', 'あした', pos='day')
ka_ = word('kayoubi', '火曜日', 'かようび', pos='day')

ASHITA_KA = S('あしたは火曜日です。', 'Besok hari Selasa.', 'Tomorrow is Tuesday.', [YOUBI])
ASHITA_KA_Q = S('あしたは火曜日ですか。', 'Apakah besok hari Selasa?', 'Is tomorrow Tuesday?', [YOUBI])
ASHITA_HATARAKU_Q = S('あしたははたらきますか。', 'Apakah besok kamu kerja?', 'Are you working tomorrow?')
ASHITA_YASUMU = S('あしたは休みます。', 'Besok saya libur.', "I'm taking tomorrow off.")
ASHITA_NANJI = S('あしたは何時におきますか。', 'Besok kamu bangun jam berapa?', 'What time are you getting up tomorrow?')
ASHITA_GOJI = S('あしたは五時におきます。', 'Besok saya bangun jam lima.', "Tomorrow I'm getting up at five.")
KA_ARUBAITO = S('火曜日はアルバイトです。', 'Hari Selasa ada kerja paruh waktu.', 'I have my part-time job on Tuesday.')
HAI_HATARAKU = S('はい、はたらきます。', 'Ya, saya kerja.', 'Yes, I am.',
                 context=('Jawaban untuk "Apakah besok kamu kerja?"', 'Answer to "Are you working tomorrow?"'))

T_TODAY = R('Di kelas, guru bertanya. Hari ini hari Senin:', 'In class, the teacher asks. Today is Monday:',
            KYOU_NANYOUBI, KYOU_GETSU, [KINOU_NICHI, ASHITA_KA])
T_YESTERDAY = R('Temanmu bingung soal hari. Kemarin hari Minggu:', 'Your friend is mixed up about the days. Yesterday was Sunday:',
                KINOU_DO_Q, IIE_NICHI_DESHITA, [KYOU_GETSU, KINOU_ARUBAITO])
T_OFF_TOMORROW = R('Rekan kerjamu bertanya. Besok kamu libur:', 'Your coworker asks. You have tomorrow off:',
                   ASHITA_HATARAKU_Q, ASHITA_YASUMU, [HAI_HATARAKU, KA_ARUBAITO])

lesson(
    lambda: sesi(new=[kyou, kinou], card=CARD_DESHITA,
                 sents=[KYOU_GETSU, KINOU_NICHI, KYOU_NANYOUBI, KINOU_NANYOUBI, KINOU_SUI, KINOU_ARUBAITO, KINOU_DO_Q,
                        IIE_NICHI_DESHITA, KYOU_SHIGOTO, KYOU_BENKYOU, KINOU_HATARAKU_D, KINOU_GETSU,
                        KINOU_ARUBAITO_Q, NICHI_SHIGOTO_D, SHIGOTO_MADE_D, BENKYOU_MADE_D]),
    lambda: sesi(new=[ashita, ka_],
                 sents=[ASHITA_KA, ASHITA_KA_Q, ASHITA_HATARAKU_Q, ASHITA_YASUMU, ASHITA_NANJI, ASHITA_GOJI,
                        KA_ARUBAITO, HAI_HATARAKU, KINOU_SUI],
                 tasks=[T_TODAY, T_YESTERDAY, T_OFF_TOMORROW]),
)

# ---------- Paw 3: hari libur ----------
moku = word('mokuyoubi', '木曜日', 'もくようび', pos='day')
kin = word('kinyoubi', '金曜日', 'きんようび', pos='day')
yasumi = word('yasumi', 'やすみ', 'やすみ')
kanji_form('yasumi', '休み')

MOKU_YASUMI = S('木曜日は休みです。', 'Hari Kamis libur.', 'Thursday is a day off.')
YASUMI_NANYOUBI = S('休みは何曜日ですか。', 'Liburnya hari apa?', 'What day is your day off?')
KIN_YASUMI_Q = S('金曜日は休みですか。', 'Apakah hari Jumat libur?', 'Is Friday a day off?')
IIE_MOKU = S('いいえ、木曜日です。', 'Bukan, hari Kamis.', "No, it's Thursday.",
             context=('Jawaban untuk "Apakah hari Jumat libur?"', 'Answer to "Is Friday a day off?"'))
KINOU_YASUMI = S('きのうは休みでした。', 'Kemarin libur.', 'Yesterday was a day off.', [DESHITA])
ASHITA_YASUMI_JA = S('あしたは休みじゃないです。', 'Besok tidak libur.', "Tomorrow isn't a day off.", [JA])
GETSU_KIN = S('月曜日から金曜日まではたらきます。', 'Saya kerja dari hari Senin sampai Jumat.',
              'I work from Monday to Friday.')
KYOU_YASUMI = S('今日は休みです。', 'Hari ini libur.', 'Today is a day off.')

maishuu = word('maishuu', '毎週', 'まいしゅう', 'setiap minggu', 'every week', pos='time')

MAISHUU_DO = S('毎週土曜日ははたらきます。', 'Setiap hari Sabtu saya kerja.', 'I work every Saturday.')
MAISHUU_GETSU_YASUMI = S('毎週月曜日は休みです。', 'Setiap hari Senin libur.', "It's closed every Monday.")
MAISHUU_NANYOUBI = S('毎週何曜日に休みますか。', 'Setiap minggu kamu libur hari apa?', 'What day do you take off each week?')
MAISHUU_KIN = S('毎週金曜日に休みます。', 'Setiap minggu saya libur hari Jumat.', 'I take Friday off every week.')
YASUMI_DO_NICHI = S('休みは土曜日と日曜日です。', 'Liburnya hari Sabtu dan Minggu.', 'My days off are Saturday and Sunday.')
MAISHUU_BENKYOU = S('毎週木曜日にべんきょうします。', 'Setiap hari Kamis saya belajar.', 'I study every Thursday.')

T_ASK_OFF = SC('Kamu mau mengajak teman barumu jalan-jalan, tapi belum tahu hari liburnya. Kamu bertanya ...',
               "You want to ask your new friend out, but you don't know their day off. You ask ...",
               YASUMI_NANYOUBI, [KYOU_YASUMI, MOKU_YASUMI])
T_NOT_FRI = R('Rekan kerjamu bertanya. Kamu libur setiap hari Kamis:', 'Your coworker asks. You have every Thursday off:',
              KIN_YASUMI_Q, IIE_MOKU, [KYOU_YASUMI, MAISHUU_DO])
T_WEEKLY = R('Temanmu bertanya. Kamu libur setiap hari Jumat:', 'Your friend asks. You have Friday off every week:',
             MAISHUU_NANYOUBI, MAISHUU_KIN, [MAISHUU_BENKYOU, YASUMI_DO_NICHI])

lesson(
    lambda: sesi(new=[moku, kin, yasumi],
                 sents=[MOKU_YASUMI, YASUMI_NANYOUBI, KIN_YASUMI_Q, IIE_MOKU, KINOU_YASUMI, ASHITA_YASUMI_JA, GETSU_KIN,
                        KYOU_YASUMI]),
    lambda: sesi(new=[maishuu],
                 sents=[MAISHUU_DO, MAISHUU_GETSU_YASUMI, MAISHUU_NANYOUBI, MAISHUU_KIN, YASUMI_DO_NICHI, MAISHUU_BENKYOU,
                        KIN_YASUMI_Q],
                 tasks=[T_ASK_OFF, T_NOT_FRI, T_WEEKLY]),
)

# ---------- Paw 4: praktik, toko tutup hari apa? ----------
P_MISE_YASUMI_Q = S('すみません、このみせの休みは何曜日ですか。', 'Permisi, toko ini liburnya hari apa?',
                    'Excuse me, what day is this shop closed?', [KONO, NO])
P_MISE_SUI = S('休みは水曜日です。', 'Liburnya hari Rabu.', "We're closed on Wednesday.")
P_MISE_KARA = S('このみせは午前十一時から午後九時までです。', 'Toko ini buka dari jam sebelas pagi sampai jam sembilan malam.',
                'This shop is open from 11 a.m. to 9 p.m.', [KONO])
P_ASHITA_SUI_Q = S('あしたは水曜日ですか。', 'Apakah besok hari Rabu?', 'Is tomorrow Wednesday?')
P_HAI_SUI = S('はい、水曜日です。', 'Ya, hari Rabu.', "Yes, it's Wednesday.",
              context=('Jawaban untuk "Apakah besok hari Rabu?"', 'Answer to "Is tomorrow Wednesday?"'))
P_KYOU_KA = S('今日は火曜日ですね。', 'Hari ini hari Selasa, ya.', "Today's Tuesday, right?")
P_NICHI_KARA = S('日曜日は十時からです。', 'Hari Minggu buka mulai jam sepuluh.', 'On Sundays it opens at ten.')

hima = adj_na('hima', 'ひま')
P_HIMA_Q = S('土曜日はひまですか。', 'Apakah hari Sabtu kamu senggang?', 'Are you free on Saturday?')
P_HIMA_A = S('はい、ひまです。休みですから。', 'Ya, senggang. Karena libur.', "Yes, I'm free. It's my day off.")
P_HIMA_JA = S('今日はひまじゃないです。', 'Hari ini saya tidak senggang.', "I'm not free today.", [JA])

P_SHOP_DAY = SC('Kamu suka kedai okonomiyaki di dekat asrama. Kamu bertanya ke pemiliknya kapan kedainya libur ...',
                'You love the okonomiyaki shop near your dorm. You ask the owner when the shop is closed ...',
                P_MISE_YASUMI_Q, [YASUMI_NANYOUBI, MISE_KARA])
P_SHOP_HOURS = R('Pemilik kedai menunjuk papan jam buka. Temanmu bertanya:',
                 'The owner points at the opening hours sign. Your friend asks:',
                 S('このみせは何時からですか。', 'Toko ini buka mulai jam berapa?', 'What time does this shop open?', [KONO]),
                 S('午前十一時からです。', 'Mulai jam sebelas pagi.', 'From 11 a.m.',
                   context=('Jawaban untuk "Toko ini buka mulai jam berapa?"', 'Answer to "What time does this shop open?"')),
                 [P_MISE_SUI, P_NICHI_KARA])
P_TOMORROW_WED = R('Kedai itu libur hari Rabu. Temanmu bertanya. Besok memang hari Rabu:',
                   'The shop is closed on Wednesday. Your friend asks. Tomorrow is indeed Wednesday:',
                   P_ASHITA_SUI_Q, P_HAI_SUI, [ASHITA_KA, IIE_MOKU])
P_SUNDAY = SC('Kamu memberi tahu temanmu bahwa hari Minggu kedai itu buka mulai jam sepuluh ...',
              'You tell your friend the shop opens at ten on Sundays ...',
              P_NICHI_KARA, [MAISHUU_GETSU_YASUMI, KYOU_YASUMI])

lesson(
    lambda: sesi(new=[hima],
                 sents=[P_MISE_YASUMI_Q, P_MISE_SUI, P_MISE_KARA, P_HIMA_Q, P_HIMA_A, P_HIMA_JA, KYOU_NANYOUBI],
                 tasks=[P_SHOP_DAY, P_SHOP_HOURS, T_JOB_DAY, T_TODAY, T_ASK_OFF, T_NOT_MON]),
    lambda: sesi(sents=[P_ASHITA_SUI_Q, P_HAI_SUI, P_KYOU_KA, P_NICHI_KARA, KINOU_YASUMI, MAISHUU_DO],
                 tasks=[P_TOMORROW_WED, P_SUNDAY, T_YESTERDAY, T_NOT_FRI, T_WEEKLY, T_OFF_TOMORROW]),
)
end_unit()

# =====================================================================================================
unit('h-u4', 3, 'Akhir Pekanku', 'My Weekend',
     'Menceritakan apa yang kamu lakukan kemarin dan di akhir pekan',
     'Talk about what you did yesterday and on the weekend', [
         ('Bilang makan dan minum apa', 'Say what you eat and drink', 'pola'),
         ('Bercerita yang kemarin kamu lakukan', 'Tell what you did yesterday', 'pola'),
         ('Bilang tidak ke mana-mana', 'Say you stayed in', 'pola'),
         ('Praktik: obrolan Senin pagi', 'Practice: Monday morning chat', 'cerita'),
     ])

collect('テニス', '🎾', 'tenis', 'tennis', key='tenisu')
collect('サッカー', '⚽', 'sepak bola', 'soccer', key='sakkaa')
collect('しあい', '🏟️', 'pertandingan', 'match, game', key='shiai')
collect('コンサート', '🎤', 'konser', 'concert', key='konsaato')

word('eki', '駅', 'えき')
word('tomodachi', '友だち', 'ともだち')

WO = pattern('wo-tabemasu', 'NをVます', 'V N (を menandai yang dikenai)', 'V N (を marks the object)', 'ごはんをたべます')
MASHITA = pattern('mashita', 'Vました', 'V (lampau, sopan)', 'V-ed (past, polite)', 'ねました')
MASENDESHITA = pattern('masendeshita', 'Vませんでした', 'tidak V (lampau, sopan)', "didn't V (past, polite)",
                       'べんきょうしませんでした')
DE_BASHO = pattern('de-basho', 'N(tempat)でVます', 'V di N', 'V at N', 'うちでテレビをみます')
form_pattern('verb', 'past', MASHITA)
form_pattern('verb', 'pastneg', MASENDESHITA)
spare('を', WO)
spare('で', DE_BASHO)

# ---------- Paw 1: makan dan minum ----------
taberu = verb('tabemasu', '食べる', 'たべる', 'ru', emoji='🍽️')
nomu = verb('nomimasu', '飲む', 'のむ', 'u', emoji='🥤')

GOHAN_TABE = S('ごはんを食べます。', 'Saya makan nasi.', 'I eat rice.', [WO])
NANI_TABE = S('何を食べますか。', 'Kamu makan apa?', 'What are you eating?', [WO])
MIZU_NOMI = S('みずを飲みます。', 'Saya minum air.', 'I drink water.', [WO])
NANI_NOMI = S('何を飲みますか。', 'Kamu minum apa?', 'What will you drink?', [WO])
OCHA_Q = S('おちゃを飲みますか。', 'Apakah kamu minum teh?', 'Will you have some tea?', [WO])
HAI_OCHA = S('はい、おちゃを飲みます。', 'Ya, saya minum teh.', "Yes, I'll have tea.", [WO])
UDON_TABE = S('うどんを食べます。', 'Saya makan udon.', "I'll have udon.", [WO])
KOOHII_NOMI = S('毎朝コーヒーを飲みます。', 'Setiap pagi saya minum kopi.', 'I drink coffee every morning.', [WO])
SUSHI_TABE_Q = S('すしを食べますか。', 'Apakah kamu makan sushi?', 'Do you eat sushi?')

CARD_WO = card('NをVます',
               'Benda yang dimakan, diminum, atau dikenai ditandai を (dibaca "o"): ごはんを食べます.',
               'The thing you eat, drink, or act on is marked with を (read "o"): ごはんを食べます.',
               [GOHAN_TABE, MIZU_NOMI])

hirugohan = word('hirugohan', 'ひるごはん')

HIRU_NANI = S('ひるごはんは何を食べますか。', 'Makan siangnya kamu makan apa?', 'What are you having for lunch?')
HIRU_RAAMEN = S('ひるごはんはラーメンを食べます。', 'Makan siangnya saya makan ramen.', "I'm having ramen for lunch.")
HIRU_NANJI = S('ひるごはんは何時ですか。', 'Makan siangnya jam berapa?', "What time is lunch?")
HIRU_JUUNIJI = S('ひるごはんは十二時半です。', 'Makan siangnya jam setengah satu.', 'Lunch is at twelve thirty.')
HIRU_SUSHI_Q = S('ひるごはんはすしですか。', 'Apakah makan siangnya sushi?', 'Is lunch sushi?')
JUUSU_NOMI = S('ジュースを飲みます。', 'Saya minum jus.', "I'll drink juice.", [WO])
NANIMO_JA = S('ひるごはんはおにぎりです。', 'Makan siangnya onigiri.', "Lunch is onigiri.")

T_WHAT_DRINK = R('Di rumah temanmu, dia bertanya. Kamu mau teh:', "At your friend's place, they ask. You want tea:",
                 NANI_NOMI, HAI_OCHA, [UDON_TABE, MIZU_NOMI])
T_LUNCH = R('Rekan kerjamu bertanya. Kamu mau makan ramen siang ini:', 'Your coworker asks. You want ramen for lunch:',
            HIRU_NANI, HIRU_RAAMEN, [HIRU_JUUNIJI, NANIMO_JA])
T_COFFEE = SC('Temanmu heran kamu tidak mengantuk pagi-pagi. Kamu menjelaskan bahwa setiap pagi kamu minum kopi ...',
              "Your friend wonders why you're never sleepy in the morning. You explain you drink coffee every morning ...",
              KOOHII_NOMI, [JUUSU_NOMI, OCHA_Q])

lesson(
    lambda: sesi(new=[taberu, nomu], card=CARD_WO,
                 sents=[GOHAN_TABE, NANI_TABE, MIZU_NOMI, NANI_NOMI, OCHA_Q, HAI_OCHA, UDON_TABE, KOOHII_NOMI,
                        SUSHI_TABE_Q]),
    lambda: sesi(new=[hirugohan],
                 sents=[HIRU_NANI, HIRU_RAAMEN, HIRU_NANJI, HIRU_JUUNIJI, HIRU_SUSHI_Q, JUUSU_NOMI, NANIMO_JA, NANI_NOMI],
                 tasks=[T_WHAT_DRINK, T_LUNCH, T_COFFEE]),
)

# ---------- Paw 2: yang kemarin kamu lakukan ----------
miru = verb('mimasu', '見る', 'みる', 'ru')
eiga = word('eiga', 'えいが')

KINOU_EIGA = S('きのうえいがを見ました。', 'Kemarin saya menonton film.', 'I watched a movie yesterday.', [MASHITA])
KINOU_NANI_TABE = S('きのう何を食べましたか。', 'Kemarin kamu makan apa?', 'What did you eat yesterday?', [MASHITA])
KINOU_RAAMEN = S('きのうラーメンを食べました。', 'Kemarin saya makan ramen.', 'I had ramen yesterday.', [MASHITA])
KINOU_NE_JUUJI = S('きのう十時にねました。', 'Kemarin saya tidur jam sepuluh.', 'I went to bed at ten yesterday.', [MASHITA])
KINOU_OKI_Q = S('きのう何時にねましたか。', 'Kemarin kamu tidur jam berapa?', 'What time did you go to bed yesterday?',
                [MASHITA])
TEREBI_MI = S('テレビを見ます。', 'Saya menonton TV.', 'I watch TV.')
EIGA_Q = S('えいがを見ますか。', 'Apakah kamu menonton film?', 'Do you watch movies?')
KINOU_BENKYOU = S('きのうは七時までべんきょうしました。', 'Kemarin saya belajar sampai jam tujuh.',
                  'I studied until seven yesterday.', [MASHITA])

CARD_MASHITA = card('Vました',
                    'Untuk kegiatan yang sudah lewat, ます menjadi ました: 見ます, 見ました (sudah menonton).',
                    'For things already done, ます becomes ました: 見ます (watch), 見ました (watched).',
                    [KINOU_EIGA, KINOU_RAAMEN])

suru = verb('shimasu', 'する', 'する', 'suru')
shuumatsu = word('shuumatsu', 'しゅうまつ', pos='time')

SHUUMATSU_NANI = S('しゅうまつは何をしましたか。', 'Akhir pekan kamu ngapain?', 'What did you do on the weekend?')
SHUUMATSU_EIGA = S('しゅうまつはえいがを見ました。', 'Akhir pekan saya menonton film.', 'I watched a movie on the weekend.')
SHUUMATSU_BENKYOU = S('しゅうまつはべんきょうしました。', 'Akhir pekan saya belajar.', 'I studied on the weekend.')
NICHI_NANI = S('日曜日に何をしますか。', 'Hari Minggu kamu mau ngapain?', 'What are you doing on Sunday?')
SHUUMATSU_ARUBAITO = S('しゅうまつはアルバイトをしました。', 'Akhir pekan saya kerja paruh waktu.',
                       'I worked my part-time job on the weekend.')
DO_EIGA = S('土曜日にえいがを見ます。', 'Hari Sabtu saya menonton film.', "I'm watching a movie on Saturday.")
SHUUMATSU_NE = S('しゅうまつは十時までねました。', 'Akhir pekan saya tidur sampai jam sepuluh.',
                 'I slept until ten on the weekend.')

T_WEEKEND = R('Senin pagi, rekan kerjamu bertanya. Akhir pekan kamu menonton film:',
              'Monday morning, your coworker asks. You watched a movie on the weekend:',
              SHUUMATSU_NANI, SHUUMATSU_EIGA, [DO_EIGA, EIGA_Q])
T_ATE = R('Temanmu bertanya. Kemarin kamu makan ramen:', 'Your friend asks. You had ramen yesterday:',
          KINOU_NANI_TABE, KINOU_RAAMEN, [HIRU_RAAMEN, UDON_TABE])
T_SLEPT_IN = SC('Temanmu menelepon jam sembilan Minggu pagi dan kamu belum bangun. Kamu menjelaskan bahwa akhir pekan kamu '
                'tidur sampai jam sepuluh ...',
                "Your friend calls at nine on Sunday morning and you're still in bed. You explain that on the weekend you "
                'slept until ten ...',
                SHUUMATSU_NE, [KINOU_NE_JUUJI, SHUUMATSU_BENKYOU])

lesson(
    lambda: sesi(new=[miru, eiga], card=CARD_MASHITA,
                 sents=[KINOU_EIGA, KINOU_NANI_TABE, KINOU_RAAMEN, KINOU_NE_JUUJI, KINOU_OKI_Q, TEREBI_MI, EIGA_Q,
                        KINOU_BENKYOU]),
    lambda: sesi(new=[suru, shuumatsu],
                 sents=[SHUUMATSU_NANI, SHUUMATSU_EIGA, SHUUMATSU_BENKYOU, NICHI_NANI, SHUUMATSU_ARUBAITO, DO_EIGA,
                        SHUUMATSU_NE, KINOU_OKI_Q],
                 tasks=[T_WEEKEND, T_ATE, T_SLEPT_IN]),
)

# ---------- Paw 3: tidak ke mana-mana ----------
nanimo = word('nanimo', '何も', 'なにも', pos='exp')

NANIMO_SHIMASEN = S('しゅうまつは何もしませんでした。', 'Akhir pekan saya tidak ngapa-ngapain.',
                    "I didn't do anything on the weekend.", [MASENDESHITA])
KINOU_BENKYOU_NEG = S('きのうはべんきょうしませんでした。', 'Kemarin saya tidak belajar.', "I didn't study yesterday.",
                      [MASENDESHITA])
NANIMO_TABE = S('けさは何も食べませんでした。', 'Tadi pagi saya tidak makan apa pun.', "I didn't eat anything this morning.",
                [MASENDESHITA])
KINOU_HATARAKU_Q = S('きのうははたらきましたか。', 'Apakah kemarin kamu kerja?', 'Did you work yesterday?')
IIE_HATARAKU_NEG = S('いいえ、はたらきませんでした。', 'Tidak, saya tidak kerja.', "No, I didn't.", [MASENDESHITA],
                     context=('Jawaban untuk "Apakah kemarin kamu kerja?"', 'Answer to "Did you work yesterday?"'))
EIGA_MINAI = S('しゅうまつはテレビも見ませんでした。', 'Akhir pekan saya juga tidak menonton TV.',
               "I didn't even watch TV on the weekend.", [MASENDESHITA])
NANIMO_NOMI = S('何も飲みませんでした。', 'Saya tidak minum apa pun.', "I didn't drink anything.", [MASENDESHITA])

CARD_MASENDESHITA = card('Vませんでした',
                         'Kegiatan yang tidak jadi dilakukan: ません + でした. 何も + ません artinya "tidak ... apa pun".',
                         "For things you didn't do: ません + でした. 何も with ません means \"not ... anything\".",
                         [NANIMO_SHIMASEN, KINOU_BENKYOU_NEG])

uchi = word('uchi', 'うち')
kouen = word('kouen', 'こうえん', meaning='taman', english='park', emoji='🏞️')

UCHI_TEREBI = S('うちでテレビを見ました。', 'Saya menonton TV di rumah.', 'I watched TV at home.', [DE_BASHO])
KOUEN_BENTOU = S('こうえんでおにぎりを食べました。', 'Saya makan onigiri di taman.', 'I ate onigiri in the park.',
                 [DE_BASHO])
DOKO_TABE = S('どこでひるごはんを食べますか。', 'Kamu makan siang di mana?', 'Where do you have lunch?', [DE_BASHO])
UCHI_TABE = S('うちで食べます。', 'Saya makan di rumah.', 'I eat at home.', [DE_BASHO])
TOSHOKAN_BENKYOU = S('としょかんでべんきょうしました。', 'Saya belajar di perpustakaan.', 'I studied at the library.',
                     [DE_BASHO])
UCHI_NANIMO = S('しゅうまつはうちでべんきょうしました。', 'Akhir pekan saya belajar di rumah.', 'I studied at home on the weekend.')
KOUEN_DOKO = S('すみません、こうえんはどこですか。', 'Permisi, tamannya di mana?', 'Excuse me, where is the park?', [DOKO])

T_NOTHING = R('Senin pagi, temanmu bertanya. Kamu cuma bermalas-malasan:', "Monday morning, your friend asks. You just lazed around:",
              SHUUMATSU_NANI, NANIMO_SHIMASEN, [SHUUMATSU_EIGA, KINOU_BENKYOU_NEG])
T_NO_BREAKFAST = SC('Perutmu berbunyi saat rapat jam sepuluh. Kamu menjelaskan bahwa tadi pagi kamu tidak makan apa pun ...',
                    "Your stomach growls during the ten o'clock meeting. You explain you didn't eat anything this morning ...",
                    NANIMO_TABE, [NANIMO_NOMI, UCHI_TABE])
T_WHERE_LUNCH = R('Rekan barumu bertanya. Kamu selalu makan siang di rumah:', 'A new coworker asks. You always have lunch at home:',
                  DOKO_TABE, UCHI_TABE, [KOUEN_BENTOU, HIRU_RAAMEN])

lesson(
    lambda: sesi(new=[nanimo], card=CARD_MASENDESHITA,
                 sents=[NANIMO_SHIMASEN, KINOU_BENKYOU_NEG, NANIMO_TABE, KINOU_HATARAKU_Q, IIE_HATARAKU_NEG, EIGA_MINAI,
                        NANIMO_NOMI, SHUUMATSU_BENKYOU]),
    lambda: sesi(new=[uchi, kouen],
                 sents=[UCHI_TEREBI, KOUEN_BENTOU, DOKO_TABE, UCHI_TABE, TOSHOKAN_BENKYOU, UCHI_NANIMO, KOUEN_DOKO],
                 tasks=[T_NOTHING, T_NO_BREAKFAST, T_WHERE_LUNCH]),
)

# ---------- Paw 4: praktik, obrolan Senin pagi ----------
P_GETSU_ASA = S('おはようございます。しゅうまつは何をしましたか。', 'Selamat pagi. Akhir pekan kamu ngapain?',
                'Good morning. What did you do on the weekend?')
P_DO_EIGA = S('土曜日にえいがを見ました。日曜日はうちでねました。', 'Hari Sabtu saya menonton film. Hari Minggu saya tidur di rumah.',
              'I watched a movie on Saturday. I slept in at home on Sunday.')
P_DOKO_EIGA_Q = S('どこでえいがを見ましたか。', 'Kamu menonton film di mana?', 'Where did you watch the movie?')
P_EKI_EIGA = S('駅のちかくで見ました。', 'Saya menontonnya di dekat stasiun.', 'I watched it near the station.')
P_TANAKA_Q = S('たなかさんは？', 'Kalau Pak Tanaka?', 'How about you, Mr. Tanaka?')
tsukareru = verb('tsukaremasu', 'つかれる', 'つかれる', 'ru', 'lelah', 'get tired', '😮‍💨')
asobu = verb('asobimasu', 'あそぶ', 'あそぶ', 'u')
P_TSUKARE = S('つかれましたか。', 'Kamu capek?', 'Are you tired?')
P_TSUKARE_A = S('はい、しゅうまつはアルバイトでしたから、つかれました。', 'Iya, akhir pekan saya kerja paruh waktu, jadi capek.',
                'Yes, I had my part-time job on the weekend, so I got tired.')
P_TSUKARE_TA = S('きのうはつかれました。', 'Kemarin saya capek.', 'I was tired yesterday.')
P_ASOBU = S('日曜日はともだちとあそびました。', 'Hari Minggu saya main dengan teman.', 'I hung out with friends on Sunday.')
P_ASOBU_Q = S('こうえんであそびましたか。', 'Kamu main di taman?', 'Did you play in the park?')
P_ASOBU_KODOMO = S('こうえんであそびます。', 'Saya main di taman.', 'I play in the park.')

P_MONDAY = R('Senin pagi di kantor, Pak Tanaka menyapamu:', 'Monday morning at the office, Mr. Tanaka greets you:',
             P_GETSU_ASA, P_DO_EIGA, [NANIMO_NOMI, NICHI_NANI])
P_ASK_BACK = SC('Kamu sudah bercerita. Sekarang kamu balik bertanya ke Pak Tanaka ...',
                "You've told your story. Now you ask Mr. Tanaka back ...",
                P_TANAKA_Q, [P_DOKO_EIGA_Q, SHUUMATSU_NE])
P_WHERE_MOVIE = R('Pak Tanaka tertarik dengan filmnya dan bertanya:', 'Mr. Tanaka is curious about the movie and asks:',
                  P_DOKO_EIGA_Q, P_EKI_EIGA, [UCHI_TEREBI, TOSHOKAN_BENKYOU])

lesson(
    lambda: sesi(new=[tsukareru],
                 sents=[P_GETSU_ASA, P_DO_EIGA, P_TANAKA_Q, P_TSUKARE, P_TSUKARE_A, P_TSUKARE_TA, HIRU_NANI],
                 tasks=[P_MONDAY, P_ASK_BACK, T_WEEKEND, T_WHAT_DRINK, T_NOTHING, T_SLEPT_IN]),
    lambda: sesi(new=[asobu],
                 sents=[P_DOKO_EIGA_Q, P_EKI_EIGA, P_ASOBU, P_ASOBU_Q, P_ASOBU_KODOMO, SHUUMATSU_ARUBAITO, MIZU_NOMI],
                 tasks=[P_WHERE_MOVIE, T_ATE, T_LUNCH, T_NO_BREAKFAST, T_WHERE_LUNCH, T_COFFEE]),
)
end_unit()

stage_exam(3)
checkpoint(3)
