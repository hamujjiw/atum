"""Katalog kanji N2 Kota 8 Shizuoka: Paw 169–192, 120 kanji (5 per Paw).

Format baris sama dengan `n2/kanji_yokohama.py`. Kata pembawanya kata lama (N5–N3 Nagoya) atau kata baru Shizuoka di Paw
sumbernya; `split24(word_first=True)` menaruh tiap kanji di Paw tempat katanya sudah dikenal. Nomor Paw ditulis ulang `build.py`.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
169|士|シ|-|sarjana; prajurit|samurai, scholar, gentleman|富士山|ふじさん|Gunung Fuji|Mount Fuji
169|岳|ガク|たけ|puncak gunung|peak, tall mountain|山岳|さんがく|pegunungan tinggi|mountains, alpine
169|拝|ハイ|おが.む|menyembah; memohon|worship, bow humbly|拝む|おがむ|menatap takzim, menyembah|to pray, revere
169|仰|ギョウ、コウ|あお.ぐ、おお.せ|menengadah; menghormati|look up, respect|仰ぐ|あおぐ|menengadah, menghormati|to look up to
169|輝|キ|かがや.く|bersinar; berkilau|radiance, shine, sparkle|輝き|かがやき|kilauan, cahaya|radiance, brilliance
169|照|ショウ|て.る、て.らす、て.れる|menerangi; menyorot|illuminate, shine|照らす|てらす|menerangi|to illuminate
169|脈|ミャク|-|urat nadi; jajaran|vein, pulse, mountain range|山脈|さんみゃく|rangkaian pegunungan|mountain range
169|辺|ヘン|あた.り、べ|sekitar; tepi|environs, vicinity, border|辺り|あたり|sekitar sini, daerah sekitar|around here, vicinity
169|緑|リョク、ロク|みどり|hijau|green|緑茶|りょくちゃ|teh hijau|green tea
169|摘|テキ|つ.む|memetik; mengutip|pick, pluck, pinch|摘む|つむ|memetik (daun)|to pick, pluck
169|芽|ガ|め|tunas; kuncup|bud, sprout|新芽|しんめ|tunas muda|young sprout
169|濃|ノウ|こ.い|pekat; kental|concentrated, thick, dark|濃い|こい|pekat (rasa/warna)|strong, dark
169|淡|タン|あわ.い|pudar; tipis|thin, faint, pale|淡い|あわい|pudar, lembut (warna)|faint, pale
169|渋|ジュウ|しぶ、しぶ.い、しぶ.る|sepat; tersendat|astringent, reluctant|渋い|しぶい|sepat|astringent
169|肥|ヒ|こ.える、こえ、こ.やす、こ.やし|subur; pupuk|fertilizer, fertile|肥料|ひりょう|pupuk|fertilizer
169|清|セイ、ショウ|きよ.い、きよ.まる、きよ.める|jernih; suci|pure, clean, clear|清流|せいりゅう|aliran air jernih|clear stream
169|河|カ|かわ|sungai besar|river, stream|河川|かせん|perairan sungai|rivers
169|滝|-|たき|air terjun|waterfall|滝|たき|air terjun|waterfall
169|澄|チョウ|す.む、す.ます|bening; jernih|lucid, clear, clarify|澄み切る|すみきる|menjadi sangat jernih|to become crystal clear
169|舟|シュウ|ふね、ふな|perahu; sampan|small boat, craft|小舟|こぶね|perahu kecil|small boat
169|沢|タク|さわ|aliran lembah; rawa|mountain stream, swamp|沢|さわ|sungai lembah|mountain stream
169|滴|テキ|しずく、したた.る|tetes; menetes|drip, drop|滴|しずく|tetesan air|droplet
169|沈|チン|しず.む、しず.める|tenggelam; terbenam|sink, submerge|沈む|しずむ|tenggelam, terbenam|to sink
169|殿|デン、テン|との、どの|istana; tuan|palace hall, lord|御殿|ごてん|balai istana|palace hall
169|藩|ハン|-|klan feodal; domain|feudal domain, clan|藩主|はんしゅ|penguasa klan|domain lord
169|堀|-|ほり|parit; kanal|moat, ditch, canal|堀|ほり|parit kastil|moat
169|瓦|ガ|かわら|genteng; ubin|roof tile|瓦|かわら|genteng|roof tile
169|柱|チュウ|はしら|tiang; pilar|pillar, post|柱|はしら|tiang, pilar|pillar, post
169|軒|ケン|のき|emperan atap; satuan rumah|eaves, house counter|軒|のき|emperan atap|eaves
169|扉|ヒ|とびら|daun pintu|door, front gate|扉|とびら|daun pintu, gerbang|door, gate
169|鮮|セン|あざ.やか|segar; cerah|fresh, vivid|鮮魚|せんぎょ|ikan segar|fresh fish
169|凍|トウ|こお.る、こご.える|membeku; beku|freeze, congeal|冷凍|れいとう|beku, pembekuan|freezing, frozen
169|揚|ヨウ|あ.げる、あ.がる|menggoreng; menaikkan|raise, hoist, deep-fry|揚げ物|あげもの|gorengan|deep-fried food
169|卸|-|おろ.す、おろし|grosir; kulakan|wholesale|卸売|おろしうり|penjualan grosir|wholesale
169|旬|ジュン、シュン|-|musim puncak; sepuluh hari|peak season, ten-day period|旬|しゅん|musim terbaik (bahan)|peak season
169|塩|エン|しお|garam|salt|塩|しお|garam|salt
169|缶|カン|-|kaleng|can|缶|かん|kaleng|can
169|煮|シャ|に.る、に.える、に.やす|merebus; menyemur|boil, simmer|煮る|にる|merebus dengan bumbu|to simmer, boil
169|農|ノウ|-|pertanian; tani|agriculture, farming|農家|のうか|petani, keluarga tani|farming family
169|畑|-|はた、はたけ|ladang; kebun|farm, field|畑|はたけ|ladang, kebun|field, farm
169|稲|トウ|いね、いな|padi|rice plant|稲|いね|tanaman padi|rice plant
169|麦|バク|むぎ|gandum; jelai|wheat, barley|麦|むぎ|gandum, jelai|wheat, barley
169|豆|トウ、ズ|まめ|kacang|beans, peas|豆|まめ|kacang-kacangan|beans, peas
169|穀|コク|-|biji-bijian; serealia|grain, cereals|穀物|こくもつ|biji-bijian, serealia|grain, cereal
169|穫|カク|-|menuai; panen|harvest, reap|収穫|しゅうかく|panen|harvest
169|枝|シ|えだ|cabang; dahan|branch, bough, twig|枝|えだ|dahan, ranting|branch
169|幹|カン|みき|batang pohon; pokok|tree trunk, main line|幹|みき|batang pohon|tree trunk
169|皮|ヒ|かわ|kulit luar; kupasan|skin, bark, peel, pelt|樹皮|じゅひ|kulit pohon|tree bark
169|枯|コ|か.れる、か.らす|layu; kering|wither, dry up|枯れる|かれる|layu, mengering|to wither, die
169|咲|-|さ.く|mekar; berbunga|bloom, blossom|咲く|さく|mekar (bunga)|to bloom
169|茂|モ|しげ.る|rimbun; lebat|overgrown, lush|茂る|しげる|tumbuh rimbun|to grow thick
169|苗|ビョウ|なえ、なわ|bibit; semaian|seedling, sapling|苗|なえ|bibit tanaman|seedling
169|酸|サン|す.い|asam; masam|acid, sour|酸味|さんみ|rasa asam|acidity, sourness
169|岬|-|みさき|tanjung|cape, promontory|岬|みさき|tanjung|cape, promontory
169|岩|ガン|いわ|batu karang; cadas|boulder, rock|岩|いわ|batu karang|rock
169|崖|ガイ|がけ|tebing curam; jurang|cliff, precipice|崖|がけ|tebing curam|cliff
169|洞|ドウ|ほら|gua; rongga|cave, grotto|洞窟|どうくつ|gua, rongga batu|cave, cavern
169|陸|リク|-|daratan; tanah|land, dry land|陸地|りくち|daratan|land, dry land
169|隅|グウ|すみ|sudut; pojok|corner, nook|片隅|かたすみ|sudut, pojok|corner, nook
169|央|オウ|-|tengah; pusat|center, middle|中央|ちゅうおう|pusat, tengah|center
169|湯|トウ|ゆ|air panas; pemandian|hot water, hot spring|足湯|あしゆ|rendam kaki air panas|footbath
169|浴|ヨク|あ.びる、あ.びせる|mandi; berendam|bathe, bask in|入浴|にゅうよく|berendam, mandi|bathing
169|沸|フツ|わ.く、わ.かす|mendidih|boil, seethe|沸く|わく|mendidih (air)|to boil (water)
169|暖|ダン|あたた.か、あたた.かい、あたた.まる、あたた.める|hangat; menghangatkan|warm, warmth|暖まる|あたたまる|menjadi hangat|to warm up
169|肌|-|はだ|kulit tubuh; tekstur|skin, body texture|肌|はだ|kulit|skin
169|効|コウ|き.く|manjur; efek|efficacy, effect, merit|効能|こうのう|khasiat|efficacy, benefit
169|快|カイ|こころよ.い|nyaman; lega|pleasant, cheerful|快眠|かいみん|tidur nyenyak|sound sleep
169|爽|ソウ|さわ.やか|segar; sejuk|refreshing, crisp|爽やか|さわやか|segar, sejuk|fresh, refreshing
169|弦|ゲン|つる|senar; tali busur|string, bowstring|弦|げん|senar|string (instrument)
169|笛|テキ|ふえ|seruling; peluit|flute, whistle|笛|ふえ|seruling|flute, whistle
169|鐘|ショウ|かね|lonceng; genta|bell, gong|鐘|かね|lonceng|bell
169|響|キョウ|ひび.く|bergema; berkumandang|echo, resound|響き|ひびき|gema, alunan bunyi|echo, resonance
169|譜|フ|-|notasi musik; silsilah|musical score, genealogy|譜面|ふめん|partitur, lembaran not|sheet music, score
169|鼓|コ|つづみ|genderang; menabuh|drum, beat|太鼓|たいこ|genderang, taiko|drum, taiko
169|聴|チョウ|き.く|menyimak; mendengarkan|listen attentively|聴力|ちょうりょく|daya dengar|hearing ability
169|湖|コ|みずうみ|danau|lake|湖|みずうみ|danau|lake
169|沼|ショウ|ぬま|rawa; paya|marsh, swamp|沼|ぬま|rawa|marsh, swamp
169|帆|ハン|ほ|layar kapal|sail|帆|ほ|layar perahu|sail
169|群|グン|む.れる、む.れ、むら|kawanan; berkelompok|flock, herd, crowd|群れ|むれ|kawanan, gerombolan|flock, herd
169|羽|ウ|は、はね|bulu unggas; sayap|feather, wing|羽|はね|bulu unggas, sayap|feather, wing
169|尾|ビ|お|ekor; buntut|tail, end|尾|お|ekor|tail
169|翼|ヨク|つばさ|sayap; mengepak|wing, flank|翼|つばさ|sayap|wings
169|匹|ヒツ|ひき|satuan hewan kecil|counter for small animals|一匹|いっぴき|satu ekor (hewan kecil)|one small animal
169|汽|キ|-|uap air|vapor, steam|汽笛|きてき|peluit kereta uap|steam whistle
169|筒|トウ|つつ|tabung; silinder|cylinder, tube, pipe|筒|つつ|tabung, silinder|tube, cylinder
169|踏|トウ|ふ.む、ふ.まえる|menginjak; melangkah|step, tread on|踏切|ふみきり|perlintasan kereta|railroad crossing
169|駐|チュウ|-|parkir; berhenti|park, stop, reside|駐車料|ちゅうしゃりょう|biaya parkir|parking fee
169|延|エン|の.びる、の.べる、の.ばす|memperpanjang; menunda|prolong, extend|延長|えんちょう|perpanjangan|extension
169|順|ジュン|-|urutan; patuh|order, turn, obey|順調|じゅんちょう|lancar, mulus|smooth, favorable
169|逆|ギャク|さか、さか.らう|terbalik; berlawanan|reverse, opposite|逆|ぎゃく|terbalik, kebalikan|reverse, opposite
169|漆|シツ|うるし|pernis; lak|lacquer, varnish|漆|うるし|pernis urushi|lacquer
169|塗|ト|ぬ.る|mengoles; mengecat|paint, coat|塗る|ぬる|mengoles, mengecat|to paint, coat
169|染|セン|そ.める、そ.まる、し.みる、し.み|mencelup; mewarnai|dye, stain|染める|そめる|mencelup warna|to dye
169|織|ショク、シキ|お.る|menenun; anyaman|weave, fabric|織る|おる|menenun|to weave
169|縫|ホウ|ぬ.う|menjahit; jahitan|sew, stitch|縫う|ぬう|menjahit|to sew
169|糸|シ|いと|benang|thread, yarn|糸|いと|benang|thread, yarn
169|布|フ|ぬの|kain; menyebar|cloth, linen|布地|ぬのじ|bahan kain|cloth, fabric
169|綿|メン|わた|kapas; katun|cotton|木綿|もめん|katun|cotton
169|輪|リン|わ|roda; cincin|wheel, ring|車輪|しゃりん|roda|wheel
169|軸|ジク|-|poros; sumbu|axis, shaft|軸|じく|poros, sumbu|axis, shaft
169|鋼|コウ|はがね|baja|steel|鋼|はがね|baja|steel
169|銅|ドウ|-|tembaga|copper|銅線|どうせん|kabel tembaga|copper wire
169|油|ユ|あぶら|minyak; oli|oil, fat|油|あぶら|minyak, oli|oil
169|幅|フク|はば|lebar; rentang|width, breadth|幅|はば|lebar|width, breadth
169|量|リョウ|はか.る|jumlah; mengukur|quantity, measure|重量|じゅうりょう|bobot, berat|weight
169|胃|イ|-|lambung; perut|stomach|胃|い|lambung|stomach
169|骨|コツ|ほね|tulang; kerangka|bone, skeleton|骨|ほね|tulang|bone
169|筋|キン|すじ|otot; urat|muscle, sinew|筋肉|きんにく|otot|muscle
169|血|ケツ|ち|darah|blood|血|ち|darah|blood
169|汗|カン|あせ|keringat|sweat, perspire|汗ばむ|あせばむ|berkeringat tipis|to get slightly sweaty
169|涙|ルイ|なみだ|air mata|tear|涙|なみだ|air mata|tear
169|肩|ケン|かた|bahu; pundak|shoulder|肩|かた|bahu, pundak|shoulder
169|腰|ヨウ|こし|pinggang|lower back, waist|腰|こし|pinggang|lower back, waist
169|湿|シツ|しめ.る、しめ.す|lembap; basah|damp, moist|湿気|しっけ|hawa lembap|moisture, dampness
169|乾|カン|かわ.く、かわ.かす|kering; mengering|dry, parch|乾く|かわく|mengering|to get dry
169|露|ロ、ロウ|つゆ|embun; terbuka|dew, expose|朝露|あさつゆ|embun pagi|morning dew
169|郵|ユウ|-|pos; pengiriman surat|mail, postal|郵便|ゆうびん|pos, layanan pos|mail, postal service
169|封|フウ、ホウ|-|segel; menutup amplop|seal, enclose|封筒|ふうとう|amplop|envelope
169|豊|ホウ|ゆた.か|melimpah; makmur|abundant, bountiful|豊富|ほうふ|melimpah, beragam|abundant, plentiful
169|恵|ケイ、エ|めぐ.む|berkah; rahmat|blessing, grace|恵み|めぐみ|berkah, anugerah|blessing, grace
"""

