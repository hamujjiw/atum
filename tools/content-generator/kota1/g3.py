# Kota 1 (Fukuoka) baru, Tahap 3 "Makan dan Minum": Unit 5 (minum apa?) dan Unit 6 (makan di kedai).
from core import *
from g1 import (SAN, KA, HAI_SOU, SOU_KA, IIE_CHIGAU, SUMIMASEN, ARIGATOU_S, DOUMO_ARIGATOU, DOUITASHI, MOUICHIDO,
                WAKARIMASHITA, GOMEN, DAIJOUBU)
from g2 import WD, JA, MO, KOCHIRAKOSO, NIHONGO_SUKOSHI

stage(30, 'Makan dan Minum', 'Food and Drinks',
      'Memesan minuman dan makanan, bertanya "ini apa?", dan bilang enak.',
      'Order drinks and food, ask "what is this?", and say it tastes good.', 'pencicip-kedai')

KU = pattern('wo-kudasai', 'Nをください', 'Saya minta N', 'N, please', 'みずをください')
KORE = pattern('kore', 'これ、それ、あれ', 'ini, itu, yang di sana itu', 'this, that, that over there', 'これはおちゃです')
spare('を', KU)
spare('は', KORE)

# =====================================================================================================
unit('f-u5', 30, 'Minum Apa?', 'Something to Drink?',
     'Memesan minuman dan bertanya "ini apa?"',
     'Order drinks and ask "what is this?"', [
         ('Menyebut minuman', 'Name drinks', 'pola'),
         ('Memesan minuman', 'Order a drink', 'pola'),
         ('Bertanya "ini apa?"', 'Ask "what is this?"', 'pola'),
         ('Praktik: di kafe', 'Practice: at a cafe', 'cerita'),
     ])
collect('ぎゅうにゅう', '🥛', 'susu', 'milk')

# ---------- Paw 1: menyebut minuman ----------
mizu = word('mizu', 'みず', pos='n')
ocha = word('ocha', 'おちゃ', pos='n')
koohii = word('koohii', 'コーヒー', pos='n')
juusu = word('juusu', 'ジュース', pos='n')
nomimono = word('nomimono', 'のみもの', meaning='minuman', english='drink', emoji='🥤', pos='n')

MIZU_ONEGAI = S('みず、おねがいします。', 'Tolong airnya.', 'Water, please.')
OCHA_ONEGAI = S('おちゃ、おねがいします。', 'Tolong tehnya.', 'Tea, please.')
KOOHII_ONEGAI = S('コーヒー、おねがいします。', 'Tolong kopinya.', 'Coffee, please.')
SUMI_MIZU = S('すみません、みず、おねがいします。', 'Permisi, tolong airnya.', 'Excuse me, water, please.')
OCHA_ARIGATOU = S('おちゃ、ありがとうございます。', 'Terima kasih tehnya.', 'Thank you for the tea.')
MIZU_ARIGATOU = S('みず、ありがとう。', 'Makasih airnya.', 'Thanks for the water.')
SUMI_KOOHII = S('すみません、コーヒー、おねがいします。', 'Permisi, tolong kopinya.', 'Excuse me, coffee, please.')
JUUSU_ONEGAI = S('ジュース、おねがいします。', 'Tolong jusnya.', 'Juice, please.')
NOMIMONO_Q = S('のみものは？', 'Minumnya apa?', 'Anything to drink?')
JUUSU_ARIGATOU = S('ジュース、どうもありがとうございます。', 'Terima kasih banyak jusnya.', 'Thank you so much for the juice.')
SUMI_NOMIMONO = S('すみません、のみものは？', 'Permisi, minumnya apa?', 'Excuse me, anything to drink?')
KOOHII_ARIGATOU = S('コーヒー、ありがとう。', 'Makasih kopinya.', 'Thanks for the coffee.')

T_THIRSTY = SC('Di restoran, kamu haus. Kamu memanggil pelayan dan minta air. Kamu bilang ...',
               "At a restaurant you're thirsty. You call the server and ask for water. You say ...",
               SUMI_MIZU, [OCHA_ARIGATOU, MIZU_ARIGATOU])
T_WHAT_DRINK = R('Pelayan bertanya. Kamu mau jus:', 'The server asks. You want juice:',
                 NOMIMONO_Q, JUUSU_ONEGAI, [KOOHII_ARIGATOU, OCHA_ARIGATOU])
