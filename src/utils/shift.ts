export const BODY_CLASS = 'text-placement';
export const STYLE_ELEMENT_ID = 'text-placement-style';
export const SHIFT_VARIABLE = '--text-placement-shift';
export const WIDTH_VARIABLE = '--text-placement-width';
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

export function buildStyleRule(shift: number, width: number): string {
	return (
		`body.${BODY_CLASS} { ${SHIFT_VARIABLE}: ${shiftToPercent(shift)}%; ` +
		`${WIDTH_VARIABLE}: ${width}%; }`
	);
}
