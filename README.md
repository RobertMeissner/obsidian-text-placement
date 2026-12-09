# Text Placement

Position your text block in the editor viewport through shifts and alignment:

- **Text shift** — moves the text block to the right (0–100% of the window
  width) without changing its width. Shift and width are independent; if
  the shifted block would overflow the pane, enable **Editor → Word wrap**
  so lines wrap instead of scrolling.
- **Text width** — sets the width of the note text in viewport units
  (0–100vw), like the Editor Width Slider plugin; 100 spans the entire
  viewpane.
- **Text alignment** — aligns the text block left, center, or right within
  the editor pane.

## What it does

- Adds a single icon to the status bar. Clicking it opens a menu with the
  **text shift** and **text width** sliders (0–100, each with a value
  badge) and the **alignment** choices.
- Clicking a badge resets that slider to its default (shift 0, width 100)
  and saves.
- Sliders can be disabled in **Settings → Text Placement**. A disabled tool
  resets to its default.

## Install

1. Build the plugin (see below) or download `main.js`, `manifest.json`, and
   `styles.css` from the latest release.
2. Copy the three files into your vault at
   `.obsidian/plugins/text-placement/`.
3. Reload Obsidian and enable **Text Placement** in
   **Settings → Community plugins**.

## Usage

- Click the **Text Placement** icon in the bottom status bar to open the
  menu. Drag the **shift** slider to move the note text to the right;
  drag the **width** slider to narrow or widen the text.
- The badges show the current values (0–100). Click a badge to reset it.
- Pick **left**, **center**, or **right** to align the text block in the
  pane.
- Alternatively, adjust all values in **Settings → Text Placement**.

## Development

- `npm install` — install dependencies.
- `npm run dev` — build `main.js` in watch mode.
- `npm run build` — typecheck (`tsc --noEmit`) and produce the production
  bundle `main.js`.
- `npm test` — run the developer tests in `tests/` (`node:test`); CI requires
  them to pass.
- `npm run lint` — run ESLint.

The build outputs `main.js` at the repository root, as the sample plugin
template requires: the release artifacts (`main.js`, `manifest.json`,
`styles.css`) live at the top level of the plugin folder, which is why
`main.js` is gitignored and you copy the root files into
`.obsidian/plugins/text-placement/`.

## Contributing

Contributions or tool suggestions are welcome. To propose a change, open an issue or a pull request

## API Documentation

See https://docs.obsidian.md

## Disclaimer

Mostly written by Mistral, reviewed by me.
