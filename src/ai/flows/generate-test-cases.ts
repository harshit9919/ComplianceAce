'use server';

/**
 * RAG-ENABLED TEST CASE GENERATION FLOW
 * -------------------------------------
 * This version integrates directly with your HealthcareComplianceRAG engine,
 * returning a *GeneratorResponse* every time (success or failure).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getHealthcareComplianceGenerator } from '@/services/rag-service';
import type { GeneratorResponse } from '@/services/rag-service';

// ----------------------------
// SCHEMA
// ----------------------------
const GenerateTestCasesInputSchema = z.object({
  requirementText: z.string().describe('The requirement text to analyze'),
});

export type GenerateTestCasesInput = z.infer<typeof GenerateTestCasesInputSchema>;
export type GenerateTestCasesOutput = GeneratorResponse;

// ----------------------------
// PUBLIC API
// ----------------------------
export async function generateTestCases(
  input: GenerateTestCasesInput
): Promise<GenerateTestCasesOutput> {
  return generateTestCasesFlow(input);
}

// ----------------------------
// GENKIT FLOW
// ----------------------------
const generateTestCasesFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFlow',
    inputSchema: GenerateTestCasesInputSchema,
    outputSchema: z.any(), // always returns a GeneratorResponse
  },
  async (input) => {
    try {
      const rag = await getHealthcareComplianceGenerator();

      // ❗ This always returns a full GeneratorResponse object.
      const result = await rag.generateComprehensiveTestCases(
        input.requirementText
      );

      // Force strict shape: always return GeneratorResponse
      return {
        status: result.status || 'error',
        message: result.message || undefined,
        test_cases: Array.isArray(result.test_cases) ? result.test_cases : [],
        requirement: result.requirement,
        phi_detected: result.phi_detected || {},
        iec_classification: result.iec_classification,
        matching_compliance: result.matching_compliance || [],
        compliance_summary: result.compliance_summary,
        generated_timestamp: result.generated_timestamp,
        test_types_generated: result.test_types_generated || [],
      } satisfies GeneratorResponse;
    } catch (err) {
      console.error('Error inside RAG test case generation:', err);

      // ❗ SAFEST fallback: return a GeneratorResponse error object
      return {
        status: 'error',
        message: 'RAG engine failed to generate test cases.',
        test_cases: [],
        requirement: input.requirementText,
        phi_detected: {},
        iec_classification: {
          safety_class: 'A',
          description: 'Fallback classification',
          indicators_found: {},
          risk_level: 'Low',
        },
        matching_compliance: [],
        compliance_summary: {
          total_standards_matched: 0,
          compliance_tags: [],
          standard_references: [],
          evidence_needed: [],
          risk_level: 'Low',
          safety_class: 'A',
        },
        generated_timestamp: new Date().toISOString(),
        test_types_generated: ['none'],
      } satisfies GeneratorResponse;
    }
  }
);
