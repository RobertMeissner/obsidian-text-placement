# Text Placement — agent context

Obsidian community plugin `text-placement` (repo `obsidian-text-placement`, in-app name
"Text Placement"): small tools whose domain is positioning the text block relative to
the viewport (horizontal shift, text width, and future placement tools). The id was set
to `text-placement` before the first release; it must never change from now on.
Content analysis — readability scores,
sentence linting, filler-word highlighting — is out of scope and belongs to dedicated
plugins.
The first tool is a status bar slider (0–100) that shifts note text horizontally by
0–100vw of the window, independent of the configured width (no clamping — overflow
worst cases are left to soft wrap). This file is the single
source of truth for how agents work in this repo. Keep it versioned with the code and update it
whenever a convention below changes. Do not duplicate `README.md` here.

Context is layered: stack → conventions → architectural decisions → rationale → threat
model. The leverage is in the middle layers; write rules that are precise and checkable,
not aspirational.

## Stack

- TypeScript (`strict: true`, plus `noUncheckedIndexedAccess`) bundled by esbuild to a
  single `main.js`. Package manager is **npm only** — do not introduce pnpm/yarn.
- Runtime deps: none. Dev deps: `obsidian` (types only), `esbuild`, `typescript`,
  `eslint` + `eslint-plugin-obsidianmd`, `prettier`. Do not add runtime dependencies.
- Tooling is standardized across the author's other plugin repos
  (`obsidian-long-sentence-highlighter`, `multilanguage-part-of-speech-highlighter`):
  same `eslint.config.mts`, `.prettierrc`, `esbuild.test.mjs` + `node:test`, dependabot
    - automerge workflow. Keep the configs in sync across repos.
- CI (`.github/workflows/lint.yml`) runs `npm run build`, `npm test`,
  `npm run format:check`, and `npm run lint` on every push/PR across Node 20, 22, 24.
  Keep the code compatible with all three.
- `manifest.json`: id `text-placement`, name "Text Placement", version `0.1.0` (SemVer
  `x.y.z` only), `minAppVersion` `1.4.0`, `isDesktopOnly: false` — the plugin **must
  stay mobile-safe**.
- Release artifacts are `main.js`, `manifest.json`, `styles.css` at the repo root.
  Never commit `main.js` or `node_modules` (both gitignored).

## Commands (definition of done)

```bash
npm ci            # install (npm ci in CI)
npm run dev       # watch-mode build
npm run build     # tsc --noEmit + production bundle — must pass before every commit
npm test          # developer tests (node:test in tests/, bundled by esbuild.test.mjs) — must pass before every commit
npm run lint      # ESLint with obsidianmd rules — must pass before every commit
npm run format    # prettier --write .
npm run format:check  # prettier gate — must pass before every commit
npm run version   # bump manifest.json version + versions.json entry (before tagging)
```

Developer tests live in `tests/` as small, focused `node:test` cases (no test
framework dependency). `npm test` bundles them with `esbuild.test.mjs` into
`.test-dist/` (gitignored) and runs `node --test`, so they also work on Node 20 in CI;
`tsc --noEmit` typechecks them because `tsconfig.json` includes `tests/**/*.ts`. Keep
feature logic in pure modules under `src/` (e.g. `src/utils/`, `src/settings.ts`) so
tests never need the Obsidian runtime. CI runs `npm test`, so tests are required to
pass. Manual smoke test in Obsidian itself: run `npm run build`, copy
`main.js`, `manifest.json`, `styles.css` into `<vault>/.obsidian/plugins/text-placement/`,
reload Obsidian, enable **Text Placement** in **Settings → Community plugins**, and
verify the slider shifts text in both Live Preview/Source and Reading mode and that the
value survives a reload.

## Conventions

- EditorConfig: tabs (width 4), single quotes, LF, final newline. Source lives in `src/`;
  keep `main.ts` as the plugin lifecycle entry and split feature logic into focused
  modules once it grows:

    ```
    src/
      main.ts           # plugin entry point, lifecycle only
      settings.ts       # settings interface and defaults
      commands/         # command implementations
      ui/               # UI components, modals, views
      utils/            # helpers, constants
      types.ts          # shared interfaces and types
    ```

