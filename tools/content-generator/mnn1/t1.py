# Tahap 1: Unit 1 (bab 1, perkenalan) dan Unit 2 (bab 2 dan 3, benda dan tempat). Tanpa kanji.
from core import *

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
fill_group('たなか', 'やまだ', 'キム', 'ジョン', 'リナ')  # nama tidak pernah dikosongkan, hanya diganti di soal ubah bentuk
fill_group('にほん', 'インドネシア', 'かんこく', 'アメリカ')
fill_group('がくせい', 'せんせい', 'いしゃ', 'かいしゃいん', 'エンジニア', 'ぎんこういん', 'てんいん')
fill_group('これ', 'それ', 'あれ')
fill_group('この', 'その', 'あの')
fill_group('ここ', 'そこ', 'あそこ')
fill_group('きょう', 'あした', 'きのう')
fill_group('毎日', '毎朝', '毎週')
fill_group('学校', '駅', 'スーパー', 'ぎんこう', 'こうえん', 'びょういん', 'デパート', 'としょかん', 'えいがかん')
gloss('じん', 'じん', 'orang (negara)', 'person from (country)')

# =====================================================================================================
unit('u1', 1, 'Perkenalan', 'Introductions',
     'Menyebut nama, pekerjaan, dan asal dengan sopan',
     'Say your name, job, and where you are from, politely', [
         ('Salam kenal', 'Nice to meet you', 'pola'),
         ('Bukan, saya...', "No, I'm...", 'pola'),
         ('Dari mana?', 'Where from?', 'pola'),
         ('Kenalan di kampus', 'Meeting people on campus', 'cerita'),
     ])

WD = pattern('wa-desu', 'N1はN2です', 'N1 adalah N2', 'N1 is N2', 'わたしはがくせいです')
SAN = pattern('san', '〜さん', 'Pak, Bu, Mbak, Mas (sopan)', 'Mr., Ms. (polite)', 'たなかさん')
KA = pattern('desu-ka', '〜ですか', 'Apakah ~? (pertanyaan)', 'Is it ~? (question)', 'がくせいですか')
JA = pattern('ja-arimasen', 'N1はN2じゃありません', 'N1 bukan N2', 'N1 is not N2', 'せんせいじゃありません')
JIN = pattern('jin', '〜じん', 'orang (negara) ~', 'person from ~', 'にほんじん')
NO = pattern('no', 'N1のN2', 'N2 dari N1, N2 milik N1', "N1's N2, N2 of N1", 'さくらだいがくのがくせい')
MO = pattern('mo', 'N1もN2です', 'N1 juga N2', 'N1 is also N2', 'わたしもがくせいです')
form_pattern('noun', 'neg', JA)
form_pattern('q', 'q', KA)
spare('は', WD)
spare('か', KA)
spare('の', NO)
spare('も', MO)
spare('じゃありません', JA)
needs('じゃありません', JA)

# ---------- Pelajaran 1: salam kenal ----------
watashi = word('watashi', 'わたし', 'わたし', 'saya', 'I, me', pos='pron')
gakusei = word('gakusei', 'がくせい', 'がくせい', 'pelajar', 'student', '🧑‍🎓')
sensei = word('sensei', 'せんせい', 'せんせい', 'guru', 'teacher', '👩‍🏫')
hajime = word('hajimemashite', 'はじめまして', 'はじめまして', 'salam kenal', 'nice to meet you', pos='exp')
yoroshiku = word('yoroshiku', 'よろしくおねがいします', 'よろしくおねがいします', 'mohon bantuannya',
                 'please treat me well', pos='exp', romaji='yoroshiku onegai shimasu')
kaishain = word('kaishain', 'かいしゃいん', 'かいしゃいん', 'karyawan', 'office worker', '👔')
isha = word('isha', 'いしゃ', 'いしゃ', 'dokter', 'doctor', '🩺')
enjinia = word('enjinia', 'エンジニア', 'エンジニア', 'insinyur', 'engineer', '👷')
ginkouin = word('ginkouin', 'ぎんこういん', 'ぎんこういん', 'pegawai bank', 'bank clerk', '🏦')

W_RINA = S('わたしはリナです。', 'Saya Rina.', "I'm Rina.", [WD])
W_GAKU = S('わたしはがくせいです。', 'Saya adalah pelajar.', "I'm a student.", [WD])
W_SEN = S('わたしはせんせいです。', 'Saya adalah guru.', "I'm a teacher.", [WD])
Y_SEN = S('やまださんはせんせいです。', 'Bu Yamada adalah guru.', 'Ms. Yamada is a teacher.', [SAN, WD])
R_GAKU = S('リナさんはがくせいです。', 'Mbak Rina adalah pelajar.', 'Rina is a student.', [SAN, WD])
HAJ_RINA = S('はじめまして。リナです。', 'Salam kenal. Saya Rina.', "Nice to meet you. I'm Rina.")
HAJ_TAN = S('はじめまして。たなかです。', 'Salam kenal. Saya Tanaka.', "Nice to meet you. I'm Tanaka.")
YORO = S('よろしくおねがいします。', 'Mohon bantuannya.', 'Please treat me well.')
T_KAI = S('たなかさんはかいしゃいんです。', 'Pak Tanaka adalah karyawan.', 'Mr. Tanaka is an office worker.', [SAN, WD])
W_KAI = S('わたしはかいしゃいんです。', 'Saya adalah karyawan.', "I'm an office worker.", [WD])
J_ISHA = S('ジョンさんはいしゃです。', 'Mas John adalah dokter.', 'John is a doctor.', [SAN, WD])
K_ENG = S('キムさんはエンジニアです。', 'Mas Kim adalah insinyur.', 'Kim is an engineer.', [SAN, WD])
W_ISHA = S('わたしはいしゃです。', 'Saya adalah dokter.', "I'm a doctor.", [WD])
W_GIN = S('わたしはぎんこういんです。', 'Saya adalah pegawai bank.', "I'm a bank clerk.", [WD])
T_GIN = S('たなかさんはぎんこういんです。', 'Pak Tanaka adalah pegawai bank.', 'Mr. Tanaka is a bank clerk.', [SAN, WD])

