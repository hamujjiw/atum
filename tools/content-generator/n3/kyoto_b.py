"""Kyoto (N3) Paw sumber 9–16: bahasa halus, dugaan, perasaan, cuaca, Gion Matsuri, toko suvenir, kerja, pamitan."""
from n4.common import form as F, n4_word as W
from n3.kyoto_a import _src


def s9(kanji):
    s = _src(9, ('Bahasa halus Kyoto', 'Polite Kyoto speech'), [
        W('kyoukotoba', 'きょうことば', 'dialek Kyoto', 'Kyoto dialect', '京ことば'),
        W('minna', 'みんな', 'semua orang', 'everyone', '皆'),
        W('erai', 'えらい', 'hebat, berkedudukan tinggi', 'important, great', '偉い'),
        W('bubuzuke', 'ぶぶづけ', 'nasi siram teh ala Kyoto', 'Kyoto rice in tea'),
        W('rikai', 'りかい', 'pemahaman', 'understanding', '理解'),
        W('shoujiki', 'しょうじき', 'jujur', 'honest', '正直'),
        W('hantai', 'はんたい', 'menentang, berlawanan', 'opposed', '反対'),
        F('dekita', 'できた', 'bisa (lampau)', 'could'),
        W('gouriteki', 'ごうりてき', 'rasional, masuk akal', 'rational', '合理的'),
        W('reigi', 'れいぎ', 'tata krama, sopan santun', 'manners, etiquette', '礼儀'),
        W('nichijouteki', 'にちじょうてき', 'sehari-hari', 'everyday', '日常的'),
        W('sahou', 'さほう', 'etika, adab', 'etiquette', '作法'),
        W('kigaru', 'きがる', 'santai, tanpa sungkan', 'carefree, casual', '気軽'),
        W('taido', 'たいど', 'sikap', 'attitude', '態度'),
        W('tekisetsu', 'てきせつ', 'tepat, sesuai', 'appropriate', '適切'),
        W('komakai', 'こまかい', 'halus, rinci', 'fine, detailed', '細かい'),
        W('shitsurei', 'しつれい', 'tidak sopan, permisi', 'rudeness', '失礼'),
        W('sunao', 'すなお', 'polos, penurut', 'obedient, candid', '素直'),
        W('kihonteki', 'きほんてき', 'mendasar, pokok', 'basic, fundamental', '基本的'),
    ], kanji)
    s.pat('towa-kagiranai', '〜とはかぎらない',
          ('Pakai 〜とはかぎらない untuk bilang sesuatu belum tentu benar.', 'Use 〜とはかぎらない to say something is not always true.'),
          ('Pakai とはかぎりません sesudah kalimat biasa untuk arti "belum tentu …"', 'Use とはかぎりません after a plain clause to mean "not necessarily …"'),
          ('Belum tentu', 'Not necessarily'),
          ['kyoukotoba', 'minna', 'erai', 'gouriteki', 'reigi', 'nichijouteki'], [
              ('{kyoto}の{person}が{minna}{kyoukotoba}を{speak-v}とはかぎりません', 'Belum tentu semua orang Kyoto bicara dialek Kyoto.', 'Not everyone in Kyoto speaks the Kyoto dialect.'),
              ('{famous}な{shop}が{delicious}とはかぎりません', 'Toko terkenal belum tentu enak.', "A famous shop isn't necessarily good."),
              ('{erai}{person}が{kind-na}とはかぎりません', 'Orang berkedudukan tinggi belum tentu baik hati.', "Important people aren't always kind."),
              ('{expensive}{thing-n}が{good}とはかぎりません', 'Barang mahal belum tentu bagus.', "Expensive things aren't always good."),
              ('{japanese}が{minna}{sadou}を{shitteiru}とはかぎりません', 'Belum tentu semua orang Jepang tahu upacara teh.', "Not every Japanese person knows the tea ceremony."),
          ])
    s.pat('to-iu-yori', '〜というより',
          ('Pakai N1というよりN2 kalau N2 lebih tepat untuk menggambarkan sesuatu dibanding N1.', 'Use N1というよりN2 when N2 describes it better than N1.'),
          ('Pakai というより untuk arti "lebih tepatnya …, bukan …"', 'Use というより to mean "more … than …"'),
          ('Lebih tepatnya', 'More like'),
          ['bubuzuke', 'sahou', 'kigaru', 'taido', 'tekisetsu', 'komakai'], [
              ('{kyoukotoba}は{hougen}というより{bunka}です', 'Dialek Kyoto itu lebih tepatnya budaya, bukan sekadar dialek.', 'The Kyoto dialect is more a culture than a dialect.'),
              ('{bubuzuke}は{cooking}というより{aisatsu}です', 'Bubuzuke itu lebih tepatnya salam, bukan masakan.', 'Bubuzuke is more a greeting than a dish.'),
              ('{kare}は{friend}というより{family}です', 'Dia lebih tepatnya keluarga, bukan teman.', "He's more family than a friend."),
              ('{today}は{cool}というより{cold-weather}です', 'Hari ini lebih tepatnya dingin, bukan sejuk.', "Today is more cold than cool."),
              ('{here}は{shop}というより{house}です', 'Tempat ini lebih tepatnya rumah, bukan toko.', "This place is more a home than a shop."),
          ])
    s.pat('kara-to-itte', '〜からといって',
          ('Pakai 〜からといって untuk bilang satu alasan saja belum cukup untuk menarik kesimpulan.', 'Use 〜からといって to say one reason alone does not justify a conclusion.'),
          ('Pakai からといって sesudah kalimat biasa untuk arti "hanya karena …, bukan berarti …"', 'Use からといって after a plain clause to mean "just because …"'),
          ('Hanya karena', 'Just because'),
          ['rikai', 'shoujiki', 'hantai', 'dekita', 'shitsurei', 'sunao', 'kihonteki'], [
              ('{rikai}{dekita}からといって{hanaseru}わけではありません', 'Hanya karena sudah paham, bukan berarti bisa bicara.', "Just because you understand doesn't mean you can speak."),
              ('{expensive}からといって{delicious}わけではありません', 'Hanya karena mahal, bukan berarti enak.', "Just because it's expensive doesn't mean it's good."),
              ('{shoujiki}だからといって何でも{say-v}わけではありません', 'Jujur bukan berarti semua hal diucapkan.', "Just because you're honest doesn't mean you say everything.",
               ['{shoujiki}だからといってなんでも{say-v}わけではありません']),
              ('{hantai}だからといって{dislike-na}なわけではありません', 'Hanya karena menentang, bukan berarti benci.', "Just because I disagree doesn't mean I dislike it."),
              ('{station}に{near-a}からといって{convenient}とはかぎりません', 'Hanya karena dekat stasiun, belum tentu praktis.', "Just because it's near the station doesn't mean it's convenient."),
          ])
    return s.build()


