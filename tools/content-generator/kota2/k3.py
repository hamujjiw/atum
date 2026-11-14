# Kota 3 (Okayama), Tahap 3: Unit 5 (bentuk ajakan, 〜ようと思っています, 〜つもりです, 〜てみます) dan Unit 6
# (〜たほうがいいです, 〜ないほうがいいです, 〜でしょう, 〜かもしれません).
from core import *
from t1 import KA
from t2 import WO, MASENKA, MASHOU
from t5 import TAI, TE_KUDASAI
from t7 import TO_OMOU

stage(11, 'Rencana', 'Plans',
      'Mengajak dengan santai, bilang niat, dan memberi saran.',
      'Casual invitations, plans, and advice.', 'perencana')

gloss('おそい', 'おそい', 'sudah malam, lambat', 'late, slow')
gloss('三日', 'みっか', 'tiga hari', 'three days')
gloss('ぐらい', 'ぐらい', 'sekitar', 'about')
gloss('おだいじに', 'おだいじに', 'semoga lekas sembuh', 'get well soon', always=True)
gloss('つもり', 'つもり', 'berniat, rencananya', 'intend to, plan to')
gloss('ほう', 'ほう', 'pihak, sebaiknya (dalam ほうがいい)', 'side, better (in ほうがいい)')
gloss('かもしれません', 'かもしれません', 'mungkin, bisa jadi', 'might, may')
# でしょう sudah dikenalkan sebagai "kan?"; di unit ini juga dipakai untuk dugaan.
gloss('でしょう', 'でしょう', 'mungkin (dugaan), ..., kan?', 'probably, ..., right?')

# =====================================================================================================
unit('k2-u5', 11, 'Ayo dan Niat', "Let's and Plans",
     'Mengajak teman dengan santai, bilang rencana, dan mau mencoba hal baru',
     'Casually invite friends, talk about plans, and try new things', [
         ('Yuk, jalan', "Let's go", 'pola'),
         ('Rencanaku', 'My plans', 'pola'),
         ('Coba dulu', 'Give it a try', 'pola'),
         ('Rencana ke Kurashiki', 'Planning a trip to Kurashiki', 'cerita'),
     ])

VOL = pattern('ikou', 'V(ajakan)', 'ayo V (santai)', "let's V (casual)", 'いっしょにいこう')
YOU_OMOU = pattern('you-to-omoimasu', 'V(ajakan)と思っています', 'berencana V', "I'm thinking of V-ing",
                   'りょこうしようとおもっています')
TSUMORI = pattern('tsumori', 'V(kamus)つもりです', 'berniat V', 'I intend to V', 'あるいていくつもりです')
TEMIRU = pattern('te-mimasu', 'Vてみます', 'mencoba V', 'try V-ing', 'たべてみます')

for _v in ('vocab:ikimasu', 'vocab:tabemasu', 'vocab:yasumimasu', 'vocab:kaerimasu', 'vocab:torimasu',
           'vocab:shimasu', 'vocab:kaimasu', 'vocab:norimasu', 'vocab:mimasu', 'vocab:arukimasu'):
    conj(_v, 'vol')

# ---------- Pelajaran 1: yuk, jalan ----------
kurashiki = name('くらしき', 'くらしき', 'Kurashiki', 'Kurashiki (kota tua dekat Okayama)', 'Kurashiki (old town near Okayama)')
kibidango = word('kibidango', 'きびだんご', meaning='kibidango (kue khas Okayama)',
                 english='kibidango (Okayama sweet)', emoji='🍡')
kimeru = verb('kimemasu', 'きめる', 'きめる', 'ru', 'memutuskan', 'decide', '🤔')
conj('vocab:kimemasu', 'vol')

IKOU = S('いっしょに行こう。', 'Ayo pergi bareng.', "Let's go together.", [VOL])
YASUMOU = S('ちょっと休もう。', 'Istirahat sebentar, yuk.', "Let's take a short break.", [VOL])
NANI_TABEYOU = S('何を食べようか。', 'Kita makan apa, ya?', 'What should we eat?', [VOL, WO])
KIBI_TABEYOU = S('きびだんごを食べよう。', 'Ayo makan kibidango.', "Let's eat kibidango.", [VOL, WO])
KURASHIKI_IKOUKA = S('あしたくらしきへ行こうか。', 'Besok ke Kurashiki, yuk?', 'Shall we go to Kurashiki tomorrow?',
                     [VOL])
