# Kota 2 (Hiroshima) baru, Tahap 8 "Minta Tolong": Unit h-u13 (minta tolong, bentuk te) dan h-u14 (minta izin).
from core import *
from h6 import *  # noqa: F401,F403

stage(8, 'Minta Tolong', 'Asking for Help',
      'Minta tolong dengan sopan, bercerita yang sedang terjadi, minta izin, dan memahami larangan.',
      "Ask for help politely, say what's happening, ask permission, and understand what's not allowed.",
      'tangan-ringan')

gloss('いけません', 'いけません', 'tidak boleh', 'must not')
gloss('いいです', 'いいです', 'boleh, baik', "it's fine")
gloss('も', 'も', 'juga; (walaupun)', 'also, too; (even)')

gloss('何と', 'なんと', 'apa (sebutannya)', 'what (is it called)')
gloss('そと', 'そと', 'luar', 'outside')
gloss('おもい', 'おもい', 'berat', 'heavy')
gloss('きいて', 'きいて', 'tanya (bentuk te)', 'ask (te-form)')
gloss('毎晩', 'まいばん', 'setiap malam', 'every night')
gloss('からだ', 'からだ', 'badan', 'body')
gloss('おさら', 'おさら', 'piring', 'dish')
gloss('すくない', 'すくない', 'sedikit (jumlahnya)', 'few')

# =====================================================================================================
unit('h-u13', 8, 'Tolong, Ya', 'Could You?',
     'Minta tolong dengan sopan di toko, hotel, dan jalan',
     'Ask for help politely at shops, hotels, and on the street', [
         ('Minta tolong', 'Ask someone to do something', 'pola'),
         ('Minta diulang dan ditulis', 'Ask someone to repeat or write it', 'pola'),
         ('Bercerita yang sedang terjadi', "Say what's happening now", 'pola'),
         ('Praktik: di meja depan hotel', 'Practice: at the hotel front desk', 'cerita'),
     ])

collect('でんわばんごう', '☎️', 'nomor telepon', 'phone number', key='denwabangou')

word('mouichido', 'もう一度', 'もういちど')

TE_KUDASAI = pattern('te-kudasai', 'Vてください', 'tolong V', 'please V', 'ちょっとまってください')
TE_IMASU = pattern('te-imasu', 'Vています', 'sedang V', 'be V-ing', 'あめがふっています')
DE_TOOL = pattern('de-shudan', 'N(alat, bahasa)でVます', 'V dengan N, V dalam bahasa N', 'V with N, V in language N',
                  'えいごではなします')
spare('ください', TE_KUDASAI)
spare('います', TE_IMASU)

# ---------- Paw 1: minta tolong ----------
matsu = verb('machimasu', 'まつ', 'まつ', 'u', 'menunggu', 'wait')
miseru = verb('misemasu', 'みせる', 'みせる', 'ru', 'memperlihatkan', 'show')
kanji_form('misemasu', '見せます')

CHOTTO_MATTE = S('ちょっとまってください。', 'Tolong tunggu sebentar.', 'Please wait a moment.', [TE_KUDASAI])
MENYUU_MISETE = S('メニューを見せてください。', 'Tolong perlihatkan menunya.', 'Please show me the menu.', [TE_KUDASAI])
EKI_MATTE = S('駅でまってください。', 'Tolong tunggu di stasiun.', 'Please wait at the station.', [TE_KUDASAI])
SORE_MISETE = S('すみません、それを見せてください。', 'Permisi, tolong perlihatkan yang itu.', 'Excuse me, please show me that one.',
                [KORE, TE_KUDASAI])
TABETE = S('どうぞ、食べてください。', 'Silakan, makanlah.', 'Please, go ahead and eat.', [TE_KUDASAI])
KITE = S('六時に来てください。', 'Tolong datang jam enam.', 'Please come at six.', [TE_KUDASAI])
JUPPUN_MATTE = S('十分まってください。', 'Tolong tunggu sepuluh menit.', 'Please wait ten minutes.', [TE_KUDASAI])
NOMIMONO_NOMU = S('おちゃを飲んでください。', 'Silakan minum tehnya.', 'Please have some tea.', [TE_KUDASAI])
KAETTE = S('もう帰ってください。', 'Silakan pulang sekarang.', 'Please go home now.', [TE_KUDASAI])

CARD_TE_KUDASAI = card('Vてください',
                       'Untuk minta tolong, kata kerja diubah ke bentuk て lalu ditambah ください: まちます, まって'
                       'ください. Bentuk て ikut aturan: 待つ → まって, 飲む → 飲んで, 食べる → 食べて.',
                       'To ask someone to do something, put the verb in て form and add ください: まちます, まって'
                       'ください. The て form follows rules: まつ → まって, 飲む → 飲んで, 食べる → 食べて.',
                       [CHOTTO_MATTE, MENYUU_MISETE])

motsu = verb('mochimasu', 'もつ', 'もつ', 'u', 'membawa, memegang', 'carry, hold')
nimotsu = word('nimotsu', 'にもつ')

NIMOTSU_MOTTE = S('このにもつをもってください。', 'Tolong bawakan barang ini.', 'Please carry this bag for me.',
                  [KONO, TE_KUDASAI])
