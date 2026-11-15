# Kota 3 (Okayama), Tahap 6: Unit 11 (bentuk pasif: Nに〜られました, Nで〜られています) dan Unit 12 (bentuk
# kausatif: 〜させます, 〜させてください, 〜させてもらいます).
from core import *
from t1 import KA
from t5 import TE_KUDASAI, TE_IMASU
from k1 import NDESU, NDESUKA

stage(14, 'Dikenai dan Disuruh', 'Done To and Made To',
      'Kalimat pasif dan kausatif untuk cerita sehari-hari.',
      'Passive and causative sentences for everyday stories.', 'tahan-banting')

gloss('いろいろな', 'いろいろな', 'berbagai', 'various')

gloss('国', 'くに', 'negara', 'country')

# =====================================================================================================
unit('k2-u11', 14, 'Kena Juga', 'It Happened to Me',
     'Bercerita tentang hal yang menimpamu dan hal yang dibuat atau dipakai banyak orang',
     'Talk about things that happened to you and things made or used by many people', [
         ('Dimarahi dan dipuji', 'Scolded and praised', 'pola'),
         ('Kena sial', 'Bad luck', 'pola'),
         ('Dibuat di Okayama', 'Made in Okayama', 'pola'),
         ('Hari yang sial', 'A rough day', 'cerita'),
     ])

PASS = pattern('ukemi', 'N(orang)にV(pasif)', 'di-V oleh N', 'be V-ed by N', 'せんせいにしかられました')
PASS_MEIWAKU = pattern('ukemi-meiwaku', 'N(orang)にNをV(pasif)', 'N saya di-V orang (kena)', 'had N V-ed (to my cost)',
                       'さいふをぬすまれました')
PASS_DE = pattern('ukemi-de', 'NはN(tempat)でV(pasif)ています', 'N di-V di tempat itu', 'N is V-ed in a place',
                  'きびだんごはおかやまでつくられています')

shikaru = verb('shikarimasu', 'しかる', 'しかる', 'u', 'memarahi', 'scold', '😠')
homeru = verb('homemasu', 'ほめる', 'ほめる', 'ru', 'memuji', 'praise', '👏')
yobu = verb('yobimasu', 'よぶ', 'よぶ', 'u', 'memanggil', 'call', '📣')
fumu = verb('fumimasu', 'ふむ', 'ふむ', 'u', 'menginjak', 'step on', '👣')
nusumu = verb('nusumimasu', 'ぬすむ', 'ぬすむ', 'u', 'mencuri', 'steal', '🦹')
ashi = word('ashi', '足', 'あし', 'kaki', 'foot, leg', '🦶')

for _v in ('vocab:shikarimasu', 'vocab:homemasu', 'vocab:yobimasu', 'vocab:fumimasu', 'vocab:nusumimasu',
           'vocab:furimasu', 'vocab:tabemasu', 'vocab:kowashimasu', 'vocab:yomimasu', 'vocab:tsukurimasu',
           'vocab:tsukaimasu', 'vocab:benkyoushimasu', 'vocab:hanashimasu'):
    conj(_v, 'pass')

# ---------- Pelajaran 1: dimarahi dan dipuji ----------
SHIKARARETA = S('先生にしかられました。', 'Saya dimarahi guru.', 'I got told off by the teacher.', [PASS])
HOMERARETA = S('母にほめられました。', 'Saya dipuji ibu.', 'My mom praised me.', [PASS])
KODOMO_SHIKARARETA = S('子どものとき、よく父にしかられました。', 'Waktu kecil, saya sering dimarahi ayah.',
                       'As a kid, I often got told off by my dad.', [PASS])
SENSEI_HOMERARETA = S('先生にほめられました。', 'Saya dipuji guru.', 'The teacher praised me.', [PASS])
YOBARETA = S('ともだちになまえをよばれました。', 'Nama saya dipanggil teman.', 'A friend called my name.', [PASS])
DARE_NI = S('だれにしかられたんですか。', 'Kamu dimarahi siapa?', 'Who told you off?', [PASS, NDESUKA])
SHIKARARENAI = S('もうしかられませんよ。', 'Saya tidak akan dimarahi lagi, kok.', "I won't get told off again.", [PASS])

