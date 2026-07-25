import * as vscode from 'vscode';
import { gitService } from '../services/gitService';
import { aiService } from '../services/aiService';
import { showCommitPicker } from '../ui/quickPick';
import { showAnalysisReport } from '../ui/resultView';
import { AnalysisReport } from '../types';

export function registerAnalyzeCommand(context: vscode.ExtensionContext): vscode.Disposable {
	const command = vscode.commands.registerCommand('commitgo.analyzeChanges', async () => {
		try {
			let analysisReport: AnalysisReport | undefined;

			await vscode.window.withProgress(
				{
					location: vscode.ProgressLocation.Notification,
					title: 'CommitGo',
					cancellable: false
				},
				async (progress) => {
					progress.report({ message: 'Analyzing staged changes...' });

					// 1. Read staged changes
					const stagedDiff = await gitService.getStagedDiff();

					// 2. Perform analysis via AI service (Mock / Gemini)
					analysisReport = await aiService.analyzeChanges(stagedDiff);

					// 3. Display analysis report in UI
					await showAnalysisReport(analysisReport);
				}
			);

			if (!analysisReport) {
				return;
			}

			// 4. Open Commit Message Picker
			const selectedMessage = await showCommitPicker(analysisReport.commitSuggestions);

			if (!selectedMessage) {
				// User cancelled QuickPick
				return;
			}

			// 5. Execute Git commit
			await gitService.commit(selectedMessage);

			// 6. Show success notification
			vscode.window.showInformationMessage('Commit created successfully.');
		} catch (error) {
			const message = error instanceof Error ? error.message : 'An error occurred while analyzing changes.';
			vscode.window.showErrorMessage(message);
		}
	});

	context.subscriptions.push(command);
	return command;
}