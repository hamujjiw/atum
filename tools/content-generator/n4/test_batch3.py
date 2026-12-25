"""Unit test & validasi penuh Batch 3 Kota 3 Okayama N4 (`paw-49`..`paw-52`), konsolidasi penuh 16 Paw (`paw-37`..`paw-52`, 96/96 Kanji N4) & Tes Tiket Okayama -> Kobe (`tiket-kobe`).

Memverifikasi:
1. Batch 3: 4 Paw (`paw-49`..`paw-52`), 12 pola tata bahasa N4, 24 kanji N4 unik baru tepat sesuai blueprint.
2. Konsolidasi penuh Batch 1 + Batch 2 + Batch 3:
   - 16 Paw (`paw-37`..`paw-52`), rantai `prev` kontinyu (`paw-36`..`paw-51`).
   - 48 pola tata bahasa N4 unik (3 per Paw).
   - 96/96 Kanji N4 unik tepat sesuai Tabel 4.1 `docs/arsip/Pemetaan_Okayama_N4_atum.md`.
   - 0 bentrok dengan 100 kanji N5 (`n5/kanji.py`), 0 duplikasi kanji antar-paw, 0 duplikasi word key lintas N5 + seluruh N4.
   - 0 referensi Hiroshima/Miyajima/okonomiyaki/momiji manju/trem Hiroshima.
   - 0 kebocoran romaji atau aksara Jepang pada prompt tulis ID/EN.
3. Tes Tiket `tiket-kobe`:
   - Tepat 20 soal tanpa bantuan (`bare: True`), `id == 'tiket-kobe'`, `passScore == 0.85`.
   - Skema kompatibel penuh dengan `ExamContent` / `Question` (`L04`, `L07`, `L09`).
   - >= 65% soal kontekstual, mencakup seluruh Can-do `O1`–`O6` minimal 3 soal tiap Can-do.
   - Bebas referensi Hiroshima/Miyajima, bebas kebocoran romaji/jawaban di prompt.
4. Validasi langsung output JSON `paw-49`..`paw-52` (serta penuh `paw-37`..`paw-52`) lewat
   `scripts/check-paw-course.mjs` dan `scripts/check-paw-sessions.mjs` (0 problems).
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
from n4.batch3 import build_okayama_all, build_okayama_batch3, build_ticket_kobe  # noqa: E402
from n4.common import BASE_N5_KNOWN  # noqa: E402
from n5.kanji import KANJI as N5_KANJI  # noqa: E402

EXPECTED_KANJI_ALL = {
    'paw-37': ['岡', '道', '近', '遠', '乗', '降'],
    'paw-38': ['作', '料', '理', '味', '肉', '桃'],
    'paw-39': ['音', '楽', '静', '便', '利', '室'],
    'paw-40': ['開', '閉', '旅', '館', '置', '忘'],
    'paw-41': ['決', '計', '画', '島', '船', '試'],
    'paw-42': ['病', '院', '薬', '体', '熱', '晴'],
    'paw-43': ['急', '城', '橋', '歩', '渡', '園'],
    'paw-44': ['習', '勉', '強', '使', '貯', '通'],
    'paw-45': ['重', '軽', '甘', '買', '物', '選'],
    'paw-46': ['祭', '予', '報', '風', '雲', '雪'],
    'paw-47': ['落', '怒', '褒', '盗', '壊', '割'],
    'paw-48': ['働', '早', '帰', '許', '頼', '運'],
    'paw-49': ['知', '考', '質', '問', '調', '美'],
    'paw-50': ['客', '席', '待', '座', '茶', '様'],
    'paw-51': ['申', '参', '届', '送', '助', '礼'],
    'paw-52': ['始', '終', '着', '発', '次', '別'],
}

EXPECTED_PATTERNS_B3 = {
    'paw-49': ['ka-dou-ka', 'no-wa-ga', 'node'],
    'paw-50': ['sonkeigo-tokushu', 'o-kudasai', 'o-ni-narimasu'],
    'paw-51': ['kenjougo-tokushu', 'o-shimasu', 'te-itadakemasenka'],
    'paw-52': ['tokoro', 'ta-bakari', 'aida-ni'],
}

FORBIDDEN_HIROSHIMA = [
    '広島',
    'ひろしま',
    'hiroshima',
    '宮島',
    'みやじま',
    'miyajima',
    'おこのみやき',
    'お好み焼き',
    'okonomiyaki',
    'もみじまんじゅう',
    'momiji',
    'ろめんでんしゃ',
    '路面電車',
]

KANA_RE = re.compile(r'^[\u3041-\u3096\u30a1-\u30faー]+$')
LATIN_RE = re.compile(r'[A-Za-z]')
JP_RE = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')


class OkayamaBatch3AndConsolidatedTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.batch1 = build_okayama_batch1(with_sessions=False, assume_clips=True)
        cls.batch2 = build_okayama_batch2(with_sessions=False, assume_clips=True)
        cls.paws_b3 = build_okayama_batch3(with_sessions=True, assume_clips=True)
        cls.paws_all = build_okayama_all(with_sessions=True, assume_clips=True)
        cls.ticket = build_ticket_kobe()

    def test_batch3_count_ids_and_schema(self):
        self.assertEqual(len(self.paws_b3), 4)
        self.assertEqual([p['id'] for p in self.paws_b3], ['paw-49', 'paw-50', 'paw-51', 'paw-52'])
        self.assertEqual([p['prev'] for p in self.paws_b3], ['paw-48', 'paw-49', 'paw-50', 'paw-51'])

        required_keys = {'id', 'prev', 'title', 'words', 'carriers', 'patterns', 'steps'}
        for paw in self.paws_b3:
            self.assertEqual(set(paw.keys()), required_keys, f"{paw['id']}: schema keys mismatch")
            self.assertIn('id', paw['title'])
            self.assertIn('en', paw['title'])
            self.assertEqual([s['key'] for s in paw['steps']], ['one', 'two', 'three', 'four', 'palm', 'review'])
            for step in paw['steps']:
                self.assertIn('sessions', step, f"{paw['id']}.{step['key']}: sessions missing")
                self.assertGreaterEqual(len(step['sessions']), 1)

    def test_batch3_patterns_and_kanji(self):
        total_patterns = 0
        b3_chars = []
        for paw in self.paws_b3:
            pid = paw['id']
            pat_keys = list(paw['patterns'].keys())
            self.assertEqual(pat_keys, EXPECTED_PATTERNS_B3[pid], f'{pid}: pola tidak sesuai blueprint')
            total_patterns += len(pat_keys)

            chars = [c['char'] for c in paw['carriers']]
            self.assertEqual(chars, EXPECTED_KANJI_ALL[pid], f'{pid}: kanji tidak sesuai blueprint')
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
            b3_chars.extend(chars)

        self.assertEqual(total_patterns, 12)
        self.assertEqual(len(b3_chars), 24)
        self.assertEqual(len(set(b3_chars)), 24)

    def test_consolidated_16_paws_48_patterns_96_kanji_zero_overlap(self):
        self.assertEqual(len(self.paws_all), 16)
        self.assertEqual([p['id'] for p in self.paws_all], [f'paw-{n}' for n in range(37, 53)])
        self.assertEqual([p['prev'] for p in self.paws_all], [f'paw-{n}' for n in range(36, 52)])

        n5_chars = {entry['char'] for entry in N5_KANJI}
        self.assertEqual(len(n5_chars), 100)

        all_patterns = []
        all_kanji = []
        seen_word_keys = set(BASE_N5_KNOWN.keys())

        for paw in self.paws_all:
            pid = paw['id']
            all_patterns.extend(paw['patterns'].keys())
            chars = [c['char'] for c in paw['carriers']]
            self.assertEqual(chars, EXPECTED_KANJI_ALL[pid], f'{pid}: kanji tidak sesuai Tabel 4.1')
            all_kanji.extend(chars)

            for w in paw['words']:
                key = w['key']
                self.assertNotIn(key, seen_word_keys, f'{pid}: duplikat word key {key}')
                seen_word_keys.add(key)
                self.assertTrue(KANA_RE.match(w['jp']), f"{pid}: jp bukan kana murni: {w['jp']} ({key})")
                self.assertTrue(w['meaning']['id'] and w['meaning']['en'])

        self.assertEqual(len(all_patterns), 48, 'Total pola N4 harus tepat 48')
        self.assertEqual(len(set(all_patterns)), 48, 'Ada duplikasi kunci pola N4 antar-paw')
        self.assertEqual(len(all_kanji), 96, 'Total kanji N4 harus tepat 96')
        self.assertEqual(len(set(all_kanji)), 96, 'Ada duplikasi kanji N4 antar-paw')
        self.assertEqual(set(all_kanji) & n5_chars, set(), 'Ada kanji N4 bentrok dengan 100 kanji N5')

    def test_batch3_prompts_no_leaks_and_authentic_okayama(self):
        for paw in self.paws_b3:
            pid = paw['id']
            local_ex_keys = set()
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

            blob = json.dumps(paw, ensure_ascii=False).lower()
            for bad in FORBIDDEN_HIROSHIMA:
                self.assertNotIn(bad.lower(), blob, f'{pid}: ditemukan referensi salah kota "{bad}"')

    def test_ticket_kobe_schema_cando_and_authenticity(self):
        t = self.ticket
        self.assertEqual(t['id'], 'tiket-kobe')
        self.assertEqual(t['fromCity'], 'okayama')
        self.assertEqual(t['toCity'], 'kobe')
        self.assertAlmostEqual(t['passScore'], 0.85)
        self.assertIn('id', t['title'])
        self.assertIn('en', t['title'])

        qs = t['questions']
        self.assertEqual(len(qs), 20, 'Tes Tiket Okayama -> Kobe harus tepat 20 soal')

        seen_qids = set()
        contextual_count = 0
        cando_counts = {f'O{i}': 0 for i in range(1, 7)}
        allowed_types = {'L04', 'L07', 'L09'}

        for q in qs:
            qid = q['id']
            self.assertNotIn(qid, seen_qids, f'Duplikat id soal tiket: {qid}')
            seen_qids.add(qid)
            self.assertIn(q['type'], allowed_types, f'{qid}: tipe soal tidak didukung: {q["type"]}')
            self.assertTrue(q.get('bare') is True, f'{qid}: soal tiket wajib bare=True (tanpa bantuan)')
            self.assertTrue(q.get('items'), f'{qid}: items tidak boleh kosong')
            self.assertTrue(q.get('prompt', {}).get('id'), f'{qid}: prompt.id tidak boleh kosong')

            # Pastikan prompt ID tidak membocorkan teks Jepang (kanji/kana) kecuali prompt.jp khusus dialog/reading.
            self.assertFalse(
                JP_RE.search(q['prompt']['id']),
                f'{qid}: prompt.id bocor aksara Jepang: {q["prompt"]["id"]}',
            )

            if q['type'] in ('L04', 'L09'):
                choices = q['choices']
                answer = q['answer']
                self.assertEqual(len(choices), 3, f'{qid}: pilihan ganda harus 3 opsi')
                self.assertEqual(len(set(choices)), 3, f'{qid}: pilihan ganda duplikat')
                self.assertIn(answer, choices, f'{qid}: answer tidak ada di choices')
                for ch in choices:
                    self.assertFalse(LATIN_RE.search(ch), f'{qid}: romaji bocor di pilihan: {ch}')
                if q['type'] == 'L09':
                    self.assertIn('before', q['prompt'])
                    self.assertIn('after', q['prompt'])
            elif q['type'] == 'L07':
                self.assertGreaterEqual(len(q['accept']), 2, f'{qid}: L07 minimal 2 varian accept (kana & kanji)')
                for acc in q['accept']:
                    self.assertFalse(LATIN_RE.search(acc), f'{qid}: romaji bocor di accept: {acc}')

            if q.get('contextual'):
                contextual_count += 1
            for cd in q.get('canDo', []):
                if cd in cando_counts:
                    cando_counts[cd] += 1

        self.assertGreaterEqual(
            contextual_count / len(qs),
            0.65,
            f'Minimal 65% soal tiket harus kontekstual (aktual: {contextual_count}/{len(qs)})',
        )
        for cd, count in cando_counts.items():
            self.assertGreaterEqual(count, 3, f'Can-do {cd} harus terwakili minimal 3 soal (aktual: {count})')

        blob = json.dumps(t, ensure_ascii=False).lower()
        for bad in FORBIDDEN_HIROSHIMA:
            self.assertNotIn(bad.lower(), blob, f'tiket-kobe: ditemukan referensi salah kota "{bad}"')

    def test_js_validators_batch3_and_all_16_paws(self):
        """Validasi keluaran JSON nyata `paw-49`..`paw-52` DAN konsolidasi `paw-37`..`paw-52`
        memakai `scripts/check-paw-course.mjs` & `scripts/check-paw-sessions.mjs`."""
        with tempfile.TemporaryDirectory(prefix='atum-okayama-b3-') as tmpdir:
            b3_files = []
            for paw in self.paws_b3:
                out_path = os.path.join(tmpdir, f"{paw['id']}.json")
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(paw, f, ensure_ascii=False, indent=2)
                b3_files.append(out_path)

            all_files = []
            all_dir = os.path.join(tmpdir, 'all16')
            os.makedirs(all_dir, exist_ok=True)
            for paw in self.paws_all:
                out_path = os.path.join(all_dir, f"{paw['id']}.json")
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(paw, f, ensure_ascii=False, indent=2)
                all_files.append(out_path)

            prior_n5_path = os.path.join(tmpdir, 'prior-n5.json')
            with open(prior_n5_path, 'w', encoding='utf-8') as f:
                json.dump(sorted(BASE_N5_KNOWN.keys()), f, ensure_ascii=False)

            prior_b1b2 = set(BASE_N5_KNOWN.keys())
            for paw in (*self.batch1, *self.batch2):
                for w in paw['words']:
                    prior_b1b2.add(w['key'])
            prior_b1b2_path = os.path.join(tmpdir, 'prior-b1b2.json')
            with open(prior_b1b2_path, 'w', encoding='utf-8') as f:
                json.dump(sorted(prior_b1b2), f, ensure_ascii=False)

            content_dir = os.path.join(REPO_ROOT, 'content').replace('\\', '/')
            runner = os.path.join(tmpdir, 'run-validators.mjs')
            course_mod = os.path.join(REPO_ROOT, 'scripts', 'check-paw-course.mjs').replace('\\', '/')
            sessions_mod = os.path.join(REPO_ROOT, 'scripts', 'check-paw-sessions.mjs').replace('\\', '/')
            runner_code = f"""