T_TEA_THANKS = SC('Bu Yamada membuatkanmu teh. Kamu bilang ...', 'Ms. Yamada makes you some tea. You say ...',
                  OCHA_ARIGATOU, [OCHA_ONEGAI, MIZU_ARIGATOU])

lesson(
    lambda: sesi(new=[mizu, ocha, koohii],
                 sents=[MIZU_ONEGAI, OCHA_ONEGAI, KOOHII_ONEGAI, SUMI_MIZU, OCHA_ARIGATOU, MIZU_ARIGATOU,
                        SUMI_KOOHII, KOOHII_ARIGATOU]),
    lambda: sesi(new=[juusu, nomimono],
                 sents=[JUUSU_ONEGAI, NOMIMONO_Q, JUUSU_ARIGATOU, SUMI_NOMIMONO, KOOHII_ONEGAI, MIZU_ARIGATOU],
                 tasks=[T_THIRSTY, T_WHAT_DRINK, T_TEA_THANKS]),
)

# ---------- Paw 2: memesan minuman ----------
keeki = word('keeki', 'ケーキ', pos='n')

MIZU_KU = S('みずをください。', 'Saya minta air.', "I'd like some water.", [KU])
OCHA_KU = S('おちゃをください。', 'Saya minta teh.', "I'd like some tea.", [KU])
KOOHII_KU = S('コーヒーをください。', 'Saya minta kopi.', "I'd like a coffee.", [KU])
JUUSU_KU = S('ジュースをください。', 'Saya minta jus.', "I'd like a juice.", [KU])
SUMI_OCHA_KU = S('すみません、おちゃをください。', 'Permisi, saya minta teh.', "Excuse me, I'd like some tea.", [KU])
SUMI_JUUSU_KU = S('すみません、ジュースをください。', 'Permisi, saya minta jus.', "Excuse me, I'd like a juice.", [KU])
KEEKI_KU = S('ケーキをください。', 'Saya minta kue.', "I'd like a piece of cake.", [KU])
SUMI_KEEKI_KU = S('すみません、ケーキをください。', 'Permisi, saya minta kue.', "Excuse me, I'd like a piece of cake.", [KU])
KEEKI_ONEGAI = S('ケーキ、おねがいします。', 'Tolong kuenya.', 'Cake, please.')

CARD_KU = card('N をください',
               'Untuk minta sesuatu dengan sopan, sebut barangnya, lalu をください. を di sini dibaca "o".',
               'To ask for something politely, say the thing, then をください. Here を is read "o".',
               [MIZU_KU, OCHA_KU])

T_ORDER_COFFEE = SC('Di kafe, kamu mau kopi. Kamu bilang ke pelayan ...', 'At a cafe you want a coffee. You tell the server ...',
                    KOOHII_KU, [KOOHII_ARIGATOU, OCHA_KU])
T_ORDER_CAKE = SC('Di kafe, kamu mau kue. Kamu bilang ke pelayan ...',
                  'At a cafe you want cake. You tell the server ...',
                  SUMI_KEEKI_KU, [SUMI_OCHA_KU, OCHA_ARIGATOU])
T_TEA_PLEASE = SC('Kamu lebih suka teh daripada kopi. Kamu bilang ...', 'You would rather have tea than coffee. You say ...',
                  SUMI_OCHA_KU, [SUMI_JUUSU_KU, KOOHII_KU])

lesson(
    lambda: sesi(card=CARD_KU,
                 sents=[MIZU_KU, OCHA_KU, KOOHII_KU, JUUSU_KU, SUMI_OCHA_KU, SUMI_JUUSU_KU, KOOHII_ONEGAI]),
    lambda: sesi(new=[keeki],
                 sents=[KEEKI_KU, KEEKI_ONEGAI, SUMI_KEEKI_KU, JUUSU_KU, MIZU_KU, OCHA_ONEGAI, SUMI_KOOHII,
                        JUUSU_ONEGAI, KOOHII_ARIGATOU],
                 tasks=[T_ORDER_COFFEE, T_ORDER_CAKE, T_TEA_PLEASE]),
)

