"""Yokohama (N2) Paw sumber 9–16: sejarah, gaya hidup, negosiasi, transportasi, layanan, media, festival, pamit ke Tokyo."""
from n4.common import n4_word as W
from n2.yokohama_a import _src


def s9(kanji):
    s = _src(9, ('Museum & Sejarah Pelabuhan', 'Museum & Port History'), [
        W('sekihi', 'せきひ', 'prasasti batu', 'stone monument', '石碑'),
        W('isan', 'いさん', 'warisan sejarah', 'heritage', '遺産'),
        W('iseki', 'いせき', 'situs purbakala', 'historic ruins', '遺跡'),
        W('budou', 'ぶどう', 'seni bela diri', 'martial arts', '武道'),
        W('bakufu', 'ばくふ', 'kesyogunan', 'shogunate', '幕府'),
        W('tou-tower', 'とう', 'menara', 'tower', '塔'),
        W('kiso', 'きそ', 'dasar, fondasi', 'foundation', '基礎'),
        W('bunkazai', 'ぶんかざい', 'cagar budaya', 'cultural property', '文化財'),
        W('hakken', 'はっけん', 'penemuan', 'discovery', '発見'),
        W('koushou', 'こうしょう', 'perundingan', 'negotiation', '交渉'),
    ], kanji)
    s.pat('sue-ni', 'Nのすえに',
          ('Pakai Nのすえに / Vたすえに untuk hasil akhir yang dicapai setelah proses panjang dan berat.',
           'Use Nのすえに / Vたすえに for a final outcome reached after a long, hard process.'),
          ('Pakai のすえに sesudah kata benda untuk arti "setelah proses panjang …"',
           'Use のすえに after a noun to mean "after long …"'),
          ('Setelah proses panjang', 'After long effort'),
          ['sekihi', 'isan', 'iseki', 'bunkazai'], [
              ('{long}{chousa}のすえに、{old}{iseki}をみつけました', 'Setelah survei panjang, ditemukan situs tua.', 'After a long survey, old ruins were found.'),
              ('{giron}のすえに、{sekihi}を{isan}としてまもることにきめました', 'Usai diskusi panjang, prasasti dijaga jadi warisan.', 'After debate, they decided to guard the monument.'),
              ('{doryoku}のすえに、{bunkazai}の{tenji}を{make-mashita}', 'Setelah usaha panjang, pameran cagar budaya dibuat.', 'After long effort, a heritage exhibit was made.'),
              ('{chousa}のすえに、{bunkazai}と{isan}の{rekishi}がわかりました', 'Usai survei panjang, sejarah cagar budaya terungkap.', 'After long study, heritage history became clear.'),
              ('{kenkyuu}のすえに、{iseki}の{rekishi}が{understand-masu}', 'Setelah riset panjang, sejarah situs pun terungkap.', "After long research, the ruins' history is clear."),
          ])
    s.pat('ageku', 'Nのあげく',
          ('Pakai Nのあげく / Vたあげく saat proses lama berujung pada hasil buruk atau tidak diharapkan.',
           'Use Nのあげく / Vたあげく when a long process ends in a negative or disappointing result.'),
          ('Pakai のあげく sesudah kata benda untuk arti "setelah lama …, ujung-ujungnya …"',
           'Use のあげく after a noun to mean "in the end (bad outcome)"'),
          ('Ujung-ujungnya', 'In the end (bad)'),
          ['budou', 'bakufu', 'koushou'], [
              ('{long}{koushou}のあげく、{keiyaku}は{shippai}に{owarimashita}', 'Usai rundingan panjang, ujung-ujungnya kontrak gagal.', 'After long talks, the contract ended in failure.'),
              ('{giron}のあげく、{meeting-n}は{kaiketsu}せずに{owarimashita}', 'Usai debat lama, rapat berakhir tanpa solusi.', 'After long debate, the meeting ended unresolved.'),
              ('むりな{budou}の{practice-n}のあげく、{body}をいためてしまいました', 'Usai latihan bela diri berlebih, badannya cedera.', 'After overdoing martial arts, he hurt his body.'),
              ('{bakufu}の{mondai}の{giron}のあげく、{keikaku}がおくれました', 'Ujung-ujungnya rencana tertunda usai debat kesyogunan.', 'After shogunate debates, the plan got delayed.'),
              ('ながいまよいのあげく、{joushaken}を{buy-v}のをわすれました', 'Setelah lama ragu, ujung-ujungnya lupa beli tiket.', 'After endless hesitation, I forgot to buy a ticket.'),
          ])
    s.pat('amari', 'Nのあまり',
          ('Pakai Nのあまり untuk akibat ekstrem yang terjadi karena perasaan terlalu meluap-luap.',
           'Use Nのあまり for an extreme reaction caused by an overwhelming emotion.'),
          ('Pakai のあまり sesudah perasaan untuk arti "karena terlalu …"',
           'Use のあまり after an emotion noun to mean "out of excessive …"'),
          ('Karena terlalu', 'Out of excessive'),
          ['tou-tower', 'kiso', 'hakken'], [
              ('{kandou}のあまり、{tou-tower}のまえで{word-n}がでませんでした', 'Karena terlalu haru, saya tak bisa berkata-kata.', 'Overwhelmed by emotion, I stood speechless there.'),
              ('うれしさのあまり、{hakken}の{kekka}を{friend}にはなしました', 'Karena terlalu senang, saya ceritakan penemuan itu.', 'Out of sheer joy, I told my friend the discovery.'),
              ('かなしみのあまり、{sekihi}のまえで{kokoro}がいたくなりました', 'Karena terlalu sedih, hati sakit di depan prasasti.', 'Out of grief, my heart ached before the monument.'),
              ('いそぎのあまり、{kiso}の{chousa}をわすれてしまいました', 'Karena terlalu buru-buru, saya lupa survei dasar.', 'In too much haste, I forgot the basic survey.'),
              ('{kandou}のあまり、{iseki}の{tenji}をなんども{mimashita}', 'Karena terlalu haru, saya lihat pameran berkali-kali.', 'Overcome with emotion, I viewed the ruins repeatedly.'),
          ])
    return s.build()


