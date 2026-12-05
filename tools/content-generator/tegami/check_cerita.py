"""Pemeriksa naskah cerita Okayama dan Kobe, naskah obrolan Kobe (dipakai saat menulis naskah, sebelum dipasang ke
generator), serta obrolan dan cerita Fukuoka yang sudah terpasang (kota1/chats1.py dan stories1.py), termasuk tanda
bacanya.

Setiap baris Jepang harus persis kalimat yang sudah ada di pelajaran sampai unit cerita itu, supaya said() menemukannya
dan rekamannya ada, dan butirnya sudah diajarkan. Obrolan dan cerita Hiroshima (kota2h/chats2h.py dan stories2h.py)
diperiksa dengan cara yang sama seperti Fukuoka. Bentuk cerita juga diperiksa (4 sampai 6 panel, 2 sampai 3 soal, latar,
kucing, suasana hati, pakaian, pembicara tampil di panelnya, pilihan soal tidak kembar, nama kucing tidak muncul di
kalimat Jepang). Terakhir naskah dicoba lewat story() di core.py, jadi generator di langkah T9 tidak akan menolaknya.
Jalankan: python3 tools/content-generator/tegami/check_cerita.py
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)

import glob  # noqa: E402
import json  # noqa: E402
import re  # noqa: E402

import build  # noqa: E402
import core  # noqa: E402

build.run_specs()
import cerita_kobe  # noqa: E402
import cerita_okayama  # noqa: E402

UNITS = [f'k2-u{n}' for n in range(2, 17, 2)]
KOBE_STORIES = [f'k4-u{n}' for n in range(2, 17, 2)]
KOBE_CHATS = [f'k4-u{n}' for n in range(1, 16, 2)]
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
        for who, jp, *meaning in p['lines']:
            n_lines += 1
            speakers.add(who)
            if who not in p['cats']:
                bad.append(f'panel {i}: {who} bicara tapi tidak tampil')
            if any(n in jp for n in NAMES):
                bad.append(f'panel {i}: nama kucing di kalimat {jp}')
            sent = find(jp, uid)
            if sent is None and meaning:
                # Kalimat baru dengan arti sendiri (line() di core.py): cukup butirnya sudah diajarkan.
                sent = next((x for x in core.ALL_SENTS if x.jp == jp), None)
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
                           [core.line(who, core.said(jp)) for who, jp, *_ in p['lines']], outfits=p['outfits'] or None)
                for p in st['panels']
            ], [core.ask(q['prompt'], q['prompt_en'], q['answer'][0], q['answer'][1], q['wrong'])
                for q in st['questions']])
        except SystemExit as err:
            bad.append(f'generator menolak: {err}')
    print(f'{uid} {st["title"]}: {len(st["panels"])} panel, {n_lines} baris, {len(st["questions"])} soal, masalah: {bad}')
    return bad


def check_chats():
    """Naskah obrolan Kobe (kota4/chats4.py) dijalankan lewat chat() di core.py, yang menolak kalimat yang belum ada
    di pelajaran, butir unit sesudahnya, dan pengecoh yang kembar. Unitnya harus unit pertama tiap tahap."""
    before = len(core.CHATS)
    sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'kota4'))
    try:
        import chats4  # noqa: F401
    except SystemExit as err:
        print('obrolan Kobe ditolak generator:', err)
        return 1
    units = [c['unit'] for c in core.CHATS[before:]]
    for c in core.CHATS[before:]:
        names = [n for t in c['turns'] for n in NAMES if n in t['prompt']['jp'] or any(n in x for x in t['choices'])]
        print(f'{c["unit"]} obrolan: {len(c["turns"])} giliran, latar {c["scene"]}' + (f', nama kucing {names}' if names else ''))
        if names:
            return 1
    if units != KOBE_CHATS[:len(units)]:
        print('unit obrolan Kobe harus', KOBE_CHATS)
        return 1
    return 0


# Kata seru di awal kalimat yang selalu diikuti koma (はい、どうぞ。), kecuali berdiri sendiri (はい。).
INTERJECTIONS = ['いいえ', 'はい', 'すみません', 'ええ', 'あのう', 'じゃ', 'でも', 'ごめんなさい']
# Lanjutan yang membuat kata itu bukan kata seru (すみませんでした, じゃない) atau sudah berkoma (すみませんが、).
NOT_INTERJECTION = {'すみません': ('でした', 'が、'), 'じゃ': ('ない',)}
END = '。？！'


def punctuation(jp):
    """Masalah tanda baca satu teks Jepang: koma sesudah kata seru, tanda baca akhir di setiap kalimat, tanpa spasi,
    tanpa tanda baca Latin, dan tanpa tanda baca ganda."""
    bad = []
    if re.search(r'[ \u3000]', jp):
        bad.append('ada spasi')
    if re.search(r'[,.?!]', jp):
        bad.append('tanda baca Latin')
    if re.search(r'[、。？！]{2,}', jp):
        bad.append('tanda baca ganda')
    if not jp or jp[-1] not in END:
        bad.append('tanpa tanda baca akhir')
    for sentence in re.findall(r'[^。？！]+[。？！]?', jp):
        for word in INTERJECTIONS:
            if not sentence.startswith(word):
                continue
            rest = sentence[len(word):]
            if rest and rest[0] not in '、' + END and not rest.startswith(NOT_INTERJECTION.get(word, ())):
                bad.append(f'koma sesudah {word}')
            break
    return [f'{b}: {jp}' for b in bad]


def check_city(city, label):
    """Obrolan (unit pertama tahap) dan cerita (unit kedua) satu kota yang sudah terpasang: satu per tahap, setiap
    kalimat sudah ada di pelajaran sampai unit itu dan butirnya sudah diajarkan, nama kucing tidak di kalimat Jepang,
    tanda bacanya rapi."""
    total = 0
    units = [u for u in core.UNITS if core.UNIT_CITY[u] == city]
    chats = [c for c in core.CHATS if c['unit'] in units]
    stories = [s for s in core.STORIES if s['unit'] in units]
    if [c['unit'] for c in chats] != units[0::2]:
        print(f'obrolan {label} harus di unit', units[0::2])
        total += 1
    if [s['unit'] for s in stories] != units[1::2]:
        print(f'cerita {label} harus di unit', units[1::2])
        total += 1

    def sentence(jp, uid):
        known = {i for u in core.UNITS[:core.unit_index(uid) + 1] for i in core.UNIT_ITEMS.get(u, [])}
        bad = punctuation(jp)
        if any(n in jp for n in NAMES):
            bad.append(f'nama kucing di kalimat: {jp}')
        sent = find(jp, uid)
        if sent is None:
            bad.append(f'belum ada di pelajaran sampai {uid}: {jp}')
        elif set(sent.items) - known:
            bad.append(f'butir belum diajarkan {sorted(set(sent.items) - known)}: {jp}')
        return bad

    for c in chats:
        bad = []
        for t in c['turns']:
            for jp in [t['prompt']['jp'], *t['choices'], *t.get('accept', [])]:
                bad += sentence(jp, c['unit'])
        print(f'{c["unit"]} obrolan {label}: {len(c["turns"])} giliran, latar {c["scene"]}, masalah: {bad}')
        total += len(bad)
    for st in stories:
        bad = []
        lines = [ln for p in st['panels'] for ln in p['lines']]
        for ln in lines:
            bad += sentence(ln['jp'], st['unit'])
        if 'me' not in {ln['who'] for ln in lines}:
            bad.append('kucingmu tidak pernah bicara')
        print(f'{st["unit"]} cerita {label} {st["title"]}: {len(st["panels"])} panel, {len(lines)} baris, '
              f'{len(st["questions"])} soal, masalah: {bad}')
        total += len(bad)
    return total


# Kata Paw 1 sampai 84 (bentuk kana dan tulisannya). Obrolan dan cerita Kobe baru terbuka bagi pengguna Paw sesudah
# semua Paw Kobe tuntas, jadi setiap kata di naskahnya harus kata Paw sampai Paw 84, bukan kata kurikulum lama.
GODAN = {'い': 'う', 'き': 'く', 'ぎ': 'ぐ', 'し': 'す', 'ち': 'つ', 'に': 'ぬ', 'び': 'ぶ', 'み': 'む', 'り': 'る'}
# Ungkapan yang tersusun dari kata Paw tapi tercatat sebagai satu butir lama.
PAW_PHRASES = {'vocab:arigatou', 'vocab:iidesune', 'vocab:issho', 'vocab:tasukatta', 'vocab:genkidene'}


def paw_words(last=84):
    words = set()
    root = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(HERE))), 'content')
    for path in glob.glob(os.path.join(root, 'paw-[0-9]*.json')):
        paw = json.load(open(path))
        if int(paw['id'][4:]) <= last:
            for w in paw['words']:
                words.update([w['jp'], *w.get('spellings', [])])
    return words


def forms(text):
    """Bentuk kamus yang mungkin dari bentuk ます, です, atau kata benda + する."""
    out = {text, text + 'する'}
    if text.endswith('ます'):
        stem = text[:-2]
        out.add(stem + 'る')
        if stem and stem[-1] in GODAN:
            out.add(stem[:-1] + GODAN[stem[-1]])
        if stem.endswith('し'):
            out.add(stem[:-1] + 'する')
    if text.endswith('です'):
        out.add(text[:-2])
    return out


def check_paw_vocab(city='kobe'):
    """Setiap kata di obrolan dan cerita kota itu harus kata Paw sampai Paw 84."""
    known = paw_words()

    def taught(item):
        if not item.startswith('vocab:') or item in PAW_PHRASES:
            return True
        it = core.ITEMS.get(item, {})
        cands = set()
        for text in (it.get('jp', ''), it.get('audioText', '')):
            if text:
                cands |= forms(text) | forms(core.kana_of(text))
        return bool(cands & known) or any(len(c) >= 3 and k.startswith(c) for c in cands for k in known)

    units = [u for u in core.UNITS if core.UNIT_CITY[u] == city]
    total = 0
    for c in core.CHATS:
        if c['unit'] in units:
            sents = [(t['prompt']['jp'], None) for t in c['turns']]
            for t in c['turns']:
                sents += [(x, None) for x in t['choices']]
            for jp, _ in sents:
                sent = next((x for x in core.ALL_SENTS if x.jp == jp), None)
                items = sent.items if sent else [i for t in core.tokenize(jp) for i in [core.DICT[t].get('item')] if i]
                bad = [i for i in items if not taught(i)]
                if bad:
                    print(f'{c["unit"]} obrolan: kata belum diajarkan di Paw {bad}: {jp}')
                    total += 1
    for st in core.STORIES:
        if st['unit'] in units:
            for p in st['panels']:
                for ln in p['lines']:
                    bad = [i for i in ln['items'] if not taught(i)]
                    if bad:
                        print(f'{st["unit"]} cerita: kata belum diajarkan di Paw {bad}: {ln["jp"]}')
                        total += 1
    # Surat kota itu dibaca dari content/letters.json (disusun build.py), jadi jalankan build.py dulu.
    stages = {sid for sid, cid in core.STAGE_CITY.items() if cid == city}
    with open(os.path.join(HERE, '..', '..', '..', 'content', 'letters.json')) as f:
        letters = json.load(f)['letters']
    for lt in letters:
        if lt['stage'] not in stages:
            continue
        for sheet in lt['sheets']:
            for p in sheet['paras']:
                bad = [i for i in p.get('items', []) if not taught(i)]
                if bad:
                    print(f'{lt["id"]} surat: kata belum diajarkan di Paw {bad}: {p["jp"]}')
                    total += 1
    print(f'Kata Paw {city}: {total} kalimat bermasalah')
    return total


if __name__ == '__main__':
    total = 0
    for stories, units in ((cerita_okayama.STORIES, UNITS), (cerita_kobe.STORIES, KOBE_STORIES)):
        # Naskah Kobe ditulis dua bagian (B12a dan B12b), jadi cukup awal daftar unitnya.
        want = units if stories is cerita_okayama.STORIES else units[:len(stories)]
        if [s['unit'] for s in stories] != want:
            print('unit cerita harus', want)
            total += 1
        for st in stories:
            total += len(check(st))
    total += check_chats()
    total += check_city('fukuoka', 'Fukuoka')
    total += check_city('hiroshima', 'Hiroshima')
    total += check_paw_vocab('kobe')
    print('Total masalah:', total)
    sys.exit(1 if total else 0)
