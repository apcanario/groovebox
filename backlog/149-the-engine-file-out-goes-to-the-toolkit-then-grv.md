---
id: 149-the-engine-file-out-goes-to-the-toolkit-then-grv
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: src/engines/file-out.js comes from take.py with the lock, and src/ui/file-out.js and src/ui/file-out.test.ts are gone
waits_for: toolkit: engines/file-out/ is on main (the folder to copy is docs/plans/grv-1/engines/file-out/ of this repo)
claim:
---

# The engine file-out goes to the toolkit; then grv takes it with the lock

docs/plans/grv-1/engines/README.md. Green with the toolkit's engines/check.mjs on 24 Dec 2026 (toolkit 10a9068). rstr has the same pair (src/app/App.tsx:410).
