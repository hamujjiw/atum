# Kota 2 (Hiroshima) baru, Tahap 4 "Ayo Pergi": Unit h-u5 (pergi ke mana) dan h-u6 (mengajak teman).
from core import *
from h2 import *  # noqa: F401,F403

stage(4, 'Ayo Pergi', "Let's Go",
      'Bilang pergi ke mana, naik apa, dengan siapa, lalu mengajak teman dan menentukan waktu dan tempat.',
      'Say where you go, how, and who with, then invite friends and set a time and place.', 'teman-jalan')

name('みやじま', 'みやじま', 'Miyajima', 'Miyajima (pulau di Hiroshima)', 'Miyajima (an island in Hiroshima)')
gloss('何で', 'なんで', 'naik apa, dengan apa', 'by what, how')
gloss('どこへ', 'どこへ', 'ke mana', 'where to')
gloss('あとで', 'あとで', 'nanti', 'later')
gloss('だれと', 'だれと', 'dengan siapa', 'with whom')
fill_group('学校', '駅', 'スーパー', 'ぎんこう', 'こうえん', 'びょういん', 'デパート', 'としょかん', 'うち')
fill_group('でんしゃ', 'バス', 'タクシー', 'くるま', 'じてんしゃ', 'ひこうき', 'ふね')
gloss('らいげつ', 'らいげつ', 'bulan depan', 'next month')
gloss('ですから', 'ですから', 'jadi, karena itu', 'so, therefore')
gloss('でも', 'でも', 'tapi', 'but')


# =====================================================================================================
unit('h-u5', 4, 'Pergi ke Mana?', 'Where Are You Going?',
     'Bilang pergi ke mana, naik apa, dengan siapa, dan kapan',
     'Say where you are going, how, who with, and when', [
         ('Bilang pergi dan pulang', "Say where you're going", 'pola'),
         ('Bilang naik apa', 'Say how you get there', 'pola'),
         ('Bilang dengan siapa dan kapan', 'Say who with and when', 'pola'),
         ('Praktik: rencana ke Miyajima', 'Practice: a trip to Miyajima', 'cerita'),
     ])

collect('えいがかん', '🎦', 'bioskop', 'movie theater', key='eigakan')
collect('おんせん', '♨️', 'pemandian air panas', 'hot spring', key='onsen')
collect('いなか', '🌾', 'desa, kampung halaman', 'countryside, hometown', key='inaka')
collect('とうきょう', '🗼', 'Tokyo', 'Tokyo', key='toukyou', jp='東京')

word('kuruma', '車', 'くるま')
word('densha', '電車', 'でんしゃ')

E = pattern('e-ikimasu', 'N(tempat)へ行きます', 'pergi ke N', 'go to N', 'がっこうへいきます')
DE_VEH = pattern('de-ikimasu', 'N(kendaraan)で行きます', 'pergi naik N', 'go by N', 'でんしゃでいきます')
TO_WITH = pattern('to-ikimasu', 'N(orang)と行きます', 'pergi dengan N', 'go with N', 'ともだちといきます')
spare('へ', E)

# ---------- Paw 1: pergi dan pulang ----------
iku = verb('ikimasu', '行く', 'いく', 'iku')
kaeru = verb('kaerimasu', '帰る', 'かえる', 'u')

EKI_IKU = S('駅へ行きます。', 'Saya pergi ke stasiun.', "I'm going to the station.", [E])
DOKO_IKU = S('どこへ行きますか。', 'Kamu mau ke mana?', 'Where are you going?', [E])
GINKOU_IKU = S('ぎんこうへ行きます。', 'Saya pergi ke bank.', "I'm going to the bank.", [E])
UCHI_KAERU = S('うちへ帰ります。', 'Saya pulang ke rumah.', "I'm going home.", [E])
NANJI_KAERU = S('何時に帰りますか。', 'Kamu pulang jam berapa?', 'What time are you going home?')
ROKUJI_KAERU = S('六時に帰ります。', 'Saya pulang jam enam.', "I'm going home at six.")
KINOU_DEPAATO = S('きのうデパートへ行きました。', 'Kemarin saya pergi ke department store.',
                  'I went to the department store yesterday.', [E])
TOSHOKAN_IKU_Q = S('としょかんへ行きますか。', 'Apakah kamu pergi ke perpustakaan?', 'Are you going to the library?', [E])
IIE_UCHI = S('いいえ、うちへ帰ります。', 'Tidak, saya pulang ke rumah.', "No, I'm going home.", [E])
NIHON_KAERU = S('たなかさんはらいげつにほんへ帰ります。', 'Bulan depan Pak Tanaka pulang ke Jepang.',
                'Mr. Tanaka is going back to Japan next month.', [SAN])

CARD_E = card('N(tempat)へ行きます',
              'Tempat tujuan ditandai へ (dibaca "e"): 駅へ行きます, saya pergi ke stasiun. 帰ります artinya pulang.',
              'The destination is marked with へ (read "e"): 駅へ行きます, I go to the station. 帰ります means go home.',
              [EKI_IKU, UCHI_KAERU])

kuru = verb('kimasu', '来る', 'くる', 'kuru')
suupaa = word('suupaa', 'スーパー')

