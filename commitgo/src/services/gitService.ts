import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import simpleGit, { SimpleGit } from 'simple-git';
import { IGitService } from '../types';

export class GitService implements IGitService {
	public async getRepositoryRoot(): Promise<string | undefined> {
		const candidateDirs: string[] = [];

		// 1. Check active text editor file directory
		const activeDocPath = vscode.window.activeTextEditor?.document.uri.fsPath;
		if (activeDocPath) {
			candidateDirs.push(path.dirname(activeDocPath));
		}

		// 2. Check all workspace folders
		const workspaceFolders = vscode.workspace.workspaceFolders || [];
		for (const folder of workspaceFolders) {
			candidateDirs.push(folder.uri.fsPath);
		}

		// Check candidate directories via git rev-parse --show-toplevel
		for (const dir of candidateDirs) {
			try {
				const git = simpleGit(dir);
				const root = await git.revparse(['--show-toplevel']);
				if (root && root.trim()) {
					return root.trim();
				}
			} catch {
				// Continue search
			}
		}

		// 3. Fallback: Search immediate subdirectories of workspace folders (e.g. portfolio/portfolio)
		for (const folder of workspaceFolders) {
			try {
				const entries = await fs.promises.readdir(folder.uri.fsPath, { withFileTypes: true });
				for (const entry of entries) {
					if (entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
						const subDir = path.join(folder.uri.fsPath, entry.name);
						try {
							const git = simpleGit(subDir);
							const root = await git.revparse(['--show-toplevel']);
							if (root && root.trim()) {
								return root.trim();
							}
						} catch {
							// Continue search
						}
					}
				}
			} catch {
				// Ignore directory read errors
			}
		}

		return undefined;
	}

	private async getGitClient(): Promise<SimpleGit> {
		const rootPath = await this.getRepositoryRoot();
		if (!rootPath) {
			throw new Error('This folder is not a Git repository.');
		}

		return simpleGit(rootPath);
	}

	public async isGitRepository(): Promise<boolean> {
		try {
			const rootPath = await this.getRepositoryRoot();
			return !!rootPath;
		} catch {
			return false;
		}
	}

	public async getStagedDiff(): Promise<string> {
		const isRepo = await this.isGitRepository();
		if (!isRepo) {
			throw new Error('This folder is not a Git repository.');
		}

		const git = await this.getGitClient();
		const diff = await git.raw(['diff', '--staged']);

		if (!diff || !diff.trim()) {
			throw new Error('No staged changes found.');
		}

		return diff;
	}

	public async commit(message: string): Promise<void> {
		if (!message || !message.trim()) {
			throw new Error('Commit message cannot be empty.');
		}

		const git = await this.getGitClient();
		await git.commit(message);
	}
}

export const gitService = new GitService();