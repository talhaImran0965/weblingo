'use server';

/**
 * @fileOverview A flow that generates Weblingo code based on a user's description of the desired app.
 *
 * - generateAppFromDescription - A function that generates the Weblingo code.
 * - GenerateAppFromDescriptionInput - The input type for the generateAppFromDescription function.
 * - GenerateAppFromDescriptionOutput - The return type for the generateAppFromDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAppFromDescriptionInputSchema = z.object({
  appDescription: z
    .string()
    .describe('A description of the app to generate Weblingo code for.'),
});
export type GenerateAppFromDescriptionInput = z.infer<
  typeof GenerateAppFromDescriptionInputSchema
>;

const GenerateAppFromDescriptionOutputSchema = z.object({
  weblingoCode: z
    .string()
    .describe('The generated Weblingo code for the described app.'),
});
export type GenerateAppFromDescriptionOutput = z.infer<
  typeof GenerateAppFromDescriptionOutputSchema
>;

export async function generateAppFromDescription(
  input: GenerateAppFromDescriptionInput
): Promise<GenerateAppFromDescriptionOutput> {
  return generateAppFromDescriptionFlow(input);
}

const generateAppPrompt = ai.definePrompt({
  name: 'generateAppPrompt',
  input: {schema: GenerateAppFromDescriptionInputSchema},
  output: {schema: GenerateAppFromDescriptionOutputSchema},
  prompt: `You are an expert Weblingo code generator. Weblingo is a small interpreted, web-first domain specific language for building single-file web apps. You will generate Weblingo code based on the user's description of the app they want to build. Make sure the code is valid and runnable.

  Weblingo has a specific structure:
  - \`ws { ... }\` for Weblingo Styles (CSS).
  - \`wl { ... }\` for Weblingo Logic (JavaScript), where you define variables and functions.
  - \`embed.<lang> { ... }\` for embedding other languages like json, ruby, etc.
  - Component and page definitions for the UI structure.

  Here is the description of the app:
  {{appDescription}}`,
});

const generateAppFromDescriptionFlow = ai.defineFlow(
  {
    name: 'generateAppFromDescriptionFlow',
    inputSchema: GenerateAppFromDescriptionInputSchema,
    outputSchema: GenerateAppFromDescriptionOutputSchema,
  },
  async input => {
    const {output} = await generateAppPrompt(input);
    return output!;
  }
);
