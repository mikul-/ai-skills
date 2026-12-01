# ai-skills

Portable skill bundles for AI agents. Each folder is a self-contained brief that
an LLM can read over HTTP — no repo access, no shell, no Blender — and then
answer from.

## `character/` — webrace character kit

How to design, build and deliver a new mech/robot player character for
[webrace](https://mikul.dev/webrace/). Written for an agent that cannot run
Blender: it produces the build script, the character config and a report, and
the maintainer builds, checks and renders them.

| File | What it is |
|---|---|
| `README.md` | Start here — reading order |
| `SKILL-character.md` | How the character must be **built and delivered** (§ 0 = portable mode) |
| `SKILL-art-style.md` | How it must **look**, and where to be original |
| `reference/art-style.md` | Exact colours and proportions (authoritative values) |
| `reference/rig.md` | The skeleton your model is dressed onto |
| `reference/palettes.md` | Palette types and hues |
| `reference/charkit.py` | Blender helpers your `build.py` calls |
| `reference/check-character.mjs` | The ruleset your delivery is checked against |
| `example/` | A complete, deliberately plain delivery (`build.py`, `character.json`, `preview.png`) |

### One fetch, everything

- **Bundle (text, all files):** `all.md` — 70 KB, one fetch. Works for ChatGPT,
  Claude and anything with a generous fetch budget.
- **Example render:** `character/example/preview.png`

### Small fetch budgets (Gemini truncates at ~13 KB)

Fetch **`INDEX.md`** first, then the files under `parts/` in the order it lists.
Every part is under 7 KB and nothing in them is summarised — they are the real
files, only split. 8 parts of ~10 KB.

### For an LLM with URL fetch

1. Fetch `all.md` (or the individual files above).
2. Read `SKILL-art-style.md` first, then `SKILL-character.md`.
3. Work in **portable mode** (`SKILL-character.md` § 0) and deliver
   `build.py`, `character.json`, `REPORT.md`.
4. Treat `reference/art-style.md` as the authority wherever the text says
   `docs/art-style.md` — that path belongs to the private game repo.

Anything ambiguous in the skills is a bug in the skills; say so in `REPORT.md`
rather than inventing a rule.

## Maintenance

`all.md` and `INDEX.md` + `parts/` are generated — edit `character/`, then run
`python3 tools/build_bundle.py && python3 tools/build_parts.py`. Raw URLs point at `main`.