# ---------- Paw 3: bertanya "ini apa?" ----------
kore = word('kore', 'これ', pos='n')
sore = word('sore', 'それ', pos='n')
nan = word('nan', 'なん', pos='n')
menyuu = word('menyuu', 'メニュー', pos='n')

KORE_OCHA = S('これはおちゃです。', 'Ini adalah teh.', 'This is tea.', [KORE, WD])
SORE_KOOHII_Q = S('それはコーヒーですか。', 'Apakah itu kopi?', 'Is that coffee?', [KORE, WD, KA])
HAI_KOOHII = S('はい、コーヒーです。', 'Ya, kopi.', "Yes, it's coffee.",
               context=('Jawaban untuk "Apakah itu kopi?"', 'Answer to "Is that coffee?"'))
KORE_MIZU_Q = S('これはみずですか。', 'Apakah ini air?', 'Is this water?', [KORE, WD, KA])
IIE_OCHA = S('いいえ、おちゃです。', 'Bukan, teh.', "No, it's tea.",
             context=('Jawaban untuk "Apakah itu kopi?"', 'Answer to "Is that coffee?"'))
SORE_JUUSU = S('それはジュースです。', 'Itu adalah jus.', "That's juice.", [KORE, WD])
KORE_NOT_KOOHII = S('これはコーヒーじゃないです。', 'Ini bukan kopi.', "This isn't coffee.", [KORE, WD, JA])
KORE_KU = S('これをください。', 'Saya minta ini.', "I'd like this one.", [KORE, KU])
SORE_KU = S('それをください。', 'Saya minta itu.', "I'd like that one.", [KORE, KU])
KORE_NAN = S('これはなんですか。', 'Ini apa?', 'What is this?', [KORE, WD, KA])
SORE_NAN = S('それはなんですか。', 'Itu apa?', 'What is that?', [KORE, WD, KA])
SUMI_KORE_NAN = S('すみません、これはなんですか。', 'Permisi, ini apa?', 'Excuse me, what is this?', [KORE, WD, KA])
KORE_MENYUU = S('これはメニューです。', 'Ini adalah menu.', 'This is the menu.', [KORE, WD])
MENYUU_KU = S('メニューをください。', 'Saya minta menu.', "Could I have the menu?", [KU])
SUMI_MENYUU = S('すみません、メニュー、おねがいします。', 'Permisi, tolong menunya.', 'Excuse me, the menu, please.')

CARD_KORE = card('これ、それ',
                 'これ untuk benda di dekatmu, それ untuk benda di dekat lawan bicara. これは おちゃです: '
                 'ini adalah teh.',
                 'これ is for things near you, それ is for things near the person you are talking to. '
                 'これは おちゃです: this is tea.',
                 [KORE_OCHA, SORE_KOOHII_Q])
WHY_KORE = ('これ untuk benda di dekatmu, それ untuk benda di dekat lawan bicara.',
            'これ is for things near you, それ is for things near the person you are talking to.')
KORE_OCHA.why = SORE_KOOHII_Q.why = KORE_MIZU_Q.why = SORE_JUUSU.why = WHY_KORE
KORE_KU.why = SORE_KU.why = KORE_NAN.why = SORE_NAN.why = WHY_KORE
en(*WHY_KORE)

T_WHAT_THIS = SC('Di meja ada minuman yang kamu tidak kenal. Kamu bertanya ke pelayan ...',
                 "There's a drink on the table you don't recognize. You ask the server ...",
                 SUMI_KORE_NAN, [KORE_KU, KORE_MENYUU])
T_ITS_TEA = R('Kamu memegang gelas teh. Temanmu menunjuknya dan bertanya:',
              'You are holding a glass of tea. Your friend points at it and asks:',
              SORE_KOOHII_Q, IIE_OCHA, [HAI_SOU, SOU_KA])
T_MENU = SC('Kamu baru duduk di kafe dan butuh menu. Kamu bilang ...', 'You just sat down at a cafe and need the menu. You say ...',
            SUMI_MENYUU, [KORE_MENYUU, SUMI_KORE_NAN])
T_POINT = SC('Kamu menunjuk kue di etalase dekat penjual. Kamu bilang ...',
             'You point at a cake in the display near the shop clerk. You say ...',
             SORE_KU, [SORE_NAN, KEEKI_ONEGAI])

