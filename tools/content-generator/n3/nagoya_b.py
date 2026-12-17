"""Nagoya (N3) Paw sumber 9–16: pabrik mobil, kereta masa depan, akuarium, Dragons, Inuyama, keluarga, pamitan."""
from n4.common import form as F, n4_word as W
from n3.nagoya_a import _src


def s9(kanji):
    s = _src(9, ('Pabrik mobil', 'The car factory'), [
        W('koujou', 'こうじょう', 'pabrik', 'factory', '工場'),
        W('yushutsu', 'ゆしゅつ', 'ekspor', 'export', '輸出'),
        W('keizai', 'けいざい', 'ekonomi', 'economy', '経済'),
        W('kagaku', 'かがく', 'sains', 'science', '科学'),
        F('susunde-iru', 'すすんでいる', 'maju', 'advanced', '進んでいる'),
        W('kougai', 'こうがい', 'polusi', 'pollution', '公害'),
        W('mensetsu', 'めんせつ', 'wawancara kerja', 'job interview', '面接'),
        W('onsha', 'おんしゃ', 'perusahaan Anda', 'your company', '御社'),
        F('shirabemashita', 'しらべました', 'mencari tahu', 'looked up', '調べました'),
        W('jimusho', 'じむしょ', 'kantor', 'office', '事務所'),
        W('nouryoku', 'のうりょく', 'kemampuan', 'ability', '能力'),
        W('youbou', 'ようぼう', 'permintaan', 'request', '要望'),
        W('fan', 'ファン', 'penggemar', 'fan'),
        W('kitai', 'きたい', 'harapan', 'expectation', '期待'),
        F('kawarimashita', 'かわりました', 'berubah (lampau)', 'changed', '変わりました'),
        W('fuyasu', 'ふやす', 'menambah, memperbanyak', 'to increase (something)', '増やす'),
        W('herasu', 'へらす', 'mengurangi', 'to reduce, decrease', '減らす'),
        W('kensaku', 'けんさく', 'pencarian digital', 'search (online)', '検索'),
        W('tateru', 'たてる', 'membangun, mendirikan', 'to build, set up', '建てる'),
        W('matomeru', 'まとめる', 'merangkum, mengumpulkan', 'to summarize, gather'),
        W('hirogeru', 'ひろげる', 'memperluas, membentangkan', 'to spread, expand', '広げる'),
        W('migaku', 'みがく', 'menggosok, mengasah', 'to polish, brush', '磨く'),
        W('nobasu', 'のばす', 'memperpanjang, mengembangkan', 'to stretch, extend', '伸ばす'),
        W('susumeru', 'すすめる', 'memajukan, melanjutkan', 'to advance, proceed with', '進める'),
    ], kanji)
    s.pat('ni-oite', 'Nにおいて',
          ('Pakai Nにおいて untuk tempat, waktu, atau bidang dalam kalimat resmi.', 'Use Nにおいて for a place, time, or field in formal sentences.'),
          ('Pakai において sesudah kata benda untuk arti "di / dalam …" (resmi)', 'Use において after a noun to mean "in …" (formal)'),
          ('Dalam bidang', 'In the field of'),
          ['koujou', 'yushutsu', 'keizai', 'kagaku', 'susunde-iru', 'kougai', 'fuyasu', 'herasu'], [
              ('{aichiken}は{car}の{yushutsu}において{most}です', 'Aichi nomor satu dalam ekspor mobil.', 'Aichi is number one in car exports.'),
              ('{nagoya}は{keizai}において{taisetsu}な{town}です', 'Dalam ekonomi, Nagoya kota yang penting.', 'In economic terms, Nagoya is an important city.'),
              ('{kagaku}において、{this-n}{company}は{susunde-iru}', 'Dalam sains, perusahaan ini maju.', 'In science, this company is advanced.'),
              ('{koujou}において、{kougai}は{ookina}{mondai}です', 'Di pabrik, polusi itu masalah besar.', 'At factories, pollution is a big problem.'),
          ])
    s.pat('ni-atatte', 'Nにあたって',
          ('Pakai Nにあたって untuk persiapan saat memulai sesuatu yang penting.', 'Use Nにあたって for preparing when starting something important.'),
          ('Pakai にあたって sesudah kata benda atau kata kerja kamus untuk arti "dalam rangka / menjelang …"', 'Use にあたって after a noun or dictionary verb to mean "on the occasion of …"'),
          ('Menjelang', 'On the occasion of'),
          ['mensetsu', 'onsha', 'shirabemashita', 'jimusho', 'kensaku', 'tateru', 'matomeru', 'hirogeru'], [
              ('{mensetsu}にあたって、{onsha}について{shirabemashita}', 'Menjelang wawancara, saya mencari tahu tentang perusahaan Anda.', 'Before the interview, I researched your company.'),
              ('{new}{jimusho}をひらくにあたって、{minna}に{aisatsu}しました', 'Dalam rangka membuka kantor baru, saya menyapa semua orang.', 'When opening the new office, I greeted everyone.',
               ['{new}{jimusho}を開くにあたって、{minna}に{aisatsu}しました']),
              ('{koujou}で{work-v}にあたって、{rule-n}を{shirabemashita}', 'Menjelang kerja di pabrik, saya mencari tahu aturannya.', 'Before working at the factory, I looked up the rules.'),
              ('{yushutsu}にあたって、{country}の{rule-n}を{shirabemashita}', 'Menjelang ekspor, saya mencari tahu aturan negaranya.', "Before exporting, I looked up the country's rules."),
          ])
    s.pat('ni-kotaete', 'Nにこたえて',
          ('Pakai Nにこたえて untuk tindakan yang memenuhi harapan atau permintaan.', 'Use Nにこたえて for an action that answers a hope or request.'),
          ('Pakai にこたえて sesudah kata benda untuk arti "memenuhi / menanggapi …"', 'Use にこたえて after a noun to mean "in response to …"'),
          ('Memenuhi', 'In response to'),
          ['nouryoku', 'youbou', 'fan', 'kitai', 'kawarimashita', 'migaku', 'nobasu', 'susumeru'], [
              ('{customer}の{youbou}にこたえて、{new}{car}を{make-mashita}', 'Memenuhi permintaan pelanggan, kami membuat mobil baru.', 'In response to customer requests, we made a new car.'),
              ('{minna}の{koe}にこたえて、{shokudou}の{menyuu}が{kawarimashita}', 'Menanggapi suara semua orang, menu kantin berubah.', "In response to everyone's voices, the cafeteria menu changed."),
              ('{fan}の{koe}にこたえて、{kare}は{seiippai}{effort-masu}', 'Menanggapi suara penggemar, dia berusaha sekuat tenaga.', "In response to the fans' voices, he gives it his all."),
              ('{company}の{kitai}にこたえて、{self}の{nouryoku}を{use-masu}', 'Memenuhi harapan perusahaan, saya pakai kemampuan saya.', "To answer the company's hopes, I'll use my abilities."),
          ])
    return s.build()


