"""Katalog kanji N2 Kota 10 Tokyo: Paw 217–240, 120 kanji (5 per Paw).

Format baris sama dengan `n2/kanji_yokohama.py`. Tiap kanji dikenalkan lewat kata baru Tokyo di Paw sumbernya;
`split24(word_first=True)` menaruh tiap kanji di Paw tempat katanya sudah dikenal. Nomor Paw ditulis ulang `build.py`.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
217|坂|ハン|さか|tanjakan; lereng|slope, hill|坂道|さかみち|jalan menanjak|sloped road
217|谷|コク|たに|lembah|valley|谷|たに|lembah|valley
217|丘|キュウ|おか|bukit kecil|hill, knoll|丘|おか|bukit kecil|hill
217|泉|セン|いずみ|mata air|spring, fountain|温泉|おんせん|pemandian air panas|hot spring
217|桜|オウ|さくら|bunga sakura|cherry blossom|桜色|さくらいろ|warna merah muda sakura|cherry blossom pink
217|松|ショウ|まつ|pohon pinus|pine tree|松林|まつばやし|hutan pinus|pine grove
217|梅|バイ|うめ|bunga prem|plum blossom|梅|うめ|bunga prem|plum
217|柳|リュウ|やなぎ|pohon dedalu|willow tree|柳|やなぎ|pohon dedalu|willow
217|層|ソウ|-|lapisan; tingkat|stratum, layer, story|高層|こうそう|bertingkat tinggi|high-rise
217|端|タン|はし・は|ujung; tepi|edge, tip|先端|せんたん|ujung terdepan|cutting edge
217|魅|ミ|-|pesona; memikat|fascination, charm|魅力|みりょく|daya tarik|charm, appeal
217|憧|ショウ|あこが.れる|mengagumi; mendambakan|long for, admire|憧れる|あこがれる|mendambakan|to admire, long for
217|驚|キョウ|おどろ.く・おどろ.かす|terkejut|be surprised|驚く|おどろく|terkejut|to be surprised
217|純|ジュン|-|murni; tulus|pure, genuine|純粋|じゅんすい|murni|pure
217|粋|スイ|いき|murni; berkelas|chic, pure|純粋|じゅんすい|murni|pure
217|継|ケイ|つ.ぐ|meneruskan; mewarisi|inherit, succeed|継承|けいしょう|pewarisan|inheritance, succession
217|匠|ショウ|-|pengrajin ahli|artisan, master|名匠|めいしょう|maestro pengrajin|master craftsman
217|技|ギ|わざ|keterampilan; teknik|skill, art|技術|ぎじゅつ|teknologi|technology
217|鍛|タン|きた.える|menempa; melatih|forge, train|鍛える|きたえる|melatih keras|to forge, train
217|錬|レン|-|mengasah; menempa|temper, refine|鍛錬|たんれん|penempaan diri|rigorous training
217|雅|ガ|-|anggun; halus|gracious, elegant|優雅|ゆうが|anggun|graceful, elegant
217|趣|シュ|おもむき|cita rasa; minat|gist, flavor|趣味|しゅみ|hobi|hobby
217|墨|ボク|すみ|tinta hitam|India ink|墨|すみ|tinta kaligrafi|ink stick
217|械|カイ|-|mesin; perangkat|machine, device|機械|きかい|mesin|machine
217|基|キ|もと・もとい|dasar; fondasi|fundamentals, base|基本|きほん|dasar, pokok|foundation, basics
217|板|ハン・バン|いた|papan; pelat|plank, board|黒板|こくばん|papan tulis|blackboard
217|駆|ク|か.ける・か.る|melaju; menggerakkan|run, drive|駆動|くどう|penggerak|drive, propulsion
217|密|ミツ|-|rapat; teliti|secrecy, density|精密|せいみつ|presisi tinggi|precision
217|測|ソク|はか.る|mengukur|measure, gauge|測定|そくてい|pengukuran|measurement
217|設|セツ|もう.ける|merancang; mendirikan|establish, design|設計|せっけい|rancangan, desain|design
217|執|シツ・シュウ|と.る|menulis; menjalankan|carry out, take, write|執筆|しっぴつ|penulisan karya|writing (an article)
217|専|セン|もっぱ.ら|khusus; spesialisasi|specialty, exclusive|専門|せんもん|bidang keahlian|specialty
217|兼|ケン|か.ねる|merangkap|concurrently, and|兼任|けんにん|rangkap jabatan|concurrent post
217|昇|ショウ|のぼ.る|naik pangkat; terbit|rise up|昇進|しょうしん|kenaikan jabatan|promotion
217|針|シン|はり|jarum; haluan|needle, policy|方針|ほうしん|arah kebijakan|policy, course
217|略|リャク|-|ringkas; strategi|abbreviation, strategy|戦略|せんりゃく|strategi|strategy
217|裁|サイ|た.つ・さば.く|memutuskan; mengadili|judge, decide|裁決|さいけつ|keputusan resmi|ruling, decision
217|庁|チョウ|-|kantor pemerintah|government office, agency|都庁|とちょう|Balai Kota Tokyo|Tokyo Metro Gov
217|採|サイ|と.る|memetik; merekrut|pick, adopt|採用|さいよう|perekrutan|hiring, adoption
217|択|タク|-|memilih|choose, select|選択|せんたく|pilihan|choice, selection
217|評|ヒョウ|-|menilai; mengulas|evaluate, criticism|評判|ひょうばん|reputasi, ulasan|reputation, review
217|批|ヒ|-|mengkritik|criticism, strike|批判|ひはん|kritik|criticism
217|締|テイ|し.まる・し.める|mengencangkan; tenggat|tighten, shut|締め切り|しめきり|tenggat waktu|deadline
217|印|イン|しるし|cap; tanda|stamp, seal, mark|目印|めじるし|tanda patokan|landmark, mark
217|署|ショ|-|tanda tangan; kantor dinas|signature, station|署名|しょめい|tanda tangan|signature
217|憲|ケン|-|konstitusi; undang-undang|constitution|憲法|けんぽう|konstitusi|constitution
217|条|ジョウ|-|pasal; syarat|article, clause|条約|じょうやく|perjanjian internasional|treaty
217|訴|ソ|うった.える|menggugat; mengadu|sue, appeal|訴訟|そしょう|gugatan hukum|lawsuit
217|訟|ショウ|-|perkara hukum|sue, accuse|訴訟|そしょう|gugatan hukum|lawsuit
217|弁|ベン|-|berbicara; membela|speech, dialect|弁護|べんご|pembelaan hukum|legal defense
217|護|ゴ|-|melindungi|safeguard, protect|保護|ほご|perlindungan|protection
217|施|シ・セ|ほどこ.す|melaksanakan; memberi|carry out, bestow|実施|じっし|pelaksanaan|implementation
217|禁|キン|-|melarang|prohibition, ban|禁止|きんし|larangan|prohibition
217|保|ホ|たも.つ|menjaga; memelihara|protect, preserve|保全|ほぜん|pelestarian|preservation
217|源|ゲン|みなもと|sumber|source, origin|資源|しげん|sumber daya|resources
217|循|ジュン|-|berputar; sirkulasi|circulate, follow|循環|じゅんかん|sirkulasi, daur|circulation, cycle
217|再|サイ・サ|ふたた.び|lagi; ulang|again, twice|再生|さいせい|daur ulang, pemulihan|recycling, regeneration
217|棄|キ|-|membuang; meninggalkan|abandon, discard|廃棄|はいき|pembuangan limbah|disposal
217|削|サク|けず.る|memangkas; menyerut|shave, cut down, reduce|削除|さくじょ|penghapusan|deletion, removal
217|排|ハイ|-|mengeluarkan; menyingkirkan|expel, emit, exclude|排出|はいしゅつ|emisi, pembuangan|emission
217|講|コウ|-|kuliah; ceramah|lecture, course|講義|こうぎ|kuliah|lecture
217|義|ギ|-|makna; keadilan|righteousness, meaning|講義|こうぎ|kuliah|lecture
217|仮|カ・ケ|かり|sementara; hipotesis|temporary, provisional|仮説|かせつ|hipotesis|hypothesis
217|検|ケン|-|memeriksa; menguji|examination, inspect|検証|けんしょう|verifikasi|verification
217|証|ショウ|-|bukti; sertifikat|evidence, proof|検証|けんしょう|verifikasi|verification
217|析|セキ|-|menguraikan|divide, analyze|分析|ぶんせき|analisis|analysis
217|像|ゾウ|-|bayangan; patung|statue, image|想像|そうぞう|imajinasi|imagination
217|憶|オク|-|mengingat|recollection, think|記憶|きおく|ingatan|memory
217|随|ズイ|-|mengikuti; sesuka hati|follow, though|随筆|ずいひつ|esai sastra|essay
217|戯|ギ|たわむ.れる|bermain; drama|play, drama|戯曲|ぎきょく|naskah drama|play, drama script
217|鑑|カン|-|mengapresiasi; cermin|appreciate, model, mirror|鑑賞|かんしょう|apresiasi seni|appreciation
217|朗|ロウ|ほが.らか|nyaring; cerah|melodious, clear|朗読|ろうどく|pembacaan nyaring|reading aloud
217|翻|ホン|ひるがえ.る・ひるがえ.す|membalik; menerjemahkan|flip, turn over|翻訳|ほんやく|terjemahan|translation
217|訳|ヤク|わけ|terjemahan; alasan|translate, reason|翻訳|ほんやく|terjemahan|translation
217|版|ハン|-|edisi; cetakan|printing block, edition|出版|しゅっぱん|penerbitan|publishing
217|濯|タク|-|mencuci pakaian|laundry, wash|洗濯物|せんたくもの|cucian, jemuran|laundry
217|児|ジ・ニ|-|anak kecil; balita|child, infant|育児|いくじ|pengasuhan anak|childcare
217|介|カイ|-|perantara; merawat|mediate, assist|介護|かいご|perawatan lansia|nursing care
217|拭|ショク|ふ.く・ぬぐ.う|mengelap|wipe, mop|拭き取る|ふきとる|mengelap bersih|to wipe off
217|干|カン|ほ.す・ひ.る|menjemur; kering|dry, air out|干す|ほす|menjemur|to air, dry
217|畳|ジョウ|たた.む・たたみ|tikar tatami; melipat|tatami mat, fold|畳|たたみ|tikar tatami|tatami mat
217|炊|スイ|た.く|menanak nasi|cook, boil|炊く|たく|menanak nasi|to cook rice
217|鍋|カ|なべ|panci|pot, pan|鍋|なべ|panci|pot, pan
217|律|リツ・リチ|-|aturan; ritme|rhythm, law|規律|きりつ|disiplin, aturan|discipline, order
217|秩|チツ|-|ketertiban|regularity, order|秩序|ちつじょ|ketertiban umum|public order
217|序|ジョ|-|urutan; pendahuluan|preface, order|秩序|ちつじょ|ketertiban umum|public order
217|徳|トク|-|moral; kebajikan|benevolence, virtue|道徳|どうとく|moral, etika|morals
217|罰|バツ・バチ|-|hukuman|penalty, punishment|処罰|しょばつ|sanksi, hukuman|punishment
217|厳|ゲン・ゴン|おごそ.か・きび.しい|ketat; tegas|stern, strict|厳守|げんしゅ|kepatuhan ketat|strict observance
217|省|セイ・ショウ|かえり.みる・はぶ.く|merenung; kementerian|reflect; ministry|反省|はんせい|introspeksi|self-reflection
217|矛|ム|ほこ|tombak|halberd, spear|矛盾|むじゅん|kontradiksi|contradiction
217|盾|ジュン|たて|perisai|shield|矛盾|むじゅん|kontradiksi|contradiction
217|根|コン|ね|akar|root|根拠|こんきょ|dasar argumen|basis, grounds
217|拠|キョ・コ|-|pijakan; bukti|foothold, based on|根拠|こんきょ|dasar argumen|basis, grounds
217|偏|ヘン|かたよ.る|condong; berat sebelah|partial, bias|偏見|へんけん|prasangka|prejudice, bias
217|鋭|エイ|するど.い|tajam|pointed, sharp|鋭い|するどい|tajam|sharp, keen
217|鈍|ドン|にぶ.い・にぶ.る|tumpul; lamban|dull, slow|鈍い|にぶい|tumpul, lamban|dull, slow
217|穏|オン|おだ.やか|tenang; damai|calm, quiet|穏やか|おだやか|tenang, damai|calm, mild
217|革|カク|かわ|kulit; pembaruan|leather; reform|革新|かくしん|inovasi, pembaruan|innovation, reform
217|躍|ヤク|おど.る|melompat maju|leap, dance|飛躍|ひやく|lompatan besar|leap, rapid progress
217|停|テイ|-|berhenti sementara|halt, stopping|停滞|ていたい|stagnasi|stagnation
217|滞|タイ|とどこお.る|macet; tertahan|stagnate, delay|停滞|ていたい|stagnasi|stagnation
217|衰|スイ|おとろ.える|merosot; melemah|decline, wane|衰退|すいたい|kemunduran|decline
217|復|フク|-|pulih; kembali|restore, return|復興|ふっこう|kebangkitan, pemulihan|revival, reconstruction
217|築|チク|きず.く|membangun|build, construct|建築|けんちく|arsitektur|architecture
217|志|シ|こころざ.す・こころざし|cita-cita; tekad|intention, aspiration|志望|しぼう|pilihan cita-cita|wish, aspiration
217|忍|ニン|しの.ぶ・しの.ばせる|bersabar; menahan|endure, bear|忍耐|にんたい|kesabaran|endurance, patience
217|耐|タイ|た.える|tahan; sanggup|withstand, endure|忍耐|にんたい|kesabaran|endurance, patience
217|栄|エイ|さか.える・は.える|jaya; kehormatan|flourish, glory|栄誉|えいよ|kehormatan|honor, glory
217|誉|ヨ|ほま.れ|pujian; kemuliaan|reputation, praise|栄誉|えいよ|kehormatan|honor, glory
217|克|コク|-|mengatasi|overcome|克服|こくふく|mengatasi kesulitan|overcoming
217|導|ドウ|みちび.く|membimbing|guidance, lead|指導|しどう|bimbingan|guidance, coaching
217|訓|クン|-|ajaran; latihan|instruction, reading|訓練|くんれん|pelatihan|training, drill
217|卒|ソツ|-|lulus|graduate|卒業|そつぎょう|kelulusan|graduation
217|修|シュウ・シュ|おさ.める・おさ.まる|menempuh; memperbaiki|discipline, master|修了|しゅうりょう|penuntasan kursus|completion (of a course)
217|了|リョウ|-|selesai; tuntas|complete, finish|修了|しゅうりょう|penuntasan kursus|completion (of a course)
217|免|メン|-|izin; bebas dari|exempt, license, permit|免許|めんきょ|surat izin, lisensi|license
217|宇|ウ|-|alam semesta|universe, cosmos|宇宙|うちゅう|luar angkasa|space, universe
217|宙|チュウ|-|angkasa|outer space, space|宇宙|うちゅう|luar angkasa|space, universe
217|星|セイ・ショウ|ほし|bintang|star|星空|ほしぞら|langit berbintang|starry sky
"""

