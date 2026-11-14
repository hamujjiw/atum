# Tahap 6: Unit 11 (bab 17 dan 18, bentuk nai dan bentuk kamus) dan Unit 12 (bab 19 dan 20, bentuk ta dan bentuk biasa).
from core import *
from t1 import KA, WD, JA, NO, SAN, KONO, DOKO
from t2 import (JINI, MASEN, MASHITA, MASENDESHITA, NE, YO, WO, DE_BASHO, E, DESHITA, KARAMADE, WO_SHIMASU,
                MASENKA, MASHOU, TO_WITH)
from t3 import I_DESU, KUNAI, GA_SUKI, GA_ARU, KARA, TOTEMO, DOU, GA_JOUZU, GA_WAKARU
from t4 import NI_GA, POS, KAI
from t5 import TAI, TE_KUDASAI, TE_IMASU, TEKARA, TE_CHAIN, NI_IKU

stage(8, 'Bentuk Kata Kerja', 'Verb Forms',
      'Bentuk nai, bentuk kamus, bentuk ta, pengalaman, dan bicara santai dengan teman.',
      'The nai form, dictionary form, ta form, experiences, and casual talk with friends.', 'ahli-bentuk-te')

# =====================================================================================================
unit('u11', 8, 'Harus dan Bisa', 'Musts and Abilities',
     'Melarang dengan sopan, bilang harus atau tidak perlu, dan bercerita kemampuan serta hobi',
     'Ask people not to do things, say what you must or need not do, and talk about skills and hobbies', [
         ('Jangan, ya', "Please don't", 'pola'),
         ('Harus atau tidak perlu?', 'Must or need not?', 'pola'),
         ('Bisa dan hobi', 'Skills and hobbies', 'pola'),
         ('Di dokter', 'At the doctor', 'cerita'),
     ])

NAIDE = pattern('naide-kudasai', 'Vないでください', 'tolong jangan V', "please don't V", 'しんぱいしないでください')
NAKEREBA = pattern('nakereba', 'Vなければなりません', 'harus V', 'must V', 'くすりをのまなければなりません')
NAKUTEMO = pattern('nakutemo', 'Vなくてもいいです', 'tidak perlu V', "don't have to V", 'はらわなくてもいいです')
MADENI = pattern('madeni', 'N(waktu)までに', 'paling lambat N', 'by N (deadline)', 'あしたまでに')
KOTO_DEKIRU = pattern('koto-ga-dekimasu', 'Vことができます', 'bisa V', 'can V', 'ピアノをひくことができます')
SHUMI = pattern('shumi-koto', 'しゅみはVことです', 'hobi saya V', 'my hobby is V-ing', 'しゅみはうたをうたうことです')
MAENI = pattern('mae-ni', 'V(kamus)まえに', 'sebelum V', 'before V-ing', 'ねるまえに')
gloss('なりません', 'なりません', '(harus)', '(must)')
gloss('までに', 'までに', 'paling lambat', 'by (deadline)')
gloss('こと', 'こと', 'hal, (me-)', 'thing, -ing')
gloss('まえに', 'まえに', 'sebelum', 'before')
gloss('いいです', 'いいです', 'boleh, baik', "it's fine")
gloss('三日', 'みっか', 'tiga hari; tanggal 3', 'three days; the 3rd')
gloss('どうしましたか', 'どうしましたか', 'ada apa?', "what's wrong?", romaji='dō shimashita ka')
spare('ください', NAIDE)
spare('こと', KOTO_DEKIRU)

# ---------- Pelajaran 1: jangan, ya ----------
kusuri = word('kusuri', 'くすり', meaning='obat', english='medicine', emoji='💊')
shinpai = verb('shinpaishimasu', 'しんぱいする', 'しんぱいする', 'suru', 'khawatir', 'worry', '😟')
wasureru = verb('wasuremasu', 'わすれる', 'わすれる', 'ru', 'lupa', 'forget', '🤔')
pasupooto = word('pasupooto', 'パスポート', meaning='paspor', english='passport', emoji='🛂')
sawaru = verb('sawarimasu', 'さわる', 'さわる', 'u', 'menyentuh', 'touch', '👆')
oku = verb('okimasu-put', 'おく', 'おく', 'u', 'menaruh', 'put, place')

SHINPAI_NAIDE = S('しんぱいしないでください。', 'Jangan khawatir.', "Please don't worry.", [NAIDE])
DAIJOUBU_YO = S('だいじょうぶですよ。', 'Tidak apa-apa kok.', "It's okay, really.", [YO])
SHASHIN_NAIDE = S('ここでしゃしんをとらないでください。', 'Tolong jangan memotret di sini.', "Please don't take photos here.",
                  [NAIDE, DE_BASHO])
