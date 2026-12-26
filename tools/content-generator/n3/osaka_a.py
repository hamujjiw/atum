"""Osaka (N3) Paw sumber 1–8: tiba, kerja, makan, belanja, ngobrol, jalan, kebiasaan, festival."""
from n4.common import form as F, n4_word as W
from n3.srcpaw import SrcPaw


def s1(kanji):
    s = SrcPaw(1, ('Tiba di Osaka', 'Arriving in Osaka'), [
        W('umeda', 'うめだ', 'Umeda (Osaka)', 'Umeda (Osaka)', '梅田'),
        W('shinseikatsu', 'しんせいかつ', 'kehidupan baru', 'new life', '新生活'),
        F('hikkoshita', 'ひっこした', 'pindah (lampau)', 'moved', '引っ越した'),
        F('naratta', 'ならった', 'belajar (lampau)', 'learned', '習った'),
        W('tabako', 'たばこ', 'rokok', 'cigarette'),
        F('suwanai', 'すわない', 'tidak mengisap', 'not smoke', '吸わない'),
        W('shain', 'しゃいん', 'karyawan perusahaan', 'company employee', '社員'),
        W('seifuku', 'せいふく', 'seragam', 'uniform', '制服'),
        W('chourei', 'ちょうれい', 'apel pagi', 'morning meeting', '朝礼'),
        F('tabezuni', 'たべずに', 'tanpa makan', 'without eating', '食べずに'),
        F('tsukawazuni', 'つかわずに', 'tanpa memakai', 'without using', '使わずに'),
        F('nezuni', 'ねずに', 'tanpa tidur', 'without sleeping', '寝ずに'),
        F('iwazuni', 'いわずに', 'tanpa bilang', 'without saying', '言わずに'),
        W('nyuusha', 'にゅうしゃ', 'masuk perusahaan', 'joining a company', '入社'),
        W('rirekisho', 'りれきしょ', 'daftar riwayat hidup, CV', 'resume, CV', '履歴書'),
        W('shukkin', 'しゅっきん', 'hadir masuk kerja', 'attendance at work', '出勤'),
        W('kinmu', 'きんむ', 'dinas, bertugas', 'service, duty', '勤務'),
        W('shussha', 'しゅっしゃ', 'berangkat kerja', 'going to work', '出社'),
        W('kekkin', 'けっきん', 'absen kerja', 'absence from work', '欠勤'),
        W('yoteihyou', 'よていひょう', 'daftar jadwal', 'schedule', '予定表'),
    ], kanji)
    s.pat('ta-bakari', 'V(た)ばかり',
          ('Pakai V(た)ばかりです untuk hal yang baru saja terjadi.', 'Use V(ta)ばかりです for something that just happened.'),
          ('Pakai ばかりです sesudah bentuk た untuk hal yang baru saja terjadi', 'Use ばかりです after the た form for something that just happened'),
          ('Baru saja', 'Just now'),
          ['umeda', 'shinseikatsu', 'hikkoshita', 'naratta', 'nyuusha', 'rirekisho'], [
              ('{osaka}に{hikkoshita}ばかりです', 'Saya baru saja pindah ke Osaka.', 'I just moved to Osaka.'),
              ('{umeda}[の]{station}に{tsuita}ばかりです', 'Saya baru saja tiba di Stasiun Umeda.', 'I just arrived at Umeda Station.'),
              ('{shinseikatsu}が{hajimatta}ばかりです', 'Kehidupan baru saya baru saja dimulai.', 'My new life has just begun.'),
              ('{osaka}の{word-n}は{naratta}ばかりです', 'Saya baru saja belajar kata-kata khas Osaka.', 'I just learned some Osaka words.'),
              ('{lunch}を{eat-ta}ばかりです', 'Saya baru saja makan siang.', 'I just had lunch.'),
          ])
    s.pat('koto-ni-natteiru', 'V(kamus)ことになっている',
          ('Pakai ことになっています untuk aturan atau kebiasaan yang sudah ditetapkan.', 'Use ことになっています for a rule or an arrangement that is already set.'),
          ('Pakai ことになっています sesudah kata kerja bentuk kamus untuk aturan yang berlaku', 'Use ことになっています after a dictionary-form verb for a rule that applies'),
          ('Sudah aturannya', 'That is the rule'),
          ['tabako', 'suwanai', 'shain', 'seifuku', 'shukkin', 'kinmu'], [
              ('{station}で{tabako}を{suwanai}ことになっています', 'Di stasiun tidak boleh merokok.', 'You are not supposed to smoke at the station.'),
              ('{shain}は{seifuku}を{wear-v}ことになっています', 'Karyawan wajib memakai seragam.', 'Employees are supposed to wear a uniform.'),
              ('{gomi}は{morning-t}{put-out-v}ことになっています', 'Sampah harus dibuang pagi hari.', 'Trash is supposed to go out in the morning.'),
              ('{room}で{tabako}を{suwanai}ことになっています', 'Di kamar tidak boleh merokok.', 'You are not supposed to smoke in the room.'),
              ('{every-morning}{chourei}を{do-v}ことになっています', 'Setiap pagi ada apel pagi.', 'There is supposed to be a morning meeting every day.'),
          ])
    s.pat('zuni', 'V(ない)ずに',
          ('Pakai 〜ずに untuk melakukan sesuatu tanpa melakukan hal lain.', 'Use 〜ずに for doing something without doing something else.'),
          ('Ganti ない dengan ずに untuk arti "tanpa"', 'Swap ない for ずに to mean "without"'),
          ('Tanpa', 'Without'),
          ['tabezuni', 'tsukawazuni', 'nezuni', 'iwazuni', 'chourei', 'shussha', 'kekkin', 'yoteihyou'], [
              ('{breakfast}を{tabezuni}{company}へ{go-mashita}', 'Saya pergi ke kantor tanpa sarapan.', 'I went to the office without eating breakfast.'),
              ('{map}を{tsukawazuni}{umeda}まで{go-mashita}', 'Saya pergi sampai Umeda tanpa memakai peta.', 'I went to Umeda without using a map.'),
              ('{yesterday}は{nezuni}{benkyou}を{do-mashita}', 'Kemarin saya belajar tanpa tidur.', 'Yesterday I studied without sleeping.'),
              ('{friend}に{iwazuni}{osaka}へ{come-mashita}', 'Saya datang ke Osaka tanpa bilang ke teman.', 'I came to Osaka without telling my friend.'),
              ('{dictionary}を{tsukawazuni}{sentence-n}を{read-masu}', 'Saya membaca tulisan tanpa memakai kamus.', 'I read texts without using a dictionary.'),
          ])
    return s.build()