CARD_WD = card('N1はN2です',
               'Untuk bilang "N1 adalah N2". は di sini dibaca "wa", dan です di akhir membuat kalimat sopan.',
               'To say "N1 is N2". Here は is read "wa", and です at the end makes the sentence polite.',
               [W_RINA, W_GAKU])
CARD_SAN = card('〜さん',
                'Tambahkan さん setelah nama orang lain supaya sopan, seperti Pak, Bu, Mbak, atau Mas. Jangan dipakai untuk namamu sendiri.',
                "Add さん after other people's names to be polite, like Mr. or Ms. Never use it for your own name.",
                [Y_SEN, R_GAKU])

lesson(
    lambda: sesi(new=[watashi, gakusei, sensei], card=CARD_WD + CARD_SAN,
                 sents=[W_RINA, Y_SEN, W_GAKU, R_GAKU, W_SEN]),
    lambda: sesi(new=[hajime, yoroshiku, kaishain],
                 sents=[HAJ_RINA, YORO, T_KAI, W_KAI, HAJ_TAN, W_GAKU]),
    lambda: sesi(new=[isha, enjinia, ginkouin],
                 sents=[J_ISHA, K_ENG, W_ISHA, W_GIN, T_GIN, Y_SEN]),
)

# ---------- Pelajaran 2: bukan, saya... ----------
anata = word('anata', 'あなた', 'あなた', 'Anda', 'you', pos='pron')
hai = word('hai', 'はい', 'はい', 'ya', 'yes', pos='exp')
iie = word('iie', 'いいえ', 'いいえ', 'bukan, tidak', 'no', pos='exp')
tenin = word('tenin', 'てんいん', 'てんいん', 'pegawai toko', 'shop clerk', '🧑‍💼')
anohito = word('anohito', 'あのひと', 'あのひと', 'orang itu', 'that person', pos='pron')
dare = word('dare', 'だれ', 'だれ', 'siapa', 'who', pos='q')
soudesu = word('soudesu', 'そうです', 'そうです', 'betul, iya', "that's right", pos='exp')

AN_GAKU_Q = S('あなたはがくせいですか。', 'Apakah Anda adalah pelajar?', 'Are you a student?', [WD, KA])
HAI_GAKU = S('はい、がくせいです。', 'Ya, saya pelajar.', "Yes, I'm a student.")
R_GAKU_Q = S('リナさんはがくせいですか。', 'Apakah Mbak Rina adalah pelajar?', 'Is Rina a student?', [SAN, WD, KA])
T_KAI_Q = S('たなかさんはかいしゃいんですか。', 'Apakah Pak Tanaka adalah karyawan?', 'Is Mr. Tanaka an office worker?',
            [SAN, WD, KA])
HAI_KAI = S('はい、かいしゃいんです。', 'Ya, dia karyawan.', "Yes, he's an office worker.")
AN_SEN_Q = S('あなたはせんせいですか。', 'Apakah Anda adalah guru?', 'Are you a teacher?', [WD, KA])
W_SEN_NEG = S('わたしはせんせいじゃありません。', 'Saya bukan guru.', "I'm not a teacher.", [JA])
IIE_GAKU_NEG = S('いいえ、がくせいじゃありません。', 'Bukan, saya bukan pelajar.', "No, I'm not a student.", [JA])
IIE_KAI = S('いいえ、かいしゃいんです。', 'Bukan, saya karyawan.', "No, I'm an office worker.")
K_ISHA_NEG = S('キムさんはいしゃじゃありません。', 'Mas Kim bukan dokter.', "Kim isn't a doctor.", [SAN, JA])
J_SEN_Q = S('ジョンさんはせんせいですか。', 'Apakah Mas John adalah guru?', 'Is John a teacher?', [SAN, WD, KA])
IIE_ISHA = S('いいえ、いしゃです。', 'Bukan, dia dokter.', "No, he's a doctor.")
W_TEN_NEG = S('わたしはてんいんじゃありません。', 'Saya bukan pegawai toko.', "I'm not a shop clerk.", [JA])
ANO_DARE = S('あのひとはだれですか。', 'Orang itu siapa?', 'Who is that person?', [WD, KA])
ANO_TAN = S('あのひとはたなかさんです。', 'Orang itu adalah Pak Tanaka.', 'That person is Mr. Tanaka.', [WD, SAN])
ANO_YAM = S('あのひとはやまださんです。', 'Orang itu adalah Bu Yamada.', 'That person is Ms. Yamada.', [WD, SAN])
HAI_SOU = S('はい、そうです。', 'Ya, betul.', "Yes, that's right.")
ANO_ENG_Q = S('あのひとはエンジニアですか。', 'Apakah orang itu adalah insinyur?', 'Is that person an engineer?', [WD, KA])
ANO_TEN = S('あのひとはてんいんです。', 'Orang itu adalah pegawai toko.', 'That person is a shop clerk.', [WD])

