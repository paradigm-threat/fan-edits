#!/usr/bin/env python3
"""Keep videos, app builds and other large files out of git.

  check-large-binaries.py            check what is staged (pre-commit hook)
  check-large-binaries.py BASE HEAD  check every commit in BASE..HEAD, before merging

Videos belong on IPFS, recorded in assets.manifest.json by relay-ipfs-ingest. App builds belong on
Bunny, with only the link and SHA-256 in git.
"""
import subprocess
import sys

BLOCKED = (
    ".mkv", ".mp4", ".m4v", ".avi", ".wmv", ".mov", ".webm", ".m2ts", ".vob", ".iso",
    ".apk", ".aab", ".ipa", ".dmg", ".exe", ".msi", ".appimage",
    ".zip", ".7z", ".rar", ".tar", ".tgz", ".gz", ".xz", ".zst",
)
MAX_BYTES = 5 * 1024 * 1024


def git(*args, stdin=None):
    return subprocess.run(["git", *args], input=stdin, capture_output=True, check=True).stdout


def added(raw):
    """(path, blob) for each file added or changed in `git diff --raw -z` output."""
    fields = raw.split(b"\0")
    for meta, path in zip(fields[::2], fields[1::2]):
        mode, blob = meta.split()[1], meta.split()[3].decode()
        if mode in (b"100644", b"100755"):
            yield path.decode(errors="surrogateescape"), blob


def main():
    diff = ["--raw", "-z", "--no-abbrev", "--no-renames", "--diff-filter=AMT"]
    if len(sys.argv) == 3:
        # Commit by commit, so a file added and then removed is still caught.
        commits = git("rev-list", "--no-merges", f"{sys.argv[1]}..{sys.argv[2]}").split()
        files = [f for c in commits for f in added(git("diff-tree", "-r", "--root", "--no-commit-id", *diff, c.decode()))]
    else:
        files = list(added(git("diff", "--cached", *diff)))
    blobs = "\n".join(blob for _, blob in files).encode()
    sizes = [int(line) for line in git("cat-file", "--batch-check=%(objectsize)", stdin=blobs).split()] if files else []
    bad = sorted({
        (path, size) for (path, _), size in zip(files, sizes)
        if path.lower().endswith(BLOCKED) or size > MAX_BYTES
    })
    for path, size in bad:
        print(f"  {size / 1e6:8.1f} MB  {path!r}", file=sys.stderr)
    if bad:
        print("These files can't go in git. Put videos on IPFS and app builds on Bunny, "
              "and commit only the record.", file=sys.stderr)
        return 1
    return 0


sys.exit(main())
