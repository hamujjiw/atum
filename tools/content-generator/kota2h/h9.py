# Kota 2 (Hiroshima) baru, Tahap 21 "Teman di Hiroshima": Unit h-u17 (ngobrol santai, pengalaman, perubahan) dan
# h-u18 (pendapat, kabar, janji dengan syarat). Bentuk biasa, pernah, とき, たら, dan ても di sini dipakai Okayama
# dan Kobe (docs/Pemetaan_Hiroshima_atum.md bagian 6), jadi namanya diteruskan lewat mnn1/t6.py sampai t8.py.
from core import *
from h8 import *  # noqa: F401,F403

stage(21, 'Teman di Hiroshima', 'Friends in Hiroshima',
      'Ngobrol santai tentang pengalaman dan perubahan, menyampaikan pendapat dan kabar, lalu membuat janji.',
      'Chat casually about experiences and changes, share opinions and news, then make plans.', 'sahabat-hiroshima')

name('おかやま', 'おかやま', 'Okayama', 'Okayama', 'Okayama')
gloss('だ', 'だ', 'adalah (santai)', 'is (casual)')
gloss('じゃない', 'じゃない', 'bukan (santai)', "isn't (casual)", romaji='ja nai')
gloss('うん', 'うん', 'iya (santai)', 'yeah')
gloss('ううん', 'ううん', 'nggak (santai)', 'nah')
gloss('だった', 'だった', 'adalah (lampau, santai)', 'was (casual)')
gloss('一度', 'いちど', 'satu kali', 'once')
gloss('と', 'と', 'dan, dengan; (kutipan)', 'and, with; (quote)')
gloss('でしょう', 'でしょう', '..., kan? (memastikan)', '..., right? (checking)')
gloss('人', 'ひと', 'orang', 'person')
gloss('だったら', 'だったら', 'kalau (benda, kata sifat -na)', 'if it is')
gloss('でも', 'でも', 'walaupun; tapi', 'even if; but')

gloss('おとうとさん', 'おとうとさん', 'adik laki-laki (orang lain)', "(someone's) younger brother")
gloss('あげる', 'あげる', '(untukmu)', '(for you)')
gloss('いいよ', 'いいよ', 'boleh', 'sure')
gloss('ほんとうに', 'ほんとうに', 'benar-benar', 'really')
gloss('会えなくて', 'あえなくて', 'tidak bisa bertemu (dan)', "can't see (and)")
gloss('いろいろ', 'いろいろ', 'macam-macam, banyak hal', 'lots of things')
gloss('また', 'また', 'lagi', 'again')

# =====================================================================================================
unit('h-u17', 21, 'Ngobrol Santai', 'Casual Chat',
     'Ngobrol santai dengan teman tentang pengalaman dan perubahan',
     'Chat casually with friends about experiences and changes', [
         ('Bercerita pengalaman', "Say what you've done before", 'pola'),
         ('Bicara santai', 'Talk casually', 'pola'),
         ('Bercerita perubahan', 'Talk about changes', 'pola'),
         ('Praktik: ngobrol di yatai', 'Practice: chatting at a food stall', 'cerita'),
     ])

TAKOTO = pattern('ta-koto-ga-arimasu', 'Vたことがあります', 'pernah V', 'have V-ed before', 'すもうをみたことがあります')
FUTSUU = pattern('futsuu', 'bentuk biasa', 'bentuk biasa untuk bicara santai', 'plain form for casual talk', 'あした、ひま？')
NARU = pattern('ni-narimasu', '〜くなります・〜になります', 'menjadi ~', 'become ~', 'さむくなりました')
TE_STATE = pattern('te-imasu-keadaan', 'Vています (keadaan)', 'keadaan yang berlangsung', 'an ongoing state',
                   'とうきょうにすんでいます')
MOD = pattern('meishi-shuushoku', 'V(biasa) + N', 'N yang V', 'N that V', 'わたしがとったしゃしん')
spare('こと', TAKOTO)

# ---------- Paw 1: pengalaman ----------
kimono = word('kimono', 'きもの', meaning='kimono', english='kimono', emoji='👘')
kiru_w = verb('kimasu-wear', '着る', 'きる', 'ru', 'memakai (baju)', 'wear (clothes)')
kabuki = word('kabuki', 'かぶき', meaning='kabuki', english='kabuki', emoji='🎭')

KIMONO_KIRU = S('おまつりできものを着ます。', 'Saya memakai kimono di festival.', "I'll wear a kimono at the festival.")
KIMONO_KITAI = S('きものを着たいです。', 'Saya ingin memakai kimono.', 'I want to wear a kimono.', [TAI])
KABUKI_MITAI = S('かぶきが見たいです。', 'Saya ingin menonton kabuki.', 'I want to see kabuki.', [TAI])
KABUKI_Q = S('かぶきを見ましたか。', 'Kamu sudah menonton kabuki?', 'Did you see the kabuki?')
KIMONO_KIREI = S('そのきものはきれいですね。', 'Kimono itu indah, ya.', "That kimono is beautiful.", [KONO, NE])
KIMONO_KITE = S('きものを着てください。', 'Silakan pakai kimononya.', 'Please put on the kimono.', [TE_KUDASAI])
KABUKI_TAKAI = S('かぶきはたかいです。', 'Nonton kabuki mahal.', 'Kabuki is expensive.')

fujisan = word('fujisan', 'ふじさん', meaning='Gunung Fuji', english='Mount Fuji', emoji='🗻')
sugoi = adj_i('sugoi', 'すごい')

FUJISAN_NOBOTTA = S('ふじさんにのぼったことがあります。', 'Saya pernah mendaki Gunung Fuji.', "I've climbed Mount Fuji.", [TAKOTO])
KABUKI_MITA = S('かぶきを見たことがありますか。', 'Kamu pernah menonton kabuki?', 'Have you ever seen kabuki?', [TAKOTO])
KIMONO_KITA = S('きものを着たことがあります。', 'Saya pernah memakai kimono.', "I've worn a kimono before.", [TAKOTO])
SUSHI_TABETA = S('すしを食べたことがありますか。', 'Kamu pernah makan sushi?', 'Have you ever eaten sushi?', [TAKOTO])
IIE_MADA = S('いいえ、まだありません。', 'Belum, belum pernah.', "No, not yet.", [TAKOTO],
             context=('Jawaban untuk "Kamu pernah menonton kabuki?"', 'Answer to "Have you ever seen kabuki?"'))
