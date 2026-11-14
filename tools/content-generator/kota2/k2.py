# Kota 3 (Okayama), Tahap 2: Unit 3 (〜ながら, 〜し、〜し) dan Unit 4 (keadaan barang: てあります, ておきます,
# てしまいました).
from core import *
from t1 import KA, NO
from t2 import WO, MASHOU, MASENKA, JINI
from t3 import GA_SUKI, NA_DESU
from t5 import TE_IMASU, TE_STATE as TE_KEADAAN
from t6 import NAIDE, DAIJOUBU_YO
from k1 import NDESU, NDESUKA, NANDESU, NDESUGA

stage(10, 'Sambil dan Juga', 'While and Also',
      'Dua kegiatan sekaligus, beberapa alasan, dan keadaan barang.',
      'Two things at once, several reasons, and the state of things.', 'santai-okayama')

gloss('だし', 'だし', '(dan lagi, setelah kata benda)', '(and also, after a noun)')
gloss('それに', 'それに', 'selain itu', 'besides')
gloss('どの', 'どの', 'yang mana', 'which')

# =====================================================================================================
unit('k2-u3', 10, 'Sambil', 'While Doing',
     'Menyebut dua kegiatan sekaligus dan memberi beberapa alasan',
     'Say two things you do at once and give several reasons', [
         ('Sambil minum kopi', 'Over coffee', 'pola'),
         ('Murah, dekat pula', 'Cheap, and close too', 'pola'),
         ('Latihan sambil dan alasan', 'While and reasons practice', 'campur'),
         ('Memilih penginapan', 'Choosing an inn', 'cerita'),
     ])

NAGARA = pattern('nagara', 'V(pangkal)ながら', 'sambil V', 'while V-ing', 'おんがくをききながら')
SHI = pattern('shi-shi', '〜し、〜し', 'sudah ~, ~ pula (beberapa alasan)', 'and also (listing reasons)',
              'やすいし、ちかいし')
SORENI = pattern('soreni', 'それに', 'selain itu', 'besides', 'それに、しずかです')
KARA_F = pattern('kara-futsuu', '(biasa)から、〜', 'karena ~ (bentuk biasa)', 'because ~ (plain form)',
                 'つかれたから、かえる')
spare('ながら', NAGARA)
# Ubin cadangan ながら berdiri sendiri di bank kata, jadi perlu bacaan dan arti ketuk.
gloss('ながら', 'ながら', 'sambil', 'while', always=True)

VERBS['vocab:shimasu'].setdefault('stem', ('し', 'し'))

# ---------- Pelajaran 1: sambil minum kopi ----------
kafe = word('kafe', 'カフェ', meaning='kafe', english='cafe', emoji='☕')
aruku = verb('arukimasu', 'あるく', 'あるく', 'u', 'berjalan kaki', 'walk', '🚶')
radio = word('rajio', 'ラジオ', meaning='radio', english='radio', emoji='📻')

for _v, _base in (('vocab:kikimasu', 'stem'), ('vocab:mimasu', 'stem'), ('vocab:utaimasu', 'stem'),
                  ('vocab:nomimasu', 'stem'), ('vocab:shimasu', 'stem'), ('vocab:arukimasu', 'stem'),
                  ('vocab:tabemasu', 'stem')):
    compound(_v, _base, 'ながら', 'sambil {m}', 'while {m}ing')

NAGARA_ONGAKU = S('おんがくを聞きながら、べんきょうします。', 'Saya belajar sambil mendengarkan musik.',
                  'I study while listening to music.', [NAGARA, WO])
NAGARA_TEREBI = S('テレビを見ながら、ごはんを食べます。', 'Saya makan sambil menonton TV.', 'I eat while watching TV.',
                  [NAGARA, WO])
NAGARA_UTA = S('うたをうたいながら、あるきます。', 'Saya berjalan sambil bernyanyi.', 'I walk while singing.', [NAGARA])
NAGARA_Q = S('何をしながら、べんきょうしますか。', 'Kamu belajar sambil melakukan apa?',
             'What do you do while you study?', [NAGARA, KA])
NAGARA_RAJIO = S('ラジオを聞きながら、べんきょうします。', 'Saya belajar sambil mendengarkan radio.',
                 'I study while listening to the radio.', [NAGARA, WO])
