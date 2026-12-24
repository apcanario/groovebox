---
id: 149-the-engine-file-out-goes-to-the-toolkit-then-grv
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: src/engines/file-out.js comes from take.py with the lock, and src/ui/file-out.js and src/ui/file-out.test.ts are gone
claim:
---

# The engine file-out goes to the toolkit; then grv takes it with the lock

docs/plans/grv-1/engines/README.md. Green with the toolkit's engines/check.mjs on 24 Dec 2026 (toolkit 10a9068). rstr has the same pair (src/app/App.tsx:410).

Ready since 24 Dec 2026: the engine is on the toolkit's main (81103dd), and docs/plans/en5/groovebox.patch there has the rest of the change with its proof.
