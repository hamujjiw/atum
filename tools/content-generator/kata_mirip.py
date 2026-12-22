"""Kata yang artinya hampir sama tidak boleh jadi pengecoh satu sama lain (Pedoman G44).

Mulai Paw `MULAI_PAW` kedua aturan ini berlaku; sebelumnya hanya `kelompok_paw_aktif`.

Dua kata dianggap mirip kalau berbagi satu arti di kamus ("gandum, jelai" dan "gandum") atau sekelompok di
`kata_mirip.json`. Aturan yang sama dibaca scripts/check-g44.mjs.
"""
import functools
import json
import os
import re

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kata_mirip.json'), encoding='utf-8') as _f:
    _DATA = json.load(_f)
MULAI_PAW = _DATA['mulai_paw']


def _per_kata(groups):
    out = {}
    for n, group in enumerate(groups):
        for name in group:
            out.setdefault(name, set()).add(n)
    return out


_KELOMPOK = _per_kata(_DATA['kelompok'])
_AKTIF = _per_kata(_DATA['kelompok_paw_aktif'])


@functools.lru_cache(maxsize=None)
def arti(text):
    """Arti-arti di satu teks kamus: "bulu unggas, sayap" jadi {bulu unggas, sayap}; catatan dalam kurung dibuang."""
    parts = re.split(r'[;,/]', re.sub(r'\([^)]*\)', '', text).lower())
    return frozenset(p for p in (re.sub(r'^(?:to|the|a|an) ', '', part.strip()) for part in parts) if p)


def _kelompok(word, source=_KELOMPOK):
    return set().union(*(source.get(name, ()) for name in (word['jp'], *word.get('spellings', []))))


def mirip(a, b, number=MULAI_PAW):
    if number < MULAI_PAW:
        return bool(_kelompok(a, _AKTIF) & _kelompok(b, _AKTIF))
    return bool(arti(a['meaning']['id']) & arti(b['meaning']['id'])
                or arti(a['meaning']['en']) & arti(b['meaning']['en'])
                or _kelompok(a) & _kelompok(b))
