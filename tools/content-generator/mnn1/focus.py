# Paket fokus per tujuan belajar. Terbuka setelah Unit 2, jadi hanya memakai pola Tahap 1.
from core import *
from t1 import KA, WD, JA, NO, KORE, KONO, KOKO, DOKO, KU

focus_begin('f-u16')

# ---------- Budaya Pop ----------
anime = word('anime', 'アニメ')
B_NEKO = S('ねこはかわいいです。', 'Kucingnya imut.', 'The cat is cute.', [WD])
B_INU_Q = S('いぬはかわいいですか。', 'Apakah anjingnya imut?', 'Is the dog cute?', [WD, KA])
B_ANIME = S('これはアニメのほんです。', 'Ini adalah buku anime.', 'This is an anime book.', [KORE, NO])
B_MANGA_Q = S('これはまんがですか。', 'Apakah ini manga?', 'Is this manga?', [KORE, KA])
B_ANIME_SUGOI = S('このアニメはすごいです。', 'Anime ini keren.', 'This anime is amazing.', [KONO, WD])
B_ANO_NEKO = S('あのねこはわたしのねこです。', 'Kucing yang di sana itu adalah kucing saya.', 'That cat over there is my cat.',
               [KONO, NO])
B_MANGA_NEG = S('それはまんがじゃないです。', 'Itu bukan manga.', "That isn't manga.", [KORE, JA])
B_MANGA_SUGOI_Q = S('そのまんがはすごいですか。', 'Apakah manga itu keren?', 'Is that manga good?', [KONO, WD, KA])

focus('budaya', 'Budaya Pop', 'Pop Culture', 'Kata dari anime, manga, dan hewan kesayangan',
      'Words from anime, manga, and pets',
      [dict(new=['vocab:neko', 'vocab:inu', 'vocab:kawaii'], sents=[B_NEKO, B_INU_Q]),
       dict(new=[anime, 'vocab:manga', 'vocab:sugoi'], sents=[B_ANIME, B_MANGA_Q, B_ANIME_SUGOI, B_NEKO]),
       dict(sents=[B_ANO_NEKO, B_MANGA_NEG, B_MANGA_SUGOI_Q, B_INU_Q, B_ANIME])],
      [dict(sents=[B_NEKO, B_ANIME_SUGOI, B_MANGA_NEG, B_ANO_NEKO, B_MANGA_Q]),
       dict(sents=[B_INU_Q, B_ANIME, B_MANGA_SUGOI_Q, B_ANO_NEKO, B_NEKO]),
       dict(sents=[B_NEKO, B_INU_Q, B_ANIME, B_MANGA_Q, B_ANIME_SUGOI, B_ANO_NEKO, B_MANGA_NEG])])

# ---------- Di Tempat Kerja ----------
denwa = word('denwa', 'でんわ')
wakarimashita = word('wakarimashita', 'わかりました', pos='exp')
otsukare = word('otsukaresama', 'おつかれさまです', pos='exp', romaji='otsukaresama desu')
K_WAKARI = S('はい、わかりました。', 'Baik, saya mengerti.', 'Okay, understood.')
K_OTSUKARE = S('おつかれさまです。', 'Terima kasih atas kerja kerasnya.', 'Thanks for your hard work.')
K_YASUMI_Q = S('あしたはやすみですか。', 'Apakah besok libur?', 'Is tomorrow a day off?', [WD, KA])
K_SHIGOTO = S('いいえ、しごとです。', 'Tidak, kerja.', "No, it's a work day.")
K_DENWA = S('これはかいしゃのでんわです。', 'Ini adalah telepon kantor.', 'This is the office phone.', [KORE, NO])
K_KAISHA_KOKO = S('わたしのかいしゃはここです。', 'Kantor saya di sini.', 'My office is here.', [NO, KOKO])
K_DENWA_DOKO = S('でんわはどこですか。', 'Teleponnya di mana?', "Where's the phone?", [DOKO])
K_SHIGOTO_NEG = S('あしたはしごとじゃないです。', 'Besok tidak kerja.', "I'm not working tomorrow.", [JA])

focus('kerja', 'Di Tempat Kerja', 'At Work', 'Ungkapan sopan yang dipakai tiap hari di kantor atau pabrik',
      'Polite phrases used every day at an office or factory',
      [dict(new=['vocab:shigoto', 'vocab:yasumi', wakarimashita], sents=[K_WAKARI, K_SHIGOTO]),
       dict(new=['vocab:ashita', denwa, otsukare], sents=[K_OTSUKARE, K_DENWA, K_KAISHA_KOKO, K_DENWA_DOKO]),
       dict(sents=[K_SHIGOTO_NEG, K_WAKARI, K_DENWA_DOKO, K_YASUMI_Q, K_DENWA])],
      [dict(sents=[K_OTSUKARE, K_SHIGOTO, K_KAISHA_KOKO, K_SHIGOTO_NEG, K_DENWA]),
       dict(sents=[K_YASUMI_Q, K_DENWA_DOKO, K_WAKARI, K_DENWA, K_KAISHA_KOKO]),
       dict(sents=[K_WAKARI, K_OTSUKARE, K_YASUMI_Q, K_SHIGOTO, K_DENWA, K_KAISHA_KOKO, K_SHIGOTO_NEG])])