def s2(kanji):
    s = SrcPaw(2, ('Kerja di Osaka', 'Working in Osaka'), [
        W('tsuuyaku', 'つうやく', 'penerjemah lisan', 'interpreter', '通訳'),
        W('kenshuusei', 'けんしゅうせい', 'peserta pelatihan kerja', 'trainee', '研修生'),
        W('daihyou', 'だいひょう', 'perwakilan', 'representative', '代表'),
        W('eigyou', 'えいぎょう', 'staf penjualan', 'sales', '営業'),
        W('tokubetsu', 'とくべつ', 'istimewa', 'special', '特別'),
        W('taisetsu', 'たいせつ', 'berharga, penting', 'precious, important', '大切'),
        W('jiman', 'じまん', 'kebanggaan', 'pride', '自慢'),
        W('ikigai', 'いきがい', 'alasan hidup', 'purpose in life', '生きがい'),
        W('shinjin', 'しんじん', 'pegawai baru', 'newcomer', '新人'),
        W('kisoku', 'きそく', 'peraturan', 'regulation', '規則'),
        W('hayame', 'はやめ', 'lebih awal', 'a bit early', '早め'),
        W('mendou', 'めんどう', 'merepotkan', 'troublesome', '面倒'),
        W('seishain', 'せいしゃいん', 'karyawan tetap', 'full-time employee', '正社員'),
        W('haken', 'はけん', 'tenaga kerja kontrak', 'temp dispatch', '派遣'),
        W('tantou', 'たんとう', 'penanggung jawab', 'being in charge', '担当'),
        W('joushi', 'じょうし', 'atasan', 'boss, superior', '上司'),
        W('shokuba', 'しょくば', 'tempat kerja', 'workplace', '職場'),
        W('buka', 'ぶか', 'bawahan', 'subordinate', '部下'),
        W('gijutsu', 'ぎじゅつ', 'teknologi, teknik', 'technology, skill', '技術'),
        W('mokuteki', 'もくてき', 'tujuan', 'purpose, goal', '目的'),
        W('kakunin', 'かくにん', 'konfirmasi, pengecekan', 'confirmation, check', '確認'),
        W('houkoku', 'ほうこく', 'laporan', 'report', '報告'),
        W('gyoumu', 'ぎょうむ', 'tugas pekerjaan', 'business duties', '業務'),
        W('kaiketsu', 'かいけつ', 'penyelesaian', 'solution, resolution', '解決'),
    ], kanji)
    s.pat('toshite', 'Nとして',
          ('Pakai Nとして untuk peran atau kedudukan seseorang.', 'Use Nとして for the role someone has.'),
          ('Pakai として sesudah kata benda untuk peran atau kedudukan', 'Use として after a noun for a role or position'),
          ('Sebagai', 'As'),
          ['tsuuyaku', 'kenshuusei', 'daihyou', 'eigyou', 'seishain', 'haken', 'tantou', 'joushi'], [
              ('{tsuuyaku}として{osaka}の{company}で{work-masu}', 'Saya bekerja sebagai penerjemah di perusahaan di Osaka.', 'I work as an interpreter at a company in Osaka.'),
              ('{kenshuusei}として{japan}に{come-mashita}', 'Saya datang ke Jepang sebagai peserta pelatihan kerja.', 'I came to Japan as a trainee.'),
              ('{daihyou}として{meeting-n}に{go-masu}', 'Saya pergi ke rapat sebagai perwakilan.', 'I go to the meeting as a representative.'),
              ('{eigyou}として{customer}と{speak-masu}', 'Sebagai staf penjualan, saya bicara dengan pelanggan.', 'As a salesperson, I talk with customers.'),
              ('{tsuuyaku}として{boss}を{help-masu}', 'Sebagai penerjemah, saya membantu direktur.', 'As an interpreter, I help the company president.'),
          ])
    s.pat('nitotte', 'Nにとって',
          ('Pakai Nにとって untuk penilaian dari sudut pandang seseorang.', 'Use Nにとって for a judgment from someone\'s point of view.'),
          ('Pakai にとって sesudah orang untuk arti "bagi"', 'Use にとって after a person to mean "for (someone)"'),
          ('Bagi saya', 'For me'),
          ['tokubetsu', 'taisetsu', 'jiman', 'ikigai', 'shokuba', 'buka', 'gijutsu', 'mokuteki'], [
              ('{self}にとって{osaka}は{tokubetsu}な{town}です', 'Bagi saya, Osaka adalah kota yang istimewa.', 'For me, Osaka is a special city.'),
              ('{family}は{self}にとって{taisetsu}です', 'Keluarga itu berharga bagi saya.', 'My family is precious to me.'),
              ('{shain}にとって{day-off}は{taisetsu}です', 'Bagi karyawan, hari libur itu penting.', 'For employees, days off are important.'),
              ('{boss}にとって{company}は{jiman}です', 'Bagi direktur, perusahaannya adalah kebanggaan.', 'For the president, the company is a source of pride.'),
              ('{self}にとって{work-n}は{ikigai}です', 'Bagi saya, pekerjaan adalah alasan hidup.', 'For me, work is my purpose in life.'),
          ])
    s.pat('beki', 'V(kamus)べきだ',
          ('Pakai べきです untuk hal yang seharusnya dilakukan.', 'Use べきです for something one ought to do.'),
          ('Pakai べきです sesudah kata kerja bentuk kamus untuk arti "seharusnya"', 'Use べきです after a dictionary-form verb to mean "should"'),
          ('Seharusnya', 'Should'),
          ['shinjin', 'kisoku', 'hayame', 'mendou', 'kakunin', 'houkoku', 'gyoumu', 'kaiketsu'], [
              ('{shinjin}は{kisoku}を{keep-rule}べきです', 'Pegawai baru seharusnya menaati peraturan.', 'Newcomers should follow the rules.'),
              ('{meeting-n}には{hayame}に{go-v}べきです', 'Seharusnya datang ke rapat lebih awal.', 'You should go to meetings a bit early.'),
              ('{morning-t}は{colleague}に{aisatsu}を{do-v}べきです', 'Pagi hari seharusnya menyapa rekan kerja.', 'In the morning you should greet your coworkers.'),
              ('{mendou}でも{email}を{kakunin-suru}べきです', 'Walaupun merepotkan, seharusnya kamu cek email.', 'Even if it is a hassle, you should check your email.'),
              ('{shinjin}は{often}{question-n}を{do-v}べきです', 'Pegawai baru seharusnya sering bertanya.', 'Newcomers should ask questions often.'),
          ])
    return s.build()


