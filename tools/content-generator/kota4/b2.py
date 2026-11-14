# Kota 4 (Kobe), Tahap 2 Tetangga (stage 23): Unit 3 (〜てほしいです, 〜ないでほしいです, 〜てもらいたいです,
# 〜ように言われました・たのまれました) dan Unit 4 (〜はずです, 〜はずがありません, 〜わけです, 〜わけではありません).
from core import *
from t1 import KA
from t5 import TAI, TE_KUDASAI
from t6 import NAIDE
from t7 import DESHOU
from t8 import TARA, TE_KURERU
from k1 import NDESUGA
from k3 import KAMO

# =====================================================================================================
unit('k4-u3', 23, 'Tolong, Ya', 'Could You?',
     'Bilang apa yang kamu harapkan dari orang lain dan menyampaikan pesan',
     'Say what you hope others will do and pass on messages', [
         ('Aku harap kamu', 'I wish you would', 'pola'),
         ('Boleh titip?', 'Can I leave this with you?', 'pola'),
         ('Saling bantu', 'Helping each other', 'pola'),
         ('Paket untuk tetangga', 'A package for the neighbor', 'cerita'),
     ])

HOSHII = pattern('te-hoshii', 'Vてほしいです', 'ingin orang lain V', 'want someone to V',
                 'もうすこししずかにしてほしいです')
NAIDE_HOSHII = pattern('naide-hoshii', 'Vないでほしいです', 'ingin orang lain tidak V', "want someone not to V",
                       'よるはベランダではなさないでほしいです')
MORAITAI = pattern('te-moraitai', 'Vてもらいたいです', 'ingin minta tolong orang V', 'would like someone to V for me',
                   'にもつをあずかってもらいたいです')
YOUNI_IWARE = pattern('youni-iwaremashita', 'V(kamus/nai)ように言われました・たのまれました',
                      'diminta (orang lain) supaya V', 'was told / asked to V', 'よるはしずかにするようにいわれました')

# ---------- Pelajaran 1: aku harap kamu ----------
beranda = word('beranda', 'ベランダ', meaning='beranda, balkon', english='balcony', emoji='🪴')
sentakumono = word('sentakumono', 'せんたくもの', meaning='cucian', english='laundry', emoji='👕')
urusai = adj_i('urusai', 'うるさい', meaning='berisik', english='noisy')
chuushajou = word('chuushajou', 'ちゅうしゃじょう', meaning='tempat parkir', english='parking lot', emoji='🅿️')

SHIZUKA_HOSHII = S('もう少ししずかにしてほしいです。', 'Saya ingin mereka sedikit lebih tenang.',
                   'I wish they would be a little quieter.', [HOSHII])
SHIZUKA_SUMITAI = S('しずかなへやにすみたいです。', 'Saya ingin tinggal di kamar yang tenang.',
                    'I want to live in a quiet room.', [TAI])
BERANDA_YORU = S('夜はベランダで話さないでほしいです。', 'Saya ingin orang tidak mengobrol di beranda pada malam hari.',
                 "I wish people wouldn't talk on the balcony at night.", [NAIDE_HOSHII])
SENTAKU_BERANDA = S('せんたくものはベランダにあります。', 'Cuciannya ada di beranda.', 'The laundry is on the balcony.')
SENTAKU_AME = S('雨がふったら、せんたくものを中に入れてほしいです。',
                'Kalau hujan turun, saya ingin kamu memasukkan cucian ke dalam.',
                'If it rains, I want you to bring the laundry inside.', [TARA, HOSHII])
SENTAKU_IRETE = S('せんたくものを中に入れてください。', 'Tolong masukkan cucian ke dalam.',
                  'Please bring the laundry inside.', [TE_KUDASAI])
URUSAI_TONARI = S('となりのへやが少しうるさいです。', 'Kamar sebelah agak berisik.', 'The room next door is a bit noisy.')
URUSAI_TEREBI = S('夜、テレビの音がうるさいです。', 'Malam hari suara TV-nya berisik.', 'At night the TV is loud.')
TEREBI_CHIISAKU = S('テレビの音を小さくしてほしいです。', 'Saya ingin suara TV-nya dikecilkan.',
                    'I wish they would turn the TV down.', [HOSHII])