KANJI = parse(_DATA)

CARRIERS = [
    ('坂', 'sakamichi', 'さか'),
    ('谷', 'tani', 'たに'),
    ('丘', 'oka', 'おか'),
    ('泉', 'onsen', 'せん'),
    ('桜', 'sakurairo', 'さくら'),
    ('松', 'matsubayashi', 'まつ'),
    ('梅', 'ume', 'うめ'),
    ('柳', 'yanagi', 'やなぎ'),
    ('層', 'kousou', 'そう'),
    ('端', 'sentan', 'たん'),
    ('魅', 'miryoku', 'み'),
    ('憧', 'akogareru', 'あこが'),
    ('驚', 'odoroku', 'おどろ'),
    ('純', 'junsui', 'じゅん'),
    ('粋', 'junsui', 'すい'),
    ('継', 'keishou', 'けい'),
    ('匠', 'meishou', 'しょう'),
    ('技', 'gijutsu', 'ぎ'),
    ('鍛', 'kitaeru', 'きた'),
    ('錬', 'tanren', 'れん'),
    ('雅', 'yuuga', 'が'),
    ('趣', 'hobby', 'しゅ'),
    ('墨', 'sumi-ink', 'すみ'),
    ('械', 'machine-n', 'かい'),
    ('基', 'kihon', 'き'),
    ('板', 'kokuban', 'ばん'),
    ('駆', 'kudou', 'く'),
    ('密', 'seimitsu', 'みつ'),
    ('測', 'sokutei', 'そく'),
    ('設', 'sekkei', 'せっ'),
    ('執', 'shippitsu', 'しっ'),
    ('専', 'senmon', 'せん'),
    ('兼', 'kennin', 'けん'),
    ('昇', 'shoushin', 'しょう'),
    ('針', 'houshin', 'しん'),
    ('略', 'senryaku', 'りゃく'),
    ('裁', 'saiketsu', 'さい'),
    ('庁', 'tochou', 'ちょう'),
    ('採', 'saiyou', 'さい'),
    ('択', 'sentaku-choice', 'たく'),
    ('評', 'hyouban', 'ひょう'),
    ('批', 'hihan', 'ひ'),
    ('締', 'shimekiri', 'し'),
    ('印', 'mejirushi', 'じるし'),
    ('署', 'shomei', 'しょ'),
    ('憲', 'kenpou', 'けん'),
    ('条', 'jouyaku', 'じょう'),
    ('訴', 'soshou', 'そ'),
    ('訟', 'soshou', 'しょう'),
    ('弁', 'bengo', 'べん'),
    ('護', 'hogo', 'ご'),
    ('施', 'jisshi', 'し'),
    ('禁', 'prohibited', 'きん'),
    ('保', 'hozen', 'ほ'),
    ('源', 'shigen', 'げん'),
    ('循', 'junkan', 'じゅん'),
    ('再', 'saisei', 'さい'),
    ('棄', 'haiki', 'き'),
    ('削', 'sakujo', 'さく'),
    ('排', 'haishutsu', 'はい'),
    ('講', 'kougi', 'こう'),
    ('義', 'kougi', 'ぎ'),
    ('仮', 'kasetsu', 'か'),
    ('検', 'kenshou', 'けん'),
    ('証', 'kenshou', 'しょう'),
    ('析', 'bunseki', 'せき'),
    ('像', 'souzou', 'ぞう'),
    ('憶', 'kioku', 'おく'),
    ('随', 'zuihitsu', 'ずい'),
    ('戯', 'gikyoku', 'ぎ'),
    ('鑑', 'kanshou', 'かん'),
    ('朗', 'roudoku', 'ろう'),
    ('翻', 'honyaku', 'ほん'),
    ('訳', 'honyaku', 'やく'),
    ('版', 'shuppan', 'ぱん'),
    ('濯', 'sentakumono', 'たく'),
    ('児', 'ikuji', 'じ'),
    ('介', 'kaigo', 'かい'),
    ('拭', 'fukitoru', 'ふ'),
    ('干', 'hosu', 'ほ'),
    ('畳', 'tatami', 'たたみ'),
    ('炊', 'taku-rice', 'た'),
    ('鍋', 'nabe', 'なべ'),
    ('律', 'kiritsu', 'りつ'),
    ('秩', 'chitsujo', 'ちつ'),
    ('序', 'chitsujo', 'じょ'),
    ('徳', 'doutoku', 'とく'),
    ('罰', 'shobatsu', 'ばつ'),
    ('厳', 'genshu', 'げん'),
    ('省', 'hansei', 'せい'),
    ('矛', 'mujun', 'む'),
    ('盾', 'mujun', 'じゅん'),
    ('根', 'konkyo', 'こん'),
    ('拠', 'konkyo', 'きょ'),
    ('偏', 'henken', 'へん'),
    ('鋭', 'surudoi', 'するど'),
    ('鈍', 'nibui', 'にぶ'),
    ('穏', 'odayaka', 'おだ'),
    ('革', 'kakushin', 'かく'),
    ('躍', 'hiyaku', 'やく'),
    ('停', 'teitai', 'てい'),
    ('滞', 'teitai', 'たい'),
    ('衰', 'suitai', 'すい'),
    ('復', 'fukkou', 'ふっ'),
    ('築', 'kenchiku', 'ちく'),
    ('志', 'shibou', 'し'),
    ('忍', 'nintai', 'にん'),
    ('耐', 'nintai', 'たい'),
    ('栄', 'eiyo', 'えい'),
    ('誉', 'eiyo', 'よ'),
    ('克', 'kokufuku', 'こく'),
    ('導', 'shidou', 'どう'),
    ('訓', 'kunren', 'くん'),
    ('卒', 'sotsugyou', 'そつ'),
    ('修', 'shuuryou', 'しゅう'),
    ('了', 'shuuryou', 'りょう'),
    ('免', 'menkyo', 'めん'),
    ('宇', 'uchuu', 'う'),
    ('宙', 'uchuu', 'ちゅう'),
    ('星', 'hoshizora', 'ほし'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N2 Tokyo ke kamus `items` dan `en`, bertanda JLPT N2."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N2'