def s3(kanji):
    s = SrcPaw(3, ('Kota kuliner', 'Food city'), [
        W('takoyaki', 'たこやき', 'takoyaki', 'takoyaki', 'たこ焼き'),
        W('kushikatsu', 'くしかつ', 'kushikatsu (tusuk goreng)', 'kushikatsu (fried skewers)'),
        F('tabereba', 'たべれば', 'kalau makan', 'if you eat', '食べれば'),
        F('mireba', 'みれば', 'kalau melihat', 'if you look', '見れば'),
        F('kangaereba', 'かんがえれば', 'kalau dipikir', 'if you think', '考えれば'),
        W('dashi', 'だし', 'kaldu', 'soup stock'),
        W('kansai', 'かんさい', 'Kansai', 'Kansai', '関西'),
        W('kantou', 'かんとう', 'Kanto', 'Kanto', '関東'),
        F('kokunai', 'こくないです', 'tidak pekat', 'is not strong (flavor)', '濃くないです'),
        F('atsukunai', 'あつくないです', 'tidak panas', 'is not hot', '暑くないです'),
        F('tabetakute', 'たべたくて', 'ingin makan, jadi', 'wanting to eat', '食べたくて'),
        F('nemukute', 'ねむくて', 'mengantuk, jadi', 'being sleepy', '眠くて'),
        F('aitakute', 'あいたくて', 'ingin bertemu, jadi', 'wanting to see', '会いたくて'),
        F('ureshikute', 'うれしくて', 'senang, jadi', 'being happy', '嬉しくて'),
        F('samukute', 'さむくて', 'dingin, jadi', 'being cold', '寒くて'),
        W('fuumi', 'ふうみ', 'cita rasa, aroma', 'flavor', '風味'),
        W('ajitsuke', 'あじつけ', 'bumbu, perasa', 'seasoning', '味付け'),
        W('eiyou', 'えいよう', 'gizi, nutrisi', 'nutrition', '栄養'),
        W('hikaku', 'ひかく', 'perbandingan', 'comparison', '比較'),
        W('reitou', 'れいとう', 'beku, pembekuan', 'freezing, frozen', '冷凍'),
        W('shoumikigen', 'しょうみきげん', 'tanggal baik sebelum', 'best-before date', '賞味期限'),
        W('shokuyoku', 'しょくよく', 'nafsu makan', 'appetite', '食欲'),
        W('chuumon', 'ちゅうもん', 'pesanan', 'order', '注文'),
        W('kaikei', 'かいけい', 'pembayaran kasir, akuntansi', 'bill, accounting', '会計'),
    ], kanji)
    s.pat('ba-hodo', 'V(ば) V(kamus)ほど',
          ('Pakai 〜ば〜ほど untuk arti "makin ..., makin ...".', 'Use 〜ば〜ほど to mean "the more ..., the more ...".'),
          ('Ulang kata kerjanya: bentuk ば lalu bentuk kamus dengan ほど', 'Repeat the verb: the ば form, then the dictionary form with ほど'),
          ('Makin lama makin', 'The more, the more'),
          ['takoyaki', 'kushikatsu', 'tabereba', 'mireba', 'kangaereba', 'fuumi', 'ajitsuke', 'eiyou'], [
              ('{takoyaki}は{tabereba}{eat}ほど{delicious}です', 'Takoyaki makin dimakan makin enak.', 'The more you eat takoyaki, the tastier it gets.'),
              ('{osaka}の{town}は{mireba}{watch-v}ほど{interesting}です', 'Kota Osaka makin dilihat makin menarik.', 'The more you see of Osaka, the more interesting it is.'),
              ('{japanese-lang}は{benkyousureba}{study-v}ほど{fun-a}です', 'Bahasa Jepang makin dipelajari makin seru.', 'The more you study Japanese, the more fun it is.'),
              ('{kangaereba}{kangaeru-v}ほど{understand-masen}', 'Makin dipikir makin tidak mengerti.', 'The more I think, the less I understand.'),
              ('{kushikatsu}は{tabereba}{eat}ほど{like-na}に{naru-masu}', 'Kushikatsu makin dimakan makin bikin suka.', 'The more you eat kushikatsu, the more you like it.'),
          ])
    s.pat('hodo-nai', 'N1はN2ほど〜ない',
          ('Pakai N2ほど〜ない untuk arti "tidak se... N2".', 'Use N2ほど〜ない to mean "not as ... as N2".'),
          ('Pakai ほど sesudah benda pembanding, lalu sifat bentuk negatif', 'Put ほど after the thing compared, then a negative adjective'),
          ('Tidak se... itu', 'Not as ... as'),
          ['dashi', 'kansai', 'kantou', 'kokunai', 'atsukunai', 'hikaku', 'reitou', 'shoumikigen'], [
              ('{tokyo}の{udon}は{osaka}ほど{not-tasty}', 'Udon Tokyo tidak seenak udon Osaka.', 'Udon in Tokyo is not as tasty as in Osaka.'),
              ('{kansai}の{dashi}は{kantou}ほど{kokunai}', 'Kaldu Kansai tidak sepekat kaldu Kanto.', 'Soup stock in Kansai is not as strong as in Kanto.'),
              ('{this-year}の{summer}は{last-year}ほど{atsukunai}', 'Musim panas tahun ini tidak sepanas tahun lalu.', 'This summer is not as hot as last year.'),
              ('{kobe}は{osaka}ほど{not-busy}です', 'Kobe tidak sesibuk Osaka.', 'Kobe is not as busy as Osaka.'),
              ('{takoyaki}は{okonomiyaki}ほど{not-expensive}', 'Takoyaki tidak semahal okonomiyaki.', 'Takoyaki is not as expensive as okonomiyaki.'),
          ])
    s.pat('te-tamaranai', 'Aくて／V(たい)くてたまらない',
          ('Pakai 〜てたまりません untuk perasaan yang kuat sekali.', 'Use 〜てたまりません for a feeling that is very strong.'),
          ('Pakai たまりません sesudah bentuk て dari sifat atau たい untuk arti "banget"', 'Use たまりません after the て form of an adjective or たい to mean "so much"'),
          ('Banget', 'So much'),
          ['tabetakute', 'nemukute', 'aitakute', 'ureshikute', 'samukute', 'shokuyoku', 'chuumon', 'kaikei'], [
              ('{takoyaki}が{tabetakute}たまりません', 'Saya pengin banget makan takoyaki.', 'I am dying to eat takoyaki.'),
              ('{meeting-n}の{aida}、{nemukute}たまりませんでした', 'Waktu rapat, saya ngantuk banget.', 'I was terribly sleepy during the meeting.'),
              ('{family}に{aitakute}たまりません', 'Saya kangen banget sama keluarga.', 'I miss my family so much.'),
              ('{goukaku}{do-te}、{ureshikute}たまりません', 'Saya lulus dan senang banget.', 'I passed, and I am so happy.'),
              ('{morning-t}から{samukute}たまりません', 'Sejak pagi dingin banget.', 'It has been terribly cold since morning.'),
          ])
    return s.build()