lesson(
    lambda: sesi(new=[kore, sore], card=CARD_KORE,
                 sents=[KORE_OCHA, SORE_KOOHII_Q, HAI_KOOHII, KORE_MIZU_Q, IIE_OCHA, SORE_JUUSU, KORE_KU, SORE_KU,
                        KORE_NOT_KOOHII]),
    lambda: sesi(new=[nan, menyuu],
                 sents=[KORE_NAN, SORE_NAN, SUMI_KORE_NAN, KORE_MENYUU, MENYUU_KU, HAI_KOOHII, KORE_KU],
                 tasks=[T_WHAT_THIS, T_ITS_TEA, T_MENU, T_POINT]),
)

# ---------- Paw 4: praktik, di kafe ----------
irasshai = word('irasshaimase', 'いらっしゃいませ', pos='exp')
douzo = word('douzo', 'どうぞ', pos='exp', romaji='dōzo')

IRASSHAI = S('いらっしゃいませ。', 'Selamat datang.', 'Welcome.')
DOUZO = S('どうぞ。', 'Silakan.', 'Here you go.')
MENYUU_DOUZO = S('メニュー、どうぞ。', 'Silakan, menunya.', "Here's the menu.")
KOOHII_DOUZO = S('コーヒー、どうぞ。', 'Silakan, kopinya.', "Here's your coffee.")
HAI_DOUZO = S('はい、どうぞ。', 'Ya, silakan.', 'Sure, here you go.')

P_ENTER = R('Kamu masuk kafe. Pelayan bilang:', 'You walk into a cafe. The server says:',
            IRASSHAI, SUMI_MENYUU, [DOUITASHI, KOCHIRAKOSO])
P_ORDER = R('Pelayan membawa menu. Kamu mau kopi:', 'The server brings the menu. You want coffee:',
            NOMIMONO_Q, KOOHII_KU, [KORE_MENYUU, KOOHII_ARIGATOU])
P_WHAT = SC('Di menu ada gambar minuman yang aneh. Kamu menunjuknya dan bertanya ...',
            "There's a picture of a strange drink on the menu. You point at it and ask ...",
            KORE_NAN, [KORE_KU, KORE_MIZU_Q])
P_ITS_JUICE = R('Temanmu menunjuk gelasmu dan bertanya. Isinya jus:', 'Your friend points at your glass and asks. It has juice:',
                SORE_NAN, S('これはジュースです。', 'Ini adalah jus.', 'This is juice.', [KORE, WD]),
                [SORE_JUUSU, IIE_OCHA])
P_SERVED = R('Pelayan membawa kopimu:', 'The server brings your coffee:', KOOHII_DOUZO, ARIGATOU_S,
             [DOUITASHI, KOCHIRAKOSO])
P_GIVE = SC('Temanmu minta tisu. Kamu memberikannya dan bilang ...', 'Your friend asks for a tissue. You hand it over and say ...',
            HAI_DOUZO, [ARIGATOU_S, SUMIMASEN])
P_WATER_TOO = SC('Kopinya sudah datang. Kamu juga mau air. Kamu bilang ke pelayan ...',
                 'Your coffee has arrived. You want some water too. You tell the server ...',
                 S('すみません、みずもください。', 'Permisi, saya minta air juga.', "Excuse me, could I have some water too?",
                   [KU, MO]), [MIZU_ARIGATOU, KORE_MIZU_Q])
P_NOT_COFFEE = R('Pelayan menaruh minuman di depanmu dan bertanya. Kamu pesan teh, bukan kopi:',
                 "The server puts a drink in front of you and asks. You ordered tea, not coffee:",
                 SORE_KOOHII_Q,
                 IIE_OCHA, [HAI_SOU, HAI_KOOHII])


