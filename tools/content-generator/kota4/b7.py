# Kota 4 (Kobe), Tahap 7 Santai dengan Teman (stage 28): Unit 13 (〜って kutipan dan "yang namanya", 〜っけ,
# 〜とか〜とか, 〜なんか) dan Unit 14 (〜みたいなN, 〜らしい khas, 〜っぽい, 〜がります・〜たがります).
from core import *
from t2 import NE, YO
from t4 import YA, ICHIBAN
from t5 import TAI, HOSHII, TE_IMASU
from t6 import FUTSUU, TAKOTO
from t7 import TO_IU, TOKI
from k1 import NDESU
from k3 import VOL, TEMIRU
from k5 import SOU_DENBUN, YOUDESU, RASHII

# =====================================================================================================
unit('k4-u13', 28, 'Bahasa Lisan', 'Casual Talk',
     'Ngobrol santai, mengutip omongan orang, dan memastikan ingatan',
     'Chat casually, quote people, and check your memory', [
         ('Katanya', 'I Heard', 'pola'),
         ('Apa ya tadi', 'What was it again', 'pola'),
         ('Kayak gitu', 'Stuff like that', 'pola'),
         ('Ketemu lagi', 'Catching up', 'cerita'),
     ])

gloss('って', 'って', 'katanya; yang namanya (santai)', 'they say; speaking of (casual)')
gloss('っけ', 'っけ', 'ya? (memastikan ingatan)', 'again? (checking memory)')
gloss('だっけ', 'だっけ', 'ya? (memastikan ingatan)', 'again? (checking memory)')
gloss('とか', 'とか', 'misalnya, dan lain-lain (santai)', 'like, and such (casual)')
gloss('何て', 'なんて', 'apa (namanya)', 'what (is it called)')

TTE = pattern('tte-inyou', '(biasa)って', 'katanya ~, (dia) bilang ~ (santai)', 'they say ~, (someone) said ~ (casual)',
              'おいしいって')
TTE_WA = pattern('tte-wadai', 'Nって', 'yang namanya N, soal N (santai)', 'speaking of N, this N (casual)',
                 'ちゅうかがいって、どこ')
KKE = pattern('kke', '(biasa)っけ', '~ ya? (memastikan ingatan)', '~ again? (checking memory)', 'なんじだっけ')
TOKA = pattern('toka', 'NとかNとか', 'misalnya N dan N (santai)', 'things like N and N (casual)',
               'ケーキとかパンとか')
NANKA = pattern('nanka', 'Nなんか', 'N gitu, misalnya N (santai)', 'N or something, like N (casual)',
                'コーヒーなんか、のまない')

# ---------- Pelajaran 1: katanya ----------
panya = word('panya', 'パン屋', 'パンや', meaning='toko roti', english='bakery', emoji='🥐')
keekiya = word('keekiya', 'ケーキ屋', 'ケーキや', meaning='toko kue', english='cake shop', emoji='🍰')

PANYA_SOU = S('あのパン屋はおいしいそうです。', 'Katanya toko roti itu enak.', 'I hear that bakery is good.',
              [SOU_DENBUN])
PANYA_TTE = S('あのパン屋、おいしいって。', 'Katanya toko roti itu enak, lho.', "That bakery's supposed to be good.",
              [TTE])
TOMO_TO_IU = S('友だちは、あしたはいそがしいと言いました。', 'Teman saya bilang besok dia sibuk.',
               'My friend said they were busy tomorrow.', [TO_IU])
TOMO_TTE = S('友だち、あしたはいそがしいって。', 'Temanku bilang besok dia sibuk.',
             "My friend says they're busy tomorrow.", [TTE])
KEEKIYA_YASUMI = S('ケーキ屋は、きょう休みだって。', 'Katanya toko kuenya hari ini tutup.',
                   "Apparently the cake shop's closed today.", [TTE])
KEEKIYA_DOKO = S('この近くに、ケーキ屋はありますか。', 'Di dekat sini ada toko kue?', 'Is there a cake shop near here?')
PANYA_ASA = S('パン屋は、朝早くから開いています。', 'Toko roti buka dari pagi-pagi.',
              'The bakery is open from early in the morning.', [TE_IMASU])

CARD_TTE = card('(biasa)って',
                'と言いました mengutip omongan orang dengan rapi: 友だちは、あしたはいそがしいと言いました. そうです artinya katanya: あのパン屋はおいしいそうです. Di obrolan santai keduanya cukup diganti って sesudah bentuk biasa: 友だち、あしたはいそがしいって. Sesudah kata benda dipakai だって: ケーキ屋は、きょう休みだって.',
                'と言いました quotes someone neatly: 友だちは、あしたはいそがしいと言いました. そうです means I hear: あのパン屋はおいしいそうです. In casual chat, both can be replaced by just って after the plain form: 友だち、あしたはいそがしいって. After a noun, use だって: ケーキ屋は、きょう休みだって.',
                [TOMO_TO_IU, TOMO_TTE, PANYA_SOU, PANYA_TTE])

chuukagai = word('chuukagai', 'ちゅうかがい', meaning='pecinan', english='Chinatown', emoji='🏮')
butaman = word('butaman', 'ぶたまん', meaning='bakpao isi daging babi', english='pork bun', emoji='🥟')
gaikoku = word('gaikoku', '外国', 'がいこく', meaning='luar negeri', english='foreign country, abroad', emoji='🌍')

CHUUKAGAI_WA = S('ちゅうかがいは、えきの近くです。', 'Pecinan dekat stasiun.', 'Chinatown is near the station.')
CHUUKAGAI_TTE = S('ちゅうかがいって、どこ？', 'Pecinan itu di mana, sih?', "Where's Chinatown, anyway?",
                  [TTE_WA, FUTSUU])
