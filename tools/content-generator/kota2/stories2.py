# Cerita bergambar Okayama (8 cerita, unit kedua tiap tahap). Naskahnya ditulis dan disetujui di
# tegami/cerita_okayama.py; di sini hanya dipasang lewat story(), panel(), line(), dan ask() dari core.py.
# Arti tiap baris diambil dari terjemahan kalimat pelajarannya (line() mencarinya lewat teks Jepang), bukan dari
# naskah, supaya gayanya sama dengan cerita lain dan kamus Inggris.
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tegami'))

from core import S, ask, line, panel, story  # noqa: E402
import cerita_okayama  # noqa: E402


def _line(who, jp, meaning=None, english=None):
    return line(who, S(jp, meaning, english)) if meaning is not None else line(who, jp)


for s in cerita_okayama.STORIES:
    story(s['unit'], s['title'], s['title_en'], [
        panel(p['scene'], p['caption'], p['caption_en'], p['cats'],
              [_line(*ln) for ln in p['lines']], outfits=p['outfits'] or None)
        for p in s['panels']
    ], [
        ask(q['prompt'], q['prompt_en'], q['answer'][0], q['answer'][1], q['wrong'])
        for q in s['questions']
    ])
