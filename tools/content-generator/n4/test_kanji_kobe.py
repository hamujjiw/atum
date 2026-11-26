"""Unit test katalog 96 kanji N4 Kobe (paw-53 s.d. paw-68)."""
import os
import re
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from n4.kanji_kobe import (
    KANJI,
    KANJI_PER_PAW,
    PAW_END,
    PAW_KANJI,
    PAW_START,
    apply,
    by_paw,
    spell,
    taught_by,
)
from n5.kanji import KANJI as N5_KANJI, taught_by as n5_taught_by

try:
    from n4.kanji_okayama import KANJI as OKAYAMA_KANJI_MOD
except ImportError:
    OKAYAMA_KANJI_MOD = None

DOCS_DIR = os.path.normpath(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'docs')
)
KOBE_BLUEPRINT_PATH = os.path.join(DOCS_DIR, 'Pemetaan_Kobe_N4_atum.md')
OKAYAMA_BLUEPRINT_PATH = os.path.join(DOCS_DIR, 'Pemetaan_Okayama_N4_atum.md')

_KANJI_RE = re.compile(r'[\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U000323af]')


def _parse_blueprint_table(path):
    """Baca tabel Rekapitulasi Kanji di blueprint markdown: paw -> (chars, carriers)."""
    with open(path, encoding='utf-8') as f:
        text = f.read()
    pattern = re.compile(
        r'^\|\s*`paw-(\d+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$',
        re.MULTILINE,
    )
    table = {}
    for m in pattern.finditer(text):
        paw = int(m.group(1))
        chars = m.group(2).split()
        carriers = [c.strip() for c in m.group(3).split(',')]
        table[paw] = (chars, carriers)
    return table


def _get_okayama_chars():
    """Ambil 96 kanji N4 Okayama dari modul (jika ada) atau dari docs/Pemetaan_Okayama_N4_atum.md."""
    if OKAYAMA_KANJI_MOD is not None:
        return {entry['char'] for entry in OKAYAMA_KANJI_MOD}
    table = _parse_blueprint_table(OKAYAMA_BLUEPRINT_PATH)
    return {c for chars, _ in table.values() for c in chars}


