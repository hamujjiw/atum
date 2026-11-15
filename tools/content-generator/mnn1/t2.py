# Tahap 2: Unit 3 (bab 4, waktu dan kata kerja) dan Unit 4 (bab 5 dan 6, pergi dan kegiatan). Unit 3 menamatkan kana
# (LETTER_UNITS di core.py) dan masih tanpa kanji; kanji mulai dipakai di Unit 4 (KANJI_START).
from core import *
from t1 import (KA, WD, JA, NO, MO, SAN, KOKO, DOKO, HAI_SOU, R_TOMO)

city('hiroshima', 'Hiroshima', '広島', 'ひろしま',
     'Dasar: kegiatan sehari-hari, jam dan hari, suka dan bisa, minta tolong, dan kanji yang paling umum.',
     'The basics: daily routines, times and days, likes and skills, asking for help, and the most common kanji.',
     level=('Dasar', 'Basics'),
     can=[('Bercerita kegiatan sehari-hari', 'Talk about your daily routine'),
          ('Menyebut jam, hari, dan berapa lama', 'Say times, days, and how long things take'),
          ('Bilang suka, bisa, dan ingin', 'Say what you like, can do, and want'),
          ('Minta tolong dan minta izin', 'Ask for help and ask permission'),
          ('Membaca kanji yang paling umum', 'Read the most common kanji')])

stage(2, 'Jam dan Hari', 'Time and Days',
      'Angka, jam, hari, dan kata kerja sopan untuk bercerita kegiatan sehari-hari, sambil menamatkan kana.',
      'Numbers, time, days, and polite verbs to talk about your daily routine, while finishing kana.', 'jago-waktu')

KAN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
JI = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ',
      'じゅうにじ']
for _n in range(1, 13):
    gloss(f'{KAN[_n]}時', JI[_n], f'jam {_n}', f"{_n} o'clock")
for _jp, _kana, _n in (('五分', 'ごふん', 5), ('十分', 'じゅっぷん', 10), ('十五分', 'じゅうごふん', 15),
                       ('二十分', 'にじゅっぷん', 20), ('三十分', 'さんじゅっぷん', 30), ('四十五分', 'よんじゅうごふん', 45)):
    gloss(_jp, _kana, f'{_n} menit', f'{_n} minutes')

# =====================================================================================================
unit('u3', 2, 'Jam Berapa?', 'What Time Is It?',
     'Menyebut angka, bertanya dan menjawab jam, dan bilang hari ini libur',
     'Say numbers, ask and tell the time, and say when you have a day off', [
         ('Angka', 'Numbers', 'pola'),
         ('Jam berapa?', 'What time is it?', 'pola'),
         ('Latihan angka dan jam', 'Numbers and time practice', 'campur'),
         ('Jam berapa sekarang?', 'What time is it now?', 'cerita'),
     ])

# Bentuk kanji (tugas 19): mulai unit ini kata berikut ditulis dengan kanji, sebelumnya kana.
kanji_form('nihon', '日本')
kanji_form('hon', '本')
kanji_form('mizu', '水')
kanji_form('watashi', '私')
kanji('本', 'buku; asal', 'book; origin', 'ホン', 'もと')
kanji('私', 'saya', None, 'シ', 'わたし、わたくし')

