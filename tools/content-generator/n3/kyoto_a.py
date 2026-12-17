"""Kyoto (N3) Paw sumber 1–8: tiba, rumah kayu, kuil, upacara teh, momiji, sungai Kamo, kerajinan, kampus."""
from n4.common import N4_KNOWN, form as F, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 121


class _KyotoPaw(SrcPaw):
    """Kata lama (N5–N3 Osaka) boleh ditulis di daftar kata langkah sebagai pengingat; yang dikenalkan hanya kata baru."""

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        words = [w for w in words if w in self.keys or w not in N4_KNOWN]
        super().pat(key, title, reason, body, step_title, words, lines, writes)


def _src(number, title, words, kanji):
    return _KyotoPaw(number, title, words, kanji, first=FIRST)


def s1(kanji):
    s = _src(1, ('Tiba di Kyoto', 'Arriving in Kyoto'), [
        W('kinkakuji', 'きんかくじ', 'Kinkakuji', 'Kinkakuji'),
        W('maiko', 'まいこ', 'penari muda Kyoto', 'maiko (apprentice geiko)'),
        W('machiya', 'まちや', 'rumah kayu tradisional', 'traditional townhouse', '町家'),
        F('sunde', 'すんで', 'tinggal (bentuk て)', 'living (te form)', '住んで'),
        F('mimashita', 'みました', 'melihat (lampau)', 'saw', '見ました'),
        F('hikkoshite', 'ひっこして', 'pindah rumah (bentuk て)', 'moving (te form)', '引っ越して'),
        W('kazu', 'かず', 'jumlah', 'number, count', '数'),
        F('odoroite', 'おどろいて', 'kaget, kagum (bentuk て)', 'surprised (te form)', '驚いて'),
        W('tokui', 'とくい', 'jago, keahlian', 'good at', '得意'),
        F('nai-v', 'ない', 'tidak ada', 'there is not'),
        W('shuuden', 'しゅうでん', 'kereta terakhir', 'last train', '終電'),
        W('inshou', 'いんしょう', 'kesan', 'impression', '印象'),
        W('fushigi', 'ふしぎ', 'ajaib, aneh', 'mysterious, wonderful', '不思議'),
        W('kioku', 'きおく', 'ingatan, memori', 'memory', '記憶'),
        W('souzou', 'そうぞう', 'imajinasi, bayangan', 'imagination', '想像'),
        W('risou', 'りそう', 'ideal, cita-cita', 'ideal', '理想'),
        W('nyuugaku', 'にゅうがく', 'masuk sekolah/kuliah', 'enrollment', '入学'),
        W('genjitsu', 'げんじつ', 'kenyataan, realitas', 'reality', '現実'),
        W('gimon', 'ぎもん', 'keraguan, tanda tanya', 'doubt, question', '疑問'),
    ], kanji)
    s.pat('te-hajimete', 'V(て)はじめて',
          ('Pakai V(て)はじめて untuk hal yang baru terjadi atau baru disadari sesudah V.', 'Use V(te)はじめて for something that only happens or sinks in after V.'),
          ('Pakai はじめて sesudah bentuk て untuk arti "baru setelah …"', 'Use はじめて after the て form to mean "only after …"'),
          ('Baru setelah', 'Only after'),
          ['maiko', 'machiya', 'sunde', 'mimashita', 'inshou', 'fushigi'], [
              ('{kyoto}に{come-te}はじめて{maiko}を{mimashita}', 'Baru setelah datang ke Kyoto, saya melihat maiko.', 'Only after coming to Kyoto did I see a maiko.'),
              ('{machiya}に{sunde}はじめて{futon}で{sleep-mashita}', 'Baru setelah tinggal di rumah kayu, saya tidur di futon.', 'Only after living in a townhouse did I sleep on a futon.'),
              ('{japan}に{come-te}はじめて{snow}を{mimashita}', 'Baru setelah datang ke Jepang, saya melihat salju.', 'Only after coming to Japan did I see snow.'),
              ('{machiya}に{sunde}はじめて{kyoto}の{winter}の{samusa}が{understand-masu}', 'Baru setelah tinggal di rumah kayu, saya paham dinginnya musim dingin Kyoto.', 'Only after living in a townhouse do I understand how cold Kyoto winters are.'),
              ('{kinkakuji}を{watch-te}はじめて{kyoto}が{like-na}になりました', 'Baru setelah melihat Kinkakuji, saya jadi suka Kyoto.', 'Only after seeing Kinkakuji did I come to love Kyoto.'),
          ])
    s.pat('te-irai', 'V(て)いらい',
          ('Pakai V(て)いらい untuk keadaan yang terus berlanjut sejak V.', 'Use V(te)いらい for a state that has continued ever since V.'),
          ('Pakai いらい sesudah bentuk て untuk arti "sejak …"', 'Use いらい after the て form to mean "ever since …"'),
          ('Sejak saat itu', 'Ever since'),
          ['hikkoshite', 'tokui', 'kioku', 'souzou', 'risou', 'nyuugaku'], [
              ('{kyoto}に{hikkoshite}いらい{every-day}{tea}を{drink-te-imasu}', 'Sejak pindah ke Kyoto, saya minum teh setiap hari.', 'Ever since moving to Kyoto, I drink tea every day.',
               ['{kyoto}に{hikkoshite}以来{every-day}{tea}を{drink-te-imasu}']),
              ('{machiya}に{sunde}いらい{neighborhood}の{person}と{often}{speak-masu}', 'Sejak tinggal di rumah kayu, saya sering bicara dengan tetangga.', 'Ever since living in a townhouse, I often talk with the neighbors.',
               ['{machiya}に{sunde}以来{neighborhood}の{person}と{often}{speak-masu}']),
              ('{maiko}を{watch-te}いらい{kimono}に{kyoumi}があります', 'Sejak melihat maiko, saya tertarik pada kimono.', 'Ever since seeing a maiko, I have been into kimono.',
               ['{maiko}を{watch-te}以来{kimono}に{kyoumi}があります']),
              ('{kyoto}に{come-te}いらい{cooking}が{tokui}になりました', 'Sejak datang ke Kyoto, saya jadi jago masak.', 'Ever since coming to Kyoto, I have become good at cooking.'),
              ('{kyoto}に{come-te}いらい{temple}の{kazu}に{odoroite}います', 'Sejak datang ke Kyoto, saya terus kagum dengan jumlah kuilnya.', 'Ever since coming to Kyoto, I keep being amazed by the number of temples.'),
          ])
    s.pat('v-shika-nai', 'V(kamus)しかない',
          ('Pakai V(kamus)しかない kalau tidak ada pilihan lain selain V.', 'Use V(dictionary)しかない when there is no choice but V.'),
          ('Pakai しかありません sesudah bentuk kamus untuk arti "terpaksa …"', 'Use しかありません after the dictionary form to mean "have no choice but …"'),
          ('Tidak ada pilihan lain', 'No other choice'),
          ['nai-v', 'shuuden', 'kinkakuji', 'kazu', 'odoroite', 'genjitsu', 'gimon'], [
              ('{bus}が{come-nai}から{walk-v}しかありません', 'Busnya tidak datang, jadi terpaksa jalan kaki.', "The bus isn't coming, so I have no choice but to walk."),
              ('{map}が{nai-v}から{person}に{listen-v}しかありません', 'Tidak ada peta, jadi terpaksa bertanya ke orang.', "There's no map, so I have no choice but to ask someone."),
              ('{shuuden}が{nai-v}から{taxi}に{ride-v}しかありません', 'Kereta terakhir sudah tidak ada, jadi terpaksa naik taksi.', "There's no last train, so I have no choice but to take a taxi."),
              ('{kagi}を{nakushita}から{wait-v}しかありません', 'Kuncinya hilang, jadi terpaksa menunggu.', 'I lost the key, so I have no choice but to wait.'),
              ('{elevator}が{nai-v}から{stairs}を{climb-v}しかありません', 'Tidak ada lift, jadi terpaksa naik tangga.', "There's no elevator, so I have no choice but to take the stairs."),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Rumah kayu', 'The townhouse'), [
        F('itta', 'いった', 'bilang (lampau)', 'said', '言った', new_sense=True),
        F('kaite-aru', 'かいてある', 'tertulis', 'is written', '書いてある'),
        W('setsumeisho', 'せつめいしょ', 'buku petunjuk', 'instruction manual', '説明書'),
        F('nuide', 'ぬいで', 'melepas (bentuk て)', 'taking off (te form)', '脱いで'),
        F('hairemasen', 'はいれません', 'tidak bisa masuk', 'cannot enter', '入れません'),
        F('kimeraremasen', 'きめられません', 'tidak bisa memutuskan', 'cannot decide', '決められません'),
        W('kami-hair', 'かみ', 'rambut', 'hair', '髪', new_sense=True),
        F('kawakasazuni', 'かわかさずに', 'tanpa mengeringkan', 'without drying', '乾かさずに'),
        F('kakezuni', 'かけずに', 'tanpa mengunci', 'without locking', '掛けずに'),
        F('matazuni', 'またずに', 'tanpa menunggu', 'without waiting', '待たずに'),
        W('gutaiteki', 'ぐたいてき', 'konkret, spesifik', 'concrete, specific', '具体的'),
        W('kuwashii', 'くわしい', 'rinci, mendetail', 'detailed', '詳しい'),
        W('aimai', 'あいまい', 'samar, tidak jelas', 'vague, ambiguous', '曖昧'),
        W('shuuri', 'しゅうり', 'perbaikan, reparasi', 'repair', '修理'),
        W('zairyou-n3', 'ざいりょう', 'bahan', 'material', '材料'),
        W('yoshuu', 'よしゅう', 'persiapan belajar sebelum kelas', 'lesson preview', '予習'),
        W('nisemono', 'にせもの', 'palsu, tiruan', 'fake, imitation', '偽物'),
        W('fukushuu', 'ふくしゅう', 'mengulang pelajaran', 'review (study)', '復習'),
        W('youten', 'ようてん', 'poin penting', 'main point', '要点'),
    ], kanji)
    s.pat('toori', 'V(た)／Nのとおりに',
          ('Pakai とおりに untuk melakukan sesuatu persis seperti yang dikatakan atau ditulis.', 'Use とおりに to do something exactly as said or written.'),
          ('Pakai とおりに sesudah bentuk た atau Nの untuk arti "sesuai dengan …"', 'Use とおりに after the た form or Nの to mean "just as …"'),
          ('Sesuai petunjuk', 'Just as told'),
          ['ooya', 'itta', 'kaite-aru', 'setsumeisho', 'gutaiteki', 'kuwashii', 'aimai'], [
              ('{ooya}が{itta}とおりに{gomi}を{dashimashita}', 'Saya membuang sampah sesuai yang dikatakan pemilik rumah.', 'I put out the trash just as the landlord said.'),
              ('{setsumeisho}のとおりに{make-mashita}', 'Saya membuatnya sesuai buku petunjuk.', 'I made it according to the manual.'),
              ('{map}に{kaite-aru}とおりに{walk-masu}', 'Saya berjalan sesuai yang tertulis di peta.', 'I walk just as the map shows.'),
              ('{teacher}が{itta}とおりに{practice-n}します', 'Saya berlatih sesuai yang dikatakan guru.', 'I practice just as the teacher said.'),
              ('{ooya}の{setsumei}のとおりに{window}を{close-tr-masu}', 'Saya menutup jendela sesuai penjelasan pemilik rumah.', "I close the windows just as the landlord explained."),
          ])
    s.pat('te-kara-denai-to', 'V(て)からでないと',
          ('Pakai V(て)からでないと untuk syarat: kalau belum V, hal lain tidak bisa.', 'Use V(te)からでないと for a condition: until V, the other thing cannot happen.'),
          ('Pakai からでないと sesudah bentuk て untuk arti "kalau belum … tidak bisa"', 'Use からでないと after the て form to mean "not until …"'),
          ('Harus dulu', 'Not until'),
          ['nuide', 'hairemasen', 'kimeraremasen', 'shuuri', 'zairyou-n3', 'yoshuu'], [
              ('{shoes}を{nuide}からでないと、{hairemasen}', 'Kalau belum melepas sepatu, tidak bisa masuk.', "You can't go in until you take off your shoes."),
              ('{setsumeisho}を{read-te}からでないと{tsukaemasen}', 'Kalau belum membaca buku petunjuk, tidak bisa memakainya.', "You can't use it until you read the manual."),
              ('{chiketto}を{buy-te}からでないと{hairemasen}', 'Kalau belum beli tiket, tidak bisa masuk.', "You can't go in until you buy a ticket."),
              ('{homework}を{do-te}からでないと{part-time}は{cannot-masen}', 'Kalau belum mengerjakan PR, tidak bisa kerja sambilan.', "You can't work part time until you do your homework."),
              ('{ooya}に{kiite}からでないと{kimeraremasen}', 'Kalau belum bertanya ke pemilik rumah, tidak bisa memutuskan.', "I can't decide until I ask the landlord."),
          ])
    s.pat('zuni-sumu', 'V(ない)ずにすむ',
          ('Pakai 〜ずにすむ kalau ternyata tidak perlu melakukan hal yang merepotkan.', 'Use 〜ずにすむ when it turns out you do not have to do something bothersome.'),
          ('Pakai ずにすみました untuk arti "untung tidak perlu …"', 'Use ずにすみました to mean "luckily did not have to …"'),
          ('Untung tidak perlu', 'Luckily did not have to'),
          ['kami-hair', 'kawakasazuni', 'kakezuni', 'matazuni', 'nisemono', 'fukushuu', 'youten'], [
              ('{friend}が{come-te}くれたので{matazuni}すみました', 'Teman datang, jadi saya tidak perlu menunggu.', 'My friend came, so I did not have to wait.'),
              ('{umbrella}があったから、{kami-hair}を{kawakasazuni}すみました', 'Karena bawa payung, saya tidak perlu mengeringkan rambut.', "I had an umbrella, so I didn't have to dry my hair."),
              ('{ooya}が{iru-masu}から{kagi}を{kakezuni}すみます', 'Karena pemilik rumah ada, saya tidak perlu mengunci.', "The landlord is home, so I don't have to lock up."),
              ('{station}が{near-a}から{map}を{tsukawazuni}すみました', 'Karena stasiunnya dekat, saya tidak perlu pakai peta.', "The station was close, so I didn't need a map."),
              ('{yesterday}は{free-time}だったから{work-n}をせずにすみました', 'Kemarin saya senggang, jadi tidak perlu bekerja.', "I was free yesterday, so I didn't have to work."),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Kuil dan sejarah', 'Temples and history'), [
        W('kiyomizudera', 'きよみずでら', 'Kiyomizudera', 'Kiyomizudera'),
        W('bunka', 'ぶんか', 'budaya', 'culture', '文化'),
        W('kenkyuu', 'けんきゅう', 'penelitian', 'research', '研究'),
        W('arashiyama', 'あらしやま', 'Arashiyama', 'Arashiyama'),
        W('kinen', 'きねん', 'kenangan, peringatan', 'commemoration', '記念'),
        W('osake', 'おさけ', 'sake, minuman keras', 'sake, alcohol', 'お酒'),
        W('tera', 'てら', 'kuil (dalam nama)', 'temple (in names)', '寺'),
        W('shuumatsu', 'しゅうまつ', 'akhir pekan', 'weekend', '週末'),
        F('yobaremasu', 'よばれます', 'disebut', 'is called', '呼ばれます'),
        F('nite-iru', 'にている', 'mirip', 'look alike', '似ている'),
        W('na-n', 'な', 'nama', 'name', '名'),
        W('kako', 'かこ', 'masa lalu', 'the past', '過去'),
        W('genzai', 'げんざい', 'saat ini, masa kini', 'the present', '現在'),
        W('kodai', 'こだい', 'zaman kuno', 'ancient times', '古代'),
        W('hozon', 'ほぞん', 'pelestarian, penyimpanan', 'preservation, saving', '保存'),
        W('engeki', 'えんげき', 'drama, teater', 'theater, drama', '演劇'),
        W('haiyuu', 'はいゆう', 'aktor, pemeran', 'actor, actress', '俳優'),
        W('kantoku', 'かんとく', 'sutradara, pelatih', 'director, coach', '監督'),
        W('yurai', 'ゆらい', 'asal-usul', 'origin', '由来'),
        W('densetsu', 'でんせつ', 'legenda', 'legend', '伝説'),
        W('hyougen', 'ひょうげん', 'ungkapan, ekspresi', 'expression', '表現'),
    ], kanji)
    s.pat('wo-chuushin-ni', 'Nをちゅうしんに',
          ('Pakai Nをちゅうしんに untuk hal yang jadi pusat atau fokus utama.', 'Use Nをちゅうしんに for what is at the center or the main focus.'),
          ('Pakai をちゅうしんに sesudah kata benda untuk arti "berpusat pada …"', 'Use をちゅうしんに after a noun to mean "centered on …"'),
          ('Berpusat pada', 'Centered on'),
          ['kiyomizudera', 'bunka', 'kenkyuu', 'kako', 'genzai', 'kodai', 'hozon'], [
              ('{kiyomizudera}をちゅうしんに{walk-masu}', 'Saya berjalan-jalan berpusat di sekitar Kiyomizudera.', 'I walk around with Kiyomizudera at the center.'),
              ('{kyoto}の{rekishi}をちゅうしんに{benkyoushiteimasu}', 'Saya belajar dengan fokus pada sejarah Kyoto.', "I'm studying with a focus on Kyoto's history."),
              ('{japan}の{bunka}をちゅうしんに{kenkyuu}をします', 'Saya meneliti dengan fokus pada budaya Jepang.', 'I do research with a focus on Japanese culture.'),
              ('{station}をちゅうしんに{shop}が{many}あります', 'Banyak toko berpusat di sekitar stasiun.', 'There are lots of shops around the station.'),
              ('{temple}をちゅうしんに{town}が{dekimashita}', 'Kota terbentuk berpusat di sekitar kuil.', 'The town grew up around the temple.'),
          ])
    s.pat('wo-hajime', 'Nをはじめ',
          ('Pakai Nをはじめ untuk menyebut contoh utama dari banyak hal sejenis.', 'Use Nをはじめ to name the leading example among many similar things.'),
          ('Pakai をはじめ sesudah kata benda untuk arti "mulai dari …"', 'Use をはじめ after a noun to mean "starting with …"'),
          ('Mulai dari', 'Starting with'),
          ['arashiyama', 'kinen', 'osake', 'shuumatsu', 'engeki', 'haiyuu', 'kantoku'], [
              ('{kinkakuji}をはじめ{famous}な{temple}に{go-mashita}', 'Saya pergi ke kuil terkenal, mulai dari Kinkakuji.', 'I went to famous temples, starting with Kinkakuji.'),
              ('{arashiyama}をはじめ{pretty}な{place-n}が{many-a}です', 'Banyak tempat indah, mulai dari Arashiyama.', 'There are many pretty places, starting with Arashiyama.'),
              ('{tea}をはじめ{osake}も{famous}です', 'Mulai dari teh, sake juga terkenal.', 'Starting with tea, its sake is famous too.'),
              ('{shuumatsu}は{family}をはじめ{friend}も{come-masu}', 'Akhir pekan nanti, mulai dari keluarga, teman juga datang.', 'This weekend, starting with my family, friends are coming too.'),
              ('{kinen}の{photo}をはじめ{various}な{thing-n}を{receive-mashita}', 'Saya dapat banyak hal, mulai dari foto kenangan.', 'I got lots of things, starting with a commemorative photo.'),
          ])
    s.pat('koto-kara', '〜ことから',
          ('Pakai 〜ことから untuk alasan atau asal-usul sesuatu, terutama nama.', 'Use 〜ことから for the reason or origin of something, especially a name.'),
          ('Pakai ことから sesudah kalimat biasa untuk arti "karena …, maka …"', 'Use ことから after a plain clause to mean "from the fact that …"'),
          ('Asal-usulnya', 'Where it comes from'),
          ['tera', 'yobaremasu', 'nite-iru', 'na-n', 'yurai', 'densetsu', 'hyougen'], [
              ('{water}が{pretty}なことから{kiyomizudera}という{na-n}になりました', 'Karena airnya jernih, kuil itu diberi nama Kiyomizudera.', 'Because the water is clear, it got the name Kiyomizudera.'),
              ('{temple}が{many-a}ことから{tera}の{town}と{yobaremasu}', 'Karena kuilnya banyak, kota ini disebut kota kuil.', 'Because there are so many temples, it is called a temple town.'),
              ('{koe}が{nite-iru}ことから{family}だと{understand-masu}', 'Dari suaranya yang mirip, tampak mereka sekeluarga.', 'From their similar voices, you can tell they are family.'),
              ('{face}が{nite-iru}ことから{siblings}だと{understand-masu}', 'Karena wajahnya mirip, ketahuan mereka bersaudara.', 'From how alike their faces are, I could tell they were siblings.'),
              ('{sakura}が{many-a}ことから{this-n}{road}は{famous}です', 'Karena banyak sakuranya, jalan ini terkenal.', 'Because of all the cherry trees, this road is famous.'),
          ])
    return s.build()