def s10(kanji):
    s = _src(10, ('Dugaan di Fushimi', 'Guesses at Fushimi'), [
        W('fushimiinari', 'ふしみいなり', 'Fushimi Inari', 'Fushimi Inari'),
        W('torii', 'とりい', 'gerbang torii', 'torii gate', '鳥居'),
        W('kitsune', 'きつね', 'rubah', 'fox'),
        F('machigaeta', 'まちがえた', 'salah (lampau)', 'got wrong', '間違えた'),
        W('uso', 'うそ', 'bohong', 'lie'),
        W('kowai', 'こわい', 'seram, takut', 'scary', '怖い'),
        W('hi-day', 'ひ', 'hari', 'day', new_sense=True),
        W('sagasu', 'さがす', 'mencari', 'to look for', '探す'),
        F('sagashite-iru', 'さがしている', 'sedang mencari', 'looking for', '探している'),
        W('kanashii', 'かなしい', 'sedih', 'sad', '悲しい'),
        F('aruita', 'あるいた', 'berjalan (lampau)', 'walked', '歩いた'),
        W('negai', 'ねがい', 'permohonan, doa', 'wish, request', '願い'),
        W('daitai', 'だいたい', 'kira-kira, umumnya', 'mostly, roughly', '大体'),
        W('yahari', 'やはり', 'memang, ternyata juga', 'as expected, after all'),
        W('touzen', 'とうぜん', 'wajar, tentu saja', 'natural, of course', '当然'),
        W('hotondo', 'ほとんど', 'hampir semuanya', 'almost all'),
        W('sukunakutomo', 'すくなくとも', 'setidaknya', 'at least', '少なくとも'),
        W('osoraku', 'おそらく', 'barangkali, kemungkinan besar', 'perhaps, likely', '恐らく'),
        W('ayashii', 'あやしい', 'mencurigakan', 'suspicious', '怪しい'),
        W('okashii', 'おかしい', 'lucu, aneh', 'funny, strange'),
    ], kanji)
    s.pat('ni-chigainai', '〜にちがいない',
          ('Pakai 〜にちがいない untuk dugaan yang sangat yakin.', 'Use 〜にちがいない for a guess you are very sure of.'),
          ('Pakai にちがいありません sesudah kalimat biasa atau kata benda untuk arti "pasti …"', 'Use にちがいありません after a plain clause or noun to mean "must be …"'),
          ('Pasti begitu', 'Must be'),
          ['fushimiinari', 'torii', 'kitsune', 'machigaeta', 'negai', 'daitai', 'yahari'], [
              ('{torii}が{many}あるから{fushimiinari}にちがいありません', 'Banyak gerbang torii, jadi pasti ini Fushimi Inari.', 'There are so many torii gates, so this must be Fushimi Inari.'),
              ('{kitsune}の{picture-n}があるから{shrine}にちがいありません', 'Ada gambar rubah, jadi pasti ini kuil Shinto.', "There's a fox picture, so it must be a shrine."),
              ('{road}を{machigaeta}にちがいありません', 'Pasti saya salah jalan.', 'I must have taken the wrong road.'),
              ('{kare}は{tsukareta}にちがいありません', 'Dia pasti capek.', 'He must be tired.'),
              ('{over-n}{person}は{maiko}にちがいありません', 'Orang itu pasti maiko.', 'That person must be a maiko.'),
          ])
    s.pat('ni-kimatteiru', '〜にきまっている',
          ('Pakai 〜にきまっている untuk hal yang menurutmu sudah jelas pasti, nada santai.', 'Use 〜にきまっている for something you think is obviously true, in a casual tone.'),
          ('Pakai にきまっています sesudah kalimat biasa atau kata benda untuk arti "sudah pasti …"', 'Use にきまっています after a plain clause or noun to mean "of course …"'),
          ('Sudah jelas', 'Of course'),
          ['uso', 'kowai', 'hi-day', 'touzen', 'hotondo', 'sukunakutomo'], [
              ('{that-n}{story-n}は{uso}にきまっています', 'Cerita itu sudah pasti bohong.', 'That story is obviously a lie.'),
              ('{night}の{mountain}は{kowai}にきまっています', 'Gunung di malam hari sudah pasti seram.', 'Mountains at night are scary, of course.'),
              ('{matsuri}の{hi-day}は{kondeiru}にきまっています', 'Hari festival sudah pasti ramai.', "It's bound to be crowded on festival day.",
               ['{matsuri}の日は{kondeiru}にきまっています']),
              ('{matcha}の{wagashi}は{delicious}にきまっています', 'Kue Jepang rasa matcha sudah pasti enak.', 'Matcha sweets are delicious, of course.'),
              ('{shuumatsu}は{kankoukyaku}が{many-a}にきまっています', 'Akhir pekan sudah pasti banyak wisatawan.', 'Weekends are bound to be full of tourists.'),
          ])
    s.pat('ki-ga-suru', '〜きがする',
          ('Pakai 〜きがする untuk perasaan atau firasat yang belum pasti.', 'Use 〜きがする for a feeling or hunch you are not sure of.'),
          ('Pakai きがします sesudah kalimat biasa untuk arti "rasanya …"', 'Use きがします after a plain clause to mean "I feel like …"'),
          ('Rasanya begitu', 'I have a feeling'),
          ['sagasu', 'sagashite-iru', 'kanashii', 'aruita', 'osoraku', 'ayashii', 'okashii'], [
              ('{this-n}{road}は{front}にも{aruita}きがします', 'Rasanya jalan ini pernah saya lewati.', 'I feel like I have walked this road before.',
               ['{this-n}{road}は{front}にも{aruita}気がします']),
              ('{who}かが{self}を{sagashite-iru}きがします', 'Rasanya ada yang sedang mencari saya.', 'I have a feeling someone is looking for me.',
               ['{who}かが{self}を{sagashite-iru}気がします']),
              ('{kanashii}{dream-n}を{see-ta}きがします', 'Rasanya saya mimpi sedih.', 'I feel like I had a sad dream.',
               ['{kanashii}{dream-n}を{see-ta}気がします']),
              ('{today}は{something}{good}ことがあるきがします', 'Rasanya hari ini akan ada hal baik.', 'I have a feeling something good will happen today.'),
              ('{kagi}を{sagasu}より{new}のを{buy-v}ほうが{fast-a}きがします', 'Rasanya lebih cepat beli baru daripada mencari kunci.', 'I feel like buying a new key is faster than looking for it.'),
          ])
    return s.build()


