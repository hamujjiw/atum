"""Sendai (N2) Paw sumber 9–16: geologi Zao, angka & standar, persiapan festival, perpustakaan, sastra, kesehatan, klinik & ekonomi, Tanabata.

CARRIER_MAP (60 kanji untuk kanji_sendai.py):
  s9: 鉱(kouzan, こう, s9), 粗(arai-coarse, あら, s9), 軟(nansui, なん, s9), 硬(kousui, こう, s9),
      緩(yurumu, ゆる, s9), 均(kintou, きん, s9), 奥(okuyuki, おく, s9), 丈(sturdy, じょう, paw-8)
  s10: 倍(bai, ばい, s10), 億(ichioku, おく, s10), 兆(icchou, ちょう, s10), 零(reiten, れい, s10),
       級(shokyuu, きゅう, s10), 範(kihan, はん, s10), 典(jiten, てん, s10)
  s11: 囲(kakomu, かこ, s11), 包(tsutsumigami, つつ, s11), 貼(harigami, は, s11), 磨(migakiageru, みが, s11),
       掘(horu, ほ, s11), 埋(umeru, う, s11), 挿(sashie, さ, s11), 添(soeru, そ, s11)
  s12: 替(torikaeru, か, s12), 補(hosoku, ほ, s12), 乱(midareru, みだ, s12), 宛(atena, あて, s12),
       籍(shoseki, せき, s12), 覧(ichiran, らん, s12), 閲(etsuran, えつ, s12)
  s13: 述(noberu, の, s13), 著(chosha, ちょ, s13), 傾(keikou, けい, s13), 揺(yurasu, ゆ, s13),
       召(meshiagaru-v, め, paw-68), 誘(sasoi, さそ, s13), 伴(tomonau, ともな, s13), 従(shitagau, したが, s13)
  s14: 腸(ichou, ちょう, s14), 肺(haikatsuryou, はい, s14), 肝(kanjin, かん, s14), 脳(nou, のう, s14),
       膝(hiza, ひざ, s14), 腕(ude, うで, s14), 胸(mune, むね, s14)
  s15: 診(shinryou, しん, s15), 療(iryouhi, りょう, s15), 看(kango, かん, s15), 剤(yakuzaishi, ざい, s15),
       課(kachou, か, s15), 賃(chingin, ちん, s15), 稼(kasegu, かせ, s15), 債(saimu, さい, s15)
  s16: 札(nafuda, ふだ, s16), 票(touhyou, ひょう, paw-156), 貴(kichou, き, s16), 秀(yuushuu, しゅう, s16),
       繁(hanei, はん, s16), 盛(sakan, さか, s16), 儀(gishiki, ぎ, s16)
"""
from n4.common import n4_word as W
from n2.sendai_a import _src


def s9(kanji):
    s = _src(9, ('Geologi Zao & Bahan Kriya', 'Zao Geology & Craft Materials'), [
        W('kouzan', 'こうざん', 'tambang mineral', 'mine', '鉱山'),
        W('kouseki', 'こうせき', 'bijih logam', 'ore', '鉱石'),
        W('koubutsu', 'こうぶつ', 'zat mineral', 'mineral', '鉱物'),
        W('arai-coarse', 'あらい', 'kasar teksturnya', 'coarse, rough', '粗い'),
        W('nansui', 'なんすい', 'air lunak', 'soft water', '軟水'),
        W('kousui', 'こうすい', 'air sadah', 'hard water', '硬水'),
        W('koudo', 'こうど', 'tingkat kekerasan', 'hardness', '硬度'),
        W('kousen', 'こうせん', 'mata air mineral', 'mineral spring', '鉱泉'),
        W('yurumu', 'ゆるむ', 'mengendur', 'to loosen, slacken', '緩む'),
        W('yurumeru', 'ゆるめる', 'melonggarkan', 'to make looser, ease', '緩める'),
        W('yurui', 'ゆるい', 'longgar, kendur', 'loose, slack', '緩い'),
        W('kintou', 'きんとう', 'merata setara', 'equal, even', '均等'),
        W('kinitsu', 'きんいつ', 'seragam sama', 'uniform, flat', '均一'),
        W('okuyuki', 'おくゆき', 'kedalaman ruang', 'depth', '奥行き'),
        W('okufukai', 'おくふかい', 'sangat mendalam', 'profound, deep', '奥深い'),
        W('chishitsu', 'ちしつ', 'struktur tanah', 'geology', '地質'),
        W('chisou', 'ちそう', 'lapisan tanah', 'stratum, layer', '地層'),
        W('shitsukan', 'しつかん', 'rasa tekstur', 'texture, feel', '質感'),
        W('kibori', 'きぼり', 'ukiran kayu', 'wood carving', '木彫り'),
    ], kanji)
    s.pat('toosu', 'V(ます)とおす',
          ('Pakai V(ます)とおす untuk tindakan yang terus dipertahankan atau dilakukan sampai tuntas tanpa berhenti.',
           'Use V(ます)とおす for an action kept up continuously all the way to the end.'),
          ('Pakai とおす sesudah pangkal ます untuk arti "terus … sampai selesai"',
           'Use とおす after the ます-stem to mean "do … all the way through"'),
          ('Terus sampai tuntas', 'Keep doing to the end'),
          ['kouzan', 'kouseki', 'koubutsu', 'arai-coarse', 'nansui', 'kousui'], [
              ('{shokunin}は{saigo}まで{work-n}をやりとおしました', 'Perajin menuntaskan pekerjaannya sampai akhir.', 'The artisan saw the work through to the end.'),
              ('{koubutsu}の{long}{book}をよみとおしました', 'Saya membaca buku panjang mineral sampai tamat.', 'I read the long mineral book all the way.'),
              ('{kare}は{self-by}の{opinion-n}をまもりとおしました', 'Dia tetap teguh menjaga pendapatnya sampai akhir.', 'He stood by his opinion to the very end.'),
              ('{kouzan}の{chousa}を{saigo}までやりとおします', 'Saya akan menuntaskan survei tambang sampai akhir.', 'I will carry out the mine survey to the end.'),
              ('{friend}との{promise-n}を{saigo}までまもりとおします', 'Saya akan menjaga janji teman sampai akhir.', 'I will keep my friend\'s promise to the end.'),
          ])
    s.pat('oeru', 'V(ます)おえる',
          ('Pakai V(ます)おえる untuk menyatakan suatu kegiatan yang sengaja dikerjakan telah selesai seluruhnya.',
           'Use V(ます)おえる to state that an intentional task has been completely finished.'),
          ('Pakai おえる sesudah pangkal ます untuk arti "selesai mengerjakan …"',
           'Use おえる after the ます-stem to mean "finish doing …"'),
          ('Selesai dikerjakan', 'Finish doing'),
          ['koudo', 'kousen', 'yurumu', 'yurumeru', 'yurui', 'kintou', 'kinitsu'], [
              ('{kouseki}の{koudo}をはかりおえました', 'Saya selesai mengukur tingkat kekerasan bijih.', 'I finished measuring the hardness of the ore.'),
              ('{kousen}の{houkoku}をかきおえました', 'Saya selesai menulis laporan mata air mineral.', 'I finished writing the mineral spring report.'),
              ('{kouzan}の{shiryou}をよみおえました', 'Saya selesai membaca bahan tentang tambang.', 'I finished reading the materials on the mine.'),
              ('{nansui}と{kousui}をしらべおえました', 'Saya selesai memeriksa air lunak dan air sadah.', 'I finished examining soft and hard water.'),
              ('{kinitsu}な{katachi}につくりおえました', 'Saya selesai membuatnya dalam bentuk seragam.', 'I finished making it in a uniform shape.'),
          ])
    s.pat('kaesu', 'V(ます)かえす',
          ('Pakai V(ます)かえす untuk mengulang kembali tindakan atau membalas tindakan yang baru diterima.',
           'Use V(ます)かえす to do an action over again in review or do it back in return.'),
          ('Pakai かえす sesudah pangkal ます untuk arti "… ulang / … kembali"',
           'Use かえす after the ます-stem to mean "do … again / back"'),
          ('Ulang / balas kembali', 'Do again or back'),
          ['okuyuki', 'okufukai', 'chishitsu', 'chisou', 'shitsukan', 'kibori'], [
              ('{chishitsu}の{notebook}を{saigo}までよみかえします', 'Saya membaca ulang catatan geologi sampai akhir.', 'I reread the geology notebook to the end.'),
              ('{chisou}の{photo}を{minna}でみかえしました', 'Kami melihat kembali foto lapisan tanah bersama.', 'We looked back at the strata photos together.'),
              ('{teacher}に{meaning-n}を{もう一度:もういちど}ききかえしました', 'Saya menanyakan kembali artinya kepada guru.', 'I asked the teacher the meaning once more.'),
              ('{old}{kibori}をみて、{rekishi}をおもいかえしました', 'Melihat ukiran kayu tua, saya mengenang sejarah.', 'Seeing old wood carvings, I recalled history.'),
              ('{shokunin}の{kibori}の{photo}をみかえします', 'Saya meninjau ulang foto ukiran kayu perajin.', 'I look back at photos of the wood carving.'),
          ])
    return s.build()