BUTAMAN_TTE = S('ぶたまんって、どんな食べもの？', 'Butaman itu makanan apa, sih?', "What's a butaman, anyway?",
                [TTE_WA, FUTSUU])
BUTAMAN_YUUMEI = S('ちゅうかがいのぶたまんは、有名です。', 'Butaman di Pecinan terkenal.',
                   "Chinatown's pork buns are famous.")
BUTAMAN_OISHII = S('ちゅうかがいのぶたまん、おいしいって。', 'Katanya butaman di Pecinan enak.',
                   "They say Chinatown's pork buns are good.", [TTE])
CHUUKAGAI_GAIKOKU = S('ちゅうかがいは、外国みたいですね。', 'Pecinan kayak di luar negeri, ya.',
                      'Chinatown feels like being abroad, huh.', [YOUDESU, NE])
CHUUKAGAI_IKOU = S('しゅうまつ、ちゅうかがいへ行こう。', 'Akhir pekan ini ayo ke Pecinan.', "Let's go to Chinatown this weekend.",
                   [VOL])

CARD_TTE_WA = card('Nって',
                   'は menandai topik: ちゅうかがいは、えきの近くです. Di obrolan santai, って sesudah kata benda juga menandai topik, sering untuk bertanya soal hal yang belum kamu kenal, seperti "yang namanya N itu": ちゅうかがいって、どこ？ ぶたまんって、どんな食べもの？',
                   'は marks the topic: ちゅうかがいは、えきの近くです. In casual chat, って after a noun marks the topic too, often to ask about something you don\'t know yet, like "this N thing": ちゅうかがいって、どこ？ ぶたまんって、どんな食べもの？',
                   [CHUUKAGAI_WA, CHUUKAGAI_TTE, BUTAMAN_TTE])

jitsuwa = word('jitsuwa', '実は', 'じつは', meaning='sebenarnya', english='actually, to tell the truth', pos='adv')

JITSUWA_BUTAMAN = S('実は、ぶたまんを食べたことがありません。', 'Sebenarnya saya belum pernah makan butaman.',
                    "Actually, I've never had a pork bun.", [TAKOTO])
JITSUWA_KEEKI = S('実は、このケーキはケーキ屋で買いました。', 'Sebenarnya kue ini saya beli di toko kue.',
                  'Actually, I bought this cake at a cake shop.')
JITSUWA_ASHITA = S('実は、あしたひっこすんです。', 'Sebenarnya besok saya pindahan.',
                   "Actually, I'm moving tomorrow.", [NDESU])

lesson(
    lambda: sesi(new=[panya, keekiya], card=CARD_TTE,
                 sents=[TOMO_TO_IU, TOMO_TTE, PANYA_SOU, PANYA_TTE, KEEKIYA_YASUMI, KEEKIYA_DOKO, PANYA_ASA]),
    lambda: sesi(new=[chuukagai, butaman, gaikoku], card=CARD_TTE_WA,
                 sents=[CHUUKAGAI_WA, CHUUKAGAI_TTE, BUTAMAN_TTE, BUTAMAN_YUUMEI, BUTAMAN_OISHII, CHUUKAGAI_GAIKOKU,
                        CHUUKAGAI_IKOU, PANYA_TTE]),
    lambda: sesi(new=[jitsuwa],
                 sents=[JITSUWA_BUTAMAN, JITSUWA_KEEKI, JITSUWA_ASHITA, CHUUKAGAI_GAIKOKU, BUTAMAN_OISHII, KEEKIYA_YASUMI, TOMO_TTE,
                        CHUUKAGAI_TTE, PANYA_ASA]),
)


@exam_extra
def _r_butaman(s):
    reply(s, 'Temanmu bertanya soal makanan khas Pecinan. Kamu menjawab:',
          'Your friend asks about the food Chinatown is known for. You answer:', BUTAMAN_TTE, BUTAMAN_YUUMEI,
          [KEEKIYA_DOKO, PANYA_ASA])


# ---------- Pelajaran 2: apa ya tadi ----------
yakusoku = word('yakusoku', 'やくそく', meaning='janji, janjian', english='promise, plans')
oshaberi = word('oshaberi', 'おしゃべり', meaning='ngobrol, mengobrol', english='chatting, chat')

YAKUSOKU_KA = S('やくそくは何時ですか。', 'Janjiannya jam berapa?', 'What time are we meeting?')
YAKUSOKU_KKE = S('やくそく、何時だっけ。', 'Janjiannya jam berapa, ya?', 'What time were we meeting again?', [KKE])
YAKUSOKU_ARU = S('あした、友だちとやくそくがあります。', 'Besok saya ada janji dengan teman.',
                 'I have plans with a friend tomorrow.')
OSHABERI_KAFE = S('カフェで、友だちとおしゃべりしました。', 'Saya ngobrol dengan teman di kafe.',
                  'I chatted with a friend at a café.')
OSHABERI_TANOSHII = S('友だちとのおしゃべりは、たのしいです。', 'Ngobrol dengan teman itu menyenangkan.',
                      'Chatting with friends is fun.')

CARD_KKE = card('(biasa)っけ',
                'か dipakai untuk bertanya hal yang memang belum kamu tahu: やくそくは何時ですか. っけ di ujung bentuk biasa dipakai untuk hal yang dulu kamu tahu tapi lupa, seperti "apa ya tadi": やくそく、何時だっけ. Sesudah kata benda dan kata sifat -na dipakai だっけ.',
                "か asks about something you really don't know: やくそくは何時ですか. っけ at the end of the plain form is for something you knew but forgot, like \"what was it again?\": やくそく、何時だっけ. After nouns and na-adjectives, use だっけ.",
                [YAKUSOKU_KA, YAKUSOKU_KKE, OSHABERI_KAFE])

