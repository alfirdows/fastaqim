# Third-party licences and credits

Fastaqim's own code, text and design are © alfirdows, all rights reserved (see `LICENSE`).
The parts below were made by others. Each is used under its own free licence, and this file keeps the proof.

---

## Tilawa: "Recite from memory" (Qur'an recitation mistake checker)

| | |
|---|---|
| What it does in Fastaqim | Listens on the reader's own device and points out missed, changed or extra words and skipped parts |
| Where | `next/v6/vendor/tilawa/tilawa.mjs` (and `vendor/tilawa/` on the main page after go-live), used by `fq-recite.js` |
| Version | `@tilawa/core` 1.0.0-rc.1 (npm), source commit `3b4ece92055b4bed5b6d8ba293caa308e1bf5404` of github.com/yazinsai/tilawa |
| Code licence | **MIT**, © 2026 yazinsai. Full text: `next/v6/vendor/tilawa/LICENSE-tilawa.txt` (copied unchanged below) |
| Model licence | **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/). Credit required: "Tilawa (tilawa.dev)" and its sources (below) |
| Is it stored on Fastaqim's site? | The engine code (about 1 MB) always. Once the one-time "Mirror Tilawa" workflow has run, also our own copy of the model files in `assets/tilawa/v1/` (lite 25 MB, full 68 MB, Qur'an reference 4.7 MB, ONNX Runtime web files), each checked against the SHA-256 published by Tilawa, so Recite does not depend on tilawa.dev staying online. This redistribution is allowed by CC BY 4.0 (checked 26 Dec 2026 in `docs/model-card.md`: spliced-clean and spliced-clean-lite weights, CC BY 4.0) as long as the credit stays: "Tilawa (tilawa.dev)", the CC BY 4.0 link and the sources below. The files are not altered. If our copy is missing or fails, the app falls back to `https://tilawa.dev/v1/`. |
| Privacy | Runs fully on the device. Fastaqim never sends the reader's voice anywhere and does not use Tilawa's optional "send a report" feature. |
| Checked | 24 Nov 2026: `LICENSE`, `NOTICE.md` and `docs/model-card.md` in the Tilawa repository |
| Credit shown in the app | Qur'an reader › Recite from memory › "Listening engine: Tilawa (tilawa.dev) · Credits" |

What MIT means, in plain words: anyone may use, copy, change and share the software, free, as long as the copyright line and licence text stay with it. "Provided as is" means the author gives no guarantee and is not responsible if it makes a mistake. That is why Fastaqim tells readers that the marks are prompts, not a verdict.

What CC BY 4.0 means, in plain words: free to use and share, even in other projects, as long as the makers are credited and a link to the licence is given.

### Sources credited by the Tilawa model (from its NOTICE.md and model card)

