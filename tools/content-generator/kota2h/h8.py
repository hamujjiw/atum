# Kota 2 (Hiroshima) baru, Tahap 20 "Aturan dan Kemampuan": Unit h-u15 (apotek, bentuk nai) dan h-u16 (bisa,
# bentuk kamus).
from core import *
from h7 import *  # noqa: F401,F403

stage(20, 'Aturan dan Kemampuan', 'Rules and Skills',
      'Memahami petunjuk obat dan aturan, lalu bilang apa yang bisa kamu lakukan dan mengikuti petunjuk mesin dan jalan.',
      'Understand medicine instructions and rules, then say what you can do and follow instructions for machines and '
      'streets.', 'teman-sehat')

gloss('なりません', 'なりません', '(harus)', '(must)')
gloss('こと', 'こと', 'hal, (me-)', 'thing, -ing')
gloss('まえに', 'まえに', 'sebelum', 'before')
gloss('どうしましたか', 'どうしましたか', 'ada apa?', "what's wrong?", romaji='dō shimashita ka')
gloss('一日', 'いちにち', 'sehari', 'a day')
for _jp, _kana, _id, _en in (('一回', 'いっかい', 'satu kali', 'once'), ('二回', 'にかい', 'dua kali', 'twice'),
                             ('三回', 'さんかい', 'tiga kali', 'three times')):
    gloss(_jp, _kana, _id, _en)
gloss('までに', 'までに', 'paling lambat', 'by (deadline)')
gloss('しんぱい', 'しんぱい', 'khawatir', 'worry')

gloss('おさけ', 'おさけ', 'minuman beralkohol', 'alcohol')
gloss('かみ', 'かみ', 'kertas', 'paper')
gloss('はやく', 'はやく', 'cepat, lebih awal', 'early')
gloss('ありがとうございました', 'ありがとうございました', 'terima kasih (atas yang sudah lewat)', 'thank you (for something done)')
gloss('どの', 'どの', 'yang mana (+ benda)', 'which (+ noun)')
gloss('まがる', 'まがる', 'belok (bentuk kamus)', 'turn (dictionary form)')
gloss('まがって', 'まがって', 'belok (bentuk te)', 'turn (te-form)')
gloss('あおになると', 'あおになると', 'kalau jadi hijau', 'when it turns green')

# =====================================================================================================
unit('h-u15', 20, 'Di Apotek', 'At the Pharmacy',
     'Menjelaskan sakit ringan dan memahami petunjuk obat: jangan, harus, tidak perlu',
     "Describe a minor illness and understand medicine instructions: don't, must, needn't", [
         ('Bilang bagian yang sakit', 'Say what hurts', 'pola'),
         ('Mengikuti "jangan ..."', 'Follow "please don\'t"', 'pola'),
         ('Bilang harus dan tidak perlu', "Say what you must and needn't do", 'pola'),
         ('Praktik: di apotek', 'Practice: at the pharmacy', 'cerita'),
     ])

collect('め', '👁️', 'mata', 'eye', key='me', jp='目')
collect('せ', '📏', 'tinggi badan', 'height (of a person)', key='se')
collect('くだもの', '🍇', 'buah', 'fruit', key='kudamono')

word('genki', '元気', 'げんき')

NAIDE = pattern('naide-kudasai', 'Vないでください', 'tolong jangan V', "please don't V", 'しんぱいしないでください')
NAKEREBA = pattern('nakereba', 'Vなければなりません', 'harus V', 'must V', 'くすりをのまなければなりません')
KAI = pattern('kai', '〜に〜回', '~ kali dalam ~', '~ times per ~', 'いちにちにさんかい')
MADENI = pattern('madeni', 'N(waktu)までに', 'paling lambat N', 'by N (deadline)', 'きんようびまでに')
NAKUTEMO = pattern('nakutemo', 'Vなくてもいいです', 'tidak perlu V', "don't have to V", 'はらわなくてもいいです')
spare('ください', NAIDE)

# ---------- Paw 1: yang sakit ----------
nodo = word('nodo', 'のど', meaning='tenggorokan', english='throat')
itai = adj_i('itai', 'いたい', meaning='sakit', english='painful, hurts', emoji='🤕')
netsu = word('netsu', 'ねつ', meaning='demam', english='fever', emoji='🤒')

DOUSHIMASHITA = S('どうしましたか。', 'Ada apa?', "What's wrong?")
NODO_ITAI = S('のどがいたいです。', 'Tenggorokan saya sakit.', 'My throat hurts.')
NETSU_ARU = S('ねつがあります。', 'Saya demam.', 'I have a fever.')
NETSU_ARU_Q = S('ねつがありますか。', 'Apakah kamu demam?', 'Do you have a fever?')
IIE_NETSU = S('いいえ、ねつはありません。', 'Tidak, saya tidak demam.', "No, I don't have a fever.")
TE_ITAI = S('手がいたいです。', 'Tangan saya sakit.', 'My hand hurts.')
KINOU_NETSU = S('きのうからねつがあります。', 'Saya demam sejak kemarin.', "I've had a fever since yesterday.")
NODO_ITAKATTA = S('きのうはのどがいたかったです。', 'Kemarin tenggorokan saya sakit.', 'My throat hurt yesterday.')

kaze = word('kaze', 'かぜ', meaning='flu, masuk angin', english='cold (illness)', emoji='🤧')
kusuri = word('kusuri', 'くすり', meaning='obat', english='medicine', emoji='💊')

