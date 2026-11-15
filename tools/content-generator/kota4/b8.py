# Kota 4 (Kobe), Tahap 8 Sampai Jumpa, Kobe (stage 29): Unit 15 (Nのかわりに・Vかわりに, Vたびに・Nのたびに,
# Nのついでに・Vついでに) dan Unit 16 (〜ばよかったです, 〜なければよかったです, 〜ておけばよかったです, 〜のに padahal).
from core import *
from t2 import NE, MASHOU
from t5 import TAI, TE_KUDASAI, TE_IMASU
from t6 import NAKEREBA
from t7 import TOKI
from t8 import TE_KURERU
from k1 import POT_NEG
from k2 import NAGARA, TEOKU
from k3 import VOL, TAHOU
from k4 import TAMENI
from k7 import NODE

# =====================================================================================================
unit('k4-u15', 29, 'Sekalian dan Gantian', 'Instead and While at It',
     'Bertukar tugas, menyebut "setiap kali", dan menitip sesuatu sekalian',
     'Swap chores, say "every time", and ask for something while someone is at it', [
         ('Gantian', 'Taking turns', 'pola'),
         ('Setiap kali', 'Every time', 'pola'),
         ('Sekalian', 'While you\'re at it', 'pola'),
         ('Masak bareng', 'Cooking together', 'cerita'),
     ])

gloss('かわりに', 'かわりに', 'sebagai ganti, menggantikan', 'instead of, in place of')
gloss('たびに', 'たびに', 'setiap kali', 'every time')
gloss('三階', 'さんがい', 'lantai tiga', 'third floor')
gloss('何階', 'なんがい', 'lantai berapa', 'which floor')

KAWARINI = pattern('kawari-ni', 'Nのかわりに・V(kamus)かわりに', 'menggantikan N, sebagai ganti V',
                   'instead of N, in exchange for V', 'ははのかわりに、わたしがつくります')
TABINI = pattern('tabi-ni', 'V(kamus)たびに・Nのたびに', 'setiap kali V atau N', 'every time V or N',
                 'となりのおばあさんにあうたびに')
TSUIDENI = pattern('tsuide-ni', 'V(kamus)ついでに・Nのついでに', 'sekalian V atau N', 'while V-ing, while at N',
                   'かいもののついでに')

# ---------- Pelajaran 1: gantian ----------
touban = word('touban', '当番', 'とうばん', meaning='giliran tugas', english='turn on duty, duty roster', emoji='📋')
koutai = word('koutai', 'こうたい', meaning='bergantian, tukar giliran', english='taking turns, swapping shifts')

GOMI_TOUBAN = S('来週は、わたしがごみの当番です。', 'Minggu depan giliran saya urusan sampah.',
                "Next week I'm on trash duty.")
RYOURI_TOUBAN = S('きょうは、わたしがりょうりの当番です。', 'Hari ini giliran saya masak.', "It's my turn to cook today.")
KOUTAI_TOMO = S('友だちと当番をこうたいしました。', 'Saya tukar giliran dengan teman.', 'I swapped turns with a friend.')
TAME_HAHA = S('母のために、りょうりを作ります。', 'Saya masak untuk ibu saya.', 'I cook for my mom.', [TAMENI])
KAWARI_HAHA = S('母のかわりに、わたしがりょうりを作ります。', 'Saya masak menggantikan ibu saya.',
                "I'm cooking instead of my mom.", [KAWARINI])
KAWARI_OBAASAN = S('隣のおばあさんのかわりに、ごみの当番をします。',
                   'Saya ambil giliran sampah menggantikan nenek sebelah.',
                   "I'm doing trash duty in place of the old lady next door.", [KAWARINI])
KOUTAI_DE = S('そうじの当番は、こうたいでします。', 'Giliran bersih-bersih dilakukan bergantian.',
              'We take turns on cleaning duty.')

CARD_KAWARI = card('Nのかわりに・Vかわりに',
                   'ために artinya untuk atau demi orang itu: 母のために、りょうりを作ります. かわりに artinya menggantikan, orang itu tidak melakukannya: 母のかわりに、わたしがりょうりを作ります. Sesudah kata kerja bentuk kamus, かわりに artinya sebagai gantinya, seperti tukar tugas: わたしがりょうりを作るかわりに、そうじをしてくれる？',
                   'ために means for someone\'s sake: 母のために、りょうりを作ります. かわりに means in their place, so they don\'t do it: 母のかわりに、わたしがりょうりを作ります. After a dictionary-form verb, かわりに means in exchange, like swapping chores: わたしがりょうりを作るかわりに、そうじをしてくれる？',
                   [TAME_HAHA, KAWARI_HAHA, KAWARI_OBAASAN])

obentou = word('obentou', 'おべんとう', meaning='bekal makanan', english='boxed lunch', emoji='🍱')
aji = word('aji', 'あじ', meaning='rasa (makanan)', english='taste, flavor')