- tlog, by Tarteel (CC BY): training and evaluation audio
- Quranic Universal Ayahs and the QUD alignment benchmark, by QUD Technologies (CC BY): training and evaluation audio
- muaalem (`obadx/muaalem-model-v3_2`, MIT): the teacher model and phoneme set
- quran-transcript (`obadx/quran-transcript` 0.6.4, MIT): phonemization of the reference
- k2-fsa icefall (Apache-2.0): model architecture, training recipe and export
- Tanzil (https://tanzil.net): the Uthmani Qur'an text the reference is made from
- The model card also notes that some training sources carry no licence tag and were used "at the project's own risk" (Tilawa's training, not Fastaqim's use). Tilawa released the finished model under CC BY 4.0.
- Tilawa's older 0.x model (NPL-1.2, Quran-Lab) is **not** used: version 1.x excludes it.

### Tilawa licence (MIT), unchanged

```
MIT License

Copyright (c) 2026 yazinsai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## ONNX Runtime Web (runs the Tilawa model in the browser)

- `onnxruntime-web` 1.30.0, © Microsoft Corporation, **MIT**. Bundled inside `tilawa.mjs`. Full text: `next/v6/vendor/tilawa/LICENSE-onnxruntime.txt`.

## Supabase JS (account sign-in and saving)

- `vendor/supabase-2.120.0.js` (from `next/v6/vendor/`), `@supabase/supabase-js` 2.120.0, © 2020 Supabase, **MIT**. Full text: `vendor/LICENSE-supabase-js.txt`.
- Kept inside the site and pinned to this tested version since 2 Dec 2026, so the site never depends on an outside download that could change or disappear.

## html2canvas-pro (save a picture of a card)

- `vendor/h2c.min.js`, html2canvas-pro 2.5.0, **MIT**.

---

## Other free parts (added 24 Dec 2026 legal audit). Full licence texts are in `licenses/`

| Part | Maker | Licence | Where |
|---|---|---|---|
| Phosphor Icons (icons) | Phosphor Icons | MIT | `ph/`, `licenses/MIT-Phosphor-Icons.txt` |
| Inter (Latin font) | The Inter Project Authors | SIL OFL 1.1 | `ph/fonts/`, `licenses/OFL-Inter.txt` |
| IBM Plex Sans Arabic (font) | IBM | SIL OFL 1.1 | `ph/fonts/`, `licenses/OFL-IBM-Plex-Sans-Arabic.txt` |
| Readex Pro (font) | Thomas Jockin and Nadine Chahine | SIL OFL 1.1 | `ph/fonts/`, `licenses/OFL-Readex-Pro.txt` |
| Framework7 (preview pages only) | Vladimir Kharlampidi | MIT | `next/v/`, `licenses/MIT-Framework7.txt` |
| three.js (game) | three.js authors | MIT | `game/three-lib.js`, `licenses/MIT-three.js.txt` |
| 3D cars, buildings, nature (game) | Kenney, Quaternius | CC0 (public domain) | `game/models/CREDITS.txt` |
| Realistic sports car (game) | "Car Concept" by Eric Chadwick, Darmstadt Graphics Group GmbH (simplified, recoloured, logos and textures removed) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | `game/models/CREDITS.txt` |
| Bead click sounds | juliansmart, Freesound #345511 | CC0 (public domain) | `sfx/README.md` |
| NSFW image check | Infinite Red (nsfwjs), TensorFlow.js | MIT, Apache 2.0 | `vendor/nsfw/` |
| Qur'an font (UthmanicHafs) and Hafs text | King Fahd Glorious Qur'an Printing Complex (KFGQPC), via Quran.com | Free to use and share for the Qur'an with the text unchanged | `fonts/`, `ph/fonts/` |
| English meaning of the Qur'an: Saheeh International | Noor International Center, from **QuranEnc.com, version 1.1.2** (https://quranenc.com/en/browse/english_saheeh) | Free to re-publish when the text is not changed, the publisher and QuranEnc.com are named, the version is shown and the latest version is used. Copied word for word by `tools/translation/` | `q/` |
| How to say each Qur'an word, and its meaning, in the adhkar reader | Quran.com API | Asked live and kept only while the page is open; not stored here | none |
| Mushaf page layout and tajweed marks | Quran.com API, Tanzil | Quran.com limits how long its data may be stored. **Permission from the Quran Foundation still to be asked** | `data/mushaf/` |
| Tafsir Ibn Kathir, Tafsir as-Sa'di | Quran.com | Links only, no text stored | none |
| Recitation (Saad al-Ghamdi) | EveryAyah.com | Played from their public server, not stored here. No written licence found | none |

Removed on 24 Dec 2026: the English abridged Tafsir Ibn Kathir (a published book by a commercial publisher). Fastaqim now links to it on Quran.com instead of copying it.

Removed on 26 Dec 2026: the stored Arabic tafsir texts, the stored al-Ghamdi recitation files, the stored Quran.com word meanings, and old backup copies that still held them.
