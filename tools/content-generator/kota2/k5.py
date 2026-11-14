# Kota 3 (Okayama), Tahap 5: Unit 9 (〜そうです kelihatannya, 〜すぎます, 〜やすい/にくい) dan Unit 10
# (〜そうです katanya, 〜ようです, 〜らしいです, 〜みたいです).
from core import *
from t2 import NE
from t6 import NAIDE
from k3 import KAMO, VOL

stage(13, 'Kelihatannya', 'It Looks Like',
      'Menilai dari penampilan, bilang terlalu, dan menyampaikan kabar.',
      'Judge by appearances, say "too", and pass on news.', 'kabar-angin')

gloss('みんな', 'みんな', 'semua orang', 'everyone')
gloss('外', 'そと', 'luar', 'outside')
gloss('へえ', 'へえ', 'wah, oh ya?', 'oh, really?')
gloss('どれ', 'どれ', 'yang mana (dari beberapa)', 'which one')
gloss('によると', 'によると', 'menurut', 'according to')
gloss('ようです', 'ようです', 'sepertinya', 'it seems')
gloss('みたいです', 'みたいです', 'kayaknya (santai)', 'seems like (casual)')
gloss('らしいです', 'らしいです', 'katanya, kabarnya', 'apparently, I hear')
gloss('だそうです', 'だそうです', 'katanya (begitu)', 'I hear (that it is)')
gloss('だれも', 'だれも', 'tidak seorang pun', 'nobody')

# =====================================================================================================
unit('k2-u9', 13, 'Kelihatannya Enak', 'Looks Tasty',
     'Menilai barang dari penampilannya, bilang terlalu, dan mudah atau susah dipakai',
     'Judge things by how they look, say "too", and say whether something is easy or hard to use', [
         ('Kelihatannya enak', 'Looks tasty', 'pola'),
         ('Terlalu mahal', 'Too expensive', 'pola'),
         ('Mudah dipakai', 'Easy to use', 'pola'),
         ('Memilih oleh-oleh', 'Picking souvenirs', 'cerita'),
     ])

SOU_LOOK = pattern('sou-mitame', '(sifat/pangkal V)そうです', 'kelihatannya ~', 'looks ~', 'おいしそうです')
SUGI = pattern('sugimasu', '(sifat/pangkal V)すぎます', 'terlalu ~', 'too ~', 'たかすぎます')
YASUI_NIKUI = pattern('yasui-nikui', '(pangkal V)やすい・にくい', 'mudah di-V, susah di-V', 'easy to V, hard to V',
                      'よみやすいです')

amai = adj_i('amai', 'あまい', meaning='manis', english='sweet', emoji='🍯')
omoi = adj_i('omoi', 'おもい', meaning='berat', english='heavy', emoji='🏋️')
karui = adj_i('karui', 'かるい', meaning='ringan', english='light', emoji='🪶')

for _a in ('vocab:oishii', 'vocab:omoi', 'vocab:takai', 'vocab:tanoshii', 'vocab:amai', 'vocab:isogashii',
           'vocab:karui', 'vocab:yasui'):
    adj_more(_a, 'sou')
    compound(_a, 'sou', 'です', 'kelihatannya {m}', 'looks {m}')
for _a in ('vocab:ookii', 'vocab:takai', 'vocab:karai', 'vocab:omoi', 'vocab:amai'):
    adj_more(_a, 'sugi')
    compound(_a, 'sugi', 'ます', 'terlalu {m}', 'too {m}')
compound('vocab:furimasu', 'stem', 'そうです', 'sepertinya akan {m}', 'looks like it will {m}')
compound('vocab:tabemasu', 'stem', 'すぎました', 'terlalu banyak {m}', '{m} too much')
compound('vocab:nomimasu', 'stem', 'すぎないでください', 'jangan terlalu banyak {m}', "don't {m} too much")
for _v, _how in (('vocab:yomimasu', 'yasui'), ('vocab:kakimasu', 'yasui'), ('vocab:tsukaimasu', 'yasui'),
                 ('vocab:wakarimasu', 'yasui'), ('vocab:mochimasu', 'yasui'), ('vocab:arukimasu', 'nikui'),
                 ('vocab:tsukaimasu', 'nikui'), ('vocab:tabemasu', 'nikui')):
    suffix = 'やすいです' if _how == 'yasui' else 'にくいです'
    compound(_v, 'stem', suffix, 'mudah di-{m}' if _how == 'yasui' else 'susah di-{m}',
             'easy to {m}' if _how == 'yasui' else 'hard to {m}')

