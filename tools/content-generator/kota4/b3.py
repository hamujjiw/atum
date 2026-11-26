# Kota 4 (Kobe), Tahap 3 Sakit dan Sehat (stage 24): Unit 5 (〜うちに, 〜ないうちに, 〜まま, 〜っぱなし) dan
# Unit 6 (〜ことがあります, 〜てばかりいます, 〜ずに, 〜ないで).
from core import *
from core import VERBS, _follow_kanji
from t1 import KA
from t3 import DOU, MOU
from t4 import DAKE
from t5 import TAI, TE_KUDASAI
from t6 import NAIDE, MAENI, TAKOTO
from t7 import TOKI
from t8 import TARA
from k1 import NDESU
from k2 import TESHIMAU
from k3 import TAHOU
from k7 import NODE, NOGA
from k8 import BAKARI
from b1 import YS
from b2 import NAIDE_HOSHII, YOUNI_IWARE

# =====================================================================================================
unit('k4-u5', 24, 'Selagi Masih', 'While You Can',
     'Bilang melakukan sesuatu selagi sempat, dan keadaan yang dibiarkan',
     'Say you do things while you still can, and talk about things left as they are', [
         ('Selagi hangat', "While it's warm", 'pola'),
         ('Masih menyala', 'Still on', 'pola'),
         ('Tidur nyenyak', 'Sleeping well', 'pola'),
         ('Malam yang dingin', 'A cold night', 'cerita'),
     ])

gloss('うちに', 'うちに', 'selagi, sebelum (berubah)', 'while, before (it changes)')
gloss('まま', 'まま', 'tetap, dalam keadaan', 'as it is, still')

UCHINI = pattern('uchi-ni', '(kamus/sifat)うちに、〜', 'selagi ~', 'while still ~', 'あたたかいうちにたべてください')
NAI_UCHINI = pattern('nai-uchi-ni', 'V(nai)うちに、〜', 'sebelum ~ (keburu)', 'before ~ happens',
                     'さめないうちにのんでください')
MAMA = pattern('mama', 'Vたまま、〜', 'dalam keadaan masih V', 'with ~ still V-ed', 'エアコンをつけたままねました')
PPANASHI = pattern('ppanashi', '(pangkal V)っぱなし', 'dibiarkan V terus', 'left V-ed',
                   'でんきをつけっぱなしにしないでください')

# ---------- Pelajaran 1: selagi hangat ----------
atatakai = adj_i('atatakai', 'あたたかい', meaning='hangat', english='warm')
sameru = verb('samemasu', 'さめる', 'さめる', 'ru', 'menjadi dingin (makanan)', 'get cold (food)')
for _v in (sameru, 'vocab:narimasu', 'vocab:nemasu', 'vocab:demasu'):
    compound(_v, 'te', 'しまいました', 'terlanjur {m}', 'ended up {m}ing')

ATATAKAI_UCHI = S('あたたかいうちに食べてください。', 'Silakan dimakan selagi hangat.', "Eat it while it's warm.",
                  [UCHINI, TE_KUDASAI])
SAMENAI_UCHI = S('さめないうちに飲んでください。', 'Silakan diminum sebelum dingin.', 'Drink it before it gets cold.',
                 [NAI_UCHINI, TE_KUDASAI])
SAMETA = S('おちゃがさめてしまいました。', 'Tehnya keburu dingin.', 'The tea has gone cold.', [TESHIMAU])
ATATAKAI_OCHA = S('あたたかいおちゃが飲みたいです。', 'Saya ingin minum teh hangat.', 'I want some warm tea.', [TAI])
NERU_MAE = S('ねるまえに、おふろに入ります。', 'Sebelum tidur, saya mandi berendam.', 'I take a bath before bed.',
             [MAENI])
AME_UCHI = S('雨がふらないうちに、帰りましょう。', 'Ayo pulang sebelum hujan turun.',
             "Let's go home before it starts raining.", [NAI_UCHINI])

CARD_UCHINI = card('(sifat/kamus)うちに・V(nai)うちに',
                   'うちに artinya selagi keadaannya masih begitu, sebelum berubah: あたたかいうちに食べてください. Bentuk ないうちに berarti sebelum sesuatu keburu terjadi: 雨がふらないうちに帰りましょう. Bandingkan dengan まえに, yang hanya menyebut urutan waktu: ねるまえに、おふろに入ります.',
                   "うちに means while things are still that way, before they change: あたたかいうちに食べてください. The ないうちに form means before something happens: 雨がふらないうちに帰りましょう. Compare まえに, which only gives the order of events: ねるまえに、おふろに入ります.",
                   [ATATAKAI_UCHI, AME_UCHI, NERU_MAE])

wakai = adj_i('wakai', 'わかい', meaning='muda', english='young')
tsumetai = adj_i('tsumetai', 'つめたい', meaning='dingin (saat disentuh)', english='cold (to the touch)')

WAKAI_UCHI = S('わかいうちに、いろいろな国に行きたいです。', 'Selagi masih muda, saya ingin pergi ke berbagai negara.',
               "While I'm young, I want to visit lots of countries.", [UCHINI, TAI])
