
'use server';

/**
 * @fileOverview A flow that translates Weblingo code to a standalone HTML file.
 *
 * - translateWeblingoToHtml - A function that handles the translation.
 * - TranslateWeblingoToHtmlInput - The input type for the function.
 * - TranslateWeblingoToHtmlOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateWeblingoToHtmlInputSchema = z.object({
  code: z.string().describe('The Weblingo code to translate.'),
});
export type TranslateWeblingoToHtmlInput = z.infer<
  typeof TranslateWeblingoToHtmlInputSchema
>;

const TranslateWeblingoToHtmlOutputSchema = z.object({
  html: z.string().describe('The generated standalone HTML.'),
});
export type TranslateWeblingoToHtmlOutput = z.infer<
  typeof TranslateWeblingoToHtmlOutputSchema
>;

export async function translateWeblingoToHtml(
  input: TranslateWeblingoToHtmlInput
): Promise<TranslateWeblingoToHtmlOutput> {
  return translateWeblingoToHtmlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateWeblingoToHtmlPrompt',
  input: {schema: TranslateWeblingoToHtmlInputSchema},
  output: {schema: TranslateWeblingoToHtmlOutputSchema},
  prompt: `You are an expert Weblingo compiler. Your task is to take the provided Weblingo code and convert it into a single, runnable HTML file.

  Weblingo has a specific structure:
  - \`ws { ... }\` for Weblingo Styles (CSS). The contents should be placed inside a <style> tag in the HTML head.
  - \`wl { ... }\` for Weblingo Logic (JavaScript). The contents should be placed inside a <script> tag at the end of the HTML body. You must handle variable declarations ('v') and function declarations ('fn').
  - Component and page definitions for the UI structure. This is the main body of the HTML.
  - \`start { mount: '#app', page: '/' }\` indicates the root element for the app. The generated HTML body should have a div with this id.

  Convert the following Weblingo code into a single HTML file. Do not include any explanations, just the raw HTML code.

  Weblingo Code:
  \`\`\`
  {{{code}}}
  \`\`\`
  `,
});

const translateWeblingoToHtmlFlow = ai.defineFlow(
  {
    name: 'translateWeblingoToHtmlFlow',
    inputSchema: TranslateWeblingoToHtmlInputSchema,
    outputSchema: TranslateWeblingoToHtmlOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