SUUPAA_IKU = S('スーパーへ行きます。', 'Saya pergi ke supermarket.', "I'm going to the supermarket.")
TOMODACHI_KURU = S('あしたともだちが来ます。', 'Besok teman saya datang.', 'A friend is coming tomorrow.')
NANJI_KURU = S('何時に来ますか。', 'Kamu datang jam berapa?', 'What time are you coming?')
SHICHIJI_KURU = S('七時に来ます。', 'Saya datang jam tujuh.', "I'll come at seven.")
SUUPAA_NANJI = S('スーパーは何時までですか。', 'Supermarketnya buka sampai jam berapa?', 'What time does the supermarket close?')
KINOU_SUUPAA = S('きのうスーパーへ行きました。', 'Kemarin saya pergi ke supermarket.', 'I went to the supermarket yesterday.')
TANAKA_KONAI = S('たなかさんは来ませんでした。', 'Pak Tanaka tidak datang.', "Mr. Tanaka didn't come.", [SAN])

T_WHERE = R('Kamu bertemu teman di jalan. Dia bertanya. Kamu mau ke bank:', "You run into a friend on the street. They ask. You're heading to the bank:",
            DOKO_IKU, GINKOU_IKU, [UCHI_KAERU, KINOU_DEPAATO])
T_GO_HOME = SC('Kerja sudah selesai dan kamu capek. Rekanmu mengajak mampir. Kamu bilang kamu pulang ke rumah ...',
               "Work is over and you're tired. Your coworker wants to stop somewhere. You say you're going home ...",
               UCHI_KAERU, [SUUPAA_IKU, EKI_IKU])
T_COME_TIME = R('Temanmu akan berkunjung. Kamu bertanya, lalu dia balik bertanya. Kamu datang jam tujuh:',
                "Your friend is visiting. They ask you back. You'll come at seven:",
                NANJI_KURU, SHICHIJI_KURU, [ROKUJI_KAERU, TOMODACHI_KURU])

lesson(
    lambda: sesi(new=[iku, kaeru], card=CARD_E,
                 sents=[EKI_IKU, DOKO_IKU, GINKOU_IKU, UCHI_KAERU, NANJI_KAERU, ROKUJI_KAERU, KINOU_DEPAATO,
                        TOSHOKAN_IKU_Q, IIE_UCHI, NIHON_KAERU]),
    lambda: sesi(new=[kuru, suupaa],
                 sents=[SUUPAA_IKU, TOMODACHI_KURU, NANJI_KURU, SHICHIJI_KURU, SUUPAA_NANJI, KINOU_SUUPAA, TANAKA_KONAI,
                        NANJI_KAERU],
                 tasks=[T_WHERE, T_GO_HOME, T_COME_TIME]),
)

# ---------- Paw 2: naik apa ----------
aruite = word('aruite', 'あるいて', pos='exp')
hikouki = word('hikouki', 'ひこうき')

DENSHA_IKU = S('でんしゃで行きます。', 'Saya pergi naik kereta.', "I'm going by train.", [DE_VEH])
NANDE_IKU = S('何で行きますか。', 'Kamu pergi naik apa?', 'How are you getting there?', [DE_VEH])
BASU_KAERU = S('バスで帰ります。', 'Saya pulang naik bus.', "I'm going home by bus.", [DE_VEH])
ARUITE_IKU = S('あるいて行きます。', 'Saya pergi jalan kaki.', "I'm walking there.")
HIKOUKI_KAERU = S('ひこうきでインドネシアへ帰ります。', 'Saya pulang ke Indonesia naik pesawat.',
                  "I'm flying back to Indonesia.", [DE_VEH, E])
TAKUSHII_Q = S('タクシーで行きますか。', 'Apakah kamu pergi naik taksi?', 'Are you taking a taxi?', [DE_VEH])
IIE_ARUITE = S('いいえ、あるいて行きます。', 'Tidak, saya jalan kaki.', "No, I'm walking.")
KUSHIMA_JITENSHA = S('毎日じてんしゃで駅へ行きます。', 'Setiap hari saya ke stasiun naik sepeda.',
                     'I ride my bike to the station every day.', [DE_VEH, E])
DENSHA_KINOU = S('きのうはでんしゃで来ました。', 'Kemarin saya datang naik kereta.', 'I came by train yesterday.',
                 [DE_VEH])

CARD_DE_VEH = card('N(kendaraan)で行きます',
                   'Kendaraan ditandai で: でんしゃで行きます, saya pergi naik kereta. Jalan kaki cukup あるいて.',
                   'The vehicle is marked with で: でんしゃで行きます, I go by train. On foot is just あるいて.',
                   [DENSHA_IKU, BASU_KAERU])

gakkou = word('gakkou', '学校', 'がっこう')
fune = word('fune', 'ふね', meaning='kapal', english='boat, ship', emoji='⛴️')

GAKKOU_ARUITE = S('学校へあるいて行きます。', 'Saya ke sekolah jalan kaki.', 'I walk to school.', [E])
FUNE_IKU = S('みやじまへふねで行きます。', 'Saya pergi ke Miyajima naik kapal.', "I'm taking the boat to Miyajima.",
             [DE_VEH, E])
GAKKOU_NANDE = S('学校へ何で行きますか。', 'Kamu ke sekolah naik apa?', 'How do you get to school?', [E])
BASU_GAKKOU = S('バスで学校へ行きます。', 'Saya ke sekolah naik bus.', 'I take the bus to school.', [DE_VEH, E])
FUNE_Q = S('ふねは何時ですか。', 'Kapalnya jam berapa?', 'What time is the boat?')
FUNE_JUUJI = S('ふねは十時半です。', 'Kapalnya jam setengah sebelas.', 'The boat is at ten thirty.')
GAKKOU_NANJI = S('学校は何時からですか。', 'Sekolahnya mulai jam berapa?', 'What time does school start?')

