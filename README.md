# Writing Tools

A collection of small writing tools for [Obsidian](https://obsidian.md).

The first tools are two sliders in the bottom status bar that control the
layout of the note text:

- **Text shift** — moves the whole text block to the right (0–50% of the
  editor pane) without changing the line width, so you can recenter text
  that sits too far to the left.
- **Text width** — sets the width of the note text as a percentage of the
  editor pane (0–100%), like the Editor Width Slider plugin.

## What it does

- Adds two range sliders (0–100), each with a small value badge, to the
  status bar.
- Applies in both Live Preview / Source mode and Reading mode.
- Both values are persisted (`saveData`/`loadData`) and restored on the
  next launch.
- Clicking a badge resets that slider to its default (shift 0, width 100)
  and saves.
- The same settings are available as sliders in
  **Settings → Writing Tools**.

### Long sentence highlighting

- Highlights sentences with more than a configurable number of words
  (default 20) directly in the editor via a CodeMirror 6 decoration field,
  updating live as you type.
- Two highlight styles (background or underline) with a customizable
  color, configurable in **Settings → Writing Tools**.
- Toggle with the **Toggle long sentence highlighting** command.

### Text statistics

- The **Show text statistics for the current note** command opens a modal
  with word/sentence/character counts, average and longest sentence
  length, the Flesch Reading Ease score, and the Flesch-Kincaid grade
  level for the current selection (or the whole note). Computed fully
  offline.

## Install

1. Build the plugin (see below) or download `main.js`, `manifest.json`, and
   `styles.css` from the latest release.
2. Copy the three files into your vault at
   `.obsidian/plugins/writing-tools/`.
3. Reload Obsidian and enable **Writing Tools** in
   **Settings → Community plugins**.

## Usage

- Drag the **shift** slider in the bottom status bar to move the note text
  to the right; drag the **width** slider to narrow or widen the text.
- The badges show the current values (0–100). Click a badge to reset it.
- Alternatively, adjust both values in **Settings → Writing Tools**.
- Use **Toggle long sentence highlighting** to switch sentence
  highlighting on or off, and **Show text statistics for the current
  note** to see readability stats.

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
`.obsidian/plugins/writing-tools/`.

## Contributing

Contributions or tool suggestions are welcome. To propose a change, open an issue or a pull request

## API Documentation

See https://docs.obsidian.md