NAGARA_KOOHII = S('コーヒーを飲みながら、話しましょう。', 'Ayo ngobrol sambil minum kopi.',
                  "Let's talk over coffee.", [NAGARA, MASHOU])
NAGARA_DAME = S('あるきながら、ケータイを見ないでください。', 'Tolong jangan melihat HP sambil berjalan.',
                "Please don't look at your phone while walking.", [NAGARA, NAIDE])
NAGARA_ARUBAITO = S('アルバイトをしながら、にほんごをべんきょうしています。',
                    'Saya belajar bahasa Jepang sambil kerja paruh waktu.',
                    "I'm studying Japanese while working part-time.", [NAGARA, TE_IMASU])
NAGARA_KAFE = S('カフェでおちゃを飲みながら、本を読みます。', 'Di kafe saya membaca buku sambil minum teh.',
                'At the cafe I read a book while drinking tea.', [NAGARA])
KAFE_IKOU = S('いっしょにカフェへ行きませんか。', 'Mau ke kafe bareng?', 'Want to go to a cafe together?', [MASENKA])

CARD_NAGARA = card('V(pangkal)ながら',
                   'ながら artinya sambil. Pasang di pangkal ます dari kegiatan sampingan: 聞きます → 聞きながら. Kegiatan utama ditaruh di akhir kalimat.',
                   'ながら means while. Attach it to the ます-stem of the side activity: 聞きます → 聞きながら. The main activity goes at the end.',
                   [NAGARA_ONGAKU, NAGARA_TEREBI])

lesson(
    lambda: sesi(new=[kafe, radio], card=CARD_NAGARA,
                 sents=[NAGARA_ONGAKU, NAGARA_TEREBI, NAGARA_RAJIO, NAGARA_Q, KAFE_IKOU]),
    lambda: sesi(new=[aruku],
                 sents=[NAGARA_UTA, NAGARA_KOOHII, NAGARA_DAME, NAGARA_KAFE, NAGARA_ONGAKU, NAGARA_Q]),
    lambda: sesi(sents=[NAGARA_ARUBAITO, NAGARA_KAFE, NAGARA_DAME, NAGARA_TEREBI, NAGARA_RAJIO, KAFE_IKOU,
                        NAGARA_UTA]),
)


@exam_extra
def _r_nagara(s):
    reply(s, 'Temanmu bertanya. Kamu biasa belajar sambil mendengarkan musik:',
          'Your friend asks. You usually study with music on:', NAGARA_Q, NAGARA_ONGAKU,
          [NAGARA_TEREBI, KAFE_IKOU])


@exam_extra
def _s_nagara_dame(s):
    scene(s, 'Adikmu berjalan sambil menatap HP. Kamu menegurnya.',
          'Your little sibling is walking while staring at their phone. You tell them off.', NAGARA_DAME,
          [NAGARA_UTA, NAGARA_KOOHII])


# ---------- Pelajaran 2: murah, dekat pula ----------
okayama = word('okayama', '岡山', 'おかやま', 'Okayama', 'Okayama', '🏯')
ryokan = word('ryokan', 'りょかん', meaning='penginapan Jepang', english='Japanese inn', emoji='🏨')
momo = word('momo', 'もも', meaning='buah persik', english='peach', emoji='🍑')
benri = adj_na('benri', 'べんり', meaning='praktis, mudah dijangkau', english='convenient')

for _a in ('vocab:yasui', 'vocab:chikai', 'vocab:oishii', 'vocab:hiroi', 'vocab:takai', 'vocab:tooi'):
    compound(_a, 'base', 'し', '{m}, lagi pula', '{m}, and also')

RYOKAN_SHI = S('このりょかんは安いし、駅から近いし、いいですね。', 'Penginapan ini murah, dekat dari stasiun pula. Bagus, ya.',
               "This inn is cheap and close to the station. It's nice.", [SHI])
OKAYAMA_SHI = S('岡山はしずかだし、きれいだし、好きです。', 'Saya suka Okayama, tenang dan indah pula.',
                'I like Okayama. It is quiet, and pretty too.', [SHI, GA_SUKI])
SORENI_MOMO = S('それに、ももがおいしいです。', 'Selain itu, persiknya enak.', 'Besides, the peaches are delicious.',
                [SORENI])
