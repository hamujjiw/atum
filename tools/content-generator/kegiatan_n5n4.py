"""Kegiatan tambahan tahap Paw untuk 4 kota N5 dan N4 (Fukuoka, Hiroshima, Okayama, Kobe) pada Fase E2b.

Obrolan, cerita, dan surat lama tetap utuh pada unit/tahap lamanya. Tambahan di sini mengisi tahap peta Paw yang
belum terisi sehingga keempat kota mencapai 12 obrolan dan 12 cerita per kota, Okayama & Kobe mencapai 12 surat,
Hiroshima mencapai 10 surat (Tahap 3..12), dan Fukuoka tetap 0 surat (selaras docs/arsip/PRD_Tegami_atum.md:54-55).
"""
from contextlib import contextmanager
import json
import os

import core
from kota1 import ekstra_fukuoka
from kota2 import ekstra_okayama
from kota2h import ekstra_hiroshima
from kota4 import ekstra_kobe
from n3.kegiatan_osaka import Kamus, chat, paw_num, story

NAMES = [
    ('ふくおか', 'ふくおか', 'Fukuoka'),
    ('ひろしま', 'ひろしま', 'Hiroshima'),
    ('おかやま', 'おかやま', 'Okayama'),
    ('くらしき', 'くらしき', 'Kurashiki'),
    ('こうべ', 'こうべ', 'Kobe'),
]

CHAT_PAWS = [
    'paw-03', 'paw-07', 'paw-13', 'paw-19',
    'paw-31', 'paw-37', 'paw-43',
    'paw-49', 'paw-55', 'paw-61', 'paw-67',
    'paw-73', 'paw-79', 'paw-85', 'paw-91',
]
STORY_PAWS = [
    'paw-04', 'paw-08', 'paw-14', 'paw-20',
    'paw-32', 'paw-38', 'paw-44',
    'paw-50', 'paw-56', 'paw-62', 'paw-68',
    'paw-74', 'paw-80', 'paw-86', 'paw-92',
]

LETTER_STAGE_N5 = {2004: 4, 2007: 7, 2010: 10}
LETTER_LIMIT_N5 = {2004: 'paw-32', 2007: 'paw-38', 2010: 'paw-44'}
LETTER_STAGE_N4 = {3001: 1, 3004: 4, 3007: 7, 3010: 10, 4001: 1, 4004: 4, 4007: 7, 4010: 10}
LETTER_LIMIT_N4 = {
    3001: 'paw-50', 3004: 'paw-56', 3007: 'paw-62', 3010: 'paw-68',
    4001: 'paw-74', 4004: 'paw-80', 4007: 'paw-86', 4010: 'paw-92',
}
EXTRA_LETTERS_N5 = [*ekstra_hiroshima.EXTRA_LETTERS]
EXTRA_LETTERS_N4 = [*ekstra_okayama.EXTRA_LETTERS, *ekstra_kobe.EXTRA_LETTERS]


class PawKamus(Kamus):
    """Kamus Paw untuk N5/N4: seluruh kanji (mulai Paw 1) wajib sudah diajarkan sampai Paw pemicunya."""

    def __init__(self, paws):
        super().__init__(paws)
        self.kanji = {}
        for paw in paws:
            n = paw_num(paw['id'])
            for carrier in paw.get('carriers', []):
                self.kanji.setdefault(carrier['char'], n)
        self.base_kanji = set()

    @contextmanager
    def active(self):
        added = []

        def put(jp, entry):
            if jp not in core.DICT:
                core.DICT[jp] = entry
                added.append(jp)

        for kana, (form, _) in list(core.KANJI_FORMS.items()):
            if kana in core.DICT:
                put(form, dict(core.DICT[kana]))
        for surface, (kana, item, meaning) in self.surfaces.items():
            put(surface, {'kana': kana, 'romaji': core.romaji_of(kana), 'meaning': meaning, 'en': '', 'item': item,
                          'pos': 'n', 'form': 'base', 'gloss': False})
        for jp, kana, romaji in NAMES:
            put(jp, {'kana': kana, 'romaji': romaji.lower(), 'meaning': romaji, 'en': romaji, 'item': None,
                     'pos': 'name', 'form': 'base', 'gloss': False})
        try:
            yield self
        finally:
            for jp in added:
                del core.DICT[jp]


def _load_early_paws(root):
    out = []
    for name in ('paw-01.json', 'paw-02.json'):
        path = os.path.join(root, name)
        if os.path.exists(path):
            with open(path, encoding='utf-8') as f:
                out.append(json.load(f))
    return out


def build_activities(paws, root):
    """Obrolan dan cerita tambahan tahap Paw untuk Fukuoka, Hiroshima (kamus N5), serta Okayama, Kobe (kamus N4)."""
    all_paws = [*_load_early_paws(root), *paws]
    n5_kamus = PawKamus([p for p in all_paws if paw_num(p['id']) <= 48])
    n4_kamus = PawKamus([p for p in all_paws if paw_num(p['id']) <= 96])
    chats, stories = [], []
    with n5_kamus.active():
        chats += [chat(n5_kamus, *spec) for spec in (*ekstra_fukuoka.EXTRA_CHATS, *ekstra_hiroshima.EXTRA_CHATS)]
        stories += [story(n5_kamus, spec) for spec in (*ekstra_fukuoka.EXTRA_STORIES, *ekstra_hiroshima.EXTRA_STORIES)]
    with n4_kamus.active():
        chats += [chat(n4_kamus, *spec) for spec in (*ekstra_okayama.EXTRA_CHATS, *ekstra_kobe.EXTRA_CHATS)]
        stories += [story(n4_kamus, spec) for spec in (*ekstra_okayama.EXTRA_STORIES, *ekstra_kobe.EXTRA_STORIES)]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan tambahan N5/N4 harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita tambahan N5/N4 harus di {STORY_PAWS}')
    return n5_kamus, n4_kamus, chats, stories