KAWARI_SOUJI = S('わたしがりょうりを作るかわりに、そうじをしてくれる？',
                 'Gantinya aku yang masak, kamu yang bersih-bersih, ya?',
                 "I'll cook, and in exchange, could you clean?", [KAWARINI, TE_KURERU])
BENTOU_TSUKURU = S('あしたのおべんとうは、わたしが作ります。', 'Bekal besok saya yang buat.',
                   "I'll make tomorrow's lunch.")
BENTOU_KAWARI = S('父のかわりに、母がおべんとうを作りました。', 'Ibu saya membuat bekal menggantikan ayah saya.',
                  'My mom made the lunch instead of my dad.', [KAWARINI])
AJI_DOU = S('このりょうりは、どんなあじですか。', 'Masakan ini rasanya seperti apa?', 'What does this dish taste like?')
AJI_II = S('おばあさんのりょうりは、あじがやさしいです。', 'Masakan nenek rasanya lembut.',
           "Grandma's cooking has a gentle flavor.")

lesson(
    lambda: sesi(new=[touban, koutai], card=CARD_KAWARI,
                 sents=[GOMI_TOUBAN, RYOURI_TOUBAN, KOUTAI_TOMO, TAME_HAHA, KAWARI_HAHA, KAWARI_OBAASAN, KOUTAI_DE]),
    lambda: sesi(new=[obentou],
                 sents=[KAWARI_SOUJI, BENTOU_TSUKURU, BENTOU_KAWARI, KAWARI_HAHA, GOMI_TOUBAN, KOUTAI_TOMO,
                        KAWARI_OBAASAN]),
    lambda: sesi(new=[aji],
                 sents=[AJI_DOU, AJI_II, KAWARI_SOUJI, BENTOU_KAWARI, RYOURI_TOUBAN, KOUTAI_DE, TAME_HAHA,
                        BENTOU_TSUKURU]),
)


@exam_extra
def _r_souji(s):
    reply(s, 'Temanmu bilang hari ini dia malas masak. Kamu menawarkan tukar tugas:',
          "Your friend says they don't feel like cooking today. You offer to swap chores:", RYOURI_TOUBAN,
          KAWARI_SOUJI, [AJI_DOU, GOMI_TOUBAN])


# ---------- Pelajaran 2: setiap kali ----------
yasai = word('yasai', '野菜', 'やさい', meaning='sayur', english='vegetables', emoji='🥬')
satou = word('satou', 'さとう', meaning='gula', english='sugar', emoji='🍬')
shouyu = word('shouyu', 'しょうゆ', meaning='kecap asin', english='soy sauce', emoji='🫙')

TOKI_YASAI = S('スーパーに行ったとき、野菜を買いました。', 'Waktu ke supermarket, saya beli sayur.',
               'When I went to the supermarket, I bought vegetables.', [TOKI])
TABI_YASAI = S('スーパーに行くたびに、野菜を買います。', 'Setiap kali ke supermarket, saya beli sayur.',
               'Every time I go to the supermarket, I buy vegetables.', [TABINI])
TABI_OBAASAN = S('隣のおばあさんに会うたびに、野菜をもらいます。', 'Setiap kali ketemu nenek sebelah, saya dapat sayur.',
                 'Every time I see the old lady next door, she gives me vegetables.', [TABINI])
TABI_OMIYAGE = S('りょこうのたびに、おみやげを買います。', 'Setiap kali jalan-jalan, saya beli oleh-oleh.',
                 'Every time I travel, I buy souvenirs.', [TABINI])
SATOU_IRETE = S('さとうを少し入れてください。', 'Tolong masukkan sedikit gula.', 'Please put in a little sugar.',
                [TE_KUDASAI])
SHOUYU_NAI = S('しょうゆがありません。', 'Kecap asinnya tidak ada.', "We're out of soy sauce.")
SHOUYU_SATOU = S('しょうゆとさとうを入れます。', 'Saya masukkan kecap asin dan gula.',
                 'I add soy sauce and sugar.')

CARD_TABI = card('V(kamus)たびに・Nのたびに',
                 'とき menyebut satu waktu: スーパーに行ったとき、野菜を買いました. たびに artinya setiap kali, jadi hal itu selalu terjadi: スーパーに行くたびに、野菜を買います. Sesudah kata kerja pakai bentuk kamus, sesudah kata benda pakai の: りょこうのたびに、おみやげを買います.',
                 'とき names one time: スーパーに行ったとき、野菜を買いました. たびに means every time, so it always happens: スーパーに行くたびに、野菜を買います. Use the dictionary form after a verb, and の after a noun: りょこうのたびに、おみやげを買います.',
                 [TOKI_YASAI, TABI_YASAI, TABI_OMIYAGE])