# ---------- Pelajaran 1: kelihatannya enak ----------
OISHISOU = S('このケーキはおいしそうですね。', 'Kue ini kelihatannya enak, ya.', 'This cake looks delicious.',
             [SOU_LOOK, NE])
OMOSOU = S('そのかばんはおもそうですね。', 'Tas itu kelihatannya berat, ya.', 'That bag looks heavy.', [SOU_LOOK, NE])
TAKASOU = S('あのみせは高そうです。', 'Toko itu kelihatannya mahal.', 'That shop looks expensive.', [SOU_LOOK])
TANOSHISOU = S('みんなたのしそうですね。', 'Semuanya kelihatan senang, ya.', 'Everyone looks like they are having fun.',
               [SOU_LOOK, NE])
FURISOU = S('雨がふりそうです。', 'Sepertinya mau hujan.', 'It looks like rain.', [SOU_LOOK])
AMASOU = S('このももはあまそうです。', 'Persik ini kelihatannya manis.', 'This peach looks sweet.', [SOU_LOOK])
ISOGASHISOU = S('先生はいそがしそうです。', 'Gurunya kelihatannya sibuk.', 'The teacher looks busy.', [SOU_LOOK])
KARUSOU = S('このかばんはかるそうです。', 'Tas ini kelihatannya ringan.', 'This bag looks light.', [SOU_LOOK])

CARD_SOU = card('(sifat/pangkal V)そうです',
                'そうです setelah kata sifat tanpa い berarti kelihatannya: おいしい → おいしそうです. Setelah pangkal kata kerja berarti sepertinya akan terjadi: ふります → ふりそうです. いい jadi よさそうです.',
                'そうです after an adjective minus い means it looks: おいしい → おいしそうです. After a verb stem it means it looks like it will happen: ふります → ふりそうです. いい becomes よさそうです.',
                [OISHISOU, FURISOU])

lesson(
    lambda: sesi(new=[amai, omoi], card=CARD_SOU,
                 sents=[OISHISOU, OMOSOU, AMASOU, TAKASOU, FURISOU]),
    lambda: sesi(new=[karui],
                 sents=[KARUSOU, TANOSHISOU, ISOGASHISOU, FURISOU, OISHISOU, OMOSOU]),
    lambda: sesi(sents=[TAKASOU, AMASOU, TANOSHISOU, ISOGASHISOU, KARUSOU, OISHISOU, FURISOU]),
)


@exam_extra
def _s_furisou(s):
    scene(s, 'Langit gelap dan berawan. Kamu bilang ke temanmu.', 'The sky is dark and cloudy. You tell your friend.',
          FURISOU, [TANOSHISOU, TAKASOU])


# ---------- Pelajaran 2: terlalu mahal ----------
kare = word('karee', 'カレー', meaning='kari', english='curry', emoji='🍛')
KUTSU_OOKISUGI = S('このくつは大きすぎます。', 'Sepatu ini terlalu besar.', 'These shoes are too big.', [SUGI])
TAKASUGI = S('このかばんは高すぎます。', 'Tas ini terlalu mahal.', 'This bag is too expensive.', [SUGI])
TABESUGI = S('きのうは食べすぎました。', 'Kemarin saya makan terlalu banyak.', 'I ate too much yesterday.', [SUGI])
NOMISUGI = S('飲みすぎないでください。', 'Jangan minum terlalu banyak.', "Don't drink too much.", [SUGI])
KARASUGI = S('このカレーはちょっとからすぎます。', 'Kari ini agak terlalu pedas.', 'This curry is a bit too spicy.',
             [SUGI])
OMOSUGI = S('このにもつはおもすぎます。', 'Barang ini terlalu berat.', 'This luggage is too heavy.', [SUGI])
AMASUGI = S('このジュースはあますぎます。', 'Jus ini terlalu manis.', 'This juice is too sweet.', [SUGI])