SUGOI_NE = S('すごいですね。', 'Keren, ya.', "That's amazing.", [NE])
FUJISAN_SUGOI = S('ふじさんは大きくて、すごかったです。', 'Gunung Fuji besar dan keren.', 'Mount Fuji was huge and amazing.',
                  [KUTE])
MIYAJIMA_ITTA = S('みやじまへ行ったことがあります。', 'Saya pernah ke Miyajima.', "I've been to Miyajima.", [TAKOTO])

CARD_TAKOTO = card('Vたことがあります',
                   'Pernah: bentuk た + ことがあります. 行く → 行った → 行ったことがあります. Bentuk た dibuat seperti '
                   'bentuk て, hanya て menjadi た: 行って → 行った.',
                   'Have done before: た form + ことがあります. 行く → 行った → 行ったことがあります. The た form is made '
                   'like the て form, with て changed to た: 行って → 行った.',
                   [FUJISAN_NOBOTTA, MIYAJIMA_ITTA])

T_EVER_KABUKI = R('Pak Tanaka bertanya. Kamu belum pernah menonton kabuki:', "Mr. Tanaka asks. You've never seen kabuki:",
                  KABUKI_MITA, IIE_MADA, [KIMONO_KITA, KABUKI_MITAI])
T_FUJI = SC('Temanmu bertanya soal gunung di Jepang. Kamu bercerita bahwa kamu pernah mendaki Gunung Fuji ...',
            'Your friend asks about mountains in Japan. You say you have climbed Mount Fuji ...',
            FUJISAN_NOBOTTA, [FUJISAN_SUGOI, MIYAJIMA_ITTA])
T_AMAZING = R('Temanmu bercerita bahwa dia pernah memakai kimono di Kyoto. Kamu menanggapi:',
              'Your friend says they have worn a kimono in Kyoto. You respond:',
              KIMONO_KITA, SUGOI_NE, [KIMONO_KITAI, IIE_MADA])

lesson(
    lambda: sesi(new=[kimono, kiru_w, kabuki],
                 sents=[KIMONO_KIRU, KIMONO_KITAI, KABUKI_MITAI, KABUKI_Q, KIMONO_KIREI, KIMONO_KITE, KABUKI_TAKAI]),
    lambda: sesi(new=[fujisan, sugoi], card=CARD_TAKOTO,
                 sents=[FUJISAN_NOBOTTA, KABUKI_MITA, KIMONO_KITA, SUSHI_TABETA, IIE_MADA, SUGOI_NE, FUJISAN_SUGOI,
                        MIYAJIMA_ITTA],
                 tasks=[T_EVER_KABUKI, T_FUJI, T_AMAZING]),
)

# ---------- Paw 2: santai ----------
kawaii = adj_i('kawaii', 'かわいい')
nuigurumi = word('nuigurumi', 'ぬいぐるみ', meaning='boneka', english='stuffed toy', emoji='🧸')
otouto = word('otouto', 'おとうと')

NUIGURUMI_KAWAII = S('このぬいぐるみはかわいいですね。', 'Boneka ini imut, ya.', "This stuffed toy is cute.", [KONO, NE])
OTOUTO_IRU = S('おとうとが一人います。', 'Saya punya satu adik laki-laki.', 'I have one younger brother.', [NINZU])
OTOUTO_KAWAII = S('おとうとはかわいいです。', 'Adik laki-laki saya imut.', 'My little brother is cute.')
NUIGURUMI_KAU = S('おとうとにぬいぐるみを買いました。', 'Saya membelikan boneka untuk adik laki-laki saya.',
                  'I bought a stuffed toy for my little brother.')
NEKO_KAWAII = S('ねこはかわいいですね。', 'Kucing imut, ya.', "Cats are cute, aren't they.", [NE])
NUIGURUMI_HOSHII = S('かわいいぬいぐるみがほしいです。', 'Saya ingin boneka yang imut.', 'I want a cute stuffed toy.', [HOSHII, I_NOUN])
OTOUTO_NANSAI = S('おとうとさんはがくせいですか。', 'Apakah adik laki-lakimu pelajar?', 'Is your little brother a student?')

imouto = word('imouto', 'いもうと')
yatai = word('yatai', 'やたい', meaning='warung tenda', english='food stall', emoji='🏮')

ASHITA_HIMA = S('あした、ひま？', 'Besok senggang?', 'Free tomorrow?', [FUTSUU])
UN_HIMA = S('うん、ひま。', 'Iya, senggang.', 'Yeah, I am.', [FUTSUU])
YATAI_IKU = S('やたいへ行かない？', 'Mau ke warung tenda?', 'Wanna go to a food stall?', [FUTSUU])
UN_IKU = S('うん、行く。', 'Iya, ayo.', "Yeah, let's go.", [FUTSUU])
IMOUTO_KURU = S('いもうとも来る？', 'Adik perempuanmu ikut juga?', 'Is your little sister coming too?', [FUTSUU])
UUN_KONAI = S('ううん、来ない。', 'Nggak, nggak ikut.', "Nah, she's not coming.", [FUTSUU])
YATAI_OISHII = S('このやたい、おいしいね。', 'Warung tenda ini enak, ya.', 'This food stall is good, huh.', [FUTSUU, KONO, NE])
KINOU_NANI_SHITA = S('きのう、何した？', 'Kemarin ngapain?', "What'd you do yesterday?", [FUTSUU])
EIGA_MITA = S('えいが見た。おもしろかったよ。', 'Nonton film. Seru, lho.', 'Watched a movie. It was fun.', [FUTSUU, YO])

CARD_FUTSUU = card('bentuk biasa',
                   'Dengan teman dekat, orang Jepang memakai bentuk biasa: 行きます → 行く, 行きません → 行かない, '
                   'ひまです → ひま. Pertanyaan cukup dengan nada naik: ひま？',
                   'With close friends, people use the plain form: 行きます → 行く, 行きません → 行かない, ひまです → '
                   'ひま. A question just goes up at the end: ひま？',
                   [ASHITA_HIMA, YATAI_IKU])