nabe = word('nabe', 'なべ', meaning='panci; hidangan panci', english='pot; hot pot', emoji='🍲')
yakimasu = verb('yakimasu', 'やく', 'やく', 'u', 'memanggang, membakar', 'grill, bake')

NABE_FUYU = S('冬は、なべりょうりがおいしいです。', 'Di musim dingin, hidangan panci enak.', 'Hot pot is great in winter.')
NABE_TABI = S('冬になるたびに、母はなべりょうりを作ります。', 'Setiap musim dingin tiba, ibu saya membuat hidangan panci.',
              'Every time winter comes, my mom makes hot pot.', [TABINI])
YAKU_NIKU = S('にくをやきます。', 'Saya memanggang daging.', "I'll grill the meat.")
YAKU_PAN = S('朝、パンをやきました。', 'Pagi tadi saya memanggang roti.', 'I toasted bread this morning.')
YAKU_TABI = S('パンをやくたびに、家族がよろこびます。', 'Setiap kali saya memanggang roti, keluarga saya senang.',
              'Every time I bake bread, my family is happy.', [TABINI])

lesson(
    lambda: sesi(new=[yasai, satou, shouyu], card=CARD_TABI,
                 sents=[TOKI_YASAI, TABI_YASAI, TABI_OBAASAN, TABI_OMIYAGE, SATOU_IRETE, SHOUYU_NAI, SHOUYU_SATOU]),
    lambda: sesi(new=[nabe, yakimasu, 'vocab:niku'],
                 sents=[NABE_FUYU, NABE_TABI, YAKU_NIKU, YAKU_PAN, YAKU_TABI, TABI_YASAI, SATOU_IRETE]),
    lambda: sesi(sents=[TABI_OBAASAN, YAKU_TABI, SHOUYU_SATOU, NABE_TABI, TABI_OMIYAGE, YAKU_NIKU, SHOUYU_NAI,
                        KAWARI_HAHA]),
)


@exam_extra
def _s_obaasan(s):
    scene(s, 'Temanmu heran kulkasmu penuh sayur. Kamu menjelaskan:',
          "Your friend is surprised your fridge is full of vegetables. You explain:", TABI_OBAASAN,
          [NABE_FUYU, SHOUYU_NAI])


# ---------- Pelajaran 3: sekalian ----------
tsuideni = word('tsuideni', 'ついでに', meaning='sekalian', english='while (you\'re) at it', pos='adv')
zairyou = word('zairyou', 'ざいりょう', meaning='bahan', english='ingredients, materials', emoji='🧺')

NAGARA_RYOURI = S('おんがくを聞きながら、りょうりを作ります。', 'Saya masak sambil mendengarkan musik.',
                  'I cook while listening to music.', [NAGARA])
TSUIDE_KAIMONO = S('買いものに行くついでに、しょうゆを買ってくれる？',
                   'Sekalian belanja, tolong belikan kecap asin, ya?',
                   'While you\'re out shopping, could you pick up some soy sauce?', [TSUIDENI, TE_KURERU])
TSUIDE_SANPO = S('さんぽのついでに、ゆうびんきょくへ行きました。', 'Sekalian jalan-jalan, saya mampir ke kantor pos.',
                 'I went to the post office while I was out for a walk.', [TSUIDENI])
TSUIDE_SATOU = S('ついでに、さとうもおねがいします。', 'Sekalian gulanya juga, ya.', 'Sugar too, while you\'re at it.')
ZAIRYOU_KATTA = S('りょうりのざいりょうを買いました。', 'Saya membeli bahan masakan.', 'I bought the ingredients.')
ZAIRYOU_NANGAI = S('ざいりょうは何階にありますか。', 'Bahan masakan ada di lantai berapa?',
                   'Which floor are the ingredients on?')

CARD_TSUIDE = card('Vついでに・Nのついでに',
                   'ながら artinya dua hal dilakukan bersamaan: おんがくを聞きながら、りょうりを作ります. ついでに artinya sekalian: kamu sedang melakukan satu hal, lalu memakai kesempatan itu untuk hal lain: 買いものに行くついでに、しょうゆを買ってくれる？ Sesudah kata benda pakai の: さんぽのついでに. ついでに sendiri juga bisa di awal kalimat.',
                   'ながら means doing two things at once: おんがくを聞きながら、りょうりを作ります. ついでに means while you\'re at it: you\'re doing one thing and use the chance to do another: 買いものに行くついでに、しょうゆを買ってくれる？ After a noun, use の: さんぽのついでに. ついでに can also start a sentence on its own.',
                   [NAGARA_RYOURI, TSUIDE_KAIMONO, TSUIDE_SANPO])

manaita = word('manaita', 'まないた', meaning='talenan', english='cutting board', emoji='🔪')
kirimasu = verb('kirimasu', 'きる', 'きる', 'u', 'memotong', 'cut')