def s4(kanji):
    s = _src(4, ('Upacara teh', 'The tea ceremony'), [
        W('sadou', 'さどう', 'upacara teh', 'tea ceremony', '茶道'),
        W('matcha', 'まっちゃ', 'teh hijau bubuk (matcha)', 'matcha', '抹茶'),
        W('wagashi', 'わがし', 'kue Jepang', 'Japanese sweets', '和菓子'),
        F('shirabeta', 'しらべた', 'mencari tahu (lampau)', 'looked up', '調べた'),
        F('soudanshita', 'そうだんした', 'berunding (lampau)', 'consulted', '相談した'),
        F('naraeru', 'ならえる', 'bisa belajar', 'can learn', '習える'),
        F('kikanai', 'きかない', 'tidak bertanya', 'not ask', '聞かない'),
        W('ryoushin', 'りょうしん', 'orang tua', 'parents', '両親'),
        W('osahou', 'おさほう', 'tata krama', 'etiquette', 'お作法'),
        F('oboereba', 'おぼえれば', 'kalau hafal', 'if you memorize', '覚えれば'),
        F('areba', 'あれば', 'kalau ada', 'if there is'),
        W('chikara', 'ちから', 'tenaga, kekuatan', 'strength', '力'),
        W('shiawase', 'しあわせ', 'bahagia', 'happy', '幸せ'),
        W('ippanteki', 'いっぱんてき', 'umum, lazim', 'general, common', '一般的'),
        W('shinri', 'しんり', 'psikologi, batin', 'psychology, mindset', '心理'),
        W('seishitsu', 'せいしつ', 'sifat, karakter', 'nature, property', '性質'),
        W('kosei', 'こせい', 'individualitas, keunikan', 'individuality', '個性'),
        W('sainou', 'さいのう', 'bakat, talenta', 'talent', '才能'),
        W('sonkei', 'そんけい', 'rasa hormat', 'respect', '尊敬'),
        W('kansha', 'かんしゃ', 'rasa terima kasih', 'gratitude', '感謝'),
    ], kanji)
    s.pat('ta-ue-de', 'V(た)うえで',
          ('Pakai V(た)うえで untuk melakukan sesuatu sesudah V sebagai persiapan.', 'Use V(ta)うえで for doing something after V, as a preparation.'),
          ('Pakai うえで sesudah bentuk た untuk arti "setelah … baru …"', 'Use うえで after the た form to mean "after … then"'),
          ('Setelah itu baru', 'After doing that'),
          ['sadou', 'shirabeta', 'soudanshita', 'ippanteki', 'shinri', 'seishitsu'], [
              ('{sadou}について{shirabeta}うえで{classroom}に{enter-masu}', 'Saya ikut kelas setelah cari tahu upacara teh.', "I'll join the class after looking into the tea ceremony."),
              ('{family}と{soudanshita}うえで{kimeyou-v}と{think-masu}', 'Saya mau memutuskan setelah berunding dengan keluarga.', "I'll decide after talking it over with my family."),
              ('{price-n}を{shirabeta}うえで{buy-masu}', 'Saya beli setelah mencari tahu harganya.', "I'll buy it after checking the price."),
              ('{teacher}と{soudanshita}うえで{write-masu}', 'Saya menulisnya setelah berunding dengan guru.', "I'll write it after consulting my teacher."),
              ('{setsumeisho}を{read-ta}うえで{hajimemasu}', 'Saya mulai setelah membaca buku petunjuk.', "I'll start after reading the manual."),
          ])
    s.pat('nai-koto-ni-wa', 'V(ない)ことには',
          ('Pakai V(ない)ことには untuk bilang kalau belum V, hal lain tidak akan bisa.', 'Use V(nai)ことには to say that until V happens, nothing else can.'),
          ('Pakai ないことには diikuti bentuk tidak bisa untuk arti "kalau tidak …, ya tidak bisa"', 'Use ないことには with a cannot-form to mean "unless …, you cannot"'),
          ('Kalau tidak, ya tidak bisa', 'Unless you do'),
          ['matcha', 'wagashi', 'naraeru', 'kikanai', 'ryoushin', 'kosei', 'sainou'], [
              ('{drink-nai}ことには{matcha}の{aji}は{understand-masen}', 'Kalau tidak diminum, rasa matcha tidak akan ketahuan.', "Unless you drink it, you won't know what matcha tastes like."),
              ('{wagashi}は{eat-nai}ことには{like-na}か{dislike-na}か{understand-masen}', 'Kue Jepang itu, kalau tidak dimakan, tidak ketahuan suka atau tidak.', "Unless you eat Japanese sweets, you won't know if you like them."),
              ('{practice-n}しないことには{skilled}になりません', 'Kalau tidak berlatih, tidak akan jadi jago.', "Unless you practice, you won't get good."),
              ('{ryoushin}に{kikanai}ことには{kimeraremasen}', 'Kalau tidak bertanya ke orang tua, tidak bisa memutuskan.', "I can't decide unless I ask my parents."),
              ('{go-te}みないことには{naraeru}か{understand-masen}', 'Kalau tidak dicoba datang, tidak tahu bisa belajar atau tidak.', "Unless I go and see, I won't know if I can learn there."),
          ])
    s.pat('sae-ba', 'Nさえ〜ば',
          ('Pakai Nさえ〜ば untuk satu syarat yang sudah cukup.', 'Use Nさえ〜ば for the one condition that is enough.'),
          ('Pakai さえ sesudah kata benda lalu bentuk ば untuk arti "asal … saja"', 'Use さえ after a noun, then a ば form, to mean "as long as …"'),
          ('Asal itu saja', 'As long as'),
          ['osahou', 'oboereba', 'areba', 'chikara', 'shiawase', 'sonkei', 'kansha'], [
              ('{osahou}さえ{oboereba}{who}でも{can-masu}', 'Asal hafal tata kramanya, siapa pun bisa.', 'As long as you learn the etiquette, anyone can do it.'),
              ('{hours-time}さえ{areba}{every-day}{learn-masu}', 'Asal ada waktu, saya belajar tiap hari.', 'As long as I have time, I learn every day.'),
              ('{tea}さえ{areba}{shiawase}です', 'Asal ada teh, saya bahagia.', "As long as there's tea, I'm happy."),
              ('{chikara}さえ{areba}{all-right}です', 'Asal punya tenaga, tidak apa-apa.', "As long as you have the strength, you'll be fine."),
              ('{camera}さえ{areba}{fun-a}です', 'Asal ada kamera, saya senang.', "As long as I have a camera, I'm having fun."),
          ])
    return s.build()