NIMOTSU_OOKII = S('にもつは大きいです。', 'Barangnya besar.', 'The luggage is big.')
NIMOTSU_DOKO = S('にもつはどこですか。', 'Barangnya di mana?', 'Where is the luggage?', [DOKO])
NIMOTSU_OMOI = S('このにもつは大きいですね。', 'Barang ini besar, ya.', "This bag is big, isn't it.", [KONO, NE])
KASA_MOTTE = S('かさをもって行ってください。', 'Bawalah payung.', 'Take an umbrella with you.', [TE_KUDASAI])
NIMOTSU_MATTE = S('ここでにもつをまってください。', 'Tolong tunggu barangnya di sini.', 'Please wait for your luggage here.',
                  [TE_KUDASAI])
MOTTE_IKU = S('にもつはわたしがもちます。', 'Barangnya biar saya yang bawa.', "I'll carry the luggage.")

T_WAIT = SC('Kasir sedang mencari kembalian. Dia bilang ...', 'The cashier is looking for change. She says ...',
            CHOTTO_MATTE, [EKI_MATTE, MENYUU_MISETE])
T_MENU = SC('Kamu duduk di kedai dan belum diberi menu. Kamu bilang ke pelayan ...',
            "You're seated at a restaurant but haven't been given a menu. You tell the server ...",
            MENYUU_MISETE, [SORE_MISETE, CHOTTO_MATTE])
T_CARRY = SC('Barang Bu Yamada berat. Kamu menawarkan diri membawanya ...',
             "Ms. Yamada's bag is heavy. You offer to carry it ...",
             MOTTE_IKU, [NIMOTSU_MOTTE, NIMOTSU_DOKO])

lesson(
    lambda: sesi(new=[matsu, miseru], card=CARD_TE_KUDASAI,
                 sents=[CHOTTO_MATTE, MENYUU_MISETE, EKI_MATTE, SORE_MISETE, TABETE, KITE, JUPPUN_MATTE, NOMIMONO_NOMU,
                        KAETTE]),
    lambda: sesi(new=[motsu, nimotsu],
                 sents=[NIMOTSU_MOTTE, NIMOTSU_OOKII, NIMOTSU_DOKO, NIMOTSU_OMOI, KASA_MOTTE, NIMOTSU_MATTE, MOTTE_IKU],
                 tasks=[T_WAIT, T_MENU, T_CARRY]),
)

# ---------- Paw 2: diulang dan ditulis ----------
hanasu = verb('hanashimasu', '話す', 'はなす', 'u')
iu = verb('iimasu', '言う', 'いう', 'u')
kaku = verb('kakimasu', '書く', 'かく', 'u')

YUKKURI_HANASHITE = S('ゆっくり話してください。', 'Tolong bicara pelan-pelan.', 'Please speak slowly.', [TE_KUDASAI])
MOU_ICHIDO_ITTE = S('もういちど言ってください。', 'Tolong katakan sekali lagi.', 'Please say it once more.', [TE_KUDASAI])
KAITE = S('ここに書いてください。', 'Tolong tulis di sini.', 'Please write it here.', [TE_KUDASAI])
NAMAE_KAITE = S('なまえを書いてください。', 'Tolong tulis nama Anda.', 'Please write your name.', [TE_KUDASAI])
EIGO_HANASU = S('えいごを話しますか。', 'Apakah kamu bicara bahasa Inggris?', 'Do you speak English?')
NIHONGO_HANASU = S('毎日にほんごで話します。', 'Setiap hari saya bicara dalam bahasa Jepang.', 'I speak in Japanese every day.',
                   [DE_TOOL])
EIGO_DE = S('えいごで話してください。', 'Tolong bicara dalam bahasa Inggris.', 'Please speak in English.', [DE_TOOL, TE_KUDASAI])
NAN_TO_IU = S('これは何と言いますか。', 'Ini disebut apa?', 'What do you call this?', [KORE])
SUKOSHI_HANASU = S('にほんごをすこし話します。', 'Saya bicara bahasa Jepang sedikit.', 'I speak a little Japanese.')

CARD_YUKKURI = card('ゆっくり話してください',
                    'Kalau belum paham: ゆっくり話してください (bicara pelan), もういちど言ってください (sekali lagi), '
                    '書いてください (tolong tulis).',
                    "When you don't understand: ゆっくり話してください (speak slowly), もういちど言ってください (once more), "
                    '書いてください (please write it).',
                    [YUKKURI_HANASHITE, MOU_ICHIDO_ITTE])
CARD_DE_TOOL = card('N(alat, bahasa)でVます',
                    'で setelah bahasa atau alat artinya dengan atau dalam: えいごで話してください (bicara dalam bahasa '
                    'Inggris), かんじで書いてください (tulis dengan kanji).',
                    'で after a language or tool means in or with: えいごで話してください (speak in English), '
                    'かんじで書いてください (write it in kanji).',
                    [EIGO_DE, NIHONGO_HANASU])

yomu = verb('yomimasu', '読む', 'よむ', 'u', emoji='📖')
kanji_w = word('kanji', 'かんじ')

