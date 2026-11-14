# Kota 4 (Kobe), Tahap 6 Siaga (stage 27): Unit 11 (N・Vばあいは, 〜としたら, 〜べきです, 〜べきではありません) dan
# Unit 12 (kausatif-pasif 〜させられます dan 〜(a)されます, Nに〜させられました, V(ajakan)とします・としたとき).
from core import *
from t2 import NE, MASHOU
from t5 import TAI, TE_KUDASAI, TE_IMASU
from t6 import NAIDE
from t8 import TARA
from k2 import TEOKU
from k3 import TAHOU, NAIHOU, YOU_OMOU
from k5 import SOU_DENBUN
from k6 import CAUS
from b5 import NITSUITE

# =====================================================================================================
unit('k4-u11', 27, 'Kalau Terjadi', 'If It Happens',
     'Membicarakan langkah kalau terjadi sesuatu dan apa yang sebaiknya dilakukan',
     'Talk about what to do if something happens and what you should do', [
         ('Kalau ada gempa', 'In case of an earthquake', 'pola'),
         ('Seandainya', 'Supposing', 'pola'),
         ('Yang seharusnya', 'What you should do', 'pola'),
         ('Latihan siaga', 'The disaster drill', 'cerita'),
     ])

gloss('場合', 'ばあい', 'kalau terjadi, dalam hal', 'in case of')
gloss('としたら', 'としたら', 'seandainya (membayangkan)', 'supposing')
gloss('べき', 'べき', 'seharusnya', 'should')

BAAI = pattern('baai', 'Nの場合は・V場合は', 'kalau terjadi N, dalam hal V', 'in case of N, if V',
               'じしんのばあいは、つくえのしたにかくれてください')
TOSHITARA = pattern('toshitara', '(biasa)としたら、〜', 'seandainya ~ (membayangkan)', 'supposing ~',
                    'いま、じしんがあったとしたら、どこへにげますか')
BEKI = pattern('beki', 'V(kamus)べきです', 'seharusnya V', 'should V', 'ひなんじょへにげるべきです')
BEKI_NEG = pattern('beki-dewa-nai', 'V(kamus)べきではありません', 'tidak seharusnya V', 'should not V',
                   'エレベーターをつかうべきではありません')

# ---------- Pelajaran 1: kalau ada gempa ----------
jishin = word('jishin', '地震', 'じしん', meaning='gempa bumi', english='earthquake', emoji='🫨')
kakuremasu = verb('kakuremasu', 'かくれる', 'かくれる', 'ru', 'bersembunyi, berlindung', 'hide, take cover')

JISHIN_BAAI = S('地震の場合は、つくえの下にかくれてください。', 'Kalau terjadi gempa, berlindunglah di bawah meja.',
                'In case of an earthquake, take cover under a desk.', [BAAI, TE_KUDASAI])
AME_TARA = S('雨がふったら、うちにいます。', 'Kalau hujan, saya di rumah saja.', "If it rains, I'll stay home.", [TARA])
WAKARANAI_BAAI = S('わからない場合は、先生に聞いてください。', 'Kalau tidak paham, silakan tanya ke guru.',
                   "If you don't understand, please ask the teacher.", [BAAI, TE_KUDASAI])
JISHIN_ATTA = S('きのう、小さい地震がありました。', 'Kemarin ada gempa kecil.', 'There was a small earthquake yesterday.')
KAKUREMASHOU = S('つくえの下にかくれましょう。', 'Ayo berlindung di bawah meja.', "Let's take cover under the desk.",
                 [MASHOU])

CARD_BAAI = card('Nの場合は・V場合は',
                 'たら dipakai untuk kalau sehari-hari: 雨がふったら、うちにいます. 場合は artinya kalau terjadi atau dalam hal, dan sering muncul di aturan, petunjuk, dan pengumuman: 地震の場合は、つくえの下にかくれてください. Kata benda diikuti の場合は, kata kerja bentuk biasa langsung diikuti 場合は: わからない場合は、先生に聞いてください.',
                 'たら is the everyday if: 雨がふったら、うちにいます. 場合は means in case of, and shows up a lot in rules, instructions, and notices: 地震の場合は、つくえの下にかくれてください. Nouns take の場合は, and plain-form verbs take 場合は directly: わからない場合は、先生に聞いてください.',
                 [AME_TARA, JISHIN_BAAI, WAKARANAI_BAAI])

hijouguchi = word('hijouguchi', '非常口', 'ひじょうぐち', meaning='pintu darurat', english='emergency exit', emoji='🚪')
kaidan = word('kaidan', 'かいだん', meaning='tangga', english='stairs', emoji='🪜')

HIJOUGUCHI_DOKO = S('非常口はどこですか。', 'Pintu daruratnya di mana?', "Where's the emergency exit?")
KAIDAN_TONARI = S('かいだんは、非常口のとなりにあります。', 'Tangganya ada di sebelah pintu darurat.',
                  'The stairs are next to the emergency exit.')
KAIDAN_BAAI = S('地震の場合は、かいだんを使ってください。', 'Kalau terjadi gempa, pakailah tangga.',
                'In case of an earthquake, please use the stairs.', [BAAI, TE_KUDASAI])
KAIDAN_YUKKURI = S('かいだんは、ゆっくり降りてください。', 'Tolong turuni tangganya pelan-pelan.',
                   'Please go down the stairs slowly.', [TE_KUDASAI])