- UI copy: sentence case, short, no jargon; use `setHeading()` instead of `<h1>`/`<h2>`,
  and no "settings" in settings-tab headings.
- Build DOM with `createEl`/`createDiv`/`createSpan` and friends — never `innerHTML`,
  `outerHTML`, or `insertAdjacentHTML`. Clean up with `el.empty()`.
- Styling goes in `styles.css` as CSS classes using Obsidian CSS variables
  (`var(--…)`); no hardcoded colors/sizes in TS. Runtime values (the slider
  shift/width) are exposed as CSS custom properties set as inline styles on
  `body.text-placement` via `body.style.setProperty()` — never create or attach
  `<style>` elements (eslint rule `obsidianmd/no-forbidden-elements` forbids it).
- Use `this.app`, never the global `app`/`window.app`. Register everything needing
  cleanup with `this.registerEvent`/`registerDomEvent`/`registerInterval`; remove
  injected DOM in `onunload`. Persist settings via `loadData()`/`saveData()` only.
- Command IDs are stable once released — never rename them. No default hotkeys.
- Prefer `async/await`, `const`/`let` (never `var`), and the Vault API over the Adapter
  API; use `getFileByPath()` instead of scanning `getFiles()`, `normalizePath()` for
  user-supplied paths, the Editor API for the active note, `Vault.process` for
  background writes, and `processFrontMatter` for frontmatter.
- Performance: keep `onload` light, defer heavy work, batch disk access, and
  debounce/throttle responses to file-system events.

## Common patterns

Add a command (stable ID, never renamed once released):

```ts
this.addCommand({
	id: 'your-command-id',
	name: 'Do the thing',
	callback: () => this.doTheThing(),
});
```

Persist settings with defaults and validation:

```ts
interface MySettings { enabled: boolean }
const DEFAULT_SETTINGS: MySettings = { enabled: true };

async onload() {
	this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<MySettings>);
	await this.saveData(this.settings);
}
```

Register listeners safely so unload/reload leaks nothing:

```ts
this.registerEvent(
	this.app.workspace.on('file-open', f => {
		/* ... */
	})
);
this.registerDomEvent(activeWindow, 'resize', () => {
	/* ... */
});
this.registerInterval(
	window.setInterval(() => {
		/* ... */
	}, 1000)
);
```

Keep `main.ts` minimal — lifecycle only — and delegate feature logic to modules:

```ts
export default class TextPlacementPlugin extends Plugin {
	settings!: TextPlacementSettings;

	async onload() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<TextPlacementSettings>);
		registerStatusBarSlider(this);
	}
}
```

## Agent do/don't

**Do**

- Add commands with stable IDs (don't rename once released).
- Provide defaults and validation in settings.
- Write idempotent code paths so reload/unload doesn't leak listeners or intervals.
- Use `this.register*` helpers for everything that needs cleanup.

**Don't**

- Introduce network calls without an obvious user-facing reason and documentation.
- Ship features that require cloud services without clear disclosure and explicit opt-in.
- Store or transmit vault contents unless essential and consented.
- Commit `main.js`, `node_modules/`, or other build artifacts.

## Architectural decisions

- The shift is a CSS variable `--text-placement-shift` (0–100%) set on
  `body.text-placement` as an inline style (`body.style.setProperty`); `styles.css` applies it as a
  left margin (not a relative offset, which caused horizontal overflow) to
  `.cm-content` (Live Preview/Source) and `.markdown-preview-sizer` (Reading mode).
  The emitted shift is the raw slider percentage (no clamping by width), so the block
  can be placed anywhere in the pane; overflow worst cases are handled by Obsidian's
  word wrap. Slider value 0–100 maps to the same value in `vw`, relative to the window rather than the padded text container. The width is
  `--text-placement-width`, applied both as a direct `max-width` and by setting
  Obsidian's native `--file-line-width`/`--line-width` (the same mechanism as
  obsidian-editor-width-slider): the native variables win the cascade against Obsidian's
  own readable-line-length rules, which otherwise cap the block at the default
  ~half-pane width even at 100%. Emitting the width in `vw` (like obsidian-editor-width-slider) lets slider value 100 span the entire viewpane instead of only the padded text container. The margin math stays pane-relative (`100%` of the text container, width clamped with `min(..., 100%)`), because percentage margins resolve against the container, not the window — so shift 0 keeps the block flush left. This keeps the feature themeable and working in both
  editor modes without touching the editor.