WAKAI_HITO = S('このアパートには、わかい人が多いです。', 'Di apartemen ini banyak orang muda.',
               'There are a lot of young people in this apartment building.')
TSUMETAI_MIZU = S('つめたい水が飲みたいです。', 'Saya ingin minum air dingin.', 'I want a glass of cold water.', [TAI])
TSUMETAKU_NATTA = S('ごはんがつめたくなってしまいました。', 'Nasinya sudah jadi dingin.', 'The rice has gone cold.',
                    [TESHIMAU])
TSUMETAKU_UCHI = S('つめたくならないうちに、食べましょう。', 'Ayo makan sebelum dingin.', "Let's eat before it gets cold.",
                   [NAI_UCHINI])

hieru = verb('hiemasu', 'ひえる', 'ひえる', 'ru', 'menjadi dingin (udara, badan)', 'get chilly')

HIETA = S('夜になって、部屋がひえました。', 'Sudah malam, kamarnya jadi dingin.', "It's night now, and the room has gotten chilly.")
HIENAI_UCHI = S('ひえないうちに、早く家に帰りましょう。', 'Ayo cepat pulang sebelum kedinginan.',
                "Let's hurry home before we get chilled.", [NAI_UCHINI])
HIERU_YORU = S('こうべの夜はひえますね。', 'Malam di Kobe dingin, ya.', 'Nights in Kobe get chilly, huh.')

lesson(
    lambda: sesi(new=[atatakai, sameru], card=CARD_UCHINI,
                 sents=[ATATAKAI_UCHI, SAMENAI_UCHI, SAMETA, ATATAKAI_OCHA, NERU_MAE, AME_UCHI]),
    lambda: sesi(new=[wakai, tsumetai],
                 sents=[WAKAI_UCHI, WAKAI_HITO, TSUMETAI_MIZU, TSUMETAKU_NATTA, TSUMETAKU_UCHI, ATATAKAI_UCHI,
                        SAMENAI_UCHI]),
    lambda: sesi(new=[hieru],
                 sents=[HIETA, HIENAI_UCHI, HIERU_YORU, AME_UCHI, SAMETA, WAKAI_UCHI, TSUMETAI_MIZU, ATATAKAI_OCHA]),
)


@exam_extra
def _r_atatakai(s):
    reply(s, 'Nenek Sato membawakanmu sup panas. Sambil menaruh mangkuknya, ia bilang:',
          'Mrs. Sato brings you some hot soup. Setting the bowl down, she says:', SAMETA, ATATAKAI_UCHI,
          [WAKAI_HITO, HIERU_YORU])


# ---------- Pelajaran 2: masih menyala ----------
tsukeru = verb('tsukemasu', 'つける', 'つける', 'ru', 'menyalakan', 'turn on')
eakon = word('eakon', 'エアコン', meaning='AC, pendingin ruangan', english='air conditioner', emoji='❄️')
compound(tsukeru, 'stem', 'っぱなし', '{m} terus (dibiarkan)', 'left {m}')
compound('vocab:akemasu', 'stem', 'っぱなし', 'dibiarkan terbuka', 'left open')

EAKON_MAMA = S('エアコンをつけたままねてしまいました。', 'Saya ketiduran dengan AC masih menyala.',
               'I fell asleep with the air conditioner on.', [MAMA, TESHIMAU])
EAKON_KESHITE = S('エアコンをけしてからねました。', 'Saya mematikan AC dulu, lalu tidur.',
                  'I turned off the air conditioner and then went to sleep.')
DENKI_TSUKETE = S('電気をつけてください。', 'Tolong nyalakan lampunya.', 'Please turn on the light.',
                  [TE_KUDASAI])
EAKON_TSUKEYOU = S('あついから、エアコンをつけましょう。', 'Panas, ayo nyalakan AC.',
                   "It's hot, so let's turn on the air conditioner.")
TSUKEPPANASHI = S('エアコンがつけっぱなしです。', 'AC-nya dibiarkan menyala terus.', 'The air conditioner has been left on.',
                  [PPANASHI])
DENKI_PPANASHI = S('電気をつけっぱなしにしないでください。', 'Tolong jangan biarkan lampu menyala terus.',
                   "Please don't leave the lights on.", [PPANASHI, NAIDE])

CARD_MAMA = card('Vたまま・(pangkal V)っぱなし',
                 'たまま artinya keadaannya tetap, lalu kamu melakukan hal lain: エアコンをつけたままねてしまいました. Bandingkan dengan てから, yang mengubah keadaan dulu: エアコンをけしてからねました. っぱなし juga berarti dibiarkan begitu, biasanya terasa kurang baik: 電気をつけっぱなしにしないでください.',
                 "たまま means things stay as they are while you do something else: エアコンをつけたままねてしまいました. Compare てから, where you change things first: エアコンをけしてからねました. っぱなし also means left that way, usually with a sense that it shouldn't be: 電気をつけっぱなしにしないでください.",
                 [EAKON_MAMA, EAKON_KESHITE, DENKI_PPANASHI])

sutoobu = word('sutoobu', 'ストーブ', meaning='pemanas ruangan', english='heater', emoji='🔥')
yuka = word('yuka', 'ゆか', meaning='lantai', english='floor')

