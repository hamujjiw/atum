# Tahap 5: Unit 9 (bab 13 dan 14, ingin dan bentuk te) dan Unit 10 (bab 15 dan 16, boleh, keadaan, menyambung).
from core import *
from t1 import KA, WD, JA, NO, SAN, KONO, DOKO
from t2 import (JINI, MASEN, MASHITA, MASENDESHITA, NE, YO, WO, DE_BASHO, E, DESHITA, KARAMADE, WO_SHIMASU,
                MASENKA, MASHOU, MASHOUKA, NANIMO, TO_WITH)
from t3 import I_DESU, KUNAI, NA_DESU, GA_SUKI, GA_ARU, KARA, TOTEMO, DOU, I_NOUN, NA_NOUN
from t4 import NI_GA, WA_NI, POS

stage(7, 'Ingin dan Minta Tolong', 'Wishes and Requests',
      'Bilang ingin, minta tolong, bertanya boleh, dan menceritakan urutan kegiatan.',
      'Say what you want, ask for help, ask permission, and describe a sequence of actions.', 'penjelajah')

# =====================================================================================================
unit('u9', 7, 'Ingin dan Tolong', 'Wants and Favors',
     'Bilang ingin apa, minta tolong dengan sopan, dan cerita yang sedang terjadi',
     'Say what you want, ask for favors politely, and talk about what is happening now', [
         ('Ingin punya', 'I want one', 'pola'),
         ('Pergi untuk apa?', 'Going there to do what?', 'pola'),
         ('Tolong, ya', 'Please', 'pola'),
         ('Sedang apa?', 'What are you doing?', 'cerita'),
     ])

collect_existing('vocab:shinbun')

HOSHII = pattern('hoshii', 'Nがほしいです', 'ingin punya N', 'want N', 'カメラがほしいです')
TAI = pattern('tai', 'Vたいです', 'ingin V', 'want to V', 'ラーメンがたべたいです')
NI_IKU = pattern('ni-ikimasu', 'N(tempat)へVにいきます', 'pergi ke tempat untuk V', 'go somewhere to V',
                 'デパートへかいものにいきます')
NANIKA = pattern('nanika', '何か・どこか', 'sesuatu, suatu tempat', 'something, somewhere', 'どこかいきますか')
TE_KUDASAI = pattern('te-kudasai', 'Vてください', 'tolong V', 'please V', 'ちょっとまってください')
TE_IMASU = pattern('te-imasu', 'Vています', 'sedang V', 'be V-ing', 'あめがふっています')
spare('ください', TE_KUDASAI)
spare('います', TE_IMASU)
gloss('に', 'に', 'di, ke, pada; untuk (tujuan)', 'at, to, on; in order to')

# ---------- Pelajaran 1: ingin punya ----------
hoshii = adj_i('hoshii', 'ほしい', meaning='ingin (punya)', english='want (to have)', emoji='🤩')
kamera = word('kamera', 'カメラ', meaning='kamera', english='camera', emoji='📷')
jitensha = word('jitensha', 'じてんしゃ')
sushi = word('sushi', 'すし')
umi = word('umi', 'うみ', meaning='laut, pantai', english='sea, beach', emoji='🌊')
kaimono = word('kaimono', 'かいもの', emoji='🛍️')
kanji_form('kaimono', '買いもの')
depaato = word('depaato', 'デパート')
oyogu = verb('oyogimasu', 'およぐ', 'およぐ', 'u', 'berenang', 'swim', '🏊')

KAMERA_HOSHII = S('カメラがほしいです。', 'Saya ingin kamera.', 'I want a camera.', [HOSHII])
NANI_HOSHII = S('何がほしいですか。', 'Anda ingin apa?', 'What do you want?', [HOSHII, KA])
JITENSHA_HOSHII = S('新しいじてんしゃがほしいです。', 'Saya ingin sepeda baru.', 'I want a new bike.', [HOSHII, I_NOUN])
KURUMA_HOSHIKUNAI = S('くるまはほしくないです。', 'Saya tidak ingin mobil.', "I don't want a car.", [HOSHII, KUNAI])
KAMERA_Q = S('カメラがほしいですか。', 'Apakah Anda ingin kamera?', 'Do you want a camera?', [HOSHII, KA])
RAAMEN_TAI = S('ラーメンが食べたいです。', 'Saya ingin makan ramen.', 'I want to eat ramen.', [TAI])
NANI_TABETAI = S('何が食べたいですか。', 'Anda ingin makan apa?', 'What do you want to eat?', [TAI, KA])
SUSHI_TAI = S('すしが食べたいです。', 'Saya ingin makan sushi.', 'I want to eat sushi.', [TAI])
UMI_IKITAI = S('うみへ行きたいです。', 'Saya ingin pergi ke pantai.', 'I want to go to the beach.', [TAI, E])
NANIMO_SHITAKUNAI = S('きょうは何もしたくないです。', 'Hari ini saya tidak ingin melakukan apa-apa.',
                      "I don't want to do anything today.", [TAI, NANIMO])
NOMITAI_Q = S('何が飲みたいですか。', 'Anda ingin minum apa?', 'What do you want to drink?', [TAI, KA])
DEPAATO_KAIMONO = S('デパートへかいものに行きます。', 'Saya pergi ke mal untuk belanja.', "I'm going shopping at the department store.",
                    [NI_IKU])
UMI_OYOGI = S('うみへおよぎに行きます。', 'Saya pergi ke pantai untuk berenang.', "I'm going to the beach to swim.", [NI_IKU])
SUUPAA_KAI = S('スーパーへ何を買いに行きますか。', 'Anda pergi ke supermarket untuk membeli apa?',
               'What are you going to the supermarket to buy?', [NI_IKU, KA])
MIZU_KAI = S('みずを買いに行きます。', 'Saya pergi untuk membeli air.', "I'm going to buy water.", [NI_IKU])
OYOGITAI = S('およぎたいです。', 'Saya ingin berenang.', 'I want to swim.', [TAI])

CARD_HOSHII = card('Nがほしいです',
                   'ほしい artinya ingin punya. Bendanya ditandai が: カメラがほしいです saya ingin kamera.',
                   'ほしい means want to have. The thing takes が: カメラがほしいです means I want a camera.',
                   [KAMERA_HOSHII, NANI_HOSHII])
CARD_TAI = card('Vたいです',
                'Untuk ingin melakukan sesuatu, ganti ます dengan たい: 食べます jadi 食べたいです. Negatifnya たくないです.',
                'To want to do something, swap ます for たい: 食べます becomes 食べたいです. The negative is たくないです.',
                [RAAMEN_TAI, NANIMO_SHITAKUNAI])
CARD_NI_IKU = card('N(tempat)へVにいきます',
                   'Tujuan pergi ditulis dengan bentuk ます tanpa ます + に: 買いに行きます pergi untuk membeli.',
                   'The purpose of going is the ます stem + に: 買いに行きます means go to buy.',
                   [DEPAATO_KAIMONO, UMI_OYOGI])

