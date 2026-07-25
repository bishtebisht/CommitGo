import * as vscode from 'vscode';

export async function showCommitPicker(messages: string[]): Promise<string | undefined> {
	if (!messages || messages.length === 0) {
		const customInput = await vscode.window.showInputBox({
			prompt: 'Enter your commit message',
			placeHolder: 'e.g. feat(auth): implement login feature',
			title: 'CommitGo'
		});
		return customInput?.trim();
	}

	const items: vscode.QuickPickItem[] = messages.map((message, index) => ({
		label: message,
		description: `Option ${index + 1}`
	}));

	const selected = await vscode.window.showQuickPick(items, {
		placeHolder: 'Select a commit message to apply',
		title: 'CommitGo: Select Commit Message',
		ignoreFocusOut: true
	});

	return selected?.label;
}