def s4(kanji):
    s = SrcPaw(4, ('Belanja di pasar', 'Market shopping'), [
        W('shoutengai', 'しょうてんがい', 'jalan pertokoan', 'shopping street', '商店街'),
        W('nebiki', 'ねびき', 'potongan harga', 'discount', '値引き'),
        W('urikire', 'うりきれ', 'habis terjual', 'sold out', '売り切れ'),
        W('ninki', 'にんき', 'populer', 'popular', '人気'),
        W('kuromon', 'くろもんいちば', 'Pasar Kuromon', 'Kuromon Market'),
        W('burando', 'ブランド', 'merek', 'brand'),
        W('hinshitsu', 'ひんしつ', 'kualitas', 'quality', '品質'),
        W('kanarazushimo', 'かならずしも', 'belum tentu', 'not necessarily', '必ずしも'),
        W('honmono', 'ほんもの', 'barang asli', 'the real thing', '本物'),
        W('yasuuri', 'やすうり', 'obral', 'bargain sale', '安売り'),
        F('shiranai', 'しらない', 'tidak tahu', 'not know', '知らない'),
        W('kakaku', 'かかく', 'harga pasar', 'price', '価格'),
        W('yosan', 'よさん', 'anggaran', 'budget', '予算'),
        W('shuunyuu', 'しゅうにゅう', 'pendapatan', 'income', '収入'),
        W('waribiki', 'わりびき', 'diskon, potongan harga', 'discount', '割引'),
        W('hiyou', 'ひよう', 'biaya, ongkos', 'cost, expense', '費用'),
        W('yuuryou', 'ゆうりょう', 'berbayar', 'paid, fee-based', '有料'),
        W('shishutsu', 'ししゅつ', 'pengeluaran', 'expenditure', '支出'),
        W('nesage', 'ねさげ', 'penurunan harga', 'price cut', '値下げ'),
        W('neage', 'ねあげ', 'kenaikan harga', 'price increase', '値上げ'),
        W('keihi', 'けいひ', 'biaya operasional', 'expenses', '経費'),
        W('shiharai', 'しはらい', 'pembayaran', 'payment', '支払い'),
    ], kanji)
    s.pat('wake-da', '〜わけだ',
          ('Pakai 〜わけです untuk kesimpulan yang masuk akal dari suatu alasan.', 'Use 〜わけです for a conclusion that follows from a reason.'),
          ('Pakai わけです di akhir kalimat untuk arti "pantas" atau "makanya"', 'Use わけです at the end of a sentence to mean "no wonder" or "that is why"'),
          ('Pantas saja', 'No wonder'),
          ['shoutengai', 'nebiki', 'urikire', 'ninki', 'kuromon', 'kakaku', 'yosan', 'shuunyuu'], [
              ('{ninki}の{shop}だから、{gyouretsu}が{long}わけですね', 'Tokonya populer, pantas antreannya panjang.', 'It is a popular shop, so no wonder the line is long.'),
              ('{today}は{nebiki}だから、{cheap}わけです', 'Hari ini ada potongan harga, makanya murah.', 'There is a discount today, so that is why it is cheap.'),
              ('{ninki}だから、{morning-t}に{urikire}に{naru-v}わけです', 'Karena populer, makanya pagi-pagi sudah habis.', 'It is popular, so that is why it sells out in the morning.'),
              ('{kuromon}は{fish}が{shinsen}だから、{customer}が{many-a}わけです', 'Ikan di Pasar Kuromon segar, pantas pembelinya banyak.', 'The fish at Kuromon Market is fresh, so no wonder there are many customers.'),
              ('{shoutengai}は{station}から{near-a}から、{lively}なわけです', 'Jalan pertokoan dekat stasiun, makanya ramai.', 'The shopping street is near the station, so that is why it is lively.'),
          ])
    s.pat('wake-dewanai', '〜わけではない',
          ('Pakai 〜わけではありません untuk membantah sebagian, "bukan berarti".', 'Use 〜わけではありません to partly deny something, "it is not that".'),
          ('Pakai わけではありません di akhir kalimat untuk arti "bukan berarti"', 'Use わけではありません at the end of a sentence to mean "it does not mean"'),
          ('Bukan berarti', 'Not that'),
          ['burando', 'hinshitsu', 'kanarazushimo', 'waribiki', 'hiyou', 'yuuryou', 'shishutsu'], [
              ('{burando}の{bag}が{like-na}なわけではありません', 'Bukan berarti saya suka tas bermerek.', 'It is not that I like brand-name bags.'),
              ('{cheap}{shop}の{hinshitsu}が{bad}わけではありません', 'Bukan berarti kualitas toko murah itu jelek.', 'It does not mean cheap shops have bad quality.'),
              ('{shoutengai}の{vegetable}が{kanarazushimo}{shinsen}なわけではありません', 'Sayur di jalan pertokoan belum tentu segar.', 'Vegetables on the shopping street are not necessarily fresh.'),
              ('{osaka}の{person}が{all-n}{interesting}わけではありません', 'Bukan berarti semua orang Osaka itu lucu.', 'Not everyone in Osaka is funny.'),
              ('{expensive}{thing-n}が{all-n}{good}わけではありません', 'Barang mahal belum tentu semuanya bagus.', 'Expensive things are not all good.'),
          ])
    s.pat('wake-ganai', '〜わけがない',
          ('Pakai 〜わけがありません untuk hal yang mustahil, "tidak mungkin".', 'Use 〜わけがありません for something impossible, "there is no way".'),
          ('Pakai わけがありません di akhir kalimat untuk arti "tidak mungkin"', 'Use わけがありません at the end of a sentence to mean "there is no way"'),
          ('Tidak mungkin', 'No way'),
          ['honmono', 'yasuuri', 'shiranai', 'nesage', 'neage', 'keihi', 'shiharai'], [
              ('{this-n}{clock}が{honmono}のわけがありません', 'Jam ini tidak mungkin asli.', 'There is no way this watch is real.'),
              ('{shoutengai}の{clerk}が{shiranai}わけがありません', 'Pegawai toko di jalan pertokoan tidak mungkin tidak tahu.', 'There is no way the clerk on the shopping street does not know.'),
              ('{ninki}の{shop}が{quiet}なわけがありません', 'Toko yang populer tidak mungkin sepi.', 'There is no way a popular shop is quiet.'),
              ('{yasuuri}だから、{expensive}わけがありません', 'Lagi obral, jadi tidak mungkin mahal.', 'It is a sale, so there is no way it is expensive.'),
              ('{honmono}の{burando}が{this-n}{price-n}なわけがありません', 'Barang bermerek asli tidak mungkin semurah ini.', 'There is no way real brand goods cost this little.'),
          ])
    return s.build()


