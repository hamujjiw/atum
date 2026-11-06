# Kota 1 (Fukuoka), Tahap 1: Unit 1 (makan dan minum) dan Unit 2 (salam dan terima kasih).
# Kota untuk yang benar-benar nol: huruf dikenalkan di dalam sesi (paling banyak 4 per sesi) dari kata pendek,
# jadi tiap sesi hanya memakai huruf yang sudah dikenalkan (dijaga core.teach_letters dan check_letters).
from core import *

city('fukuoka', 'Fukuoka', '福岡', 'ふくおか',
     'Mulai dari nol: semua huruf kana, makan dan minum, salam, angka, nama, dan tempat.',
     'Start from zero: all the kana, food and drinks, greetings, numbers, names, and places.', beginner=True,
     level=('Mulai dari nol', 'Starting from zero'),
     can=[('Membaca semua hiragana dan katakana', 'Read every hiragana and katakana'),
          ('Minta makanan dan minuman, lalu berterima kasih', 'Ask for food and drinks, then say thanks'),
          ('Menanyakan harga dan menyebut angka', 'Ask prices and say numbers'),
          ('Menyebut nama dan asalmu', 'Say your name and where you are from'),
          ('Mencari toilet dan stasiun', 'Find the restroom and the station')])

stage(1, 'Hari Pertama', 'First Day',
      'Minta makanan dan minuman, menyapa, dan bilang terima kasih.',
      'Ask for food and drinks, say hello, and say thank you.', 'siap-ke-jepang')

name('リナ', 'リナ', 'Rina', 'Rina (nama)', 'Rina (name)')
name('たなか', 'たなか', 'Tanaka', 'Tanaka (nama keluarga)', 'Tanaka (family name)')
name('やまだ', 'やまだ', 'Yamada', 'Yamada (nama keluarga)', 'Yamada (family name)')
name('キム', 'キム', 'Kim', 'Kim (nama)', 'Kim (name)')
name('ジョン', 'ジョン', 'John', 'John (nama)', 'John (name)')
name('さくら', 'さくら', 'Sakura', 'Sakura (nama)', 'Sakura (name)')
name('みどり', 'みどり', 'Midori', 'Midori (nama)', 'Midori (name)')

# Kelompok kata sejenis untuk pengecoh isi bagian kosong dan soal ubah bentuk. Kata yang belum diajarkan
# dilewati saat dipakai, jadi kelompok boleh memuat kata dari unit sesudahnya.
fill_group('たなか', 'やまだ', 'キム', 'ジョン', 'リナ', 'さくら')  # nama tidak pernah dikosongkan, hanya diganti di soal ubah bentuk
fill_group('みず', 'おちゃ', 'コーヒー', 'ジュース')
fill_group('すし', 'ごはん', 'にく', 'さかな', 'たまご', 'おにぎり', 'うどん', 'みそしる', 'パン', 'ケーキ')
fill_group('おはようございます', 'こんにちは', 'こんばんは')
fill_group('これ', 'それ', 'あれ')
fill_group('この', 'その', 'あの')
fill_group('ここ', 'そこ', 'あそこ')
fill_group('にほん', 'インドネシア', 'かんこく', 'アメリカ')
fill_group('がくせい', 'せんせい', 'いしゃ')
fill_group('かさ', 'かばん', 'ほん', 'かぎ', 'さいふ', 'ケータイ', 'くつ', 'とけい')
fill_group('トイレ', 'でぐち', 'エレベーター', 'びょういん', 'えき', 'みせ')
fill_group('にほんご', 'えいご')
fill_group('きょう', 'あした', 'きのう')
fill_group('毎日', '毎朝', '毎週')
fill_group('学校', '駅', 'スーパー', 'ぎんこう', 'こうえん', 'びょういん', 'デパート', 'としょかん', 'えいがかん')
gloss('じん', 'じん', 'orang (negara)', 'person from (country)')

KU = pattern('wo-kudasai', 'Nをください', 'Saya minta N', 'N, please', 'みずをください')
KA = pattern('desu-ka', '〜ですか', 'Apakah ~? (pertanyaan)', 'Is it ~? (question)', 'おちゃですか')
form_pattern('q', 'q', KA)
spare('を', KU)
spare('か', KA)

