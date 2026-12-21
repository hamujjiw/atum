"""Partikel は/へ untuk suara Azure.

Azure membaca huruf は/へ apa adanya ("ha"/"he") kalau salah memenggal kalimat hiragana (これはじしょです).
Skrip ini menandai setiap partikel は/へ di scripts/voice/texts.json dengan MeCab (fugashi + unidic-lite) dan
menulis scripts/voice/particles.json: teks yang dikirim -> teks dengan partikel ditulis わ/え. Teks tampilan dan
kunci klip tidak berubah; shared.mjs memakai peta ini saat membuat SSML.

Cara pakai: pip install fugashi unidic-lite jaconv, lalu
  node scripts/voice/texts.mjs && python3 tools/voice/particles.py
Kalimat berkanji dibaca dari kanjinya (bacaan MeCab harus sama persis dengan bacaan kana). Kalimat kana saja
dipenggal dari kananya, dan partikel dilewati kalau sesudahnya bisa dibaca sebagai kata yang diawali は/へ
(はな, へや) supaya kata tidak ikut berubah.
"""
import glob
import json
import re
import sys

import fugashi
import jaconv

PUNCT = re.compile(r'[、，。？！?!\s・「」『』（）()…ー〜～]')
tagger = fugashi.Tagger()


def letters(text):
    return ''.join(ch for ch in text if not PUNCT.match(ch) or ch == 'ー')


def strip_punct(text):
    return ''.join(ch for ch in text if not re.match(r'[、，。？！?!\s・「」『』（）()…〜～]', ch))


def vocab():
    words = set()
    for path in glob.glob('content/paw-*.json') + glob.glob('content/kotoba*.json') + ['content/items.json']:
        try:
            data = json.load(open(path, encoding='utf8'))
        except (OSError, ValueError):
            continue

        def walk(node):
            if isinstance(node, dict):
                for field in ('jp', 'kana', 'audioText', 'reading'):
                    value = node.get(field)
                    if isinstance(value, str):
                        kana = jaconv.kata2hira(value)
                        if re.fullmatch(r'[ぁ-ゖー]{2,}', kana) and kana[0] in 'はへ':
                            words.add(kana)
                for value in node.values():
                    walk(value)
            elif isinstance(node, list):
                for value in node:
                    walk(value)

        walk(data)
    return words


VOCAB_SET = vocab()


def particle_offsets(source, kana, guard=False):
    """Posisi partikel は/へ di `kana` (tanpa tanda baca), atau None kalau penggalan tidak bisa dipercaya.

    Dengan `guard`, partikel dilewati kalau は/へ itu digabung dengan 1 sampai 3 potongan sesudahnya membentuk
    kata yang diawali は/へ (の/は/なし -> はなし), tanda MeCab salah memenggal kalimat kana."""
    tokens, pos = [], 0
    # fugashi memakai ulang simpul tiap panggilan, jadi isi tiap kata disalin sebelum memanggil tagger lagi.
    words = [(w.surface, w.feature.kana, w.feature.pos1)
             for part in re.split(r'[、，。？！?!\s]+', source) if part for w in list(tagger(part))]
    for surface, reading, pos1 in words:
        if reading in (None, '*'):
            if re.fullmatch(r'[ぁ-ゖァ-ヺー]+', surface):
                reading = surface
            elif not surface.strip() or re.fullmatch(r'[、，。？！?!・「」『』（）()…〜～]+', surface):
                continue
            else:
                return None
        hira = jaconv.kata2hira(reading)
        if hira:
            tokens.append((pos, hira, pos1 == '助詞' and surface in ('は', 'へ')))
            pos += len(hira)
    if pos != len(kana):
        return None
    offsets = []
    for index, (start, hira, particle) in enumerate(tokens):
        if not particle or start == 0:
            continue
        if guard:
            joined, fake = hira, False
            for _, nxt, _ in tokens[index + 1:index + 4]:
                joined += nxt
                if len(joined) >= 3 and joined in VOCAB_SET:
                    fake = True
                    break
            if fake:
                continue
        offsets.append(start)
    return offsets


def decide(entry):
    if entry.get('speaker') == 'kana':
        return None
    key = entry['key']
    base = key.split('slow:', 1)[1] if key.startswith('slow:') else key
    base = base.split('|', 1)[1] if '|' in base else base
    text = entry['text']
    kana = strip_punct(text)
    if not re.search(r'[はへ]', kana):
        return None
    offsets = None
    if re.search(r'[一-龯々]', base):
        offsets = particle_offsets(base, kana)
    if offsets is None:
        source = text.replace('、', '') if entry.get('slow') else text
        offsets = particle_offsets(source, kana, guard=True) or []
    offsets = [o for o in offsets if kana[o] in 'はへ']
    if not offsets:
        return None
    marks = set(offsets)
    out, index = [], 0
    for ch in text:
        if re.match(r'[、，。？！?!\s・「」『』（）()…〜～]', ch):
            out.append(ch)
            continue
        out.append({'は': 'わ', 'へ': 'え'}[ch] if index in marks else ch)
        index += 1
    return ''.join(out)


def main():
    entries = json.load(open('scripts/voice/texts.json', encoding='utf8'))
    result = {}
    for entry in entries:
        sent = decide(entry)
        if sent and sent != entry['text']:
            result[entry['text']] = sent
    json.dump(dict(sorted(result.items())), open('scripts/voice/particles.json', 'w', encoding='utf8'),
              ensure_ascii=False, indent=0)
    print(f'{len(result)} teks dengan partikel は/へ dikirim sebagai わ/え', file=sys.stderr)


if __name__ == '__main__':
    main()
