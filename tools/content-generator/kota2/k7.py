# Kota 3 (Okayama), Tahap 7: Unit 13 (pertanyaan sisipan 〜か, 〜かどうか, 〜のは, 〜のが好きです, 〜ので) dan Unit 14
# (bahasa hormat: いらっしゃいます, めしあがります, おっしゃいます, お〜になります, お〜ください).
import core
from core import *
from t1 import KA
from t3 import GA_SUKI
from t5 import TE_KUDASAI
from t7 import TO_OMOU

stage(15, 'Sopan untuk Tamu', 'Polite for Guests',
      'Pertanyaan sisipan, kegiatan sebagai benda, dan bahasa hormat.',
      'Embedded questions, activities as nouns, and respectful speech.', 'tuan-rumah')

gloss('ので', 'ので', 'karena (lebih halus)', 'since, because (softer)')
gloss('なので', 'なので', 'karena (setelah kata benda)', 'since (after a noun)')
gloss('きもちがいい', 'きもちがいい', 'terasa enak, menyegarkan', 'feels good')
gloss('おそく', 'おそく', 'telat, larut', 'late')
gloss('何と', 'なんと', 'apa (yang dikatakan)', 'what (was said)')
gloss('しつれいします', 'しつれいします', 'permisi', 'excuse me', always=True)
gloss('おへや', 'おへや', 'kamar (hormat)', 'room (polite)')
gloss('ごあんないします', 'ごあんないします', 'saya antar (rendah hati)', "I'll show you (humble)")
gloss('おかけください', 'おかけください', 'silakan duduk', 'please have a seat')
gloss('かどうか', 'かどうか', 'apakah ... atau tidak', 'whether or not')


def honor_verb(key, dj, meaning, english, emoji=None):
    """Kata kerja hormat berakhiran る yang pangkal ます-nya berakhiran い (いらっしゃる → いらっしゃいます)."""
    id_ = verb(key, dj, dj, 'u', meaning, english, emoji)
    stem = dj[:-1] + 'い'
    m, me = core._sense(meaning), core._sense(english)
    for name_, suffix in core._POLITE.items():
        VERBS[id_][name_] = (stem + suffix, stem + suffix)
        if name_ != 'masu':
            add_entry(stem + suffix, stem + suffix, core._FORM_ID[name_].format(m=m),
                      core._FORM_EN[name_].format(m=me), item=id_, pos='v', form=name_)
    VERBS[id_]['stem'] = (stem, stem)
    masu = stem + 'ます'
    ITEMS[id_].update({'jp': masu, 'kana': masu, 'romaji': romaji_of(masu), 'audioText': masu})
    add_entry(masu, masu, meaning, english, item=id_, pos='v', form='masu')
    return id_


def o_form(vid, suffix, meaning, english):
    """お + pangkal ます + akhiran (お書きください, お帰りになりました) sebagai satu potongan milik kata kerjanya."""
    sj, sk = VERBS[vid]['stem']
    m, me = core._sense(ITEMS[vid]['meaning']), core._sense(EN[ITEMS[vid]['meaning']])
    fj, fk = 'お' + sj + suffix, 'お' + sk + suffix
    add_entry(fj, fk, meaning.format(m=m), english.format(m=me), item=vid, pos='v', form='o' + suffix)
    # Bentuk kanji dipakai hanya kalau milik kata kerja itu sendiri; まち (kota) bukan pangkal まちます (menunggu).
    surface, uid = KANJI_FORMS.get(sj, (None, None))
    if surface and DICT.get(surface, {}).get('item') == vid:
        KANJI_FORMS[fj] = ('お' + surface + suffix, uid)
        add_entry('お' + surface + suffix, fk, meaning.format(m=m), english.format(m=me), item=vid, pos='v',
                  form='o' + suffix)
        DICT['お' + surface + suffix]['kanji_form'] = True
    return fj


# =====================================================================================================
unit('k2-u13', 15, 'Apakah dan Bahwa', 'Whether and That',
     'Menyisipkan pertanyaan, menyebut kegiatan sebagai benda, dan memberi alasan dengan halus',
     'Embed questions, talk about activities as things, and give reasons politely', [
         ('Tahu jam berapa?', 'Do you know what time?', 'pola'),
         ('Belajar itu menyenangkan', 'Learning is fun', 'pola'),
         ('Karena hujan', 'Because it is raining', 'pola'),
         ('Di museum', 'At the museum', 'cerita'),
     ])