MADO_NAIDE = S('まどをあけないでください。', 'Tolong jangan buka jendelanya.', "Please don't open the window.", [NAIDE])
DAIJOUBU_Q = S('だいじょうぶですか。', 'Apakah Anda baik-baik saja?', 'Are you okay?', [KA])
PASU_NAIDE = S('パスポートをわすれないでください。', 'Jangan lupa paspor.', "Don't forget your passport.", [NAIDE])
KASA_WASURE = S('でんしゃにかさをわすれました。', 'Payung saya ketinggalan di kereta.', 'I left my umbrella on the train.',
                [MASHITA])
KUSURI_WASURE = S('くすりをわすれないでください。',
                  'Jangan lupa obatnya.', "Don't forget your medicine.", [NAIDE])
SAWARANAIDE = S('これにさわらないでください。', 'Tolong jangan sentuh ini.', "Please don't touch this.", [NAIDE])
KOKO_OKANAIDE = S('ここににもつをおかないでください。', 'Tolong jangan taruh barang di sini.', "Please don't leave your bags here.",
                  [NAIDE])
NIMOTSU_OITE = S('にもつはあそこにおいてください。', 'Tolong taruh barangnya di sana.', 'Please put your bags over there.',
                 [TE_KUDASAI])

CARD_NAIDE = card('Vないでください',
                  'Bentuk ない adalah bentuk negatif biasa: とります → とらない, あけます → あけない. Tambah でください untuk minta jangan.',
                  'The ない form is the plain negative: とります → とらない, あけます → あけない. Add でください to ask someone not to.',
                  [SHINPAI_NAIDE, SHASHIN_NAIDE])

lesson(
    lambda: sesi(new=[kusuri, shinpai], card=CARD_NAIDE,
                 sents=[SHINPAI_NAIDE, DAIJOUBU_YO, SHASHIN_NAIDE, MADO_NAIDE, DAIJOUBU_Q]),
    lambda: sesi(new=[wasureru, pasupooto],
                 sents=[PASU_NAIDE, KASA_WASURE, KUSURI_WASURE, SHINPAI_NAIDE, MADO_NAIDE, DAIJOUBU_YO]),
    lambda: sesi(new=[sawaru, oku],
                 sents=[SAWARANAIDE, KOKO_OKANAIDE, NIMOTSU_OITE, PASU_NAIDE, SHASHIN_NAIDE, KASA_WASURE],
                 extra=[change_to(NIMOTSU_OITE, 'other', 'にもつはあそこにおかないでください。',
                                  ['にもつはあそこにおきました。', 'にもつはあそこにおきたいです。'], [NAIDE])]),
)


@exam_extra
def _s_shinpai(s):
    scene(s, 'Temanmu cemas soal ujian. Kamu menenangkannya.', "Your friend is anxious about an exam. You reassure them.",
          SHINPAI_NAIDE, [DAIJOUBU_Q, SAWARANAIDE])


# ---------- Pelajaran 2: harus atau tidak perlu? ----------
dasu = verb('dashimasu', '出す', 'だす', 'u', 'menyerahkan, mengeluarkan', 'hand in, take out')
repooto = word('repooto', 'レポート', meaning='laporan', english='report', emoji='📄')
harau = verb('haraimasu', 'はらう', 'はらう', 'u', 'membayar', 'pay', '💴')
kaze = word('kaze', 'かぜ', meaning='flu, masuk angin', english='cold (illness)', emoji='🤧')
kaesu = verb('kaeshimasu', 'かえす', 'かえす', 'u', 'mengembalikan', 'return (something)')

REPOOTO_DASU = S('あしたまでにレポートを出さなければなりません。', 'Saya harus menyerahkan laporan paling lambat besok.',
                 'I have to hand in my report by tomorrow.', [NAKEREBA, MADENI])
NANJI_MADENI = S('何時までに来なければなりませんか。', 'Paling lambat jam berapa saya harus datang?',
                 'By what time do I have to come?', [NAKEREBA, MADENI, KA])
KUJI_MADENI = S('九時までに来てください。', 'Tolong datang paling lambat jam sembilan.', 'Please come by nine.',
                [MADENI, TE_KUDASAI])
BENKYOU_NAKEREBA = S('きょうはべんきょうしなければなりません。', 'Hari ini saya harus belajar.', 'I have to study today.',
                     [NAKEREBA])
HARAWANAKUTE = S('おかねをはらわなくてもいいです。', 'Tidak perlu membayar.', "You don't have to pay.", [NAKUTEMO])
HARAU_Q = S('おかねをはらわなければなりませんか。', 'Apakah saya harus membayar?', 'Do I have to pay?', [NAKEREBA, KA])
ASHITA_KONAKUTE = S('あしたは来なくてもいいです。', 'Besok Anda tidak perlu datang.', "You don't have to come tomorrow.",
                    [NAKUTEMO])
KAZE_KUSURI = S('かぜですから、くすりを飲まなければなりません。', 'Karena flu, saya harus minum obat.',
                "I have a cold, so I have to take medicine.", [KARA, NAKEREBA])
