'use server';

import { z } from 'zod';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import { extractSections } from '@/ai/flows/extract-sections';
import { generateTestCases } from '@/ai/flows/generate-test-cases';
import { revalidatePath } from 'next/cache';

const summarySchema = z.object({
  text: z.string(),
});

export async function generateSummaryAndSections(
  prevState: any,
  formData: FormData
) {
  const validatedFields = summarySchema.safeParse({
    text: formData.get('text'),
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid input.',
    };
  }

  try {
    const [summaryResult, sectionsResult] = await Promise.all([
      summarizeDocument({ text: validatedFields.data.text }),
      extractSections({ documentText: validatedFields.data.text }),
    ]);
    return {
      summary: summaryResult.summary,
      sections: sectionsResult,
    };
  } catch (error) {
    console.error(error);
    return {
      error: 'Failed to generate summary and sections.',
    };
  }
}

const testCaseSchema = z.object({
  requirementText: z.string(),
});

export async function generateTestCasesAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = testCaseSchema.safeParse({
    requirementText: formData.get('requirementText'),
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid requirement text.',
    };
  }

  try {
    // Mock regulatory snippets as per project plan
    const regulatorySnippets = `
      - ISO 13485:2016 specifies requirements for a quality management system where an organization needs to demonstrate its ability to provide medical devices and related services that consistently meet customer and applicable regulatory requirements.
      - FDA 21 CFR Part 11 sets forth the criteria under which the FDA considers electronic records, electronic signatures, and handwritten signatures executed to electronic records to be trustworthy, reliable, and generally equivalent to paper records and handwritten signatures executed on paper.
    `;
    const result = await generateTestCases({
      requirementText: validatedFields.data.requirementText,
      regulatorySnippets,
    });
    return {
      testCases: result.testCases,
    };
  } catch (error) {
    console.error(error);
    return {
      error: 'Failed to generate test cases.',
    };
  }
}

export async function exportToJiraAction(testCaseId: string) {
  // Mock Jira export logic
  console.log(`Exporting test case ${testCaseId} to Jira...`);

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500));

  const isSuccess = Math.random() > 0.2; // 80% success rate

  if (isSuccess) {
    const jiraIssueKey = `COMP-${Math.floor(Math.random() * 1000) + 1}`;
    console.log(`Successfully exported to Jira. Issue key: ${jiraIssueKey}`);
    // In a real app, you would save this key to Firestore
    revalidatePath(`/test-cases/${testCaseId}`);
    return {
      success: true,
      message: `Exported to Jira successfully! Issue key: ${jiraIssueKey}`,
      jiraIssueKey,
    };
  } else {
    console.error('Failed to export to Jira.');
    return {
      success: false,
      message: 'Failed to export to Jira. Please check your settings.',
    };
  }
}