HEYA_SANGAI = S('わたしの部屋は三階です。', 'Kamar saya di lantai tiga.', 'My apartment is on the third floor.')
MANAITA_KIRU = S('まないたで野菜をきります。', 'Saya memotong sayur di atas talenan.',
                 'I cut the vegetables on the cutting board.')
NIKU_KITTE = S('にくをきってください。', 'Tolong potong dagingnya.', 'Please cut the meat.', [TE_KUDASAI])
MANAITA_ARAU = S('まないたを洗ってください。', 'Tolong cuci talenannya.', 'Please wash the cutting board.',
                 [TE_KUDASAI])
TSUIDE_GOMI = S('ごみを出すついでに、ポストにてがみを入れました。',
                'Sekalian buang sampah, saya memasukkan surat ke kotak pos.',
                'While taking out the trash, I dropped a letter in the mailbox.', [TSUIDENI])

lesson(
    lambda: sesi(new=[tsuideni, zairyou], card=CARD_TSUIDE,
                 sents=[NAGARA_RYOURI, TSUIDE_KAIMONO, TSUIDE_SANPO, TSUIDE_SATOU, ZAIRYOU_KATTA, ZAIRYOU_NANGAI]),
    lambda: sesi(new=[manaita, kirimasu],
                 sents=[HEYA_SANGAI, MANAITA_KIRU, NIKU_KITTE, MANAITA_ARAU, TSUIDE_GOMI, TSUIDE_KAIMONO,
                        ZAIRYOU_NANGAI]),
    lambda: sesi(sents=[TSUIDE_GOMI, TSUIDE_SATOU, MANAITA_KIRU, HEYA_SANGAI, TSUIDE_SANPO, ZAIRYOU_KATTA,
                        TABI_YASAI, KAWARI_SOUJI]),
)


@exam_extra
def _r_tsuide(s):
    reply(s, 'Temanmu bilang mau ke supermarket. Kamu titip sesuatu:',
          'Your friend says they\'re going to the supermarket. You ask them to grab something:', TABI_YASAI,
          TSUIDE_KAIMONO, [HEYA_SANGAI, MANAITA_ARAU])


# ---------- Pelajaran 4: masak bareng ----------
yudemasu = verb('yudemasu', 'ゆでる', 'ゆでる', 'ru', 'merebus', 'boil')
tsukurikata = word('tsukurikata', 'つくりかた', meaning='cara membuat', english='how to make, recipe')

TSUKURIKATA_NARAU = S('隣のおばあさんに、なべりょうりのつくりかたをならいました。',
                      'Saya belajar cara membuat hidangan panci dari nenek sebelah.',
                      'I learned how to make hot pot from the old lady next door.')
TSUKURIKATA_OSHIETE = S('このりょうりのつくりかたを、おしえてください。', 'Tolong ajari saya cara membuat masakan ini.',
                        'Please teach me how to make this dish.', [TE_KUDASAI])
TAMAGO_YUDETE = S('たまごをゆでてください。', 'Tolong rebus telurnya.', 'Please boil the eggs.', [TE_KUDASAI])
YUDERU_KAWARI = S('野菜をゆでるかわりに、やきました。', 'Sayurnya saya panggang, bukan direbus.',
                  'I grilled the vegetables instead of boiling them.', [KAWARINI])
NABE_ZAIRYOU = S('なべのざいりょうは、ぜんぶきりました。', 'Bahan hidangan pancinya sudah saya potong semua.',
                 "I've cut all the hot pot ingredients.")


def _r_aji(s):
    reply(s, 'Nenek sebelah mencicipi masakanmu dan bertanya rasanya. Kamu menjawab:',
          'The old lady next door tastes your cooking and asks about it. You answer:', AJI_DOU, SHOUYU_SATOU,
          [HEYA_SANGAI, TSUIDE_SANPO])


lesson(
    lambda: sesi(new=[yudemasu, tsukurikata, 'vocab:tamago'],
                 sents=[TSUKURIKATA_NARAU, TSUKURIKATA_OSHIETE, TAMAGO_YUDETE, YUDERU_KAWARI, NABE_ZAIRYOU,
                        TABI_OBAASAN, TSUIDE_KAIMONO],
                 extra=[_r_aji]),
    lambda: sesi(sents=[YUDERU_KAWARI, KAWARI_OBAASAN, NIKU_KITTE, AJI_II, YAKU_TABI, TSUIDE_SATOU, NABE_FUYU,
                        RYOURI_TOUBAN],
                 extra=[_r_souji, _s_obaasan]),
    lambda: sesi(sents=[NABE_ZAIRYOU, TSUKURIKATA_NARAU, BENTOU_KAWARI, TABI_OMIYAGE, MANAITA_KIRU, TAMAGO_YUDETE,
                        TSUIDE_GOMI, KOUTAI_TOMO],
                 extra=[_r_aji, _r_tsuide]),
)
kanji_form('ryouri', '料理')
kanji_form('niku', '肉')
kanji_form('ichiban', '一番')
kanji_form('hontou', '本当')
kanji('当', 'kena, tepat; giliran', 'hit, right; turn', 'トウ', 'あ(たる)')
kanji('番', 'giliran, nomor', 'turn, number', 'バン', '')
kanji('料', 'bahan, biaya', 'materials, fee', 'リョウ', '')
kanji('理', 'alasan, logika', 'reason, logic', 'リ', '')
kanji('野', 'ladang, alam liar', 'field, wild', 'ヤ', 'の')
kanji('菜', 'sayuran', 'vegetable', 'サイ', 'な')
kanji('肉', 'daging', 'meat', 'ニク', '')
kanji('階', 'lantai, tingkat', 'floor, story', 'カイ', '')
end_unit()

