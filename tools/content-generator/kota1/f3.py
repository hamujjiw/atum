# Kota 1 (Fukuoka), Tahap 3: Unit 5 (nama dan asal) dan Unit 6 (punya siapa).
from core import *
from f1 import KA, HAI_SOU, OHAYOU, KONNICHIWA, KONBAN, GENKI_Q, HAI_GENKI
from f2 import KORE, KONO, JA, KASA_NEG

stage(18, 'Kenalan', 'Meeting People',
      'Memperkenalkan diri, menyebut asal dan pekerjaan, dan bilang punya siapa.',
      'Introduce yourself, say where you are from and what you do, and say whose things are.', 'teman-baru')

WD = pattern('wa-desu', 'N1はN2です', 'N1 adalah N2', 'N1 is N2', 'わたしはさくらです')
SAN = pattern('san', '〜さん', 'Pak, Bu, Mbak, Mas (sopan)', 'Mr., Ms. (polite)', 'たなかさん')
JIN = pattern('jin', '〜じん', 'orang (negara) ~', 'person from ~', 'にほんじん')
NO = pattern('no', 'N1のN2', 'N2 dari N1, N2 milik N1', "N1's N2, N2 of N1", 'わたしのともだち')
NOMONO = pattern('no-mono', 'Nの', 'punya N', "N's (one)", 'わたしのです')
MO = pattern('mo', 'N1もN2です', 'N1 juga N2', 'N1 is also N2', 'わたしもがくせいです')
spare('は', WD)
spare('の', NO)
spare('も', MO)

# =====================================================================================================
unit('k1-u5', 18, 'Nama dan Asal', 'Names and Countries',
     'Memperkenalkan diri, menyebut asal, dan menanyakan nama',
     'Introduce yourself, say where you are from, and ask for names', [
         ('Salam kenal', 'Nice to meet you', 'pola'),
         ('Pekerjaan', 'Jobs', 'pola'),
         ('Dari mana?', 'Where from?', 'pola'),
         ('Kenalan di kota', 'Meeting people in town', 'cerita'),
     ])

# ---------- Pelajaran 1: salam kenal ----------
hajime = word('hajimemashite', 'はじめまして', 'はじめまして', 'salam kenal', 'nice to meet you', '🤝', pos='exp')
watashi = word('watashi', 'わたし', 'わたし', 'saya', 'I, me', '🙋', pos='pron')
yoroshiku = word('yoroshiku', 'よろしくおねがいします', 'よろしくおねがいします', 'mohon bantuannya',
                 'please treat me well', '🙇', pos='exp', romaji='yoroshiku onegai shimasu')
kochira = word('kochira', 'こちら', 'こちら', 'ini (sopan, untuk orang)', 'this (polite, for people)', pos='pron')
onamae = word('onamae', 'おなまえ', 'おなまえ', 'nama (orang lain, sopan)', 'name (polite, for others)')
dare = word('dare', 'だれ', 'だれ', 'siapa', 'who', pos='q')
anohito = word('anohito', 'あのひと', 'あのひと', 'orang itu', 'that person', pos='pron')

HAJIME = S('はじめまして。', 'Salam kenal.', 'Nice to meet you.')
HAJ_SAKURA = S('はじめまして。さくらです。', 'Salam kenal. Saya Sakura.', "Nice to meet you. I'm Sakura.")
HAJ_TAN = S('はじめまして。たなかです。', 'Salam kenal. Saya Tanaka.', "Nice to meet you. I'm Tanaka.")
W_SAKURA = S('わたしはさくらです。', 'Saya Sakura.', "I'm Sakura.", [WD])
W_MIDORI = S('わたしはみどりです。', 'Saya Midori.', "I'm Midori.", [WD])
W_YAMADA = S('わたしはやまだです。', 'Saya Yamada.', "I'm Yamada.", [WD])
YORO = S('よろしくおねがいします。', 'Mohon bantuannya.', 'Please treat me well.')
HAJ_YORO = S('はじめまして。よろしくおねがいします。', 'Salam kenal. Mohon bantuannya.',
             'Nice to meet you. Please treat me well.')
