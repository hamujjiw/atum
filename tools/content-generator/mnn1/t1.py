# Tahap 1: Unit 1 (perkenalan) dan Unit 2 (benda dan tempat). Tanpa kanji.
from core import *

city('fukuoka', 'Fukuoka', '福岡', 'ふくおか',
     'Kota pertama: perkenalan, benda, waktu, dan kegiatan sehari-hari.',
     'The first city: introductions, things, time, and everyday activities.')

stage(1, 'Langkah Pertama', 'First Steps',
      'Memperkenalkan diri, menunjuk benda, dan bertanya tempat.',
      'Introduce yourself, point at things, and ask where places are.', 'siap-ke-jepang')

name('リナ', 'リナ', 'Rina', 'Rina (nama)', 'Rina (name)')
name('たなか', 'たなか', 'Tanaka', 'Tanaka (nama keluarga)', 'Tanaka (family name)')
name('やまだ', 'やまだ', 'Yamada', 'Yamada (nama keluarga)', 'Yamada (family name)')
name('キム', 'キム', 'Kim', 'Kim (nama)', 'Kim (name)')
name('ジョン', 'ジョン', 'John', 'John (nama)', 'John (name)')
name('さくら', 'さくら', 'Sakura', 'Sakura (nama)', 'Sakura (name)')
name('みどり', 'みどり', 'Midori', 'Midori (nama)', 'Midori (name)')

# Kelompok kata sejenis untuk pengecoh isi bagian kosong dan soal ubah bentuk. Kata yang belum diajarkan
# dilewati saat dipakai, jadi kelompok boleh memuat kata dari unit sesudahnya.
fill_group('たなか', 'やまだ', 'キム', 'ジョン', 'リナ', 'さくら')  # nama tidak pernah dikosongkan, hanya diganti di soal ubah bentuk
fill_group('にほん', 'インドネシア', 'かんこく', 'アメリカ')
fill_group('がくせい', 'せんせい', 'いしゃ')
fill_group('おはようございます', 'こんにちは', 'こんばんは')
fill_group('これ', 'それ', 'あれ')
fill_group('この', 'その', 'あの')
fill_group('ここ', 'そこ', 'あそこ')
fill_group('かさ', 'かばん', 'ほん', 'かぎ', 'さいふ', 'ケータイ', 'くつ')
fill_group('みず', 'おちゃ', 'コーヒー')
fill_group('トイレ', 'でぐち', 'エレベーター', 'びょういん')
fill_group('にほんご', 'えいご')
fill_group('きょう', 'あした', 'きのう')
fill_group('毎日', '毎朝', '毎週')
fill_group('学校', '駅', 'スーパー', 'ぎんこう', 'こうえん', 'びょういん', 'デパート', 'としょかん', 'えいがかん')
gloss('じん', 'じん', 'orang (negara)', 'person from (country)')

# =====================================================================================================
unit('u1', 1, 'Perkenalan', 'Introductions',
     'Memperkenalkan diri, menyebut asal, dan menanyakan nama',
     'Introduce yourself, say where you are from, and ask for names', [
         ('Salam kenal', 'Nice to meet you', 'pola'),
         ('Bukan, saya...', "No, I'm...", 'pola'),
         ('Dari mana?', 'Where from?', 'pola'),
         ('Kenalan di kota', 'Meeting people in town', 'cerita'),
     ])

WD = pattern('wa-desu', 'N1はN2です', 'N1 adalah N2', 'N1 is N2', 'わたしはリナです')
SAN = pattern('san', '〜さん', 'Pak, Bu, Mbak, Mas (sopan)', 'Mr., Ms. (polite)', 'たなかさん')
KA = pattern('desu-ka', '〜ですか', 'Apakah ~? (pertanyaan)', 'Is it ~? (question)', 'リナさんですか')
JA = pattern('ja-arimasen', 'N1はN2じゃないです', 'N1 bukan N2', 'N1 is not N2', 'リナじゃないです')
JIN = pattern('jin', '〜じん', 'orang (negara) ~', 'person from ~', 'にほんじん')
NO = pattern('no', 'N1のN2', 'N2 dari N1, N2 milik N1', "N1's N2, N2 of N1", 'わたしのともだち')
MO = pattern('mo', 'N1もN2です', 'N1 juga N2', 'N1 is also N2', 'わたしもインドネシアじんです')
form_pattern('noun', 'neg', JA)
form_pattern('q', 'q', KA)
spare('は', WD)
spare('か', KA)
spare('の', NO)
spare('も', MO)
spare('じゃないです', JA)
needs('じゃないです', JA)

# ---------- Pelajaran 1: salam kenal ----------
hajime = word('hajimemashite', 'はじめまして', 'はじめまして', 'salam kenal', 'nice to meet you', '🤝', pos='exp')
watashi = word('watashi', 'わたし', 'わたし', 'saya', 'I, me', '🙋', pos='pron')
konnichiwa = word('konnichiwa', 'こんにちは', 'こんにちは', 'halo, selamat siang', 'hello, good afternoon', '👋', pos='exp',
                  romaji='konnichiwa')
yoroshiku = word('yoroshiku', 'よろしくおねがいします', 'よろしくおねがいします', 'mohon bantuannya',
                 'please treat me well', '🙇', pos='exp', romaji='yoroshiku onegai shimasu')
kochira = word('kochira', 'こちら', 'こちら', 'ini (sopan, untuk orang)', 'this (polite, for people)', pos='pron')

HAJ_RINA = S('はじめまして。リナです。', 'Salam kenal. Saya Rina.', "Nice to meet you. I'm Rina.")
HAJ_TAN = S('はじめまして。たなかです。', 'Salam kenal. Saya Tanaka.', "Nice to meet you. I'm Tanaka.")
W_RINA = S('わたしはリナです。', 'Saya Rina.', "I'm Rina.", [WD])
W_KIM = S('わたしはキムです。', 'Saya Kim.', "I'm Kim.", [WD])
W_JOHN = S('わたしはジョンです。', 'Saya John.', "I'm John.", [WD])
W_SAKURA = S('わたしはさくらです。', 'Saya Sakura.', "I'm Sakura.", [WD])
KONNICHIWA = S('こんにちは。', 'Halo.', 'Hello.')
KON_TAN = S('こんにちは。たなかです。', 'Halo. Saya Tanaka.', "Hello. I'm Tanaka.")
KON_RINA = S('こんにちは、リナさん。', 'Halo, Mbak Rina.', 'Hello, Rina.', [SAN])
YORO = S('よろしくおねがいします。', 'Mohon bantuannya.', 'Please treat me well.')
HAJ_YORO = S('はじめまして。よろしくおねがいします。', 'Salam kenal. Mohon bantuannya.',
             'Nice to meet you. Please treat me well.')