DOUSHITE_KAFE = S('どうしてこのカフェが好きなんですか。', 'Kenapa kamu suka kafe ini?', 'Why do you like this cafe?',
                  [NDESUKA])
KAFE_SHI = S('しずかだし、コーヒーもおいしいし、よく来ます。', 'Tenang, kopinya juga enak, jadi saya sering datang.',
             "It's quiet and the coffee is good too, so I come often.", [SHI])
RYOKAN_TAKAI = S('あのりょかんは高いし、駅から遠いし…。', 'Penginapan itu mahal, jauh dari stasiun pula...',
                 "That inn is expensive, and it's far from the station...", [SHI])
BENRI = S('駅に近いから、べんりです。', 'Praktis karena dekat stasiun.', "It's convenient because it's near the station.",
          [KARA_F])
TSUKARETA_KARA = S('つかれたから、もう帰る。', 'Aku capek, jadi mau pulang.', "I'm tired, so I'm heading home.", [KARA_F])
AME_KARA = S('雨がふっているから、タクシーで行きます。', 'Karena sedang hujan, saya naik taksi.',
             "It's raining, so I'll take a taxi.", [KARA_F, TE_IMASU])
HIMA_KARA = S('きょうはひまだから、カフェに行きませんか。', 'Hari ini aku senggang. Mau ke kafe?',
              "I'm free today. Want to go to a cafe?", [KARA_F, MASENKA])
MOMO_OISHII = S('岡山のももは大きくておいしいです。', 'Persik Okayama besar dan enak.', 'Okayama peaches are big and tasty.')

CARD_SHI = card('〜し、〜し・それに',
                'し dipakai untuk menyebut beberapa alasan sekaligus: 安いし、近いし. Setelah kata benda dan kata sifat -na pakai だし. それに menambah satu alasan lagi di kalimat berikutnya.',
                'し lists several reasons at once: 安いし、近いし. After nouns and na-adjectives use だし. それに adds one more reason in the next sentence.',
                [RYOKAN_SHI, SORENI_MOMO])
CARD_KARA_F = card('(biasa)から、〜',
                   'から juga bisa dipasang di bentuk biasa: つかれたから (karena capek). Dengan teman, kalimatnya boleh diakhiri bentuk biasa juga.',
                   'から also attaches to the plain form: つかれたから (because I\'m tired). With friends, the sentence can end in the plain form too.',
                   [TSUKARETA_KARA, AME_KARA])

lesson(
    lambda: sesi(new=[okayama, ryokan, momo], card=CARD_SHI,
                 sents=[RYOKAN_SHI, OKAYAMA_SHI, SORENI_MOMO, DOUSHITE_KAFE, KAFE_SHI]),
    lambda: sesi(new=[benri], card=CARD_KARA_F,
                 sents=[TSUKARETA_KARA, AME_KARA, HIMA_KARA, BENRI, RYOKAN_TAKAI, RYOKAN_SHI]),
    lambda: sesi(sents=[KAFE_SHI, BENRI, OKAYAMA_SHI, SORENI_MOMO, TSUKARETA_KARA, RYOKAN_TAKAI, DOUSHITE_KAFE]),
)


@exam_extra
def _r_kafe(s):
    reply(s, 'Temanmu heran kamu selalu ke kafe ini. Kafenya tenang dan kopinya enak:',
          'Your friend wonders why you always come to this cafe. It is quiet and the coffee is good:',
          DOUSHITE_KAFE, KAFE_SHI, [RYOKAN_TAKAI, BENRI])


@exam_extra
def _s_ame_kara(s):
    scene(s, 'Di luar hujan deras. Kamu menjelaskan kenapa naik taksi.',
          "It's pouring outside. You explain why you're taking a taxi.", AME_KARA, [TSUKARETA_KARA, HIMA_KARA])


# ---------- Pelajaran 3: latihan sambil dan alasan ----------
def _r_hima(s):
    reply(s, 'Temanmu mengajak ke kafe. Kamu mau:', 'Your friend suggests a cafe. You want to go:', HIMA_KARA,
          said('ええ、いいですね。'), [TSUKARETA_KARA, RYOKAN_TAKAI])


def _s_okayama(s):
    scene(s, 'Kamu menjelaskan kenapa suka Okayama: tenang dan indah.',
          'You explain why you like Okayama: it is quiet and pretty.', OKAYAMA_SHI, [RYOKAN_TAKAI, BENRI])


