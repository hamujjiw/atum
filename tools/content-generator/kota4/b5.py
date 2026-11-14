# Kota 4 (Kobe), Tahap 5 Kabar Lingkungan (stage 26): Unit 9 (Nについて, Nによると〜そうです, Nによって, Nとして) dan
# Unit 10 (〜おかげで, 〜せいで, 〜ために (sebab), 〜ところでした).
from core import *
from t2 import NE, MASHOU, MASENKA
from t5 import TAI, TE_KUDASAI, TE_IMASU, TEKARA
from t6 import NARU, NAIDE
from t8 import TE_KURERU
from k2 import TESHIMAU
from k3 import TEMIRU
from k4 import BA, YOUNI, TAMENI
from k5 import SOU_DENBUN, YASUI_NIKUI
from k7 import NODE
from k8 import TOKORO

# =====================================================================================================
unit('k4-u9', 26, 'Tentang Itu', 'About That',
     'Membicarakan suatu topik dan menyebut dari mana kabarnya',
     'Talk about a topic and say where the news came from', [
         ('Soal apa', 'What about', 'pola'),
         ('Kata pengumuman', 'The notice says', 'pola'),
         ('Beda-beda', 'It depends', 'pola'),
         ('Rapat warga', 'The neighborhood meeting', 'cerita'),
     ])

gloss('について', 'について', 'tentang', 'about')
gloss('によって', 'によって', 'tergantung, menurut', 'depending on')
gloss('として', 'として', 'sebagai', 'as')

NITSUITE = pattern('nitsuite', 'Nについて', 'tentang N', 'about N', 'ごみのルールについてせつめいします')
NIYORUTO = pattern('niyoruto', 'Nによると、〜そうです', 'menurut N, katanya ~', 'according to N, ~',
                   'おしらせによると、あしたはみずがでないそうです')
NIYOTTE = pattern('niyotte', 'Nによって〜', 'berbeda-beda tergantung N', 'differs depending on N',
                  'ちいきによって、ごみのルールがちがいます')
TOSHITE = pattern('toshite', 'Nとして', 'sebagai N', 'as N', 'ボランティアとしてさんかします')

# ---------- Pelajaran 1: soal apa ----------
oshirase = word('oshirase', 'お知らせ', 'おしらせ', meaning='pengumuman', english='notice, announcement', emoji='📢')
keijiban = word('keijiban', 'けいじばん', meaning='papan pengumuman', english='bulletin board', emoji='📌')

GOMI_NITSUITE = S('ごみのルールについて、お知らせがあります。', 'Ada pengumuman tentang aturan sampah.',
                  "There's a notice about the garbage rules.", [NITSUITE])
KOBE_CHIZU = S('こうべのちずを買いました。', 'Saya membeli peta Kobe.', 'I bought a map of Kobe.')
KOBE_NITSUITE = S('こうべについて、もっとしりたいです。', 'Saya ingin tahu lebih banyak tentang Kobe.',
                  'I want to know more about Kobe.', [NITSUITE, TAI])
KEIJIBAN_MITE = S('けいじばんのお知らせを見てください。', 'Tolong lihat pengumuman di papan pengumuman.',
                  'Please check the notice on the bulletin board.', [TE_KUDASAI])
KEIJIBAN_EKI = S('けいじばんは、えきの前にあります。', 'Papan pengumumannya ada di depan stasiun.',
                 'The bulletin board is in front of the station.')
TABEMONO_HANASHI = S('友だちと、こうべのりょうりについて話しました。', 'Saya mengobrol dengan teman tentang masakan Kobe.',
                     'I talked with a friend about Kobe food.', [NITSUITE])

CARD_NITSUITE = card('Nについて',
                     'の hanya menyambung dua kata benda: こうべのちずを買いました. について artinya tentang, untuk topik yang dibicarakan, dijelaskan, atau ditanyakan: ごみのルールについて、お知らせがあります. Sesudah について biasanya datang kata kerja seperti 話します atau しりたいです.',
                     'の just links two nouns: こうべのちずを買いました. について means about, for the topic you talk about, explain, or ask about: ごみのルールについて、お知らせがあります. It usually comes before verbs like 話します or しりたいです.',
                     [KOBE_CHIZU, GOMI_NITSUITE, TABEMONO_HANASHI])

setsumei = word('setsumei', '説明', 'せつめい', meaning='penjelasan', english='explanation')
naiyou = word('naiyou', 'ないよう', meaning='isi (tulisan, acara)', english='content, details')

MATSURI_SETSUMEI = S('町のおまつりについて、説明がありました。', 'Ada penjelasan tentang festival kota.',
                     'There was an explanation about the town festival.', [NITSUITE])
MOUICHIDO_SETSUMEI = S('もう一度説明してください。', 'Tolong jelaskan sekali lagi.', 'Please explain it once more.',
                       [TE_KUDASAI])
NAIYOU_WAKARANAI = S('お知らせのないようが、よくわかりません。', 'Saya kurang paham isi pengumumannya.',
                     "I don't really understand what the notice says.")
SETSUMEI_YASUI = S('説明がわかりやすかったです。', 'Penjelasannya mudah dipahami.', 'The explanation was easy to follow.',
                   [YASUI_NIKUI])
NAIYOU_NITSUITE = S('ないようについて、となりの人に聞きました。', 'Saya bertanya ke tetangga sebelah tentang isinya.',
                    'I asked my next-door neighbor about the details.', [NITSUITE])