S_YORO = S('さくらです。よろしくおねがいします。', 'Saya Sakura. Mohon bantuannya.', "I'm Sakura. Please treat me well.")
KO_TAN = S('こちらはたなかさんです。', 'Ini Pak Tanaka.', 'This is Mr. Tanaka.', [WD, SAN])
KO_YAM = S('こちらはやまださんです。', 'Ini Bu Yamada.', 'This is Ms. Yamada.', [WD, SAN])
KO_SAKURA = S('こちらはさくらさんです。', 'Ini Mbak Sakura.', 'This is Sakura.', [WD, SAN])
KON_TAN = S('こんにちは、たなかさん。', 'Halo, Pak Tanaka.', 'Hello, Mr. Tanaka.', [SAN])
ONAMAE_Q = S('おなまえは？', 'Siapa nama Anda?', "What's your name?")
SAKURA_DESU = S('さくらです。', 'Sakura.', 'Sakura.')
ANO_DARE = S('あのひとはだれですか。', 'Orang itu siapa?', 'Who is that person?', [WD, KA])
ANO_TAN = S('あのひとはたなかさんです。', 'Orang itu Pak Tanaka.', 'That person is Mr. Tanaka.', [WD, SAN])
ANO_YAM = S('あのひとはやまださんです。', 'Orang itu Bu Yamada.', 'That person is Ms. Yamada.', [WD, SAN])
TAN_Q = S('たなかさんですか。', 'Apakah Anda Pak Tanaka?', 'Are you Mr. Tanaka?', [SAN, KA])
IIE_YAMADA = S('いいえ、やまだです。', 'Bukan, saya Yamada.', "No, I'm Yamada.")

CARD_WD = card('N1はN2です',
               'Untuk bilang "N1 adalah N2". は di sini dibaca "wa", dan です di akhir membuat kalimat sopan.',
               'To say "N1 is N2". Here は is read "wa", and です at the end makes the sentence polite.',
               [W_SAKURA, W_MIDORI])
CARD_SAN = card('〜さん',
                'Tambahkan さん setelah nama orang lain supaya sopan, seperti Pak, Bu, Mbak, atau Mas. Jangan dipakai untuk namamu sendiri.',
                "Add さん after other people's names to be polite, like Mr. or Ms. Never use it for your own name.",
                [KO_TAN, KON_TAN])


@exam_extra
def _r_hajime(s):
    reply(s, 'Kamu Sakura. Pak Tanaka bilang:', "You're Sakura. Mr. Tanaka says:", HAJ_TAN, HAJ_SAKURA,
          [ANO_TAN, KO_YAM])


@exam_extra
def _r_onamae(s):
    reply(s, 'Kamu Sakura. Seseorang di acara kenalan bertanya:', "You're Sakura. Someone at a meetup asks:",
          ONAMAE_Q, SAKURA_DESU, [KO_TAN, IIE_YAMADA])


lesson(
    lambda: sesi(new=[hajime, watashi], card=CARD_WD,
                 sents=[HAJIME, HAJ_SAKURA, W_SAKURA, W_MIDORI, HAJ_TAN, W_YAMADA]),
    lambda: sesi(new=[yoroshiku, kochira], card=CARD_SAN,
                 sents=[YORO, KO_TAN, HAJ_YORO, KON_TAN, S_YORO, KO_YAM, KO_SAKURA]),
    lambda: sesi(new=[onamae, dare, anohito],
                 sents=[ONAMAE_Q, SAKURA_DESU, ANO_DARE, ANO_TAN, ANO_YAM, TAN_Q, IIE_YAMADA],
                 extra=[_r_onamae]),
)

# ---------- Pelajaran 2: pekerjaan ----------
gakusei = word('gakusei', 'がくせい', 'がくせい', 'pelajar', 'student', '🧑‍🎓')
sensei = word('sensei', 'せんせい', 'せんせい', 'guru', 'teacher', '👩‍🏫')
isha = word('isha', 'いしゃ', 'いしゃ', 'dokter', 'doctor', '🩺')

