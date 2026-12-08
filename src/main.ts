import { Plugin } from 'obsidian';

const BODY_CLASS = 'writing-tools';
const STYLE_ELEMENT_ID = 'writing-tools-style';
const CSS_VARIABLE = '--writing-tools-shift';
const MAX_SHIFT_PERCENT = 50;

interface WritingToolsSettings {
	shift: number;
}

const DEFAULT_SETTINGS: WritingToolsSettings = {
	shift: 0,
};

export default class WritingToolsPlugin extends Plugin {
	settings: WritingToolsSettings = DEFAULT_SETTINGS;
	private styleEl: HTMLStyleElement | null = null;
	private sliderEl: HTMLInputElement | null = null;
	private badgeEl: HTMLSpanElement | null = null;

	async onload() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<WritingToolsSettings>,
		);

		document.body.classList.add(BODY_CLASS);
		this.injectStyleElement();

		const statusBarItemEl = this.addStatusBarItem();
		statusBarItemEl.addClass('writing-tools-status-bar');

		this.sliderEl = statusBarItemEl.createEl('input', {
			type: 'range',
			cls: 'writing-tools-slider',
		});
		this.sliderEl.min = '0';
		this.sliderEl.max = '100';
		this.sliderEl.setAttr('aria-label', 'Text shift');

		this.badgeEl = statusBarItemEl.createSpan({
			cls: 'writing-tools-badge',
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
