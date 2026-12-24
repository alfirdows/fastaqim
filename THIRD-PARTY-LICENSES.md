# Third-party licences and credits

Fastaqim's own code, text and design are © alfirdows, all rights reserved (see `LICENSE`).
The parts below were made by others. Each is used under its own free licence, and this file keeps the proof.

---

## Supabase JS (account sign-in and saving)

- `vendor/supabase-2.120.0.js` (from `next/v6/vendor/`), `@supabase/supabase-js` 2.120.0, © 2020 Supabase, **MIT**. Full text: `vendor/LICENSE-supabase-js.txt`.
- Kept inside the site and pinned to this tested version since 2 Dec 2026, so the site never depends on an outside download that could change or disappear.

## html2canvas-pro (save a picture of a card)

- `vendor/h2c.min.js`, html2canvas-pro 2.5.0, **MIT**.
- Full text: `licenses/MIT-html2canvas-pro.txt`.

## Picture safety check

- `vendor/nsfw/`: nsfwjs, **MIT** (`vendor/nsfw/LICENSE-nsfwjs`), with TensorFlow.js inside, **Apache 2.0** (`vendor/nsfw/NOTICE.txt`).

## Icons and fonts (`ph/`, `fonts/`)

| Part | Licence | Full text |
|---|---|---|
| Phosphor icons | MIT | `licenses/MIT-Phosphor.txt` |
| Inter | SIL Open Font License 1.1 | `licenses/OFL-Inter.txt` |
| Inter Tight | SIL Open Font License 1.1 | `licenses/OFL-InterTight.txt` |
| IBM Plex Sans Arabic | SIL Open Font License 1.1 | `licenses/OFL-IBMPlexSansArabic.txt` |
| Readex Pro | SIL Open Font License 1.1 | `licenses/OFL-ReadexPro.txt` |
| KFGQPC Uthmanic Script Hafs | King Fahd Glorious Qur'an Printing Complex: free to use, copy and distribute, not to be changed or sold | written inside the font file |

## Games

- 3D models: Kenney and Quaternius, **CC0** (public domain). List: `game/models/CREDITS.txt`.
- three.js, **MIT**: `licenses/MIT-three.js.txt`.
- Tasbih bead sounds: Freesound 345511, **CC0**. Details: `sfx/README.md`.

## Qur'an

- **Arabic text:** Uthmani script of the King Fahd Glorious Qur'an Printing Complex, from QuranEnc.com. Compared with the Complex's published Hafs text on 24 Dec 2026: all 6236 ayat match (2 differ only by a space).
- **English meaning:** Saheeh International, published by Noor International Center, from **QuranEnc.com, version 1.1.2** (updated 24/06/2025), https://quranenc.com/en/browse/english_saheeh. QuranEnc.com allows re-publishing when the text is not changed, the publisher and QuranEnc.com are named, the version is shown and the latest version is used. The text is copied word for word by `tools/translation/`. To update: run the "translation-data" workflow, `python3 tools/translation/apply.py`, then `python3 tools/golive.py`.
- **Recitation:** Saad al-Ghamdi, played from EveryAyah.com. The files are not stored in this project.
- **Word meanings, Oromo and Somali meanings:** asked live from Quran.com. Not stored in this project.
- **Tafsir:** links to Quran.com. No tafsir text is stored in this project.
- **Page layout and tajweed colours** (`data/mushaf/all.json`): came from the Quran.com API. Permission from Quran Foundation is still to be asked.
- **Word timings** (`data/wbw/`): made for this site with quran-word-align (MIT).

## Hisn al-Muslim

- `hisn/hisnul-muslim.pdf` and `hisn/pages/`: the printed Arabic book, complete and unchanged. Its page 3 allows anyone to print and distribute it free, without omission, addition or change. Do not edit or cut these files, and never charge for them.
- `data/hisn/lib.json`: only the Arabic words of the adhkar, how many times to say each, and short references. Transliteration and word meanings (`tools/adhkar/`) were written for Fastaqim. The full English opens on sunnah.com.

## Taken out on 24 Dec 2026 (permission not found)

- "Recite from memory" (Tilawa 1.0.0-rc.1): its maker has since retired that version and rebuilt it.
- Copies of tafsir text (Ibn Kathir in English and Arabic, as-Sa'di).
- Copied English translation and transliteration of Hisn al-Muslim.
- Hisn al-Muslim audio recordings, and stored Qur'an audio files.