def s10(kanji):
    s = _src(10, ('Kerja di pabrik', 'Factory work'), [
        W('sekinin', 'せきにん', 'tanggung jawab', 'responsibility', '責任'),
        F('omoikonde-imashita', 'おもいこんでいました', 'yakin keliru', 'was convinced', '思い込んでいました', '思いこんでいました'),
        F('kakikomimasu', 'かきこみます', 'mengisi (tulisan)', 'fill in', '書き込みます', '書きこみます'),
        F('tobikomimashita', 'とびこみました', 'melompat masuk', 'jumped in', '飛び込みました', '飛びこみました'),
        W('doryoku', 'どりょく', 'usaha keras', 'effort', '努力'),
        W('kesseki', 'けっせき', 'absen', 'absence', '欠席'),
        F('isogashikute', 'いそがしくて', 'sibuk (dan)', 'busy, so', '忙しくて'),
        W('handan', 'はんだん', 'penilaian', 'judgment', '判断'),
        W('gen-in', 'げんいん', 'penyebab', 'cause', '原因'),
        W('taisho', 'たいしょ', 'penanganan', 'dealing with', '対処'),
        F('okoshi', 'おこし', 'menimbulkan', 'cause (stem)', '起こし'),
        F('nari', 'なり', 'menjadi', 'become (stem)'),
        F('itakute', 'いたくて', 'sakit (dan)', 'hurts, so', '痛くて'),
        W('nyuuryoku', 'にゅうりょく', 'memasukkan data, input', 'input, entry', '入力'),
        W('gamen', 'がめん', 'layar perangkat', 'screen', '画面'),
        W('kumitateru', 'くみたてる', 'merakit, menyusun', 'to assemble', '組み立てる'),
        W('settei', 'せってい', 'pengaturan, setelan', 'setting, configuration', '設定'),
        W('naosu', 'なおす', 'memperbaiki', 'to fix, correct', '直す'),
        W('mochiageru', 'もちあげる', 'mengangkat ke atas', 'to lift up', '持ち上げる'),
        W('orosu', 'おろす', 'menurunkan', 'to lower, unload', '下ろす'),
        W('sousa', 'そうさ', 'pengoperasian', 'operation, control', '操作'),
        W('kowareru', 'こわれる', 'rusak, pecah', 'to break (itself)', '壊れる'),
        W('moeru', 'もえる', 'terbakar, menyala', 'to burn', '燃える'),
    ], kanji)
    s.pat('komu', 'V(ます)こむ',
          ('Pakai Vこむ untuk gerak masuk ke dalam, atau melakukan sesuatu sampai dalam.', 'Use Vこむ for moving into something, or doing something deeply.'),
          ('Pakai こむ sesudah bentuk ます tanpa ます untuk arti "masuk / sepenuhnya …"', 'Use こむ after the ます stem to mean "into / fully …"'),
          ('Masuk ke dalam', 'Into'),
          ['sekinin', 'omoikonde-imashita', 'kakikomimasu', 'tobikomimashita', 'nyuuryoku', 'gamen', 'kumitateru', 'settei'], [
              ('{kare}は{sekinin}が{self}にあると{omoikonde-imashita}', 'Dia yakin keliru bahwa tanggung jawabnya ada padaku.', 'He was convinced the responsibility was mine.'),
              ('{name}と{juusho}を{kakikomimasu}', 'Saya mengisi nama dan alamat.', 'I fill in my name and address.'),
              ('{pool}に{tobikomimashita}', 'Saya melompat masuk ke kolam renang.', 'I jumped into the pool.'),
              ('{koujou}の{rule-n}を{notebook}に{kakikomimasu}', 'Saya menulis aturan pabrik ke buku catatan.', 'I write the factory rules into my notebook.'),
          ])
    s.pat('dokoro-dewa-nai', '〜どころではない',
          ('Pakai 〜どころではない kalau keadaannya tidak memungkinkan untuk hal itu.', "Use 〜どころではない when the situation leaves no room for that."),
          ('Pakai どころではない sesudah kata benda atau kata kerja kamus untuk arti "bukan saatnya …"', 'Use どころではない after a noun or dictionary verb to mean "no time for …"'),
          ('Bukan saatnya', 'No time for'),
          ['doryoku', 'kesseki', 'isogashikute', 'itakute', 'naosu', 'mochiageru', 'orosu'], [
              ('{isogashikute}、{travel}どころではありません', 'Saking sibuknya, bukan saatnya liburan.', "I'm so busy, travel is out of the question."),
              ('{test-n}の{front}で、{play-v}どころではありません', 'Mau ujian, bukan saatnya main.', "The test is coming, no time for fun."),
              ('{money}が{nai-v}ので、{shopping}どころではありません', 'Tidak punya uang, bukan saatnya belanja.', 'I have no money, shopping is out of the question.'),
              ('{stomach}が{itakute}、{meal}どころではありません', 'Perutku sakit, bukan saatnya makan.', "My stomach hurts, I can't even think of eating."),
          ])
    s.pat('kanenai', 'V(ます)かねない',
          ('Pakai Vかねない untuk kemungkinan buruk: "bisa-bisa …".', 'Use Vかねない for a bad possibility: "could end up …".'),
          ('Pakai かねない sesudah bentuk ます tanpa ます untuk arti "bisa-bisa …"', 'Use かねない after the ます stem to mean "could well …"'),
          ('Bisa-bisa', 'Could well'),
          ['handan', 'gen-in', 'taisho', 'okoshi', 'nari', 'sousa', 'kowareru', 'moeru'], [
              ('{tekitou}な{handan}は{jiko}を{okoshi}かねません', 'Penilaian asal-asalan bisa-bisa menimbulkan kecelakaan.', 'Careless judgment could well cause an accident.'),
              ('{taisho}が{slow-a}と、{ookina}{mondai}に{nari}かねません', 'Kalau penanganannya lambat, bisa-bisa jadi masalah besar.', 'If you deal with it late, it could become a big problem.'),
              ('{gen-in}が{wakaranai}と、{same}{jiko}を{okoshi}かねません', 'Kalau penyebab tak jelas, kecelakaan bisa terulang.', "If we don't know the cause, the same accident could happen."),
              ('{neboushite}{chikoku}すると、{kubi}に{nari}かねません', 'Kalau kesiangan lalu terlambat, bisa-bisa dipecat.', 'Oversleeping and being late could get you fired.'),
          ])
    return s.build()


