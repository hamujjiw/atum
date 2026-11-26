"""Helper bersama khusus generator Kota 4 Kobe (N4 Penutup · Menengah Awal, paw-53 s.d. paw-68).

Terisolasi sepenuhnya dari `tools/content-generator/n4/common.py` (Okayama) dan `pawkit.py`
sehingga merge paralel antar-batch Kobe (`KOBE_2A`, `KOBE_2B`, `KOBE_2C`) maupun dengan Okayama
100% bebas konflik.

Memuat kamus dasar N5 (Paw 01–18) dan seluruh 16 Paw Kota 3 Okayama (Paw 37–52) ke namespace
baca-saja `BASE_PRIOR_KNOWN`, lalu menyediakan registri bersih `KOBE_KNOWN` & `KOBE_TEMPLATES`
serta kelas `KobePaw` dan fungsi `attach_kobe_sessions` yang 100% kompatibel dengan `pawkit.py`,
`sessions.py`, `scripts/check-paw-course.mjs`, dan `scripts/check-paw-sessions.mjs`.
"""
import copy
import os
import re
import sys

GENERATOR_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if GENERATOR_DIR not in sys.path:
    sys.path.insert(0, GENERATOR_DIR)

import pawkit  # noqa: E402
from pawkit import hira, match, step, text, understand, word  # noqa: E402
from n4.common import BASE_N5_KNOWN, BASE_SPELLINGS, N4_KNOWN  # noqa: E402
from n4.batch3 import build_okayama_all  # noqa: E402
from n4.kanji_kobe import by_paw as kobe_kanji_by_paw  # noqa: E402


def _load_prior_okayama():
    """Bangun kamus Paw 01–18 + Paw 37–52 secara baca-saja tanpa merusak state `N4_KNOWN`."""
    saved = dict(N4_KNOWN)
    try:
        build_okayama_all(with_sessions=False, assume_clips=True)
        return dict(N4_KNOWN)
    finally:
        N4_KNOWN.clear()
        N4_KNOWN.update(saved)


# Seluruh kata yang sudah dikenal sebelum paw-53 (Paw 01–18 N5 + Paw 37–52 Okayama).
BASE_PRIOR_KNOWN = _load_prior_okayama()

# Registri khusus Kota 4 Kobe (dibangun ulang bersih oleh tiap batch agar idempoten).
KOBE_KNOWN = dict(BASE_PRIOR_KNOWN)
KOBE_TEMPLATES = {}

_TOKEN = re.compile(r'\{([^}]+)\}|\[|\]|[^{}\[\]]+')
_JS_REGEX_SPECIAL = re.compile(r'([.*+?^${}()|[\]\\])')


def _js_escape(value):
    """Escape karakter khusus regex yang valid di JS `new RegExp(..., 'u')` (tidak meng-escape `-`)."""
    return _JS_REGEX_SPECIAL.sub(r'\\\1', value)


def form(key, jp, id, en, *spellings):
    """Kata bentukan/konjugasi yang dipakai di templat kalimat (tidak jadi entri kamus utama)."""
    return {**word(key, jp, id, en, *spellings), 'form': True}


def kobe_word(key, jp, id, en, *spellings, extension=False):
    """Kata baru khusus Kota 4 Kobe (memastikan kana murni pada field `jp`)."""
    return word(key, jp, id, en, *spellings, extension=extension)


def reset_kobe_registry():
    """Reset registri Kobe ke kondisi dasar (Paw 01–18 + Okayama Paw 37–52) agar idempoten."""
    KOBE_KNOWN.clear()
    KOBE_KNOWN.update(BASE_PRIOR_KNOWN)
    KOBE_TEMPLATES.clear()


