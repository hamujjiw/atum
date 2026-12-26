"""Bangun ulang isi pelajaran dari spesifikasi mnn1/ ke content/.

    python3 tools/content-generator/build.py             # tulis ke content/
    CONTENT_ROOT=/tmp/x/content python3 build.py         # tulis ke salinan lain

Setelah itu jalankan `npm run format` dan `npm run check:content`.
"""
import glob
import importlib
import json
import os
import re
import subprocess
import sys

JLPT_LEVELS = {
    'fukuoka': 'N5', 'hiroshima': 'N5',
    'okayama': 'N4', 'kobe': 'N4',
    'osaka': 'N3', 'kyoto': 'N3', 'nagoya': 'N3',
    'shizuoka': 'N2', 'yokohama': 'N2', 'tokyo': 'N2', 'sendai': 'N2',
}

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, 'mnn1'))
sys.path.insert(0, os.path.join(HERE, 'kota2'))
sys.path.insert(0, os.path.join(HERE, 'kota4'))
sys.path.insert(0, os.path.join(HERE, 'kota1'))
sys.path.insert(0, os.path.join(HERE, 'kota2h'))

import core  # noqa: E402
from kana_stage import FAMILIAR_LOANWORDS, MAX_MORA, WORD_BANKS  # noqa: E402
import letters  # noqa: E402
import kartu_pola  # noqa: E402
import jft  # noqa: E402
import jftsim  # noqa: E402
import n2exam  # noqa: E402
import n3exam  # noqa: E402
import n4exam  # noqa: E402
import n5exam  # noqa: E402
import latsol  # noqa: E402
import partikel  # noqa: E402
import ejaan  # noqa: E402
from paw01 import PAW01  # noqa: E402
from paw02 import PAW02  # noqa: E402
from paw03 import PAW03  # noqa: E402
from paw04 import PAW04  # noqa: E402
from paw05 import PAW05  # noqa: E402
from paw06 import PAW06  # noqa: E402
from paw07 import PAW07  # noqa: E402
from paw08 import PAW08  # noqa: E402
from paw09 import PAW09  # noqa: E402
from paw10 import PAW10  # noqa: E402
from paw11 import PAW11  # noqa: E402
from paw12 import PAW12  # noqa: E402
from paw13 import PAW13  # noqa: E402
from paw14 import PAW14  # noqa: E402
from paw15 import PAW15  # noqa: E402
from paw16 import PAW16  # noqa: E402
from paw17 import PAW17  # noqa: E402
from paw18 import PAW18  # noqa: E402
from paw19 import PAW19  # noqa: E402
from paw20 import PAW20  # noqa: E402
from paw21 import PAW21  # noqa: E402
from paw22 import PAW22  # noqa: E402
from paw23 import PAW23  # noqa: E402
from paw24 import PAW24  # noqa: E402
from paw25 import PAW25  # noqa: E402
from paw26 import PAW26  # noqa: E402
from paw27 import PAW27  # noqa: E402
from paw28 import PAW28  # noqa: E402
from paw29 import PAW29  # noqa: E402
from paw30 import PAW30  # noqa: E402
from paw31 import PAW31  # noqa: E402
from paw32 import PAW32  # noqa: E402
from paw33 import PAW33  # noqa: E402
from paw34 import PAW34  # noqa: E402
from paw35 import PAW35  # noqa: E402
from paw36 import PAW36  # noqa: E402
from paw_index import write_index as write_paw_index, write_pattern_uses  # noqa: E402
from alasan import write_pattern_slips  # noqa: E402
from pola_dulu import practise_all  # noqa: E402
from sessions import add_sessions, build_share, trim_to_ranges, type_ranges, type_share  # noqa: E402
from n5.kanji import KANJI as N5_KANJI, NEW_ITEMS as N5_NEW_ITEMS, apply as apply_n5_kanji  # noqa: E402
from n5.split_n5_24 import build_n5_48, write_v13_migration  # noqa: E402
from n5.tari41 import add_tari  # noqa: E402
from n4.batch3 import build_okayama_all, build_ticket_kobe  # noqa: E402
from n4.kanji_okayama import KANJI as N4_OKAYAMA_KANJI, apply as apply_n4_okayama_kanji  # noqa: E402
from n4.kanji_kobe import KANJI as N4_KOBE_KANJI, apply as apply_n4_kobe_kanji  # noqa: E402
from n4.kobe24 import build_kobe24  # noqa: E402
from n4.okayama24 import build_okayama24  # noqa: E402
from n3.kanji_osaka import KANJI as N3_OSAKA_KANJI, apply as apply_n3_osaka_kanji  # noqa: E402
from n3.osaka24 import build_osaka24  # noqa: E402
from n3.kegiatan_osaka import build_activities as build_osaka_activities  # noqa: E402
from n3.ticket_osaka import build_ticket_osaka  # noqa: E402
from n3.kanji_kyoto import KANJI as N3_KYOTO_KANJI, apply as apply_n3_kyoto_kanji  # noqa: E402
from n3.kyoto24 import build_kyoto24  # noqa: E402
from n3.kegiatan_kyoto import build_activities as build_kyoto_activities  # noqa: E402
from n3.ticket_kyoto import build_ticket_kyoto  # noqa: E402
from n3.kanji_nagoya import KANJI as N3_NAGOYA_KANJI, apply as apply_n3_nagoya_kanji  # noqa: E402
from n3.nagoya24 import build_nagoya24  # noqa: E402
from n3.kegiatan_nagoya import build_activities as build_nagoya_activities  # noqa: E402
from n3.ticket_nagoya import build_ticket_nagoya  # noqa: E402
from n3 import kotoba_n3  # noqa: E402
from n2.kanji_shizuoka import KANJI as N2_SHIZUOKA_KANJI, apply as apply_n2_shizuoka_kanji  # noqa: E402
from n2.shizuoka24 import build_shizuoka24  # noqa: E402
from n2.kegiatan_shizuoka import build_activities as build_shizuoka_activities  # noqa: E402
from n2.ticket_shizuoka import build_ticket_shizuoka  # noqa: E402
from n2.kanji_yokohama import KANJI as N2_YOKOHAMA_KANJI, apply as apply_n2_yokohama_kanji  # noqa: E402
from n2.yokohama24 import build_yokohama24  # noqa: E402
from n2.kegiatan_yokohama import build_activities as build_yokohama_activities  # noqa: E402
from n2.ticket_yokohama import build_ticket_yokohama  # noqa: E402
from n2.kanji_tokyo import KANJI as N2_TOKYO_KANJI, apply as apply_n2_tokyo_kanji  # noqa: E402
from n2.tokyo24 import build_tokyo24  # noqa: E402
from n2.kegiatan_tokyo import build_activities as build_tokyo_activities  # noqa: E402
from n2.ticket_tokyo import build_ticket_tokyo  # noqa: E402
from n2.kanji_sendai import KANJI as N2_SENDAI_KANJI, apply as apply_n2_sendai_kanji  # noqa: E402
from n2.sendai24 import build_sendai24  # noqa: E402
from n2.kegiatan_sendai import build_activities as build_sendai_activities  # noqa: E402
from n2.ticket_sendai import build_ticket_sendai  # noqa: E402
from pattern_markers import mislabeled  # noqa: E402

# Kota 1 (Fukuoka) baru: 16 unit dalam 8 tahap, satu berkas per tahap (Restrukturisasi 2.5, langkah R2).
KOTA1 = [f'g{n}' for n in range(1, 9)]
# Kota 2 (Hiroshima) baru: 18 unit dalam 9 tahap, satu berkas per tahap (docs/arsip/Pemetaan_Hiroshima_atum.md).
# mnn1/t2.py sampai t8.py tinggal penerus nama untuk Okayama dan Kobe.
KOTA2H = [f'h{n}' for n in range(1, 10)]
KOTA2 = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8']
# Kota 4 (Kobe): b0 memuat kota dan 8 tahap; b1 sampai b8 menambah unitnya per tahap (langkah B4 sampai B11).
KOTA4 = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8']
CONTENT_VERSION = 13