UN_IKOU = S('うん、行こう。', 'Iya, ayo.', "Yeah, let's go.", [VOL])
KAEROU = S('もうおそいから、帰ろう。', 'Sudah malam, ayo pulang.', "It's late, let's go home.", [VOL])
SHASHIN_TOROU = S('ここでしゃしんをとろう。', 'Ayo foto di sini.', "Let's take a photo here.", [VOL])
KIMEYOU = S('じゃ、そうしよう。', 'Oke, begitu saja.', "Okay, let's do that.", [VOL])
NANI_SHIYOU = S('しゅうまつ、何をしようか。', 'Akhir pekan kita ngapain, ya?', 'What should we do this weekend?',
                [VOL])

KURASHIKI_KIMEYOU = S('じゃ、くらしきにきめよう。', 'Oke, kita pilih Kurashiki.', "Okay, let's go with Kurashiki.", [VOL])

CARD_VOL = card('V(ajakan)',
                'Bentuk ajakan adalah versi santai dari ましょう: 行きましょう → 行こう, 食べましょう → 食べよう, しましょう → しよう. Dipakai dengan teman dan keluarga. Tambah か untuk mengajak berunding: 何を食べようか.',
                'The volitional is the casual version of ましょう: 行きましょう → 行こう, 食べましょう → 食べよう, しましょう → しよう. Use it with friends and family. Add か to talk it over: 何を食べようか.',
                [IKOU, KIBI_TABEYOU])

lesson(
    lambda: sesi(new=[kibidango], card=CARD_VOL,
                 sents=[IKOU, YASUMOU, KIBI_TABEYOU, NANI_TABEYOU, UN_IKOU]),
    lambda: sesi(sents=[KURASHIKI_IKOUKA, UN_IKOU, KAEROU, SHASHIN_TOROU, NANI_SHIYOU, IKOU]),
    lambda: sesi(new=[kimeru],
                 sents=[KIMEYOU, KURASHIKI_KIMEYOU, NANI_SHIYOU, KURASHIKI_IKOUKA, SHASHIN_TOROU, KAEROU, YASUMOU, NANI_TABEYOU]),
)


@exam_extra
def _r_kurashiki(s):
    reply(s, 'Temanmu mengajak ke Kurashiki besok. Kamu mau:', 'Your friend suggests Kurashiki tomorrow. You want to go:',
          KURASHIKI_IKOUKA, UN_IKOU, [KAEROU, NANI_TABEYOU])


@exam_extra
def _s_kaerou(s):
    scene(s, 'Sudah larut malam. Kamu mengajak temanmu pulang.', "It's getting late. You suggest heading home.",
          KAEROU, [SHASHIN_TOROU, KIBI_TABEYOU])


# ---------- Pelajaran 2: rencanaku ----------
rainen = word('rainen', 'らいねん', meaning='tahun depan', english='next year', emoji='📆')
shinkansen = word('shinkansen', 'しんかんせん', meaning='shinkansen, kereta peluru', english='bullet train', emoji='🚄')

conj('vocab:ryuugakushimasu', 'vol')
SHIMA_IKOU_OMOU = S('なつやすみに島へ行こうと思っています。', 'Saya berencana ke pulau saat libur musim panas.',
                    "I'm thinking of going to an island over the summer holidays.", [YOU_OMOU])
RYUUGAKU_OMOU = S('らいねん、日本でりゅうがくしようと思っています。',
                  'Tahun depan saya berencana kuliah di Jepang.', "I'm thinking of studying in Japan next year.",
                  [YOU_OMOU])
JITENSHA_OMOU = S('新しいじてんしゃを買おうと思っています。', 'Saya berencana beli sepeda baru.',
                  "I'm thinking of buying a new bike.", [YOU_OMOU])
SHINKANSEN_OMOU = S('しんかんせんで帰ろうと思っています。', 'Saya berencana pulang naik shinkansen.',
                    "I'm thinking of going home by bullet train.", [YOU_OMOU])