def s10(kanji):
    s = _src(10, ('Gaya Hidup Modern', 'Modern Lifestyle'), [
        W('soushoku', 'そうしょく', 'dekorasi, hiasan', 'decoration', '装飾'),
        W('ifuku', 'いふく', 'pakaian', 'clothing', '衣服'),
        W('kagami', 'かがみ', 'cermin', 'mirror', '鏡'),
        W('seiri', 'せいり', 'perapian, penataan', 'organizing', '整理'),
        W('seiketsu', 'せいけつ', 'kebersihan', 'cleanliness'),
        W('kurashi', 'くらし', 'kehidupan sehari-hari', 'daily living', '暮らし'),
        W('shitsunai', 'しつない', 'dalam ruangan', 'indoors', '室内'),
        W('kaiteki', 'かいてき', 'nyaman', 'comfortable'),
        W('kufuu', 'くふう', 'akal, kiat kreatif', 'ingenuity, device'),
        W('shizensa', 'しぜんさ', 'kealamian', 'naturalness', '自然さ'),
    ], kanji)
    s.pat('kiri', 'Vたきり',
          ('Pakai Vたきり untuk keadaan yang terus berlanjut sejak kejadian itu dan tidak pernah lagi berubah.',
           'Use Vたきり when something happened once and has stayed that way ever since.'),
          ('Pakai きり sesudah bentuk lampau untuk arti "sejak … tak pernah lagi"',
           'Use きり after past plain verb to mean "ever since …, never again"'),
          ('Sejak … tak lagi', 'Ever since'),
          ['soushoku', 'ifuku', 'kagami'], [
              ('{this-n}{ifuku}は{buy-ta}きり、いちども{wear-ta}ことがありません', 'Pakaian ini sejak dibeli belum pernah dipakai.', 'Since buying these clothes, I have never worn them.'),
              ('{kagami}は{room}においたきり、つかっていません', 'Cermin itu sejak ditaruh di kamar tak dipakai.', 'Since putting the mirror in the room, it sits unused.'),
              ('{hat}を{fukuro}にいれたきり、わすれていました', 'Sejak topi masuk kantong, saya melupakannya.', 'Since putting the hat in the bag, I forgot it.'),
              ('{soushoku}は{spring}にかざったきり、そのままです', 'Dekorasi itu sejak dipajang musim semi dibiarkan.', 'Since putting up spring decor, it stayed as is.'),
              ('{kare}は{yokohama}へ{go-ta}きり、{letter}がきません', 'Sejak dia pergi ke Yokohama, tak ada surat lagi.', 'Since going to Yokohama, no letter has arrived.'),
          ])
    s.pat('koto-naku', 'V(kamus)ことなく',
          ('Pakai V(kamus)ことなく untuk bilang melakukan sesuatu tanpa pernah mengalami atau melakukan V (resmi).',
           'Use plain V + ことなく to say something happens completely without V (formal/written).'),
          ('Pakai ことなく sesudah kata kerja kamus untuk arti "tanpa … sama sekali"',
           'Use ことなく after a dictionary verb to mean "without ever …"'),
          ('Tanpa sama sekali', 'Without ever'),
          ['seiri', 'seiketsu', 'kurashi', 'shitsunai'], [
              ('{kare}は{every-day}やすむことなく、{room}の{seiri}をつづけます', 'Dia terus rapikan kamar tiap hari tanpa libur.', 'He keeps tidying the room daily without a break.'),
              ('{shitsunai}は{seiketsu}で、{mondai}がおきることなく{safe-na}です', 'Dalam ruangan bersih dan aman tanpa masalah.', 'Indoors is clean and safe without any trouble.'),
              ('{doryoku}をやめることなく、{kurashi}をよくしました', 'Tanpa henti berusaha, kehidupan pun membaik.', 'Without stopping effort, daily living improved.'),
              ('{ifuku}はかたちがかわることなく、ながくつかえます', 'Pakaian ini awet dipakai lama tanpa berubah bentuk.', 'These clothes last long without losing shape.'),
              ('{yokohama}の{kurashi}は{mayou-v}ことなくたのしくつづきます', 'Hidup di Yokohama berlanjut senang tanpa ragu.', 'Life in Yokohama goes on happily without doubt.'),
          ])
    s.pat('zu-ni-wa-okanai', 'V(ない)ずにはおかない',
          ('Pakai V(ない)ずにはおかない untuk bilang sesuatu pasti membuat orang lain tergerak atau berbuat begitu.',
           'Use V(ない)ずにはおかない when something inevitably compels people to feel or react a certain way.'),
          ('Pakai ずにはおかない sesudah kata kerja sangkal untuk arti "pasti membuat …"',
           'Use ずにはおかない after negative stem to mean "cannot fail to …"'),
          ('Pasti membuat', 'Cannot fail to'),
          ['kaiteki', 'kufuu', 'shizensa'], [
              ('{this-n}{shitsunai}の{kufuu}は{watch-v}{person}を{kandou}させずにはおきません', 'Kiat ruang ini pasti membuat penonton terharu.', "This room's ingenuity cannot fail to move viewers."),
              ('{soushoku}の{shizensa}は{okyakusama}をよろこばせずにはおきません', 'Kealamian dekorasi pasti membuat tamu senang.', "The decor's naturalness is sure to delight guests."),
              ('{kaiteki}な{kurashi}の{kufuu}は{chuumoku}をあつめずにはおきません', 'Kiat hidup nyaman pasti menarik perhatian publik.', 'Cozy living tips are bound to draw attention.'),
              ('{kare}の{geijutsu}は{world-n}の{person}を{kandou}させずにはおきません', 'Karya seninya pasti menggerakkan orang sedunia.', 'His art cannot fail to move people worldwide.'),
              ('{seiri}と{seiketsu}の{kufuu}は{kurashi}をかえずにはおきません', 'Kiat penataan dan bersih pasti ubah keseharian.', 'Tidying and cleanliness habits surely change life.'),
          ])
    return s.build()