STOVE_MAMA = S('ストーブをつけたまま家を出ないでください。', 'Jangan pergi dengan pemanas masih menyala.',
               "Don't go out with the heater on.", [MAMA, NAIDE])
STOVE_KESU = S('ねるまえに、ストーブをけしてください。', 'Sebelum tidur, tolong matikan pemanasnya.',
               'Please turn off the heater before bed.', [MAENI, TE_KUDASAI])
STOVE_TSUKETA = S('さむいので、ストーブをつけました。', 'Dingin, jadi saya menyalakan pemanas.',
                  "It was cold, so I turned on the heater.", [NODE])
YUKA_TSUMETAI = S('ゆかがつめたいです。', 'Lantainya terasa dingin.', 'The floor is cold.')
YUKA_NEKO = S('ねこがゆかの上でねています。', 'Kucingnya tidur di lantai.', 'The cat is sleeping on the floor.')
MADO_PPANASHI = S('まどがあけっぱなしでした。', 'Jendelanya dibiarkan terbuka.', 'The window had been left open.',
                  [PPANASHI])
MADO_MAMA = S('まどをあけたまま、家を出てしまいました。', 'Saya keburu pergi dengan jendela masih terbuka.',
              'I went out with the window still open.', [MAMA, TESHIMAU])

lesson(
    lambda: sesi(new=[tsukeru, eakon], card=CARD_MAMA,
                 sents=[EAKON_MAMA, EAKON_KESHITE, DENKI_TSUKETE, EAKON_TSUKEYOU, TSUKEPPANASHI, DENKI_PPANASHI]),
    lambda: sesi(new=[sutoobu, yuka],
                 sents=[STOVE_MAMA, STOVE_KESU, STOVE_TSUKETA, YUKA_TSUMETAI, YUKA_NEKO, MADO_PPANASHI, MADO_MAMA,
                        TSUKEPPANASHI]),
    lambda: sesi(sents=[MADO_MAMA, DENKI_PPANASHI, STOVE_TSUKETA, EAKON_MAMA, YUKA_TSUMETAI, HIENAI_UCHI,
                        TSUMETAKU_UCHI, STOVE_MAMA]),
)


@exam_extra
def _s_stove(s):
    scene(s, 'Teman sekamarmu mau keluar, tapi pemanas masih menyala. Kamu bilang:',
          'Your roommate is about to leave, but the heater is still on. You say:', STOVE_MAMA,
          [ATATAKAI_OCHA, YUKA_NEKO])


# ---------- Pelajaran 3: tidur nyenyak ----------
futon = word('futon', 'ふとん', meaning='kasur lipat (futon)', english='futon', emoji='🛏️')
moufu = word('moufu', 'もうふ', meaning='selimut', english='blanket', emoji='🧣')
makura = word('makura', 'まくら', meaning='bantal', english='pillow', emoji='💤')

FUTON_SUKI = S('ふとんでねるのが好きです。', 'Saya suka tidur di futon.', 'I like sleeping on a futon.', [NOGA])
MOUFU_KASHITE = S('さむいから、もうふをかしてください。', 'Dingin, tolong pinjami saya selimut.',
                  "It's cold, so please lend me a blanket.", [TE_KUDASAI])
MAKURA_KATTA = S('新しいまくらを買いました。', 'Saya membeli bantal baru.', 'I bought a new pillow.')
HARETE_UCHI = S('晴れているうちに、ふとんをベランダに出しましょう。', 'Selagi cerah, ayo keluarkan futon ke beranda.',
                "Let's put the futon out on the balcony while it's sunny.", [UCHINI])
MOUFU_MAMA = S('テレビをつけたまま、ふとんでねてしまいました。', 'Saya ketiduran di futon dengan TV masih menyala.',
               'I fell asleep on my futon with the TV still on.', [MAMA, TESHIMAU])

yonaka = word('yonaka', '夜中', 'よなか', meaning='tengah malam', english='the middle of the night')
yuube = word('yuube', 'ゆうべ', meaning='semalam, tadi malam', english='last night')
nebusoku = word('nebusoku', 'ねぶそく', meaning='kurang tidur', english='lack of sleep')

YONAKA_OKITA = S('夜中に三回もおきました。', 'Saya terbangun sampai tiga kali tengah malam.',
                 'I woke up three times in the middle of the night.')
YONAKA_DENWA = S('夜中に電話しないでほしいです。', 'Saya harap tidak ada yang menelepon tengah malam.',
                 "I wish people wouldn't call in the middle of the night.", [NAIDE_HOSHII])
YUUBE_PPANASHI = S('ゆうべはエアコンをつけっぱなしでねました。', 'Semalam saya tidur dengan AC dibiarkan menyala.',
                   'Last night I slept with the air conditioner left on.', [PPANASHI])
NEBUSOKU = S('ねぶそくで、あたまがいたいです。', 'Saya kurang tidur, jadi kepala saya sakit.',
             "I didn't get enough sleep, so I have a headache.")