def cafe_practice():
    practice = sesi(new=[douzo],
                    sents=[DOUZO, MENYUU_DOUZO, KOOHII_DOUZO, HAI_DOUZO, KEEKI_KU, JUUSU_ARIGATOU],
                    tasks=[P_SERVED, P_GIVE, P_WATER_TOO, P_NOT_COFFEE, T_MENU, T_TEA_THANKS])
    practice['fixedOrder'] = True
    for q in practice['questions']:
        if q['type'] == 'L02' and q['audioText'] == DOUZO.audio:
            q.update(audioText=MIZU_KU.audio, items=MIZU_KU.items,
                     choices=[MIZU_KU.jp, OCHA_KU.jp, KOOHII_KU.jp],
                     answer=MIZU_KU.jp)
        elif q['type'] == 'L06' and q['prompt'].get('id') == MENYUU_KU.id:
            q['distractors'] = [ITEMS[koohii]['jp']]
        elif q.get('answer') == 'すみません、みずもください。':
            q['explanation'] = 'Partikel setelah kata air berarti “juga”. Kamu minta air tanpa mengganti pesanan.'
            en(q['explanation'], 'The particle after water means “too”. You are adding water, not changing your order.')
        elif q.get('answer') == IIE_OCHA.jp and q.get('prompt', {}).get('jp') == SORE_KOOHII_Q.jp:
            q['explanation'] = 'Jawab “bukan”, lalu sebutkan teh agar pelayan tahu minuman yang kamu pesan.'
            en(q['explanation'], 'Say “no”, then name the tea so the server knows what you ordered.')
    return practice


lesson(
    lambda: sesi(new=[irasshai],
                 sents=[IRASSHAI, SUMI_MENYUU, NOMIMONO_Q, KEEKI_ONEGAI, SORE_NAN, OCHA_KU, MIZU_ONEGAI],
                 tasks=[P_ENTER, P_ORDER, P_WHAT, P_ITS_JUICE, T_THIRSTY, T_ORDER_CAKE]),
    cafe_practice,
)
OUT['units']['f-u5']['cafe'] = {
    'practice': {'audioText': NOMIMONO_Q.audio, 'line': NOMIMONO_Q.jp, 'drink': ocha},
    'delayed': {'audioText': MENYUU_DOUZO.audio, 'line': MENYUU_DOUZO.jp, 'drink': mizu},
    'drinks': [mizu, ocha, koohii, juusu],
}
end_unit()

# =====================================================================================================
unit('f-u6', 30, 'Makan di Kedai', 'Eating Out',
     'Memesan makanan, bilang enak, dan berterima kasih atas makanannya',
     'Order food, say it tastes good, and thank the cook', [
         ('Menyebut makanan', 'Name foods', 'pola'),
         ('Sebelum dan sesudah makan', 'Before and after eating', 'pola'),
         ('Bilang enak', 'Say it tastes good', 'pola'),
         ('Praktik: di kedai udon', 'Practice: at an udon shop', 'cerita'),
     ])
# Kata makanan Fukuoka lama yang tidak dibutuhkan situasi paw: tetap di tab Kata (Pedoman G39).
collect('にく', '🍖', 'daging', 'meat')
collect('さかな', '🐟', 'ikan', 'fish')
collect('たまご', '🥚', 'telur', 'egg')
collect('みそしる', '🥣', 'sup miso', 'miso soup')

# ---------- Paw 1: menyebut makanan ----------
gohan = word('gohan', 'ごはん', pos='n')
sushi = word('sushi', 'すし', pos='n')
udon = word('udon', 'うどん', pos='n')
raamen = word('raamen', 'ラーメン', pos='n')

GOHAN_KU = S('ごはんをください。', 'Saya minta nasi.', "I'd like some rice.", [KU])
SUSHI_ONEGAI = S('すし、おねがいします。', 'Tolong sushinya.', 'Sushi, please.')
UDON_KU = S('うどんをください。', 'Saya minta udon.', "I'd like udon.", [KU])
KORE_SUSHI_Q = S('これはすしですか。', 'Apakah ini sushi?', 'Is this sushi?', [KORE, WD, KA])
KORE_UDON = S('これはうどんです。', 'Ini adalah udon.', 'This is udon.', [KORE, WD])
SORE_GOHAN_Q = S('それはごはんですか。', 'Apakah itu nasi?', 'Is that rice?', [KORE, WD, KA])
SUMI_UDON = S('すみません、うどん、おねがいします。', 'Permisi, tolong udonnya.', 'Excuse me, udon, please.')
KORE_NOT_SUSHI = S('これはすしじゃないです。', 'Ini bukan sushi.', "This isn't sushi.", [KORE, WD, JA])
GOHAN_SUKOSHI = S('ごはんはすこし、おねがいします。', 'Nasinya sedikit saja, ya.', 'Just a little rice, please.')
RAAMEN_KU = S('ラーメンをください。', 'Saya minta ramen.', "I'd like ramen.", [KU])
SUMI_RAAMEN = S('すみません、ラーメン、おねがいします。', 'Permisi, tolong ramennya.', 'Excuse me, ramen, please.')
KORE_RAAMEN_Q = S('これはラーメンですか。', 'Apakah ini ramen?', 'Is this ramen?', [KORE, WD, KA])
IIE_UDON = S('いいえ、うどんです。', 'Bukan, udon.', "No, it's udon.",
             context=('Jawaban untuk "Apakah ini ramen?"', 'Answer to "Is this ramen?"'))