KANJI_YOMU_Q = S('このかんじは何と読みますか。', 'Kanji ini dibaca apa?', 'How do you read this kanji?', [KONO])
YONDE = S('このかんじを読んでください。', 'Tolong bacakan kanji ini.', 'Please read this kanji for me.', [KONO, TE_KUDASAI])
KANJI_MUZUKASHII = S('かんじはむずかしいですね。', 'Kanji sulit, ya.', 'Kanji is hard, huh.', [NE])
HON_YOMU = S('毎日本を読みます。', 'Setiap hari saya membaca buku.', 'I read books every day.')
KANJI_SUKI = S('かんじが好きです。', 'Saya suka kanji.', 'I like kanji.')
KANJI_KAITE = S('かんじで書いてください。', 'Tolong tulis dengan kanji.', 'Please write it in kanji.', [DE_TOOL, TE_KUDASAI])
NIHONGO_YOMU = S('にほんごの本を読みたいです。', 'Saya ingin membaca buku bahasa Jepang.', 'I want to read Japanese books.', [NO])

T_SLOWLY = SC('Petugas menjelaskan arah terlalu cepat. Kamu bilang ...', 'The staff member explains the way too fast. You say ...',
              YUKKURI_HANASHITE, [KAITE, EIGO_HANASU])
T_WRITE_IT = SC('Kamu tidak bisa menangkap nama tempatnya. Kamu minta petugas menuliskannya ...',
                "You can't catch the name of the place. You ask the staff to write it down ...",
                KAITE, [YONDE, YUKKURI_HANASHITE])
T_READ_KANJI = SC('Kamu melihat kanji di papan yang belum kamu tahu. Kamu bertanya ke temanmu ...',
                  "You see a kanji on a sign that you don't know. You ask your friend ...",
                  KANJI_YOMU_Q, [NAN_TO_IU, KANJI_KAITE])

lesson(
    lambda: sesi(new=[hanasu, iu, kaku], card=CARD_YUKKURI,
                 sents=[YUKKURI_HANASHITE, MOU_ICHIDO_ITTE, KAITE, NAMAE_KAITE, EIGO_HANASU, NAN_TO_IU, SUKOSHI_HANASU]),
    lambda: sesi(new=[yomu, kanji_w], card=CARD_DE_TOOL,
                 sents=[EIGO_DE, NIHONGO_HANASU, KANJI_YOMU_Q, YONDE, KANJI_MUZUKASHII, HON_YOMU, KANJI_SUKI, KANJI_KAITE, NIHONGO_YOMU],
                 tasks=[T_SLOWLY, T_WRITE_IT, T_READ_KANJI]),
)

# ---------- Paw 3: sedang terjadi ----------
furu = verb('furimasu', 'ふる', 'ふる', 'u', 'turun (hujan, salju)', 'fall (rain, snow)', '🌧️')
mado = word('mado', 'まど', meaning='jendela', english='window', emoji='🪟')
shinbun = word('shinbun', '新聞', 'しんぶん', 'koran', 'newspaper', '📰')

AME_FUTTE = S('雨がふっています。', 'Sedang hujan.', "It's raining.", [TE_IMASU])
NANI_SHITE = S('今、何をしていますか。', 'Sekarang kamu sedang apa?', 'What are you doing now?', [TE_IMASU])
TEREBI_MITE = S('テレビを見ています。', 'Saya sedang menonton TV.', "I'm watching TV.", [TE_IMASU])
RINA_BENKYOU_TE = S('リナさんはとしょかんでべんきょうしています。', 'Mbak Rina sedang belajar di perpustakaan.',
                    'Rina is studying at the library.', [SAN, TE_IMASU])
TANAKA_MATTE = S('たなかさんが駅でまっています。', 'Pak Tanaka sedang menunggu di stasiun.', 'Mr. Tanaka is waiting at the station.',
                 [SAN, TE_IMASU])
MADO_AME = S('まどのそとを見てください。雨ですよ。', 'Coba lihat ke luar jendela. Hujan, lho.', "Look out the window. It's raining.",
             [TE_KUDASAI, YO])
GOHAN_TABETE_IRU = S('今ごはんを食べています。', 'Sekarang saya sedang makan.', "I'm eating right now.", [TE_IMASU])
SHINBUN_YONDE = S('たなかさんは新聞を読んでいます。', 'Pak Tanaka sedang membaca koran.', 'Mr. Tanaka is reading the paper.',
                  [SAN, TE_IMASU])
MAIASA_SHINBUN = S('毎朝新聞を読みます。', 'Setiap pagi saya membaca koran.', 'I read the paper every morning.')
AME_FUTTE_IRU_Q = S('そとは雨がふっていますか。', 'Apakah di luar sedang hujan?', 'Is it raining outside?', [TE_IMASU])

CARD_TE_IMASU = card('Vています',
                     'Yang sedang terjadi: bentuk て + います. 雨がふっています, sedang hujan. 見ています, sedang menonton.',
                     'For what is happening now: て form + います. 雨がふっています, it is raining. 見ています, watching.',
                     [AME_FUTTE, TEREBI_MITE])

