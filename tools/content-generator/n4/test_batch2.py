"""Unit test & validasi penuh Batch 2 Kota 3 Okayama N4 (`paw-43` s.d. `paw-48`).

Memverifikasi:
1. Struktur JSON/schema seragam 100% dengan `paw01`–`paw18` & Batch 1 (`id`, `prev`, `title`,
   `words`, `carriers`, `patterns`, `steps` dengan 6 langkah + `sessions`).
2. Jumlah Paw = 6 (`paw-43`..`paw-48`), jumlah pola tata bahasa = 18 (3 per Paw),
   jumlah kanji unik baru = 36 (6 per Paw, tepat sesuai `docs/arsip/Pemetaan_Okayama_N4_atum.md`),
   0 bentrok dengan 100 kanji N5 (`n5/kanji.py`) maupun 36 kanji Batch 1 (`paw-37`..`paw-42`),
   sehingga total akumulasi Batch 1 + Batch 2 = 72 kanji N4 unik.
3. Validasi carrier words (kanji target benar-benar muncul pada kata pembawa `jp` maupun `example`),
   0 duplikasi kunci kata lintas N5 + Batch 1 + Batch 2, 0 kebocoran romaji/Jepang pada prompt.
4. Validasi langsung melalui validator resmi JS repo (`scripts/check-paw-course.mjs` dan
   `scripts/check-paw-sessions.mjs`) pada folder temporer yang otomatis dibersihkan.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
GEN_DIR = os.path.dirname(HERE)
REPO_ROOT = os.path.dirname(os.path.dirname(GEN_DIR))
if GEN_DIR not in sys.path:
    sys.path.insert(0, GEN_DIR)

from n4.batch1 import build_okayama_batch1  # noqa: E402
from n4.batch2 import build_okayama_batch2  # noqa: E402
from n4.common import BASE_N5_KNOWN  # noqa: E402
from n5.kanji import KANJI as N5_KANJI  # noqa: E402

EXPECTED_KANJI = {
    'paw-43': ['急', '城', '橋', '歩', '渡', '園'],
    'paw-44': ['習', '勉', '強', '使', '貯', '通'],
    'paw-45': ['重', '軽', '甘', '買', '物', '選'],
    'paw-46': ['祭', '予', '報', '風', '雲', '雪'],
    'paw-47': ['落', '怒', '褒', '盗', '壊', '割'],
    'paw-48': ['働', '早', '帰', '許', '頼', '運'],
}

EXPECTED_PATTERNS = {
    'paw-43': ['ba', 'ba-ii', 'nara'],
    'paw-44': ['youni', 'youni-narimashita', 'tameni-noni'],
    'paw-45': ['sou-mitame', 'sugimasu', 'yasui-nikui'],
    'paw-46': ['sou-denbun', 'rashii', 'you-mitai'],
    'paw-47': ['ukemi', 'ukemi-meiwaku', 'ukemi-de'],
    'paw-48': ['shieki', 'shieki-kyoka', 'sasete-kudasai'],
}

KANA_RE = re.compile(r'^[\u3041-\u3096\u30a1-\u30faー]+$')
LATIN_RE = re.compile(r'[A-Za-z]')
JP_RE = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')


class OkayamaBatch2Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.batch1 = build_okayama_batch1(with_sessions=False, assume_clips=True)
        cls.paws = build_okayama_batch2(with_sessions=True, assume_clips=True)

    def test_count_ids_and_schema(self):
        self.assertEqual(len(self.paws), 6)
        self.assertEqual([p['id'] for p in self.paws], [f'paw-{n}' for n in range(43, 49)])
        self.assertEqual([p['prev'] for p in self.paws], [f'paw-{n}' for n in range(42, 48)])

        required_keys = {'id', 'prev', 'title', 'words', 'carriers', 'patterns', 'steps'}
        for paw in self.paws:
            self.assertEqual(set(paw.keys()), required_keys, f"{paw['id']}: schema keys mismatch")
            self.assertIn('id', paw['title'])
            self.assertIn('en', paw['title'])
            self.assertEqual([s['key'] for s in paw['steps']], ['one', 'two', 'three', 'four', 'palm', 'review'])
            for step in paw['steps']:
                self.assertIn('sessions', step, f"{paw['id']}.{step['key']}: sessions missing")
                self.assertGreaterEqual(len(step['sessions']), 1)

    def test_patterns_and_kanji_blueprint_zero_overlap(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        self.assertEqual(len(n5_chars), 100)

        b1_chars = [c['char'] for paw in self.batch1 for c in paw['carriers']]
        self.assertEqual(len(b1_chars), 36)
        self.assertEqual(len(set(b1_chars)), 36)

        total_patterns = 0
        b2_chars = []
        for paw in self.paws:
            pid = paw['id']
            pat_keys = list(paw['patterns'].keys())
            self.assertEqual(pat_keys, EXPECTED_PATTERNS[pid], f'{pid}: pola tidak sesuai blueprint')
            total_patterns += len(pat_keys)

            chars = [c['char'] for c in paw['carriers']]
            self.assertEqual(chars, EXPECTED_KANJI[pid], f'{pid}: kanji tidak sesuai blueprint')
            for c in paw['carriers']:
                self.assertIn(
                    c['char'],
                    c['jp'],
                    f"{pid}: kanji {c['char']} tidak muncul pada carrier jp '{c['jp']}' ({c['word']})",
                )
                self.assertTrue(
                    KANA_RE.match(c['reading']),
                    f"{pid}: reading carrier bukan kana murni: {c['reading']} ({c['char']})",
                )
                if 'example' in c:
                    self.assertIn(
                        c['char'],
                        c['example']['jp'],
                        f"{pid}: kanji {c['char']} tidak muncul pada carrier example '{c['example']['jp']}'",
                    )
            b2_chars.extend(chars)

        self.assertEqual(total_patterns, 18)
        self.assertEqual(len(b2_chars), 36)
        self.assertEqual(len(set(b2_chars)), 36, 'Ada duplikasi kanji antar-paw di Batch 2')
        self.assertEqual(set(b2_chars) & n5_chars, set(), 'Ada kanji Batch 2 bentrok dengan 100 kanji N5')
        self.assertEqual(set(b2_chars) & set(b1_chars), set(), 'Ada kanji Batch 2 bentrok dengan Batch 1')
        self.assertEqual(len(set(b1_chars) | set(b2_chars)), 72, 'Akumulasi Batch 1 + Batch 2 harus 72 kanji unik')

    def test_words_no_duplicates_and_no_romaji_leak(self):
        seen_word_keys = set(BASE_N5_KNOWN.keys())
        for paw in self.batch1:
            for w in paw['words']:
                seen_word_keys.add(w['key'])

        for paw in self.paws:
            pid = paw['id']
            local_ex_keys = set()
            for w in paw['words']:
                key = w['key']
                self.assertNotIn(key, seen_word_keys, f'{pid}: duplikat word key {key} terhadap N5/Batch 1/Batch 2')
                seen_word_keys.add(key)
                self.assertTrue(KANA_RE.match(w['jp']), f"{pid}: jp bukan kana murni: {w['jp']} ({key})")
                self.assertTrue(w['meaning']['id'] and w['meaning']['en'])

            for step in paw['steps']:
                for ex in step['exercises']:
                    ex_key = ex['key']
                    self.assertNotIn(ex_key, local_ex_keys, f'{pid}: duplikat exercise key {ex_key}')
                    local_ex_keys.add(ex_key)
                    if ex['kind'] == 'write':
                        for loc in ('id', 'en'):
                            self.assertFalse(
                                JP_RE.search(ex['prompt'][loc]),
                                f'{pid}.{ex_key}: prompt bocor teks Jepang ({loc})',
                            )
                    if ex['kind'] == 'drill' and ex.get('jp'):
                        self.assertFalse(LATIN_RE.search(ex['jp']), f'{pid}.{ex_key}: romaji di drill jp')

    def test_js_validators_course_and_sessions(self):
        """Validasi keluaran JSON nyata memakai `check-paw-course.mjs` & `check-paw-sessions.mjs`."""
        with tempfile.TemporaryDirectory(prefix='atum-okayama-b2-') as tmpdir:
            files = []
            for paw in self.paws:
                out_path = os.path.join(tmpdir, f"{paw['id']}.json")
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(paw, f, ensure_ascii=False, indent=2)
                files.append(out_path)

            prior_keys = set(BASE_N5_KNOWN.keys())
            for paw in self.batch1:
                for w in paw['words']:
                    prior_keys.add(w['key'])

            prior_path = os.path.join(tmpdir, 'prior-keys.json')
            with open(prior_path, 'w', encoding='utf-8') as f:
                json.dump(sorted(prior_keys), f, ensure_ascii=False)

            runner = os.path.join(tmpdir, 'run-validators.mjs')
            course_mod = os.path.join(REPO_ROOT, 'scripts', 'check-paw-course.mjs').replace('\\', '/')
            sessions_mod = os.path.join(REPO_ROOT, 'scripts', 'check-paw-sessions.mjs').replace('\\', '/')
            runner_code = f"""
