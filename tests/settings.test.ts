import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DEFAULT_SETTINGS, mergeSettings } from '../src/settings';
import { DEFAULT_HIGHLIGHT_COLOR } from '../src/utils/highlight';
import { DEFAULT_MAX_WORDS } from '../src/utils/sentences';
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

	test('enables long sentence highlighting with the default threshold and color', () => {
		assert.equal(DEFAULT_SETTINGS.longSentencesEnabled, true);
		assert.equal(DEFAULT_SETTINGS.longSentenceMaxWords, DEFAULT_MAX_WORDS);
		assert.equal(DEFAULT_SETTINGS.longSentenceStyle, 'background');
		assert.equal(DEFAULT_SETTINGS.longSentenceColor, DEFAULT_HIGHLIGHT_COLOR);
	});
});

describe('mergeSettings', () => {
	test('returns the defaults when nothing was saved', () => {
		assert.deepEqual(mergeSettings(null), DEFAULT_SETTINGS);
	});

	test('keeps saved values and validates them', () => {
		const merged = mergeSettings({
			shift: 500,
			longSentenceMaxWords: 0,
			longSentenceStyle: 'neon' as never,
			longSentenceColor: '',
		});
		assert.equal(merged.shift, SLIDER_MAX);
		assert.equal(merged.longSentenceMaxWords, 1);
		assert.equal(merged.longSentenceStyle, DEFAULT_SETTINGS.longSentenceStyle);
		assert.equal(merged.longSentenceColor, DEFAULT_HIGHLIGHT_COLOR);
	});
});