def s10(kanji):
    s = _src(10, ('Angka, Standar & Pendidikan', 'Numbers, Standards & Education'), [
        W('bai', 'ばい', 'kali lipat', 'times, double', '倍'),
        W('nibai', 'にばい', 'dua kali lipat', 'twice, double', '二倍'),
        W('bairitsu', 'ばいりつ', 'rasio persaingan', 'magnification, ratio', '倍率'),
        W('ichioku', 'いちおく', 'seratus juta', 'one hundred million', '一億'),
        W('icchou', 'いっちょう', 'satu triliun', 'one trillion', '一兆'),
        W('reiten', 'れいてん', 'nilai nol', 'zero points', '零点'),
        W('reido', 'れいど', 'nol derajat', 'zero degrees', '零度'),
        W('reika', 'れいか', 'di bawah nol', 'below zero', '零下'),
        W('kizashi', 'きざし', 'pertanda awal', 'sign, omen', '兆し'),
        W('shokyuu', 'しょきゅう', 'tingkat dasar', 'beginner level', '初級'),
        W('chuukyuu', 'ちゅうきゅう', 'tingkat menengah', 'intermediate level', '中級'),
        W('joukyuu', 'じょうきゅう', 'tingkat lanjut', 'advanced level', '上級'),
        W('gakuryoku', 'がくりょく', 'kemampuan akademik', 'academic ability', '学力'),
        W('doukyuusei', 'どうきゅうせい', 'teman sekelas', 'classmate', '同級生'),
        W('kihan', 'きはん', 'norma aturan', 'norm, standard', '規範'),
        W('jiten', 'じてん', 'kamus', 'dictionary', '辞典'),
        W('shutten', 'しゅってん', 'sumber rujukan', 'source, citation', '出典'),
        W('tensuu', 'てんすう', 'skor nilai', 'score, points', '点数'),
        W('manten', 'まんてん', 'nilai sempurna', 'full marks', '満点'),
        W('nyuushi', 'にゅうし', 'ujian masuk', 'entrance exam', '入試'),
    ], kanji)
    s.pat('seizei', 'せいぜい〜',
          ('Pakai せいぜい sebelum jumlah atau angka untuk menyatakan batas tertinggi yang tergolong kecil.',
           'Use せいぜい before an amount or number to show a modest upper limit: "at most".'),
          ('Pakai せいぜい di depan jumlah untuk arti "paling banyak / mentok …"',
           'Use せいぜい before an amount to mean "at most / at best …"'),
          ('Paling banyak …', 'At most'),
          ['bai', 'nibai', 'bairitsu', 'ichioku', 'icchou', 'reiten', 'reido'], [
              ('{this-year}の{bairitsu}はせいぜい{nibai}です', 'Persaingan tahun ini paling ketat 2 banding 1.', 'This year the ratio is at most two to one.'),
              ('{benkyou}の{hours-time}はせいぜいにじかんです', 'Waktu belajarnya paling lama hanya dua jam.', 'Study time is at most two hours a day.'),
              ('{travel}の{hiyou}はせいぜいごせんえんです', 'Biaya perjalanannya paling banyak lima ribu yen.', 'The travel cost is five thousand yen at most.'),
              ('{today}の{kion}はせいぜい{reido}でしょう', 'Suhu hari ini paling tinggi mungkin nol derajat.', 'Today the temperature will be zero at most.'),
              ('{today}の{meeting-n}はせいぜいじゅうにんです', 'Rapat hari ini paling banyak sepuluh orang.', 'Today\'s meeting has at most ten people.'),
          ])
    s.pat('hatashite', 'はたして〜か',
          ('Pakai はたして bersama bentuk tanya untuk mengungkapkan keraguan apakah sesuatu benar-benar terjadi.',
           'Use はたして with a question to express doubt about whether something will really happen.'),
          ('Pasangkan はたして dengan bentuk tanya untuk arti "apakah benar-benar …"',
           'Pair はたして with a question to mean "really / whether indeed …"'),
          ('Apakah benar-benar …', 'Really / indeed'),
          ['reika', 'kizashi', 'shokyuu', 'chuukyuu', 'joukyuu', 'gakuryoku'], [
              ('はたして{exam-n}に{goukaku}できるでしょうか', 'Apakah saya benar-benar bisa lulus ujian?', 'Can I really pass the examination?'),
              ('はたして{joukyuu}の{class-n}にすすめるでしょうか', 'Apakah saya benar bisa naik ke kelas lanjut?', 'Can I really move up to the advanced class?'),
              ('はたして{tomorrow}の{morning-t}は{reika}でしょうか', 'Apakah besok pagi suhunya benar di bawah nol?', 'Will tomorrow morning truly drop below zero?'),
              ('はたして{self-by}の{gakuryoku}はのびるでしょうか', 'Apakah kemampuan akademik saya benar meningkat?', 'Will my academic ability really improve?'),
              ('はたして{this-n}{kizashi}は{really}でしょうか', 'Apakah pertanda awal ini benar adanya?', 'Is this early sign really true?'),
          ])
    s.pat('ikani', 'いかに〜か',
          ('Pakai いかに bersama か untuk menekankan betapa tinggi tingkat suatu sifat atau keadaan.',
           'Use いかに paired with か to emphasize how great the degree of a quality or state is.'),
          ('Pasangkan いかに dengan か untuk arti "betapa / seberapa …"',
           'Pair いかに with か to mean "how / to what extent …"'),
          ('Betapa / seberapa', 'How / to what degree'),
          ['doukyuusei', 'kihan', 'jiten', 'shutten', 'tensuu', 'manten', 'nyuushi'], [
              ('{jiten}がいかに{convenient}かよく{分かりました:わかりました}', 'Saya paham benar betapa praktisnya kamus itu.', 'I clearly realized how handy a dictionary is.'),
              ('{nyuushi}がいかに{difficult-a}か{senpai}にききました', 'Saya dengar dari senior betapa sulitnya ujian masuk.', 'I heard how tough the entrance exam is.'),
              ('{every-day}の{doryoku}がいかに{taisetsu}か{分かります:わかります}', 'Saya mengerti betapa pentingnya usaha tiap hari.', 'I understand how vital daily effort is.'),
              ('{shutten}の{kakunin}がいかに{juuyou}かわかりました', 'Saya mengerti betapa pentingnya cek sumber rujukan.', 'I realized how vital checking citations is.'),
              ('{manten}をとるのがいかに{difficult-a}かしりました', 'Saya tahu betapa sulitnya meraih nilai sempurna.', 'I learned how hard getting full marks is.'),
          ])
    return s.build()