def s11(kanji):
    s = _src(11, ('Rapat & Negosiasi', 'Meetings & Negotiation'), [
        W('touron', 'とうろん', 'diskusi, debat', 'debate', '討論'),
        W('yuzuru', 'ゆずる', 'mengalah, menyerahkan', 'to yield', '譲る'),
        W('dakyou', 'だきょう', 'kompromi', 'compromise', '妥協'),
        W('shoudaku', 'しょうだく', 'persetujuan', 'consent', '承諾'),
        W('kyohi', 'きょひ', 'penolakan', 'refusal', '拒否'),
        W('tekkai', 'てっかい', 'pencabutan', 'withdrawal', '撤回'),
        W('haishi', 'はいし', 'penghapusan', 'abolition', '廃止'),
        W('shinpan', 'しんぱん', 'penilaian, wasit', 'referee, judgment', '審判'),
        W('iken-n2', 'ていあん', 'usulan, proposal', 'proposal', '提案'),
        W('goui', 'ごうい', 'kesepakatan bersama', 'mutual agreement', '合意'),
    ], kanji)
    s.pat('zaru-wo-enai', 'V(ない)ざるをえない',
          ('Pakai V(ない)ざるをえない saat terpaksa melakukan sesuatu karena keadaan tidak memberi pilihan lain.',
           'Use V(ない)ざるをえない when circumstances leave you no choice but to do something.'),
          ('Pakai ざるをえない sesudah bentuk ない untuk arti "terpaksa harus …"',
           'Use ざるをえない after negative stem to mean "have no choice but to …"'),
          ('Terpaksa harus', 'Have no choice but'),
          ['dakyou', 'tekkai', 'haishi', 'goui'], [
              ('{sonshitsu}がおおきくて、{keikaku}を{tekkai}せざるをえません', 'Kerugian terlalu besar, rencana terpaksa dicabut.', 'With huge losses, we must withdraw the plan.'),
              ('{goui}のために、すこし{dakyou}せざるをえませんでした', 'Demi kesepakatan, kami terpaksa sedikit kompromi.', 'For mutual agreement, we had to compromise slightly.'),
              ('{ryoukin}の{mondai}で、{old}{seigen}を{haishi}せざるをえません', 'Karena soal tarif, aturan lama terpaksa dihapus.', 'Due to fare issues, we must abolish the old limit.'),
              ('{shippai}したので、{new}{keikaku}をかんがえざるをえません', 'Karena gagal, kami terpaksa pikirkan rencana baru.', 'Having failed, we have no choice but to rethink.'),
              ('{hours-time}がないので、{meeting-n}をおわらざるをえませんでした', 'Karena habis waktu, rapat terpaksa diakhiri.', 'Out of time, we had no choice but to end it.'),
          ])
    s.pat('uru-enai', 'V(ます)うる・えない',
          ('Pakai V(ます)うる untuk "mungkin terjadi" dan V(ます)えない untuk "mustahil terjadi" (resmi).',
           'Use V(ます)うる for "possible to happen" and V(ます)えない for "impossible to happen" (formal).'),
          ('Pakai うる／えない sesudah pangkal ます untuk arti "mungkin / mustahil"',
           'Use うる / えない after ます-stem to mean "possible / impossible"'),
          ('Mungkin / mustahil', 'Possible / impossible'),
          ['touron', 'kyohi', 'shinpan'], [
              ('{touron}では、{giron}がながくなることはありえます', 'Dalam debat, perdebatan bisa saja jadi panjang.', 'In debate, discussion can possibly drag on.'),
              ('{shinpan}の{handan}を{kyohi}することはありえません', 'Menolak keputusan wasit adalah hal yang mustahil.', "Refusing the referee's judgment is impossible."),
              ('{kigyou}の{keiei}では、{sonshitsu}がおこりえます', 'Dalam manajemen usaha, kerugian bisa saja terjadi.', 'In business management, losses can well occur.'),
              ('{goui}なしで{keiyaku}をかえることはありえません', 'Mengubah kontrak tanpa kesepakatan itu mustahil.', 'Changing a contract without agreement is impossible.'),
              ('{goui}が{tekkai}されることもおこりえます', 'Bisa saja terjadi kesepakatan dicabut kembali.', 'It can happen that an agreement is withdrawn.'),
          ])
    s.pat('nomi-narazu', 'Nのみならず',
          ('Pakai Nのみならず untuk "tidak hanya N, melainkan juga …" dalam ragam resmi atau tulisan.',
           'Use Nのみならず for "not only N, but also …" in formal speech or writing.'),
          ('Pakai のみならず sesudah kata benda untuk arti "tidak hanya …, melainkan juga"',
           'Use のみならず after a noun to mean "not only …, but also …"'),
          ('Tidak hanya (resmi)', 'Not only (formal)'),
          ['yuzuru', 'shoudaku', 'iken-n2'], [
              ('{this-n}{iken-n2}は{company}のみならず、{chiiki}にも{rieki}があります', 'Usulan ini menguntungkan kantor dan juga daerah.', 'This proposal benefits the company and region too.'),
              ('{shoudaku}は{shain}のみならず、{okyakusama}からもえました', 'Persetujuan datang dari staf maupun pelanggan.', 'Consent came not only from staff but customers too.'),
              ('{touron}では{yuzuru}{kokoro}のみならず、{goui}も{taisetsu}です', 'Dalam debat, sikap mengalah dan sepakat penting.', 'In debate, yielding and agreement both matter.'),
              ('{yokohama}は{japan}のみならず、{world-n}の{boueki}をささえています', 'Yokohama menopang dagang Jepang dan juga dunia.', 'Yokohama supports trade for Japan and the world.'),
              ('{shinpan}は{seiseki}のみならず、{doryoku}も{watch-masu}', 'Penilaian melihat prestasi maupun usaha keras.', 'Judgment looks at effort as well as grades.'),
          ])
    return s.build()


