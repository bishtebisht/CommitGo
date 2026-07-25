import * as vscode from 'vscode';
import { AnalysisReport } from '../types';

export async function showAnalysisReport(report: AnalysisReport): Promise<void> {
	const formattedLines: string[] = [
		'# CommitGo',
		'',
		'------------------------',
		'',
		'### Intent',
		report.intent,
		'',
		'### Confidence',
		`${report.confidence}%`,
		'',
		'### Evidence',
		...(report.evidence.length > 0
			? report.evidence.map((item) => `• ${item}`)
			: ['• None reported']),
		'',
		'### Risk',
		report.risk,
		'',
		'### Blast Radius',
		...(report.blastRadius.length > 0
			? report.blastRadius.map((item) => `• ${item}`)
			: ['• None reported']),
		'',
		'### Missing Updates',
		...(report.missingUpdates.length > 0
			? report.missingUpdates.map((item) => `⚠ ${item}`)
			: ['• None reported']),
		'',
		'### Suggested Atomic Commits',
		...(report.atomicCommits.length > 0
			? report.atomicCommits.map((item) => `• ${item}`)
			: ['• None suggested']),
		'',
		'### Suggested Commit Messages',
		...(report.commitSuggestions.length > 0
			? report.commitSuggestions.map((item) => `• ${item}`)
			: ['• None suggested']),
		'',
		'### PR Summary',
		report.prSummary
	];

	const document = await vscode.workspace.openTextDocument({
		content: formattedLines.join('\n'),
		language: 'markdown'
	});

	await vscode.window.showTextDocument(document, {
		preview: true,
		viewColumn: vscode.ViewColumn.Beside,
		preserveFocus: true
	});
}