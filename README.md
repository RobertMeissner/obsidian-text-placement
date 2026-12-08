# Writing Tools

A collection of small writing tools for [Obsidian](https://obsidian.md).

The first tool is a slider in the bottom status bar that shifts the note
text horizontally (0–50% of the editor pane) without changing the line
width, so you can recenter text that sits too far to the left.

## What it does

- Adds a range slider (0–100) plus a small value badge to the status bar.
- Slider value 0–100 maps to a right shift of 0–50% of the editor pane
  (value / 2 percent). The whole text block moves right; the right frame
  moves with it, so the text does not get thinner.
- Applies in both Live Preview / Source mode and Reading mode.
- The current value is persisted (`saveData`/`loadData`) and restored on
  the next launch.
- Clicking the badge resets the slider to 0 and saves.

## Install

1. Build the plugin (see below) or download `main.js`, `manifest.json`, and
   `styles.css` from the latest release.
2. Copy the three files into your vault at
   `.obsidian/plugins/writing-tools/`.
3. Reload Obsidian and enable **Writing Tools** in
   **Settings → Community plugins**.

## Usage

- Drag the slider in the bottom status bar to shift the note text to the
  right. The badge shows the current value (0–100).
- Click the badge to reset the shift to 0.

## Development

- `npm install` — install dependencies.
- `npm run dev` — build `main.js` in watch mode.
- `npm run build` — typecheck (`tsc --noEmit`) and produce the production
  bundle `main.js`.
- `npm run lint` — run ESLint.

The build outputs `main.js` at the repository root, as the sample plugin
template requires: the release artifacts (`main.js`, `manifest.json`,
`styles.css`) live at the top level of the plugin folder, which is why
`main.js` is gitignored and you copy the root files into
`.obsidian/plugins/writing-tools/`.

## API Documentation

See https://docs.obsidian.md