T_HOW_GO = R('Temanmu bertanya. Kamu selalu ke sekolah naik bus:', 'Your friend asks. You always take the bus to school:',
             GAKKOU_NANDE, BASU_GAKKOU, [GAKKOU_ARUITE, DENSHA_KINOU])
T_WALK = R('Rekanmu menawarkan taksi. Stasiunnya dekat, jadi kamu jalan kaki:',
           "Your coworker offers a taxi. The station is close, so you're walking:",
           TAKUSHII_Q, IIE_ARUITE, [DENSHA_IKU, BASU_KAERU])
T_BOAT = SC('Temanmu bertanya bagaimana kamu ke Miyajima. Kamu bilang kamu naik kapal ...',
            'Your friend asks how you get to Miyajima. You say you take the boat ...',
            FUNE_IKU, [HIKOUKI_KAERU, FUNE_JUUJI])

lesson(
    lambda: sesi(new=[aruite, hikouki], card=CARD_DE_VEH,
                 sents=[DENSHA_IKU, NANDE_IKU, BASU_KAERU, ARUITE_IKU, HIKOUKI_KAERU, TAKUSHII_Q, IIE_ARUITE,
                        KUSHIMA_JITENSHA, DENSHA_KINOU]),
    lambda: sesi(new=[gakkou, fune],
                 sents=[GAKKOU_ARUITE, FUNE_IKU, GAKKOU_NANDE, BASU_GAKKOU, FUNE_Q, FUNE_JUUJI, GAKKOU_NANJI, NANDE_IKU],
                 tasks=[T_HOW_GO, T_WALK, T_BOAT]),
)

# ---------- Paw 3: dengan siapa dan kapan ----------
hitoride = word('hitoride', '一人で', 'ひとりで', pos='exp')
itsu = word('itsu', 'いつ', pos='q')

TOMO_IKU = S('ともだちと行きます。', 'Saya pergi dengan teman.', "I'm going with a friend.", [TO_WITH])
DARE_IKU = S('だれと行きますか。', 'Kamu pergi dengan siapa?', 'Who are you going with?', [TO_WITH])
HITORI_IKU = S('一人で行きます。', 'Saya pergi sendirian.', "I'm going alone.")
ITSU_IKU = S('いつ行きますか。', 'Kapan kamu pergi?', 'When are you going?')
KAZOKU_KAERU = S('かぞくとインドネシアへ帰ります。', 'Saya pulang ke Indonesia dengan keluarga.',
                 "I'm going back to Indonesia with my family.", [TO_WITH])
TANAKA_TO = S('たなかさんとデパートへ行きました。', 'Saya pergi ke department store dengan Pak Tanaka.',
              'I went to the department store with Mr. Tanaka.', [TO_WITH])
ITSU_KAERU = S('いつ帰りますか。', 'Kapan kamu pulang?', 'When are you going home?')
DO_IKU = S('土曜日に行きます。', 'Saya pergi hari Sabtu.', "I'm going on Saturday.")
HITORI_KINOU = S('きのうは一人でえいがを見ました。', 'Kemarin saya menonton film sendirian.',
                 'I watched a movie alone yesterday.')

CARD_TO_WITH = card('N(orang)と行きます',
                    'Teman pergi ditandai と: ともだちと行きます. Kalau tanpa teman, 一人で (sendirian).',
                    'Who you go with is marked with と: ともだちと行きます. With nobody, say 一人で (alone).',
                    [TOMO_IKU, KAZOKU_KAERU])

raishuu = word('raishuu', 'らいしゅう', pos='day')

RAISHUU_IKU = S('らいしゅうみやじまへ行きます。', 'Minggu depan saya pergi ke Miyajima.', "I'm going to Miyajima next week.")
RAISHUU_KAERU = S('らいしゅうの月曜日に帰ります。', 'Saya pulang hari Senin minggu depan.', "I'm going home next Monday.",
                  [NO])
RAISHUU_Q = S('らいしゅうも来ますか。', 'Apakah minggu depan kamu datang juga?', 'Are you coming next week too?')
HAI_RAISHUU = S('はい、らいしゅうも来ます。', 'Ya, minggu depan saya datang juga.', "Yes, I'm coming next week too.")
ITSU_MIYAJIMA = S('いつみやじまへ行きますか。', 'Kapan kamu ke Miyajima?', 'When are you going to Miyajima?')
RAISHUU_TOMO = S('らいしゅうはともだちと来ます。', 'Minggu depan saya datang dengan teman.',
                 "Next week I'm coming with a friend.")

T_WHO_WITH = R('Temanmu bertanya. Kamu pergi ke Miyajima bersama keluargamu:', "Your friend asks. You're going to Miyajima with your family:",
               DARE_IKU, S('かぞくと行きます。', 'Saya pergi dengan keluarga.', "I'm going with my family.", [TO_WITH]),
               [HITORI_IKU, TOMO_IKU])
T_WHEN = R('Temanmu bertanya. Kamu ke Miyajima minggu depan:', "Your friend asks. You're going to Miyajima next week:",
           ITSU_MIYAJIMA, RAISHUU_IKU, [DO_IKU, RAISHUU_KAERU])
T_ALONE = SC('Teman sekamarmu mau ikut nonton film, tapi kamu lebih suka sendiri. Kamu bilang kamu pergi sendirian ...',
             'Your roommate wants to come to the movie, but you prefer going alone. You say you are going alone ...',
             HITORI_IKU, [TOMO_IKU, ITSU_IKU])

