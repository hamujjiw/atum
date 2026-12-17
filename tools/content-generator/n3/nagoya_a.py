"""Nagoya (N3) Paw sumber 1–8: tiba, kastil, kuil Atsuta, cuaca, makanan, Osu, belanja, menara TV Sakae."""
from n4.common import N4_KNOWN, form as F, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 145


class _NagoyaPaw(SrcPaw):
    """Kata lama (N5–N3 Kyoto) boleh ditulis di daftar kata langkah sebagai pengingat; yang dikenalkan hanya kata baru."""

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        words = [w for w in words if w in self.keys or w not in N4_KNOWN]
        super().pat(key, title, reason, body, step_title, words, lines, writes)


def _src(number, title, words, kanji):
    return _NagoyaPaw(number, title, words, kanji, first=FIRST)


def s1(kanji):
    s = _src(1, ('Tiba di Nagoya', 'Arriving in Nagoya'), [
        W('nagoya', 'なごや', 'Nagoya', 'Nagoya', '名古屋'),
        W('touchaku', 'とうちゃく', 'kedatangan, tiba', 'arrival', '到着'),
        W('aichiken', 'あいちけん', 'Prefektur Aichi', 'Aichi Prefecture', '愛知県'),
        W('henkou', 'へんこう', 'perubahan', 'change', '変更'),
        W('kyuujin', 'きゅうじん', 'lowongan kerja', 'job opening', '求人'),
        W('ryoukin', 'りょうきん', 'tarif', 'fare, fee', '料金'),
        W('teido', 'ていど', 'tingkat, kadar', 'degree, extent', '程度'),
        W('reberu', 'レベル', 'level', 'level'),
        W('seigen', 'せいげん', 'batasan', 'limit', '制限'),
        F('isoideiru', 'いそいでいる', 'sedang buru-buru', 'in a hurry', '急いでいる'),
        W('toshi', 'とし', 'kota besar', 'city, urban area', '都市'),
        W('chihou', 'ちほう', 'daerah pedalaman/provinsi', 'province, rural area', '地方'),
        W('jouken', 'じょうけん', 'syarat, ketentuan', 'condition, requirement', '条件'),
        W('suijun', 'すいじゅん', 'taraf, standar', 'standard, level', '水準'),
        W('kokkyou', 'こっきょう', 'perbatasan negara', 'national border', '国境'),
        W('kokuseki', 'こくせき', 'kewarganegaraan', 'nationality', '国籍'),
        W('zairyuu', 'ざいりゅう', 'izin tinggal, bermukim', 'residing abroad', '在留'),
        W('imin', 'いみん', 'imigrasi, imigran', 'immigration, immigrant', '移民'),
        W('touroku', 'とうろく', 'registrasi, pendaftaran', 'registration', '登録'),
    ], kanji)
    s.pat('ni-tomonatte', 'Nにともなって',
          ('Pakai Nにともなって untuk perubahan yang terjadi bersamaan dengan perubahan lain.', 'Use Nにともなって for a change that comes along with another change.'),
          ('Pakai にともなって sesudah kata benda untuk arti "seiring dengan …"', 'Use にともなって after a noun to mean "along with …"'),
          ('Seiring dengan', 'Along with'),
          ['nagoya', 'touchaku', 'aichiken', 'henkou', 'kyuujin', 'toshi', 'chihou'], [
              ('{touchaku}の{henkou}にともなって、{yotei}が{kawarimasu}', 'Seiring perubahan jam tiba, rencananya berubah.', 'With the change in arrival time, the plan changes.'),
              ('{nagoya}の{station}は{kaihatsu}にともなって{ookiku}{naru-mashita}', 'Seiring pembangunan, Stasiun Nagoya jadi besar.', 'Nagoya Station grew bigger along with the development.'),
              ('{aichiken}の{jinkou}は{kaihatsu}にともなって{fuemashita}', 'Penduduk Prefektur Aichi bertambah seiring pembangunan.', "Aichi's population grew along with development."),
              ('{jinkou}が{fueru-v}のにともなって、{kyuujin}も{fuemashita}', 'Seiring bertambahnya penduduk, lowongan kerja juga bertambah.', 'As the population grew, so did job openings.'),
              ('{subway}の{henkou}にともなって{touchaku}が{okuremashita}', 'Karena ada perubahan kereta bawah tanah, kedatangannya terlambat.', 'With the subway change, the arrival was late.'),
          ])
    s.pat('ni-oujite', 'Nにおうじて',
          ('Pakai Nにおうじて kalau sesuatu disesuaikan dengan keadaan atau kebutuhan.', 'Use Nにおうじて when something is matched to a situation or need.'),
          ('Pakai におうじて sesudah kata benda untuk arti "sesuai dengan …"', 'Use におうじて after a noun to mean "depending on …"'),
          ('Sesuai dengan', 'Depending on'),
          ['ryoukin', 'reberu', 'seigen', 'jouken', 'suijun'], [
              ('{nenrei}におうじて{ryoukin}が{kawarimasu}', 'Tarifnya berubah sesuai umur.', 'The fare changes depending on age.'),
              ('{reberu}におうじて{class-n}を{erabu-v}ことができます', 'Kamu bisa memilih kelas sesuai level.', 'You can choose a class to match your level.'),
              ('{japanese-lang}の{reberu}におうじて{kyuuryou}が{kawarimasu}', 'Gajinya berubah sesuai level bahasa Jepang.', 'The pay changes with your Japanese level.'),
              ('{nenrei}におうじて{seigen}があります', 'Ada batasan sesuai umur.', 'There are limits depending on age.'),
              ('{illness}の{teido}におうじて{medicine}が{kawarimasu}', 'Obatnya berubah sesuai tingkat penyakit.', 'The medicine changes with how bad the illness is.'),
          ])
    s.pat('ni-kagitte', 'Nにかぎって',
          ('Pakai Nにかぎって untuk "justru saat itu" (biasanya sial), atau "dia sih tidak mungkin".', 'Use Nにかぎって for "of all times" (usually bad luck), or "not them, surely".'),
          ('Pakai にかぎって sesudah kata benda untuk arti "justru …"', 'Use にかぎって after a noun to mean "of all …"'),
          ('Justru saat itu', 'Of all times'),
          ['isoideiru', 'teido', 'kokkyou', 'kokuseki', 'zairyuu', 'imin', 'touroku'], [
              ('{isoideiru}{hi-day}にかぎって{train}が{okuremashita}', 'Justru di hari saya buru-buru, keretanya terlambat.', "Of all days, the train is late when I'm in a hurry.",
               ['{isoideiru}日にかぎって{train}が{okuremashita}']),
              ('{umbrella}を{wasureta}{hi-day}にかぎって{rain}が{fall-v}', 'Justru di hari saya lupa payung, hujan turun.', 'Of all days, it rains when I forget my umbrella.',
               ['{umbrella}を{wasureta}日にかぎって{rain}が{fall-v}']),
              ('{test-n}の{hi-day}にかぎって{neboushite}しまいます', 'Justru di hari ujian, saya kesiangan.', 'Of all days, I oversleep on test day.',
               ['{test-n}の日にかぎって{neboushite}しまいます']),
              ('{day-off}の{hi-day}にかぎって{tenki}が{bad}です', 'Justru di hari libur, cuacanya buruk.', 'Of all days, the weather is bad on my day off.',
               ['{day-off}の日にかぎって{tenki}が{bad}です']),
              ('{kare}にかぎって{uso}はつかないはずです', 'Dia sih tidak mungkin bohong.', "He of all people wouldn't lie."),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Kastil Nagoya', 'Nagoya Castle'), [
        W('shachihoko', 'しゃちほこ', 'shachihoko (hiasan ikan emas)', 'shachihoko (golden fish ornament)'),
        W('nagoyajou', 'なごやじょう', 'Kastil Nagoya', 'Nagoya Castle', '名古屋城'),
        W('mokuzou', 'もくぞう', 'bangunan kayu', 'wooden (building)', '木造'),
        W('bushou', 'ぶしょう', 'panglima samurai', 'samurai general', '武将'),
        W('tatakau', 'たたかう', 'bertarung', 'to fight', '戦う'),
        W('tango', 'たんご', 'kosakata', 'vocabulary word', '単語'),
        W('ishi', 'いし', 'batu', 'stone', '石'),
        W('mon-gate', 'もん', 'gerbang', 'gate', '門'),
        W('tatoeba', 'たとえば', 'misalnya', 'for example', '例えば'),
        W('chishiki', 'ちしき', 'pengetahuan', 'knowledge', '知識'),
        W('meieki', 'めいえき', 'Meieki (Stasiun Nagoya)', 'Meieki (Nagoya Station)', '名駅'),
        W('kokusai', 'こくさい', 'internasional', 'international', '国際'),
        W('kokumin', 'こくみん', 'warga negara, rakyat', 'citizens', '国民'),
        W('kibo', 'きぼ', 'skala, ukuran', 'scale, scope', '規模'),
        W('chuuou', 'ちゅうおう', 'pusat, tengah', 'center', '中央'),
        W('sensou', 'せんそう', 'perang', 'war', '戦争'),
        W('heiwa', 'へいわ', 'perdamaian', 'peace', '平和'),
        W('seifu', 'せいふ', 'pemerintah', 'government', '政府'),
        W('kokkai', 'こっかい', 'parlemen, dewan nasional', 'national parliament', '国会'),
        W('gaikou', 'がいこう', 'diplomasi', 'diplomacy', '外交'),
    ], kanji)
    s.pat('ni-kagirazu', 'Nにかぎらず',
          ('Pakai Nにかぎらず untuk bilang "bukan hanya N, yang lain juga".', 'Use Nにかぎらず to say "not just N, others too".'),
          ('Pakai にかぎらず sesudah kata benda untuk arti "tidak hanya …"', 'Use にかぎらず after a noun to mean "not only …"'),
          ('Tidak hanya', 'Not only'),
          ['shachihoko', 'nagoyajou', 'kokusai', 'kokumin', 'kibo', 'chuuou'], [
              ('{nagoyajou}は{japanese}にかぎらず{foreigner}にも{ninki}があります', 'Kastil Nagoya populer bukan hanya bagi orang Jepang, tapi juga orang asing.', 'Nagoya Castle is popular not only with Japanese people but with foreigners too.'),
              ('{shachihoko}は{nagoyajou}にかぎらず{other}の{castle}にもあります', 'Shachihoko bukan hanya ada di Kastil Nagoya, tapi juga di kastil lain.', 'Shachihoko are not only on Nagoya Castle but on other castles too.'),
              ('{child}にかぎらず{adult}も{shachihoko}が{like-na}です', 'Bukan hanya anak-anak, orang dewasa juga suka shachihoko.', 'Not only kids but adults love shachihoko too.'),
              ('{summer}にかぎらず{winter}も{kankoukyaku}が{many-a}です', 'Bukan hanya musim panas, musim dingin juga banyak turis.', 'Not only summer, there are lots of tourists in winter too.'),
              ('{nagoyajou}にかぎらず{aichiken}には{rekishi}のある{castle}が{many-a}です', 'Bukan cuma Kastil Nagoya, di Aichi banyak kastil bersejarah.', 'Not just Nagoya Castle, Aichi has many historic castles.'),
          ])
    s.pat('to-iu-no-wa', 'Nというのは',
          ('Pakai Nというのは untuk menjelaskan arti atau maksud sebuah kata.', 'Use Nというのは to explain what a word means.'),
          ('Pakai というのは sesudah kata benda untuk arti "yang disebut … itu"', 'Use というのは after a noun to mean "what … means is"'),
          ('Yang disebut', 'What it means'),
          ['mokuzou', 'bushou', 'tatakau', 'tango', 'meieki', 'sensou', 'heiwa'], [
              ('{shachihoko}というのは{castle}の{top}にある{fish}のようなかざりです', 'Shachihoko itu hiasan mirip ikan di atas kastil.', 'A shachihoko is a fish-like ornament on a castle.'),
              ('{mokuzou}というのは{tree}で{make-ta}{building}のことです', 'Mokuzou itu bangunan yang dibuat dari kayu.', 'Mokuzou means a building made of wood.'),
              ('{bushou}というのは{mukashi}たたかった{person}のことです', 'Bushou itu orang yang bertarung di zaman dulu.', 'A bushou is someone who fought long ago.',
               ['{bushou}というのは{mukashi}戦った{person}のことです']),
              ('{tango}というのは{hitotsu}の{word-n}のことです', 'Tango itu maksudnya satu kata.', 'A tango means a single word.'),
              ('{meieki}というのは{nagoya}{station}のことです', 'Meieki itu maksudnya Stasiun Nagoya.', 'Meieki means Nagoya Station.'),
          ])
    s.pat('to-ieba', 'Nといえば',
          ('Pakai Nといえば untuk menyebut hal pertama yang teringat dari N.', 'Use Nといえば for the first thing N brings to mind.'),
          ('Pakai といえば sesudah kata benda untuk arti "kalau ngomong soal …"', 'Use といえば after a noun to mean "speaking of …"'),
          ('Kalau soal', 'Speaking of'),
          ['ishi', 'mon-gate', 'tatoeba', 'chishiki', 'seifu', 'kokkai', 'gaikou'], [
              ('{nagoya}といえば{shachihoko}です', 'Kalau ngomong Nagoya, ya shachihoko.', 'Speaking of Nagoya, it has to be shachihoko.'),
              ('{nagoyajou}といえば、{ookina}{ishi}と{mon-gate}が{famous}です', 'Kalau soal Kastil Nagoya, batu besar dan gerbangnya terkenal.', 'Speaking of Nagoya Castle, its huge stones and gate are famous.'),
              ('{aichiken}といえば、{tatoeba}{car}の{company}が{famous}です', 'Kalau soal Aichi, misalnya perusahaan mobilnya terkenal.', 'Speaking of Aichi, its car companies are famous, for example.'),
              ('{rekishi}といえば、{kare}は{chishiki}が{aru-masu}', 'Kalau soal sejarah, dia punya banyak pengetahuan.', 'When it comes to history, he really knows his stuff.'),
              ('{castle}といえば、{tatoeba}{mokuzou}の{castle}が{like-na}です', 'Kalau soal kastil, saya suka misalnya kastil kayu.', 'Speaking of castles, I like wooden ones, for example.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Kuil Atsuta', 'Atsuta Shrine'), [
        W('atsutajinguu', 'あつたじんぐう', 'Kuil Atsuta', 'Atsuta Shrine', '熱田神宮'),
        W('musuko', 'むすこ', 'anak laki-laki', 'son', '息子'),
        F('ureshikatta', 'うれしかった', 'senang (lampau)', 'was happy'),
        W('inochi', 'いのち', 'nyawa', 'life', '命'),
        W('guuzen', 'ぐうぜん', 'kebetulan', 'by chance', '偶然'),
        W('kimi', 'きみ', 'kamu', 'you', '君'),
        W('omamori', 'おまもり', 'jimat', 'good-luck charm', 'お守り'),
        F('inorimashita', 'いのりました', 'berdoa (lampau)', 'prayed'),
        W('nozomu', 'のぞむ', 'berharap', 'to hope for', '望む'),
        W('koufuku', 'こうふく', 'kebahagiaan', 'happiness', '幸福'),
        W('seiippai', 'せいいっぱい', 'sekuat tenaga', "with all one's might", '精一杯'),
        W('senaka', 'せなか', 'punggung', 'back', '背中'),
        W('shinjiru', 'しんじる', 'mempercayai', 'to believe', '信じる'),
        W('ushinau', 'うしなう', 'kehilangan', 'to lose', '失う'),
        W('ichibu', 'いちぶ', 'sebagian', 'a part', '一部'),
        W('zentai', 'ぜんたい', 'keseluruhan', 'the whole', '全体'),
        W('nayamu', 'なやむ', 'merasa bingung, gelisah', 'to worry, be troubled', '悩む'),
        W('motomeru', 'もとめる', 'meminta, mencari', 'to seek, demand', '求める'),
        W('jiyuu', 'じゆう', 'kebebasan', 'freedom', '自由'),
        W('arawasu', 'あらわす', 'mengungkapkan, menyatakan', 'to express', '表す'),
        W('enjo', 'えんじょ', 'bantuan, pertolongan', 'aid, assistance', '援助'),
    ], kanji)
    s.pat('koto-ka', '〜ことか',
          ('Pakai 〜ことか untuk perasaan yang sangat kuat: "betapa …".', 'Use 〜ことか for a very strong feeling: "how …".'),
          ('Pakai ことか di akhir kalimat, sering bersama どんなに atau なんと, untuk arti "betapa …"', 'Use ことか at the end, often with どんなに or なんと, to mean "how …"'),
          ('Betapa', 'How much'),
          ['atsutajinguu', 'musuko', 'ureshikatta', 'inochi', 'kimi', 'shinjiru', 'ushinau'], [
              ('{musuko}が{goukaku}したときは、どんなに{ureshikatta}ことか', 'Betapa senangnya saat anakku lulus.', 'How happy I was when my son passed.'),
              ('{kimi}に{met-ta}ときは、どんなに{ureshikatta}ことか', 'Betapa senangnya waktu ketemu kamu.', 'How happy I was when I met you.'),
              ('{inochi}は、なんと{taisetsu}なことか', 'Betapa berharganya nyawa.', 'How precious life is.'),
              ('{atsutajinguu}の{morning-t}は、なんと{quiet}なことか', 'Betapa tenangnya pagi di Kuil Atsuta.', 'How quiet mornings at Atsuta Shrine are.'),
          ])
    s.pat('ni-suginai', 'Nにすぎない',
          ('Pakai Nにすぎない untuk bilang sesuatu "cuma itu, tidak lebih".', 'Use Nにすぎない to say something is "just that, nothing more".'),
          ('Pakai にすぎない sesudah kata benda untuk arti "hanya … saja"', 'Use にすぎない after a noun to mean "merely …"'),
          ('Hanya itu', 'Merely'),
          ['guuzen', 'ichibu', 'zentai', 'nayamu', 'motomeru', 'jiyuu'], [
              ('{that}は{uwasa}にすぎません', 'Itu cuma gosip.', "That's only a rumor."),
              ('{self}は{student}にすぎません', 'Saya cuma mahasiswa.', "I'm just a student."),
              ('{that}は{guuzen}にすぎません', 'Itu cuma kebetulan.', "That's just a coincidence."),
              ('{kare}の{story-n}は{dream-n}にすぎません', 'Ceritanya cuma mimpi.', 'His story is nothing but a dream.'),
          ])
    s.pat('wo-komete', 'Nをこめて',
          ('Pakai Nをこめて untuk perasaan yang dimasukkan ke dalam sebuah tindakan.', 'Use Nをこめて for a feeling put into an action.'),
          ('Pakai をこめて sesudah kata benda perasaan untuk arti "dengan penuh …"', 'Use をこめて after a feeling noun to mean "full of …"'),
          ('Dengan penuh', 'Filled with'),
          ['omamori', 'inorimashita', 'nozomu', 'koufuku', 'seiippai', 'senaka', 'arawasu', 'enjo'], [
              ('{atsutajinguu}で{kokoro}をこめて{inorimashita}', 'Saya berdoa sepenuh hati di Kuil Atsuta.', 'I prayed with all my heart at Atsuta Shrine.'),
              ('{kokoro}をこめて{family}に{letter}を{write-masu}', 'Saya menulis surat sepenuh hati untuk keluarga.', 'I write a letter to my family with all my heart.'),
              ('{kokoro}をこめて{song}を{sing-masu}', 'Saya bernyanyi sepenuh hati.', 'I sing with all my heart.'),
              ('{kokoro}をこめて{seiippai}{effort-masu}', 'Saya berusaha sekuat tenaga sepenuh hati.', "I'll do my very best with all my heart."),
              ('{kokoro}をこめて{musuko}の{senaka}を{push-v}', 'Aku menepuk punggung anakku dengan sepenuh hati.', "I push my son's back on with all my heart."),
          ])
    return s.build()


def s4(kanji):
    s = _src(4, ('Ramalan cuaca', 'Weather forecast'), [
        W('fubuki', 'ふぶき', 'badai salju', 'snowstorm', '吹雪'),
        F('hashirimasu', 'はしります', 'berjalan, melaju', 'runs', '走ります'),
        F('tsumorimashita', 'つもりました', 'menumpuk (lampau)', 'piled up', '積もりました'),
        W('sansei', 'さんせい', 'setuju', 'agreement', '賛成'),
        F('amarimashita', 'あまりました', 'tersisa (lampau)', 'was left over', '余りました'),
        W('yosou', 'よそう', 'perkiraan', 'expectation', '予想'),
        W('utagau', 'うたがう', 'curiga, ragu', 'to doubt', '疑う'),
        W('gokai', 'ごかい', 'salah paham', 'misunderstanding', '誤解'),
        W('hitei', 'ひてい', 'menyangkal', 'denial', '否定'),
        F('hashirimasen', 'はしりません', 'tidak melaju', "doesn't run", '走りません'),
        F('tsuzuku', 'つづく', 'berlanjut', 'to continue', '続く'),
        W('chikyuu', 'ちきゅう', 'bumi', 'the Earth', '地球'),
        W('osen', 'おせん', 'polusi, pencemaran', 'pollution', '汚染'),
        W('iryou', 'いりょう', 'pelayanan medis', 'medical care', '医療'),
        W('fukushi', 'ふくし', 'kesejahteraan sosial', 'welfare', '福祉'),
        W('mitomeru', 'みとめる', 'mengakui, menyetujui', 'to admit, recognize', '認める'),
        W('hakaru', 'はかる', 'mengukur', 'to measure', '測る'),
        W('shimesu', 'しめす', 'menunjukkan', 'to show, indicate', '示す'),
        W('fusegu', 'ふせぐ', 'mencegah', 'to prevent, defend', '防ぐ'),
        W('sakeru', 'さける', 'menghindari', 'to avoid', '避ける'),
    ], kanji)
    s.pat('ni-kawatte', 'Nにかわって',
          ('Pakai Nにかわって kalau seseorang atau sesuatu menggantikan N.', 'Use Nにかわって when someone or something takes the place of N.'),
          ('Pakai にかわって sesudah kata benda untuk arti "menggantikan …"', 'Use にかわって after a noun to mean "in place of …"'),
          ('Menggantikan', 'In place of'),
          ['fubuki', 'hashirimasu', 'chikyuu', 'osen', 'iryou', 'fukushi'], [
              ('{father}にかわって{self}が{aisatsu}します', 'Saya memberi sambutan menggantikan ayah.', 'I give the greeting in place of my father.'),
              ('{boss}にかわって{self}が{happyou}します', 'Saya presentasi menggantikan bos.', 'I present in place of the boss.'),
              ('{fubuki}のため、{train}にかわって{bus}が{hashirimasu}', 'Karena badai salju, bus melaju menggantikan kereta.', 'Because of the snowstorm, buses run in place of trains.'),
              ('{mother}にかわって{older-sister}が{meal}を{make-mashita}', 'Kakak perempuan memasak menggantikan ibu.', 'My older sister cooked in place of my mother.'),
          ])
    s.pat('ni-hanshite', 'Nにはんして',
          ('Pakai Nにはんして kalau hasilnya berlawanan dengan perkiraan atau keinginan.', 'Use Nにはんして when the result goes against an expectation or wish.'),
          ('Pakai にはんして sesudah kata benda untuk arti "berlawanan dengan …"', 'Use にはんして after a noun to mean "contrary to …"'),
          ('Berlawanan dengan', 'Contrary to'),
          ['tsumorimashita', 'sansei', 'amarimashita', 'yosou', 'mitomeru', 'hakaru', 'shimesu'], [
              ('{yohou}にはんして、{snow}が{tsumorimashita}', 'Berlawanan dengan ramalan, saljunya menumpuk.', 'Contrary to the forecast, snow piled up.'),
              ('{father}の{opinion-n}にはんして、{self}は{nagoya}で{work-v}ことにしました', 'Berlawanan dengan pendapat ayah, aku memutuskan kerja di Nagoya.', "Against my father's wishes, I decided to work in Nagoya."),
              ('{yosou}にはんして、{food}が{amarimashita}', 'Berlawanan dengan perkiraan, makanannya tersisa.', 'Contrary to expectations, food was left over.'),
              ('{minna}の{sansei}にはんして、{boss}は{hantai}しました', 'Berlawanan dengan persetujuan semua, bos menolak.', 'Against everyone agreeing, the boss said no.'),
          ])
    s.pat('kagiri', 'V(kamus)かぎり',
          ('Pakai Vかぎり untuk syarat yang terus berlaku: "selama …".', 'Use Vかぎり for a condition that keeps holding: "as long as …".'),
          ('Pakai かぎり sesudah kata kerja bentuk kamus atau ない untuk arti "selama …"', 'Use かぎり after a dictionary or ない verb to mean "as long as …"'),
          ('Selama', 'As long as'),
          ['utagau', 'gokai', 'hitei', 'hashirimasen', 'tsuzuku', 'fusegu', 'sakeru'], [
              ('{fubuki}が{tsuzuku}かぎり、{bus}は{hashirimasen}', 'Selama badai salju berlanjut, bus tidak jalan.', "As long as the snowstorm lasts, the buses won't run."),
              ('{self}が{be-alive}かぎり、{kimi}は{all-right}です', 'Selama aku ada, kamu aman.', "As long as I'm here, you'll be fine."),
              ('{can-v}かぎり{effort-masu}', 'Saya akan berusaha semampu saya.', "I'll try as hard as I can."),
              ('{gokai}が{be-thing}かぎり、{kare}は{self}を{utagau}でしょう', 'Selama masih ada salah paham, dia pasti curiga padaku.', 'As long as the misunderstanding stays, he will doubt me.'),
              ('{kare}が{hitei}しないかぎり、{uwasa}は{tsuzuku}でしょう', 'Selama dia tidak menyangkal, gosipnya akan terus ada.', "As long as he doesn't deny it, the rumor will go on."),
          ])
    return s.build()


def s5(kanji):
    s = _src(5, ('Rasa Nagoya', 'Nagoya flavors'), [
        W('moorningu', 'モーニング', 'paket sarapan kafe', 'cafe breakfast set'),
        W('tebasaki', 'てばさき', 'sayap ayam goreng', 'fried chicken wings', '手羽先'),
        W('kemuri', 'けむり', 'asap', 'smoke', '煙'),
        W('shurui', 'しゅるい', 'jenis', 'kind, type', '種類'),
        W('shokudou', 'しょくどう', 'kantin', 'cafeteria', '食堂'),
        W('kikou', 'きこう', 'iklim', 'climate', '気候'),
        W('misokatsu', 'みそカツ', 'katsu saus miso', 'miso cutlet'),
        W('tekitou', 'てきとう', 'tepat, sesuai; asal-asalan', 'suitable, appropriate; careless', '適当'),
        W('kansei', 'かんせい', 'selesai dibuat', 'completion', '完成'),
        W('menyuu', 'メニュー', 'menu', 'menu'),
        W('karorii', 'カロリー', 'kalori', 'calories'),
        F('owarimashita', 'おわりました', 'berakhir', 'ended', '終わりました'),
        F('herimashita', 'へりました', 'berkurang', 'decreased', '減りました'),
        W('nougyou', 'のうぎょう', 'pertanian', 'agriculture', '農業'),
        W('seisan', 'せいさん', 'produksi', 'production', '生産'),
        W('inaka', 'いなか', 'pedesaan, kampung', 'countryside', '田舎'),
        W('sangyou', 'さんぎょう', 'industri', 'industry', '産業'),
        W('kougyou', 'こうぎょう', 'manufaktur, perindustrian', 'manufacturing industry', '工業'),
        W('yunyuu', 'ゆにゅう', 'impor', 'import', '輸入'),
        W('tamotsu', 'たもつ', 'menjaga agar tetap', 'to maintain, keep', '保つ'),
        W('enerugi', 'エネルギー', 'energi', 'energy'),
    ], kanji)
    s.pat('mono-dakara', '〜ものだから',
          ('Pakai 〜ものだから untuk alasan pribadi, sering sambil membela diri.', 'Use 〜ものだから for a personal reason, often as an excuse.'),
          ('Pakai ものだから sesudah bentuk biasa untuk arti "soalnya …"', 'Use ものだから after the plain form to mean "you see, …"'),
          ('Soalnya', 'You see'),
          ['moorningu', 'tebasaki', 'kemuri', 'shurui', 'nougyou', 'seisan', 'inaka'], [
              ('{moorningu}が{cheap}ものだから、{every-day}{kissaten}に{go-masu}', 'Soalnya paket sarapannya murah, aku ke kafe tiap hari.', 'The breakfast set is so cheap, I go to the cafe every day.'),
              ('{tebasaki}が{delicious}ものだから、{tabesugimashita}', 'Soalnya sayap ayamnya enak, aku makan kebanyakan.', 'The wings were so good, I ate too much.'),
              ('{kemuri}が{many-a}ものだから、{window}を{open-tr}ことにしました', 'Soalnya asapnya banyak, aku putuskan buka jendela.', 'There was so much smoke, I decided to open the window.'),
              ('{shurui}が{many-a}ものだから、{erabu-v}のに{hours-time}がかかりました', 'Soalnya jenisnya banyak, milihnya lama.', 'There were so many kinds, choosing took a while.'),
          ])
    s.pat('hanmen', '〜はんめん',
          ('Pakai 〜はんめん untuk dua sisi yang berlawanan dari satu hal.', 'Use 〜はんめん for two opposite sides of one thing.'),
          ('Pakai はんめん sesudah bentuk biasa (kata sifat な memakai な) untuk arti "di sisi lain …"', 'Use はんめん after the plain form (な adjectives keep な) to mean "on the other hand …"'),
          ('Di sisi lain', 'On the other hand'),
          ['shokudou', 'kikou', 'misokatsu', 'tekitou', 'karorii', 'sangyou', 'kougyou'], [
              ('{shokudou}は{cheap}はんめん、{shurui}が{few-a}です', 'Kantinnya murah, tapi di sisi lain jenis menunya sedikit.', 'The cafeteria is cheap, but on the other hand there are few choices.'),
              ('{nagoya}の{kikou}は、{summer}が{hot-weather}はんめん、{winter}は{cold-weather}です', 'Iklim Nagoya panas di musim panas, tapi dingin di musim dingin.', "Nagoya's climate is hot in summer, but cold in winter."),
              ('{misokatsu}は{delicious}はんめん、{karorii}が{expensive}です', 'Katsu miso enak, tapi di sisi lain kalorinya tinggi.', 'Miso cutlet is tasty, but on the other hand high in calories.'),
              ('{kare}は{interesting}はんめん、{tekitou}なところがあります', 'Dia seru, tapi di sisi lain agak asal-asalan.', "He's fun, but on the other hand a bit careless."),
          ])
    s.pat('ippou-de', '〜いっぽうで',
          ('Pakai 〜いっぽうで untuk dua hal yang berjalan bersamaan atau berbeda arah.', 'Use 〜いっぽうで for two things happening side by side or going opposite ways.'),
          ('Pakai いっぽうで sesudah bentuk biasa untuk arti "sementara itu …"', 'Use いっぽうで after the plain form to mean "while …"'),
          ('Sementara itu', 'While'),
          ['kansei', 'menyuu', 'owarimashita', 'herimashita', 'yunyuu', 'tamotsu', 'enerugi'], [
              ('{kare}は{tabako}を{suwanai}いっぽうで、{osake}は{often}{drink-masu}', 'Dia tidak merokok, sementara itu sering minum alkohol.', "He doesn't smoke, while he drinks a lot."),
              ('{new}{menyuu}が{kansei}したいっぽうで、{old}{menyuu}は{owarimashita}', 'Menu baru selesai dibuat, sementara menu lama berakhir.', 'While the new menu was finished, the old one ended.'),
              ('{kissaten}が{fueru-v}いっぽうで、{shokudou}は{herimashita}', 'Kafe bertambah, sementara kantin berkurang.', 'While cafes are increasing, cafeterias have decreased.'),
              ('{misokatsu}は{ninki}があるいっぽうで、{dislike-na}な{person}もいます', 'Katsu miso populer, tapi ada juga yang tidak suka.', 'Miso cutlet is popular, while some people dislike it.'),
          ])
    return s.build()


def s6(kanji):
    s = _src(6, ('Jalan-jalan di Osu', 'Strolling Osu'), [
        W('oosu', 'おおす', 'Osu (kawasan belanja)', 'Osu (shopping district)', '大須'),
        W('nukemichi', 'ぬけみち', 'jalan pintas', 'shortcut', '抜け道'),
        F('aruite', 'あるいて', 'berjalan kaki', 'on foot', '歩いて'),
        W('sugosu', 'すごす', 'menghabiskan waktu', 'to spend time', '過ごす'),
        W('ikutsuka', 'いくつか', 'beberapa', 'several', '幾つか'),
        W('tensai', 'てんさい', 'jenius', 'genius', '天才'),
        F('iwaremashita', 'いわれました', 'dibilang', 'was told', '言われました'),
        F('kaimono-suru', 'かいものする', 'berbelanja', 'to shop', '買い物する'),
        F('tsukimashita', 'つきました', 'sampai', 'arrived', '着きました'),
        F('kiita', 'きいた', 'bertanya (lampau)', 'asked', '聞いた'),
        W('shimin', 'しみん', 'warga kota', 'city residents', '市民'),
        W('shisetsu', 'しせつ', 'fasilitas umum', 'facility', '施設'),
        W('hanni', 'はんい', 'jangkauan, rentang', 'range, scope', '範囲'),
        W('tonikaku', 'とにかく', 'bagaimanapun juga, pokoknya', 'anyway, anyhow'),
        W('mitsukeru', 'みつける', 'menemukan', 'to find', '見つける'),
        W('kotaeru', 'こたえる', 'menjawab', 'to answer', '答える'),
        W('shiyakusho', 'しやくしょ', 'kantor balai kota', 'city hall', '市役所'),
        W('jichitai', 'じちたい', 'pemerintah daerah', 'local government', '自治体'),
        W('shinsei', 'しんせい', 'pengajuan resmi', 'formal application', '申請'),
        W('shoumei', 'しょうめい', 'pembuktian, bukti resmi', 'proof, certification', '証明'),
    ], kanji)
    s.pat('kurai-nara', '〜くらいなら',
          ('Pakai 〜くらいなら untuk pilihan yang tidak disukai: "daripada …, mending …".', 'Use 〜くらいなら for an option you dislike: "rather than …, better to …".'),
          ('Pakai くらいなら sesudah kata kerja bentuk kamus, lalu pilihan yang lebih baik', 'Use くらいなら after a dictionary verb, then the better choice'),
          ('Daripada', 'Rather than'),
          ['oosu', 'nukemichi', 'aruite', 'shimin', 'shisetsu', 'hanni', 'tonikaku'], [
              ('{train}を{wait-v}くらいなら、{aruite}{go-masu}', 'Daripada nunggu kereta, mending jalan kaki.', "Rather than wait for the train, I'll walk."),
              ('{expensive}{shop}で{buy-v}くらいなら、{oosu}で{buy-v}ほうがいいです', 'Daripada beli di toko mahal, mending beli di Osu.', "Rather than buy at a pricey shop, it's better to buy in Osu.",
               ['{expensive}{shop}で{buy-v}くらいなら、{oosu}で{buy-v}方がいいです']),
              ('{road}が{komu-v}くらいなら、{nukemichi}を{use-v}ほうがいいです', 'Daripada jalannya macet, mending lewat jalan pintas.', 'Rather than sit in traffic, better take the shortcut.',
               ['{road}が{komu-v}くらいなら、{nukemichi}を{use-v}方がいいです']),
              ('{uso}をつくくらいなら、{nanimo}{iwanai}ほうがいいです', 'Daripada bohong, mending tidak bilang apa-apa.', "Rather than lie, it's better to say nothing."),
          ])
    s.pat('ta-tokoro', 'Vたところ',
          ('Pakai Vたところ untuk hasil yang ketahuan setelah mencoba sesuatu.', 'Use Vたところ for a result you find after doing something.'),
          ('Pakai ところ sesudah kata kerja bentuk た untuk arti "setelah …, ternyata"', 'Use ところ after the た form to mean "when I did …, it turned out"'),
          ('Ternyata', 'It turned out'),
          ['sugosu', 'ikutsuka', 'iwaremashita', 'tsukimashita', 'kiita', 'mitsukeru', 'kotaeru'], [
              ('{nukemichi}をとおったところ、{hayaku}{oosu}に{tsukimashita}', 'Waktu lewat jalan pintas, ternyata cepat sampai di Osu.', 'When I took the shortcut, I reached Osu right away.',
               ['{nukemichi}を通ったところ、{hayaku}{oosu}に{tsukimashita}']),
              ('{kami-hair}を{kitta}ところ、{older-brother}に{nite-iru}と{iwaremashita}', 'Waktu potong rambut, ternyata aku dibilang mirip kakak.', 'When I cut my hair, I was told I look like my brother.'),
              ('{shop}の{person}に{kiita}ところ、{ikutsuka}{teach-te}くれました', 'Waktu tanya ke penjaga toko, ternyata dia kasih tahu beberapa.', 'When I asked the shop staff, they told me several.'),
              ('{oosu}で{one-day}{sugosu}ことにしたところ、{fun-past}', 'Waktu aku memutuskan seharian di Osu, ternyata seru.', 'When I spent a whole day in Osu, it was fun.'),
          ])
    s.pat('hodo-wa-nai', '〜ほどではない',
          ('Pakai 〜ほどではない untuk bilang tingkatnya tidak setinggi itu.', "Use 〜ほどではない to say it's not as much as that."),
          ('Pakai ほどではない sesudah kata benda atau bentuk biasa untuk arti "tidak sampai …"', 'Use ほどではない after a noun or plain form to mean "not to the point of …"'),
          ('Tidak sampai', 'Not so much'),
          ['tensai', 'kaimono-suru', 'shiyakusho', 'jichitai', 'shinsei', 'shoumei'], [
              ('{cold-weather}けど、{coat-n}を{wear-v}ほどではありません', 'Dingin, tapi tidak sampai harus pakai mantel.', "It's cold, but not enough for a coat."),
              ('{kare}は{japanese-lang}が{skilled}だけど、{tensai}ほどではありません', 'Bahasa Jepangnya bagus, tapi tidak sampai jenius.', "His Japanese is good, but he's no genius."),
              ('{oosu}は{kaimono-suru}のに{convenient}だけど、{every-day}{go-v}ほどではありません', 'Osu enak buat belanja, tapi tidak sampai tiap hari ke sana.', "Osu is great for shopping, but not enough to go every day."),
              ('{tsukareta}けど、{rest-v}ほどではありません', 'Capek, tapi tidak sampai perlu istirahat.', "I'm tired, but not enough to need a break."),
          ])
    return s.build()


def s7(kanji):
    s = _src(7, ('Belanja di Osu', 'Shopping in Osu'), [
        W('manekineko', 'まねきねこ', 'kucing pemanggil rezeki', 'beckoning cat', '招き猫'),
        W('taiyou', 'たいよう', 'matahari', 'the sun', '太陽'),
        W('mazushii', 'まずしい', 'miskin', 'poor', '貧しい'),
        W('kanemochi', 'かねもち', 'orang kaya', 'rich person', '金持ち'),
        W('obakeyashiki', 'おばけやしき', 'rumah hantu', 'haunted house'),
        W('kyoufu', 'きょうふ', 'ketakutan', 'fear', '恐怖'),
        W('shoutai', 'しょうたい', 'undangan', 'invitation', '招待'),
        F('ogotte', 'おごって', 'mentraktir', 'treating (someone)'),
        W('ousama', 'おうさま', 'raja', 'king', '王様'),
        W('fuzai', 'ふざい', 'tidak ada di tempat', 'being out', '不在'),
        W('daku', 'だく', 'menggendong, memeluk', 'to hold, hug', '抱く'),
        W('keiki', 'けいき', 'kondisi ekonomi, bisnis', 'business climate', '景気'),
        W('fukyou', 'ふきょう', 'lesu ekonomi, resesi', 'recession', '不況'),
        W('shougyou', 'しょうぎょう', 'perdagangan, niaga', 'commerce', '商業'),
        W('hoshou', 'ほしょう', 'jaminan, garansi', 'guarantee, warranty', '保証'),
        W('ukeru', 'うける', 'menerima, mengikuti', 'to receive, take', '受ける'),
        W('kazoeru', 'かぞえる', 'menghitung', 'to count', '数える'),
        W('houritsu', 'ほうりつ', 'hukum, undang-undang', 'law', '法律'),
        W('gimu', 'ぎむ', 'kewajiban', 'duty, obligation', '義務'),
        W('kyoka', 'きょか', 'izin', 'permission', '許可'),
        W('shounin-approval', 'しょうにん', 'persetujuan resmi', 'approval', '承認'),
    ], kanji)
    s.pat('dokoro-ka', '〜どころか',
          ('Pakai 〜どころか kalau kenyataannya jauh berbeda, bahkan kebalikannya.', 'Use 〜どころか when reality is far off, even the opposite.'),
          ('Pakai どころか sesudah kata benda atau bentuk biasa untuk arti "bukannya …, malah …"', 'Use どころか after a noun or plain form to mean "far from …"'),
          ('Bukannya, malah', 'Far from'),
          ['taiyou', 'mazushii', 'kanemochi', 'obakeyashiki', 'kyoufu', 'keiki', 'fukyou'], [
              ('{koutsuuhi}は{cheap}どころか、{shinkansen}より{expensive}です', 'Ongkos transportnya bukannya murah, malah lebih mahal dari shinkansen.', 'Far from cheap, the fare costs more than the shinkansen.'),
              ('{taiyou}が{leave-v}どころか、{rain}が{furidashimashita}', 'Bukannya matahari keluar, malah hujan turun.', 'Far from the sun coming out, it started to rain.'),
              ('{kare}は{mazushii}どころか、{kanemochi}です', 'Dia bukannya miskin, malah kaya.', "Far from poor, he's rich."),
              ('{obakeyashiki}は{kyoufu}どころか、{was-interesting}です', 'Rumah hantunya bukannya bikin takut, malah lucu.', 'Far from scary, the haunted house was fun.'),
          ])
    s.pat('bakari-ka', 'Nばかりか',
          ('Pakai Nばかりか untuk menambah hal yang lebih jauh: "bukan cuma …, bahkan …".', 'Use Nばかりか to add something further: "not only …, even …".'),
          ('Pakai ばかりか sesudah kata benda atau bentuk biasa untuk arti "bukan cuma …"', 'Use ばかりか after a noun or plain form to mean "not only …"'),
          ('Bukan cuma', 'Not only'),
          ['manekineko', 'shoutai', 'ogotte', 'shougyou', 'hoshou', 'ukeru', 'kazoeru'], [
              ('{oosu}は{cheap}ばかりか、{shurui}も{many-a}です', 'Osu bukan cuma murah, jenis barangnya juga banyak.', 'Osu is not only cheap, it has lots of variety too.'),
              ('{kare}は{self}を{shoutai}してくれたばかりか、{meal}も{ogotte}くれました', 'Dia bukan cuma mengundangku, makannya juga dia traktir.', 'Not only did he invite me, he treated me to dinner.'),
              ('{manekineko}は{cute}ばかりか、{koufuku}も{call-v}そうです', 'Kucing pemanggil rezeki bukan cuma lucu, katanya juga membawa kebahagiaan.', 'Beckoning cats are not only cute, they say they bring happiness.'),
              ('{oosu}は{japanese}ばかりか、{foreigner}にも{ninki}があります', 'Osu populer bukan cuma bagi orang Jepang, orang asing juga.', 'Osu is popular not only with Japanese people but foreigners too.'),
          ])
    s.pat('ni-shitemo', 'Nにしても',
          ('Pakai Nにしても untuk bilang "biarpun begitu, tetap …".', 'Use Nにしても to say "even so, still …".'),
          ('Pakai にしても sesudah kata benda atau bentuk biasa untuk arti "biarpun …"', 'Use にしても after a noun or plain form to mean "even if …"'),
          ('Biarpun', 'Even if'),
          ['ousama', 'fuzai', 'daku', 'houritsu', 'gimu', 'kyoka', 'shounin-approval'], [
              ('{ousama}にしても、{rule-n}は{keep-rule}べきです', 'Biarpun raja, aturan harus ditaati.', 'Even a king has to follow the rules.'),
              ('{busy}にしても、{contact-n}は{want-thing}です', 'Biarpun sibuk, saya tetap ingin dikabari.', "Even if you're busy, I'd like a message."),
              ('{child}を{daku}にしても、{luggage}が{many-a}と{tough-na}です', 'Biarpun cuma gendong anak, kalau barangnya banyak repot.', "Even just holding a child, it's tough with lots of bags."),
              ('{buy-v}にしても、{price-n}を{kakunin-suru}ほうがいいです', 'Biarpun mau beli, cek harganya dulu.', 'Even if you buy it, check the price first.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Menara TV', 'The TV tower'), [
        W('terebitou', 'テレビとう', 'menara TV', 'TV tower', 'テレビ塔'),
        W('bangumi', 'ばんぐみ', 'acara TV', 'TV program', '番組'),
        W('shutsuen', 'しゅつえん', 'tampil (di acara)', 'appearance (on a show)', '出演'),
        W('kyoushi', 'きょうし', 'guru', 'teacher', '教師'),
        W('housou', 'ほうそう', 'siaran', 'broadcast', '放送'),
        W('butai', 'ぶたい', 'panggung', 'stage', '舞台'),
        W('toho', 'とほ', 'jalan kaki', 'on foot', '徒歩'),
        W('kane-bell', 'かね', 'lonceng', 'bell', '鐘', new_sense=True),
        W('narasu', 'ならす', 'membunyikan', 'to ring, sound', '鳴らす'),
        F('odorokimashita', 'おどろきました', 'kaget', 'was surprised', '驚きました'),
        W('kyouiku', 'きょういく', 'pendidikan', 'education', '教育'),
        W('shakai', 'しゃかい', 'masyarakat', 'society', '社会'),
        W('yameru', 'やめる', 'berhenti, mengundurkan diri', 'to quit, resign', '辞める'),
        W('senkyo', 'せんきょ', 'pemilihan umum', 'election', '選挙'),
        W('touhyou', 'とうひょう', 'pemungutan suara', 'voting', '投票'),
        W('borantia', 'ボランティア', 'relawan', 'volunteer'),
        W('katsudou', 'かつどう', 'aktivitas, kegiatan', 'activity', '活動'),
        W('jiken', 'じけん', 'peristiwa, kasus', 'incident, case', '事件'),
        W('keisatsu', 'けいさつ', 'polisi', 'police', '警察'),
        W('ou', 'おう', 'mengejar', 'to chase', '追う'),
    ], kanji)
    s.pat('ni-shiro', 'Nにしろ',
          ('Pakai Nにしろ … Nにしろ untuk dua pilihan yang hasilnya sama.', 'Use Nにしろ … Nにしろ for two options with the same result.'),
          ('Pakai にしろ sesudah kata benda atau bentuk biasa untuk arti "baik … maupun …"', 'Use にしろ after a noun or plain form to mean "whether … or …"'),
          ('Baik … maupun', 'Whether … or'),
          ['terebitou', 'bangumi', 'shutsuen', 'kyoushi', 'kyouiku', 'shakai', 'yameru'], [
              ('{kyoushi}にしろ{pupil}にしろ、{rule-n}は{same}です', 'Baik guru maupun murid, aturannya sama.', "Whether teacher or student, the rules are the same."),
              ('{bangumi}に{shutsuen}するにしろ{shinai}にしろ、{contact-n}をください', 'Mau tampil di acara atau tidak, kabari ya.', "Whether you appear on the show or not, let me know."),
              ('{adult}にしろ{child}にしろ、{chiketto}が{hitsuyou}です', 'Baik dewasa maupun anak, perlu tiket.', 'Whether adult or child, you need a ticket.'),
              ('{summer}にしろ{winter}にしろ、{terebitou}は{kankoukyaku}が{many-a}です', 'Baik musim panas maupun dingin, Menara TV ramai turis.', 'Summer or winter, the TV tower has lots of tourists.'),
          ])
    s.pat('muki', 'Nむき',
          ('Pakai Nむき untuk sesuatu yang sifatnya cocok bagi N.', 'Use Nむき for something naturally suited to N.'),
          ('Pakai むき sesudah kata benda untuk arti "cocok untuk …"', 'Use むき after a noun to mean "suited for …"'),
          ('Cocok untuk', 'Suited for'),
          ['housou', 'toho', 'senkyo', 'touhyou', 'borantia', 'katsudou'], [
              ('{this-n}{room}は{hitorigurashi}むきです', 'Kamar ini cocok untuk tinggal sendiri.', 'This room is suited for living alone.'),
              ('{this-n}{koosu}は{toho}の{kankoukyaku}むきです', 'Rute ini cocok untuk turis yang jalan kaki.', 'This route is suited for tourists on foot.'),
              ('{this-n}{shoes}は{long}{sanpo-n}むきです', 'Sepatu ini cocok untuk jalan-jalan jauh.', 'These shoes are suited for long walks.'),
              ('{this-n}{shop}は{quiet}で{benkyou}むきです', 'Toko ini tenang dan cocok untuk belajar.', 'This shop is quiet and suited for studying.'),
          ])
    s.pat('to-wa', 'Nとは',
          ('Pakai Nとは untuk menjelaskan arti, atau untuk rasa kaget "tak disangka".', 'Use Nとは to define a word, or for surprise: "who knew".'),
          ('Pakai とは sesudah kata benda atau bentuk biasa untuk arti "yang dimaksud … adalah" atau "tak disangka"', 'Use とは after a noun or plain form to mean "… means" or "to think that …"'),
          ('Tak disangka', 'To think that'),
          ['butai', 'kane-bell', 'narasu', 'odorokimashita', 'jiken', 'keisatsu', 'ou'], [
              ('{housou}とは、{tv}や{rajio}で{tsutaeru-v}ことです', 'Siaran adalah menyampaikan lewat TV atau radio.', 'Broadcasting means sending things out over TV or radio.'),
              ('{kimi}が{bangumi}に{shutsuen}するとは、{odorokimashita}', 'Tak disangka kamu tampil di acara TV, aku kaget.', "To think you'd be on TV, I was surprised."),
              ('{butai}とは、{shutsuen}する{person}が{stand-v}{place-n}のことです', 'Panggung adalah tempat orang yang tampil berdiri.', 'A stage is where performers stand.'),
              ('{terebitou}で{kane-bell}を{narasu}とは、{odorokimashita}', 'Tak disangka bisa membunyikan lonceng di Menara TV, aku kaget.', 'To think I got to ring a bell at the TV tower, I was surprised.'),
          ])
    return s.build()