# =====================================================================================================
unit('k1-u1', 1, 'Makan dan Minum', 'Food and Drinks',
     'Minta makanan dan minuman, lalu bilang enak',
     'Ask for food and drinks, then say it tastes good', [
         ('Minum apa?', 'Something to drink?', 'pola'),
         ('Saya minta...', "I'd like...", 'pola'),
         ('Enak!', 'Tasty!', 'pola'),
         ('Di kedai', 'At the food stall', 'cerita'),
     ])

# ---------- Pelajaran 1: minum apa? ----------
mizu = word('mizu', 'みず', meaning='air', english='water', emoji='💧')
ocha = word('ocha', 'おちゃ', meaning='teh', english='tea', emoji='🍵')
sushi = word('sushi', 'すし', meaning='sushi', english='sushi', emoji='🍣')
oishii = adj_i('oishii', 'おいしい', meaning='enak', english='tasty', emoji='😋')
gohan = word('gohan', 'ごはん', meaning='nasi', english='rice', emoji='🍚')
hai = word('hai', 'はい', 'はい', 'ya', 'yes', '⭕', pos='exp')
iie = word('iie', 'いいえ', 'いいえ', 'bukan, tidak', 'no', '❌', pos='exp')

OISHII = S('おいしいです。', 'Enak.', 'It tastes good.')
SUSHI_DESU = S('すしです。', 'Sushi.', 'Sushi.')
MIZU_DESU = S('みずです。', 'Air.', 'Water.')
OCHA_DESU = S('おちゃです。', 'Teh.', 'Tea.')
SUSHI_OISHII = S('すし、おいしいです。', 'Sushinya enak.', 'The sushi is tasty.')
GOHAN_DESU = S('ごはんです。', 'Nasi.', 'Rice.')
HAI_OISHII = S('はい、おいしいです。', 'Ya, enak.', 'Yes, it tastes good.')
IIE_MIZU = S('いいえ、みずです。', 'Bukan, ini air.', "No, it's water.")
HAI_SUSHI = S('はい、すしです。', 'Ya, sushi.', "Yes, it's sushi.")
IIE_OCHA = S('いいえ、おちゃです。', 'Bukan, ini teh.', "No, it's tea.")

lesson(
    lambda: sesi(new=[mizu, ocha], gentle=True),
    lambda: sesi(new=[sushi, oishii], gentle=True, sents=[OISHII, SUSHI_DESU, MIZU_DESU, OCHA_DESU]),
    lambda: sesi(new=[gohan, hai, iie], gentle=True,
                 sents=[GOHAN_DESU, HAI_OISHII, IIE_MIZU, HAI_SUSHI, IIE_OCHA, SUSHI_OISHII]),
)

# ---------- Pelajaran 2: saya minta... ----------
niku = word('niku', 'にく', 'にく', 'daging', 'meat', '🍖')
sakana = word('sakana', 'さかな', 'さかな', 'ikan', 'fish', '🐟')
tamago = word('tamago', 'たまご', 'たまご', 'telur', 'egg', '🥚')
onigiri = word('onigiri', 'おにぎり', 'おにぎり', 'nasi kepal', 'rice ball', '🍙')

MIZU_KU = S('みずをください。', 'Saya minta air.', "I'd like water.", [KU])
OCHA_KU = S('おちゃをください。', 'Saya minta teh.', "I'd like tea.", [KU])
SUSHI_KU = S('すしをください。', 'Saya minta sushi.', "I'd like sushi.", [KU])
GOHAN_KU = S('ごはんをください。', 'Saya minta nasi.', "I'd like rice.", [KU])
NIKU_KU = S('にくをください。', 'Saya minta daging.', "I'd like meat.", [KU])
SAKANA_KU = S('さかなをください。', 'Saya minta ikan.', "I'd like fish.", [KU])
SAKANA_OISHII = S('さかな、おいしいです。', 'Ikannya enak.', 'The fish is tasty.')
NIKU_DESU = S('にくです。', 'Daging.', 'Meat.')
TAMAGO_KU = S('たまごをください。', 'Saya minta telur.', "I'd like an egg.", [KU])
ONIGIRI_KU = S('おにぎりをください。', 'Saya minta nasi kepal.', "I'd like a rice ball.", [KU])
ONIGIRI_OISHII = S('おにぎり、おいしいです。', 'Nasi kepalnya enak.', 'The rice ball is tasty.')
HAI_TAMAGO = S('はい、たまごです。', 'Ya, telur.', "Yes, it's an egg.")

