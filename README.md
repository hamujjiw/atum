# atum

**Learn Japanese from zero, a little every day.** atum is a web app that teaches Japanese to Indonesian speakers (with an English version too), with short daily lessons and a cat you design yourself.

**Try it:** https://atum.pet. Kana and the first city are free forever, with no ads. Paid plans for the later cities are on the way.

_Bahasa Indonesia: atum adalah aplikasi web untuk belajar bahasa Jepang dari nol bagi penutur bahasa Indonesia. Kana dan kota pertama gratis selamanya, tanpa iklan._

## What's inside

- **A route across Japan.** Cities follow the JLPT path: Fukuoka and Hiroshima (N5), Okayama and Kobe (N4), then Osaka, Kyoto, and Nagoya (N3). Each city has 24 Paw lessons and your cat travels between cities by Shinkansen.
- **Kana first, then kanji.** Hiragana and katakana come before the first Paw, with memory pictures and handwriting practice. Kanji starts gradually after that. Paw lessons never show romaji; furigana appears only on kanji you have not learned yet.
- **Every item is taught before it is tested.** Patterns are the backbone and new words fill them. New words are introduced in small interleaved batches (G7/G10) with immediate recognition practice before sentences.
- **Spaced repetition** for words, patterns, kana, and kanji, plus practice modes and a 60-second flash challenge.
- **Placement test.** You pick a level and it checks what you know, so people who already know some Japanese start at the right city or Paw.
- **Character chats, stories, and letters.** You role-play with the other cats, read illustrated stories, and receive Tegami letters. Every character has its own voice.
- **Your own cat.** Design your own cat, collect costume sets with Koban, earn badges, and keep your learning streak with automatic rest days.
- **Exam practice and printable books.** JLPT-style practice for N5 to N3, a JFT Basic practice exam, and a PDF book for every Paw.
- **Content:** 168 Paws across 7 cities (N5 to N3), 2,600+ words, 340 grammar patterns, 650+ kanji, and 34,000+ recorded voice clips.

## Tech

- React 19, TypeScript (strict), Vite, React Router, and CSS Modules with design tokens. There are no UI or animation libraries.
- Supabase for Google and email sign-in and cloud save, with row-level security. Progress is stored on the device first and synced in the background. Guests never send data to a server.
- An installable PWA with a hand-written service worker.
- **Curriculum as code.** Python specs in `tools/content-generator` generate the JSON in `content/`. The generator and `npm run check:content` reject any item that is used before it is taught.
- Voice from Azure AI Speech, packed into small audio bundles by `scripts/voice`.
- Playwright end-to-end tests in `tests/e2e`.
- Hosted on Cloudflare, with Android and iOS shells built with Capacitor (not released yet).

## Running locally

```sh
npm install
npm run dev
```

Without Supabase variables the app uses a simulated account stored in the browser, and demo mode is on, so you can jump straight to sample progress. To connect a real Supabase project locally, create a local `.env` (gitignored) with `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optionally `VITE_GOOGLE_CLIENT_ID`.

```sh
npm run build           # typecheck + production build to dist/
npm run lint
npx prettier --check --ignore-unknown <changed files>
npm run check:content   # validate lessons: structure and "teach before test"
npm run test:e2e        # Playwright tests (starts its own dev server)
```

To rebuild the content after editing the curriculum specs:

```sh
python3 tools/content-generator/build.py && npx prettier --write "content/**/*.json" && npm run check:content
```

## Project layout

```
content/      lessons, units, exams, chats, stories, translations (generated)
src/domain/   pure logic: spaced repetition, streaks, XP, koban, session builder, placement
src/services/ local storage and Supabase sync behind one service layer
src/screens/  app screens
tools/        content generator and scene generators
docs/         product and curriculum documents in Indonesian (see docs/README.md)
```

`CLAUDE.md` holds the project rules: writing style, design tokens, accessibility, and the decisions behind each feature.

## Credits

- Stroke order data: [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel, CC BY-SA 3.0.
- Font: Plus Jakarta Sans, SIL Open Font License.
- Voices: Azure AI Speech neural voices.

## License

- **Code:** [MIT License](LICENSE).
- **Brand, characters, artwork, audio, and learning content:** all rights reserved. This covers the atum name and logo, the cats, the illustrations, the voice clips, the curriculum, and the interface text. See [LICENSE-ASSETS.md](LICENSE-ASSETS.md) for the full list. You can read them here, but you may not reuse them without permission.
- **Third-party data and fonts** keep their own licenses, listed under Credits.
