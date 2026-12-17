# Working rules for coding agents (atum)

These rules apply to every agent working in this repository (Gemini/Antigravity, Devin, Codex, Claude and others).
Product, language, design and curriculum rules live in `CLAUDE.md` and the documents it links (`docs/Keputusan_atum.md`,
`docs/Pedoman_Kurikulum_atum.md`, `docs/Standar_Kualitas_Produk_atum.md`). Read them before changing code in an area. If this file and `CLAUDE.md` disagree on a
product rule, `CLAUDE.md` wins; on workflow, this file wins.

## Branches and pull requests

1. Always start a branch from the latest `origin/claude/new-session-2823kr`:
   `git fetch origin claude/new-session-2823kr && git switch -c <branch> origin/claude/new-session-2823kr`.
   Never branch from another unmerged branch. Before opening a PR, check
   `git merge-base HEAD origin/claude/new-session-2823kr` equals the current tip of that branch (rebase if not).
2. One task = one branch = one small PR, aimed at `claude/new-session-2823kr`. Keep it to one area and roughly fewer
   than 20 commits. Split unrelated fixes into separate PRs.
3. Do not merge your own PR. The owner (or the pilot session) reviews and merges.

## Before every push

Run all of these and push only when they pass (target < 15 minutes per PR):

```sh
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run check:content
npm run build
npm run check:load
npx playwright test -c tests/playwright.config.ts <relevant spec files> --trace off
```

- Run only the fast e2e specs that cover what you changed (flows, content, progress, layout). Do not push with failing
  tests.
- Heavy suites (`paw-course.spec.ts` / teach, `furigana-sweep.spec.ts`, `reading-fit.spec.ts`, `bank-gap.spec.ts`,
  `aid-rules.spec.ts`) run in the parallel 14-shard GitHub Actions workflow (`.github/workflows/e2e-full.yml`), NOT
  locally on every PR. Agents must NOT sit waiting on the full suite locally.
- `CI & Full App Artifact` (`.github/workflows/ci-artifact.yml`: typecheck, lint, format check, check:content,
  build, check:load, and the full-app artifact) runs automatically on every pull request to `claude/new-session-2823kr` (the
  repository is public, so Actions minutes are free; decision 2 December 2026). A PR must be green there before merge.
- The full e2e workflow (`e2e-full.yml`) still runs ONLY by manual `workflow_dispatch`
  (Actions > Full E2E > Run workflow; the optional `shards` input picks shards, e.g. `[6, 14]`): before a city release,
  and for large PRs (sync, account, admin, layout) when the reviewer asks. It MUST be green before the owner lifts
  `MAINTENANCE_LOCK` or before releasing a new city. If a full-suite shard goes red later, fix it in a small follow-up
  PR.
- Layout specs assume a fixed-width (1 em) Japanese font. On a machine without Hiragino, Noto Sans JP or Yu Gothic,
  install one and use `tests/fontconfig/fonts.conf` (copy it to `~/.config/fontconfig/`), or reading-fit fails falsely.
- Do not weaken, skip or delete a test to get green. A test may change only when the rule it checks has changed;
  write the rule and its source (commit or document) in the commit message.
- Test progress and screens with a new account, and with an existing account when the change touches saved data.
  Run WebKit projects too when the change affects layout or Safari (`tests/playwright.config.ts` lists them).

## Content

- Never edit `content/*.json` by hand. Change the specs in `tools/content-generator/`, then run
  `python3 tools/content-generator/build.py`, `npm run format` and `npm run check:content`.
- The generator must stay deterministic: two builds from the same source give the same files. Do not introduce
  unordered set iteration, randomness or time into generated output.
- Japanese text changes need new voice clips (`npm run voice`); keep existing clips, never re-record them in bulk.
- Commit text files with LF line endings (`.gitattributes` enforces this).

## New cities

- A new city (Okayama, Kobe, ...) must follow `docs/Cetak_Biru_Kota_atum.md`: its metrics stay inside the
  Fukuoka + Hiroshima baseline unless a named exception approved by the owner is listed in
  `scripts/city-blueprint-exceptions.json`. `npm run check:content` fails otherwise.
- Paste the full table from `node scripts/city-metrics.mjs` (all cities side by side) into every PR that adds or
  changes a city's content.

## Claims and PR descriptions

- Never claim "100%", "0 missing", "all pass" or similar without pasting the exact command and its output in the PR.
- Every PR description must contain: root cause, what changed, the test commands with their results, and what was
  NOT verified.

## Forbidden

- Deploying, or changing Vercel settings or environment variables (including `MAINTENANCE_LOCK`).
- Changing the production Supabase database (schema, data, policies). Migrations go in `supabase/migrations/` and are
  applied by the owner.
- Putting a model or tool name in commit messages (no `Co-Authored-By` lines naming a model).
- Adding new external services, UI libraries or animation libraries (see `CLAUDE.md`, rules 1 and 7).

## Decision documents

- One rule lives in one place. When a new decision replaces an old one, update that section and delete the replaced
  text instead of adding a second, conflicting paragraph.
- Record product and technical decisions in `docs/Keputusan_atum.md` (the right numbered section) and curriculum rules
  in `docs/Pedoman_Kurikulum_atum.md`.
