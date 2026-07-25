import * as vscode from 'vscode';
import { registerAnalyzeCommand } from './commands/analyzeCommand';

export function activate(context: vscode.ExtensionContext): void {
	console.log('CommitGo extension is active.');

	// Task 1: Command Registration
	const analyzeDisposable = registerAnalyzeCommand(context);
	context.subscriptions.push(analyzeDisposable);

	// Status Bar Button for easy quick access
	const statusBarItem = vscode.window.createStatusBarItem(
		vscode.StatusBarAlignment.Left,
		100
	);
	statusBarItem.command = 'commitgo.analyzeChanges';
	statusBarItem.text = '$(rocket) CommitGo: Analyze';
	statusBarItem.tooltip = 'Analyze staged changes before commit';
	statusBarItem.show();

	context.subscriptions.push(statusBarItem);
}

export function deactivate(): void {
	// Extension cleanup when deactivated
}