# Brand assets

`brand/` holds the OAT brand graphics and one kit per product. Each folder's `notes.txt` (or `README.md`) has the details: files, colours, rules and generation prompts.

| Folder | Product | What's in it | How it was made | Notes |
|---|---|---|---|---|
| `oat-cornerstone/` | OAT | Cornerstone photos (the site hero), night and winter versions with motion loops, neon versions, exports (icons, favicons, banners, badges) | Originals: ChatGPT (GPT-4o image generation). Night: `scripts/cornerstone-night.py`. Snow: `scripts/cornerstone-snow.py`. Neon: `neon-preview/make/` | `notes.txt`, `winter/notes.txt` |
| `AppliedThinkingBanner/` | OAT (post banner) | Banner | Photo (CC0); source in `url.txt` | none (`url.txt`, `photographer.txt`, `license.txt`) |
| `Pennybacker/` | OAT (article banner) | Banners | Photo by Randall Metting, used with permission; source in `url.txt` | none (`url.txt`, `photographer.txt`, `license.txt`) |
| `PennybackerSunset/` | OAT (spare Pennybacker Bridge banners, not in use) | Banners | Photo (CC0); source in `url.txt` | none (`url.txt`, `photographer.txt`, `license.txt`) |
| `search-grid/` | Search Grid | Icon, hero, wordmark, banner, motion, Chrome Web Store art, neon | Brand-kit generator | `notes.txt` |
| `cheatsheets/` | Cheatsheets | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `citation-capture/` | Sectionmark | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `fallacy-detector/` | Fallacy Detector | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `creditline/` | CreditLine | Icon (C over a brass line), hero, wordmark, banner, motion, Chrome Web Store art | Brand-kit generator | `notes.txt` |
| `image-attribution-logger/` | CreditLine (earlier picture-and-tag icon, kept for old links) | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `riffkit/` | Riffkit | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `skillsinator/` | Skillsinator | Icon, hero, wordmark, banner, motion | Brand-kit generator | `notes.txt` |
| `draftsman/` | Draftsman | Icon, hero, wordmark, banner, motion | Brand-kit generator | `notes.txt` |
| `cutrate/` | Cutrate | Icon, hero, wordmark, banner, neon icons; no motion, as nothing made for it may flash | Brand-kit generator | `notes.txt` |
| `reaper-insert-lyrics/` | REAPER Insert Lyrics (**inactive**) | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `reaper-react-bridge/` | REAPER React Bridge (**inactive**) | Icon, hero, wordmark, banner, motion, neon | Brand-kit generator | `notes.txt` |
| `neon-preview/` | All kits (draft) | Old-versus-new neon comparison sheets | `neon-preview/make/` scripts | `README.md` |

The brand-kit generator is `tools/brand-kit` in oat-tools (`gen.py`, `heroes.py`, `assets.py`, `motion.py`); each kit's `notes.txt` gives the commands.

**Renames.** Folder names stay as they are so existing links keep working:

- `image-attribution-logger/` is now **CreditLine**. Its current kit, with the new icon, is `creditline/`.
- `citation-capture/` is now **Sectionmark**.

**Products with no folder here:** Offprint, OAT Stats.

## How things were made

The cornerstone's night and snow versions relight the original photo's pixels (numpy/scipy). Run these from the repo root:

- `scripts/cornerstone-night.py` makes the spotlight and storm versions:

  ```sh
  python3 scripts/cornerstone-night.py spotlight brand/oat-cornerstone/night
  python3 scripts/cornerstone-night.py storm     brand/oat-cornerstone/night
  ```

- `scripts/cornerstone-snow.py` makes the snow version:

  ```sh
  python3 scripts/cornerstone-snow.py brand/oat-cornerstone/oatCornerstoneBuilding.png brand/oat-cornerstone/winter
  ```