URUSAKU_SHINAIDE = S('うるさくしないでください。', 'Tolong jangan berisik.', "Please don't be noisy.", [NAIDE])
CHUUSHA_DOKO = S('ちゅうしゃじょうはどこですか。', 'Di mana tempat parkirnya?', 'Where is the parking lot?', [KA])
CHUUSHA_OITE = S('じてんしゃはちゅうしゃじょうにおいてください。', 'Tolong taruh sepeda di tempat parkir.',
                 'Please leave bicycles in the parking lot.', [TE_KUDASAI])
CHUUSHA_HOSHII = S('ここにじてんしゃをおかないでほしいです。', 'Saya ingin sepeda tidak ditaruh di sini.',
                   "I wish people wouldn't leave bicycles here.", [NAIDE_HOSHII])

CARD_HOSHII = card('Vてほしいです・Vないでほしいです',
                   'てほしいです artinya kamu ingin orang lain melakukan sesuatu: しずかにしてほしいです. Bandingkan dengan たいです, yang kamu sendiri ingin lakukan: しずかなへやにすみたいです. Kalau ingin orang lain tidak melakukannya, pakai ないでほしいです.',
                   "てほしいです means you want someone else to do something: しずかにしてほしいです. Compare たいです, which is what you yourself want to do: しずかなへやにすみたいです. If you want someone not to do it, use ないでほしいです.",
                   [SHIZUKA_HOSHII, SHIZUKA_SUMITAI, BERANDA_YORU])

lesson(
    lambda: sesi(new=[beranda, sentakumono], card=CARD_HOSHII,
                 sents=[SHIZUKA_HOSHII, SHIZUKA_SUMITAI, BERANDA_YORU, SENTAKU_BERANDA, SENTAKU_AME, SENTAKU_IRETE]),
    lambda: sesi(new=[urusai, chuushajou],
                 sents=[URUSAI_TONARI, URUSAI_TEREBI, TEREBI_CHIISAKU, URUSAKU_SHINAIDE, CHUUSHA_DOKO,
                        CHUUSHA_OITE, BERANDA_YORU, SENTAKU_AME]),
    lambda: sesi(sents=[CHUUSHA_HOSHII, TEREBI_CHIISAKU, URUSAI_TEREBI, SENTAKU_IRETE, SENTAKU_BERANDA,
                        CHUUSHA_OITE, SHIZUKA_HOSHII, URUSAI_TONARI]),
)


@exam_extra
def _s_terebi(s):
    scene(s, 'Suara TV tetangga terdengar sampai larut malam. Kamu bercerita ke pengelola apartemen:',
          "Your neighbor's TV can be heard late into the night. You tell the building manager:", TEREBI_CHIISAKU,
          [SHIZUKA_SUMITAI, CHUUSHA_DOKO])


# ---------- Pelajaran 2: boleh titip? ----------
rusu = word('rusu', 'るす', meaning='tidak ada di rumah', english='being away from home')
takuhaibin = word('takuhaibin', 'たくはいびん', meaning='paket kiriman', english='parcel delivery', emoji='📦')
azukaru = verb('azukarimasu', 'あずかる', 'あずかる', 'u', 'menyimpan titipan', 'look after (for someone)')
tanomu = verb('tanomimasu', 'たのむ', 'たのむ', 'u', 'minta tolong', 'ask (a favor)')
conj(tanomu, 'pass')
conj('vocab:iimasu', 'pass')
tsutaeru = verb('tsutaemasu', 'つたえる', 'つたえる', 'ru', 'menyampaikan', 'pass on (a message)')
todokeru = verb('todokemasu', 'とどける', 'とどける', 'ru', 'mengantarkan', 'deliver, drop off')

ASHITA_RUSU = S('あしたはるすです。', 'Besok saya tidak di rumah.', "I won't be home tomorrow.")
TAKUHAI_KURU = S('あした、たくはいびんが来ます。', 'Besok ada paket kiriman datang.', 'A parcel is coming tomorrow.')
TAKUHAI_NANJI = S('たくはいびんは何時に来ますか。', 'Paketnya datang jam berapa?',
                  'What time will the parcel come?', [KA])
RUSU_AZUKATTE = S('るすのとき、にもつをあずかってもらいたいんですが。',
                  'Saya ingin minta tolong dititipi paket waktu saya tidak di rumah.',
                  "I'd like to ask you to hold my package while I'm away.", [MORAITAI, NDESUGA])
TAKUHAI_AZUKATTE = S('たくはいびんをあずかってもらいたいです。', 'Saya ingin minta tolong dititipi paket kiriman.',
                     "I'd like someone to hold my parcel for me.", [MORAITAI])