# ---------- Paket kata bergambar ----------
iyahon_w = word('iyahon', 'イヤホン', 'イヤホン', 'earphone', 'earphones', '🎧')
zasshi_w = word('zasshi', 'ざっし', 'ざっし', 'majalah', 'magazine', '📖')
IYAHON = S('イヤホンでおんがくを聞きながら、あるきます。', 'Saya jalan sambil mendengarkan musik lewat earphone.', 'I walk while listening to music on earphones.', [NAGARA])
ZASSHI = S('ざっしを読みながらコーヒーを飲みます。', 'Saya minum kopi sambil membaca majalah.', 'I drink coffee while reading a magazine.', [NAGARA])

lesson(
    lambda: sesi(new=[iyahon_w, zasshi_w], sents=[NAGARA_ONGAKU, NAGARA_TEREBI, NAGARA_UTA, NAGARA_KOOHII, NAGARA_DAME, NAGARA_KAFE,
                        NAGARA_RAJIO, NAGARA_Q, IYAHON, ZASSHI],
                 extra=[_r_nagara, _s_nagara_dame]),
    lambda: sesi(sents=[RYOKAN_SHI, OKAYAMA_SHI, SORENI_MOMO, KAFE_SHI, RYOKAN_TAKAI, DOUSHITE_KAFE, MOMO_OISHII],
                 extra=[_r_kafe, _s_okayama]),
    lambda: sesi(sents=[TSUKARETA_KARA, AME_KARA, HIMA_KARA, BENRI, NAGARA_ARUBAITO, KAFE_IKOU, NAGARA_Q],
                 extra=[_s_ame_kara, _r_hima]),
)


# ---------- Pelajaran 4: memilih penginapan ----------
DONO_RYOKAN = S('どのりょかんがいいですか。', 'Penginapan yang mana yang bagus?', 'Which inn is good?')
KOKO_NI_SHIYOU = S('じゃ、ここにしましょう。', 'Kalau begitu, yang ini saja.', "Okay, let's go with this one.", [MASHOU])
SOU_SHIMASHOU = S('いいですね。そうしましょう。', 'Boleh. Begitu saja.', "Sounds good. Let's do that.", [MASHOU])
HEYA_HIROI = S('へやも広いし、しずかだし、ここがいいです。', 'Kamarnya luas, tenang pula. Yang ini bagus.',
               "The rooms are big and quiet. This one's good.", [SHI])


def _r_dono(s):
    reply(s, 'Temanmu bertanya penginapan mana yang bagus. Menurutmu yang ini, karena murah dan dekat stasiun:',
          'Your friend asks which inn is good. You think this one, since it is cheap and near the station:',
          DONO_RYOKAN, RYOKAN_SHI, [RYOKAN_TAKAI, TSUKARETA_KARA])


def _r_koko(s):
    reply(s, 'Temanmu mengusulkan penginapan ini. Kamu setuju:', 'Your friend suggests this inn. You agree:',
          KOKO_NI_SHIYOU, SOU_SHIMASHOU, [RYOKAN_TAKAI, NAGARA_DAME])


def _s_heya(s):
    scene(s, 'Kamu melihat kamar penginapan yang luas dan tenang, lalu memutuskan.',
          'You see a big, quiet room at the inn and make up your mind.', HEYA_HIROI, [RYOKAN_TAKAI, BENRI])


lesson(
    lambda: sesi(sents=[DONO_RYOKAN, RYOKAN_SHI, RYOKAN_TAKAI, KOKO_NI_SHIYOU, SOU_SHIMASHOU, HEYA_HIROI, BENRI],
                 extra=[_r_dono, _r_koko, _s_heya]),
    lambda: sesi(sents=[NAGARA_KOOHII, KAFE_IKOU, HIMA_KARA, DOUSHITE_KAFE, KAFE_SHI, SORENI_MOMO, MOMO_OISHII, IYAHON, ZASSHI],
                 extra=[_r_kafe, _r_hima, _r_nagara]),
    lambda: sesi(sents=[OKAYAMA_SHI, MOMO_OISHII, AME_KARA, TSUKARETA_KARA, NAGARA_ARUBAITO, HEYA_HIROI,
                        DONO_RYOKAN, IYAHON, ZASSHI],
                 extra=[_s_okayama, _s_ame_kara, _s_nagara_dame]),
)
kanji('岡', 'bukit', 'hill', 'コウ', 'おか')
kanji_form('arukimasu', '歩きます')
kanji_form('ryokan', '旅館')
kanji('歩', 'berjalan', 'walk', 'ホ', 'ある(く)、あゆ(む)')
kanji('旅', 'perjalanan', 'trip', 'リョ', 'たび')
kanji('館', 'gedung', 'building, hall', 'カン', '')
end_unit()

