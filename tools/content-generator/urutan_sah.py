"""Urutan lain yang juga benar untuk soal susun kalimat (L06) N2, dari daftar yang ditinjau satu per satu
(`urutan_sah.json`). `reorders()` di sessions.py hanya menukar frasa di klausa terakhir; daftar ini menambah urutan yang
memindah topik, keterangan waktu, atau frasa berkoma. Diperiksa scripts/check-content.mjs."""
import json
import os

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'urutan_sah.json'), encoding='utf-8') as _f:
    _DATA = json.load(_f)
MULAI_PAW = _DATA['mulai_paw']
_KALIMAT = _DATA['kalimat']


def _susun(tokens, text):
    """Keping `tokens` diurutkan sampai membentuk `text`, atau None."""
    if not text:
        return None if tokens else []
    for i, token in enumerate(tokens):
        if text.startswith(token) and token not in tokens[:i]:
            rest = _susun([*tokens[:i], *tokens[i + 1:]], text[len(token):])
            if rest is not None:
                return [token, *rest]
    return None


def urutan_lain(jp, tokens, number):
    """Urutan keping lain yang sah untuk kalimat `jp` di Paw `number`."""
    out = []
    for text in _KALIMAT.get(jp, ()) if number >= MULAI_PAW else ():
        order = _susun(tokens, text)
        if order is None:
            raise SystemExit(f'urutan_sah.json: {text} tidak tersusun dari keping {tokens}')
        out.append(order)
    return out
