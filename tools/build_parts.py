#!/usr/bin/env python3
"""Pack the character kit into a few chunks small enough for a fetching agent.

Many agent URL fetchers truncate large responses (Gemini cuts at ~13 KB), so a
70 KB single file is useless to them. Chunks here are ~10 KB: comfortably under
that cap, few enough to be a reasonable number of fetches. Nothing is
summarised — these are the real files, only split, with a marker wherever a new
source file starts.

Usage: build_parts.py [repo-root]
"""
import pathlib
import shutil
import sys

CHUNK = 10000

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/home/mikul/dev/ai-skills")
kit = root / "character"

# reading order matters: look first, then build
sources = [
    ("README.md", "reading order"),
    ("SKILL-art-style.md", "how it must look"),
    ("reference/art-style.md", "exact colours and proportions"),
    ("reference/rig.md", "the skeleton you dress"),
    ("reference/palettes.md", "palette types and hues"),
    ("SKILL-character.md", "how it must be built and delivered"),
    ("reference/charkit.py", "Blender helpers your build.py calls"),
    ("reference/check-character.mjs", "the ruleset your delivery is checked against"),
    ("example/build.py", "a complete example build script"),
    ("example/character.json", "a complete example character config"),
]
desc_of = dict(sources)

# one stream of (source, line) so chunks can flow across file boundaries
stream = []
for rel, _ in sources:
    stream.append((rel, f"\n<!-- ===== FILE: character/{rel} ===== -->\n"))
    for line in (kit / rel).read_text(encoding="utf-8").splitlines(keepends=True):
        stream.append((rel, line))

# pack into chunks, preferring blank-line boundaries
chunks, cur, size = [], [], 0
for rel, line in stream:
    if size + len(line) > CHUNK and cur:
        cut = len(cur)
        for i in range(len(cur) - 1, max(0, len(cur) - 60), -1):
            if not cur[i][1].strip():
                cut = i + 1
                break
        chunks.append(cur[:cut])
        cur, size = cur[cut:], sum(len(x[1]) for x in cur[cut:])
    cur.append((rel, line))
    size += len(line)
if cur:
    chunks.append(cur)

out_dir = root / "parts"
if out_dir.exists():
    shutil.rmtree(out_dir)
out_dir.mkdir()

total = len(chunks)
width = len(str(total))
rows = []
for n, chunk in enumerate(chunks, 1):
    body = "".join(line for _, line in chunk)
    header = f"<!-- ai-skills · part {n}/{total} · {len(body.encode())} bytes -->\n"
    name = f"{n:0{width}d}-kit.md"
    (out_dir / name).write_text(header + body, encoding="utf-8")
    seen, order = set(), []
    for rel, _ in chunk:
        if rel not in seen:
            seen.add(rel)
            order.append(rel)
    label = ", ".join(f"`{r}`" + (f" — {desc_of[r]}" if len(order) == 1 else "") for r in order)
    rows.append(f"| {n:0{width}d} | `parts/{name}` | {len((header + body).encode()):>5} B | {label} |")

index = [f"# ai-skills — fetch order ({total} parts, ~10 KB each)\n"]
index.append(
    "Fetch these in order, top to bottom, before answering. Some agent fetchers "
    "truncate anything over ~13 KB, so the kit is split into parts; nothing is "
    "summarised, these are the real files. A new source file starts at each "
    "`<!-- ===== FILE: ... ===== -->` marker.\n"
)
index.append("\nBase URL: `https://raw.githubusercontent.com/mikul-/ai-skills/main/`\n")
index.append("\n| # | file | size | covers |\n|---|---|---|---|\n")
index.extend(row + "\n" for row in rows)
index.append(
    "\nBinary example render (an image, fetch separately): "
    "`character/example/preview.png`\n"
)
index.append(
    "\nIf a fetch fails or arrives cut off, say which part and stop — do not guess "
    "the missing text.\n"
)
(root / "INDEX.md").write_text("".join(index), encoding="utf-8")
print(f"wrote {total} parts + INDEX.md")
for row in rows:
    print(row)