def s11(kanji):
    s = _src(11, ('Kereta masa depan', 'Trains of the future'), [
        W('rinia', 'リニア', 'kereta maglev', 'maglev train'),
        W('mirai', 'みらい', 'masa depan', 'future', '未来'),
        F('susumi', 'すすみ', 'maju', 'advance (stem)', '進み'),
        F('kawari', 'かわり', 'berubah', 'change (stem)', '変わり'),
        W('giron', 'ぎろん', 'diskusi', 'discussion', '議論'),
        W('tetsudoukan', 'てつどうかん', 'museum kereta', 'railway museum', '鉄道館'),
        F('toorenai', 'とおれない', 'tidak bisa lewat', "can't pass", '通れない'),
        W('kankei', 'かんけい', 'hubungan', 'relation', '関係'),
        W('kodomoryoukin', 'こどもりょうきん', 'tarif anak', 'child fare', '子供料金'),
        W('naiyou', 'ないよう', 'isi', 'content', '内容'),
        W('kyoutsuu', 'きょうつう', 'kesamaan', 'in common', '共通'),
        W('byoudou', 'びょうどう', 'setara', 'equal', '平等'),
        W('tsunagu', 'つなぐ', 'menghubungkan, menyambung', 'to connect', '繋ぐ'),
        W('chijimeru', 'ちぢめる', 'memperpendek, mengecilkan', 'to shorten, shrink', '縮める'),
        W('tsuushin', 'つうしん', 'komunikasi, telekomunikasi', 'communication', '通信'),
        W('tadashi', 'ただし', 'namun dengan catatan', 'provided that, however'),
        W('nozoku', 'のぞく', 'mengecualikan', 'to exclude, remove', '除く'),
        W('fukumeru', 'ふくめる', 'memasukkan, menyertakan', 'to include', '含める'),
        W('wakeru', 'わける', 'membagi, memisahkan', 'to divide, share', '分ける'),
        W('mottomo', 'もっとも', 'paling, paling utama', 'most, extremely', '最も'),
        W('susumu', 'すすむ', 'maju, berjalan lancar', 'to advance', '進む'),
        W('kuwaeru', 'くわえる', 'menambahkan', 'to add', '加える'),
    ], kanji)
    s.pat('tsutsu-aru', 'V(ます)つつある',
          ('Pakai Vつつある untuk perubahan yang sedang berlangsung pelan-pelan.', 'Use Vつつある for a change that is slowly underway.'),
          ('Pakai つつある sesudah bentuk ます tanpa ます untuk arti "sedang terus …"', 'Use つつある after the ます stem to mean "is in the process of …"'),
          ('Sedang terus', 'In the process of'),
          ['rinia', 'mirai', 'susumi', 'kawari', 'giron', 'tsunagu', 'chijimeru', 'tsuushin'], [
              ('{rinia}の{kouji}は{susumi}つつあります', 'Pembangunan kereta maglev sedang terus berjalan.', 'Construction of the maglev is moving forward.'),
              ('{mirai}の{train}が{kansei}しつつあります', 'Kereta masa depan sedang menuju selesai.', 'The train of the future is nearing completion.'),
              ('{nagoya}の{town}は{kawari}つつあります', 'Kota Nagoya sedang terus berubah.', 'Nagoya is in the middle of changing.'),
              ('{rinia}の{giron}は{susumi}つつあります', 'Diskusi soal maglev sedang terus berjalan.', 'Talks about the maglev are moving along.'),
          ])
    s.pat('ni-tsuki', 'Nにつき',
          ('Pakai Nにつき di pengumuman untuk alasan ("karena …") atau hitungan ("per …").', 'Use Nにつき in notices for a reason ("due to …") or a rate ("per …").'),
          ('Pakai につき sesudah kata benda untuk arti "karena …" atau "per …"', 'Use につき after a noun to mean "due to …" or "per …"'),
          ('Karena, per', 'Due to, per'),
          ['tetsudoukan', 'toorenai', 'kankei', 'tadashi', 'nozoku', 'fukumeru', 'wakeru'], [
              ('{kouji}につき、{this-n}{road}はとおれません', 'Karena ada konstruksi, jalan ini tidak bisa dilewati.', 'Due to construction, this road is closed.',
               ['{kouji}につき、{this-n}{road}は通れません']),
              ('{kouji}につき、{kankei}のない{person}は{hairemasen}', 'Karena ada konstruksi, yang tidak berkepentingan dilarang masuk.', 'Due to construction, no unauthorized entry.'),
              ('{tetsudoukan}は{kouji}につき、{day-off}です', 'Museum kereta tutup karena ada pekerjaan konstruksi.', 'The railway museum is closed due to construction work.'),
              ('{souvenir}は{hitori}につき{hitotsu}です', 'Oleh-olehnya satu per orang.', 'Souvenirs are one per person.'),
          ])
    s.pat('kara-suru-to', 'Nからすると',
          ('Pakai Nからすると untuk menilai sesuatu dari sudut pandang atau tanda tertentu.', 'Use Nからすると to judge from a viewpoint or a clue.'),
          ('Pakai からすると sesudah kata benda untuk arti "dilihat dari …"', 'Use からすると after a noun to mean "judging from …"'),
          ('Dilihat dari', 'Judging from'),
          ['kodomoryoukin', 'naiyou', 'kyoutsuu', 'byoudou', 'mottomo', 'susumu', 'kuwaeru'], [
              ('{naiyou}からすると、{this-n}{bangumi}は{adult}むけです', 'Dilihat dari isinya, acara ini untuk orang dewasa.', 'Judging from the content, this show is for adults.'),
              ('{kare}の{face}からすると、{ureshii}ようです', 'Dilihat dari wajahnya, dia sepertinya senang.', 'Judging from his face, he seems happy.'),
              ('{kodomoryoukin}からすると、{tetsudoukan}は{child}むけです', 'Dilihat dari tarif anaknya, museum kereta untuk anak.', 'Judging from the child fare, the railway museum is for kids.'),
              ('{futari}の{story-n}からすると、{kyoutsuu}の{hobby}があるようです', 'Dari obrolan mereka berdua, sepertinya punya hobi yang sama.', 'From how the two talk, they seem to share a hobby.'),
              ('{self}からすると、{minna}は{byoudou}であるべきです', 'Menurutku, semua orang harus setara.', 'From my point of view, everyone should be equal.'),
          ])
    return s.build()


