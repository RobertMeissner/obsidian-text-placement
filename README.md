# Text Placement

Small tools for [Obsidian](https://obsidian.md) that position your text block
in the editor viewport. Content analysis (readability scores, sentence
linting, filler words) deliberately lives in dedicated plugins, not here.

The tools:

- **Text shift** — moves the text block to the right (0–100% of the editor
  pane) without changing its width. The shift is capped at the pane space
  left of the block, so at 100% width the text stays full width and the
  block never overflows or causes a horizontal scrollbar.
- **Text width** — sets the width of the note text as a percentage of the
  editor pane (0–100%), like the Editor Width Slider plugin.
- **Text alignment** — aligns the text block left, center, or right within
  the editor pane.

## What it does

- Adds a single icon to the status bar. Clicking it opens a menu with the
  **text shift** and **text width** sliders (0–100, each with a value
  badge) and the **alignment** choices.
- Applies in both Live Preview / Source mode and Reading mode.
- All values are persisted (`saveData`/`loadData`) and restored on the
  next launch.
- Clicking a badge resets that slider to its default (shift 0, width 100)
  and saves.
- The same settings are available in **Settings → Text Placement**, grouped
  per tool: an enable toggle with its slider below it. A disabled tool
  resets to its default (shift 0, width 100%), its slider is hidden in the
  settings tab, and its slider in the status bar menu is greyed out.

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