W_GAKU = S('わたしはがくせいです。', 'Saya adalah pelajar.', "I'm a student.", [WD])
Y_SEN = S('やまださんはせんせいです。', 'Bu Yamada adalah guru.', 'Ms. Yamada is a teacher.', [SAN, WD])
GAKU_Q = S('がくせいですか。', 'Apakah kamu adalah pelajar?', 'Are you a student?', [KA])
HAI_GAKU = S('はい、がくせいです。', 'Ya, saya pelajar.', "Yes, I'm a student.")
IIE_GAKU_NEG = S('いいえ、がくせいじゃないです。', 'Bukan, saya bukan pelajar.', "No, I'm not a student.", [JA])
ANO_SEN_Q = S('あのひとはせんせいですか。', 'Apakah orang itu adalah guru?', 'Is that person a teacher?', [WD, KA])
T_ISHA = S('たなかさんはいしゃです。', 'Pak Tanaka adalah dokter.', 'Mr. Tanaka is a doctor.', [SAN, WD])
W_RINA = S('わたしはリナです。', 'Saya Rina.', "I'm Rina.", [WD])
W_KIM = S('わたしはキムです。', 'Saya Kim.', "I'm Kim.", [WD])
R_GAKU = S('リナさんはがくせいです。', 'Mbak Rina adalah pelajar.', 'Rina is a student.', [SAN, WD])
K_ISHA_Q = S('キムさんはいしゃですか。', 'Apakah Mas Kim adalah dokter?', 'Is Kim a doctor?', [SAN, WD, KA])
IIE_SEN = S('いいえ、せんせいです。', 'Bukan, dia guru.', "No, he's a teacher.")
W_JOHN = S('わたしはジョンです。', 'Saya John.', "I'm John.", [WD])
J_ISHA = S('ジョンさんはいしゃです。', 'Mas John adalah dokter.', 'John is a doctor.', [SAN, WD])
J_SEN_NEG = S('ジョンさんはせんせいじゃないです。', 'Mas John bukan guru.', "John isn't a teacher.", [SAN, JA])


@exam_extra
def _r_student(s):
    reply(s, 'Kamu pelajar. Seseorang di kafe bertanya:', "You're a student. Someone at the cafe asks:",
          GAKU_Q, HAI_GAKU, [IIE_YAMADA, ANO_TAN])


lesson(
    lambda: sesi(new=[gakusei, sensei, isha],
                 sents=[W_GAKU, Y_SEN, GAKU_Q, HAI_GAKU, IIE_GAKU_NEG, ANO_SEN_Q, T_ISHA],
                 extra=[change(W_GAKU, 'neg')]),
    lambda: sesi(sents=[W_RINA, W_KIM, R_GAKU, K_ISHA_Q, IIE_SEN, Y_SEN, HAI_GAKU],
                 extra=[_r_student]),
    lambda: sesi(sents=[W_JOHN, J_ISHA, J_SEN_NEG, R_GAKU, K_ISHA_Q, IIE_SEN, ANO_SEN_Q],
                 extra=[change(J_ISHA, 'neg')]),
)

# ---------- Pelajaran 3: dari mana? ----------
nihon = word('nihon', 'にほん', 'にほん', 'Jepang', 'Japan', '🗾')
kankoku = word('kankoku', 'かんこく', 'かんこく', 'Korea Selatan', 'South Korea', '🇰🇷')
indoneshia = word('indoneshia', 'インドネシア', 'インドネシア', 'Indonesia', 'Indonesia', '🇮🇩')
amerika = word('amerika', 'アメリカ', 'アメリカ', 'Amerika', 'America', '🇺🇸')

T_NIHON = S('たなかさんはにほんじんです。', 'Pak Tanaka adalah orang Jepang.', 'Mr. Tanaka is Japanese.', [SAN, WD, JIN])
K_KAN = S('キムさんはかんこくじんです。', 'Mas Kim adalah orang Korea.', 'Kim is Korean.', [SAN, WD, JIN])
T_KAN_NEG = S('たなかさんはかんこくじんじゃないです。', 'Pak Tanaka bukan orang Korea.', "Mr. Tanaka isn't Korean.",
              [SAN, JA, JIN])
IIE_NIHON = S('いいえ、にほんじんです。', 'Bukan, dia orang Jepang.', "No, he's Japanese.", [JIN])
Y_NIHON_Q = S('やまださんはにほんじんですか。', 'Apakah Bu Yamada adalah orang Jepang?', 'Is Ms. Yamada Japanese?',
              [SAN, WD, KA, JIN])
W_INDO = S('わたしはインドネシアじんです。', 'Saya adalah orang Indonesia.', "I'm Indonesian.", [WD, JIN])
R_INDO_Q = S('リナさんはインドネシアじんですか。', 'Apakah Mbak Rina adalah orang Indonesia?', 'Is Rina Indonesian?',
             [SAN, WD, KA, JIN])