def s11(kanji):
    s = _src(11, ('Persiapan Festival & Kerajinan', 'Festival Prep & Crafts'), [
        W('kakomu', 'かこむ', 'mengelilingi', 'to surround', '囲む'),
        W('kakoi', 'かこい', 'pagar pembatas', 'enclosure, fence', '囲い'),
        W('tsutsumigami', 'つつみがみ', 'kertas pembungkus', 'wrapping paper', '包み紙'),
        W('harigami', 'はりがみ', 'poster tempel', 'notice, poster', '貼り紙'),
        W('haritsukeru', 'はりつける', 'menempelkan erat', 'to stick on, paste', '貼り付ける'),
        W('migakiageru', 'みがきあげる', 'memoles hingga kilap', 'to polish up', '磨き上げる'),
        W('horu', 'ほる', 'menggali', 'to dig, carve', '掘る'),
        W('umeru', 'うめる', 'mengubur, menimbun', 'to bury, fill in', '埋める'),
        W('umaru', 'うまる', 'terkubur, terisi penuh', 'to be filled, buried', '埋まる'),
        W('sashie', 'さしえ', 'gambar ilustrasi', 'illustration', '挿絵'),
        W('sashikomu', 'さしこむ', 'menyisipkan', 'to insert, plug in', '挿し込む'),
        W('soeru', 'そえる', 'menyertakan', 'to attach, add', '添える'),
        W('soegaki', 'そえがき', 'catatan pelengkap', 'postscript, short note', '添え書き'),
        W('kokeshi', 'こけし', 'boneka kayu kokeshi', 'kokeshi doll'),
        W('chiyogami', 'ちよがみ', 'kertas motif Jepang', 'patterned paper', '千代紙'),
        W('kazaritsuke', 'かざりつけ', 'penataan dekorasi', 'decoration, display', '飾り付け'),
        W('mokkou', 'もっこう', 'kerajinan kayu', 'woodworking', '木工'),
        W('shiage', 'しあげ', 'tahap penyelesaian', 'finishing touch', '仕上げ'),
        W('tesagyou', 'てさぎょう', 'pengerjaan tangan', 'handwork, manual work', '手作業'),
    ], kanji)
    s.pat('douse', 'どうせ〜',
          ('Pakai どうせ untuk nada pasrah atau realistis bahwa hasil akhirnya tetap sama saja.',
           'Use どうせ with a resigned or practical tone meaning "anyway / in any case".'),
          ('Pakai どうせ di awal klausa untuk arti "toh / bagaimanapun juga …"',
           'Use どうせ at the start of a clause to mean "anyway / after all …"'),
          ('Toh / bagaimanapun', 'Anyway / in any case'),
          ['kakomu', 'kakoi', 'tsutsumigami', 'harigami', 'haritsukeru', 'migakiageru'], [
              ('どうせ{outside}は{rain}なので、{harigami}は{inside}にします', 'Toh di luar hujan, poster kita pasang di dalam.', 'Since it is raining, put the poster inside.'),
              ('どうせ{tsutsumigami}を{使う:つかう}なら、{pretty}な{color}にします', 'Kalau toh pakai kertas bungkus, pilih warna indah.', 'If using wrapping paper anyway, pick a nice color.'),
              ('どうせ{tomorrow}も{busy}ので、{today}やりましょう', 'Toh besok juga sibuk, ayo kerjakan hari ini.', 'We are busy tomorrow anyway, so do it today.'),
              ('どうせ{prep-n}は{hours-time}がかかるでしょう', 'Bagaimanapun juga persiapannya akan makan waktu.', 'Preparation will take time anyway.'),
              ('どうせつくるなら、{saigo}まで{migaku}つもりです', 'Kalau toh membuatnya, saya akan poles sampai akhir.', 'If making it anyway, I will polish it fully.'),
          ])
    s.pat('sekkaku', 'せっかく〜のに',
          ('Pakai せっかく〜のに untuk rasa sayang atau kecewa karena usaha yang sudah dilakukan tidak terbayar.',
           'Use せっかく〜のに to express regret when careful effort ends up wasted or unrewarded.'),
          ('Pasangkan せっかく dengan のに untuk arti "padahal sudah susah-susah …, malah …"',
           'Pair せっかく with のに to mean "even though I went to the trouble of …"'),
          ('Padahal sudah susah-susah', 'Even though with effort'),
          ['horu', 'umeru', 'umaru', 'sashie', 'sashikomu', 'soeru', 'soegaki'], [
              ('{sekkaku}{harigami}をつくったのに、{wind}でとびました', 'Padahal susah-susah buat poster, malah terbang.', 'I made a poster, yet the wind blew it away.'),
              ('{sekkaku}{sashie}をかいたのに、{house}にわすれました', 'Padahal sudah gambar ilustrasi, lupa di rumah.', 'I drew the illustration, yet left it at home.'),
              ('{sekkaku}{soegaki}をかいたのに、{letter}をだせませんでした', 'Padahal sudah tulis catatan, surat tak terkirim.', 'I wrote a note, yet could not send the letter.'),
              ('{sekkaku}{day-off}なのに、{morning-t}から{rain}です', 'Padahal hari libur, sejak pagi malah hujan.', 'It is a day off, yet it rained since morning.'),
              ('{sekkaku}{tsutsumigami}でつつんだのに、{friend}にあえませんでした', 'Padahal sudah saya bungkus, tak sempat bertemu.', 'I wrapped it carefully, yet missed my friend.'),
          ])
    s.pat('kesshite-nai', 'けっして〜ない',
          ('Pakai けっして bersama bentuk sangkal untuk penegasan kuat: "sama sekali tidak / takkan pernah".',
           'Use けっして paired with a negative ending for strong emphasis: "never / by no means".'),
          ('Pasangkan けっして dengan bentuk sangkal untuk arti "tidak akan pernah …"',
           'Pair けっして with a negative verb to mean "never / not at all …"'),
          ('Tidak akan pernah', 'Never / by no means'),
          ['kokeshi', 'chiyogami', 'kazaritsuke', 'mokkou', 'shiage', 'tesagyou'], [
              ('{this-n}{kokeshi}の{memory-n}は{kesshite}{忘れません:わすれません}', 'Kenangan boneka kokeshi ini takkan saya lupakan.', 'I will never forget this kokeshi doll memory.'),
              ('{tesagyou}の{doryoku}は{kesshite}{muda}ではありません', 'Usaha pengerjaan tangan tidak pernah sia-sia.', 'The effort of handwork is never wasted.'),
              ('{mokkou}の{shiage}では{kesshite}いそぎません', 'Pada tahap akhir kriya kayu, kami tidak pernah tergesa.', 'During wood finishing, we never rush at all.'),
              ('{kazaritsuke}は{kesshite}{hitori}ではおわりません', 'Penataan dekorasi tak mungkin selesai sendiri.', 'The decorations will never finish alone.'),
              ('{shokunin}は{saigo}まで{kesshite}あきらめません', 'Perajin tidak pernah menyerah sampai akhir.', 'The artisan never gives up until the end.'),
          ])
    return s.build()


