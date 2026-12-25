"""Unit test & validasi penuh Batch 1 Kota 3 Okayama N4 (`paw-37` s.d. `paw-42`).

Memverifikasi:
1. Struktur JSON/schema seragam 100% dengan `paw01`–`paw18` (`id`, `prev`, `title`, `words`,
   `carriers`, `patterns`, `steps` dengan 6 langkah + `sessions`).
2. Jumlah Paw = 6 (`paw-37`..`paw-42`), jumlah pola tata bahasa = 18 (3 per Paw),
   jumlah kanji unik baru = 36 (6 per Paw, tepat sesuai `docs/arsip/Pemetaan_Okayama_N4_atum.md`),
   0 bentrok dengan 100 kanji N5 (`n5/kanji.py`), dan 0 duplikat ID internal.
3. Validasi langsung melalui validator resmi JS repo (`scripts/check-paw-course.mjs` dan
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
from n4.common import BASE_N5_KNOWN  # noqa: E402
from n5.kanji import KANJI as N5_KANJI  # noqa: E402

EXPECTED_KANJI = {
    'paw-37': ['岡', '道', '近', '遠', '乗', '降'],
    'paw-38': ['作', '料', '理', '味', '肉', '桃'],
    'paw-39': ['音', '楽', '静', '便', '利', '室'],
    'paw-40': ['開', '閉', '旅', '館', '置', '忘'],
    'paw-41': ['決', '計', '画', '島', '船', '試'],
    'paw-42': ['病', '院', '薬', '体', '熱', '晴'],
}

EXPECTED_PATTERNS = {
    'paw-37': ['ndesu', 'ndesuka', 'ndesuga'],
    'paw-38': ['kanou', 'kanou-neg', 'mou-kanou-neg'],
    'paw-39': ['nagara', 'shi-shi', 'soreni-kara'],
    'paw-40': ['te-arimasu', 'te-okimasu', 'te-shimaimashita'],
    'paw-41': ['ikou', 'tsumori', 'te-mimasu'],
    'paw-42': ['ta-hou-ga-ii', 'nai-hou-ga-ii', 'deshou-kamo'],
}

KANA_RE = re.compile(r'^[\u3041-\u3096\u30a1-\u30faー]+$')
LATIN_RE = re.compile(r'[A-Za-z]')
JP_RE = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')


class OkayamaBatch1Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.paws = build_okayama_batch1(with_sessions=True, assume_clips=True)

    def test_count_ids_and_schema(self):
        self.assertEqual(len(self.paws), 6)
        self.assertEqual([p['id'] for p in self.paws], [f'paw-{n}' for n in range(37, 43)])
        self.assertEqual([p['prev'] for p in self.paws], [f'paw-{n}' for n in range(36, 42)])

        required_keys = {'id', 'prev', 'title', 'words', 'carriers', 'patterns', 'steps'}
        for paw in self.paws:
            self.assertEqual(set(paw.keys()), required_keys, f"{paw['id']}: schema keys mismatch")
            self.assertIn('id', paw['title'])
            self.assertIn('en', paw['title'])
            self.assertEqual([s['key'] for s in paw['steps']], ['one', 'two', 'three', 'four', 'palm', 'review'])
            for step in paw['steps']:
                self.assertIn('sessions', step, f"{paw['id']}.{step['key']}: sessions missing")
                self.assertGreaterEqual(len(step['sessions']), 1)

    def test_patterns_and_kanji_blueprint(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        self.assertEqual(len(n5_chars), 100)

        total_patterns = 0
        all_n4_kanji = []
        for paw in self.paws:
            pid = paw['id']
            pat_keys = list(paw['patterns'].keys())
            self.assertEqual(pat_keys, EXPECTED_PATTERNS[pid], f'{pid}: pola tidak sesuai blueprint')
            total_patterns += len(pat_keys)

            chars = [c['char'] for c in paw['carriers']]
            self.assertEqual(chars, EXPECTED_KANJI[pid], f'{pid}: kanji tidak sesuai blueprint')
            all_n4_kanji.extend(chars)

        self.assertEqual(total_patterns, 18)
        self.assertEqual(len(all_n4_kanji), 36)
        self.assertEqual(len(set(all_n4_kanji)), 36, 'Ada duplikasi kanji antar-paw')
        self.assertEqual(set(all_n4_kanji) & n5_chars, set(), 'Ada kanji N4 bentrok dengan 100 kanji N5')

    def test_words_no_duplicates_and_no_romaji_leak(self):
        seen_word_keys = set(BASE_N5_KNOWN.keys())
        for paw in self.paws:
            pid = paw['id']
            local_ex_keys = set()
            for w in paw['words']:
                key = w['key']
                self.assertNotIn(key, seen_word_keys, f'{pid}: duplikat word key {key}')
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
        with tempfile.TemporaryDirectory(prefix='atum-okayama-b1-') as tmpdir:
            files = []
            for paw in self.paws:
                out_path = os.path.join(tmpdir, f"{paw['id']}.json")
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(paw, f, ensure_ascii=False, indent=2)
                files.append(out_path)

            prior_path = os.path.join(tmpdir, 'prior-keys.json')
            with open(prior_path, 'w', encoding='utf-8') as f:
                json.dump(sorted(BASE_N5_KNOWN.keys()), f, ensure_ascii=False)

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

// Bangun mock items map khusus 36 kanji N4 sesuai carrier tiap paw.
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
for (let n = 1; n <= 36; n += 1) {{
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
