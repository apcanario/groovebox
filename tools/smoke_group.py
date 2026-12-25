#!/usr/bin/env python3
"""One step of the gate (.agent/gate.toml): a smoke part, or a group of parts in lanes that run side by side.

    python3 tools/smoke_group.py dist NAME

NAME is a group of GROUPS or a part of PARTS (tools/smoke.py). A lane plays its parts one after the other, each in its own
browser and process, as `tools/smoke.py --part` does; each lane has its own port. The same checks with the same limits:
only the waiting is shared, because a part mostly waits for its music. Parts that need a quiet machine (kick, bass,
kick-sweep, cost, clicks, levels) are in no group with a second lane. Exits 1 when a part fails.
tools/test_smoke_parts.py holds gate.toml to it: every part of the smoke is in exactly one step of the gate.
"""
import os
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
GROUPS = {
    # screens and controls: every tab, panel and page, each control turned
    "pages-1": [["desk", "screens"], ["dock"], ["controls"]],
    "pages-2": [["desk-2"], ["dock-2"], ["layers", "text"]],
    # playing: switching, songs, every vibe, Morph, the harmony pad
    "play-1": [["vibes"], ["core", "songs"], ["harmony"]],
    "play-2": [["vibes-2"], ["morph"]],
    # sound chains: effects, additions, the Drop, and the punch pads that sit on them
    "sound": [["effects"], ["additions", "hands"], ["drop"]],
    # the low end, alone on the machine
    "low": [["kick", "bass"]],
}
# steps that are no part of tools/smoke.py: a program of its own, on the build
PROGRAMS = {f"front-{h}": ["node", "tests/front/front.mjs", "--half", h, "--dist"] for h in ("looks", "hands")}  # the front end proof (tests/front/README.md)
PORT = 4180


def parts_of(name: str) -> list:
    return [p for lane in GROUPS.get(name, [[name]]) for p in lane]


def run(root: str, name: str) -> int:
    if name in PROGRAMS:
        return subprocess.run([*PROGRAMS[name], root], cwd=os.path.dirname(HERE)).returncode
    lanes = GROUPS.get(name, [[name]])
    said, bad, lock = [], [], threading.Lock()

    def lane(i: int, parts: list) -> None:
        for part in parts:
            t0 = time.time()
            got = subprocess.run([sys.executable, "-u", os.path.join(HERE, "smoke.py"), root, "--part", part],
                                 env={**os.environ, "GROOVEBOX_SMOKE_PORT": str(PORT + i)},
                                 stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            with lock:
                print(f"=== {part}\n{got.stdout.rstrip()}", flush=True)
                said.append(f"{part} {time.time() - t0:.0f} s{'' if got.returncode == 0 else ' FAILED'}")
                if got.returncode:
                    bad.append(part)

    t0 = time.time()
    threads = [threading.Thread(target=lane, args=(i, parts)) for i, parts in enumerate(lanes)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    print(f"=== gate step {name}: {', '.join(said)}; {time.time() - t0:.0f} s in {len(lanes)} lane(s)"
          + (f"; FAILED: {', '.join(bad)}" if bad else ""), flush=True)
    return 1 if bad or len(said) != len(parts_of(name)) else 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(run(sys.argv[1], sys.argv[2]))