CARD_KA = card('〜ですか',
               'Tambahkan か di akhir kalimat untuk bertanya. Jawab dengan はい (ya) atau いいえ (bukan).',
               'Add か at the end to ask a question. Answer with はい (yes) or いいえ (no).',
               [AN_GAKU_Q, HAI_GAKU])
CARD_JA = card('N1はN2じゃありません',
               'Untuk bilang "N1 bukan N2", ganti です dengan じゃありません.',
               'To say "N1 is not N2", swap です for じゃありません.',
               [W_SEN_NEG, IIE_GAKU_NEG])

lesson(
    lambda: sesi(new=[anata, hai], card=CARD_KA,
                 sents=[AN_GAKU_Q, HAI_GAKU, R_GAKU_Q, T_KAI_Q, HAI_KAI, AN_SEN_Q],
                 extra=[change(T_KAI, 'q')]),
    lambda: sesi(new=[iie, tenin], card=CARD_JA,
                 sents=[W_SEN_NEG, IIE_GAKU_NEG, IIE_KAI, K_ISHA_NEG, J_SEN_Q, IIE_ISHA, W_TEN_NEG],
                 extra=[change(W_GAKU, 'neg')]),
    lambda: sesi(new=[anohito, dare, soudesu],
                 sents=[ANO_DARE, ANO_TAN, HAI_SOU, ANO_ENG_Q, ANO_YAM, ANO_TEN],
                 extra=[change(K_ENG, 'neg')]),
)


@exam_extra
def _r_rina(s):
    reply(s, 'Temanmu bertanya. Mbak Rina memang pelajar:', 'Your friend asks. Rina is indeed a student:',
          R_GAKU_Q, HAI_SOU, [IIE_ISHA, ANO_TAN])


@exam_extra
def _r_student(s):
    reply(s, 'Kamu pelajar. Pak Tanaka bertanya:', "You're a student. Mr. Tanaka asks:",
          AN_GAKU_Q, HAI_GAKU, [IIE_KAI, HAI_KAI])


# ---------- Pelajaran 3: dari mana? ----------
nihon = word('nihon', 'にほん', 'にほん', 'Jepang', 'Japan', '🗾')
indoneshia = word('indoneshia', 'インドネシア', 'インドネシア', 'Indonesia', 'Indonesia', '🇮🇩')
kankoku = word('kankoku', 'かんこく', 'かんこく', 'Korea Selatan', 'South Korea', '🇰🇷')
amerika = word('amerika', 'アメリカ', 'アメリカ', 'Amerika', 'America', '🇺🇸')
daigaku = word('daigaku', 'だいがく', 'だいがく', 'universitas', 'university', '🏫')
byouin = word('byouin', 'びょういん', 'びょういん', 'rumah sakit', 'hospital', '🏥')
kaisha = word('kaisha', 'かいしゃ', 'かいしゃ', 'perusahaan', 'company', '🏢')

W_INDO = S('わたしはインドネシアじんです。', 'Saya adalah orang Indonesia.', "I'm Indonesian.", [WD, JIN])
T_NIHON = S('たなかさんはにほんじんです。', 'Pak Tanaka adalah orang Jepang.', 'Mr. Tanaka is Japanese.', [SAN, WD, JIN])
K_KAN = S('キムさんはかんこくじんです。', 'Mas Kim adalah orang Korea.', 'Kim is Korean.', [SAN, WD, JIN])
R_INDO_Q = S('リナさんはインドネシアじんですか。', 'Apakah Mbak Rina adalah orang Indonesia?', 'Is Rina Indonesian?',
             [SAN, WD, KA, JIN])
T_KAN_NEG = S('たなかさんはかんこくじんじゃありません。', 'Pak Tanaka bukan orang Korea.', "Mr. Tanaka isn't Korean.",
              [SAN, JA, JIN])
J_AME = S('ジョンさんはアメリカじんです。', 'Mas John adalah orang Amerika.', 'John is American.', [SAN, WD, JIN])
R_SAKURA = S('リナさんはさくらだいがくのがくせいです。', 'Mbak Rina adalah pelajar di Universitas Sakura.',
             'Rina is a student at Sakura University.', [SAN, WD, NO])
Y_SAKURA = S('やまださんはさくらだいがくのせんせいです。', 'Bu Yamada adalah guru di Universitas Sakura.',
             'Ms. Yamada is a teacher at Sakura University.', [SAN, WD, NO])
J_MIDORI = S('ジョンさんはみどりびょういんのいしゃです。', 'Mas John adalah dokter di Rumah Sakit Midori.',
             'John is a doctor at Midori Hospital.', [SAN, WD, NO])
W_SAKURA = S('わたしはさくらだいがくのがくせいです。', 'Saya adalah pelajar di Universitas Sakura.',
             "I'm a student at Sakura University.", [WD, NO])
W_MO = S('わたしもがくせいです。', 'Saya juga pelajar.', "I'm a student too.", [MO])
Y_MO = S('やまださんもにほんじんです。', 'Bu Yamada juga orang Jepang.', 'Ms. Yamada is Japanese too.', [SAN, MO, JIN])
ANO_MO_Q = S('あのひともインドネシアじんですか。', 'Apakah orang itu juga orang Indonesia?',
             'Is that person Indonesian too?', [MO, KA, JIN])
T_MO = S('たなかさんもかいしゃいんです。', 'Pak Tanaka juga karyawan.', 'Mr. Tanaka is an office worker too.', [SAN, MO])
K_MIDORI = S('キムさんはみどりかいしゃのエンジニアです。', 'Mas Kim adalah insinyur di Perusahaan Midori.',
             'Kim is an engineer at Midori Company.', [SAN, WD, NO])

