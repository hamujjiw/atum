"""Katalog kanji N2 Kota 9 Yokohama: Paw 193–216, 120 kanji (5 per Paw).

Format baris sama dengan `n3/kanji_nagoya.py`. Tiap kanji dikenalkan lewat kata baru Yokohama di Paw sumbernya;
`split24(word_first=True)` menaruh tiap kanji di Paw tempat katanya sudah dikenal. Nomor Paw ditulis ulang `build.py`.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
193|浜|ヒン|はま|pantai; pesisir|beach, seashore|横浜|よこはま|Yokohama|Yokohama
193|湾|ワン|-|teluk|bay, gulf|湾岸|わんがん|tepi teluk|bayfront
193|貿|ボウ|-|perdagangan|trade|貿易|ぼうえき|perdagangan|trade
193|契|ケイ|ちぎ.る|janji; kontrak|pledge, contract|契約|けいやく|kontrak|contract
193|航|コウ|-|berlayar; penerbangan|navigate, sail|航海|こうかい|pelayaran|voyage
193|泊|ハク|と.まる・と.める|menginap|stay overnight|宿泊|しゅくはく|menginap, bermalam|staying overnight
193|眺|チョウ|なが.める|memandang|gaze at, view|眺める|ながめる|memandang|to gaze at
193|灯|トウ|ひ・あかり|lampu; lentera|lamp, light|灯台|とうだい|mercusuar|lighthouse
193|華|カ・ケ|はな|megah; Tionghoa|splendor, flower|中華街|ちゅうかがい|Pecinan|Chinatown
193|街|ガイ・カイ|まち|jalan kota; distrik|boulevard, district|中華街|ちゅうかがい|Pecinan|Chinatown
193|香|コウ・キョウ|か・かお.り|aroma; harum|fragrance, scent|香り|かおり|aroma|fragrance
193|蒸|ジョウ|む.す・む.れる|mengukus; uap|steam|蒸す|むす|mengukus|to steam
193|焼|ショウ|や.く・や.ける|memanggang; membakar|bake, grill|焼く|やく|memanggang|to grill, bake
193|辛|シン|から.い・つら.い|pedas; berat|spicy; painful|辛い|からい|pedas|spicy
193|皿|ベイ|さら|piring|plate, dish|皿|さら|piring|plate
193|倉|ソウ|くら|gudang|warehouse|倉庫|そうこ|gudang|warehouse
193|庫|コ・ク|くら|tempat simpan|storehouse|倉庫|そうこ|gudang|warehouse
193|展|テン|-|pameran; membentang|exhibit, unfold|展示|てんじ|pameran|exhibition
193|彫|チョウ|ほ.る|mengukir|carve, sculpt|彫刻|ちょうこく|patung ukiran|sculpture
193|筆|ヒツ|ふで|kuas tulis|writing brush|筆|ふで|kuas tulis|writing brush
193|劇|ゲキ|-|drama; teater|drama, play|劇場|げきじょう|gedung teater|theater
193|芸|ゲイ|-|seni; keterampilan|art, craft|芸術|げいじゅつ|seni, kesenian|art, the arts
193|奏|ソウ|かな.でる|memainkan musik|play music|演奏|えんそう|pertunjukan musik|musical performance
193|営|エイ|いとな.む|menjalankan usaha|manage, operate|営業|えいぎょう|penjualan, operasional|sales, business
193|販|ハン|-|menjual; niaga|marketing, sell|販売|はんばい|penjualan|sales
193|企|キ|くわだ.てる|merencanakan; perusahaan|plan, enterprise|企業|きぎょう|perusahaan|enterprise
193|株|シュ|かぶ|saham; tunggul|stock, share|株式|かぶしき|saham|stock, shares
193|税|ゼイ|-|pajak|tax|税金|ぜいきん|pajak|tax
193|益|エキ・ヤク|-|keuntungan; manfaat|benefit, profit|利益|りえき|keuntungan|profit
193|損|ソン|そこ.なう・そこ.ねる|rugi; rusak|loss, damage|損失|そんしつ|kerugian|loss
193|協|キョウ|-|kerja sama|cooperate|協力|きょうりょく|kerja sama|cooperation
193|援|エン|-|membantu; mendukung|support, aid|支援|しえん|dukungan|support
193|促|ソク|うなが.す|mendorong; mempercepat|urge, promote|促進|そくしん|dorongan, promosi|promotion
193|改|カイ|あらた.める・あらた.まる|memperbarui; memperbaiki|reform, improve|改正|かいせい|revisi, perbaikan aturan|revision, amendment
193|拡|カク|ひろ.がる・ひろ.げる|memperluas|expand, enlarge|拡大|かくだい|perluasan|expansion
193|挑|チョウ|いど.む|menantang|challenge|挑戦|ちょうせん|tantangan|challenge
193|遂|スイ|と.げる|menuntaskan|accomplish|遂げる|とげる|menuntaskan|to accomplish
193|績|セキ|-|prestasi; hasil|achievements|成績|せいせき|nilai, prestasi|results, grades
193|貨|カ|-|mata uang; barang dagang|currency, freight|通貨|つうか|mata uang|currency
193|幣|ヘイ|-|uang kertas|paper money|紙幣|しへい|uang kertas|banknote
193|券|ケン|-|tiket; kupon|ticket, coupon|乗車券|じょうしゃけん|tiket naik|boarding ticket
193|預|ヨ|あず.ける・あず.かる|menitipkan; menabung|deposit, entrust|預金|よきん|tabungan bank|bank deposit
193|換|カン|か.える・か.わる|menukar|exchange|交換|こうかん|pertukaran|exchange
193|額|ガク|ひたい|jumlah uang; bingkai|amount; forehead|金額|きんがく|jumlah uang|amount of money
193|率|リツ・ソツ|ひき.いる|rasio; memimpin|ratio, rate|確率|かくりつ|peluang, probabilitas|probability
193|波|ハ|なみ|ombak; gelombang|wave|波|なみ|ombak|wave
193|潮|チョウ|しお|pasang surut; air laut|tide, salt water|潮風|しおかぜ|angin laut|sea breeze
193|砂|サ・シャ|すな|pasir|sand|砂浜|すなはま|pantai berpasir|sandy beach
193|沖|チュウ|おき|lepas pantai|open sea|沖|おき|lepas pantai|offshore
193|漁|ギョ・リョウ|-|perikanan|fishing|漁業|ぎょぎょう|perikanan|fishery
193|網|モウ|あみ|jaring|netting|網|あみ|jaring|net
193|貝|バイ|かい|kerang|shellfish|赤貝|あかがい|kerang merah|ark shell
193|潜|セン|ひそ.む・もぐ.る|menyelam|dive, submerge|潜る|もぐる|menyelam|to dive
193|暴|ボウ・バク|あば.く・あば.れる|ganas; kasar|outburst, violent|暴風|ぼうふう|angin badai|windstorm
193|雷|ライ|かみなり|petir; guntur|thunder, lightning|雷|かみなり|petir|thunder
193|霧|ム|きり|kabut|fog, mist|霧|きり|kabut|fog
193|氷|ヒョウ|こおり・ひ|es|ice|氷|こおり|es|ice
193|災|サイ|わざわ.い|bencana|disaster|災害|さいがい|bencana alam|disaster
193|避|ヒ|さ.ける|menghindari; mengungsi|avoid, evade|避難|ひなん|evakuasi|evacuation
193|救|キュウ|すく.う|menyelamatkan|rescue, save|救助|きゅうじょ|penyelamatan|rescue
193|碑|ヒ|-|prasasti; monumen batu|tombstone, monument|石碑|せきひ|prasasti batu|stone monument
193|遺|イ・ユイ|-|warisan; peninggalan|bequeath, leave behind|遺産|いさん|warisan|heritage
193|跡|セキ|あと|jejak; bekas|tracks, ruins|遺跡|いせき|situs sejarah|historic ruins
193|武|ブ・ム|-|militer; kesatria|warrior, military|武道|ぶどう|seni bela diri|martial arts
193|幕|マク・バク|-|tirai; kesyogunan|curtain; shogunate|幕府|ばくふ|kesyogunan|shogunate
193|府|フ|-|pemerintahan; prefektur kota|municipality, government|幕府|ばくふ|kesyogunan|shogunate
193|塔|トウ|-|menara; pagoda|tower, pagoda|塔|とう|menara|tower
193|礎|ソ|いしずえ|fondasi; dasar|cornerstone|基礎|きそ|dasar, fondasi|foundation
193|装|ソウ・ショウ|よそお.う|berhias; pakaian|attire, dress|装飾|そうしょく|dekorasi|decoration
193|飾|ショク|かざ.る|menghias|decorate|装飾|そうしょく|dekorasi|decoration
193|衣|イ|ころも|pakaian; baju|garment, clothes|衣服|いふく|pakaian|clothing
193|帽|ボウ|-|topi|cap, hat|帽子|ぼうし|topi|hat, cap
193|袋|タイ|ふくろ|kantong; tas|sack, bag|袋|ふくろ|kantong|bag, pouch
193|鏡|キョウ|かがみ|cermin|mirror|鏡|かがみ|cermin|mirror
193|整|セイ|ととの.える・ととの.う|merapikan; menata|organize, arrange|整理|せいり|perapian, penataan|organizing
193|討|トウ|う.つ|membahas; menyerang|discuss; chastise|討論|とうろん|diskusi, debat|debate
193|譲|ジョウ|ゆず.る|mengalah; menyerahkan|defer, yield|譲る|ゆずる|memberi jalan, menyerahkan|to yield, hand over
193|妥|ダ|-|kompromi; patut|gentle, compromise|妥協|だきょう|kompromi|compromise
193|諾|ダク|-|menyetujui|consent, assent|承諾|しょうだく|persetujuan|consent
193|拒|キョ|こば.む|menolak|repel, refuse|拒否|きょひ|penolakan|refusal
193|撤|テツ|-|menarik kembali|remove, withdraw|撤回|てっかい|pencabutan|withdrawal
193|廃|ハイ|すた.れる・すた.る|menghapuskan; usang|abolish, obsolete|廃止|はいし|penghapusan|abolition
193|審|シン|-|memeriksa; meninjau|hearing, judge|審判|しんぱん|wasit, penilaian|referee, judgment
193|軌|キ|-|rel; lintasan|rut, track, orbit|軌道|きどう|lintasan, jalur|orbit, track
193|環|カン|-|cincin; lingkungan|ring, circle|環境|かんきょう|lingkungan|environment
193|域|イキ|-|wilayah; kawasan|region, range|地域|ちいき|wilayah|region, area
193|圏|ケン|-|lingkup; zona|sphere, zone|首都圏|しゅとけん|wilayah ibu kota|capital region
193|郊|コウ|-|pinggiran kota|outskirts, suburbs|近郊|きんこう|pinggiran kota|suburbs
193|区|ク|-|distrik; pembagian|ward, district|区役所|くやくしょ|kantor distrik|ward office
193|郡|グン|-|kabupaten|county, district|郡|ぐん|kabupaten|county
193|接|セツ|つ.ぐ|menyambung; melayani|touch, contact|接客|せっきゃく|pelayanan tamu|customer service
193|遇|グウ|-|perlakuan; bertemu|treat, encounter|待遇|たいぐう|perlakuan, fasilitas|treatment, pay
193|応|オウ|こた.える|menanggapi; sesuai|respond, apply|対応|たいおう|penanganan, respons|response, handling
193|伺|シ|うかが.う|bertanya; berkunjung (rendah hati)|inquire, visit (humble)|伺う|うかがう|bertanya, berkunjung (rendah hati)|to ask, visit (humble)
193|承|ショウ|うけたまわ.る|menerima; mengerti|acquiesce, hear|承知|しょうち|maklum, siap|acknowledgment
193|敬|ケイ|うやま.う|menghormati|respect, revere|敬語|けいご|bahasa hormat|honorific language
193|謝|シャ|あやま.る|berterima kasih; minta maaf|apologize, thank|感謝|かんしゃ|rasa terima kasih|gratitude
193|領|リョウ|-|wilayah; menerima|jurisdiction, receive|領収書|りょうしゅうしょ|kuitansi|receipt
193|刊|カン|-|terbitan; cetak|publish, carve|新刊|しんかん|buku terbitan baru|new publication
193|載|サイ|の.せる・の.る|memuat; menaruh|load, publish|掲載|けいさい|pemuatan|publication
193|掲|ケイ|かか.げる|memasang pengumuman|put up, display|掲示|けいじ|pengumuman|notice, bulletin
193|録|ロク|-|mencatat; merekam|record|記録|きろく|catatan, rekor|record
193|誌|シ|-|majalah; catatan|document, magazine|雑誌|ざっし|majalah|magazine
193|編|ヘン|あ.む|menyunting; merajut|compile, edit, knit|編集|へんしゅう|penyuntingan|editing
193|宣|セン|-|mengumumkan|proclaim, announce|宣伝|せんでん|promosi, iklan|publicity, promotion
193|祝|シュク・シュウ|いわ.う|merayakan|celebrate|祝う|いわう|merayakan|to celebrate
193|催|サイ|もよお.す|mengadakan acara|sponsor, hold|開催|かいさい|penyelenggaraan|holding (an event)
193|宴|エン|-|jamuan; pesta|banquet, feast|宴会|えんかい|jamuan pesta|banquet
193|拍|ハク・ヒョウ|-|tepuk; ketukan|clap, beat|拍手|はくしゅ|tepuk tangan|applause
193|彩|サイ|いろど.る|mewarnai; corak|vivid, coloring|色彩|しきさい|tata warna|color, hue
193|歓|カン|-|sukacita; menyambut|delight, joy|歓迎|かんげい|penyambutan|welcome
193|賞|ショウ|-|hadiah; penghargaan|prize, award|受賞|じゅしょう|menerima penghargaan|winning an award
193|贈|ゾウ・ソウ|おく.る|menghadiahkan|presents, give|贈り物|おくりもの|bingkisan, hadiah|gift, present
193|往|オウ|-|pergi; berlalu|journey, go|往復|おうふく|pulang-pergi|round trip
193|還|カン|-|kembali|send back, return|返還|へんかん|pengembalian|return, restoration
193|郷|キョウ・ゴウ|-|kampung halaman|hometown|故郷|こきょう|kampung halaman|hometown
193|惜|セキ|お.しい・お.しむ|sayang; berat melepas|pity, begrudge|惜しい|おしい|sayang sekali|regrettable
193|懐|カイ|ふところ・なつ.かしい|rindu; kenangan|nostalgia, pocket|懐かしい|なつかしい|penuh kenangan|nostalgic
193|慕|ボ|した.う|merindukan; mengagumi|yearn for, adore|慕う|したう|mengagumi, merindukan|to adore, yearn for
193|伸|シン|の.びる・の.ばす|memanjang; berkembang|stretch, grow|伸びる|のびる|tumbuh, berkembang|to grow, extend
"""