event = word('ibento', 'イベント', meaning='acara', english='event', emoji='🎪')

EVENT_ARU = S('日曜日に、こうえんでイベントがあります。', 'Hari Minggu ada acara di taman.',
              "There's an event in the park on Sunday.")
EVENT_NITSUITE = S('イベントについて、けいじばんにお知らせがあります。',
                   'Di papan pengumuman ada pengumuman tentang acaranya.',
                   "There's a notice about the event on the bulletin board.", [NITSUITE])
EVENT_IKITAI = S('そのイベントに行ってみたいです。', 'Saya ingin coba datang ke acara itu.',
                 "I'd like to check out that event.", [TEMIRU, TAI])

lesson(
    lambda: sesi(new=[oshirase, keijiban], card=CARD_NITSUITE,
                 sents=[GOMI_NITSUITE, KOBE_CHIZU, KOBE_NITSUITE, KEIJIBAN_MITE, KEIJIBAN_EKI, TABEMONO_HANASHI]),
    lambda: sesi(new=[setsumei, naiyou],
                 sents=[MATSURI_SETSUMEI, MOUICHIDO_SETSUMEI, NAIYOU_WAKARANAI, SETSUMEI_YASUI, NAIYOU_NITSUITE,
                        GOMI_NITSUITE, KEIJIBAN_MITE]),
    lambda: sesi(new=[event],
                 sents=[EVENT_ARU, EVENT_NITSUITE, EVENT_IKITAI, MATSURI_SETSUMEI, NAIYOU_WAKARANAI, KOBE_NITSUITE,
                        TABEMONO_HANASHI, SETSUMEI_YASUI]),
)


@exam_extra
def _s_mouichido(s):
    scene(s, 'Di balai warga, kamu tidak menangkap penjelasan petugas. Kamu bilang:',
          "At the community hall, you didn't catch what the staff explained. You say:", MOUICHIDO_SETSUMEI,
          [EVENT_ARU, KOBE_CHIZU])


# ---------- Pelajaran 2: kata pengumuman ----------
chiiki = word('chiiki', 'ちいき', meaning='daerah, lingkungan', english='area, community')
jichikai = word('jichikai', 'じちかい', meaning='perkumpulan warga', english='residents\' association')

CHIIKI_SHIZUKA = S('このちいきは、しずかだそうです。', 'Katanya daerah ini tenang.', 'I hear this area is quiet.',
                   [SOU_DENBUN])
JICHIKAI_NIYORUTO = S('じちかいの人によると、来週おまつりがあるそうです。',
                      'Menurut orang perkumpulan warga, katanya minggu depan ada festival.',
                      "According to the residents' association, there's a festival next week.", [NIYORUTO])
OSHIRASE_NIYORUTO = S('お知らせによると、あしたは水が出ないそうです。',
                      'Menurut pengumuman, katanya besok air tidak mengalir.',
                      "According to the notice, there'll be no water tomorrow.", [NIYORUTO])
JICHIKAI_HAIRU = S('じちかいに入りました。', 'Saya bergabung dengan perkumpulan warga.',
                   "I joined the residents' association.")
CHIIKI_HITO = S('ちいきの人は、みんなしんせつです。', 'Orang-orang di lingkungan ini semuanya baik.',
                'Everyone in the neighborhood is kind.')

CARD_NIYORUTO = card('Nによると、〜そうです',
                     'そうです saja sudah berarti katanya: このちいきは、しずかだそうです. Untuk menyebut dari mana kabarnya, tambahkan Nによると di depan: お知らせによると、あしたは水が出ないそうです. Ujung kalimatnya tetap そうです.',
                     'そうです alone already means I hear: このちいきは、しずかだそうです. To say where the news came from, put Nによると in front: お知らせによると、あしたは水が出ないそうです. The sentence still ends with そうです.',
                     [CHIIKI_SHIZUKA, OSHIRASE_NIYORUTO, JICHIKAI_NIYORUTO])

yotei = word('yotei', '予定', 'よてい', meaning='rencana, jadwal', english='plans, schedule')
chirashi = word('chirashi', 'ちらし', meaning='selebaran', english='flyer', emoji='📄')

YOTEI_ARU = S('あしたは何か予定がありますか。', 'Besok ada rencana?', 'Do you have any plans tomorrow?')
YOTEI_KAWATTA = S('予定が変わりました。', 'Rencananya berubah.', 'The plans changed.')
CHIRASHI_NIYORUTO = S('ちらしによると、イベントは十時に始まるそうです。',
                      'Menurut selebaran, katanya acaranya mulai jam sepuluh.',
                      'According to the flyer, the event starts at ten.', [NIYORUTO])
CHIRASHI_MORATTA = S('えきでちらしをもらいました。', 'Saya dapat selebaran di stasiun.', 'I got a flyer at the station.')

shimekiri = word('shimekiri', 'しめきり', meaning='batas waktu', english='deadline')

SHIMEKIRI_ITSU = S('しめきりはいつですか。', 'Batas waktunya kapan?', "When's the deadline?")
SHIMEKIRI_NIYORUTO = S('お知らせによると、しめきりは金曜日だそうです。',
                       'Menurut pengumuman, katanya batas waktunya hari Jumat.',
                       'According to the notice, the deadline is Friday.', [NIYORUTO])
