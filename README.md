# AI Is Dark Magic

A Chrome extension that replaces every occurrence of the word **"AI"** on any web
page with one of several more accurate descriptions:

- dark magic
- deep magic
- wizardry
- summoning of spirits
- spellcraft
- necromancy
- sorcery
- witchcraft
- enchantment
- alchemy

## Installation

The extension is pending review on the Chrome Web Store. In the meantime, you
can install it directly from this repository in a few clicks — no technical
knowledge required.

1. **Download the code.** Click the green **Code** button near the top of this
   page, then **Download ZIP**. Unzip the file somewhere you'll remember (your
   Desktop is fine).
2. **Open Chrome's extensions page.** Type `chrome://extensions` into the
   address bar and press Enter.
3. **Turn on Developer mode.** Flip the toggle in the top-right corner.

   ![Enable Developer mode](docs/install-extension-enable-dev-mode.png)

4. **Load the extension.** Click **Load unpacked** (top-left) and select the
   folder you unzipped in step 1.

   ![Load unpacked extension](docs/install-extension-unpack.png)

5. **Try it out.** Visit any page that mentions AI — it should now read as
   dark magic, wizardry, necromancy, and so on.

> Chrome will show a yellow "Developer mode extensions" banner while the
> extension is loaded. That's a standard warning for extensions installed
> outside the Web Store; it's not a problem with this extension.

To uninstall, return to `chrome://extensions` and click **Remove** on the
"AI Is Dark Magic" card.

## Development

Matching is case-insensitive and tolerant of adjacent punctuation
(`AI's`, `news—AI`), but rejects adjacent letters (`HAI`, `AID`, `aisle` are
left alone). When a match begins a sentence or paragraph, the replacement is
capitalised.

### Configure

The substitution pool lives in a single place:

```
src/substitutions.js
```

Add, remove, or reorder entries in the `SUBSTITUTIONS` array and reload the
extension.

### Develop

Requires Node **18+** (for the bundled test runner and Unicode regex features).

```bash
npm test          # run unit tests for the matcher/replacer
npm run build     # produce dist/ai-is-dark-magic.zip for the Web Store
```

#### Load the unpacked extension in Chrome

1. Open `chrome://extensions`.
2. Toggle **Developer mode** on.
3. Click **Load unpacked** and select the project root.
4. Visit any page — "AI" should become dark magic.

#### Publish to the Chrome Web Store

1. `npm run build` — generates `dist/ai-is-dark-magic.zip`.
2. Register a developer account at
   [chrome.google.com/webstore/devconsole](https://chrome.google.com/webstore/devconsole)
   (one-time $5 fee).
3. Create a new item and upload the zip.
4. Fill in the store listing (screenshots, category, privacy disclosures).
5. Submit for review.

### Project layout

```
manifest.json        # MV3 manifest
src/
  substitutions.js   # the substitution pool (edit me)
  replacer.js        # pure matching + replacement (browser + Node)
  content.js         # DOM + shadow-DOM walker, MutationObserver
tests/               # node --test suites
scripts/             # zip builder
icons/               # PNG icons (16/48/128)
```

### Known limitations

- Closed shadow roots cannot be traversed by any extension; text inside them
  stays untouched.
- Text already in `<textarea>`, `<input>`, and `contenteditable` regions is
  skipped so typing is never interrupted.
- Disabling the extension takes effect on the next page load — already-replaced
  text is not restored.