nigemasu = verb('nigemasu', '逃げる', 'にげる', 'ru', 'lari menyelamatkan diri', 'escape, get away')
ochitsukimasu = verb('ochitsukimasu', '落ち着く', 'おちつく', 'u', 'menjadi tenang', 'calm down')

HAYAKU_NIGETE = S('早く逃げてください。', 'Cepat, selamatkan diri!', 'Get out, quick!', [TE_KUDASAI])
OCHITSUITE = S('落ち着いてください。', 'Tenang dulu.', 'Please stay calm.', [TE_KUDASAI])
HIJOUGUCHI_NIGETE = S('落ち着いて、非常口から逃げてください。', 'Tenang, lalu keluar lewat pintu darurat.',
                      'Stay calm and get out through the emergency exit.', [TE_KUDASAI])
NIGERU_BAAI = S('逃げる場合は、エレベーターを使わないでください。',
                'Kalau menyelamatkan diri, jangan pakai lift.', "When you evacuate, don't use the elevator.",
                [BAAI, NAIDE])

lesson(
    lambda: sesi(new=[jishin, kakuremasu], card=CARD_BAAI,
                 sents=[JISHIN_BAAI, AME_TARA, WAKARANAI_BAAI, JISHIN_ATTA, KAKUREMASHOU]),
    lambda: sesi(new=[hijouguchi, kaidan],
                 sents=[HIJOUGUCHI_DOKO, KAIDAN_TONARI, KAIDAN_BAAI, KAIDAN_YUKKURI, JISHIN_BAAI, KAKUREMASHOU,
                        WAKARANAI_BAAI]),
    lambda: sesi(new=[nigemasu, ochitsukimasu],
                 sents=[HAYAKU_NIGETE, OCHITSUITE, HIJOUGUCHI_NIGETE, NIGERU_BAAI, KAIDAN_BAAI, JISHIN_ATTA,
                        HIJOUGUCHI_DOKO]),
)


@exam_extra
def _s_ochitsuite(s):
    scene(s, 'Alarm gedung berbunyi dan temanmu mulai panik. Kamu bilang:',
          'The building alarm goes off and your friend starts to panic. You say:', OCHITSUITE,
          [JISHIN_ATTA, KAIDAN_TONARI])


# ---------- Pelajaran 2: seandainya ----------
hinanjo = word('hinanjo', 'ひなんじょ', meaning='tempat evakuasi', english='evacuation shelter', emoji='🏫')
bousai = word('bousai', 'ぼうさい', meaning='siaga bencana', english='disaster preparedness')

MOSHI_JIKAN = S('もし時間があったら、てつだいます。', 'Kalau nanti ada waktu, saya bantu.',
                "If I have time, I'll help.", [TARA])
IMA_TOSHITARA = S('今、地震があったとしたら、どこへ逃げますか。',
                  'Seandainya sekarang ada gempa, kamu mau lari ke mana?',
                  'Supposing an earthquake hit right now, where would you go?', [TOSHITARA])
HINANJO_DOKO = S('このちいきのひなんじょは、どこですか。', 'Tempat evakuasi di daerah ini di mana?',
                 "Where's the evacuation shelter for this area?")
HINANJO_GAKKOU = S('ひなんじょは、あの学校です。', 'Tempat evakuasinya sekolah itu.',
                   'The evacuation shelter is that school.')
BOUSAI_NITSUITE = S('じちかいで、ぼうさいについて話しました。', 'Di perkumpulan warga, kami membahas siaga bencana.',
                    "We talked about disaster preparedness at the residents' association.", [NITSUITE])
TOSHITARA_HINANJO = S('地震があったとしたら、ひなんじょへ行きます。',
                      'Seandainya ada gempa, saya pergi ke tempat evakuasi.',
                      'If an earthquake hit, I would go to the evacuation shelter.', [TOSHITARA])

CARD_TOSHITARA = card('(biasa)としたら、〜',
                      'もし〜たら sudah berarti seandainya: もし時間があったら、てつだいます. としたら sesudah bentuk biasa juga berarti seandainya, tapi untuk membayangkan keadaan yang belum tentu terjadi, lalu bertanya atau memikirkan langkahnya: 今、地震があったとしたら、どこへ逃げますか.',
                      'もし〜たら already means if: もし時間があったら、てつだいます. としたら after the plain form also means supposing, for picturing a situation that may not happen and then asking or thinking about what to do: 今、地震があったとしたら、どこへ逃げますか.',
                      [MOSHI_JIKAN, IMA_TOSHITARA, TOSHITARA_HINANJO])

raito = word('raito', 'ライト', meaning='senter, lampu', english='flashlight, light', emoji='🔦')
pettobotoru = word('pettobotoru', 'ペットボトル', meaning='botol plastik', english='plastic bottle', emoji='🥤')

RAITO_IRETE = S('かばんにライトを入れておきました。', 'Saya sudah memasukkan senter ke tas.',
                "I've put a flashlight in my bag.", [TEOKU])
PET_KATTEOKU = S('ペットボトルの水を買っておきます。', 'Saya beli air botol untuk persiapan.',
                 "I'll buy some bottled water ahead of time.", [TEOKU])
DENKI_TOSHITARA = S('夜、地震があったとしたら、どうしますか。', 'Seandainya ada gempa malam-malam, kamu mau bagaimana?',
                    'Supposing an earthquake hit at night, what would you do?', [TOSHITARA])
