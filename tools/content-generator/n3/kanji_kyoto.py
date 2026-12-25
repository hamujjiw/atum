"""Katalog kanji N3 Kota 6 Kyoto: Paw 109–132, 120 kanji (5 per Paw, `docs/arsip/Rancangan_N3_atum.md`).

Format baris sama dengan `n3/kanji_osaka.py`. Kata pembawanya kata lama (N5–N3 Osaka) atau kata baru Kyoto di Paw
sumbernya; `split24(word_first=True)` menaruh tiap kanji di Paw tempat katanya sudah dikenal. Nomor Paw ditulis ulang
`build.py` dari susunan 24 Paw.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
109|京|キョウ、ケイ|みやこ|ibu kota|capital, 10**16|東京|とうきょう|Tokyo|Tokyo
109|都|ト、ツ|みやこ|kota besar; ibu kota|metropolis, capital|京都|きょうと|Kyoto|Kyoto
109|数|スウ、ス|かず、かぞ.える|angka; jumlah|number, strength|数|かず|jumlah|number, count
109|得|トク|え.る、う.る|mendapat; untung|gain, get|得意|とくい|jago, keahlian|good at
109|関|カン|せき、-ぜき|gerbang; hubungan|connection, barrier|関西|かんさい|Kansai|Kansai
109|表|ヒョウ|おもて、-おもて|permukaan; tabel|surface, table|発表|はっぴょう|presentasi|presentation
109|約|ヤク|つづ.まる、つづ.める|janji; kira-kira|promise, approximately|約束|やくそく|janji|promise, appointment
109|性|セイ、ショウ|さが|sifat; jenis|sex, gender|性格|せいかく|sifat, watak|personality
109|制|セイ||aturan; sistem|system, law|制服|せいふく|seragam|uniform
109|活|カツ|い.きる、い.かす|hidup; aktif|lively, resuscitation|新生活|しんせいかつ|kehidupan baru|new life
109|産|サン|う.む、う.まれる|hasil; lahir|products, bear|不動産屋|ふどうさんや|agen properti|real estate agent
109|交|コウ|まじ.わる、まじ.える|bertukar; bergaul|mingle, mixing|交通|こうつう|transportasi|transportation
109|資|シ||modal; bahan|assets, resources|資料|しりょう|bahan, dokumen|materials
109|認|ニン|みと.める、したた.める|mengakui|acknowledge, witness|確認する|かくにんする|memeriksa ulang|to confirm
109|信|シン||percaya; sinyal|faith, truth|信号|しんごう|lampu lalu lintas|traffic light
109|文|ブン、モン|ふみ、あや|tulisan; budaya|sentence, literature|文化|ぶんか|budaya|culture
109|化|カ、ケ|ば.ける、ば.かす|berubah; menjadi|change, take the form of|文化|ぶんか|budaya|culture
109|研|ケン|と.ぐ|mengasah; meneliti|polish, study of|研究|けんきゅう|penelitian|research
109|究|キュウ、ク|きわ.める|meneliti|research, study|研究|けんきゅう|penelitian|research
109|記|キ|しる.す|mencatat|scribe, account|記念|きねん|kenangan, peringatan|commemoration
109|酒|シュ|さけ、さか-|sake; minuman keras|sake, alcohol|お酒|おさけ|sake, minuman keras|sake, alcohol
109|末|マツ、バツ|すえ|akhir; ujung|end, close|週末|しゅうまつ|akhir pekan|weekend
109|寺|ジ|てら|kuil Buddha|buddhist temple|お寺|おてら|kuil Buddha|Buddhist temple
109|菓|カ||kue; manisan|candy, cakes|和菓子|わがし|kue Jepang|Japanese sweets
109|両|リョウ|てる、ふたつ|kedua; dua-duanya|both, old japanese coin|両親|りょうしん|orang tua|parents
109|力|リョク、リキ|ちから|tenaga; kekuatan|power, strength|力|ちから|tenaga, kekuatan|strength
109|幸|コウ|さいわ.い、さち、しあわ.せ|bahagia; untung|happiness, blessing|幸せ|しあわせ|bahagia|happy
109|件|ケン|くだん|perkara; urusan|affair, case|案件|あんけん|urusan, proyek|matter, case
109|感|カン||rasa; merasa|emotion, feeling|感動|かんどう|terharu|being moved
109|特|トク||khusus|special|特別|とくべつ|istimewa|special
109|紅|コウ、ク|べに、くれない|merah tua|crimson, deep red|紅葉|こうよう|masa daun berubah warna|leaf-viewing season
109|工|コウ、ク||kerja; buatan|craft, construction|工事|こうじ|pekerjaan konstruksi|construction work
109|季|キ||musim|seasons|季節|きせつ|musim|season
109|節|セツ、セチ|ふし、-ぶし|masa; ruas|node, season|季節|きせつ|musim|season
109|情|ジョウ、セイ|なさ.け|perasaan; keadaan|feelings, emotion|人情|にんじょう|kehangatan hati|human warmth
109|歳|サイ、セイ|とし、とせ|umur; tahun|year-end, age|何歳|なんさい|umur berapa|how old
109|夫|フ、フウ|おっと、それ|suami; pria|husband, man|大丈夫|だいじょうぶ|tidak apa-apa|all right, okay
109|断|ダン|た.つ、ことわ.る|memutus; menolak|severance, decline|断る|ことわる|menolak|to turn down
109|流|リュウ、ル|なが.れる、なが.れ|mengalir; arus|current, a sink|流れる|ながれる|mengalir|to flow
109|岸|ガン|きし|tepi; pantai|beach|岸|きし|tepi sungai|riverbank
109|寄|キ|よ.る、-よ.り|mampir; mendekat|draw near, stop in|寄り道|よりみち|mampir di jalan|stopping by on the way
109|果|カ|は.たす、はた.す|buah; hasil|fruit, reward|結果|けっか|hasil|result
109|竹|チク|たけ|bambu|bamboo|竹|たけ|bambu|bamboo
109|池|チ|いけ|kolam|pond, cistern|池|いけ|kolam, telaga|pond
109|宅|タク||rumah|home, house|宅配便|たくはいびん|paket kiriman kurir|parcel delivery
109|折|セツ、シャク|お.る、おり|melipat; mematahkan|fold, break|折り紙|おりがみ|origami|origami
109|職|ショク、ソク||pekerjaan; jabatan|post, employment|職人|しょくにん|perajin|craftsperson
109|労|ロウ|ろう.する、いたわ.る|kerja keras|labor, thank for|苦労|くろう|susah payah|hardship
109|若|ジャク、ニャク|わか.い、わか-|muda|young, if|若い|わかい|muda|young
109|敗|ハイ|やぶ.れる|kalah; gagal|failure, defeat|失敗|しっぱい|kegagalan|failure
109|易|エキ、イ|やさ.しい、やす.い|mudah|easy, ready to|易しい|やさしい|mudah, sederhana|easy, simple
109|倒|トウ|たお.れる、-だお.れ|jatuh; roboh|overthrow, fall|面倒|めんどう|merepotkan|troublesome
109|昔|セキ、シャク|むかし|dulu kala|once upon a time, antiquity|昔|むかし|dulu|long ago
109|授|ジュ|さず.ける、さず.かる|memberi; mengajar|impart, instruct|教授|きょうじゅ|profesor|professor
109|示|ジ、シ|しめ.す|menunjukkan|show, indicate|指示|しじ|arahan, instruksi|instructions
109|法|ホウ、ハッ|のり|cara; hukum|method, law|方法|ほうほう|cara, metode|method
109|境|キョウ、ケイ|さかい|batas; lingkungan|boundary, border|環境|かんきょう|lingkungan|environment
109|給|キュウ|たま.う、たも.う|gaji; memberi|salary, wage|給料|きゅうりょう|gaji|salary
109|彼|ヒ|かれ、かの|dia (laki-laki)|he, that|彼|かれ|dia (laki-laki)|he
109|杯|ハイ|さかずき|cangkir; gelas|counter for cupfuls, wine glass|杯|はい|gelas atau mangkuk|cups or bowls (counter)
109|皆|カイ|みな、みんな|semua|all, everything|皆|みんな|semua orang|everyone
109|偉|イ|えら.い|hebat; agung|admirable, greatness|偉い|えらい|hebat, berkedudukan tinggi|important, great
109|解|カイ、ゲ|と.く、と.かす|mengurai; paham|unravel, notes|理解|りかい|pemahaman|understanding
109|正|セイ、ショウ|ただ.しい、ただ.す|benar; lurus|correct, justice|正直|しょうじき|jujur|honest
109|直|チョク、ジキ|ただ.ちに、なお.す|langsung; jujur|straightaway, honesty|正直|しょうじき|jujur|honest
109|反|ハン、ホン|そ.る、そ.らす|melawan; balik|anti-|反対|はんたい|menentang, berlawanan|opposed
109|疲|ヒ|つか.れる、-づか.れ|lelah|exhausted, tire|疲れる|つかれる|lelah|to get tired
109|腹|フク|はら|perut|abdomen, belly|お腹|おなか|perut|stomach
109|怖|フ、ホ|こわ.い、こわ.がる|takut; seram|dreadful, be frightened|怖い|こわい|seram, takut|scary
109|探|タン|さぐ.る、さが.す|mencari|grope, search|探す|さがす|mencari|to look for
109|悲|ヒ|かな.しい、かな.しむ|sedih|grieve, sad|悲しい|かなしい|sedih|sad
109|歴|レキ、レッキ||riwayat; berlalu|curriculum, continuation|歴史|れきし|sejarah|history
109|史|シ||sejarah|history, chronicle|歴史|れきし|sejarah|history
109|眠|ミン|ねむ.る、ねむ.い|tidur; mengantuk|sleep, die|眠い|ねむい|mengantuk|sleepy
109|耳|ジ|みみ|telinga|ear|耳|みみ|telinga|ear
109|笑|ショウ|わら.う、え.む|tertawa|laugh|笑う|わらう|tertawa|to laugh
109|恥|チ|は.じる、はじ|malu|shame, dishonor|恥ずかしい|はずかしい|malu|embarrassed
109|頂|チョウ|いただ.く、いただき|puncak; menerima|place on the head, receive|頂上|ちょうじょう|puncak|summit
109|箱|ソウ|はこ|kotak|box, chest|箱|はこ|kotak|box
109|晩|バン||malam|nightfall, night|今晩|こんばん|malam ini|tonight
109|漢|カン||Tiongkok (Han)|sino-, china|漢字|かんじ|kanji|kanji
109|字|ジ|あざ、あざな|huruf|character, letter|漢字|かんじ|kanji|kanji
109|靴|カ|くつ|sepatu|shoes|靴|くつ|sepatu|shoes
109|首|シュ|くび|leher|neck, counter for songs and poems|首|くび|leher|neck
109|歯|シ|よわい、は|gigi|tooth, cog|歯|は|gigi|tooth
109|太|タイ、タ|ふと.い、ふと.る|gemuk; tebal|plump, thick|太り気味|ふとりぎみ|agak gemuk|putting on weight
109|規|キ||aturan; ukuran|standard, measure|規則|きそく|peraturan|regulation
109|想|ソウ、ソ|おも.う|pikiran; bayangan|concept, think|感想|かんそう|kesan, pendapat|impression, thoughts
109|相|ソウ、ショウ|あい-|saling; pihak lain|inter-, mutual|相談|そうだん|konsultasi|consultation
109|談|ダン||berbincang|discuss, talk|相談|そうだん|konsultasi|consultation
109|統|トウ|す.べる、ほび.る|menyatukan; garis keturunan|overall, relationship|伝統|でんとう|tradisi|tradition
109|娘|ジョウ|むすめ、こ|anak perempuan|daughter, girl|娘|むすめ|anak perempuan|daughter
109|祖|ソ||leluhur|ancestor, pioneer|祖父|そふ|kakek (sendiri)|grandfather
109|昨|サク||kemarin; lalu|yesterday, previous|昨年|さくねん|tahun lalu (resmi)|last year (formal)
109|式|シキ||upacara; gaya|style, ceremony|結婚式|けっこんしき|pesta pernikahan|wedding
109|観|カン|み.る、しめ.す|melihat; pandangan|outlook, look|観光客|かんこうきゃく|turis|tourist
109|光|コウ|ひか.る、ひかり|cahaya|ray, light|観光客|かんこうきゃく|turis|tourist
109|段|ダン、タン||tingkat; anak tangga|grade, steps|階段|かいだん|tangga|stairs
109|市|シ|いち|pasar; kota|market, city|市場|いちば|pasar|market
109|商|ショウ|あきな.う|dagang|make a deal, selling|商品|しょうひん|barang dagangan|goods
109|告|コク|つ.げる|memberi tahu|revelation, tell|広告|こうこく|iklan|advertisement
109|構|コウ|かま.える、かま.う|membangun; sikap|posture, build|結構|けっこう|lumayan, cukup|quite
109|値|チ|ね、あたい|harga; nilai|price, cost|値引き|ねびき|potongan harga|discount
109|飛|ヒ|と.ぶ、と.ばす|terbang|fly, skip (pages)|飛行機|ひこうき|pesawat|airplane
109|機|キ|はた|mesin; kesempatan|loom, mechanism|飛行機|ひこうき|pesawat|airplane
109|訪|ホウ|おとず.れる、たず.ねる|mengunjungi|call on, visit|訪ねる|たずねる|berkunjung|to visit
109|途|ト|みち|jalan; perjalanan|route, way|途中|とちゅう|di tengah jalan|on the way
109|富|フ、フウ|と.む、とみ|kaya; berlimpah|wealth, enrich|富士山|ふじさん|Gunung Fuji|Mount Fuji
109|婚|コン||nikah|marriage|結婚|けっこん|pernikahan|marriage
109|絶|ゼツ|た.える、た.やす|putus; mutlak|discontinue, sever|絶対|ぜったい|pasti, harus|definitely, absolutely
109|対|タイ、ツイ|あいて、こた.える|lawan; terhadap|vis-a-vis, opposite|絶対|ぜったい|pasti, harus|definitely, absolutely
109|雑|ザツ、ゾウ|まじ.える、まじ.る|campur; acak|miscellaneous|雑誌|ざっし|majalah|magazine
109|平|ヘイ、ビョウ|たい.ら、-だいら|datar; damai|even, flat|平和公園|へいわこうえん|Taman Perdamaian|Peace Park
109|主|シュ、ス|ぬし、おも|utama; tuan|lord, chief|主人公|しゅじんこう|tokoh utama|main character
109|和|ワ、オ|やわ.らぐ、やわ.らげる|damai; Jepang|harmony, japanese style|平和公園|へいわこうえん|Taman Perdamaian|Peace Park
109|成|セイ、ジョウ|な.る、な.す|menjadi; berhasil|turn into, become|成功|せいこう|keberhasilan|success
109|期|キ、ゴ||masa; periode|period, time|延期|えんき|ditunda|postponement
109|代|ダイ、タイ|か.わる、かわ.る|ganti; zaman|substitute, change|代表|だいひょう|perwakilan|representative
109|備|ビ|そな.える、そな.わる|persiapan|equip, provision|準備|じゅんび|persiapan|preparation
109|財|ザイ、サイ|たから|harta|property, money|財布|さいふ|dompet|wallet
"""