# =====================================================================================================
unit('k4-u16', 29, 'Kenangan', 'Memories',
     'Bilang menyesal, mengenang, dan berpamitan dengan hangat',
     'Say what you regret, look back, and say a warm goodbye', [
         ('Seharusnya', 'I should have', 'pola'),
         ('Siap-siap dulu', 'Should have prepared', 'pola'),
         ('Padahal', 'Even though', 'pola'),
         ('Sampai jumpa', 'Goodbye', 'cerita'),
     ])

name('神戸', 'こうべ', 'Kōbe', 'Kobe', 'Kobe')
gloss('のに', 'のに', 'padahal', 'even though')
conj('vocab:kimasu', 'ba')
conj('vocab:torimasu', 'ba')
conj('vocab:aimasu', 'vol')
for _v in ('vocab:benkyoushimasu', 'vocab:mimasu', 'vocab:kakimasu'):
    compound(_v, 'te', 'おけば', 'kalau sudah {m} dulu', 'if (you) had {m} beforehand')

BAYOKATTA = pattern('ba-yokatta', 'V(ば)よかったです', 'seharusnya V (menyesal)', 'I should have V-ed',
                    'もっとはやくくればよかったです')
NAKEREBA_YOKATTA = pattern('nakereba-yokatta', 'V(なければ)よかったです', 'seharusnya tidak V',
                           "I shouldn't have V-ed", 'あのふくをかわなければよかったです')
TEOKEBA = pattern('te-okeba-yokatta', 'Vておけばよかったです', 'seharusnya V dulu (sebagai persiapan)',
                  'I should have V-ed beforehand', 'もっとべんきょうしておけばよかったです')
NONI = pattern('noni', '(biasa)のに、〜', 'padahal ~', 'even though ~', 'あめなのに、みんながきてくれました')

# ---------- Pelajaran 1: seharusnya ----------
zannen = adj_na('zannen', '残念', 'ざんねん', meaning='sayang sekali, kecewa', english='too bad, a shame')
kondo = word('kondo', '今度', 'こんど', meaning='lain kali, nanti', english='next time, sometime', pos='adv')

TAHOU_HAYAKU = S('もっと早く来たほうがいいです。', 'Sebaiknya datang lebih awal.', 'You should come earlier.', [TAHOU])
BA_HAYAKU = S('もっと早く来ればよかったです。', 'Seharusnya saya datang lebih awal.', 'I should have come earlier.',
              [BAYOKATTA])
ZANNEN_NE = S('それは残念ですね。', 'Sayang sekali, ya.', "That's too bad.", [NE])
ZANNEN_IKENAI = S('残念ですが、あしたは行けません。', 'Sayang sekali, besok saya tidak bisa pergi.',
                  "Sorry to say, I can't go tomorrow.", [POT_NEG])
KONDO_ISSHO = S('今度、いっしょにごはんを食べましょう。', 'Lain kali, ayo makan bareng.', "Let's have a meal together sometime.",
                [MASHOU])

CARD_BAYOKATTA = card('V(ば)よかったです',
                      'たほうがいいです dipakai untuk saran, hal yang masih bisa dilakukan: もっと早く来たほうがいいです. ばよかったです dipakai untuk menyesal, hal yang sudah lewat: もっと早く来ればよかったです. Untuk hal yang seharusnya tidak dilakukan, pakai なければよかったです.',
                      'たほうがいいです gives advice about something you can still do: もっと早く来たほうがいいです. ばよかったです is for regret, about something already past: もっと早く来ればよかったです. For something you shouldn\'t have done, use なければよかったです.',
                      [TAHOU_HAYAKU, BA_HAYAKU, ZANNEN_NE])

ippai = word('ippai', 'いっぱい', meaning='banyak, penuh', english='a lot, full', pos='adv')

SHASHIN_IPPAI = S('写真をいっぱいとりました。', 'Saya mengambil banyak foto.', 'I took lots of photos.')
SHASHIN_TOREBA = S('写真をもっといっぱいとればよかったです。', 'Seharusnya saya mengambil lebih banyak foto.',
                   'I should have taken more photos.', [BAYOKATTA])