def s5(kanji):
    s = SrcPaw(5, ('Ngobrol santai', 'Casual chat'), [
        W('tsuutenkaku', 'つうてんかく', 'Tsutenkaku (menara)', 'Tsutenkaku (tower)', '通天閣'),
        W('shinsekai', 'しんせかい', 'Shinsekai (kawasan)', 'Shinsekai (district)', '新世界'),
        W('nakama', 'なかま', 'teman dekat, rekan', 'buddy', '仲間'),
        W('mukashi', 'むかし', 'dulu', 'long ago', '昔'),
        W('keeki', 'ケーキ', 'kue', 'cake'),
        W('kaitenzushi', 'かいてんずし', 'sushi putar', 'conveyor-belt sushi', '回転寿司'),
        W('gyouza', 'ギョーザ', 'gyoza', 'gyoza'),
        F('wasureppoi', 'わすれっぽい', 'pelupa', 'forgetful', '忘れっぽい'),
        W('osakajin', 'おおさかじん', 'orang Osaka', 'Osaka local', '大阪人'),
        W('seikaku', 'せいかく', 'sifat, watak', 'personality', '性格'),
        W('senpai', 'せんぱい', 'senior', 'senior', '先輩'),
        W('kouhai', 'こうはい', 'junior', 'junior', '後輩'),
        W('kigen', 'きげん', 'batas waktu', 'time limit, due date', '期限'),
        W('kyuuka', 'きゅうか', 'cuti, liburan', 'vacation, leave', '休暇'),
        W('boonasu', 'ボーナス', 'bonus gaji', 'bonus'),
        W('teate', 'てあて', 'tunjangan', 'allowance', '手当'),
        W('rirakkusu', 'リラックス', 'santai, rileks', 'relaxation'),
        W('taishoku', 'たいしょく', 'mengundurkan diri, pensiun', 'retirement, resignation', '退職'),
        W('tokuni', 'とくに', 'terutama, khususnya', 'especially, particularly', '特に'),
        W('jissai', 'じっさい', 'kenyataan, sebenarnya', 'reality, actually', '実際'),
    ], kanji)
    s.pat('kke', '〜っけ',
          ('Pakai 〜っけ dalam obrolan santai untuk memastikan hal yang kamu lupa.', 'Use 〜っけ in casual talk to check something you forgot.'),
          ('Pakai だっけ atau たっけ di akhir kalimat santai untuk arti "ya?"', 'Use だっけ or たっけ at the end of a casual sentence to mean "again?"'),
          ('Apa ya?', 'What was it?'),
          ['tsuutenkaku', 'shinsekai', 'nakama', 'mukashi', 'senpai', 'kouhai', 'kigen'], [
              ('{kigen}は{today}だっけ', 'Batas waktunya hari ini, ya?', 'Was the due date today?'),
              ('{tsuutenkaku}は{shinsekai}にあるんだっけ', 'Tsutenkaku ada di Shinsekai, ya?', 'Tsutenkaku is in Shinsekai, right?'),
              ('{meeting-n}は{tomorrow}だっけ', 'Rapatnya besok, ya?', 'Was the meeting tomorrow?'),
              ('{shimekiri}は{when-q}だっけ', 'Tenggatnya kapan, ya?', 'When was the deadline again?'),
              ('{nakama}の{name}は{what}だっけ', 'Nama temanmu siapa, ya?', 'What was your buddy\'s name again?'),
              ('{mukashi}、{here}に{shop}があったっけ', 'Dulu di sini ada toko, ya?', 'Was there a shop here before?'),
          ])
    s.pat('nanka', 'Nなんか',
          ('Pakai Nなんか untuk memberi contoh dengan santai, atau merendahkan sesuatu.', 'Use Nなんか to give a casual example, or to play something down.'),
          ('Pakai なんか sesudah kata benda untuk arti "semacam" atau "segala"', 'Use なんか after a noun to mean "something like" or "stuff like"'),
          ('Semacam itu', 'Stuff like that'),
          ['keeki', 'kaitenzushi', 'gyouza', 'kyuuka', 'boonasu', 'teate', 'rirakkusu'], [
              ('{takoyaki}なんか{dou}ですか', 'Gimana kalau takoyaki?', 'How about takoyaki or something?'),
              ('{souvenir}に{sweets}なんか{dou}ですか', 'Gimana kalau kue manis buat oleh-oleh?', 'How about some sweets as a souvenir?'),
              ('{keeki}なんか{eat-nai}よ', 'Aku nggak makan kue segala.', 'I do not eat stuff like cake.'),
              ('{kaitenzushi}なんか{dou}ですか', 'Gimana kalau sushi putar?', 'How about conveyor-belt sushi?'),
              ('{gyouza}なんか{eat-tai}な', 'Pengin makan gyoza atau semacamnya.', 'I want to eat something like gyoza.'),
          ])
    s.pat('ppoi', 'N／V(ます)っぽい',
          ('Pakai 〜っぽい untuk kesan "kayak" atau "cenderung".', 'Use 〜っぽい for "-ish" or "tends to".'),
          ('Pakai っぽい sesudah kata benda atau batang kata kerja untuk arti "kayak"', 'Use っぽい after a noun or verb stem to mean "-ish"'),
          ('Kayaknya', 'Seems like'),
          ['wasureppoi', 'osakajin', 'seikaku', 'taishoku', 'tokuni', 'jissai'], [
              ('{self}は{wasureppoi}です', 'Saya pelupa.', 'I am forgetful.'),
              ('{that-n}{person}は{osakajin}っぽいです', 'Orang itu kayaknya orang Osaka.', 'That person seems like an Osaka local.'),
              ('{this-n}{clothes}は{child}っぽいです', 'Baju ini kesannya kekanak-kanakan.', 'These clothes look childish.'),
              ('{kaze-cold}っぽいです', 'Kayaknya saya masuk angin.', 'I think I am coming down with a cold.'),
              ('{seikaku}が{osakajin}っぽいですね', 'Sifatmu khas orang Osaka, ya.', 'Your personality is very Osaka.'),
          ])
    return s.build()