lesson(
    lambda: sesi(new=[hoshii], card=CARD_HOSHII,
                 sents=[KAMERA_HOSHII, NANI_HOSHII, JITENSHA_HOSHII, KURUMA_HOSHIKUNAI, KAMERA_Q]),
    lambda: sesi(new=[sushi, umi], card=CARD_TAI,
                 sents=[RAAMEN_TAI, NANI_TABETAI, SUSHI_TAI, UMI_IKITAI, NANIMO_SHITAKUNAI, NOMITAI_Q]),
    lambda: sesi(new=[kaimono, depaato, oyogu], card=CARD_NI_IKU,
                 sents=[DEPAATO_KAIMONO, UMI_OYOGI, SUUPAA_KAI, MIZU_KAI, OYOGITAI, UMI_IKITAI],
                 extra=[change(KAMERA_HOSHII, 'neg')]),
)


_r_tabetai = R('Temanmu bertanya. Kamu ingin makan ramen:', 'Your friend asks. You want ramen:', NANI_TABETAI, RAAMEN_TAI, [KAMERA_HOSHII, OYOGITAI])


# ---------- Pelajaran 2: pergi untuk apa? ----------
dokoka = word('dokoka', 'どこか', pos='exp')
nanika = word('nanika', '何か', 'なにか', pos='exp')
sanpo = word('sanpo', 'さんぽ')
shuumatsu = word('shuumatsu', 'しゅうまつ', pos='time')
eigakan = word('eigakan', 'えいがかん')
asobu = verb('asobimasu', 'あそぶ', 'あそぶ', 'u')
natsuyasumi = word('natsuyasumi', 'なつやすみ', meaning='liburan musim panas', english='summer vacation', emoji='🏖️')
yama = word('yama', '山', 'やま', 'gunung', 'mountain', '⛰️')
noboru = verb('noborimasu', 'のぼる', 'のぼる', 'u', 'mendaki, naik', 'climb')

DOKOKA_Q = S('あしたどこか行きますか。', 'Apakah besok Anda pergi ke suatu tempat?', 'Are you going anywhere tomorrow?',
             [NANIKA, KA])
SANPO_IKI = S('はい、こうえんへさんぽに行きます。', 'Ya, saya pergi ke taman untuk jalan-jalan.',
              "Yes, I'm going for a walk in the park.", [NI_IKU])
NANIKA_Q = S('何か食べましたか。', 'Apakah Anda sudah makan sesuatu?', 'Did you eat something?', [NANIKA, MASHITA, KA])
NANIMO_NEG = S('いいえ、何も食べませんでした。', 'Tidak, saya tidak makan apa-apa.', "No, I didn't eat anything.",
               [NANIMO, MASENDESHITA])
NANIKA_NOMITAI = S('何か飲みたいです。', 'Saya ingin minum sesuatu.', 'I want something to drink.', [NANIKA, TAI])
SHUUMATSU_EIGA = S('しゅうまつにえいがかんへえいがを見に行きます。', 'Akhir pekan saya pergi ke bioskop untuk menonton film.',
                   "This weekend I'm going to the movie theater to see a movie.", [NI_IKU, JINI])
TOMO_ASOBI = S('ともだちとあそびに行きます。', 'Saya pergi main dengan teman.', "I'm going out to hang out with friends.",
               [NI_IKU, TO_WITH])
SHUUMATSU_TAI_Q = S('しゅうまつは何をしたいですか。', 'Akhir pekan Anda ingin melakukan apa?',
                    'What do you want to do this weekend?', [TAI, KA])
ASOBITAI = S('ともだちとあそびたいです。', 'Saya ingin main dengan teman.', 'I want to hang out with friends.',
             [TAI, TO_WITH])
NATSU_YAMA = S('なつやすみに山へのぼりに行きます。', 'Liburan musim panas saya pergi mendaki gunung.',
               "During summer vacation I'm going to climb a mountain.", [NI_IKU, JINI])
NATSU_DOKOKA_Q = S('なつやすみにどこか行きましたか。', 'Apakah liburan musim panas Anda pergi ke suatu tempat?',
                   'Did you go anywhere over summer vacation?', [NANIKA, MASHITA, KA])
UMI_IKIMASHITA = S('はい、うみへ行きました。', 'Ya, saya pergi ke pantai.', 'Yes, I went to the beach.', [E, MASHITA])
TOMO_AITAI = S('ともだちに会いたいです。', 'Saya ingin bertemu teman.', 'I want to see my friends.', [TAI])
YAMA_NOBORITAI = S('山にのぼりたいです。', 'Saya ingin mendaki gunung.', 'I want to climb a mountain.', [TAI])

CARD_NANIKA = card('何か・どこか',
                   '何か artinya sesuatu, どこか artinya ke suatu tempat. Untuk "tidak ... apa pun" tetap pakai 何も dengan bentuk ません.',
                   '何か means something and どこか means somewhere. For "not ... anything" use 何も with a ません verb.',
                   [DOKOKA_Q, NANIKA_Q])

lesson(
    lambda: sesi(new=[dokoka, nanika, sanpo], card=CARD_NANIKA,
                 sents=[DOKOKA_Q, SANPO_IKI, NANIKA_Q, NANIMO_NEG, NANIKA_NOMITAI]),
    lambda: sesi(new=[shuumatsu, eigakan, asobu],
                 sents=[SHUUMATSU_EIGA, TOMO_ASOBI, SHUUMATSU_TAI_Q, ASOBITAI, TOMO_AITAI, DEPAATO_KAIMONO, DOKOKA_Q]),
    lambda: sesi(new=[natsuyasumi, yama, noboru],
                 sents=[NATSU_YAMA, NATSU_DOKOKA_Q, UMI_IKIMASHITA, YAMA_NOBORITAI, UMI_OYOGI, SANPO_IKI],
                 extra=[change(UMI_IKIMASHITA, 'neg')]),
)


_r_dokoka = R('Temanmu bertanya. Besok kamu mau jalan-jalan ke taman:', "Your friend asks. Tomorrow you're going for a walk in the park:", DOKOKA_Q, SANPO_IKI, [NANIMO_NEG, UMI_IKIMASHITA])


# ---------- Pelajaran 3: tolong, ya ----------
matsu = verb('machimasu', 'まつ', 'まつ', 'u', 'menunggu', 'wait')
miseru = verb('misemasu', 'みせる', 'みせる', 'ru', 'memperlihatkan', 'show')
kanji_form('misemasu', '見せます')
yukkuri = word('yukkuri', 'ゆっくり', meaning='pelan-pelan', english='slowly', pos='adv', emoji='🐢')
hanasu = verb('hanashimasu', '話す', 'はなす', 'u')
mouichido = word('mouichido', 'もういちど', meaning='sekali lagi', english='once more', pos='adv')
iu = verb('iimasu', '言う', 'いう', 'u')
mado = word('mado', 'まど', meaning='jendela', english='window', emoji='🪟')
akeru = verb('akemasu', 'あける', 'あける', 'ru', 'membuka', 'open')