HON_KAESU = S('金曜日までにほんをかえしてください。',
              'Tolong kembalikan bukunya paling lambat hari Jumat.', 'Please return the book by Friday.',
              [MADENI, TE_KUDASAI])
KAESANAKUTE = S('ほんはまだかえさなくてもいいです。', 'Bukunya belum perlu dikembalikan.', "You don't need to return the book yet.",
                [NAKUTEMO])
KAZE_YASUMU = S('かぜですから、学校を休みます。', 'Karena flu, saya libur sekolah.', "I have a cold, so I'm skipping school.",
                [KARA])

CARD_NAKEREBA = card('Vなければなりません・Vなくてもいいです',
                     'Harus: bentuk ない tanpa い + ければなりません (出さなければなりません). Tidak perlu: ない jadi なくてもいいです. までに artinya paling lambat.',
                     'Must: the ない form without い + ければなりません (出さなければなりません). Need not: ない becomes なくてもいいです. までに means by (a deadline).',
                     [REPOOTO_DASU, HARAWANAKUTE])

lesson(
    lambda: sesi(new=[dasu, repooto], card=CARD_NAKEREBA,
                 sents=[REPOOTO_DASU, NANJI_MADENI, KUJI_MADENI, BENKYOU_NAKEREBA, ASHITA_KONAKUTE]),
    lambda: sesi(new=[harau, kaze],
                 sents=[HARAWANAKUTE, HARAU_Q, KAZE_KUSURI, KAZE_YASUMU, BENKYOU_NAKEREBA, REPOOTO_DASU]),
    lambda: sesi(new=[kaesu],
                 sents=[HON_KAESU, KAESANAKUTE, ASHITA_KONAKUTE, HARAU_Q, KUJI_MADENI, KAZE_KUSURI],
                 extra=[change_to(BENKYOU_NAKEREBA, 'other', 'きょうはべんきょうしなくてもいいです。',
                                  ['きょうはべんきょうしました。', 'きょうはべんきょうしたいです。'], [NAKUTEMO])]),
)


@exam_extra
def _r_harau(s):
    reply(s, 'Kamu petugas museum. Pengunjung bertanya. Masuknya gratis:', 'You work at a museum. A visitor asks. Entry is free:', HARAU_Q, HARAWANAKUTE,
          [REPOOTO_DASU, KUJI_MADENI])


# ---------- Pelajaran 3: bisa dan hobi ----------
dekiru = verb('dekimasu', 'できる', 'できる', 'ru', 'bisa, dapat', 'can, be able to', '💪')
piano = word('piano', 'ピアノ', meaning='piano', english='piano', emoji='🎹')
hiku = verb('hikimasu', 'ひく', 'ひく', 'u', 'memainkan (alat musik)', 'play (an instrument)')
shumi = word('shumi', 'しゅみ', emoji='🎨')
uta = word('uta', 'うた', meaning='lagu', english='song', emoji='🎤')
utau = verb('utaimasu', 'うたう', 'うたう', 'u', 'menyanyi', 'sing')
zehi = word('zehi', 'ぜひ', pos='adv')

PIANO_DEKIRU = S('ピアノをひくことができます。', 'Saya bisa bermain piano.', 'I can play the piano.', [KOTO_DEKIRU])
NIHONGO_DEKIRU = S('にほんごができます。', 'Saya bisa bahasa Jepang.', 'I can speak Japanese.', [KOTO_DEKIRU])
NANI_DEKIRU_Q = S('何ができますか。', 'Anda bisa apa?', 'What can you do?', [KOTO_DEKIRU, KA])
OYOGU_DEKIRU_Q = S('およぐことができますか。', 'Apakah Anda bisa berenang?', 'Can you swim?', [KOTO_DEKIRU, KA])
IIE_DEKINAI = S('いいえ、できません。', 'Tidak, saya tidak bisa.', "No, I can't.", [MASEN])
SHUMI_UTA = S('わたしのしゅみはうたをうたうことです。', 'Hobi saya adalah bernyanyi.', 'My hobby is singing.', [SHUMI, NO])
SHUMI_Q = S('しゅみは何ですか。', 'Hobi Anda apa?', "What's your hobby?", [WD, KA])
SHUMI_EIGA = S('しゅみはえいがを見ることです。', 'Hobi saya adalah menonton film.', 'My hobby is watching movies.', [SHUMI])
UTA_JOUZU = S('リナさんはうたがじょうずです。', 'Mbak Rina pandai bernyanyi.', 'Rina is a good singer.', [SAN, GA_JOUZU])
NERU_MAE = S('ねるまえに、ほんを読みます。', 'Sebelum tidur, saya membaca buku.', 'I read before going to bed.', [MAENI])
TABERU_MAE = S('食べるまえに、手をあらいます。', 'Sebelum makan, saya mencuci tangan.', 'I wash my hands before eating.', [MAENI])
ZEHI_KITE = S('ぜひ来てください。', 'Datanglah, ya.', 'Please do come.', [TE_KUDASAI])
ZEHI_IKITAI = S('ぜひ行きたいです。', 'Saya ingin sekali pergi.', "I'd love to go.", [TAI])
NIHON_MAE = S('にほんへ行くまえに、にほんごをべんきょうしました。', 'Sebelum pergi ke Jepang, saya belajar bahasa Jepang.',
              'Before going to Japan, I studied Japanese.', [MAENI, MASHITA])

