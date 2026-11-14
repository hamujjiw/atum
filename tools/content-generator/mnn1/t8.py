# Tahap 8: Unit 15 (bab 24, memberi dan menerima bantuan) dan Unit 16 (bab 25, pengandaian).
from core import *
from t1 import KA, WD, NO, SAN, KONO
from t2 import MASEN, MASHITA, NE, YO, WO, DE_BASHO, E, JINI, TO_WITH
from t3 import I_DESU, GA_SUKI, GA_ARU, KARA, TOTEMO, MORAU, AGERU
from t4 import NI_GA, POS
from t5 import TAI, TE_KUDASAI, TE_IMASU, TE_STATE, TE_CHAIN
from t6 import FUTSUU, NARU, NAKEREBA
from t7 import TO_OMOU, MOD, TOKI

stage(21, 'Saling Membantu', 'Helping Each Other',
      'Menerima dan memberi bantuan, berandai-andai, dan menyusun rencana masa depan.',
      'Give and receive help, talk about what-ifs, and plan your future.', 'siap-n5')

# =====================================================================================================
unit('u15', 21, 'Saling Membantu', 'Helping Each Other',
     'Bilang siapa memberi apa, dan siapa membantu siapa',
     'Say who gave what, and who helped whom', [
         ('Dikasih apa?', 'What did you get?', 'pola'),
         ('Aku bantu, ya', 'Let me help', 'pola'),
         ('Dibantu siapa?', 'Who helped you?', 'pola'),
         ('Hari ulang tahun nenek', "Grandma's birthday", 'cerita'),
     ])

KURERU = pattern('kuremasu', 'N(orang)がNをくれます', '(orang) memberi saya N', '(someone) gives me N',
                 'ともだちがチョコレートをくれました')
TE_AGERU = pattern('te-agemasu', 'Vてあげます', 'V untuk orang lain', 'V for someone',
                   'いもうとにほんをよんであげます')
TE_MORAU = pattern('te-moraimasu', 'N(orang)にVてもらいます', 'dibantu orang V', 'have someone V for me',
                   'ともだちにてつだってもらいました')
TE_KURERU = pattern('te-kuremasu', 'N(orang)がVてくれます', '(orang) V-kan untuk saya', '(someone) V-s for me',
                    'せんせいがおしえてくれました')
spare('くれました', KURERU)

# ---------- Pelajaran 1: dikasih apa? ----------
kureru = verb('kuremasu', 'くれる', 'くれる', 'ru', 'memberi (kepada saya)', 'give (to me)', '🎁')
okashi = word('okashi', 'おかし', meaning='camilan', english='snacks, sweets', emoji='🍬')
obaasan = word('obaasan', 'おばあさん', meaning='nenek', english='grandmother', emoji='👵')
ojiisan = word('ojiisan', 'おじいさん', meaning='kakek', english='grandfather', emoji='👴')
zenbu = word('zenbu', 'ぜんぶ', meaning='semua', english='all, everything', pos='adv')
nuigurumi = word('nuigurumi', 'ぬいぐるみ', meaning='boneka', english='stuffed toy', emoji='🧸')

TOMO_KURETA = S('ともだちがおかしをくれました。', 'Teman memberi saya camilan.', 'My friend gave me some snacks.',
                [KURERU, MASHITA])
DARE_KURETA = S('だれがくれましたか。', 'Siapa yang memberikannya?', 'Who gave it to you?', [KURERU, MASHITA, KA])
OBAASAN_KURETA = S('おばあさんがくれました。', 'Nenek yang memberikannya.', 'My grandma gave it to me.', [KURERU, MASHITA])
HAHA_SEETAA = S('母がセーターをくれました。', 'Ibu memberi saya sweter.', 'My mom gave me a sweater.', [KURERU, MASHITA])
OJIISAN_TOKEI = S('おじいさんがとけいをくれました。', 'Kakek memberi saya jam.', 'My grandpa gave me a watch.', [KURERU, MASHITA])
ZENBU_TABETA = S('おかしをぜんぶ食べました。', 'Saya makan semua camilannya.', 'I ate all the snacks.', [MASHITA])
NUIGURUMI_KURETA = S('たんじょうびにともだちがぬいぐるみをくれました。', 'Saat ulang tahun, teman memberi saya boneka.',
                     'My friend gave me a stuffed toy for my birthday.', [KURERU, MASHITA, JINI])
