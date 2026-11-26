# Kota 3 (Okayama), Tahap 8: Unit 15 (bahasa rendah hati: まいります, おります, いたします, お〜します,
# 〜ていただけませんか) dan Unit 16 (〜ところです, 〜ているところです, 〜たばかりです, 〜あいだに).
from core import *
from t1 import KA
from t5 import TAI
from k7 import o_form

stage(16, 'Sampai Jumpa, Okayama', 'See You, Okayama',
      'Bahasa rendah hati, tahap kegiatan, dan berpamitan.',
      'Humble speech, stages of an action, and saying goodbye.', 'tamat-okayama')

gloss('おねがいいたします', 'おねがいいたします', 'mohon (rendah hati)', 'I humbly ask')
gloss('しつれいいたします', 'しつれいいたします', 'permisi (rendah hati)', 'excuse me (humble)')
gloss('ところです', 'ところです', 'tahap kegiatan (mau, sedang, baru)', 'about to, in the middle of, just')
gloss('ばかりです', 'ばかりです', 'baru saja', 'just (did)')
gloss('あいだに', 'あいだに', 'selama, sementara', 'while, during')
gloss('また', 'また', 'lagi', 'again')
gloss('気をつけて', 'きをつけて', 'hati-hati (salam)', 'take care')
gloss('おせわになりました', 'おせわになりました', 'terima kasih atas semua bantuannya', 'thank you for everything',
      always=True)
gloss('ばかり', 'ばかり', 'baru saja', 'just (did)')
gloss('そうじ', 'そうじ', 'bersih-bersih', 'clean (up)')
gloss('いろいろ', 'いろいろ', 'berbagai hal', 'all sorts of things')
gloss('こちらこそ', 'こちらこそ', 'saya juga (justru saya)', 'likewise, the pleasure is mine')
gloss('よろしく', 'よろしく', 'mohon (kebaikannya)', 'kindly, best regards')
gloss('もうすぐ', 'もうすぐ', 'sebentar lagi', 'soon')

# =====================================================================================================
unit('k2-u15', 16, 'Bahasa Rendah Hati', 'Humble Speech',
     'Merendahkan diri dengan sopan saat memperkenalkan diri, menawarkan bantuan, dan meminta tolong',
     'Speak humbly when introducing yourself, offering help, and asking for favors', [
         ('Saya datang dari Indonesia', 'I come from Indonesia', 'pola'),
         ('Saya bawakan', 'Let me carry it', 'pola'),
         ('Bisakah Anda ...?', 'Could you ...?', 'pola'),
         ('Perkenalan di acara', 'Introductions at an event', 'cerita'),
     ])

KENJOU = pattern('kenjougo', 'まいります・おります・いたします', 'kata kerja rendah hati', 'humble verbs',
                 'インドネシアからまいりました')
O_SURU = pattern('o-shimasu', 'お(pangkal V)します', 'saya V-kan (rendah hati)', 'let me V (humble)',
                 'おもちしましょうか')
ITADAKE = pattern('te-itadakemasenka', 'Vていただけませんか', 'bisakah Anda V?', 'could you V?',
                  'おしえていただけませんか')

mairu = verb('mairimasu', 'まいる', 'まいる', 'u', 'datang, pergi (rendah hati)', 'come, go (humble)', '🙇')
oru = verb('orimasu-humble', 'おる', 'おる', 'u', 'berada (rendah hati)', 'be (humble)', '🙇')
itasu = verb('itashimasu', 'いたす', 'いたす', 'u', 'melakukan (rendah hati)', 'do (humble)', '🙇')
mousu = verb('moushimasu', 'もうす', 'もうす', 'u', 'bernama (rendah hati)', 'be called (humble)', '📛')

o_form('vocab:mochimasu', 'しましょうか', 'bagaimana kalau saya {m}-kan?', 'shall I {m} it for you?')
o_form('vocab:tetsudaimasu', 'しましょうか', 'bagaimana kalau saya {m}?', 'shall I {m} you?')
o_form('vocab:torimasu', 'しましょうか', 'bagaimana kalau saya {m}-kan?', 'shall I {m} it for you?')
o_form('vocab:machimasu', 'しています', 'saya {m} (rendah hati)', "I'll be {m}ing (humble)")
for _v in ('vocab:iimasu', 'vocab:machimasu', 'vocab:oshiemasu', 'vocab:kakimasu', 'vocab:misemasu'):
    compound(_v, 'te', 'いただけませんか', 'bisakah Anda {m}?', 'could you {m}?')

