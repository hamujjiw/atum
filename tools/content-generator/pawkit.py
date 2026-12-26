"""Penyusun paw Fukuoka 03 ke atas: kata, kalimat, dan pola jawaban yang dinilai dari pola, bukan string.

Templat kalimat memakai kunci kata dalam kurung kurawal: `{this}は{book|pen}です`. `[...]` menandai bagian
yang boleh dilewati di jawaban. Kalimat contoh memakai pilihan pertama dan melewati bagian opsional.
"""
import re

from ejaan import KANA_OF, carrier_spellings, display, register_carriers, register_context, register_run
from paw01 import PAW01
from paw02 import PAW02


def text(id, en):
    return {'id': id, 'en': en}


def word(key, jp, id, en, *spellings, extension=False, new_sense=False):
    entry = {'key': key, 'jp': jp, 'meaning': text(id, en)}
    if spellings:
        entry['spellings'] = list(spellings)
    if extension:
        entry['extension'] = True
    if new_sense:
        entry['newSense'] = True
    return entry


IMPLIED_TOPICS = ('{self}は', '{you}は', '{that}は', 'それは')


def hira(value):
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in value)


KNOWN = {w['key']: w for w in [*PAW01['words'], *PAW02['words']]}
# Nama diri (リナさん): bukan kata yang dikenalkan, tetapi dihitung sebagai kata isi dan pokok kalimat.
NAMES = {w['key']: w for w in PAW02.get('names', [])}
# Ejaan kanji yang sudah sah di Paw 01–02 (jawaban IME).
KNOWN_SPELLINGS = {
    'self': ['私', '僕', 'ぼく'],
    'student': ['学生', '大学生'],
    'teacher': ['先生'],
    'friend': ['友達', '友だち'],
    'person': ['人'],
    'name': ['名前'],
    'country': ['国'],
    'child': ['子供', '子ども'],
}
# Templat tiap kalimat contoh, dipakai sessions.py untuk soal tulis tambahan.
TEMPLATES = {}
_TOKEN = re.compile(r'\{([^}]+)\}|\[|\]|[^{}\[\]]+')