KA_EMB = pattern('ka-umekomi', '(tanya biasa)か、〜', '~ (pertanyaan sisipan)', 'embedded question',
                 'なんじにでるか、しっていますか')
KADOUKA = pattern('ka-dou-ka', '(biasa)かどうか、〜', 'apakah ~ atau tidak', 'whether or not ~',
                  'くるかどうか、わかりません')
NOWA = pattern('no-wa', 'V(kamus)のは〜です', 'V itu ~', 'V-ing is ~', 'にほんごをはなすのはたのしいです')
NOGA = pattern('no-ga-suki', 'V(kamus)のが好きです', 'suka V', 'like V-ing', 'えいがをみるのがすきです')
NODE = pattern('node', '(biasa)ので、〜', 'karena ~ (halus)', 'since ~', 'あめなので、うちにいます')
spare('ので', NODE)
spare('かどうか', KADOUKA)

for _v in ('vocab:kaimasu',):
    if 'potdict' not in VERBS[_v]:
        potential(_v)

# ---------- Pelajaran 1: tahu jam berapa? ----------
compound('vocab:shirabemasu', 'te', 'みます', 'mencoba {m}', 'try {m}ing')
hajimaru = verb('hajimarimasu', 'はじまる', 'はじまる', 'u', 'dimulai', 'start, begin', '🏁')

FUNE_NANJI = S('ふねが何時に出るか、しっていますか。', 'Kamu tahu kapalnya berangkat jam berapa?',
               'Do you know what time the ferry leaves?', [KA_EMB])
DOKO_KAERU = S('どこで買えるか、おしえてください。', 'Tolong beri tahu di mana bisa membelinya.',
               'Please tell me where I can buy it.', [KA_EMB, TE_KUDASAI])
NANJI_HAJIMARU = S('おまつりは何時にはじまるか、わかりません。', 'Saya tidak tahu festivalnya mulai jam berapa.',
                   "I don't know what time the festival starts.", [KA_EMB])
KURU_KADOUKA = S('パーティーに来るかどうか、まだわかりません。', 'Saya belum tahu datang ke pesta atau tidak.',
                 "I don't know yet whether I'm coming to the party.", [KADOUKA])
AITE_KADOUKA = S('みせがあいているかどうか、しらべます。', 'Saya cari tahu tokonya buka atau tidak.',
                 "I'll check whether the shop is open.", [KADOUKA])
OISHII_KADOUKA = S('おいしいかどうか、食べてみます。', 'Saya coba makan untuk tahu enak atau tidak.',
                   "I'll try it to see if it's good.", [KADOUKA])
SHIRABETE_MIRU = S('じゃ、しらべてみます。', 'Kalau begitu, saya cari tahu dulu.', "Okay, I'll look it up.")

CARD_KA = card('(tanya biasa)か、〜・かどうか',
               'Pertanyaan bisa disisipkan ke kalimat lain dengan bentuk biasa + か: 何時に出るか、しっていますか. Kalau tidak ada kata tanya, pakai かどうか (apakah ... atau tidak): 来るかどうか.',
               'A question can sit inside another sentence with the plain form + か: 何時に出るか、しっていますか. Without a question word, use かどうか (whether or not): 来るかどうか.',
               [FUNE_NANJI, KURU_KADOUKA])

lesson(
    lambda: sesi(new=[hajimaru], card=CARD_KA,
                 sents=[FUNE_NANJI, DOKO_KAERU, NANJI_HAJIMARU, KURU_KADOUKA, SHIRABETE_MIRU]),
    lambda: sesi(sents=[AITE_KADOUKA, OISHII_KADOUKA, FUNE_NANJI, KURU_KADOUKA, DOKO_KAERU, SHIRABETE_MIRU]),
    lambda: sesi(sents=[NANJI_HAJIMARU, OISHII_KADOUKA, AITE_KADOUKA, DOKO_KAERU, KURU_KADOUKA, FUNE_NANJI]),
)


@exam_extra
def _r_fune(s):
    reply(s, 'Temanmu bertanya kapan feri berangkat. Kamu tidak tahu, jadi kamu mau mencari tahu:',
          "Your friend asks when the ferry leaves. You don't know, so you'll look it up:", FUNE_NANJI, SHIRABETE_MIRU,
          [OISHII_KADOUKA, KURU_KADOUKA])