T_CUTE = SC('Kamu dan Mbak Rina melihat boneka kucing di toko. Kamu bilang ...',
            'You and Rina see a cat stuffed toy in a shop. You say ...',
            NUIGURUMI_KAWAII, [NUIGURUMI_HOSHII, NEKO_KAWAII])
T_BROTHER = R('Pak Tanaka bertanya soal keluargamu. Kamu punya satu adik laki-laki:',
              'Mr. Tanaka asks about your family. You have one younger brother:',
              S('おとうとはいますか。', 'Apakah kamu punya adik laki-laki?', 'Do you have a younger brother?'),
              OTOUTO_IRU, [OTOUTO_KAWAII, NUIGURUMI_KAU])
T_CASUAL_YES = R('Teman dekatmu mengajak dengan bahasa santai. Kamu mau ikut:', 'Your close friend invites you casually. You want to go:',
                 YATAI_IKU, UN_IKU, [EE_IIDESUNE, UUN_KONAI])

lesson(
    lambda: sesi(new=[kawaii, nuigurumi, otouto],
                 sents=[NUIGURUMI_KAWAII, OTOUTO_IRU, OTOUTO_KAWAII, NUIGURUMI_KAU, NEKO_KAWAII, NUIGURUMI_HOSHII,
                        OTOUTO_NANSAI]),
    lambda: sesi(new=[imouto, yatai], card=CARD_FUTSUU,
                 sents=[ASHITA_HIMA, UN_HIMA, YATAI_IKU, UN_IKU, IMOUTO_KURU, UUN_KONAI, YATAI_OISHII, KINOU_NANI_SHITA,
                        EIGA_MITA],
                 tasks=[T_CUTE, T_BROTHER, T_CASUAL_YES]),
)

# ---------- Paw 3: perubahan ----------
# なりません di 〜なければなりません (h-u15) tetap ungkapan bantu, bukan bentuk tidak dari なる.
_NARIMASEN = dict(DICT['なりません'])
naru = verb('narimasu', 'なる', 'なる', 'u', 'menjadi', 'become', '🌱')
# Vなければなりませんか dipotong なりません + か, bukan ajakan なる (bentuk ajakan なる tidak dipakai).
DICT.pop('なりませんか', None)
DICT['なりません'] = _NARIMASEN
akarui = adj_i('akarui', 'あかるい', meaning='terang, ceria', english='bright, cheerful', emoji='💡')

SAMUKU_NATTA = S('さむくなりましたね。', 'Sudah mulai dingin, ya.', "It's gotten cold, hasn't it.", [NARU, NE])
NIHONGO_JOUZU_NATTA = S('にほんごが上手になりました。', 'Bahasa Jepangmu jadi bagus.', 'Your Japanese has gotten good.', [NARU])
GENKI_NATTA = S('かぜはもうよくなりました。', 'Masuk anginnya sudah sembuh.', 'My cold is better now.', [NARU, MOU])
AKARUKU_NARU = S('あさ六時にあかるくなります。', 'Jam enam pagi jadi terang.', 'It gets light at six in the morning.', [NARU])
SENSEI_NARU = S('せんせいになりたいです。', 'Saya ingin jadi guru.', 'I want to become a teacher.',
                [NARU, TAI])
AKARUI_HEYA = S('あかるいへやが好きです。', 'Saya suka kamar yang terang.', 'I like bright rooms.', [I_NOUN])
NIGIYAKA_NATTA = S('えきまえはにぎやかになりました。', 'Depan stasiun jadi ramai.', 'The station area has gotten lively.', [NARU])

nagai = adj_i('nagai', '長い', 'ながい', 'panjang, lama', 'long', '📏')
YASUMI_NAGAKU = S('なつやすみが長くなりました。', 'Liburan musim panasnya jadi lebih panjang.', 'Summer vacation got longer.',
                  [NARU])
EIGA_NAGAI = S('このえいがは長いです。', 'Film ini panjang.', 'This movie is long.', [KONO])

CARD_NARU = card('〜くなります・〜になります',
                 'Menjadi: kata sifat -i く + なります (さむくなりました), kata sifat -na dan benda に + なります '
                 '(上手になりました).',
                 'To become: i-adjective く + なります (さむくなりました), na-adjective or noun に + なります '
                 '(上手になりました).',
                 [SAMUKU_NATTA, NIHONGO_JOUZU_NATTA])

sumu = verb('sumimasu', 'すむ', 'すむ', 'u', 'tinggal', 'live (somewhere)', '🏠')
shiru = verb('shirimasu', 'しる', 'しる', 'u')

HIROSHIMA_SUNDE = S('ひろしまにすんでいます。', 'Saya tinggal di Hiroshima.', 'I live in Hiroshima.', [TE_STATE])
DOKO_SUNDE = S('どこにすんでいますか。', 'Kamu tinggal di mana?', 'Where do you live?', [TE_STATE])
TANAKA_SHITTE = S('たなかさんをしっていますか。', 'Apakah kamu kenal Pak Tanaka?', 'Do you know Mr. Tanaka?', [SAN, TE_STATE])
HAI_SHITTE = S('はい、しっています。', 'Ya, saya kenal.', 'Yes, I do.', [TE_STATE],
               context=('Jawaban untuk "Apakah kamu kenal Pak Tanaka?"', 'Answer to "Do you know Mr. Tanaka?"'))
SHIRIMASEN = S('いいえ、しりません。', 'Tidak, saya tidak tahu.', "No, I don't.")
IMOUTO_SUNDE = S('いもうとはインドネシアにすんでいます。', 'Adik perempuan saya tinggal di Indonesia.',
                 'My little sister lives in Indonesia.', [TE_STATE])
MISE_SHITTE = S('おいしいみせをしっていますか。', 'Kamu tahu toko yang enak?', 'Do you know a good place to eat?', [TE_STATE])
KIMONO_KITE_IRU = S('リナさんはきものを着ています。', 'Mbak Rina memakai kimono.', 'Rina is wearing a kimono.', [SAN, TE_STATE])