CARD_KOTO = card('Vことができます・しゅみはVことです',
                 'Bentuk kamus adalah bentuk dasar kata kerja: 見ます → 見る, 行きます → 行く. Bentuk kamus + ことができます artinya bisa.',
                 'The dictionary form is the basic verb form: 見ます → 見る, 行きます → 行く. Dictionary form + ことができます means can.',
                 [PIANO_DEKIRU, SHUMI_UTA])
CARD_MAENI = card('V(kamus)まえに',
                  'Bentuk kamus + まえに artinya sebelum: ねるまえに sebelum tidur.',
                  'Dictionary form + まえに means before: ねるまえに is before sleeping.',
                  [NERU_MAE, TABERU_MAE])

lesson(
    lambda: sesi(new=[dekiru, piano, hiku], card=CARD_KOTO,
                 sents=[PIANO_DEKIRU, NIHONGO_DEKIRU, NANI_DEKIRU_Q, OYOGU_DEKIRU_Q, IIE_DEKINAI]),
    lambda: sesi(new=[shumi, uta, utau],
                 sents=[SHUMI_UTA, SHUMI_Q, SHUMI_EIGA, UTA_JOUZU, PIANO_DEKIRU, NANI_DEKIRU_Q]),
    lambda: sesi(new=[zehi], card=CARD_MAENI,
                 sents=[NERU_MAE, TABERU_MAE, ZEHI_KITE, ZEHI_IKITAI, NIHON_MAE, SHUMI_EIGA]),
)


@exam_extra
def _r_shumi(s):
    reply(s, 'Teman barumu bertanya. Kamu suka menonton film:', 'Your new friend asks. You love watching movies:', SHUMI_Q,
          SHUMI_EIGA, [PIANO_DEKIRU, UTA_JOUZU])


@exam_extra
def _r_oyogu(s):
    reply(s, 'Temanmu bertanya. Kamu tidak bisa berenang:', "Your friend asks. You can't swim:", OYOGU_DEKIRU_Q,
          IIE_DEKINAI, [NIHONGO_DEKIRU, ZEHI_IKITAI])


# ---------- Pelajaran 4: di dokter ----------
nodo = word('nodo', 'のど', meaning='tenggorokan', english='throat')
itai = adj_i('itai', 'いたい', meaning='sakit', english='painful, hurts', emoji='🤕')
netsu = word('netsu', 'ねつ', meaning='demam', english='fever', emoji='🤒')
ofuro = word('ofuro', 'おふろ', meaning='bak mandi', english='bath', emoji='🛁')

NODO_ITAI = S('のどがいたいです。', 'Tenggorokan saya sakit.', 'My throat hurts.', [I_DESU])
NETSU_ARU = S('ねつがあります。', 'Saya demam.', 'I have a fever.', [GA_ARU])
DOU_SHIMASHITA = S('どうしましたか。', 'Ada apa?', "What's wrong?", [KA])
KUSURI_NONDE = S('このくすりを飲んでください。', 'Tolong minum obat ini.', 'Please take this medicine.', [TE_KUDASAI, KONO])
OFURO_NAIDE = S('きょうはおふろに入らないでください。', 'Hari ini jangan berendam dulu.', "Please don't take a bath today.",
                [NAIDE])
MAINICHI_KUSURI = S('毎日くすりを飲まなければなりませんか。', 'Apakah saya harus minum obat setiap hari?',
                    'Do I have to take medicine every day?', [NAKEREBA, KA])
MIKKA_NOMU = S('三日飲んでください。', 'Tolong minum selama tiga hari.', 'Please take it for three days.', [TE_KUDASAI])
NETSU_YASUMU = S('ねつがありますから、しごとを休みます。', 'Karena demam, saya tidak masuk kerja.',
                 "I have a fever, so I'm taking the day off work.", [KARA])


@exam_extra
def _r_isha(s):
    reply(s, 'Dokter bertanya. Tenggorokanmu sakit:', 'The doctor asks. Your throat hurts:', DOU_SHIMASHITA, NODO_ITAI,
          [NETSU_YASUMU, KUSURI_NONDE])


@exam_extra
def _r_kusuri(s):
    reply(s, 'Kamu dokternya. Pasien bertanya soal obat. Obatnya cukup tiga hari:', "You're the doctor. A patient asks about the medicine. Three days is enough:",
          MAINICHI_KUSURI, MIKKA_NOMU, [OFURO_NAIDE, NODO_ITAI])


