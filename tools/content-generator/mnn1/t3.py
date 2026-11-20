# Tahap 3: Unit 5 (bab 7, alat dan memberi-menerima) dan Unit 6 (bab 8 dan 9, kata sifat, suka, bisa).
from core import *
from t1 import KA, WD, JA, NO, SAN, KONO, KORE, DOKO, ARIGATOU_S
from t2 import (JINI, MASEN, MASHITA, MASENDESHITA, NE, YO, WO, DE_BASHO, E, TO_WITH, MASENKA,
                GOHAN_TABE, ISSHO_GOHAN)

stage(4, 'Memberi', 'Giving',
      'Alat, memberi dan menerima, dan kata sifat untuk menjelaskan benda dan tempat.',
      'Tools, giving and receiving, and adjectives to describe things and places.', 'aktif-harian')

# =====================================================================================================
unit('u5', 4, 'Memberi dan Menerima', 'Giving and Receiving',
     'Bilang pakai alat apa, memberi dan menerima barang, dan bertanya sudah atau belum',
     'Say what you use, give and receive things, and ask whether something is done yet', [
         ('Pakai apa?', 'With what?', 'pola'),
         ('Memberi dan menerima', 'Giving and receiving', 'pola'),
         ('Sudah atau belum?', 'Done yet?', 'pola'),
         ('Oleh-oleh', 'Souvenirs', 'cerita'),
     ])

collect_existing('vocab:okaasan', 'vocab:otousan')

# Bentuk kanji (tugas 19): mulai unit ini kata berikut ditulis dengan kanji, sebelumnya kana.
kanji_form('tomodachi', '友だち')
kanji_form('deguchi', '出口')
kanji_form('mise', '店')
kanji('友', 'teman', None, 'ユウ', 'とも')
kanji('口', 'mulut; pintu', 'mouth; opening', 'コウ、ク', 'くち')
kanji('店', 'toko', None, 'テン', 'みせ')

DE_TOOL = pattern('de-shudan', 'N(alat, bahasa)でVます', 'V dengan N, V dalam bahasa N', 'V with N, V in language N',
                  'はしでたべます')
GO_DE = pattern('go-de-nan', 'Nは〜語で何ですか', 'N dalam bahasa ~ apa?', 'What is N in ~?',
                'これはにほんごでなんですか')
AGERU = pattern('ni-agemasu', 'N(orang)にNをあげます', 'memberi N kepada orang', 'give N to someone',
                'ともだちにはなをあげます')
MORAU = pattern('ni-moraimasu', 'N(orang)にNをもらいます', 'menerima N dari orang', 'receive N from someone',
                'ともだちにはなをもらいます')
MOU = pattern('mou-mashita', 'もうVました', 'sudah V', 'have already V-ed', 'もうたべました')
spare('に', AGERU)

# ---------- Pelajaran 1: pakai apa? ----------
hashi = word('hashi', 'はし', meaning='sumpit', english='chopsticks', emoji='🥢')
supuun = word('supuun', 'スプーン', meaning='sendok', english='spoon', emoji='🥄')
kaku = verb('kakimasu', '書く', 'かく', 'u')
pasokon = word('pasokon', 'パソコン', meaning='komputer', english='computer', emoji='💻')
meeru = word('meeru', 'メール')
okuru = verb('okurimasu', 'おくる', 'おくる', 'u')
raamen = word('raamen', 'ラーメン', meaning='ramen', english='ramen', emoji='🍜')
yatai = word('yatai', 'やたい', meaning='warung tenda', english='food stall', emoji='🏮')
mentaiko = word('mentaiko', 'めんたいこ', meaning='mentaiko (telur ikan pedas)', english='mentaiko (spicy cod roe)')

HASHI_TABE = S('はしで食べます。', 'Saya makan pakai sumpit.', 'I eat with chopsticks.', [DE_TOOL])
SUPUUN_GOHAN = S('スプーンでごはんを食べます。', 'Saya makan nasi pakai sendok.', 'I eat rice with a spoon.', [DE_TOOL, WO])
NANDE_TABE = S('何で食べますか。', 'Anda makan pakai apa?', 'What do you eat with?', [DE_TOOL, KA])
EIGO_KAKI = S('えいごで書きます。', 'Saya menulis dalam bahasa Inggris.', 'I write in English.', [DE_TOOL])
NIHONGO_KAKI_Q = S('にほんごで書きますか。', 'Apakah Anda menulis dalam bahasa Jepang?', 'Do you write in Japanese?',
                   [DE_TOOL, KA])
HAI_NIHONGO = S('はい、にほんごで書きます。', 'Ya, saya menulis dalam bahasa Jepang.', 'Yes, I write in Japanese.', [DE_TOOL])
PC_MEERU = S('パソコンでメールを書きます。', 'Saya menulis surel pakai komputer.', 'I write emails on my computer.',
             [DE_TOOL, WO])
MEERU_OKURI = S('メールをおくります。', 'Saya mengirim surel.', 'I send an email.', [WO])
KINOU_MEERU = S('きのうたなかさんにメールをおくりました。', 'Kemarin saya mengirim surel ke Pak Tanaka.',
                'I sent Mr. Tanaka an email yesterday.', [WO, MASHITA])
NIHONGO_MEERU = S('にほんごでメールを書きました。', 'Saya menulis surel dalam bahasa Jepang.', 'I wrote an email in Japanese.',
                  [DE_TOOL, WO, MASHITA])
RAAMEN_HASHI = S('ラーメンをはしで食べます。', 'Saya makan ramen pakai sumpit.', 'I eat ramen with chopsticks.', [DE_TOOL, WO])
YATAI_RAAMEN = S('やたいでラーメンを食べます。', 'Saya makan ramen di warung tenda.', 'I eat ramen at a food stall.',
                 [DE_BASHO, WO])
YATAI_NANI = S('やたいで何を食べますか。', 'Anda makan apa di warung tenda?', 'What do you eat at the food stall?',
               [DE_BASHO, WO, KA])
KORE_NIHONGO_NAN = S('これはにほんごで何ですか。', 'Ini bahasa Jepangnya apa?', "What's this in Japanese?", [GO_DE])
HASAMI_DESU = S('めんたいこです。', 'Mentaiko.', "It's mentaiko.")
KORE_EIGO_NAN = S('これはえいごで何ですか。', 'Ini bahasa Inggrisnya apa?', "What's this in English?", [GO_DE])
KAMI_KIRI_Q = S('ラーメンは何で食べますか。', 'Ramen dimakan pakai apa?', 'What do you eat ramen with?', [DE_TOOL, KA])

CARD_DE_TOOL = card('N(alat, bahasa)でVます',
                    'で setelah alat atau bahasa artinya "pakai" atau "dalam": はしで pakai sumpit, えいごで dalam bahasa Inggris.',
                    'で after a tool or language means "with" or "in": はしで is with chopsticks, えいごで is in English.',
                    [HASHI_TABE, EIGO_KAKI])
CARD_GO_DE = card('Nは〜語で何ですか',
                  'Untuk menanyakan sebutan suatu benda dalam bahasa lain: これはにほんごで何ですか artinya "Ini bahasa Jepangnya apa?".',
                  'To ask what something is called in another language: これはにほんごで何ですか means "What\'s this in Japanese?".',
                  [KORE_NIHONGO_NAN, HASAMI_DESU])

lesson(
    lambda: sesi(new=[hashi, supuun, kaku], card=CARD_DE_TOOL,
                 sents=[HASHI_TABE, SUPUUN_GOHAN, NANDE_TABE, EIGO_KAKI, NIHONGO_KAKI_Q, HAI_NIHONGO]),
    lambda: sesi(new=[pasokon, meeru, okuru],
                 sents=[PC_MEERU, MEERU_OKURI, KINOU_MEERU, NIHONGO_MEERU, EIGO_KAKI, HASHI_TABE],
                 extra=[change(MEERU_OKURI, 'past')]),
    lambda: sesi(new=[yatai, mentaiko], card=CARD_GO_DE,
                 sents=[RAAMEN_HASHI, YATAI_RAAMEN, KORE_NIHONGO_NAN, HASAMI_DESU, KORE_EIGO_NAN, KAMI_KIRI_Q,
                        YATAI_NANI]),
)


_r_nande = R('Temanmu bertanya. Kamu makan pakai sumpit:', "Your friend asks. You're eating with chopsticks:", NANDE_TABE, HASHI_TABE, [SUPUUN_GOHAN, HASAMI_DESU])


# ---------- Pelajaran 2: memberi dan menerima ----------
ageru = verb('agemasu', 'あげる', 'あげる', 'ru', 'memberi', 'give')
morau = verb('moraimasu', 'もらう', 'もらう', 'u', 'menerima', 'receive')
purezento = word('purezento', 'プレゼント', meaning='hadiah', english='present, gift', emoji='🎁')
hana = word('hana', '花', 'はな', 'bunga', 'flower', '💐')
kasu = verb('kashimasu', 'かす', 'かす', 'u')
kariru = verb('karimasu', 'かりる', 'かりる', 'ru')
oshieru = verb('oshiemasu', 'おしえる', 'おしえる', 'ru')
narau = verb('naraimasu', 'ならう', 'ならう', 'u')