FUKU_KAWANAKEREBA = S('あのふくを買わなければよかったです。', 'Seharusnya saya tidak beli baju itu.',
                      "I shouldn't have bought those clothes.", [NAKEREBA_YOKATTA])
KOOHII_NOMANAKEREBA = S('ゆうべ、コーヒーを飲まなければよかったです。', 'Seharusnya semalam saya tidak minum kopi.',
                        "I shouldn't have had coffee last night.", [NAKEREBA_YOKATTA])

lesson(
    lambda: sesi(new=[zannen, kondo], card=CARD_BAYOKATTA,
                 sents=[TAHOU_HAYAKU, BA_HAYAKU, ZANNEN_NE, ZANNEN_IKENAI, KONDO_ISSHO]),
    lambda: sesi(new=[ippai],
                 sents=[SHASHIN_IPPAI, SHASHIN_TOREBA, FUKU_KAWANAKEREBA, KOOHII_NOMANAKEREBA, BA_HAYAKU, ZANNEN_NE,
                        KONDO_ISSHO]),
    lambda: sesi(sents=[KOOHII_NOMANAKEREBA, SHASHIN_TOREBA, ZANNEN_IKENAI, FUKU_KAWANAKEREBA, KONDO_ISSHO,
                        SHASHIN_IPPAI, BA_HAYAKU, TAHOU_HAYAKU]),
)


@exam_extra
def _s_nemui(s):
    scene(s, 'Kamu tidak bisa tidur dan menyesali kopi yang kamu minum. Kamu bilang:',
          "You can't sleep and regret the coffee you drank. You say:", KOOHII_NOMANAKEREBA,
          [SHASHIN_IPPAI, KONDO_ISSHO])


# ---------- Pelajaran 2: siap-siap dulu ----------
owakarekai = word('owakarekai', 'お別れ会', 'おわかれかい', meaning='acara perpisahan', english='farewell party',
                  emoji='🎉')
yosegaki = word('yosegaki', 'よせがき', meaning='kartu pesan bersama', english='group message card', emoji='💌')

TEOKU_YOSEGAKI = S('お別れ会の前に、よせがきを書いておきます。', 'Sebelum acara perpisahan, saya tulis kartu pesannya dulu.',
                   "I'll write the message card before the farewell party.", [TEOKU])
TEOKEBA_YOSEGAKI = S('もっと早く、よせがきを書いておけばよかったです。',
                     'Seharusnya saya menulis kartu pesannya lebih awal.',
                     'I should have written the message card earlier.', [TEOKEBA])
TEOKEBA_BENKYOU = S('もっとにほんごをべんきょうしておけばよかったです。',
                    'Seharusnya saya belajar bahasa Jepang lebih banyak dulu.',
                    'I should have studied more Japanese beforehand.', [TEOKEBA])
OWAKAREKAI_SHITE = S('隣のおばあさんが、お別れ会をしてくれました。', 'Nenek sebelah mengadakan acara perpisahan untuk saya.',
                     'The old lady next door threw me a farewell party.', [TE_KURERU])
YOSEGAKI_KAITE = S('みんなが、よせがきを書いてくれました。', 'Semua orang menulis kartu pesan untuk saya.',
                   'Everyone wrote me a message card.', [TE_KURERU])

CARD_TEOKEBA = card('Vておけばよかったです',
                    'ておきます artinya melakukan sesuatu dulu sebagai persiapan: お別れ会の前に、よせがきを書いておきます. Kalau persiapannya tidak sempat dan kamu menyesal, pakai ておけばよかったです: もっと早く、よせがきを書いておけばよかったです.',
                    'ておきます means doing something ahead as preparation: お別れ会の前に、よせがきを書いておきます. If you didn\'t prepare and regret it, use ておけばよかったです: もっと早く、よせがきを書いておけばよかったです.',
                    [TEOKU_YOSEGAKI, TEOKEBA_YOSEGAKI, TEOKEBA_BENKYOU])

shuppatsu = word('shuppatsu', '出発', 'しゅっぱつ', meaning='keberangkatan, berangkat', english='departure')
modorimasu = verb('modorimasu', '戻る', 'もどる', 'u', 'kembali (ke tempat semula)', 'go back, return')

SHUPPATSU_ASA = S('出発は、あしたの朝です。', 'Berangkatnya besok pagi.', "We leave tomorrow morning.")
SHUPPATSU_MAE = S('出発の前に、港を見ておけばよかったです。', 'Seharusnya sebelum berangkat saya lihat pelabuhan dulu.',
                  'I should have seen the port before leaving.', [TEOKEBA])
MODORU_NATSU = S('なつやすみに、また神戸に戻ります。', 'Liburan musim panas nanti, saya kembali lagi ke Kobe.',
                 "I'll come back to Kobe again over summer break.")
MODORU_HEYA = S('かさを忘れたので、部屋に戻りました。', 'Saya lupa payung, jadi saya kembali ke kamar.',
                'I forgot my umbrella, so I went back to my room.', [NODE])

