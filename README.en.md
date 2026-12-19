# judenken-checker

[日本語](README.md)

A simple checklist web app for tracking visits to Japan's Important Preservation Districts for Groups of Traditional Buildings, commonly known as Judenken.

The app lists all 131 districts by region, and you check off the places you have visited — each checked district gets a vermillion 済 (done) stamp. Your progress, including the number of visited districts and completion rate, is shown at the top of the page.

No account is needed. Your record is saved only in your browser (localStorage).

## Live Demo

[https://shiro354.github.io/judenken-checker/](https://shiro354.github.io/judenken-checker/)

## Features

* All 131 Judenken districts across Japan, grouped by region
* A vermillion 済 stamp on each visited district
* Progress counter, completion percentage, and progress bar (including per-region bars)
* Visit date and a one-line memo for each district
* Search by district name, prefecture, type, and region
* Shareable record link: share your record as a URL that others open read-only
* Post your progress on X, with your record link attached
* Export and import your record as a JSON file (for moving to a new device or browser)
* No account required; your record is saved automatically in your browser
* Dark mode (follows your device setting automatically)

## How to Use

1. Open the live demo page.
2. Check the districts you have visited (they get a 済 stamp).
3. Switch to "訪問済みを表示" (show visited) to record visit dates and memos.
4. View your current progress at the top of the page.
5. If you like, copy your record link or post your progress on X.

Your progress is saved automatically in your browser. Export and import are available from the links at the very bottom of the page.

## Data Source

The district data is based on the official list of Important Preservation Districts for Groups of Traditional Buildings published by the Agency for Cultural Affairs, Government of Japan.

* Source: Agency for Cultural Affairs, "Important Preservation Districts for Groups of Traditional Buildings"
* Coverage: Judenken districts across Japan
* Number of districts: 131
* Data as of December 2026. Maizuru Yoshihara (Kyoto) was formally designated on December 14, 2026 (Official Gazette No. 1848; MEXT Notice No. 138), following the council recommendation of October 16, 2026.

Please note that the data may not always reflect the latest official information. New designations, name changes, or other updates may occur, so please refer to the official source when accuracy is required.

## Tech Stack

This app is built as a static web page using only HTML, CSS, and JavaScript.

* HTML
* CSS
* JavaScript
* localStorage
* GitHub Pages

No framework or build tool is required.

## Running Locally

Clone this repository:

```
git clone https://github.com/shiro354/judenken-checker.git
cd judenken-checker
```

Open index.html in your browser.

On macOS, you can run:

```
open index.html
```

On Windows, you can open the file by double-clicking index.html in File Explorer.

## Data Validation

Run the built-in check for the district data:

```
node scripts/validate-districts.js
```

On every push to main, GitHub Actions runs this validation and a JavaScript syntax check automatically.

## File Structure

```
judenken-checker/
├── README.md
├── README.en.md
├── LICENSE
├── .github/
│   └── workflows/
│       └── validate.yml
├── scripts/
│   └── validate-districts.js
├── app.js
├── districts.js
├── render.js
├── storage.js
├── index.html
├── favicon.svg
└── og-image.png
```

## Notes

Progress is saved in the browser's localStorage.

Progress saved by the older index-based version is migrated automatically on first load: the legacy indexes are converted to district ids and merged into the current data. The legacy data is left in localStorage as a backup, and the migration runs only once.

Because of this, your progress may not be carried over in the following cases:

* You use a different device
* You use a different browser (an in-app browser and Safari count as different browsers)
* You clear your browser data
* You use private browsing or incognito mode

When moving to a new device or browser, use "記録の書き出し" (export) at the bottom of the page to save your record, then "記録の読み込み" (import) in the new environment.

## Possible Future Improvements

* Completion rate by prefecture
* Easier data maintenance and verification against the official list

## License

MIT License (see [LICENSE](LICENSE))

## Privacy

This site uses privacy-friendly analytics with GoatCounter to understand overall usage trends.

Your checklist data is stored only in your browser using localStorage.
It is not collected, transmitted, or shared with the site owner.
