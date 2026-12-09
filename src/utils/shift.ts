export const BODY_CLASS = 'text-placement';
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

// The shift slider maps 0-100 to 0-100vw of the window: the block can be placed
// anywhere horizontally, independent of the configured width.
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

// CSS custom properties are set as inline styles on body.text-placement;
// creating a <style> element is not allowed in Obsidian plugins. Shift and
// width are emitted in vw (viewport units, like obsidian-editor-width-slider)
// instead of %, so slider value 100 spans the entire viewpane rather than
// only the padded text container.
export function styleVariables(
	shift: number,
	width: number,
): Record<string, string> {
	return {
		[SHIFT_VARIABLE]: `${shiftToPercent(shift)}vw`,
		[WIDTH_VARIABLE]: `${width}vw`,
		[FILE_LINE_WIDTH_VARIABLE]: `${width}vw`,
		[LINE_WIDTH_VARIABLE]: `${width}vw`,
	};
}