# =====================================================================================================
unit('k2-u4', 10, 'Keadaan Barang', 'How Things Are',
     'Menjelaskan keadaan benda, persiapan, dan hal yang terlanjur terjadi',
     'Describe how things are, what you have prepared, and what went wrong', [
         ('Pintunya terbuka', 'The door is open', 'pola'),
         ('Sudah disiapkan', 'All set', 'pola'),
         ('Waduh, ketinggalan', 'Oops, I forgot it', 'pola'),
         ('Siap-siap jalan', 'Getting ready to go', 'cerita'),
     ])

TEARU = pattern('te-arimasu', 'Vてあります', 'sudah di-V (oleh seseorang)', 'has been V-ed (by someone)',
                'まどがあけてあります')
TEOKU = pattern('te-okimasu', 'Vておきます', 'V dulu (sebagai persiapan)', 'V in advance',
                'きっぷをかっておきます')
TESHIMAU = pattern('te-shimaimashita', 'Vてしまいました', 'terlanjur V, sampai habis', 'ended up V-ing, V-ed completely',
                   'さいふをわすれてしまいました')

# ---------- Pelajaran 1: pintunya terbuka ----------
doa = word('doa', 'ドア', meaning='pintu', english='door', emoji='🚪')
aku = verb('akimasu', 'あく', 'あく', 'u', 'terbuka', 'open (by itself)')
shimaru = verb('shimarimasu', 'しまる', 'しまる', 'u', 'tertutup', 'close (by itself)')
kowareru = verb('kowaremasu', 'こわれる', 'こわれる', 'ru', 'rusak', 'break (by itself)')
kesu = verb('keshimasu', 'けす', 'けす', 'u', 'mematikan, menghapus', 'turn off, erase')
denki = word('denki', 'でんき', meaning='lampu, listrik', english='lights, electricity', emoji='💡')

DOA_AITE = S('ドアがあいています。', 'Pintunya terbuka.', 'The door is open.', [TE_KEADAAN])
DOA_SHIMATTE = S('ドアがしまっています。', 'Pintunya tertutup.', 'The door is closed.', [TE_KEADAAN])
MADO_AITE_Q = S('まどがあいていますか。', 'Apakah jendelanya terbuka?', 'Is the window open?', [TE_KEADAAN, KA])
IIE_SHIMATTE = S('いいえ、しまっています。', 'Tidak, tertutup.', "No, it's closed.", [TE_KEADAAN])
KOWARETE = S('このいすはこわれています。', 'Kursi ini rusak.', 'This chair is broken.', [TE_KEADAAN])
KAMERA_KOWARETA = S('カメラがこわれたんです。', 'Kameranya rusak, nih.', 'My camera broke.', [NDESU])
MISE_SHIMATTE = S('みせはもうしまっていますよ。', 'Tokonya sudah tutup, lho.', 'The shop is already closed.',
                  [TE_KEADAAN])
MADO_AKETE_ARU = S('まどがあけてあります。', 'Jendelanya sudah dibuka.', 'The window has been opened.', [TEARU])
NAMAE_KAITE_ARU = S('ここになまえが書いてあります。', 'Di sini sudah tertulis nama.', 'A name is written here.',
                    [TEARU])
KAGI_OITE_ARU = S('かぎはつくえの上においてあります。', 'Kuncinya sudah ditaruh di atas meja.',
                  'The key has been left on the desk.', [TEARU])
DENKI_KESHITE = S('でんきがけしてあります。', 'Lampunya sudah dimatikan.', 'The lights have been turned off.', [TEARU])

CARD_TE_KEADAAN2 = card('Vています (keadaan)',
                        'Kata kerja seperti あく, しまる, こわれる + ています menunjukkan keadaan yang masih berlaku: ドアがあいています artinya pintunya (dalam keadaan) terbuka.',
                        'Verbs like あく, しまる, こわれる + ています describe a state that still holds: ドアがあいています means the door is (now) open.',
                        [DOA_AITE, KOWARETE])