AZUKARIMASU = S('いいですよ。あずかります。', 'Boleh. Saya simpankan.', "Sure. I'll hold it for you.")
TANOMIMASHITA = S('となりの人ににもつのことをたのみました。', 'Saya minta tolong tetangga sebelah soal paket.',
                  'I asked the neighbor next door about my package.')
TANOMARE = S('にもつをあずかるようにたのまれました。', 'Saya dimintai tolong menyimpan paket.',
             'I was asked to hold a package.', [YOUNI_IWARE])
IWARE_SHIZUKA = S('夜はしずかにするように言われました。', 'Saya diminta supaya tidak berisik di malam hari.',
                  'I was told to keep quiet at night.', [YOUNI_IWARE])
IWARE_OKANAI = S('ここにじてんしゃをおかないように言われました。', 'Saya diminta supaya tidak menaruh sepeda di sini.',
                 'I was told not to leave my bicycle here.', [YOUNI_IWARE])
TSUTAETE = S('おばあさんに、あした来るようにつたえてください。', 'Tolong sampaikan ke nenek supaya datang besok.',
             'Please tell the old lady to come tomorrow.', [TE_KUDASAI])
TSUTAEMASU = S('はい、つたえます。', 'Ya, nanti saya sampaikan.', "Sure, I'll pass it on.")
TODOKETE = S('このにもつをとなりにとどけてもらいたいです。', 'Saya ingin minta tolong paket ini diantar ke sebelah.',
             "I'd like someone to take this package next door.", [MORAITAI])
TODOKEMASHITA = S('となりのおばあさんににもつをとどけました。', 'Saya mengantarkan paket ke nenek sebelah.',
                  'I took the package to the old lady next door.')

CARD_MORAITAI = card('Vてもらいたいです・Vように言われました',
                     'てもらいたいです sama dengan てほしいです, tapi terasa lebih halus karena kamu menerima bantuan: にもつをあずかってもらいたいです. Kalau kamu yang diminta orang lain, pakai ように言われました atau ようにたのまれました: 夜はしずかにするように言われました.',
                     "てもらいたいです is like てほしいです, but softer, since you're receiving a favor: にもつをあずかってもらいたいです. When someone asks you to do something, use ように言われました or ようにたのまれました: 夜はしずかにするように言われました.",
                     [TAKUHAI_AZUKATTE, SHIZUKA_HOSHII, IWARE_SHIZUKA])

lesson(
    lambda: sesi(new=[rusu, takuhaibin, azukaru], card=CARD_MORAITAI,
                 sents=[ASHITA_RUSU, TAKUHAI_KURU, TAKUHAI_NANJI, TAKUHAI_AZUKATTE, RUSU_AZUKATTE, AZUKARIMASU,
                        SHIZUKA_HOSHII]),
    lambda: sesi(new=[tanomu, tsutaeru, todokeru],
                 sents=[TANOMIMASHITA, TANOMARE, IWARE_SHIZUKA, TSUTAETE, TSUTAEMASU, TODOKETE, TODOKEMASHITA,
                        ASHITA_RUSU]),
    lambda: sesi(sents=[IWARE_OKANAI, TANOMARE, TODOKETE, RUSU_AZUKATTE, TAKUHAI_KURU, TSUTAETE, AZUKARIMASU,
                        CHUUSHA_HOSHII]),
)


@exam_extra
def _r_azukaru(s):
    reply(s, 'Kamu minta tolong ke nenek Sato sebelum pergi. Ia menjawab:',
          'You ask Mrs. Sato for a favor before you leave. She answers:', RUSU_AZUKATTE, AZUKARIMASU,
          [TAKUHAI_NANJI, URUSAI_TONARI])


# ---------- Pelajaran 3: saling bantu ----------
orei = word('orei', 'おれい', meaning='tanda terima kasih', english='thank-you gift', emoji='🎁')
osusowake = word('osusowake', 'おすそわけ', meaning='berbagi pemberian', english='sharing (a gift) with others',
                 emoji='🍊')
wazawaza = word('wazawaza', 'わざわざ', meaning='sampai repot-repot', english='going out of your way', pos='adv')

OSUSOWAKE = S('りんごをたくさんもらったので、おすそわけです。', 'Saya dapat banyak apel, jadi ini untuk berbagi.',
              'I got a lot of apples, so I want to share some.')