OBAASAN_AGETA = S('おばあさんに花をあげました。', 'Saya memberi bunga kepada nenek.', 'I gave my grandma flowers.',
                  [AGERU, MASHITA])
NANI_KURETA_Q = S('ともだちは何をくれましたか。', 'Teman memberi Anda apa?', 'What did your friend give you?',
                  [KURERU, MASHITA, KA])

CARD_KURERU = card('N(orang)がNをくれます',
                   'くれます dipakai kalau orang lain memberi kepada saya atau keluarga saya. Untuk saya memberi orang lain, tetap pakai あげます.',
                   'くれます is used when someone gives to me or my family. When I give to someone else, it is still あげます.',
                   [TOMO_KURETA, HAHA_SEETAA])

lesson(
    lambda: sesi(new=[kureru, okashi, obaasan], card=CARD_KURERU,
                 sents=[TOMO_KURETA, DARE_KURETA, OBAASAN_KURETA, HAHA_SEETAA, OBAASAN_AGETA]),
    lambda: sesi(new=[ojiisan, zenbu, nuigurumi],
                 sents=[OJIISAN_TOKEI, ZENBU_TABETA, NUIGURUMI_KURETA, NANI_KURETA_Q, TOMO_KURETA, DARE_KURETA]),
    lambda: sesi(sents=[NANI_KURETA_Q, NUIGURUMI_KURETA, OBAASAN_AGETA, OJIISAN_TOKEI, ZENBU_TABETA, HAHA_SEETAA,
                        OBAASAN_KURETA]),
)


@exam_extra
def _r_kureta(s):
    reply(s, 'Temanmu bertanya siapa yang memberimu camilan. Itu dari nenek:',
          'Your friend asks who gave you the snacks. They are from your grandma:',
          DARE_KURETA, OBAASAN_KURETA, [TOMO_KURETA, ZENBU_TABETA])


# ---------- Pelajaran 2: aku bantu, ya ----------
naosu = verb('naoshimasu', 'なおす', 'なおす', 'u', 'memperbaiki', 'fix, repair', '🔧')
jibunde = word('jibunde', 'じぶんで', meaning='sendiri', english='by oneself', pos='adv')
kanji_form('jibunde', '自分で')
kanji('自', 'diri sendiri', 'oneself', 'ジ、シ', 'みずか（ら）')
otouto = word('otouto', 'おとうと')
imouto = word('imouto', 'いもうと')
annai = verb('annaishimasu', 'あんないする', 'あんないする', 'suru', 'memandu, mengantar keliling', 'show around', '🗺️')
shoukai = verb('shoukaishimasu', 'しょうかいする', 'しょうかいする', 'suru', 'memperkenalkan', 'introduce')

OTOUTO_NAOSHITE = S('おとうとのじてんしゃをなおしてあげました。', 'Saya memperbaiki sepeda adik laki-laki saya.',
                    "I fixed my little brother's bike for him.", [TE_AGERU, NO, MASHITA])
JIBUNDE_NAOSU = S('じぶんでなおします。', 'Saya perbaiki sendiri.', "I'll fix it myself.")
IMOUTO_YONDE = S('いもうとにほんを読んであげます。', 'Saya membacakan buku untuk adik perempuan saya.',
                 'I read books to my little sister.', [TE_AGERU])
MACHI_ANNAI = S('ともだちにまちをあんないしてあげました。', 'Saya mengantar teman keliling kota.',
                'I showed my friend around town.', [TE_AGERU, MASHITA])
SHOUKAI_SHITE = S('リナさんにキムさんをしょうかいしてあげます。', 'Saya memperkenalkan Mas Kim kepada Mbak Rina.',
                  "I'll introduce Kim to Rina.", [TE_AGERU, SAN])
