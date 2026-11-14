# Kota 4 (Kobe), Tahap 1 Pindahan (stage 22): Unit 1 (〜ことにしました, 〜ことにしています, 〜ことになりました) dan
# Unit 2 (〜ようにしています, 〜ようにしてください, 〜ことになっています).
from core import *
from t1 import KA
from t5 import TE_KUDASAI
from k3 import TSUMORI

name('こうべ', 'こうべ', 'Kōbe', 'Kobe', 'Kobe')

# =====================================================================================================
unit('k4-u1', 22, 'Mulai Tinggal', 'Settling In',
     'Menceritakan keputusanmu sendiri dan hal yang sudah ditentukan',
     'Tell what you decided and what has been settled', [
         ('Aku putuskan pindah', 'I decided to move', 'pola'),
         ('Sudah ditentukan', "It's been settled", 'pola'),
         ('Mulai terbiasa', 'Getting used to it', 'pola'),
         ('Salam ke tetangga', 'Hello, neighbor', 'cerita'),
     ])

SHITA = pattern('koto-ni-shimashita', 'V(kamus/nai)ことにしました', 'memutuskan V', 'decided to V',
                'こうべにひっこすことにしました')
SHITEIRU = pattern('koto-ni-shiteimasu', 'V(kamus/nai)ことにしています', 'membiasakan diri V (aturan sendiri)',
                   'make a point of V-ing', 'まいあさろくじにおきることにしています')
NATTA = pattern('koto-ni-narimashita', 'V(kamus)ことになりました', 'jadi V (sudah ditentukan)',
                'it has been settled that I V', 'らいしゅうからこうべにすむことになりました')

# ---------- Pelajaran 1: aku putuskan pindah ----------
hikkosu = verb('hikkoshimasu', 'ひっこす', 'ひっこす', 'u', 'pindah rumah', 'move (house)', '🚚')
apaato = word('apaato', 'アパート', meaning='apartemen', english='apartment', emoji='🏢')
sagasu = verb('sagashimasu', 'さがす', 'さがす', 'u', 'mencari', 'look for')
yachin = word('yachin', 'やちん', meaning='sewa rumah', english='rent', emoji='💴')
fudousanya = word('fudousanya', 'ふどうさんや', meaning='agen properti', english='real estate agent')
hitorigurashi = word('hitorigurashi', 'ひとりぐらし', meaning='hidup sendiri', english='living alone')
raku = adj_na('raku', 'らく', meaning='mudah, nyaman', english='easy, comfortable')

HIKKOSU = S('こうべにひっこすことにしました。', 'Saya memutuskan pindah ke Kobe.', 'I decided to move to Kobe.', [SHITA])
APAATO_SUMU = S('えきの近くのアパートにすむことにしました。', 'Saya memutuskan tinggal di apartemen dekat stasiun.',
                'I decided to live in an apartment near the station.', [SHITA])
TSUMORI_HIKKOSU = S('らいねん、ひっこすつもりです。', 'Saya berniat pindah tahun depan.', 'I plan to move next year.',
                    [TSUMORI])
SAGASU = S('ふどうさんやでアパートをさがすことにしました。', 'Saya memutuskan mencari apartemen lewat agen properti.',
           'I decided to look for an apartment through a real estate agent.', [SHITA])
YACHIN_YASUI = S('やちんが安いアパートをさがすことにしました。', 'Saya memutuskan mencari apartemen yang sewanya murah.',
                 'I decided to look for an apartment with cheap rent.', [SHITA])
YACHIN_IKURA = S('やちんはいくらですか。', 'Berapa sewanya?', 'How much is the rent?', [KA])
HITORI = S('こうべでひとりぐらしをすることにしました。', 'Saya memutuskan hidup sendiri di Kobe.',
           'I decided to live on my own in Kobe.', [SHITA])
MAIASA = S('毎朝、六時におきることにしています。', 'Saya membiasakan diri bangun jam enam setiap pagi.',
           'I make a point of getting up at six every morning.', [SHITEIRU])
JIBUN = S('毎日、じぶんでごはんを作ることにしています。', 'Saya membiasakan diri masak sendiri setiap hari.',
          'I make a point of cooking for myself every day.', [SHITEIRU])