T_COLD_NOW = SC('Pagi ini udaranya jauh lebih dingin dari minggu lalu. Kamu bilang ke tetanggamu ...',
                "This morning it's much colder than last week. You tell your neighbor ...",
                SAMUKU_NATTA, [AKARUKU_NARU, NIGIYAKA_NATTA])
T_WHERE_LIVE = R('Teman baru di yatai bertanya. Kamu tinggal di Hiroshima:', 'A new friend at the food stall asks. You live in Hiroshima:',
                 DOKO_SUNDE, HIROSHIMA_SUNDE, [IMOUTO_SUNDE, MISE_SHITTE])
T_KNOW_PLACE = SC('Kamu baru pindah dan mau makan enak. Kamu bertanya ke tetanggamu apakah dia tahu tempat makan yang enak ...',
                  "You just moved here and want a good meal. You ask your neighbor if they know a good place ...",
                  MISE_SHITTE, [TANAKA_SHITTE, DOKO_SUNDE])

lesson(
    lambda: sesi(new=[naru, akarui, nagai], card=CARD_NARU,
                 sents=[SAMUKU_NATTA, NIHONGO_JOUZU_NATTA, GENKI_NATTA, AKARUKU_NARU, SENSEI_NARU, AKARUI_HEYA,
                        NIGIYAKA_NATTA, YASUMI_NAGAKU, EIGA_NAGAI]),
    lambda: sesi(new=[sumu, shiru], card=card('Vています (keadaan)',
                                               'ています juga dipakai untuk keadaan yang berlangsung: すんでいます '
                                               '(tinggal), しっています (tahu, kenal). Bentuk tidaknya: しりません.',
                                               'ています is also used for ongoing states: すんでいます (live), '
                                               'しっています (know). The negative is しりません.',
                                               [HIROSHIMA_SUNDE, TANAKA_SHITTE]),
                 sents=[HIROSHIMA_SUNDE, DOKO_SUNDE, TANAKA_SHITTE, HAI_SHITTE, SHIRIMASEN, IMOUTO_SUNDE, MISE_SHITTE,
                        KIMONO_KITE_IRU],
                 tasks=[T_COLD_NOW, T_WHERE_LIVE, T_KNOW_PLACE]),
)

# ---------- Paw 4: praktik, ngobrol di yatai ----------
kasu = verb('kashimasu', 'かす', 'かす', 'u')
sekai = word('sekai', 'せかい', meaning='dunia', english='world', emoji='🌍')

P_TOTTA_SHASHIN = S('これはみやじまでとったしゃしんです。', 'Ini adalah foto yang saya ambil di Miyajima.',
                    'This is a photo I took at Miyajima.', [KORE, MOD])
P_KIMONO_HITO = S('きものを着ている人はだれですか。', 'Siapa orang yang memakai kimono?', 'Who is the person in the kimono?',
                  [MOD])
P_KIMONO_HITO_A = S('きものを着ている人はいもうとです。', 'Orang yang memakai kimono adalah adik perempuan saya.',
                    'The person in the kimono is my little sister.', [MOD])
P_MITA_EIGA = S('きのう見たえいがはおもしろかったです。', 'Film yang saya tonton kemarin seru.',
                'The movie I watched yesterday was fun.', [MOD])
P_SUNDE_IRU = S('わたしがすんでいるいえは駅のちかくです。', 'Rumah yang saya tinggali dekat stasiun.',
                'The house I live in is near the station.', [MOD])
P_KASHITE = S('そのしゃしん、かして。', 'Foto itu, pinjam dong.', 'Lend me that photo.', [FUTSUU, KONO])
P_KASU = S('いいよ。かしてあげる。', 'Boleh. Aku pinjamkan.', "Sure. I'll lend it to you.", [FUTSUU])
P_SEKAI = S('せかいでいちばん好きな町はひろしまです。', 'Kota yang paling saya suka di dunia adalah Hiroshima.',
            'My favorite town in the world is Hiroshima.', [MOD, ICHIBAN])
P_SEKAI_YUUMEI = S('みやじまはせかいで有名です。', 'Miyajima terkenal di dunia.', 'Miyajima is famous around the world.')

P_SHOW_PHOTO = SC('Di yatai, kamu menunjukkan foto di ponselmu ke teman baru. Kamu bilang ...',
                  'At the food stall, you show a photo on your phone to a new friend. You say ...',
                  P_TOTTA_SHASHIN, [P_KIMONO_HITO, KIMONO_KIREI])
P_WHO_KIMONO = R('Teman barumu menunjuk orang di foto dan bertanya. Itu adik perempuanmu:',
                 "Your new friend points at someone in the photo and asks. It's your little sister:",
                 P_KIMONO_HITO, P_KIMONO_HITO_A, [IMOUTO_SUNDE, HAI_SHITTE])
P_LEND = R('Teman dekatmu mau meminjam fotonya dan bilang dengan santai:', 'Your close friend wants to borrow the photo and says casually:',
           P_KASHITE, P_KASU, [UUN_KONAI, SUGOI_NE])
P_FAV_TOWN = SC('Temanmu bertanya kota favoritmu. Kamu bilang kota yang paling kamu suka di dunia adalah Hiroshima ...',
                'Your friend asks your favorite town. You say your favorite town in the world is Hiroshima ...',
                P_SEKAI, [P_SEKAI_YUUMEI, NIGIYAKA_NA_MACHI])