TOMO_HANA = S('ともだちに花をあげます。', 'Saya memberi bunga kepada teman.', 'I give flowers to a friend.', [AGERU, WO])
TANAKA_PURE = S('たなかさんにプレゼントをもらいました。', 'Saya menerima hadiah dari Pak Tanaka.', 'I got a present from Mr. Tanaka.',
                [MORAU, MASHITA])
DARE_AGE = S('だれに花をあげますか。', 'Anda memberi bunga kepada siapa?', 'Who are you giving the flowers to?', [AGERU, KA])
HAHA_AGE = S('リナさんにあげます。', 'Saya memberikannya kepada Mbak Rina.', "I'm giving them to Rina.", [AGERU, SAN])
DARE_MORAI = S('だれにもらいましたか。', 'Anda menerimanya dari siapa?', 'Who did you get it from?', [MORAU, MASHITA, KA])
KIM_MORAI = S('キムさんにもらいました。', 'Saya menerimanya dari Mas Kim.', 'I got it from Kim.', [MORAU, MASHITA])
PURE_AGE = S('やまださんにプレゼントをあげました。', 'Saya memberi hadiah kepada Bu Yamada.', 'I gave Ms. Yamada a present.',
             [AGERU, MASHITA])
KIM_PEN_KASHI = S('キムさんにかさをかしました。', 'Saya meminjamkan payung kepada Mas Kim.', 'I lent Kim an umbrella.', [AGERU, MASHITA])
TOMO_KASA_KARI = S('ともだちにかさをかりました。', 'Saya meminjam payung dari teman.', 'I borrowed an umbrella from a friend.',
                   [MORAU, MASHITA])
JISHO_KARI_Q = S('ほんをかりますか。', 'Apakah Anda mau meminjam buku?', 'Will you borrow a book?', [WO, KA])
HON_KASHI = S('リナさんにほんをかします。', 'Saya meminjamkan buku kepada Mbak Rina.', "I'm lending Rina a book.", [AGERU])
YAMADA_NARAI = S('やまださんににほんごをならいます。', 'Saya belajar bahasa Jepang dari Bu Yamada.',
                 'I learn Japanese from Ms. Yamada.', [MORAU])
RINA_OSHIE = S('リナさんにえいごをおしえます。', 'Saya mengajari Mbak Rina bahasa Inggris.', 'I teach Rina English.', [AGERU])
DARE_NARAI = S('だれににほんごをならいましたか。', 'Anda belajar bahasa Jepang dari siapa?', 'Who did you learn Japanese from?',
               [MORAU, MASHITA, KA])
SENSEI_NARAI = S('やまだせんせいにならいました。', 'Saya belajar dari Bu Guru Yamada.', 'I learned from Professor Yamada.',
                 [MORAU, MASHITA])

CARD_AGERU = card('N(orang)にNをあげます・もらいます',
                  'あげます memberi, もらいます menerima. Orangnya ditandai に: ともだちにあげます memberi kepada teman, ともだちにもらいます menerima dari teman.',
                  'あげます is give and もらいます is receive. The person is marked with に: ともだちにあげます is give to a friend, ともだちにもらいます is receive from a friend.',
                  [TOMO_HANA, TANAKA_PURE])
CARD_KASU = card('かします・かります・おしえます・ならいます',
                 'Pasangan yang sama: かします meminjamkan, かります meminjam, おしえます mengajari, ならいます belajar dari. Orangnya tetap ditandai に.',
                 'Same idea in pairs: かします lend, かります borrow, おしえます teach, ならいます learn from. The person is still marked with に.',
                 [KIM_PEN_KASHI, TOMO_KASA_KARI])

lesson(
    lambda: sesi(new=[ageru, morau, purezento], card=CARD_AGERU,
                 sents=[TANAKA_PURE, DARE_MORAI, KIM_MORAI, PURE_AGE, HAHA_AGE]),
    lambda: sesi(new=[hana, kasu, kariru], card=CARD_KASU,
                 sents=[TOMO_HANA, DARE_AGE, KIM_PEN_KASHI, TOMO_KASA_KARI, JISHO_KARI_Q, HON_KASHI],
                 extra=[change(TOMO_HANA, 'past')]),
    lambda: sesi(new=[oshieru, narau],
                 sents=[YAMADA_NARAI, RINA_OSHIE, DARE_NARAI, SENSEI_NARAI, TANAKA_PURE, KIM_PEN_KASHI]),
)


_r_morai = R('Temanmu bertanya soal hadiahmu. Hadiah itu dari Mas Kim:', 'Your friend asks about your present. It was from Kim:', DARE_MORAI, KIM_MORAI, [HAHA_AGE, PURE_AGE])


# ---------- Pelajaran 3: sudah atau belum? ----------
mou = word('mou', 'もう', meaning='sudah', english='already', pos='adv')
mada = word('mada', 'まだ', meaning='belum, masih', english='not yet, still', pos='adv')
hirugohan = word('hirugohan', 'ひるごはん')
korekara = word('korekara', 'これから', meaning='sebentar lagi, mulai sekarang', english='from now on, about to',
                pos='adv')
shukudai = word('shukudai', 'しゅくだい')
nimotsu = word('nimotsu', 'にもつ')
chichi = word('chichi', '父', 'ちち', emoji='👨')
haha = word('haha', '母', 'はは', emoji='👩')

MOU_HIRU_Q = S('もうひるごはんを食べましたか。', 'Apakah Anda sudah makan siang?', 'Have you had lunch yet?', [MOU, WO, KA])
HAI_MOU = S('はい、もう食べました。', 'Ya, saya sudah makan.', "Yes, I've already eaten.", [MOU])
IIE_MADA = S('いいえ、まだです。', 'Belum.', 'Not yet.')
KOREKARA_TABE = S('これから食べます。', 'Saya mau makan sekarang.', "I'm about to eat.")
MOU_HIRU = S('もうひるごはんを食べました。', 'Saya sudah makan siang.', "I've already had lunch.", [MOU, WO])
MOU_SHUKU_Q = S('もうしゅくだいをしましたか。', 'Apakah Anda sudah mengerjakan PR?', 'Have you done your homework yet?',
                [MOU, KA])
KOREKARA_SHUKU = S('いいえ、これからします。', 'Belum, saya mau mengerjakannya sekarang.', "No, I'm about to do it.")
MOU_NIMOTSU = S('もうにもつをおくりました。', 'Saya sudah mengirim paketnya.', "I've already sent the package.", [MOU, WO])
NIMOTSU_Q = S('もうにもつをおくりましたか。', 'Apakah Anda sudah mengirim paketnya?', 'Have you sent the package yet?',
              [MOU, WO, KA])
HAHA_MORAI = S('母にかばんをもらいました。', 'Saya menerima tas dari ibu.', 'I got a bag from my mom.', [MORAU, MASHITA])
CHICHI_MEERU = S('父にメールをおくりました。', 'Saya mengirim surel ke ayah.', 'I sent my dad an email.', [WO, MASHITA])
HAHA_HANA = S('母に花をあげました。', 'Saya memberi bunga kepada ibu.', 'I gave my mom flowers.', [AGERU, MASHITA])

CARD_MOU = card('もうVました・まだです',
                'もう artinya sudah. Untuk menjawab "belum", cukup bilang いいえ、まだです.',
                "もう means already. To answer \"not yet\", just say いいえ、まだです.",
                [MOU_HIRU_Q, IIE_MADA])

lesson(
    lambda: sesi(new=[mou, mada, hirugohan], card=CARD_MOU,
                 sents=[MOU_HIRU_Q, HAI_MOU, IIE_MADA, MOU_HIRU, TANAKA_PURE, HASHI_TABE]),
    lambda: sesi(new=[korekara, shukudai, nimotsu],
                 sents=[KOREKARA_TABE, MOU_SHUKU_Q, KOREKARA_SHUKU, MOU_NIMOTSU, NIMOTSU_Q, IIE_MADA]),
    lambda: sesi(new=[chichi, haha],
                 sents=[HAHA_MORAI, CHICHI_MEERU, HAHA_HANA, MOU_NIMOTSU, DARE_MORAI, YAMADA_NARAI],
                 extra=[change(CHICHI_MEERU, 'q')]),
)


_r_mou = R('Temanmu bertanya. Kamu belum makan siang:', "Your friend asks. You haven't had lunch yet:", MOU_HIRU_Q, IIE_MADA, [HAI_MOU, KOREKARA_SHUKU])


# ---------- Pelajaran 4: oleh-oleh ----------
omiyage = word('omiyage', 'おみやげ', meaning='oleh-oleh', english='souvenir', emoji='🛍️')
ryokou = word('ryokou', 'りょこう', meaning='perjalanan wisata', english='trip, travel', emoji='🧳')
okaasan = word('okaasan', 'お母さん', 'おかあさん')
otousan = word('otousan', 'お父さん', 'おとうさん')
douzo = word('douzo', 'どうぞ', pos='exp')
itadaki = word('itadakimasu', 'いただきます', meaning='selamat makan', english="let's eat (said before meals)", pos='exp')
gochisou = word('gochisousama', 'ごちそうさまでした', meaning='terima kasih atas makanannya',
                english='thanks for the meal', pos='exp')
