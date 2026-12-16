"""Yokohama (N2) Paw sumber 1–8: pelabuhan, Chukagai, Gudang Bata Merah, bisnis, kerja tim, keuangan, pantai, cuaca."""
from n4.common import N4_KNOWN, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 169


class _YokohamaPaw(SrcPaw):
    """Kata lama (N5–N3 Nagoya) boleh ditulis di daftar kata langkah; yang dikenalkan hanya kata baru Yokohama."""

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
        W('koukai', 'こうかい', 'pelayaran', 'voyage', '航海'),
        W('shukuhaku', 'しゅくはく', 'penginapan', 'lodging', '宿泊'),
        W('nagameru', 'ながめる', 'memandang', 'to gaze at', '眺める'),
        W('toudai', 'とうだい', 'mercusuar', 'lighthouse', '灯台'),
        W('minatomirai', 'みなとみらい', 'Minato Mirai', 'Minato Mirai'),
        W('kaikoku', 'かいこく', 'pembukaan pelabuhan', 'opening of the port', '開国'),
    ], kanji)
    s.pat('ni-saishite', 'Nにさいして',
          ('Pakai Nにさいして untuk "pada saat / dalam rangka N" pada acara atau momen resmi.',
           'Use Nにさいして for "on the occasion of N" in formal events or milestones.'),
          ('Pakai にさいして sesudah kata benda untuk arti "pada saat … (resmi)"',
           'Use にさいして after a noun to mean "on the occasion of …"'),
          ('Pada saat resmi', 'On the occasion of'),
          ['yokohama', 'keiyaku', 'shukuhaku'], [
              ('{keiyaku}にさいして、{naiyou}をよく{kangaemasu}', 'Pada saat kontrak, saya pikirkan isinya baik-baik.', 'On signing the contract, I think it over carefully.'),
              ('{yokohama}での{shukuhaku}にさいして、{yotei}をきめました', 'Saat menginap di Yokohama, saya menentukan jadwal.', 'Ahead of staying in Yokohama, I set the schedule.'),
              ('{keiyaku}にさいして、{shain}が{teinei}に{speak-masu}', 'Saat kontrak, karyawan menjelaskan dengan sopan.', 'Upon signing the contract, staff explains politely.'),
              ('{shukuhaku}にさいして、{ryoukin}と{yotei}を{shirabemasu}', 'Saat menginap, saya memeriksa tarif dan jadwal.', 'Ahead of lodging, I check the fee and schedule.'),
              ('{yokohama}での{keiyaku}にさいして、{company}へ{go-masu}', 'Dalam rangka kontrak di Yokohama, saya ke kantor.', 'For the Yokohama contract, I go to the company.'),
          ])
    s.pat('wo-keiki-ni', 'Nをけいきに',
          ('Pakai Nをけいきに untuk menjadikan suatu kejadian sebagai titik balik perubahan besar.',
           'Use Nをけいきに when an event serves as a turning point for a major change.'),
          ('Pakai をけいきに sesudah kata benda untuk arti "menjadikan … titik balik"',
           'Use をけいきに after a noun to mean "using … as a turning point"'),
          ('Sebagai titik balik', 'As a turning point'),
          ['wangan', 'boueki', 'koukai'], [
              ('{boueki}をけいきに、{yokohama}は{ookiku}{kawarimasu}', 'Berawal dari perdagangan, Yokohama berubah besar.', 'With trade as a catalyst, Yokohama changes greatly.'),
              ('{koukai}をけいきに、{world-n}の{bunka}を{know-v}ように{naru-mashita}', 'Berawal dari pelayaran, kita mengenal budaya dunia.', 'Through voyages, we came to know world culture.'),
              ('{wangan}の{boueki}をけいきに、{town}が{lively}に{naru-mashita}', 'Berawal dari dagang teluk, kota jadi ramai.', 'With bayfront trade, the town became lively.'),
              ('{keiyaku}をけいきに、{company}の{keizai}が{kawarimashita}', 'Dengan kontrak itu, ekonomi perusahaan berubah.', 'With that contract, company finances changed.'),
              ('{koukai}をけいきに、{yokohama}と{world-n}の{kankei}がふかくなりました', 'Berawal dari pelayaran, hubungan dunia makin erat.', 'Through voyages, ties with the world deepened.'),
          ])
    s.pat('ni-sakidatte', 'Nにさきだって',
          ('Pakai Nにさきだって untuk langkah persiapan yang dilakukan tepat sebelum acara resmi dimulai.',
           'Use Nにさきだって for a step taken right before a formal event begins.'),
          ('Pakai にさきだって sesudah kata benda untuk arti "menjelang / sebelum …"',
           'Use にさきだって after a noun to mean "prior to / ahead of …"'),
          ('Menjelang acara', 'Prior to'),
          ['nagameru', 'toudai', 'minatomirai', 'kaikoku'], [
              ('{koukai}にさきだって、{toudai}と{sea}を{nagameru}ことにしています', 'Menjelang pelayaran, saya memandang mercusuar.', 'Prior to a voyage, I gaze at the lighthouse.'),
              ('{kaikoku}にさきだって、{wangan}で{giron}が{begin-masu}', 'Menjelang buka pelabuhan, diskusi dimulai di teluk.', 'Prior to opening the port, debate begins at the bay.'),
              ('{minatomirai}の{keikaku}にさきだって、{naiyou}を{shirabemasu}', 'Menjelang rencana Minato Mirai, saya cek isinya.', 'Ahead of the Minato Mirai plan, I check details.'),
              ('{boueki}にさきだって、{company}で{keiyaku}をきめました', 'Menjelang perdagangan, kantor menetapkan kontrak.', 'Prior to trade, the company settled the contract.'),
              ('{kaikoku}にさきだって、{yokohama}の{sea}を{nagameru}ことができました', 'Menjelang buka pelabuhan, saya memandang lautnya.', 'Ahead of port opening, I could gaze at the sea.'),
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
        W('chuumoku', 'ちゅうもく', 'perhatian publik', 'attention, spotlight', '注目'),
    ], kanji)
    s.pat('wo-towazu', 'Nをとわず',
          ('Pakai Nをとわず untuk bilang sesuatu berlaku tanpa memandang perbedaan N.',
           'Use Nをとわず to say something holds regardless of differences in N.'),
          ('Pakai をとわず sesudah kata benda untuk arti "tanpa memandang …"',
           'Use をとわず after a noun to mean "regardless of …"'),
          ('Tanpa memandang', 'Regardless of'),
          ['chuukagai', 'nikuman', 'chuumoku'], [
              ('{chuukagai}は{tenki}をとわず{kankoukyaku}が{many-a}です', 'Pecinan ramai turis tanpa memandang cuaca.', 'Chinatown has many tourists regardless of weather.'),
              ('{nikuman}は{country}をとわず{like-na}な{person}が{many-a}です', 'Bakpao daging disukai orang tanpa memandang negara.', 'People love steamed buns regardless of country.'),
              ('{yokohama}の{chuukagai}は{hi-day}をとわず{lively}です', 'Pecinan Yokohama ramai tanpa memandang harinya.', 'Yokohama Chinatown is lively regardless of the day.'),
              ('{chuukagai}への{chuumoku}は{spring}も{winter}もとわず{ookina}ものです', 'Perhatian pada Pecinan besar di segala musim.', 'Interest in Chinatown is big in any season.'),
              ('{nikuman}の{shop}は{rain}をとわず{person}が{come-masu}', 'Toko bakpao tetap ramai tanpa memandang hujan.', 'People visit the meat bun shop regardless of rain.'),
          ])
    s.pat('wa-motoyori', 'Nはもとより',
          ('Pakai Nはもとより untuk bilang "N sih sudah pasti, bahkan yang lain juga".',
           'Use Nはもとより to say "N goes without saying, and even more besides".'),
          ('Pakai はもとより sesudah kata benda untuk arti "bukan hanya …, bahkan …"',
           'Use はもとより after a noun to mean "not only …, but also …"'),
          ('Apalagi, bahkan', 'Not to mention'),
          ['kaori', 'musu', 'yaku', 'shokuzai'], [
              ('{chuukagai}は{kaori}はもとより{food}の{hinshitsu}も{subarashii}です', 'Pecinan bukan hanya harum, kualitasnya juga hebat.', 'Chinatown has great aroma and wonderful food too.'),
              ('{shokuzai}はもとより、{musu}か{yaku}かも{taisetsu}です', 'Bukan hanya bahan, cara kukus atau panggang penting.', 'Not only ingredients, steaming or grilling matters.'),
              ('{spicy}{food}はもとより、{nikuman}も{delicious}です', 'Bukan hanya makanan pedas, bakpao juga enak.', 'Not only spicy food, meat buns are tasty too.'),
              ('{plate}の{color}はもとより、{kaori}も{chuumoku}されています', 'Bukan hanya warna piring, aromanya juga disorot.', 'Not only plate color, the scent draws attention too.'),
              ('{yokohama}は{japanese}はもとより{foreigner}にも{famous}です', 'Yokohama terkenal bagi orang Jepang dan asing.', 'Yokohama is famous with locals and foreigners alike.'),
          ])
    s.pat('dake-atte', '〜だけあって',
          ('Pakai 〜だけあって untuk memuji sesuatu yang memang sesuai dengan reputasi atau usahanya.',
           'Use 〜だけあって to praise something that truly lives up to its reputation or effort.'),
          ('Pakai だけあって sesudah kata benda/kalimat untuk arti "pantas saja, sesuai …"',
           'Use だけあって after a noun or clause to mean "true to …, no wonder"'),
          ('Sesuai reputasi', 'Living up to'),
          ['honba', 'chouri', 'ryouriya'], [
              ('{honba}の{ryouriya}だけあって、{kaori}が{subarashii}です', 'Sesuai reputasi kedai asli, aromanya luar biasa.', 'True to an authentic eatery, the aroma is lovely.'),
              ('{honba}の{shokuzai}を{use-v}だけあって、{nikuman}が{delicious}です', 'Pakai bahan asli, pantas bakpaonya enak sekali.', 'Using authentic ingredients, the bun is delicious.'),
              ('{chuukagai}で{famous}な{ryouriya}だけあって、{chouri}が{teinei}です', 'Sesuai kedai terkenal Pecinan, masakannya teliti.', 'True to a famous Chinatown eatery, cooking is neat.'),
              ('{honba}の{musu}{food}だけあって、{aji}が{subarashii}です', 'Sesuai masakan kukus asli, rasanya luar biasa.', 'True to authentic steamed food, the taste is great.'),
              ('{yokohama}の{chuukagai}だけあって、{plate}も{pretty}です', 'Sesuai nama Pecinan Yokohama, piringnya cantik.', 'True to Yokohama Chinatown, even plates are pretty.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Gudang Bata Merah', 'Red Brick Warehouse'), [
        W('souko', 'そうこ', 'gudang', 'warehouse', '倉庫'),
        W('choukoku', 'ちょうこく', 'patung ukiran', 'sculpture', '彫刻'),
        W('fude', 'ふで', 'kuas tulis', 'writing brush', '筆'),
        W('gekijou', 'げきじょう', 'gedung teater', 'theater', '劇場'),
        W('geijutsu', 'げいじゅつ', 'seni rupa', 'art', '芸術'),
        W('ensou', 'えんそう', 'pertunjukan musik', 'musical performance', '演奏'),
        W('akarenga', 'あかれんが', 'bata merah', 'red brick'),
        W('tenrankai', 'てんらんかい', 'pameran seni', 'art exhibition', '展覧会'),
        W('sakkyoku', 'さっきょく', 'penggubahan lagu', 'music composition', '作曲'),
        W('meisaku', 'めいさく', 'mahakarya', 'masterpiece', '名作'),
    ], kanji)
    s.pat('dake-ni', '〜だけに',
          ('Pakai 〜だけに saat akibat atau perasaan jadi makin kuat justru karena alasan sebelumnya.',
           'Use 〜だけに when a result or feeling is even stronger precisely because of the reason.'),
          ('Pakai だけに sesudah kata benda/sifat untuk arti "justru karena …, makin …"',
           'Use だけに after a noun or clause to mean "precisely because …"'),
          ('Justru karena', 'Precisely because'),
          ['souko', 'akarenga', 'tenrankai', 'meisaku'], [
              ('{akarenga}の{souko}は{rekishi}があるだけに、{kankoukyaku}が{many-a}です', 'Karena gudang bata merah bersejarah, turis ramai.', "Because the red brick warehouse has history, it's busy."),
              ('{tenrankai}の{doryoku}が{big}だけに、{kandou}も{big}です', 'Karena usaha pameran besar, rasa harunya pun besar.', 'Because exhibition effort was huge, emotion is huge.'),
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
          ['choukoku', 'fude', 'gekijou'], [
              ('{fude}を{wasureta}ばかりに、{tenji}にまにあいませんでした', 'Hanya gara-gara lupa kuas, saya telat ke pameran.', 'Just because I forgot my brush, I missed the show.'),
              ('{ticket}を{wasureta}ばかりに、{gekijou}にはいれませんでした', 'Hanya gara-gara lupa tiket, saya tak bisa masuk.', "Just because I forgot my ticket, I couldn't enter."),
              ('{choukoku}を{watch-v}のをいそいだばかりに、{fude}をわすれました', 'Gara-gara buru-buru lihat ukiran, saya lupa kuas.', 'Rushing to view the sculpture, I forgot my brush.'),
              ('{train}におくれたばかりに、{gekijou}の{tenrankai}を{watch-masendeshita}', 'Gara-gara telat kereta, saya tak lihat pamerannya.', 'Missing the train, I missed the theater show.'),
              ('{hours-time}を{machigaeta}ばかりに、{tenrankai}が{owarimashita}', 'Hanya gara-gara salah jam, pamerannya sudah usai.', 'Just mistaking the time, the exhibition had ended.'),
          ])
    s.pat('kara-shite', 'Nからして',
          ('Pakai Nからして untuk bilang "dilihat dari N-nya saja sudah kelihatan apalagi keseluruhannya".',
           'Use Nからして to say "judging even from N alone, you can tell the rest".'),
          ('Pakai からして sesudah kata benda untuk arti "dari … saja sudah"',
           'Use からして after a noun to mean "judging even from …"'),
          ('Dari … saja sudah', 'Judging even from'),
          ['geijutsu', 'ensou', 'sakkyoku'], [
              ('{akarenga}の{souko}は{building}からして{geijutsu}のようです', 'Gudang bata merah dari gedungnya saja seperti seni.', 'Judging from the building, the warehouse is like art.'),
              ('{kare}の{sakkyoku}は{ensou}の{sound-n}からして{subarashii}です', 'Lagunya dari bunyi permainannya saja luar biasa.', 'Even from the performance sound, his piece is great.'),
              ('{choukoku}は{fude}の{color}からして{tokubetsu}です', 'Ukiran itu dari warna kuasnya saja sudah istimewa.', 'Judging even from brush colors, it looks special.'),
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
        W('kaiketsu', 'かいけつ', 'penyelesaian', 'solution, resolution', '解決'),
    ], kanji)
    s.pat('ni-tsukete', '〜につけて',
          ('Pakai 〜につけて untuk bilang setiap kali melakukan/melihat sesuatu, perasaan tertentu selalu muncul.',
           'Use 〜につけて when doing or seeing something always triggers a certain thought or feeling.'),
          ('Pakai につけて sesudah kata kerja kamus untuk arti "setiap kali … selalu …"',
           'Use につけて after a plain verb to mean "every time … I cannot help …"'),
          ('Setiap kali selalu', 'Whenever'),
          ['kigyou', 'keiei', 'zeikin'], [
              ('{kigyou}の{keiei}を{kangaeru-v}につけて、{experience}が{taisetsu}だと{think-masu}', 'Tiap pikirkan manajemen, pengalaman terasa penting.', 'Whenever thinking of management, experience matters.'),
              ('{zeikin}の{news-n}を{listen-v}につけて、{keizai}を{shirabemasu}', 'Tiap dengar berita pajak, saya memeriksa ekonomi.', 'Whenever I hear tax news, I check the economy.'),
              ('{yokohama}の{sea}を{watch-v}につけて、{family}を{think-masu}', 'Tiap melihat laut Yokohama, saya teringat keluarga.', 'Whenever I see Yokohama sea, I think of my family.'),
              ('{eigyou}の{work-n}を{do-v}につけて、{okyakusama}の{kokoro}が{understand-masu}', 'Tiap kerja penjualan, saya paham hati pelanggan.', 'Whenever doing sales, I understand customers better.'),
              ('{kigyou}の{kekka}を{read-v}につけて、{doryoku}が{hitsuyou}だと{think-masu}', 'Tiap baca hasil kantor, usaha keras terasa perlu.', 'Whenever reading results, I feel effort is needed.'),
          ])
    s.pat('wo-megutte', 'Nをめぐって',
          ('Pakai Nをめぐって untuk diskusi, perdebatan, atau persaingan yang berpusat pada topik N.',
           'Use Nをめぐって for debate, discussion, or conflict surrounding a central topic N.'),
          ('Pakai をめぐって sesudah kata benda untuk arti "seputar / memperdebatkan …"',
           'Use をめぐって after a noun to mean "over / surrounding …"'),
          ('Seputar isu', 'Surrounding'),
          ['hanbai', 'kabushiki', 'sonshitsu'], [
              ('{zeikin}の{mondai}をめぐって、{giron}がつづきます', 'Perdebatan seputar masalah pajak terus berlanjut.', 'Debate over the tax issue continues.'),
              ('{kabushiki}の{mondai}をめぐって、{kigyou}で{giron}が{begin-masu}', 'Di perusahaan, diskusi dimulai seputar saham.', 'Discussion starts at the enterprise over stocks.'),
              ('{sonshitsu}の{riyuu}をめぐって、{shain}が{speak-masu}', 'Para karyawan berdiskusi seputar alasan kerugian.', 'Employees talk over the reason for the loss.'),
              ('{hanbai}の{keikaku}をめぐって、{kigyou}が{giron}を{shimasu-make}', 'Perusahaan berdebat seputar rencana penjualan.', 'Enterprises debate over the sales plan.'),
              ('{keiei}の{keikaku}をめぐって、{meeting-n}で{giron}を{shimasu-make}', 'Di rapat, kami berdebat seputar rencana manajemen.', 'In the meeting, we debate the management plan.'),
          ])
    s.pat('wo-fumaete', 'Nをふまえて',
          ('Pakai Nをふまえて untuk mengambil keputusan atau tindakan dengan mempertimbangkan fakta N.',
           'Use Nをふまえて when making a decision or action taking fact N into account.'),
          ('Pakai をふまえて sesudah kata benda untuk arti "dengan mempertimbangkan …"',
           'Use をふまえて after a noun to mean "based on / taking … into account"'),
          ('Mempertimbangkan', 'Taking into account'),
          ['rieki', 'torihiki', 'senryoku', 'kaiketsu'], [
              ('{shippai}の{experience}をふまえて、{new}{keikaku}を{make-mashita}', 'Mempertimbangkan kegagalan, kami buat rencana baru.', 'Taking failure into account, we made a new plan.'),
              ('{torihiki}の{kekka}をふまえて、{hanbai}の{riyuu}を{kangaemasu}', 'Berdasarkan hasil transaksi, saya pikirkan penjualan.', 'Based on transaction results, I review sales.'),
              ('{sonshitsu}をふまえて、{kaiketsu}の{keikaku}をきめました', 'Mempertimbangkan rugi, kami buat rencana solusi.', 'Taking the loss into account, we set a solution.'),
              ('{rieki}と{senryoku}をふまえて、{kigyou}の{keiei}を{kangaemasu}', 'Berdasarkan laba dan kekuatan, saya tinjau manajemen.', 'Based on profit and strength, I review management.'),
              ('{giron}の{naiyou}をふまえて、{handan}を{shimasu-make}', 'Mempertimbangkan isi diskusi, saya buat penilaian.', 'Based on the discussion, I make a judgment.'),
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
        W('seichou', 'せいちょう', 'pertumbuhan', 'growth', '成長'),
        W('jisseki', 'じっせき', 'rekam jejak', 'track record', '実績'),
    ], kanji)
    s.pat('ni-motozuite', 'Nにもとづいて',
          ('Pakai Nにもとづいて untuk tindakan atau rencana yang disusun berdasarkan data, aturan, atau bukti N.',
           'Use Nにもとづいて when an action or plan is built directly on data, rules, or evidence N.'),
          ('Pakai にもとづいて sesudah kata benda untuk arti "berdasarkan …"',
           'Use にもとづいて after a noun to mean "based on …"'),
          ('Berdasarkan data', 'Based on'),
          ['shien', 'sokushin', 'kaisei', 'jisseki'], [
              ('{jisseki}にもとづいて、{new}{keikaku}を{make-mashita}', 'Berdasarkan rekam jejak, kami susun rencana baru.', 'Based on our track record, we made a new plan.'),
              ('{kaisei}にもとづいて、{shien}の{naiyou}が{kawarimasu}', 'Berdasarkan revisi aturan, isi dukungan berubah.', 'Based on the revision, support details change.'),
              ('{kenkyuu}の{kekka}にもとづいて、{sokushin}を{hajimemasu}', 'Berdasarkan hasil riset, kami mulai percepatan.', 'Based on research results, we start promotion.'),
              ('{torihiki}の{jisseki}にもとづいて、{shain}の{yotei}をきめます', 'Berdasarkan rekam jejak, kami atur jadwal staf.', 'Based on track record, we decide staff schedules.'),
              ('{kyouryoku}の{keiyaku}にもとづいて、{shien}をつづけます', 'Berdasarkan kontrak kerja sama, dukungan berlanjut.', 'Based on the cooperation pact, support continues.'),
          ])
    s.pat('ni-kakete-wa', 'Nにかけては',
          ('Pakai Nにかけては untuk memuji seseorang yang paling jago dan tak terkalahkan di bidang N.',
           'Use Nにかけては to praise someone as unmatched in a particular field or skill N.'),
          ('Pakai にかけては sesudah kata benda untuk arti "kalau soal keahlian …"',
           'Use にかけては after a noun to mean "when it comes to skill in …"'),
          ('Kalau soal keahlian', 'Unmatched in'),
          ['kakudai', 'chousen', 'seiseki'], [
              ('{eigyou}にかけては、{kare}は{company}でいちばん{strong-a}です', 'Soal penjualan, dia paling tangguh di perusahaan.', 'When it comes to sales, he is strongest at work.'),
              ('{chousen}の{kokoro}にかけては、{who}にもまけません', 'Soal semangat menantang, dia tak kalah dari siapa pun.', 'In spirit of challenge, he loses to no one.'),
              ('{cooking}の{chishiki}にかけては、{teacher}が{subarashii}です', 'Soal pengetahuan masakan, guru itu luar biasa.', 'In cooking knowledge, the teacher is wonderful.'),
              ('{torihiki}の{kakudai}にかけては、{this-n}{kigyou}が{famous}です', 'Soal perluasan transaksi, perusahaan ini terkenal.', 'In expanding deals, this enterprise is famous.'),
              ('{japanese-lang}の{seiseki}にかけては、{kare}は{awesome}です', 'Soal nilai bahasa Jepang, dia hebat sekali.', 'When it comes to Japanese grades, he is amazing.'),
          ])
    s.pat('ni-shite', 'Nにして',
          ('Pakai Nにして untuk menyatakan "bahkan pada tahap/usia N" atau merangkap dua peran sekaligus.',
           'Use Nにして to mean "even at age/stage N" or holding two roles at once.'),
          ('Pakai にして sesudah kata benda untuk arti "pada tahap / sekaligus sebagai …"',
           'Use にして after a noun to mean "at the age of / both … and …"'),
          ('Pada tahap / sekaligus', 'At / both'),
          ['togeru', 'tassei', 'seichou'], [
              ('{kare}は{student}にして、{ookina}{seichou}を{togeru}ことができました', 'Masih mahasiswa, dia mencapai pertumbuhan besar.', 'Still a student, he achieved great growth.'),
              ('{yokohama}は{boueki}の{town}にして、{geijutsu}の{town}でもあります', 'Yokohama kota perdagangan sekaligus kota seni.', 'Yokohama is both a trade city and an art city.'),
              ('{kare}は{teacher}にして、{famous}な{sakkyoku}の{person}です', 'Dia seorang guru sekaligus penggubah lagu terkenal.', 'He is both a teacher and a famous composer.'),
              ('{this-n}{kigyou}は{new}{kigyou}にして、{mokuhyou}を{tassei}しました', 'Masih perusahaan baru, mereka sudah capai target.', 'Even as a new enterprise, they achieved the goal.'),
              ('{kare}は{shain}にして、{kigyou}の{senryoku}に{naru-mashita}', 'Baru jadi karyawan, dia sudah jadi tenaga andalan.', 'Already as staff, he became a key strength.'),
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
        W('setsuyaku', 'せつやく', 'penghematan', 'saving, thrift'),
    ], kanji)
    s.pat('to-iu-mono-da', '〜というものだ',
          ('Pakai 〜というものだ untuk menyimpulkan sifat umum atau "memang begitulah yang disebut …".',
           'Use 〜というものだ to sum up a general truth or say "that is what … really is".'),
          ('Pakai というものだ sesudah kalimat untuk arti "memang begitulah …"',
           'Use というものだ after a clause to mean "that is just how … is"'),
          ('Memang begitulah', 'That is what it is'),
          ['tsuuka', 'shihei', 'kawase', 'shikin'], [
              ('{kawase}がかわれば{bukka}もかわるのが{keizai}というものです', 'Kurs berubah harga pun berubah, begitulah ekonomi.', 'Rates shift and prices shift; that is economics.'),
              ('{doryoku}して{seikou}するのが{seichou}というものです', 'Berusaha keras lalu berhasil, begitulah bertumbuh.', 'Working hard to succeed is what growth really is.'),
              ('{tsuuka}と{shihei}を{learn-v}のは{boueki}の{taisetsu}な{work-n}というものです', 'Belajar mata uang adalah kerja penting perdagangan.', 'Learning currency is vital work in trade.'),
              ('{shikin}を{taisetsu}に{use-v}のが{keiei}というものです', 'Memakai dana secara bijak, begitulah manajemen.', 'Using capital wisely is what management really is.'),
              ('{shippai}から{learn-v}のが{experience}というものです', 'Belajar dari kegagalan, begitulah pengalaman.', 'Learning from failure is what experience really is.'),
          ])
    s.pat('to-iu-mono-dewa-nai', '〜というものではない',
          ('Pakai 〜というものではない untuk menyangkal anggapan sempit: "tidak berarti asal … pasti baik".',
           'Use 〜というものではない to push back on an oversimplification: "it is not simply a matter of …".'),
          ('Pakai というものではない sesudah kalimat untuk arti "bukan berarti cukup … saja"',
           'Use というものではない after a clause to mean "it is not simply that …"'),
          ('Tidak sekadar itu', 'Not simply a matter of'),
          ['joushaken', 'yokin', 'kingaku'], [
              ('{yokin}の{kingaku}がおおければ{shiawase}というものではありません', 'Bukan berarti tabungan banyak pasti bahagia.', 'Having large deposits does not guarantee happiness.'),
              ('{price-n}がやすければいいというものではありません', 'Bukan berarti asal harganya murah pasti bagus.', 'Being cheap does not automatically make it good.'),
              ('{joushaken}は{hayaku}かえばいいというものではありません', 'Tiket bukan soal asal cepat beli saja.', 'Buying a ticket is not just about buying early.'),
              ('{shikin}は{money}をつかわなければいいというものではありません', 'Soal dana bukan asal tidak memakai uang saja.', 'Managing funds is not just never spending money.'),
              ('{bukka}が{cheap}から{keizai}がいいというものではありません', 'Bukan berarti harga murah lantas ekonomi bagus.', 'Low prices alone do not mean a good economy.'),
          ])
    s.pat('mono-ga-aru', '〜ものがある',
          ('Pakai 〜ものがある untuk mengungkapkan kesan kuat yang sulit dijelaskan dengan kata biasa.',
           'Use 〜ものがある to express a strong, deeply felt impression about something.'),
          ('Pakai ものがある sesudah kata sifat/kerja untuk arti "ada sesuatu yang terasa …"',
           'Use ものがある after an adjective or verb to mean "there is something deeply …"'),
          ('Terasa mendalam', 'Something deeply felt'),
          ['koukan', 'kakuritsu', 'setsuyaku'], [
              ('{kare}の{doryoku}には{kandou}させるものがあります', 'Dalam usahanya ada sesuatu yang sungguh haru.', 'There is something truly moving in his effort.'),
              ('{boueki}の{rekishi}には{chuumoku}すべきものがあります', 'Dalam sejarah dagang ada hal yang patut disorot.', 'There is something noteworthy in trade history.'),
              ('{koukan}の{kakuritsu}には{kangaeru-v}べきものがあります', 'Dalam peluang tukar ada hal perlu dipikirkan.', 'There is something worth weighing in those odds.'),
              ('{setsuyaku}を{tsuzukeru-v}{kokoro}には{subarashii}ものがあります', 'Dalam tekad berhemat ada hal yang luar biasa.', 'There is something admirable in steady saving.'),
              ('{yokohama}の{wangan}の{night}には{pretty}なものがあります', 'Malam di tepi teluk Yokohama terasa sangat indah.', 'There is something lovely about nights by the bay.'),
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
    ], kanji)
    s.pat('mono-nara', 'V(potensial)ものなら',
          ('Pakai V(potensial)ものなら untuk keinginan "kalau memang bisa …, saya ingin sekali …".',
           'Use potential V + ものなら for a strong wish: "if I possibly could …, I would love to …".'),
          ('Pakai ものなら sesudah bentuk bisa untuk arti "kalau memang bisa …"',
           'Use ものなら after a potential verb to mean "if it were possible to …"'),
          ('Kalau memang bisa', 'If I possibly could'),
          ['shiokaze', 'sunahama', 'moguru', 'yamashita'], [
              ('{yamashita}の{park}の{near}にすめるものなら、すんでみたいです', 'Kalau bisa tinggal dekat Taman Yamashita, mau coba.', "If I could live near Yamashita Park, I'd love to."),
              ('{sea}に{moguru}ことができるものなら、{fish}をみたいです', 'Kalau bisa menyelam di laut, saya mau lihat ikan.', "If I could dive in the sea, I'd love to see fish."),
              ('{shiokaze}のふく{sunahama}へいけるものなら、{every-day}いきたいです', 'Kalau bisa ke pantai berangin, saya mau tiap hari.', "If I could visit the breezy beach, I'd go daily."),
              ('{mukashi}の{yokohama}へもどれるものなら、{koukai}をみたいです', 'Kalau bisa kembali ke dulu, mau lihat pelayaran.', "If I could return to old Yokohama, I'd watch sails."),
              ('{kaigan}ではたらけるものなら、{yokohama}ではたらきたいです', 'Kalau bisa kerja di pesisir, saya mau di Yokohama.', "If I could work by the coast, I'd pick Yokohama."),
          ])
    s.pat('mono-wo', '〜ものを',
          ('Pakai 〜ものを di akhir kalimat untuk penyesalan: "padahal kalau tadi …, kan tidak begini".',
           'Use 〜ものを at the end of a sentence to express regret: "if only …, yet …".'),
          ('Pakai ものを sesudah kalimat untuk arti "padahal seandainya … (sesal)"',
           'Use ものを after a clause to mean "even though … (regret)"'),
          ('Padahal seandainya', 'If only (regret)'),
          ['oki', 'gyogyou', 'ami'], [
              ('{hayaku}きけばよかったものを、{shippai}してしまいました', 'Padahal kalau tadi cepat tanya, takkan gagal.', 'If only I had asked earlier, yet I went and failed.'),
              ('{ami}をしらべればよかったものを、{gyogyou}の{boat}がかえりました', 'Padahal kalau jaring dicek, kapal takkan pulang.', 'If only we checked the net, yet the boat returned.'),
              ('{oki}の{nami}をみればよかったものを、{umbrella}ももちませんでした', 'Padahal kalau lihat ombak tadi, saya bawa payung.', 'If only I checked the waves, I brought no umbrella.'),
              ('{yotei}をはなせばよかったものを、{who}にもはなしませんでした', 'Padahal kalau bilang jadwal, tak jadi begini.', 'If only I shared the plan, yet I told no one.'),
              ('{shinsen}な{fish}をかえばよかったものを、{shop}がしまりました', 'Padahal kalau tadi beli ikan segar, toko keburu tutup.', 'If only I bought fresh fish, yet the shop closed.'),
          ])
    s.pat('koto-wa-koto-da-ga', '〜ことは〜が',
          ('Pakai 〜ことは〜が untuk mengakui satu hal, lalu langsung menambahkan catatan "tapi …".',
           'Use 〜ことは〜が to concede a point first before adding a "but …" qualifier.'),
          ('Ulang kata kerja/sifat dengan ことは…が untuk arti "memang … sih, tapi …"',
           'Repeat a verb or adjective with ことは…が to mean "it is … indeed, but …"'),
          ('Memang … sih, tapi', 'Indeed …, but'),
          ['akagai', 'hamabe', 'kamome'], [
              ('{akagai}は{delicious}ことは{delicious}が、{price-n}が{expensive}です', 'Kerang merah memang enak sih, tapi harganya mahal.', 'Ark shell is tasty indeed, but the price is high.'),
              ('{hamabe}の{sunahama}は{pretty}なことは{pretty}だが、{shiokaze}が{strong-a}です', 'Pantai berpasir memang indah, tapi anginnya kuat.', 'The sandy shore is pretty, but the breeze is strong.'),
              ('{shinsen}な{food}を{eat}ことは{eat}が、{spicy}のは{dislike-na}です', 'Makanan segar sih makan, tapi saya benci pedas.', 'I do eat fresh food, but I dislike spicy dishes.'),
              ('{moguru}ことは{moguru}が、{oki}の{sea}はふかくて{kiken}です', 'Menyelam sih menyelam, tapi lepas pantai bahaya.', 'I do dive, but the offshore sea is deep and risky.'),
              ('{hamabe}で{kamome}を{watch-v}ことは{watch-v}が、{morning-t}が{hayai-early}です', 'Lihat camar di pantai sih ya, tapi paginya terlalu awal.', 'I do watch seagulls on shore, though mornings are early.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Cuaca Teluk & Siaga Bencana', 'Bay Weather & Safety'), [
        W('boufuu', 'ぼうふう', 'angin badai', 'windstorm', '暴風'),
        W('koori', 'こおり', 'es', 'ice', '氷'),
        W('saigai', 'さいがい', 'bencana alam', 'disaster', '災害'),
        W('hinan', 'ひなん', 'evakuasi, pengungsian', 'evacuation', '避難'),
        W('kyuujo', 'きゅうじょ', 'penyelamatan', 'rescue', '救助'),
        W('keihou', 'けいほう', 'peringatan dini', 'weather warning', '警報'),
        W('higai', 'ひがい', 'kerusakan, dampak', 'damage', '被害'),
        W('bousai', 'ぼうさい', 'mitigasi bencana', 'disaster prevention', '防災'),
        W('heion', 'へいおん', 'ketenangan, damai', 'peace and calm', '平穏'),
        W('shinrai', 'しんらい', 'kepercayaan', 'trust', '信頼'),
    ], kanji)
    s.pat('te-naranai', '〜てならない',
          ('Pakai 〜てならない untuk perasaan alami yang begitu kuat dan tak tertahankan (lebih resmi).',
           'Use 〜てならない for a strong, spontaneous feeling you cannot help having (more formal).'),
          ('Pakai てならない sesudah perasaan/sifat untuk arti "terasa sangat …"',
           'Use てならない after a feeling or adjective to mean "unbearably …"'),
          ('Terasa sangat', 'Cannot help feeling'),
          ['boufuu', 'saigai', 'keihou', 'higai'], [
              ('{boufuu}の{keihou}がでて、{family}がしんぱいでなりません', 'Peringatan badai keluar, saya cemas soal keluarga.', 'With a storm warning out, I worry deeply for family.'),
              ('{saigai}の{higai}を{watch-te}、かなしくてなりません', 'Melihat kerusakan bencana, saya merasa sangat sedih.', 'Seeing disaster damage, I feel unbearably sad.'),
              ('{kaminari}と{kiri}がつよくて、{oki}の{boat}がしんぱいでなりません', 'Petir dan kabut kuat, saya cemas soal kapal laut.', 'Thunder and fog are heavy; I worry for the boats.'),
              ('{boufuu}のあとで{friend}にあえて、うれしくてなりません', 'Bisa bertemu teman usai badai, saya amat senang.', "Meeting my friend after the storm, I'm overjoyed."),
              ('{rain}で{cold-weather}{hi-day}は、{house}へかえりたくてなりません', 'Di hari hujan dingin, saya sangat ingin pulang.', 'On a cold rainy day, I long deeply to go home.'),
          ])
    s.pat('te-yamanai', '〜てやまない',
          ('Pakai 〜てやまない untuk harapan, doa, atau rasa hormat yang tulus dan tiada henti (resmi).',
           'Use 〜てやまない for sincere, endless wishes, prayers, or respect (formal).'),
          ('Pakai てやまない sesudah harap/doa untuk arti "berharap tulus tiada henti"',
           'Use てやまない after wish/pray verbs to mean "sincerely and endlessly …"'),
          ('Berharap tiada henti', 'Endlessly wish'),
          ['hinan', 'kyuujo', 'heion'], [
              ('{saigai}のあと、{town}の{heion}をのぞんでやみません', 'Usai bencana, saya terus berharap kota tenang.', 'After the disaster, I endlessly wish for town peace.'),
              ('{kyuujo}の{person}の{safe-na}をいのってやみません', 'Saya tiada henti mendoakan tim penyelamat.', "I pray endlessly for the rescue team's safety."),
              ('{yokohama}の{seichou}と{heion}をのぞんでやみません', 'Saya terus berharap pertumbuhan dan damai Yokohama.', "I sincerely wish for Yokohama's growth and peace."),
              ('{friend}の{seikou}を{kokoro}からいのってやみません', 'Saya mendoakan sukses teman sepenuh hati.', 'I pray endlessly from the heart for my friend.'),
              ('{hinan}した{person}の{healthy}をのぞんでやみません', 'Saya terus berharap kesehatan para pengungsi.', "I endlessly wish for the evacuees' good health."),
          ])
    s.pat('ni-taenai', 'Nにたえない',
          ('Pakai Nにたえない untuk rasa yang terlalu berat ditahan, atau rasa terima kasih yang mendalam.',
           'Use Nにたえない for something unbearable to witness, or deep gratitude/regret.'),
          ('Pakai にたえない sesudah kata benda untuk arti "tak tertahan / sangat penuh …"',
           'Use にたえない after a noun to mean "unbearable / deeply full of …"'),
          ('Tak tertahan / mendalam', 'Unbearable / deep'),
          ['koori', 'bousai', 'shinrai'], [
              ('{kyuujo}の{shien}には{kandou}にたえません', 'Saya sungguh terharu atas dukungan penyelamatan.', 'I am deeply moved by the rescue support.'),
              ('{saigai}の{higai}は{watch-v}にたえません', 'Kerusakan akibat bencana itu tak tega dilihat.', 'The disaster damage is unbearable to witness.'),
              ('{bousai}の{shinrai}をうしなったことは{zannen}にたえません', 'Hilangnya kepercayaan mitigasi sangat disayangkan.', 'Losing trust in disaster safety is deeply sad.'),
              ('{boufuu}の{hi-day}の{shien}にはかんしゃにたえません', 'Saya amat berterima kasih atas bantuan hari badai.', 'I am deeply grateful for aid on the storm day.'),
              ('{koori}の{road}での{shippai}はこうかいにたえません', 'Kesalahan di jalan es itu sungguh amat disesali.', 'I deeply regret the mistake on the icy road.'),
          ])
    return s.build()
