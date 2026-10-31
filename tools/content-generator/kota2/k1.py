# Kota 3 (Okayama, rancangan Kota 2 lama), Tahap 1: Unit 1 (〜んです) dan Unit 2 (bentuk potensial).
# Id unit k2-u1 dan seterusnya, id tahap 9 dan seterusnya; nomor yang tampil dihitung per kota.
from core import *
from t1 import KA
from t6 import DAIJOUBU_Q

city('okayama', 'Okayama', '岡山', 'おかやま',
     'Dasar lanjut: menjelaskan keadaan, bilang bisa atau tidak, dan bicara sopan di toko dan penginapan.',
     'Beyond the basics: explain situations, say what you can do, and speak politely in shops and inns.')

gloss('んです', 'んです', '(menjelaskan keadaan)', '(explaining)')
gloss('んですか', 'んですか', '(bertanya alasan atau keadaan)', '(asking for an explanation)')
gloss('んですが', 'んですが', '(membuka permintaan dengan halus)', '(softly leading into a request)')
gloss('なんです', 'なんです', '(menjelaskan, setelah kata benda)', '(explaining, after a noun)')
gloss('なんですか', 'なんですか', '(bertanya, setelah kata benda)', '(asking, after a noun)')
gloss('そう', 'そう', 'begitu', 'so, like that')

stage(9, 'Jalan-jalan di Kota', 'Around Town',
      'Menjelaskan keadaan, minta tolong dengan halus, dan bilang bisa atau tidak.',
      'Explain what is going on, ask for help softly, and say what you can or cannot do.', 'warga-hiroshima')

fill_group('おなか', 'あたま', 'のど')
fill_group('島', '駅', 'うみ')
fill_group('ふね', 'バス', 'ろめんでんしゃ')

# =====================================================================================================
unit('k2-u1', 9, 'Ada Apa?', "What's Going On?",
     'Bertanya dan menjelaskan keadaan dengan lembut, lalu membuka permintaan',
     'Ask and explain what is going on gently, then lead into a request', [
         ('Kenapa, ya?', "What's wrong?", 'pola'),
         ('Mau ke mana?', 'Where are you headed?', 'pola'),
         ('Permisi, saya mau...', "Excuse me, I'd like...", 'pola'),
         ('Di halte trem', 'At the tram stop', 'cerita'),
     ])

NDESU = pattern('ndesu', '〜んです', 'menjelaskan keadaan', 'explaining a situation', 'おなかがすいたんです')
DOUSHITA = pattern('doushitan', 'どうしたんですか', 'ada apa? (khawatir)', "what's wrong?", 'どうしたんですか')
NDESUKA = pattern('ndesuka', '〜んですか', 'bertanya alasan atau keadaan', 'asking for an explanation',
                  'どこへいくんですか')
NANDESU = pattern('nandesu', 'Nなんです', 'menjelaskan dengan kata benda', 'explaining with a noun', 'はじめてなんです')
NDESUGA = pattern('ndesuga', '〜んですが、〜', 'membuka permintaan dengan halus', 'softly leading into a request',
                  'きっぷをかいたいんですが')
spare('んです', NDESU)
spare('んですか', NDESUKA)
needs('んです', NDESU)
needs('んですか', NDESUKA)
needs('んですが', NDESUGA)
needs('なんです', NANDESU)

# ---------- Pelajaran 1: kenapa, ya? ----------
onaka = word('onaka', 'おなか', meaning='perut', english='stomach', emoji='🍽️')
suku = verb('sukimasu', 'すく', 'すく', 'u', 'kosong (perut)', 'get empty (stomach)')
kawaku = verb('kawakimasu', 'かわく', 'かわく', 'u', 'kering, haus', 'get dry, get thirsty')
atama = word('atama', 'あたま', meaning='kepala', english='head', emoji='🤕')
nakusu = verb('nakushimasu', 'なくす', 'なくす', 'u', 'menghilangkan', 'lose (something)')
mayou = verb('mayoimasu', 'まよう', 'まよう', 'u', 'tersesat, bingung', 'get lost, be unsure')

