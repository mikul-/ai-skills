# ai-skills — fetch order (8 parts, ~10 KB each)
Fetch these in order, top to bottom, before answering. Some agent fetchers truncate anything over ~13 KB, so the kit is split into parts; nothing is summarised, these are the real files. A new source file starts at each `<!-- ===== FILE: ... ===== -->` marker.

Base URL: `https://raw.githubusercontent.com/mikul-/ai-skills/main/`

| # | file | size | covers |
|---|---|---|---|
| 1 | `parts/1-kit.md` |  9772 B | `README.md`, `SKILL-art-style.md` |
| 2 | `parts/2-kit.md` |  9312 B | `SKILL-art-style.md`, `reference/art-style.md` |
| 3 | `parts/3-kit.md` |  9823 B | `reference/art-style.md`, `reference/rig.md`, `reference/palettes.md`, `SKILL-character.md` |
| 4 | `parts/4-kit.md` |  8908 B | `SKILL-character.md` — how it must be built and delivered |
| 5 | `parts/5-kit.md` |  8914 B | `SKILL-character.md`, `reference/charkit.py` |
| 6 | `parts/6-kit.md` |  8854 B | `reference/charkit.py`, `reference/check-character.mjs` |
| 7 | `parts/7-kit.md` | 10009 B | `reference/check-character.mjs` — the ruleset your delivery is checked against |
| 8 | `parts/8-kit.md` |  4244 B | `reference/check-character.mjs`, `example/build.py`, `example/character.json` |

Binary example render (an image, fetch separately): `character/example/preview.png`

If a fetch fails or arrives cut off, say which part and stop — do not guess the missing text.