OREI_NIMOTSU = S('にもつをあずかってくれたおれいです。', 'Ini tanda terima kasih karena sudah menyimpan paket saya.',
                 'This is a thank-you for holding my package.', [TE_KURERU])
OREI_IITAI = S('おばあさんにおれいを言いたいです。', 'Saya ingin berterima kasih ke nenek.',
               'I want to thank the old lady.', [TAI])
WAZAWAZA = S('わざわざありがとうございます。', 'Terima kasih sudah repot-repot.', 'Thank you for going to the trouble.')
WAZAWAZA_TODOKE = S('わざわざとどけてくれて、ありがとうございます。', 'Terima kasih sudah repot-repot mengantarkannya.',
                    'Thank you for taking the trouble to bring it over.', [TE_KURERU])
KASHITE = S('じてんしゃをかしてもらいたいんですが。', 'Saya ingin minta tolong dipinjami sepeda.',
            "I'd like to ask if I could borrow your bicycle.", [MORAITAI, NDESUGA])
KARITA = S('かりたじてんしゃは、あしたかえします。', 'Sepeda yang saya pinjam akan saya kembalikan besok.',
           "I'll return the bicycle I borrowed tomorrow.")
OKUTTE = S('母にこうべのおかしをおくりました。', 'Saya mengirim kue khas Kobe ke ibu saya.',
           'I sent some Kobe sweets to my mother.')
OKUTTE_HOSHII = S('母に、りんごをおくってほしいとたのみました。', 'Saya minta ibu saya mengirim apel.',
                  'I asked my mother to send me some apples.', [HOSHII])

lesson(
    lambda: sesi(new=[orei, osusowake, wazawaza],
                 sents=[OSUSOWAKE, OREI_NIMOTSU, OREI_IITAI, WAZAWAZA, WAZAWAZA_TODOKE, TODOKEMASHITA,
                        RUSU_AZUKATTE]),
    lambda: sesi(sents=[KASHITE, KARITA, OKUTTE, OKUTTE_HOSHII, OSUSOWAKE, WAZAWAZA, URUSAI_TEREBI, TANOMARE]),
    lambda: sesi(sents=[OREI_NIMOTSU, WAZAWAZA_TODOKE, KARITA, OKUTTE_HOSHII, SENTAKU_AME, IWARE_SHIZUKA,
                        CHUUSHA_DOKO, TSUTAEMASU]),
)


@exam_extra
def _s_kashite(s):
    scene(s, 'Sepedamu rusak dan kamu ingin meminjam sepeda tetangga. Kamu bilang:',
          "Your bicycle is broken and you want to borrow your neighbor's. You say:", KASHITE,
          [KARITA, OREI_IITAI])


# ---------- Pelajaran 4: paket untuk tetangga ----------
otagaisama = word('otagaisama', 'おたがいさま', meaning='sama-sama, kita saling bantu', english="we're all in it together",
                  pos='exp')

OTAGAISAMA = S('いいえ、おたがいさまです。', 'Tidak apa-apa, kita kan saling bantu.', "Not at all, we help each other out.")
NANIKA_IITE = S('何かあったら、言ってくださいね。', 'Kalau ada apa-apa, bilang saja.', 'If anything comes up, just tell me.',
                [TE_KUDASAI])


def _r_otagai(s):
    reply(s, 'Kamu berterima kasih ke nenek Sato karena sudah mengantar paketmu. Ia menjawab:',
          'You thank Mrs. Sato for bringing your package over. She answers:', WAZAWAZA_TODOKE, OTAGAISAMA,
          [OSUSOWAKE, TAKUHAI_NANJI])


@exam_extra
def _s_osusowake(s):
    scene(s, 'Kamu membawa sebagian apel kirimanmu ke rumah nenek Sato:',
          'You bring some of the apples you were sent over to Mrs. Sato:', OSUSOWAKE, [OREI_IITAI, KARITA])