DOUSHITA_Q = S('どうしたんですか。', 'Ada apa?', "What's wrong?", [DOUSHITA])
ONAKA = S('おなかがすいたんです。', 'Saya lapar.', "I'm hungry.", [NDESU])
NODO = S('のどがかわいたんです。', 'Saya haus.', "I'm thirsty.", [NDESU])
TSUKARETA = S('ちょっとつかれたんです。', 'Saya agak capek.', "I'm a bit tired.", [NDESU])
ISSHO_TABE = S('じゃ、いっしょに食べましょう。', 'Kalau begitu, ayo makan bersama.', "Then let's eat together.")
MIZU_NOMITAI = S('みずが飲みたいんです。', 'Saya ingin minum air.', 'I want some water.', [NDESU])
ATAMA = S('あたまがいたいんです。', 'Kepala saya sakit.', 'I have a headache.', [NDESU])
NAKUSHITA = S('ケータイをなくしたんです。', 'HP saya hilang.', 'I lost my phone.', [NDESU])
MAYOTTA = S('道にまよったんです。', 'Saya tersesat.', 'I got lost.', [NDESU])
WASURETA = S('さいふをわすれたんです。', 'Dompet saya ketinggalan.', 'I left my wallet behind.', [NDESU])

CARD_NDESU = card('〜んです・どうしたんですか',
                  'んです membuat kalimat terdengar seperti menjelaskan keadaan, lebih lembut dan akrab: おなかがすいたんです artinya "soalnya saya lapar". どうしたんですか dipakai saat melihat orang yang kelihatan ada masalah.',
                  'んです makes a sentence sound like you are explaining the situation, softer and friendlier: おなかがすいたんです means "I\'m hungry, you see". どうしたんですか is what you say when someone looks like something is wrong.',
                  [DOUSHITA_Q, ONAKA])

lesson(
    lambda: sesi(new=[onaka, suku, kawaku], card=CARD_NDESU,
                 sents=[DOUSHITA_Q, ONAKA, NODO, TSUKARETA, ISSHO_TABE, MIZU_NOMITAI]),
    lambda: sesi(new=[atama, nakusu, mayou],
                 sents=[ATAMA, NAKUSHITA, MAYOTTA, WASURETA, DAIJOUBU_Q, DOUSHITA_Q]),
    lambda: sesi(sents=[DOUSHITA_Q, NODO, MAYOTTA, NAKUSHITA, ONAKA, ATAMA, ISSHO_TABE, WASURETA]),
)


@exam_extra
def _r_doushita(s):
    reply(s, 'Temanmu terlihat lemas. Kamu bertanya dulu:', 'Your friend looks drained. You ask first:',
          DAIJOUBU_Q, ONAKA, [ISSHO_TABE, MAYOTTA])


@exam_extra
def _s_mayotta(s):
    scene(s, 'Kamu tersesat dan menjelaskannya ke orang yang bertanya.',
          "You're lost and you explain it to someone who asks.", MAYOTTA, [NAKUSHITA, TSUKARETA])


# ---------- Pelajaran 2: mau ke mana? ----------
hiroshima = word('hiroshima', '広島', 'ひろしま', 'Hiroshima', 'Hiroshima', '🏯')
hajimete = word('hajimete', 'はじめて', meaning='pertama kali', english='for the first time', pos='adv')
shima = word('shima', '島', 'しま', 'pulau', 'island', '🏝️')
romen = word('romendensha', 'ろめんでんしゃ', meaning='trem', english='streetcar, tram', emoji='🚋')
noriba = word('noriba', 'のりば', meaning='tempat naik', english='boarding spot', emoji='🚏')
fune = word('fune', 'ふね', meaning='kapal', english='boat, ferry', emoji='⛴️')

DOKO_IKUN = S('どこへ行くんですか。', 'Mau ke mana?', 'Where are you headed?', [NDESUKA])
SHIMA_IKUN = S('島へ行くんです。', 'Saya mau ke pulau.', "I'm going to the island.", [NDESU])
HAJIMETE_Q = S('広島ははじめてなんですか。', 'Ini pertama kalinya ke Hiroshima?', 'Is this your first time in Hiroshima?',
               [NANDESU])
HAJIMETE = S('はい、はじめてなんです。', 'Iya, ini pertama kali.', "Yes, it's my first time.", [NANDESU])
HIROSHIMA_KIREI = S('広島はきれいなまちですね。', 'Hiroshima kota yang indah, ya.', "Hiroshima's a lovely city.")
ROMEN_Q = S('ろめんでんしゃで行くんですか。', 'Kamu naik trem?', 'Are you taking the tram?', [NDESUKA])
ROMEN_YASUI = S('ろめんでんしゃは安いんです。', 'Tremnya murah, lho.', 'The tram is cheap, you see.', [NDESU])
NORIBA_DOKO = S('のりばはどこですか。', 'Tempat naiknya di mana?', 'Where do I get on?')
NORIBA_ASOKO = S('のりばはあそこですよ。', 'Tempat naiknya di sana, lho.', "You get on over there.")
FUNE_IKUN = S('ふねで島へ行くんです。', 'Saya ke pulau naik kapal.', "I'm taking the ferry to the island.", [NDESU])
FUNE_NANJI = S('ふねは何時に出るんですか。', 'Kapalnya berangkat jam berapa?', 'What time does the ferry leave?',
               [NDESUKA])