def s6(kanji):
    s = SrcPaw(6, ('Jalan-jalan kota', 'Getting around'), [
        W('midousuji', 'みどうすじ', 'Midosuji (jalan besar)', 'Midosuji (avenue)'),
        F('omoidashimasu', 'おもいだします', 'teringat', 'think of, recall', '思い出します'),
        F('kawarimasu', 'かわります', 'berubah', 'changes', '変わります'),
        W('konbini', 'コンビニ', 'minimarket', 'convenience store'),
        W('kakitome', 'かきとめ', 'surat tercatat', 'registered mail', '書留'),
        W('kuriiningu', 'クリーニング', 'binatu', 'dry cleaner'),
        F('dashimashita', 'だしました', 'menyerahkan', 'dropped off', '出しました'),
        F('oroshimasu', 'おろします', 'menarik (uang)', 'withdraw', '下ろします'),
        W('kanjousen', 'かんじょうせん', 'jalur lingkar', 'loop line', '環状線'),
        W('kaisoku', 'かいそく', 'kereta rapid', 'rapid train', '快速'),
        W('jogingu', 'ジョギング', 'jogging', 'jogging'),
        W('mizuyari', 'みずやり', 'menyiram tanaman', 'watering plants', '水やり'),
        W('shutchou', 'しゅっちょう', 'perjalanan dinas', 'business trip', '出張'),
        W('juutai', 'じゅうたい', 'kemacetan lalu lintas', 'traffic jam', '渋滞'),
        W('houdou-n3', 'ほどう', 'trotoar', 'sidewalk', '歩道'),
        W('jouhou', 'じょうほう', 'informasi', 'information', '情報'),
        W('tsuukin', 'つうきん', 'perjalanan pulang pergi kerja', 'commuting to work', '通勤'),
        W('tsuugaku', 'つうがく', 'perjalanan ke sekolah', 'commuting to school', '通学'),
        W('teiki', 'ていき', 'tiket langganan berkala', 'commuter pass', '定期'),
        W('koutai', 'こうたい', 'pergantian giliran, shift', 'shift change, rotation', '交代'),
        W('kenshin', 'けんしん', 'pemeriksaan kesehatan', 'health checkup', '健診'),
    ], kanji)
    s.pat('tabini', 'V(kamus)／Nのたびに',
          ('Pakai 〜たびに untuk hal yang selalu terjadi setiap kali.', 'Use 〜たびに for something that happens every time.'),
          ('Pakai たびに sesudah kata kerja bentuk kamus atau Nの untuk arti "setiap kali"', 'Use たびに after a dictionary-form verb or Nの to mean "every time"'),
          ('Setiap kali', 'Every time'),
          ['midousuji', 'omoidashimasu', 'kawarimasu', 'shutchou', 'juutai', 'houdou-n3', 'jouhou'], [
              ('{osaka}に{come-v}たびに{takoyaki}を{eat-masu}', 'Setiap kali datang ke Osaka, saya makan takoyaki.', 'Every time I come to Osaka, I eat takoyaki.'),
              ('{this-n}{song}を{listen-v}たびに{family}を{omoidashimasu}', 'Setiap kali mendengar lagu ini, saya teringat keluarga.', 'Every time I hear this song, I think of my family.'),
              ('{hikkoshi}のたびに{kagu}を{buy-masu}', 'Setiap kali pindahan, saya membeli perabot.', 'Every time I move, I buy furniture.'),
              ('{midousuji}を{walk-v}たびに{clothes}を{buy-masu}', 'Setiap kali menyusuri Midosuji, saya beli baju.', 'Every time I walk down Midosuji, I buy clothes.'),
              ('{osaka}の{town}は{come-v}たびに{kawarimasu}', 'Kota Osaka selalu berubah setiap kali saya datang.', 'Osaka changes every time I come.'),
          ])
    s.pat('tsuideni', 'V(kamus/た)／Nのついでに',
          ('Pakai 〜ついでに untuk sekalian melakukan hal lain.', 'Use 〜ついでに for doing something else while you are at it.'),
          ('Pakai ついでに sesudah kata kerja atau Nの untuk arti "sekalian"', 'Use ついでに after a verb or Nの to mean "while I am at it"'),
          ('Sekalian', 'While I am at it'),
          ['konbini', 'kakitome', 'kuriiningu', 'dashimashita', 'oroshimasu', 'tsuukin', 'tsuugaku'], [
              ('{shopping}のついでに{bank}へ{go-masu}', 'Sekalian belanja, saya ke bank.', 'While I am out shopping, I will go to the bank.'),
              ('{sanpo-n}のついでに{konbini}で{milk}を{buy-masu}', 'Sekalian jalan-jalan, saya beli susu di minimarket.', 'While on a walk, I will buy milk at the convenience store.'),
              ('{post-office}に{go-ta}ついでに{kakitome}を{send-mashita}', 'Sekalian ke kantor pos, saya kirim surat tercatat.', 'While at the post office, I sent a registered letter.'),
              ('{station}に{go-ta}ついでに{kuriiningu}に{shirt}を{dashimashita}', 'Sekalian ke stasiun, saya taruh kemeja di binatu.', 'While going to the station, I dropped my shirt off at the cleaner.'),
              ('{shopping}のついでに{money}を{oroshimasu}', 'Sekalian belanja, saya tarik uang.', 'While shopping, I will withdraw some money.'),
          ])
    s.pat('okini', '〜おきに',
          ('Pakai 〜おきに untuk jarak waktu yang teratur.', 'Use 〜おきに for a regular interval.'),
          ('Pakai おきに sesudah lama waktu untuk arti "setiap" atau "selang"', 'Use おきに after a length of time to mean "every" or "at intervals of"'),
          ('Setiap selang', 'At intervals'),
          ['kanjousen', 'kaisoku', 'jogingu', 'mizuyari', 'teiki', 'koutai', 'kenshin'], [
              ('{kanjousen}の{train}は{gofun}おきに{come-masu}', 'Kereta jalur lingkar datang setiap lima menit.', 'Loop Line trains come every five minutes.'),
              ('{one-day}おきに{jogingu}をします', 'Saya jogging dua hari sekali.', 'I go jogging every other day.'),
              ('{garden}の{mizuyari}は{one-day}おきです', 'Saya menyiram taman dua hari sekali.', 'I water the garden every other day.'),
              ('{kaisoku}は{gofun}おきに{leave-masu}', 'Kereta rapid berangkat setiap lima menit.', 'Rapid trains leave every five minutes.'),
              ('{bus}は{gofun}おきに{come-masu}', 'Busnya datang setiap lima menit.', 'The bus comes every five minutes.'),
          ])
    return s.build()