R_YORO = S('リナです。よろしくおねがいします。', 'Saya Rina. Mohon bantuannya.', "I'm Rina. Please treat me well.")
KO_TAN = S('こちらはたなかさんです。', 'Ini Pak Tanaka.', 'This is Mr. Tanaka.', [WD, SAN])
KO_KIM = S('こちらはキムさんです。', 'Ini Mas Kim.', 'This is Kim.', [WD, SAN])
KO_YAM = S('こちらはやまださんです。', 'Ini Bu Yamada.', 'This is Ms. Yamada.', [WD, SAN])
KO_SAKURA = S('こちらはさくらさんです。', 'Ini Mbak Sakura.', 'This is Sakura.', [WD, SAN])

CARD_WD = card('N1はN2です',
               'Untuk bilang "N1 adalah N2". は di sini dibaca "wa", dan です di akhir membuat kalimat sopan.',
               'To say "N1 is N2". Here は is read "wa", and です at the end makes the sentence polite.',
               [W_RINA, W_KIM])
CARD_SAN = card('〜さん',
                'Tambahkan さん setelah nama orang lain supaya sopan, seperti Pak, Bu, Mbak, atau Mas. Jangan dipakai untuk namamu sendiri.',
                "Add さん after other people's names to be polite, like Mr. or Ms. Never use it for your own name.",
                [KO_TAN, KON_RINA])

lesson(
    lambda: sesi(new=[hajime, watashi, konnichiwa], card=CARD_WD, gentle=True,
                 sents=[HAJ_RINA, W_RINA, KONNICHIWA, KON_TAN, W_KIM, W_JOHN, HAJ_TAN]),
    lambda: sesi(new=[yoroshiku, kochira], card=CARD_SAN,
                 sents=[YORO, KO_TAN, KO_KIM, HAJ_YORO, KON_RINA, R_YORO, KO_YAM]),
    lambda: sesi(sents=[HAJ_RINA, KON_TAN, KO_SAKURA, W_SAKURA, R_YORO, KO_KIM, W_JOHN, KON_RINA]),
)

# ---------- Pelajaran 2: bukan, saya... ----------
hai = word('hai', 'はい', 'はい', 'ya', 'yes', '⭕', pos='exp')
iie = word('iie', 'いいえ', 'いいえ', 'bukan, tidak', 'no', '❌', pos='exp')
soudesu = word('soudesu', 'そうです', 'そうです', 'betul, iya', "that's right", '👍', pos='exp')
dare = word('dare', 'だれ', 'だれ', 'siapa', 'who', pos='q')
anohito = word('anohito', 'あのひと', 'あのひと', 'orang itu', 'that person', pos='pron')
gakusei = word('gakusei', 'がくせい', 'がくせい', 'pelajar', 'student', '🧑‍🎓')
sensei = word('sensei', 'せんせい', 'せんせい', 'guru', 'teacher', '👩‍🏫')
isha = word('isha', 'いしゃ', 'いしゃ', 'dokter', 'doctor', '🩺')

RINA_Q = S('リナさんですか。', 'Apakah Anda Mbak Rina?', 'Are you Rina?', [SAN, KA])
HAI_RINA = S('はい、リナです。', 'Ya, saya Rina.', "Yes, I'm Rina.")
TAN_Q = S('たなかさんですか。', 'Apakah Anda Pak Tanaka?', 'Are you Mr. Tanaka?', [SAN, KA])
HAI_SOU = S('はい、そうです。', 'Ya, betul.', "Yes, that's right.")
IIE_KIM = S('いいえ、キムです。', 'Bukan, saya Kim.', "No, I'm Kim.")
KO_TAN_Q = S('こちらはたなかさんですか。', 'Apakah ini Pak Tanaka?', 'Is this Mr. Tanaka?', [WD, SAN, KA])
IIE_YAM = S('いいえ、やまださんです。', 'Bukan, ini Bu Yamada.', 'No, this is Ms. Yamada.', [SAN])
ANO_DARE = S('あのひとはだれですか。', 'Orang itu siapa?', 'Who is that person?', [WD, KA])
ANO_TAN = S('あのひとはたなかさんです。', 'Orang itu Pak Tanaka.', 'That person is Mr. Tanaka.', [WD, SAN])
ANO_YAM = S('あのひとはやまださんです。', 'Orang itu Bu Yamada.', 'That person is Ms. Yamada.', [WD, SAN])
ANO_KIM_Q = S('あのひとはキムさんですか。', 'Apakah orang itu Mas Kim?', 'Is that person Kim?', [WD, SAN, KA])
W_RINA_NEG = S('わたしはリナじゃないです。', 'Saya bukan Rina.', "I'm not Rina.", [JA])
IIE_RINA_NEG = S('いいえ、リナじゃないです。', 'Bukan, saya bukan Rina.', "No, I'm not Rina.", [JA])
ANO_TAN_NEG = S('あのひとはたなかさんじゃないです。', 'Orang itu bukan Pak Tanaka.', "That person isn't Mr. Tanaka.",
                [SAN, JA])
