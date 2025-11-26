
'use server';

import { z } from 'zod';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import { extractSections } from '@/ai/flows/extract-sections';
import { generateTestCases } from '@/ai/flows/generate-test-cases';
import { revalidatePath } from 'next/cache';
import type { RequirementDocument, TestCase } from './types';
import { mockDocuments } from './data';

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
  complianceTags: z.preprocess((val) => {
    if (typeof val === 'string' && val) {
      return val.split(',');
    }
    return [];
  }, z.array(z.string())),
  documentId: z.string(),
});

export async function generateTestCasesAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = testCaseSchema.safeParse({
    requirementText: formData.get('requirementText'),
    complianceTags: formData.get('complianceTags'),
    documentId: formData.get('documentId'),
  });

  if (!validatedFields.success) {
    console.error(validatedFields.error.flatten());
    return {
      error: 'Invalid input for test case generation.',
    };
  }

  try {
    const result = await generateTestCases({
      requirementText: validatedFields.data.requirementText,
      complianceTags: validatedFields.data.complianceTags,
    });
    
    if (!result || !result.test_cases) {
      return { error: 'Failed to generate test cases. The AI returned an empty response.' };
    }

    // Convert generated test cases into the application's TestCase format
    const newTestCases: TestCase[] = result.test_cases.map(tc => ({
      id: tc.test_case_id,
      documentId: validatedFields.data.documentId,
      title: tc.title,
      description: tc.description,
      status: 'Generated',
      priority: 'Medium', // Default priority
      createdAt: new Date(), // Set creation date
      steps: tc.test_steps,
      expectedResult: tc.expected_results,
    }));

    return {
      testCases: newTestCases,
    };

  } catch (error) {
    console.error('Error in generateTestCasesAction:', error);
    return {
      error: 'Failed to generate test cases. An unexpected error occurred.',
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


const uploadSchema = z.object({
    file: z.instanceof(File),
});

export async function uploadDocumentAction(formData: FormData) {
    const validatedFields = uploadSchema.safeParse({
        file: formData.get('file'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid file.',
        };
    }

    const { file } = validatedFields.data;
    
    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock parsing and summary
    const parsedText = `This is the content of ${file.name}. It has been parsed from the uploaded file. You can now generate analysis.`;
    const summary = parsedText.slice(0, 100) + '...';

    const newDocument: RequirementDocument = {
        id: `doc-${Date.now()}`,
        title: file.name,
        createdAt: new Date(),
        summary: summary,
        parsedText: parsedText,
        complianceTags: ['ISO 9001', 'SOC 2'], // Mock tags
    };

    // Revalidate the path so the new data can be shown if needed, but we primarily rely on client-side state
    revalidatePath('/documents');
    
    // Return the full document object so the client can navigate
    return { success: true, document: newDocument };
}

    