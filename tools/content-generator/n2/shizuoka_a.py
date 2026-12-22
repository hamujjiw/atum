"""Shizuoka (N2) Paw sumber 1–8: Gunung Fuji, teh, sungai & air terjun, Kastil Sunpu, pelabuhan, tani, buah, Izu.

CARRIER_MAP (60 kanji untuk kanji_shizuoka.py):
  s1: 士(mt-fuji, じ, paw-41), 岳(sangaku, がく, s1), 拝(ogamu, おが, s1), 仰(aogu, あお, s1),
      輝(kagayaki, かがや, s1), 照(terasu, て, paw-168), 脈(sanmyaku, みゃく, s1), 辺(atari, あた, paw-58)
  s2: 緑(ryokucha, りょく, s2), 摘(tsumu, つ, s2), 芽(shinme, め, s2), 濃(koi-a, こ, s2),
      淡(awai, あわ, s2), 渋(shibui, しぶ, s2), 肥(hiryou, ひ, s2)
  s3: 清(seiryuu, せい, s3), 河(kasen, か, s3), 滝(taki, たき, paw-127), 澄(sumikiru, す, s3),
      舟(kobune, ぶね, s3), 沢(sawa, さわ, s3), 滴(shizuku, しずく, s3), 沈(shizumu, しず, paw-162)
  s4: 殿(goten, てん, s4), 藩(hanshu, はん, s4), 堀(hori, ほり, s4), 瓦(kawara-tile, かわら, s4),
      柱(hashira, はしら, s4), 軒(noki, のき, s4), 扉(tobira, とびら, s4)
  s5: 鮮(sengyo, せん, s5), 凍(reitou, とう, paw-100), 揚(agemono, あ, s5), 卸(oroshiuri, おろし, s5),
      旬(shun, しゅん, s5), 塩(shio, しお, s5), 缶(kan-can, かん, paw-75), 煮(niru, に, paw-166)
  s6: 農(nouka, のう, s6), 畑(hatake, はたけ, s6), 稲(ine, いね, s6), 麦(mugi, むぎ, s6),
      豆(mame, まめ, s6), 穀(kokumotsu, こく, s6), 穫(shuukaku, かく, s6)
  s7: 枝(eda, えだ, paw-127), 幹(miki, みき, s7), 皮(juhi, ひ, s7), 枯(kareru, か, s7),
      咲(saku, さ, s7), 茂(shigeru, しげ, s7), 苗(nae, なえ, s7), 酸(sanmi, さん, s7)
  s8: 岬(misaki, みさき, s8), 岩(iwa, いわ, paw-128), 崖(gake, がけ, s8), 洞(doukutsu, どう, s8),
      陸(rikuchi, りく, s8), 隅(katasumi, すみ, s8), 央(chuuou, おう, paw-146)
"""
from n4.common import N4_KNOWN, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 169


class _ShizuokaPaw(SrcPaw):
    """Kata lama (N5–N3 Nagoya) boleh ditulis di daftar kata langkah; yang dikenalkan hanya kata baru Shizuoka."""

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        words = [w for w in words if w in self.keys or w not in N4_KNOWN]
        super().pat(key, title, reason, body, step_title, words, lines, writes)


def _src(number, title, words, kanji):
    return _ShizuokaPaw(number, title, words, kanji, first=FIRST)