CARD_JIN = card('〜じん',
                'Nama negara + じん artinya orang dari negara itu: にほんじん orang Jepang, インドネシアじん orang Indonesia.',
                'Country + じん means a person from that country: にほんじん is Japanese, インドネシアじん is Indonesian.',
                [W_INDO, T_NIHON])
CARD_NO = card('N1のN2',
               'の menghubungkan dua kata benda. さくらだいがくのがくせい artinya pelajar di Universitas Sakura. Yang menjelaskan disebut lebih dulu.',
               'の links two nouns. さくらだいがくのがくせい means a student at Sakura University. The describing word comes first.',
               [R_SAKURA, J_MIDORI])
CARD_MO = card('N1もN2です',
               'も artinya juga. Pakai も sebagai ganti は: わたしもがくせいです artinya saya juga pelajar.',
               'も means also. Use it instead of は: わたしもがくせいです means I am a student too.',
               [W_MO, Y_MO])

lesson(
    lambda: sesi(new=[nihon, indoneshia, kankoku], card=CARD_JIN,
                 sents=[W_INDO, T_NIHON, K_KAN, R_INDO_Q, T_KAN_NEG]),
    lambda: sesi(new=[amerika, daigaku, byouin], card=CARD_NO,
                 sents=[J_AME, R_SAKURA, Y_SAKURA, J_MIDORI, W_SAKURA, R_INDO_Q],
                 extra=[change(J_AME, 'neg')]),
    lambda: sesi(new=[kaisha], card=CARD_MO,
                 sents=[W_MO, Y_MO, ANO_MO_Q, T_MO, K_MIDORI, K_KAN, W_SAKURA],
                 extra=[change(Y_MO, 'q')]),
)


@exam_extra
def _s_indo(s):
    scene(s, 'Kamu mau bilang kamu orang Indonesia.', "You want to say you're Indonesian.", W_INDO,
          [T_NIHON, W_MO])


# ---------- Pelajaran 4: kenalan di kampus ----------
namae = word('namae', 'なまえ', 'なまえ', 'nama', 'name', emoji='📛')
kochira = word('kochira', 'こちら', 'こちら', 'ini (sopan, untuk orang)', 'this (polite, for people)', pos='pron')
tomodachi = word('tomodachi', 'ともだち', 'ともだち', 'teman', 'friend', '🧑‍🤝‍🧑')

W_NAMAE = S('わたしのなまえはリナです。', 'Nama saya Rina.', 'My name is Rina.', [NO, WD])
T_NAMAE = S('わたしのなまえはたなかです。', 'Nama saya Tanaka.', 'My name is Tanaka.', [NO, WD])
KO_TAN = S('こちらはたなかさんです。', 'Ini Pak Tanaka.', 'This is Mr. Tanaka.', [WD, SAN])
KO_KIM = S('こちらはキムさんです。', 'Ini Mas Kim.', 'This is Kim.', [WD, SAN])
KO_YAM = S('こちらはやまだせんせいです。', 'Ini Bu Guru Yamada.', 'This is Professor Yamada.', [WD])
K_TOMO = S('キムさんはわたしのともだちです。', 'Mas Kim adalah teman saya.', 'Kim is my friend.', [SAN, NO, WD])
J_TOMO = S('ジョンさんもともだちです。', 'Mas John juga teman.', 'John is a friend too.', [SAN, MO])
TOMO_INDO = S('ともだちはインドネシアじんです。', 'Teman saya adalah orang Indonesia.', 'My friend is Indonesian.',
              [WD, JIN])
AN_INDO_Q = S('あなたはインドネシアじんですか。', 'Apakah Anda adalah orang Indonesia?', 'Are you Indonesian?',
              [WD, KA, JIN])
HAI_INDO = S('はい、インドネシアじんです。', 'Ya, saya orang Indonesia.', "Yes, I'm Indonesian.", [JIN])
TOMO_GAKU_Q = S('ともだちもがくせいですか。', 'Apakah teman Anda juga pelajar?', 'Is your friend a student too?',
                [MO, KA])
IIE_TOMO_KAI = S('いいえ、ともだちはかいしゃいんです。', 'Bukan, teman saya karyawan.',
                 'No, my friend is an office worker.', [WD])


@exam_extra
def _r_hajime(s):
    reply(s, 'Kamu Rina. Tanaka bilang:', "You're Rina. Tanaka says:", HAJ_TAN, HAJ_RINA, [ANO_TAN, W_MO])


@exam_extra
def _s_kochira(s):
    scene(s, 'Kamu mengenalkan Pak Tanaka ke temanmu.', "You're introducing Mr. Tanaka to your friend.",
          KO_TAN, [ANO_TAN, T_KAI])


@exam_extra
def _r_indo(s):
    reply(s, 'Kamu orang Indonesia. Temanmu bertanya:', "You're Indonesian. Your friend asks:", AN_INDO_Q,
          HAI_INDO, [IIE_GAKU_NEG, T_NIHON])


