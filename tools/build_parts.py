#!/usr/bin/env python3
"""Chunk the character kit into parts small enough for a fetching agent.

Many agent URL fetchers truncate large responses (Gemini cuts at ~13 KB). Each
part here is <= CHUNK bytes, split on blank lines so nothing loses a heading.

Usage: build_parts.py [repo-root]
"""
import pathlib
import shutil
import sys

CHUNK = 7000
MAX_SINGLE = 6800  # a file at or under this stays whole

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


def split_lines(text: str, limit: int):
    """Split into <= limit chunks, preferring blank-line boundaries."""
    lines = text.splitlines(keepends=True)
    chunks, cur, size = [], [], 0
    for line in lines:
        if size + len(line) > limit and cur:
            # back off to the last blank line if it is reasonably close
            cut = len(cur)
            for i in range(len(cur) - 1, max(0, len(cur) - 40), -1):
                if not cur[i].strip():
                    cut = i + 1
                    break
            head, tail = cur[:cut], cur[cut:]
            chunks.append("".join(head))
            cur, size = tail[:], sum(len(x) for x in tail)
        cur.append(line)
        size += len(line)
    if cur:
        chunks.append("".join(cur))
    return chunks


def main():
    out_dir = root / "parts"
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir()

    chunks = []  # (source rel, part_index, part_count, body)
    for rel, _desc in sources:
        text = (kit / rel).read_text(encoding="utf-8")
        lang = {".py": "python", ".mjs": "javascript", ".json": "json"}.get(
            pathlib.PurePath(rel).suffix, "markdown"
        )
        if len(text.encode()) <= MAX_SINGLE:
            chunks.append((rel, 1, 1, text, lang))
            continue
        pieces = split_lines(text, CHUNK)
        for i, piece in enumerate(pieces, 1):
            chunks.append((rel, i, len(pieces), piece, lang))

    total = len(chunks)
    width = len(str(total))
    index_rows = []
    for n, (rel, i, count, body, lang) in enumerate(chunks, 1):
        base = rel.replace("/", "-")
        if base.endswith(".md"):
            base = base[:-3]
        suffix = f".part{i}" if count > 1 else ""
        name = f"{n:0{width}d}-{base}{suffix}.md"
        header = f"<!-- ai-skills · part {n}/{total} · source: character/{rel}"
        if count > 1:
            header += f" (part {i} of {count})"
        header += " -->\n\n"
        (out_dir / name).write_text(header + body, encoding="utf-8")
        label = next(d for r, d in sources if r == rel)
        tag = f" ({i}/{count})" if count > 1 else ""
        index_rows.append(
            f"| {n:0{width}d} | `parts/{name}` | {len((header + body).encode()):>5} B | "
            f"{rel}{tag} — {label} |"
        )

    index = [f"# ai-skills — fetch order ({total} parts, each < {CHUNK} B)\n"]
    index.append(
        "Fetch these in order, top to bottom, before answering. Each file is small "
        "on purpose: some agent fetchers truncate anything over ~13 KB, so the kit is "
        "split. Nothing is summarised — these are the real files.\n"
    )
    index.append("\nBase URL: `https://raw.githubusercontent.com/mikul-/ai-skills/main/`\n")
    index.append("\n| # | file | size | contents |\n|---|---|---|---|\n")
    index.extend(row + "\n" for row in index_rows)
    index.append(
        f"\nBinary example render (fetch separately, it is an image): "
        f"`character/example/preview.png`\n"
    )
    index.append(
        "\nIf one fetch fails or arrives cut off, say which part and stop — do not "
        "guess the missing text.\n"
    )
    (root / "INDEX.md").write_text("".join(index), encoding="utf-8")
    print(f"wrote {total} parts + INDEX.md")
    for row in index_rows:
        print(row)


if __name__ == "__main__":
    main()
