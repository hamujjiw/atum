"""Katalog kanji N2 Kota 11 Sendai: Paw 241–264, 120 kanji (5 per Paw).

Format baris sama dengan `n2/kanji_shizuoka.py`. Kata pembawanya kata lama (N5–N2 Tokyo) atau kata baru Sendai di Paw
sumbernya; `split24(word_first=True)` menaruh tiap kanji di Paw tempat katanya sudah dikenal. Nomor Paw ditulis ulang `build.py`.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
241|仙|セン|-|pertapa; Sendai|hermit, wizard|仙台|せんだい|Sendai|Sendai
241|杉|-|すぎ|pohon cedar Jepang|cedar, cryptomeria|杉|すぎ|pohon cedar Jepang|Japanese cedar
241|祈|キ|いの.る|berdoa; memohon|pray, wish|祈る|いのる|berdoa, memohon|to pray
241|尊|ソン|たっと.い・とうと.い・たっと.ぶ・とうと.ぶ|mulia; menghormati|revered, precious, noble|尊い|とうとい|mulia, sangat berharga|noble, precious
241|周|シュウ|まわ.り|keliling; sekeliling|circumference, lap, around|一周|いっしゅう|satu putaran penuh|one full lap, circuit
241|創|ソウ|つく.る|mencipta; mendirikan|genesis, create, found|創業|そうぎょう|pendirian usaha|founding of a business
241|製|セイ|-|membuat; produksi|made in, manufacture|製造|せいぞう|pembuatan, produksi|manufacturing, production
241|誇|コ|ほこ.る|bangga; membanggakan|boast, be proud, pride|誇る|ほこる|membanggakan|to take pride in
241|蔵|ゾウ|くら|gudang; menyimpan|storehouse, hide, own|蔵|くら|gudang tradisional|storehouse, cellar
241|醸|ジョウ|かも.す|menyeduh; fermentasi|brew, cause|醸造|じょうぞう|pembuatan sake, fermentasi|brewing, fermentation
241|酔|スイ|よ.う|mabuk|drunk, intoxicated|酔う|よう|mabuk (alkohol)|to get drunk
241|瓶|ビン|-|botol; guci|bottle, vial, jar|瓶|びん|botol kaca|glass bottle
241|酢|サク|す|cuka|vinegar, sour|酢|す|cuka|vinegar
241|粉|フン|こ・こな|tepung; bubuk|flour, powder, dust|粉|こな|tepung, bubuk|flour, powder
241|糖|トウ|-|gula|sugar|糖分|とうぶん|kadar gula|sugar content
241|舌|ゼツ|した|lidah|tongue, reed|舌触り|したざわり|tekstur di lidah|mouthfeel, texture
241|炭|タン|すみ|arang; batu bara|charcoal, coal|炭火|すみび|bara api arang|charcoal fire
241|炉|ロ|-|perapian; tungku|hearth, furnace, kiln|炉端|ろばた|tepi perapian|fireside, hearthside
241|漬|-|つ.ける・つ.かる|merendam; mengasinkan|pickling, soak, steep|漬物|つけもの|acar khas Jepang|Japanese pickles
241|鉢|ハチ・ハツ|-|mangkuk; pot|bowl, pot, basin|小鉢|こばち|mangkuk lauk kecil|small side bowl
241|盆|ボン|-|nampan; festival Bon|tray, basin, lantern festival|茶盆|ちゃぼん|nampan saji teh|tea serving tray
241|厚|コウ|あつ.い|tebal; ramah|thick, heavy, kind|厚切り|あつぎり|potongan tebal|thick slice, thick-cut
241|薄|ハク|うす.い・うす.める・うす.まる・うす.らぐ・うす.れる|tipis; encer; pudar|thin, dilute, pale|薄い|うすい|tipis, ringan (rasa)|thin, mild, light
241|浪|ロウ|-|gelombang; mengembara|wandering, waves, billows|波浪|はろう|gelombang laut besar|ocean waves, swells
241|浅|セン|あさ.い|dangkal|shallow, superficial|浅い|あさい|dangkal|shallow
241|底|テイ|そこ|dasar; bagian bawah|bottom, sole, depth|海底|かいてい|dasar laut|seabed, ocean floor
241|宝|ホウ|たから|harta; pusaka|treasure, wealth, valuables|宝物|たからもの|harta karun|treasure, prized item
241|玉|ギョク|たま|permata; bola|jewel, ball, orb|玉|たま|permata, butiran bulat|jewel, orb, bead
241|珠|シュ|-|mutiara; permata|pearl, gem, jewel|真珠|しんじゅ|mutiara|pearl
241|珍|チン|めずら.しい|langka; aneh|rare, curious, strange|珍しい|めずらしい|langka, tidak biasa|rare, unusual
241|霜|ソウ|しも|embun beku|frost|霜|しも|embun beku|frost
241|嵐|-|あらし|badai|storm, tempest|嵐|あらし|badai|storm
241|虹|-|にじ|pelangi|rainbow|虹|にじ|pelangi|rainbow
241|溶|ヨウ|と.ける・と.かす・と.く|mencair; larut|melt, dissolve, thaw|溶かす|とかす|mencairkan, melarutkan|to melt, dissolve
241|暦|レキ|こよみ|kalender; penanggalan|calendar, almanac|暦|こよみ|kalender tradisional|calendar, almanac
241|宵|ショウ|よい|awal malam; senja|early evening, eve|宵空|よいぞら|langit senja awal malam|early evening sky
241|陰|イン|かげ・かげ.る|bayangan; teduh; negatif|shade, yin, negative|日陰|ひかげ|tempat teduh, bayangan|shade, shady spot
241|瞬|シュン|またた.く|sekejap; berkedip|wink, blink, instant|瞬間|しゅんかん|momen, sekejap|moment, instant
241|剣|ケン|つるぎ|pedang; bilah|sword, saber, blade|刀剣|とうけん|pedang dan bilah|swords and blades
241|刀|トウ|かたな|pedang katana; pisau|sword, katana, blade|刀|かたな|pedang Jepang|Japanese sword, katana
241|弓|キュウ|ゆみ|busur panah|bow, archery|弓|ゆみ|busur panah|bow
241|矢|シ|や|anak panah|arrow, dart|矢|や|anak panah|arrow
241|旗|キ|はた|bendera; panji|flag, banner, standard|旗|はた|bendera, panji|flag, banner
241|陣|ジン|-|barisan; markas|camp, battle array, ranks|出陣|しゅつじん|keberangkatan ke medan|departure for battle
241|兵|ヘイ・ヒョウ|-|prajurit; tentara|soldier, troops, army|兵士|へいし|prajurit, tentara|soldier
241|棟|トウ|むね・むな|gedung; bubungan atap|building wing, ridgepole|別棟|べっとう|bangunan samping, paviliun|annex, separate wing
241|廊|ロウ|-|koridor; selasar|corridor, hall, gallery|廊下|ろうか|lorong, koridor|corridor, hallway
241|床|ショウ|とこ・ゆか|lantai; tempat tidur|floor, bed, alcove|床|ゆか|lantai|floor
241|垣|-|かき|pagar halaman|hedge, fence, wall|垣根|かきね|pagar batas halaman|hedge, fence
241|塀|ヘイ|-|tembok pagar|fence, wall|塀|へい|tembok pagar|wall, fence
241|棚|-|たな|rak|shelf, rack, ledge|棚|たな|rak|shelf
241|袖|シュウ|そで|lengan baju|sleeve, wing|袖|そで|lengan baju|sleeve
241|帯|タイ|お.びる・おび|sabuk obi; zona|sash, belt, obi, zone|帯|おび|sabuk kain kimono|kimono sash, obi
241|絹|ケン|きぬ|sutra|silk|絹糸|きぬいと|benang sutra|silk thread
241|毛|モウ|け|bulu; rambut|fur, hair, feather, wool|毛|け|bulu, rambut hewan|fur, hair
241|角|カク|かど・つの|sudut; tanduk|angle, corner, horn|鹿の角|しかのつの|tanduk rusa|deer antlers
241|爪|-|つめ・つま|kuku; cakar|nail, claw, talon|爪|つめ|cakar, kuku|claw, nail
241|巣|ソウ|す|sarang|nest, hive, den|鳥の巣|とりのす|sarang burung|bird nest
241|鹿|-|しか|rusa|deer|鹿|しか|rusa|deer
241|熊|-|くま|beruang|bear|熊|くま|beruang|bear
241|鉱|コウ|-|mineral; tambang|mineral, ore, mine|鉱山|こうざん|tambang mineral|mine
241|粗|ソ|あら.い|kasar; garis besar|coarse, rough, rugged|粗い|あらい|kasar teksturnya|coarse, rough
241|軟|ナン|やわ.らか・やわ.らかい|lunak; lembut|soft, tender, flexible|軟水|なんすい|air lunak|soft water
241|硬|コウ|かた.い|keras; kaku|hard, stiff, rigid|硬水|こうすい|air sadah|hard water
241|緩|カン|ゆる.い・ゆる.やか・ゆる.む・ゆる.める|longgar; kendur|slacken, loosen, relax|緩む|ゆるむ|mengendur|to loosen, slacken
241|均|キン|-|merata; setara|level, average, equal|均等|きんとう|merata setara|equal, even
241|奥|オウ|おく|bagian dalam; dalam|heart, interior, deep|奥行き|おくゆき|kedalaman ruang|depth
241|丈|ジョウ|たけ|kokoh; panjang ukuran|length, height, sturdy|丈夫|じょうぶ|kuat|sturdy
241|倍|バイ|-|lipat; ganda|double, twice, times|倍|ばい|kali lipat|times, double
241|億|オク|-|seratus juta|hundred million|一億|いちおく|seratus juta|one hundred million
241|兆|チョウ|きざ.す・きざ.し|triliun; pertanda|trillion, portent, sign|一兆|いっちょう|satu triliun|one trillion
241|零|レイ|-|nol; kosong|zero, spill, nothing|零点|れいてん|nilai nol|zero points
241|級|キュウ|-|tingkat; kelas|class, rank, grade|初級|しょきゅう|tingkat dasar|beginner level
241|範|ハン|-|teladan; batas cakupan|pattern, example, model|規範|きはん|norma aturan|norm, standard
241|典|テン|-|kitab; kaidah; upacara|code, ceremony, canon|辞典|じてん|kamus referensi|dictionary
241|囲|イ|かこ.む・かこ.う|mengelilingi; pagar|surround, enclose, preserve|囲む|かこむ|mengelilingi|to surround
241|包|ホウ|つつ.む|membungkus; paket|wrap, pack up, cover|包み紙|つつみがみ|kertas pembungkus|wrapping paper
241|貼|チョウ|は.る|menempelkan|stick, paste, affix|貼り紙|はりがみ|poster tempel|notice, poster
241|磨|マ|みが.く|memoles; menggosok|grind, polish, brush|磨き上げる|みがきあげる|memoles hingga kilap|to polish up
241|掘|クツ|ほ.る|menggali|dig, delve, excavate|掘る|ほる|menggali|to dig, carve
241|埋|マイ|う.める・う.まる・う.もれる|mengubur; menimbun|bury, be filled up|埋める|うめる|mengubur, menimbun|to bury, fill in
241|挿|ソウ|さ.す|menyisipkan; memasukkan|insert, put in, graft|挿絵|さしえ|gambar ilustrasi|illustration
241|添|テン|そ.える・そ.う|menyertakan; menemani|annexed, accompany, add|添える|そえる|menyertakan|to attach, add
241|替|タイ|か.える・か.わる|mengganti; menukar|exchange, substitute, replace|取り替える|とりかえる|mengganti baru|to replace, exchange
241|補|ホ|おぎな.う|melengkapi; menambal|supplement, offset, assist|補足|ほそく|keterangan tambahan|supplement
241|乱|ラン|みだ.れる・みだ.す|kacau; berantakan|riot, disorder, disturb|乱れる|みだれる|menjadi berantakan|to be disordered
241|宛|-|あ.てる|ditujukan kepada|address, addressed to|宛名|あてな|nama penerima|addressee name
241|籍|セキ|-|buku; daftar catatan|enroll, register, book|書籍|しょせき|terbitan buku|books, publications
241|覧|ラン|-|melihat; meninjau|perusal, inspect, view|一覧|いちらん|daftar ringkas|list, overview
241|閲|エツ|-|memeriksa; membaca|review, inspection, read|閲覧|えつらん|baca di tempat|browsing, reading
241|述|ジュツ|の.べる|mengemukakan; menyatakan|mention, state, speak|述べる|のべる|mengemukakan|to state, express
241|著|チョ|あらわ.す・いちじる.しい|mengarang; mencolok|renowned, publish, write|著者|ちょしゃ|pengarang buku|author, writer
241|傾|ケイ|かたむ.く・かたむ.ける|miring; cenderung|lean, incline, tilt, trend|傾向|けいこう|kecenderungan|tendency, trend
241|揺|ヨウ|ゆ.れる・ゆ.る・ゆ.らぐ・ゆ.るぐ・ゆ.する・ゆ.さぶる・ゆ.すぶる|bergoyang; mengguncang|swing, shake, sway, rock|揺らす|ゆらす|menggoyangkan|to shake, sway
241|召|ショウ|め.す|memanggil; menyantap (hormat)|summon, call, wear, eat|召し上がる|めしあがる|makan, minum (hormat)|to eat, to drink (honorific)
241|誘|ユウ|さそ.う|mengajak; mengundang|entice, invite, lead|誘い|さそい|ajakan, undangan|invitation
241|伴|ハン・バン|ともな.う|menyertai; menemani|consort, accompany, bring|伴う|ともなう|menyertai, diiringi|to accompany
241|従|ジュウ・ショウ・ジュ|したが.う・したが.える|mengikuti; mematuhi|accompany, obey, follow|従う|したがう|mematuhi, mengikuti|to obey, follow
241|腸|チョウ|-|usus|intestines, bowels, guts|胃腸|いちょう|lambung dan usus|stomach and bowels
241|肺|ハイ|-|paru-paru|lungs|肺活量|はいかつりょう|kapasitas paru-paru|lung capacity
241|肝|カン|きも|hati (organ); pokok|liver, pluck, vital|肝心|かんじん|paling pokok|essential, vital
241|脳|ノウ|-|otak|brain, memory|脳|のう|otak|brain
241|膝|-|ひざ|lutut|knee, lap|膝|ひざ|lutut|knee
241|腕|ワン|うで|lengan; kemahiran|arm, ability, talent|腕|うで|lengan|arm
241|胸|キョウ|むね・むな|dada; batin|chest, breast, heart|胸|むね|dada|chest
241|診|シン|み.る|memeriksa (medis)|checkup, diagnose, examine|診療|しんりょう|layanan pemeriksaan medis|medical care
241|療|リョウ|-|mengobati; terapi|heal, cure, therapy|医療費|いりょうひ|biaya pengobatan|medical expenses
241|看|カン|-|merawat; mengawasi|watch over, nurse, see|看護|かんご|perawatan pasien|nursing
241|剤|ザイ|-|dosis; ramuan obat|dose, medicine, drug|薬剤師|やくざいし|apoteker|pharmacist
241|課|カ|-|bagian; pelajaran; tugas|section, lesson, division|課長|かちょう|kepala seksi|section chief
241|賃|チン|-|upah; ongkos; sewa|fare, fee, wage, rent|賃金|ちんぎん|upah pekerja|wages
241|稼|カ|かせ.ぐ|mencari nafkah; beroperasi|earnings, work, earn|稼ぐ|かせぐ|mencari nafkah|to earn money
241|債|サイ|-|utang; obligasi|bond, loan, debt|債務|さいむ|kewajiban utang|debt, obligation
241|札|サツ|ふだ|uang kertas; papan label|tag, paper money, label|名札|なふだ|papan nama dada|name tag
241|票|ヒョウ|-|suara pilih; tiket; slip|ballot, label, ticket|投票|とうひょう|pemungutan suara|voting
241|貴|キ|たっと.い・とうと.い・たっと.ぶ・とうと.ぶ|berharga; mulia|precious, value, noble|貴重|きちょう|sangat berharga|precious, valuable
241|秀|シュウ|ひい.でる|unggul; cemerlang|excel, excellence, fine|優秀|ゆうしゅう|unggul cemerlang|excellent, outstanding
241|繁|ハン|-|makmur; rimbun; ramai|luxuriant, thick, flourish|繁栄|はんえい|kemakmuran|prosperity
241|盛|セイ・ジョウ|も.る・さか.る・さか.ん|meriah; subur; menyajikan|boom, prosper, fill, heap|盛ん|さかん|meriah berkembang|thriving, lively
241|儀|ギ|-|upacara; tata krama|ceremony, rite, rule|儀式|ぎしき|upacara adat|ceremony, ritual
"""

