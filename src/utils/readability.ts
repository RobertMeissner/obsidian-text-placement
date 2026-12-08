import { countWords, findSentences } from './sentences';

/** Statistics describing a piece of text, computed fully offline. */
export interface TextStats {
	words: number;
	sentences: number;
	characters: number;
	syllables: number;
	/** Average words per sentence. */
	avgWordsPerSentence: number;
	/** Word count of the longest sentence. */
	longestSentenceWords: number;
	/** Flesch Reading Ease, 0-100+ (higher is easier). */
	readingEase: number;
	/** Flesch-Kincaid grade level (US school grade). */
	gradeLevel: number;
}

/**
 * Estimates the syllable count of an English word: vowel groups, with a
 * silent trailing "e" not counted. Always at least 1 for a non-empty word.
 */
export function countSyllables(word: string): number {
	const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
	if (cleaned.length === 0) {
		return 0;
	}
	if (cleaned.length <= 3) {
		return 1;
	}
	const withoutSilentE = cleaned.replace(/(?:[^laeiouy]e|ed|es)$/, '').replace(/^y/, '');
	const groups = withoutSilentE.match(/[aeiouy]+/g);
	return Math.max(1, groups ? groups.length : 1);
}

/** Flesch Reading Ease: 206.835 - 1.015 * (words/sentences) - 84.6 * (syllables/words). */
export function fleschReadingEase(
	words: number,
	sentences: number,
	syllables: number,
): number {
	if (words === 0 || sentences === 0) {
		return 0;
	}
	return 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);
}

/** Flesch-Kincaid grade level: 0.39 * (words/sentences) + 11.8 * (syllables/words) - 15.59. */
export function fleschKincaidGrade(
	words: number,
	sentences: number,
	syllables: number,
): number {
	if (words === 0 || sentences === 0) {
		return 0;
	}
	return 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
}

/** Computes all text statistics for the given content. */
export function analyzeText(content: string): TextStats {
	const words = countWords(content);
	const sentences = findSentences(content);
	const syllables = content
		.split(/\s+/)
		.reduce((sum, word) => sum + countSyllables(word), 0);
	const sentenceCounts = sentences.map((sentence) => countWords(sentence.text));
	return {
		words,
		sentences: sentences.length,
		characters: content.length,
		syllables,
		avgWordsPerSentence: sentences.length === 0 ? 0 : words / sentences.length,
		longestSentenceWords: sentenceCounts.length === 0 ? 0 : Math.max(...sentenceCounts),
		readingEase: round1(fleschReadingEase(words, sentences.length, syllables)),
		gradeLevel: round1(fleschKincaidGrade(words, sentences.length, syllables)),
	};
}

function round1(value: number): number {
	return Math.round(value * 10) / 10;
}