RAKU_Q = S('ひとりぐらしはらくですか。', 'Apakah hidup sendiri itu nyaman?', 'Is living alone easy?', [KA])
RAKU_EKI = S('えきが近いので、毎日らくです。', 'Stasiunnya dekat, jadi tiap hari terasa ringan.',
             'The station is close, so every day is easy.')

CARD_SHITA = card('V(kamus)ことにしました・ことにしています',
                  'ことにしました artinya keputusan sudah kamu ambil sendiri: 引っ越すことにしました. Bandingkan dengan つもりです, yang baru niat dan belum pasti. ことにしています artinya aturan yang kamu pegang sendiri: 六時におきることにしています.',
                  'ことにしました means you made the decision yourself: 引っ越すことにしました. Compare つもりです, which is only a plan and not settled yet. ことにしています means a rule you keep for yourself: 六時におきることにしています.',
                  [HIKKOSU, TSUMORI_HIKKOSU, MAIASA])

lesson(
    lambda: sesi(new=[hikkosu, apaato], card=CARD_SHITA,
                 sents=[HIKKOSU, APAATO_SUMU, TSUMORI_HIKKOSU, MAIASA, JIBUN]),
    lambda: sesi(new=[sagasu, yachin, fudousanya],
                 sents=[SAGASU, YACHIN_YASUI, YACHIN_IKURA, APAATO_SUMU, HIKKOSU, JIBUN]),
    lambda: sesi(new=[hitorigurashi, raku],
                 sents=[HITORI, RAKU_Q, RAKU_EKI, YACHIN_YASUI, MAIASA, SAGASU, APAATO_SUMU]),
)


@exam_extra
def _s_hikkosu(s):
    scene(s, 'Temanmu bertanya kabarmu. Kamu sudah pasti akan pindah ke Kobe:',
          'Your friend asks how you are. You have made up your mind to move to Kobe:', HIKKOSU,
          [TSUMORI_HIKKOSU, YACHIN_IKURA])


# ---------- Pelajaran 2: sudah ditentukan ----------
keiyaku = word('keiyaku', 'けいやく', meaning='kontrak', english='contract', emoji='📝')
iyoiyo = word('iyoiyo', 'いよいよ', meaning='akhirnya (tiba juga)', english='at last, finally', pos='adv')
kuyakusho = word('kuyakusho', 'くやくしょ', meaning='kantor kecamatan', english='ward office', emoji='🏛️')
juusho = word('juusho', 'じゅうしょ', meaning='alamat', english='address')
mazu = word('mazu', 'まず', meaning='pertama-tama', english='first of all', pos='adv')
kagu = word('kagu', 'かぐ', meaning='perabot', english='furniture', emoji='🛋️')
fuben = adj_na('fuben', 'ふべん', meaning='tidak praktis', english='inconvenient')

RAISHUU = S('来週からこうべにすむことになりました。', 'Mulai minggu depan, saya jadi tinggal di Kobe.',
            "Starting next week, I'm going to live in Kobe.", [NATTA])
SHIGOTO = S('しごとでこうべに行くことになりました。', 'Karena pekerjaan, saya jadi pergi ke Kobe.',
            'Because of work, I ended up going to Kobe.', [NATTA])
KEIYAKU_DOYOU = S('けいやくは土曜日にすることになりました。', 'Kontraknya jadi ditandatangani hari Sabtu.',
                  'The contract signing was set for Saturday.', [NATTA])
IYOIYO = S('いよいよあした、ひっこします。', 'Akhirnya besok saya pindahan.', "Tomorrow I'm finally moving.")
IYOIYO_KEIYAKU = S('いよいよけいやくです。', 'Akhirnya tiba hari kontrak.', 'The contract day is finally here.')
MAZU = S('まず、くやくしょに行きます。', 'Pertama, saya pergi ke kantor kecamatan.', 'First, I go to the ward office.')
JUUSHO = S('くやくしょで新しいじゅうしょを書きました。', 'Saya menulis alamat baru di kantor kecamatan.',
           'I wrote my new address at the ward office.')
JUUSHO_KAITE = S('ここにじゅうしょを書いてください。', 'Tolong tulis alamatnya di sini.', 'Please write your address here.',
                 [TE_KUDASAI])
MAZU_KUYAKUSHO = S('まず、くやくしょに行くことになりました。', 'Pertama, saya jadi harus ke kantor kecamatan.',
                   'First, I have to go to the ward office.', [NATTA])
