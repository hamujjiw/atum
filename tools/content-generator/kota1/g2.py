# Kota 1 (Fukuoka) baru, Tahap 2 "Kenalan": Unit 3 (kenalan) dan Unit 4 (tentang diriku).
from core import *
from g1 import (SAN, KA, HAI_SOU, SOU_KA, IIE_CHIGAU, KIM_Q, HAI_KIM, TANAKA_Q,
                OHAYOU, OYASUMI, ITTERASSHAI, ITTEKIMASU, DOUITASHI, ARIGATOU_S, DOUMO_ARIGATOU, WAKARIMASEN,
                SUMI_WAKARI, MOUICHIDO, YUKKURI, WAKARIMASHITA, R_ARIGATOU, GOMEN)

stage(18, 'Kenalan', 'Meeting People',
      'Memperkenalkan diri, menanyakan nama dan asal, lalu bercerita tentang dirimu.',
      'Introduce yourself, ask for names and home countries, and talk about yourself.', 'teman-baru')

WD = pattern('wa-desu', 'N1はN2です', 'N1 adalah N2', 'N1 is N2', 'わたしはリナです')
JIN = pattern('jin', '〜じん', 'orang (negara) ~', 'person from ~', 'にほんじん')
JA = pattern('ja-arimasen', 'N1はN2じゃないです', 'N1 bukan N2', 'N1 is not N2', 'わたしはせんせいじゃないです')
MO = pattern('mo', 'N1もN2です', 'N1 juga N2', 'N1 is also N2', 'わたしもがくせいです')
form_pattern('noun', 'neg', JA)
spare('は', WD)
spare('も', MO)
spare('じゃないです', JA)
needs('じゃないです', JA)

# =====================================================================================================
unit('f-u3', 18, 'Kenalan', 'Meeting People',
     'Memperkenalkan diri dan menanyakan nama serta asal orang',
     "Introduce yourself and ask someone's name and home country", [
         ('Bilang nama', 'Say your name', 'pola'),
         ('Menanyakan nama', "Ask someone's name", 'pola'),
         ('Bilang asal negara', 'Say where you are from', 'pola'),
         ('Praktik: kenalan di asrama', 'Practice: meeting people at the dorm', 'cerita'),
     ])
collect('アメリカ', '🇺🇸', 'Amerika', 'America')

# ---------- Paw 1: bilang nama ----------
hajime = word('hajimemashite', 'はじめまして', pos='exp')
watashi = word('watashi', 'わたし', pos='n')
yoroshiku = word('yoroshiku', 'よろしくおねがいします', pos='exp', romaji='yoroshiku onegai shimasu')
kochirakoso = word('kochirakoso', 'こちらこそ', meaning='saya juga (membalas salam)', english='likewise', pos='exp')

HAJIME = S('はじめまして。', 'Salam kenal.', 'Nice to meet you.')
W_RINA = S('わたしはリナです。', 'Saya Rina.', "I'm Rina.", [WD])
W_KIM = S('わたしはキムです。', 'Saya Kim.', "I'm Kim.", [WD])
H_JOHN = S('はじめまして。わたしはジョンです。', 'Salam kenal. Saya John.', "Nice to meet you. I'm John.", [WD])
H_SAKURA = S('はじめまして。わたしはさくらです。', 'Salam kenal. Saya Sakura.', "Nice to meet you. I'm Sakura.", [WD])
W_TANAKA = S('わたしはたなかです。', 'Saya Tanaka.', "I'm Tanaka.", [WD])
W_YAMADA = S('わたしはやまだです。', 'Saya Yamada.', "I'm Yamada.", [WD])
YOROSHIKU = S('よろしくおねがいします。', 'Mohon bantuannya.', 'Please treat me well.')
R_YORO = S('リナです。よろしくおねがいします。', 'Saya Rina. Mohon bantuannya.', "I'm Rina. Please treat me well.")
K_YORO = S('キムです。よろしくおねがいします。', 'Saya Kim. Mohon bantuannya.', "I'm Kim. Please treat me well.")
T_HAJIME = S('はじめまして。たなかです。よろしくおねがいします。', 'Salam kenal. Saya Tanaka. Mohon bantuannya.',
             "Nice to meet you. I'm Tanaka. Please treat me well.")
KOCHIRAKOSO = S('こちらこそ、よろしくおねがいします。', 'Saya juga, mohon bantuannya.', 'Likewise, please treat me well.')
Y_HAJIME = S('はじめまして。わたしはやまだです。よろしくおねがいします。',
             'Salam kenal. Saya Yamada. Mohon bantuannya.', "Nice to meet you. I'm Yamada. Please treat me well.",
             [WD])