akeru = verb('akemasu', 'あける', 'あける', 'ru', 'membuka', 'open')
shimeru = verb('shimemasu', 'しめる', 'しめる', 'ru', 'menutup', 'close')

MADO_AKETE = S('まどをあけてください。', 'Tolong buka jendelanya.', 'Please open the window.', [TE_KUDASAI])
MADO_SHIMETE = S('雨ですから、まどをしめてください。', 'Karena hujan, tolong tutup jendelanya.', "It's raining, so please close the window.",
                 [TE_KUDASAI])
MISE_SHIMERU = S('みせは九時にしめます。', 'Tokonya tutup jam sembilan.', 'The shop closes at nine.')
DOA_AKERU = S('あついですね。まどをあけましょう。', 'Panas, ya. Ayo buka jendela.', "It's hot, isn't it. Let's open the window.",
              [NE, MASHOU])
SHIMETE_KUDASAI = S('まどをしめてください。', 'Tolong tutup jendelanya.', 'Please close the window.', [TE_KUDASAI])
GINKOU_SHIMERU_Q = S('ぎんこうは何時にしめますか。', 'Bank tutup jam berapa?', 'What time does the bank close?')

T_RAINING = R('Temanmu menelepon dan bertanya. Di luar sedang hujan:', "Your friend calls and asks. It's raining outside:",
              AME_FUTTE_IRU_Q, S('はい、ふっています。', 'Ya, sedang hujan.', "Yes, it's raining.", [TE_IMASU]),
              [AME_FUTTE, TEREBI_MITE])
T_DOING = R('Ibumu menelepon dan bertanya. Kamu sedang makan:', "Your mother calls and asks. You're eating:",
            NANI_SHITE, GOHAN_TABETE_IRU, [TEREBI_MITE, RINA_BENKYOU_TE])
T_CLOSE_WIN = SC('Hujan masuk lewat jendela kelas. Kamu minta teman di dekat jendela menutupnya ...',
                 'Rain is coming in through the classroom window. You ask the friend by the window to close it ...',
                 MADO_SHIMETE, [MADO_AKETE, DOA_AKERU])

lesson(
    lambda: sesi(new=[furu, mado, shinbun], card=CARD_TE_IMASU,
                 sents=[AME_FUTTE, NANI_SHITE, TEREBI_MITE, SHINBUN_YONDE, TANAKA_MATTE, MADO_AME, MAIASA_SHINBUN,
                        AME_FUTTE_IRU_Q, RINA_BENKYOU_TE]),
    lambda: sesi(new=[akeru, shimeru],
                 sents=[MADO_AKETE, MADO_SHIMETE, MISE_SHIMERU, DOA_AKERU, SHIMETE_KUDASAI, GINKOU_SHIMERU_Q, NANI_SHITE,
                        S('父はぎんこうではたらいています。', 'Ayah saya bekerja di bank.', 'My father works at a bank.',
                          [TE_IMASU])],
                 tasks=[T_RAINING, T_DOING, T_CLOSE_WIN]),
)

# ---------- Paw 4: praktik, meja depan hotel ----------
tetsudau = verb('tetsudaimasu', 'てつだう', 'てつだう', 'u', 'membantu', 'help', '🤝')
ekiin = word('ekiin', 'えきいん', meaning='petugas stasiun', english='station staff', emoji='🧑‍✈️')

P_HOTERU_MATTE = S('すみません、ちょっとまってください。', 'Permisi, tolong tunggu sebentar.', 'Excuse me, please wait a moment.',
                   [TE_KUDASAI])
P_NIMOTSU_TETSUDAU = S('にもつが大きいです。てつだってください。', 'Barangnya besar. Tolong bantu saya.',
                       'My bag is big. Please help me.', [TE_KUDASAI])
P_TETSUDAIMASU = S('てつだいましょうか。', 'Mau saya bantu?', 'Shall I help you?', [MASHOUKA])
P_CHIZU_MISETE = S('みやじまのしゃしんを見せてください。', 'Tolong perlihatkan foto Miyajima.', 'Please show me a picture of Miyajima.',
                   [NO, TE_KUDASAI])
P_EKIIN_KIKU = S('えきいんにきいてください。', 'Tolong tanya ke petugas stasiun.', 'Please ask the station staff.', [TE_KUDASAI])
P_EKIIN_MATTE = S('えきいんがまっていますよ。', 'Petugas stasiun sedang menunggu, lho.', 'The station staff is waiting, you know.',
                  [TE_IMASU, YO])
P_KAITE_KUDASAI = S('ホテルのなまえを書いてください。', 'Tolong tuliskan nama hotelnya.', 'Please write down the hotel name.',
                    [NO, TE_KUDASAI])

P_HELP_BAG = SC('Kamu tiba di hotel dengan koper berat. Kamu minta tolong ke petugas ...',
                'You arrive at the hotel with a heavy suitcase. You ask the staff for help ...',
                P_NIMOTSU_TETSUDAU, [P_TETSUDAIMASU, NIMOTSU_DOKO])
P_OFFER = SC('Seorang nenek membawa barang banyak di lobi. Kamu menawarkan bantuan ...',
             'An elderly woman is carrying a lot of bags in the lobby. You offer to help ...',
             P_TETSUDAIMASU, [P_NIMOTSU_TETSUDAU, CHOTTO_MATTE])