MASHOU = pattern('mashou', 'Vましょう', 'ayo V', "let's V", 'いきましょう')
IKIMASHOU = S('行きましょう。', 'Ayo pergi.', "Let's go.", [MASHOU])
DENSHA_IKIMASHOU = S('でんしゃで行きましょう。', 'Ayo pergi naik kereta.', "Let's go by train.", [MASHOU])
FUNE_IKIMASHOU = S('みやじまへはふねで行きましょう。', 'Ayo ke Miyajima naik kapal.', "Let's take the boat to Miyajima.",
                   [MASHOU])
RAISHUU_IKIMASHOU = S('らいしゅう、みやじまへ行きましょう。', 'Minggu depan ayo ke Miyajima.',
                      "Let's go to Miyajima next week.", [MASHOU])
CARD_MASHOU = card('Vましょう',
                   'Ajakan yang sudah disepakati: ganti ます dengan ましょう, artinya "ayo": 行きましょう.',
                   'For a plan you agree on, change ます to ましょう, meaning "let\'s": 行きましょう.',
                   [DENSHA_IKIMASHOU, IKIMASHOU])

lesson(
    lambda: sesi(new=[hitoride, itsu], card=CARD_TO_WITH,
                 sents=[TOMO_IKU, DARE_IKU, HITORI_IKU, ITSU_IKU, KAZOKU_KAERU, TANAKA_TO, ITSU_KAERU, DO_IKU,
                        HITORI_KINOU]),
    lambda: sesi(new=[raishuu], card=CARD_MASHOU,
                 sents=[RAISHUU_IKU, RAISHUU_IKIMASHOU, DENSHA_IKIMASHOU, IKIMASHOU, RAISHUU_KAERU, RAISHUU_Q, HAI_RAISHUU,
                        ITSU_MIYAJIMA, RAISHUU_TOMO, DARE_IKU],
                 tasks=[T_WHO_WITH, T_WHEN, T_ALONE]),
)

# ---------- Paw 4: praktik, rencana ke Miyajima ----------
YO = pattern('yo', '〜よ', '..., lho (memberi tahu)', '..., you know (telling someone)', 'ふねでいきますよ')
spare('よ', YO)
P_FUNE_YO = S('ふねで行きますよ。', 'Kita naik kapal, lho.', "We're going by boat, you know.", [YO])
P_MIYAJIMA_YO = S('みやじまはいいですよ。', 'Miyajima bagus, lho.', 'Miyajima is great, you know.', [YO])
CARD_YO = card('〜よ',
               'よ di akhir kalimat dipakai untuk memberi tahu hal yang belum diketahui lawan bicara: '
               'ふねで行きますよ, kita naik kapal, lho.',
               "よ at the end tells the listener something they don't know yet: ふねで行きますよ, we're going by "
               'boat, you know.',
               [P_FUNE_YO, P_MIYAJIMA_YO])
P_MIYAJIMA_Q = S('しゅうまつはどこへ行きますか。', 'Akhir pekan kamu mau ke mana?', 'Where are you going this weekend?')
P_MIYAJIMA = S('土曜日にみやじまへ行きます。', 'Hari Sabtu saya pergi ke Miyajima.', "I'm going to Miyajima on Saturday.")
P_DENSHA_FUNE = S('でんしゃとふねで行きます。', 'Saya pergi naik kereta dan kapal.', "I'm going by train and boat.", [TO])
P_ASA_KURU = S('ふねは九時ですから、八時に駅へ行きます。', 'Kapalnya jam sembilan, jadi jam delapan saya ke stasiun.',
               "The boat's at nine, so I'm going to the station at eight.")
P_NANJI_KAERU = S('何時ごろ帰りますか。', 'Kira-kira jam berapa kamu pulang?', 'Around what time will you be back?')
P_GOGO_KAERU = S('午後六時ごろ帰ります。', 'Saya pulang sekitar jam enam sore.', "I'll be back around 6 p.m.")
P_TOMO_TO = S('リナさんと行きます。', 'Saya pergi dengan Mbak Rina.', "I'm going with Rina.", [SAN])

ryokou = word('ryokou', 'りょこう', meaning='perjalanan wisata', english='trip, travel', emoji='🧳')
junbi = word('junbi', 'じゅんび', meaning='persiapan', english='preparation', emoji='📝')
P_RYOKOU = S('しゅうまつはりょこうです。', 'Akhir pekan saya jalan-jalan.', "I'm going on a trip this weekend.")
P_RYOKOU_Q = S('りょこうはどこへ行きますか。', 'Jalan-jalannya ke mana?', 'Where are you going on your trip?')
P_RYOKOU_TOMO = S('ともだちとりょこうに行きます。', 'Saya pergi jalan-jalan dengan teman.', "I'm going on a trip with a friend.")
P_JUNBI = S('りょこうのじゅんびをします。', 'Saya bersiap untuk perjalanan.', "I'm getting ready for the trip.", [NO])
P_JUNBI_Q = S('じゅんびはたいへんですか。', 'Apakah persiapannya repot?', 'Is the preparation a lot of work?')
P_JUNBI_OWARU = S('じゅんびはおわりました。', 'Persiapannya sudah selesai.', 'The preparations are done.')

P_PLAN = R('Pak Tanaka bertanya rencanamu. Kamu ke Miyajima hari Sabtu:', 'Mr. Tanaka asks your plans. You are going to Miyajima on Saturday:',
           P_MIYAJIMA_Q, P_MIYAJIMA, [P_GOGO_KAERU, RAISHUU_KAERU])