KAZE_DESU = S('かぜですね。', 'Masuk angin, ya.', "It's a cold, isn't it.", [NE])
KUSURI_KUDASAI = S('かぜのくすりをください。', 'Saya minta obat flu.', "I'd like some cold medicine.", [NO, KU])
KUSURI_NOMU = S('このくすりを飲んでください。', 'Tolong minum obat ini.', 'Please take this medicine.', [KONO, TE_KUDASAI])
KAZE_YASUMU = S('かぜですから、今日は休みます。', 'Karena masuk angin, hari ini saya libur.', "I have a cold, so I'm taking today off.",
                [KARA])
KUSURI_NONDA = S('くすりはもう飲みましたか。', 'Kamu sudah minum obat?', 'Have you taken your medicine yet?', [MOU])
KAZE_DAIJOUBU = S('かぜはだいじょうぶですか。', 'Masuk anginnya tidak apa-apa?', 'Is your cold OK?')

T_THROAT = R('Di klinik, dokter bertanya. Tenggorokanmu sakit:', 'At the clinic, the doctor asks. Your throat hurts:',
             DOUSHIMASHITA, NODO_ITAI, [NETSU_ARU_Q, TE_ITAI])
T_COLD_MED = SC('Di apotek, kamu mau membeli obat flu. Kamu bilang ke apoteker ...',
                'At the pharmacy, you want to buy cold medicine. You tell the pharmacist ...',
                KUSURI_KUDASAI, [KUSURI_NOMU, KAZE_DESU])
T_NO_FEVER = R('Apoteker bertanya. Kamu tidak demam:', "The pharmacist asks. You don't have a fever:",
               NETSU_ARU_Q, IIE_NETSU, [NETSU_ARU, KINOU_NETSU])

lesson(
    lambda: sesi(new=[nodo, itai, netsu],
                 sents=[DOUSHIMASHITA, NODO_ITAI, NETSU_ARU, NETSU_ARU_Q, IIE_NETSU, KINOU_NETSU, TE_ITAI, NODO_ITAKATTA]),
    lambda: sesi(new=[kaze, kusuri],
                 sents=[KAZE_DESU, KUSURI_KUDASAI, KUSURI_NOMU, KAZE_YASUMU, KUSURI_NONDA, KAZE_DAIJOUBU],
                 tasks=[T_THROAT, T_COLD_MED, T_NO_FEVER]),
)

# ---------- Paw 2: jangan ----------
wasureru = verb('wasuremasu', 'わすれる', 'わすれる', 'ru', 'lupa', 'forget', '🤔')
oku = verb('okimasu-put', 'おく', 'おく', 'u', 'menaruh', 'put, place')

WASURENAIDE = S('くすりをわすれないでください。', 'Jangan lupa obatnya.', "Don't forget your medicine.", [NAIDE])
OFURO_HAIRANAIDE = S('今日はおふろに入らないでください。', 'Hari ini jangan berendam.', "Please don't take a bath today.", [NAIDE])
SHINPAI_SHINAIDE = S('しんぱいしないでください。', 'Jangan khawatir.', "Please don't worry.", [NAIDE])
KOKO_OKANAIDE = S('ここににもつをおかないでください。', 'Jangan taruh barang di sini.', "Please don't leave your bags here.",
                  [NAIDE])
SAKE_NOMANAIDE = S('おさけを飲まないでください。', 'Jangan minum alkohol.', "Please don't drink alcohol.", [NAIDE])
KAGI_WASURETA = S('かぎをわすれました。', 'Saya lupa membawa kunci.', 'I forgot my keys.')
TSUKUE_OKU = S('本はつくえの上におきました。', 'Bukunya saya taruh di atas meja.', 'I put the book on the desk.', [POS])
KASA_WASURE = S('かさをわすれないでくださいね。', 'Jangan lupa payungnya, ya.', "Don't forget your umbrella, OK?", [NAIDE, NE])

CARD_NAIDE = card('Vないでください',
                  'Minta orang tidak melakukan sesuatu: bentuk ない + でください. 飲む → 飲まない → 飲まないでください. '
                  'Kata kerja -ru: 食べる → 食べない.',
                  'To ask someone not to do something: ない form + でください. 飲む → 飲まない → 飲まないでください. '
                  'For -ru verbs: 食べる → 食べない.',
                  [WASURENAIDE, SAKE_NOMANAIDE])

dasu = verb('dashimasu', '出す', 'だす', 'u', 'menyerahkan, mengeluarkan', 'hand in, take out')
kaesu = verb('kaeshimasu', 'かえす', 'かえす', 'u', 'mengembalikan', 'return (something)')

HON_KAESU = S('この本は金曜日までにかえしてください。', 'Tolong kembalikan buku ini paling lambat hari Jumat.',
              'Please return this book by Friday.', [KONO, MADENI, TE_KUDASAI])
KUJI_MADENI = S('九時までに来てください。', 'Tolong datang paling lambat jam sembilan.', 'Please come by nine.',
                [MADENI, TE_KUDASAI])
KAADO_DASU = S('カードを出してください。', 'Tolong keluarkan kartunya.', 'Please take out your card.', [TE_KUDASAI])
SHOHOU_DASU = S('ここにかみを出してください。', 'Tolong serahkan kertasnya di sini.', 'Please hand in the paper here.',
                [TE_KUDASAI])