KAGU = S('かぐがあまりないので、へやが広いです。', 'Perabotnya tidak banyak, jadi kamarnya luas.',
         "There's little furniture, so the room is roomy.")
FUBEN = S('えきから遠いので、少しふべんです。', 'Jauh dari stasiun, jadi agak tidak praktis.',
          "It's far from the station, so it's a bit inconvenient.")
KAGU_NAI = S('かぐがないので、ふべんです。', 'Tidak ada perabot, jadi tidak praktis.',
             "There's no furniture, so it's inconvenient.")
KAGU_KAU = S('かぐは来週買うことにしました。', 'Saya memutuskan membeli perabot minggu depan.',
             'I decided to buy furniture next week.', [SHITA])

CARD_NATTA = card('V(kamus)ことになりました',
                  'ことになりました artinya hal itu sudah ditentukan, biasanya oleh orang lain atau keadaan: しごとでこうべに行くことになりました. Kalau kamu sendiri yang memutuskan, pakai ことにしました.',
                  "ことになりました means it's been settled, usually by someone else or by circumstances: しごとでこうべに行くことになりました. If you decided it yourself, use ことにしました.",
                  [SHIGOTO, HIKKOSU])

lesson(
    lambda: sesi(new=[keiyaku, iyoiyo], card=CARD_NATTA,
                 sents=[RAISHUU, SHIGOTO, KEIYAKU_DOYOU, IYOIYO, IYOIYO_KEIYAKU, HIKKOSU]),
    lambda: sesi(new=[kuyakusho, juusho, mazu],
                 sents=[MAZU, JUUSHO, JUUSHO_KAITE, MAZU_KUYAKUSHO, KEIYAKU_DOYOU, RAISHUU, IYOIYO]),
    lambda: sesi(new=[kagu, fuben],
                 sents=[KAGU, FUBEN, KAGU_NAI, KAGU_KAU, YACHIN_YASUI, JUUSHO, IYOIYO_KEIYAKU, SHIGOTO]),
)


@exam_extra
def _r_juusho(s):
    reply(s, 'Petugas kantor kecamatan menyodorkan formulir. Ia bilang:',
          'The ward office clerk hands you a form. They say:', JUUSHO_KAITE, JUUSHO, [KAGU_KAU, IYOIYO])


# ---------- Pelajaran 3: mulai terbiasa ----------
kinjo = word('kinjo', 'きんじょ', meaning='sekitar rumah, tetangga', english='neighborhood', emoji='🏘️')
aisatsu = word('aisatsu', 'あいさつ', meaning='salam, sapaan', english='greeting')
nareru = verb('naremasu', 'なれる', 'なれる', 'ru', 'terbiasa', 'get used to')

KINJO = S('きんじょにスーパーがあるので、べんりです。', 'Ada supermarket di dekat rumah, jadi praktis.',
          "There's a supermarket nearby, so it's convenient.")
AISATSU = S('きんじょの人にあいさつに行くことにしました。', 'Saya memutuskan pergi memberi salam ke tetangga.',
            'I decided to go and say hello to the neighbors.', [SHITA])
NARETA_Q = S('新しい町にもうなれましたか。', 'Apakah kamu sudah terbiasa dengan kota baru?',
             'Have you gotten used to the new town yet?', [KA])
MADA_NARENAI = S('まだなれませんが、たのしいです。', 'Belum terbiasa, tapi menyenangkan.',
                 "I'm not used to it yet, but it's fun.")
HITORI_NARETA = S('ひとりぐらしにもなれました。', 'Saya juga sudah terbiasa hidup sendiri.',
                  "I've gotten used to living alone, too.")

lesson(
    lambda: sesi(new=[kinjo, aisatsu, nareru],
                 sents=[KINJO, AISATSU, NARETA_Q, MADA_NARENAI, HITORI_NARETA, RAKU_EKI]),
    lambda: sesi(sents=[HITORI_NARETA, KINJO, FUBEN, HITORI, AISATSU, KEIYAKU_DOYOU, MAZU, SAGASU]),
    lambda: sesi(sents=[NARETA_Q, MADA_NARENAI, KAGU_NAI, RAKU_Q, YACHIN_IKURA, MAZU_KUYAKUSHO, AISATSU, KAGU]),
)