# ---------- Pelajaran 1: saya datang dari Indonesia ----------
INDONESHIA_MAIRI = S('インドネシアからまいりました。', 'Saya datang dari Indonesia.', 'I come from Indonesia.', [KENJOU])
KIMU_MOUSHIMASU = S('わたしはキムともうします。', 'Nama saya Kim.', 'My name is Kim.', [KENJOU])
SUNDE_ORIMASU = S('今、岡山にすんでおります。', 'Sekarang saya tinggal di Okayama.', "I'm currently living in Okayama.",
                  [KENJOU])
YOROSHIKU_ITASHI = S('どうぞよろしくおねがいいたします。', 'Mohon bimbingannya.', 'It is a pleasure to meet you.')
KOOHII_NI = S('コーヒーにいたします。', 'Saya pilih kopi.', "I'll have coffee.", [KENJOU])
ASHITA_MAIRI = S('あしたもういちどまいります。', 'Besok saya datang lagi.', "I'll come again tomorrow.", [KENJOU])
SHITSUREI_ITASHI = S('しつれいいたします。', 'Mohon izin, permisi.', 'Excuse me.')
DOCHIRA_KARA = S('どちらからいらっしゃいましたか。', 'Anda datang dari mana?', 'Where are you from?')

CARD_KENJOU = card('まいります・おります・いたします',
                   'Untuk merendahkan diri di depan orang yang dihormati, pakai kata khusus untuk kegiatanmu sendiri: 来ます・行きます → まいります, います → おります, します → いたします, 言います (nama) → もうします.',
                   'To be humble in front of people you respect, use special words for your own actions: 来ます・行きます → まいります, います → おります, します → いたします, 言います (your name) → もうします.',
                   [INDONESHIA_MAIRI, KIMU_MOUSHIMASU])

lesson(
    lambda: sesi(new=[mairu, mousu], card=CARD_KENJOU,
                 sents=[INDONESHIA_MAIRI, KIMU_MOUSHIMASU, YOROSHIKU_ITASHI, DOCHIRA_KARA]),
    lambda: sesi(new=[oru, itasu],
                 sents=[SUNDE_ORIMASU, KOOHII_NI, ASHITA_MAIRI, SHITSUREI_ITASHI, INDONESHIA_MAIRI]),
    lambda: sesi(sents=[DOCHIRA_KARA, KIMU_MOUSHIMASU, SUNDE_ORIMASU, KOOHII_NI, ASHITA_MAIRI, YOROSHIKU_ITASHI]),
)


@exam_extra
def _r_dochira(s):
    reply(s, 'Di acara resmi seseorang bertanya asalmu. Kamu dari Indonesia:',
          'At a formal event someone asks where you are from. You are from Indonesia:', DOCHIRA_KARA,
          INDONESHIA_MAIRI, [KOOHII_NI, SUNDE_ORIMASU])


@exam_extra
def _s_koohii(s):
    scene(s, 'Tuan rumah menawarkan teh atau kopi. Kamu memilih kopi dengan sopan.',
          'Your host offers tea or coffee. You politely choose coffee.', KOOHII_NI, [ASHITA_MAIRI, SHITSUREI_ITASHI])


# ---------- Pelajaran 2: saya bawakan ----------
NIMOTSU_OMOCHI = S('にもつをお持ちしましょうか。', 'Bagaimana kalau barangnya saya bawakan?', 'Shall I carry your bags?',
                   [O_SURU])
