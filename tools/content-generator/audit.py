"""Audit isi konten tanpa menulis content/: python3 tools/content-generator/audit.py
Menjalankan spesifikasi (build.run_specs) lalu mencetak kanji tanpa kartu, kata kana yang kanjinya sudah berkartu,
jumlah kata, kosakata, serta kanji per kota dan per unit, lalu angka Pedoman per kota (G4, G16, G19, G20; pedoman.py)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
for sub in ('', 'mnn1', 'kota1', 'kota2', 'tegami'):
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), sub))

import build  # noqa: E402
import core  # noqa: E402


CANDIDATES = {'でんき': '電気', 'てんちょう': '店長', 'でんしゃ': '電車', 'しゃちょう': '社長', 'きょうしつ': '教室',
              'じてんしゃ': '自転車', 'ひこうき': '飛行機', 'うんてんしゅ': '運転手',
              'へんじ': '返事', 'あかるい': '明るい'}


def kanji_without_card(units, focus, exams, checkpoints, chats, stories):
    """Kanji yang tampil di soal, ujian, obrolan, atau cerita tetapi belum punya butir kanji."""
    have = {i['jp'] for i in core.ITEMS.values() if i['type'] == 'kanji'}
    seen = {}

    def scan(label, data):
        for text in build._strings(data):
            for ch in text:
                if core.KANJI_RE.match(ch) and ch not in have:
                    seen.setdefault(ch, {'count': 0, 'first': label, 'example': text})
                    seen[ch]['count'] += 1

    for uid in core.UNITS:
        scan(uid, units[uid])
    for data, meta in focus:
        scan(f'fokus {data["id"]}', data)
    for eid, data in exams.items():
        scan(eid, data)
    scan('penempatan', checkpoints)
    scan('obrolan', chats)
    scan('cerita', stories)
    return seen


def kana_words_with_known_kanji():
    """Kata yang masih ditulis kana padahal ada tulisan berkanji dengan bacaan sama dan semua kanjinya sudah berkartu."""
    have = {i['jp'] for i in core.ITEMS.values() if i['type'] == 'kanji'}
    kana_items = {}
    for i in core.ITEMS.values():
        if i['type'] == 'vocab' and not i.get('kanji') and not core.KANJI_RE.search(i['jp']):
            kana_items.setdefault(i['kana'], i)
    found = {}
    for jp, e in core.DICT.items():
        chars = [c for c in jp if core.KANJI_RE.match(c)]
        item = kana_items.get(e['kana'])
        if chars and item and all(c in have for c in chars) and e['meaning'] == item['meaning']:
            found[item['id']] = (item['jp'], jp)
    for i in core.ITEMS.values():
        if i['type'] == 'kanji':
            for w in i.get('words', []):
                item = kana_items.get(w['kana'])
                if item and w['meaning'] == item['meaning'] and all(c in have for c in w['jp'] if core.KANJI_RE.match(c)):
                    found[item['id']] = (item['jp'], w['jp'])
    # Kanji yang belum tentu muncul di DICT: tulisan yang lazim untuk kata kana yang sudah ada.
    for kana, jp in CANDIDATES.items():
        item = kana_items.get(kana)
        if item and all(c in have for c in jp if core.KANJI_RE.match(c)):
            found[item['id']] = (item['jp'], jp)
    return found


def per_city():
    print('\nPer kota dan unit (kosakata, kata tab Kata, kanji):')
    carry = list(core.KANJI_CARRY)
    last = core.UNITS[-1]
    grand = [0, 0, 0]
    for cid in core.CITIES:
        total = [0, 0, 0]
        rows = []
        for sid in core.CITY_STAGES[cid]:
            for uid in core.STAGES.get(sid, []):
                vocab = len(core.UNIT_WORDS.get(uid, []))
                tab = len(build.unit_meta(uid, 0)['words'])
                kj = len(core.UNIT_KANJI.get(uid, [])) + (len(carry) if uid == last else 0)
                rows.append((uid, sid, vocab, tab, kj))
                for n, v in enumerate((vocab, tab, kj)):
                    total[n] += v
        print(f'\n{cid}: kosakata {total[0]}, tab Kata {total[1]}, kanji {total[2]}')
        for uid, sid, vocab, tab, kj in rows:
            print(f'  {uid} (tahap {sid}): {vocab} kata, tab Kata {tab}, {kj} kanji')
        grand = [a + b for a, b in zip(grand, total)]
    print(f'\nJumlah: kosakata {grand[0]}, tab Kata {grand[1]}, kanji {grand[2]}')


def main():
    build.run_specs()
    import pedoman
    # Dianalisis sebelum render, sama dengan build.py: render menambah bacaan kana kata berkanji (五 -> ご) ke
    # kamus, yang bisa mengubah potongan kalimat kana seperti ごはん.
    result = pedoman.analyze()
    units, focus, exams, checkpoints, chats, stories = build.rendered()
    build.kanji_words(units)
    seen = kanji_without_card(units, focus, exams, checkpoints, chats, stories)
    print(f'Kanji tanpa kartu: {len(seen)}')
    for ch, info in sorted(seen.items(), key=lambda kv: -kv[1]['count']):
        print(f'  {ch}  {info["count"]}x, pertama di {info["first"]}: {info["example"]}')
    words = kana_words_with_known_kanji()
    print(f'\nKata kana yang kanjinya sudah berkartu: {len(words)}')
    for id_, (kana, kanji_) in sorted(words.items()):
        print(f'  {id_}: {kana} -> {kanji_}')
    per_city()
    pedoman.print_audit(result)


if __name__ == '__main__':
    main()
