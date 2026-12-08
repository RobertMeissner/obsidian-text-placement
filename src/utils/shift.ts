export const BODY_CLASS = 'text-placement';
export const STYLE_ELEMENT_ID = 'text-placement-style';
export const SHIFT_VARIABLE = '--text-placement-shift';
export const WIDTH_VARIABLE = '--text-placement-width';
// Width actually applied as max-width: width minus shift, so a shifted
// block never overflows the pane horizontally (no scrollbar).
export const EFFECTIVE_WIDTH_VARIABLE = '--text-placement-effective-width';
// Obsidian's native line-width variables, consumed by its own rules for the
// text block in Live Preview (.cm-content) and Reading mode
// (.markdown-preview-sizer). Setting them here (like obsidian-editor-width-slider
// does) makes our width win the cascade instead of only overriding max-width.
export const FILE_LINE_WIDTH_VARIABLE = '--file-line-width';
export const LINE_WIDTH_VARIABLE = '--line-width';
export const SLIDER_MIN = 0;
export const SLIDER_MAX = 100;
export const MAX_SHIFT_PERCENT = 50;

export function clampShift(value: number): number {
	if (Number.isNaN(value)) {
		return SLIDER_MIN;
	}
	return Math.min(SLIDER_MAX, Math.max(SLIDER_MIN, value));
}

export function shiftToPercent(shift: number): number {
	return (shift / SLIDER_MAX) * MAX_SHIFT_PERCENT;
}

/** Width left after shifting, clamped at 0 so the block never overflows the pane. */
export function effectiveWidth(shift: number, width: number): number {
	return Math.max(0, width - shiftToPercent(shift));
}

export function buildStyleRule(shift: number, width: number): string {
	const effective = effectiveWidth(shift, width);
	return (
		`body.${BODY_CLASS} { ${SHIFT_VARIABLE}: ${shiftToPercent(shift)}%; ` +
		`${WIDTH_VARIABLE}: ${width}%; ${EFFECTIVE_WIDTH_VARIABLE}: ${effective}%; ` +
		`${FILE_LINE_WIDTH_VARIABLE}: ${effective}%; ${LINE_WIDTH_VARIABLE}: ${effective}%; }`
	);
}
