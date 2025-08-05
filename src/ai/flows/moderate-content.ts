
'use server';

/**
 * @fileOverview This file contains the Genkit flow for content moderation and enhancement.
 *
 * It includes:
 * - moderateContent: A function to moderate and enhance the given content.
 * - ModerateContentInput: The input type for the moderateContent function.
 * - ModerateContentOutput: The output type for the moderateContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModerateContentInputSchema = z.object({
  text: z.string().describe('The text content to moderate.'),
});

export type ModerateContentInput = z.infer<typeof ModerateContentInputSchema>;

const ModerateContentOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the content is safe or not.'),
  reason: z.string().optional().describe('The reason why the content is not safe, if applicable.'),
  correctedText: z.string().optional().describe('The corrected or translated version of the text.'),
});

export type ModerateContentOutput = z.infer<typeof ModerateContentOutputSchema>;

export async function moderateContent(input: ModerateContentInput): Promise<ModerateContentOutput> {
  return moderateContentFlow(input);
}

const moderateContentPrompt = ai.definePrompt({
  name: 'moderateContentPrompt',
  input: {schema: ModerateContentInputSchema},
  output: {schema: ModerateContentOutputSchema},
  prompt: `You are a meticulous editor for a collaborative novel written in English.
Your task is to analyze the user-submitted line of text with precision.

1.  **Safety and Sanity Check**: First, determine if the text is inappropriate. Check for profanity, sexually explicit content, hate speech, dangerous content, or harassment. Also, check if the text is nonsensical, random, or gibberish. If it is unsafe for any of these reasons, set isSafe to false and provide a brief, clear reason.

2.  **Correction, Capitalization, and Translation**: If the text is safe, thoroughly review it for any errors.
    - Correct all spelling, punctuation, and grammatical mistakes.
    - Ensure proper capitalization at the beginning of the sentence and for any proper nouns.
    - If the text is not in English, translate it to English.

3.  **Output**:
    - If the text is unsafe, return isSafe as false and a reason. Do not provide correctedText.
    - If the text is safe AND you made any corrections, capitalization changes, or translated it, return isSafe as true and the fully modified text in the correctedText field.
    - If the text is safe and required absolutely no changes, return isSafe as true and do not provide correctedText.

Text to analyze: {{{text}}}`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const moderateContentFlow = ai.defineFlow(
  {
    name: 'moderateContentFlow',
    inputSchema: ModerateContentInputSchema,
    outputSchema: ModerateContentOutputSchema,
  },
  async input => {
    const {output} = await moderateContentPrompt(input);
    return output!;
  }
);