JUUJI_DERU = S('十時に出るんです。', 'Berangkatnya jam sepuluh.', 'It leaves at ten.', [NDESU])
DOUSHITE_NIHONGO = S('どうしてにほんごをべんきょうしているんですか。', 'Kenapa kamu belajar bahasa Jepang?',
                     'Why are you studying Japanese?', [NDESUKA])
ANIME_SUKI = S('アニメがすきなんです。', 'Soalnya saya suka anime.', 'Because I love anime.', [NANDESU])

CARD_NDESUKA = card('〜んですか・Nなんです',
                    'Untuk bertanya keadaan atau alasan dengan akrab, pakai んですか: どこへ行くんですか artinya "mau ke mana?". Setelah kata benda dan kata sifat -na, bentuknya なんです.',
                    'To ask about a situation or a reason in a friendly way, use んですか: どこへ行くんですか means "where are you off to?". After nouns and na-adjectives it becomes なんです.',
                    [DOKO_IKUN, HAJIMETE])

lesson(
    lambda: sesi(new=[hiroshima, hajimete, shima], card=CARD_NDESUKA,
                 sents=[DOKO_IKUN, SHIMA_IKUN, HAJIMETE_Q, HAJIMETE, HIROSHIMA_KIREI]),
    lambda: sesi(new=[romen, noriba, 'vocab:anime'],
                 sents=[ROMEN_Q, ROMEN_YASUI, NORIBA_DOKO, NORIBA_ASOKO, DOUSHITE_NIHONGO, ANIME_SUKI]),
    lambda: sesi(new=[fune],
                 sents=[FUNE_IKUN, FUNE_NANJI, JUUJI_DERU, DOKO_IKUN, SHIMA_IKUN, HAJIMETE_Q, ROMEN_Q]),
)


@exam_extra
def _r_doko(s):
    reply(s, 'Di halte, seseorang bertanya. Kamu mau ke pulau:', "At the stop, someone asks. You're heading to the island:",
          DOKO_IKUN, SHIMA_IKUN, [ROMEN_YASUI, JUUJI_DERU])


@exam_extra
def _r_hajimete(s):
    reply(s, 'Ini pertama kalinya kamu ke Hiroshima. Penjual di toko bertanya:',
          "It's your first time in Hiroshima. A shopkeeper asks:", HAJIMETE_Q, HAJIMETE, [ANIME_SUKI, FUNE_IKUN])


# ---------- Pelajaran 3: permisi, saya mau... ----------
noru = verb('norimasu', '乗る', 'のる', 'u', 'naik (kendaraan)', 'ride, get on', '🚌')
oriru = verb('orimasu', '降りる', 'おりる', 'ru', 'turun (dari kendaraan)', 'get off')
chikai = adj_i('chikai', '近い', 'ちかい', 'dekat', 'near, nearby')

NORITAIN = S('ろめんでんしゃに乗りたいんですが、のりばはどこですか。', 'Saya mau naik trem. Tempat naiknya di mana?',
             "I'd like to take the tram. Where do I get on?", [NDESUGA])
ORITAIN = S('つぎの駅で降りたいんですが…。', 'Saya mau turun di stasiun berikutnya...', "I'd like to get off at the next station...",
            [NDESUGA])
TSUGI_ORIRU = S('つぎの駅で降ります。', 'Saya turun di stasiun berikutnya.', "I'm getting off at the next station.")
BASU_NORU = S('バスに乗ります。', 'Saya akan naik bus.', "I'll get on the bus.")
CHIKAI_Q = S('駅は近いですか。', 'Apakah stasiunnya dekat?', 'Is the station close?')
CHIKAI_YO = S('ええ、近いですよ。', 'Iya, dekat kok.', "Yes, it's close.")
KIPPU_KAITAIN = S('きっぷを買いたいんですが、どうやって買いますか。', 'Saya mau beli tiket. Bagaimana caranya?',
                  "I'd like to buy a ticket. How do I do that?", [NDESUGA])
