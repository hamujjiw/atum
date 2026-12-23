"""Simulasi JFT-Basic (docs/Rancangan_JFT_atum.md bagian 4): 48 soal per set, 12 per bagian, satu waktu 60 menit.

Bentuk soal dan pemeriksaannya sama dengan contoh gratis (jft.py). Semua soal buatan atum, bahannya Paw 1 sampai 96.
Menulis content/simulasi-jft.json.
"""

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from jft import LAST_PAW, dua, render, soal  # noqa: E402
from n5exam import ROOT, load_paws  # noqa: E402

MINUTES = 60
# Resminya hanya "sekitar 12 soal per bagian"; pembagian per jenis di sini pilihan atum.
PLAN = [
    ('kosakata', [('artiKata', 3), ('konteks', 3), ('baca', 3), ('kanjiPas', 3)]),
    ('percakapan', [('pilih', 7), ('ungkapan', 5)]),
    ('mendengar', [('obrolan', 4), ('layanan', 4), ('pengumuman', 4)]),
    ('membaca', [('pesan', 6), ('info', 6)]),
]

SET_A = [
    # Huruf dan kosakata: arti kata
    soal('artiKata', ['ねつが あります', 'めが いたいです', 'あしが いたいです'], [26], ['ねつ'],
         dua('Gambarnya orang dengan termometer, jadi ねつが あります, "demam".',
             'The picture shows a thermometer, so it is ねつが あります, "to have a fever".'),
         picture='🤒', look=dua('Orang dengan termometer di mulut', 'A person with a thermometer in their mouth')),
    soal('artiKata', ['そうじします', 'りょうりします', 'うんてんします'], [65], ['そうじ'],
         dua('Sapu dipakai untuk そうじします, "bersih-bersih".', 'A broom is for そうじします, "to clean".'),
         picture='🧹', look=dua('Sapu', 'A broom')),
    soal('artiKata', ['かいちゅうでんとう', 'れいぞうこ', 'たいおんけい'], [88], ['かいちゅうでんとう'],
         dua('かいちゅうでんとう artinya "senter". Ini salah satu barang siaga bencana.',
             'かいちゅうでんとう means "flashlight". It belongs in an emergency kit.'),
         picture='🔦', look=dua('Senter', 'A flashlight')),
    # Pemakaian kata
    soal('konteks', ['けして', 'しめて', 'ならべて'], [31, 53], ['けす'],
         dua('電気を けす artinya "mematikan lampu". しめる dipakai untuk pintu atau jendela.',
             '電気を けす means "to turn off the light". しめる is for doors and windows.'),
         text='仕事が 終わったら、電気を（　）ください。'),
    soal('konteks', ['おとして', 'こわれて', 'おくれて'], [54], ['おとす'],
         dua('さいふを おとす artinya "menjatuhkan dompet", jadi perlu ke pos polisi. Kata lainnya tidak memakai を.',
             'さいふを おとす means "to drop your wallet", so off to the police box. The other words do not take を.'),
         text='さいふを（　）しまいました。こうばんへ 行きます。'),
    soal('konteks', ['おもい', 'かるい', 'やすい'], [37], ['おもい'],
         dua('Dibawa berdua karena おもい, "berat". Kebalikannya かるい, "ringan".',
             'Two people carry it because it is おもい, "heavy". The opposite is かるい, "light".'),
         text='この 荷物は（　）ので、二人で 持ちましょう。'),
    # Bacaan kanji
    soal('baca', ['びょういん', 'びよういん', 'びょうい'], [17], ['びょういん'],
         dua('病院 dibaca びょういん, "rumah sakit". びよういん dengan よ besar artinya "salon".',
             '病院 is read びょういん, "hospital". びよういん with a big よ means "hair salon".'),
         text='かぜを ひいたので、病院へ 行きます。', mark='病院'),
    soal('baca', ['にもつ', 'かもつ', 'にもの'], [23], ['にもつ'],
         dua('荷物 dibaca にもつ, "barang bawaan".', '荷物 is read にもつ, "luggage" or "goods".'),
         text='この 荷物を となりの 部屋へ はこんで ください。', mark='荷物'),
    soal('baca', ['しゅっぱつ', 'しゅつはつ', 'しゅっぱい'], [72], ['しゅっぱつ'],
         dua('出発 dibaca しゅっぱつ, "berangkat". Bunyi しゅつ dan はつ berubah saat digabung.',
             '出発 is read しゅっぱつ, "departure". The sounds しゅつ and はつ change when joined.'),
         text='バスの 出発は 八時です。', mark='出発'),
    # Arti dan pemakaian kanji
    soal('kanjiPas', ['送って', '起きて', '帰って'], [22], ['おくる'],
         dua('荷物を 送る artinya "mengirim barang". 起きる dan 帰る tidak memakai を untuk barang.',
             '荷物を 送る means "to send goods". 起きる and 帰る do not take を with goods.'),
         text='この 荷物を 国の 母に（　）ください。'),
    soal('kanjiPas', ['後', '前', '中'], [10, 42], ['うしろ'],
         dua('食べた 後で artinya "sesudah makan". Dengan 前 kata kerjanya bentuk kamus: 食べる 前に.',
             '食べた 後で means "after eating". 前 needs the dictionary form: 食べる 前に.'),
         text='この 薬は、ご飯を 食べた（　）で 飲んで ください。'),
    soal('kanjiPas', ['開いて', '歩いて', '着いて'], [15, 86], ['あく'],
         dua('店が 開いて いる artinya "tokonya buka".', '店が 開いて いる means "the store is open".'),
         text='あの 店は、夜 十一時まで（　）います。'),

    # Percakapan dan ungkapan: tata bahasa
    soal('pilih', ['とっても', 'とっては', 'とるのに', 'とりながら'], [32], ['とって'],
         dua('Bentuk て + も いいですか dipakai untuk minta izin.', 'The て form + も いいですか asks for permission.'),
         ask=dua('Miko dan Ace ada di museum. Pilih yang masuk ke kurung.',
                 'Miko and Ace are at a museum. Choose what fits the brackets.'),
         passage='ミコ：ここで 写真を（　）いいですか。\nエース：いいえ、ここは だめです。'),
    soal('pilih', ['来なければ', '来なくても', '来る まえに', '来た あとで'], [39], ['のまなければ'],
         dua('来なければ なりません artinya "harus datang".', '来なければ なりません means "must come".'),
         ask=dua('Manajer toko bicara dengan Ace. Pilih yang masuk ke kurung.',
                 'The store manager talks to Ace. Choose what fits the brackets.'),
         passage='店長：あしたは 七時までに（　）なりません。\nエース：はい、わかりました。'),
    soal('pilih', ['つかった', 'つかって', 'つかい', 'つかえば'], [41], ['けいけん'],
         dua('Bentuk た + ことが あります artinya "pernah".', 'The た form + ことが あります means "have done before".'),
         ask=dua('Miko mengajari Ace di tempat kerja. Pilih yang masuk ke kurung.',
                 'Miko is training Ace at work. Choose what fits the brackets.'),
         passage='ミコ：この きかいを（　）ことが ありますか。\nエース：いいえ、はじめてです。'),
    soal('pilih', ['どちら', 'どなた', 'どうして', 'どんな'], [21, 37], ['どちら'],
         dua('Untuk memilih satu dari dua hal, pakai どちら.', 'Use どちら to choose one of two things.'),
         ask=dua('Miko dan Ace mau ke stasiun. Pilih yang masuk ke kurung.',
                 'Miko and Ace are going to the station. Choose what fits the brackets.'),
         passage='ミコ：バスと 電車と、（　）が 早いですか。\nエース：電車の ほうが 早いですよ。'),
    soal('pilih', ['話し', '話す', '話して', '話した'], [52], ['ききながら'],
         dua('Sebelum ながら, kata kerja memakai bentuk ます tanpa ます: 話しながら, "sambil bicara".',
             'Before ながら, use the ます form without ます: 話しながら, "while talking".'),
         ask=dua('Manajer toko mengingatkan Ace. Pilih yang masuk ke kurung.',
                 'The store manager reminds Ace. Choose what fits the brackets.'),
         passage='店長：電話で（　）ながら、うんてんしないで ください。\nエース：はい、気を つけます。'),
    soal('pilih', ['止まったので', '止まったのに', '止まっても', '止まるまで'], [87], ['とまりました'],
         dua('ので menyebut sebab: keretanya berhenti, jadi Ace terlambat.',
             'ので gives the reason: the train stopped, so Ace was late.'),
         ask=dua('Ace datang terlambat. Pilih yang masuk ke kurung.',
                 'Ace arrives late. Choose what fits the brackets.'),
         passage='エース：すみません。電車が（　）、おくれました。\n店長：そうですか。だいじょうぶですよ。'),
    soal('pilih', ['入る', '入った', '入って', '入り'], [40], ['まえに'],
         dua('Sebelum 前に, kata kerja selalu bentuk kamus: 入る 前に, "sebelum masuk".',
             'Before 前に, always use the dictionary form: 入る 前に, "before entering".'),
         ask=dua('Mochi baru datang di asrama. Pilih yang masuk ke kurung.',
                 'Mochi has just come to the dorm. Choose what fits the brackets.'),
         passage='モチ：くつは ここで ぬぎますか。\nミコ：はい。部屋に（　）前に、ぬいで ください。'),
    # Ungkapan
    soal('ungkapan', ['おつかれさまでした', 'いただきます', 'はじめまして'], [66], ['おつかれさま'],
         dua('Ke teman kerja yang pulang duluan, balasnya おつかれさまでした.',
             'When a coworker leaves first, you answer おつかれさまでした.'),
         ask=dua('Miko pulang kerja duluan. Pilih ungkapan yang pas.',
                 'Miko leaves work first. Choose the best expression.'),
         passage='ミコ：おさきに しつれいします。\nエース：（　）。また あした。'),
    soal('ungkapan', ['いいえ、だいじょうぶです', 'はい、おねがいします', 'いいえ、ちがいます'], [23, 27], ['ふくろ'],
         dua('Mochi sudah bawa tas, jadi menolak dengan sopan: いいえ、だいじょうぶです.',
             'Mochi already has a bag, so the polite no is いいえ、だいじょうぶです.'),
         ask=dua('Mochi belanja di toko. Pilih ungkapan yang pas.',
                 'Mochi is shopping at a store. Choose the best expression.'),
         passage='店の 人：ふくろは いりますか。\nモチ：（　）。かばんが ありますから。'),
    soal('ungkapan', ['おじゃまします', 'おだいじに', 'おかえりなさい'], [68], ['おじゃまします'],
         dua('Saat masuk rumah orang, ucapkan おじゃまします.', 'Say おじゃまします when you enter someone’s home.'),
         ask=dua('Miko main ke rumah Mochi. Pilih ungkapan yang pas.',
                 'Miko visits Mochi at home. Choose the best expression.'),
         passage='モチ：いらっしゃい。どうぞ、入って ください。\nミコ：（　）。'),
    soal('ungkapan', ['もう いちど おねがいします', 'おさきに しつれいします', 'どうぞ よろしく おねがいします'], [28],
         ['もういちど'],
         dua('Manajer mengulang jamnya, jadi Ace tadi minta diulang: もう いちど おねがいします.',
             'The manager repeats the time, so Ace asked to hear it again: もう いちど おねがいします.'),
         ask=dua('Ace kurang dengar jamnya. Pilih ungkapan yang pas.',
                 'Ace did not catch the time. Choose the best expression.'),
         passage='店長：あしたは 七時半に 来て ください。\nエース：すみません、（　）。\n店長：七時半ですよ。'),
    soal('ungkapan', ['もうしわけ ありません', 'おつかれさまでした', 'おさきに しつれいします'], [76], ['もうしわけない'],
         dua('もうしわけ ありません adalah minta maaf yang sopan, cocok untuk di tempat kerja.',
             'もうしわけ ありません is a polite apology that fits at work.'),
         ask=dua('Ace menjatuhkan piring di tempat kerja. Pilih ungkapan yang pas.',
                 'Ace dropped a plate at work. Choose the best expression.'),
         passage='エース：（　）。おさらを わって しまいました。\n店長：だいじょうぶですか。手を 見せて ください。'),

    # Mendengar: obrolan
    soal('obrolan', [('🎬', dua('nonton film', 'watch a movie')), ('⛰️', dua('naik gunung', 'climb a mountain')),
                     ('🏠', dua('di rumah saja', 'stay home'))], [20, 55], ['えいが', 'れんきゅう'],
         dua('Ace mau ke gunung, tapi hujan. Jadinya ともだちと えいがを みました.',
             'Ace wanted to go to the mountains, but it rained. So: ともだちと えいがを みました.'),
         ask=dua('Miko dan Ace ngobrol soal liburan. Ace ngapain?',
                 'Miko and Ace talk about the holidays. What did Ace do?'),
         audio=[('miko', 'エースさん、れんきゅうは どこかへ いきましたか。'),
                ('ace', 'やまへ いきたかったですが、あめが ふりました。'),
                ('miko', 'じゃあ、うちに いましたか。'),
                ('ace', 'いいえ、ともだちと えいがを みました。')]),
    soal('obrolan', [('🕗', dua('jam 8', '8 o’clock')), ('🕘', dua('jam 9', '9 o’clock')),
                     ('🕙', dua('jam 10', '10 o’clock'))], [11, 15], ['あした'],
         dua('Biasanya jam 9, tapi besok はちじから karena banyak barang datang.',
             'Usually it is 9, but tomorrow it is はちじから because a lot of goods arrive.'),
         ask=dua('Mochi dan Ace ngobrol di tempat kerja. Besok Ace mulai kerja jam berapa?',
                 'Mochi and Ace talk at work. What time does Ace start tomorrow?'),
         audio=[('mochi', 'わたしは あした じゅうじからです。エースさんは？'),
                ('ace', 'いつもは くじからですが、あしたは はちじからです。'),
                ('mochi', 'はやいですね。'),
                ('ace', 'はい。にもつが たくさん くるんです。')]),
    soal('obrolan', [('💼', dua('lembur', 'overtime')), ('🤒', dua('masuk angin', 'a cold')),
                     ('📚', dua('belajar', 'studying'))], [65], ['ざんぎょう'],
         dua('Miko bilang ざんぎょうが あるんです, "ada lembur". Yang sakit itu Ace.',
             'Miko says ざんぎょうが あるんです, "I have overtime". Ace is the one who is sick.'),
         ask=dua('Mochi mengajak Miko makan. Kenapa Miko nggak bisa?',
                 'Mochi invites Miko to eat. Why can’t Miko go?'),
         audio=[('mochi', 'ミコさん、しごとの あとで、ごはんを たべに いきませんか。'),
                ('miko', 'すみません。きょうは ざんぎょうが あるんです。'),
                ('mochi', 'そうですか。エースさんも かぜで やすみですね。'),
                ('miko', 'ええ。らいしゅう、みんなで いきましょう。')]),
    soal('obrolan', [('🚌', dua('bus', 'bus')), ('🚲', dua('sepeda', 'bicycle')), ('🚃', dua('kereta', 'train'))],
         [18, 19], ['じてんしゃ', 'バス'],
         dua('Ace biasanya naik sepeda, tapi あめの ひは バスに のります.',
             'Ace usually rides a bicycle, but あめの ひは バスに のります.'),
         ask=dua('Miko tanya cara Ace ke kantor. Kalau hujan, Ace naik apa?',
                 'Miko asks how Ace gets to work. What does Ace take when it rains?'),
         audio=[('miko', 'エースさんは でんしゃで かいしゃへ いきますか。'),
                ('ace', 'いいえ、じてんしゃで いきます。'),
                ('miko', 'あめの ひは どう しますか。'),
                ('ace', 'あめの ひは バスに のります。')]),
    # Toko dan tempat umum
    soal('layanan', [('2️⃣', dua('2 kali', 'twice')), ('1️⃣', dua('1 kali', 'once')), ('3️⃣', dua('3 kali', '3 times'))],
         [26, 41], ['くすり'],
         dua('Petugasnya bilang いいえ、にかいです: pagi dan malam.', 'The clerk says いいえ、にかいです: morning and night.'),
         ask=dua('Ace ambil obat di apotek. Sehari minum berapa kali?',
                 'Ace picks up medicine. How many times a day should Ace take it?'),
         audio=[('ace', 'この くすりは、いちにちに さんかい のみますか。'),
                ('guide', 'いいえ、にかいです。'),
                ('guide', 'あさと よる、ごはんの あとで のんで ください。'),
                ('ace', 'はい、わかりました。')]),
    soal('layanan', [('🥩', dua('daging', 'meat')), ('🥦', dua('sayur', 'vegetables')), ('🐟', dua('ikan', 'fish'))],
         [7, 10], ['にく', 'となり'],
         dua('Telurnya にくの となり, "di sebelah daging". Di sebelah sayur itu buah.',
             'The eggs are にくの となり, "next to the meat". Next to the vegetables is the fruit.'),
         ask=dua('Miko cari telur di supermarket. Telurnya di sebelah apa?',
                 'Miko looks for eggs at a supermarket. What are they next to?'),
         audio=[('miko', 'すみません。たまごは やさいの となりですか。'),
                ('guide', 'いいえ、やさいの となりは くだものです。'),
                ('guide', 'たまごは にくの となりに あります。'),
                ('miko', 'ありがとうございます。')]),
    soal('layanan', [('👛', dua('dompet', 'wallet')), ('🛂', dua('paspor', 'passport')), ('📱', dua('HP', 'phone'))],
         [6, 38], ['さいふ', 'パスポート'],
         dua('Isi tasnya さいふと ほん, "dompet dan buku". HP-nya masih dibawa Miko.',
             'The bag has さいふと ほん, "a wallet and a book". Miko still has the phone.'),
         ask=dua('Tas Miko ketinggalan di kereta. Apa isinya?', 'Miko left a bag on the train. What is in it?'),
         audio=[('miko', 'すみません。でんしゃに かばんを わすれました。'),
                ('guide', 'なかに パスポートが はいって いますか。'),
                ('miko', 'いいえ。さいふと ほんが はいって います。'),
                ('guide', 'でんわは ありますか。'),
                ('miko', 'はい、でんわは ここに あります。')]),
    soal('layanan', [('🍜', dua('udon', 'udon')), ('🍛', dua('kari', 'curry')), ('🍱', dua('bento', 'bento'))],
         [7, 94], ['うどん', 'カレー'],
         dua('Karinya sudah habis （もう ありません）, jadi Mochi pilih うどん.',
             'The curry is sold out （もう ありません）, so Mochi picks うどん.'),
         ask=dua('Mochi pesan makan siang. Mochi makan apa?', 'Mochi orders lunch. What will Mochi eat?'),
         audio=[('mochi', 'すみません。カレーを ください。'),
                ('guide', 'すみません。きょうは カレーは もう ありません。'),
                ('guide', 'うどんか おべんとうは いかがですか。'),
                ('mochi', 'じゃあ、うどんを おねがいします。')]),
    # Instruksi dan pengumuman
    soal('pengumuman', [('❄️', dua('salju', 'snow')), ('☁️', dua('mendung', 'cloudy')), ('☔', dua('hujan', 'rain'))],
         [24, 47], ['ゆき', 'てんきよほう'],
         dua('Pagi mendung, siang hujan, lalu よるは ゆきに なる, "malamnya jadi salju".',
             'Cloudy in the morning, rain at noon, then よるは ゆきに なる, "it turns to snow at night".'),
         ask=dua('Kamu dengar ramalan cuaca. Besok malam gimana?',
                 'You hear a weather forecast. What will tomorrow night be like?'),
         audio=[('guide', 'てんきよほうです。'),
                ('guide', 'あしたの あさは くもりです。'),
                ('guide', 'ひるから あめが ふります。'),
                ('guide', 'よるは さむくて、ゆきに なるでしょう。')]),
    soal('pengumuman', [('📦', dua('angkut barang', 'carry goods')), ('🧹', dua('bersih-bersih', 'clean')),
                        ('🚗', dua('cuci mobil', 'wash the car'))], [55, 65, 89], ['まず', 'はこぶ'],
         dua('まず artinya "pertama-tama". Setelah itu つぎに, lalu それから.',
             'まず means "first". After it come つぎに and then それから.'),
         ask=dua('Kamu dengar ini di tempat kerja. Apa yang dikerjakan pertama?',
                 'You hear this at work. What do you do first?'),
         audio=[('guide', 'きょうの さぎょうを せつめいします。'),
                ('guide', 'まず、にもつを にかいへ はこんで ください。'),
                ('guide', 'つぎに、へやを そうじして ください。'),
                ('guide', 'それから、くるまを あらって ください。')]),
    soal('pengumuman', [('🕓', dua('jam 4', '4 o’clock')), ('🕔', dua('jam 5', '5 o’clock')),
                        ('🕕', dua('jam 6', '6 o’clock'))], [15, 52, 65], ['カフェ', 'しまる'],
         dua('カフェは よじに しまります. Jam 5 itu museumnya, jam 6 toko oleh-oleh.',
             'カフェは よじに しまります. 5 is for the museum, and 6 is for the gift shop.'),
         ask=dua('Kamu di museum. Kafenya tutup jam berapa?', 'You are at a museum. What time does the café close?'),
         audio=[('guide', 'みなさまに おしらせします。'),
                ('guide', 'びじゅつかんは ごじに しまります。'),
                ('guide', 'にかいの カフェは よじに しまります。'),
                ('guide', 'おみやげの みせは ろくじまで あいて います。')]),
    soal('pengumuman', [('🏫', dua('sekolah', 'school')), ('⛰️', dua('gunung', 'mountain')), ('🌳', dua('taman', 'park'))],
         [62, 88], ['にげる', 'たいふう'],
         dua('がっこうに にげて ください: mengungsi ke sekolah. Gunung dan taman sedang berbahaya.',
             'がっこうに にげて ください: evacuate to the school. The mountain and the park are dangerous.'),
         ask=dua('Ada taifun di kotamu. Harus mengungsi ke mana?',
                 'A typhoon is near your town. Where should you evacuate to?'),
         audio=[('guide', 'たいふうが きて います。'),
                ('guide', 'やまの ちかくは あぶないです。'),
                ('guide', 'みなさん、がっこうに にげて ください。'),
                ('guide', 'こうえんも あぶないですから、いかないで ください。')]),

    # Membaca: memahami isi
    soal('pesan', ['水曜日', '月曜日', '火曜日'], [15, 77], ['すいようび'],
         dua('Senin dan Selasa tokonya libur, jadi Miko datang lagi 水曜日, hari Rabu.',
             'The store is closed Monday and Tuesday, so Miko comes back on 水曜日, Wednesday.'),
         ask=dua('Ada pesan buat Miko. Kapan Miko kerja lagi?', 'Miko got a message. When does Miko work next?'),
         passage='店長から ミコさんへ\n今日は ありがとう。\n月曜日と 火曜日は 店が 休みです。\n水曜日に また 来て ください。'),
    soal('pesan', ['きっさ店の 中', '駅の 前の 店', '駅の 中'], [20, 77], ['きっさてん'],
         dua('Hujan, jadi Mochi menunggu di dalam kafe: となりの きっさ店の 中.',
             'It is raining, so Mochi waits inside the café: となりの きっさ店の 中.'),
         ask=dua('Ada pesan buat Ace. Mochi menunggu di mana?', 'Ace got a message. Where is Mochi waiting?'),
         passage='モチから エースさんへ\n駅に 着きました。\n雨なので、外で 待てません。\nとなりの きっさ店の 中に います。'),
    soal('pesan', ['水が 出ない', '電気が 消える', '人が 来ない'], [73, 85], ['おおやさん'],
         dua('水が 出ません artinya airnya mati, dari jam 9 sampai jam 11.',
             '水が 出ません means the water is off, from 9 to 11.'),
         ask=dua('Pemilik apartemen memberi kabar. Besok jam 10 ada apa?',
                 'A note from your landlord. What happens at 10 tomorrow?'),
         passage='大家さんから\n明日、九時から 十一時まで\n水が 出ません。\nトイレも 使えません。'),
    soal('pesan', ['大きくて しずか', '駅から 近い', 'せまくて ふるい'],
         [8, 71], ['ひっこし', 'しずか'],
         dua('Rumah barunya jauh dari stasiun, tapi 大きくて しずか, "besar dan tenang".',
             'The new home is far from the station, but 大きくて しずか, "big and quiet".'),
         ask=dua('Miko menulis buat Mochi. Rumah baru Miko gimana?',
                 'Miko writes to Mochi. What is Miko’s new home like?'),
         passage='モチさんへ\nひっこしの とき、ありがとう。\n新しい 家は 駅から 遠いですが、\n大きくて しずかです。\nあそびに 来て ください。'),
    soal('pesan', ['仕事を 休む', '早く 帰る', '薬を 買う'], [26, 47], ['やすむ', 'ねつ'],
         dua('今日は 休みたいです: Ace mau libur hari ini karena demam.',
             '今日は 休みたいです: Ace wants the day off because of a fever.'),
         ask=dua('Ace menulis buat manajer. Hari ini Ace mau apa?',
                 'Ace writes to the manager. What does Ace want to do today?'),
         passage='店長へ\n朝から 熱が あって、病院に います。\n今日は 休みたいです。\n明日は 行けると 思います。\nエース'),
    soal('pesan', ['四時', '三時', '二時'], [44, 77], ['かいぎ'],
         dua('Rapat jam 2 pindah ke 四時, jam 4. Jam 3 ada tamu.',
             'The 2 o’clock meeting moved to 四時, 4 o’clock. A customer comes at 3 o’clock.'),
         ask=dua('Ada pesan buat Miko. Rapatnya jam berapa?', 'Miko got a message. What time is the meeting?'),
         passage='店長から ミコさんへ\n二時の 会ぎですが、\n四時に なりました。\n三時に お客さんが 来ますから。'),
    # Mencari informasi
    soal('info', ['午前 十時', '午後 四時', '午後 七時'], [15, 80], ['ごぜん'],
         dua('Sabtu hanya buka pagi （午前だけ）, jadi yang bisa cuma 午前 十時.',
             'On Saturday it only opens in the morning （午前だけ）, so 午前 十時 is the one.'),
         ask=dua('Kamu mau ke klinik hari Sabtu. Jam berapa bisa?',
                 'You want to visit the clinic on Saturday. What time works?'),
         passage='さくら病院\n午前： 九時から 十二時\n午後： 三時から 六時\n土曜日： 午前だけ\n日曜日： 休み'),
    soal('info', ['二千四百円', '二千二百円', '千二百円'], [5, 29], ['アルバイト'],
         dua('Satu jam 千二百円, jadi dua jam 二千四百円.', 'One hour is 千二百円, so two hours is 二千四百円.'),
         ask=dua('Kamu kerja di sini 2 jam. Dapat berapa?', 'You work here for 2 hours. How much do you earn?'),
         passage='アルバイト\n仕事： 荷物を はこぶ\n時間： 朝 六時から 十時\nお金： 一時間 千二百円\n休み： 日曜日'),
    soal('info', ['電話を する', 'お金を 出す', '名前を 書く'], [40, 85], ['もうしこみ'],
         dua('もうしこみは 電話で: daftarnya lewat telepon. Kelasnya gratis.',
             'もうしこみは 電話で: you sign up by phone. The class is free.'),
         ask=dua('Kamu mau ikut kelas ini. Harus apa dulu?', 'You want to join this class. What do you do first?'),
         passage='日本語の じゅぎょう\nまいしゅう 木曜日 夜 七時から\nお金は いりません。\nもうしこみは 電話で して ください。'),
    soal('info', ['金曜日', '水曜日', '月曜日'], [7, 15], ['さかな', 'やすい'],
         dua('Hari ikan murah itu 金曜日, hari Jumat.', 'The day for cheap fish is 金曜日, Friday.'),
         ask=dua('Kamu mau beli ikan murah. Datang hari apa?', 'You want cheap fish. Which day do you go?'),
         passage='スーパーさくら　安い 日\n月曜日： 肉\n水曜日： やさい\n金曜日： 魚\n日曜日： パン'),
    soal('info', ['十時', '九時', '八時'], [18, 58], ['バス'],
         dua('Hari Minggu （日曜日） cuma ada satu bus, jam 10.', 'On Sunday （日曜日） there is only one bus, at 10.'),
         ask=dua('Kamu mau naik bus hari Minggu. Busnya jam berapa?',
                 'You want to take the bus on Sunday. What time is it?'),
         passage='駅へ 行く バス\n月曜日から 金曜日： 八時、九時\n土曜日： 九時、十一時\n日曜日： 十時だけ'),
    soal('info', ['本を かりる', 'パンを 食べる', '電話で 話す'], [32, 39], ['かりる', 'ルール'],
         dua('Makan dan menelepon di dalam tidak boleh. Yang boleh かりる, "meminjam" buku.',
             'No eating and no phone calls inside. What you can do is かりる, "borrow" books.'),
         ask=dua('Kamu ada di dalam perpustakaan. Apa yang boleh?',
                 'You are inside the library. What are you allowed to do?'),
         passage='としょかんの ルール\n本は 二しゅうかん かりられます。\n中で 食べないで ください。\n電話は 外で して ください。'),
]
SETS = {'A': SET_A}


