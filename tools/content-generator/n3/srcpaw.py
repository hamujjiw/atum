"""Penyusun Paw sumber N3 (`docs/arsip/Rancangan_N3_atum.md`).

Satu Paw sumber berisi tiga pola. Tiap pola jadi satu jari utuh (kata, kartu pola, soal dengar, baca, tulis, dan
pasangan) yang nanti dipakai `n4.split24` untuk menyusun 24 Paw kota, sama seperti Kobe.
"""
from kata_mirip import MULAI_PAW
from n4.common import N4_KNOWN, N4Paw, match, step, text, understand
from n4.split24 import groups_of

STEP_KEYS = ['one', 'two', 'three']
FIRST = 97
# Kata pertama yang tetap kapital di perintah "Katakan: ...".
PROPER = {'Osaka', 'Tokyo', 'Kobe', 'Umeda', 'Kuromon', 'Tsutenkaku', 'Shinsekai', 'Midosuji', 'Kaiyukan', 'USJ',
          'Kansai', 'Kanto', 'Festival', 'Pasar', 'Stasiun', 'Tenjin', 'Kyoto', 'Kinkakuji', 'Kiyomizudera',
          'Arashiyama', 'Sungai', 'Gion', 'Fushimi', 'Uji', 'Nishiki', 'November', 'I', "I'm", "I'll", "I've", "I'd",
          'Yokohama', 'Minato', 'Chukagai', 'Pecinan', 'Yamashita', 'Shinjuku', 'Shibuya', 'Asakusa', 'Akihabara',
          'Marunouchi', 'Ueno', 'Ginza', 'Edo', 'Taman', 'Gudang', 'Balai', 'Nagoya', 'Aichi',
          'Osu', 'Dragons', 'Inuyama', 'Atsuta', 'Sakae', 'Meieki',
          'Shizuoka', 'Fuji', 'Suruga', 'Izu', 'Hamamatsu', 'Shimizu', 'Miho', 'Atami', 'Numazu', 'Sunpu',
          'Shiraito', 'Oi', 'Oigawa', 'Hamana', 'Tokugawa', 'Gunung', 'Kastil', 'Teluk', 'Danau', 'Air',
          'Semenanjung', 'Pelabuhan', 'Onsen',
          'Sendai', 'Tohoku', 'Miyagi', 'Aoba', 'Aoba-dori', 'Matsushima', 'Zao', 'Date', 'Masamune',
          'Tanabata', 'Hirose', 'Jozenji', 'Zuihoden', 'Zuiganji', 'Shiogama', 'Akiu', 'Okama', 'Osaki',
          'Ichibancho', 'Sakunami', 'Godaido', 'Mt', 'Pegunungan', 'Agustus', 'August'}


def _prompt(sentence):
    first = sentence.split(' ', 1)[0].rstrip(',.:;!?')
    base = first[:-2] if first.endswith("'s") else first
    if first in PROPER or base in PROPER or (len(first) > 1 and first.isupper()):
        return sentence
    return sentence[0].lower() + sentence[1:]


def _quoted(sentence):
    body = sentence.strip()
    assert body and body[0].isupper(), f'prompt tidak diawali huruf kapital: {sentence!r}'
    assert body[-1] in '.!?', f'prompt tidak diakhiri tanda baca: {sentence!r}'
    assert '"' not in body and '“' not in body and '”' not in body, f'prompt memuat tanda kutip ganda: {sentence!r}'
    return f'“{body}”'


class SrcPaw:
    def __init__(self, number, title, words, kanji, first=FIRST):
        clash = [w['key'] for w in words if w['key'] in N4_KNOWN]
        assert not clash, f'paw sumber {number}: kunci kata sudah dipakai: {clash}'
        self.quote_prompts = first < 169
        # Nomor Paw sumber 1–16 dipetakan ke Paw kota (Osaka 85–100, Kyoto 109–124) supaya ejaan kanji mengikuti
        # Paw N3 (`ejaan.display`).
        number += first - 1
        self.p = N4Paw(number, text(*title), words, [], {}, prev=f'paw-{number - 1:02d}')
        self.p.carriers += [self.p.make_carrier(c, k, r) for c, k, r in kanji]
        self.keys = {w['key'] for w in words}
        self.steps = []

    def pat(self, key, title, reason, body, step_title, words, lines, writes=3):
        """`writes`: soal tulis karangan di langkah ini (G19: paling banyak 2 per sesi; langkah yang semua soal tulisnya
        jatuh di sesi terakhir cukup 2)."""
        p = self.p
        assert len(lines) >= 4, key
        missing = [w for w in words if w not in self.keys]
        assert not missing, (key, missing)
        p.patterns[key] = {'title': title, 'reason': text(*reason)}
        L = [p.line(*spec[:3], key) for spec in lines]
        example = p.render(lines[0][0], kana=True)
        n = len(self.steps)
        near = p.number >= MULAI_PAW
        k = f's{n + 1}'
        fmt = _quoted if self.quote_prompts else _prompt
        writes = [p.write(f'{k}-write-{j + 1}', key, [spec[0], *spec[3]] if len(spec) > 3 else spec[0],
                          f'Katakan: {fmt(spec[1])}', f'Say: {fmt(spec[2])}')
                  for j, spec in enumerate(lines[:writes])]
        exercises = [
            understand(f'{k}-listen', 'listen', [L[0]], [L[1]], [L[2]]),
            writes[0],
            understand(f'{k}-read', 'read', [L[1]], [L[2]], [L[3]]),
            *writes[1:],
            *(match(f'{k}-match-{j + 1}', g) for j, g in enumerate(groups_of(words, N4_KNOWN if near else None, near)) if len(g) >= 3),
        ]
        cards = [{'words': list(words)},
                 p.pattern(key, f'{body[0]}: {example}.', f'{body[1]}: {example}.', L[0], L[1])]
        self.steps.append(step(STEP_KEYS[n], step_title[0], step_title[1], cards, exercises))

    def build(self):
        assert len(self.steps) == 3, self.p.id
        used = {w for st in self.steps for c in st['cards'] for w in c.get('words', [])}
        unused = sorted(self.keys - used)
        assert not unused, f'{self.p.id}: kata tidak dikenalkan di kartu: {unused}'
        return self.p.build(self.steps)