SHASHIN_TORITAIN = S('しゃしんをとりたいんですが、いいですか。', 'Saya mau memotret. Boleh?',
                     "I'd like to take a photo. Is that okay?", [NDESUGA])
MAYOTTA_GA = S('道にまよったんですが、駅はどちらですか。', 'Saya tersesat. Stasiunnya ke arah mana?',
               "I'm lost. Which way is the station?", [NDESUGA])
CHIZU_HOSHII = S('ちずがほしいんですが…。', 'Saya ingin peta...', "I'd like a map...", [NDESUGA])
HAI_DOUZO = S('はい、どうぞ。', 'Ya, silakan.', 'Sure, here you go.')

CARD_NDESUGA = card('〜んですが、〜',
                    'んですが membuka permintaan dengan halus: sebut dulu keadaanmu, lalu permintaannya. Kalimatnya boleh berhenti di んですが…, lawan bicara sudah paham maksudmu.',
                    'んですが leads into a request softly: say your situation first, then the request. You can even stop at んですが… and the other person will get what you mean.',
                    [NORITAIN, CHIZU_HOSHII])

lesson(
    lambda: sesi(new=[noru, oriru, chikai], card=CARD_NDESUGA,
                 sents=[NORITAIN, ORITAIN, TSUGI_ORIRU, BASU_NORU, CHIKAI_Q, CHIKAI_YO]),
    lambda: sesi(new=['vocab:chizu'],
                 sents=[KIPPU_KAITAIN, SHASHIN_TORITAIN, MAYOTTA_GA, CHIZU_HOSHII, HAI_DOUZO, NORITAIN]),
    lambda: sesi(sents=[ORITAIN, CHIKAI_Q, CHIKAI_YO, MAYOTTA_GA, KIPPU_KAITAIN, TSUGI_ORIRU, NORIBA_ASOKO]),
)


@exam_extra
def _s_shashin(s):
    scene(s, 'Di kuil, kamu ingin memotret dan bertanya dulu ke petugas.',
          'At the shrine, you want to take a photo and ask the staff first.', SHASHIN_TORITAIN,
          [CHIZU_HOSHII, TSUGI_ORIRU])


@exam_extra
def _r_chikai(s):
    reply(s, 'Seseorang bertanya. Stasiunnya cuma lima menit jalan kaki:',
          "Someone asks. The station is only a five-minute walk:", CHIKAI_Q, CHIKAI_YO, [HAI_DOUZO, BASU_NORU])


# ---------- Pelajaran 4: di halte trem ----------
arigatou_ne = word('tasukarimasu', 'たすかります', meaning='sangat membantu', english="that helps a lot", pos='exp')

TASUKARU = S('ありがとうございます。たすかります。', 'Terima kasih. Sangat membantu.', 'Thank you. That really helps.')
NORIBA_KOCHIRA = S('のりばはこちらです。', 'Tempat naiknya di sebelah sini.', 'The boarding spot is this way.')
DOUSHITA_MAYOTTA = S('道にまよったんですか。', 'Kamu tersesat?', 'Did you get lost?', [NDESUKA])
HAI_SOU_NAN = S('はい、そうなんです。', 'Iya, begitulah.', "Yes, that's right.", [NANDESU])


@exam_extra
def _r_tasukaru(s):
    reply(s, 'Petugas menunjukkan tempat naik trem:', 'The staff shows you where to board the tram:',
          NORIBA_KOCHIRA, TASUKARU, [DOKO_IKUN, ROMEN_YASUI])


@exam_extra
def _r_sou_nan(s):
    reply(s, 'Kamu memang tersesat. Seseorang bertanya:', 'You really are lost. Someone asks:',
          DOUSHITA_MAYOTTA, HAI_SOU_NAN, [HAJIMETE, CHIKAI_YO])


lesson(
    lambda: sesi(new=[arigatou_ne],
                 sents=[TASUKARU, NORIBA_KOCHIRA, DOUSHITA_MAYOTTA, HAI_SOU_NAN, MAYOTTA_GA, NORITAIN],
                 extra=[_r_tasukaru, _r_sou_nan]),
    lambda: sesi(sents=[DOUSHITA_Q, ONAKA, FUNE_NANJI, JUUJI_DERU, CHIZU_HOSHII, HAI_DOUZO, TASUKARU],
                 extra=[_r_doushita, _s_mayotta]),
    lambda: sesi(sents=[HAJIMETE_Q, HAJIMETE, ANIME_SUKI, DOUSHITE_NIHONGO, ORITAIN, CHIKAI_Q, HAI_SOU_NAN],
                 extra=[_r_doko, _s_shashin]),
)
kanji('広', 'luas', 'wide', 'コウ', 'ひろ(い)')
kanji('島', 'pulau', 'island', 'トウ', 'しま')
kanji('乗', 'menaiki', 'board, ride', 'ジョウ', 'の(る)')
kanji('降', 'turun', 'get off, fall', 'コウ', 'お(りる)、ふ(る)')
kanji('近', 'dekat', 'near, nearby', 'キン', 'ちか(い)')
end_unit()