lesson(
    lambda: sesi(new=[kasu], card=card('V(biasa) + N',
                                       'Kalimat bisa menjelaskan benda: bentuk biasa + benda. みやじまでとったしゃしん, '
                                       'foto yang saya ambil di Miyajima. きものを着ている人, orang yang memakai kimono.',
                                       'A clause can describe a noun: plain form + noun. みやじまでとったしゃしん, the photo '
                                       'I took at Miyajima. きものを着ている人, the person wearing a kimono.',
                                       [P_TOTTA_SHASHIN, P_KIMONO_HITO]),
                 sents=[P_TOTTA_SHASHIN, P_KIMONO_HITO, P_KIMONO_HITO_A, P_MITA_EIGA, P_SUNDE_IRU, P_KASHITE, P_KASU],
                 tasks=[P_SHOW_PHOTO, P_WHO_KIMONO, P_LEND, T_EVER_KABUKI, T_CASUAL_YES, T_COLD_NOW]),
    lambda: sesi(new=[sekai],
                 sents=[P_SEKAI, P_SEKAI_YUUMEI, FUJISAN_SUGOI, NIHONGO_JOUZU_NATTA, ASHITA_HIMA, KIMONO_KITE_IRU],
                 tasks=[P_FAV_TOWN, T_FUJI, T_AMAZING, T_CUTE, T_WHERE_LIVE, T_KNOW_PLACE]),
)
end_unit()

# =====================================================================================================
unit('h-u18', 21, 'Menurutku', 'I Think',
     'Menyampaikan pendapat dan kabar, membuat janji dengan syarat, dan berterima kasih atas bantuan',
     'Give opinions and pass on news, make plans with "if", and thank people for their help', [
         ('Menyampaikan pendapat', 'Give your opinion', 'pola'),
         ('Menyampaikan kabar', 'Pass on news', 'pola'),
         ('Membuat janji dengan syarat', 'Make plans with "if"', 'pola'),
         ('Praktik: pamit sebelum ke Okayama', 'Practice: saying goodbye before Okayama', 'cerita'),
     ])

collect('いけん', '🗣️', 'pendapat', 'opinion', key='iken')
collect('たからくじ', '🎟️', 'lotre', 'lottery ticket', key='takarakuji')
collect('おかねもち', '🤑', 'orang kaya', 'rich person', key='okanemochi')

TO_OMOU = pattern('to-omoimasu', '(biasa)と思います', 'menurut saya ~', 'I think ~', 'あしたはあめがふるとおもいます')
DESHOU = pattern('deshou', '(biasa)でしょう？', '~, kan?', '~, right?', 'あしたもさむいでしょう？')
TO_IU = pattern('to-iimasu', '(biasa)と言いました', '(orang) bilang ~', '(someone) said ~', 'あしたはやすみだといいました')
TARA = pattern('tara', 'Vたら、〜', 'kalau (sudah) V, ~', 'if / once V, ~', 'くうこうについたら、でんわしてください')
TEMO = pattern('temo', 'Vても・(い)くても、〜', 'walaupun ~', 'even if ~', 'あめがふっても、いきます')
TE_KURERU = pattern('te-kuremasu', 'N(orang)がVてくれます', '(orang) V-kan untuk saya', '(someone) V-s for me',
                    'せんせいがおしえてくれました')
DAIJOUBU_YO = S('だいじょうぶですよ。', 'Tidak apa-apa kok.', "It's okay, really.", [YO])

# ---------- Paw 1: pendapat ----------
omou = verb('omoimasu', '思う', 'おもう', 'u', 'berpikir, merasa', 'think', '💭')
honto = word('hontou', 'ほんとう', meaning='benar, sungguh', english='true, real', pos='an')

AME_OMOU = S('あしたは雨がふると思います。', 'Menurut saya besok hujan.', 'I think it will rain tomorrow.', [TO_OMOU])
OISHII_OMOU = S('ここのおこのみやきはいちばんおいしいと思います。', 'Menurut saya okonomiyaki di sini paling enak.',
                'I think the okonomiyaki here is the best.', [TO_OMOU])
DOU_OMOU = S('どう思いますか。', 'Bagaimana menurutmu?', 'What do you think?', [TO_OMOU])
KONAI_OMOU = S('たなかさんは来ないと思います。', 'Menurut saya Pak Tanaka tidak datang.', "I don't think Mr. Tanaka is coming.",
               [SAN, TO_OMOU])
HONTOU_Q = S('ほんとうですか。', 'Benarkah?', 'Really?')
HONTOU_SUGOI = S('ほんとうにすごいと思います。', 'Menurut saya benar-benar keren.', 'I think it is really amazing.', [TO_OMOU])
KIREI_OMOU = S('みやじまはとてもきれいだと思います。', 'Menurut saya Miyajima sangat indah.', 'I think Miyajima is really beautiful.',
               [TO_OMOU])

CARD_TO_OMOU = card('(biasa)と思います',
                    'Menurut saya: bentuk biasa + と思います. ふる + と思います. Untuk benda dan kata sifat -na pakai だ: '
                    'きれいだと思います.',
                    'I think: plain form + と思います. ふる + と思います. With nouns and na-adjectives add だ: '
                    'きれいだと思います.',
                    [AME_OMOU, KIREI_OMOU])

sabishii = adj_i('sabishii', 'さびしい', meaning='kesepian, sedih', english='lonely', emoji='🥺')
ryuugaku = verb('ryuugakushimasu', 'りゅうがくする', 'りゅうがくする', 'suru', 'kuliah di luar negeri', 'study abroad', '🎓')

ASHITA_SAMUI_DESHOU = S('あしたもさむいでしょう？', 'Besok juga dingin, kan?', "It'll be cold tomorrow too, right?", [DESHOU])
SABISHII_DESHOU = S('かぞくと会えなくて、さびしいでしょう？', 'Kamu kesepian karena tidak bisa ketemu keluarga, kan?',
                    "You must be lonely without your family, right?", [DESHOU])
RYUUGAKU = S('にほんへりゅうがくします。', 'Saya akan kuliah di Jepang.', "I'm going to study in Japan.")
RYUUGAKU_DESHOU = S('リナさんはりゅうがくするでしょう？', 'Mbak Rina mau kuliah di luar negeri, kan?', 'Rina is going to study abroad, right?',
                    [SAN, DESHOU])
SABISHII = S('すこしさびしいです。', 'Saya agak kesepian.', "I'm a little lonely.")
TAIHEN_DESHOU = S('しごとはたいへんでしょう？', 'Kerjaannya berat, kan?', 'Work must be tough, right?', [DESHOU])
ATSUI_DESHOU = S('なつのひろしまはあついでしょう？', 'Musim panas di Hiroshima panas, kan?', 'Hiroshima summers are hot, right?',
                 [DESHOU])

