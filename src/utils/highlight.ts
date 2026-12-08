export const HIGHLIGHT_COLOR_VARIABLE = '--writing-tools-long-sentence-color';
export const HIGHLIGHT_BACKGROUND_CLASS = 'writing-tools-long-sentence-background';
export const HIGHLIGHT_UNDERLINE_CLASS = 'writing-tools-long-sentence-underline';

export const DEFAULT_HIGHLIGHT_COLOR = '#ffeb3b';
export const HIGHLIGHT_STYLES = ['background', 'underline'] as const;
export type HighlightStyle = (typeof HIGHLIGHT_STYLES)[number];
export const DEFAULT_HIGHLIGHT_STYLE: HighlightStyle = 'background';

export function isHighlightStyle(value: unknown): value is HighlightStyle {
	return typeof value === 'string' && (HIGHLIGHT_STYLES as readonly string[]).includes(value);
}

/** CSS rule that exposes the configured highlight color on the plugin body class. */
export function buildHighlightColorRule(color: string): string {
	return `body.writing-tools { ${HIGHLIGHT_COLOR_VARIABLE}: ${color}; }`;
}