# =====================================================================================================
unit('k2-u2', 9, 'Bisa atau Tidak', 'Can or Cannot',
     'Bilang apa yang bisa dan tidak bisa dilakukan, termasuk makanan yang tidak bisa dimakan',
     "Say what you can and can't do, including food you can't eat", [
         ('Bisa baca?', 'Can you read it?', 'pola'),
         ('Bisa makan?', 'Can you eat it?', 'pola'),
         ('Di sini bisa?', 'Can you do it here?', 'pola'),
         ('Di kedai okonomiyaki', 'At the okonomiyaki shop', 'cerita'),
     ])

POT = pattern('kanou', 'V(bisa)ます', 'bisa V', 'can V', 'かんじがよめます')
POT_NEG = pattern('kanou-neg', 'V(bisa)ません', 'tidak bisa V', "can't V", 'からいものはたべられません')
MOU_POT = pattern('mou-kanou-neg', 'もうV(bisa)ません', 'sudah tidak sanggup V lagi', "can't V any more",
                  'もうたべられません')

for _v in ('vocab:yomimasu', 'vocab:kakimasu', 'vocab:hanashimasu', 'vocab:tabemasu', 'vocab:kimasu',
           'vocab:oyogimasu', 'vocab:ikimasu', 'vocab:mimasu', 'vocab:norimasu', 'vocab:kaimasu'):
    potential(_v)

# ---------- Pelajaran 1: bisa baca? ----------
hiragana = word('hiragana', 'ひらがな', meaning='hiragana', english='hiragana', emoji='🔤')

KANJI_YOMERU_Q = S('かんじが読めますか。', 'Kamu bisa baca kanji?', 'Can you read kanji?', [POT, KA])
SUKOSHI_YOMERU = S('すこし読めます。', 'Bisa sedikit.', 'A little.', [POT])
HANASERU_Q = S('にほんごが話せますか。', 'Kamu bisa bicara bahasa Jepang?', 'Can you speak Japanese?', [POT, KA])
SUKOSHI_HANASERU = S('はい、すこし話せます。', 'Ya, sedikit.', 'Yes, a little.', [POT])
HIRAGANA_KAKERU = S('ひらがなが書けます。', 'Saya bisa menulis hiragana.', 'I can write hiragana.', [POT])
KANJI_KAKENAI = S('かんじはまだ書けません。', 'Saya belum bisa menulis kanji.', "I can't write kanji yet.", [POT_NEG])
NAMAE_KAKERU = S('にほんごでなまえが書けます。', 'Saya bisa menulis nama dalam bahasa Jepang.',
                 'I can write my name in Japanese.', [POT])
YOMENAI = S('このかんじは読めません。', 'Kanji ini tidak bisa saya baca.', "I can't read this kanji.", [POT_NEG])

CARD_POT = card('V(bisa)ます',
                'Bentuk "bisa" mengubah akhir kata kerja: 読みます jadi 読めます, 書きます jadi 書けます, 食べます jadi 食べられます. Benda yang bisa dilakukan biasanya ditandai が.',
                'The "can" form changes the end of the verb: 読みます becomes 読めます, 書きます becomes 書けます, 食べます becomes 食べられます. The thing you can do usually takes が.',
                [KANJI_YOMERU_Q, HIRAGANA_KAKERU])
CARD_POT_NEG = card('V(bisa)ません',
                    'Untuk "tidak bisa", ganti ます dengan ません: 書けます jadi 書けません.',
                    'For "can\'t", swap ます for ません: 書けます becomes 書けません.',
                    [KANJI_KAKENAI, YOMENAI])