T_RAIN_THINK = R('Temanmu bertanya soal cuaca besok. Langit mendung sekali:', 'Your friend asks about the weather tomorrow. The sky is very cloudy:',
                 S('あしたは雨がふりますか。', 'Apakah besok turun hujan?', 'Is it going to rain tomorrow?'),
                 AME_OMOU, [ASHITA_SAMUI_DESHOU, KONAI_OMOU])
T_OPINION = SC('Pak Tanaka menunjukkan desain poster dan kamu mau tahu pendapat temanmu. Kamu bertanya ...',
               'Mr. Tanaka shows a poster design and you want your friend\'s opinion. You ask ...',
               DOU_OMOU, [HONTOU_Q, KIREI_OMOU])
T_LONELY = R('Pak Tanaka bertanya soal hidupmu jauh dari keluarga:', 'Mr. Tanaka asks about living far from your family:',
             SABISHII_DESHOU, SABISHII, [RYUUGAKU, TAIHEN_DESHOU])

lesson(
    lambda: sesi(new=[omou, honto], card=CARD_TO_OMOU,
                 sents=[AME_OMOU, OISHII_OMOU, DOU_OMOU, KONAI_OMOU, HONTOU_Q, HONTOU_SUGOI, KIREI_OMOU,
                        S('あしたはさむくなると思います。', 'Saya rasa besok akan jadi dingin.', "I think it'll get cold tomorrow.",
                          [TO_OMOU, NARU])]),
    lambda: sesi(new=[sabishii, ryuugaku], card=card('(biasa)でしょう？',
                                                      'Memastikan sesuatu yang kamu kira benar: bentuk biasa + でしょう？ '
                                                      'dengan nada naik: さむいでしょう？, dingin, kan?',
                                                      'To check something you think is true: plain form + でしょう？ with '
                                                      'a rising tone: さむいでしょう？, it is cold, right?',
                                                      [ASHITA_SAMUI_DESHOU, TAIHEN_DESHOU]),
                 sents=[ASHITA_SAMUI_DESHOU, SABISHII_DESHOU, RYUUGAKU, RYUUGAKU_DESHOU, SABISHII, TAIHEN_DESHOU,
                        ATSUI_DESHOU],
                 tasks=[T_RAIN_THINK, T_OPINION, T_LONELY]),
)

# ---------- Paw 2: kabar ----------
nyuusu = word('nyuusu', 'ニュース', meaning='berita', english='news', emoji='📰')
obaasan = word('obaasan', 'おばあさん', meaning='nenek', english='grandmother', emoji='👵')
okashi = word('okashi', 'おかし', meaning='camilan', english='snacks, sweets', emoji='🍬')

NYUUSU_MITA = S('ニュースを見ましたか。', 'Kamu sudah lihat berita?', 'Did you see the news?')
NYUUSU_ASA = S('毎朝ニュースを見ます。', 'Setiap pagi saya menonton berita.', 'I watch the news every morning.')
OBAASAN_OKASHI = S('おばあさんにおかしを買いました。', 'Saya membeli camilan untuk nenek.', 'I bought some sweets for my grandma.')
OKASHI_OISHII = S('このおかしはおいしいですね。', 'Camilan ini enak, ya.', 'These sweets are good.', [KONO, NE])
OBAASAN_GENKI = S('おばあさんはげんきですか。', 'Apakah nenekmu sehat?', 'How is your grandmother?')
OKASHI_HOSHII = S('おかしがほしいです。', 'Saya ingin camilan.', 'I want some snacks.', [HOSHII])
NYUUSU_HANABI = S('ニュースで花火を見ました。', 'Saya melihat kembang api di berita.', 'I saw the fireworks on the news.')
OBAASAN_SUNDE = S('おばあさんはひろしまにすんでいます。', 'Nenek saya tinggal di Hiroshima.', 'My grandma lives in Hiroshima.',
                  [TE_STATE])

jibunde = word('jibunde', 'じぶんで', meaning='sendiri', english='by oneself', pos='adv')
kanji_form('jibunde', '自分で')
yorokobu = verb('yorokobimasu', 'よろこぶ', 'よろこぶ', 'u', 'senang, gembira', 'be glad', '😊')

NYUUSU_AME = S('ニュースはあしたは雨だと言いました。', 'Berita bilang besok hujan.', 'The news said it will rain tomorrow.', [TO_IU])
TANAKA_YASUMI = S('たなかさんはあしたは休みだと言いました。', 'Pak Tanaka bilang besok dia libur.',
                  'Mr. Tanaka said he is off tomorrow.', [SAN, TO_IU])
OBAASAN_YOROKOBU = S('おばあさんはとてもよろこびました。', 'Nenek sangat senang.', 'Grandma was really happy.')
JIBUNDE_TSUKUTTA = S('このしゃしんは自分でとりました。', 'Foto ini saya ambil sendiri.', 'I took this photo myself.', [KONO])
RINA_IKU_TO_IU = S('リナさんはりょこうに行くと言いました。', 'Mbak Rina bilang dia mau jalan-jalan.',
                   'Rina said she is going on a trip.', [SAN, TO_IU])
NAN_TO_ITTA = S('せんせいは何と言いましたか。', 'Gurunya bilang apa?', 'What did your teacher say?', [TO_IU])
JIBUNDE_DEKIRU = S('自分でできます。', 'Saya bisa sendiri.', 'I can do it myself.')

CARD_TO_IU = card('(biasa)と言いました',
                  'Menyampaikan kata orang lain: bentuk biasa + と言いました. あしたは休みだと言いました, dia bilang '
                  'besok libur.',
                  "To pass on what someone said: plain form + と言いました. あしたは休みだと言いました, they said they're "
                  'off tomorrow.',
                  [TANAKA_YASUMI, NYUUSU_AME])

T_NEWS_RAIN = R('Mbak Rina bertanya soal ramalan cuaca. Berita bilang besok hujan:', 'Rina asks about the forecast. The news said it will rain tomorrow:',
                S('あしたの天気は？', 'Cuaca besok bagaimana?', "What's tomorrow's weather?", [FUTSUU]),
                NYUUSU_AME, [AME_OMOU, NYUUSU_HANABI])