def s1(kanji):
    s = _src(1, ('Tiba di Shizuoka & Gunung Fuji', 'Arriving in Shizuoka & Mt. Fuji'), [
        W('shizuoka', 'しずおか', 'Shizuoka', 'Shizuoka', '静岡'),
        W('sangaku', 'さんがく', 'pegunungan tinggi', 'mountains, alpine', '山岳'),
        W('sanmyaku', 'さんみゃく', 'rangkaian pegunungan', 'mountain range', '山脈'),
        W('meisan', 'めいざん', 'gunung terkenal', 'famous mountain', '名山'),
        W('asahi', 'あさひ', 'matahari terbit', 'morning sun', '朝日'),
        W('unkai', 'うんかい', 'lautan awan', 'sea of clouds', '雲海'),
        W('ogamu', 'おがむ', 'menatap takzim, menyembah', 'to pray, revere', '拝む'),
        W('aogu', 'あおぐ', 'menengadah, menghormati', 'to look up to', '仰ぐ'),
        W('kagayaki', 'かがやき', 'kilauan, cahaya', 'radiance, brilliance', '輝き'),
        W('sanchou', 'さんちょう', 'puncak gunung', 'mountain summit', '山頂'),
        W('sanroku', 'さんろく', 'kaki gunung', 'foot of a mountain', '山麓'),
        W('hyoukou', 'ひょうこう', 'ketinggian, elevasi', 'altitude, elevation', '標高'),
        W('shamen', 'しゃめん', 'lereng gunung', 'slope, incline', '斜面'),
        W('yuuhi', 'ゆうひ', 'matahari terbenam', 'setting sun', '夕日'),
        W('kougen', 'こうげん', 'dataran tinggi', 'highland, plateau', '高原'),
        W('kazan', 'かざん', 'gunung berapi', 'volcano', '火山'),
        W('suruga', 'するが', 'Suruga', 'Suruga'),
        W('tozanguchi', 'とざんぐち', 'pintu pendakian', 'trailhead', '登山口'),
    ], kanji)
    s.pat('nara-dewa', 'Nならでは',
          ('Pakai Nならでは untuk hal atau daya tarik istimewa yang hanya dimiliki oleh N.',
           'Use Nならでは for a special quality or charm unique to N alone.'),
          ('Pakai ならでは sesudah kata benda untuk arti "khas …, hanya ada di …"',
           'Use ならでは after a noun to mean "unique to …, only found in …"'),
          ('Khas suatu tempat', 'Unique to'),
          ['shizuoka', 'sangaku', 'sanmyaku', 'meisan', 'asahi', 'unkai'], [
              ('{this-n}{scenery}は{shizuoka}ならではです', 'Ini adalah pemandangan yang khas Shizuoka.', 'This scenery is truly unique to Shizuoka.'),
              ('{shizuoka}ならではの{asahi}の{scenery}です', 'Ini pemandangan matahari terbit khas Shizuoka.', 'This sunrise view is unique to Shizuoka.'),
              ('{meisan}ならではの{unkai}の{scenery}です', 'Ini pemandangan lautan awan khas gunung terkenal.', 'This sea of clouds is unique to a famed peak.'),
              ('{mt-fuji}ならではの{asahi}がみえます', 'Pemandangan matahari terbit khas Fuji terlihat.', 'You can see a sunrise unique to Mt. Fuji.'),
              ('{sangaku}ならではの{sanmyaku}の{fuukei}です', 'Ini lanskap jajaran gunung khas pegunungan tinggi.', 'This range view is unique to alpine peaks.'),
          ])
    s.pat('ni-soui-nai', '〜にそういない',
          ('Pakai 〜にそういない untuk dugaan sangat kuat ("pasti begitu") dalam gaya resmi.',
           'Use 〜にそういない for a strong, formal deduction meaning "must surely be".'),
          ('Pakai にそういない sesudah bentuk biasa (tanpa だ) untuk arti "pasti tidak salah lagi"',
           'Use にそういない after a plain form (no だ) to mean "must undoubtedly be"'),
          ('Dugaan sangat kuat', 'Must undoubtedly be'),
          ['ogamu', 'aogu', 'kagayaki', 'sanchou', 'sanroku', 'hyoukou'], [
              ('{sanchou}は{cold-weather}にそういありません', 'Di puncak gunung itu pasti terasa dingin.', 'The mountain summit must surely be cold.'),
              ('{sanchou}の{kagayaki}は{pretty}にそういありません', 'Kilauan di puncak gunung itu pasti indah.', 'The radiance at the summit must be pretty.'),
              ('{sanroku}の{asahi}も{pretty}にそういありません', 'Matahari terbit di kaki gunung pasti indah.', 'The sunrise at the base must be pretty too.'),
              ('{shizuoka}の{scenery}は{subarashii}にそういありません', 'Pemandangan di Shizuoka pasti luar biasa.', 'The scenery in Shizuoka must be wonderful.'),
              ('{sanroku}は{shizuoka}で{famous}にそういありません', 'Kaki gunung itu pasti terkenal di Shizuoka.', 'The base must be famous in Shizuoka.'),
          ])
    s.pat('koto-no-hoka', 'ことのほか〜',
          ('Pakai ことのほか〜 untuk menyatakan sesuatu terasa jauh lebih dari dugaan.',
           'Use ことのほか〜 to say something is far more than expected.'),
          ('Pakai ことのほか sebelum kata sifat untuk arti "di luar dugaan amat …"',
           'Use ことのほか before an adjective to mean "unexpectedly / exceedingly …"'),
          ('Di luar dugaan', 'Exceedingly'),
          ['shamen', 'yuuhi', 'kougen', 'kazan', 'suruga', 'tozanguchi'], [
              ('{kougen}の{wind}はことのほか{cool}です', 'Angin di dataran tinggi di luar dugaan sejuk.', 'The highland wind is unexpectedly cool.'),
              ('{tozanguchi}の{morning-t}はことのほか{cold-weather}です', 'Pagi di pintu pendakian di luar dugaan dingin.', 'Morning at the trailhead is unexpectedly cold.'),
              ('{suruga}の{yuuhi}はことのほか{pretty}でした', 'Senja di Suruga di luar dugaan amat indah.', 'The sunset in Suruga was exceedingly pretty.'),
              ('{kazan}の{shamen}はことのほか{wide-a}です', 'Lereng gunung berapi ini di luar dugaan luas.', 'The volcano slope is unexpectedly wide.'),
              ('{kougen}の{tozanguchi}はことのほか{quiet}でした', 'Pintu pendakian dataran tinggi luar biasa sepi.', 'The highland trailhead was unusually quiet.'),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Kebun Teh & Aroma Shizuoka', 'Tea Fields & Shizuoka Aroma'), [
        W('ryokucha', 'りょくちゃ', 'teh hijau', 'green tea', '緑茶'),
        W('chabatake', 'ちゃばたけ', 'kebun teh', 'tea field', '茶畑'),
        W('shincha', 'しんちゃ', 'teh panen baru', 'new-season tea', '新茶'),
        W('tsumu', 'つむ', 'memetik (daun)', 'to pick, pluck', '摘む'),
        W('shinme', 'しんめ', 'tunas muda', 'young sprout', '新芽'),
        W('koi-a', 'こい', 'pekat (rasa/warna)', 'strong, dark', '濃い'),
        W('chaba', 'ちゃば', 'daun teh', 'tea leaves', '茶葉'),
        W('awai', 'あわい', 'pudar, lembut (warna)', 'faint, pale', '淡い'),
        W('shibui', 'しぶい', 'sepat', 'astringent', '渋い'),
        W('hiryou', 'ひりょう', 'pupuk', 'fertilizer', '肥料'),
        W('chatsumi', 'ちゃつみ', 'pemetikan teh', 'tea picking', '茶摘み'),
        W('seicha', 'せいちゃ', 'pengolahan teh', 'tea processing', '製茶'),
        W('sencha', 'せんちゃ', 'teh sencha', 'sencha tea', '煎茶'),
        W('noukou', 'のうこう', 'kental, kaya rasa', 'rich, full-bodied', '濃厚'),
        W('shibumi', 'しぶみ', 'rasa sepat', 'astringency', '渋み'),
        W('tedzumi', 'てづみ', 'petik tangan', 'hand-picking', '手摘み'),
        W('chaya', 'ちゃや', 'kedai teh', 'tea shop', '茶屋'),
        W('saibai', 'さいばい', 'budidaya', 'cultivation', '栽培'),
        W('dojou', 'どじょう', 'lapisan tanah', 'soil', '土壌'),
    ], kanji)
    s.pat('wo-hete', 'Nをへて',
          ('Pakai Nをへて untuk hasil yang dicapai setelah melewati waktu, proses, atau pengalaman.',
           'Use Nをへて for a result reached after going through time, a process, or experience.'),
          ('Pakai をへて sesudah kata benda untuk arti "setelah melalui / melewati …"',
           'Use をへて after a noun to mean "after going through / via …"'),
          ('Setelah melalui', 'After passing through'),
          ['ryokucha', 'chabatake', 'shincha', 'tsumu', 'shinme', 'koi-a', 'chaba'], [
              ('{shincha}は{long}{winter}をへてできます', 'Teh baru jadi setelah musim dingin panjang.', 'New tea forms after a long winter passes.'),
              ('{ryokucha}は{doryoku}をへて{famous}に{naru-mashita}', 'Teh hijau jadi terkenal setelah melalui usaha.', 'Green tea grew famous after real effort.'),
              ('{shinme}は{cold-weather}{winter}をへてそだちます', 'Tunas muda tumbuh setelah melewati musim dingin.', 'Young sprouts grow after a cold winter.'),
              ('{chabatake}は{long}{rekishi}をへてのこりました', 'Kebun teh bertahan setelah melalui sejarah panjang.', 'The tea field lasted through long history.'),
              ('{shincha}は{teinei}な{work-n}をへてとどきます', 'Teh baru sampai setelah melalui kerja teliti.', 'New tea arrives after careful work.'),
          ])
    s.pat('kara-naru', 'Nからなる',
          ('Pakai Nからなる untuk menjelaskan unsur atau bagian pembentuk suatu keseluruhan.',
           'Use Nからなる to explain the elements or parts that make up a whole.'),
          ('Pakai からなる sesudah kata benda untuk arti "terdiri atas / tersusun dari …"',
           'Use からなる after a noun to mean "consists of / is composed of …"'),
          ('Terdiri atas', 'Consists of'),
          ['awai', 'shibui', 'hiryou', 'chatsumi', 'seicha', 'sencha'], [
              ('{seicha}は{mittsu}の{work-n}からなります', 'Pengolahan teh terdiri atas tiga pekerjaan.', 'Tea processing consists of three tasks.'),
              ('{shizuoka}の{ryokucha}はおおくの{shurui}からなります', 'Teh hijau Shizuoka terdiri atas banyak jenis.', 'Shizuoka green tea consists of many kinds.'),
              ('{this-n}{hiryou}は{mittsu}の{zairyou-n3}からなります', 'Pupuk ini terdiri atas tiga jenis bahan.', 'This fertilizer consists of three materials.'),
              ('{chatsumi}は{morning-t}と{noon}の{work-n}からなります', 'Pemetikan teh terdiri atas kerja pagi dan siang.', 'Tea picking consists of morning and noon work.'),
              ('{this-n}{sencha}は{shinme}と{chaba}からなります', 'Sencha ini terdiri atas tunas dan daun teh.', 'This sencha consists of sprouts and leaves.'),
          ])
    s.pat('made-mo-naku', 'V(kamus)までもなく',
          ('Pakai V(kamus)までもなく untuk bilang sesuatu sudah jelas tanpa perlu melakukan V.',
           'Use dictionary-form V + までもなく to say something is obvious without needing to do V.'),
          ('Pakai までもなく sesudah V(kamus) untuk arti "tanpa perlu …, sudah jelas"',
           'Use までもなく after a dictionary verb to mean "needless to …"'),
          ('Tanpa perlu', 'Needless to'),
          ['noukou', 'shibumi', 'tedzumi', 'chaya', 'saibai', 'dojou'], [
              ('{say-v}までもなく、{shincha}は{delicious}です', 'Tanpa perlu dikatakan, teh panen baru itu enak.', 'Needless to say, new-season tea is tasty.'),
              ('{listen-v}までもなく、{tedzumi}の{chaba}は{ninki}です', 'Tanpa perlu ditanya, daun petik tangan populer.', 'Needless to ask, hand-picked tea is popular.'),
              ('{say-v}までもなく、{saibai}には{dojou}が{taisetsu}です', 'Tak perlu dibilang, tanah penting bagi budidaya.', 'Needless to say, soil matters in cultivation.'),
              ('{shiraberu-v}までもなく、{chaya}の{sencha}は{famous}です', 'Tak perlu dicek, sencha di kedai teh terkenal.', 'No need to check, the shop sencha is famous.'),
              ('{watch-v}までもなく、{nioi}で{shincha}とわかります', 'Tak perlu dilihat, dari baunya ketahuan teh baru.', 'No need to look, its smell shows new tea.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Sungai Oi & Air Terjun Shiraito', 'Oi River & Shiraito Falls'), [
        W('ooigawa', 'おおいがわ', 'Sungai Oi', 'Oi River'),
        W('shiraito', 'しらいと', 'Shiraito', 'Shiraito'),
        W('seiryuu', 'せいりゅう', 'aliran air jernih', 'clear stream', '清流'),
        W('kasen', 'かせん', 'perairan sungai', 'rivers', '河川'),
        W('sumikiru', 'すみきる', 'menjadi sangat jernih', 'to become crystal clear', '澄み切る'),
        W('kiyoi', 'きよい', 'suci, jernih', 'pure, clear', '清い'),
        W('kobune', 'こぶね', 'perahu kecil', 'small boat', '小舟'),
        W('sawa', 'さわ', 'sungai lembah', 'mountain stream', '沢'),
        W('shizuku', 'しずく', 'tetesan air', 'droplet', '滴'),
        W('asase', 'あさせ', 'bagian dangkal', 'shallows, shoal', '浅瀬'),
        W('jouryuu', 'じょうりゅう', 'hulu sungai', 'upper stream', '上流'),
        W('karyuu', 'かりゅう', 'hilir sungai', 'lower stream', '下流'),
        W('tsuribashi', 'つりばし', 'jembatan gantung', 'suspension bridge', 'つり橋'),
        W('keikoku', 'けいこく', 'lembah, ngarai', 'valley, gorge', '渓谷'),
        W('suigen', 'すいげん', 'sumber air', 'water source', '水源'),
        W('yukidoke', 'ゆきどけ', 'salju mencair', 'snowmelt, thaw', '雪解け'),
        W('shibuki', 'しぶき', 'percikan air', 'water spray'),
        W('kawazoi', 'かわぞい', 'tepi sepanjang sungai', 'riverside', '川沿い'),
        W('toumei', 'とうめい', 'bening, transparan', 'transparent', '透明'),
    ], kanji)
    s.pat('ka-no-you-ni', '〜かのように',
          ('Pakai 〜かのように untuk perumpamaan ("seakan-akan / seolah-olah") walau bukan kenyataan.',
           'Use 〜かのように for a simile meaning "as if / as though", though not literally true.'),
          ('Pakai かのように sesudah bentuk biasa untuk arti "seakan-akan / seolah-olah …"',
           'Use かのように after a plain form to mean "as if / as though …"'),
          ('Seakan-akan', 'As if / as though'),
          ['ooigawa', 'shiraito', 'seiryuu', 'kasen', 'sumikiru', 'kiyoi'], [
              ('{shiraito}の{water}は{snow}であるかのように{white-a}です', 'Air Shiraito berwarna putih seakan salju.', 'The water at Shiraito is white as if snow.'),
              ('{ooigawa}の{seiryuu}は{picture-n}であるかのように{pretty}です', 'Aliran jernih Sungai Oi indah seakan lukisan.', 'The clear Oi stream is pretty as a painting.'),
              ('{taki}は{hikari}が{降る:ふる}かのように{見えます:みえます}', 'Air terjun itu tampak seakan cahaya turun.', 'The waterfall looks as if light is falling.'),
              ('{kasen}の{water}は{sky}をうつすかのように{blue-a}です', 'Air sungai itu biru seakan memantulkan langit.', 'The river water is blue as if reflecting sky.'),
              ('{kiyoi}{water}はこおりであるかのようにつめたいです', 'Air yang jernih itu dingin seakan-akan es.', 'The pure water feels as cold as ice.'),
          ])
    s.pat('ka-to-omou-to', 'Vたかとおもうと',
          ('Pakai Vたかとおもうと untuk perubahan mendadak yang langsung terjadi tepat sesudah kejadian.',
           'Use Vたかとおもうと when a sudden change happens the instant an event occurs.'),
          ('Pakai かとおもうと sesudah Vた untuk arti "baru saja …, langsung …"',
           'Use かとおもうと after V-た to mean "no sooner had … than …"'),
          ('Baru saja, langsung', 'No sooner had'),
          ['kobune', 'sawa', 'shizuku', 'asase', 'jouryuu', 'karyuu', 'tsuribashi'], [
              ('{rain}が{降った:ふった}かとおもうと、すぐにはれました', 'Baru saja hujan turun, langsung cerah lagi.', 'No sooner had it rained than it cleared up.'),
              ('{kumo}が{出た:でた}かとおもうと、{sawa}に{rain}がふりました', 'Baru saja awan muncul, hujan turun di sungai lembah.', 'No sooner did clouds form than rain hit the stream.'),
              ('{wind}がふいたかとおもうと、{tsuribashi}がゆれました', 'Baru saja angin bertiup, jembatan gantung goyang.', 'No sooner did wind blow than the bridge swayed.'),
              ('{shizuku}がおちたかとおもうと、{asase}がひかりました', 'Baru saja tetesan jatuh, bagian dangkal berkilau.', 'No sooner did a drop fall than the shallows shone.'),
              ('{kobune}がみえたかとおもうと、すぐにすぎました', 'Baru saja perahu kecil tampak, langsung lewat.', 'No sooner did the boat appear than it passed.'),
          ])
    s.pat('ya-ina-ya', 'V(kamus)やいなや',
          ('Pakai V(kamus)やいなや untuk peristiwa yang terjadi seketika begitu V berlangsung.',
           'Use dictionary-form V + やいなや for something that happens the very moment V occurs.'),
          ('Pakai やいなや sesudah V(kamus) untuk arti "begitu …, seketika itu juga …"',
           'Use やいなや after a dictionary verb to mean "the moment …"'),
          ('Begitu langsung', 'The moment'),
          ['keikoku', 'suigen', 'yukidoke', 'shibuki', 'kawazoi', 'toumei'], [
              ('{keikoku}に{arrive-v}やいなや、{shibuki}がみえました', 'Begitu tiba di lembah, percikan air terlihat.', 'The moment I reached the gorge, spray showed.'),
              ('{taki}に{arrive-v}やいなや、{rain}が{降りだしました:ふりだしました}', 'Begitu tiba di air terjun, hujan langsung mulai turun.', 'The moment I reached the falls, it started raining.'),
              ('{spring}が{come-v}やいなや、{yukidoke}が{始まりました:はじまりました}', 'Begitu musim semi tiba, salju mulai mencair.', 'The moment spring came, snowmelt began.'),
              ('{kawazoi}に{leave-v}やいなや、{cool}{wind}がふきました', 'Begitu keluar ke tepi sungai, angin sejuk bertiup.', 'The moment I stepped riverside, cool wind blew.'),
              ('{bridge-n}を{cross-v}やいなや、{seiryuu}がみえました', 'Begitu melintasi jembatan, aliran jernih tampak.', 'The moment I crossed the bridge, I saw the stream.'),
          ])
    return s.build()


def s4(kanji):
    s = _src(4, ('Kastil Sunpu & Sejarah Tokugawa', 'Sunpu Castle & Tokugawa Heritage'), [
        W('sunpu', 'すんぷ', 'Sunpu', 'Sunpu'),
        W('tokugawa', 'とくがわ', 'Tokugawa', 'Tokugawa', '徳川'),
        W('goten', 'ごてん', 'balai istana', 'palace hall', '御殿'),
        W('hanshu', 'はんしゅ', 'penguasa klan', 'domain lord', '藩主'),
        W('hori', 'ほり', 'parit kastil', 'moat', '堀'),
        W('kawara-tile', 'かわら', 'genteng', 'roof tile', '瓦'),
        W('ishigaki', 'いしがき', 'dinding batu kastil', 'stone wall', '石垣'),
        W('hashira', 'はしら', 'tiang, pilar', 'pillar, post', '柱'),
        W('noki', 'のき', 'emperan atap', 'eaves', '軒'),
        W('tobira', 'とびら', 'daun pintu, gerbang', 'door, gate', '扉'),
        W('joukamachi', 'じょうかまち', 'kota kastil', 'castle town', '城下町'),
        W('jouseki', 'じょうせき', 'reruntuhan kastil', 'castle ruins', '城跡'),
        W('joumon', 'じょうもん', 'gerbang kastil', 'castle gate', '城門'),
        W('fukugen', 'ふくげん', 'rekonstruksi', 'restoration', '復元'),
        W('shiseki', 'しせき', 'situs bersejarah', 'historic site', '史跡'),
        W('shukuba', 'しゅくば', 'kota persinggahan', 'post town', '宿場'),
        W('kaidou', 'かいどう', 'jalan raya kuno', 'historic highway', '街道'),
        W('touji', 'とうじ', 'pada masa itu', 'at that time', '当時'),
        W('sotobori', 'そとぼり', 'parit luar', 'outer moat', '外堀'),
        W('shirakabe', 'しらかべ', 'dinding putih', 'white wall', '白壁'),
    ], kanji)
    s.pat('wo-agete', 'Nをあげて',
          ('Pakai Nをあげて saat seluruh anggota kota, wilayah, atau negara bersatu melakukan sesuatu.',
           'Use Nをあげて when an entire town, region, or nation unites to do something.'),
          ('Pakai をあげて sesudah kata benda kelompok untuk arti "seluruh … bersama-sama"',
           'Use をあげて after a group noun to mean "the whole … together"'),
          ('Seluruhnya bersatu', 'All together'),
          ['sunpu', 'tokugawa', 'goten', 'hanshu', 'hori', 'kawara-tile', 'ishigaki'], [
              ('{town}をあげて{matsuri}をひらきます', 'Seluruh kota bersama-sama menggelar festival.', 'The entire town holds the festival together.'),
              ('{shizuoka}は{town}をあげて{shiro}をまもります', 'Shizuoka menjaga kastil bersama seluruh kota.', 'The whole town in Shizuoka guards the castle.'),
              ('{chiiki}をあげて{hori}と{ishigaki}をまもります', 'Seluruh wilayah menjaga parit dan dinding batu.', 'The whole region guards the moat and stone wall.'),
              ('{town}をあげて{kankoukyaku}をむかえます', 'Seluruh kota bersama-sama menyambut wisatawan.', 'The entire town welcomes visiting tourists.'),
              ('{chiiki}をあげて{goten}の{matsuri}をじゅんびします', 'Seluruh wilayah menyiapkan festival balai istana.', 'The whole region prepares the palace festival.'),
          ])
    s.pat('moto-de', 'Nのもとで',
          ('Pakai Nのもとで untuk kegiatan atau keadaan yang berlangsung di bawah bimbingan atau pengaruh N.',
           'Use Nのもとで for something happening under the guidance, rule, or influence of N.'),
          ('Pakai のもとで sesudah kata benda untuk arti "di bawah bimbingan / kekuasaan …"',
           'Use のもとで after a noun to mean "under the guidance / rule of …"'),
          ('Di bawah naungan', 'Under the rule of'),
          ['hashira', 'noki', 'tobira', 'joukamachi', 'jouseki', 'joumon'], [
              ('{hanshu}のもとで{joukamachi}がひろがりました', 'Di bawah penguasa klan, kota kastil meluas.', 'Under the domain lord, the castle town grew.'),
              ('{tokugawa}のもとで{heiwa}な{jidai}がつづきました', 'Di bawah Tokugawa, zaman damai pun berlanjut.', 'Under Tokugawa, a peaceful era continued.'),
              ('{teacher}のもとで{jouseki}の{rekishi}をまなびます', 'Di bawah guru, saya belajar sejarah bekas kastil.', 'Under the teacher, I study castle ruins history.'),
              ('{tokugawa}のもとで{sunpu}は{lively}に{naru-mashita}', 'Di bawah Tokugawa, Sunpu pun menjadi ramai.', 'Under Tokugawa, Sunpu became very lively.'),
              ('{hanshu}のもとで{town}の{work-n}がすすみました', 'Di bawah penguasa klan, pekerjaan kota maju.', 'Under the domain lord, town work moved ahead.'),
          ])
    s.pat('to-shite-no', 'NとしてのN',
          ('Pakai NとしてのN untuk menerangkan peran, status, atau kedudukan suatu kata benda.',
           'Use NとしてのN to describe a noun in its role, status, or capacity as N.'),
          ('Pakai としての di antara dua kata benda untuk arti "… sebagai …"',
           'Use としての between two nouns to mean "… in the role of …"'),
          ('Dalam peran sebagai', 'In the role of'),
          ['fukugen', 'shiseki', 'shukuba', 'kaidou', 'touji', 'sotobori', 'shirakabe'], [
              ('{sunpu}は{shiseki}としての{kachi}があります', 'Sunpu memiliki nilai sebagai situs bersejarah.', 'Sunpu holds real value as a historic site.'),
              ('{sunpu}は{shukuba}としての{rekishi}があります', 'Sunpu punya sejarah sebagai kota persinggahan.', 'Sunpu has a rich history as a post town.'),
              ('{kaidou}は{old}{road}としての{kachi}があります', 'Jalan raya kuno bernilai sebagai jalur lama.', 'The highway holds value as an old road.'),
              ('{jouseki}は{park}としての{ninki}があります', 'Bekas kastil itu populer sebagai sebuah taman.', 'The castle ruins are popular as a park.'),
              ('{shizuoka}は{joukamachi}としての{rekishi}があります', 'Shizuoka punya sejarah sebagai kota kastil.', 'Shizuoka has a long history as a castle town.'),
          ])
    return s.build()


def s5(kanji):
    s = _src(5, ('Pelabuhan Shimizu & Kuliner Laut', 'Shimizu Port & Seafood'), [
        W('shimizu', 'しみず', 'Shimizu', 'Shimizu', '清水'),
        W('sengyo', 'せんぎょ', 'ikan segar', 'fresh fish', '鮮魚'),
        W('mizuage', 'みずあげ', 'pendaratan hasil laut', 'landing of catch', '水揚げ'),
        W('oroshiuri', 'おろしうり', 'penjualan grosir', 'wholesale', '卸売'),
        W('shun', 'しゅん', 'musim terbaik (bahan)', 'peak season', '旬'),
        W('maguro', 'まぐろ', 'ikan tuna', 'tuna'),
        W('shio', 'しお', 'garam', 'salt', '塩'),
        W('agemono', 'あげもの', 'gorengan', 'deep-fried food', '揚げ物'),
        W('katsuo', 'かつお', 'ikan cakalang', 'bonito, skipjack'),
        W('sakuraebi', 'さくらえび', 'udang sakura', 'sakura shrimp'),
        W('shirasu', 'しらす', 'ikan teri putih', 'whitebait'),
        W('kaisen', 'かいせん', 'hasil laut', 'seafood', '海鮮'),
        W('gyokou', 'ぎょこう', 'pelabuhan ikan', 'fishing port', '漁港'),
        W('kanzume', 'かんづめ', 'makanan kaleng', 'canned food', '缶詰'),
        W('nimono', 'にもの', 'masakan rebusan', 'simmered dish', '煮物'),
        W('himono', 'ひもの', 'ikan kering', 'dried fish', '干物'),
        W('sashimi', 'さしみ', 'sashimi', 'sashimi', '刺身'),
        W('shioyaki', 'しおやき', 'panggang garam', 'salt-grilled', '塩焼き'),
        W('sendo', 'せんど', 'kesegaran (bahan)', 'freshness', '鮮度'),
    ], kanji)
    s.pat('wo-nuki-ni-shite', 'Nをぬきにして',
          ('Pakai Nをぬきにして(は) untuk menyatakan sesuatu tidak mungkin berjalan tanpa N.',
           'Use Nをぬきにして(は) to say something cannot exist or be discussed without N.'),
          ('Pakai をぬきにして sesudah kata benda untuk arti "tanpa menyertakan …"',
           'Use をぬきにして after a noun to mean "leaving out / without …"'),
          ('Tanpa menyertakan', 'Leaving out / without'),
          ['shimizu', 'sengyo', 'mizuage', 'oroshiuri', 'shun', 'maguro'], [
              ('{maguro}をぬきにしては{shimizu}はかたれません', 'Tanpa ikan tuna, Shimizu tak bisa diceritakan.', 'Without tuna, you cannot talk about Shimizu.'),
              ('{sengyo}をぬきにしては{ichiba}はかたれません', 'Tanpa ikan segar, pasar tak bisa diceritakan.', 'Without fresh fish, we cannot discuss the market.'),
              ('{shun}の{fish}をぬきにしては{cooking}は{作れません:つくれません}', 'Tanpa ikan musiman, masakan tak bisa dibuat.', 'Without seasonal fish, dishes cannot be made.'),
              ('{minato}をぬきにしては{shimizu}はかたれません', 'Tanpa pelabuhan, Shimizu tak bisa diceritakan.', 'Without the port, we cannot talk of Shimizu.'),
              ('{sengyo}をぬきにしては{suruga}の{food}はかたれません', 'Tanpa ikan segar, kuliner Suruga tak terbahas.', 'Without fresh fish, Suruga food is untold.'),
          ])
    s.pat('to-iwazu', 'Nといわず',
          ('Pakai AといわずBといわず secara berpasangan untuk arti "tidak pandang A maupun B".',
           'Use paired AといわずBといわず to mean "whether A or B, regardless of either".'),
          ('Pakai といわず secara berpasangan untuk arti "tak kenal … maupun …"',
           'Use といわず in pairs to mean "whether … or …"'),
          ('Tak kenal batas', 'Whether … or …'),
          ['shio', 'agemono', 'katsuo', 'sakuraebi', 'shirasu', 'kaisen', 'gyokou'], [
              ('{morning-t}といわず{night}といわず{gyokou}は{動きます:うごきます}', 'Tak kenal pagi atau malam, pelabuhan bergerak.', 'Morning or night, the fishing port stays active.'),
              ('{noon}といわず{night}といわず{boat}が{minato}に{着きます:つきます}', 'Tak kenal siang atau malam, kapal tiba di pelabuhan.', 'Noon or night, boats arrive at the harbor.'),
              ('{summer}といわず{winter}といわず{kaisen}が{ninki}です', 'Musim panas maupun musim dingin, hasil laut tetap laris.', 'Summer or winter, seafood remains popular.'),
              ('{spring}といわず{autumn}といわず{ichiba}は{lively}です', 'Tak kenal semi atau gugur, pasar tetap ramai.', 'Spring or autumn, the market stays lively.'),
              ('{morning-t}といわず{noon}といわず{katsuo}がうれます', 'Tak kenal pagi atau siang, ikan cakalang laris.', 'Morning or noon, bonito sells right away.'),
          ])
    s.pat('nara-tomokaku', 'Nならともかく',
          ('Pakai Nならともかく untuk mengesampingkan N dan menekankan hal lain yang lebih penting.',
           'Use Nならともかく to set N aside and emphasize a different, stricter case.'),
          ('Pakai ならともかく sesudah kata benda untuk arti "kalau … sih lain soal, tapi …"',
           'Use ならともかく after a noun to mean "setting … aside, …"'),
          ('Kalau … lain soal', 'Setting … aside'),
          ['kanzume', 'nimono', 'himono', 'sashimi', 'shioyaki', 'sendo'], [
              ('{kanzume}ならともかく、{sashimi}は{today}{食べます:たべます}', 'Makanan kaleng lain soal, sashimi dimakan hari ini.', 'Canned food aside, I eat sashimi today.'),
              ('{himono}ならともかく、{sengyo}は{sendo}が{taisetsu}です', 'Ikan kering lain soal, kesegaran ikan penting.', 'Dried fish aside, fish freshness is essential.'),
              ('{nimono}ならともかく、{shioyaki}はすぐできます', 'Rebusan lain soal, panggang garam cepat jadi.', 'Simmered food aside, salt-grilled cooks fast.'),
              ('{reitou}ならともかく、{sashimi}はすぐたべます', 'Makanan beku lain soal, sashimi segera dimakan.', 'Frozen food aside, sashimi is eaten at once.'),
              ('{himono}ならともかく、{sashimi}は{nagai-aida}おけません', 'Ikan kering lain soal, sashimi tak tahan lama.', 'Dried fish aside, sashimi cannot be kept long.'),
          ])
    return s.build()


def s6(kanji):
    s = _src(6, ('Pertanian, Beras & Panen', 'Farming, Rice & Harvest'), [
        W('nouka', 'のうか', 'petani, keluarga tani', 'farming family', '農家'),
        W('hatake', 'はたけ', 'ladang, kebun', 'field, farm', '畑'),
        W('ine', 'いね', 'tanaman padi', 'rice plant', '稲'),
        W('shuukaku', 'しゅうかく', 'panen', 'harvest', '収穫'),
        W('nouson', 'のうそん', 'desa pertanian', 'farming village', '農村'),
        W('nousanbutsu', 'のうさんぶつ', 'hasil pertanian', 'farm produce', '農産物'),
        W('mugi', 'むぎ', 'gandum, jelai', 'wheat, barley', '麦'),
        W('mame', 'まめ', 'kacang-kacangan', 'beans, peas', '豆'),
        W('kokumotsu', 'こくもつ', 'biji-bijian, serealia', 'grain, cereal', '穀物'),
        W('komugi', 'こむぎ', 'gandum', 'wheat', '小麦'),
        W('daizu', 'だいず', 'kacang kedelai', 'soybean', '大豆'),
        W('taue', 'たうえ', 'penanaman padi', 'rice planting', '田植え'),
        W('tagayasu', 'たがやす', 'membajak, menggarap', 'to plow, cultivate', '耕す'),
        W('minoru', 'みのる', 'berbuah, masak (padi)', 'to ripen, bear fruit', '実る'),
        W('sakumotsu', 'さくもつ', 'tanaman pangan', 'crops', '作物'),
        W('suiden', 'すいでん', 'sawah berair', 'paddy field', '水田'),
        W('inekari', 'いねかり', 'panen padi', 'rice reaping', '稲刈り'),
        W('edamame', 'えだまめ', 'edamame', 'edamame', '枝豆'),
        W('tanemaki', 'たねまき', 'penaburan benih', 'sowing seeds', '種まき'),
    ], kanji)
    s.pat('ni-todomarazu', 'Nにとどまらず',
          ('Pakai Nにとどまらず untuk menyatakan cakupan yang meluas dan tidak berhenti di N saja.',
           'Use Nにとどまらず to say something goes beyond and is not limited to N.'),
          ('Pakai にとどまらず sesudah kata benda untuk arti "tidak terbatas pada … saja"',
           'Use にとどまらず after a noun to mean "not limited to …"'),
          ('Tidak terbatas pada', 'Not limited to'),
          ['nouka', 'hatake', 'ine', 'shuukaku', 'nouson', 'nousanbutsu'], [
              ('{shizuoka}は{tea}にとどまらず{rice}もつくります', 'Shizuoka tak hanya menanam teh, juga beras.', 'Shizuoka grows rice, not just tea alone.'),
              ('{shizuoka}は{japan}にとどまらず{world-n}で{famous}です', 'Shizuoka tak hanya dikenal di Jepang, juga dunia.', 'Shizuoka is known worldwide, not just in Japan.'),
              ('{this-n}{rice}は{town}にとどまらず{tokyo}にもとどきます', 'Beras ini tak hanya ke kota kecil ini, juga sampai ke Tokyo.', 'This rice reaches Tokyo, not just the local town.'),
              ('{nouka}は{ine}にとどまらず{vegetable}もそだてます', 'Petani tak hanya menanam padi, juga sayuran.', 'Farmers raise vegetables, not just rice plants.'),
              ('{nouson}は{hatake}にとどまらず{tanbo}も{wide-a}です', 'Desa tani tak hanya ladangnya, sawahnya pun luas.', 'The village has wide paddies, not just fields.'),
          ])
    s.pat('koto-mo-atte', '〜こともあって',
          ('Pakai 〜こともあって untuk menyebut satu alasan di antara beberapa penyebab lainnya.',
           'Use 〜こともあって to give one contributing reason among others.'),
          ('Pakai こともあって sesudah bentuk biasa untuk arti "antara lain karena …"',
           'Use こともあって after a plain clause to mean "partly because …"'),
          ('Antara lain karena', 'Partly because'),
          ['mugi', 'mame', 'kokumotsu', 'komugi', 'daizu', 'taue'], [
              ('{tenki}が{good}こともあって、{mugi}がそだちます', 'Antara lain karena cuaca baik, gandum tumbuh.', 'Partly due to good weather, the wheat grows.'),
              ('{this-year}は{warm}こともあって、{taue}が{早い:はやい}です', 'Karena tahun ini hangat, tanam padi lebih awal.', 'Partly as this year is warm, planting is early.'),
              ('{soil-n}が{good}こともあって、{mame}が{delicious}です', 'Antara lain karena tanah baik, kacangnya enak.', 'Partly due to good soil, the beans taste great.'),
              ('{water}が{good}こともあって、{daizu}がそだちます', 'Antara lain karena air baik, kedelai tumbuh.', 'Partly due to good water, the soybeans grow.'),
              ('{shizuoka}は{warm}こともあって、{kokumotsu}が{yutaka}です', 'Karena Shizuoka hangat, biji-bijian melimpah.', 'Partly as Shizuoka is warm, grain is abundant.'),
          ])
    s.pat('ba-koso', 'V(ば)こそ',
          ('Pakai V(ば)こそ untuk menekankan bahwa justru karena melakukan V, hasilnya terwujud.',
           'Use V(ば)こそ to emphasize that precisely because of V, the outcome happens.'),
          ('Pakai ばこそ pada kata kerja untuk arti "justru karena … itulah"',
           'Use ばこそ with a verb to mean "precisely because …"'),
          ('Justru karena', 'Precisely because'),
          ['tagayasu', 'minoru', 'sakumotsu', 'suiden', 'inekari', 'edamame', 'tanemaki'], [
              ('{suiden}をまもればこそ、{ine}がみのります', 'Justru karena menjaga sawah, padi bisa masak.', 'Precisely by guarding paddies, rice ripens.'),
              ('{every-day}はたらけばこそ、{shuukaku}が{ureshii}です', 'Justru karena kerja tiap hari, panen menyenangkan.', 'Precisely by working daily, harvest brings joy.'),
              ('{teinei}にそだてればこそ、{edamame}は{delicious}です', 'Justru karena dirawat teliti, edamame jadi enak.', 'Precisely by careful care, edamame tastes great.'),
              ('{soil-n}をたがやせばこそ、{sakumotsu}がそだちます', 'Justru karena membajak tanah, tanaman tumbuh.', 'Precisely by plowing soil, the crops grow well.'),
              ('{tanemaki}をすればこそ、{autumn}に{shuukaku}できます', 'Justru karena menabur benih, gugur bisa panen.', 'Precisely by sowing seeds, we harvest in fall.'),
          ])
    return s.build()


def s7(kanji):
    s = _src(7, ('Kebun Buah, Mikan & Flora', 'Orchards, Mikan & Flora'), [
        W('mikan', 'みかん', 'jeruk mikan', 'mandarin orange'),
        W('kajuen', 'かじゅえん', 'kebun buah', 'orchard', '果樹園'),
        W('miki', 'みき', 'batang pohon', 'tree trunk', '幹'),
        W('juhi', 'じゅひ', 'kulit pohon', 'tree bark', '樹皮'),
        W('saku', 'さく', 'mekar (bunga)', 'to bloom', '咲く'),
        W('mankai', 'まんかい', 'mekar penuh', 'full bloom', '満開'),
        W('kareru', 'かれる', 'layu, mengering', 'to wither, die', '枯れる'),
        W('shigeru', 'しげる', 'tumbuh rimbun', 'to grow thick', '茂る'),
        W('nae', 'なえ', 'bibit tanaman', 'seedling', '苗'),
        W('sanmi', 'さんみ', 'rasa asam', 'acidity, sourness', '酸味'),
        W('amasuppai', 'あまずっぱい', 'asam manis', 'sweet and sour', '甘酸っぱい'),
        W('tsubomi', 'つぼみ', 'kuncup bunga', 'flower bud'),
        W('hanabira', 'はなびら', 'kelopak bunga', 'flower petal', '花びら'),
        W('koeda', 'こえだ', 'ranting kecil', 'twig, small branch', '小枝'),
        W('kareha', 'かれは', 'daun kering', 'withered leaf', '枯れ葉'),
        W('ochiba', 'おちば', 'daun gugur', 'fallen leaf', '落ち葉'),
        W('kajuu', 'かじゅう', 'sari buah', 'fruit juice', '果汁'),
        W('kajitsu', 'かじつ', 'buah-buahan (pohon)', 'fruit, nut', '果実'),
        W('matsubara', 'まつばら', 'hutan pinus pesisir', 'pine grove', '松原'),
    ], kanji)
    s.pat('ni-mo-mashite', 'Nにもまして',
          ('Pakai Nにもまして untuk menyatakan tingkat yang bahkan lebih besar dibanding N.',
           'Use Nにもまして to say something is even more so than N.'),
          ('Pakai にもまして sesudah kata benda untuk arti "bahkan lebih dari …"',
           'Use にもまして after a noun to mean "even more than …"'),
          ('Bahkan lebih dari', 'Even more than'),
          ['mikan', 'kajuen', 'miki', 'juhi', 'saku', 'mankai'], [
              ('{this-year}の{mikan}は{last-year}にもまして{sweet}です', 'Mikan tahun ini lebih manis dari tahun lalu.', 'This year, mikan are sweeter than last year.'),
              ('{today}の{kajuen}は{always}にもまして{lively}です', 'Kebun buah hari ini lebih ramai dari biasanya.', 'Today the orchard is livelier than usual.'),
              ('{this-year}の{flower}は{last-year}にもまして{pretty}です', 'Bunga tahun ini lebih indah dari tahun lalu.', 'This year, flowers are prettier than last year.'),
              ('{mankai}の{kajuen}は{always}にもまして{bright-a}です', 'Kebun buah mekar penuh lebih cerah dari biasanya.', 'In full bloom, the orchard is brighter than usual.'),
              ('{mikan}は{last-year}にもまして{ninki}があります', 'Jeruk mikan lebih populer daripada tahun lalu.', 'The mikan are more popular than last year.'),
          ])
    s.pat('to-douji-ni', '〜とどうじに',
          ('Pakai 〜とどうじに saat dua peristiwa terjadi bersamaan atau dua sifat ada sekaligus.',
           'Use 〜とどうじに when two events occur at once or two qualities coexist.'),
          ('Pakai とどうじに sesudah kata benda/V(kamus) untuk arti "bersamaan dengan / sekaligus"',
           'Use とどうじに after a noun or plain form to mean "at the same time as"'),
          ('Bersamaan dengan', 'At the same time as'),
          ['kareru', 'shigeru', 'nae', 'sanmi', 'amasuppai', 'tsubomi', 'hanabira'], [
              ('{spring}が{come-v}とどうじに、{tsubomi}がひらきます', 'Bersamaan semi tiba, kuncup bunga pun terbuka.', 'As spring arrives, the flower buds open up.'),
              ('{wind}がふくとどうじに、{hanabira}がおちます', 'Begitu angin bertiup, kelopak bunga berjatuhan.', 'As the wind blows, the flower petals fall.'),
              ('{mikan}は{sweet}とどうじに{sanmi}もあります', 'Jeruk mikan manis sekaligus punya rasa asam.', 'The mikan is sweet and has sourness as well.'),
              ('{summer}になるとどうじに、{leaf}がしげります', 'Bersamaan masuk musim panas, daun rimbun.', 'As summer begins, the leaves grow thick.'),
              ('{winter}になるとどうじに、{leaf}がかれます', 'Bersamaan masuk musim dingin, daun pun layu.', 'As winter begins, the leaves start to wither.'),
          ])
    s.pat('tsutsu', 'V(ます)つつ',
          ('Pakai V(ます)つつ saat subjek yang sama melakukan dua tindakan sekaligus (gaya resmi).',
           'Use V(ます) stem + つつ when the same subject does two actions at once (formal).'),
          ('Pakai つつ sesudah akar V(ます) untuk arti "sambil …"',
           'Use つつ after a V-ます stem to mean "while doing …"'),
          ('Sambil melakukan', 'While doing'),
          ['koeda', 'kareha', 'ochiba', 'kajuu', 'kajitsu', 'matsubara'], [
              ('{matsubara}を{歩き:あるき}つつ、{sea}を{watch-masu}', 'Sambil berjalan di hutan pinus, saya lihat laut.', 'While walking the pine grove, I watch the sea.'),
              ('{ochiba}をみつつ、{park}を{歩きます:あるきます}', 'Sambil lihat daun gugur, saya jalan di taman.', 'While viewing fallen leaves, I walk the park.'),
              ('{kajuu}をのみつつ、{friend}と{話します:はなします}', 'Sambil minum sari buah, saya bicara dengan teman.', 'While drinking juice, I chat with my friend.'),
              ('{mt-fuji}をみつつ、{matsubara}をあるきます', 'Sambil melihat Fuji, saya jalan di hutan pinus.', 'While viewing Mt. Fuji, I walk the pine grove.'),
              ('{kajitsu}をそだてつつ、{kajuen}をまもります', 'Sambil menanam buah, saya menjaga kebun buah.', 'While growing fruit, I care for the orchard.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Semenanjung Izu & Tebing Karang', 'Izu Peninsula & Sea Cliffs'), [
        W('izu', 'いず', 'Izu', 'Izu'),
        W('misaki', 'みさき', 'tanjung', 'cape, promontory', '岬'),
        W('gake', 'がけ', 'tebing curam', 'cliff', '崖'),
        W('doukutsu', 'どうくつ', 'gua, rongga batu', 'cave, cavern', '洞窟'),
        W('hantou', 'はんとう', 'semenanjung', 'peninsula', '半島'),
        W('iwaba', 'いわば', 'area berbatu', 'rocky area', '岩場'),
        W('rikuchi', 'りくち', 'daratan', 'land, dry land', '陸地'),
        W('katasumi', 'かたすみ', 'sudut, pojok', 'corner, nook', '片隅'),
        W('irie', 'いりえ', 'teluk kecil', 'inlet, cove', '入り江'),
        W('kaigansen', 'かいがんせん', 'garis pantai', 'coastline', '海岸線'),
        W('dangai', 'だんがい', 'tebing terjal', 'precipice, sheer cliff', '断崖'),
        W('jouriku', 'じょうりく', 'pendaratan ke darat', 'landing, disembarkation', '上陸'),
        W('tairiku', 'たいりく', 'benua', 'continent', '大陸'),
        W('aranami', 'あらなみ', 'ombak besar', 'rough waves', '荒波'),
        W('umibe', 'うみべ', 'tepi laut', 'seaside, shore', '海辺'),
        W('ganseki', 'がんせき', 'bebatuan', 'rock, boulder', '岩石'),
        W('kaikyou', 'かいきょう', 'selat', 'strait, channel', '海峡'),
        W('miho', 'みほ', 'Miho', 'Miho', '三保'),
        W('ritou', 'りとう', 'pulau terpencil', 'remote island', '離島'),
    ], kanji)
    s.pat('wo-koete', 'Nをこえて',
          ('Pakai Nをこえて untuk melintasi tempat atau melampaui batas negara, zaman, dan angka.',
           'Use Nをこえて for crossing a place or going beyond borders, eras, or limits.'),
          ('Pakai をこえて sesudah kata benda untuk arti "melewati / melampaui …"',
           'Use をこえて after a noun to mean "across / beyond …"'),
          ('Melewati / melampaui', 'Across / beyond'),
          ['izu', 'misaki', 'gake', 'doukutsu', 'hantou', 'iwaba'], [
              ('{misaki}をこえて{boat}がすすみます', 'Perahu itu melaju melewati tanjung itu.', 'The boat moves ahead beyond the cape.'),
              ('{iwa}と{gake}をこえて{doukutsu}に{着きました:つきました}', 'Melewati batu dan tebing, saya tiba di gua.', 'Crossing rocks and cliffs, I reached the cave.'),
              ('{country}をこえて{izu}へ{kankoukyaku}が{come-masu}', 'Melampaui batas negara, turis datang ke Izu.', 'Beyond borders, tourists come visit Izu.'),
              ('{jidai}をこえて{hantou}の{scenery}がのこります', 'Melampaui zaman, pemandangan semenanjung bertahan.', 'Across the eras, the peninsula view remains.'),
              ('{iwaba}をこえて{misaki}のさきへあるきます', 'Melewati area berbatu, saya ke ujung tanjung.', 'Past the rocky area, I walk to the tip of the cape.'),
          ])
    s.pat('ni-tsuke', '〜につけ〜につけ',
          ('Pakai 〜につけ〜につけ secara berpasangan untuk menyatakan hal yang berlaku di kedua sisi.',
           'Use paired 〜につけ〜につけ to say something holds true in either contrasting case.'),
          ('Pakai につけ secara berpasangan untuk arti "baik saat … maupun …"',
           'Use につけ in pairs to mean "whether … or …"'),
          ('Baik saat … maupun …', 'Whether … or …'),
          ['rikuchi', 'katasumi', 'irie', 'kaigansen', 'dangai', 'jouriku'], [
              ('{ureshii}につけ{kanashii}につけ、{sea}を{watch-masu}', 'Saat senang maupun sedih, saya memandang laut.', 'Whether happy or sad, I gaze out at the sea.'),
              ('{good}につけ{bad}につけ、{family}に{話します:はなします}', 'Baik maupun buruk, saya bercerita kepada keluarga.', 'Whether good or bad, I talk with my family.'),
              ('{rain}につけ{wind}につけ、{kaigansen}は{変わります:かわります}', 'Saat hujan maupun berangin, garis pantai berubah.', 'In rain or wind, the coastline keeps changing.'),
              ('{good}につけ{bad}につけ、{izu}をおもいだします', 'Baik maupun buruk, saya teringat kepada Izu.', 'Whether good or bad, I remember Izu.'),
              ('{rain}につけ{wind}につけ、{dangai}に{nami}があたります', 'Saat hujan maupun berangin, ombak menerpa tebing.', 'In rain or wind, waves hit the sheer cliff.'),
          ])
    s.pat('to-mo-naruto', 'Nともなると',
          ('Pakai Nともなると saat mencapai tahap, musim, atau skala N sehingga keadaannya istimewa.',
           'Use Nともなると when reaching a notable season, rank, or scale that brings a change.'),
          ('Pakai ともなると sesudah kata benda untuk arti "begitu masuk / kalau sudah …"',
           'Use ともなると after a noun to mean "once it reaches / when it comes to …"'),
          ('Begitu mencapai tahap', 'When it comes to'),
          ['tairiku', 'aranami', 'umibe', 'ganseki', 'kaikyou', 'miho', 'ritou'], [
              ('{winter}ともなると、{umibe}は{cold-weather}です', 'Begitu masuk musim dingin, tepi laut dingin.', 'Once winter arrives, the seaside gets cold.'),
              ('{winter}ともなると、{aranami}がつよくなります', 'Begitu musim dingin, ombak besar makin kuat.', 'Once winter arrives, rough waves grow strong.'),
              ('{summer}ともなると、{izu}の{umibe}は{lively}です', 'Begitu masuk musim panas, tepi laut Izu ramai.', 'Once summer arrives, the Izu shore is lively.'),
              ('{night}ともなると、{miho}の{umibe}は{quiet}です', 'Begitu malam tiba, tepi laut Miho jadi tenang.', 'Once night arrives, the Miho shore is quiet.'),
              ('{ritou}ともなると、{boat}の{kazu}が{few-a}です', 'Kalau sudah pulau terpencil, kapalnya sedikit.', 'When it comes to a remote island, boats are few.'),
          ])
    return s.build()