def s12(kanji):
    s = _src(12, ('Jalur Kereta & Teluk', 'Railways & Bay Bridge'), [
        W('kidou', 'きどう', 'lintasan, jalur rel', 'orbit, track', '軌道'),
        W('shutoken', 'しゅとけん', 'wilayah ibu kota', 'capital region', '首都圏'),
        W('kinkou', 'きんこう', 'pinggiran kota dekat', 'suburbs', '近郊'),
        W('kuyakusho', 'くやくしょ', 'kantor distrik', 'ward office', '区役所'),
        W('gun-county', 'ぐん', 'kabupaten', 'county', '郡'),
        W('rosen', 'ろせん', 'rute jalur kereta', 'rail line', '路線'),
        W('unkou', 'うんこう', 'pengoperasian kereta', 'train operation', '運行'),
        W('koutsuu-n2', 'こうつうもう', 'jaringan transportasi', 'transit network', '交通網'),
        W('shinkansen-n2', 'とっきゅう', 'kereta ekspres terbatas', 'limited express', '特急'),
        W('teisha', 'ていしゃ', 'berhenti di stasiun', 'train stop', '停車'),
    ], kanji)
    s.pat('wo-kawakiri-ni', 'Nをかわきりに',
          ('Pakai Nをかわきりに saat sesuatu dimulai dari N lalu menyebar atau berlanjut ke banyak tempat/hal.',
           'Use Nをかわきりに when a trend or project starts with N and spreads across many places.'),
          ('Pakai をかわきりに sesudah kata benda untuk arti "dimulai dari … lalu meluas"',
           'Use をかわきりに after a noun to mean "starting with … and spreading"'),
          ('Dimulai dari', 'Starting with'),
          ['kidou', 'shutoken', 'rosen', 'koutsuu-n2'], [
              ('{yokohama}をかわきりに、{shutoken}の{rosen}が{kakudai}しました', 'Dimulai dari Yokohama, jalur kereta ibu kota meluas.', 'Starting in Yokohama, capital rail lines expanded.'),
              ('{wangan}の{kidou}をかわきりに、{koutsuu-n2}が{convenient}に{naru-mashita}', 'Dimulai dari jalur teluk, transportasi makin praktis.', 'Starting with bay tracks, transit got convenient.'),
              ('{shutoken}をかわきりに、{kankyou}の{shien}が{begin-masu}', 'Dimulai dari ibu kota, dukungan lingkungan dimulai.', 'Starting in the capital, eco support begins.'),
              ('{rosen}の{kaisei}をかわきりに、{koutsuu-n2}の{rieki}が{fuemashita}', 'Dimulai dari revisi rute, laba transit meningkat.', 'Starting with route updates, transit profits grew.'),
              ('{chuukagai}をかわきりに、{yokohama}の{chuumoku}が{world-n}へひろがりました', 'Dimulai dari Pecinan, sorotan Yokohama mendunia.', 'Starting with Chinatown, Yokohama gained world fame.'),
          ])
    s.pat('ni-hoka-naranai', 'Nにほかならない',
          ('Pakai Nにほかならない untuk menegaskan bahwa sebab atau hakikatnya "tidak lain adalah N".',
           'Use Nにほかならない to assert emphatically that the cause or essence is "none other than N".'),
          ('Pakai にほかならない sesudah kata benda untuk arti "tidak lain adalah …"',
           'Use にほかならない after a noun to mean "none other than …"'),
          ('Tidak lain adalah', 'None other than'),
          ['kinkou', 'kuyakusho', 'gun-county'], [
              ('{koutsuu-n2}の{seikou}は、{chiiki}の{kyouryoku}にほかなりません', 'Sukses jaringan transit tak lain buah kerja sama.', 'Transit success is none other than regional teamwork.'),
              ('{kinkou}の{seichou}は、{rosen}の{kakudai}にほかなりません', 'Tumbuhnya pinggiran tak lain karena jalur meluas.', 'Suburban growth is simply due to rail expansion.'),
              ('{safe-na}な{drive-n}は、{every-day}の{doryoku}にほかなりません', 'Operasi aman tak lain hasil usaha tiap hari.', 'Safe driving is none other than daily effort.'),
              ('{kuyakusho}と{gun-county}の{goui}は、{shinrai}の{kekka}にほかなりません', 'Sepakat distrik dan kabupaten buah kepercayaan.', 'Ward and county agreement comes purely from trust.'),
              ('{kankyou}をまもることは、{mirai}をまもることにほかなりません', 'Menjaga lingkungan tak lain menjaga masa depan.', 'Protecting nature means protecting the future.'),
          ])
    s.pat('ni-kagitta-koto-dewa-nai', 'Nにかぎったことではない',
          ('Pakai Nにかぎったことではない untuk bilang suatu hal bukan cuma terjadi di N, di tempat lain juga.',
           'Use Nにかぎったことではない to say something is not limited only to N.'),
          ('Pakai にかぎったことではない sesudah kata benda untuk arti "tidak terbatas pada … saja"',
           'Use にかぎったことではない after a noun to mean "not limited only to …"'),
          ('Tidak terbatas pada', 'Not limited to'),
          ['unkou', 'shinkansen-n2', 'teisha'], [
              ('{kankyou}の{mondai}は{shutoken}にかぎったことではありません', 'Masalah lingkungan bukan cuma di ibu kota saja.', 'Eco issues are not limited to the capital region.'),
              ('{train}のおくれは{shinkansen-n2}にかぎったことではありません', 'Telat kereta tidak terbatas pada ekspres saja.', 'Delays are not limited to limited express trains.'),
              ('{jinkou}の{mondai}は{gun-county}にかぎったことではありません', 'Masalah penduduk tidak terbatas pada kabupaten.', 'Population issues are not limited to counties.'),
              ('{teisha}の{henkou}は{yokohama}の{rosen}にかぎったことではありません', 'Ubah perhentian bukan cuma di jalur Yokohama.', 'Stop changes are not limited to Yokohama lines.'),
              ('{safe-na}な{unkou}の{taisetsu}さは{train}にかぎったことではありません', 'Pentingnya operasi aman bukan cuma untuk kereta.', 'Safe operation matters beyond just trains.'),
          ])
    return s.build()