CARD_PASS = card('N(orang)にV(pasif)',
                 'Bentuk pasif artinya di-V. Kata kerja -u: ubah bunyi akhir ke -a lalu tambah れます (しかる → しかられます). Kata kerja -ru: られます (ほめる → ほめられます). する → されます. Pelakunya ditandai に.',
                 'The passive means to be V-ed. u-verbs: change the last sound to -a and add れます (しかる → しかられます). ru-verbs: られます (ほめる → ほめられます). する → されます. Mark the doer with に.',
                 [SHIKARARETA, HOMERARETA])

lesson(
    lambda: sesi(new=[shikaru, homeru], card=CARD_PASS,
                 sents=[SHIKARARETA, HOMERARETA, SENSEI_HOMERARETA, DARE_NI]),
    lambda: sesi(new=[yobu],
                 sents=[KODOMO_SHIKARARETA, YOBARETA, SHIKARARENAI, SHIKARARETA, DARE_NI, HOMERARETA]),
    lambda: sesi(sents=[SENSEI_HOMERARETA, YOBARETA, KODOMO_SHIKARARETA, SHIKARARENAI, DARE_NI, HOMERARETA]),
)


@exam_extra
def _r_dare(s):
    reply(s, 'Temanmu kelihatan murung. Dia bertanya siapa yang memarahimu. Gurumu:',
          'You look down. Your friend asks who told you off. Your teacher did:', DARE_NI, SHIKARARETA,
          [HOMERARETA, YOBARETA])


# ---------- Pelajaran 2: kena sial ----------
ASHI_FUMARETA = S('でんしゃで足をふまれました。', 'Kaki saya terinjak di kereta.', 'Someone stepped on my foot on the train.',
                  [PASS_MEIWAKU])
SAIFU_NUSUMARETA = S('さいふをぬすまれました。', 'Dompet saya dicuri.', 'My wallet was stolen.', [PASS_MEIWAKU])
AME_NI_FURARETA = S('雨にふられました。', 'Saya kehujanan.', 'I got caught in the rain.', [PASS_MEIWAKU])
KEEKI_TABERARETA = S('ねこにケーキを食べられました。', 'Kue saya dimakan kucing.', 'The cat ate my cake.', [PASS_MEIWAKU])
KAMERA_KOWASARETA = S('おとうとにカメラをこわされました。', 'Kamera saya dirusak adik.', 'My little brother broke my camera.',
                      [PASS_MEIWAKU])
DAIJOUBU_KA = S('だいじょうぶですか。', 'Kamu tidak apa-apa?', 'Are you okay?')
TAIHEN_DESHITA = S('それはたいへんでしたね。', 'Wah, repot sekali, ya.', 'That must have been rough.')

CARD_MEIWAKU = card('N(orang)にNをV(pasif)',
                    'Pasif juga dipakai untuk hal yang merugikan: さいふをぬすまれました (dompet saya dicuri). Barang milikmu ditandai を, dan kamu sendiri tidak perlu disebut. 雨にふられました artinya kehujanan.',
                    'The passive is also used for things that happen to you against your will: さいふをぬすまれました (my wallet was stolen). Your thing is marked with を, and you are left unsaid. 雨にふられました means I got rained on.',
                    [SAIFU_NUSUMARETA, AME_NI_FURARETA])

lesson(
    lambda: sesi(new=[nusumu, fumu, ashi], card=CARD_MEIWAKU,
                 sents=[SAIFU_NUSUMARETA, ASHI_FUMARETA, AME_NI_FURARETA, DAIJOUBU_KA]),
    lambda: sesi(sents=[KEEKI_TABERARETA, KAMERA_KOWASARETA, TAIHEN_DESHITA, SAIFU_NUSUMARETA, ASHI_FUMARETA,
                        DAIJOUBU_KA]),
    lambda: sesi(sents=[AME_NI_FURARETA, KEEKI_TABERARETA, KAMERA_KOWASARETA, TAIHEN_DESHITA, SHIKARARETA,
                        YOBARETA]),
)