TSUMORI_Q = S('あした何をするつもりですか。', 'Besok kamu berniat melakukan apa?', 'What do you plan to do tomorrow?',
              [TSUMORI, KA])
SANPO_TSUMORI = S('くらしきでさんぽするつもりです。', 'Saya berniat jalan-jalan di Kurashiki.',
                  'I plan to take a walk in Kurashiki.', [TSUMORI])
NANIMO_TSUMORI = S('今日は何もしないつもりです。', 'Hari ini saya berniat tidak melakukan apa-apa.',
                   "Today I'm planning to do nothing.", [TSUMORI])
ARUKU_TSUMORI = S('駅まであるくつもりです。', 'Saya berniat jalan kaki sampai stasiun.',
                  'I intend to walk to the station.', [TSUMORI])
DOU_SURU = S('なつやすみはどうするんですか。', 'Libur musim panas nanti kamu mau ngapain?',
             'What are you doing over the summer holidays?')

CARD_YOU_OMOU = card('V(ajakan)と思っています・V(kamus)つもりです',
                     'Bentuk ajakan + と思っています artinya sedang berencana (masih dipikirkan): 行こうと思っています. つもりです lebih pasti, niat yang sudah diputuskan: 行くつもりです. Untuk niat tidak melakukan, pakai bentuk ない + つもりです.',
                     'Volitional + と思っています means you are thinking of doing it: 行こうと思っています. つもりです is firmer, a decided plan: 行くつもりです. For a plan not to do something, use the ない form + つもりです.',
                     [SHIMA_IKOU_OMOU, SANPO_TSUMORI])

lesson(
    lambda: sesi(new=[rainen], card=CARD_YOU_OMOU,
                 sents=[SHIMA_IKOU_OMOU, RYUUGAKU_OMOU, JITENSHA_OMOU, SANPO_TSUMORI, TSUMORI_Q]),
    lambda: sesi(new=[shinkansen],
                 sents=[SHINKANSEN_OMOU, NANIMO_TSUMORI, ARUKU_TSUMORI, DOU_SURU, SHIMA_IKOU_OMOU, TSUMORI_Q]),
    lambda: sesi(sents=[RYUUGAKU_OMOU, SANPO_TSUMORI, JITENSHA_OMOU, NANIMO_TSUMORI, DOU_SURU, ARUKU_TSUMORI,
                        KIMEYOU]),
)


@exam_extra
def _r_natsu(s):
    reply(s, 'Temanmu bertanya soal libur musim panas. Kamu berencana ke pulau:',
          'Your friend asks about the summer holidays. You are thinking of going to an island:', DOU_SURU,
          SHIMA_IKOU_OMOU, [NANIMO_TSUMORI, KAEROU])


@exam_extra
def _r_ashita(s):
    reply(s, 'Temanmu bertanya rencanamu besok. Kamu mau jalan-jalan di Kurashiki:',
          'Your friend asks about your plans tomorrow. You want to walk around Kurashiki:', TSUMORI_Q,
          SANPO_TSUMORI, [JITENSHA_OMOU, UN_IKOU])


# ---------- Pelajaran 3: coba dulu ----------
for _v in ('vocab:tabemasu', 'vocab:nomimasu', 'vocab:kimasu-wear', 'vocab:hanashimasu', 'vocab:norimasu',
           'vocab:tsukurimasu', 'vocab:ikimasu'):
    compound(_v, 'te', 'みます', 'mencoba {m}', 'try {m}ing')
for _v in ('vocab:tabemasu', 'vocab:norimasu', 'vocab:ikimasu', 'vocab:tsukurimasu'):
    compound(_v, 'te', 'みたいです', 'ingin mencoba {m}', 'want to try {m}ing')
for _v in ('vocab:hanashimasu', 'vocab:tsukurimasu'):
    compound(_v, 'te', 'みましょう', 'ayo coba {m}', "let's try {m}ing")
compound('vocab:nomimasu', 'te', 'みて', 'coba {m} (permintaan santai)', 'try {m}ing (casual request)')
compound('vocab:ikimasu', 'te', 'みました', 'sudah mencoba {m}', 'tried {m}ing')
compound('vocab:kimasu-wear', 'te', 'みても', 'walaupun mencoba {m}', 'even trying {m}ing')