@exam_extra
def _r_nareta(s):
    reply(s, 'Teman lamamu menelepon dan bertanya:', 'An old friend calls and asks:', NARETA_Q, MADA_NARENAI,
          [YACHIN_IKURA, KAGU_KAU])


# ---------- Pelajaran 4: salam ke tetangga ----------
tsumaranai = word('tsumaranaimonodesuga', 'つまらないものですが', meaning='ini cuma sedikit (saat memberi)',
                  english="it's just a small thing", pos='exp')

TONARI = S('となりのへやにすむことになりました。', 'Saya jadi tinggal di kamar sebelah.',
           "I'm going to be living in the room next door.", [NATTA])
YOROSHIKU = S('これからよろしくおねがいします。', 'Mohon bantuannya mulai sekarang.', 'I hope we get along from now on.')
TSUMARANAI = S('つまらないものですが、どうぞ。', 'Ini cuma sedikit, silakan.', "It's just a small thing, but please take it.")
KOCHIRAKOSO = S('こちらこそ、よろしくおねがいします。', 'Sama-sama, mohon bantuannya juga.', 'Likewise, I hope we get along.')
NANIKA = S('何かあったら、言ってくださいね。', 'Kalau ada apa-apa, bilang saja.', 'If anything comes up, just tell me.',
           [TE_KUDASAI])


def _r_yoroshiku(s):
    reply(s, 'Tetangga barumu, nenek Sato, membalas salammu:', 'Your new neighbor, Mrs. Sato, answers your greeting:',
          YOROSHIKU, KOCHIRAKOSO, [NANIKA, MADA_NARENAI])


@exam_extra
def _s_tsumaranai(s):
    scene(s, 'Kamu memberi kue kecil ke tetangga baru sambil memberi salam:',
          'You give a small box of sweets to your new neighbor as you say hello:', TSUMARANAI, [NANIKA, KAGU_NAI])


lesson(
    lambda: sesi(new=[tsumaranai],
                 sents=[TONARI, YOROSHIKU, TSUMARANAI, KOCHIRAKOSO, NANIKA, AISATSU],
                 extra=[_r_yoroshiku, _s_tsumaranai]),
    lambda: sesi(sents=[HIKKOSU, RAISHUU, KINJO, TSUMARANAI, NANIKA, HITORI_NARETA, FUBEN],
                 extra=[_s_hikkosu, _r_juusho]),
    lambda: sesi(sents=[TONARI, AISATSU, TSUMARANAI, YACHIN_YASUI, IYOIYO, KAGU, MADA_NARENAI],
                 extra=[_r_nareta, _r_yoroshiku]),
)
kanji_form('hikkoshimasu', '引っ越します')
kanji_form('sumimasu', '住みます')
kanji_form('heya', '部屋')
kanji_form('ie', '家')
kanji_form('kazoku', '家族')
kanji('住', 'tinggal', 'live (somewhere)', 'ジュウ', 'す(む)')
kanji('引', 'tarik', 'pull', 'イン', 'ひ(く)')
kanji('越', 'melewati', 'cross over', 'エツ', 'こ(す)、こ(える)')
kanji('部', 'bagian', 'part, section', 'ブ', '')
kanji('屋', 'atap; toko', 'roof; shop', 'オク', 'や')
kanji('家', 'rumah', 'house', 'カ、ケ', 'いえ、や、うち')
kanji('族', 'suku, kelompok keluarga', 'tribe, family', 'ゾク', '')
end_unit()

# =====================================================================================================
unit('k4-u2', 22, 'Aturan Rumah', 'House Rules',
     'Menjelaskan kebiasaan yang kamu jaga dan aturan di lingkungan',
     'Explain the habits you keep and the rules in your neighborhood', [
         ('Aku usahakan', 'I try to', 'pola'),
         ('Aturannya begitu', "That's the rule", 'pola'),
         ('Papan edaran', 'The neighborhood circular', 'pola'),
         ('Hari buang sampah', 'Trash day', 'cerita'),
     ])

YS = pattern('youni-shiteimasu', 'V(kamus/nai)ようにしています', 'berusaha V (jadi kebiasaan)', 'try to V (as a habit)',
             'よるはしずかにするようにしています')
YK = pattern('youni-shite-kudasai', 'V(kamus/nai)ようにしてください', 'tolong usahakan V', 'please make sure to V',
             'じかんをまもるようにしてください')
