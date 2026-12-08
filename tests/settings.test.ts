import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DEFAULT_SETTINGS, mergeSettings } from '../src/settings';
import { DEFAULT_ALIGN } from '../src/utils/align';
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

	test('starts centered so the text block does not jump on first launch', () => {
		assert.equal(DEFAULT_SETTINGS.align, DEFAULT_ALIGN);
		assert.equal(DEFAULT_SETTINGS.align, 'center');
	});

	test('starts with both placement tools enabled', () => {
		assert.equal(DEFAULT_SETTINGS.shiftEnabled, true);
		assert.equal(DEFAULT_SETTINGS.widthEnabled, true);
	});
});

describe('mergeSettings', () => {
	test('returns the defaults when nothing was saved', () => {
		assert.deepEqual(mergeSettings(null), DEFAULT_SETTINGS);
	});

	test('keeps valid saved values and validates invalid ones', () => {
		const merged = mergeSettings({
			shift: 500,
			width: -3,
			align: 'diagonal' as never,
			shiftEnabled: 'yes' as never,
		});
		assert.equal(merged.shift, SLIDER_MAX);
		assert.equal(merged.width, SLIDER_MIN);
		assert.equal(merged.align, DEFAULT_ALIGN);
		assert.equal(merged.shiftEnabled, true);

		const kept = mergeSettings({ align: 'right', widthEnabled: false });
		assert.equal(kept.align, 'right');
		assert.equal(kept.widthEnabled, false);
	});
});