lesson(
    lambda: sesi(new=[otagaisama],
                 sents=[OTAGAISAMA, WAZAWAZA_TODOKE, OSUSOWAKE, NANIKA_IITE, RUSU_AZUKATTE, TSUTAETE],
                 extra=[_r_otagai, _s_osusowake]),
    lambda: sesi(sents=[OTAGAISAMA, TODOKETE, OREI_NIMOTSU, ASHITA_RUSU, BERANDA_YORU, CHUUSHA_HOSHII, KASHITE],
                 extra=[_r_azukaru, _s_terebi]),
    lambda: sesi(sents=[OTAGAISAMA, WAZAWAZA, TAKUHAI_AZUKATTE, TANOMIMASHITA, IWARE_OKANAI, SENTAKU_IRETE,
                        URUSAKU_SHINAIDE],
                 extra=[_s_kashite, _r_otagai]),
)
kanji_form('kashimasu', '貸します')
kanji_form('karimasu', '借ります')
kanji_form('kaeshimasu', '返します')
kanji_form('okurimasu', '送ります')
kanji_form('tsutaemasu', '伝えます')
kanji_form('tanomimasu', '頼みます')
kanji_form('tonari', '隣')
kanji('貸', 'meminjamkan', 'lend', 'タイ', 'か(す)')
kanji('借', 'meminjam', 'borrow', 'シャク', 'か(りる)')
kanji('返', 'mengembalikan', 'return (something)', 'ヘン', 'かえ(す)')
kanji('送', 'mengirim', 'send', 'ソウ', 'おく(る)')
kanji('伝', 'menyampaikan', 'pass on (a message)', 'デン', 'つた(える)')
kanji('頼', 'meminta, mengandalkan', 'request, rely on', 'ライ', 'たの(む)、たよ(る)')
kanji('隣', 'sebelah', 'next to', 'リン', 'となり')
end_unit()

# =====================================================================================================
unit('k4-u4', 23, 'Pasti Begitu', 'It Must Be',
     'Menyimpulkan dengan yakin dan meluruskan salah paham',
     'Draw confident conclusions and clear up misunderstandings', [
         ('Seharusnya sampai', 'It should arrive', 'pola'),
         ('Pantas saja', 'No wonder', 'pola'),
         ('Bukan begitu', "That's not it", 'pola'),
         ('Paket yang hilang', 'The missing package', 'cerita'),
     ])

gloss('はず', 'はず', 'seharusnya (yakin)', 'should be, is expected to')
# わけ ditulis utuh dengan akhirannya supaya tidak terbaca sebagai 分け (分けます).
gloss('わけです', 'わけです', 'makanya, pantas', "that's why")
gloss('わけではありません', 'わけではありません', 'bukan berarti', "it's not that")

HAZU = pattern('hazu-desu', '(biasa)はずです', 'seharusnya ~ (yakin)', "should be ~ (I'm sure)",
               'きょうとどくはずです')
HAZU_NAI = pattern('hazu-ga-arimasen', '(biasa)はずがありません', 'tidak mungkin ~', "there's no way ~",
                   'まちがえるはずがありません')
WAKE = pattern('wake-desu', '(biasa)わけです', 'pantas ~, makanya ~', "that's why ~", 'だから、とどかないわけです')
WAKE_DEWA = pattern('wake-dewa-arimasen', '(biasa)わけではありません', 'bukan berarti ~', "it's not that ~",
                    'きらいなわけではありません')

# ---------- Pelajaran 1: seharusnya sampai ----------
todoku = verb('todokimasu', 'とどく', 'とどく', 'u', 'sampai (kiriman)', 'arrive (of a delivery)')
fuzaihyou = word('fuzaihyou', 'ふざいひょう', meaning='kertas pemberitahuan kiriman', english='missed delivery slip',
                 emoji='🧾')
haitatsu = word('haitatsu', 'はいたつ', meaning='pengantaran', english='delivery')
yuubinkyoku = word('yuubinkyoku', 'ゆうびんきょく', meaning='kantor pos', english='post office', emoji='🏤')
posuto = word('posuto', 'ポスト', meaning='kotak pos', english='mailbox', emoji='📮')

HAZU_KYOU = S('きのうおくったから、きょうとどくはずです。', 'Saya mengirimnya kemarin, jadi seharusnya sampai hari ini.',
              'I sent it yesterday, so it should arrive today.', [HAZU])
MADA_TODOKANAI = S('にもつがまだとどきません。', 'Paketnya belum sampai juga.', "The package still hasn't arrived.")
TODOKU_DESHOU = S('あしたはとどくでしょう。', 'Besok mungkin sampai.', "It'll probably arrive tomorrow.", [DESHOU])
FUZAI_DOA = S('ドアにふざいひょうがありました。', 'Ada kertas pemberitahuan kiriman di pintu.',
              'There was a missed delivery slip on the door.')
