'use server';

/**
 * @fileOverview Summarizes news articles related to a trip destination.
 *
 * - summarizeDestinationNews - A function that summarizes news articles about a destination.
 * - SummarizeDestinationNewsInput - The input type for the summarizeDestinationNews function.
 * - SummarizeDestinationNewsOutput - The return type for the summarizeDestinationNews function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDestinationNewsInputSchema = z.object({
  destination: z.string().describe('The trip destination to get news for.'),
  newsHeadlines: z.array(z.string()).describe('An array of news headlines related to the destination.'),
});
export type SummarizeDestinationNewsInput = z.infer<typeof SummarizeDestinationNewsInputSchema>;

const SummarizeDestinationNewsOutputSchema = z.object({
  summary: z.string().describe('A summary of the news articles related to the destination.'),
});
export type SummarizeDestinationNewsOutput = z.infer<typeof SummarizeDestinationNewsOutputSchema>;

export async function summarizeDestinationNews(
  input: SummarizeDestinationNewsInput
): Promise<SummarizeDestinationNewsOutput> {
  // return summarizeDestinationNewsFlow(input);

  // MOCK IMPLEMENTATION to avoid rate limiting
  return {
    summary: `Recent news from ${input.destination} indicates a significant increase in tourism. Local authorities are managing the crowds in popular areas like Gion, and the autumn foliage is expected to be spectacular this year. The Yen's fluctuation might make travel more affordable.`
  };
}

const summarizeDestinationNewsPrompt = ai.definePrompt({
  name: 'summarizeDestinationNewsPrompt',
  input: {schema: SummarizeDestinationNewsInputSchema},
  output: {schema: SummarizeDestinationNewsOutputSchema},
  prompt: `You are a travel expert summarizing news articles related to a trip destination.

  Summarize the following news headlines for {{destination}}:

  {{#each newsHeadlines}}
  - {{this}}
  {{/each}}

  Provide a concise summary of the key events, travel advisories, or local events that might affect a traveler's trip to the destination.`,
});

const summarizeDestinationNewsFlow = ai.defineFlow(
  {
    name: 'summarizeDestinationNewsFlow',
    inputSchema: SummarizeDestinationNewsInputSchema,
    outputSchema: SummarizeDestinationNewsOutputSchema,
  },
  async input => {
    const {output} = await summarizeDestinationNewsPrompt(input);
    return output!;
  }
);