CARD_KU = card('Nをください',
               'Untuk minta sesuatu dengan sopan, sebut barangnya lalu tambahkan をください. を di sini dibaca "o".',
               'To ask for something politely, say the thing and add をください. Here を is read "o".',
               [MIZU_KU, OCHA_KU])

lesson(
    lambda: sesi(card=CARD_KU, sents=[MIZU_KU, OCHA_KU, SUSHI_KU, GOHAN_KU, HAI_OISHII]),
    lambda: sesi(new=[niku, sakana], sents=[NIKU_KU, SAKANA_KU, SAKANA_OISHII, NIKU_DESU, GOHAN_KU]),
    lambda: sesi(new=[tamago, onigiri], sents=[TAMAGO_KU, ONIGIRI_KU, ONIGIRI_OISHII, HAI_TAMAGO, SUSHI_KU]),
)

# ---------- Pelajaran 3: enak! ----------
soudesu = word('soudesu', 'そうです', 'そうです', 'betul, iya', "that's right", '👍', pos='exp')
udon = word('udon', 'うどん', 'うどん', 'udon (mi tebal)', 'udon noodles', '🍜')
misoshiru = word('misoshiru', 'みそしる', 'みそしる', 'sup miso', 'miso soup', '🥣')

OCHA_Q = S('おちゃですか。', 'Apakah ini teh?', 'Is this tea?', [KA])
HAI_SOU = S('はい、そうです。', 'Ya, betul.', "Yes, that's right.")
SUSHI_Q = S('すしですか。', 'Apakah ini sushi?', 'Is this sushi?', [KA])
IIE_SAKANA = S('いいえ、さかなです。', 'Bukan, ini ikan.', "No, it's fish.")
OISHII_Q = S('おいしいですか。', 'Apakah enak?', 'Is it tasty?', [KA])
MIZU_Q = S('みずですか。', 'Apakah ini air?', 'Is this water?', [KA])
UDON_KU = S('うどんをください。', 'Saya minta udon.', "I'd like udon.", [KU])
MISO_OISHII = S('みそしる、おいしいです。', 'Sup misonya enak.', 'The miso soup is tasty.')
UDON_Q = S('うどんですか。', 'Apakah ini udon?', 'Is this udon?', [KA])
HAI_UDON = S('はい、うどんです。', 'Ya, udon.', "Yes, it's udon.")
MISO_KU = S('みそしるをください。', 'Saya minta sup miso.', "I'd like miso soup.", [KU])

CARD_KA = card('〜ですか',
               'Tambahkan か di akhir kalimat untuk bertanya. Jawab dengan はい (ya) atau いいえ (bukan).',
               'Add か at the end to ask a question. Answer with はい (yes) or いいえ (no).',
               [OCHA_Q, HAI_SOU])

lesson(
    lambda: sesi(new=[soudesu], card=CARD_KA,
                 sents=[OCHA_Q, HAI_SOU, SUSHI_Q, IIE_SAKANA, OISHII_Q, HAI_OISHII, MIZU_Q, IIE_OCHA]),
    lambda: sesi(new=[udon, misoshiru],
                 sents=[UDON_KU, MISO_OISHII, UDON_Q, HAI_UDON, MISO_KU, OISHII_Q]),
    lambda: sesi(sents=[OCHA_Q, HAI_SOU, SAKANA_KU, OISHII_Q, HAI_OISHII, TAMAGO_KU, IIE_SAKANA, UDON_Q]),
)

# ---------- Pelajaran 4: di kedai ----------
sumimasen = word('sumimasen', 'すみません', 'すみません', 'permisi, maaf', 'excuse me, sorry', '🙏', pos='exp')
onegai = word('onegaishimasu', 'おねがいします', 'おねがいします', 'tolong, minta', 'please', pos='exp',
              romaji='onegai shimasu')
irasshai = word('irasshaimase', 'いらっしゃいませ', 'いらっしゃいませ', 'selamat datang', 'welcome (in shops)', '🛎️',
                pos='exp')
douzo = word('douzo', 'どうぞ', meaning='silakan', english='here you go, please go ahead', pos='exp')