KASA_KAESU = S('かさをかえしました。', 'Saya sudah mengembalikan payungnya.', 'I returned the umbrella.')
KAESANAIDE = S('まだかえさないでください。', 'Jangan dikembalikan dulu.', "Please don't return it yet.", [NAIDE])
DASANAIDE = S('ここでケータイを出さないでください。', 'Jangan keluarkan ponsel di sini.', "Please don't take out your phone here.",
              [NAIDE])
ITSU_KAESU = S('いつかえしますか。', 'Kapan kamu mengembalikannya?', 'When will you return it?')

T_DONT_FORGET = SC('Temanmu sakit dan kamu pulang dulu. Kamu mengingatkan dia agar tidak lupa minum obat ...',
                   "Your friend is sick and you're heading home. You remind them not to forget their medicine ...",
                   WASURENAIDE, [KUSURI_NONDA, SHINPAI_SHINAIDE])
T_NO_BATH = R('Kamu bertanya ke dokter apakah boleh berendam malam ini. Dokter bilang:',
              'You ask the doctor if you can take a bath tonight. The doctor says:',
              OFURO_HAIRANAIDE, WAKARIMASHITA,
              [SHINPAI_SHINAIDE, OFURO_HAITTEMO])
T_RETURN = R('Kamu meminjam buku di perpustakaan. Petugas bilang:', 'You borrow a book at the library. The librarian says:',
             HON_KAESU, S('はい、あしたかえします。', 'Baik, besok saya kembalikan.', "OK, I'll return it tomorrow."),
             [KASA_KAESU, ITSU_KAESU])

lesson(
    lambda: sesi(new=[wasureru, oku], card=CARD_NAIDE,
                 sents=[WASURENAIDE, OFURO_HAIRANAIDE, SHINPAI_SHINAIDE, KOKO_OKANAIDE, SAKE_NOMANAIDE, KAGI_WASURETA,
                        TSUKUE_OKU, KASA_WASURE]),
    lambda: sesi(new=[dasu, kaesu], card=card('N(waktu)までに',
                                              'までに artinya paling lambat: 金曜日までにかえしてください (kembalikan '
                                              'paling lambat hari Jumat). まで saja artinya sampai: 五時まではたらきます.',
                                              'までに means by (a deadline): 金曜日までにかえしてください (return it by '
                                              'Friday). まで alone means until: 五時まではたらきます.',
                                              [HON_KAESU, KUJI_MADENI]),
                 sents=[HON_KAESU, KUJI_MADENI, KAADO_DASU, SHOHOU_DASU, KASA_KAESU, KAESANAIDE, DASANAIDE, ITSU_KAESU],
                 tasks=[T_DONT_FORGET, T_NO_BATH, T_RETURN]),
)

# ---------- Paw 3: harus dan tidak perlu ----------
harau = verb('haraimasu', 'はらう', 'はらう', 'u', 'membayar', 'pay', '💴')
shukudai = word('shukudai', 'しゅくだい')
nankai = word('nankai', '何回', 'なんかい', 'berapa kali', 'how many times', pos='q')

KUSURI_NANKAI = S('一日に三回飲んでください。', 'Tolong minum tiga kali sehari.', 'Take it three times a day.', [KAI, TE_KUDASAI])
NANKAI_NOMU_Q = S('一日に何回飲みますか。', 'Sehari minum berapa kali?', 'How many times a day do you take it?', [KAI])
NIKAI_NOMU = S('一日に二回飲みます。', 'Saya minum dua kali sehari.', 'I take it twice a day.', [KAI])

KUSURI_NOMANAKEREBA = S('毎日くすりを飲まなければなりません。', 'Saya harus minum obat setiap hari.',
                        'I have to take medicine every day.', [NAKEREBA])
SHUKUDAI_NAKEREBA = S('今日はしゅくだいをしなければなりません。', 'Hari ini saya harus mengerjakan PR.',
                      'I have to do my homework today.', [NAKEREBA])
HARAWANAKEREBA = S('ここではらわなければなりませんか。', 'Apakah saya harus bayar di sini?', 'Do I have to pay here?',
                   [NAKEREBA])
KAERANAKEREBA = S('もう帰らなければなりません。', 'Saya harus pulang sekarang.', 'I have to go home now.', [NAKEREBA])
OKANE_HARAU = S('お金はあとではらいます。', 'Uangnya nanti saya bayar.', "I'll pay later.")
SHUKUDAI_OOI = S('しゅくだいはたいへんでした。', 'PR-nya berat.', 'The homework was tough.')
NEKEREBA = S('はやくねなければなりません。', 'Saya harus tidur cepat.', 'I have to go to bed early.', [NAKEREBA])

CARD_NAKEREBA = card('Vなければなりません',
                     'Harus: bentuk ない, ganti ない dengan なければなりません. 飲まない → 飲まなければなりません.',
                     'Must: take the ない form and change ない to なければなりません. 飲まない → 飲まなければなりません.',
                     [KUSURI_NOMANAKEREBA, KAERANAKEREBA])

zenbu = word('zenbu', 'ぜんぶ', meaning='semua', english='all, everything', pos='adv')
souji = verb('soujishimasu', 'そうじする', 'そうじする', 'suru', 'bersih-bersih', 'clean (up)', '🧹')