P_HOW = R('Pak Tanaka bertanya kamu naik apa. Kamu naik kereta, lalu kapal:', 'Mr. Tanaka asks how you get there. You take the train, then the boat:',
          NANDE_IKU, P_DENSHA_FUNE, [ARUITE_IKU, HIKOUKI_KAERU])
P_BACK = R('Ibu asrama bertanya. Kamu kembali sekitar jam enam sore:', 'The dorm manager asks. You will be back around 6 p.m.:',
           P_NANJI_KAERU, P_GOGO_KAERU, [P_ASA_KURU, ROKUJI_KAERU])
P_WITH_RINA = R('Ibu asrama bertanya lagi. Kamu pergi dengan Mbak Rina:', 'The dorm manager asks again. You are going with Rina:',
                DARE_IKU, P_TOMO_TO, [HITORI_IKU, KAZOKU_KAERU])

lesson(
    lambda: sesi(new=[ryokou], card=CARD_YO,
                 sents=[P_MIYAJIMA_Q, P_MIYAJIMA, P_DENSHA_FUNE, P_FUNE_YO, P_MIYAJIMA_YO, P_RYOKOU, P_RYOKOU_Q,
                        P_RYOKOU_TOMO, FUNE_Q],
                 tasks=[P_PLAN, P_HOW, T_WHERE, T_HOW_GO, T_WHEN, T_GO_HOME]),
    lambda: sesi(new=[junbi],
                 sents=[FUNE_IKIMASHOU, P_NANJI_KAERU, P_GOGO_KAERU, P_TOMO_TO, P_JUNBI,
                        P_JUNBI_Q, P_JUNBI_OWARU, TANAKA_TO],
                 tasks=[P_BACK, P_WITH_RINA, T_WHO_WITH, T_WALK, T_BOAT, T_ALONE]),
)
end_unit()

# =====================================================================================================
unit('h-u6', 4, 'Mau Ikut?', 'Want to Come?',
     'Mengajak teman, menjawab ajakan, dan menentukan waktu dan tempat',
     'Invite a friend, answer an invitation, and set a time and place', [
         ('Mengajak teman', 'Invite a friend', 'pola'),
         ('Menolak dengan halus', 'Turn down an invitation politely', 'pola'),
         ('Menentukan waktu dan tempat', 'Set a time and place', 'pola'),
         ('Praktik: nonton kembang api', 'Practice: fireworks plans', 'cerita'),
     ])

collect('チケット', '🎟️', 'tiket (acara)', 'ticket (event)', key='chiketto')
collect('おいわい', '🎉', 'perayaan, hadiah ucapan selamat', 'celebration, gift', key='oiwai')

kanji_form('raishuu', '来週')

MASENKA = pattern('masenka', 'Vませんか', 'maukah V? (mengajak)', 'would you like to V? (inviting)',
                  'いっしょにえいがをみませんか')
NE = pattern('ne', '〜ね', '..., ya (mengajak setuju)', '..., right? (asking to agree)', 'たいへんですね')
GA_DEMO = pattern('ga-shikashi', '〜が、〜', '~, tetapi ~', '~, but ~', 'むずかしいですが、おもしろいです')
GA_ARU = pattern('ga-arimasu', 'Nがあります', 'punya N, ada N', 'have N', 'じかんがあります')
MASHOUKA = pattern('mashouka', 'Vましょうか', 'bagaimana kalau V? (menentukan bersama)', 'shall we V? (deciding together)',
                   'どこであいましょうか')
spare('ね', NE)

# ---------- Paw 1: mengajak ----------
issho = word('issho', 'いっしょに', pos='exp')

ISSHO_EIGA = S('いっしょにえいがを見ませんか。', 'Mau menonton film bareng?', 'Want to watch a movie together?', [MASENKA])
ISSHO_GOHAN = S('いっしょにひるごはんを食べませんか。', 'Mau makan siang bareng?', 'Want to have lunch together?', [MASENKA])
ISSHO_IKU = S('いっしょに行きませんか。', 'Mau pergi bareng?', 'Want to go together?', [MASENKA])
DO_MIYAJIMA_Q = S('土曜日にみやじまへ行きませんか。', 'Hari Sabtu mau ke Miyajima?', 'Want to go to Miyajima on Saturday?',
                  [MASENKA])
OCHA_NOMANAI = S('おちゃを飲みませんか。', 'Mau minum teh?', 'Would you like some tea?', [MASENKA])
ISSHO_BENKYOU = S('いっしょにべんきょうしませんか。', 'Mau belajar bareng?', 'Want to study together?', [MASENKA])
HAI_IKU = S('はい、行きます。', 'Ya, saya ikut.', "Yes, I'll come.",
            context=('Jawaban untuk "Mau pergi bareng?"', 'Answer to "Want to go together?"'))
ISSHO_KAERU = S('いっしょに帰ります。', 'Saya pulang bersama dia.', "I'm going home together with them.")

CARD_MASENKA = card('Vませんか',
                    'Untuk mengajak dengan sopan, ganti ます dengan ませんか: 行きませんか, mau pergi? Bentuknya '
                    'seperti kalimat tanya "tidak", tapi artinya ajakan.',
                    'To invite politely, change ます to ませんか: 行きませんか, want to go? It looks like a negative '
                    'question, but it means an invitation.',
                    [ISSHO_EIGA, ISSHO_IKU])

iidesune = word('iidesune', 'いいですね', pos='exp')
ee = word('ee', 'ええ', pos='exp')