RAAMEN_SORE = S('ラーメンはそれです。', 'Ramennya yang itu.', 'The ramen is that one.', [KORE, WD])
RAAMEN_SORE.why = WHY_KORE

T_ORDER_UDON = SC('Di kedai, kamu mau makan udon. Kamu memanggil pelayan ...',
                  'At a food stall, you want udon. You call the server ...',
                  SUMI_UDON, [KORE_UDON, OCHA_ARIGATOU])
T_NOT_RAMEN = R('Temanmu menunjuk mangkukmu. Isinya udon:', 'Your friend points at your bowl. It has udon in it:',
                S('それはラーメンですか。', 'Apakah itu ramen?', 'Is that ramen?', [KORE, WD, KA]), IIE_UDON,
                [HAI_SOU, SOU_KA])
T_RAMEN = SC('Kamu lapar dan ingin ramen. Kamu bilang ke pelayan ...', "You're hungry and want ramen. You tell the server ...",
             RAAMEN_KU, [KORE_RAAMEN_Q, RAAMEN_SORE])

lesson(
    lambda: sesi(new=[gohan, sushi, udon],
                 sents=[GOHAN_KU, SUSHI_ONEGAI, UDON_KU, KORE_SUSHI_Q, KORE_UDON, SORE_GOHAN_Q, SUMI_UDON,
                        KORE_NOT_SUSHI, GOHAN_SUKOSHI]),
    lambda: sesi(new=[raamen],
                 sents=[RAAMEN_KU, SUMI_RAAMEN, KORE_RAAMEN_Q, IIE_UDON, RAAMEN_SORE, SUSHI_ONEGAI],
                 tasks=[T_ORDER_UDON, T_NOT_RAMEN, T_RAMEN]),
)

# ---------- Paw 2: sebelum dan sesudah makan ----------
itadaki = word('itadakimasu', 'いただきます', pos='exp')
gochi = word('gochisousama', 'ごちそうさまでした', pos='exp', romaji='gochisōsama deshita')
hashi = word('hashi', 'はし', pos='n')

ITADAKI = S('いただきます。', 'Selamat makan.', "Let's eat.")
GOCHI = S('ごちそうさまでした。', 'Terima kasih atas makanannya.', 'Thank you for the meal.')
HAI_ITADAKI = S('はい、いただきます。', 'Ya, selamat makan.', "Okay, let's eat.")
Y_GOCHI = S('やまださん、ごちそうさまでした。', 'Bu Yamada, terima kasih atas makanannya.',
            'Ms. Yamada, thank you for the meal.', [SAN])
GOCHI_ARIGATOU = S('ごちそうさまでした。ありがとうございます。', 'Terima kasih atas makanannya. Terima kasih banyak.',
                   'Thank you for the meal. Thank you so much.')
UDON_ITADAKI = S('うどん、いただきます。', 'Udonnya, saya makan, ya.', "I'll dig into the udon.")
HASHI_KU = S('はしをください。', 'Saya minta sumpit.', "Could I have some chopsticks?", [KU])
SUMI_HASHI = S('すみません、はし、おねがいします。', 'Permisi, tolong sumpitnya.', 'Excuse me, chopsticks, please.')
HASHI_DOUZO = S('はし、どうぞ。', 'Silakan, sumpitnya.', "Here are your chopsticks.")
KORE_HASHI_Q = S('これははしですか。', 'Apakah ini sumpit?', 'Are these chopsticks?', [KORE, WD, KA])

T_BEFORE = SC('Ramen panas sudah di depanmu. Sebelum makan, kamu bilang ...',
              'A hot bowl of ramen is in front of you. Before you eat, you say ...',
              ITADAKI, [GOCHI, DOUITASHI])