SHIMEKIRI_MAE = S('しめきりの前に、出してください。', 'Tolong serahkan sebelum batas waktu.',
                  'Please hand it in before the deadline.', [TE_KUDASAI])
EVENT_NANJI = S('イベントは何時からですか。', 'Acaranya mulai jam berapa?', 'What time does the event start?')

lesson(
    lambda: sesi(new=[chiiki, jichikai], card=CARD_NIYORUTO,
                 sents=[CHIIKI_SHIZUKA, OSHIRASE_NIYORUTO, JICHIKAI_NIYORUTO, JICHIKAI_HAIRU, CHIIKI_HITO,
                        GOMI_NITSUITE]),
    lambda: sesi(new=[yotei, chirashi],
                 sents=[YOTEI_ARU, YOTEI_KAWATTA, CHIRASHI_NIYORUTO, CHIRASHI_MORATTA, OSHIRASE_NIYORUTO,
                        JICHIKAI_NIYORUTO, EVENT_NITSUITE]),
    lambda: sesi(new=[shimekiri],
                 sents=[SHIMEKIRI_ITSU, SHIMEKIRI_NIYORUTO, SHIMEKIRI_MAE, EVENT_NANJI, CHIIKI_SHIZUKA, YOTEI_KAWATTA,
                        CHIRASHI_MORATTA, NAIYOU_NITSUITE]),
)


@exam_extra
def _r_chirashi(s):
    reply(s, 'Tetanggamu bertanya jam berapa acara di taman mulai. Kamu baru membaca selebarannya. Kamu menjawab:',
          'Your neighbor asks what time the park event starts. You just read the flyer. You answer:', EVENT_NANJI,
          CHIRASHI_NIYORUTO, [JICHIKAI_HAIRU, KEIJIBAN_EKI])


# ---------- Pelajaran 3: beda-beda ----------
chigaimasu = verb('chigaimasu', '違う', 'ちがう', 'u', 'berbeda', 'differ, be different')
sorezore = word('sorezore', 'それぞれ', meaning='masing-masing', english='each, respectively', pos='adv')

CHIIKI_NIYOTTE = S('ちいきによって、ごみのルールが違います。', 'Aturan sampah berbeda-beda tergantung daerahnya.',
                   'Garbage rules differ depending on the area.', [NIYOTTE])
HITO_NIYOTTE = S('人によって、考えが違います。', 'Pendapat tiap orang berbeda-beda.',
                 'People have different opinions.', [NIYOTTE])
KASA_CHIGAU = S('これは、わたしのかさと違います。', 'Ini beda dengan payung saya.', "This isn't my umbrella.")
SOREZORE_IE = S('それぞれの家に、お知らせがとどきます。', 'Pengumumannya sampai ke masing-masing rumah.',
                'The notice reaches each home.')
MACHI_SOREZORE = S('町によって、ルールがそれぞれ違います。', 'Aturannya berbeda-beda di tiap kota.',
                   'Each town has its own rules.', [NIYOTTE])

CARD_NIYOTTE = card('Nによって',
                    'によると menyebut sumber kabar: お知らせによると、あしたは水が出ないそうです. によって bentuknya mirip, tapi artinya tergantung N, berbeda menurut N: ちいきによって、ごみの日が違います. Biasanya diikuti 違います atau kata lain yang menunjukkan perbedaan.',
                    'によると names where news came from: お知らせによると、あしたは水が出ないそうです. によって looks similar, but means depending on N: ちいきによって、ごみの日が違います. It usually comes before 違います or another word about difference.',
                    [OSHIRASE_NIYORUTO, CHIIKI_NIYOTTE, HITO_NIYOTTE])

volunteer = word('borantia', 'ボランティア', meaning='sukarelawan', english='volunteer', emoji='🙌')
sanka = verb('sankashimasu', 'さんかする', 'さんかする', 'suru', 'ikut serta', 'take part, join')

VOLUNTEER_TOSHITE = S('ボランティアとして、おまつりにさんかします。', 'Saya ikut festival sebagai sukarelawan.',
                      "I'm taking part in the festival as a volunteer.", [TOSHITE])
VOLUNTEER_NARU = S('ボランティアになりたいです。', 'Saya ingin jadi sukarelawan.', 'I want to be a volunteer.', [TAI])
SANKA_SHIMASENKA = S('いっしょにさんかしませんか。', 'Mau ikut bersama?', 'Do you want to join together?', [MASENKA])
INDONESIA_TOSHITE = S('インドネシア人として、インドネシアのりょうりを作りました。',
                      'Sebagai orang Indonesia, saya memasak masakan Indonesia.',
                      'As an Indonesian, I cooked Indonesian food.', [TOSHITE])
SANKA_OOKU = S('イベントには、たくさんの人がさんかしました。', 'Banyak orang ikut acaranya.',
               'Lots of people took part in the event.')

CARD_TOSHITE = card('Nとして',
                    'Nになります artinya menjadi N: ボランティアになりたいです. Nとして artinya sebagai N, yaitu peran atau kedudukan saat melakukan sesuatu: ボランティアとして、おまつりにさんかします.',
                    'Nになります means become N: ボランティアになりたいです. Nとして means as N, the role you have while doing something: ボランティアとして、おまつりにさんかします.',
                    [VOLUNTEER_NARU, VOLUNTEER_TOSHITE, INDONESIA_TOSHITE])