OTETSUDAI = S('おてつだいしましょうか。', 'Boleh saya bantu?', 'Can I help you?', [O_SURU])
SHASHIN_OTORI = S('しゃしんをおとりしましょうか。', 'Bagaimana kalau saya fotokan?', 'Shall I take your photo?', [O_SURU])
OMACHI_SHITE = S('駅でおまちしています。', 'Saya tunggu di stasiun.', "I'll be waiting for you at the station.", [O_SURU])
ONEGAI_SHIMASU = S('ありがとうございます。おねがいします。', 'Terima kasih. Tolong, ya.', 'Thank you. Yes, please.')
DAIJOUBU_DESU = S('いいえ、だいじょうぶです。', 'Tidak usah, saya bisa sendiri.', "No, I'm fine.")

CARD_O_SURU = card('お(pangkal V)します',
                   'Untuk menawarkan bantuan dengan rendah hati, pakai お + pangkal ます + します: 持ちます → お持ちします (saya bawakan). Sering dengan ましょうか: お持ちしましょうか.',
                   'To humbly offer to do something, use お + ます-stem + します: 持ちます → お持ちします (let me carry it). Often with ましょうか: お持ちしましょうか.',
                   [NIMOTSU_OMOCHI, OTETSUDAI])

lesson(
    lambda: sesi(card=CARD_O_SURU,
                 sents=[NIMOTSU_OMOCHI, OTETSUDAI, ONEGAI_SHIMASU, SHASHIN_OTORI, DAIJOUBU_DESU]),
    lambda: sesi(sents=[OMACHI_SHITE, SHASHIN_OTORI, DAIJOUBU_DESU, NIMOTSU_OMOCHI, ONEGAI_SHIMASU,
                        SUNDE_ORIMASU]),
    lambda: sesi(sents=[OTETSUDAI, OMACHI_SHITE, NIMOTSU_OMOCHI, SHASHIN_OTORI, KOOHII_NI, ONEGAI_SHIMASU]),
)


@exam_extra
def _r_omochi(s):
    reply(s, 'Seorang nenek membawa koper berat. Kamu menawarkan diri, dan dia menerima:',
          'An older woman is carrying a heavy suitcase. You offer, and she accepts:', NIMOTSU_OMOCHI, ONEGAI_SHIMASU,
          [OMACHI_SHITE, KIMU_MOUSHIMASU])


@exam_extra
def _s_shashin(s):
    scene(s, 'Di Korakuen sepasang turis kesulitan berfoto berdua. Kamu menawarkan bantuan.',
          'At Korakuen a couple of tourists struggle to take a photo together. You offer to help.', SHASHIN_OTORI,
          [OTETSUDAI, OMACHI_SHITE])


# ---------- Pelajaran 3: bisakah Anda ...? ----------
MOUICHIDO_ITTE = S('もういちど言っていただけませんか。', 'Bisakah Anda mengulanginya sekali lagi?', 'Could you say that once more?',
                   [ITADAKE])
CHOTTO_MATTE = S('ちょっとまっていただけませんか。', 'Bisakah Anda menunggu sebentar?', 'Could you wait a moment?', [ITADAKE])
MICHI_OSHIETE = S('道をおしえていただけませんか。', 'Bisakah Anda menunjukkan jalannya?', 'Could you tell me the way?',
                  [ITADAKE])
KOKO_NI_KAITE = S('ここに書いていただけませんか。', 'Bisakah Anda menuliskannya di sini?', 'Could you write it here?',
                  [ITADAKE])
SHASHIN_MISETE = S('そのしゃしんを見せていただけませんか。', 'Bisakah Anda memperlihatkan foto itu?',
                   'Could you show me that photo?', [ITADAKE])
II_DESU_YO = S('ええ、いいですよ。', 'Iya, boleh kok.', 'Sure, no problem.')

CARD_ITADAKE = card('Vていただけませんか',
                    'ていただけませんか adalah cara paling sopan untuk minta tolong: おしえていただけませんか (bisakah Anda memberi tahu?). Lebih halus dari てください dan てくださいませんか.',
                    'ていただけませんか is the politest way to ask a favor: おしえていただけませんか (could you tell me?). It is softer than てください or てくださいませんか.',
                    [MICHI_OSHIETE, MOUICHIDO_ITTE])