import {{ readFileSync }} from 'node:fs'
import {{ pathToFileURL }} from 'node:url'

const {{ checkPawCourse }} = await import(pathToFileURL({json.dumps(course_mod)}).href)
const {{ checkPawSessions }} = await import(pathToFileURL({json.dumps(sessions_mod)}).href)

const clips = new Proxy({{}}, {{ get: (_, prop) => typeof prop === 'string' && prop.length > 0 }})

function buildPriorLexicon(upTo) {{
  const lex = {{ jp: new Map(), spellings: new Map() }}
  for (let n = 1; n <= upTo; n += 1) {{
    const p = JSON.parse(readFileSync(`${{{json.dumps(content_dir)}}}/paw-${{String(n).padStart(2, '0')}}.json`, 'utf8'))
    for (const entry of p.words) {{
      if (!lex.jp.has(entry.jp)) lex.jp.set(entry.jp, `${{p.id}}:${{entry.key}}`)
      for (const sp of entry.spellings ?? [])
        if (!lex.spellings.has(sp)) lex.spellings.set(sp, `${{p.id}}:${{entry.key}}`)
    }}
  }}
  return lex
}}

function validateSet(label, files, priorBase, priorUpTo) {{
  const paws = files.map((p) => JSON.parse(readFileSync(p, 'utf8')))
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
  const priorLexicon = buildPriorLexicon(priorUpTo)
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
    console.error(`[${{label}}] ` + problems.join('\\n'))
    process.exit(1)
  }}
  console.log(`OK [${{label}}]: ${{paws.length}} paws validated (0 problems)`)
}}

validateSet('batch3', {json.dumps(b3_files)}, JSON.parse(readFileSync({json.dumps(prior_b1b2_path)}, 'utf8')), 48)
validateSet('all16', {json.dumps(all_files)}, JSON.parse(readFileSync({json.dumps(prior_n5_path)}, 'utf8')), 36)
"""
            with open(runner, 'w', encoding='utf-8') as f:
                f.write(runner_code)

            res = subprocess.run(['node', runner], capture_output=True, text=True, encoding='utf-8')
            self.assertEqual(
                res.returncode,
                0,
                f'JS validator gagal:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}',
            )
            self.assertIn('OK [batch3]: 4 paws validated (0 problems)', res.stdout)
            self.assertIn('OK [all16]: 16 paws validated (0 problems)', res.stdout)


if __name__ == '__main__':
    unittest.main(verbosity=2)