lesson(
    lambda: sesi(new=[namae, kochira], sents=[W_NAMAE, KO_TAN, KO_KIM, T_NAMAE, HAJ_RINA, YORO],
                 extra=[_r_hajime, _s_kochira]),
    lambda: sesi(new=[tomodachi], sents=[K_TOMO, J_TOMO, TOMO_INDO, TOMO_GAKU_Q, IIE_TOMO_KAI, KO_YAM],
                 extra=[_r_indo]),
    lambda: sesi(sents=[AN_INDO_Q, HAI_INDO, W_SAKURA, K_TOMO, ANO_DARE, W_NAMAE, T_KAN_NEG, R_SAKURA],
                 extra=[_r_rina, _r_student, change(TOMO_INDO, 'neg')]),
)
end_unit()

# =====================================================================================================
unit('u2', 1, 'Benda dan Tempat', 'Things and Places',
     'Menunjuk benda, menanyakan pemiliknya, dan mencari tempat',
     'Point at things, ask who owns them, and find places', [
         ('Ini apa?', 'What is this?', 'pola'),
         ('Punya siapa?', 'Whose is it?', 'pola'),
         ('Di mana?', 'Where is it?', 'pola'),
         ('Di toko', 'At the shop', 'cerita'),
     ])

KORE = pattern('kore', 'これ・それ・あれ', 'ini, itu, yang di sana itu', 'this, that, that over there', 'これはほんです')
KONO = pattern('kono', 'この・その・あの + N', 'N ini, N itu', 'this N, that N', 'このかばん')
NOMONO = pattern('no-mono', 'Nの', 'punya N', "N's (one)", 'わたしのです')
KAKA = pattern('ka-ka', 'N1ですか、N2ですか', 'N1 atau N2?', 'N1 or N2?', 'じしょですか、ほんですか')
KOKO = pattern('koko', 'Nはここです', 'N ada di sini', 'N is here', 'トイレはここです')
DOKO = pattern('doko', 'Nはどこですか', 'N di mana?', 'Where is N?', 'トイレはどこですか')
KU = pattern('wo-kudasai', 'Nをください', 'Saya minta N', 'N, please', 'これをください')
spare('を', KU)

# ---------- Pelajaran 1: ini apa? ----------
kore = word('kore', 'これ', 'これ', 'ini', 'this', pos='demo')
sore = word('sore', 'それ', 'それ', 'itu', 'that', pos='demo')
hon = word('hon', 'ほん', 'ほん', 'buku', 'book', '📕')
are = word('are', 'あれ', 'あれ', 'yang di sana itu', 'that over there', pos='demo')
kaban = word('kaban', 'かばん', 'かばん', 'tas', 'bag', '👜')
kasa = word('kasa', 'かさ', 'かさ', 'payung', 'umbrella', '☂️')
nan = word('nan', 'なん', 'なん', 'apa', 'what', pos='q')
tokei = word('tokei', 'とけい', 'とけい', 'jam', 'watch, clock', '⌚')
pen = word('pen', 'ペン', 'ペン', 'pena', 'pen', '🖊️')

KORE_HON = S('これはほんです。', 'Ini adalah buku.', 'This is a book.', [KORE])
SORE_HON = S('それはほんです。', 'Itu adalah buku.', 'That is a book.', [KORE])
KORE_HON_Q = S('これはほんですか。', 'Apakah ini buku?', 'Is this a book?', [KORE, KA])
SORE_HON_Q = S('それはほんですか。', 'Apakah itu buku?', 'Is that a book?', [KORE, KA])
KORE_HON_NEG = S('これはほんじゃありません。', 'Ini bukan buku.', "This isn't a book.", [KORE, JA])
ARE_KASA = S('あれはかさです。', 'Yang di sana itu adalah payung.', 'That over there is an umbrella.', [KORE])
KORE_KABAN = S('これはかばんです。', 'Ini adalah tas.', 'This is a bag.', [KORE])
SORE_KASA_Q = S('それはかさですか。', 'Apakah itu payung?', 'Is that an umbrella?', [KORE, KA])
IIE_KABAN = S('いいえ、かばんです。', 'Bukan, ini tas.', "No, it's a bag.")
ARE_KABAN_Q = S('あれはかばんですか。', 'Apakah yang di sana itu tas?', 'Is that over there a bag?', [KORE, KA])
KORE_NAN = S('これはなんですか。', 'Ini apa?', 'What is this?', [KORE, KA])
SORE_NAN = S('それはなんですか。', 'Itu apa?', 'What is that?', [KORE, KA])
ARE_NAN = S('あれはなんですか。', 'Yang di sana itu apa?', 'What is that over there?', [KORE, KA])
SORE_TOKEI = S('それはとけいです。', 'Itu adalah jam.', 'That is a watch.', [KORE])
ARE_TOKEI = S('あれはとけいです。', 'Yang di sana itu adalah jam.', 'That over there is a clock.', [KORE])
KORE_PEN = S('これはペンです。', 'Ini adalah pena.', 'This is a pen.', [KORE])
SORE_PEN_NEG = S('それはペンじゃありません。', 'Itu bukan pena.', "That isn't a pen.", [KORE, JA])

CARD_KORE = card('これ・それ・あれ',
                 'これ untuk benda di dekatmu, それ untuk benda di dekat lawan bicara, あれ untuk benda yang jauh dari kalian berdua.',
                 'これ is for things near you, それ for things near the other person, and あれ for things far from both of you.',
                 [KORE_HON, SORE_HON])
CARD_NAN = card('〜はなんですか',
                'なん artinya apa. Ganti nama bendanya dengan なん untuk bertanya: これはなんですか artinya "Ini apa?".',
                'なん means what. Put なん where the thing would go to ask: これはなんですか means "What is this?".',
                [KORE_NAN, SORE_TOKEI])