annai = word('annai', '案内', 'あんない', meaning='pemanduan, menunjukkan jalan', english='guidance, showing the way')
sankahi = word('sankahi', 'さんかひ', meaning='biaya ikut serta', english='participation fee')

ANNAI_EKI = S('えきまで案内します。', 'Saya antar sampai stasiun.', "I'll show you the way to the station.")
ANNAI_TOSHITE = S('ボランティアとして、町を案内しました。', 'Saya memandu keliling kota sebagai sukarelawan.',
                  'I showed people around town as a volunteer.', [TOSHITE])
SANKAHI_IKURA = S('さんかひはいくらですか。', 'Biaya ikutnya berapa?', "How much is the participation fee?")
SANKAHI_NIYOTTE = S('さんかひは、イベントによって違います。', 'Biaya ikutnya tergantung acaranya.',
                    'The fee depends on the event.', [NIYOTTE])

lesson(
    lambda: sesi(new=[chigaimasu, sorezore], card=CARD_NIYOTTE,
                 sents=[CHIIKI_NIYOTTE, OSHIRASE_NIYORUTO, HITO_NIYOTTE, KASA_CHIGAU, SOREZORE_IE, MACHI_SOREZORE]),
    lambda: sesi(new=[volunteer, sanka], card=CARD_TOSHITE,
                 sents=[VOLUNTEER_TOSHITE, VOLUNTEER_NARU, SANKA_SHIMASENKA, INDONESIA_TOSHITE, SANKA_OOKU,
                        CHIIKI_NIYOTTE, SOREZORE_IE]),
    lambda: sesi(new=[annai, sankahi],
                 sents=[ANNAI_EKI, ANNAI_TOSHITE, SANKAHI_IKURA, SANKAHI_NIYOTTE, VOLUNTEER_TOSHITE, HITO_NIYOTTE,
                        SHIMEKIRI_MAE, KOBE_NITSUITE]),
)


@exam_extra
def _s_volunteer(s):
    scene(s, 'Petugas festival bertanya apakah kamu datang sebagai pengunjung. Kamu menjelaskan:',
          'A festival staffer asks if you came as a visitor. You explain:', VOLUNTEER_TOSHITE,
          [SANKAHI_IKURA, KASA_CHIGAU])


# ---------- Pelajaran 4: rapat warga ----------
KYOU_SETSUMEI = S('きょうは、ちいきのイベントについて説明します。', 'Hari ini saya akan menjelaskan tentang acara di lingkungan kita.',
                  "Today I'll explain about the neighborhood event.", [NITSUITE])
NANIKA_KIKITAI = S('何か聞きたいことはありますか。', 'Ada yang ingin ditanyakan?', 'Is there anything you want to ask?')
CHIRASHI_GOHYAKU = S('ちらしによると、ごひゃくえんだそうです。', 'Menurut selebaran, katanya lima ratus yen.',
                     'According to the flyer, it costs five hundred yen.', [NIYORUTO])


SANKA_TAI = S('わたしも、さんかしたいです。', 'Saya juga mau ikut.', "I'd like to join too.", [TAI])


def _r_sankahi(s):
    reply(s, 'Sesudah rapat warga, tetanggamu bertanya berapa biaya ikut acaranya. Kamu menjawab:',
          'After the neighborhood meeting, your neighbor asks how much the event costs. You answer:', SANKAHI_IKURA,
          CHIRASHI_GOHYAKU, [JICHIKAI_HAIRU, EVENT_IKITAI])


lesson(
    lambda: sesi(sents=[KYOU_SETSUMEI, NANIKA_KIKITAI, CHIRASHI_GOHYAKU, SANKA_TAI, YOTEI_KAWATTA, JICHIKAI_NIYORUTO,
                        SOREZORE_IE],
                 extra=[_r_sankahi, _s_mouichido]),
    lambda: sesi(sents=[KYOU_SETSUMEI, ANNAI_TOSHITE, SANKA_OOKU, NAIYOU_WAKARANAI, MACHI_SOREZORE, EVENT_IKITAI,
                        SHIMEKIRI_ITSU, KEIJIBAN_EKI],
                 extra=[_r_chirashi, _s_volunteer]),
    lambda: sesi(sents=[NANIKA_KIKITAI, SANKA_TAI, CHIRASHI_GOHYAKU, INDONESIA_TOSHITE, SHIMEKIRI_NIYORUTO, YOTEI_ARU,
                        SANKAHI_NIYOTTE, CHIIKI_HITO, ANNAI_EKI],
                 extra=[_s_mouichido, _r_sankahi]),
)
kanji_form('shirimasu', '知ります')
kanji_form('akarui', '明るい')
kanji('知', 'tahu', 'know', 'チ', 'し(る)')
kanji('案', 'rencana, usulan', 'plan, proposal', 'アン', '')
kanji('内', 'dalam', 'inside', 'ナイ', 'うち')
kanji('予', 'sebelumnya', 'beforehand', 'ヨ', '')
kanji('定', 'tetap, menentukan', 'fixed, decide', 'テイ、ジョウ', 'さだ(める)')
kanji('説', 'menjelaskan', 'explain', 'セツ', 'と(く)')
kanji('明', 'terang, jelas', 'bright, clear', 'メイ、ミョウ', 'あか(るい)')
end_unit()

