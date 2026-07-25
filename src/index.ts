import { generateContent } from './gemini.js';
import { buildAnalysisPrompt } from './prompts.js';
import { parseAnalysisResponse } from './parser.js';
import type {
  CommitPilotConfig,
  DiffAnalysisRequest,
  DiffAnalysisResult,
} from './types.js';
import { CommitPilotError } from './types.js';

export type {
  CommitPilotConfig,
  CommitPilotErrorCode,
  DiffAnalysisContext,
  DiffAnalysisRequest,
  DiffAnalysisResult,
  RiskLevel,
} from './types.js';

export { CommitPilotError } from './types.js';
export {
  DEFAULT_MODEL,
  RESPONSE_SCHEMA_DESCRIPTION,
  SYSTEM_PROMPT,
  buildAnalysisPrompt,
} from './prompts.js';
export {
  extractJsonFromResponse,
  parseAnalysisResponse,
  type AnalysisResponse,
  ParseError,
} from './parser.js';
export { generateContent } from './gemini.js';

/**
 * Primary entry point for the VS Code extension.
 * Accepts staged diff output and returns structured analysis JSON.
 *
 * @throws {CommitPilotError} When input validation fails.
 * @throws {ParseError} When the Gemini response cannot be parsed or validated.
 * @throws {Error} When the Gemini API request fails.
 */
export async function analyzeStagedDiff(
  request: DiffAnalysisRequest,
  config: CommitPilotConfig,
): Promise<DiffAnalysisResult> {
  if (!request.stagedDiff.trim()) {
    throw new CommitPilotError(
      'Staged diff must not be empty',
      'INVALID_DIFF',
    );
  }

  if (!config.apiKey.trim()) {
    throw new CommitPilotError(
      'Gemini API key is required',
      'CONFIG_ERROR',
    );
  }

  const prompt = buildAnalysisPrompt(request.stagedDiff, request.context);
  const rawResponse = await generateContent(prompt);

  return parseAnalysisResponse(rawResponse);
}