class KobePaw:
    """Penyusun Paw Kota 4 Kobe dengan skema keluaran 100% identik dengan `pawkit.Paw` & `N4Paw`."""

    def __init__(self, number, title, words, carriers, patterns, prev):
        self.id = f'paw-{number:02d}'
        self.number = number
        self.title = title
        self.words = list(words)
        self.carriers = list(carriers)
        self.patterns = patterns
        self.prev = prev
        self.local_known = dict(KOBE_KNOWN)
        seen_local = set()
        for entry in self.words:
            key = entry['key']
            assert key not in seen_local, f'{self.id}: kunci kata kembar: {key}'
            assert key not in BASE_PRIOR_KNOWN, f'{self.id}: kunci kata bentrok dengan Paw sebelumnya: {key}'
            seen_local.add(key)
            self.local_known[key] = entry
            KOBE_KNOWN[key] = entry

    def _parts(self, template):
        for m in _TOKEN.finditer(template):
            token = m.group(0)
            if m.group(1):
                yield 'slot', m.group(1).split('|')
            elif token in '[]':
                yield token, None
            else:
                yield 'text', token

    def _keys(self, template):
        return [key for kind, keys in self._parts(template) if kind == 'slot' for key in keys]

    def _lookup(self, key):
        if key in self.local_known:
            return self.local_known[key]
        return KOBE_KNOWN[key]

    def render(self, template):
        out, depth = '', 0
        for kind, value in self._parts(template):
            if kind == '[':
                depth += 1
            elif kind == ']':
                depth -= 1
            elif depth == 0:
                out += self._lookup(value[0])['jp'] if kind == 'slot' else value
        return out

    def regex(self, template):
        out = ''
        for kind, value in self._parts(template):
            if kind == '[':
                out += '(?:'
            elif kind == ']':
                out += ')?'
            elif kind == 'text':
                out += _js_escape(hira(value).replace('、', ''))
            else:
                forms = []
                for key in value:
                    entry = self._lookup(key)
                    forms += [entry['jp'], *entry.get('spellings', []), *BASE_SPELLINGS.get(key, [])]
                forms = sorted({hira(f) for f in forms}, key=len, reverse=True)
                out += '(?:' + '|'.join(_js_escape(f) for f in forms) + ')'
        return f'^{out}$'

    def line(self, template, id, en, pattern):
        first = re.sub(r'\[[^\]]*\]', '', template)
        rendered = self.render(template)
        KOBE_TEMPLATES.setdefault(rendered, (self, template))
        return {
            'pattern': pattern,
            'words': list(dict.fromkeys(self._keys(first))),
            'jp': rendered,
            'meaning': text(id, en),
        }

    def pattern(self, key, id, en, *examples):
        return {
            'pattern': key,
            'title': self.patterns[key]['title'],
            'body': text(id, en),
            'examples': list(examples),
        }

    def write(self, key, target, accept, id, en, cue=None, context=None):
        accept = [accept] if isinstance(accept, str) else list(accept)
        entry = {
            'key': key,
            'kind': 'write',
            'target': target,
            'prompt': text(id, en),
            'accept': [self.regex(a) for a in accept],
            'example': self.render(accept[0]),
            'words': list(dict.fromkeys(k for a in accept for k in self._keys(a))),
        }
        if cue:
            entry['cue'] = text(*cue)
        if context:
            entry['context'] = context
        return entry

    def make_carrier(self, char, key, reading, example=None, jp_override=None):
        """Buat entri kanji pembawa dengan validasi bahwa char sesuai katalog `kanji_kobe.py`."""
        w = self._lookup(key)
        expected = {e['char']: e for e in kobe_kanji_by_paw(self.number)}
        assert char in expected, f'{self.id}: kanji {char} bukan slot resmi kanji_kobe.py'
        jp = jp_override or expected[char]['carrier']['jp']
        entry = {'char': char, 'word': key, 'jp': jp, 'reading': reading}
        if example:
            ex = self._lookup(example)
            spelled = next(s for s in ex.get('spellings', []) if char in s)
            entry['example'] = {'jp': spelled, 'kana': ex['jp'], 'meaning': ex['meaning']}
        return entry

    def carrier_q(self, key, target, choices):
        chars = [c['char'] for c in self.carriers if c['word'] == target]
        assert chars, f'{self.id}: tidak ada pembawa untuk kata {target}'
        return {'key': key, 'kind': 'carrier', 'target': target, 'chars': chars, 'choices': list(choices)}

    def build(self, steps):
        return {
            'id': self.id,
            'prev': self.prev,
            'title': self.title,
            'words': copy.deepcopy(self.words),
            'carriers': copy.deepcopy(self.carriers),
            'patterns': {k: {'title': v['title'], 'reason': v['reason']} for k, v in self.patterns.items()},
            'steps': steps,
        }


def attach_kobe_sessions(paws, assume_clips=True):
    """Jalankan `sessions.add_sessions` pada daftar Paw Kobe tanpa mengubah file `sessions.py`.

    Saat `assume_clips=True`, seluruh teks Jepang Kobe dianggap memiliki klip audio
    (klip suara akan direkam pada tahap voice build setelah integrasi penuh).
    """
    import warnings
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', ResourceWarning)
        import sessions

    saved_known = dict(pawkit.KNOWN)
    saved_templates = dict(pawkit.TEMPLATES)
    saved_has_clip = sessions.has_clip
    saved_has_slow = sessions.has_slow_clip
    try:
        pawkit.KNOWN.update(KOBE_KNOWN)
        pawkit.TEMPLATES.update(KOBE_TEMPLATES)
        if assume_clips:
            sessions.has_clip = lambda jp: bool(jp)
            sessions.has_slow_clip = lambda jp: bool(jp)
        sessions.add_sessions(paws)
    finally:
        pawkit.KNOWN.clear()
        pawkit.KNOWN.update(saved_known)
        pawkit.TEMPLATES.clear()
        pawkit.TEMPLATES.update(saved_templates)
        sessions.has_clip = saved_has_clip
        sessions.has_slow_clip = saved_has_slow
    return paws


__all__ = [
    'BASE_N5_KNOWN',
    'BASE_PRIOR_KNOWN',
    'KOBE_KNOWN',
    'KOBE_TEMPLATES',
    'KobePaw',
    'attach_kobe_sessions',
    'form',
    'kobe_word',
    'match',
    'reset_kobe_registry',
    'step',
    'text',
    'understand',
]