T_AFTER = SC('Kamu selesai makan malam di rumah Bu Yamada. Kamu bilang ...',
             "You've finished dinner at Ms. Yamada's house. You say ...",
             Y_GOCHI, [ITADAKI, IRASSHAI])
T_NO_HASHI = SC('Makananmu datang, tapi tidak ada sumpit. Kamu bilang ke pelayan ...',
                "Your food arrives, but there are no chopsticks. You tell the server ...",
                SUMI_HASHI, [HASHI_DOUZO, KORE_HASHI_Q])

lesson(
    lambda: sesi(new=[itadaki, gochi],
                 sents=[ITADAKI, GOCHI, HAI_ITADAKI, Y_GOCHI, GOCHI_ARIGATOU, UDON_ITADAKI, KORE_UDON]),
    lambda: sesi(new=[hashi],
                 sents=[HASHI_KU, SUMI_HASHI, HASHI_DOUZO, KORE_HASHI_Q, HAI_ITADAKI, GOCHI_ARIGATOU],
                 tasks=[T_BEFORE, T_AFTER, T_NO_HASHI]),
)

# ---------- Paw 3: bilang enak ----------
oishii = adj_i('oishii', 'おいしい')
maamaa = word('maamaa', 'まあまあ', meaning='lumayan', english='so-so, not bad', pos='adv')

OISHII = S('おいしいです。', 'Enak.', "It's tasty.")
UDON_OISHII = S('うどんはおいしいです。', 'Udonnya enak.', 'The udon is tasty.', [WD])
OISHII_Q = S('おいしいですか。', 'Apakah enak?', 'Is it tasty?', [KA])
HAI_OISHII = S('はい、おいしいです。', 'Ya, enak.', "Yes, it's tasty.")
KORE_OISHII = S('これはおいしいです。', 'Ini enak.', 'This is tasty.', [KORE, WD])
RAAMEN_OISHII_Q = S('ラーメンはおいしいですか。', 'Apakah ramennya enak?', 'Is the ramen good?', [WD, KA])
SUSHI_OISHII = S('すしはおいしいです。', 'Sushinya enak.', 'The sushi is tasty.', [WD])
KEEKI_OISHII = S('ケーキ、おいしいです。', 'Kuenya enak.', 'The cake is tasty.')
MAAMAA = S('まあまあです。', 'Lumayan.', "It's not bad.")
HAI_MAAMAA = S('はい、まあまあです。', 'Ya, lumayan.', "Yeah, it's not bad.")
KOOHII_MAAMAA = S('コーヒーはまあまあです。', 'Kopinya lumayan.', 'The coffee is so-so.', [WD])
SORE_OISHII_Q = S('それはおいしいですか。', 'Apakah itu enak?', 'Is that tasty?', [KORE, WD, KA])
KORE_OISHII.why = SORE_OISHII_Q.why = WHY_KORE

T_TASTY = R('Pemilik kedai bertanya. Ramennya memang enak:', "The stall owner asks. The ramen really is good:",
            OISHII_Q, HAI_OISHII, [IIE_CHIGAU, MAAMAA])
T_SOSO = R('Temanmu bertanya. Kopinya biasa saja:', "Your friend asks. The coffee is just okay:",
           S('コーヒーはおいしいですか。', 'Apakah kopinya enak?', 'Is the coffee good?', [WD, KA]), HAI_MAAMAA,
           [HAI_OISHII, IIE_CHIGAU])
T_ASK_TASTE = SC('Temanmu makan kue baru. Kamu ingin tahu rasanya. Kamu bertanya ...',
                 "Your friend is eating a new kind of cake. You want to know how it is. You ask ...",
                 SORE_OISHII_Q, [KORE_OISHII, KEEKI_OISHII])

lesson(
    lambda: sesi(new=[oishii],
                 sents=[OISHII, UDON_OISHII, OISHII_Q, HAI_OISHII, KORE_OISHII, RAAMEN_OISHII_Q, SUSHI_OISHII,
                        KEEKI_OISHII, SUMI_RAAMEN, HASHI_DOUZO, KORE_HASHI_Q, GOCHI]),
    lambda: sesi(new=[maamaa],
                 sents=[MAAMAA, HAI_MAAMAA, KOOHII_MAAMAA, SORE_OISHII_Q, SUSHI_OISHII, GOHAN_KU, SUMI_HASHI,
                        GOCHI_ARIGATOU, RAAMEN_KU, SUSHI_ONEGAI],
                 tasks=[T_TASTY, T_SOSO, T_ASK_TASTE]),
)

