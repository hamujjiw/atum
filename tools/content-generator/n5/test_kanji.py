import unittest

from n5.kanji import KANJI, spell, taught_by


class KanjiTest(unittest.TestCase):
    def test_scope(self):
        self.assertEqual(len(KANJI), 100)
        self.assertEqual(len(taught_by(18)), 54)
        self.assertEqual(len(taught_by(36) - taught_by(18)), 46)

    def test_empty(self):
        self.assertEqual(taught_by(0), set())
        self.assertEqual(spell('', '', 0), '')
        self.assertEqual(spell('かな', 'かな', 0), 'かな')

    def test_boundary_and_compounds(self):
        self.assertNotIn('学', taught_by(2))
        self.assertIn('学', taught_by(3))
        self.assertEqual(spell('学生', 'がくせい', 2), 'がくせい')
        self.assertEqual(spell('学生', 'がくせい', 3), '学生')
        self.assertEqual(spell('学校', 'がっこう', 3), 'がっこう')
        self.assertEqual(spell('学校', 'がっこう', 22), '学校')
        self.assertEqual(spell('未知', 'みち', 36), 'みち')
        self.assertEqual(spell('𠮷', 'よし', 36), 'よし')


if __name__ == '__main__':
    unittest.main()