KANJI = parse(_DATA)

CARRIERS = [
    ('浜', 'yokohama', 'はま'),
    ('湾', 'wangan', 'わん'),
    ('貿', 'boueki', 'ぼう'),
    ('契', 'keiyaku', 'けい'),
    ('航', 'koukai', 'こう'),
    ('泊', 'shukuhaku', 'はく'),
    ('眺', 'nagameru', 'なが'),
    ('灯', 'toudai', 'とう'),
    ('華', 'chuukagai', 'か'),
    ('街', 'chuukagai', 'がい'),
    ('香', 'kaori', 'かお'),
    ('蒸', 'musu', 'む'),
    ('焼', 'yaku', 'や'),
    ('辛', 'spicy', 'から'),
    ('皿', 'plate', 'さら'),
    ('倉', 'souko', 'そう'),
    ('庫', 'souko', 'こ'),
    ('展', 'tenji', 'てん'),
    ('彫', 'choukoku', 'ちょう'),
    ('筆', 'fude', 'ふで'),
    ('劇', 'gekijou', 'げき'),
    ('芸', 'geijutsu', 'げい'),
    ('奏', 'ensou', 'そう'),
    ('営', 'eigyou', 'えい'),
    ('販', 'hanbai', 'はん'),
    ('企', 'kigyou', 'き'),
    ('株', 'kabushiki', 'かぶ'),
    ('税', 'zeikin', 'ぜい'),
    ('益', 'rieki', 'えき'),
    ('損', 'sonshitsu', 'そん'),
    ('協', 'kyouryoku', 'きょう'),
    ('援', 'shien', 'えん'),
    ('促', 'sokushin', 'そく'),
    ('改', 'kaisei', 'かい'),
    ('拡', 'kakudai', 'かく'),
    ('挑', 'chousen', 'ちょう'),
    ('遂', 'togeru', 'と'),
    ('績', 'seiseki', 'せき'),
    ('貨', 'tsuuka', 'か'),
    ('幣', 'shihei', 'へい'),
    ('券', 'joushaken', 'けん'),
    ('預', 'yokin', 'よ'),
    ('換', 'koukan', 'かん'),
    ('額', 'kingaku', 'がく'),
    ('率', 'kakuritsu', 'りつ'),
    ('波', 'nami', 'なみ'),
    ('潮', 'shiokaze', 'しお'),
    ('砂', 'sunahama', 'すな'),
    ('沖', 'oki', 'おき'),
    ('漁', 'gyogyou', 'ぎょ'),
    ('網', 'ami', 'あみ'),
    ('貝', 'akagai', 'がい'),
    ('潜', 'moguru', 'もぐ'),
    ('暴', 'boufuu', 'ぼう'),
    ('雷', 'kaminari', 'かみなり'),
    ('霧', 'kiri', 'きり'),
    ('氷', 'koori', 'こおり'),
    ('災', 'saigai', 'さい'),
    ('避', 'hinan', 'ひ'),
    ('救', 'kyuujo', 'きゅう'),
    ('碑', 'sekihi', 'ひ'),
    ('遺', 'isan', 'い'),
    ('跡', 'iseki', 'せき'),
    ('武', 'budou', 'ぶ'),
    ('幕', 'bakufu', 'ばく'),
    ('府', 'bakufu', 'ふ'),
    ('塔', 'tou-tower', 'とう'),
    ('礎', 'kiso', 'そ'),
    ('装', 'soushoku', 'そう'),
    ('飾', 'soushoku', 'しょく'),
    ('衣', 'ifuku', 'い'),
    ('帽', 'hat', 'ぼう'),
    ('袋', 'fukuro', 'ふくろ'),
    ('鏡', 'kagami', 'かがみ'),
    ('整', 'seiri', 'せい'),
    ('討', 'touron', 'とう'),
    ('譲', 'yuzuru', 'ゆず'),
    ('妥', 'dakyou', 'だ'),
    ('諾', 'shoudaku', 'だく'),
    ('拒', 'kyohi', 'きょ'),
    ('撤', 'tekkai', 'てっ'),
    ('廃', 'haishi', 'はい'),
    ('審', 'shinpan', 'しん'),
    ('軌', 'kidou', 'き'),
    ('環', 'kankyou', 'かん'),
    ('域', 'chiiki', 'いき'),
    ('圏', 'shutoken', 'けん'),
    ('郊', 'kinkou', 'こう'),
    ('区', 'kuyakusho', 'く'),
    ('郡', 'gun-county', 'ぐん'),
    ('接', 'sekkyaku', 'せっ'),
    ('遇', 'taiguu', 'ぐう'),
    ('応', 'taiou', 'おう'),
    ('伺', 'ukagau-v', 'うかが'),
    ('承', 'shouchi', 'しょう'),
    ('敬', 'keigo', 'けい'),
    ('謝', 'kansha', 'しゃ'),
    ('領', 'ryoushuusho', 'りょう'),
    ('刊', 'shinkan', 'かん'),
    ('載', 'keisai', 'さい'),
    ('掲', 'keiji', 'けい'),
    ('録', 'kiroku', 'ろく'),
    ('誌', 'magazine', 'し'),
    ('編', 'henshuu', 'へん'),
    ('宣', 'senden', 'せん'),
    ('祝', 'iwau', 'いわ'),
    ('催', 'kaisai', 'さい'),
    ('宴', 'enkai', 'えん'),
    ('拍', 'hakushu', 'はく'),
    ('彩', 'shikisai', 'さい'),
    ('歓', 'kangei', 'かん'),
    ('賞', 'jushou', 'しょう'),
    ('贈', 'okurimono', 'おく'),
    ('往', 'oufuku', 'おう'),
    ('還', 'henkan', 'かん'),
    ('郷', 'kokyou', 'きょう'),
    ('惜', 'oshii', 'お'),
    ('懐', 'natsukashii', 'なつ'),
    ('慕', 'shitau', 'した'),
    ('伸', 'nobiru', 'の'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N2 Yokohama ke kamus `items` dan `en`, bertanda JLPT N2."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N2'