W_GAKU = S('わたしはがくせいです。', 'Saya adalah pelajar.', "I'm a student.", [WD])
Y_SEN = S('やまださんはせんせいです。', 'Bu Yamada adalah guru.', 'Ms. Yamada is a teacher.', [SAN, WD])
AN_GAKU_Q = S('がくせいですか。', 'Apakah kamu adalah pelajar?', 'Are you a student?', [KA])
HAI_GAKU = S('はい、がくせいです。', 'Ya, saya pelajar.', "Yes, I'm a student.")
IIE_GAKU_NEG = S('いいえ、がくせいじゃないです。', 'Bukan, saya bukan pelajar.', "No, I'm not a student.", [JA])
ANO_SEN_Q = S('あのひとはせんせいですか。', 'Apakah orang itu adalah guru?', 'Is that person a teacher?', [WD, KA])
J_ISHA = S('ジョンさんはいしゃです。', 'Mas John adalah dokter.', 'John is a doctor.', [SAN, WD])

CARD_KA = card('〜ですか',
               'Tambahkan か di akhir kalimat untuk bertanya. Jawab dengan はい (ya) atau いいえ (bukan).',
               'Add か at the end to ask a question. Answer with はい (yes) or いいえ (no).',
               [RINA_Q, HAI_RINA])
CARD_JA = card('N1はN2じゃないです',
               'Untuk bilang "N1 bukan N2", ganti です dengan じゃないです. Bentuk ini yang biasa dipakai saat ngobrol.',
               'To say "N1 is not N2", swap です for じゃないです. This is the form people use when they talk.',
               [W_RINA_NEG, ANO_TAN_NEG])

lesson(
    lambda: sesi(new=[hai, iie, soudesu], card=CARD_KA,
                 sents=[RINA_Q, HAI_RINA, TAN_Q, HAI_SOU, IIE_KIM, KO_TAN_Q, IIE_YAM],
                 extra=[change(KO_KIM, 'q')]),
    lambda: sesi(new=[dare, anohito], card=CARD_JA,
                 sents=[ANO_DARE, ANO_YAM, W_RINA_NEG, IIE_RINA_NEG, ANO_TAN_NEG, ANO_KIM_Q, ANO_TAN],
                 extra=[change(ANO_YAM, 'neg')]),
    lambda: sesi(new=[gakusei, sensei, isha],
                 sents=[W_GAKU, Y_SEN, AN_GAKU_Q, HAI_GAKU, IIE_GAKU_NEG, ANO_SEN_Q, J_ISHA],
                 extra=[change(W_GAKU, 'neg')]),
)


@exam_extra
def _r_rina(s):
    reply(s, 'Seseorang di kafe menyapamu. Kamu memang Rina:', 'Someone at a cafe greets you. You are Rina:',
          RINA_Q, HAI_SOU, [IIE_KIM, ANO_TAN])


@exam_extra
def _r_student(s):
    reply(s, 'Kamu pelajar. Seseorang di kafe bertanya:', "You're a student. Someone at the cafe asks:",
          AN_GAKU_Q, HAI_GAKU, [IIE_YAM, ANO_TAN])


# ---------- Pelajaran 3: dari mana? ----------
nihon = word('nihon', 'にほん', 'にほん', 'Jepang', 'Japan', '🗾')
indoneshia = word('indoneshia', 'インドネシア', 'インドネシア', 'Indonesia', 'Indonesia', '🇮🇩')
kankoku = word('kankoku', 'かんこく', 'かんこく', 'Korea Selatan', 'South Korea', '🇰🇷')
amerika = word('amerika', 'アメリカ', 'アメリカ', 'Amerika', 'America', '🇺🇸')
tomodachi = word('tomodachi', 'ともだち', 'ともだち', 'teman', 'friend', '🧑‍🤝‍🧑')
namae = word('namae', 'なまえ', 'なまえ', 'nama', 'name', emoji='📛')

W_INDO = S('わたしはインドネシアじんです。', 'Saya adalah orang Indonesia.', "I'm Indonesian.", [WD, JIN])
T_NIHON = S('たなかさんはにほんじんです。', 'Pak Tanaka adalah orang Jepang.', 'Mr. Tanaka is Japanese.', [SAN, WD, JIN])
K_KAN = S('キムさんはかんこくじんです。', 'Mas Kim adalah orang Korea.', 'Kim is Korean.', [SAN, WD, JIN])
R_INDO_Q = S('リナさんはインドネシアじんですか。', 'Apakah Mbak Rina adalah orang Indonesia?', 'Is Rina Indonesian?',
             [SAN, WD, KA, JIN])
T_KAN_NEG = S('たなかさんはかんこくじんじゃないです。', 'Pak Tanaka bukan orang Korea.', "Mr. Tanaka isn't Korean.",
              [SAN, JA, JIN])
IIE_NIHON = S('いいえ、にほんじんです。', 'Bukan, dia orang Jepang.', "No, he's Japanese.", [JIN])
J_AME = S('ジョンさんはアメリカじんです。', 'Mas John adalah orang Amerika.', 'John is American.', [SAN, WD, JIN])
R_TOMO = S('リナさんはわたしのともだちです。', 'Mbak Rina teman saya.', 'Rina is my friend.', [SAN, WD, NO])
K_TOMO = S('キムさんはわたしのともだちです。', 'Mas Kim teman saya.', 'Kim is my friend.', [SAN, WD, NO])
W_NAMAE = S('わたしのなまえはリナです。', 'Nama saya Rina.', 'My name is Rina.', [NO, WD])
TOMO_NAMAE = S('ともだちのなまえはキムです。', 'Nama teman saya Kim.', "My friend's name is Kim.", [NO, WD])
TOMO_INDO = S('ともだちはインドネシアじんです。', 'Teman saya adalah orang Indonesia.', 'My friend is Indonesian.',
              [WD, JIN])
W_MO = S('わたしもインドネシアじんです。', 'Saya juga orang Indonesia.', "I'm Indonesian too.", [MO, JIN])
Y_MO = S('やまださんもにほんじんです。', 'Bu Yamada juga orang Jepang.', 'Ms. Yamada is Japanese too.', [SAN, MO, JIN])
ANO_MO_Q = S('あのひともインドネシアじんですか。', 'Apakah orang itu juga orang Indonesia?',
             'Is that person Indonesian too?', [MO, KA, JIN])
T_MO = S('たなかさんもわたしのともだちです。', 'Pak Tanaka juga teman saya.', 'Mr. Tanaka is my friend too.',
         [SAN, MO, NO])