INDO_Q = S('インドネシアじんですか。', 'Apakah kamu adalah orang Indonesia?', 'Are you Indonesian?', [KA, JIN])
HAI_INDO = S('はい、インドネシアじんです。', 'Ya, saya orang Indonesia.', "Yes, I'm Indonesian.", [JIN])
J_AME = S('ジョンさんはアメリカじんです。', 'Mas John adalah orang Amerika.', 'John is American.', [SAN, WD, JIN])
W_NIHON_NEG = S('わたしはにほんじんじゃないです。', 'Saya bukan orang Jepang.', "I'm not Japanese.", [JA, JIN])

CARD_JIN = card('〜じん',
                'Nama negara + じん artinya orang dari negara itu: にほんじん orang Jepang, かんこくじん orang Korea.',
                'Country + じん means a person from that country: にほんじん is Japanese, かんこくじん is Korean.',
                [T_NIHON, K_KAN])


@exam_extra
def _r_indo(s):
    reply(s, 'Kamu orang Indonesia. Temanmu bertanya:', "You're Indonesian. Your friend asks:", INDO_Q,
          HAI_INDO, [IIE_GAKU_NEG, T_NIHON])


@exam_extra
def _s_indo(s):
    scene(s, 'Kamu mau bilang kamu orang Indonesia.', "You want to say you're Indonesian.", W_INDO,
          [T_NIHON, ANO_DARE])


lesson(
    lambda: sesi(new=[nihon, kankoku], card=CARD_JIN, kana='イ',
                 sents=[T_NIHON, K_KAN, T_KAN_NEG, IIE_NIHON, Y_NIHON_Q, W_KIM]),
    lambda: sesi(new=[indoneshia],
                 sents=[W_INDO, R_INDO_Q, INDO_Q, HAI_INDO, W_NIHON_NEG, T_NIHON],
                 extra=[_r_indo]),
    lambda: sesi(new=[amerika],
                 sents=[J_AME, W_INDO, K_KAN, R_INDO_Q, T_KAN_NEG, W_JOHN],
                 extra=[_s_indo, change(J_AME, 'neg')]),
)

# ---------- Pelajaran 4: kenalan di kota ----------
konbanwa_k = KONBAN

OHA_TAN = S('おはようございます、たなかさん。', 'Selamat pagi, Pak Tanaka.', 'Good morning, Mr. Tanaka.', [SAN])
KONBAN_KIM = S('こんばんは、キムさん。', 'Selamat malam, Mas Kim.', 'Good evening, Kim.', [SAN])
GENKI_TAN = S('たなかさん、げんきですか。', 'Pak Tanaka, apa kabar?', 'Mr. Tanaka, how are you?', [SAN, KA])
RINA_Q = S('リナさんですか。', 'Apakah Anda Mbak Rina?', 'Are you Rina?', [SAN, KA])
HAI_RINA = S('はい、リナです。', 'Ya, saya Rina.', "Yes, I'm Rina.")
IIE_KIM = S('いいえ、キムです。', 'Bukan, saya Kim.', "No, I'm Kim.")


@exam_extra
def _s_ohayou(s):
    scene(s, 'Pagi hari, kamu bertemu Pak Tanaka di stasiun.', 'In the morning, you run into Mr. Tanaka at the station.',
          OHA_TAN, [KONBAN_KIM, KO_TAN])


@exam_extra
def _r_rina(s):
    reply(s, 'Seseorang di kafe menyapamu. Kamu memang Rina:', 'Someone at a cafe greets you. You are Rina:',
          RINA_Q, HAI_SOU, [IIE_KIM, ANO_TAN])


lesson(
    lambda: sesi(sents=[OHA_TAN, KONBAN_KIM, GENKI_TAN, HAI_GENKI, KO_TAN, HAJ_YORO],
                 extra=[_s_ohayou]),
    lambda: sesi(sents=[RINA_Q, HAI_RINA, IIE_KIM, ONAMAE_Q, SAKURA_DESU, INDO_Q, HAI_INDO, W_NIHON_NEG],
                 extra=[_r_rina, _r_onamae]),
    lambda: sesi(sents=[HAJ_TAN, HAJ_SAKURA, ANO_DARE, ANO_YAM, GAKU_Q, HAI_GAKU, K_KAN, OHA_TAN],
                 extra=[_r_hajime, _r_indo, _r_student]),
)
end_unit()