# ---------- Pelajaran 2: belajar itu menyenangkan ----------
nigate = word('nigate', 'にがて', meaning='tidak pandai, tidak suka', english='weak at, not good with', emoji='😖',
              pos='na')

HANASU_NOWA = S('日本語を話すのはたのしいです。', 'Bicara bahasa Jepang itu menyenangkan.', 'Speaking Japanese is fun.',
                [NOWA])
KAKU_NOWA = S('かんじを書くのはむずかしいです。', 'Menulis kanji itu sulit.', 'Writing kanji is hard.', [NOWA])
RYOURI_NOGA = S('わたしはりょうりをするのが好きです。', 'Saya suka memasak.', 'I like cooking.', [NOGA])
EIGA_NOGA = S('えいがを見るのが好きです。', 'Saya suka menonton film.', 'I like watching movies.', [NOGA])
OKIRU_NIGATE = S('早くおきるのがにがてです。', 'Saya tidak pandai bangun pagi.', "I'm bad at getting up early.", [NOGA])
NANI_SURU_NOGA = S('何をするのが好きですか。', 'Kamu suka melakukan apa?', 'What do you like doing?', [NOGA, KA])
ARUKU_NOWA = S('あさ、こうえんをあるくのはきもちがいいです。', 'Jalan pagi di taman itu menyegarkan.',
               'Walking in the park in the morning feels great.', [NOWA])

CARD_NOWA = card('V(kamus)のは〜・V(kamus)のが好きです',
                 'の mengubah kegiatan jadi benda, jadi bisa dibicarakan: 話すのはたのしいです (bicara itu menyenangkan). Dengan 好き, 上手, にがて pakai のが: 見るのが好きです.',
                 'の turns an activity into a thing you can talk about: 話すのはたのしいです (speaking is fun). With 好き, 上手, にがて use のが: 見るのが好きです.',
                 [HANASU_NOWA, EIGA_NOGA])

lesson(
    lambda: sesi(card=CARD_NOWA,
                 sents=[HANASU_NOWA, KAKU_NOWA, EIGA_NOGA, RYOURI_NOGA, NANI_SURU_NOGA]),
    lambda: sesi(new=[nigate],
                 sents=[OKIRU_NIGATE, ARUKU_NOWA, NANI_SURU_NOGA, KAKU_NOWA, RYOURI_NOGA, HANASU_NOWA]),
    lambda: sesi(sents=[EIGA_NOGA, OKIRU_NIGATE, ARUKU_NOWA, HANASU_NOWA, KURU_KADOUKA, NANI_SURU_NOGA]),
)


@exam_extra
def _r_suki(s):
    reply(s, 'Teman barumu bertanya hobimu. Kamu suka menonton film:', 'Your new friend asks what you like doing. You like movies:',
          NANI_SURU_NOGA, EIGA_NOGA, [KAKU_NOWA, AITE_KADOUKA])


# ---------- Pelajaran 3: karena hujan ----------
AME_NANODE = S('雨なので、うちにいます。', 'Karena hujan, saya di rumah.', "Since it's raining, I'm staying home.", [NODE])
ATAMA_NODE = S('あたまがいたいので、少し休みます。', 'Karena kepala saya sakit, saya istirahat sebentar.',
               "I have a headache, so I'll rest a bit.", [NODE])
MICHI_NODE = S('道がわからないので、ちずを見ます。', 'Karena tidak tahu jalannya, saya lihat peta.',
               "I don't know the way, so I'll look at the map.", [NODE])
SHIZUKA_NODE = S('ここはしずかなので、ゆっくり本が読めます。', 'Di sini tenang, jadi saya bisa santai membaca buku.',
                 "It's quiet here, so I can read in peace.", [NODE])
OSOKU_NARU = S('おそくなるので、先に帰ってください。', 'Saya akan telat, jadi silakan pulang duluan.',
               "I'll be late, so please go home without me.", [NODE, TE_KUDASAI])
HAJIMETE_NANODE = S('はじめてなので、よくわかりません。', 'Karena baru pertama kali, saya kurang paham.',
                    "It's my first time, so I'm not too sure.", [NODE])

CARD_NODE = card('(biasa)ので、〜',
                 'ので artinya karena, lebih halus daripada から. Cocok untuk menjelaskan alasan ke orang yang dihormati. Kata benda dan kata sifat -na memakai なので: 雨なので.',
                 'ので means because, softer than から. It suits explaining reasons to people you respect. Nouns and na-adjectives take なので: 雨なので.',
                 [AME_NANODE, ATAMA_NODE])

