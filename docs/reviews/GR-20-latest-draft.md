# GR-20. The release `latest` became a draft (26 Dec 2026)

A proposal. The new lines stand in `.github/workflows/apk.yml`, step "Publish release latest", which is guarded: nobody merges them before Pedro's yes.

## What is proved about the cause

That the release was a draft and gave 404 after 23:19 is what the row reports; neither log shows it. Read: the logs of runs 52023809776 (23:18, the one before the 404) and 52024949474 (23:28, by hand, good after it); the list of all runs from 23:10 to 23:30; the source of the runner's `gh`, 2.107.0.

- **The run said nothing.** The step is green in both runs, and its log is the same line for line. So a green run did not mean that the download stood.
- **The release was published when the step ended.** `gh release create` makes a draft, uploads the file, publishes, and then prints the address that GitHub gave back. The log of 23:19:25 has `/releases/tag/latest`; the address of a draft has `untagged-` in it. So it became a draft after that answer, not by a failed upload or a failed publish.
- **No second writer in Actions.** In those twenty minutes no other run wrote a release: Pages, `guard`, and one skipped `release`. The two runs of `apk` did not overlap.
- **Tag and release were deleted and made again in one step of 6 seconds** (23:19:19 to 23:19:25). The runs before and after did the same, and no draft is reported of them, so it is not a fault of each run.

**Not proved: the cause itself.** The best reading: GitHub handles a deleted tag after its answer, turns the releases of that tag into drafts, and this time it met the new release. The logs do not show it, and the event list of the repository has no entry for that minute. The repair does not lean on the exact moment: it deletes no tag and no release.

Three causes were weighed: (1) an upload or publish that failed: the log would have an error or an `untagged-` address, and has neither; (2) a second run at the same time: the list of runs would show it, and does not; (3) the late handling of the deleted tag: green log, published address, a draft later. Only the third fits what is seen.

## What the new lines do

1. Move the tag `latest` to the new commit; make it only when it is not there.
2. A release there, draft or not: replace the file, write title, notes and `draft=false`. None there: make it.
3. At the end: the download must answer 200 (five more tries, 5 seconds apart) and the release must be no draft. If not, the run is red with one line that says why.

## The proof, without the real release

`tools/test_release_check.py`, class `PublishLatest`, in `npm run check`: it takes the step out of `apk.yml` as it stands and runs it with `bash -e` in a temporary folder, with a stand-in for `gh` and `curl`. The stand-in has the late handling of a deleted tag as a model.

| Case | Old lines | New lines |
|---|---|---|
| No release yet | passes | passes |
| A tag without a release | red: the tag stays on the old commit | passes |
| A release there | red: ends as a draft | passes, and it is the same release |
| A draft there, with and without its tag | red with the tag | passes, published |
| The upload fails | red: the next run ends as a draft | the run is red, the next one repairs it |
| Draft or 404 at the end | red: the run stays green | the run is red |
| Two runs at once, 8 times with a release and 8 without | red: a draft, 8 of 8 with a release | a download stands, 16 of 16 |

The two checks at the end were also run by hand against the real release, reading only: 200 and no draft; with a tag that is not there, both fail.

## What only a real run can prove

- That `GITHUB_TOKEN` may move the tag with `contents: write`, also after a commit that changed a workflow file. The merge of this proposal is such a commit, so its first run is the test. If GitHub refuses, the step stops before it touches the release: the old download stays, the run is red, and later runs can be refused too until the tag is moved by hand.
- That GitHub keeps the release published when its tag moves, and takes a file with the name of one deleted a moment before.
- That the draft does not come back. It is rare, so one green run is not proof.

Two limits stay. Between the delete of the old file and the end of the upload the download is gone for the time of the upload, as before. A run that fails there leaves the release without its file, its tag already on the new commit and its notes still on the old one: it is red, and the next run repairs it.