def s11(kanji):
    s = _src(11, ('Perasaan meluap', 'Strong feelings'), [
                W('kinchou', 'きんちょう', 'gugup', 'nervousness', '緊張'),
        F('kininatte', 'きになって', 'kepikiran (bentuk て)', 'on your mind (te form)', '気になって'),
        F('warawazuni', 'わらわずに', 'tanpa tertawa', 'without laughing', '笑わずに'),
        W('warau', 'わらう', 'tertawa', 'to laugh', '笑う'),
                F('nakazuni', 'なかずに', 'tanpa menangis', 'without crying', '泣かずに'),
        W('ozashiki', 'おざしき', 'ruang tatami tamu', 'tatami guest room', 'お座敷'),
        W('kanshin', 'かんしん', 'kagum', 'impressed', '感心'),
        F('odoroita', 'おどろいた', 'kaget (lampau)', 'was surprised', '驚いた'),
        W('hazukashii', 'はずかしい', 'malu', 'embarrassed', '恥ずかしい'),
        W('kuyashii', 'くやしい', 'kesal, menyesal', 'frustrated, regretful', '悔しい'),
        W('urayamashii', 'うらやましい', 'iri hati', 'envious', '羨ましい'),
        W('mendoukusai', 'めんどうくさい', 'merepotkan sekali', 'bothersome', '面倒くさい'),
        W('taikutsu', 'たいくつ', 'membosankan', 'boring', '退屈'),
        W('kanjou', 'かんじょう', 'emosi, perasaan', 'emotion', '感情'),
        W('omowazu', 'おもわず', 'tanpa sadar, spontan', 'unintentionally', '思わず'),
        W('ikari', 'いかり', 'kemarahan', 'anger', '怒り'),
        W('kanashimi', 'かなしみ', 'kesedihan', 'sadness', '悲しみ'),
        W('odoroki', 'おどろき', 'rasa terkejut', 'surprise', '驚き'),
        W('yorokobi', 'よろこび', 'kegembiraan', 'joy', '喜び'),
        W('shinjou', 'しんじょう', 'isi hati', 'inner feeling', '心情'),
    ], kanji)
    s.pat('te-shouganai', 'V(て)／A(くて)しょうがない',
          ('Pakai 〜てしょうがない untuk perasaan yang sangat kuat sampai tidak bisa ditahan.', 'Use 〜てしょうがない for a feeling so strong you cannot help it.'),
          ('Pakai しょうがありません sesudah bentuk て untuk arti "… banget, tidak tertahan"', 'Use しょうがありません after the て form to mean "so … I can\'t stand it"'),
          ('Tidak tertahan', "Can't help it"),
          ['kinchou', 'kininatte', 'kuyashii', 'urayamashii', 'mendoukusai', 'taikutsu', 'kanjou'], [
              ('{samukute}しょうがありません', 'Dingin banget, tidak tertahan.', "I'm so cold I can't stand it."),
              ('{exam-n}の{front}は{kinchou}してしょうがありません', 'Sebelum ujian, gugup banget.', "Before exams I get so nervous I can't help it."),
              ('{nemukute}しょうがありません', 'Ngantuk banget, tidak tertahan.', "I'm so sleepy I can't help it."),
              ('{test-n}の{kekka}が{kininatte}しょうがありません', 'Hasil tesnya kepikiran terus.', "I can't stop thinking about the test results."),
              ('{ureshikute}しょうがありません', 'Senang banget, tidak tertahan.', "I'm so happy I can't contain it."),
          ])
    s.pat('zuni-wa-irarenai', 'V(ない)ずにはいられない',
          ('Pakai 〜ずにはいられない untuk sesuatu yang tidak bisa tidak kamu lakukan.', 'Use 〜ずにはいられない for something you cannot help doing.'),
          ('Pakai ずにはいられません untuk arti "tidak bisa tidak …"', 'Use ずにはいられません to mean "can\'t help but …"'),
          ('Tidak bisa tidak', "Can't help but"),
          ['warawazuni', 'warau', 'nakazuni', 'omowazu', 'ikari', 'kanashimi', 'odoroki'], [
              ('{interesting}から{warawazuni}はいられません', 'Lucu, jadi saya tidak bisa tidak tertawa.', "It's funny, so I can't help laughing."),
              ('{friend}に{iwazuni}はいられません', 'Saya tidak bisa tidak cerita ke teman.', "I can't help telling my friend."),
              ('{kanashii}{movie}で{nakazuni}はいられません', 'Film sedih, saya tidak bisa tidak menangis.', "It's a sad movie, so I can't help crying."),
              ('{oishisou}で{tabezuni}はいられません', 'Kelihatan enak, saya tidak bisa tidak makan.', "It looks so good I can't help eating it."),
              ('{minna}が{warau}から{warawazuni}はいられません', 'Semua tertawa, jadi saya tidak bisa tidak tertawa.', "Everyone's laughing, so I can't help laughing too."),
          ])
    s.pat('koto-ni', 'A／V(た)ことに',
          ('Pakai 〜ことに di awal kalimat untuk perasaanmu tentang hal yang akan diceritakan.', 'Use 〜ことに at the start of a sentence for how you feel about what follows.'),
          ('Pakai ことに sesudah kata sifat perasaan untuk arti "yang membuat …, ternyata …"', 'Use ことに after a feeling word to mean "to my …, …"'),
          ('Yang bikin', 'To my surprise'),
          ['ozashiki', 'kanshin', 'odoroita', 'hazukashii', 'yorokobi', 'shinjou'], [
              ('{odoroita}ことに{ozashiki}に{maiko}がいました', 'Yang bikin kaget, ada maiko di ruang tatami tamu.', 'To my surprise, there was a maiko in the tatami room.'),
              ('{zannen}なことに{rain}で{matsuri}が{chuushi}になりました', 'Sayang sekali, festivalnya batal karena hujan.', 'Sadly, the festival was canceled because of rain.'),
              ('{hazukashii}ことに{road}を{machigaeta}んです', 'Yang bikin malu, saya salah jalan.', 'Embarrassingly, I took the wrong road.',
               ['{hazukashii}ことに{road}をまちがえました', '{hazukashii}ことに{road}を間違えました']),
              ('{kanshin}なことに{kare}は{every-day}{renshuushimasu}', 'Yang bikin kagum, dia berlatih tiap hari.', 'Impressively, he practices every day.'),
              ('{zannen}なことに{that-n}{shop}はしまっていました', 'Sayang sekali, toko itu sudah tutup.', 'Unfortunately, that shop was closed.'),
          ])
    return s.build()


