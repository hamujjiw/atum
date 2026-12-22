"""Pedoman G45: ejaan kata di kalimat Paw.

Mulai Paw 3 slot kata ditulis dengan ejaan kanji pertamanya kalau semua kanjinya termasuk kanji kurikulum (kartu
N5 dan N4), kecuali kata di `kana_tetap.json`. Paw 3 sampai 18 memakai angka kanji; mulai Paw 19 jam, tanggal,
harga, dan jumlah memakai angka Arab, kecuali kata yang angkanya bagian dari kata (pola `angkaKanji`).
"""
import json
import os
import re

FIRST_KANJI_PAW = 3
ARABIC_FROM_PAW = 19
KANJI_RE = re.compile(r'[㐀-䶿一-鿿々]')
DIGIT_RE = re.compile(r'[0-9]')

with open(os.path.join(os.path.dirname(__file__), 'kana_tetap.json'), encoding='utf-8') as _file:
    _DATA = json.load(_file)
KANA_TETAP = frozenset(_DATA['kata'])
ANGKA_KANJI = [re.compile(pattern) for pattern in _DATA['angkaKanji']]
_LEVEL = None
# Ejaan berkanji yang dipakai di kalimat: ejaan -> {kana: kata}, untuk entri glosarium di build.py.
USED = {}
# Kalimat tampil -> kalimat yang sama dengan semua slot dalam kana, untuk penanda pola yang mencocokkan kana.
KANA_OF = {}
# Ejaan kartu kanji per kata (はは -> 母): kata yang kanjinya diajarkan lewat kartu tanpa ejaan di daftar katanya.
CARRIER_SPELLINGS = {}
# Kanji yang bacaan bawaannya di glosarium bukan bacaan kata di kalimat ini: 何 なに (なんです), 時 じ (とき).
# Kata dengan bacaan lain didaftarkan bersama huruf sesudahnya (何で, 時、) supaya kanaOf membacanya benar.
DEFAULT_READING = _DATA['bacaanGanda']


def register_carriers(carriers):
    for carrier in carriers:
        if carrier.get('jp') and carrier.get('word'):
            spellings = CARRIER_SPELLINGS.setdefault(carrier['word'], [])
            if (carrier['jp'], carrier.get('reading')) not in spellings:
                spellings.append((carrier['jp'], carrier.get('reading')))


def carrier_spellings(key, kana):
    """Ejaan kartu kanji untuk kata `key` yang menutup seluruh bacaannya `kana`."""
    return [sp for sp, reading in CARRIER_SPELLINGS.get(key, []) if _covers(sp, reading, kana)]


def _covers(spelling, reading, kana):
    """Ejaan kartu kanji menutup seluruh kata: okurigananya sama (母 はは, 甘い あまい), bukan kanji saja (甘 untuk あまい)."""
    tail = re.search(r'[ぁ-ゟ]*$', spelling).group(0)
    if tail:
        return kana.endswith(tail) and len(kana) > len(tail)
    return reading == kana


_CONTEXT_MEANINGS = {
    '何でも': {'id': 'apa saja', 'en': 'anything'},
    '何ですか': {'id': 'apa (pertanyaan)', 'en': 'what is it?'},
    '何に': {'id': 'untuk apa, ke apa', 'en': 'to or for what'},
    '何だっけ': {'id': 'apa ya (lupa)', 'en': 'what was it again?'},
    '時です': {'id': 'adalah jam (pukul)', 'en': "is o'clock"},
    '時に': {'id': 'pada jam (pukul)', 'en': "at (o'clock)"},
    '時から': {'id': 'dari jam (pukul)', 'en': "from (o'clock)"},
    '時までです': {'id': 'sampai jam (pukul)', 'en': "until (o'clock)"},
    '時ごろ': {'id': 'sekitar jam (pukul)', 'en': "around (o'clock)"},
}

_RUN_MEANINGS = {
    '一月': {'id': 'Januari', 'en': 'January'},
    '二月': {'id': 'Februari', 'en': 'February'},
    '三月': {'id': 'Maret', 'en': 'March'},
    '四月': {'id': 'April', 'en': 'April'},
    '五月': {'id': 'Mei', 'en': 'May'},
    '六月': {'id': 'Juni', 'en': 'June'},
    '七月': {'id': 'Juli', 'en': 'July'},
    '八月': {'id': 'Agustus', 'en': 'August'},
    '九月': {'id': 'September', 'en': 'September'},
    '十月': {'id': 'Oktober', 'en': 'October'},
    '10月': {'id': 'Oktober', 'en': 'October'},
    '五百円': {'id': 'lima ratus yen', 'en': 'five hundred yen'},
    '三時半': {'id': 'jam setengah empat (3:30)', 'en': 'half past three'},
    '六時半': {'id': 'jam setengah tujuh (6:30)', 'en': 'half past six'},
    '十時五分': {'id': 'jam sepuluh lewat lima', 'en': 'five past ten'},
    '毎朝六時': {'id': 'setiap pagi jam enam', 'en': 'every morning at six'},
    '午前十時': {'id': 'jam sepuluh pagi', 'en': 'ten in the morning'},
    '午後五時': {'id': 'jam lima sore', 'en': 'five in the afternoon'},
    '午後八時': {'id': 'jam delapan malam', 'en': 'eight in the evening'},
}


