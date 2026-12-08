import { setIcon } from 'obsidian';
import type TextPlacementPlugin from './main';
import { ALIGNMENTS, type TextAlign } from './utils/align';

/** Handle to re-sync the status bar popover with the saved settings. */
export interface StatusBarControls {
	refresh(): void;
}

interface SliderRow {
	slider: HTMLInputElement;
	badge: HTMLSpanElement;
}

/**
 * Adds a single clickable status bar icon that opens a popover menu with
 * the text shift and text width sliders plus the alignment choices.
 */
export function registerStatusBarControls(
	plugin: TextPlacementPlugin,
): StatusBarControls {
	const item = plugin.addStatusBarItem();
	item.addClass('text-placement-status-bar');
	setIcon(item, 'sliders-horizontal');
	item.setAttr('aria-label', 'Text Placement');
	item.setAttr('title', 'Text Placement');

	let popover: HTMLElement | null = null;
	let shiftRow: SliderRow | null = null;
	let widthRow: SliderRow | null = null;
	const alignButtons = new Map<TextAlign, HTMLElement>();

	const closePopover = (): void => {
		popover?.remove();
		popover = null;
	};

	const buildPopover = (): HTMLElement => {
		const el = item.createDiv({ cls: 'text-placement-popover' });

		shiftRow = createSliderRow(el, 'Text shift');
		widthRow = createSliderRow(el, 'Text width');
		shiftRow.slider.addEventListener('input', () => {
			plugin.setShift(Number.parseInt(shiftRow?.slider.value ?? '0', 10));
		});
		shiftRow.badge.addEventListener('click', () => plugin.setShift(0));
		widthRow.slider.addEventListener('input', () => {
			plugin.setWidth(Number.parseInt(widthRow?.slider.value ?? '0', 10));
		});
		widthRow.badge.addEventListener('click', () => plugin.setWidth(100));

		const alignRow = el.createDiv({ cls: 'text-placement-popover-row' });
		alignRow.createSpan({ cls: 'text-placement-popover-label', text: 'Align' });
		const group = alignRow.createDiv({ cls: 'text-placement-align-group' });
		for (const align of ALIGNMENTS) {
			const button = group.createEl('button', {
				cls: 'text-placement-align-button',
				text: align,
			});
			button.addEventListener('click', () => plugin.setAlign(align));
			alignButtons.set(align, button);
		}
		return el;
	};

	item.addEventListener('click', (event) => {
		event.stopPropagation();
		if (popover) {
			closePopover();
			return;
		}
		popover = buildPopover();
		refresh();
	});

	plugin.registerDomEvent(activeWindow.document, 'click', (event) => {
		if (popover && !popover.contains(event.target as Node) && event.target !== item) {
			closePopover();
		}
	});
	plugin.registerDomEvent(activeWindow.document, 'keydown', (event) => {
		if (event.key === 'Escape') {
			closePopover();
		}
	});

	function refresh(): void {
		if (!popover || !shiftRow || !widthRow) {
			return;
		}
		syncRow(shiftRow, plugin.settings.shift, 'Click to reset the shift to 0');
		syncRow(widthRow, plugin.settings.width, 'Click to reset the width to 100');
		shiftRow.slider.disabled = !plugin.settings.shiftEnabled;
		widthRow.slider.disabled = !plugin.settings.widthEnabled;
		for (const [align, button] of alignButtons) {
			button.toggleClass('is-active', align === plugin.settings.align);
		}
	}

	return { refresh };
}

function createSliderRow(container: HTMLElement, label: string): SliderRow {
	const row = container.createDiv({ cls: 'text-placement-popover-row' });
	row.createSpan({ cls: 'text-placement-popover-label', text: label });
	const slider = row.createEl('input', {
		type: 'range',
		cls: 'text-placement-slider',
	});
	slider.min = '0';
	slider.max = '100';
	slider.setAttr('aria-label', label);
	const badge = row.createSpan({ cls: 'text-placement-badge' });
	return { slider, badge };
}

function syncRow(row: SliderRow, value: number, title: string): void {
	row.slider.value = String(value);
	row.badge.setText(String(value));
	row.badge.setAttr('title', title);
}