CARD_SUGI = card('(sifat/pangkal V)すぎます',
                 'すぎます artinya terlalu. Kata sifat: buang い lalu tambah すぎます (高い → 高すぎます). Kata kerja: pangkal ます + すぎます (食べます → 食べすぎます).',
                 'すぎます means too much. Adjectives: drop い and add すぎます (高い → 高すぎます). Verbs: ます-stem + すぎます (食べます → 食べすぎます).',
                 [TAKASUGI, TABESUGI])

lesson(
    lambda: sesi(card=CARD_SUGI,
                 sents=[KUTSU_OOKISUGI, TAKASUGI, OMOSUGI, AMASUGI, TABESUGI]),
    lambda: sesi(new=[kare],
                 sents=[KARASUGI, NOMISUGI, TABESUGI, OMOSUGI, KUTSU_OOKISUGI, AMASOU]),
    lambda: sesi(sents=[AMASUGI, TAKASUGI, KARASUGI, NOMISUGI, OMOSOU, OISHISOU, KUTSU_OOKISUGI]),
)


@exam_extra
def _s_nomisugi(s):
    scene(s, 'Temanmu sudah minum banyak jus manis. Kamu menegurnya.',
          "Your friend has already had a lot of sweet juice. You tell them to slow down.", NOMISUGI,
          [TABESUGI, AMASOU])


# ---------- Pelajaran 3: mudah dipakai ----------
apuri = word('apuri', 'アプリ', meaning='aplikasi', english='app', emoji='📱')

YOMIYASUI = S('この本は読みやすいです。', 'Buku ini mudah dibaca.', 'This book is easy to read.', [YASUI_NIKUI])
KAKIYASUI = S('このペンは書きやすいです。', 'Pena ini enak dipakai menulis.', 'This pen is easy to write with.',
              [YASUI_NIKUI])
ARUKINIKUI = S('このくつはあるきにくいです。', 'Sepatu ini susah dipakai jalan.', 'These shoes are hard to walk in.',
               [YASUI_NIKUI])
CHIZU_WAKARIYASUI = S('このちずはわかりやすいです。', 'Peta ini mudah dipahami.', 'This map is easy to understand.',
                      [YASUI_NIKUI])
HASHI_TSUKAINIKUI = S('はしは使いにくいです。', 'Sumpit susah dipakai.', 'Chopsticks are hard to use.', [YASUI_NIKUI])
APURI_TSUKAIYASUI = S('このアプリは使いやすいです。', 'Aplikasi ini mudah dipakai.', 'This app is easy to use.',
                      [YASUI_NIKUI])
TABENIKUI = S('このおにぎりは大きくて、食べにくいです。', 'Onigiri ini besar, jadi susah dimakan.',
              "This rice ball is so big it's hard to eat.", [YASUI_NIKUI])
MOCHIYASUI = S('このかばんはかるくて、持ちやすいです。', 'Tas ini ringan, jadi mudah dibawa.',
               "This bag is light, so it's easy to carry.", [YASUI_NIKUI])

CARD_YASUI = card('(pangkal V)やすい・にくい',
                  'Pangkal ます + やすい artinya mudah di-V: 読みます → 読みやすい. + にくい artinya susah di-V: あるきます → あるきにくい. Keduanya berubah seperti kata sifat -i.',
                  'ます-stem + やすい means easy to V: 読みます → 読みやすい. + にくい means hard to V: あるきます → あるきにくい. Both work like i-adjectives.',
                  [YOMIYASUI, ARUKINIKUI])

# ---------- Paket kata bergambar ----------
doonatsu_w = word('doonatsu', 'ドーナツ', 'ドーナツ', 'donat', 'donut', '🍩')
aisu_w = word('aisu', 'アイス', 'アイス', 'es krim', 'ice cream', '🍨')
DOONATSU = S('ドーナツはおいしそうです。', 'Donat itu kelihatannya enak.', 'The donut looks tasty.', [SOU_LOOK])
AISU = S('アイスはあますぎます。', 'Es krimnya terlalu manis.', 'The ice cream is too sweet.', [SUGI])