CHOTTO_MATTE = S('ちょっとまってください。', 'Tolong tunggu sebentar.', 'Please wait a moment.', [TE_KUDASAI])
SHASHIN_MISETE = S('すみませんが、しゃしんをみせてください。', 'Maaf, tolong perlihatkan fotonya.', 'Excuse me, please show me the photo.',
                   [TE_KUDASAI])
NAMAE_KAITE = S('ここになまえを書いてください。', 'Tolong tulis nama di sini.', 'Please write your name here.', [TE_KUDASAI])
EKI_MATTE = S('駅でまってください。', 'Tolong tunggu di stasiun.', 'Please wait at the station.', [TE_KUDASAI, DE_BASHO])
ONEGAI = S('おねがいします。', 'Tolong, ya.', 'Please.')
KORE_MISETE = S('これをみせてください。', 'Tolong perlihatkan ini.', 'Please show me this.', [TE_KUDASAI])
YUKKURI_HANASHITE = S('ゆっくり話してください。', 'Tolong bicara pelan-pelan.', 'Please speak slowly.', [TE_KUDASAI])
MOUICHIDO = S('もういちど話してください。', 'Tolong katakan sekali lagi.', 'Please say it once more.', [TE_KUDASAI])
NIHONGO_HANASHITE = S('にほんごで話してください。', 'Tolong bicara dalam bahasa Jepang.', 'Please speak in Japanese.',
                      [TE_KUDASAI])
NAMAE_OSHIETE = S('なまえをおしえてください。', 'Tolong beri tahu nama Anda.', 'Please tell me your name.', [TE_KUDASAI])
MADO_AKETE = S('まどをあけてください。', 'Tolong buka jendelanya.', 'Please open the window.', [TE_KUDASAI])
MOUICHIDO_ITTE = S('すみませんが、もういちど言ってください。', 'Maaf, tolong katakan sekali lagi.', 'Excuse me, please say that again.',
                   [TE_KUDASAI])
MADO_AKEMASU = S('まどをあけます。', 'Saya membuka jendela.', 'I open the window.', [WO])
KAU_MIZU = S('みずを買います。', 'Saya membeli air.', "I'm buying water.", [WO])
NIHONGO_NAN_ITTE = S('にほんごで何と言いますか。', 'Bahasa Jepangnya bilang apa?', 'How do you say it in Japanese?', [KA])
gloss('と', 'と', 'dan, dengan; (kutipan)', 'and, with; (quote)')

CARD_TE = card('Vてください',
               'Bentuk て dipakai untuk minta tolong: まちます → まって, 書きます → 書いて, 食べます → 食べて. Tambahkan ください.',
               'The て form is for asking favors: まちます → まって, 書きます → 書いて, 食べます → 食べて. Then add ください.',
               [CHOTTO_MATTE, NAMAE_KAITE])

lesson(
    lambda: sesi(new=[matsu, miseru], card=CARD_TE,
                 sents=[CHOTTO_MATTE, SHASHIN_MISETE, NAMAE_KAITE, EKI_MATTE, ONEGAI, KORE_MISETE]),
    lambda: sesi(new=[hanasu],
                 sents=[YUKKURI_HANASHITE, MOUICHIDO, NIHONGO_HANASHITE, NAMAE_OSHIETE, CHOTTO_MATTE, KORE_MISETE],
                 extra=[change_to(KAU_MIZU, 'please', 'みずを買ってください。', ['みずを買いました。', 'みずを買いたいです。'],
                                  [TE_KUDASAI])]),
    lambda: sesi(new=[iu, mado, akeru],
                 sents=[MADO_AKETE, MOUICHIDO_ITTE, NIHONGO_NAN_ITTE, YUKKURI_HANASHITE, NAMAE_KAITE, EKI_MATTE],
                 extra=[change_to(MADO_AKEMASU, 'please', 'まどをあけてください。', ['まどをあけました。', 'まどをあけたいです。'],
                                  [TE_KUDASAI])]),
)


_s_yukkuri = SC('Orang Jepang bicara terlalu cepat. Kamu minta dia bicara pelan.', 'A Japanese person is talking too fast. You ask them to slow down.', YUKKURI_HANASHITE, [MOUICHIDO, CHOTTO_MATTE])


_s_matte = SC('Temanmu mau pergi, padahal kamu belum siap.', "Your friend is about to leave, but you're not ready.", CHOTTO_MATTE, [EKI_MATTE, ONEGAI])


# ---------- Pelajaran 4: sedang apa? ----------
furu = verb('furimasu', 'ふる', 'ふる', 'u', 'turun (hujan, salju)', 'fall (rain, snow)', '🌧️')
yomu = verb('yomimasu', '読む', 'よむ', 'u', emoji='📖')
shinbun = word('shinbun', 'しんぶん')
kanji_form('shinbun', '新聞')
tetsudau = verb('tetsudaimasu', 'てつだう', 'てつだう', 'u', 'membantu', 'help', '🤝')
motsu = verb('mochimasu', 'もつ', 'もつ', 'u', 'membawa, memegang', 'carry, hold')

AME_FUTTE = S('今、雨がふっています。', 'Sekarang sedang hujan.', "It's raining now.", [TE_IMASU])
RINA_YONDE = S('リナさんは今ほんを読んでいます。', 'Mbak Rina sedang membaca buku.', 'Rina is reading a book now.',
               [SAN, TE_IMASU])
NANI_SHITE = S('何をしていますか。', 'Anda sedang apa?', 'What are you doing?', [TE_IMASU, KA])
TEREBI_MITE = S('テレビを見ています。', 'Saya sedang menonton TV.', "I'm watching TV.", [TE_IMASU, WO])
SHINBUN_YONDE = S('父はしんぶんを読んでいます。', 'Ayah sedang membaca koran.', 'My dad is reading the newspaper.',
                  [TE_IMASU, WO])
TANAKA_NANI_Q = S('たなかさんは何をしていますか。', 'Pak Tanaka sedang apa?', 'What is Mr. Tanaka doing?', [SAN, TE_IMASU, KA])
MEERU_KAITE = S('メールを書いています。', 'Dia sedang menulis surel.', "He's writing an email.", [TE_IMASU, WO])
TETSUDAIMASHOUKA = S('てつだいましょうか。', 'Mau saya bantu?', 'Shall I help?', [MASHOUKA])
NIMOTSU_MOCHI = S('にもつをもちましょうか。', 'Boleh saya bawakan barangnya?', 'Shall I carry your bag?', [MASHOUKA, WO])
EE_ONEGAI = S('ええ、おねがいします。', 'Iya, tolong.', 'Yes, please.')
AME_YANDA = S('雨がふっていますから、うちでテレビを見ます。', 'Karena sedang hujan, saya menonton TV di rumah.',
              "It's raining, so I'll watch TV at home.", [TE_IMASU, KARA])
TETSUDATTE = S('ちょっとてつだってください。', 'Tolong bantu sebentar.', 'Please give me a hand.', [TE_KUDASAI])

CARD_TE_IMASU = card('Vています',
                     'Bentuk て + います artinya sedang melakukan sesuatu: 読んでいます sedang membaca.',
                     'The て form + います means doing something right now: 読んでいます is reading.',
                     [AME_FUTTE, RINA_YONDE])