lesson(
    lambda: sesi(new=[owakarekai, yosegaki], card=CARD_TEOKEBA,
                 sents=[TEOKU_YOSEGAKI, TEOKEBA_YOSEGAKI, TEOKEBA_BENKYOU, OWAKAREKAI_SHITE, YOSEGAKI_KAITE]),
    lambda: sesi(new=[shuppatsu, modorimasu],
                 sents=[SHUPPATSU_ASA, SHUPPATSU_MAE, MODORU_NATSU, MODORU_HEYA, TEOKEBA_YOSEGAKI, YOSEGAKI_KAITE,
                        BA_HAYAKU]),
    lambda: sesi(sents=[SHUPPATSU_MAE, OWAKAREKAI_SHITE, TEOKEBA_BENKYOU, MODORU_NATSU, FUKU_KAWANAKEREBA,
                        SHUPPATSU_ASA, TEOKU_YOSEGAKI, SHASHIN_TOREBA]),
)


@exam_extra
def _r_benkyou(s):
    reply(s, 'Temanmu bertanya apa yang kamu sesali selama di Jepang. Kamu menjawab:',
          'Your friend asks what you regret about your time in Japan. You answer:', ZANNEN_NE, TEOKEBA_BENKYOU,
          [SHUPPATSU_ASA, YOSEGAKI_KAITE])


# ---------- Pelajaran 3: padahal ----------
omoide = word('omoide', '思い出', 'おもいで', meaning='kenangan', english='memory, keepsake', emoji='🧳')
arubamu = word('arubamu', 'アルバム', meaning='album foto', english='photo album', emoji='📔')

NODE_AME = S('雨なので、家にいます。', 'Karena hujan, saya di rumah.', "Since it's raining, I'm staying home.", [NODE])
NONI_AME = S('雨なのに、みんながお別れ会に来てくれました。', 'Padahal hujan, semua datang ke acara perpisahan.',
             'Even though it was raining, everyone came to the farewell party.', [NONI, TE_KURERU])
NONI_NARETA = S('神戸になれたのに、もう出発しなければなりません。',
                'Padahal saya sudah terbiasa dengan Kobe, saya sudah harus berangkat.',
                "I finally got used to Kobe, and now I already have to leave.", [NONI, NAKEREBA])
OMOIDE_IPPAI = S('神戸には、いい思い出がいっぱいあります。', 'Saya punya banyak kenangan indah di Kobe.',
                 'I have lots of good memories of Kobe.')
ARUBAMU_IRETA = S('アルバムに写真を入れました。', 'Saya memasukkan foto ke album.', 'I put the photos in an album.')

CARD_NONI = card('(biasa)のに、〜',
                 'ので artinya karena, hasilnya sesuai dugaan: 雨なので、家にいます. のに artinya padahal, hasilnya di luar dugaan, sering dengan rasa kaget, kecewa, atau terharu: 雨なのに、みんながお別れ会に来てくれました. Sesudah kata benda dan kata sifat -na pakai なのに.',
                 'ので means because, and the result is what you\'d expect: 雨なので、家にいます. のに means even though, and the result is unexpected, often with surprise, disappointment, or gratitude: 雨なのに、みんながお別れ会に来てくれました. After nouns and na-adjectives, use なのに.',
                 [NODE_AME, NONI_AME, NONI_NARETA])

natsukashii = adj_i('natsukashii', 'なつかしい', meaning='bikin kangen, nostalgia', english='nostalgic, dear')
wakaremasu = verb('wakaremasu', '別れる', 'わかれる', 'ru', 'berpisah', 'part, say goodbye')
mukaemasu = verb('mukaemasu', '迎える', 'むかえる', 'ru', 'menjemput, menyambut', 'meet, pick up, welcome')

ARUBAMU_NATSUKASHII = S('このアルバム、なつかしいですね。', 'Album ini bikin kangen, ya.', 'This album brings back memories.',
                        [NE])
WAKARE_EKI = S('駅で友だちと別れました。', 'Saya berpisah dengan teman di stasiun.', 'I said goodbye to my friend at the station.')
MUKAE_EKI = S('駅まで、友だちを迎えに行きます。', 'Saya pergi ke stasiun untuk menjemput teman.',
              "I'm going to the station to pick up my friend.")
NONI_MUKAE = S('忙しいのに、友だちが駅まで来てくれました。', 'Padahal sibuk, teman saya datang ke stasiun.',
               'Even though they were busy, my friend came to the station.', [NONI, TE_KURERU])
WAKARE_SABISHII = S('友だちと別れるのは、さびしいです。', 'Berpisah dengan teman itu sedih.', "It's sad to part with friends.")