@exam_extra
def _r_saifu(s):
    reply(s, 'Temanmu bilang dompetnya dicuri. Kamu menanggapi:', 'Your friend says their wallet was stolen. You respond:',
          SAIFU_NUSUMARETA, TAIHEN_DESHITA, [HOMERARETA, AME_NI_FURARETA])


@exam_extra
def _s_ame(s):
    scene(s, 'Kamu sampai di rumah basah kuyup karena hujan turun tiba-tiba.',
          'You get home soaked because it suddenly started raining.', AME_NI_FURARETA,
          [ASHI_FUMARETA, KEEKI_TABERARETA])


# ---------- Pelajaran 3: dibuat di Okayama ----------
KIBI_TSUKURARETE = S('きびだんごは岡山でつくられています。', 'Kibidango dibuat di Okayama.', 'Kibidango are made in Okayama.',
                     [PASS_DE, TE_IMASU])
MANGA_YOMARETE = S('このまんがはせかいで読まれています。', 'Manga ini dibaca di seluruh dunia.', 'This manga is read all over the world.',
                   [PASS_DE, TE_IMASU])
NIHONGO_BENKYOU = S('日本語はインドネシアでもべんきょうされています。', 'Bahasa Jepang juga dipelajari di Indonesia.',
                    'Japanese is studied in Indonesia too.', [PASS_DE, TE_IMASU])
APURI_TSUKAWARETE = S('このアプリはたくさんの人に使われています。', 'Aplikasi ini dipakai banyak orang.',
                      'This app is used by lots of people.', [PASS_DE, TE_IMASU])
EIGO_HANASARETE = S('えいごはいろいろな国で話されています。', 'Bahasa Inggris dipakai di banyak negara.',
                    'English is spoken in many countries.', [PASS_DE, TE_IMASU])
DOKO_DE_TSUKURARETA = S('これはどこでつくられましたか。', 'Ini dibuat di mana?', 'Where was this made?', [PASS_DE, KA])

CARD_PASS_DE = card('NはN(tempat)でV(pasif)ています',
                    'Pasif juga dipakai untuk menjelaskan benda tanpa menyebut pelakunya: きびだんごは岡山でつくられています (kibidango dibuat di Okayama). Bentuk ています menunjukkan hal itu berlaku sampai sekarang.',
                    'The passive also describes things without naming who does it: きびだんごは岡山でつくられています (kibidango are made in Okayama). ています shows it is still true now.',
                    [KIBI_TSUKURARETE, MANGA_YOMARETE])

# ---------- Paket kata bergambar ----------
dorobou_w = word('dorobou', 'どろぼう', 'どろぼう', 'pencuri', 'thief', '🦹')
nuigurumi_w = word('nuigurumi', 'ぬいぐるみ', 'ぬいぐるみ', 'boneka', 'stuffed toy', '🧸')
DOROBOU = S('どろぼうにさいふをぬすまれました。', 'Dompet saya dicuri pencuri.', 'A thief stole my wallet.', [PASS_MEIWAKU])
NUIGURUMI = S('おとうとにぬいぐるみをこわされました。', 'Boneka saya dirusak adik.', 'My little brother broke my stuffed toy.', [PASS_MEIWAKU])

lesson(
    lambda: sesi(new=[dorobou_w, nuigurumi_w], card=CARD_PASS_DE,
                 sents=[KIBI_TSUKURARETE, MANGA_YOMARETE, NIHONGO_BENKYOU, DOKO_DE_TSUKURARETA, DOROBOU, NUIGURUMI]),
    lambda: sesi(sents=[APURI_TSUKAWARETE, EIGO_HANASARETE, KIBI_TSUKURARETE, DOKO_DE_TSUKURARETA, MANGA_YOMARETE,
                        SAIFU_NUSUMARETA]),
    lambda: sesi(sents=[NIHONGO_BENKYOU, APURI_TSUKAWARETE, EIGO_HANASARETE, HOMERARETA, AME_NI_FURARETA,
                        KIBI_TSUKURARETE]),
)