KASA_KASHITE = S('ともだちにかさをかしてあげました。', 'Saya meminjamkan payung kepada teman.', 'I lent my friend an umbrella.',
                 [TE_AGERU, MASHITA])
NAOSHIMASHOUKA = S('なおしましょうか。', 'Mau saya perbaiki?', 'Shall I fix it?')
IMOUTO_SHASHIN = S('いもうとのしゃしんをとってあげました。', 'Saya memotret adik perempuan saya.', 'I took a photo of my little sister.',
                   [TE_AGERU, NO, MASHITA])

CARD_TE_AGERU = card('Vてあげます',
                     'Bentuk て + あげます artinya melakukan sesuatu untuk orang lain: なおしてあげました saya memperbaikinya untuk dia.',
                     'て form + あげます means doing something for someone else: なおしてあげました means I fixed it for them.',
                     [OTOUTO_NAOSHITE, IMOUTO_YONDE])

lesson(
    lambda: sesi(new=[naosu, jibunde, otouto], card=CARD_TE_AGERU,
                 sents=[OTOUTO_NAOSHITE, JIBUNDE_NAOSU, NAOSHIMASHOUKA, KASA_KASHITE, TOMO_KURETA]),
    lambda: sesi(new=[imouto, annai, shoukai],
                 sents=[IMOUTO_YONDE, MACHI_ANNAI, SHOUKAI_SHITE, IMOUTO_SHASHIN, OTOUTO_NAOSHITE, KASA_KASHITE]),
    lambda: sesi(sents=[MACHI_ANNAI, SHOUKAI_SHITE, IMOUTO_SHASHIN, JIBUNDE_NAOSU, NAOSHIMASHOUKA, NUIGURUMI_KURETA,
                        IMOUTO_YONDE],
                 extra=[_r_kureta]),
)


# ---------- Pelajaran 3: dibantu siapa? ----------
setsumei = verb('setsumeishimasu', 'せつめいする', 'せつめいする', 'suru', 'menjelaskan', 'explain', '🧑‍🏫')
junbi = word('junbi', 'じゅんび', meaning='persiapan', english='preparation', emoji='📝')
tsureteiku = verb('tsureteikimasu', 'つれて行く', 'つれていく', 'iku', 'membawa (orang) pergi', 'take (someone) along')

TOMO_TETSUDATTE = S('ともだちにしゅくだいをてつだってもらいました。', 'Saya dibantu teman mengerjakan PR.',
                    'A friend helped me with my homework.', [TE_MORAU, MASHITA])
SENSEI_OSHIETE = S('せんせいがかんじをおしえてくれました。', 'Guru mengajari saya kanji.', 'The teacher taught me kanji.',
                   [TE_KURERU, MASHITA])
TANAKA_SETSUMEI = S('たなかさんがせつめいしてくれました。', 'Pak Tanaka menjelaskannya kepada saya.',
                    'Mr. Tanaka explained it to me.', [SAN, TE_KURERU, MASHITA])
DARE_TETSUDATTA = S('だれにてつだってもらいましたか。', 'Anda dibantu siapa?', 'Who helped you?', [TE_MORAU, MASHITA, KA])
HAHA_JUNBI = S('母がパーティーのじゅんびをしてくれました。', 'Ibu menyiapkan pesta untuk saya.', 'My mom got the party ready for me.',
               [TE_KURERU, NO, MASHITA])
CHICHI_TSURETE = S('父がこうえんへつれて行ってくれました。', 'Ayah mengajak saya ke taman.', 'My dad took me to the park.',
                   [TE_KURERU, E, MASHITA])
SHASHIN_TOTTE_MORAU = S('しゃしんをとってもらいました。', 'Saya minta difotokan.', 'I had someone take my photo.',
                        [TE_MORAU, MASHITA])
RINA_KASHITE = S('リナさんがかさをかしてくれました。', 'Mbak Rina meminjami saya payung.', 'Rina lent me an umbrella.',
                 [SAN, TE_KURERU, MASHITA])