daijoubu = adj_na('daijoubu', 'だいじょうぶ')

ITADAKI_S = S('いただきます。', 'Selamat makan.', "Let's eat.")
GOCHI_S = S('ごちそうさまでした。', 'Terima kasih atas makanannya.', 'Thank you for the meal.')
DAIJOUBU_S = S('だいじょうぶです。', 'Tidak apa-apa.', "It's okay.")
MIZU_DAIJOUBU = S('みずはだいじょうぶです。', 'Airnya tidak usah.', "I'm fine without water.")
OCHA_DOUZO = S('おちゃです。どうぞ。', 'Ini teh. Silakan.', "Here's some tea.")

OMIYAGE_DOUZO = S('おみやげです。どうぞ。', 'Ini oleh-oleh. Silakan.', 'This is a souvenir. Here you go.')
RYOKOU_OMIYAGE = S('りょこうのおみやげです。', 'Ini oleh-oleh dari perjalanan.', "It's a souvenir from my trip.", [NO])
OMIYAGE_KAI = S('おみやげをもらいました。', 'Saya menerima oleh-oleh.', 'I got a souvenir.', [MORAU, MASHITA])
OKAASAN_AGE = S('お母さんにおみやげをあげますか。', 'Apakah Anda memberi oleh-oleh kepada ibu Anda?',
                'Are you giving your mom a souvenir?', [AGERU, KA])
HAI_HAHA = S('はい、母にあげます。', 'Ya, saya memberikannya kepada ibu.', "Yes, I'm giving it to my mom.", [AGERU])
OTOUSAN_Q = S('お父さんに何をもらいましたか。', 'Anda menerima apa dari ayah Anda?', 'What did you get from your dad?',
              [MORAU, MASHITA, KA])
CHICHI_TOKEI = S('父にとけいをもらいました。', 'Saya menerima jam dari ayah.', 'I got a watch from my dad.', [MORAU, MASHITA])


_r_douzo = R('Temanmu memberimu oleh-oleh:', 'Your friend gives you a souvenir:', OMIYAGE_DOUZO, ARIGATOU_S, [IIE_MADA, OMIYAGE_KAI])


_r_mizu = R('Di warung, pelayan menawarimu air. Kamu sudah punya teh:', 'At the eatery, the staff offers you water. You already have tea:', OCHA_DOUZO, MIZU_DAIJOUBU, [GOCHI_S, IIE_MADA])


_s_omiyage = SC('Kamu memberi oleh-oleh kepada temanmu.', "You're giving a souvenir to your friend.", OMIYAGE_DOUZO, [OMIYAGE_KAI, ARIGATOU_S])


lesson(
    lambda: sesi(new=['vocab:tokei', douzo],
                 sents=[OMIYAGE_DOUZO, ARIGATOU_S, OMIYAGE_KAI, TOMO_HANA, PURE_AGE]),
    lambda: sesi(new=[ryokou, okaasan, otousan],
                 sents=[RYOKOU_OMIYAGE, OKAASAN_AGE, HAI_HAHA, OTOUSAN_Q, CHICHI_TOKEI, HAHA_MORAI]),
    lambda: sesi(new=[itadaki, gochisou, daijoubu],
                 sents=[ITADAKI_S, GOCHI_S, DAIJOUBU_S, MIZU_DAIJOUBU, OCHA_DOUZO, MOU_HIRU_Q, KOREKARA_TABE,
                        RYOKOU_OMIYAGE],
                 extra=[change(HAI_HAHA, 'neg')]),
)

# ---------- Tugas tambahan unit ini: dipilih otomatis per sesi sesuai kata yang sudah dikenal ----------
T_SPOON = SC('Kamu makan nasi dan tidak ada sumpit, hanya sendok. Kamu bilang ...',
             "You're eating rice and there are only spoons, no chopsticks. You say ...", SUPUUN_GOHAN, [HASHI_TABE, RAAMEN_HASHI])
T_CHOP = SC('Temanmu heran kamu pakai alat makan apa. Kamu makan pakai sumpit. Kamu bilang ...',
            'Your friend wonders what you eat with. It is chopsticks. You say ...', HASHI_TABE, [SUPUUN_GOHAN, NANDE_TABE])
T_JP_WRITE = R('Temanmu bertanya. Kamu menulis dalam bahasa Jepang:', 'Your friend asks. You write in Japanese:',
               NIHONGO_KAKI_Q, HAI_NIHONGO, [EIGO_KAKI, HASHI_TABE])
T_EN_WRITE = SC('Temanmu bertanya kamu menulis pakai bahasa apa. Kamu menulis dalam bahasa Inggris. Kamu bilang ...',
                'Your friend asks what language you write in. English. You say ...', EIGO_KAKI, [HAI_NIHONGO, HASHI_TABE])
T_ASK_WITH = SC('Kamu mau tahu temanmu makan pakai apa. Kamu bertanya ...', 'You want to know what your friend eats with. You ask ...',
                NANDE_TABE, [KAMI_KIRI_Q, SUPUUN_GOHAN])
T_RAMEN_Q = SC('Kamu mau tahu ramen dimakan pakai apa. Kamu bertanya ...', 'You want to know what ramen is eaten with. You ask ...',
               KAMI_KIRI_Q, [NANDE_TABE, YATAI_NANI])
T_YATAI = SC('Temanmu bertanya kamu makan di mana. Kamu makan ramen di warung tenda. Kamu bilang ...',
             'Your friend asks where you eat. Ramen at a food stall. You say ...', YATAI_RAAMEN, [RAAMEN_HASHI, YATAI_NANI])
T_FLOWER = SC('Kamu memberi bunga kepada temanmu. Kamu bilang ...', 'You give flowers to your friend. You say ...',
              TOMO_HANA, [HAHA_HANA, DARE_AGE])
T_WHO_FLOWER = R('Temanmu bertanya bunga itu untuk siapa. Untuk Mbak Rina:', 'Your friend asks who the flowers are for. For Rina:',
                 DARE_AGE, HAHA_AGE, [KIM_MORAI, TOMO_HANA])
T_FROM_KIM = R('Temanmu bertanya soal hadiahmu. Hadiah itu dari Mas Kim:', 'Your friend asks about your present. It was from Kim:',
               DARE_MORAI, KIM_MORAI, [HAHA_AGE, TOMO_KASA_KARI])
T_BORROW_UMB = SC('Kamu meminjam payung dari temanmu. Kamu bilang ...', 'You borrowed an umbrella from a friend. You say ...',
                  TOMO_KASA_KARI, [KIM_PEN_KASHI, TOMO_HANA])
T_LEND_BOOK = SC('Kamu meminjamkan buku kepada Mbak Rina. Kamu bilang ...', 'You lend Rina a book. You say ...',
                 HON_KASHI, [JISHO_KARI_Q, RINA_OSHIE])
T_TEACH = SC('Kamu mengajari Mbak Rina bahasa Inggris. Kamu bilang ...', 'You teach Rina English. You say ...',
             RINA_OSHIE, [YAMADA_NARAI, HON_KASHI])
T_LEARN_FROM = R('Temanmu bertanya kamu belajar dari siapa. Dari Bu Guru Yamada:', 'Your friend asks who you learn from. Ms. Yamada:',
                 DARE_NARAI, SENSEI_NARAI, [KIM_MORAI, HAHA_AGE])
T_ALREADY_EAT = SC('Temanmu bertanya kamu sudah makan siang. Sudah. Kamu bilang ...', 'Your friend asks if you ate lunch. You did. You say ...',
                   MOU_HIRU, [KOREKARA_TABE, IIE_MADA])
T_NOT_HW = R('Temanmu bertanya apakah PR-mu sudah selesai. Belum, kamu mau mengerjakannya sekarang:',
             "Your friend asks if your homework is done. Not yet, you're about to:", MOU_SHUKU_Q, KOREKARA_SHUKU,
             [HAI_MOU, IIE_MADA])
T_SENT_PKG = SC('Kamu bilang ke temanmu bahwa paketnya sudah kamu kirim.', 'You tell your friend you already sent the package.',
                MOU_NIMOTSU, [NIMOTSU_Q, KOREKARA_TABE])
T_MOM_BAG = SC('Temanmu memuji tasmu. Tas itu dari ibumu. Kamu bilang ...', 'Your friend compliments your bag. It is from your mom. You say ...',
               HAHA_MORAI, [CHICHI_MEERU, HAHA_HANA])
T_GIVE_MOM = R('Temanmu bertanya. Kamu memberi bunga kepada ibu:', 'Your friend asks. You gave flowers to your mom:',
               S('ともだちに花をあげましたか。', 'Apakah Anda memberi bunga kepada teman?', 'Did you give flowers to a friend?', [AGERU, MASHITA, KA]),
               HAHA_HANA, [CHICHI_MEERU, HAHA_MORAI])