# ---------- Paket kata bergambar ----------
enogu_w = word('enogu', 'えのぐ', 'えのぐ', 'cat lukis', 'paint', '🎨')
choukoku_w = word('choukoku', 'ちょうこく', 'ちょうこく', 'patung', 'sculpture', '🗿')
ENOGU = S('えのぐがあるかどうか、聞きます。', 'Saya akan tanya apakah ada cat lukis atau tidak.', "I'll ask whether they have paint.", [KADOUKA])
CHOUKOKU = S('ちょうこくを見るのが好きです。', 'Saya suka melihat patung.', 'I like looking at sculptures.', [NOGA])

lesson(
    lambda: sesi(new=[enogu_w, choukoku_w], card=CARD_NODE,
                 sents=[AME_NANODE, ATAMA_NODE, MICHI_NODE, HAJIMETE_NANODE, SHIZUKA_NODE, ENOGU, CHOUKOKU]),
    lambda: sesi(sents=[OSOKU_NARU, SHIZUKA_NODE, HAJIMETE_NANODE, AME_NANODE, MICHI_NODE, KAKU_NOWA]),
    lambda: sesi(sents=[ATAMA_NODE, OSOKU_NARU, MICHI_NODE, FUNE_NANJI, EIGA_NOGA, HAJIMETE_NANODE]),
)


@exam_extra
def _s_osoku(s):
    scene(s, 'Kamu masih harus kerja lama. Kamu minta temanmu pulang duluan.',
          'You still have a lot of work. You ask your friend to go home without you.', OSOKU_NARU,
          [AME_NANODE, MICHI_NODE])


# ---------- Pelajaran 4: di museum ----------
compound('vocab:kikimasu', 'te', 'みましょう', 'ayo coba {m}', "let's try {m}ing")
bijutsukan = word('bijutsukan', 'びじゅつかん', meaning='museum seni', english='art museum', emoji='🖼️')
SHASHIN_II_KADOUKA = S('しゃしんをとってもいいかどうか、聞いてみましょう。', 'Ayo tanya dulu boleh memotret atau tidak.',
                       "Let's ask whether we can take photos.", [KADOUKA])
TOTTEMO_II = S('ここでしゃしんをとってもいいですか。', 'Bolehkah saya memotret di sini?', 'May I take photos here?')
SUMIMASEN_DAME = S('すみません、ここではとらないでください。', 'Maaf, di sini jangan memotret.', "Sorry, please don't take photos here.")
NANJI_MADE = S('びじゅつかんは何時までか、しっていますか。', 'Kamu tahu museumnya buka sampai jam berapa?',
               "Do you know what time the museum's open until?", [KA_EMB])


def _r_totte(s):
    reply(s, 'Kamu bertanya ke petugas museum boleh memotret atau tidak. Petugas menjawab:',
          'You ask the museum staff whether photos are allowed. They answer:', TOTTEMO_II, SUMIMASEN_DAME,
          [AME_NANODE, EIGA_NOGA])


def _s_kiite(s):
    scene(s, 'Di museum kamu ingin memotret, tapi tidak yakin boleh. Kamu mengajak temanmu bertanya.',
          'At the museum you want to take photos but are not sure it is allowed. You suggest asking.',
          SHASHIN_II_KADOUKA, [OISHII_KADOUKA, AITE_KADOUKA])


lesson(
    lambda: sesi(new=[bijutsukan],
                 sents=[NANJI_MADE, SHASHIN_II_KADOUKA, TOTTEMO_II, SUMIMASEN_DAME, HAJIMETE_NANODE],
                 extra=[_r_totte, _s_kiite]),
    lambda: sesi(sents=[FUNE_NANJI, SHIRABETE_MIRU, NANJI_HAJIMARU, AITE_KADOUKA, KURU_KADOUKA, DOKO_KAERU, ENOGU, CHOUKOKU],
                 extra=[_r_fune, _s_osoku]),
    lambda: sesi(sents=[NANI_SURU_NOGA, EIGA_NOGA, HANASU_NOWA, ARUKU_NOWA, OKIRU_NIGATE, ATAMA_NODE, ENOGU, CHOUKOKU],
                 extra=[_r_suki, _s_kiite]),
)
kanji_form('hajimarimasu', '始まります')
kanji('始', 'mulai', 'begin', 'シ', 'はじ(まる)')
end_unit()