JUNBI_SHINAKEREBA = S('あしたのじゅんびをしなければなりません。', 'Saya harus menyiapkan untuk besok.', "I have to get ready for tomorrow.",
                      [NAKEREBA, NO])

CARD_TE_MORAU = card('Vてもらいます・Vてくれます',
                     'てもらいます: saya menerima bantuan, orangnya ditandai に. てくれます: orang lain membantu saya, orangnya ditandai が.',
                     'てもらいます: I receive a favor, and the helper takes に. てくれます: someone does a favor for me, and they take が.',
                     [TOMO_TETSUDATTE, SENSEI_OSHIETE])


@exam_extra
def _r_tetsudai(s):
    reply(s, 'Temanmu bertanya siapa yang membantumu mengerjakan PR:', 'Your friend asks who helped you with your homework:',
          DARE_TETSUDATTA, TOMO_TETSUDATTE, [SENSEI_OSHIETE, RINA_KASHITE])


@exam_extra
def _s_kasa(s):
    scene(s, 'Kamu bercerita Mbak Rina meminjamimu payung.', 'You tell someone Rina lent you an umbrella.', RINA_KASHITE,
          [KASA_KASHITE, TOMO_KURETA])


lesson(
    lambda: sesi(new=[setsumei], card=CARD_TE_MORAU,
                 sents=[TOMO_TETSUDATTE, SENSEI_OSHIETE, TANAKA_SETSUMEI, DARE_TETSUDATTA, RINA_KASHITE]),
    lambda: sesi(new=[junbi, tsureteiku],
                 sents=[HAHA_JUNBI, CHICHI_TSURETE, SHASHIN_TOTTE_MORAU, JUNBI_SHINAKEREBA, SENSEI_OSHIETE,
                        TOMO_TETSUDATTE]),
    lambda: sesi(sents=[RINA_KASHITE, TANAKA_SETSUMEI, CHICHI_TSURETE, HAHA_JUNBI, SHASHIN_TOTTE_MORAU, MACHI_ANNAI,
                        DARE_TETSUDATTA],
                 extra=[_r_tetsudai, _s_kasa]),
)


# ---------- Pelajaran 4: hari ulang tahun nenek ----------
iwai = word('oiwai', 'おいわい', meaning='perayaan, hadiah ucapan selamat', english='celebration, gift', emoji='🎉')
tegami = word('tegami', 'てがみ')
yorokobu = verb('yorokobimasu', 'よろこぶ', 'よろこぶ', 'u', 'senang, gembira', 'be glad', '😊')

OBAASAN_TANJOUBI = S('きょうはおばあさんのたんじょうびです。', 'Hari ini adalah ulang tahun nenek.', "Today is my grandma's birthday.",
                     [NO, WD])
TEGAMI_KAITE = S('おばあさんにてがみを書いてあげました。', 'Saya menuliskan surat untuk nenek.', 'I wrote my grandma a letter.',
                 [TE_AGERU, MASHITA])
OIWAI_KAU = S('おいわいに何をあげましょうか。', 'Kita memberi hadiah apa, ya?', 'What should we give as a present?', [AGERU])
HANA_AGEMASHOU = S('花をあげましょう。', 'Ayo kita beri bunga.', "Let's give flowers.", [AGERU])
OBAASAN_YOROKONDE = S('おばあさんはとてもよろこんでくれました。', 'Nenek senang sekali.', 'Grandma was really happy.',
                      [TE_KURERU, TOTEMO, MASHITA])
KEEKI_TSUKUTTE = S('母がケーキを買ってくれました。', 'Ibu membelikan kue untuk saya.',
                   'My mom bought a cake for me.', [TE_KURERU, MASHITA])


@exam_extra
def _r_oiwai(s):
    reply(s, 'Ibumu bertanya hadiah untuk nenek. Kamu usul bunga:', 'Your mom asks about a present for grandma. You suggest flowers:',
          OIWAI_KAU, HANA_AGEMASHOU, [TEGAMI_KAITE, ZENBU_TABETA])