# ---------- Di Sekolah ----------
nooto = word('nooto', 'ノート')
shiken = word('shiken', 'しけん')
benkyou_n = word('benkyou', 'べんきょう')
S_SHIKEN_Q = S('しけんはむずかしいですか。', 'Apakah ujiannya sulit?', 'Is the exam hard?', [WD, KA])
S_MUZUKASHII = S('はい、むずかしいです。', 'Ya, sulit.', "Yes, it's hard.")
S_NOOTO_KU = S('ノートをください。', 'Saya minta buku tulis.', 'A notebook, please.', [KU])
S_W_NOOTO = S('これはわたしのノートです。', 'Ini adalah buku tulis saya.', 'This is my notebook.', [KORE, NO])
S_SHUKUDAI = S('しゅくだいはむずかしいです。', 'PR-nya sulit.', 'The homework is hard.', [WD])
S_GAKKOU_DOKO = S('学校はどこですか。', 'Sekolahnya di mana?', "Where's the school?", [DOKO])
S_SHIKEN_NEG = S('これはしけんじゃないです。', 'Ini bukan ujian.', "This isn't an exam.", [KORE, JA])
S_BENKYOU = S('にほんごのべんきょうはむずかしいですか。', 'Apakah belajar bahasa Jepang sulit?', 'Is studying Japanese hard?',
              [NO, WD, KA])

focus('studi', 'Di Sekolah', 'At School', 'Kata untuk belajar, ujian, dan kegiatan kelas',
      'Words for studying, exams, and class activities',
      [dict(new=[shiken, 'vocab:muzukashii', nooto], sents=[S_SHIKEN_Q, S_MUZUKASHII, S_NOOTO_KU, S_W_NOOTO]),
       dict(new=['vocab:shukudai', 'vocab:gakkou', benkyou_n], sents=[S_SHUKUDAI, S_GAKKOU_DOKO, S_BENKYOU]),
       dict(sents=[S_SHIKEN_NEG, S_NOOTO_KU, S_SHUKUDAI, S_SHIKEN_Q, S_GAKKOU_DOKO])],
      [dict(sents=[S_MUZUKASHII, S_W_NOOTO, S_BENKYOU, S_SHIKEN_NEG, S_SHUKUDAI]),
       dict(sents=[S_SHIKEN_Q, S_GAKKOU_DOKO, S_NOOTO_KU, S_BENKYOU, S_W_NOOTO]),
       dict(sents=[S_SHIKEN_Q, S_MUZUKASHII, S_NOOTO_KU, S_W_NOOTO, S_SHUKUDAI, S_GAKKOU_DOKO, S_SHIKEN_NEG])])

# ---------- Jalan-jalan ----------
hoteru = word('hoteru', 'ホテル')
konbini = word('konbini', 'コンビニ')
chizu = word('chizu', 'ちず', meaning='peta', english='map', emoji='🗺️')
J_EKI_DOKO = S('駅はどこですか。', 'Stasiunnya di mana?', 'Where is the station?', [DOKO])
J_HOTERU = S('ホテルはあそこです。', 'Hotelnya di sana.', 'The hotel is over there.', [KOKO])
J_KONBINI_Q = S('コンビニはここですか。', 'Apakah minimarketnya di sini?', 'Is the convenience store here?', [KOKO, KA])
J_KIPPU = S('これはでんしゃのきっぷです。', 'Ini adalah tiket kereta.', 'This is a train ticket.', [KORE, NO])
J_CHIZU_KU = S('すみません、ちずをください。', 'Permisi, saya minta peta.', 'Excuse me, a map please.', [KU])
J_DENSHA_Q = S('あれはでんしゃですか。', 'Apakah yang di sana itu kereta?', 'Is that a train over there?', [KORE, KA])
J_HOTERU_DOKO = S('ホテルはどこですか。', 'Hotelnya di mana?', 'Where is the hotel?', [DOKO])
J_KONBINI_SOKO = S('コンビニはそこです。', 'Minimarketnya di situ.', 'The convenience store is there.', [KOKO])

focus('penasaran', 'Jalan-jalan', 'Getting Around', 'Bertanya tempat saat jalan-jalan di Jepang',
      'Asking where places are when traveling in Japan',
      [dict(new=['vocab:eki', hoteru, konbini], sents=[J_EKI_DOKO, J_HOTERU, J_KONBINI_Q, J_HOTERU_DOKO]),
       dict(new=['vocab:densha', 'vocab:kippu', chizu], sents=[J_KIPPU, J_CHIZU_KU, J_DENSHA_Q, J_KONBINI_SOKO]),
       dict(sents=[J_HOTERU_DOKO, J_KONBINI_SOKO, J_EKI_DOKO, J_KIPPU, J_CHIZU_KU])],
      [dict(sents=[J_HOTERU, J_DENSHA_Q, J_KONBINI_Q, J_KIPPU, J_EKI_DOKO]),
       dict(sents=[J_CHIZU_KU, J_HOTERU_DOKO, J_KONBINI_SOKO, J_DENSHA_Q, J_HOTERU]),
       dict(sents=[J_EKI_DOKO, J_HOTERU, J_KONBINI_Q, J_KIPPU, J_CHIZU_KU, J_DENSHA_Q, J_HOTERU_DOKO])])

focus_end()