lesson(
    lambda: sesi(new=[kore, sore, hon], card=CARD_KORE,
                 sents=[KORE_HON, SORE_HON, KORE_HON_Q, SORE_HON_Q, HAI_SOU, KORE_HON_NEG]),
    lambda: sesi(new=[are, kaban, kasa],
                 sents=[ARE_KASA, KORE_KABAN, SORE_KASA_Q, IIE_KABAN, ARE_KABAN_Q, SORE_HON],
                 extra=[change(KORE_KABAN, 'neg')]),
    lambda: sesi(new=[nan, tokei, pen], card=CARD_NAN,
                 sents=[KORE_NAN, SORE_TOKEI, ARE_NAN, ARE_TOKEI, KORE_PEN, SORE_NAN, SORE_PEN_NEG]),
)


@exam_extra
def _r_pen(s):
    reply(s, 'Temanmu menunjuk pena yang kamu pegang:', 'Your friend points at the pen in your hand:',
          SORE_NAN, KORE_PEN, [SORE_TOKEI, ARE_KASA])


# ---------- Pelajaran 2: punya siapa? ----------
kono = word('kono', 'この', 'この', 'ini (+ benda)', 'this (+ noun)', pos='demo-n')
sono = word('sono', 'その', 'その', 'itu (+ benda)', 'that (+ noun)', pos='demo-n')
ano = word('ano', 'あの', 'あの', 'yang di sana itu (+ benda)', 'that over there (+ noun)', pos='demo-n')
kuruma = word('kuruma', 'くるま', 'くるま', 'mobil', 'car', '🚗')
nihongo = word('nihongo', 'にほんご', 'にほんご', 'bahasa Jepang', 'Japanese (language)', pos='lang')
eigo = word('eigo', 'えいご', 'えいご', 'bahasa Inggris', 'English (language)', pos='lang')
jisho = word('jisho', 'じしょ', 'じしょ', 'kamus', 'dictionary', '📙')

KONO_KABAN = S('このかばんはリナさんのです。', 'Tas ini punya Mbak Rina.', "This bag is Rina's.", [KONO, SAN, NOMONO])
SONO_KASA_Q = S('そのかさはあなたのですか。', 'Apakah payung itu punya Anda?', 'Is that umbrella yours?',
                [KONO, NOMONO, KA])
HAI_WATASHI = S('はい、わたしのです。', 'Ya, punya saya.', "Yes, it's mine.", [NOMONO])
KONO_TOKEI = S('このとけいはたなかさんのです。', 'Jam ini punya Pak Tanaka.', "This watch is Mr. Tanaka's.",
               [KONO, SAN, NOMONO])
KORE_W_HON = S('これはわたしのほんです。', 'Ini adalah buku saya.', 'This is my book.', [KORE, NO])
SONO_PEN_DARE = S('そのペンはだれのですか。', 'Pena itu punya siapa?', 'Whose pen is that?', [KONO, NOMONO, KA])
ANO_KURUMA_DARE = S('あのくるまはだれのですか。', 'Mobil yang di sana itu punya siapa?', 'Whose car is that over there?',
                    [KONO, NOMONO, KA])
ANO_KURUMA_YAM = S('あのくるまはやまださんのです。', 'Mobil yang di sana itu punya Bu Yamada.',
                   "That car over there is Ms. Yamada's.", [KONO, SAN, NOMONO])
KORE_NIHONGO = S('これはにほんごのほんです。', 'Ini adalah buku bahasa Jepang.', 'This is a Japanese book.', [KORE, NO])
SORE_NIHONGO_Q = S('それはにほんごのほんですか。', 'Apakah itu buku bahasa Jepang?', 'Is that a Japanese book?',
                   [KORE, NO, KA])
KONO_KURUMA = S('このくるまはにほんのくるまです。', 'Mobil ini adalah mobil Jepang.', 'This car is a Japanese car.', [KONO, NO])
KORE_KAKA = S('これはじしょですか、ほんですか。', 'Ini kamus atau buku?', 'Is this a dictionary or a book?', [KORE, KAKA])
JISHO_DESU = S('じしょです。', 'Kamus.', "It's a dictionary.")
SORE_EIGO = S('それはえいごのじしょです。', 'Itu adalah kamus bahasa Inggris.', "That's an English dictionary.", [KORE, NO])
KONO_JISHO = S('このじしょはキムさんのです。', 'Kamus ini punya Mas Kim.', "This dictionary is Kim's.", [KONO, SAN, NOMONO])
SORE_KAKA = S('それはえいごのほんですか、にほんごのほんですか。', 'Itu buku bahasa Inggris atau buku bahasa Jepang?',
              'Is that an English book or a Japanese book?', [KORE, NO, KAKA])
NIHONGO_DESU = S('にほんごのほんです。', 'Buku bahasa Jepang.', "It's a Japanese book.", [NO])

CARD_KONO = card('この・その・あの + N',
                 'この, その, dan あの selalu diikuti benda: このかばん tas ini, そのかさ payung itu. Untuk bilang milik siapa, pakai の: わたしの artinya punya saya.',
                 'この, その, and あの always come before a noun: このかばん is this bag, そのかさ is that umbrella. To say whose, use の: わたしの means mine.',
                 [KONO_KABAN, SONO_KASA_Q])
CARD_KAKA = card('N1ですか、N2ですか',
                 'Dua pertanyaan berurutan artinya "N1 atau N2?". Jawabnya langsung dengan salah satunya, tanpa はい atau いいえ.',
                 'Two questions in a row mean "N1 or N2?". Answer with one of them directly, without はい or いいえ.',
                 [KORE_KAKA, JISHO_DESU])