lesson(
    lambda: sesi(new=[hiragana], card=CARD_POT,
                 sents=[KANJI_YOMERU_Q, SUKOSHI_YOMERU, HANASERU_Q, SUKOSHI_HANASERU, HIRAGANA_KAKERU, NAMAE_KAKERU]),
    lambda: sesi(card=CARD_POT_NEG,
                 sents=[KANJI_KAKENAI, YOMENAI, HIRAGANA_KAKERU, KANJI_YOMERU_Q, SUKOSHI_YOMERU, HANASERU_Q]),
    lambda: sesi(sents=[NAMAE_KAKERU, YOMENAI, SUKOSHI_HANASERU, KANJI_KAKENAI, HANASERU_Q, SUKOSHI_YOMERU,
                        HIRAGANA_KAKERU]),
)


@exam_extra
def _r_yomeru(s):
    reply(s, 'Temanmu menunjuk papan berkanji. Kamu baru bisa sedikit:',
          'Your friend points at a sign in kanji. You can only read a little:', KANJI_YOMERU_Q, SUKOSHI_YOMERU,
          [HIRAGANA_KAKERU, NAMAE_KAKERU])


# ---------- Pelajaran 2: bisa makan? ----------
karai = adj_i('karai', 'からい', 'からい', 'pedas', 'spicy', '🌶️')
mono = word('mono', 'もの', meaning='barang, sesuatu', english='thing')
butaniku = word('butaniku', 'ぶたにく', meaning='daging babi', english='pork', emoji='🐖')
okonomiyaki = word('okonomiyaki', 'おこのみやき', meaning='okonomiyaki', english='okonomiyaki', emoji='🥞')
tsukuru = verb('tsukurimasu', 'つくる', 'つくる', 'u', 'membuat', 'make', '🧑‍🍳')
potential(tsukuru)

KARAI_NEG = S('からいものは食べられません。', 'Saya tidak bisa makan makanan pedas.', "I can't eat spicy food.", [POT_NEG])
SUSHI_Q = S('すしが食べられますか。', 'Kamu bisa makan sushi?', 'Can you eat sushi?', [POT, KA])
HAI_TABERARERU = S('はい、食べられます。', 'Ya, bisa.', 'Yes, I can.', [POT])
BUTANIKU_NEG = S('ぶたにくは食べられません。', 'Saya tidak bisa makan daging babi.', "I can't eat pork.", [POT_NEG])
BUTANIKU_Q = S('これはぶたにくですか。', 'Apakah ini daging babi?', 'Is this pork?', [KA])
BUTANIKU_NASHI = S('いいえ、ぶたにくじゃないですよ。', 'Bukan, ini bukan daging babi.', "No, it isn't pork.")
OKONOMI_TSUKURERU = S('おこのみやきがつくれますか。', 'Kamu bisa bikin okonomiyaki?', 'Can you make okonomiyaki?', [POT, KA])
TSUKURENAI = S('いいえ、つくれません。', 'Tidak, saya tidak bisa.', "No, I can't.", [POT_NEG])
OKONOMI_OISHII = S('このおこのみやきはおいしいですね。', 'Okonomiyaki ini enak, ya.', 'This okonomiyaki is really good.')
TOTEMO_OISHII = S('ええ、とてもおいしいです。', 'Iya, enak sekali.', "Yes, it's really good.")
MOU_TABERARENAI = S('もう食べられません。', 'Saya sudah tidak sanggup makan lagi.', "I can't eat any more.", [MOU_POT])

CARD_MOU_POT = card('もうV(bisa)ません',
                    'もう dengan bentuk "tidak bisa" artinya sudah tidak sanggup lagi: もう食べられません, biasanya karena sudah kenyang.',
                    'もう with the "can\'t" form means you can\'t go on any more: もう食べられません, usually because you\'re full.',
                    [MOU_TABERARENAI, OKONOMI_OISHII])

lesson(
    lambda: sesi(new=[karai, mono, butaniku],
                 sents=[KARAI_NEG, SUSHI_Q, HAI_TABERARERU, BUTANIKU_NEG, BUTANIKU_Q, BUTANIKU_NASHI]),
    lambda: sesi(new=[okonomiyaki, tsukuru], card=CARD_MOU_POT,
                 sents=[OKONOMI_TSUKURERU, TSUKURENAI, OKONOMI_OISHII, TOTEMO_OISHII, MOU_TABERARENAI, KARAI_NEG,
                        SUSHI_Q]),
    lambda: sesi(sents=[BUTANIKU_Q, BUTANIKU_NASHI, BUTANIKU_NEG, MOU_TABERARENAI, OKONOMI_TSUKURERU,
                        HAI_TABERARERU, KANJI_KAKENAI]),
)