CARD_TEARU = card('Vてあります',
                  'てあります memakai kata kerja yang dilakukan orang (あける, 書く, おく) dan bendanya ditandai が: まどがあけてあります artinya jendelanya sudah dibuka seseorang, biasanya dengan sengaja.',
                  'てあります uses verbs people do (あける, 書く, おく), with the thing marked by が: まどがあけてあります means someone has opened the window, usually on purpose.',
                  [MADO_AKETE_ARU, NAMAE_KAITE_ARU])

lesson(
    lambda: sesi(new=[doa, aku, shimaru], card=CARD_TE_KEADAAN2,
                 sents=[DOA_AITE, DOA_SHIMATTE, MADO_AITE_Q, IIE_SHIMATTE, MISE_SHIMATTE]),
    lambda: sesi(new=[kowareru],
                 sents=[KOWARETE, KAMERA_KOWARETA, DOA_AITE, MISE_SHIMATTE, MADO_AITE_Q, IIE_SHIMATTE]),
    lambda: sesi(new=[denki, kesu], card=CARD_TEARU,
                 sents=[MADO_AKETE_ARU, NAMAE_KAITE_ARU, KAGI_OITE_ARU, DENKI_KESHITE, DOA_SHIMATTE]),
)


@exam_extra
def _r_mado(s):
    reply(s, 'Temanmu kedinginan dan bertanya soal jendela. Jendelanya tertutup kok:',
          "Your friend feels cold and asks about the window. It's closed:", MADO_AITE_Q, IIE_SHIMATTE,
          [DOA_AITE, KOWARETE])


@exam_extra
def _s_mise(s):
    scene(s, 'Temanmu mau belanja, tapi tokonya sudah tutup.', 'Your friend wants to shop, but the store has closed.',
          MISE_SHIMATTE, [DOA_AITE, KAMERA_KOWARETA])


# ---------- Pelajaran 2: sudah disiapkan ----------
yoyaku = verb('yoyakushimasu', 'よやくする', 'よやくする', 'suru', 'memesan (tempat)', 'make a reservation', '📅')
shiraberu = verb('shirabemasu', 'しらべる', 'しらべる', 'ru', 'mencari tahu, memeriksa', 'look up, check', '🔎')

for _v in ('vocab:kaimasu', 'vocab:yoyakushimasu', 'vocab:shirabemasu', 'vocab:shimasu', 'vocab:iremasu',
           'vocab:yomimasu', 'vocab:akemasu'):
    compound(_v, 'te', 'おきます', '{m} dulu (persiapan)', '{m} in advance')

KIPPU_KATTE_OKU = S('きっぷを買っておきます。', 'Saya beli tiketnya dulu.', "I'll buy the tickets in advance.", [TEOKU])
RYOKAN_YOYAKU = S('りょかんをよやくしておきます。', 'Saya pesan penginapannya dulu.', "I'll book the inn ahead of time.",
                  [TEOKU])
MICHI_SHIRABETE = S('道をしらべておきます。', 'Saya cari tahu jalannya dulu.', "I'll look up the way beforehand.",
                    [TEOKU])
JUNBI_SHITE = S('じゅんびをしておきます。', 'Saya siap-siap dulu.', "I'll get things ready.", [TEOKU])
MIZU_IRETE = S('れいぞうこにみずを入れておきます。', 'Saya taruh air di kulkas dulu.', "I'll put some water in the fridge.",
               [TEOKU])
MADO_AKETE_OKU = S('まどをあけておきましょうか。', 'Bagaimana kalau jendelanya saya buka dulu?',
                   'Shall I open the window for now?')
YOYAKU_Q = S('もうよやくしましたか。', 'Sudah pesan?', 'Have you booked yet?')
HAI_YOYAKU = S('はい、きのうよやくしておきました。', 'Sudah, kemarin saya pesan duluan.', 'Yes, I booked it yesterday.',
               [TEOKU])
compound('vocab:yoyakushimasu', 'te', 'おきました', 'sudah {m} lebih dulu', '{m} in advance (past)')
compound('vocab:akemasu', 'te', 'おきましょうか', 'bagaimana kalau {m} dulu?', 'shall I {m} for now?')