lesson(
    lambda: sesi(new=[omoide, arubamu], card=CARD_NONI,
                 sents=[NODE_AME, NONI_AME, NONI_NARETA, OMOIDE_IPPAI, ARUBAMU_IRETA]),
    lambda: sesi(new=[natsukashii, wakaremasu],
                 sents=[ARUBAMU_NATSUKASHII, WAKARE_EKI, WAKARE_SABISHII, NONI_AME, OMOIDE_IPPAI, NONI_NARETA,
                        SHASHIN_TOREBA]),
    lambda: sesi(new=[mukaemasu],
                 sents=[MUKAE_EKI, NONI_MUKAE, WAKARE_EKI, ARUBAMU_IRETA, NONI_NARETA, MODORU_NATSU,
                        ARUBAMU_NATSUKASHII, TEOKEBA_YOSEGAKI]),
)


@exam_extra
def _s_ame(s):
    scene(s, 'Hari acara perpisahanmu hujan deras, tapi semua tetangga tetap datang. Kamu bilang:',
          'It pours on the day of your farewell party, but all the neighbors still come. You say:', NONI_AME,
          [MODORU_HEYA, ARUBAMU_IRETA])


# ---------- Pelajaran 4: sampai jumpa ----------
attoiuma = word('attoiuma', 'あっという間', 'あっというま', meaning='sekejap, cepat sekali', english='in no time, in a flash',
                pos='exp')
mataitsuka = word('mataitsuka', 'またいつか', meaning='suatu hari nanti lagi', english='someday again', pos='exp')
genkidene = word('genkidene', '元気でね', 'げんきでね', meaning='jaga diri, ya', english='take care', pos='exp')

ATTO_MAINICHI = S('神戸の毎日は、あっという間でした。', 'Hari-hari di Kobe berlalu cepat sekali.',
                  'My days in Kobe went by in a flash.')
MATA_KITAI = S('またいつか、神戸に来たいです。', 'Suatu hari nanti saya ingin datang lagi ke Kobe.',
               'I want to come back to Kobe someday.', [TAI])
GENKI_AOU = S('元気でね。また会おう。', 'Jaga diri, ya. Nanti kita ketemu lagi.', "Take care. Let's meet again.",
              [VOL])
ZANNEN_WAKARE = S('みんなと別れるのは、残念です。', 'Sayang sekali harus berpisah dengan semuanya.',
                  "It's a shame to say goodbye to everyone.")


def _r_genki(s):
    reply(s, 'Di peron, nenek sebelah bilang dia akan kangen padamu. Kamu menjawab:',
          'On the platform, the old lady next door says she\'ll miss you. You answer:', WAKARE_SABISHII, GENKI_AOU,
          [MODORU_HEYA, SHASHIN_IPPAI])


@exam_extra
def _r_mata(s):
    reply(s, 'Temanmu bertanya apa kamu akan datang ke Kobe lagi. Kamu menjawab:',
          'Your friend asks if you\'ll come back to Kobe. You answer:', ATTO_MAINICHI, MATA_KITAI,
          [FUKU_KAWANAKEREBA, NODE_AME])


lesson(
    lambda: sesi(new=[attoiuma, mataitsuka, genkidene],
                 sents=[ATTO_MAINICHI, MATA_KITAI, GENKI_AOU, ZANNEN_WAKARE, NONI_MUKAE, OMOIDE_IPPAI],
                 extra=[_r_genki]),
    lambda: sesi(sents=[ZANNEN_WAKARE, SHUPPATSU_MAE, NONI_NARETA, MUKAE_EKI, ARUBAMU_NATSUKASHII, KONDO_ISSHO,
                        SHASHIN_TOREBA, MODORU_NATSU],
                 extra=[_r_mata, _s_ame]),
    lambda: sesi(sents=[GENKI_AOU, ATTO_MAINICHI, OWAKAREKAI_SHITE, WAKARE_EKI, TEOKEBA_BENKYOU, MATA_KITAI,
                        KOOHII_NOMANAKEREBA, NONI_AME],
                 extra=[_r_genki, _r_benkyou]),
)
kanji_form('betsuni', '別に')
kanji('別', 'pisah, lain', 'separate, other', 'ベツ', 'わか(れる)')
kanji('残', 'tersisa', 'remain, leave behind', 'ザン', 'のこ(る)')
kanji('念', 'pikiran, perasaan', 'thought, feeling', 'ネン', '')
kanji('戻', 'kembali', 'return', 'レイ', 'もど(る)')
kanji('発', 'berangkat, keluar', 'depart, emit', 'ハツ、ハッ', '')
kanji('迎', 'sambut, jemput', 'welcome, meet', 'ゲイ', 'むか(える)')
kanji('神', 'dewa', 'god, spirit', 'シン、ジン', 'かみ、こう')
kanji('戸', 'pintu', 'door', 'コ', 'と、ど')
sign('神戸', 'こうべ', 'Kobe', 'Kobe', 'stasiun')
end_unit()

stage_exam(29)