NEBUSOKU_HOU = S('ねぶそくのときは、早くねたほうがいいです。', 'Kalau kurang tidur, sebaiknya tidur lebih cepat.',
                 "When you're short on sleep, you should go to bed early.", [TOKI, TAHOU])

gussuri = word('gussuri', 'ぐっすり', meaning='nyenyak', english='soundly', pos='adv')

GUSSURI = S('ゆうべはぐっすりねました。', 'Semalam saya tidur nyenyak.', 'I slept soundly last night.')
GUSSURI_YOUNI = S('ぐっすりねたいので、夜はコーヒーを飲まないようにしています。',
                  'Saya ingin tidur nyenyak, jadi saya membiasakan tidak minum kopi di malam hari.',
                  "I want to sleep well, so I try not to drink coffee at night.", [YS, NODE])
GUSSURI_FUTON = S('新しいまくらで、ぐっすりねました。', 'Dengan bantal baru, saya tidur nyenyak.',
                  'I slept soundly on my new pillow.')

lesson(
    lambda: sesi(new=[futon, moufu, makura],
                 sents=[FUTON_SUKI, MOUFU_KASHITE, MAKURA_KATTA, HARETE_UCHI, MOUFU_MAMA, YUKA_TSUMETAI, HIETA]),
    lambda: sesi(new=[yonaka, yuube, nebusoku],
                 sents=[YONAKA_OKITA, YONAKA_DENWA, YUUBE_PPANASHI, NEBUSOKU, NEBUSOKU_HOU, MOUFU_MAMA, FUTON_SUKI,
                        MAKURA_KATTA]),
    lambda: sesi(new=[gussuri],
                 sents=[GUSSURI, GUSSURI_YOUNI, GUSSURI_FUTON, NEBUSOKU, YUUBE_PPANASHI, YONAKA_OKITA, HARETE_UCHI,
                        MOUFU_KASHITE]),
)


@exam_extra
def _r_nebusoku(s):
    reply(s, 'Temanmu bertanya kenapa kamu kelihatan lelah. Kamu menjawab:',
          'Your friend asks why you look tired. You answer:', YONAKA_OKITA, NEBUSOKU, [MAKURA_KATTA, WAKAI_HITO])


# ---------- Pelajaran 4: malam yang dingin ----------
NETSU_NERU = S('ねつがあるので、きょうは早くねます。', 'Saya demam, jadi hari ini saya tidur cepat.',
               "I have a fever, so I'm going to bed early today.", [NODE])


def _s_mado(s):
    scene(s, 'Malam ini dingin sekali, dan kamu lihat jendela kamar temanmu masih terbuka. Kamu bilang:',
          "It's a very cold night, and you see your friend's window is still open. You say:", MADO_PPANASHI,
          [GUSSURI, WAKAI_UCHI])


lesson(
    lambda: sesi(sents=[NETSU_NERU, HIERU_YORU, MOUFU_KASHITE, STOVE_KESU, SAMENAI_UCHI, GUSSURI, MADO_MAMA],
                 extra=[_r_atatakai, _s_mado]),
    lambda: sesi(sents=[NETSU_NERU, NEBUSOKU_HOU, EAKON_MAMA, TSUKEPPANASHI, HIENAI_UCHI, YUUBE_PPANASHI,
                        ATATAKAI_UCHI],
                 extra=[_s_stove, _r_nebusoku]),
    lambda: sesi(sents=[GUSSURI_YOUNI, YONAKA_DENWA, DENKI_PPANASHI, TSUMETAKU_NATTA, WAKAI_UCHI, HARETE_UCHI,
                        GUSSURI_FUTON],
                 extra=[_s_mado, _r_atatakai]),
)
kanji_form('netsu', '熱')
kanji_form('tsumetai', '冷たい')
kanji_form('hiemasu', '冷えます')
kanji_form('samemasu', '冷めます')
kanji_form('atatakai', '温かい')
kanji_form('keshimasu', '消します')
kanji_form('tsukemasu', '付けます')
kanji_form('nemasu', '寝ます')
kanji_form('mado', '窓')
kanji('熱', 'panas, demam', 'heat, fever', 'ネツ', 'あつ(い)')
kanji('冷', 'dingin', 'cold', 'レイ', 'つめ(たい)、ひ(える)、さ(める)')
kanji('温', 'hangat', 'warm', 'オン', 'あたた(かい)')
kanji('消', 'memadamkan, menghapus', 'put out, erase', 'ショウ', 'け(す)、き(える)')
kanji('付', 'menempel, menyalakan', 'attach, switch on', 'フ', 'つ(ける)、つ(く)')
kanji('寝', 'tidur', 'sleep', 'シン', 'ね(る)')
kanji('窓', 'jendela', 'window', 'ソウ', 'まど')
end_unit()

# =====================================================================================================
unit('k4-u6', 24, 'Di Klinik', 'At the Clinic',
     'Menjelaskan gejala dan kebiasaan kepada dokter',
     'Describe your symptoms and habits to a doctor', [
         ('Kadang-kadang', 'Sometimes', 'pola'),
         ('Tidur terus', 'Sleeping all day', 'pola'),
         ('Tanpa sarapan', 'Without breakfast', 'pola'),
         ('Lekas sembuh', 'Feel better soon', 'cerita'),
     ])