HARAWANAKUTEMO = S('お金ははらわなくてもいいです。', 'Uangnya tidak perlu dibayar.', "You don't have to pay.", [NAKUTEMO])
ZENBU_NOMANAKUTEMO = S('くすりはぜんぶ飲まなくてもいいです。', 'Obatnya tidak perlu diminum semua.',
                       "You don't have to take all the medicine.", [NAKUTEMO])
SOUJI_SHINAKUTEMO = S('今日はそうじしなくてもいいです。', 'Hari ini tidak perlu bersih-bersih.', "You don't need to clean today.",
                      [NAKUTEMO])
KONAKUTEMO = S('あしたは来なくてもいいですよ。', 'Besok tidak perlu datang, lho.', "You don't have to come tomorrow.",
               [NAKUTEMO, YO])
ZENBU_TABETA = S('ぜんぶ食べました。', 'Saya makan semuanya.', 'I ate everything.')
SOUJI_SURU = S('しゅうまつにへやをそうじします。', 'Akhir pekan saya membersihkan kamar.', 'I clean my room on the weekend.')
ZENBU_IKURA = S('ぜんぶでいくらですか。', 'Semuanya berapa?', 'How much is it all together?', [IKURA])

T_PAY_HERE = SC('Di klinik, kamu tidak yakin apakah harus bayar di loket. Kamu bertanya ...',
                "At the clinic, you're not sure if you have to pay at the counter. You ask ...",
                HARAWANAKEREBA, [OKANE_HARAU, ZENBU_IKURA])
T_NO_PAY = R('Pasien lain bertanya ke petugas. Pemeriksaan hari ini gratis. Petugas bilang:',
             'Another patient asks the staff. Today\'s checkup is free. The staff says:',
             HARAWANAKEREBA, HARAWANAKUTEMO, [KUSURI_NOMANAKEREBA, KONAKUTEMO])
T_MUST_GO = SC('Temanmu mengajak lanjut makan, tapi kamu besok ujian. Kamu bilang kamu harus pulang sekarang ...',
               "Your friend wants to keep eating, but you have an exam tomorrow. You say you have to go home now ...",
               KAERANAKEREBA, [NEKEREBA, SHUKUDAI_NAKEREBA])

lesson(
    lambda: sesi(new=[harau, shukudai, nankai], card=CARD_NAKEREBA,
                 sents=[KUSURI_NOMANAKEREBA, SHUKUDAI_NAKEREBA, KUSURI_NANKAI, HARAWANAKEREBA, NANKAI_NOMU_Q, KAERANAKEREBA,
                        NIKAI_NOMU, OKANE_HARAU, SHUKUDAI_OOI, NEKEREBA]),
    lambda: sesi(new=[zenbu, souji], card=card('Vなくてもいいです',
                                                'Tidak perlu: bentuk ない, ganti ない dengan なくてもいいです. はらわない → '
                                                'はらわなくてもいいです.',
                                                "Don't have to: take the ない form and change ない to なくてもいいです. "
                                                'はらわない → はらわなくてもいいです.',
                                                [HARAWANAKUTEMO, SOUJI_SHINAKUTEMO]),
                 sents=[HARAWANAKUTEMO, ZENBU_NOMANAKUTEMO, SOUJI_SHINAKUTEMO, KONAKUTEMO, ZENBU_TABETA, SOUJI_SURU,
                        ZENBU_IKURA],
                 tasks=[T_PAY_HERE, T_NO_PAY, T_MUST_GO]),
)

# ---------- Paw 4: praktik, di apotek ----------
ie = word('ie', 'いえ', meaning='rumah (bangunan)', english='house (building)', emoji='🏡')
takusan = word('takusan', 'たくさん', pos='adv')

P_DOUSHIMASHITA = S('いらっしゃいませ。どうしましたか。', 'Selamat datang. Ada apa?', "Welcome. What's wrong?")
P_NODO_NETSU = S('のどがいたくて、ねつもあります。', 'Tenggorokan saya sakit dan saya juga demam.',
                 'My throat hurts and I have a fever too.', [KUTE])
P_IE_YASUMU = S('いえでゆっくり休んでください。', 'Tolong istirahat yang cukup di rumah.', 'Please get plenty of rest at home.',
                [TE_KUDASAI])
P_MIZU_TAKUSAN = S('みずをたくさん飲んでください。', 'Tolong minum air yang banyak.', 'Please drink plenty of water.',
                   [TE_KUDASAI])
P_NANKAI_Q = S('一日に何回飲みますか。', 'Sehari diminum berapa kali?', 'How many times a day do I take it?')
P_SANKAI = S('一日に三回、ごはんを食べてから飲んでください。', 'Tiga kali sehari, diminum setelah makan.',
             'Three times a day, after meals.', [TEKARA, TE_KUDASAI])
P_TAKUSAN_NEMASU = S('今日はたくさんねます。', 'Hari ini saya tidur yang banyak.', "I'll sleep a lot today.")

P_TELL_SYMPTOM = R('Apoteker bertanya. Tenggorokanmu sakit dan kamu juga demam:', 'The pharmacist asks. Your throat hurts and you have a fever too:',
                   P_DOUSHIMASHITA, P_NODO_NETSU, [KINOU_NETSU, KAZE_DAIJOUBU])
P_HOW_OFTEN = SC('Apoteker memberimu obat. Kamu bertanya berapa kali sehari harus diminum ...',
                 'The pharmacist gives you medicine. You ask how many times a day to take it ...',
                 P_NANKAI_Q, [KUSURI_NONDA, ZENBU_IKURA])