def s12(kanji):
    s = _src(12, ('Akuarium pelabuhan', 'The port aquarium'), [
        W('suizokukan', 'すいぞくかん', 'akuarium', 'aquarium', '水族館'),
        W('iruka', 'イルカ', 'lumba-lumba', 'dolphin'),
        W('sodateru', 'そだてる', 'membesarkan, memelihara', 'to raise', '育てる'),
        W('esa', 'えさ', 'pakan', 'animal feed'),
        W('ataeru', 'あたえる', 'memberi', 'to give', '与える'),
        W('tsuma', 'つま', 'istri', 'wife', '妻'),
        W('tsukamaeru', 'つかまえる', 'menangkap', 'to catch', '捕まえる'),
        F('obore', 'おぼれ', 'tenggelam', 'drown (stem)', '溺れ'),
        F('korobi', 'ころび', 'jatuh, terpeleset', 'fall over (stem)', '転び'),
        F('ochi', 'おち', 'jatuh', 'fall (stem)', '落ち'),
        W('shachi', 'シャチ', 'paus pembunuh', 'orca'),
        W('fukai', 'ふかい', 'dalam', 'deep', '深い'),
        W('ukabu', 'うかぶ', 'mengapung', 'to float', '浮かぶ'),
        F('mi', 'み', 'melihat', 'see (stem)', '見'),
        F('tori', 'とり', 'mengambil', 'take (stem)', '取り', new_sense=True),
        F('aruki', 'あるき', 'berjalan', 'walk (stem)', '歩き'),
        W('janpu', 'ジャンプ', 'lompatan', 'jump'),
        W('kooru', 'こおる', 'membeku', 'to freeze', '凍る'),
        W('katamuku', 'かたむく', 'miring, condong', 'to lean, incline', '傾く'),
        W('yureru', 'ゆれる', 'bergoyang, bergetar', 'to shake, sway', '揺れる'),
        W('tokeru', 'とける', 'mencair, larut', 'to melt, dissolve', '溶ける'),
        W('shizumu', 'しずむ', 'tenggelam, terbenam', 'to sink', '沈む'),
        W('nagare', 'ながれ', 'aliran, arus', 'flow, stream', '流れ'),
        W('hikaru', 'ひかる', 'bersinar, berkilau', 'to shine', '光る'),
    ], kanji)
    s.pat('ijou-wa', 'V(biasa)いじょうは',
          ('Pakai Vいじょうは untuk kewajiban yang muncul karena sudah memilih sesuatu.', 'Use Vいじょうは for a duty that comes from a choice already made.'),
          ('Pakai いじょうは sesudah bentuk biasa untuk arti "karena sudah …, maka"', 'Use いじょうは after the plain form to mean "now that …"'),
          ('Karena sudah', 'Now that'),
          ['suizokukan', 'iruka', 'sodateru', 'esa', 'ataeru', 'tsuma', 'tsukamaeru', 'kooru'], [
              ('{tsuma}と{promise-n}したいじょうは、{keep-rule}べきです', 'Karena sudah janji dengan istri, harus ditepati.', 'Now that I promised my wife, I must keep it.'),
              ('{iruka}を{sodateru}いじょうは、{sekinin}を{hold-v}べきです', 'Karena memelihara lumba-lumba, harus bertanggung jawab.', 'Now that you raise dolphins, you must take responsibility.'),
              ('{esa}を{ataeru}いじょうは、{rule-n}を{keep-rule}べきです', 'Kalau sudah memberi pakan, aturannya harus ditaati.', 'If you feed them, you have to follow the rules.'),
              ('{nagoya}に{come-v}いじょうは、{suizokukan}に{go-v}べきです', 'Karena sudah datang ke Nagoya, wajib ke akuarium.', "Now that you're in Nagoya, you should visit the aquarium."),
              ('{fish}を{tsukamaeru}いじょうは、{taisetsu}に{eat}べきです', 'Kalau sudah menangkap ikan, harus dimakan dengan baik.', 'If you catch a fish, you should eat it with care.'),
          ])
    s.pat('sou-ni-naru', 'V(ます)そうになる',
          ('Pakai Vそうになる untuk hal yang hampir terjadi tapi tidak jadi.', "Use Vそうになる for something that almost happened but didn't."),
          ('Pakai そうになる sesudah bentuk ます tanpa ます untuk arti "hampir …"', 'Use そうになる after the ます stem to mean "almost …"'),
          ('Hampir', 'Almost'),
          ['obore', 'korobi', 'ochi', 'shachi', 'janpu', 'katamuku', 'yureru', 'tokeru'], [
              ('{sea}で{obore}そうになりました', 'Saya hampir tenggelam di laut.', 'I almost drowned in the sea.'),
              ('{stairs}で{korobi}そうになりました', 'Saya hampir jatuh di tangga.', 'I almost fell on the stairs.'),
              ('{child}が{water}に{ochi}そうになりました', 'Anak itu hampir jatuh ke air.', 'The child almost fell into the water.'),
              ('{shachi}の{ookina}{janpu}で{hat}が{ochi}そうになりました', 'Karena lompatan besar paus pembunuh, topiku hampir jatuh.', "The orca's big jump almost knocked my hat off."),
          ])
    s.pat('zurai', 'V(ます)づらい',
          ('Pakai Vづらい untuk sesuatu yang susah atau tidak nyaman dilakukan.', 'Use Vづらい for something hard or uncomfortable to do.'),
          ('Pakai づらい sesudah bentuk ます tanpa ます untuk arti "susah untuk …"', 'Use づらい after the ます stem to mean "hard to …"'),
          ('Susah untuk', 'Hard to'),
          ['fukai', 'ukabu', 'mi', 'tori', 'aruki', 'shizumu', 'nagare', 'hikaru'], [
              ('{fukai}{place-n}の{fish}は{mi}づらいです', 'Ikan di tempat yang dalam susah dilihat.', 'Fish in deep places are hard to see.'),
              ('{water}に{ukabu}{hat}は{tori}づらいです', 'Topi yang mengapung di air susah diambil.', 'A hat floating on water is hard to grab.'),
              ('{this-n}{shoes}は{aruki}づらいです', 'Sepatu ini susah dipakai jalan.', 'These shoes are hard to walk in.'),
              ('{suizokukan}は{person}が{many-a}と{mi}づらいです', 'Kalau akuarium ramai, susah lihat-lihat.', "When the aquarium is crowded, it's hard to see."),
          ])
    return s.build()