def s12(kanji):
    s = _src(12, ('Perpustakaan & Arsip Media', 'Library & Media Archives'), [
        W('etsuran', 'えつらん', 'baca di tempat', 'browsing, reading', '閲覧'),
        W('etsuranshitsu', 'えつらんしつ', 'ruang baca', 'reading room', '閲覧室'),
        W('ichiran', 'いちらん', 'daftar ringkas', 'list, overview', '一覧'),
        W('gekkanshi', 'げっかんし', 'majalah bulanan', 'monthly magazine', '月刊誌'),
        W('shoseki', 'しょせき', 'terbitan buku', 'books, publications', '書籍'),
        W('zaiseki', 'ざいせき', 'terdaftar aktif', 'enrollment', '在籍'),
        W('atena', 'あてな', 'nama penerima', 'addressee name', '宛名'),
        W('torikaeru', 'とりかえる', 'mengganti baru', 'to replace, exchange', '取り替える'),
        W('kirikaeru', 'きりかえる', 'mengalihkan', 'to switch over', '切り替える'),
        W('irekae', 'いれかえ', 'pertukaran isi', 'replacement, swap', '入れ替え'),
        W('hosoku', 'ほそく', 'keterangan tambahan', 'supplement', '補足'),
        W('hoshuu', 'ほしゅう', 'perbaikan ringan', 'repair, mending', '補修'),
        W('hokyou', 'ほきょう', 'penguatan struktur', 'reinforcement', '補強'),
        W('midareru', 'みだれる', 'menjadi berantakan', 'to be disordered', '乱れる'),
        W('honbun', 'ほんぶん', 'teks utama', 'main text', '本文'),
        W('shoko', 'しょこ', 'ruang arsip buku', 'book stacks, archive', '書庫'),
        W('mokuroku', 'もくろく', 'katalog daftar', 'catalog, inventory', '目録'),
        W('shiryoushitsu', 'しりょうしつ', 'ruang dokumentasi', 'reference room', '資料室'),
        W('kashidashi', 'かしだし', 'peminjaman pustaka', 'lending, checkout', '貸出'),
        W('aakaibu', 'アーカイブ', 'arsip digital', 'archive'),
    ], kanji)
    s.pat('to-omoikiya', '〜とおもいきや',
          ('Pakai 〜とおもいきや saat sesuatu yang kita kira akan terjadi ternyata berbalik di luar dugaan.',
           'Use 〜とおもいきや when what you expected to happen turns out completely the opposite.'),
          ('Pakai とおもいきや sesudah bentuk biasa untuk arti "dikira …, ternyata malah …"',
           'Use とおもいきや after a plain form to mean "just when I thought …, instead …"'),
          ('Dikira …, ternyata', 'Thought …, yet'),
          ['etsuran', 'etsuranshitsu', 'ichiran', 'gekkanshi', 'shoseki', 'zaiseki', 'atena'], [
              ('{etsuranshitsu}は{quiet}だとおもいきや、{person}が{many-a}です', 'Dikira ruang baca sepi, ternyata banyak orang.', 'I expected a quiet reading room, yet it is full.'),
              ('{old}{shoseki}だとおもいきや、{new}{gekkanshi}でした', 'Dikira buku lama, ternyata majalah bulanan baru.', 'I thought it was an old book, yet a new issue.'),
              ('{library}は{開いている:あいている}とおもいきや、{today}は{day-off}でした', 'Dikira perpustakaan buka, ternyata hari ini tutup.', 'I thought the library was open, yet it was closed.'),
              ('{today}は{rain}がやんだとおもいきや、また{wind}がふきました', 'Dikira hujan hari ini reda, malah angin bertiup.', 'Thought the rain stopped, yet the wind blew.'),
              ('{chousa}がおわったとおもいきや、まだ{shiryou}がありました', 'Dikira survei selesai, ternyata masih ada bahan.', 'I thought research was done, yet more remained.'),
          ])
    s.pat('ka-to-ieba', '〜かといえば',
          ('Pakai 〜かといえば untuk menjawab pertanyaan atau anggapan secara tidak mutlak atau membantah halus.',
           'Use 〜かといえば to question an assumption and give a nuanced or contrasting reply.'),
          ('Pakai かといえば sesudah bentuk biasa untuk arti "kalau ditanya apakah …, belum tentu"',
           'Use かといえば after a plain form to mean "if asked whether …, not necessarily"'),
          ('Kalau ditanya apakah', 'If asked whether'),
          ['torikaeru', 'kirikaeru', 'irekae', 'hosoku', 'hoshuu', 'hokyou'], [
              ('{old}{shoseki}の{hoshuu}が{hayai-early}かといえば、そうではありません', 'Kalau ditanya perbaikan buku cepat, tidak juga.', 'If asked if book repair is fast, not really.'),
              ('{this-n}{hosoku}が{juubun}かといえば、まだたりません', 'Kalau ditanya tambahan ini cukup, masih kurang.', 'If asked if this note suffices, not yet.'),
              ('{irekae}が{today}{終わる:おわる}かといえば、{little}{difficult-a}です', 'Kalau ditanya penukaran selesai hari ini, agak sulit.', 'If asked if the swap ends today, it is tough.'),
              ('{new}{gekkanshi}が{expensive}かといえば、それほどではありません', 'Kalau ditanya majalah baru mahal, tidak juga.', 'If asked if the new magazine is pricey, not really.'),
              ('{hokyou}すれば{safe-na}かといえば、まだ{kakunin}がいります', 'Kalau ditanya sudah aman usai dikuatkan, perlu dicek.', 'If reinforced, is it safe? We still must check.'),
          ])
    s.pat('to-ka', '〜とか',
          ('Pakai 〜とか di akhir kalimat untuk menyampaikan kabar yang didengar secara tidak langsung.',
           'Use 〜とか at the end of a sentence to pass along hearsay you heard informally.'),
          ('Pakai とか sesudah bentuk biasa untuk arti "katanya / kabarnya …"',
           'Use とか after a plain form to mean "I heard that …"'),
          ('Katanya / kabarnya', 'I heard that'),
          ['midareru', 'honbun', 'shoko', 'mokuroku', 'shiryoushitsu', 'kashidashi', 'aakaibu'], [
              ('{tomorrow}は{shiryoushitsu}が{day-off}だとか', 'Katanya besok ruang dokumentasi sedang tutup.', 'I heard the reference room is closed tomorrow.'),
              ('{aakaibu}の{mokuroku}がもうすぐ{kansei}するとか', 'Kabarnya katalog arsip digital segera rampung.', 'I heard the archive catalog will finish soon.'),
              ('{this-n}{shoseki}は{kashidashi}できないとか', 'Katanya buku ini tidak bisa dipinjam keluar.', 'I heard this book cannot be checked out.'),
              ('{old}{shoko}の{hoshuu}がもうすぐおわるとか', 'Kabarnya perbaikan ruang arsip tua segera usai.', 'I heard old archive repairs will finish soon.'),
              ('{friend}は{university}の{library}にいるとか', 'Katanya teman saya ada di perpustakaan kampus.', 'I heard my friend is at the campus library.'),
          ])
    return s.build()