# =====================================================================================================
unit('k1-u6', 18, 'Punya Siapa?', 'Whose Is It?',
     'Menyebut milik, keluarga, dan teman',
     'Talk about whose things are, your family, and your friends', [
         ('Milik saya', 'My things', 'pola'),
         ('Punya siapa?', 'Whose is it?', 'pola'),
         ('Saya juga', 'Me too', 'pola'),
         ('Keluargaku', 'My family', 'cerita'),
     ])

# ---------- Pelajaran 1: punya saya ----------
tomodachi = word('tomodachi', 'ともだち', 'ともだち', 'teman', 'friend', '🧑‍🤝‍🧑')
namae = word('namae', 'なまえ', 'なまえ', 'nama', 'name', emoji='📛')
nihongo = word('nihongo', 'にほんご', 'にほんご', 'bahasa Jepang', 'Japanese (language)', pos='lang')
eigo = word('eigo', 'えいご', 'えいご', 'bahasa Inggris', 'English (language)', pos='lang')

W_KASA = S('これはわたしのかさです。', 'Ini adalah payung saya.', 'This is my umbrella.', [KORE, NO])
W_KABAN = S('それはわたしのかばんです。', 'Itu adalah tas saya.', "That's my bag.", [KORE, NO])
R_TOMO = S('リナさんはわたしのともだちです。', 'Mbak Rina teman saya.', 'Rina is my friend.', [SAN, WD, NO])
K_TOMO = S('キムさんはわたしのともだちです。', 'Mas Kim teman saya.', 'Kim is my friend.', [SAN, WD, NO])
W_NAMAE = S('わたしのなまえはさくらです。', 'Nama saya Sakura.', 'My name is Sakura.', [NO, WD])
TOMO_NAMAE = S('ともだちのなまえはキムです。', 'Nama teman saya Kim.', "My friend's name is Kim.", [NO, WD])
TOMO_INDO = S('ともだちはインドネシアじんです。', 'Teman saya adalah orang Indonesia.', 'My friend is Indonesian.',
              [WD, JIN])
R_SAIFU_Q = S('それはリナさんのさいふですか。', 'Apakah itu dompet Mbak Rina?', "Is that Rina's wallet?",
              [KORE, SAN, NO, KA])
KAGI_NEG = S('それはわたしのかぎじゃないです。', 'Itu bukan kunci saya.', "That's not my key.", [KORE, NO, JA])
KORE_NIHONGO = S('これはにほんごのほんです。', 'Ini adalah buku bahasa Jepang.', 'This is a Japanese book.', [KORE, NO])
KONO_EIGO_Q = S('このほんはえいごのほんですか。', 'Apakah buku ini buku bahasa Inggris?', 'Is this book in English?',
                [KONO, NO, KA])
IIE_NIHONGO = S('いいえ、にほんごのほんです。', 'Bukan, buku bahasa Jepang.', "No, it's in Japanese.", [NO])
NIHONGO_SEN = S('やまださんはにほんごのせんせいです。', 'Bu Yamada adalah guru bahasa Jepang.',
                'Ms. Yamada is a Japanese teacher.', [SAN, WD, NO])

CARD_NO = card('N1のN2',
               'の menghubungkan dua kata benda. わたしのかさ artinya payung saya. Yang menjelaskan disebut lebih dulu.',
               'の links two nouns. わたしのかさ means my umbrella. The describing word comes first.',
               [W_KASA, R_TOMO])

lesson(
    lambda: sesi(new=[tomodachi], card=CARD_NO,
                 sents=[W_KASA, W_KABAN, R_TOMO, K_TOMO, R_SAIFU_Q, KAGI_NEG]),
    lambda: sesi(new=[namae],
                 sents=[W_NAMAE, TOMO_NAMAE, TOMO_INDO, R_TOMO, W_KASA, KAGI_NEG]),
    lambda: sesi(new=[nihongo, eigo],
                 sents=[KORE_NIHONGO, KONO_EIGO_Q, IIE_NIHONGO, NIHONGO_SEN, W_NAMAE],
                 extra=[change(KORE_NIHONGO, 'neg')]),
)