# =====================================================================================================
unit('k4-u10', 26, 'Karena Siapa', 'Thanks to Whom',
     'Bilang sebab yang baik dan yang buruk, dan hal yang hampir terjadi',
     'Say good and bad causes, and what almost happened', [
         ('Berkat kamu', 'Thanks to you', 'pola'),
         ('Gara-gara hujan', 'Because of the rain', 'pola'),
         ('Hampir saja', 'That was close', 'pola'),
         ('Pagi yang ribut', 'A hectic morning', 'cerita'),
     ])

gloss('おかげで', 'おかげで', 'berkat', 'thanks to')
gloss('せいで', 'せいで', 'gara-gara', 'because of (bad)')
gloss('ところでした', 'ところでした', 'hampir saja', 'almost')

OKAGE = pattern('okagede', '〜おかげで、〜', 'berkat ~', 'thanks to ~', 'ともだちのおかげで、まにあいました')
SEI = pattern('seide', '〜せいで、〜', 'gara-gara ~', 'because of ~ (bad result)', 'あめのせいで、でんしゃがおくれました')
TAME_RIYUU = pattern('tameni-riyuu', 'Nのために・(biasa)ために (sebab)', 'karena ~ (resmi)', 'due to ~',
                     'じこのために、でんしゃがうごいていません')
TOKORO_DESHITA = pattern('tokoro-deshita', 'V(kamus)ところでした', 'hampir saja V', 'almost V-ed',
                         'もうすこしでのりおくれるところでした')

# ---------- Pelajaran 1: berkat kamu ----------
conj('vocab:isogimasu', 'ba')
maniaimasu = verb('maniaimasu', '間に合う', 'まにあう', 'u', 'sempat, keburu', 'make it in time')
tasukemasu = verb('tasukemasu', '助ける', 'たすける', 'ru', 'menolong', 'help')

TOMO_OKAGE = S('友だちのおかげで、間に合いました。', 'Berkat teman, saya sempat tepat waktu.',
               'Thanks to my friend, I made it in time.', [OKAGE])
CHIKAI_NODE = S('近いので、あるいて行きます。', 'Karena dekat, saya jalan kaki.', "It's close, so I'll walk.", [NODE])
KUSURI_OKAGE = S('くすりを飲んだおかげで、よくなりました。', 'Berkat minum obat, saya membaik.',
                 'Thanks to the medicine, I got better.', [OKAGE, NARU])
ISOGEBA = S('急げば、間に合います。', 'Kalau bergegas, masih sempat.', "If we hurry, we'll make it.", [BA])
MANIAWANAKATTA = S('バスに間に合いませんでした。', 'Saya tidak sempat naik bus.', "I didn't make the bus.")
TASUKE_MASHOU = S('みんなで助けましょう。', 'Ayo kita tolong bersama-sama.', "Let's all help out together.", [MASHOU])
TASUKETE_KURETA = S('となりの人が助けてくれました。', 'Tetangga sebelah menolong saya.', 'My next-door neighbor helped me.',
                    [TE_KURERU])

CARD_OKAGE = card('〜おかげで、〜',
                  'ので hanya menyebut alasan: 近いので、あるいて行きます. おかげで menyebut sebab dari hasil yang baik, sambil berterima kasih: 友だちのおかげで、間に合いました. Kata benda diikuti のおかげで, kata kerja bentuk biasa langsung diikuti おかげで: くすりを飲んだおかげで、よくなりました.',
                  'ので just gives a reason: 近いので、あるいて行きます. おかげで names the cause of a good result, with a sense of thanks: 友だちのおかげで、間に合いました. Nouns take のおかげで, and plain-form verbs take おかげで directly: くすりを飲んだおかげで、よくなりました.',
                  [CHIKAI_NODE, TOMO_OKAGE, KUSURI_OKAGE])

hotto = word('hotto', 'ほっと', meaning='lega', english='relieved', pos='adv')
girigiri = word('girigiri', 'ぎりぎり', meaning='mepet, pas-pasan', english='just barely', pos='adv')

HOTTO_MANIAU = S('間に合って、ほっとしました。', 'Saya lega karena sempat tepat waktu.', 'I was relieved I made it in time.')
GIRIGIRI_MANIAU = S('ぎりぎり間に合いました。', 'Saya sempat, tapi mepet sekali.', 'I just barely made it.')
GIRIGIRI_DERU = S('毎日ぎりぎりに家を出ます。', 'Setiap hari saya berangkat dari rumah mepet waktu.',
                  'I leave home at the last minute every day.')
MINNA_OKAGE = S('みんなが助けてくれたおかげで、ひっこしが早く終わりました。',
                'Berkat semua orang yang menolong, pindahannya cepat selesai.',
                'Thanks to everyone helping, the move finished quickly.', [OKAGE, TE_KURERU])

unten = word('unten', '運転', 'うんてん', meaning='menyetir, mengemudi', english='driving')

UNTEN_JOUZU = S('父は運転が上手です。', 'Ayah saya pandai menyetir.', 'My father is a good driver.')
UNTEN_YUKKURI = S('雨のときは、ゆっくり運転してください。', 'Kalau hujan, tolong menyetir pelan-pelan.',
                  'When it rains, please drive slowly.', [TE_KUDASAI])
UNTEN_DEKIRU = S('車の運転ができますか。', 'Kamu bisa menyetir mobil?', 'Can you drive a car?')

