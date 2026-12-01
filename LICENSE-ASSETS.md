# atum assets and content: all rights reserved

Copyright (c) 2026 Tim atum. All rights reserved.

The [MIT License](LICENSE) covers the **source code** of atum only. It does **not** cover the atum brand, characters, artwork, audio, or learning content listed below. These remain the exclusive property of the author and may not be copied, modified, redistributed, or used in other products, commercial or not, without written permission.

## What is reserved

1. **Brand:** the name "atum", the paw logo and paw mark, the app icons, and the overall visual identity.
   - `public/favicon.svg`, `public/icons/`, `public/manifest.webmanifest`
   - `src/components/ui/pawShape.ts`, `src/components/ui/Logo.tsx`
2. **Characters and artwork:** the cats Atum, Miko, Ace, and Mochi, the cat rigs in every growth stage, the coat patterns, costumes, outfits, and host looks, and all scene and city illustrations, including 3D renders.
   - `src/assets/cat/`, `src/assets/scene/`, `src/assets/kota/`
   - `src/components/ui/catRigs.ts`, `src/components/ui/coatArt.ts`, `src/components/ui/costumeArt.ts`
   - the drawing data inside `tools/scene-generator/`
3. **Audio:** all recorded voice clips and audio packs.
   - `src/assets/voice/`
4. **Learning content:** the curriculum, lessons, exercises, sentences, translations, character chats, stories, city signs, glossary, and placement tests.
   - `content/`, except `content/strokes.json` and `content/strokes-kanji.json` (see below)
   - every curriculum specification and script under `tools/content-generator/`, in any folder that exists now or is added later (for example `kota1/`, `kota2/`, `mnn1/`, `n4/`, `n5/`, `tegami/`, and the `paw*.py` specifications): the words, sentences, translations, lesson and exam plans, dialogue, letters, and other teaching text they contain. The builder and checker logic in that folder (for example `core.py`, `sessions.py`, `build.py`, `letters.py`, `pedoman.py`, `audit.py`, the `check_*.py` checkers, and tests) stays under the MIT License. Where one file holds both, the data and text in it are reserved and the code around them is MIT.
   - the documents in `docs/`
5. **Interface text and character writing:** the wording in `src/strings/`, including the characters' lines.

You may view these files as part of the public repository, and you may run the app locally for personal study or for evaluating and contributing to the code. Any other use needs permission.

## Third-party material

These keep their own licenses and are not claimed by the author:

- `content/strokes.json` and `content/strokes-kanji.json`: kana and kanji stroke order data from [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel and contributors, licensed under CC BY-SA 3.0. Changes made for atum are shared under the same license.
- Plus Jakarta Sans (installed through npm, not stored in this repository), SIL Open Font License.

## Forks

If you fork atum to build your own app, keep the MIT-licensed code, then replace the name, logo, characters, artwork, audio, and content with your own.

## Contact

For permission requests, open an issue on this repository.