def s13(kanji):
    s = _src(13, ('Layanan & Pelanggan', 'Service & Customers'), [
        W('sekkyaku', 'せっきゃく', 'pelayanan tamu', 'customer service', '接客'),
        W('taiguu', 'たいぐう', 'perlakuan, fasilitas kerja', 'treatment, benefits', '待遇'),
        W('taiou', 'たいおう', 'penanganan, respons', 'response, handling', '対応'),
        W('shouchi', 'しょうち', 'maklum, siap dilaksanakan', 'acknowledgment', '承知'),
        W('keigo', 'けいご', 'bahasa hormat', 'honorific language', '敬語'),
        W('kansha', 'かんしゃ', 'rasa terima kasih', 'gratitude', '感謝'),
        W('ryoushuusho', 'りょうしゅうしょ', 'kuitansi', 'receipt', '領収書'),
        W('madoguchi', 'まどぐち', 'loket layanan', 'service counter', '窓口'),
        W('toiawase', 'といあわせ', 'pertanyaan layanan', 'inquiry', '問い合わせ'),
        W('seijitsu', 'せいじつ', 'tulus, jujur', 'sincere'),
    ], kanji)
    s.pat('to-shitara', '〜としたら',
          ('Pakai 〜としたら untuk berandai-andai: "andaikan situasinya begitu, bagaimana?"',
           'Use 〜としたら to suppose a hypothetical situation: "supposing that …, then what?"'),
          ('Pakai としたら sesudah kalimat biasa untuk arti "andaikan …"',
           'Use としたら after a plain clause to mean "supposing that …"'),
          ('Andaikan begitu', 'Supposing that'),
          ['sekkyaku', 'taiguu', 'keigo'], [
              ('{company}で{sekkyaku}を{do-v}としたら、{keigo}が{hitsuyou}です', 'Andaikan melayani tamu di kantor, perlu bahasa hormat.', 'Supposing you serve guests at work, use honorifics.'),
              ('{taiguu}がよくなるとしたら、{shain}の{doryoku}もふえます', 'Andaikan fasilitas membaik, semangat staf pun naik.', 'Supposing benefits improve, staff effort rises too.'),
              ('{okyakusama}に{ukagau-v}としたら、{teinei}な{keigo}を{use-masu}', 'Andaikan bertanya pada tamu, saya pakai bahasa hormat.', 'Supposing I ask a guest, I use polite honorifics.'),
              ('{yokohama}で{work-v}としたら、{sekkyaku}の{work-n}をえらびます', 'Andaikan kerja di Yokohama, saya pilih layanan tamu.', "Supposing I work in Yokohama, I'd pick service."),
              ('{keigo}が{hitsuyou}だとしたら、{every-day}{practice-n}を{shimasu-make}', 'Andaikan perlu bahasa hormat, saya latihan tiap hari.', 'Supposing honorifics are needed, I practice daily.'),
          ])
    s.pat('to-suru-to', '〜とすると',
          ('Pakai 〜とすると untuk menarik kesimpulan logis dari satu asumsi: "kalau benar begitu, berarti …".',
           'Use 〜とすると to draw a logical deduction from an assumption: "if that is true, then …".'),
          ('Pakai とすると sesudah kalimat biasa untuk arti "kalau benar …, berarti …"',
           'Use とすると after a plain clause to mean "assuming …, then …"'),
          ('Kalau benar begitu', 'If so, then'),
          ['taiou', 'shouchi', 'toiawase'], [
              ('{toiawase}が{many-a}とすると、{taiou}の{person}がたりません', 'Kalau benar pertanyaan banyak, staf penanganan kurang.', 'Assuming inquiries are many, response staff is short.'),
              ('{shouchi}したとすると、{tomorrow}から{keikaku}が{begin-masu}', 'Kalau benar disetujui, rencana dimulai besok.', 'Assuming it was agreed, the plan starts tomorrow.'),
              ('{ryoukin}の{kingaku}がちがうとすると、{company}へ{go-v}べきです', 'Kalau benar tarifnya salah, sebaiknya ke kantor.', 'If the fee amount is wrong, you should go there.'),
              ('{keigo}に{hours-time}がかかるとすると、{hayaku}{hajimeru-v}べきです', 'Kalau bahasa hormat makan waktu, mulai lebih cepat.', 'If honorifics take time, you should start early.'),
              ('{taiou}がおくれたとすると、{shinrai}をうしなうかもしれません', 'Kalau penanganannya telat, kepercayaan bisa hilang.', 'If response was delayed, we might lose trust.'),
          ])
    s.pat('ni-seyo', 'Nにせよ',
          ('Pakai Nにせよ untuk "baik … maupun …, tetap sama saja" dalam ragam lebih formal dari にしろ.',
           'Use Nにせよ for "whether … or …, either way" in a more formal register than にしろ.'),
          ('Pakai にせよ sesudah kata benda untuk arti "baik … maupun … (resmi)"',
           'Use にせよ after a noun to mean "whether … or … (formal)"'),
          ('Baik … maupun (resmi)', 'Whether … or'),
          ['kansha', 'ryoushuusho', 'madoguchi', 'seijitsu'], [
              ('{madoguchi}にせよ{toiawase}にせよ、{seijitsu}な{taiou}が{taisetsu}です', 'Baik di loket maupun pesan, layanan tulus penting.', 'At the counter or by inquiry, sincere care matters.'),
              ('{shain}にせよ{okyakusama}にせよ、{kansha}の{kokoro}が{taisetsu}です', 'Baik staf maupun tamu, rasa terima kasih penting.', 'Whether staff or guest, gratitude is important.'),
              ('{keigo}にせよふつうの{word-n}にせよ、{teinei}に{speak-v}べきです', 'Baik bahasa hormat maupun biasa, bicaralah sopan.', 'Honorifics or plain speech, one should speak politely.'),
              ('{ryoushuusho}にせよ{joushaken}にせよ、{taisetsu}にしまっておきます', 'Baik kuitansi maupun tiket, saya simpan baik-baik.', 'Whether receipt or ticket, I keep it safely.'),
              ('{sekkyaku}にせよ{eigyou}にせよ、{shinrai}がいちばんです', 'Baik layanan maupun jualan, kepercayaan nomor satu.', 'Whether service or sales, trust comes first.'),
          ])
    return s.build()


