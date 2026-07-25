import { AnalysisReport, IAIService } from '../types';

export class MockAIService implements IAIService {
	public async analyzeChanges(diff: string): Promise<AnalysisReport> {
		// Simulating network delay for realistic progress indicator testing
		await new Promise((resolve) => setTimeout(resolve, 800));

		void diff; // Unused diff in mock mode, will be passed to Gemini API in real implementation

		return {
			intent: 'Authentication Enhancement',
			confidence: 95,
			evidence: [
				'Added JWT middleware',
				'Updated login API'
			],
			risk: 'Medium',
			blastRadius: [
				'Authentication',
				'Sessions',
				'Profile'
			],
			missingUpdates: [
				'Tests',
				'Documentation'
			],
			atomicCommits: [
				'feat(auth)',
				'refactor(jwt)'
			],
			commitSuggestions: [
				'feat(auth): implement JWT authentication',
				'refactor(auth): improve middleware',
				'fix(auth): secure login flow'
			],
			prSummary: 'Implemented JWT authentication and secured login flow.'
		};
	}
}

// Active AI Service instance - Teammate can swap MockAIService with GeminiAIService here
export const aiService: IAIService = new MockAIService();
