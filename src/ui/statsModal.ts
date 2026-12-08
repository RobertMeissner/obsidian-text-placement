import { Modal } from 'obsidian';
import type { TextStats } from '../utils/readability';

/** Modal showing readability and style statistics for a text. */
export class TextStatsModal extends Modal {
	private readonly stats: TextStats;
	private readonly scopeLabel: string;

	constructor(app: ConstructorParameters<typeof Modal>[0], stats: TextStats, scopeLabel: string) {
		super(app);
		this.stats = stats;
		this.scopeLabel = scopeLabel;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl('h2', { text: `Text statistics (${this.scopeLabel})` });
		const list = contentEl.createEl('ul');
		addRow(list, 'Words', String(this.stats.words));
		addRow(list, 'Sentences', String(this.stats.sentences));
		addRow(list, 'Characters', String(this.stats.characters));
		addRow(list, 'Average words per sentence', this.stats.avgWordsPerSentence.toFixed(1));
		addRow(list, 'Longest sentence', `${this.stats.longestSentenceWords} words`);
		addRow(list, 'Flesch reading ease', `${this.stats.readingEase} (${readingEaseLabel(this.stats.readingEase)})`);
		addRow(list, 'Flesch-Kincaid grade level', String(this.stats.gradeLevel));
	}

	onClose(): void {
		this.contentEl.empty();
	}
}

function addRow(list: HTMLElement, label: string, value: string): void {
	const item = list.createEl('li');
	item.createSpan({ text: `${label}: ` });
	item.createSpan({ text: value, cls: 'writing-tools-stats-value' });
}

function readingEaseLabel(score: number): string {
	if (score >= 80) {
		return 'very easy';
	}
	if (score >= 60) {
		return 'easy';
	}
	if (score >= 40) {
		return 'fairly difficult';
	}
	if (score >= 20) {
		return 'difficult';
	}
	return 'very difficult';
}
