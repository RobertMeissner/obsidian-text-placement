import { MarkdownView, Plugin } from 'obsidian';
import {
	DEFAULT_SETTINGS,
	WritingToolsSettings,
	WritingToolsSettingTab,
} from './settings';
import { registerStatusBarControls, StatusBarControls } from './statusBar';
import {
	BODY_CLASS,
	STYLE_ELEMENT_ID,
	buildStyleRule,
	clampShift,
} from './utils/shift';

export default class WritingToolsPlugin extends Plugin {
	settings: WritingToolsSettings = DEFAULT_SETTINGS;
	private styleEl: HTMLStyleElement | null = null;
	private statusBarControls: StatusBarControls | null = null;

	async onload() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<WritingToolsSettings>,
		);

		document.body.classList.add(BODY_CLASS);
		this.injectStyleElement();

		this.statusBarControls = registerStatusBarControls(this);
		this.addSettingTab(new WritingToolsSettingTab(this.app, this));

		this.applySettings();
	}

	onunload() {
		document.body.classList.remove(BODY_CLASS);
		this.styleEl?.remove();
		this.styleEl = null;
		this.statusBarControls = null;
	}

	setShift(value: number) {
		this.settings.shift = clampShift(value);
		this.applySettings();
		void this.saveSettings();
	}

	setWidth(value: number) {
		const editor = this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
		const cursor = editor?.getCursor();
		this.settings.width = clampShift(value);
		this.applySettings();
		if (editor && cursor) {
			editor.scrollIntoView({ from: cursor, to: cursor }, true);
		}
		void this.saveSettings();
	}

	/** Pushes the current settings to the CSS variables and the status bar. */
	applySettings() {
		this.updateStyleElement();
		this.statusBarControls?.refresh();
	}

	/** Re-applies the settings after every save, including changes made in the settings tab. */
	override async saveData(data: unknown): Promise<void> {
		await super.saveData(data);
		this.applySettings();
	}

	/** Saves the current settings to the plugin's `data.json`. */
	async saveSettings() {
		await this.saveData(this.settings);
	}

	private injectStyleElement() {
		this.styleEl = document.head.createEl('style', {
			attr: { id: STYLE_ELEMENT_ID },
		});
		this.updateStyleElement();
	}

	private updateStyleElement() {
		if (this.styleEl) {
			this.styleEl.textContent = buildStyleRule(
				this.settings.shift,
				this.settings.width,
			);
		}
	}
}