lesson(
    lambda: sesi(new=[nodo, itai, netsu],
                 sents=[NODO_ITAI, NETSU_ARU, DOU_SHIMASHITA, KUSURI_NONDE, NETSU_YASUMU, KAZE_KUSURI],
                 extra=[_r_isha]),
    lambda: sesi(new=[ofuro],
                 sents=[OFURO_NAIDE, MAINICHI_KUSURI, MIKKA_NOMU, KUSURI_NONDE, SHINPAI_NAIDE, DAIJOUBU_YO],
                 extra=[_r_kusuri]),
    lambda: sesi(sents=[NETSU_YASUMU, HARAWANAKUTE, REPOOTO_DASU, NERU_MAE, SHUMI_UTA, PASU_NAIDE, OYOGU_DEKIRU_Q],
                 extra=[_r_oyogu, _s_shinpai, _r_harau]),
)
end_unit()

# =====================================================================================================
unit('u12', 8, 'Pengalaman dan Santai', 'Experiences and Casual Talk',
     'Cerita pengalaman, beberapa kegiatan sekaligus, perubahan, dan bicara santai dengan teman',
     'Talk about experiences, several activities at once, changes, and chat casually with friends', [
         ('Pernah?', 'Have you ever?', 'pola'),
         ('Ini dan itu', 'This and that', 'pola'),
         ('Jadi...', 'Becoming...', 'pola'),
         ('Ngobrol santai', 'Casual chat', 'cerita'),
     ])

TAKOTO = pattern('ta-koto-ga-arimasu', 'Vたことがあります', 'pernah V', 'have V-ed before', 'すもうをみたことがあります')
TARI = pattern('tari-tari', 'V1たり、V2たりします', 'V1, V2, dan lain-lain', 'do things like V1 and V2',
               'そうじしたり、せんたくしたりします')
NARU = pattern('ni-narimasu', '〜くなります・〜になります', 'menjadi ~', 'become ~', 'さむくなりました')
FUTSUU = pattern('futsuu', 'bentuk biasa', 'bentuk biasa untuk bicara santai', 'plain form for casual talk',
                 'あした、ひま？')
gloss('一度', 'いちど', 'satu kali', 'once')
gloss('だ', 'だ', 'adalah (santai)', 'is (casual)')
gloss('じゃない', 'じゃない', 'bukan (santai)', "isn't (casual)", romaji='ja nai')
gloss('うん', 'うん', 'iya (santai)', 'yeah')
gloss('ううん', 'ううん', 'nggak (santai)', 'nah')
spare('こと', TAKOTO)

# ---------- Pelajaran 1: pernah? ----------
sumou = word('sumou', 'すもう', meaning='sumo', english='sumo', emoji='🤼')
fujisan = word('fujisan', 'ふじさん', meaning='Gunung Fuji', english='Mount Fuji', emoji='🗻')
kimono = word('kimono', 'きもの', meaning='kimono', english='kimono', emoji='👘')
kiru_w = verb('kimasu-wear', '着る', 'きる', 'ru', 'memakai (baju)', 'wear (clothes)')
onsen = word('onsen', 'おんせん', meaning='pemandian air panas', english='hot spring', emoji='♨️')
kabuki = word('kabuki', 'かぶき', meaning='kabuki', english='kabuki', emoji='🎭')
manga = word('manga', 'まんが')

SUMOU_MITA = S('すもうを見たことがあります。', 'Saya pernah menonton sumo.', "I've seen sumo.", [TAKOTO])
FUJI_Q = S('ふじさんにのぼったことがありますか。', 'Apakah Anda pernah mendaki Gunung Fuji?', 'Have you ever climbed Mount Fuji?',
           [TAKOTO, KA])
ICHIDO_MO = S('いいえ、一度もありません。', 'Belum, belum pernah sama sekali.', "No, never.", [TAKOTO])
NIHON_ITTA_Q = S('にほんへ行ったことがありますか。', 'Apakah Anda pernah pergi ke Jepang?', 'Have you ever been to Japan?',
                 [TAKOTO, KA])
HAI_ICHIDO = S('はい、一度あります。', 'Ya, sekali.', 'Yes, once.', [TAKOTO])
KIMONO_KITA = S('きものを着たことがあります。', 'Saya pernah memakai kimono.', "I've worn a kimono before.", [TAKOTO])
KIMONO_Q = S('きものを着たことがありますか。', 'Apakah Anda pernah memakai kimono?', 'Have you ever worn a kimono?',
             [TAKOTO, KA])
ONSEN_HAITTA = S('おんせんに入ったことがあります。', 'Saya pernah berendam di pemandian air panas.',
                 "I've been in a hot spring.", [TAKOTO])
