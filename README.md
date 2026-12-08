# Writing Helpers

An [Obsidian](https://obsidian.md) plugin that adds a slider to the bottom
status bar. The slider shifts the note text horizontally (0–50% of the
editor pane), so you can recenter text that sits too far to the left.

## What it does

- Adds a range slider (0–100) plus a small value badge to the status bar.
- Slider value 0–100 maps to a left shift of 0–50% of the editor pane
  (value / 2 percent), applied as `padding-left` to the note text in both
  Live Preview / Source mode and Reading mode.
- The current value is persisted (`saveData`/`loadData`) and restored on
  the next launch.
- Clicking the badge resets the slider to 0 and saves.

## Install

1. Build the plugin (see below) or download `main.js`, `manifest.json`, and
   `styles.css` from the latest release.
2. Copy the three files into your vault at
   `.obsidian/plugins/writing-helpers/`.
3. Reload Obsidian and enable **Writing Helpers** in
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

## API Documentation

See https://docs.obsidian.md
