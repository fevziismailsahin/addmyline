'use server';

/**
 * @fileOverview This file contains the Genkit flow for suggesting a line for the novel.
 *
 * It includes:
 * - suggestLine: A function to suggest the next line.
 * - SuggestLineInput: The input type for the suggestLine function.
 * - SuggestLineOutput: The output type for the suggestLine function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLineInputSchema = z.object({
  novelSoFar: z.string().describe('The existing text of the novel.'),
});

export type SuggestLineInput = z.infer<typeof SuggestLineInputSchema>;

const SuggestLineOutputSchema = z.object({
  suggestion: z.string().describe('The suggested next line for the novel.'),
});

export type SuggestLineOutput = z.infer<typeof SuggestLineOutputSchema>;

export async function suggestLine(input: SuggestLineInput): Promise<SuggestLineOutput> {
  return suggestLineFlow(input);
}

const suggestLinePrompt = ai.definePrompt({
  name: 'suggestLinePrompt',
  input: {schema: SuggestLineInputSchema},
  output: {schema: SuggestLineOutputSchema},
  prompt: `You are a creative writing assistant. Based on the novel so far, suggest a compelling next line.
The line should be between 10 and 280 characters.

Novel so far:
---
{{{novelSoFar}}}
---
`,
});

const suggestLineFlow = ai.defineFlow(
  {
    name: 'suggestLineFlow',
    inputSchema: SuggestLineInputSchema,
    outputSchema: SuggestLineOutputSchema,
  },
  async input => {
    const {output} = await suggestLinePrompt(input);
    return output!;
  }
);