_r_nani = R('Temanmu menelepon dan bertanya. Kamu sedang menonton TV:', "Your friend calls and asks. You're watching TV:", NANI_SHITE, TEREBI_MITE, [SHINBUN_YONDE, TETSUDAIMASHOUKA])


_r_mochi = R('Barangmu berat. Temanmu menawarkan bantuan:', 'Your bag is heavy. Your friend offers to help:', NIMOTSU_MOCHI, EE_ONEGAI, [NANI_SHITE, MOUICHIDO])


lesson(
    lambda: sesi(new=[furu, yomu, shinbun], card=CARD_TE_IMASU,
                 sents=[AME_FUTTE, RINA_YONDE, NANI_SHITE, TEREBI_MITE, SHINBUN_YONDE, TANAKA_NANI_Q]),
    lambda: sesi(new=[tetsudau, motsu],
                 sents=[TETSUDAIMASHOUKA, NIMOTSU_MOCHI, EE_ONEGAI, TETSUDATTE, MEERU_KAITE, AME_YANDA]),
    lambda: sesi(sents=[AME_YANDA, MEERU_KAITE, TANAKA_NANI_Q, MOUICHIDO_ITTE, RAAMEN_TAI, DEPAATO_KAIMONO,
                        NATSU_YAMA]),
)

# ---------- Tugas tambahan unit ini ----------
T_WANT_CAMERA = SC('Temanmu bertanya kamu ingin apa untuk ulang tahun. Kamera. Kamu bilang ...', 'Your friend asks what you want for your birthday. A camera. You say ...',
                   KAMERA_HOSHII, [JITENSHA_HOSHII, KURUMA_HOSHIKUNAI])
T_WANT_BIKE = SC('Kamu mau minta sepeda baru ke orang tuamu. Kamu bilang ...', 'You want to ask your parents for a new bike. You say ...',
                 JITENSHA_HOSHII, [KAMERA_HOSHII, KURUMA_HOSHIKUNAI])
T_NO_CAR = SC('Temanmu menawarkan mobil. Kamu tidak ingin mobil. Kamu bilang ...', "Your friend offers you a car. You don't want one. You say ...",
              KURUMA_HOSHIKUNAI, [KAMERA_HOSHII, JITENSHA_HOSHII])
T_ASK_WANT = SC('Kamu mau tahu temanmu ingin apa. Kamu bertanya ...', 'You want to know what your friend wants. You ask ...',
                NANI_HOSHII, [NANI_TABETAI, NOMITAI_Q])
T_CAMERA_YES = R('Temanmu bertanya. Kamu memang ingin kamera:', 'Your friend asks. You do want a camera:', KAMERA_Q,
                 KAMERA_HOSHII, [KURUMA_HOSHIKUNAI, SUSHI_TAI])
T_EAT_RAMEN = SC('Temanmu bertanya kamu ingin makan apa. Ramen. Kamu bilang ...', 'Your friend asks what you want to eat. Ramen. You say ...',
                 RAAMEN_TAI, [SUSHI_TAI, UMI_IKITAI])
T_EAT_SUSHI = SC('Kamu lewat kedai sushi dan ingin makan. Kamu bilang ...', 'You walk past a sushi place and want to eat. You say ...',
                 SUSHI_TAI, [RAAMEN_TAI, OYOGITAI])
T_WHAT_EAT = SC('Kamu mau tahu temanmu ingin makan apa. Kamu bertanya ...', 'You want to know what your friend wants to eat. You ask ...',
                NANI_TABETAI, [NOMITAI_Q, NANI_HOSHII])
T_WHAT_DRINK = SC('Kamu mau tahu temanmu ingin minum apa. Kamu bertanya ...', 'You want to know what your friend wants to drink. You ask ...',
                  NOMITAI_Q, [NANI_TABETAI, NANI_HOSHII])
T_GO_BEACH = SC('Kamu mengajak keluarga ke pantai. Kamu bilang kamu ingin ke pantai ...', 'You suggest the beach to your family. You say you want to go ...',
                UMI_IKITAI, [OYOGITAI, SUSHI_TAI])
T_NOTHING = SC('Temanmu mengajak keluar, tapi kamu lelah. Kamu bilang ...', "Your friend invites you out but you're tired. You say ...",
               NANIMO_SHITAKUNAI, [UMI_IKITAI, OYOGITAI])
T_SWIM_WANT = SC('Kamu melihat kolam renang dan ingin berenang. Kamu bilang ...', 'You see a swimming pool and want to swim. You say ...',
                 OYOGITAI, [UMI_IKITAI, RAAMEN_TAI])
T_MALL_SHOP = SC('Temanmu bertanya kamu mau ke mana. Kamu mau belanja di mal. Kamu bilang ...', 'Your friend asks where you are heading. Shopping at the mall. You say ...',
                 DEPAATO_KAIMONO, [UMI_OYOGI, MIZU_KAI])
T_BEACH_SWIM = SC('Temanmu bertanya kamu mau apa ke pantai. Berenang. Kamu bilang ...', 'Your friend asks what you will do at the beach. Swim. You say ...',
                  UMI_OYOGI, [DEPAATO_KAIMONO, MIZU_KAI])
T_BUY_WATER = SC('Temanmu bertanya kamu mau ke mana. Beli air. Kamu bilang ...', 'Your friend asks where you are going. To buy water. You say ...',
                 MIZU_KAI, [UMI_OYOGI, DEPAATO_KAIMONO])
T_WHAT_BUY = SC('Kamu mau tahu temanmu ke supermarket untuk beli apa. Kamu bertanya ...', 'You want to know what your friend is buying at the supermarket. You ask ...',
                SUUPAA_KAI, [NANI_HOSHII, NANI_TABETAI])
T_TOMORROW_WHERE = R('Temanmu bertanya. Besok kamu mau jalan-jalan ke taman:', "Your friend asks. Tomorrow you're going for a walk in the park:",
                     DOKOKA_Q, SANPO_IKI, [UMI_IKIMASHITA, NANIMO_NEG])
T_ATE_ANYTHING = R('Temanmu bertanya apakah kamu sudah makan sesuatu. Belum makan apa-apa:', 'Your friend asks if you ate something. Nothing yet:',
                   NANIKA_Q, NANIMO_NEG, [SANPO_IKI, UMI_IKIMASHITA])
T_WANT_SOMETHING = SC('Kamu haus dan mau minum sesuatu. Kamu bilang ...', 'You are thirsty and want something to drink. You say ...',
                      NANIKA_NOMITAI, [NANIMO_SHITAKUNAI, NOMITAI_Q])
T_MOVIE_WEEKEND = SC('Temanmu bertanya rencana akhir pekan. Nonton film di bioskop. Kamu bilang ...', 'Your friend asks about weekend plans. A movie at the cinema. You say ...',
                     SHUUMATSU_EIGA, [TOMO_ASOBI, NATSU_YAMA])
T_HANGOUT = SC('Kamu bilang ke temanmu bahwa kamu mau main dengan teman.', 'You tell your friend you are going out to play with friends.',
               TOMO_ASOBI, [SHUUMATSU_EIGA, SANPO_IKI])