RAITO_TSUKETE = S('ライトをつけてください。', 'Tolong nyalakan senternya.', 'Please turn on the flashlight.',
                  [TE_KUDASAI])

hijoushoku = word('hijoushoku', '非常食', 'ひじょうしょく', meaning='makanan darurat', english='emergency food',
                  emoji='🥫')

HIJOUSHOKU_IRETE = S('非常食と水を、かばんに入れておきましょう。', 'Ayo siapkan makanan darurat dan air di tas.',
                     "Let's pack emergency food and water in a bag.", [TEOKU, MASHOU])
HIJOUSHOKU_DOKO = S('非常食は、どこにありますか。', 'Makanan daruratnya ada di mana?', "Where's the emergency food?")
MIZU_TOSHITARA = S('水が出ないとしたら、ペットボトルの水を飲みます。',
                   'Seandainya air tidak mengalir, saya minum air botol.',
                   "If there were no running water, I'd drink bottled water.", [TOSHITARA])

lesson(
    lambda: sesi(new=[hinanjo, bousai], card=CARD_TOSHITARA,
                 sents=[MOSHI_JIKAN, IMA_TOSHITARA, HINANJO_DOKO, HINANJO_GAKKOU, BOUSAI_NITSUITE, TOSHITARA_HINANJO]),
    lambda: sesi(new=[raito, pettobotoru],
                 sents=[RAITO_IRETE, PET_KATTEOKU, DENKI_TOSHITARA, RAITO_TSUKETE, IMA_TOSHITARA, HINANJO_GAKKOU,
                        KAIDAN_BAAI]),
    lambda: sesi(new=[hijoushoku],
                 sents=[HIJOUSHOKU_IRETE, HIJOUSHOKU_DOKO, MIZU_TOSHITARA, RAITO_IRETE, DENKI_TOSHITARA, HINANJO_DOKO,
                        HIJOUGUCHI_NIGETE, BOUSAI_NITSUITE]),
)


@exam_extra
def _r_hinanjo(s):
    reply(s, 'Tetangga barumu bertanya ke mana harus pergi kalau ada gempa. Kamu menjawab:',
          'Your new neighbor asks where to go if there is an earthquake. You answer:', HINANJO_DOKO, HINANJO_GAKKOU,
          [RAITO_TSUKETE, JISHIN_ATTA])


# ---------- Pelajaran 3: yang seharusnya ----------
anzen = adj_na('anzen', '安全', 'あんぜん', meaning='aman', english='safe')
kiken = adj_na('kiken', '危険', 'きけん', meaning='bahaya (resmi)', english='danger, dangerous (formal)')

HAYAKU_NETA_HOU = S('早くねたほうがいいです。', 'Sebaiknya tidur lebih awal.', "You'd better go to bed early.", [TAHOU])
ANZEN_NIGERU = S('ひなんじょへ逃げるべきです。', 'Kita seharusnya lari ke tempat evakuasi.',
                 'You should head to the evacuation shelter.', [BEKI])
HINANJO_ANZEN = S('あのひなんじょは、新しくて安全です。', 'Tempat evakuasi itu baru dan aman.',
                  'That shelter is new and safe.')
KIKEN_HAIRANAIDE = S('ここは危険です。入らないでください。', 'Di sini berbahaya. Jangan masuk.',
                     "It's dangerous here. Please don't go in.", [NAIDE])
MICHI_ANZEN = S('この道は安全ですか。', 'Apakah jalan ini aman?', 'Is this road safe?')
KUNREN_BEKI = S('みんな、ぼうさいについてしるべきです。', 'Semua orang seharusnya tahu soal siaga bencana.',
                'Everyone should know about disaster preparedness.', [BEKI, NITSUITE])

CARD_BEKI = card('V(kamus)べきです',
                 'ほうがいいです adalah saran: 早くねたほうがいいです. べきです lebih tegas, artinya seharusnya, untuk hal yang memang benar dilakukan: ひなんじょへ逃げるべきです. Sebelum べき dipakai bentuk kamus.',
                 'ほうがいいです is advice: 早くねたほうがいいです. べきです is firmer and means should, for what is simply the right thing to do: ひなんじょへ逃げるべきです. Use the dictionary form before べき.',
                 [HAYAKU_NETA_HOU, ANZEN_NIGERU, KUNREN_BEKI])

yuremasu = verb('yuremasu', 'ゆれる', 'ゆれる', 'ru', 'bergoyang, berguncang', 'shake, sway')

YURE_MASHITA = S('さっき、ちょっとゆれましたね。', 'Tadi sempat bergoyang sedikit, ya.', 'It shook a bit just now, huh.',
                 [NE])
ELE_NAIHOU = S('エレベーターは使わないほうがいいです。', 'Sebaiknya jangan pakai lift.',
               "You'd better not use the elevator.", [NAIHOU])
YURE_BEKI_NEG = S('ゆれているときは、エレベーターを使うべきではありません。',
                  'Selama masih berguncang, kita tidak seharusnya memakai lift.',
                  "While it's shaking, you shouldn't use the elevator.", [BEKI_NEG, TE_IMASU])
YURE_KAKURE = S('ゆれたら、すぐつくえの下にかくれてください。', 'Kalau berguncang, segera berlindung di bawah meja.',
                'If it shakes, get under a desk right away.', [TARA, TE_KUDASAI])