KIBI_TABETE_MIRU = S('きびだんごを食べてみます。', 'Saya coba makan kibidango.', "I'll try some kibidango.", [TEMIRU])
KIMONO_KITE_MIRU = S('きものを着てみます。', 'Saya coba pakai kimono.', "I'll try on a kimono.", [TEMIRU])
NIHONGO_HANASHITE = S('日本語で話してみましょう。', 'Ayo coba bicara dalam bahasa Jepang.',
                      "Let's try speaking in Japanese.", [TEMIRU, MASHOU])
SHINKANSEN_NOTTE = S('しんかんせんに乗ってみたいです。', 'Saya ingin coba naik shinkansen.',
                     'I want to try riding the bullet train.', [TEMIRU, TAI])
ITTE_MITA = S('くらしきへ行ってみました。とてもきれいでした。', 'Saya sudah coba ke Kurashiki. Indah sekali.',
              'I tried going to Kurashiki. It was really pretty.', [TEMIRU])
TSUKUTTE_MIYOU = S('おこのみやきをつくってみましょう。', 'Ayo coba bikin okonomiyaki.', "Let's try making okonomiyaki.",
                   [TEMIRU, MASHOU])
KITEMO_II = S('このきものを着てみてもいいですか。', 'Boleh saya coba pakai kimono ini?', 'May I try on this kimono?',
              [TEMIRU])
OCHA_NONDE = S('このおちゃ、飲んでみて。', 'Coba minum teh ini.', 'Try this tea.', [TEMIRU])
TABETE_MITAI = S('岡山のももを食べてみたいです。', 'Saya ingin coba makan persik Okayama.',
                 'I want to try Okayama peaches.', [TEMIRU, TAI])

CARD_TEMIRU = card('Vてみます',
                   'てみます artinya mencoba melakukan sesuatu untuk tahu rasanya: 食べてみます (coba makan). てみたいです = ingin mencoba, てみました = sudah mencoba, てみて = coba (ajakan santai).',
                   'てみます means trying something to see what it is like: 食べてみます (try eating it). てみたいです = want to try, てみました = tried, てみて = try it (casual).',
                   [KIBI_TABETE_MIRU, SHINKANSEN_NOTTE])

# ---------- Paket kata bergambar ----------
kyanpu_w = word('kyanpu', 'キャンプ', 'キャンプ', 'berkemah', 'camping', '🏕️')
tsuri_w = word('tsuri', 'つり', 'つり', 'memancing', 'fishing', '🎣')
KYANPU = S('あしたキャンプに行くつもりです。', 'Besok saya berniat pergi berkemah.', "I'm planning to go camping tomorrow.", [TSUMORI])
TSURI = S('つりに行ってみます。', 'Saya akan coba pergi memancing.', "I'll try going fishing.", [TEMIRU])

lesson(
    lambda: sesi(new=[kyanpu_w, tsuri_w], card=CARD_TEMIRU,
                 sents=[KIBI_TABETE_MIRU, KIMONO_KITE_MIRU, SHINKANSEN_NOTTE, TABETE_MITAI, NIHONGO_HANASHITE, KYANPU, TSURI]),
    lambda: sesi(sents=[ITTE_MITA, TSUKUTTE_MIYOU, KITEMO_II, OCHA_NONDE, KIBI_TABETE_MIRU, SHINKANSEN_NOTTE]),
    lambda: sesi(sents=[NIHONGO_HANASHITE, OCHA_NONDE, TABETE_MITAI, KIMONO_KITE_MIRU, ITTE_MITA, KITEMO_II,
                        TSUKUTTE_MIYOU]),
)


@exam_extra
def _s_kimono(s):
    scene(s, 'Di toko kimono kamu ingin mencoba satu kimono. Kamu bertanya ke penjual.',
          'At a kimono shop you want to try one on. You ask the shop assistant.', KITEMO_II,
          [KIMONO_KITE_MIRU, ITTE_MITA])


@exam_extra
def _s_shinkansen(s):
    scene(s, 'Kamu belum pernah naik shinkansen dan ingin sekali mencobanya.',
          "You've never ridden the bullet train and really want to try it.", SHINKANSEN_NOTTE,
          [SHINKANSEN_OMOU, TABETE_MITAI])


