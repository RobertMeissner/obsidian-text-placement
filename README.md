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

Contributions are welcome. To propose a change:

1. Fork the repository and create a branch for your change.
2. Run `npm run build`, `npm test`, and `npm run lint` — all three must pass;
   CI runs them on every pull request across Node 20, 22, and 24.
3. Open a pull request against `main` with a short description of the change.

A few guidelines:

- Keep the code free of runtime dependencies and fully local — no network
  calls, no telemetry, and nothing that breaks mobile (`isDesktopOnly` stays
  `false`).
- Follow the existing style: tabs, single quotes, DOM built with
  `createEl`/`createDiv` (never `innerHTML`).
- Keep feature logic in pure modules under `src/` so the `node:test` cases in
  `tests/` can cover it without the Obsidian runtime.
- If you change a repo convention, update `AGENTS.md` in the same pull
  request. Dependency bumps are handled by Dependabot and auto-merged once CI
  passes, so you usually don't need to open those PRs yourself.

## API Documentation

See https://docs.obsidian.md