MADO_BEKI_NEG = S('ゆれているときは、まどの近くにいるべきではありません。',
                  'Selama berguncang, kita tidak seharusnya berada di dekat jendela.',
                  "While it's shaking, you shouldn't stay near the windows.", [BEKI_NEG, TE_IMASU])

CARD_BEKI_NEG = card('V(kamus)べきではありません',
                     'ないほうがいいです artinya sebaiknya tidak: エレベーターは使わないほうがいいです. べきではありません lebih keras, artinya tidak seharusnya: ゆれているときは、エレベーターを使うべきではありません. Kata kerjanya tetap bentuk kamus; yang dibuat negatif ujungnya.',
                     "ないほうがいいです means you'd better not: エレベーターは使わないほうがいいです. べきではありません is stronger and means you shouldn't: ゆれているときは、エレベーターを使うべきではありません. The verb stays in the dictionary form; only the ending turns negative.",
                     [ELE_NAIHOU, YURE_BEKI_NEG, NIGERU_BAAI])

kunren = word('kunren', 'くんれん', meaning='latihan (siaga)', english='drill, training')

KUNREN_ARU = S('来週、ぼうさいのくんれんがあります。', 'Minggu depan ada latihan siaga bencana.',
               "There's a disaster drill next week.")
KUNREN_SANKA = S('くんれんには、みんなさんかするべきです。', 'Semua orang seharusnya ikut latihannya.',
                 'Everyone should take part in the drill.', [BEKI])
KUNREN_NITSUITE = S('くんれんについて、けいじばんにお知らせがあります。',
                    'Di papan pengumuman ada pengumuman tentang latihannya.',
                    "There's a notice about the drill on the bulletin board.", [NITSUITE])

lesson(
    lambda: sesi(new=[anzen, kiken], card=CARD_BEKI,
                 sents=[HAYAKU_NETA_HOU, ANZEN_NIGERU, KIKEN_HAIRANAIDE, MICHI_ANZEN, KUNREN_BEKI, HINANJO_ANZEN,
                        HIJOUGUCHI_NIGETE]),
    lambda: sesi(new=[yuremasu], card=CARD_BEKI_NEG,
                 sents=[YURE_MASHITA, ELE_NAIHOU, YURE_BEKI_NEG, YURE_KAKURE, MADO_BEKI_NEG, NIGERU_BAAI, ANZEN_NIGERU,
                        MICHI_ANZEN]),
    lambda: sesi(new=[kunren],
                 sents=[KUNREN_ARU, KUNREN_SANKA, KUNREN_NITSUITE, YURE_BEKI_NEG, KIKEN_HAIRANAIDE, IMA_TOSHITARA,
                        HIJOUSHOKU_IRETE, YURE_MASHITA]),
)


@exam_extra
def _s_erebeetaa(s):
    scene(s, 'Saat gedung berguncang, temanmu menuju lift. Kamu mengingatkannya:',
          'While the building is shaking, your friend heads for the elevator. You warn them:', YURE_BEKI_NEG,
          [PET_KATTEOKU, HINANJO_GAKKOU])


# ---------- Pelajaran 4: latihan siaga ----------
masaka = word('masaka', 'まさか', meaning='masa sih, tidak mungkin', english='no way', pos='exp')

ELE_TOMATTA = S('エレベーターが動かないそうです。', 'Katanya liftnya tidak jalan.', "I hear the elevator isn't working.",
                [SOU_DENBUN])
MASAKA = S('まさか。ほんとうですか。', 'Masa sih? Beneran?', 'No way. Really?')
KUNREN_DESU = S('だいじょうぶです。くんれんですよ。', 'Tenang saja. Ini cuma latihan.', "It's okay. It's just a drill.")
KYOU_KUNREN = S('きょうは、港の近くでぼうさいのくんれんがありました。',
                'Hari ini ada latihan siaga bencana di dekat pelabuhan.',
                'There was a disaster drill near the port today.')


def _r_masaka(s):
    reply(s, 'Saat latihan siaga, tetanggamu bilang:', 'During the disaster drill, your neighbor says:', ELE_TOMATTA,
          MASAKA, [HIJOUSHOKU_DOKO, KAIDAN_TONARI])


@exam_extra
def _r_kunren(s):
    reply(s, 'Tetanggamu kaget mendengar alarm di gedung. Kamu sudah tahu hari ini ada latihan. Kamu bilang:',
          "Your neighbor is startled by the building alarm. You know there's a drill today. You say:", MASAKA,
          KUNREN_DESU, [ANZEN_NIGERU, RAITO_IRETE])


