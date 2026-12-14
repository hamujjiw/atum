# atum

**Learn Japanese from zero, a little every day.** atum is a free web app that teaches Japanese to Indonesian speakers (with an English version too), with short daily lessons and a cat you design yourself.

**Try it:** https://atumu.vercel.app · free, no ads, no subscription

_Bahasa Indonesia: atum adalah aplikasi web gratis untuk belajar bahasa Jepang dari nol bagi penutur bahasa Indonesia, tanpa iklan dan tanpa langganan._

## What's inside

- **A route across Japan.** Cities follow the JLPT path: Fukuoka and Hiroshima (N5), Okayama and Kobe (N4), plus Osaka, Kyoto, and Nagoya (N3, staged behind `HIDDEN_CITIES` while in review). Each city is broken into Paw lessons and your cat travels between cities by Shinkansen.
- **Kana first, then kanji.** Kana is taught inside lessons, at most four new letters per session. Kanji starts gradually only after kana is done. Romaji support switches off once you can read kana.
- **Every item is taught before it is tested.** Patterns are the backbone and new words fill them. New words are introduced in small interleaved batches (G7/G10) with immediate recognition practice before sentences.
- **Spaced repetition** for words, patterns, kana, and kanji, plus practice modes and a 60-second flash challenge.
- **Placement test.** It adapts as you answer, so people who already know some Japanese start at the right city or Paw.
- **Character chats, stories, and letters.** You role-play with the other cats in 11 settings, read illustrated stories, and receive Tegami letters. Every character has its own voice.
- **Your own cat.** Design your own cat, collect costume sets with Koban, earn badges, and keep your learning streak with automatic rest days.
- **Content:** 156 Paws across 7 cities (N5–N3), 840+ vocabulary items, 210 grammar patterns, 666 kanji, and 21,000+ recorded voice clips.

## Tech

- React 19, TypeScript (strict), Vite, React Router, and CSS Modules with design tokens. There are no UI or animation libraries.
- Supabase for Google and email sign-in and cloud save, with row-level security. Progress is stored on the device first and synced in the background. Guests never send data to a server.
- An installable PWA with a hand-written service worker.
- **Curriculum as code.** Python specs in `tools/content-generator` generate the JSON in `content/`. The generator and `npm run check:content` reject any item that is used before it is taught.
- Voice from Azure AI Speech, packed into small per-unit audio bundles by `scripts/voice`.
- Playwright end-to-end tests in `tests/e2e`.

## Running locally

```sh
npm install
npm run dev
```

Without Supabase variables the app uses a simulated account stored in the browser, and demo mode is on, so you can jump straight to sample progress. To connect a real Supabase project locally, create a local `.env` (gitignored) with `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optionally `VITE_GOOGLE_CLIENT_ID`.

```sh
npm run build           # typecheck + production build to dist/
npm run lint
npm run format:check
npm run check:content   # validate lessons: structure and "teach before test"
npm run test:e2e        # Playwright tests (starts its own dev server)
```

To rebuild the content after editing the curriculum specs:

```sh
python3 tools/content-generator/build.py && npm run format && npm run check:content
```

## Project layout

```
content/      lessons, units, exams, chats, stories, translations (generated)
src/domain/   pure logic: spaced repetition, streaks, XP, cat growth, session builder, placement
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
