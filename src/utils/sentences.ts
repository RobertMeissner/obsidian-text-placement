/** A sentence found in a document, as a character range plus its text. */
export interface SentenceRange {
	from: number;
	to: number;
	text: string;
}

export const MAX_WORDS_MIN = 1;
export const MAX_WORDS_MAX = 200;
export const DEFAULT_MAX_WORDS = 20;

/** Clamps a configured sentence-length threshold into the valid range. */
export function clampMaxWords(value: number): number {
	if (Number.isNaN(value)) {
		return DEFAULT_MAX_WORDS;
	}
	return Math.min(MAX_WORDS_MAX, Math.max(MAX_WORDS_MIN, Math.round(value)));
}

/** Counts words the way the editor does: whitespace-separated tokens. */
export function countWords(text: string): number {
	return text
		.trim()
		.split(/\s+/)
		.filter((word) => word.length > 0).length;
}

/**
 * Splits content into sentences. A sentence ends at a run of `.`, `!` or
 * `?` followed by whitespace or the end of the text, or at a line break.
 * Delimiters not followed by whitespace do not split, matching the behavior
 * of the original long-sentence-highlighter ("A.B" stays one sentence).
 */
export function findSentences(content: string): SentenceRange[] {
	const sentences: SentenceRange[] = [];
	if (!content.trim()) {
		return sentences;
	}
	const boundary = /([.!?]+)(\s+|$)|(\n+)/g;
	let start = 0;
	let match: RegExpExecArray | null;
	while ((match = boundary.exec(content)) !== null) {
		const end = match.index + match[0].length;
		pushSentence(sentences, content, start, end);
		start = end;
		if (match[0].length === 0) {
			boundary.lastIndex += 1;
		}
	}
	pushSentence(sentences, content, start, content.length);
	return sentences;
}

function pushSentence(
	sentences: SentenceRange[],
	content: string,
	from: number,
	to: number,
): void {
	const text = content.slice(from, to).trim();
	if (text.length === 0) {
		return;
	}
	const leading = content.slice(from, to).length - content.slice(from, to).trimStart().length;
	sentences.push({ from: from + leading, to: from + leading + text.length, text });
}

/** Returns the ranges of all sentences with more than `maxWords` words. */
export function findLongSentences(
	content: string,
	maxWords: number,
): SentenceRange[] {
	const threshold = clampMaxWords(maxWords);
	return findSentences(content).filter(
		(sentence) => countWords(sentence.text) > threshold,
	);
}