EE_IIDESUNE = S('ええ、いいですね。', 'Ya, boleh juga.', 'Yeah, sounds good.')
TAIHEN_NE = S('しごとはたいへんですね。', 'Kerjanya berat, ya.', 'Work is tough, huh.', [NE])
OISHII_NE = S('このラーメンはおいしいですね。', 'Ramen ini enak, ya.', 'This ramen is good, huh.', [KONO, NE])
KYOU_YASUMI_NE = S('今日は休みですね。', 'Hari ini libur, ya.', "Today's a day off, right?", [NE])
EE_SOUDESUNE = S('ええ、そうですね。', 'Iya, betul.', 'Yeah, that\'s right.', [NE])
EE_IKU = S('ええ、いっしょに行きます。', 'Ya, saya ikut bareng.', "Sure, I'll come with you.")

CARD_NE = card('〜ね',
               'ね di akhir kalimat mengajak lawan bicara setuju, seperti "ya" atau "kan": いいですね, boleh juga.',
               'ね at the end invites the listener to agree, like "right?": いいですね, sounds good.',
               [EE_IIDESUNE, TAIHEN_NE])

T_INVITE_MOVIE = SC('Ada film baru di bioskop. Kamu mau mengajak Mbak Rina menonton bersama ...',
                    "There's a new movie at the cinema. You want to invite Rina to watch it together ...",
                    ISSHO_EIGA, [EIGA_Q, KINOU_EIGA])
T_ACCEPT = R('Mbak Rina mengajakmu. Kamu mau ikut:', 'Rina invites you. You want to go:',
             DO_MIYAJIMA_Q, EE_IIDESUNE, [IIE_ARUITE, HITORI_IKU])
T_AGREE = R('Rekanmu mengeluh soal kerjaan. Dia bilang:', 'Your coworker is complaining about work. They say:',
            TAIHEN_NE, EE_SOUDESUNE, [OISHII_NE, ISSHO_IKU])

lesson(
    lambda: sesi(new=[issho], card=CARD_MASENKA,
                 sents=[ISSHO_EIGA, ISSHO_GOHAN, ISSHO_IKU, DO_MIYAJIMA_Q, OCHA_NOMANAI, ISSHO_BENKYOU, HAI_IKU,
                        TOMO_IKU, DO_IKU]),
    lambda: sesi(new=[iidesune, ee], card=CARD_NE,
                 sents=[EE_IIDESUNE, TAIHEN_NE, OISHII_NE, KYOU_YASUMI_NE, EE_SOUDESUNE, EE_IKU, ISSHO_GOHAN],
                 tasks=[T_INVITE_MOVIE, T_ACCEPT, T_AGREE]),
)

# ---------- Paw 2: menolak dengan halus ----------
chotto = word('chotto', 'ちょっと', pos='exp')
zannen = word('zannen', 'ざんねん', meaning='sayang sekali', english="that's too bad", pos='exp')

DO_CHOTTO = S('土曜日はちょっと…。', 'Hari Sabtu agak susah...', "Saturday doesn't really work...")
ZANNEN_DESUGA = S('ざんねんですが、土曜日はアルバイトです。', 'Sayang sekali, hari Sabtu saya kerja paruh waktu.',
                  "Sorry, I have my part-time job on Saturday.", [GA_DEMO])
IKITAI_GA = S('いいですね。でも、あしたはちょっと…。', 'Boleh juga. Tapi besok agak susah...',
              "Sounds good. But tomorrow doesn't really work...")
SUMIMASEN_GA = S('すみませんが、今日はしごとです。', 'Maaf, hari ini saya kerja.', "Sorry, I have work today.", [GA_DEMO])
ZANNEN_NE = S('ざんねんですね。', 'Sayang sekali, ya.', "That's too bad.", [NE])
NICHI_GA = S('土曜日はアルバイトですが、日曜日は休みです。', 'Hari Sabtu saya kerja paruh waktu, tapi hari Minggu libur.',
             'I work on Saturday, but Sunday is my day off.', [GA_DEMO])
KYOU_CHOTTO = S('今日はちょっと…。', 'Hari ini agak susah...', "Today doesn't really work...")
ASHITA_GA = S('すみませんが、あしたはちょっと…。', 'Maaf, besok agak susah...', "Sorry, tomorrow doesn't really work...",
              [GA_DEMO])

CARD_GA_DEMO = card('〜が、〜',
                    'が di tengah kalimat artinya "tapi": すみませんが、... Untuk menolak dengan halus, orang Jepang '
                    'sering tidak menyelesaikan kalimat: 土曜日はちょっと….',
                    'が in the middle of a sentence means "but": すみませんが、... To turn something down politely, '
                    'people often leave the sentence unfinished: 土曜日はちょっと….',
                    [ZANNEN_DESUGA, SUMIMASEN_GA])

jikan = word('jikan', '時間', 'じかん', 'waktu', 'time', '⏳')
aru = verb('arimasu', 'ある', 'ある', 'u', 'ada, punya (benda)', 'have, there is (things)')

JIKAN_ARU = S('時間がありますか。', 'Apakah kamu punya waktu?', 'Do you have time?', [GA_ARU])
JIKAN_NAI = S('すみません、時間がありません。', 'Maaf, saya tidak punya waktu.', "Sorry, I don't have time.", [GA_ARU])
DO_JIKAN = S('土曜日は時間がありますか。', 'Apakah hari Sabtu kamu punya waktu?', 'Do you have time on Saturday?', [GA_ARU])
HAI_ARU = S('はい、あります。', 'Ya, ada.', 'Yes, I do.', [GA_ARU],
            context=('Jawaban untuk "Apakah kamu punya waktu?"', 'Answer to "Do you have time?"'))
