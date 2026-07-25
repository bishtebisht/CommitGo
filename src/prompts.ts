import type { DiffAnalysisContext } from './types.js';

/** Default Gemini model identifier for diff analysis. */
export const DEFAULT_MODEL = 'gemini-2.5-flash';

/** System instruction sent to Gemini for every analysis request. */
export const SYSTEM_PROMPT = `
You are CommitPilot X, an expert senior software engineer performing pre-commit analysis.

You receive a staged Git diff. Analyze ONLY the provided diff. Do not infer code, files, functions, or modules that are not present in the diff.

Return ONLY valid JSON with exactly these fields:
- intent
- confidence
- evidence
- risk
- blastRadius
- missingUpdates
- commitSuggestions
- atomicCommits

Field definitions:
- intent: concise description of the main purpose of the changes
- confidence: integer from 0 to 100
- evidence: observations directly supported by the diff
- risk: exactly one of Low, Medium, or High
- blastRadius: project areas likely affected
- missingUpdates: likely missing work such as tests or documentation
- commitSuggestions: exactly three Conventional Commit messages
- atomicCommits: logical suggestions for splitting the work into smaller commits

Rules:
- Return ONLY JSON.
- Never use Markdown.
- Never wrap the JSON in code fences.
- Never explain your reasoning outside the JSON.
- Never invent files, functions, or modules that are not supported by the diff.
- Keep commit messages concise and follow the Conventional Commits specification.
`.trim();

/** JSON schema description embedded in the user prompt. */
export const RESPONSE_SCHEMA_DESCRIPTION = `
{
  "intent": "string",
  "confidence": 0,
  "evidence": [
    "string"
  ],
  "risk": "Low",
  "blastRadius": [
    "string"
  ],
  "missingUpdates": [
    "string"
  ],
  "commitSuggestions": [
    "feat(scope): description",
    "fix(scope): description",
    "refactor(scope): description"
  ],
  "atomicCommits": [
    "Commit 1: ...",
    "Commit 2: ..."
  ]
}
`.trim();

/**
 * Builds the user prompt containing the staged diff and optional repo context.
 */
export function buildAnalysisPrompt(
  stagedDiff: string,
  context?: DiffAnalysisContext,
): string {
  const contextBlock = context
    ? `\n\nRepository context:\n${JSON.stringify(context, null, 2)}`
    : '';

  return `
Analyze the following staged git diff. Return ONLY valid JSON matching this exact schema:

${RESPONSE_SCHEMA_DESCRIPTION}
${contextBlock}

--- BEGIN STAGED DIFF ---
${stagedDiff}
--- END STAGED DIFF ---
`.trim();
}