gloss('ばかりいます', 'ばかりいます', 'terus saja (melakukan)', 'do nothing but')
gloss('ばかりいました', 'ばかりいました', 'terus saja (melakukan, lampau)', 'did nothing but')

KOTO_ARU = pattern('koto-ga-arimasu', 'V(kamus/nai)ことがあります', 'kadang V', 'sometimes V',
                   'ときどきよるにせきがでることがあります')
TEBAKARI = pattern('te-bakari-imasu', 'Vてばかりいます', 'V terus saja', 'do nothing but V', 'ねてばかりいます')
ZUNI = pattern('zuni', 'V(nai)ずに、〜', 'tanpa V', 'without V-ing', 'あさごはんをたべずにきました')
NAIDE_TANPA = pattern('naide-tanpa', 'Vないで、〜', 'tanpa V', 'without V-ing', 'くすりをのまないでねてしまいました')


def zuni(vid):
    """Bentuk ずに (tanpa): bentuk nai tanpa ない, ditambah ずに. Tidak untuk します dan 来ます."""
    nj, nk = VERBS[vid]['nai']
    VERBS[vid]['mizen'] = (nj[:-2], nk[:-2])
    fj = compound(vid, 'mizen', 'ずに', 'tanpa {m}', 'without {m}', form='zuni')
    _follow_kanji(nj, fj, nk[:-2] + 'ずに', 2, 'ずに')


# ---------- Pelajaran 1: kadang-kadang ----------
tokidoki = word('tokidoki', 'ときどき', meaning='kadang-kadang', english='sometimes', pos='adv')
seki = word('seki', 'せき', meaning='batuk', english='cough', emoji='😷')

SEKI_KOTO = S('ときどき夜にせきが出ることがあります。', 'Kadang-kadang saya batuk di malam hari.', 'I sometimes cough at night.',
              [KOTO_ARU])
NONDA_KOTO = S('このくすりは飲んだことがあります。', 'Saya pernah minum obat ini.', "I've taken this medicine before.",
               [TAKOTO])
SEKI_DERU = S('きのうからせきが出るんです。', 'Sejak kemarin saya batuk.', "I've been coughing since yesterday.", [NDESU])
TOKIDOKI_BYOUIN = S('ときどきこのびょういんに来ます。', 'Saya kadang-kadang datang ke rumah sakit ini.',
                    'I sometimes come to this hospital.')
NETSU_KOTO = S('夜になると、ねつが出ることがあります。', 'Kadang-kadang saya demam kalau malam tiba.',
               'Sometimes I get a fever when night comes.', [KOTO_ARU])

CARD_KOTO_ARU = card('V(kamus)ことがあります',
                     'Kata kerja bentuk kamus + ことがあります artinya kadang terjadi: ときどき夜にせきが出ることがあります. Bandingkan dengan bentuk た + ことがあります, yang artinya pernah: このくすりは飲んだことがあります. Bentuk ない juga bisa: 朝ごはんを食べないことがあります.',
                     "A dictionary-form verb + ことがあります means it happens sometimes: ときどき夜にせきが出ることがあります. Compare the た form + ことがあります, which means you've done it before: このくすりは飲んだことがあります. The ない form works too: 朝ごはんを食べないことがあります.",
                     [SEKI_KOTO, NONDA_KOTO, NETSU_KOTO])

tamani = word('tamani', 'たまに', meaning='sesekali', english='once in a while', pos='adv')
hanamizu = word('hanamizu', 'はなみず', meaning='ingus, hidung meler', english='runny nose', emoji='🤧')
zutsuu = word('zutsuu', 'ずつう', meaning='sakit kepala', english='headache')

TAMANI_ZUTSUU = S('たまにずつうがすることがあります。', 'Sesekali saya sakit kepala.', 'I get headaches once in a while.',
                  [KOTO_ARU])
HANAMIZU = S('はなみずとせきが出るんです。', 'Hidung saya meler dan saya batuk.', 'I have a runny nose and a cough.',
             [NDESU])
ZUTSUU_KUSURI = S('ずつうのくすりはありますか。', 'Ada obat sakit kepala?', 'Do you have any headache medicine?', [KA])
ASA_TABENAI = S('朝ごはんを食べないことがあります。', 'Kadang-kadang saya tidak sarapan.', 'Sometimes I skip breakfast.',
                [KOTO_ARU])
TAMANI_WASURERU = S('たまにくすりを飲むのをわすれることがあります。', 'Sesekali saya lupa minum obat.',
                    'Once in a while I forget to take my medicine.', [KOTO_ARU])

memai = word('memai', 'めまい', meaning='pusing (berputar)', english='dizziness')
hakike = word('hakike', 'はきけ', meaning='mual', english='nausea')

MEMAI_KOTO = S('たまにめまいがすることがあります。', 'Sesekali saya merasa pusing.', 'Once in a while I feel dizzy.',
               [KOTO_ARU])
HAKIKE_ARU = S('はきけはありますか。', 'Apakah kamu merasa mual?', 'Do you feel nauseous?', [KA])
HAKIKE_NAI = S('はきけはありませんが、めまいがします。', 'Saya tidak mual, tapi saya pusing.',
               "I'm not nauseous, but I feel dizzy.")