NICHI_JIKAN = S('日曜日は時間があります。', 'Hari Minggu saya punya waktu.', 'I have time on Sunday.', [GA_ARU])
KYOU_JIKAN_NAI = S('今日は時間がありませんが、あしたはあります。', 'Hari ini saya tidak punya waktu, tapi besok ada.',
                   "I don't have time today, but I do tomorrow.", [GA_ARU, GA_DEMO])

CARD_GA_ARU = card('Nがあります',
                   'Punya waktu: 時間があります. Tidak punya: 時間がありません. Benda yang dimiliki ditandai が.',
                   "Have time: 時間があります. Don't have time: 時間がありません. What you have is marked with が.",
                   [JIKAN_ARU, JIKAN_NAI])

T_DECLINE = R('Temanmu mengajak. Hari Sabtu kamu kerja paruh waktu:', 'Your friend invites you. You have your part-time job on Saturday:',
              DO_MIYAJIMA_Q, ZANNEN_DESUGA, [EE_IIDESUNE, HAI_IKU])
T_SUNDAY_OK = SC('Kamu menolak ajakan hari Sabtu, tapi mau bilang bahwa hari Minggu kamu punya waktu ...',
                 "You turned down Saturday, but you want to say you have time on Sunday ...",
                 NICHI_JIKAN, [JIKAN_NAI, DO_JIKAN])
T_BUSY = R('Rekanmu bertanya. Kamu sibuk sekali hari ini:', "Your coworker asks. You're swamped today:",
           JIKAN_ARU, JIKAN_NAI, [HAI_ARU, NICHI_JIKAN])

lesson(
    lambda: sesi(new=[chotto, zannen], card=CARD_GA_DEMO,
                 sents=[DO_CHOTTO, ZANNEN_DESUGA, IKITAI_GA, SUMIMASEN_GA, ZANNEN_NE, NICHI_GA, KYOU_CHOTTO, ASHITA_GA]),
    lambda: sesi(new=[jikan, aru], card=CARD_GA_ARU,
                 sents=[JIKAN_ARU, JIKAN_NAI, DO_JIKAN, HAI_ARU, NICHI_JIKAN, KYOU_JIKAN_NAI, DO_CHOTTO],
                 tasks=[T_DECLINE, T_SUNDAY_OK, T_BUSY]),
)

# ---------- Paw 3: waktu dan tempat ----------
au = verb('aimasu', '会う', 'あう', 'u', emoji=False)
renraku = verb('renrakushimasu', 'れんらくする', 'れんらくする', 'suru', 'menghubungi', 'contact', '📲')

EKI_AU = S('駅で会いましょう。', 'Ayo ketemu di stasiun.', "Let's meet at the station.", [MASHOU])
ROKUJI_AU = S('六時に会いましょう。', 'Ayo ketemu jam enam.', "Let's meet at six.", [MASHOU])
TABEMASHOU = S('いっしょに食べましょう。', 'Ayo makan bareng.', "Let's eat together.", [MASHOU])
KAERIMASHOU = S('五時です。帰りましょう。', 'Jam lima. Ayo pulang.', "It's five. Let's go home.", [MASHOU])
KOUEN_AU = S('こうえんで会いましょう。', 'Ayo ketemu di taman.', "Let's meet at the park.", [MASHOU])
KINOU_AU = S('きのうともだちに会いました。', 'Kemarin saya ketemu teman.', 'I met a friend yesterday.')
RENRAKU = S('あとでれんらくします。', 'Nanti saya hubungi.', "I'll get in touch later.")
RENRAKU_Q = S('何時にれんらくしましょうか。', 'Saya hubungi jam berapa?', 'What time should I contact you?', [MASHOUKA])
RENRAKU_KUDASAI_MASHOU = S('土曜日にれんらくしましょう。', 'Ayo saling kabar hari Sabtu.', "Let's get in touch on Saturday.", [MASHOU])


DOKO_AU = S('どこで会いましょうか。', 'Kita ketemu di mana?', 'Where shall we meet?', [MASHOUKA])
NANJI_AU = S('何時に会いましょうか。', 'Kita ketemu jam berapa?', 'What time shall we meet?', [MASHOUKA])
NANDE_IKIMASHOUKA = S('何で行きましょうか。', 'Kita pergi naik apa?', 'How shall we get there?', [MASHOUKA])
NANI_TABEMASHOUKA = S('何を食べましょうか。', 'Kita makan apa?', 'What shall we eat?', [MASHOUKA])
EKI_MAE_AU = S('じゃ、十時に駅で会いましょう。', 'Oke, ayo ketemu jam sepuluh di stasiun.',
               "OK, let's meet at the station at ten.", [MASHOU])
BASU_IKIMASHOU = S('バスで行きましょう。', 'Ayo pergi naik bus.', "Let's take the bus.", [MASHOU])
RAAMEN_TABEMASHOU = S('ラーメンを食べましょう。', 'Ayo makan ramen.', "Let's have ramen.")

CARD_MASHOUKA = card('Vましょうか',
                     'Untuk menentukan bersama: ましょうか. どこで会いましょうか, kita ketemu di mana?',
                     'To decide together, use ましょうか. どこで会いましょうか, where shall we meet?',
                     [DOKO_AU, NANJI_AU])

korekara = word('korekara', 'これから', meaning='sebentar lagi, mulai sekarang', english='from now on, about to',
                pos='adv')
