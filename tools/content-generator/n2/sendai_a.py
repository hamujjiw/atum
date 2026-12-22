"""Sendai (N2) Paw sumber 1–8: Jalan Aoba, pabrik sake, gyutan, Matsushima, langit & musim, Kastil Aoba, arsitektur, Zao.

CARRIER_MAP (60 kanji untuk kanji_sendai.py):
  s1: 仙(sendai, せん, s1), 杉(sugi, すぎ, s1), 祈(inoru, いの, s1), 尊(toutoi, とうと, s1),
      周(isshuu, しゅう, s1), 創(sougyou, そう, s1), 製(seizou, せい, s1), 誇(hokoru, ほこ, s1)
  s2: 蔵(kura, くら, s2), 醸(jouzou, じょう, s2), 酔(you-v, よ, s2), 瓶(bin-bottle, びん, paw-75),
      酢(su-vinegar, す, s2), 粉(kona, こな, s2), 糖(toubun, とう, s2)
  s3: 舌(shitazawari, した, s3), 炭(sumibi, すみ, s3), 炉(robata, ろ, s3), 漬(tsukemono, つ, s3),
      鉢(kobachi, ばち, s3), 盆(chabon, ぼん, s3), 厚(atsugiri, あつ, s3), 薄(usui, うす, s3)
  s4: 浪(harou, ろう, s4), 浅(asai, あさ, s4), 底(kaitei, てい, s4), 宝(takaramono, たから, s4),
      玉(tama-gem, たま, s4), 珠(shinju, じゅ, s4), 珍(mezurashii, めずら, s4)
  s5: 霜(shimo, しも, s5), 嵐(arashi, あらし, paw-83), 虹(niji, にじ, paw-114), 溶(tokasu, と, s5),
      暦(koyomi, こよみ, s5), 宵(yoizora, よい, s5), 陰(hikage, かげ, s5), 瞬(shunkan, しゅん, s5)
  s6: 剣(touken, けん, s6), 刀(katana, かたな, s6), 弓(yumi, ゆみ, s6), 矢(ya-arrow, や, s6),
      旗(hata, はた, s6), 陣(shutsujin, じん, s6), 兵(heishi, へい, s6)
  s7: 棟(bettou, とう, s7), 廊(rouka, ろう, s7), 床(yuka, ゆか, s7), 垣(kakine, かき, s7),
      塀(hei, へい, s7), 棚(tana, たな, paw-207), 袖(sode, そで, paw-206), 帯(obi, おび, s7)
  s8: 絹(kinuito, きぬ, s8), 毛(ke-fur, け, s8), 角(shikanotsuno, つの, s8), 爪(tsume, つめ, s8),
      巣(torinosu, す, s8), 鹿(deer, しか, paw-25), 熊(kuma, くま, s8)
"""
from n4.common import N4_KNOWN, n4_word as W
from n3.srcpaw import SrcPaw

FIRST = 241


class _SendaiPaw(SrcPaw):
    """Kata lama (N5–N2 Tokyo) boleh ditulis di daftar kata langkah; yang dikenalkan hanya kata baru Sendai."""

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        words = [w for w in words if w in self.keys or w not in N4_KNOWN]
        super().pat(key, title, reason, body, step_title, words, lines, writes)


def _src(number, title, words, kanji):
    return _SendaiPaw(number, title, words, kanji, first=FIRST)


def s1(kanji):
    s = _src(1, ('Tiba di Sendai & Jalan Aoba', 'Arriving in Sendai & Aoba-dori'), [
        W('sendai', 'せんだい', 'Sendai', 'Sendai', '仙台'),
        W('aoba', 'あおば', 'Aoba, daun muda hijau', 'Aoba, fresh green leaves', '青葉'),
        W('sugi', 'すぎ', 'pohon cedar Jepang', 'Japanese cedar', '杉'),
        W('inoru', 'いのる', 'berdoa, memohon', 'to pray', '祈る'),
        W('sougyou', 'そうぎょう', 'pendirian usaha', 'founding of a business', '創業'),
        W('hokoru', 'ほこる', 'membanggakan', 'to take pride in', '誇る'),
        W('tohoku', 'とうほく', 'Tohoku (wilayah timur laut)', 'Tohoku (northeast region)', '東北'),
        W('toutoi', 'とうとい', 'mulia, sangat berharga', 'noble, precious', '尊い'),
        W('isshuu', 'いっしゅう', 'satu putaran penuh', 'one full lap, circuit', '一周'),
        W('seizou', 'せいぞう', 'pembuatan, produksi', 'manufacturing, production', '製造'),
        W('inori', 'いのり', 'doa, permohonan', 'prayer', '祈り'),
        W('suginamiki', 'すぎなみき', 'deretan pohon cedar', 'cedar-lined avenue', '杉並木'),
        W('miyagi', 'みやぎ', 'Prefektur Miyagi', 'Miyagi Prefecture', '宮城'),
        W('aobayama', 'あおばやま', 'Gunung Aoba', 'Mt. Aoba', '青葉山'),
        W('hirosegawa', 'ひろせがわ', 'Sungai Hirose', 'Hirose River', '広瀬川'),
        W('souritsu', 'そうりつ', 'pembentukan lembaga', 'establishment, founding', '創立'),
        W('seihou', 'せいほう', 'metode pembuatan', 'production method', '製法'),
        W('hokorashii', 'ほこらしい', 'penuh rasa bangga', 'proud, pride-worthy', '誇らしい'),
    ], kanji)
    s.pat('to-iu-mono-wa', 'Nというものは',
          ('Pakai Nというものは untuk menyampaikan sifat hakiki atau kebenaran umum tentang N.',
           'Use Nというものは to state the true nature or a general truth about N.'),
          ('Pakai というものは sesudah kata benda untuk arti "yang namanya … itu …"',
           'Use というものは after a noun to mean "what is called … / by nature, …"'),
          ('Hakikat suatu hal', 'By nature'),
          ['sendai', 'aoba', 'sugi', 'inoru', 'sougyou', 'hokoru'], [
              ('{dentou}というものは{long}{hours-time}をかけて{守る:まもる}ものです', 'Yang namanya tradisi dijaga dalam waktu lama.', 'Tradition is something guarded over long years.'),
              ('{sougyou}というものは{doryoku}と{kufuu}からうまれます', 'Yang namanya mendirikan usaha lahir dari kerja keras dan ide.', 'Founding a business grows from effort and ideas.'),
              ('{old}{sugi}というものは{quiet}な{chikara}をもっています', 'Pohon cedar tua itu punya kekuatan yang tenang.', 'Old Japanese cedar holds a quiet kind of power.'),
              ('{aoba}というものは{person}の{kokoro}を{odayaka}にします', 'Daun muda hijau itu membuat hati terasa tenang.', 'Fresh green leaves make the human heart feel calm.'),
              ('{bunka}というものは{chiiki}の{person}がそだてるものです', 'Yang namanya budaya dirawat oleh warga setempat.', 'Culture is something that local people nurture.'),
          ])
    s.pat('to-ie-domo', 'Nといえども',
          ('Pakai Nといえども untuk menyatakan "meskipun N" dalam nada tegas atau resmi.',
           'Use Nといえども to mean "even though it is N" in a firm or formal tone.'),
          ('Pakai といえども sesudah kata benda untuk arti "sekalipun … / walau …"',
           'Use といえども after a noun to mean "even … / although …"'),
          ('Sekalipun demikian', 'Even though'),
          ['tohoku', 'toutoi', 'isshuu', 'seizou', 'inori', 'suginamiki'], [
              ('{tohoku}といえども、{summer}の{noon}は{hot-weather}です', 'Walau di Tohoku, siang musim panas tetap panas.', 'Even in Tohoku, summer afternoons are hot.'),
              ('{spring}といえども、{sendai}の{morning-t}は{cold-weather}です', 'Walau sudah musim semi, pagi di Sendai tetap dingin.', 'Even though it is spring, Sendai mornings are cold.'),
              ('{shokunin}といえども、{every-day}の{practice-n}が{taisetsu}です', 'Sekalipun perajin, latihan tiap hari tetap penting.', 'Even for artisans, daily practice matters much.'),
              ('{sugi}といえども、{strong-a}{wind}にまけることがあります', 'Sekalipun cedar, kadang kalah oleh angin kuat.', 'Even cedar trees can yield to strong winds.'),
              ('{famous}な{shop}といえども、{seizou}は{teinei}にします', 'Walau toko terkenal, produksinya tetap teliti.', 'Even famous shops handle production with care.'),
          ])
    s.pat('ni-itatte-wa', 'Nにいたっては',
          ('Pakai Nにいたっては untuk menyoroti N sebagai contoh yang paling mencolok atau ekstrem.',
           'Use Nにいたっては to single out N as the most striking or extreme example.'),
          ('Pakai にいたっては sesudah kata benda untuk arti "apalagi kalau soal …"',
           'Use にいたっては after a noun to mean "when it comes to … (even more so)"'),
          ('Apalagi soal', 'When it comes to'),
          ['miyagi', 'aobayama', 'hirosegawa', 'souritsu', 'seihou', 'hokorashii'], [
              ('{sendai}は{cold-weather}ですが、{aobayama}にいたっては{snow}がのこります', 'Sendai dingin, apalagi Gunung Aoba masih bersalju.', 'Sendai is cold, and Mt. Aoba still keeps snow.'),
              ('{suginamiki}は{quiet}ですが、{morning-t}にいたっては{bird}の{koe}だけです', 'Deret cedar tenang, apalagi pagi hanya suara burung.', 'Cedar avenue is quiet; mornings have only birds.'),
              ('{miyagi}の{rice}は{delicious}ですが、{this-n}{seihou}にいたっては{tokubetsu}です', 'Beras Miyagi enak, apalagi cara buat ini istimewa.', 'Miyagi rice is tasty; this method is special.'),
              ('{aoba}は{pretty}ですが、{hirosegawa}にいたっては{subarashii}です', 'Aoba indah, apalagi Sungai Hirose amat memukau.', 'Aoba is pretty, and Hirose River is splendid.'),
              ('{this-n}{shop}は{old}ですが、{souritsu}にいたってはひゃくねんまえです', 'Toko ini tua, apalagi pendiriannya seratus tahun lalu.', 'This shop is old; it opened a hundred years ago.'),
          ])
    return s.build()