def build():
    taught, words = load_paws(LAST_PAW)
    problems, sets, seen = [], [], {}
    expected = [kind for _, group in PLAN for kind, count in group for _ in range(count)]
    for name, questions in SETS.items():
        rendered, found = render(questions, f'jft-{name.lower()}', f'simulasi-jft-set-{name}-c', taught, words)
        problems += found
        if [question['kind'] for question in questions] != expected:
            problems.append(f'set {name}: jenis atau jumlah soal tidak sama dengan PLAN')
        for entry in rendered:
            key = (entry['text'], entry.get('passage'), str(entry.get('audio')), entry.get('picture'))
            if key in seen:
                problems.append(f'{entry["id"]}: sama dengan {seen[key]}')
            seen[key] = entry['id']
        # Jawaban tidak boleh menumpuk di satu tempat.
        for size in (3, 4):
            spots = [entry['answer'] for entry in rendered if len(entry['choices']) == size]
            for spot in range(size):
                if spots.count(spot) > len(spots) * (0.45 if size == 3 else 0.5):
                    problems.append(f'set {name}: {spots.count(spot)} dari {len(spots)} jawaban di urutan {spot + 1}')
        sections, at = [], 0
        for id_, group in PLAN:
            count = sum(count for _, count in group)
            sections.append({'id': id_, 'questions': rendered[at:at + count]})
            at += count
        sets.append({'id': name, 'sections': sections})
    if problems:
        raise SystemExit('Simulasi JFT:\n  ' + '\n  '.join(problems))
    return {'id': 'simulasi-jft', 'minutes': MINUTES, 'sets': sets}


def write(root=ROOT):
    with open(os.path.join(root, 'simulasi-jft.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/simulasi-jft.json ditulis')