def s13(kanji):
    s = _src(13, ('Dragons menang', 'The Dragons win'), [
        W('doragonzu', 'ドラゴンズ', 'Dragons (tim bisbol Nagoya)', 'the Dragons (Nagoya baseball team)'),
        W('katsu', 'かつ', 'menang', 'to win', '勝つ'),
        W('makeru', 'まける', 'kalah', 'to lose', '負ける'),
        W('ouen', 'おうえん', 'dukungan, menyemangati', 'cheering', '応援'),
        W('nageru', 'なげる', 'melempar', 'to throw', '投げる'),
        W('utsu', 'うつ', 'memukul', 'to hit', '打つ'),
        W('tokuten', 'とくてん', 'skor', 'score', '得点'),
        F('makemashita', 'まけました', 'kalah (lampau)', 'lost', '負けました'),
        W('ichii', 'いちい', 'peringkat satu', 'first place', '一位'),
        W('arasou', 'あらそう', 'bersaing, berebut', 'to compete', '争う'),
        W('yaburu', 'やぶる', 'memecahkan', 'to break', '破る'),
        F('nage', 'なげ', 'melempar', 'throw (stem)', '投げ'),
        F('hashiri', 'はしり', 'berlari', 'run (stem)', '走り'),
        F('tatakai', 'たたかい', 'bertarung', 'fight (stem)', '戦い'),
        F('yari', 'やり', 'melakukan', 'do (stem)'),
        F('tanoshimu', 'たのしむ', 'menikmati', 'to enjoy', '楽しむ'),
        W('tsurai', 'つらい', 'berat, menyiksa', 'tough, painful', '辛い', new_sense=True),
        W('hibiku', 'ひびく', 'bergema, berdampak', 'to echo, resound', '響く'),
        W('tasu', 'たす', 'menjumlahkan, menambah', 'to add (numbers)', '足す'),
        W('tsukamu', 'つかむ', 'menggenggam', 'to grab, grasp', '掴む'),
        W('nuku', 'ぬく', 'mencabut, melewati', 'to pull out', '抜く'),
        W('akirameru', 'あきらめる', 'menyerah', 'to give up', '諦める'),
    ], kanji)
    s.pat('ni-kakawarazu', 'Nにかかわらず',
          ('Pakai Nにかかわらず untuk "tanpa memandang N", sering dengan pasangan pilihan.', 'Use Nにかかわらず for "regardless of N", often with paired options.'),
          ('Pakai にかかわらず sesudah kata benda atau "A か B か" untuk arti "tanpa memandang …"', 'Use にかかわらず after a noun or "A か B か" to mean "regardless of …"'),
          ('Tanpa memandang', 'Regardless of'),
          ['doragonzu', 'katsu', 'makeru', 'ouen', 'nageru', 'utsu', 'tanoshimu', 'hibiku'], [
              ('{katsu}か{makeru}かにかかわらず、{fan}は{doragonzu}を{ouen}します', 'Menang atau kalah, penggemar tetap mendukung Dragons.', 'Win or lose, the fans cheer for the Dragons.'),
              ('{tenki}にかかわらず、{shiai}は{aru-masu}', 'Apa pun cuacanya, pertandingan tetap ada.', 'The game is on regardless of the weather.'),
              ('{nenrei}にかかわらず、{baseball}を{tanoshimu}ことができます', 'Tanpa memandang umur, semua bisa menikmati bisbol.', 'Anyone can enjoy baseball regardless of age.'),
              ('{nageru}{person}も{utsu}{person}も、{nenrei}にかかわらず{effort-masu}', 'Pelempar maupun pemukul, tanpa memandang umur, berusaha keras.', 'Pitchers and batters alike work hard regardless of age.'),
          ])
    s.pat('ni-mo-kakawarazu', 'Nにもかかわらず',
          ('Pakai Nにもかかわらず untuk hasil yang berlawanan dengan keadaan: "meskipun …".', 'Use Nにもかかわらず for a result that goes against the situation: "despite …".'),
          ('Pakai にもかかわらず sesudah kata benda atau bentuk biasa untuk arti "meskipun …"', 'Use にもかかわらず after a noun or plain form to mean "despite …"'),
          ('Meskipun', 'Despite'),
          ['tokuten', 'makemashita', 'ichii', 'arasou', 'yaburu', 'tasu', 'tsukamu'], [
              ('{rain}にもかかわらず、{fan}が{many}{come-mashita}', 'Meski hujan, banyak penggemar datang.', 'Despite the rain, lots of fans came.'),
              ('{doragonzu}は{tokuten}が{many-a}にもかかわらず、{makemashita}', 'Meski skornya banyak, Dragons kalah.', 'Despite scoring a lot, the Dragons lost.'),
              ('{ichii}を{arasou}{shiai}にもかかわらず、{customer}が{few-a}です', 'Meski pertandingan perebutan peringkat satu, penontonnya sedikit.', 'Despite it being a game for first place, the crowd is small.'),
              ('{kare}は{kiroku}をやぶったにもかかわらず、{quiet}です', 'Meski memecahkan rekor, dia tetap tenang.', 'Despite breaking the record, he stays calm.'),
          ])
    s.pat('nuku', 'V(ます)ぬく',
          ('Pakai Vぬく untuk melakukan sesuatu sampai tuntas, walau berat.', 'Use Vぬく for doing something all the way through, even when hard.'),
          ('Pakai ぬく sesudah bentuk ます tanpa ます untuk arti "sampai tuntas …"', 'Use ぬく after the ます stem to mean "… to the very end"'),
          ('Sampai tuntas', 'To the very end'),
          ['nage', 'hashiri', 'tatakai', 'yari', 'tsurai', 'nuku', 'akirameru'], [
              ('{kare}は{saigo}まで{nage}ぬきました', 'Dia melempar sampai akhir.', 'He pitched to the very end.',
               ['{kare}は{saigo}まで{nage}抜きました']),
              ('{nagoya}の{road}を{hashiri}ぬきました', 'Saya berlari menyusuri jalan Nagoya sampai tuntas.', 'I ran the Nagoya course to the end.',
               ['{nagoya}の{road}を{hashiri}抜きました']),
              ('{doragonzu}は{saigo}まで{tatakai}ぬきました', 'Dragons bertarung sampai akhir.', 'The Dragons fought to the very end.',
               ['{doragonzu}は{saigo}まで{tatakai}抜きました']),
              ('{tsurai}けど、{saigo}まで{yari}ぬきます', 'Biarpun berat, aku lakukan sampai tuntas.', "It's tough, but I'll see it through."),
          ])
    return s.build()