T_ITADAKI = SC('Makanan sudah datang dan kamu mau mulai makan. Kamu bilang ...', 'The food has arrived and you are about to eat. You say ...',
               ITADAKI_S, [GOCHI_S, DAIJOUBU_S])
T_GOCHI = SC('Kamu selesai makan di kedai dan mau berterima kasih. Kamu bilang ...', "You've finished eating and want to say thanks. You say ...",
             GOCHI_S, [ITADAKI_S, DAIJOUBU_S])
T_NO_WATER = SC('Pelayan menawarimu air, tapi kamu sudah punya teh. Kamu bilang ...', 'The server offers you water, but you already have tea. You say ...',
                MIZU_DAIJOUBU, [OCHA_DOUZO, DAIJOUBU_S])
T_SOUVENIR_GIVE = SC('Kamu memberi oleh-oleh kepada temanmu. Kamu bilang ...', "You're giving a souvenir to your friend. You say ...",
                     OMIYAGE_DOUZO, [OMIYAGE_KAI, ARIGATOU_S])
T_SOUVENIR_FROM = SC('Temanmu bertanya itu oleh-oleh dari mana. Dari perjalananmu. Kamu bilang ...', 'Your friend asks where the souvenir is from. Your trip. You say ...',
                     RYOKOU_OMIYAGE, [OMIYAGE_KAI, OMIYAGE_DOUZO])
T_DAD_WATCH = R('Temanmu bertanya kamu menerima apa dari ayah. Sebuah jam:', 'Your friend asks what you got from your dad. A watch:',
                OTOUSAN_Q, CHICHI_TOKEI, [HAHA_MORAI, HAHA_HANA])

end_unit()

# =====================================================================================================
unit('u6', 4, 'Murah dan Tenang', 'Cheap and Quiet',
     'Menjelaskan benda dan tempat dengan kata sifat, termasuk bentuk tidaknya',
     'Describe things and places with adjectives, including how to say they are not', [
         ('Mahal atau murah?', 'Pricey or cheap?', 'pola'),
         ('Kota yang tenang', 'A quiet town', 'pola'),
         ('Latihan kata sifat', 'Adjective practice', 'campur'),
         ('Bagaimana kotanya?', "How's the town?", 'cerita'),
     ])

# Bentuk kanji (tugas 19): mulai unit ini kata berikut ditulis dengan kanji, sebelumnya kana.
kanji_form('namae', '名前')
kanji_form('onamae', 'お名前')

I_DESU = pattern('i-desu', 'Nは(い)です', 'N itu ~ (kata sifat -i)', 'N is ~ (i-adjective)', 'このくるまはたかいです')
I_NOUN = pattern('i-adj-noun', '(い) + N', 'kata sifat -i di depan benda', 'i-adjective before a noun', 'あたらしいかばん')
KUNAI = pattern('kunai', '(い)くないです', 'tidak ~ (kata sifat -i)', 'not ~ (i-adjective)', 'おもしろくないです')
NA_DESU = pattern('na-desu', 'Nは(な)です', 'N itu ~ (kata sifat -na)', 'N is ~ (na-adjective)', 'このはなはきれいです')
NA_NOUN = pattern('na-adj-noun', '(な)な + N', 'kata sifat -na di depan benda', 'na-adjective before a noun',
                  'しずかなまち')
DOU = pattern('dou-desuka', 'Nはどうですか', 'Bagaimana N?', 'How is N?', 'にほんごはどうですか')
TOTEMO = pattern('totemo-amari', 'とても・あまり', 'sangat, tidak begitu', 'very, not very', 'とてもおもしろいです')
GA_SUKI = pattern('ga-suki', 'Nがすきです', 'suka N', 'like N', 'おんがくがすきです')
GA_JOUZU = pattern('ga-jouzu', 'Nがじょうずです', 'pandai N', 'good at N', 'りょうりがじょうずです')
GA_WAKARU = pattern('ga-wakarimasu', 'Nがわかります', 'mengerti N', 'understand N', 'かんじがわかります')
GA_ARU = pattern('ga-arimasu', 'Nがあります', 'punya N, ada N', 'have N', 'じかんがあります')
KARA = pattern('kara-alasan', '〜から、〜', 'karena ~', 'because ~', 'いそがしいですから')
DONNA = pattern('donna', 'どんなN', 'N seperti apa', 'what kind of N', 'どんなえいがですか')
GA_DEMO = pattern('ga-shikashi', '〜が、〜', '~, tetapi ~', '~, but ~', 'むずかしいですが、おもしろいです')
form_pattern('adj', 'neg', KUNAI)
gloss('な', 'な', '(penghubung kata sifat -na)', '(na-adjective link)')
spare('が', GA_SUKI)
spare('な', NA_NOUN)
spare('から', KARA)

# ---------- Pelajaran 1: mahal atau murah? ----------
takai = adj_i('takai', '高い', 'たかい', 'mahal; tinggi', 'expensive; tall')
yasui = adj_i('yasui', '安い', 'やすい')
atarashii = adj_i('atarashii', '新しい', 'あたらしい')
ookii = adj_i('ookii', '大きい', 'おおきい', emoji=False)
chiisai = adj_i('chiisai', '小さい', 'ちいさい', emoji=False)
furui = adj_i('furui', '古い', 'ふるい')
oishii = adj_i('oishii', 'おいしい')
omoshiroi = adj_i('omoshiroi', 'おもしろい')
tsumaranai = adj_i('tsumaranai', 'つまらない')

KURUMA_TAKAI = S('このくるまは高いです。', 'Mobil ini mahal.', 'This car is expensive.', [KONO, I_DESU])
PEN_YASUI = S('このかさは安いです。', 'Payung ini murah.', 'This umbrella is cheap.', [KONO, I_DESU])
ATARASHII_PC_Q = S('それは新しいパソコンですか。', 'Apakah itu komputer baru?', 'Is that a new computer?', [I_NOUN, KA])
ATARASHII_KABAN = S('新しいかばんです。', 'Ini tas baru.', "It's a new bag.", [I_NOUN])
TAKAI_TOKEI_NE = S('高いとけいですね。', 'Jamnya mahal, ya.', "That's an expensive watch.", [I_NOUN, NE])
KABAN_OOKII = S('このかばんは大きいです。', 'Tas ini besar.', 'This bag is big.', [KONO, I_DESU])
CHIISAI_KURUMA = S('小さいくるまです。', 'Ini mobil kecil.', "It's a small car.", [I_NOUN])
GAKKOU_FURUI = S('この学校は古いです。', 'Sekolah ini tua.', 'This school is old.', [KONO, I_DESU])
PC_FURUI = S('わたしのパソコンは古いです。', 'Komputer saya sudah lama.', 'My computer is old.', [NO, I_DESU])
OOKII_EKI = S('大きい駅ですね。', 'Stasiunnya besar, ya.', "It's a big station, huh.", [I_NOUN, NE])
EIGA_OMOSHIROI = S('このえいがはおもしろいです。', 'Film ini seru.', 'This movie is fun.', [KONO, I_DESU])
HON_KUNAI = S('このほんはおもしろくないです。', 'Buku ini tidak menarik.', "This book isn't interesting.", [KONO, KUNAI])
GOHAN_OISHII = S('このごはんはおいしいです。', 'Nasi ini enak.', 'This rice is delicious.', [KONO, I_DESU])
TSUMARANAI_EIGA = S('つまらないえいがでした。', 'Filmnya membosankan.', 'It was a boring movie.', [I_NOUN])
TAKAKUNAI = S('このとけいは高くないです。', 'Jam ini tidak mahal.', "This watch isn't expensive.", [KONO, KUNAI])

CARD_I = card('Nは(い)です・(い) + N',
              'Kata sifat -i berakhiran い: 高い mahal. Bisa di akhir kalimat (このくるまは高いです) atau langsung di depan benda (高いくるま).',
              'i-adjectives end in い: 高い is expensive. They go at the end (このくるまは高いです) or right before a noun (高いくるま).',
              [KURUMA_TAKAI, ATARASHII_KABAN])
CARD_KUNAI = card('(い)くないです',
                  'Untuk bilang "tidak", ganti い terakhir dengan くない: 高い jadi 高くない.',
                  'To say "not", swap the last い for くない: 高い becomes 高くない.',
                  [HON_KUNAI, TAKAKUNAI])

lesson(
    lambda: sesi(new=[takai, yasui, atarashii], card=CARD_I,
                 sents=[KURUMA_TAKAI, PEN_YASUI, ATARASHII_PC_Q, ATARASHII_KABAN, TAKAI_TOKEI_NE]),
    lambda: sesi(new=[ookii, chiisai, furui],
                 sents=[KABAN_OOKII, CHIISAI_KURUMA, GAKKOU_FURUI, PC_FURUI, OOKII_EKI, PEN_YASUI]),
    lambda: sesi(new=[oishii, omoshiroi, tsumaranai], card=CARD_KUNAI,
                 sents=[EIGA_OMOSHIROI, HON_KUNAI, GOHAN_OISHII, TSUMARANAI_EIGA, TAKAKUNAI, KABAN_OOKII],
                 extra=[change(KURUMA_TAKAI, 'neg')]),
)


