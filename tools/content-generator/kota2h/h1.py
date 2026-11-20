# Kota 2 (Hiroshima) baru, Tahap 2 "Hari-hariku": Unit h-u1 (jam) dan h-u2 (rutinitas).
# Rancangan: docs/Pemetaan_Hiroshima_atum.md, aturan docs/Pedoman_Kurikulum_atum.md. Kota strict seperti Fukuoka:
# spesifikasi memberi kata baru, kartu pola, kalimat, dan soal tugas (R balasan, SC situasi) per sesi.
# Id butir lama Hiroshima (mnn1/t2.py sampai t8.py di riwayat git) dipakai lagi; kanji mulai di unit ini.
from core import *
from g8 import *  # noqa: F401,F403

city('hiroshima', 'Hiroshima', '広島', 'ひろしま',
     'Dasar: jadwal harian, mengajak teman, suka dan ingin, minta tolong dan izin, dan kanji yang paling umum.',
     'The basics: daily schedules, inviting friends, likes and wishes, asking for help and permission, and the '
     'most common kanji.',
     level=('Dasar', 'Basics'), strict=True, sessions=144,
     can=[('Menceritakan kegiatan sehari-hari dan jamnya', 'Talk about your daily routine and when you do things'),
          ('Mengajak teman, lalu menerima atau menolak ajakan dengan halus',
           'Invite friends, and accept or turn down invitations politely'),
          ('Bilang suka, bisa, dan ingin, minta tolong, dan minta izin',
           'Say what you like, can do, and want, ask for help, and ask permission'),
          ('Membaca kanji paling umum di papan, jadwal, dan menu',
           'Read the most common kanji on signs, schedules, and menus'),
          ('Ngobrol santai dengan teman tentang pengalaman dan pendapat',
           'Chat casually with friends about experiences and opinions')])

stage(2, 'Hari-hariku', 'My Days',
      'Menanyakan jam, jam buka tempat, dan menceritakan kegiatan harianmu.',
      'Ask the time and opening hours, and talk about your daily routine.', 'jago-waktu')

KAN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
JI = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ',
      'じゅうにじ']
for _n in range(1, 13):
    gloss(f'{KAN[_n]}時', JI[_n], f'jam {_n}', f"{_n} o'clock")
for _jp, _kana, _n in (('五分', 'ごふん', 5), ('十分', 'じゅっぷん', 10), ('十五分', 'じゅうごふん', 15),
                       ('二十分', 'にじゅっぷん', 20), ('三十分', 'さんじゅっぷん', 30), ('四十五分', 'よんじゅうごふん', 45)):
    gloss(_jp, _kana, f'{_n} menit', f'{_n} minutes')

fill_group(*[f'{k}時' for k in KAN[1:]])
fill_group('ぎんこう', 'としょかん', 'デパート', 'コンビニ', 'えき', 'ホテル', 'びょういん', 'みせ')

gloss('で', 'で', 'di (tempat kegiatan)', 'at (where something happens)')

gloss('きいてください', 'きいてください', 'silakan tanya', 'please ask')

# =====================================================================================================
unit('h-u1', 2, 'Jam Berapa?', 'What Time Is It?',
     'Menanyakan jam dan jam buka tempat',
     'Ask the time and opening hours', [
         ('Menanyakan jam', 'Ask the time', 'pola'),
         ('Bilang pagi atau sore', 'Say a.m. or p.m.', 'pola'),
         ('Menanyakan jam buka', 'Ask opening hours', 'pola'),
         ('Praktik: di loket informasi', 'Practice: at the information desk', 'cerita'),
     ])

# Angka dari Fukuoka mulai ditulis dengan kanji di unit ini (kanji jam dan jadwal).
for _key, _jp, _kana in (('ichi', '一', 'いち'), ('ni', '二', 'に'), ('san-3', '三', 'さん'), ('yon', '四', 'よん'),
                         ('go', '五', 'ご'), ('roku', '六', 'ろく'), ('nana', '七', 'なな'), ('hachi', '八', 'はち'),
                         ('kyuu', '九', 'きゅう'), ('juu', '十', 'じゅう')):
    word(_key, _jp, _kana)

IMA = pattern('ima-nanji', 'いま〜じです', 'Sekarang jam ~', "It's ~ o'clock now", 'いまなんじですか')
KARAMADE = pattern('kara-made', 'N1からN2まで', 'dari N1 sampai N2', 'from N1 to N2', 'くじからごじまで')
spare('から', KARAMADE)
spare('まで', KARAMADE)

# ---------- Paw 1: menanyakan jam ----------
ima = word('ima', '今', 'いま', pos='time')
nanji = word('nanji', '何時', 'なんじ', pos='q')