class Paw:
    def __init__(self, number, title, words, carriers, patterns, prev):
        self.id = f'paw-{number:02d}'
        self.number = number
        self.title = title
        self.words = words
        self.carriers = carriers
        self.patterns = patterns
        self.prev = prev
        for entry in words:
            assert entry['key'] not in KNOWN, f'kunci kata kembar: {entry["key"]}'
            KNOWN[entry['key']] = entry

    def _parts(self, template):
        for match in _TOKEN.finditer(template):
            token = match.group(0)
            if match.group(1):
                yield 'slot', match.group(1).split('|')
            elif token in '[]':
                yield token, None
            else:
                yield 'text', token

    def _keys(self, template):
        return [key for kind, keys in self._parts(template) if kind == 'slot' for key in keys]

    def render(self, template, kana=False):
        out, depth, run = '', 0, []
        # Kartu kanji Paw ini bisa ditambahkan sesudah Paw dibuat (CARRIERS += [...]).
        register_carriers(self.carriers)
        for kind, value in self._parts(template):
            if kind == '[':
                depth += 1
            elif kind == ']':
                depth -= 1
            elif depth == 0 and kind == 'slot':
                entry = KNOWN[value[0]]
                shown = entry['jp'] if kana else display(entry, self.number, KNOWN_SPELLINGS.get(value[0], []))
                run.append((shown, entry['jp'], entry))
                out += shown
            elif depth == 0:
                if run:
                    register_context(run[-1][0], run[-1][1], run[-1][2], value)
                register_run(run)
                run = []
                out += value
        register_run(run)
        return out

    def regex(self, template):
        register_carriers(self.carriers)
        out = ''
        for kind, value in self._parts(template):
            if kind == '[':
                out += '(?:'
            elif kind == ']':
                out += ')?'
            elif kind == 'text':
                # Tanda baca dan spasi dibuang penilai (normalizePawAnswer, gradeCoursePawWrite) sebelum pola dicocokkan.
                out += re.escape(re.sub(r'[、,。.!！？?\s]', '', hira(value)))
            else:
                forms = []
                for key in value:
                    entry = KNOWN[key]
                    forms += [entry['jp'], *entry.get('spellings', []), *KNOWN_SPELLINGS.get(key, []),
                              *carrier_spellings(key, entry['jp'])]
                forms = sorted({hira(f) for f in forms}, key=lambda f: (-len(f), f))
                out += '(?:' + '|'.join(re.escape(f) for f in forms) + ')'
        return f'^{out}$'

    def line(self, template, id, en, pattern):
        first = re.sub(r'\[[^\]]*\]', '', template)
        TEMPLATES.setdefault(self.render(template), (self, template))
        KANA_OF.setdefault(self.render(template), self.render(template, kana=True))
        return {'pattern': pattern, 'words': list(dict.fromkeys(self._keys(first))),
                'jp': self.render(template), 'meaning': text(id, en)}

    def pattern(self, key, id, en, *examples):
        return {'pattern': key, 'title': self.patterns[key]['title'], 'body': text(id, en),
                'examples': list(examples)}

    def example(self, template):
        """Contoh jawaban menyebut pokok yang ditanya soalnya (コーヒーは熱いです untuk "Kopinya panas"), walau jawaban
        tanpa pokok tetap diterima. Pokok yang lazim dihilangkan (わたしは, あなたは, それは) tidak ditulis."""
        topic = re.match(r'\[([^\]]*は)\]', template)
        if topic and topic[1] not in IMPLIED_TOPICS:
            template = topic[1] + template[topic.end():]
        return self.render(template)

    def write(self, key, target, accept, id, en, cue=None, context=None, bonus=()):
        accept = [accept] if isinstance(accept, str) else accept
        entry = {'key': key, 'kind': 'write', 'target': target, 'prompt': text(id, en),
                 'accept': [self.regex(a) for a in accept], 'example': self.example(accept[0]),
                 'words': list(dict.fromkeys(k for a in accept for k in self._keys(a) if k not in bonus))}
        if cue:
            entry['cue'] = text(*cue)
        if context:
            entry['context'] = context
        return entry

    def carrier(self, key, target, choices):
        chars = [c['char'] for c in self.carriers if c['word'] == target]
        return {'key': key, 'kind': 'carrier', 'target': target, 'chars': chars, 'choices': choices}

    def build(self, steps):
        return {
            'id': self.id,
            'prev': self.prev,
            'title': self.title,
            'words': self.words,
            'carriers': self.carriers,
            'patterns': {k: {'title': v['title'], 'reason': v['reason']} for k, v in self.patterns.items()},
            'steps': steps,
        }


def carrier(char, key, reading, example=None):
    """Kanji dengan kata pembawanya; `example` (kunci kata) dipakai sebagai contoh kalau kata pembawa = kanjinya."""
    entry = {'char': char, 'word': key, 'jp': KNOWN[key].get('spellings', [char])[0] if KNOWN[key]['jp'] != char else char,
             'reading': reading}
    if example:
        ex = KNOWN[example]
        spelled = next(s for s in ex.get('spellings', []) if char in s)
        entry['example'] = {'jp': spelled, 'kana': ex['jp'], 'meaning': ex['meaning']}
    return entry


def understand(key, kind, lines, *distractors):
    return {'key': key, 'kind': kind, 'lines': lines, 'choices': [lines, *distractors]}


def first_utterance(key, lines, *distractors):
    return {'key': key, 'kind': 'listen', 'lines': lines, 'focus': 'first',
            'choices': [[line] for line in [lines[0], *distractors]]}


def match(key, words):
    return {'key': key, 'kind': 'match', 'words': list(words)}


def step(key, id, en, cards, exercises):
    return {'key': key, 'title': text(id, en), 'cards': cards, 'exercises': exercises}