_s_takai = SC('Harga jam itu tinggi sekali. Kamu kaget.', 'That watch is really pricey. You are surprised.', TAKAI_TOKEI_NE, [PEN_YASUI, TAKAKUNAI])


# ---------- Pelajaran 2: kota yang tenang ----------
kirei = adj_na('kirei', 'きれい')
shizuka = adj_na('shizuka', 'しずか')
nigiyaka = adj_na('nigiyaka', 'にぎやか')
machi = word('machi', 'まち', meaning='kota', english='town', emoji='🏙️')
kanji_form('machi', '町')
kanji('町', 'kota kecil', 'town', 'チョウ', 'まち')
yuumei = adj_na('yuumei', '有名', 'ゆうめい')
shinsetsu = adj_na('shinsetsu', 'しんせつ')
totemo = word('totemo', 'とても', pos='adv')
amari = word('amari', 'あまり', pos='adv')
dou = word('dou', 'どう', pos='q')

HANA_KIREI = S('この花はきれいです。', 'Bunga ini indah.', 'These flowers are pretty.', [KONO, NA_DESU])
KIREI_HANA = S('きれいな花ですね。', 'Bunganya indah, ya.', 'What pretty flowers.', [NA_NOUN, NE])
EKI_NIGIYAKA = S('駅はにぎやかです。', 'Stasiunnya ramai.', 'The station is lively.', [NA_DESU])
SHIZUKA_KYOU = S('しずかなみせです。', 'Ini toko yang tenang.', "It's a quiet shop.", [NA_NOUN])
KYOU_SHIZUKA_Q = S('そのみせはしずかですか。', 'Apakah toko itu tenang?', 'Is that shop quiet?', [NA_DESU, KA])
MACHI_SHIZUKA = S('わたしのまちはしずかです。', 'Kota saya tenang.', 'My town is quiet.', [NO, NA_DESU])
YAMADA_SHINSETSU = S('やまださんはしんせつです。', 'Bu Yamada ramah.', 'Ms. Yamada is kind.', [SAN, NA_DESU])
YUUMEI_MACHI_Q = S('有名なまちですか。', 'Apakah ini kota terkenal?', 'Is it a famous town?', [NA_NOUN, KA])
SHINSETSU_SENSEI = S('しんせつなせんせいです。', 'Gurunya baik hati.', "She's a kind teacher.", [NA_NOUN])
MACHI_NEG = S('このまちはしずかじゃないです。', 'Kota ini tidak tenang.', "This town isn't quiet.", [KONO, JA])
NIHONGO_DOU = S('にほんごはどうですか。', 'Bagaimana bahasa Jepang?', "How's Japanese?", [DOU])
TOTEMO_OMOSHIROI = S('とてもおもしろいです。', 'Sangat menarik.', "It's really interesting.", [TOTEMO])
AMARI_TAKAKUNAI = S('あまり高くないです。', 'Tidak begitu mahal.', "It's not very expensive.", [TOTEMO, KUNAI])
MACHI_TOTEMO = S('このまちはとてもきれいです。', 'Kota ini sangat indah.', 'This town is very pretty.', [KONO, TOTEMO])
AMARI_SHIZUKA_NEG = S('あまりしずかじゃないです。', 'Tidak begitu tenang.', "It's not very quiet.", [TOTEMO, JA])
MACHI_DOU = S('まちはどうですか。', 'Bagaimana kotanya?', "How's the town?", [DOU])

CARD_NA = card('Nは(な)です・(な)な + N',
               'Kata sifat -na seperti きれい dan しずか memakai です di akhir kalimat, dan な kalau ada di depan benda: しずかなまち.',
               'na-adjectives like きれい and しずか take です at the end, and な before a noun: しずかなまち.',
               [HANA_KIREI, KIREI_HANA])
CARD_TOTEMO = card('とても・あまり・どう',
                   'とても artinya sangat. あまり dipakai dengan bentuk negatif, artinya tidak begitu. どうですか untuk bertanya bagaimana.',
                   'とても means very. あまり goes with a negative and means not very. どうですか asks how something is.',
                   [NIHONGO_DOU, AMARI_TAKAKUNAI])

lesson(
    lambda: sesi(new=[kirei, shizuka, nigiyaka], card=CARD_NA,
                 sents=[HANA_KIREI, KIREI_HANA, EKI_NIGIYAKA, SHIZUKA_KYOU, KYOU_SHIZUKA_Q]),
    lambda: sesi(new=[machi, yuumei, shinsetsu],
                 sents=[MACHI_SHIZUKA, YAMADA_SHINSETSU, YUUMEI_MACHI_Q, SHINSETSU_SENSEI, MACHI_NEG, KIREI_HANA],
                 extra=[change(EKI_NIGIYAKA, 'neg')]),
    lambda: sesi(new=[totemo, amari, dou], card=CARD_TOTEMO,
                 sents=[NIHONGO_DOU, TOTEMO_OMOSHIROI, AMARI_TAKAKUNAI, MACHI_TOTEMO, AMARI_SHIZUKA_NEG, MACHI_DOU]),
)


_r_dou = R('Temanmu bertanya. Menurutmu bahasa Jepang seru sekali:', 'Your friend asks. You think Japanese is really fun:', NIHONGO_DOU, TOTEMO_OMOSHIROI, [AMARI_TAKAKUNAI, MACHI_NEG])


# ---------- Pelajaran 3: latihan kata sifat ----------
_r_pc = R('Temanmu bertanya soal komputermu. Komputermu sudah lama:', 'Your friend asks about your computer. It is old:', ATARASHII_PC_Q, PC_FURUI, [ATARASHII_KABAN, CHIISAI_KURUMA])


_r_machi_dou = R('Temanmu bertanya soal kotamu. Kotamu cantik sekali:', 'Your friend asks about your town. It is really pretty:', MACHI_DOU, MACHI_TOTEMO, [MACHI_NEG, EKI_NIGIYAKA])


_r_shizuka = R('Temanmu bertanya. Toko itu agak ramai:', 'Your friend asks. That shop is a bit busy:', KYOU_SHIZUKA_Q, AMARI_SHIZUKA_NEG, [SHIZUKA_KYOU, HANA_KIREI])


lesson(
    lambda: sesi(sents=[KURUMA_TAKAI, PEN_YASUI, ATARASHII_KABAN, KABAN_OOKII, CHIISAI_KURUMA, GAKKOU_FURUI, PC_FURUI,
                        OOKII_EKI, TAKAKUNAI, ATARASHII_PC_Q]),
    lambda: sesi(sents=[EIGA_OMOSHIROI, HON_KUNAI, GOHAN_OISHII, TSUMARANAI_EIGA, HANA_KIREI, KIREI_HANA,
                        EKI_NIGIYAKA, SHIZUKA_KYOU, KYOU_SHIZUKA_Q, MACHI_SHIZUKA],
                 extra=[change(GOHAN_OISHII, 'neg')]),
    lambda: sesi(sents=[YAMADA_SHINSETSU, YUUMEI_MACHI_Q, SHINSETSU_SENSEI, MACHI_NEG, NIHONGO_DOU, TOTEMO_OMOSHIROI,
                        AMARI_TAKAKUNAI, MACHI_TOTEMO, AMARI_SHIZUKA_NEG, MACHI_DOU]),
)


# ---------- Pelajaran 4: bagaimana kotanya? ----------
_s_hana = SC('Kamu melihat bunga yang cantik di taman dan bilang ke temanmu.', 'You see some pretty flowers in the park and say so to your friend.', KIREI_HANA, [HANA_KIREI, SHIZUKA_KYOU])


_s_eki = SC('Kamu baru sampai di stasiun yang sangat besar dan kagum.', 'You just arrived at a huge station and are amazed.', OOKII_EKI, [EKI_NIGIYAKA, GAKKOU_FURUI])


_s_sensei = SC('Kamu bercerita ke temanmu bahwa gurumu yang baru baik hati.', 'You tell your friend that your new teacher is kind.', SHINSETSU_SENSEI, [YUUMEI_MACHI_Q, TSUMARANAI_EIGA])


_s_eiga = SC('Kamu baru selesai menonton film yang membosankan dan bercerita ke temanmu.', 'You just watched a boring movie and tell your friend about it.', TSUMARANAI_EIGA, [EIGA_OMOSHIROI, TOTEMO_OMOSHIROI])


lesson(
    lambda: sesi(sents=[MACHI_DOU, MACHI_TOTEMO, MACHI_SHIZUKA, MACHI_NEG, YUUMEI_MACHI_Q, OOKII_EKI, EKI_NIGIYAKA]),
    lambda: sesi(sents=[NIHONGO_DOU, TOTEMO_OMOSHIROI, AMARI_TAKAKUNAI, SHINSETSU_SENSEI, YAMADA_SHINSETSU,
                        TAKAI_TOKEI_NE, TAKAKUNAI]),
    lambda: sesi(sents=[EIGA_OMOSHIROI, TSUMARANAI_EIGA, HON_KUNAI, GOHAN_OISHII, KYOU_SHIZUKA_Q, AMARI_SHIZUKA_NEG,
                        SHIZUKA_KYOU]),
)


