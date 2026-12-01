#!/usr/bin/env python3
"""Build ai-skills/all.md - one-file bundle of the character kit.

Usage: build_bundle.py [repo-root]
"""
import datetime
import pathlib
import sys

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/home/mikul/dev/ai-skills")
kit = root / "character"

files = [
    "README.md",
    "SKILL-character.md",
    "SKILL-art-style.md",
    "reference/rig.md",
    "reference/art-style.md",
    "reference/palettes.md",
    "reference/charkit.py",
    "reference/check-character.mjs",
    "example/build.py",
    "example/character.json",
]

raw = "https://raw.githubusercontent.com/mikul-/ai-skills/main"

out = ["# webrace character kit — complete bundle (single file)\n"]
out.append(
    f"Generated {datetime.datetime.now(datetime.timezone.utc):%d %b %Y %H:%M} UTC "
    f"from {raw}/character/\n"
)
out.append(
    "This file contains every text file of the kit, so one fetch is enough. "
    "Individual files stay available at their own raw URLs.\n"
)
out.append(
    "\n**Portable mode.** You do not have the webrace repo, so follow "
    "`SKILL-character.md` § 0: deliver `build.py`, `character.json` and "
    "`REPORT.md`. Where the text refers to `docs/art-style.md`, use "
    "`reference/art-style.md` from this bundle — it is the same values. Where it "
    "refers to `.claude/skills/...`, use `SKILL-art-style.md` here.\n"
)
out.append("\nContents:\n")
out.extend(f"- {f}\n" for f in files)
out.append(f"- example/preview.png (binary, not inlined: {raw}/character/example/preview.png)\n")

for rel in files:
    p = kit / rel
    text = p.read_text(encoding="utf-8")
    out.append(f"\n---\n\n## FILE: {rel}  ({len(text.encode())} bytes)\n\n")
    if rel.endswith(".md"):
        out.append(text)
    else:
        lang = {".py": "python", ".mjs": "javascript", ".json": "json"}[p.suffix]
        out.append(f"```{lang}\n{text.rstrip()}\n```\n")

dest = root / "all.md"
dest.write_text("".join(out), encoding="utf-8")
print(f"wrote {dest} ({dest.stat().st_size} bytes)")