def s5(kanji):
    s = _src(5, ('Musim momiji', 'Autumn leaves season'), [
        W('momiji', 'もみじ', 'daun merah musim gugur', 'autumn leaves'),
        F('akaku-narimasu', 'あかくなります', 'jadi merah', 'turn red', '赤くなります'),
        W('kouyou', 'こうよう', 'masa daun berubah warna', 'leaf-viewing season', '紅葉'),
        W('juuichigatsu', 'じゅういちがつ', 'November', 'November', '十一月', '11月'),
        W('kouji', 'こうじ', 'pekerjaan konstruksi', 'construction work', '工事'),
        W('nagai-aida', 'ながいあいだ', 'lama sekali', 'for a long time', '長い間'),
        W('juunen', 'じゅうねん', 'sepuluh tahun', 'ten years', '十年', '10年'),
        W('ichinenjuu', 'いちねんじゅう', 'sepanjang tahun', 'all year round', '一年中'),
        W('shiki', 'しき', 'empat musim', 'four seasons', '四季'),
        W('eda', 'えだ', 'dahan, ranting', 'branch', '枝'),
        W('nekko', 'ねっこ', 'akar', 'root', '根っこ'),
        W('tane', 'たね', 'benih, biji', 'seed', '種'),
        W('hikari', 'ひかり', 'cahaya, sinar', 'light', '光'),
        W('kage', 'かげ', 'bayangan', 'shadow', '影'),
        W('taki', 'たき', 'air terjun', 'waterfall', '滝'),
        W('saka', 'さか', 'tanjakan, lereng', 'slope, hill', '坂'),
        W('fuukei', 'ふうけい', 'pemandangan', 'scenery, landscape', '風景'),
        W('chiri', 'ちり', 'geografi', 'geography', '地理'),
    ], kanji)
    s.pat('ni-tsurete', 'V(kamus)／Nにつれて',
          ('Pakai につれて untuk perubahan yang ikut terjadi seiring perubahan lain.', 'Use につれて for a change that happens along with another change.'),
          ('Pakai につれて sesudah kata kerja perubahan untuk arti "seiring …"', 'Use につれて after a verb of change to mean "as …"'),
          ('Seiring waktu', 'As it changes'),
          ['momiji', 'akaku-narimasu', 'shiki', 'eda', 'nekko', 'tane'], [
              ('{will-become-cold}につれて{momiji}が{akaku-narimasu}', 'Seiring udara makin dingin, daunnya makin merah.', 'As it gets colder, the leaves turn red.'),
              ('{suzushiku}なるにつれて{mountain}が{akaku-narimasu}', 'Seiring udara makin sejuk, gunungnya makin merah.', 'As it gets cooler, the mountains turn red.'),
              ('{jinkou}が{fueru-v}につれて{town}が{ookiku}なりました', 'Seiring penduduk bertambah, kotanya makin besar.', 'As the population grew, the town got bigger.'),
              ('{practice-n}が{fueru-v}につれて{skilled}になります', 'Seiring latihan bertambah, makin jago.', 'As you practice more, you get better.'),
              ('{kankoukyaku}が{fueru-v}につれて{shop}も{fuemashita}', 'Seiring wisatawan bertambah, toko juga bertambah.', 'As tourists increased, so did the shops.'),
          ])
    s.pat('ni-kakete', 'N1からN2にかけて',
          ('Pakai N1からN2にかけて untuk rentang waktu atau tempat yang kira-kira.', 'Use N1からN2にかけて for a rough span of time or place.'),
          ('Pakai からN2にかけて untuk arti "dari … sampai sekitar …"', 'Use からN2にかけて to mean "from … through …"'),
          ('Dari sampai sekitar', 'From through'),
          ['kouyou', 'juuichigatsu', 'kouji', 'hikari', 'kage', 'taki', 'saka'], [
              ('{ten}{month-o}から{juuichigatsu}にかけて{kouyou}が{pretty}です', 'Dari Oktober sampai November, daun gugurnya indah.', 'From October through November, the autumn leaves are pretty.'),
              ('{am}から{noon}にかけて{rain}が{futta}そうです', 'Katanya dari pagi sampai siang hujan.', 'I hear it rained from morning through noon.'),
              ('{station}から{temple}にかけて{kouji}があります', 'Ada pekerjaan konstruksi dari stasiun sampai kuil.', "There's construction from the station to the temple."),
              ('{fri}から{sun}にかけて{travel}をします', 'Saya jalan-jalan dari Jumat sampai Minggu.', "I'm traveling from Friday through Sunday."),
              ('{autumn}から{winter}にかけて{kankoukyaku}が{many-a}です', 'Dari musim gugur sampai musim dingin, wisatawannya banyak.', 'There are lots of tourists from autumn into winter.'),
          ])
    s.pat('ni-watatte', 'Nにわたって',
          ('Pakai Nにわたって untuk sesuatu yang berlangsung di seluruh rentang waktu atau tempat yang panjang.', 'Use Nにわたって for something that spans a whole long period or area.'),
          ('Pakai にわたって sesudah jangka waktu atau tempat untuk arti "selama / di sepanjang …"', 'Use にわたって after a period or area to mean "over / throughout …"'),
          ('Selama itu', 'Throughout'),
          ['nagai-aida', 'juunen', 'ichinenjuu', 'fuukei', 'chiri'], [
              ('{juunen}にわたって{kyoto}の{rekishi}を{kenkyuu}しています', 'Selama sepuluh tahun, saya meneliti sejarah Kyoto.', 'I have researched Kyoto history for ten years.'),
              ('{nagai-aida}にわたって{this-n}{matsuri}が{hirakareteimasu}', 'Festival ini berlangsung selama waktu yang lama.', 'This festival has continued for a long time.'),
              ('{nagai-aida}にわたって{rain}が{furitsuzukete-imasu}', 'Hujan terus turun selama waktu yang lama.', 'It has kept raining for a long time.'),
              ('{ichinenjuu}{kankoukyaku}が{come-masu}', 'Wisatawan datang sepanjang tahun.', 'Tourists come all year round.'),
          ], writes=2)
    return s.build()