# ---------- Paket kata bergambar ----------
meishi_w = word('meishi', 'めいし', 'めいし', 'kartu nama', 'business card', '📇')
hanataba_w = word('hanataba', 'はなたば', 'はなたば', 'buket bunga', 'bouquet', '💐')
MEISHI = S('そのめいしを見せていただけませんか。', 'Bisakah Anda memperlihatkan kartu nama itu?', 'Could you show me that business card?', [ITADAKE])
HANATABA = S('はなたばをお持ちしましょうか。', 'Bagaimana kalau buket bunganya saya bawakan?', 'Shall I carry the bouquet for you?', [O_SURU])

lesson(
    lambda: sesi(new=[meishi_w, hanataba_w], card=CARD_ITADAKE,
                 sents=[MOUICHIDO_ITTE, MICHI_OSHIETE, CHOTTO_MATTE, II_DESU_YO, KOKO_NI_KAITE, MEISHI, HANATABA]),
    lambda: sesi(sents=[SHASHIN_MISETE, KOKO_NI_KAITE, II_DESU_YO, MOUICHIDO_ITTE, CHOTTO_MATTE, OTETSUDAI]),
    lambda: sesi(sents=[MICHI_OSHIETE, SHASHIN_MISETE, CHOTTO_MATTE, NIMOTSU_OMOCHI, KOKO_NI_KAITE, DOCHIRA_KARA]),
)


@exam_extra
def _s_mouichido(s):
    scene(s, 'Petugas bicara terlalu cepat dan kamu tidak menangkapnya.', 'The clerk spoke too fast and you missed it.',
          MOUICHIDO_ITTE, [CHOTTO_MATTE, KOKO_NI_KAITE])


@exam_extra
def _r_kaite(s):
    reply(s, 'Kamu minta petugas menuliskan alamatnya. Petugas menjawab:', 'You ask the clerk to write down the address. They answer:',
          KOKO_NI_KAITE, II_DESU_YO, [SHITSUREI_ITASHI, DAIJOUBU_DESU])


# ---------- Pelajaran 4: perkenalan di acara ----------
HAJIMEMASHITE2 = S('はじめまして。わたしはキムともうします。', 'Salam kenal. Nama saya Kim.', 'Nice to meet you. My name is Kim.',
                   [KENJOU])
KOCHIRA_KOSO = S('こちらこそ、よろしくおねがいいたします。', 'Saya juga, mohon bimbingannya.', 'The pleasure is mine.')


def _r_yoroshiku(s):
    reply(s, 'Kamu memperkenalkan diri di acara. Lawan bicaramu menjawab dengan sopan:',
          'You introduce yourself at an event. The other person replies politely:', YOROSHIKU_ITASHI, KOCHIRA_KOSO,
          [OTETSUDAI, CHOTTO_MATTE])


def _s_hajime(s):
    scene(s, 'Kamu Kim. Di acara resmi kamu memperkenalkan diri dengan sopan.',
          "You are Kim. At a formal event you introduce yourself politely.", HAJIMEMASHITE2,
          [ASHITA_MAIRI, SUNDE_ORIMASU])


lesson(
    lambda: sesi(sents=[HAJIMEMASHITE2, YOROSHIKU_ITASHI, KOCHIRA_KOSO, DOCHIRA_KARA, INDONESHIA_MAIRI,
                        SUNDE_ORIMASU],
                 extra=[_s_hajime, _r_yoroshiku, _r_dochira]),
    lambda: sesi(sents=[NIMOTSU_OMOCHI, ONEGAI_SHIMASU, SHASHIN_OTORI, DAIJOUBU_DESU, OMACHI_SHITE, KOOHII_NI, MEISHI, HANATABA],
                 extra=[_r_omochi, _s_shashin, _s_koohii]),
    lambda: sesi(sents=[MOUICHIDO_ITTE, MICHI_OSHIETE, KOKO_NI_KAITE, II_DESU_YO, SHASHIN_MISETE, SHITSUREI_ITASHI, MEISHI, HANATABA],
                 extra=[_s_mouichido, _r_kaite]),
)
end_unit()

