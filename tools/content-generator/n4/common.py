"""Helper bersama khusus generator Kota 3 Okayama (N4, paw-37 s.d. paw-52).

Terisolasi dari `tools/content-generator/n5/` dan `pawkit.py` (hanya memanggil
`pawkit` & `sessions` secara read-only tanpa mengubah state file lama).
Menggunakan namespace kamus N4 terpisah (`N4_KNOWN`) yang mewarisi kata Paw 01–18
secara aman sehingga tidak memicu konflik kunci ketika modul N4 dibangun mandiri
maupun digabungkan ke `build.py` pada tahap integrasi.
"""
import copy
import os
import re
import sys

GENERATOR_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if GENERATOR_DIR not in sys.path:
    sys.path.insert(0, GENERATOR_DIR)

import paw36  # noqa: E402, F401  daftarkan kata Paw 01–36 ke pawkit.KNOWN (read-only)
import pawkit  # noqa: E402
from pawkit import hira, match, step, text, understand, word  # noqa: E402

# Kunci kata dasar Paw 01–18 yang sudah dikenal (salinan baca-saja).
BASE_N5_KNOWN = dict(pawkit.KNOWN)

# Tabel ejaan kanji tambahan dari Paw 01–02 untuk pencocokan IME pada soal tulis.
BASE_SPELLINGS = dict(pawkit.KNOWN_SPELLINGS)

# Registri khusus N4 (dibangun ulang bersih oleh tiap builder agar idempoten).
N4_KNOWN = dict(BASE_N5_KNOWN)
N4_TEMPLATES = {}

_TOKEN = re.compile(r'\{([^}]+)\}|\[|\]|[^{}\[\]]+')


_JS_REGEX_SPECIAL = re.compile(r'([.*+?^${}()|[\]\\])')


def _js_escape(value):
    """Escape karakter khusus regex yang valid di JS `new RegExp(..., 'u')` (tidak meng-escape `-`)."""
    return _JS_REGEX_SPECIAL.sub(r'\\\1', value)


def form(key, jp, id, en, *spellings):
    """Kata bentukan/konjugasi yang dipakai di templat kalimat (tidak jadi entri kamus utama)."""
    return {**word(key, jp, id, en, *spellings), 'form': True}


def n4_word(key, jp, id, en, *spellings, extension=False):
    """Kata baru khusus Kota 3 Okayama (memastikan kana murni pada field `jp`)."""
    return word(key, jp, id, en, *spellings, extension=extension)


def reset_n4_registry():
    """Reset registri N4 ke kondisi dasar Paw 01–18 agar `build_pawXX()` idempoten."""
    N4_KNOWN.clear()
    N4_KNOWN.update(BASE_N5_KNOWN)
    N4_TEMPLATES.clear()


class N4Paw:
    """Penyusun Paw N4 dengan struktur keluaran 100% identik dengan `pawkit.Paw`."""

    def __init__(self, number, title, words, carriers, patterns, prev):
        self.id = f'paw-{number:02d}'
        self.number = number
        self.title = title
        self.words = list(words)
        self.carriers = list(carriers)
        self.patterns = patterns
        self.prev = prev
        self.local_known = dict(N4_KNOWN)
        seen_local = set()
        for entry in self.words:
            key = entry['key']
            assert key not in seen_local, f'{self.id}: kunci kata kembar: {key}'
            assert key not in BASE_N5_KNOWN, f'{self.id}: kunci kata bentrok dengan Paw 01-18: {key}'
            seen_local.add(key)
            self.local_known[key] = entry
            N4_KNOWN[key] = entry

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
        return N4_KNOWN[key]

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
                forms = sorted({hira(f) for f in forms}, key=lambda f: (-len(f), f))
                out += '(?:' + '|'.join(_js_escape(f) for f in forms) + ')'
        return f'^{out}$'

    def line(self, template, id, en, pattern):
        first = re.sub(r'\[[^\]]*\]', '', template)
        rendered = self.render(template)
        N4_TEMPLATES.setdefault(rendered, (self, template))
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

    def make_carrier(self, char, key, reading, example=None):
        """Buat entri kanji pembawa dengan validasi kata ada di kamus N4/N5."""
        w = self._lookup(key)
        jp = w.get('spellings', [char])[0] if w['jp'] != char else char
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


