# AGENTS.md

## Project purpose

This repository stores OAT published and generated assets, especially images used by the content workflow.

## Shared references

- Treat `oat-standards` as the shared source of truth for asset naming, provenance, and usage rules.
- If this repo conflicts with `oat-standards`, follow `oat-standards` and update the asset workflow to match.
- Prefer the repo README and local asset notes, then consult `oat-standards` for conventions.
- Cross-repo open items (decisions, loose ends with no obvious repo home) are tracked in `oat-standards/todo.md`.

## Working rules

- Keep generated assets organized and named consistently.
- Do not rename or relocate assets without checking downstream references.
- Preserve provenance and publishing metadata wherever it already exists.

## The picture check

Every folder with a picture needs three files that speak for it:

- `url.txt`: the page it came from, or "Owen Corpening original — " and how it was made
- `license.txt`: the license that page states, or "Owen Corpening original — all rights reserved"
- `photographer.txt`: who made it, or "Owen Corpening"

If the pictures in a folder differ, use one line each: `boat.jpg: Ann Lee`. Never guess a source, author or license; if one can't be found, don't add the picture.

GitHub checks this on every pull request and push to `main` (`.github/workflows/pictures.yml`). It fails when a picture you add isn't covered, when one is renamed or removed while a page in this repo still points to it, or when a picture is over 5 MB or another file over 10 MB. Older gaps don't fail it. Run it before pushing, committed or not:

```bash
node scripts/check-pictures.mjs         # what you changed since origin/main
node scripts/check-pictures.mjs --all   # every gap in the repo
```

It uses the checker in `~/dev/oat-tools`; set `OAT_TOOLS_PATH` if yours is elsewhere. On GitHub that comes from a fixed commit named in the workflow.

It can't see published articles, which link here from other repos. Search `oat-content` before you rename or remove a picture. It also can't tell whether a credit is true: a new picture in a folder of our own charts is covered by that folder's files, so the check only prints a note.