IMA_NANJI = S('今何時ですか。', 'Jam berapa sekarang?', 'What time is it now?', [IMA])
SUMI_NANJI = S('すみません、今何時ですか。', 'Permisi, jam berapa sekarang?', 'Excuse me, what time is it now?', [IMA])
IMA_SANJI = S('今三時です。', 'Sekarang jam tiga.', "It's three o'clock now.", [IMA])
IMA_JUUJI = S('今十時です。', 'Sekarang jam sepuluh.', "It's ten o'clock now.", [IMA])
IMA_ICHIJI = S('一時です。', 'Jam satu.', "It's one o'clock.",
                 context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
IMA_YOJI_Q = S('今四時ですか。', 'Apakah sekarang jam empat?', "Is it four o'clock now?", [IMA])
IIE_GOJI = S('いいえ、五時です。', 'Bukan, jam lima.', "No, it's five o'clock.",
             context=('Jawaban untuk "Apakah sekarang jam empat?"', 'Answer to "Is it four o\'clock now?"'))
IMA_HACHIJI_Q = S('今八時ですか。', 'Apakah sekarang jam delapan?', "Is it eight o'clock now?", [IMA])
HAI_HACHIJI = S('はい、八時です。', 'Ya, jam delapan.', "Yes, it's eight o'clock.",
                context=('Jawaban untuk "Apakah sekarang jam delapan?"', 'Answer to "Is it eight o\'clock now?"'))

SANJI_DESU = S('三時です。', 'Jam tiga.', "It's three o'clock.", context=(
    'Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
JUUNIJI = S('十二時です。', 'Jam dua belas.', "It's twelve o'clock.", context=(
    'Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))

CARD_IMA = card('いま〜じです',
                'Jam disebut dengan angka + 時 (じ). Jam 4, 7, dan 9 dibaca よじ, しちじ, dan くじ.',
                "Hours are a number + 時 (じ). 4, 7, and 9 o'clock are read よじ, しちじ, and くじ.",
                [IMA_NANJI, IMA_SANJI])

han = word('han', '半', 'はん', emoji='🌓')

IMA_SHICHIJI_HAN = S('今七時半です。', 'Sekarang jam setengah delapan.', "It's seven thirty now.", [IMA])
IMA_NIJI_HAN = S('二時半です。', 'Jam setengah tiga.', "It's two thirty.",
                   context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
IMA_KUJI_HAN_Q = S('今九時半ですか。', 'Apakah sekarang jam setengah sepuluh?', "Is it nine thirty now?", [IMA])
IIE_JUUJI = S('いいえ、十時です。', 'Bukan, jam sepuluh.', "No, it's ten o'clock.",
              context=('Jawaban untuk "Apakah sekarang jam setengah sepuluh?"', 'Answer to "Is it nine thirty now?"'))
IMA_ROKUJI_HAN = S('六時半です。', 'Jam setengah tujuh.', "It's six thirty.",
                     context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))

HACHIJI_HAN = S('八時半です。', 'Jam setengah sembilan.', "It's eight thirty.", context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
YOJI_HAN = S('四時半です。', 'Jam setengah lima.', "It's four thirty.", context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
NIJI_DESU = S('二時です。', 'Jam dua.', "It's two o'clock.", context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
JUUICHIJI = S('十一時です。', 'Jam sebelas.', "It's eleven o'clock.", context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
ROKUJI_DESU = S('六時です。', 'Jam enam.', "It's six o'clock.", context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
SUMI_HAN_Q = S('すみません、十時半ですか。', 'Permisi, apakah sekarang jam setengah sebelas?', 'Excuse me, is it ten thirty?')

T_ASK_TIME = SC('Ponselmu mati dan kamu tidak tahu jam berapa. Kamu bertanya ke orang di sebelahmu ...',
                "Your phone died and you don't know the time. You ask the person next to you ...",
                SUMI_NANJI, [IMA_SANJI, IIE_GOJI])
T_HALF = R('Temanmu bertanya. Jam menunjukkan 7.30:', 'Your friend asks. The clock says 7:30:',
           IMA_NANJI, IMA_SHICHIJI_HAN, [IMA_JUUJI, IMA_NIJI_HAN])
T_NOT_FOUR = R('Temanmu bertanya. Jam menunjukkan 5.00:', 'Your friend asks. The clock says 5:00:',
               IMA_YOJI_Q, IIE_GOJI, [HAI_HACHIJI, IMA_SHICHIJI_HAN])

lesson(
    lambda: sesi(new=[ima, nanji], card=CARD_IMA,
                 sents=[IMA_NANJI, IMA_SANJI, IMA_JUUJI, IMA_YOJI_Q, IIE_GOJI, SUMI_NANJI, IMA_ICHIJI,
                        IMA_HACHIJI_Q, HAI_HACHIJI, SANJI_DESU, JUUNIJI]),
    lambda: sesi(new=[han],
                 sents=[IMA_SHICHIJI_HAN, IMA_NIJI_HAN, IMA_KUJI_HAN_Q, IIE_JUUJI, IMA_ROKUJI_HAN, HACHIJI_HAN, YOJI_HAN,
                        SUMI_HAN_Q, NIJI_DESU, JUUICHIJI, ROKUJI_DESU],
                 tasks=[T_ASK_TIME, T_HALF, T_NOT_FOUR]),
)

# ---------- Paw 2: pagi atau sore ----------
gozen = word('gozen', '午前', 'ごぜん', pos='ampm')
gogo = word('gogo', '午後', 'ごご', pos='ampm')

GOZEN_KUJI = S('今午前九時です。', 'Sekarang jam sembilan pagi.', "It's 9 a.m. now.", [IMA])
GOZEN_HACHIJI = S('午前八時です。', 'Jam delapan pagi.', "It's 8 a.m.",
                    context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
GOZEN_JUUICHI_Q = S('今午前十一時ですか。', 'Apakah sekarang jam sebelas pagi?', 'Is it 11 a.m. now?', [IMA])
GOZEN_HAI = S('はい、午前十一時です。', 'Ya, jam sebelas pagi.', "Yes, it's 11 a.m.",
              context=('Jawaban untuk "Apakah sekarang jam sebelas pagi?"', 'Answer to "Is it 11 a.m. now?"'))
GOZEN_SHICHIJI_HAN = S('午前七時半です。', 'Jam setengah delapan pagi.', "It's 7:30 a.m.",
                         context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
GOZEN_ROKUJI_Q = S('今午前六時ですか。', 'Apakah sekarang jam enam pagi?', 'Is it 6 a.m. now?', [IMA])

GOGO_NIJI = S('今午後二時です。', 'Sekarang jam dua siang.', "It's 2 p.m. now.", [IMA])
GOGO_ROKUJI_HAN = S('午後六時半です。', 'Jam setengah tujuh malam.', "It's 6:30 p.m.",
                      context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
GOGO_SANJI_Q = S('今午後三時ですか。', 'Apakah sekarang jam tiga sore?', 'Is it 3 p.m. now?', [IMA])
IIE_GOGO = S('いいえ、午後です。', 'Bukan, sudah siang.', "No, it's p.m.",
             context=('Jawaban untuk "Apakah sekarang jam sebelas pagi?" pada jam 11 malam',
                      'Answer to "Is it 11 a.m. now?" at 11 at night'))
GOGO_KUJI = S('午後九時です。', 'Jam sembilan malam.', "It's 9 p.m.",
                context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))
GOGO_YOJI_HAN = S('午後四時半です。', 'Jam setengah lima sore.', "It's 4:30 p.m.",
                    context=('Jawaban untuk "Jam berapa sekarang?"', 'Answer to "What time is it now?"'))

T_MORNING = SC('Jam menunjukkan 9.00 dan matahari baru terbit. Kamu memberi tahu temanmu ...',
               "The clock says 9:00 and the sun has just come up. You tell your friend ...",
               GOZEN_KUJI, [GOGO_KUJI, GOZEN_HACHIJI])
T_EVENING = R('Temanmu bertanya. Di luar sudah gelap, jam menunjukkan 6.30:',
              "Your friend asks. It's dark outside, and the clock says 6:30:",
              IMA_NANJI, GOGO_ROKUJI_HAN, [GOZEN_SHICHIJI_HAN, IMA_NIJI_HAN])
T_AM_PM = R('Temanmu yang baru bangun bertanya. Sebenarnya sudah jam tiga sore:',
            "Your friend who just woke up asks. It's actually already 3 p.m.:",
            GOZEN_JUUICHI_Q, IIE_GOGO, [GOZEN_HAI, GOZEN_KUJI])

lesson(
    lambda: sesi(new=[gozen],
                 sents=[GOZEN_KUJI, GOZEN_HACHIJI, GOZEN_JUUICHI_Q, GOZEN_HAI, GOZEN_SHICHIJI_HAN, GOZEN_ROKUJI_Q,
                        HAI_HACHIJI]),
    lambda: sesi(new=[gogo],
                 sents=[GOGO_NIJI, GOGO_ROKUJI_HAN, GOGO_SANJI_Q, IIE_GOGO, GOGO_KUJI, GOGO_YOJI_HAN, GOZEN_KUJI],
                 tasks=[T_MORNING, T_EVENING, T_AM_PM]),
)

# ---------- Paw 3: jam buka ----------
ginkou = word('ginkou', 'ぎんこう', meaning='bank', english='bank', emoji='🏦')

GINKOU_KARA = S('ぎんこうは九時から三時までです。', 'Bank buka dari jam sembilan sampai jam tiga.',
                'The bank is open from nine to three.', [KARAMADE])
GINKOU_NANJI_KARA = S('ぎんこうは何時からですか。', 'Bank buka mulai jam berapa?', 'What time does the bank open?',
                      [KARAMADE])
GINKOU_NANJI_MADE = S('ぎんこうは何時までですか。', 'Bank buka sampai jam berapa?', 'What time does the bank close?',
                      [KARAMADE])
KUJI_KARA = S('九時からです。', 'Mulai jam sembilan.', 'From nine.', [KARAMADE],
              context=('Jawaban untuk "Bank buka mulai jam berapa?"', 'Answer to "What time does the bank open?"'))
SANJI_MADE = S('三時までです。', 'Sampai jam tiga.', 'Until three.', [KARAMADE],
               context=('Jawaban untuk "Bank buka sampai jam berapa?"', 'Answer to "What time does the bank close?"'))
MISE_KARA = S('このみせは十時から八時までです。', 'Toko ini buka dari jam sepuluh sampai jam delapan.',
              'This shop is open from ten to eight.', [WD, KARAMADE])
GINKOU_DOKO = S('ぎんこうはどこですか。', 'Bank di mana?', 'Where is the bank?', [DOKO])

CARD_KARAMADE = card('N1からN2まで',
                     'から artinya "dari" atau "mulai", まで artinya "sampai". 九時から三時まで: dari jam sembilan '
                     'sampai jam tiga.',
                     'から means "from" and まで means "until". 九時から三時まで: from nine to three.',
                     [GINKOU_KARA, MISE_KARA])

toshokan = word('toshokan', 'としょかん', meaning='perpustakaan', english='library', emoji='📚')

TOSHOKAN_NANJI = S('としょかんは何時からですか。', 'Perpustakaan buka mulai jam berapa?',
                   'What time does the library open?', [KARAMADE])
TOSHOKAN_KARA = S('としょかんは午前九時から午後五時までです。',
                  'Perpustakaan buka dari jam sembilan pagi sampai jam lima sore.',
                  'The library is open from 9 a.m. to 5 p.m.', [KARAMADE])
TOSHOKAN_MADE_Q = S('としょかんは六時までですか。', 'Apakah perpustakaan buka sampai jam enam?',
                    'Is the library open until six?', [KARAMADE])
IIE_GOJI_MADE = S('いいえ、五時までです。', 'Tidak, sampai jam lima.', 'No, until five.', [KARAMADE],
                  context=('Jawaban untuk "Apakah perpustakaan buka sampai jam enam?"',
                           'Answer to "Is the library open until six?"'))
TOSHOKAN_DOKO = S('すみません、としょかんはどこですか。', 'Permisi, perpustakaan di mana?',
                  'Excuse me, where is the library?', [DOKO])
DEPAATO_KARA = S('デパートは十時からです。', 'Department store buka mulai jam sepuluh.',
                 'The department store opens at ten.', [KARAMADE])

T_BANK_OPEN = SC('Kamu mau menukar uang di bank besok pagi. Kamu bertanya ke petugas hotel ...',
                 'You want to change money at the bank tomorrow morning. You ask the hotel clerk ...',
                 GINKOU_NANJI_KARA, [GINKOU_DOKO, KUJI_KARA])
T_LIB_OPEN = R('Temanmu bertanya. Papan perpustakaan bertuliskan 9.00 sampai 17.00:',
               'Your friend asks. The library sign says 9:00 to 17:00:',
               TOSHOKAN_NANJI, KUJI_KARA, [SANJI_MADE, IIE_GOJI_MADE])
T_LIB_CLOSE = R('Temanmu bertanya. Papan perpustakaan bertuliskan 9.00 sampai 17.00:',
                'Your friend asks. The library sign says 9:00 to 17:00:',
                TOSHOKAN_MADE_Q, IIE_GOJI_MADE, [KUJI_KARA, DEPAATO_KARA])

lesson(
    lambda: sesi(new=[ginkou], card=CARD_KARAMADE,
                 sents=[GINKOU_KARA, GINKOU_NANJI_KARA, GINKOU_NANJI_MADE, KUJI_KARA, SANJI_MADE, MISE_KARA,
                        GINKOU_DOKO, GOGO_YOJI_HAN]),
    lambda: sesi(new=[toshokan],
                 sents=[TOSHOKAN_NANJI, TOSHOKAN_KARA, TOSHOKAN_MADE_Q, IIE_GOJI_MADE, TOSHOKAN_DOKO, DEPAATO_KARA,
                        GINKOU_NANJI_MADE],
                 tasks=[T_BANK_OPEN, T_LIB_OPEN, T_LIB_CLOSE]),
)

# ---------- Paw 4: praktik, di loket informasi ----------
# Kanji papan toilet (男, 女) masuk lewat kata orang di loket.
otoko = word('otokonohito', '男の人', 'おとこのひと', emoji='🧔')
onna = word('onnanohito', '女の人', 'おんなのひと', meaning='wanita', english='woman', emoji='👩')
P_OTOKO_DARE = S('あの男の人はだれですか。', 'Siapa pria yang di sana itu?', 'Who is that man over there?', [KONO])
P_OTOKO_TANAKA = S('あの男の人はたなかさんです。', 'Pria yang di sana itu adalah Pak Tanaka.', 'That man over there is Mr. Tanaka.',
                   [KONO, SAN])
P_ONNA_GINKOU = S('あの女の人にきいてください。', 'Silakan tanya ke wanita yang di sana itu.', 'Please ask that woman over there.',
                  [KONO])
P_ONNA_Q = S('あの女の人はやまださんですか。', 'Apakah wanita yang di sana itu Bu Yamada?', 'Is that woman over there Ms. Yamada?',
             [KONO, SAN])
SUMI_GINKOU_MADE = S('すみません、ぎんこうは何時までですか。', 'Permisi, bank buka sampai jam berapa?',
                     'Excuse me, what time does the bank close?', [KARAMADE])
GOGO_SANJI_MADE = S('午後三時までです。', 'Sampai jam tiga sore.', 'Until 3 p.m.', [KARAMADE],
                    context=('Jawaban untuk "Bank buka sampai jam berapa?"', 'Answer to "What time does the bank close?"'))
DEPAATO_NANJI_MADE = S('デパートは何時までですか。', 'Department store buka sampai jam berapa?',
                       'What time does the department store close?', [KARAMADE])
DEPAATO_HACHIJI = S('デパートは午後八時までです。', 'Department store buka sampai jam delapan malam.',
                    'The department store is open until 8 p.m.', [KARAMADE])
IMA_GOGO_NIJI_HAN = S('今午後二時半です。', 'Sekarang jam setengah tiga sore.', "It's 2:30 p.m. now.", [IMA])
KONBINI_KARA = S('コンビニは午前七時から午後十一時までです。',
                 'Konbini buka dari jam tujuh pagi sampai jam sebelas malam.',
                 'The convenience store is open from 7 a.m. to 11 p.m.', [KARAMADE])

P_BANK_CLOSE = SC('Di loket informasi stasiun, kamu mau tahu sampai jam berapa bank buka. Kamu bertanya ...',
                  "At the station information desk, you want to know when the bank closes. You ask ...",
                  SUMI_GINKOU_MADE, [GINKOU_KARA, SUMI_NANJI])
P_BANK_ANSWER = R('Petugas menjawab terlalu cepat, lalu menulis "15.00" di kertas. Temanmu bertanya:',
                  'The clerk answered too fast, then wrote "15:00" on paper. Your friend asks:',
                  GINKOU_NANJI_MADE, GOGO_SANJI_MADE, [GOZEN_KUJI, KUJI_KARA])
P_NOW = R('Petugas bertanya apakah kamu masih sempat. Jam menunjukkan 14.30. Dia bertanya:',
          'The clerk asks if you still have time. The clock says 14:30. She asks:',
          IMA_NANJI, IMA_GOGO_NIJI_HAN, [IMA_SHICHIJI_HAN, GOGO_KUJI])
P_AGAIN_TIME = SC('Petugas menyebut jamnya terlalu cepat. Kamu bilang ...', 'The clerk says the time too fast. You say ...',
                  MOUICHIDO, [WAKARIMASHITA, IMA_NANJI])
P_DEPT = SC('Sesudah dari bank, kamu mau ke department store malam ini. Kamu bertanya ...',
            "After the bank, you want to go to the department store tonight. You ask ...",
            DEPAATO_NANJI_MADE, [DEPAATO_KARA, TOSHOKAN_DOKO])
P_DEPT_A = R('Temanmu bertanya. Papan department store bertuliskan 10.00 sampai 20.00:',
             'Your friend asks. The department store sign says 10:00 to 20:00:',
             DEPAATO_NANJI_MADE, DEPAATO_HACHIJI, [DEPAATO_KARA, KONBINI_KARA])

lesson(
    lambda: sesi(new=[otoko],
                 sents=[SUMI_GINKOU_MADE, GOGO_SANJI_MADE, IMA_GOGO_NIJI_HAN, KONBINI_KARA, P_OTOKO_DARE, P_OTOKO_TANAKA],
                 tasks=[P_BANK_CLOSE, P_BANK_ANSWER, P_NOW, T_ASK_TIME, T_BANK_OPEN, T_EVENING]),
    lambda: sesi(new=[onna],
                 sents=[DEPAATO_NANJI_MADE, DEPAATO_HACHIJI, P_ONNA_GINKOU, P_ONNA_Q, TOSHOKAN_KARA, MISE_KARA],
                 tasks=[P_AGAIN_TIME, P_DEPT, P_DEPT_A, T_LIB_CLOSE, T_AM_PM, T_HALF]),
)
end_unit()

# =====================================================================================================
unit('h-u2', 2, 'Rutinitasku', 'My Routine',
     'Menceritakan kegiatan harian dan jamnya',
     'Talk about your daily routine and when you do things', [
         ('Bilang jam bangun dan tidur', 'Say when you get up and go to bed', 'pola'),
         ('Bercerita kerja dan belajar', 'Talk about work and study', 'pola'),
         ('Bilang yang tidak kamu lakukan', "Say what you don't do", 'pola'),
         ('Praktik: jadwal teman sekamar', "Practice: a roommate's schedule", 'cerita'),
     ])

collect('シャワー', '🚿', 'pancuran, shower', 'shower', key='shawaa')
collect('レポート', '📄', 'laporan', 'report', key='repooto')

for _key, _jp, _kana in (('watashi', '私', 'わたし'), ('gakusei', '学生', 'がくせい'), ('sensei', '先生', 'せんせい')):
    word(_key, _jp, _kana)

MASU = pattern('masu', 'Vます', 'kata kerja bentuk sopan', 'polite verb form', 'まいにちべんきょうします')
JINI = pattern('ji-ni', 'N(waktu)にVます', 'V pada waktu N', 'V at time N', 'しちじにおきます')
MASEN = pattern('masen', 'Vません', 'tidak V (sopan)', "don't V (polite)", 'はたらきません')
form_pattern('verb', 'neg', MASEN)
spare('に', JINI)
fill_group('毎日', '毎朝')

# ---------- Paw 1: bangun dan tidur ----------
okimasu = verb('okimasu', 'おきる', 'おきる', 'ru')
nemasu = verb('nemasu', 'ねる', 'ねる', 'ru')

OKIMASU = S('六時におきます。', 'Saya bangun jam enam.', 'I get up at six.', [MASU, JINI])
NEMASU = S('十一時にねます。', 'Saya tidur jam sebelas.', 'I go to bed at eleven.', [MASU, JINI])
NANJI_OKI = S('何時におきますか。', 'Kamu bangun jam berapa?', 'What time do you get up?', [MASU, JINI])
NANJI_NE = S('何時にねますか。', 'Kamu tidur jam berapa?', 'What time do you go to bed?', [MASU, JINI])
SHICHIJI_OKI = S('七時におきます。', 'Saya bangun jam tujuh.', 'I get up at seven.', [MASU, JINI])
JUUNIJI_NE = S('十二時にねます。', 'Saya tidur jam dua belas.', 'I go to bed at twelve.', [MASU, JINI])
RINA_OKI = S('リナさんは五時におきます。', 'Mbak Rina bangun jam lima.', 'Rina gets up at five.', [SAN, MASU, JINI])
TANAKA_NE = S('たなかさんは十時にねます。', 'Pak Tanaka tidur jam sepuluh.', 'Mr. Tanaka goes to bed at ten.',
              [SAN, MASU, JINI])

CARD_MASU = card('Vます',
                 'Kata kerja sopan berakhir ます. Jamnya ditandai に: 六時におきます, saya bangun jam enam.',
                 'Polite verbs end in ます. The time is marked with に: 六時におきます, I get up at six.',
                 [OKIMASU, NEMASU])

goro = word('goro', 'ごろ', meaning='sekitar (jam)', english='around (a time)', pos='adv')

ROKUJI_GORO = S('六時半ごろおきます。', 'Saya bangun sekitar jam setengah tujuh.', 'I get up around six thirty.',
                [MASU])
JUUJI_GORO = S('十時ごろねます。', 'Saya tidur sekitar jam sepuluh.', 'I go to bed around ten.', [MASU])
GORO_Q = S('何時ごろねますか。', 'Kamu tidur sekitar jam berapa?', 'Around what time do you go to bed?', [MASU])
KIM_GORO = S('キムさんは八時ごろおきます。', 'Mas Kim bangun sekitar jam delapan.', 'Kim gets up around eight.',
             [SAN, MASU])
GOZEN_NIJI_NE = S('午前二時にねます。', 'Saya tidur jam dua pagi.', 'I go to bed at 2 a.m.', [MASU, JINI])
GOGO_JUUJI_GORO = S('午後十時ごろねます。', 'Saya tidur sekitar jam sepuluh malam.', 'I go to bed around 10 p.m.', [MASU])

T_TELL_WAKE = R('Teman barumu bertanya. Kamu selalu bangun jam 7.00:', 'Your new friend asks. You always get up at 7:00:',
                NANJI_OKI, SHICHIJI_OKI, [NEMASU, JUUJI_GORO])
T_ASK_BED = SC('Kamu mau tahu teman sekamarmu biasanya tidur jam berapa. Kamu bertanya ...',
               "You want to know what time your roommate usually goes to bed. You ask ...",
               GORO_Q, [NANJI_OKI, JUUJI_GORO])
T_LATE = R('Temanmu bertanya. Kamu tidur sekitar jam sepuluh malam:', 'Your friend asks. You go to bed around 10 p.m.:',
           NANJI_NE, GOGO_JUUJI_GORO, [ROKUJI_GORO, GOZEN_NIJI_NE])

lesson(
    lambda: sesi(new=[okimasu, nemasu], card=CARD_MASU,
                 sents=[OKIMASU, NEMASU, NANJI_OKI, NANJI_NE, SHICHIJI_OKI, JUUNIJI_NE, RINA_OKI, TANAKA_NE]),
    lambda: sesi(new=[goro],
                 sents=[ROKUJI_GORO, JUUJI_GORO, GORO_Q, KIM_GORO, GOZEN_NIJI_NE, GOGO_JUUJI_GORO, NANJI_OKI],
                 tasks=[T_TELL_WAKE, T_ASK_BED, T_LATE]),
)

# ---------- Paw 2: kerja dan belajar ----------
hataraku = verb('hatarakimasu', 'はたらく', 'はたらく', 'u')
benkyou = verb('benkyoushimasu', 'べんきょうする', 'べんきょうする', 'suru', 'belajar', 'study')

KUJI_HATARAKU = S('九時からはたらきます。', 'Saya kerja mulai jam sembilan.', 'I start work at nine.', [MASU, KARAMADE])
HATARAKU_MADE = S('九時から五時まではたらきます。', 'Saya kerja dari jam sembilan sampai jam lima.',
                  'I work from nine to five.', [MASU, KARAMADE])
NANJI_MADE_HATARAKU = S('何時まではたらきますか。', 'Kamu kerja sampai jam berapa?', 'Until what time do you work?',
                        [MASU, KARAMADE])
BENKYOU_JI = S('八時にべんきょうします。', 'Saya belajar jam delapan.', 'I study at eight.', [MASU, JINI])
NANJI_BENKYOU = S('何時にべんきょうしますか。', 'Kamu belajar jam berapa?', 'What time do you study?',
                  [MASU, JINI])
TANAKA_HATARAKU = S('たなかさんはぎんこうではたらきます。', 'Pak Tanaka kerja di bank.', 'Mr. Tanaka works at a bank.',
                    [SAN, MASU])
GOGO_BENKYOU = S('午後一時から三時までべんきょうします。', 'Saya belajar dari jam satu sampai jam tiga siang.',
                 'I study from 1 to 3 p.m.', [MASU, KARAMADE])
RINA_BENKYOU = S('リナさんはとしょかんでべんきょうします。', 'Mbak Rina belajar di perpustakaan.',
                 'Rina studies at the library.', [SAN, MASU])

CARD_JINI = card('N(waktu)にVます',
                 'Jam yang tepat ditandai に (八時にべんきょうします). Dengan から dan まで, に tidak dipakai.',
                 'An exact time takes に (八時にべんきょうします). With から and まで, に is dropped.',
                 [BENKYOU_JI, HATARAKU_MADE])

mainichi = word('mainichi', '毎日', 'まいにち', pos='time')
maiasa = word('maiasa', '毎朝', 'まいあさ', pos='time')
arubaito = word('arubaito', 'アルバイト', meaning='kerja paruh waktu', english='part-time job', emoji='🧑‍🍳')

MAINICHI_BENKYOU = S('毎日べんきょうします。', 'Saya belajar setiap hari.', 'I study every day.', [MASU])
MAIASA_OKI = S('毎朝六時におきます。', 'Setiap pagi saya bangun jam enam.', 'I get up at six every morning.',
               [MASU, JINI])
MAINICHI_HATARAKU = S('毎日はたらきますか。', 'Apakah kamu kerja setiap hari?', 'Do you work every day?', [MASU])
ARUBAITO_KARA = S('アルバイトは五時からです。', 'Kerja paruh waktunya mulai jam lima.', 'My part-time job starts at five.',
                  [KARAMADE])
MAIASA_BENKYOU = S('毎朝七時からべんきょうします。', 'Setiap pagi saya belajar mulai jam tujuh.',
                   'I study from seven every morning.', [MASU, KARAMADE])
ARUBAITO_NANJI = S('アルバイトは何時までですか。', 'Kerja paruh waktunya sampai jam berapa?',
                   'Until what time is your part-time job?', [KARAMADE])
HAI_MAINICHI = S('はい、毎日はたらきます。', 'Ya, saya kerja setiap hari.', 'Yes, I work every day.', [MASU])

T_WORK_HOURS = R('Teman barumu bertanya. Kamu kerja jam 9.00 sampai 17.00:', 'Your new friend asks. You work 9:00 to 17:00:',
                 NANJI_MADE_HATARAKU, HATARAKU_MADE, [KUJI_HATARAKU, BENKYOU_JI])
T_STUDY_DAILY = SC('Temanmu kagum karena bahasa Jepangmu cepat maju. Kamu menjelaskan bahwa kamu belajar setiap hari ...',
                   "Your friend is impressed by how fast your Japanese is improving. You explain you study every day ...",
                   MAINICHI_BENKYOU, [MAINICHI_HATARAKU, BENKYOU_JI])
T_JOB_TIME = R('Temanmu bertanya. Kerja paruh waktumu sampai jam sepuluh malam:',
               'Your friend asks. Your part-time job lasts until 10 p.m.:',
               ARUBAITO_NANJI, S('午後十時までです。', 'Sampai jam sepuluh malam.', 'Until 10 p.m.', [KARAMADE],
                                 context=('Jawaban untuk "Kerja paruh waktunya sampai jam berapa?"',
                                          'Answer to "Until what time is your part-time job?"')),
               [ARUBAITO_KARA, MAIASA_BENKYOU])

lesson(
    lambda: sesi(new=[hataraku, benkyou], card=CARD_JINI,
                 sents=[KUJI_HATARAKU, HATARAKU_MADE, NANJI_MADE_HATARAKU, BENKYOU_JI, NANJI_BENKYOU, TANAKA_HATARAKU,
                        GOGO_BENKYOU, RINA_BENKYOU]),
    lambda: sesi(new=[mainichi, arubaito],
                 sents=[MAINICHI_BENKYOU, MAINICHI_HATARAKU, ARUBAITO_KARA, ARUBAITO_NANJI, HAI_MAINICHI, GOGO_BENKYOU,
                        NANJI_BENKYOU],
                 tasks=[T_WORK_HOURS, T_STUDY_DAILY, T_JOB_TIME]),
)

# ---------- Paw 3: yang tidak kamu lakukan ----------
yasumu = verb('yasumimasu', '休む', 'やすむ', 'u')
owaru = verb('owarimasu', 'おわる', 'おわる', 'u', 'selesai', 'end, finish')

HATARAKIMASEN = S('リナさんははたらきません。', 'Mbak Rina tidak kerja.', "Rina doesn't work.", [SAN, MASEN])
BENKYOU_MASEN = S('わたしは午前はべんきょうしません。', 'Saya tidak belajar pagi hari.', "I don't study in the morning.",
                  [MASEN])
YASUMIMASU = S('わたしは休みます。', 'Saya libur.', "I'm taking the day off.", [MASU])
NEMASEN = S('十二時まではねません。', 'Saya tidak tidur sebelum jam dua belas.', "I don't go to bed before twelve.",
            [MASEN, KARAMADE])
OWARU = S('アルバイトは五時におわります。', 'Kerja paruh waktunya selesai jam lima.', 'My part-time job ends at five.',
           [MASU, JINI])
NANJI_OWARU = S('アルバイトは何時におわりますか。', 'Kerja paruh waktunya selesai jam berapa?',
                'What time does your part-time job end?', [MASU, JINI])
YASUMIMASEN = S('わたしは休みません。毎日はたらきます。', 'Saya tidak libur. Saya kerja setiap hari.',
                "I don't take days off. I work every day.", [MASEN, MASU])
OKIMASEN = S('わたしはここではたらきません。', 'Saya tidak kerja di sini.', "I don't work here.", [MASEN])

CARD_MASEN = card('Vません',
                  'Untuk bilang "tidak", ます diganti ません: はたらきます (kerja), はたらきません (tidak kerja).',
                  'To say "don\'t", replace ます with ません: はたらきます (work), はたらきません (don\'t work).',
                  [HATARAKIMASEN, YASUMIMASU])

shigoto = word('shigoto', 'しごと')
taihen = adj_na('taihen', 'たいへん')

SHIGOTO_TAIHEN = S('しごとはたいへんです。', 'Kerjanya berat.', 'Work is tough.', [WD])
SHIGOTO_NANJI = S('しごとは何時からですか。', 'Kerjanya mulai jam berapa?', 'What time does work start?',
                  [KARAMADE])
SHIGOTO_HACHIJI = S('しごとは午前八時からです。', 'Kerjanya mulai jam delapan pagi.', 'Work starts at 8 a.m.',
                    [KARAMADE])
ARUBAITO_TAIHEN_Q = S('アルバイトはたいへんですか。', 'Apakah kerja paruh waktunya berat?', 'Is your part-time job tough?',
                      [KA])
IIE_TAIHEN_JA = S('いいえ、たいへんじゃないです。', 'Tidak, tidak berat.', "No, it isn't tough.", [JA],
                  context=('Jawaban untuk "Apakah kerja paruh waktunya berat?"', 'Answer to "Is your part-time job tough?"'))
SHIGOTO_OWARU_Q = S('しごとは何時におわりますか。', 'Kerjanya selesai jam berapa?', 'What time does work end?',
                    [MASU, JINI])
ROKUJI_OWARU = S('六時におわります。', 'Selesai jam enam.', 'It ends at six.', [MASU, JINI],
                 context=('Jawaban untuk "Kerjanya selesai jam berapa?"', 'Answer to "What time does work end?"'))

T_DAY_OFF = SC('Rekan kerjamu mengajak rapat hari ini. Kamu memberi tahu bahwa kamu libur ...',
               "Your coworker wants to meet today. You tell them you're taking the day off ...",
               YASUMIMASU, [HATARAKU_MADE, SHIGOTO_TAIHEN])
T_ENDS = R('Temanmu bertanya. Kerjamu selesai jam enam:', 'Your friend asks. Your work ends at six:',
           SHIGOTO_OWARU_Q, ROKUJI_OWARU, [SHIGOTO_HACHIJI, OKIMASEN])
T_NOT_TOUGH = R('Temanmu bertanya. Kerja paruh waktumu di kafe santai saja:', 'Your friend asks. Your part-time cafe job is easy:',
                ARUBAITO_TAIHEN_Q, IIE_TAIHEN_JA, [SHIGOTO_TAIHEN, YASUMIMASEN])

lesson(
    lambda: sesi(new=[yasumu, owaru], card=CARD_MASEN,
                 sents=[HATARAKIMASEN, BENKYOU_MASEN, YASUMIMASU, NEMASEN, OWARU, NANJI_OWARU, YASUMIMASEN, OKIMASEN]),
    lambda: sesi(new=[shigoto, taihen],
                 sents=[SHIGOTO_TAIHEN, SHIGOTO_NANJI, SHIGOTO_HACHIJI, ARUBAITO_TAIHEN_Q, IIE_TAIHEN_JA,
                        SHIGOTO_OWARU_Q, ROKUJI_OWARU, HATARAKIMASEN],
                 tasks=[T_DAY_OFF, T_ENDS, T_NOT_TOUGH]),
)

# ---------- Paw 4: praktik, jadwal teman sekamar ----------
P_OKI_Q = S('リナさんは毎朝何時におきますか。', 'Mbak Rina setiap pagi bangun jam berapa?',
            'What time does Rina get up every morning?', [SAN, MASU, JINI])
P_GOJI_HAN = S('五時半におきます。', 'Saya bangun jam setengah enam.', 'I get up at five thirty.', [MASU, JINI])
P_HAYAI = S('毎朝五時半におきます。アルバイトは六時からです。',
            'Setiap pagi saya bangun jam setengah enam. Kerja paruh waktunya mulai jam enam.',
            'I get up at five thirty every morning. My part-time job starts at six.', [MASU, JINI, WD, KARAMADE])
P_KYOU_NE = S('わたしは十時にねます。', 'Saya tidur jam sepuluh.', "I'm going to bed at ten.", [MASU, JINI])
P_BENKYOU_MADE = S('十一時までべんきょうします。', 'Saya belajar sampai jam sebelas.', 'I study until eleven.',
                   [MASU, KARAMADE])
P_DAIJOUBU = S('だいじょうぶです。毎日はたらきません。', 'Tidak apa-apa. Saya tidak kerja setiap hari.',
               "It's fine. I don't work every day.", [MASEN])

nemui = adj_i('nemui', 'ねむい', meaning='mengantuk', english='sleepy', emoji='😪')
P_NEMUI = S('ねむいです。ねます。', 'Saya ngantuk. Saya tidur dulu.', "I'm sleepy. I'm going to bed.")
P_NEMUI_Q = S('ねむいですか。', 'Apakah kamu ngantuk?', 'Are you sleepy?')
P_NEMUI_KARA = S('毎朝五時におきますから、ねむいです。', 'Saya ngantuk karena setiap pagi bangun jam lima.',
                 "I get up at five every morning, so I'm sleepy.")

P_ROOMMATE_ASK = SC('Kamar asramamu dipakai berdua. Kamu mau tahu jam bangun Mbak Rina supaya tidak berisik. Kamu bertanya ...',
                    "You share your dorm room. You want to know when Rina gets up so you don't wake her. You ask ...",
                    P_OKI_Q, [P_GOJI_HAN, NANJI_NE])
P_ROOMMATE_A = R('Mbak Rina balik bertanya. Kamu bangun jam setengah enam karena kerja paruh waktu:',
                 'Rina asks you back. You get up at five thirty for your part-time job:',
                 NANJI_OKI, P_HAYAI, [P_KYOU_NE, YASUMIMASU])
P_TONIGHT = SC('Malam ini kamu capek dan mau tidur cepat, jam sepuluh. Kamu memberi tahu Mbak Rina ...',
               "You're tired tonight and want to go to bed early, at ten. You tell Rina ...",
               P_KYOU_NE, [P_BENKYOU_MADE, JUUJI_GORO])
P_STUDY_LATE = R('Mbak Rina bertanya. Ada ujian, jadi kamu belajar sampai jam sebelas:',
                 'Rina asks. You have a test, so you study until eleven:',
                 GORO_Q, P_BENKYOU_MADE, [P_GOJI_HAN, MAINICHI_BENKYOU])
P_NOT_EVERYDAY = R('Mbak Rina khawatir kamu kerja terlalu keras. Dia bilang:',
                   "Rina worries you work too hard. She says:",
                   SHIGOTO_TAIHEN, P_DAIJOUBU, [HATARAKU_MADE, HAI_MAINICHI])

lesson(
    lambda: sesi(new=[maiasa],
                 sents=[P_OKI_Q, P_GOJI_HAN, P_HAYAI, MAIASA_OKI, MAIASA_BENKYOU, SHIGOTO_NANJI, NANJI_BENKYOU],
                 tasks=[P_ROOMMATE_ASK, P_ROOMMATE_A, T_STUDY_DAILY, T_DAY_OFF, T_NOT_TOUGH, T_TELL_WAKE]),
    lambda: sesi(new=[nemui],
                 sents=[P_KYOU_NE, P_BENKYOU_MADE, P_DAIJOUBU, P_NEMUI, P_NEMUI_Q, OWARU, MAIASA_BENKYOU],
                 tasks=[P_TONIGHT, P_STUDY_LATE, P_NOT_EVERYDAY, T_ENDS, T_WORK_HOURS, T_ASK_BED]),
)
end_unit()

stage_exam(2)
checkpoint(2)