def run_specs():
    # Kartu mandiri N5 tidak ikut penemuan otomatis kanji kurikulum lama saat build berikutnya.
    for char in N5_NEW_ITEMS:
        core.OLD_ITEMS.pop(f'kanji:{char}', None)
    # Kartu kanji N3 Kyoto/Nagoya & N2 Shizuoka/Yokohama/Tokyo/Sendai juga: kanjinya boleh muncul berfurigana di kalimat unit lama tanpa diajarkan di sana.
    for entry in [*N3_KYOTO_KANJI, *N3_NAGOYA_KANJI, *N2_SHIZUOKA_KANJI, *N2_YOKOHAMA_KANJI, *N2_TOKYO_KANJI,
                  *N2_SENDAI_KANJI]:
        core.OLD_ITEMS.pop(f"kanji:{entry['char']}", None)
    importlib.import_module('base')
    # Kota 1 (Fukuoka) untuk pemula: huruf dikenalkan di dalam pelajaran. Kota 2 (Hiroshima, mnn1/t2 sampai t8)
    # memakai kata dan pola Kota 1.
    for name in KOTA1:
        importlib.import_module(name)
    for name in KOTA2H:
        importlib.import_module(name)
    # Obrolan dan cerita Fukuoka: satu obrolan di unit pertama dan satu cerita di unit kedua tiap tahap (R3).
    importlib.import_module('chats1')
    importlib.import_module('stories1')
    # Obrolan dan cerita Hiroshima, ritme yang sama (docs/arsip/Naskah_Cerita_Hiroshima_atum.md).
    importlib.import_module('chats2h')
    importlib.import_module('stories2h')
    importlib.import_module('signs')
    focus_path = os.path.join(HERE, 'mnn1', 'focus.py')
    if os.path.exists(focus_path):
        importlib.import_module('focus')
    # Kota 3 (Okayama): rancangannya di kota2/ (nama folder lama), tahap 9 dan seterusnya.
    for name in KOTA2:
        importlib.import_module(name)
    importlib.import_module('chats2')
    importlib.import_module('stories2')
    for name in KOTA4:
        importlib.import_module(name)
    importlib.import_module('chats4')
    importlib.import_module('stories4')
    # Kota 5 (Osaka, N3): kerangka kota, tahap, dan papan; materinya 24 Paw di n3/osaka24.py.
    importlib.import_module('n3.kota5')
    # Kota 6 (Kyoto, N3): kerangka kota, tahap, dan papan; materinya 24 Paw di n3/kyoto24.py.
    importlib.import_module('n3.kota6')
    # Kota 7 (Nagoya, N3): kerangka kota, tahap, dan papan; materinya 24 Paw di n3/nagoya24.py.
    importlib.import_module('n3.kota7')
    # Kota 8 (Shizuoka, N2): kerangka kota, tahap, dan papan; materinya 24 Paw di n2/shizuoka24.py.
    importlib.import_module('n2.kota_shizuoka')
    # Kota 9 (Yokohama, N2): kerangka kota, tahap, dan papan; materinya 24 Paw di n2/yokohama24.py.
    importlib.import_module('n2.kota8')
    # Kota 10 (Tokyo, N2): kerangka kota, tahap, dan papan; materinya 24 Paw di n2/tokyo24.py.
    importlib.import_module('n2.kota9')
    # Kota 11 (Sendai, N2): kerangka kota, tahap, dan papan; materinya 24 Paw di n2/sendai24.py.
    importlib.import_module('n2.kota_sendai')


def dump(path, data):
    with open(path, 'w') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')


def unit_meta(uid, order):
    stage, title, goal, lessons = core.UNIT_META[uid]
    n = core.unit_number(uid)
    return {
        'id': uid, 'stage': stage, 'order': order, 'code': str(n), 'title': title, 'goal': goal,
        # Romaji di kalimat hanya sampai kana tamat (Kota 1 dan LETTER_UNITS); sesudahnya hanya lewat pengaturan.
        'romajiMode': 'always' if uid in core.PRE_KANJI else 'never',
        'lessons': [{'id': f'{uid}-l{i + 1}', 'title': lt, 'kind': kind, 'sessions': n_sess(uid, i),
                     'playableSessions': n_sess(uid, i), **lesson_examples(uid, i)}
                    for i, (lt, _, kind) in enumerate(lessons)],
        'test': {'id': f'{uid}-test', 'title': f'Ulangan unit {n}', 'playable': True},
        'items': core.UNIT_ITEMS[uid],
        # Kata benda bergambar untuk tab Kata, urut sesuai waktu dikenalkan di unit ini.
        'words': [i for i in core.UNIT_ITEMS[uid]
                  if i.startswith('vocab:') and core.POS.get(i) == 'n' and core.ITEMS[i].get('emoji')],
    }


def lesson_examples(uid, i):
    """Satu baris contoh di popover peta: dua kata atau ungkapan yang pertama kali muncul di pelajaran ini."""
    mine = set(core.UNIT_ITEMS[uid]) - set(core.COLLECT.get(uid, []))
    seen = set()
    for lesson in core.OUT['units'][uid]['lessons'][:i + 1]:
        found = []
        for sess in lesson['sessions']:
            for q in sess['questions']:
                for item in q.get('items', []):
                    if item in mine and item not in seen and item not in found:
                        found.append(item)
        seen.update(found)
    texts = [core.ITEMS[x]['jp'] for x in found if x.startswith('vocab:') and core.ITEMS.get(x, {}).get('jp')]
    return {'examples': texts[:2]} if texts else {}


def n_sess(uid, i):
    return len(core.OUT['units'][uid]['lessons'][i]['sessions'])


def _new_lessons(uids):
    """Butir yang pertama kali muncul di soal tiap pelajaran baru, hanya dari butir unit itu sendiri."""
    out = {}
    for uid in uids:
        mine = set(core.UNIT_ITEMS[uid]) - set(core.COLLECT.get(uid, []))
        seen = set()
        for i, lesson in enumerate(core.OUT['units'][uid]['lessons']):
            found = []
            for sess in lesson['sessions']:
                for q in sess['questions']:
                    for item in q.get('items', []):
                        if item in mine and item not in seen and item not in found:
                            found.append(item)
            seen.update(found)
            out[f'{uid}-l{i + 1}'] = found
    return out


def _old_tables(pattern):
    """Butir per unit dan per pelajaran lama dari content/ di HEAD git (unit yang id-nya cocok `pattern`)."""
    def show(path):
        return json.loads(subprocess.run(['git', 'show', f'HEAD:content/{path}'], cwd=HERE, check=True,
                                         capture_output=True, text=True).stdout)
    old, old_lessons = {}, {}
    for stage in show('stages.json')['stages']:
        for unit in stage['units']:
            if not re.fullmatch(pattern, unit['id']):
                continue
            mine = [i for i in unit['items'] if not i.startswith('kana:')]
            old[unit['id']] = mine
            seen = set()
            for lesson in show(f'units/{unit["id"]}.json')['lessons']:
                found = []
                for sess in lesson['sessions']:
                    for q in sess['questions']:
                        for item in q.get('items', []):
                            if item in mine and item not in seen and item not in found:
                                found.append(item)
                seen.update(found)
                old_lessons[lesson['id']] = found
    return old, old_lessons


def migration_table(root, city, name, old_pattern, note, badges):
    """Tabel butir per unit lama (disimpan sekali) dan baru satu kota untuk migrasi progres (remapFukuoka,
    remapHiroshima). Kata koleksi tidak dihitung sebagai butir yang diajarkan."""
    path = f'{root}/migrations/{name}'
    prev = json.load(open(path)) if os.path.exists(path) else {}
    if 'old' in prev:
        old, old_lessons = prev['old'], prev.get('oldLessons', {})
    else:
        old, old_lessons = _old_tables(old_pattern)
    uids = [uid for uid in core.UNITS if core.UNIT_CITY[uid] == city]
    new = {uid: [i for i in core.UNIT_ITEMS[uid] if not i.startswith('kana:') and i not in core.COLLECT.get(uid, [])]
           for uid in uids}
    dump(path, {'note': note, 'old': old, 'oldLessons': old_lessons, 'newLessons': _new_lessons(uids), 'new': new,
                'collect': {u: core.COLLECT[u] for u in uids if core.COLLECT.get(u)},
                'stages': {str(sid): core.STAGES[sid] for sid in core.CITY_STAGES[city]},
                'badges': badges})


# Lencana tahap Fukuoka baru (id di stages.json; nama dan syaratnya ditulis di src/strings pada langkah R4).
BADGES_NEW = {
    'pencicip-kedai': {'id': 'Pencicip Kedai', 'en': 'Food Stall Taster', 'stage': 30},
    # Tahap 19 tidak lagi tentang katakana, jadi lencananya diganti (jago-katakana lama dipetakan di R4).
    'penunjuk-jalan': {'id': 'Penunjuk Jalan', 'en': 'Wayfinder', 'stage': 19},
    'penjaga-barang': {'id': 'Penjaga Barang', 'en': 'Keeper of Things', 'stage': 31},
    'raja-konbini': {'id': 'Raja Konbini', 'en': 'Konbini Pro', 'stage': 32},
    'penjelajah-fukuoka': {'id': 'Penjelajah Fukuoka', 'en': 'Fukuoka Explorer', 'stage': 33},
}


WORDS_PER_KANJI = 6


def _strings(obj):
    if isinstance(obj, str):
        if core.JP_RE.search(obj) and not re.search(r'[A-Za-z]', obj):
            yield obj
    elif isinstance(obj, list):
        for x in obj:
            yield from _strings(x)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k not in ('audioText', 'items', 'id'):
                yield from _strings(v)


def kanji_words(units):
    """Kata yang memakai tiap kanji (tugas 19): kosakata dan gabungan (四時, 三人) yang benar-benar muncul di soal,
    urut sesuai unit pertama kali dipakai, paling banyak WORDS_PER_KANJI. Bentuk ubahan kata kerja dan kata
    sifat diwakili bentuk dasarnya."""
    words = {}
    for uid in core.UNITS:
        for text in _strings(units[uid]):
            for tok, kind in core.segment(text):
                entry = core.DICT.get(tok) if kind == 'w' else None
                if not entry or not core.KANJI_RE.search(tok):
                    continue
                item = core.ITEMS.get(entry.get('item') or '')
                if item and item['type'] == 'vocab':
                    jp = item.get('kanji') or item['jp']
                    if not core.KANJI_RE.search(jp):
                        continue
                    word = {'jp': jp, 'kana': item['kana'], 'meaning': item['meaning'], 'id': item['id']}
                elif entry.get('item'):
                    continue
                else:
                    word = {'jp': tok, 'kana': entry['kana'], 'meaning': entry['meaning']}
                words.setdefault(word['jp'], word)
    for k in core.ITEMS.values():
        if k['type'] != 'kanji':
            continue
        found = [w for w in words.values() if k['jp'] in w['jp']]
        # Kosakata berkanji yang belum muncul di soal sesudah unitnya (学生 hanya dipakai di Tahap 1) tetap dicantumkan.
        for i in core.ITEMS.values():
            jp = i.get('kanji') or i['jp']
            if i['type'] == 'vocab' and k['jp'] in jp and all(w['jp'] != jp for w in found):
                found.append({'jp': jp, 'kana': i['kana'], 'meaning': i['meaning'], 'id': i['id']})
        # Tulisan di papan kota juga kata yang ditemui pengguna (出口, 入口, 大人).
        for sg in core.SIGNS:
            if k['jp'] in sg['jp'] and core.KANJI_RE.search(sg['jp']) and all(w['jp'] != sg['jp'] for w in found):
                found.append({'jp': sg['jp'], 'kana': sg['kana'], 'meaning': sg['meaning']})
        found.sort(key=lambda w: w['jp'] != k['jp'])
        # Kata yang sudah dikenal dalam kana lalu mulai ditulis berkanji (日本 untuk 日) didahulukan.
        found.sort(key=lambda w: 0 if core.ITEMS.get(w.get('id', ''), {}).get('kanjiFrom') else 1)
        k['words'] = found[:WORDS_PER_KANJI]
        if found:
            k['example'], k['audioText'] = found[0]['jp'], found[0]['kana']