# ---------- Pelajaran 2: punya siapa? ----------
keitai = word('keitai', 'ケータイ', 'ケータイ', 'HP, ponsel', 'cell phone', '📱')

KONO_KASA_R = S('このかさはリナさんのです。', 'Payung ini punya Mbak Rina.', "This umbrella is Rina's.",
                [KONO, SAN, NOMONO])
SONO_KEITAI_DARE = S('そのケータイはだれのですか。', 'HP itu punya siapa?', 'Whose phone is that?', [KONO, NOMONO, KA])
W_NO = S('わたしのです。', 'Punya saya.', "It's mine.", [NOMONO])
HAI_WATASHI = S('はい、わたしのです。', 'Ya, punya saya.', "Yes, it's mine.", [NOMONO])
KONO_KABAN_Q = S('このかばんはキムさんのですか。', 'Apakah tas ini punya Mas Kim?', "Is this bag Kim's?",
                 [KONO, SAN, NOMONO, KA])
HAI_KIM_NO = S('はい、キムさんのです。', 'Ya, punya Mas Kim.', "Yes, it's Kim's.", [SAN, NOMONO])
KONO_KEITAI = S('このケータイはわたしのです。', 'HP ini punya saya.', 'This phone is mine.', [KONO, NOMONO])
SONO_SAIFU = S('そのさいふはたなかさんのです。', 'Dompet itu punya Pak Tanaka.', "That wallet is Mr. Tanaka's.",
               [KONO, SAN, NOMONO])
ANO_KASA_DARE = S('あのかさはだれのですか。', 'Payung yang di sana itu punya siapa?',
                  'Whose umbrella is that over there?', [KONO, NOMONO, KA])
ANO_KASA_YAM = S('あのかさはやまださんのです。', 'Payung yang di sana itu punya Bu Yamada.',
                 "That umbrella over there is Ms. Yamada's.", [KONO, SAN, NOMONO])
KORE_DARE = S('これはだれのですか。', 'Ini punya siapa?', 'Whose is this?', [KORE, NOMONO, KA])

CARD_NOMONO = card('Nの',
                   'Kalau bendanya sudah jelas, cukup sebut pemiliknya + の: わたしの punya saya, リナさんの punya Mbak Rina.',
                   "When the thing is already clear, just say the owner + の: わたしの is mine, リナさんの is Rina's.",
                   [KONO_KASA_R, W_NO])


@exam_extra
def _r_keitai(s):
    reply(s, 'Temanmu bertanya. HP itu memang milikmu:', 'Your friend asks. The phone really is yours:',
          SONO_KEITAI_DARE, W_NO, [KORE_NIHONGO, ANO_KASA_YAM])


lesson(
    lambda: sesi(new=[keitai], card=CARD_NOMONO,
                 sents=[KONO_KASA_R, SONO_KEITAI_DARE, W_NO, KONO_KABAN_Q, HAI_KIM_NO, KONO_KEITAI]),
    lambda: sesi(sents=[SONO_SAIFU, ANO_KASA_DARE, ANO_KASA_YAM, KORE_DARE, HAI_WATASHI, KONO_KEITAI],
                 extra=[_r_keitai, change(KONO_KEITAI, 'q')]),
    lambda: sesi(sents=[KORE_DARE, W_NO, R_SAIFU_Q, KONO_KABAN_Q, HAI_KIM_NO, SONO_KEITAI_DARE, W_KASA],
                 extra=[_r_keitai]),
)

# ---------- Pelajaran 3: saya juga ----------
W_MO = S('わたしもインドネシアじんです。', 'Saya juga orang Indonesia.', "I'm Indonesian too.", [MO, JIN])
Y_MO = S('やまださんもにほんじんです。', 'Bu Yamada juga orang Jepang.', 'Ms. Yamada is Japanese too.', [SAN, MO, JIN])
ANO_MO_Q = S('あのひともインドネシアじんですか。', 'Apakah orang itu juga orang Indonesia?',
             'Is that person Indonesian too?', [MO, KA, JIN])
T_MO = S('たなかさんもわたしのともだちです。', 'Pak Tanaka juga teman saya.', 'Mr. Tanaka is my friend too.',
         [SAN, MO, NO])
