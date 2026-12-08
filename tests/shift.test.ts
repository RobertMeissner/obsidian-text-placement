import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	BODY_CLASS,
	EFFECTIVE_WIDTH_VARIABLE,
	FILE_LINE_WIDTH_VARIABLE,
	LINE_WIDTH_VARIABLE,
	MAX_SHIFT_PERCENT,
	SHIFT_VARIABLE,
	SLIDER_MAX,
	SLIDER_MIN,
	WIDTH_VARIABLE,
	buildStyleRule,
	clampShift,
	effectiveWidth,
	shiftToPercent,
} from '../src/utils/shift';

describe('shiftToPercent', () => {
	test('maps slider 0 to 0%', () => {
		assert.equal(shiftToPercent(0), 0);
	});

	test('maps slider 100 to the maximum shift of 50%', () => {
		assert.equal(shiftToPercent(100), MAX_SHIFT_PERCENT);
	});

	test('maps slider 50 to half of the maximum shift', () => {
		assert.equal(shiftToPercent(50), 25);
	});

	test('maps slider 1 to 0.5%', () => {
		assert.equal(shiftToPercent(1), 0.5);
	});
});

describe('clampShift', () => {
	test('keeps values inside the slider range unchanged', () => {
		assert.equal(clampShift(0), SLIDER_MIN);
		assert.equal(clampShift(42), 42);
		assert.equal(clampShift(100), SLIDER_MAX);
	});

	test('clamps values below the minimum to 0', () => {
		assert.equal(clampShift(-1), 0);
		assert.equal(clampShift(-100), 0);
	});

	test('clamps values above the maximum to 100', () => {
		assert.equal(clampShift(101), 100);
		assert.equal(clampShift(1000), 100);
	});

	test('treats NaN as 0 so a broken slider value cannot corrupt settings', () => {
		assert.equal(clampShift(Number.NaN), 0);
	});
});

describe('effectiveWidth', () => {
	test('is the full width when nothing is shifted', () => {
		assert.equal(effectiveWidth(0, 100), 100);
		assert.equal(effectiveWidth(0, 60), 60);
	});

	test('shrinks by the shift so a shifted block never overflows the pane', () => {
		assert.equal(effectiveWidth(40, 80), 60);
		assert.equal(effectiveWidth(100, 100), 50);
	});

	test('clamps at 0 instead of going negative', () => {
		assert.equal(effectiveWidth(100, 30), 0);
	});
});

describe('buildStyleRule', () => {
	test('targets the plugin body class and sets the shift and width variables', () => {
		const rule = buildStyleRule(40, 80);
		assert.ok(rule.includes(`body.${BODY_CLASS}`));
		assert.ok(rule.includes(`${SHIFT_VARIABLE}: 20%`));
		assert.ok(rule.includes(`${WIDTH_VARIABLE}: 80%`));
	});

	test('emits the effective width and drives Obsidian native line-width variables with it', () => {
		const rule = buildStyleRule(40, 80);
		assert.ok(rule.includes(`${EFFECTIVE_WIDTH_VARIABLE}: 60%`));
		assert.ok(rule.includes(`${FILE_LINE_WIDTH_VARIABLE}: 60%`));
		assert.ok(rule.includes(`${LINE_WIDTH_VARIABLE}: 60%`));
	});

	test('produces a zero-shift, full-width rule for the defaults', () => {
		assert.equal(
			buildStyleRule(0, 100),
			`body.${BODY_CLASS} { ${SHIFT_VARIABLE}: 0%; ${WIDTH_VARIABLE}: 100%; ` +
				`${EFFECTIVE_WIDTH_VARIABLE}: 100%; ` +
				`${FILE_LINE_WIDTH_VARIABLE}: 100%; ${LINE_WIDTH_VARIABLE}: 100%; }`,
		);
	});
});