def s2(kanji):
    s = _src(2, ('Pabrik Sake & Fermentasi Tohoku', 'Sake Brewery & Tohoku Pantry'), [
        W('sakagura', 'さかぐら', 'pabrik sake tradisional', 'sake brewery', '酒蔵'),
        W('jouzou', 'じょうぞう', 'pembuatan sake, fermentasi', 'brewing, fermentation', '醸造'),
        W('you-v', 'よう', 'mabuk (alkohol)', 'to get drunk', '酔う'),
        W('binzume', 'びんづめ', 'kemasan botol', 'bottling, bottled', '瓶詰'),
        W('su-vinegar', 'す', 'cuka', 'vinegar', '酢'),
        W('kona', 'こな', 'tepung, bubuk', 'flour, powder', '粉'),
        W('toubun', 'とうぶん', 'kadar gula', 'sugar content', '糖分'),
        W('kura', 'くら', 'gudang tradisional', 'storehouse, cellar', '蔵'),
        W('jizake', 'じざけ', 'sake khas daerah', 'local sake', '地酒'),
        W('kamosu', 'かもす', 'menyeduh sake, memunculkan', 'to brew, evoke', '醸す'),
        W('jukusei', 'じゅくせい', 'pematangan (rasa/sake)', 'aging, maturation', '熟成'),
        W('komeko', 'こめこ', 'tepung beras', 'rice flour', '米粉'),
        W('komezu', 'こめず', 'cuka beras', 'rice vinegar', '米酢'),
        W('komugiko', 'こむぎこ', 'tepung terigu', 'wheat flour', '小麦粉'),
        W('miso', 'みそ', 'pasta miso', 'miso paste'),
        W('shouyu', 'しょうゆ', 'kecap asin Jepang', 'soy sauce'),
        W('shinshu', 'しんしゅ', 'sake panen baru', 'new-season sake', '新酒'),
        W('amazake', 'あまざけ', 'minuman beras manis', 'sweet fermented sake', '甘酒'),
        W('shikomi', 'しこみ', 'persiapan bahan olahan', 'preparation, brewing batch', '仕込み'),
    ], kanji)
    s.pat('wo-ki-ni', 'Nをきに',
          ('Pakai Nをきに saat menjadikan peristiwa atau tonggak N sebagai titik awal perubahan.',
           'Use Nをきに when taking a milestone or event N as the turning point for a change.'),
          ('Pakai をきに sesudah kata benda untuk arti "dengan … sebagai momentum"',
           'Use をきに after a noun to mean "taking … as an opportunity / turning point"'),
          ('Sebagai momentum', 'As a turning point'),
          ['sakagura', 'jouzou', 'you-v', 'binzume', 'su-vinegar', 'kona', 'toubun'], [
              ('{sendai}への{hikkoshi}をきに、{sakagura}をたずねました', 'Saat pindah ke Sendai, saya mengunjungi pabrik sake.', 'Taking my move to Sendai, I visited a brewery.'),
              ('{tohoku}{travel}をきに、{osake}の{jouzou}をまなびました', 'Saat wisata Tohoku, saya belajar pembuatan sake.', 'Taking the Tohoku trip, I studied sake brewing.'),
              ('{sotsugyou}をきに、{miyagi}で{sakagura}の{work-n}をはじめました', 'Sejak lulus, saya mulai bekerja di pabrik sake Miyagi.', 'Upon graduation, I began work at a Miyagi brewery.'),
              ('{sougyou}の{kinen}をきに、{binzume}の{osake}をつくりました', 'Pada peringatan berdiri, mereka buat sake botolan.', 'Marking the founding, they made bottled sake.'),
              ('{tenkin}をきに、{every-day}の{meal-n}の{toubun}をへらします', 'Sejak pindah tugas, saya mengurangi gula harian.', 'With the job transfer, I cut daily sugar intake.'),
          ])
    s.pat('nuki-de', 'Nぬきで',
          ('Pakai Nぬきで untuk menyatakan sesuatu dilakukan tanpa menyertakan N yang biasa ada.',
           'Use Nぬきで to say something is done without N, omitting what is normally included.'),
          ('Pakai ぬきで sesudah kata benda untuk arti "tanpa …"',
           'Use ぬきで after a noun to mean "without … / leaving out …"'),
          ('Tanpa menyertakan', 'Without including'),
          ['kura', 'jizake', 'kamosu', 'jukusei', 'komeko', 'komezu'], [
              ('{this-n}{fish}の{cooking}は{su-vinegar}ぬきでつくります', 'Masakan ikan ini saya buat tanpa memakai cuka.', 'I prepare this fish dish without any vinegar.'),
              ('{jizake}の{seizou}は{jukusei}ぬきではできません', 'Pembuatan sake lokal tak bisa tanpa pematangan.', 'Local sake brewing cannot happen without aging.'),
              ('{komeko}の{sweets}は{toubun}ぬきでも{delicious}です', 'Kue tepung beras ini enak walau tanpa gula.', 'Rice-flour sweets taste great even without sugar.'),
              ('{today}の{dinner}は{osake}ぬきでたのしみます', 'Makan malam hari ini saya nikmati tanpa sake.', 'I will enjoy dinner tonight without any sake.'),
              ('{sakagura}の{story-n}は{kura}の{rekishi}ぬきではかたれません', 'Kisah pabrik sake tak lepas dari sejarah gudang.', 'Brewery tales cannot leave out cellar history.'),
          ])
    s.pat('nagara-ni', 'Nながらに',
          ('Pakai Nながらに untuk menyatakan keadaan tetap bertahan sejak N atau terasa seperti saat N.',
           'Use Nながらに to say something remains unchanged from N or stays just as in state N.'),
          ('Pakai ながらに sesudah kata benda tertentu untuk arti "masih seperti …"',
           'Use ながらに after select nouns to mean "just as in … / while still …"'),
          ('Masih seperti dulu', 'Just as in'),
          ['komugiko', 'miso', 'shouyu', 'shinshu', 'amazake', 'shikomi'], [
              ('{this-n}{kura}では{mukashi}ながらに{shinshu}をつくります', 'Di gudang ini, sake baru dibuat seperti dulu.', 'This cellar still makes new sake the old way.'),
              ('{miyagi}では{mukashi}ながらに{miso}をつくりつづけています', 'Di Miyagi, miso terus dibuat dengan cara lama.', 'Miyagi keeps making miso in the traditional way.'),
              ('{this-n}{shop}では{mukashi}ながらに{shouyu}をうっています', 'Di toko ini, kecap asin dijual seperti dulu kala.', 'This shop still sells soy sauce the old way.'),
              ('{child}ながらに、{amazake}の{sweet}{kaori}をおぼえています', 'Walau masih kecil dulu, saya ingat aroma amazake.', 'Even as a child, I recalled sweet amazake scent.'),
              ('{child}ながらに、{sakagura}の{shikomi}におどろきました', 'Walau masih kecil dulu, saya kagum melihat olahan.', 'Even as a child, the brewing batch amazed me.'),
          ])
    return s.build()