CARD_WD = card('わたしは N です',
               'Untuk menyebut namamu, bilang わたしは lalu nama, lalu です. は di sini dibaca "wa".',
               'To say your name, say わたしは, then the name, then です. Here は is read "wa".',
               [W_RINA, W_KIM])

T_FIRST = SC('Hari pertama di asrama. Kamu bertemu teman baru dan mulai memperkenalkan diri. Kamu bilang ...',
             'First day at the dorm. You meet someone new and start introducing yourself. You say ...',
             HAJIME, [OYASUMI, ITTERASSHAI])
T_REPLY_YORO = R('Pak Tanaka memperkenalkan diri:', 'Mr. Tanaka introduces himself:',
                 T_HAJIME, KOCHIRAKOSO, [DOUITASHI, ITTEKIMASU])
T_NAME_KIM = SC('Namamu Kim. Kamu memperkenalkan diri di kelas. Kamu bilang ...',
                'Your name is Kim. You introduce yourself in class. You say ...',
                K_YORO, [KIM_Q, HAI_KIM])

lesson(
    lambda: sesi(new=[hajime, watashi], card=CARD_WD,
                 sents=[HAJIME, W_RINA, W_KIM, H_JOHN, H_SAKURA, W_TANAKA, W_YAMADA]),
    lambda: sesi(new=[yoroshiku, kochirakoso],
                 sents=[YOROSHIKU, R_YORO, K_YORO, T_HAJIME, KOCHIRAKOSO, Y_HAJIME, W_TANAKA, W_YAMADA, H_JOHN],
                 tasks=[T_FIRST, T_REPLY_YORO, T_NAME_KIM]),
)

# ---------- Paw 2: menanyakan nama ----------
onamae = word('onamae', 'おなまえ', pos='n')
shitsurei = word('shitsureidesuga', 'しつれいですが', meaning='maaf (sebelum bertanya)', english='excuse me, but',
                 pos='exp', romaji='shitsurei desu ga')

ONAMAE_Q = S('おなまえは？', 'Siapa nama Anda?', "What's your name?")
SUMI_ONAMAE = S('すみません、おなまえは？', 'Permisi, siapa nama Anda?', "Excuse me, what's your name?")
SUMI_TANAKA_Q = S('すみません、たなかさんですか。', 'Permisi, apakah Anda Pak Tanaka?', 'Excuse me, are you Mr. Tanaka?',
                  [SAN, KA])
SAKURA_Q = S('さくらさんですか。', 'Apakah Anda Mbak Sakura?', 'Are you Sakura?', [SAN, KA])
HAI_SAKURA = S('はい、さくらです。', 'Ya, saya Sakura.', "Yes, I'm Sakura.")
JOHN_Q = S('ジョンさんですか。', 'Apakah Anda Mas John?', 'Are you John?', [SAN, KA])
IIE_W_KIM = S('いいえ、わたしはキムです。', 'Bukan, saya Kim.', "No, I'm Kim.", [WD])
SHITSUREI = S('しつれいですが、おなまえは？', 'Maaf, siapa nama Anda?', "Excuse me, but what's your name?")
SHITSUREI_KIM = S('しつれいですが、キムさんですか。', 'Maaf, apakah Anda Mas Kim?', 'Excuse me, but are you Kim?',
                  [SAN, KA])
SHITSUREI_YAMADA = S('しつれいですが、やまださんですか。', 'Maaf, apakah Anda Bu Yamada?',
                     'Excuse me, but are you Ms. Yamada?', [SAN, KA])
HAI_W_YAMADA = S('はい、わたしはやまだです。', 'Ya, saya Yamada.', "Yes, I'm Yamada.", [WD])

T_ASK_NAME = SC('Di pesta, kamu mau tahu nama orang di sebelahmu dengan sopan. Kamu bilang ...',
                "At a party, you want to politely ask the name of the person next to you. You say ...",
                SHITSUREI, [HAJIME, SOU_KA])
T_CLERK_NAME = R('Namamu Kim. Petugas hotel bertanya:', 'Your name is Kim. The hotel clerk asks:',
                 ONAMAE_Q, W_KIM, [KIM_Q, IIE_CHIGAU])
T_MAYBE_YAMADA = SC('Kamu kira wanita itu Bu Yamada, tapi belum yakin. Kamu bertanya ...',
                    "You think that woman is Ms. Yamada, but you're not sure. You ask ...",
                    SHITSUREI_YAMADA, [HAI_W_YAMADA, W_YAMADA])
T_NOT_JOHN = R('Namamu Kim. Seseorang bertanya:', 'Your name is Kim. Someone asks:',
               JOHN_Q, IIE_W_KIM, [HAI_SOU, SOU_KA])