majime = adj_na('majime', 'まじめ', meaning='serius, rajin', english='serious, earnest')

MISE_NAMAE_KKE = S('あの店、何て名前だっけ。', 'Toko itu namanya apa, ya?', 'What was that shop called again?', [KKE])
PANYA_NANJI_KKE = S('パン屋、何時からだっけ。', 'Toko roti buka dari jam berapa, ya?',
                    'What time does the bakery open again?', [KKE])
MAJIME_HITO = S('あの人は、まじめですね。', 'Orang itu serius, ya.', "That person's really earnest.", [NE])
MAJIME_BENKYOU = S('おとうとは、まじめにべんきょうしています。', 'Adik laki-laki saya belajar dengan serius.',
                   'My little brother is studying seriously.', [TE_IMASU])

yappari = word('yappari', 'やっぱり', meaning='memang, ternyata; nggak jadi', english='as expected; after all',
               pos='adv')

YAPPARI_PAN = S('やっぱり、こうべのパンはおいしいですね。', 'Memang roti Kobe enak, ya.',
                'Kobe bread really is good, just as they say.', [NE])
YAPPARI_IKANAI = S('やっぱり、きょうは行かない。', 'Nggak jadi deh, hari ini aku nggak pergi.',
                   "Actually, I'm not going today after all.", [FUTSUU])
YAKUSOKU_KYOU_KKE = S('やくそく、きょうだっけ。', 'Janjiannya hari ini, ya?', 'Were we meeting today?', [KKE])

lesson(
    lambda: sesi(new=[yakusoku, oshaberi], card=CARD_KKE,
                 sents=[YAKUSOKU_KA, YAKUSOKU_KKE, YAKUSOKU_ARU, OSHABERI_KAFE, OSHABERI_TANOSHII, TOMO_TTE]),
    lambda: sesi(new=[majime],
                 sents=[MISE_NAMAE_KKE, PANYA_NANJI_KKE, MAJIME_HITO, MAJIME_BENKYOU, YAKUSOKU_KKE, YAKUSOKU_ARU,
                        OSHABERI_KAFE]),
    lambda: sesi(new=[yappari],
                 sents=[YAPPARI_PAN, YAPPARI_IKANAI, YAKUSOKU_KYOU_KKE, MISE_NAMAE_KKE, MAJIME_HITO, OSHABERI_TANOSHII,
                        JITSUWA_BUTAMAN, BUTAMAN_OISHII]),
)


@exam_extra
def _s_namae(s):
    scene(s, 'Kamu ingat pernah ke sebuah toko, tapi lupa namanya. Kamu bertanya ke temanmu:',
          "You remember going to a shop, but you forgot its name. You ask your friend:", MISE_NAMAE_KKE,
          [YAKUSOKU_ARU, MAJIME_HITO])


# ---------- Pelajaran 3: kayak gitu ----------
suiitsu = word('suiitsu', 'スイーツ', meaning='makanan manis, dessert', english='sweets, desserts', emoji='🧁')
meccha = word('meccha', 'めっちゃ', meaning='banget (santai, khas Kansai)', english='super, really (casual, Kansai)',
              pos='adv')

KEEKI_YA_PAN = S('ケーキやパンを買いました。', 'Saya beli kue, roti, dan lain-lain.', 'I bought cake, bread, and so on.',
                 [YA])
TOKA_OOI = S('ケーキとかパンとか、おいしい店が多いって。', 'Katanya banyak toko enak, misalnya toko kue atau roti.',
             'They say there are lots of good shops, like for cake and bread.', [TOKA, TTE])
SUIITSU_TOKA = S('スイーツとかパンとか、いろいろ買いました。', 'Saya beli macam-macam, kayak makanan manis, roti, gitu.',
                 'I bought all sorts of stuff, like sweets and bread.', [TOKA])
SUIITSU_SUKI = S('わたしは、スイーツが好きです。', 'Saya suka makanan manis.', 'I love sweets.')
MECCHA_OISHII = S('このスイーツ、めっちゃおいしい！', 'Makanan manis ini enak banget!', 'These sweets are super good!',
                  [FUTSUU])
MECCHA_OOI = S('ちゅうかがい、めっちゃ人が多いね。', 'Pecinan rame banget orangnya, ya.', "Chinatown's packed, huh.",
               [FUTSUU, NE])

CARD_TOKA = card('NとかNとか',
                 'や menyebut beberapa contoh benda dengan rapi: ケーキやパンを買いました. とか artinya sama, tapi lebih santai, dan boleh dipakai di setiap contoh: スイーツとかパンとか、いろいろ買いました.',
                 'や lists a few example things neatly: ケーキやパンを買いました. とか means the same but sounds more casual, and can go after every example: スイーツとかパンとか、いろいろ買いました.',
                 [KEEKI_YA_PAN, SUIITSU_TOKA, TOKA_OOI])

nanka = word('nanka', 'なんか', meaning='entah kenapa; ~ gitu, misalnya', english='kind of; something like',
             pos='adv')

KOOHII_DOU = S('コーヒーはどうですか。', 'Bagaimana kalau kopi?', 'How about a coffee?')
KOOHII_NANKA = S('コーヒーなんか、飲まない？', 'Mau minum kopi atau apa gitu?', 'Wanna get a coffee or something?',
                 [NANKA, FUTSUU])
