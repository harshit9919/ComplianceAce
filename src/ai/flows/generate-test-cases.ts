'use server';
/**
 * @fileOverview A simple flow to generate software test cases from a requirement text.
 *
 * - generateTestCases - A function that generates test cases.
 * - GenerateTestCasesInput - The input type for the generateTestCases function.
 * - GenerateTestCasesOutput - The return type for the generateTestCases function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TestCaseSchema = z.object({
  test_case_id: z.string().describe('A unique identifier for the test case, e.g., "TC-001".'),
  title: z.string().describe('A brief, descriptive title for the test case.'),
  description: z.string().describe('A short description of what this test case is verifying.'),
  test_steps: z.array(z.string()).describe('A sequence of steps to execute the test.'),
  expected_results: z.string().describe('The expected outcome if the test passes.'),
});

const GenerateTestCasesInputSchema = z.object({
  requirementText: z.string().describe('The software requirement text to generate test cases for.'),
});

const GenerateTestCasesOutputSchema = z.object({
  test_cases: z.array(TestCaseSchema),
});

export type GenerateTestCasesInput = z.infer<typeof GenerateTestCasesInputSchema>;
export type GenerateTestCasesOutput = z.infer<typeof GenerateTestCasesOutputSchema>;

export async function generateTestCases(
  input: GenerateTestCasesInput
): Promise<GenerateTestCasesOutput> {
  return generateTestCasesFlow(input);
}


const prompt = ai.definePrompt({
    name: 'generateTestCasesPrompt',
    input: { schema: GenerateTestCasesInputSchema },
    output: { schema: GenerateTestCasesOutputSchema },
    prompt: `You are an expert in software quality assurance.
    
    Based on the following software requirement, generate a list of 5 to 7 detailed test cases.
    
    For each test case, provide a unique ID, a clear title, a description, a list of steps, and the expected results.
    
    Requirement:
    {{{requirementText}}}
    
    Generate the output as a valid JSON object matching the output schema.
    `,
});


const generateTestCasesFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFlow',
    inputSchema: GenerateTestCasesInputSchema,
    outputSchema: GenerateTestCasesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate test cases. The AI model returned no output.');
    }
    return output;
  }
);