import {{ readFileSync }} from 'node:fs'
import {{ pathToFileURL }} from 'node:url'

const {{ checkPawCourse }} = await import(pathToFileURL({json.dumps(course_mod)}).href)
const {{ checkPawSessions }} = await import(pathToFileURL({json.dumps(sessions_mod)}).href)

const priorBase = JSON.parse(readFileSync({json.dumps(prior_path)}, 'utf8'))
const files = {json.dumps(files)}
const paws = files.map((p) => JSON.parse(readFileSync(p, 'utf8')))

// Proxy clips: seluruh teks Jepang dianggap valid karena audio N4 direkam pada tahap voice build.
const clips = new Proxy({{}}, {{ get: (_, prop) => typeof prop === 'string' && prop.length > 0 }})

// Bangun mock items map khusus 36 kanji N4 Batch 2 sesuai carrier tiap paw.
const items = new Map()
for (const paw of paws) {{
  const num = Number(paw.id.replace('paw-', ''))
  for (const c of paw.carriers) {{
    items.set(`kanji:${{c.char}}`, {{
      id: `kanji:${{c.char}}`,
      paw: num,
      carrier: {{ jp: c.jp }},
      audioText: c.reading,
    }})
  }}
}}

const problems = []
const priorCourse = new Set(priorBase)
const priorLexicon = {{ jp: new Map(), spellings: new Map() }}
for (let n = 1; n <= 42; n += 1) {{
  const p = JSON.parse(readFileSync(`${{{json.dumps(os.path.join(REPO_ROOT, 'content').replace(chr(92), '/'))}}}/paw-${{String(n).padStart(2, '0')}}.json`, 'utf8'))
  for (const entry of p.words) {{
    if (!priorLexicon.jp.has(entry.jp)) priorLexicon.jp.set(entry.jp, `${{p.id}}:${{entry.key}}`)
    for (const sp of entry.spellings ?? [])
      if (!priorLexicon.spellings.has(sp)) priorLexicon.spellings.set(sp, `${{p.id}}:${{entry.key}}`)
  }}
}}
for (const paw of paws) {{
  problems.push(...checkPawCourse(paw, new Set(priorCourse), clips, items, priorLexicon))
  for (const entry of paw.words) {{
    priorCourse.add(entry.key)
    if (!priorLexicon.jp.has(entry.jp)) priorLexicon.jp.set(entry.jp, `${{paw.id}}:${{entry.key}}`)
    for (const sp of entry.spellings ?? [])
      if (!priorLexicon.spellings.has(sp)) priorLexicon.spellings.set(sp, `${{paw.id}}:${{entry.key}}`)
  }}
}}

const allKeys = new Set([...priorBase, ...paws.flatMap((p) => p.words.map((w) => w.key))])
const priorSessions = new Set(priorBase)
for (const paw of paws) {{
  problems.push(...checkPawSessions(paw, allKeys, new Set(priorSessions), clips))
  for (const {{ key }} of paw.words) priorSessions.add(key)
}}

if (problems.length > 0) {{
  console.error(problems.join('\\n'))
  process.exit(1)
}}
console.log(`OK: ${{paws.length}} paws validated by check-paw-course.mjs & check-paw-sessions.mjs (0 problems)`)
"""
            with open(runner, 'w', encoding='utf-8') as f:
                f.write(runner_code)

            res = subprocess.run(['node', runner], capture_output=True, text=True, encoding='utf-8')
            self.assertEqual(
                res.returncode,
                0,
                f'JS validator gagal:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}',
            )
            self.assertIn('0 problems', res.stdout)


if __name__ == '__main__':
    unittest.main(verbosity=2)