NANKA_TSUKARETA = S('きょうは、なんかつかれた。', 'Hari ini entah kenapa capek.', "I'm kind of tired today.", [FUTSUU])
BUTAMAN_NANKA = S('おみやげは、ぶたまんなんかどうですか。', 'Untuk oleh-oleh, butaman misalnya, bagaimana?',
                  'For a souvenir, how about something like pork buns?', [NANKA])

CARD_NANKA = card('Nなんか',
                  'Untuk menawarkan, kamu sudah bisa bilang コーヒーはどうですか. なんか sesudah kata benda membuat tawarannya lebih lunak, seperti "kopi atau apa gitu": コーヒーなんか、飲まない？ Di awal kalimat, なんか juga berarti entah kenapa: きょうは、なんかつかれた.',
                  'To offer something, you can already say コーヒーはどうですか. なんか after a noun softens the offer, like "coffee or something": コーヒーなんか、飲まない？ At the start of a sentence, なんか also means kind of, somehow: きょうは、なんかつかれた.',
                  [KOOHII_DOU, KOOHII_NANKA, NANKA_TSUKARETA])

SHASHIN_TOTTA = S('ちゅうかがいで、しゃしんをたくさんとりました。', 'Saya banyak foto-foto di Pecinan.',
                  'I took lots of photos in Chinatown.')
EIGA_TTE = S('あのえいが、おもしろいって。', 'Katanya film itu seru.', "That movie's supposed to be good.", [TTE])
EIGA_TOKA = S('しゅうまつは、えいがとか、かいものとか…。', 'Akhir pekan, ya nonton film, belanja, gitu deh.',
              'On weekends, I do stuff like movies and shopping.', [TOKA])

lesson(
    lambda: sesi(new=[suiitsu, meccha], card=CARD_TOKA,
                 sents=[KEEKI_YA_PAN, SUIITSU_TOKA, TOKA_OOI, SUIITSU_SUKI, MECCHA_OISHII, MECCHA_OOI]),
    lambda: sesi(new=[nanka], card=CARD_NANKA,
                 sents=[KOOHII_DOU, KOOHII_NANKA, NANKA_TSUKARETA, BUTAMAN_NANKA, TOKA_OOI, MECCHA_OISHII,
                        CHUUKAGAI_IKOU]),
    lambda: sesi(sents=[SHASHIN_TOTTA, EIGA_TTE, EIGA_TOKA, KOOHII_NANKA, SUIITSU_TOKA, MECCHA_OOI, YAPPARI_PAN,
                        PANYA_NANJI_KKE]),
)


@exam_extra
def _s_koohii(s):
    scene(s, 'Kamu dan temanmu capek jalan-jalan. Kamu mengajaknya istirahat minum:',
          "You and your friend are tired from walking around. You suggest a drink break:", KOOHII_NANKA,
          [SUIITSU_SUKI, KEEKIYA_DOKO])


# ---------- Pelajaran 4: ketemu lagi ----------
hisashiburi = word('hisashiburi', 'ひさしぶり', meaning='lama tidak bertemu, sudah lama', english='long time no see',
                   pos='exp')
maane = word('maane', 'まあね', meaning='yah, begitulah', english='yeah, more or less', pos='exp')

HISASHIBURI = S('ひさしぶり！元気？', 'Lama nggak ketemu! Apa kabar?', 'Long time no see! How are you?', [FUTSUU])
MAANE_GENKI = S('まあね。元気だよ。', 'Yah, begitulah. Baik kok.', "Yeah, I'm doing okay.", [FUTSUU, YO])
SHIGOTO_ISOGASHII = S('しごと、いそがしい？', 'Kerjaan sibuk?', 'Busy with work?', [FUTSUU])
MAANE_TANOSHII = S('まあね。でも、たのしいよ。', 'Yah, begitulah. Tapi seru kok.', "Kind of. But it's fun.",
                   [FUTSUU, YO])
HISASHIBURI_KAFE = S('ひさしぶりに、友だちとカフェでおしゃべりしました。',
                     'Setelah sekian lama, saya ngobrol lagi dengan teman di kafe.',
                     'For the first time in ages, I chatted with a friend at a café.')


def _r_hisashiburi(s):
    reply(s, 'Kamu bertemu teman lama di Pecinan. Dia menyapamu:', 'You run into an old friend in Chinatown. They say:',
          HISASHIBURI, MAANE_GENKI, [KEEKI_YA_PAN, YAKUSOKU_KA])


@exam_extra
def _r_isogashii(s):
    reply(s, 'Teman lamamu bertanya soal pekerjaanmu. Kamu bilang sibuk, tapi senang:',
          "Your old friend asks about your work. You say it's busy but fun:", SHIGOTO_ISOGASHII, MAANE_TANOSHII,
          [SUIITSU_SUKI, CHUUKAGAI_WA])