# ---------- Pelajaran 4: rencana ke Kurashiki ----------
conj('vocab:demasu', 'vol')
NANJI_DEYOU = S('何時に出ようか。', 'Kita berangkat jam berapa, ya?', 'What time should we leave?', [VOL])
KUJI_NI_DEYOU = S('九時に出よう。', 'Berangkat jam sembilan, yuk.', "Let's leave at nine.", [VOL])
DENSHA_IKU_TSUMORI = S('でんしゃで行くつもりです。', 'Saya berniat naik kereta.', 'I plan to go by train.', [TSUMORI])


def _r_nanji(s):
    reply(s, 'Temanmu bertanya kalian berangkat jam berapa. Menurutmu jam sembilan:',
          'Your friend asks what time to leave. You think nine:', NANJI_DEYOU, KUJI_NI_DEYOU,
          [KAEROU, NANIMO_TSUMORI])


def _s_kibi(s):
    scene(s, 'Di Kurashiki kamu melihat kibidango untuk pertama kali dan ingin mencicipinya.',
          'In Kurashiki you see kibidango for the first time and want a taste.', KIBI_TABETE_MIRU,
          [KIBI_TABEYOU, ITTE_MITA])


def _r_shiyou(s):
    reply(s, 'Temanmu mengusulkan foto di sini. Kamu setuju:', 'Your friend suggests a photo here. You agree:',
          SHASHIN_TOROU, KIMEYOU, [NANI_TABEYOU, KAEROU])


lesson(
    lambda: sesi(sents=[KURASHIKI_IKOUKA, UN_IKOU, NANJI_DEYOU, KUJI_NI_DEYOU, KURASHIKI_KIMEYOU, DENSHA_IKU_TSUMORI, KIMEYOU],
                 extra=[_r_kurashiki, _r_nanji, _r_shiyou]),
    lambda: sesi(sents=[SANPO_TSUMORI, ITTE_MITA, KIBI_TABETE_MIRU, SHASHIN_TOROU, KIBI_TABEYOU, YASUMOU, KYANPU, TSURI],
                 extra=[_s_kibi, _s_kimono, _r_ashita]),
    lambda: sesi(sents=[SHIMA_IKOU_OMOU, SHINKANSEN_OMOU, DOU_SURU, SHINKANSEN_NOTTE, DENSHA_IKU_TSUMORI, KURASHIKI_KIMEYOU, KYANPU, TSURI],
                 extra=[_r_natsu, _s_shinkansen, _s_kaerou]),
)
kanji_form('rainen', '来年')
kanji_form('kimemasu', '決めます')
kanji('年', 'tahun', 'year', 'ネン', 'とし')
kanji('決', 'memutuskan', 'decide', 'ケツ', 'き(める)')
end_unit()

# =====================================================================================================
unit('k2-u6', 11, 'Saran', 'Advice',
     'Memberi saran dan menebak cuaca atau keadaan',
     'Give advice and guess about the weather or how things are', [
         ('Sebaiknya begitu', 'You had better', 'pola'),
         ('Mungkin hujan', 'It might rain', 'pola'),
         ('Latihan saran dan dugaan', 'Advice and guesses practice', 'campur'),
         ('Di klinik', 'At the clinic', 'cerita'),
     ])

TAHOU = pattern('ta-hou-ga-ii', 'Vたほうがいいです', 'sebaiknya V', 'you had better V', 'やすんだほうがいいです')
NAIHOU = pattern('nai-hou-ga-ii', 'Vないほうがいいです', 'sebaiknya tidak V', "you'd better not V",
                 'むりしないほうがいいです')
DESHOU_GUESS = pattern('deshou-dugaan', '〜でしょう', 'mungkin ~ (dugaan)', 'probably ~', 'あしたははれるでしょう')
KAMO = pattern('kamoshiremasen', '〜かもしれません', 'mungkin ~, bisa jadi ~', 'might ~',
               'あめがふるかもしれません')
spare('ほう', TAHOU)
kanji_form('mochimasu', '持ちます')
kanji_form('asa', '朝')

# ---------- Pelajaran 1: sebaiknya begitu ----------
muri = verb('murishimasu', 'むりする', 'むりする', 'suru', 'memaksakan diri', 'overdo it', '😣')
hayaku = gloss('早く', 'はやく', 'cepat, lebih awal', 'early, quickly')