lesson(
    lambda: sesi(new=[onamae],
                 sents=[ONAMAE_Q, SUMI_ONAMAE, SUMI_TANAKA_Q, SAKURA_Q, HAI_SAKURA, JOHN_Q, IIE_W_KIM, W_RINA]),
    lambda: sesi(new=[shitsurei],
                 sents=[SHITSUREI, SHITSUREI_KIM, SHITSUREI_YAMADA, HAI_W_YAMADA, HAI_SAKURA, ONAMAE_Q],
                 tasks=[T_ASK_NAME, T_CLERK_NAME, T_MAYBE_YAMADA, T_NOT_JOHN]),
)

# ---------- Paw 3: bilang asal negara ----------
indoneshia = word('indoneshia', 'インドネシア', pos='n')
nihon = word('nihon', 'にほん', pos='n')
kankoku = word('kankoku', 'かんこく', meaning='Korea', english='Korea', pos='n')
okuni = word('okuni', 'おくに', meaning='negara asal (orang lain, sopan)', english='home country (polite)', pos='n')
gloss('じん', 'じん', 'orang (negara)', 'person from (country)')

W_INDO = S('わたしはインドネシアじんです。', 'Saya adalah orang Indonesia.', "I'm Indonesian.", [WD, JIN])
T_NIHON = S('たなかさんはにほんじんです。', 'Pak Tanaka adalah orang Jepang.', 'Mr. Tanaka is Japanese.',
            [SAN, WD, JIN])
R_INDO_Q = S('リナさんはインドネシアじんですか。', 'Apakah Mbak Rina adalah orang Indonesia?', 'Is Rina Indonesian?',
             [SAN, WD, JIN, KA])
HAI_INDO = S('はい、インドネシアじんです。', 'Ya, dia adalah orang Indonesia.', "Yes, she's Indonesian.", [JIN])
SAKURA_NIHON = S('さくらさんはにほんじんです。', 'Mbak Sakura adalah orang Jepang.', 'Sakura is Japanese.',
                 [SAN, WD, JIN])
NIHON_Q = S('にほんじんですか。', 'Apakah Anda adalah orang Jepang?', 'Are you Japanese?', [JIN, KA])
IIE_INDO = S('いいえ、インドネシアじんです。', 'Bukan, saya adalah orang Indonesia.', "No, I'm Indonesian.", [JIN])
W_NIHON = S('わたしはにほんじんです。', 'Saya adalah orang Jepang.', "I'm Japanese.", [WD, JIN])
K_KANKOKU = S('キムさんはかんこくじんです。', 'Mas Kim adalah orang Korea.', 'Kim is Korean.', [SAN, WD, JIN])
W_KANKOKU = S('わたしはかんこくじんです。', 'Saya adalah orang Korea.', "I'm Korean.", [WD, JIN])
KANKOKU_Q = S('かんこくじんですか。', 'Apakah Anda adalah orang Korea?', 'Are you Korean?', [JIN, KA])
OKUNI_Q = S('おくには？', 'Anda dari negara mana?', 'Where are you from?')
SUMI_OKUNI = S('すみません、おくには？', 'Permisi, Anda dari negara mana?', 'Excuse me, where are you from?')
HAI_KANKOKU = S('はい、かんこくじんです。', 'Ya, saya adalah orang Korea.', "Yes, I'm Korean.", [JIN])

CARD_JIN = card('〜じん',
                'Nama negara ditambah じん artinya "orang (negara itu)": インドネシア → インドネシアじん.',
                'A country name plus じん means "a person from (that country)": インドネシア → インドネシアじん.',
                [W_INDO, T_NIHON])

T_FROM = R('Kamu orang Indonesia. Teman baru bertanya:', "You're Indonesian. A new friend asks:",
           OKUNI_Q, W_INDO, [NIHON_Q, IIE_CHIGAU])
T_NOT_JP = R('Kamu orang Indonesia. Mas Kim bertanya:', "You're Indonesian. Kim asks:",
             NIHON_Q, IIE_INDO, [HAI_SOU, SOU_KA])
T_TELL_KIM = SC('Temanmu bertanya tentang Mas Kim. Kamu memberi tahu bahwa dia orang Korea. Kamu bilang ...',
                "A friend asks about Kim. You tell them he's Korean. You say ...",
                K_KANKOKU, [KANKOKU_Q, W_KANKOKU])
T_ASK_KOREA = SC('Kamu menebak orang di sebelahmu orang Korea. Kamu bertanya ...',
                 "You guess the person next to you is Korean. You ask ...",
                 KANKOKU_Q, [K_KANKOKU, W_KANKOKU])