FUZAI_HAZU = S('ふざいひょうがあるから、にもつは来たはずです。', 'Ada kertas pemberitahuan, jadi paketnya pasti sudah datang.',
               "There's a slip, so the package must have come.", [HAZU])
HAITATSU_HAZU = S('はいたつは六時のはずです。', 'Pengantarannya seharusnya jam enam.',
                  'The delivery should be at six.', [HAZU])
HAITATSU_NANJI = S('はいたつは何時ですか。', 'Pengantarannya jam berapa?', 'What time is the delivery?', [KA])
YUUBIN_HAZU = S('ゆうびんきょくは九時に開くはずです。', 'Kantor pos seharusnya buka jam sembilan.',
                'The post office should open at nine.', [HAZU])
YUUBIN_IKU = S('ふざいひょうを持って、ゆうびんきょくに行きます。', 'Saya pergi ke kantor pos membawa kertas pemberitahuan.',
               "I'm taking the slip to the post office.")
POSUTO_IRETA = S('てがみをポストに入れました。', 'Saya memasukkan surat ke kotak pos.', 'I put the letter in the mailbox.')
POSUTO_HAZU = S('てがみはきのうポストに入れたから、もうとどいたはずです。',
                'Saya memasukkan suratnya ke kotak pos kemarin, jadi seharusnya sudah sampai.',
                'I mailed the letter yesterday, so it should have arrived by now.', [HAZU])

CARD_HAZU = card('(biasa)はずです・はずがありません',
                 'はずです dipakai kalau kamu yakin karena ada alasannya: きのうおくったから、きょうとどくはずです. でしょう lebih ragu, hanya dugaan. はずがありません artinya tidak mungkin: まちがえるはずがありません. Kata benda memakai の: 六時のはずです.',
                 "はずです is for when you're sure because you have a reason: きのうおくったから、きょうとどくはずです. でしょう is less sure, just a guess. はずがありません means there's no way: まちがえるはずがありません. Nouns take の: 六時のはずです.",
                 [HAZU_KYOU, TODOKU_DESHOU, HAITATSU_HAZU])

lesson(
    lambda: sesi(new=[todoku, fuzaihyou], card=CARD_HAZU,
                 sents=[HAZU_KYOU, MADA_TODOKANAI, TODOKU_DESHOU, FUZAI_DOA, FUZAI_HAZU, TAKUHAI_KURU]),
    lambda: sesi(new=[haitatsu, yuubinkyoku, posuto],
                 sents=[HAITATSU_HAZU, HAITATSU_NANJI, YUUBIN_HAZU, YUUBIN_IKU, POSUTO_IRETA, POSUTO_HAZU,
                        HAZU_KYOU, FUZAI_DOA]),
    lambda: sesi(sents=[POSUTO_HAZU, YUUBIN_IKU, FUZAI_HAZU, MADA_TODOKANAI, HAITATSU_NANJI, HAITATSU_HAZU,
                        TODOKU_DESHOU, YUUBIN_HAZU]),
)


@exam_extra
def _r_todoku(s):
    reply(s, 'Temanmu cemas karena paket dari ibumu belum datang. Kamu menenangkannya:',
          "Your friend is worried the package from your mother hasn't come. You reassure them:", MADA_TODOKANAI,
          HAZU_KYOU, [YUUBIN_IKU, HAITATSU_NANJI])


# ---------- Pelajaran 2: pantas saja ----------
tashika = word('tashika', 'たしか', meaning='kalau tidak salah', english='if I remember right', pos='adv')
machigaeru = verb('machigaemasu', 'まちがえる', 'まちがえる', 'ru', 'salah (melakukan)', 'get wrong, mistake')
douride = word('douride', 'どうりで', meaning='pantas saja', english='no wonder', pos='adv')
henji = word('henji', 'へんじ', meaning='balasan, jawaban', english='reply')

TASHIKA_OKUTTA = S('たしか、きのうおくったはずです。', 'Kalau tidak salah, saya sudah mengirimnya kemarin.',
                   'If I remember right, I sent it yesterday.', [HAZU])
MACHIGAETA = S('じゅうしょをまちがえたかもしれません。', 'Mungkin saya salah menulis alamat.',
               'I might have gotten the address wrong.', [KAMO])
MACHIGAE_HAZUNAI = S('じゅうしょをまちがえるはずがありません。', 'Tidak mungkin saya salah menulis alamat.',
                     "There's no way I got the address wrong.", [HAZU_NAI])