def s12(kanji):
    s = _src(12, ('Cuaca dan badan', 'Weather and health'), [
        W('kouzui', 'こうずい', 'banjir', 'flood', '洪水'),
        W('kubi', 'くび', 'leher', 'neck', '首'),
        W('ha', 'は', 'gigi', 'tooth', '歯'),
        W('futorigimi', 'ふとりぎみ', 'agak gemuk', 'putting on weight', '太り気味'),
        W('tsukaregimi', 'つかれぎみ', 'agak capek', 'a bit tired', '疲れ気味'),
        W('okuregimi', 'おくれぎみ', 'agak terlambat', 'running a bit behind', '遅れ気味'),
        W('nebusoku', 'ねぶそく', 'kurang tidur', 'lack of sleep', '寝不足'),
        W('hageshii', 'はげしい', 'hebat, dahsyat', 'intense, fierce', '激しい'),
        W('kibishii', 'きびしい', 'ketat, keras', 'strict, severe', '厳しい'),
        W('yudan', 'ゆだん', 'lengah', 'carelessness', '油断'),
        W('shinchou', 'しんちょう', 'berhati-hati', 'cautious, careful', '慎重'),
        W('hoken', 'ほけん', 'asuransi', 'insurance', '保険'),
        W('gaman', 'がまん', 'sabar, menahan diri', 'patience, endurance', '我慢'),
        W('tekido', 'てきど', 'secukupnya, sedang', 'moderate', '適度'),
        W('ishiki', 'いしき', 'kesadaran', 'consciousness, awareness', '意識'),
        W('kurushii', 'くるしい', 'menderita, sesak', 'painful, hard', '苦しい'),
        W('sukkiri', 'すっきり', 'segar, plong', 'refreshed'),
        W('juubun', 'じゅうぶん', 'cukup, memadai', 'sufficient, enough'),
    ], kanji)
    s.pat('osore-ga-aru', '〜おそれがある',
          ('Pakai 〜おそれがある untuk kemungkinan hal buruk, sering di berita.', 'Use 〜おそれがある for a risk of something bad, often in the news.'),
          ('Pakai おそれがあります sesudah bentuk kamus atau Nの untuk arti "dikhawatirkan …"', 'Use おそれがあります after the dictionary form or Nの to mean "there is a risk of …"'),
          ('Dikhawatirkan', 'There is a risk'),
          ['kouzui', 'hageshii', 'kibishii', 'yudan', 'shinchou', 'hoken'], [
              ('{tomorrow}は{taifuu}が{come-v}おそれがあります', 'Besok dikhawatirkan topan datang.', 'A typhoon may hit tomorrow.'),
              ('{river}の{kouzui}のおそれがあります', 'Dikhawatirkan sungainya banjir.', 'There is a risk of the river flooding.'),
              ('{snow}で{train}が{stop-v}おそれがあります', 'Dikhawatirkan kereta berhenti karena salju.', 'Trains may stop because of the snow.'),
              ('{strong-a}{wind}のおそれがあります', 'Dikhawatirkan ada angin kencang.', 'Strong winds are expected.'),
              ('{ooame}で{shiai}が{chuushi}になるおそれがあります', 'Dikhawatirkan pertandingannya batal karena hujan lebat.', 'The game may be canceled because of heavy rain.'),
          ])
    s.pat('gimi', 'N／V(ます)ぎみ',
          ('Pakai 〜ぎみ untuk keadaan yang sedikit terasa, biasanya kurang baik.', 'Use 〜ぎみ for a slight tendency, usually not a good one.'),
          ('Pakai ぎみ sesudah kata benda atau batang ます untuk arti "agak …"', 'Use ぎみ after a noun or ます stem to mean "a bit …"'),
          ('Agak', 'A bit'),
          ['tsukaregimi', 'okuregimi', 'futorigimi', 'gaman', 'tekido', 'ishiki'], [
              ('{today}は{kaze-gimi}です', 'Hari ini saya agak flu.', "I've got a bit of a cold today."),
              ('{work-n}が{ookute}{tsukaregimi}です', 'Kerjaannya banyak, jadi agak capek.', "I've got a lot of work, so I'm a bit tired."),
              ('{work-n}が{okuregimi}です', 'Pekerjaannya agak terlambat.', 'Work is running a bit behind.'),
              ('{wagashi}が{like-na}で{futorigimi}です', 'Saya suka kue Jepang, jadi agak gemuk.', "I love Japanese sweets, so I'm putting on a bit of weight."),
              ('{kaze-gimi}なので{hayaku}{sleep-masu}', 'Karena agak flu, saya tidur cepat.', "I've got a bit of a cold, so I'm going to bed early."),
          ])
    s.pat('sei-ka', '〜せいか',
          ('Pakai 〜せいか untuk sebab yang kamu duga tapi belum yakin.', 'Use 〜せいか for a cause you suspect but are not sure of.'),
          ('Pakai せいか sesudah bentuk biasa atau Nの untuk arti "mungkin karena …"', 'Use せいか after a plain form or Nの to mean "maybe because …"'),
          ('Mungkin karena', 'Maybe because'),
          ['kubi', 'ha', 'nebusoku', 'kurushii', 'sukkiri', 'juubun'], [
              ('{nebusoku}のせいか{head}が{painful}です', 'Mungkin karena kurang tidur, kepala saya sakit.', 'Maybe from lack of sleep, I have a headache.'),
              ('{eakon}のせいか{kubi}が{painful}です', 'Mungkin karena AC, leher saya sakit.', 'Maybe because of the AC, my neck hurts.'),
              ('{sweet}{thing-n}のせいか{ha}が{painful}です', 'Mungkin karena makanan manis, gigi saya sakit.', 'Maybe because of sweet food, my tooth hurts.'),
              ('{tsukareta}せいか{today}は{sleepy}です', 'Mungkin karena capek, hari ini ngantuk.', "Maybe because I'm tired, I'm sleepy today."),
              ('{rain}のせいか{kankoukyaku}が{few-a}です', 'Mungkin karena hujan, wisatawannya sedikit.', 'Maybe because of the rain, there are few tourists.'),
          ])
    return s.build()