SUSHI_TABETA_Q = S('すしを食べたことがありますか。', 'Apakah Anda pernah makan sushi?', 'Have you ever had sushi?', [TAKOTO, KA])
KABUKI_MITA_Q = S('かぶきを見たことがありますか。', 'Apakah Anda pernah menonton kabuki?', 'Have you ever seen kabuki?',
                  [TAKOTO, KA])
MANGA_YONDA = S('にほんごでまんがを読んだことがあります。', 'Saya pernah membaca manga dalam bahasa Jepang.',
                "I've read manga in Japanese.", [TAKOTO])
FUJI_MITAI = S('ふじさんを見たいです。', 'Saya ingin melihat Gunung Fuji.', 'I want to see Mount Fuji.', [TAI])

CARD_TAKOTO = card('Vたことがあります',
                   'Bentuk た sama dengan bentuk て, tapi て jadi た: 見て → 見た, 行って → 行った. Bentuk た + ことがあります artinya pernah.',
                   'The た form is like the て form with て changed to た: 見て → 見た, 行って → 行った. た form + ことがあります means have done before.',
                   [SUMOU_MITA, FUJI_Q])

lesson(
    lambda: sesi(new=[sumou, fujisan], card=CARD_TAKOTO,
                 sents=[SUMOU_MITA, FUJI_Q, ICHIDO_MO, NIHON_ITTA_Q, HAI_ICHIDO, FUJI_MITAI]),
    lambda: sesi(new=[kimono, kiru_w],
                 sents=[KIMONO_KITA, KIMONO_Q, SUSHI_TABETA_Q, ICHIDO_MO, SUMOU_MITA, HAI_ICHIDO]),
    lambda: sesi(new=[onsen, kabuki, manga],
                 sents=[ONSEN_HAITTA, KABUKI_MITA_Q, MANGA_YONDA, NIHON_ITTA_Q, KIMONO_KITA, FUJI_MITAI],
                 extra=[change_to(SUMOU_MITA, 'other', 'すもうを見たことがありますか。',
                                  ['すもうを見ました。', 'すもうを見たいです。'], [TAKOTO, KA])]),
)


@exam_extra
def _r_itta(s):
    reply(s, 'Temanmu bertanya. Kamu sudah sekali ke Jepang:', "Your friend asks. You've been to Japan once:",
          NIHON_ITTA_Q, HAI_ICHIDO, [ICHIDO_MO, FUJI_MITAI])


# ---------- Pelajaran 2: ini dan itu ----------
souji = verb('soujishimasu', 'そうじする', 'そうじする', 'suru', 'bersih-bersih', 'clean (up)', '🧹')
sentaku = verb('sentakushimasu', 'せんたくする', 'せんたくする', 'suru', 'mencuci baju', 'do laundry', '🧺')
yasuminohi = word('yasuminohi', '休みの日', 'やすみのひ', emoji='📅')
geemu = word('geemu', 'ゲーム')
gitaa = word('gitaa', 'ギター', meaning='gitar', english='guitar', emoji='🎸')

SOUJI_TARI = S('日曜日はそうじしたり、せんたくしたりします。', 'Hari Minggu saya bersih-bersih, mencuci baju, dan lain-lain.',
               'On Sundays I do things like cleaning and laundry.', [TARI])
YASUMI_NANI_Q = S('休みの日は何をしますか。', 'Di hari libur Anda melakukan apa?', 'What do you do on your days off?',
                  [WO, KA])
GEEMU_TARI = S('ゲームをしたり、えいがを見たりします。', 'Saya main gim, menonton film, dan lain-lain.',
               'I do things like play games and watch movies.', [TARI])
KINOU_TARI = S('きのうはそうじしたり、ほんを読んだりしました。', 'Kemarin saya bersih-bersih, membaca buku, dan lain-lain.',
               'Yesterday I did things like cleaning and reading.', [TARI, MASHITA])
SOUJI_NAKEREBA = S('きょうはへやをそうじしなければなりません。', 'Hari ini saya harus membersihkan kamar.',
                   'I have to clean my room today.', [NAKEREBA])
GEEMU_SUKI = S('ゲームがすきです。', 'Saya suka gim.', 'I like games.', [GA_SUKI])
SENTAKU_Q = S('毎日せんたくしますか。', 'Apakah Anda mencuci baju setiap hari?', 'Do you do laundry every day?', [KA])
GITAA_TARI = S('ギターをひいたり、うたをうたったりします。', 'Saya main gitar, bernyanyi, dan lain-lain.',
               'I do things like play guitar and sing.', [TARI])
YASUMI_TARI = S('休みの日はうみでおよいだり、山にのぼったりします。', 'Di hari libur saya berenang di pantai, mendaki gunung, dan lain-lain.',
                'On days off I do things like swim at the beach and climb mountains.', [TARI])