T_WEEKEND_Q = SC('Kamu mau tahu temanmu ingin apa di akhir pekan. Kamu bertanya ...', 'You want to know what your friend wants to do on the weekend. You ask ...',
                 SHUUMATSU_TAI_Q, [DOKOKA_Q, NANI_TABETAI])
T_WANT_PLAY = SC('Kamu bilang kamu ingin main dengan teman ...', 'You say you want to hang out with friends ...',
                 ASOBITAI, [TOMO_AITAI, OYOGITAI])
T_CLIMB = SC('Liburan musim panas nanti kamu mau mendaki gunung. Kamu bilang ...', 'This summer vacation you plan to climb a mountain. You say ...',
             NATSU_YAMA, [TOMO_ASOBI, UMI_OYOGI])
T_SUMMER_WHERE = SC('Kamu mau tahu apakah temanmu pergi ke suatu tempat saat liburan musim panas. Kamu bertanya ...', 'You want to know if your friend went somewhere over summer vacation. You ask ...',
                    NATSU_DOKOKA_Q, [DOKOKA_Q, NANIKA_Q])
T_WENT_BEACH = R('Temanmu bertanya apakah liburan musim panas kamu pergi ke suatu tempat. Ya, ke pantai:', 'Your friend asks if you went somewhere over summer vacation. Yes, to the beach:',
                 NATSU_DOKOKA_Q, UMI_IKIMASHITA, [SANPO_IKI, NANIMO_NEG])
T_WANT_MOUNTAIN = SC('Kamu bilang ke temanmu bahwa kamu ingin mendaki gunung.', 'You tell your friend you want to climb a mountain.',
                     YAMA_NOBORITAI, [TOMO_AITAI, NATSU_YAMA])
T_WANT_SEE_FRIENDS = SC('Kamu kangen dan bilang ingin bertemu teman ...', 'You miss your friends and say you want to see them ...',
                        TOMO_AITAI, [YAMA_NOBORITAI, ASOBITAI])
T_WAIT = SC('Temanmu mau pergi padahal kamu belum siap. Kamu bilang ...', "Your friend is about to leave but you're not ready. You say ...",
            CHOTTO_MATTE, [EKI_MATTE, ONEGAI])
T_WAIT_STATION = SC('Kamu minta temanmu menunggu di stasiun. Kamu bilang ...', 'You ask your friend to wait at the station. You say ...',
                    EKI_MATTE, [CHOTTO_MATTE, NAMAE_KAITE])
T_SHOW_PHOTO = SC('Petugas imigrasi di bandara. Kamu minta dia memperlihatkan foto di paspor. Kamu bilang ...', 'At the airport you ask the officer to show you the photo. You say ...',
                  SHASHIN_MISETE, [KORE_MISETE, NAMAE_OSHIETE])
T_WRITE_NAME = SC('Petugas hotel meminta kamu menulis nama di formulir. Dia bilang ...', 'The hotel clerk asks you to write your name on the form. They say ...',
                  NAMAE_KAITE, [NAMAE_OSHIETE, EKI_MATTE])
T_SLOWLY = SC('Orang Jepang bicara terlalu cepat. Kamu minta dia bicara pelan. Kamu bilang ...', 'Someone speaks Japanese too fast. You ask them to slow down. You say ...',
              YUKKURI_HANASHITE, [MOUICHIDO, NIHONGO_HANASHITE])
T_AGAIN = SC('Kamu tidak mendengar kalimat tadi. Kamu minta sekali lagi. Kamu bilang ...', "You didn't catch that sentence. You ask for it once more. You say ...",
             MOUICHIDO, [YUKKURI_HANASHITE, NIHONGO_HANASHITE])
T_IN_JAPANESE = SC('Kamu minta lawan bicaramu memakai bahasa Jepang. Kamu bilang ...', 'You ask the other person to use Japanese. You say ...',
                   NIHONGO_HANASHITE, [MOUICHIDO, NAMAE_OSHIETE])
T_ASK_NAME = SC('Kamu minta tahu nama seseorang. Kamu bilang ...', "You ask for someone's name. You say ...",
                NAMAE_OSHIETE, [NAMAE_KAITE, KORE_MISETE])
T_OPEN_WINDOW = SC('Di kamar terasa pengap. Kamu minta temanmu membuka jendela. Kamu bilang ...', 'The room is stuffy. You ask your friend to open the window. You say ...',
                   MADO_AKETE, [MADO_AKEMASU, CHOTTO_MATTE])
T_SORRY_AGAIN = SC('Kamu sopan minta pelayan mengulang. Kamu bilang ...', 'You politely ask the server to repeat. You say ...',
                   MOUICHIDO_ITTE, [YUKKURI_HANASHITE, SHASHIN_MISETE])
T_HOW_SAY = SC('Kamu mau tahu bagaimana bilang sesuatu dalam bahasa Jepang. Kamu bertanya ...', 'You want to know how to say something in Japanese. You ask ...',
               NIHONGO_NAN_ITTE, [NAMAE_OSHIETE, MOUICHIDO])
T_RAINING = SC('Temanmu bertanya kenapa kamu di rumah. Sedang hujan. Kamu bilang ...', 'Your friend asks why you are at home. It is raining. You say ...',
               AME_FUTTE, [AME_YANDA, TEREBI_MITE])
T_WATCH_TV = R('Temanmu menelepon dan bertanya kamu sedang apa. Menonton TV:', "Your friend calls and asks what you're doing. Watching TV:",
               NANI_SHITE, TEREBI_MITE, [MEERU_KAITE, AME_FUTTE])
T_WHAT_TANAKA = SC('Kamu mau tahu Pak Tanaka sedang apa. Kamu bertanya ...', 'You want to know what Mr. Tanaka is doing. You ask ...',
                   TANAKA_NANI_Q, [NANI_SHITE, SUUPAA_KAI])
T_RINA_READ = SC('Temanmu bertanya Mbak Rina sedang apa. Dia sedang membaca buku. Kamu bilang ...', 'Your friend asks what Rina is doing. Reading a book. You say ...',
                 RINA_YONDE, [MEERU_KAITE, TEREBI_MITE])
T_DAD_PAPER = SC('Temanmu bertanya ayahmu sedang apa. Membaca koran. Kamu bilang ...', 'Your friend asks what your dad is doing. Reading the paper. You say ...',
                 SHINBUN_YONDE, [RINA_YONDE, TEREBI_MITE])
T_HELP_OFFER = SC('Temanmu membawa barang berat. Kamu menawarkan bantuan. Kamu bilang ...', 'Your friend carries heavy things. You offer to help. You say ...',
                  TETSUDAIMASHOUKA, [TETSUDATTE, NIMOTSU_MOCHI])
T_CARRY_OFFER = SC('Kamu menawarkan membawakan tas temanmu. Kamu bilang ...', "You offer to carry your friend's bag. You say ...",
                   NIMOTSU_MOCHI, [TETSUDAIMASHOUKA, EE_ONEGAI])