def s14(kanji):
    s = _src(14, ('Inuyama', 'Inuyama'), [
        W('inuyama', 'いぬやま', 'Inuyama', 'Inuyama', '犬山'),
        F('tabe', 'たべ', 'makan', 'eat (stem)', '食べ'),
        W('uma', 'うま', 'kuda', 'horse', '馬'),
        W('oikakeru', 'おいかける', 'mengejar', 'to chase', '追いかける'),
        F('oitsuke', 'おいつけ', 'bisa menyusul', 'catch up (stem)', '追いつけ'),
        F('wakari', 'わかり', 'mengerti', 'understand (stem)', '分かり'),
        F('kake', 'かけ', 'mengunci, menggantung', 'lock, hang (stem)', '掛け'),
        F('kai', 'かい', 'membeli', 'buy (stem)', '買い'),
        W('roujin', 'ろうじん', 'lansia', 'elderly person', '老人'),
        F('kiki', 'きき', 'bertanya', 'ask (stem)', '聞き'),
        F('kaki', 'かき', 'menulis', 'write (stem)', '書き'),
        W('hisshi', 'ひっし', 'mati-matian', 'desperate', '必死'),
        F('hashitta', 'はしった', 'berlari (lampau)', 'ran', '走った'),
        W('hayashi', 'はやし', 'hutan kecil', 'grove', '林'),
        F('oboeta', 'おぼえた', 'hafal (lampau)', 'memorized', '覚えた'),
        W('tanbo', 'たんぼ', 'sawah', 'rice field', '田んぼ'),
        F('demashita', 'でました', 'keluar (lampau)', 'came out', '出ました'),
        F('kaketa', 'かけた', 'mengunci (lampau)', 'locked', '掛けた'),
        W('masaka', 'まさか', 'masa iya, tidak mungkin', 'no way, surely not'),
        W('meguru', 'めぐる', 'berkeliling', 'to go around, tour', '巡る'),
        W('modosu', 'もどす', 'mengembalikan ke semula', 'to put back', '戻す'),
        W('hirou', 'ひろう', 'memungut', 'to pick up', '拾う'),
        W('hodoku', 'ほどく', 'melepas ikatan', 'to untie', '解く'),
    ], kanji)
    s.pat('kkonai', 'V(ます)っこない',
          ('Pakai Vっこない di obrolan santai untuk "mana mungkin …".', 'Use Vっこない in casual talk for "no way …".'),
          ('Pakai っこない sesudah bentuk ます tanpa ます untuk arti "mana mungkin …"', 'Use っこない after the ます stem to mean "there\'s no way …"'),
          ('Mana mungkin', 'No way'),
          ['inuyama', 'tabe', 'uma', 'oikakeru', 'oitsuke', 'wakari', 'masaka', 'meguru'], [
              ('{hitori}で{all-n}{tabe}きれっこないよ', 'Mana mungkin habis dimakan sendirian.', "There's no way I can eat it all alone.",
               ['{hitori}で{all-n}{tabe}切れっこないよ']),
              ('{child}が{uma}をおいかけても、{oitsuke}っこないよ', 'Biarpun anak itu mengejar kuda, mana mungkin terkejar.', "Even if the kid chases the horse, he'll never catch it.",
               ['{child}が{uma}を追いかけても、{oitsuke}っこないよ']),
              ('{inuyama}まで{aruite}{ike}っこないよ', 'Mana mungkin jalan kaki sampai Inuyama.', "There's no way you can walk to Inuyama."),
              ('{that}は{kimi}には{wakari}っこないよ', 'Mana mungkin kamu ngerti itu.', "There's no way you'd understand that."),
          ])
    s.pat('wasureru', 'V(ます)わすれる',
          ('Pakai Vわすれる untuk lupa melakukan sesuatu.', 'Use Vわすれる for forgetting to do something.'),
          ('Pakai わすれる sesudah bentuk ます tanpa ます untuk arti "lupa …"', 'Use わすれる after the ます stem to mean "forget to …"'),
          ('Lupa melakukan', 'Forget to'),
          ['kake', 'kai', 'roujin', 'kiki', 'kaki', 'modosu', 'hirou'], [
              ('{kagi}を{kake}わすれました', 'Saya lupa mengunci.', 'I forgot to lock the door.',
               ['{kagi}を{kake}忘れました']),
              ('{souvenir}を{kai}わすれました', 'Saya lupa beli oleh-oleh.', 'I forgot to buy souvenirs.',
               ['{souvenir}を{kai}忘れました']),
              ('{clerk}に{road}を{kiki}わすれました', 'Saya lupa tanya jalan ke pegawai toko.', 'I forgot to ask the clerk the way.',
               ['{clerk}に{road}を{kiki}忘れました']),
              ('{name}を{kaki}わすれないでください', 'Jangan lupa tulis namamu.', "Don't forget to write your name."),
          ])
    s.pat('ta-tsumori', 'Vたつもり',
          ('Pakai Vたつもり untuk hal yang kamu kira sudah dilakukan, padahal belum tentu.', "Use Vたつもり for something you think you did, though maybe not."),
          ('Pakai つもり sesudah bentuk た untuk arti "merasa sudah …"', 'Use つもり after the た form to mean "I thought I had …"'),
          ('Merasa sudah', 'Thought I had'),
          ['hisshi', 'hashitta', 'hayashi', 'tanbo', 'demashita', 'kaketa', 'oboeta', 'hodoku'], [
              ('{kagi}を{kaketa}つもりでした', 'Saya kira sudah mengunci.', 'I thought I had locked it.'),
              ('{hisshi}に{hashitta}つもりでしたが、{maniaimasen}でした', 'Saya kira sudah lari sekuat tenaga, tapi tak keburu.', "I thought I ran my hardest, but I didn't make it."),
              ('{inuyama}の{hayashi}を{aruite}いるつもりでしたが、{tanbo}に{demashita}', 'Saya kira sedang jalan di hutan kecil Inuyama, ternyata keluar di sawah.', 'I thought I was walking in Inuyama grove, but hit rice fields.'),
              ('{village}の{road}を{oboeta}つもりでした', 'Saya kira sudah hafal jalan desa.', 'I thought I had learned the village roads.'),
          ])
    return s.build()


