import { App, MarkdownView } from 'obsidian';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { StateEffect, StateField } from '@codemirror/state';
import {
	HIGHLIGHT_BACKGROUND_CLASS,
	HIGHLIGHT_UNDERLINE_CLASS,
	type HighlightStyle,
} from '../utils/highlight';
import { findLongSentences } from '../utils/sentences';

/** Options the highlighting field reads on every editor transaction. */
export interface LongSentenceOptions {
	enabled: boolean;
	maxWords: number;
	style: HighlightStyle;
}

/** Forces all editors to rebuild their long-sentence decorations. */
export const refreshLongSentences = StateEffect.define<void>();

/**
 * CodeMirror 6 state field that decorates sentences longer than the
 * configured word threshold. Ported from obsidian-long-sentence-highlighter.
 */
export function createLongSentenceField(
	getOptions: () => LongSentenceOptions,
): StateField<DecorationSet> {
	return StateField.define<DecorationSet>({
		create(state) {
			return buildDecorations(state.doc.toString(), getOptions());
		},
		update(decorations, tr) {
			decorations = decorations.map(tr.changes);
			if (
				tr.docChanged ||
				tr.effects.some((effect) => effect.is(refreshLongSentences))
			) {
				return buildDecorations(tr.state.doc.toString(), getOptions());
			}
			return decorations;
		},
		provide: (field) => EditorView.decorations.from(field),
	});
}

function buildDecorations(doc: string, options: LongSentenceOptions): DecorationSet {
	if (!options.enabled) {
		return Decoration.none;
	}
	const mark = Decoration.mark({
		class:
			options.style === 'underline'
				? HIGHLIGHT_UNDERLINE_CLASS
				: HIGHLIGHT_BACKGROUND_CLASS,
	});
	return Decoration.set(
		findLongSentences(doc, options.maxWords).map((sentence) =>
			mark.range(sentence.from, sentence.to),
		),
		true,
	);
}

/** Type-safe access to the CodeMirror 6 editor inside a Markdown view. */
export function getEditorView(view: MarkdownView): EditorView | null {
	const editor: unknown = view.editor;
	if (editor !== null && typeof editor === 'object' && 'cm' in editor) {
		const cm = editor.cm;
		if (cm instanceof EditorView) {
			return cm;
		}
	}
	return null;
}

/** Rebuilds the long-sentence decorations in every open Markdown editor. */
export function refreshAllEditors(app: App): void {
	for (const leaf of app.workspace.getLeavesOfType('markdown')) {
		if (leaf.view instanceof MarkdownView) {
			getEditorView(leaf.view)?.dispatch({ effects: refreshLongSentences.of() });
		}
	}
}