T_ACCEPT_HELP = SC('Temanmu menawarkan bantuan dan kamu menerimanya. Kamu bilang ...', 'Your friend offers help and you accept. You say ...',
                   EE_ONEGAI, [TETSUDAIMASHOUKA, CHOTTO_MATTE])
T_ASK_HELP = SC('Kamu butuh bantuan sebentar dari temanmu. Kamu bilang ...', 'You need a hand from your friend for a moment. You say ...',
                TETSUDATTE, [TETSUDAIMASHOUKA, EE_ONEGAI])

end_unit()

# =====================================================================================================
unit('u10', 7, 'Boleh dan Cara', 'Permission and How-To',
     'Bertanya boleh atau tidak, menceritakan keadaan, urutan kegiatan, dan cara memakai sesuatu',
     'Ask for permission, describe situations, a sequence of actions, and how to use something', [
         ('Boleh?', 'May I?', 'pola'),
         ('Tinggal di mana?', 'Where do you live?', 'pola'),
         ('Lalu...', 'And then...', 'pola'),
         ('Bagaimana caranya?', 'How do I do it?', 'cerita'),
     ])

collect_existing('vocab:denwabangou')

# Bentuk kanji (tugas 19): mulai unit ini kata berikut ditulis dengan kanji, sebelumnya kana.
kanji_form('densha', '電車')

TEMOII = pattern('te-mo-ii', 'Vてもいいですか', 'bolehkah V?', 'may I V?', 'しゃしんをとってもいいですか')
TEWA = pattern('te-wa-ikemasen', 'Vてはいけません', 'tidak boleh V', 'must not V', 'ここではいってはいけません')
TE_STATE = pattern('te-imasu-keadaan', 'Vています (keadaan)', 'keadaan yang berlangsung', 'an ongoing state',
                   'とうきょうにすんでいます')
TE_CHAIN = pattern('te-renzoku', 'V1て、V2て、V3ます', 'V1, lalu V2, lalu V3', 'V1, then V2, then V3',
                   'おきて、シャワーをあびて、がっこうへいきます')
TEKARA = pattern('te-kara', 'V1てから、V2ます', 'setelah V1, V2', 'after V1, V2', 'たべてから、しゅくだいをします')
KUTE = pattern('kute-de', '(い)くて・(な)で', 'sambungan kata sifat (dan)', 'linking adjectives (and)',
               'ひろくて、あかるいです')
NWAGA = pattern('n-wa-n-ga', 'N1はN2が(sifat)です', 'N2 milik N1 itu ~', "N1's N2 is ~", 'キムさんはせがたかいです')
DOUYATTE = pattern('douyatte', 'どうやってVますか', 'bagaimana cara V?', 'how do you V?', 'どうやってつかいますか')
gloss('も', 'も', 'juga; (walaupun)', 'also, too; (even)')
gloss('いけません', 'いけません', 'tidak boleh', 'must not')
gloss('いいです', 'いいです', 'boleh, baik', "it's fine")
spare('いけません', TEWA)
spare('から', TEKARA)

# ---------- Pelajaran 1: boleh? ----------
toru = verb('torimasu', 'とる', 'とる', 'u', 'mengambil; memotret', 'take; take (a photo)', '📸')
suwaru = verb('suwarimasu', 'すわる', 'すわる', 'u', 'duduk', 'sit', '🪑')
hairu = verb('hairimasu', '入る', 'はいる', 'u', 'masuk', 'enter', '🚪')
tsukau = verb('tsukaimasu', 'つかう', 'つかう', 'u', 'memakai, menggunakan', 'use')
denwasuru = verb('denwashimasu', '電話する', 'でんわする', 'suru')
toshokan = word('toshokan', 'としょかん', meaning='perpustakaan', english='library', emoji='📚')
dame = adj_na('dame', 'だめ', meaning='tidak boleh, jangan', english='not allowed, no good', emoji='🙅')

SHASHIN_TEMOII = S('ここでしゃしんをとってもいいですか。', 'Bolehkah saya memotret di sini?', 'May I take photos here?',
                   [TEMOII, DE_BASHO])
HAI_II_YO = S('はい、いいですよ。', 'Ya, boleh.', 'Sure, go ahead.', [YO])
SUWATTE_Q = S('ここにすわってもいいですか。', 'Bolehkah saya duduk di sini?', 'May I sit here?', [TEMOII])
HEYA_HAITTE_NEG = S('このへやに入ってはいけません。', 'Tidak boleh masuk ke kamar ini.', "You can't go into this room.",
                    [TEWA, KONO])
KOKO_TABE_NEG = S('ここで食べてはいけません。', 'Tidak boleh makan di sini.', "You can't eat here.", [TEWA, DE_BASHO])
HAITTE_Q = S('入ってもいいですか。', 'Bolehkah saya masuk?', 'May I come in?', [TEMOII])
PC_TSUKAU_Q = S('このパソコンをつかってもいいですか。', 'Bolehkah saya memakai komputer ini?', 'May I use this computer?',
                [TEMOII, KONO])
SUMIMASEN_CHOTTO = S('すみません、ちょっと…。', 'Maaf, agak susah.', "Sorry, that's a bit...")
TOSHO_DENWA_NEG = S('としょかんで電話してはいけません。', 'Tidak boleh menelepon di perpustakaan.',
                    "You can't make phone calls in the library.", [TEWA, DE_BASHO])
DENWA_Q = S('電話してもいいですか。', 'Bolehkah saya menelepon?', 'May I make a call?', [TEMOII])
DAME_DESU = S('いいえ、だめです。', 'Tidak, tidak boleh.', "No, you can't.")
TOSHO_HON = S('としょかんでほんを読んでもいいですか。', 'Bolehkah saya membaca buku di perpustakaan?',
              'May I read books in the library?', [TEMOII, DE_BASHO])
TOSHO_SHASHIN_NEG = S('としょかんでしゃしんをとってはいけません。', 'Tidak boleh memotret di perpustakaan.',
                      "You can't take photos in the library.", [TEWA, DE_BASHO])

CARD_TEMOII = card('Vてもいいですか・Vてはいけません',
                   'Bentuk て + もいいですか untuk minta izin. Bentuk て + はいけません artinya tidak boleh.',
                   'て form + もいいですか asks permission. て form + はいけません means you must not.',
                   [SHASHIN_TEMOII, HEYA_HAITTE_NEG])

lesson(
    lambda: sesi(new=[toru, suwaru, hairu], card=CARD_TEMOII,
                 sents=[SHASHIN_TEMOII, HAI_II_YO, SUWATTE_Q, HEYA_HAITTE_NEG, KOKO_TABE_NEG, HAITTE_Q]),
    lambda: sesi(new=[tsukau, denwasuru, toshokan],
                 sents=[PC_TSUKAU_Q, SUMIMASEN_CHOTTO, TOSHO_DENWA_NEG, DENWA_Q, TOSHO_HON, HAI_II_YO]),
    lambda: sesi(new=[dame],
                 sents=[DAME_DESU, TOSHO_SHASHIN_NEG, SUWATTE_Q, KOKO_TABE_NEG, PC_TSUKAU_Q, TOSHO_HON],
                 extra=[change_to(SUWATTE_Q, 'other', 'ここにすわってはいけません。',
                                  ['ここにすわりました。', 'ここにすわりたいです。'], [TEWA])]),
)


