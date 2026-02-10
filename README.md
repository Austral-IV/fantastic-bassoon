# Vinegar List (Chrome + Firefox Extension)

Vinegar List is a browser extension that lets you "vinegar" (block/flag) retailers or parent companies.

Example:
- If you vinegar **Amazon**, and visit Amazon pages, you get an on-page warning with alternative stores.
- If you vinegar **Nestlé**, pages mentioning Nestlé brands can trigger a warning banner.

> Current version focuses on **detection + warning + lightweight alternative suggestions**. It does not do full catalog matching yet.

---

## Project layout

- `extension/chrome/`: Chrome-ready extension package (Manifest V3).
- `extension/firefox/`: Firefox-ready extension package (Manifest V3 + `browser_specific_settings`).

Both variants include:
- Popup UI for toggling built-in companies.
- Quick-action dropdown in the popup (fast vinegar/un-vinegar).
- Dark mode UI (enabled by default, toggleable in popup).
- Custom rule support (add your own domain/keyword).
- Content script that warns on matching pages.
- Storage sync via browser extension storage API.

---

## Features

- Toggle built-in companies:
  - Amazon
  - Nestlé
  - Walmart
- Add custom rules (`label + domain/keyword`).
- Modern dark-first interface with in-popup theme switch.
- Warning banner on matching pages.
- Alternative shopping links for built-in matches.
- Parent company + subsidiary/brand hinting in popup and warnings.
- Automated corporation/brand dataset sync script (Wikidata + manual overrides).
- In-popup transparency panel that shows data source + generation timestamp.
- In-popup donation links (Buy Me a Coffee + Patreon).

---

## Local development and testing

### Chrome (load unpacked)

1. Open Chrome and go to `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select: `extension/chrome`.
5. Click the Vinegar List extension icon and enable a company.
6. Visit a matching site (for example `https://www.amazon.com`) to verify the warning banner appears.

### Firefox (temporary add-on)

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select file: `extension/firefox/manifest.json`.
4. Click the Vinegar List extension icon and enable a company.
5. Visit a matching site (for example `https://www.amazon.com`) and verify the warning banner.

> Firefox temporary add-ons unload when the browser closes. Use the production packaging flow below for persistent installs/distribution.

---

## Deployment guide (detailed)

## A) Chrome deployment (Chrome Web Store)

### 1) Prepare package

From repo root:

```bash
cd extension/chrome
zip -r ../../vinegar-list-chrome.zip .
cd ../..
```

Result: `vinegar-list-chrome.zip`

### 2) Create Chrome Web Store developer account

1. Go to Chrome Web Store Developer Dashboard.
2. Pay one-time registration fee (if not already registered).
3. Complete publisher profile.

### 3) Upload extension

1. In dashboard, click **Add new item**.
2. Upload `vinegar-list-chrome.zip`.
3. Fill listing fields:
   - Name
   - Description
   - Category
   - Language
   - Privacy disclosures
4. Add media assets (icon/screenshots/promo images).

### 4) Policy and permission disclosures

This extension requests:
- `storage`: save vinegar preferences.
- `host_permissions: <all_urls>`: run detector on pages.

In your listing/privacy section, explain clearly:
- No sale of personal data.
- What is stored (blocked company map + custom rules).
- No remote code execution.

### 5) Publish

1. Submit for review.
2. Address any policy feedback.
3. Publish to production.

### 6) Update release process

For each release:
1. Increment `version` in `extension/chrome/manifest.json`.
2. Rebuild zip.
3. Upload new package in dashboard.
4. Publish update.

---

## B) Firefox deployment (AMO - addons.mozilla.org)

### 1) Prepare package

From repo root:

```bash
cd extension/firefox
zip -r ../../vinegar-list-firefox.zip .
cd ../..
```

Result: `vinegar-list-firefox.zip`

### 2) Create AMO developer account

1. Sign in to https://addons.mozilla.org/developers/
2. Set up developer profile.

### 3) Submit add-on

1. Click **Submit a New Add-on**.
2. Upload `vinegar-list-firefox.zip`.
3. Choose distribution model:
   - **Listed** (public on AMO), or
   - **Unlisted** (self-distribution, signed package).

### 4) Complete metadata

Provide:
- Add-on description and summaries.
- Permissions rationale.
- Support and source links.
- Screenshots and icon set.

### 5) Signing and review

AMO signs the extension package. For listed add-ons, Mozilla reviews policy/security.

### 6) Update release process

For each release:
1. Increment `version` in `extension/firefox/manifest.json`.
2. Zip package.
3. Upload new version on AMO.
4. Wait for signing/review.

---

## Configuration and customization

### Add/modify built-in companies

The extension data file is now **generated**, not manually maintained in-place.

Source-of-truth files:
- `data/corporate-config.json` (manual parent-company config and overrides)
- `data/corporate-map.generated.json` (generated snapshot)

Generated outputs:
- `extension/chrome/common/data.js`
- `extension/firefox/common/data.js`

Run sync:

```bash
npm run sync:companies
```

The sync script (`tools/update-corporate-data.mjs`) attempts to pull subsidiary/ownership labels from Wikidata, merges with your manual overrides, then regenerates both extension datasets.

Each company object supports:
- `id`
- `name`
- `domains` (domain matching)
- `keywords` (page text matching; includes brand/subsidiary terms)
- `subsidiaries` (brand/subsidiary names mapped to parent company)
- `alternatives` (`{name, url}` list)

### How parent corporations map to subsidiaries

Vinegar List now uses a **hybrid model**:
- Automated fetch from Wikidata (where available)
- Manual fallback/overrides in `data/corporate-config.json`

For each parent corporation (for example, Nestlé), the generated dataset combines:
- Parent metadata (`id`, `name`)
- Seed keywords (`seedKeywords`)
- Discovered subsidiary/brand labels (Wikidata)
- Manual subsidiary additions (`manualSubsidiaries`)

When a subsidiary keyword appears (for example Purina, Nespresso, KitKat), the extension treats that as a match to the parent corporation's rule and warns accordingly.


### User transparency (where data comes from)

The popup includes a **Data transparency** section that exposes:
- Data provider (currently `wikidata+manual-overrides`)
- Last generation timestamp
- Link to the source endpoint/query provider

This metadata is embedded in generated `common/data.js` under `VINEGAR_DATA.meta` and displayed directly in the popup UI.

### Donations

The popup includes donation links:
- Buy Me a Coffee
- Patreon

Update these URLs in:
- `extension/chrome/popup/popup.html`
- `extension/firefox/popup/popup.html`

### Banner behavior

- Warning logic is in `content.js` in each browser folder.
- Popup logic is in `popup/popup.js`.
- Styles are in `popup/popup.css`.

---

## Notes and roadmap

Current constraints:
- Keyword/domain detection can produce false positives.
- Alternative suggestions are static and curated manually.

Suggested next phase:
- Add optional product-level matching API.
- Add ownership graph (subsidiary/parent detection).
- Add user-maintained shared lists and import/export.