lesson(
    lambda: sesi(new=[hisashiburi, maane],
                 sents=[HISASHIBURI, MAANE_GENKI, SHIGOTO_ISOGASHII, MAANE_TANOSHII, HISASHIBURI_KAFE, TOKA_OOI],
                 extra=[_r_hisashiburi, _s_namae]),
    lambda: sesi(sents=[HISASHIBURI_KAFE, BUTAMAN_OISHII, YAKUSOKU_KKE, KOOHII_NANKA, JITSUWA_ASHITA, MECCHA_OISHII,
                        EIGA_TTE, CHUUKAGAI_TTE],
                 extra=[_r_butaman, _r_isogashii]),
    lambda: sesi(sents=[MAANE_TANOSHII, HISASHIBURI, SUIITSU_TOKA, MISE_NAMAE_KKE, JITSUWA_KEEKI, YAPPARI_IKANAI,
                        BUTAMAN_NANKA, SHASHIN_TOTTA],
                 extra=[_s_koohii, _r_hisashiburi]),
)
kanji_form('shashin', '写真')
kanji_form('eiga', '映画')
kanji_form('tanoshii', '楽しい')
kanji_form('isogashii', '忙しい')
kanji('写', 'menyalin, memotret', 'copy, photograph', 'シャ', 'うつ(す)')
kanji('真', 'benar, tepat', 'true, exact', 'シン', 'ま')
kanji('映', 'memantulkan, tayang', 'reflect, project', 'エイ', 'うつ(る)')
kanji('画', 'gambar', 'picture', 'ガ、カク', '')
kanji('楽', 'senang, mudah', 'fun, easy', 'ラク、ガク', 'たの(しい)')
kanji('忙', 'sibuk', 'busy', 'ボウ', 'いそが(しい)')
kanji('実', 'nyata, buah', 'real, fruit', 'ジツ', 'み')
end_unit()

# =====================================================================================================
unit('k4-u14', 28, 'Seperti dan Khas', 'Like and Typical',
     'Menggambarkan sifat orang dan benda, dan perasaan orang lain',
     "Describe what people and things are like, and how others feel", [
         ('Kayak', 'Like', 'pola'),
         ('Khas dan kesan', 'Typical and -ish', 'pola'),
         ('Perasaan orang lain', "Other people's feelings", 'pola'),
         ('Jalan-jalan di Kitano', 'A walk in Kitano', 'cerita'),
     ])

gloss('みたいな', 'みたいな', 'yang seperti (santai)', 'like (casual)')
gloss('らしい', 'らしい', 'khas, benar-benar seperti', 'typical of, very much like')
gloss('っぽい', 'っぽい', 'agak seperti, terkesan', '-ish, kind of like')
gloss('たがっています', 'たがっています', '(orang lain) ingin', '(someone else) wants to')
gloss('たがっていました', 'たがっていました', '(orang lain) ingin (lampau)', '(someone else) wanted to')

MITAINA = pattern('mitaina', 'NみたいなN', 'N yang seperti N (santai)', 'an N like N (casual)', 'ねこみたいなひと')
RASHII_K = pattern('rashii-tenkei', 'NらしいN', 'N yang khas N, benar-benar N', 'a typical N, very N-like',
                   'こどもらしいえ')
PPOI = pattern('ppoi', 'Nっぽい', 'terkesan N, agak seperti N', 'N-ish, kind of like N', 'こどもっぽい')
GARU = pattern('garu', '(A)がります・Vたがります', '(orang lain) merasa ~, ingin V', '(someone else) feels ~, wants to V',
               'おとうとはねこをこわがっています')

# ---------- Pelajaran 1: kayak ----------
purin = word('purin', 'プリン', meaning='puding', english='pudding', emoji='🍮')
ijinkan = word('ijinkan', 'いじんかん', meaning='rumah orang asing zaman dulu (Kitano)',
               english='old foreign residence (Kitano)', emoji='🏡')

AME_MITAI = S('あしたは雨みたいです。', 'Kayaknya besok hujan.', 'Looks like rain tomorrow.', [YOUDESU])
IJINKAN_MITAINA = S('いじんかんは、外国みたいな家です。', 'Ijinkan itu rumah yang kayak di luar negeri.',
                    'The ijinkan are houses that look like they belong abroad.', [MITAINA])
PURIN_MITAINA = S('プリンみたいなケーキを食べました。', 'Saya makan kue yang kayak puding.', 'I had a cake like a pudding.',
                  [MITAINA])
PURIN_YUUMEI = S('こうべのプリンは、有名です。', 'Puding Kobe terkenal.', 'Kobe pudding is famous.')
IJINKAN_TEMIRU = S('いじんかんへ行ってみたいです。', 'Saya ingin coba ke ijinkan.', "I'd like to visit the ijinkan.",
                   [TEMIRU, TAI])

CARD_MITAINA = card('NみたいなN',
                    'みたいです sesudah bentuk biasa artinya kayaknya: あしたは雨みたいです. みたいな sesudah kata benda lalu diikuti kata benda lain artinya yang seperti: いじんかんは、外国みたいな家です. Bentuk rapinya のような, tapi di obrolan lebih sering みたいな.',
                    'みたいです after the plain form means it seems: あしたは雨みたいです. みたいな after a noun, followed by another noun, means an N like: いじんかんは、外国みたいな家です. The formal version is のような, but みたいな is more common in chat.',
                    [AME_MITAI, IJINKAN_MITAINA, PURIN_MITAINA])

kazamidori = word('kazamidori', 'かざみどり', meaning='penunjuk arah angin berbentuk ayam',
                  english='weathercock', emoji='🐓')

KAZAMIDORI_ARU = S('あの家の上に、かざみどりがあります。', 'Di atas rumah itu ada penunjuk angin berbentuk ayam.',
                   "There's a weathercock on top of that house.")
KAZAMIDORI_ICHIBAN = S('いじんかんで、どの家がいちばん有名ですか。', 'Di antara ijinkan, rumah mana yang paling terkenal?',
                       'Which of the ijinkan is the most famous?', [ICHIBAN])
KAZAMIDORI_NO_IE = S('かざみどりの家が、いちばん有名です。', 'Rumah penunjuk angin ayam itu yang paling terkenal.',
                     'The weathercock house is the most famous.')
NEKO_MITAINA = S('いもうとは、ねこみたいな人です。', 'Adik perempuan saya orangnya kayak kucing.',
                 'My little sister is just like a cat.', [MITAINA])