@exam_extra
def _r_doko(s):
    reply(s, 'Turis memegang kibidango dan bertanya asalnya:', 'A tourist holds up some kibidango and asks where they come from:',
          DOKO_DE_TSUKURARETA, KIBI_TSUKURARETE, [MANGA_YOMARETE, KAMERA_KOWASARETA])


# ---------- Pelajaran 4: hari yang sial ----------
keisatsu = word('keisatsu', 'けいさつ', meaning='polisi', english='police', emoji='👮')
DOUSHITA_NO = S('どうしたんですか。げんきがないですね。', 'Ada apa? Kamu kelihatan lesu.', "What's wrong? You look down.",
                [NDESUKA])
KYOU_WA = S('今日は雨にふられて、さいふもぬすまれたんです。', 'Hari ini saya kehujanan, dompet saya juga dicuri.',
            'Today I got caught in the rain, and my wallet got stolen too.', [PASS_MEIWAKU, NDESU])
KEISATSU = S('けいさつにれんらくしたほうがいいですよ。', 'Sebaiknya lapor ke polisi.', 'You should contact the police.')


def _r_doushita(s):
    reply(s, 'Temanmu melihatmu lesu dan bertanya. Hari ini kamu kehujanan dan dompetmu dicuri:',
          'Your friend sees you looking down and asks. Today you got rained on and your wallet was stolen:',
          DOUSHITA_NO, KYOU_WA, [HOMERARETA, MANGA_YOMARETE])


def _s_keisatsu(s):
    scene(s, 'Dompet temanmu dicuri. Kamu menyarankan lapor ke polisi.',
          "Your friend's wallet was stolen. You suggest calling the police.", KEISATSU, [TAIHEN_DESHITA, DAIJOUBU_KA])


lesson(
    lambda: sesi(new=[keisatsu],
                 sents=[DOUSHITA_NO, KYOU_WA, KEISATSU, TAIHEN_DESHITA, DAIJOUBU_KA, SAIFU_NUSUMARETA],
                 extra=[_r_doushita, _s_keisatsu, _r_saifu]),
    lambda: sesi(sents=[SHIKARARETA, HOMERARETA, DARE_NI, YOBARETA, KODOMO_SHIKARARETA, ASHI_FUMARETA, DOROBOU, NUIGURUMI],
                 extra=[_r_dare, _s_ame]),
    lambda: sesi(sents=[KIBI_TSUKURARETE, DOKO_DE_TSUKURARETA, APURI_TSUKAWARETE, KAMERA_KOWASARETA,
                        KEEKI_TABERARETA, AME_NI_FURARETA, DOROBOU, NUIGURUMI],
                 extra=[_r_doko, _s_keisatsu]),
)
kanji('足', 'kaki', 'foot, leg', 'ソク', 'あし、た(りる)')
kanji('帰', 'pulang', 'go home', 'キ', 'かえ(る)')
kanji('早', 'awal; cepat', 'early; fast', 'ソウ', 'はや(い)')
kanji('国', 'negara', 'country', 'コク', 'くに')
end_unit()

# =====================================================================================================
unit('k2-u12', 14, 'Menyuruh dan Membiarkan', 'Making and Letting',
     'Menyebut siapa menyuruh atau membiarkan, dan minta izin dengan sopan',
     'Say who makes or lets someone do something, and ask permission politely', [
         ('Disuruh bersih-bersih', 'Made to clean', 'pola'),
         ('Dibiarkan bermain', 'Let them play', 'pola'),
         ('Izinkan saya', 'Let me', 'pola'),
         ('Kerja paruh waktu', 'Part-time job', 'cerita'),
     ])

CAUS = pattern('shieki', 'N(orang)にV(kausatif)', 'menyuruh N V', 'make N V', 'こどもにやさいをたべさせます')
CAUS_LET = pattern('shieki-kyoka', 'N(orang)をV(kausatif)', 'membiarkan N V', 'let N V', 'こどもをあそばせます')
SASETE = pattern('sasete-kudasai', 'V(kausatif)てください・てもらいます', 'izinkan saya V', 'let me V, please',
                 'すこしやすませてください')

