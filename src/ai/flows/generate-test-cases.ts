'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating test cases from requirement documents and regulatory snippets.
 *
 * The flow takes requirement text and relevant regulatory snippets as input, and generates structured test cases.
 * It exports:
 * - generateTestCases - The main function to trigger the test case generation flow.
 * - GenerateTestCasesInput - The input type for the generateTestCases function.
 * - GenerateTestCasesOutput - The output type for the generateTestCases function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTestCasesInputSchema = z.object({
  requirementText: z
    .string()
    .describe('The text of the requirement document.'),
  regulatorySnippets: z
    .string()
    .describe('Relevant regulatory snippets retrieved from BigQuery.'),
});
export type GenerateTestCasesInput = z.infer<typeof GenerateTestCasesInputSchema>;

const GenerateTestCasesOutputSchema = z.object({
  testCases: z
    .string()
    .describe('The generated test cases in a structured format.'),
});
export type GenerateTestCasesOutput = z.infer<typeof GenerateTestCasesOutputSchema>;

export async function generateTestCases(input: GenerateTestCasesInput): Promise<GenerateTestCasesOutput> {
  return generateTestCasesFlow(input);
}

const generateTestCasesPrompt = ai.definePrompt({
  name: 'generateTestCasesPrompt',
  input: {schema: GenerateTestCasesInputSchema},
  output: {schema: GenerateTestCasesOutputSchema},
  prompt: `You are a QA engineer responsible for generating test cases based on requirement documents and regulatory snippets.\n\n  Requirement Text: {{{requirementText}}}\n\n  Regulatory Snippets: {{{regulatorySnippets}}}\n\n  Generate structured test cases covering various scenarios and edge cases. Ensure each test case includes clear steps, expected results, and compliance tags.\n  Return the test cases in a readable, structured format (e.g., JSON or Markdown).`,
});

const generateTestCasesFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFlow',
    inputSchema: GenerateTestCasesInputSchema,
    outputSchema: GenerateTestCasesOutputSchema,
  },
  async input => {
    const {output} = await generateTestCasesPrompt(input);
    return output!;
  }
);