def s15(kanji):
    s = _src(15, ('Kabar keluarga', 'Family news'), [
        W('keisatsukan', 'けいさつかん', 'polisi', 'police officer', '警察官'),
        W('hanzai', 'はんざい', 'kejahatan', 'crime', '犯罪'),
        W('ganko', 'がんこ', 'keras kepala', 'stubborn', '頑固'),
        F('hanasou', 'はなそう', 'mau bicara', 'about to talk (volitional)', '話そう'),
        W('nakunaru', 'なくなる', 'meninggal', 'to pass away', '亡くなる'),
        F('kaerou', 'かえろう', 'mau pulang', 'about to go home (volitional)', '帰ろう'),
        W('atatameru', 'あたためる', 'menghangatkan', 'to warm up', '温める'),
        W('hiyasu', 'ひやす', 'mendinginkan', 'to chill, cool', '冷やす'),
        W('niru', 'にる', 'merebus dengan bumbu', 'to simmer, boil', '煮る'),
        W('kizamu', 'きざむ', 'mencincang halus', 'to chop finely', '刻む'),
        W('mazeru', 'まぜる', 'mencampur', 'to mix', '混ぜる'),
        W('wazato', 'わざと', 'dengan sengaja', 'on purpose, intentionally'),
        W('kakusu', 'かくす', 'menyembunyikan', 'to hide (something)', '隠す'),
        W('kakureru', 'かくれる', 'bersembunyi', 'to hide (oneself)', '隠れる'),
        W('tataku', 'たたく', 'mengetuk, memukul ringan', 'to tap, knock', '叩く'),
        W('modoru', 'もどる', 'kembali', 'to return, go back', '戻る'),
        W('azukeru', 'あずける', 'menitipkan', 'to leave in care', '預ける'),
        W('sodatsu', 'そだつ', 'tumbuh besar', 'to grow up', '育つ'),
        W('niou', 'におう', 'berbau, harum', 'to smell', '匂う'),
    ], kanji)
    s.pat('koto-dakara', 'Nのことだから',
          ('Pakai Nのことだから untuk menebak dari sifat N yang sudah kamu kenal.', "Use Nのことだから to guess from what you know about N."),
          ('Pakai のことだから sesudah orang untuk arti "karena dia itu …, pasti"', 'Use のことだから after a person to mean "knowing them, surely"'),
          ('Karena dia itu', 'Knowing them'),
          ['ganko', 'atatameru', 'hiyasu', 'niru', 'kizamu', 'mazeru'], [
              ('{older-brother}のことだから、{probably}{chikoku}するでしょう', 'Kakakku sih, mungkin akan terlambat.', "Knowing my brother, he'll probably be late."),
              ('{older-sister}のことだから、{all-right}です', 'Kakak perempuanku sih, pasti beres.', "Knowing my sister, she'll be fine."),
              ('{kimi}のことだから、{kitto}{goukaku}するでしょう', 'Kamu sih, pasti lulus.', "Knowing you, you'll surely pass."),
              ('{ganko}なおじいさんのことだから、{kitto}{hayaku}{wake-v}でしょう', 'Kakek kan keras kepala, pasti tetap bangun pagi.', 'Knowing stubborn Grandpa, he surely still gets up early.'),
          ])
    s.pat('mono-ka', 'V(kamus)ものか',
          ('Pakai Vものか untuk tekad kuat: "mana mungkin aku …!"', 'Use Vものか for strong resolve: "no way will I …!"'),
          ('Pakai ものか sesudah kata kerja bentuk kamus untuk arti "mana mungkin …!"', 'Use ものか after a dictionary verb to mean "as if I would …!"'),
          ('Mana mungkin aku', 'As if I would'),
          ['keisatsukan', 'hanzai', 'wazato', 'kakusu', 'kakureru', 'tataku'], [
              ('{hanzai}なんか{do-v}ものか', 'Mana mungkin aku berbuat jahat!', 'As if I would ever commit a crime!'),
              ('{kare}に{makeru}ものか', 'Mana mungkin aku kalah dari dia!', 'No way will I lose to him!'),
              ('{uso}なんかつくものか', 'Mana mungkin aku bohong!', 'As if I would lie!',
               ['{uso}をつくものか']),
              ('{keisatsukan}の{older-brother}が{uso}をつくものか', 'Kakakku polisi, mana mungkin bohong!', 'My brother is a police officer, as if he would lie!'),
          ])
    s.pat('you-to-shinai', 'V(よう)としない',
          ('Pakai Vようとしない kalau seseorang sama sekali tidak mau melakukan sesuatu.', "Use Vようとしない when someone just won't do something."),
          ('Pakai としない sesudah bentuk ajakan (〜よう) untuk arti "tidak mau …"', "Use としない after the volitional (〜よう) to mean \"won't even try to …\""),
          ('Tidak mau', "Won't even try"),
          ['hanasou', 'nakunaru', 'kaerou', 'modoru', 'azukeru', 'sodatsu', 'niou'], [
              ('{kare}は{keisatsukan}に{hanasou}としません', 'Dia tidak mau bicara ke polisi.', "He won't talk to the police."),
              ('{child}は{vegetable}を{tabeyou-v}としません', 'Anak itu tidak mau makan sayur.', "The child won't eat vegetables."),
              ('おじいさんが{nakunaru}{front}、{older-sister}は{hospital}から{kaerou}としませんでした', 'Sebelum kakek meninggal, kakak tidak mau pulang dari rumah sakit.', "Before Grandpa passed, my sister wouldn't leave the hospital.",
               ['お祖父さんが{nakunaru}{front}、{older-sister}は{hospital}から{kaerou}としませんでした']),
              ('{older-brother}は{that-n}{hanzai}について{hanasou}としません', 'Kakak tidak mau bicara soal kejahatan itu.', "My brother won't talk about that crime."),
          ])
    return s.build()