# ---------- Tugas tambahan unit ini ----------
T_EXPENSIVE_CAR = SC('Kamu melihat mobil di dealer dan harganya sangat tinggi. Kamu bilang ...', 'You see a car at a dealership and the price is very high. You say ...',
                     KURUMA_TAKAI, [KABAN_OOKII, PEN_YASUI])
T_CHEAP_UMB = SC('Kamu menemukan payung dengan harga murah. Kamu bilang ke temanmu ...', 'You find an umbrella at a cheap price. You tell your friend ...',
                 PEN_YASUI, [KURUMA_TAKAI, GAKKOU_FURUI])
T_NEW_BAG = SC('Temanmu bertanya tas apa itu. Tas itu baru. Kamu bilang ...', 'Your friend asks about your bag. It is new. You say ...',
               ATARASHII_KABAN, [CHIISAI_KURUMA, TAKAI_TOKEI_NE])
T_BIG_BAG = SC('Kamu melihat tasmu yang sangat besar dan bilang ...', 'You look at your very large bag and say ...',
               KABAN_OOKII, [PC_FURUI, ATARASHII_KABAN])
T_SMALL_CAR = SC('Temanmu bertanya mobilmu besar atau kecil. Mobilmu kecil. Kamu bilang ...', 'Your friend asks if your car is big or small. Small. You say ...',
                 CHIISAI_KURUMA, [KURUMA_TAKAI, ATARASHII_KABAN])
T_OLD_SCHOOL = SC('Kamu melihat gedung sekolah yang sudah tua. Kamu bilang ...', 'You look at a very old school building. You say ...',
                  GAKKOU_FURUI, [KABAN_OOKII, KURUMA_TAKAI])
T_OLD_PC = R('Temanmu bertanya soal komputermu. Komputermu sudah lama:', 'Your friend asks about your computer. It is old:',
             ATARASHII_PC_Q, PC_FURUI,
             [ATARASHII_KABAN, KABAN_OOKII])
T_FUN_MOVIE = SC('Kamu baru nonton film yang seru dan bilang ke temanmu ...', 'You just saw a fun movie and tell your friend ...',
                 EIGA_OMOSHIROI, [HON_KUNAI, TSUMARANAI_EIGA])
T_BORING_BOOK = SC('Kamu baru baca buku yang tidak menarik. Kamu bilang ...', "You just read a book that isn't interesting. You say ...",
                   HON_KUNAI, [EIGA_OMOSHIROI, GOHAN_OISHII])
T_TASTY = SC('Kamu makan nasi di kedai dan rasanya enak. Kamu bilang ...', 'You eat rice at a diner and it tastes good. You say ...',
             GOHAN_OISHII, [TAKAKUNAI, EIGA_OMOSHIROI])
T_NOT_PRICEY = SC('Temanmu bertanya jam ini mahal atau tidak. Jam ini tidak mahal. Kamu bilang ...', "Your friend asks if the watch is pricey. It isn't. You say ...",
                  TAKAKUNAI, [TAKAI_TOKEI_NE, KURUMA_TAKAI])
T_PRETTY_FLOWERS = SC('Kamu melihat bunga yang indah di taman. Kamu bilang ...', 'You see pretty flowers in the park. You say ...',
                      HANA_KIREI, [EKI_NIGIYAKA, SHIZUKA_KYOU])
T_LIVELY_STATION = SC('Kamu sampai di stasiun yang ramai sekali. Kamu bilang ...', 'You arrive at a very lively station. You say ...',
                      EKI_NIGIYAKA, [HANA_KIREI, MACHI_SHIZUKA])
T_QUIET_SHOP = SC('Kamu masuk toko kecil yang tenang dan bilang ke temanmu ...', 'You walk into a quiet little shop and tell your friend ...',
                  SHIZUKA_KYOU, [KIREI_HANA, EKI_NIGIYAKA])
T_KIND_TEACHER = SC('Kamu bercerita ke temanmu bahwa Bu Yamada orang yang ramah. Kamu bilang ...', 'You tell your friend that Ms. Yamada is kind. You say ...',
                    YAMADA_SHINSETSU, [SHINSETSU_SENSEI, MACHI_SHIZUKA])
T_MY_TOWN = SC('Temanmu bertanya soal kotamu. Kotamu tenang. Kamu bilang ...', 'Your friend asks about your town. It is quiet. You say ...',
               MACHI_SHIZUKA, [MACHI_NEG, MACHI_TOTEMO])
T_FAMOUS_Q = SC('Kamu mau tahu apakah kota ini terkenal. Kamu bertanya ...', 'You want to know if this town is famous. You ask ...',
                YUUMEI_MACHI_Q, [MACHI_DOU, KYOU_SHIZUKA_Q])
T_HOW_TOWN = SC('Kamu mau tahu bagaimana kota temanmu. Kamu bertanya ...', "You want to know what your friend's town is like. You ask ...",
                MACHI_DOU, [NIHONGO_DOU, YUUMEI_MACHI_Q])
T_VERY_PRETTY = SC('Kamu bilang ke temanmu bahwa kota ini sangat indah.', 'You tell your friend this town is very pretty.',
                   MACHI_TOTEMO, [MACHI_NEG, AMARI_TAKAKUNAI])
T_NOT_VERY_QUIET = R('Temanmu bertanya apakah kotamu tenang. Tidak begitu tenang:', "Your friend asks if your town is quiet. Not very quiet:",
                     KYOU_SHIZUKA_Q, AMARI_SHIZUKA_NEG, [MACHI_SHIZUKA, TOTEMO_OMOSHIROI])

end_unit()

stage_exam(4)
checkpoint(4)

stage(5, 'Suka', 'Likes',
      'Bilang suka, pandai, mengerti, punya, alasannya, lalu menjelaskan letak benda dan orang.',
      'Say what you like, are good at, understand, and have, give reasons, then say where things and people are.',
      'jago-cerita')

# =====================================================================================================
unit('u6b', 5, 'Suka dan Bisa', 'Likes and Skills',
     'Bilang suka, pandai, mengerti, punya, dan alasannya',
     'Say what you like, what you are good at, what you understand and have, and why', [
         ('Suka dan pandai', 'Likes and skills', 'pola'),
         ('Kenapa?', 'Why?', 'pola'),
         ('Latihan suka dan alasan', 'Likes and reasons practice', 'campur'),
         ('Hobimu apa?', "What's your hobby?", 'cerita'),
     ])


# ---------- Pelajaran 3: suka dan pandai ----------
suki = adj_na('suki', 'すき', meaning='suka', english='like')
kanji_form('suki', '好き')
kanji('好', 'suka', None, 'コウ', 'す（き）、この（む）')
kirai = adj_na('kirai', 'きらい', meaning='benci, tidak suka', english='dislike, hate')
ongaku = word('ongaku', 'おんがく')
jouzu = adj_na('jouzu', 'じょうず', meaning='pandai, jago', english='good at')
kanji_form('jouzu', '上手')
heta = adj_na('heta', 'へた', meaning='payah, tidak pandai', english='bad at')
kanji_form('heta', '下手')
ryouri = word('ryouri', 'りょうり')
wakaru = verb('wakarimasu', 'わかる', 'わかる', 'u', 'mengerti', 'understand')
kanji_w = word('kanji', 'かんじ')
sukoshi = word('sukoshi', 'すこし', meaning='sedikit', english='a little', pos='adv')
kanji_form('sukoshi', '少し')
kanji('少', 'sedikit', None, 'ショウ', 'すく（ない）、すこ（し）')

ONGAKU_SUKI = S('おんがくがすきです。', 'Saya suka musik.', 'I like music.', [GA_SUKI])
SAKKAA_SUKI_Q = S('サッカーがすきですか。', 'Apakah Anda suka sepak bola?', 'Do you like soccer?', [GA_SUKI, KA])
HAI_TOTEMO_SUKI = S('はい、とてもすきです。', 'Ya, saya sangat suka.', 'Yes, I really like it.', [TOTEMO])
SHUKUDAI_KIRAI = S('しゅくだいがきらいです。', 'Saya benci PR.', 'I hate homework.', [GA_SUKI])
EIGA_SUKI_Q = S('えいががすきですか。', 'Apakah Anda suka film?', 'Do you like movies?', [GA_SUKI, KA])
ONGAKU_KIRAI_NEG = S('おんがくはきらいじゃないです。', 'Saya tidak benci musik.', "I don't dislike music.", [JA])
RINA_RYOURI = S('リナさんはりょうりがじょうずです。', 'Mbak Rina pandai memasak.', 'Rina is good at cooking.',
                [SAN, GA_JOUZU])