J_MO_Q = S('ジョンさんもアメリカじんですか。', 'Apakah Mas John juga orang Amerika?', 'Is John American too?',
           [SAN, MO, KA, JIN])

CARD_JIN = card('〜じん',
                'Nama negara + じん artinya orang dari negara itu: にほんじん orang Jepang, インドネシアじん orang Indonesia.',
                'Country + じん means a person from that country: にほんじん is Japanese, インドネシアじん is Indonesian.',
                [W_INDO, T_NIHON])
CARD_NO = card('N1のN2',
               'の menghubungkan dua kata benda. わたしのともだち artinya temanku. Yang menjelaskan disebut lebih dulu.',
               'の links two nouns. わたしのともだち means my friend. The describing word comes first.',
               [R_TOMO, W_NAMAE])
CARD_MO = card('N1もN2です',
               'も artinya juga. Pakai も sebagai ganti は: わたしもインドネシアじんです artinya saya juga orang Indonesia.',
               'も means also. Use it instead of は: わたしもインドネシアじんです means I am Indonesian too.',
               [W_MO, Y_MO])

lesson(
    lambda: sesi(new=[nihon, indoneshia, kankoku], card=CARD_JIN,
                 sents=[W_INDO, T_NIHON, K_KAN, R_INDO_Q, T_KAN_NEG, IIE_NIHON]),
    lambda: sesi(new=[amerika, tomodachi, namae], card=CARD_NO,
                 sents=[J_AME, R_TOMO, K_TOMO, W_NAMAE, TOMO_NAMAE, TOMO_INDO, R_INDO_Q],
                 extra=[change(J_AME, 'neg')]),
    lambda: sesi(card=CARD_MO,
                 sents=[W_MO, Y_MO, ANO_MO_Q, T_MO, J_MO_Q, K_KAN, R_TOMO],
                 extra=[change(Y_MO, 'q')]),
)


@exam_extra
def _s_indo(s):
    scene(s, 'Kamu mau bilang kamu orang Indonesia.', "You want to say you're Indonesian.", W_INDO,
          [T_NIHON, TOMO_NAMAE])


# ---------- Pelajaran 4: kenalan di kota ----------
ohayou = word('ohayou', 'おはようございます', 'おはようございます', 'selamat pagi', 'good morning', '🌅', pos='exp')
konbanwa = word('konbanwa', 'こんばんは', 'こんばんは', 'selamat malam', 'good evening', '🌙', pos='exp', romaji='konbanwa')
onamae = word('onamae', 'おなまえ', 'おなまえ', 'nama (orang lain, sopan)', 'name (polite, for others)')

OHAYOU = S('おはようございます。', 'Selamat pagi.', 'Good morning.')
OHA_TAN = S('おはようございます、たなかさん。', 'Selamat pagi, Pak Tanaka.', 'Good morning, Mr. Tanaka.', [SAN])
KONBAN = S('こんばんは。', 'Selamat malam.', 'Good evening.')
KONBAN_KIM = S('こんばんは、キムさん。', 'Selamat malam, Mas Kim.', 'Good evening, Kim.', [SAN])
KO_TOMO = S('こちらはともだちのキムさんです。', 'Ini teman saya, Mas Kim.', 'This is my friend Kim.', [WD, NO, SAN])
KO_TOMO_SAKURA = S('こちらはともだちのさくらさんです。', 'Ini teman saya, Mbak Sakura.', 'This is my friend Sakura.',
                   [WD, NO, SAN])
ONAMAE_Q = S('おなまえは？', 'Siapa nama Anda?', "What's your name?")
RINA_DESU = S('リナです。', 'Rina.', "It's Rina.")
AN_INDO_Q = S('インドネシアじんですか。', 'Apakah kamu adalah orang Indonesia?', 'Are you Indonesian?', [KA, JIN])
HAI_INDO = S('はい、インドネシアじんです。', 'Ya, saya orang Indonesia.', "Yes, I'm Indonesian.", [JIN])
W_NIHON_NEG = S('わたしはにほんじんじゃないです。', 'Saya bukan orang Jepang.', "I'm not Japanese.", [JA, JIN])
TOMO_GAKU_Q = S('ともだちもがくせいですか。', 'Apakah temanmu juga pelajar?', 'Is your friend a student too?',
                [MO, KA])
IIE_TOMO_SEN = S('いいえ、ともだちはせんせいです。', 'Bukan, teman saya guru.',
                 'No, my friend is a teacher.', [WD])


@exam_extra
def _r_hajime(s):
    reply(s, 'Kamu Rina. Tanaka bilang:', "You're Rina. Tanaka says:", HAJ_TAN, HAJ_RINA, [ANO_TAN, W_MO])


@exam_extra
def _s_kochira(s):
    scene(s, 'Kamu mengenalkan Pak Tanaka ke temanmu.', "You're introducing Mr. Tanaka to your friend.",
          KO_TAN, [ANO_TAN, TAN_Q])


@exam_extra
def _r_indo(s):
    reply(s, 'Kamu orang Indonesia. Temanmu bertanya:', "You're Indonesian. Your friend asks:", AN_INDO_Q,
          HAI_INDO, [IIE_GAKU_NEG, T_NIHON])


@exam_extra
def _r_onamae(s):
    reply(s, 'Kamu Rina. Seseorang di acara kenalan bertanya:', "You're Rina. Someone at a meetup asks:",
          ONAMAE_Q, RINA_DESU, [KO_TAN, IIE_KIM])


@exam_extra
def _s_ohayou(s):
    scene(s, 'Pagi hari, kamu bertemu Pak Tanaka di stasiun.', 'In the morning, you run into Mr. Tanaka at the station.',
          OHA_TAN, [KONBAN_KIM, KO_TAN])