# =====================================================================================================
unit('k2-u16', 16, 'Baru Saja', 'Just Now',
     'Menyebut tahap kegiatan dan berpamitan sebelum ke kota berikutnya',
     'Say what stage an action is at and say goodbye before the next city', [
         ('Baru mau berangkat', 'Just about to leave', 'pola'),
         ('Baru saja datang', 'Just arrived', 'pola'),
         ('Selama di Jepang', 'While in Japan', 'pola'),
         ('Sampai jumpa', 'Goodbye', 'cerita'),
     ])

TOKORO = pattern('tokoro', 'V(kamus)ところです・Vているところです・Vたところです', 'mau V, sedang V, baru selesai V',
                 'about to V, in the middle of V-ing, just V-ed', 'いまでるところです')
BAKARI = pattern('ta-bakari', 'Vたばかりです', 'baru saja V', 'have just V-ed', 'にほんへきたばかりです')
AIDANI = pattern('aida-ni', 'V(ている)あいだに・Nのあいだに', 'selama V, sementara V', 'while V-ing, during N',
                 'にほんにいるあいだに')
spare('ところです', TOKORO)
spare('ばかりです', BAKARI)

# ---------- Pelajaran 1: baru mau berangkat ----------
DERU_TOKORO = S('今から出るところです。', 'Saya baru mau berangkat.', "I'm just about to leave.", [TOKORO])
TABERU_TOKORO = S('これからごはんを食べるところです。', 'Saya baru mau makan.', "I'm just about to eat.", [TOKORO])
SHUKUDAI_TOKORO = S('今、しゅくだいをしているところです。', 'Saya sedang mengerjakan PR.', "I'm in the middle of my homework.",
                    [TOKORO])
SHIRABETE_TOKORO = S('今、しらべているところです。', 'Saya sedang mencari tahu.', "I'm looking into it right now.", [TOKORO])
TSUITA_TOKORO = S('今、くうこうについたところです。', 'Saya baru sampai di bandara.', "I've just got to the airport.", [TOKORO])
IMA_DOKO = S('今、どこにいますか。', 'Sekarang kamu di mana?', 'Where are you now?')

CARD_TOKORO = card('ところです',
                   'ところです menunjukkan tahap kegiatan. Bentuk kamus: mau mulai (出るところです). ている: sedang di tengah (しているところです). Bentuk ta: baru selesai (ついたところです).',
                   'ところです shows the stage of an action. Dictionary form: about to start (出るところです). ている: in the middle of it (しているところです). ta-form: just finished (ついたところです).',
                   [DERU_TOKORO, SHUKUDAI_TOKORO])

lesson(
    lambda: sesi(card=CARD_TOKORO,
                 sents=[DERU_TOKORO, TABERU_TOKORO, SHUKUDAI_TOKORO, IMA_DOKO, TSUITA_TOKORO]),
    lambda: sesi(sents=[SHIRABETE_TOKORO, TSUITA_TOKORO, IMA_DOKO, DERU_TOKORO, SHUKUDAI_TOKORO, TABERU_TOKORO]),
    lambda: sesi(sents=[TABERU_TOKORO, SHIRABETE_TOKORO, TSUITA_TOKORO, IMA_DOKO, DERU_TOKORO, CHOTTO_MATTE]),
)


@exam_extra
def _r_ima(s):
    reply(s, 'Temanmu menelepon dan bertanya kamu di mana. Kamu baru sampai di bandara:',
          'Your friend calls and asks where you are. You have just got to the airport:', IMA_DOKO, TSUITA_TOKORO,
          [TABERU_TOKORO, SHIRABETE_TOKORO])


# ---------- Pelajaran 2: baru saja datang ----------
sakki = word('sakki', 'さっき', meaning='tadi', english='a little while ago', emoji='⏱️')
hajimeru = verb('hajimemasu', 'はじめる', 'はじめる', 'ru', 'memulai', 'start (something)', '🚀')
KITA_BAKARI = S('日本へ来たばかりです。', 'Saya baru saja datang ke Jepang.', "I've only just come to Japan.", [BAKARI])
KATTA_BAKARI = S('このくつは買ったばかりです。', 'Sepatu ini baru saja saya beli.', 'I just bought these shoes.', [BAKARI])
TABETA_BAKARI = S('さっき食べたばかりです。', 'Saya baru saja makan.', 'I just ate a little while ago.', [BAKARI])
OKITA_BAKARI = S('おきたばかりなので、まだねむいです。', 'Saya baru bangun, jadi masih ngantuk.',
                 "I just woke up, so I'm still sleepy.", [BAKARI])
