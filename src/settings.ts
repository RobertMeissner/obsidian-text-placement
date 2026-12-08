import {
	App,
	PluginSettingTab,
	Setting,
	type SettingDefinitionItem,
} from 'obsidian';
import type WritingToolsPlugin from './main';
import {
	DEFAULT_ALIGN,
	isTextAlign,
	type TextAlign,
} from './utils/align';
import { clampShift } from './utils/shift';

/** The settings this plugin saves. */
export interface WritingToolsSettings {
	/** Horizontal shift of the note text, 0-100 (maps to the same percentage of the pane). */
	shift: number;
	/** Width of the note text as a percentage of the editor pane, 0-100. */
	width: number;
	/** Horizontal alignment of the text block within the editor pane. */
	align: TextAlign;
	/** Whether the text shift is applied. */
	shiftEnabled: boolean;
	/** Whether the custom text width is applied. */
	widthEnabled: boolean;
}

/** The value of each setting until the user changes it. */
export const DEFAULT_SETTINGS: WritingToolsSettings = {
	shift: 0,
	width: 100,
	align: DEFAULT_ALIGN,
	shiftEnabled: true,
	widthEnabled: true,
};

/** Merges saved data over the defaults, validating every value. */
export function mergeSettings(
	saved: Partial<WritingToolsSettings> | null,
): WritingToolsSettings {
	return {
		shift: clampShift(saved?.shift ?? DEFAULT_SETTINGS.shift),
		width: clampShift(saved?.width ?? DEFAULT_SETTINGS.width),
		align: isTextAlign(saved?.align) ? saved.align : DEFAULT_SETTINGS.align,
		shiftEnabled:
			typeof saved?.shiftEnabled === 'boolean'
				? saved.shiftEnabled
				: DEFAULT_SETTINGS.shiftEnabled,
		widthEnabled:
			typeof saved?.widthEnabled === 'boolean'
				? saved.widthEnabled
				: DEFAULT_SETTINGS.widthEnabled,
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
				name: 'Enable text shift',
				desc: 'Apply the text shift to the note text. When off, the shift resets to 0.',
				control: {
					type: 'toggle',
					key: 'shiftEnabled',
					defaultValue: DEFAULT_SETTINGS.shiftEnabled,
				},
			},
			{
				name: 'Text shift',
				desc: 'Shift the note text to the right. 0-100 maps to the same percentage of the editor pane.',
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
				name: 'Enable text width',
				desc: 'Apply the custom text width. When off, the width resets to 100%.',
				control: {
					type: 'toggle',
					key: 'widthEnabled',
					defaultValue: DEFAULT_SETTINGS.widthEnabled,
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
				name: 'Text alignment',
				desc: 'Horizontal alignment of the text block within the editor pane.',
				control: {
					type: 'dropdown',
					key: 'align',
					options: { left: 'Left', center: 'Center', right: 'Right' },
					defaultValue: DEFAULT_SETTINGS.align,
				},
			},
		];
	}

	/**
	 * Classic rendering. Each tool is a group of its enable toggle followed
	 * by its slider; the slider is hidden while the tool is disabled.
	 * `getSettingDefinitions()` above still powers settings search on
	 * Obsidian 1.13+.
	 */
	display(): void {
		const { containerEl } = this;
		const { settings } = this.plugin;

		containerEl.empty();

		let shiftSlider: Setting;
		new Setting(containerEl)
			.setName('Enable text shift')
			.setDesc('Apply the text shift to the note text. When off, the shift resets to 0.')
			.addToggle((toggle) =>
				toggle
					.setValue(settings.shiftEnabled)
					.onChange(async (value) => {
						this.plugin.setShiftEnabled(value);
						setSettingVisible(shiftSlider, value);
					}),
			);
		shiftSlider = new Setting(containerEl)
			.setName('Text shift')
			.setDesc(
				'Shift the note text to the right. 0-100 maps to the same percentage of the editor pane.',
			)
			.addSlider((slider) =>
				slider
					.setLimits(0, 100, 1)
					.setValue(settings.shift)
					.onChange(async (value) => {
						this.plugin.setShift(value);
					}),
			);
		setSettingVisible(shiftSlider, settings.shiftEnabled);

		let widthSlider: Setting;
		new Setting(containerEl)
			.setName('Enable text width')
			.setDesc('Apply the custom text width. When off, the width resets to 100%.')
			.addToggle((toggle) =>
				toggle
					.setValue(settings.widthEnabled)
					.onChange(async (value) => {
						this.plugin.setWidthEnabled(value);
						setSettingVisible(widthSlider, value);
					}),
			);
		widthSlider = new Setting(containerEl)
			.setName('Text width')
			.setDesc(
				'Width of the note text as a percentage of the editor pane, where 100 is the full pane width.',
			)
			.addSlider((slider) =>
				slider
					.setLimits(0, 100, 1)
					.setValue(settings.width)
					.onChange(async (value) => {
						this.plugin.setWidth(value);
					}),
			);
		setSettingVisible(widthSlider, settings.widthEnabled);

		new Setting(containerEl)
			.setName('Text alignment')
			.setDesc('Horizontal alignment of the text block within the editor pane.')
			.addDropdown((dropdown) =>
				dropdown
					.addOptions({ left: 'Left', center: 'Center', right: 'Right' })
					.setValue(settings.align)
					.onChange(async (value) => {
						this.plugin.setAlign(value as TextAlign);
					}),
			);
	}
}

function setSettingVisible(setting: Setting, visible: boolean): void {
	setting.settingEl.style.display = visible ? '' : 'none';
}