lesson(
    lambda: sesi(new=[tokidoki, seki], card=CARD_KOTO_ARU,
                 sents=[SEKI_KOTO, NONDA_KOTO, SEKI_DERU, TOKIDOKI_BYOUIN, NETSU_KOTO, NETSU_NERU]),
    lambda: sesi(new=[tamani, hanamizu, zutsuu],
                 sents=[TAMANI_ZUTSUU, HANAMIZU, ZUTSUU_KUSURI, ASA_TABENAI, TAMANI_WASURERU, SEKI_KOTO,
                        TOKIDOKI_BYOUIN]),
    lambda: sesi(new=[memai, hakike],
                 sents=[MEMAI_KOTO, HAKIKE_ARU, HAKIKE_NAI, NETSU_KOTO, HANAMIZU, TAMANI_ZUTSUU, SEKI_DERU]),
)


@exam_extra
def _s_seki(s):
    scene(s, 'Dokter bertanya soal batukmu. Kamu menjelaskan bahwa batuknya tidak terus-terusan:',
          "The doctor asks about your cough. You explain that it doesn't happen all the time:", SEKI_KOTO,
          [NONDA_KOTO, ZUTSUU_KUSURI])


# ---------- Pelajaran 2: tidur terus ----------
guai = word('guai', 'ぐあい', meaning='kondisi badan', english='how you feel (health)')
karada = word('karada', 'からだ', meaning='badan, tubuh', english='body')

GUAI_DOU = S('ぐあいはどうですか。', 'Bagaimana keadaanmu?', 'How are you feeling?', [DOU])
GUAI_WARUI = S('きのうからぐあいがよくないんです。', 'Sejak kemarin saya kurang enak badan.',
               "I've been feeling unwell since yesterday.", [NDESU])
NETE_BAKARI = S('かぜで、きのうから寝てばかりいます。', 'Karena flu, sejak kemarin saya tidur terus.',
                "I've had a cold, so I've done nothing but sleep since yesterday.", [TEBAKARI])
NONDA_BAKARI = S('くすりを飲んだばかりです。', 'Saya baru saja minum obat.', 'I just took some medicine.', [BAKARI])
KARADA_KI = S('からだに気をつけてください。', 'Jaga kesehatanmu baik-baik.', 'Take care of yourself.', [TE_KUDASAI])
KARADA_ITAI = S('ねつがあって、からだがいたいです。', 'Saya demam dan badan saya sakit.', 'I have a fever and my body aches.')
GEEMU_BAKARI = S('子どもはゲームをしてばかりいます。', 'Anak saya main gim terus.',
                 'My kid does nothing but play games.', [TEBAKARI])

CARD_TEBAKARI = card('Vてばかりいます',
                     'てばかりいます artinya terus saja melakukan satu hal, sering terdengar seperti mengeluh: かぜで、きのうから寝てばかりいます. Jangan tertukar dengan たばかりです, yang artinya baru saja: くすりを飲んだばかりです.',
                     "てばかりいます means doing just one thing all the time, often with a hint of complaint: かぜで、きのうから寝てばかりいます. Don't mix it up with たばかりです, which means you just did it: くすりを飲んだばかりです.",
                     [NETE_BAKARI, NONDA_BAKARI, GUAI_WARUI])

hotondo = word('hotondo', 'ほとんど', meaning='hampir (semua, tidak)', english='almost, hardly', pos='adv')
naoru = verb('naorimasu', 'なおる', 'なおる', 'u', 'sembuh', 'get better')

HOTONDO = S('きのうはほとんど食べていません。', 'Kemarin saya hampir tidak makan.', 'I barely ate anything yesterday.')
NAOTTA_KA = S('かぜはもうなおりましたか。', 'Apakah flumu sudah sembuh?', 'Is your cold better now?', [MOU, KA])
NAOTTEINAI = S('ねつはまだなおっていません。', 'Demam saya belum sembuh.', "My fever hasn't gone down yet.")
SUGU_NAOTTA = S('くすりを飲んだら、すぐなおりました。', 'Setelah minum obat, saya langsung sembuh.',
                'Once I took the medicine, I got better right away.', [TARA])
HOTONDO_NETE = S('きのうはほとんど寝てばかりいました。', 'Kemarin saya hampir seharian tidur terus.',
                 'Yesterday I did almost nothing but sleep.', [TEBAKARI])
NAORU_BA = S('ゆっくり休んだら、すぐなおりますよ。', 'Kalau istirahat yang cukup, kamu pasti cepat sembuh.',
             "If you get some rest, you'll be better soon.", [TARA])

masuku = word('masuku', 'マスク', meaning='masker', english='face mask', emoji='😷')
taionkei = word('taionkei', 'たいおんけい', meaning='termometer badan', english='thermometer', emoji='🌡️')

MASUKU = S('せきが出るときは、マスクをしてください。', 'Kalau batuk, tolong pakai masker.',
           'Please wear a mask when you cough.', [TOKI, TE_KUDASAI])