KANJI = parse(_DATA)

# Urutan kanji per Paw sumber (8 dan 7 bergantian, lihat `n3/kyoto24.py`).
CARRIERS = [
    ('京', 'tokyo', 'きょう'),
    ('都', 'kyoto', 'と'),
    ('数', 'kazu', 'かず'),
    ('得', 'tokui', 'とく'),
    ('関', 'kansai', 'かん'),
    ('表', 'happyou', 'ぴょう'),
    ('約', 'promise-n', 'やく'),
    ('性', 'seikaku', 'せい'),
    ('制', 'seifuku', 'せい'),
    ('活', 'shinseikatsu', 'かつ'),
    ('産', 'fudousanya', 'さん'),
    ('交', 'koutsuu', 'こう'),
    ('資', 'shiryou', 'し'),
    ('認', 'kakunin-suru', 'にん'),
    ('信', 'traffic-light', 'しん'),
    ('文', 'bunka', 'ぶん'),
    ('化', 'bunka', 'か'),
    ('研', 'kenkyuu', 'けん'),
    ('究', 'kenkyuu', 'きゅう'),
    ('記', 'kinen', 'き'),
    ('酒', 'osake', 'さけ'),
    ('末', 'shuumatsu', 'まつ'),
    ('寺', 'temple', 'てら'),
    ('菓', 'wagashi', 'が'),
    ('両', 'ryoushin', 'りょう'),
    ('力', 'chikara', 'ちから'),
    ('幸', 'shiawase', 'しあわ'),
    ('件', 'anken', 'けん'),
    ('感', 'kandou', 'かん'),
    ('特', 'tokubetsu', 'とく'),
    ('紅', 'kouyou', 'こう'),
    ('工', 'kouji', 'こう'),
    ('季', 'season', 'き'),
    ('節', 'season', 'せつ'),
    ('情', 'ninjou', 'じょう'),
    ('歳', 'nansai', 'さい'),
    ('夫', 'all-right', 'ぶ'),
    ('断', 'kotowaru-v', 'ことわ'),
    ('流', 'nagareru', 'なが'),
    ('岸', 'kishi', 'きし'),
    ('寄', 'yorimichi', 'よ'),
    ('果', 'kekka', 'か'),
    ('竹', 'take', 'たけ'),
    ('池', 'pond', 'いけ'),
    ('宅', 'takuhaibin', 'たく'),
    ('折', 'origami', 'お'),
    ('職', 'shokunin', 'しょく'),
    ('労', 'kurou', 'ろう'),
    ('若', 'wakai', 'わか'),
    ('敗', 'shippai', 'ぱい'),
    ('易', 'easy-a', 'やさ'),
    ('倒', 'mendou', 'どう'),
    ('昔', 'mukashi', 'むかし'),
    ('授', 'kyouju', 'じゅ'),
    ('示', 'shiji', 'じ'),
    ('法', 'houhou', 'ほう'),
    ('境', 'kankyou', 'きょう'),
    ('給', 'kyuuryou', 'きゅう'),
    ('彼', 'kare', 'かれ'),
    ('杯', 'hai-counter', 'はい'),
    ('皆', 'minna', 'みんな'),
    ('偉', 'erai', 'えら'),
    ('解', 'rikai', 'かい'),
    ('正', 'shoujiki', 'しょう'),
    ('直', 'shoujiki', 'じき'),
    ('反', 'hantai', 'はん'),
    ('疲', 'tire-v', 'つか'),
    ('腹', 'stomach', 'なか'),
    ('怖', 'kowai', 'こわ'),
    ('探', 'sagasu', 'さが'),
    ('悲', 'kanashii', 'かな'),
    ('歴', 'rekishi', 'れき'),
    ('史', 'rekishi', 'し'),
    ('眠', 'sleepy', 'ねむ'),
    ('耳', 'ear', 'みみ'),
    ('笑', 'warau', 'わら'),
    ('恥', 'hazukashii', 'は'),
    ('頂', 'choujou', 'ちょう'),
    ('箱', 'box', 'はこ'),
    ('晩', 'tonight', 'ばん'),
    ('漢', 'kanji-n', 'かん'),
    ('字', 'kanji-n', 'じ'),
    ('靴', 'shoes', 'くつ'),
    ('首', 'kubi', 'くび'),
    ('歯', 'ha', 'は'),
    ('太', 'futorigimi', 'ふと'),
    ('規', 'kisoku', 'き'),
    ('想', 'kansou', 'そう'),
    ('相', 'soudan', 'そう'),
    ('談', 'soudan', 'だん'),
    ('統', 'dentou', 'とう'),
    ('娘', 'musume', 'むすめ'),
    ('祖', 'sofu', 'そ'),
    ('昨', 'sakunen', 'さく'),
    ('式', 'kekkonshiki', 'しき'),
    ('観', 'kankoukyaku', 'かん'),
    ('光', 'kankoukyaku', 'こう'),
    ('段', 'stairs', 'だん'),
    ('市', 'ichiba', 'いち'),
    ('商', 'shouhin', 'しょう'),
    ('告', 'koukoku', 'こく'),
    ('構', 'kekkou', 'こう'),
    ('値', 'nebiki', 'ね'),
    ('飛', 'airplane', 'ひ'),
    ('機', 'airplane', 'き'),
    ('訪', 'tazuneru', 'たず'),
    ('途', 'tochuu', 'と'),
    ('富', 'mt-fuji', 'ふ'),
    ('婚', 'marriage', 'こん'),
    ('絶', 'zettai', 'ぜっ'),
    ('対', 'zettai', 'たい'),
    ('雑', 'magazine', 'ざっ'),
    ('平', 'peace-park', 'へい'),
    ('主', 'shujinkou', 'しゅ'),
    ('和', 'peace-park', 'わ'),
    ('成', 'seikou', 'せい'),
    ('期', 'enki', 'き'),
    ('代', 'daihyou', 'だい'),
    ('備', 'prep-n', 'び'),
    ('財', 'wallet', 'さい'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N3 Kyoto ke kamus `items` dan `en`, bertanda JLPT N3."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N3'