lesson(
    lambda: sesi(new=[iwai, tegami, yorokobu],
                 sents=[OBAASAN_TANJOUBI, TEGAMI_KAITE, OIWAI_KAU, HANA_AGEMASHOU, KEEKI_TSUKUTTE],
                 extra=[_r_oiwai]),
    lambda: sesi(sents=[OBAASAN_YOROKONDE, KEEKI_TSUKUTTE, TEGAMI_KAITE, HAHA_JUNBI, OBAASAN_KURETA, IMOUTO_SHASHIN,
                        OIWAI_KAU]),
    lambda: sesi(sents=[OBAASAN_TANJOUBI, OBAASAN_YOROKONDE, TOMO_TETSUDATTE, OTOUTO_NAOSHITE, NANI_KURETA_Q,
                        CHICHI_TSURETE, HANA_AGEMASHOU],
                 extra=[_r_tetsudai]),
)
end_unit()

# =====================================================================================================
unit('u16', 21, 'Kalau dan Seandainya', 'If and What If',
     'Berandai-andai, bilang syarat dan "walaupun", lalu cerita mimpi masa depan',
     'Talk about what-ifs, conditions, and "even if", then share your dreams', [
         ('Kalau sudah...', 'Once...', 'pola'),
         ('Seandainya...', 'What if...', 'pola'),
         ('Walaupun...', 'Even if...', 'pola'),
         ('Mimpiku', 'My dream', 'cerita'),
     ])

TARA = pattern('tara', 'Vたら、〜', 'kalau (sudah) V, ~', 'if / once V, ~', 'くうこうについたら、でんわしてください')
MOSHI = pattern('moshi', 'もし〜たら', 'seandainya ~', 'what if ~', 'もしおかねもちになったら')
TEMO = pattern('temo', 'Vても・(い)くても、〜', 'walaupun ~', 'even if ~', 'あめがふっても、いきます')
IKURA = pattern('ikura-temo', 'いくら〜ても', 'sebanyak apa pun ~', 'no matter how much ~',
                'いくらべんきょうしても')
gloss('だったら', 'だったら', 'kalau (benda, kata sifat -na)', 'if it is')
gloss('でも', 'でも', 'walaupun (benda, kata sifat -na)', 'even if it is')
gloss('一億円', 'いちおくえん', 'seratus juta yen', '100 million yen')

# ---------- Pelajaran 1: kalau sudah... ----------
tsuku = verb('tsukimasu', 'つく', 'つく', 'u', 'tiba, sampai', 'arrive', '🛬')
kuukou = word('kuukou', 'くうこう', meaning='bandara', english='airport', emoji='✈️')
renraku = verb('renrakushimasu', 'れんらくする', 'れんらくする', 'suru', 'menghubungi', 'contact', '📲')
shimeru = verb('shimemasu', 'しめる', 'しめる', 'ru', 'menutup', 'close')

KUUKOU_TSUITARA = S('くうこうについたら、電話してください。', 'Kalau sudah sampai di bandara, tolong telepon.',
                    'Please call me once you get to the airport.', [TARA, TE_KUDASAI])
KAETTARA_SHAWAA = S('うちへ帰ったら、シャワーをあびます。', 'Setelah pulang, saya mandi.', "Once I'm home, I'll take a shower.",
                    [TARA])
SHUKUDAI_OWATTARA = S('しゅくだいがおわったら、あそびましょう。', 'Kalau PR sudah selesai, ayo main.',
                      "Once homework's done, let's play.", [TARA])
EKI_TSUITARA = S('駅についたら、れんらくします。', 'Kalau sudah sampai di stasiun, saya kabari.',
                 "I'll let you know when I get to the station.", [TARA])
AME_FUTTARA = S('雨がふったら、行きません。', 'Kalau hujan, saya tidak pergi.', "If it rains, I won't go.", [TARA])
SAMUKATTARA = S('さむかったら、まどをしめてください。', 'Kalau dingin, tolong tutup jendelanya.',
                "If you're cold, please close the window.", [TARA, TE_KUDASAI])