P_MAP = SC('Petugas hotel bilang Miyajima indah. Kamu ingin melihat fotonya dulu. Kamu bilang ...',
           'The clerk says Miyajima is beautiful. You want to see a picture first. You say ...',
           P_CHIZU_MISETE, [MENYUU_MISETE, KAITE])
P_HOTEL_NAME = SC('Kamu takut lupa nama hotelnya. Kamu minta petugas menuliskannya ...',
                  "You're afraid you'll forget the hotel's name. You ask the clerk to write it down ...",
                  P_KAITE_KUDASAI, [NAMAE_KAITE, P_CHIZU_MISETE])

lesson(
    lambda: sesi(new=[tetsudau],
                 sents=[P_HOTERU_MATTE, P_NIMOTSU_TETSUDAU, P_TETSUDAIMASU, P_CHIZU_MISETE, NIMOTSU_MOTTE, KITE],
                 tasks=[P_HELP_BAG, P_OFFER, T_WAIT, T_SLOWLY, T_RAINING, T_CARRY]),
    lambda: sesi(new=[ekiin],
                 sents=[P_EKIIN_KIKU, P_EKIIN_MATTE, P_KAITE_KUDASAI, MADO_AKETE, YONDE, TANAKA_MATTE],
                 tasks=[P_MAP, P_HOTEL_NAME, T_MENU, T_WRITE_IT, T_DOING, T_CLOSE_WIN]),
)
end_unit()

# =====================================================================================================
unit('h-u14', 8, 'Boleh?', 'May I?',
     'Minta izin dan memahami larangan di museum, kuil, dan onsen',
     'Ask permission and understand the rules at museums, shrines, and hot springs', [
         ('Minta izin', 'Ask for permission', 'pola'),
         ('Memahami larangan', "Understand what's not allowed", 'pola'),
         ('Bertanya caranya', 'Ask how to do it', 'pola'),
         ('Praktik: di kuil Miyajima', 'Practice: at the Miyajima shrine', 'cerita'),
     ])

TEMOII = pattern('te-mo-ii', 'Vてもいいですか', 'bolehkah V?', 'may I V?', 'しゃしんをとってもいいですか')
TEWA = pattern('te-wa-ikemasen', 'Vてはいけません', 'tidak boleh V', 'must not V', 'ここではいってはいけません')
TEKARA = pattern('te-kara', 'V1てから、V2ます', 'setelah V1, V2', 'after V1, V2', 'たべてから、しゅくだいをします')
spare('いけません', TEWA)
spare('から', TEKARA)

# ---------- Paw 1: minta izin ----------
toru = verb('torimasu', 'とる', 'とる', 'u', 'mengambil; memotret', 'take; take (a photo)', '📸')
suwaru = verb('suwarimasu', 'すわる', 'すわる', 'u', 'duduk', 'sit', '🪑')

SHASHIN_TOTTEMO = S('しゃしんをとってもいいですか。', 'Bolehkah saya memotret?', 'May I take a picture?', [TEMOII])
SUWATTEMO = S('ここにすわってもいいですか。', 'Bolehkah saya duduk di sini?', 'May I sit here?', [TEMOII])
TABETEMO = S('ここで食べてもいいですか。', 'Bolehkah saya makan di sini?', 'May I eat here?', [TEMOII])
KAETTEMO = S('もう帰ってもいいですか。', 'Bolehkah saya pulang sekarang?', 'May I go home now?', [TEMOII])
SHASHIN_TORU = S('みやじまでしゃしんをとりました。', 'Saya memotret di Miyajima.', 'I took pictures at Miyajima.')
SUWATTE_KUDASAI = S('どうぞ、すわってください。', 'Silakan duduk.', 'Please have a seat.', [TE_KUDASAI])
TOTTEMO_II = S('しゃしんをとってもいいですよ。', 'Boleh memotret, kok.', "You're allowed to take pictures.", [TEMOII, YO])

CARD_TEMOII = card('Vてもいいですか',
                   'Minta izin: bentuk て + もいいですか. しゃしんをとってもいいですか, bolehkah saya memotret? '
                   'Jawaban "boleh": はい、どうぞ.',
                   'To ask permission: て form + もいいですか. しゃしんをとってもいいですか, may I take a picture? '
                   'The answer "yes": はい、どうぞ.',
                   [SHASHIN_TOTTEMO, SUWATTEMO])

kariru = verb('karimasu', 'かりる', 'かりる', 'ru')
hairu = verb('hairimasu', '入る', 'はいる', 'u', 'masuk', 'enter', '🚪')

