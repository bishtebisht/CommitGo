export type RiskLevel = 'Low' | 'Medium' | 'High';

/** Validated structured output from Gemini diff analysis. */
export interface AnalysisResponse {
  intent: string;
  confidence: number;
  evidence: string[];
  risk: RiskLevel;
  blastRadius: string[];
  missingUpdates: string[];
  commitSuggestions: string[];
  atomicCommits: string[];
}

const RISK_LEVELS: readonly RiskLevel[] = ['Low', 'Medium', 'High'];

const REQUIRED_STRING_ARRAY_FIELDS = [
  'evidence',
  'blastRadius',
  'missingUpdates',
  'commitSuggestions',
  'atomicCommits',
] as const;

/** Thrown when Gemini output cannot be extracted or validated. */
export class ParseError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'ParseError';
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stripMarkdownFences(raw: string): string {
  let text = raw.trim();

  const fencedBlock = text.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```\s*$/i);
  if (fencedBlock?.[1] !== undefined) {
    return fencedBlock[1].trim();
  }

  text = text.replace(/^```(?:json)?\s*\n?/i, '');
  text = text.replace(/\n?```\s*$/i, '');

  return text.trim();
}

function extractBalancedJsonObject(text: string): string {
  const start = text.indexOf('{');
  if (start === -1) {
    throw new ParseError('No JSON object found in Gemini response.');
  }

  let depth = 0;
  let inString = false;
  let isEscaped = false;

  for (let index = start; index < text.length; index += 1) {
    const character = text[index];

    if (inString) {
      if (isEscaped) {
        isEscaped = false;
        continue;
      }

      if (character === '\\') {
        isEscaped = true;
        continue;
      }

      if (character === '"') {
        inString = false;
      }

      continue;
    }

    if (character === '"') {
      inString = true;
      continue;
    }

    if (character === '{') {
      depth += 1;
      continue;
    }

    if (character === '}') {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  throw new ParseError('JSON object in Gemini response is incomplete or malformed.');
}

/**
 * Extracts a JSON object from a model response that may include markdown fences.
 *
 * @throws {ParseError} When no JSON object can be found.
 */
export function extractJsonFromResponse(raw: string): string {
  if (!raw.trim()) {
    throw new ParseError('Gemini response is empty.');
  }

  const withoutFences = stripMarkdownFences(raw);
  const jsonObject = extractBalancedJsonObject(withoutFences);

  return jsonObject.trim();
}

function requireField(
  record: Record<string, unknown>,
  field: string,
): unknown {
  if (!(field in record)) {
    throw new ParseError(`Missing required field "${field}".`);
  }

  return record[field];
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new ParseError(`Field "${field}" must be a string.`);
  }

  return value;
}

function requireConfidence(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new ParseError('Field "confidence" must be a number between 0 and 100.');
  }

  if (value < 0 || value > 100) {
    throw new ParseError('Field "confidence" must be a number between 0 and 100.');
  }

  return value;
}

function requireRisk(value: unknown): RiskLevel {
  if (typeof value !== 'string' || !RISK_LEVELS.includes(value as RiskLevel)) {
    throw new ParseError('Field "risk" must be exactly one of: Low, Medium, High.');
  }

  return value as RiskLevel;
}

function requireStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value)) {
    throw new ParseError(`Field "${field}" must be an array of strings.`);
  }

  const items: string[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const item = value[index];
    if (typeof item !== 'string') {
      throw new ParseError(`Field "${field}[${index}]" must be a string.`);
    }
    items.push(item);
  }

  return items;
}

function validateAnalysisPayload(value: unknown): AnalysisResponse {
  if (!isRecord(value)) {
    throw new ParseError('Gemini response must be a JSON object.');
  }

  const intent = requireString(requireField(value, 'intent'), 'intent');
  const confidence = requireConfidence(requireField(value, 'confidence'));
  const risk = requireRisk(requireField(value, 'risk'));

  const stringArrays = {} as Record<
    (typeof REQUIRED_STRING_ARRAY_FIELDS)[number],
    string[]
  >;

  for (const field of REQUIRED_STRING_ARRAY_FIELDS) {
    stringArrays[field] = requireStringArray(requireField(value, field), field);
  }

  return {
    intent,
    confidence,
    evidence: stringArrays.evidence,
    risk,
    blastRadius: stringArrays.blastRadius,
    missingUpdates: stringArrays.missingUpdates,
    commitSuggestions: stringArrays.commitSuggestions,
    atomicCommits: stringArrays.atomicCommits,
  };
}

/**
 * Parses and validates the raw Gemini JSON response into a typed result.
 *
 * @throws {ParseError} When the response is missing, malformed, or invalid.
 */
export function parseAnalysisResponse(raw: string): AnalysisResponse {
  const jsonText = extractJsonFromResponse(raw);

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (error) {
    throw new ParseError('Failed to parse JSON from Gemini response.', error);
  }

  return validateAnalysisPayload(parsed);
}