HIMA_DATTARA = S('ひまだったら、いっしょに来てください。', 'Kalau senggang, ikutlah bersama kami.',
                 "If you're free, come along with us.", [TARA, TE_KUDASAI])
RENRAKU_KUDASAI = S('わかったら、れんらくしてください。', 'Kalau sudah tahu, tolong kabari.', 'Let me know once you find out.',
                    [TARA, TE_KUDASAI])

CARD_TARA = card('Vたら、〜',
                 'たら dibuat dari bentuk た + ら: ついた → ついたら. Artinya "kalau" atau "setelah". Kata sifat -i: さむかったら, benda dan kata sifat -na: ひまだったら.',
                 'たら comes from the た form + ら: ついた → ついたら. It means "if" or "once". i-adjectives: さむかったら, nouns and na-adjectives: ひまだったら.',
                 [KUUKOU_TSUITARA, AME_FUTTARA])

lesson(
    lambda: sesi(new=[tsuku, kuukou, renraku], card=CARD_TARA,
                 sents=[KUUKOU_TSUITARA, KAETTARA_SHAWAA, SHUKUDAI_OWATTARA, EKI_TSUITARA, RENRAKU_KUDASAI]),
    lambda: sesi(new=[shimeru],
                 sents=[AME_FUTTARA, SAMUKATTARA, HIMA_DATTARA, KUUKOU_TSUITARA, SHUKUDAI_OWATTARA, EKI_TSUITARA]),
    lambda: sesi(sents=[RENRAKU_KUDASAI, HIMA_DATTARA, KAETTARA_SHAWAA, SAMUKATTARA, AME_FUTTARA, TOMO_TETSUDATTE,
                        MACHI_ANNAI]),
)


@exam_extra
def _r_tsuitara(s):
    reply(s, 'Ibumu berpesan sebelum kamu terbang:', 'Your mom says before your flight:', KUUKOU_TSUITARA,
          S('はい、ついたら電話します。', 'Iya, nanti saya telepon kalau sudah sampai.', "Okay, I'll call when I land.", [TARA]),
          [AME_FUTTARA, KAETTARA_SHAWAA])


# ---------- Pelajaran 2: seandainya... ----------
moshi = word('moshi', 'もし', meaning='seandainya', english='if (hypothetical)', pos='adv')
okanemochi = word('okanemochi', 'おかねもち', meaning='orang kaya', english='rich person', emoji='🤑')
sekai = word('sekai', 'せかい', meaning='dunia', english='world', emoji='🌍')
takarakuji = word('takarakuji', 'たからくじ', meaning='lotre', english='lottery ticket', emoji='🎟️')
ataru = verb('atarimasu', 'あたる', 'あたる', 'u', 'kena, menang (lotre)', 'win (the lottery), hit')
inaka = word('inaka', 'いなか', meaning='desa, kampung halaman', english='countryside, hometown', emoji='🌾')

gloss('せかいりょこう', 'せかいりょこう', 'keliling dunia', 'trip around the world')
OKANEMOCHI = S('もしおかねもちになったら、せかいりょこうをしたいです。', 'Seandainya jadi orang kaya, saya ingin keliling dunia.',
               'If I became rich, I would travel the world.', [MOSHI, NARU, TAI])
ICHIOKU = S('もし一億円あったら、何をしますか。', 'Seandainya punya seratus juta yen, Anda mau melakukan apa?',
            'What would you do if you had 100 million yen?', [MOSHI, KA])
IE_KAU = S('大きいいえを買います。', 'Saya akan membeli rumah besar.', "I'd buy a big house.", [WO])
TAKARAKUJI_Q = S('もしたからくじがあたったら、何を買いますか。', 'Seandainya menang lotre, Anda beli apa?',
                 'What would you buy if you won the lottery?', [MOSHI, KA])
HIMA_ATTARA = S('もし時間があったら、いなかへ帰りたいです。', 'Seandainya ada waktu, saya ingin pulang kampung.',
                'If I had time, I would go back to my hometown.', [MOSHI, TAI])
INAKA_SUMITAI = S('しょうらい、いなかにすみたいです。', 'Kelak saya ingin tinggal di desa.', 'Someday I want to live in the countryside.',
                  [TAI])