def s3(kanji):
    s = _src(3, ('Gyutan & Kuliner Sendai', 'Gyutan & Sendai Cuisine'), [
        W('gyutan', 'ぎゅうたん', 'lidah sapi panggang', 'grilled beef tongue', '牛たん'),
        W('shitazawari', 'したざわり', 'tekstur di lidah', 'mouthfeel, texture', '舌触り'),
        W('sumibi', 'すみび', 'bara api arang', 'charcoal fire', '炭火'),
        W('robata', 'ろばた', 'tepi perapian', 'fireside, hearthside', '炉端'),
        W('tsukemono', 'つけもの', 'acar khas Jepang', 'Japanese pickles', '漬物'),
        W('atsugiri', 'あつぎり', 'potongan tebal', 'thick slice, thick-cut', '厚切り'),
        W('kobachi', 'こばち', 'mangkuk lauk kecil', 'small side bowl', '小鉢'),
        W('chabon', 'ちゃぼん', 'nampan saji teh', 'tea serving tray', '茶盆'),
        W('usui', 'うすい', 'tipis, ringan (rasa)', 'thin, mild, light', '薄い'),
        W('zunda', 'ずんだ', 'pasta edamame manis', 'mashed sweet edamame'),
        W('sasakama', 'ささかま', 'kue ikan daun bambu', 'bamboo-leaf fish cake'),
        W('mugimeshi', 'むぎめし', 'nasi campur jelai', 'barley rice', '麦飯'),
        W('sumibiyaki', 'すみびやき', 'panggangan arang', 'charcoal-grilled dish', '炭火焼き'),
        W('mokutan', 'もくたん', 'arang kayu', 'wood charcoal', '木炭'),
        W('danro', 'だんろ', 'perapian dinding', 'fireplace', '暖炉'),
        W('asazuke', 'あさづけ', 'acar segar ringan', 'lightly pickled veggies', '浅漬け'),
        W('usugiri', 'うすぎり', 'potongan tipis', 'thin slice, thin-cut', '薄切り'),
        W('usuaji', 'うすあじ', 'rasa bumbu ringan', 'light seasoning', '薄味'),
        W('atsumi', 'あつみ', 'ketebalan', 'thickness', '厚み'),
    ], kanji)
    s.pat('to-ittemo-ii', '〜といってもいい',
          ('Pakai 〜といってもいい untuk penilaian yang sedikit diperhalus: "boleh dibilang demikian".',
           'Use 〜といってもいい for a softened judgment meaning "it is fair to say that".'),
          ('Pakai といってもいい sesudah bentuk biasa (tanpa だ) untuk arti "boleh dibilang …"',
           'Use といってもいい after a plain form (no だ) to mean "you could say …"'),
          ('Boleh dibilang', 'Fair to say'),
          ['gyutan', 'shitazawari', 'sumibi', 'robata', 'tsukemono', 'atsugiri'], [
              ('{gyutan}は{sendai}の{famous}な{food}といってもいいです', 'Gyutan boleh dibilang makanan terkenal di Sendai.', 'You could say gyutan is a famed Sendai dish.'),
              ('{sumibi}で{焼く:やく}{gyutan}は{tokubetsu}な{aji}といってもいいです', 'Gyutan panggang arang boleh dibilang bercita rasa khas.', 'Charcoal-grilled gyutan has a special taste.'),
              ('{atsugiri}の{beef}は{yawarakai-a}といってもいいです', 'Daging sapi potong tebal ini boleh dibilang empuk.', 'This thick-cut beef is fairly tender to eat.'),
              ('{this-n}{tsukemono}は{miyagi}の{aji}といってもいいです', 'Acar ini boleh dibilang rasa khas dari Miyagi.', 'You could call these pickles the taste of Miyagi.'),
              ('{robata}の{cooking}は{sendai}の{miryoku}といってもいいです', 'Masakan tepi perapian boleh dibilang daya tarik Sendai.', 'Hearthside cooking is part of Sendai charm.'),
          ])
    s.pat('to-iu-ka', '〜というか',
          ('Pakai 〜というか saat mencari ungkapan yang lebih pas: "atau lebih tepatnya demikian".',
           'Use 〜というか when rephrasing to find a sharper word: "or rather / so to speak".'),
          ('Pakai というか sesudah bentuk biasa untuk arti "… atau lebih tepatnya …"',
           'Use というか after a plain form to mean "… or rather …"'),
          ('Atau lebih tepatnya', 'Or rather'),
          ['kobachi', 'chabon', 'usui', 'zunda', 'sasakama', 'mugimeshi', 'sumibiyaki'], [
              ('{zunda}は{sweet}というか、{sawayaka}な{aji}です', 'Zunda itu manis, atau tepatnya bercita rasa segar.', 'Zunda is sweet, or rather fresh in flavor.'),
              ('{kobachi}の{tsukemono}は{usui}というか、{sawayaka}です', 'Acar di mangkuk kecil itu ringan, tepatnya segar.', 'The small-bowl pickles are mild, rather fresh.'),
              ('{sumibiyaki}は{delicious}というか、{kaori}が{awesome}です', 'Panggangan arang ini enak, tepatnya aromanya hebat.', 'Charcoal grilling is tasty, or smells amazing.'),
              ('{sasakama}は{food}というか、{famous}な{souvenir}です', 'Sasakama itu lauk, atau tepatnya oleh-oleh terkenal.', 'Sasakama is a dish, or rather a famed souvenir.'),
              ('{this-n}{mugimeshi}は{yawarakai-a}というか、たべやすいです', 'Nasi jelai ini empuk, atau tepatnya mudah dimakan.', 'This barley rice is soft, or easy to eat.'),
          ])
    s.pat('to-iu-koto-wa', '〜ということは',
          ('Pakai 〜ということは untuk menarik kesimpulan logis dari ucapan atau kenyataan sebelumnya.',
           'Use 〜ということは to draw a logical conclusion from what was just said or seen.'),
          ('Pakai ということは sesudah bentuk biasa untuk arti "itu artinya / berarti …"',
           'Use ということは after a plain form to mean "which means / so that means …"'),
          ('Itu berarti', 'Which means'),
          ['mokutan', 'danro', 'asazuke', 'usugiri', 'usuaji', 'atsumi'], [
              ('{mokutan}を{使う:つかう}ということは、{kaori}がよくなるのですね', 'Memakai arang kayu berarti aromanya jadi harum.', 'Using wood charcoal means the aroma turns rich.'),
              ('{danro}に{fire-n}があるということは、{today}は{cold-weather}ですね', 'Ada api di perapian berarti hari ini terasa dingin.', 'A fire in the hearth means today is quite cold.'),
              ('{usuaji}にするということは、{zairyou-n3}の{aji}をいかすことです', 'Memakai bumbu ringan berarti menonjolkan rasa bahan.', 'Light seasoning means letting ingredients shine.'),
              ('{asazuke}ができたということは、{meal-n}の{prep-n}がおわりましたね', 'Acar segar sudah jadi berarti makan siap disajikan.', 'Fresh pickles are done, so the meal is ready.'),
              ('{meat}を{usugiri}にするということは、はやくやけるのですね', 'Memotong daging tipis berarti cepat matang ya.', 'Slicing the meat thin means it grills quickly.'),
          ])
    return s.build()


