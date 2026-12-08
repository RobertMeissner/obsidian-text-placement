import {
	App,
	PluginSettingTab,
	Setting,
	type SettingDefinitionItem,
} from 'obsidian';
import type WritingToolsPlugin from './main';
import {
	DEFAULT_HIGHLIGHT_COLOR,
	DEFAULT_HIGHLIGHT_STYLE,
	isHighlightStyle,
	type HighlightStyle,
} from './utils/highlight';
import { clampMaxWords, DEFAULT_MAX_WORDS } from './utils/sentences';
import { clampShift } from './utils/shift';

/** The settings this plugin saves. */
export interface WritingToolsSettings {
	/** Horizontal shift of the note text, 0-100 (maps to 0-50% of the pane). */
	shift: number;
	/** Width of the note text as a percentage of the editor pane, 0-100. */
	width: number;
	/** Whether long sentences are highlighted in the editor. */
	longSentencesEnabled: boolean;
	/** Sentences with more than this many words are highlighted. */
	longSentenceMaxWords: number;
	/** How long sentences are highlighted. */
	longSentenceStyle: HighlightStyle;
	/** Color used to highlight long sentences. */
	longSentenceColor: string;
}

/** The value of each setting until the user changes it. */
export const DEFAULT_SETTINGS: WritingToolsSettings = {
	shift: 0,
	width: 100,
	longSentencesEnabled: true,
	longSentenceMaxWords: DEFAULT_MAX_WORDS,
	longSentenceStyle: DEFAULT_HIGHLIGHT_STYLE,
	longSentenceColor: DEFAULT_HIGHLIGHT_COLOR,
};

/** Merges saved data over the defaults, validating every value. */
export function mergeSettings(
	saved: Partial<WritingToolsSettings> | null,
): WritingToolsSettings {
	return {
		shift: clampShift(saved?.shift ?? DEFAULT_SETTINGS.shift),
		width: clampShift(saved?.width ?? DEFAULT_SETTINGS.width),
		longSentencesEnabled:
			saved?.longSentencesEnabled ?? DEFAULT_SETTINGS.longSentencesEnabled,
		longSentenceMaxWords: clampMaxWords(
			saved?.longSentenceMaxWords ?? DEFAULT_SETTINGS.longSentenceMaxWords,
		),
		longSentenceStyle: isHighlightStyle(saved?.longSentenceStyle)
			? saved.longSentenceStyle
			: DEFAULT_SETTINGS.longSentenceStyle,
		longSentenceColor:
			typeof saved?.longSentenceColor === 'string' && saved.longSentenceColor.length > 0
				? saved.longSentenceColor
				: DEFAULT_SETTINGS.longSentenceColor,
	};
}

/** The plugin's tab in the Obsidian settings window. */
export class WritingToolsSettingTab extends PluginSettingTab {
	plugin: WritingToolsPlugin;

	constructor(app: App, plugin: WritingToolsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/**
	 * Declarative definitions used by Obsidian 1.13+ (also powers settings
	 * search). Older versions fall back to {@link display}.
	 */
	override getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Text shift',
				desc: 'Shift the note text to the right. 0-100 maps to a 0-50% shift of the editor pane.',
				control: {
					type: 'slider',
					key: 'shift',
					min: 0,
					max: 100,
					step: 1,
					defaultValue: DEFAULT_SETTINGS.shift,
					displayFormat: (value) => String(value),
				},
			},
			{
				name: 'Text width',
				desc: 'Width of the note text as a percentage of the editor pane, where 100 is the full pane width.',
				control: {
					type: 'slider',
					key: 'width',
					min: 0,
					max: 100,
					step: 1,
					defaultValue: DEFAULT_SETTINGS.width,
					displayFormat: (value) => `${value}%`,
				},
			},
			{
				name: 'Highlight long sentences',
				desc: 'Highlight sentences with more than the configured number of words in the editor.',
				control: {
					type: 'toggle',
					key: 'longSentencesEnabled',
					defaultValue: DEFAULT_SETTINGS.longSentencesEnabled,
				},
			},
			{
				name: 'Sentence word threshold',
				desc: 'Highlight sentences with more than this many words.',
				control: {
					type: 'slider',
					key: 'longSentenceMaxWords',
					min: 5,
					max: 60,
					step: 1,
					defaultValue: DEFAULT_SETTINGS.longSentenceMaxWords,
					displayFormat: (value) => `${value} words`,
				},
			},
			{
				name: 'Highlight style',
				desc: 'Choose how long sentences are highlighted.',
				control: {
					type: 'dropdown',
					key: 'longSentenceStyle',
					options: { background: 'Background', underline: 'Underline' },
					defaultValue: DEFAULT_SETTINGS.longSentenceStyle,
				},
			},
			{
				name: 'Highlight color',
				desc: 'Color used to highlight long sentences.',
				control: {
					type: 'color',
					key: 'longSentenceColor',
					defaultValue: DEFAULT_SETTINGS.longSentenceColor,
				},
			},
		];
	}

	/** Classic rendering for Obsidian versions below 1.13. */
	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Text shift')
			.setDesc(
				'Shift the note text to the right. 0-100 maps to a 0-50% shift of the editor pane.',
			)
			.addSlider((slider) =>
				slider
					.setLimits(0, 100, 1)
					.setValue(this.plugin.settings.shift)
					.onChange(async (value) => {
						this.plugin.setShift(value);
					}),
			);

		new Setting(containerEl)
			.setName('Text width')
			.setDesc(
				'Width of the note text as a percentage of the editor pane, where 100 is the full pane width.',
			)
			.addSlider((slider) =>
				slider
					.setLimits(0, 100, 1)
					.setValue(this.plugin.settings.width)
					.onChange(async (value) => {
						this.plugin.setWidth(value);
					}),
			);

		new Setting(containerEl).setName('Long sentences').setHeading();

		new Setting(containerEl)
			.setName('Highlight long sentences')
			.setDesc(
				'Highlight sentences with more than the configured number of words in the editor.',
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.longSentencesEnabled)
					.onChange(async (value) => {
						this.plugin.setLongSentencesEnabled(value);
					}),
			);

		new Setting(containerEl)
			.setName('Sentence word threshold')
			.setDesc('Highlight sentences with more than this many words.')
			.addSlider((slider) =>
				slider
					.setLimits(5, 60, 1)
					.setValue(this.plugin.settings.longSentenceMaxWords)
					.onChange(async (value) => {
						this.plugin.setLongSentenceMaxWords(value);
					}),
			);

		new Setting(containerEl)
			.setName('Highlight style')
			.setDesc('Choose how long sentences are highlighted.')
			.addDropdown((dropdown) =>
				dropdown
					.addOptions({ background: 'Background', underline: 'Underline' })
					.setValue(this.plugin.settings.longSentenceStyle)
					.onChange(async (value) => {
						this.plugin.setLongSentenceStyle(value as HighlightStyle);
					}),
			);

		new Setting(containerEl)
			.setName('Highlight color')
			.setDesc('Color used to highlight long sentences.')
			.addColorPicker((picker) =>
				picker
					.setValue(this.plugin.settings.longSentenceColor)
					.onChange(async (value) => {
						this.plugin.setLongSentenceColor(value);
					}),
			);
	}
}
