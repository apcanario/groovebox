# The old look, and L4 (22 Dec 2026)

Pedro approved look 6 on 22 Dec 2026 (H14) and row L4 made it the app. This folder is what stays of the look before it, the one he approved on 23 Nov 2026 (`../../design/look/groovebox-v3-*.jpg`).

- **look-3-last:** `80807c3f89650d4af740321732172bba3992b442`, the last commit with the old look, the switch and look 6 side by side (branch `restructure/L4`, on `main` once its pull request is merged; the last one on `main` before it is `841da8019e36c2fb51bdc80781804a361cdf8879`). A tag push from the cloud is refused, so the tag `look-3-last` is a line for Pedro in `docs/NEXT.md`.
- `spec-8.12.md`: section 8.12 of the spec as it stood, word for word.
- `tokens.json`: its token file, as built since step G4 (`git show look-3-last:design/tokens.json`). `tokens-report.md` and `tokens-report-look6.md` are the token tool's two reports.
- `capture.py`: how the six portfolio shots and the three store shots were taken.
- Its twelve screens: `../look-before-v6/`.
- To see it again: `git checkout <the sha above> && npm ci && npm run dev`, then Mix, Audio, Look.

## The proof that look 6 did not change

The order of the cascade changed with the selectors: look 6's rules lost `:root[data-look="6"]`, which weighed two classes. So the layout rules now stand in `@layer base` and the look's rules outside it, and win whatever they weigh, as they did. Three declarations of the old sheet that had won over look 6 by weight moved to the look's rules. A declaration of the old sheet that look 6 always won over is gone.

- `proof/frozen.mjs`: every screen that `tools/shots.py --look 6` and the state walk opened on the old build was recorded as HTML (`proof/harvest.py`), then drawn with the old stylesheets (switch on) and the new one (no switch): every computed property of every element, `::before` and `::after`. It is drawn again with the state classes that the markup can give (on, off, pending, live, playing, held, build, disabled and so on) put on at random, seeded. `proof/groups.mjs` reads those classes from the components.
- `proof/live.mjs`: the real app, old build against new, 16 screens at 412 x 915, 1280 x 800 and 800 x 1280: the elements in order, their attributes and text, and every computed property.
- `proof/proof.txt`: what both said, the allowed differences one by one, and the planted change.