P_DOSAGE = R('Kamu bertanya cara minum obatnya. Apoteker menjawab:', 'You ask how to take the medicine. The pharmacist answers:',
             P_NANKAI_Q, P_SANKAI, [KUSURI_NANKAI, ZENBU_NOMANAKUTEMO])
P_REST = R('Apoteker memberi saran terakhir. Dia bilang:', 'The pharmacist gives one last piece of advice. She says:',
           P_IE_YASUMU, S('はい、ありがとうございます。', 'Baik, terima kasih.', 'OK, thank you.'), [NODO_ITAI, KAZE_YASUMU])

lesson(
    lambda: sesi(new=[ie],
                 sents=[P_DOUSHIMASHITA, P_NODO_NETSU, P_IE_YASUMU, NODO_ITAI, KUSURI_KUDASAI, WASURENAIDE, SHUKUDAI_NAKEREBA, P_ASA_KURU],
                 tasks=[P_TELL_SYMPTOM, P_REST, T_THROAT, T_COLD_MED, T_DONT_FORGET, T_PAY_HERE]),
    lambda: sesi(new=[takusan],
                 sents=[P_MIZU_TAKUSAN, P_NANKAI_Q, P_SANKAI, P_TAKUSAN_NEMASU, HARAWANAKUTEMO, KAESANAIDE, SHUKUDAI_OOI],
                 tasks=[P_HOW_OFTEN, P_DOSAGE, T_NO_FEVER, T_NO_BATH, T_RETURN, T_MUST_GO]),
)
end_unit()

# =====================================================================================================
unit('h-u16', 20, 'Aku Bisa', 'I Can',
     'Bilang apa yang bisa kamu lakukan dan hobimu, lalu mengikuti petunjuk mesin dan jalan',
     'Say what you can do and your hobbies, then follow instructions for machines and streets', [
         ('Bilang bisa', 'Say what you can do', 'pola'),
         ('Bercerita hobi dan urutan', 'Talk about hobbies and routines', 'pola'),
         ('Mengikuti petunjuk', 'Follow instructions', 'pola'),
         ('Praktik: mesin tiket trem', 'Practice: the tram ticket machine', 'cerita'),
     ])

collect('パイロット', '🧑‍✈️', 'pilot', 'pilot', key='pairotto')
collect('ゆめ', '💭', 'mimpi, cita-cita', 'dream', key='yume')
collect('しょうらい', '🔮', 'masa depan', 'the future', key='shourai')

KOTO_DEKIRU = pattern('koto-ga-dekimasu', 'Vことができます', 'bisa V', 'can V', 'ピアノをひくことができます')
MAENI = pattern('mae-ni', 'V(kamus)まえに', 'sebelum V', 'before V-ing', 'ねるまえに')
TO_COND = pattern('to-jouken', 'V(kamus)と、〜', 'kalau V, (pasti) ~', 'when you V, ~ (always)', 'このボタンをおすと、きっぷがでます')
spare('こと', KOTO_DEKIRU)
word('nihon', '日本', 'にほん')

# ---------- Paw 1: bisa ----------
dekiru = verb('dekimasu', 'できる', 'できる', 'ru', 'bisa, dapat', 'can, be able to', '💪')
uta = word('uta', 'うた', meaning='lagu', english='song', emoji='🎤')
utau = verb('utaimasu', 'うたう', 'うたう', 'u', 'menyanyi', 'sing')

NIHONGO_DEKIRU = S('にほんごができます。', 'Saya bisa bahasa Jepang.', 'I can speak Japanese.')
RYOURI_DEKIRU_Q = S('りょうりができますか。', 'Apakah kamu bisa memasak?', 'Can you cook?')
SUKOSHI_DEKIRU = S('すこしできます。', 'Bisa sedikit.', 'A little.',
                   context=('Jawaban untuk "Apakah kamu bisa memasak?"', 'Answer to "Can you cook?"'))
UTA_UTAU = S('毎日うたをうたいます。', 'Setiap hari saya menyanyi.', 'I sing every day.')
UTA_SUKI = S('にほんのうたが好きです。', 'Saya suka lagu Jepang.', 'I like Japanese songs.', [NO])
UTAIMASHOU = S('いっしょにうたいましょう。', 'Ayo menyanyi bareng.', "Let's sing together.", [MASHOU])
EIGO_DEKINAI = S('えいごはできません。', 'Saya tidak bisa bahasa Inggris.', "I can't speak English.")
UTA_JOUZU = S('リナさんはうたが上手です。', 'Mbak Rina pandai menyanyi.', 'Rina is a good singer.', [SAN, GA_JOUZU])

naraimasu = verb('naraimasu', 'ならう', 'ならう', 'u')
oshieru = verb('oshiemasu', 'おしえる', 'おしえる', 'ru')

OYOGU_KOTO = S('およぐことができます。', 'Saya bisa berenang.', 'I can swim.', [KOTO_DEKIRU])
KANJI_YOMU_KOTO = S('かんじを読むことができますか。', 'Apakah kamu bisa membaca kanji?', 'Are you able to read kanji?', [KOTO_DEKIRU])
SUKOSHI_YOMU = S('すこし読むことができます。', 'Saya bisa membaca sedikit.', 'I can read a little.', [KOTO_DEKIRU])
NARAU = S('毎週にほんごをならっています。', 'Setiap minggu saya belajar bahasa Jepang (di kursus).',
          "I'm taking Japanese lessons every week.", [TE_IMASU])