CARD_TARI = card('V1たり、V2たりします',
                 'Untuk menyebut beberapa kegiatan sebagai contoh, pakai bentuk た + り, lalu akhiri dengan します.',
                 'To give a few example activities, use the た form + り, then end with します.',
                 [SOUJI_TARI, GEEMU_TARI])

lesson(
    lambda: sesi(new=[souji, sentaku], card=CARD_TARI,
                 sents=[SOUJI_TARI, SOUJI_NAKEREBA, SENTAKU_Q, KINOU_TARI]),
    lambda: sesi(new=[yasuminohi, geemu],
                 sents=[YASUMI_NANI_Q, GEEMU_TARI, GEEMU_SUKI, YASUMI_TARI, SOUJI_TARI, KINOU_TARI]),
    lambda: sesi(new=[gitaa],
                 sents=[GITAA_TARI, YASUMI_TARI, KINOU_TARI, SOUJI_NAKEREBA, ONSEN_HAITTA, GEEMU_TARI, SENTAKU_Q],
                 extra=[_r_itta]),
)


@exam_extra
def _r_yasumi(s):
    reply(s, 'Temanmu bertanya soal hari liburmu:', 'Your friend asks about your days off:', YASUMI_NANI_Q, GEEMU_TARI,
          [SOUJI_NAKEREBA, GEEMU_SUKI])


# ---------- Pelajaran 3: jadi... ----------
naru = verb('narimasu', 'なる', 'なる', 'u', 'menjadi', 'become', '🌱')
genki = adj_na('genki', 'げんき')
kanji_form('genki', '元気')
kanji('元', 'asal; awal', 'origin; beginning', 'ゲン、ガン', 'もと')
shourai = word('shourai', 'しょうらい', meaning='masa depan', english='the future', emoji='🔮')
otona = word('otona', 'おとな', emoji='🧑')
kanji_form('otona', '大人')
pairotto = word('pairotto', 'パイロット', meaning='pilot', english='pilot', emoji='🧑‍✈️')

GENKI_NARU = S('げんきになりました。', 'Saya sudah sehat lagi.', 'I got better.', [NARU])
SAMUKU_NARU = S('さむくなりました。', 'Sekarang jadi dingin.', "It's gotten cold.", [NARU])
SENSEI_NARITAI = S('せんせいになりたいです。', 'Saya ingin menjadi guru.', 'I want to become a teacher.', [NARU, TAI])
SHOURAI_Q = S('しょうらい何になりたいですか。', 'Kelak Anda ingin menjadi apa?', 'What do you want to be in the future?',
              [NARU, TAI, KA])
PAIROTTO = S('パイロットになりたいです。', 'Saya ingin menjadi pilot.', 'I want to become a pilot.', [NARU, TAI])
NIHONGO_JOUZU_NARU = S('にほんごがじょうずになりました。', 'Bahasa Jepang saya jadi lancar.', 'My Japanese has gotten good.',
                       [NARU, GA_JOUZU])
HEYA_KIREI = S('へやがきれいになりました。', 'Kamarnya jadi bersih.', 'The room got clean.', [NARU])
ATSUKU_NARU = S('あつくなりましたね。', 'Sudah jadi panas, ya.', "It's gotten hot, huh.", [NARU, NE])
HATACHI = S('リナさんはいしゃになりました。', 'Mbak Rina sudah menjadi dokter.',
            'Rina became a doctor.', [SAN, NARU])

OTONA_NARITAI = S('はやくおとなになりたいです。', 'Saya ingin cepat jadi dewasa.', 'I want to grow up fast.', [NARU, TAI])
CARD_NARU = card('〜くなります・〜になります',
                 'Untuk perubahan: kata sifat -i jadi く + なります (さむくなります), benda dan kata sifat -na + になります (げんきになります).',
                 'For changes: i-adjectives become く + なります (さむくなります), nouns and na-adjectives take になります (げんきになります).',
                 [SAMUKU_NARU, GENKI_NARU])

lesson(
    lambda: sesi(new=[naru, genki], card=CARD_NARU,
                 sents=[GENKI_NARU, SAMUKU_NARU, SENSEI_NARITAI, ATSUKU_NARU, HEYA_KIREI]),
    lambda: sesi(new=[shourai, pairotto],
                 sents=[SHOURAI_Q, PAIROTTO, NIHONGO_JOUZU_NARU, HATACHI, SENSEI_NARITAI, GENKI_NARU]),
    lambda: sesi(new=[otona],
                 sents=[OTONA_NARITAI, HEYA_KIREI, ATSUKU_NARU, NIHONGO_JOUZU_NARU, SOUJI_TARI, SHOURAI_Q, HATACHI],
                 extra=[_r_yasumi]),
)


@exam_extra
def _r_shourai(s):
    reply(s, 'Gurumu bertanya cita-citamu. Kamu ingin jadi pilot:', 'Your teacher asks about your dream job. You want to be a pilot:',
          SHOURAI_Q, PAIROTTO, [GENKI_NARU, HEYA_KIREI])