# ---------- Paw 4: praktik, di kedai udon ----------
okawari = word('okawari', 'おかわり', pos='n')
onaka = word('onakaippai', 'おなかいっぱい', meaning='kenyang', english='full (from eating)', pos='exp',
             romaji='onaka ippai')

OKAWARI = S('おかわり、おねがいします。', 'Tolong tambah lagi.', 'Another helping, please.')
SUMI_OKAWARI = S('すみません、おかわり、おねがいします。', 'Permisi, tolong tambah lagi.', 'Excuse me, another helping, please.')
OKAWARI_Q = S('おかわりは？', 'Mau tambah lagi?', 'Would you like more?')
ONAKA = S('おなかいっぱいです。', 'Saya sudah kenyang.', "I'm full.")
IIE_ONAKA = S('いいえ、おなかいっぱいです。', 'Tidak, saya sudah kenyang.', "No, I'm full.")
ONAKA_GOCHI = S('おなかいっぱいです。ごちそうさまでした。', 'Saya sudah kenyang. Terima kasih atas makanannya.',
                "I'm full. Thank you for the meal.")
HAI_OKAWARI = S('はい、おねがいします。', 'Ya, mau.', 'Yes, please.')

P_WELCOME = R('Kamu masuk kedai udon. Pemiliknya bilang:', 'You walk into an udon shop. The owner says:',
              IRASSHAI, SUMI_UDON, [GOCHI, ITADAKI])
P_START = SC('Udonmu datang. Sebelum makan, kamu bilang ...', 'Your udon arrives. Before eating, you say ...',
             HAI_ITADAKI, [GOCHI_ARIGATOU, SUMI_HASHI])
P_MORE = SC('Udonnya enak sekali, dan kamu mau tambah. Kamu bilang ...',
            "The udon is great, and you want more. You say ...", SUMI_OKAWARI, [OKAWARI_Q, GOCHI])
P_FULL = R('Pemilik kedai menawarkan tambahan. Kamu sudah kenyang:',
           "The owner offers you more. You're already full:", OKAWARI_Q, IIE_ONAKA, [HAI_OKAWARI, HAI_OISHII])
P_YES_MORE = R('Pemilik kedai menawarkan tambahan. Kamu masih lapar:',
               'The owner offers you more. You are still hungry:', OKAWARI_Q, HAI_OKAWARI, [IIE_ONAKA, MAAMAA])
P_TASTY = R('Pemilik kedai bertanya:', 'The owner asks:', OISHII_Q, HAI_OISHII, [GOCHI, IIE_CHIGAU])
P_LEAVE = SC('Kamu selesai makan dan mau pulang. Kamu bilang ke pemilik kedai ...',
             "You've finished eating and are leaving. You tell the owner ...",
             ONAKA_GOCHI, [ITADAKI, OKAWARI])
P_WHAT_DISH = SC('Tanyakan ke pemilik kedai nama makanan di meja sebelah:',
                 "At the next table there's a dish you don't recognize. You ask the owner ...",
                 S('すみません、それはなんですか。', 'Permisi, itu apa?', 'Excuse me, what is that?', [KORE, WD, KA]),
                 [KORE_OISHII, UDON_ITADAKI])

lesson(
    lambda: sesi(new=[okawari],
                 sents=[OKAWARI, SUMI_OKAWARI, OKAWARI_Q, HAI_OKAWARI, KORE_SUSHI_Q, RAAMEN_OISHII_Q],
                 tasks=[P_WELCOME, P_START, P_MORE, P_TASTY, P_WHAT_DISH, T_NO_HASHI]),
    lambda: sesi(new=[onaka],
                 sents=[ONAKA, IIE_ONAKA, ONAKA_GOCHI, KEEKI_OISHII, SORE_GOHAN_Q, MAAMAA],
                 tasks=[P_FULL, P_YES_MORE, P_LEAVE, T_BEFORE, T_RAMEN, T_SOSO]),
)
end_unit()

stage_exam(30)
checkpoint(30)