KANJI = parse(_DATA)

CARRIERS = [
    ('仙', 'sendai', 'せん'),
    ('杉', 'sugi', 'すぎ'),
    ('祈', 'inoru', 'いの'),
    ('尊', 'toutoi', 'とうと'),
    ('周', 'isshuu', 'しゅう'),
    ('創', 'sougyou', 'そう'),
    ('製', 'seizou', 'せい'),
    ('誇', 'hokoru', 'ほこ'),
    ('蔵', 'kura', 'くら'),
    ('醸', 'jouzou', 'じょう'),
    ('酔', 'you-v', 'よ'),
    ('瓶', 'bin-bottle', 'びん'),
    ('酢', 'su-vinegar', 'す'),
    ('粉', 'kona', 'こな'),
    ('糖', 'toubun', 'とう'),
    ('舌', 'shitazawari', 'した'),
    ('炭', 'sumibi', 'すみ'),
    ('炉', 'robata', 'ろ'),
    ('漬', 'tsukemono', 'つ'),
    ('鉢', 'kobachi', 'ばち'),
    ('盆', 'chabon', 'ぼん'),
    ('厚', 'atsugiri', 'あつ'),
    ('薄', 'usui', 'うす'),
    ('浪', 'harou', 'ろう'),
    ('浅', 'asai', 'あさ'),
    ('底', 'kaitei', 'てい'),
    ('宝', 'takaramono', 'たから'),
    ('玉', 'tama-gem', 'たま'),
    ('珠', 'shinju', 'じゅ'),
    ('珍', 'mezurashii', 'めずら'),
    ('霜', 'shimo', 'しも'),
    ('嵐', 'arashi', 'あらし'),
    ('虹', 'niji', 'にじ'),
    ('溶', 'tokasu', 'と'),
    ('暦', 'koyomi', 'こよみ'),
    ('宵', 'yoizora', 'よい'),
    ('陰', 'hikage', 'かげ'),
    ('瞬', 'shunkan', 'しゅん'),
    ('剣', 'touken', 'けん'),
    ('刀', 'katana', 'かたな'),
    ('弓', 'yumi', 'ゆみ'),
    ('矢', 'ya-arrow', 'や'),
    ('旗', 'hata', 'はた'),
    ('陣', 'shutsujin', 'じん'),
    ('兵', 'heishi', 'へい'),
    ('棟', 'bettou', 'とう'),
    ('廊', 'rouka', 'ろう'),
    ('床', 'yuka', 'ゆか'),
    ('垣', 'kakine', 'かき'),
    ('塀', 'hei', 'へい'),
    ('棚', 'tana', 'たな'),
    ('袖', 'sode', 'そで'),
    ('帯', 'obi', 'おび'),
    ('絹', 'kinuito', 'きぬ'),
    ('毛', 'ke-fur', 'け'),
    ('角', 'shikanotsuno', 'つの'),
    ('爪', 'tsume', 'つめ'),
    ('巣', 'torinosu', 'す'),
    ('鹿', 'deer', 'しか'),
    ('熊', 'kuma', 'くま'),
    ('鉱', 'kouzan', 'こう'),
    ('粗', 'arai-coarse', 'あら'),
    ('軟', 'nansui', 'なん'),
    ('硬', 'kousui', 'こう'),
    ('緩', 'yurumu', 'ゆる'),
    ('均', 'kintou', 'きん'),
    ('奥', 'okuyuki', 'おく'),
    ('丈', 'sturdy', 'じょう'),
    ('倍', 'bai', 'ばい'),
    ('億', 'ichioku', 'おく'),
    ('兆', 'icchou', 'ちょう'),
    ('零', 'reiten', 'れい'),
    ('級', 'shokyuu', 'きゅう'),
    ('範', 'kihan', 'はん'),
    ('典', 'jiten', 'てん'),
    ('囲', 'kakomu', 'かこ'),
    ('包', 'tsutsumigami', 'つつ'),
    ('貼', 'harigami', 'は'),
    ('磨', 'migakiageru', 'みが'),
    ('掘', 'horu', 'ほ'),
    ('埋', 'umeru', 'う'),
    ('挿', 'sashie', 'さ'),
    ('添', 'soeru', 'そ'),
    ('替', 'torikaeru', 'か'),
    ('補', 'hosoku', 'ほ'),
    ('乱', 'midareru', 'みだ'),
    ('宛', 'atena', 'あて'),
    ('籍', 'shoseki', 'せき'),
    ('覧', 'ichiran', 'らん'),
    ('閲', 'etsuran', 'えつ'),
    ('述', 'noberu', 'の'),
    ('著', 'chosha', 'ちょ'),
    ('傾', 'keikou', 'けい'),
    ('揺', 'yurasu', 'ゆ'),
    ('召', 'meshiagaru-v', 'め'),
    ('誘', 'sasoi', 'さそ'),
    ('伴', 'tomonau', 'ともな'),
    ('従', 'shitagau', 'したが'),
    ('腸', 'ichou', 'ちょう'),
    ('肺', 'haikatsuryou', 'はい'),
    ('肝', 'kanjin', 'かん'),
    ('脳', 'nou', 'のう'),
    ('膝', 'hiza', 'ひざ'),
    ('腕', 'ude', 'うで'),
    ('胸', 'mune', 'むね'),
    ('診', 'shinryou', 'しん'),
    ('療', 'iryouhi', 'りょう'),
    ('看', 'kango', 'かん'),
    ('剤', 'yakuzaishi', 'ざい'),
    ('課', 'kachou', 'か'),
    ('賃', 'chingin', 'ちん'),
    ('稼', 'kasegu', 'かせ'),
    ('債', 'saimu', 'さい'),
    ('札', 'nafuda', 'ふだ'),
    ('票', 'touhyou', 'ひょう'),
    ('貴', 'kichou', 'き'),
    ('秀', 'yuushuu', 'しゅう'),
    ('繁', 'hanei', 'はん'),
    ('盛', 'sakan', 'さか'),
    ('儀', 'gishiki', 'ぎ'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N2 Sendai ke kamus `items` dan `en`, bertanda JLPT N2."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N2'
