// Test double for the types-only `obsidian` package, aliased in
// esbuild.test.mjs so bundled tests can import modules that reference
// Obsidian classes without the Obsidian runtime.
export class PluginSettingTab {}
export class Setting {}
