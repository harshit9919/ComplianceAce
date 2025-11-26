

'use server';

import { z } from 'zod';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import { extractSections } from '@/ai/flows/extract-sections';
import { generateTestCases } from '@/ai/flows/generate-test-cases';
import { revalidatePath } from 'next/cache';
import type { RequirementDocument, TestCase } from './types';
import { mockDocuments } from './data';
import { normalizeComplianceTags } from './compliance';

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
      complianceTags: normalizeComplianceTags(validatedFields.data.complianceTags),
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
      steps: tc.test_steps,
      expectedResult: tc.expected_results,
      complianceTags: tc.compliance_tags || [],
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

export async function exportToJiraAction(testCase: TestCase) {
    const { JIRA_BASE_URL, JIRA_USER_EMAIL, JIRA_API_TOKEN, JIRA_PROJECT_KEY } = process.env;

    if (!JIRA_BASE_URL || !JIRA_USER_EMAIL || !JIRA_API_TOKEN || !JIRA_PROJECT_KEY) {
        return {
            success: false,
            message: "Jira integration not configured. Please set all required environment variables in the .env file."
        };
    }

    const issueData = {
        fields: {
            project: {
                key: JIRA_PROJECT_KEY,
            },
            summary: testCase.title,
            description: {
                type: 'doc',
                version: 1,
                content: [
                    {
                        type: 'paragraph',
                        content: [
                            { type: 'text', text: 'Description: ' },
                            { type: 'text', text: testCase.description },
                        ],
                    },
                    {
                        type: 'heading',
                        attrs: { level: 2 },
                        content: [{ type: 'text', text: 'Test Steps' }],
                    },
                    {
                        type: 'orderedList',
                        content: testCase.steps.map(step => ({
                            type: 'listItem',
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: step }] }],
                        })),
                    },
                    {
                        type: 'heading',
                        attrs: { level: 2 },
                        content: [{ type: 'text', text: 'Expected Results' }],
                    },
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: testCase.expectedResult }],
                    },
                ],
            },
            issuetype: {
                name: 'Task', // Or 'Story', 'Bug', etc., depending on your Jira setup
            },
            labels: testCase.complianceTags,
        },
    };

    try {
        const response = await fetch(`${JIRA_BASE_URL}/rest/api/3/issue`, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${Buffer.from(`${JIRA_USER_EMAIL}:${JIRA_API_TOKEN}`).toString('base64')}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(issueData),
        });

        if (!response.ok) {
            const errorBody = await response.json();
            console.error('Jira API Error:', errorBody);
            const errorMessages = errorBody.errorMessages || [JSON.stringify(errorBody.errors)];
            return {
                success: false,
                message: `Jira API error: ${response.status} - ${errorMessages.join(', ')}`,
            };
        }

        const responseData = await response.json();
        const issueKey = responseData.key;
        revalidatePath('/test-cases');

        return {
            success: true,
            message: `Successfully exported to Jira. Issue key: ${issueKey}`,
            jiraIssueKey: issueKey,
        };

    } catch (error) {
        console.error('Failed to export to Jira:', error);
        return {
            success: false,
            message: 'Failed to export to Jira. Check your network or Jira configuration.',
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
