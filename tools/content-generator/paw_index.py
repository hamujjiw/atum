"""Indeks ringkas Paw 03 ke atas (content/paw-index.json) untuk peta, kata, dan langkah Paw.

Aplikasi memuat indeks ini sejak awal; isi soal lengkap tiap Paw (content/paw-NN.json) baru dimuat saat Paw itu
dibuka. Indeks tidak membawa soal, contoh kartu pola, dan penjelasan pola.
"""
import json
import os
import re


def _card(card):
    if 'pattern' in card:
        return {'pattern': card['pattern'], 'title': card['title']}
    return card


def summary(paw):
    return {
        **{key: paw[key] for key in ('id', 'prev', 'title', 'words', 'carriers', 'patterns')},
        'steps': [{
            'key': step['key'],
            'title': step['title'],
            'cards': [_card(card) for card in step['cards']],
            'sessions': [{'cards': [_card(card) for card in session['cards']]}
                         for session in step.get('sessions', [])],
        } for step in paw['steps']],
    }


def write_index(root):
    names = sorted(
        (name for name in os.listdir(root) if re.fullmatch(r'paw-\d+\.json', name) and int(name[4:-5]) >= 3),
        key=lambda name: int(name[4:-5]),
    )
    paws = []
    for name in names:
        with open(os.path.join(root, name), encoding='utf-8') as file:
            paws.append(summary(json.load(file)))
    with open(os.path.join(root, 'paw-index.json'), 'w', encoding='utf-8') as file:
        json.dump({'paws': paws}, file, ensure_ascii=False, indent=2)
        file.write('\n')
    return len(paws)


EARLY_USES = {
    'paw-01:identity': {'id': 'Buat bilang siapa atau apa itu', 'en': 'To say who or what something is'},
    'paw-01:deny': {'id': 'Buat bilang “bukan …”', 'en': 'To say “is not …”'},
    'paw-02:ask': {'id': 'Buat nanya “apakah …?”', 'en': 'To ask “is it …?”'},
    'paw-02:relation': {'id': 'Buat bilang punya siapa', 'en': 'To say whose it is'},
    'paw-02:also': {'id': 'Buat bilang “juga”', 'en': 'To say “too”'},
}


def write_pattern_uses(root):
    """Kegunaan tiap pola (content/pattern-uses.json), baris pertama di daftar Pola; dimuat bersama layarnya."""
    uses = dict(EARLY_USES)
    names = sorted((name for name in os.listdir(root) if re.fullmatch(r'paw-\d+\.json', name)),
                   key=lambda name: int(name[4:-5]))
    for name in names:
        with open(os.path.join(root, name), encoding='utf-8') as file:
            paw = json.load(file)
        for step in paw['steps']:
            for card in step['cards']:
                if 'pattern' in card and card.get('use'):
                    uses[f"{paw['id']}:{card['pattern']}"] = card['use']
    with open(os.path.join(root, 'pattern-uses.json'), 'w', encoding='utf-8') as file:
        json.dump(uses, file, ensure_ascii=False, indent=2)
        file.write('\n')
    return len(uses)


if __name__ == '__main__':
    print(write_index(os.path.join(os.path.dirname(__file__), '..', '..', 'content')), 'Paw ke content/paw-index.json')
    print(write_pattern_uses(os.path.join(os.path.dirname(__file__), '..', '..', 'content')), 'pola ke content/pattern-uses.json')
