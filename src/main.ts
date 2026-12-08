import { Plugin } from 'obsidian';
import {
	DEFAULT_SETTINGS,
	WritingToolsSettings,
	WritingToolsSettingTab,
} from './settings';
import { registerStatusBarControls, StatusBarControls } from './statusBar';

const BODY_CLASS = 'writing-tools';
const STYLE_ELEMENT_ID = 'writing-tools-style';
const SHIFT_VARIABLE = '--writing-tools-shift';
const WIDTH_VARIABLE = '--writing-tools-width';
const MAX_SHIFT_PERCENT = 50;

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
		this.settings.shift = clamp(value);
		this.applySettings();
		void this.saveSettings();
	}

	setWidth(value: number) {
		this.settings.width = clamp(value);
		this.applySettings();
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
			const shiftPercent = (this.settings.shift / 100) * MAX_SHIFT_PERCENT;
			this.styleEl.textContent =
				`body.${BODY_CLASS} { ${SHIFT_VARIABLE}: ${shiftPercent}%; ` +
				`${WIDTH_VARIABLE}: ${this.settings.width}%; }`;
		}
	}
}

function clamp(value: number): number {
	if (Number.isNaN(value)) {
		return 0;
	}
	return Math.min(100, Math.max(0, value));
}
