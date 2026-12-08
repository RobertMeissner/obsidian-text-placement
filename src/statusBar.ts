import type WritingToolsPlugin from './main';

/** Handle to re-sync the status bar controls with the saved settings. */
export interface StatusBarControls {
	refresh(): void;
}

interface SliderControl {
	slider: HTMLInputElement;
	badge: HTMLSpanElement;
}

/**
 * Adds the status bar item with a shift slider and a width slider, each
 * with a value badge. Clicking a badge resets that slider to its default.
 */
export function registerStatusBarControls(
	plugin: WritingToolsPlugin,
): StatusBarControls {
	const item = plugin.addStatusBarItem();
	item.addClass('writing-tools-status-bar');

	const shiftControl = createSliderControl(item, 'Text shift');
	item.createSpan({ cls: 'writing-tools-separator' });
	const widthControl = createSliderControl(item, 'Text width');

	shiftControl.slider.addEventListener('input', () => {
		plugin.setShift(Number.parseInt(shiftControl.slider.value, 10));
	});
	shiftControl.badge.addEventListener('click', () => {
		plugin.setShift(0);
	});
	widthControl.slider.addEventListener('input', () => {
		plugin.setWidth(Number.parseInt(widthControl.slider.value, 10));
	});
	widthControl.badge.addEventListener('click', () => {
		plugin.setWidth(100);
	});

	return {
		refresh() {
			syncControl(shiftControl, plugin.settings.shift, 'Click to reset the shift to 0');
			syncControl(widthControl, plugin.settings.width, 'Click to reset the width to 100');
		},
	};
}

function createSliderControl(
	container: HTMLElement,
	label: string,
): SliderControl {
	const slider = container.createEl('input', {
		type: 'range',
		cls: 'writing-tools-slider',
	});
	slider.min = '0';
	slider.max = '100';
	slider.setAttr('aria-label', label);

	const badge = container.createSpan({ cls: 'writing-tools-badge' });

	return { slider, badge };
}

function syncControl(
	control: SliderControl,
	value: number,
	title: string,
): void {
	control.slider.value = String(value);
	control.badge.setText(String(value));
	control.badge.setAttr('title', title);
}