# Kelompok pengecoh untuk kata Hiroshima (dulu di kota1/f1.py sampai f4.py).
fill_group('いち', 'さん', 'よん', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう')
fill_group('きょう', 'あした', 'きのう')
fill_group('学校', '駅', 'スーパー', 'ぎんこう', 'こうえん', 'びょういん', 'デパート', 'としょかん', 'えいがかん')
fill_group('毎日', '毎朝', '毎週')
TO = 'pattern:to'  # dikenalkan di Fukuoka Unit 13 (kota1/g7.py)
IMA = pattern('ima-nanji', 'いま〜じです', 'Sekarang jam ~', "It's ~ o'clock now", 'いまなんじですか')
MASU = pattern('masu', 'Vます', 'kata kerja bentuk sopan', 'polite verb form', 'まいにちべんきょうします')
JINI = pattern('ji-ni', 'N(waktu)にVます', 'V pada waktu N', 'V at time N', 'しちじにおきます')
MASEN = pattern('masen', 'Vません', 'tidak V (sopan)', "don't V (polite)", 'はたらきません')
MASHITA = pattern('mashita', 'Vました', 'V (lampau, sopan)', 'V-ed (past, polite)', 'ねました')
MASENDESHITA = pattern('masendeshita', 'Vませんでした', 'tidak V (lampau, sopan)', "didn't V (past, polite)",
                       'べんきょうしませんでした')
YOUBI = pattern('youbi', 'Nは〜ようびです', 'N hari ~', 'N is ~day', 'きょうはげつようびです')
KARAMADE = pattern('kara-made', 'N1からN2まで', 'dari N1 sampai N2', 'from N1 to N2', 'くじからごじまで')
DESHITA = pattern('deshita', 'Nでした', 'N (lampau, sopan)', 'was N (polite)', 'やすみでした')
NE = pattern('ne', '〜ね', '..., ya (mengajak setuju)', '..., right? (asking to agree)', 'たいへんですね')
form_pattern('noun', 'past', DESHITA)
form_pattern('noun', 'pastneg', DESHITA)
form_pattern('verb', 'neg', MASEN)
form_pattern('verb', 'past', MASHITA)
form_pattern('verb', 'pastneg', MASENDESHITA)
spare('と', TO)
spare('に', JINI)
spare('から', KARAMADE)
spare('まで', KARAMADE)
spare('ね', NE)
needs('でした', DESHITA)

# ---------- Pelajaran 1: angka ----------
ichi = word('ichi', '一', 'いち')
ni = word('ni', '二', 'に')
san = word('san-3', '三', 'さん')
yon = word('yon', '四', 'よん')
go = word('go', '五', 'ご')
roku = word('roku', '六', 'ろく')
nana = word('nana', '七', 'なな')
hachi = word('hachi', '八', 'はち')
kyuu = word('kyuu', '九', 'きゅう')
for _w in (ichi, ni, san, yon, go, roku, nana, hachi, kyuu):
    POS[_w] = 'num'

N_ICHI_NI = S('一と二です。', 'Satu dan dua.', 'One and two.', [TO])
N_SAN = S('これは三です。', 'Ini tiga.', 'This is three.', [WD])
N_ICHI_Q = S('これは一ですか。', 'Apakah ini satu?', 'Is this one?', [WD, KA])
N_IIE_SAN = S('いいえ、三です。', 'Bukan, tiga.', "No, it's three.")
N_SORE_NI = S('それは二です。', 'Itu dua.', "That's two.", [WD])
N_YON_GO = S('四と五です。', 'Empat dan lima.', 'Four and five.', [TO])
N_ROKU_Q = S('それは六ですか。', 'Apakah itu enam?', 'Is that six?', [WD, KA])
N_HAI_ROKU = S('はい、六です。', 'Ya, enam.', "Yes, it's six.")
N_YON_NEG = S('これは四じゃないです。', 'Ini bukan empat.', "This isn't four.", [JA])
N_GO = S('あれは五です。', 'Yang di sana itu lima.', 'That over there is five.', [WD])
N_NANA_HACHI = S('七と八です。', 'Tujuh dan delapan.', 'Seven and eight.', [TO])
N_KYUU_Q = S('あれは九ですか。', 'Apakah yang di sana itu sembilan?', 'Is that over there nine?', [WD, KA])
N_IIE_NANA = S('いいえ、七です。', 'Bukan, tujuh.', "No, it's seven.")
N_HACHI_NEG = S('それは八じゃないです。', 'Itu bukan delapan.', "That isn't eight.", [JA])
N_ROKU_TO_KYUU = S('六と九です。', 'Enam dan sembilan.', 'Six and nine.', [TO])

CARD_TO = card('N1とN2',
               'と menyambung dua kata benda, artinya "dan": いちとに satu dan dua.',
               'と joins two nouns and means "and": いちとに is one and two.',
               [N_ICHI_NI, N_YON_GO])

lesson(
    lambda: sesi(new=[ichi, ni, san], card=CARD_TO,
                 sents=[N_ICHI_NI, N_SAN, N_ICHI_Q, N_IIE_SAN, N_SORE_NI]),
    lambda: sesi(new=[yon, go, roku],
                 sents=[N_YON_GO, N_ROKU_Q, N_HAI_ROKU, N_YON_NEG, N_GO, N_SAN]),
    lambda: sesi(new=[nana, hachi, kyuu],
                 sents=[N_NANA_HACHI, N_KYUU_Q, N_IIE_NANA, N_HACHI_NEG, N_ROKU_TO_KYUU, N_SORE_NI],
                 extra=[change(N_GO, 'neg')]),
)

# ---------- Pelajaran 2: jam berapa? ----------
juu = word('juu', '十', 'じゅう')
POS[juu] = 'num'
ima = word('ima', '今', 'いま', pos='time')
nanji = word('nanji', '何時', 'なんじ', pos='q')
han = word('han', '半', 'はん', emoji='🌓')
gozen = word('gozen', '午前', 'ごぜん', pos='ampm')
gogo = word('gogo', '午後', 'ごご', pos='ampm')
kyou = word('kyou', 'きょう', 'きょう', pos='day')
kanji_form('kyou', '今日')
ashita = word('ashita', 'あした', 'あした', pos='day')
yasumi = word('yasumi', 'やすみ', 'やすみ')
kanji_form('yasumi', '休み')

N_KYUU_JUU = S('九と十です。', 'Sembilan dan sepuluh.', 'Nine and ten.', [TO])
IMA_NANJI = S('今何時ですか。', 'Jam berapa sekarang?', 'What time is it now?', [IMA])
SANJI = S('三時です。', 'Jam tiga.', "It's three o'clock.", [IMA])
IMA_JUUJI = S('今十時です。', 'Sekarang jam sepuluh.', "It's ten o'clock now.", [IMA])
IMA_YOJI_Q = S('今四時ですか。', 'Apakah sekarang jam empat?', "Is it four o'clock now?", [IMA, KA])
IIE_GOJI = S('いいえ、五時です。', 'Bukan, jam lima.', "No, it's five o'clock.", [IMA])
SHICHIJI_HAN = S('七時半です。', 'Jam tujuh lewat tiga puluh.', "It's seven thirty.", [IMA])
GOZEN_KUJI = S('午前九時です。', 'Jam sembilan pagi.', "It's 9 a.m.", [IMA])
GOGO_NIJI = S('午後二時です。', 'Jam dua siang.', "It's 2 p.m.", [IMA])
IMA_GOGO = S('今午後六時半です。', 'Sekarang jam enam lewat tiga puluh sore.', "It's 6:30 p.m. now.", [IMA])
GOZEN_Q = S('午前十一時ですか。', 'Apakah jam sebelas pagi?', 'Is it 11 a.m.?', [IMA, KA])
IIE_GOGO = S('いいえ、午後です。', 'Bukan, siang hari.', "No, it's p.m.")
KYOU_YASUMI = S('きょうはやすみです。', 'Hari ini libur.', 'Today is a day off.', [WD])
ASHITA_YASUMI_Q = S('あしたはやすみですか。', 'Apakah besok libur?', 'Is tomorrow a day off?', [WD, KA])
ASHITA_NEG = S('いいえ、あしたはやすみじゃないです。', 'Tidak, besok tidak libur.', "No, tomorrow isn't a day off.",
               [JA])
JUUJI_JUPPUN = S('十時十分です。', 'Jam sepuluh lewat sepuluh.', "It's ten past ten.", [IMA])
IMA_SANJI_GOFUN = S('今三時五分です。', 'Sekarang jam tiga lewat lima.', "It's 3:05 now.", [IMA])
KYOU_GOGO_YASUMI = S('きょうの午後はやすみです。', 'Siang ini libur.', 'This afternoon is free.', [NO, WD])

CARD_IMA = card('いま〜じです',
                'Jam disebut dengan angka + じ. Jam 4, 7, dan 9 dibaca よじ, しちじ, dan くじ. はん artinya lewat tiga puluh menit.',
                "Hours are a number + じ. 4, 7, and 9 o'clock are read よじ, しちじ, and くじ. はん means half past.",
                [IMA_NANJI, SANJI])

lesson(
    lambda: sesi(new=[juu, ima, nanji], card=CARD_IMA,
                 sents=[N_KYUU_JUU, IMA_NANJI, SANJI, IMA_JUUJI, IMA_YOJI_Q, IIE_GOJI]),
    lambda: sesi(new=[han, gozen, gogo],
                 sents=[SHICHIJI_HAN, GOZEN_KUJI, GOGO_NIJI, IMA_GOGO, GOZEN_Q, IIE_GOGO, IMA_NANJI]),
    lambda: sesi(new=[kyou, ashita, yasumi],
                 sents=[KYOU_YASUMI, ASHITA_YASUMI_Q, ASHITA_NEG, JUUJI_JUPPUN, IMA_SANJI_GOFUN, KYOU_GOGO_YASUMI],
                 extra=[change(KYOU_YASUMI, 'neg')]),
)


@exam_extra
def _s_ima(s):
    scene(s, 'Kamu mau tahu sekarang jam berapa.', 'You want to know what time it is.', IMA_NANJI,
          [SANJI, ASHITA_YASUMI_Q])


@exam_extra
def _r_ima(s):
    reply(s, 'Temanmu bertanya. Jam menunjukkan 7.30:', 'Your friend asks. The clock says 7:30:', IMA_NANJI,
          SHICHIJI_HAN, [GOZEN_KUJI, IIE_GOJI])


# ---------- Pelajaran 3: latihan angka dan jam ----------
@exam_extra
def _r_yoji(s):
    reply(s, 'Temanmu bertanya. Jam menunjukkan 5.00:', 'Your friend asks. The clock says 5:00:', IMA_YOJI_Q,
          IIE_GOJI, [SANJI, SHICHIJI_HAN])


@exam_extra
def _r_ashita_yasumi(s):
    reply(s, 'Rekan kerjamu bertanya. Besok kamu tetap kerja:', 'Your coworker asks. You still work tomorrow:',
          ASHITA_YASUMI_Q, ASHITA_NEG, [KYOU_YASUMI, GOZEN_KUJI])


def _r_roku(s):
    reply(s, 'Temanmu menunjuk sebuah angka dan bertanya. Angka itu memang enam:',
          'Your friend points at a number and asks. It really is six:', N_ROKU_Q, N_HAI_ROKU, [N_IIE_NANA, N_GO])


def _r_kyuu(s):
    reply(s, 'Temanmu menunjuk angka di papan. Angka itu tujuh:', 'Your friend points at a number on the board. It is seven:',
          N_KYUU_Q, N_IIE_NANA, [N_HAI_ROKU, N_SAN])


lesson(
    lambda: sesi(sents=[N_ICHI_NI, N_SAN, N_YON_GO, N_ROKU_Q, N_HAI_ROKU, N_NANA_HACHI, N_KYUU_Q, N_IIE_NANA,
                        N_YON_NEG, N_KYUU_JUU],
                 extra=[_r_roku, change(N_SAN, 'neg')]),
    lambda: sesi(sents=[IMA_NANJI, SANJI, IMA_JUUJI, SHICHIJI_HAN, GOZEN_KUJI, GOGO_NIJI, JUUJI_JUPPUN,
                        IMA_SANJI_GOFUN, IMA_YOJI_Q, IIE_GOJI],
                 extra=[_r_yoji, _r_ima]),
    lambda: sesi(sents=[KYOU_YASUMI, ASHITA_YASUMI_Q, ASHITA_NEG, KYOU_GOGO_YASUMI, IMA_GOGO, GOZEN_Q, IIE_GOGO,
                        N_ROKU_TO_KYUU, N_HACHI_NEG, N_SORE_NI],
                 extra=[_r_kyuu, _r_ashita_yasumi]),
)


# ---------- Pelajaran 4: jam berapa sekarang? ----------
def _r_juuji(s):
    reply(s, 'Di stasiun, seseorang bertanya jam berapa. Jam menunjukkan 10.10:',
          'At the station, someone asks the time. The clock says 10:10:', IMA_NANJI, JUUJI_JUPPUN,
          [IMA_SANJI_GOFUN, GOGO_NIJI])


def _r_gogo(s):
    reply(s, 'Temanmu bertanya. Sekarang sudah lewat tengah hari:', "Your friend asks. It's already past noon:", GOZEN_Q,
          IIE_GOGO, [GOZEN_KUJI, SANJI])


def _s_gogo_yasumi(s):
    scene(s, 'Kamu memberi tahu temanmu bahwa siang ini kamu libur.', 'You tell your friend you are free this afternoon.',
          KYOU_GOGO_YASUMI, [ASHITA_YASUMI_Q, IMA_NANJI])


def _s_rokuji_han(s):
    scene(s, 'Kamu bilang ke temanmu sekarang jam setengah tujuh sore.', "You tell your friend it's 6:30 p.m. now.",
          IMA_GOGO, [GOZEN_KUJI, SHICHIJI_HAN])


def _s_yasumi(s):
    scene(s, 'Kamu bilang ke rekan kerjamu bahwa hari ini kamu libur.', 'You tell your coworker you have today off.',
          KYOU_YASUMI, [ASHITA_YASUMI_Q, IMA_JUUJI])


lesson(
    lambda: sesi(sents=[IMA_NANJI, SANJI, IMA_JUUJI, JUUJI_JUPPUN, IMA_SANJI_GOFUN, IIE_GOJI, IMA_YOJI_Q],
                 extra=[_s_ima, _r_juuji, _r_yoji]),
    lambda: sesi(sents=[GOZEN_Q, IIE_GOGO, IMA_GOGO, GOGO_NIJI, GOZEN_KUJI, SHICHIJI_HAN, IMA_NANJI],
                 extra=[_r_gogo, _s_rokuji_han, _r_ima]),
    lambda: sesi(sents=[KYOU_YASUMI, ASHITA_YASUMI_Q, ASHITA_NEG, KYOU_GOGO_YASUMI, N_SAN, N_YON_GO, N_GO],
                 extra=[_s_gogo_yasumi, _s_yasumi, _r_ashita_yasumi]),
)

end_unit()

# =====================================================================================================
unit('u3b', 2, 'Kegiatan Harian', 'Daily Routine',
     'Bercerita kegiatan sehari-hari, jam berapa melakukannya, dan hari apa',
     'Talk about your daily routine, what time you do things, and on which day', [
         ('Bangun dan tidur', 'Waking up and sleeping', 'pola'),
         ('Jadwal seminggu', 'A week of plans', 'pola'),
         ('Latihan kegiatan harian', 'Daily routine practice', 'campur'),
         ('Sibuk, ya?', 'Busy, huh?', 'cerita'),
     ])

# ---------- Pelajaran 3: bangun dan tidur ----------
okimasu = verb('okimasu', 'おきる', 'おきる', 'ru')
nemasu = verb('nemasu', 'ねる', 'ねる', 'ru')
maiasa = word('maiasa', '毎朝', 'まいあさ', pos='time')
hataraku = verb('hatarakimasu', 'はたらく', 'はたらく', 'u')
benkyou = verb('benkyoushimasu', 'べんきょうする', 'べんきょうする', 'suru', 'belajar', 'study')
mainichi = word('mainichi', '毎日', 'まいにち', pos='time')
yasumu = verb('yasumimasu', '休む', 'やすむ', 'u')
owaru = verb('owarimasu', 'おわる', 'おわる', 'u', 'selesai', 'end, finish')
kinou = word('kinou', 'きのう', 'きのう', pos='day')

MAIASA_ROKU = S('毎朝六時におきます。', 'Setiap pagi saya bangun jam enam.', 'I get up at six every morning.',
                [MASU, JINI])
NANJI_OKI = S('何時におきますか。', 'Jam berapa Anda bangun?', 'What time do you get up?', [JINI, KA])
SHICHIJI_OKI = S('七時におきます。', 'Saya bangun jam tujuh.', 'I get up at seven.', [JINI])
ROKUJI_OKI = S('六時におきます。', 'Saya bangun jam enam.', 'I get up at six.', [JINI])
JUUICHI_NE = S('十一時にねます。', 'Saya tidur jam sebelas.', 'I go to bed at eleven.', [JINI])
NANJI_NE = S('何時にねますか。', 'Jam berapa Anda tidur?', 'What time do you go to bed?', [JINI, KA])
MAINICHI_HATA = S('毎日はたらきます。', 'Saya bekerja setiap hari.', 'I work every day.', [MASU])
MAINICHI_BEN = S('毎日べんきょうします。', 'Saya belajar setiap hari.', 'I study every day.', [MASU])
ASHITA_HATA_NEG = S('あしたははたらきません。', 'Besok saya tidak bekerja.', "I'm not working tomorrow.", [MASEN])
BEN_Q = S('毎日べんきょうしますか。', 'Apakah Anda belajar setiap hari?', 'Do you study every day?', [MASU, KA])
IIE_BEN_NEG = S('いいえ、べんきょうしません。', 'Tidak, saya tidak belajar.', "No, I don't study.", [MASEN])
ASHITA_HATA_Q = S('あしたはたらきますか。', 'Apakah besok Anda bekerja?', 'Are you working tomorrow?', [MASU, KA])
KINOU_YASUMI = S('きのう休みました。', 'Kemarin saya libur.', 'I took a day off yesterday.', [MASHITA])
KINOU_BEN_Q = S('きのうべんきょうしましたか。', 'Apakah kemarin Anda belajar?', 'Did you study yesterday?',
                [MASHITA, KA])
KINOU_BEN_NEG = S('いいえ、きのうはべんきょうしませんでした。', 'Tidak, kemarin saya tidak belajar.',
                  "No, I didn't study yesterday.", [MASENDESHITA])
KINOU_NE = S('きのう十時にねました。', 'Kemarin saya tidur jam sepuluh.', 'I went to bed at ten yesterday.',
             [JINI, MASHITA])
KINOU_OKI_Q = S('きのう何時におきましたか。', 'Kemarin Anda bangun jam berapa?', 'What time did you get up yesterday?',
                [JINI, MASHITA, KA])
KINOU_HATA_NEG = S('きのうははたらきませんでした。', 'Kemarin saya tidak bekerja.', "I didn't work yesterday.",
                   [MASENDESHITA])
NANJI_OWARI = S('何時におわりますか。', 'Selesainya jam berapa?', 'What time does it end?', [JINI, KA])
GOJI_OWARI = S('五時におわります。', 'Selesai jam lima.', 'It ends at five.', [JINI])

CARD_MASU = card('Vます',
                 'Kata kerja bentuk sopan berakhiran ます. Waktu kegiatan ditandai に: しちじにおきます artinya bangun jam tujuh.',
                 'Polite verbs end in ます. The time of an action is marked with に: しちじにおきます means I get up at seven.',
                 [MAIASA_ROKU, SHICHIJI_OKI])
CARD_MASEN = card('Vません',
                  'Untuk bilang "tidak", ganti ます dengan ません: はたらきます bekerja, はたらきません tidak bekerja.',
                  'To say "not", swap ます for ません: はたらきます is work, はたらきません is don\'t work.',
                  [ASHITA_HATA_NEG, IIE_BEN_NEG])
CARD_MASHITA = card('Vました・Vませんでした',
                    'Untuk kejadian yang sudah lewat, pakai ました (sudah) atau ませんでした (tidak). Biasanya ada kata waktu seperti きのう.',
                    'For things in the past, use ました (did) or ませんでした (didn\'t). There\'s usually a time word like きのう.',
                    [KINOU_NE, KINOU_BEN_NEG])

lesson(
    lambda: sesi(new=[okimasu, nemasu, maiasa], card=CARD_MASU,
                 sents=[MAIASA_ROKU, NANJI_OKI, SHICHIJI_OKI, JUUICHI_NE, NANJI_NE, ROKUJI_OKI]),
    lambda: sesi(new=[hataraku, benkyou, mainichi], card=CARD_MASEN,
                 sents=[MAINICHI_HATA, MAINICHI_BEN, ASHITA_HATA_NEG, BEN_Q, IIE_BEN_NEG, ASHITA_HATA_Q],
                 extra=[change(MAINICHI_HATA, 'neg')]),
    lambda: sesi(new=[yasumu, owaru, kinou], card=CARD_MASHITA,
                 sents=[KINOU_YASUMI, KINOU_BEN_Q, KINOU_BEN_NEG, KINOU_NE, KINOU_OKI_Q, KINOU_HATA_NEG,
                        NANJI_OWARI, GOJI_OWARI],
                 extra=[change(MAINICHI_BEN, 'past')]),
)


@exam_extra
def _r_oki(s):
    reply(s, 'Temanmu bertanya. Kamu biasanya bangun jam enam:', 'Your friend asks. You usually get up at six:',
          NANJI_OKI, ROKUJI_OKI, [JUUICHI_NE, KINOU_NE])


@exam_extra
def _r_hata(s):
    reply(s, 'Rekan kerjamu bertanya. Besok kamu libur:', 'Your coworker asks. You have tomorrow off:',
          ASHITA_HATA_Q, ASHITA_HATA_NEG, [MAINICHI_HATA, KINOU_YASUMI])


# ---------- Pelajaran 4: jadwal seminggu ----------
getsu = word('getsuyoubi', '月曜日', 'げつようび', pos='day')
ka_ = word('kayoubi', '火曜日', 'かようび', pos='day')
sui = word('suiyoubi', '水曜日', 'すいようび', pos='day')
moku = word('mokuyoubi', '木曜日', 'もくようび', pos='day')
kin = word('kinyoubi', '金曜日', 'きんようび', pos='day')
do_ = word('doyoubi', '土曜日', 'どようび', pos='day')
nichi = word('nichiyoubi', '日曜日', 'にちようび', pos='day')
shigoto = word('shigoto', 'しごと')
taihen = adj_na('taihen', 'たいへん')

KYOU_GETSU = S('きょうは月曜日です。', 'Hari ini hari Senin.', 'Today is Monday.', [YOUBI])
ASHITA_KA_Q = S('あしたは火曜日ですか。', 'Apakah besok hari Selasa?', 'Is tomorrow Tuesday?', [YOUBI, KA])
IIE_SUI = S('いいえ、水曜日です。', 'Bukan, hari Rabu.', "No, it's Wednesday.", [YOUBI])
GETSU_HATA = S('月曜日にはたらきます。', 'Saya bekerja hari Senin.', 'I work on Monday.', [JINI])
SUI_YASUMI = S('水曜日はやすみです。', 'Hari Rabu libur.', 'Wednesday is a day off.', [WD])
GETSU_KIN = S('月曜日から金曜日まではたらきます。', 'Saya bekerja dari hari Senin sampai Jumat.',
              'I work from Monday to Friday.', [KARAMADE])
KUJI_GOJI = S('九時から五時まではたらきます。', 'Saya bekerja dari jam sembilan sampai jam lima.',
              'I work from nine to five.', [KARAMADE])
DO_YASUMI = S('土曜日はやすみです。', 'Hari Sabtu libur.', 'Saturday is a day off.', [WD])
MOKU_BEN = S('木曜日にべんきょうします。', 'Saya belajar hari Kamis.', 'I study on Thursday.', [JINI])
NANJI_MADE = S('何時までですか。', 'Sampai jam berapa?', 'Until what time?', [KARAMADE, KA])
KINOU_NICHI = S('きのうは日曜日でした。', 'Kemarin hari Minggu.', 'Yesterday was Sunday.', [DESHITA])
SHIGOTO_GOJI = S('しごとは五時までです。', 'Kerjanya sampai jam lima.', 'Work goes until five.', [KARAMADE])
TAIHEN_NE = S('たいへんですね。', 'Berat, ya.', "That's tough, huh.", [NE])
KINOU_YASUMI_D = S('きのうはやすみでした。', 'Kemarin libur.', 'Yesterday was a day off.', [DESHITA])
SHIGOTO_TAIHEN = S('しごとはたいへんですね。', 'Pekerjaannya berat, ya.', 'Work is tough, huh.', [NE])
NICHI_NE = S('日曜日に十時までねます。', 'Hari Minggu saya tidur sampai jam sepuluh.', 'On Sunday I sleep until ten.',
             [JINI, KARAMADE])

CARD_YOUBI = card('〜ようび',
                  'Nama hari berakhiran ようび: げつようび Senin, かようび Selasa, すいようび Rabu, もくようび Kamis, きんようび Jumat, どようび Sabtu, にちようび Minggu.',
                  'Day names end in ようび: げつようび Monday, かようび Tuesday, すいようび Wednesday, もくようび Thursday, きんようび Friday, どようび Saturday, にちようび Sunday.',
                  [KYOU_GETSU, IIE_SUI])
CARD_KARAMADE = card('N1からN2まで',
                     'から artinya dari, まで artinya sampai. Bisa untuk waktu maupun hari.',
                     'から means from and まで means until. It works for times and days.',
                     [KUJI_GOJI, GETSU_KIN])
CARD_DESHITA = card('Nでした・〜ね',
                    'でした adalah bentuk lampau です. ね di akhir kalimat mengajak lawan bicara setuju, seperti "..., ya".',
                    'でした is the past form of です. ね at the end invites the other person to agree, like "..., right?".',
                    [KINOU_NICHI, TAIHEN_NE])

lesson(
    lambda: sesi(new=[getsu, ka_, sui], card=CARD_YOUBI,
                 sents=[KYOU_GETSU, ASHITA_KA_Q, IIE_SUI, GETSU_HATA, SUI_YASUMI]),
    lambda: sesi(new=[moku, kin, do_], card=CARD_KARAMADE,
                 sents=[GETSU_KIN, KUJI_GOJI, DO_YASUMI, MOKU_BEN, NANJI_MADE, KYOU_GETSU],
                 extra=[_r_hata]),
    lambda: sesi(new=[nichi, shigoto, taihen], card=CARD_DESHITA,
                 sents=[KINOU_NICHI, SHIGOTO_GOJI, TAIHEN_NE, KINOU_YASUMI_D, SHIGOTO_TAIHEN, NICHI_NE],
                 extra=[change(DO_YASUMI, 'past'), _r_oki]),
)


@exam_extra
def _r_youbi(s):
    reply(s, 'Temanmu bertanya. Besok hari Rabu:', "Your friend asks. Tomorrow is Wednesday:", ASHITA_KA_Q,
          IIE_SUI, [KYOU_GETSU, SUI_YASUMI])


# ---------- Pelajaran 3: latihan kegiatan harian ----------
@exam_extra
def _r_kinou_ben(s):
    reply(s, 'Gurumu bertanya. Kemarin kamu tidak sempat belajar:', "Your teacher asks. You didn't get to study yesterday:",
          KINOU_BEN_Q, KINOU_BEN_NEG, [MAINICHI_BEN, KINOU_NE])


def _r_owari(s):
    reply(s, 'Temanmu bertanya soal kelasmu. Kelasnya selesai jam lima:', 'Your friend asks about your class. It ends at five:',
          NANJI_OWARI, GOJI_OWARI, [KUJI_GOJI, ROKUJI_OKI])


def _r_ben(s):
    reply(s, 'Temanmu bertanya. Kamu sedang tidak belajar:', "Your friend asks. You're not studying these days:", BEN_Q,
          IIE_BEN_NEG, [MAINICHI_BEN, KINOU_YASUMI])


lesson(
    lambda: sesi(sents=[MAIASA_ROKU, NANJI_OKI, SHICHIJI_OKI, JUUICHI_NE, NANJI_NE, MAINICHI_HATA, MAINICHI_BEN,
                        ASHITA_HATA_NEG, BEN_Q, IIE_BEN_NEG],
                 extra=[_r_oki, _r_ben]),
    lambda: sesi(sents=[KINOU_YASUMI, KINOU_BEN_Q, KINOU_BEN_NEG, KINOU_NE, KINOU_OKI_Q, KINOU_HATA_NEG, NANJI_OWARI,
                        GOJI_OWARI, ROKUJI_OKI],
                 extra=[_r_kinou_ben, change(MAINICHI_HATA, 'past')]),
    lambda: sesi(sents=[KYOU_GETSU, ASHITA_KA_Q, IIE_SUI, GETSU_HATA, GETSU_KIN, KUJI_GOJI, MOKU_BEN, NANJI_MADE,
                        KINOU_NICHI, NICHI_NE],
                 extra=[_r_youbi, _r_owari]),
)


# ---------- Pelajaran 4: sibuk, ya? ----------
def _r_taihen(s):
    reply(s, 'Temanmu bilang dia kerja dari jam sembilan sampai jam lima setiap hari. Kamu menanggapi:',
          'Your friend says they work from nine to five every day. You respond:', KUJI_GOJI, TAIHEN_NE,
          [KINOU_YASUMI_D, ROKUJI_OKI])


def _r_made(s):
    reply(s, 'Temanmu bertanya kerjamu sampai jam berapa. Kerjamu selesai jam lima:',
          'Your friend asks until when you work. You finish at five:', NANJI_MADE, SHIGOTO_GOJI,
          [KUJI_GOJI, IIE_SUI])


def _s_getsu_kin(s):
    scene(s, 'Kamu menjelaskan bahwa kamu bekerja dari Senin sampai Jumat.', 'You explain that you work Monday to Friday.',
          GETSU_KIN, [DO_YASUMI, KINOU_NICHI])


def _s_do_yasumi(s):
    scene(s, 'Temanmu mengajak bertemu akhir pekan. Kamu bilang Sabtu kamu libur.',
          'Your friend wants to meet on the weekend. You say you have Saturday off.', DO_YASUMI,
          [GETSU_HATA, MOKU_BEN])


def _r_kinou_nichi(s):
    reply(s, 'Temanmu bertanya apakah kemarin kamu belajar. Kemarin kamu libur:',
          'Your friend asks if you studied yesterday. You had the day off:', KINOU_BEN_Q, KINOU_YASUMI_D,
          [KYOU_GETSU, SHIGOTO_GOJI])


lesson(
    lambda: sesi(sents=[GETSU_KIN, KUJI_GOJI, SHIGOTO_GOJI, NANJI_MADE, TAIHEN_NE, SHIGOTO_TAIHEN, MAINICHI_HATA],
                 extra=[_s_getsu_kin, _r_made, _r_taihen]),
    lambda: sesi(sents=[KYOU_GETSU, SUI_YASUMI, DO_YASUMI, KINOU_YASUMI_D, KINOU_NICHI, NICHI_NE, ASHITA_KA_Q],
                 extra=[_s_do_yasumi, _r_youbi, _r_kinou_nichi]),
    lambda: sesi(sents=[NANJI_OKI, MAIASA_ROKU, JUUICHI_NE, KINOU_NE, KINOU_OKI_Q, ASHITA_HATA_Q, ASHITA_HATA_NEG],
                 extra=[_r_oki, _r_hata, _r_kinou_ben]),
)


end_unit()

stage_exam(2)
checkpoint(2)

stage(3, 'Pergi', 'Going Places',
      'Pergi ke mana, naik apa, dengan siapa, makan dan menonton, lalu mengajak teman. Kanji pertama mulai dibaca.',
      'Where you go, how, and with whom, eating and watching, then inviting a friend. Your first kanji start here.', 'suka-jalan')

# =====================================================================================================
unit('u4', 3, 'Pergi ke Mana?', 'Where Are You Going?',
     'Bercerita pergi ke mana, naik apa, dengan siapa, dan kapan',
     'Say where you go, how you get there, who with, and when', [
         ('Pergi ke mana?', 'Where are you going?', 'pola'),
         ('Naik apa? Dengan siapa?', 'How? With whom?', 'pola'),
         ('Latihan pergi', 'Going places practice', 'campur'),
         ('Mau ke mana?', 'Where are you headed?', 'cerita'),
     ])

# Bentuk kanji (tugas 19): mulai unit ini kata berikut ditulis dengan kanji, sebelumnya kana.
kanji_form('gakusei', '学生')
kanji_form('sensei', '先生')
kanji_form('anohito', 'あの人')
kanji_form('nihongo', '日本語')
kanji_form('kuruma', '車')
kanji('生', 'hidup; lahir', 'life; birth', 'セイ、ショウ', 'い（きる）、う（まれる）')
kanji('先', 'depan; lebih dulu', 'ahead; earlier', 'セン', 'さき')
kanji('語', 'bahasa; kata', 'language; word', 'ゴ', 'かた（る）')
kanji('車', 'mobil', None, 'シャ', 'くるま')

E = pattern('e-ikimasu', 'N(tempat)へ行きます', 'pergi ke N', 'go to N', 'がっこうへいきます')
DOKOMO = pattern('dokomo', 'どこも行きません', 'tidak pergi ke mana pun', "don't go anywhere",
                 'どこもいきませんでした')
DE_VEH = pattern('de-ikimasu', 'N(kendaraan)で行きます', 'pergi naik N', 'go by N', 'でんしゃでいきます')
TO_WITH = pattern('to-ikimasu', 'N(orang)と行きます', 'pergi dengan N', 'go with N', 'ともだちといきます')
YO = pattern('yo', '〜よ', '..., lho (memberi tahu)', '..., you know (telling someone)', 'ひこうきでいきますよ')
WO = pattern('wo-tabemasu', 'NをVます', 'V N (を menandai yang dikenai)', 'V N (を marks the object)',
             'ごはんをたべます')
NANIMO = pattern('nanimo-masen', '何もVません', 'tidak V apa pun', "don't V anything", 'なにもたべません')
DE_BASHO = pattern('de-basho', 'N(tempat)でVます', 'V di N', 'V at N', 'うちでテレビをみます')
WO_SHIMASU = pattern('wo-shimasu', 'Nをします', 'main N, melakukan N', 'play N, do N', 'サッカーをします')
MASENKA = pattern('masenka', 'Vませんか', 'maukah V? (mengajak)', 'would you like to V? (inviting)',
                  'いっしょにえいがをみませんか')
MASHOU = pattern('mashou', 'Vましょう', 'ayo V', "let's V", 'いきましょう')
MASHOUKA = pattern('mashouka', 'Vましょうか', 'bagaimana kalau V? (menentukan bersama)', 'shall we V? (deciding together)',
                   'どこであいましょうか')
spare('へ', E)
spare('で', DE_VEH)
spare('を', WO)
spare('よ', YO)
gloss('何で', 'なんで', 'naik apa, dengan apa', 'by what, how')
gloss('何', 'なに', 'apa', 'what')
for _jp, _kana, _id, _en in (('五月', 'ごがつ', 'bulan Mei', 'May'), ('七月', 'しちがつ', 'bulan Juli', 'July'),
                             ('四月', 'しがつ', 'bulan April', 'April'), ('十二月', 'じゅうにがつ', 'bulan Desember',
                                                                          'December'),
                             ('五日', 'いつか', 'tanggal 5', 'the 5th'), ('七日', 'なのか', 'tanggal 7', 'the 7th'),
                             ('一日', 'ついたち', 'tanggal 1', 'the 1st'), ('二十日', 'はつか', 'tanggal 20', 'the 20th')):
    gloss(_jp, _kana, _id, _en)

# ---------- Pelajaran 1: pergi ke mana? ----------
iku = verb('ikimasu', '行く', 'いく', 'iku')
gakkou = word('gakkou', '学校', 'がっこう')
eki = word('eki', '駅', 'えき')
kuru = verb('kimasu', '来る', 'くる', 'kuru')
kaeru = verb('kaerimasu', '帰る', 'かえる', 'u')
uchi = word('uchi', 'うち')
suupaa = word('suupaa', 'スーパー')
dokomo = word('dokomo', 'どこも', pos='exp')
raishuu = word('raishuu', 'らいしゅう', pos='day')

GAKKOU_IKI = S('学校へ行きます。', 'Saya pergi ke sekolah.', 'I go to school.', [E])
EKI_IKI = S('駅へ行きます。', 'Saya pergi ke stasiun.', "I'm going to the station.", [E])
DOKO_IKI = S('どこへ行きますか。', 'Anda pergi ke mana?', 'Where are you going?', [E, KA])
ASHITA_GAKKOU_Q = S('あした学校へ行きますか。', 'Apakah besok Anda pergi ke sekolah?', 'Are you going to school tomorrow?',
                    [E, KA])
IIE_IKI_NEG = S('いいえ、行きません。', 'Tidak, saya tidak pergi.', "No, I'm not going.", [MASEN])
KINOU_EKI = S('きのう駅へ行きました。', 'Kemarin saya pergi ke stasiun.', 'I went to the station yesterday.', [E, MASHITA])
UCHI_KAERI = S('うちへ帰ります。', 'Saya pulang ke rumah.', "I'm going home.", [E])
NANJI_KAERI = S('何時にうちへ帰りますか。', 'Jam berapa Anda pulang ke rumah?', 'What time do you go home?', [E, JINI, KA])
ROKUJI_KAERI = S('六時に帰ります。', 'Saya pulang jam enam.', 'I go home at six.', [JINI])
TANAKA_KI = S('たなかさんはあした来ます。', 'Pak Tanaka datang besok.', 'Mr. Tanaka is coming tomorrow.', [SAN, WD])
KIM_KI = S('キムさんはきのう学校へ来ました。', 'Kemarin Mas Kim datang ke sekolah.', 'Kim came to school yesterday.',
           [SAN, E, MASHITA])
RINA_KI = S('リナさんは四月ににほんへ来ました。', 'Mbak Rina datang ke Jepang bulan April.', 'Rina came to Japan in April.',
            [SAN, E, MASHITA])
SUUPAA_IKI = S('あしたスーパーへ行きます。', 'Besok saya pergi ke supermarket.', "I'm going to the supermarket tomorrow.",
               [E])
DOKOMO_S = S('きのうどこも行きませんでした。', 'Kemarin saya tidak pergi ke mana-mana.', "I didn't go anywhere yesterday.",
             [DOKOMO, MASENDESHITA])
KINOU_DOKO_Q = S('きのうどこへ行きましたか。', 'Kemarin Anda pergi ke mana?', 'Where did you go yesterday?',
                 [E, MASHITA, KA])
RAISHUU_NIHON = S('らいしゅうにほんへ行きます。', 'Minggu depan saya pergi ke Jepang.', "I'm going to Japan next week.", [E])
NICHI_SUUPAA = S('日曜日にスーパーへ行きます。', 'Hari Minggu saya pergi ke supermarket.', 'I go to the supermarket on Sunday.',
                 [E, JINI])

CARD_E = card('N(tempat)へ行きます',
              'へ menandai arah tujuan dan dibaca "e". 行きます pergi, 来ます datang, 帰ります pulang.',
              'へ marks where you are heading and is read "e". 行きます is go, 来ます is come, 帰ります is go home.',
              [GAKKOU_IKI, UCHI_KAERI])
CARD_DOKOMO = card('どこも行きません',
                   'Untuk bilang tidak pergi ke mana pun, pakai どこも dengan kata kerja bentuk ません.',
                   'To say you are not going anywhere, use どこも with a ません verb.',
                   [DOKOMO_S, KINOU_DOKO_Q])

lesson(
    lambda: sesi(new=[iku, gakkou, eki], card=CARD_E,
                 sents=[GAKKOU_IKI, EKI_IKI, DOKO_IKI, ASHITA_GAKKOU_Q, IIE_IKI_NEG, KINOU_EKI]),
    lambda: sesi(new=[kuru, kaeru, uchi],
                 sents=[UCHI_KAERI, NANJI_KAERI, ROKUJI_KAERI, TANAKA_KI, KIM_KI, RINA_KI],
                 extra=[change(UCHI_KAERI, 'past')]),
    lambda: sesi(new=[suupaa, dokomo, raishuu], card=CARD_DOKOMO,
                 sents=[SUUPAA_IKI, DOKOMO_S, KINOU_DOKO_Q, RAISHUU_NIHON, NICHI_SUUPAA, DOKO_IKI],
                 extra=[change(GAKKOU_IKI, 'neg')]),
)


@exam_extra
def _r_doko(s):
    reply(s, 'Temanmu bertanya. Kamu mau ke stasiun:', "Your friend asks. You're heading to the station:", DOKO_IKI,
          EKI_IKI, [UCHI_KAERI, IIE_IKI_NEG])


# ---------- Pelajaran 2: naik apa? dengan siapa? ----------
densha = word('densha', 'でんしゃ')
basu = word('basu', 'バス')
aruite = word('aruite', 'あるいて', pos='exp')
kazoku = word('kazoku', 'かぞく')
hitoride = word('hitoride', '一人で', 'ひとりで', pos='exp')
itsu = word('itsu', 'いつ', pos='q')
tanjoubi = word('tanjoubi', 'たんじょうび')
hikouki = word('hikouki', 'ひこうき')

DENSHA_GAKKOU = S('でんしゃで学校へ行きます。', 'Saya pergi ke sekolah naik kereta.', 'I go to school by train.',
                  [DE_VEH, E])
BASU_KAERI = S('バスでうちへ帰ります。', 'Saya pulang ke rumah naik bus.', 'I go home by bus.', [DE_VEH, E])
ARUITE_EKI = S('あるいて駅へ行きます。', 'Saya jalan kaki ke stasiun.', 'I walk to the station.', [E])
NANDE_IKI = S('何で行きますか。', 'Anda pergi naik apa?', 'How are you getting there?', [DE_VEH, KA])
BASU_IKI = S('バスで行きます。', 'Saya naik bus.', "I'll go by bus.", [DE_VEH])
TOMO_IKI = S('ともだちと行きます。', 'Saya pergi dengan teman.', "I'm going with a friend.", [TO_WITH])
DARE_TO = S('だれと行きますか。', 'Anda pergi dengan siapa?', 'Who are you going with?', [TO_WITH, KA])
HITORI_IKI = S('一人で行きます。', 'Saya pergi sendirian.', "I'm going alone.")
KAZOKU_NIHON = S('かぞくとにほんへ行きます。', 'Saya pergi ke Jepang dengan keluarga.', "I'm going to Japan with my family.",
                 [TO_WITH, E])
ITSU_IKI = S('いつにほんへ行きますか。', 'Kapan Anda pergi ke Jepang?', 'When are you going to Japan?', [E, KA])
RAISHUU_IKI = S('らいしゅう行きます。', 'Saya pergi minggu depan.', "I'm going next week.")
TANJOUBI_ITSU = S('たんじょうびはいつですか。', 'Ulang tahun Anda kapan?', 'When is your birthday?', [WD, KA])
GOGATSU = S('五月五日です。', 'Tanggal lima Mei.', "It's May 5th.")
HIKOUKI_IKI = S('ひこうきで行きます。', 'Saya pergi naik pesawat.', "I'm going by plane.", [DE_VEH])
HIKOUKI_YO = S('ひこうきで行きますよ。', 'Saya pergi naik pesawat lho.', "I'm going by plane, you know.", [DE_VEH, YO])
SHICHIGATSU = S('七月七日にかぞくと来ます。', 'Tanggal 7 Juli saya datang dengan keluarga.',
                "I'm coming with my family on July 7th.", [JINI, TO_WITH])
TANJOUBI_YO = S('あしたはたんじょうびですよ。', 'Besok ulang tahun saya lho.', "Tomorrow's my birthday, you know.", [YO])
DENSHA_Q = S('でんしゃで来ましたか。', 'Apakah Anda datang naik kereta?', 'Did you come by train?', [DE_VEH, MASHITA, KA])
IIE_BASU = S('いいえ、バスで来ました。', 'Bukan, saya datang naik bus.', 'No, I came by bus.', [DE_VEH, MASHITA])

CARD_DE = card('N(kendaraan)で行きます',
               'で menandai kendaraan yang dipakai: でんしゃで naik kereta. Kalau jalan kaki, cukup あるいて tanpa で.',
               'で marks how you travel: でんしゃで is by train. On foot is just あるいて, with no で.',
               [DENSHA_GAKKOU, ARUITE_EKI])
CARD_TO_WITH = card('N(orang)と行きます',
                    'と setelah orang artinya "bersama": ともだちと bersama teman. Kalau sendirian, pakai 一人で.',
                    'と after a person means "with": ともだちと is with a friend. If you go alone, say 一人で.',
                    [TOMO_IKI, HITORI_IKI])
CARD_YO = card('〜よ',
               'よ di akhir kalimat memberi tahu hal yang mungkin belum diketahui lawan bicara, seperti "..., lho".',
               'よ at the end tells someone something they might not know yet, like "..., you know".',
               [HIKOUKI_YO, TANJOUBI_YO])

lesson(
    lambda: sesi(new=[aruite], card=CARD_DE,
                 sents=[DENSHA_GAKKOU, BASU_KAERI, ARUITE_EKI, NANDE_IKI, BASU_IKI, DENSHA_Q, IIE_BASU]),
    lambda: sesi(new=[kazoku, hitoride, itsu], card=CARD_TO_WITH,
                 sents=[TOMO_IKI, DARE_TO, HITORI_IKI, KAZOKU_NIHON, ITSU_IKI, RAISHUU_IKI]),
    lambda: sesi(new=[tanjoubi, hikouki], card=CARD_YO,
                 sents=[TANJOUBI_ITSU, GOGATSU, HIKOUKI_IKI, HIKOUKI_YO, SHICHIGATSU, TANJOUBI_YO, DENSHA_GAKKOU],
                 extra=[change(BASU_KAERI, 'q')]),
)


@exam_extra
def _r_nande(s):
    reply(s, 'Temanmu bertanya. Kamu mau naik bus:', "Your friend asks. You're taking the bus:", NANDE_IKI,
          BASU_IKI, [TOMO_IKI, HITORI_IKI])


@exam_extra
def _r_dare(s):
    reply(s, 'Temanmu bertanya. Kamu pergi tanpa teman:', "Your friend asks. You're going without anyone:", DARE_TO,
          HITORI_IKI, [TOMO_IKI, BASU_IKI])


# ---------- Pelajaran 3: latihan pergi ----------
@exam_extra
def _r_gakkou(s):
    reply(s, 'Temanmu bertanya. Besok sekolah libur, jadi kamu tidak pergi:',
          "Your friend asks. There's no school tomorrow, so you're not going:", ASHITA_GAKKOU_Q, IIE_IKI_NEG,
          [GAKKOU_IKI, KINOU_EKI])


def _r_itsu(s):
    reply(s, 'Temanmu bertanya kapan kamu ke Jepang. Kamu berangkat minggu depan:',
          "Your friend asks when you're going to Japan. You leave next week:", ITSU_IKI, RAISHUU_IKI,
          [HITORI_IKI, GOGATSU])


def _r_kinou_doko(s):
    reply(s, 'Temanmu bertanya. Kemarin kamu di rumah saja:', 'Your friend asks. You stayed home yesterday:',
          KINOU_DOKO_Q, DOKOMO_S, [KINOU_EKI, SUUPAA_IKI])


lesson(
    lambda: sesi(sents=[GAKKOU_IKI, EKI_IKI, DOKO_IKI, ASHITA_GAKKOU_Q, IIE_IKI_NEG, KINOU_EKI, UCHI_KAERI,
                        NANJI_KAERI, ROKUJI_KAERI, SUUPAA_IKI],
                 extra=[_r_doko, _r_gakkou]),
    lambda: sesi(sents=[DENSHA_GAKKOU, BASU_KAERI, ARUITE_EKI, NANDE_IKI, BASU_IKI, TOMO_IKI, DARE_TO, HITORI_IKI,
                        KAZOKU_NIHON, DENSHA_Q, IIE_BASU],
                 extra=[_r_nande, _r_dare]),
    lambda: sesi(sents=[TANAKA_KI, KIM_KI, RINA_KI, DOKOMO_S, KINOU_DOKO_Q, RAISHUU_NIHON, ITSU_IKI, RAISHUU_IKI,
                        TANJOUBI_ITSU, GOGATSU, HIKOUKI_IKI],
                 extra=[_r_kinou_doko, _r_itsu]),
)


# ---------- Pelajaran 4: mau ke mana? ----------
def _r_densha(s):
    reply(s, 'Temanmu bertanya. Tadi kamu naik bus, bukan kereta:', 'Your friend asks. You took the bus, not the train:',
          DENSHA_Q, IIE_BASU, [DENSHA_GAKKOU, BASU_IKI])


def _r_tanjoubi(s):
    reply(s, 'Temanmu bertanya kapan ulang tahunmu. Ulang tahunmu tanggal 5 Mei:',
          'Your friend asks when your birthday is. It is May 5th:', TANJOUBI_ITSU, GOGATSU,
          [RAISHUU_IKI, SHICHIGATSU])


def _s_hikouki(s):
    scene(s, 'Temanmu mengira kamu naik kereta ke Jepang. Kamu memberi tahu bahwa kamu naik pesawat.',
          "Your friend thinks you're taking the train to Japan. You let them know you're flying.", HIKOUKI_YO,
          [DENSHA_GAKKOU, ARUITE_EKI])


def _s_tanjoubi(s):
    scene(s, 'Kamu memberi tahu temanmu bahwa besok ulang tahunmu.', "You let your friend know tomorrow's your birthday.",
          TANJOUBI_YO, [TANJOUBI_ITSU, GOGATSU])


def _s_uchi(s):
    scene(s, 'Kelas sudah selesai. Kamu pamit karena mau pulang.', "Class is over. You say you're heading home.",
          UCHI_KAERI, [EKI_IKI, KIM_KI])


lesson(
    lambda: sesi(sents=[DOKO_IKI, EKI_IKI, UCHI_KAERI, NANJI_KAERI, ROKUJI_KAERI, ARUITE_EKI, NICHI_SUUPAA],
                 extra=[_r_doko, _s_uchi, _r_gakkou]),
    lambda: sesi(sents=[NANDE_IKI, BASU_IKI, DENSHA_Q, IIE_BASU, HIKOUKI_IKI, HIKOUKI_YO, DARE_TO, TOMO_IKI],
                 extra=[_r_densha, _s_hikouki, _r_dare]),
    lambda: sesi(sents=[ITSU_IKI, RAISHUU_IKI, TANJOUBI_ITSU, GOGATSU, TANJOUBI_YO, SHICHIGATSU, KAZOKU_NIHON],
                 extra=[_r_tanjoubi, _s_tanjoubi, _r_itsu]),
)

end_unit()

# =====================================================================================================
unit('u4b', 3, 'Makan dan Menonton', 'Eating and Watching',
     'Bercerita makan, minum, dan menonton apa, lalu mengajak teman dan menentukan tempat bertemu',
     'Talk about what you eat, drink, and watch, then invite a friend and pick a place to meet', [
         ('Makan dan menonton', 'Eating and watching', 'pola'),
         ('Ayo, bareng!', "Let's do it together!", 'pola'),
         ('Latihan makan dan mengajak', 'Eating and inviting practice', 'campur'),
         ('Janjian', 'Making plans', 'cerita'),
     ])


# ---------- Pelajaran 3: makan dan menonton ----------
taberu = verb('tabemasu', '食べる', 'たべる', 'ru', emoji='🍽️')
nomu = verb('nomimasu', '飲む', 'のむ', 'u', emoji='🥤')
gohan = word('gohan', 'ごはん')
nanimo = word('nanimo', '何も', 'なにも', pos='exp')
miru = verb('mimasu', '見る', 'みる', 'ru')
terebi = word('terebi', 'テレビ')
eiga = word('eiga', 'えいが')

GOHAN_TABE = S('ごはんを食べます。', 'Saya makan nasi.', 'I eat rice.', [WO])
NANI_TABE = S('何を食べますか。', 'Anda makan apa?', 'What do you eat?', [WO, KA])
ASA_GOHAN = S('毎朝ごはんを食べます。', 'Setiap pagi saya makan nasi.', 'I eat rice every morning.', [WO])
NANI_NOMI = S('何を飲みますか。', 'Anda minum apa?', 'What will you drink?', [WO, KA])
GOHAN_NEG = S('きのうはごはんを食べませんでした。', 'Kemarin saya tidak makan nasi.', "I didn't eat rice yesterday.",
              [WO, MASENDESHITA])
MIZU_NOMI = S('みずを飲みます。', 'Saya minum air.', 'I drink water.', [WO])
OCHA_Q = S('おちゃを飲みますか。', 'Apakah Anda minum teh?', 'Will you have some tea?', [WO, KA])
HAI_OCHA = S('はい、おちゃを飲みます。', 'Ya, saya minum teh.', "Yes, I'll have tea.", [WO])
NANIMO_TABE = S('何も食べません。', 'Saya tidak makan apa pun.', "I don't eat anything.", [NANIMO])
ASA_NANIMO = S('毎朝何も食べません。', 'Setiap pagi saya tidak makan apa pun.', "I don't eat anything in the morning.",
               [NANIMO])
KINOU_NANI_Q = S('きのう何を食べましたか。', 'Kemarin Anda makan apa?', 'What did you eat yesterday?', [WO, MASHITA, KA])
TEREBI_MI = S('テレビを見ます。', 'Saya menonton TV.', 'I watch TV.', [WO])
UCHI_TEREBI = S('うちでテレビを見ます。', 'Saya menonton TV di rumah.', 'I watch TV at home.', [DE_BASHO, WO])
EIGA_Q = S('えいがを見ますか。', 'Apakah Anda menonton film?', 'Do you watch movies?', [WO, KA])
KINOU_EIGA = S('きのうえいがを見ました。', 'Kemarin saya menonton film.', 'I watched a movie yesterday.', [WO, MASHITA])
GAKKOU_GOHAN = S('学校でごはんを食べます。', 'Saya makan di sekolah.', 'I eat at school.', [DE_BASHO, WO])
DOKO_TABE = S('どこでごはんを食べますか。', 'Anda makan di mana?', 'Where do you eat?', [DE_BASHO, WO, KA])
EKI_OCHA = S('駅でおちゃを飲みました。', 'Saya minum teh di stasiun.', 'I had tea at the station.', [DE_BASHO, WO, MASHITA])

CARD_WO = card('NをVます',
               'を menandai benda yang dikenai kegiatan dan dibaca "o": ごはんを食べます makan nasi.',
               'を marks the thing the action is done to and is read "o": ごはんを食べます is eat rice.',
               [GOHAN_TABE, MIZU_NOMI])
CARD_NANIMO = card('何もVません',
                   '何も dengan kata kerja bentuk ません artinya tidak ... apa pun.',
                   '何も with a ません verb means not ... anything.',
                   [NANIMO_TABE, ASA_NANIMO])
CARD_DE_BASHO = card('N(tempat)でVます',
                     'で setelah tempat menandai tempat kegiatan berlangsung: うちで di rumah. Beda dengan へ yang menandai arah.',
                     'で after a place marks where an action happens: うちで is at home. へ marks a direction instead.',
                     [UCHI_TEREBI, GAKKOU_GOHAN])

lesson(
    lambda: sesi(new=[taberu, nomu, gohan], card=CARD_WO,
                 sents=[GOHAN_TABE, NANI_TABE, ASA_GOHAN, NANI_NOMI, GOHAN_NEG]),
    lambda: sesi(new=[nanimo], card=CARD_NANIMO,
                 sents=[MIZU_NOMI, OCHA_Q, HAI_OCHA, NANIMO_TABE, ASA_NANIMO, KINOU_NANI_Q],
                 extra=[change(MIZU_NOMI, 'past')]),
    lambda: sesi(new=[miru, terebi, eiga], card=CARD_DE_BASHO,
                 sents=[TEREBI_MI, UCHI_TEREBI, EIGA_Q, KINOU_EIGA, GAKKOU_GOHAN, DOKO_TABE, EKI_OCHA],
                 extra=[particle(GAKKOU_GOHAN, 'で', ['へ', 'に'],
                                 'で menandai tempat kegiatan: 学校で食べます makan di sekolah. へ menandai arah tujuan.',
                                 'で marks where an action happens: 学校で食べます is eat at school. へ marks a direction.'),
                        particle(EKI_IKI, 'へ', ['で', 'と'],
                                 'へ menandai arah tujuan: 駅へ行きます pergi ke stasiun. で untuk tempat kegiatan.',
                                 'へ marks a direction: 駅へ行きます is go to the station. で is for where an action happens.')]),
)


@exam_extra
def _s_ocha(s):
    scene(s, 'Kamu mau menawari temanmu minum teh.', 'You want to offer your friend some tea.', OCHA_Q,
          [MIZU_NOMI, NANI_TABE])


# ---------- Pelajaran 4: ayo, bareng! ----------
issho = word('issho', 'いっしょに', pos='exp')
sakkaa = word('sakkaa', 'サッカー')
suru = verb('shimasu', 'する', 'する', 'suru')
ee = word('ee', 'ええ', pos='exp')
iidesune = word('iidesune', 'いいですね', pos='exp')
chotto = word('chotto', 'ちょっと', pos='exp')
au = verb('aimasu', '会う', 'あう', 'u', emoji=False)

SAKKAA = S('サッカーをします。', 'Saya main sepak bola.', 'I play soccer.', [WO_SHIMASU])
ISSHO_SAKKAA = S('いっしょにサッカーをしませんか。', 'Maukah main sepak bola bersama?', 'Want to play soccer together?',
                 [MASENKA, WO_SHIMASU])
ISSHO_EIGA = S('いっしょにえいがを見ませんか。', 'Maukah menonton film bersama?', 'Want to watch a movie together?',
               [MASENKA, WO])
ISSHO_GOHAN = S('いっしょにごはんを食べませんか。', 'Maukah makan bersama?', 'Want to eat together?', [MASENKA, WO])
NICHI_SAKKAA = S('日曜日にサッカーをしました。', 'Hari Minggu saya main sepak bola.', 'I played soccer on Sunday.',
                 [WO_SHIMASU, MASHITA, JINI])
EE_IIDESUNE = S('ええ、いいですね。', 'Ya, boleh juga.', 'Yeah, sounds good.')
IKIMASHOU = S('行きましょう。', 'Ayo pergi.', "Let's go.", [MASHOU])
TABEMASHOU = S('いっしょに食べましょう。', 'Ayo makan bersama.', "Let's eat together.", [MASHOU])
CHOTTO_S = S('あしたはちょっと…。', 'Besok agak susah.', "Tomorrow doesn't really work.")
SAKKAA_SHIMASHOU = S('サッカーをしましょう。', 'Ayo main sepak bola.', "Let's play soccer.", [MASHOU, WO_SHIMASU])
DOKO_AI = S('どこで会いましょうか。', 'Kita bertemu di mana?', 'Where shall we meet?', [MASHOUKA, DE_BASHO])
EKI_AI = S('駅で会いましょう。', 'Ayo bertemu di stasiun.', "Let's meet at the station.", [MASHOU, DE_BASHO])
NANJI_AI = S('何時に会いましょうか。', 'Kita bertemu jam berapa?', 'What time shall we meet?', [MASHOUKA, JINI])
ROKUJI_AI = S('六時に会いましょう。', 'Ayo bertemu jam enam.', "Let's meet at six.", [MASHOU, JINI])
KINOU_TOMO_AI = S('きのうともだちに会いました。', 'Kemarin saya bertemu teman.', 'I met a friend yesterday.', [MASHITA])

CARD_MASENKA = card('Vませんか・Vましょう',
                    'Untuk mengajak, pakai ませんか (maukah ...?). Untuk menjawab setuju atau mengajak dengan semangat, pakai ましょう (ayo ...).',
                    "To invite someone, use ませんか (would you like to ...?). To agree or say let's, use ましょう.",
                    [ISSHO_EIGA, IKIMASHOU])
CARD_MASHOUKA = card('Vましょうか',
                     'ましょうか dipakai untuk menentukan sesuatu bersama: どこで会いましょうか kita bertemu di mana?',
                     'ましょうか is for deciding things together: どこで会いましょうか means where shall we meet?',
                     [DOKO_AI, EKI_AI])


@exam_extra
def _r_issho(s):
    reply(s, 'Temanmu mengajak. Kamu mau ikut:', 'Your friend invites you. You want to go:', ISSHO_EIGA,
          EE_IIDESUNE, [CHOTTO_S, KINOU_EIGA])


@exam_extra
def _r_chotto(s):
    reply(s, 'Temanmu mengajak. Besok kamu tidak bisa:', "Your friend invites you. You can't make it tomorrow:",
          ISSHO_SAKKAA, CHOTTO_S, [EE_IIDESUNE, SAKKAA_SHIMASHOU])


@exam_extra
def _s_eki(s):
    scene(s, 'Kamu mengusulkan bertemu di stasiun.', 'You suggest meeting at the station.', EKI_AI,
          [EKI_IKI, DOKO_AI])


lesson(
    lambda: sesi(new=[issho, sakkaa, suru], card=CARD_MASENKA,
                 sents=[SAKKAA, ISSHO_SAKKAA, ISSHO_EIGA, ISSHO_GOHAN, NICHI_SAKKAA]),
    lambda: sesi(new=[ee, iidesune, chotto],
                 sents=[EE_IIDESUNE, IKIMASHOU, TABEMASHOU, CHOTTO_S, SAKKAA_SHIMASHOU, ISSHO_EIGA],
                 extra=[_r_issho, _r_chotto]),
    lambda: sesi(new=[au], card=CARD_MASHOUKA,
                 sents=[DOKO_AI, EKI_AI, NANJI_AI, ROKUJI_AI, KINOU_TOMO_AI, ISSHO_GOHAN, TABEMASHOU],
                 extra=[_s_eki, _r_nande]),
)


# ---------- Pelajaran 3: latihan makan dan mengajak ----------
def _r_nani_tabe(s):
    reply(s, 'Temanmu bertanya. Pagi ini kamu tidak sarapan:', "Your friend asks. You skipped breakfast this morning:",
          NANI_TABE, NANIMO_TABE, [GOHAN_TABE, MIZU_NOMI])


@exam_extra
def _r_ocha(s):
    reply(s, 'Temanmu menawarimu teh. Kamu mau:', 'Your friend offers you tea. You want some:', OCHA_Q, HAI_OCHA,
          [MIZU_NOMI, NANIMO_TABE])


def _r_doko_tabe(s):
    reply(s, 'Temanmu bertanya. Kamu biasanya makan siang di sekolah:', 'Your friend asks. You usually have lunch at school:',
          DOKO_TABE, GAKKOU_GOHAN, [UCHI_TEREBI, EKI_OCHA])


lesson(
    lambda: sesi(sents=[GOHAN_TABE, NANI_TABE, ASA_GOHAN, NANI_NOMI, GOHAN_NEG, MIZU_NOMI, OCHA_Q, HAI_OCHA,
                        NANIMO_TABE, ASA_NANIMO],
                 extra=[_r_ocha, _r_nani_tabe]),
    lambda: sesi(sents=[KINOU_NANI_Q, TEREBI_MI, UCHI_TEREBI, EIGA_Q, KINOU_EIGA, GAKKOU_GOHAN, DOKO_TABE, EKI_OCHA,
                        SAKKAA, NICHI_SAKKAA],
                 extra=[_r_doko_tabe, _s_ocha]),
    lambda: sesi(sents=[ISSHO_SAKKAA, ISSHO_EIGA, ISSHO_GOHAN, EE_IIDESUNE, IKIMASHOU, TABEMASHOU, CHOTTO_S,
                        DOKO_AI, EKI_AI, NANJI_AI, ROKUJI_AI],
                 extra=[_r_issho, _r_chotto]),
)


# ---------- Pelajaran 4: janjian ----------
def _r_nanji_ai(s):
    reply(s, 'Temanmu bertanya mau bertemu jam berapa. Jam enam pas untukmu:',
          'Your friend asks what time to meet. Six works for you:', NANJI_AI, ROKUJI_AI, [ROKUJI_KAERI, EKI_AI])


def _r_gohan(s):
    reply(s, 'Temanmu mengajak makan bersama. Kamu mau:', 'Your friend invites you to eat together. You want to:',
          ISSHO_GOHAN, TABEMASHOU, [CHOTTO_S, GOHAN_NEG])


def _s_issho(s):
    scene(s, 'Kamu mau mengajak temanmu menonton film bersama.', 'You want to invite your friend to watch a movie together.',
          ISSHO_EIGA, [KINOU_EIGA, EIGA_Q])


def _r_eiga(s):
    reply(s, 'Temanmu bertanya apa yang kamu lakukan kemarin. Kamu menonton film:',
          'Your friend asks what you did yesterday. You watched a movie:', KINOU_DOKO_Q, KINOU_EIGA,
          [TEREBI_MI, ISSHO_EIGA])


lesson(
    lambda: sesi(sents=[ISSHO_EIGA, EE_IIDESUNE, CHOTTO_S, IKIMASHOU, SAKKAA_SHIMASHOU, ISSHO_SAKKAA, KINOU_EIGA],
                 extra=[_s_issho, _r_issho, _r_chotto]),
    lambda: sesi(sents=[DOKO_AI, EKI_AI, NANJI_AI, ROKUJI_AI, KINOU_TOMO_AI, IKIMASHOU, NANDE_IKI],
                 extra=[_s_eki, _r_nanji_ai, _r_nande]),
    lambda: sesi(sents=[ISSHO_GOHAN, TABEMASHOU, NANI_TABE, NANI_NOMI, OCHA_Q, HAI_OCHA, EIGA_Q],
                 extra=[_r_gohan, _r_ocha, _r_eiga]),
)
end_unit()

stage_exam(3)
checkpoint(3)
