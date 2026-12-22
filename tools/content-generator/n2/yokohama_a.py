"""Yokohama (N2) Paw sumber 1–8: pelabuhan, Chukagai, Gudang Bata Merah, bisnis, kerja tim, keuangan, pantai, cuaca."""
from n4.common import N4_KNOWN, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 193


class _YokohamaPaw(SrcPaw):
    """Kata lama (N5–N2 Shizuoka) boleh ditulis di daftar kata langkah; yang dikenalkan hanya kata baru Yokohama."""

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        words = [w for w in words if w in self.keys or w not in N4_KNOWN]
        super().pat(key, title, reason, body, step_title, words, lines, writes)


def _src(number, title, words, kanji):
    return _YokohamaPaw(number, title, words, kanji, first=FIRST)


def s1(kanji):
    s = _src(1, ('Pelabuhan Yokohama', 'Port of Yokohama'), [
        W('yokohama', 'よこはま', 'Yokohama', 'Yokohama', '横浜'),
        W('wangan', 'わんがん', 'tepi teluk', 'bayfront', '湾岸'),
        W('boueki', 'ぼうえき', 'perdagangan', 'trade', '貿易'),
        W('keiyaku', 'けいやく', 'kontrak', 'contract', '契約'),
        W('koukai', 'こうかい', 'pelayaran', 'voyage', '航海', new_sense=True),
        W('shukuhaku', 'しゅくはく', 'menginap, bermalam', 'staying overnight', '宿泊'),
        W('nagameru', 'ながめる', 'memandang', 'to gaze at', '眺める'),
        W('toudai', 'とうだい', 'mercusuar', 'lighthouse', '灯台'),
        W('minatomirai', 'みなとみらい', 'Minato Mirai', 'Minato Mirai'),
        W('kaikoku', 'かいこく', 'pembukaan negara', 'opening of the country', '開国'),
        W('zeikan', 'ぜいかん', 'bea cukai', 'customs', '税関'),
        W('kouro', 'こうろ', 'rute pelayaran', 'sea route, shipping lane', '航路'),
        W('teihaku', 'ていはく', 'berlabuh', 'anchorage, mooring', '停泊'),
        W('kamotsu', 'かもつ', 'kargo, muatan', 'cargo, freight', '貨物'),
        W('funabin', 'ふなびん', 'pengiriman laut', 'sea mail, surface mail', '船便'),
        W('senchou', 'せんちょう', 'kapten kapal', 'ship captain', '船長'),
        W('hatoba', 'はとば', 'dermaga', 'wharf, pier', '波止場'),
        W('kyakusen', 'きゃくせん', 'kapal penumpang', 'passenger ship', '客船'),
    ], kanji)
    s.pat('ni-saishite', 'Nにさいして',
          ('Pakai Nにさいして untuk "pada saat / dalam rangka N" pada acara atau momen resmi.',
           'Use Nにさいして for "on the occasion of N" in formal events or milestones.'),
          ('Pakai にさいして sesudah kata benda untuk arti "pada saat … (resmi)"',
           'Use にさいして after a noun to mean "on the occasion of …"'),
          ('Pada saat resmi', 'On the occasion of'),
          ['yokohama', 'keiyaku', 'shukuhaku', 'zeikan', 'kouro', 'teihaku'], [
              ('{keiyaku}にさいして、{naiyou}をよく{kangaemasu}', 'Pada saat kontrak, saya pikirkan isinya baik-baik.', 'On signing the contract, I think it over carefully.'),
              ('{yokohama}での{shukuhaku}にさいして、{yotei}を{決めました:きめました}', 'Saat menginap di Yokohama, saya menentukan jadwal.', 'Ahead of staying in Yokohama, I set the schedule.'),
              ('{keiyaku}にさいして、{shain}が{teinei}に{setsumei}します', 'Saat kontrak, karyawan menjelaskan dengan sopan.', 'Upon signing the contract, an employee explains politely.'),
              ('{shukuhaku}にさいして、{ryoukin}と{yotei}を{shirabemasu}', 'Saat menginap, saya memeriksa tarif dan jadwal.', 'Ahead of lodging, I check the fee and schedule.'),
              ('{yokohama}での{keiyaku}にさいして、{company}へ{go-masu}', 'Dalam rangka kontrak di Yokohama, saya ke kantor.', 'For the Yokohama contract, I go to the company.'),
          ])
    s.pat('wo-keiki-ni', 'Nをけいきに',
          ('Pakai Nをけいきに untuk menjadikan suatu kejadian sebagai titik balik perubahan besar.',
           'Use Nをけいきに when an event serves as a turning point for a major change.'),
          ('Pakai をけいきに sesudah kata benda untuk arti "menjadikan … titik balik"',
           'Use をけいきに after a noun to mean "using … as a turning point"'),
          ('Sebagai titik balik', 'As a turning point'),
          ['wangan', 'boueki', 'koukai', 'kamotsu', 'funabin', 'senchou'], [
              ('{boueki}をけいきに、{yokohama}は{ookiku}{kawarimashita}', 'Berawal dari perdagangan, Yokohama berubah besar.', 'With trade as a catalyst, Yokohama changed greatly.'),
              ('{koukai}をけいきに、{world-n}の{bunka}を{know-v}ように{naru-mashita}', 'Berawal dari pelayaran, kita mengenal budaya dunia.', 'Through voyages, we came to know world culture.'),
              ('{wangan}での{boueki}をけいきに、{town}が{lively}に{naru-mashita}', 'Berawal dari perdagangan di tepi teluk, kota jadi ramai.', 'With bayfront trade, the town became lively.'),
              ('{keiyaku}をけいきに、{company}の{work-n}が{ookiku}{kawarimashita}', 'Berawal dari kontrak itu, pekerjaan perusahaan berubah besar.', "With that contract, the company's work changed greatly."),
              ('{koukai}をけいきに、{yokohama}と{world-n}の{kankei}がふかくなりました', 'Berawal dari pelayaran, hubungan Yokohama dengan dunia makin erat.', "Through voyages, Yokohama's ties with the world deepened."),
          ])
    s.pat('ni-sakidatte', 'Nにさきだって',
          ('Pakai Nにさきだって untuk langkah persiapan yang dilakukan tepat sebelum acara resmi dimulai.',
           'Use Nにさきだって for a step taken right before a formal event begins.'),
          ('Pakai にさきだって sesudah kata benda untuk arti "menjelang / sebelum …"',
           'Use にさきだって after a noun to mean "prior to / ahead of …"'),
          ('Menjelang acara', 'Prior to'),
          ['nagameru', 'toudai', 'minatomirai', 'kaikoku', 'hatoba', 'kyakusen'], [
              ('{koukai}にさきだって、{toudai}や{sea}の{safe-na}を{shirabemasu}', 'Menjelang pelayaran, saya memeriksa keselamatan mercusuar dan laut.', 'Prior to the voyage, I check the safety of the lighthouse and sea.'),
              ('{kaikoku}にさきだって、{yokohama}で{giron}が{始まりました:はじまりました}', 'Menjelang pembukaan negara, diskusi dimulai di Yokohama.', 'Prior to opening the country, debate began in Yokohama.'),
              ('{minatomirai}の{keikaku}にさきだって、{naiyou}を{shirabemasu}', 'Menjelang rencana Minato Mirai, saya cek isinya.', 'Ahead of the Minato Mirai plan, I check details.'),
              ('{boueki}にさきだって、{company}で{keiyaku}をきめました', 'Menjelang perdagangan, kantor menetapkan kontrak.', 'Prior to trade, the company settled the contract.'),
              ('{kaikoku}にさきだって、{yokohama}の{wangan}の{keikaku}がきまりました', 'Menjelang pembukaan negara, rencana tepi teluk Yokohama ditetapkan.', 'Prior to opening the country, the Yokohama bayfront plan was set.'),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Pecinan Chukagai', 'Yokohama Chinatown'), [
        W('chuukagai', 'ちゅうかがい', 'Pecinan (Chukagai)', 'Chinatown', '中華街'),
        W('kaori', 'かおり', 'aroma, wangi', 'fragrance, scent', '香り'),
        W('musu', 'むす', 'mengukus', 'to steam', '蒸す'),
        W('yaku', 'やく', 'memanggang, membakar', 'to grill, bake', '焼く'),
        W('nikuman', 'にくまん', 'bakpao daging', 'steamed meat bun', '肉まん'),
        W('honba', 'ほんば', 'tempat asli, autentik', 'authentic home', '本場'),
        W('shokuzai', 'しょくざい', 'bahan masakan', 'ingredients', '食材'),
        W('chouri', 'ちょうり', 'pengolahan masakan', 'cooking, preparation', '調理'),
        W('ryouriya', 'りょうりや', 'kedai masakan', 'eatery', '料理屋'),
        W('choumiryou', 'ちょうみりょう', 'bumbu masak', 'seasoning, condiment', '調味料'),
        W('koushinryou', 'こうしんりょう', 'rempah-rempah', 'spices', '香辛料'),
        W('manpuku', 'まんぷく', 'kenyang', 'full stomach', '満腹'),
        W('kuufuku', 'くうふく', 'lapar, perut kosong', 'hunger, empty stomach', '空腹'),
        W('shiokarai', 'しおからい', 'asin', 'salty', '塩辛い'),
        W('yuge', 'ゆげ', 'uap panas', 'steam', '湯気'),
        W('ajiwau', 'あじわう', 'menikmati rasa', 'to savor, taste', '味わう'),
        W('gaishoku', 'がいしょく', 'makan di luar', 'eating out', '外食'),
        W('bunryou', 'ぶんりょう', 'takaran, porsi', 'amount, portion', '分量'),
        W('futtou', 'ふっとう', 'mendidih', 'boiling', '沸騰'),
    ], kanji)
    s.pat('wo-towazu', 'Nをとわず',
          ('Pakai Nをとわず untuk bilang sesuatu berlaku tanpa memandang perbedaan N.',
           'Use Nをとわず to say something holds regardless of differences in N.'),
          ('Pakai をとわず sesudah kata benda untuk arti "tanpa memandang …"',
           'Use をとわず after a noun to mean "regardless of …"'),
          ('Tanpa memandang', 'Regardless of'),
          ['chuukagai', 'nikuman', 'choumiryou', 'koushinryou', 'manpuku', 'kuufuku'], [
              ('{chuukagai}は{tenki}をとわず{kankoukyaku}が{many-a}です', 'Pecinan ramai turis tanpa memandang cuaca.', 'Chinatown has many tourists regardless of weather.'),
              ('{nikuman}は{country}をとわず{like-na}な{person}が{many-a}です', 'Bakpao daging disukai orang tanpa memandang negara.', 'People love steamed buns regardless of country.'),
              ('{yokohama}の{chuukagai}はようびをとわず{lively}です', 'Pecinan Yokohama ramai tanpa memandang harinya.', 'Yokohama Chinatown is lively regardless of the day of the week.'),
              ('{chuukagai}への{chuumoku}は{season}をとわずたかいです', 'Perhatian pada Pecinan tinggi di segala musim.', 'Interest in Chinatown is high in every season.'),
              ('{nikuman}の{shop}は{tenki}をとわず{person}が{come-masu}', 'Di toko bakpao, orang-orang tetap datang tanpa memandang cuaca.', 'People visit the meat bun shop regardless of the weather.'),
          ])
    s.pat('wa-motoyori', 'Nはもとより',
          ('Pakai Nはもとより untuk bilang "N sih sudah pasti, bahkan yang lain juga".',
           'Use Nはもとより to say "N goes without saying, and even more besides".'),
          ('Pakai はもとより sesudah kata benda untuk arti "bukan hanya …, bahkan …"',
           'Use はもとより after a noun to mean "not only …, but also …"'),
          ('Apalagi, bahkan', 'Not to mention'),
          ['kaori', 'musu', 'yaku', 'shokuzai', 'shiokarai', 'yuge'], [
              ('{chuukagai}では、{kaori}はもとより{food}の{hinshitsu}も{subarashii}です', 'Di Pecinan, bukan hanya aromanya, kualitas makanannya juga luar biasa.', 'In Chinatown, not only the aroma, but the food quality is wonderful too.'),
              ('{shokuzai}はもとより、{musu}か{yaku}かも{taisetsu}です', 'Bukan hanya bahan, cara kukus atau panggang penting.', 'Not only ingredients, steaming or grilling matters.'),
              ('{spicy}{food}はもとより、{nikuman}も{delicious}です', 'Bukan hanya makanan pedas, bakpao juga enak.', 'Not only spicy food, meat buns are tasty too.'),
              ('{this-n}{food}は{kaori}はもとより、{plate}の{color}も{chuumoku}されています', 'Makanan ini bukan hanya aromanya, warna piringnya juga disorot.', 'Not only the aroma of this food, its plate color draws attention too.'),
              ('{yokohama}は{japanese}はもとより{foreigner}にも{famous}です', 'Yokohama terkenal bagi orang Jepang dan asing.', 'Yokohama is famous with Japanese people and foreigners alike.'),
          ])
    s.pat('dake-atte', '〜だけあって',
          ('Pakai 〜だけあって untuk memuji sesuatu yang memang sesuai dengan reputasi atau usahanya.',
           'Use 〜だけあって to praise something that truly lives up to its reputation or effort.'),
          ('Pakai だけあって sesudah kata benda/kalimat untuk arti "pantas saja, sesuai …"',
           'Use だけあって after a noun or clause to mean "true to …, no wonder"'),
          ('Sesuai reputasi', 'Living up to'),
          ['honba', 'chouri', 'ryouriya', 'ajiwau', 'gaishoku', 'bunryou', 'futtou'], [
              ('{honba}の{ryouriya}だけあって、{kaori}が{subarashii}です', 'Sesuai reputasi kedai asli, aromanya luar biasa.', 'True to an authentic eatery, the aroma is lovely.'),
              ('{honba}の{shokuzai}を{使って:つかって}いるだけあって、{nikuman}が{delicious}です', 'Karena memakai bahan asli, pantas bakpaonya enak sekali.', 'Since it uses authentic ingredients, no wonder the meat bun is delicious.'),
              ('{chuukagai}で{famous}な{ryouriya}だけあって、{chouri}が{teinei}です', 'Sesuai kedai terkenal Pecinan, masakannya teliti.', 'True to a famous Chinatown eatery, cooking is neat.'),
              ('{honba}のむした{food}だけあって、{aji}が{subarashii}です', 'Sesuai masakan kukus asli, rasanya luar biasa.', 'True to authentic steamed food, the taste is great.'),
              ('{yokohama}の{chuukagai}だけあって、{shop}の{building}も{pretty}です', 'Sesuai nama Pecinan Yokohama, bangunan tokonya juga indah.', 'True to Yokohama Chinatown, even the shop buildings are pretty.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Gudang Bata Merah', 'Red Brick Warehouse'), [
        W('souko', 'そうこ', 'gudang', 'warehouse', '倉庫'),
        W('choukoku', 'ちょうこく', 'patung ukiran', 'sculpture', '彫刻'),
        W('fude', 'ふで', 'kuas tulis', 'writing brush', '筆'),
        W('gekijou', 'げきじょう', 'gedung teater', 'theater', '劇場'),
        W('geijutsu', 'げいじゅつ', 'seni, kesenian', 'art, the arts', '芸術'),
        W('ensou', 'えんそう', 'pertunjukan musik', 'musical performance', '演奏'),
        W('akarenga', 'あかれんが', 'bata merah', 'red brick'),
        W('tenrankai', 'てんらんかい', 'pameran seni', 'art exhibition', '展覧会'),
        W('sakkyoku', 'さっきょく', 'penggubahan lagu', 'music composition', '作曲'),
        W('meisaku', 'めいさく', 'mahakarya', 'masterpiece', '名作'),
        W('gaka', 'がか', 'pelukis', 'painter', '画家'),
        W('aburae', 'あぶらえ', 'lukisan cat minyak', 'oil painting', '油絵'),
        W('kigeki', 'きげき', 'komedi', 'comedy', '喜劇'),
        W('higeki', 'ひげき', 'tragedi', 'tragedy', '悲劇'),
        W('enshutsu', 'えんしゅつ', 'penyutradaraan', 'direction, staging', '演出'),
        W('kyakuseki', 'きゃくせき', 'kursi penonton', 'audience seating', '客席'),
        W('gasshou', 'がっしょう', 'paduan suara', 'chorus, choir', '合唱'),
        W('gakufu', 'がくふ', 'partitur', 'sheet music', '楽譜'),
        W('onkyou', 'おんきょう', 'tata suara, akustik', 'acoustics, sound', '音響'),
    ], kanji)
    s.pat('dake-ni', '〜だけに',
          ('Pakai 〜だけに saat akibat atau perasaan jadi makin kuat justru karena alasan sebelumnya.',
           'Use 〜だけに when a result or feeling is even stronger precisely because of the reason.'),
          ('Pakai だけに sesudah kata benda/sifat/kerja untuk arti "justru karena …, makin …"',
           'Use だけに after a noun or clause to mean "precisely because …"'),
          ('Justru karena', 'Precisely because'),
          ['souko', 'akarenga', 'tenrankai', 'meisaku', 'gaka', 'aburae'], [
              ('{akarenga}の{souko}は{rekishi}があるだけに、{kankoukyaku}が{many-a}です', 'Karena gudang bata merah bersejarah, turis ramai.', "Because the red brick warehouse has history, it's busy."),
              ('{tenrankai}のための{doryoku}が{big}だけに、{kandou}も{big}です', 'Karena usaha untuk pameran besar, rasa harunya pun besar.', 'Because the effort for the exhibition was huge, the emotion is huge.'),
              ('{tenji}が{famous}なだけに、{shuumatsu}は{person}が{many-a}です', 'Karena pamerannya terkenal, akhir pekan ramai.', 'Because the exhibition is famous, weekends are full.'),
              ('{akarenga}の{souko}は{sea}に{near-a}だけに、{wind}が{cool}です', 'Karena gudang dekat laut, anginnya terasa sejuk.', 'Because the warehouse is by the sea, the wind is cool.'),
              ('{meisaku}が{many-a}だけに、{tenrankai}は{chuumoku}されています', 'Karena banyak mahakarya, pamerannya jadi sorotan.', 'With so many masterpieces, the show draws attention.'),
          ])
    s.pat('bakari-ni', '〜ばかりに',
          ('Pakai 〜ばかりに saat satu kesalahan atau sebab kecil memicu akibat buruk yang disesali.',
           'Use 〜ばかりに when one single cause leads to a regrettable negative outcome.'),
          ('Pakai ばかりに sesudah kalimat biasa untuk arti "hanya gara-gara …"',
           'Use ばかりに after a plain clause to mean "simply because … (regret)"'),
          ('Hanya gara-gara', 'Simply because'),
          ['choukoku', 'fude', 'gekijou', 'kigeki', 'higeki', 'enshutsu', 'kyakuseki'], [
              ('{fude}を{wasureta}ばかりに、{class-n}にまにあいませんでした', 'Hanya gara-gara lupa kuas, saya telat masuk kelas.', 'Just because I forgot my brush, I was late for class.'),
              ('{ticket}を{wasureta}ばかりに、{gekijou}にはいれませんでした', 'Hanya gara-gara lupa tiket, saya tak bisa masuk.', "Just because I forgot my ticket, I couldn't enter."),
              ('{choukoku}を{watch-v}のをいそいだばかりに、{camera}をわすれました', 'Gara-gara buru-buru lihat ukiran, saya lupa kamera.', 'Rushing to view the sculpture, I forgot my camera.'),
              ('{train}におくれたばかりに、{gekijou}の{ensou}をみられませんでした', 'Gara-gara telat kereta, saya tidak bisa menonton pertunjukan teater.', 'Missing the train, I could not see the theater performance.'),
              ('{hours-time}を{machigaeta}ばかりに、{tenrankai}をみられませんでした', 'Hanya gara-gara salah jam, saya tidak bisa melihat pamerannya.', 'Just mistaking the time, I could not see the exhibition.'),
          ])
    s.pat('kara-shite', 'Nからして',
          ('Pakai Nからして untuk bilang "dilihat dari N-nya saja sudah kelihatan apalagi keseluruhannya".',
           'Use Nからして to say "judging even from N alone, you can tell the rest".'),
          ('Pakai からして sesudah kata benda untuk arti "dari … saja sudah"',
           'Use からして after a noun to mean "judging even from …"'),
          ('Dari … saja sudah', 'Judging even from'),
          ['geijutsu', 'ensou', 'sakkyoku', 'gasshou', 'gakufu', 'onkyou'], [
              ('{akarenga}の{souko}は{building}からして{geijutsu}のようです', 'Gudang bata merah dari gedungnya saja seperti seni.', 'Judging from the building, the warehouse is like art.'),
              ('{kare}が{sakkyoku}したきょくは{ensou}の{sound-n}からして{subarashii}です', 'Lagu gubahannya dari bunyi permainannya saja sudah luar biasa.', 'Even from the performance sound, the piece he composed is great.'),
              ('{choukoku}はかたちからして{tokubetsu}です', 'Ukiran itu dari bentuknya saja sudah istimewa.', 'Judging even from its shape, the sculpture is special.'),
              ('{gekijou}は{way-in}からしておおきくて{pretty}です', 'Teater itu dari pintu masuknya saja megah dan indah.', 'Even from the entrance, the theater is grand.'),
              ('{tenrankai}は{name}からして{meisaku}が{many-a}ようです', 'Pameran itu dari namanya saja penuh mahakarya.', 'Even from its name, the show seems full of classics.'),
          ])
    return s.build()


def s4(kanji):
    s = _src(4, ('Kantor & Bisnis', 'Office & Business'), [
        W('hanbai', 'はんばい', 'penjualan', 'sales', '販売'),
        W('kigyou', 'きぎょう', 'perusahaan, korporasi', 'enterprise', '企業'),
        W('kabushiki', 'かぶしき', 'saham', 'stock, shares', '株式'),
        W('zeikin', 'ぜいきん', 'pajak', 'tax', '税金'),
        W('rieki', 'りえき', 'keuntungan', 'profit', '利益'),
        W('sonshitsu', 'そんしつ', 'kerugian', 'loss', '損失'),
        W('keiei', 'けいえい', 'manajemen usaha', 'business management', '経営'),
        W('torihiki', 'とりひき', 'transaksi bisnis', 'business transaction', '取引'),
        W('senryoku', 'せんりょく', 'tenaga andalan', 'key strength', '戦力'),
        W('kabuka', 'かぶか', 'harga saham', 'stock price', '株価'),
        W('kabunushi', 'かぶぬし', 'pemegang saham', 'shareholder', '株主'),
        W('keiri', 'けいり', 'akuntansi', 'accounting', '経理'),
        W('kessan', 'けっさん', 'tutup buku keuangan', 'settlement of accounts', '決算'),
        W('juyou', 'じゅよう', 'permintaan pasar', 'demand', '需要'),
        W('kyoukyuu', 'きょうきゅう', 'pasokan', 'supply', '供給'),
        W('shouhizei', 'しょうひぜい', 'pajak konsumsi', 'consumption tax', '消費税'),
        W('akaji', 'あかじ', 'defisit', 'deficit, in the red', '赤字'),
        W('kuroji', 'くろじ', 'surplus', 'surplus, in the black', '黒字'),
        W('ryuutsuu', 'りゅうつう', 'distribusi barang', 'distribution, circulation', '流通'),
        W('uriage', 'うりあげ', 'omzet', 'sales, turnover', '売り上げ'),
    ], kanji)
    s.pat('ni-tsukete', '〜につけて',
          ('Pakai 〜につけて untuk bilang setiap kali melakukan/melihat sesuatu, perasaan tertentu selalu muncul.',
           'Use 〜につけて when doing or seeing something always triggers a certain thought or feeling.'),
          ('Pakai につけて sesudah kata kerja kamus untuk arti "setiap kali … selalu …"',
           'Use につけて after a plain verb to mean "every time … I cannot help …"'),
          ('Setiap kali selalu', 'Whenever'),
          ['kigyou', 'keiei', 'zeikin', 'kabuka', 'kabunushi', 'keiri', 'kessan'], [
              ('{kigyou}の{keiei}を{kangaeru-v}につけて、{experience}が{taisetsu}だと{think-masu}', 'Tiap memikirkan manajemen, saya merasa pengalaman itu penting.', 'Whenever I think of management, I feel experience matters.'),
              ('{zeikin}の{news-n}を{listen-v}につけて、{keizai}が{心配:しんぱい}に{naru-masu}', 'Tiap dengar berita pajak, saya jadi khawatir soal ekonomi.', 'Whenever I hear tax news, I grow worried about the economy.'),
              ('{yokohama}の{sea}を{watch-v}につけて、{family}を{omoidashimasu}', 'Tiap melihat laut Yokohama, saya teringat keluarga.', 'Whenever I see the Yokohama sea, I think of my family.'),
              ('{eigyou}の{work-n}を{kangaeru-v}につけて、{okyakusama}のきもちが{taisetsu}だと{think-masu}', 'Tiap memikirkan kerja penjualan, perasaan pelanggan terasa penting.', "Whenever thinking of sales work, I feel customers' feelings matter."),
              ('{chousa}の{kekka}を{read-v}につけて、{doryoku}が{hitsuyou}だと{think-masu}', 'Tiap baca hasil survei, saya merasa usaha keras diperlukan.', 'Whenever reading the survey results, I feel hard effort is needed.'),
          ])
    s.pat('wo-megutte', 'Nをめぐって',
          ('Pakai Nをめぐって untuk diskusi, perdebatan, atau persaingan yang berpusat pada topik N.',
           'Use Nをめぐって for debate, discussion, or conflict surrounding a central topic N.'),
          ('Pakai をめぐって sesudah kata benda untuk arti "seputar / memperdebatkan …"',
           'Use をめぐって after a noun to mean "over / surrounding …"'),
          ('Seputar isu', 'Surrounding'),
          ['hanbai', 'kabushiki', 'sonshitsu', 'juyou', 'kyoukyuu', 'shouhizei'], [
              ('{zeikin}の{mondai}をめぐって、{giron}がつづいています', 'Perdebatan seputar masalah pajak terus berlanjut.', 'Debate over the tax issue continues.'),
              ('{kabushiki}の{mondai}をめぐって、{kigyou}で{意見:いけん}がわかれています', 'Di perusahaan, pendapat terbelah seputar masalah saham.', 'Opinions are divided at the enterprise over the stock issue.'),
              ('{sonshitsu}の{riyuu}をめぐって、{shain}がはなしあっています', 'Para karyawan saling berdiskusi seputar alasan kerugian.', 'Employees are discussing the reason for the loss.'),
              ('{hanbai}の{keikaku}をめぐって、{kigyou}で{giron}をします', 'Di perusahaan, kami berdebat seputar rencana penjualan.', 'At the enterprise, we debate the sales plan.'),
              ('{keiei}の{keikaku}をめぐって、{meeting-n}で{giron}が{begin-masu}', 'Di rapat, perdebatan dimulai seputar rencana manajemen.', 'In the meeting, debate begins over the management plan.'),
          ])
    s.pat('wo-fumaete', 'Nをふまえて',
          ('Pakai Nをふまえて untuk mengambil keputusan atau tindakan dengan mempertimbangkan fakta N.',
           'Use Nをふまえて when making a decision or action taking fact N into account.'),
          ('Pakai をふまえて sesudah kata benda untuk arti "dengan mempertimbangkan …"',
           'Use をふまえて after a noun to mean "based on / taking … into account"'),
          ('Mempertimbangkan', 'Taking into account'),
          ['rieki', 'torihiki', 'senryoku', 'akaji', 'kuroji', 'ryuutsuu', 'uriage'], [
              ('{shippai}の{experience}をふまえて、{new}{keikaku}を{make-mashita}', 'Mempertimbangkan kegagalan, kami buat rencana baru.', 'Taking failure into account, we made a new plan.'),
              ('{torihiki}の{kekka}をふまえて、{hanbai}の{keikaku}を{kangaemasu}', 'Berdasarkan hasil transaksi, saya memikirkan rencana penjualan.', 'Based on transaction results, I think over the sales plan.'),
              ('{sonshitsu}の{riyuu}をふまえて、{kaiketsu}のほうほうを{決めました:きめました}', 'Mempertimbangkan alasan kerugian, kami menentukan cara penyelesaiannya.', 'Taking the reason for the loss into account, we decided how to solve it.'),
              ('{rieki}と{senryoku}をふまえて、{kigyou}の{keiei}を{kangaemasu}', 'Berdasarkan laba dan kekuatan, saya tinjau manajemen.', 'Based on profit and strength, I review management.'),
              ('{giron}の{naiyou}をふまえて、{handan}をします', 'Mempertimbangkan isi diskusi, saya buat penilaian.', 'Based on the discussion, I make a judgment.'),
          ])
    return s.build()


def s5(kanji):
    s = _src(5, ('Proyek & Kerja Tim', 'Projects & Teamwork'), [
        W('shien', 'しえん', 'dukungan', 'support', '支援'),
        W('sokushin', 'そくしん', 'dorongan, percepatan', 'promotion', '促進'),
        W('kaisei', 'かいせい', 'revisi aturan', 'revision', '改正'),
        W('kakudai', 'かくだい', 'perluasan', 'expansion', '拡大'),
        W('chousen', 'ちょうせん', 'tantangan', 'challenge', '挑戦'),
        W('togeru', 'とげる', 'menuntaskan', 'to accomplish', '遂げる'),
        W('seiseki', 'せいせき', 'prestasi, nilai', 'results, grades', '成績'),
        W('tassei', 'たっせい', 'pencapaian', 'achievement', '達成'),
        W('jisseki', 'じっせき', 'rekam jejak', 'track record', '実績'),
        W('buntan', 'ぶんたん', 'pembagian tugas', 'sharing tasks, allotment', '分担'),
        W('shukushou', 'しゅくしょう', 'penyusutan', 'reduction, shrinking', '縮小'),
        W('renkei', 'れんけい', 'koordinasi', 'coordination, linkage', '連携'),
        W('suikou', 'すいこう', 'pelaksanaan tugas', 'execution, carrying out', '遂行'),
        W('tanshuku', 'たんしゅく', 'pemendekan waktu', 'shortening', '短縮'),
        W('danketsu', 'だんけつ', 'kekompakan, persatuan', 'unity, solidarity', '団結'),
        W('dandori', 'だんどり', 'pengaturan langkah', 'arrangement, preparation', '段取り'),
        W('hojo', 'ほじょ', 'bantuan tambahan, subsidi', 'subsidy, assistance', '補助'),
        W('torikumu', 'とりくむ', 'menangani sungguh-sungguh', 'to tackle, engage in', '取り組む'),
        W('kyoudou', 'きょうどう', 'kolaborasi, bersama', 'joint, collaboration', '共同'),
    ], kanji)
    s.pat('ni-motozuite', 'Nにもとづいて',
          ('Pakai Nにもとづいて untuk tindakan atau rencana yang disusun berdasarkan data, aturan, atau bukti N.',
           'Use Nにもとづいて when an action or plan is built directly on data, rules, or evidence N.'),
          ('Pakai にもとづいて sesudah kata benda untuk arti "berdasarkan …"',
           'Use にもとづいて after a noun to mean "based on …"'),
          ('Berdasarkan data', 'Based on'),
          ['shien', 'sokushin', 'kaisei', 'jisseki', 'buntan', 'shukushou'], [
              ('{jisseki}にもとづいて、{new}{keikaku}を{make-mashita}', 'Berdasarkan rekam jejak, kami susun rencana baru.', 'Based on our track record, we made a new plan.'),
              ('{kaisei}にもとづいて、{shien}の{naiyou}が{kawarimasu}', 'Berdasarkan revisi aturan, isi dukungan berubah.', 'Based on the revision, support details change.'),
              ('{kenkyuu}の{kekka}にもとづいて、{hanbai}の{sokushin}を{hajimemasu}', 'Berdasarkan hasil riset, kami mulai mendorong penjualan.', 'Based on research results, we start sales promotion.'),
              ('{torihiki}の{jisseki}にもとづいて、{shain}の{yotei}をきめます', 'Berdasarkan rekam jejak transaksi, kami atur jadwal staf.', 'Based on transaction track record, we decide staff schedules.'),
              ('{kyouryoku}の{keiyaku}にもとづいて、{shien}をつづけます', 'Berdasarkan kontrak kerja sama, dukungan berlanjut.', 'Based on the cooperation pact, support continues.'),
          ])
    s.pat('ni-kakete-wa', 'Nにかけては',
          ('Pakai Nにかけては untuk memuji seseorang yang paling jago dan tak terkalahkan di bidang N.',
           'Use Nにかけては to praise someone as unmatched in a particular field or skill N.'),
          ('Pakai にかけては sesudah kata benda untuk arti "kalau soal keahlian …"',
           'Use にかけては after a noun to mean "when it comes to skill in …"'),
          ('Kalau soal keahlian', 'Unmatched in'),
          ['kakudai', 'chousen', 'seiseki', 'renkei', 'suikou', 'tanshuku'], [
              ('{eigyou}にかけては、{kare}は{company}で{一番:いちばん}{strong-a}です', 'Soal penjualan, dia paling tangguh di perusahaan.', 'When it comes to sales, he is strongest at work.'),
              ('{kare}は{chousen}するきもちにかけては、{who}にもまけません', 'Soal semangat menantang, dia tak kalah dari siapa pun.', 'In spirit of challenge, he loses to no one.'),
              ('{cooking}の{chishiki}にかけては、{teacher}が{subarashii}です', 'Soal pengetahuan masakan, guru itu luar biasa.', 'In cooking knowledge, the teacher is wonderful.'),
              ('{torihiki}の{kakudai}にかけては、{this-n}{kigyou}が{famous}です', 'Soal perluasan transaksi, perusahaan ini terkenal.', 'In expanding deals, this enterprise is famous.'),
              ('{japanese-lang}ののうりょくにかけては、{kare}は{who}にもまけません', 'Soal kemampuan bahasa Jepang, dia tak kalah dari siapa pun.', 'When it comes to Japanese ability, he loses to no one.'),
          ])
    s.pat('ni-shite', 'Nにして',
          ('Pakai Nにして untuk menyatakan "bahkan pada tahap/usia N" atau merangkap dua peran sekaligus.',
           'Use Nにして to mean "even at age/stage N" or holding two roles at once.'),
          ('Pakai にして sesudah kata benda untuk arti "pada tahap / sekaligus sebagai …"',
           'Use にして after a noun to mean "at the age of / both … and …"'),
          ('Pada tahap / sekaligus', 'At / both'),
          ['togeru', 'tassei', 'danketsu', 'dandori', 'hojo', 'torikumu', 'kyoudou'], [
              ('{kare}は{student}にして、{ookina}{seichou}を{togeru}ことができました', 'Masih mahasiswa, dia mencapai pertumbuhan besar.', 'Still a student, he achieved great growth.'),
              ('{yokohama}は{boueki}の{town}にして、{geijutsu}の{town}でもあります', 'Yokohama kota perdagangan sekaligus kota seni.', 'Yokohama is both a trade city and an art city.'),
              ('{kare}は{teacher}にして、{famous}な{作曲家:さっきょくか}でもあります', 'Dia adalah guru sekaligus komponis terkenal.', 'He is both a teacher and a famous composer.'),
              ('{this-n}{kigyou}はわかい{kigyou}にして、{mokuhyou}を{tassei}しました', 'Masih perusahaan muda, mereka sudah mencapai target.', 'Even as a young enterprise, it achieved the goal.'),
              ('{kare}はわかい{shain}にして、{kigyou}の{senryoku}に{naru-mashita}', 'Masih karyawan muda, dia sudah jadi tenaga andalan.', 'Even as a young employee, he became a key strength.'),
          ])
    return s.build()


def s6(kanji):
    s = _src(6, ('Uang & Ekonomi', 'Money & Economy'), [
        W('tsuuka', 'つうか', 'mata uang', 'currency', '通貨'),
        W('shihei', 'しへい', 'uang kertas', 'banknote', '紙幣'),
        W('joushaken', 'じょうしゃけん', 'tiket naik kendaraan', 'boarding ticket', '乗車券'),
        W('yokin', 'よきん', 'tabungan bank', 'bank deposit', '預金'),
        W('koukan', 'こうかん', 'pertukaran', 'exchange', '交換'),
        W('kingaku', 'きんがく', 'jumlah uang', 'amount of money', '金額'),
        W('kakuritsu', 'かくりつ', 'probabilitas, peluang', 'probability', '確率'),
        W('kawase', 'かわせ', 'kurs valuta asing', 'exchange rate'),
        W('shikin', 'しきん', 'dana, modal', 'funds, capital', '資金'),
        W('kouza', 'こうざ', 'rekening bank', 'bank account', '口座'),
        W('zandaka', 'ざんだか', 'saldo', 'account balance', '残高'),
        W('ryougae', 'りょうがえ', 'penukaran uang', 'money exchange', '両替'),
        W('furikomi', 'ふりこみ', 'transfer bank', 'bank transfer', '振り込み'),
        W('tesuuryou', 'てすうりょう', 'biaya admin', 'handling fee', '手数料'),
        W('rishi', 'りし', 'bunga bank', 'interest', '利子'),
        W('kozeni', 'こぜに', 'uang receh', 'small change', '小銭'),
        W('soukin', 'そうきん', 'pengiriman uang', 'remittance', '送金'),
        W('hensai', 'へんさい', 'pelunasan utang', 'repayment', '返済'),
        W('gaika', 'がいか', 'valuta asing', 'foreign currency', '外貨'),
    ], kanji)
    s.pat('to-iu-mono-da', '〜というものだ',
          ('Pakai 〜というものだ untuk menyimpulkan sifat umum atau "memang begitulah yang disebut …".',
           'Use 〜というものだ to sum up a general truth or say "that is what … really is".'),
          ('Pakai というものだ sesudah kalimat untuk arti "memang begitulah …"',
           'Use というものだ after a clause to mean "that is just how … is"'),
          ('Memang begitulah', 'That is what it is'),
          ['tsuuka', 'shihei', 'kawase', 'shikin', 'kouza', 'zandaka'], [
              ('{kawase}がかわれば{bukka}もかわるのが{keizai}というものです', 'Kurs berubah harga pun berubah, begitulah ekonomi.', 'Rates shift and prices shift; that is economics.'),
              ('{doryoku}して{seikou}するのが{seichou}というものです', 'Berusaha keras lalu berhasil, begitulah bertumbuh.', 'Working hard to succeed is what growth really is.'),
              ('{tsuuka}と{shihei}を{知る:しる}のは{boueki}のきほんというものです', 'Mengenal mata uang dan uang kertas, itulah dasar perdagangan.', 'Knowing currency and banknotes is the basics of trade.'),
              ('{shikin}を{taisetsu}に{use-v}のが{keiei}というものです', 'Memakai dana secara bijak, begitulah manajemen.', 'Using capital wisely is what management really is.'),
              ('{shippai}からまなぶのが{experience}というものです', 'Belajar dari kegagalan, begitulah pengalaman.', 'Learning from failure is what experience really is.'),
          ])
    s.pat('to-iu-mono-dewa-nai', '〜というものではない',
          ('Pakai 〜というものではない untuk menyangkal anggapan sempit: "tidak berarti asal … pasti baik".',
           'Use 〜というものではない to push back on an oversimplification: "it is not simply a matter of …".'),
          ('Pakai というものではない sesudah kalimat untuk arti "bukan berarti cukup … saja"',
           'Use というものではない after a clause to mean "it is not simply that …"'),
          ('Tidak sekadar itu', 'Not simply a matter of'),
          ['joushaken', 'yokin', 'kingaku', 'ryougae', 'furikomi', 'tesuuryou', 'rishi'], [
              ('{yokin}の{kingaku}がおおければ{shiawase}というものではありません', 'Bukan berarti tabungan banyak pasti bahagia.', 'Having large deposits does not guarantee happiness.'),
              ('{price-n}が{安ければ:やすければ}いいというものではありません', 'Bukan berarti asal harganya murah pasti bagus.', 'Being cheap does not automatically make it good.'),
              ('{joushaken}は{hayaku}かえばいいというものではありません', 'Tiket bukan soal asal cepat beli saja.', 'Buying a ticket is not just about buying early.'),
              ('{shikin}はただつかわなければいいというものではありません', 'Soal dana bukan asal tidak dipakai saja.', 'Managing funds is not just about never spending them.'),
              ('{bukka}がひくければ{keizai}がいいというものではありません', 'Bukan berarti harga barang rendah lantas ekonomi bagus.', 'Low prices alone do not mean a good economy.'),
          ])
    s.pat('mono-ga-aru', '〜ものがある',
          ('Pakai 〜ものがある untuk mengungkapkan kesan kuat yang sulit dijelaskan dengan kata biasa.',
           'Use 〜ものがある to express a strong, deeply felt impression about something.'),
          ('Pakai ものがある sesudah kata sifat/kerja untuk arti "ada sesuatu yang terasa …"',
           'Use ものがある after an adjective or verb to mean "there is something deeply …"'),
          ('Terasa mendalam', 'Something deeply felt'),
          ['koukan', 'kakuritsu', 'kozeni', 'soukin', 'hensai', 'gaika'], [
              ('{kare}の{doryoku}には{kandou}させるものがあります', 'Usahanya benar-benar mengharukan.', 'There is something truly moving in his effort.'),
              ('{boueki}の{rekishi}には{chuumoku}すべきものがあります', 'Dalam sejarah dagang ada hal yang patut disorot.', 'There is something noteworthy in trade history.'),
              ('{seikou}の{kakuritsu}にはかんがえさせられるものがあります', 'Dalam peluang keberhasilan ada hal yang membuat kita berpikir.', 'There is something thought-provoking about the odds of success.'),
              ('{setsuyaku}を{tsuzukeru-v}{kokoro}には{subarashii}ものがあります', 'Dalam tekad berhemat ada hal yang luar biasa.', 'There is something admirable in steady saving.'),
              ('{yokohama}{wangan}の{night}にはうつくしいものがあります', 'Malam di tepi teluk Yokohama terasa sangat indah.', 'There is something lovely about nights by the Yokohama bayfront.'),
          ])
    return s.build()


def s7(kanji):
    s = _src(7, ('Taman Yamashita & Teluk', 'Yamashita Park & The Bay'), [
        W('shiokaze', 'しおかぜ', 'angin laut', 'sea breeze', '潮風'),
        W('sunahama', 'すなはま', 'pantai berpasir', 'sandy beach', '砂浜'),
        W('oki', 'おき', 'lepas pantai', 'offshore', '沖'),
        W('gyogyou', 'ぎょぎょう', 'perikanan', 'fishery', '漁業'),
        W('ami', 'あみ', 'jaring', 'net', '網'),
        W('akagai', 'あかがい', 'kerang merah', 'ark shell', '赤貝'),
        W('moguru', 'もぐる', 'menyelam', 'to dive', '潜る'),
        W('yamashita', 'やました', 'Yamashita', 'Yamashita', '山下'),
        W('hamabe', 'はまべ', 'tepi pantai', 'beach shore', '浜辺'),
        W('kamome', 'かもめ', 'burung camar', 'seagull'),
        W('michishio', 'みちしお', 'air pasang', 'high tide', '満ち潮'),
        W('hikishio', 'ひきしお', 'air surut', 'low tide', '引き潮'),
        W('tsuru', 'つる', 'memancing', 'to fish, angle', '釣る'),
        W('gyosen', 'ぎょせん', 'kapal nelayan', 'fishing boat', '漁船'),
        W('engan', 'えんがん', 'pesisir', 'coast, shore', '沿岸'),
        W('kairyuu', 'かいりゅう', 'arus laut', 'ocean current', '海流'),
        W('bouhatei', 'ぼうはてい', 'pemecah ombak', 'breakwater', '防波堤'),
        W('kaisui', 'かいすい', 'air laut', 'seawater', '海水'),
        W('tadayou', 'ただよう', 'terhanyut, mengambang', 'to drift, float', '漂う'),
    ], kanji)
    s.pat('mono-nara', 'V(potensial)ものなら',
          ('Pakai V(potensial)ものなら untuk keinginan "kalau memang bisa …, saya ingin sekali …".',
           'Use potential V + ものなら for a strong wish: "if I possibly could …, I would love to …".'),
          ('Pakai ものなら sesudah bentuk bisa untuk arti "kalau memang bisa …"',
           'Use ものなら after a potential verb to mean "if it were possible to …"'),
          ('Kalau memang bisa', 'If I possibly could'),
          ['shiokaze', 'sunahama', 'moguru', 'yamashita', 'michishio', 'hikishio'], [
              ('{yamashita}{park}の{near}に{住める:すめる}ものなら、{住んで:すんで}みたいです', 'Kalau bisa tinggal dekat Taman Yamashita, mau coba.', "If I could live near Yamashita Park, I'd love to."),
              ('{sea}にもぐれるものなら、{fish}をみたいです', 'Kalau bisa menyelam di laut, saya mau lihat ikan.', "If I could dive in the sea, I'd love to see fish."),
              ('{shiokaze}のふく{sunahama}へいけるものなら、{every-day}いきたいです', 'Kalau bisa ke pantai berangin, saya mau tiap hari.', "If I could visit the breezy beach, I'd go daily."),
              ('{mukashi}の{yokohama}へもどれるものなら、{koukai}をみたいです', 'Kalau bisa kembali ke Yokohama dulu, mau lihat pelayaran.', "If I could return to old Yokohama, I'd watch the voyages."),
              ('{kaigan}ではたらけるものなら、{yokohama}ではたらきたいです', 'Kalau bisa kerja di pesisir, saya mau di Yokohama.', "If I could work by the coast, I'd pick Yokohama."),
          ])
    s.pat('mono-wo', '〜ものを',
          ('Pakai 〜ものを di tengah atau akhir kalimat untuk penyesalan: "padahal kalau tadi …, kan tidak begini".',
           'Use 〜ものを mid-sentence or at the end of a sentence to express regret: "if only …, yet …".'),
          ('Pakai ものを sesudah kalimat untuk arti "padahal seandainya … (sesal)"',
           'Use ものを after a clause to mean "even though … (regret)"'),
          ('Padahal seandainya', 'If only (regret)'),
          ['oki', 'gyogyou', 'ami', 'tsuru', 'gyosen', 'engan'], [
              ('{hayaku}きけばよかったものを、{shippai}してしまいました', 'Padahal kalau tadi cepat tanya, takkan gagal.', 'If only I had asked earlier, yet I went and failed.'),
              ('{ami}をしらべればよかったものを、{boat}はそのままかえってしまいました', 'Padahal kalau jaring dicek, kapal malah pulang begitu saja.', 'If only we had checked the net, yet the boat went straight back.'),
              ('{天気予報:てんきよほう}をみればよかったものを、{umbrella}ももちませんでした', 'Padahal kalau tadi lihat prakiraan cuaca, saya bahkan tidak membawa payung.', 'If only I had checked the forecast, yet I brought no umbrella.'),
              ('{yotei}をはなせばよかったものを、{who}にもはなしませんでした', 'Padahal kalau tadi bilang jadwal, saya tidak memberi tahu siapa pun.', 'If only I had shared the schedule, yet I told no one.'),
              ('{shinsen}な{fish}をかえばよかったものを、{shop}がしまりました', 'Padahal kalau tadi beli ikan segar, toko keburu tutup.', 'If only I bought fresh fish, yet the shop closed.'),
          ])
    s.pat('koto-wa-koto-da-ga', '〜ことは〜が',
          ('Pakai 〜ことは〜が untuk mengakui satu hal, lalu langsung menambahkan catatan "tapi …".',
           'Use 〜ことは〜が to concede a point first before adding a "but …" qualifier.'),
          ('Ulang kata kerja/sifat dengan ことは…が untuk arti "memang … sih, tapi …"',
           'Repeat a verb or adjective with ことは…が to mean "it is … indeed, but …"'),
          ('Memang … sih, tapi', 'Indeed …, but'),
          ['akagai', 'hamabe', 'kamome', 'kairyuu', 'bouhatei', 'kaisui', 'tadayou'], [
              ('{akagai}は{delicious}ことは{delicious}が、{price-n}が{expensive}です', 'Kerang merah memang enak sih, tapi harganya mahal.', 'Ark shell is tasty indeed, but the price is high.'),
              ('{yokohama}の{sunahama}は{pretty}なことは{pretty}だが、{shiokaze}が{strong-a}です', 'Pantai berpasir Yokohama memang indah, tapi angin lautnya kuat.', "Yokohama's sandy beach is pretty, but the sea breeze is strong."),
              ('{spicy}{food}を{eat}ことは{eat}が、たくさんは{食べられません:たべられません}', 'Makanan pedas sih saya makan, tapi tidak bisa makan banyak.', 'I do eat spicy food, though I cannot eat a lot.'),
              ('{moguru}ことは{moguru}が、まだ{oki}ではもぐれません', 'Menyelam sih menyelam, tapi saya belum bisa menyelam di lepas pantai.', 'I do dive, though I cannot dive offshore yet.'),
              ('{hamabe}で{kamome}を{watch-v}ことは{watch-v}が、{morning-t}がはやいのでたいへんです', 'Lihat camar di pantai sih ya, tapi karena pagi sekali jadi repot.', 'I do watch seagulls on shore, though the early morning is tough.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Cuaca Teluk & Siaga Bencana', 'Bay Weather & Safety'), [
        W('boufuu', 'ぼうふう', 'angin badai', 'windstorm', '暴風'),
        W('koori', 'こおり', 'es', 'ice', '氷'),
        W('saigai', 'さいがい', 'bencana alam', 'disaster', '災害'),
        W('hinan', 'ひなん', 'evakuasi, pengungsian', 'evacuation', '避難'),
        W('kyuujo', 'きゅうじょ', 'penyelamatan', 'rescue', '救助'),
        W('keihou', 'けいほう', 'peringatan dini', 'warning, alarm', '警報'),
        W('higai', 'ひがい', 'kerusakan, dampak', 'damage', '被害'),
        W('bousai', 'ぼうさい', 'mitigasi bencana', 'disaster prevention', '防災'),
        W('heion', 'へいおん', 'ketenangan, damai', 'peace and calm', '平穏'),
        W('shinrai', 'しんらい', 'kepercayaan', 'trust', '信頼'),
        W('gouu', 'ごうう', 'hujan sangat lebat', 'torrential rain', '豪雨'),
        W('noumu', 'のうむ', 'kabut tebal', 'dense fog', '濃霧'),
        W('tsunami', 'つなみ', 'tsunami', 'tsunami', '津波'),
        W('kasai', 'かさい', 'kebakaran', 'fire, conflagration', '火災'),
        W('shinsui', 'しんすい', 'kebanjiran, tergenang', 'flooding, inundation', '浸水'),
        W('chuuihou', 'ちゅういほう', 'imbauan waspada', 'weather advisory', '注意報'),
        W('hinanjo', 'ひなんじょ', 'tempat pengungsian', 'evacuation shelter', '避難所'),
        W('keikai', 'けいかい', 'kewaspadaan', 'vigilance, caution', '警戒'),
        W('bichiku', 'びちく', 'persediaan darurat', 'emergency stockpile', '備蓄'),
    ], kanji)
    s.pat('te-naranai', '〜てならない',
          ('Pakai 〜てならない untuk perasaan alami yang begitu kuat dan tak tertahankan (lebih resmi).',
           'Use 〜てならない for a strong, spontaneous feeling you cannot help having (more formal).'),
          ('Pakai てならない sesudah perasaan/sifat untuk arti "terasa sangat …"',
           'Use てならない after a feeling or adjective to mean "unbearably …"'),
          ('Terasa sangat', 'Cannot help feeling'),
          ['boufuu', 'saigai', 'keihou', 'higai', 'gouu', 'noumu'], [
              ('{boufuu}の{keihou}がでて、{family}が{心配:しんぱい}でなりません', 'Peringatan badai keluar, saya cemas soal keluarga.', 'With a storm warning out, I worry deeply for family.'),
              ('{saigai}の{higai}を{watch-te}、かなしくてなりません', 'Melihat kerusakan bencana, saya merasa sangat sedih.', 'Seeing disaster damage, I feel unbearably sad.'),
              ('{kiri}がこくて、{oki}の{boat}が{worry-n}でなりません', 'Kabutnya tebal sekali, saya sangat cemas soal kapal di lepas pantai.', 'The fog is so thick that I cannot stop worrying about the boats offshore.'),
              ('{boufuu}のあとで{friend}にあえて、うれしくてなりません', 'Bisa bertemu teman usai badai, saya amat senang.', "Meeting my friend after the storm, I'm overjoyed."),
              ('{rain}で{cold-weather}{hi-day}は、{house}へかえりたくてなりません', 'Di hari hujan dingin, saya sangat ingin pulang.', 'On a cold rainy day, I long deeply to go home.'),
          ])
    s.pat('te-yamanai', '〜てやまない',
          ('Pakai 〜てやまない untuk harapan, doa, atau rasa hormat yang tulus dan tiada henti (resmi).',
           'Use 〜てやまない for sincere, endless wishes, prayers, or respect (formal).'),
          ('Pakai てやまない sesudah harap/doa untuk arti "berharap tulus tiada henti"',
           'Use てやまない after wish/pray verbs to mean "sincerely and endlessly …"'),
          ('Berharap tiada henti', 'Endlessly wish'),
          ['hinan', 'kyuujo', 'heion', 'tsunami', 'kasai', 'shinsui', 'chuuihou'], [
              ('{saigai}のあと、{town}の{heion}をのぞんでやみません', 'Usai bencana, saya terus berharap kota tenang.', 'After the disaster, I endlessly wish for town peace.'),
              ('きゅうじょたいの{safe-na}をいのってやみません', 'Saya tiada henti mendoakan keselamatan tim penyelamat.', "I pray endlessly for the rescue team's safety."),
              ('{yokohama}の{seichou}と{heion}をのぞんでやみません', 'Saya selalu berharap Yokohama berkembang dan damai.', "I sincerely wish for Yokohama's growth and peace."),
              ('{friend}の{seikou}を{kokoro}からいのってやみません', 'Saya mendoakan sukses teman sepenuh hati.', 'I pray endlessly from the heart for my friend.'),
              ('{hinan}した{person}の{kenkou}をのぞんでやみません', 'Saya terus berharap kesehatan para pengungsi.', "I endlessly wish for the evacuees' good health."),
          ])
    s.pat('ni-taenai', 'N／V(kamus)にたえない',
          ('Pakai N／V(kamus)にたえない untuk rasa yang terlalu berat ditahan, atau rasa terima kasih yang mendalam.',
           'Use N or dictionary-form V + にたえない for something unbearable to witness, or deep gratitude/regret.'),
          ('Pakai にたえない sesudah kata benda atau V(kamus) untuk arti "tak tertahan / sangat penuh …"',
           'Use にたえない after a noun or dictionary-form verb to mean "unbearable / deeply full of …"'),
          ('Tak tertahan / mendalam', 'Unbearable / deep'),
          ['koori', 'bousai', 'shinrai', 'hinanjo', 'keikai', 'bichiku'], [
              ('{kyuujo}の{shien}には{kansha}にたえません', 'Saya amat berterima kasih atas dukungan penyelamatan.', 'I am deeply grateful for the rescue support.'),
              ('{saigai}の{higai}は{watch-v}にたえません', 'Kerusakan akibat bencana itu tak tega dilihat.', 'The disaster damage is unbearable to witness.'),
              ('{bousai}への{shinrai}をうしなったことは{zannen}にたえません', 'Hilangnya kepercayaan terhadap mitigasi bencana sangat disayangkan.', 'Losing trust in disaster prevention is deeply regrettable.'),
              ('{boufuu}の{hi-day}の{shien}には{kansha}にたえません', 'Saya amat berterima kasih atas bantuan di hari badai.', 'I am deeply grateful for aid on the storm day.'),
              ('{koori}の{road}での{shippai}は{koukai-regret}にたえません', 'Kesalahan di jalan es itu sungguh amat disesali.', 'I deeply regret the mistake on the icy road.'),
          ])
    return s.build()
