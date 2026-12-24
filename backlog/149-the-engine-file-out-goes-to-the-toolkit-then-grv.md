---
id: 149-the-engine-file-out-goes-to-the-toolkit-then-grv
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: src/engines/file-out.js comes from take.py with the lock, and src/ui/file-out.js and src/ui/file-out.test.ts are gone
claim:
waits_for: groovebox: a yes to one line of the check settings, .agent/gate.toml line 83 names src/engines/file-out.js in the place of src/ui/file-out.js
---

# The engine file-out goes to the toolkit; then grv takes it with the lock

docs/plans/grv-1/engines/README.md. Green with the toolkit's engines/check.mjs on 24 Dec 2026 (toolkit 10a9068). rstr has the same pair (src/app/App.tsx:410).

Ready since 24 Dec 2026: the engine is on the toolkit's main (81103dd), and docs/plans/en5/groovebox.patch there has the rest of the change with its proof.

**Tried on 24 Dec 2026, blocked by one line.** The whole change is in docs/plans/grv-3/file-out.patch, made on main ebc142b (the patch of the toolkit no longer applies after GRV-3). With it: the file has the same bytes as the copy of today, `npm run front` is EQUAL, and the three planted faults of a saved file and a share are found. But `npm run check` is red in tools/test_smoke_parts.py ("gate.toml smoke.map names src/ui/file-out.js: no such file"), and a worker does not change .agent/. In .agent/gate.toml, line 83:

    "src/ui/file-out.js" = ["play"]       becomes       "src/engines/file-out.js" = ["play"]

It weakens nothing: the same smoke step for the same file at its new place. Then: `git apply --index docs/plans/grv-3/file-out.patch`, that line, `npm run check`.
