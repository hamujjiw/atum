"""Bangun ulang isi pelajaran dari spesifikasi mnn1/ ke content/.

    python3 tools/content-generator/build.py             # tulis ke content/
    CONTENT_ROOT=/tmp/x/content python3 build.py         # tulis ke salinan lain

Setelah itu jalankan `npm run format` dan `npm run check:content`.
"""
import importlib
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, 'mnn1'))

import core  # noqa: E402

TAHAP = [f't{n}' for n in range(1, 9)]
CONTENT_VERSION = 6


def run_specs():
    importlib.import_module('base')
    for name in TAHAP:
        if os.path.exists(os.path.join(HERE, 'mnn1', f'{name}.py')):
            importlib.import_module(name)
    importlib.import_module('chats')
    focus_path = os.path.join(HERE, 'mnn1', 'focus.py')
    if os.path.exists(focus_path):
        importlib.import_module('focus')


def dump(path, data):
    with open(path, 'w') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')


def unit_meta(uid, order):
    stage, title, goal, lessons = core.UNIT_META[uid]
    n = core.UNITS.index(uid) + 1
    return {
        'id': uid, 'stage': stage, 'order': order, 'code': str(n), 'title': title, 'goal': goal,
        'romajiMode': 'always',
        'lessons': [{'id': f'{uid}-l{i + 1}', 'title': lt, 'kind': kind, 'sessions': 3, 'playableSessions': 3}
                    for i, (lt, _, kind) in enumerate(lessons)],
        'test': {'id': f'{uid}-test', 'title': f'Ulangan unit {n}', 'playable': True},
        'items': core.UNIT_ITEMS[uid],
        # Kata benda bergambar untuk tab Kata, urut sesuai waktu dikenalkan di unit ini.
        'words': [i for i in core.UNIT_ITEMS[uid]
                  if i.startswith('vocab:') and core.POS.get(i) == 'n' and core.ITEMS[i].get('emoji')],
    }


def write(root):
    items = core.KANA_ITEMS + list(core.ITEMS.values())
    dump(f'{root}/items.json', items)

    item_jp = {i['jp'] for i in core.ITEMS.values() if i['type'] == 'vocab'}
    glossary = []
    for jp, e in core.DICT.items():
        if not e['gloss'] or jp in item_jp or (jp not in core.USED_TOKENS and jp not in core.ALWAYS_GLOSS):
            continue
        entry = {'jp': jp}
        if e['kana'] != jp:
            entry['kana'] = e['kana']
        entry['romaji'] = e['romaji']
        entry['meaning'] = e['meaning']
        glossary.append(entry)
    dump(f'{root}/glossary.json', glossary)

    units_dir = f'{root}/units'
    keep = set()
    for uid, data in core.OUT['units'].items():
        dump(f'{units_dir}/{uid}.json', data)
        keep.add(f'{uid}.json')
    for data, _ in core.OUT['focus']:
        dump(f'{units_dir}/{data["id"]}.json', data)
        keep.add(f'{data["id"]}.json')
    for name in os.listdir(units_dir):
        if name not in keep:
            os.remove(f'{units_dir}/{name}')

    exams_dir = f'{root}/exams'
    for name in os.listdir(exams_dir):
        os.remove(f'{exams_dir}/{name}')
    for exam_id, data in core.OUT['exams'].items():
        dump(f'{exams_dir}/{exam_id}.json', data)

    placement = json.load(open(f'{root}/placement.json'))
    placement['kosakata'] = core.OUT['checkpoints']
    dump(f'{root}/placement.json', placement)

    stages = []
    for sid in sorted(core.STAGES):
        title, summary, badge = core.STAGE_META[sid]
        entry = {'id': sid, 'level': 'N5', 'title': title, 'available': True}
        if f'tahap-{sid}-ujian' in core.OUT['exams']:
            entry['exam'] = {'id': f'tahap-{sid}-ujian', 'title': f'Ujian Tahap {sid}', 'badge': badge}
        entry['summary'] = summary
        entry['units'] = [unit_meta(uid, i + 1) for i, uid in enumerate(core.STAGES[sid])]
        stages.append(entry)
    dump(f'{root}/stages.json', {'contentVersion': CONTENT_VERSION, 'stages': stages,
                                 'focus': [meta for _, meta in core.OUT['focus']]})

    for n, uid in enumerate(core.UNITS, 1):
        core.en(f'Ulangan unit {n}', f'Unit {n} review')

    # Naskah obrolan kucing, satu per unit.
    dump(f'{root}/chats.json', {'chats': core.CHATS})

    # Kamus Inggris: terjemahan dari spesifikasi, lalu kamus lama untuk teks yang sama.
    generated = f'{root}/i18n/.generated-en.json'
    dump(generated, core.EN)
    try:
        subprocess.run(['node', os.path.join(HERE, 'merge-en.mjs'), root, generated], check=True)
    finally:
        os.remove(generated)


def summary():
    total = 0
    for uid in core.UNITS:
        data = core.OUT['units'][uid]
        counts = [[len(s['questions']) for s in les['sessions']] for les in data['lessons']]
        intro = sum(1 for les in data['lessons'] for s in les['sessions'] for q in s['questions']
                    if q['type'] in ('L03', 'L04') and len(q['items']) == 1 and q['items'][0].startswith('vocab:')
                    and 'instruction' not in q)
        n = sum(map(sum, counts))
        total += n
        words = len(core.UNIT_WORDS.get(uid, []))
        print(f'{uid}: {words} kata, {n} soal, kartu kata {intro} ({intro * 100 // n}%), ulangan '
              f'{len(data["test"]["questions"])}')
    print('soal pelajaran', total, '| ujian', {k: len(v['questions']) for k, v in core.OUT['exams'].items()},
          '| pos penempatan', len(core.OUT['checkpoints']))


if __name__ == '__main__':
    run_specs()
    write(core.ROOT)
    summary()
