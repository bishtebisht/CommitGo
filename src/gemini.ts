import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const MODEL = 'gemini-3.5-flash';

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI {
  if (client) {
    return client;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set. Add it to your .env file.',
    );
  }

  client = new GoogleGenAI({ apiKey });
  return client;
}

/**
 * Sends a prompt to Gemini 2.5 Flash and returns the generated text.
 *
 * @throws {Error} When the API key is missing, the request fails, or the response is empty.
 */
export async function generateContent(prompt: string): Promise<string> {
  if (!prompt.trim()) {
    throw new Error('Prompt must not be empty.');
  }

  const ai = getClient();

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = response.text?.trim();
    if (!text) {
      throw new Error('Gemini returned an empty response.');
    }

    return text;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Gemini returned')) {
      throw error;
    }

    if (error instanceof Error) {
      throw new Error(`Gemini API request failed: ${error.message}`, {
        cause: error,
      });
    }

    throw new Error('Gemini API request failed with an unknown error.', {
      cause: error,
    });
  }
}
