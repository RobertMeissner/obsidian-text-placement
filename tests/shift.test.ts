import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	FILE_LINE_WIDTH_VARIABLE,
	LINE_WIDTH_VARIABLE,
	MAX_SHIFT_PERCENT,
	SHIFT_VARIABLE,
	SLIDER_MAX,
	SLIDER_MIN,
	WIDTH_VARIABLE,
	clampShift,
	shiftToPercent,
	styleVariables,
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

describe('styleVariables', () => {
	test('sets the shift and width variables in viewport units', () => {
		const vars = styleVariables(40, 60);
		assert.equal(vars[SHIFT_VARIABLE], '40vw');
		assert.equal(vars[WIDTH_VARIABLE], '60vw');
	});

	test('emits the raw shift and drives native line-width variables with the width', () => {
		const vars = styleVariables(100, 80);
		assert.equal(vars[SHIFT_VARIABLE], '100vw');
		assert.equal(vars[WIDTH_VARIABLE], '80vw');
		assert.equal(vars[FILE_LINE_WIDTH_VARIABLE], '80vw');
		assert.equal(vars[LINE_WIDTH_VARIABLE], '80vw');
	});

	test('produces zero shift and full viewpane width for the defaults', () => {
		assert.deepEqual(styleVariables(0, 100), {
			[SHIFT_VARIABLE]: '0vw',
			[WIDTH_VARIABLE]: '100vw',
			[FILE_LINE_WIDTH_VARIABLE]: '100vw',
			[LINE_WIDTH_VARIABLE]: '100vw',
		});
	});
});