def s6(kanji):
    s = _src(6, ('Sungai Kamo', 'The Kamo River'), [
        W('kamogawa', 'かもがわ', 'Sungai Kamo', 'Kamo River', '鴨川'),
        W('nagareru', 'ながれる', 'mengalir', 'to flow', '流れる'),
        W('take', 'たけ', 'bambu', 'bamboo', '竹'),
        W('kishi', 'きし', 'tepi sungai', 'riverbank', '岸'),
        W('yorimichi', 'よりみち', 'mampir di jalan', 'stopping by on the way', '寄り道'),
        W('intaanetto', 'インターネット', 'internet', 'internet'),
        W('kekka', 'けっか', 'hasil', 'result', '結果'),
        W('sanjuppun', 'さんじゅっぷん', 'tiga puluh menit', 'thirty minutes', '三十分', '30分'),
        F('narande-imasu', 'ならんでいます', 'berjajar', 'are lined up', '並んでいます'),
        F('kawaru', 'かわる', 'berganti', 'change', '変わる'),
        W('iwa', 'いわ', 'batu karang', 'rock', '岩'),
        W('kusa', 'くさ', 'rumput', 'grass', '草'),
        W('gakki', 'がっき', 'alat musik', 'musical instrument', '楽器'),
        W('eizou', 'えいぞう', 'gambar bergerak, video', 'video, footage', '映像'),
        W('onsei', 'おんせい', 'suara audio', 'voice, audio', '音声'),
        W('bunpou', 'ぶんぽう', 'tata bahasa', 'grammar', '文法'),
        W('goi', 'ごい', 'kosakata', 'vocabulary', '語彙'),
        W('bamen', 'ばめん', 'adegan, situasi', 'scene, setting', '場面'),
        W('danraku', 'だんらく', 'paragraf', 'paragraph', '段落'),
        W('tan-i', 'たんい', 'satuan, SKS', 'unit, course credit', '単位'),
        W('shusseki', 'しゅっせき', 'kehadiran', 'attendance', '出席'),
    ], kanji)
    s.pat('ni-sotte', 'Nにそって',
          ('Pakai Nにそって untuk bergerak atau berada mengikuti garis panjang seperti sungai atau jalan.', 'Use Nにそって for moving or lying along something long, like a river or road.'),
          ('Pakai にそって sesudah kata benda untuk arti "menyusuri …"', 'Use にそって after a noun to mean "along …"'),
          ('Menyusuri', 'Along'),
          ['kamogawa', 'nagareru', 'kishi', 'yorimichi', 'narande-imasu', 'take', 'iwa', 'kusa'], [
              ('{kamogawa}にそって{walk-masu}', 'Saya berjalan menyusuri Sungai Kamo.', 'I walk along the Kamo River.'),
              ('{road}にそって{take}が{narande-imasu}', 'Bambu berjajar menyusuri jalan.', 'Bamboo lines the path.'),
              ('{road}にそって{small}{shop}が{narande-imasu}', 'Toko kecil berjajar menyusuri jalan.', 'Little shops line the street.'),
              ('{kishi}にそって{bicycle}に{ride-masu}', 'Saya naik sepeda menyusuri tepi sungai.', 'I ride my bike along the riverbank.'),
              ('{river}が{nagareru}ほうにそって{yorimichi}しました', 'Saya mampir-mampir menyusuri arah aliran sungai.', 'I wandered along the way the river flows.'),
          ])
    s.pat('wo-tooshite', 'Nをとおして',
          ('Pakai Nをとおして untuk perantara atau cara mendapat sesuatu.', 'Use Nをとおして for the means or channel through which something happens.'),
          ('Pakai をとおして sesudah kata benda untuk arti "melalui …"', 'Use をとおして after a noun to mean "through …"'),
          ('Melalui', 'Through'),
          ['intaanetto', 'kekka', 'gakki', 'eizou', 'onsei', 'bunpou', 'goi'], [
              ('{friend}をとおして{ooya}を{know-te-imasu}', 'Saya kenal pemilik rumah melalui teman.', 'I know the landlord through a friend.'),
              ('{part-time}をとおして{various}な{experience}をしました', 'Saya dapat banyak pengalaman melalui kerja sambilan.', 'I gained all kinds of experience through my part-time job.'),
              ('{intaanetto}をとおして{word-n}を{study-masu}', 'Saya belajar bahasa melalui internet.', 'I study the language through the internet.'),
              ('{exam-n}の{kekka}をとおして{self-by}の{weak-a}ところが{understand-masu}', 'Melalui hasil ujian, saya tahu kelemahan saya.', 'Through my exam results, I see my weak points.'),
              ('{window}をとおして{river}が{miemasu}', 'Sungai terlihat melalui jendela.', 'You can see the river through the window.'),
          ])
    s.pat('goto-ni', 'Nごとに',
          ('Pakai Nごとに untuk sesuatu yang terjadi tiap satuan waktu atau tiap hal.', 'Use Nごとに for something that happens every unit of time or with each thing.'),
          ('Pakai ごとに sesudah kata benda untuk arti "setiap …"', 'Use ごとに after a noun to mean "every …"'),
          ('Setiap', 'Every'),
          ['sanjuppun', 'kawaru', 'bamen', 'danraku', 'tan-i', 'shusseki'], [
              ('{season}ごとに{river}の{color}が{kawarimasu}', 'Setiap musim, warna sungai berganti.', 'The color of the river changes every season.'),
              ('{sanjuppun}ごとに{bus}が{come-masu}', 'Bus datang setiap tiga puluh menit.', 'A bus comes every thirty minutes.'),
              ('{station}ごとに{train}が{stop-masu}', 'Keretanya berhenti di setiap stasiun.', 'The train stops at every station.'),
              ('{season}ごとに{wagashi}が{kawaru}そうです', 'Katanya kue Jepangnya berganti setiap musim.', 'I hear the sweets change every season.'),
              ('{room}ごとに{window}があります', 'Setiap kamar punya jendela.', 'Every room has a window.'),
          ])
    return s.build()