NATTEIRU = pattern('koto-ni-natteimasu', 'V(kamus/nai)ことになっています', 'aturannya V', 'the rule is to V',
                   'ごみはあさだすことになっています')

# ---------- Pelajaran 1: aku usahakan ----------
yoru = word('yoru', 'よる', meaning='malam', english='night')
oto = word('oto', 'おと', meaning='suara, bunyi', english='sound, noise')
mamoru = verb('mamorimasu', 'まもる', 'まもる', 'u', 'menjaga, mematuhi', 'keep, follow')
chuui = word('chuui', 'ちゅうい', meaning='perhatian, hati-hati', english='care, caution')
meiwaku = word('meiwaku', 'めいわく', meaning='gangguan', english='nuisance, trouble')
zettai = word('zettai', 'ぜったい', meaning='pasti, sama sekali', english='definitely, absolutely', pos='adv')

YORU_SHIZUKA = S('よるはしずかにするようにしています。', 'Malam hari saya berusaha tidak berisik.',
                 'At night I try to keep quiet.', [YS])
YORU_OTO = S('よるは大きいおとを出さないようにしてください。', 'Tolong usahakan tidak membuat suara keras di malam hari.',
             'Please try not to make loud noises at night.', [YK])
NIHONGO = S('毎日、日本語で話すようにしています。', 'Saya berusaha bicara bahasa Jepang setiap hari.',
            'I try to speak Japanese every day.', [YS])
HAYAKU_NERU = S('よるは早くねるようにしています。', 'Saya berusaha tidur lebih awal di malam hari.',
                'I try to go to bed early.', [YS])
WASURENAI = said('わすれないように、メモします。')
JIKAN = S('時間をまもるようにしてください。', 'Tolong usahakan tepat waktu.', 'Please make sure to be on time.', [YK])
OTO_CHUUI = S('よるはおとにちゅういしてください。', 'Malam hari tolong perhatikan suara.',
              'At night, please be careful about noise.', [TE_KUDASAI])
MEIWAKU = S('きんじょのめいわくにならないようにしています。', 'Saya berusaha tidak mengganggu tetangga.',
            'I try not to bother the neighbors.', [YS])
ZETTAI = S('ぜったいにわすれないでください。', 'Jangan sampai lupa, ya.', "Whatever you do, don't forget.")
ZETTAI_JIKAN = S('時間はぜったいにまもります。', 'Saya pasti tepat waktu.', "I'll definitely be on time.")

CARD_YS = card('V(kamus/nai)ようにしています・ようにしてください',
               'ようにしています artinya kamu berusaha supaya sesuatu jadi kebiasaan: 早くねるようにしています. Beda dengan ことにしています, yang aturannya sudah pasti. ようにしてください dipakai untuk minta orang lain berusaha. Ingat ように、〜 (supaya): わすれないように、メモします.',
               'ようにしています means you make an effort so something becomes a habit: 早くねるようにしています. Unlike ことにしています, which is a fixed rule. ようにしてください asks someone else to make that effort. Remember ように、〜 (so that): わすれないように、メモします.',
               [HAYAKU_NERU, YORU_OTO, WASURENAI])

lesson(
    lambda: sesi(new=[yoru, oto], card=CARD_YS,
                 sents=[YORU_SHIZUKA, YORU_OTO, NIHONGO, HAYAKU_NERU, MAIASA]),
    lambda: sesi(new=[mamoru, chuui, meiwaku],
                 sents=[JIKAN, OTO_CHUUI, MEIWAKU, YORU_SHIZUKA, YORU_OTO, NIHONGO]),
    lambda: sesi(new=[zettai],
                 sents=[ZETTAI, ZETTAI_JIKAN, MEIWAKU, HAYAKU_NERU, JIKAN, OTO_CHUUI, KINJO]),
)


@exam_extra
def _s_yoru(s):
    scene(s, 'Tetangga bertanya kenapa apartemenmu selalu sepi di malam hari. Kamu menjelaskan kebiasaanmu:',
          'A neighbor asks why your apartment is always quiet at night. You explain your habit:', YORU_SHIZUKA,
          [YORU_OTO, ZETTAI])