def s13(kanji):
    s = _src(13, ('Sastra Kampus & Perjalanan', 'Campus Literature & Travel'), [
        W('noberu', 'のべる', 'mengemukakan', 'to state, express', '述べる'),
        W('kijutsu', 'きじゅつ', 'uraian tertulis', 'written description', '記述'),
        W('chosha', 'ちょしゃ', 'pengarang buku', 'author, writer', '著者'),
        W('chosaku', 'ちょさく', 'karya tulisan', 'literary work', '著作'),
        W('shouronbun', 'しょうろんぶん', 'esai pendek', 'short essay', '小論文'),
        W('tomonau', 'ともなう', 'menyertai, diiringi', 'to accompany', '伴う'),
        W('douhan', 'どうはん', 'pendampingan', 'accompanying', '同伴'),
        W('shitagau', 'したがう', 'mematuhi, mengikuti', 'to obey, follow', '従う'),
        W('juurai', 'じゅうらい', 'cara sebelumnya', 'conventional, former', '従来'),
        W('ichijirushii', 'いちじるしい', 'sangat mencolok', 'remarkable, striking', '著しい'),
        W('keikou', 'けいこう', 'kecenderungan', 'tendency, trend', '傾向'),
        W('katamukeru', 'かたむける', 'memiringkan', 'to tilt, incline', '傾ける'),
        W('yurasu', 'ゆらす', 'menggoyangkan', 'to shake, sway', '揺らす'),
        W('yure', 'ゆれ', 'getaran, guncangan', 'shaking, sway', '揺れ'),
        W('sasoi', 'さそい', 'ajakan, undangan', 'invitation', '誘い'),
        W('kyanpasu', 'キャンパス', 'area kampus', 'campus'),
        W('bungei', 'ぶんげい', 'seni sastra', 'literature, arts', '文芸'),
        W('tabibito', 'たびびと', 'pengelana', 'traveler', '旅人'),
        W('kansoubun', 'かんそうぶん', 'karangan kesan', 'book report', '感想文'),
    ], kanji)
    s.pat('mono-to-omowareru', '〜ものとおもわれる',
          ('Pakai 〜ものとおもわれる untuk menyampaikan dugaan resmi atau perkiraan yang beralasan.',
           'Use 〜ものとおもわれる for a formal or well-grounded assumption: "it is thought that".'),
          ('Pakai ものとおもわれる sesudah bentuk biasa untuk arti "diperkirakan / diduga …"',
           'Use ものとおもわれる after a plain form to mean "it is believed that …"'),
          ('Diperkirakan / diduga', 'It is thought that'),
          ['noberu', 'kijutsu', 'chosha', 'chosaku', 'shouronbun', 'tomonau'], [
              ('{chosha}は{long}{hours-time}をかけたものとおもわれます', 'Pengarang diperkirakan menghabiskan waktu lama.', 'The author is thought to have spent long hours.'),
              ('{this-n}{kijutsu}には{fukai}{meaning-n}があるものとおもわれます', 'Uraian ini diduga menyimpan makna yang dalam.', 'This passage is thought to hold deep meaning.'),
              ('{shouronbun}を{書く:かく}{student}が{増える:ふえる}ものとおもわれます', 'Mahasiswa yang menulis esai diperkirakan bertambah.', 'More students are expected to write essays.'),
              ('{this-n}{chosaku}は{many}の{person}によまれるものとおもわれます', 'Karya ini diperkirakan dibaca banyak orang.', 'This work is thought to be read by many people.'),
              ('{keikaku}は{junchou}にすすむものとおもわれます', 'Rencana ini diperkirakan berjalan dengan lancar.', 'The plan is expected to progress smoothly.'),
          ])
    s.pat('dewa-aru-mai-ka', '〜ではあるまいか',
          ('Pakai 〜ではあるまいか untuk mengajukan dugaan atau pendapat secara halus dan bergaya tulis.',
           'Use 〜ではあるまいか to offer a thoughtful, slightly formal guess: "might it not be …?"'),
          ('Pakai ではあるまいか sesudah kata benda untuk arti "bukankah mungkin …"',
           'Use ではあるまいか after a noun to mean "might it not be …?"'),
          ('Bukankah mungkin …', 'Might it not be'),
          ['douhan', 'shitagau', 'juurai', 'ichijirushii', 'keikou', 'katamukeru', 'yurasu'], [
              ('{this-n}{keikou}は{juuyou}ではあるまいか', 'Bukankah kecenderungan ini sangat penting?', 'Might this trend not be very important?'),
              ('{chosha}の{opinion-n}は{tokubetsu}ではあるまいか', 'Bukankah pendapat pengarang ini istimewa?', 'Might the author\'s opinion not be special?'),
              ('{juurai}の{houhou}には{mondai}があるのではあるまいか', 'Bukankah cara lama menyimpan suatu masalah?', 'Might the former method not have a problem?'),
              ('{that-n}{henka}は{ichijirushii}のではあるまいか', 'Bukankah perubahan itu sungguh mencolok?', 'Might that change not be truly remarkable?'),
              ('{minna}が{kisoku}に{shitagau}のではあるまいか', 'Bukankah semua orang akan mematuhi aturan?', 'Might everyone not follow the rules?'),
          ])
    s.pat('you-dewa', '〜ようでは',
          ('Pakai 〜ようでは untuk memperingatkan akibat buruk jika keadaan atau sikap sekarang dibiarkan terus.',
           'Use 〜ようでは to warn of a bad outcome if the current state or attitude continues.'),
          ('Pakai ようでは sesudah bentuk biasa untuk arti "kalau terus-terusan begitu, …"',
           'Use ようでは after a plain form to mean "if things keep going like …"'),
          ('Kalau begini terus', 'If it stays like this'),
          ['yure', 'sasoi', 'kyanpasu', 'bungei', 'tabibito', 'kansoubun'], [
              ('{bungei}の{book}をよまないようでは、{kansoubun}はかけません', 'Kalau tak baca buku sastra, tak bisa tulis ulasan.', 'If you skip reading, you cannot write a report.'),
              ('{sasoi}をいつも{断る:ことわる}ようでは、{friend}がへります', 'Kalau selalu menolak ajakan, teman akan berkurang.', 'If you always decline invites, friends dwindle.'),
              ('{kisoku}にしたがわないようでは、{shakai}でこまります', 'Kalau tak patuh aturan, nanti repot di masyarakat.', 'If you ignore rules, society will be tough.'),
              ('{kyanpasu}でねてばかりいるようでは、{exam-n}にうかりません', 'Kalau terus tidur di kampus, sulit lulus ujian.', 'If you keep sleeping on campus, you will fail.'),
              ('{little}の{yure}でおどろくようでは、{boat}の{travel}はむりです', 'Kalau kaget oleh guncangan kecil, sulit naik kapal.', 'If tiny sways scare you, boat travel is tough.'),
          ])
    return s.build()


