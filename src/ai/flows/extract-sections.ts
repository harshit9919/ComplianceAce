'use server';
/**
 * @fileOverview Extracts titled sections from a document.
 *
 * - extractSections - A function that handles the extraction of titled sections from a document.
 * - ExtractSectionsInput - The input type for the extractSections function.
 * - ExtractSectionsOutput - The return type for the extractSections function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractSectionsInputSchema = z.object({
  documentText: z.string().describe('The text content of the document.'),
});
export type ExtractSectionsInput = z.infer<typeof ExtractSectionsInputSchema>;

const ExtractSectionsOutputSchema = z.array(
  z.object({
    title: z.string().describe('The title of the section.'),
    content: z.string().describe('The content of the section.'),
  })
);
export type ExtractSectionsOutput = z.infer<typeof ExtractSectionsOutputSchema>;

export async function extractSections(input: ExtractSectionsInput): Promise<ExtractSectionsOutput> {
  return extractSectionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractSectionsPrompt',
  input: {schema: ExtractSectionsInputSchema},
  output: {schema: ExtractSectionsOutputSchema},
  prompt: `You are an expert document analyst.

  Your task is to extract the titled sections from the given document text.
  Each section should include the title and the corresponding content.
  The output should be a JSON array of objects, where each object has a "title" and a "content" field.

  Document Text:
  {{documentText}}`,
});

const extractSectionsFlow = ai.defineFlow(
  {
    name: 'extractSectionsFlow',
    inputSchema: ExtractSectionsInputSchema,
    outputSchema: ExtractSectionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