lesson(
    lambda: sesi(new=[kono, sono], card=CARD_KONO,
                 sents=[KONO_KABAN, SONO_KASA_Q, HAI_WATASHI, KONO_TOKEI, KORE_W_HON, SONO_PEN_DARE]),
    lambda: sesi(new=[ano, kuruma, nihongo],
                 sents=[ANO_KURUMA_DARE, ANO_KURUMA_YAM, KORE_NIHONGO, SORE_NIHONGO_Q, KONO_KURUMA, KONO_TOKEI],
                 extra=[change(KONO_KURUMA, 'q')]),
    lambda: sesi(new=[eigo, jisho], card=CARD_KAKA,
                 sents=[KORE_KAKA, JISHO_DESU, SORE_EIGO, KONO_JISHO, SORE_KAKA, NIHONGO_DESU, KORE_NIHONGO],
                 extra=[change(SORE_EIGO, 'neg')]),
)


@exam_extra
def _r_kasa(s):
    reply(s, 'Temanmu bertanya. Payung itu memang milikmu:', 'Your friend asks. The umbrella really is yours:',
          SONO_KASA_Q, HAI_WATASHI, [IIE_KABAN, KORE_NAN])


# ---------- Pelajaran 3: di mana? ----------
koko = word('koko', 'ここ', 'ここ', 'di sini', 'here', pos='place')
soko = word('soko', 'そこ', 'そこ', 'di situ', 'there', pos='place')
shokudou = word('shokudou', 'しょくどう', 'しょくどう', 'kantin', 'cafeteria', '🍱')
asoko = word('asoko', 'あそこ', 'あそこ', 'di sana', 'over there', pos='place')
doko = word('doko', 'どこ', 'どこ', 'di mana', 'where', pos='q')
toire = word('toire', 'トイレ', 'トイレ', 'toilet', 'restroom', '🚻')
uketsuke = word('uketsuke', 'うけつけ', 'うけつけ', 'resepsionis', 'reception desk', '🛎️')
kyoushitsu = word('kyoushitsu', 'きょうしつ', 'きょうしつ', 'ruang kelas', 'classroom')
erebeetaa = word('erebeetaa', 'エレベーター', 'エレベーター', 'lift', 'elevator', '🛗')

KOKO_SHOKU = S('ここはしょくどうです。', 'Di sini kantin.', "Here's the cafeteria.", [KOKO])
SOKO_SHOKU_Q = S('そこはしょくどうですか。', 'Apakah di situ kantin?', 'Is the cafeteria there?', [KOKO, KA])
SHOKU_KOKO = S('しょくどうはここです。', 'Kantinnya di sini.', 'The cafeteria is here.', [KOKO])
SHOKU_SOKO = S('しょくどうはそこです。', 'Kantinnya di situ.', 'The cafeteria is there.', [KOKO])
KOKO_SAKURA = S('ここはさくらだいがくです。', 'Di sini Universitas Sakura.', "Here's Sakura University.", [KOKO])
TOIRE_DOKO = S('トイレはどこですか。', 'Toiletnya di mana?', 'Where is the restroom?', [DOKO])
TOIRE_ASOKO = S('トイレはあそこです。', 'Toiletnya di sana.', 'The restroom is over there.', [KOKO])
SHOKU_DOKO = S('しょくどうはどこですか。', 'Kantinnya di mana?', 'Where is the cafeteria?', [DOKO])
ASOKO_TOIRE_Q = S('あそこはトイレですか。', 'Apakah di sana toilet?', 'Is that the restroom over there?', [KOKO, KA])
SHOKU_ASOKO = S('しょくどうはあそこです。', 'Kantinnya di sana.', 'The cafeteria is over there.', [KOKO])
UKE_DOKO = S('うけつけはどこですか。', 'Resepsionisnya di mana?', 'Where is the reception desk?', [DOKO])
UKE_SOKO = S('うけつけはそこです。', 'Resepsionisnya di situ.', 'The reception desk is there.', [KOKO])
KYOU_KOKO = S('きょうしつはここです。', 'Ruang kelasnya di sini.', 'The classroom is here.', [KOKO])
EV_ASOKO = S('エレベーターはあそこです。', 'Liftnya di sana.', 'The elevator is over there.', [KOKO])
YAM_DOKO = S('やまださんはどこですか。', 'Bu Yamada di mana?', 'Where is Ms. Yamada?', [SAN, DOKO])
YAM_KYOU = S('やまださんはきょうしつです。', 'Bu Yamada di ruang kelas.', 'Ms. Yamada is in the classroom.', [SAN, KOKO])

CARD_KOKO = card('ここ・そこ・あそこ',
                 'Sama seperti これ, それ, あれ, tapi untuk tempat: ここ di sini, そこ di situ, あそこ di sana. Nはここです artinya N ada di sini.',
                 'Like これ, それ, and あれ, but for places: ここ here, そこ there, あそこ over there. Nはここです means N is here.',
                 [SHOKU_KOKO, KOKO_SHOKU])
CARD_DOKO = card('Nはどこですか',
                 'どこ artinya di mana. Jawab dengan ここ, そこ, atau あそこ.',
                 'どこ means where. Answer with ここ, そこ, or あそこ.',
                 [TOIRE_DOKO, TOIRE_ASOKO])