YASUNDA_HOU = S('ゆっくり休んだほうがいいです。', 'Sebaiknya kamu istirahat yang cukup.',
                'You should get some proper rest.', [TAHOU])
KUSURI_HOU = S('くすりを飲んだほうがいいです。', 'Sebaiknya kamu minum obat.', 'You should take some medicine.', [TAHOU])
HAYAKU_NETA = S('今日は早くねたほうがいいですよ。', 'Hari ini sebaiknya tidur lebih awal.',
                'You should go to bed early tonight.', [TAHOU])
MURI_NAI_HOU = S('むりしないほうがいいです。', 'Sebaiknya jangan memaksakan diri.', "You'd better not overdo it.",
                 [NAIHOU])
OFURO_NAI_HOU = S('今日はおふろに入らないほうがいいです。', 'Hari ini sebaiknya jangan berendam.',
                  "You'd better not take a bath today.", [NAIHOU])
BYOUIN_HOU = S('びょういんへ行ったほうがいいですよ。', 'Sebaiknya kamu ke rumah sakit.', 'You should see a doctor.',
               [TAHOU])
DOU_SHITARA = S('どうしたらいいですか。', 'Sebaiknya saya bagaimana?', 'What should I do?')
NODO_ITAI = S('のどがいたいんです。', 'Tenggorokan saya sakit.', 'My throat hurts.')

CARD_TAHOU = card('Vたほうがいいです・Vないほうがいいです',
                  'Untuk memberi saran, pakai bentuk ta + ほうがいいです: 休んだほうがいいです (sebaiknya istirahat). Untuk melarang dengan halus, pakai bentuk nai: 行かないほうがいいです.',
                  'To give advice, use the ta-form + ほうがいいです: 休んだほうがいいです (you should rest). To advise against something, use the nai-form: 行かないほうがいいです.',
                  [YASUNDA_HOU, MURI_NAI_HOU])

lesson(
    lambda: sesi(new=[muri], card=CARD_TAHOU,
                 sents=[YASUNDA_HOU, KUSURI_HOU, MURI_NAI_HOU, NODO_ITAI, DOU_SHITARA]),
    lambda: sesi(sents=[HAYAKU_NETA, OFURO_NAI_HOU, BYOUIN_HOU, MURI_NAI_HOU, YASUNDA_HOU, DOU_SHITARA]),
    lambda: sesi(sents=[KUSURI_HOU, BYOUIN_HOU, NODO_ITAI, HAYAKU_NETA, OFURO_NAI_HOU, YASUNDA_HOU, MURI_NAI_HOU]),
)


@exam_extra
def _r_nodo(s):
    reply(s, 'Temanmu bilang tenggorokannya sakit. Kamu menyarankan obat:',
          'Your friend says their throat hurts. You suggest medicine:', NODO_ITAI, KUSURI_HOU,
          [OFURO_NAI_HOU, HAYAKU_NETA])


@exam_extra
def _s_muri(s):
    scene(s, 'Temanmu demam tapi tetap mau kerja. Kamu menasihatinya.',
          'Your friend has a fever but still wants to work. You advise them.', MURI_NAI_HOU,
          [KUSURI_HOU, BYOUIN_HOU])


# ---------- Pelajaran 2: mungkin hujan ----------
yohou = word('tenkiyohou', '天気よほう', 'てんきよほう', meaning='prakiraan cuaca', english='weather forecast',
             emoji='📺')
kumori = word('kumori', 'くもり', meaning='mendung', english='cloudy', emoji='☁️')
yuki = word('yuki', 'ゆき', meaning='salju', english='snow', emoji='❄️')
okureru = verb('okuremasu', 'おくれる', 'おくれる', 'ru', 'terlambat', 'be late', '⏰')
hareru = verb('haremasu', 'はれる', 'はれる', 'ru', 'cerah', 'clear up', '☀️')

ASHITA_HARE = S('あしたははれるでしょう。', 'Besok mungkin cerah.', 'It will probably be sunny tomorrow.',
                [DESHOU_GUESS])
GOGO_AME = S('午後は雨がふるでしょう。', 'Sore nanti mungkin hujan.', 'It will probably rain in the afternoon.',
             [DESHOU_GUESS])