lesson(
    lambda: sesi(new=[maniaimasu, tasukemasu], card=CARD_OKAGE,
                 sents=[TOMO_OKAGE, CHIKAI_NODE, KUSURI_OKAGE, ISOGEBA, MANIAWANAKATTA, TASUKE_MASHOU]),
    lambda: sesi(new=[hotto, girigiri],
                 sents=[HOTTO_MANIAU, GIRIGIRI_MANIAU, GIRIGIRI_DERU, MINNA_OKAGE, TASUKETE_KURETA, TOMO_OKAGE,
                        ISOGEBA]),
    lambda: sesi(new=[unten],
                 sents=[UNTEN_JOUZU, UNTEN_YUKKURI, UNTEN_DEKIRU, HOTTO_MANIAU, GIRIGIRI_DERU, KUSURI_OKAGE,
                        TASUKE_MASHOU, MINNA_OKAGE]),
)


@exam_extra
def _r_okage(s):
    reply(s, 'Temanmu bertanya apakah kamu sempat naik kereta pagi tadi. Kamu menjawab:',
          'Your friend asks if you caught the train this morning. You answer:', MANIAWANAKATTA, GIRIGIRI_MANIAU,
          [UNTEN_JOUZU, CHIKAI_NODE])


# ---------- Pelajaran 2: gara-gara hujan ----------
jiko = word('jiko', '事故', 'じこ', meaning='kecelakaan', english='accident', emoji='💥')
juutai = word('juutai', 'じゅうたい', meaning='kemacetan', english='traffic jam', emoji='🚙')

AME_SEI = S('雨のせいで、でんしゃがおくれました。', 'Gara-gara hujan, keretanya terlambat.',
            'The train was late because of the rain.', [SEI])
JIKO_JUUTAI = S('事故のせいで、道がじゅうたいしています。', 'Gara-gara kecelakaan, jalanannya macet.',
                "The road is jammed because of an accident.", [SEI, TE_IMASU])
JIKO_ATTA = S('えきの前で事故がありました。', 'Ada kecelakaan di depan stasiun.', 'There was an accident in front of the station.')
JUUTAI_BASU = S('じゅうたいで、バスが来ません。', 'Karena macet, busnya belum datang.',
                "The bus isn't here yet because of the traffic.")

CARD_SEI = card('〜せいで、〜',
                'おかげで dipakai untuk hasil yang baik: 友だちのおかげで、間に合いました. せいで bentuknya sama, tapi untuk hasil yang buruk, dan terdengar menyalahkan sebabnya: 雨のせいで、でんしゃがおくれました.',
                'おかげで is for good results: 友だちのおかげで、間に合いました. せいで works the same way, but for bad results, and it sounds like you blame the cause: 雨のせいで、でんしゃがおくれました.',
                [TOMO_OKAGE, AME_SEI, JIKO_JUUTAI])

chikoku = word('chikoku', 'ちこく', meaning='terlambat (datang)', english='being late')
nebou = word('nebou', 'ねぼう', meaning='kesiangan', english='oversleeping')

compound('vocab:shimasu', 'te', 'しまいました', 'terlanjur {m}', 'ended up {m}ing')

NEBOU_SEI = S('ねぼうしたせいで、ちこくしました。', 'Gara-gara kesiangan, saya terlambat.', 'I was late because I overslept.',
              [SEI])
CHIKOKU_NAIDE = S('あしたは、ちこくしないでください。', 'Besok jangan terlambat, ya.', "Please don't be late tomorrow.",
                  [NAIDE])
NEBOU_SHIMATTA = S('きょうは、ねぼうしてしまいました。', 'Hari ini saya kesiangan.', 'I overslept today.', [TESHIMAU])
JUUTAI_TAME = S('じゅうたいのために、バスがおくれています。', 'Karena kemacetan, busnya terlambat.',
                'The bus is delayed due to traffic.', [TAME_RIYUU, TE_IMASU])
JIKO_TAME = S('事故のために、でんしゃが動いていません。', 'Karena kecelakaan, keretanya tidak jalan.',
              'The trains are not running due to an accident.', [TAME_RIYUU, TE_IMASU])
BENKYOU_TAME = S('にほんごをべんきょうするために、こうべに来ました。', 'Saya datang ke Kobe untuk belajar bahasa Jepang.',
                 'I came to Kobe to study Japanese.', [TAMENI])

CARD_TAME = card('Nのために (sebab)',
                 'ために yang sudah kamu kenal artinya untuk: にほんごをべんきょうするために、こうべに来ました. ために juga bisa berarti karena, terutama di pengumuman dan berita: 事故のために、でんしゃが動いていません. Kalau sesudahnya menyebut tujuan, artinya untuk. Kalau menyebut kejadian, artinya karena.',
                 'You already know ために as for, in order to: にほんごをべんきょうするために、こうべに来ました. ために can also mean because of, mostly in announcements and the news: 事故のために、でんしゃが動いていません. If what follows is a goal, it means for. If it is something that happened, it means because of.',
                 [BENKYOU_TAME, JIKO_TAME, JUUTAI_TAME])

oudanhodou = word('oudanhodou', 'おうだんほどう', meaning='zebra cross, penyeberangan', english='crosswalk', emoji='🚸')

OUDAN_WATARU = S('おうだんほどうをわたりましょう。', 'Ayo menyeberang di zebra cross.', "Let's cross at the crosswalk.",
                 [MASHOU])
