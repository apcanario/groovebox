# The engine `file-out`, for the toolkit

Written in restructure step GRV-1 (24 Dec 2026), in the form of the toolkit's `engines/README.md`. Two apps have built it: groovebox (`src/ui/App.tsx:193` on `main` 762b969, the sheet of a take) and rstr (`src/app/App.tsx:410`, the export). The toolkit holds it since 24 Dec 2026, and grv takes it from there (item 149): this folder is history. This folder is what a session with write access to the toolkit copies to `engines/file-out/`.

```
node <toolkit>/engines/check.mjs docs/plans/grv-1/engines     # engines ok: file-out (24 Dec 2026, toolkit 10a9068)
```
`each.mjs` is the toolkit's file, copied as its README says: the test imports `../each.mjs`.

## The interface (`file-out/file-out.json` is the whole of it)
| Function | Gives |
|---|---|
| `canShare(files)` | true when `share()` can open the share sheet with these files |
| `share(files, about?)` | a promise of true when the person shared; false when they left, the browser refused, or there is no share. `about` is `{ title, text }`. It does not reject |
| `save(file, keep?)` | true when the download was started. `keep`: ms until the address of the file is given back, 60000 when not given |

## For rstr
- `share(await files())` in the place of `navigator.share({ files })`: equal, and the `try` goes.
- `canShare([probe])` with the probe file that rstr makes today: equal.
- `save(file, 4000)` for each file, and rstr keeps its own 150 ms between two files and its 30 ms before the first. One difference: the engine puts the link in the page, clicks it and takes it out; rstr clicks a loose link. The download is the same in Chromium.

## In groovebox today
`src/ui/file-out.js` is a copy of `file-out/file-out.js`; `src/ui/file-out.test.ts` holds the two equal, byte for byte. When the toolkit has the engine: `take.py --engines file-out --into src/engines`, and the copy and that test go.

## What the interface does not have
No file for the phone app. A WebView has no download and no share. groovebox has a plugin of its own for it (`TakePlugin.java`, `src/ui/takeOut.ts`: the file goes over the bridge in parts of 384 KiB). A `file-out-native.js` can come when that plugin is shared too.