lesson(
    lambda: sesi(new=[indoneshia, nihon], card=CARD_JIN,
                 sents=[W_INDO, T_NIHON, R_INDO_Q, HAI_INDO, SAKURA_NIHON, NIHON_Q, IIE_INDO, W_NIHON]),
    lambda: sesi(new=[kankoku, okuni],
                 sents=[K_KANKOKU, W_KANKOKU, KANKOKU_Q, OKUNI_Q, SUMI_OKUNI, HAI_KANKOKU, IIE_INDO],
                 tasks=[T_FROM, T_NOT_JP, T_TELL_KIM, T_ASK_KOREA]),
)

# ---------- Paw 4: praktik, kenalan di asrama ----------
kochira = word('kochira', 'こちら', meaning='ini (sopan, untuk orang)', pos='n')

KOCHIRA_T = S('こちらはたなかさんです。', 'Ini Pak Tanaka.', 'This is Mr. Tanaka.', [WD, SAN])
KOCHIRA_R = S('こちらはリナさんです。', 'Ini Mbak Rina.', 'This is Rina.', [WD, SAN])
KOCHIRA_K = S('こちらはキムさんです。', 'Ini Mas Kim.', 'This is Kim.', [WD, SAN])
KOCHIRA_Y = S('こちらはやまださんです。', 'Ini Bu Yamada.', 'This is Ms. Yamada.', [WD, SAN])
R_HAJIME = S('はじめまして。リナです。よろしくおねがいします。', 'Salam kenal. Saya Rina. Mohon bantuannya.',
             "Nice to meet you. I'm Rina. Please treat me well.")
K_INDO_Q = S('キムさんはインドネシアじんですか。', 'Apakah Mas Kim adalah orang Indonesia?', 'Is Kim Indonesian?',
             [SAN, WD, JIN, KA])
IIE_KANKOKU = S('いいえ、かんこくじんです。', 'Bukan, dia adalah orang Korea.', "No, he's Korean.", [JIN])

P_INTRO_RINA = SC('Kamu mengenalkan Mbak Rina ke Pak Tanaka. Kamu bilang ...',
                  'You introduce Rina to Mr. Tanaka. You say ...',
                  KOCHIRA_R, [R_INDO_Q, W_RINA])
P_MEET_YAMADA = R('Namamu Rina. Bu Yamada memperkenalkan diri:', 'Your name is Rina. Ms. Yamada introduces herself:',
                  Y_HAJIME, R_HAJIME, [ONAMAE_Q, SOU_KA])
P_INTRO_KIM = SC('Di asrama, kamu mengenalkan Mas Kim ke Bu Yamada. Kamu bilang ...',
                 'At the dorm, you introduce Kim to Ms. Yamada. You say ...',
                 KOCHIRA_K, [KIM_Q, W_KIM])
P_ASK_FROM = SC('Kamu mau tahu asal teman barumu dengan sopan. Kamu bertanya ...',
                "You want to politely ask where your new friend is from. You ask ...",
                SUMI_OKUNI, [SUMI_ONAMAE, SHITSUREI_KIM])
P_KIM_KOREA = R('Bu Yamada bertanya tentang Mas Kim:', 'Ms. Yamada asks about Kim:',
                K_INDO_Q, IIE_KANKOKU, [HAI_SOU, IIE_INDO])
P_REPLY_YAMADA = R('Bu Yamada bilang:', 'Ms. Yamada says:', YOROSHIKU, KOCHIRAKOSO, [DOUITASHI, HAJIME])
P_NAME_AGAIN = SC('Bu Yamada menyebut namanya, tapi kamu belum menangkapnya. Kamu bilang ...',
                  "Ms. Yamada says her name, but you didn't catch it. You say ...",
                  MOUICHIDO, [WAKARIMASHITA, KOCHIRAKOSO])
P_INTRO_TANAKA = SC('Kamu mengenalkan Pak Tanaka ke teman-teman asrama. Kamu bilang ...',
                    'You introduce Mr. Tanaka to your dorm friends. You say ...',
                    KOCHIRA_T, [TANAKA_Q, W_TANAKA])

lesson(
    lambda: sesi(new=[kochira],
                 sents=[KOCHIRA_T, KOCHIRA_R, KOCHIRA_K, KOCHIRA_Y, R_HAJIME, K_INDO_Q, OKUNI_Q, HAI_KANKOKU,
                        IIE_INDO, SUMI_ONAMAE],
                 tasks=[P_INTRO_RINA, P_MEET_YAMADA, P_INTRO_KIM, P_ASK_FROM, P_REPLY_YAMADA, T_FIRST]),
    lambda: sesi(sents=[IIE_KANKOKU, K_INDO_Q, KOCHIRA_Y, H_SAKURA, SAKURA_NIHON, ONAMAE_Q, R_YORO],
                 tasks=[P_KIM_KOREA, P_NAME_AGAIN, P_INTRO_TANAKA, T_NOT_JP, T_CLERK_NAME, T_REPLY_YORO]),
)
end_unit()