def s4(kanji):
    s = _src(4, ('Teluk Matsushima & Harta Laut', 'Matsushima Bay & Sea Treasures'), [
        W('matsushima', 'まつしま', 'Matsushima', 'Matsushima', '松島'),
        W('harou', 'はろう', 'gelombang laut besar', 'ocean waves, swells', '波浪'),
        W('asai', 'あさい', 'dangkal', 'shallow', '浅い'),
        W('kaitei', 'かいてい', 'dasar laut', 'seabed, ocean floor', '海底'),
        W('takaramono', 'たからもの', 'harta karun', 'treasure, prized item', '宝物'),
        W('shinju', 'しんじゅ', 'mutiara', 'pearl', '真珠'),
        W('mezurashii', 'めずらしい', 'langka, tidak biasa', 'rare, unusual', '珍しい'),
        W('tama-gem', 'たま', 'permata, butiran bulat', 'jewel, orb, bead', '玉'),
        W('shiogama', 'しおがま', 'Shiogama', 'Shiogama', '塩釜'),
        W('yuuransen', 'ゆうらんせん', 'kapal wisata', 'sightseeing boat', '遊覧船'),
        W('kokuhou', 'こくほう', 'pusaka nasional', 'national treasure', '国宝'),
        W('chinmi', 'ちんみ', 'hidangan langka', 'rare delicacy', '珍味'),
        W('tooasa', 'とおあさ', 'pantai landai dangkal', 'gently shelving shoal', '遠浅'),
        W('takara', 'たから', 'harta berharga', 'treasure', '宝'),
        W('hougyoku', 'ほうぎょく', 'batu permata mulia', 'precious jewel, gem', '宝玉'),
        W('minasoko', 'みなそこ', 'dasar perairan', 'bottom of the water', '水底'),
        W('yakinori', 'やきのり', 'rumput laut panggang', 'roasted seaweed, nori', '焼きのり'),
        W('wakame', 'わかめ', 'rumput laut wakame', 'wakame seaweed'),
        W('uchiumi', 'うちうみ', 'laut pedalaman, teluk', 'inland sea', '内海'),
        W('kojima', 'こじま', 'pulau kecil', 'small islet', '小島'),
    ], kanji)
    s.pat('wo-monotomosezu', 'Nをものともせず',
          ('Pakai Nをものともせず saat seseorang atau sesuatu tetap maju tanpa gentar menghadapi N.',
           'Use Nをものともせず when someone or something presses on undaunted by N.'),
          ('Pakai をものともせず sesudah kata benda rintangan untuk arti "tanpa gentar akan …"',
           'Use をものともせず after a hardship noun to mean "undaunted by / despite …"'),
          ('Tanpa gentar', 'Undaunted by'),
          ['matsushima', 'harou', 'asai', 'kaitei', 'takaramono', 'shinju', 'mezurashii'], [
              ('{harou}をものともせず、{boat}は{matsushima}へすすみます', 'Tanpa gentar ombak besar, kapal melaju ke Matsushima.', 'Undaunted by high swells, the boat nears Matsushima.'),
              ('{arashi}をものともせず、{old}{tree}は{island}に{立って:たって}います', 'Tanpa gentar badai, pohon tua berdiri di pulau itu.', 'Undaunted by storms, the old tree stands on the isle.'),
              ('{strong-a}{wind}をものともせず、{bird}は{sea}をとびます', 'Tanpa gentar angin kencang, burung terbang di laut.', 'Undaunted by strong winds, birds fly over the sea.'),
              ('{cold}{rain}をものともせず、{kaitei}の{work-n}をつづけます', 'Tanpa gentar hujan dingin, kerja dasar laut berlanjut.', 'Despite cold rain, work on the seabed continues.'),
              ('{samusa}をものともせず、{kankoukyaku}は{matsushima}へ{go-masu}', 'Tanpa gentar hawa dingin, turis pergi ke Matsushima.', 'Undaunted by the cold, tourists visit Matsushima.'),
          ])
    s.pat('ni-ataranai', 'V(kamus)にあたらない',
          ('Pakai V(kamus)にあたらない untuk bilang suatu hal wajar sehingga tidak perlu sampai V.',
           'Use dictionary-form V + にあたらない to say something is natural and not worth doing V.'),
          ('Pakai にあたらない sesudah V(kamus) untuk arti "tidak perlu sampai …"',
           'Use にあたらない after a dictionary verb to mean "not worth … / no need to …"'),
          ('Tidak perlu heran', 'Not worth'),
          ['tama-gem', 'shiogama', 'yuuransen', 'kokuhou', 'chinmi', 'tooasa'], [
              ('{matsushima}が{ninki}なのは、{odoroku}にあたりません', 'Matsushima sangat populer, itu tak mengherankan.', 'Matsushima being popular is no surprise at all.'),
              ('{kokuhou}の{rekishi}が{fukai}のは、{utagau}にあたりません', 'Sejarah pusaka nasional ini dalam, tak diragukan.', 'The deep history of the treasure is beyond doubt.'),
              ('{yuuransen}は{safe-na}なので、{worry-n}するにあたりません', 'Kapal wisata itu aman, jadi tak perlu dikhawatirkan.', 'The tour boat is safe, so there is no need to worry.'),
              ('{shiogama}の{chinmi}が{delicious}のは、{odoroku}にあたりません', 'Hidangan langka Shiogama enak, itu tak mengherankan.', 'Shiogama delicacy tasting great is no surprise.'),
              ('{tooasa}の{sea}なので、{worry-n}するにあたりません', 'Karena lautnya landai dangkal, tak perlu cemas.', 'Since the sea is shallow, no need to worry at all.'),
          ])
    s.pat('to-aimatte', 'Nとあいまって',
          ('Pakai Nとあいまって saat dua unsur saling berpadu dan menghasilkan kesan yang lebih kuat.',
           'Use Nとあいまって when two elements combine to create an even stronger effect.'),
          ('Pakai とあいまって sesudah kata benda untuk arti "berpadu dengan …"',
           'Use とあいまって after a noun to mean "combined with / together with …"'),
          ('Berpadu dengan', 'Combined with'),
          ['takara', 'hougyoku', 'minasoko', 'yakinori', 'wakame', 'uchiumi', 'kojima'], [
              ('{uchiumi}の{nami}は{kojima}とあいまって{pretty}です', 'Ombak teluk berpadu dengan pulau kecil jadi indah.', 'Bay waves combine with islets to look lovely.'),
              ('{yakinori}の{kaori}は{shio}の{aji}とあいまって{delicious}です', 'Aroma nori panggang berpadu garam terasa lezat.', 'Roasted nori aroma blends with salt so well.'),
              ('{morning-t}の{hikari}は{matsushima}の{sea}とあいまって{subarashii}です', 'Cahaya pagi berpadu laut Matsushima amat memukau.', 'Morning light pairs with the sea magnificently.'),
              ('{wakame}は{warm}{miso}とあいまって{delicious}です', 'Wakame berpadu dengan miso hangat terasa lezat.', 'Wakame blends with warm miso and tastes great.'),
              ('{shinju}の{hikari}は{hougyoku}の{color}とあいまって{pretty}です', 'Kilau mutiara berpadu warna permata amat cantik.', 'Pearl luster blends with gem color so nicely.'),
          ])
    return s.build()