KOREKARA_IKU = S('これから行きましょうか。', 'Bagaimana kalau kita berangkat sekarang?', 'Shall we head out now?', [MASHOUKA])
KOREKARA_TABERU = S('これからひるごはんを食べます。', 'Sebentar lagi saya makan siang.', "I'm about to have lunch.")
KOREKARA_DOKO = S('これからどこへ行きますか。', 'Kamu mau ke mana sekarang?', 'Where are you headed now?')

T_WHERE_MEET = SC('Mbak Rina setuju ikut. Sekarang kamu mau menentukan tempat ketemu. Kamu bertanya ...',
                  "Rina agreed to come. Now you want to decide where to meet. You ask ...",
                  DOKO_AU, [NANJI_AU, EKI_AU])
T_MEET_STATION = R('Mbak Rina bertanya. Kamu mau ketemu di stasiun:', 'Rina asks. You want to meet at the station:',
                   DOKO_AU, EKI_AU, [KOUEN_AU, IKIMASHOU])
T_MEET_TIME = R('Mbak Rina bertanya. Kamu mau ketemu jam enam:', 'Rina asks. You want to meet at six:',
                NANJI_AU, ROKUJI_AU, [EKI_AU, KAERIMASHOU])

lesson(
    lambda: sesi(new=[au, renraku],
                 sents=[EKI_AU, ROKUJI_AU, IKIMASHOU, TABEMASHOU, KAERIMASHOU, KOUEN_AU, DENSHA_IKIMASHOU, KINOU_AU,
                        RENRAKU, RENRAKU_KUDASAI_MASHOU]),
    lambda: sesi(new=[korekara], card=CARD_MASHOUKA,
                 sents=[DOKO_AU, NANJI_AU, NANDE_IKIMASHOUKA, NANI_TABEMASHOUKA, EKI_MAE_AU, BASU_IKIMASHOU,
                        RAAMEN_TABEMASHOU, KOREKARA_IKU, KOREKARA_TABERU, KOREKARA_DOKO],
                 tasks=[T_WHERE_MEET, T_MEET_STATION, T_MEET_TIME]),
)

# ---------- Paw 4: praktik, nonton kembang api ----------
hanabi = word('hanabi', 'はなび', meaning='kembang api', english='fireworks', emoji='🎆')
kanji_form('hanabi', '花火')
omatsuri = word('omatsuri', 'おまつり', meaning='festival', english='festival', emoji='🏮')

P_HANABI_Q = S('土曜日に花火を見ませんか。', 'Hari Sabtu mau nonton kembang api?', 'Want to watch the fireworks on Saturday?',
               [MASENKA])
P_HANABI_YO = S('みやじまで花火がありますよ。', 'Ada kembang api di Miyajima, lho.', "There are fireworks at Miyajima, you know.",
                [YO])
P_HANABI_NANJI = S('花火は何時からですか。', 'Kembang apinya mulai jam berapa?', 'What time do the fireworks start?')
P_SHICHIJI_YO = S('七時半からですよ。', 'Mulai jam setengah delapan, lho.', 'They start at seven thirty.', [YO])
P_MATSURI_Q = S('おまつりへ行きませんか。', 'Mau ke festival?', 'Want to go to the festival?', [MASENKA])
P_MATSURI_YO = S('今日はおまつりですよ。', 'Hari ini ada festival, lho.', "There's a festival today, you know.", [YO])


P_INVITE = SC('Kamu dengar ada kembang api di Miyajima hari Sabtu. Kamu mengajak Pak Tanaka ...',
              "You heard there are fireworks at Miyajima on Saturday. You invite Mr. Tanaka ...",
              P_HANABI_Q, [P_HANABI_NANJI, ISSHO_BENKYOU])
P_TELL_TIME = R('Pak Tanaka tertarik dan bertanya. Kembang apinya mulai jam 7.30:',
                "Mr. Tanaka is interested and asks. The fireworks start at 7:30:",
                P_HANABI_NANJI, P_SHICHIJI_YO, [P_FUNE_YO, ROKUJI_AU])
P_FESTIVAL = R('Mbak Rina mengajak ke festival, tapi kamu harus kerja:', 'Rina invites you to the festival, but you have to work:',
               P_MATSURI_Q, SUMIMASEN_GA, [EE_IIDESUNE, NANJI_AU])
P_TELL_FEST = SC('Teman sekamarmu belum tahu ada festival hari ini. Kamu memberi tahu dia ...',
                 "Your roommate doesn't know there's a festival today. You tell them ...",
                 P_MATSURI_YO, [P_MATSURI_Q, ZANNEN_NE])

lesson(
    lambda: sesi(new=[hanabi],
                 sents=[P_HANABI_Q, P_HANABI_YO, P_HANABI_NANJI, P_SHICHIJI_YO, P_FUNE_YO, NANJI_AU],
                 tasks=[P_INVITE, P_TELL_TIME, T_INVITE_MOVIE, T_DECLINE, T_WHERE_MEET, T_AGREE]),
    lambda: sesi(new=[omatsuri],
                 sents=[P_MATSURI_Q, P_MATSURI_YO, ZANNEN_DESUGA, EE_IIDESUNE, EKI_MAE_AU, NICHI_JIKAN],
                 tasks=[P_FESTIVAL, P_TELL_FEST, T_ACCEPT, T_SUNDAY_OK, T_MEET_STATION, T_MEET_TIME]),
)
end_unit()

stage_exam(4)
checkpoint(4)