lesson(
    lambda: sesi(new=[apuri, doonatsu_w, aisu_w], card=CARD_YASUI,
                 sents=[YOMIYASUI, KAKIYASUI, ARUKINIKUI, APURI_TSUKAIYASUI, CHIZU_WAKARIYASUI, DOONATSU, AISU]),
    lambda: sesi(sents=[HASHI_TSUKAINIKUI, TABENIKUI, MOCHIYASUI, YOMIYASUI, ARUKINIKUI, KARUSOU]),
    lambda: sesi(sents=[CHIZU_WAKARIYASUI, APURI_TSUKAIYASUI, MOCHIYASUI, KAKIYASUI, TABENIKUI, TAKASUGI,
                        HASHI_TSUKAINIKUI]),
)


@exam_extra
def _s_chizu(s):
    scene(s, 'Kamu menunjukkan peta yang jelas sekali ke temanmu.', 'You show your friend a really clear map.',
          CHIZU_WAKARIYASUI, [YOMIYASUI, ARUKINIKUI])


# ---------- Pelajaran 4: memilih oleh-oleh ----------
DORE_GA_II = S('どれがいいと思いますか。', 'Menurutmu yang mana yang bagus?', 'Which one do you think is good?')
KIBI_OISHISOU = S('このきびだんごはおいしそうですね。', 'Kibidango ini kelihatannya enak, ya.', 'These kibidango look tasty.',
                  [SOU_LOOK, NE])
CHOTTO_TAKASUGI = S('でも、ちょっと高すぎますね。', 'Tapi agak terlalu mahal, ya.', "But they're a bit too expensive.",
                    [SUGI, NE])
KORE_KUDASAI = S('じゃ、これをください。', 'Kalau begitu, saya ambil ini.', "Okay, I'll take this one.")


def _r_dore(s):
    reply(s, 'Temanmu bertanya oleh-oleh mana yang bagus. Kibidango itu kelihatannya enak:',
          'Your friend asks which souvenir is good. The kibidango look tasty:', DORE_GA_II, KIBI_OISHISOU,
          [ARUKINIKUI, NOMISUGI])


def _r_takasugi(s):
    reply(s, 'Temanmu bilang kibidango itu enak. Tapi harganya terlalu mahal:',
          'Your friend says the kibidango look good. But they cost too much:', KIBI_OISHISOU, CHOTTO_TAKASUGI,
          [FURISOU, YOMIYASUI])


def _s_mochiyasui(s):
    scene(s, 'Di toko kamu memilih tas karena ringan dan mudah dibawa.',
          'At the shop you pick a bag because it is light and easy to carry.', MOCHIYASUI, [OMOSUGI, TAKASOU])


lesson(
    lambda: sesi(sents=[DORE_GA_II, KIBI_OISHISOU, CHOTTO_TAKASUGI, KORE_KUDASAI, TAKASOU, AMASOU],
                 extra=[_r_dore, _r_takasugi, _s_mochiyasui]),
    lambda: sesi(sents=[MOCHIYASUI, OMOSUGI, KARUSOU, KUTSU_OOKISUGI, ARUKINIKUI, OMOSOU, DOONATSU, AISU],
                 extra=[_s_chizu, _s_nomisugi]),
    lambda: sesi(sents=[OISHISOU, TABESUGI, KARASUGI, TANOSHISOU, FURISOU, APURI_TSUKAIYASUI, DOONATSU, AISU],
                 extra=[_s_furisou, _r_dore]),
)
kanji_form('omoi', '重い')
kanji_form('karui', '軽い')
kanji('重', 'berat', 'heavy', 'ジュウ', 'おも(い)')
kanji('軽', 'ringan', 'light', 'ケイ', 'かる(い)')
end_unit()

# =====================================================================================================
unit('k2-u10', 13, 'Katanya', 'I Heard',
     'Menyampaikan kabar yang didengar dan menebak dari apa yang terlihat',
     'Pass on news you heard and guess from what you see', [
         ('Katanya besok hujan', 'Apparently it will rain', 'pola'),
         ('Sepertinya tutup', 'Looks like it is closed', 'pola'),
         ('Kabarnya ramai', 'I hear it is lively', 'pola'),
         ('Kabar festival', 'Festival news', 'cerita'),
     ])

