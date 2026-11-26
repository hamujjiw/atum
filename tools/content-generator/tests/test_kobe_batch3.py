"""Unit test & validasi penuh Batch 3 Kota 4 Kobe (`paw-64` s.d. `paw-68`) + Ujian Kelulusan (`ujian-kobe`).

Memverifikasi:
1. Ke-5 Paw (`paw-64`..`paw-68`) terbangun bersih, idempoten, dan mengikuti skema resmi
   (`id`, `prev`, `title`, `words`, `carriers`, `patterns`, `steps` dengan 6 langkah penuh + `sessions`).
2. Tepat 15 pola tata bahasa baru (3 per Paw) sesuai `docs/Pemetaan_Kobe_N4_atum.md` dengan 0 tumpang tindih
   terhadap 48 pola Okayama dan 18 pola Kobe Batch 1.
3. Tepat 30/30 kanji Kobe slot 12–16 (`kanji_kobe.py`) terpakai (6 per Paw, 0 bentrok dengan N5, Okayama,
   dan Kobe Batch 1, 0 duplikat, 0 hilang, seluruh kata pembawa cocok 100%).
4. Kuota 14–16 kosakata utama/Paw, 0 duplikat word key lintas N5 + Okayama + Kobe Batch 1 + Batch 3,
   0 kebocoran teks Jepang pada prompt soal tulis, 0 romaji pada drill `jp`, dan 0 label internal
   terlarang (`JLPT`, `N5`, `N4`, `N3`, `N2`, `N1`, `CEFR`) pada teks tampilan pengguna.
5. Ujian Kelulusan Kota 4 (`ujian-kobe`): tepat 24 soal tanpa bantuan (`bare: True`), `passScore == 0.85`,
   skema kompatibel `ExamContent`/`Question` (`L04`, `L07`, `L09`), >= 65% kontekstual, mencakup seluruh
   Can-do `K1`–`K8` minimal 3 soal per Can-do, 0 label terlarang, 0 kebocoran teks Jepang di prompt `L07`.
6. Validasi penuh 100% lulus menggunakan validator resmi JS repo (`scripts/check-paw-course.mjs` dan
   `scripts/check-paw-sessions.mjs`) pada folder temporer yang otomatis dibersihkan.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
GEN_DIR = os.path.dirname(TESTS_DIR)
REPO_ROOT = os.path.dirname(os.path.dirname(GEN_DIR))
if GEN_DIR not in sys.path:
    sys.path.insert(0, GEN_DIR)

from n4.batch3 import build_okayama_all  # noqa: E402
from n4.kanji_kobe import by_paw as kobe_kanji_by_paw  # noqa: E402
from n4.kobe_batch1 import build_kobe_batch1  # noqa: E402
from n4.kobe_batch3 import build_kobe_batch3  # noqa: E402
from n4.kobe_common import BASE_PRIOR_KNOWN  # noqa: E402
from n5.kanji import KANJI as N5_KANJI  # noqa: E402

EXPECTED_PATTERNS = {
    'paw-64': ['shieki-ukemi', 'you-to-suru', 'you-to-shinai'],
    'paw-65': ['kogo-shukuyaku', 'tte-kke', 'toka-nanka'],
    'paw-66': ['mitaina-rashii-khas', 'ppoi', 'garu-tagaru'],
    'paw-67': ['kawari-ni', 'tabi-ni', 'tsuide-ni'],
    'paw-68': ['ba-yokatta', 'te-okeba-yokatta', 'noni-kontras'],
}

KANA_RE = re.compile(r'^[\u3041-\u3096\u30a1-\u30faー]+$')
LATIN_RE = re.compile(r'[A-Za-z]')
JP_RE = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')
FORBIDDEN_LEVEL_LABEL_RE = re.compile(r'\b(?:JLPT|N5|N4|N3|N2|N1|CEFR)\b')


def _collect_user_facing_strings(paw):
    """Kumpulkan seluruh teks tampilan pengguna pada objek Paw untuk audit label terlarang."""
    texts = [paw['title']['id'], paw['title']['en']]
    for w in paw['words']:
        texts.extend([w['meaning']['id'], w['meaning']['en']])
    for pat in paw['patterns'].values():
        texts.extend([pat['title'], pat['reason']['id'], pat['reason']['en']])
    for step in paw['steps']:
        texts.extend([step['title']['id'], step['title']['en']])
        for card in step['cards']:
            if 'body' in card:
                texts.extend([card['body']['id'], card['body']['en']])
            for ex in card.get('examples', []):
                texts.extend([ex['meaning']['id'], ex['meaning']['en']])
        for q in step['exercises']:
            if 'prompt' in q:
                texts.extend([q['prompt']['id'], q['prompt']['en']])
            if 'cue' in q:
                texts.extend([q['cue']['id'], q['cue']['en']])
            if 'meaning' in q and isinstance(q['meaning'], dict):
                texts.extend([q['meaning'].get('id', ''), q['meaning'].get('en', '')])
    return texts


def _collect_exam_user_facing_strings(exam):
    """Kumpulkan seluruh teks tampilan pengguna pada objek Ujian untuk audit label terlarang."""
    texts = [
        exam['title']['id'],
        exam['title']['en'],
        exam['theme']['id'],
        exam['theme']['en'],
    ]
    for q in exam['questions']:
        if q.get('instruction'):
            texts.append(q['instruction'])
        if q.get('context'):
            texts.append(q['context'])
        if q.get('section'):
            texts.append(q['section'])
        prompt = q.get('prompt', {})
        for field in ('id', 'jp', 'before', 'after'):
            if prompt.get(field):
                texts.append(prompt[field])
        texts.extend(q.get('choices', []))
        texts.extend(q.get('accept', []))
    return texts


class KobeBatch3Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = build_kobe_batch3(with_sessions=True, assume_clips=True)
        cls.paws = cls.bundle['paws']
        cls.ujian = cls.bundle['ujian']
        cls.kobe_b1_paws = build_kobe_batch1(with_sessions=False, assume_clips=True)
        cls.okayama_paws = build_okayama_all(with_sessions=False, assume_clips=True)

    def test_idempotent_build_and_schema(self):
        again = build_kobe_batch3(with_sessions=True, assume_clips=True)
        self.assertEqual([p['id'] for p in again['paws']], [p['id'] for p in self.paws])
        self.assertEqual(len(again['ujian']['questions']), 24)

        self.assertEqual(len(self.paws), 5)
        self.assertEqual([p['id'] for p in self.paws], [f'paw-{n}' for n in range(64, 69)])
        self.assertEqual([p['prev'] for p in self.paws], [f'paw-{n}' for n in range(63, 68)])

        required_keys = {'id', 'prev', 'title', 'words', 'carriers', 'patterns', 'steps'}
        for paw in self.paws:
            self.assertEqual(set(paw.keys()), required_keys, f"{paw['id']}: schema keys mismatch")
            self.assertTrue(paw['title']['id'] and paw['title']['en'])
            self.assertEqual([s['key'] for s in paw['steps']], ['one', 'two', 'three', 'four', 'palm', 'review'])
            for step in paw['steps']:
                self.assertIn('sessions', step, f"{paw['id']}.{step['key']}: sessions missing")
                self.assertGreaterEqual(len(step['sessions']), 1)

    def test_30_kobe_kanji_slot_12_to_16_exact_and_zero_overlap(self):
        n5_chars = {entry['char'] for entry in N5_KANJI}
        okayama_chars = {c['char'] for p in self.okayama_paws for c in p['carriers']}
        kobe_b1_chars = {c['char'] for p in self.kobe_b1_paws for c in p['carriers']}
        self.assertEqual(len(n5_chars), 100)
        self.assertEqual(len(okayama_chars), 96)
        self.assertEqual(len(kobe_b1_chars), 36)

        all_kobe_b3_kanji = []
        for paw in self.paws:
            pid = paw['id']
            num = int(pid.replace('paw-', ''))
            expected_entries = kobe_kanji_by_paw(num)
            expected_chars = [e['char'] for e in expected_entries]
            expected_carriers = [e['carrier']['jp'] for e in expected_entries]

            actual_chars = [c['char'] for c in paw['carriers']]
            actual_carriers = [c['jp'] for c in paw['carriers']]

            self.assertEqual(len(actual_chars), 6, f'{pid}: harus tepat 6 kanji')
            self.assertEqual(actual_chars, expected_chars, f'{pid}: kanji tidak sesuai slot kanji_kobe.py')
            self.assertEqual(actual_carriers, expected_carriers, f'{pid}: kata pembawa tidak sesuai kanji_kobe.py')
            for c in paw['carriers']:
                self.assertIn(c['char'], c['jp'], f"{pid}: {c['char']} tidak muncul di {c['jp']}")
                self.assertTrue(KANA_RE.match(c['reading']), f"{pid}: reading bukan kana murni: {c['reading']}")
            all_kobe_b3_kanji.extend(actual_chars)

        self.assertEqual(len(all_kobe_b3_kanji), 30)
        self.assertEqual(len(set(all_kobe_b3_kanji)), 30, 'Ada duplikasi kanji antar-paw Kobe Batch 3')
        self.assertEqual(set(all_kobe_b3_kanji) & n5_chars, set(), 'Ada kanji Kobe Batch 3 bentrok dengan N5')
        self.assertEqual(set(all_kobe_b3_kanji) & okayama_chars, set(), 'Ada kanji Kobe Batch 3 bentrok dengan Okayama')
        self.assertEqual(set(all_kobe_b3_kanji) & kobe_b1_chars, set(), 'Ada kanji Kobe Batch 3 bentrok dengan Kobe Batch 1')

    def test_15_patterns_and_zero_overlap_with_okayama_and_kobe_b1(self):
        okayama_patterns = {k for p in self.okayama_paws for k in p['patterns']}
        kobe_b1_patterns = {k for p in self.kobe_b1_paws for k in p['patterns']}
        total_patterns = []
        for paw in self.paws:
            pid = paw['id']
            pat_keys = list(paw['patterns'].keys())
            self.assertEqual(pat_keys, EXPECTED_PATTERNS[pid], f'{pid}: pola tidak sesuai blueprint')
            total_patterns.extend(pat_keys)
        self.assertEqual(len(total_patterns), 15)
        self.assertEqual(len(set(total_patterns)), 15, 'Ada duplikasi kunci pola di Batch 3 Kobe')
        self.assertEqual(set(total_patterns) & okayama_patterns, set(), 'Ada pola Kobe Batch 3 bentrok dengan Okayama')
        self.assertEqual(set(total_patterns) & kobe_b1_patterns, set(), 'Ada pola Kobe Batch 3 bentrok dengan Kobe Batch 1')

    def test_vocab_quota_no_leaks_and_no_forbidden_level_labels(self):
        seen_word_keys = set(BASE_PRIOR_KNOWN.keys())
        for paw in self.kobe_b1_paws:
            for w in paw['words']:
                seen_word_keys.add(w['key'])

        for paw in self.paws:
            pid = paw['id']
            main_words = [w for w in paw['words'] if not w.get('form')]
            self.assertGreaterEqual(len(main_words), 14, f'{pid}: kosakata utama kurang dari 14 ({len(main_words)})')
            self.assertLessEqual(len(main_words), 16, f'{pid}: kosakata utama melebihi 16 ({len(main_words)})')

            local_ex_keys = set()
            for w in paw['words']:
                key = w['key']
                self.assertNotIn(key, seen_word_keys, f'{pid}: duplikat/bentrok word key {key}')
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
                                f'{pid}.{ex_key}: prompt bocor teks Jepang ({loc}): {ex["prompt"][loc]}',
                            )
                    if ex['kind'] == 'drill' and ex.get('jp'):
                        self.assertFalse(LATIN_RE.search(ex['jp']), f'{pid}.{ex_key}: romaji di drill jp')

            for txt in _collect_user_facing_strings(paw):
                self.assertFalse(
                    FORBIDDEN_LEVEL_LABEL_RE.search(txt),
                    f'{pid}: teks pengguna memuat label tingkat terlarang: {txt!r}',
                )

    def test_ujian_kobe_24_questions_schema_cando_and_rules(self):
        u = self.ujian
        self.assertEqual(u['id'], 'ujian-kobe')
        self.assertEqual(u['city'], 'kobe')
        self.assertEqual(u['passScore'], 0.85)
        self.assertEqual(u['badge'], 'tamat-kobe')
        self.assertEqual(u['letter'], 'surat-k8')
        self.assertTrue(u['title']['id'] and u['title']['en'])
        self.assertTrue(u['theme']['id'] and u['theme']['en'])

        qs = u['questions']
        self.assertEqual(len(qs), 24, 'ujian-kobe harus memiliki tepat 24 soal')

        qids = set()
        contextual_count = 0
        cando_counts = {f'K{i}': 0 for i in range(1, 9)}
        sections = set()

        for q in qs:
            qid = q['id']
            self.assertNotIn(qid, qids, f'ujian-kobe: ID soal kembar {qid}')
            qids.add(qid)
            self.assertTrue(q.get('bare'), f'{qid}: soal ujian kelulusan harus tanpa bantuan (bare: True)')
            self.assertIn(q['type'], {'L04', 'L07', 'L09'}, f'{qid}: tipe soal tidak didukung: {q["type"]}')
            self.assertGreaterEqual(len(q.get('items', [])), 1, f'{qid}: items kosong')
            sections.add(q['section'])

            if q['type'] in ('L04', 'L09'):
                choices = q['choices']
                self.assertGreaterEqual(len(choices), 3, f'{qid}: pilihan kurang dari 3')
                self.assertEqual(len(set(choices)), len(choices), f'{qid}: ada pilihan kembar')
                self.assertIn(q['answer'], choices, f'{qid}: jawaban tidak ada di daftar pilihan')
                if q['type'] == 'L09':
                    self.assertTrue(q['prompt'].get('before') or q['prompt'].get('after'))
                    self.assertTrue(q['prompt'].get('id'))
                if q.get('reading'):
                    self.assertTrue(q['prompt'].get('jp'))
                    for ch in choices:
                        self.assertTrue(KANA_RE.match(ch), f'{qid}: pilihan baca kanji harus kana murni: {ch}')
            elif q['type'] == 'L07':
                self.assertGreaterEqual(len(q['accept']), 1, f'{qid}: accept kosong')
                self.assertFalse(
                    JP_RE.search(q['prompt']['id']),
                    f'{qid}: prompt soal tulis L07 bocor teks Jepang: {q["prompt"]["id"]!r}',
                )
                for acc in q['accept']:
                    self.assertFalse(LATIN_RE.search(acc), f'{qid}: romaji di accept L07: {acc}')

            if q.get('contextual'):
                contextual_count += 1
            for cd in q.get('canDo', []):
                if cd in cando_counts:
                    cando_counts[cd] += 1

        self.assertEqual(len(sections), 8, 'ujian-kobe harus mencakup 8 bagian situasi Kobe')
        self.assertGreaterEqual(
            contextual_count / len(qs),
            0.65,
            f'Minimal 65% soal ujian-kobe harus kontekstual (aktual: {contextual_count}/{len(qs)})',
        )
        for cd, count in cando_counts.items():
            self.assertGreaterEqual(count, 3, f'Can-do {cd} harus terwakili minimal 3 soal (aktual: {count})')

        for txt in _collect_exam_user_facing_strings(u):
            self.assertFalse(
                FORBIDDEN_LEVEL_LABEL_RE.search(txt),
                f'ujian-kobe: teks pengguna memuat label tingkat terlarang: {txt!r}',
            )

    def test_js_validators_course_and_sessions(self):
        """Validasi keluaran JSON nyata `paw-64`..`paw-68` memakai `check-paw-course.mjs` & `check-paw-sessions.mjs`."""
        with tempfile.TemporaryDirectory(prefix='atum-kobe-b3-') as tmpdir:
            files = []
            for paw in self.paws:
                out_path = os.path.join(tmpdir, f"{paw['id']}.json")
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(paw, f, ensure_ascii=False, indent=2)
                files.append(out_path)

            prior_path = os.path.join(tmpdir, 'prior-keys.json')
            with open(prior_path, 'w', encoding='utf-8') as f:
                json.dump(sorted(BASE_PRIOR_KNOWN.keys()), f, ensure_ascii=False)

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

// Proxy clips: seluruh teks Jepang Kobe dianggap valid karena klip suara direkam pada tahap voice build.
const clips = new Proxy({{}}, {{ get: (_, prop) => typeof prop === 'string' && prop.length > 0 }})

// Mock items map untuk 30 kanji Kobe slot 12-16.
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
for (const paw of paws) {{
  problems.push(...checkPawCourse(paw, new Set(priorCourse), clips, items))
  for (const {{ key }} of paw.words) priorCourse.add(key)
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
console.log(`OK: ${{paws.length}} Kobe Batch 3 paws validated by check-paw-course.mjs & check-paw-sessions.mjs (0 problems)`)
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