lesson(
    lambda: sesi(new=[masaka],
                 sents=[ELE_TOMATTA, MASAKA, KUNREN_DESU, KYOU_KUNREN, HIJOUGUCHI_NIGETE, YURE_BEKI_NEG],
                 extra=[_r_masaka, _s_ochitsuite]),
    lambda: sesi(sents=[KYOU_KUNREN, KUNREN_DESU, JISHIN_BAAI, IMA_TOSHITARA, ANZEN_NIGERU, HIJOUSHOKU_IRETE,
                        KAIDAN_YUKKURI, NIGERU_BAAI],
                 extra=[_r_hinanjo, _s_erebeetaa]),
    lambda: sesi(sents=[MASAKA, ELE_TOMATTA, TOSHITARA_HINANJO, KUNREN_SANKA, DENKI_TOSHITARA, YURE_KAKURE,
                        KIKEN_HAIRANAIDE, OCHITSUITE],
                 extra=[_r_kunren, _r_masaka]),
)
kanji_form('abunaku', '危なく')
kanji_form('zenbu', '全部')
kanji('震', 'gempa, bergetar', 'quake, tremble', 'シン', 'ふる(える)')
kanji('危', 'bahaya', 'danger', 'キ', 'あぶ(ない)')
kanji('険', 'curam, berbahaya', 'steep, risky', 'ケン', 'けわ(しい)')
kanji('全', 'semua, utuh', 'whole, all', 'ゼン', 'まった(く)')
kanji('非', 'bukan, salah', 'non-, wrong', 'ヒ', '')
kanji('常', 'biasa, selalu', 'usual, always', 'ジョウ', 'つね')
kanji('逃', 'lari, kabur', 'escape', 'トウ', 'に(げる)')
sign('非常口', 'ひじょうぐち', 'pintu darurat', 'emergency exit', 'jalan')
sign('危険', 'きけん', 'bahaya', 'danger', 'jalan')
end_unit()

# =====================================================================================================
unit('k4-u12', 27, 'Terpaksa', 'Made to Do It',
     'Menceritakan hal yang terpaksa kamu lakukan dan hal yang baru mau kamu lakukan',
     "Tell what you were made to do and what you were just about to do", [
         ('Disuruh', 'Made to', 'pola'),
         ('Lama menunggu', 'Kept waiting', 'pola'),
         ('Baru mau', 'Just about to', 'pola'),
         ('Minggu pagi', 'Sunday morning', 'cerita'),
     ])

CPASS = pattern('shieki-ukemi', 'N(orang)にV(kausatif-pasif)', 'terpaksa V (disuruh N)', 'be made to V (by N)',
                'ははにへやをそうじさせられました')
CPASS_SHORT = pattern('shieki-ukemi-tanpen', '(V -u)〜(a)されます', 'terpaksa V (bentuk pendek)',
                      'be made to V (short form)', 'ともだちにいちじかんもまたされました')
YOUTO = pattern('you-to-suru', 'V(ajakan)とします・としたとき', 'mencoba V, tepat saat mau V',
                'try to V, just as I was about to V', 'でかけようとしたとき、じしんがありました')

for _v in ('vocab:soujishimasu', 'vocab:shimasu', 'vocab:tabemasu', 'vocab:machimasu', 'vocab:utaimasu',
           'vocab:hatarakimasu', 'vocab:araimasu'):
    conj(_v, 'cpass')

# ---------- Pelajaran 1: disuruh ----------
kusatori = word('kusatori', 'くさとり', meaning='mencabut rumput', english='weeding', emoji='🌱')
gomihiroi = word('gomihiroi', 'ごみひろい', meaning='memungut sampah', english='litter pickup', emoji='🚮')

HAHA_SOUJI_SASETA = S('母はわたしにへやをそうじさせました。', 'Ibu menyuruh saya membersihkan kamar.',
                      'Mom made me clean my room.', [CAUS])
HAHA_NI_SOUJI = S('わたしは母にへやをそうじさせられました。', 'Saya disuruh ibu membersihkan kamar.',
                  'I was made to clean my room by Mom.', [CPASS])
KUSATORI_SASERARETA = S('日曜日の朝、くさとりをさせられました。', 'Minggu pagi, saya disuruh mencabut rumput.',
                        'On Sunday morning, I was made to weed.', [CPASS])
GOMIHIROI_SHITA = S('こうえんで、ごみひろいをしました。', 'Saya memungut sampah di taman.', 'I picked up litter in the park.')
GOMIHIROI_SASERARETA = S('じちかいの人に、ごみひろいをさせられました。',
                         'Saya disuruh orang perkumpulan warga memungut sampah.',
                         "The residents' association had me pick up litter.", [CPASS])
KUSATORI_TSUKARERU = S('くさとりは、つかれます。', 'Mencabut rumput itu bikin capek.', 'Weeding is tiring.')

CARD_CPASS = card('N(orang)にV(kausatif-pasif)',
                  'Kausatif dilihat dari orang yang menyuruh: 母はわたしにへやをそうじさせました. Kausatif-pasif dilihat dari orang yang disuruh, dan biasanya terasa terpaksa: わたしは母にへやをそうじさせられました. Kata kerja -ru dan する memakai させられます (食べさせられます, させられます). Orang yang menyuruh ditandai に.',
                  'The causative tells it from the side of the one giving the order: 母はわたしにへやをそうじさせました. The causative-passive tells it from the side of the one who had to do it, usually unwillingly: わたしは母にへやをそうじさせられました. ru-verbs and する take させられます (食べさせられます, させられます). Mark the one giving the order with に.',
                  [HAHA_SOUJI_SASETA, HAHA_NI_SOUJI, KUSATORI_SASERARETA])

atokatazuke = word('atokatazuke', 'あとかたづけ', meaning='beres-beres sesudahnya', english='cleanup afterward')
katazukemasu = verb('katazukemasu', 'かたづける', 'かたづける', 'ru', 'membereskan', 'tidy up, put away')
conj('vocab:katazukemasu', 'cpass')

ATOKATAZUKE_SASERARETA = S('イベントのあとかたづけをさせられました。', 'Saya disuruh beres-beres sesudah acara.',
                           'I was made to clean up after the event.', [CPASS])
HEYA_KATAZUKE = S('子どものとき、毎日へやをかたづけさせられました。',
                  'Waktu kecil, setiap hari saya disuruh membereskan kamar.',
                  'As a kid, I was made to tidy my room every day.', [CPASS])