def s14(kanji):
    s = _src(14, ('Kesehatan & Tubuh Manusia', 'Health & Human Body'), [
        W('ichou', 'いちょう', 'lambung dan usus', 'stomach and bowels', '胃腸'),
        W('shouchou', 'しょうちょう', 'usus halus', 'small intestine', '小腸'),
        W('daichou', 'だいちょう', 'usus besar', 'large intestine', '大腸'),
        W('haikatsuryou', 'はいかつりょう', 'kapasitas paru-paru', 'lung capacity', '肺活量'),
        W('ryouhai', 'りょうはい', 'kedua paru-paru', 'both lungs', '両肺'),
        W('kanjin', 'かんじん', 'paling pokok', 'essential, vital', '肝心'),
        W('nou', 'のう', 'otak', 'brain', '脳'),
        W('tekubi', 'てくび', 'pergelangan tangan', 'wrist', '手首'),
        W('hiza', 'ひざ', 'lutut', 'knee', '膝'),
        W('ashikubi', 'あしくび', 'pergelangan kaki', 'ankle', '足首'),
        W('ude', 'うで', 'lengan', 'arm', '腕'),
        W('mune', 'むね', 'dada', 'chest', '胸'),
        W('kyoubu', 'きょうぶ', 'area dada', 'chest area', '胸部'),
        W('kokyuu', 'こきゅう', 'pernapasan', 'breathing', '呼吸'),
        W('shinkokyuu', 'しんこきゅう', 'tarikan napas dalam', 'deep breath', '深呼吸'),
        W('myakuhaku', 'みゃくはく', 'denyut nadi', 'pulse', '脈拍'),
        W('shinkei', 'しんけい', 'sistem saraf', 'nerve', '神経'),
        W('kansetsu', 'かんせつ', 'persendian', 'joint', '関節'),
        W('shouka', 'しょうか', 'proses pencernaan', 'digestion', '消化'),
    ], kanji)
    s.pat('nai-koto-mo-nai', 'Vないこともない',
          ('Pakai Vないこともない untuk menyetujui secara tidak langsung: "bukan tidak mungkin / bisa saja".',
           'Use Vないこともない for a guarded yes: "it is not impossible / I might do it".'),
          ('Pakai ないこともない sesudah pangkal ない untuk arti "bukannya tidak …"',
           'Use ないこともない after the negative stem to mean "not impossible to …"'),
          ('Bukannya tidak bisa', 'Not impossible to'),
          ['ichou', 'shouchou', 'daichou', 'haikatsuryou', 'ryouhai', 'kanjin'], [
              ('{ichou}がよわくても、{little}なら{食べない:たべない}こともありません', 'Walau lambung lemah, makan sedikit masih bisa.', 'Even with a weak stomach, I can eat a bit.'),
              ('{every-day}{undou}すれば、{haikatsuryou}もふえないこともありません', 'Jika olahraga tiap hari, kapasitas paru bisa naik.', 'With daily exercise, lung capacity may grow.'),
              ('{kanjin}な{book}なら、{today}のうちによまないこともありません', 'Kalau buku penting, bisa saja saya baca hari ini.', 'If the book is vital, I might read it today.'),
              ('{medicine}をのめば、{tomorrow}は{company}へいかないこともありません', 'Jika minum obat, besok bisa saja masuk kantor.', 'With medicine, I might go to work tomorrow.'),
              ('{hours-time}があれば、{friend}をてつだわないこともありません', 'Kalau ada waktu, bisa saja saya membantu teman.', 'If I have time, I might help my friend.'),
          ])
    s.pat('beki-dewa-nai', 'V(kamus)べきではない',
          ('Pakai V(kamus)べきではない untuk memberi larangan halus atau nasihat: "sebaiknya tidak".',
           'Use plain V + べきではない to give firm advice against an action: "should not".'),
          ('Pakai べきではない sesudah kata kerja kamus untuk arti "sebaiknya tidak …"',
           'Use べきではない after a dictionary verb to mean "should not …"'),
          ('Sebaiknya tidak …', 'Should not'),
          ['nou', 'tekubi', 'hiza', 'ashikubi', 'ude', 'mune'], [
              ('{hiza}が{painful}ときは、{outside}を{run-v}べきではありません', 'Saat lutut sakit, sebaiknya tidak lari di luar.', 'When your knee hurts, do not run outside.'),
              ('{ude}や{tekubi}が{painful}ときは、{heavy-a}{luggage}を{hold-v}べきではありません', 'Kalau lengan atau tangan sakit, jangan angkat barang berat.', 'With a sore arm or wrist, avoid heavy bags.'),
              ('{mune}が{painful}ときは、{undou}をするべきではありません', 'Saat dada terasa nyeri, sebaiknya tak olahraga.', 'When your chest hurts, you should not exercise.'),
              ('{ichou}のため、{night}おそくに{many}{eat}べきではありません', 'Demi lambung, jangan makan banyak larut malam.', 'For your stomach, do not eat a lot late at night.'),
              ('{ashikubi}をいためたときは、{long}{road}を{walk-v}べきではありません', 'Saat pergelangan kaki cedera, jangan jalan jauh.', 'With a sore ankle, avoid walking long roads.'),
          ])
    s.pat('hodo-da', '〜ほどだ',
          ('Pakai 〜ほどだ untuk menggambarkan tingkat perasaan atau keadaan lewat perbandingan yang kuat.',
           'Use 〜ほどだ to express the extreme degree of a state or feeling: "to the point that".'),
          ('Pakai ほどだ sesudah bentuk biasa untuk arti "sampai-sampai / sedemikian …"',
           'Use ほどだ after a plain form to mean "to the extent that …"'),
          ('Sampai-sampai …', 'To the extent that'),
          ['kyoubu', 'kokyuu', 'shinkokyuu', 'myakuhaku', 'shinkei', 'kansetsu', 'shouka'], [
              ('{myakuhaku}がはやくて、{self-by}でも{odoroku}ほどです', 'Denyut nadi sangat cepat sampai saya terkejut.', 'My pulse is so fast that even I am surprised.'),
              ('{kansetsu}が{痛くて:いたくて}、{outside}をあるけないほどです', 'Persendian sakit sampai tak kuat jalan di luar.', 'My joints hurt so much I cannot walk outside.'),
              ('{today}はつかれて、{ude}があがらないほどです', 'Hari ini sangat lelah sampai lengan tak terangkat.', 'Today I am so tired my arm will not lift.'),
              ('{shinkei}をつかって、{head}が{painful}ほどです', 'Terlalu tegang sampai kepala terasa berdenyut.', 'I am so tense that my head actually hurts.'),
              ('{mune}がいっぱいで、{word-n}がでないほどです', 'Dada terasa penuh sampai kata-kata tak terucap.', 'My chest is so full that words will not come out.'),
          ])
    return s.build()