# =====================================================================================================
unit('k2-u14', 15, 'Bahasa Hormat', 'Respectful Speech',
     'Bicara dengan hormat kepada tamu dan orang yang lebih tua',
     'Speak respectfully to guests and older people', [
         ('Silakan masuk', 'Please come in', 'pola'),
         ('Mau makan apa?', 'What would you like?', 'pola'),
         ('Sudah pulang', 'Has gone home', 'pola'),
         ('Di penginapan', 'At the inn', 'cerita'),
     ])

SONKEI = pattern('sonkeigo', 'いらっしゃいます・めしあがります・おっしゃいます', 'kata kerja hormat', 'respectful verbs',
                 'せんせいはいらっしゃいますか')
O_KUDASAI = pattern('o-kudasai', 'お(pangkal V)ください', 'silakan V (hormat)', 'please V (respectful)',
                    'こちらでおまちください')
O_NINARU = pattern('o-ni-narimasu', 'お(pangkal V)になります', 'V (hormat)', 'V (respectful)', 'もうおかえりになりました')

irassharu = honor_verb('irasshaimasu', 'いらっしゃる', 'datang, pergi, ada (hormat)', 'come, go, be (respectful)', '🙇')
meshiagaru = verb('meshiagarimasu', 'めしあがる', 'めしあがる', 'u', 'makan, minum (hormat)', 'eat, drink (respectful)', '🍵')
ossharu = honor_verb('osshaimasu', 'おっしゃる', 'berkata (hormat)', 'say (respectful)', '💬')

for _v, _m, _e in (('vocab:machimasu', 'silakan {m}', 'please {m}'), ('vocab:kakimasu', 'silakan {m}', 'please {m}'),
                   ('vocab:hairimasu', 'silakan {m}', 'please {m}'), ('vocab:tsukaimasu', 'silakan {m}', 'please {m}')):
    o_form(_v, 'ください', _m, _e)
for _v in ('vocab:kaerimasu', 'vocab:yomimasu'):
    o_form(_v, 'になりました', 'sudah {m} (hormat)', '{m} (respectful, past)')
o_form('vocab:yomimasu', 'になりましたか', 'apakah sudah {m}? (hormat)', 'have you {m}? (respectful)')

# ---------- Pelajaran 1: silakan masuk ----------
DOUZO_OHAIRI = S('どうぞお入りください。', 'Silakan masuk.', 'Please come in.', [O_KUDASAI])
KOCHIRA_OMACHI = S('こちらでおまちください。', 'Silakan tunggu di sini.', 'Please wait here.', [O_KUDASAI])
ONAMAE_OKAKI = S('おなまえをお書きください。', 'Silakan tulis nama Anda.', 'Please write your name.', [O_KUDASAI])
KOCHIRA_OTSUKAI = S('こちらをお使いください。', 'Silakan pakai yang ini.', 'Please use this one.', [O_KUDASAI])
OKAKE = S('どうぞ、おかけください。', 'Silakan duduk.', 'Please have a seat.', [O_KUDASAI])
SHITSUREI = S('しつれいします。', 'Permisi.', 'Excuse me.')

CARD_O_KUDASAI = card('お(pangkal V)ください',
                      'Untuk mempersilakan tamu, pakai お + pangkal ます + ください: まちます → おまちください (silakan tunggu). Lebih sopan daripada まってください.',
                      'To invite a guest to do something, use お + ます-stem + ください: まちます → おまちください (please wait). It is politer than まってください.',
                      [KOCHIRA_OMACHI, DOUZO_OHAIRI])

lesson(
    lambda: sesi(card=CARD_O_KUDASAI,
                 sents=[DOUZO_OHAIRI, KOCHIRA_OMACHI, ONAMAE_OKAKI, SHITSUREI, OKAKE]),
    lambda: sesi(sents=[KOCHIRA_OTSUKAI, OKAKE, ONAMAE_OKAKI, DOUZO_OHAIRI, KOCHIRA_OMACHI, SHITSUREI]),
    lambda: sesi(sents=[KOCHIRA_OMACHI, KOCHIRA_OTSUKAI, OKAKE, DOUZO_OHAIRI, ONAMAE_OKAKI, AME_NANODE]),
)


@exam_extra
def _r_shitsurei(s):
    reply(s, 'Kamu mengetuk pintu kantor guru dan berkata permisi. Guru menjawab:',
          "You knock on the teacher's office door and say excuse me. The teacher answers:", SHITSUREI, DOUZO_OHAIRI,
          [ONAMAE_OKAKI, KOCHIRA_OTSUKAI])


