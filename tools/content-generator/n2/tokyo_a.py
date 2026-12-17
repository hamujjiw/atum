"""Tokyo (N2) Paw sumber 1–8: alam ibu kota, Shibuya & Ginza, Asakusa, Akihabara, Marunouchi, karier, hukum, alam."""
from n4.common import N4_KNOWN, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 217


class _TokyoPaw(SrcPaw):
    """Kata lama (N5–N2 Yokohama) boleh ditulis di daftar kata langkah; yang dikenalkan hanya kata baru Tokyo."""

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        words = [w for w in words if w in self.keys or w not in N4_KNOWN]
        super().pat(key, title, reason, body, step_title, words, lines, writes)


def _src(number, title, words, kanji):
    return _TokyoPaw(number, title, words, kanji, first=FIRST)


def s1(kanji):
    s = _src(1, ('Tiba di Tokyo', 'Arriving in Tokyo'), [
        W('sakamichi', 'さかみち', 'jalan menanjak', 'sloped road', '坂道'),
        W('tani', 'たに', 'lembah', 'valley', '谷'),
        W('oka', 'おか', 'bukit kecil', 'hill', '丘'),
        W('sakurairo', 'さくらいろ', 'merah muda sakura', 'cherry blossom pink', '桜色'),
        W('matsubayashi', 'まつばやし', 'hutan pinus', 'pine grove', '松林'),
        W('ume', 'うめ', 'prem, bunga prem', 'plum, plum blossom', '梅'),
        W('yanagi', 'やなぎ', 'pohon dedalu', 'willow tree', '柳'),
        W('ueno', 'うえの', 'Ueno', 'Ueno', '上野'),
        W('asakusa', 'あさくさ', 'Asakusa', 'Asakusa', '浅草'),
        W('shuto', 'しゅと', 'ibu kota', 'capital city', '首都'),
        W('oodoori', 'おおどおり', 'jalan raya utama', 'main street', '大通り'),
        W('shuuhen', 'しゅうへん', 'wilayah sekitar', 'surroundings, vicinity', '周辺'),
        W('chikei', 'ちけい', 'bentuk permukaan tanah', 'terrain, topography', '地形'),
        W('ryokuchi', 'りょくち', 'ruang terbuka hijau', 'green space', '緑地'),
        W('namikimichi', 'なみきみち', 'jalan berpohon sejajar', 'tree-lined street', '並木道'),
        W('juutakugai', 'じゅうたくがい', 'kawasan permukiman', 'residential area', '住宅街'),
        W('meisho', 'めいしょ', 'tempat terkenal', 'famous spot, landmark', '名所'),
        W('ensen', 'えんせん', 'sepanjang jalur kereta', 'along the railway line', '沿線'),
    ], kanji)
    s.pat('wo-nozoite', 'Nをのぞいて',
          ('Pakai Nをのぞいて untuk mengecualikan N dari keseluruhan: "kecuali N".',
           'Use Nをのぞいて to exclude N from the rest: "except for N".'),
          ('Pakai をのぞいて sesudah kata benda untuk arti "kecuali …"',
           'Use をのぞいて after a noun to mean "except for …"'),
          ('Kecuali', 'Except for'),
          ['sakamichi', 'tani', 'oka', 'oodoori', 'shuuhen', 'chikei'], [
              ('{sakamichi}をのぞいて、この{town}の{road}は{wide-a}です', 'Kecuali jalan menanjaknya, jalan di kota ini lebar.', 'Except for the sloped road, the roads in this town are wide.'),
              ('{oka}をのぞいて、この{park}は{quiet}です', 'Kecuali bukit kecilnya, taman ini tenang.', 'Except for the small hill, this park is quiet.'),
              ('{oodoori}をのぞいて、この{town}の{road}は{narrow-a}です', 'Kecuali jalan raya utamanya, jalan di kota ini sempit.', 'Except for the main street, the roads in this town are narrow.'),
              ('{sakamichi}をのぞいて、{oka}の{shuuhen}の{road}は{quiet}で{good}です', 'Kecuali jalan menanjaknya, jalan di sekitar bukit tenang dan bagus.', 'Except for the sloped road, the roads around the hill are quiet and nice.'),
              ('{tani}の{onsen}をのぞいて、この{town}は{today}{quiet}です', 'Kecuali onsen di lembah, kota ini hari ini tenang.', 'Except for the valley hot spring, this town is quiet today.'),
          ])
    s.pat('wa-betsu-toshite', 'Nはべつとして',
          ('Pakai Nはべつとして untuk mengesampingkan N sementara agar fokus pada poin utama.',
           'Use Nはべつとして to set N aside for a moment and focus on the main point.'),
          ('Pakai はべつとして sesudah kata benda untuk arti "terlepas dari …"',
           'Use はべつとして after a noun to mean "setting … aside"'),
          ('Terlepas dari', 'Setting aside'),
          ['sakurairo', 'matsubayashi', 'ume', 'ryokuchi', 'namikimichi', 'juutakugai'], [
              ('{price-n}はべつとして、{sakurairo}の{clothes}が{like-na}です', 'Terlepas dari harganya, saya suka baju warna merah muda sakura.', 'Price aside, I like the cherry-pink clothes.'),
              ('{basho}はべつとして、{matsubayashi}の{park}はとても{quiet}です', 'Terlepas dari lokasinya, taman hutan pinus itu sangat tenang.', 'Location aside, the pine grove park is very quiet.'),
              ('{aji}はべつとして、{ume}の{color}はとても{pretty}です', 'Terlepas dari rasanya, warna buah prem sangat cantik.', 'Taste aside, the color of plums is very pretty.'),
              ('{ryoukin}はべつとして、{matsubayashi}のある{onsen}は{lovely}です', 'Terlepas dari tarifnya, onsen yang ada hutan pinusnya indah sekali.', 'Fee aside, the hot spring with a pine grove is lovely.'),
              ('{tenki}はべつとして、{sakurairo}の{ume}はほんとうに{pretty}です', 'Terlepas dari cuacanya, bunga prem merah muda sakura benar-benar cantik.', 'Weather aside, the cherry-pink plum blossoms are truly pretty.'),
          ])
    s.pat('wa-sateoki', 'Nはさておき',
          ('Pakai Nはさておき untuk menunda bahasan N dulu dan langsung ke hal yang lebih mendesak.',
           'Use Nはさておき to put N aside for now and move straight to a more pressing matter.'),
          ('Pakai はさておき sesudah kata benda untuk arti "mengesampingkan … dulu"',
           'Use はさておき after a noun to mean "putting … aside for now"'),
          ('Kesampingkan dulu', 'Putting aside'),
          ['yanagi', 'ueno', 'asakusa', 'shuto', 'meisho', 'ensen'], [
              ('{other}の{yotei}はさておき、{mazu}{asakusa}へ{go-masu}', 'Kesampingkan jadwal lain dulu, saya pergi ke Asakusa terlebih dahulu.', 'Other plans aside, I will head to Asakusa first.'),
              ('{lunch}はさておき、{ueno}の{bijutsukan}へ{go-masu}', 'Kesampingkan makan siang dulu, saya pergi ke museum seni Ueno.', 'Lunch aside, I am heading to the Ueno museum.'),
              ('{shopping}はさておき、{ueno}の{yanagi}を{watch-masu}', 'Kesampingkan belanja dulu, saya melihat pohon dedalu Ueno.', 'Shopping aside, I will look at the willows in Ueno.'),
              ('{work-n}の{story-n}はさておき、{tokyo}の{park}を{walk-masu}', 'Kesampingkan soal kerja dulu, saya berjalan-jalan di taman Tokyo.', 'Work talk aside, I will walk in a Tokyo park.'),
              ('{rekishi}の{story-n}はさておき、{mazu}{asakusa}を{walk-masu}', 'Kesampingkan cerita sejarah dulu, saya berjalan-jalan di Asakusa terlebih dahulu.', 'History talk aside, I will walk around Asakusa first.'),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Pesona Shibuya & Ginza', 'Shibuya & Ginza Charm'), [
        W('sentan', 'せんたん', 'ujung terdepan', 'cutting edge', '先端'),
        W('miryoku', 'みりょく', 'daya tarik', 'charm, appeal', '魅力'),
        W('akogareru', 'あこがれる', 'mendambakan', 'to admire, long for', '憧れる'),
        W('odoroku', 'おどろく', 'terkejut', 'to be surprised', '驚く'),
        W('junsui', 'じゅんすい', 'murni', 'pure, genuine', '純粋'),
        W('shibuya', 'しぶや', 'Shibuya', 'Shibuya', '渋谷'),
        W('ginza', 'ぎんざ', 'Ginza', 'Ginza', '銀座'),
        W('ryuukou', 'りゅうこう', 'tren mode', 'trend, fashion', '流行'),
        W('saishin', 'さいしん', 'terbaru, mutakhir', 'latest', '最新'),
        W('shinise', 'しにせ', 'toko legendaris', 'long-established shop', '老舗'),
        W('kousou', 'こうそう', 'bertingkat tinggi', 'high-rise', '高層'),
        W('kousoubiru', 'こうそうビル', 'gedung pencakar langit', 'high-rise building', '高層ビル'),
        W('saisentan', 'さいせんたん', 'paling mutakhir', 'forefront, leading edge', '最先端'),
        W('hankagai', 'はんかがい', 'pusat keramaian kota', 'downtown shopping district', '繁華街'),
        W('fukusou', 'ふくそう', 'busana, cara berpakaian', 'attire, clothing', '服装'),
        W('hanayaka', 'はなやか', 'meriah, gemerlap', 'gorgeous, vibrant', '華やか'),
        W('koukyuu', 'こうきゅう', 'mewah, kelas atas', 'high-class, luxury', '高級'),
        W('senren', 'せんれん', 'terpoles, berkelas', 'refinement, sophistication', '洗練'),
        W('tenpo', 'てんぽ', 'gerai, toko', 'store, shop', '店舗'),
    ], kanji)
    s.pat('dake-no-koto-wa-aru', '〜だけのことはある',
          ('Pakai 〜だけのことはある untuk memuji bahwa hasilnya memang sepadan dengan reputasi atau usahanya.',
           'Use 〜だけのことはある to praise a result as truly worthy of its reputation or effort.'),
          ('Pakai だけのことはある sesudah kata benda atau kalimat untuk arti "pantas saja, sepadan"',
           'Use だけのことはある after a noun or clause to mean "worthy of …, no wonder"'),
          ('Sepadan reputasi', 'Worthy of its name'),
          ['sentan', 'miryoku', 'shibuya', 'ginza', 'kousou', 'saisentan'], [
              ('{tokyo}は{japan}の{shuto}だけのことはあります', 'Tokyo memang sepadan dengan namanya sebagai ibu kota Jepang.', "Tokyo truly lives up to being Japan's capital city."),
              ('{shibuya}は{saisentan}の{town}だけのことはあります', 'Shibuya memang sepadan sebagai kota paling mutakhir.', 'Shibuya truly lives up to being a cutting-edge town.'),
              ('{ginza}は{world-n}で{famous}なだけのことはあります', 'Distrik Ginza memang sepadan dengan ketenaran dunianya.', 'The Ginza district truly lives up to its world fame.'),
              ('この{shop}は{ninki}があるだけのことはあります', 'Toko ini memang sepadan dengan popularitasnya.', 'This shop truly lives up to its popularity.'),
              ('{ginza}の{saisentan}の{shop}は{expensive}だけのことはあります', 'Toko paling mutakhir di Ginza memang sepadan dengan harganya yang mahal.', 'The cutting-edge shop in Ginza truly lives up to its high price.'),
          ])
    s.pat('dake-mashi-da', '〜だけましだ',
          ('Pakai 〜だけましだ untuk merasa sedikit lega: "setidaknya masih mending begitu daripada lebih buruk".',
           'Use 〜だけましだ for mild relief: "at least it is better than something worse".'),
          ('Pakai だけましだ sesudah bentuk biasa untuk arti "setidaknya masih mending …"',
           'Use だけましだ after a plain clause to mean "at least better than nothing"'),
          ('Masih lebih mending', 'At least better'),
          ['akogareru', 'odoroku', 'ryuukou', 'hankagai', 'fukusou', 'hanayaka'], [
              ('{ryuukou}の{shop}は{expensive}けど、{station}に{near-a}だけましです', 'Toko tren itu mahal, tapi mending dekat stasiun.', 'The trendy shop is pricey, but at least near the station.'),
              ('{odoroku}ほど{busy}けど、{work-n}が{be-thing}だけましです', 'Sibuknya bikin terkejut, tapi mending masih ada kerja.', 'Shockingly busy, yet at least there is work to do.'),
              ('{akogareru}{ginza}の{room}は{narrow-a}けど、{quiet}なだけましです', 'Kamar impian di Ginza sempit, tapi mending tenang.', 'The longed-for Ginza room is small, yet at least quiet.'),
              ('{train}は{slow-a}けど、{shibuya}へ{go-v}だけましです', 'Keretanya lambat, tapi setidaknya masih ke Shibuya.', 'The train is slow, but at least it goes to Shibuya.'),
              ('{ryuukou}の{clothes}は{expensive}けど、{shop}でみられるだけましです', 'Baju tren itu mahal, tapi setidaknya masih bisa dilihat di toko.', 'Trendy clothes are costly, yet at least I can see them at the shop.'),
          ])
    s.pat('hodo-no-koto-dewa-nai', '〜ほどのことではない',
          ('Pakai 〜ほどのことではない untuk merendah atau menenangkan: "bukan hal besar sampai harus …".',
           'Use 〜ほどのことではない to downplay or reassure: "not a big enough deal to …".'),
          ('Pakai ほどのことではない sesudah kata kerja kamus untuk arti "tidak sampai perlu …"',
           'Use ほどのことではない after a dictionary verb to mean "not worth …"'),
          ('Bukan hal besar', 'Not a big deal'),
          ['junsui', 'saishin', 'shinise', 'kousoubiru', 'koukyuu', 'senren', 'tenpo'], [
              ('{junsui}な{question-n}なので、{worry-n}するほどのことではありません', 'Karena pertanyaan murni, bukan hal besar sampai harus khawatir.', 'Being a pure question, it is nothing to worry over.'),
              ('{kousoubiru}にあがるほどのことではありません', 'Itu bukan hal besar sampai harus naik ke gedung pencakar langit.', 'It is not worth going up the high-rise building for.'),
              ('{shinise}の{price-n}は{worry-n}するほどのことではありません', 'Harga di toko legendaris bukan hal yang perlu dicemaskan.', 'Prices at the historic shop are nothing to worry about.'),
              ('{saishin}の{ryuukou}の{clothes}は{buy-v}ほどのことではありません', 'Baju tren terbaru itu bukan hal yang sampai harus dibeli.', 'The latest trendy clothes are not really worth buying right now.'),
              ('この{mondai}は{odoroku}ほどのことではありません', 'Masalah ini bukan hal besar sampai bikin terkejut.', 'This problem is not big enough to be surprised over.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Pengrajin Asakusa & Tradisi', 'Asakusa Artisans & Tradition'), [
        W('keishou', 'けいしょう', 'pewarisan', 'inheritance, succession', '継承'),
        W('meishou', 'めいしょう', 'maestro pengrajin', 'master craftsman', '名匠'),
        W('kitaeru', 'きたえる', 'melatih keras', 'to forge, train', '鍛える'),
        W('tanren', 'たんれん', 'penempaan diri', 'rigorous training', '鍛錬'),
        W('yuuga', 'ゆうが', 'anggun', 'graceful, elegant', '優雅'),
        W('sumi-ink', 'すみ', 'tinta kaligrafi', 'ink stick', '墨'),
        W('koubou', 'こうぼう', 'bengkel seni', 'workshop, studio', '工房'),
        W('kougei', 'こうげい', 'kerajinan tangan', 'handicraft', '工芸'),
        W('shodou', 'しょどう', 'kaligrafi', 'calligraphy', '書道'),
        W('washi', 'わし', 'kertas Jepang', 'Japanese paper', '和紙'),
        W('gihou', 'ぎほう', 'teknik seni, metode', 'technique, artistic method', '技法'),
        W('denshou', 'でんしょう', 'pewarisan turun-temurun', 'handing down, folklore', '伝承'),
        W('jukuren', 'じゅくれん', 'kemahiran, terampil', 'skill, mastery', '熟練'),
        W('shugyou', 'しゅぎょう', 'latihan disiplin, berguru', 'training, apprenticeship', '修行'),
        W('deshi', 'でし', 'murid pengrajin', 'apprentice, disciple', '弟子'),
        W('shishou', 'ししょう', 'mahaguru, guru ahli', 'master, teacher', '師匠'),
        W('sensai', 'せんさい', 'halus, lembut', 'delicate, subtle', '繊細'),
        W('orimono', 'おりもの', 'kain tenun', 'woven fabric, textile', '織物'),
        W('senshoku', 'せんしょく', 'pewarnaan kain', 'dyeing', '染色'),
    ], kanji)
    s.pat('ni-hikikae', 'Nにひきかえ',
          ('Pakai Nにひきかえ untuk membandingkan dua hal yang keadaannya sangat bertolak belakang.',
           'Use Nにひきかえ to contrast two things whose states are starkly opposite.'),
          ('Pakai にひきかえ sesudah kata benda untuk arti "berbanding terbalik dengan …"',
           'Use にひきかえ after a noun to mean "in stark contrast to …"'),
          ('Bertolak belakang', 'In stark contrast'),
          ['keishou', 'meishou', 'koubou', 'kougei', 'gihou', 'denshou'], [
              ('{quiet}な{koubou}にひきかえ、{shibuya}はとても{lively}です', 'Berbanding terbalik dengan bengkel tenang, Shibuya sangat ramai.', 'In contrast to the quiet workshop, Shibuya is very lively.'),
              ('{old}{kougei}にひきかえ、{saishin}の{machine-n}は{fast-a}です', 'Berbanding terbalik dengan kerajinan lama, mesin terbaru cepat.', 'In contrast to old crafts, the latest machines are fast.'),
              ('{meishou}の{gijutsu}にひきかえ、{self}はまだ{benkyou}しています', 'Berbanding terbalik dengan teknik maestro, saya masih belajar.', "In contrast to the master's skill, I am still learning."),
              ('{last-year}にひきかえ、{this-year}の{asakusa}は{person}が{many-a}です', 'Berbanding terbalik dengan tahun lalu, Asakusa ramai tahun ini.', 'In contrast to last year, Asakusa is crowded this year.'),
              ('{shokunin}の{koubou}にひきかえ、{kousoubiru}は{wide-a}です', 'Berbanding terbalik dengan bengkel perajin, gedung pencakar langit itu luas.', 'In contrast to the artisan workshop, the high-rise building is spacious.'),
          ])
    s.pat('to-wa-ie', '〜とはいえ',
          ('Pakai 〜とはいえ untuk mengakui satu fakta, lalu menyatakan kenyataan lain yang tak sesuai dugaan.',
           'Use 〜とはいえ to acknowledge one fact before stating a reality that runs counter to it.'),
          ('Pakai とはいえ sesudah kata benda atau bentuk biasa untuk arti "meskipun begitu …"',
           'Use とはいえ after a noun or plain clause to mean "even though …"'),
          ('Meskipun begitu', 'Even though'),
          ['kitaeru', 'tanren', 'jukuren', 'shugyou', 'deshi', 'shishou', 'sensai'], [
              ('{meishou}とはいえ、{sometimes}{shippai}することもあります', 'Meskipun maestro, kadang bisa gagal juga.', 'Even though a master artisan, mistakes happen too.'),
              ('{gijutsu}が{good}とはいえ、{every-day}の{tanren}が{hitsuyou}です', 'Meskipun tekniknya bagus, penempaan tiap hari tetap perlu.', 'Even though the skill is good, daily training is needed.'),
              ('{hobby}とはいえ、{body}を{kitaeru}のは{tough-na}です', 'Meskipun sekadar hobi, melatih badan tetap berat.', 'Even though it is a hobby, training the body is tough.'),
              ('{spring}とはいえ、{asakusa}の{morning-t}はまだ{cold-weather}です', 'Meskipun musim semi, pagi di Asakusa masih dingin.', 'Even though it is spring, Asakusa mornings are cold.'),
              ('{kougei}の{tanren}は{difficult-a}とはいえ、{fun-a}です', 'Meskipun penempaan kerajinan sulit, rasanya menyenangkan.', 'Even though craft training is hard, it is still fun.'),
          ])
    s.pat('tsutsu-mo', 'V(ます)つつも',
          ('Pakai V(ます)つつも untuk bilang meski sadar atau melakukan sesuatu, kenyataannya berlawanan (resmi).',
           'Use V(ます)つつも to say that while knowing or doing something, one still acts otherwise (formal).'),
          ('Pakai つつも sesudah pangkal ます untuk arti "meskipun sadar / sambil tetap …"',
           'Use つつも after ます-stem to mean "even while …"'),
          ('Meskipun sambil', 'Even while'),
          ['yuuga', 'sumi-ink', 'shodou', 'washi', 'orimono', 'senshoku'], [
              ('{worry-n}しつつも、{shodou}の{tanren}を{tsuzukeru-v}つもりです', 'Meskipun merasa cemas, saya berniat meneruskan latihan kaligrafi.', 'Even while worrying, I intend to keep practicing calligraphy.'),
              ('{doryoku}しつつも、{meishou}の{gijutsu}にはまだおよびません', 'Meski terus berusaha, saya masih belum sebanding dengan teknik maestro.', "Even while working hard, I am still no match for the master's skill."),
              ('{sumi-ink}で{washi}に{write-v}のは{difficult-a}としりつつも、{effort-masu}', 'Meski tahu menulis di washi pakai tinta sulit, saya berusaha.', 'Knowing ink on washi is hard, I still try my best.'),
              ('{yuuga}な{shodou}にあこがれつつも、{hours-time}がありません', 'Meski mendambakan kaligrafi anggun, saya tidak punya waktu.', 'Even while admiring graceful calligraphy, I have no time.'),
              ('{dentou}を{keishou}しつつも、{new}{washi}の{kougei}を{kangaemasu}', 'Sambil mewarisi tradisi, saya memikirkan kerajinan washi baru.', 'While inheriting tradition, I think of new washi crafts.'),
          ])
    return s.build()


def s4(kanji):
    s = _src(4, ('Akihabara & Rekayasa Presisi', 'Akihabara & Precision Engineering'), [
        W('kihon', 'きほん', 'dasar, pokok', 'foundation, basics', '基本'),
        W('kokuban', 'こくばん', 'papan tulis', 'blackboard', '黒板'),
        W('kudou', 'くどう', 'penggerak', 'drive, propulsion', '駆動'),
        W('seimitsu', 'せいみつ', 'presisi tinggi', 'precision', '精密'),
        W('sokutei', 'そくてい', 'pengukuran', 'measurement', '測定'),
        W('sekkei', 'せっけい', 'rancangan, desain', 'design', '設計'),
        W('akihabara', 'あきはばら', 'Akihabara', 'Akihabara', '秋葉原'),
        W('buhin', 'ぶひん', 'komponen, suku cadang', 'parts, components', '部品'),
        W('sochi', 'そうち', 'perangkat, alat', 'device, apparatus', '装置'),
        W('kaizou', 'かいぞう', 'modifikasi', 'modification', '改造'),
        W('shisaku', 'しさく', 'purwarupa', 'prototype', '試作'),
        W('seigyo', 'せいぎょ', 'pengendalian, kontrol', 'control', '制御'),
        W('kouzou', 'こうぞう', 'struktur, susunan', 'structure', '構造'),
        W('fukyuu', 'ふきゅう', 'penyebaran luas', 'widespread use, diffusion', '普及'),
        W('kairo', 'かいろ', 'sirkuit, rangkaian listrik', 'circuit', '回路'),
        W('denshi', 'でんし', 'elektronik', 'electronic', '電子'),
        W('kumitate', 'くみたて', 'perakitan', 'assembly', '組み立て'),
        W('tenken', 'てんけん', 'pemeriksaan berkala', 'inspection, checkup', '点検'),
        W('haisen', 'はいせん', 'pengkabelan', 'wiring', '配線'),
        W('kakou', 'かこう', 'pengolahan, pemrosesan', 'processing, machining', '加工'),
    ], kanji)
    s.pat('ni-taru', 'Nにたる',
          ('Pakai Nにたる / V(kamus)にたる untuk memuji sesuatu yang sungguh layak mendapat penilaian N.',
           'Use Nにたる / dict Vにたる to praise something as genuinely worthy of N.'),
          ('Pakai にたる sesudah kata benda atau kerja kamus untuk arti "layak untuk …"',
           'Use にたる after a noun or dictionary verb to mean "worthy of …"'),
          ('Layak untuk', 'Worthy of'),
          ['kihon', 'seimitsu', 'sekkei', 'akihabara', 'seigyo', 'kouzou', 'fukyuu'], [
              ('{meishou}の{story-n}は{listen-v}にたる{naiyou}です', 'Cerita sang maestro berisi hal yang layak didengar.', "The master artisan's story is well worth hearing."),
              ('この{seimitsu}な{sekkei}は{shinrai}にたる{gijutsu}です', 'Rancangan presisi ini adalah teknologi yang layak dipercaya.', 'This precision design is technology worthy of trust.'),
              ('{akihabara}の{saishin}の{machine-n}は{odoroku}にたるものです', 'Mesin terbaru di Akihabara adalah sesuatu yang layak membuat terkejut.', 'The latest machines in Akihabara are truly remarkable.'),
              ('{kare}の{kihon}{gijutsu}は{watch-v}にたるものです', 'Teknik dasar miliknya adalah sesuatu yang layak dilihat.', 'His foundational skill is truly worthy of seeing.'),
              ('{seimitsu}な{machine-n}の{sekkei}は{shinrai}にたるものです', 'Desain mesin presisi itu adalah sesuatu yang layak dipercaya.', 'The precision machine design is truly worthy of trust.'),
          ])
    s.pat('you-ni-mo-nai', 'V(よう)にも〜ない',
          ('Pakai V(よう)にも〜ない saat ingin melakukan V, tapi terhalang kendala sehingga tidak bisa.',
           'Use V(よう)にも〜ない when you want to do V, yet some obstacle makes it impossible.'),
          ('Pakai ようにも〜ない sesudah bentuk ajakan untuk arti "mau … pun tak bisa"',
           'Use ようにも〜ない after volitional form to mean "even if I try to …, I cannot"'),
          ('Mau … pun tak bisa', 'Cannot even if trying'),
          ['kokuban', 'kudou', 'buhin', 'kairo', 'denshi', 'kumitate'], [
              ('{money}がなくて、{akihabara}へいこうにもいけません', 'Karena tak ada uang, mau pergi ke Akihabara pun tak bisa.', 'Without money, I cannot go to Akihabara even if I try.'),
              ('{buhin}がなくて、{machine-n}を{kudou}させようにもできません', 'Karena tak ada komponen, mau menggerakkan mesin pun tak bisa.', 'Without parts, I cannot drive the machine even if I try.'),
              ('{kokuban}が{small}ので、{all-n}の{buhin}をかこうにもかけません', 'Papan tulisnya kecil, mau menggambar semua komponen pun tidak bisa.', 'The blackboard is small, so I cannot draw all the parts even if I try.'),
              ('{hours-time}がなくて、{buhin}を{sekkei}しようにもできません', 'Karena tak ada waktu, mau merancang komponen pun tak bisa.', 'Without time, I cannot design parts even if I try.'),
              ('{kagi}を{wasurete}、{koubou}へはいろうにもはいれません', 'Karena lupa kunci, mau masuk bengkel pun tidak bisa.', 'Forgetting the key, I cannot enter the studio at all.'),
          ])
    s.pat('ni-wa-oyobanai', 'V(kamus)・Nにはおよばない',
          ('Pakai Vにはおよばない untuk "tidak perlu sampai V", atau Nにはおよばない untuk "tak sebanding dengan N".',
           'Use Vにはおよばない for "no need to go so far as V", or Nにはおよばない for "no match for N".'),
          ('Pakai にはおよばない sesudah kata kerja kamus atau benda untuk arti "tidak perlu / tak sebanding"',
           'Use にはおよばない after a dictionary verb or noun to mean "no need / no match for"'),
          ('Tak perlu sampai', 'No need to / no match'),
          ['sokutei', 'sochi', 'kaizou', 'shisaku', 'tenken', 'haisen', 'kakou'], [
              ('{self}の{sekkei}は{meishou}の{gijutsu}にはおよびません', 'Rancangan saya masih tak sebanding dengan teknik maestro.', "My design is no match for the master craftsman's skill."),
              ('{shisaku}の{sokutei}は{worry-n}するにはおよびません', 'Pengukuran purwarupa itu tidak perlu sampai dikhawatirkan.', 'There is no need to worry over prototype measurements.'),
              ('{sochi}の{kaizou}なら、{akihabara}へ{go-v}にはおよびません', 'Kalau untuk modifikasi alat, tidak perlu sampai pergi ke Akihabara.', 'For modifying the device, there is no need to go to Akihabara.'),
              ('{sochi}は{kihon}が{good}ので、{kaizou}するにはおよびません', 'Dasar alatnya bagus, jadi tidak perlu sampai dimodifikasi.', 'The device basics are good, so no need to modify it.'),
              ('{chiisana}{shisaku}なので、{boss}に{contact-n}するにはおよびません', 'Karena purwarupa kecil, tak perlu sampai menghubungi bos.', 'It is a small prototype, so no need to contact the boss.'),
          ])
    return s.build()


def s5(kanji):
    s = _src(5, ('Marunouchi & Balai Kota', 'Marunouchi & City Hall'), [
        W('shippitsu', 'しっぴつ', 'penulisan karya', 'writing an article', '執筆'),
        W('senmon', 'せんもん', 'bidang keahlian', 'specialty', '専門'),
        W('kennin', 'けんにん', 'rangkap jabatan', 'concurrent post', '兼任'),
        W('shoushin', 'しょうしん', 'kenaikan jabatan', 'promotion', '昇進'),
        W('houshin', 'ほうしん', 'arah kebijakan', 'policy, course', '方針'),
        W('senryaku', 'せんりゃく', 'strategi', 'strategy', '戦略'),
        W('saiketsu', 'さいけつ', 'keputusan resmi', 'ruling, decision', '裁決'),
        W('tochou', 'とちょう', 'Balai Kota Tokyo', 'Tokyo Metro Gov', '都庁'),
        W('marunouchi', 'まるのうち', 'Marunouchi', 'Marunouchi', '丸の内'),
        W('shinjuku', 'しんじゅく', 'Shinjuku', 'Shinjuku', '新宿'),
        W('gyousei', 'ぎょうせい', 'administrasi pemerintahan', 'public administration', '行政'),
        W('unnei', 'うんえい', 'pengelolaan, operasional', 'management, operation', '運営'),
        W('soshiki', 'そしき', 'organisasi', 'organization', '組織'),
        W('jigyou', 'じぎょう', 'bidang usaha, proyek', 'enterprise, project', '事業'),
        W('toushi', 'とうし', 'investasi', 'investment', '投資'),
        W('zaisei', 'ざいせい', 'keuangan publik', 'public finance', '財政'),
        W('shingi', 'しんぎ', 'pembahasan, musyawarah', 'deliberation', '審議'),
        W('gikai', 'ぎかい', 'dewan perwakilan', 'assembly, council', '議会'),
        W('chiji', 'ちじ', 'gubernur', 'governor', '知事'),
    ], kanji)
    s.pat('ue-de-wa', 'Nのうえでは',
          ('Pakai Nのうえでは untuk menyatakan hal yang berlaku di atas kertas, menurut aturan, atau secara teori.',
           'Use Nのうえでは for what holds on paper, by the rules, or in theory.'),
          ('Pakai のうえでは sesudah kata benda untuk arti "di atas kertas / secara …"',
           'Use のうえでは after a noun to mean "on paper / in terms of …"'),
          ('Secara teori', 'On paper / in terms of'),
          ['shippitsu', 'senmon', 'kennin', 'marunouchi', 'unnei', 'soshiki'], [
              ('{keikaku}のうえでは、{marunouchi}の{work-n}は{tomorrow}{end-masu}', 'Di atas kertas, pekerjaan Marunouchi selesai besok.', 'On paper, the Marunouchi work finishes tomorrow.'),
              ('{shiryou}のうえでは、この{sekkei}がいちばん{good}です', 'Menurut dokumen, rancangan ini yang paling bagus.', 'On paper, based on the documents, this design is the best.'),
              ('{rule-n}のうえでは、{kennin}は{mondai}がありません', 'Menurut aturan, rangkap jabatan tidak ada masalah.', 'Under the rules, a concurrent post is no problem.'),
              ('{keiyaku}のうえでは、{shippitsu}の{shimekiri}は{tomorrow}です', 'Menurut kontrak, batas waktu penulisan karya adalah besok.', 'Under the contract, the writing deadline is tomorrow.'),
              ('{yotei}のうえでは、{marunouchi}の{meeting-n}は{noon}に{begin-masu}', 'Menurut jadwal, rapat Marunouchi dimulai siang hari.', 'According to schedule, the Marunouchi meeting starts at noon.'),
          ])
    s.pat('ue-wa', 'V(た)うえは',
          ('Pakai V(た)うえは untuk tekad kuat: "karena sudah terlanjur V, maka harus …".',
           'Use V(た)うえは for firm resolve: "now that V has happened, I must …".'),
          ('Pakai うえは sesudah bentuk た untuk arti "karena sudah …, maka harus …"',
           'Use うえは after た-form to mean "now that …, I must …"'),
          ('Karena sudah', 'Now that it is done'),
          ['shoushin', 'houshin', 'senryaku', 'jigyou', 'toushi', 'zaisei'], [
              ('{kennin}を{kimeta}うえは、{seiippai}{work-masu}', 'Karena sudah memutuskan rangkap jabatan, saya bekerja sekuat tenaga.', 'Now that I chose a dual post, I will work my hardest.'),
              ('{shoushin}したうえは、{sekinin}をもって{effort-masu}', 'Karena sudah naik jabatan, saya berusaha dengan penuh tanggung jawab.', 'Now that I got promoted, I will work responsibly.'),
              ('{new}{houshin}を{kimeta}うえは、{senryaku}を{jikkou}するつもりです', 'Karena sudah menentukan arah kebijakan baru, kami berniat menjalankan strateginya.', 'Now that we set a new policy, we intend to execute the strategy.'),
              ('{shippitsu}を{promise-n}したうえは、{end-v}まで{write-masu}', 'Karena sudah berjanji menulis karya, akan saya tulis sampai selesai.', 'Now that I promised to write, I will finish writing it.'),
              ('{tokyo}へ{kita-plain}うえは、{senmon}の{gijutsu}を{kitaeru}つもりです', 'Karena sudah datang ke Tokyo, saya berniat menempa keahlian saya.', 'Now that I came to Tokyo, I intend to hone my skill.'),
          ])
    s.pat('koto-ni-wa-naranai', '〜ことにはならない',
          ('Pakai 〜ことにはならない untuk meluruskan logika: "hanya karena begitu, bukan berarti …".',
           'Use 〜ことにはならない to correct a logical leap: "just doing that does not mean …".'),
          ('Pakai ことにはならない sesudah bentuk biasa untuk arti "bukan berarti …"',
           'Use ことにはならない after a plain clause to mean "does not amount to …"'),
          ('Bukan berarti', 'Does not mean'),
          ['saiketsu', 'tochou', 'shinjuku', 'gyousei', 'shingi', 'gikai', 'chiji'], [
              ('{houshin}を{kimeta}だけでは、{mondai}が{owatta}ことにはなりません', 'Hanya menentukan arah, bukan berarti masalah sudah selesai.', 'Just setting a policy does not mean the problem is over.'),
              ('{tochou}へ{go-ta}だけでは、{gyousei}を{rikai}したことにはなりません', 'Hanya pergi ke Balai Kota, bukan berarti paham administrasi.', 'Just visiting City Hall does not mean grasping administration.'),
              ('{shoushin}しただけでは、{seikou}したことにはなりません', 'Hanya karena naik jabatan, bukan berarti sudah sukses.', 'Just getting promoted does not amount to full success.'),
              ('{shinjuku}の{tochou}で{speak-ta}だけでは、{saiketsu}したことにはなりません', 'Hanya bicara di Balai Kota Tokyo di Shinjuku, bukan berarti sudah diputuskan.', 'Just talking at the Tokyo Metropolitan Government in Shinjuku is not a formal ruling.'),
              ('{senryaku}を{write-v}だけでは、{gyousei}が{kawaru}ことにはなりません', 'Hanya menulis strategi, bukan berarti administrasi berubah.', 'Just writing strategy does not mean administration changes.'),
          ])
    return s.build()


def s6(kanji):
    s = _src(6, ('Karier, Rekrutmen & Evaluasi', 'Careers, Hiring & Evaluation'), [
        W('saiyou', 'さいよう', 'perekrutan', 'hiring, adoption', '採用'),
        W('sentaku-choice', 'せんたく', 'pilihan', 'choice, selection', '選択'),
        W('hyouban', 'ひょうばん', 'reputasi, ulasan', 'reputation, review', '評判'),
        W('hihan', 'ひはん', 'kritik', 'criticism', '批判'),
        W('mejirushi', 'めじるし', 'tanda patokan', 'landmark, mark', '目印'),
        W('shomei', 'しょめい', 'tanda tangan', 'signature', '署名'),
        W('shorui', 'しょるい', 'dokumen, berkas', 'documents', '書類'),
        W('hyouka', 'ひょうか', 'evaluasi, penilaian', 'evaluation', '評価'),
        W('jinjibu', 'じんじぶ', 'bagian SDM', 'HR department', '人事部'),
        W('shigan', 'しがん', 'lamaran, pendaftaran', 'application', '志願'),
        W('kijun', 'きじゅん', 'standar, acuan', 'standard, criteria', '基準'),
        W('jinji', 'じんじ', 'kepegawaian, personalia', 'personnel affairs', '人事'),
        W('oubo', 'おうぼ', 'pendaftaran, melamar', 'application', '応募'),
        W('shoukyuu', 'しょうきゅう', 'kenaikan gaji', 'pay raise', '昇給'),
        W('keireki', 'けいれき', 'riwayat karier', 'career history', '経歴'),
        W('tenshoku', 'てんしょく', 'pindah kerja', 'job change', '転職'),
        W('gyouseki', 'ぎょうせき', 'kinerja, capaian', 'achievement, performance', '業績'),
        W('koyou', 'こよう', 'ketenagakerjaan', 'employment', '雇用'),
        W('koumuin', 'こうむいん', 'pegawai negeri', 'civil servant', '公務員'),
    ], kanji)
    s.pat('to-shite-wa', 'Nとしては',
          ('Pakai Nとしては untuk menyatakan sikap, penilaian, atau harapan dari posisi sebagai N.',
           'Use Nとしては to express an attitude, view, or hope from the standpoint of N.'),
          ('Pakai としては sesudah kata benda untuk arti "sebagai … / dari posisi …"',
           'Use としては after a noun to mean "from the standpoint of …"'),
          ('Dari posisi', 'As / standpoint'),
          ['saiyou', 'sentaku-choice', 'shorui', 'jinjibu', 'jinji', 'oubo'], [
              ('{company}としては、{senmon}の{chishiki}が{be-thing}{person}が{want-thing}です', 'Sebagai perusahaan, kami menginginkan orang berkeahlian khusus.', 'As a company, we want people with specialist knowledge.'),
              ('{jinjibu}としては、{saiyou}の{rule-n}を{keep-rule}べきです', 'Sebagai bagian SDM, kami seharusnya mematuhi aturan perekrutan.', 'As the HR department, we should follow the hiring rules.'),
              ('{self}としては、この{sentaku-choice}がいちばん{good}と{think-masu}', 'Dari posisi saya, pilihan ini saya rasa yang terbaik.', 'For my part, I think this choice is the best one.'),
              ('{jinjibu}としては、{saiyou}の{shorui}を{teinei}に{watch-masu}', 'Sebagai bagian SDM, kami memeriksa berkas rekrutmen dengan teliti.', 'As the HR department, we review hiring documents carefully.'),
              ('{student}としては、{shorui}の{prep-n}が{tough-na}です', 'Sebagai mahasiswa, persiapan berkas terasa cukup berat.', 'As a student, preparing the documents is quite tough.'),
          ])
    s.pat('ni-shitara', 'Nにしたら',
          ('Pakai Nにしたら untuk membayangkan perasaan atau pandangan jika berada di posisi orang N.',
           "Use Nにしたら to imagine how something feels from person N's point of view."),
          ('Pakai にしたら sesudah orang untuk arti "bagi … / kalau jadi …"',
           'Use にしたら after a person to mean "from …\'s point of view"'),
          ('Kalau jadi', 'From their view'),
          ['hyouban', 'hihan', 'hyouka', 'shoukyuu', 'keireki', 'tenshoku', 'gyouseki'], [
              ('{shain}にしたら、{hihan}より{good}{hyouka}が{ureshii}です', 'Bagi karyawan, evaluasi baik lebih menyenangkan daripada kritik.', 'To an employee, good evaluation feels better than criticism.'),
              ('{ryoushin}にしたら、{child}の{sentaku-choice}が{worry-n}です', 'Bagi orang tua, pilihan anak selalu jadi bahan khawatir.', "From parents' view, a child's choice is a real worry."),
              ('{student}にしたら、{saiyou}の{exam-n}は{difficult-a}です', 'Bagi mahasiswa, ujian perekrutan terasa sangat sulit.', "From a student's view, the hiring exam feels difficult."),
              ('{boss}にしたら、{company}の{hyouban}がいちばん{taisetsu}です', 'Bagi direktur, reputasi perusahaan adalah yang terpenting.', 'To the company president, reputation matters most of all.'),
              ('{jinjibu}の{person}にしたら、{teinei}な{hyouka}が{tough-na}です', 'Bagi staf SDM, penilaian yang teliti tidaklah mudah.', 'To HR staff, making careful evaluations is not easy.'),
          ])
    s.pat('kara-iu-to', 'Nからいうと',
          ('Pakai Nからいうと untuk menilai sesuatu dilihat dari sudut atau patokan N.',
           'Use Nからいうと to judge something from the standpoint or criterion of N.'),
          ('Pakai からいうと sesudah kata benda untuk arti "dilihat dari segi …"',
           'Use からいうと after a noun to mean "speaking in terms of …"'),
          ('Dilihat dari segi', 'Speaking in terms of'),
          ['mejirushi', 'shomei', 'shigan', 'kijun', 'koyou', 'koumuin'], [
              ('{kijun}からいうと、この{shigan}{shorui}は{good}です', 'Dilihat dari standar, berkas lamaran ini sudah bagus.', 'By the criteria, this application document is good.'),
              ('{hyouban}からいうと、{marunouchi}の{company}は{ninki}があります', 'Dilihat dari reputasinya, perusahaan Marunouchi itu populer.', 'Judging by reputation, the Marunouchi firm is popular.'),
              ('{basho}からいうと、{tochou}は{shinjuku}{station}の{near}にあって{convenient}です', 'Dilihat dari lokasinya, Balai Kota Tokyo dekat dari Stasiun Shinjuku sehingga praktis.', 'In terms of location, Tokyo Metro Gov is near Shinjuku Station and convenient.'),
              ('{experience}からいうと、{shomei}を{kakunin-suru}ことが{taisetsu}です', 'Dilihat dari pengalaman, memeriksa tanda tangan itu penting.', 'From experience, verifying the signature is important.'),
              ('{kijun}からいうと、この{shorui}は{kakunin}が{hitsuyou}です', 'Dilihat dari standarnya, berkas ini perlu diperiksa ulang.', 'By the criteria, this document needs checking.'),
          ])
    return s.build()


def s7(kanji):
    s = _src(7, ('Hukum & Peradilan', 'Law & The Courts'), [
        W('kenpou', 'けんぽう', 'konstitusi', 'constitution', '憲法'),
        W('jouyaku', 'じょうやく', 'perjanjian internasional', 'treaty', '条約'),
        W('soshou', 'そしょう', 'gugatan hukum', 'lawsuit', '訴訟'),
        W('bengo', 'べんご', 'pembelaan hukum', 'legal defense', '弁護'),
        W('hogo', 'ほご', 'perlindungan', 'protection', '保護'),
        W('jisshi', 'じっし', 'pelaksanaan', 'implementation', '実施'),
        W('saiban', 'さいばん', 'persidangan', 'trial', '裁判'),
        W('houtei', 'ほうてい', 'ruang sidang', 'courtroom', '法廷'),
        W('seido', 'せいど', 'sistem aturan', 'system, institution', '制度'),
        W('bengoshi', 'べんごし', 'pengacara', 'lawyer', '弁護士'),
        W('saibankan', 'さいばんかん', 'hakim', 'judge', '裁判官'),
        W('jinken', 'じんけん', 'hak asasi manusia', 'human rights', '人権'),
        W('hanketsu', 'はんけつ', 'putusan pengadilan', 'verdict, judgment', '判決'),
        W('shouko', 'しょうこ', 'barang bukti', 'evidence, proof', '証拠'),
        W('shougen', 'しょうげん', 'kesaksian', 'testimony', '証言'),
        W('kiyaku', 'きやく', 'ketentuan, tata tertib', 'terms, agreement', '規約'),
        W('saibansho', 'さいばんしょ', 'gedung pengadilan', 'courthouse, court', '裁判所'),
        W('hourei', 'ほうれい', 'peraturan perundangan', 'laws and ordinances', '法令'),
        W('jourei', 'じょうれい', 'peraturan daerah', 'local ordinance', '条例'),
    ], kanji)
    s.pat('kara-mireba', 'Nからみれば',
          ('Pakai Nからみれば untuk menilai suatu hal bila dilihat dari sudut pandang N.',
           "Use Nからみれば to evaluate something when viewed from N's perspective."),
          ('Pakai からみれば sesudah kata benda untuk arti "bila dilihat dari …"',
           'Use からみれば after a noun to mean "seen from the perspective of …"'),
          ('Bila dilihat dari', 'Seen from'),
          ['kenpou', 'jouyaku', 'saiban', 'bengoshi', 'saibankan', 'jinken'], [
              ('{foreigner}からみれば、{japan}の{houritsu}は{interesting}です', 'Dilihat dari orang asing, undang-undang Jepang itu menarik.', "From a foreigner's view, Japanese law is interesting."),
              ('{kenpou}のしてんからみれば、{kenri}と{sekinin}はどちらも{taisetsu}です', 'Dilihat dari sudut pandang konstitusi, hak dan tanggung jawab sama-sama penting.', "Seen from the constitution's perspective, rights and duties both matter."),
              ('{kokusai}{jouyaku}からみれば、この{mondai}は{kyouryoku}が{hitsuyou}です', 'Bila dilihat dari perjanjian internasional, masalah ini memerlukan kerja sama.', 'Seen from international treaties, this issue requires cooperation.'),
              ('{bengoshi}からみれば、{jijitsu}を{kakunin-suru}ことが{taisetsu}です', 'Bila dilihat dari sudut pandang pengacara, memeriksa fakta itu penting.', "From a lawyer's view, checking the facts is essential."),
              ('{houritsu}からみれば、この{mondai}は{saiban}が{hitsuyou}です', 'Bila dilihat dari undang-undang, masalah ini memerlukan persidangan.', 'From a legal view, this issue requires a trial.'),
          ])
    s.pat('wo-tsuujite', 'Nをつうじて',
          ('Pakai Nをつうじて untuk "melalui perantara N" atau "sepanjang rentang waktu N".',
           'Use Nをつうじて for "through medium N" or "throughout time period N".'),
          ('Pakai をつうじて sesudah kata benda untuk arti "melalui / sepanjang …"',
           'Use をつうじて after a noun to mean "through / throughout …"'),
          ('Melalui / sepanjang', 'Through / throughout'),
          ['soshou', 'bengo', 'houtei', 'hanketsu', 'shouko', 'shougen'], [
              ('{ichinen}をつうじて、{tokyo}は{kankoukyaku}が{many-a}です', 'Sepanjang satu tahun, Tokyo selalu ramai wisatawan.', 'Throughout the whole year, Tokyo has many tourists.'),
              ('{saiban}をつうじて、{kenpou}の{taisetsu}さが{understand-masu}', 'Melalui persidangan, pentingnya konstitusi jadi dipahami.', 'Through the trial, the value of the constitution is clear.'),
              ('{soshou}をつうじて、{bengo}の{work-n}を{shirabemashita}', 'Melalui gugatan hukum, saya meneliti tugas pembelaan.', 'Through the lawsuit, I looked into legal defense work.'),
              ('{jouyaku}をつうじて、{world-n}の{country}と{kyouryoku}します', 'Melalui perjanjian internasional, negara-negara bekerja sama.', 'Through treaties, countries of the world cooperate.'),
              ('{bengo}の{experience}をつうじて、{houritsu}をまなびます', 'Melalui pengalaman pembelaan hukum, saya mempelajari undang-undang.', 'Through defense experience, I learn about the law.'),
          ])
    s.pat('ni-itaru-made', 'Nにいたるまで',
          ('Pakai Nにいたるまで untuk rentang yang menyeluruh hingga hal terkecil atau terjauh sekalipun.',
           'Use Nにいたるまで for a thorough scope reaching all the way down to small details.'),
          ('Pakai にいたるまで sesudah kata benda untuk arti "hingga sampai ke …"',
           'Use にいたるまで after a noun to mean "all the way down to …"'),
          ('Hingga sampai ke', 'All the way to'),
          ['hogo', 'jisshi', 'seido', 'kiyaku', 'saibansho', 'hourei', 'jourei'], [
              ('{kenpou}から{chiisana}{kisoku}にいたるまで、よく{shirabemasu}', 'Dari konstitusi hingga aturan kecil, saya periksa baik-baik.', 'From the constitution down to minor rules, I check all.'),
              ('{new}{seido}の{prep-n}から{jisshi}にいたるまで、{teinei}に{do-mashita}', 'Dari persiapan hingga pelaksanaan sistem aturan baru, dilakukan dengan teliti.', 'From preparation to implementation of the new system, it was done carefully.'),
              ('{prohibited}の{rule-n}から{hogo}の{seido}にいたるまで、くわしく{know-te-imasu}', 'Dari aturan larangan hingga sistem perlindungan, saya tahu secara rinci.', 'From ban rules to protection systems, I know them in detail.'),
              ('{kenri}から{gimu}にいたるまで、{houritsu}に{write-te}あります', 'Dari hak hingga kewajiban, semuanya tertulis di undang-undang.', 'From rights down to duties, all is written in the law.'),
              ('{jouyaku}の{naiyou}から{shomei}にいたるまで、{all-n}{kakunin}します', 'Dari isi perjanjian hingga tanda tangan, semuanya saya periksa.', 'From treaty terms down to signatures, I confirm it all.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Lingkungan & Alam Kota', 'Environment & Urban Nature'), [
        W('hozen', 'ほぜん', 'pelestarian', 'preservation', '保全'),
        W('shigen', 'しげん', 'sumber daya', 'resources', '資源'),
        W('junkan', 'じゅんかん', 'sirkulasi, daur', 'circulation, cycle', '循環'),
        W('saisei', 'さいせい', 'daur ulang, pemulihan', 'recycling, regeneration', '再生'),
        W('haiki', 'はいき', 'pembuangan limbah', 'disposal', '廃棄'),
        W('sakujo', 'さくじょ', 'penghapusan', 'deletion, removal', '削除'),
        W('haishutsu', 'はいしゅつ', 'emisi, pembuangan', 'emission', '排出'),
        W('ondanka', 'おんだんか', 'pemanasan global', 'global warming', '温暖化'),
        W('setsuden', 'せつでん', 'hemat listrik', 'power saving', '節電'),
        W('shizen', 'しぜん', 'alam', 'nature', '自然'),
        W('shokubutsu', 'しょくぶつ', 'tumbuhan', 'plants', '植物'),
        W('seitaikei', 'せいたいけい', 'ekosistem', 'ecosystem', '生態系'),
        W('shinrin', 'しんりん', 'hutan rimba', 'forest', '森林'),
        W('haikibutsu', 'はいきぶつ', 'limbah, sampah buangan', 'waste material', '廃棄物'),
        W('toboshii', 'とぼしい', 'serba kurang, minim', 'scarce, meager', '乏しい'),
        W('yasei', 'やせい', 'liar, alami', 'wild', '野生'),
        W('sakugen', 'さくげん', 'pengurangan, pemangkasan', 'reduction, cutback', '削減'),
        W('kaishuu', 'かいしゅう', 'pengumpulan kembali', 'collection, recovery', '回収'),
        W('shokubutsuen', 'しょくぶつえん', 'kebun raya', 'botanical garden', '植物園'),
    ], kanji)
    s.pat('shidai-de', 'Nしだいで',
          ('Pakai Nしだいで untuk bilang hasil akhirnya bergantung sepenuhnya pada faktor N.',
           'Use Nしだいで to say the final outcome depends entirely on factor N.'),
          ('Pakai しだいで sesudah kata benda untuk arti "tergantung pada …"',
           'Use しだいで after a noun to mean "depending on …"'),
          ('Tergantung pada', 'Depending on'),
          ['hozen', 'shigen', 'junkan', 'shizen', 'seitaikei', 'shinrin'], [
              ('{minna}の{doryoku}しだいで、{kankyou}は{pretty}に{naru-masu}', 'Tergantung usaha semua orang, lingkungan bisa jadi bersih.', "Depending on everyone's effort, the environment becomes clean."),
              ('{junkan}の{seido}しだいで、{tokyo}の{kankyou}が{ookiku}{kawarimasu}', 'Tergantung sistem daurnya, lingkungan Tokyo berubah besar.', "Depending on the recycling system, Tokyo's environment changes."),
              ('{shigen}の{hozen}しだいで、{mirai}の{shizen}が{kawarimasu}', 'Tergantung pelestarian sumber daya, alam masa depan berubah.', 'Depending on resource preservation, future nature changes.'),
              ('{hozen}の{houshin}しだいで、{shizen}の{hogo}の{kekka}が{kawarimasu}', 'Tergantung arah kebijakan pelestarian, hasil perlindungan alam akan berubah.', 'Depending on the preservation policy, the outcome of nature protection changes.'),
              ('{tenki}しだいで、{park}の{yotei}が{kawarimasu}', 'Tergantung cuaca, rencana di taman bisa berubah.', 'Depending on the weather, the park schedule changes.'),
          ])
    s.pat('yue-ni', 'Nゆえに',
          ('Pakai Nゆえに untuk sebab resmi atau puitis: "oleh karena N / disebabkan oleh N".',
           'Use Nゆえに for a formal or literary cause: "because of N / on account of N".'),
          ('Pakai ゆえに sesudah kata benda untuk arti "oleh karena … (resmi)"',
           'Use ゆえに after a noun to mean "because of … (formal)"'),
          ('Oleh karena (resmi)', 'Because of (formal)'),
          ['saisei', 'haiki', 'ondanka', 'haikibutsu', 'toboshii', 'yasei', 'sakugen'], [
              ('{ondanka}ゆえに、{summer}の{tokyo}はひじょうに{hot-weather}です', 'Oleh karena pemanasan global, musim panas Tokyo amat terik.', 'Due to global warming, summer in Tokyo is extremely hot.'),
              ('{shigen}の{fusoku}ゆえに、{saisei}の{gijutsu}が{taisetsu}です', 'Oleh karena kekurangan sumber daya, teknologi daur ulang menjadi penting.', 'Due to the shortage of resources, recycling technology is important.'),
              ('{haiki}の{mondai}ゆえに、{new}{houritsu}を{jisshi}します', 'Oleh karena masalah limbah, undang-undang baru dijalankan.', 'Due to disposal issues, a new law is implemented.'),
              ('{saisei}の{doryoku}ゆえに、{shizen}の{junkan}がまもられています', 'Oleh karena usaha pemulihan, siklus alam tetap terjaga.', "Thanks to regeneration efforts, nature's cycle is protected."),
              ('{ondanka}ゆえに、{rain}の{hi-day}が{fuemashita}', 'Oleh karena pemanasan global, hari hujan bertambah banyak.', 'Because of global warming, rainy days have increased.'),
          ])
    s.pat('ni-kagiru', 'Nにかぎる',
          ('Pakai Nにかぎる / V(kamus)にかぎる untuk pendapat tegas: "paling mantap memang …".',
           'Use Nにかぎる / dict Vにかぎる for a strong personal recommendation: "nothing beats …".'),
          ('Pakai にかぎる sesudah kata benda atau kerja kamus untuk arti "paling mantap …"',
           'Use にかぎる after a noun or dictionary verb to mean "nothing beats …"'),
          ('Paling mantap', 'Nothing beats'),
          ['sakujo', 'haishutsu', 'setsuden', 'shokubutsu', 'kaishuu', 'shokubutsuen'], [
              ('{cold-weather}{hi-day}は、{onsen}に{enter-v}にかぎります', 'Di hari dingin, paling mantap memang berendam onsen.', 'On a cold day, nothing beats soaking in a hot spring.',
               ['{cold-weather}日は、{onsen}に{enter-v}にかぎります']),
              ('{gomi}の{haishutsu}をへらすには、{saisei}にかぎります', 'Untuk mengurangi pembuangan sampah, paling mantap memang daur ulang.', 'To reduce waste discharge, nothing beats recycling.'),
              ('{tsukareta}{toki}は、{shokubutsuen}を{walk-v}にかぎります', 'Saat lelah, paling mantap berjalan-jalan di kebun raya.', 'When tired, nothing beats walking in a botanical garden.'),
              ('{old}{shorui}は、{suteru-v}にかぎります', 'Untuk berkas lama, paling mantap langsung dibuang saja.', 'For old documents, nothing beats throwing them away.'),
              ('{hot-weather}{summer}は、{cold}{water}を{drink-v}にかぎります', 'Saat musim panas terik, paling mantap minum air dingin.', 'In hot summer, nothing beats drinking cold water.'),
          ])
    return s.build()