_r_temoii = R('Kamu petugas museum. Pengunjung mau memotret, dan kamu mengizinkan:', 'You work at a museum. A visitor wants to take photos, and you say yes:', SHASHIN_TEMOII, HAI_II_YO, [DAME_DESU, HEYA_HAITTE_NEG])


_s_haitte = SC('Kamu mengetuk pintu ruang guru dan minta izin masuk.', "You knock on the teachers' room door and ask to come in.", HAITTE_Q, [SUWATTE_Q, HEYA_HAITTE_NEG])


# ---------- Pelajaran 2: tinggal di mana? ----------
sumu = verb('sumimasu', 'すむ', 'すむ', 'u', 'tinggal', 'live (somewhere)', '🏠')
toukyou = word('toukyou', 'とうきょう', meaning='Tokyo', english='Tokyo', emoji='🗼')
kanji_form('toukyou', '東京')
kanji('東', 'timur', 'east', 'トウ', 'ひがし')
kanji('京', 'ibu kota', 'capital', 'キョウ、ケイ', '')
shiru = verb('shirimasu', 'しる', 'しる', 'u')
kekkon = verb('kekkonshimasu', 'けっこんする', 'けっこんする', 'suru', 'menikah', 'get married', '💍')
ginkou = word('ginkou', 'ぎんこう', meaning='bank', english='bank', emoji='🏦')
denwabangou = word('denwabangou', 'でんわばんごう', emoji='☎️')

DOKO_SUNDE = S('どこにすんでいますか。', 'Anda tinggal di mana?', 'Where do you live?', [TE_STATE, KA])
TOUKYOU_SUNDE = S('とうきょうにすんでいます。', 'Saya tinggal di Tokyo.', 'I live in Tokyo.', [TE_STATE])
RINA_SUNDE = S('リナさんはとうきょうにすんでいます。', 'Mbak Rina tinggal di Tokyo.', 'Rina lives in Tokyo.', [SAN, TE_STATE])
TANAKA_SHITTE_Q = S('たなかさんをしっていますか。', 'Apakah Anda kenal Pak Tanaka?', 'Do you know Mr. Tanaka?',
                    [TE_STATE, KA])
HAI_SHITTE = S('はい、しっています。', 'Ya, saya kenal.', 'Yes, I know him.', [TE_STATE])
IIE_SHIRIMASEN = S('いいえ、しりません。', 'Tidak, saya tidak tahu.', "No, I don't know.", [MASEN])
YAMADA_KEKKON = S('やまださんはけっこんしています。', 'Bu Yamada sudah menikah.', 'Ms. Yamada is married.',
                  [SAN, TE_STATE])
KEKKON_Q = S('けっこんしていますか。', 'Apakah Anda sudah menikah?', 'Are you married?', [TE_STATE, KA])
IIE_KEKKON = S('いいえ、けっこんしていません。', 'Belum, saya belum menikah.', "No, I'm not married.", [TE_STATE, MASEN])
GINKOU_HATARAITE = S('父はぎんこうではたらいています。', 'Ayah saya bekerja di bank.', 'My dad works at a bank.',
                     [TE_STATE, DE_BASHO])
BANGOU_SHITTE_Q = S('リナさんのでんわばんごうをしっていますか。', 'Apakah Anda tahu nomor telepon Mbak Rina?',
                    "Do you know Rina's phone number?", [TE_STATE, NO, KA])
DOKO_HATARAITE_Q = S('どこではたらいていますか。', 'Anda bekerja di mana?', 'Where do you work?', [TE_STATE, DE_BASHO, KA])

CARD_TE_STATE = card('Vています (keadaan)',
                     'ています juga dipakai untuk keadaan yang sedang berlangsung: すんでいます tinggal, しっています tahu, けっこんしています sudah menikah. Negatif しっています adalah しりません.',
                     'ています also describes an ongoing state: すんでいます live, しっています know, けっこんしています be married. The negative of しっています is しりません.',
                     [TOUKYOU_SUNDE, TANAKA_SHITTE_Q])

lesson(
    lambda: sesi(new=[sumu, toukyou], card=CARD_TE_STATE,
                 sents=[DOKO_SUNDE, TOUKYOU_SUNDE, RINA_SUNDE, HAI_II_YO, KOKO_TABE_NEG]),
    lambda: sesi(new=[shiru, kekkon, denwabangou],
                 sents=[TANAKA_SHITTE_Q, HAI_SHITTE, IIE_SHIRIMASEN, YAMADA_KEKKON, KEKKON_Q, IIE_KEKKON,
                        BANGOU_SHITTE_Q]),
    lambda: sesi(new=[ginkou, 'vocab:kutsu'],
                 sents=[GINKOU_HATARAITE, DOKO_HATARAITE_Q, RINA_SUNDE, TANAKA_SHITTE_Q, DOKO_SUNDE, YAMADA_KEKKON]),
)


_r_sunde = R('Teman barumu bertanya. Kamu tinggal di Tokyo:', 'Your new friend asks. You live in Tokyo:', DOKO_SUNDE, TOUKYOU_SUNDE, [HAI_SHITTE, GINKOU_HATARAITE])


_r_shitte = R('Temanmu bertanya. Kamu tidak kenal orang itu:', "Your friend asks. You don't know that person:", TANAKA_SHITTE_Q, IIE_SHIRIMASEN, [HAI_SHITTE, IIE_KEKKON])


# ---------- Pelajaran 3: lalu... ----------
asa = word('asa', 'あさ')
shawaa = word('shawaa', 'シャワー')
abiru = verb('abimasu', 'あびる', 'あびる', 'ru')
arau = verb('araimasu', 'あらう', 'あらう', 'u', 'mencuci', 'wash', '🧼')
te_ = word('te', '手', 'て', 'tangan', 'hand', '✋')
hiroi = adj_i('hiroi', 'ひろい')
kanji_form('hiroi', '広い')
akarui = adj_i('akarui', 'あかるい', meaning='terang, ceria', english='bright, cheerful', emoji='💡')

ASA_CHAIN = S('あさおきて、シャワーをあびて、学校へ行きます。', 'Pagi saya bangun, mandi, lalu pergi ke sekolah.',
              'In the morning I get up, shower, and go to school.', [TE_CHAIN])
SHAWAA_ABI = S('毎朝シャワーをあびます。', 'Setiap pagi saya mandi.', 'I shower every morning.', [WO])
KINOU_CHAIN = S('きのうはデパートへ行って、くつを買いました。', 'Kemarin saya pergi ke mal, lalu membeli sepatu.',
                'Yesterday I went to the department store and bought shoes.', [TE_CHAIN, MASHITA])
TABETE_KARA = S('ごはんを食べてから、しゅくだいをします。', 'Setelah makan, saya mengerjakan PR.',
                'After eating, I do my homework.', [TEKARA])