KASA_KARITEMO = S('かさをかりてもいいですか。', 'Bolehkah saya pinjam payung?', 'May I borrow an umbrella?', [TEMOII])
PEN_KARIRU = S('ペンをかりてもいいですか。', 'Bolehkah saya pinjam pena?', 'May I borrow a pen?', [TEMOII])
HAITTEMO = S('入ってもいいですか。', 'Bolehkah saya masuk?', 'May I come in?', [TEMOII])
HAITTE_KUDASAI = S('どうぞ、入ってください。', 'Silakan, masuk saja.', 'Go ahead, come in.', [TE_KUDASAI])
HON_KARIRU = S('としょかんで本をかりました。', 'Saya meminjam buku di perpustakaan.', 'I borrowed a book from the library.')
HEYA_HAIRU = S('へやに入ります。', 'Saya masuk ke kamar.', "I'm going into the room.")
SUMIMASEN_KARIRU = S('すみません、トイレをかりてもいいですか。', 'Permisi, bolehkah saya numpang ke toilet?',
                     'Excuse me, may I use the restroom?', [TEMOII])

T_PHOTO = SC('Di museum, kamu mau memotret lukisan, tapi belum yakin boleh atau tidak. Kamu bertanya ke petugas ...',
             "At the museum, you want to photograph a painting but aren't sure it's allowed. You ask the staff ...",
             SHASHIN_TOTTEMO, [SHASHIN_TORU, TOTTEMO_II])
T_SEAT = R('Di kereta, seseorang menunjuk kursi kosong di sebelahmu dan bertanya. Kamu mempersilakan:',
           'On the train, someone points at the empty seat next to you and asks. You let them:',
           SUWATTEMO, HAI_DOUZO, [SUWATTE_KUDASAI, KAETTEMO])
T_UMBRELLA = SC('Hujan turun dan kamu tidak bawa payung. Kamu bertanya ke petugas hotel ...',
                "It's raining and you don't have an umbrella. You ask the hotel clerk ...",
                KASA_KARITEMO, [PEN_KARIRU, HAITTEMO])

lesson(
    lambda: sesi(new=[toru, suwaru], card=CARD_TEMOII,
                 sents=[SHASHIN_TOTTEMO, SUWATTEMO, HAI_DOUZO, TABETEMO, KAETTEMO, SHASHIN_TORU, SUWATTE_KUDASAI,
                        TOTTEMO_II]),
    lambda: sesi(new=[kariru, hairu],
                 sents=[KASA_KARITEMO, PEN_KARIRU, HAITTEMO, HAITTE_KUDASAI, HON_KARIRU, HEYA_HAIRU, SUMIMASEN_KARIRU],
                 tasks=[T_PHOTO, T_SEAT, T_UMBRELLA]),
)

# ---------- Paw 2: larangan ----------
tsukau = verb('tsukaimasu', 'つかう', 'つかう', 'u', 'memakai, menggunakan', 'use')
denwasuru = verb('denwashimasu', '電話する', 'でんわする', 'suru')

SHASHIN_DAME = S('ここでしゃしんをとってはいけません。', 'Di sini tidak boleh memotret.', "You can't take pictures here.", [TEWA])
TABETE_WA = S('ここで食べてはいけません。', 'Di sini tidak boleh makan.', "You can't eat here.", [TEWA])
DENWA_DAME = S('でんしゃの中で電話してはいけません。', 'Di dalam kereta tidak boleh menelepon.', "You can't make phone calls on the train.",
               [TEWA, POS])
HAITTE_WA = S('ここに入ってはいけません。', 'Tidak boleh masuk ke sini.', "You can't go in here.", [TEWA])
TSUKATTEMO_Q = S('このカメラをつかってもいいですか。', 'Bolehkah saya memakai kamera ini?', 'May I use this camera?',
                 [KONO, TEMOII])
IIE_TSUKAU_DAME = S('すみません、つかってはいけません。', 'Maaf, tidak boleh dipakai.', "Sorry, you can't use it.", [TEWA])
DENWA_SURU = S('あとで電話します。', 'Nanti saya telepon.', "I'll call you later.")
KEITAI_TSUKAU = S('でんしゃでケータイをつかいますか。', 'Apakah kamu memakai ponsel di kereta?', 'Do you use your phone on the train?')

CARD_TEWA = card('Vてはいけません',
                 'Larangan: bentuk て + はいけません. ここで食べてはいけません, di sini tidak boleh makan. Biasa terlihat '
                 'di papan museum dan kuil.',
                 'For rules: て form + はいけません. ここで食べてはいけません, no eating here. You often see it at '
                 'museums and shrines.',
                 [SHASHIN_DAME, TABETE_WA])

ofuro = word('ofuro', 'おふろ', meaning='bak mandi', english='bath', emoji='🛁')
arau = verb('araimasu', 'あらう', 'あらう', 'u', 'mencuci', 'wash', '🧼')

OFURO_TAORU = S('おふろでおよいではいけません。', 'Di bak mandi tidak boleh berenang.', "You can't swim in the bath.", [TEWA])
OFURO_HAIRU = S('毎晩おふろに入ります。', 'Setiap malam saya berendam di bak mandi.', 'I take a bath every night.')
KARADA_ARAU = S('ここであらってください。', 'Tolong cuci di sini.', 'Please wash here.', [TE_KUDASAI])
OFURO_SHASHIN = S('おふろでしゃしんをとってはいけません。', 'Di pemandian tidak boleh memotret.',
                  "You can't take pictures in the bath.", [TEWA])
