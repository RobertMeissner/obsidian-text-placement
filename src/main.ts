import { Plugin } from 'obsidian';

const BODY_CLASS = 'writing-helpers';
const STYLE_ELEMENT_ID = 'writing-helpers-style';
const CSS_VARIABLE = '--writing-helpers-shift';
const MAX_SHIFT_PERCENT = 50;

interface WritingHelpersSettings {
	shift: number;
}

const DEFAULT_SETTINGS: WritingHelpersSettings = {
	shift: 0,
};

export default class WritingHelpersPlugin extends Plugin {
	settings: WritingHelpersSettings = DEFAULT_SETTINGS;
	private styleEl: HTMLStyleElement | null = null;
	private sliderEl: HTMLInputElement | null = null;
	private badgeEl: HTMLSpanElement | null = null;

	async onload() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<WritingHelpersSettings>,
		);

		document.body.classList.add(BODY_CLASS);
		this.injectStyleElement();

		const statusBarItemEl = this.addStatusBarItem();
		statusBarItemEl.addClass('writing-helpers-status-bar');

		this.sliderEl = statusBarItemEl.createEl('input', {
			type: 'range',
			cls: 'writing-helpers-slider',
		});
		this.sliderEl.min = '0';
		this.sliderEl.max = '100';
		this.sliderEl.setAttr('aria-label', 'Text shift');

		this.badgeEl = statusBarItemEl.createSpan({
			cls: 'writing-helpers-badge',
		});
		this.badgeEl.setAttr('title', 'Click to reset the shift to 0');

		this.sliderEl.addEventListener('input', () => {
			this.applyShift(Number.parseInt(this.sliderEl?.value ?? '0', 10));
			void this.saveData(this.settings);
		});

		this.badgeEl.addEventListener('click', () => {
			this.applyShift(0);
			void this.saveData(this.settings);
		});

		this.applyShift(this.settings.shift);
	}

	onunload() {
		document.body.classList.remove(BODY_CLASS);
		this.styleEl?.remove();
		this.styleEl = null;
		this.sliderEl = null;
		this.badgeEl = null;
	}

	private injectStyleElement() {
		this.styleEl = document.head.createEl('style', {
			attr: { id: STYLE_ELEMENT_ID },
		});
		this.updateStyleElement(this.settings.shift);
	}

	private updateStyleElement(shift: number) {
		if (this.styleEl) {
			this.styleEl.textContent = `body.${BODY_CLASS} { ${CSS_VARIABLE}: ${this.shiftToPercent(shift)}%; }`;
		}
	}

	private shiftToPercent(shift: number): number {
		return (shift / 100) * MAX_SHIFT_PERCENT;
	}

	private applyShift(shift: number) {
		const clamped = Math.min(100, Math.max(0, shift));
		this.settings.shift = clamped;
		if (this.sliderEl) {
			this.sliderEl.value = String(clamped);
		}
		if (this.badgeEl) {
			this.badgeEl.setText(String(clamped));
		}
		this.updateStyleElement(clamped);
	}
}