# =====================================================================================================
unit('f-u4', 18, 'Tentang Diriku', 'About Me',
     'Bercerita tentang pekerjaan, bahasa, dan hal yang sama',
     'Talk about your job, the languages you speak, and what you have in common', [
         ('Bilang pekerjaan dan sekolah', 'Say your job or school', 'pola'),
         ('Bilang bahasa yang kamu bisa', 'Say which languages you speak', 'pola'),
         ('Bilang "aku juga"', 'Say "me too"', 'pola'),
         ('Praktik: kenalan di kelas', 'Practice: meeting classmates', 'cerita'),
     ])

# ---------- Paw 1: pekerjaan dan sekolah ----------
gakusei = word('gakusei', 'がくせい', pos='n')
sensei = word('sensei', 'せんせい', pos='n')
kaishain = word('kaishain', 'かいしゃいん', meaning='karyawan', english='office worker', emoji='💼', pos='n')
isha = word('isha', 'いしゃ', pos='n')

W_GAKUSEI = S('わたしはがくせいです。', 'Saya adalah pelajar.', "I'm a student.", [WD])
T_SENSEI = S('たなかさんはせんせいです。', 'Pak Tanaka adalah guru.', 'Mr. Tanaka is a teacher.', [SAN, WD])
R_GAKUSEI_Q = S('リナさんはがくせいですか。', 'Apakah Mbak Rina adalah pelajar?', 'Is Rina a student?', [SAN, WD, KA])
HAI_GAKUSEI = S('はい、がくせいです。', 'Ya, dia adalah pelajar.', "Yes, she's a student.")
GAKUSEI_Q = S('がくせいですか。', 'Apakah Anda adalah pelajar?', 'Are you a student?', [KA])
K_KAISHAIN = S('キムさんはかいしゃいんです。', 'Mas Kim adalah karyawan.', 'Kim is an office worker.', [SAN, WD])
W_KAISHAIN = S('わたしはかいしゃいんです。', 'Saya adalah karyawan.', "I'm an office worker.", [WD])
Y_SENSEI_Q = S('やまださんはせんせいですか。', 'Apakah Bu Yamada adalah guru?', 'Is Ms. Yamada a teacher?',
               [SAN, WD, KA])
W_SENSEI = S('わたしはせんせいです。', 'Saya adalah guru.', "I'm a teacher.", [WD])
HAI_SENSEI = S('はい、せんせいです。', 'Ya, saya adalah guru.', "Yes, I'm a teacher.")
IIE_GAKUSEI = S('いいえ、がくせいです。', 'Bukan, saya adalah pelajar.', "No, I'm a student.")
Y_ISHA = S('やまださんはいしゃです。', 'Bu Yamada adalah dokter.', 'Ms. Yamada is a doctor.', [SAN, WD])
W_NOT_SENSEI = S('わたしはせんせいじゃないです。', 'Saya bukan guru.', "I'm not a teacher.", [WD, JA])
IIE_NOT_GAKUSEI = S('いいえ、がくせいじゃないです。', 'Bukan, saya bukan pelajar.', "No, I'm not a student.", [JA])
T_NOT_ISHA = S('たなかさんはいしゃじゃないです。', 'Pak Tanaka bukan dokter.', "Mr. Tanaka isn't a doctor.",
               [SAN, WD, JA])
K_NOT_GAKUSEI = S('キムさんはがくせいじゃないです。', 'Mas Kim bukan pelajar.', "Kim isn't a student.", [SAN, WD, JA])
IIE_KAISHAIN = S('いいえ、かいしゃいんです。', 'Bukan, saya adalah karyawan.', "No, I'm an office worker.")
ISHA_Q = S('いしゃですか。', 'Apakah Anda adalah dokter?', 'Are you a doctor?', [KA])
IIE_NOT_ISHA = S('いいえ、いしゃじゃないです。', 'Bukan, saya bukan dokter.', "No, I'm not a doctor.", [JA])
IIE_NOT_SENSEI = S('いいえ、せんせいじゃないです。', 'Bukan, saya bukan guru.', "No, I'm not a teacher.", [JA])

CARD_JA = card('N じゃないです',
               'Untuk bilang "bukan", ganti です dengan じゃないです: がくせいです → がくせいじゃないです.',
               'To say "not", change です to じゃないです: がくせいです → がくせいじゃないです.',
               [W_NOT_SENSEI, IIE_NOT_GAKUSEI])

T_NOT_DOCTOR = R('Kamu pelajar. Pak Tanaka bertanya:', "You're a student. Mr. Tanaka asks:",
                 ISHA_Q, IIE_NOT_ISHA, [HAI_SOU, SOU_KA])