# ---------- Pelajaran 2: mau makan apa? ----------
NANI_MESHIAGARU = S('何をめしあがりますか。', 'Anda mau makan apa?', 'What would you like to have?', [SONKEI, KA])
KOOHII_MESHIAGARU = S('コーヒーをめしあがりますか。', 'Anda mau minum kopi?', 'Would you like some coffee?', [SONKEI, KA])
SENSEI_IRASSHARU = S('先生は今いらっしゃいますか。', 'Apakah Bapak Guru ada sekarang?', 'Is the teacher in at the moment?',
                     [SONKEI, KA])
HIROSHIMA_IRASSHARU = S('先生はあした広島へいらっしゃいます。', 'Besok Bapak Guru pergi ke Hiroshima.',
                        'The teacher is going to Hiroshima tomorrow.', [SONKEI])
NANTO_OSSHARU = S('先生は何とおっしゃいましたか。', 'Bapak Guru bilang apa?', 'What did the teacher say?', [SONKEI, KA])
DOUZO_MESHIAGATTE = S('どうぞめしあがってください。', 'Silakan dinikmati.', 'Please enjoy.', [SONKEI, TE_KUDASAI])
ITADAKIMASU2 = S('ありがとうございます。いただきます。', 'Terima kasih. Selamat makan.', 'Thank you. Let me dig in.')

CARD_SONKEI = card('いらっしゃいます・めしあがります・おっしゃいます',
                   'Untuk orang yang dihormati, beberapa kata kerja diganti kata khusus: います・来ます・行きます → いらっしゃいます, 食べます・飲みます → めしあがります, 言います → おっしゃいます. Untuk dirimu sendiri tetap pakai kata biasa.',
                   'For people you respect, some verbs switch to special words: います・来ます・行きます → いらっしゃいます, 食べます・飲みます → めしあがります, 言います → おっしゃいます. For yourself, keep the normal verbs.',
                   [SENSEI_IRASSHARU, NANI_MESHIAGARU])

lesson(
    lambda: sesi(new=[irassharu, meshiagaru], card=CARD_SONKEI,
                 sents=[SENSEI_IRASSHARU, NANI_MESHIAGARU, KOOHII_MESHIAGARU, DOUZO_MESHIAGATTE, ITADAKIMASU2]),
    lambda: sesi(new=[ossharu],
                 sents=[NANTO_OSSHARU, HIROSHIMA_IRASSHARU, SENSEI_IRASSHARU, KOOHII_MESHIAGARU, DOUZO_MESHIAGATTE]),
    lambda: sesi(sents=[NANI_MESHIAGARU, HIROSHIMA_IRASSHARU, NANTO_OSSHARU, ITADAKIMASU2, KOCHIRA_OMACHI,
                        DOUZO_OHAIRI]),
)


@exam_extra
def _r_douzo(s):
    reply(s, 'Ibu pemilik penginapan menyuguhkan teh dan kue. Kamu menjawab:',
          'The inn owner serves you tea and sweets. You answer:', DOUZO_MESHIAGATTE, ITADAKIMASU2,
          [NANTO_OSSHARU, OKAKE])


@exam_extra
def _s_sensei(s):
    scene(s, 'Kamu menelepon sekolah dan ingin tahu apakah gurumu ada.',
          'You call the school and want to know if your teacher is in.', SENSEI_IRASSHARU,
          [HIROSHIMA_IRASSHARU, NANI_MESHIAGARU])


# ---------- Pelajaran 3: sudah pulang ----------
MOU_OKAERI = S('先生はもうお帰りになりました。', 'Bapak Guru sudah pulang.', 'The teacher has already gone home.', [O_NINARU])
HON_OYOMI = S('この本をお読みになりましたか。', 'Apakah Anda sudah membaca buku ini?', 'Have you read this book?', [O_NINARU])
SHACHOU = S('てんちょうはお帰りになりました。', 'Manajernya sudah pulang.', 'The manager has gone home.', [O_NINARU])
SOU_DESUKA2 = S('そうですか。じゃ、あしたもういちど来ます。', 'Begitu, ya. Kalau begitu, besok saya datang sekali lagi.',
                "I see. I'll come back tomorrow then.")