HAJIMETA_BAKARI = S('このアプリははじめたばかりです。', 'Saya baru mulai memakai aplikasi ini.',
                    "I've only just started using this app.", [BAKARI])

CARD_BAKARI = card('Vたばかりです',
                   'たばかりです artinya baru saja, dan terasa masih baru bagi pembicara: 来たばかりです (baru saja datang). Bisa beberapa jam atau beberapa bulan lalu, asal masih terasa baru.',
                   'たばかりです means have just, and it still feels recent to the speaker: 来たばかりです (I just came). It can be hours or months ago, as long as it feels new.',
                   [KITA_BAKARI, KATTA_BAKARI])

lesson(
    lambda: sesi(new=[hajimeru, sakki], card=CARD_BAKARI,
                 sents=[KITA_BAKARI, KATTA_BAKARI, TABETA_BAKARI, HAJIMETA_BAKARI]),
    lambda: sesi(sents=[OKITA_BAKARI, HAJIMETA_BAKARI, KITA_BAKARI, TSUITA_TOKORO, TABETA_BAKARI, KATTA_BAKARI]),
    lambda: sesi(sents=[TABETA_BAKARI, OKITA_BAKARI, KATTA_BAKARI, DERU_TOKORO, HAJIMETA_BAKARI, SHUKUDAI_TOKORO]),
)


@exam_extra
def _s_kita(s):
    scene(s, 'Orang Jepang memuji bahasa Jepangmu. Kamu bilang baru saja datang ke Jepang.',
          'A Japanese person compliments your Japanese. You say you have only just come to Japan.', KITA_BAKARI,
          [KATTA_BAKARI, TSUITA_TOKORO])


# ---------- Pelajaran 3: selama di Jepang ----------
NIHON_IRU_AIDA = S('日本にいるあいだに、ふじさんにのぼりたいです。', 'Selama di Jepang, saya ingin mendaki Gunung Fuji.',
                   "While I'm in Japan, I want to climb Mount Fuji.", [AIDANI, TAI])
HAHA_RYOURI_AIDA = S('母がりょうりをしているあいだに、わたしはそうじをしました。',
                     'Sementara ibu memasak, saya bersih-bersih.', 'While my mom was cooking, I cleaned up.', [AIDANI])
NATSUYASUMI_AIDA = S('なつやすみのあいだに、本をたくさん読みます。', 'Selama libur musim panas, saya membaca banyak buku.',
                     "Over the summer holidays, I'll read lots of books.", [AIDANI])
NETEIRU_AIDA = S('ねているあいだに、雨がふりました。', 'Sementara saya tidur, hujan turun.', 'It rained while I was asleep.',
                 [AIDANI])
OKAYAMA_IRU_AIDA = S('岡山にいるあいだに、いろいろな人に会いました。', 'Selama di Okayama, saya bertemu banyak orang.',
                     'While I was in Okayama, I met all kinds of people.', [AIDANI])

CARD_AIDANI = card('V(ている)あいだに・Nのあいだに',
                   'あいだに artinya selama atau sementara: 日本にいるあいだに (selama di Jepang). Kegiatan sesudahnya terjadi di dalam rentang waktu itu. Kata benda memakai の: なつやすみのあいだに.',
                   'あいだに means while or during: 日本にいるあいだに (while I am in Japan). The next action happens inside that span. Nouns take の: なつやすみのあいだに.',
                   [NIHON_IRU_AIDA, NATSUYASUMI_AIDA])

# ---------- Paket kata bergambar ----------
ekiben_w = word('ekiben', 'えきべん', 'えきべん', 'bekal stasiun', 'station bento', '🍱')
sutsukeesu_w = word('sutsukeesu', 'スーツケース', 'スーツケース', 'koper', 'suitcase', '🧳')
EKIBEN = S('えきべんを食べたところです。', 'Saya baru selesai makan bekal stasiun.', "I've just finished my station bento.", [TOKORO])
SUTSUKEESU = S('スーツケースを買ったばかりです。', 'Saya baru saja beli koper.', 'I just bought a suitcase.', [BAKARI])