W_RYOURI_HETA = S('わたしはりょうりがへたです。', 'Saya payah dalam memasak.', "I'm bad at cooking.", [GA_JOUZU])
KIM_SAKKAA = S('キムさんはサッカーがじょうずですね。', 'Mas Kim jago sepak bola, ya.', "Kim is good at soccer, isn't he?",
               [SAN, GA_JOUZU, NE])
NIHONGO_JOUZU = S('にほんごがじょうずですね。', 'Bahasa Jepang Anda bagus, ya.', 'Your Japanese is good.', [GA_JOUZU, NE])
RYOURI_SUKI = S('りょうりがすきです。', 'Saya suka memasak.', 'I like cooking.', [GA_SUKI])
KANJI_WAKARU_Q = S('かんじがわかりますか。', 'Apakah Anda mengerti kanji?', 'Do you understand kanji?', [GA_WAKARU, KA])
SUKOSHI_WAKARU = S('すこしわかります。', 'Saya sedikit mengerti.', 'I understand a little.')
NIHONGO_SUKOSHI = S('にほんごがすこしわかります。', 'Saya sedikit mengerti bahasa Jepang.', 'I understand a little Japanese.',
                    [GA_WAKARU])
EIGO_WAKARU = S('えいごがわかります。', 'Saya mengerti bahasa Inggris.', 'I understand English.', [GA_WAKARU])
KANJI_WAKARANAI = S('かんじはわかりません。', 'Saya tidak mengerti kanji.', "I don't understand kanji.", [MASEN])

CARD_SUKI = card('Nがすきです・Nがじょうずです',
                 'Benda yang disukai atau dikuasai ditandai が, bukan を: おんがくがすきです saya suka musik.',
                 'The thing you like or are good at is marked with が, not を: おんがくがすきです means I like music.',
                 [ONGAKU_SUKI, RINA_RYOURI])
CARD_WAKARU = card('Nがわかります',
                   'わかります (mengerti) juga memakai が: かんじがわかります. すこし artinya sedikit.',
                   'わかります (understand) also takes が: かんじがわかります. すこし means a little.',
                   [KANJI_WAKARU_Q, SUKOSHI_WAKARU])

lesson(
    lambda: sesi(new=[suki, kirai, ongaku], card=CARD_SUKI,
                 sents=[ONGAKU_SUKI, SAKKAA_SUKI_Q, HAI_TOTEMO_SUKI, SHUKUDAI_KIRAI, EIGA_SUKI_Q, ONGAKU_KIRAI_NEG]),
    lambda: sesi(new=[jouzu, heta, ryouri],
                 sents=[RINA_RYOURI, W_RYOURI_HETA, KIM_SAKKAA, NIHONGO_JOUZU, RYOURI_SUKI, ONGAKU_SUKI],
                 extra=[change(RYOURI_SUKI, 'neg'),
                        particle(ONGAKU_SUKI, 'が', ['を', 'で'],
                                 'すき memakai が, bukan を: おんがくがすきです. を untuk benda yang dikenai kegiatan, seperti ごはんを食べます.',
                                 'すき takes が, not を: おんがくがすきです. を marks the object of an action, as in ごはんを食べます.')]),
    lambda: sesi(new=[wakaru, kanji_w], card=CARD_WAKARU,
                 sents=[KANJI_WAKARU_Q, SUKOSHI_WAKARU, NIHONGO_SUKOSHI, EIGO_WAKARU, KANJI_WAKARANAI, RINA_RYOURI],
                 extra=[particle(EIGO_WAKARU, 'が', ['を', 'へ'],
                                 'わかります memakai が: えいごがわかります. Dalam bahasa Indonesia "mengerti bahasa Inggris" tanpa kata depan, tapi bahasa Jepang tetap memakai が.',
                                 'わかります takes が: えいごがわかります. Even when English needs no particle, Japanese still uses が here.')]),
)


_r_suki = R('Temanmu bertanya. Kamu suka sekali sepak bola:', 'Your friend asks. You love soccer:', SAKKAA_SUKI_Q, HAI_TOTEMO_SUKI, [SHUKUDAI_KIRAI, SUKOSHI_WAKARU])


_r_kanji = R('Gurumu bertanya. Kamu baru sedikit mengerti kanji:', 'Your teacher asks. You only understand a little kanji:', KANJI_WAKARU_Q, SUKOSHI_WAKARU, [HAI_TOTEMO_SUKI, EIGO_WAKARU])


# ---------- Pelajaran 4: kenapa? ----------
doushite = word('doushite', 'どうして', meaning='kenapa', english='why', pos='q')
jikan = word('jikan', '時間', 'じかん', 'waktu', 'time', '⏳')
aru = verb('arimasu', 'ある', 'ある', 'u', 'ada, punya (benda)', 'have, there is (things)')
isogashii = adj_i('isogashii', 'いそがしい')
zenzen = word('zenzen', 'ぜんぜん', meaning='sama sekali (tidak)', english='(not) at all', pos='adv')
yoku = word('yoku', 'よく', meaning='sering; dengan baik', english='often; well', pos='adv')
donna = word('donna', 'どんな', pos='q')
muzukashii = adj_i('muzukashii', 'むずかしい')

JIKAN_Q = S('時間がありますか。', 'Apakah Anda punya waktu?', 'Do you have time?', [GA_ARU, KA])
KYOU_JIKAN_NEG = S('きょうは時間がありません。', 'Hari ini saya tidak punya waktu.', "I don't have time today.",
                   [GA_ARU, MASEN])
DOUSHITE_Q = S('どうしてきのう来ませんでしたか。', 'Kenapa kemarin Anda tidak datang?', "Why didn't you come yesterday?",
               [MASENDESHITA, KA])
JIKAN_KARA = S('時間がありませんでしたから。', 'Karena saya tidak punya waktu.', "Because I didn't have time.",
               [GA_ARU, KARA])
ISOGASHII_KARA = S('いそがしいですから、行きません。', 'Karena sibuk, saya tidak pergi.', "I'm busy, so I'm not going.",
                   [KARA, MASEN])
ASHITA_JIKAN = S('あしたは時間があります。', 'Besok saya punya waktu.', 'I have time tomorrow.', [GA_ARU])
ZENZEN_WAKARANAI = S('かんじがぜんぜんわかりません。', 'Saya sama sekali tidak mengerti kanji.',
                     "I don't understand kanji at all.", [GA_WAKARU, MASEN])
YOKU_EIGA = S('よくえいがを見ます。', 'Saya sering menonton film.', 'I often watch movies.', [WO])
YOKU_WAKARU = S('よくわかります。', 'Saya mengerti dengan baik.', 'I understand well.')
DOUSHITE_ISOGASHII = S('どうしていそがしいですか。', 'Kenapa Anda sibuk?', 'Why are you busy?', [KA])
SHIGOTO_KARA = S('しごとがありますから。', 'Karena ada pekerjaan.', 'Because I have work.', [GA_ARU, KARA])
DONNA_EIGA = S('どんなえいががすきですか。', 'Anda suka film seperti apa?', 'What kind of movies do you like?',
               [DONNA, GA_SUKI])
OMOSHIROI_EIGA_SUKI = S('おもしろいえいががすきです。', 'Saya suka film yang lucu.', 'I like funny movies.',
                        [I_NOUN, GA_SUKI])
MUZUKASHII_GA = S('にほんごはむずかしいですが、おもしろいです。', 'Bahasa Jepang sulit, tetapi menarik.',
                  'Japanese is hard, but interesting.', [GA_DEMO, I_DESU])
DONNA_MACHI = S('どんなまちですか。', 'Kotanya seperti apa?', 'What kind of town is it?', [DONNA])
SHIZUKA_MACHI = S('しずかなまちです。', 'Kotanya tenang.', "It's a quiet town.", [NA_NOUN])

CARD_KARA = card('〜から、〜・どうして',
                 'どうして artinya kenapa. Jawab dengan alasan + から (karena): いそがしいですから.',
                 'どうして means why. Answer with a reason + から (because): いそがしいですから.',
                 [DOUSHITE_Q, JIKAN_KARA])
CARD_DONNA = card('どんなN・〜が、〜',
                  'どんな + benda untuk bertanya "seperti apa". が di tengah kalimat artinya "tetapi".',
                  'どんな + noun asks "what kind of". が in the middle of a sentence means "but".',
                  [DONNA_EIGA, MUZUKASHII_GA])


_r_doushite = R('Temanmu bertanya kenapa kamu tidak datang. Kamu tidak punya waktu:', "Your friend asks why you didn't come. You didn't have time:", DOUSHITE_Q, JIKAN_KARA, [ASHITA_JIKAN, YOKU_WAKARU])


_r_donna = R('Temanmu bertanya soal kotamu. Kotamu tenang:', 'Your friend asks about your town. It is quiet:', DONNA_MACHI, SHIZUKA_MACHI, [MACHI_NEG, NIHONGO_DOU])


