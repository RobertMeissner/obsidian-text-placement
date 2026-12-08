import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	ALIGNMENTS,
	alignmentClass,
	DEFAULT_ALIGN,
	isTextAlign,
} from '../src/utils/align';

describe('isTextAlign', () => {
	test('accepts every supported alignment', () => {
		for (const align of ALIGNMENTS) {
			assert.ok(isTextAlign(align));
		}
	});

	test('rejects unknown values', () => {
		assert.ok(!isTextAlign('middle'));
		assert.ok(!isTextAlign(''));
		assert.ok(!isTextAlign(undefined));
		assert.ok(!isTextAlign(42));
	});
});

describe('alignmentClass', () => {
	test('maps each alignment to a distinct body class', () => {
		assert.equal(alignmentClass('left'), 'text-placement-align-left');
		assert.equal(alignmentClass('center'), 'text-placement-align-center');
		assert.equal(alignmentClass('right'), 'text-placement-align-right');
	});
});

describe('DEFAULT_ALIGN', () => {
	test('is center so existing users see no change', () => {
		assert.equal(DEFAULT_ALIGN, 'center');
	});
});