class KanjiKobeTest(unittest.TestCase):
    def test_total_96_unique(self):
        self.assertEqual(len(KANJI), 96)
        chars = [entry['char'] for entry in KANJI]
        self.assertEqual(len(set(chars)), 96, 'ada kanji duplikat di katalog N4 Kobe')

    def test_zero_overlap_with_n5(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        self.assertEqual(len(n5_chars), 100)
        kobe_chars = {entry['char'] for entry in KANJI}
        self.assertEqual(kobe_chars & n5_chars, set(), 'kanji Kobe bentrok dengan N5')

    def test_zero_overlap_with_okayama_and_total_292(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        okayama_chars = _get_okayama_chars()
        self.assertEqual(len(okayama_chars), 96)
        kobe_chars = {entry['char'] for entry in KANJI}
        self.assertEqual(kobe_chars & okayama_chars, set(), 'kanji Kobe bentrok dengan Okayama')
        self.assertEqual(len(okayama_chars | kobe_chars), 192, 'total N4 (Okayama + Kobe) harus 192')
        self.assertEqual(len(n5_chars | okayama_chars | kobe_chars), 292, 'total N5 + N4 harus 292')

    def test_six_kanji_per_paw_53_to_68(self):
        expected_paws = list(range(PAW_START, PAW_END + 1))
        self.assertEqual(expected_paws, list(range(53, 69)))
        self.assertEqual(sorted(PAW_KANJI.keys()), expected_paws)
        for paw in expected_paws:
            entries = by_paw(paw)
            self.assertEqual(len(entries), KANJI_PER_PAW, f'paw-{paw} harus 6 kanji')
            self.assertEqual(by_paw(f'paw-{paw:02d}'), entries)
            for e in entries:
                self.assertEqual(e['paw'], paw)
                self.assertEqual(e['pawId'], f'paw-{paw:02d}')

    def test_matches_blueprint_4_1_100_percent(self):
        blueprint = _parse_blueprint_table(KOBE_BLUEPRINT_PATH)
        self.assertEqual(sorted(blueprint.keys()), list(range(53, 69)))
        for paw, (expected_chars, expected_carriers) in blueprint.items():
            entries = by_paw(paw)
            self.assertEqual(
                [e['char'] for e in entries],
                expected_chars,
                f'kanji paw-{paw} beda dengan docs/Pemetaan_Kobe_N4_atum.md',
            )
            self.assertEqual(
                [e['carrier']['jp'] for e in entries],
                expected_carriers,
                f'kata pembawa paw-{paw} beda dengan docs/Pemetaan_Kobe_N4_atum.md',
            )

    def test_entry_schema_readings_and_carrier_kanji_known(self):
        for entry in KANJI:
            self.assertEqual(len(entry['char']), 1)
            self.assertIn('on', entry)
            self.assertIn('kun', entry)
            self.assertTrue(entry['on'] or entry['kun'], f'{entry["char"]} harus punya minimal bacaan on atau kun')
            self.assertTrue(entry['meaning'].strip())
            self.assertTrue(entry['english'].strip())

            carrier = entry['carrier']
            for field in ('jp', 'kana', 'romaji', 'id', 'meaning', 'english'):
                self.assertIn(field, carrier)
                self.assertTrue(carrier[field].strip(), f'{entry["char"]}: carrier.{field} kosong')
            self.assertIn(entry['char'], carrier['jp'], f'{entry["char"]} tidak ada di carrier.jp={carrier["jp"]}')

            # Pastikan seluruh kanji penyusun kata pembawa sudah dikenal sampai paw-nya (G33)
            known = taught_by(entry['paw'], include_n5=True, include_okayama=True)
            carrier_kanji = set(_KANJI_RE.findall(carrier['jp']))
            self.assertTrue(
                carrier_kanji <= known,
                f'paw-{entry["paw"]} carrier {carrier["jp"]} memuat kanji belum diajarkan: {carrier_kanji - known}',
            )

            self.assertIsInstance(entry['words'], list)
            self.assertGreaterEqual(len(entry['words']), 1)
            self.assertEqual(entry['words'][0]['jp'], carrier['jp'])

    def test_taught_by_and_spell_boundaries(self):
        self.assertEqual(taught_by(52), set())
        self.assertEqual(len(taught_by(53)), 6)
        self.assertEqual(len(taught_by(68)), 96)
        self.assertEqual(len(taught_by(52, include_n5=True)), len(n5_taught_by(52)))
        self.assertEqual(len(taught_by(68, include_n5=True, include_okayama=True)), 292)

        # 部屋 memakai 部 + 屋 (keduanya paw-53)
        self.assertEqual(spell('部屋', 'へや', 52), 'へや')
        self.assertEqual(spell('部屋', 'へや', 53), '部屋')
        # 自転車 memakai 自 + 転 (paw-62) + 車 (N5)
        self.assertEqual(spell('自転車', 'じてんしゃ', 61), 'じてんしゃ')
        self.assertEqual(spell('自転車', 'じてんしゃ', 62), '自転車')
        # 神戸 memakai 神 + 戸 (paw-68)
        self.assertEqual(spell('神戸', 'こうべ', 67), 'こうべ')
        self.assertEqual(spell('神戸', 'こうべ', 68), '神戸')

    def test_apply_registers_96_n4_kobe_cards(self):
        items = {}
        en_map = {}

        def _en(id_text, en_text):
            en_map[id_text] = en_text

        apply(items, _en, offset=196)
        self.assertEqual(len(items), 96)
        first = items['kanji:住']
        self.assertEqual(first['jlpt'], 'N4')
        self.assertEqual(first['paw'], 53)
        self.assertEqual(first['coverageOrder'], 196)
        self.assertEqual(first['carrier']['jp'], '住む')
        self.assertEqual(first['audioText'], 'すむ')
        self.assertEqual(first['words'][0]['jp'], '住む')
        self.assertEqual(en_map['tinggal; bermukim'], 'live, dwell')
        self.assertEqual(items['kanji:迎']['coverageOrder'], 291)


if __name__ == '__main__':
    unittest.main()