OSHIETE = S('にほんのうたをおしえてください。', 'Tolong ajari saya lagu Jepang.', 'Please teach me a Japanese song.',
            [TE_KUDASAI])
KARAOKE_KOTO = S('ここでうたうことができますか。', 'Apakah di sini bisa menyanyi?', 'Can we sing here?', [KOTO_DEKIRU])
DARE_NARAU = S('だれにならいましたか。', 'Kamu belajar dari siapa?', 'Who did you learn from?')
SENSEI_OSHIERU = S('たなかさんがおしえます。', 'Pak Tanaka yang mengajar.', 'Mr. Tanaka teaches.', [SAN])

CARD_KOTO = card('Vことができます',
                 'Bisa melakukan sesuatu: bentuk kamus (bentuk dasar) + ことができます. およぐ, およぐことができます. '
                 'Bentuk kamus adalah bentuk sebelum ます: およぎます → およぐ.',
                 'To say you can do something: dictionary form + ことができます. およぐ, およぐことができます. The '
                 'dictionary form is the base form: およぎます → およぐ.',
                 [OYOGU_KOTO, KANJI_YOMU_KOTO])

T_CAN_COOK = R('Ibu asrama bertanya. Kamu bisa masak sedikit:', 'The dorm manager asks. You can cook a little:',
               RYOURI_DEKIRU_Q, SUKOSHI_DEKIRU, [NIHONGO_DEKIRU, EIGO_DEKINAI])
T_CAN_SWIM = SC('Temanmu khawatir kamu tidak bisa berenang di Miyajima. Kamu bilang kamu bisa berenang ...',
                "Your friend worries you can't swim at Miyajima. You say you can swim ...",
                OYOGU_KOTO, [UTA_UTAU, KARAOKE_KOTO])
T_READ_KANJI_Q = R('Pak Tanaka menunjuk menu berkanji dan bertanya. Kamu bisa membaca sedikit:',
                   'Mr. Tanaka points to a menu in kanji and asks. You can read a little:',
                   KANJI_YOMU_KOTO, SUKOSHI_YOMU, [SUKOSHI_DEKIRU, EIGO_DEKINAI])

lesson(
    lambda: sesi(new=[dekiru, uta, utau],
                 sents=[NIHONGO_DEKIRU, RYOURI_DEKIRU_Q, SUKOSHI_DEKIRU, UTA_UTAU, UTA_SUKI, UTAIMASHOU, EIGO_DEKINAI,
                        UTA_JOUZU]),
    lambda: sesi(new=[naraimasu, oshieru], card=CARD_KOTO,
                 sents=[OYOGU_KOTO, KANJI_YOMU_KOTO, SUKOSHI_YOMU, NARAU, OSHIETE, KARAOKE_KOTO, DARE_NARAU,
                        SENSEI_OSHIERU],
                 tasks=[T_CAN_COOK, T_CAN_SWIM, T_READ_KANJI_Q]),
)

# ---------- Paw 2: hobi dan urutan ----------
pasokon = word('pasokon', 'パソコン', meaning='komputer', english='computer', emoji='💻')
meeru = word('meeru', 'メール')
tegami = word('tegami', 'てがみ')

PASOKON_TSUKAU = S('毎日パソコンをつかいます。', 'Setiap hari saya memakai komputer.', 'I use a computer every day.')
MEERU_KAKU = S('ともだちにメールを書きます。', 'Saya menulis surel ke teman.', "I'm writing an email to a friend.")
TEGAMI_KAKU = S('ははにてがみを書きました。', 'Saya menulis surat untuk ibu.', 'I wrote a letter to my mom.')
PASOKON_DEKIRU = S('パソコンができますか。', 'Apakah kamu bisa pakai komputer?', 'Can you use a computer?')
MEERU_YOMU = S('あさ、メールを読みます。', 'Pagi hari saya membaca surel.', 'I read my email in the morning.')
TEGAMI_SUKI = S('てがみを書くことが好きです。', 'Saya suka menulis surat.', 'I like writing letters.')
PASOKON_ATARASHII = S('新しいパソコンがほしいです。', 'Saya ingin komputer baru.', 'I want a new computer.', [HOSHII])
MEERU_ARIGATOU = S('メール、ありがとうございました。', 'Terima kasih atas surelnya.', 'Thank you for the email.')

okuru = verb('okurimasu', 'おくる', 'おくる', 'u')

NERU_MAE = S('ねるまえに、本を読みます。', 'Sebelum tidur, saya membaca buku.', 'I read before I go to bed.', [MAENI])
TABERU_MAE = S('食べるまえに、手をあらってください。', 'Sebelum makan, tolong cuci tangan.', 'Please wash your hands before you eat.',
               [MAENI, TE_KUDASAI])
NERU_MAE_Q = S('ねるまえに、何をしますか。', 'Sebelum tidur, kamu ngapain?', 'What do you do before bed?', [MAENI])
KURU_MAE = S('日本へ来るまえに、にほんごをならいました。', 'Sebelum datang ke Jepang, saya belajar bahasa Jepang.',
             'I learned Japanese before coming to Japan.', [MAENI])