CARD_TEOKU = card('Vておきます',
                  'ておきます artinya melakukan sesuatu lebih dulu sebagai persiapan: きっぷを買っておきます (beli tiketnya duluan). Bisa juga berarti membiarkan dalam keadaan itu.',
                  'ておきます means doing something ahead of time to get ready: きっぷを買っておきます (buy the tickets in advance). It can also mean leaving something as it is.',
                  [KIPPU_KATTE_OKU, RYOKAN_YOYAKU])

lesson(
    lambda: sesi(new=[yoyaku, shiraberu], card=CARD_TEOKU,
                 sents=[KIPPU_KATTE_OKU, RYOKAN_YOYAKU, MICHI_SHIRABETE, JUNBI_SHITE, YOYAKU_Q]),
    lambda: sesi(sents=[HAI_YOYAKU, MIZU_IRETE, MADO_AKETE_OKU, KIPPU_KATTE_OKU, MICHI_SHIRABETE, YOYAKU_Q]),
    lambda: sesi(sents=[JUNBI_SHITE, RYOKAN_YOYAKU, HAI_YOYAKU, MIZU_IRETE, MADO_AKETE_ARU, KAGI_OITE_ARU,
                        NAMAE_KAITE_ARU]),
)


@exam_extra
def _r_yoyaku(s):
    reply(s, 'Temanmu bertanya soal penginapan. Kamu sudah memesannya kemarin:',
          'Your friend asks about the inn. You booked it yesterday:', YOYAKU_Q, HAI_YOYAKU,
          [MICHI_SHIRABETE, KIPPU_KATTE_OKU])


# ---------- Pelajaran 3: waduh, ketinggalan ----------
kowasu = verb('kowashimasu', 'こわす', 'こわす', 'u', 'merusak', 'break (something)')

for _v in ('vocab:wasuremasu', 'vocab:nakushimasu', 'vocab:kowashimasu', 'vocab:tabemasu', 'vocab:nomimasu'):
    compound(_v, 'te', 'しまいました', 'terlanjur {m}', 'ended up {m}ing')

WASURETE_SHIMAU = S('さいふをわすれてしまいました。', 'Waduh, dompet saya ketinggalan.', 'Oh no, I forgot my wallet.',
                    [TESHIMAU])
NAKUSHITE_SHIMAU = S('かぎをなくしてしまいました。', 'Kunci saya hilang.', "I've lost my key.", [TESHIMAU])
KOWASHITE_SHIMAU = S('カメラをこわしてしまいました。', 'Saya merusak kameranya.', 'I broke the camera.', [TESHIMAU])
ZENBU_TABETE = S('ケーキをぜんぶ食べてしまいました。', 'Kuenya saya habiskan semua.', 'I ate the whole cake.', [TESHIMAU])
JUUSU_NONDE = S('ジュースをぜんぶ飲んでしまいました。', 'Jusnya saya habiskan.', 'I drank all the juice.', [TESHIMAU])
DOUSHITA_Q2 = S('どうしたんですか。', 'Ada apa?', "What's wrong?")
GOMEN = S('ごめんなさい。', 'Maaf.', "I'm sorry.")

CARD_TESHIMAU = card('Vてしまいました',
                     'てしまいました dipakai untuk hal yang terlanjur terjadi dan disesali (わすれてしまいました), atau untuk sesuatu yang selesai sampai habis (ぜんぶ食べてしまいました).',
                     'てしまいました is for something that happened and you regret (わすれてしまいました), or something done completely (ぜんぶ食べてしまいました).',
                     [WASURETE_SHIMAU, ZENBU_TABETE])

# ---------- Paket kata bergambar ----------
denchi_w = word('denchi', 'でんち', 'でんち', 'baterai', 'battery', '🔋')
hasami_w = word('hasami', 'はさみ', 'はさみ', 'gunting', 'scissors', '✂️')
DENCHI = S('でんちを買っておきます。', 'Saya beli baterai dulu.', "I'll buy batteries in advance.", [TEOKU])
HASAMI = S('はさみをなくしてしまいました。', 'Guntingku terlanjur hilang.', 'I ended up losing my scissors.', [TESHIMAU])

