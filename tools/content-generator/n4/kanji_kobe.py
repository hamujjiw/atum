"""Katalog kanji N4 Kota 4 Kobe yang sudah disiapkan: Paw 61–76 (96 kanji, `docs/Pemetaan_Kobe_N4_atum.md`).

Format baris sama dengan `kanji_okayama.py`. Setiap kanji punya kata pembawa yang sudah dikenal
(N5, Okayama, atau dikenalkan lebih dulu di Paw yang sama) sesuai G31–G33.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
61|住|ジュウ|す.む|tinggal|to live|住む|すむ|tinggal|to live
61|家|カ・ケ|いえ・や|rumah|house|家|いえ|rumah|house
61|部|ブ||bagian|part, section|部屋|へや|kamar|room
61|屋|オク|や|toko; atap|shop; roof|部屋|へや|kamar|room
62|町|チョウ|まち|kota kecil|town|町|まち|kota|town
62|所|ショ|ところ|tempat|place|所|ところ|tempat|place
62|場|ジョウ|ば|tempat; lokasi|place; site|場所|ばしょ|tempat, lokasi|place, location
62|捨|シャ|す.てる|membuang|to throw away|捨てる|すてる|membuang|to throw away
62|守|シュ|まも.る|menjaga; menaati|to protect; to keep|守る|まもる|menaati|to keep (a rule)
63|貸|タイ|か.す|meminjamkan|to lend|貸す|かす|meminjamkan|to lend
63|借|シャク|か.りる|meminjam|to borrow|借りる|かりる|meminjam|to borrow
63|返|ヘン|かえ.す|mengembalikan|to return|返す|かえす|mengembalikan|to return (something)
63|伝|デン|つた.える|menyampaikan|to convey|伝える|つたえる|menyampaikan|to pass on
63|隣|リン|となり|sebelah|next door|隣|となり|sebelah|next door
63|親|シン|おや・した.しい|orang tua; akrab|parent; intimate|親切|しんせつ|baik hati|kind
64|荷|カ|に|muatan|load, cargo|荷物|にもつ|barang, paket|luggage
64|思|シ|おも.う|berpikir|to think|思う|おもう|berpikir, merasa|to think
64|遅|チ|おそ.い・おく.れる|lambat; terlambat|slow; late|遅い|おそい|lambat|slow
64|違|イ|ちが.う|berbeda|to differ|違う|ちがう|berbeda, salah|to differ, to be wrong
64|必|ヒツ|かなら.ず|pasti|certain|必ず|かならず|pasti, selalu|surely
64|方|ホウ|かた|arah; sisi; cara|direction; side; way|方|ほう|sisi, yang lebih ...|side (in comparisons)
65|冷|レイ|つめ.たい・ひ.える|dingin|cold|冷たい|つめたい|dingin|cold (to touch)
65|温|オン|あたた.かい|hangat|warm|温泉|おんせん|pemandian air panas|hot spring
65|消|ショウ|け.す・き.える|memadamkan|to extinguish|消す|けす|mematikan|to turn off
65|寝|シン|ね.る|tidur|to sleep|寝る|ねる|tidur|to sleep
65|窓|ソウ|まど|jendela|window|窓|まど|jendela|window
66|医|イ||pengobatan|medicine (field)|医者|いしゃ|dokter|doctor
66|者|シャ|もの|orang|person|医者|いしゃ|dokter|doctor
66|痛|ツウ|いた.い|sakit|pain|痛い|いたい|sakit, nyeri|painful, sore
66|悪|アク|わる.い|buruk|bad|悪い|わるい|buruk|bad
66|元|ゲン|もと|asal; awal|origin|元気|げんき|sehat|well
66|心|シン|こころ|hati|heart, mind|心配|しんぱい|khawatir|worry, concern
67|海|カイ|うみ|laut|sea|海|うみ|laut|sea
67|港|コウ|みなと|pelabuhan|harbor|港|みなと|pelabuhan|harbor
67|景|ケイ||pemandangan|view|景色|けしき|pemandangan|scenery
67|登|トウ|のぼ.る|mendaki|to climb|登る|のぼる|mendaki|to climb
67|色|ショク|いろ|warna|color|色|いろ|warna|color
67|寒|カン|さむ.い|dingin|cold|寒い|さむい|dingin (cuaca)|cold (weather)
68|暑|ショ|あつ.い|panas|hot|暑い|あつい|panas (cuaca)|hot (weather)
68|続|ゾク|つづ.く・つづ.ける|berlanjut|to continue|手続き|てつづき|prosedur, urusan administrasi|procedure
68|動|ドウ|うご.く|bergerak|to move|動く|うごく|bergerak, beroperasi|to move
68|止|シ|と.まる・と.める|berhenti|to stop|止まる|とまる|berhenti|to stop
68|変|ヘン|か.わる・か.える|berubah; aneh|to change; strange|大変|たいへん|berat, repot|tough
68|暗|アン|くら.い|gelap|dark|暗い|くらい|gelap|dark
69|案|アン||rencana; usulan|plan, proposal|案内|あんない|panduan|guidance
69|内|ナイ|うち|dalam|inside|案内|あんない|panduan|guidance
69|定|テイ|さだ.める|menetapkan|to fix, to decide|予定|よてい|jadwal, rencana|plan, schedule
69|説|セツ|と.く|menjelaskan; pendapat|to explain; theory|説明|せつめい|penjelasan|explanation
69|明|メイ|あか.るい|terang|bright|説明|せつめい|penjelasan|explanation
69|集|シュウ|あつ.まる・あつ.める|berkumpul|to gather|集まる|あつまる|berkumpul|to gather
69|建|ケン|た.てる|membangun|to build|建物|たてもの|gedung|building
69|公|コウ|おおやけ|umum|public|公園|こうえん|taman kota|park
70|事|ジ|こと|hal; urusan|thing, matter|事故|じこ|kecelakaan|accident
70|故|コ|ゆえ|sebab; mendiang|reason; late|事故|じこ|kecelakaan|accident
70|合|ゴウ|あ.う|cocok; bertemu|to fit; to meet|間に合う|まにあう|sempat, tepat waktu|to make it in time
70|転|テン|ころ.ぶ|berguling|to roll|自転車|じてんしゃ|sepeda|bicycle
70|自|ジ|みずか.ら|diri sendiri|oneself|自転車|じてんしゃ|sepeda|bicycle
70|走|ソウ|はし.る|berlari|to run|走る|はしる|berlari|to run
71|全|ゼン|まった.く・すべ.て|seluruh|whole, all|安全|あんぜん|aman|safe
71|危|キ|あぶ.ない|bahaya|danger|危険|きけん|bahaya|danger
71|険|ケン|けわ.しい|curam; bahaya|steep; risky|危険|きけん|bahaya|danger
71|逃|トウ|に.げる|melarikan diri|to escape|逃げる|にげる|lari menyelamatkan diri|to escape
71|立|リツ|た.つ|berdiri|to stand|立つ|たつ|berdiri|to stand
71|要|ヨウ|い.る|perlu; pokok|need; main point|必要|ひつよう|perlu|necessary
71|地|チ・ジ||tanah|ground, earth|地震|じしん|gempa bumi|earthquake
72|洗|セン|あら.う|mencuci|to wash|洗う|あらう|mencuci|to wash
72|起|キ|お.きる|bangun|to get up|起きる|おきる|bangun|to get up
72|忙|ボウ|いそが.しい|sibuk|busy|忙しい|いそがしい|sibuk|busy
72|仕|シ|つか.える|melayani|to serve|仕事|しごと|pekerjaan|work
72|業|ギョウ|わざ|pekerjaan; usaha|business; work|作業|さぎょう|pekerjaan (fisik), kerja bakti|work, task
73|写|シャ|うつ.す|menyalin; memotret|to copy; to photograph|写真|しゃしん|foto|photo
73|真|シン|ま|sejati; tengah|true; middle|写真|しゃしん|foto|photo
73|映|エイ|うつ.る|mencerminkan; tayang|to reflect; to project|映画|えいが|film|movie
73|洋|ヨウ||samudra; Barat|ocean; Western|洋画|ようが|film Barat|western film
73|有|ユウ|あ.る|ada; memiliki|to have, to exist|有名|ゆうめい|terkenal|famous
73|私|シ|わたし|saya; pribadi|I; private|私|わたし|saya|I
73|歌|カ|うた・うた.う|lagu; bernyanyi|song; to sing|歌|うた|lagu|song
74|春|シュン|はる|musim semi|spring|春|はる|musim semi|spring
74|夏|カ|なつ|musim panas|summer|夏|なつ|musim panas|summer
74|秋|シュウ|あき|musim gugur|autumn|秋|あき|musim gugur|autumn
74|冬|トウ|ふゆ|musim dingin|winter|冬|ふゆ|musim dingin|winter
74|服|フク||pakaian|clothes|服|ふく|baju|clothes
74|妹|マイ|いもうと|adik perempuan|younger sister|妹|いもうと|adik perempuan|younger sister
75|野|ヤ|の|ladang|field|野菜|やさい|sayur|vegetable
75|菜|サイ|な|sayuran|greens|野菜|やさい|sayur|vegetable
75|切|セツ|き.る|memotong|to cut|切る|きる|memotong|to cut
75|飯|ハン|めし|nasi|cooked rice|ご飯|ごはん|nasi|meal
75|持|ジ|も.つ|memegang; membawa|to hold|持つ|もつ|membawa|to hold
75|品|ヒン|しな|barang|goods|品物|しなもの|barang dagangan|goods
75|昼|チュウ|ひる|siang|noon|昼|ひる|siang|noon
76|神|シン|かみ|dewa|god|神戸|こうべ|Kobe|Kobe
76|戸|コ|と|pintu|door|神戸|こうべ|Kobe|Kobe
76|残|ザン|のこ.る|tersisa|to remain|残念|ざんねん|sayang sekali|a pity
76|念|ネン||perasaan; pikiran|sense; thought|残念|ざんねん|sayang sekali|a pity
76|世|セ|よ|dunia; generasi|world; generation|お世話になりました|おせわになりました|terima kasih atas bantuannya selama ini|thank you for everything
76|迎|ゲイ|むか.える|menyambut|to welcome|迎える|むかえる|menjemput, menyambut|to welcome, to pick up
"""

KANJI = parse(_DATA)


def apply(items, en, offset=196):
    """Daftarkan atau perbarui kartu kanji Kobe Paw 61–76 ke kamus ``items`` dan ``en``."""
    apply_entries(KANJI, items, en, offset)