TSUKUE_KATAZUKETE = S('つくえの上をかたづけてください。', 'Tolong bereskan meja.', 'Please clear off the desk.',
                      [TE_KUDASAI])
MINNA_ATOKATAZUKE = S('みんなで、あとかたづけをしましょう。', 'Ayo kita beres-beres bersama.',
                      "Let's all clean up together.", [MASHOU])

iyaiya = word('iyaiya', 'いやいや', meaning='dengan terpaksa, ogah-ogahan', english='reluctantly', pos='adv')

IYAIYA_KUSATORI = S('いやいや、くさとりをしました。', 'Saya mencabut rumput dengan ogah-ogahan.', 'I weeded, reluctantly.')
YASAI_TABESASERARETA = S('子どものとき、さかなを食べさせられました。', 'Waktu kecil, saya dipaksa makan ikan.',
                         'As a kid, I was made to eat fish.', [CPASS])
IYAIYA_SOUJI = S('おとうとは、いやいやへやをそうじしています。', 'Adik saya membersihkan kamar dengan ogah-ogahan.',
                 'My little brother is cleaning his room reluctantly.', [TE_IMASU])

lesson(
    lambda: sesi(new=[kusatori, gomihiroi], card=CARD_CPASS,
                 sents=[HAHA_SOUJI_SASETA, HAHA_NI_SOUJI, KUSATORI_SASERARETA, GOMIHIROI_SHITA, GOMIHIROI_SASERARETA,
                        KUSATORI_TSUKARERU]),
    lambda: sesi(new=[atokatazuke, katazukemasu],
                 sents=[ATOKATAZUKE_SASERARETA, HEYA_KATAZUKE, TSUKUE_KATAZUKETE, MINNA_ATOKATAZUKE, HAHA_NI_SOUJI,
                        GOMIHIROI_SASERARETA, KUSATORI_TSUKARERU]),
    lambda: sesi(new=[iyaiya],
                 sents=[IYAIYA_KUSATORI, YASAI_TABESASERARETA, IYAIYA_SOUJI, KUSATORI_SASERARETA, HEYA_KATAZUKE,
                        GOMIHIROI_SHITA, ATOKATAZUKE_SASERARETA, MINNA_ATOKATAZUKE]),
)


@exam_extra
def _r_kusatori(s):
    reply(s, 'Temanmu bertanya kenapa kamu kelihatan capek hari Minggu. Kamu menjawab:',
          'Your friend asks why you look tired on Sunday. You answer:', KUSATORI_TSUKARERU, KUSATORI_SASERARETA,
          [TSUKUE_KATAZUKETE, MINNA_ATOKATAZUKE])


# ---------- Pelajaran 2: lama menunggu ----------
hakobimasu = verb('hakobimasu', '運ぶ', 'はこぶ', 'u', 'mengangkut, membawa', 'carry')
narabimasu = verb('narabimasu', 'ならぶ', 'ならぶ', 'u', 'berbaris, antre', 'line up, queue')
conj('vocab:hakobimasu', 'cpass')
conj('vocab:narabimasu', 'cpass')

TOMO_MATASARETA = S('友だちに一時間もまたされました。', 'Teman membuat saya menunggu sampai satu jam.',
                    'My friend kept me waiting for a whole hour.', [CPASS_SHORT])
EKI_NARABASARETA = S('えきで三十分もならばされました。', 'Saya terpaksa antre sampai tiga puluh menit di stasiun.',
                     'I had to wait in line at the station for thirty minutes.', [CPASS_SHORT])
CHICHI_HAKOBASARETA = S('父に重いにもつを運ばされました。', 'Saya disuruh ayah mengangkut barang berat.',
                        'Dad made me carry the heavy luggage.', [CPASS_SHORT])
KOKO_NARANDE = S('ここにならんでください。', 'Silakan antre di sini.', 'Please line up here.', [TE_KUDASAI])
NIMOTSU_HAKONDE = S('このにもつを運んでください。', 'Tolong angkut barang ini.', 'Please carry this luggage.',
                    [TE_KUDASAI])

CARD_CPASS_SHORT = card('(V -u)〜(a)されます',
                        'Kata kerja -ru memakai させられます: さかなを食べさせられました. Kata kerja -u biasanya memakai bentuk pendek, yaitu bunyi akhir ke -a lalu されます: 待つ → 待たされます, 運ぶ → 運ばされます. 友だちに一時間も待たされました artinya teman membuat saya menunggu, dan saya kesal.',
                        "ru-verbs take させられます: さかなを食べさせられました. u-verbs usually take the short form: change the last sound to -a, then add されます: 待つ → 待たされます, 運ぶ → 運ばされます. 友だちに一時間も待たされました means my friend kept me waiting, and I wasn't happy about it.",
                        [YASAI_TABESASERARETA, TOMO_MATASARETA, CHICHI_HAKOBASARETA])

rajiotaisou = word('rajiotaisou', 'ラジオたいそう', meaning='senam radio', english='radio calisthenics', emoji='🤸')
makasemasu = verb('makasemasu', 'まかせる', 'まかせる', 'ru', 'menyerahkan (tugas)', 'leave (it) to')

RAJIO_SASERARETA = S('子どものとき、毎朝ラジオたいそうをさせられました。',
                     'Waktu kecil, setiap pagi saya disuruh ikut senam radio.',
                     'As a kid, I was made to do radio calisthenics every morning.', [CPASS])