def rendered():
    """Soal dengan bentuk kanji yang berlaku di unitnya."""
    exam_unit = {f'tahap-{sid}-ujian': uids[-1] for sid, uids in core.STAGES.items()}
    units = {uid: core.render(data, uid) for uid, data in core.OUT['units'].items()}
    focus = [(core.render(data, meta['requires']), meta) for data, meta in core.OUT['focus']]
    exams = {eid: core.render(data, exam_unit[eid]) for eid, data in core.OUT['exams'].items()}
    checkpoints = [core.render(c, c['unit']) for c in core.OUT['checkpoints']]
    chats = [core.render(c, c['unit']) for c in core.CHATS]
    stories = [core.render(c, c['unit']) for c in core.STORIES]
    return units, focus, exams, checkpoints, chats, stories


def listen_meanings(root):
    """Soal dengar berpilihan kalimat Jepang yang artinya tidak ditemukan aplikasi di Paw-nya sendiri (sentenceMeaning
    di pawQuestions.ts, tidak dipakai Paw 1 dan 2): artinya ditulis di soalnya, supaya mode tanpa suara
    (src/domain/quietMode.ts) bisa mengubahnya jadi soal baca."""
    def meanings(paw):
        for step in paw['steps']:
            for card in step['cards']:
                yield from ((line['jp'], line['meaning']) for line in card.get('examples', []) if 'jp' in line)
            for entry in step['exercises']:
                if entry['kind'] in ('read', 'listen'):
                    yield from ((line['jp'], line['meaning']) for line in entry['lines'] if 'jp' in line)
                if entry['kind'] != 'drill':
                    continue
                answer = (entry.get('choices') or [None])[entry.get('answer') or 0]
                if entry.get('jp') and isinstance(answer, dict):
                    yield entry['jp'], answer
                if entry.get('meaning'):
                    said = entry.get('jp') or ''.join(entry.get('tokens') or [])
                    yield said or f"{entry.get('before', '')}{answer}{entry.get('after', '')}", entry['meaning']

    def plain(text):
        return re.sub('[。？?]', '', text)

    known = {}
    paws = [json.load(open(path, encoding='utf-8')) for path in sorted(glob.glob(f'{root}/paw-[0-9]*.json'))]
    for paw in paws:
        for jp, meaning in meanings(paw):
            known.setdefault(plain(jp), meaning)
    for paw in paws:
        own = set() if paw['id'] in ('paw-01', 'paw-02') else {plain(jp) for jp, _ in meanings(paw)}
        changed = False
        for step in paw['steps']:
            for entry in step['exercises']:
                if entry.get('type') != 'L02' or not isinstance(entry['choices'][0], str):
                    continue
                jp = plain(entry['jp'])
                if jp not in own and jp in known:
                    entry['meaning'] = known[jp]
                    changed = True
        if changed:
            dump(f"{root}/{paw['id']}.json", paw)