def s7(kanji):
    s = _src(7, ('Kerajinan Kyoto', 'Kyoto crafts'), [
        W('origami', 'おりがみ', 'origami', 'origami', '折り紙'),
        F('tsukurikake', 'つくりかけ', 'setengah jadi (dibuat)', 'half-made', '作りかけ'),
        F('yomikake', 'よみかけ', 'setengah dibaca', 'half-read', '読みかけ'),
        F('tabekake', 'たべかけ', 'setengah dimakan', 'half-eaten', '食べかけ'),
        W('shokunin', 'しょくにん', 'perajin', 'craftsperson', '職人'),
        F('tsukaikiru', 'つかいきる', 'memakai sampai habis', 'use up', '使い切る'),
        F('hashirikiru', 'はしりきる', 'berlari sampai akhir', 'run to the end', '走り切る'),
        F('yomikiru', 'よみきる', 'membaca sampai habis', 'read to the end', '読み切る'),
        W('dekitate', 'できたて', 'baru jadi', 'freshly made', 'でき立て'),
        F('yakitate', 'やきたて', 'baru dipanggang', 'freshly baked', '焼きたて', '焼き立て'),
        F('toretate', 'とれたて', 'baru dipetik', 'freshly picked', '採れたて', '取れたて', '採れ立て'),
        W('kaiga', 'かいが', 'lukisan', 'painting', '絵画'),
        W('tougei', 'とうげい', 'seni keramik', 'pottery, ceramics', '陶芸'),
        W('taitoru', 'タイトル', 'judul', 'title'),
        W('hyoushi', 'ひょうし', 'sampul buku', 'book cover', '表紙'),
        W('sozai', 'そざい', 'bahan baku, material', 'raw material', '素材'),
        W('moyou', 'もよう', 'motif, corak', 'pattern, design', '模様'),
        W('katachi', 'かたち', 'bentuk', 'shape, form', '形'),
        W('bijutsu', 'びじゅつ', 'seni rupa', 'fine arts', '美術'),
        W('sakusha', 'さくしゃ', 'pencipta, pengarang', 'creator, author', '作者'),
        W('hakkou', 'はっこう', 'penerbitan', 'publication', '発行'),
        W('shuppin', 'しゅっぴん', 'mengikutsertakan karya pameran', 'exhibiting an item', '出品'),
    ], kanji)
    s.pat('kake', 'V(ます)かけ',
          ('Pakai V(ます)かけ untuk hal yang dimulai tapi belum selesai.', 'Use V(masu)かけ for something started but not finished.'),
          ('Ganti ます dengan かけ untuk arti "setengah … "', 'Swap ます for かけ to mean "half-done"'),
          ('Setengah jalan', 'Half done'),
          ['origami', 'tsukurikake', 'yomikake', 'tabekake', 'kaiga', 'tougei', 'taitoru', 'hyoushi'], [
              ('{tsukurikake}の{origami}が{desk}にあります', 'Ada origami setengah jadi di meja.', "There's a half-made origami on the desk."),
              ('{yomikake}の{book}を{train}で{read-masu}', 'Saya membaca buku yang setengah dibaca di kereta.', 'I read my half-finished book on the train.'),
              ('{tabekake}の{wagashi}を{cat}が{eat-mashita}', 'Kucing memakan kue Jepang yang setengah dimakan.', 'The cat ate my half-eaten sweet.'),
              ('{tsukurikake}の{chair}が{narande-imasu}', 'Kursi setengah jadi berjajar.', 'Half-made chairs are lined up.'),
              ('{yomikake}の{letter}を{bag}に{iremashita}', 'Saya memasukkan surat yang setengah dibaca ke tas.', 'I put the half-read letter in my bag.'),
          ])
    s.pat('kiru', 'V(ます)きる',
          ('Pakai V(ます)きる untuk melakukan sesuatu sampai benar-benar habis atau selesai.', 'Use V(masu)きる for doing something completely, to the very end.'),
          ('Ganti ます dengan きる untuk arti "… sampai habis"', 'Swap ます for きる to mean "… all the way"'),
          ('Sampai habis', 'All the way'),
          ['shokunin', 'tsukaikiru', 'hashirikiru', 'yomikiru', 'sozai', 'moyou', 'katachi'], [
              ('{shokunin}は{paper}を{tsukaikiru}そうです', 'Katanya perajin memakai kertasnya sampai habis.', 'I hear craftspeople use up every bit of the paper.'),
              ('{saigo}まで{hashirikiru}つもりです', 'Saya berniat berlari sampai akhir.', 'I plan to run all the way to the end.'),
              ('{one-day}で{book}を{yomikiru}つもりです', 'Saya berniat membaca buku sampai habis dalam sehari.', 'I plan to read the whole book in one day.'),
              ('{hitori}で{hashirikiru}のは{difficult-a}です', 'Sulit berlari sampai akhir sendirian.', "It's hard to run all the way on your own."),
          ])
    s.pat('tate', 'V(ます)たて',
          ('Pakai V(ます)たて untuk sesuatu yang baru saja dibuat atau dilakukan.', 'Use V(masu)たて for something that was just made or done.'),
          ('Ganti ます dengan たて untuk arti "baru saja …"', 'Swap ます for たて to mean "freshly …"'),
          ('Baru saja jadi', 'Freshly made'),
          ['dekitate', 'yakitate', 'toretate', 'bijutsu', 'sakusha', 'hakkou', 'shuppin'], [
              ('{dekitate}の{wagashi}を{eat-mashita}', 'Saya makan kue Jepang yang baru jadi.', 'I ate a freshly made sweet.'),
              ('{yakitate}の{bread}は{delicious}です', 'Roti yang baru dipanggang enak.', 'Freshly baked bread is delicious.'),
              ('{toretate}の{vegetable}を{buy-mashita}', 'Saya membeli sayur yang baru dipetik.', 'I bought freshly picked vegetables.'),
              ('{dekitate}の{chair}は{pretty}です', 'Kursi yang baru jadi itu bagus.', 'The freshly made chair looks lovely.'),
              ('{yakitate}は{hot}から{slowly}{tabete}ください', 'Yang baru dipanggang itu panas, jadi makan pelan-pelan.', "It's fresh out of the oven, so eat it slowly."),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Kampus Kyoto', 'Kyoto campus'), [
        W('kyouju', 'きょうじゅ', 'profesor', 'professor', '教授'),
        W('shiji', 'しじ', 'arahan, instruksi', 'instructions', '指示'),
        W('houhou', 'ほうほう', 'cara, metode', 'method', '方法'),
        W('kankyou', 'かんきょう', 'lingkungan', 'environment', '環境'),
        W('jidai', 'じだい', 'zaman', 'era', '時代'),
        W('kaihatsu', 'かいはつ', 'pengembangan', 'development', '開発'),
        W('kyuuryou', 'きゅうりょう', 'gaji', 'salary', '給料'),
        W('koutsuuhi', 'こうつうひ', 'ongkos transportasi', 'travel costs', '交通費'),
        W('kare', 'かれ', 'dia (laki-laki)', 'he', '彼'),
        W('koushi', 'こうし', 'dosen, instruktur', 'lecturer', '講師'),
        W('zemi', 'ゼミ', 'seminar kelas', 'seminar'),
        W('sankou', 'さんこう', 'referensi, acuan', 'reference', '参考'),
        W('inyou', 'いんよう', 'kutipan', 'quotation, citation', '引用'),
        W('teishutsu', 'ていしゅつ', 'pengumpulan tugas/berkas', 'submission', '提出'),
        W('gakubu', 'がくぶ', 'fakultas', 'faculty', '学部'),
        W('gakka', 'がっか', 'jurusan, mata pelajaran', 'academic department', '学科'),
        W('tougi', 'とうぎ', 'diskusi formal', 'discussion, debate', '討議'),
        W('hatsumei', 'はつめい', 'ciptaan baru', 'invention', '発明'),
        W('kaishaku', 'かいしゃく', 'penafsiran, interpretasi', 'interpretation', '解釈'),
        W('shougakukin', 'しょうがくきん', 'beasiswa', 'scholarship', '奨学金'),
        W('repooto', 'レポート', 'laporan tugas', 'report'),
        W('suugaku', 'すうがく', 'matematika', 'mathematics', '数学'),
        W('juken', 'じゅけん', 'mengikuti ujian masuk', 'taking an exam', '受験'),
    ], kanji)
    s.pat('ni-shitagatte', 'Nにしたがって',
          ('Pakai Nにしたがって untuk mengikuti arahan, aturan, atau perubahan.', 'Use Nにしたがって for following instructions, rules, or a change.'),
          ('Pakai にしたがって sesudah kata benda untuk arti "mengikuti …"', 'Use にしたがって after a noun to mean "following …"'),
          ('Mengikuti', 'Following'),
          ['kyouju', 'shiji', 'houhou', 'koushi', 'zemi', 'sankou', 'inyou', 'teishutsu'], [
              ('{kyouju}の{shiji}にしたがって{kenkyuu}します', 'Saya meneliti mengikuti arahan profesor.', "I do my research following the professor's instructions."),
              ('{kisoku}にしたがって{gomi}を{dashimashita}', 'Saya membuang sampah mengikuti peraturan.', 'I put out the trash following the rules.'),
              ('{setsumeisho}の{houhou}にしたがって{make-mashita}', 'Saya membuatnya mengikuti cara di buku petunjuk.', 'I made it following the method in the manual.'),
              ('{map}にしたがって{walk-masu}', 'Saya berjalan mengikuti peta.', 'I walk following the map.'),
              ('{teacher}の{shiji}にしたがってください', 'Silakan ikuti arahan guru.', "Please follow the teacher's instructions."),
          ])
    s.pat('to-tomo-ni', 'Nとともに',
          ('Pakai Nとともに untuk "bersama" atau "seiring" dengan gaya yang lebih resmi.', 'Use Nとともに for "together with" or "along with", in a more formal tone.'),
          ('Pakai とともに sesudah kata benda untuk arti "bersama / seiring …"', 'Use とともに after a noun to mean "together with / along with …"'),
          ('Bersama dengan', 'Along with'),
          ['kankyou', 'jidai', 'kaihatsu', 'gakubu', 'gakka', 'tougi', 'hatsumei', 'kaishaku'], [
              ('{family}とともに{kyoto}に{live-te-imasu}', 'Saya tinggal di Kyoto bersama keluarga.', 'I live in Kyoto with my family.'),
              ('{jidai}とともに{town}が{kawarimasu}', 'Kota berubah seiring zaman.', 'The town changes with the times.'),
              ('{kaihatsu}とともに{kankyou}が{kawarimasu}', 'Lingkungannya berubah seiring pembangunan.', 'The environment changes along with development.'),
              ('{friend}とともに{kenkyuu}をします', 'Saya meneliti bersama teman.', 'I do research together with friends.'),
              ('{season}とともに{wagashi}も{kawarimasu}', 'Kue Jepangnya juga berganti seiring musim.', 'The sweets change along with the seasons.'),
          ])
    s.pat('ni-kuwaete', 'Nにくわえて',
          ('Pakai Nにくわえて untuk menambah satu hal lagi ke hal yang sudah disebut.', 'Use Nにくわえて to add one more thing to what was already mentioned.'),
          ('Pakai にくわえて sesudah kata benda untuk arti "selain …, juga"', 'Use にくわえて after a noun to mean "in addition to …"'),
          ('Selain itu juga', 'On top of that'),
          ['kyuuryou', 'koutsuuhi', 'kare', 'shougakukin', 'repooto', 'suugaku', 'juken'], [
              ('{kyuuryou}にくわえて{koutsuuhi}も{receive-masu}', 'Selain gaji, ongkos transportasi juga dapat.', 'On top of the pay, I also get travel costs.'),
              ('{benkyou}にくわえて{part-time}もします', 'Selain belajar, saya juga kerja sambilan.', 'In addition to studying, I also work part time.'),
              ('{rain}にくわえて{wind}も{strong-a}です', 'Selain hujan, anginnya juga kencang.', 'On top of the rain, the wind is strong too.'),
              ('{kare}は{benkyou}にくわえて{sports}も{tokui}です', 'Selain belajar, dia juga jago olahraga.', "On top of studying, he's good at sports too."),
              ('{homework}にくわえて{exam-n}も{aru-masu}', 'Selain PR, ada ujian juga.', 'On top of homework, there is an exam too.'),
          ])
    return s.build()
