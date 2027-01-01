---
id: 177-the-release-latest-becomes-a-draft-gr-20
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: Pedro said yes and the pull request is merged; the first run of apk.yml after it is green, with the same release, its tag on the new commit, and a download that answers 200
claim:
closed: 2027-01-01
---

# The release `latest` can become a draft, and the download gives 404 (GR-20)

On 26 December 2026 at 23:19 UTC the release `latest` was a draft after a green run; a run by hand at 23:29 made it good. The step deletes the release with its tag and makes both again. The proposal keeps the release, moves the tag, replaces the file and checks the download at the end. It stands in the draft pull request of `sprint/GR-20`; the file is guarded. What is proved and what is not: `docs/reviews/GR-20-latest-draft.md`. The same steps stand in esc, rdr and ram; their repair is not of this repo.

## For Pedro (as asked by GR-20; the pull request is merged)
Device: phone
App: Chrome
Button: Open https://github.com/apcanario/groovebox/pulls, tap the pull request that begins with GR-20, and read the old and the new lines.
Paste: Notes: new lines of apk.yml <yes or no> (send it in a chat on apcanario/groovebox)
You see: The old lines and the new lines, one under the other.
Minutes: 5

**27 Dec 2026 (GR-21), read only.** Seen:

- Pull request 45 is merged, 09:17:55 UTC, commit b795ce2, with the label `guard-change`.
- The first run of `apk.yml` after it, 52086972769, is green at 09:19:22 UTC on that commit. Its own checks at the end passed: the download answered and the release was no draft.
- The release is the same one, not made again: it was published at 07:36:47 UTC, before the merge, and two runs since then (the second is 52088073962) kept that time.
- After the second run: no draft, the tag `latest` on 59da993, the commit of that run, and the download answers 200 (4,400,545 bytes).

Not proved here: Pedro's yes. Conductor 16 reports it (vault, `grv 177: yes`, 27 December, 09:17 UTC); GR-21 could not read the vault, and nothing on the pull request says it. Also not seen: the tag in the minutes between the two runs. **What is left:** a session that reads the vault finds that line and closes this item.

**Done, 1 January 2027.** Pedro's yes is on file: 27 December 2026, about 09:17 UTC, "grv 177: yes". The rest of `done_when` was seen on 27 December. Since then four more runs of `apk.yml` on `main` are green (the last: 52837597804, 30 December), and the release `latest` is no draft, with its file.