MASUKU_KATTA = S('駅の前の店でマスクを買いました。', 'Saya membeli masker di toko depan stasiun.',
                    'I bought face masks at the shop in front of the station.')
TAIONKEI_DOKO = S('たいおんけいはどこですか。', 'Termometernya di mana?', "Where's the thermometer?", [KA])
TAIONKEI_MIRU = S('たいおんけいを見ると、ねつがありました。', 'Waktu saya lihat termometernya, ternyata saya demam.',
                  'When I looked at the thermometer, I had a fever.')

lesson(
    lambda: sesi(new=[guai, karada], card=CARD_TEBAKARI,
                 sents=[GUAI_DOU, GUAI_WARUI, NETE_BAKARI, NONDA_BAKARI, KARADA_KI, KARADA_ITAI, GEEMU_BAKARI]),
    lambda: sesi(new=[hotondo, naoru],
                 sents=[HOTONDO, NAOTTA_KA, NAOTTEINAI, SUGU_NAOTTA, HOTONDO_NETE, NAORU_BA, GUAI_DOU,
                        NETE_BAKARI]),
    lambda: sesi(new=[masuku, taionkei],
                 sents=[MASUKU, MASUKU_KATTA, TAIONKEI_DOKO, TAIONKEI_MIRU, KARADA_ITAI, HOTONDO, NAOTTA_KA,
                        GEEMU_BAKARI]),
)


@exam_extra
def _r_guai(s):
    reply(s, 'Nenek Sato menengokmu yang sedang flu. Kamu menjawab pertanyaannya:',
          'Mrs. Sato checks on you while you have a cold. You answer her question:', GUAI_DOU, NETE_BAKARI,
          [MASUKU_KATTA, TAIONKEI_DOKO])


# ---------- Pelajaran 3: tanpa sarapan ----------
shinsatsu = word('shinsatsu', 'しんさつ', meaning='pemeriksaan dokter', english='medical examination')
hokenshou = word('hokenshou', 'ほけんしょう', meaning='kartu asuransi kesehatan', english='health insurance card',
                 emoji='💳')
zuni('vocab:tabemasu')
zuni('vocab:nomimasu')
zuni('vocab:wasuremasu')
zuni('vocab:nemasu')
zuni('vocab:mochimasu')

ASA_ZUNI = S('朝ごはんを食べずに来ました。', 'Saya datang tanpa sarapan.', 'I came without eating breakfast.', [ZUNI])
KUSURI_NAIDE = S('くすりを飲まないで寝てしまいました。', 'Saya ketiduran tanpa minum obat.',
                 'I fell asleep without taking my medicine.', [NAIDE_TANPA, TESHIMAU])
NOMANAIDE_KUDASAI = S('このくすりは、ごはんのまえに飲まないでください。', 'Obat ini jangan diminum sebelum makan.',
                      "Please don't take this medicine before meals.", [NAIDE])
SHINSATSU_MAE = S('しんさつのまえに、ほけんしょうを出してください。', 'Sebelum pemeriksaan, tolong serahkan kartu asuransi.',
                  'Please hand in your insurance card before the examination.', [TE_KUDASAI])
HOKEN_WASUREZU = S('ほけんしょうをわすれずに持って来てください。', 'Jangan lupa bawa kartu asuransi kesehatan.',
                   'Please remember to bring your health insurance card.', [ZUNI, TE_KUDASAI])
ISHA_IWARE = S('いしゃに、寝るまえにくすりを飲むように言われました。', 'Dokter bilang saya harus minum obat sebelum tidur.',
                'The doctor told me to take my medicine before bed.', [YOUNI_IWARE])
SHINSATSU_NANJI = S('しんさつは何時からですか。', 'Pemeriksaannya mulai jam berapa?', 'What time do examinations start?', [KA])

CARD_ZUNI = card('V(nai)ずに・Vないで',
                 'ずに dan ないで sama-sama berarti tanpa: 朝ごはんを食べずに来ました, くすりを飲まないで寝てしまいました. ずに terdengar sedikit lebih rapi, ないで lebih sering di obrolan. Bedakan dengan ないでください, yang berarti jangan: ごはんのまえに飲まないでください.',
                 "ずに and ないで both mean without: 朝ごはんを食べずに来ました, くすりを飲まないで寝てしまいました. ずに sounds a bit neater, ないで is more common in conversation. Don't confuse them with ないでください, which means don't: ごはんのまえに飲まないでください.",
                 [ASA_ZUNI, KUSURI_NAIDE, NOMANAIDE_KUDASAI])

shohousen = word('shohousen', 'しょほうせん', meaning='resep dokter', english='prescription', emoji='📄')
chuusha = word('chuusha', 'ちゅうしゃ', meaning='suntikan', english='injection, shot', emoji='💉')

SHOHOUSEN_MORATTA = S('しょほうせんをもらいました。', 'Saya menerima resep.', 'I got a prescription.')
SHOHOUSEN_MISETE = S('しょほうせんを見せて、くすりをもらいます。', 'Saya menunjukkan resep, lalu menerima obat.',
                     'I show the prescription and get my medicine.')
