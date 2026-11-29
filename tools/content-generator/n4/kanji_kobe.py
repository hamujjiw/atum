"""Katalog kanji N4 Kota 4 Kobe yang sudah disiapkan: Paw 53–55 (15 kanji, `docs/Pemetaan_Kobe_N4_atum.md`).

Format baris sama dengan `kanji_okayama.py`. Setiap kanji punya kata pembawa yang sudah dikenal
(N5, Okayama, atau dikenalkan lebih dulu di Paw yang sama) sesuai G31–G33.
"""
from n4.kanji_okayama import apply_entries, parse

_DATA = """
53|住|ジュウ|す.む|tinggal|to live|住む|すむ|tinggal|to live
53|家|カ・ケ|いえ・や|rumah|house|家|いえ|rumah|house
53|部|ブ||bagian|part, section|部屋|へや|kamar|room
53|屋|オク|や|toko; atap|shop; roof|部屋|へや|kamar|room
54|町|チョウ|まち|kota kecil|town|町|まち|kota|town
54|所|ショ|ところ|tempat|place|所|ところ|tempat|place
54|場|ジョウ|ば|tempat; lokasi|place; site|場所|ばしょ|tempat, lokasi|place, location
54|捨|シャ|す.てる|membuang|to throw away|捨てる|すてる|membuang|to throw away
54|守|シュ|まも.る|menjaga; menaati|to protect; to keep|守る|まもる|menaati|to keep (a rule)
55|貸|タイ|か.す|meminjamkan|to lend|貸す|かす|meminjamkan|to lend
55|借|シャク|か.りる|meminjam|to borrow|借りる|かりる|meminjam|to borrow
55|返|ヘン|かえ.す|mengembalikan|to return|返す|かえす|mengembalikan|to return (something)
55|伝|デン|つた.える|menyampaikan|to convey|伝える|つたえる|menyampaikan|to pass on
55|隣|リン|となり|sebelah|next door|隣|となり|sebelah|next door
55|親|シン|おや・した.しい|orang tua; akrab|parent; intimate|親切|しんせつ|baik hati|kind
"""

KANJI = parse(_DATA)


def apply(items, en, offset=196):
    """Daftarkan atau perbarui kartu kanji Kobe Paw 53–55 ke kamus ``items`` dan ``en``."""
    apply_entries(KANJI, items, en, offset)
