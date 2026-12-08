export const ALIGNMENTS = ['left', 'center', 'right'] as const;
export type TextAlign = (typeof ALIGNMENTS)[number];
export const DEFAULT_ALIGN: TextAlign = 'center';

export function isTextAlign(value: unknown): value is TextAlign {
	return (
		typeof value === 'string' && (ALIGNMENTS as readonly string[]).includes(value)
	);
}

/** Body class that applies the given horizontal alignment to the text block. */
export function alignmentClass(align: TextAlign): string {
	return `text-placement-align-${align}`;
}
