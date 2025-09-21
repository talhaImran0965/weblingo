
'use server';

/**
 * @fileOverview Provides code suggestions for the Weblingo language.
 *
 * - generateCodeSuggestions - A function that generates Weblingo code suggestions.
 * - GenerateCodeSuggestionsInput - The input type for the generateCodeSuggestions function.
 * - GenerateCodeSuggestionsOutput - The return type for the generateCodeSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCodeSuggestionsInputSchema = z.object({
  codePrefix: z
    .string()
    .describe('The current code prefix in the editor, to generate suggestions for.'),
});
export type GenerateCodeSuggestionsInput = z.infer<
  typeof GenerateCodeSuggestionsInputSchema
>;

const GenerateCodeSuggestionsOutputSchema = z.object({
  suggestion: z
    .string()
    .describe('The generated Weblingo code suggestion.'),
});
export type GenerateCodeSuggestionsOutput = z.infer<
  typeof GenerateCodeSuggestionsOutputSchema
>;

export async function generateCodeSuggestions(
  input: GenerateCodeSuggestionsInput
): Promise<GenerateCodeSuggestionsOutput> {
  return generateCodeSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCodeSuggestionsPrompt',
  input: {schema: GenerateCodeSuggestionsInputSchema},
  output: {schema: GenerateCodeSuggestionsOutputSchema},
  prompt: `You are an expert Weblingo code assistant. The user is typing the following code:\n\n{{codePrefix}}\n\nSuggest the most likely valid Weblingo code snippet to follow, completing the statement or suggesting a new one.  Be brief.  Do not include comments. Only generate code, do not include explanations.

  Remember the Weblingo syntax:
  - \`ws { ... }\` for Weblingo Styles (CSS).
  - \`wl { ... }\` for Weblingo Logic (JavaScript).
  - \`embed.<lang> { ... }\` for embedding other languages.`,
});

const generateCodeSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateCodeSuggestionsFlow',
    inputSchema: GenerateCodeSuggestionsInputSchema,
    outputSchema: GenerateCodeSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