KUMORI_DESHOU = S('あしたはくもりでしょう。', 'Besok mungkin mendung.', 'It will probably be cloudy tomorrow.',
                  [DESHOU_GUESS])
YUKI_KAMO = S('あしたの朝、ゆきがふるかもしれません。', 'Besok pagi mungkin turun salju.', 'It might snow tomorrow morning.',
              [KAMO])
AME_KAMO = S('雨がふるかもしれませんから、かさを持って行ったほうがいいです。',
             'Mungkin hujan, jadi sebaiknya bawa payung.', 'It might rain, so you should take an umbrella.',
             [KAMO, TAHOU])
OSOKU_KAMO = S('でんしゃがおくれるかもしれません。', 'Keretanya mungkin terlambat.', 'The train might be late.', [KAMO])
YOHOU_DE = S('天気よほうで見ました。', 'Saya lihat di prakiraan cuaca.', 'I saw it on the weather forecast.')
KAZE_KAMO = S('かぜかもしれません。', 'Mungkin masuk angin.', 'It might be a cold.', [KAMO])
ASHITA_TENKI_Q = S('あしたの天気はどうでしょう。', 'Besok cuacanya bagaimana, ya?', 'What will the weather be like tomorrow?',
                   [DESHOU_GUESS])

CARD_KAMO = card('〜でしょう・〜かもしれません',
                 'でしょう menebak dengan cukup yakin, seperti di prakiraan cuaca: あしたははれるでしょう. かもしれません lebih ragu, artinya bisa jadi: 雨がふるかもしれません. Keduanya dipasang di bentuk biasa atau kata benda.',
                 'でしょう is a fairly confident guess, like on a weather forecast: あしたははれるでしょう. かもしれません is less sure, it might happen: 雨がふるかもしれません. Both attach to the plain form or a noun.',
                 [ASHITA_HARE, YUKI_KAMO])

lesson(
    lambda: sesi(new=[yohou, kumori, hareru], card=CARD_KAMO,
                 sents=[ASHITA_HARE, GOGO_AME, KUMORI_DESHOU, ASHITA_TENKI_Q, YOHOU_DE]),
    lambda: sesi(new=[yuki, okureru],
                 sents=[YUKI_KAMO, OSOKU_KAMO, KAZE_KAMO, AME_KAMO, ASHITA_HARE, GOGO_AME]),
    lambda: sesi(sents=[AME_KAMO, KUMORI_DESHOU, YUKI_KAMO, ASHITA_TENKI_Q, YOHOU_DE, OSOKU_KAMO, KAZE_KAMO]),
)


@exam_extra
def _r_tenki(s):
    reply(s, 'Temanmu bertanya cuaca besok. Di prakiraan cuaca, besok cerah:',
          'Your friend asks about the weather tomorrow. The forecast says sunny:', ASHITA_TENKI_Q, ASHITA_HARE,
          [YUKI_KAMO, OSOKU_KAMO])


@exam_extra
def _s_kasa(s):
    scene(s, 'Langit mendung. Kamu menyarankan temanmu membawa payung.',
          'The sky is grey. You suggest your friend take an umbrella.', AME_KAMO, [GOGO_AME, KUSURI_HOU])


# ---------- Pelajaran 3: latihan saran dan dugaan ----------
def _r_doushitara(s):
    reply(s, 'Temanmu demam dan bingung harus bagaimana. Kamu menyarankan ke rumah sakit:',
          "Your friend has a fever and doesn't know what to do. You suggest seeing a doctor:", DOU_SHITARA,
          BYOUIN_HOU, [ASHITA_HARE, OFURO_NAI_HOU])


def _s_densha(s):
    scene(s, 'Salju mulai turun. Kamu memperingatkan temanmu soal kereta.',
          'It has started snowing. You warn your friend about the trains.', OSOKU_KAMO, [YUKI_KAMO, KAZE_KAMO])