fuku = word('fuku', 'ふく', meaning='baju, pakaian', english='clothes', emoji='👕')
hade = adj_na('hade', 'はで', meaning='mencolok, ramai (warna)', english='flashy, loud')

HADE_FUKU = S('はでなふくですね。', 'Bajunya mencolok, ya.', "That's a flashy outfit.", [NE])
HADE_SUKI = S('いもうとは、はでなふくが好きです。', 'Adik perempuan saya suka baju yang mencolok.',
              'My little sister likes flashy clothes.')
FUKU_KAITAI = S('新しいふくを買いたいです。', 'Saya ingin beli baju baru.', 'I want to buy some new clothes.', [TAI])
NATSU_HADE = S('なつは、はでなふくを着ます。', 'Waktu musim panas, saya pakai baju yang mencolok.',
               'In summer, I wear bright clothes.')

lesson(
    lambda: sesi(new=[purin, ijinkan], card=CARD_MITAINA,
                 sents=[AME_MITAI, IJINKAN_MITAINA, PURIN_MITAINA, PURIN_YUUMEI, IJINKAN_TEMIRU]),
    lambda: sesi(new=[kazamidori],
                 sents=[KAZAMIDORI_ARU, KAZAMIDORI_ICHIBAN, KAZAMIDORI_NO_IE, NEKO_MITAINA, IJINKAN_MITAINA,
                        PURIN_YUUMEI, IJINKAN_TEMIRU]),
    lambda: sesi(new=[fuku, hade],
                 sents=[HADE_FUKU, HADE_SUKI, FUKU_KAITAI, NATSU_HADE, PURIN_MITAINA, KAZAMIDORI_ARU, NEKO_MITAINA]),
)


@exam_extra
def _r_ijinkan(s):
    reply(s, 'Temanmu bertanya ijinkan itu seperti apa. Kamu menjawab:',
          'Your friend asks what the ijinkan are like. You answer:', KAZAMIDORI_ICHIBAN, KAZAMIDORI_NO_IE,
          [FUKU_KAITAI, AME_MITAI])


# ---------- Pelajaran 2: khas dan kesan ----------
seikaku = word('seikaku', 'せいかく', meaning='sifat, kepribadian', english='personality')
yasashii = adj_i('yasashii', 'やさしい', meaning='baik hati, lembut', english='kind, gentle')

AME_RASHII = S('あしたは雨らしいです。', 'Kabarnya besok hujan.', "Apparently it'll rain tomorrow.", [RASHII])
KODOMO_RASHII = S('子どもらしいふくですね。', 'Bajunya khas anak-anak, ya.', 'Those are such kid-like clothes.',
                  [RASHII_K, NE])
KOBE_RASHII = S('こうべらしい景色ですね。', 'Pemandangan khas Kobe, ya.', 'Such a Kobe-like view.', [RASHII_K, NE])
SEIKAKU_YASASHII = S('おとうとは、やさしいせいかくです。', 'Adik laki-laki saya sifatnya baik hati.',
                     'My little brother has a kind personality.')
TONARI_YASASHII = S('となりの人は、とてもやさしいです。', 'Tetangga sebelah baik sekali.',
                    'The person next door is really kind.')

CARD_RASHII_K = card('NらしいN',
                     'らしいです sesudah bentuk biasa artinya katanya: あしたは雨らしいです. らしい sesudah kata benda artinya khas atau benar-benar seperti N, dan biasanya pujian: こうべらしい景色ですね. 子どもらしいふく artinya baju yang memang cocok untuk anak.',
                     'らしいです after the plain form means apparently: あしたは雨らしいです. らしい after a noun means typical of N, or truly like an N, and is usually praise: こうべらしい景色ですね. 子どもらしいふく means clothes that really suit a kid.',
                     [AME_RASHII, KOBE_RASHII, KODOMO_RASHII])

otonashii = adj_i('otonashii', 'おとなしい', meaning='pendiam, kalem', english='quiet, calm (person, animal)')
jimi = adj_na('jimi', 'じみ', meaning='sederhana, tidak mencolok', english='plain, low-key')
iro = word('iro', '色', 'いろ', meaning='warna', english='color', emoji='🎨')

KODOMOPPOI = S('あの人は、ちょっと子どもっぽいです。', 'Orang itu agak kekanak-kanakan.',
               "That person's a bit childish.", [PPOI])
OTONASHII_KO = S('おとうとは、おとなしい子どもです。', 'Adik laki-laki saya anaknya pendiam.',
                 'My little brother is a quiet kid.')
OTONASHII_NEKO = S('このねこは、おとなしいせいかくです。', 'Kucing ini sifatnya kalem.', 'This cat has a calm nature.')
JIMI_FUKU = S('わたしは、じみな色のふくが好きです。', 'Saya suka baju yang warnanya kalem.', 'I like clothes in plain colors.')
OTONAPPOI = S('いもうとは、おとなっぽいふくを着ています。', 'Adik perempuan saya pakai baju yang terkesan dewasa.',
              'My little sister is wearing grown-up-looking clothes.', [PPOI, TE_IMASU])

CARD_PPOI = card('Nっぽい',
                 'らしい artinya memang khas N: 子どもらしいふく (baju yang pas untuk anak). っぽい artinya terkesan seperti N padahal bukan, dan sering terdengar kurang memuji: あの人は、ちょっと子どもっぽいです (orang dewasa yang kekanak-kanakan). おとなっぽい artinya terkesan dewasa.',
                 "らしい means truly typical of N: 子どもらしいふく (clothes that suit a kid). っぽい means it comes across like N even though it isn't, and often sounds less flattering: あの人は、ちょっと子どもっぽいです (an adult acting childish). おとなっぽい means grown-up-looking.",
                 [KODOMO_RASHII, KODOMOPPOI, OTONAPPOI])