OFURO_ATSUI = S('おふろはあついですね。', 'Air bak mandinya panas, ya.', "The bath is hot, isn't it.", [NE])
SARA_ARAU = S('おさらをあらいましょうか。', 'Mau saya cucikan piringnya?', 'Shall I wash the dishes?', [MASHOUKA])
OFURO_HAITTEMO = S('今おふろに入ってもいいですか。', 'Bolehkah saya berendam sekarang?', 'May I take a bath now?', [TEMOII])

T_NO_PHOTO = R('Kamu mengangkat kamera di dalam kuil. Petugas bilang:', 'You raise your camera inside the shrine. The staff says:',
               SHASHIN_DAME, S('すみません。わかりました。', 'Maaf. Saya mengerti.', "Sorry. I understand."),
               [SHASHIN_TOTTEMO, TOTTEMO_II])
T_TRAIN_CALL = SC('Teman barumu dari luar negeri mau menelepon di kereta. Kamu memberi tahu aturannya ...',
                  'Your new friend from abroad wants to make a call on the train. You tell them the rule ...',
                  DENWA_DAME, [DENWA_SURU, KEITAI_TSUKAU])
T_ONSEN = SC('Di onsen, temanmu mau langsung masuk bak. Kamu bilang dia harus membasuh badan dulu ...',
             'At the hot spring, your friend wants to jump straight into the bath. You tell them to wash first ...',
             KARADA_ARAU, [OFURO_HAITTEMO, OFURO_ATSUI])

lesson(
    lambda: sesi(new=[tsukau, denwasuru], card=CARD_TEWA,
                 sents=[SHASHIN_DAME, TABETE_WA, DENWA_DAME, HAITTE_WA, TSUKATTEMO_Q, IIE_TSUKAU_DAME, DENWA_SURU,
                        KEITAI_TSUKAU]),
    lambda: sesi(new=[ofuro, arau],
                 sents=[OFURO_TAORU, OFURO_HAIRU, KARADA_ARAU, OFURO_SHASHIN, OFURO_ATSUI, SARA_ARAU, OFURO_HAITTEMO],
                 tasks=[T_NO_PHOTO, T_TRAIN_CALL, T_ONSEN]),
)

# ---------- Paw 3: caranya ----------
douyatte = word('douyatte', 'どうやって', meaning='bagaimana caranya', english='how (in what way)', pos='q')
kippu = word('kippu', 'きっぷ', meaning='tiket', english='ticket', emoji='🎫')
okane = word('okane', 'おかね')
kanji_form('okane', 'お金')

DOUYATTE_KAU = S('きっぷはどうやって買いますか。', 'Bagaimana cara membeli tiket?', 'How do I buy a ticket?')
DOUYATTE_IKU = S('みやじまへはどうやって行きますか。', 'Bagaimana cara ke Miyajima?', 'How do I get to Miyajima?')
KIPPU_IKURA = S('きっぷはいくらですか。', 'Tiketnya berapa?', 'How much is the ticket?', [IKURA])
OKANE_NAI = S('お金がありません。', 'Saya tidak punya uang.', "I don't have any money.")
KIPPU_KAU = S('駅できっぷを買いました。', 'Saya membeli tiket di stasiun.', 'I bought a ticket at the station.')
DOUYATTE_TSUKAU = S('これはどうやってつかいますか。', 'Ini cara pakainya bagaimana?', 'How do you use this?', [KORE])
OKANE_HARAU = S('お金はここでいいですか。', 'Uangnya di sini, boleh?', 'Is it OK to pay here?')
KIPPU_MISETE = S('きっぷを見せてください。', 'Tolong perlihatkan tiketnya.', 'Please show your ticket.', [TE_KUDASAI])

iremasu = verb('iremasu', '入れる', 'いれる', 'ru', 'memasukkan', 'put in')
te_ = word('te', '手', 'て', 'tangan', 'hand', '✋')

OKANE_IRETE_KARA = S('お金を入れてから、きっぷをとります。', 'Setelah memasukkan uang, ambil tiketnya.',
                     'After you put in the money, take your ticket.', [TEKARA])
TE_ARATTE_KARA = S('手をあらってから、食べてください。', 'Cuci tangan dulu, baru makan.', 'Wash your hands before you eat.',
                   [TEKARA, TE_KUDASAI])
KIPPU_KATTE_KARA = S('きっぷを買ってから、入ってください。', 'Beli tiket dulu, baru masuk.', 'Please buy a ticket before you go in.',
                     [TEKARA, TE_KUDASAI])
TABETE_KARA = S('ごはんを食べてから、べんきょうします。', 'Setelah makan, saya belajar.', 'After eating, I study.', [TEKARA])
OKANE_IRERU = S('ここにお金を入れてください。', 'Tolong masukkan uangnya di sini.', 'Please put the money in here.',
                [TE_KUDASAI])
TE_ARAU = S('手をあらいましたか。', 'Kamu sudah cuci tangan?', 'Did you wash your hands?')
KAETTE_KARA = S('うちへ帰ってから、電話します。', 'Setelah pulang, saya telepon.', "I'll call after I get home.", [TEKARA])

T_HOW_TICKET = SC('Di depan mesin tiket, kamu bingung. Kamu bertanya ke petugas ...',
                  "You're confused at the ticket machine. You ask the staff ...",
                  DOUYATTE_KAU, [KIPPU_IKURA, KIPPU_KAU])
