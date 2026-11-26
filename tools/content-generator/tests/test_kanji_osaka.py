"""Unit test katalog 96 kanji Kota 5 Osaka (paw-69 s.d. paw-84)."""
import os
import re
import sys
import unittest

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
GEN_DIR = os.path.dirname(TESTS_DIR)
DOCS_DIR = os.path.normpath(os.path.join(GEN_DIR, '..', '..', 'docs'))
if GEN_DIR not in sys.path:
    sys.path.insert(0, GEN_DIR)

from n3.kanji_osaka import (  # noqa: E402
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
from n4.kanji_kobe import KANJI as KOBE_KANJI, _okayama_chars_up_to  # noqa: E402
from n5.kanji import KANJI as N5_KANJI, taught_by as n5_taught_by  # noqa: E402

OSAKA_BLUEPRINT_PATH = os.path.join(DOCS_DIR, 'Kurikulum_Kota5_Osaka_atum.md')

_KANJI_RE = re.compile(r'[\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U000323af]')
_KANA_RE = re.compile(r'^[\u3041-\u3096\u30a1-\u30faー]+$')
_FORBIDDEN_LEVEL_LABEL_RE = re.compile(r'\b(?:JLPT|N5|N4|N3|N2|N1|CEFR)\b', re.IGNORECASE)


def _parse_blueprint_kanji_table(path):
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
        if PAW_START <= paw <= PAW_END:
            chars = m.group(2).split()
            carriers = [c.strip() for c in m.group(3).split(',')]
            table[paw] = (chars, carriers)
    return table


class KanjiOsakaTest(unittest.TestCase):
    def test_total_96_unique(self):
        self.assertEqual(len(KANJI), 96)
        chars = [entry['char'] for entry in KANJI]
        self.assertEqual(len(set(chars)), 96, 'ada kanji duplikat di katalog Kota 5 Osaka')

    def test_zero_overlap_with_all_292_kanji_cities_1_to_4_and_total_388(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        okayama_chars = _okayama_chars_up_to(52)
        kobe_chars = {entry['char'] for entry in KOBE_KANJI}
        osaka_chars = {entry['char'] for entry in KANJI}

        self.assertEqual(len(n5_chars), 100, 'jumlah kanji N5 harus 100')
        self.assertEqual(len(okayama_chars), 96, 'jumlah kanji Okayama harus 96')
        self.assertEqual(len(kobe_chars), 96, 'jumlah kanji Kobe harus 96')
        self.assertEqual(len(n5_chars | okayama_chars | kobe_chars), 292, 'total Kota 1-4 harus 292')

        self.assertEqual(osaka_chars & n5_chars, set(), 'kanji Osaka bentrok dengan N5 (Kota 1-2)')
        self.assertEqual(osaka_chars & okayama_chars, set(), 'kanji Osaka bentrok dengan Okayama (Kota 3)')
        self.assertEqual(osaka_chars & kobe_chars, set(), 'kanji Osaka bentrok dengan Kobe (Kota 4)')

        all_chars = n5_chars | okayama_chars | kobe_chars | osaka_chars
        self.assertEqual(len(all_chars), 388, 'total kumulatif Kota 1-5 harus tepat 388 kanji unik')

    def test_six_kanji_per_paw_69_to_84(self):
        expected_paws = list(range(PAW_START, PAW_END + 1))
        self.assertEqual(expected_paws, list(range(69, 85)))
        self.assertEqual(sorted(PAW_KANJI.keys()), expected_paws)
        for paw in expected_paws:
            entries = by_paw(paw)
            self.assertEqual(len(entries), KANJI_PER_PAW, f'paw-{paw} harus tepat 6 kanji')
            self.assertEqual(by_paw(f'paw-{paw:02d}'), entries)
            for e in entries:
                self.assertEqual(e['paw'], paw)
                self.assertEqual(e['pawId'], f'paw-{paw:02d}')

    def test_entry_schema_readings_words_and_g33_carrier_known(self):
        for entry in KANJI:
            char = entry['char']
            self.assertEqual(len(char), 1)
            self.assertEqual(entry['id'], f'kanji:{char}')
            self.assertIn('on', entry)
            self.assertIn('kun', entry)
            self.assertTrue(entry['on'] or entry['kun'], f'{char} harus punya minimal bacaan on atau kun')
            self.assertTrue(entry['meaning'].strip(), f'{char}: meaning kosong')
            self.assertTrue(entry['english'].strip(), f'{char}: english kosong')

            carrier = entry['carrier']
            for field in ('jp', 'kana', 'romaji', 'id', 'meaning', 'english'):
                self.assertIn(field, carrier)
                self.assertTrue(carrier[field].strip(), f'{char}: carrier.{field} kosong')
            self.assertIn(char, carrier['jp'], f'{char} tidak muncul pada carrier.jp={carrier["jp"]}')
            self.assertRegex(carrier['kana'], _KANA_RE, f'{char}: carrier.kana bukan kana murni ({carrier["kana"]})')

            # G33: semua kanji dalam kata pembawa harus sudah diajarkan pada atau sebelum paw-nya
            known = taught_by(entry['paw'], include_n5=True, include_okayama=True, include_kobe=True)
            carrier_kanji = set(_KANJI_RE.findall(carrier['jp']))
            self.assertTrue(
                carrier_kanji <= known,
                f'paw-{entry["paw"]} carrier {carrier["jp"]} memuat kanji belum diajarkan: {carrier_kanji - known}',
            )

            # Minimal 2 kata contoh valid berkana murni
            words = entry['words']
            self.assertIsInstance(words, list)
            self.assertGreaterEqual(len(words), 2, f'{char} harus punya minimal 2 kata contoh')
            self.assertEqual(words[0]['jp'], carrier['jp'])
            seen_jp = set()
            for w in words:
                for field in ('jp', 'kana', 'romaji', 'id', 'meaning', 'english'):
                    self.assertIn(field, w)
                    self.assertTrue(w[field].strip(), f'{char}: word.{field} kosong')
                self.assertIn(char, w['jp'], f'{char} tidak muncul pada kata contoh {w["jp"]}')
                self.assertRegex(w['kana'], _KANA_RE, f'{char}: word.kana bukan kana murni ({w["kana"]})')
                self.assertNotIn(w['jp'], seen_jp, f'{char}: kata contoh duplikat {w["jp"]}')
                seen_jp.add(w['jp'])

    def test_no_forbidden_level_labels_in_user_facing_fields(self):
        for entry in KANJI:
            user_texts = [
                entry['meaning'],
                entry['english'],
                entry['carrier']['id'],
                entry['carrier']['meaning'],
                entry['carrier']['english'],
            ]
            for w in entry['words']:
                user_texts.extend([w['id'], w['meaning'], w['english']])
            for txt in user_texts:
                self.assertIsNone(
                    _FORBIDDEN_LEVEL_LABEL_RE.search(txt),
                    f'{entry["char"]}: ditemukan label tingkat terlarang pada teks pengguna: {txt!r}',
                )

    def test_taught_by_and_spell_boundaries(self):
        self.assertEqual(taught_by(68), set())
        self.assertEqual(len(taught_by(69)), 6)
        self.assertEqual(len(taught_by(84)), 96)
        self.assertEqual(len(taught_by(68, include_n5=True)), len(n5_taught_by(68)))
        self.assertEqual(
            len(taught_by(68, include_n5=True, include_okayama=True, include_kobe=True)),
            292,
        )
        self.assertEqual(
            len(taught_by(84, include_n5=True, include_okayama=True, include_kobe=True)),
            388,
        )

        # 大阪 memakai 大 (N5) + 阪 (paw-69)
        self.assertEqual(spell('大阪', 'おおさか', 68), 'おおさか')
        self.assertEqual(spell('大阪', 'おおさか', 69), '大阪')
        # 会社員 memakai 会 (N5) + 社 (paw-70) + 員 (paw-70)
        self.assertEqual(spell('会社員', 'かいしゃいん', 69), 'かいしゃいん')
        self.assertEqual(spell('会社員', 'かいしゃいん', 70), '会社員')
        # 希望 memakai 希 + 望 (keduanya paw-84)
        self.assertEqual(spell('希望', 'きぼう', 83), 'きぼう')
        self.assertEqual(spell('希望', 'きぼう', 84), '希望')

    def test_apply_registers_96_osaka_cards(self):
        items = {}
        en_map = {}

        def _en(id_text, en_text):
            en_map[id_text] = en_text

        apply(items, _en, offset=292)
        self.assertEqual(len(items), 96)
        first = items['kanji:阪']
        self.assertEqual(first['paw'], 69)
        self.assertEqual(first['coverageOrder'], 292)
        self.assertEqual(first['carrier']['jp'], '大阪')
        self.assertEqual(first['audioText'], 'おおさか')
        self.assertGreaterEqual(len(first['words']), 2)
        last = items['kanji:進']
        self.assertEqual(last['paw'], 84)
        self.assertEqual(last['coverageOrder'], 387)
        self.assertEqual(last['carrier']['jp'], '進む')
        self.assertIn('Osaka', en_map.values())

    def test_matches_blueprint_document_100_percent(self):
        self.assertTrue(
            os.path.exists(OSAKA_BLUEPRINT_PATH),
            f'Blueprint resmi belum ada: {OSAKA_BLUEPRINT_PATH}',
        )
        blueprint = _parse_blueprint_kanji_table(OSAKA_BLUEPRINT_PATH)
        self.assertEqual(sorted(blueprint.keys()), list(range(69, 85)))
        for paw, (expected_chars, expected_carriers) in blueprint.items():
            entries = by_paw(paw)
            self.assertEqual(
                [e['char'] for e in entries],
                expected_chars,
                f'kanji paw-{paw} beda dengan docs/Kurikulum_Kota5_Osaka_atum.md',
            )
            self.assertEqual(
                [e['carrier']['jp'] for e in entries],
                expected_carriers,
                f'kata pembawa paw-{paw} beda dengan docs/Kurikulum_Kota5_Osaka_atum.md',
            )


if __name__ == '__main__':
    unittest.main()
