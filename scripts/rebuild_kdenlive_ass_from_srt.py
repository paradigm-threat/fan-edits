#!/usr/bin/env python3
"""Rebuild / validate Kdenlive ASS subtitle files from SRT.

ASS Dialogue events MUST be one physical line. Soft line breaks use \\N.
Bare LF/CR after the text field drops everything after the break in Kdenlive
(e.g. only "Well, fuck layman's terms." shows; "Do you speak English?" is gone).
CR before \\N (\\r\\N) also truncates.

Usage:
  python3 scripts/rebuild_kdenlive_ass_from_srt.py --scan FanMixes
  python3 scripts/rebuild_kdenlive_ass_from_srt.py --fix FanMixes
  python3 scripts/rebuild_kdenlive_ass_from_srt.py --ass path/to/file.kdenlive.ass
  python3 scripts/rebuild_kdenlive_ass_from_srt.py --ass path.ass --srt path.srt
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

DEFAULT_HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,48,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,2,40,40,40,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

# \A = start of string only (do NOT use re.M — ^ would match the [Events] line alone)
EVENTS_HEADER_RE = re.compile(r"\A(.*?\[Events\]\nFormat:[^\n]*\n)", re.S)
TIMING_RE = re.compile(
    r"(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})"
)


def srt_tc_to_ass(h: str, mi: str, s: str, ms: str) -> str:
    ms = (ms + "000")[:3]
    # Match common Kdenlive export: hundredths (truncate ms to 2 digits)
    return f"{int(h):02d}:{mi}:{s}.{ms[:2]}"


def parse_srt(path: Path) -> list[tuple[str, str, str]]:
    text = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n").replace("\r", "\n")
    cues: list[tuple[str, str, str]] = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = [ln for ln in block.split("\n") if ln.strip() != ""]
        if len(lines) < 2:
            continue
        ti = 1 if re.match(r"^\d+$", lines[0].strip()) else 0
        if ti >= len(lines):
            continue
        m = TIMING_RE.match(lines[ti].strip())
        if not m:
            continue
        start = srt_tc_to_ass(*m.group(1, 2, 3, 4))
        end = srt_tc_to_ass(*m.group(5, 6, 7, 8))
        body_lines = [ln.rstrip() for ln in lines[ti + 1 :]]
        # Soft breaks only — never emit a real newline inside Dialogue text
        body = "\\N".join(body_lines)
        cues.append((start, end, body))
    return cues


def extract_header(ass_text: str) -> str | None:
    m = EVENTS_HEADER_RE.search(ass_text)
    if not m:
        return None
    header = m.group(1)
    # Kdenlive rejects ASS that starts at [Events] with no Script Info / Styles
    if "[Script Info]" not in header or "[V4+ Styles]" not in header:
        return None
    return header


def best_header(*candidates: Path) -> str:
    for path in candidates:
        if path is None or not path.exists() or path.stat().st_size == 0:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        header = extract_header(text)
        if header:
            return header
    return DEFAULT_HEADER


def diagnose(ass: Path) -> dict:
    raw = ass.read_bytes()
    out: dict = {
        "path": ass,
        "size": len(raw),
        "dialogs": 0,
        "softN": 0,
        "bare_cont": 0,
        "cr_before_N": 0,
        "empty": len(raw) == 0,
        "problems": [],
    }
    if not raw:
        out["problems"].append("empty")
        return out
    text = raw.decode("utf-8", errors="replace")
    out["cr_before_N"] = text.count("\r\\N")
    if "[Script Info]" not in text or "[V4+ Styles]" not in text:
        out["problems"].append("missing_header")
    if "[Events]" not in text:
        out["problems"].append("no_events")
        return out
    events = text.split("[Events]", 1)[1]
    prev = False
    for line in events.splitlines():
        out["softN"] += line.count("\\N")
        s = line.strip()
        if not s or s.startswith(("Format:", "[", ";")):
            prev = False
            continue
        if s.startswith(("Dialogue:", "Comment:")):
            out["dialogs"] += 1
            prev = True
            continue
        if prev:
            out["bare_cont"] += 1
    if out["bare_cont"]:
        out["problems"].append(f"bare_cont={out['bare_cont']}")
    if out["cr_before_N"]:
        out["problems"].append(f"cr\\\\N={out['cr_before_N']}")
    if out["dialogs"] == 0 and "[Events]" in text:
        out["problems"].append("no_dialogues")
    # Kdenlive ends a section on a blank line. A blank line after the Events
    # Format row and before the first Dialogue clears the section, so every
    # cue is skipped and import reports the file invalid.
    ev = text.split("[Events]", 1)[-1] if "[Events]" in text else ""
    fmt_end = ev.find("\n")
    first_dlg = ev.find("Dialogue:")
    if fmt_end != -1 and first_dlg != -1 and "\n\n" in ev[fmt_end:first_dlg]:
        out["problems"].append("blank_before_dialogue")
    return out


def find_srt_for_ass(ass: Path) -> Path | None:
    """Prefer cut-timed / project SRT next to the ASS."""
    stem = ass.name
    # foo.kdenlive.ass -> foo.kdenlive.srt, foo.srt, foo.kdenlive.shifted.srt
    candidates: list[Path] = []
    if stem.endswith(".kdenlive.ass"):
        base = stem[: -len(".kdenlive.ass")]
        candidates += [
            ass.with_name(f"{base}.kdenlive.srt"),
            ass.with_name(f"{base}.kdenlive.shifted.srt"),
            ass.with_name(f"{base}.srt"),
            ass.with_name(f"{base}.SDH.srt"),
        ]
    elif stem.endswith(".ass"):
        base = stem[: -len(".ass")]
        candidates += [
            ass.with_name(f"{base}.srt"),
            ass.with_name(f"{base}.kdenlive.srt"),
            ass.with_name(f"{base}.kdenlive.shifted.srt"),
        ]
    # any nearby project srt
    for p in sorted(ass.parent.glob("*.srt")):
        name = p.name.lower()
        if "enhanced" in name or "theatrical" in name:
            continue
        if p not in candidates:
            candidates.append(p)
    for c in candidates:
        if c.exists() and c.stat().st_size > 0:
            return c
    return None


def write_ass(ass: Path, cues: list[tuple[str, str, str]], header: str) -> None:
    # No blank line after Format:. Kdenlive treats that as the end of [Events]
    # and then rejects the file as invalid because zero cues were read.
    lines = [header.rstrip("\n")]
    for start, end, body in cues:
        if "\n" in body or "\r" in body:
            raise SystemExit(f"refusing to write newline inside Dialogue text: {body!r}")
        lines.append(f"Dialogue: 0,{start},{end},Default,,0,0,0,,{body}")
    # LF only — never CRLF (avoids accidental \r\N if editors rejoin badly)
    ass.write_bytes(("\n".join(lines) + "\n").encode("utf-8"))


def rebuild_one(ass: Path, srt: Path | None = None, *, backup: bool = True) -> dict:
    srt = srt or find_srt_for_ass(ass)
    if srt is None:
        return {"path": ass, "ok": False, "error": "no_srt"}
    cues = parse_srt(srt)
    if not cues:
        return {"path": ass, "ok": False, "error": "srt_empty", "srt": srt}

    bak = Path(str(ass) + ".bak-bare-newlines")
    if backup and ass.exists() and ass.stat().st_size > 0 and not bak.exists():
        bak.write_bytes(ass.read_bytes())

    # Prefer bak (pre-break Kdenlive header), then current file, then default
    header = best_header(bak, ass)

    write_ass(ass, cues, header)
    d = diagnose(ass)
    soft = sum(1 for _, _, b in cues if "\\N" in b)
    return {
        "path": ass,
        "ok": not d["problems"],
        "srt": srt,
        "cues": len(cues),
        "soft_cues": soft,
        "diag": d,
    }


def iter_ass(root: Path) -> list[Path]:
    out = []
    for p in sorted(root.rglob("*.ass")):
        if ".bak" in p.name:
            continue
        out.append(p)
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("root", nargs="?", default="FanMixes", type=Path)
    ap.add_argument("--scan", action="store_true", help="Report problems only")
    ap.add_argument("--fix", action="store_true", help="Rebuild every broken/empty ASS that has an SRT")
    ap.add_argument("--ass", type=Path, help="Rebuild one ASS")
    ap.add_argument("--srt", type=Path, help="SRT for --ass")
    ap.add_argument("--no-backup", action="store_true")
    args = ap.parse_args()

    if args.ass:
        r = rebuild_one(args.ass, args.srt, backup=not args.no_backup)
        print(r)
        return 0 if r.get("ok") else 1

    root = args.root
    if not root.is_absolute():
        # repo-relative from cwd or script parent
        cand = Path.cwd() / root
        if not cand.exists():
            cand = Path(__file__).resolve().parents[1] / root
        root = cand

    broken: list[dict] = []
    ok_n = 0
    for ass in iter_ass(root):
        d = diagnose(ass)
        if d["problems"]:
            broken.append(d)
            print(f"BROKEN {ass.relative_to(root)}: {', '.join(d['problems'])} dialogs={d['dialogs']} softN={d['softN']}")
        else:
            ok_n += 1
    print(f"scan: ok={ok_n} broken={len(broken)}")

    if args.scan or not args.fix:
        if not args.fix and not args.scan:
            print("pass --fix to rebuild broken files, or --scan for report only", file=sys.stderr)
        return 1 if broken else 0

    fixed = 0
    failed = 0
    for d in broken:
        r = rebuild_one(d["path"], backup=not args.no_backup)
        if r.get("ok"):
            fixed += 1
            rel = d["path"].relative_to(root)
            print(f"FIXED {rel}: cues={r['cues']} soft_cues={r['soft_cues']} from {r['srt'].name}")
        else:
            failed += 1
            print(f"FAIL  {d['path']}: {r}")
    print(f"fix: fixed={fixed} failed={failed}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