def s5(kanji):
    s = _src(5, ('Langit, Embun Beku & Musim Tohoku', 'Tohoku Sky, Frost & Seasons'), [
        W('shimo', 'しも', 'embun beku', 'frost', '霜'),
        W('koyomi', 'こよみ', 'kalender tradisional', 'calendar, almanac', '暦'),
        W('yoizora', 'よいぞら', 'langit senja awal malam', 'early evening sky', '宵空'),
        W('hikage', 'ひかげ', 'tempat teduh, bayangan', 'shade, shady spot', '日陰'),
        W('shunkan', 'しゅんかん', 'momen, sekejap', 'moment, instant', '瞬間'),
        W('tokasu', 'とかす', 'mencairkan, melarutkan', 'to melt, dissolve', '溶かす'),
        W('shimobashira', 'しもばしら', 'kristal es tanah', 'frost column', '霜柱'),
        W('kyuureki', 'きゅうれき', 'kalender bulan lama', 'lunar calendar', '旧暦'),
        W('kokage', 'こかげ', 'teduhan pohon', 'shade of a tree', '木陰'),
        W('isshun', 'いっしゅん', 'sekejap mata', 'a split second', '一瞬'),
        W('hatsushimo', 'はつしも', 'embun beku pertama', 'first frost of season', '初霜'),
        W('nijiiro', 'にじいろ', 'warna pelangi', 'rainbow-colored', '虹色'),
        W('koyoi', 'こよい', 'malam ini (puitis)', 'this evening, tonight', '今宵'),
        W('seireki', 'せいれき', 'kalender Masehi', 'Western calendar', '西暦'),
        W('mabataki', 'まばたき', 'kedipan mata', 'blink, twinkle', '瞬き'),
        W('haruarashi', 'はるあらし', 'badai musim semi', 'spring storm', '春嵐'),
        W('kogarashi', 'こがらし', 'angin dingin awal musim', 'cold wintry wind', '木枯らし'),
        W('yamakage', 'やまかげ', 'balik bayangan gunung', 'shadow of a mountain', '山陰'),
        W('yoimatsuri', 'よいまつり', 'malam menjelang festival', 'festival eve', '宵祭り'),
    ], kanji)
    s.pat('ka-nai-ka', 'VたかVないかのうちに',
          ('Pakai VたかVないかのうちに saat kejadian kedua berlangsung hampir sebelum V selesai.',
           'Use VたかVないかのうちに when a second event occurs barely after V finishes.'),
          ('Pakai VたかVないかのうちに untuk arti "belum lagi selesai …, langsung …"',
           'Use V-た + か + V-ないかのうちに to mean "hardly had … when …"'),
          ('Hampir belum selesai', 'Hardly had … when'),
          ['shimo', 'koyomi', 'yoizora', 'hikage', 'shunkan', 'tokasu'], [
              ('{window}を{開けた:あけた}か{開けない:あけない}かのうちに、{shimo}が{見えました:みえました}', 'Belum sempat buka jendela penuh, embun beku tampak.', 'Hardly had I opened the window when frost showed.'),
              ('{taiyou}が{出た:でた}か{出ない:でない}かのうちに、{shimo}がとけました', 'Baru saja matahari terbit, embun beku pun mencair.', 'Hardly had the sun risen when the frost melted.'),
              ('{rain}がやんだかやまないかのうちに、{sky}に{niji}が{出ました:でました}', 'Baru saja hujan berhenti, pelangi muncul di langit.', 'Hardly had the rain stopped when a rainbow shone.'),
              ('{house}をでたかでないかのうちに、{cold}{wind}がふきました', 'Baru saja keluar rumah, angin dingin langsung bertiup.', 'Hardly had I left home when a cold wind blew.'),
              ('{yoizora}をみあげたかみあげないかのうちに、{hikari}がきえました', 'Baru saja menengadah ke langit senja, cahaya padam.', 'Hardly had I looked up when the light faded.'),
          ])
    s.pat('soba-kara', 'Vたそばから',
          ('Pakai Vたそばから saat suatu tindakan langsung disusul hal berulang yang tak diinginkan.',
           'Use Vたそばから when an action is immediately followed by a repeated, unwelcome outcome.'),
          ('Pakai そばから sesudah Vた untuk arti "baru saja …, langsung saja … lagi"',
           'Use そばから after V-た to mean "as soon as … / right after …"'),
          ('Baru saja, langsung lagi', 'Right after'),
          ['shimobashira', 'kyuureki', 'kokage', 'isshun', 'hatsushimo', 'nijiiro', 'koyoi'], [
              ('{snow}は{降った:ふった}そばから、{taiyou}の{hikari}でとけます', 'Baru saja salju turun, langsung cair kena mentari.', 'As soon as snow falls, sunlight melts it away.'),
              ('{hatsushimo}はおりたそばから、{morning-t}の{wind}できえます', 'Embun beku pertama baru turun, langsung hilang kena angin pagi.', 'Right after first frost forms, the morning wind melts it.'),
              ('{kyuureki}の{word-n}は{覚えた:おぼえた}そばから、{忘れて:わすれて}しまいます', 'Baru saja hafal istilah kalender lama, langsung lupa.', 'Right after I learn lunar terms, I forget them.'),
              ('{shimobashira}はできたそばから、{warm}{wind}でとけます', 'Baru saja kristal es jadi, langsung cair kena angin.', 'Right after frost columns form, warm wind melts them.'),
              ('{souji}をしたそばから、{kokage}に{leaf}がおちてきます', 'Baru saja disapu, daun gugur jatuh di teduhan pohon.', 'Right after I sweep, leaves fall in the shade.'),
          ])
    s.pat('nari-sugu', 'V(kamus)なり',
          ('Pakai V(kamus)なり saat pelaku yang sama seketika melakukan tindakan berikutnya (lampau).',
           'Use dictionary-form V + なり when the same subject immediately takes the next action (past).'),
          ('Pakai なり sesudah V(kamus) untuk arti "begitu …, seketika itu juga …"',
           'Use なり after a dictionary verb to mean "the instant … / as soon as …"'),
          ('Seketika setelah', 'The instant'),
          ['seireki', 'mabataki', 'haruarashi', 'kogarashi', 'yamakage', 'yoimatsuri'], [
              ('{friend}は{house}に{return-v}なり、{danro}の{before-n}すわりました', 'Begitu sampai rumah, teman langsung duduk di depan perapian.', 'The instant my friend got home, he sat by the fire.'),
              ('{family}は{station}に{arrive-v}なり、{yoimatsuri}の{photo}をとりました', 'Begitu tiba di stasiun, keluarga memotret malam festival.', 'The instant we arrived, my family took photos.'),
              ('{child}は{window}を{open-tr}なり、{samusa}ですぐにしめました', 'Begitu buka jendela, anak itu langsung menutupnya.', 'The instant he opened the window, he shut it.'),
              ('{teacher}は{koyomi}を{watch-v}なり、{seireki}の{kiroku}をかきました', 'Begitu melihat kalender, guru langsung mencatat Masehi.', 'The instant the teacher looked, he wrote a note.'),
              ('{friend}は{yoimatsuri}に{arrive-v}なり、{mabataki}もせずにながめました', 'Begitu tiba di festival, teman menatap tanpa berkedip.', 'The instant he arrived, my friend gazed nonstop.'),
          ])
    return s.build()