lesson(
    lambda: sesi(new=[kowasu, denchi_w, hasami_w], card=CARD_TESHIMAU,
                 sents=[WASURETE_SHIMAU, NAKUSHITE_SHIMAU, KOWASHITE_SHIMAU, DOUSHITA_Q2, GOMEN, DENCHI, HASAMI]),
    lambda: sesi(sents=[ZENBU_TABETE, JUUSU_NONDE, DAIJOUBU_YO, WASURETE_SHIMAU, KAMERA_KOWARETA, GOMEN]),
    lambda: sesi(sents=[NAKUSHITE_SHIMAU, KOWASHITE_SHIMAU, ZENBU_TABETE, DOUSHITA_Q2, KOWARETE, DOA_SHIMATTE,
                        DAIJOUBU_YO]),
)


@exam_extra
def _r_wasureta(s):
    reply(s, 'Di kasir, temanmu melihatmu panik. Dompetmu ketinggalan:',
          'At the register, your friend sees you panicking. You forgot your wallet:', DOUSHITA_Q2, WASURETE_SHIMAU,
          [ZENBU_TABETE, KIPPU_KATTE_OKU])


@exam_extra
def _r_gomen(s):
    reply(s, 'Kamu merusak kamera temanmu dan minta maaf. Temanmu menjawab:',
          "You broke your friend's camera and apologized. Your friend answers:", KOWASHITE_SHIMAU, DAIJOUBU_YO,
          [WASURETE_SHIMAU, DOA_AITE])


# ---------- Pelajaran 4: siap-siap jalan ----------
JUNBI_DEKITA = S('じゅんびはもうできましたか。', 'Persiapannya sudah beres?', 'Are you all set?')
MOU_DEKITA = S('はい、もうできました。', 'Ya, sudah beres.', "Yes, I'm all set.")
NIMOTSU_IRETE = S('にもつはかばんに入れてあります。', 'Barang-barangnya sudah dimasukkan ke tas.',
                  'The luggage is already packed in the bag.', [TEARU])


def _r_junbi(s):
    reply(s, 'Besok kalian berangkat. Temanmu bertanya. Kamu sudah siap:',
          "You leave tomorrow. Your friend asks. You're ready:", JUNBI_DEKITA, MOU_DEKITA,
          [WASURETE_SHIMAU, DOA_AITE])


def _s_nimotsu(s):
    scene(s, 'Temanmu menanyakan barang bawaan. Semuanya sudah ada di dalam tas.',
          'Your friend asks about the luggage. Everything is already in the bag.', NIMOTSU_IRETE,
          [KAGI_OITE_ARU, MIZU_IRETE])


def _s_kippu(s):
    scene(s, 'Supaya besok tidak antre, kamu bilang akan beli tiket hari ini.',
          "So you don't have to queue tomorrow, you say you'll buy the tickets today.", KIPPU_KATTE_OKU,
          [HAI_YOYAKU, ZENBU_TABETE])


lesson(
    lambda: sesi(sents=[JUNBI_DEKITA, MOU_DEKITA, NIMOTSU_IRETE, KIPPU_KATTE_OKU, RYOKAN_YOYAKU, MICHI_SHIRABETE],
                 extra=[_r_junbi, _s_nimotsu, _s_kippu]),
    lambda: sesi(sents=[DOA_AITE, DOA_SHIMATTE, DENKI_KESHITE, KAGI_OITE_ARU, MADO_AKETE_ARU, MISE_SHIMATTE, DENCHI, HASAMI],
                 extra=[_r_mado, _s_mise, _r_yoyaku]),
    lambda: sesi(sents=[WASURETE_SHIMAU, NAKUSHITE_SHIMAU, DOUSHITA_Q2, DAIJOUBU_YO, GOMEN, JUNBI_DEKITA, DENCHI, HASAMI],
                 extra=[_r_wasureta, _r_gomen]),
)
kanji_form('akimasu', '開きます')
kanji_form('shimarimasu', '閉まります')
kanji_form('shirabemasu', '調べます')
kanji_form('denki', '電気')
kanji('開', 'membuka', 'open', 'カイ', 'ひら(く)、あ(く)')
kanji('閉', 'menutup', 'close', 'ヘイ', 'し(まる)、と(じる)')
kanji('調', 'memeriksa', 'investigate', 'チョウ', 'しら(べる)')
end_unit()

stage_exam(10)