oshare = adj_na('oshare', 'おしゃれ', meaning='modis, keren (penampilan)', english='stylish')
haru = word('haru', '春', 'はる', meaning='musim semi', english='spring', emoji='🌸')

OSHARE_KAFE = S('このカフェは、おしゃれですね。', 'Kafe ini keren, ya.', 'This café is so stylish.', [NE])
KOBE_OSHARE = S('こうべは、おしゃれな町です。', 'Kobe kota yang modis.', 'Kobe is a stylish city.')
HARU_RASHII = S('きょうは、春らしい天気ですね。', 'Cuacanya khas musim semi, ya.', 'Real spring weather today, huh.',
                [RASHII_K, NE])
HARU_FUKU = S('春は、明るい色のふくを着ます。', 'Waktu musim semi, saya pakai baju warna cerah.',
              'In spring, I wear bright colors.')

lesson(
    lambda: sesi(new=[seikaku, yasashii], card=CARD_RASHII_K,
                 sents=[AME_RASHII, KOBE_RASHII, KODOMO_RASHII, SEIKAKU_YASASHII, TONARI_YASASHII, HADE_FUKU]),
    lambda: sesi(new=[otonashii, jimi, iro], card=CARD_PPOI,
                 sents=[KODOMOPPOI, OTONASHII_KO, OTONASHII_NEKO, JIMI_FUKU, OTONAPPOI, SEIKAKU_YASASHII,
                        KODOMO_RASHII]),
    lambda: sesi(new=[oshare, haru],
                 sents=[OSHARE_KAFE, KOBE_OSHARE, HARU_RASHII, HARU_FUKU, JIMI_FUKU, TONARI_YASASHII, OTONAPPOI,
                        IJINKAN_MITAINA]),
)


@exam_extra
def _s_kodomoppoi(s):
    scene(s, 'Temanmu yang sudah dewasa marah karena hal kecil. Kamu berbisik ke temanmu yang lain:',
          'A grown-up friend gets upset over something tiny. You whisper to another friend:', KODOMOPPOI,
          [OSHARE_KAFE, HARU_RASHII])


# ---------- Pelajaran 3: perasaan orang lain ----------
hoshigarimasu = verb('hoshigarimasu', 'ほしがる', 'ほしがる', 'u', '(orang lain) ingin punya', '(someone else) wants')
kowagarimasu = verb('kowagarimasu', 'こわがる', 'こわがる', 'u', '(orang lain) takut', '(someone else) is scared of')

WATASHI_HOSHII = S('わたしは、新しいふくがほしいです。', 'Saya ingin punya baju baru.', 'I want new clothes.', [HOSHII])
IMOUTO_HOSHIGARU = S('いもうとは、新しいふくをほしがっています。', 'Adik perempuan saya ingin punya baju baru.',
                     'My little sister wants new clothes.', [GARU, TE_IMASU])
OTOUTO_KOWAGARU = S('おとうとは、ねこをこわがっています。', 'Adik laki-laki saya takut sama kucing.',
                    'My little brother is scared of cats.', [GARU, TE_IMASU])
INU_KOWAGARU = S('子どもは、大きい犬をこわがります。', 'Anak-anak takut pada anjing besar.',
                 'Kids are scared of big dogs.', [GARU])
IKITAI = S('わたしは、ちゅうかがいへ行きたいです。', 'Saya ingin ke Pecinan.', 'I want to go to Chinatown.', [TAI])
IKITAGARU = S('いもうとは、ちゅうかがいへ行きたがっています。', 'Adik perempuan saya ingin ke Pecinan.',
              'My little sister wants to go to Chinatown.', [GARU])

CARD_GARU = card('(A)がります・Vたがります',
                 'ほしいです dan たいです dipakai untuk keinginanmu sendiri: わたしは、新しいふくがほしいです. Untuk perasaan orang lain, yang hanya kelihatan dari luar, pangkal kata sifat diberi がります: いもうとは、新しいふくをほしがっています. Kata kerja jadi たがります: いもうとは、ちゅうかがいへ行きたがっています. Bendanya ditandai を, bukan が, dan biasanya dipakai bentuk ている.',
                 "ほしいです and たいです are for your own wishes: わたしは、新しいふくがほしいです. For someone else's feelings, which you can only see from outside, add がります to the adjective stem: いもうとは、新しいふくをほしがっています. Verbs become たがります: いもうとは、ちゅうかがいへ行きたがっています. The object takes を, not が, and the ている form is usual.",
                 [WATASHI_HOSHII, IMOUTO_HOSHIGARU, IKITAGARU])

iyagarimasu = verb('iyagarimasu', 'いやがる', 'いやがる', 'u', '(orang lain) tidak mau, tidak suka', '(someone else) hates')
hazukashigarimasu = verb('hazukashigarimasu', 'はずかしがる', 'はずかしがる', 'u', '(orang lain) malu',
                         '(someone else) is shy')

NEKO_IYAGARU = S('ねこは、おふろをいやがります。', 'Kucing nggak suka dimandikan.', 'Cats hate baths.', [GARU])
OTOUTO_IYAGARU = S('おとうとは、そうじをいやがっています。', 'Adik laki-laki saya ogah bersih-bersih.',
                   "My little brother doesn't want to clean.", [GARU, TE_IMASU])
HAZUKASHIGARU = S('おとうとは、しゃしんをとるとき、はずかしがります。', 'Adik laki-laki saya malu-malu kalau difoto.',
                  'My little brother gets shy when we take photos.', [GARU, TOKI])