SOU_DENBUN = pattern('sou-denbun', '(biasa)そうです', 'katanya ~', 'I hear that ~', 'あしたはあめだそうです')
YOUDESU = pattern('youdesu', '(biasa)ようです・みたいです', 'sepertinya ~', 'it seems ~', 'だれもいないようです')
RASHII = pattern('rashii', '(biasa)らしいです', 'kabarnya ~', 'apparently ~', 'おいしいらしいです')

ooi = adj_i('ooi', '多い', 'おおい', 'banyak', 'many, a lot', '👥')
compound('vocab:oishii', 'base', 'そうです', 'katanya {m}', "I hear it's {m}")
compound('vocab:arimasu', 'dict', 'そうです', 'katanya ada', 'I hear there is')
compound('vocab:kimasu', 'nai', 'そうです', 'katanya tidak {m}', "I hear (they) won't {m}")
compound('vocab:okuremasu', 'dict', 'そうです', 'katanya {m}', 'I hear it will {m}')
if 'potdict' not in VERBS['vocab:mimasu']:
    potential('vocab:mimasu')
compound('vocab:mimasu', 'potdict', 'そうです', 'katanya bisa {m}', 'I hear you can {m}')

# ---------- Pelajaran 1: katanya besok hujan ----------
uwasa = word('uwasa', 'うわさ', meaning='kabar burung, gosip', english='rumor', emoji='🗣️')

YOHOU_AME = S('天気よほうによると、あしたは雨だそうです。', 'Menurut prakiraan cuaca, katanya besok hujan.',
              'According to the forecast, it will rain tomorrow.', [SOU_DENBUN])
MOMO_OISHII_SOU = S('岡山のももはとてもおいしいそうです。', 'Katanya persik Okayama enak sekali.',
                    "I hear Okayama peaches are really good.", [SOU_DENBUN])
MATSURI_ARU = S('らいしゅう、おまつりがあるそうです。', 'Katanya minggu depan ada festival.',
                "I hear there's a festival next week.", [SOU_DENBUN])
HANABI_MIRARERU = S('花火も見られるそうです。', 'Katanya juga bisa lihat kembang api.',
                    'Apparently you can see fireworks too.', [SOU_DENBUN])
SENSEI_KONAI = S('先生は来ないそうです。', 'Katanya gurunya tidak datang.', "I hear the teacher isn't coming.",
                 [SOU_DENBUN])
DENSHA_OKURERU = S('ニュースによると、でんしゃがおくれるそうです。', 'Menurut berita, katanya keretanya terlambat.',
                   'According to the news, the trains will be delayed.', [SOU_DENBUN])
UWASA_HONTOU = S('そのうわさはほんとうですか。', 'Kabar itu benar?', 'Is that rumor true?')

CARD_DENBUN = card('(biasa)そうです (katanya)',
                   'そうです setelah bentuk biasa artinya katanya: 雨がふるそうです (katanya hujan). Kata benda memakai だ: 雨だそうです. Sumbernya bisa disebut dengan によると. Bedakan dengan おいしそうです (kelihatannya enak).',
                   'そうです after the plain form means I hear: 雨がふるそうです (I hear it will rain). Nouns take だ: 雨だそうです. Name the source with によると. Compare おいしそうです (looks tasty).',
                   [YOHOU_AME, MOMO_OISHII_SOU])

lesson(
    lambda: sesi(card=CARD_DENBUN,
                 sents=[YOHOU_AME, MOMO_OISHII_SOU, MATSURI_ARU, HANABI_MIRARERU, SENSEI_KONAI]),
    lambda: sesi(new=[uwasa],
                 sents=[DENSHA_OKURERU, UWASA_HONTOU, YOHOU_AME, MATSURI_ARU, SENSEI_KONAI, OISHISOU]),
    lambda: sesi(sents=[HANABI_MIRARERU, MOMO_OISHII_SOU, DENSHA_OKURERU, UWASA_HONTOU, FURISOU, MATSURI_ARU,
                        SENSEI_KONAI]),
)


@exam_extra
def _r_tenki(s):
    reply(s, 'Temanmu bertanya cuaca besok. Prakiraan cuaca bilang hujan:',
          'Your friend asks about tomorrow. The forecast says rain:', said('あしたの天気はどうでしょう。'), YOHOU_AME,
          [HANABI_MIRARERU, SENSEI_KONAI])


