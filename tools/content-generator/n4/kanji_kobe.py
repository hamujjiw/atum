"""Katalog kanji N4 Kota 4 Kobe yang sudah disiapkan: Paw 61–68 (44 kanji, `docs/Pemetaan_Kobe_N4_atum.md`).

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
"""

KANJI = parse(_DATA)


def apply(items, en, offset=196):
    """Daftarkan atau perbarui kartu kanji Kobe Paw 61–68 ke kamus ``items`` dan ``en``."""
    apply_entries(KANJI, items, en, offset)