def s6(kanji):
    s = _src(6, ('Date Masamune & Kastil Aoba', 'Date Masamune & Aoba Castle'), [
        W('katana', 'かたな', 'pedang Jepang', 'Japanese sword, katana', '刀'),
        W('yumi', 'ゆみ', 'busur panah', 'bow', '弓'),
        W('ya-arrow', 'や', 'anak panah', 'arrow', '矢'),
        W('hata', 'はた', 'bendera, panji', 'flag, banner', '旗'),
        W('shutsujin', 'しゅつじん', 'keberangkatan ke medan', 'departure for battle', '出陣'),
        W('heishi', 'へいし', 'prajurit, tentara', 'soldier', '兵士'),
        W('date', 'だて', 'Date (klan samurai)', 'Date (samurai clan)'),
        W('masamune', 'まさむね', 'Masamune', 'Masamune', '政宗'),
        W('touken', 'とうけん', 'pedang dan bilah', 'swords and blades', '刀剣'),
        W('yumiya', 'ゆみや', 'busur dan panah', 'bow and arrow', '弓矢'),
        W('hatajirushi', 'はたじるし', 'panji lambang pasukan', 'banner, emblem flag', '旗印'),
        W('samurai', 'さむらい', 'ksatria samurai', 'samurai warrior', '侍'),
        W('joushu', 'じょうしゅ', 'penguasa kastil', 'castle lord', '城主'),
        W('sengoku', 'せんごく', 'zaman negara berperang', 'Warring States era', '戦国'),
        W('kashin', 'かしん', 'pengikut setia bangsawan', 'vassal, retainer', '家臣'),
        W('kabuto', 'かぶと', 'helm perang samurai', 'samurai helmet'),
        W('yoroi', 'よろい', 'baju zirah samurai', 'samurai armor'),
        W('nihontou', 'にほんとう', 'pedang katana tradisional', 'traditional katana', '日本刀'),
        W('mikazuki', 'みかづき', 'bulan sabit', 'crescent moon', '三日月'),
    ], kanji)
    s.pat('ni-sokushite', 'Nにそくして',
          ('Pakai Nにそくして untuk tindakan atau penilaian yang berpegang erat pada N (fakta/aturan).',
           'Use Nにそくして for actions or judgments closely following N (facts, rules, records).'),
          ('Pakai にそくして sesudah kata benda untuk arti "sesuai dengan / berdasar pada …"',
           'Use にそくして after a noun to mean "in accordance with / based on …"'),
          ('Berdasarkan pada', 'In accordance with'),
          ['katana', 'yumi', 'ya-arrow', 'hata', 'shutsujin', 'heishi'], [
              ('{rekishi}の{jijitsu}にそくして、{katana}の{tenji}をひらきます', 'Berdasarkan fakta sejarah, kami buka pameran pedang.', 'Based on historic facts, we open a sword exhibit.'),
              ('{old}{kiroku}にそくして、{shutsujin}の{hata}を{作りました:つくりました}', 'Berdasarkan catatan lama, panji pasukan dibuat ulang.', 'Based on old records, we remade the battle flag.'),
              ('{kisoku}にそくして、{yumi}と{ya-arrow}の{practice-n}をします', 'Sesuai dengan aturan, kami berlatih busur dan panah.', 'Following the rules, we practice bow and arrow.'),
              ('{shiryou}にそくして、{heishi}の{kurashi}を{setsumei}します', 'Berdasarkan dokumen, kami jelaskan hidup prajurit.', "Based on archives, we explain a soldier's life."),
              ('{joukyou}にそくして、{shiro}の{hozon}の{keikaku}をかえます', 'Sesuai kondisi, kami ubah rencana pelestarian kastil.', 'Based on conditions, we adjust the preservation plan.'),
          ])
    s.pat('wo-haikei-ni', 'Nをはいけいに',
          ('Pakai Nをはいけいに untuk latar visual sebuah gambar maupun latar belakang suatu peristiwa.',
           'Use Nをはいけいに for either a physical backdrop or the historical context behind an event.'),
          ('Pakai をはいけいに sesudah kata benda untuk arti "berlatar belakang …"',
           'Use をはいけいに after a noun to mean "against the backdrop / background of …"'),
          ('Berlatar belakang', 'Against the backdrop'),
          ['date', 'masamune', 'touken', 'yumiya', 'hatajirushi', 'samurai'], [
              ('{aobayama}をはいけいに、{masamune}の{photo}をとりました', 'Berlatar Gunung Aoba, saya memotret patung Masamune.', "With Mt. Aoba behind, I photographed Masamune's statue."),
              ('{touken}の{ninki}をはいけいに、{kankoukyaku}がふえています', 'Berlatar kepopuleran pedang, jumlah turis meningkat.', 'With rising sword popularity, tourist numbers grow.'),
              ('{date}の{rekishi}をはいけいに、{sendai}の{bunka}はそだちました', 'Berlatar sejarah Date, budaya Sendai pun berkembang.', 'Against Date history, Sendai culture flourished.'),
              ('{old}{shiro}をはいけいに、{samurai}の{hatajirushi}がならびます', 'Berlatar kastil tua, panji samurai berjajar rapi.', 'Against the old castle, samurai banners line up.'),
              ('{aoba}の{green}をはいけいに、{yumiya}の{gyouji}がはじまります', 'Berlatar hijau Aoba, acara panahan pun dimulai.', 'Against Aoba greenery, the archery event begins.'),
          ])
    s.pat('ni-sakinjite', 'Nにさきんじて',
          ('Pakai Nにさきんじて untuk menyatakan sesuatu dilakukan lebih dulu sebelum N berlangsung.',
           'Use Nにさきんじて to say something is done ahead of or prior to N.'),
          ('Pakai にさきんじて sesudah kata benda untuk arti "mendahului / sebelum …"',
           'Use にさきんじて after a noun to mean "ahead of / prior to …"'),
          ('Mendahului', 'Ahead of'),
          ['joushu', 'sengoku', 'kashin', 'kabuto', 'yoroi', 'nihontou', 'mikazuki'], [
              ('{matsuri}の{kaisai}にさきんじて、{kabuto}と{yoroi}をかざります', 'Sebelum festival digelar, helm dan zirah dipajang.', 'Ahead of the festival, we display helm and armor.'),
              ('{tenji}の{kaishi}にさきんじて、{nihontou}を{teinei}にみがきます', 'Sebelum pameran dimulai, katana dipoles dengan teliti.', 'Prior to the exhibit, we polish the katana well.'),
              ('{shuppatsu}にさきんじて、{joushu}は{kashin}をあつめました', 'Sebelum berangkat, penguasa mengumpulkan pengikut.', 'Ahead of departure, the lord gathered retainers.'),
              ('{sendai}のほかの{shop}にさきんじて、{mikazuki}の{souvenir}をうります', 'Mendahului toko lain, kami jual suvenir bulan sabit.', 'Ahead of other shops, we sell crescent souvenirs.'),
              ('{sengoku}の{tenji}にさきんじて、{shimin}に{setsumei}をします', 'Sebelum pameran Sengoku, kami jelaskan pada warga.', 'Ahead of the Sengoku show, we brief local folks.'),
          ])
    return s.build()


