"""Voiced words for the kana learning stage and check.

Kata katakana di tahap kana, tes bagian kana, dan tes penempatan kana hanya dari FAMILIAR_LOANWORDS: kata
serapan yang akrab bagi orang Indonesia dan pendek (paling banyak 5 mora). Untuk bunyi serapan (ティ, ファ,
フォ, ...) dipakai kata yang paling umum. Diperiksa juga oleh check:content (content/kana-loanwords.json).
"""

MAX_MORA = 5
FAMILIAR_LOANWORDS = [
    'アイス', 'アニメ', 'カップ', 'カフェ', 'カメラ', 'ケーキ', 'コーヒー', 'サッカー', 'サラダ', 'シャツ',
    'シャワー', 'ジュース', 'スーパー', 'ソファ', 'タクシー', 'チーズ', 'チケット', 'チョコレート', 'テレビ',
    'トイレ', 'ドア', 'ノート', 'バス', 'パーティー', 'パン', 'ピアノ', 'ピザ', 'フォーク', 'ベッド', 'ペット',
    'ペン', 'ホテル', 'マスク', 'メニュー', 'メモ', 'ラジオ',
]

_SMALL = set('ゃゅょぁぃぅぇぉャュョァィゥェォ')


def mora(word):
    return sum(1 for ch in word if ch not in _SMALL)

WORD_BANKS = {
    'hira-basic': [
        [
            ("かさ", "payung", "umbrella"),
            ("さか", "lereng", "slope"),
            ("すし", "sushi", "sushi"),
            ("いす", "kursi", "chair"),
        ],
        [
            ("まち", "kota", "town"),
            ("みち", "jalan", "road"),
            ("ゆき", "salju", "snow"),
            ("やま", "gunung", "mountain"),
        ],
    ],
    'hira-marks': [
        [
            ("かぎ", "kunci", "key"),
            ("たまご", "telur", "egg"),
            ("でんわ", "telepon", "telephone"),
            ("かばん", "tas", "bag"),
        ],
        [
            ("えんぴつ", "pensil", "pencil"),
            ("さんぽ", "jalan-jalan", "a walk"),
            ("しんぱい", "khawatir", "worry"),
        ],
    ],
    'hira-small': [
        [
            ("しゃしん", "foto", "photo"),
            ("おちゃ", "teh", "tea"),
            ("じしょ", "kamus", "dictionary"),
            ("しゅみ", "hobi", "hobby"),
        ],
    ],
    'hira-double': [
        [
            ("きって", "prangko", "stamp"),
            ("がっこう", "sekolah", "school"),
            ("まっすぐ", "lurus", "straight ahead"),
            ("ちょっと", "sebentar", "a moment"),
        ],
    ],
    'hira-long': [
        [
            ("おばあさん", "nenek", "grandmother"),
            ("おじいさん", "kakek", "grandfather"),
            ("くうき", "udara", "air"),
            ("えいが", "film", "film"),
            ("とうきょう", "Tokyo", "Tokyo"),
            ("おおきい", "besar", "big"),
        ],
    ],
    'kata-basic': [
        [
            ("トイレ", "toilet", "restroom"),
            ("ホテル", "hotel", "hotel"),
            ("アニメ", "animasi", "animation"),
            ("アイス", "es krim", "ice cream"),
        ],
        [
            ("マスク", "masker", "mask"),
            ("メモ", "memo", "note"),
            ("カメラ", "kamera", "camera"),
        ],
    ],
    'kata-marks': [
        [
            ("バス", "bus", "bus"),
            ("ラジオ", "radio", "radio"),
            ("ドア", "pintu", "door"),
            ("サラダ", "salad", "salad"),
        ],
        [
            ("パン", "roti", "bread"),
            ("ペン", "pena", "pen"),
            ("ピアノ", "piano", "piano"),
            ("ピザ", "piza", "pizza"),
        ],
    ],
    'kata-long': [
        [
            ("ケーキ", "kue", "cake"),
            ("コーヒー", "kopi", "coffee"),
            ("タクシー", "taksi", "taxi"),
            ("ノート", "buku catatan", "notebook"),
            ("スーパー", "supermarket", "supermarket"),
        ],
    ],
    'kata-small': [
        [
            ("シャツ", "kemeja", "shirt"),
            ("ジュース", "jus", "juice"),
            ("メニュー", "menu", "menu"),
            ("チョコレート", "cokelat", "chocolate"),
            ("シャワー", "shower", "shower"),
        ],
    ],
    'kata-double': [
        [
            ("カップ", "cangkir", "cup"),
            ("チケット", "tiket", "ticket"),
            ("ベッド", "tempat tidur", "bed"),
            ("サッカー", "sepak bola", "soccer"),
            ("ペット", "hewan peliharaan", "pet"),
        ],
    ],
    'kata-loan': [
        [
            ("カフェ", "kafe", "café"),
            ("パーティー", "pesta", "party"),
            ("ソファ", "sofa", "sofa"),
            ("フォーク", "garpu", "fork"),
        ],
    ],
}


for _group, _banks in WORD_BANKS.items():
    for _bank in _banks:
        for _word, _id, _en in _bank:
            assert mora(_word) <= MAX_MORA, f'{_group}: {_word} lebih dari {MAX_MORA} mora'
            assert not _group.startswith('kata-') or _word in FAMILIAR_LOANWORDS, (
                f'{_group}: {_word} tidak ada di FAMILIAR_LOANWORDS'
            )