def s7(kanji):
    s = SrcPaw(7, ('Kebiasaan sehari-hari', 'Daily habits'), [
        F('nete', 'ねて', 'tidur (bentuk て)', 'sleeping', '寝て'),
        F('asonde', 'あそんで', 'bermain (bentuk て)', 'playing', '遊んで'),
        W('geemu', 'ゲーム', 'gim', 'video game'),
        W('sumaho', 'スマホ', 'ponsel', 'smartphone'),
        W('undou', 'うんどう', 'olahraga', 'exercise', '運動'),
        F('tsukeppanashi', 'つけっぱなし', 'dibiarkan menyala', 'left on'),
        F('akeppanashi', 'あけっぱなし', 'dibiarkan terbuka', 'left open', '開けっぱなし'),
        F('dashippanashi', 'だしっぱなし', 'dibiarkan mengalir', 'left running', '出しっぱなし'),
        F('tachippanashi', 'たちっぱなし', 'berdiri terus', 'standing the whole time', '立ちっぱなし'),
        W('suidou', 'すいどう', 'keran air', 'tap', '水道'),
        F('wasuregachi', 'わすれがち', 'cenderung lupa', 'tend to forget', '忘れがち'),
        F('okuregachi', 'おくれがち', 'cenderung terlambat', 'tend to run late', '遅れがち'),
        W('kumorigachi', 'くもりがち', 'sering mendung', 'often cloudy', '曇りがち'),
        W('fusoku', 'ふそく', 'kurang', 'shortage', '不足'),
        W('suimin', 'すいみん', 'tidur (istirahat)', 'sleep', '睡眠'),
        W('sutoresu', 'ストレス', 'stres', 'stress'),
        W('kaifuku', 'かいふく', 'pemulihan', 'recovery', '回復'),
        W('yobou', 'よぼう', 'pencegahan', 'prevention', '予防'),
        W('chiryou', 'ちりょう', 'pengobatan, perawatan', 'medical treatment', '治療'),
        W('shindan', 'しんだん', 'diagnosis', 'diagnosis', '診断'),
        W('taichou', 'たいちょう', 'kondisi fisik', 'physical condition', '体調'),
        W('taion', 'たいおん', 'suhu tubuh', 'body temperature', '体温'),
        W('kibun', 'きぶん', 'suasana hati, perasaan', 'mood, feeling', '気分'),
    ], kanji)
    s.pat('te-bakari', 'V(て)ばかりいる',
          ('Pakai 〜てばかりいます untuk orang yang melakukan satu hal terus-terusan.', 'Use 〜てばかりいます for someone who keeps doing only one thing.'),
          ('Pakai ばかりいます sesudah bentuk て untuk arti "melulu"', 'Use ばかりいます after the て form to mean "nothing but"'),
          ('Melulu', 'Nothing but'),
          ['nete', 'asonde', 'geemu', 'sumaho', 'undou', 'sutoresu', 'kaifuku'], [
              ('{day-off}は{nete}ばかりいます', 'Kalau libur, saya tidur melulu.', 'On days off, I do nothing but sleep.'),
              ('{younger-brother}は{geemu}で{asonde}ばかりいます', 'Adik saya main gim melulu.', 'My little brother does nothing but play video games.'),
              ('{sumaho}を{watch-te}ばかりいます', 'Saya lihat ponsel melulu.', 'I am always looking at my phone.'),
              ('{undou}を{shinaide}、{tabete}ばかりいます', 'Saya nggak olahraga, makan melulu.', 'I do not exercise; I just eat.'),
              ('{tv}を{watch-te}ばかりいます', 'Saya nonton TV melulu.', 'I do nothing but watch TV.'),
          ])
    s.pat('ppanashi', 'V(ます)っぱなし',
          ('Pakai 〜っぱなし untuk keadaan yang dibiarkan begitu saja.', 'Use 〜っぱなし for something left as it is.'),
          ('Pakai っぱなし sesudah batang kata kerja untuk arti "dibiarkan"', 'Use っぱなし after a verb stem to mean "left that way"'),
          ('Dibiarkan begitu', 'Left that way'),
          ['tsukeppanashi', 'akeppanashi', 'dashippanashi', 'tachippanashi', 'suidou', 'yobou', 'chiryou', 'shindan'], [
              ('{denki}が{tsukeppanashi}です', 'Lampunya dibiarkan menyala.', 'The light has been left on.'),
              ('{window}が{akeppanashi}でした', 'Jendelanya dibiarkan terbuka.', 'The window was left open.'),
              ('{suidou}の{water}が{dashippanashi}です', 'Air kerannya dibiarkan mengalir.', 'The tap has been left running.'),
              ('{manindensha}で{zutto}{tachippanashi}でした', 'Di kereta penuh sesak, saya berdiri terus.', 'I was standing the whole time on the packed train.'),
              ('{eakon}を{tsukeppanashi}にしないでください', 'Jangan biarkan AC menyala.', 'Please do not leave the air conditioner on.'),
          ])
    s.pat('gachi', 'N／V(ます)がち',
          ('Pakai 〜がち untuk hal buruk yang sering terjadi.', 'Use 〜がち for something bad that tends to happen.'),
          ('Pakai がち sesudah kata benda atau batang kata kerja untuk arti "cenderung"', 'Use がち after a noun or verb stem to mean "tends to"'),
          ('Cenderung', 'Tends to'),
          ['wasuregachi', 'okuregachi', 'kumorigachi', 'fusoku', 'suimin', 'taichou', 'taion', 'kibun'], [
              ('{winter}は{undou}{fusoku}になりがちです', 'Saat musim dingin, kita cenderung kurang olahraga.', 'In winter we tend not to get enough exercise.'),
              ('{busy}と{suimin}{fusoku}になりがちです', 'Kalau sibuk, kita cenderung kurang tidur.', 'When busy, we tend not to get enough sleep.'),
              ('{self}は{kagi}を{wasuregachi}です', 'Saya cenderung lupa kunci.', 'I tend to forget my keys.'),
              ('{this-week}は{kumorigachi}です', 'Minggu ini sering mendung.', 'It has often been cloudy this week.'),
              ('{tsuyu}は{train}が{okuregachi}です', 'Saat musim hujan, kereta cenderung terlambat.', 'In the rainy season, trains tend to run late.'),
          ])
    return s.build()