SUMI_OCHA = S('すみません、おちゃをください。', 'Permisi, saya minta teh.', "Excuse me, I'd like tea.", [KU])
OCHA_ONEGAI = S('おちゃ、おねがいします。', 'Tolong tehnya.', 'Tea, please.')
MIZU_ONEGAI = S('みず、おねがいします。', 'Tolong airnya.', 'Water, please.')
SUMI_MIZU = S('すみません、みずをください。', 'Permisi, saya minta air.', 'Excuse me, could I have some water?', [KU])
IRASSHAI = S('いらっしゃいませ。', 'Selamat datang.', 'Welcome.')
DOUZO = S('どうぞ。', 'Silakan.', 'Here you go.')
SUSHI_ONEGAI = S('すし、おねがいします。', 'Tolong sushinya.', 'Sushi, please.')
UDON_ONEGAI = S('うどん、おねがいします。', 'Tolong udonnya.', 'Udon, please.')


@exam_extra
def _r_irasshai(s):
    reply(s, 'Kamu masuk kedai. Kamu mau teh:', 'You walk into a food stall. You want tea:',
          IRASSHAI, SUMI_OCHA, [DOUZO, HAI_SOU])


@exam_extra
def _r_oishii(s):
    reply(s, 'Pemilik kedai bertanya. Makanannya memang enak:', 'The stall owner asks. The food really is good:',
          OISHII_Q, HAI_OISHII, [IIE_SAKANA, IRASSHAI])


@exam_extra
def _s_mizu(s):
    scene(s, 'Di kedai, kamu haus dan mau minta air.', "At a food stall, you're thirsty and want some water.",
          SUMI_MIZU, [SUSHI_Q, OCHA_ONEGAI])


lesson(
    lambda: sesi(new=[sumimasen, onegai],
                 sents=[SUMI_OCHA, OCHA_ONEGAI, MIZU_ONEGAI, SUMI_MIZU, SUSHI_KU, HAI_SOU]),
    lambda: sesi(new=[irasshai, douzo],
                 sents=[IRASSHAI, DOUZO, SUSHI_ONEGAI, UDON_ONEGAI, SUMI_OCHA, OISHII_Q],
                 extra=[_s_mizu]),
    lambda: sesi(sents=[IRASSHAI, SUMI_MIZU, UDON_ONEGAI, OISHII_Q, HAI_OISHII, DOUZO, ONIGIRI_KU, MISO_OISHII],
                 extra=[_r_irasshai, _r_oishii]),
)
end_unit()

# =====================================================================================================
unit('k1-u2', 1, 'Salam dan Terima Kasih', 'Greetings and Thanks',
     'Menyapa, berterima kasih, dan minta maaf',
     'Say hello, say thank you, and apologize', [
         ('Halo!', 'Hello!', 'pola'),
         ('Makasih, ya', 'Thanks a lot', 'pola'),
         ('Selamat makan', "Let's eat", 'pola'),
         ('Apa kabar?', 'How are you?', 'cerita'),
     ])

# ---------- Pelajaran 1: halo! ----------
konnichiwa = word('konnichiwa', 'こんにちは', 'こんにちは', 'halo, selamat siang', 'hello, good afternoon', '👋', pos='exp',
                  romaji='konnichiwa')
arigatou_kasual = word('arigatou-kasual', 'ありがとう', 'ありがとう', 'makasih', 'thank you', '😊', pos='exp')
ohayou = word('ohayou', 'おはようございます', 'おはようございます', 'selamat pagi', 'good morning', '🌅', pos='exp')
konbanwa = word('konbanwa', 'こんばんは', 'こんばんは', 'selamat malam', 'good evening', '🌙', pos='exp', romaji='konbanwa')
sayounara = word('sayounara', 'さようなら', 'さようなら', 'sampai jumpa', 'goodbye', pos='exp')
oyasumi = word('oyasuminasai', 'おやすみなさい', 'おやすみなさい', 'selamat tidur', 'good night', '😴', pos='exp')

KONNICHIWA = S('こんにちは。', 'Halo.', 'Hello.')
ARIGATOU_K = S('ありがとう。', 'Makasih.', 'Thank you.')
OHAYOU = S('おはようございます。', 'Selamat pagi.', 'Good morning.')
KONBAN = S('こんばんは。', 'Selamat malam.', 'Good evening.')
SAYOUNARA = S('さようなら。', 'Sampai jumpa.', 'Goodbye.')
OYASUMI = S('おやすみなさい。', 'Selamat tidur.', 'Good night.')
OCHA_ARIGATOU = S('おちゃ、ありがとう。', 'Makasih tehnya.', 'Thanks for the tea.')