# ---------- Pelajaran 2: aturannya begitu ----------
gomi = word('gomi', 'ごみ', meaning='sampah', english='trash', emoji='🗑️')
moerugomi = word('moerugomi', 'もえるごみ', meaning='sampah bakar', english='burnable trash', emoji='🔥')
shigengomi = word('shigengomi', 'しげんごみ', meaning='sampah daur ulang', english='recyclables', emoji='♻️')
bin_ = word('bin', 'びん', meaning='botol kaca', english='glass bottle', emoji='🍾')
kan = word('kan', 'かん', meaning='kaleng', english='can', emoji='🥫')
suteru = verb('sutemasu', 'すてる', 'すてる', 'ru', 'membuang', 'throw away')
wakeru = verb('wakemasu', 'わける', 'わける', 'ru', 'memisahkan, memilah', 'separate, sort')
fukuro = word('fukuro', 'ふくろ', meaning='kantong', english='bag', emoji='🛍️')

GOMI_ASA = S('ごみは朝八時までに出すことになっています。', 'Aturannya, sampah dikeluarkan sebelum jam delapan pagi.',
             'The rule is to put the trash out by eight in the morning.', [NATTEIRU])
MOERU_YOUBI = S('もえるごみは月曜日と木曜日です。', 'Sampah bakar dibuang hari Senin dan Kamis.',
                'Burnable trash goes out on Mondays and Thursdays.')
MOERU_ITSU = S('もえるごみはいつですか。', 'Kapan jadwal sampah bakar?', 'When is burnable trash day?')
GOMI_YORU_Q = S('よる、ごみを出してもいいですか。', 'Apakah saya boleh mengeluarkan sampah malam hari?',
                'Can I put the trash out at night?', [KA])
IIE_ASA = S('いいえ、朝出すことになっています。', 'Tidak, aturannya dikeluarkan pagi hari.',
            'No, the rule is to put it out in the morning.', [NATTEIRU])
SHIGEN = S('しげんごみは水曜日です。', 'Sampah daur ulang dibuang hari Rabu.', 'Recyclables go out on Wednesdays.')
BIN = S('びんはしげんごみです。', 'Botol kaca adalah sampah daur ulang.', 'Glass bottles are recyclables.')
BIN_KAN = S('びんとかんは水曜日に出すことになっています。', 'Aturannya, botol kaca dan kaleng dikeluarkan hari Rabu.',
            'The rule is to put bottles and cans out on Wednesdays.', [NATTEIRU])
WAKETE = S('びんとかんはわけてください。', 'Tolong pisahkan botol kaca dan kaleng.', 'Please separate bottles and cans.',
           [TE_KUDASAI])
FUKURO = S('ごみはこのふくろに入れることになっています。', 'Aturannya, sampah dimasukkan ke kantong ini.',
           'The rule is to put trash in these bags.', [NATTEIRU])
SUTENAIDE = S('ここにごみをすてないでください。', 'Jangan buang sampah di sini.', "Please don't throw trash here.")
WAKETE_SUTERU = S('ごみはわけてすてるようにしています。', 'Saya berusaha memilah sampah sebelum membuang.',
                  'I try to sort my trash before throwing it out.', [YS])

CARD_NATTEIRU = card('V(kamus/nai)ことになっています',
                     'ことになっています artinya aturan yang sudah berlaku dari dulu, misalnya aturan lingkungan: ごみは朝出すことになっています. ことになりました dipakai untuk keputusan yang baru saja ditentukan.',
                     'ことになっています means a rule that is already in place, like a neighborhood rule: ごみは朝出すことになっています. ことになりました is for something that was just settled.',
                     [GOMI_ASA, RAISHUU])

lesson(
    lambda: sesi(new=[gomi, moerugomi], card=CARD_NATTEIRU,
                 sents=[GOMI_ASA, MOERU_YOUBI, MOERU_ITSU, GOMI_YORU_Q, IIE_ASA, RAISHUU]),
    lambda: sesi(new=[shigengomi, bin_, kan],
                 sents=[SHIGEN, BIN, BIN_KAN, GOMI_ASA, MOERU_YOUBI, IIE_ASA, ZETTAI]),
    lambda: sesi(new=[suteru, wakeru, fukuro],
                 sents=[WAKETE, FUKURO, SUTENAIDE, WAKETE_SUTERU, BIN_KAN, SHIGEN, MOERU_ITSU]),
)


@exam_extra
def _r_yoru_gomi(s):
    reply(s, 'Kamu bertanya ke nenek Sato. Ia menjawab:', 'You ask Mrs. Sato. She answers:', GOMI_YORU_Q, IIE_ASA,
          [BIN, JIKAN])