def s13(kanji):
    s = _src(13, ('Gion Matsuri', 'Gion Festival'), [
        W('gionmatsuri', 'ぎおんまつり', 'Gion Matsuri', 'Gion Festival', '祇園祭'),
        W('yamaboko', 'やまぼこ', 'kereta hias festival', 'festival float'),
        W('chounin', 'ちょうにん', 'warga kota (zaman Edo)', 'townspeople (Edo era)', '町人'),
        W('dentou', 'でんとう', 'tradisi', 'tradition', '伝統'),
        W('kanko', 'かんこう', 'wisata', 'sightseeing', '観光'),
        W('hikiteiru', 'ひいている', 'sedang menarik', 'is pulling', '引いている'),
        W('kekkonshiki', 'けっこんしき', 'pesta pernikahan', 'wedding', '結婚式'),
        W('musume', 'むすめ', 'anak perempuan', 'daughter', '娘'),
        W('sofu', 'そふ', 'kakek (sendiri)', 'grandfather', '祖父'),
        W('sakunen', 'さくねん', 'tahun lalu (resmi)', 'last year (formal)', '昨年'),
        W('rekishiteki', 'れきしてき', 'bersejarah', 'historical', '歴史的'),
        W('kokusaiteki', 'こくさいてき', 'bersifat internasional', 'international', '国際的'),
        W('chuumoku', 'ちゅうもく', 'perhatian publik, sorotan', 'attention, notice', '注目'),
        W('koufun', 'こうふん', 'bersemangat, heboh', 'excitement', '興奮'),
        W('yutaka', 'ゆたか', 'kaya, melimpah', 'abundant, rich', '豊か'),
        W('muchuu', 'むちゅう', 'asyik, larut', 'absorbed in', '夢中'),
        W('zuibun', 'ずいぶん', 'sangat, lumayan banyak', 'considerably'),
        W('shakaiteki', 'しゃかいてき', 'sosial', 'social', '社会的'),
        W('kifu', 'きふ', 'sumbangan, donasi', 'donation', '寄付'),
    ], kanji)
    s.pat('bakari-de-naku', '〜ばかりでなく',
          ('Pakai 〜ばかりでなく untuk bilang bukan hanya satu hal, tapi juga hal lain.', 'Use 〜ばかりでなく to say not just one thing but another too.'),
          ('Pakai ばかりでなく sesudah kata benda atau bentuk biasa untuk arti "bukan hanya … tapi juga"', 'Use ばかりでなく after a noun or plain form to mean "not only … but also"'),
          ('Bukan hanya', 'Not only'),
          ['gionmatsuri', 'yamaboko', 'chounin', 'dentou', 'rekishiteki', 'kokusaiteki'], [
              ('{gionmatsuri}は{kyoto}ばかりでなく{japan}でも{famous}です', 'Gion Matsuri terkenal bukan hanya di Kyoto, tapi juga di Jepang.', 'The Gion Festival is famous not only in Kyoto but across Japan.'),
              ('{yamaboko}は{big}ばかりでなく{pretty}です', 'Kereta hiasnya bukan hanya besar, tapi juga indah.', 'The floats are not only big but beautiful.'),
              ('{juumin}ばかりでなく{kankoukyaku}も{sanka-dekimasu}', 'Bukan hanya warga setempat, wisatawan juga bisa ikut.', 'Not only local residents but tourists can take part too.'),
              ('{dentou}ばかりでなく{new}{bunka}も{taisetsu}です', 'Bukan hanya tradisi, budaya baru juga penting.', 'Not only tradition but new culture matters too.'),
              ('{matsuri}は{night}ばかりでなく{noon}も{lively}です', 'Festival itu bukan hanya malam, siang pun ramai.', 'The festival is lively not only at night but in the day too.'),
          ])
    s.pat('wa-mochiron', 'N1はもちろんN2も',
          ('Pakai N1はもちろんN2も kalau N1 sudah jelas, dan N2 pun begitu.', 'Use N1はもちろんN2も when N1 goes without saying, and N2 too.'),
          ('Pakai はもちろん sesudah kata benda untuk arti "… sudah pasti, … pun"', 'Use はもちろん after a noun to mean "… of course, and also …"'),
          ('Sudah pasti', 'Of course'),
          ['kanko', 'hikiteiru', 'chuumoku', 'koufun', 'yutaka', 'muchuu', 'zuibun'], [
              ('{kanko}はもちろん{benkyou}にもいいです', 'Wisata sudah pasti, belajar pun bagus.', "It's great for sightseeing, of course, and for studying too.",
               ['{kanko}はもちろん{benkyou}にも良いです']),
              ('{adult}はもちろん{child}も{like-na}です', 'Orang dewasa sudah pasti, anak-anak pun suka.', 'Adults love it, of course, and kids too.'),
              ('{yamaboko}を{hikiteiru}{person}はもちろん{watch-v}{person}も{hot-weather}です', 'Yang menarik kereta hias sudah pasti, yang menonton pun kepanasan.', "The people pulling the floats are hot, of course, and the people watching too."),
              ('{kyoto}の{person}はもちろん{foreigner}も{come-masu}', 'Orang Kyoto sudah pasti, orang asing pun datang.', 'Kyoto people come, of course, and foreigners too.'),
              ('{wagashi}はもちろん{matcha}も{delicious}です', 'Kue Jepang sudah pasti, matcha pun enak.', 'The sweets are good, of course, and the matcha too.'),
          ])
    s.pat('mo-ba-mo', 'N1も〜ばN2も',
          ('Pakai N1も〜ばN2も untuk menyebut dua hal yang sama-sama berlaku.', 'Use N1も〜ばN2も to list two things that both hold.'),
          ('Pakai も〜ば〜も untuk arti "… juga, … juga"', 'Use も〜ば〜も to mean "both … and …"'),
          ('Ini juga, itu juga', 'Both this and that'),
          ['kekkonshiki', 'musume', 'sofu', 'sakunen', 'shakaiteki', 'kifu'], [
              ('{musume}の{room}は{book}も{areba}{picture-n}もあります', 'Kamar anak perempuan saya ada buku, ada juga lukisan.', "My daughter's room has books and pictures too."),
              ('{sofu}の{house}は{garden}も{areba}{car}もあります', 'Rumah kakek ada taman, ada mobil juga.', "My grandfather's house has a garden and a car too."),
              ('{sakunen}は{kekkonshiki}も{areba}{matsuri}もありました', 'Tahun lalu ada pesta pernikahan, ada festival juga.', 'Last year there was a wedding and a festival too.'),
              ('{this-n}{town}は{mountain}も{areba}{river}もあります', 'Kota ini ada gunung, ada sungai juga.', 'This town has mountains and rivers too.'),
              ('{rain}の{hi-day}も{areba}{sunny}の{hi-day}もあります', 'Ada hari hujan, ada juga hari cerah.', 'There are rainy days and sunny days too.'),
          ])
    return s.build()