CARD_O_NINARU = card('お(pangkal V)になります',
                     'Kata kerja lain dibuat hormat dengan お + pangkal ます + になります: 帰ります → お帰りになります. Dipakai untuk kegiatan orang yang dihormati, bukan untuk dirimu sendiri.',
                     'Other verbs become respectful with お + ます-stem + になります: 帰ります → お帰りになります. Use it for what respected people do, never for yourself.',
                     [MOU_OKAERI, HON_OYOMI])

# ---------- Paket kata bergambar ----------
oshibori_w = word('oshibori', 'おしぼり', 'おしぼり', 'handuk basah', 'wet towel', '🧻')
zabuton_w = word('zabuton', 'ざぶとん', 'ざぶとん', 'bantal duduk', 'floor cushion', '🟫')
OSHIBORI = S('おしぼりをお使いください。', 'Silakan pakai handuk basah ini.', 'Please use this wet towel.', [O_KUDASAI])
ZABUTON = S('ざぶとんにおかけください。', 'Silakan duduk di bantal duduk ini.', 'Please sit on the cushion.', [O_KUDASAI])

lesson(
    lambda: sesi(new=[oshibori_w, zabuton_w], card=CARD_O_NINARU,
                 sents=[MOU_OKAERI, HON_OYOMI, SHACHOU, SOU_DESUKA2, SENSEI_IRASSHARU, OSHIBORI, ZABUTON]),
    lambda: sesi(sents=[SHACHOU, SOU_DESUKA2, HON_OYOMI, NANTO_OSSHARU, MOU_OKAERI, KOOHII_MESHIAGARU]),
    lambda: sesi(sents=[HON_OYOMI, MOU_OKAERI, HIROSHIMA_IRASSHARU, ONAMAE_OKAKI, DOUZO_MESHIAGATTE, SHACHOU]),
)


@exam_extra
def _r_okaeri(s):
    reply(s, 'Kamu mencari gurumu di sekolah. Petugas bilang dia sudah pulang. Kamu menjawab:',
          'You look for your teacher at school. Staff say they have gone home. You answer:', MOU_OKAERI, SOU_DESUKA2,
          [HON_OYOMI, ITADAKIMASU2])


# ---------- Pelajaran 4: di penginapan ----------
IRASSHAIMASE = S('いらっしゃいませ。どうぞお入りください。', 'Selamat datang. Silakan masuk.', 'Welcome. Please come in.',
                 [O_KUDASAI])
YOYAKU_SHITA = S('よやくしたキムです。', 'Saya Kim yang sudah memesan.', "I'm Kim, I have a reservation.")
HEYA_ANNAI = S('おへやへごあんないします。', 'Saya antar ke kamar Anda.', "I'll show you to your room.")


def _r_irasshai(s):
    reply(s, 'Kamu tiba di penginapan. Pemilik menyambutmu. Kamu memperkenalkan diri:',
          'You arrive at the inn. The owner welcomes you. You introduce yourself:', IRASSHAIMASE, YOYAKU_SHITA,
          [SENSEI_IRASSHARU, NANI_MESHIAGARU])


def _s_onamae(s):
    scene(s, 'Kamu pemilik penginapan. Tamu perlu menulis namanya di buku tamu.',
          "You run the inn. The guest needs to write their name in the guest book.", ONAMAE_OKAKI,
          [KOCHIRA_OTSUKAI, MOU_OKAERI])


lesson(
    lambda: sesi(sents=[IRASSHAIMASE, YOYAKU_SHITA, ONAMAE_OKAKI, HEYA_ANNAI, KOCHIRA_OMACHI, OKAKE],
                 extra=[_r_irasshai, _s_onamae, _r_douzo]),
    lambda: sesi(sents=[NANI_MESHIAGARU, KOOHII_MESHIAGARU, DOUZO_MESHIAGATTE, ITADAKIMASU2, SENSEI_IRASSHARU,
                        HIROSHIMA_IRASSHARU, OSHIBORI, ZABUTON],
                 extra=[_r_douzo, _s_sensei]),
    lambda: sesi(sents=[MOU_OKAERI, SOU_DESUKA2, NANTO_OSSHARU, HON_OYOMI, SHITSUREI, DOUZO_OHAIRI, OSHIBORI, ZABUTON],
                 extra=[_r_okaeri, _r_shitsurei]),
)
kanji('有', 'ada; punya', 'exist, have', 'ユウ', 'あ(る)')
end_unit()

stage_exam(15)