SHOHOUSEN_MOTAZU = S('しょほうせんを持たずに家を出てしまいました。', 'Saya keburu pergi tanpa membawa resep.',
                     'I went out without my prescription.', [ZUNI, TESHIMAU])
CHUUSHA_KIRAI = S('ちゅうしゃはきらいです。', 'Saya tidak suka disuntik.', "I don't like shots.")
CHUUSHA_SURU = S('きょうはちゅうしゃをしますか。', 'Apakah hari ini ada suntikan?', 'Will I get a shot today?', [KA])
CHUUSHA_NAIDE = S('ちゅうしゃをしないで、くすりだけでなおりました。', 'Saya sembuh hanya dengan obat, tanpa disuntik.',
                  'I got better with just medicine, without a shot.', [NAIDE_TANPA, DAKE])
NEZUNI = S('ゆうべは寝ずにべんきょうしました。', 'Semalam saya belajar tanpa tidur.', 'I studied all night without sleeping.',
           [ZUNI])

lesson(
    lambda: sesi(new=[shinsatsu, hokenshou], card=CARD_ZUNI,
                 sents=[ASA_ZUNI, KUSURI_NAIDE, NOMANAIDE_KUDASAI, SHINSATSU_MAE, HOKEN_WASUREZU, SHINSATSU_NANJI]),
    lambda: sesi(new=[shohousen, chuusha],
                 sents=[SHOHOUSEN_MORATTA, SHOHOUSEN_MISETE, SHOHOUSEN_MOTAZU, CHUUSHA_KIRAI, CHUUSHA_SURU,
                        CHUUSHA_NAIDE, NEZUNI, ISHA_IWARE]),
    lambda: sesi(sents=[HOKEN_WASUREZU, SHINSATSU_MAE, CHUUSHA_NAIDE, SHOHOUSEN_MOTAZU, KUSURI_NAIDE, NEZUNI,
                        SHINSATSU_NANJI, SUGU_NAOTTA]),
)


@exam_extra
def _s_asa(s):
    scene(s, 'Dokter mau mengambil darahmu dan bertanya apakah kamu sudah makan. Kamu menjawab:',
          "The doctor wants to take a blood sample and asks if you've eaten. You answer:", ASA_ZUNI,
          [CHUUSHA_KIRAI, SHOHOUSEN_MORATTA])


# ---------- Pelajaran 4: semoga lekas sembuh ----------
odaijini = word('odaijini', 'おだいじに', meaning='semoga lekas sembuh', english='get well soon', pos='exp')

ODAIJINI = S('じゃ、おだいじに。', 'Kalau begitu, semoga cepat sembuh.', 'Well then, feel better soon.')
KUSURI_DASHIMASU = S('くすりを出しますから、毎日飲んでください。', 'Saya beri obat, tolong diminum setiap hari.',
                     "I'll prescribe some medicine, so please take it every day.", [TE_KUDASAI])


def _r_odaijini(s):
    reply(s, 'Pemeriksaan selesai. Kamu berterima kasih ke dokter, lalu dokter menjawab:',
          'The examination is over. You thank the doctor, and the doctor replies:', KUSURI_DASHIMASU, ODAIJINI,
          [HAKIKE_ARU, CHUUSHA_SURU])


@exam_extra
def _s_odaijini(s):
    scene(s, 'Temanmu bilang ia sedang flu dan mau pulang lebih awal. Kamu bilang:',
          "Your friend says they have a cold and want to go home early. You say:", ODAIJINI,
          [NONDA_BAKARI, MASUKU_KATTA])


lesson(
    lambda: sesi(new=[odaijini],
                 sents=[ODAIJINI, KUSURI_DASHIMASU, GUAI_WARUI, SEKI_KOTO, HAKIKE_NAI, ASA_ZUNI],
                 extra=[_r_odaijini, _s_odaijini]),
    lambda: sesi(sents=[ODAIJINI, HANAMIZU, TAMANI_ZUTSUU, NETE_BAKARI, HOKEN_WASUREZU, TAIONKEI_MIRU, NAOTTA_KA],
                 extra=[_r_guai, _s_seki]),
    lambda: sesi(sents=[ODAIJINI, MEMAI_KOTO, HOTONDO, KUSURI_NAIDE, SHOHOUSEN_MISETE, MASUKU, KARADA_KI,
                        ISHA_IWARE],
                 extra=[_s_asa, _r_odaijini]),
)
kanji_form('byouin', '病院')
kanji_form('isha', '医者')
kanji_form('kusuri', '薬')
kanji_form('itai', '痛い')
kanji_form('karada', '体')
kanji('病', 'sakit, penyakit', 'illness', 'ビョウ', 'や(む)')
kanji('院', 'lembaga, gedung', 'institution', 'イン', '')
kanji('医', 'pengobatan', 'medicine (healing)', 'イ', '')
kanji('者', 'orang', 'person', 'シャ', 'もの')
kanji('薬', 'obat', 'medicine', 'ヤク', 'くすり')
kanji('痛', 'sakit, nyeri', 'pain', 'ツウ', 'いた(い)')
kanji('体', 'badan', 'body', 'タイ', 'からだ')
end_unit()

stage_exam(24)