def s8(kanji):
    s = SrcPaw(8, ('Musim festival', 'Festival season'), [
        W('tenjinmatsuri', 'てんじんまつり', 'Festival Tenjin', 'Tenjin Festival', '天神祭'),
        W('mikoshi', 'みこし', 'tandu suci', 'portable shrine', '神輿'),
        W('kenbutsu', 'けんぶつ', 'menonton (wisata)', 'sightseeing, watching', '見物'),
        W('bashotori', 'ばしょとり', 'mengambil tempat duluan', 'saving a spot', '場所取り'),
        F('omokute', 'おもくて', 'berat, jadi', 'being heavy', '重くて'),
        F('ookute', 'おおくて', 'banyak, jadi', 'being many', '多くて'),
        F('motemasen', 'もてません', 'tidak kuat membawa', 'cannot carry', '持てません'),
        F('nakitai', 'なきたい', 'ingin menangis', 'want to cry', '泣きたい'),
        W('hitogomi', 'ひとごみ', 'kerumunan orang', 'crowd', '人込み', '人混み'),
        W('kandou', 'かんどう', 'terharu', 'being moved', '感動'),
        F('denai', 'でない', 'tidak keluar', 'does not come out', '出ない'),
        W('doro', 'どろ', 'lumpur', 'mud', '泥'),
        W('ase', 'あせ', 'keringat', 'sweat', '汗'),
        W('kizu', 'きず', 'goresan, luka', 'scratch', '傷'),
        F('katsuide', 'かついで', 'memikul (bentuk て)', 'carrying on the shoulder', '担いで'),
        W('sanka', 'さんか', 'keikutsertaan, partisipasi', 'participation', '参加'),
        W('nigiwai', 'にぎわい', 'keramaian', 'bustle, liveliness', '賑わい'),
        W('kankyaku', 'かんきゃく', 'penonton', 'audience, spectators', '観客'),
        W('rizumu', 'リズム', 'ritme, irama', 'rhythm'),
        W('tsukare', 'つかれ', 'rasa lelah', 'fatigue, tiredness', '疲れ'),
        W('joukyou', 'じょうきょう', 'situasi, kondisi', 'situation, circumstances', '状況'),
    ], kanji)
    s.pat('sae', 'Nさえ',
          ('Pakai Nさえ untuk contoh paling ekstrem, "bahkan".', 'Use Nさえ for the most extreme example, "even".'),
          ('Pakai さえ sesudah kata benda untuk arti "bahkan ... pun"', 'Use さえ after a noun to mean "even"'),
          ('Bahkan', 'Even'),
          ['tenjinmatsuri', 'mikoshi', 'kenbutsu', 'bashotori', 'omokute', 'ookute', 'motemasen', 'sanka'], [
              ('{tenjinmatsuri}は{child}さえ{know-te-imasu}', 'Festival Tenjin bahkan anak kecil pun tahu.', 'Even children know the Tenjin Festival.'),
              ('{kenbutsu}の{person}が{ookute}、{walk-v}ことさえ{cannot-masen}', 'Penontonnya banyak sekali, jalan pun tidak bisa.', 'There are so many spectators that I cannot even walk.'),
              ('{bashotori}の{hours-time}さえ{arimasen}', 'Waktu untuk ambil tempat pun tidak ada.', 'There is not even time to save a spot.'),
              ('{mikoshi}は{omokute}、{adult}さえ{motemasen}', 'Tandu sucinya berat, orang dewasa pun tidak kuat.', 'The portable shrine is so heavy that even adults cannot carry it.'),
              ('{festival}の{aida}は{water}さえ{drink-masen}', 'Selama festival, minum air pun tidak sempat.', 'During the festival I do not even drink water.'),
          ])
    s.pat('kurai', '〜くらい',
          ('Pakai 〜くらい untuk menunjukkan seberapa kuat suatu keadaan.', 'Use 〜くらい to show how strong a state is.'),
          ('Pakai くらい sesudah kata kerja atau sifat untuk arti "sampai-sampai"', 'Use くらい after a verb or adjective to mean "so much that"'),
          ('Sampai-sampai', 'So much that'),
          ['nakitai', 'hitogomi', 'kandou', 'denai', 'nigiwai', 'kankyaku', 'rizumu'], [
              ('{fireworks}は{nakitai}くらい{pretty}でした', 'Kembang apinya indah sampai mau nangis.', 'The fireworks were so beautiful I could have cried.'),
              ('{hitogomi}で{front}が{mienai}くらいでした', 'Kerumunannya sampai depan tidak kelihatan.', 'The crowd was so thick I could not see ahead.'),
              ('{kandou}で{koe}が{denai}くらいでした', 'Saya terharu sampai suara tidak keluar.', 'I was so moved that my voice would not come out.'),
              ('{osaka}の{summer}は{nemurenai}くらい{hot-weather}です', 'Musim panas Osaka panasnya sampai tidak bisa tidur.', 'Osaka summers are so hot you cannot sleep.'),
              ('{festival}の{takoyaki}は{nakitai}くらい{delicious}でした', 'Takoyaki di festival enaknya sampai mau nangis.', 'The takoyaki at the festival was so good I could cry.'),
          ])
    s.pat('darake', 'Nだらけ',
          ('Pakai Nだらけ untuk sesuatu yang penuh dengan hal yang tidak enak.', 'Use Nだらけ for something covered in something unpleasant.'),
          ('Pakai だらけ sesudah kata benda untuk arti "penuh dengan"', 'Use だらけ after a noun to mean "covered in"'),
          ('Penuh dengan', 'Covered in'),
          ['doro', 'ase', 'kizu', 'katsuide', 'tsukare', 'joukyou'], [
              ('{park}は{gomi}だらけです', 'Tamannya penuh sampah.', 'The park is full of trash.'),
              ('{shoes}が{doro}だらけになりました', 'Sepatu saya jadi penuh lumpur.', 'My shoes got covered in mud.'),
              ('{mikoshi}を{katsuide}、{ase}だらけです', 'Habis menggotong tandu, saya penuh keringat.', 'After carrying the shrine, I am covered in sweat.'),
              ('{sentence-n}が{machigai}だらけです', 'Tulisannya penuh kesalahan.', 'The writing is full of mistakes.'),
              ('{old}{car}は{kizu}だらけです', 'Mobil tuanya penuh goresan.', 'The old car is covered in scratches.'),
          ])
    return s.build()