@exam_extra
def _s_butaniku(s):
    scene(s, 'Di restoran, kamu mau bilang tidak bisa makan daging babi.',
          "At a restaurant, you want to say you can't eat pork.", BUTANIKU_NEG, [KARAI_NEG, BUTANIKU_Q])


@exam_extra
def _r_mou(s):
    reply(s, 'Temanmu menawari okonomiyaki lagi. Kamu sudah kenyang sekali:',
          "Your friend offers you more okonomiyaki. You're completely full:", OKONOMI_TSUKURERU, MOU_TABERARENAI,
          [HAI_TABERARERU, SUSHI_Q])


# ---------- Pelajaran 3: di sini bisa? ----------
shika = word('shika', 'しか', meaning='rusa', english='deer', emoji='🦌')
tooi = adj_i('tooi', '遠い', 'とおい', 'jauh', 'far')
momiji = word('momijimanjuu', 'もみじまんじゅう', meaning='momiji manju (kue isi kacang merah)',
              english='momiji manju (bean-filled cake)', emoji='🍁')
kiku = verb('kikimasu', '聞く', 'きく', 'u', 'bertanya, mendengar', 'ask, listen', '👂')

KOKO_OYOGERU_Q = S('ここでおよげますか。', 'Apakah di sini bisa berenang?', 'Can you swim here?', [POT, KA])
IIE_OYOGENAI = S('いいえ、ここではおよげません。', 'Tidak, di sini tidak bisa berenang.', "No, you can't swim here.",
                 [POT_NEG])
SHIKA_MIRERU = S('島でしかが見られます。', 'Di pulau itu kita bisa melihat rusa.', 'You can see deer on the island.', [POT])
SHIMA_TOOI_Q = S('島は遠いですか。', 'Apakah pulaunya jauh?', 'Is the island far?')
TOOKUNAI = S('いいえ、あまり遠くないです。', 'Tidak, tidak begitu jauh.', "No, it's not that far.")
MOMIJI_KAERU = S('駅でもみじまんじゅうが買えます。', 'Momiji manju bisa dibeli di stasiun.',
                 'You can buy momiji manju at the station.', [POT])
DOKO_KAERU_Q = S('どこで買えますか。', 'Bisa dibeli di mana?', 'Where can I buy it?', [POT, KA])
EKIIN_KIKU = S('えきいんさんに聞きます。', 'Saya tanya ke petugas stasiun.', "I'll ask the station staff.")
MICHI_KIITE = S('道を聞いてもいいですか。', 'Boleh saya tanya jalan?', 'Can I ask you for directions?')
KORARERU_Q = S('あした来られますか。', 'Besok kamu bisa datang?', 'Can you come tomorrow?', [POT, KA])
KORARENAI = S('すみません、あしたは来られません。', 'Maaf, besok saya tidak bisa datang.', "Sorry, I can't make it tomorrow.",
              [POT_NEG])
DOYOUBI_IKERU = S('土曜日は行けます。', 'Hari Sabtu saya bisa.', 'Saturday works for me.', [POT])
NORERU_Q = S('このきっぷでふねに乗れますか。', 'Apakah dengan tiket ini saya bisa naik kapal?',
             'Can I take the ferry with this ticket?', [POT, KA])
HAI_NORERU = S('はい、乗れますよ。', 'Ya, bisa kok.', 'Yes, you can.', [POT])

lesson(
    lambda: sesi(new=[shika, tooi],
                 sents=[KOKO_OYOGERU_Q, IIE_OYOGENAI, SHIKA_MIRERU, SHIMA_TOOI_Q, TOOKUNAI, NORERU_Q, HAI_NORERU]),
    lambda: sesi(new=[momiji, kiku],
                 sents=[MOMIJI_KAERU, DOKO_KAERU_Q, EKIIN_KIKU, MICHI_KIITE, SHIKA_MIRERU, KOKO_OYOGERU_Q]),
    lambda: sesi(sents=[KORARERU_Q, KORARENAI, DOYOUBI_IKERU, NORERU_Q, HAI_NORERU, MOMIJI_KAERU, TOOKUNAI]),
)


@exam_extra
def _r_korareru(s):
    reply(s, 'Temanmu mengajak bertemu besok, tapi besok kamu sibuk:', "Your friend wants to meet tomorrow, but you're busy:",
          KORARERU_Q, KORARENAI, [DOYOUBI_IKERU, HAI_NORERU])


@exam_extra
def _s_noreru(s):
    scene(s, 'Di dermaga, kamu ingin tahu apakah tiketmu bisa dipakai naik kapal.',
          'At the pier, you want to know if your ticket works for the ferry.', NORERU_Q,
          [DOKO_KAERU_Q, KOKO_OYOGERU_Q])