def write(root):
    raw_n5 = [PAW01, PAW02, PAW03, PAW04, PAW05, PAW06, PAW07, PAW08, PAW09, PAW10, PAW11, PAW12, PAW13, PAW14,
              PAW15, PAW16, PAW17, PAW18, PAW19, PAW20, PAW21, PAW22, PAW23, PAW24, PAW25, PAW26, PAW27, PAW28,
              PAW29, PAW30, PAW31, PAW32, PAW33, PAW34, PAW35, PAW36]
    # Mulai sesi 48 Paw N5: Fukuoka 1-24 tetap angka kanji, Hiroshima 25-48 ke atas angka Arab.
    ejaan.ARABIC_FROM_PAW = 25
    paws = build_n5_48(raw_n5)
    add_tari(paws)
    add_sessions(paws)
    n5_kanji_paw = {c['char']: int(p['id'][4:]) for p in paws for c in p.get('carriers', [])}
    for entry in N5_KANJI:
        if entry['char'] in n5_kanji_paw:
            entry['paw'] = n5_kanji_paw[entry['char']]
            entry['pawId'] = f"paw-{entry['paw']:02d}"
    okayama_paws = build_okayama24(with_sessions=True, assume_clips=True)
    global OKAYAMA24_KANJI_PAW
    OKAYAMA24_KANJI_PAW = {c['char']: int(p['id'][4:]) for p in okayama_paws for c in p['carriers']}
    # Soal yang dibuang G44 tidak boleh membuat proporsi jenis soal Okayama keluar rentang pengecualiannya.
    # Tidak melewati batas proporsi L06/L07 tersempit di Cetak Biru (Okayama 36,4%).
    build_max = min(0.364, max(build_share(paw) for paw in paws))
    l07_bounds = (min(type_share(paw, 'L07') for paw in paws), max(type_share(paw, 'L07') for paw in paws))
    okayama_ranges = {**type_ranges('okayama')}
    okayama_ranges.setdefault('L07', l07_bounds)
    for paw in okayama_paws:
        trim_to_ranges(paw, okayama_ranges, build_max=build_max)
    practise_all([*paws, *okayama_paws])
    bad = [(paw['id'], *item) for paw in [*paws, *okayama_paws] for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in [*paws, *okayama_paws]:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    kobe_paws = build_kobe24(with_sessions=True, assume_clips=True)
    # Sejak Kobe rilis, Cetak Biru diperiksa penuh: proporsi jenis soal tiap Paw Kobe harus di rentang pengecualiannya,
    # dan L06/L07 di jari 1–3 tidak boleh melebihi patokan N5 (Paw 1–36).
    kobe_ranges = {**type_ranges('kobe')}
    kobe_ranges.setdefault('L07', l07_bounds)
    for paw in kobe_paws:
        trim_to_ranges(paw, kobe_ranges, build_max=build_max)
    practise_all(kobe_paws)
    bad = [(paw['id'], *item) for paw in kobe_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in kobe_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Osaka (N3) 24 Paw, disusun seperti Kobe (docs/arsip/Rancangan_N3_atum.md).
    osaka_paws = build_osaka24(with_sessions=True, assume_clips=True, prior=kobe_paws)
    osaka_ranges = type_ranges('osaka')
    for paw in osaka_paws:
        trim_to_ranges(paw, osaka_ranges, build_max=build_max)
    practise_all(osaka_paws)
    bad = [(paw['id'], *item) for paw in osaka_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in osaka_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Kyoto (N3) 24 Paw (109–132), disusun seperti Osaka.
    kyoto_paws = build_kyoto24(with_sessions=True, assume_clips=True, prior=osaka_paws)
    kyoto_ranges = type_ranges('kyoto')
    for paw in kyoto_paws:
        trim_to_ranges(paw, kyoto_ranges, build_max=build_max)
    practise_all(kyoto_paws)
    bad = [(paw['id'], *item) for paw in kyoto_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in kyoto_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Nagoya (N3) 24 Paw (145–168), disusun seperti Osaka dan Kyoto.
    nagoya_paws = build_nagoya24(with_sessions=True, assume_clips=True,
                                 prior=[*[p for p in paws if int(p['id'][4:]) >= 49], *okayama_paws, *kobe_paws,
                                        *osaka_paws, *kyoto_paws])
    nagoya_ranges = type_ranges('nagoya')
    for paw in nagoya_paws:
        trim_to_ranges(paw, nagoya_ranges, build_max=build_max)
    practise_all(nagoya_paws)
    bad = [(paw['id'], *item) for paw in nagoya_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in nagoya_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Shizuoka (N2) 24 Paw (169–192), disusun seperti Nagoya (docs/Rancangan_N2_atum.md).
    # Patokan build_share N5 pra-penyeimbangan (paw-24: 43/126) agar Paw N2 terkunci (169-264) tidak bergeser.
    n2_build_max = 43 / 126
    shizuoka_paws = build_shizuoka24(with_sessions=True, assume_clips=True,
                                     prior=[*[p for p in paws if int(p['id'][4:]) >= 49], *okayama_paws, *kobe_paws,
                                            *osaka_paws, *kyoto_paws, *nagoya_paws])
    shizuoka_ranges = type_ranges('shizuoka')
    for paw in shizuoka_paws:
        trim_to_ranges(paw, shizuoka_ranges, build_max=n2_build_max)
    bad = [(paw['id'], *item) for paw in shizuoka_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in shizuoka_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Yokohama (N2) 24 Paw (193–216), disusun seperti Shizuoka (docs/Rancangan_N2_atum.md).
    yokohama_paws = build_yokohama24(with_sessions=True, assume_clips=True,
                                     prior=[*[p for p in paws if int(p['id'][4:]) >= 49], *okayama_paws, *kobe_paws,
                                            *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws])
    yokohama_ranges = type_ranges('yokohama')
    for paw in yokohama_paws:
        trim_to_ranges(paw, yokohama_ranges, build_max=n2_build_max)
    bad = [(paw['id'], *item) for paw in yokohama_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in yokohama_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Tokyo (N2) 24 Paw (217–240), disusun seperti Yokohama.
    tokyo_paws = build_tokyo24(with_sessions=True, assume_clips=True,
                               prior=[*[p for p in paws if int(p['id'][4:]) >= 49], *okayama_paws, *kobe_paws,
                                      *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws, *yokohama_paws])
    tokyo_ranges = type_ranges('tokyo')
    for paw in tokyo_paws:
        trim_to_ranges(paw, tokyo_ranges, build_max=n2_build_max)
    bad = [(paw['id'], *item) for paw in tokyo_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in tokyo_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    # Sendai (N2) 24 Paw (241–264), disusun seperti Tokyo.
    sendai_paws = build_sendai24(with_sessions=True, assume_clips=True,
                                 prior=[*[p for p in paws if int(p['id'][4:]) >= 49], *okayama_paws, *kobe_paws,
                                        *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws, *yokohama_paws,
                                        *tokyo_paws])
    sendai_ranges = type_ranges('sendai')
    for paw in sendai_paws:
        trim_to_ranges(paw, sendai_ranges, build_max=n2_build_max)
    bad = [(paw['id'], *item) for paw in sendai_paws for item in mislabeled(paw)]
    if bad:
        raise SystemExit('Label pola tidak dipakai kalimatnya:\n' + '\n'.join('  '.join(row) for row in bad))
    for paw in sendai_paws:
        dump(f"{root}/{paw['id']}.json", kartu_pola.apply_paw(paw))
    listen_meanings(root)
    # Indeks ringkas untuk peta dan kata; isi soal lengkap tiap Paw dimuat aplikasi saat dibuka.
    write_paw_index(root)
    write_pattern_uses(root)
    write_pattern_slips(root)
    write_v13_migration(root, [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws, *nagoya_paws])
    # Kobe 24 Paw: kanji juga dibagi 4 per Paw, jadi nomor Paw-nya mengikuti susunan baru.
    kobe_kanji_paw = {c['char']: int(p['id'][4:]) for p in kobe_paws for c in p['carriers']}
    for entry in N4_KOBE_KANJI:
        entry['paw'] = kobe_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    osaka_kanji_paw = {c['char']: int(p['id'][4:]) for p in osaka_paws for c in p['carriers']}
    for entry in N3_OSAKA_KANJI:
        entry['paw'] = osaka_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    kyoto_kanji_paw = {c['char']: int(p['id'][4:]) for p in kyoto_paws for c in p['carriers']}
    for entry in N3_KYOTO_KANJI:
        entry['paw'] = kyoto_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    nagoya_kanji_paw = {c['char']: int(p['id'][4:]) for p in nagoya_paws for c in p['carriers']}
    for entry in N3_NAGOYA_KANJI:
        entry['paw'] = nagoya_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    shizuoka_kanji_paw = {c['char']: int(p['id'][4:]) for p in shizuoka_paws for c in p['carriers']}
    for entry in N2_SHIZUOKA_KANJI:
        entry['paw'] = shizuoka_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    yokohama_kanji_paw = {c['char']: int(p['id'][4:]) for p in yokohama_paws for c in p['carriers']}
    for entry in N2_YOKOHAMA_KANJI:
        entry['paw'] = yokohama_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    tokyo_kanji_paw = {c['char']: int(p['id'][4:]) for p in tokyo_paws for c in p['carriers']}
    for entry in N2_TOKYO_KANJI:
        entry['paw'] = tokyo_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    sendai_kanji_paw = {c['char']: int(p['id'][4:]) for p in sendai_paws for c in p['carriers']}
    for entry in N2_SENDAI_KANJI:
        entry['paw'] = sendai_kanji_paw[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    units, focus, exams, checkpoints, chats, stories = rendered()
    # Kegiatan tambahan tahap Paw untuk N5/N4 (Fukuoka, Hiroshima, Okayama, Kobe) -> 12/12 obrolan & cerita.
    from kegiatan_n5n4 import build_activities as build_n5n4_activities
    n5_kamus, n4_kamus, n5n4_chats, n5n4_stories = build_n5n4_activities([*paws, *okayama_paws, *kobe_paws], root)
    chats += n5n4_chats
    stories += n5n4_stories
    # Osaka tidak punya unit lama: obrolan dan ceritanya langsung tersambung ke Paw (n3/kegiatan_osaka.py).
    osaka_kamus, osaka_chats, osaka_stories = build_osaka_activities([*paws, *okayama_paws, *kobe_paws, *osaka_paws])
    chats += osaka_chats
    stories += osaka_stories
    # Kyoto juga tanpa unit lama, sama seperti Osaka (n3/kegiatan_kyoto.py).
    kyoto_kamus, kyoto_chats, kyoto_stories = build_kyoto_activities(
        [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws])
    chats += kyoto_chats
    stories += kyoto_stories
    # Nagoya juga tanpa unit lama (n3/kegiatan_nagoya.py).
    nagoya_kamus, nagoya_chats, nagoya_stories = build_nagoya_activities(
        [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws, *nagoya_paws])
    chats += nagoya_chats
    stories += nagoya_stories
    # Shizuoka (N2) juga tanpa unit lama (n2/kegiatan_shizuoka.py).
    shizuoka_kamus, shizuoka_chats, shizuoka_stories = build_shizuoka_activities(
        [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws])
    chats += shizuoka_chats
    stories += shizuoka_stories
    # Yokohama (N2) juga tanpa unit lama (n2/kegiatan_yokohama.py).
    yokohama_kamus, yokohama_chats, yokohama_stories = build_yokohama_activities(
        [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws, *yokohama_paws])
    chats += yokohama_chats
    stories += yokohama_stories
    # Tokyo (N2) juga tanpa unit lama (n2/kegiatan_tokyo.py).
    tokyo_kamus, tokyo_chats, tokyo_stories = build_tokyo_activities(
        [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws,
         *yokohama_paws, *tokyo_paws])
    chats += tokyo_chats
    stories += tokyo_stories
    # Sendai (N2) juga tanpa unit lama (n2/kegiatan_sendai.py).
    sendai_kamus, sendai_chats, sendai_stories = build_sendai_activities(
        [*paws, *okayama_paws, *kobe_paws, *osaka_paws, *kyoto_paws, *nagoya_paws, *shizuoka_paws,
         *yokohama_paws, *tokyo_paws, *sendai_paws])
    chats += sendai_chats
    stories += sendai_stories
    kanji_words(units)
    apply_n5_kanji(core.ITEMS, core.en)
    # Untuk kartu N4 Okayama, hanya daftarkan terjemahan Inggris bila teks Indonesia belum ada di kamus core.EN
    # (menghindari bentrok ejaan minor dengan kamus lama seperti "dekat": "near, nearby" vs "near").
    # Okayama 24 Paw: kanji lama dibagi 4 per Paw, jadi nomor Paw-nya mengikuti susunan baru.
    for entry in N4_OKAYAMA_KANJI:
        entry['paw'] = OKAYAMA24_KANJI_PAW[entry['char']]
        entry['pawId'] = f"paw-{entry['paw']:02d}"
    apply_n4_okayama_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v), offset=100)
    apply_n4_kobe_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v), offset=100 + len(N4_OKAYAMA_KANJI))
    apply_n3_osaka_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                         offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI))
    apply_n3_kyoto_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                         offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI) + len(N3_OSAKA_KANJI))
    apply_n3_nagoya_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                          offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI) + len(N3_OSAKA_KANJI)
                          + len(N3_KYOTO_KANJI))
    apply_n2_shizuoka_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                            offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI) + len(N3_OSAKA_KANJI)
                            + len(N3_KYOTO_KANJI) + len(N3_NAGOYA_KANJI))
    apply_n2_yokohama_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                            offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI) + len(N3_OSAKA_KANJI)
                            + len(N3_KYOTO_KANJI) + len(N3_NAGOYA_KANJI) + len(N2_SHIZUOKA_KANJI))
    apply_n2_tokyo_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                         offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI) + len(N3_OSAKA_KANJI)
                         + len(N3_KYOTO_KANJI) + len(N3_NAGOYA_KANJI) + len(N2_SHIZUOKA_KANJI)
                         + len(N2_YOKOHAMA_KANJI))
    apply_n2_sendai_kanji(core.ITEMS, lambda k, v: core.EN.setdefault(k, v),
                          offset=100 + len(N4_OKAYAMA_KANJI) + len(N4_KOBE_KANJI) + len(N3_OSAKA_KANJI)
                          + len(N3_KYOTO_KANJI) + len(N3_NAGOYA_KANJI) + len(N2_SHIZUOKA_KANJI)
                          + len(N2_YOKOHAMA_KANJI) + len(N2_TOKYO_KANJI))
    letters_data = letters.compile_letters(units)
    letters_data['letters'] += letters.compile_paw_letters(n5_kamus, city='n5')
    letters_data['letters'] += letters.compile_paw_letters(n4_kamus, city='n4')
    letters_data['letters'] += letters.compile_paw_letters(osaka_kamus)
    letters_data['letters'] += letters.compile_paw_letters(kyoto_kamus, city='kyoto')
    letters_data['letters'] += letters.compile_paw_letters(nagoya_kamus, city='nagoya')
    letters_data['letters'] += letters.compile_paw_letters(shizuoka_kamus, city='shizuoka')
    letters_data['letters'] += letters.compile_paw_letters(yokohama_kamus, city='yokohama')
    letters_data['letters'] += letters.compile_paw_letters(tokyo_kamus, city='tokyo')
    letters_data['letters'] += letters.compile_paw_letters(sendai_kamus, city='sendai')
    letter_ids = [lt['id'] for lt in letters_data['letters']]
    if len(set(letter_ids)) != len(letter_ids):
        dup = sorted({i for i in letter_ids if letter_ids.count(i) > 1})
        raise SystemExit(f'id surat kembar: {", ".join(dup)}')
    if core.KANJI_CARRY:
        last = core.UNITS[-1]
        core.UNIT_KANJI[last] += core.KANJI_CARRY
        core.UNIT_ITEMS[last] = list(dict.fromkeys(core.UNIT_ITEMS[last] + core.KANJI_CARRY))
    # Kanji urut per unit sesuai urutan belajarnya (UNIT_KANJI), sisanya tetap urutan definisi.
    kanji_order = [k for uid in core.UNITS for k in core.UNIT_KANJI.get(uid, [])]
    kanji_order += [k for k, i in core.ITEMS.items() if i['type'] == 'kanji' and k not in kanji_order]
    items = (core.KANA_ITEMS + [i for i in core.ITEMS.values() if i['type'] != 'kanji']
             + [core.ITEMS[k] for k in kanji_order])
    # Perbaikan butir: pisahkan ejaan homograf おきます (起きます vs 置きます), kana murni pada audioText pattern:ichiban,
    # dan pisahkan kunci arti kanji N3 yang bentrok dengan arti umum di kamus en.json.
    for item in items:
        if item['id'] == 'vocab:okimasu-put' and item.get('jp') == 'おきます':
            item['jp'] = '置きます'
        elif item['id'] == 'pattern:ichiban' and item.get('audioText') == 'くだもので何がいちばんすきですか':
            item['audioText'] = 'くだものでなにがいちばんすきですか'
        elif item['id'] == 'kanji:深':
            item['meaning'] = 'dalam (kedalaman)'
            if item.get('carrier'):
                item['carrier'] = {**item['carrier'], 'meaning': 'dalam (kedalaman)'}
            if item.get('words'):
                item['words'] = [{**w, 'meaning': 'dalam (kedalaman)'} if w.get('jp') == '深い' else w
                                 for w in item['words']]
        elif item['id'] == 'kanji:娘':
            item['meaning'] = 'anak perempuan (putri)'
            if item.get('carrier'):
                item['carrier'] = {**item['carrier'], 'meaning': 'anak perempuan (putri)'}
            if item.get('words'):
                item['words'] = [{**w, 'meaning': 'anak perempuan (putri)'} if w.get('jp') == '娘' else w
                                 for w in item['words']]
        elif item['id'] == 'kanji:庭':
            item['meaning'] = 'halaman'
            if item.get('carrier'):
                item['carrier'] = {**item['carrier'], 'meaning': 'halaman'}
            if item.get('words'):
                item['words'] = [{**w, 'meaning': 'halaman'} if w.get('jp') == '庭' else w
                                 for w in item['words']]
        elif item['id'] == 'kanji:輸' and item.get('meaning') == 'mengangkut':
            item['meaning'] = 'mengangkut (transportasi)'
    dump(f'{root}/items.json', items)
    dump(f'{root}/kana-stage.json', WORD_BANKS)
    dump(f'{root}/kana-loanwords.json', {'maxMora': MAX_MORA, 'words': FAMILIAR_LOANWORDS})

    # Butir kata dari surat (へ, より) tidak menggantikan petunjuk ketuk partikel yang sama di pelajaran.
    item_jp = {i['jp'] for i in core.ITEMS.values() if i['type'] == 'vocab' and not i.get('letter')}
    glossary = []
    for jp, e in core.DICT.items():
        if not e['gloss'] or jp in item_jp or (jp not in core.USED_TOKENS and jp not in core.ALWAYS_GLOSS):
            continue
        # Jangan pernah masukkan entri hiragana murni yang bacaannya berbeda dari tulisannya (mis. し -> よん).
        if all('\u3040' <= c <= '\u309f' for c in jp) and e['kana'] != jp:
            continue
        entry = {'jp': jp}
        if e['kana'] != jp:
            entry['kana'] = e['kana']
        entry['romaji'] = e['romaji']
        entry['meaning'] = e['meaning']
        if e.get('kanji_form'):
            entry['form'] = True
        glossary.append(entry)
    known_words = {i.get('kanji') or i['jp'] for i in core.ITEMS.values()} | {entry['jp'] for entry in glossary}
    for entry in N5_KANJI:
        carrier = entry['carrier']
        if carrier['jp'] not in known_words:
            kana = carrier['kana'].split('、')[0]
            glossary.append({**carrier, 'kana': kana, 'romaji': core.romaji_of(kana)})
            known_words.add(carrier['jp'])
    for entry in [*N4_OKAYAMA_KANJI, *N4_KOBE_KANJI, *N3_OSAKA_KANJI, *N3_KYOTO_KANJI, *N3_NAGOYA_KANJI,
                  *N2_SHIZUOKA_KANJI, *N2_YOKOHAMA_KANJI, *N2_TOKYO_KANJI, *N2_SENDAI_KANJI]:
        carrier = entry['carrier']
        if carrier['jp'] not in known_words:
            kana = carrier['kana'].split('、')[0]
            glossary.append({
                'jp': carrier['jp'],
                'kana': kana,
                'romaji': core.romaji_of(kana),
                'meaning': carrier['meaning'],
            })
            known_words.add(carrier['jp'])
    # G45: ejaan berkanji kata Paw yang dipakai di kalimat, dengan bacaan kana katanya.
    read_words = {entry['jp'] for entry in glossary} | {
        form for i in core.ITEMS.values() if i['type'] == 'vocab' and not i.get('letter')
        for form in [i['jp'], i.get('kanji')] if form}
    for spelling, readings in ejaan.USED.items():
        # Kanji berbacaan ganda (時 じ/とき) tidak diberi entri tunggal; bacaannya dari entri gabungan (時、, 何です).
        if spelling in read_words or spelling in ejaan.DEFAULT_READING or not any('\u4e00' <= c <= '\u9fff' for c in spelling):
            continue
        kana, entry = next(iter(readings.items()))
        gloss = {'jp': spelling, 'kana': kana, 'romaji': core.romaji_of(kana.rstrip('、。？！')),
                 'meaning': entry['meaning']['id']}
        if entry['meaning'].get('en'):
            core.EN.setdefault(entry['meaning']['id'], entry['meaning']['en'])
        if len(spelling) > 1:
            gloss['form'] = True
        glossary.append(gloss)
        read_words.add(spelling)
    # Kata Paw, potongan pola, dan nama di obrolan, cerita, dan surat Osaka (tanpa unit lama, jadi tanpa butir unit).
    shown = read_words | {i['jp'] for i in core.ITEMS.values() if i['type'] == 'kanji'}
    for kamus in (n5_kamus, n4_kamus, osaka_kamus, kyoto_kamus, nagoya_kamus, shizuoka_kamus, yokohama_kamus, tokyo_kamus, sendai_kamus):
        for jp in sorted(kamus.gloss):
            if jp not in shown and not ejaan.DEFAULT_READING.get(jp):
                glossary.append(kamus.gloss[jp])
                shown.add(jp)
    # Bacaan tak beraturan penting untuk furigana dan kanaOf (四月/七月/九月/今夜/今朝).
    _EXTRA_GLOSS = [
        ('四月', 'しがつ', 'shigatsu', 'April', 'April'),
        ('七月', 'しちがつ', 'shichigatsu', 'Juli', 'July'),
        ('九月', 'くがつ', 'kugatsu', 'September', 'September'),
        ('今夜', 'こんや', "kon'ya", 'malam ini', 'tonight'),
        ('今朝', 'けさ', 'kesa', 'tadi pagi', 'this morning'),
        # Bentuk yang tanpa entri sendiri terbaca salah per kanji (何時まで なにじまで, 白桃 しろもも). Dijaga
        # tools/voice/bacaan.py.
        ('何時まで', 'なんじまで', 'nanji made', 'sampai jam berapa', 'until what time'),
        ('何時までですか', 'なんじまでですか', 'nanji made desu ka', 'sampai jam berapa', 'until what time'),
        ('何の', 'なんの', 'nan no', 'apa, tentang apa', 'what, about what'),
        ('何のために', 'なんのために', 'nan no tame ni', 'untuk apa', 'what for'),
        ('その日', 'そのひ', 'sono hi', 'hari itu', 'that day'),
        ('その人', 'そのひと', 'sono hito', 'orang itu', 'that person'),
        ('雨の日', 'あめのひ', 'ame no hi', 'hari hujan', 'a rainy day'),
        ('ねびきの日', 'ねびきのひ', 'nebiki no hi', 'hari diskon', 'a sale day'),
        ('出し方', 'だしかた', 'dashikata', 'cara membuang', 'how to put out'),
        ('迷った', 'まよった', 'mayotta', 'tersesat (lampau)', 'got lost'),
        ('遠すぎます', 'とおすぎます', 'tōsugimasu', 'terlalu jauh', 'is too far'),
        ('乗らせますか', 'のらせますか', 'norasemasu ka', 'menyuruh naik?', 'do you make someone ride?'),
        ('乗った', 'のった', 'notta', 'naik (lampau)', 'got on'),
        ('飲ませて', 'のませて', 'nomasete', 'membiarkan minum', 'letting drink'),
        ('落としました', 'おとしました', 'otoshimashita', 'menjatuhkan (lampau)', 'dropped'),
        ('白桃', 'はくとう', 'hakutō', 'persik putih', 'white peach'),
        ('甘すぎた', 'あますぎた', 'amasugita', 'terlalu manis (lampau)', 'was too sweet'),
        ('甘そうです', 'あまそうです', 'amasō desu', 'kelihatannya manis', 'looks sweet'),
        ('この箱', 'このはこ', 'kono hako', 'kotak ini', 'this box'),
        ('重すぎます', 'おもすぎます', 'omosugimasu', 'terlalu berat', 'is too heavy'),
        ('重すぎる', 'おもすぎる', 'omosugiru', 'terlalu berat', 'too heavy'),
        ('軽すぎます', 'かるすぎます', 'karusugimasu', 'terlalu ringan', 'is too light'),
        ('降られて', 'ふられて', 'furarete', 'kehujanan', 'getting rained on'),
        ('降りそうでした', 'ふりそうでした', 'furisō deshita', 'kelihatannya akan hujan (lampau)', 'looked like rain'),
        ('褒めました', 'ほめました', 'homemashita', 'memuji (lampau)', 'praised'),
        ('帰らせました', 'かえらせました', 'kaerasemashita', 'menyuruh pulang (lampau)', 'made someone go home'),
        ('新幹線', 'しんかんせん', 'shinkansen', 'Shinkansen', 'Shinkansen'),
        ('召し上がりますか', 'めしあがりますか', 'meshiagarimasu ka', 'apakah berkenan makan atau minum?', 'would you like to have some?'),
        ('座りなさい', 'すわりなさい', 'suwarinasai', 'duduklah', 'sit down'),
        ('入りません', 'はいりません', 'hairimasen', 'tidak masuk', 'do not enter'),
        ('止まりません', 'とまりません', 'tomarimasen', 'tidak berhenti', 'does not stop'),
        ('増えませんでした', 'ふえませんでした', 'fuemasendeshita', 'tidak bertambah (lampau)', 'did not increase'),
        ('降りながら', 'おりながら', 'orinagara', 'sambil turun', 'while going down'),
        ('降っていません', 'ふっていません', 'futte imasen', 'tidak sedang hujan', 'is not raining'),
        ('思いません', 'おもいません', 'omoimasen', 'tidak berpikir', 'do not think'),
        ('着きません', 'つきません', 'tsukimasen', 'tidak tiba', 'do not arrive'),
        ('降っていました', 'ふっていました', 'futte imashita', 'sedang hujan (lampau)', 'was raining'),
        ('増えます', 'ふえます', 'fuemasu', 'bertambah', 'increase'),
        ('出る時', 'でるとき', 'deru toki', 'saat keluar', 'when leaving'),
        ('帰る時', 'かえるとき', 'kaeru toki', 'saat pulang', 'when going home'),
        ('さびしい時', 'さびしいとき', 'sabishii toki', 'saat kesepian', 'when feeling lonely'),
        ('瀬戸大橋', 'せとおおはし', 'Seto Ōhashi', 'Jembatan Besar Seto', 'Great Seto Bridge'),
        ('大原美術館', 'おおはらびじゅつかん', 'Ōhara Bijutsukan', 'Museum Seni Ohara', 'Ohara Museum of Art'),
        ('持ちやすい方', 'もちやすいほう', 'mochiyasui hō', 'yang lebih mudah dibawa', 'the easier one to carry'),
        ('持ちにくい方', 'もちにくいほう', 'mochinikui hō', 'yang lebih sulit dibawa', 'the harder one to carry'),
        ('重い方', 'おもいほう', 'omoi hō', 'yang lebih berat', 'the heavier one'),
        ('褒めて', 'ほめて', 'homete', 'memuji', 'praise'),
        ('帰られました', 'かえられました', 'kaeraremashita', 'pulang (hormat, lampau)', 'went home (polite)'),
        ('電気をつけるべき', 'でんきをつけるべき', 'denki o tsukeru beki', 'seharusnya menyalakan lampu', 'should turn on the light'),
    ]
    existing_jp = {g.get('jp') for g in glossary}
    # Kata di contoh penjelasan pola (kartu pola dan Lihat pola). `display`: hanya untuk furigana, tidak ikut memotong
    # teks suara, supaya rekaman suara pelan yang sudah diperiksa tidak berubah.
    _NOTE_GLOSS = [
        ('嫌いな', 'きらいな', 'kiraina', 'yang tidak disukai', 'disliked'),
        ('何だった', 'なんだった', 'nan datta', 'apa (lampau)', 'what was'),
        ('怖がる', 'こわがる', 'kowagaru', 'merasa takut', 'be scared'),
        ('日によって', 'ひによって', 'hi ni yotte', 'tergantung harinya', 'depending on the day'),
        ('優しい', 'やさしい', 'yasashii', 'baik hati, lembut', 'kind, gentle'),
        ('連絡', 'れんらく', 'renraku', 'kabar, kontak', 'word, contact'),
        ('急がない', 'いそがない', 'isoganai', 'tidak buru-buru', 'do not hurry'),
        ('始めた', 'はじめた', 'hajimeta', 'memulai (lampau)', 'start (something) (past)'),
        ('以来', 'いらい', 'irai', 'sejak saat itu', 'since then'),
        ('払わず', 'はらわず', 'harawazu', 'tanpa membayar', 'without paying'),
        ('払って', 'はらって', 'haratte', 'membayar (bentuk て)', 'paying'),
        ('若者', 'わかもの', 'wakamono', 'anak muda', 'young people'),
        ('飲めば', 'のめば', 'nomeba', 'kalau minum', 'if you drink'),
        ('年をとる', 'としをとる', 'toshi o toru', 'bertambah usia', 'get older'),
        ('三日間', 'みっかかん', 'mikkakan', 'selama tiga hari', 'for three days'),
        ('使いきる', 'つかいきる', 'tsukaikiru', 'memakai sampai habis', 'use up'),
        ('疲れきる', 'つかれきる', 'tsukarekiru', 'lelah sekali', 'be worn out'),
        ('上る', 'のぼる', 'noboru', 'naik (ke atas)', 'go up'),
        ('気がする', 'きがする', 'ki ga suru', 'rasanya, merasa', 'feel like'),
        ('洪水', 'こうずい', 'kōzui', 'banjir', 'flood'),
        ('風邪ぎみ', 'かぜぎみ', 'kaze gimi', 'agak masuk angin', 'slightly under the weather'),
        ('話しあう', 'はなしあう', 'hanashiau', 'saling bicara, berunding', 'talk it over'),
        ('年齢', 'ねんれい', 'nenrei', 'usia', 'age'),
        ('面接', 'めんせつ', 'mensetsu', 'wawancara kerja', 'job interview'),
        ('飛ぶ', 'とぶ', 'tobu', 'terbang, melompat', 'fly, jump'),
        ('飛びこむ', 'とびこむ', 'tobikomu', 'melompat ke dalam', 'jump in'),
        ('遅れかねない', 'おくれかねない', 'okurekanenai', 'bisa-bisa terlambat', 'might be late'),
        ('転ぶ', 'ころぶ', 'korobu', 'jatuh (tersandung)', 'fall over'),
        ('鍵をかけた', 'かぎをかけた', 'kagi o kaketa', 'mengunci (lampau)', 'locked'),
        ('缶なら', 'かんなら', 'kan nara', 'kalau kaleng', 'if it is a can'),
        ('働けば', 'はたらけば', 'hatarakeba', 'kalau bekerja', 'if you work'),
        ('勝って', 'かって', 'katte', 'menang (bentuk て)', 'winning'),
        ('降りおくれる', 'おりおくれる', 'oriokureru', 'terlambat turun', 'miss getting off'),
        ('起きてから', 'おきてから', 'okite kara', 'setelah terjadi', 'after it happens'),
        ('直さない', 'なおさない', 'naosanai', 'tidak memperbaiki', 'do not fix'),
        ('二日という', 'ふつかという', 'futsuka to iu', 'yang dua hari', 'of two days'),
        ('早ければ', 'はやければ', 'hayakereba', 'kalau cepat', 'if it is early'),
        ('悲しくて', 'かなしくて', 'kanashikute', 'sedih (bentuk て)', 'sad and'),
        ('望んで', 'のぞんで', 'nozonde', 'berharap (bentuk て)', 'wishing'),
        ('変えず', 'かえず', 'kaezu', 'tanpa mengubah', 'without changing'),
        ('知りつつ', 'しりつつ', 'shiritsutsu', 'sambil tahu', 'while knowing'),
        ('書こう', 'かこう', 'kakō', 'mau menulis', 'try to write'),
        ('書けない', 'かけない', 'kakenai', 'tidak bisa menulis', "can't write"),
        ('数えきれない', 'かぞえきれない', 'kazoekirenai', 'tak terhitung', 'countless'),
        ('楽しげ', 'たのしげ', 'tanoshige', 'kelihatan senang', 'looking happy'),
        ('撮る', 'とる', 'toru', 'memotret', 'take a photo'),
        ('実力', 'じつりょく', 'jitsuryoku', 'kemampuan nyata', 'real ability'),
        ('着かないか', 'つかないか', 'tsukanai ka', 'belum juga tiba', 'not yet arrived'),
        ('降っては', 'ふっては', 'futte wa', 'kalau turun (hujan)', 'if it rains'),
        ('守りとおす', 'まもりとおす', 'mamoritōsu', 'menjaga sampai akhir', 'protect to the end'),
        ('十人', 'じゅうにん', 'jūnin', 'sepuluh orang', 'ten people'),
        ('壊して', 'こわして', 'kowashite', 'merusak (bentuk て)', 'breaking'),
        ('知っていません', 'しっていません', 'shitte imasen', 'tidak tahu (keadaan)', 'am not knowing'),
        ('集める事', 'あつめること', 'atsumeru koto', 'mengumpulkan (hal)', 'collecting'),
        ('雨の時', 'あめのとき', 'ame no toki', 'saat hujan', 'when it rains'),
        ('褒めます', 'ほめます', 'homemasu', 'memuji', 'praise'),
        ('運ばせます', 'はこばせます', 'hakobasemasu', 'menyuruh membawa', 'make someone carry'),
        ('選びます', 'えらびます', 'erabimasu', 'memilih', 'choose, select'),
        ('買わない', 'かわない', 'kawanai', 'tidak membeli', "don't buy"),
        ('買わずに', 'かわずに', 'kawazu ni', 'tanpa membeli', 'without buying'),
        ('疲れぎみ', 'つかれぎみ', 'tsukare gimi', 'agak lelah', 'a little tired'),
        ('疲れている', 'つかれている', 'tsukarete iru', 'sedang lelah', 'be tired'),
        ('降って', 'ふって', 'futte', 'turun (hujan)', 'raining'),
        ('客として', 'きゃくとして', 'kyaku to shite', 'sebagai tamu', 'as a guest'),
    ]
    for jp, kana, romaji, mid, men in _EXTRA_GLOSS:
        if jp not in existing_jp:
            glossary.append({'jp': jp, 'kana': kana, 'romaji': romaji, 'meaning': mid})
            existing_jp.add(jp)
        core.EN.setdefault(mid, men)
    for jp, kana, romaji, mid, men in _NOTE_GLOSS:
        if jp not in existing_jp:
            glossary.append({'jp': jp, 'kana': kana, 'romaji': romaji, 'meaning': mid, 'display': True})
            existing_jp.add(jp)
        core.EN.setdefault(mid, men)
    _GLOSS_MEANING_FIX = {
        '深い': 'dalam (kedalaman)',
        '娘': 'anak perempuan (putri)',
        'お持ちしましょうか': 'bagaimana kalau saya membawakan?',
        '手伝わせました': 'menyuruh membantu (lampau)',
        '上手に': 'dengan mahir',
        '森': 'hutan',
    }
    _ROMAJI_FIX = {
        '時は': 'tokiwa',
        'いじょうは': 'ijōwa',
        'というのは': 'toiunowa',
        'とは': 'towa',
        'わけにはいきません': 'wakeniwaikimasen',
        'どこへ': 'dokoe',
        'ところへ': 'tokoroe',
        'お送りします': 'ookurishimasu',
        'ならでは': 'naradewa',
        'ならではの': 'naradewano',
        'をぬきにしては': 'onukinishitewa',
        'かぎりでは': 'kagiridewa',
        'にかけては': 'nikaketewa',
        'うえは': 'uewa',
        'としては': 'toshitewa',
        'のうえでは': 'nouedewa',
        'ということは': 'toiukotowa',
        'というものは': 'toiumonowa',
        'となっては': 'tonattewa',
        'にいたっては': 'niitattewa',
        'ぬきでは': 'nukidewa',
        'ようでは': 'yōdewa',
        'てからではおそいです': 'tekaradewaosoidesu',
        'おどろかせずにはおきません': 'odorokasezuniwaokimasen',
        'ことにはなりません': 'kotoniwanarimasen',
        'とはいえ': 'towaie',
        'にはおよばない': 'niwaoyobanai',
        'にはおよびません': 'niwaoyobimasen',
    }
    for g in glossary:
        jp = g.get('jp')
        if jp in _GLOSS_MEANING_FIX:
            g['meaning'] = _GLOSS_MEANING_FIX[jp]
        if jp in _ROMAJI_FIX:
            g['romaji'] = _ROMAJI_FIX[jp]
        elif g.get('romaji', '').endswith('、'):
            g['romaji'] = g['romaji'].rstrip('、')
    # Entri yang dipakai Paw 1 sampai 168 tetapi asalnya dari naskah N2: isinya tetap walau naskah N2 berubah.
    with open(f'{os.path.dirname(os.path.abspath(__file__))}/glosarium_tetap.json') as f:
        kept = json.load(f)
    fixed = {entry['jp']: entry for entry in kept['entri']}
    for meaning, english in kept['en'].items():
        core.EN.setdefault(meaning, english)
    glossary = [fixed.pop(g['jp'], g) for g in glossary] + list(fixed.values())
    # Saring ulang entri hiragana murni yang bacaannya berbeda dari tulisannya (mis. し -> よん dari kamus.gloss).
    glossary = [
        g for g in glossary
        if not (g.get('jp') and all('\u3040' <= c <= '\u309f' for c in g['jp'])
                and g.get('kana') and g['kana'] != g['jp'])
    ]
    dump(f'{root}/glossary.json', glossary)

    units_dir = f'{root}/units'
    keep = set()
    for uid, data in units.items():
        dump(f'{units_dir}/{uid}.json', data)
        keep.add(f'{uid}.json')
    for data, _ in focus:
        dump(f'{units_dir}/{data["id"]}.json', data)
        keep.add(f'{data["id"]}.json')
    for name in os.listdir(units_dir):
        if name not in keep:
            os.remove(f'{units_dir}/{name}')

    exams_dir = f'{root}/exams'
    for name in os.listdir(exams_dir):
        os.remove(f'{exams_dir}/{name}')
    for exam_id, data in exams.items():
        dump(f'{exams_dir}/{exam_id}.json', data)
    ticket_kobe = build_ticket_kobe()
    # Tag kata di spesifikasi tiket ditulis sebagai vocab:<kunci>; app mengenal kata Paw sebagai vocab:<paw>:<kunci>
    # (Paw yang mengenalkannya), jadi tagnya diubah ke id itu supaya jawaban tiket memperbarui SRS kata tersebut.
    home = {}
    for paw in [*paws, *okayama_paws]:
        for word in paw['words']:
            home.setdefault(word['key'], paw['id'])
    for question in ticket_kobe['questions']:
        question['items'] = [
            f"vocab:{home[item[6:]]}:{item[6:]}" if item.startswith('vocab:') and item[6:] in home else item
            for item in question.get('items', [])
        ]
    dump(f"{root}/{ticket_kobe['id']}.json", ticket_kobe)
    ticket_osaka = build_ticket_osaka(osaka_kamus)
    dump(f"{root}/{ticket_osaka['id']}.json", ticket_osaka)
    ticket_kyoto = build_ticket_kyoto(osaka_kamus)
    dump(f"{root}/{ticket_kyoto['id']}.json", ticket_kyoto)
    ticket_nagoya = build_ticket_nagoya(kyoto_kamus)
    dump(f"{root}/{ticket_nagoya['id']}.json", ticket_nagoya)
    ticket_shizuoka = build_ticket_shizuoka(nagoya_kamus)
    dump(f"{root}/{ticket_shizuoka['id']}.json", ticket_shizuoka)
    ticket_yokohama = build_ticket_yokohama(shizuoka_kamus)
    dump(f"{root}/{ticket_yokohama['id']}.json", ticket_yokohama)
    ticket_tokyo = build_ticket_tokyo(yokohama_kamus)
    dump(f"{root}/{ticket_tokyo['id']}.json", ticket_tokyo)
    ticket_sendai = build_ticket_sendai(tokyo_kamus)
    dump(f"{root}/{ticket_sendai['id']}.json", ticket_sendai)

    placement = json.load(open(f'{root}/placement.json'))
    placement['kosakata'] = checkpoints
    dump(f'{root}/placement.json', placement)

    stages = []
    for sid in [sid for cid in core.CITIES for sid in core.CITY_STAGES[cid]]:
        cid, number = core.STAGE_CITY[sid], core.stage_number(sid)
        title, summary, badge = core.STAGE_META[sid]
        level = JLPT_LEVELS[cid]
        entry = {'id': sid, 'city': cid, 'number': number, 'level': level, 'title': title}
        if f'tahap-{sid}-ujian' in core.OUT['exams']:
            city_final = sid == core.CITY_STAGES[cid][-1]
            exam_title = f'Ujian {core.CITIES[cid]["name"]}' if city_final else f'Ujian Tahap {number}'
            core.en(exam_title, f'{core.CITIES[cid]["name"]} exam' if city_final else f'Stage {number} exam')
            entry['exam'] = {'id': f'tahap-{sid}-ujian', 'title': exam_title, 'badge': badge}
        entry['summary'] = summary
        if core.KANJI_START in core.STAGES.get(sid, []) and stages and 'exam' in stages[-1]:
            # Gerbang kana: tahap tempat kanji dimulai baru terbuka setelah ujian tahap sebelumnya lulus.
            entry['kanaGate'] = stages[-1]['exam']['id']
        entry['units'] = [unit_meta(uid, i + 1) for i, uid in enumerate(core.STAGES.get(sid, []))]
        stages.append(entry)
    cities = [{**meta, 'jlptLevel': JLPT_LEVELS[cid], 'stages': core.CITY_STAGES[cid]} for cid, meta in core.CITIES.items()]
    dump(f'{root}/stages.json', {'contentVersion': CONTENT_VERSION, 'cities': cities, 'stages': stages,
                                 'focus': [meta for _, meta in core.OUT['focus']]})

    for uid in core.UNITS:
        n = core.unit_number(uid)
        core.en(f'Ulangan unit {n}', f'Unit {n} review')

    # Papan kota untuk soal baca papan di tab Huruf; kanjinya harus butir kanji.
    for sg in core.SIGNS:
        chars = core.KANJI_RE.findall(sg['jp'])
        missing = [c for c in chars if f'kanji:{c}' not in core.ITEMS]
        if missing:
            raise SystemExit(f'papan {sg["jp"]}: kanji {missing} belum diajarkan')
        sg['kanji'] = [f'kanji:{c}' for c in chars]
    dump(f'{root}/signs.json', {'signs': core.SIGNS})

    # Cerita bergambar, satu per unit (tugas 22).
    dump(f'{root}/stories.json', {'stories': stories})

    # Naskah obrolan kucing, satu per unit.
    dump(f'{root}/chats.json', {'chats': chats})
    # Daftar unit yang punya naskah obrolan, kecil supaya bisa dimuat langsung oleh nextChat.
    dump(f'{root}/chat-units.json', {'units': [c['unit'] for c in chats]})

    migration_table(root, 'fukuoka', 'fukuoka-v10.json', r'k1-u\d+',
                    'Butir per unit Fukuoka lama (k1-u*) dan baru (f-u*), untuk remapFukuoka (langkah R4). '
                    'Kata koleksi tidak dihitung sebagai butir yang diajarkan.', BADGES_NEW)
    migration_table(root, 'hiroshima', 'hiroshima-v11.json', r'u\d+b?',
                    'Butir per unit Hiroshima lama (u3 sampai u16) dan baru (h-u*), untuk remapHiroshima '
                    '(docs/arsip/Pemetaan_Hiroshima_atum.md bagian 8). Kata koleksi tidak dihitung sebagai butir yang '
                    'diajarkan. Id tahap tetap, lencana tidak berubah.', {})

    # Simulasi N5, N4, N3, dan N2 (Rancangan Ujian): dibaca dari paw-*.json yang baru ditulis di atas.
    n5exam.write(root)
    n4exam.write(root)
    n3exam.write(root)
    n2exam.write(root)
    jft.write(root)
    jftsim.write(root)
    # Paket Kotoba N3 tematik (Tab Kata + SRS, lazy) ditulis sebelum latsol agar Latsol N3 dapat memakainya.
    kotoba_n3.write(root, core.EN)
    # Latihan soal JLPT N5, N4, N3, dan N2: bank soal per jenis, penjelasan Inggrisnya masuk kamus di bawah.
    latsol.write(root, core.EN)

    # Surat dari kucing teman (Tegami), satu per tahap pemicu.
    dump(f'{root}/letters.json', letters_data)

    # Koreksi terjemahan Inggris untuk kebocoran KANJIDIC2, tabrakan arti, kala latsol, dan tanda baca.
    core.EN.update({
        'dalam (kedalaman)': 'deep',
        'anak perempuan (putri)': 'daughter',
        'mengangkut (transportasi)': 'transport',
        'bagaimana kalau saya membawakan?': 'shall I carry it for you?',
        'menyuruh membantu (lampau)': 'made (someone) help',
        'dengan mahir': 'skillfully, well',
        'ibu kota': 'capital',
        'menumpuk': 'pile up, accumulate',
        'melewati; mengelola': 'pass through; manage',
        'semangat; teliti': 'spirit; refined, detailed',
        'matahari': 'sun, sunshine',
        'gerbang': 'gate',
        'leher': 'neck',
        'harapan': 'hope, expectation',
        'tidur; mengantuk': 'sleep; sleepy',
        'tali; awal': 'cord; together, beginning',
        'ingin': 'want, desire',
        'mengalir; arus': 'flow; current',
        'mengubah; lagi': 'renew, change; again',
        'sisa; lebih': 'remainder; surplus',
        'ada; berada': 'exist, be located',
        'selesai; ekonomi': 'finish, settle; economy',
        'hormat (awalan)': 'honorific (prefix)',
        'waspada; polisi': 'guard, warn; police',
        'sembuh; memerintah': 'heal, cure; govern',
        'membagi; mengantar': 'distribute; deliver',
        'beras': 'rice',
        'kebetulan': 'by chance, coincidence',
        'kedua; dua-duanya': 'both',
        'Tiongkok (Han)': 'China (Han)',
        'damai; Jepang': 'harmony, peace; Japanese',
        'Inggris; unggul': 'English; outstanding',
        'kuil Buddha': 'Buddhist temple',
        'memberi': 'give',
        'meninggal': 'pass away, die',
        'mirip': 'resemble, be similar',
        'malu': 'embarrassed, shy',
        'daun': 'leaf',
        'gigi': 'tooth',
        'burung': 'bird',
        'dia (laki-laki)': 'he, him',
        'raja': 'king',
        'setuju': 'agree, approve',
        'sama': 'same',
        'sedih': 'sad',
        'miskin': 'poor',
        'menang': 'win',
        'menjawab': 'answer, reply',
        'membesarkan': 'raise, bring up',
        'musim': 'season',
        'cangkir; gelas': 'cup, glass',
        'Ramennya enak.': 'The ramen is delicious.',
        'Ya, saya makan.': 'Yes, I eat it.',
        'Teh saja.': 'Just tea.',
        'Tidak, tidak bisa.': "No, I can't.",
        'Iya, senggang.': "Yeah, I'm free.",
        'Barang ini besar, ya.': "This bag is big, isn't it?",
        'Kue ini besar, ya.': "This cake is big, isn't it?",
        'Festivalnya ramai, ya.': "The festival is lively, isn't it?",
        'Stasiunnya besar, ya.': "It's a big station, isn't it?",
        'memang, ternyata; nggak jadi': 'as expected, after all; never mind',
        'okonomiyaki Hiroshima enak ya': "Hiroshima okonomiyaki is delicious, isn't it",
        'Petugas menulis "15.00" di kertas. Temanmu bertanya:':
            'The clerk writes "15:00" on paper. Your friend asks:',
        'Tiket yang belum dibeli': 'Tickets not yet bought',
        'つかわないで ditulis 使わないで, artinya “jangan memakai”.':
            'つかわないで is written 使わないで and means “don’t use”.',
        '使わないで dibaca つかわないで, artinya “jangan memakai”.':
            '使わないで is read つかわないで and means “don’t use”.',
        'Pakai 〜ことに di awal kalimat untuk perasaanmu tentang hal yang akan diceritakan. '
        'Artinya: Yang bikin kaget, ada maiko di ruang tatami tamu.':
            'Use 〜ことに at the start of a sentence for how you feel about what follows. '
            'It means: To my surprise, there was a maiko in the tatami room.',
        'Penontonnya banyak sekali, jalan pun tidak bisa.':
            'There are so many spectators that I cannot even walk.',
        'Justru di hari saya buru-buru, keretanya terlambat.':
            "Of all days, the train was late when I was in a hurry.",
        'Pakai Nをけいきに untuk menjadikan suatu kejadian sebagai titik balik perubahan besar. '
        'Artinya: Berawal dari perdagangan, Yokohama berubah besar.':
            'Use Nをけいきに when an event serves as a turning point for a major change. '
            'It means: With trade as a catalyst, Yokohama changed greatly.',
        'Dilihat dari orang asing, undang-undang Jepang itu menarik.':
            "From a foreigner's view, Japanese law is interesting.",
        'Pakai Nからみれば untuk menilai suatu hal bila dilihat dari sudut pandang N. '
        'Artinya: Dilihat dari orang asing, undang-undang Jepang itu menarik.':
            "Use Nからみれば to evaluate something when viewed from N's perspective. "
            "It means: From a foreigner's view, Japanese law is interesting.",
        'Pakai Nしだいで untuk bilang hasil akhirnya bergantung sepenuhnya pada faktor N. '
        'Artinya: Tergantung usaha semua orang, lingkungan bisa jadi bersih.':
            'Use Nしだいで to say the final outcome depends entirely on factor N. '
            "It means: Depending on everyone's effort, the environment gets clean.",
        'Pakai Nにしたら untuk membayangkan perasaan atau pandangan jika berada di posisi orang N. '
        'Artinya: Bagi orang tua, pilihan anak selalu jadi bahan khawatir.':
            "Use Nにしたら to imagine how something feels from person N's point of view. "
            "It means: From parents' view, a child's choice is a real worry.",
        'Pakai Nにたる / V(kamus)にたる untuk memuji sesuatu yang sungguh layak mendapat penilaian N. '
        'Artinya: Cerita sang maestro berisi hal yang layak didengar.':
            'Use Nにたる / dict Vにたる to praise something as genuinely worthy of N. '
            "It means: The master artisan's story is well worth hearing.",
        'Pakai Vにはおよばない untuk "tidak perlu sampai V", atau Nにはおよばない untuk "tak sebanding dengan N". '
        'Artinya: Rancangan saya masih tak sebanding dengan teknik maestro.':
            'Use Vにはおよばない for "no need to go so far as V", or Nにはおよばない for "no match for N". '
            "It means: My design is no match for the master craftsman's skill.",
    })
    partikel.build(root)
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
    import pedoman
    pedoman_result = pedoman.enforce(core.STRICT_CITIES)
    write(core.ROOT)
    summary()
    pedoman.print_summary(pedoman_result)
