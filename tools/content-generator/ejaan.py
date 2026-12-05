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


def kana_of(jp):
    return KANA_OF.get(jp, jp)


def level_kanji():
    global _LEVEL
    if _LEVEL is None:
        from n4.kanji_kobe import KANJI as kobe
        from n4.kanji_okayama import KANJI as okayama
        from n5.kanji import KANJI as n5
        _LEVEL = frozenset(entry['char'] for entry in [*n5, *okayama, *kobe])
    return _LEVEL


def _fits(spelling):
    return set(KANJI_RE.findall(spelling)) <= level_kanji()


def display(entry, number, extra=()):
    """Ejaan tampilan satu kata di Paw `number`; kana `jp` kalau kata tetap kana atau tidak ada ejaan yang cocok."""
    jp = entry['jp']
    if number < FIRST_KANJI_PAW or jp in KANA_TETAP:
        return jp
    options = [s for s in dict.fromkeys([*entry.get('spellings', []), *extra]) if _fits(s)]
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


def register_run(run):
    """Slot berurutan tanpa teks di antaranya (三 + 月) dibaca sebagai satu kata: 三月 さんがつ, bukan 月 つき."""
    shown = ''.join(display for display, _, _ in run)
    kana = ''.join(reading for _, reading, _ in run)
    if len(run) < 2 or shown == kana:
        return
    meaning = {'id': ' '.join(e['meaning']['id'] for _, _, e in run), 'en': ' '.join(e['meaning']['en'] for _, _, e in run)}
    USED.setdefault(shown, {}).setdefault(kana, {'jp': kana, 'meaning': meaning})
    KANA_OF.setdefault(shown, kana)