T_NOT_TEACHER = SC('Teman barumu mengira kamu guru, padahal bukan. Kamu bilang ...',
                   "Your new friend thinks you're a teacher, but you're not. You say ...",
                   IIE_NOT_SENSEI, [HAI_SOU, W_SENSEI])
T_YAMADA_DOC = SC('Temanmu bertanya pekerjaan Bu Yamada. Dia dokter. Kamu bilang ...',
                  "Your friend asks what Ms. Yamada does. She's a doctor. You say ...",
                  Y_ISHA, [T_NOT_ISHA, Y_SENSEI_Q])
T_WORKER = R('Kamu karyawan. Teman sekelasmu bertanya:', "You're an office worker. A classmate asks:",
             GAKUSEI_Q, IIE_KAISHAIN, [HAI_SOU, HAI_GAKUSEI])

lesson(
    lambda: sesi(new=[gakusei, sensei, kaishain],
                 sents=[W_GAKUSEI, T_SENSEI, R_GAKUSEI_Q, HAI_GAKUSEI, GAKUSEI_Q, K_KAISHAIN, W_KAISHAIN,
                        Y_SENSEI_Q, W_SENSEI, HAI_SENSEI, IIE_GAKUSEI, IIE_KAISHAIN]),
    lambda: sesi(new=[isha], card=CARD_JA,
                 sents=[Y_ISHA, W_NOT_SENSEI, IIE_NOT_GAKUSEI, T_NOT_ISHA, K_NOT_GAKUSEI, ISHA_Q, IIE_KAISHAIN],
                 tasks=[T_NOT_DOCTOR, T_NOT_TEACHER, T_YAMADA_DOC, T_WORKER]),
)

# ---------- Paw 2: bahasa yang kamu bisa ----------
nihongo = word('nihongo', 'にほんご', pos='n')
eigo = word('eigo', 'えいご', pos='n')
wakaru = verb('wakarimasu', 'わかる', 'わかる', 'u', 'mengerti', 'understand')
sukoshi = word('sukoshi', 'すこし', pos='adv')

NIHONGO_Q = S('にほんごはわかりますか。', 'Apakah Anda mengerti bahasa Jepang?', 'Do you understand Japanese?', [KA])
EIGO_WAKARU = S('えいごはわかります。', 'Saya mengerti bahasa Inggris.', 'I understand English.')
NIHONGO_NO = S('にほんごはわかりません。', 'Saya tidak mengerti bahasa Jepang.', "I don't understand Japanese.")
EIGO_Q = S('えいごはわかりますか。', 'Apakah Anda mengerti bahasa Inggris?', 'Do you understand English?', [KA])
HAI_WAKARU = S('はい、わかります。', 'Ya, saya mengerti.', 'Yes, I understand.')
IIE_WAKARANAI = S('いいえ、わかりません。', 'Tidak, saya tidak mengerti.', "No, I don't understand.")
T_EIGO_Q = S('たなかさん、えいごはわかりますか。', 'Pak Tanaka, apakah Anda mengerti bahasa Inggris?',
             'Mr. Tanaka, do you understand English?', [SAN, KA])
NIHONGO_SUKOSHI = S('にほんごはすこしわかります。', 'Saya sedikit mengerti bahasa Jepang.',
                    'I understand a little Japanese.')
HAI_SUKOSHI = S('はい、すこしわかります。', 'Ya, saya sedikit mengerti.', 'Yes, I understand a little.')
EIGO_SUKOSHI = S('えいごはすこしわかります。', 'Saya sedikit mengerti bahasa Inggris.', 'I understand a little English.')
EIGO_NO = S('えいごはわかりません。', 'Saya tidak mengerti bahasa Inggris.', "I don't understand English.")
SUKOSHI_DAKE = S('にほんごは、すこしです。', 'Bahasa Jepang saya baru sedikit.', 'My Japanese is just a little.')

CARD_WAKARU = card('N は わかります',
                   'わかります artinya "mengerti". わかりません artinya "tidak mengerti". Sebut bahasanya dulu '
                   'dengan は: えいごは わかります.',
                   'わかります means "understand". わかりません means "don\'t understand". Say the language first '
                   'with は: えいごは わかります.',
                   [EIGO_WAKARU, NIHONGO_NO], english_title='N は わかります')

T_LITTLE = R('Pak Tanaka bertanya:', 'Mr. Tanaka asks:', NIHONGO_Q, HAI_SUKOSHI, [IIE_CHIGAU, SOU_KA])
T_NO_ENGLISH = R('Kamu tidak bisa bahasa Inggris. Petugas bertanya:', "You don't speak English. The clerk asks:",
                 EIGO_Q, IIE_WAKARANAI, [HAI_SOU, WAKARIMASHITA])
