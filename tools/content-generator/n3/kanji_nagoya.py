"""Katalog kanji N3 Kota 7 Nagoya: Paw 133–156, 120 kanji (5 per Paw).

Format baris sama dengan `n3/kanji_kyoto.py`. Kata pembawanya kata lama (N5–N3 Kyoto) atau kata baru Nagoya di Paw
sumbernya; `split24(word_first=True)` menaruh tiap kanji di Paw tempat katanya sudah dikenal. Nomor Paw ditulis ulang
`build.py` dari susunan 24 Paw.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
133|到|トウ|いた.る|tiba|arrival, proceed|到着|とうちゃく|kedatangan|arrival
133|愛|アイ|いと.しい・かな.しい・め.でる|cinta|love, affection|愛知県|あいちけん|Prefektur Aichi|Aichi Prefecture
133|県|ケン|か.ける|prefektur|prefecture|愛知県|あいちけん|Prefektur Aichi|Aichi Prefecture
133|更|コウ|さら・さら.に・ふ.ける|mengubah; lagi|grow late, night watch|変更|へんこう|perubahan|change
133|求|キュウ・グ|もと.める|mencari; meminta|request, want|求人|きゅうじん|lowongan kerja|job opening
133|程|テイ|ほど・ほど|kadar; tingkat|extent, degree|程度|ていど|tingkat, kadar|degree, extent
133|限|ゲン|かぎ.る・かぎ.り・かぎ.り|batas|limit, restrict|制限|せいげん|batasan|limit
133|鉄|テツ|くろがね|besi|iron|地下鉄|ちかてつ|kereta bawah tanah|subway
133|石|セキ・シャク・コク|いし|batu|stone|石|いし|batu|stone
133|門|モン|かど・と|gerbang|gate, counter for cannons|門|もん|gerbang|gate
133|造|ゾウ|つく.る・つく.り・づく.り|membuat; membangun|create, make|木造|もくぞう|bangunan kayu|wooden (building)
133|戦|セン|いくさ・たたか.う・おのの.く|perang; bertarung|war, battle|戦う|たたかう|bertarung|to fight
133|例|レイ|たと.える|contoh|example, custom|例えば|たとえば|misalnya|for example
133|単|タン|ひとえ|tunggal; sederhana|simple, one|単語|たんご|kosakata|vocabulary word
133|識|シキ|し.る・しる.す|mengetahui|discriminating, know|知識|ちしき|pengetahuan|knowledge
133|命|メイ・ミョウ|いのち|nyawa; perintah|fate, command|命|いのち|nyawa|life
133|福|フク|-|berkah; untung|blessing, fortune|幸福|こうふく|kebahagiaan|happiness
133|望|ボウ・モウ|のぞ.む・もち|harapan|ambition, full moon|望む|のぞむ|berharap|to hope for
133|精|セイ・ショウ|しら.げる・くわ.しい|semangat; teliti|refined, ghost|精一杯|せいいっぱい|sekuat tenaga|with all one's might
133|偶|グウ|たま|kebetulan|accidentally, even number|偶然|ぐうぜん|kebetulan|by chance
133|君|クン|きみ・ぎみ|kamu; tuan|mister, you|君|きみ|kamu|you
133|息|ソク|いき|napas; anak laki-laki|breath, respiration|息子|むすこ|anak laki-laki|son
133|背|ハイ|せ・せい・そむ.く|punggung; tinggi badan|stature, height|背中|せなか|punggung|back
133|吹|スイ|ふ.く|meniup|blow, breathe|吹雪|ふぶき|badai salju|snowstorm
133|積|セキ|つ.む・づ.み・つ.もる|menumpuk|volume, product (x*y)|積もりました|つもりました|menumpuk (lampau)|piled up
133|疑|ギ|うたが.う|ragu; curiga|doubt, distrust|疑う|うたがう|curiga, ragu|to doubt
133|誤|ゴ|あやま.る・あやま.る|salah|mistake, err|誤解|ごかい|salah paham|misunderstanding
133|否|ヒ|いな・いや|tidak; menolak|negate, no|否定|ひてい|penyangkalan|denial
133|賛|サン|たす.ける・たた.える|setuju|approve, praise|賛成|さんせい|setuju|agreement
133|余|ヨ|あま.る・あま.り・あま.す|sisa; lebih|too much, myself|余りました|あまりました|tersisa (lampau)|was left over
133|堂|ドウ|-|aula; gedung|public chamber, hall|食堂|しょくどう|kantin|cafeteria
133|種|シュ|たね・ぐさ|jenis; benih|species, kind|種類|しゅるい|jenis|kind, type
133|類|ルイ|たぐ.い|jenis; golongan|sort, kind|種類|しゅるい|jenis|kind, type
133|適|テキ|かな.う|cocok|suitable, occasional|適当|てきとう|asal-asalan; pas|suitable; random
133|煙|エン|けむ.る・けむり・けむ.い|asap|smoke|煙|けむり|asap|smoke
133|吸|キュウ|す.う|mengisap|suck, imbibe|吸わない|すわない|tidak mengisap|not smoke
133|完|カン|-|sempurna; selesai|perfect, completion|完成|かんせい|selesai dibuat|completion
133|候|コウ|そうろう|iklim; musim|climate, season|気候|きこう|iklim|climate
133|過|カ|す.ぎる・す.ぎる・す.ぎ|lewat; berlebihan|overdo, exceed|過ごす|すごす|menghabiskan waktu|to spend time
133|幾|キ|いく・いく.つ・いく.ら|berapa|how many, how much|幾つか|いくつか|beberapa|several
133|抜|バツ・ハツ・ハイ|ぬ.く・ぬ.く・ぬ.き|mencabut; lolos|slip out, extract|抜け道|ぬけみち|jalan pintas|shortcut
133|髪|ハツ|かみ|rambut|hair of the head|髪|かみ|rambut|hair
133|似|ジ|に.る・ひ.る|mirip|becoming, resemble|似ている|にている|mirip|to look alike
133|掛|カイ・ケイ|か.ける・か.ける・か.け|menggantung|hang, suspend|掛けずに|かけずに|tanpa menggantung|without hanging
133|才|サイ|-|bakat; umur|genius, years old|天才|てんさい|jenius|genius
133|費|ヒ|つい.やす・つい.える|biaya|expense, cost|交通費|こうつうひ|ongkos transport|transport cost
133|在|ザイ|あ.る|ada; berada|exist, outskirts|不在|ふざい|tidak ada di tempat|being out
133|招|ショウ|まね.く|mengundang|beckon, invite|招待|しょうたい|undangan|invitation
133|王|オウ・-ノウ|-|raja|king, rule|王様|おうさま|raja|king
133|貧|ヒン・ビン|まず.しい|miskin|poverty, poor|貧しい|まずしい|miskin|poor
133|抱|ホウ|だ.く・いだ.く・かか.える|memeluk|embrace, hug|抱く|だく|memeluk|to hold, hug
133|恐|キョウ|おそ.れる・おそ.る・おそ.ろしい|takut|fear, dread|恐怖|きょうふ|ketakutan|fear
133|陽|ヨウ|ひ|matahari|sunshine, yang principle|太陽|たいよう|matahari|the sun
133|放|ホウ|はな.す・っぱな.し・はな.つ|melepas|set free, release|放送|ほうそう|siaran|broadcast
133|組|ソ|く.む・くみ・ぐみ|kelompok; merakit|association, braid|番組|ばんぐみ|acara TV|TV program
133|演|エン|-|tampil; memerankan|performance, act|出演|しゅつえん|tampil di acara|appearance (on a show)
133|舞|ブ|ま.う・ま.う・まい|menari|dance, flit|舞台|ぶたい|panggung|stage
133|師|シ|いくさ|guru; ahli|expert, teacher|教師|きょうし|guru|teacher
133|徒|ト|いたずら・あだ|murid; jalan kaki|on foot, junior|徒歩|とほ|jalan kaki|on foot
133|鳴|メイ|な.く・な.る・な.らす|berbunyi; berkicau|chirp, cry|鳴らす|ならす|membunyikan|to ring, sound
133|輸|ユ・シュ|-|mengangkut|transport, send|輸出|ゆしゅつ|ekspor|export
133|済|サイ・セイ|す.む・ず.み・ずみ|selesai; ekonomi|settle (debt, etc.), relieve (burden)|経済|けいざい|ekonomi|economy
133|能|ノウ|よ.く|kemampuan|ability, talent|能力|のうりょく|kemampuan|ability
133|科|カ|-|bidang ilmu|department, course|科学|かがく|sains|science
133|害|ガイ|-|kerugian; bahaya|harm, injury|公害|こうがい|polusi|pollution
133|務|ム|つと.める|tugas|task, duties|事務所|じむしょ|kantor|office
133|御|ギョ・ゴ|おん・お・み|hormat (awalan)|honorable, manipulate|御社|おんしゃ|perusahaan Anda|your company
133|進|シン|すす.む・すす.める|maju|advance, proceed|進んでいる|すすんでいる|maju|advanced
133|責|セキ|せ.める|tanggung jawab; menyalahkan|blame, condemn|責任|せきにん|tanggung jawab|responsibility
133|努|ド|つと.める|berusaha|toil, diligent|努力|どりょく|usaha keras|effort
133|判|ハン・バン|わか.る|menilai; cap|judgement, signature|判断|はんだん|penilaian|judgment
133|処|ショ|ところ・こ・お.る|menangani; tempat|dispose, manage|対処|たいしょ|penanganan|dealing with
133|欠|ケツ・ケン|か.ける・か.く|kurang; absen|lack, gap|欠席|けっせき|absen|absence
133|原|ゲン|はら|asal; padang|meadow, original|原因|げんいん|penyebab|cause
133|因|イン|よ.る・ちな.む|sebab|cause, factor|原因|げんいん|penyebab|cause
133|未|ミ・ビ|いま.だ・ま.だ・ひつじ|belum|un-, not yet|未来|みらい|masa depan|future
133|供|キョウ・ク・クウ|そな.える・とも・ども|menyediakan; menemani|submit, offer|子供料金|こどもりょうきん|tarif anak|child fare
133|線|セン|すじ|garis|line, track|水平線|すいへいせん|garis cakrawala laut|horizon
133|論|ロン|-|pendapat; diskusi|argument, discourse|議論|ぎろん|diskusi|discussion
133|係|ケイ|かか.る・かかり・がかり|hubungan; petugas|person in charge, connection|関係|かんけい|hubungan|relation
133|容|ヨウ|い.れる|isi; wadah|contain, form|内容|ないよう|isi|content
133|共|キョウ|とも・とも.に・ども|bersama|together, both|共通|きょうつう|kesamaan|in common
133|等|トウ|ひと.しい・など・ら|setara; dan lain-lain|etc., and so forth|平等|びょうどう|setara|equal
133|浮|フ|う.く・う.かれる・う.かぶ|mengapung|floating, float|浮かぶ|うかぶ|mengapung|to float
133|深|シン|ふか.い・ぶか.い・ふか.まる|dalam|deep, heighten|深い|ふかい|dalam|deep
133|捕|ホ|と.らえる・と.らわれる・と.る|menangkap|catch, capture|捕まえる|つかまえる|menangkap|to catch
133|育|イク|そだ.つ・そだ.ち・そだ.てる|membesarkan|bring up, grow up|育てる|そだてる|membesarkan|to raise
133|与|ヨ|あた.える・あずか.る・くみ.する|memberi|bestow, participate in|与える|あたえる|memberi|to give
133|妻|サイ|つま|istri|wife, spouse|妻|つま|istri|wife
133|森|シン|もり|hutan|forest, woods|森|もり|hutan|forest
133|勝|ショウ|か.つ・が.ち・まさ.る|menang|victory, win|勝つ|かつ|menang|to win
133|負|フ|ま.ける・ま.かす・お.う|kalah; menanggung|defeat, negative|負ける|まける|kalah|to lose
133|投|トウ|な.げる・な.げ|melempar|throw, discard|投げる|なげる|melempar|to throw
133|打|ダ・ダアス|う.つ・う.ち・ぶ.つ|memukul|strike, hit|打つ|うつ|memukul|to hit
133|点|テン|つ.ける・つ.く・た.てる|titik; poin|spot, point|得点|とくてん|skor|score
133|位|イ|くらい・ぐらい|peringkat; posisi|rank, grade|一位|いちい|peringkat satu|first place
133|破|ハ|やぶ.る・やぶ.れる・わ.れる|merobek; memecahkan|rend, rip|破る|やぶる|memecahkan|to break
133|争|ソウ|あらそ.う・いか.でか|bersaing|contend, dispute|争う|あらそう|bersaing|to compete
133|田|デン|た|sawah|rice field, rice paddy|田んぼ|たんぼ|sawah|rice field
133|林|リン|はやし|hutan kecil|grove, forest|林|はやし|hutan kecil|grove
133|村|ソン|むら|desa|village, town|村|むら|desa|village
133|馬|バ|うま・うま・ま|kuda|horse|馬|うま|kuda|horse
133|老|ロウ|お.いる・ふ.ける|tua|old man, old age|老人|ろうじん|lansia|elderly person
133|追|ツイ|お.う|mengejar|chase, drive away|追いかける|おいかける|mengejar|to chase
133|死|シ|し.ぬ・し.に|mati|death, die|必死|ひっし|mati-matian|desperate
133|兄|ケイ・キョウ|あに|kakak laki-laki|elder brother, big brother|兄|あに|kakak laki-laki|older brother
133|姉|シ|あね・はは|kakak perempuan|elder sister|姉|あね|kakak perempuan|older sister
133|亡|ボウ・モウ|な.い・な.き・ほろ.びる|meninggal|deceased, the late|亡くなる|なくなる|meninggal|to pass away
133|警|ケイ|いまし.める|waspada; polisi|admonish, commandment|警察官|けいさつかん|polisi|police officer
133|察|サツ|-|memeriksa; menduga|guess, presume|警察官|けいさつかん|polisi|police officer
133|官|カン|-|pejabat|bureaucrat, the government|警察官|けいさつかん|polisi|police officer
133|犯|ハン・ボン|おか.す|melanggar; pelaku|crime, sin|犯罪|はんざい|kejahatan|crime
133|罪|ザイ|つみ|dosa; kejahatan|guilt, sin|犯罪|はんざい|kejahatan|crime
133|政|セイ・ショウ|まつりごと・まん|politik; pemerintahan|politics, government|政治|せいじ|politik|politics
133|権|ケン・ゴン|おもり・かり・はか.る|hak; kekuasaan|authority, power|権利|けんり|hak|right
133|支|シ|ささ.える・つか.える・か.う|menopang; cabang|branch, support|支える|ささえる|mendukung|to support
133|退|タイ|しりぞ.く・しりぞ.ける・ひ.く|mundur|retreat, withdraw|引退|いんたい|pensiun|retirement
133|存|ソン・ゾン|ながら.える・あ.る・たも.つ|ada; mengetahui|exist, suppose|存じます|ぞんじます|tahu (sopan)|I know (humble)
133|殺|サツ・サイ・セツ|ころ.す・ごろ.し・そ.ぐ|membunuh|kill, murder|殺人|さつじん|pembunuhan|murder
133|婦|フ|よめ|perempuan; istri|lady, woman|夫婦|ふうふ|suami istri|married couple
"""