T_TANAKA_OFF = SC('Rekanmu mencari Pak Tanaka untuk rapat besok. Kamu menyampaikan bahwa Pak Tanaka bilang besok dia libur ...',
                  "Your coworker is looking for Mr. Tanaka for tomorrow's meeting. You pass on that he said he's off tomorrow ...",
                  TANAKA_YASUMI, [KONAI_OMOU, NAN_TO_ITTA])
T_GRANDMA = R('Temanmu bertanya soal hadiah untuk nenekmu. Nenekmu sangat senang:', 'Your friend asks about the gift for your grandma. She was very happy:',
              S('おばあさんはどうでしたか。', 'Bagaimana nenekmu?', 'How was your grandma?', [DOU]),
              OBAASAN_YOROKOBU, [OBAASAN_SUNDE, OKASHI_OISHII])

lesson(
    lambda: sesi(new=[nyuusu, obaasan, okashi],
                 sents=[NYUUSU_MITA, NYUUSU_ASA, OBAASAN_OKASHI, OKASHI_OISHII, OBAASAN_GENKI, OKASHI_HOSHII,
                        NYUUSU_HANABI, OBAASAN_SUNDE]),
    lambda: sesi(new=[jibunde, yorokobu], card=CARD_TO_IU,
                 sents=[NYUUSU_AME, TANAKA_YASUMI, OBAASAN_YOROKOBU, JIBUNDE_TSUKUTTA, RINA_IKU_TO_IU, NAN_TO_ITTA,
                        JIBUNDE_DEKIRU],
                 tasks=[T_NEWS_RAIN, T_TANAKA_OFF, T_GRANDMA]),
)

# ---------- Paw 3: janji dengan syarat ----------
tsuku = verb('tsukimasu', 'つく', 'つく', 'u', 'tiba, sampai', 'arrive', '🛬')
kuukou = word('kuukou', 'くうこう', meaning='bandara', english='airport', emoji='✈️')

KUUKOU_TSUITARA = S('くうこうについたら、電話してください。', 'Kalau sudah sampai di bandara, tolong telepon.',
                    'Please call me when you get to the airport.', [TARA, TE_KUDASAI])
EKI_TSUITARA = S('駅についたら、れんらくします。', 'Kalau sudah sampai di stasiun, saya hubungi.',
                 "I'll contact you when I get to the station.", [TARA])
AME_FUTTARA = S('雨がふったら、うちでえいがを見ましょう。', 'Kalau hujan, ayo nonton film di rumah.',
                "If it rains, let's watch a movie at home.", [TARA, MASHOU])
HIMA_DATTARA = S('ひまだったら、いっしょに行きませんか。', 'Kalau senggang, mau pergi bareng?', "If you're free, want to come along?",
                 [TARA, MASENKA])
NANJI_TSUKU = S('何時につきますか。', 'Kamu sampai jam berapa?', 'What time will you arrive?')
KUUKOU_TOOI = S('くうこうは駅から一時間かかります。', 'Bandara satu jam dari stasiun.', 'The airport is an hour from the station.',
                [KIKAN])
TABETARA_IKU = S('ごはんを食べたら、行きましょう。', 'Sesudah makan, ayo berangkat.', "Let's go after we eat.", [TARA, MASHOU])

CARD_TARA = card('Vたら、〜',
                 'Kalau atau sesudah sesuatu terjadi: bentuk た + ら. つく → ついた → ついたら. Untuk benda dan kata '
                 'sifat -na: だったら.',
                 'If or once something happens: た form + ら. つく → ついた → ついたら. With nouns and na-adjectives: '
                 'だったら.',
                 [KUUKOU_TSUITARA, AME_FUTTARA])

moshi = word('moshi', 'もし', meaning='seandainya', english='if (hypothetical)', pos='adv')

AME_FUTTEMO = S('雨がふっても、行きます。', 'Walaupun hujan, saya tetap pergi.', "I'm going even if it rains.", [TEMO])
TAKAKUTEMO = S('たかくても、買いたいです。', 'Walaupun mahal, saya ingin membelinya.', "I want to buy it even if it's expensive.",
               [TEMO, TAI])
MOSHI_HIMA = S('もしひまだったら、電話してください。', 'Seandainya senggang, tolong telepon.', "If you happen to be free, give me a call.",
               [TARA, TE_KUDASAI])
TSUKARETEMO = S('つかれても、毎日べんきょうします。', 'Walaupun capek, saya belajar setiap hari.', 'Even when I am tired, I study every day.',
                [TEMO])
MOSHI_AME = S('もし雨がふったら、どうしますか。', 'Seandainya hujan, kamu bagaimana?', 'What will you do if it rains?', [TARA])
SAMUKUTEMO = S('さむくても、うみへ行きたいです。', 'Walaupun dingin, saya ingin ke laut.', 'I want to go to the sea even if it is cold.',
               [TEMO, TAI])
MUZUKASHIKUTEMO = S('かんじはむずかしくても、おもしろいです。', 'Walaupun sulit, kanji itu seru.', 'Kanji is fun, even if it is hard.',
                    [TEMO], topic_itu=True)

T_CALL_ARRIVE = SC('Temanmu mau pulang ke Indonesia malam ini. Kamu minta dia menelepon kalau sudah sampai di bandara ...',
                   "Your friend is flying back to Indonesia tonight. You ask them to call when they get to the airport ...",
                   KUUKOU_TSUITARA, [EKI_TSUITARA, NANJI_TSUKU])
T_RAIN_PLAN = R('Mbak Rina khawatir besok hujan. Dia bertanya:', "Rina is worried it'll rain tomorrow. She asks:",
                MOSHI_AME, AME_FUTTARA, [AME_FUTTEMO, HIMA_DATTARA])
T_EVEN_RAIN = R('Pak Tanaka bilang besok mungkin hujan. Kamu tetap mau ke Miyajima:', "Mr. Tanaka says it might rain tomorrow. You'll still go to Miyajima:",
                S('あしたは雨でしょう。', 'Besok sepertinya hujan.', 'It will probably rain tomorrow.', [DESHOU]),
                AME_FUTTEMO, [AME_FUTTARA, SAMUKUTEMO])