lesson(
    lambda: sesi(new=[doushite, jikan, aru], card=CARD_KARA,
                 sents=[JIKAN_Q, KYOU_JIKAN_NEG, DOUSHITE_Q, JIKAN_KARA, ASHITA_JIKAN, SHIGOTO_KARA]),
    lambda: sesi(new=[isogashii, zenzen, yoku],
                 sents=[ISOGASHII_KARA, ZENZEN_WAKARANAI, YOKU_EIGA, YOKU_WAKARU, DOUSHITE_ISOGASHII, JIKAN_KARA]),
    lambda: sesi(new=[donna, muzukashii], card=CARD_DONNA,
                 sents=[DONNA_EIGA, OMOSHIROI_EIGA_SUKI, MUZUKASHII_GA, DONNA_MACHI, SHIZUKA_MACHI, ONGAKU_SUKI]),
)


# ---------- Pelajaran 3: latihan suka dan alasan ----------
_r_eiga_suki = R('Temanmu bertanya. Kamu suka film yang lucu:', 'Your friend asks. You like funny movies:', DONNA_EIGA, OMOSHIROI_EIGA_SUKI, [EIGA_SUKI_Q, YOKU_EIGA])


_r_isogashii = R('Temanmu bertanya kenapa kamu sibuk. Ada pekerjaan:', 'Your friend asks why you are busy. You have work:', DOUSHITE_ISOGASHII, SHIGOTO_KARA, [JIKAN_Q, ASHITA_JIKAN])


_r_jikan = R('Temanmu bertanya. Hari ini kamu tidak sempat:', "Your friend asks. You don't have time today:", JIKAN_Q, KYOU_JIKAN_NEG, [ASHITA_JIKAN, YOKU_WAKARU])


lesson(
    lambda: sesi(sents=[ONGAKU_SUKI, SAKKAA_SUKI_Q, HAI_TOTEMO_SUKI, SHUKUDAI_KIRAI, EIGA_SUKI_Q, ONGAKU_KIRAI_NEG,
                        RYOURI_SUKI, RINA_RYOURI, W_RYOURI_HETA, NIHONGO_JOUZU]),
    lambda: sesi(sents=[KANJI_WAKARU_Q, SUKOSHI_WAKARU, NIHONGO_SUKOSHI, EIGO_WAKARU, KANJI_WAKARANAI,
                        ZENZEN_WAKARANAI, YOKU_WAKARU, KIM_SAKKAA, JIKAN_Q, KYOU_JIKAN_NEG]),
    lambda: sesi(sents=[DOUSHITE_Q, JIKAN_KARA, ISOGASHII_KARA, ASHITA_JIKAN, DOUSHITE_ISOGASHII, SHIGOTO_KARA,
                        DONNA_EIGA, MUZUKASHII_GA, DONNA_MACHI, SHIZUKA_MACHI]),
)


# ---------- Pelajaran 4: hobimu apa? ----------
_s_jouzu = SC('Temanmu baru saja bicara bahasa Jepang dengan lancar. Kamu memujinya.', 'Your friend just spoke Japanese smoothly. You compliment them.', NIHONGO_JOUZU, [EIGO_WAKARU, SUKOSHI_WAKARU])


_s_heta = SC('Temanmu memintamu memasak. Kamu bilang kamu payah memasak.', "Your friend asks you to cook. You say you're bad at cooking.", W_RYOURI_HETA, [RYOURI_SUKI, RINA_RYOURI])


_r_nihongo = R('Gurumu bertanya pendapatmu soal bahasa Jepang. Sulit, tapi seru:', 'Your teacher asks what you think of Japanese. Hard, but fun:', NIHONGO_DOU, MUZUKASHII_GA, [ZENZEN_WAKARANAI, SHUKUDAI_KIRAI])


_r_eiga_q = R('Temanmu bertanya. Kamu sering menonton film:', 'Your friend asks. You watch movies a lot:', EIGA_SUKI_Q, YOKU_EIGA, [ONGAKU_KIRAI_NEG, KANJI_WAKARANAI])


lesson(
    lambda: sesi(sents=[ONGAKU_SUKI, EIGA_SUKI_Q, YOKU_EIGA, DONNA_EIGA, OMOSHIROI_EIGA_SUKI, HAI_TOTEMO_SUKI,
                        SAKKAA_SUKI_Q]),
    lambda: sesi(sents=[NIHONGO_JOUZU, SUKOSHI_WAKARU, NIHONGO_SUKOSHI, MUZUKASHII_GA, KIM_SAKKAA, RINA_RYOURI,
                        W_RYOURI_HETA]),
    lambda: sesi(sents=[DOUSHITE_Q, JIKAN_KARA, ISOGASHII_KARA, SHIGOTO_KARA, KYOU_JIKAN_NEG, ASHITA_JIKAN,
                        DONNA_MACHI, SHIZUKA_MACHI]),
)

# ---------- Tugas tambahan unit ini ----------
T_LIKE_MUSIC = SC('Temanmu bertanya kamu suka apa. Kamu suka musik. Kamu bilang ...', 'Your friend asks what you like. Music. You say ...',
                  ONGAKU_SUKI, [SHUKUDAI_KIRAI, RYOURI_SUKI])
T_HATE_HW = SC('Kamu paling tidak suka PR. Kamu bilang ke temanmu ...', 'You really dislike homework. You tell your friend ...',
               SHUKUDAI_KIRAI, [ONGAKU_SUKI, W_RYOURI_HETA])
T_LOVE_SOCCER = R('Temanmu bertanya. Kamu suka sekali sepak bola:', 'Your friend asks. You love soccer:', SAKKAA_SUKI_Q,
                  HAI_TOTEMO_SUKI, [SHUKUDAI_KIRAI, ONGAKU_KIRAI_NEG])
T_NOT_HATE = SC('Temanmu mengira kamu benci musik. Kamu bilang tidak benci. Kamu bilang ...', 'Your friend thinks you hate music. You say you do not. You say ...',
                ONGAKU_KIRAI_NEG, [ONGAKU_SUKI, SHUKUDAI_KIRAI])
T_LIKE_MOVIES = SC('Kamu mau tahu apakah temanmu suka film. Kamu bertanya ...', 'You want to know if your friend likes movies. You ask ...',
                   EIGA_SUKI_Q, [SAKKAA_SUKI_Q, KANJI_WAKARU_Q])
T_RINA_COOK = SC('Kamu memuji Mbak Rina yang pandai memasak. Kamu bilang ke temanmu ...', 'You tell your friend that Rina is great at cooking. You say ...',
                 RINA_RYOURI, [W_RYOURI_HETA, KIM_SAKKAA])
T_I_COOK_BAD = SC('Temanmu minta kamu masak. Kamu payah memasak. Kamu bilang ...', "Your friend asks you to cook. You're bad at it. You say ...",
                  W_RYOURI_HETA, [RINA_RYOURI, RYOURI_SUKI])
T_PRAISE_JP = SC('Temanmu bicara bahasa Jepang dengan lancar. Kamu memujinya ...', 'Your friend speaks fluent Japanese. You compliment them ...',
                 NIHONGO_JOUZU, [KIM_SAKKAA, RINA_RYOURI])
T_PRAISE_KIM = SC('Mas Kim baru saja mencetak gol. Kamu memujinya ...', 'Kim just scored a goal. You compliment him ...',
                  KIM_SAKKAA, [NIHONGO_JOUZU, W_RYOURI_HETA])
T_LIKE_COOKING = SC('Temanmu bertanya hobimu. Kamu suka memasak. Kamu bilang ...', 'Your friend asks about your hobby. You like cooking. You say ...',
                    RYOURI_SUKI, [W_RYOURI_HETA, ONGAKU_SUKI])
T_KANJI_Q = SC('Kamu mau tahu apakah temanmu mengerti kanji. Kamu bertanya ...', 'You want to know if your friend understands kanji. You ask ...',
               KANJI_WAKARU_Q, [EIGA_SUKI_Q, SAKKAA_SUKI_Q])
T_A_LITTLE = R('Gurumu bertanya apakah kamu mengerti kanji. Hanya sedikit:', 'Your teacher asks if you understand kanji. Only a little:',
               KANJI_WAKARU_Q, SUKOSHI_WAKARU, [KANJI_WAKARANAI, EIGO_WAKARU])
T_EN_OK = SC('Temanmu bertanya kamu mengerti bahasa apa. Kamu mengerti bahasa Inggris. Kamu bilang ...', 'Your friend asks what language you understand. English. You say ...',
             EIGO_WAKARU, [NIHONGO_SUKOSHI, KANJI_WAKARANAI])
T_NO_KANJI = SC('Gurumu menunjuk kanji yang tidak kamu kenal. Kamu bilang ...', "Your teacher points at a kanji you don't know. You say ...",
                KANJI_WAKARANAI, [SUKOSHI_WAKARU, EIGO_WAKARU])
T_JP_LITTLE = SC('Seseorang bicara bahasa Jepang cepat. Kamu hanya mengerti sedikit. Kamu bilang ...', 'Someone speaks fast Japanese. You only understand a little. You say ...',
                 NIHONGO_SUKOSHI, [EIGO_WAKARU, KANJI_WAKARANAI])

end_unit()

