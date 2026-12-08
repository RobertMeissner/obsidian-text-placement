import { MarkdownView, Plugin } from 'obsidian';
import {
	DEFAULT_SETTINGS,
	mergeSettings,
	WritingToolsSettings,
	WritingToolsSettingTab,
} from './settings';
import { registerStatusBarControls, StatusBarControls } from './statusBar';
import {
	createLongSentenceField,
	refreshAllEditors,
} from './features/longSentences';
import { TextStatsModal } from './ui/statsModal';
import { buildHighlightColorRule, type HighlightStyle } from './utils/highlight';
import { analyzeText } from './utils/readability';
import { clampMaxWords } from './utils/sentences';
import {
	BODY_CLASS,
	STYLE_ELEMENT_ID,
	buildStyleRule,
	clampShift,
} from './utils/shift';

export default class WritingToolsPlugin extends Plugin {
	settings: WritingToolsSettings = DEFAULT_SETTINGS;
	private styleEls = new Map<Window, HTMLStyleElement>();
	private statusBarControls: StatusBarControls | null = null;

	async onload() {
		this.settings = mergeSettings(
			(await this.loadData()) as Partial<WritingToolsSettings> | null,
		);

		this.registerEditorExtension(
			createLongSentenceField(() => ({
				enabled: this.settings.longSentencesEnabled,
				maxWords: this.settings.longSentenceMaxWords,
				style: this.settings.longSentenceStyle,
			})),
		);

		this.addCommand({
			id: 'toggle-long-sentence-highlighting',
			name: 'Toggle long sentence highlighting',
			callback: () => {
				this.setLongSentencesEnabled(!this.settings.longSentencesEnabled);
			},
		});

		this.addCommand({
			id: 'show-text-statistics',
			name: 'Show text statistics for the current note',
			callback: () => this.showTextStatistics(),
		});

		this.registerEvent(
			this.app.workspace.on('window-open', (_win, win) =>
				this.applyToWindow(win),
			),
		);
		this.registerEvent(
			this.app.workspace.on('window-close', (_win, win) =>
				this.removeFromWindow(win),
			),
		);
		this.registerEvent(
			this.app.workspace.on('layout-change', () => this.applyToAllWindows()),
		);
		this.applyToAllWindows();

		this.statusBarControls = registerStatusBarControls(this);
		this.addSettingTab(new WritingToolsSettingTab(this.app, this));

		this.applySettings();
	}

	onunload() {
		for (const win of this.styleEls.keys()) {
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
			editor.scrollIntoView({ from: cursor, to: cursor }, true);
		}
		void this.saveSettings();
	}

	setLongSentencesEnabled(value: boolean) {
		this.settings.longSentencesEnabled = value;
		this.applySettings();
		void this.saveSettings();
	}

	setLongSentenceMaxWords(value: number) {
		this.settings.longSentenceMaxWords = clampMaxWords(value);
		this.applySettings();
		void this.saveSettings();
	}

	setLongSentenceStyle(value: HighlightStyle) {
		this.settings.longSentenceStyle = value;
		this.applySettings();
		void this.saveSettings();
	}

	setLongSentenceColor(value: string) {
		this.settings.longSentenceColor = value;
		this.applySettings();
		void this.saveSettings();
	}

	/** Opens a modal with readability and style statistics for the selection, or the whole note. */
	private showTextStatistics() {
		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!view) {
			return;
		}
		const editor = view.editor;
		const selection = editor.getSelection();
		const text = selection.length > 0 ? selection : editor.getValue();
		const scope = selection.length > 0 ? 'selection' : 'note';
		new TextStatsModal(this.app, analyzeText(text), scope).open();
	}

	/** Pushes the current settings to the CSS variables, the status bar, and the editors. */
	applySettings() {
		this.updateStyleElements();
		this.statusBarControls?.refresh();
		refreshAllEditors(this.app);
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
		this.applyToWindow(this.app.workspace.rootSplit.win);
		this.app.workspace.iterateAllLeaves((leaf) =>
			this.applyToWindow(leaf.view.containerEl.win),
		);
	}

	private applyToWindow(win: Window) {
		if (this.styleEls.has(win)) {
			return;
		}
		win.document.body.classList.add(BODY_CLASS);
		const styleEl = win.document.head.createEl('style', {
			attr: { id: STYLE_ELEMENT_ID },
		});
		this.styleEls.set(win, styleEl);
		this.updateStyleElements();
	}

	private removeFromWindow(win: Window) {
		win.document.body.classList.remove(BODY_CLASS);
		this.styleEls.get(win)?.remove();
		this.styleEls.delete(win);
	}

	private updateStyleElements() {
		const rule =
			buildStyleRule(this.settings.shift, this.settings.width) +
			buildHighlightColorRule(this.settings.longSentenceColor);
		for (const styleEl of this.styleEls.values()) {
			styleEl.textContent = rule;
		}
	}
}