def s15(kanji):
    s = _src(15, ('Klinik, Kerja & Ekonomi Lokal', 'Clinics, Work & Local Economy'), [
        W('shinryou', 'しんりょう', 'layanan pemeriksaan medis', 'medical care', '診療'),
        W('shinryoujo', 'しんりょうじょ', 'klinik kesehatan', 'clinic', '診療所'),
        W('shoshin', 'しょしん', 'pemeriksaan perdana', 'initial checkup', '初診'),
        W('iryouhi', 'いりょうひ', 'biaya pengobatan', 'medical expenses', '医療費'),
        W('kango', 'かんご', 'perawatan pasien', 'nursing', '看護'),
        W('yakuzaishi', 'やくざいし', 'apoteker', 'pharmacist', '薬剤師'),
        W('yakuzai', 'やくざい', 'ramuan obat', 'pharmaceutical drug', '薬剤'),
        W('shohou', 'しょほう', 'peresepan obat', 'prescription', '処方'),
        W('kachou', 'かちょう', 'kepala seksi', 'section chief', '課長'),
        W('nikka', 'にっか', 'rutinitas harian', 'daily routine', '日課'),
        W('chingin', 'ちんぎん', 'upah pekerja', 'wages', '賃金'),
        W('unchin', 'うんちん', 'ongkos angkutan', 'transit fare', '運賃'),
        W('kasegu', 'かせぐ', 'mencari nafkah', 'to earn money', '稼ぐ'),
        W('kasegi', 'かせぎ', 'hasil penghasilan', 'earnings', '稼ぎ'),
        W('saimu', 'さいむ', 'kewajiban utang', 'debt, obligation', '債務'),
        W('fusai', 'ふさい', 'tanggungan utang', 'liabilities, debt', '負債'),
        W('roudou', 'ろうどう', 'kerja, perburuhan', 'labor, work', '労働'),
        W('fukeiki', 'ふけいき', 'kelesuan ekonomi', 'recession', '不景気'),
        W('shotoku', 'しょとく', 'jumlah pendapatan', 'income', '所得'),
    ], kanji)
    s.pat('to-natte-wa', 'Nとなっては',
          ('Pakai Nとなっては saat keadaan sudah terlanjur berubah menjadi N sehingga sulit diubah lagi.',
           'Use Nとなっては when the situation has reached stage N and can no longer be undone.'),
          ('Pakai となっては sesudah kata benda untuk arti "kalau sudah menjadi …, sekarang …"',
           'Use となっては after a noun to mean "now that it has become …"'),
          ('Kalau sudah menjadi …', 'Now that it is'),
          ['shinryou', 'shinryoujo', 'shoshin', 'iryouhi', 'kango', 'yakuzaishi'], [
              ('{now-t}となっては、{shinryoujo}へ{行く:いく}しかありません', 'Kalau sudah begini, hanya bisa pergi ke klinik.', 'Now, there is no choice but to visit the clinic.'),
              ('{this-n}{joutai}となっては、{kango}が{hitsuyou}です', 'Dengan kondisi ini, perawatan pasien diperlukan.', 'In this condition, nursing care is required.'),
              ('{that-n}{joukyou}となっては、{shinryou}を{受ける:うける}ほかありません', 'Dalam situasi itu, tak ada jalan selain diperiksa.', 'In that situation, we must get a medical exam.'),
              ('{illness}となっては、{company}をやすむしかありません', 'Kalau sudah sakit, hanya bisa izin dari kantor.', 'Now that I am ill, I must take leave from work.'),
              ('{winter}となっては、{morning-t}はすっかり{cold-weather}です', 'Begitu masuk musim dingin, pagi terasa dingin.', 'Now that it is winter, mornings are quite cold.'),
          ])
    s.pat('te-made', 'Vてまで',
          ('Pakai Vてまで untuk mengkritik atau heran terhadap tindakan ekstrem demi mencapai suatu tujuan.',
           'Use Vてまで to express surprise or doubt at going to extremes just to achieve something.'),
          ('Pakai てまで sesudah bentuk て untuk arti "sampai rela … demi …"',
           'Use てまで after the て-form to mean "even going so far as to …"'),
          ('Sampai rela …', 'Even going so far as'),
          ['yakuzai', 'shohou', 'kachou', 'nikka', 'chingin', 'unchin', 'kasegu'], [
              ('{body}をこわしてまで、{money}を{kasegu}{hitsuyou}はありません', 'Tak perlu sampai rusak badan demi mencari uang.', 'No need to ruin your health just to earn money.'),
              ('{day-off}をなくしてまで、{company}で{work-v}べきではありません', 'Jangan sampai hapus libur demi bekerja di kantor.', 'Do not give up days off just to work there.'),
              ('{expensive}{unchin}をはらってまで、{far-a}{shop}へいきません', 'Saya takkan bayar ongkos mahal demi toko jauh.', 'I will not pay high fare just for a far shop.'),
              ('{hours-time}をけずってまで、{chingin}をふやしたくありません', 'Saya tak mau potong waktu demi naikkan upah.', 'I would not cut my time just to raise wages.'),
              ('{kachou}にうそをついてまで、{seikou}したくありません', 'Saya tak mau bohong pada kepala seksi demi sukses.', 'I would not lie to my chief just to succeed.'),
          ])
    s.pat('ikan-de', 'Nいかんで',
          ('Pakai Nいかんで untuk menyatakan suatu hasil sepenuhnya bergantung pada kondisi atau keputusan N.',
           'Use Nいかんで to state formally that an outcome depends entirely on N.'),
          ('Pakai いかんで sesudah kata benda untuk arti "tergantung pada …"',
           'Use いかんで after a noun to mean "depending on …"'),
          ('Tergantung pada …', 'Depending on'),
          ['kasegi', 'saimu', 'fusai', 'roudou', 'fukeiki', 'shotoku'], [
              ('{every-day}の{doryoku}いかんで、{kasegi}は{変わります:かわります}', 'Tergantung usaha tiap hari, penghasilan berubah.', 'Depending on daily effort, earnings will change.'),
              ('{fukeiki}の{joukyou}いかんで、{chingin}がきまります', 'Tergantung situasi ekonomi, upah akan ditentukan.', 'Depending on the economy, wages are decided.'),
              ('{shohou}いかんで、{chiryou}の{kekka}が{変わります:かわります}', 'Tergantung resep obat, hasil pengobatan berubah.', 'Depending on the prescription, results vary.'),
              ('{keikaku}いかんで、{fusai}をへらすことができます', 'Tergantung rencana, tanggungan utang bisa turun.', 'Depending on the plan, debt can be reduced.'),
              ('{roudou}の{hours-time}いかんで、{shotoku}がふえます', 'Tergantung jam kerja, pendapatan bisa bertambah.', 'Depending on work hours, income will increase.'),
          ])
    return s.build()