# ---------- Pelajaran 4: di kedai okonomiyaki ----------
yokattara = word('yokattara', 'よかったら', meaning='kalau mau', english='if you like', pos='exp')

YOKATTARA_ISSHO = S('よかったら、いっしょに食べませんか。', 'Kalau mau, ayo makan bareng?', 'If you like, want to eat together?')
YOKATTARA_DOUZO = S('よかったら、どうぞ。', 'Kalau mau, silakan.', 'Help yourself, if you like.')
OKONOMI_KUDASAI = S('おこのみやきをふたつください。', 'Saya minta dua okonomiyaki.', 'Two okonomiyaki, please.')


@exam_extra
def _r_yokattara(s):
    reply(s, 'Temanmu mengajak makan okonomiyaki. Kamu mau:', 'Your friend invites you for okonomiyaki. You want to go:',
          YOKATTARA_ISSHO, said('ええ、いいですね。'), [KORARENAI, BUTANIKU_NEG])


lesson(
    lambda: sesi(new=[yokattara],
                 sents=[YOKATTARA_ISSHO, YOKATTARA_DOUZO, OKONOMI_KUDASAI, BUTANIKU_Q, BUTANIKU_NASHI, MOU_TABERARENAI],
                 extra=[_r_yokattara, _s_butaniku]),
    lambda: sesi(sents=[OKONOMI_TSUKURERU, TSUKURENAI, KARAI_NEG, YOKATTARA_DOUZO, SHIKA_MIRERU, MOMIJI_KAERU],
                 extra=[_r_mou, _r_korareru]),
    lambda: sesi(sents=[KANJI_YOMERU_Q, SUKOSHI_YOMERU, NORERU_Q, HAI_NORERU, OKONOMI_KUDASAI, DOKO_KAERU_Q],
                 extra=[_r_yomeru, _s_noreru]),
)
kanji('聞', 'dengar', 'hear, ask', 'ブン、モン', 'き(く)')
kanji('遠', 'jauh', 'far', 'エン', 'とお(い)')
end_unit()

stage_exam(9)

# Tahap berikutnya sudah dirancang (docs/Kurikulum_Kota2_atum.md) dan ditulis setelah Tahap 1 dicoba.
planned_stage(10, 'Sambil dan Juga', 'While and Also',
              'Dua kegiatan sekaligus, beberapa alasan, dan keadaan barang.',
              'Two things at once, several reasons, and the state of things.',
              [('Sambil', 'While doing'), ('Keadaan Barang', 'How Things Are')])
planned_stage(11, 'Rencana', 'Plans',
              'Mengajak dengan santai, bilang niat, dan memberi saran.',
              'Casual invitations, plans, and advice.',
              [('Ayo dan Niat', "Let's and Plans"), ('Saran', 'Advice')])
planned_stage(12, 'Kalau dan Supaya', 'If and So That',
              'Syarat, tujuan, dan usaha.',
              'Conditions, goals, and effort.',
              [('Kalau Begitu', 'In That Case'), ('Supaya', 'So That')])
planned_stage(13, 'Kelihatannya', 'It Looks Like',
              'Menilai dari penampilan, bilang terlalu, dan menyampaikan kabar.',
              'Judge by appearances, say "too", and pass on news.',
              [('Kelihatannya Enak', 'Looks Tasty'), ('Katanya', 'I Heard')])
planned_stage(14, 'Dikenai dan Disuruh', 'Done To and Made To',
              'Kalimat pasif dan kausatif untuk cerita sehari-hari.',
              'Passive and causative sentences for everyday stories.',
              [('Kena Juga', 'It Happened to Me'), ('Menyuruh dan Membiarkan', 'Making and Letting')])
planned_stage(15, 'Sopan untuk Tamu', 'Polite for Guests',
              'Pertanyaan sisipan, kegiatan sebagai benda, dan bahasa hormat.',
              'Embedded questions, activities as nouns, and respectful speech.',
              [('Apakah dan Bahwa', 'Whether and That'), ('Bahasa Hormat', 'Respectful Speech')])
planned_stage(16, 'Sampai Jumpa, Hiroshima', 'See You, Hiroshima',
              'Bahasa rendah hati, tahap kegiatan, dan berpamitan.',
              'Humble speech, stages of an action, and saying goodbye.',
              [('Bahasa Rendah Hati', 'Humble Speech'), ('Baru Saja', 'Just Now')])