tenchou = word('tenchou', 'てんちょう', meaning='manajer toko', english='store manager', emoji='🧑‍💼')
kangaeru = verb('kangaemasu', 'かんがえる', 'かんがえる', 'ru', 'memikirkan', 'think about', '🤔')

for _v in ('vocab:soujishimasu', 'vocab:yomimasu', 'vocab:tabemasu', 'vocab:hatarakimasu', 'vocab:asobimasu',
           'vocab:shimasu', 'vocab:nemasu', 'vocab:ryuugakushimasu', 'vocab:kangaemasu', 'vocab:kaerimasu',
           'vocab:haraimasu', 'vocab:yasumimasu', 'vocab:torimasu', 'vocab:ikimasu'):
    conj(_v, 'caus')
compound('vocab:torimasu', 'caus' + 'て', 'もらいました', 'diizinkan {m}', 'was allowed to {m}')
compound('vocab:yasumimasu', 'caus' + 'て', 'もらえませんか', 'bolehkah saya {m}?', 'could I {m}?')

# ---------- Pelajaran 1: disuruh bersih-bersih ----------
HAHA_SOUJI = S('母はおとうとにへやをそうじさせました。', 'Ibu menyuruh adik membersihkan kamar.',
               'Mom made my little brother clean his room.', [CAUS])
SENSEI_YOMASERU = S('先生はがくせいに本を読ませます。', 'Guru menyuruh murid membaca buku.',
                    'The teacher has the students read books.', [CAUS])
SAKANA_TABESASERU = S('子どもにさかなを食べさせます。', 'Saya menyuruh anak makan ikan.', 'I make my kids eat fish.',
                      [CAUS])
TENCHOU_HATARAKASE = S('てんちょうはわたしに九時まではたらかせました。', 'Manajer menyuruh saya kerja sampai jam sembilan.',
                       'The manager made me work until nine.', [CAUS])
NANI_SASERU = S('子どもに何をさせますか。', 'Kamu menyuruh anakmu melakukan apa?', 'What do you have your kids do?',
                [CAUS, KA])
SHUKUDAI_SASERU = S('しゅくだいをさせます。', 'Saya suruh mengerjakan PR.', 'I have them do their homework.', [CAUS])

CARD_CAUS = card('N(orang)にV(kausatif)',
                 'Bentuk kausatif artinya menyuruh atau membuat orang lain V. Kata kerja -u: bunyi akhir ke -a + せます (読む → 読ませます). Kata kerja -ru: させます (食べる → 食べさせます). する → させます. Orang yang disuruh ditandai に.',
                 'The causative means making someone V. u-verbs: last sound to -a + せます (読む → 読ませます). ru-verbs: させます (食べる → 食べさせます). する → させます. Mark the person with に.',
                 [SENSEI_YOMASERU, SAKANA_TABESASERU])

lesson(
    lambda: sesi(new=['vocab:sakana'], card=CARD_CAUS,
                 sents=[SENSEI_YOMASERU, SAKANA_TABESASERU, HAHA_SOUJI, NANI_SASERU, SHUKUDAI_SASERU]),
    lambda: sesi(new=[tenchou],
                 sents=[TENCHOU_HATARAKASE, HAHA_SOUJI, NANI_SASERU, SHUKUDAI_SASERU, SENSEI_YOMASERU]),
    lambda: sesi(sents=[SAKANA_TABESASERU, TENCHOU_HATARAKASE, SHUKUDAI_SASERU, HAHA_SOUJI, SHIKARARETA,
                        NANI_SASERU]),
)


@exam_extra
def _r_nani(s):
    reply(s, 'Temanmu bertanya apa yang kamu suruh anakmu lakukan sepulang sekolah. Mengerjakan PR:',
          'Your friend asks what you have your kids do after school. Homework:', NANI_SASERU, SHUKUDAI_SASERU,
          [TENCHOU_HATARAKASE, SAKANA_TABESASERU])