T_NEW_LEARNER = SC('Kamu baru belajar bahasa Jepang beberapa minggu. Kamu bilang ...',
                   "You've only been learning Japanese for a few weeks. You say ...",
                   NIHONGO_SUKOSHI, [EIGO_WAKARU, W_NIHON])
T_ASK_ENGLISH = SC('Kamu ingin tahu apakah Pak Tanaka bisa bahasa Inggris. Kamu bertanya ...',
                   'You want to know if Mr. Tanaka speaks English. You ask ...',
                   T_EIGO_Q, [EIGO_WAKARU, T_SENSEI])

lesson(
    lambda: sesi(new=[nihongo, eigo, wakaru], card=CARD_WAKARU,
                 sents=[NIHONGO_Q, EIGO_WAKARU, NIHONGO_NO, EIGO_Q, HAI_WAKARU, IIE_WAKARANAI, T_EIGO_Q]),
    lambda: sesi(new=[sukoshi],
                 sents=[NIHONGO_SUKOSHI, HAI_SUKOSHI, EIGO_SUKOSHI, SUKOSHI_DAKE, EIGO_NO, IIE_WAKARANAI, EIGO_Q,
                        IIE_NOT_ISHA, HAI_SENSEI],
                 tasks=[T_LITTLE, T_NO_ENGLISH, T_NEW_LEARNER, T_ASK_ENGLISH]),
)

# ---------- Paw 3: aku juga ----------
daigakusei = word('daigakusei', 'だいがくせい', meaning='mahasiswa', english='university student', emoji='🎓', pos='n')

W_MO_GAKUSEI = S('わたしもがくせいです。', 'Saya juga pelajar.', "I'm a student too.", [MO])
W_MO_INDO = S('わたしもインドネシアじんです。', 'Saya juga orang Indonesia.', "I'm Indonesian too.", [MO, JIN])
K_MO_GAKUSEI = S('キムさんもがくせいです。', 'Mas Kim juga pelajar.', 'Kim is a student too.', [SAN, MO])
R_MO_Q = S('リナさんもがくせいですか。', 'Apakah Mbak Rina juga pelajar?', 'Is Rina a student too?', [SAN, MO, KA])
T_MO_SENSEI = S('たなかさんもせんせいです。', 'Pak Tanaka juga guru.', 'Mr. Tanaka is a teacher too.', [SAN, MO])
W_MO_KAISHAIN = S('わたしもかいしゃいんです。', 'Saya juga karyawan.', "I'm an office worker too.", [MO])
HAI_W_MO = S('はい、わたしもです。', 'Ya, saya juga.', 'Yes, me too.', [MO])
W_DAIGAKUSEI = S('わたしはだいがくせいです。', 'Saya adalah mahasiswa.', "I'm a university student.", [WD])
W_MO_DAIGAKU = S('わたしもだいがくせいです。', 'Saya juga mahasiswa.', "I'm a university student too.", [MO])
R_MO_DAIGAKU = S('リナさんもだいがくせいです。', 'Mbak Rina juga mahasiswa.', 'Rina is a university student too.',
                 [SAN, MO])
DAIGAKUSEI_Q = S('だいがくせいですか。', 'Apakah Anda adalah mahasiswa?', 'Are you a university student?', [KA])
HAI_DAIGAKUSEI = S('はい、だいがくせいです。', 'Ya, saya adalah mahasiswa.', "Yes, I'm a university student.")

CARD_MO = card('N も',
               'も artinya "juga". Ganti は dengan も: わたしは がくせいです → わたしも がくせいです.',
               'も means "also, too". Replace は with も: わたしは がくせいです → わたしも がくせいです.',
               [W_MO_GAKUSEI, K_MO_GAKUSEI])

T_ME_TOO_UNI = R('Kamu juga mahasiswa. Mas Kim bilang:', "You're a university student too. Kim says:",
                 W_DAIGAKUSEI, W_MO_DAIGAKU, [IIE_NOT_GAKUSEI, IIE_CHIGAU])
T_ME_TOO_INDO = R('Kamu orang Indonesia. Mbak Rina bilang:', "You're Indonesian. Rina says:",
                  W_INDO, W_MO_INDO, [NIHON_Q, IIE_KANKOKU])
T_KIM_TOO = SC('Mbak Rina pelajar, dan Mas Kim juga. Kamu bilang tentang Mas Kim ...',
               'Rina is a student, and so is Kim. You say about Kim ...',
               K_MO_GAKUSEI, [R_MO_Q, K_NOT_GAKUSEI])

