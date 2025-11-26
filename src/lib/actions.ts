
'use server';

import { z } from 'zod';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import { extractSections } from '@/ai/flows/extract-sections';
import { generateTestCases } from '@/ai/flows/generate-test-cases';
import { revalidatePath } from 'next/cache';
import { mockDocuments } from './data';
import { redirect } from 'next/navigation';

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

    const newDocument = {
        id: `doc-${Date.now()}`,
        title: file.name,
        createdAt: new Date(),
        summary: summary,
        parsedText: parsedText,
        complianceTags: ['ISO 9001', 'SOC 2'], // Mock tags
    };

    // Add to the mock data array
    mockDocuments.unshift(newDocument);

    revalidatePath('/documents');
    // We must return an object for the client-side form handler, but we also want to redirect.
    // The redirect will happen after the response is sent.
    return { success: true, newDocumentId: newDocument.id };
}

