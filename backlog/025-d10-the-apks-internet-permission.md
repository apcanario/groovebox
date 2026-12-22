---
id: 025-d10-the-apks-internet-permission
type: code
size: S
state: ready
blocked_by: [012-h4-install-the-apk-and-play-it]
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: the manifest has no INTERNET permission and the installed APK plays with the network off
claim:
---

# D10. The APK's INTERNET permission

**D10. The APK's INTERNET permission** (decision; C34, `docs/reviews/G6.md` M2). Kept because a WebView without it was not tried on a device; the app loads nothing from the network. **Pick: drop it in the first chat after H4 passes, with one install check.**
- The offline check is already clean.
- Dropped, "works offline" becomes a fact of the manifest.
- Override if: you do not want a second install test.

Section: Decisions for Pedro

Pedro took this pick on 29 Nov 2026. It waits for the install test, H4.