OUDAN_JIKO = S('おうだんほどうで、事故がありました。', 'Ada kecelakaan di zebra cross.', 'There was an accident at the crosswalk.')
OUDAN_SHINGOU = S('しんごうを見てから、おうだんほどうをわたります。',
                  'Saya melihat lampu lalu lintas dulu, baru menyeberang di zebra cross.',
                  'I check the traffic light before crossing at the crosswalk.', [TEKARA])

lesson(
    lambda: sesi(new=[jiko, juutai], card=CARD_SEI,
                 sents=[AME_SEI, TOMO_OKAGE, JIKO_JUUTAI, JIKO_ATTA, JUUTAI_BASU, GIRIGIRI_MANIAU]),
    lambda: sesi(new=[chikoku, nebou], card=CARD_TAME,
                 sents=[NEBOU_SEI, CHIKOKU_NAIDE, NEBOU_SHIMATTA, BENKYOU_TAME, JIKO_TAME, JUUTAI_TAME, AME_SEI]),
    lambda: sesi(new=[oudanhodou],
                 sents=[OUDAN_WATARU, OUDAN_JIKO, OUDAN_SHINGOU, NEBOU_SEI, JIKO_TAME, JUUTAI_BASU, CHIKOKU_NAIDE,
                        UNTEN_YUKKURI]),
)


@exam_extra
def _s_nebou(s):
    scene(s, 'Kamu datang terlambat ke kegiatan bersih-bersih lingkungan. Pengurus bertanya kenapa. Kamu bilang:',
          'You arrive late to the neighborhood cleanup. The organizer asks why. You say:', NEBOU_SEI,
          [OUDAN_WATARU, UNTEN_DEKIRU])


# ---------- Pelajaran 3: hampir saja ----------
noriokuremasu = verb('noriokuremasu', '乗り遅れる', 'のりおくれる', 'ru', 'ketinggalan (kendaraan)', 'miss (a train, bus)')
abunaku = word('abunaku', 'あぶなく', meaning='hampir saja (celaka)', english='nearly (something bad)', pos='adv')

compound('vocab:noriokuremasu', 'te', 'しまいました', 'terlanjur {m}', 'ended up {m}ing')

NORIOKURE_TOKORO = S('もう少しで、でんしゃに乗り遅れるところでした。', 'Hampir saja saya ketinggalan kereta.',
                     'I almost missed the train.', [TOKORO_DESHITA])
ABUNAKU_CHIKOKU = S('あぶなく、ちこくするところでした。', 'Hampir saja saya terlambat.', 'I was nearly late.',
                    [TOKORO_DESHITA])
IMA_DERU = S('今、家を出るところです。', 'Saya baru mau keluar rumah.', "I'm just about to leave the house.", [TOKORO])
BASU_NORIOKURETA = S('バスに乗り遅れてしまいました。', 'Saya ketinggalan bus.', 'I missed the bus.', [TESHIMAU])
NORIOKURENAI_YOUNI = S('乗り遅れないように、早く出ます。', 'Saya berangkat lebih awal supaya tidak ketinggalan.',
                       "I'll leave early so I don't miss it.", [YOUNI])

CARD_TOKORO_DESHITA = card('V(kamus)ところでした',
                           'ところです menyebut saat sesuatu baru mau terjadi: 今、家を出るところです. ところでした sesudah bentuk kamus artinya hampir saja terjadi, tapi tidak jadi: もう少しで、でんしゃに乗り遅れるところでした. Sering didahului もう少しで atau あぶなく.',
                           "ところです says something is just about to happen: 今、家を出るところです. ところでした after the dictionary form means it almost happened, but didn't: もう少しで、でんしゃに乗り遅れるところでした. It often comes after もう少しで or あぶなく.",
                           [IMA_DERU, NORIOKURE_TOKORO, ABUNAKU_CHIKOKU])

otoshimasu = verb('otoshimasu', '落とす', 'おとす', 'u', 'menjatuhkan', 'drop, lose')
butsukarimasu = verb('butsukarimasu', 'ぶつかる', 'ぶつかる', 'u', 'menabrak, bertabrakan', 'bump into, crash')

compound('vocab:otoshimasu', 'te', 'しまいました', 'terlanjur {m}', 'ended up {m}ing')

SAIFU_OTOSHITA = S('さいふを落としてしまいました。', 'Dompet saya jatuh entah di mana.', 'I dropped my wallet somewhere.',
                   [TESHIMAU])
KEITAI_OTOSU = S('ケータイを落とすところでした。', 'Hampir saja HP saya jatuh.', 'I almost dropped my phone.',
                 [TOKORO_DESHITA])
JITENSHA_BUTSUKARU = S('じてんしゃとぶつかるところでした。', 'Hampir saja saya bertabrakan dengan sepeda.',
                       'I almost crashed into a bicycle.', [TOKORO_DESHITA])
KURUMA_BUTSUKATTA = S('車と車がぶつかりました。', 'Mobil dan mobil bertabrakan.', 'Two cars crashed.')
KAGI_OTOSANAI = S('かぎを落とさないように、気をつけてください。', 'Hati-hati supaya kuncinya tidak jatuh.',
                  'Be careful not to drop your keys.', [YOUNI, TE_KUDASAI])