lesson(
    lambda: sesi(card=CARD_MO,
                 sents=[W_MO_GAKUSEI, W_MO_INDO, K_MO_GAKUSEI, R_MO_Q, T_MO_SENSEI, W_MO_KAISHAIN, HAI_W_MO]),
    lambda: sesi(new=[daigakusei],
                 sents=[W_DAIGAKUSEI, R_MO_DAIGAKU, DAIGAKUSEI_Q, HAI_DAIGAKUSEI, HAI_W_MO, W_MO_KAISHAIN,
                        K_KAISHAIN, IIE_GAKUSEI, Y_ISHA, T_SENSEI],
                 tasks=[T_ME_TOO_UNI, T_ME_TOO_INDO, T_KIM_TOO]),
)

# ---------- Paw 4: praktik, kenalan di kelas ----------
genki = word('genki', 'げんき', meaning='sehat, baik', pos='n')
okage = word('okagesamade', 'おかげさまで', meaning='baik, terima kasih (berkat Anda)', english='fine, thanks to you',
             pos='exp')

GENKI_Q = S('げんきですか。', 'Apa kabar?', 'How are you?', [KA])
HAI_GENKI = S('はい、げんきです。', 'Ya, saya baik.', "Yes, I'm fine.")
KON_GENKI = S('こんにちは。げんきですか。', 'Halo. Apa kabar?', 'Hello. How are you?', [KA])
T_GENKI_Q = S('たなかさん、げんきですか。', 'Pak Tanaka, apa kabar?', 'Mr. Tanaka, how are you?', [SAN, KA])
R_GENKI_Q = S('リナさん、げんきですか。', 'Mbak Rina, apa kabar?', 'Rina, how are you?', [SAN, KA])
OKAGE = S('はい、おかげさまで。', 'Ya, baik, terima kasih.', "Yes, I'm fine, thanks.")
OKAGE_GENKI = S('おかげさまで、げんきです。', 'Saya baik-baik saja, terima kasih.', "I'm doing well, thanks.")

P_HOW_ARE_YOU = R('Pak Tanaka bertanya:', 'Mr. Tanaka asks:', GENKI_Q, HAI_GENKI, [HAI_SOU, DOUITASHI])
P_CLASS_INTRO = SC('Namamu Sakura. Kamu memperkenalkan diri ke teman sekelas. Kamu mulai dengan ...',
                   'Your name is Sakura. You introduce yourself to a classmate. You start with ...',
                   H_SAKURA, [SAKURA_Q, HAI_SAKURA])
P_SPEAK_LITTLE = SC('Gurumu bertanya apakah kamu bisa bahasa Jepang. Kamu baru bisa sedikit. Kamu bilang ...',
                    'Your teacher asks if you understand Japanese. You only know a little. You say ...',
                    HAI_SUKOSHI, [IIE_WAKARANAI, HAI_GENKI])
P_ASK_JOB = SC('Kamu mau tahu apakah teman barumu mahasiswa. Kamu bertanya ...',
               'You want to know if your new friend is a university student. You ask ...',
               DAIGAKUSEI_Q, [W_DAIGAKUSEI, HAI_DAIGAKUSEI])
P_ASK_RINA = SC('Sudah lama kamu tidak bertemu Mbak Rina. Kamu bertanya kabarnya ...',
                "You haven't seen Rina in a while. You ask how she is ...",
                R_GENKI_Q, [R_MO_Q, R_INDO_Q])
P_THANKS_FINE = R('Bu Yamada bertanya:', 'Ms. Yamada asks:', GENKI_Q, OKAGE, [IIE_CHIGAU, SOU_KA])
P_FROM_INDO = R('Kamu orang Indonesia. Teman sekelas bertanya:', "You're Indonesian. A classmate asks:",
                OKUNI_Q, W_INDO, [W_NIHON, KANKOKU_Q])
P_TEACHER_TOO = SC('Pak Tanaka guru, dan Bu Yamada juga. Kamu bilang tentang Pak Tanaka ...',
                   'Mr. Tanaka is a teacher, and so is Ms. Yamada. You say about Mr. Tanaka ...',
                   T_MO_SENSEI, [T_SENSEI, T_NOT_ISHA])

lesson(
    lambda: sesi(new=[genki],
                 sents=[GENKI_Q, HAI_GENKI, T_GENKI_Q, R_GENKI_Q, EIGO_SUKOSHI, W_KAISHAIN, K_NOT_GAKUSEI],
                 tasks=[P_HOW_ARE_YOU, P_CLASS_INTRO, P_SPEAK_LITTLE, P_ASK_JOB, P_FROM_INDO, T_WORKER]),
    lambda: sesi(new=[okage],
                 sents=[OKAGE, OKAGE_GENKI, T_GENKI_Q, KON_GENKI, W_MO_DAIGAKU, NIHONGO_NO, HAI_GAKUSEI],
                 tasks=[P_THANKS_FINE, P_ASK_RINA, P_TEACHER_TOO, T_NOT_TEACHER, T_LITTLE, T_KIM_TOO]),
)
end_unit()

stage_exam(18)
checkpoint(18)
