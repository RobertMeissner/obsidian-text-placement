import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';
import { globalIgnores, defineConfig } from 'eslint/config';

export default defineConfig(
	globalIgnores([
		'node_modules',
		'dist',
		'esbuild.config.mjs',
		'esbuild.test.mjs',
		'.test-dist',
		'version-bump.mjs',
		'versions.json',
		'main.js',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: ['eslint.config.mts', 'manifest.json'],
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json'],
			},
		},
	},
	...obsidianmd.configs.recommended,
	{
		// The slider shift is a runtime value exposed as a CSS variable,
		// so main.ts must inject a <style> element into <head>.
		files: ['src/main.ts'],
		rules: {
			'obsidianmd/no-forbidden-elements': 'off',
		},
	},
	{
		// Tests run in Node.js via `npm test` and are never bundled into the
		// plugin, so Node built-ins are fine and node:test's promise-returning
		// test()/describe() calls must not be awaited.
		files: ['tests/**/*.ts'],
		rules: {
			'obsidianmd/no-nodejs-modules': 'off',
			'@typescript-eslint/no-floating-promises': 'off',
		},
	},
);