def s14(kanji):
    s = _src(14, ('Media & Berita Kota', 'Media & City News'), [
        W('shinkan', 'しんかん', 'buku terbitan baru', 'new publication', '新刊'),
        W('keisai', 'けいさい', 'pemuatan artikel', 'publication', '掲載'),
        W('keiji', 'けいじ', 'papan pengumuman', 'notice, bulletin', '掲示'),
        W('denpa', 'でんぱ', 'penyebaran informasi', 'propagation, spread', '伝播'),
        W('senden', 'せんでん', 'promosi, iklan', 'publicity', '宣伝'),
        W('kiji', 'きじ', 'artikel berita', 'article', '記事'),
        W('houdou', 'ほうどう', 'peliputan berita', 'news coverage', '報道'),
        W('dokusha', 'どくしゃ', 'pembaca', 'reader', '読者'),
        W('kankou-book', 'しゅざい', 'liputan wawancara', 'news gathering', '取材'),
        W('wadai', 'わだい', 'topik pembicaraan', 'topic of talk', '話題'),
    ], kanji)
    s.pat('to-no-koto-da', '〜とのことだ',
          ('Pakai 〜とのことだ untuk menyampaikan kabar atau informasi yang diterima dari pihak lain (resmi).',
           'Use 〜とのことだ to relay news or information heard from another person (formal).'),
          ('Pakai とのことだ sesudah kalimat untuk arti "katanya / menurut kabar …"',
           'Use とのことだ after a clause to mean "word has it that …"'),
          ('Menurut kabar', 'Word has it'),
          ['shinkan', 'keisai', 'kiji', 'houdou'], [
              ('{shinkan}の{book}は{next-year}にでるとのことです', 'Menurut kabar, buku terbitan baru keluar tahun depan.', 'Word has it the new book comes out next year.'),
              ('{yokohama}の{kiji}が{magazine}に{keisai}されるとのことです', 'Katanya artikel Yokohama dimuat di majalah.', 'I heard the Yokohama article will run in a magazine.'),
              ('{houdou}によると、{tenrankai}は{seikou}したとのことです', 'Menurut peliputan, pameran seninya berhasil.', 'According to coverage, the exhibition succeeded.'),
              ('{kiji}の{naiyou}が{tomorrow}かわるとのことです', 'Katanya isi artikel itu akan berubah besok.', "Word has it the article's contents change tomorrow."),
              ('{houdou}の{kekka}は{kiroku}にのるとのことです', 'Katanya hasil peliputan masuk ke catatan resmi.', 'They say the coverage results go into the record.'),
          ])
    s.pat('to-sarete-iru', '〜とされている',
          ('Pakai 〜とされている untuk sesuatu yang diakui, dianggap, atau ditetapkan secara umum.',
           'Use 〜とされている for something generally regarded, believed, or recognized as true.'),
          ('Pakai とされている sesudah kalimat untuk arti "dianggap / diyakini sebagai …"',
           'Use とされている after a clause to mean "is regarded / considered to be …"'),
          ('Dianggap secara umum', 'Widely regarded as'),
          ['keiji', 'denpa', 'dokusha'], [
              ('{yokohama}は{boueki}の{kiso}をつくった{town}とされています', 'Yokohama dianggap kota pembangun fondasi dagang.', 'Yokohama is seen as the city that built trade roots.'),
              ('{bunka}の{denpa}には{magazine}や{book}が{taisetsu}だとされています', 'Buku dan majalah dianggap penting bagi budaya.', 'Books and magazines are seen as key for culture.'),
              ('{this-n}{kiji}は{dokusha}の{kokoro}をうごかしたとされています', 'Artikel ini dianggap telah menggerakkan pembaca.', 'This article is said to have moved its readers.'),
              ('{keiji}の{rule-n}は{minna}がまもるべきだとされています', 'Aturan di papan ditetapkan wajib dipatuhi semua.', 'Posted rules are expected to be followed by all.'),
              ('{shinkan}の{book}は{rekishi}の{taisetsu}な{kiroku}とされています', 'Buku baru itu dianggap catatan sejarah berharga.', 'The new book is seen as a valuable history record.'),
          ])
    s.pat('to-mieru', '〜とみえる',
          ('Pakai 〜とみえる untuk dugaan kuat berdasarkan tanda-tanda yang terlihat di depan mata.',
           'Use 〜とみえる to make a strong inference from visible clues right in front of you.'),
          ('Pakai とみえる sesudah kalimat biasa untuk arti "tampaknya / kelihatannya …"',
           'Use とみえる after a plain clause to mean "it seems / apparently …"'),
          ('Tampaknya dari tanda', 'Apparently'),
          ['senden', 'kankou-book', 'wadai'], [
              ('{senden}が{seikou}したとみえて、{shop}に{person}が{many-a}です', 'Tampaknya promosi sukses, banyak orang di toko.', 'Apparently the ad worked; the shop is crowded.'),
              ('{kiji}が{wadai}になったとみえて、{dokusha}が{fuemashita}', 'Tampaknya artikel jadi topik, pembacanya naik.', 'Seems the article trended; readership grew.'),
              ('{kankou-book}が{owatta}とみえて、{houdou}の{car}がかえりました', 'Tampaknya liputan usai, mobil berita sudah pulang.', 'Seems the interview ended; the news van left.'),
              ('{rain}がやんだとみえて、{person}が{umbrella}をとじました', 'Tampaknya hujan reda, orang-orang menutup payung.', 'Seems the rain stopped; people closed umbrellas.'),
              ('{kare}は{kiji}を{read-ta}とみえて、{wadai}をよく{know-te-imasu}', 'Tampaknya dia baca artikelnya, paham topiknya.', 'He seems to have read it; he knows the topic well.'),
          ])
    return s.build()