# ---------- Paket kata bergambar ----------
mafuraa_w = word('mafuraa', 'マフラー', 'マフラー', 'syal', 'scarf', '🧣')
tebukuro_w = word('tebukuro', 'てぶくろ', 'てぶくろ', 'sarung tangan', 'gloves', '🧤')
MAFURAA = S('マフラーをしたほうがいいです。', 'Sebaiknya kamu pakai syal.', 'You should wear a scarf.', [TAHOU])
TEBUKURO = S('てぶくろをわすれないほうがいいです。', 'Sebaiknya jangan lupa sarung tangan.', "You'd better not forget your gloves.", [NAIHOU])

lesson(
    lambda: sesi(new=[mafuraa_w, tebukuro_w], sents=[YASUNDA_HOU, KUSURI_HOU, MURI_NAI_HOU, OFURO_NAI_HOU, BYOUIN_HOU, HAYAKU_NETA, NODO_ITAI, MAFURAA, TEBUKURO],
                 extra=[_r_nodo, _s_muri]),
    lambda: sesi(sents=[ASHITA_HARE, GOGO_AME, YUKI_KAMO, AME_KAMO, OSOKU_KAMO, KUMORI_DESHOU, YOHOU_DE],
                 extra=[_r_tenki, _s_densha]),
    lambda: sesi(sents=[KAZE_KAMO, DOU_SHITARA, AME_KAMO, BYOUIN_HOU, ASHITA_TENKI_Q, MURI_NAI_HOU, HAYAKU_NETA],
                 extra=[_s_kasa, _r_doushitara]),
)


# ---------- Pelajaran 4: di klinik ----------
DOU_SHIMASHITA = S('今日はどうしましたか。', 'Ada keluhan apa hari ini?', 'What seems to be the problem today?')
NETSU_GA = S('きのうからねつがあるんです。', 'Saya demam sejak kemarin.', "I've had a fever since yesterday.")
MIKKA_YASUMI = S('三日ぐらい休んだほうがいいでしょう。', 'Sebaiknya istirahat sekitar tiga hari.',
                 "You'd better rest for about three days.", [TAHOU, DESHOU_GUESS])
DAIJI_NI = S('おだいじに。', 'Semoga lekas sembuh.', 'Take care of yourself.')


def _r_doushimashita(s):
    reply(s, 'Dokter bertanya keluhanmu. Kamu demam sejak kemarin:',
          'The doctor asks what is wrong. You have had a fever since yesterday:', DOU_SHIMASHITA, NETSU_GA,
          [KUMORI_DESHOU, MURI_NAI_HOU])


def _s_daiji(s):
    scene(s, 'Temanmu pulang dari klinik dengan flu. Kamu mendoakannya lekas sembuh.',
          'Your friend comes back from the clinic with the flu. You wish them well.', DAIJI_NI,
          [NODO_ITAI, ASHITA_HARE])


def _s_mikka(s):
    scene(s, 'Kamu dokter. Pasienmu demam dan perlu istirahat sekitar tiga hari.',
          "You're a doctor. Your patient has a fever and needs about three days' rest.", MIKKA_YASUMI,
          [KUSURI_HOU, OFURO_NAI_HOU])


lesson(
    lambda: sesi(sents=[DOU_SHIMASHITA, NETSU_GA, NODO_ITAI, KUSURI_HOU, MIKKA_YASUMI, DAIJI_NI],
                 extra=[_r_doushimashita, _s_mikka, _s_daiji]),
    lambda: sesi(sents=[KAZE_KAMO, OFURO_NAI_HOU, HAYAKU_NETA, MURI_NAI_HOU, DOU_SHITARA, BYOUIN_HOU, MAFURAA, TEBUKURO],
                 extra=[_r_nodo, _s_muri, _r_doushitara]),
    lambda: sesi(sents=[ASHITA_TENKI_Q, ASHITA_HARE, AME_KAMO, OSOKU_KAMO, YUKI_KAMO, YOHOU_DE, MAFURAA, TEBUKURO],
                 extra=[_r_tenki, _s_kasa, _s_densha]),
)
kanji('朝', 'pagi', 'morning', 'チョウ', 'あさ')
kanji('持', 'membawa, memegang', 'carry, hold', 'ジ', 'も(つ)')
kanji_form('yuki', '雪')
kanji_form('haremasu', '晴れます')
kanji('雪', 'salju', 'snow', 'セツ', 'ゆき')
kanji('晴', 'cerah', 'clear up', 'セイ', 'は(れる)')
end_unit()

stage_exam(11)