lesson(
    lambda: sesi(new=[ohayou, konbanwa],
                 sents=[OHAYOU, OHA_TAN, KONBAN, KONBAN_KIM, KO_TOMO, HAJ_YORO],
                 extra=[_s_ohayou, _s_kochira]),
    lambda: sesi(new=[onamae],
                 sents=[ONAMAE_Q, RINA_DESU, KO_TOMO_SAKURA, AN_INDO_Q, HAI_INDO, W_NIHON_NEG],
                 extra=[_r_onamae, _r_indo]),
    lambda: sesi(sents=[TOMO_GAKU_Q, IIE_TOMO_SEN, K_TOMO, ANO_DARE, W_NAMAE, T_KAN_NEG, KO_TOMO, OHA_TAN],
                 extra=[_r_hajime, _r_rina, change(TOMO_INDO, 'neg')]),
)
end_unit()

# =====================================================================================================
unit('u2', 1, 'Benda dan Tempat', 'Things and Places',
     'Menanyakan benda dan tempat, lalu meminta sesuatu',
     'Ask about things and places, then ask for what you want', [
         ('Ini apa?', 'What is this?', 'pola'),
         ('Punya siapa?', 'Whose is it?', 'pola'),
         ('Di mana?', 'Where is it?', 'pola'),
         ('Di toko', 'At the shop', 'cerita'),
     ])

KORE = pattern('kore', 'これ・それ・あれ', 'ini, itu, yang di sana itu', 'this, that, that over there', 'これはかさです')
KONO = pattern('kono', 'この・その・あの + N', 'N ini, N itu', 'this N, that N', 'このかばん')
NOMONO = pattern('no-mono', 'Nの', 'punya N', "N's (one)", 'わたしのです')
KAKA = pattern('ka-ka', 'N1ですか、N2ですか', 'N1 atau N2?', 'N1 or N2?', 'コーヒーですか、おちゃですか')
KOKO = pattern('koko', 'Nはここです', 'N ada di sini', 'N is here', 'トイレはここです')
DOKO = pattern('doko', 'Nはどこですか', 'N di mana?', 'Where is N?', 'トイレはどこですか')
KU = pattern('wo-kudasai', 'Nをください', 'Saya minta N', 'N, please', 'これをください')
spare('を', KU)

# ---------- Pelajaran 1: ini apa? ----------
kore = word('kore', 'これ', 'これ', 'ini', 'this', pos='demo')
sore = word('sore', 'それ', 'それ', 'itu', 'that', pos='demo')
kasa = word('kasa', 'かさ', 'かさ', 'payung', 'umbrella', '☂️')
are = word('are', 'あれ', 'あれ', 'yang di sana itu', 'that over there', pos='demo')
kaban = word('kaban', 'かばん', 'かばん', 'tas', 'bag', '👜')
hon = word('hon', 'ほん', 'ほん', 'buku', 'book', '📕')
nan = word('nan', 'なん', 'なん', 'apa', 'what', pos='q')
kagi = word('kagi', 'かぎ', 'かぎ', 'kunci', 'key', '🔑')
saifu = word('saifu', 'さいふ', 'さいふ', 'dompet', 'wallet', '👛')

KORE_KASA = S('これはかさです。', 'Ini adalah payung.', 'This is an umbrella.', [KORE])
SORE_KASA = S('それはかさです。', 'Itu adalah payung.', "That's an umbrella.", [KORE])
KORE_KASA_Q = S('これはかさですか。', 'Apakah ini payung?', 'Is this an umbrella?', [KORE, KA])
SORE_KASA_Q = S('それはかさですか。', 'Apakah itu payung?', 'Is that an umbrella?', [KORE, KA])
KORE_KASA_NEG = S('これはかさじゃないです。', 'Ini bukan payung.', "This isn't an umbrella.", [KORE, JA])
W_KASA = S('これはわたしのかさです。', 'Ini adalah payung saya.', 'This is my umbrella.', [KORE, NO])
ARE_KABAN = S('あれはかばんです。', 'Yang di sana itu adalah tas.', 'That over there is a bag.', [KORE])
KORE_HON = S('これはほんです。', 'Ini adalah buku.', 'This is a book.', [KORE])
ARE_KABAN_Q = S('あれはかばんですか。', 'Apakah yang di sana itu tas?', 'Is that over there a bag?', [KORE, KA])
IIE_KASA = S('いいえ、かさです。', 'Bukan, itu payung.', "No, it's an umbrella.")
SORE_HON_Q = S('それはほんですか。', 'Apakah itu buku?', 'Is that a book?', [KORE, KA])
W_KABAN = S('それはわたしのかばんです。', 'Itu adalah tas saya.', "That's my bag.", [KORE, NO])
KORE_NAN = S('これはなんですか。', 'Ini apa?', 'What is this?', [KORE, KA])
SORE_NAN = S('それはなんですか。', 'Itu apa?', 'What is that?', [KORE, KA])
ARE_NAN = S('あれはなんですか。', 'Yang di sana itu apa?', 'What is that over there?', [KORE, KA])
KORE_KAGI = S('これはかぎです。', 'Ini adalah kunci.', 'This is a key.', [KORE])
SORE_SAIFU = S('それはさいふです。', 'Itu adalah dompet.', "That's a wallet.", [KORE])
R_SAIFU_Q = S('それはリナさんのさいふですか。', 'Apakah itu dompet Mbak Rina?', "Is that Rina's wallet?",
              [KORE, SAN, NO, KA])
KAGI_NEG = S('それはわたしのかぎじゃないです。', 'Itu bukan kunci saya.', "That's not my key.", [KORE, NO, JA])

CARD_KORE = card('これ・それ・あれ',
                 'これ untuk benda di dekatmu, それ untuk benda di dekat lawan bicara, あれ untuk benda yang jauh dari kalian berdua.',
                 'これ is for things near you, それ for things near the other person, and あれ for things far from both of you.',
                 [KORE_KASA, SORE_KASA])
CARD_NAN = card('〜はなんですか',
                'なん artinya apa. Ganti nama bendanya dengan なん untuk bertanya: これはなんですか artinya "Ini apa?".',
                'なん means what. Put なん where the thing would go to ask: これはなんですか means "What is this?".',
                [KORE_NAN, KORE_KAGI])