MEERU_OKURU = S('あとでメールをおくります。', 'Nanti saya kirim surel.', "I'll send you an email later.")
DERU_MAE = S('うちへ帰るまえに、電話してください。', 'Sebelum pulang, tolong telepon.', 'Please call before you go home.',
             [MAENI, TE_KUDASAI])
TEGAMI_OKURU = S('インドネシアへてがみをおくりました。', 'Saya mengirim surat ke Indonesia.', 'I sent a letter to Indonesia.')

T_BEFORE_BED = R('Teman barumu bertanya. Sebelum tidur kamu membaca buku:', 'Your new friend asks. You read before bed:',
                 NERU_MAE_Q, NERU_MAE, [MEERU_YOMU, TABERU_MAE])
T_SEND_LATER = SC('Temanmu minta fotomu dari Miyajima. Kamu bilang nanti kamu kirim lewat surel ...',
                  'Your friend wants your photos from Miyajima. You say you will email them later ...',
                  MEERU_OKURU, [TEGAMI_OKURU, MEERU_KAKU])
T_LETTER = R('Ibumu bertanya lewat telepon apa yang kamu lakukan kemarin. Kamu menulis surat untuknya:',
             'Your mom asks on the phone what you did yesterday. You wrote her a letter:',
             S('きのうは何をしましたか。', 'Kemarin kamu ngapain?', 'What did you do yesterday?'),
             TEGAMI_KAKU, [MEERU_YOMU, TEGAMI_SUKI])

lesson(
    lambda: sesi(new=[pasokon, meeru, tegami],
                 sents=[PASOKON_TSUKAU, MEERU_KAKU, TEGAMI_KAKU, PASOKON_DEKIRU, MEERU_YOMU, TEGAMI_SUKI, PASOKON_ATARASHII,
                        MEERU_ARIGATOU]),
    lambda: sesi(new=[okuru], card=card('V(kamus)まえに',
                                        'Sebelum melakukan sesuatu: bentuk kamus + まえに. ねるまえに、本を読みます.',
                                        'Before doing something: dictionary form + まえに. ねるまえに、本を読みます.',
                                        [NERU_MAE, TABERU_MAE]),
                 sents=[NERU_MAE, TABERU_MAE, NERU_MAE_Q, KURU_MAE, MEERU_OKURU, DERU_MAE, TEGAMI_OKURU],
                 tasks=[T_BEFORE_BED, T_SEND_LATER, T_LETTER]),
)

# ---------- Paw 3: petunjuk ----------
botan = word('botan', 'ボタン', meaning='tombol', english='button', emoji='🔘')
osu = verb('oshimasu', 'おす', 'おす', 'u', 'menekan', 'press, push')
deru = verb('demasu', '出る', 'でる', 'ru', 'keluar', 'go out', '🚪')

BOTAN_OSHITE = S('このボタンをおしてください。', 'Tolong tekan tombol ini.', 'Please press this button.', [KONO, TE_KUDASAI])
DOCHIRA_BOTAN = S('どのボタンをおしますか。', 'Tombol yang mana yang ditekan?', 'Which button do I press?')
KIPPU_DERU = S('きっぷが出ました。', 'Tiketnya keluar.', 'The ticket came out.')
EKI_DERU = S('八時にいえを出ます。', 'Saya keluar rumah jam delapan.', 'I leave home at eight.')
OSANAIDE = S('このボタンはおさないでください。', 'Jangan tekan tombol ini.', "Please don't press this button.", [KONO, NAIDE])
DEGUCHI_DERU = S('でぐちから出てください。', 'Tolong keluar lewat pintu keluar.', 'Please leave through the exit.', [TE_KUDASAI])
NANJI_DERU = S('何時にうちを出ますか。', 'Kamu keluar rumah jam berapa?', 'What time do you leave home?')

michi = word('michi', '道', 'みち', 'jalan', 'road, street', '🛣️')
shingou = word('shingou', 'しんごう')

OSU_TO = S('このボタンをおすと、きっぷが出ます。', 'Kalau menekan tombol ini, tiketnya keluar.',
           'When you press this button, the ticket comes out.', [KONO, TO_COND])
MASSUGU_TO = S('まっすぐ行くと、駅があります。', 'Kalau jalan lurus, ada stasiun.', 'If you go straight, there is the station.',
               [TO_COND])
MIGI_TO = S('右へまがると、ぎんこうがあります。', 'Kalau belok kanan, ada bank.', 'Turn right and you will see the bank.',
            [TO_COND])
SHINGOU_MIGI = S('しんごうを右へまがってください。', 'Tolong belok kanan di lampu lalu lintas.', 'Please turn right at the traffic light.',
                 [TE_KUDASAI])
MICHI_WAKARANAI = S('道がわかりません。', 'Saya tidak tahu jalannya.', "I don't know the way.")
MICHI_OSHIETE = S('駅までの道をおしえてください。', 'Tolong beri tahu jalan ke stasiun.', 'Please tell me the way to the station.',
                  [TE_KUDASAI])
SHINGOU_TO = S('しんごうがあおになると、行きます。', 'Kalau lampunya hijau, kita jalan.', 'When the light turns green, we go.',
               [TO_COND])

T_PRESS = SC('Di depan mesin tiket, kamu menjelaskan ke temanmu bahwa tiket keluar kalau tombol ini ditekan ...',
             'At the ticket machine, you explain to your friend that the ticket comes out when you press this button ...',
             OSU_TO, [BOTAN_OSHITE, KIPPU_DERU])