def register_context(shown, kana, entry, following):
    """Kata berejaan kanji yang bacaannya bukan bacaan bawaan glosarium: daftarkan bersama huruf sesudahnya."""
    # Kanji berbacaan ganda selalu didaftarkan bersama huruf sesudahnya, apa pun bacaannya, karena glosarium tidak
    # punya entri tunggalnya (lihat build.py).
    if not following or shown not in DEFAULT_READING:
        return
    # Sampai tanda baca, supaya kata glosarium sesudahnya (です) tidak memisahkan 何 dari bacaannya.
    tail = re.match(r'[ぁ-ゟ゠-ヿー]*', following).group(0) or following[0]
    if KANJI_RE.match(tail):
        return
    compound, reading = shown + tail, kana + tail
    custom = _CONTEXT_MEANINGS.get(compound)
    stored = {'jp': reading, 'meaning': custom} if custom else entry
    USED.setdefault(compound, {}).setdefault(reading, stored)


def kana_of(jp):
    return KANA_OF.get(jp, jp)


def extend_level(chars):
    """Kanji N3 ikut tampil hanya selama kota N3 dibangun; Paw 1–84 tetap memakai level N5/N4."""
    global _EXTRA
    _EXTRA = frozenset(chars)


def level_kanji():
    if _EXTRA:
        return _base_level() | _EXTRA
    return _base_level()


def _base_level():
    global _LEVEL
    if _LEVEL is None:
        from n4.kanji_kobe import KANJI as kobe
        from n4.kanji_okayama import KANJI as okayama
        from n5.kanji import KANJI as n5
        _LEVEL = frozenset(entry['char'] for entry in [*n5, *okayama, *kobe])
    return _LEVEL


_EXTRA = frozenset()


def _fits(spelling):
    return set(KANJI_RE.findall(spelling)) <= level_kanji()


def display(entry, number, extra=()):
    """Ejaan tampilan satu kata di Paw `number`; kana `jp` kalau kata tetap kana atau tidak ada ejaan yang cocok."""
    jp = entry['jp']
    if number < FIRST_KANJI_PAW or jp in KANA_TETAP:
        return jp
    carrier = carrier_spellings(entry.get('key'), jp)
    options = [s for s in dict.fromkeys([*entry.get('spellings', []), *extra, *carrier]) if _fits(s)]
    kanji = [s for s in options if KANJI_RE.search(s) and not DIGIT_RE.search(s)]
    digits = [s for s in options if DIGIT_RE.search(s)]
    if number >= ARABIC_FROM_PAW and digits and not (kanji and any(p.search(kanji[0]) for p in ANGKA_KANJI)):
        chosen = digits[0]
    else:
        chosen = kanji[0] if kanji else jp
    if chosen != jp:
        USED.setdefault(chosen, {}).setdefault(jp, entry)
        KANA_OF.setdefault(chosen, jp)
    return chosen


# Rangkaian yang tetap dibaca per kata: 毎日 dan 二輪車 dua kata terpisah, walau 二 di tengahnya angka.
_RUN_SPLIT = {'毎日二輪車'}


def register_run(run):
    """Slot berurutan tanpa teks di antaranya (三 + 月) dibaca sebagai satu kata: 三月 さんがつ, bukan 月 つき."""
    shown = ''.join(display for display, _, _ in run)
    kana = ''.join(reading for _, reading, _ in run)
    # Hanya rangkaian tanpa kana (三月, 二十日): bacaannya bisa berubah saat digabung. Rangkaian berkana (青いシャツ)
    # sudah terbaca benar per kata dan tidak perlu entri glosarium (atau klip) sendiri.
    ambiguous = any(display in DEFAULT_READING for display, _, _ in run)
    if len(run) < 2 or shown == kana or shown in _RUN_SPLIT or re.search(r'[ぁ-ゟ゠-ヿ]', shown) or not (
            ambiguous or re.search(r'[0-9一二三四五六七八九十百千万何]', shown)):
        return
    meaning = _RUN_MEANINGS.get(shown) or {
        'id': ' '.join(e['meaning']['id'] for _, _, e in run),
        'en': ' '.join(e['meaning']['en'] for _, _, e in run),
    }
    USED.setdefault(shown, {}).setdefault(kana, {'jp': kana, 'meaning': meaning})
    KANA_OF.setdefault(shown, kana)
