
'use server';
/**
 * @fileOverview A RAG flow to generate software test cases from a requirement text,
 * augmented with knowledge of compliance standards.
 *
 * - generateTestCases - A function that generates test cases using RAG.
 * - GenerateTestCasesInput - The input type for the generateTestCases function.
 * - GenerateTestCasesOutput - The return type for the generateTestCases function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { complianceSnippets, ComplianceStandard } from '@/ai/knowledge/compliance-snippets';
import { normalizeComplianceTags } from '@/lib/compliance';

const TestCaseSchema = z.object({
  test_case_id: z.string().describe('A unique identifier for the test case, e.g., "TC-001".'),
  title: z.string().describe('A brief, descriptive title for the test case.'),
  description: z.string().describe('A short description of what this test case is verifying.'),
  test_steps: z.array(z.string()).describe('A sequence of steps to execute the test.'),
  expected_results: z.string().describe('The expected outcome if the test passes.'),
  compliance_tags: z.array(z.string()).describe('An array of relevant compliance standard keys (e.g., "ISO_13485").'),
});

const GenerateTestCasesInputSchema = z.object({
  requirementText: z.string().describe('The software requirement text to generate test cases for.'),
  complianceTags: z.array(z.string()).describe('An array of compliance tags to focus on (e.g., ["FDA 510(k)", "ISO 13485"]).'),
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
    input: { schema: GenerateTestCasesInputSchema.extend({
      retrievedSnippets: z.string().optional().describe('Retrieved compliance information to augment the prompt.'),
    })},
    output: { schema: GenerateTestCasesOutputSchema },
    prompt: `You are an expert in software quality assurance for regulated industries.
    
    Based on the following software requirement, and considering the provided compliance information, generate a list of 10 to 17 detailed test cases.
    
    For each test case, provide a unique ID, a clear title, a description, a list of steps, the expected results, and any relevant compliance tags from the provided context.

    ## Software Requirement:
    {{{requirementText}}}
    
    {{#if retrievedSnippets}}
    ## Retrieved Compliance Information (Consider this for generating tests):
    {{{retrievedSnippets}}}
    {{/if}}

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
    // 1. Retrieval
    // In a real RAG system, this would be a vector search.
    // Here, we retrieve from our knowledge base based on the input tags.
    const normalizedTags = normalizeComplianceTags(input.complianceTags);
    const relevantSnippets = normalizedTags
      .map(tag => {
        const snippet = complianceSnippets.find(s => s.label === tag || s.key === tag);
        return snippet ? `### ${snippet.label}\n${snippet.description}` : '';
      })
      .filter(Boolean)
      .join('\n\n');

    // 2. Augmentation & 3. Generation
    const augmentedInput = {
      ...input,
      retrievedSnippets: relevantSnippets,
    };
    
    const { output } = await prompt(augmentedInput);
    
    if (!output) {
      throw new Error('Failed to generate test cases. The AI model returned no output.');
    }
    return output;
  }
);