lesson(
    lambda: sesi(new=[konnichiwa, arigatou_kasual], sents=[KONNICHIWA, ARIGATOU_K, OCHA_ARIGATOU, HAI_SOU]),
    lambda: sesi(new=[ohayou, konbanwa], sents=[OHAYOU, KONBAN, KONNICHIWA, ARIGATOU_K]),
    lambda: sesi(new=[sayounara, oyasumi], sents=[SAYOUNARA, OYASUMI, OHAYOU, KONBAN, OCHA_ARIGATOU]),
)

# ---------- Pelajaran 2: terima kasih ----------
arigatou = word('arigatou', 'ありがとうございます', meaning='terima kasih (sopan)', english='thank you (polite)',
                emoji='🤗', pos='exp', romaji='arigatō gozaimasu')
doumo = word('doumo', 'どうも', 'どうも', 'terima kasih', 'thanks', pos='exp')
douitashimashite = word('douitashimashite', 'どういたしまして', 'どういたしまして', 'sama-sama', "you're welcome",
                        pos='exp', romaji='dō itashimashite')
gomennasai = word('gomennasai', 'ごめんなさい', 'ごめんなさい', 'maaf', 'sorry', '😥', pos='exp')
daijoubu = adj_na('daijoubu', 'だいじょうぶ', meaning='tidak apa-apa', english='okay, all right', emoji='👌')

ARIGATOU_S = S('ありがとうございます。', 'Terima kasih banyak.', 'Thank you very much.')
DOUMO_ARIGATOU = S('どうもありがとうございます。', 'Terima kasih banyak sekali.', 'Thank you so much.')
DOUMO = S('どうも。', 'Terima kasih.', 'Thanks.')
DOUITASHI = S('いいえ、どういたしまして。', 'Sama-sama.', "You're welcome.")
GOMEN = S('ごめんなさい。', 'Maaf.', "I'm sorry.")
DAIJOUBU = S('だいじょうぶです。', 'Tidak apa-apa.', "I'm fine.")
SUMIMASEN = S('すみません。', 'Permisi.', 'Excuse me.')
DAIJOUBU_Q = S('だいじょうぶですか。', 'Kamu tidak apa-apa?', 'Are you okay?', [KA])
HAI_DAIJOUBU = S('はい、だいじょうぶです。', 'Ya, tidak apa-apa.', "Yes, I'm okay.")


@exam_extra
def _r_arigatou(s):
    reply(s, 'Kamu menolong temanmu. Dia bilang:', 'You helped your friend. They say:',
          ARIGATOU_S, DOUITASHI, [GOMEN, OHAYOU])


@exam_extra
def _r_gomen(s):
    reply(s, 'Temanmu tidak sengaja menyenggolmu. Kamu tidak apa-apa:',
          "Your friend bumps into you by accident. You're fine:",
          GOMEN, DAIJOUBU, [ARIGATOU_K, IRASSHAI])


lesson(
    lambda: sesi(new=[arigatou, doumo, douitashimashite],
                 sents=[ARIGATOU_S, DOUMO_ARIGATOU, DOUMO, DOUITASHI, ARIGATOU_K]),
    lambda: sesi(new=[gomennasai, daijoubu],
                 sents=[GOMEN, DAIJOUBU, SUMIMASEN, DAIJOUBU_Q, HAI_DAIJOUBU, DOUITASHI]),
    lambda: sesi(sents=[ARIGATOU_S, DOUITASHI, GOMEN, DAIJOUBU, DOUMO_ARIGATOU, SUMIMASEN, KONBAN],
                 extra=[_r_arigatou]),
)

# ---------- Pelajaran 3: selamat makan ----------
itadaki = word('itadakimasu', 'いただきます', meaning='selamat makan', english="let's eat (said before eating)",
               pos='exp')
gochisou = word('gochisousama', 'ごちそうさまでした', meaning='terima kasih atas makanannya',
                english='thank you for the meal', pos='exp', romaji='gochisōsama deshita')
hashi = word('hashi', 'はし', meaning='sumpit', english='chopsticks', emoji='🥢')
okawari = word('okawari', 'おかわり', 'おかわり', 'tambah lagi (makanan)', 'second helping', pos='exp')