def s14(kanji):
    s = _src(14, ('Toko suvenir', 'The souvenir shop'), [
        W('nishikiichiba', 'にしきいちば', 'Pasar Nishiki', 'Nishiki Market', '錦市場'),
        W('ichiba', 'いちば', 'pasar', 'market', '市場'),
        W('gaikokujinmuke', 'がいこくじんむけ', 'untuk orang asing', 'aimed at foreigners', '外国人向け'),
        W('kodomomuke', 'こどもむけ', 'untuk anak-anak', 'for children', '子ども向け', '子供向け'),
        W('shouhin', 'しょうひん', 'barang dagangan', 'goods', '商品'),
        W('koukoku', 'こうこく', 'iklan', 'advertisement', '広告'),
        W('kekkou', 'けっこう', 'lumayan, cukup', 'quite', '結構'),
        W('kamisama', 'かみさま', 'dewa', 'god', '神様'),
        W('keizaiteki', 'けいざいてき', 'ekonomis, ekonomi', 'economic', '経済的'),
        W('riyou', 'りよう', 'pemanfaatan, penggunaan', 'use, utilization', '利用'),
        W('setsuyaku', 'せつやく', 'penghematan', 'saving, thrift', '節約'),
        W('muda', 'むだ', 'sia-sia, boros', 'waste, futile', '無駄'),
        W('shouhi', 'しょうひ', 'konsumsi', 'consumption', '消費'),
        W('kekkyoku', 'けっきょく', 'pada akhirnya', 'after all, in the end', '結局'),
        W('mottainai', 'もったいない', 'sayang sekali, mubazir', 'wasteful, a shame'),
        W('tsui', 'つい', 'tanpa sengaja, kelepasan', 'unintentionally'),
        W('kakei', 'かけい', 'keuangan rumah tangga', 'household budget', '家計'),
        W('kanpeki', 'かんぺき', 'sempurna tanpa cela', 'flawless, perfect', '完璧'),
        W('sokkuri', 'そっくり', 'persis sekali', 'just like, identical'),
    ], kanji)
    s.pat('muke', 'Nむけ',
          ('Pakai Nむけ untuk barang atau hal yang dibuat khusus untuk N.', 'Use Nむけ for something made especially for N.'),
          ('Pakai むけ sesudah kata benda orang untuk arti "khusus untuk …"', 'Use むけ after a noun for people to mean "aimed at …"'),
          ('Khusus untuk', 'Aimed at'),
          ['nishikiichiba', 'ichiba', 'gaikokujinmuke', 'kodomomuke', 'shouhin', 'keizaiteki', 'riyou'], [
              ('{nishikiichiba}には{gaikokujinmuke}の{shop}が{many-a}です', 'Di Pasar Nishiki banyak toko khusus orang asing.', 'Nishiki Market has lots of shops aimed at foreigners.'),
              ('{this}は{kodomomuke}の{book}です', 'Ini buku khusus anak-anak.', "This is a book for children."),
              ('{ichiba}には{kankoukyaku}むけの{shouhin}が{many-a}です', 'Di pasar banyak barang khusus wisatawan.', 'The market has lots of goods aimed at tourists.',
               ['{ichiba}には{kankoukyaku}向けの{shouhin}が{many-a}です']),
              ('{gaikokujinmuke}の{map}を{receive-mashita}', 'Saya dapat peta khusus orang asing.', 'I got a map made for foreigners.'),
              ('{kodomomuke}の{wagashi}は{sweet}です', 'Kue Jepang khusus anak-anak itu manis.', "Sweets made for kids are sweet."),
          ])
    s.pat('wa-tomokaku', 'Nはともかく',
          ('Pakai Nはともかく untuk mengesampingkan satu hal dan fokus ke hal lain.', 'Use Nはともかく to set one thing aside and focus on another.'),
          ('Pakai はともかく sesudah kata benda untuk arti "… sih terserah, tapi …"', 'Use はともかく after a noun to mean "… aside, …"'),
          ('Terlepas dari itu', 'Setting that aside'),
          ['koukoku', 'kekkou', 'setsuyaku', 'muda', 'shouhi', 'kekkyoku'], [
              ('{price-n}はともかく{design-n}が{good}です', 'Soal harga nanti dulu, desainnya bagus.', 'Price aside, the design is good.'),
              ('{aji}はともかく{shop}は{pretty}です', 'Soal rasa nanti dulu, tokonya bersih.', 'Taste aside, the shop is clean.'),
              ('{koukoku}はともかく{shouhin}は{kekkou}{good}です', 'Soal iklan nanti dulu, barangnya lumayan bagus.', 'The ads aside, the goods are pretty good.'),
              ('{design-n}はともかく{price-n}が{expensive}です', 'Soal desain nanti dulu, harganya mahal.', 'Design aside, the price is high.'),
              ('{other}の{person}はともかく{self}は{like-na}です', 'Orang lain nanti dulu, saya sih suka.', "Whatever others think, I like it."),
          ])
    s.pat('nante', 'Nなんて／〜なんて',
          ('Pakai 〜なんて untuk kaget, meremehkan, atau tidak menyangka.', 'Use 〜なんて for surprise, disbelief, or making light of something.'),
          ('Pakai なんて sesudah kata benda atau bentuk biasa untuk arti "masa sih …, ternyata …"', 'Use なんて after a noun or plain form to mean "who would think …"'),
          ('Masa sih', 'Who would think'),
          ['kamisama', 'mottainai', 'tsui', 'kakei', 'kanpeki', 'sokkuri'], [
              ('{this}が{cheap}なんて{bikkuri-shimashita}', 'Masa sih ini murah, saya kaget.', "I'm amazed this is so cheap."),
              ('{cat}が{kamisama}なんて{interesting}です', 'Kucing jadi dewa, lucu juga.', "A cat as a god, that's fun."),
              ('{this-n}{shop}が{ninki}だなんて{bikkuri-shimashita}', 'Masa sih toko ini populer, saya kaget.', "I'm surprised this shop is so popular."),
              ('{hitori}で{travel}するなんて{awesome}です', 'Jalan-jalan sendirian, hebat banget.', 'Traveling alone, how impressive.'),
              ('{homework}なんて{dislike-na}です', 'PR itu, saya tidak suka.', "Homework? I hate it."),
          ])
    return s.build()