RUSU_HAZUNAI = S('となりのおばあさんは毎日いるから、るすのはずがありません。',
                 'Nenek sebelah ada di rumah setiap hari, jadi tidak mungkin dia pergi.',
                 "The old lady next door is home every day, so there's no way she's out.", [HAZU_NAI])
DOURIDE = S('どうりで、とどかないわけです。', 'Pantas saja tidak sampai.', "No wonder it didn't arrive.", [WAKE])
MACHIGAE_WAKE = S('じゅうしょをまちがえたから、とどかなかったわけです。', 'Alamatnya salah, makanya tidak sampai.',
                  "The address was wrong, so that's why it didn't arrive.", [WAKE])
HENJI_KONAI = S('メールのへんじがまだ来ません。', 'Balasan surelnya belum datang.', "The reply to my email hasn't come yet.")
HENJI_WAKE = S('るすだったから、へんじがなかったわけです。', 'Dia tidak di rumah, makanya tidak ada balasan.',
               "They were away, so that's why there was no reply.", [WAKE])
HENJI_KUDASAI = S('へんじをください。', 'Tolong balas, ya.', 'Please reply.')

CARD_WAKE = card('(biasa)わけです',
                 'わけです dipakai kalau kamu baru paham sebabnya, jadi hasilnya terasa wajar: じゅうしょをまちがえたから、とどかなかったわけです. Sering dipakai bersama どうりで (pantas saja). Bandingkan dengan はずです, yang menebak sesuatu yang belum terjadi.',
                 "わけです is for when you've just understood the reason, so the result makes sense: じゅうしょをまちがえたから、とどかなかったわけです. It often goes with どうりで (no wonder). Compare はずです, which predicts something that hasn't happened yet.",
                 [MACHIGAE_WAKE, DOURIDE, HAZU_KYOU])

lesson(
    lambda: sesi(new=[tashika, machigaeru], card=CARD_WAKE,
                 sents=[TASHIKA_OKUTTA, MACHIGAETA, MACHIGAE_HAZUNAI, MACHIGAE_WAKE, RUSU_HAZUNAI, MADA_TODOKANAI]),
    lambda: sesi(new=[douride, henji],
                 sents=[DOURIDE, HENJI_KONAI, HENJI_WAKE, HENJI_KUDASAI, MACHIGAE_WAKE, TASHIKA_OKUTTA,
                        POSUTO_IRETA]),
    lambda: sesi(sents=[DOURIDE, HENJI_WAKE, MACHIGAETA, RUSU_HAZUNAI, MACHIGAE_HAZUNAI, HENJI_KONAI,
                        FUZAI_HAZU, YUUBIN_IKU]),
)


@exam_extra
def _r_douride(s):
    reply(s, 'Petugas pos memeriksa paketmu dan bilang alamatnya salah. Kamu bergumam:',
          'The postal clerk checks your package and says the address is wrong. You mutter:', MACHIGAETA, DOURIDE,
          [HENJI_KUDASAI, POSUTO_IRETA])


# ---------- Pelajaran 3: bukan begitu ----------
betsuni = word('betsuni', 'べつに', meaning='tidak terlalu, tidak juga', english='not particularly', pos='adv')
futsuu = word('futsuu', 'ふつう', meaning='biasa, biasanya', english='usual, usually')
igai = word('igai', 'いがい', meaning='selain', english='other than')
kanarazu = word('kanarazu', 'かならず', meaning='pasti, selalu', english='without fail', pos='adv')
nedan = word('nedan', 'ねだん', meaning='harga', english='price')
hyouji = word('hyouji', 'ひょうじ', meaning='keterangan tertulis, label', english='label, notice')

KIRAI_WAKEDEWA = S('きらいなわけではありません。', 'Bukan berarti saya tidak suka.', "It's not that I dislike it.", [WAKE_DEWA])
BETSUNI = S('べつにいそがしいわけではありません。', 'Saya tidak sibuk-sibuk amat, kok.', "It's not like I'm that busy.",
            [WAKE_DEWA])
FUTSUU_FUTSUKA = S('ふつうはすぐとどきます。', 'Biasanya cepat sampai.', 'It usually arrives quickly.')
ITSUMO_OSOI = S('いつもおくれるわけではありません。', 'Bukan berarti selalu terlambat.', "It's not that it's always late.",
                [WAKE_DEWA])