WATASHI_MAKASETE = S('あとかたづけは、わたしにまかせてください。', 'Urusan beres-beres serahkan ke saya saja.',
                     'Leave the cleanup to me.', [TE_KUDASAI])
MINNA_UTAWASARETA = S('みんなの前でうたわされました。', 'Saya disuruh menyanyi di depan semua orang.',
                      'I was made to sing in front of everyone.', [CPASS_SHORT])
NICHIYOU_HATARAKASARETA = S('日曜日もはたらかされました。', 'Hari Minggu pun saya disuruh kerja.',
                            'I was made to work on Sunday too.', [CPASS_SHORT])
CHICHI_ARAWASARETA = S('父に車をあらわされました。', 'Saya disuruh ayah mencuci mobil.', 'Dad made me wash the car.',
                       [CPASS_SHORT])

kekkyoku = word('kekkyoku', 'けっきょく', meaning='akhirnya, ujung-ujungnya', english='in the end', pos='adv')

KEKKYOKU_ZENBU = S('けっきょく、ぜんぶわたしがかたづけました。', 'Ujung-ujungnya, saya yang membereskan semuanya.',
                   'In the end, I cleaned up everything myself.')
KEKKYOKU_IKANAKATTA = S('けっきょく、どこにも行きませんでした。', 'Akhirnya, saya tidak pergi ke mana-mana.',
                        "In the end, I didn't go anywhere.")
KEKKYOKU_MATASARETA = S('けっきょく、二時間もまたされました。', 'Akhirnya saya disuruh menunggu sampai dua jam.',
                        'In the end, I was kept waiting for two whole hours.', [CPASS_SHORT])

lesson(
    lambda: sesi(new=[hakobimasu, narabimasu], card=CARD_CPASS_SHORT,
                 sents=[YASAI_TABESASERARETA, TOMO_MATASARETA, EKI_NARABASARETA, CHICHI_HAKOBASARETA, KOKO_NARANDE,
                        NIMOTSU_HAKONDE]),
    lambda: sesi(new=[rajiotaisou, makasemasu],
                 sents=[RAJIO_SASERARETA, WATASHI_MAKASETE, MINNA_UTAWASARETA, NICHIYOU_HATARAKASARETA,
                        CHICHI_ARAWASARETA, TOMO_MATASARETA, KOKO_NARANDE]),
    lambda: sesi(new=[kekkyoku],
                 sents=[KEKKYOKU_ZENBU, KEKKYOKU_IKANAKATTA, KEKKYOKU_MATASARETA, EKI_NARABASARETA,
                        CHICHI_HAKOBASARETA, MINNA_UTAWASARETA, WATASHI_MAKASETE, HEYA_KATAZUKE]),
)


@exam_extra
def _s_matasareta(s):
    scene(s, 'Temanmu datang sangat terlambat. Sorenya kamu cerita ke kakakmu:',
          'Your friend showed up really late. Later you tell your older sibling:', TOMO_MATASARETA,
          [WATASHI_MAKASETE, KOKO_NARANDE])


# ---------- Pelajaran 3: baru mau ----------
dekakemasu = verb('dekakemasu', '出かける', 'でかける', 'ru', 'pergi keluar', 'go out')
sonotoki = word('sonotoki', 'そのとき', meaning='saat itu', english='at that moment', pos='adv')
for _v in ('vocab:dekakemasu', 'vocab:demasu', 'vocab:nemasu', 'vocab:akemasu'):
    if 'vol' not in VERBS[_v]:
        conj(_v, 'vol')

KOUBE_IKOU = S('しゅうまつ、こうべへ行こうと思っています。', 'Akhir pekan ini saya berencana pergi ke Kobe.',
               "I'm thinking of going to Kobe this weekend.", [YOU_OMOU])
DEKAKEYOU_TOKI = S('出かけようとしたとき、地震がありました。', 'Tepat saat saya mau keluar, ada gempa.',
                   'Just as I was about to go out, there was an earthquake.', [YOUTO])
NEYOU_TOKI = S('ねようとしたとき、家がゆれました。', 'Tepat saat saya mau tidur, rumahnya berguncang.',
               'Just as I was going to bed, the house shook.', [YOUTO])
SONOTOKI_TONARI = S('そのとき、となりの人が来ました。', 'Saat itu, tetangga sebelah datang.',
                    'At that moment, my next-door neighbor came over.')
ASHITA_DEKAKERU = S('あしたは、朝から出かけます。', 'Besok saya pergi dari pagi.', "I'm going out from the morning tomorrow.")
MADO_AKEYOU = S('まどをあけようとしましたが、開きませんでした。', 'Saya mencoba membuka jendela, tapi tidak bisa terbuka.',
                "I tried to open the window, but it wouldn't open.", [YOUTO])

CARD_YOUTO = card('V(ajakan)とします・としたとき',
                  'V(ajakan)と思っています artinya berencana: しゅうまつ、こうべへ行こうと思っています. V(ajakan)とします artinya mencoba atau baru mau V, sering dalam bentuk としたとき, yaitu tepat saat mau V: 出かけようとしたとき、地震がありました. Kalau usahanya gagal: まどをあけようとしましたが、開きませんでした.',
                  "V(volitional)と思っています means you're planning to: しゅうまつ、こうべへ行こうと思っています. V(volitional)とします means try to or be about to V, often as としたとき, just as you were about to V: 出かけようとしたとき、地震がありました. When the try fails: まどをあけようとしましたが、開きませんでした.",
                  [KOUBE_IKOU, DEKAKEYOU_TOKI, MADO_AKEYOU])