def s15(kanji):
    s = _src(15, ('Festival Pelabuhan', 'Harbor Festival'), [
        W('iwau', 'いわう', 'merayakan', 'to celebrate', '祝う'),
        W('kaisai', 'かいさい', 'penyelenggaraan acara', 'holding an event', '開催'),
        W('enkai', 'えんかい', 'jamuan pesta', 'banquet', '宴会'),
        W('hakushu', 'はくしゅ', 'tepuk tangan', 'applause', '拍手'),
        W('shikisai', 'しきさい', 'tata warna', 'color, hue', '色彩'),
        W('kangei', 'かんげい', 'penyambutan', 'welcome', '歓迎'),
        W('jushou', 'じゅしょう', 'menerima penghargaan', 'winning an award', '受賞'),
        W('okurimono', 'おくりもの', 'bingkisan, hadiah', 'gift', '贈り物'),
        W('hanabi-n2', 'うちあげ', 'peluncuran kembang api', 'launch, fireworks sendoff'),
        W('seidai', 'せいだい', 'meriah, megah', 'grand, splendid'),
    ], kanji)
    s.pat('kagiri-da', '〜かぎりだ',
          ('Pakai 〜かぎりだ sesudah kata sifat perasaan untuk rasa yang sungguh luar biasa (resmi).',
           'Use 〜かぎりだ after an emotion adjective to express an utmost feeling (formal).'),
          ('Pakai かぎりだ sesudah kata perasaan untuk arti "sungguh sangat …"',
           'Use かぎりだ after a feeling word to mean "utmost / exceedingly …"'),
          ('Sungguh sangat', 'Utmost feeling'),
          ['iwau', 'kaisai', 'kangei', 'jushou'], [
              ('{jushou}を{minna}で{iwau}ことができて、{ureshii}かぎりです', 'Bisa rayakan penghargaan bersama, sungguh bahagia.', 'Celebrating the award together brings pure joy.'),
              ('{yokohama}の{kangei}は、{kokoro}から{ureshii}かぎりです', 'Penyambutan Yokohama sungguh amat membahagiakan.', "Yokohama's warm welcome is truly joyful indeed."),
              ('{kaisai}が{seikou}して、{kandou}するかぎりです', 'Acara terselenggara sukses, sungguh luar biasa haru.', "With the event succeeding, I'm deeply moved."),
              ('{friend}とわかれるのは、{lonely-a}かぎりです', 'Berpisah dengan teman rasanya sungguh amat sepi.', 'Parting with friends feels lonely in the extreme.'),
              ('{yokohama}の{kangei}によばれて、{ureshii}かぎりです', 'Diundang ke penyambutan Yokohama, sungguh senang.', "Invited to Yokohama's welcome, I'm delighted."),
          ])
    s.pat('kagiri-dewa', '〜かぎりでは',
          ('Pakai 〜かぎりでは untuk membatasi pernyataan: "sejauh yang saya tahu / dengar / lihat".',
           'Use 〜かぎりでは to qualify a statement: "as far as I know / heard / saw".'),
          ('Pakai かぎりでは sesudah tahu/lihat/dengar untuk arti "sejauh yang saya …"',
           'Use かぎりでは after know/see/hear to mean "as far as I …"'),
          ('Sejauh yang tahu', 'As far as I know'),
          ['enkai', 'hakushu', 'shikisai'], [
              ('{self}が{shitteiru}かぎりでは、{kaisai}は{seikou}でした', 'Sejauh yang saya tahu, acaranya berlangsung sukses.', 'As far as I know, the event was a success.'),
              ('{kiita}かぎりでは、{enkai}には{kankoukyaku}も{come-masu}', 'Sejauh yang saya dengar, turis juga datang.', 'From what I heard, tourists join the banquet too.'),
              ('{see-ta}かぎりでは、{shikisai}がいちばん{pretty}でした', 'Sejauh yang saya lihat, tata warnanya terindah.', 'From what I saw, the coloring was the prettiest.'),
              ('{shirabeta}かぎりでは、{jushou}の{hakushu}がながくつづきました', 'Sejauh yang saya cek, tepuk tangannya lama.', 'As far as I checked, applause lasted a long time.'),
              ('{read-ta}かぎりでは、{yokohama}の{matsuri}は{next-year}も{kaisai}されます', 'Sejauh yang saya baca, festivalnya ada lagi.', 'From what I read, the festival returns next year.'),
          ])
    s.pat('wo-kagiri-ni', 'Nをかぎりに',
          ('Pakai Nをかぎりに untuk menandai N sebagai batas terakhir sebelum sesuatu berakhir atau berhenti.',
           'Use Nをかぎりに to mark N as the final point when something ends for good.'),
          ('Pakai をかぎりに sesudah waktu/acara untuk arti "dengan … sebagai yang terakhir"',
           'Use をかぎりに after a time/event to mean "ending with … as the last"'),
          ('Berakhir di batas', 'Ending with'),
          ['okurimono', 'hanabi-n2', 'seidai'], [
              ('{today}の{enkai}をかぎりに、{yokohama}の{work-n}が{end-masu}', 'Dengan jamuan hari ini, kerja di Yokohama usai.', "Ending with today's banquet, Yokohama work ends."),
              ('{this-n}{hanabi-n2}をかぎりに、{summer}の{kaisai}が{end-masu}', 'Dengan kembang api ini, acara musim panas berakhir.', 'With this fireworks finale, the summer event ends.'),
              ('{this-month}をかぎりに、{old}{souko}の{tenji}が{end-masu}', 'Berakhir bulan ini, pameran di gudang lama tutup.', 'Ending this month, the old warehouse show closes.'),
              ('{okurimono}をわたした{hi-day}をかぎりに、{kare}は{tokyo}へ{go-masu}', 'Sejak hari beri bingkisan itu, dia ke Tokyo.', 'From the day of the gift, he leaves for Tokyo.'),
              ('{this-n}{seidai}な{ensou}をかぎりに、{gekijou}は{day-off}に{naru-masu}', 'Usai konser megah ini, gedung teater mulai libur.', 'After this grand concert, the theater takes a break.'),
          ])
    return s.build()