W_GAKU_MO = S('わたしもがくせいです。', 'Saya juga pelajar.', "I'm a student too.", [MO])
TOMO_GAKU_Q = S('ともだちもがくせいですか。', 'Apakah temanmu juga pelajar?', 'Is your friend a student too?',
                [MO, KA])
IIE_TOMO_SEN = S('いいえ、ともだちはせんせいです。', 'Bukan, teman saya guru.', 'No, my friend is a teacher.', [WD])
KORE_MO = S('これもわたしのです。', 'Ini juga punya saya.', 'This is mine too.', [KORE, MO, NOMONO])

CARD_MO = card('N1もN2です',
               'も artinya juga. Pakai も sebagai ganti は: わたしもがくせいです artinya saya juga pelajar.',
               'も means also. Use it instead of は: わたしもがくせいです means I am a student too.',
               [W_GAKU_MO, Y_MO])

lesson(
    lambda: sesi(card=CARD_MO, sents=[W_GAKU_MO, Y_MO, W_MO, ANO_MO_Q, T_MO, TOMO_INDO]),
    lambda: sesi(sents=[TOMO_GAKU_Q, IIE_TOMO_SEN, KORE_MO, W_MO, K_TOMO, Y_MO],
                 extra=[change(Y_MO, 'q')]),
    lambda: sesi(sents=[ANO_MO_Q, T_MO, KORE_MO, W_GAKU_MO, TOMO_NAMAE, NIHONGO_SEN, W_NO]),
)

# ---------- Pelajaran 4: keluargaku ----------
name('ミミ', 'ミミ', 'Mimi', 'Mimi (nama hewan)', 'Mimi (pet name)')
kazoku = word('kazoku', 'かぞく', 'かぞく', 'keluarga', 'family', '👨‍👩‍👧')
haha = word('haha', 'はは', 'はは', 'ibu (saya)', 'my mother', '👩')
chichi = word('chichi', 'ちち', 'ちち', 'ayah (saya)', 'my father', '👨')
neko = word('neko', 'ねこ', 'ねこ', 'kucing', 'cat', '🐱')
inu = word('inu', 'いぬ', 'いぬ', 'anjing', 'dog', '🐶')

W_KAZOKU = S('わたしのかぞくです。', 'Ini keluarga saya.', "This is my family.", [NO])
HAHA_SEN = S('はははせんせいです。', 'Ibu saya guru.', 'My mother is a teacher.', [WD])
CHICHI_ISHA = S('ちちはいしゃです。', 'Ayah saya dokter.', 'My father is a doctor.', [WD])
HAHA_MO = S('ははもにほんごのせんせいです。', 'Ibu saya juga guru bahasa Jepang.', 'My mother is a Japanese teacher too.',
            [MO, NO])
W_NEKO = S('わたしのねこです。', 'Ini kucing saya.', "This is my cat.", [NO])
NEKO_NAMAE = S('ねこのなまえはミミです。', 'Nama kucingnya Mimi.', "The cat's name is Mimi.", [NO, WD])
ANO_INU_DARE = S('あのいぬはだれのですか。', 'Anjing yang di sana itu punya siapa?', 'Whose dog is that over there?',
                 [KONO, NOMONO, KA])
TOMO_INU = S('ともだちのいぬです。', 'Anjing teman saya.', "It's my friend's dog.", [NO])


@exam_extra
def _r_inu(s):
    reply(s, 'Di taman, seseorang bertanya tentang anjing yang bermain dengan anjing temanmu:',
          "At the park, someone asks about the dog playing with your friend's dog:",
          ANO_INU_DARE, TOMO_INU, [W_KAZOKU, CHICHI_ISHA])


lesson(
    lambda: sesi(new=[kazoku, haha, chichi], sents=[W_KAZOKU, HAHA_SEN, CHICHI_ISHA, HAHA_MO, T_MO]),
    lambda: sesi(new=[neko, inu], kana='ム',
                 sents=[W_NEKO, NEKO_NAMAE, ANO_INU_DARE, TOMO_INU, W_KAZOKU],
                 extra=[_r_inu]),
    lambda: sesi(kana='むゆへ',
                 sents=[HAHA_SEN, CHICHI_ISHA, W_NEKO, TOMO_INU, KORE_MO, W_GAKU_MO, KONO_KEITAI],
                 extra=[_r_inu, _r_keitai]),
)
end_unit()

stage_exam(18)
checkpoint(18)