SEKAI_IKITAI = S('せかいりょこうをしたいです。', 'Saya ingin keliling dunia.',
                 'I want to travel the world.', [TAI])

CARD_MOSHI = card('もし〜たら',
                  'もし di awal kalimat menegaskan bahwa ini hanya andai-andai: もしおかねもちになったら seandainya jadi orang kaya.',
                  'もし at the start makes it clear it is just a what-if: もしおかねもちになったら means if I became rich.',
                  [OKANEMOCHI, TAKARAKUJI_Q])

lesson(
    lambda: sesi(new=[moshi, okanemochi, sekai], card=CARD_MOSHI,
                 sents=[OKANEMOCHI, ICHIOKU, SEKAI_IKITAI, IE_KAU, HIMA_DATTARA]),
    lambda: sesi(new=[takarakuji, ataru, inaka],
                 sents=[TAKARAKUJI_Q, HIMA_ATTARA, INAKA_SUMITAI, IE_KAU, OKANEMOCHI, ICHIOKU]),
    lambda: sesi(sents=[HIMA_ATTARA, INAKA_SUMITAI, TAKARAKUJI_Q, SEKAI_IKITAI, KUUKOU_TSUITARA, AME_FUTTARA,
                        OKANEMOCHI]),
)


@exam_extra
def _r_moshi(s):
    reply(s, 'Temanmu bertanya. Kamu mau beli rumah besar:', 'Your friend asks. You would buy a big house:', TAKARAKUJI_Q,
          IE_KAU, [INAKA_SUMITAI, AME_FUTTARA])


# ---------- Pelajaran 3: walaupun... ----------
ikura = word('ikura-temo', 'いくら', meaning='sebanyak apa pun; berapa', english='no matter how much; how much',
             pos='adv')
akirameru = verb('akiramemasu', 'あきらめる', 'あきらめる', 'ru', 'menyerah', 'give up', '🏳️')
nemui = adj_i('nemui', 'ねむい', meaning='mengantuk', english='sleepy', emoji='😪')
ganbaru = verb('ganbarimasu', 'がんばる', 'がんばる', 'u', 'berusaha, semangat', 'do your best', '💪')

AME_FUTTEMO = S('雨がふっても、行きます。', 'Walaupun hujan, saya tetap pergi.', "Even if it rains, I'll go.", [TEMO])
TAKAKUTEMO = S('高くても、買います。', 'Walaupun mahal, saya beli.', "Even if it's expensive, I'll buy it.", [TEMO])
IKURA_BENKYOU = S('いくらべんきょうしても、かんじはむずかしいです。', 'Sebanyak apa pun belajar, kanji tetap sulit.',
                  'No matter how much I study, kanji is still hard.', [IKURA, TEMO])
HIMA_DEMO = S('日曜日でも、はたらきます。', 'Walaupun hari Minggu, saya tetap bekerja.', 'I work even on Sundays.', [TEMO])
AKIRAMENAIDE = S('むずかしくても、あきらめないでください。', 'Walaupun sulit, jangan menyerah.', "Even if it's hard, don't give up.",
                 [TEMO])
GANBATTE = S('がんばってください。', 'Semangat, ya.', 'Do your best.', [TE_KUDASAI])
GANBARIMASU = S('はい、がんばります。', 'Ya, saya akan berusaha.', "Yes, I'll do my best.")
NETEMO_NEMUI = S('いくらねても、ねむいです。', 'Sebanyak apa pun tidur, tetap mengantuk.', "No matter how much I sleep, I'm still sleepy.",
                 [IKURA, TEMO])

CARD_TEMO = card('Vても・いくら〜ても',
                 'ても dari bentuk て + も, artinya walaupun: ふっても walaupun hujan, 高くても walaupun mahal. いくら〜ても artinya sebanyak apa pun.',
                 'ても is the て form + も and means even if: ふっても even if it rains, 高くても even if it is expensive. いくら〜ても means no matter how much.',
                 [AME_FUTTEMO, IKURA_BENKYOU])

