---
id: 042-d11-the-public-debug-keystore
type: code
size:
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# D11. The public debug keystore

**D11. The public debug keystore** (decision; C34, `docs/reviews/G6.md`). `android/app/debug.keystore` is committed so every APK installs over the last. **Pick: keep it committed.**
- Updates install over each other with songs kept.
- Debug only; a Play release needs its own key.
- Override if: you plan a Play Store release.

Section: Decisions for Pedro

Decided by Pedro on 29 Nov 2026: the pick is taken; no change is needed.

Done: Pedro's notes came on 20 Dec 2026 (`docs/reviews/L1b-notes.md`) and bundle 23 ran on them.
