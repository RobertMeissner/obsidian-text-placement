export const BODY_CLASS = 'text-placement';
export const STYLE_ELEMENT_ID = 'text-placement-style';
export const SHIFT_VARIABLE = '--text-placement-shift';
export const WIDTH_VARIABLE = '--text-placement-width';
// Obsidian's native line-width variables, consumed by its own rules for the
// text block in Live Preview (.cm-content) and Reading mode
// (.markdown-preview-sizer). Setting them here (like obsidian-editor-width-slider
// does) makes our width win the cascade instead of only overriding max-width.
export const FILE_LINE_WIDTH_VARIABLE = '--file-line-width';
export const LINE_WIDTH_VARIABLE = '--line-width';
export const SLIDER_MIN = 0;
export const SLIDER_MAX = 100;
// The shift slider maps 0-100 to 0-100% of the pane: the block can be placed
// anywhere horizontally. clampedShift still caps it at 100 - width so the
// block never overflows the pane.
export const MAX_SHIFT_PERCENT = 100;

export function clampShift(value: number): number {
	if (Number.isNaN(value)) {
		return SLIDER_MIN;
	}
	return Math.min(SLIDER_MAX, Math.max(SLIDER_MIN, value));
}

export function shiftToPercent(shift: number): number {
	return (shift / SLIDER_MAX) * MAX_SHIFT_PERCENT;
}

/**
 * Shift actually applied: the block keeps its configured width and is only
 * moved within the pane, so the shift is capped at the remaining space
 * (100% - width). At 100% width there is no room to shift and the block
 * stays full width; the block never overflows the pane.
 */
export function clampedShift(shift: number, width: number): number {
	return Math.min(shiftToPercent(shift), Math.max(0, 100 - width));
}

export function buildStyleRule(shift: number, width: number): string {
	const appliedShift = clampedShift(shift, width);
	return (
		`body.${BODY_CLASS} { ${SHIFT_VARIABLE}: ${appliedShift}%; ` +
		`${WIDTH_VARIABLE}: ${width}%; ` +
		`${FILE_LINE_WIDTH_VARIABLE}: ${width}%; ${LINE_WIDTH_VARIABLE}: ${width}%; }`
	);
}
