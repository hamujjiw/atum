"""Unit test katalog 96 kanji N4 Okayama (paw-37 s.d. paw-52)."""
import os
import re
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from n4.kanji_okayama import (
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

BLUEPRINT_PATH = os.path.normpath(
    os.path.join(
        os.path.dirname(os.path.abspath(__file__)),
        '..', '..', '..', 'docs', 'arsip', 'Pemetaan_Okayama_N4_atum.md',
    )
)

OLD_COLLISION_AND_WRONG_CITY = {'聞', '年', '朝', '多', '外', '国', '広'}


def _parse_blueprint_table():
    """Baca tabel Bagian 4.1 di docs/arsip/Pemetaan_Okayama_N4_atum.md: paw -> (chars, carriers)."""
    with open(BLUEPRINT_PATH, encoding='utf-8') as f:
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


class KanjiOkayamaTest(unittest.TestCase):
    def test_total_96_unique(self):
        self.assertEqual(len(KANJI), 96)
        chars = [entry['char'] for entry in KANJI]
        self.assertEqual(len(set(chars)), 96, 'ada kanji duplikat di katalog N4 Okayama')

    def test_zero_overlap_with_n5(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        self.assertEqual(len(n5_chars), 100)
        n4_chars = {entry['char'] for entry in KANJI}
        self.assertEqual(n4_chars & n5_chars, set())
        self.assertEqual(len(n5_chars | n4_chars), 196)

    def test_removed_old_collisions_and_hiroshima_kanji(self):
        n4_chars = {entry['char'] for entry in KANJI}
        self.assertEqual(n4_chars & OLD_COLLISION_AND_WRONG_CITY, set())

    def test_six_kanji_per_paw_37_to_52(self):
        expected_paws = list(range(PAW_START, PAW_END + 1))
        self.assertEqual(expected_paws, list(range(37, 53)))
        self.assertEqual(sorted(PAW_KANJI.keys()), expected_paws)
        for paw in expected_paws:
            entries = by_paw(paw)
            self.assertEqual(len(entries), KANJI_PER_PAW, f'paw-{paw} harus 6 kanji')
            self.assertEqual(by_paw(f'paw-{paw:02d}'), entries)
            for e in entries:
                self.assertEqual(e['paw'], paw)
                self.assertEqual(e['pawId'], f'paw-{paw:02d}')

    def test_matches_blueprint_4_1_100_percent(self):
        blueprint = _parse_blueprint_table()
        self.assertEqual(sorted(blueprint.keys()), list(range(37, 53)))
        for paw, (expected_chars, expected_carriers) in blueprint.items():
            entries = by_paw(paw)
            self.assertEqual([e['char'] for e in entries], expected_chars, f'kanji paw-{paw} beda dengan blueprint')
            self.assertEqual(
                [e['carrier']['jp'] for e in entries],
                expected_carriers,
                f'kata pembawa paw-{paw} beda dengan blueprint',
            )

    def test_entry_schema_and_readings(self):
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

            self.assertIsInstance(entry['words'], list)
            self.assertGreaterEqual(len(entry['words']), 1)
            self.assertEqual(entry['words'][0]['jp'], carrier['jp'])

    def test_taught_by_and_spell_boundaries(self):
        self.assertEqual(taught_by(36), set())
        self.assertEqual(len(taught_by(37)), 6)
        self.assertEqual(len(taught_by(52)), 96)
        self.assertEqual(len(taught_by(36, include_n5=True)), len(n5_taught_by(36)))
        self.assertEqual(len(taught_by(52, include_n5=True)), 196)

        # 岡山 memakai 岡 (paw-37) + 山 (N5 paw-26)
        self.assertEqual(spell('岡山', 'おかやま', 36), 'おかやま')
        self.assertEqual(spell('岡山', 'おかやま', 37), '岡山')
        # 後楽園 memakai 後 (N5) + 楽 (paw-39) + 園 (paw-43)
        self.assertEqual(spell('後楽園', 'こうらくえん', 42), 'こうらくえん')
        self.assertEqual(spell('後楽園', 'こうらくえん', 43), '後楽園')
        # 出発 memakai 出 (N5) + 発 (paw-52)
        self.assertEqual(spell('出発', 'しゅっぱつ', 51), 'しゅっぱつ')
        self.assertEqual(spell('出発', 'しゅっぱつ', 52), '出発')

    def test_apply_registers_96_n4_cards(self):
        items = {}
        en_map = {}

        def _en(id_text, en_text):
            en_map[id_text] = en_text

        apply(items, _en, offset=100)
        self.assertEqual(len(items), 96)
        ok = items['kanji:岡']
        self.assertEqual(ok['jlpt'], 'N4')
        self.assertEqual(ok['paw'], 37)
        self.assertEqual(ok['coverageOrder'], 100)
        self.assertEqual(ok['carrier']['jp'], '岡山')
        self.assertEqual(ok['audioText'], 'おかやま')
        self.assertEqual(ok['words'][0]['jp'], '岡山')
        self.assertEqual(en_map['bukit'], 'hill')
        self.assertEqual(items['kanji:別']['coverageOrder'], 195)


if __name__ == '__main__':
    unittest.main()