def s16(kanji):
    s = _src(16, ('Berangkat ke Tokyo', 'Bound for Tokyo'), [
        W('oufuku', 'おうふく', 'pulang-pergi', 'round trip', '往復'),
        W('henkan', 'へんかん', 'pengembalian', 'return, restoration', '返還'),
        W('kokyou', 'こきょう', 'kampung halaman', 'hometown', '故郷'),
        W('oshii', 'おしい', 'sayang sekali', 'regrettable', '惜しい'),
        W('natsukashii', 'なつかしい', 'penuh kenangan', 'nostalgic', '懐かしい'),
        W('shitau', 'したう', 'mengagumi, merindukan', 'to adore, yearn for', '慕う'),
        W('nobiru', 'のびる', 'tumbuh, berkembang', 'to grow, extend', '伸びる'),
        W('tabidachi', 'たびだち', 'keberangkatan baru', 'setting off on a journey', '旅立ち'),
        W('shuppatsu-n2', 'しんろ', 'arah langkah masa depan', 'future path', '進路'),
        W('kioku', 'きおく', 'ingatan, kenangan', 'memory, recollection', '記憶'),
    ], kanji)
    s.pat('te-koso', 'Vてこそ',
          ('Pakai Vてこそ untuk menekankan bahwa justru setelah melakukan V, barulah nilai sejatinya terasa.',
           'Use Vてこそ to stress that only after actually doing V can you truly appreciate something.'),
          ('Pakai てこそ sesudah bentuk て untuk arti "justru setelah … barulah"',
           'Use てこそ after て-form to mean "only by doing …"'),
          ('Justru setelah', 'Only after doing'),
          ['kokyou', 'natsukashii', 'nobiru', 'tabidachi'], [
              ('{kokyou}をはなれてこそ、{family}の{taisetsu}さが{understand-masu}', 'Setelah tinggalkan kampung, baru terasa keluarga.', 'Only after leaving home do you value your family.'),
              ('{doryoku}してこそ、{nouryoku}は{nobiru}でしょう', 'Dengan berusaha keras, barulah kemampuan tumbuh.', 'Only by working hard will your ability grow.'),
              ('{yokohama}にすんでこそ、{shiokaze}のよさが{understand-masu}', 'Setelah tinggal di Yokohama, terasa angin laut.', 'Only by living in Yokohama do you love its breeze.'),
              ('{tabidachi}を{experience}してこそ、{natsukashii}{kokoro}が{understand-masu}', 'Setelah alami keberangkatan, paham rasa rindu.', 'Only after setting off do you feel nostalgia.'),
              ('{chousen}してこそ、{new}{mirai}がひらけます', 'Dengan menantang diri, barulah masa depan terbuka.', 'Only by taking challenges does a new future open.'),
          ])
    s.pat('te-kara-to-iu-mono', 'Vてからというもの',
          ('Pakai Vてからというもの untuk perubahan besar yang terus berlangsung sejak satu kejadian tertentu.',
           'Use Vてからというもの for a lasting change that started right after a specific event.'),
          ('Pakai てからというもの sesudah bentuk て untuk arti "sejak … terus berubah"',
           'Use てからというもの after て-form to mean "ever since … (ongoing change)"'),
          ('Sejak … terus berubah', 'Ever since (change)'),
          ['oufuku', 'henkan', 'shitau'], [
              ('{yokohama}へきてからというもの、{every-day}がたのしくなりました', 'Sejak ke Yokohama, tiap hari terus menyenangkan.', 'Ever since coming to Yokohama, every day is fun.'),
              ('{teacher}を{shitau}ようになってからというもの、{benkyou}が{nobiru}ように{naru-mashita}', 'Sejak kagumi guru, belajarku terus berkembang.', 'Ever since admiring my teacher, study has grown.'),
              ('{oufuku}の{joushaken}をかってからというもの、{tokyo}へよく{go-masu}', 'Sejak beli tiket PP, saya sering ke Tokyo.', 'Ever since buying a round-trip ticket, I visit Tokyo.'),
              ('{book}を{henkan}してからというもの、{new}{shinkan}を{read-masu}', 'Sejak kembalikan buku, saya baca terbitan baru.', 'Ever since returning that book, I read new issues.'),
              ('{wangan}を{aruite}からというもの、{sea}が{like-na}に{naru-mashita}', 'Sejak jalan di teluk, saya jadi suka laut.', 'Ever since walking the bayfront, I love the sea.'),
          ])
    s.pat('shidai-da', '〜しだいだ',
          ('Pakai 〜しだいだ di akhir penjelasan resmi untuk "begitulah duduk perkaranya / kronologinya".',
           'Use 〜しだいだ at the end of a formal explanation to say "and that is how it came to be".'),
          ('Pakai しだいだ sesudah kalimat untuk arti "begitulah duduk perkaranya"',
           'Use しだいだ after a clause to mean "such is how it happened"'),
          ('Begitulah kronologinya', 'Such is how it happened'),
          ['oshii', 'shuppatsu-n2', 'kioku'], [
              ('{yokohama}をはなれるのは{oshii}ですが、{tokyo}へいくことになったしだいです', 'Sayang tinggalkan Yokohama, begitulah ke Tokyo.', "Sad to leave Yokohama, that's how I go to Tokyo."),
              ('{shuppatsu-n2}をかんがえたすえに、{tabidachi}をきめたしだいです', 'Usai pikirkan masa depan, saya putuskan berangkat.', 'After weighing my path, I decided to set off.'),
              ('{kansha}をつたえたくて、{okurimono}をおくったしだいです', 'Ingin berterima kasih, begitulah saya kirim kado.', "Wanting to give thanks, that's why I sent a gift."),
              ('{kioku}をむねに、{new}{chousen}をはじめるしだいです', 'Dengan ingatan di dada, saya mulai tantangan baru.', 'Holding memories close, I begin a new challenge.'),
              ('{goui}をえたので、{keikaku}を{kaisai}するしだいです', 'Karena sudah sepakat, begitulah acara digelar.', "Having gained agreement, that's why we hold it."),
          ])
    return s.build()