lesson(
    lambda: sesi(new=[ikura], card=CARD_TEMO,
                 sents=[AME_FUTTEMO, TAKAKUTEMO, IKURA_BENKYOU, HIMA_DEMO, AME_FUTTARA]),
    lambda: sesi(new=[akirameru, ganbaru, nemui],
                 sents=[AKIRAMENAIDE, GANBATTE, GANBARIMASU, NETEMO_NEMUI, IKURA_BENKYOU, TAKAKUTEMO]),
    lambda: sesi(sents=[HIMA_DEMO, NETEMO_NEMUI, AKIRAMENAIDE, AME_FUTTEMO, OKANEMOCHI, HIMA_ATTARA, GANBATTE]),
)


@exam_extra
def _r_ganbatte(s):
    reply(s, 'Gurumu menyemangatimu sebelum ujian:', 'Your teacher cheers you on before the exam:', GANBATTE,
          GANBARIMASU, [AKIRAMENAIDE, NETEMO_NEMUI])


# ---------- Pelajaran 4: mimpiku ----------
yume = word('yume', 'ゆめ', meaning='mimpi, cita-cita', english='dream', emoji='💭')
takusan = word('takusan', 'たくさん', pos='adv')
ryuugaku = verb('ryuugakushimasu', 'りゅうがくする', 'りゅうがくする', 'suru', 'kuliah di luar negeri', 'study abroad', '🎓')

gloss('りゅうがく', 'りゅうがく', 'kuliah di luar negeri', 'study abroad')
YUME_RYUUGAKU = S('わたしのゆめはにほんでりゅうがくすることです。', 'Mimpi saya adalah kuliah di Jepang.', 'My dream is to study in Japan.',
                  [NO, WD])
DEKITARA = S('もしりゅうがくできたら、毎日にほんごを話したいです。', 'Seandainya bisa kuliah di sana, saya ingin bicara bahasa Jepang setiap hari.',
             'If I could study abroad, I would speak Japanese every day.', [MOSHI, TARA, TAI])
GANBATTARA = S('がんばったら、きっとできると思います。', 'Kalau berusaha, saya yakin pasti bisa.', 'If you work hard, I think you can do it.',
               [TARA, TO_OMOU])
YUME_Q = S('ゆめは何ですか。', 'Apa mimpi Anda?', "What's your dream?", [KA])
NIHONGO_SENSEI = S('にほんごのせんせいになることです。', 'Menjadi guru bahasa Jepang.', 'To become a Japanese teacher.', [NARU])
RYUUGAKU_MAE = S('りゅうがくするまえに、たくさんべんきょうしなければなりません。', 'Sebelum kuliah di luar negeri, saya harus banyak belajar.',
                 'Before studying abroad, I have to study a lot.', [NAKEREBA])


@exam_extra
def _r_yume(s):
    reply(s, 'Teman barumu bertanya. Kamu ingin jadi guru bahasa Jepang:', 'Your new friend asks. You want to be a Japanese teacher:',
          YUME_Q, NIHONGO_SENSEI, [GANBARIMASU, INAKA_SUMITAI])


lesson(
    lambda: sesi(new=[yume, ryuugaku],
                 sents=[YUME_RYUUGAKU, YUME_Q, NIHONGO_SENSEI, DEKITARA, GANBATTARA],
                 extra=[_r_yume]),
    lambda: sesi(new=[takusan],
                 sents=[RYUUGAKU_MAE, DEKITARA, GANBATTARA, YUME_RYUUGAKU, AKIRAMENAIDE, TAKARAKUJI_Q],
                 extra=[_r_moshi]),
    lambda: sesi(sents=[YUME_Q, NIHONGO_SENSEI, KUUKOU_TSUITARA, AME_FUTTEMO, IKURA_BENKYOU, OKANEMOCHI,
                        RYUUGAKU_MAE],
                 extra=[_r_ganbatte, _r_tsuitara]),
)
kanji('億', 'seratus juta', 'hundred million', 'オク', '')
end_unit()

stage_exam(21)
checkpoint(21)
