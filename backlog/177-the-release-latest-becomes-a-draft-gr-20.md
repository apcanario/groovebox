---
id: 177-the-release-latest-becomes-a-draft-gr-20
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: May the new lines of the step "Publish release latest" in apk.yml be merged?
place: phone
model: sonnet
done_when: Pedro said yes and the pull request is merged; the first run of apk.yml after it is green, with the same release, its tag on the new commit, and a download that answers 200
claim:
---

# The release `latest` can become a draft, and the download gives 404 (GR-20)

On 26 December 2026 at 23:19 UTC the release `latest` was a draft after a green run; a run by hand at 23:29 made it good. The step deletes the release with its tag and makes both again. The proposal keeps the release, moves the tag, replaces the file and checks the download at the end. It stands in the draft pull request of `sprint/GR-20`; the file is guarded. What is proved and what is not: `docs/reviews/GR-20-latest-draft.md`. The same steps stand in esc, rdr and ram; their repair is not of this repo.

## For Pedro
Device: phone
App: Chrome
Button: Open https://github.com/apcanario/groovebox/pulls, tap the pull request that begins with GR-20, and read the old and the new lines.
Paste: Notes: new lines of apk.yml <yes or no> (send it in a chat on apcanario/groovebox)
You see: The old lines and the new lines, one under the other.
Minutes: 5