suberimasu = verb('suberimasu', 'すべる', 'すべる', 'u', 'licin, terpeleset', 'slip, be slippery')

YUKI_SUBERU = S('雪のときは、道がすべります。', 'Kalau bersalju, jalannya licin.', 'The roads get slippery when it snows.')
SUBERU_TOKORO = S('雨で、すべるところでした。', 'Karena hujan, saya hampir terpeleset.', 'I almost slipped in the rain.',
                  [TOKORO_DESHITA])
SUBERI_YASUI = S('すべりやすいので、気をつけてください。', 'Licin, jadi hati-hati.', "It's slippery, so be careful.",
                 [YASUI_NIKUI, NODE, TE_KUDASAI])

lesson(
    lambda: sesi(new=[noriokuremasu, abunaku], card=CARD_TOKORO_DESHITA,
                 sents=[NORIOKURE_TOKORO, IMA_DERU, ABUNAKU_CHIKOKU, BASU_NORIOKURETA, NORIOKURENAI_YOUNI,
                        GIRIGIRI_DERU]),
    lambda: sesi(new=[otoshimasu, butsukarimasu],
                 sents=[SAIFU_OTOSHITA, KEITAI_OTOSU, JITENSHA_BUTSUKARU, KURUMA_BUTSUKATTA, KAGI_OTOSANAI,
                        NORIOKURE_TOKORO, JIKO_ATTA]),
    lambda: sesi(new=[suberimasu],
                 sents=[YUKI_SUBERU, SUBERU_TOKORO, SUBERI_YASUI, ABUNAKU_CHIKOKU, JITENSHA_BUTSUKARU, AME_SEI,
                        TOMO_OKAGE, KEITAI_OTOSU]),
)


@exam_extra
def _s_noriokure(s):
    scene(s, 'Kamu lari ke peron dan masuk kereta tepat sebelum pintunya tertutup. Kamu bilang ke temanmu:',
          'You run onto the platform and get on just before the doors close. You tell your friend:', NORIOKURE_TOKORO,
          [OUDAN_JIKO, UNTEN_JOUZU])


# ---------- Pelajaran 4: pagi yang ribut ----------
tasukatta = word('tasukatta', '助かった', 'たすかった', meaning='untung, tertolong', english='phew, that saved me', pos='exp')

KASA_TSUKATTE = S('このかさ、使ってください。', 'Pakai payung ini saja.', 'Here, use this umbrella.', [TE_KUDASAI])
TASUKATTA = S('助かった。ありがとう。', 'Untung banget. Makasih.', 'You saved me. Thanks.')
MINNA_TASUKARIMASHITA = S('となりの人のおかげで、とてもたすかります。', 'Berkat tetangga sebelah, saya sangat terbantu.',
                          'My next-door neighbor is such a help.', [OKAGE])


def _r_tasukatta(s):
    reply(s, 'Hujan turun tiba-tiba dan kamu tidak bawa payung. Tetanggamu bilang:',
          "It suddenly starts raining and you didn't bring an umbrella. Your neighbor says:", KASA_TSUKATTE, TASUKATTA,
          [JIKO_ATTA, SUBERI_YASUI])


@exam_extra
def _s_tasukatta(s):
    scene(s, 'Orang asing memungut dompet yang kamu jatuhkan dan mengembalikannya. Kamu bilang:',
          'A stranger picks up the wallet you dropped and hands it back. You say:', TASUKATTA,
          [NEBOU_SHIMATTA, CHIKOKU_NAIDE])


lesson(
    lambda: sesi(new=[tasukatta],
                 sents=[KASA_TSUKATTE, TASUKATTA, NEBOU_SHIMATTA, NORIOKURE_TOKORO, SUBERU_TOKORO, GIRIGIRI_MANIAU],
                 extra=[_r_tasukatta, _s_noriokure]),
    lambda: sesi(sents=[TASUKATTA, MINNA_TASUKARIMASHITA, JUUTAI_TAME, HOTTO_MANIAU, SAIFU_OTOSHITA, OUDAN_SHINGOU,
                        UNTEN_YUKKURI, TASUKETE_KURETA],
                 extra=[_r_okage, _s_nebou]),
    lambda: sesi(sents=[MINNA_TASUKARIMASHITA, KASA_TSUKATTE, MINNA_OKAGE, NEBOU_SEI, KAGI_OTOSANAI, YUKI_SUBERU,
                        NORIOKURENAI_YOUNI, ISOGEBA],
                 extra=[_s_tasukatta, _r_tasukatta]),
)
kanji_form('jitensha', '自転車')
kanji_form('tasukarimasu', '助かります')
kanji_form('henji', '返事')
kanji('事', 'hal, perkara', 'thing, matter', 'ジ', 'こと')
kanji('故', 'sebab; almarhum', 'cause; late (deceased)', 'コ', 'ゆえ')
kanji('合', 'cocok, bertemu', 'fit, match', 'ゴウ、ガッ', 'あ(う)')
kanji('助', 'menolong', 'help', 'ジョ', 'たす(ける)、たす(かる)')
kanji('運', 'membawa; nasib', 'carry; luck', 'ウン', 'はこ(ぶ)')
kanji('転', 'berputar, berguling', 'turn, roll', 'テン', 'ころ(ぶ)')
kanji('落', 'jatuh', 'fall, drop', 'ラク', 'お(ちる)、お(とす)')
end_unit()

stage_exam(26)