T_HOW_MACHINE = R('Turis bertanya cara memakai mesin tiket:', 'A tourist asks how to use the ticket machine:',
                  DOUYATTE_TSUKAU, OKANE_IRETE_KARA, [OKANE_IRERU, TE_ARATTE_KARA])
T_WASH_FIRST = SC('Adikmu mau langsung makan sepulang dari taman. Kamu bilang ...',
                  'Your little sibling wants to eat right after coming back from the park. You say ...',
                  TE_ARATTE_KARA, [TE_ARAU, TABETE_KARA])

lesson(
    lambda: sesi(new=[douyatte, kippu, okane],
                 sents=[DOUYATTE_KAU, DOUYATTE_IKU, KIPPU_IKURA, OKANE_NAI, KIPPU_KAU, DOUYATTE_TSUKAU, OKANE_HARAU,
                        KIPPU_MISETE]),
    lambda: sesi(new=[iremasu, te_], card=card('V1てから、V2ます',
                                                 'Urutan kegiatan: bentuk て + から, artinya "setelah ...": お金を入れて'
                                                 'から、きっぷをとります.',
                                                 'For order: て form + から means "after ...": お金を入れてから、'
                                                 'きっぷをとります.',
                                                 [OKANE_IRETE_KARA, TABETE_KARA]),
                 sents=[OKANE_IRETE_KARA, TE_ARATTE_KARA, KIPPU_KATTE_KARA, TABETE_KARA, OKANE_IRERU, TE_ARAU, KAETTE_KARA],
                 tasks=[T_HOW_TICKET, T_HOW_MACHINE, T_WASH_FIRST]),
)

# ---------- Paw 4: praktik, kuil Miyajima ----------
yoku = word('yoku', 'よく', meaning='sering; dengan baik', english='often; well', pos='adv')
asa = word('asa', 'あさ')

P_YOKU_KURU = S('みやじまへよく来ますか。', 'Apakah kamu sering datang ke Miyajima?', 'Do you come to Miyajima often?')
P_HAJIMETE = S('いいえ、あまり来ません。', 'Tidak, jarang.', 'No, not very often.')
P_JINJA_TOTTEMO = S('ここでしゃしんをとってもいいですか。', 'Bolehkah saya memotret di sini?', 'May I take photos here?',
                    [TEMOII])
P_KOKO_DAME = S('この中に入ってはいけません。', 'Tidak boleh masuk ke dalam sini.', "You can't go inside here.", [KONO, TEWA])
P_ASA_KURU = S('あさは人がすくないですよ。', 'Pagi hari orangnya sedikit, lho.', "There are fewer people in the morning, you know.",
               [YO])
P_TOTTE_KUDASAI = S('すみません、しゃしんをとってください。', 'Permisi, tolong fotokan saya.', 'Excuse me, could you take a picture of me?',
                    [TE_KUDASAI])

P_FIRST_TIME = R('Petugas kuil yang ramah bertanya. Ini kunjungan pertamamu:', 'A friendly shrine attendant asks. It is your first visit:',
                 P_YOKU_KURU, P_HAJIMETE, [HAI_DOUZO, KIPPU_MISETE])
P_ASK_PHOTO = SC('Di depan gerbang torii, kamu ingin minta turis lain memotretmu ...',
                 'In front of the torii gate, you want to ask another tourist to take your picture ...',
                 P_TOTTE_KUDASAI, [P_JINJA_TOTTEMO, SHASHIN_DAME])
P_INSIDE = R('Kamu melangkah ke area terlarang. Petugas bilang:', 'You step into a restricted area. The attendant says:',
             P_KOKO_DAME, S('すみません。わかりました。', 'Maaf. Saya mengerti.', "Sorry. I understand."), [HAITTEMO, SUWATTEMO])
P_MORNING = SC('Temanmu mau ke kuil saat sepi. Kamu bilang pagi hari orangnya sedikit ...',
               'Your friend wants to visit the shrine when it is quiet. You say there are fewer people in the morning ...',
               P_ASA_KURU, [P_YOKU_KURU, DOUYATTE_IKU])

lesson(
    lambda: sesi(new=[yoku],
                 sents=[P_YOKU_KURU, P_HAJIMETE, P_JINJA_TOTTEMO, P_KOKO_DAME, KIPPU_MISETE, HAITTE_KUDASAI],
                 tasks=[P_FIRST_TIME, P_ASK_PHOTO, T_PHOTO, T_NO_PHOTO, T_HOW_TICKET, T_SEAT]),
    lambda: sesi(new=[asa],
                 sents=[P_ASA_KURU, P_TOTTE_KUDASAI, TOTTEMO_II, OFURO_HAIRU, DOUYATTE_IKU, KIPPU_KATTE_KARA, SUWATTE_KUDASAI, P_YOKU_KURU],
                 tasks=[P_INSIDE, P_MORNING, T_UMBRELLA, T_TRAIN_CALL, T_ONSEN, T_HOW_MACHINE]),
)
end_unit()

stage_exam(8)
checkpoint(8)