SUGU_HAZUKASHIGARU = S('いもうとは、おとなしくて、すぐはずかしがります。',
                       'Adik perempuan saya pendiam dan gampang malu.', 'My little sister is quiet and gets shy easily.',
                       [GARU])

ningyou = word('ningyou', 'にんぎょう', meaning='boneka (pajangan)', english='doll', emoji='🪆')
aki = word('aki', '秋', 'あき', meaning='musim gugur', english='autumn', emoji='🍁')

NINGYOU_HOSHIGARU = S('いもうとは、かわいいにんぎょうをほしがっています。',
                      'Adik perempuan saya ingin punya boneka yang lucu.', 'My little sister wants a cute doll.',
                      [GARU, TE_IMASU])
NINGYOU_MITAINA = S('にんぎょうみたいなねこですね。', 'Kucingnya kayak boneka, ya.', "That cat looks just like a doll.",
                    [MITAINA, NE])
AKI_KOBE = S('秋のこうべは、きれいです。', 'Kobe di musim gugur indah.', 'Kobe is beautiful in autumn.')
AKI_RASHII = S('秋らしい色のふくですね。', 'Bajunya warnanya khas musim gugur, ya.', 'Those clothes have such autumn colors.',
               [RASHII_K, NE])
FUYU_JIMI = S('ふゆは、じみな色のふくが多いです。', 'Waktu musim dingin, banyak baju warna kalem.',
              'In winter, a lot of clothes come in plain colors.')

lesson(
    lambda: sesi(new=[hoshigarimasu, kowagarimasu], card=CARD_GARU,
                 sents=[WATASHI_HOSHII, IMOUTO_HOSHIGARU, OTOUTO_KOWAGARU, INU_KOWAGARU, IKITAI, IKITAGARU]),
    lambda: sesi(new=[iyagarimasu, hazukashigarimasu],
                 sents=[NEKO_IYAGARU, OTOUTO_IYAGARU, HAZUKASHIGARU, SUGU_HAZUKASHIGARU, IKITAGARU, OTOUTO_KOWAGARU,
                        OTONASHII_KO]),
    lambda: sesi(new=[ningyou, aki],
                 sents=[NINGYOU_HOSHIGARU, NINGYOU_MITAINA, AKI_KOBE, AKI_RASHII, FUYU_JIMI, NEKO_IYAGARU,
                        HAZUKASHIGARU, IMOUTO_HOSHIGARU]),
)


@exam_extra
def _s_kowagaru(s):
    scene(s, 'Tetanggamu mau mengelus kucing, tapi adikmu malah bersembunyi. Kamu menjelaskan:',
          'Your neighbor wants to pet the cat, but your little brother hides. You explain:', OTOUTO_KOWAGARU,
          [KOBE_OSHARE, PURIN_YUUMEI])


# ---------- Pelajaran 4: jalan-jalan di Kitano ----------
KITANO_SAMPO = S('春に、いもうととおとうととさんぽしました。', 'Di musim semi, saya jalan-jalan dengan kedua adik saya.',
                 'In spring, I went for a walk with my little sister and brother.')
IJINKAN_KIREI = S('いじんかんは、ほんとうに外国みたいです。', 'Ijinkan benar-benar kayak di luar negeri.',
                  'The ijinkan really feel like being abroad.', [YOUDESU])
PURIN_TABETAGARU = S('おとうとは、プリンを食べたがっていました。', 'Adik laki-laki saya ingin makan puding.',
                     'My little brother wanted to eat pudding.', [GARU])


def _r_purin(s):
    reply(s, 'Ibumu bertanya adikmu mau apa di toko kue. Kamu menjawab:',
          'Your mom asks what your little brother wants at the cake shop. You answer:', WATASHI_HOSHII,
          PURIN_TABETAGARU, [AKI_KOBE, KAZAMIDORI_ARU])


lesson(
    lambda: sesi(sents=[KITANO_SAMPO, IJINKAN_KIREI, PURIN_TABETAGARU, KAZAMIDORI_NO_IE, HARU_RASHII,
                        HAZUKASHIGARU, OSHARE_KAFE],
                 extra=[_r_purin, _r_ijinkan]),
    lambda: sesi(sents=[NINGYOU_MITAINA, KOBE_RASHII, OTONAPPOI, IMOUTO_HOSHIGARU, NATSU_HADE, FUYU_JIMI,
                        SEIKAKU_YASASHII, IJINKAN_TEMIRU],
                 extra=[_s_kodomoppoi, _s_kowagaru]),
    lambda: sesi(sents=[AKI_RASHII, KITANO_SAMPO, PURIN_MITAINA, NEKO_IYAGARU, JIMI_FUKU, IKITAGARU, OTONASHII_NEKO,
                        HADE_SUKI],
                 extra=[_r_purin, _s_kodomoppoi]),
)
kanji_form('natsu', '夏')
kanji_form('fuyu', '冬')
kanji_form('neko', '猫')
kanji_form('otouto', '弟')
kanji_form('imouto', '妹')
kanji('春', 'musim semi', 'spring', 'シュン', 'はる')
kanji('夏', 'musim panas', 'summer', 'カ', 'なつ')
kanji('秋', 'musim gugur', 'autumn', 'シュウ', 'あき')
kanji('冬', 'musim dingin', 'winter', 'トウ', 'ふゆ')
kanji('猫', 'kucing', 'cat', 'ビョウ', 'ねこ')
kanji('弟', 'adik laki-laki', 'younger brother', 'ダイ、テイ', 'おとうと')
kanji('妹', 'adik perempuan', 'younger sister', 'マイ', 'いもうと')
end_unit()

stage_exam(28)
