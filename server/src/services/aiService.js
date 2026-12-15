import { GoogleGenAI } from '@google/genai';

let client;

function getClient() {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function generateWithGemini(systemInstruction, prompt) {
  const ai = getClient();
  if (!ai) return null;

  const response = await ai.interactions.create({
    model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    system_instruction: systemInstruction,
    input: prompt,
    generation_config: {
      temperature: 0.35,
      max_output_tokens: 900
    },
    store: false
  });
  const output = response.output_text?.trim();
  if (!output) throw new Error('Gemini returned an empty response.');
  return output;
}