# ---------- Pelajaran 2: dibiarkan bermain ----------
KOUEN_ASOBASE = S('子どもをこうえんであそばせます。', 'Saya membiarkan anak bermain di taman.', 'I let my kids play in the park.',
                  [CAUS_LET])
SUKINAKOTO = S('子どもにすきなことをさせます。', 'Saya membiarkan anak melakukan yang dia suka.',
               'I let my kids do what they like.', [CAUS])
NEKO_NESASERU = S('ねこをベッドでねさせます。', 'Saya membiarkan kucing tidur di kasur.', 'I let the cat sleep on the bed.',
                  [CAUS_LET])
RYUUGAKU_SASETE = S('父はわたしをりゅうがくさせてくれました。', 'Ayah mengizinkan saya kuliah di luar negeri.',
                    'My dad let me study abroad.', [CAUS_LET])
IKASETE = S('子どもを一人で行かせます。', 'Saya membiarkan anak pergi sendiri.', 'I let my child go on their own.',
            [CAUS_LET])

CARD_LET = card('N(orang)をV(kausatif)',
                'Kausatif juga berarti membiarkan atau mengizinkan: 子どもをあそばせます (membiarkan anak bermain). Dengan てくれました, artinya ada yang berbaik hati mengizinkan: りゅうがくさせてくれました.',
                'The causative can also mean letting or allowing: 子どもをあそばせます (I let the kids play). With てくれました, someone kindly let you: りゅうがくさせてくれました.',
                [KOUEN_ASOBASE, RYUUGAKU_SASETE])

lesson(
    lambda: sesi(card=CARD_LET,
                 sents=[KOUEN_ASOBASE, SUKINAKOTO, NEKO_NESASERU, IKASETE]),
    lambda: sesi(sents=[RYUUGAKU_SASETE, IKASETE, KOUEN_ASOBASE, NEKO_NESASERU, SAKANA_TABESASERU, SUKINAKOTO]),
    lambda: sesi(sents=[SUKINAKOTO, RYUUGAKU_SASETE, NEKO_NESASERU, HAHA_SOUJI, KOUEN_ASOBASE, TENCHOU_HATARAKASE]),
)


@exam_extra
def _s_neko(s):
    scene(s, 'Temanmu heran kucingmu tidur di kasur. Kamu menjelaskan memang membiarkannya.',
          'Your friend is surprised your cat sleeps on the bed. You explain you let it.', NEKO_NESASERU,
          [KOUEN_ASOBASE, SHUKUDAI_SASERU])


# ---------- Pelajaran 3: izinkan saya ----------
KANGAESASETE = S('ちょっとかんがえさせてください。', 'Biarkan saya memikirkannya dulu.', 'Let me think about it a little.',
                 [SASETE, TE_KUDASAI])
KAERASETE = S('今日は早く帰らせてください。', 'Hari ini izinkan saya pulang lebih awal.', 'Please let me go home early today.',
              [SASETE, TE_KUDASAI])
HARAWASETE = S('ここはわたしにはらわせてください。', 'Biar saya yang bayar.', 'Let me pay for this.', [SASETE, TE_KUDASAI])
YASUMASETE = S('少し休ませてください。', 'Izinkan saya istirahat sebentar.', 'Let me rest a little.', [SASETE, TE_KUDASAI])
TORASETE_MORATTA = S('ここでしゃしんをとらせてもらいました。', 'Saya diizinkan memotret di sini.', 'I was allowed to take photos here.',
                     [SASETE])
YASUMASETE_MORAE = S('あした休ませてもらえませんか。', 'Bolehkah saya libur besok?', 'Could I take tomorrow off?', [SASETE])

CARD_SASETE = card('V(kausatif)てください・てもらいます',
                   'Untuk minta izin dengan sopan, pakai kausatif + てください: 帰らせてください (izinkan saya pulang). 〜させてもらえませんか lebih halus lagi. 〜させてもらいました artinya diizinkan.',
                   'To ask permission politely, use the causative + てください: 帰らせてください (please let me go home). 〜させてもらえませんか is even softer. 〜させてもらいました means you were allowed to.',
                   [KAERASETE, KANGAESASETE])

