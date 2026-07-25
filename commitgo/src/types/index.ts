export interface AnalysisReport {
	intent: string;
	confidence: number;
	evidence: string[];
	risk: string;
	blastRadius: string[];
	missingUpdates: string[];
	atomicCommits: string[];
	commitSuggestions: string[];
	prSummary: string;
}

export interface IGitService {
	isGitRepository(): Promise<boolean>;
	getStagedDiff(): Promise<string>;
	commit(message: string): Promise<void>;
}

export interface IAIService {
	analyzeChanges(diff: string): Promise<AnalysisReport>;
}