IGAI = S('日曜日いがいは、毎日はいたつがあります。', 'Selain hari Minggu, ada pengantaran setiap hari.',
         'There are deliveries every day except Sunday.')
KANARAZU = S('あしたはかならず電話します。', 'Besok saya pasti menelepon.', "I'll call you tomorrow for sure.")
KANARAZU_KAESU = S('かりたものは、かならずかえします。', 'Barang yang saya pinjam pasti saya kembalikan.',
                   'I always return things I borrow.')
NEDAN_HYOUJI = S('ねだんのひょうじがありません。', 'Tidak ada label harganya.', "There's no price label.")
HYOUJI_YOMU = S('にもつのひょうじをよく読んでください。', 'Tolong baca baik-baik keterangan di paketnya.',
                'Please read the label on the package carefully.', [TE_KUDASAI])
WASURENAIDE = S('ふざいひょうをわすれないでください。', 'Jangan lupa bawa kertas pemberitahuannya.',
                "Don't forget the delivery slip.", [NAIDE])
NEDAN_TAKAI = S('ねだんがたかいわけではありません。', 'Bukan berarti harganya mahal.', "It's not that the price is high.",
                [WAKE_DEWA])

lesson(
    lambda: sesi(new=[betsuni, futsuu, igai],
                 sents=[KIRAI_WAKEDEWA, BETSUNI, FUTSUU_FUTSUKA, ITSUMO_OSOI, IGAI, DOURIDE, HAZU_KYOU]),
    lambda: sesi(new=[kanarazu, nedan, hyouji],
                 sents=[KANARAZU, KANARAZU_KAESU, NEDAN_HYOUJI, HYOUJI_YOMU, NEDAN_TAKAI, FUTSUU_FUTSUKA, BETSUNI]),
    lambda: sesi(sents=[ITSUMO_OSOI, IGAI, KANARAZU, NEDAN_TAKAI, HYOUJI_YOMU, MACHIGAE_WAKE, RUSU_HAZUNAI,
                        WASURENAIDE]),
)


@exam_extra
def _s_betsuni(s):
    scene(s, 'Temanmu mengira kamu tidak mau ikut karena sibuk. Kamu meluruskannya:',
          "Your friend thinks you won't come because you're busy. You set it straight:", BETSUNI,
          [KANARAZU, HENJI_KUDASAI])


# ---------- Pelajaran 4: paket yang hilang ----------
lesson(
    lambda: sesi(sents=[MADA_TODOKANAI, HAZU_KYOU, FUZAI_DOA, YUUBIN_IKU, WASURENAIDE, MACHIGAE_WAKE, DOURIDE, KANARAZU],
                 extra=[_r_todoku, _r_douride]),
    lambda: sesi(sents=[TASHIKA_OKUTTA, POSUTO_HAZU, HENJI_WAKE, IGAI, FUTSUU_FUTSUKA, ITSUMO_OSOI, NEDAN_HYOUJI],
                 extra=[_s_betsuni, _r_todoku]),
    lambda: sesi(sents=[RUSU_HAZUNAI, MACHIGAE_HAZUNAI, HAITATSU_HAZU, KANARAZU_KAESU, BETSUNI, HYOUJI_YOMU,
                        HENJI_KUDASAI],
                 extra=[_r_douride, _s_betsuni]),
)
kanji_form('todokimasu', '届きます')
kanji_form('todokemasu', '届けます')
kanji_form('nimotsu', '荷物')
kanji_form('mono', '物')
kanji_form('okuremasu', '遅れます')
kanji_form('wasuremasu', '忘れます')
kanji_form('machigaemasu', '間違えます')
kanji_form('kanarazu', '必ず')
kanji('届', 'sampai, mengantar', 'deliver, reach', '', 'とど(く)、とど(ける)')
kanji('荷', 'muatan', 'load, baggage', 'カ', 'に')
kanji('物', 'barang', 'thing', 'ブツ、モツ', 'もの')
kanji('遅', 'lambat, terlambat', 'slow, late', 'チ', 'おく(れる)、おそ(い)')
kanji('忘', 'lupa', 'forget', 'ボウ', 'わす(れる)')
kanji('違', 'beda, salah', 'differ, mistake', 'イ', 'ちが(う)')
kanji('必', 'pasti', 'surely', 'ヒツ', 'かなら(ず)')
end_unit()

stage_exam(23)