KANJI = parse(_DATA)

# Urutan kanji per Paw sumber (8 dan 7 bergantian, lihat `n3/nagoya24.py`).
CARRIERS = [
    ('到', 'touchaku', 'とう'),
    ('愛', 'aichiken', 'あい'),
    ('県', 'aichiken', 'けん'),
    ('更', 'henkou', 'こう'),
    ('求', 'kyuujin', 'きゅう'),
    ('程', 'teido', 'てい'),
    ('限', 'seigen', 'げん'),
    ('鉄', 'subway', 'てつ'),
    ('石', 'ishi', 'いし'),
    ('門', 'mon-gate', 'もん'),
    ('造', 'mokuzou', 'ぞう'),
    ('戦', 'tatakau', 'たたか'),
    ('例', 'tatoeba', 'たと'),
    ('単', 'tango', 'たん'),
    ('識', 'chishiki', 'しき'),
    ('命', 'inochi', 'いのち'),
    ('福', 'koufuku', 'ふく'),
    ('望', 'nozomu', 'のぞ'),
    ('精', 'seiippai', 'せい'),
    ('偶', 'guuzen', 'ぐう'),
    ('君', 'kimi', 'きみ'),
    ('息', 'musuko', 'むす'),
    ('背', 'senaka', 'せ'),
    ('吹', 'fubuki', 'ふ'),
    ('積', 'tsumorimashita', 'つ'),
    ('疑', 'utagau', 'うたが'),
    ('誤', 'gokai', 'ご'),
    ('否', 'hitei', 'ひ'),
    ('賛', 'sansei', 'さん'),
    ('余', 'amarimashita', 'あま'),
    ('堂', 'shokudou', 'しょく'),
    ('種', 'shurui', 'しゅ'),
    ('類', 'shurui', 'るい'),
    ('適', 'tekitou', 'てき'),
    ('煙', 'kemuri', 'けむり'),
    ('吸', 'suwanai', 'す'),
    ('完', 'kansei', 'かん'),
    ('候', 'kikou', 'こう'),
    ('過', 'sugosu', 'すご'),
    ('幾', 'ikutsuka', 'いく'),
    ('抜', 'nukemichi', 'ぬ'),
    ('髪', 'kami-hair', 'かみ'),
    ('似', 'nite-iru', 'に'),
    ('掛', 'kakezuni', 'か'),
    ('才', 'tensai', 'さい'),
    ('費', 'koutsuuhi', 'ひ'),
    ('在', 'fuzai', 'ざい'),
    ('招', 'shoutai', 'しょう'),
    ('王', 'ousama', 'おう'),
    ('貧', 'mazushii', 'まず'),
    ('抱', 'daku', 'だ'),
    ('恐', 'kyoufu', 'きょう'),
    ('陽', 'taiyou', 'よう'),
    ('放', 'housou', 'ほう'),
    ('組', 'bangumi', 'ぐみ'),
    ('演', 'shutsuen', 'えん'),
    ('舞', 'butai', 'ぶ'),
    ('師', 'kyoushi', 'し'),
    ('徒', 'toho', 'と'),
    ('鳴', 'narasu', 'な'),
    ('輸', 'yushutsu', 'ゆ'),
    ('済', 'keizai', 'ざい'),
    ('能', 'nouryoku', 'のう'),
    ('科', 'kagaku', 'か'),
    ('害', 'kougai', 'がい'),
    ('務', 'jimusho', 'む'),
    ('御', 'onsha', 'おん'),
    ('進', 'susunde-iru', 'すす'),
    ('責', 'sekinin', 'せき'),
    ('努', 'doryoku', 'ど'),
    ('判', 'handan', 'はん'),
    ('処', 'taisho', 'しょ'),
    ('欠', 'kesseki', 'けっ'),
    ('原', 'gen-in', 'げん'),
    ('因', 'gen-in', 'いん'),
    ('未', 'mirai', 'み'),
    ('供', 'kodomoryoukin', 'ども'),
    ('線', 'suiheisen', 'せん'),
    ('論', 'giron', 'ろん'),
    ('係', 'kankei', 'けい'),
    ('容', 'naiyou', 'よう'),
    ('共', 'kyoutsuu', 'きょう'),
    ('等', 'byoudou', 'どう'),
    ('浮', 'ukabu', 'う'),
    ('深', 'fukai', 'ふか'),
    ('捕', 'tsukamaeru', 'つか'),
    ('育', 'sodateru', 'そだ'),
    ('与', 'ataeru', 'あた'),
    ('妻', 'tsuma', 'つま'),
    ('森', 'woods', 'もり'),
    ('勝', 'katsu', 'か'),
    ('負', 'makeru', 'ま'),
    ('投', 'nageru', 'な'),
    ('打', 'utsu', 'う'),
    ('点', 'tokuten', 'てん'),
    ('位', 'ichii', 'い'),
    ('破', 'yaburu', 'やぶ'),
    ('争', 'arasou', 'あらそ'),
    ('田', 'tanbo', 'た'),
    ('林', 'hayashi', 'はやし'),
    ('村', 'village', 'むら'),
    ('馬', 'uma', 'うま'),
    ('老', 'roujin', 'ろう'),
    ('追', 'oikakeru', 'お'),
    ('死', 'hisshi', 'ひっ'),
    ('兄', 'older-brother', 'あに'),
    ('姉', 'older-sister', 'あね'),
    ('亡', 'nakunaru', 'な'),
    ('警', 'keisatsukan', 'けい'),
    ('察', 'keisatsukan', 'さつ'),
    ('官', 'keisatsukan', 'かん'),
    ('犯', 'hanzai', 'はん'),
    ('罪', 'hanzai', 'ざい'),
    ('政', 'seiji', 'せい'),
    ('権', 'kenri', 'けん'),
    ('支', 'sasaeru', 'ささ'),
    ('退', 'intai', 'たい'),
    ('存', 'zonjimasu', 'ぞん'),
    ('殺', 'satsujin', 'さつ'),
    ('婦', 'fuufu', 'ふ'),
]


def apply(items, en, offset):
    """Daftarkan kartu kanji N3 Nagoya ke kamus `items` dan `en`, bertanda JLPT N3."""
    apply_entries(KANJI, items, en, offset)
    for entry in KANJI:
        items[f"kanji:{entry['char']}"]['jlpt'] = 'N3'