T_WAY = SC('Kamu tersesat dan tidak tahu jalan ke stasiun. Kamu bertanya ke orang di jalan ...',
           "You're lost and don't know the way to the station. You ask someone on the street ...",
           MICHI_OSHIETE, [MICHI_WAKARANAI, MASSUGU_TO])
T_STRAIGHT = R('Turis bertanya jalan ke stasiun. Stasiunnya lurus saja:', 'A tourist asks the way to the station. It is straight ahead:',
               S('駅はどこですか。', 'Stasiunnya di mana?', 'Where is the station?', [DOKO]), MASSUGU_TO,
               [MIGI_TO, SHINGOU_MIGI])

lesson(
    lambda: sesi(new=[botan, osu, deru],
                 sents=[BOTAN_OSHITE, DOCHIRA_BOTAN, KIPPU_DERU, EKI_DERU, OSANAIDE, DEGUCHI_DERU, NANJI_DERU]),
    lambda: sesi(new=[michi, shingou], card=card('V(kamus)と、〜',
                                                  'Kalau A, pasti B: bentuk kamus + と. このボタンをおすと、きっぷが出ます. '
                                                  'Sering dipakai untuk petunjuk mesin dan arah jalan.',
                                                  'When A happens, B always follows: dictionary form + と. このボタンを'
                                                  'おすと、きっぷが出ます. Used a lot for machines and directions.',
                                                  [OSU_TO, MASSUGU_TO]),
                 sents=[OSU_TO, MASSUGU_TO, MIGI_TO, SHINGOU_MIGI, MICHI_WAKARANAI, MICHI_OSHIETE, SHINGOU_TO],
                 tasks=[T_PRESS, T_WAY, T_STRAIGHT]),
)

# ---------- Paw 4: praktik, mesin tiket trem ----------
wataru = verb('watarimasu', 'わたる', 'わたる', 'u', 'menyeberang', 'cross')
ganbaru = verb('ganbarimasu', 'がんばる', 'がんばる', 'u', 'berusaha, semangat', 'do your best', '💪')

P_DENSHA_KIPPU = S('すみません、でんしゃのきっぷはどうやって買いますか。', 'Permisi, bagaimana cara membeli tiket kereta?',
                   'Excuse me, how do I buy a train ticket?')
P_OKANE_IRERU_TO = S('お金を入れると、きっぷが出ます。', 'Kalau uangnya dimasukkan, tiketnya keluar.',
                     'When you put in the money, the ticket comes out.', [TO_COND])
P_WATARU = S('道をわたってください。', 'Tolong seberangi jalannya.', 'Please cross the street.', [TE_KUDASAI])
P_WATARU_MAE = S('わたるまえに、右と左を見てください。', 'Sebelum menyeberang, lihat kanan dan kiri.',
                 'Look right and left before you cross.', [MAENI, TE_KUDASAI])
GANBATTE = S('がんばってください。', 'Semangat, ya.', 'Do your best.', [TE_KUDASAI])
GANBARIMASU = S('はい、がんばります。', 'Ya, saya akan berusaha.', "Yes, I'll do my best.")
P_NIHONGO_GANBARU = S('にほんごをがんばります。', 'Saya akan berusaha belajar bahasa Jepang.',
                      "I'll do my best at Japanese.")

P_TRAM_HOW = SC('Kamu mau naik trem di Hiroshima, tapi belum tahu cara beli tiketnya. Kamu bertanya ke petugas ...',
                "You want to ride the Hiroshima streetcar but don't know how to buy a ticket. You ask the staff ...",
                P_DENSHA_KIPPU, [DOUYATTE_KAU, DOCHIRA_BOTAN])
P_TRAM_A = R('Petugas menjelaskan cara memakai mesinnya:', 'The staff explains how to use the machine:',
             DOCHIRA_BOTAN, P_OKANE_IRERU_TO, [OSU_TO, BOTAN_OSHITE])
P_CROSS = SC('Anak kecil di sebelahmu mau menyeberang tanpa melihat. Kamu bilang ...',
             'The little kid next to you wants to cross without looking. You say ...',
             P_WATARU_MAE, [P_WATARU, SHINGOU_TO])
P_CHEER = R('Pak Tanaka tahu kamu ada ujian bahasa Jepang besok. Dia bilang:',
            'Mr. Tanaka knows you have a Japanese test tomorrow. He says:',
            GANBATTE, GANBARIMASU, [P_NIHONGO_GANBARU, SUKOSHI_DEKIRU])

lesson(
    lambda: sesi(new=[wataru],
                 sents=[P_DENSHA_KIPPU, P_OKANE_IRERU_TO, P_WATARU, P_WATARU_MAE, OSU_TO, MICHI_OSHIETE, P_TAKUSAN_NEMASU],
                 tasks=[P_TRAM_HOW, P_TRAM_A, P_CROSS, T_PRESS, T_CAN_COOK, T_BEFORE_BED]),
    lambda: sesi(new=[ganbaru],
                 sents=[GANBATTE, GANBARIMASU, P_NIHONGO_GANBARU, OYOGU_KOTO, NERU_MAE, MASSUGU_TO, SHINGOU_MIGI],
                 tasks=[P_CHEER, T_WAY, T_STRAIGHT, T_CAN_SWIM, T_SEND_LATER, T_READ_KANJI_Q]),
)
end_unit()

stage_exam(20)
checkpoint(20)
