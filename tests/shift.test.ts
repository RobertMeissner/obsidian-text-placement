import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	BODY_CLASS,
	FILE_LINE_WIDTH_VARIABLE,
	LINE_WIDTH_VARIABLE,
	MAX_SHIFT_PERCENT,
	SHIFT_VARIABLE,
	SLIDER_MAX,
	SLIDER_MIN,
	WIDTH_VARIABLE,
	buildStyleRule,
	clampShift,
	clampedShift,
	shiftToPercent,
} from '../src/utils/shift';

describe('shiftToPercent', () => {
	test('maps slider 0 to 0%', () => {
		assert.equal(shiftToPercent(0), 0);
	});

	test('maps slider 100 to the full pane width', () => {
		assert.equal(shiftToPercent(100), MAX_SHIFT_PERCENT);
		assert.equal(MAX_SHIFT_PERCENT, 100);
	});

	test('maps slider 50 to half the pane', () => {
		assert.equal(shiftToPercent(50), 50);
	});

	test('maps slider 1 to 1%', () => {
		assert.equal(shiftToPercent(1), 1);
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

describe('clampedShift', () => {
	test('applies the full shift when there is room left of the block', () => {
		assert.equal(clampedShift(40, 60), 40);
		assert.equal(clampedShift(0, 100), 0);
	});

	test('caps the shift at the remaining pane space so the block never overflows', () => {
		assert.equal(clampedShift(100, 80), 20);
		assert.equal(clampedShift(100, 20), 80);
		assert.equal(clampedShift(100, 100), 0);
	});
});

describe('buildStyleRule', () => {
	test('targets the plugin body class and sets the shift and width variables', () => {
		const rule = buildStyleRule(40, 60);
		assert.ok(rule.includes(`body.${BODY_CLASS}`));
		assert.ok(rule.includes(`${SHIFT_VARIABLE}: 40%`));
		assert.ok(rule.includes(`${WIDTH_VARIABLE}: 60%`));
	});

	test('caps the emitted shift at the remaining space and drives native line-width variables with the width', () => {
		const rule = buildStyleRule(100, 80);
		assert.ok(rule.includes(`${SHIFT_VARIABLE}: 20%`));
		assert.ok(rule.includes(`${WIDTH_VARIABLE}: 80%`));
		assert.ok(rule.includes(`${FILE_LINE_WIDTH_VARIABLE}: 80%`));
		assert.ok(rule.includes(`${LINE_WIDTH_VARIABLE}: 80%`));
	});

	test('produces a zero-shift, full-width rule for the defaults', () => {
		assert.equal(
			buildStyleRule(0, 100),
			`body.${BODY_CLASS} { ${SHIFT_VARIABLE}: 0%; ${WIDTH_VARIABLE}: 100%; ` +
				`${FILE_LINE_WIDTH_VARIABLE}: 100%; ${LINE_WIDTH_VARIABLE}: 100%; }`,
		);
	});
});