def s16(kanji):
    s = _src(16, ('Tanabata & Puncak N2 Sendai', 'Tanabata & N2 Sendai Finale'), [
        W('tanabata', 'たなばた', 'festival Tanabata', 'Tanabata festival', '七夕'),
        W('tanzaku', 'たんざく', 'kertas harapan tanzaku', 'wish strip'),
        W('fukinagashi', 'ふきながし', 'pita hias angin', 'streamer', '吹き流し'),
        W('amanogawa', 'あまのがわ', 'galaksi Bima Sakti', 'Milky Way', '天の川'),
        W('kichou', 'きちょう', 'sangat berharga', 'precious, valuable', '貴重'),
        W('kichouhin', 'きちょうひん', 'barang berharga', 'valuables', '貴重品'),
        W('yuushuu', 'ゆうしゅう', 'unggul cemerlang', 'excellent, outstanding', '優秀'),
        W('hanei', 'はんえい', 'kemakmuran', 'prosperity', '繁栄'),
        W('hanjou', 'はんじょう', 'ramai laris', 'thriving business', '繁盛'),
        W('sakan', 'さかん', 'meriah berkembang', 'thriving, lively', '盛ん'),
        W('moriagaru', 'もりあがる', 'memuncak meriah', 'to get lively', '盛り上がる'),
        W('gishiki', 'ぎしき', 'upacara adat', 'ceremony, ritual', '儀式'),
        W('nafuda', 'なふだ', 'papan nama dada', 'name tag', '名札'),
        W('denpyou', 'でんぴょう', 'nota transaksi', 'slip, voucher', '伝票'),
        W('sasa', 'ささ', 'daun bambu sasa', 'bamboo grass'),
        W('negaigoto', 'ねがいごと', 'permohonan harapan', 'wish', '願い事'),
        W('kizuna', 'きずな', 'ikatan persahabatan', 'close bond'),
        W('tasseikan', 'たっせいかん', 'rasa pencapaian', 'sense of achievement', '達成感'),
        W('shimekukuri', 'しめくくり', 'penutupan acara', 'wrap-up, conclusion', '締めくくり'),
    ], kanji)
    s.pat('ni-kaete', 'Nにかえて',
          ('Pakai Nにかえて untuk menyatakan sesuatu dipakai sebagai pengganti N atau ditukar dengan N.',
           'Use Nにかえて to show something is used in place of N or given in exchange for N.'),
          ('Pakai にかえて sesudah kata benda untuk arti "sebagai pengganti …"',
           'Use にかえて after a noun to mean "in place of / instead of …"'),
          ('Sebagai pengganti', 'In place of'),
          ['tanabata', 'tanzaku', 'fukinagashi', 'amanogawa', 'kichou', 'kichouhin'], [
              ('{letter}にかえて、{tanzaku}に{negai}を{書きます:かきます}', 'Sebagai ganti surat, saya tulis harapan di tanzaku.', 'In place of a letter, I write on a wish strip.'),
              ('{present}にかえて、{kichou}な{photo}を{送ります:おくります}', 'Sebagai ganti hadiah, saya kirim foto berharga.', 'In place of a gift, I send a precious photo.'),
              ('{word-n}にかえて、{pretty}な{flower}をわたします', 'Sebagai ganti kata-kata, saya serahkan bunga.', 'Instead of words, I hand over pretty flowers.'),
              ('{phone-n}にかえて、{email}で{contact-n}します', 'Sebagai ganti telepon, saya hubungi lewat surel.', 'Instead of calling, I reach out by email.'),
              ('{cash-n}にかえて、{card-n}で{ryoukin}をはらいます', 'Sebagai ganti tunai, saya bayar dengan kartu.', 'Instead of cash, I pay the fee by card.'),
          ])
    s.pat('no-kagiri', 'Nのかぎり',
          ('Pakai Nのかぎり untuk mengungkapkan batas maksimal tenaga, suara, atau perasaan yang amat dalam.',
           'Use Nのかぎり to express the utmost limit of strength, voice, or deep emotion.'),
          ('Pakai のかぎり sesudah kata benda untuk arti "sepenuh / sekuat …"',
           'Use のかぎり after a noun to mean "with all one\'s / utmost …"'),
          ('Sepenuh / sekuat', 'To the utmost'),
          ['yuushuu', 'hanei', 'hanjou', 'sakan', 'moriagaru', 'gishiki'], [
              ('{chikara}のかぎり、{tanabata}を{ouen}します', 'Dengan segenap tenaga, saya dukung Tanabata.', 'With all my strength, I cheer on Tanabata.'),
              ('{koe}のかぎり、{minna}の{name}をよびます', 'Dengan sekuat suara, saya panggil nama semua.', 'At the top of my voice, I call everyone.'),
              ('{minna}の{kyouryoku}は{kansha}のかぎりです', 'Kerja sama semua orang amat saya syukuri.', 'I am deeply grateful for everyone helping.'),
              ('{koe}のかぎり、{fun-a}{song}をうたいます', 'Dengan sekuat suara, saya nyanyikan lagu ceria.', 'With all my voice, I sing a cheerful song.'),
              ('{gishiki}が{seikou}して、{kansha}のかぎりです', 'Upacara berjalan sukses, sungguh saya syukuri.', 'The ceremony succeeded; I am truly grateful.'),
          ])
    s.pat('sore-ni-shitemo', 'それにしても',
          ('Pakai それにしても di awal kalimat untuk mengakui hal sebelumnya lalu menambahkan kesan lain.',
           'Use それにしても at the start of a sentence to concede a point before adding a remark: "even so".'),
          ('Pakai それにしても di awal kalimat untuk arti "meski begitu / tetap saja …"',
           'Use それにしても to start a sentence meaning "even so / still …"'),
          ('Meski begitu …', 'Even so / still'),
          ['nafuda', 'denpyou', 'sasa', 'negaigoto', 'kizuna', 'tasseikan', 'shimekukuri'], [
              ('それにしても、{this-year}の{tanabata}は{lively}ですね', 'Meski begitu, festival tahun ini sangat meriah.', 'Even so, the festival is so lively this year.'),
              ('それにしても、{amanogawa}は{really}に{pretty}です', 'Meski begitu, langit Bima Sakti sungguh indah.', 'Still, the Milky Way is truly gorgeous.'),
              ('それにしても、{today}の{night}は{cool}ですね', 'Meski begitu, malam hari ini terasa sejuk ya.', 'Even so, tonight feels quite cool, right?'),
              ('それにしても、{minna}の{kizuna}は{strong-a}ですね', 'Meski begitu, ikatan persahabatan kita kuat ya.', 'Even so, our shared bond is truly strong.'),
              ('それにしても、{tasseikan}で{mune}がいっぱいです', 'Meski begitu, dada terasa penuh rasa pencapaian.', 'Still, my chest is full of pride and joy.'),
          ])
    return s.build()