lesson(
    lambda: sesi(new=[kore, sore, kasa], card=CARD_KORE,
                 sents=[KORE_KASA, SORE_KASA, KORE_KASA_Q, SORE_KASA_Q, HAI_SOU, KORE_KASA_NEG, W_KASA]),
    lambda: sesi(new=[are, kaban, hon],
                 sents=[ARE_KABAN, KORE_HON, ARE_KABAN_Q, IIE_KASA, SORE_HON_Q, W_KABAN],
                 extra=[change(KORE_HON, 'neg')]),
    lambda: sesi(new=[nan, kagi, saifu], card=CARD_NAN,
                 sents=[KORE_NAN, SORE_NAN, ARE_NAN, KORE_KAGI, SORE_SAIFU, R_SAIFU_Q, KAGI_NEG]),
)


@exam_extra
def _r_kagi(s):
    reply(s, 'Temanmu menunjuk kunci yang kamu pegang:', 'Your friend points at the key in your hand:',
          SORE_NAN, KORE_KAGI, [SORE_SAIFU, ARE_KABAN])


# ---------- Pelajaran 2: punya siapa? ----------
kono = word('kono', 'この', 'この', 'ini (+ benda)', 'this (+ noun)', pos='demo-n')
sono = word('sono', 'その', 'その', 'itu (+ benda)', 'that (+ noun)', pos='demo-n')
keitai = word('keitai', 'ケータイ', 'ケータイ', 'HP, ponsel', 'cell phone', '📱')
ano = word('ano', 'あの', 'あの', 'yang di sana itu (+ benda)', 'that over there (+ noun)', pos='demo-n')
nihongo = word('nihongo', 'にほんご', 'にほんご', 'bahasa Jepang', 'Japanese (language)', pos='lang')
eigo = word('eigo', 'えいご', 'えいご', 'bahasa Inggris', 'English (language)', pos='lang')
mizu = word('mizu', 'みず')
ocha = word('ocha', 'おちゃ')
koohii = word('koohii', 'コーヒー', 'コーヒー', 'kopi', 'coffee', '☕')