def s7(kanji):
    s = _src(7, ('Arsitektur & Kimono Tradisional', 'Traditional Architecture & Kimono'), [
        W('bettou', 'べっとう', 'bangunan samping, paviliun', 'annex, separate wing', '別棟'),
        W('rouka', 'ろうか', 'lorong, koridor', 'corridor, hallway', '廊下'),
        W('yuka', 'ゆか', 'lantai', 'floor', '床'),
        W('hei', 'へい', 'tembok pagar', 'wall, fence', '塀'),
        W('obi', 'おび', 'sabuk kain kimono', 'kimono sash, obi', '帯'),
        W('kakine', 'かきね', 'pagar batas halaman', 'hedge, fence', '垣根'),
        W('furisode', 'ふりそで', 'kimono lengan panjang', 'long-sleeved kimono', '振袖'),
        W('tokonoma', 'とこのま', 'ceruk pajangan ruang', 'traditional alcove', '床の間'),
        W('todana', 'とだな', 'lemari dinding, kabinet', 'cupboard, cabinet', '戸棚'),
        W('kairou', 'かいろう', 'selasar beratap', 'cloister, gallery', '回廊'),
        W('dobei', 'どべい', 'tembok pagar tanah', 'earthen wall', '土塀'),
        W('engawa', 'えんがわ', 'beranda kayu Jepang', 'wooden veranda', '縁側'),
        W('shouji', 'しょうじ', 'pintu geser kertas', 'paper sliding door', '障子'),
        W('fusuma', 'ふすま', 'pintu geser sekat', 'sliding screen door'),
        W('washitsu', 'わしつ', 'ruangan gaya Jepang', 'Japanese-style room', '和室'),
        W('yane', 'やね', 'atap rumah', 'roof', '屋根'),
        W('ikegaki', 'いけがき', 'pagar tanaman hidup', 'living hedge', '生け垣'),
        W('nagasode', 'ながそで', 'lengan panjang', 'long sleeves', '長袖'),
        W('hiroma', 'ひろま', 'balai ruangan luas', 'main hall, large room', '広間'),
    ], kanji)
    s.pat('wo-fukumete', 'Nをふくめて',
          ('Pakai Nをふくめて untuk menegaskan bahwa N juga ikut masuk dalam hitungan keseluruhan.',
           'Use Nをふくめて to confirm that N is also included inside the whole group.'),
          ('Pakai をふくめて sesudah kata benda untuk arti "termasuk …"',
           'Use をふくめて after a noun to mean "including …"'),
          ('Termasuk di dalamnya', 'Including'),
          ['bettou', 'rouka', 'yuka', 'hei', 'obi', 'kakine'], [
              ('{bettou}をふくめて、{this-n}{ryokan}には{mittsu}の{building}があります', 'Termasuk paviliun, ryokan ini punya tiga bangunan.', 'Including the annex, this inn has three buildings.'),
              ('{rouka}をふくめて、{building}の{yuka}を{every-day}ふきます', 'Termasuk koridor, lantai bangunan dilap tiap hari.', 'Including the hallway, we wipe the floors daily.'),
              ('{hei}と{kakine}をふくめて、{garden}のまわりをなおしました', 'Termasuk tembok dan pagar, sekitar taman diperbaiki.', 'Including walls and hedges, we fixed the garden.'),
              ('{obi}をふくめて、{kimono}の{prep-n}がぜんぶおわりました', 'Termasuk obi, semua persiapan kimono sudah selesai.', 'Including the obi, all kimono prep is finished.'),
              ('{child}をふくめて、{family}みんなで{sendai}へ{go-masu}', 'Termasuk anak-anak, seluruh keluarga pergi ke Sendai.', 'Including the kids, my whole family visits Sendai.'),
          ])
    s.pat('ni-tsuzuite', 'Nにつづいて',
          ('Pakai Nにつづいて saat sesuatu datang berurutan tepat sesudah atau menyambung dari N.',
           'Use Nにつづいて when something comes directly after or connects right next to N.'),
          ('Pakai につづいて sesudah kata benda untuk arti "menyusul / menyambung setelah …"',
           'Use につづいて after a noun to mean "following / right after …"'),
          ('Menyusul berikutnya', 'Following right after'),
          ['furisode', 'tokonoma', 'todana', 'kairou', 'dobei', 'engawa', 'shouji'], [
              ('{rouka}につづいて、{long}{kairou}が{garden}までひろがります', 'Menyambung lorong, selasar panjang meluas ke taman.', 'Following the hall, a long gallery opens outside.'),
              ('{engawa}につづいて、{bright-a}{shouji}の{room}があります', 'Menyambung beranda, ada kamar berpintu shoji cerah.', 'Right past the veranda sits a bright shoji room.'),
              ('{tokonoma}につづいて、{todana}の{souji}も{teinei}にしました', 'Seusai ceruk pajangan, lemari juga dibersihkan teliti.', 'After the alcove, I cleaned the cupboard neatly.'),
              ('{dobei}の{hozon}につづいて、{bettou}の{work-n}をはじめます', 'Menyusul tembok tanah, kerja paviliun pun dimulai.', 'After saving the earthen wall, annex work begins.'),
              ('{obi}につづいて、{pretty}な{furisode}もえらびました', 'Setelah memilih obi, saya juga memilih furisode cantik.', 'Following the obi, I picked a lovely furisode too.'),
          ])
    s.pat('ni-hikitsuzuki', 'Nにひきつづき',
          ('Pakai Nにひきつづき untuk melanjutkan acara atau laporan tepat setelah N (gaya resmi).',
           'Use Nにひきつづき to continue directly after N in formal notices or reports.'),
          ('Pakai にひきつづき sesudah kata benda untuk arti "melanjutkan / menyusul … (resmi)"',
           'Use にひきつづき after a noun to mean "continuing from / immediately after …"'),
          ('Melanjutkan dari', 'Continuing from'),
          ['fusuma', 'washitsu', 'yane', 'ikegaki', 'nagasode', 'hiroma'], [
              ('{last-year}にひきつづき、{this-year}も{washitsu}で{tea}を{飲みます:のみます}', 'Seperti tahun lalu, tahun ini kami minum teh di ruang tatami.', 'As last year, we drink tea in the Japanese room.'),
              ('{yane}にひきつづき、{fusuma}と{shouji}も{新しく:あたらしく}しました', 'Menyusul atap, fusuma dan shoji juga diperbarui.', 'Following the roof, fusuma and shoji were renewed.'),
              ('{hiroma}にひきつづき、{bettou}の{tenji}も{案内:あんない}します', 'Menyusul balai luas, pameran paviliun ikut dipandu.', 'After the main hall, we also guide the annex show.'),
              ('{ikegaki}にひきつづき、{garden}の{sugi}も{teinei}にまもります', 'Menyusul pagar tanaman, cedar taman tetap dijaga.', 'Following the hedge, we guard the garden cedars.'),
              ('{furisode}にひきつづき、{nagasode}の{kimono}も{ninki}です', 'Menyusul furisode, kimono lengan panjang juga laris.', 'Following furisode, long-sleeved kimono stay popular.'),
          ])
    return s.build()