lesson(
    lambda: sesi(new=[tsuku, kuukou], card=CARD_TARA,
                 sents=[KUUKOU_TSUITARA, EKI_TSUITARA, AME_FUTTARA, HIMA_DATTARA, NANJI_TSUKU, KUUKOU_TOOI, TABETARA_IKU]),
    lambda: sesi(new=[moshi], card=card('Vても、〜',
                                        'Walaupun: bentuk て + も. ふって → ふっても. Kata sifat -i: くても (たかくても).',
                                        'Even if: て form + も. ふって → ふっても. For i-adjectives: くても (たかくても).',
                                        [AME_FUTTEMO, TAKAKUTEMO]),
                 sents=[AME_FUTTEMO, TAKAKUTEMO, MOSHI_HIMA, TSUKARETEMO, MOSHI_AME, SAMUKUTEMO, MUZUKASHIKUTEMO],
                 tasks=[T_CALL_ARRIVE, T_RAIN_PLAN, T_EVEN_RAIN]),
)

# ---------- Paw 4: praktik, pamit sebelum ke Okayama ----------
kureru = verb('kuremasu', 'くれる', 'くれる', 'ru', 'memberi (kepada saya)', 'give (to me)', '🎁')
morau = verb('moraimasu', 'もらう', 'もらう', 'u', 'menerima', 'receive')

P_TANAKA_OSHIETE = S('たなかさんがにほんごをおしえてくれました。', 'Pak Tanaka mengajari saya bahasa Jepang.',
                     'Mr. Tanaka taught me Japanese.', [SAN, TE_KURERU])
P_RINA_TETSUDATTE = S('リナさんがにもつをもってくれました。', 'Mbak Rina membawakan barang saya.', 'Rina carried my bags for me.',
                      [SAN, TE_KURERU])
P_OKASHI_KURETA = S('おばあさんがおかしをくれました。', 'Nenek memberi saya camilan.', 'Grandma gave me some sweets.')
P_PUREZENTO_MORATTA = S('ともだちにプレゼントをもらいました。', 'Saya menerima hadiah dari teman.', 'I got a present from a friend.')
P_ARIGATOU_IROIRO = S('いろいろおしえてくれて、ありがとうございました。', 'Terima kasih sudah mengajari banyak hal.',
                      'Thank you for teaching me so much.', [TE_KURERU])
P_OKAYAMA_ITTARA = S('おかやまについたら、れんらくしますね。', 'Kalau sudah sampai di Okayama, saya kabari, ya.',
                     "I'll let you know when I get to Okayama.", [TARA, NE])
P_MATA_AU = S('また会いましょう。', 'Sampai ketemu lagi.', "Let's meet again.", [MASHOU])

P_THANKS_TANAKA = SC('Hari terakhirmu di Hiroshima. Kamu berterima kasih ke Pak Tanaka yang sudah mengajarimu banyak hal ...',
                     'Your last day in Hiroshima. You thank Mr. Tanaka, who taught you so much ...',
                     P_ARIGATOU_IROIRO, [P_TANAKA_OSHIETE, P_MATA_AU])
P_WHO_TAUGHT = R('Teman barumu bertanya siapa yang mengajarimu bahasa Jepang. Pak Tanaka:',
                 'Your new friend asks who taught you Japanese. Mr. Tanaka:',
                 S('だれがにほんごをおしえてくれましたか。', 'Siapa yang mengajarimu bahasa Jepang?', 'Who taught you Japanese?',
                   [TE_KURERU]),
                 P_TANAKA_OSHIETE, [P_RINA_TETSUDATTE, P_OKASHI_KURETA])
P_GIFT_FROM = R('Pak Tanaka melihat kotak kue di tanganmu dan bertanya. Itu hadiah dari teman:',
                "Mr. Tanaka sees the box of sweets in your hands and asks. It's a present from a friend:",
                S('そのおかしは？', 'Camilan itu dari mana?', 'Where are those sweets from?', [KONO]),
                P_PUREZENTO_MORATTA, [P_OKASHI_KURETA, OKASHI_HOSHII])
P_LET_KNOW = SC('Mbak Rina khawatir perjalananmu ke Okayama. Kamu janji mengabari kalau sudah sampai ...',
                "Rina is worried about your trip to Okayama. You promise to let her know when you arrive ...",
                P_OKAYAMA_ITTARA, [EKI_TSUITARA, P_MATA_AU])

lesson(
    lambda: sesi(new=[kureru], card=card('N(orang)がVてくれます',
                                         'Orang lain melakukan sesuatu untukmu: bentuk て + くれます. たなかさんがおしえて'
                                         'くれました, Pak Tanaka mengajari saya. Menerima barang: もらいます.',
                                         'Someone does something for you: て form + くれます. たなかさんがおしえてくれました, '
                                         'Mr. Tanaka taught me. Receiving a thing: もらいます.',
                                         [P_TANAKA_OSHIETE, P_RINA_TETSUDATTE]),
                 sents=[P_TANAKA_OSHIETE, P_RINA_TETSUDATTE, P_OKASHI_KURETA, P_ARIGATOU_IROIRO, AME_OMOU, DAIJOUBU_YO, HONTOU_Q, RYUUGAKU, JIBUNDE_DEKIRU, MOSHI_HIMA],
                 tasks=[P_THANKS_TANAKA, P_WHO_TAUGHT, T_RAIN_THINK, T_LONELY, T_NEWS_RAIN, T_CALL_ARRIVE]),
    lambda: sesi(new=[morau],
                 sents=[P_PUREZENTO_MORATTA, P_OKAYAMA_ITTARA, P_MATA_AU, TANAKA_YASUMI, AME_FUTTEMO, OISHII_OMOU, HONTOU_SUGOI, JIBUNDE_TSUKUTTA, MOSHI_AME],
                 tasks=[P_GIFT_FROM, P_LET_KNOW, T_OPINION, T_TANAKA_OFF, T_GRANDMA, T_RAIN_PLAN]),
)
end_unit()

stage_exam(21)
checkpoint(21)