KANJI = parse(_DATA)

CARRIERS = [
    ('士', 'mt-fuji', 'じ'),
    ('岳', 'sangaku', 'がく'),
    ('拝', 'ogamu', 'おが'),
    ('仰', 'aogu', 'あお'),
    ('輝', 'kagayaki', 'かがや'),
    ('照', 'terasu', 'て'),
    ('脈', 'sanmyaku', 'みゃく'),
    ('辺', 'atari', 'あた'),
    ('緑', 'ryokucha', 'りょく'),
    ('摘', 'tsumu', 'つ'),
    ('芽', 'shinme', 'め'),
    ('濃', 'koi-a', 'こ'),
    ('淡', 'awai', 'あわ'),
    ('渋', 'shibui', 'しぶ'),
    ('肥', 'hiryou', 'ひ'),
    ('清', 'seiryuu', 'せい'),
    ('河', 'kasen', 'か'),
    ('滝', 'taki', 'たき'),
    ('澄', 'sumikiru', 'す'),
    ('舟', 'kobune', 'ぶね'),
    ('沢', 'sawa', 'さわ'),
    ('滴', 'shizuku', 'しずく'),
    ('沈', 'shizumu', 'しず'),
    ('殿', 'goten', 'てん'),
    ('藩', 'hanshu', 'はん'),
    ('堀', 'hori', 'ほり'),
    ('瓦', 'kawara-tile', 'かわら'),
    ('柱', 'hashira', 'はしら'),
    ('軒', 'noki', 'のき'),
    ('扉', 'tobira', 'とびら'),
    ('鮮', 'sengyo', 'せん'),
    ('凍', 'reitou', 'とう'),
    ('揚', 'agemono', 'あ'),
    ('卸', 'oroshiuri', 'おろし'),
    ('旬', 'shun', 'しゅん'),
    ('塩', 'shio', 'しお'),
    ('缶', 'kan-can', 'かん'),
    ('煮', 'niru', 'に'),
    ('農', 'nouka', 'のう'),
    ('畑', 'hatake', 'はたけ'),
    ('稲', 'ine', 'いね'),
    ('麦', 'mugi', 'むぎ'),
    ('豆', 'mame', 'まめ'),
    ('穀', 'kokumotsu', 'こく'),
    ('穫', 'shuukaku', 'かく'),
    ('枝', 'eda', 'えだ'),
    ('幹', 'miki', 'みき'),
    ('皮', 'juhi', 'ひ'),
    ('枯', 'kareru', 'か'),
    ('咲', 'saku', 'さ'),
    ('茂', 'shigeru', 'しげ'),
    ('苗', 'nae', 'なえ'),
    ('酸', 'sanmi', 'さん'),
    ('岬', 'misaki', 'みさき'),
    ('岩', 'iwa', 'いわ'),
    ('崖', 'gake', 'がけ'),
    ('洞', 'doukutsu', 'どう'),
    ('陸', 'rikuchi', 'りく'),
    ('隅', 'katasumi', 'すみ'),
    ('央', 'chuuou', 'おう'),
    ('湯', 'ashiyu', 'ゆ'),
    ('浴', 'nyuuyoku', 'よく'),
    ('沸', 'waku', 'わ'),
    ('暖', 'atatamaru', 'あたた'),
    ('肌', 'hada', 'はだ'),
    ('効', 'kounou', 'こう'),
    ('快', 'kaimin', 'かい'),
    ('爽', 'sawayaka', 'さわ'),
    ('弦', 'gen', 'げん'),
    ('笛', 'fue', 'ふえ'),
    ('鐘', 'kane-bell', 'かね'),
    ('響', 'hibiki', 'ひび'),
    ('譜', 'fumen', 'ふ'),
    ('鼓', 'taiko', 'こ'),
    ('聴', 'chouryoku', 'ちょう'),
    ('湖', 'mizuumi', 'みずうみ'),
    ('沼', 'numa', 'ぬま'),
    ('帆', 'ho-sail', 'ほ'),
    ('群', 'mure', 'む'),
    ('羽', 'hane', 'はね'),
    ('尾', 'o-tail', 'お'),
    ('翼', 'tsubasa', 'つばさ'),
    ('匹', 'ippiki', 'ぴき'),
    ('汽', 'kiteki', 'き'),
    ('筒', 'tsutsu', 'つつ'),
    ('踏', 'fumikiri', 'ふ'),
    ('駐', 'chuusharyou', 'ちゅう'),
    ('延', 'enchou', 'えん'),
    ('順', 'junchou', 'じゅん'),
    ('逆', 'gyaku', 'ぎゃく'),
    ('漆', 'urushi', 'うるし'),
    ('塗', 'nuru', 'ぬ'),
    ('染', 'someru', 'そ'),
    ('織', 'oru', 'お'),
    ('縫', 'nuu', 'ぬ'),
    ('糸', 'ito', 'いと'),
    ('布', 'nunoji', 'ぬの'),
    ('綿', 'momen', 'めん'),
    ('輪', 'sharin', 'りん'),
    ('軸', 'jiku', 'じく'),
    ('鋼', 'hagane', 'はがね'),
    ('銅', 'dousen', 'どう'),
    ('油', 'abura', 'あぶら'),
    ('幅', 'haba', 'はば'),
    ('量', 'juuryou', 'りょう'),
    ('胃', 'i-stomach', 'い'),
    ('骨', 'hone', 'ほね'),
    ('筋', 'kinniku', 'きん'),
    ('血', 'chi-blood', 'ち'),
    ('汗', 'asebamu', 'あせ'),
    ('涙', 'namida', 'なみだ'),
    ('肩', 'kata', 'かた'),
    ('腰', 'koshi', 'こし'),
    ('湿', 'shikke', 'しっ'),
    ('乾', 'kawaku', 'かわ'),
    ('露', 'asatsuyu', 'つゆ'),
    ('郵', 'yuubin', 'ゆう'),
    ('封', 'fuutou', 'ふう'),
    ('豊', 'houfu', 'ほう'),
    ('恵', 'megumi', 'めぐ'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N2 Shizuoka ke kamus `items` dan `en`, bertanda JLPT N2."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N2'
