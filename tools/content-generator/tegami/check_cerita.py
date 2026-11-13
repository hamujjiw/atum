"""Pemeriksa naskah cerita Okayama (dipakai saat menulis naskah, sebelum stories2.py ada).

Setiap baris Jepang harus persis kalimat yang sudah ada di pelajaran sampai unit cerita itu, supaya said() menemukannya
dan rekamannya ada, dan butirnya sudah diajarkan. Bentuk cerita juga diperiksa (4 sampai 6 panel, 2 sampai 3 soal, latar,
kucing, suasana hati, pakaian, pembicara tampil di panelnya, pilihan soal tidak kembar, nama kucing tidak muncul di
kalimat Jepang). Terakhir naskah dicoba lewat story() di core.py, jadi generator di langkah T9 tidak akan menolaknya.
Jalankan: python3 tools/content-generator/tegami/check_cerita.py
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)

import build  # noqa: E402
import core  # noqa: E402

build.run_specs()
import cerita_okayama  # noqa: E402

UNITS = [f'k2-u{n}' for n in range(2, 17, 2)]
NAMES = ['アトム', 'ミコ', 'エース', 'モチ', 'クロ', 'キム']


def find(jp, limit):
    """Kalimat pelajaran dengan teks `jp` yang muncul paling lambat di unit `limit`."""
    at = core.unit_index(limit)
    for sent in core.ALL_SENTS:
        if sent.jp == jp and 0 <= core.unit_index(sent.unit) <= at:
            return sent
    return None


def check(st):
    uid, bad, n_lines = st['unit'], [], 0
    known = {i for u in core.UNITS[:core.unit_index(uid) + 1] for i in core.UNIT_ITEMS.get(u, [])}
    if not 4 <= len(st['panels']) <= 6:
        bad.append(f'{len(st["panels"])} panel')
    if not 2 <= len(st['questions']) <= 3:
        bad.append(f'{len(st["questions"])} soal')
    speakers = set()
    for i, p in enumerate(st['panels'], 1):
        if p['scene'] not in core.SCENES:
            bad.append(f'panel {i}: latar {p["scene"]}')
        for who, mood in p['cats'].items():
            if who not in core.STORY_CATS or mood not in core.STORY_MOODS:
                bad.append(f'panel {i}: kucing {who} {mood}')
        for who, outfit in p['outfits'].items():
            if who not in p['cats'] or outfit not in core.OUTFITS:
                bad.append(f'panel {i}: pakaian {who} {outfit}')
        if not p['caption'] or not p['caption_en']:
            bad.append(f'panel {i}: narasi kosong')
        for who, jp in p['lines']:
            n_lines += 1
            speakers.add(who)
            if who not in p['cats']:
                bad.append(f'panel {i}: {who} bicara tapi tidak tampil')
            if any(n in jp for n in NAMES):
                bad.append(f'panel {i}: nama kucing di kalimat {jp}')
            sent = find(jp, uid)
            if sent is None:
                other = next((s.unit for s in core.ALL_SENTS if s.jp == jp), None)
                bad.append(f'panel {i}: belum ada di pelajaran sampai {uid}: {jp}' + (f' (ada di {other})' if other else ''))
            elif set(sent.items) - known:
                bad.append(f'panel {i}: butir belum diajarkan {sorted(set(sent.items) - known)}: {jp}')
    if 'me' not in speakers:
        bad.append('kucingmu tidak pernah bicara')
    for q in st['questions']:
        choices = [q['answer'][0]] + [w[0] for w in q['wrong']]
        if len(set(choices)) != len(choices) or len(choices) < 3:
            bad.append(f'pilihan soal kembar atau kurang: {choices}')
    pairs = [(st['title'], st['title_en'])] + [(p['caption'], p['caption_en']) for p in st['panels']]
    for q in st['questions']:
        pairs += [(q['prompt'], q['prompt_en']), q['answer'], *q['wrong']]
    for text, english in pairs:
        old = core.EN.get(text)
        if old is not None and old != english:
            bad.append(f'terjemahan "{text}" sudah "{old}", bukan "{english}"')
    if not bad:
        try:
            core.story(uid, st['title'], st['title_en'], [
                core.panel(p['scene'], p['caption'], p['caption_en'], p['cats'],
                           [core.line(who, core.said(jp)) for who, jp in p['lines']], outfits=p['outfits'] or None)
                for p in st['panels']
            ], [core.ask(q['prompt'], q['prompt_en'], q['answer'][0], q['answer'][1], q['wrong'])
                for q in st['questions']])
        except SystemExit as err:
            bad.append(f'generator menolak: {err}')
    print(f'{uid} {st["title"]}: {len(st["panels"])} panel, {n_lines} baris, {len(st["questions"])} soal, masalah: {bad}')
    return bad


if __name__ == '__main__':
    stories = cerita_okayama.STORIES
    total = 0
    if [s['unit'] for s in stories] != UNITS:
        print('unit cerita harus', UNITS)
        total += 1
    for st in stories:
        total += len(check(st))
    print('Total masalah:', total)
    sys.exit(1 if total else 0)