# ---------- Pelajaran 4: ngobrol santai ----------
hima = adj_na('hima', 'ひま')
sugoi = adj_i('sugoi', 'すごい')
kawaii = adj_i('kawaii', 'かわいい')
keeki = word('keeki', 'ケーキ', meaning='kue', english='cake', emoji='🍰')

ASHITA_HIMA = S('あした、ひま？', 'Besok senggang?', 'Free tomorrow?', [FUTSUU])
UN_HIMA = S('うん、ひまだよ。', 'Iya, senggang kok.', "Yeah, I'm free.", [FUTSUU, YO])
EIGA_MINAI = S('いっしょにえいが見ない？', 'Mau nonton film bareng?', 'Wanna watch a movie together?', [FUTSUU])
UN_MIRU = S('うん、見る。', 'Iya, mau.', "Yeah, let's.", [FUTSUU])
KINOU_NANI_SHITA = S('きのう何した？', 'Kemarin ngapain?', 'What did you do yesterday?', [FUTSUU])
EIGA_MITA = S('えいがを見た。', 'Nonton film.', 'I watched a movie.', [FUTSUU])
KEEKI_OISHII = S('このケーキ、おいしい？', 'Kue ini enak?', 'Is this cake good?', [FUTSUU])
UUN_OISHIKUNAI = S('ううん、あまりおいしくない。', 'Nggak, nggak begitu enak.', 'Nah, not really.', [FUTSUU, TOTEMO])
ISOGASHII_Q = S('今、いそがしい？', 'Lagi sibuk?', 'Busy right now?', [FUTSUU])
UUN_DAIJOUBU = S('ううん、だいじょうぶ。', 'Nggak, santai kok.', "Nah, I'm good.", [FUTSUU])
ASHITA_IKU_Q = S('あした学校へ行く？', 'Besok ke sekolah?', 'Going to school tomorrow?', [FUTSUU])
UUN_IKANAI = S('ううん、行かない。', 'Nggak, nggak pergi.', 'Nah, not going.', [FUTSUU])
NEKO_KAWAII = S('このねこ、かわいい！', 'Kucing ini lucu!', 'This cat is so cute!', [FUTSUU])
SUGOI_NE = S('すごいね！', 'Keren, ya!', "That's amazing!", [FUTSUU, NE])
POLITE_EIGA = S('きのうえいがを見ました。', 'Kemarin saya menonton film.', 'I watched a movie yesterday.', [WO, MASHITA])

CARD_FUTSUU = card('Bentuk biasa',
                   'Dengan teman dekat dan keluarga, orang Jepang memakai bentuk biasa: 見ます → 見る, 見ません → 見ない, 見ました → 見た, ひまです → ひまだ. Pertanyaan cukup dengan nada naik, tanpa か.',
                   'With close friends and family, Japanese uses the plain form: 見ます → 見る, 見ません → 見ない, 見ました → 見た, ひまです → ひまだ. Questions just rise in tone, without か.',
                   [ASHITA_HIMA, EIGA_MINAI], 'Plain form')


@exam_extra
def _r_hima(s):
    reply(s, 'Teman dekatmu bertanya santai. Besok kamu senggang:', "Your close friend asks casually. You're free tomorrow:",
          ASHITA_HIMA, UN_HIMA, [UUN_IKANAI, EIGA_MITA])


@exam_extra
def _r_eiga(s):
    reply(s, 'Teman dekatmu mengajak nonton film. Kamu mau:', 'Your close friend asks you to a movie. You want to go:',
          EIGA_MINAI, UN_MIRU, [UUN_OISHIKUNAI, KINOU_NANI_SHITA])


lesson(
    lambda: sesi(new=[hima], card=CARD_FUTSUU,
                 sents=[ASHITA_HIMA, UN_HIMA, EIGA_MINAI, UN_MIRU, KINOU_NANI_SHITA, EIGA_MITA]),
    lambda: sesi(new=[keeki],
                 sents=[KEEKI_OISHII, UUN_OISHIKUNAI, ISOGASHII_Q, UUN_DAIJOUBU, ASHITA_IKU_Q, UUN_IKANAI],
                 extra=[_r_hima]),
    lambda: sesi(new=[sugoi, kawaii],
                 sents=[NEKO_KAWAII, SUGOI_NE, EIGA_MITA, ASHITA_IKU_Q, UN_HIMA, KEEKI_OISHII, UUN_IKANAI],
                 extra=[_r_eiga, change_to(POLITE_EIGA, 'plain', 'きのうえいがを見た。',
                                           ['きのうえいがを見る。', 'きのうえいがを見ない。'], [FUTSUU])]),
)
kanji('度', 'kali; derajat', 'times; degree', 'ド、ト', 'たび')
end_unit()

stage_exam(8)
checkpoint(8)