lesson(
    lambda: sesi(new=[koko, soko, shokudou], card=CARD_KOKO,
                 sents=[KOKO_SHOKU, SOKO_SHOKU_Q, SHOKU_KOKO, SHOKU_SOKO, KOKO_SAKURA]),
    lambda: sesi(new=[asoko, doko, toire], card=CARD_DOKO,
                 sents=[TOIRE_DOKO, TOIRE_ASOKO, SHOKU_DOKO, ASOKO_TOIRE_Q, SHOKU_ASOKO, SHOKU_KOKO]),
    lambda: sesi(new=[uketsuke, kyoushitsu, erebeetaa],
                 sents=[UKE_DOKO, UKE_SOKO, KYOU_KOKO, EV_ASOKO, YAM_DOKO, YAM_KYOU],
                 extra=[change(KYOU_KOKO, 'q')]),
)


@exam_extra
def _r_toire(s):
    reply(s, 'Temanmu bertanya. Toiletnya ada jauh di sana:', 'Your friend asks. The restroom is far over there:',
          TOIRE_DOKO, TOIRE_ASOKO, [SHOKU_KOKO, KORE_HON])


# ---------- Pelajaran 4: di toko ----------
sumimasen = word('sumimasen', 'すみません', 'すみません', 'permisi, maaf', 'excuse me, sorry', pos='exp')
irasshai = word('irasshaimase', 'いらっしゃいませ', 'いらっしゃいませ', 'selamat datang', 'welcome (in shops)', pos='exp')
kutsu = word('kutsu', 'くつ', 'くつ', 'sepatu', 'shoes', '👟')
doumo = word('doumo', 'どうも', 'どうも', 'terima kasih', 'thanks', pos='exp')
ja = word('ja', 'じゃ', 'じゃ', 'kalau begitu', 'well then', pos='exp')

IRASSHAI = S('いらっしゃいませ。', 'Selamat datang.', 'Welcome.')
SUMI_TOIRE = S('すみません、トイレはどこですか。', 'Permisi, toiletnya di mana?', 'Excuse me, where is the restroom?',
               [DOKO])
KORE_KU = S('これをください。', 'Saya minta ini.', 'This one, please.', [KU])
SONO_KUTSU_KU = S('そのくつをください。', 'Saya minta sepatu itu.', 'Those shoes, please.', [KONO, KU])
KONO_KUTSU = S('このくつはにほんのくつです。', 'Sepatu ini adalah sepatu Jepang.', 'These are Japanese shoes.', [KONO, NO])
TOKEI_DOKONO = S('このとけいはどこのですか。', 'Jam ini buatan mana?', 'Where is this watch from?', [KONO, NOMONO, KA])
NIHON_NO = S('にほんのです。', 'Buatan Jepang.', "It's from Japan.", [NOMONO])
JA_KORE_KU = S('じゃ、これをください。', 'Kalau begitu, saya minta ini.', "Then I'll take this one.", [KU])
KAN_KABAN = S('このかばんはかんこくのかばんです。', 'Tas ini adalah tas Korea.', 'This bag is a Korean bag.', [KONO, NO])
SUMI_UKE = S('すみません、うけつけはどこですか。', 'Permisi, resepsionisnya di mana?',
             'Excuse me, where is the reception desk?', [DOKO])
ANO_KABAN_KU = S('あのかばんをください。', 'Saya minta tas yang di sana itu.', 'That bag over there, please.', [KONO, KU])
DOUMO = S('どうも。', 'Terima kasih.', 'Thanks.')
SORE_KU = S('それをください。', 'Saya minta itu.', 'That one, please.', [KU])

CARD_KU = card('Nをください',
               'Untuk minta barang dengan sopan, sebut barangnya lalu tambahkan をください. を di sini dibaca "o".',
               'To ask for something politely, say the item and add をください. Here を is read "o".',
               [KORE_KU, SONO_KUTSU_KU])


@exam_extra
def _s_toire(s):
    scene(s, 'Di toko, kamu mau tahu letak toilet.', 'In a shop, you want to know where the restroom is.',
          SUMI_TOIRE, [TOIRE_ASOKO, KORE_KU])


@exam_extra
def _s_kutsu(s):
    scene(s, 'Kamu mau membeli sepatu yang dipegang pegawai toko.', "You want to buy the shoes the clerk is holding.",
          SONO_KUTSU_KU, [KONO_KUTSU, KORE_KU])


@exam_extra
def _r_tokei(s):
    reply(s, 'Kamu pegawai toko. Pembeli bertanya soal jam buatan Jepang:',
          'You work at a shop. A customer asks about a watch made in Japan:',
          TOKEI_DOKONO, NIHON_NO, [HAI_WATASHI, KORE_KU])


lesson(
    lambda: sesi(new=[sumimasen, irasshai, kutsu], card=CARD_KU,
                 sents=[KORE_KU, SUMI_TOIRE, SONO_KUTSU_KU, KONO_KUTSU, IRASSHAI, SORE_KU],
                 extra=[_s_toire]),
    lambda: sesi(new=[doumo, ja],
                 sents=[TOKEI_DOKONO, NIHON_NO, JA_KORE_KU, KAN_KABAN, DOUMO, ANO_KABAN_KU],
                 extra=[_r_tokei]),
    lambda: sesi(sents=[SUMI_UKE, ANO_KABAN_KU, KONO_JISHO, ANO_KURUMA_DARE, SHOKU_ASOKO, KORE_NAN, KONO_KUTSU],
                 extra=[_s_kutsu, _r_toire, _r_kasa]),
)
end_unit()

stage_exam(1)
checkpoint(1, kaban, KONO_KABAN, TOIRE_ASOKO, R_SAKURA)