TE_ARAU = S('手をあらってから、食べます。', 'Saya mencuci tangan, lalu makan.', 'I wash my hands before I eat.', [TEKARA])
TE_ARATTE = S('手をあらってください。', 'Tolong cuci tangan.', 'Please wash your hands.', [TE_KUDASAI])
SHIGOTO_KARA = S('しごとがおわってから、うちへ帰ります。',
                 'Setelah pekerjaan selesai, saya pulang ke rumah.', 'After work is done, I go home.', [TEKARA])
HEYA_HIROKUTE = S('このへやはひろくて、あかるいです。', 'Kamar ini luas dan terang.', 'This room is spacious and bright.',
                  [KUTE])
MACHI_SHIZUKA_DE = S('このまちはしずかで、きれいです。', 'Kota ini tenang dan indah.', 'This town is quiet and pretty.',
                     [KUTE])
SENSEI_YASASHII = S('やまださんはしんせつで、おもしろいです。', 'Bu Yamada ramah dan lucu.', 'Ms. Yamada is kind and funny.',
                    [SAN, KUTE])
HEYA_HIROI_Q = S('キムさんのへやはひろいですか。', 'Apakah kamar Mas Kim luas?', "Is Kim's room spacious?", [I_DESU, KA])

CARD_TE_CHAIN = card('V1て、V2て、V3ます・V1てから',
                     'Beberapa kegiatan berurutan disambung dengan bentuk て, dan kata kerja terakhir menentukan waktunya. てから artinya setelah.',
                     'Actions in a row are linked with the て form, and the last verb sets the tense. てから means after.',
                     [ASA_CHAIN, TABETE_KARA])
CARD_KUTE = card('(い)くて・(な)で',
                 'Dua sifat disambung: い jadi くて (ひろくて), kata sifat -na pakai で (しずかで).',
                 'To link two descriptions, い becomes くて (ひろくて) and na-adjectives take で (しずかで).',
                 [HEYA_HIROKUTE, MACHI_SHIZUKA_DE])

lesson(
    lambda: sesi(new=[asa, shawaa, abiru], card=CARD_TE_CHAIN,
                 sents=[ASA_CHAIN, SHAWAA_ABI, KINOU_CHAIN, TABETE_KARA, SHIGOTO_KARA]),
    lambda: sesi(new=[arau, te_],
                 sents=[TE_ARAU, TE_ARATTE, TABETE_KARA, ASA_CHAIN, KINOU_CHAIN, SHIGOTO_KARA],
                 extra=[change(SHAWAA_ABI, 'neg')]),
    lambda: sesi(new=[hiroi, akarui], card=CARD_KUTE,
                 sents=[HEYA_HIROKUTE, MACHI_SHIZUKA_DE, SENSEI_YASASHII, HEYA_HIROI_Q, TE_ARAU, ASA_CHAIN]),
)


_s_chain = SC('Kamu menceritakan pagimu: bangun, mandi, lalu ke sekolah.', 'You describe your morning: get up, shower, then school.', ASA_CHAIN, [SHAWAA_ABI, TABETE_KARA])


# ---------- Pelajaran 4: bagaimana caranya? ----------
douyatte = word('douyatte', 'どうやって', meaning='bagaimana caranya', english='how (in what way)', pos='q')
okane = word('okane', 'おかね')
kanji_form('okane', 'お金')
kippu = word('kippu', 'きっぷ', meaning='tiket', english='ticket', emoji='🎫')
kaado = word('kaado', 'カード', meaning='kartu', english='card', emoji='💳')
ireru = verb('iremasu', '入れる', 'いれる', 'ru', 'memasukkan', 'put in')
me = word('me', '目', 'め', 'mata', 'eye', '👁️')
se = word('se', 'せ', meaning='tinggi badan', english='height (of a person)', emoji='📏')

DOUYATTE_OROSU = S('どうやってきっぷを買いますか。', 'Bagaimana cara membeli tiket kereta?', 'How do I buy a train ticket?',
                   [DOUYATTE, WO])
KAADO_IRETE = S('おかねを入れて、きっぷを買います。', 'Masukkan uang, lalu beli tiketnya.',
                'Put the money in, then buy the ticket.', [TE_CHAIN])
KAADO_KAU = S('カードできっぷを買います。', 'Saya membeli tiket pakai kartu.', 'I buy tickets with my card.', [WO])
KAADO_IRETE_KUDASAI = S('ここにカードを入れてください。', 'Tolong masukkan kartu di sini.', 'Please put your card in here.',
                        [TE_KUDASAI])
GINKOU_OROSU = S('駅できっぷを買いました。', 'Saya membeli tiket di stasiun.', 'I bought a ticket at the station.',
                 [DE_BASHO, MASHITA])
DOUYATTE_IKU = S('駅までどうやって行きますか。', 'Bagaimana cara pergi ke stasiun?', 'How do I get to the station?',
                 [DOUYATTE, KARAMADE])
BASU_NOTTE = S('バスで行ってください。', 'Tolong naik bus.',
               'Please take the bus.', [TE_KUDASAI, DE_BASHO])
KIM_SE = S('キムさんはせが高いです。', 'Mas Kim tinggi.', 'Kim is tall.', [SAN, NWAGA])
RINA_ME = S('リナさんは目が大きいです。', 'Mata Mbak Rina besar.', 'Rina has big eyes.', [SAN, NWAGA])
NEKO_ME = S('このねこは目がきれいですね。', 'Mata kucing ini indah, ya.', 'This cat has pretty eyes.', [KONO, NWAGA, NE])
TOUKYOU_HITO = S('とうきょうはにぎやかで、おもしろいです。', 'Tokyo ramai dan seru.', 'Tokyo is lively and fun.', [KUTE])

CARD_DOUYATTE = card('どうやってVますか・N1はN2が〜です',
                     'どうやって untuk menanyakan cara. Untuk sifat bagian dari sesuatu, pakai N1はN2が: キムさんはせが高いです Mas Kim tinggi.',
                     'どうやって asks how to do something. To describe part of someone, use N1はN2が: キムさんはせが高いです means Kim is tall.',
                     [DOUYATTE_OROSU, KIM_SE])


_r_douyatte = R('Temanmu bertanya cara membeli tiket kereta:', 'Your friend asks how to buy a train ticket:', DOUYATTE_OROSU, KAADO_IRETE, [GINKOU_OROSU, KAADO_IRETE_KUDASAI])


lesson(
    lambda: sesi(new=[douyatte, okane, kippu], card=CARD_DOUYATTE,
                 sents=[DOUYATTE_OROSU, GINKOU_OROSU, DOUYATTE_IKU, BASU_NOTTE, TABETE_KARA]),
    lambda: sesi(new=[ireru],
                 sents=[KAADO_IRETE, KAADO_IRETE_KUDASAI, KAADO_KAU, DOUYATTE_OROSU, GINKOU_OROSU, ASA_CHAIN, TOUKYOU_HITO]),
    lambda: sesi(new=[me, se],
                 sents=[KIM_SE, RINA_ME, NEKO_ME, TOUKYOU_HITO, HEYA_HIROKUTE, SHASHIN_TEMOII]),
)
end_unit()

stage_exam(7)
checkpoint(7)