# ---------- Pelajaran 2: sepertinya tutup ----------
DAREMO_INAI = S('だれもいないようです。', 'Sepertinya tidak ada orang.', 'It seems nobody is here.', [YOUDESU])
MISE_SHIMATTE_YOU = S('みせはしまっているみたいです。', 'Kayaknya tokonya tutup.', 'Looks like the shop is closed.',
                      [YOUDESU])
NETSU_MITAI = S('ねつがあるみたいです。', 'Kayaknya saya demam.', 'I think I have a fever.', [YOUDESU])
NEMUI_MITAI = S('ねこはねむいみたいです。', 'Kucingnya kayaknya ngantuk.', 'The cat seems sleepy.', [YOUDESU])
AME_FUTTEIRU_YOU = S('外は雨がふっているようです。', 'Sepertinya di luar sedang hujan.', 'It seems to be raining outside.',
                     [YOUDESU])
CARD_YOUDESU = card('(biasa)ようです・みたいです',
                    'ようです menebak dari yang kamu lihat atau rasakan sendiri: だれもいないようです (sepertinya tidak ada orang). みたいです artinya sama, lebih santai, dipakai dengan teman.',
                    'ようです is a guess based on what you see or feel: だれもいないようです (it seems nobody is here). みたいです means the same but is more casual, used with friends.',
                    [DAREMO_INAI, MISE_SHIMATTE_YOU])

lesson(
    lambda: sesi(card=CARD_YOUDESU,
                 sents=[DAREMO_INAI, MISE_SHIMATTE_YOU, NETSU_MITAI, AME_FUTTEIRU_YOU, NEMUI_MITAI]),
    lambda: sesi(sents=[NEMUI_MITAI, AME_FUTTEIRU_YOU, DAREMO_INAI, NETSU_MITAI, MISE_SHIMATTE_YOU, YOHOU_AME]),
    lambda: sesi(sents=[MISE_SHIMATTE_YOU, NETSU_MITAI, DAREMO_INAI, SENSEI_KONAI, AME_FUTTEIRU_YOU, NEMUI_MITAI,
                        MATSURI_ARU]),
)


@exam_extra
def _s_shimatte(s):
    scene(s, 'Lampu toko mati dan pintunya tertutup. Kamu menebak.', "The shop's lights are off and the door is shut. You guess.",
          MISE_SHIMATTE_YOU, [DAREMO_INAI, NETSU_MITAI])


# ---------- Pelajaran 3: kabarnya ramai ----------
TENKI_II_RASHII = S('あしたは天気がいいらしいです。', 'Kabarnya besok cuacanya bagus.', 'Apparently the weather will be nice tomorrow.',
                    [RASHII])
RAAMEN_RASHII = S('あのみせのラーメンはおいしいらしいです。', 'Kabarnya ramen di toko itu enak.',
                  "Apparently that shop's ramen is good.", [RASHII])
NIGIYAKA_RASHII = S('おまつりはとてもにぎやからしいです。', 'Kabarnya festivalnya ramai sekali.',
                    "I hear the festival's really lively.", [RASHII])
HITO_OOI = S('おまつりは人が多いらしいです。', 'Kabarnya festivalnya ramai orang.', "I hear there'll be lots of people at the festival.",
             [RASHII])
EKI_DEKIRU = S('ここに新しい駅ができるらしいです。', 'Kabarnya di sini akan dibangun stasiun baru.',
               "Apparently they're building a new station here.", [RASHII])
HONTOU_KA = S('へえ、ほんとうですか。', 'Wah, benarkah?', 'Oh, really?')

CARD_RASHII = card('(biasa)らしいです',
                   'らしいです artinya kabarnya, dari hal yang didengar orang lain tapi belum pasti: おいしいらしいです. Kata benda dan kata sifat -na langsung + らしいです: にぎやからしいです.',
                   'らしいです means apparently, from something you heard but are not sure of: おいしいらしいです. Nouns and na-adjectives take らしいです directly: にぎやからしいです.',
                   [RAAMEN_RASHII, NIGIYAKA_RASHII])

