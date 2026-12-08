import { App, PluginSettingTab, Setting } from 'obsidian';
import type WritingToolsPlugin from './main';

/** The settings this plugin saves. */
export interface WritingToolsSettings {
	/** Horizontal shift of the note text, 0-100 (maps to 0-50% of the pane). */
	shift: number;
	/** Width of the note text as a percentage of the editor pane, 0-100. */
	width: number;
}

/** The value of each setting until the user changes it. */
export const DEFAULT_SETTINGS: WritingToolsSettings = {
	shift: 0,
	width: 100,
};

/** The plugin's tab in the Obsidian settings window. */
export class WritingToolsSettingTab extends PluginSettingTab {
	plugin: WritingToolsPlugin;

	constructor(app: App, plugin: WritingToolsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Builds the tab's content each time the user opens it. */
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
					.setDynamicTooltip()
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
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.setWidth(value);
					}),
			);
	}
}
