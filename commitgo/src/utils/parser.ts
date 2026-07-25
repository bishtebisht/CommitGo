import { AnalysisReport } from '../types';

export function parseAnalysisResponse(input: unknown): AnalysisReport {
	if (!input || typeof input !== 'object') {
		throw new Error('Invalid analysis response.');
	}

	const candidate = input as Partial<AnalysisReport>;

	return {
		intent: typeof candidate.intent === 'string' ? candidate.intent : 'Code change review',
		confidence: typeof candidate.confidence === 'number' ? candidate.confidence : 0,
		evidence: Array.isArray(candidate.evidence)
			? candidate.evidence.filter((item): item is string => typeof item === 'string')
			: [],
		risk: typeof candidate.risk === 'string' ? candidate.risk : 'Unknown',
		blastRadius: Array.isArray(candidate.blastRadius)
			? candidate.blastRadius.filter((item): item is string => typeof item === 'string')
			: [],
		missingUpdates: Array.isArray(candidate.missingUpdates)
			? candidate.missingUpdates.filter((item): item is string => typeof item === 'string')
			: [],
		atomicCommits: Array.isArray(candidate.atomicCommits)
			? candidate.atomicCommits.filter((item): item is string => typeof item === 'string')
			: [],
		commitSuggestions: Array.isArray(candidate.commitSuggestions)
			? candidate.commitSuggestions.filter((item): item is string => typeof item === 'string')
			: [],
		prSummary: typeof candidate.prSummary === 'string' ? candidate.prSummary : 'No summary available.'
	};
}