- The slider value is persisted in plugin data and restored on load; clicking the
  badge resets it to 0.
- The status bar shows a single icon (not sliders): clicking it opens a popover
  menu with the shift/width sliders and the alignment buttons. A custom popover is
  used because the public `Menu` API has no slider items. Alignment is a body
  class (`text-placement-align-left|center|right`, see `src/utils/align.ts`) that
  overrides the auto margins in `styles.css`; the default `center` matches the
  previous behavior.
- Dependabot is configured in `.github/dependabot.yml` (npm, weekly). Its PRs are
  auto-merged by `.github/workflows/automerge.yml`, which waits for the
  `Node.js build` workflow to succeed on the PR head SHA and then squash-merges —
  the repo does not use GitHub's native auto-merge (`allow_auto_merge` is off), so the
  workflow polls the build and merges explicitly.
- Releases are automated: pushing a tag triggers `.github/workflows/release.yml`,
  which builds, attests build provenance (`actions/attest`), and creates a **draft**
  GitHub release whose tag is exactly the `manifest.json` version (no `v` prefix),
  attaching `main.js`, `manifest.json`, and `styles.css`. `versions.json` maps each
  plugin version to its minimum app version so older Obsidian installs get a
  compatible release.
- `manifest.json` must always carry `id`, `name`, `version` (SemVer `x.y.z`),
  `minAppVersion`, `description`, `isDesktopOnly`, and optionally `author`,
  `authorUrl`, `fundingUrl`. Canonical entry validation:
  https://github.com/obsidianmd/obsidian-releases/blob/master/.github/workflows/validate-plugin-entry.yml
- Community listing: add the plugin once via a PR to `community-plugins.json` in
  [obsidianmd/obsidian-releases](https://github.com/obsidianmd/obsidian-releases)
  (id must be unique and must not contain "obsidian"). After that, Obsidian pulls
  `manifest.json`/`README.md` from the repo HEAD and the binaries from the GitHub
  release tagged exactly as the manifest version — no further catalog PRs are needed.

## Threat model & hard constraints

From the [Obsidian developer policies](https://docs.obsidian.md/Developer+policies),
[plugin guidelines](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines), and
the [sample plugin](https://github.com/obsidianmd/obsidian-sample-plugin):

- Fully local/offline. No network requests, no remote code, no auto-updates outside
  normal releases, no telemetry. Never read or transmit vault contents.
- No Node.js or Electron APIs and no regex lookbehind (breaks iOS < 16.4) —
  `isDesktopOnly` is `false`.
- Never use the global `app` object; no unnecessary `console.log` (the console shows
  errors only by default).
- Never change the plugin `id` after release; keep `minAppVersion` accurate whenever
  newer APIs are used.
- Do not detach workspace leaves in `onunload`; do not store view references — use
  `getActiveViewOfType()`/`getLeavesOfType()` instead.
- Submission requirements for the community directory: `README.md`, `LICENSE`, and
  `manifest.json` at the repo root; release tag must match `manifest.json` `version`
  exactly; only the initial version is submitted, later updates come from GitHub
  releases.

## Troubleshooting

- Plugin doesn't load after build: ensure `main.js` and `manifest.json` are at the top
  level of `<Vault>/.obsidian/plugins/text-placement/`.
- Build issues: if `main.js` is missing, run `npm run build` or `npm run dev`.
- Commands not appearing: verify `addCommand` runs after `onload` and IDs are unique.
- Settings not persisting: ensure `loadData`/`saveData` are awaited and the UI re-renders
  after changes.
- Mobile-only issues: confirm no desktop-only APIs are used; check `isDesktopOnly`.

## References

- Sample plugin: https://github.com/obsidianmd/obsidian-sample-plugin
- Plugin guidelines: https://docs.obsidian.md/plugins/releasing/guidelines
- Submit your plugin: https://docs.obsidian.md/Plugins/Releasing/Submit+your+plugin
- Community catalog: https://github.com/obsidianmd/obsidian-releases
- API docs: https://docs.obsidian.md