def s8(kanji):
    s = _src(8, ('Pegunungan Zao & Satwa Tohoku', 'Mt. Zao & Tohoku Wildlife'), [
        W('zao', 'ざおう', 'Gunung Zao', 'Mt. Zao', '蔵王'),
        W('tsume', 'つめ', 'cakar, kuku', 'claw, nail', '爪'),
        W('torinosu', 'とりのす', 'sarang burung', 'bird nest', '鳥の巣'),
        W('kuma', 'くま', 'beruang', 'bear', '熊'),
        W('ke-fur', 'け', 'bulu, rambut hewan', 'fur, hair', '毛'),
        W('kinuito', 'きぬいと', 'benang sutra', 'silk thread', '絹糸'),
        W('shikanotsuno', 'しかのつの', 'tanduk rusa', 'deer antlers', '鹿の角'),
        W('kegawa', 'けがわ', 'kulit berbulu', 'fur, pelt', '毛皮'),
        W('subako', 'すばこ', 'kotak sarang burung', 'birdhouse, nest box', '巣箱'),
        W('kojika', 'こじか', 'anak rusa', 'fawn, young deer', '子鹿'),
        W('koguma', 'こぐま', 'anak beruang', 'bear cub', '子熊'),
        W('kinuorimono', 'きぬおりもの', 'kain tenun sutra', 'silk fabric', '絹織物'),
        W('juhyou', 'じゅひょう', 'pohon berselimut es', 'frost-covered trees', '樹氷'),
        W('okama', 'おかま', 'Danau Kawah Okama', 'Okama Crater Lake'),
        W('saru', 'さる', 'monyet', 'monkey', '猿'),
        W('tanuki', 'たぬき', 'anjing rakun Jepang', 'raccoon dog, tanuki'),
        W('usagi', 'うさぎ', 'kelinci', 'rabbit'),
        W('kamoshika', 'かもしか', 'kambing hutan Jepang', 'Japanese serow'),
        W('sudachi', 'すだち', 'terbang meninggalkan sarang', 'fledging, leaving the nest', '巣立ち'),
    ], kanji)
    s.pat('ni-kotokakanai', 'Nにことかかない',
          ('Pakai Nにことかかない untuk menyatakan sesuatu selalu berlimpah dan tidak pernah kurang N.',
           'Use Nにことかかない to say something is abundant and never runs short of N.'),
          ('Pakai にことかかない sesudah kata benda untuk arti "tidak pernah kekurangan …"',
           'Use にことかかない after a noun to mean "never short of / plenty of …"'),
          ('Tak pernah kekurangan', 'Never short of'),
          ['zao', 'tsume', 'torinosu', 'kuma', 'ke-fur', 'kinuito'], [
              ('{zao}の{mountain}は{pretty}な{scenery}にことかきません', 'Gunung Zao tak pernah kekurangan pemandangan indah.', 'Mt. Zao is never short of pretty mountain scenery.'),
              ('{sendai}の{travel}は{delicious}{food}と{souvenir}にことかきません', 'Wisata Sendai tak pernah kurang makanan dan suvenir.', 'A Sendai trip is never short of food and gifts.'),
              ('{zao}の{woods}は{torinosu}を{見る:みる}{basho}にことかきません', 'Hutan Zao tak pernah kurang tempat lihat sarang.', 'Zao woods are never short of bird-nest spots.'),
              ('{this-n}{chiiki}は{kinuito}の{zairyou-n3}にことかきません', 'Wilayah ini tak pernah kekurangan bahan benang sutra.', 'This region is never short of silk-thread material.'),
              ('{tohoku}は{season}ごとの{shizen}の{miryoku}にことかきません', 'Tohoku tak pernah kurang pesona alam tiap musim.', 'Tohoku is never short of seasonal natural charm.'),
          ])
    s.pat('ni-shite-hajimete', 'Nにしてはじめて',
          ('Pakai Nにしてはじめて untuk menekankan bahwa hanya N yang sanggup mencapai atau memahaminya.',
           'Use Nにしてはじめて to emphasize that only N can achieve or truly understand it.'),
          ('Pakai にしてはじめて sesudah kata benda untuk arti "hanya pada / oleh … baru bisa"',
           'Use にしてはじめて after a noun to mean "only by / only in … can one …"'),
          ('Hanya oleh itu', 'Only then / only by'),
          ['shikanotsuno', 'kegawa', 'subako', 'kojika', 'koguma', 'kinuorimono'], [
              ('{shokunin}にしてはじめて、{this-n}{kinuorimono}が{作れます:つくれます}', 'Hanya perajin ahli yang bisa membuat kain sutra ini.', 'Only a true artisan can make this silk fabric.'),
              ('{zao}にしてはじめて、{this-n}{subarashii}{scenery}にであえます', 'Hanya di Gunung Zao kita jumpai pemandangan ini.', 'Only at Mt. Zao can you see such splendid views.'),
              ('{yutaka}な{woods}にしてはじめて、{kojika}や{koguma}がそだちます', 'Hanya di hutan subur anak rusa dan anak beruang bisa tumbuh.', 'Only in lush woods can fawns and cubs grow up.'),
              ('{adult}にしてはじめて、{tohoku}の{dentou}の{kachi}がわかります', 'Baru saat dewasa kita paham nilai tradisi Tohoku.', 'Only as an adult do you grasp Tohoku tradition.'),
              ('{teacher}にしてはじめて、{shikanotsuno}の{rekishi}をかたれます', 'Hanya guru yang mampu kisahkan sejarah tanduk rusa.', "Only the teacher can tell the antlers' history."),
          ])
    s.pat('te-wa-kanawanai', 'Vてはかなわない',
          ('Pakai Vてはかなわない saat situasi V akan terasa amat merepotkan atau tak tertahankan.',
           'Use Vてはかなわない when V happening would be truly unbearable or too much to handle.'),
          ('Pakai てはかなわない sesudah Vて untuk arti "tidak sanggup kalau sampai …"',
           'Use てはかなわない after V-て to mean "cannot stand it if …"'),
          ('Tak sanggup kalau', 'Cannot stand it if'),
          ['juhyou', 'okama', 'saru', 'tanuki', 'usagi', 'kamoshika', 'sudachi'], [
              ('{zao}で{every-day}{snow}がふってはかないません', 'Saya tak sanggup kalau Zao turun salju tiap hari.', 'I cannot stand it if snow falls at Zao daily.'),
              ('{mountain}の{road}で{kuma}にあってはかないません', 'Saya tak sanggup kalau bertemu beruang di jalan.', 'I cannot stand meeting a bear on the trail.'),
              ('{juhyou}の{前:まえ}で{kiri}がでてはかないません', 'Tak sanggup kalau kabut muncul di depan pohon es.', 'I cannot stand fog rising before the frost trees.'),
              ('{okama}で{saru}に{fruit}をとられてはかないません', 'Tak sanggup kalau buah diambil monyet di Okama.', 'I cannot stand monkeys taking fruit at Okama.'),
              ('{strong-a}{wind}で{subako}がおちてはかないません', 'Tak sanggup kalau kotak sarang jatuh kena angin.', 'I cannot stand wind knocking down the nest box.'),
          ])
    return s.build()