choudo = word('choudo', 'ちょうど', meaning='pas, tepat', english='exactly, just', pos='adv')
nakanaka = word('nakanaka', 'なかなか', meaning='(tidak) juga, susah sekali', english='(not) easily, (not) at all',
                pos='adv')

CHOUDO_DEYOU = S('ちょうど家を出ようとしたとき、友だちが来ました。', 'Pas saya mau keluar rumah, teman datang.',
                 'Just as I was about to leave the house, my friend showed up.', [YOUTO])
CHOUDO_JUUJI = S('今、ちょうど十時です。', 'Sekarang pas jam sepuluh.', "It's ten o'clock on the dot.")
BASU_NAKANAKA = S('バスがなかなか来ません。', 'Busnya tidak datang-datang.', "The bus just isn't coming.")
KUSATORI_NAKANAKA = S('くさとりが、なかなか終わりません。', 'Cabut rumputnya tidak selesai-selesai.',
                      "The weeding just won't end.")

lesson(
    lambda: sesi(new=[dekakemasu, sonotoki], card=CARD_YOUTO,
                 sents=[KOUBE_IKOU, DEKAKEYOU_TOKI, MADO_AKEYOU, NEYOU_TOKI, SONOTOKI_TONARI, ASHITA_DEKAKERU]),
    lambda: sesi(new=[choudo, nakanaka],
                 sents=[CHOUDO_DEYOU, CHOUDO_JUUJI, BASU_NAKANAKA, KUSATORI_NAKANAKA, DEKAKEYOU_TOKI, NEYOU_TOKI,
                        TOMO_MATASARETA]),
    lambda: sesi(sents=[CHOUDO_DEYOU, MADO_AKEYOU, SONOTOKI_TONARI, BASU_NAKANAKA, KEKKYOKU_IKANAKATTA,
                        ASHITA_DEKAKERU, HAHA_NI_SOUJI, EKI_NARABASARETA]),
)


@exam_extra
def _s_choudo(s):
    scene(s, 'Kamu baru memakai sepatu dan memegang gagang pintu, lalu temanmu menelepon. Kamu cerita:',
          'You just put on your shoes and grabbed the doorknob when your friend called. You tell it like this:',
          CHOUDO_DEYOU, [CHOUDO_JUUJI, KUSATORI_NAKANAKA])


# ---------- Pelajaran 4: Minggu pagi ----------
DOUSHITA_TSUKARETA = S('つかれていますね。', 'Kamu kelihatan capek, ya.', 'You look tired.', [TE_IMASU, NE])
ASA_KARA_KUSATORI = S('朝からくさとりをさせられたんです。', 'Dari pagi saya disuruh mencabut rumput.',
                      "I've been made to weed since this morning.", [CPASS])


def _r_tsukareta(s):
    reply(s, 'Minggu siang, tetanggamu melihatmu dan bilang:', 'On Sunday afternoon, your neighbor sees you and says:',
          DOUSHITA_TSUKARETA, ASA_KARA_KUSATORI, [CHOUDO_JUUJI, ASHITA_DEKAKERU])


lesson(
    lambda: sesi(sents=[DOUSHITA_TSUKARETA, ASA_KARA_KUSATORI, KUSATORI_NAKANAKA, KEKKYOKU_ZENBU, IYAIYA_KUSATORI,
                        WATASHI_MAKASETE],
                 extra=[_r_tsukareta, _s_choudo]),
    lambda: sesi(sents=[DEKAKEYOU_TOKI, SONOTOKI_TONARI, GOMIHIROI_SASERARETA, RAJIO_SASERARETA, KEKKYOKU_MATASARETA,
                        MINNA_ATOKATAZUKE, NIMOTSU_HAKONDE, CHOUDO_JUUJI],
                 extra=[_r_kusatori, _s_matasareta]),
    lambda: sesi(sents=[ASA_KARA_KUSATORI, NEYOU_TOKI, CHICHI_HAKOBASARETA, HEYA_KATAZUKE, BASU_NAKANAKA,
                        NICHIYOU_HATARAKASARETA, IYAIYA_SOUJI, KOUBE_IKOU],
                 extra=[_s_choudo, _r_tsukareta]),
)
kanji_form('araimasu', '洗います')
kanji_form('soujishimasu', '掃除します')
kanji_form('machimasu', '待ちます')
kanji_form('utaimasu', '歌います')
kanji_form('uta', '歌')
kanji_form('okimasu', '起きます')
kanji_form('hatarakimasu', '働きます')
kanji('洗', 'mencuci', 'wash', 'セン', 'あら(う)')
kanji('掃', 'menyapu', 'sweep', 'ソウ', 'は(く)')
kanji('除', 'menyingkirkan', 'remove', 'ジョ', 'のぞ(く)')
kanji('待', 'menunggu', 'wait', 'タイ', 'ま(つ)')
kanji('歌', 'lagu, menyanyi', 'song, sing', 'カ', 'うた、うた(う)')
kanji('起', 'bangun, terjadi', 'get up, happen', 'キ', 'お(きる)')
kanji('働', 'bekerja', 'work', 'ドウ', 'はたら(く)')
end_unit()

stage_exam(27)
