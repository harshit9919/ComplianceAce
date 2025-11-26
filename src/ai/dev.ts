import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-document.ts';
import '@/ai/flows/generate-test-cases.ts';
import '@/ai/flows/extract-sections.ts';
import '@/ai/knowledge/compliance-snippets.ts';