def s15(kanji):
    s = _src(15, ('Kerja sambilan', 'Part-time job'), [
        F('tsuki-shidai', 'つきしだい', 'begitu tiba', 'as soon as arriving', '着き次第', '着きしだい'),
        F('owari-shidai', 'おわりしだい', 'begitu selesai', 'as soon as ending', '終わり次第', '終わりしだい'),
        F('tasuke-au', 'たすけあう', 'saling membantu', 'help each other', '助け合う'),
        F('hanashiau', 'はなしあう', 'saling bicara', 'talk things over', '話し合う'),
        F('mukaiau', 'むかいあう', 'saling berhadapan', 'face each other', '向かい合う'),
        W('kikkake', 'きっかけ', 'pemicu, awal mula', 'trigger, start'),
        W('tazuneru', 'たずねる', 'berkunjung', 'to visit', '訪ねる'),
        W('tochuu', 'とちゅう', 'di tengah jalan', 'on the way', '途中'),
        W('shourai-yume', 'しょうらいのゆめ', 'cita-cita', 'dream for the future', '将来の夢'),
        W('seiton', 'せいとん', 'kerapian', 'tidiness', '整頓'),
        W('shikkari', 'しっかり', 'dengan kuat, mantap', 'firmly, properly'),
        W('shuuchuu', 'しゅうちゅう', 'konsentrasi, fokus', 'concentration', '集中'),
        W('kanzen', 'かんぜん', 'sempurna, sepenuhnya', 'complete, perfect', '完全'),
        W('sekkyokuteki', 'せっきょくてき', 'aktif, proaktif', 'proactive, positive', '積極的'),
        W('shoukyokuteki', 'しょうきょくてき', 'pasif', 'passive', '消極的'),
        W('chanto', 'ちゃんと', 'dengan benar, rapi', 'properly'),
        W('shinken', 'しんけん', 'sungguh-sungguh', 'earnest, serious', '真剣'),
        W('majime', 'まじめ', 'rajin, serius', 'diligent, earnest', '真面目'),
        W('nesshin', 'ねっしん', 'tekun, antusias', 'enthusiastic', '熱心'),
    ], kanji)
    s.pat('shidai', 'V(ます)しだい',
          ('Pakai V(ます)しだい untuk melakukan sesuatu langsung begitu V terjadi.', 'Use V(masu)しだい for doing something right after V happens.'),
          ('Ganti ます dengan しだい untuk arti "begitu … langsung"', 'Swap ます for しだい to mean "as soon as …"'),
          ('Begitu terjadi', 'As soon as'),
          ['tsuki-shidai', 'owari-shidai', 'seiton', 'shikkari', 'shuuchuu', 'kanzen'], [
              ('{ryokan}に{tsuki-shidai}{contact-masu}', 'Begitu tiba di penginapan, saya langsung menghubungi.', "I'll get in touch as soon as I reach the inn."),
              ('{work-n}が{owari-shidai}{return-masu}', 'Begitu kerja selesai, saya langsung pulang.', "I'll head home as soon as work is done."),
              ('{ryokan}に{tsuki-shidai}{photo}を{show-masu}', 'Begitu tiba di penginapan, saya tunjukkan fotonya.', "I'll show you the photos as soon as I reach the inn."),
              ('{station}に{tsuki-shidai}{phone-n}をします', 'Begitu tiba di stasiun, saya telepon.', "I'll call as soon as I get to the station."),
              ('{meeting-n}が{owari-shidai}{manager}に{speak-masu}', 'Begitu rapat selesai, saya bicara ke kepala toko.', "I'll talk to the manager as soon as the meeting ends."),
          ])
    s.pat('v-au', 'V(ます)あう',
          ('Pakai V(ます)あう untuk tindakan yang dilakukan saling, dua arah.', 'Use V(masu)あう for actions done to each other.'),
          ('Ganti ます dengan あう untuk arti "saling …"', 'Swap ます for あう to mean "… each other"'),
          ('Saling', 'Each other'),
          ['tasuke-au', 'hanashiau', 'mukaiau', 'sekkyokuteki', 'shoukyokuteki', 'chanto', 'shinken'], [
              ('{minna}で{tasuke-au}ことが{taisetsu}です', 'Saling membantu bersama itu penting.', "It's important that we all help each other."),
              ('{manager}と{hanashiau}ことにしました', 'Saya memutuskan untuk berunding dengan kepala toko.', 'I decided to talk it over with the manager.'),
              ('{futari}が{mukaiau}{seki-seat}です', 'Ini kursi untuk dua orang yang duduk berhadapan.', 'These are seats where two people face each other.'),
              ('{matsuri}の{hi-day}は{tasuke-au}ことになっています', 'Di hari festival, sudah aturannya saling membantu.', 'On festival day, everyone is supposed to help each other.'),
              ('{family}と{hanashiau}つもりです', 'Saya berniat berunding dengan keluarga.', 'I plan to talk it over with my family.'),
          ])
    s.pat('wo-kikkake-ni', 'Nをきっかけに',
          ('Pakai Nをきっかけに untuk hal yang jadi awal sebuah perubahan.', 'Use Nをきっかけに for what set off a change.'),
          ('Pakai をきっかけに sesudah kata benda untuk arti "berawal dari …"', 'Use をきっかけに after a noun to mean "triggered by …"'),
          ('Berawal dari', 'Triggered by'),
          ['kikkake', 'tazuneru', 'tochuu', 'shourai-yume', 'majime', 'nesshin'], [
              ('{study-abroad}をきっかけに{japan}が{like-na}になりました', 'Berawal dari kuliah di luar negeri, saya jadi suka Jepang.', 'Studying abroad got me into Japan.'),
              ('{part-time}をきっかけに{shourai-yume}が{dekimashita}', 'Berawal dari kerja sambilan, saya punya cita-cita.', 'My part-time job gave me a dream for the future.'),
              ('{sofu}を{tazuneru}ことをきっかけに{kyoto}に{come-mashita}', 'Berawal dari mengunjungi kakek, saya datang ke Kyoto.', 'Visiting my grandfather is what brought me to Kyoto.'),
              ('{return-v}{tochuu}で{met-ta}ことをきっかけに{friend}になりました', 'Berawal dari bertemu di tengah jalan pulang, kami jadi teman.', 'We became friends after meeting on the way home.'),
              ('{matsuri}をきっかけに{town}の{person}と{speak-v}ようになりました', 'Berawal dari festival, saya jadi bicara dengan warga.', 'The festival got me talking with the locals.'),
          ])
    return s.build()