def s16(kanji):
    s = _src(16, ('Sampai jumpa, Nagoya', 'Goodbye, Nagoya'), [
        W('seiji', 'せいじ', 'politik', 'politics', '政治'),
        F('shinji', 'しんじ', 'percaya', 'believe (stem)', '信じ'),
        W('intai', 'いんたい', 'pensiun', 'retirement', '引退'),
        W('kenri', 'けんり', 'hak', 'right', '権利'),
        F('zonjimasu', 'ぞんじます', 'tahu (sopan)', 'I know (humble)', '存じます'),
        W('fuufu', 'ふうふ', 'suami istri', 'married couple', '夫婦'),
        W('sasaeru', 'ささえる', 'mendukung, menopang', 'to support', '支える'),
        F('sasaete', 'ささえて', 'mendukung', 'supporting', '支えて'),
        W('satsujin', 'さつじん', 'pembunuhan', 'murder', '殺人'),
        W('nidoto', 'にどと', '(tidak) lagi', '(never) again', '二度と'),
        W('media', 'メディア', 'media massa', 'media'),
        W('sunawachi', 'すなわち', 'yakni, yaitu', 'namely, that is'),
        W('musubu', 'むすぶ', 'mengikat, menjalin', 'to tie, conclude', '結ぶ'),
        W('maneku', 'まねく', 'mengundang', 'to invite', '招く'),
        W('tatamu', 'たたむ', 'melipat', 'to fold', '畳む'),
        W('kawakasu', 'かわかす', 'mengeringkan', 'to dry', '乾かす'),
        W('mushiro', 'むしろ', 'malahan, lebih baik', 'rather, instead'),
        W('tada', 'ただ', 'hanya, namun', 'only, however'),
        W('terasu', 'てらす', 'menerangi', 'to illuminate', '照らす'),
        W('mageru', 'まげる', 'membengkokkan', 'to bend', '曲げる'),
        W('tsutsumu', 'つつむ', 'membungkus', 'to wrap', '包む'),
    ], kanji)
    s.pat('kaneru', 'V(ます)かねる',
          ('Pakai Vかねる untuk menolak dengan sopan: "sulit untuk …".', 'Use Vかねる to politely decline: "I\'m unable to …".'),
          ('Pakai かねます sesudah bentuk ます tanpa ます untuk arti "sulit untuk …" (sopan)', 'Use かねます after the ます stem to mean "I can\'t quite …" (polite)'),
          ('Sulit untuk', 'Unable to'),
          ['seiji', 'shinji', 'intai', 'kenri', 'zonjimasu', 'media', 'sunawachi'], [
              ('{onsha}のことはぞんじておりますが、{that}は{wakari}かねます', 'Saya tahu perusahaan Anda, tapi hal itu tak bisa saya jawab.', "I know of your company, but I can't answer that.",
               ['{onsha}のことは存じておりますが、{that}は{wakari}かねます']),
              ('{seiji}の{story-n}には{sansei}しかねます', 'Soal politik itu, saya sulit setuju.', "I can't quite agree on that political point."),
              ('{that-n}{tanomi}はおうけしかねます', 'Maaf, permintaan itu tidak bisa saya terima.', "I'm afraid I'm unable to accept that request.",
               ['{that-n}{tanomi}はお受けしかねます']),
              ('{kenri}の{mondai}は、{self}には{handan}しかねます', 'Soal hak, saya sulit menilainya.', "I'm unable to judge the matter of rights."),
          ])
    s.pat('nagara-mo', '〜ながらも',
          ('Pakai 〜ながらも untuk dua hal yang bertentangan: "meskipun …, tetap …".', 'Use 〜ながらも for two clashing facts: "although …, still …".'),
          ('Pakai ながらも sesudah kata sifat, kata benda, atau bentuk ます tanpa ます untuk arti "meskipun …"', 'Use ながらも after an adjective, noun, or ます stem to mean "although …"'),
          ('Meskipun', 'Although'),
          ['fuufu', 'sasaeru', 'sasaete', 'musubu', 'maneku', 'tatamu', 'kawakasu'], [
              ('{mazushii}ながらも、{fuufu}は{shiawase}です', 'Meski miskin, pasangan itu bahagia.', 'Although poor, the couple is happy.'),
              ('{busy}ながらも、{kare}は{doragonzu}を{sasaete}います', 'Meski sibuk, dia tetap mendukung Dragons.', 'Although busy, he still supports the Dragons.'),
              ('{chiisana}{shop}ながらも、{town}を{sasaeru}{shop}です', 'Meski toko kecil, toko ini menopang kota.', 'Although small, this shop supports the town.'),
              ('{small}{town}ながらも、{rekishi}があります', 'Meski kota kecil, kota ini punya sejarah.', 'Although a small town, it has history.'),
          ])
    s.pat('mai', 'V(kamus)／V(ない stem)まい',
          ('Pakai Vまい untuk tekad tidak akan melakukan sesuatu. Grup 1 pakai bentuk kamus, grup 2 pakai batang ない, する→すまい/しまい, 来る→こまい.', 'Use Vまい for resolve not to do something. Group 1 uses dictionary form, group 2 uses the ない stem, する→すまい/しまい, 来る→こまい.'),
          ('Pakai まい sesudah bentuk kamus (grup 1) atau batang ない (grup 2) untuk "tidak akan …"', 'Use まい after dict. form (group 1) or ない stem (group 2) to mean "will never …"'),
          ('Tidak akan', 'Will never'),
          ['satsujin', 'nidoto', 'mushiro', 'tada', 'terasu', 'mageru', 'tsutsumu'], [
              ('{nidoto}{uso}はつくまい', 'Aku tidak akan bohong lagi.', 'I will never lie again.',
               ['{nidoto}{uso}をつくまい']),
              ('ホラー{movie}は{nidoto}{mi}まい', 'Aku tidak akan nonton film horor lagi.', 'I will never watch a horror movie again.'),
              ('{nagoya}のことはわすれまい', 'Aku tidak akan melupakan Nagoya.', 'I will never forget Nagoya.',
               ['{nagoya}のことは忘れまい']),
              ('{nidoto}{kagi}を{kake}わすれまい', 'Aku tidak akan lupa mengunci lagi.', 'I will never forget to lock up again.'),
          ])
    return s.build()
