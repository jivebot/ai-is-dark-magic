# AI Is Dark Magic

A Chrome extension that replaces every occurrence of the word **"AI"** on any web
page with one of six more accurate descriptions:

- dark magic
- deep magic
- wizardry
- summoning of spirits
- spell-casting
- necromancy

Matching is case-insensitive and tolerant of adjacent punctuation
(`AI's`, `news—AI`), but rejects adjacent letters (`HAI`, `AID`, `aisle` are
left alone). When a match begins a sentence or paragraph, the replacement is
capitalised.

## Configure

The substitution pool lives in a single place:

```
src/substitutions.js
```

Add, remove, or reorder entries in the `SUBSTITUTIONS` array and reload the
extension.

## Develop

Requires Node **18+** (for the bundled test runner and Unicode regex features).

```bash
npm test          # run unit tests for the matcher/replacer
npm run icons     # (re)generate placeholder PNG icons in icons/
npm run build     # produce dist/ai-is-dark-magic.zip for the Web Store
```

### Load the unpacked extension in Chrome

1. Open `chrome://extensions`.
2. Toggle **Developer mode** on.
3. Click **Load unpacked** and select the project root.
4. Visit any page — "AI" should become dark magic.

### Publish to the Chrome Web Store

1. `npm run icons && npm run build` — generates `dist/ai-is-dark-magic.zip`.
2. Register a developer account at
   [chrome.google.com/webstore/devconsole](https://chrome.google.com/webstore/devconsole)
   (one-time $5 fee).
3. Create a new item and upload the zip.
4. Fill in the store listing (screenshots, category, privacy disclosures).
5. Submit for review.

The generated icons are plain placeholders — replace them with designed art
before a real submission. Keep the filenames and sizes the same.

## Project layout

```
manifest.json        # MV3 manifest
src/
  substitutions.js   # the substitution pool (edit me)
  replacer.js        # pure matching + replacement (browser + Node)
  content.js         # DOM + shadow-DOM walker, MutationObserver
tests/               # node --test suites
scripts/             # icon generator and zip builder
icons/               # generated PNGs (committed so the repo is self-contained)
```

## Known limitations

- Closed shadow roots cannot be traversed by any extension; text inside them
  stays untouched.
- Text already in `<textarea>`, `<input>`, and `contenteditable` regions is
  skipped so typing is never interrupted.
- Disabling the extension takes effect on the next page load — already-replaced
  text is not restored.
