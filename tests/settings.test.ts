import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DEFAULT_SETTINGS } from '../src/settings';
import { SLIDER_MAX, SLIDER_MIN, clampShift } from '../src/utils/shift';

describe('DEFAULT_SETTINGS', () => {
	test('starts with no shift so text is not moved on first launch', () => {
		assert.equal(DEFAULT_SETTINGS.shift, 0);
	});

	test('starts within the slider range and survives clamping unchanged', () => {
		const clamped = clampShift(DEFAULT_SETTINGS.shift);
		assert.ok(clamped >= SLIDER_MIN);
		assert.ok(clamped <= SLIDER_MAX);
		assert.equal(clamped, DEFAULT_SETTINGS.shift);
	});
});
