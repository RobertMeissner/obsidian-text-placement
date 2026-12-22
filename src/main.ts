import {MarkdownView, Plugin} from 'obsidian';
import {DEFAULT_SETTINGS, mergeSettings, TextPlacementSettings, TextPlacementSettingTab} from './settings';
import {registerStatusBarControls, StatusBarControls} from './statusBar';
import {ALIGNMENTS, alignmentClass, type TextAlign} from './utils/align';
import {
	BODY_CLASS,
	FILE_LINE_WIDTH_VARIABLE,
	LINE_WIDTH_VARIABLE,
	SHIFT_VARIABLE,
	WIDTH_VARIABLE,
	clampShift,
	styleVariables,
} from './utils/shift';

export default class TextPlacementPlugin extends Plugin {
	settings: TextPlacementSettings = DEFAULT_SETTINGS;
	private windows = new Set<Window>();
	private statusBarControls: StatusBarControls | null = null;

	async onload() {
		this.settings = mergeSettings((await this.loadData()) as Partial<TextPlacementSettings> | null);

		this.registerEvent(this.app.workspace.on('window-open', (_win, win) => this.applyToWindow(win)));
		this.registerEvent(this.app.workspace.on('window-close', (_win, win) => this.removeFromWindow(win)));
		this.registerEvent(this.app.workspace.on('layout-change', () => this.applyToAllWindows()));
		this.applyToAllWindows();

		this.statusBarControls = registerStatusBarControls(this);
		this.addSettingTab(new TextPlacementSettingTab(this.app, this));

		this.applySettings();
	}

	onunload() {
		for (const win of this.windows) {
			this.removeFromWindow(win);
		}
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
			editor.scrollIntoView({from: cursor, to: cursor}, true);
		}
		void this.saveSettings();
	}

	setShiftEnabled(value: boolean) {
		this.settings.shiftEnabled = value;
		this.applySettings();
		void this.saveSettings();
	}

	setWidthEnabled(value: boolean) {
		this.settings.widthEnabled = value;
		this.applySettings();
		void this.saveSettings();
	}

	setAlign(value: TextAlign) {
		this.settings.align = value;
		this.applySettings();
		void this.saveSettings();
	}

	/** Pushes the current settings to the CSS variables and the status bar. */
	applySettings() {
		this.updateStyleVariables();
		this.updateAlignClasses();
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

	/** Applies the style to the main window and every already-open popout. */
	private applyToAllWindows() {
		const rootWin = this.app.workspace.rootSplit?.win;
		if (rootWin) {
			this.applyToWindow(rootWin);
		}
		this.app.workspace.iterateAllLeaves(leaf => {
			const win = leaf.view?.containerEl?.win;
			if (win) {
				this.applyToWindow(win);
			}
		});
	}

	private applyToWindow(win: Window | null | undefined) {
		if (!win || this.windows.has(win)) {
			return;
		}
		win.document.body.classList.add(BODY_CLASS);
		this.windows.add(win);
		this.updateAlignClass(win);
		this.updateStyleVariables();
	}

	private removeFromWindow(win: Window | null | undefined) {
		if (!win) {
			return;
		}
		const body = win.document.body;
		body.classList.remove(BODY_CLASS);
		for (const name of [SHIFT_VARIABLE, WIDTH_VARIABLE, FILE_LINE_WIDTH_VARIABLE, LINE_WIDTH_VARIABLE]) {
			body.style.removeProperty(name);
		}
		this.windows.delete(win);
	}

	private updateStyleVariables() {
		const shift = this.settings.shiftEnabled ? this.settings.shift : DEFAULT_SETTINGS.shift;
		const width = this.settings.widthEnabled ? this.settings.width : DEFAULT_SETTINGS.width;
		const variables = styleVariables(shift, width);
		for (const win of this.windows) {
			const style = win.document.body.style;
			for (const [name, value] of Object.entries(variables)) {
				style.setProperty(name, value);
			}
		}
	}

	private updateAlignClasses() {
		for (const win of this.windows) {
			this.updateAlignClass(win);
		}
	}

	private updateAlignClass(win: Window) {
		const body = win.document.body;
		for (const align of ALIGNMENTS) {
			body.classList.remove(alignmentClass(align));
		}
		body.classList.add(alignmentClass(this.settings.align));
	}
}