def s16(kanji):
    s = _src(16, ('Sampai jumpa, Kyoto', 'Goodbye, Kyoto'), [
        F('kimeta-mono', 'きめたものの', 'meski sudah memutuskan', 'though I decided', '決めたものの'),
        F('naratta-mono', 'ならったものの', 'meski sudah belajar', 'though I learned', '習ったものの'),
        F('iku-toshitemo', 'いくとしても', 'kalaupun pergi', 'even if I go', '行くとしても'),
        W('jishin-conf', 'じしん', 'percaya diri', 'confidence', '自信', new_sense=True),
        W('kokoro', 'こころ', 'hati', 'heart', '心'),
        W('nikki', 'にっき', 'buku harian', 'diary', '日記'),
        W('shousetsu', 'しょうせつ', 'novel', 'novel', '小説'),
        W('shujinkou', 'しゅじんこう', 'tokoh utama', 'main character', '主人公'),
        W('jijitsu', 'じじつ', 'fakta', 'fact', '事実'),
        W('kesshin', 'けっしん', 'tekad bulat', 'determination', '決心'),
        W('koukai-regret', 'こうかい', 'penyesalan', 'regret', '後悔'),
        W('yatto', 'やっと', 'akhirnya (lega)', 'at last, finally'),
        W('katsuyou', 'かつよう', 'pemanfaatan optimal', 'practical use', '活用'),
        W('kesshite', 'けっして', 'sama sekali tidak', 'never, by no means', '決して'),
        W('yuuki', 'ゆうき', 'keberanian', 'courage', '勇気'),
        W('tsuini', 'ついに', 'sampai akhirnya, akhirnya pun', 'finally, in the end (climax)'),
        W('akogare', 'あこがれ', 'kekaguman, dambaan', 'admiration, longing', '憧れ'),
        W('youyaku', 'ようやく', 'akhirnya berhasil (setelah lama)', 'at last, after waiting'),
        W('kagakuteki', 'かがくてき', 'ilmiah', 'scientific', '科学的'),
    ], kanji)
    s.pat('monono', '〜ものの',
          ('Pakai 〜ものの untuk "memang …, tapi" yang hasilnya tidak sesuai harapan.', 'Use 〜ものの for "it is true that …, but" when things did not turn out as hoped.'),
          ('Pakai ものの sesudah bentuk biasa untuk arti "meski sudah …, tapi"', 'Use ものの after a plain form to mean "although …"'),
          ('Memang, tapi', 'Although'),
          ['kimeta-mono', 'naratta-mono', 'jishin-conf', 'kesshin', 'koukai-regret', 'yatto', 'katsuyou'], [
              ('{return-v}と{kimeta-mono}{lonely-a}です', 'Meski sudah memutuskan pulang, saya sedih.', "Although I decided to go home, I'm sad."),
              ('{kyoukotoba}を{naratta-mono}{wakaranai}ことが{many-a}です', 'Meski sudah belajar dialek Kyoto, masih banyak yang tidak saya pahami.', "Although I learned the Kyoto dialect, there's a lot I don't get."),
              ('{jishin-conf}はないものの{effort-masu}', 'Meski tidak percaya diri, saya akan berusaha.', "Although I'm not confident, I'll do my best."),
              ('{wagashi}を{make-ta}ものの{pretty}ではありません', 'Meski sudah membuat kue Jepang, hasilnya tidak cantik.', "Although I made the sweets, they don't look pretty."),
              ('{sadou}を{naratta-mono}{not-yet}{jishin-conf}がありません', 'Meski sudah belajar upacara teh, saya belum percaya diri.', "Although I learned the tea ceremony, I'm not confident yet."),
          ])
    s.pat('to-shitemo', '〜としても',
          ('Pakai 〜としても untuk andaian: kalaupun itu terjadi, hasilnya tetap sama.', 'Use 〜としても for a supposition: even if that happens, the result stays the same.'),
          ('Pakai としても sesudah bentuk biasa untuk arti "kalaupun …"', 'Use としても after a plain form to mean "even if …"'),
          ('Kalaupun', 'Even if'),
          ['iku-toshitemo', 'kokoro', 'kesshite', 'yuuki', 'tsuini', 'akogare'], [
              ('{tokyo}へ{iku-toshitemo}{kyoto}を{wasuremasen}', 'Kalaupun pergi ke Tokyo, saya tidak akan lupa Kyoto.', "Even if I go to Tokyo, I won't forget Kyoto.",
               ['{tokyo}に{iku-toshitemo}{kyoto}を{wasuremasen}']),
              ('{rain}だとしても{matsuri}に{go-masu}', 'Kalaupun hujan, saya tetap ke festival.', "Even if it rains, I'm going to the festival."),
              ('{tooku}にはなれるとしても、{kokoro}は{together}です', 'Kalaupun berpisah jauh, hati kita tetap bersama.', 'Even if we live far apart, our hearts are together.',
               ['{tooku}に離れるとしても、{kokoro}は{together}です']),
              ('{expensive}としても{kinen}に{buy-masu}', 'Kalaupun mahal, saya beli untuk kenangan.', "Even if it's pricey, I'll buy it as a keepsake."),
              ('{where}に{iku-toshitemo}{this-n}{memory-n}は{taisetsu}です', 'Ke mana pun pergi, kenangan ini berharga.', 'Wherever I go, this memory is precious.'),
          ])
    s.pat('wo-moto-ni', 'Nをもとに',
          ('Pakai Nをもとに untuk bahan atau dasar pembuatan sesuatu.', 'Use Nをもとに for the material or basis something is built on.'),
          ('Pakai をもとに sesudah kata benda untuk arti "berdasarkan …"', 'Use をもとに after a noun to mean "based on …"'),
          ('Berdasarkan', 'Based on'),
          ['nikki', 'shousetsu', 'shujinkou', 'jijitsu', 'youyaku', 'kagakuteki'], [
              ('{nikki}をもとに{shousetsu}を{write-masu}', 'Saya menulis novel berdasarkan buku harian.', "I'm writing a novel based on my diary."),
              ('{jijitsu}をもとに{movie}を{make-mashita}', 'Film dibuat berdasarkan fakta.', 'They made a film based on real events.'),
              ('{kyoto}の{memory-n}をもとに{picture-n}をかきます', 'Saya menggambar berdasarkan kenangan Kyoto.', "I'm drawing based on my Kyoto memories.",
               ['{kyoto}の{memory-n}をもとに{picture-n}を描きます']),
              ('{sofu}の{story-n}をもとに{shujinkou}を{write-masu}', 'Saya menulis tokoh utama berdasarkan cerita kakek.', 'I write the main character based on my grandfather\'s stories.'),
              ('{kekka}をもとに{new}{shouhin}を{make-mashita}', 'Barang baru dibuat berdasarkan hasilnya.', 'They made a new product based on the results.'),
          ])
    return s.build()
