import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	analyzeText,
	countSyllables,
	fleschKincaidGrade,
	fleschReadingEase,
} from '../src/utils/readability';

describe('countSyllables', () => {
	test('counts vowel groups', () => {
		assert.equal(countSyllables('cat'), 1);
		assert.equal(countSyllables('reading'), 2);
		assert.equal(countSyllables('beautiful'), 3);
	});

	test('ignores a silent trailing e', () => {
		assert.equal(countSyllables('table'), 2);
		assert.equal(countSyllables('make'), 1);
	});

	test('returns 0 for words without letters', () => {
		assert.equal(countSyllables('123'), 0);
		assert.equal(countSyllables('...'), 0);
	});
});

describe('readability formulas', () => {
	test('reading ease decreases with longer sentences and words', () => {
		const easy = fleschReadingEase(10, 2, 10);
		const hard = fleschReadingEase(40, 2, 80);
		assert.ok(easy > hard);
	});

	test('grade level increases with longer sentences and words', () => {
		const easy = fleschKincaidGrade(10, 2, 10);
		const hard = fleschKincaidGrade(40, 2, 80);
		assert.ok(hard > easy);
	});

	test('returns 0 for empty text instead of dividing by zero', () => {
		assert.equal(fleschReadingEase(0, 0, 0), 0);
		assert.equal(fleschKincaidGrade(0, 0, 0), 0);
	});
});

describe('analyzeText', () => {
	test('computes counts and scores for a short text', () => {
		const stats = analyzeText('The cat sat. It was happy.');
		assert.equal(stats.words, 6);
		assert.equal(stats.sentences, 2);
		assert.equal(stats.characters, 'The cat sat. It was happy.'.length);
		assert.equal(stats.avgWordsPerSentence, 3);
		assert.equal(stats.longestSentenceWords, 3);
		assert.ok(stats.readingEase > 80);
		assert.ok(stats.gradeLevel < 2);
	});

	test('handles empty content', () => {
		const stats = analyzeText('');
		assert.equal(stats.words, 0);
		assert.equal(stats.sentences, 0);
		assert.equal(stats.readingEase, 0);
		assert.equal(stats.gradeLevel, 0);
	});

	test('flags one long sentence among short ones', () => {
		const stats = analyzeText(
			'Short. This is a very long sentence that keeps going and going and going for a while.',
		);
		assert.equal(stats.sentences, 2);
		assert.equal(stats.longestSentenceWords, 16);
	});
});