ITADAKI = S('いただきます。', 'Selamat makan.', "Let's eat.")
GOCHISOU = S('ごちそうさまでした。', 'Terima kasih atas makanannya.', 'Thanks for the meal.')
HASHI_KU = S('はしをください。', 'Saya minta sumpit.', "I'd like chopsticks.", [KU])
OKAWARI = S('おかわり、おねがいします。', 'Minta tambah lagi.', 'Seconds, please.')
SUMI_HASHI = S('すみません、はしをください。', 'Permisi, saya minta sumpit.', "Excuse me, I'd like chopsticks.", [KU])
GOHAN_OKAWARI = S('ごはん、おかわり。', 'Nasinya tambah lagi.', 'More rice, please.')


@exam_extra
def _s_itadaki(s):
    scene(s, 'Makanan sudah di meja. Sebelum makan, kamu bilang:', 'The food is on the table. Before eating, you say:',
          ITADAKI, [GOCHISOU, OYASUMI])


@exam_extra
def _s_gochisou(s):
    scene(s, 'Kamu selesai makan di rumah teman. Kamu bilang:', "You finish eating at a friend's house. You say:",
          GOCHISOU, [ITADAKI, KONNICHIWA])


lesson(
    lambda: sesi(new=[itadaki, gochisou], sents=[ITADAKI, GOCHISOU, OISHII, HAI_OISHII, ARIGATOU_S],
                 extra=[_s_itadaki]),
    lambda: sesi(new=[hashi, okawari], sents=[HASHI_KU, OKAWARI, SUMI_HASHI, GOHAN_OKAWARI, ITADAKI],
                 extra=[_s_gochisou]),
    lambda: sesi(sents=[ITADAKI, GOCHISOU, SUMI_HASHI, OKAWARI, SUSHI_OISHII, DOUMO, IRASSHAI],
                 extra=[_s_itadaki, _s_gochisou]),
)

# ---------- Pelajaran 4: apa kabar? ----------
genki = adj_na('genki', 'げんき', meaning='sehat, baik', english='well, healthy')
matane = word('matane', 'またね', 'またね', 'sampai nanti', 'see you', pos='exp')

GENKI_Q = S('げんきですか。', 'Apa kabar?', 'How are you?', [KA])
HAI_GENKI = S('はい、げんきです。', 'Baik.', "I'm well.")
MATANE = S('またね。', 'Sampai nanti.', 'See you.')
OHA_GENKI = S('おはようございます。げんきですか。', 'Selamat pagi. Apa kabar?', 'Good morning. How are you?', [KA])
KON_GENKI = S('こんにちは。げんきですか。', 'Halo. Apa kabar?', 'Hello. How are you?', [KA])
ARIGATOU_MATANE = S('ありがとう。またね。', 'Makasih. Sampai nanti.', 'Thanks. See you.')


@exam_extra
def _r_genki(s):
    reply(s, 'Temanmu menyapa di jalan. Kamu sehat:', "Your friend greets you on the street. You're doing well:",
          KON_GENKI, HAI_GENKI, [GOMEN, ITADAKI])


@exam_extra
def _r_ohayou(s):
    reply(s, 'Pagi hari, tetanggamu menyapa:', 'In the morning, your neighbor greets you:',
          OHAYOU, OHAYOU, [KONBAN, OYASUMI])


@exam_extra
def _s_oyasumi(s):
    scene(s, 'Sudah malam dan kamu mau tidur. Kamu bilang ke keluargamu:',
          "It's late and you're going to bed. You say to your family:",
          OYASUMI, [OHAYOU, ITADAKI])


lesson(
    lambda: sesi(new=[genki, matane], sents=[GENKI_Q, HAI_GENKI, MATANE, OHA_GENKI, KON_GENKI, SAYOUNARA],
                 extra=[_r_genki]),
    lambda: sesi(sents=[OHA_GENKI, HAI_GENKI, ARIGATOU_MATANE, KONBAN, OYASUMI, DOUITASHI, GOMEN, DAIJOUBU],
                 extra=[_r_ohayou, _s_oyasumi]),
    lambda: sesi(sents=[KON_GENKI, HAI_GENKI, ARIGATOU_S, DOUITASHI, ITADAKI, GOCHISOU, MATANE, SUMI_OCHA],
                 extra=[_r_genki, _r_arigatou, _r_gomen]),
)
end_unit()

stage_exam(1)
checkpoint(1)