lesson(
    lambda: sesi(new=[ekiben_w, sutsukeesu_w], card=CARD_AIDANI,
                 sents=[NIHON_IRU_AIDA, NATSUYASUMI_AIDA, NETEIRU_AIDA, HAHA_RYOURI_AIDA, EKIBEN, SUTSUKEESU]),
    lambda: sesi(sents=[OKAYAMA_IRU_AIDA, HAHA_RYOURI_AIDA, NIHON_IRU_AIDA, KITA_BAKARI, NETEIRU_AIDA]),
    lambda: sesi(sents=[NATSUYASUMI_AIDA, OKAYAMA_IRU_AIDA, NETEIRU_AIDA, SHUKUDAI_TOKORO, HAJIMETA_BAKARI,
                        NIHON_IRU_AIDA]),
)


@exam_extra
def _s_fuji(s):
    scene(s, 'Temanmu bertanya keinginanmu selama di Jepang. Kamu ingin mendaki Gunung Fuji.',
          'Your friend asks what you want to do while in Japan. You want to climb Mount Fuji.', NIHON_IRU_AIDA,
          [NATSUYASUMI_AIDA, NETEIRU_AIDA])


# ---------- Pelajaran 4: sampai jumpa ----------
OSEWA = S('いろいろおせわになりました。', 'Terima kasih atas semua bantuannya.', 'Thank you for everything.')
tsugi = word('tsugi', 'つぎ', meaning='berikutnya', english='next', emoji='➡️')
MATA_AIMASHOU = S('また会いましょう。', 'Sampai jumpa lagi.', "Let's meet again.")
KI_WO_TSUKETE = S('気をつけて。', 'Hati-hati di jalan.', 'Take care.')
MOUSUGU_DERU = S('ひこうきはもうすぐ出ます。', 'Pesawatnya sebentar lagi berangkat.', 'The plane is leaving soon.')
TSUGI_WA = S('つぎはどこへ行くんですか。', 'Berikutnya kamu mau ke mana?', 'Where are you heading next?')


def _r_osewa(s):
    reply(s, 'Kamu berpamitan dan berterima kasih atas semua bantuan. Temanmu menjawab:',
          'You say goodbye and thank them for everything. Your friend answers:', OSEWA, MATA_AIMASHOU,
          [TABETA_BAKARI, IMA_DOKO])


def _r_kiwotsukete(s):
    reply(s, 'Temanmu mengajak bertemu lagi. Kamu membalas:', 'Your friend says to meet again. You reply:',
          MATA_AIMASHOU, KI_WO_TSUKETE, [OSEWA, DERU_TOKORO])


def _s_deru(s):
    scene(s, 'Temanmu menelepon saat kamu sudah di depan gerbang. Kamu bilang baru mau berangkat.',
          "Your friend calls when you're already at the gate. You say you're just about to leave.", DERU_TOKORO,
          [TSUITA_TOKORO, KITA_BAKARI])


lesson(
    lambda: sesi(new=[tsugi], sents=[OSEWA, MATA_AIMASHOU, KI_WO_TSUKETE, MOUSUGU_DERU, TSUGI_WA, DERU_TOKORO],
                 extra=[_r_osewa, _r_kiwotsukete, _s_deru]),
    lambda: sesi(sents=[IMA_DOKO, TSUITA_TOKORO, KITA_BAKARI, HAJIMETA_BAKARI, OKAYAMA_IRU_AIDA, OSEWA, EKIBEN, SUTSUKEESU],
                 extra=[_r_ima, _s_kita]),
    lambda: sesi(sents=[NIHON_IRU_AIDA, NATSUYASUMI_AIDA, SHIRABETE_TOKORO, TSUGI_WA, MATA_AIMASHOU, KI_WO_TSUKETE, EKIBEN, SUTSUKEESU],
                 extra=[_s_fuji, _r_osewa]),
)
kanji_form('tsugi', '次')
kanji('次', 'berikutnya', 'next', 'ジ', 'つぎ')
end_unit()

stage_exam(16)
