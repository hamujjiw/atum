"""Tokyo (N2) Paw sumber 1–8: alam ibu kota, Shibuya & Ginza, Asakusa, Akihabara, Marunouchi, karier, hukum, alam."""
from n4.common import N4_KNOWN, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 193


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
        W('ume', 'うめ', 'bunga prem', 'plum blossom', '梅'),
        W('yanagi', 'やなぎ', 'pohon dedalu', 'willow tree', '柳'),
        W('ueno', 'うえの', 'Ueno', 'Ueno', '上野'),
        W('asakusa', 'あさくさ', 'Asakusa', 'Asakusa', '浅草'),
        W('shuto', 'しゅと', 'ibu kota', 'capital city', '首都'),
    ], kanji)
    s.pat('wo-nozoite', 'Nをのぞいて',
          ('Pakai Nをのぞいて untuk mengecualikan N dari keseluruhan: "kecuali N".',
           'Use Nをのぞいて to exclude N from the rest: "except for N".'),
          ('Pakai をのぞいて sesudah kata benda untuk arti "kecuali …"',
           'Use をのぞいて after a noun to mean "except for …"'),
          ('Kecuali', 'Except for'),
          ['sakamichi', 'tani', 'oka'], [
              ('{sakamichi}をのぞいて、この{road}は{wide-a}です', 'Kecuali jalan menanjak, jalan ini lebar.', 'Except for the sloped road, this road is wide.'),
              ('{oka}をのぞいて、この{park}は{quiet}です', 'Kecuali bukit kecilnya, taman ini tenang.', 'Except for the small hill, this park is quiet.'),
              ('{tani}をのぞいて、{tokyo}の{road}は{convenient}です', 'Kecuali lembahnya, jalan Tokyo itu praktis.', 'Except for the valley, Tokyo roads are handy.'),
              ('{sakamichi}をのぞいて、{oka}の{near}は{quiet}で{good}です', 'Kecuali jalan menanjak, sekitar bukit tenang dan bagus.', 'Except for the slope, near the hill is quiet and nice.'),
              ('{tani}の{onsen}をのぞいて、{today}は{quiet}です', 'Kecuali onsen lembah, hari ini terasa tenang.', 'Except for the valley hot spring, today is quiet.'),
          ])
    s.pat('wa-betsu-toshite', 'Nはべつとして',
          ('Pakai Nはべつとして untuk mengesampingkan N sementara agar fokus pada poin utama.',
           'Use Nはべつとして to set N aside for a moment and focus on the main point.'),
          ('Pakai はべつとして sesudah kata benda untuk arti "terlepas dari …"',
           'Use はべつとして after a noun to mean "setting … aside"'),
          ('Terlepas dari', 'Setting aside'),
          ['sakurairo', 'matsubayashi', 'ume'], [
              ('{price-n}はべつとして、{sakurairo}の{clothes}が{like-na}です', 'Terlepas dari harga, aku suka baju warna sakura.', 'Price aside, I like the cherry-pink clothes.'),
              ('{hours-time}はべつとして、{matsubayashi}の{park}へ{go-masu}', 'Terlepas dari waktu, aku pergi ke taman hutan pinus.', 'Time aside, I will go to the pine grove park.'),
              ('{aji}はべつとして、{ume}の{color}はとても{pretty}です', 'Terlepas dari rasa, warna bunga prem sangat cantik.', 'Taste aside, the color of plum blossoms is pretty.'),
              ('{ryoukin}はべつとして、{onsen}の{matsubayashi}は{lovely}です', 'Terlepas dari tarif, hutan pinus onsen itu indah.', 'Fee aside, the hot spring pine grove is lovely.'),
              ('{tenki}はべつとして、{sakurairo}の{ume}を{watch-masu}', 'Terlepas dari cuaca, aku melihat prem merah muda.', 'Weather aside, I will view the pink plum blossoms.'),
          ])
    s.pat('wa-sateoki', 'Nはさておき',
          ('Pakai Nはさておき untuk menunda bahasan N dulu dan langsung ke hal yang lebih mendesak.',
           'Use Nはさておき to put N aside for now and move straight to a more pressing matter.'),
          ('Pakai はさておき sesudah kata benda untuk arti "mengesampingkan … dulu"',
           'Use はさておき after a noun to mean "putting … aside for now"'),
          ('Kesampingkan dulu', 'Putting aside'),
          ['yanagi', 'ueno', 'asakusa', 'shuto'], [
              ('{other}の{yotei}はさておき、{mazu}{asakusa}へ{go-masu}', 'Kesampingkan jadwal lain dulu, ayo ke Asakusa.', 'Other plans aside, I will head to Asakusa first.'),
              ('{lunch}はさておき、{ueno}の{bijutsukan}へ{go-masu}', 'Kesampingkan makan siang dulu, aku ke museum Ueno.', 'Lunch aside, I am heading to the Ueno museum.'),
              ('{price-n}はさておき、{ueno}の{yanagi}を{watch-masu}', 'Kesampingkan harga dulu, aku mau lihat pohon dedalu Ueno.', 'Price aside, I will see the willows in Ueno.'),
              ('{work-n}の{story-n}はさておき、{shuto}の{park}を{walk-masu}', 'Kesampingkan soal kerja dulu, ayo jalan di taman ibu kota.', 'Work talk aside, I walk in the capital park.'),
              ('{shuto}の{rekishi}はさておき、{asakusa}の{yanagi}は{pretty}です', 'Kesampingkan sejarah ibu kota, dedalu Asakusa cantik.', 'Capital history aside, Asakusa willows are pretty.'),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Pesona Shibuya & Ginza', 'Shibuya & Ginza Charm'), [
        W('sentan', 'せんたん', 'ujung terdepan', 'cutting edge', '尖端'),
        W('miryoku', 'みりょく', 'daya tarik', 'charm, appeal', '魅力'),
        W('akogareru', 'あこがれる', 'mendambakan', 'to admire, long for', '憧れる'),
        W('odoroku', 'おどろく', 'terkejut', 'to be surprised', '驚く'),
        W('junsui', 'じゅんすい', 'murni', 'pure, genuine', '純粋'),
        W('shibuya', 'しぶや', 'Shibuya', 'Shibuya', '渋谷'),
        W('ginza', 'ぎんざ', 'Ginza', 'Ginza', '銀座'),
        W('ryuukou', 'りゅうこう', 'tren mode', 'trend, fashion', '流行'),
        W('saishin', 'さいしん', 'terbaru, mutakhir', 'latest', '最新'),
        W('shinise', 'しにせ', 'toko legendaris', 'long-established shop', '老舗'),
        W('kousou', 'こうそう', 'pencakar langit', 'high-rise', '高層'),
    ], kanji)
    s.pat('dake-no-koto-wa-aru', '〜だけのことはある',
          ('Pakai 〜だけのことはある untuk memuji bahwa hasilnya memang sepadan dengan reputasi atau usahanya.',
           'Use 〜だけのことはある to praise a result as truly worthy of its reputation or effort.'),
          ('Pakai だけのことはある sesudah kata benda atau kalimat untuk arti "pantas saja, sepadan"',
           'Use だけのことはある after a noun or clause to mean "worthy of …, no wonder"'),
          ('Sepadan reputasi', 'Worthy of its name'),
          ['sentan', 'miryoku', 'shibuya', 'ginza'], [
              ('{tokyo}は{shuto}の{town}だけのことはあります', 'Tokyo memang sepadan dengan namanya sebagai ibu kota.', 'Tokyo truly lives up to being the capital city.'),
              ('{shibuya}は{sentan}の{town}だけのことはあります', 'Tokyo bagian Shibuya memang sepadan sebagai kota terdepan.', 'The Shibuya area truly lives up to a cutting-edge town.'),
              ('{ginza}は{world-n}で{famous}なだけのことはあります', 'Distrik Ginza memang sepadan dengan ketenaran dunianya.', 'The Ginza district truly lives up to its world fame.'),
              ('この{shop}は{miryoku}が{many-a}だけのことはあります', 'Toko ini memang sepadan dengan daya tariknya yang besar.', 'This shop truly lives up to all of its appeal.'),
              ('{ginza}の{sentan}の{shop}は{ninki}があるだけのことはあります', 'Toko terdepan Ginza memang sepadan dengan popularitasnya.', 'The cutting-edge Ginza shop truly earns its popularity.'),
          ])
    s.pat('dake-mashi-da', '〜だけましだ',
          ('Pakai 〜だけましだ untuk merasa sedikit lega: "setidaknya masih mending begitu daripada lebih buruk".',
           'Use 〜だけましだ for mild relief: "at least it is better than something worse".'),
          ('Pakai だけましだ sesudah bentuk biasa untuk arti "setidaknya masih mending …"',
           'Use だけましだ after a plain clause to mean "at least better than nothing"'),
          ('Masih lebih mending', 'At least better'),
          ['akogareru', 'odoroku', 'ryuukou'], [
              ('{ryuukou}の{shop}は{expensive}けど、{station}に{near-a}だけましです', 'Toko tren itu mahal, tapi mending dekat stasiun.', 'The trendy shop is pricey, but at least near the station.'),
              ('{odoroku}ほど{busy}けど、{work-n}が{be-thing}だけましです', 'Sibuknya bikin terkejut, tapi mending masih ada kerja.', 'Shockingly busy, yet at least there is work to do.'),
              ('{akogareru}{ginza}の{room}は{narrow-a}けど、{quiet}なだけましです', 'Kamar impian di Ginza sempit, tapi mending tenang.', 'The longed-for Ginza room is small, yet at least quiet.'),
              ('{train}は{slow-a}けど、{shibuya}へ{go-v}だけましです', 'Keretanya lambat, tapi setidaknya masih ke Shibuya.', 'The train is slow, but at least it goes to Shibuya.'),
              ('{akogareru}{ryuukou}は{expensive}けど、{watch-v}だけましです', 'Tren impian itu mahal, tapi mending masih bisa dilihat.', 'The trendy look is costly, yet at least we can see it.'),
          ])
    s.pat('hodo-no-koto-dewa-nai', '〜ほどのことではない',
          ('Pakai 〜ほどのことではない untuk merendah atau menenangkan: "bukan hal besar sampai harus …".',
           'Use 〜ほどのことではない to downplay or reassure: "not a big enough deal to …".'),
          ('Pakai ほどのことではない sesudah kata kerja kamus untuk arti "tidak sampai perlu …"',
           'Use ほどのことではない after a dictionary verb to mean "not worth …"'),
          ('Bukan hal besar', 'Not a big deal'),
          ['junsui', 'saishin', 'shinise', 'kousou'], [
              ('{junsui}な{opinion-n}なので、{worry-n}するほどのことではありません', 'Karena pendapat murni, tidak perlu sampai khawatir.', 'Being a pure opinion, it is nothing to worry over.'),
              ('{kousou}{building}へ{climb-v}ほどのことではありません', 'Itu bukan hal besar sampai harus naik gedung tinggi.', 'It is not worth going up the high-rise building for.'),
              ('{shinise}の{price-n}は{worry-n}するほどのことではありません', 'Harga di toko legendaris bukan hal yang perlu dicemaskan.', 'Prices at the historic shop are nothing to worry about.'),
              ('{saishin}の{ryuukou}は{buy-v}ほどのことではありません', 'Tren terbaru itu bukan hal yang sampai harus dibeli.', 'The latest trend is not really worth buying right now.'),
              ('この{mondai}は{odoroku}ほどのことではありません', 'Masalah ini bukan hal besar sampai bikin terkejut.', 'This problem is not big enough to be surprised over.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Pengrajin Asakusa & Tradisi', 'Asakusa Artisans & Tradition'), [
        W('keishou', 'けいしょう', 'pewarisan', 'inheritance, succession', '継承'),
        W('meishou', 'めいしょう', 'maestro pengrajin', 'master craftsman', '名匠'),
        W('gijutsu', 'ぎじゅつ', 'teknologi, teknik', 'technology, skill', '技術'),
        W('kitaeru', 'きたえる', 'melatih keras', 'to forge, train', '鍛える'),
        W('tanren', 'たんれん', 'penempaan diri', 'rigorous training', '鍛錬'),
        W('yuuga', 'ゆうが', 'anggun', 'graceful, elegant', '優雅'),
        W('sumi-ink', 'すみ', 'tinta kaligrafi', 'ink stick', '墨'),
        W('koubou', 'こうぼう', 'bengkel seni', 'workshop, studio', '工房'),
        W('kougei', 'こうげい', 'kerajinan tangan', 'handicraft', '工芸'),
        W('shodou', 'しょどう', 'kaligrafi', 'calligraphy', '書道'),
        W('washi', 'わし', 'kertas Jepang', 'Japanese paper', '和紙'),
    ], kanji)
    s.pat('ni-hikikae', 'Nにひきかえ',
          ('Pakai Nにひきかえ untuk membandingkan dua hal yang keadaannya sangat bertolak belakang.',
           'Use Nにひきかえ to contrast two things whose states are starkly opposite.'),
          ('Pakai にひきかえ sesudah kata benda untuk arti "berbanding terbalik dengan …"',
           'Use にひきかえ after a noun to mean "in stark contrast to …"'),
          ('Bertolak belakang', 'In stark contrast'),
          ['keishou', 'meishou', 'koubou', 'kougei'], [
              ('{quiet}な{koubou}にひきかえ、{shibuya}はとても{lively}です', 'Berbanding terbalik dengan bengkel tenang, Shibuya sangat ramai.', 'In contrast to the quiet workshop, Shibuya is very lively.'),
              ('{old}{kougei}にひきかえ、{saishin}の{sentan}は{fast-a}です', 'Berbanding terbalik dengan kerajinan lama, teknologi baru cepat.', 'In contrast to old craft, cutting-edge tech is fast.'),
              ('{meishou}の{keishou}にひきかえ、{self}はまだ{benkyou}しています', 'Berbanding terbalik dengan pewarisan maestro, saya masih belajar.', 'In contrast to the master legacy, I am still learning.'),
              ('{last-year}にひきかえ、{this-year}の{asakusa}は{person}が{many-a}です', 'Berbanding terbalik dengan tahun lalu, Asakusa ramai tahun ini.', 'In contrast to last year, Asakusa is crowded this year.'),
              ('{shokunin}の{koubou}にひきかえ、{kousou}{building}は{wide-a}です', 'Berbanding terbalik dengan bengkel pengrajin, gedung itu luas.', 'In contrast to the artisan studio, the high-rise is wide.'),
          ])
    s.pat('to-wa-ie', '〜とはいえ',
          ('Pakai 〜とはいえ untuk mengakui satu fakta, lalu menyatakan kenyataan lain yang tak sesuai dugaan.',
           'Use 〜とはいえ to acknowledge one fact before stating a reality that runs counter to it.'),
          ('Pakai とはいえ sesudah kata benda atau bentuk biasa untuk arti "meskipun begitu …"',
           'Use とはいえ after a noun or plain clause to mean "even though …"'),
          ('Meskipun begitu', 'Even though'),
          ['gijutsu', 'kitaeru', 'tanren'], [
              ('{meishou}とはいえ、{sometimes}{shippai}することもあります', 'Meskipun seorang maestro, kadang bisa gagal juga.', 'Even though a master artisan, mistakes happen too.'),
              ('{gijutsu}が{good}とはいえ、{every-day}の{tanren}が{hitsuyou}です', 'Meskipun tekniknya bagus, penempaan tiap hari tetap perlu.', 'Even though the skill is good, daily training is needed.'),
              ('{hobby}とはいえ、{body}を{kitaeru}のは{tough-na}です', 'Meskipun sekadar hobi, melatih badan tetap berat.', 'Even though it is a hobby, training hard is tough.'),
              ('{spring}とはいえ、{asakusa}の{morning-t}はまだ{cold-weather}です', 'Meskipun musim semi, pagi di Asakusa masih dingin.', 'Even though it is spring, Asakusa mornings are cold.'),
              ('{kougei}の{tanren}は{difficult-a}とはいえ、{fun-a}です', 'Meskipun penempaan kerajinan sulit, rasanya menyenangkan.', 'Even though craft training is hard, it is still fun.'),
          ])
    s.pat('tsutsu-mo', 'V(ます)つつも',
          ('Pakai V(ます)つつも untuk bilang meski sadar atau melakukan sesuatu, kenyataannya berlawanan (resmi).',
           'Use V(ます)つつも to say that while knowing or doing something, one still acts otherwise (formal).'),
          ('Pakai つつも sesudah pangkal ます untuk arti "meskipun sadar / sambil tetap …"',
           'Use つつも after ます-stem to mean "even while …"'),
          ('Meskipun sambil', 'Even while'),
          ['yuuga', 'sumi-ink', 'shodou', 'washi'], [
              ('{worry-n}しつつも、{shodou}の{tanren}を{tsuzukeru-v}つもりです', 'Meskipun merasa cemas, saya berniat meneruskan latihan kaligrafi.', 'Even while worrying, I intend to keep practicing calligraphy.'),
              ('{doryoku}しつつも、{meishou}の{gijutsu}にはまだ{far-a}です', 'Meski terus berusaha, teknik saya masih jauh dari maestro.', 'Even while working hard, I am still far from the master.'),
              ('{sumi-ink}で{washi}に{write-v}のは{difficult-a}としりつつも、{effort-masu}', 'Meski tahu menulis di washi pakai tinta sulit, saya berusaha.', 'Knowing ink on washi is hard, I still try my best.'),
              ('{yuuga}な{shodou}に{akogareru}としりつつも、{hours-time}がありません', 'Meski tahu saya mendambakan kaligrafi anggun, tak ada waktu.', 'Though I admire graceful calligraphy, I lack time.'),
              ('{keishou}しつつも、{new}{washi}の{kougei}を{kangaemasu}', 'Sambil mewarisi tradisi, saya memikirkan kerajinan washi baru.', 'While inheriting tradition, I think of new washi crafts.'),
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
        W('sochi', 'そうち', 'perangkat alat', 'device, apparatus', '装置'),
        W('kaizou', 'かいぞう', 'modifikasi', 'modification', '改造'),
        W('shisaku', 'しさく', 'purwarupa', 'prototype', '試作'),
    ], kanji)
    s.pat('ni-taru', 'Nにたる',
          ('Pakai Nにたる / V(kamus)にたる untuk memuji sesuatu yang sungguh layak mendapat penilaian N.',
           'Use Nにたる / dict Vにたる to praise something as genuinely worthy of N.'),
          ('Pakai にたる sesudah kata benda atau kerja kamus untuk arti "layak untuk …"',
           'Use にたる after a noun or dictionary verb to mean "worthy of …"'),
          ('Layak untuk', 'Worthy of'),
          ['kihon', 'seimitsu', 'sekkei', 'akihabara'], [
              ('{meishou}の{story-n}は{listen-v}にたる{naiyou}です', 'Cerita sang maestro berisi hal yang layak didengar.', 'The master artisan story is well worth hearing.'),
              ('この{seimitsu}な{sekkei}は{kitai}にたる{gijutsu}です', 'Rancangan presisi ini adalah teknologi yang layak diharapkan.', 'This precision design is technology worthy of hope.'),
              ('{akihabara}の{machine-n}は{odoroku}にたる{sentan}です', 'Mesin di Akihabara adalah inovasi terdepan yang mengejutkan.', 'The Akihabara machine is cutting-edge and remarkable.'),
              ('{kare}の{kihon}{gijutsu}は{watch-v}にたるものです', 'Teknik dasar miliknya adalah sesuatu yang layak dilihat.', 'His foundational skill is truly worthy of seeing.'),
              ('{seimitsu}な{machine-n}の{sekkei}は{kitai}にたる{kekka}です', 'Desain mesin presisi itu adalah hasil yang layak diharapkan.', 'The precision machine design is a worthy result.'),
          ])
    s.pat('you-ni-mo-nai', 'V(よう)にも〜ない',
          ('Pakai V(よう)にも〜ない saat ingin melakukan V, tapi terhalang kendala sehingga tidak bisa.',
           'Use V(よう)にも〜ない when you want to do V, yet some obstacle makes it impossible.'),
          ('Pakai ようにも〜ない sesudah bentuk ajakan untuk arti "mau … pun tak bisa"',
           'Use ようにも〜ない after volitional form to mean "even if I try to …, I cannot"'),
          ('Mau … pun tak bisa', 'Cannot even if trying'),
          ['kokuban', 'kudou', 'buhin'], [
              ('{money}がなくて、{akihabara}へいこうにもいけません', 'Karena tak ada uang, mau pergi ke Akihabara pun tak bisa.', 'Without money, I cannot go to Akihabara even if I try.'),
              ('{buhin}がなくて、{machine-n}を{kudou}させようにもできません', 'Karena tak ada komponen, mau menggerakkan mesin pun tak bisa.', 'Without parts, I cannot drive the machine even if I try.'),
              ('{kokuban}が{small}ので、{buhin}の{setsumei}をしようにもできません', 'Papan tulisnya kecil, mau menjelaskan komponen pun tak bisa.', 'The blackboard is small, so I cannot explain parts at all.'),
              ('{hours-time}がなくて、{buhin}を{sekkei}しようにもできません', 'Karena tak ada waktu, mau merancang komponen pun tak bisa.', 'Without time, I cannot design parts even if I try.'),
              ('{kagi}を{wasurete}、{koubou}へはいろうにもはいれません', 'Karena lupa kunci, mau masuk bengkel pun tidak bisa.', 'Forgetting the key, I cannot enter the studio at all.'),
          ])
    s.pat('ni-wa-oyobanai', 'V(kamus)にはおよばない',
          ('Pakai Vにはおよばない untuk "tidak perlu sampai V", atau Nにはおよばない untuk "tak sebanding dengan N".',
           'Use Vにはおよばない for "no need to go so far as V", or Nにはおよばない for "no match for N".'),
          ('Pakai にはおよばない sesudah kata kerja kamus atau benda untuk arti "tidak perlu / tak sebanding"',
           'Use にはおよばない after a dictionary verb or noun to mean "no need / no match for"'),
          ('Tak perlu sampai', 'No need to / no match'),
          ['sokutei', 'sochi', 'kaizou', 'shisaku'], [
              ('{self}の{sekkei}は{meishou}の{gijutsu}にはおよびません', 'Rancangan saya masih tak sebanding dengan teknik maestro.', 'My design is no match for the master craftsman skill.'),
              ('{shisaku}の{sokutei}は{worry-n}するにはおよびません', 'Pengukuran purwarupa itu tidak perlu sampai dikhawatirkan.', 'There is no need to worry over prototype measurements.'),
              ('{sochi}の{kaizou}は{akihabara}へ{go-v}にはおよびません', 'Untuk modifikasi alat, tidak perlu sampai ke Akihabara.', 'There is no need to go to Akihabara to modify the device.'),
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
    ], kanji)
    s.pat('ue-de-wa', 'Nのうえでは',
          ('Pakai Nのうえでは untuk menyatakan hal yang berlaku di atas kertas, menurut aturan, atau secara teori.',
           'Use Nのうえでは for what holds on paper, by the rules, or in theory.'),
          ('Pakai のうえでは sesudah kata benda untuk arti "di atas kertas / secara …"',
           'Use のうえでは after a noun to mean "on paper / in terms of …"'),
          ('Secara teori', 'On paper / in terms of'),
          ['shippitsu', 'senmon', 'kennin', 'marunouchi'], [
              ('{keikaku}のうえでは、{marunouchi}の{work-n}は{tomorrow}{end-masu}', 'Di atas kertas, pekerjaan Marunouchi selesai besok.', 'On paper, the Marunouchi work finishes tomorrow.'),
              ('{senmon}の{chishiki}のうえでは、この{sekkei}が{good}です', 'Secara pengetahuan keahlian, rancangan ini bagus.', 'In terms of specialist knowledge, this design is good.'),
              ('{rule-n}のうえでは、{kennin}は{mondai}がありません', 'Menurut aturan, rangkap jabatan tidak ada masalah.', 'Under the rules, a concurrent post is no problem.'),
              ('{shippitsu}のうえでは、{kihon}の{chishiki}が{taisetsu}です', 'Dalam hal penulisan karya, pengetahuan dasar itu penting.', 'In terms of writing, basic knowledge is important.'),
              ('{yotei}のうえでは、{marunouchi}の{meeting-n}は{noon}に{begin-masu}', 'Menurut jadwal, rapat Marunouchi dimulai siang hari.', 'According to schedule, the Marunouchi meeting starts at noon.'),
          ])
    s.pat('ue-wa', 'V(た)うえは',
          ('Pakai V(た)うえは untuk tekad kuat: "karena sudah terlanjur V, maka harus …".',
           'Use V(た)うえは for firm resolve: "now that V has happened, I must …".'),
          ('Pakai うえは sesudah bentuk た untuk arti "karena sudah …, maka harus …"',
           'Use うえは after た-form to mean "now that …, I must …"'),
          ('Karena sudah', 'Now that it is done'),
          ['shoushin', 'houshin', 'senryaku'], [
              ('{kennin}を{kimeta}うえは、{seiippai}{work-masu}', 'Karena sudah memutuskan rangkap jabatan, aku bekerja keras.', 'Now that I chose a dual post, I will work my hardest.'),
              ('{shoushin}したうえは、{sekinin}をもって{effort-masu}', 'Karena sudah naik jabatan, aku berusaha penuh tanggung jawab.', 'Now that I got promoted, I will work responsibly.'),
              ('{new}{houshin}を{kimeta}うえは、{senryaku}を{keep-rule}つもりです', 'Karena sudah menentukan arah baru, kita ikuti strateginya.', 'Now that we set the policy, we intend to keep it.'),
              ('{shippitsu}を{promise-n}したうえは、{end-v}まで{write-masu}', 'Karena sudah berjanji menulis karya, kutulis sampai tuntas.', 'Now that I promised to write, I will finish writing it.'),
              ('{tokyo}へ{kita-plain}うえは、{senmon}の{gijutsu}を{kitaeru}つもりです', 'Karena sudah datang ke Tokyo, aku tempa keahlianku.', 'Now that I came to Tokyo, I intend to hone my skill.'),
          ])
    s.pat('koto-ni-wa-naranai', '〜ことにはならない',
          ('Pakai 〜ことにはならない untuk meluruskan logika: "hanya karena begitu, bukan berarti …".',
           'Use 〜ことにはならない to correct a logical leap: "just doing that does not mean …".'),
          ('Pakai ことにはならない sesudah bentuk biasa untuk arti "bukan berarti …"',
           'Use ことにはならない after a plain clause to mean "does not amount to …"'),
          ('Bukan berarti', 'Does not mean'),
          ['saiketsu', 'tochou', 'shinjuku', 'gyousei'], [
              ('{houshin}を{kimeta}だけでは、{mondai}が{owatta}ことにはなりません', 'Hanya menentukan arah, bukan berarti masalah sudah selesai.', 'Just setting a policy does not mean the problem is over.'),
              ('{tochou}へ{go-ta}だけでは、{gyousei}を{rikai}したことにはなりません', 'Hanya pergi ke Balai Kota, bukan berarti paham administrasi.', 'Just visiting City Hall does not mean grasping administration.'),
              ('{shoushin}しただけでは、{seikou}したことにはなりません', 'Hanya karena naik jabatan, bukan berarti sudah sukses.', 'Just getting promoted does not amount to full success.'),
              ('{shinjuku}の{tochou}で{speak-ta}だけでは、{saiketsu}したことにはなりません', 'Hanya bicara di Balai Kota Shinjuku, bukan berarti diputuskan.', 'Just talking at Shinjuku City Hall is not a formal ruling.'),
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
        W('shorui', 'しょるい', 'dokumen berkas', 'documents', '書類'),
        W('hyouka', 'ひょうか', 'evaluasi, penilaian', 'evaluation', '評価'),
        W('jinjibu', 'じんじぶ', 'bagian SDM', 'HR department', '人事部'),
        W('shigan', 'しがん', 'lamaran, pendaftaran', 'application', '志願'),
        W('kijun', 'きじゅん', 'standar acuan', 'standard, criteria', '基準'),
    ], kanji)
    s.pat('to-shite-wa', 'Nとしては',
          ('Pakai Nとしては untuk menyatakan sikap, penilaian, atau harapan dari posisi sebagai N.',
           'Use Nとしては to express an attitude, view, or hope from the standpoint of N.'),
          ('Pakai としては sesudah kata benda untuk arti "sebagai … / dari posisi …"',
           'Use としては after a noun to mean "from the standpoint of …"'),
          ('Dari posisi', 'As / standpoint'),
          ['saiyou', 'sentaku-choice', 'shorui', 'jinjibu'], [
              ('{company}としては、{senmon}の{chishiki}が{be-thing}{person}が{want-thing}です', 'Sebagai perusahaan, kami menginginkan orang berkeahlian khusus.', 'As a company, we want people with specialist knowledge.'),
              ('{jinjibu}としては、{saiyou}の{shimekiri}を{keep-rule}べきです', 'Sebagai bagian SDM, kami wajib menjaga tenggat perekrutan.', 'As the HR department, we must keep the hiring deadline.'),
              ('{self}としては、この{sentaku-choice}がいちばん{good}と{think-masu}', 'Dari posisi saya, pilihan ini saya rasa yang terbaik.', 'For my part, I think this choice is the best one.'),
              ('{jinjibu}としては、{saiyou}の{shorui}を{teinei}に{watch-masu}', 'Sebagai bagian SDM, kami memeriksa berkas rekrutmen dengan teliti.', 'As the HR department, we review hiring documents carefully.'),
              ('{student}としては、{shorui}の{prep-n}が{tough-na}です', 'Sebagai mahasiswa, persiapan berkas terasa cukup berat.', 'As a student, preparing the documents is quite tough.'),
          ])
    s.pat('ni-shitara', 'Nにしたら',
          ('Pakai Nにしたら untuk membayangkan perasaan atau pandangan jika berada di posisi orang N.',
           'Use Nにしたら to imagine how something feels from person N point of view.'),
          ('Pakai にしたら sesudah orang untuk arti "bagi … / kalau jadi …"',
           'Use にしたら after a person to mean "from … point of view"'),
          ('Kalau jadi', 'From their view'),
          ['hyouban', 'hihan', 'hyouka'], [
              ('{shain}にしたら、{hihan}より{good}{hyouka}が{ureshii}です', 'Bagi karyawan, evaluasi baik lebih menyenangkan daripada kritik.', 'To an employee, good evaluation feels better than criticism.'),
              ('{ryoushin}にしたら、{child}の{sentaku-choice}が{worry-n}です', 'Bagi orang tua, pilihan anak selalu jadi bahan khawatir.', 'From parents view, a child choice is a real worry.'),
              ('{student}にしたら、{saiyou}の{exam-n}は{difficult-a}です', 'Bagi mahasiswa, ujian perekrutan terasa sangat sulit.', 'From a student view, the hiring exam feels difficult.'),
              ('{boss}にしたら、{company}の{hyouban}がいちばん{taisetsu}です', 'Bagi direktur, reputasi perusahaan adalah yang terpenting.', 'To the company president, reputation matters most of all.'),
              ('{jinjibu}の{person}にしたら、{teinei}な{hyouka}が{tough-na}です', 'Bagi staf SDM, penilaian yang teliti tidaklah mudah.', 'To HR staff, making careful evaluations is not easy.'),
          ])
    s.pat('kara-iu-to', 'Nからいうと',
          ('Pakai Nからいうと untuk menilai sesuatu dilihat dari sudut atau patokan N.',
           'Use Nからいうと to judge something from the standpoint or criterion of N.'),
          ('Pakai からいうと sesudah kata benda untuk arti "dilihat dari segi …"',
           'Use からいうと after a noun to mean "speaking in terms of …"'),
          ('Dilihat dari segi', 'Speaking in terms of'),
          ['mejirushi', 'shomei', 'shigan', 'kijun'], [
              ('{kijun}からいうと、この{shigan}{shorui}は{good}です', 'Dilihat dari standar, berkas lamaran ini sudah bagus.', 'By the criteria, this application document is good.'),
              ('{hyouban}からいうと、{marunouchi}の{company}は{ninki}があります', 'Dilihat dari reputasinya, perusahaan Marunouchi itu populer.', 'Judging by reputation, the Marunouchi firm is popular.'),
              ('{mejirushi}からいうと、{tochou}は{shinjuku}の{near}にあります', 'Dilihat dari patokannya, Balai Kota dekat dari Shinjuku.', 'By landmarks, City Hall is right near Shinjuku.'),
              ('{experience}からいうと、{shomei}を{kakunin-suru}ことが{taisetsu}です', 'Dilihat dari pengalaman, memeriksa tanda tangan itu penting.', 'From experience, verifying the signature is important.'),
              ('{kijun}からいうと、{shigan}の{shimekiri}は{tomorrow}までです', 'Menurut standar aturan, tenggat lamaran sampai besok.', 'By the rules, the application deadline is tomorrow.'),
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
        W('gimu', 'ぎむ', 'kewajiban', 'duty, obligation', '義務'),
        W('seido', 'せいど', 'sistem aturan', 'system, institution', '制度'),
        W('houritsu', 'ほうりつ', 'undang-undang', 'law', '法律'),
    ], kanji)
    s.pat('kara-mireba', 'Nからみれば',
          ('Pakai Nからみれば untuk menilai suatu hal bila dilihat dari sudut pandang N.',
           'Use Nからみれば to evaluate something when viewed from N perspective.'),
          ('Pakai からみれば sesudah kata benda untuk arti "bila dilihat dari …"',
           'Use からみれば after a noun to mean "seen from the perspective of …"'),
          ('Bila dilihat dari', 'Seen from'),
          ['kenpou', 'jouyaku', 'houritsu', 'houtei'], [
              ('{foreigner}からみれば、{japan}の{houritsu}は{interesting}です', 'Dilihat dari orang asing, undang-undang Jepang itu menarik.', 'From a foreigner view, Japanese law is interesting.'),
              ('{kenpou}からみれば、{kenri}と{sekinin}はどちらも{taisetsu}です', 'Dilihat dari konstitusi, hak dan tanggung jawab sama penting.', 'From the constitution view, rights and duties both matter.'),
              ('{world-n}の{jouyaku}からみれば、{kyouryoku}が{hitsuyou}です', 'Dilihat dari perjanjian dunia, kerja sama sangat perlu.', 'Seen from world treaties, cooperation is necessary.'),
              ('{houtei}の{person}からみれば、{jijitsu}を{kakunin-suru}ことが{taisetsu}です', 'Dilihat dari orang ruang sidang, mengecek fakta itu penting.', 'From courtroom staff view, checking facts is essential.'),
              ('{houritsu}からみれば、この{mondai}は{houtei}が{hitsuyou}です', 'Dilihat dari undang-undang, masalah ini perlu ruang sidang.', 'From a legal view, this issue requires a courtroom.'),
          ])
    s.pat('wo-tsuujite', 'Nをつうじて',
          ('Pakai Nをつうじて untuk "melalui perantara N" atau "sepanjang rentang waktu N".',
           'Use Nをつうじて for "through medium N" or "throughout time period N".'),
          ('Pakai をつうじて sesudah kata benda untuk arti "melalui / sepanjang …"',
           'Use をつうじて after a noun to mean "through / throughout …"'),
          ('Melalui / sepanjang', 'Through / throughout'),
          ['soshou', 'bengo', 'saiban'], [
              ('{ichinen}をつうじて、{tokyo}は{kankoukyaku}が{many-a}です', 'Sepanjang satu tahun, Tokyo selalu ramai wisatawan.', 'Throughout the whole year, Tokyo has many tourists.'),
              ('{saiban}をつうじて、{kenpou}の{taisetsu}さが{understand-masu}', 'Melalui persidangan, pentingnya konstitusi jadi dipahami.', 'Through the trial, the value of the constitution is clear.'),
              ('{soshou}をつうじて、{bengo}の{work-n}を{shirabemashita}', 'Melalui gugatan hukum, saya meneliti tugas pembelaan.', 'Through the lawsuit, I looked into legal defense work.'),
              ('{jouyaku}をつうじて、{world-n}の{country}と{kyouryoku}します', 'Melalui perjanjian internasional, negara-negara bekerja sama.', 'Through treaties, countries of the world cooperate.'),
              ('{bengo}の{experience}をつうじて、{houritsu}を{learn-masu}', 'Melalui pengalaman pembelaan, saya belajar undang-undang.', 'Through defense experience, I learn about the law.'),
          ])
    s.pat('ni-itaru-made', 'Nにいたるまで',
          ('Pakai Nにいたるまで untuk rentang yang menyeluruh hingga hal terkecil atau terjauh sekalipun.',
           'Use Nにいたるまで for a thorough scope reaching all the way down to small details.'),
          ('Pakai にいたるまで sesudah kata benda untuk arti "hingga sampai ke …"',
           'Use にいたるまで after a noun to mean "all the way down to …"'),
          ('Hingga sampai ke', 'All the way to'),
          ['hogo', 'jisshi', 'gimu', 'seido'], [
              ('{kenpou}から{chiisana}{kisoku}にいたるまで、よく{shirabemasu}', 'Dari konstitusi hingga aturan kecil, saya periksa baik-baik.', 'From the constitution down to minor rules, I check all.'),
              ('{saiban}の{prep-n}から{jisshi}にいたるまで、{teinei}に{do-mashita}', 'Dari persiapan sidang hingga pelaksanaan, dilakukan teliti.', 'From trial prep to implementation, it was done carefully.'),
              ('{prohibited}の{rule-n}から{hogo}の{seido}にいたるまで{understand-masu}', 'Dari aturan larangan hingga sistem perlindungan, saya paham.', 'From ban rules to protection systems, I understand all.'),
              ('{kenri}から{gimu}にいたるまで、{houritsu}に{write-te}あります', 'Dari hak hingga kewajiban, semuanya tertulis di undang-undang.', 'From rights down to duties, all is written in the law.'),
              ('{jouyaku}の{naiyou}から{shomei}にいたるまで、{all-n}{watch-masu}', 'Dari isi perjanjian hingga tanda tangan, saya cek semua.', 'From treaty terms down to signatures, I inspect it all.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Lingkungan & Alam Kota', 'Environment & Urban Nature'), [
        W('hozen', 'ほぜん', 'pelestarian', 'preservation', '保全'),
        W('shigen', 'しげん', 'sumber daya', 'resources', '資源'),
        W('junkan', 'じゅんかん', 'sirkulasi, daur', 'circulation, cycle', '循環'),
        W('saisei', 'さいせい', 'daur ulang, pemulihan', 'recycling, regeneration', '再生'),
        W('haiki', 'はいき', 'pembuangan limbah', 'disposal', '廃棄'),
        W('sakujo', 'さくじょ', 'penghapusan data', 'deletion, removal', '削除'),
        W('haishutsu', 'はいしゅつ', 'emisi, pembuangan', 'emission', '排出'),
        W('ondanka', 'おんだんか', 'pemanasan global', 'global warming', '温暖化'),
        W('setsuden', 'せつでん', 'hemat listrik', 'power saving', '節電'),
        W('shizen', 'しぜん', 'alam', 'nature', '自然'),
        W('shokubutsu', 'しょくぶつ', 'tumbuhan', 'plants', '植物'),
    ], kanji)
    s.pat('shidai-de', 'Nしだいで',
          ('Pakai Nしだいで untuk bilang hasil akhirnya bergantung sepenuhnya pada faktor N.',
           'Use Nしだいで to say the final outcome depends entirely on factor N.'),
          ('Pakai しだいで sesudah kata benda untuk arti "tergantung pada …"',
           'Use しだいで after a noun to mean "depending on …"'),
          ('Tergantung pada', 'Depending on'),
          ['hozen', 'shigen', 'junkan', 'shizen'], [
              ('{minna}の{doryoku}しだいで、{kankyou}は{pretty}に{naru-masu}', 'Tergantung usaha semua orang, lingkungan bisa jadi bersih.', 'Depending on everyone effort, the environment gets clean.'),
              ('{junkan}の{seido}しだいで、{tokyo}の{town}は{pretty}になります', 'Tergantung sistem daur, kota Tokyo menjadi lebih bersih.', 'Depending on the cycle system, Tokyo becomes cleaner.'),
              ('{shigen}の{hozen}しだいで、{mirai}の{shizen}が{kawarimasu}', 'Tergantung pelestarian sumber daya, alam masa depan berubah.', 'Depending on resource preservation, future nature changes.'),
              ('{hozen}の{houshin}しだいで、{shizen}の{hogo}が{seikou}します', 'Tergantung kebijakan pelestarian, perlindungan alam sukses.', 'Depending on preservation policy, nature protection works.'),
              ('{tenki}しだいで、{park}の{yotei}が{kawarimasu}', 'Tergantung cuaca, rencana di taman bisa berubah.', 'Depending on the weather, the park schedule changes.'),
          ])
    s.pat('yue-ni', 'Nゆえに',
          ('Pakai Nゆえに untuk sebab resmi atau puitis: "oleh karena N / disebabkan oleh N".',
           'Use Nゆえに for a formal or literary cause: "because of N / on account of N".'),
          ('Pakai ゆえに sesudah kata benda untuk arti "oleh karena … (resmi)"',
           'Use ゆえに after a noun to mean "because of … (formal)"'),
          ('Oleh karena (resmi)', 'Because of (formal)'),
          ['saisei', 'haiki', 'ondanka'], [
              ('{ondanka}ゆえに、{summer}の{tokyo}はとても{hot-weather}です', 'Oleh karena pemanasan global, musim panas Tokyo amat terik.', 'Due to global warming, summer in Tokyo is very hot.'),
              ('{shigen}の{hozen}ゆえに、{saisei}の{gijutsu}が{taisetsu}です', 'Oleh karena pelestarian sumber daya, daur ulang penting.', 'For resource preservation, recycling technology matters.'),
              ('{haiki}の{mondai}ゆえに、{new}{houritsu}を{jisshi}します', 'Oleh karena masalah limbah, undang-undang baru dijalankan.', 'Due to disposal issues, a new law is implemented.'),
              ('{saisei}の{doryoku}ゆえに、{shizen}の{junkan}が{tsuzuku}でしょう', 'Oleh karena usaha pemulihan, siklus alam akan berlanjut.', 'Due to regeneration efforts, nature cycles will go on.'),
              ('{ondanka}ゆえに、{rain}の{hi-day}が{fuemashita}', 'Oleh karena pemanasan global, hari hujan bertambah banyak.', 'Because of global warming, rainy days have increased.'),
          ])
    s.pat('ni-kagiru', 'Nにかぎる',
          ('Pakai Nにかぎる / V(kamus)にかぎる untuk pendapat tegas: "paling mantap memang …".',
           'Use Nにかぎる / dict Vにかぎる for a strong personal recommendation: "nothing beats …".'),
          ('Pakai にかぎる sesudah kata benda atau kerja kamus untuk arti "paling mantap …"',
           'Use にかぎる after a noun or dictionary verb to mean "nothing beats …"'),
          ('Paling mantap', 'Nothing beats'),
          ['sakujo', 'haishutsu', 'setsuden', 'shokubutsu'], [
              ('{cold-weather}{hi-day}は、{onsen}に{enter-v}にかぎります', 'Di hari dingin, paling mantap memang berendam onsen.', 'On a cold day, nothing beats soaking in a hot spring.'),
              ('{haishutsu}をへらすには、{every-day}の{setsuden}にかぎります', 'Untuk menekan emisi, paling mantap hemat listrik tiap hari.', 'To cut emissions, nothing beats saving power daily.'),
              ('{tsukareta}{toki}は、{shokubutsu}の{park}を{walk-v}にかぎります', 'Saat lelah, paling mantap jalan santai di taman tumbuhan.', 'When tired, nothing beats walking in a plant park.'),
              ('{old}{shorui}は、{sakujo}するにかぎります', 'Untuk berkas lama, paling mantap langsung dihapus saja.', 'For old files, nothing beats deleting them right away.'),
              ('{hot-weather}{summer}は、{cold}{water}を{drink-v}にかぎります', 'Saat musim panas terik, paling mantap minum air dingin.', 'In hot summer, nothing beats drinking cold water.'),
          ])
    return s.build()