# ---------- Pelajaran 3: papan edaran ----------
ruuru = word('ruuru', 'ルール', meaning='aturan', english='rule')
kairanban = word('kairanban', 'かいらんばん', meaning='papan edaran warga', english='neighborhood circular', emoji='📋')

RUURU_MUZU = S('この町のごみのルールはむずかしいです。', 'Aturan sampah di kota ini sulit.',
               'The trash rules in this town are hard.')
RUURU_MAMORU = S('ルールをまもるようにしてください。', 'Tolong usahakan mematuhi aturan.', 'Please make sure to follow the rules.',
                 [YK])
KAIRAN_YOMU = S('かいらんばんを読むようにしています。', 'Saya berusaha membaca papan edaran warga.',
                'I try to read the neighborhood circular.', [YS])
KAIRAN_TONARI = S('かいらんばんは、読んだらとなりのいえに持って行くことになっています。',
                  'Aturannya, papan edaran dibawa ke rumah sebelah setelah dibaca.',
                  'The rule is to take the circular next door after you read it.', [NATTEIRU])

lesson(
    lambda: sesi(new=[ruuru, kairanban],
                 sents=[RUURU_MUZU, RUURU_MAMORU, KAIRAN_YOMU, KAIRAN_TONARI, FUKURO, MEIWAKU]),
    lambda: sesi(sents=[RUURU_MAMORU, WAKETE_SUTERU, SUTENAIDE, KAIRAN_YOMU, GOMI_ASA, OTO_CHUUI, BIN]),
    lambda: sesi(sents=[KAIRAN_TONARI, RUURU_MUZU, WAKETE, ZETTAI_JIKAN, YORU_SHIZUKA, MOERU_YOUBI, SHIGEN]),
)


@exam_extra
def _s_kairan(s):
    scene(s, 'Kamu baru selesai membaca papan edaran. Teman serumahmu bertanya harus diapakan:',
          'You just finished reading the circular. Your roommate asks what to do with it:', KAIRAN_TONARI,
          [RUURU_MUZU, WAKETE_SUTERU])


# ---------- Pelajaran 4: hari buang sampah ----------
lesson(
    lambda: sesi(sents=[MOERU_ITSU, MOERU_YOUBI, GOMI_YORU_Q, IIE_ASA, WAKETE, FUKURO, KAIRAN_YOMU],
                 extra=[_r_yoru_gomi, _s_kairan]),
    lambda: sesi(sents=[BIN_KAN, SUTENAIDE, YORU_OTO, RUURU_MAMORU, MEIWAKU, GOMI_ASA, HAYAKU_NERU],
                 extra=[_s_yoru, _r_yoru_gomi]),
    lambda: sesi(sents=[KAIRAN_TONARI, WAKETE_SUTERU, ZETTAI, OTO_CHUUI, SHIGEN, JIKAN, RUURU_MUZU],
                 extra=[_s_kairan, _s_yoru]),
)
kanji_form('juusho', '住所')
kanji_form('kinjo', '近所')
kanji_form('sutemasu', '捨てます')
kanji_form('yoru', '夜')
kanji_form('shizuka', '静か')
kanji_form('oto', '音')
kanji_form('mamorimasu', '守ります')
kanji_form('moerugomi', '燃えるごみ')
kanji_form('wakemasu', '分けます')
kanji('所', 'tempat', 'place', 'ショ', 'ところ')
kanji('捨', 'buang', 'throw away', 'シャ', 'す(てる)')
kanji('夜', 'malam', 'night', 'ヤ', 'よる、よ')
kanji('静', 'tenang', 'quiet', 'セイ、ジョウ', 'しず(か)')
kanji('音', 'bunyi', 'sound', 'オン、イン', 'おと、ね')
kanji('守', 'menjaga', 'protect, keep', 'シュ、ス', 'まも(る)')
kanji('燃', 'membakar', 'burn', 'ネン', 'も(える)')
end_unit()

# Papan lingkungan Kobe yang kanjinya sudah diajarkan di tahap ini.
sign('燃えるごみ', 'もえるごみ', 'sampah bakar', 'burnable trash', 'jalan')
sign('静かに', 'しずかに', 'harap tenang', 'please be quiet', 'jalan')

stage_exam(22)