# ---------- Paket kata bergambar ----------
hoshizora_w = word('hoshizora', 'ほしぞら', 'ほしぞら', 'langit berbintang', 'starry sky', '🌌')
takibi_w = word('takibi', 'たきび', 'たきび', 'api unggun', 'bonfire', '🔥')
HOSHIZORA = S('ほしぞらはきれいらしいです。', 'Kabarnya langit berbintangnya indah.', 'I hear the starry sky is beautiful.', [RASHII])
TAKIBI = S('たきびをするそうです。', 'Katanya mau bikin api unggun.', "I hear they're making a bonfire.", [SOU_DENBUN])

lesson(
    lambda: sesi(new=[ooi, hoshizora_w, takibi_w], card=CARD_RASHII,
                 sents=[TENKI_II_RASHII, RAAMEN_RASHII, NIGIYAKA_RASHII, HITO_OOI, HONTOU_KA, HOSHIZORA, TAKIBI]),
    lambda: sesi(sents=[EKI_DEKIRU, HONTOU_KA, RAAMEN_RASHII, HITO_OOI, UWASA_HONTOU, MATSURI_ARU]),
    lambda: sesi(sents=[NIGIYAKA_RASHII, TENKI_II_RASHII, EKI_DEKIRU, HITO_OOI, DAREMO_INAI, HANABI_MIRARERU,
                        MOMO_OISHII_SOU]),
)


@exam_extra
def _r_raamen(s):
    reply(s, 'Temanmu bilang ramen toko itu enak, katanya. Kamu terkejut:',
          "Your friend says they've heard that shop's ramen is good. You're surprised:", RAAMEN_RASHII, HONTOU_KA,
          [NETSU_MITAI, EKI_DEKIRU])


# ---------- Pelajaran 4: kabar festival ----------
MATSURI_IKOU = S('じゃ、いっしょに行こうよ。', 'Kalau begitu, ayo pergi bareng.', "Then let's go together.", [VOL])
AME_KAMO2 = said('雨がふるかもしれませんから、かさを持って行ったほうがいいです。')


def _r_matsuri(s):
    reply(s, 'Temanmu bilang katanya minggu depan ada festival. Kamu terkejut:',
          "Your friend says there's a festival next week. You're surprised:", MATSURI_ARU, HONTOU_KA,
          [MISE_SHIMATTE_YOU, NOMISUGI])


def _r_hanabi(s):
    reply(s, 'Temanmu bilang katanya juga ada kembang api. Kamu mengajaknya:',
          'Your friend says there will be fireworks too. You suggest going:', HANABI_MIRARERU, MATSURI_IKOU,
          [SENSEI_KONAI, NEMUI_MITAI])


def _s_ooi(s):
    scene(s, 'Kamu memperingatkan temanmu bahwa festivalnya akan ramai orang, katanya.',
          "You warn your friend that the festival will be crowded, from what you've heard.", HITO_OOI,
          [DAREMO_INAI, TENKI_II_RASHII])


lesson(
    lambda: sesi(sents=[MATSURI_ARU, HONTOU_KA, HANABI_MIRARERU, MATSURI_IKOU, HITO_OOI, NIGIYAKA_RASHII],
                 extra=[_r_matsuri, _r_hanabi, _s_ooi]),
    lambda: sesi(sents=[YOHOU_AME, TENKI_II_RASHII, AME_FUTTEIRU_YOU, DENSHA_OKURERU, UWASA_HONTOU, AME_KAMO2, HOSHIZORA, TAKIBI],
                 extra=[_r_tenki, _s_shimatte]),
    lambda: sesi(sents=[RAAMEN_RASHII, MISE_SHIMATTE_YOU, DAREMO_INAI, EKI_DEKIRU, SENSEI_KONAI, MOMO_OISHII_SOU, HOSHIZORA, TAKIBI],
                 extra=[_r_raamen, _s_ooi]),
)
kanji('多', 'banyak', 'many, a lot', 'タ', 'おお(い)')
kanji('思', 'berpikir', 'think', 'シ', 'おも(う)')
kanji('外', 'luar', 'outside', 'ガイ、ゲ', 'そと')
end_unit()

stage_exam(13)
