import * as assert from 'assert';
import * as vscode from 'vscode';
import { parseAnalysisResponse } from '../utils/parser';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('Sample test', () => {
		assert.strictEqual(-1, [1, 2, 3].indexOf(5));
		assert.strictEqual(-1, [1, 2, 3].indexOf(0));
	});

	test('parses a mock analysis response into a normalized report', () => {
		const report = parseAnalysisResponse({
			intent: 'Feature work',
			confidence: 90,
			evidence: ['Added tests'],
			risk: 'Low',
			blastRadius: ['Core'],
			missingUpdates: ['Docs'],
			atomicCommits: ['feat(core)'],
			commitSuggestions: ['feat(core): add tests'],
			prSummary: 'Added tests for the core workflow.'
		});

		assert.strictEqual(report.intent, 'Feature work');
		assert.strictEqual(report.commitSuggestions.length, 1);
		assert.strictEqual(report.risk, 'Low');
	});
});