# ---------- Paket kata bergambar ----------
reji_w = word('reji', 'レジ', 'レジ', 'kasir', 'cash register', '🧾')
epuron_w = word('epuron', 'エプロン', 'エプロン', 'celemek', 'apron', '🦺')
REJI = S('レジではたらかせてください。', 'Izinkan saya bekerja di kasir.', 'Please let me work at the register.', [SASETE])
EPURON = S('エプロンはわたしにはらわせてください。', 'Biar saya yang bayar celemeknya.', 'Let me pay for the apron.', [SASETE])

lesson(
    lambda: sesi(new=[kangaeru, reji_w, epuron_w], card=CARD_SASETE,
                 sents=[KANGAESASETE, KAERASETE, HARAWASETE, YASUMASETE, REJI, EPURON]),
    lambda: sesi(sents=[TORASETE_MORATTA, YASUMASETE_MORAE, KANGAESASETE, HARAWASETE, KAERASETE, IKASETE]),
    lambda: sesi(sents=[YASUMASETE, YASUMASETE_MORAE, TORASETE_MORATTA, KAERASETE, SUKINAKOTO, KANGAESASETE]),
)


@exam_extra
def _s_harau(s):
    scene(s, 'Selesai makan bersama temanmu, kamu mau mentraktir.', 'After eating with your friend, you want to treat them.',
          HARAWASETE, [KAERASETE, YASUMASETE])


# ---------- Pelajaran 4: kerja paruh waktu ----------
DOUSHITE_YASUMI = S('どうしてですか。', 'Kenapa?', 'Why?')
NETSU_DE = said('きのうからねつがあるんです。')
YUKKURI = S('いいですよ。ゆっくり休んでください。', 'Boleh. Istirahatlah yang cukup.', 'Sure. Get some good rest.',
            [TE_KUDASAI])


def _r_yasumi(s):
    reply(s, 'Kamu minta libur besok ke manajer. Dia bertanya kenapa. Kamu demam sejak kemarin:',
          'You ask the manager for tomorrow off. They ask why. You have had a fever since yesterday:', DOUSHITE_YASUMI,
          NETSU_DE, [HARAWASETE, NEKO_NESASERU])


def _r_yukkuri(s):
    reply(s, 'Kamu bilang ke manajer kamu demam. Manajer menjawab:', 'You tell the manager you have a fever. They answer:',
          NETSU_DE, YUKKURI, [TENCHOU_HATARAKASE, SHUKUDAI_SASERU])


def _s_morae(s):
    scene(s, 'Kamu kerja paruh waktu dan ingin minta libur besok dengan sopan.',
          'You work part-time and want to politely ask for tomorrow off.', YASUMASETE_MORAE, [KAERASETE, IKASETE])


lesson(
    lambda: sesi(sents=[YASUMASETE_MORAE, DOUSHITE_YASUMI, NETSU_DE, YUKKURI, TENCHOU_HATARAKASE, KAERASETE],
                 extra=[_s_morae, _r_yasumi, _r_yukkuri]),
    lambda: sesi(sents=[HARAWASETE, KANGAESASETE, YASUMASETE, TORASETE_MORATTA, SENSEI_YOMASERU, HAHA_SOUJI, REJI, EPURON],
                 extra=[_s_harau, _r_nani]),
    lambda: sesi(sents=[KOUEN_ASOBASE, NEKO_NESASERU, RYUUGAKU_SASETE, SUKINAKOTO, KYOU_WA, DAIJOUBU_KA, REJI, EPURON],
                 extra=[_s_neko, _r_doushita]),
)
kanji_form('kangaemasu', '考えます')
kanji_form('tenchou', '店長')
kanji('考', 'memikirkan', 'think about', 'コウ', 'かんが(える)')
kanji('着', 'memakai; tiba', 'wear; arrive', 'チャク', 'き(る)、つ(く)')
end_unit()

stage_exam(14)