KONO_KASA = S('このかさはリナさんのです。', 'Payung ini punya Mbak Rina.', "This umbrella is Rina's.",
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
KORE_NIHONGO = S('これはにほんごのほんです。', 'Ini adalah buku bahasa Jepang.', 'This is a Japanese book.', [KORE, NO])
KONO_EIGO_Q = S('このほんはえいごのほんですか。', 'Apakah buku ini buku bahasa Inggris?', 'Is this book in English?',
                [KONO, NO, KA])
IIE_NIHONGO = S('いいえ、にほんごのほんです。', 'Bukan, buku bahasa Jepang.', "No, it's in Japanese.", [NO])
KAKA_OCHA = S('コーヒーですか、おちゃですか。', 'Kopi atau teh?', 'Coffee or tea?', [KAKA])
OCHA_DESU = S('おちゃです。', 'Teh.', 'Tea.')
KORE_MIZU_Q = S('これはみずですか。', 'Apakah ini air?', 'Is this water?', [KORE, KA])
IIE_OCHA = S('いいえ、おちゃです。', 'Bukan, ini teh.', "No, it's tea.")
KAKA_MIZU = S('それはみずですか、おちゃですか。', 'Itu air atau teh?', 'Is that water or tea?', [KORE, KAKA])
MIZU_DESU = S('みずです。', 'Air.', "It's water.")
KONO_KOOHII = S('このコーヒーはだれのですか。', 'Kopi ini punya siapa?', 'Whose coffee is this?', [KONO, NOMONO, KA])

CARD_KONO = card('この・その・あの + N',
                 'この, その, dan あの selalu diikuti benda: このかさ payung ini, そのケータイ HP itu. Untuk bilang milik siapa, pakai の: わたしの artinya punya saya.',
                 'この, その, and あの always come before a noun: このかさ is this umbrella, そのケータイ is that phone. To say whose, use の: わたしの means mine.',
                 [KONO_KASA, SONO_KEITAI_DARE])
CARD_KAKA = card('N1ですか、N2ですか',
                 'Dua pertanyaan berurutan artinya "N1 atau N2?". Jawabnya langsung dengan salah satunya, tanpa はい atau いいえ.',
                 'Two questions in a row mean "N1 or N2?". Answer with one of them directly, without はい or いいえ.',
                 [KAKA_OCHA, OCHA_DESU])

lesson(
    lambda: sesi(new=[kono, sono, keitai], card=CARD_KONO,
                 sents=[KONO_KASA, SONO_KEITAI_DARE, W_NO, KONO_KABAN_Q, HAI_KIM_NO, KONO_KEITAI, SONO_SAIFU]),
    lambda: sesi(new=[ano, nihongo, eigo],
                 sents=[ANO_KASA_DARE, ANO_KASA_YAM, KORE_NIHONGO, KONO_EIGO_Q, IIE_NIHONGO, SONO_KEITAI_DARE],
                 extra=[change(KONO_KEITAI, 'q')]),
    lambda: sesi(new=[mizu, ocha, koohii], card=CARD_KAKA,
                 sents=[KAKA_OCHA, OCHA_DESU, KORE_MIZU_Q, IIE_OCHA, KAKA_MIZU, MIZU_DESU, KONO_KOOHII],
                 extra=[change(KORE_NIHONGO, 'neg')]),
)


@exam_extra
def _r_keitai(s):
    reply(s, 'Temanmu bertanya. HP itu memang milikmu:', 'Your friend asks. The phone really is yours:',
          SONO_KEITAI_DARE, W_NO, [KORE_NAN, ANO_KASA_YAM])


@exam_extra
def _r_kaka(s):
    reply(s, 'Pelayan kafe bertanya. Kamu mau teh:', 'The cafe staff asks. You want tea:',
          KAKA_OCHA, OCHA_DESU, [MIZU_DESU, HAI_WATASHI])


# ---------- Pelajaran 3: di mana? ----------
koko = word('koko', 'ここ', 'ここ', 'di sini', 'here', pos='place')
soko = word('soko', 'そこ', 'そこ', 'di situ', 'there', pos='place')
toire = word('toire', 'トイレ', 'トイレ', 'toilet', 'restroom', '🚻')
asoko = word('asoko', 'あそこ', 'あそこ', 'di sana', 'over there', pos='place')
doko = word('doko', 'どこ', 'どこ', 'di mana', 'where', pos='q')
deguchi = word('deguchi', 'でぐち', 'でぐち', 'pintu keluar', 'exit', emoji=False)
byouin = word('byouin', 'びょういん', 'びょういん', 'rumah sakit', 'hospital', '🏥')
erebeetaa = word('erebeetaa', 'エレベーター', 'エレベーター', 'lift', 'elevator', '🛗')
kuruma = word('kuruma', 'くるま', 'くるま', 'mobil', 'car', '🚗')

TOIRE_KOKO = S('トイレはここです。', 'Toiletnya di sini.', 'The restroom is here.', [KOKO])
TOIRE_SOKO = S('トイレはそこです。', 'Toiletnya di situ.', 'The restroom is right there.', [KOKO])
KOKO_TOIRE_Q = S('ここはトイレですか。', 'Apakah di sini toilet?', 'Is this the restroom?', [KOKO, KA])
IIE_SOKO = S('いいえ、トイレはそこです。', 'Bukan, toiletnya di situ.', 'No, the restroom is right there.', [KOKO])
KAGI_KOKO = S('かぎはここです。', 'Kuncinya di sini.', 'The key is here.', [KOKO])
SAIFU_SOKO = S('さいふはそこです。', 'Dompetnya di situ.', 'The wallet is right there.', [KOKO])
TOIRE_DOKO = S('トイレはどこですか。', 'Toiletnya di mana?', 'Where is the restroom?', [DOKO])
TOIRE_ASOKO = S('トイレはあそこです。', 'Toiletnya di sana.', 'The restroom is over there.', [KOKO])
DEGUCHI_DOKO = S('でぐちはどこですか。', 'Pintu keluarnya di mana?', 'Where is the exit?', [DOKO])
DEGUCHI_ASOKO = S('でぐちはあそこです。', 'Pintu keluarnya di sana.', 'The exit is over there.', [KOKO])
ASOKO_DEGUCHI_Q = S('あそこはでぐちですか。', 'Apakah di sana pintu keluar?', 'Is that the exit over there?', [KOKO, KA])
KEITAI_DOKO = S('わたしのケータイはどこですか。', 'HP saya di mana?', "Where's my phone?", [NO, DOKO])
BYOUIN_DOKO = S('びょういんはどこですか。', 'Rumah sakitnya di mana?', 'Where is the hospital?', [DOKO])
BYOUIN_ASOKO = S('びょういんはあそこです。', 'Rumah sakitnya di sana.', 'The hospital is over there.', [KOKO])
EV_DOKO = S('エレベーターはどこですか。', 'Liftnya di mana?', 'Where is the elevator?', [DOKO])
EV_SOKO = S('エレベーターはそこです。', 'Liftnya di situ.', 'The elevator is right there.', [KOKO])
KOKO_BYOUIN = S('ここはびょういんです。', 'Di sini rumah sakit.', 'This is the hospital.', [KOKO])
YAM_DOKO = S('やまださんはどこですか。', 'Bu Yamada di mana?', 'Where is Ms. Yamada?', [SAN, DOKO])
KURUMA_DOKO = S('わたしのくるまはどこですか。', 'Mobil saya di mana?', "Where's my car?", [NO, DOKO])
KURUMA_SOKO = S('くるまはそこです。', 'Mobilnya di situ.', 'The car is right there.', [KOKO])
YAM_ASOKO = S('やまださんはあそこです。', 'Bu Yamada di sana.', 'Ms. Yamada is over there.', [SAN, KOKO])

CARD_KOKO = card('ここ・そこ・あそこ',
                 'Sama seperti これ, それ, あれ, tapi untuk tempat: ここ di sini, そこ di situ, あそこ di sana. Nはここです artinya N ada di sini.',
                 'Like これ, それ, and あれ, but for places: ここ here, そこ there, あそこ over there. Nはここです means N is here.',
                 [TOIRE_KOKO, KOKO_TOIRE_Q])
CARD_DOKO = card('Nはどこですか',
                 'どこ artinya di mana. Jawab dengan ここ, そこ, atau あそこ.',
                 'どこ means where. Answer with ここ, そこ, or あそこ.',
                 [TOIRE_DOKO, TOIRE_ASOKO])

lesson(
    lambda: sesi(new=[koko, soko, toire], card=CARD_KOKO,
                 sents=[TOIRE_KOKO, TOIRE_SOKO, KOKO_TOIRE_Q, IIE_SOKO, KAGI_KOKO, SAIFU_SOKO]),
    lambda: sesi(new=[asoko, doko, deguchi], card=CARD_DOKO,
                 sents=[TOIRE_DOKO, TOIRE_ASOKO, DEGUCHI_DOKO, DEGUCHI_ASOKO, ASOKO_DEGUCHI_Q, KEITAI_DOKO,
                        TOIRE_SOKO]),
    lambda: sesi(new=[byouin, erebeetaa, kuruma],
                 sents=[BYOUIN_DOKO, BYOUIN_ASOKO, EV_DOKO, EV_SOKO, KOKO_BYOUIN, KURUMA_DOKO, KURUMA_SOKO, YAM_DOKO],
                 extra=[change(EV_SOKO, 'q')]),
)


@exam_extra
def _r_toire(s):
    reply(s, 'Temanmu bertanya. Toiletnya ada jauh di sana:', 'Your friend asks. The restroom is far over there:',
          TOIRE_DOKO, TOIRE_ASOKO, [KAGI_KOKO, KORE_HON])


@exam_extra
def _r_deguchi(s):
    reply(s, 'Seseorang di stasiun bertanya. Pintu keluarnya jauh di sana:',
          'Someone at the station asks. The exit is far over there:',
          DEGUCHI_DOKO, DEGUCHI_ASOKO, [EV_SOKO, KORE_KAGI])


# ---------- Pelajaran 4: di toko ----------
sumimasen = word('sumimasen', 'すみません', 'すみません', 'permisi, maaf', 'excuse me, sorry', '🙏', pos='exp')
irasshai = word('irasshaimase', 'いらっしゃいませ', 'いらっしゃいませ', 'selamat datang', 'welcome (in shops)', '🛎️', pos='exp')
kutsu = word('kutsu', 'くつ', 'くつ', 'sepatu', 'shoes', '👟')
doumo = word('doumo', 'どうも', 'どうも', 'terima kasih', 'thanks', '😊', pos='exp')
ja = word('ja', 'じゃ', 'じゃ', 'kalau begitu', 'well then', pos='exp')
onegai = word('onegaishimasu', 'おねがいします', 'おねがいします', 'tolong, minta', 'please', pos='exp',
              romaji='onegai shimasu')
mise = word('mise', 'みせ', 'みせ', 'toko', 'shop', '🏪')
tokei = word('tokei', 'とけい', 'とけい', 'jam', 'watch, clock', '⌚')
# Ungkapan bertahan hidup paling awal (landasan kurikulum bagian 9): terima kasih sopan sejak Unit 2.
arigatou = word('arigatou', 'ありがとうございます', meaning='terima kasih (sopan)', english='thank you (polite)', emoji='🤗',
                pos='exp', romaji='arigatō gozaimasu')

IRASSHAI = S('いらっしゃいませ。', 'Selamat datang.', 'Welcome.')
SUMI_TOIRE = S('すみません、トイレはどこですか。', 'Permisi, toiletnya di mana?', 'Excuse me, where is the restroom?',
               [DOKO])
KORE_KU = S('これをください。', 'Saya minta ini.', 'This one, please.', [KU])
SORE_KU = S('それをください。', 'Saya minta itu.', 'That one, please.', [KU])
SONO_KUTSU_KU = S('そのくつをください。', 'Saya minta sepatu itu.', 'Those shoes, please.', [KONO, KU])
KONO_KUTSU_Q = S('このくつですか。', 'Sepatu yang ini?', 'These shoes?', [KONO, KA])
ANO_KASA_KU = S('あのかさをください。', 'Saya minta payung yang di sana itu.', 'That umbrella over there, please.',
                [KONO, KU])
KORE_ONEGAI = S('これ、おねがいします。', 'Tolong yang ini.', "I'll take this one, please.")
OCHA_ONEGAI = S('おちゃ、おねがいします。', 'Tolong tehnya.', 'Tea, please.')
JA_KORE_KU = S('じゃ、これをください。', 'Kalau begitu, saya minta ini.', "Then I'll take this one.", [KU])
DOUMO = S('どうも。', 'Terima kasih.', 'Thanks.')
MIZU_KU = S('みずをください。', 'Saya minta air.', 'Water, please.', [KU])
KOOHII_KU = S('コーヒーをください。', 'Saya minta kopi.', 'Coffee, please.', [KU])
SUMI_MIZU = S('すみません、みずをください。', 'Permisi, saya minta air.', 'Excuse me, could I have some water?', [KU])
MISE_DOKO = S('みせはどこですか。', 'Tokonya di mana?', "Where's the shop?", [DOKO])
NAN_NO_MISE = S('あのみせはなんのみせですか。', 'Toko yang di sana itu toko apa?', 'What kind of shop is that over there?',
                [KONO, NO, KA])
KUTSU_MISE = S('くつのみせです。', 'Toko sepatu.', "It's a shoe shop.", [NO])
TOKEI_MISE = S('とけいのみせです。', 'Toko jam.', "It's a watch shop.", [NO])
KONO_TOKEI_KU = S('このとけいをください。', 'Saya minta jam ini.', 'This watch, please.', [KONO, KU])
ARIGATOU_S = S('ありがとうございます。', 'Terima kasih banyak.', 'Thank you very much.')
DOUMO_ARIGATOU = S('どうもありがとうございます。', 'Terima kasih banyak sekali.', 'Thank you so much.')
KONO_MISE_KASA = S('このみせのかさです。', 'Ini payung dari toko ini.', "It's an umbrella from this shop.", [KONO, NO])

CARD_KU = card('Nをください',
               'Untuk minta barang dengan sopan, sebut barangnya lalu tambahkan をください. を di sini dibaca "o". Yang lebih santai: これ、おねがいします.',
               'To ask for something politely, say the item and add をください. Here を is read "o". A softer way: これ、おねがいします.',
               [KORE_KU, SONO_KUTSU_KU])


@exam_extra
def _s_toire(s):
    scene(s, 'Di toko, kamu mau tahu letak toilet.', 'In a shop, you want to know where the restroom is.',
          SUMI_TOIRE, [TOIRE_ASOKO, KORE_KU])


@exam_extra
def _s_kutsu(s):
    scene(s, 'Kamu mau membeli sepatu yang dipegang pegawai toko.', "You want to buy the shoes the clerk is holding.",
          SONO_KUTSU_KU, [KONO_KUTSU_Q, MISE_DOKO])


@exam_extra
def _s_mizu(s):
    scene(s, 'Di restoran, kamu haus dan mau minta air.', "At a restaurant, you're thirsty and want some water.",
          SUMI_MIZU, [MIZU_DESU, KORE_MIZU_Q])


lesson(
    lambda: sesi(new=[sumimasen, irasshai, kutsu], card=CARD_KU,
                 sents=[KORE_KU, SUMI_TOIRE, SONO_KUTSU_KU, KONO_KUTSU_Q, IRASSHAI, SORE_KU, ANO_KASA_KU],
                 extra=[_s_toire]),
    lambda: sesi(new=[doumo, ja, onegai],
                 sents=[KORE_ONEGAI, OCHA_ONEGAI, JA_KORE_KU, DOUMO, MIZU_KU, KOOHII_KU, SUMI_MIZU],
                 extra=[_s_mizu]),
    lambda: sesi(new=[mise, tokei, arigatou],
                 sents=[MISE_DOKO, NAN_NO_MISE, KUTSU_MISE, TOKEI_MISE, KONO_TOKEI_KU, ARIGATOU_S, DOUMO_ARIGATOU,
                        KONO_MISE_KASA, SUMI_TOIRE],
                 extra=[_s_kutsu, _r_toire, _r_kaka]),
)
end_unit()

stage_exam(1)
checkpoint(1)