def _seed_n5_pool(sessions_mod, builder):
    """Isi `Pool` awal dari Paw 01..36 (read-only) agar Paw 37..52 mewarisi kata & kalimat N5 untuk drill L06/L09/SRS."""
    import importlib

    pool = sessions_mod.Pool()
    for n in range(1, 37):
        mod = importlib.import_module(f'paw{n:02d}')
        paw = getattr(mod, f'PAW{n:02d}')
        words_by_key = {w['key']: w for w in paw['words']}
        for step in paw['steps']:
            for card in step['cards']:
                for w in card.get('words', []):
                    pool.words[w] = (pawkit.KNOWN.get(w) or words_by_key[w], 2)
                if 'carrier' in card:
                    pool.words['kanji:' + card['carrier']] = (None, 2)
                if 'pattern' in card:
                    pool.patterns.add(card['pattern'])
            extra = sessions_mod.paw01_extra(paw, pool.words) if paw['id'] == 'paw-01' else []
            for line in sessions_mod.lines_of(paw, step) + extra:
                if builder.taught(line, pool, paw) and line['jp'] not in pool.lines:
                    pool.lines[line['jp']] = (line, 2)
    pool.bump()
    return pool


def attach_n4_sessions(paws, assume_clips=True, prior_paws=()):
    """Jalankan `sessions.Builder` pada daftar Paw N4 tanpa mengubah file `sessions.py`.

    Pool diawali secara read-only dari Paw 01..36 (plus `prior_paws` bila ada) sehingga Paw 37..52
    mewarisi kosakata dan kalimat N5 untuk latihan ulang & susun kalimat (G19).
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
        pawkit.KNOWN.update(N4_KNOWN)
        pawkit.TEMPLATES.update(N4_TEMPLATES)
        sessions._TOKENS_CACHE.clear()
        if assume_clips:
            # Kata satu suku kata (seperti え) dan kanji tunggal sengaja tanpa klip audio (sama dengan isSilent di voice.ts).
            def _n4_has_clip(jp):
                if not jp:
                    return False
                cleaned = re.sub(r'[ゃゅょぁぃぅぇぉャュョァィゥェォ。、？！?!\s]', '', jp)
                return len(cleaned) > 1
            sessions.has_clip = _n4_has_clip
            sessions.has_slow_clip = _n4_has_clip
        builder = sessions.Builder(paws)
        pool = _seed_n5_pool(sessions, builder)
        for prior in prior_paws:
            words_by_key = {w['key']: w for w in prior['words']}
            for step in prior['steps']:
                for card in step['cards']:
                    for w in card.get('words', []):
                        pool.words[w] = (pawkit.KNOWN.get(w) or words_by_key[w], 2)
                    if 'carrier' in card:
                        pool.words['kanji:' + card['carrier']] = (None, 2)
                    if 'pattern' in card:
                        pool.patterns.add(card['pattern'])
                for line in sessions.lines_of(prior, step):
                    if builder.taught(line, pool, prior) and line['jp'] not in pool.lines:
                        pool.lines[line['jp']] = (line, 2)
            pool.bump()
        for paw in paws:
            builder.paw(paw, pool)
            pool.age(2)
    finally:
        pawkit.KNOWN.clear()
        pawkit.KNOWN.update(saved_known)
        pawkit.TEMPLATES.clear()
        pawkit.TEMPLATES.update(saved_templates)
        sessions._TOKENS_CACHE.clear()
        sessions.has_clip = saved_has_clip
        sessions.has_slow_clip = saved_has_slow
    return paws


__all__ = [
    'BASE_N5_KNOWN',
    'N4_KNOWN',
    'N4_TEMPLATES',
    'N4Paw',
    'attach_n4_sessions',
    'form',
    'match',
    'n4_word',
    'reset_n4_registry',
    'step',
    'text',
    'understand',
]
