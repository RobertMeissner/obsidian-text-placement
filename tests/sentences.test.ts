import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	clampMaxWords,
	countWords,
	findLongSentences,
	findSentences,
	DEFAULT_MAX_WORDS,
	MAX_WORDS_MAX,
	MAX_WORDS_MIN,
} from '../src/utils/sentences';

describe('countWords', () => {
	test('counts whitespace-separated words', () => {
		assert.equal(countWords('one two three'), 3);
	});

	test('treats extra whitespace and newlines as one separator', () => {
		assert.equal(countWords('  one\t two\n\nthree  '), 3);
	});

	test('counts an empty string as zero words', () => {
		assert.equal(countWords('   '), 0);
	});
});

describe('clampMaxWords', () => {
	test('keeps values inside the range unchanged', () => {
		assert.equal(clampMaxWords(20), 20);
		assert.equal(clampMaxWords(MAX_WORDS_MIN), MAX_WORDS_MIN);
		assert.equal(clampMaxWords(MAX_WORDS_MAX), MAX_WORDS_MAX);
	});

	test('clamps out-of-range and NaN values', () => {
		assert.equal(clampMaxWords(0), MAX_WORDS_MIN);
		assert.equal(clampMaxWords(1000), MAX_WORDS_MAX);
		assert.equal(clampMaxWords(Number.NaN), DEFAULT_MAX_WORDS);
	});
});

describe('findSentences', () => {
	test('splits on sentence delimiters followed by whitespace', () => {
		const sentences = findSentences('This is one. This is two! Is this three?');
		assert.deepEqual(
			sentences.map((s) => s.text),
			['This is one.', 'This is two!', 'Is this three?'],
		);
	});

	test('reports character ranges that match the original content', () => {
		const content = 'Short one. A much longer sentence follows here.';
		const sentences = findSentences(content);
		assert.equal(sentences.length, 2);
		for (const sentence of sentences) {
			assert.equal(content.slice(sentence.from, sentence.to), sentence.text);
		}
	});

	test('treats a missing whitespace after a delimiter as no boundary', () => {
		const content =
			'This is a short sentence.This too.But there is no whitespace between them!';
		const sentences = findSentences(content);
		assert.equal(sentences.length, 1);
	});

	test('splits on line breaks', () => {
		const sentences = findSentences('- first item\n- second item');
		assert.deepEqual(
			sentences.map((s) => s.text),
			['- first item', '- second item'],
		);
	});

	test('returns nothing for empty content', () => {
		assert.deepEqual(findSentences(''), []);
		assert.deepEqual(findSentences('   \n  '), []);
	});
});

describe('findLongSentences', () => {
	test('identifies a long sentence', () => {
		const content =
			'This is a very long sentence that is far beyond the limit of the 10 words that commonly people want to read.';
		assert.equal(findLongSentences(content, 10).length, 1);
	});

	test('ignores short sentences', () => {
		const content = 'This is a short sentence. This too. This is a short sentence.';
		assert.equal(findLongSentences(content, 10).length, 0);
	});

	test('identifies the long sentence in a mix of short and long sentences', () => {
		const content =
			'This is a short sentence. This too. ' +
			'This is a very long sentence that is far beyond the limit of the 10 words that commonly people want to read.  ' +
			'This is a really short sentence?  This is a short sentence! ' +
			'Just some text at the end without punctuation';
		assert.equal(findLongSentences(content, 10).length, 1);
	});

	test('does not highlight empty or punctuation-free short content', () => {
		assert.equal(findLongSentences('', 10).length, 0);
		assert.equal(findLongSentences('short no punctuation', 10).length, 0);
	});

	test('highlights every long sentence, including duplicates', () => {
		const long = 'This sentence is definitely much too long to pass the limit.';
		const content = `${long} ${long}`;
		const found = findLongSentences(content, 5);
		assert.equal(found.length, 2);
		assert.ok(found[1]!.from > found[0]!.from);
	});
});
