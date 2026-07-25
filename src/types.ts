/**
 * Shared types for CommitPilot X diff analysis.
 */

/** Risk level assigned to the staged changes. */
export type RiskLevel = 'Low' | 'Medium' | 'High';

/** Runtime configuration for the AI module. */
export interface CommitPilotConfig {
  apiKey: string;
}

/** Optional repository context passed alongside the staged diff. */
export interface DiffAnalysisContext {
  branchName?: string;
  repositoryName?: string;
  recentCommits?: string[];
}

/** Input payload from the VS Code extension. */
export interface DiffAnalysisRequest {
  /** Raw output of `git diff --staged`. */
  stagedDiff: string;
  context?: DiffAnalysisContext;
}

/** Final structured JSON returned to the extension. */
export interface DiffAnalysisResult {
  intent: string;
  confidence: number;
  evidence: string[];
  risk: RiskLevel;
  blastRadius: string[];
  missingUpdates: string[];
  commitSuggestions: string[];
  atomicCommits: string[];
}

/** Error codes surfaced by the AI module. */
export type CommitPilotErrorCode =
  | 'INVALID_DIFF'
  | 'CONFIG_ERROR'
  | 'API_ERROR'
  | 'PARSE_ERROR';

/** Domain-specific error for predictable failure handling. */
export class CommitPilotError extends Error {
  readonly code: CommitPilotErrorCode;
  readonly cause?: unknown;

  constructor(message: string, code: CommitPilotErrorCode, cause?: unknown) {
    super(message);
    this.name = 'CommitPilotError';
    this.code = code;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}
